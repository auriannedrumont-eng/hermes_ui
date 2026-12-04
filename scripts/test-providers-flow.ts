// Test E2E du chantier « Paramètres v2.2 » : fournisseurs & clés (porte-clés,
// test réel, stratégie) + extensions (import GitHub réel, vérifier, épingler,
// basculer, retirer). Les données créées sont nettoyées en fin de test.
import { io } from "socket.io-client";

const socket = io("http://localhost:3003", { transports: ["websocket"] });
let failures = 0;
const createdProviderIds: string[] = [];
const createdExtensionIds: string[] = [];
const FAKE = "«redacted:sk-…»";

// État partagé du banc : le socket et les listes d'identifiants créés sont
// créés une fois dans `main`, puis passés explicitement aux scénarios — ce sont
// les MÊMES références, donc le nettoyage voit tout ce que le test a créé.
type Banc = {
  socket: any;
  createdProviderIds: string[];
  createdExtensionIds: string[];
};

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

function emit(ctx: Banc, event: string, payload?: unknown): Promise<any> {
  return new Promise((resolve) => {
    if (payload === undefined) ctx.socket.emit(event, (res: any) => resolve(res ?? {}));
    else ctx.socket.emit(event, payload, (res: any) => resolve(res ?? {}));
  });
}

async function scenarioFournisseurs(ctx: Banc): Promise<void> {
  // ── Fournisseurs ─────────────────────────────────────────────────
  const list0 = await emit(ctx, "providers:list");
  check("providers:list", Array.isArray(list0.providers), `${list0.providers.length} fournisseur(s)`);

  const zai = await emit(ctx, "providers:add", { name: "z.ai", kind: "llm" });
  if (zai.provider) {
    ctx.createdProviderIds.push(zai.provider.id);
    check("providers:add z.ai (llm)", zai.provider.kind === "llm" && zai.provider.keyless === false);
  } else {
    check("providers:add z.ai (llm) — déjà présent ?", !zai.error, zai.error);
  }
  const dup = await emit(ctx, "providers:add", { name: "z.ai", kind: "llm" });
  check("providers:add doublon refusé", !!dup.error, dup.error);

  const tavily = await emit(ctx, "providers:add", { name: "Tavily", kind: "service" });
  if (tavily.provider) {
    ctx.createdProviderIds.push(tavily.provider.id);
    check("providers:add Tavily (service)", tavily.provider.kind === "service");
  } else {
    check("providers:add Tavily — déjà présent ?", !tavily.error, tavily.error);
  }

  const ollama = await emit(ctx, "providers:add", { name: "Ollama", kind: "llm" });
  if (ollama.provider) {
    ctx.createdProviderIds.push(ollama.provider.id);
    check("providers:add Ollama (sans clé)", ollama.provider.keyless === true);
  } else {
    check("providers:add Ollama — déjà présent ?", !ollama.error, ollama.error);
  }
}

async function scenarioFournisseursRefuses(ctx: Banc): Promise<void> {
  const unknown = await emit(ctx, "providers:add", { name: "inconnu-sans-adresse", kind: "llm" });
  check("providers:add inconnu refusé", !!unknown.error, unknown.error);

  const custom = await emit(ctx, "providers:add", {
    name: "https://api.exemple.io/v1",
    kind: "llm",
  });
  if (custom.provider) {
    ctx.createdProviderIds.push(custom.provider.id);
    check(
      "providers:add adresse personnalisée",
      // Le chemin collé est conservé (vLLM/LM Studio servent /v1) —
      // convention alignée sur le moteur depuis la v2.4 (706257f).
      custom.provider.baseUrl === "https://api.exemple.io/v1",
      `${custom.provider.name} · ${custom.provider.baseUrl}`
    );
  } else {
    check("providers:add adresse personnalisée — échec", false, custom.error);
  }
}

async function scenarioCles(ctx: Banc): Promise<{ zaiView: any; key: any }> {
  // Clé : ajout, masquage, absence du secret dans les réponses
  const list1 = await emit(ctx, "providers:list");
  const zaiView = list1.providers.find((p: any) => p.name === "z.ai");
  const key = await emit(ctx, "providers:add-key", {
    providerId: zaiView?.id,
    label: "Test E2E",
    secret: FAKE,
  });
  check("providers:add-key", !!key.key?.masked, key.key?.masked);
  check("add-key renvoie la vue masquée, pas le secret", !JSON.stringify(key).includes(FAKE));

  const short = await emit(ctx, "providers:add-key", {
    providerId: zaiView?.id,
    label: "Trop courte",
    secret: "abc",
  });
  check("providers:add-key trop courte refusée", !!short.error, short.error);
  return { zaiView, key };
}

async function scenarioSecretEtTestReel(ctx: Banc, key: any): Promise<void> {
  const list2 = await emit(ctx, "providers:list");
  check(
    "providers:list sans secret",
    !JSON.stringify(list2).includes(FAKE),
    "le secret ne circule plus après l'ajout"
  );

  // Test réel (réseau) : une fausse clé doit échouer honnêtement
  const test = await emit(ctx, "providers:test-key", { keyId: key.key?.id });
  check(
    "providers:test-key (appel réel)",
    !!test.ok && test.key?.status === "error",
    `${test.key?.status} / ${test.key?.statusLabel}`
  );
}

async function scenarioStrategie(ctx: Banc, zaiView: any): Promise<void> {
  // Stratégie
  const strat = await emit(ctx, "providers:set-strategy", {
    id: zaiView?.id,
    strategy: "round_robin",
  });
  check("providers:set-strategy round_robin", strat.provider?.strategy === "round_robin");
  const badStrat = await emit(ctx, "providers:set-strategy", {
    id: zaiView?.id,
    strategy: "nimportequoi",
  });
  check("providers:set-strategy invalide refusé", !!badStrat.error, badStrat.error);
}

async function scenarioSuppressionCle(ctx: Banc, key: any): Promise<void> {
  // Suppression de clé
  const delKey = await emit(ctx, "providers:remove-key", { keyId: key.key?.id });
  check("providers:remove-key", !!delKey.ok);
}

async function scenarioExtensionsListe(ctx: Banc): Promise<void> {
  // ── Extensions ───────────────────────────────────────────────────
  const ext0 = await emit(ctx, "extensions:list");
  check("extensions:list", Array.isArray(ext0.extensions), `${ext0.extensions.length} extension(s)`);
}

async function scenarioImportGithub(ctx: Banc): Promise<any> {
  // Import réel d'un dépôt public GitHub
  const imp = await emit(ctx, "extensions:add", {
    kind: "repo",
    source: "https://github.com/octocat/Hello-World",
  });
  if (imp.extension) {
    ctx.createdExtensionIds.push(imp.extension.id);
    check(
      "extensions:add dépôt GitHub (résolution réelle)",
      imp.extension.source === "octocat/Hello-World" && !!imp.extension.commit,
      `${imp.extension.name} @ ${imp.extension.channel} · ${imp.extension.version} · ${imp.extension.commit?.slice(0, 7)}`
    );
    check(
      "extensions:add renvoie les derniers commits",
      Array.isArray(imp.commits),
      imp.commits.length > 0
        ? imp.commits[0].message.slice(0, 50)
        : "repli protocole git (API GitHub au quota) — commits vides"
    );
  } else {
    check("extensions:add dépôt GitHub — échec", false, imp.error);
  }

  const badRepo = await emit(ctx, "extensions:add", { kind: "repo", source: "pas-une-adresse" });
  check("extensions:add adresse invalide refusée", !!badRepo.error, badRepo.error);
  return imp;
}

async function scenarioVerification(ctx: Banc, imp: any): Promise<void> {
  // Vérifier : à jour tout juste importé
  const chk = await emit(ctx, "extensions:check", { id: imp.extension?.id });
  check(
    "extensions:check (à jour)",
    !!chk.ok && chk.extension?.updateAvailable == null && !chk.changed,
    `${chk.commits?.length ?? 0} commits rapatriés`
  );
}

async function scenarioBascule(ctx: Banc, imp: any): Promise<void> {
  // Basculer : enabled ≠ applied (compteur « en attente »)
  const tog = await emit(ctx, "extensions:toggle", { id: imp.extension?.id, enabled: false });
  check("extensions:toggle off", tog.extension?.enabled === false && tog.extension?.applied === true);
  const listExt = await emit(ctx, "extensions:list");
  const pending = listExt.extensions.filter((e: any) => e.enabled !== e.applied).length;
  check("extensions:list — 1 en attente", pending === 1, `${pending} en attente`);
}

async function scenarioEpinglage(ctx: Banc, imp: any): Promise<void> {
  // Épingler : la vérification est escamotée
  const pin = await emit(ctx, "extensions:pin", { id: imp.extension?.id, pinned: true });
  check("extensions:pin", pin.extension?.pinned === true);
  const chkPinned = await emit(ctx, "extensions:check", { id: imp.extension?.id });
  check("extensions:check épingle → sautée", !!chkPinned.skipped);
  await emit(ctx, "extensions:pin", { id: imp.extension?.id, pinned: false });
}

async function scenarioMiseAJour(ctx: Banc, imp: any): Promise<void> {
  // Mettre à jour : suit la tête distante
  const upd = await emit(ctx, "extensions:update", { id: imp.extension?.id });
  check(
    "extensions:update (suit la tête)",
    !!upd.extension && upd.extension.updateAvailable == null,
    `commit ${upd.extension?.commit?.slice(0, 7)} · version ${upd.extension?.version}`
  );
}

async function scenarioMcp(ctx: Banc): Promise<void> {
  // Serveur MCP
  const mcp = await emit(ctx, "extensions:add", { kind: "mcp", source: "node serveur-math.js" });
  if (mcp.extension) {
    ctx.createdExtensionIds.push(mcp.extension.id);
    check("extensions:add serveur MCP", mcp.extension.kind === "mcp");
    const chkMcp = await emit(ctx, "extensions:check", { id: mcp.extension.id });
    check("extensions:check MCP → rien à vérifier", !!chkMcp.error, chkMcp.error);
  } else {
    check("extensions:add serveur MCP — échec", false, mcp.error);
  }
}

async function scenarioNettoyage(ctx: Banc): Promise<void> {
  // ── Nettoyage (ne touche que ce que le test a créé) ─────────────
  for (const id of ctx.createdExtensionIds) await emit(ctx, "extensions:remove", { id });
  for (const id of ctx.createdProviderIds) await emit(ctx, "providers:remove", { id });
  const finalProviders = await emit(ctx, "providers:list");
  const finalExtensions = await emit(ctx, "extensions:list");
  check(
    "nettoyage fournisseurs",
    !finalProviders.providers.some((p: any) => ctx.createdProviderIds.includes(p.id))
  );
  check(
    "nettoyage extensions",
    !finalExtensions.extensions.some((e: any) => ctx.createdExtensionIds.includes(e.id))
  );
}

async function main() {
  const ctx: Banc = { socket, createdProviderIds, createdExtensionIds };

  await scenarioFournisseurs(ctx);
  await scenarioFournisseursRefuses(ctx);
  const { zaiView, key } = await scenarioCles(ctx);
  await scenarioSecretEtTestReel(ctx, key);
  await scenarioStrategie(ctx, zaiView);
  await scenarioSuppressionCle(ctx, key);
  await scenarioExtensionsListe(ctx);
  const imp = await scenarioImportGithub(ctx);
  await scenarioVerification(ctx, imp);
  await scenarioBascule(ctx, imp);
  await scenarioEpinglage(ctx, imp);
  await scenarioMiseAJour(ctx, imp);
  await scenarioMcp(ctx);
  await scenarioNettoyage(ctx);

  console.log(
    failures === 0
      ? "\nTOUT EST OK — chantier Paramètres v2.2 (fournisseurs & extensions)"
      : `\n${failures} ÉCHEC(S)`
  );
  socket.close();
  process.exit(failures === 0 ? 0 : 1);
}

socket.on("connect", () => main().catch((err) => {
  console.error("Erreur du test :", err);
  process.exit(1);
}));
socket.on("connect_error", (err) => {
  console.error("Connexion impossible au service (port 3003) :", err.message);
  process.exit(1);
});
