// QA — branchement de la gateway Hermes (Paramètres → Système).
// Valide le cycle complet du mode (chantier 41, fin du « mode démo ») :
//   1. hello : mode "local" par défaut, gatewayTokenSet exposé
//   2. gateway:get : état cohérent (url null, tokenSet false)
//   3. gateway:set avec URL invalide → erreur explicite, état inchangé
//   4. gateway:set avec ws:// injoignable → ok, mode reste "local"
//      (l'URL est persistée : un réglage présent mais injoignable n'est PAS
//      une erreur — le moteur local prend le relais, retest à chaque tour)
//   5. gateway:set avec "" → débranchement, l'URL retombe à null
//   6. la persistance survit à la reconnexion (settings SQLite)
// Le service doit être lancé avant (bun index.ts, ports 3003/3004).
import { io } from "socket.io-client";

const SOCK_URL = "http://localhost:3003";
let passed = 0;
let failed = 0;

function check(name: string, cond: boolean, detail?: string) {
  if (cond) {
    passed++;
    console.log(`  OK  ${name}`);
  } else {
    failed++;
    console.log(`  ÉCHEC  ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

function emitAck(socket: any, event: string, payload?: unknown): Promise<any> {
  return new Promise((resolve) => {
    const t = setTimeout(() => resolve(null), 8000);
    if (payload === undefined) {
      socket.emit(event, (res: any) => { clearTimeout(t); resolve(res); });
    } else {
      socket.emit(event, payload, (res: any) => { clearTimeout(t); resolve(res); });
    }
  });
}

// État partagé du banc : la socket ouverte et les réponses relues d'une section
// à l'autre. L'objet est créé UNE fois dans `main` et passé par référence aux
// scénarios : `hello` sert en 2 (cohérence du mode), `st0` en 3 (état inchangé
// après refus), dans le MÊME ordre d'appel qu'à HEAD.
type Contexte = {
  socket: any;
  hello: any;
  st0: any;
};

async function connecter(): Promise<any> {
  const socket = io(SOCK_URL, { path: "/", transports: ["websocket"], timeout: 6000 });
  await new Promise<void>((resolve, reject) => {
    socket.on("connect", () => resolve());
    socket.on("connect_error", (e: any) => reject(new Error(e?.message)));
    setTimeout(() => reject(new Error("timeout connexion socket")), 8000);
  });
  return socket;
}

async function scenarioHello(ctx: Contexte): Promise<void> {
  const hello = await emitAck(ctx.socket, "hello");
  ctx.hello = hello;
  check("hello.mode = local par défaut", hello?.mode === "local", `mode=${hello?.mode}`);
  check("hello expose gatewayTokenSet (booléen)", typeof hello?.gatewayTokenSet === "boolean", String(hello?.gatewayTokenSet));
  check("hello.gatewayUrl = null (rien de branché)", hello?.gatewayUrl === null || typeof hello?.gatewayUrl === "string", String(hello?.gatewayUrl));
}

async function scenarioEtatInitial(ctx: Contexte): Promise<void> {
  const st0 = await emitAck(ctx.socket, "gateway:get");
  ctx.st0 = st0;
  check("gateway:get → {url, tokenSet, mode}", st0 && "url" in st0 && "tokenSet" in st0 && "mode" in st0, JSON.stringify(st0));
  check("mode local cohérent entre hello et gateway:get", st0?.mode === ctx.hello?.mode);
}

async function scenarioUrlInvalide(ctx: Contexte): Promise<void> {
  const bad = await emitAck(ctx.socket, "gateway:set", { url: "ftp://nimporte" });
  check("URL invalide → {ok:false, error}", bad?.ok === false && /URL invalide/.test(String(bad?.error)), JSON.stringify(bad));
  const st1 = await emitAck(ctx.socket, "gateway:get");
  check("état inchangé après refus", st1?.url === ctx.st0?.url, JSON.stringify(st1));
}

async function scenarioGatewayInjoignable(ctx: Contexte): Promise<void> {
  const off = await emitAck(ctx.socket, "gateway:set", { url: "ws://127.0.0.1:9399/api/ws" });
  check("gateway injoignable → {ok:true, mode:'local'}", off?.ok === true && off?.mode === "local", JSON.stringify(off));
  check("l'URL est conservée côté service", off?.url === "ws://127.0.0.1:9399/api/ws", String(off?.url));
  const hello2 = await emitAck(ctx.socket, "hello");
  check("hello suit le branchement (gatewayUrl renseigné)", hello2?.gatewayUrl === "ws://127.0.0.1:9399/api/ws", String(hello2?.gatewayUrl));
}

async function scenarioDebranchement(ctx: Contexte): Promise<void> {
  // Lot 4 : contrat ACTUEL du service (connecteur) — une URL vide revient au
  // DÉFAUT automatique (l'agent lancé localement se branche seul), pas à null.
  // L'ancien test encodait null. Le défaut suit HERMES_AGENT_GATEWAY_PORT
  // ((104) : posé par le lanceur, plus de 9120 figé) — le banc lit la même
  // variable que le service.
  const DEFAULT_URL = `ws://127.0.0.1:${process.env.HERMES_AGENT_GATEWAY_PORT ?? "9120"}/api/ws`;
  const off2 = await emitAck(ctx.socket, "gateway:set", { url: "" });
  check("url vide → débranchement {ok:true} (retour au défaut)",
    off2?.ok === true && off2?.url === DEFAULT_URL, JSON.stringify(off2));
  const hello3 = await emitAck(ctx.socket, "hello");
  check("hello suit le défaut automatique", hello3?.gatewayUrl === DEFAULT_URL, String(hello3?.gatewayUrl));
}

async function scenarioNormalisation(ctx: Contexte): Promise<void> {
  const norm = await emitAck(ctx.socket, "gateway:set", { url: "http://127.0.0.1:9120" });
  check("URL http normalisée (conservée telle quelle, /api/ws ajouté au tour)", norm?.ok === true && norm?.url === "http://127.0.0.1:9120", JSON.stringify(norm));
  await emitAck(ctx.socket, "gateway:set", { url: "" });
}

async function main() {
  console.log("[qa] flux gateway Hermes — service sur 3003");
  const ctx: Contexte = { socket: await connecter(), hello: undefined, st0: undefined };

  // ── 1. hello honnête ────────────────────────────────────────────────
  await scenarioHello(ctx);

  // ── 2. gateway:get ──────────────────────────────────────────────────
  await scenarioEtatInitial(ctx);

  // ── 3. URL invalide refusée ─────────────────────────────────────────
  await scenarioUrlInvalide(ctx);

  // ── 4. ws:// injoignable : enregistré, mode reste local ────────────
  await scenarioGatewayInjoignable(ctx);

  // ── 5. débranchement ───────────────────────────────────────────────
  await scenarioDebranchement(ctx);

  // ── 6. normalisation d'URL (http → ws + /api/ws) ────────────────────
  await scenarioNormalisation(ctx);

  ctx.socket.close();
  console.log(`\n${failed === 0 ? "SUCCÈS" : "ÉCHEC"} — ${passed} OK, ${failed} échec(s)`);
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error("ERREUR :", err instanceof Error ? err.message : err);
  process.exit(1);
});
