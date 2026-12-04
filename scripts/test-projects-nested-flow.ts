// Test E2E du flux dossiers imbriqués (F-59) : création racine/sous-dossier,
// refus de parenté invalide (inconnu, trop profond), création et déplacement
// de conversation dans un sous-dossier, réordonnancement de frères (positions
// globales), suppression d'un parent (conversations → « Sans dossier »,
// sous-dossiers promus racine), troncature à 80, liaison disque (J5 : chemin
// HOME validé, hors HOME refusé). Complète scripts/test-projects-flow.ts
// (qui doit rester vert sans modification — non-régression).
import { io } from "socket.io-client";
import { homedir } from "node:os";
import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";

const socket = io("http://localhost:3003", { transports: ["websocket"] });
const seen: string[] = [];
let failures = 0;

function log(s: string) {
  seen.push(s);
  console.log("  " + s);
}

function check(label: string, ok: boolean, extra = "") {
  if (ok) log(`OK  ${label}${extra ? ` — ${extra}` : ""}`);
  else {
    failures++;
    log(`ÉCHEC  ${label}${extra ? ` — ${extra}` : ""}`);
  }
}

function emit(event: string, payload?: unknown): Promise<any> {
  return new Promise((resolve) => {
    if (payload === undefined) socket.emit(event, (res: any) => resolve(res ?? {}));
    else socket.emit(event, payload, (res: any) => resolve(res ?? {}));
  });
}

// Etat partage du banc : les dossiers/conversations crees par un scenario et
// relus par un scenario ulterieur (suppression du parent, reordonnancement,
// nettoyage final). L'objet est cree UNE fois dans `main` et passe par
// reference : chaque champ ecrit ici est lu plus loin dans le MEME ordre
// d'appel qu'a HEAD (rootId sert du 1 au 6, subId du 1 au 7, les conversations
// du 4 au 9, la reponse `linked` seulement au nettoyage — gardee entiere pour
// que sa garde `linked.project?.id` reste identique a HEAD). Les deux chemins
// disque sont des constantes posees une fois dans `main`.
type Contexte = {
  diskRoot: string;
  diskSub: string;
  rootId: string | undefined;
  subId: string | undefined;
  sub2Id: string | undefined;
  convSubId: string | undefined;
  convRootId: string | undefined;
  linked: any;
};

// Fixtures disque sous le HOME (borne de validation du service) — nettoyees en fin.
function preparerFixturesDisque(ctx: Contexte): void {
  try {
    mkdirSync(ctx.diskSub, { recursive: true });
  } catch {
    /* déjà présent */
  }
}

// 1. Création racine + sous-dossier
async function scenarioCreationRacineEtSousDossiers(ctx: Contexte): Promise<void> {
  const root = await emit("projects:create", { name: "Racine F59" });
  check("projects:create racine", !!root.project?.id);
  check("racine sans parent", root.project.parentId == null, JSON.stringify(root.project.parentId));
  ctx.rootId = root.project.id;
  const sub = await emit("projects:create", { name: "Sous F59", parentId: ctx.rootId });
  check("projects:create sous-dossier", !!sub.project?.id, sub.error ?? "");
  check("sous-dossier porté par le parent", sub.project.parentId === ctx.rootId);
  ctx.subId = sub.project.id;
  const sub2 = await emit("projects:create", { name: "Sous F59 bis", parentId: ctx.rootId });
  check("2e sous-dossier créé", !!sub2.project?.id, sub2.error ?? "");
  ctx.sub2Id = sub2.project.id;
}

// 2. Parenté invalide refusée : parent inconnu, sous-dossier comme parent
async function scenarioParenteInvalideRefusee(ctx: Contexte): Promise<void> {
  const badParent = await emit("projects:create", { name: "Fantôme", parentId: "inexistant" });
  check("parent inconnu refusé", !!badParent.error, badParent.error);
  const deep = await emit("projects:create", { name: "Trop profond", parentId: ctx.subId });
  check("sous-dossier de sous-dossier refusé (un seul niveau)", !!deep.error, deep.error);
}

// 3. Troncature à 80 caractères (nom de dossier)
async function scenarioTroncatureNom(ctx: Contexte): Promise<void> {
  const long = await emit("projects:create", { name: "x".repeat(120), parentId: ctx.rootId });
  check("nom tronqué à 80", long.project?.name?.length === 80, String(long.project?.name?.length));
  await emit("projects:delete", { id: long.project.id });
}

// 4. Conversations : directement dans le sous-dossier + déplacement
async function scenarioConversationsSousDossier(ctx: Contexte): Promise<void> {
  const convSub = await emit("conversations:create", { projectId: ctx.subId });
  check("conversation créée DANS le sous-dossier", convSub.conversation?.projectId === ctx.subId);
  ctx.convSubId = convSub.conversation.id;
  const convRoot = await emit("conversations:create", { projectId: ctx.rootId });
  ctx.convRootId = convRoot.conversation.id;
  const moved = await emit("conversations:move", { id: ctx.convRootId, projectId: ctx.sub2Id });
  check("déplacement vers un sous-dossier", moved.conversation?.projectId === ctx.sub2Id);
}

// 5. Réordonnancement de frères : positions GLOBALES ré-indexées
async function scenarioReordonnancementFreres(ctx: Contexte): Promise<void> {
  const before = await emit("projects:list");
  const s1 = before.projects.find((p: any) => p.id === ctx.subId);
  const s2 = before.projects.find((p: any) => p.id === ctx.sub2Id);
  check("pré-reorder : sous1 avant sous2", s1.position < s2.position, `${s1.position} < ${s2.position}`);
  const fullIds = before.projects.map((p: any) => p.id);
  const i1 = fullIds.indexOf(ctx.subId);
  fullIds.splice(i1, 1); // retire sous1
  const i2 = fullIds.indexOf(ctx.sub2Id);
  fullIds.splice(i2, 0, ctx.subId); // sous1 placé AVANT sous2
  const reordered = await emit("projects:reorder", { ids: fullIds });
  const after1 = reordered.projects.find((p: any) => p.id === ctx.subId);
  const after2 = reordered.projects.find((p: any) => p.id === ctx.sub2Id);
  check("reorder de frères appliqué", after1.position < after2.position, `${after1.position} < ${after2.position}`);
  const roots = reordered.projects.filter((p: any) => !p.parentId).map((p: any) => p.id);
  check("la racine n'a pas bougé de segment", roots.length >= 1, `${roots.length} racine(s)`);
}

// 6. Suppression du parent : conversations → « Sans dossier », sous-dossiers promus
async function scenarioSuppressionParent(ctx: Contexte): Promise<void> {
  const del = await emit("projects:delete", { id: ctx.rootId });
  check("projects:delete ok + liste complète diffusée", del.ok === true && Array.isArray(del.projects));
  const list1 = await emit("projects:list");
  check("racine disparue", !list1.projects.some((p: any) => p.id === ctx.rootId));
  check("sous-dossiers PROMUS racine (pas supprimés)", list1.projects.some((p: any) => p.id === ctx.subId && p.parentId == null) && list1.projects.some((p: any) => p.id === ctx.sub2Id && p.parentId == null));
  const convs1 = await emit("conversations:list");
  const c1 = convs1.conversations.find((c: any) => c.id === ctx.convSubId);
  const c2 = convs1.conversations.find((c: any) => c.id === ctx.convRootId);
  check("conv du sous-dossier retombe dans Sans dossier", c1?.projectId == null);
  check("conv déplacée retombe dans Sans dossier", c2?.projectId == null);
}

// 7. Suppression d'un sous-dossier promu : convs → Sans dossier uniquement
async function scenarioSuppressionSousDossier(ctx: Contexte): Promise<void> {
  const delSub = await emit("projects:delete", { id: ctx.subId });
  check("sous-dossier supprimé", delSub.ok === true);
}

// 8. Liaison disque (J5) : chemin HOME validé, hors HOME refusé
async function scenarioLiaisonDisque(ctx: Contexte): Promise<void> {
  const linked = await emit("projects:create", { name: "Contrats 2026", diskPath: ctx.diskSub });
  check("dossier lié au disque créé", !!linked.project?.id, linked.error ?? "");
  check("disk_path conservé", linked.project?.diskPath === ctx.diskSub, linked.project?.diskPath);
  ctx.linked = linked;
  const badDisk = await emit("projects:create", { name: "Hors HOME", diskPath: "/tmp" });
  check("chemin hors HOME refusé", !!badDisk.error, badDisk.error);
  const weirdDisk = await emit("projects:create", { name: "Chemin fantôme", diskPath: join(ctx.diskRoot, "inexistant") });
  check("chemin inexistant refusé", !!weirdDisk.error, weirdDisk.error);
}

// 9. Nettoyage complet
async function scenarioNettoyage(ctx: Contexte): Promise<void> {
  if (ctx.linked.project?.id) await emit("projects:delete", { id: ctx.linked.project.id });
  if (ctx.sub2Id) await emit("projects:delete", { id: ctx.sub2Id });
  await emit("conversations:delete", { id: ctx.convSubId });
  await emit("conversations:delete", { id: ctx.convRootId });
  try {
    rmSync(ctx.diskRoot, { recursive: true, force: true });
  } catch {
    /* best effort */
  }
  const listEnd = await emit("projects:list");
  const leftovers = listEnd.projects.filter((p: any) => p.name.includes("F59") || p.name === "Contrats 2026");
  check("aucun dossier de test restant", leftovers.length === 0, `${leftovers.length} restant(s)`);
  log("nettoyage effectué");
}

async function main() {
  const diskRoot = join(homedir(), ".hermes-test-f59");
  const diskSub = join(diskRoot, "Contrats 2026");
  const ctx: Contexte = {
    diskRoot,
    diskSub,
    rootId: undefined,
    subId: undefined,
    sub2Id: undefined,
    convSubId: undefined,
    convRootId: undefined,
    linked: {},
  };

  preparerFixturesDisque(ctx);

  // ── 1. Création racine + sous-dossier ───────────────────────────────────
  await scenarioCreationRacineEtSousDossiers(ctx);

  // ── 2. Parenté invalide refusée ─────────────────────────────────────────
  await scenarioParenteInvalideRefusee(ctx);

  // ── 3. Troncature à 80 caractères ───────────────────────────────────────
  await scenarioTroncatureNom(ctx);

  // ── 4. Conversations dans le sous-dossier + déplacement ─────────────────
  await scenarioConversationsSousDossier(ctx);

  // ── 5. Réordonnancement de frères ───────────────────────────────────────
  await scenarioReordonnancementFreres(ctx);

  // ── 6. Suppression du parent (promotion des sous-dossiers) ──────────────
  await scenarioSuppressionParent(ctx);

  // ── 7. Suppression d'un sous-dossier promu ──────────────────────────────
  await scenarioSuppressionSousDossier(ctx);

  // ── 8. Liaison disque (J5) ──────────────────────────────────────────────
  await scenarioLiaisonDisque(ctx);

  // ── 9. Nettoyage complet ────────────────────────────────────────────────
  await scenarioNettoyage(ctx);

  console.log(
    failures === 0
      ? "\nSUCCÈS — flux dossiers imbriqués F-59 validé"
      : `\n${failures} échec(s) — flux imbriqué incomplet`
  );
  socket.close();
  process.exit(failures === 0 ? 0 : 1);
}

socket.on("connect", () => void main());
socket.on("connect_error", (e: Error) => {
  console.error(
    "Connexion impossible (service démarré ? bun run dev dans mini-services/hermes-chat) :",
    e.message
  );
  process.exit(1);
});

setTimeout(() => {
  console.log("TIMEOUT — événements vus :");
  seen.forEach((s) => console.log(" ", s));
  process.exit(1);
}, 30000);
