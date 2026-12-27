// Les entrées « Appearance » et « General » réelles (06 §1.3 et §1.4) : toutes leurs lignes sont
// des réglages du registre client (fork.ui.*, fork.context.*, fork.sidebar.*, fork.notify.*,
// hermes.modes.showFlow/showModels) et le thème de next-themes — aucun état d'attente, chacun
// s'écrit par le bus des réglages et se relit aussitôt. Les deux entrées sont « plates » : un
// pli par sujet, un seul ouvert à la fois, la valeur de chaque pli dans son annonce.
import type { EntreeDonnees, LigneDonnee, PliDonnee } from "@/app/parametres-apercu/donnees-types";
import { K, ORIGINE } from "./cles-reelles";

const libelle = (valeur: unknown, defaut: string) => (typeof valeur === "string" && valeur ? valeur : defaut);

type LigneInterrupteur = Extract<LigneDonnee, { kind: "interrupteur" }>;

function interrupteur(nom: string, cle: string, defaut: boolean, extra: Partial<LigneInterrupteur> = {}): LigneInterrupteur {
  return { kind: "interrupteur", nom, cle, valeur: defaut, origine: defaut, ...extra };
}

/** Les raccourcis clavier réels, tels que l'ancien volet les montre (interface-section.tsx) —
 *  des valeurs lues, sans porte : les touches ne se rebindent pas ici. */
const RACCOURCIS: { nom: string; touche: string }[] = [
  { nom: "New conversation", touche: "Ctrl+Shift+O" },
  { nom: "Open the command palette", touche: "Ctrl+K" },
  { nom: "Close the open panel, else stop the response", touche: "Esc" },
];

export function entreeApparence(): EntreeDonnees {
  const plis: PliDonnee[] = [
    {
      id: "appearance:theme",
      titre: "Theme",
      valeur: (etat) => libelle(etat.lire(K.theme), ORIGINE.theme),
      groupes: [
        {
          lignes: [
            {
              kind: "segmente",
              nom: "Theme",
              cle: K.theme,
              valeur: ORIGINE.theme,
              options: ["System", "Light", "Dark"],
              origine: ORIGINE.theme,
            },
          ],
        },
      ],
    },
    {
      id: "appearance:dans-la-conversation",
      titre: "In the conversation",
      valeur: (etat) => ((etat.lire(K.raisonnement) ?? true) === true ? "Reasoning shown" : "Reasoning hidden"),
      groupes: [
        {
          lignes: [
            interrupteur("Show reasoning", K.raisonnement, true),
            interrupteur("Steps in the conversation", K.etapes, true),
            interrupteur("Models in the steps", K.modelesEtapes, true, { selon: "Steps in the conversation" }),
            interrupteur("Context gauge", K.jauge, true),
          ],
        },
      ],
    },
    {
      id: "appearance:colonnes",
      titre: "Columns",
      valeur: (etat) => ((etat.lire(K.colonneCachee) ?? false) === true ? "Hidden" : `${libelle(etat.lire(K.largeurColonne), "19")}%`),
      groupes: [
        {
          lignes: [
            {
              kind: "curseur",
              nom: "Conversations column width",
              cle: K.largeurColonne,
              valeur: 19,
              min: 12,
              max: 34,
              unite: "%",
              origine: 19,
              alias: ["Sidebar width"],
            },
            interrupteur("Conversations column hidden", K.colonneCachee, false, { alias: ["Sidebar hidden", "Sidebar hidden (desktop)"] }),
          ],
        },
      ],
    },
  ];
  return { id: "appearance", titre: "Appearance", plat: true, plis, ecrans: [], ecransNonDessines: {} };
}

export function entreeGeneral(): EntreeDonnees {
  const plis: PliDonnee[] = [
    {
      id: "general:notifications",
      titre: "Notifications",
      valeur: (etat) => ((etat.lire(K.son) ?? true) === true && (etat.lire(K.flash) ?? true) === true ? "Sound and flash on" : "Sound and flash off"),
      groupes: [
        {
          lignes: [interrupteur("End-of-response sound", K.son, true), interrupteur("Flash the tab title when a response ends", K.flash, true)],
          note: "Sound and flash play when Hermes Web is in the background.",
        },
      ],
    },
    {
      id: "general:raccourcis-clavier",
      titre: "Keyboard shortcuts",
      valeur: `${RACCOURCIS.length} shortcuts`,
      groupes: [
        {
          lignes: RACCOURCIS.map((r) => ({ kind: "valeur" as const, nom: r.nom, valeur: r.touche, alias: [r.touche] })),
        },
      ],
    },
  ];
  return { id: "general", titre: "General", plat: true, plis, ecrans: [], ecransNonDessines: {} };
}
