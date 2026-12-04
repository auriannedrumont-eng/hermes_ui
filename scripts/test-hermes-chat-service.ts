// Test de bout en bout du mini-service hermes-chat (port 3003 + fichiers 3004) :
// hello, models:list, attachments:upload, service HTTP, rejet SVG, tour complet.
import { io } from "socket.io-client";

const URL = "http://localhost:3003";
const FILES_URL = "http://localhost:3004";
const socket = io(URL, { path: "/", transports: ["websocket"], timeout: 8000 });

// 1x1 pixel PNG rouge
const PNG_B64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

function ack(event: string): Promise<any> {
  return new Promise((resolve) => socket.emit(event, (res: any) => resolve(res)));
}
function emit(event: string, payload: any): Promise<any> {
  return new Promise((resolve) =>
    socket.emit(event, payload, (res: any) => resolve(res))
  );
}

/** État partagé entre scénarios, créé une fois dans main et passé par référence. */
interface ChatServiceState {
  attachment: any;
  conversationId: any;
}

/** [1]-[3] : connexion, hello et liste des modèles. */
async function scenarioHello() {
  console.log("[1] connecté :", socket.id);

  const hello = await ack("hello");
  console.log("[2] hello :", JSON.stringify(hello));

  const models = await ack("models:list");
  console.log(
    "[3] models :",
    models?.models?.map((m: any) => `${m.label} (${m.id})`).join(" · "),
    "| défaut :",
    models?.defaultModel,
    "| source :",
    models?.source
  );
}

/** [4]-[6] : pièce jointe envoyée, service HTTP et rejet SVG. */
async function scenarioPiecesJointes(state: ChatServiceState) {
  const upload = await emit("attachments:upload", {
    name: "pixel-rouge.png",
    mime: "image/png",
    dataBase64: PNG_B64,
  });
  console.log("[4] upload :", JSON.stringify(upload));
  state.attachment = upload?.attachment;

  if (state.attachment) {
    const res = await fetch(`${FILES_URL}${state.attachment.url}`);
    console.log(
      "[5] HTTP GET :",
      res.status,
      res.headers.get("content-type"),
      (await res.arrayBuffer()).byteLength,
      "octets"
    );
  }

  const svg = await emit("attachments:upload", {
    name: "x.svg",
    mime: "image/svg+xml",
    dataBase64: Buffer.from("<svg/>").toString("base64"),
  });
  console.log("[6] rejet SVG :", JSON.stringify(svg));
}

/** [7] : création de la conversation du tour. */
async function scenarioConversation(state: ChatServiceState) {
  const conv = await ack("conversations:create");
  state.conversationId = conv?.conversation?.id;
  console.log("[7] conversation :", state.conversationId);
}

/** [8] : tour complet avec la pièce jointe. */
async function scenarioTour(state: ChatServiceState) {
  const done = await new Promise<any>((resolve) => {
    socket.on("stream:done", (p: any) => resolve(p));
    socket.emit("chat:send", {
      conversationId: state.conversationId,
      content: "Réponds en une phrase : quelle est la couleur dominante de cette image ?",
      model: "hermes-4-405b",
      attachments: state.attachment ? [state.attachment] : undefined,
    });
  });

  console.log(
    "[8] tour terminé — model :",
    done?.message?.model,
    "| contenu :",
    (done?.message?.content ?? "").slice(0, 200)
  );
}

/** [9] : historique rouvert — pièces jointes persistées. */
async function scenarioHistorique(state: ChatServiceState) {
  const reopened = await emit("conversations:open", { id: state.conversationId });
  const userMsg = reopened?.messages?.find((m: any) => m.role === "user");
  console.log(
    "[9] historique — pièces jointes persistées :",
    JSON.stringify(userMsg?.attachments ?? null)
  );
}

async function main() {
  socket.on("connect", async () => {
    try {
      const state: ChatServiceState = { attachment: undefined, conversationId: undefined };

      await scenarioHello();
      await scenarioPiecesJointes(state);
      await scenarioConversation(state);
      await scenarioTour(state);
      await scenarioHistorique(state);
    } catch (err) {
      // (audit 2026-11-21) l'échec doit sortir en 1 : le try/catch avalait
      // l'exception et le finally sortait toujours en 0 — le test comptait
      // « OK » dans bun run test:e2e même en erreur.
      console.error("ÉCHEC DU TEST :", err);
      process.exitCode = 1;
    } finally {
      socket.close();
      process.exit(process.exitCode === 1 ? 1 : 0);
    }
  });

  socket.on("connect_error", (err: any) => {
    console.error("Connexion impossible :", err.message);
    process.exit(1);
  });
}

main();
