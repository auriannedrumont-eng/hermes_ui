// Tests des deux coutures du 05/12 : l'inventaire du moteur (engine-providers)
// et la fusion affichée dans Réglages (providers-wire). Aucun réseau : les
// structures sont fournies à la main, les fonctions testées sont pures.
import { describe, expect, it } from "vitest";
import {
  engineErrorText,
  effectiveBaseUrl,
  matchEngineProvider,
  resolveEngineRow,
  type EngineSnapshot,
} from "../engine-providers";
import {
  engineEndpointId,
  engineKeyId,
  engineProviderId,
  isEngineId,
  parseEngineId,
  providersWire,
} from "../providers-wire";
import type { ProviderRow } from "../store";

function snap(partial: Partial<EngineSnapshot> = {}): EngineSnapshot {
  return {
    ok: true,
    providers: [],
    endpoints: [],
    env: [],
    ...partial,
  };
}

function row(partial: Partial<ProviderRow>): ProviderRow {
  return {
    id: "p1",
    name: "OpenCode Go",
    kind: "llm",
    base_url: null,
    strategy: "fill_first",
    position: 0,
    engine_id: null,
    engine_var: null,
    created_at: "2026-12-05T00:00:00Z",
    updated_at: "2026-12-05T00:00:00Z",
    ...partial,
  } as ProviderRow;
}

describe("matchEngineProvider", () => {
  const s = snap({
    providers: [
      { slug: "opencode-go", label: "OpenCode Go", envVar: "OPENCODE_GO_API_KEY", setVar: null, hasKey: true, preview: "«redacted»", modelCount: 37 },
      { slug: "zai", label: "Z.AI (GLM)", envVar: "GLM_API_KEY", setVar: null, hasKey: false, preview: "", modelCount: 15 },
    ],
    endpoints: [
      { id: "hermes-web-groq", name: "Groq", baseUrl: "https://api.groq.com/openai/v1", model: "m", models: ["m"], hasKey: true, keyPreview: "", isCurrent: false },
    ],
  });

  it("reconnaît le libellé exact, accents et ponctuation ignorés", () => {
    expect(matchEngineProvider(s, "OpenCode Go")?.slug).toBe("opencode-go");
    expect(matchEngineProvider(s, "z.ai (GLM)")?.slug).toBe("zai");
  });

  it("reconnaît le slug", () => {
    expect(matchEngineProvider(s, "opencode-go")?.slug).toBe("opencode-go");
  });

  it("accepte un préfixe assez long (« openai » → « openai-api » absent ici : null)", () => {
    // Aucun fournisseur ne commence par « openai » dans cet échantillon.
    expect(matchEngineProvider(s, "openai")).toBeNull();
  });

  it("reconnaît un point d'accès déjà enregistré par son adresse", () => {
    const found = matchEngineProvider(s, "Groq (maison)", "https://api.groq.com/openai/v1/");
    expect(found?.slug).toBe("hermes-web-groq");
  });

  it("inconnu → null (le fournisseur deviendra un point d'accès)", () => {
    expect(matchEngineProvider(s, "Mistral")).toBeNull();
    expect(matchEngineProvider(s, "")).toBeNull();
  });
});

describe("resolveEngineRow — le lien déclaré l'emporte sur le préfixe", () => {
  const s = snap({
    providers: [
      { slug: "opencode-go", label: "OpenCode Go", envVar: "OPENCODE_GO_API_KEY", setVar: null, hasKey: false, preview: "", modelCount: 37 },
      { slug: "opencode-zen", label: "OpenCode Zen", envVar: "OPENCODE_ZEN_API_KEY", setVar: null, hasKey: false, preview: "", modelCount: 21 },
    ],
  });

  it("« opencode Zen » trouve zen, pas go (même préfixe de nom)", () => {
    expect(resolveEngineRow(s, "opencode Zen")?.slug).toBe("opencode-zen");
    expect(resolveEngineRow(s, "opencode Go")?.slug).toBe("opencode-go");
  });

  it("un nom d'application résolu par le catalogue tranche aussi", () => {
    // « opencode » + la surface Go : le catalogue reconnaît l'entrée Go.
    expect(resolveEngineRow(s, "opencode", "https://opencode.ai/zen/go/v1")?.slug).toBe("opencode-go");
    expect(resolveEngineRow(s, "opencode", "https://opencode.ai/zen/v1")?.slug).toBe("opencode-zen");
  });

  it("un fournisseur absent du moteur reste sans ligne (→ point d'accès)", () => {
    expect(resolveEngineRow(s, "Mistral")).toBeNull();
  });
});

describe("effectiveBaseUrl", () => {
  it("adresse enregistrée d'abord, slashs finaux retirés", () => {
    expect(effectiveBaseUrl("https://x/v1/", "https://y")).toBe("https://x/v1");
    expect(effectiveBaseUrl(null, "https://y/")).toBe("https://y");
    expect(effectiveBaseUrl(null, null)).toBe("");
  });
});

describe("engineErrorText", () => {
  it("lit « detail » (FastAPI), sinon le statut", () => {
    expect(engineErrorText({ status: 400, body: { detail: "model required" } })).toBe("model required");
    expect(engineErrorText({ status: 502, body: null })).toContain("502");
  });
});

describe("identifiants synthétiques", () => {
  it("aller-retour", () => {
    expect(isEngineId(engineProviderId("openrouter"))).toBe(true);
    expect(parseEngineId(engineProviderId("openrouter"))).toEqual({ kind: "provider", value: "openrouter" });
    expect(parseEngineId(engineEndpointId("hermes-web-groq"))).toEqual({ kind: "endpoint", value: "hermes-web-groq" });
    expect(parseEngineId(engineKeyId("openrouter", "OPENROUTER_API_KEY"))).toEqual({
      kind: "key",
      value: "openrouter:OPENROUTER_API_KEY",
    });
    expect(parseEngineId("3f1a-uuid")).toBeNull();
  });
});

describe("providersWire — une seule liste, deux origines", () => {
  it("ajoute les fournisseurs du moteur que l'écran ignore", () => {
    const s = snap({
      providers: [
        { slug: "openrouter", label: "OpenRouter", envVar: "OPENROUTER_API_KEY", setVar: null, hasKey: true, preview: "«redacted:sk-o...c31d»", modelCount: 46 },
        { slug: "deepseek", label: "DeepSeek", envVar: "DEEPSEEK_API_KEY", setVar: null, hasKey: false, preview: "", modelCount: 0 },
      ],
    });
    const out = providersWire([], () => [], s);
    expect(out).toHaveLength(1); // DeepSeek sans clé : rien à montrer
    expect(out[0]).toMatchObject({
      id: "engine:provider:openrouter",
      name: "OpenRouter",
      origin: "engine",
      modelCount: 46,
      keys: [{ status: "ok", label: "Fournie au moteur" }],
    });
  });

  it("ne duplique pas un fournisseur déjà tenu par l'application", () => {
    const s = snap({
      providers: [
        { slug: "opencode-go", label: "OpenCode Go", envVar: "OPENCODE_GO_API_KEY", setVar: null, hasKey: true, preview: "x", modelCount: 37 },
      ],
    });
    const out = providersWire([row({ name: "opencode Go" })], () => [], s);
    expect(out).toHaveLength(1);
    expect(out[0].origin).toBe("app");
    expect(out[0].modelCount).toBe(37);
  });

  it("une ligne « opencode » (surface Go par son adresse) ne double pas « OpenCode Go »", () => {
    // Cas réel du 05/12 : la ligne ajoutée s'appelle « opencode » et porte
    // l'adresse /zen/go/v1 ; le moteur la nomme « OpenCode Go ».
    const s = snap({
      providers: [
        { slug: "opencode-go", label: "OpenCode Go", envVar: "OPENCODE_GO_API_KEY", setVar: null, hasKey: true, preview: "x", modelCount: 49 },
      ],
    });
    const out = providersWire(
      [row({ name: "opencode", base_url: "https://opencode.ai/zen/go/v1" })],
      () => [],
      s,
    );
    expect(out).toHaveLength(1);
    expect(out[0].name).toBe("opencode");
  });

  it("un point d'accès inconnu de la base apparaît, sans test possible", () => {
    const s = snap({
      endpoints: [
        { id: "hermes-web-groq", name: "Groq", baseUrl: "https://api.groq.com/openai/v1", model: "m", models: ["a", "b"], hasKey: true, keyPreview: "sk-…", isCurrent: false },
      ],
    });
    const out = providersWire([], () => [], s);
    expect(out[0]).toMatchObject({
      id: "engine:endpoint:hermes-web-groq",
      origin: "engine",
      baseUrl: "https://api.groq.com/openai/v1",
      modelCount: 2,
    });
  });

  it("moteur jamais lu : seule la base de l'application répond (mode local)", () => {
    const out = providersWire([row({})], () => [], null);
    expect(out).toHaveLength(1);
    expect(out[0].origin).toBe("app");
    expect(out[0].modelCount).toBe(0);
  });
});
