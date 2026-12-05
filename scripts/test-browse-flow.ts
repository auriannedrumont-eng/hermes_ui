// Browsing agent (§7.8) — la CHAÎNE COMPLÈTE contre la pile jetable : la
// fausse gateway canonique joue un tour avec un web_search réussi (sortie
// réelle du moteur), le service réduit la trame, pousse `stream:browse`,
// puis persiste les pages comme sources du message avec leur origine.
//   1. pendant le tour : `stream:browse` porte les URLs réelles, une fois
//      chacune (dédoublonnage par URL) ;
//   2. à la clôture : `stream:done.message.sources` = 2 pages, titres du
//      moteur, `sourcesOrigin = "tools"` ;
//   3. relu par `conversations:open` : les sources sont bien EN BASE (pas
//      seulement dans l'événement) ;
//   4. second tour SANS outil : aucune page, aucune source — la pastille ne
//      s'allume pas pour rien.
import { io } from "socket.io-client";
import { spawn, type ChildProcess } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { startFakeGateway, type FakeGateway } from "../mini-services/hermes-chat/scripts/fake-gateway-v2";
import { creerDossierDeBanc } from "./banc-projet";

const TOKEN = "test-jeton-browse";
const SOCK_URL = "http://localhost:3353";
const FILES_PORT = "3354";
const DB_DIR = fileURLToPath(new URL("../db-test-browse-flow", import.meta.url));
const GW_PORT = 9323;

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
    HERMES_CHAT_PORT: "3353",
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

/** Joue un tour et rend ce que le client a VU (pages + message final). */
function jouerTour(
  socket: any,
  conversationId: string,
  contenu: string
): Promise<{ pages: string[]; done: any }> {
  return new Promise((resolve, reject) => {
    const pages: string[] = [];
    const onBrowse = (p: any) => {
      if (p?.conversationId === conversationId && p?.hit?.url) pages.push(String(p.hit.url));
    };
    const onDone = (p: any) => {
      if (p?.conversationId !== conversationId) return;
      socket.off("stream:browse", onBrowse);
      socket.off("stream:done", onDone);
      socket.off("stream:error", onError);
      resolve({ pages, done: p });
    };
    const onError = (p: any) => {
      socket.off("stream:browse", onBrowse);
      socket.off("stream:done", onDone);
      socket.off("stream:error", onError);
      reject(new Error(`stream:error : ${p?.error ?? JSON.stringify(p)}`));
    };
    socket.on("stream:browse", onBrowse);
    socket.on("stream:done", onDone);
    socket.on("stream:error", onError);
    socket.emit("chat:send", { conversationId, content: contenu });
    setTimeout(() => reject(new Error("timeout tour")), 25000);
  });
}

async function main() {
  const gw = startFakeGateway(GW_PORT, 400, true);
  await gw.ready();
  const svc = await startService(gw);
  let socket: any = null;
  try {
    socket = await connectSocket();
    await wait(1500); // hello + sonde gateway

    // Règle ((127)) : la PREMIÈRE conversation d'une base neuve doit être
    // rangée dans un dossier — le banc crée le sien, comme l'utilisatrice.
    const dossier = await creerDossierDeBanc(socket, "Dossier de banc browse");
    const created = await emitAck(socket, "conversations:create", { title: "browse-flow", projectId: dossier });
    const conversationId = created?.conversation?.id ?? created?.id;
    if (!conversationId) throw new Error(`conversation non créée : ${JSON.stringify(created)}`);

    console.log("[1-2] tour AVEC web_search : pages en direct, sources persistées");
    const { pages, done } = await jouerTour(socket, conversationId, "cherche la doc de bun");
    check("deux stream:browse, URLs réelles du moteur", pages.length === 2 && pages.includes("https://bun.com/docs"), `${pages.length} — ${pages.join(", ")}`);
    check("pas de doublon d'URL dans les événements", new Set(pages).size === pages.length);
    const msg = done?.message;
    check("stream:done porte 2 sources", (msg?.sources?.length ?? 0) === 2, `${msg?.sources?.length ?? 0}`);
    check("titres du moteur conservés", msg?.sources?.[0]?.title === "Bun — Documentation");
    check("origine des sources = tools", msg?.sourcesOrigin === "tools", String(msg?.sourcesOrigin));

    console.log("[3] les sources sont EN BASE (relues par conversations:open)");
    const opened = await emitAck(socket, "conversations:open", { id: conversationId });
    const relu = (opened?.messages ?? []).find((m: any) => m?.role === "assistant");
    check("message relu avec 2 sources et l'origine tools",
      (relu?.sources?.length ?? 0) === 2 && relu?.sourcesOrigin === "tools",
      `${relu?.sources?.length ?? 0} / ${relu?.sourcesOrigin}`);

    console.log("[4] deuxième tour SANS outil : aucune page, aucune source");
    // La fausse gateway ne joue la recherche que si le prompt dit
    // « cherche » — un tour ordinaire ne doit produire NI page NI source.
    const created2 = await emitAck(socket, "conversations:create", { title: "browse-sans-outil", projectId: dossier });
    const conv2 = created2?.conversation?.id ?? created2?.id;
    const t2 = await jouerTour(socket, conv2, "bonjour, merci beaucoup");
    check("un tour sans outil ne porte aucune source",
      (t2.done?.message?.sources?.length ?? 0) === 0 && (t2.done?.message?.sourcesOrigin ?? null) === null,
      `${t2.done?.message?.sources?.length ?? 0} / ${t2.done?.message?.sourcesOrigin}`);
    check("aucun stream:browse au 2e tour", t2.pages.length === 0, `${t2.pages.length}`);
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
  console.log(failures === 0 ? "\nBrowsing agent (flux) : 0 échec" : `\nBrowsing agent (flux) : ${failures} échec(s)`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error("Erreur du test :", e);
  process.exit(1);
});
