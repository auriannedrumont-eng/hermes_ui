// Les documents générés de CETTE installation — lus le 23/12/2026 dans la base de l'interface
// (db/hermes-chat.sqlite : artifacts, conversations, projects) — et ce que l'entrée Data & Privacy
// en déduit : l'inventaire de la ligne du pli, la liste par projet, la suppression à l'unité et le
// nettoyage des versions dépassées. La vraie page est storage-section.tsx : un groupe par projet
// (le hors-projet s'appelle « No project »), une corbeille par version, l'annulation de 7 secondes.
import { etatEcran } from "./donnees-ajouts";
import type { EtatLecture } from "./donnees-types";

export type DocumentGenere = {
  nom: string;
  kind: string;
  version: number;
  octets: number;
  /** La date de la base, lue comme la page réelle la lit (Date locale). */
  date: string;
  /** La conversation d'où vient le fichier (conversations.title). */
  conversation: string;
};
export type GroupeDocuments = { projet: string | null; documents: DocumentGenere[] };

/** Les clés de vue de l'écran « Generated documents » : la recherche, le tri, le filtre par type
 *  sont des lignes de l'écran ; la liste les lit dans l'état. */
export const VUE_DOCUMENTS = {
  recherche: "donnees:documents:recherche",
  tri: "donnees:documents:tri",
  type: "donnees:documents:type",
} as const;
/** Les trois tris de la page réelle : la taille (par défaut), la date, le nom. */
export type TriDocuments = "taille" | "date" | "nom";

/** Le nom du groupe hors projet, celui de la vraie page. */
export const HORS_PROJET = "No project";

// Trois fichiers HTML du 29/11/2026, hors projet ; un projet, sans fichier. Rien d'autre : la base
// n'a que cela. Les versions d'un même document se reconnaissent à leur nom (comme la vraie page :
// clé = conversation + nom).
export const DOCUMENTS_GENERES: GroupeDocuments[] = [
  {
    projet: null,
    documents: [
      { nom: "invaders-neon.html", kind: "html", version: 1, octets: 20730, date: "2026-11-29T22:08", conversation: "cree un petit jeu" },
      {
        nom: "compteur-clics.html",
        kind: "html",
        version: 1,
        octets: 1402,
        date: "2026-11-29T21:51",
        conversation: "crée-moi une petite page html avec un bouton qui…",
      },
      { nom: "2048-neon.html", kind: "html", version: 1, octets: 17548, date: "2026-11-29T21:19", conversation: "crée-moi un petit jeu en html" },
    ],
  },
  { projet: "__ANTOINE BOUGANNE - Tiktok Organique", documents: [] },
];

/** Sans document à montrer : premier démarrage, ou l'état « vide » de l'aperçu. */
export const sansDocuments = (etat: EtatLecture) => {
  const ecran = etatEcran(etat);
  return ecran === "vide" || ecran === "premier-demarrage";
};

export const cleSuppression = (d: DocumentGenere) => `donnees:documents:supprime:${d.nom}:v${d.version}`;
const cleVide = (g: GroupeDocuments) => `donnees:documents:vide:${g.projet ?? HORS_PROJET}`;
const supprime = (etat: EtatLecture, d: DocumentGenere) => etat.lire(cleSuppression(d)) === true;
export const nomDe = (g: { projet: string | null }) => g.projet ?? HORS_PROJET;

/** Les groupes qui se montrent : ceux qui ont encore un document, et ceux qu'un geste a vidés
 *  (la vraie page en garde l'en-tête : « No versions — this project was fully cleaned up. »).
 *  Un projet sans fichier depuis le début ne se liste pas, comme dans la vraie page. */
export const groupesVisibles = (etat: EtatLecture) =>
  DOCUMENTS_GENERES.map((g) => ({ ...g, documents: g.documents.filter((d) => !supprime(etat, d)) })).filter(
    (g) => g.documents.length > 0 || etat.lire(cleVide(g)) === true
  );
/** À poser quand un geste retire les derniers documents d'un groupe : son en-tête reste. */
export const marquerVide = (etat: { changer(cle: string, valeur: boolean): void }, g: GroupeDocuments) =>
  etat.changer(cleVide(g), true);

/** Les tailles en anglais, comme l'interface. La vraie page écrit encore « Ko »/« Mo »
 *  (formatArtifactBytes) : à corriger au report. */
export const octets = (n: number) =>
  n < 1024 ? `${n} B` : n < 1024 * 1024 ? `${(n / 1024).toFixed(1).replace(/\.0$/, "")} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`;
const somme = (documents: DocumentGenere[]) => documents.reduce((n, d) => n + d.octets, 0);
const plural = (n: number) => `${n} document${n > 1 ? "s" : ""}`;

/** Ce que dit la ligne du pli et « Inventory » : le compte et le poids de ce qui reste. */
export const inventaire = (etat: EtatLecture) => {
  if (sansDocuments(etat)) return "No documents yet";
  const groupes = groupesVisibles(etat);
  const restants = groupes.flatMap((g) => g.documents);
  return restants.length === 0 ? "No documents yet" : `${plural(restants.length)} · ${octets(somme(restants))}`;
};

/** Les versions dépassées d'un groupe : toute version qui n'est pas la dernière de son nom. */
export const depassees = (documents: DocumentGenere[]) => {
  const derniere = new Map<string, number>();
  documents.forEach((d) => derniere.set(d.nom, Math.max(derniere.get(d.nom) ?? 0, d.version)));
  return documents.filter((d) => d.version < (derniere.get(d.nom) ?? d.version));
};

/** Ce que le nettoyage peut libérer ; « 0 B » quand tout est en dernière version. */
export const recuperable = (etat: EtatLecture) =>
  octets(groupesVisibles(etat).reduce((n, g) => n + somme(depassees(g.documents)), 0));
