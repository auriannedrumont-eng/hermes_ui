// Test E2E du chantier F-09/F-12 « recherche web + citations » :
// un faux serveur local joue Tavily (/search) ET un LLM OpenAI-compatible
// (/chat/completions, /models). On vérifie : la bascule du toggle, l'événement
// outil « Recherche web » (running → done), l'injection des résultats dans le
// contexte du tour (la réponse du mock en porte la trace), les sources
// persistées et renvoyées, le repli sans clé (erreur honnête, tour sauf),
// et l'absence de recherche quand le toggle est éteint.
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { io, type Socket } from "socket.io-client";

const MOCK_PORT = 4602;
const MOCK_SECRET = "web-secret-123";
const socket = io("http://localhost:3003", { transports: ["websocket"] });
let failures = 0;
const createdConversationIds: string[] = [];
const createdProviderIds: string[] = [];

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

function emit(socket: Socket, event: string, payload?: unknown): Promise<any> {
  return new Promise((resolve) => {
    if (payload === undefined) socket.emit(event, (res: any) => resolve(res ?? {}));
    else socket.emit(event, payload, (res: any) => resolve(res ?? {}));
  });
}

function waitEvent(socket: Socket, name: string, timeoutMs = 20000): Promise<any> {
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

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve) => {
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => resolve(data));
  });
}

// ── Faux serveur (127.0.0.1:4602) : Tavily + LLM sur la même base ────────
const server = createServer((req, res) => {
  (async () => {
    const auth = req.headers.authorization ?? "";
    const good = auth === `Bearer ${MOCK_SECRET}`;
    const send = (status: number, json: unknown) => {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(json));
    };
    if (req.url === "/models") {
      if (!good) return send(401, { error: { message: "Invalid API key" } });
      return send(200, { data: [{ id: "web-mini", display_name: "Web Mini" }] });
    }
    if (req.url === "/search" && req.method === "POST") {
      if (!good) return send(401, { error: { message: "Invalid API key" } });
      return send(200, {
        results: [
          {
            title: "Hermes Web",
            url: "https://example.com/hermes",
            content: "Hermes Web est une interface de chat.",
          },
          {
            title: "Docs",
            url: "https://example.com/docs",
            content: "La documentation.",
          },
        ],
      });
    }
    if (req.url === "/chat/completions" && req.method === "POST") {
      if (!good) return send(401, { error: { message: "Invalid API key" } });
      const body = JSON.parse((await readBody(req)) || "{}") as any;
      const system = String(body.messages?.[0]?.content ?? "");
      const withWeb = system.includes("[Résultats de recherche web");
      const content = withWeb
        ? "Selon [1], Hermes Web est une interface de chat."
        : "Réponse sans contexte web.";
      res.writeHead(200, { "Content-Type": "text/event-stream" });
      res.write(
        `data: ${JSON.stringify({
          model: "web-mini",
          choices: [{ delta: { content } }],
        })}\n\n`,
      );
      res.write(
        `data: ${JSON.stringify({
          model: "web-mini",
          choices: [{ delta: {} }],
          usage: { prompt_tokens: 30, completion_tokens: 12 },
        })}\n\n`,
      );
      res.write("data: [DONE]\n\n");
      res.end();
      return;
    }
    send(404, { error: { message: "not found" } });
  })().catch(() => {
    if (!res.writableEnded) res.end();
  });
});
server.listen(MOCK_PORT, "127.0.0.1");

async function main() {
  const ctx: Contexte = {
    socket,
    createdConversationIds,
    createdProviderIds,
    convId: undefined,
  };
  log("— F-09/F-12 : recherche web + citations —");

  // Nettoyage préalable
  await nettoyerFournisseursExistants(ctx);

  // 1. Fournisseur LLM (pool) + fournisseur Tavily (surcharge d'adresse locale)
  await installerFournisseurs(ctx);

  // 2. Tour AVEC recherche web
  await scenarioTourAvecRecherche(ctx);

  // 3. Persistance à la réouverture
  await verifierSourcesReouverture(ctx);

  // 4. Toggle éteint : aucune recherche, aucune source
  await scenarioToggleEteint(ctx);

  // 5. Sans clé Tavily : erreur honnête, tour quand même
  await scenarioSansCleTavily(ctx);

  await finish();
}

type Contexte = {
  socket: Socket;
  createdConversationIds: string[];
  createdProviderIds: string[];
  convId: string | undefined;
};

async function nettoyerFournisseursExistants(ctx: Contexte): Promise<void> {
  const list0 = await emit(ctx.socket, "providers:list");
  for (const p of list0.providers ?? []) {
    if (p.baseUrl === `http://127.0.0.1:${MOCK_PORT}` || p.name === "Tavily") {
      await emit(ctx.socket, "providers:remove", { id: p.id });
    }
  }
}

async function installerFournisseurs(ctx: Contexte): Promise<void> {
  const llm = await emit(ctx.socket, "providers:add", { name: `http://127.0.0.1:${MOCK_PORT}`, kind: "llm" });
  check("providers:add LLM mock", !!llm.provider, llm.error);
  if (llm.provider) ctx.createdProviderIds.push(llm.provider.id);
  await emit(ctx.socket, "providers:add-key", { providerId: llm.provider?.id, label: "QA web LLM", secret: MOCK_SECRET });

  const tavily = await emit(ctx.socket, "providers:add", {
    name: "Tavily",
    kind: "service",
    baseUrl: `http://127.0.0.1:${MOCK_PORT}`,
  });
  check(
    "providers:add Tavily avec adresse explicite (surcharge)",
    tavily.provider?.baseUrl === `http://127.0.0.1:${MOCK_PORT}`,
    `${tavily.provider?.name} · ${tavily.provider?.baseUrl} (${tavily.error ?? ""})`,
  );
  if (tavily.provider) ctx.createdProviderIds.push(tavily.provider.id);
  const tkey = await emit(ctx.socket, "providers:add-key", {
    providerId: tavily.provider?.id,
    label: "QA web",
    secret: MOCK_SECRET,
  });
  check("add-key Tavily", !!tkey.key?.id);
}

async function scenarioTourAvecRecherche(ctx: Contexte): Promise<void> {
  const conv = await emit(ctx.socket, "conversations:create", {});
  ctx.convId = conv.conversation?.id;
  if (ctx.convId) ctx.createdConversationIds.push(ctx.convId);

  const toolEvents: any[] = [];
  const onTool = (p: any) => {
    if (p.conversationId === ctx.convId) toolEvents.push(p.event);
  };
  ctx.socket.on("stream:tool", onTool);
  const doneP = waitEvent(ctx.socket, "stream:done", 20000);
  await emit(ctx.socket, "chat:send", {
    conversationId: ctx.convId,
    content: "Que disent les sources sur Hermes Web ?",
    modelId: "web-mini",
    webSearch: true,
  });
  try {
    const done = await doneP;
    const web = (done.message?.toolEvents ?? []).filter((e: any) => e.name === "Recherche web");
    // 24/11 ((94), « spinner sans orphelin ») : un done FERME la carte
    // « running » du même outil EN PLACE. Le fil persiste donc UNE entrée,
    // close ; le flux live, lui, a bien montré running PUIS done.
    const live = toolEvents.filter((e: any) => e.name === "Recherche web");
    check(
      "recherche web : running puis done sur le flux, carte fermée en place",
      live.length >= 2 && live[0].status === "running" && live[live.length - 1].status === "done" && web.length === 1 && web[0].status === "done",
      `flux : ${live.map((e: any) => e.status).join(" → ")} | persisté : ${web.map((e: any) => `${e.status}(${e.detail})`).join(" → ")}`,
    );
    check(
      "sources persistées sur le message",
      done.message?.sources?.length === 2 &&
        done.message.sources[0].n === 1 &&
        done.message.sources[0].url === "https://example.com/hermes",
      JSON.stringify(done.message?.sources?.map((s: any) => s.title)),
    );
    check(
      "réponse citant [1] — preuve de l'injection dans le contexte",
      done.message?.content === "Selon [1], Hermes Web est une interface de chat.",
      JSON.stringify(done.message?.content),
    );
    check("tour via le pool", done.message?.model === "web-mini · 127.0.0.1", String(done.message?.model));
  } catch (e) {
    check("tour avec recherche web", false, String(e));
  }
  ctx.socket.off("stream:tool", onTool);
}

async function verifierSourcesReouverture(ctx: Contexte): Promise<void> {
  const opened = await emit(ctx.socket, "conversations:open", { id: ctx.convId });
  const persisted = (opened.conversation?.messages ?? opened.messages ?? []).find(
    (m: any) => m.role === "assistant" && m.sources?.length,
  );
  check("sources persistées (réouverture du fil)", !!persisted, JSON.stringify(persisted?.sources?.map((s: any) => s.n)));
}

async function scenarioToggleEteint(ctx: Contexte): Promise<void> {
  const done2P = waitEvent(ctx.socket, "stream:done", 20000);
  await emit(ctx.socket, "chat:send", {
    conversationId: ctx.convId,
    content: "Autre question sans le web",
    modelId: "web-mini",
    webSearch: false,
  });
  try {
    const done2 = await done2P;
    const web2 = (done2.message?.toolEvents ?? []).filter((e: any) => e.name === "Recherche web");
    check("toggle éteint : aucun événement recherche", web2.length === 0);
    check("toggle éteint : aucune source", !done2.message?.sources);
    check(
      "réponse sans contexte web",
      done2.message?.content === "Réponse sans contexte web.",
      JSON.stringify(done2.message?.content),
    );
  } catch (e) {
    check("toggle éteint", false, String(e));
  }
}

async function scenarioSansCleTavily(ctx: Contexte): Promise<void> {
  const keys = await emit(ctx.socket, "providers:list");
  const tavilyView = (keys.providers ?? []).find((p: any) => p.name === "Tavily");
  for (const k of tavilyView?.keys ?? []) {
    await emit(ctx.socket, "providers:remove-key", { keyId: k.id });
  }
  const done3P = waitEvent(ctx.socket, "stream:done", 20000);
  await emit(ctx.socket, "chat:send", {
    conversationId: ctx.convId,
    content: "Encore une question, le web est allumé mais la clé est partie",
    modelId: "web-mini",
    webSearch: true,
  });
  try {
    const done3 = await done3P;
    const web3 = (done3.message?.toolEvents ?? []).filter((e: any) => e.name === "Recherche web");
    check(
      "sans clé : événement outil en erreur, message clair",
      web3.length >= 1 && web3[web3.length - 1].status === "error",
      web3.map((e: any) => `${e.status}(${e.detail})`).join(" → "),
    );
    check("sans clé : le tour n'échoue pas", !!done3.message?.content, JSON.stringify(done3.message?.content));
    check("sans clé : aucune source", !done3.message?.sources);
  } catch (e) {
    check("sans clé Tavily", false, String(e));
  }
}

async function finish() {
  if (finish.called) return;
  finish.called = true;
  for (const id of createdConversationIds) await emit(socket, "conversations:delete", { id });
  for (const id of createdProviderIds) await emit(socket, "providers:remove", { id });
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