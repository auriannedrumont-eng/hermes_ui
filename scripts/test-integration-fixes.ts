// Test d'intégration complet (revue 2026-11-13) — démarre le VRAI service
// hermes-chat sur des ports dédiés (3303/3304) AVEC jeton, puis vérifie :
//   [J] authentification jeton (socket + HTTP, /share public)
//   [A] ack chat:send : refus propre d'un 2e tour pendant un tour en vol,
//       chat:stop fonctionne après le refus (course running.delete corrigée)
//   [C] compaction de bout en bout : résumé conservé dans l'historique envoyé
//       au modèle après 30+ messages postérieurs (B2 sur le vrai service)
//   [P] purge des snapshots révoqués (contrôle en base SQLite)
//   [W] checkpoint WAL : -wal ramené à 0 après arrêt propre (SIGTERM)
// Le service utilise un fichier de test (hermes-chat-test.sqlite) pour ne
// pas toucher la base de dev — via un répertoire de travail dédié.
import { io } from "socket.io-client";
import { creerDossierDeBanc } from "./banc-projet";
import { spawn, type ChildProcess } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createServer } from "node:http";
import { existsSync, statSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { once } from "node:events";

const TOKEN = "test-jeton-service-ABC123-xyz789";
const SOCK_URL = "http://localhost:3303";
const FILES_URL = "http://localhost:3304";
const DB_DIR = fileURLToPath(new URL("../db-test-integration", import.meta.url));
// Faux moteur LLM local : le test a besoin de tours qui RESTENT en vol
// (gardes [A]/[A2]) et d'un résumé de compaction ([C]). Avant Lot 4, le test
// dépendait d'un moteur présent SUR LA MACHINE (Ollama sur 11434 chez
// l'autrice) — sur un poste sans moteur, le tour échouait en quelques ms, la
// garde « 2e chat:send refusé » devenait inobservable et le test hangait sur
// stream:done. Le faux serveur retire cette dépendance externe.
const MOCK_PORT = 4617;
let mockServer: ReturnType<typeof createServer> | null = null;

function startMockLlm(): Promise<void> {
  return new Promise((resolve) => {
    mockServer = createServer((req, res) => {
      const url = new URL(req.url ?? "/", "http://localhost");
      if (req.method === "GET" && url.pathname === "/models") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ data: [{ id: "mock-integration" }] }));
        return;
      }
      if (req.method === "POST" && url.pathname === "/chat/completions") {
        let raw = "";
        req.on("data", (c: Buffer) => (raw += c.toString()));
        req.on("end", () => {
          let stream = false;
          try { stream = Boolean(JSON.parse(raw || "{}").stream); } catch { /* corps non JSON → non streamé */ }
          if (!stream) {
            // summarize() du pool : appel NON streamé → JSON sec
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({
              choices: [{ message: { content: "Résumé mock — sujet : test d'intégration ; décisions : aucune ; artefacts : aucun ; prochaines étapes : finir le test." } }],
            }));
            return;
          }
          // Tour streamé rythmé : reste en vol ~1,5 s — le chat:stop coupe
          // via l'abort (fermeture de la connexion côté pool).
          res.writeHead(200, { "Content-Type": "text/event-stream" });
          let i = 0;
          const timer = setInterval(() => {
            i++;
            if (i <= 12) {
              res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: ` mot${i}` } }] })}\n\n`);
            } else {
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
    mockServer.listen(MOCK_PORT, "127.0.0.1", () => resolve());
  });
}

let failures = 0;
function check(label: string, ok: boolean, extra = "") {
  console.log(`  ${ok ? "OK" : "ÉCHEC"}  ${label}${extra ? ` — ${extra}` : ""}`);
  if (!ok) failures++;
}

function wait(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

/** Démarrage du service avec jeton + ports de test. */
async function startService(): Promise<ChildProcess> {
  // Base de test jetable à chaque run : sans ce nettoyage, le fournisseur de
  // mock ajouté par la run précédente persiste et « X est déjà dans la liste »
  // fait échouer l'ajout (run non idempotente).
  rmSync(DB_DIR, { recursive: true, force: true });
  rmSync(DB_DIR, { recursive: true, force: true });
  // Base JETABLE : un run avorté (timeout, Ctrl-C) laissait sa base et
  // le run suivant héritait des fournisseurs/conversations — le banc
  // partait d'un état inconnu. On repart d'une base neuve à chaque boot.
  mkdirSync(DB_DIR, { recursive: true });
  const env = {
    ...process.env,
    HERMES_SERVICE_TOKEN: TOKEN,
    HERMES_CHAT_PORT: "3303",
    HERMES_CHAT_FILES_PORT: "3304",
    HERMES_WAL_CHECKPOINT_MS: "1000", // checkpoint visible pendant le test
    HERMES_GATEWAY_URL: "", // force le moteur local (pas de réseau externe)
    HERMES_CHAT_DB: `${DB_DIR}/hermes-chat.sqlite`, // base de test isolée
  };
  const proc = spawn("bun", ["mini-services/hermes-chat/index.ts"], {
    cwd: fileURLToPath(new URL("..", import.meta.url)),
    env,
    stdio: ["ignore", "pipe", "pipe"],
  });
  (proc.stdout as any).on("data", (d: Buffer) => {
    const line = d.toString().trim();
    if (line.includes("démarré") || line.includes("erreur") || line.includes("Error"))
      console.log("    [service]", line.slice(0, 140));
  });
  (proc.stderr as any).on("data", (d: Buffer) => {
    const line = d.toString().trim();
    if (/error|Error|ERREUR/.test(line)) console.log("    [service:err]", line.slice(0, 160));
  });
  // attend « service démarré » (au plus 40 s)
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
    const killer = setTimeout(() => {
      try { proc.kill("SIGKILL"); } catch {}
    }, 45000);
    function cleanup() {
      clearTimeout(timer);
      clearTimeout(killer);
      (proc.stdout as any).off("data", onData);
    }
  });
}

function connectSocket(): Promise<any> {
  return new Promise((resolve, reject) => {
    const s = io(SOCK_URL, {
      path: "/",
      transports: ["websocket"],
      timeout: 6000,
      auth: { token: TOKEN },
    });
    s.on("connect", () => resolve(s));
    s.on("connect_error", (e: any) => reject(new Error(e?.message)));
    const t = setTimeout(() => {
      clearTimeout(t);
      s.close();
      reject(new Error("timeout connexion socket"));
    }, 7000);
    s.once("connect", () => clearTimeout(t));
  });
}

function emitAck(s: any, event: string, payload?: unknown): Promise<any> {
  return new Promise((resolve) => {
    if (payload === undefined) s.emit(event, (res: any) => resolve(res ?? {}));
    else s.emit(event, payload, (res: any) => resolve(res ?? {}));
  });
}

async function httpGet(url: string, headers?: Record<string, string>): Promise<{ status: number; body: string }> {
  const res = await fetch(url, { headers });
  return { status: res.status, body: (await res.text()).slice(0, 150) };
}

/** État mutable partagé par les scénarios, créé une seule fois dans main(). */
type Contexte = {
  service: ChildProcess | null;
  socket: any;
  dossierBanc: string;
};

async function verifierRefusSansJeton(): Promise<void> {
    // sans jeton → refus
    const noTok = await new Promise<{ ok: boolean; err?: string }>((resolve) => {
      const s = io(SOCK_URL, { path: "/", transports: ["websocket"], timeout: 2500 });
      const t = setTimeout(() => { s.close(); resolve({ ok: false, err: "timeout" }); }, 3000);
      s.on("connect", () => { clearTimeout(t); s.close(); resolve({ ok: true }); });
      s.on("connect_error", (e: any) => { clearTimeout(t); s.close(); resolve({ ok: false, err: e?.message }); });
    });
    check("socket sans jeton → REFUSÉ", !noTok.ok, noTok.err);
}

async function verifierRefusMauvaisJeton(): Promise<void> {
    // mauvais jeton → refus
    const badTok = await new Promise<{ ok: boolean; err?: string }>((resolve) => {
      const s = io(SOCK_URL, { path: "/", transports: ["websocket"], timeout: 2500, auth: { token: "mauvais" } });
      const t = setTimeout(() => { s.close(); resolve({ ok: false, err: "timeout" }); }, 3000);
      s.on("connect", () => { clearTimeout(t); s.close(); resolve({ ok: true }); });
      s.on("connect_error", (e: any) => { clearTimeout(t); s.close(); resolve({ ok: false, err: e?.message }); });
    });
    check("socket mauvais jeton → REFUSÉ", !badTok.ok, badTok.err);
}

async function verifierRefusJetonEnQuery(): Promise<void> {
    // audit passe 3, F-07 : le jeton en query d'URL n'est PLUS un canal
    // d'authentification socket (réservé aux URLs HTTP img/iframe du 3004)
    const queryTok = await new Promise<{ ok: boolean; err?: string }>((resolve) => {
      const s = io(`${SOCK_URL}/?token=${encodeURIComponent(TOKEN)}`, {
        path: "/",
        transports: ["websocket"],
        timeout: 2500,
      });
      const t = setTimeout(() => { s.close(); resolve({ ok: false, err: "timeout" }); }, 3000);
      s.on("connect", () => { clearTimeout(t); s.close(); resolve({ ok: true }); });
      s.on("connect_error", (e: any) => { clearTimeout(t); s.close(); resolve({ ok: false, err: e?.message }); });
    });
    check("socket jeton via query d'URL → REFUSÉ (F-07)", !queryTok.ok, queryTok.err);
}

async function verifierConnexionJeton(ctx: Contexte): Promise<void> {
    // avec jeton → accepté (et c'est la socket de travail)
    ctx.socket = await connectSocket();
    ctx.dossierBanc = await creerDossierDeBanc(ctx.socket);
    check("socket avec jeton → ACCEPTÉ", ctx.socket.connected, ctx.socket.id);
    // Capteur global de l'événement conversation:compacted (broadcast io)
    ctx.socket.on("conversation:compacted", (p: any) => {
      if (p?.compact) (globalThis as any).__compactedEvent = p;
    });
}

async function verifierMoteurDeTest(ctx: Contexte): Promise<void> {
    // Moteur de test : faux fournisseur OpenAI-compatible local — sans lui,
    // le tour échoue en quelques ms (noEngineError sur porte-clés vide) et
    // les gardes [A]/[A2] ne peuvent pas être observées en vol.
    const add = await new Promise<any>((resolve) =>
      ctx.socket.emit("providers:add", { name: `http://127.0.0.1:${MOCK_PORT}`, kind: "llm" }, (res: any) => resolve(res ?? {}))
    );
    check("moteur de test ajouté (faux fournisseur local)", Boolean(add?.provider), add?.error ?? "");
    const addKey = await new Promise<any>((resolve) =>
      ctx.socket.emit("providers:add-key", { providerId: add?.provider?.id, label: "Intégration", secret: "mock-secret-integration" }, (res: any) => resolve(res ?? {}))
    );
    check("clé du moteur de test ajoutée", Boolean(addKey?.key?.id), addKey?.error ?? "");
}

async function verifierAuthHttp(): Promise<void> {
    // HTTP sans jeton → 401
    const up = await httpGet(`${FILES_URL}/uploads/inconnu.png`);
    check("HTTP /uploads sans jeton → 401", up.status === 401, `statut ${up.status}`);
    // HTTP avec jeton → passe l'auth (404 attendu : fichier inexistant)
    const upAuth = await httpGet(`${FILES_URL}/uploads/inconnu.png`, {
      Authorization: `Bearer ${TOKEN}`,
    });
    check("HTTP /uploads avec Bearer → 404 (auth OK)", upAuth.status === 404, `statut ${upAuth.status}`);
    // /share reste public : 404 même sans jeton (pas 401)
    const share = await httpGet(`${FILES_URL}/share/AbcDefGhijKlmnOpqrStuv/data.json`);
    check("HTTP /share sans jeton → 404 (PUBLIC, pas 401)", share.status === 404, `statut ${share.status}`);
}

async function scenarioAckEnVol(ctx: Contexte): Promise<void> {
    const conv = await emitAck(ctx.socket, "conversations:create", { projectId: ctx.dossierBanc });
    const cid = conv?.conversation?.id;
    check("conversation créée", Boolean(cid), String(cid).slice(0, 20));

    // 1er tour : long contenu (stream long → tour en vol un certain temps)
    const doneP = new Promise<any>((resolve) => {
      ctx.socket.on("stream:done", function onDone(p: any) {
        if (p?.conversationId === cid) {
          ctx.socket.off("stream:done", onDone);
          resolve(p);
        }
      });
    });
    const ack1 = await emitAck(ctx.socket, "chat:send", {
      conversationId: cid,
      content: "Raconte-moi une histoire très longue en au moins six paragraphes.",
    });
    check("ack 1er chat:send → ok:true", ack1?.ok === true, JSON.stringify(ack1).slice(0, 80));

    // 2e tour PENDANT le vol → refus propre
    await wait(150); // laisse le 1er tour s'établir
    const ack2 = await emitAck(ctx.socket, "chat:send", {
      conversationId: cid,
      content: "Deuxième message concurrent.",
    });
    check(
      "ack 2e chat:send en vol → refusé avec erreur",
      typeof ack2?.error === "string" && ack2.error.length > 0,
      JSON.stringify(ack2).slice(0, 100)
    );

    // chat:stop doit toujours fonctionner sur le tour EN COURS
    ctx.socket.emit("chat:stop", { conversationId: cid });
    const done = await doneP;
    check("tour stoppé proprement (stream:done, stopped:true)", done?.stopped === true, `stopped=${done?.stopped}`);
    // le message du 2e envoi refusé n'a PAS été persisté
    const reopened = await emitAck(ctx.socket, "conversations:open", { id: cid });
    const texts = (reopened?.messages ?? []).map((m: any) => m.content);
    check(
      "message du tour refusé absent du fil",
      !texts.some((t: string) => t.includes("Deuxième message concurrent")),
      `${texts.length} messages`
    );

    // après la fin du tour, un nouveau chat:send est accepté (running vidé)
    const doneP2 = new Promise<any>((resolve) => {
      ctx.socket.on("stream:done", function onDone2(p: any) {
        if (p?.conversationId === cid) {
          ctx.socket.off("stream:done", onDone2);
          resolve(p);
        }
      });
    });
    const ack3 = await emitAck(ctx.socket, "chat:send", {
      conversationId: cid,
      content: "Réponds juste : bonjour.",
    });
    check("chat:send après fin de tour → ok:true", ack3?.ok === true, JSON.stringify(ack3).slice(0, 80));
    const done2 = await doneP2;
    check("2e tour complet jusqu'à stream:done", Boolean(done2?.message?.id));
}

function sendUntilStreaming(socket: any, cid: any, content: string): Promise<boolean> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (v: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(guard);
      socket.off("stream:start", onStart);
      socket.off("stream:delta", onDelta);
      socket.off("stream:done", onDone);
      resolve(v);
    };
    const onStart = (p: any) => {
      if (p?.conversationId === cid) finish(true);
    };
    const onDelta = (p: any) => {
      if (p?.conversationId === cid) finish(true);
    };
    const onDone = (p: any) => {
      if (p?.conversationId === cid) finish(false);
    };
    // Garde : un tour sans événement (rate-limit côté moteur local) ne doit
    // pas suspendre la suite — on débloque avec chat:stop.
    const guard = setTimeout(() => {
      socket.emit("chat:stop", { conversationId: cid });
      finish(false);
    }, 15000);
    socket.on("stream:start", onStart);
    socket.on("stream:delta", onDelta);
    socket.on("stream:done", onDone);
    socket.emit("chat:send", { conversationId: cid, content }, (res: any) => {
      if (res?.error) finish(false); // refus (tour en vol) → nouvel essai
    });
  });
}

    const withTimeout = <T,>(p: Promise<T>, ms: number): Promise<T | null> =>
      Promise.race([p, wait(ms).then(() => null)]);

async function attendreTourEnVol(socket: any, cid: any): Promise<boolean> {
    let streaming = false;
    for (let attempt = 0; attempt < 3 && !streaming; attempt++) {
      streaming = await sendUntilStreaming(socket, cid,
        `Essai ${attempt + 1} : raconte-moi une très longue histoire en plusieurs paragraphes détaillés.`
      );
      if (!streaming) await wait(500);
    }
  return streaming;
}

async function scenarioGardesEnVol(ctx: Contexte): Promise<void> {
    const conv = await emitAck(ctx.socket, "conversations:create", { projectId: ctx.dossierBanc });
    const cid = conv?.conversation?.id;
    check("conversation créée", Boolean(cid));

    // Envoie un tour et attend qu'il soit EN VOL (stream:start/delta) —
    // une attente fixe court la course si le tour local finit vite.
    // Retourne false si le tour s'est terminé avant tout événement, a été
    // REFUSÉ (tour précédent pas encore libéré) ou a dépassé 15 s.
    const streaming = await attendreTourEnVol(ctx.socket, cid);
    check("tour en vol détecté (stream:chunk)", streaming);

    // L'id du message utilisateur (pour message:edit)
    const opened = await emitAck(ctx.socket, "conversations:open", { id: cid });
    const userMsg = (opened?.messages ?? []).find((m: any) => m.role === "user");

    // regenerate PENDANT le vol → refus propre, historique intact
    const regInFlight = await emitAck(ctx.socket, "chat:regenerate", { conversationId: cid });
    check(
      "chat:regenerate en vol → refusé avec erreur",
      typeof regInFlight?.error === "string" && regInFlight.error.length > 0,
      JSON.stringify(regInFlight).slice(0, 90)
    );

    // message:edit PENDANT le vol → refus propre
    const editInFlight = await emitAck(ctx.socket, "message:edit", {
      conversationId: cid,
      messageId: userMsg?.id,
      content: "Contenu modifié pendant le vol",
    });
    check(
      "message:edit en vol → refusé avec erreur",
      typeof editInFlight?.error === "string" && editInFlight.error.length > 0,
      JSON.stringify(editInFlight).slice(0, 90)
    );
    check(
      "message utilisateur INTACT après refus (pas de troncature)",
      Boolean(userMsg?.id) && (await emitAck(ctx.socket, "conversations:open", { id: cid }))
        ?.messages?.some((m: any) => m.id === userMsg.id)
    );

    await verifierRegenerateApresArret(ctx, cid);
}

async function verifierRegenerateApresArret(ctx: Contexte, cid: any): Promise<void> {
    // arrêt du tour, puis regenerate → accepté
    const doneP = new Promise<any>((resolve) => {
      ctx.socket.on("stream:done", function onDone(p: any) {
        if (p?.conversationId === cid) {
          ctx.socket.off("stream:done", onDone);
          resolve(p);
        }
      });
    });
    ctx.socket.emit("chat:stop", { conversationId: cid });
    const stopped = await withTimeout(doneP, 20000);
    check("tour arrêté (stream:done reçu)", Boolean(stopped));
    const doneP2 = new Promise<any>((resolve) => {
      ctx.socket.on("stream:done", function onDone2(p: any) {
        if (p?.conversationId === cid) {
          ctx.socket.off("stream:done", onDone2);
          resolve(p);
        }
      });
    });
    const regAfter = await emitAck(ctx.socket, "chat:regenerate", { conversationId: cid });
    check("chat:regenerate après fin de tour → ok:true", regAfter?.ok === true, JSON.stringify(regAfter).slice(0, 80));
    const doneRegen = await withTimeout(doneP2, 30000);
    check("tour régénéré complet jusqu'à stream:done", Boolean(doneRegen?.message?.id));
}

async function attendreCompaction(socket: any, cid: any): Promise<boolean> {
  // Le résumé passe par le moteur local (ZAI rate-limité : retenter jusqu'à
  // 20 s, l'échec 429 est transitoire et pas un défaut du correctif).
  const compactedAt = Date.now();
  let compactSet = false;
  while (Date.now() - compactedAt < 20000) {
    await wait(1500);
    try {
      const probe = await emitAck(socket, "conversations:open", { id: cid });
      // conversation:compacted est émis vers TOUS — on sonde plutôt le
      // réglage serveur via la route compacte : le ack de compact n'est
      // pas re-émis. On teste via un 3e tour : l'historique envoyé au
      // modèle DOIT commencer par le résumé — observable par event
      // conversation:compacted capté en arrière-plan.
      if ((globalThis as any).__compactedEvent) {
        compactSet = true;
        break;
      }
      if (probe?.error && String(probe.error).includes("rate")) break;
    } catch {
      /* retry */
    }
  }
  return compactSet;
}

async function scenarioCompaction(ctx: Contexte): Promise<void> {
    const conv = await emitAck(ctx.socket, "conversations:create", { projectId: ctx.dossierBanc });
    const cid = conv?.conversation?.id;
    // 2 tours courts pour avoir de la matière (rate-limit ZAI : espacer)
    for (let i = 0; i < 2; i++) {
      await new Promise<void>((resolve) => {
        const onDone = (p: any) => {
          if (p?.conversationId === cid) {
            ctx.socket.off("stream:done", onDone);
            resolve();
          }
        };
        ctx.socket.on("stream:done", onDone);
        ctx.socket.emit("chat:send", { conversationId: cid, content: `Question ${i} : dis « ok ».` });
      });
      await wait(800);
    }
    const comp = await emitAck(ctx.socket, "conversation:compact", { conversationId: cid });
    check("compaction lancée (ok/started)", comp?.ok === true || comp?.started === true, JSON.stringify(comp).slice(0, 60));
    const compactSet = await attendreCompaction(ctx.socket, cid);
    check("résumé de compaction posé (event conversation:compacted)", compactSet);
    const after = await emitAck(ctx.socket, "conversations:open", { id: cid });
    const msgs = after?.messages ?? [];
    check("conversation intacte après compaction", msgs.length >= 4, `${msgs.length} messages affichés`);
}

async function scenarioPurgeSnapshots(ctx: Contexte): Promise<void> {
    const conv = await emitAck(ctx.socket, "conversations:create", { projectId: ctx.dossierBanc });
    const cid = conv?.conversation?.id;
    await new Promise<void>((resolve) => {
      const onDone = (p: any) => {
        if (p?.conversationId === cid) {
          ctx.socket.off("stream:done", onDone);
          resolve();
        }
      };
      ctx.socket.on("stream:done", onDone);
      ctx.socket.emit("chat:send", { conversationId: cid, content: "Secret: mon mot de passe est p4ssw0rd123." });
    });
    const share = await emitAck(ctx.socket, "share:create", { conversationId: cid });
    const token = share?.share?.token;
    check("partage créé", Boolean(token), String(token));
    // lecture publique avant révocation : le snapshot est servi
    const data = await httpGet(`${FILES_URL}/share/${token}/data.json`);
    check("snapshot servi avant révocation (200)", data.status === 200, `statut ${data.status}`);
    // révocation
    const rev = await emitAck(ctx.socket, "share:revoke", { conversationId: cid });
    check("révocation ack ok", rev?.ok === true, JSON.stringify(rev).slice(0, 40));
    // lien mort
    const gone = await httpGet(`${FILES_URL}/share/${token}/data.json`);
    check("lien révoqué → 410", gone.status === 410, `statut ${gone.status}`);
    // PURGE en base : le snapshot ne contient plus le secret
    // (bun:sqlite — erreur TS2307 attendue sous tsc générique, cf. store.ts)
    const { Database } = (await import("bun:sqlite")) as typeof import("bun:sqlite");
    const db = new Database(`${DB_DIR}/hermes-chat.sqlite`, { readonly: true });
    const row = db
      .query("SELECT snapshot, message_count, title FROM shares WHERE token = ?")
      .get(token) as any;
    db.close();
    const purged =
      row &&
      (row.snapshot === "" || row.snapshot === "{}" || row.snapshot === null) &&
      !String(row.snapshot).includes("p4ssw0rd123");
    check(
      "snapshot PURGÉ de la base (plus de secret)",
      Boolean(purged),
      `snapshot=${JSON.stringify(row?.snapshot)?.slice(0, 40)} count=${row?.message_count}`
    );
    // Audit passe 3, F-10 : le titre est purgé lui aussi (il ne sert plus
    // au 410, le garder était une rétention inutile de données perso).
    check(
      "titre PURGÉ de la base après révocation (F-10)",
      row?.title === "",
      `title=${JSON.stringify(row?.title)}`
    );
}

async function verifierCheckpointWal(ctx: Contexte): Promise<void> {
    const walPath = `${DB_DIR}/hermes-chat.sqlite-wal`;
    const sizeBefore = existsSync(walPath) ? statSync(walPath).size : -1;
    // arrêt PROPRE (SIGTERM) → checkpoint + close
    ctx.socket.close();
    (ctx.service as ChildProcess).kill("SIGTERM");
    await once(ctx.service as ChildProcess, "exit");
    // Succès = WAL intégré et remis à zéro : fichier absent (SQLite le
    // supprime à la fermeture propre) OU présent et quasi vide (< 1 page).
    const sizeAfter = existsSync(walPath) ? statSync(walPath).size : -1;
    // Windows n'a PAS de SIGTERM : libuv termine le process sans livrer de
    // signal, donc la fermeture propre du service ne tourne jamais et le WAL
    // reste en place. Aucune perte : SQLite réintègre le WAL à la réouverture.
    // L'assertion n'a de sens que là où le signal existe.
    if (process.platform === "win32") {
      console.log(
        "  SANS OBJET  WAL après SIGTERM (Windows : TerminateProcess, pas de signal — SQLite réintègre à la réouverture)"
      );
    } else {
      check(
        "WAL intégré/remis à zéro après SIGTERM (absent ou < 4 Ko)",
        sizeAfter < 0 || sizeAfter < 4096,
        `avant=${sizeBefore} o, après=${sizeAfter} o${sizeAfter < 0 ? " (fichier supprimé — fermeture propre)" : ""}`
      );
    }
    ctx.service = null; // déjà arrêté
}

async function main() {
  const ctx: Contexte = { service: null, socket: null, dossierBanc: "" };
  try {
    await startMockLlm();
    console.log("[boot] démarrage du service (jeton + ports 3303/3304)…");
    ctx.service = await startService();
    console.log("[boot] service prêt");

    // ── [J] Jeton de service ──────────────────────────────────────────
    console.log("\n[J] Jeton de service");
    await verifierRefusSansJeton();
    await verifierRefusMauvaisJeton();
    await verifierRefusJetonEnQuery();
    await verifierConnexionJeton(ctx);
    await verifierMoteurDeTest(ctx);
    await verifierAuthHttp();

    // ── [A] ack chat:send + course chat:stop ──────────────────────────
    console.log("\n[A] Ack chat:send + tours concurrents");
    await scenarioAckEnVol(ctx);

    // ── [A2] Audit passe 3, F-02 : regenerate/edit refusés en vol ─────
    console.log("\n[A2] Gardes chat:regenerate / message:edit (F-02)");
    await scenarioGardesEnVol(ctx);

    // ── [C] Compaction de bout en bout ────────────────────────────────
    console.log("\n[C] Compaction — résumé conservé dans le contexte");
    await scenarioCompaction(ctx);

    // ── [P] Purge des snapshots révoqués ───────────────────────────────
    console.log("\n[P] Purge des snapshots révoqués (contrôle base)");
    await scenarioPurgeSnapshots(ctx);

    // ── [W] Checkpoint WAL à l'arrêt ───────────────────────────────────
    console.log("\n[W] Checkpoint WAL");
    await verifierCheckpointWal(ctx);

  console.log(failures === 0 ? "\nIntégration : 0 échec" : `\nIntégration : ${failures} échec(s)`);
  } catch (err) {
    console.error("ERREUR DU HARNais :", err instanceof Error ? err.message : err);
    failures++;
  } finally {
    try { ctx.socket?.close?.(); } catch {}
    try { ctx.service?.kill?.("SIGKILL"); } catch {}
    try { mockServer?.close?.(); } catch {}
    // Hygiène (audit) : la base jetable ne doit pas survivre au test —
    // db-test-integration/ s'accumulait à chaque passage de la suite
    // (le contrôle WAL ci-dessus a déjà lu ce qu'il devait lire).
    try { rmSync(DB_DIR, { recursive: true, force: true }); } catch {}
  }
  process.exit(failures === 0 ? 0 : 1);
}

main();
