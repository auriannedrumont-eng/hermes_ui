// L'entrée « Data & Privacy » réelle (06 §1.5 et §5) : un pli, « Your data », dont la ligne
// « Generated documents » ouvre l'écran du même nom — l'inventaire réel (storage:list) dessiné par
// la liste de l'aperçu, avec la recherche, le tri et le filtre par type en lignes de l'écran (clés
// de vue, lot 6 pour l'aperçu). « Export or delete » n'a pas de porte dans les Paramètres (l'export
// et la suppression vivent dans le menu d'une conversation) : ni la ligne ni son écran ne se
// dessinent.
import type { EcranDonnee, EntreeDonnees, LigneDonnee } from "@/app/parametres-apercu/donnees-types";
import { ID, LIBELLE_TRI_DOCUMENTS, VUE, octets, optionsDeTri, plural } from "./cles-reelles";
import { DocumentsReels } from "./documents-reels";

const RESUME_DOCUMENTS =
  "Every file your conversations generated, grouped by project. Delete one file, or clean up a project's outdated versions — every deletion can be undone for 7 seconds.";
const NOTE_DOCUMENTS = "Clean up runs project by project; every deletion can be undone for 7 seconds.";
const TRIS_DOCUMENTS = ["taille", "date", "nom"];

export function entreeDonnees(inventaire: { nb: number; octets: number; types: string[] } | null): EntreeDonnees {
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
  const ecran: EcranDonnee = {
    id: ID.documents,
    titre: "Generated documents",
    resume: RESUME_DOCUMENTS,
    note: NOTE_DOCUMENTS,
    groupes: [{ lignes: filtres, complement: DocumentsReels }],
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
            ],
          },
        ],
      },
    ],
    ecrans: [ecran],
    ecransNonDessines: { "donnees:exporter-ou-supprimer": "Export or delete" },
  };
}
