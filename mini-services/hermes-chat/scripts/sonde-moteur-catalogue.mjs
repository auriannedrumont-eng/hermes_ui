// Catalogue fournisseurs du moteur : var d'env -> fournisseur (slug, libellé, clé principale).
import { mintNativeHttpTicket } from "../gateway-http-ticket.ts";

const HOME = process.env.HERMES_HOME ?? "F:/hermes_web/data";
const ORIGIN = "http://127.0.0.1:9140";
const g = await mintNativeHttpTicket(HOME);
const res = await fetch(`${ORIGIN}/api/env`, {
  headers: g ? { "x-hermes-gateway-ticket": g.ticket } : {},
});
const body = await res.json();
const rows = [];
for (const [name, v] of Object.entries(body)) {
  if (!v || typeof v !== "object") continue;
  if (v.category !== "provider" || v.channel_managed) continue;
  rows.push({
    env: name,
    provider: v.provider,
    label: v.provider_label,
    primary: v.provider_primary,
    is_set: v.is_set,
    custom: v.custom,
  });
}
rows.sort((a, b) => `${a.provider}${a.env}`.localeCompare(`${b.provider}${b.env}`));
console.log(rows.length, "variables fournisseur");
console.log(JSON.stringify(rows, null, 1));
