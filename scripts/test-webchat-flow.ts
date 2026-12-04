// QA « Chats IA web » (fournisseur webchat) — deux volets :
//  1. Unitaires hors service : verrou mono-pilote (dont reprise d'un mort),
//     garde de chemin (../ refusé, rien écrit), filtre de processus du
//     navigateur applicatif, fiches, contrat JSON du pilote (site non vérifié).
//  2. Flux service (si le mini-service écoute sur 3003) : models:list expose
//     le groupe « Chats IA web » (dont l'indisponible), settings roundtrip des
//     réglages webchat, webchat:status, tour webchat:gemini-app refusé
//     explicitement (stream:error qui dit quoi faire — jamais un succès muet).
import { io } from "socket.io-client";
import { mkdtempSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { DriverLock, pidAlive } from "../mini-services/hermes-chat/webchat/lock";
import { resolveUnder, writeGuarded, safeBasename } from "../mini-services/hermes-chat/webchat/paths";
import { isAppBrowserPid } from "../mini-services/hermes-chat/webchat/browser";
import { FICHES, parseWebchatModelId, webchatModelId } from "../mini-services/hermes-chat/webchat/fiches";

let failures = 0;
function check(label: string, ok: boolean, extra = "") {
  console.log(`  ${ok ? "OK  " : "ÉCHEC"} ${label}${extra ? ` — ${extra}` : ""}`);
  if (!ok) failures++;
}

function testFichesWebchat() {
  // ── Fiches ────────────────────────────────────────────────────────────
  const ids = Object.keys(FICHES);
  check("fiches : trois sites", ids.length === 3 && ids.includes("zai") && ids.includes("aistudio") && ids.includes("gemini-app"));
  check("fiches : zai/aistudio vérifiés, gemini-app non", FICHES.zai.verifie && FICHES.aistudio.verifie && !FICHES["gemini-app"].verifie);
  check("fiches : zai expose answer+build", FICHES.zai.modes.includes("answer") && FICHES.zai.modes.includes("build"));
  // Fusion : une entrée par site, la forme de la réponse est OBSERVÉE.
  const parsed = parseWebchatModelId(webchatModelId("zai"));
  check("ids webchat : webchat:<site>", parsed?.site === "zai");
  const legacy = parseWebchatModelId("webchat:zai:build");
  check("ids webchat : format historique accepté (même site)", legacy?.site === "zai");
  check("ids webchat : mode non exposé refusé (historique)", parseWebchatModelId("webchat:aistudio:build") === null);
  check("ids webchat : mode inconnu refusé (historique)", parseWebchatModelId("webchat:zai:nope") === null);
  check("ids webchat : site inconnu refusé", parseWebchatModelId("webchat:inconnu") === null && parseWebchatModelId("webchat:inconnu:answer") === null);
  check(
    "fiches : aistudio carte_candidates présentes",
    (FICHES.aistudio.selecteur_modele?.carte_candidates?.length ?? 0) >= 3,
    `${FICHES.aistudio.selecteur_modele?.carte_candidates?.length ?? 0} candidat(s)`
  );
  check(
    "fiches : aistudio modele=null (modèle courant — pas de slug non relevé)",
    FICHES.aistudio.modele === null
  );
}

function testVerrouMonoPilote() {
  // ── Verrou mono-pilote ────────────────────────────────────────────────
  const lockDir = mkdtempSync(join(tmpdir(), "webchat-qa-"));
  const lock = new DriverLock(join(lockDir, "pilot.lock"));
  const holder = lock.acquire("zai", "answer");
  check("verrou : acquis au premier", holder === null);
  const second = new DriverLock(join(lockDir, "pilot.lock"));
  const refused = second.acquire("aistudio", "answer");
  check("verrou : refusé au second, titulaire nommé", refused !== null && refused.pid === process.pid, `pid ${refused?.pid}`);
  const holderInfo = second.readHolder();
  check("verrou : fiche du titulaire lisible", holderInfo?.site === "zai" && holderInfo?.mode === "answer");

  // Reprise d'un verrou laissé par un processus MORT (spec §2.3).
  const stalePath = join(lockDir, "stale.lock");
  writeFileSync(stalePath, JSON.stringify({ pid: 2_000_000_000, site: "zai", mode: "build", startedAt: new Date().toISOString() }));
  const third = new DriverLock(stalePath);
  check("verrou : reprise d'un processus mort", third.acquire("zai", "build") === null);
  check("pidAlive : 0 et négatif refusés", !pidAlive(0) && !pidAlive(-3) && !pidAlive(Number.NaN));

  // Verrou sur un profil FRAIS — dossier parent inexistant (bug réel du
  // 16/11 : l'écriture du verrou précède la création du dossier par le
  // navigateur → ENOENT déguisé en « verrou tenu par pid -1 »).
  const freshPath = join(lockDir, "profil-frais", "pilot.lock");
  const fresh = new DriverLock(freshPath);
  check(
    "verrou : profil frais (dossier absent) → créé et acquis",
    fresh.acquire("zai", "answer") === null && existsSync(freshPath)
  );
  fresh.release();
  check("verrou : release sur profil frais", !existsSync(freshPath));

  // Touche/release : le verrou d'AUTRUI n'est jamais retiré.
  const shared = join(lockDir, "shared.lock");
  const a = new DriverLock(shared);
  a.acquire("zai", "answer");
  const b = new DriverLock(shared);
  b.release(); // b ne détient pas le verrou : ne doit rien retirer
  check("verrou : release d'autrui sans effet", existsSync(shared));
  a.release();
  check("verrou : release du titulaire", !existsSync(shared));
  rmSync(lockDir, { recursive: true, force: true });
}

function testGardeChemin() {
  // ── Garde de chemin (spec §7.3 : ../ refusé, jamais écrit) ────────────
  const outDir = mkdtempSync(join(tmpdir(), "webchat-out-"));
  const victim = join(tmpdir(), "webchat-qa-victime.txt");
  writeFileSync(victim, "intact");
  const guard = writeGuarded(outDir, [
    { name: "../webchat-qa-victime.txt", base64: Buffer.from("PISTÉ").toString("base64") },
    { name: "..\\webchat-qa-victime.txt", base64: Buffer.from("PISTÉ").toString("base64") },
    { name: "/etc/webchat-qa-escape.txt", base64: Buffer.from("PISTÉ").toString("base64") },
    { name: "..", base64: Buffer.from("PISTÉ").toString("base64") },
    { name: ".hidden", base64: Buffer.from("PISTÉ").toString("base64") },
    { name: "rapport.html", base64: Buffer.from("<h1>ok</h1>").toString("base64") },
  ]);
  check("garde : ../ refusé", guard.refused.some((r) => r.name.includes("..")) && guard.written.every((w) => w.name === "rapport.html"),
    `${guard.refused.length} refus(s)`);
  check("garde : le fichier cible n'a PAS été écrasé", readFileSync(victim, "utf-8") === "intact");
  check("garde : rien d'écrit hors du dossier", !existsSync(join(tmpdir(), "webchat-qa-escape.txt")));
  const inDir = readdirSync(outDir);
  check("garde : contenu du dossier = uniquement le fichier sûr", inDir.length === 1 && inDir[0] === "rapport.html", inDir.join(", "));
  check("garde : resolveUnder refuse les chemins absolus", resolveUnder(outDir, "/etc/passwd") === null);
  check("garde : safeBasename vide → refus", safeBasename("   ") === "" && resolveUnder(outDir, "   ") === null);
  rmSync(outDir, { recursive: true, force: true });
  rmSync(victim, { force: true });
}

async function testFiltreProcessus() {
  // ── Filtre de processus (spec §2.2/§7.6 : jamais le navigateur personnel) ──
  const fakeProfile = mkdtempSync(join(tmpdir(), "webchat-prof-"));
  // isAppBrowserPid est désormais async (Promise<boolean>) : sans await,
  // la comparaison à false testait une Promise toujours truthy.
  check("filtre : pid inexistant refusé", (await isAppBrowserPid(2_000_000_001, fakeProfile)) === false);
  check("filtre : pid 0/négatif refusé", (await isAppBrowserPid(0, fakeProfile)) === false && (await isAppBrowserPid(-1, fakeProfile)) === false);
  rmSync(fakeProfile, { recursive: true, force: true });
}

function testContratPilote() {
  // ── Contrat JSON du pilote (site non vérifié — sans navigateur) ───────
  const driverPath = join(import.meta.dir, "..", "mini-services", "hermes-chat", "webchat", "driver.ts");
  const proc = Bun.spawnSync([process.execPath, driverPath, "--site", "gemini-app", "--prompt", "bonjour"]);
  const lastLine = proc.stdout.toString().trim().split("\n").filter(Boolean).pop() ?? "";
  let json: any = {};
  try { json = JSON.parse(lastLine); } catch { /* ligne manquante */ }
  check("pilote gemini-app : ok:false explicite", json.ok === false && typeof json.error === "string" && json.error.includes("indisponible"), json.error?.slice(0, 60));
  check("pilote gemini-app : code de sortie non nul", proc.exitCode !== 0, `code ${proc.exitCode}`);
  check("pilote : une seule ligne JSON (contrat stdout)", proc.stdout.toString().trim().split("\n").filter(Boolean).length === 1);

  // Site inconnu : refus franc AVANT toute ouverture de navigateur.
  const bad = Bun.spawnSync([process.execPath, driverPath, "--site", "inconnu", "--prompt", "x"]);
  const badJson = JSON.parse(bad.stdout.toString().trim().split("\n").filter(Boolean).pop() ?? "{}");
  check("pilote : site inconnu refusé", badJson.ok === false && String(badJson.error).includes("site inconnu"));

  // Consigne manquante : refus franc.
  const noPrompt = Bun.spawnSync([process.execPath, driverPath, "--site", "gemini-app"]);
  const noPromptJson = JSON.parse(noPrompt.stdout.toString().trim().split("\n").filter(Boolean).pop() ?? "{}");
  check("pilote : consigne manquante refusée", noPromptJson.ok === false && String(noPromptJson.error).includes("consigne manquante"));
}

async function unitTests() {
  console.log("1. Unitaires (hors service)");
  testFichesWebchat();
  testVerrouMonoPilote();
  testGardeChemin();
  await testFiltreProcessus();
  testContratPilote();
}

/** Contexte des scénarios du flux service : socket live et fermeture emit (ack). */
interface ServiceCtx {
  socket: ReturnType<typeof io>;
  emit: (event: string, payload?: unknown) => Promise<any>;
}

/** État partagé : conversation créée par le scénario du tour, supprimée par le nettoyage. */
interface ServiceState {
  conversationId: any;
}

/** Contrôles du groupe webchat dans models:list. */
async function scenarioModelsList(ctx: ServiceCtx) {
  // models:list : le groupe « Chats IA web » est à part, toujours proposé.
  // Fusion : UNE entrée par site (la forme de la réponse est observée).
  const ml = await ctx.emit("models:list");
  const webchat = (ml.models ?? []).filter((m: any) => m.webchat === true);
  check("models:list : groupe webchat présent", webchat.length >= 3, `${webchat.length} entrée(s)`);
  check("models:list : provider « Chats IA web »", webchat.every((m: any) => m.provider === "Chats IA web"));
  check("models:list : gemini-app indisponible", webchat.some((m: any) => m.id === "webchat:gemini-app" && m.available === false));
  check("models:list : z.ai en entrée unique", webchat.some((m: any) => m.id === "webchat:zai" && m.available !== false));
  check("models:list : aistudio en entrée unique", webchat.some((m: any) => m.id === "webchat:aistudio" && m.available !== false));
  check("models:list : plus d'entrée par mode", !webchat.some((m: any) => /webchat:[a-z-]+:(answer|build)$/.test(m.id)));
}

/** Roundtrip settings:set / settings:get de fork.webchat.port. */
async function scenarioReglagesRoundtrip(ctx: ServiceCtx) {
  // Réglages serveur roundtrip (clés du volet « Chats web »).
  const setPort = await ctx.emit("settings:set", { key: "fork.webchat.port", value: 9223 });
  check("settings:set fork.webchat.port", setPort.ok === true);
  const getPort = await ctx.emit("settings:get", { key: "fork.webchat.port" });
  check("settings:get roundtrip", Number(getPort.value) === 9223, String(getPort.value));
}

/** Contrôles de webchat:status. */
async function scenarioWebchatStatus(ctx: ServiceCtx) {
  // webchat:status : sondes réelles (sans navigateur ici).
  const st = await ctx.emit("webchat:status");
  check("webchat:status : sites", Array.isArray(st.sites) && st.sites.length === 3);
  check("webchat:status : config avec défauts", Number(st.config?.port) === 9223 || Number(st.config?.port) === 9222, `port ${st.config?.port}`);
  check("webchat:status : browserFound honnête", typeof st.config?.browserFound === "string");
}

/** Tour refusé sur site non vérifié ; écrit la conversation d'essai dans l'état. */
async function scenarioTourRefuse(ctx: ServiceCtx, state: ServiceState) {
  // Tour sur un site non vérifié : refus explicite qui dit quoi faire.
  const conv = await ctx.emit("conversations:create", {});
  state.conversationId = conv.conversation?.id;
  const errEvent: any = await new Promise((resolve) => {
    const t = setTimeout(() => resolve({ error: "timeout stream:error" }), 15000);
    ctx.socket.on("stream:error", (p: any) => { clearTimeout(t); resolve(p); });
    ctx.socket.emit("chat:send", { conversationId: state.conversationId, content: "bonjour", model: "webchat:gemini-app" }, () => {});
  });
  check("tour gemini-app : stream:error explicite", typeof errEvent.error === "string" && errEvent.error.includes("indisponible"), errEvent.error?.slice(0, 70));
  const noTool: any = await new Promise((resolve) => {
    const t = setTimeout(() => resolve({}), 3000);
    ctx.socket.on("stream:error", (p: any) => { clearTimeout(t); resolve(p); });
  });
  check("tour gemini-app : aucun outil simulé", !noTool.toolEvents || noTool.toolEvents.length === 0);
}

/** Contrôle de webchat:close sans navigateur. */
async function scenarioWebchatClose(ctx: ServiceCtx) {
  // webchat:close sans navigateur lancé : ok, sans rien casser.
  const closed = await ctx.emit("webchat:close");
  check("webchat:close sans navigateur", closed.ok === true && closed.closed === false, JSON.stringify(closed));
}

async function serviceTests() {
  console.log("2. Flux service (mini-service sur 3003)");
  const socket = io("http://localhost:3003", { transports: ["websocket"], timeout: 4000 });
  const emit = (event: string, payload?: unknown): Promise<any> =>
    new Promise((resolve) => {
      const t = setTimeout(() => resolve({ error: "timeout service" }), 8000);
      if (payload === undefined) socket.emit(event, (res: any) => { clearTimeout(t); resolve(res ?? {}); });
      else socket.emit(event, payload, (res: any) => { clearTimeout(t); resolve(res ?? {}); });
    });

  await new Promise((resolve) => socket.on("connect", () => resolve(null)).on("connect_error", () => resolve(null)));
  if (!socket.connected) {
    console.log("  SAUTÉ — mini-service non joignable sur 3003 (lancez-le pour ce volet)");
    socket.close();
    return;
  }

  const ctx: ServiceCtx = { socket, emit };
  const state: ServiceState = { conversationId: undefined };

  await scenarioModelsList(ctx);
  await scenarioReglagesRoundtrip(ctx);
  await scenarioWebchatStatus(ctx);
  await scenarioTourRefuse(ctx, state);
  await scenarioWebchatClose(ctx);

  // Nettoyage : réglage de test + conversation.
  await emit("settings:set", { key: "fork.webchat.port", value: 9222 });
  await emit("conversations:delete", { id: state.conversationId });
  socket.close();
}

await unitTests();
await serviceTests();
console.log(
  failures === 0
    ? "\nSUCCÈS — QA webchat validée"
    : `\n${failures} échec(s) — QA webchat incomplète`
);
process.exit(failures === 0 ? 0 : 1);
