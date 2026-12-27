// Composer une source de Paramètres (source.ts) de partielles : chaque lot réel — Hermes, l'application,
// les ajouts, Tools & extensions, System — fournit la sienne par un hook (useSourceHermes,
// useSourceApplication, useSourceAjouts, useSourceOutils, useSourceSysteme), monté par
// source-reelle.tsx. Le menu ne se compose pas : il vient de menu-reel.ts, une seule fois.
//
// Les règles — chaque partielle ne dit que ce qu'elle apporte :
//   • tableaux concaténés : `entrees`, `cherchables` ;
//   • registres fusionnés : `grilles`, `composants` (une entrée appartient à une seule partielle) ;
//   • `etat` : la première partielle qui connaît la clé la lit ; l'écriture passe à toutes — une clé
//     n'appartient qu'à une, les autres l'ignorent ;
//   • fonctions dispatchées, premier résultat non vide : `titreDeEntree`, `titreDePli`,
//     `titreDeEcran`, `ecranDe` ; `entreeHermes` : la première partielle qui la dessine ;
//   • OU : `alerteDe`, `moteurEteint`, `moteurArrete`, `alerteHermes` ;
//   • chaînées : `ecarts` concaténés ; `remettreOrigine` et `surEnregistrement` appelées sur chacune.
import type { EtatReglages } from "@/app/parametres-apercu/etat-reglages";
import type { EcranRendu, OutilsEntree, SourceParametres } from "@/app/parametres-apercu/source";

/** Ce qu'un lot apporte : tout ce que la source demande, moins le menu — et seulement ce qu'il apporte. */
export type SourcePartielle = Omit<Partial<Omit<SourceParametres, "menu">>, "ecranDe"> & {
  /** Le dessin d'un écran. `undefined` : cet écran n'est pas à cette partielle — la première qui
   *  le dessine l'emporte ; personne ne le dessine : `aucunEcran` le dit tout de suite. */
  ecranDe?: (id: string, outils: OutilsEntree) => EcranRendu | undefined;
};

/** L'état d'une source sans réglage dessiné depuis ses données : rien à lire, rien à écrire. */
export const SANS_ETAT: EtatReglages = {
  lire: () => undefined,
  changer: () => {},
};

/** La première partielle qui définit le champ. */
function premiere<T>(partiels: SourcePartielle[], lire: (partielle: SourcePartielle) => T | undefined): T | undefined {
  for (const partielle of partiels) {
    const valeur = lire(partielle);
    if (valeur !== undefined) return valeur;
  }
  return undefined;
}

/** La première valeur non vide d'un champ fonctionnel (« pas à moi » se dit par `undefined`). */
function premierResultat<T>(partiels: SourcePartielle[], appeler: (partielle: SourcePartielle) => T | undefined): T | undefined {
  for (const partielle of partiels) {
    const valeur = appeler(partielle);
    if (valeur !== undefined && valeur !== "") return valeur;
  }
  return undefined;
}

/** Fusion d'un registre par id : la partielle qui définit une entrée la garde entière. */
function fusionner<T>(partiels: SourcePartielle[], champ: "grilles" | "composants"): Record<string, T> {
  return Object.assign({}, ...partiels.map((partielle) => partielle[champ])) as Record<string, T>;
}

/** L'état plat composé : qui connaît la clé la lit ; l'écriture passe à toutes. */
function etatCompose(partiels: SourcePartielle[]): EtatReglages {
  const avecEtat = partiels.filter((partielle) => partielle.etat);
  if (avecEtat.length === 0) return SANS_ETAT;
  return {
    lire: (cle) => premiere(avecEtat, (partielle) => partielle.etat?.lire(cle)),
    changer: (cle, valeur) => avecEtat.forEach((partielle) => partielle.etat?.changer(cle, valeur)),
  };
}

/** L'écran que personne ne dessine : une cible a nommé un id qu'aucune partielle ne porte — une
 *  erreur de la source, dite tout de suite plutôt qu'un écran vide. */
function aucunEcran(id: string): EcranRendu {
  throw new Error(`Aucune partielle ne dessine l'écran « ${id} ».`);
}

/** La source composée ; le menu est ajouté par celui qui la monte. */
export function composer(partiels: SourcePartielle[]): Omit<SourceParametres, "menu"> {
  const toutes = partiels.filter(Boolean);
  const entreeHermes = premiere(toutes, (partielle) => partielle.entreeHermes);
  const quiEcrivent = toutes.filter((partielle) => partielle.surEnregistrement);
  return {
    entrees: toutes.flatMap((partielle) => partielle.entrees ?? []),
    grilles: fusionner(toutes, "grilles"),
    composants: fusionner(toutes, "composants"),
    etat: etatCompose(toutes),
    cherchables: toutes.flatMap((partielle) => partielle.cherchables ?? []),
    titreDeEntree: (id) => premierResultat(toutes, (partielle) => partielle.titreDeEntree?.(id)) ?? id,
    titreDePli: (id) => premierResultat(toutes, (partielle) => partielle.titreDePli?.(id)),
    titreDeEcran: (id) => premierResultat(toutes, (partielle) => partielle.titreDeEcran?.(id)),
    alerteDe: (id) => toutes.some((partielle) => partielle.alerteDe?.(id)),
    alerteHermes: toutes.some((partielle) => partielle.alerteHermes),
    moteurEteint: (entree) => toutes.some((partielle) => partielle.moteurEteint?.(entree)),
    moteurArrete: toutes.some((partielle) => partielle.moteurArrete),
    entreeHermes: (ctx) => {
      if (!entreeHermes) throw new Error("Aucune partielle ne dessine l'entrée Hermes.");
      return entreeHermes(ctx);
    },
    ecranDe: (id: string, outils: OutilsEntree) =>
      premierResultat(toutes, (partielle) => partielle.ecranDe?.(id, outils)) ?? aucunEcran(id),
    ecarts: (entree, ecran) => toutes.flatMap((partielle) => partielle.ecarts?.(entree, ecran) ?? []),
    remettreOrigine: (ecarts) => toutes.flatMap((partielle) => partielle.remettreOrigine?.(ecarts) ?? []),
    ...(quiEcrivent.length > 0 && {
      surEnregistrement: (effet: Parameters<NonNullable<SourceParametres["surEnregistrement"]>>[0], id: string) =>
        quiEcrivent.forEach((partielle) => partielle.surEnregistrement?.(effet, id)),
    }),
  };
}
