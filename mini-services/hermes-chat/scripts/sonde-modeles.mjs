// Sonde lecture seule : fournisseurs en base + liste de modèles servie au picker.
import { io } from "socket.io-client";

const ORIGIN = process.env.SONDE_ORIGIN ?? "http://127.0.0.1:3003";
const TOKEN = process.env.SONDE_TOKEN ?? "";

const socket = io(ORIGIN, {
  path: "/socket.io/",
  transports: ["websocket"],
  auth: { token: TOKEN },
  extraHeaders: { "x-hermes-service-token": TOKEN, Origin: "http://127.0.0.1:3000" },
});

const ask = (event, ...args) =>
  new Promise((resolve) => {
    const timer = setTimeout(() => resolve({ timeout: true }), 20000);
    socket.emit(event, ...args, (res) => {
      clearTimeout(timer);
      resolve(res);
    });
  });

socket.on("connect_error", (e) => {
  console.log("connect_error:", e?.message);
});

socket.on("connect", async () => {
  const prov = await ask("providers:list");
  const cat = await ask("providers:catalog");
  const models = await ask("models:list");
  const groups = {};
  for (const m of models?.models ?? []) {
    const k = m.provider ?? "?";
    groups[k] = (groups[k] ?? 0) + 1;
  }
  console.log(
    JSON.stringify(
      {
        providers: (prov?.providers ?? []).map((p) => ({
          name: p.name,
          kind: p.kind,
          baseUrl: p.baseUrl,
          keys: (p.keys ?? []).map((k) => `${k.label}:${k.status}`),
          keyless: p.keyless,
          origin: p.origin,
          modelCount: p.modelCount,
          engineId: p.engineId,
          engineVar: p.engineVar,
        })),
        catalogNames: (cat?.catalog ?? []).map((c) => c.name),
        modelsSource: models?.source,
        modelsDefault: models?.defaultModel,
        modelCount: (models?.models ?? []).length,
        byProvider: groups,
        sampleUnconfigured: (models?.models ?? [])
          .filter((m) => /openrouter/i.test(`${m.provider} ${m.id}`))
          .slice(0, 5),
      },
      null,
      2,
    ),
  );
  socket.close();
  process.exit(0);
});
