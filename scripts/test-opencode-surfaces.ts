// OpenCode Go/Zen (05/12) — surfaces et en-tête d'affinité, sans réseau :
//   1. le catalogue reconnaît « opencode-go » / « opencode-zen » AVANT
//      l'entrée générique « opencode » (ordre du tableau = priorité) ;
//   2. une adresse zen/go explicite est CONSERVÉE telle quelle (base
//      complète, le chemin fait partie du contrat) ;
//   3. `x-opencode-session` part vers tout hôte opencode.ai, avec une valeur
//      opaque et STABLE dans le processus — et jamais vers un autre relais.
// Le réseau est prouvé à part (sonde manuelle : sans l'en-tête le relais
// répond 400 MissingSessionID, avec lui 200).
import {
  resolveKnownProvider,
  providerCapabilities,
  applyExplicitBase,
  knownProviderCatalog,
} from "../mini-services/hermes-chat/providers";
import { entetesOpencode, OPENCODE_SESSION_HEADER } from "../mini-services/hermes-chat/opencode";

let failures = 0;
function check(label: string, ok: boolean, extra = "") {
  console.log(`  ${ok ? "OK" : "ÉCHEC"}  ${label}${extra ? ` — ${extra}` : ""}`);
  if (!ok) failures++;
}

function catalogue() {
  console.log("[1] catalogue : Go et Zen reconnus avant « opencode »");
  const go = resolveKnownProvider("opencode-go");
  const zen = resolveKnownProvider("opencode-zen");
  const generique = resolveKnownProvider("opencode");
  const parAdresse = resolveKnownProvider("mon relais");
  const nom = (r: ReturnType<typeof resolveKnownProvider>) => (r && "known" in r ? r.known.name : null);
  const base = (r: ReturnType<typeof resolveKnownProvider>) => (r && "known" in r ? r.known.defaultBaseUrl : null);
  check("« opencode-go » → opencode Go", nom(go) === "opencode Go", String(nom(go)));
  check("la surface Go est /zen/go/v1", base(go) === "https://opencode.ai/zen/go/v1", String(base(go)));
  check("« opencode-zen » → opencode Zen", nom(zen) === "opencode Zen", String(nom(zen)));
  check("« opencode » seul reste l'entrée générique", nom(generique) === "opencode", String(nom(generique)));
  check("l'entrée générique garde la surface inference",
    base(generique) === "https://opencode.ai/inference/openai/v1", String(base(generique)));
  const caps = providerCapabilities("opencode", "https://opencode.ai/zen/go/v1");
  check("une base zen/go explicite fait basculer la capacité sur Go", caps?.name === "opencode Go", String(caps?.name));
  check("un nom libre n'est pas un fournisseur du catalogue", parAdresse === null || "custom" in parAdresse);
  const noms = knownProviderCatalog().map((p) => p.name);
  check("les deux surfaces figurent au sélecteur d'ajout",
    noms.includes("opencode Go") && noms.includes("opencode Zen"));
}

function adresse() {
  console.log("[2] une adresse zen/go explicite est conservée entière");
  const canon = "https://opencode.ai/inference/openai/v1";
  const conserve = applyExplicitBase(canon, canon, "https://opencode.ai/zen/go/v1");
  check("chemin conservé (base complète)", conserve === "https://opencode.ai/zen/go/v1", conserve);
  const origine = applyExplicitBase(canon, canon, "https://proxy.exemple");
  check("origine seule → chemin canonique repris", origine === "https://proxy.exemple/inference/openai/v1", origine);
}

function entetes() {
  console.log("[3] x-opencode-session : opencode.ai seulement, valeur stable");
  const a = entetesOpencode("opencode", "https://opencode.ai/zen/go/v1");
  const b = entetesOpencode("opencode", "https://opencode.ai/zen/go/v1");
  check("présent pour opencode.ai", typeof a[OPENCODE_SESSION_HEADER] === "string" && a[OPENCODE_SESSION_HEADER].length >= 8);
  check("stable dans le processus (même valeur)", a[OPENCODE_SESSION_HEADER] === b[OPENCODE_SESSION_HEADER]);
  check("absent pour un autre relais", Object.keys(entetesOpencode("OpenRouter", "https://openrouter.ai/api/v1")).length === 0);
  check("une portée explicite gagne (conversation)", entetesOpencode("opencode", "https://opencode.ai/zen/go/v1", "conv-42")[OPENCODE_SESSION_HEADER] === "conv-42");
  check("le nom seul suffit (adresse inconnue)", Object.keys(entetesOpencode("opencode-go", null)).length === 1);
}

catalogue();
adresse();
entetes();
console.log(failures === 0 ? "\nOpenCode Go/Zen : 0 échec" : `\nOpenCode Go/Zen : ${failures} échec(s)`);
process.exit(failures === 0 ? 0 : 1);
