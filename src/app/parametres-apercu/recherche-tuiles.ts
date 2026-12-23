// Les tuiles des deux grilles — Skills, Providers — dans la loupe du rail (DESIGN-EPURE §39,
// retouche du 23/12 : « la recherche voit tout ce que l'écran montre », un seul champ). Une
// tuile est un réglage cherchable : son nom, et en alias — cherchés, jamais montrés — ce
// qu'elle dit (sa description, son sujet, sa catégorie). Son ancre est l'id de sa porte : le
// voyage s'y arrête, la tuile se met en vue et s'éclaire. Les tuiles se déduisent de l'état de
// la page (un skill ajouté ou retiré, un objet retiré, un état d'aperçu sans grille) : rien
// n'est indexé que l'écran ne montre.
import { CATEGORIES } from "./donnees-comptes";
import {
  ORIGINES,
  cleDepliee,
  cleFiltreOrigine,
  cleRetire,
  cleFiltreSujet,
  estParcours,
  etatEcran,
  nomSujet,
  parUtilisation,
  skillsTous,
} from "./donnees-ajouts";
import type { EtatLecture } from "./donnees-types";
import { FAMILLES, K, lueVrai, objetsProviders, type EtatPartage } from "./donnees-providers";
import type { Cible } from "./recherche-reglages";

/** L'état de repos de l'aperçu : ce que l'index statique lit (`scripts/parametres-recherche`). */
export const ETAT_REPOS: EtatLecture = { lire: () => undefined };

const PORTE_SKILL = "porte-skills:fiche:";
const PORTE_OBJET = "porte-providers:fiche:";

/** Les tuiles que la grille des skills montre à cet état, dans l'ordre de la grille ; rien quand
 *  elle n'a rien à montrer (premier démarrage, état vide). */
function tuilesSkills(etat: EtatLecture): Cible[] {
  if (estParcours(etatEcran(etat))) return [];
  return skillsTous(etat)
    .filter((skill) => !lueVrai(etat, cleRetire(skill.nom)))
    .sort(parUtilisation)
    .map((skill) => ({
      nom: skill.nom,
      entree: "skills",
      chemin: ["Skills", ORIGINES.find((maison) => maison.cle === skill.origine)?.nom ?? skill.origine],
      ancre: `${PORTE_SKILL}${skill.nom}`,
      alias: [skill.resume, nomSujet(skill.categorie)],
    }));
}

/** Les tuiles que la grille de Providers montre à cet état : ses objets, et les services du
 *  catalogue « Accounts » quand il se lit (ni erreur ni moteur éteint). */
function tuilesProviders(etat: EtatLecture): Cible[] {
  const ecran = etatEcran(etat);
  if (estParcours(ecran)) return [];
  const lisible = ecran !== "erreur" && ecran !== "moteur-eteint";
  return objetsProviders(etat)
    .filter((objet) => lisible || objet.donnees.sorte !== "connecteur")
    .map((objet) => ({
      nom: objet.donnees.nom,
      entree: "providers",
      chemin: ["Providers", FAMILLES.find((famille) => famille.cle === objet.donnees.famille)?.nom ?? objet.donnees.famille],
      ancre: `${PORTE_OBJET}${objet.donnees.id}`,
      alias: [objet.donnees.resume, ...(objet.donnees.sorte === "connecteur" ? [CATEGORIES[objet.donnees.categorie] ?? ""] : [])],
    }));
}

/** Tout ce que la loupe cherche, dans l'ordre du rail : les lignes des entrées (`cibles`), et
 *  les tuiles des deux grilles sous leur entrée. */
export function ciblesCherchables(cibles: Cible[], rail: string[], etat: EtatLecture): Cible[] {
  const tuiles = [...tuilesSkills(etat), ...tuilesProviders(etat)];
  return rail.flatMap((entree) => [
    ...cibles.filter((cible) => cible.entree === entree),
    ...tuiles.filter((cible) => cible.entree === entree),
  ]);
}

/** La voie d'une tuile : ce qui la cachait se remet avant le voyage — les filtres de sa grille,
 *  sa maison repliée, le bloc replié des comptes. Une ligne de réglage n'en a pas. */
export function ouvrirLaVoie(cible: Cible, etat: EtatPartage): void {
  const ancre = cible.ancre ?? "";
  if (ancre.startsWith(PORTE_SKILL)) {
    const skill = skillsTous(etat).find((s) => `${PORTE_SKILL}${s.nom}` === ancre);
    if (!skill) return;
    etat.changer(cleFiltreOrigine, "Toutes");
    etat.changer(cleFiltreSujet, "Toutes");
    if (ORIGINES.find((maison) => maison.cle === skill.origine)?.replie) etat.changer(cleDepliee(skill.origine), true);
    return;
  }
  if (!ancre.startsWith(PORTE_OBJET)) return;
  const objet = objetsProviders(etat).find((o) => `${PORTE_OBJET}${o.donnees.id}` === ancre);
  if (!objet) return;
  etat.changer(K.afficher, "All");
  if (objet.donnees.sorte === "connecteur") etat.changer(K.comptesDeplies, true);
}
