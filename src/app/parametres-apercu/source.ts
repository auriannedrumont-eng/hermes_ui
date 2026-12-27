// Le contrat d'une source de Paramètres : ce que la bibliothèque (primitives, entrées, coquille,
// navigation) demande à celui qui la dessine — l'aperçu d'exemple aujourd'hui, le panneau réel
// demain. La bibliothèque ne possède d'autre état que la navigation ; les valeurs, les gestes et
// le rendu d'une entrée viennent d'ici. Règle du chantier 7 : l'aperçu fait foi pour tout ce qui
// se voit ; l'application pour les données et les gestes.
import type { ComponentType, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import type { CibleRenvoi, EcranDonnee, EntreeDonnees } from "./donnees-types";
import type { OutilsGrille } from "./explorateur-skills";
import type { EtatReglages } from "./etat-reglages";
import type { Effet } from "./effets";
import type { Cible } from "./recherche-reglages";

/** Ce que la bibliothèque prête à une entrée : l'état plat des réglages, les gestes de
 *  navigation, l'attente et l'enregistrement. Une ligne en reçoit tout plus sa clé. */
export type OutilsEntree = {
  etat: EtatReglages;
  porteVers: (id: string) => { id: string; porte: () => void };
  vers: (ligne: string, cible: CibleRenvoi) => () => void;
  marquer: (effet: Effet, id: string) => void;
  /** Dit un geste dans une note du bas du volet, qui s'efface d'elle-même. */
  confirmer: (message: string) => void;
  enregistrer: (effet: Effet, id: string) => void;
  /** Ouvre un écran comme racine de son entrée : le « ‹ Retour » remonte à l'entrée. */
  ouvrir: (id: string) => void;
  /** Referme l'écran ouvert, par le chemin du « ‹ Retour ». */
  fermer: () => void;
  /** L'état d'aperçu « Engine off » d'une grille : ce qui écrit chez le moteur attend. */
  moteurEteint: boolean;
  /** Le même état, en nu : une ligne qui écrit (`ecrit`) hors d'une entrée à lui l'attend. */
  moteurArrete: boolean;
  /** L'écran a un réglage changé depuis son dernier « Save » (DESIGN-EPURE §55). */
  enAttente: (id: string) => boolean;
  salir: (id: string) => void;
  /** Les écrans dessinés depuis leurs données, par id : dit si l'écran d'une ligne a un « Save ». */
  ecrans: Record<string, EcranDonnee>;
};

export type OutilsLigne = OutilsEntree & { cle: string; ecran?: string };

/** Ce qu'une entrée dessinée par un composant reçoit de la bibliothèque (`SourceParametres.composants`) :
 *  les mêmes outils qu'une entrée de données, le pli demandé, et l'ancre que la loupe vient de
 *  demander — pour ouvrir le pli, ou poser l'élément qui portera l'ancre. */
export type PropsComposantEntree = {
  outils: OutilsEntree;
  /** Le pli demandé (loupe, renvoi) ; vide à l'ouverture de l'entrée. Le composant l'ouvre comme il le peut. */
  pli: string;
  surPli: (valeur: string) => void;
  /** L'ancre demandée par le voyage de la loupe dans cette entrée ; absente : aucune. 350 ms plus
   *  tard la bibliothèque met en vue et éclaire l'élément qui la porte (`mettreEnVue`). */
  ancre?: string;
};

/** Le rendu d'un écran : son titre, son corps, ses commandes du bas. */
export type EcranRendu = { titre: string; corps: ReactNode; pied?: ReactNode };

/** Une entrée du menu : le rail, le sélecteur étroit et la loupe la lisent. Son point d'alerte
 *  ne vit pas ici : il se calcule (`SourceParametres.alerteDe`). */
export type EntreeMenu = { icon: LucideIcon; id: string; label: string };

/** Le menu des Paramètres, dans l'ordre des trois familles du rail. */
export type MenuParametres = { hermes: EntreeMenu; ajouts: EntreeMenu[]; application: EntreeMenu[] };

/**
 * Tout ce qu'un panneau de Paramètres reçoit pour fonctionner. Le panneau réel la construira
 * de ses hooks et de ses gestes ; l'aperçu la sienne de ses tables d'exemple (page.tsx).
 * Rien d'autre n'est demandé : le cadre, le menu, la loupe, les notes du bas et la navigation
 * vivent dans la bibliothèque.
 */
export type SourceParametres = {
  /** Le menu du rail : Hermes seule en tête, puis les ajouts, puis l'application. */
  menu: MenuParametres;
  /** Les entrées dessinées depuis leurs données (toutes hors Hermes), dans l'ordre du rail. */
  entrees: EntreeDonnees[];
  /** Les entrées dont la grille est l'entrée, en pleine largeur — Skills, Providers — par id. */
  grilles: Record<string, ComponentType<OutilsGrille>>;
  /** Une entrée dessinée par un composant, par id : Presets, et pendant la transition les anciennes
   *  entrées. La bibliothèque rend son titre (`EntreeTitre`), puis le composant à la place des plis ;
   *  le cadre, le menu, la loupe et les notes restent ceux de la source. */
  composants?: Record<string, ComponentType<PropsComposantEntree>>;
  /** L'état des réglages des entrées dessinées depuis leurs données : une valeur par clé. */
  etat: EtatReglages;
  /** Tout ce que la loupe cherche, rangé par entrée du rail — les tuiles des grilles comprises. */
  cherchables: Cible[];
  /** Le titre d'une entrée du rail (l'en-tête, le « ‹ Retour » quand rien n'est ouvert). */
  titreDeEntree: (id: string) => string;
  /** Le titre d'un pli d'Hermes : ce que dit le « ‹ Retour » d'un écran ouvert depuis lui. */
  titreDePli: (id: string) => string | undefined;
  /** Le titre d'un écran, par son id : les écrans de données comme ceux dessinés à la main. */
  titreDeEcran: (id: string) => string | undefined;
  /** Le point du rail (DESIGN-EPURE E5) : ce qui demande une action — mise à jour, clé à tester. */
  alerteDe: (id: string) => boolean;
  /** Le point d'Hermes, dont l'état ne vit pas dans l'état plat. */
  alerteHermes: boolean;
  /** L'état « moteur éteint » d'une entrée (DESIGN-EPURE §24) : chez elle, ce qui écrit au moteur attend. */
  moteurEteint: (entree: string) => boolean;
  /** Le moteur est éteint, partout : une ligne qui écrit (`ecrit`) hors d'une entrée à lui l'attend. */
  moteurArrete: boolean;
  /** Le rendu de l'entrée Hermes, dessinée à la main : ses plis, un seul ouvert à la fois (`pli`). */
  entreeHermes: (ctx: {
    outils: OutilsEntree;
    pli: string;
    surPli: (valeur: string) => void;
    /** La confirmation du dernier « Save » — la zone de texte d'un pli la dit sous elle. */
    confirmation: string | null;
  }) => ReactNode;
  /** Le rendu d'un écran par son id : un écran d'Hermes à la main, une fiche, un écran de données. */
  ecranDe: (id: string, outils: OutilsEntree) => EcranRendu;
  /** Les réglages modifiés de la portée (entrée ouverte, ou écran ouvert) : la ligne du bas en dit le compte. */
  ecarts: (entree: string, ecran: string | null) => Cible[];
  /** « Restore » : chaque réglage modifié de la portée reprend son origine ; rend les clés que
   *  l'attente doit oublier. */
  remettreOrigine: (ecarts: Cible[]) => string[];
  /** Le geste réel d'un « Save » (ou d'un geste immédiat) : la source écrit chez le moteur et
   *  relit. Absent dans la démonstration : rien ne s'écrit, la confirmation et l'attente suffisent. */
  surEnregistrement?: (effet: Effet, id: string) => void;
};
