// Runner de tests (Lot 4, audit L4-1) : enchaîne les scripts/test-*.ts dans
// l'ordre, un processus bun isolé par test (un crash ne coupe pas la suite),
// et résume les résultats. Les modes :
//
//   bun scripts/run-tests.ts            → suite AUTONOME : les tests qui
//                                         n'exigent pas de service sur 3003
//                                         (fixtures auto-portées) — c'est la
//                                         suite de CI (npm test)
//   bun scripts/run-tests.ts --e2e      → la suite complète : démarre le
//                                         mini-service sur 3003/3004 si aucune
//                                         instance n'écoute déjà (le stoppe en
//                                         fin de course si elle l'a démarré),
//                                         avec un FAUX MOTEUR LLM local et une
//                                         base jetable (db-test-e2e). NB : les
//                                         tests qui vérifient le CONTENU des
//                                         réponses (mémoire citée, lettre du
//                                         prompt système, fichiers produits,
//                                         comparaisons a/b) exigent le VRAI
//                                         moteur (clés fournisseur ou agent) —
//                                         avec le faux moteur de base, ils
//                                         échouent chez eux, c'est attendu.
//   bun scripts/run-tests.ts --e2e --iso → la suite E2E sur une pile JETABLE
//                                         PRIVÉE (service 3313/3314, base et
//                                         artefacts jetables, faux moteur
//                                         local, passerelle de l'agent
//                                         épinglée FERMÉE) pendant que la
//                                         pile du lanceur vit : c'est la
//                                         RÉFÉRENCE E2E. Les bancs gardent
//                                         leur port 3003 en dur, un
//                                         préchargement bun les redirige.
//                                         Les bancs à contenu de réponse
//                                         et le banc navigateur sont
//                                         IGNORÉS, avec leur motif.
//   bun scripts/run-tests.ts --qa-dom   → chaîne les scripts/qa-*-dom.ts
//                                         (pile complète + navigateur requis,
//                                         hors CI)
//   bun scripts/run-tests.ts <filtre>   → ne lance que les tests dont le nom
//                                         contient <filtre> (toutes suites)
//
// Convention des tests : exit 0 = tout passe, exit 1 = échec, exit 42 = SKIP
// (précondition absente — ex. caddy indisponible : neutre, jamais un échec).
// Convention des fixtures : un test qui a besoin d'un service sur des ports
// dédiés le démarre LUI-MÊME ou le déclare ci-dessous (SERVICE_FIXTURES) ;
// les variables HERMES_* du shell courant sont retirées de l'env des tests
// pour qu'un jeton/port hérité ne change pas leur verdict.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { basename, join } from "node:path";
import { createServer } from "node:http";
import { io } from "socket.io-client";

const ROOT = join(import.meta.dir, "..");
const SCRIPTS = join(ROOT, "scripts");

// Jeton fixe du test jeton (scripts/test-service-token.ts) — le runner
// démarre pour lui un service dédié sur 3303/3304 avec ce jeton.
const TOKEN_TEST_TOKEN = "test-token-JetonService-1234567890abcdef";

/** Fixtures de service : nom de fichier → service dédié à démarrer avant lui. */
const SERVICE_FIXTURES: Record<string, { port: number; filesPort: number; token?: string }> = {
  "test-service-token.ts": { port: 3303, filesPort: 3304, token: TOKEN_TEST_TOKEN },
};

interface Result {
  name: string;
  status: "OK" | "ÉCHEC" | "SKIP" | "TIMEOUT";
  ms: number;
  detail?: string;
}

/** Mode isolé : les bancs qui apportent LEUR faux moteur passent EN TÊTE,
 *  avant le semis du faux moteur commun (différé — voir runSelected). */
function ordreIso(e2e: TestEntry[], iso: boolean): TestEntry[] {
  if (!iso) return e2e;
  const propre = (t: TestEntry) => Number(MOTEUR_PROPRE.has(basename(t.file)));
  return [...e2e].sort((a, b) => propre(b) - propre(a));
}

/** Un banc à exécuter, éventuellement adossé à un service de fixture. */
type TestEntry = { file: string; fixture?: (typeof SERVICE_FIXTURES)[string] };

/** État partagé des étapes du runner : créé dans main, muté par référence. */
interface RunnerContext {
  results: Result[];
  selected: TestEntry[];
  unit: TestEntry[];
  e2e: TestEntry[];
  e2eSelected: TestEntry[];
  wantQaDom: boolean;
  /** Mode isolé (--iso) : pile jetable privée, préchargement de redirection. */
  wantIso: boolean;
  e2eRunnable: boolean;
  /** Faux moteur commun semé (mode isolé : différé — voir runSelected). */
  moteurSeme: boolean;
  /** Pile jetable du mode isolé : démarrage tenté (voir runSelected). */
  pileIsoLancee: boolean;
  /** Dossier jetable retiré en fin de course ("" : rien à retirer). */
  dbDir: string;
  sharedProc: ReturnType<typeof spawn> | null;
  sharedLog: string;
}

function listTests(pattern: RegExp): string[] {
  if (!existsSync(SCRIPTS)) return [];
  return readdirSync(SCRIPTS)
    .filter((f) => pattern.test(f))
    .sort()
    .map((f) => join(SCRIPTS, f));
}

/** Un test est E2E s'il cible la pile live : service sur 3003, interface sur
 *  3000, ou navigateur (playwright). Ces tests ne tournent qu'en --e2e / qa. */
function isE2E(file: string): boolean {
  try {
    const src = readFileSync(file, "utf8");
    return src.includes(":3003") || src.includes(":3000") || src.includes(`from "playwright"`);
  } catch {
    return false;
  }
}

function waitHttp(url: string, tries = 60): Promise<boolean> {
  return (async () => {
    for (let i = 0; i < tries; i++) {
      try {
        const res = await fetch(url);
        if (res.status < 600) return true;
      } catch {
        /* pas encore prêt */
      }
      await new Promise((r) => setTimeout(r, 250));
    }
    return false;
  })();
}

// ── Faux moteur LLM de la suite E2E (Lot 4) ──────────────────────────────
// Les tests E2E demandent des tours RÉELS : sans moteur (base neuve, aucune
// clé, pas d'agent), le service répond noEngineError et la suite entière
// échoue — elle ne tournait que sur le poste de l'autrice (clés/Ollama).
// Le runner démarre un serveur OpenAI-compatible local, le pré-déclare au
// service via providers:add + providers:add-key, et pointe le service sur
// une base jetable (db-test-e2e) : zéro pollution de la base de dev.
const E2E_MOCK_PORT = 4619;
const E2E_DB_DIR = join(ROOT, "db-test-e2e");
let e2eMockServer: ReturnType<typeof createServer> | null = null;

// ── Mode isolé (--iso) : pile jetable PRIVÉE, jamais 3003/3004 ───────────
// La pile du lanceur tient 3003/3004 AVEC jeton et porte la base RÉELLE de
// l'utilisatrice : s'y brancher, c'est des bancs refusés (« jeton invalide »)
// et, sans jeton, des écritures chez elle. Le service jetable vit sur
// 3313/3314 ; les bancs codent 3003/3004 en dur, `e2e-redirection.ts`
// (préchargement bun) les redirige. La passerelle de l'agent est épinglée
// FERMÉE (voir envPileIso).
const ISO_PORT = 3313;
const ISO_FILES_PORT = 3314;
/** Port FERMÉ : rien ne l'écoute — la passerelle reste « non détectée ». */
const ISO_GATEWAY_PORT = 9199;
const ISO_DB_DIR = join(ROOT, "db-test-e2e-iso");
const E2E_PRELOAD = join(SCRIPTS, "e2e-redirection.ts");
/** Bancs qui apportent LEUR propre faux moteur : ils passent AVANT le semis
 *  du faux moteur commun (sinon « déjà dans la liste » et modèle par défaut
 *  volé — 13 échecs lus au tri du 05/12). */
const MOTEUR_PROPRE = new Set([
  "test-cost-flow.ts",
  "test-pool-flow.ts",
  "test-providers-flow.ts",
  "test-web-flow.ts",
]);
/** Bancs qu'aucun faux moteur ne satisfait : ignorés (neutre, motif affiché)
 *  en mode isolé — ils restent dans la suite --e2e ordinaire. */
const ISO_IGNORES: Record<string, string> = {
  "test-artifact-flow.ts": "exige le vrai moteur (artefacts produits)",
  "test-expert-flow.ts": "exige le vrai moteur (contenu et troncature de la réponse)",
  "test-memory-flow.ts": "exige le vrai moteur (réponse citant la mémoire)",
  "test-system-prompt-flow.ts": "exige le vrai moteur (réponse orientée par le prompt)",
  "test-single-tab.ts": "exige l'interface servie et un navigateur",
};

function startE2eMockLlm(): Promise<void> {
  return new Promise((resolve) => {
    e2eMockServer = createServer((req, res) => {
      const url = new URL(req.url ?? "/", "http://localhost");
      if (req.method === "GET" && url.pathname === "/models") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ data: [{ id: "mock-e2e" }] }));
        return;
      }
      if (req.method === "POST" && url.pathname === "/chat/completions") {
        let raw = "";
        req.on("data", (c: Buffer) => (raw += c.toString()));
        req.on("end", () => {
          let stream = false;
          try { stream = Boolean(JSON.parse(raw || "{}").stream); } catch { /* non JSON */ }
          if (!stream) {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({
              choices: [{ message: { content: "Résumé mock — sujet, décisions, artefacts, prochaines étapes." } }],
            }));
            return;
          }
          // SSE rythmé (~1,5 s) : les tours restent stoppables en vol
          res.writeHead(200, { "Content-Type": "text/event-stream" });
          let i = 0;
          const timer = setInterval(() => {
            i++;
            if (i <= 12) res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: ` mot${i}` } }] })}\n\n`);
            else {
              clearInterval(timer);
              res.write("data: [DONE]\n\n");
              res.end();
            }
          }, 120);
          res.on("close", () => clearInterval(timer));
        });
        return;
      }
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("not found");
    });
    e2eMockServer.listen(E2E_MOCK_PORT, "127.0.0.1", () => resolve());
  });
}

/** Déclare le faux moteur au service E2E visé (socket éphémère, jeton absent). */
async function seedE2eProvider(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = io(`http://127.0.0.1:${port}`, { transports: ["websocket"], timeout: 8000 });
    const done = (ok: boolean) => {
      socket.disconnect();
      resolve(ok);
    };
    const fail = setTimeout(() => done(false), 8000);
    socket.on("connect", async () => {
      const emit = (ev: string, payload: unknown) =>
        new Promise<any>((r) => socket.emit(ev, payload, (res: any) => r(res ?? {})));
      // Route fournisseur CONNU (« ollama ») + baseUrl explicite : le nom
      // devient « Ollama » — sans quoi le nom normalisé « 127.0.0.1 »
      // colisionnait avec les tests qui déclarent LEUR propre mock local
      // (test-cost-flow, test-pool-flow : « est déjà dans la liste »).
      const add = await emit("providers:add", {
        name: "ollama",
        kind: "llm",
        baseUrl: `http://127.0.0.1:${E2E_MOCK_PORT}`,
      });
      if (!add?.provider) {
        clearTimeout(fail);
        return done(false);
      }
      const key = await emit("providers:add-key", {
        providerId: add.provider.id,
        label: "E2E",
        secret: "sk-e2e-mock-0000000000",
      });
      clearTimeout(fail);
      done(Boolean(key?.key?.id));
    });
    socket.on("connect_error", () => {
      clearTimeout(fail);
      done(false);
    });
  });
}

/** Sème un dossier ET une conversation dans la base du service visé. Depuis
 *  le verrou « première conversation rangée » (25/11), conversations:create
 *  sans dossier est REFUSÉ sur base vide et le banc qui en dépend pend. Un
 *  événement SANS payload (projects:list, conversations:list) prend l'ack
 *  comme SEUL argument : un `null` en payload fait expirer la sonde. */
function seedE2eDossier(port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = io(`http://127.0.0.1:${port}`, { transports: ["websocket"], timeout: 8000 });
    const emit = (ev: string, payload?: unknown) =>
      new Promise<any>((r) => {
        if (payload === undefined) socket.emit(ev, (res: any) => r(res ?? {}));
        else socket.emit(ev, payload, (res: any) => r(res ?? {}));
      });
    const fin = (ok: boolean) => {
      socket.disconnect();
      resolve(ok);
    };
    const fail = setTimeout(() => fin(false), 15000);
    socket.on("connect", async () => {
      try {
        if (((await emit("projects:list")).projects ?? []).length === 0) {
          await emit("projects:create", { name: "Dossier de semence E2E" });
        }
        const projets = (await emit("projects:list")).projects ?? [];
        if (((await emit("conversations:list")).conversations ?? []).length === 0) {
          await emit("conversations:create", {
            projectId: projets[0]?.id ?? null,
            title: "Conversation de semence E2E",
          });
        }
        const conversations = (await emit("conversations:list")).conversations ?? [];
        clearTimeout(fail);
        fin(conversations.length > 0);
      } catch {
        clearTimeout(fail);
        fin(false);
      }
    });
    socket.on("connect_error", () => {
      clearTimeout(fail);
      fin(false);
    });
  });
}

/** Démarre un service de fixture et attend qu'il écoute. */
async function startFixture(cfg: { port: number; filesPort: number; token?: string }): Promise<ReturnType<typeof spawn>> {
  const child = spawn(
    "bun",
    [join(ROOT, "mini-services", "hermes-chat", "index.ts")],
    {
      cwd: join(ROOT, "mini-services", "hermes-chat"),
      env: {
        ...process.env,
        HERMES_CHAT_PORT: String(cfg.port),
        HERMES_CHAT_FILES_PORT: String(cfg.filesPort),
        ...(cfg.token ? { HERMES_SERVICE_TOKEN: cfg.token } : {}),
      },
      stdio: "ignore",
    },
  );
  const up = await waitHttp(`http://127.0.0.1:${cfg.port}/socket.io/?EIO=4&transport=polling`);
  if (!up) {
    child.kill();
    throw new Error(`fixture service (${cfg.port}) injoignable après démarrage`);
  }
  return child;
}

/** Retire de l'env les variables HERMES_* : seulement le jeton et les ports
 *  pour un banc ordinaire ; TOUTES pour la pile jetable et ses bancs (la
 *  maison d'une session Hermes voisine n'est pas la nôtre). */
function sansHermes(tout: boolean): Record<string, string | undefined> {
  const jetonEtPorts = [
    "HERMES_CHAT_PORT",
    "HERMES_CHAT_FILES_PORT",
    "HERMES_SERVICE_TOKEN",
    "NEXT_PUBLIC_SERVICE_TOKEN",
  ];
  const env: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(process.env)) {
    if (v === undefined) continue;
    if (tout ? k.startsWith("HERMES_") : jetonEtPorts.includes(k)) continue;
    env[k] = v;
  }
  return env;
}

/** Env déterministe pour les tests : les réglages HERMES_* hérités du shell
 *  ne doivent pas influencer le verdict (jeton, ports, mode). */
function testEnv(): NodeJS.ProcessEnv {
  return sansHermes(false) as NodeJS.ProcessEnv;
}

/** Env du service jetable du mode isolé : aucune HERMES_* héritée, base et
 *  artefacts jetables, passerelle de l'agent épinglée FERMÉE par la couture
 *  QA (HERMES_GATEWAY_ATTACH_JSON : ticket et URL d'un port que rien
 *  n'écoute — sans elle, `gateway attach --json` trouve la passerelle
 *  VIVANTE et les tours des bancs partiraient chez l'agent de l'utilisatrice). */
function envPileIso(): NodeJS.ProcessEnv {
  return {
    ...sansHermes(true),
    HERMES_CHAT_PORT: String(ISO_PORT),
    HERMES_CHAT_FILES_PORT: String(ISO_FILES_PORT),
    HERMES_CHAT_DB: join(ISO_DB_DIR, "hermes-chat.sqlite"),
    HERMES_ARTIFACTS_DIR: join(ISO_DB_DIR, "artifacts"),
    HERMES_AGENT_GATEWAY_PORT: String(ISO_GATEWAY_PORT),
    HERMES_GATEWAY_ATTACH_JSON: JSON.stringify({
      ticket: "e2e-iso-sans-agent",
      url: `ws://127.0.0.1:${ISO_GATEWAY_PORT}/api/ws`,
    }),
  } as NodeJS.ProcessEnv;
}

/** Env d'un banc E2E du mode isolé : aucune HERMES_* héritée, la même base et
 *  les mêmes artejets jetables que son service (deux bancs importent le
 *  store EN PROCESSUS — test-versions-flow, test-storage-flow — et liraient
 *  sinon la base réelle), et le port de la passerelle fermée : le banc de la
 *  passerelle attend le MÊME défaut que le service. */
function isoTestEnv(): NodeJS.ProcessEnv {
  return {
    ...sansHermes(true),
    HERMES_CHAT_DB: join(ISO_DB_DIR, "hermes-chat.sqlite"),
    HERMES_ARTIFACTS_DIR: join(ISO_DB_DIR, "artifacts"),
    HERMES_AGENT_GATEWAY_PORT: String(ISO_GATEWAY_PORT),
  } as NodeJS.ProcessEnv;
}

async function runOne(
  file: string,
  timeoutMs: number,
  fixture?: { port: number; filesPort: number; token?: string },
  iso = false,
): Promise<Result> {
  const name = basename(file);
  const started = Date.now();
  console.log(`\n▶ ${name}`);
  let child: ReturnType<typeof spawn> | null = null;
  let fixtureProc: ReturnType<typeof spawn> | null = null;
  try {
    if (fixture) fixtureProc = await startFixture(fixture);
    // Mode isolé : le préchargement bun redirige 3003/3004 vers la pile jetable.
    child = spawn("bun", iso ? ["--preload", E2E_PRELOAD, file] : [file], {
      cwd: ROOT,
      env: iso ? isoTestEnv() : testEnv(),
      stdio: "inherit",
      // detached : le kill vise le GROUPE — un test qui a démarré son propre
      // service ne le laisse pas orphelin derrière le timeout.
      detached: true,
    });
    const code = await new Promise<number | "TIMEOUT">((resolve) => {
      const t = setTimeout(() => {
        try {
          process.kill(-child!.pid!, "SIGTERM");
        } catch {
          child!.kill();
        }
        resolve("TIMEOUT");
      }, timeoutMs);
      child!.on("exit", (c) => {
        clearTimeout(t);
        resolve(c ?? 1);
      });
    });
    const ms = Date.now() - started;
    if (code === "TIMEOUT")
      return { name, status: "TIMEOUT", ms, detail: `${Math.round(timeoutMs / 1000)} s dépassées` };
    if (code === 0) return { name, status: "OK", ms };
    if (code === 42) return { name, status: "SKIP", ms };
    return { name, status: "ÉCHEC", ms, detail: `exit ${code}` };
  } catch (err) {
    return {
      name,
      status: "ÉCHEC",
      ms: Date.now() - started,
      detail: err instanceof Error ? err.message : String(err),
    };
  } finally {
    try {
      process.kill(-child!.pid!, "SIGTERM");
    } catch {
      child?.kill();
    }
    fixtureProc?.kill();
  }
}

async function main() {
  const args = process.argv.slice(2);
  const wantIso = args.includes("--iso");
  const wantE2E = args.includes("--e2e") || wantIso;
  const wantQaDom = args.includes("--qa-dom");
  const filter = args.find((a) => !a.startsWith("--"));

  const allTests = listTests(/^test-.*\.ts$/);
  const qaDomTests = wantQaDom ? listTests(/^qa-.*-dom\.ts$/) : [];
  if (allTests.length === 0 && qaDomTests.length === 0) {
    console.error("aucun test trouvé sous scripts/");
    process.exit(1);
  }

  const unit: { file: string; fixture?: (typeof SERVICE_FIXTURES)[string] }[] = [];
  const e2e: { file: string; fixture?: (typeof SERVICE_FIXTURES)[string] }[] = [];
  for (const f of allTests) {
    const entry = { file: f, fixture: SERVICE_FIXTURES[basename(f)] };
    if (isE2E(f)) e2e.push(entry);
    else unit.push(entry);
  }

  // Mode isolé : les bancs qu'aucun faux moteur ne satisfait sont IGNORÉS
  // (neutre, motif affiché) — ils restent dans la suite --e2e ordinaire.
  const ignores: Result[] = [];
  if (wantIso) {
    for (let i = e2e.length - 1; i >= 0; i--) {
      const motif = ISO_IGNORES[basename(e2e[i].file)];
      if (motif) {
        ignores.push({ name: basename(e2e[i].file), status: "SKIP", ms: 0, detail: motif });
        e2e.splice(i, 1);
      }
    }
  }

  let selected: { file: string; fixture?: (typeof SERVICE_FIXTURES)[string] }[] = [];
  if (wantQaDom) selected = selected.concat(qaDomTests.map((f) => ({ file: f })));
  if (!wantQaDom || filter) {
    // Mode normal (ou filtre explicite) : autonome par défaut, E2E seulement
    // si --e2e. Un filtre traverse les deux suites.
    selected = selected.concat(unit);
    if (wantE2E || filter) selected = selected.concat(ordreIso(e2e, wantIso));
  }

  if (filter) selected = selected.filter((t) => t.file.includes(filter));
  if (selected.length === 0) {
    console.error("aucun test ne correspond aux critères");
    process.exit(1);
  }

  console.log(
    `Runner de tests — ${selected.length} test(s) : ` +
      `${selected.filter((t) => unit.includes(t)).length} autonome(s), ` +
      `${selected.filter((t) => e2e.includes(t)).length} E2E` +
      (wantQaDom ? `, ${qaDomTests.length} qa-dom` : ""),
  );

  const results: Result[] = [];
  const e2eSelected = selected.filter((t) => e2e.includes(t));
  const ctx: RunnerContext = {
    results,
    selected,
    unit,
    e2e,
    e2eSelected,
    wantQaDom,
    wantIso,
    e2eRunnable: e2eSelected.length === 0, // rien à démarrer = rien à bloquer
    moteurSeme: false,
    pileIsoLancee: false,
    dbDir: "",
    sharedProc: null,
    sharedLog: "",
  };
  ctx.results.push(...ignores);
  await prepareE2eShared(ctx);
  try {
    await runSelected(ctx);
  } finally {
    await stopShared(ctx);
  }
  reportSummary(ctx);
}

/** Brancher la sortie du service partagé sur le journal du runner (4 000
 *  derniers caractères : de quoi diagnostiquer un démarrage raté). */
function capturerSortie(ctx: RunnerContext): void {
  for (const s of [ctx.sharedProc!.stdout, ctx.sharedProc!.stderr]) {
    s?.on("data", (d: Buffer) => {
      ctx.sharedLog += d.toString();
      if (ctx.sharedLog.length > 4000) ctx.sharedLog = ctx.sharedLog.slice(-4000);
    });
  }
}

/** Suite E2E annulée : service partagé arrêté, bancs restants IGNORÉS avec
 *  le motif (neutre — précondition absente), jamais comptés deux fois. */
function annulerE2e(ctx: RunnerContext, motif: string): void {
  ctx.sharedProc?.kill();
  ctx.sharedProc = null;
  ctx.e2eRunnable = false;
  for (const t of ctx.e2eSelected) ctx.results.push({ name: basename(t.file), status: "SKIP", ms: 0, detail: motif });
  ctx.e2eSelected.length = 0; // marqués : la boucle d'exécution ne les exécute plus
}

/** Mode isolé : service jetable privé + faux moteur local + semence d'un
 *  dossier et d'une conversation. Le semis du faux moteur COMMUN est différé
 *  jusqu'au premier banc qui n'apporte pas le sien (runSelected). */
async function demarrerPileIso(ctx: RunnerContext): Promise<void> {
  console.log("\n• mode isolé : pile jetable privée (3313/3314, faux moteur local, passerelle fermée)…");
  await startE2eMockLlm();
  rmSync(ISO_DB_DIR, { recursive: true, force: true });
  mkdirSync(ISO_DB_DIR, { recursive: true });
  ctx.dbDir = ISO_DB_DIR;
  ctx.sharedProc = spawn("bun", [join(ROOT, "mini-services", "hermes-chat", "index.ts")], {
    cwd: join(ROOT, "mini-services", "hermes-chat"),
    env: envPileIso(),
    stdio: ["ignore", "pipe", "pipe"],
  });
  capturerSortie(ctx);
  // Budget large (40 s comme les harnais des tests) : un poste froid ne doit
  // pas faire rater toute la suite.
  const up = await waitHttp(`http://127.0.0.1:${ISO_PORT}/socket.io/?EIO=4&transport=polling`, 160);
  if (!up) {
    console.error(`service jetable injoignable après démarrage — suite E2E annulée\nsortie du service :\n${ctx.sharedLog.trim() || "(aucune)"}`);
    annulerE2e(ctx, "service jetable indisponible");
    return;
  }
  ctx.e2eRunnable = await seedE2eDossier(ISO_PORT);
  if (!ctx.e2eRunnable) annulerE2e(ctx, "semence dossier/conversation impossible");
}

/**
 * Suite E2E : UN seul service partagé par tous les tests — démarré si aucune
 * instance n'écoute déjà sur 3003 (dans ce cas on la laisse vivante : c'est la
 * pile de dev), et on stoppe le nôtre en fin de course. La sortie du service
 * est capturée pour diagnostiquer un démarrage raté. Si le service ou le
 * pré-seed échoue, les bancs E2E sont marqués SKIP dans ctx.results.
 */
async function prepareE2eShared(ctx: RunnerContext): Promise<void> {
  if (ctx.e2eSelected.length > 0) {
    // Mode isolé : rien ici — la pile jetable démarre au PREMIER banc E2E
    // (runSelected). Le banc autonome test-providers-opencode démarre son
    // propre service sur 3313/3314 : démarrée plus tôt, la pile jetable lui
    // volait ses ports.
    if (ctx.wantIso) return;
    const alreadyUp = await waitHttp("http://127.0.0.1:3003/socket.io/?EIO=4&transport=polling", 2);
    if (alreadyUp) {
      // Instance déjà en place : les bancs s'y branchent (et écrivent dans SA
      // base). Si c'est la pile du lanceur, ils échouent sur le jeton — la
      // référence sans risque est `--e2e --iso`.
      console.log("\n⚠ une instance écoute déjà sur 3003 : les bancs E2E s'y branchent — référence sans risque : --e2e --iso");
      ctx.e2eRunnable = true; // instance de dev déjà en place : on s'y branche
    } else {
      console.log("\n• démarrage du mini-service partagé (3003/3004, faux moteur local) pour la suite E2E…");
      await startE2eMockLlm();
      // Base jetable de la suite E2E : les tests écrivent conversations/
      // artefacts sans jamais toucher la base de dev (db-test-e2e, ignoré
      // par git via /db-test-*/).
      rmSync(E2E_DB_DIR, { recursive: true, force: true });
      mkdirSync(E2E_DB_DIR, { recursive: true });
      ctx.sharedProc = spawn("bun", [join(ROOT, "mini-services", "hermes-chat", "index.ts")], {
        cwd: join(ROOT, "mini-services", "hermes-chat"),
        env: { ...testEnv(), HERMES_CHAT_DB: join(E2E_DB_DIR, "hermes-chat.sqlite") },
        stdio: ["ignore", "pipe", "pipe"],
      });
      ctx.dbDir = E2E_DB_DIR;
      capturerSortie(ctx);
      // Budget large (40 s comme les harnais des tests) : un poste froid ne
      // doit pas faire rater toute la suite.
      const up = await waitHttp("http://127.0.0.1:3003/socket.io/?EIO=4&transport=polling", 160);
      if (up) {
        // Pré-seed du faux moteur : sans clé, chaque tour répondrait
        // noEngineError et la suite échouerait entière (Lot 4).
        ctx.e2eRunnable = (await seedE2eProvider(3003)) && (await seedE2eDossier(3003));
        if (!ctx.e2eRunnable) {
          console.error("pré-seed du faux moteur E2E impossible — suite E2E annulée");
          annulerE2e(ctx, "faux moteur non déclaré");
        }
      } else {
        console.error(`service E2E injoignable après démarrage — suite E2E annulée\nsortie du service :\n${ctx.sharedLog.trim() || "(aucune)"}`);
        // Ne PAS exécuter les tests E2E sans service : ils seraient comptés
        // deux fois (échec virtuel + vraie exécution qui rate aussi). SKIP
        // neutre (précondition absente), le diagnostic est imprimé au-dessus.
        annulerE2e(ctx, "service partagé indisponible");
      }
    }
  }
}

/** Sème le faux moteur commun une seule fois ; un échec ignore les bancs
 *  E2E non encore exécutés (jamais comptés deux fois). */
async function semerMoteurCommun(ctx: RunnerContext): Promise<void> {
  if (ctx.moteurSeme) return;
  if (await seedE2eProvider(ISO_PORT)) {
    ctx.moteurSeme = true;
    return;
  }
  console.error("semis du faux moteur commun impossible — bancs E2E restants ignorés");
  const faits = new Set(ctx.results.map((r) => r.name));
  ctx.e2eSelected = ctx.e2eSelected.filter((t) => !faits.has(basename(t.file)));
  annulerE2e(ctx, "faux moteur commun non déclaré");
}

/** Exécute les bancs retenus, dans l'ordre de sélection. En mode isolé, le
 *  faux moteur COMMUN est semé juste avant le premier banc qui n'apporte pas
 *  le sien (les bancs à moteur propre passent en tête — voir ordreIso). */
async function runSelected(ctx: RunnerContext): Promise<void> {
  for (const t of ctx.selected) {
    const iso = ctx.wantIso && ctx.e2e.includes(t);
    if (iso && !ctx.pileIsoLancee) {
      // La pile jetable démarre ICI : après les bancs autonomes (l'un d'eux,
      // test-providers-opencode, occupe 3313/3314 pour son propre service).
      ctx.pileIsoLancee = true;
      await demarrerPileIso(ctx);
    }
    if (ctx.e2e.includes(t) && !ctx.e2eRunnable) continue; // ignoré : pile ou semis impossible (déjà compté)
    if (iso && !MOTEUR_PROPRE.has(basename(t.file))) {
      await semerMoteurCommun(ctx);
      if (!ctx.e2eRunnable) continue;
    }
    const qa = ctx.wantQaDom && !ctx.unit.includes(t);
    ctx.results.push(await runOne(t.file, qa ? 600_000 : 300_000, t.fixture, iso));
  }
}

/** Arrête le service partagé, le faux moteur et la base jetable. */
async function stopShared(ctx: RunnerContext): Promise<void> {
  const proc = ctx.sharedProc;
  proc?.kill();
  e2eMockServer?.close();
  // Hygiène (audit) : la base jetable de la suite E2E ne doit pas survivre
  // au passage — db-test-e2e/ s'accumulait à chaque --e2e. Sous Windows le
  // fichier SQLite reste ouvert un instant après le kill : on attend la fin
  // réelle du processus (2 s au plus) et on retente la suppression.
  if (!ctx.dbDir) return;
  if (proc) {
    await new Promise((r) => {
      proc.once("exit", r);
      setTimeout(r, 2000);
    });
  }
  try {
    rmSync(ctx.dbDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  } catch {
    /* fichier encore ouvert : nettoyé au prochain départ */
  }
}

/** Résumé final : une ligne par banc, les totaux, puis le code de sortie. */
function reportSummary(ctx: RunnerContext): void {
  // Filet : un banc retenu sans verdict ni marque d'ignoré ne doit pas
  // disparaître du décompte — un « 34/43 » se lirait comme une référence.
  const vus = new Set(ctx.results.map((r) => r.name));
  for (const t of ctx.selected) {
    if (vus.has(basename(t.file))) continue;
    ctx.results.push({ name: basename(t.file), status: "SKIP", ms: 0, detail: "non exécuté (état du runner — voir ci-dessus)" });
  }
  const results = ctx.results;
  const failed = results.filter((r) => r.status === "ÉCHEC" || r.status === "TIMEOUT");
  const skipped = results.filter((r) => r.status === "SKIP");
  console.log("\n════════ Résumé ════════");
  if (ctx.wantIso) {
    console.log("Mode isolé — pile jetable 3313/3314, faux moteur local, passerelle fermée ; les ignorés portent leur motif.");
  }
  for (const r of results) {
    const ms = r.ms >= 1000 ? `${(r.ms / 1000).toFixed(1)} s` : `${r.ms} ms`;
    console.log(`${r.status.padEnd(7)}  ${r.name}  (${ms})${r.detail ? ` — ${r.detail}` : ""}`);
  }
  console.log(
    `\n${results.length - failed.length - skipped.length}/${results.length} passé(s), ` +
      `${skipped.length} ignoré(s), ${failed.length} échec(s)`,
  );
  process.exit(failed.length > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error("Erreur du runner :", err);
  process.exit(1);
});
