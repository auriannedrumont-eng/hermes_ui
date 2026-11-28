// Formes et aides de la navigation disque de la modale d'ajout ((111),
// 28/11) — extraites de attach-disk-dialog.tsx : la modale et sa feuille de
// navigation les partagent, un nom partagé vit dans un module bas (jamais
// d'import croisé entre composants).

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
