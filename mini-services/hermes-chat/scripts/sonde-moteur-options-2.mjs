// Compare /api/model/options avec et sans include_unconfigured (tickets neufs).
import { mintNativeHttpTicket } from "../gateway-http-ticket.ts";

const HOME = process.env.HERMES_HOME ?? "F:/hermes_web/data";
const ORIGIN = "http://127.0.0.1:9140";

async function options(query) {
  const g = await mintNativeHttpTicket(HOME);
  const res = await fetch(`${ORIGIN}/api/model/options${query}`, {
    headers: g ? { "x-hermes-gateway-ticket": g.ticket } : {},
  });
  if (!res.ok) return { status: res.status };
  return { status: res.status, body: await res.json() };
}

for (const q of ["", "?include_unconfigured=1"]) {
  const r = await options(q);
  const providers = r.body?.providers ?? [];
  console.log(`\n=== ${q || "(défaut)"} -> HTTP ${r.status}, ${providers.length} fournisseurs`);
  for (const p of providers) {
    console.log(
      `  ${p.slug}: authenticated=${JSON.stringify(p.authenticated)} user_defined=${JSON.stringify(p.is_user_defined)} source=${JSON.stringify(p.source)} models=${(p.models ?? []).length} limit=${JSON.stringify(p.limit)}`,
    );
  }
  console.log("  model/providers actuels:", r.body?.model, r.body?.provider);
}
