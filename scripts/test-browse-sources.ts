// Browsing agent (§7.8) — l'extraction des « pages consultées » et le sink du
// tour gateway, sans pile ni réseau :
//   1. web_search : le JSON réel du moteur → titres + URLs, extrait borné ;
//   2. web_extract / browser_exec / browser_cdp : URLs des arguments, helpers
//      d'ouverture seulement, jamais une URL construite dynamiquement ;
//   3. aucun titre inventé (repli = hôte), dédoublonnage par URL, plafond ;
//   4. échecs (is_error) et résultats illisibles → AUCUNE page ;
//   5. TurnEventSink : seules les trames tool.complete RÉUSSIES produisent des
//      pages, le tour les reçoit par onBrowse (pastille + sources persistées).
import { TurnEventSink } from "../mini-services/hermes-chat/gateway-events";
import {
  extrairePagesOutils,
  sourcesDuTour,
  PAGES_MAX,
} from "../mini-services/hermes-chat/browse-sources";
import type { BrowseHit } from "../mini-services/hermes-chat/shared/chat-protocol";

let failures = 0;
function check(label: string, ok: boolean, extra = "") {
  console.log(`  ${ok ? "OK" : "ÉCHEC"}  ${label}${extra ? ` — ${extra}` : ""}`);
  if (!ok) failures++;
}

/** Sortie réelle de l'outil web_search du moteur (run_turn_progress : string). */
const RESULTAT_RECHERCHE = JSON.stringify({
  success: true,
  data: {
    web: [
      { title: "Documentation Bun — Serveurs", url: "https://bun.sh/docs/api/http", description: "Serveur HTTP natif avec Bun.serve.", position: 1 },
      { title: "Référence Node http", url: "https://nodejs.org/api/http.html", description: "Le module http de Node.", position: 2 },
      { title: "sans URL", description: "entrée incomplète" },
    ],
  },
});

function pagesDeRecherche() {
  console.log("[1] web_search : le JSON du moteur devient des pages");
  const hits = extrairePagesOutils("web_search", { query: "bun http" }, RESULTAT_RECHERCHE);
  check("deux pages exploitables, l'entrée sans URL écartée", hits.length === 2, `${hits.length}`);
  check("titre et URL extraits", hits[0]?.title === "Documentation Bun — Serveurs" && hits[0]?.url === "https://bun.sh/docs/api/http");
  check("extrait conservé (snippet)", (hits[0]?.snippet ?? "").includes("Bun.serve"));
  check("un résultat illisible ne produit rien", extrairePagesOutils("web_search", {}, "pas du JSON").length === 0);
  check("un échec JSON (success:false) ne produit rien", extrairePagesOutils("web_search", {}, JSON.stringify({ success: false, error: "401" })).length === 0);
}

function pagesDeNavigation() {
  console.log("[2] web_extract / browser_* : les URLs des arguments, rien de plus");
  const extrait = extrairePagesOutils("web_extract", { url: "https://example.com/a" }, "contenu");
  check("web_extract : l'URL demandée est une page", extrait.length === 1 && extrait[0].url === "https://example.com/a");
  check("web_extract : urls multiples acceptées",
    extrairePagesOutils("web_extract", { urls: ["https://a.test/1", "https://b.test/2"] }, "").length === 2);
  const ouverture = extrairePagesOutils("browser_exec", { code: 'page = new_tab("https://fr.wikipedia.org/wiki/Bun")\nprint(page.title())' }, "ok");
  check("browser_exec : l'URL d'un helper d'ouverture est retenue",
    ouverture.some((h) => h.url === "https://fr.wikipedia.org/wiki/Bun"));
  const dynamique = extrairePagesOutils("browser_exec", { code: "base = 'https://x.test/'\npage = new_tab(base + 'chemin')" }, "ok");
  check("browser_exec : une URL construite dynamiquement n'est PAS inventée", dynamique.length === 0);
  const cdp = extrairePagesOutils("browser_cdp", { method: "Page.navigate", params: { url: "https://exemple.fr/page" } }, "ok");
  check("browser_cdp : params.url retenu", cdp.length === 1 && cdp[0].url === "https://exemple.fr/page");
  check("un outil hors navigation ne produit rien (terminal, read_file)",
    extrairePagesOutils("terminal", { command: "curl https://x.test" }, "…").length === 0 &&
      extrairePagesOutils("read_file", { path: "/x" }, "…").length === 0);
}

function sourcesDuMessage() {
  console.log("[3] sources du message : hôte de repli, dédoublonnage, plafond");
  const hits: BrowseHit[] = [
    { tool: "web_search", url: "https://a.test/1", title: "Page A" },
    { tool: "browser_exec", url: "https://a.test/1" },
    { tool: "web_search", url: "https://www.b.test/2" },
  ];
  const sources = sourcesDuTour(hits);
  check("dédoublonnage par URL (3 pages → 2 sources)", sources.length === 2, `${sources.length}`);
  check("titres numérotés dans l'ordre de visite", sources[0].n === 1 && sources[0].title === "Page A" && sources[1].n === 2);
  check("titre absent → hôte de l'URL (www. retiré), jamais un titre inventé", sources[1].title === "b.test");
  const trop = Array.from({ length: PAGES_MAX + 5 }, (_, i) => ({ tool: "web_search", url: `https://p.test/${i}` }));
  check(`plafond de ${PAGES_MAX} pages tenu`, sourcesDuTour(trop).length === PAGES_MAX);
  check("URL non http(s) écartée", sourcesDuTour([{ tool: "x", url: "javascript:alert(1)" }]).length === 0);
}

function sinkDuTour() {
  console.log("[4] TurnEventSink : seules les trames réussies livrent des pages");
  const pages: BrowseHit[] = [];
  const sink = new TurnEventSink({
    onDelta: () => {},
    onReasoning: () => {},
    onStatus: () => {},
    onToolEvent: () => {},
    onBrowse: (hit) => pages.push(hit),
  });
  const trame = (type: string, payload: unknown) => sink.handle({ type, payload });
  trame("tool.start", { name: "web_search", args: { query: "bun" } });
  trame("tool.complete", { name: "web_search", args: { query: "bun" }, result: RESULTAT_RECHERCHE, is_error: false });
  check("tool.complete réussi → ses pages arrivent au tour", pages.length === 2, `${pages.length}`);
  trame("tool.start", { name: "browser_exec", args: { code: 'new_tab("https://ko.test/")' } });
  trame("tool.complete", { name: "browser_exec", args: { code: 'new_tab("https://ko.test/")' }, result: "boom", is_error: true });
  check("un outil en ÉCHEC ne produit aucune page", pages.length === 2, `${pages.length}`);
  trame("tool.complete", { name: "web_search", args: {}, result: RESULTAT_RECHERCHE, is_error: false });
  check("tool.complete sans tool.start en amont reste lu (la trame porte tout)", pages.length === 4);
}

function main() {
  pagesDeRecherche();
  pagesDeNavigation();
  sourcesDuMessage();
  sinkDuTour();
  console.log(failures === 0 ? "\nPages consultées : 0 échec" : `\nPages consultées : ${failures} échec(s)`);
  process.exit(failures === 0 ? 0 : 1);
}

main();
