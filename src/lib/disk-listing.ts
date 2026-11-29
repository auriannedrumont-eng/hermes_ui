// Formes et aides de la navigation disque de la modale d'ajout ((111),
// 28/11) — extraites de attach-disk-dialog.tsx : la modale et sa feuille de
// navigation les partagent, un nom partagé vit dans un module bas (jamais
// d'import croisé entre composants).

// ((127), 29/11) Les TROIS appels au service (lecteurs, dossier, création)
// vivent ici aussi : la modale « Dossier de la conversation » navigue le
// disque avec le même code, sans copie.
import { FILES_PORT, serviceFetchInit, serviceUrl } from "@/lib/service";

/** Réponse de GET /disk/list?path=… (service HTTP 3004). */
export interface DiskListing {
  path: string;
  parent: string | null;
  home: string;
  dirs: { name: string; path: string }[];
}

/** Réponse de GET /disk/drives — les lecteurs du poste. */
export interface DrivesListing {
  drives: { name: string; path: string }[];
  home: string;
}

/** Vue affichée : les lecteurs (« Ce PC ») ou un dossier navigué. */
export type VueCourante =
  | { vue: "drives"; drives: DrivesListing }
  | { vue: "dossier"; listing: DiskListing };

/** Deux chemins désignent-ils le même dossier ? Windows ignore la casse et
 *  le séparateur final ; le service rend des chemins réels, la comparaison
 *  reste donc tolérante sur ces deux points seulement. */
export function memeDossier(a: string, b: string): boolean {
  const norm = (p: string) => p.replace(/\\/g, "/").replace(/\/+$/, "").toLowerCase();
  return norm(a) === norm(b);
}

/** Dernier segment d'un chemin (« C:\\Users\\moi\\conversations » → « conversations »). */
export function dernierSegment(path: string): string {
  return path.split(/[\\/]/).filter(Boolean).pop() ?? path;
}

/** Dossier proposé par défaut : `<home>/conversations`. Le séparateur suit la
 *  forme du chemin reçu (le service rend un chemin natif). */
export function dossierParDefaut(home: string, nom = "conversations"): string {
  const sep = home.includes("\\") ? "\\" : "/";
  return `${home.replace(/[\\/]+$/, "")}${sep}${nom}`;
}

// ── Appels au service (3004) — partagés par les deux modales ────────────

async function lireJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...serviceFetchInit(), ...init, cache: "no-store" });
  const json = (await res.json()) as T & { error?: string };
  if (!res.ok || json.error) {
    throw new Error(json.error ?? `Service a répondu HTTP ${res.status}`);
  }
  return json;
}

/** GET /disk/drives — les lecteurs du poste. Lève en cas d'échec. */
export function lireLecteurs(): Promise<DrivesListing> {
  return lireJson<DrivesListing>(serviceUrl("/disk/drives", FILES_PORT));
}

/** GET /disk/list?path=… — dossiers du dossier demandé ; sans chemin, le
 *  dossier personnel. Lève en cas d'échec. */
export function lireDossier(path?: string): Promise<DiskListing> {
  const url = serviceUrl(
    path ? `/disk/list?path=${encodeURIComponent(path)}` : "/disk/list",
    FILES_PORT
  );
  return lireJson<DiskListing>(url);
}

/** POST /disk/mkdir { path, name } — crée un dossier RÉEL sous `parent`.
 *  Retourne le message d'erreur du service, ou null au succès. */
export async function creerDossier(parent: string, name: string): Promise<string | null> {
  try {
    await lireJson<{ name: string; path: string }>(serviceUrl("/disk/mkdir", FILES_PORT), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: parent, name }),
    });
    return null;
  } catch (err) {
    return err instanceof Error ? err.message : "Service injoignable";
  }
}
