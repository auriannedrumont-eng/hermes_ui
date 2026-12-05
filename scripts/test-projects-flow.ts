// Test E2E du flux projets : création, renommage, rangement, réordonnancement,
// suppression (retombée « Sans projet ») + réglages serveur persistés.
import { io } from "socket.io-client";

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

/** État partagé entre scénarios : projets Alpha et Beta, conversations de test. */
interface ProjectsFlowState {
  a: any;
  b: any;
  conv: any;
  conv2: any;
}

/** Blocs 1 à 5 : liste initiale, création des deux projets, nom vide refusé,
 *  conversation créée dans Alpha, compat create sans payload. */
async function runCreationScenario(state: ProjectsFlowState) {
  // 1. Liste initiale
  const list0 = await emit("projects:list");
  check("projects:list", Array.isArray(list0.projects), `${list0.projects.length} projet(s)`);

  // 2. Création de deux projets
  state.a = await emit("projects:create", { name: "Projet Alpha" });
  state.b = await emit("projects:create", { name: "Projet Beta" });
  check("projects:create Alpha", !!state.a.project, state.a.project?.id);
  check("projects:create Beta", !!state.b.project, state.b.project?.id);
  check("positions croissantes", state.a.project.position < state.b.project.position, `${state.a.project.position} < ${state.b.project.position}`);

  // 3. Nom vide refusé
  const bad = await emit("projects:create", { name: "   " });
  check("nom vide refusé", !!bad.error, bad.error);

  // 4. Conversation créée directement dans Alpha
  state.conv = await emit("conversations:create", { projectId: state.a.project.id });
  check("conversation dans Alpha", state.conv.conversation?.projectId === state.a.project.id, state.conv.conversation?.id);

  // 5. Compat ancien appel : emit(event, cb) sans payload
  state.conv2 = await emit("conversations:create");
  check("compat create sans payload", state.conv2.conversation?.projectId == null, state.conv2.conversation?.id);
}

/** Bloc 6 : déplacement de la conversation vers Beta, retour « Sans projet »,
 *  refus d'un projet inconnu. */
async function runMoveScenario(state: ProjectsFlowState) {
  // 6. Déplacement vers Beta puis retour « Sans projet »
  const moved = await emit("conversations:move", { id: state.conv.conversation.id, projectId: state.b.project.id });
  check("move vers Beta", moved.conversation?.projectId === state.b.project.id);
  const back = await emit("conversations:move", { id: state.conv.conversation.id, projectId: null });
  check("move vers Sans projet", back.conversation?.projectId == null);
  const badMove = await emit("conversations:move", { id: state.conv.conversation.id, projectId: "inexistant" });
  check("move vers projet inconnu refusé", !!badMove.error, badMove.error);
}

/** Blocs 7 à 9 : renommage d'Alpha, projectId exposé par conversations:list,
 *  réordonnancement (Beta avant Alpha). */
async function runRenameReorderScenario(state: ProjectsFlowState) {
  // 7. Renommage
  const renamed = await emit("projects:rename", { id: state.a.project.id, name: "Projet Alpha 2" });
  check("projects:rename", renamed.project?.name === "Projet Alpha 2");

  // 8. La liste des conversations expose projectId
  const convs = await emit("conversations:list");
  const withProject = convs.conversations.find((c: any) => c.id === state.conv.conversation.id);
  check("conversations:list expose projectId", withProject?.projectId == null, JSON.stringify(withProject?.projectId));

  // 9. Réordonnancement (Beta avant Alpha)
  const reordered = await emit("projects:reorder", { ids: [state.b.project.id, state.a.project.id] });
  const posB = reordered.projects.find((p: any) => p.id === state.b.project.id)?.position;
  const posA = reordered.projects.find((p: any) => p.id === state.a.project.id)?.position;
  check("projects:reorder", posB === 0 && posA === 1, `Beta=${posB}, Alpha=${posA}`);
}

/** Clé du tour de réglages : AUTORISÉE par la liste blanche stricte de
 *  settings:set (revue P1-P7, B7 — une clé libre comme `fork.test` est
 *  refusée). `hermes.pricing` est sans effet tant que ce n'est pas un JSON
 *  de tarifs valide ; la valeur d'avant est remise en fin de bloc. */
const CLE_REGLAGE = "hermes.pricing";

/** Bloc 10 : réglages serveur persistés. */
async function runSettingsScenario() {
  // 10. Réglages serveur persistés
  const avant = await emit("settings:get", { key: CLE_REGLAGE });
  const set1 = await emit("settings:set", { key: CLE_REGLAGE, value: "v1" });
  check("settings:set", set1.ok === true, set1.error);
  const get1 = await emit("settings:get", { key: CLE_REGLAGE });
  check("settings:get", get1.value === "v1", get1.value);
  const set2 = await emit("settings:set", { key: CLE_REGLAGE, value: "v2" });
  const get2 = await emit("settings:get", { key: CLE_REGLAGE });
  check("settings:set écrase", get2.value === "v2", get2.value);
  const refuse = await emit("settings:set", { key: "fork.test", value: "x" });
  check("clé hors liste blanche refusée (B7)", !!refuse.error, refuse.error);
  await emit("settings:set", { key: CLE_REGLAGE, value: avant.value ?? "" });
}

/** Bloc 11 : suppression de Beta — cascade : ses conversations partent avec lui. */
async function runDeletionScenario(state: ProjectsFlowState) {
  // 11. Suppression de Beta : ses conversations partent avec lui (cascade)
  const moved2 = await emit("conversations:move", { id: state.conv.conversation.id, projectId: state.b.project.id });
  check("pré-suppression : conv dans Beta", moved2.conversation?.projectId === state.b.project.id);
  const del = await emit("projects:delete", { id: state.b.project.id });
  check("projects:delete", del.ok === true);
  const convs2 = await emit("conversations:list");
  const after = convs2.conversations.find((c: any) => c.id === state.conv.conversation.id);
  // Décision du 26/11 ((108)) : supprimer un dossier purge ses conversations
  // des DEUX côtés — elles ne « retombent » plus dans « Sans projet ».
  // L'ancien contrôle (`after?.projectId == null`) passait à vide dès que
  // la conversation avait disparu.
  check("conv du dossier supprimée avec lui (cascade)", !after, JSON.stringify(after?.projectId ?? "absente"));
  const listEnd = await emit("projects:list");
  check("Beta disparu de la liste", !listEnd.projects.some((p: any) => p.id === state.b.project.id));
}

/** Bloc 12 : supprime la conversation de test et le projet Alpha (le réglage
 *  est remis par le bloc 10 lui-même). */
async function runCleanupScenario(state: ProjectsFlowState) {
  // 12. Nettoyage : conversation de test + projet Alpha
  await emit("conversations:delete", { id: state.conv.conversation.id });
  await emit("conversations:delete", { id: state.conv2.conversation.id });
  await emit("projects:delete", { id: state.a.project.id });
  log("nettoyage effectué");
}

async function main() {
  const state: ProjectsFlowState = { a: null, b: null, conv: null, conv2: null };

  await runCreationScenario(state);
  await runMoveScenario(state);
  await runRenameReorderScenario(state);
  await runSettingsScenario();
  await runDeletionScenario(state);
  await runCleanupScenario(state);

  console.log(
    failures === 0
      ? "\nSUCCÈS — flux projets + réglages validé"
      : `\n${failures} échec(s) — flux incomplet`
  );
  socket.close();
  process.exit(failures === 0 ? 0 : 1);
}

socket.on("connect", () => void main());
socket.on("connect_error", (e: Error) => {
  console.error("Connexion impossible (service démarré ? bun run dev dans mini-services/hermes-chat) :", e.message);
  process.exit(1);
});

setTimeout(() => {
  console.log("TIMEOUT — événements vus :");
  seen.forEach((s) => console.log(" ", s));
  process.exit(1);
}, 30000);
