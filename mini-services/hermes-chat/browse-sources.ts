// Browsing agent (§7.8) — des trames d'outils aux « pages consultées » :
// le moteur publie tool.start/tool.complete (nom, args, result) ; ce module
// en tire des pages RÉELLES, sans jamais deviner un titre ni une adresse.
//   - web_search  : résultat JSON du moteur { data: { web: [{title,url,description}] } } ;
//   - web_extract : l'URL demandée (args.url / args.urls) ;
//   - browser_*   : l'URL des arguments, ou celle qu'un helper d'ouverture
//                   connu du code (new_tab, goto_url, Page.navigate) ouvre.
// Une URL construite dynamiquement n'est PAS extraite : une page dont on ne
// lit pas l'adresse n'est pas une page consultée (aucune invention).
import type { WebSource } from "./types";
import type { BrowseHit } from "./shared/chat-protocol";

/** Plafond des pages gardées pour un message (le chip et la rangée tiennent). */
export const PAGES_MAX = 12;
const SNIPPET_MAX = 240;
const TITRE_MAX = 200;

type Args = Record<string, unknown> | undefined;

/** URL http(s) valide et absolue, sinon null. */
function urlSure(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  if (!/^https?:\/\//i.test(t)) return null;
  try {
    new URL(t);
    return t;
  } catch {
    return null;
  }
}

/** Titre/extrait utilisable (chaîne non vide, espaces compactés, bornée). */
function texteSur(v: unknown, max = TITRE_MAX): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim().replace(/\s+/g, " ");
  return t ? t.slice(0, max) : null;
}

/** Hôte lisible d'une URL (repli de titre — l'hôte est un fait, pas une invention). */
function hoteDe(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** web_search : le JSON du moteur, tolérant — jamais d'exception. */
function pagesRecherche(tool: string, result: unknown): BrowseHit[] {
  if (typeof result !== "string") return [];
  let data: unknown;
  try {
    data = JSON.parse(result);
  } catch {
    return [];
  }
  const racine = (data ?? {}) as { data?: { web?: unknown }; results?: unknown };
  const liste = Array.isArray(racine.data?.web)
    ? racine.data.web
    : Array.isArray(racine.results)
      ? racine.results
      : [];
  const hits: BrowseHit[] = [];
  for (const r of liste as { title?: unknown; url?: unknown; description?: unknown; snippet?: unknown }[]) {
    const url = urlSure(r?.url);
    if (!url) continue;
    hits.push({
      tool,
      url,
      title: texteSur(r?.title) ?? undefined,
      snippet: texteSur(r?.description ?? r?.snippet, SNIPPET_MAX) ?? undefined,
    });
  }
  return hits;
}

/** URLs des arguments (web_extract, browser_*) — helpers d'ouverture seulement. */
function pagesDesArgs(tool: string, args: Args): BrowseHit[] {
  const bruts: unknown[] = [args?.url, args?.href];
  if (Array.isArray(args?.urls)) bruts.push(...(args.urls as unknown[]));
  const params = args?.params as Record<string, unknown> | undefined;
  bruts.push(params?.url);
  if (typeof args?.code === "string") {
    for (const m of args.code.matchAll(
      /\b(?:new_tab|goto_url|goto|navigate|open)\s*\(\s*["'](https?:\/\/[^"'\s]+)["']/g
    )) {
      bruts.push(m[1]);
    }
  }
  const hits: BrowseHit[] = [];
  for (const b of bruts) {
    const url = urlSure(b);
    if (url) hits.push({ tool, url });
  }
  return hits;
}

/** Pages produites par UNE trame d'outil terminée (aucune si rien de sûr). */
export function extrairePagesOutils(name: string, args: unknown, result: unknown): BrowseHit[] {
  const tool = String(name || "outil");
  if (/^web_search/.test(tool)) return pagesRecherche(tool, result);
  if (/^(web_extract|web_fetch|browser_|browse_)/.test(tool)) return pagesDesArgs(tool, args as Args);
  return [];
}

/** Sources du message : dédoublonnage par URL, ordre de visite, plafond. */
export function sourcesDuTour(hits: BrowseHit[]): WebSource[] {
  const vus = new Set<string>();
  const sources: WebSource[] = [];
  for (const hit of hits) {
    const url = urlSure(hit.url);
    if (!url || vus.has(url)) continue;
    vus.add(url);
    sources.push({
      n: sources.length + 1,
      title: texteSur(hit.title) ?? hoteDe(url),
      url,
      snippet: texteSur(hit.snippet, SNIPPET_MAX) ?? "",
    });
    if (sources.length >= PAGES_MAX) break;
  }
  return sources;
}
