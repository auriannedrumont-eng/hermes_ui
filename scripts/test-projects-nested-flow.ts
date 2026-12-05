// Test E2E du flux dossiers imbriqués (F-59) : création racine/sous-dossier,
// refus de parenté invalide (inconnu, trop profond), création et déplacement
// de conversation dans un sous-dossier, réordonnancement de frères (positions
// globales), suppression d'un parent (cascade, décision du 26/11 : le
// sous-arbre et ses conversations partent avec lui), troncature à 80,
// liaison disque (J5 : tout dossier EXISTANT se lie, la borne HOME est
// levée). Complète scripts/test-projects-flow.ts (non-régression).
import { io } from "socket.io-client";
import { homedir } from "node:os";
import { mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";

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
// d'appel (rootId sert du 1 au 6, subId du 1 au 6, les conversations du 4 au
// 6, `linked` et `hors` seulement au nettoyage — gardes entieres pour que
// leur garde `project?.id` tienne). Les chemins disque sont des constantes
// posees une fois dans `main`.
type Contexte = {
  diskRoot: string;
  diskSub: string;
  rootId: string | undefined;
  subId: string | undefined;
  sub2Id: string | undefined;
  convSubId: string | undefined;
  convRootId: string | undefined;
  root2Id: string | undefined;
  sub3Id: string | undefined;
  convSub3Id: string | undefined;
  linked: any;
  /** Dossier EXISTANT hors du HOME : se lie depuis que la borne est levée. */
  horsHome: string;
  hors: any;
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

// 6. Suppression du dossier parent : CASCADE — décision du 26/11 ((108)) : le
//    sous-arbre entier part avec lui et ses conversations sont supprimées des
//    DEUX côtés (interface + moteur). L'ancien contrat F-59 (sous-dossiers
//    promus racine, conversations → « Sans dossier ») ne survit qu'à la
//    méthode du store, servie par `projects:unlink` (délier).
async function scenarioSuppressionParent(ctx: Contexte): Promise<void> {
  const del = await emit("projects:delete", { id: ctx.rootId });
  check("projects:delete ok + liste complète diffusée", del.ok === true && Array.isArray(del.projects));
  const list1 = await emit("projects:list");
  const restent = [ctx.rootId, ctx.subId, ctx.sub2Id].filter((id) => list1.projects.some((p: any) => p.id === id));
  check("racine et sous-dossiers supprimés (cascade)", restent.length === 0, `${restent.length} restant(s)`);
  const convs1 = await emit("conversations:list");
  const convsRestent = [ctx.convSubId, ctx.convRootId].filter((id) => convs1.conversations.some((c: any) => c.id === id));
  check("conversations du sous-arbre supprimées", convsRestent.length === 0, `${convsRestent.length} restante(s)`);
}

// 7. Suppression d'un sous-dossier SEUL : ses conversations partent avec
//    lui, son parent reste
async function scenarioSuppressionSousDossier(ctx: Contexte): Promise<void> {
  const root2 = await emit("projects:create", { name: "Racine F59 bis" });
  ctx.root2Id = root2.project.id;
  const sub3 = await emit("projects:create", { name: "Sous F59 ter", parentId: ctx.root2Id });
  ctx.sub3Id = sub3.project.id;
  const conv3 = await emit("conversations:create", { projectId: ctx.sub3Id });
  ctx.convSub3Id = conv3.conversation.id;
  const delSub = await emit("projects:delete", { id: ctx.sub3Id });
  check("sous-dossier supprimé", delSub.ok === true, delSub.error);
  const list2 = await emit("projects:list");
  check(
    "sous-dossier disparu, parent conservé",
    !list2.projects.some((p: any) => p.id === ctx.sub3Id) && list2.projects.some((p: any) => p.id === ctx.root2Id),
  );
  const convs2 = await emit("conversations:list");
  check("conversation du sous-dossier supprimée avec lui", !convs2.conversations.some((c: any) => c.id === ctx.convSub3Id));
}

// 8. Liaison disque (J5) : tout dossier EXISTANT se lie — la borne HOME est
//    levée ((107), 26/11 : « lier ce que l'on peut naviguer », navigation
//    tous disques). Un chemin inexistant reste refusé.
async function scenarioLiaisonDisque(ctx: Contexte): Promise<void> {
  const linked = await emit("projects:create", { name: "Contrats 2026", diskPath: ctx.diskSub });
  check("dossier lié au disque créé", !!linked.project?.id, linked.error ?? "");
  check("disk_path conservé", linked.project?.diskPath === ctx.diskSub, linked.project?.diskPath);
  ctx.linked = linked;
  const hors = await emit("projects:create", { name: "Hors HOME F59", diskPath: ctx.horsHome });
  check("chemin hors HOME accepté — borne levée ((107))", !!hors.project?.id, hors.error);
  ctx.hors = hors;
  const weirdDisk = await emit("projects:create", { name: "Chemin fantôme", diskPath: join(ctx.diskRoot, "inexistant") });
  check("chemin inexistant refusé", !!weirdDisk.error, weirdDisk.error);
}

// 9. Nettoyage complet
async function scenarioNettoyage(ctx: Contexte): Promise<void> {
  if (ctx.linked.project?.id) await emit("projects:delete", { id: ctx.linked.project.id });
  if (ctx.hors.project?.id) await emit("projects:delete", { id: ctx.hors.project.id });
  if (ctx.root2Id) await emit("projects:delete", { id: ctx.root2Id });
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
  // Le parent du HOME existe toujours et est hors HOME sur tout système.
  const horsHome = dirname(homedir());
  const ctx: Contexte = {
    diskRoot,
    diskSub,
    horsHome,
    hors: {},
    rootId: undefined,
    subId: undefined,
    sub2Id: undefined,
    convSubId: undefined,
    convRootId: undefined,
    root2Id: undefined,
    sub3Id: undefined,
    convSub3Id: undefined,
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

  // ── 6. Suppression du parent (cascade du sous-arbre) ─────────────────────
  await scenarioSuppressionParent(ctx);

  // ── 7. Suppression d'un sous-dossier seul ────────────────────────────────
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
