// Traduction à l'AFFICHAGE des textes français que le SERVICE renvoie pour les
// fournisseurs (dette 1 du bilan du chantier 7) : taglines et libellés du
// catalogue, libellé d'état d'une clé, libellé d'une clé fournie au moteur.
// SOURCE (lecture seule, jamais modifiée) :
//   • mini-services/hermes-chat/providers.ts — KNOWN_PROVIDERS (label, tagline)
//     et tous les `statusLabel` du test de clé ;
//   • mini-services/hermes-chat/providers-wire.ts — la clé déjà dans le .env
//     du moteur (`label`, `masked`, `statusLabel`).
// Table FERMÉE : correspondance exacte d'abord, puis les formes paramétrées
// (« N modèles », « N modèles (Coding Plan) — compte actif », « N modèles —
// compte actif », « réponse inattendue (code|HTTP …) » et le préfixe
// « clé valide — … »). Tout texte inconnu revient TEL QUEL : on n'invente
// jamais une traduction. L'interface est en anglais ; ces chaînes ne sont
// traduites qu'à l'AFFICHAGE — le service et les données stockées (colonne
// status_label en SQLite) gardent le français, que les tests du service
// vérifient.

/** Correspondances exactes : texte du service (FR) → affichage (EN). */
const TABLE: Record<string, string> = {
  // ── Taglines du catalogue (KNOWN_PROVIDERS[].tagline) ─────────────────────
  "clés créées dans la section « Coding Plan » du tableau de bord z.ai":
    "Keys created in the “Coding Plan” section of the z.ai dashboard",
  "modèles GLM — clés de la section « API Keys », solde rechargeable":
    "GLM models — keys from the “API Keys” section, prepaid balance",
  "l'abonnement OpenCode Go, surface /zen/go/v1": "The OpenCode Go subscription, /zen/go/v1 surface",
  "OpenCode Zen, surface /zen/v1": "OpenCode Zen, /zen/v1 surface",
  "des dizaines de modèles sous un seul compte (Console opencode)":
    "Dozens of models under a single account (opencode Console)",
  "des centaines de modèles sous un même compte": "Hundreds of models under one account",
  "modèles Claude": "Claude models",
  "modèles Mistral": "Mistral models",
  "modèles GPT": "GPT models",
  "modèles DeepSeek": "DeepSeek models",
  "inférence très rapide": "Very fast inference",
  "sur votre machine — aucune clé nécessaire": "On your machine — no key needed",
  "recherche web": "Web search",
  "images et vidéo": "Images and video",
  "vidéo et recherche sur X": "Video and search on X",

  // ── Libellés du catalogue (KNOWN_PROVIDERS[].label) ───────────────────────
  "z.ai — GLM Coding Plan (abonnement)": "z.ai — GLM Coding Plan (subscription)",
  "z.ai — API standard (paiement au jeton)": "z.ai — Standard API (pay per token)",
  "opencode Go — abonnement (zen/go)": "opencode Go — subscription (zen/go)",
  "opencode Zen — recharge à l'usage": "opencode Zen — pay-as-you-go top-up",
  "opencode — dizaines de modèles sous une seule clé":
    "opencode — dozens of models under a single key",
  "OpenRouter — des centaines de modèles": "OpenRouter — hundreds of models",
  "Anthropic — modèles Claude": "Anthropic — Claude models",
  "Mistral — modèles Mistral": "Mistral — Mistral models",
  "OpenAI — modèles GPT": "OpenAI — GPT models",
  "DeepSeek — modèles DeepSeek": "DeepSeek — DeepSeek models",
  "Groq — réponses très rapides": "Groq — very fast responses",
  "Ollama — sur votre machine, sans clé": "Ollama — on your machine, no key",
  "Tavily — recherche web": "Tavily — web search",
  "Exa — recherche web": "Exa — web search",
  "FAL.ai — images et vidéo": "FAL.ai — images and video",
  "xAI — vidéo et recherche sur X": "xAI — video and search on X",

  // ── Libellés d'état d'une clé (statusLabel du test de clé) ────────────────
  // Verdict « ok »
  connecté: "connected",
  // Verdict « exhausted » : solde, quota gratuit, débit, limite
  "solde insuffisant (recharge requise)": "insufficient balance (top-up required)",
  "quota gratuit épuisé": "free quota exhausted",
  "trop de requêtes (réessayez)": "too many requests (try again)",
  "limite atteinte": "limit reached",
  "limite atteinte à l'usage": "usage limit reached",
  // Verdict « exhausted » précédé de « clé valide — » : le service compose ces
  // quatre-là (« clé valide — ${why.short} »), elles ne sont donc pas des
  // littéraux de providers.ts ; le préfixe est aussi traduit par expression,
  // ces formes complètes restent pour la lisibilité.
  "clé valide — solde insuffisant, rechargez le compte":
    "valid key — insufficient balance, top up the account",
  "clé valide — solde insuffisant (recharge requise)":
    "valid key — insufficient balance (top-up required)",
  "clé valide — quota gratuit épuisé (abonnement requis)":
    "valid key — free quota exhausted (subscription required)",
  "clé valide — quota gratuit épuisé": "valid key — free quota exhausted",
  "clé valide — trop de requêtes (réessayez)": "valid key — too many requests (try again)",
  "clé valide — limite atteinte": "valid key — limit reached",
  // Verdict « error »
  "clé refusée": "key rejected",
  "clé refusée à l'usage": "key rejected when tested",
  "service injoignable (délai dépassé)": "service unreachable (timed out)",
  "service injoignable": "service unreachable",
  "adresse refusée : https requis (http admis sur localhost uniquement)":
    "address refused: https required (http on localhost only)",
  "adresse de base invalide": "invalid base address",
  "aucun test connu pour ce fournisseur": "no known test for this provider",

  // ── Clé déjà fournie au moteur (providers-wire.ts, cleDuMoteur) ───────────
  "clé présente dans le .env du moteur": "key present in the engine's .env",
  "Fournie au moteur": "Provided to the engine",
  "clé présente": "key present",
};

/** « N model » / « N models » : l'accord français (« 1 modèle », « 3
 *  modèles ») se rend comme en anglais (le service accorde déjà son « s »). */
const nModeles = (n: string) => (n === "1" ? "1 model" : `${n} models`);

/** Formes paramétrées du service : le compte de modèles et les nombres (code,
 *  statut HTTP) se rendent en anglais. */
function parExpression(texte: string): string | null {
  let m = /^(\d+) modèles?$/.exec(texte);
  if (m) return nModeles(m[1]);
  m = /^(\d+) modèles? \(Coding Plan\)$/.exec(texte);
  if (m) return `${nModeles(m[1])} (Coding Plan)`;
  m = /^(\d+) modèles? — compte actif$/.exec(texte);
  if (m) return `${nModeles(m[1])} — account active`;
  m = /^(\d+) modèles? \(Coding Plan\) — compte actif$/.exec(texte);
  if (m) return `${nModeles(m[1])} (Coding Plan) — account active`;
  m = /^réponse inattendue \(HTTP (\d+)\)$/.exec(texte);
  if (m) return `unexpected response (HTTP ${m[1]})`;
  m = /^réponse inattendue \(code (.+)\)$/.exec(texte);
  if (m) return `unexpected response (code ${m[1]})`;
  // « clé valide — <raison> » : la raison est traduite par la même table ; un
  // texte du fournisseur (corps d'erreur) reste tel quel après le préfixe.
  m = /^clé valide — (.+)$/.exec(texte);
  if (m) return `valid key — ${enAnglais(m[1])}`;
  return null;
}

/** Le texte du service en anglais pour l'affichage ; un texte inconnu revient
 *  tel quel (jamais de traduction inventée). */
export function enAnglais(texte: string): string {
  if (!texte) return texte;
  // `hasOwnProperty` : une étiquette saisie par l'utilisatrice (« toString »,
  // « constructor »…) ne doit pas rencontrer le prototype de la table.
  if (Object.prototype.hasOwnProperty.call(TABLE, texte)) return TABLE[texte];
  return parExpression(texte) ?? texte;
}
