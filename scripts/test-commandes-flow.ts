// Commandes du moteur dans le chat (26/12) — la CHAÎNE COMPLÈTE contre la
// pile jetable : le client envoie « /… » par chat:send, le service reconnaît
// une commande, l'envoie au moteur par `slash.exec` (fausse gateway
// canonique) et pose le bloc « Commande » — SANS tour de modèle.
//   1. « /status » : attente « Commande /status… », puis bloc avec la sortie
//      du moteur ; aucun prompt.submit ; le bloc est EN BASE (relu) ;
//   2. « /xyz » : le refus du moteur s'écrit (raison + renvoi à /help) ;
//   3. « /skill … » : le moteur prépare un tour — sa remarque devient un
//      bloc, puis un tour de modèle ordinaire part avec SON message ;
//   4. « bonjour » et « // commentaire » : toujours un tour de modèle, aucune
//      commande — la règle ne déborde pas.
import { io } from "socket.io-client";
import { spawn, type ChildProcess } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { startFakeGateway, type FakeGateway } from "../mini-services/hermes-chat/scripts/fake-gateway-v2";
import { creerDossierDeBanc } from "./banc-projet";

const TOKEN = "test-jeton-commandes";
const SOCK_URL = "http://localhost:3363";
const FILES_PORT = "3364";
const DB_DIR = fileURLToPath(new URL("../db-test-commandes-flow", import.meta.url));
const GW_PORT = 9324;

let failures = 0;
function check(label: string, ok: boolean, extra = "") {
  console.log(`  ${ok ? "OK" : "ÉCHEC"}  ${label}${extra ? ` — ${extra}` : ""}`);
  if (!ok) failures++;
}
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function emitAck(s: any, event: string, payload?: unknown): Promise<any> {
  return new Promise((resolve) => {
    const t = setTimeout(() => resolve(null), 9000);
    if (payload === undefined) s.emit(event, (res: any) => { clearTimeout(t); resolve(res ?? {}); });
    else s.emit(event, payload, (res: any) => { clearTimeout(t); resolve(res ?? {}); });
  });
}

function startService(gw: FakeGateway): Promise<ChildProcess> {
  rmSync(DB_DIR, { recursive: true, force: true });
  mkdirSync(DB_DIR, { recursive: true });
  const env: Record<string, string | undefined> = {
    ...process.env,
    HERMES_SERVICE_TOKEN: TOKEN,
    HERMES_CHAT_PORT: "3363",
    HERMES_CHAT_FILES_PORT: FILES_PORT,
    HERMES_CHAT_DB: join(DB_DIR, "hermes-chat.sqlite"),
    HERMES_GATEWAY_ATTACH_JSON: JSON.stringify({ ticket: gw.ticket, url: gw.url }),
  };
  delete env.HERMES_GATEWAY_URL;
  delete env.HERMES_GATEWAY_TOKEN;
  const proc = spawn("bun", ["mini-services/hermes-chat/index.ts"], {
    cwd: fileURLToPath(new URL("..", import.meta.url)),
    env: env as Record<string, string>,
    stdio: ["ignore", "pipe", "pipe"],
  });
  return new Promise((resolve, reject) => {
    let buf = "";
    const onData = (d: Buffer) => {
      buf += d.toString();
      if (buf.includes("service des pièces jointes démarré")) {
        cleanup();
        resolve(proc);
      }
    };
    (proc.stdout as any).on("data", onData);
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error(`service non démarré en 40 s — sortie: ${buf.slice(-400)}`));
    }, 40000);
    function cleanup() { clearTimeout(timer); (proc.stdout as any).off("data", onData); }
  });
}

function connectSocket(): Promise<any> {
  return new Promise((resolve, reject) => {
    const s = io(SOCK_URL, { transports: ["websocket"], timeout: 6000, auth: { token: TOKEN } });
    const guard = setTimeout(() => { s.close(); reject(new Error("timeout connexion socket")); }, 7000);
    s.on("connect", () => { clearTimeout(guard); resolve(s); });
    s.on("connect_error", (e: any) => { clearTimeout(guard); reject(new Error(e?.message)); });
  });
}

/** Journal brut : tout ce que le client VOIT, dans l'ordre (plusieurs tours). */
function journaliser(socket: any) {
  const journal: Array<{ event: string; payload: any }> = [];
  for (const ev of ["stream:start", "stream:status", "stream:delta", "stream:done", "stream:error", "message:appended"]) {
    socket.on(ev, (payload: any) => journal.push({ event: ev, payload }));
  }
  return journal;
}

/** Attend que `nombre` stream:done de PLUS soient survenus depuis `debut`. */
async function attendreFins(
  journal: Array<{ event: string; payload: any }>,
  conversationId: string,
  depuis: number,
  nombre: number,
): Promise<{ evenements: Array<{ event: string; payload: any }>; erreur: any | null }> {
  const Deadline = Date.now() + 30000;
  while (Date.now() < Deadline) {
    const evenements = journal.slice(depuis).filter((e) => e.payload?.conversationId === conversationId);
    const erreur = evenements.find((e) => e.event === "stream:error");
    if (erreur) return { evenements, erreur: erreur.payload };
    if (evenements.filter((e) => e.event === "stream:done").length >= nombre) return { evenements, erreur: null };
    await wait(60);
  }
  throw new Error(`timeout : ${nombre} stream:done non reçus pour ${conversationId}`);
}

function envoyer(socket: any, journal: Array<{ event: string; payload: any }>, conversationId: string, contenu: string, fins = 1) {
  const depuis = journal.length;
  socket.emit("chat:send", { conversationId, content: contenu });
  return attendreFins(journal, conversationId, depuis, fins);
}

async function main() {
  const gw = startFakeGateway(GW_PORT, 300, false);
  await gw.ready();
  const svc = await startService(gw);
  let socket: any = null;
  try {
    socket = await connectSocket();
    await wait(1500); // hello + sonde gateway

    // Règle ((127)) : la PREMIÈRE conversation d'une base neuve doit être
    // rangée dans un dossier — le banc crée le sien, comme l'utilisatrice.
    const dossier = await creerDossierDeBanc(socket, "Dossier de banc commandes");
    const created = await emitAck(socket, "conversations:create", { title: "commandes-flow", projectId: dossier });
    const conversationId = created?.conversation?.id ?? created?.id;
    if (!conversationId) throw new Error(`conversation non créée : ${JSON.stringify(created)}`);
    const journal = journaliser(socket);

    console.log("[1] « /status » : commande exécutée par le moteur, sans tour de modèle");
    const a = await envoyer(socket, journal, conversationId, "/status");
    check("aucun stream:error", a.erreur === null, JSON.stringify(a.erreur ?? ""));
    const flux = a.evenements.filter((e) => e.event.startsWith("stream:")).map((e) => e.event);
    check("attente puis bloc : stream:start, stream:status, stream:done",
      flux.join(",") === "stream:start,stream:status,stream:done",
      flux.join(","));
    const bulle = a.evenements.filter(
      (e) => e.event === "message:appended" && e.payload?.message?.role === "user",
    );
    check("une seule bulle : le texte tapé, tel quel",
      bulle.length === 1 && bulle[0].payload.message.content === "/status",
      JSON.stringify(bulle.map((b) => b.payload.message.content)));
    const statut = a.evenements.find((e) => e.event === "stream:status")?.payload?.status;
    check("ligne d'attente « Commande /status… »", statut === "Commande /status…", String(statut));
    const bloc = a.evenements.find((e) => e.event === "stream:done")?.payload?.message;
    check("bloc « Commande » avec la sortie du moteur",
      bloc?.role === "assistant" && bloc?.kind === "command" && bloc?.content === "Sortie factice de /status",
      JSON.stringify({ role: bloc?.role, kind: bloc?.kind, content: bloc?.content }));
    check("aucun modèle sur le bloc", !bloc?.model, String(bloc?.model));
    const commandes = gw.stats.commands.map((c) => String(c.command));
    check("le moteur a reçu « /status » par slash.exec", commandes.includes("/status"), commandes.join(" | "));
    check("la commande part sur la session moteur de la conversation",
      typeof gw.stats.commands[0]?.session_id === "string" && gw.stats.commands[0].session_id.length > 0,
      String(gw.stats.commands[0]?.session_id));
    check("aucun prompt.submit pour la commande", gw.stats.submits.length === 0, `${gw.stats.submits.length}`);
    const opened = await emitAck(socket, "conversations:open", { id: conversationId });
    const relu = (opened?.messages ?? []).map((m: any) => `${m.role}:${m.kind ?? "-"}:${m.content}`);
    check("relu en base : bulle « /status » puis bloc marqué « command »",
      relu.join(" ; ") === "user:-:/status ; assistant:command:Sortie factice de /status",
      relu.join(" ; "));

    console.log("[2] « /xyz » : le refus du moteur s'écrit, avec son renvoi à /help");
    const b = await envoyer(socket, journal, conversationId, "/xyz avec args");
    const refus = b.evenements.find((e) => e.event === "stream:done")?.payload?.message;
    check("bloc du refus, texte exact",
      refus?.kind === "command" &&
        refus?.content === "Commande indisponible ici : /xyz\n\n/help liste les commandes qui tournent ici.",
      JSON.stringify(refus?.content));
    check("la commande inconnue a bien été demandée au moteur (lui seul décide)",
      gw.stats.commands.some((c) => c.command === "/xyz avec args"),
      gw.stats.commands.map((c) => c.command).join(" | "));
    check("toujours aucun tour de modèle", gw.stats.submits.length === 0, `${gw.stats.submits.length}`);

    console.log("[3] « /skill … » : le moteur prépare un tour — remarque en bloc, puis tour de modèle");
    const c = await envoyer(socket, journal, conversationId, "/skill pdf facture.pdf", 2);
    const dones = c.evenements.filter((e) => e.event === "stream:done");
    check("deux fins : l'attente de la commande, puis le tour du modèle", dones.length === 2, `${dones.length}`);
    const remarque = c.evenements.find(
      (e) => e.event === "message:appended" && e.payload?.message?.role === "assistant",
    )?.payload?.message;
    check("la remarque du moteur devient un bloc « Commande »",
      remarque?.kind === "command" && remarque?.content === "La compétence est chargée.",
      JSON.stringify(remarque?.content));
    check("l'attente se ferme sans bloc", dones[0]?.payload?.message === undefined, JSON.stringify(dones[0]?.payload?.message ?? null));
    const reponse = dones[1]?.payload?.message;
    check("un tour de modèle ordinaire a suivi : réponse sans marque de commande",
      reponse?.role === "assistant" && reponse?.kind === undefined && typeof reponse?.content === "string" && reponse.content.length > 0,
      JSON.stringify({ kind: reponse?.kind, content: reponse?.content }));
    const derniereSoumission = String(gw.stats.submits.at(-1)?.text ?? "");
    check("le tour part avec le message construit par le moteur — le texte tapé reste la bulle",
      derniereSoumission.includes("Compétence demandée : /skill pdf facture.pdf"),
      derniereSoumission.slice(0, 160));
    const fil = (await emitAck(socket, "conversations:open", { id: conversationId }))?.messages ?? [];
    check("la bulle de l'utilisatrice garde le texte tapé",
      fil.some((m: any) => m.role === "user" && m.content === "/skill pdf facture.pdf"));

    console.log("[4] « bonjour » et « // commentaire » : toujours un tour de modèle, jamais une commande");
    const avant = { submits: gw.stats.submits.length, commands: gw.stats.commands.length };
    const d = await envoyer(socket, journal, conversationId, "bonjour, merci beaucoup");
    check("« bonjour » : un tour de modèle (prompt.submit), réponse ordinaire",
      gw.stats.submits.length === avant.submits + 1 && d.evenements.find((e) => e.event === "stream:done")?.payload?.message?.kind === undefined,
      `${gw.stats.submits.length - avant.submits} soumission(s)`);
    await envoyer(socket, journal, conversationId, "// commentaire de code");
    check("« // commentaire » : un tour de modèle, aucune commande",
      gw.stats.submits.length === avant.submits + 2 && gw.stats.commands.length === avant.commands,
      `${gw.stats.commands.length - avant.commands} commande(s) en plus`);
  } finally {
    socket?.close();
    svc.kill();
    await new Promise<void>((resolve) => {
      const fin = setTimeout(resolve, 3000);
      svc.once("exit", () => { clearTimeout(fin); resolve(); });
    });
    await gw.close();
    // Windows relâche la base quelques instants après la sortie du service.
    rmSync(DB_DIR, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }
  console.log(failures === 0 ? "\nCommandes du moteur (flux) : 0 échec" : `\nCommandes du moteur (flux) : ${failures} échec(s)`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error("Erreur du test :", e);
  process.exit(1);
});
