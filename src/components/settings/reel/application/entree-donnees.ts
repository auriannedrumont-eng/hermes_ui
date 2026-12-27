// L'entrée « Data & Privacy » réelle (06 §1.5 et §5) : un pli, « Your data », dont la ligne
// « Generated documents » ouvre l'écran du même nom — l'inventaire réel (storage:list) dessiné par
// la liste de l'aperçu : ses deux compteurs en tête (Inventory, Recoverable by cleaning up), puis la
// recherche, le tri et le filtre par type en lignes de l'écran (clés de vue), puis la liste des
// fichiers. La ligne « Privacy settings » est un renvoi vers Hermes › Privacy, où vit le réglage du
// moteur. « Export or delete » n'a pas de porte dans les Paramètres (l'export et la suppression
// vivent dans le menu d'une conversation) : ni la ligne ni son écran ne se dessinent — l'aperçu les
// a retirés (règle du lot 6).
import type { EcranDonnee, EntreeDonnees, LigneDonnee } from "@/app/parametres-apercu/donnees-types";
import { ID, LIBELLE_TRI_DOCUMENTS, VUE, octets, optionsDeTri, plural } from "./cles-reelles";
import { DocumentsReels } from "./documents-reels";

const RESUME_DOCUMENTS =
  "Every file your conversations generated, grouped by project. Delete one file, or clean up a project's outdated versions — every deletion can be undone for 7 seconds.";
const NOTE_DOCUMENTS = "Clean up runs project by project; every deletion can be undone for 7 seconds.";
const TRIS_DOCUMENTS = ["taille", "date", "nom"];

/** Ce que l'écran lit de l'inventaire : le compte, le poids, les types, et ce que le nettoyage des
 *  versions dépassées libérerait (les versions épinglées restent). */
export type ResumeInventaire = { nb: number; octets: number; types: string[]; cleanable: number };

export function entreeDonnees(inventaire: ResumeInventaire | null): EntreeDonnees {
  const annonce = inventaire ? `${plural(inventaire.nb, "document")} · ${octets(inventaire.octets)}` : "None";
  const filtres: LigneDonnee[] = [
    { kind: "texte", nom: "Search files", cle: VUE.rechercheDocuments, valeur: "", placement: "Search files…", formulaire: true },
    { kind: "choix", nom: "Sort versions", cle: VUE.triDocuments, valeur: TRIS_DOCUMENTS[0], options: optionsDeTri(LIBELLE_TRI_DOCUMENTS, TRIS_DOCUMENTS), formulaire: true },
    {
      kind: "choix",
      nom: "File type",
      cle: VUE.typeDocuments,
      valeur: "All",
      options: ["All", ...(inventaire?.types ?? [])].map((t) => ({ valeur: t, libelle: t === "All" ? t : t.toUpperCase() })),
      formulaire: true,
    },
  ];
  const lignes: LigneDonnee[] = [
    // Les deux compteurs de la page réelle, en tête de l'écran (06 §5) ; « Recoverable by cleaning
    // up » se retire quand tout est en dernière version — il n'y a rien à récupérer.
    { kind: "valeur", nom: "Inventory", valeur: annonce },
    {
      kind: "valeur",
      nom: "Recoverable by cleaning up",
      valeur: octets(inventaire?.cleanable ?? 0),
      si: () => (inventaire?.cleanable ?? 0) > 0,
    },
    ...filtres,
  ];
  const ecran: EcranDonnee = {
    id: ID.documents,
    titre: "Generated documents",
    resume: RESUME_DOCUMENTS,
    note: NOTE_DOCUMENTS,
    groupes: [{ lignes, complement: DocumentsReels }],
  };
  return {
    id: "donnees",
    titre: "Data & Privacy",
    plat: true,
    plis: [
      {
        id: ID.vosDonnees,
        titre: "Your data",
        valeur: annonce,
        groupes: [
          {
            lignes: [
              {
                kind: "porte",
                nom: "Generated documents",
                alias: ["Storage"],
                ecran: ID.documents,
                valeur: annonce,
              },
              // Le réglage de vie privée du moteur vit dans Hermes › Privacy : la ligne y renvoie.
              { kind: "renvoi", nom: "Privacy settings", cible: "Hermes › Privacy", entree: "hermes", ancre: "pli-hermes:privacy" },
            ],
          },
        ],
      },
    ],
    ecrans: [ecran],
    ecransNonDessines: {},
  };
}
