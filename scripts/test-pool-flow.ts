// Test E2E du chantier v2.3 « moteur via clés fournisseurs » (llm-pool.ts) :
// un faux serveur OpenAI-compatible tourne sur 127.0.0.1:4599 (le mini-service
// autorise http strictement local, même règle que le test de clé). On y
// déclare un fournisseur personnalisé, puis on vérifie : listes vivantes,
// filtrage des modèles non-chat, clé refusée (déclassement + erreur claire),
// tour nominal streamé, stop en plein vol, retente vision, repli SDK quand
// le porte-clés est vide. Les données créées sont nettoyées en fin de test.
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { io } from "socket.io-client";

const MOCK_PORT = 4599;
const MOCK_SECRET = "mock-secret-123";
const socket = io("http://localhost:3003", { transports: ["websocket"] });
let failures = 0;
const createdConversationIds: string[] = [];
let customProviderId: string | null = null;

function log(s: string) {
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

function waitEvent(name: string, timeoutMs = 15000): Promise<any> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      socket.off(name, handler);
      reject(new Error(`timeout en attendant ${name}`));
    }, timeoutMs);
    const handler = (p: any) => {
      clearTimeout(timer);
      socket.off(name, handler);
      resolve(p);
    };
    socket.on(name, handler);
  });
}

// ── Faux serveur OpenAI-compatible (127.0.0.1:4599) ──────────────────────
// GET /models → 200 si Bearer mock-secret-123, sinon 401.
// POST /chat/completions : 401 si mauvais secret ; 400 « image » si le modèle
// mock-mini reçoit des content parts ; sinon SSE (ou JSON si stream absent).
function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve) => {
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => resolve(data));
  });
}

function envoyerJson(res: ServerResponse, status: number, json: unknown): void {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(json));
}

function repondreModeles(res: ServerResponse, known: boolean): void {
    if (!known) return envoyerJson(res, 401, { error: { message: "Invalid API key" } });
    return envoyerJson(res, 200, {
      data: [
        { id: "mock-mini", display_name: "Mock Mini" },
        { id: "mock-vision", display_name: "Mock Vision" },
        { id: "mock-embed" },
        { id: "mock-tts" },
      ],
    });
}

async function lireCorpsChat(req: IncomingMessage): Promise<{ body: any; hasImages: boolean; text: string }> {
    const body = JSON.parse((await readBody(req)) || "{}") as any;
    const userMsg = body.messages?.[body.messages.length - 1];
    const hasImages = Array.isArray(userMsg?.content);
    const text =
      typeof userMsg?.content === "string"
        ? userMsg.content
        : String(userMsg?.content?.[0]?.text ?? "");
    return { body, hasImages, text };
}

async function diffuserTourSse(res: ServerResponse, body: any, text: string): Promise<void> {
    const slow = /LENTEUR/.test(text);
    const vision = body.model === "mock-vision";
    const chunks = vision
      ? ["Voici ", "l'image ", "décrite."]
      : ["Bonjour ", "du mock ! ", "Comment allez-vous ?"];
    const events: unknown[] = [];
    const finalEvent = () =>
      new Promise<void>((resolve) => {
        setTimeout(resolve, slow ? 500 : 0);
      });
    res.writeHead(200, { "Content-Type": "text/event-stream" });
    for (const c of chunks) {
      await finalEvent();
      res.write(`data: ${JSON.stringify({ model: body.model, choices: [{ delta: { content: c } }] })}\n\n`);
    }
    res.write(
      `data: ${JSON.stringify({
        model: body.model,
        choices: [{ delta: {} }],
        usage: { prompt_tokens: 21, completion_tokens: 9 },
      })}\n\n`,
    );
    res.write("data: [DONE]\n\n");
    res.end();
    return;
}

async function repondreChatCompletions(
  req: IncomingMessage,
  res: ServerResponse,
  good: boolean,
): Promise<void> {
    if (!good) return envoyerJson(res, 401, { error: { message: "Invalid API key for this model" } });
  const { body, hasImages, text } = await lireCorpsChat(req);
    if (body.model === "mock-mini" && hasImages) {
      return envoyerJson(res, 400, {
        error: { message: "mock-mini does not support image content parts" },
      });
    }
    if (!body.stream) {
      // Synthèse non streamée (compaction via pool)
      return envoyerJson(res, 200, {
        choices: [{ message: { content: "Résumé mock de compaction." } }],
        usage: { prompt_tokens: 42, completion_tokens: 7 },
      });
    }
  await diffuserTourSse(res, body, text);
}

async function handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const auth = req.headers.authorization ?? "";
  // La mauvaise clé passe la LISTE (comme une clé tout juste périmée) mais
  // est refusée au TOUR — c'est ce chemin que le QA doit couvrir.
  const known = auth === `Bearer ${MOCK_SECRET}` || auth === "Bearer wrong-key";
  const good = auth === `Bearer ${MOCK_SECRET}`;
  if (req.url === "/models") return repondreModeles(res, known);
  if (req.url === "/chat/completions" && req.method === "POST") {
    return repondreChatCompletions(req, res, good);
  }
  envoyerJson(res, 404, { error: { message: "not found" } });
}

const server = createServer((req, res) => {
  handle(req, res).catch(() => {
    if (!res.writableEnded) res.end();
  });
});
server.listen(MOCK_PORT, "127.0.0.1");

// État partagé du banc : le socket (module) et la liste des conversations
// créées sont posés UNE fois dans `main`, puis passés par RÉFÉRENCE aux
// scénarios — ce sont les MÊMES objets, donc `finish` nettoie la même liste.
// `customProviderId` reste au module : `finish` le lit hors de `main`.
type BancPool = {
  socket: typeof socket;
  conversationIds: string[];
};

// 0. Base vierge de fournisseur (sinon on nettoie d'abord).
async function preparerBaseVierge(): Promise<void> {
  const list0 = await emit("providers:list");
  for (const p of list0.providers ?? []) {
    if (p.name === "localhost") await emit("providers:remove", { id: p.id });
  }
}

// 1. Fournisseur personnalisé → base http locale (autorisée).
// false = le fournisseur n'a pas été créé : le scénario s'arrête là.
async function ajouterFournisseurMock(): Promise<boolean> {
  const add = await emit("providers:add", { name: `http://127.0.0.1:${MOCK_PORT}`, kind: "llm" });
  check("providers:add mock personnalisé", !!add.provider, add.error);
  if (!add.provider) return false;
  customProviderId = add.provider.id;
  check(
    "base du fournisseur = http local",
    add.provider.baseUrl === `http://127.0.0.1:${MOCK_PORT}`,
    add.provider.baseUrl,
  );
  return true;
}

// 2. Clé erronée d'abord (untested → le pool la tentera).
async function ajouterClePiege(): Promise<void> {
  const badKey = await emit("providers:add-key", {
    providerId: customProviderId,
    label: "Piège",
    secret: "wrong-key",
  });
  check("add-key « Piège »", !!badKey.key?.id);
}

// 3. models:list pendant que la seule clé est untested → vivante.
async function verifierListesVivantes(): Promise<void> {
  const ml = await emit("models:list");
  check(
    "models:list source providers",
    ml.source === "providers",
    `source=${ml.source} (${(ml.models ?? []).length} modèles)`,
  );
  const ids = (ml.models ?? []).map((m: any) => m.id);
  check("liste vivante contient mock-mini et mock-vision", ids.includes("mock-mini") && ids.includes("mock-vision"), ids.join(","));
  check("modèles non-chat filtrés (embed, tts)", !ids.includes("mock-embed") && !ids.includes("mock-tts"));
  check(
    "defaultModel = premier modèle vivant",
    ml.defaultModel === "mock-mini",
    `default=${ml.defaultModel}`,
  );
  check(
    "libellés exposés (display_name)",
    (ml.models ?? []).find((m: any) => m.id === "mock-mini")?.label === "Mock Mini",
  );
}

// 4. Tour avec la clé erronée → 401 mock → déclassement → erreur claire.
// Rend l'identifiant de conversation des tours suivants (6 à 9).
async function verifierCleRefusee(ctx: BancPool): Promise<string> {
  const conv1 = await emit("conversations:create", {});
  if (conv1.conversation) ctx.conversationIds.push(conv1.conversation.id);
  const convId1 = conv1.conversation.id;
  const errP = waitEvent("stream:error", 20000);
  await emit("chat:send", {
    conversationId: convId1,
    content: "Dis bonjour",
    modelId: "mock-mini",
  });
  try {
    const err = await errP;
    check(
      "stream:error explicite (clé refusée, pas de repli silencieux)",
      /refusée/.test(String(err.error)) && /plus aucune clé|aucune clé/.test(String(err.error)),
      String(err.error).slice(0, 120),
    );
  } catch (e) {
    check("stream:error explicite (clé refusée)", false, String(e));
  }
  const afterAuth = await emit("providers:list");
  const pi = (afterAuth.providers ?? []).find((p: any) => p.id === customProviderId);
  const badRow = pi?.keys.find((k: any) => k.label === "Piège");
  check(
    "clé fautive déclassée (status error)",
    badRow?.status === "error" && /refusée/.test(String(badRow.statusLabel)),
    `${badRow?.status} · ${badRow?.statusLabel}`,
  );
  return convId1;
}

// 5. Ajout de la bonne clé → retour aux listes vivantes.
async function retablirListesVivantes(): Promise<void> {
  const goodKey = await emit("providers:add-key", {
    providerId: customProviderId,
    label: "Bonne",
    secret: MOCK_SECRET,
  });
  check("add-key « Bonne »", !!goodKey.key?.id);
  const ml2 = await emit("models:list");
  check("models:list providers rétabli", ml2.source === "providers" && (ml2.models ?? []).some((m: any) => m.id === "mock-mini"));
}

// 6. Tour nominal streamé.
async function verifierTourNominal(ctx: BancPool, convId1: string): Promise<void> {
  const { socket } = ctx;
  const deltasP = waitEvent("stream:done", 20000);
  const deltaChunks: string[] = [];
  const onDelta = (p: any) => {
    if (p.conversationId === convId1 && p.delta) deltaChunks.push(p.delta);
  };
  socket.on("stream:delta", onDelta);
  await emit("chat:send", {
    conversationId: convId1,
    content: "Dis bonjour (2e tentative)",
    modelId: "mock-mini",
  });
  try {
    const done = await deltasP;
    check("tour nominal : stream:done", !!done.message, `stopped=${done.stopped}`);
    check(
      "contenu complet streamé",
      done.message?.content === "Bonjour du mock ! Comment allez-vous ?",
      JSON.stringify(done.message?.content),
    );
    // Coalescence 16 ms du service : 2 deltas groupés suffisent (stream vivant).
    check("deltas reçus en direct", deltaChunks.length >= 2, `${deltaChunks.length} deltas (coalescence 16 ms)`);
    check(
      "message persisté sous le modèle réel du fournisseur",
      done.message?.model === "mock-mini · 127.0.0.1",
      String(done.message?.model),
    );
  } catch (e) {
    check("tour nominal", false, String(e));
  }
  socket.off("stream:delta", onDelta);
}

// 7. Stop en plein vol (mock lent) : on coupe au premier delta.
async function verifierStopEnVol(ctx: BancPool, convId1: string): Promise<void> {
  const { socket } = ctx;
  const doneSlowP = waitEvent("stream:done", 25000);
  let stoppedSent = false;
  const onStopDelta = (p: any) => {
    if (p.conversationId !== convId1 || stoppedSent || !p.delta) return;
    stoppedSent = true;
    emit("chat:stop", { conversationId: convId1 });
  };
  socket.on("stream:delta", onStopDelta);
  await emit("chat:send", {
    conversationId: convId1,
    content: "LENTEUR raconte quelque chose de long",
    modelId: "mock-mini",
  });
  try {
    const done = await doneSlowP;
    check(
      "stop en plein vol : partiel conservé, marqueur stopped",
      done.stopped === true &&
        typeof done.message?.content === "string" &&
        done.message.content.length > 0 &&
        done.message.content.length < 40,
      `partiel=${JSON.stringify(done.message?.content)}`,
    );
  } catch (e) {
    check("stop en plein vol", false, String(e));
  }
  socket.off("stream:delta", onStopDelta);
}

// 8. Vision : mock-mini refuse les images → retente automatiquement mock-vision.
async function verifierRetenteVision(convId1: string): Promise<void> {
  const png1x1 =
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
  const up = await emit("attachments:upload", {
    name: "point.png",
    mime: "image/png",
    dataBase64: png1x1,
  });
  check("upload image", !!up.attachment?.url, up.error);
  const doneVisionP = waitEvent("stream:done", 25000);
  await emit("chat:send", {
    conversationId: convId1,
    content: "Décris cette image",
    modelId: "mock-mini",
    attachments: up.attachment ? [up.attachment] : undefined,
  });
  try {
    const done = await doneVisionP;
    check(
      "retente vision automatique sur mock-vision",
      done.message?.model === "mock-vision · 127.0.0.1",
      String(done.message?.model),
    );
    check(
      "réponse du modèle vision",
      done.message?.content === "Voici l'image décrite.",
      JSON.stringify(done.message?.content),
    );
  } catch (e) {
    check("retente vision", false, String(e));
  }
}

// 9. Retrait du fournisseur → repli catalogue puis SDK.
async function verifierRepliCataloguePuisSdk(convId1: string): Promise<void> {
  const rm = await emit("providers:remove", { id: customProviderId });
  check("providers:remove", !!rm.ok, rm.error);
  customProviderId = null;
  const ml3 = await emit("models:list");
  check(
    "repli catalogue sans fournisseur actif",
    ml3.source === "catalogue" && (ml3.models ?? []).some((m: any) => m.id === "hermes-4-70b"),
    `source=${ml3.source}`,
  );
  const doneSdkP = waitEvent("stream:done", 30000);
  const errSdkP = waitEvent("stream:error", 30000);
  await emit("chat:send", {
    conversationId: convId1,
    content: "Réponds en un mot : ok",
    modelId: null,
  });
  try {
    const done = await Promise.race([doneSdkP, errSdkP]);
    if (done.message?.content) {
      check(
        "repli SDK intégré (bac à sable) : tour moteur local",
        Boolean(String(done.message?.model)) && !/\(démo\)/.test(String(done.message?.model)),
        String(done.message?.model),
      );
    } else {
      // Loi « une seule voix » (24/11, (94)) : sans moteur du tout, le tour dit
      // [HERMES_OFFLINE] et oriente vers Paramètres → Système — l'ancien
      // message « Fournisseurs & clés » n'existe plus.
      check(
        "sans SDK ni clé : erreur unique [HERMES_OFFLINE] vers Paramètres → Système",
        /HERMES_OFFLINE/.test(String(done.error)) && /Paramètres → Système/.test(String(done.error)),
        String(done.error).slice(0, 140),
      );
    }
  } catch (e) {
    check("repli SDK / erreur pédagogique", false, String(e));
  }
}

async function main() {
  log("— Chantier v2.3 : tours via clés fournisseurs (llm-pool) —");

  const ctx: BancPool = { socket, conversationIds: createdConversationIds };

  // 0. État initial : base vierge de fournisseur (sinon on nettoie d'abord)
  await preparerBaseVierge();

  // 1. Fournisseur personnalisé → base http locale (autorisée)
  if (!(await ajouterFournisseurMock())) return finish();

  // 2. Clé erronée d'abord (untested → le pool la tentera)
  await ajouterClePiege();

  // 3. models:list pendant que la seule clé est untested → vivante
  await verifierListesVivantes();

  // 4. Tour avec la clé erronée → 401 mock → déclassement → erreur claire
  const convId1 = await verifierCleRefusee(ctx);

  // 5. Ajout de la bonne clé → retour aux listes vivantes
  await retablirListesVivantes();

  // 6. Tour nominal streamé
  await verifierTourNominal(ctx, convId1);

  // 7. Stop en plein vol (mock lent) : on coupe au premier delta
  await verifierStopEnVol(ctx, convId1);

  // 8. Vision : mock-mini refuse les images → retente automatiquement mock-vision
  await verifierRetenteVision(convId1);

  // 9. Retrait du fournisseur → repli catalogue puis SDK
  await verifierRepliCataloguePuisSdk(convId1);

  await finish();
}

async function finish() {
  if (finish.called) return;
  finish.called = true;
  // Nettoyage : conversations et fournisseur de test
  for (const id of createdConversationIds) {
    await emit("conversations:delete", { id });
  }
  if (customProviderId) await emit("providers:remove", { id: customProviderId });
  const end = await emit("models:list");
  check("nettoyage : retour au catalogue", end.source !== "providers" || (end.models ?? []).every((m: any) => m.id !== "mock-mini"));
  log(`— ${failures === 0 ? "TOUS OK" : `${failures} ÉCHEC(S)`} —`);
  server.close();
  socket.close();
  process.exit(failures === 0 ? 0 : 1);
}
finish.called = false;

socket.on("connect", () => {
  main().catch((err) => {
    console.error("Erreur du scénario :", err);
    finish();
  });
});
socket.on("connect_error", (err: Error) => {
  console.error("Connexion impossible au service (port 3003) :", err.message);
  console.error("Lance d'abord le mini-service : cd mini-services/hermes-chat && bun run dev");
  process.exit(1);
});
