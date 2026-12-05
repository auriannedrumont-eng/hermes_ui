// Sonde de l'API fournisseurs du moteur (lecture seule) : réponses brutes utiles.
import { mintNativeHttpTicket } from "../gateway-http-ticket.ts";

const HOME = process.env.HERMES_HOME ?? "F:/hermes_web/data";
const ORIGIN = process.env.ENGINE_ORIGIN ?? "http://127.0.0.1:9140";

async function get(path) {
  const g = await mintNativeHttpTicket(HOME);
  const res = await fetch(`${ORIGIN}${path}`, {
    headers: {
      ...(g ? { "x-hermes-gateway-ticket": g.ticket } : {}),
      ...(process.env.HERMES_GATEWAY_TOKEN
        ? { Authorization: `Bearer ${process.env.HERMES_GATEWAY_TOKEN}` }
        : {}),
    },
  });
  const text = await res.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = text.slice(0, 400);
  }
  return { status: res.status, body };
}

const endpoints = await get("/api/providers/custom-endpoints");
console.log("GET /api/providers/custom-endpoints ->", endpoints.status);
console.log(JSON.stringify(endpoints.body, null, 2).slice(0, 3000));

const env = await get("/api/env");
console.log("\nGET /api/env ->", env.status);
if (env.body && typeof env.body === "object") {
  const rows = Object.entries(env.body).filter(([, v]) => v && (v.is_set || v.provider));
  console.log(
    JSON.stringify(
      rows
        .filter(([, v]) => v.is_set)
        .map(([k, v]) => ({ key: k, is_set: v.is_set, provider: v.provider, preview: v.redacted_value })),
      null,
      2,
    ).slice(0, 2500),
  );
  const openrouter = Object.entries(env.body)
    .filter(([k]) => /OPENROUTER/i.test(k))
    .map(([k, v]) => ({ key: k, is_set: v.is_set, provider: v.provider, category: v.category }));
  console.log("\nOpenRouter (catalogue) :", JSON.stringify(openrouter, null, 2).slice(0, 1200));
} else {
  console.log(String(env.body).slice(0, 600));
}
