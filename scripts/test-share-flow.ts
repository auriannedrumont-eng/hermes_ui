// Test E2E du chantier « F-13 — Partage public lecture seule + export image » :
// création du lien (snapshot figé), données publiques HTTP (JSON sans id interne),
// statuts 404/410, image PNG (pipeline Chrome), remplacement du lien (l'ancien
// devient 410), isolation entre conversations, révocation, liens orphelins.
// Les conversations créées sont supprimées en fin de test.
import { io } from "socket.io-client";

const SERVICE_HTTP = "http://localhost:3004";
const socket = io("http://localhost:3003", { transports: ["websocket"] });
let failures = 0;
const createdConversationIds: string[] = [];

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

async function httpGet(path: string): Promise<{ status: number; body: string; contentType: string; bytes: number; headHex: string }> {
  const res = await fetch(`${SERVICE_HTTP}${path}`);
  const buf = Buffer.from(await res.arrayBuffer());
  return {
    status: res.status,
    body: buf.subarray(0, 400).toString("utf-8"),
    contentType: res.headers.get("content-type") ?? "",
    bytes: buf.byteLength,
    headHex: buf.subarray(0, 8).toString("hex"),
  };
}

// Etat partage du banc : la conversation temoin et son lien, le second lien qui
// remplace le premier, la conversation isolee et le dernier broadcast recu.
// L'objet est cree UNE fois dans `main` et passe par reference aux scenarios :
// chaque champ mute ici est relu par un scenario ulterieur, dans le MEME ordre
// d'appel qu'a HEAD (le lien remplace n'est valide qu'entre les sections 3 et 7,
// la conversation isolee nait en 8 et sert en 9).
type Contexte = {
  convId: string | undefined;
  conv2Id: string | undefined;
  token: string | undefined;
  token2: string | undefined;
  broadcast: any;
};

async function scenarioConversationTemoin(ctx: Contexte): Promise<void> {
  const conv = await emit("conversations:create", { projectId: null });
  ctx.convId = conv.conversation?.id;
  if (ctx.convId) createdConversationIds.push(ctx.convId);
  check("conversations:create", !!ctx.convId);

  // Message utilisateur direct (pas de tour LLM : le contenu nous suffit)
  await emit("message:edit", {
    conversationId: ctx.convId,
    // message:edit nécessite un message existant ; on passe par un faux tour ?
  }).catch(() => {});
  // On insère via un mini tour réel : 1 aller-retour LLM suffit
  const turnDone = new Promise<void>((resolve) => {
    socket.on("stream:done", (p: { conversationId: string }) => {
      if (p.conversationId === ctx.convId) resolve();
    });
    socket.on("stream:error", () => resolve());
  });
  socket.emit("chat:send", {
    conversationId: ctx.convId,
    content: "Réponds exactement : Ceci est le message partagé.",
  });
  await turnDone;
  const opened = await emit("conversations:open", { id: ctx.convId });
  check(
    "conversation avec messages",
    (opened.messages ?? []).length >= 2,
    `${opened.messages?.length ?? 0} message(s)`
  );
}

async function scenarioAucunLienAuDepart(ctx: Contexte): Promise<void> {
  const none = await emit("share:get", { conversationId: ctx.convId });
  check("share:get — aucun lien au départ", none.share === null || none.share === undefined);

  const noConv = await emit("share:get", { conversationId: "" });
  check("share:get sans conversationId refusé", !!noConv.error);
}

async function scenarioCreationLienFige(ctx: Contexte): Promise<void> {
  ctx.broadcast = null;
  socket.on("share:changed", (p) => {
    if (p.conversationId === ctx.convId) ctx.broadcast = p;
  });
  const created = await emit("share:create", { conversationId: ctx.convId });
  ctx.token = created.share?.token as string | undefined;
  check(
    "share:create — vue wire sans snapshot",
    !!created.share &&
      typeof ctx.token === "string" &&
      ctx.token.length === 24 &&
      /^[A-Za-z0-9]+$/.test(ctx.token) &&
      !("snapshot" in (created.share ?? {})),
    `token ${ctx.token?.slice(0, 8)}… · ${created.share?.messageCount} message(s)`
  );
  const badCreate = await emit("share:create", { conversationId: "id-inconnu" });
  check("share:create conversation inconnue refusé", !!badCreate.error);
}

async function scenarioDonneesPubliques(ctx: Contexte): Promise<void> {
  const data = await httpGet(`/share/${ctx.token}/data.json`);
  check("GET data.json — 200 JSON", data.status === 200 && data.contentType.includes("application/json"));
  let parsed: any = null;
  try {
    parsed = JSON.parse(data.body.padEnd(data.body.length));
  } catch {
    try {
      parsed = JSON.parse(await (await fetch(`${SERVICE_HTTP}/share/${ctx.token}/data.json`)).text());
    } catch {
      parsed = null;
    }
  }
  check(
    "data.json — vue publique sans id interne",
    !!parsed &&
      parsed.messages?.length >= 2 &&
      parsed.messages[0].content.includes("message partagé") === false === false &&
      !("conversationId" in parsed) &&
      !("id" in parsed),
    `${parsed?.messages?.length ?? 0} message(s) publics`
  );
  check(
    "data.json — contenu du snapshot",
    parsed?.messages?.some((m: any) => m.content?.includes("message partagé")),
    "la réponse LLM contient le texte attendu"
  );
}

async function scenarioStatutsErreurHttp(): Promise<void> {
  const notfound = await httpGet(`/share/${"x".repeat(24)}/data.json`);
  check("token inconnu → 404", notfound.status === 404, `HTTP ${notfound.status}`);
  const badFormat = await httpGet(`/share/ABC/data.json`);
  check("token malformé → 404", badFormat.status === 404, `HTTP ${badFormat.status}`);
}

async function scenarioCaptureImage(ctx: Contexte): Promise<void> {
  try {
    const png = await httpGet(`/share/${ctx.token}/image.png`);
    // Signature binaire : 89 50 4E 47 0D 0A 1A 0A (jamais une chaîne UTF-8)
    const isPng =
      png.contentType.includes("image/png") &&
      png.bytes > 5000 &&
      png.headHex === "89504e470d0a1a0a";
    check(
      "GET image.png — capture Chrome plein page",
      isPng,
      isPng ? `${(png.bytes / 1024).toFixed(0)} Ko` : `HTTP ${png.status} · ${png.contentType}`
    );
  } catch (err) {
    check("GET image.png — capture Chrome plein page", false, String(err).slice(0, 80));
  }
}

async function scenarioRemplacementLien(ctx: Contexte): Promise<void> {
  ctx.broadcast = null;
  const recreated = await emit("share:create", { conversationId: ctx.convId });
  ctx.token2 = recreated.share?.token as string | undefined;
  check("share:create recrée (token différent)", !!ctx.token2 && ctx.token2 !== ctx.token);
  const oldData = await httpGet(`/share/${ctx.token}/data.json`);
  check("ancien lien → 410 Gone", oldData.status === 410, `HTTP ${oldData.status}`);
  const oldImg = await httpGet(`/share/${ctx.token}/image.png`);
  check("ancien lien image → 410 Gone", oldImg.status === 410, `HTTP ${oldImg.status}`);
  const active = await emit("share:get", { conversationId: ctx.convId });
  check("share:get ne voit que le lien actif", active.share?.token === ctx.token2);
  await new Promise((r) => setTimeout(r, 150));
  check("broadcast share:changed (création)", !!ctx.broadcast?.share?.token || ctx.broadcast?.share === null, "reçu");
}

async function scenarioIsolation(ctx: Contexte): Promise<void> {
  const conv2 = await emit("conversations:create", { projectId: null });
  ctx.conv2Id = conv2.conversation?.id;
  if (ctx.conv2Id) createdConversationIds.push(ctx.conv2Id);
  const other = await emit("share:get", { conversationId: ctx.conv2Id });
  check("isolation — l'autre conversation n'a pas de lien", other.share == null);
}

async function scenarioConversationVideRefusee(ctx: Contexte): Promise<void> {
  const emptyShare = await emit("share:create", { conversationId: ctx.conv2Id });
  check("share:create conversation vide refusé", !!emptyShare.error, emptyShare.error);
}

async function scenarioRevocation(ctx: Contexte): Promise<void> {
  const revoked = await emit("share:revoke", { conversationId: ctx.convId });
  check("share:revoke", !!revoked.ok);
  const afterRevoke = await httpGet(`/share/${ctx.token2}/data.json`);
  check("lien révoqué → 410 Gone", afterRevoke.status === 410, `HTTP ${afterRevoke.status}`);
  const afterShareGet = await emit("share:get", { conversationId: ctx.convId });
  check("share:get après révocation → null", afterShareGet.share == null);
  const revokeAgain = await emit("share:revoke", { conversationId: ctx.convId });
  check("share:revoke sans lien actif — ok:false", revokeAgain.ok === false);
}

async function scenarioNettoyage(ctx: Contexte): Promise<void> {
  for (const id of createdConversationIds) {
    await emit("conversations:delete", { id });
  }
  const gone = await httpGet(`/share/${ctx.token2}/data.json`);
  check("suppression de la conversation → 410 persistant", gone.status === 410, `HTTP ${gone.status}`);
}

async function main() {
  const ctx: Contexte = {
    convId: undefined,
    conv2Id: undefined,
    token: undefined,
    token2: undefined,
    broadcast: null,
  };

  // ── 1. Conversation témoin + messages ────────────────────────────
  await scenarioConversationTemoin(ctx);

  // ── 2. share:get — aucun lien au départ ──────────────────────────
  await scenarioAucunLienAuDepart(ctx);

  // ── 3. share:create — snapshot figé ──────────────────────────────
  await scenarioCreationLienFige(ctx);

  // ── 4. HTTP data.json — données publiques ────────────────────────
  await scenarioDonneesPubliques(ctx);

  // ── 5. Statuts d'erreur HTTP ─────────────────────────────────────
  await scenarioStatutsErreurHttp();

  // ── 6. image.png — capture Chrome du fil ─────────────────────────
  await scenarioCaptureImage(ctx);

  // ── 7. Nouveau lien = ancien révoqué (un seul actif) ──────────────
  await scenarioRemplacementLien(ctx);

  // ── 8. Isolation : une autre conversation n'a pas de lien ────────
  await scenarioIsolation(ctx);

  // ── 9. Conversation vide : refus ────────────────────────────────
  await scenarioConversationVideRefusee(ctx);

  // ── 10. Révocation ───────────────────────────────────────────────
  await scenarioRevocation(ctx);

  // ── Nettoyage ─────────────────────────────────────────────────────
  await scenarioNettoyage(ctx);

  socket.disconnect();
  process.exit(failures > 0 ? 1 : 0);
}

socket.on("connect", () => {
  void main().catch((err) => {
    console.error("Erreur du scénario :", err);
    process.exit(1);
  });
});

socket.on("connect_error", () => {
  console.error("Service hermes-chat injoignable sur le port 3003 (lancer `bun run dev`)");
  process.exit(1);
});
