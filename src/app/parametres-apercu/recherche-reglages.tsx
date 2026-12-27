"use client";

// La recherche d'un réglage dans le volet (DESIGN-EPURE §39). La loupe vit dans le
// rail, sans cadre — il vient au clic (E9) ; en écran étroit, au-dessus du menu des
// sections. Ses résultats prennent la place de la page : un groupe par entrée — le
// titre de l'entrée, puis une ligne par réglage, son nom et l'endroit où il vit sous
// elle ; l'entrée la plus exacte d'abord, à égalité l'ordre du rail. Un résultat choisi
// mène au réglage là où il vit
// (`useAllerA`) : le pli s'ouvre ou l'écran prend la place de la liste, la ligne se met
// en vue et s'éclaire une seconde. Rien ne s'efface de la page d'en dessous.
// La liste cherchée se bâtit des données des entrées (`ciblesDesEntrees`) ; Hermes,
// écrit à la main dans page.tsx, a la sienne (recherche-hermes.ts), les tuiles des
// grilles la leur (recherche-tuiles.ts). Les accents et la casse ne comptent pas ;
// tous les mots demandés doivent se trouver dans le NOM du réglage ou dans ses alias —
// l'endroit où il vit ne le fait pas sortir : son pli et son écran ont leur ligne.
// L'exact d'abord (retouche du 23/12) : le nom entier, un mot du nom, le début d'un
// mot, le milieu d'un mot ou sa forme voisine, puis un alias.
import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ToucheReact } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CibleRenvoi, EntreeDonnees, EtatLecture, GroupeEcran, LigneDonnee, LigneEcran } from "./donnees-types";
import { ETIQUETTE, normaliser } from "./explorateur-skills";
import { cleDeLigne } from "./etat-reglages";
import { PLIS_HERMES, type CibleHermes } from "./recherche-hermes";

/** L'écran d'où l'on vient quand une porte s'ouvre depuis un écran. */
export type Origine = { porte: string; pli: string };
/** D'un écran à un autre (une liste, puis la fiche d'un de ses éléments) : le
 *  « ‹ Retour » remonte cette pile, et le focus revient à la porte de l'écran
 *  où il revient. */
export type PileEcrans = { ecran: string; origine: Origine | null }[];

/** Un réglage cherchable, et l'endroit où il vit. */
export type Cible = {
  nom: string;
  entree: string;
  /** Le pli à ouvrir dans l'entrée ; absent dans une liste à plat. */
  pli?: string;
  /** L'écran à ouvrir à la place de la liste. */
  ecran?: string;
  /** Un écran : le pli d'où il s'ouvre, et les écrans avant lui, du premier au dernier. */
  passage?: { pli: string; avant: string[] };
  /** Où vit le réglage, en mots : l'entrée, puis sa maison — « Conversations », « Historique ». */
  chemin: string[];
  /** Les mots d'une autre maison pour le même réglage : cherchés, jamais montrés. */
  alias?: string[];
  /** L'id de l'élément à mettre en vue ; un écran entier n'en a pas. */
  ancre?: string;
};

export const cleDe = (...parts: (string | number)[]) => parts.join(":");

/** L'ancre d'un pli : son déclencheur. */
export const ancrePli = (entree: string, pli: string) => `pli-${entree}:${pli}`;
/** L'ancre d'une ligne : la clé que la ligne donne à son état. */
export const ancreLigne = (cle: string) => `reglage-${cle}`;

/** Les lignes d'un groupe d'écran, ses sous-groupes compris. */
function lignesDuGroupe(groupe: GroupeEcran): LigneEcran[] {
  return [...groupe.lignes, ...(groupe.sousGroupes ?? []).flatMap((sous) => sous.lignes)];
}

type Porte = { pli?: string; ecran?: string };

/** Où vit la porte qui ouvre chaque écran : un lien du titre, un pli de l'entrée, ou un
 *  autre écran. La première lue l'emporte. */
function portesDes(entrees: EntreeDonnees[]): Record<string, Porte> {
  const portes: Record<string, Porte> = {};
  entrees.forEach((entree) => {
    (entree.liens ?? []).forEach((lien) => {
      portes[lien.ecran] ??= {};
    });
    entree.plis.forEach((pli) => {
      if (pli.ecran) portes[pli.ecran] ??= { pli: pli.id };
      pli.groupes.forEach((groupe) => {
        groupe.lignes.forEach((ligne) => {
          if (ligne.kind === "porte") portes[ligne.ecran] ??= { pli: pli.id };
        });
      });
    });
    entree.ecrans.forEach((ecran) => {
      ecran.groupes.forEach((groupe) => {
        lignesDuGroupe(groupe).forEach((ligne) => {
          if (ligne.kind === "porte") portes[ligne.ecran] ??= { ecran: ecran.id };
        });
      });
    });
  });
  return portes;
}

type Passage = { pli: string; avant: string[]; noms: string[] };

/** Ce qui précède un écran : le pli qui l'ouvre, les écrans avant lui et leurs noms. */
function passageDe(
  ecran: string,
  portes: Record<string, Porte>,
  titrePli: Record<string, string>,
  titreEcran: Record<string, string>,
  vus: string[]
): Passage {
  const porte = portes[ecran];
  if (!porte?.ecran) {
    const pli = porte?.pli ?? "";
    return { pli, avant: [], noms: pli ? [titrePli[pli] ?? ""] : [] };
  }
  if (vus.includes(porte.ecran)) return { pli: "", avant: [], noms: [] };
  const auDessus = passageDe(porte.ecran, portes, titrePli, titreEcran, [...vus, ecran]);
  return {
    pli: auDessus.pli,
    avant: [...auDessus.avant, porte.ecran],
    noms: [...auDessus.noms, titreEcran[porte.ecran] ?? ""],
  };
}

/** Une ligne que la loupe cherche, dans un pli comme dans un écran : pas un formulaire, et montrée au repos
 *  (une ligne conditionnelle cachée par défaut n'a pas d'ancre à atteindre). */
const ETAT_VIDE: EtatLecture = { lire: () => undefined };
type LigneCherchable = Pick<LigneDonnee, "formulaire"> & { si?: (etat: EtatLecture) => boolean };
const indexable = (ligne: LigneCherchable) => !ligne.formulaire && montree(ligne, ETAT_VIDE);
const montree = (ligne: LigneCherchable, etat: EtatLecture) => !ligne.si || ligne.si(etat);

/** Les plis d'une entrée : le titre d'un pli fermé au repos, puis ses lignes. */
function ciblesDesPlis(entree: EntreeDonnees, cibles: Cible[]): void {
  entree.plis.forEach((pli) => {
    if (pli.ecran) {
      // Un titre qui ouvre un écran se voit au repos : la loupe l'amène en vue, sans rien ouvrir.
      cibles.push({ nom: pli.titre, entree: entree.id, chemin: [entree.titre], ancre: ancrePli(entree.id, pli.id) });
    }
    const replie = !entree.plat || Boolean(pli.avance);
    if (replie) {
      cibles.push({
        nom: pli.titre,
        entree: entree.id,
        pli: pli.id,
        chemin: [entree.titre],
        ancre: ancrePli(entree.id, pli.id),
      });
    }
    pli.groupes.forEach((groupe, gi) => {
      groupe.lignes
        .map((ligne, rang) => ({ ligne, rang }))
        .filter(({ ligne }) => indexable(ligne))
        .forEach(({ ligne, rang }) => {
          cibles.push({
            nom: ligne.nom,
            alias: ligne.alias,
            entree: entree.id,
            pli: replie ? pli.id : undefined,
            chemin: [entree.titre, pli.titre],
            ancre: ancreLigne(cleDeLigne(ligne, pli.id, gi, rang)),
          });
        });
    });
  });
}

/** Les écrans d'une entrée : les liens de son titre, puis les lignes de chaque écran —
 *  derrière la porte qui l'ouvre. Un écran que rien n'ouvre reste cherchable par son titre. */
function ciblesDesEcrans(
  entree: EntreeDonnees,
  portes: Record<string, Porte>,
  titrePli: Record<string, string>,
  titreEcran: Record<string, string>,
  cibles: Cible[]
): void {
  (entree.liens ?? []).forEach((lien) => {
    cibles.push({
      nom: lien.nom,
      entree: entree.id,
      ecran: lien.ecran,
      passage: { pli: "", avant: [] },
      chemin: [entree.titre],
    });
  });
  entree.ecrans.forEach((ecran) => {
    const passage = passageDe(ecran.id, portes, titrePli, titreEcran, []);
    const avant = [entree.titre, ...passage.noms];
    if (!portes[ecran.id]) {
      cibles.push({ nom: ecran.titre, entree: entree.id, ecran: ecran.id, passage, chemin: avant });
    }
    ecran.groupes.forEach((groupe, gi) => {
      const commun = {
        entree: entree.id,
        ecran: ecran.id,
        passage,
        chemin: [...avant, ecran.titre],
      };
      groupe.lignes
        .map((ligne, indice) => ({ ligne, indice }))
        .filter(({ ligne }) => indexable(ligne))
        .forEach(({ ligne, indice }) => {
          cibles.push({ ...commun, nom: ligne.nom, alias: ligne.alias, ancre: ancreLigne(cleDeLigne(ligne, ecran.id, gi, indice)) });
        });
      (groupe.sousGroupes ?? []).forEach((sous, si) => {
        sous.lignes
          .map((ligne, indice) => ({ ligne, indice }))
          .filter(({ ligne }) => indexable(ligne))
          .forEach(({ ligne, indice }) => {
            cibles.push({
              ...commun,
              nom: ligne.nom,
              alias: ligne.alias,
              ancre: ancreLigne(cleDeLigne(ligne, ecran.id, gi, "sous", si, indice)),
            });
          });
      });
    });
  });
}

/** Tout ce que la loupe cherche dans les entrées dessinées depuis leurs données. */
/** L'ancre du titre d'une entrée, en tête de son contenu : un titre choisi dans la loupe ouvre
 *  son entrée et l'éclaire. */
export const ANCRE_TITRE_ENTREE = "titre-entree";

/** Le titre d'une entrée est une cible de la loupe (retouche du 26/12 : « tools », « extensions »
 *  ou « appearance » ne trouvaient rien) : elle ouvre son entrée, plis fermés. */
const cibleDeTitre = (entree: EntreeDonnees): Cible => ({
  nom: entree.titre,
  entree: entree.id,
  chemin: [entree.titre],
  ancre: ANCRE_TITRE_ENTREE,
});

export function ciblesDesEntrees(entrees: EntreeDonnees[]): Cible[] {
  const portes = portesDes(entrees);
  const cibles: Cible[] = [];
  entrees.forEach((entree) => {
    cibles.push(cibleDeTitre(entree));
    const titrePli = Object.fromEntries(entree.plis.map((pli) => [pli.id, pli.titre]));
    const titreEcran = Object.fromEntries(entree.ecrans.map((ecran) => [ecran.id, ecran.titre]));
    ciblesDesPlis(entree, cibles);
    ciblesDesEcrans(entree, portes, titrePli, titreEcran, cibles);
  });
  return cibles;
}

/** Les réglages d'Hermes, dans l'ordre de l'accordéon : le titre d'un pli, ses lignes,
 *  puis les lignes des écrans qu'il ouvre. */
export function ciblesHermes(
  brutes: CibleHermes[],
  titres: { plis: Record<string, string>; ecrans: Record<string, string> }
): Cible[] {
  const cibles: Cible[] = [];
  // Le titre de l'entrée, comme ceux des autres (cibleDeTitre).
  cibles.push({ nom: "Hermes", entree: "hermes", chemin: ["Hermes"], ancre: ANCRE_TITRE_ENTREE });
  PLIS_HERMES.forEach((pli) => {
    const titre = titres.plis[pli] ?? "";
    cibles.push({ nom: titre, entree: "hermes", pli, chemin: ["Hermes"], ancre: ancrePli("hermes", pli) });
    const duPli = brutes.filter((brute) => brute.pli === pli);
    const chemin = titre ? ["Hermes", titre] : ["Hermes"];
    duPli
      .filter((brute) => !brute.ecran)
      .forEach((brute) => cibles.push({ nom: brute.nom, entree: "hermes", pli, chemin, ancre: brute.ancre }));
    const ecrans = [...new Set(duPli.flatMap((brute) => (brute.ecran ? [brute.ecran] : [])))];
    ecrans.forEach((ecran) => {
      const cheminEcran = [...chemin, titres.ecrans[ecran] ?? ""];
      duPli
        .filter((brute) => brute.ecran === ecran)
        .forEach((brute) =>
          cibles.push({
            nom: brute.nom,
            entree: "hermes",
            ecran,
            passage: { pli, avant: [] },
            chemin: cheminEcran,
            ancre: brute.ancre,
          })
        );
    });
  });
  return cibles;
}

/** Assez de lettres pour chercher : deux, les espaces et les accents sans effet. */
export const assezDeLettres = (mots: string) => normaliser(mots).replace(/\s/g, "").length >= 2;

/** L'un des deux mots commence par l'autre (trois lettres au moins). Un mot trop court du texte
 *  (« à », « de ») ne fait pas un rapprochement ; un mot du nom qui n'est que le début d'un mot
 *  demandé deux fois plus long n'en fait pas un non plus (retouche du 26/12 : la règle des trois
 *  lettres était trop large) — « open » ne touche pas « openrouter », « recherche » trouve « rechercher ». */
function commencentLunParLautre(a: string, b: string): boolean {
  return (a.length >= 3 && b.startsWith(a)) || (b.length >= 3 && a.startsWith(b) && b.length * 2 >= a.length);
}

/** Deux mots se trouvent quand l'un commence par l'autre, ou qu'ils ont les mêmes cinq premières
 *  lettres : « archive » trouve « archivage », « modele » trouve « modèles ». */
function motsProches(a: string, b: string): boolean {
  return commencentLunParLautre(a, b) || (a.length >= 5 && b.length >= 5 && a.slice(0, 5) === b.slice(0, 5));
}

const ALIAS = 0;
const MILIEU_DU_MOT = 1;
const DEBUT_DU_MOT = 2;
const MOT_DU_NOM = 3;
/** Le nom entier, mots demandés compris. */
const NOM_ENTIER = 4;

/** Le rang d'un mot demandé dans une cible : un mot du nom, le début d'un mot du nom, le
 *  milieu d'un mot du nom ou sa forme voisine, puis un alias. `null` : rien ne le porte. */
function rangDuMot(mot: string, nom: string, motsDuNom: string[], alias: string[]): number | null {
  if (motsDuNom.includes(mot)) return MOT_DU_NOM;
  if (motsDuNom.some((candidat) => candidat.startsWith(mot))) return DEBUT_DU_MOT;
  if (nom.includes(mot) || motsDuNom.some((candidat) => motsProches(mot, candidat))) return MILIEU_DU_MOT;
  return alias.some((texte) => texte.includes(mot) || texte.split(/[^a-z0-9]+/).some((candidat) => motsProches(mot, candidat)))
    ? ALIAS
    : null;
}

/** Le rang d'une cible pour des mots demandés : le plus bas de ses mots — tous doivent se
 *  trouver dans son nom ou dans ses alias ; le nom entier demandé passe devant tout. */
function rangDeCible(cible: Cible, attendus: string[], demande: string): number | null {
  const nom = normaliser(cible.nom);
  const motsDuNom = nom.split(/[^a-z0-9]+/);
  const alias = (cible.alias ?? []).map(normaliser);
  let rang = NOM_ENTIER;
  for (const mot of attendus) {
    const rangDuMotTrouve = rangDuMot(mot, nom, motsDuNom, alias);
    if (rangDuMotTrouve === null) return null;
    rang = Math.min(rang, rangDuMotTrouve);
  }
  return nom === demande ? NOM_ENTIER : rang;
}

type Rang = { cible: Cible; rang: number; ordre: number };

/** Les cibles que les mots demandés trouvent, avec leur rang, dans l'ordre de la liste. */
function rangesDe(cibles: Cible[], attendus: string[], demande: string): Rang[] {
  const ranges: Rang[] = [];
  cibles.forEach((cible, ordre) => {
    const rang = rangDeCible(cible, attendus, demande);
    if (rang !== null) ranges.push({ cible, rang, ordre });
  });
  return ranges;
}

/** Les rangs rangés par entrée — l'entrée dont le meilleur résultat est le plus exact
 *  d'abord, à égalité l'ordre où la liste la donne (celui du rail) — et, dans une entrée,
 *  l'exact d'abord puis l'ordre de la liste. */
function rangesParEntree(ranges: Rang[]): Rang[][] {
  const parEntree = new Map<string, Rang[]>();
  ranges.forEach((range) => {
    const groupe = parEntree.get(range.cible.entree);
    if (groupe) groupe.push(range);
    else parEntree.set(range.cible.entree, [range]);
  });
  return [...parEntree.values()]
    .map((groupe, ordre) => ({ groupe: [...groupe].sort((a, b) => b.rang - a.rang || a.ordre - b.ordre), ordre }))
    .sort((a, b) => Math.max(...b.groupe.map((r) => r.rang)) - Math.max(...a.groupe.map((r) => r.rang)) || a.ordre - b.ordre)
    .map((g) => g.groupe);
}

/** Tout ce que les mots demandés trouvent : par entrée, l'entrée la plus exacte d'abord. */
export function chercher(cibles: Cible[], mots: string): Cible[] {
  if (!assezDeLettres(mots)) return [];
  const demande = normaliser(mots).trim();
  return rangesParEntree(rangesDe(cibles, demande.split(/\s+/), demande)).flatMap((groupe) =>
    groupe.map((range) => range.cible)
  );
}

/** Le champ de la loupe qui est à l'écran : celui du rail, ou celui du haut en écran étroit. */
function champLoupeVisible(): HTMLInputElement | null {
  const champs = document.querySelectorAll<HTMLInputElement>('input[aria-label="Search settings"]');
  return Array.from(champs).find((champ) => champ.offsetParent !== null) ?? null;
}

/** La loupe garde ses mots ; deux lettres suffisent à chercher, et la page revient dès
 *  qu'il n'en reste pas assez. Échap referme et rend la main au champ. */
export function useRechercheReglages(cibles: Cible[]) {
  const [mots, setMots] = useState("");
  const vue = assezDeLettres(mots);
  const resultats = useMemo(() => (vue ? chercher(cibles, mots) : []), [cibles, mots, vue]);

  useEffect(() => {
    if (!vue) return;
    const surTouche = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      setMots("");
      champLoupeVisible()?.focus();
    };
    window.addEventListener("keydown", surTouche);
    return () => window.removeEventListener("keydown", surTouche);
  }, [vue]);

  return {
    mots,
    vue,
    resultats,
    ecrire: setMots,
    /** La loupe se vide : un réglage est choisi, ou l'on change de section. */
    effacer: () => setMots(""),
    /** La recherche se referme : la page revient, et le clavier au champ. */
    fermer: () => {
      setMots("");
      champLoupeVisible()?.focus();
    },
  };
}

type Navigation = {
  setEntree: (id: string) => void;
  setPli: (pli: string) => void;
  setPile: (pile: PileEcrans) => void;
  setOrigine: (origine: Origine | null) => void;
  setEcran: (ecran: string | null) => void;
  setConfirmation: (message: string | null) => void;
  setNote: (note: string | null) => void;
  effacerRecherche: () => void;
  /** La voie d'une tuile (recherche-tuiles.ts) : ce qui la cachait se remet avant le voyage. */
  ouvrirLaVoie: (cible: Cible) => void;
};

/** La teinte d'arrivée : un voile neutre, visible sur la teinte du pli ouvert, qui
 *  s'efface seul — chaque ligne passe en douceur (`transition-colors`). */
const TEINTE_ARRIVEE = "bg-foreground/10";

/** La ligne arrivée : mise en vue, le clavier dessus, éclairée. Rendue pour être
 *  décolorée un instant plus tard. */
function mettreEnVue(ancre: string): HTMLElement | null {
  const element = document.getElementById(ancre);
  if (!element) return null;
  element.scrollIntoView({ block: "center" });
  element.classList.add(TEINTE_ARRIVEE);
  const focus = element.matches("button, input, textarea, select, a, [tabindex]")
    ? element
    : element.querySelector<HTMLElement>("textarea, input, select, button");
  focus?.focus({ preventScroll: true });
  return element;
}

/** Un réglage choisi dans la recherche — une ligne ou une tuile : sa voie s'ouvre, puis on
 *  va à lui. L'entrée s'ouvre, son pli se déplie — ou l'écran prend la place de la liste,
 *  et « ‹ Retour » ramène au pli de sa porte. La ligne se met en vue et s'éclaire une seconde. */
export function useAllerA(nav: Navigation) {
  const [arrivee, setArrivee] = useState<{ ancre: string } | null>(null);
  const surligne = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!arrivee) return;
    // Le pli met un instant à s'ouvrir : la ligne n'est en place qu'après son animation.
    const minuteurs = [
      setTimeout(() => {
        surligne.current = mettreEnVue(arrivee.ancre);
      }, 350),
      setTimeout(() => {
        surligne.current?.classList.remove(TEINTE_ARRIVEE);
        surligne.current = null;
      }, 1100),
    ];
    return () => {
      minuteurs.forEach(clearTimeout);
      surligne.current?.classList.remove(TEINTE_ARRIVEE);
      surligne.current = null;
    };
  }, [arrivee]);

  function allerA(cible: Cible) {
    nav.effacerRecherche();
    nav.setConfirmation(null);
    nav.setNote(null);
    nav.ouvrirLaVoie(cible);
    nav.setEntree(cible.entree);
    if (!cible.ecran) {
      nav.setEcran(null);
      nav.setPli(cible.pli ?? "");
      nav.setPile([]);
      if (cible.ancre) setArrivee({ ancre: cible.ancre });
      return;
    }
    const pli = cible.passage?.pli ?? "";
    nav.setEcran(cible.ecran);
    nav.setPli(pli);
    nav.setPile(
      (cible.passage?.avant ?? []).map((ecran) => ({ ecran, origine: { porte: ecran, pli } }))
    );
    nav.setOrigine({ porte: cible.ecran, pli });
    if (cible.ancre) setArrivee({ ancre: cible.ancre });
  }

  return { allerA };
}

/** La loupe : dans le rail, sans cadre — il vient au clic (DESIGN-EPURE E9) ; `cadre`
 *  la dessine avec, en haut de la page, là où le rail n'a pas la place. La flèche du bas
 *  passe sur le premier résultat. */
export function LoupeRecherche({
  mots,
  surMots,
  cadre = false,
}: {
  mots: string;
  surMots: (mots: string) => void;
  cadre?: boolean;
}) {
  return (
    <div
      className={`rounded-md border transition-colors focus-within:border-input focus-within:ring-[3px] focus-within:ring-ring/50 ${
        cadre ? "border-input" : "border-transparent"
      }`}
    >
      <div className="flex items-center gap-2.5 px-2.5 py-[7px] text-[12.5px]">
        <Search aria-hidden="true" className="size-[14px] shrink-0 text-muted-foreground" />
        <input
          type="text"
          value={mots}
          placeholder="Search settings"
          aria-label="Search settings"
          autoComplete="off"
          onChange={(e) => surMots(e.target.value)}
          onKeyDown={(e: ToucheReact<HTMLInputElement>) => {
            if (e.key !== "ArrowDown") return;
            e.preventDefault();
            document.getElementById("resultat-0")?.focus();
          }}
          className={`min-w-0 flex-1 bg-transparent font-medium text-foreground outline-none placeholder:text-muted-foreground ${
            cadre ? "text-sm" : "text-[12.5px]"
          }`}
        />
      </div>
    </div>
  );
}

// Mêmes lignes que page.tsx (filet court, commande large passant sous le nom à l'étroit).
const FILET_LIGNE =
  "relative -mx-2 px-2 first:before:hidden before:absolute before:top-0 before:left-2 before:right-2 before:h-px before:bg-border";
const CORPS_LIGNE = "flex min-h-11 flex-wrap items-center gap-3 py-1.5 text-sm";

/** Les résultats d'une même entrée, consécutifs (`chercher` les range ainsi) : le titre de
 *  l'entrée, ses résultats, et le rang du premier — les flèches parcourent `resultat-<rang>`
 *  d'un groupe à l'autre sans trou. */
function groupesConsecutifs(resultats: Cible[]): { entree: string; cibles: Cible[]; premier: number }[] {
  const groupes: { entree: string; cibles: Cible[]; premier: number }[] = [];
  resultats.forEach((cible, rang) => {
    const dernier = groupes[groupes.length - 1];
    if (dernier && dernier.entree === cible.chemin[0]) dernier.cibles.push(cible);
    else groupes.push({ entree: cible.chemin[0], cibles: [cible], premier: rang });
  });
  return groupes;
}

/** Une ligne de résultat : le nom, et en gris l'endroit où il vit SOUS son entrée — le titre
 *  du groupe la dit ; un pli d'Hermes (« Model ») n'a rien de plus à répéter. Le chemin et
 *  sa flèche ne se quittent pas : à l'étroit, ils prennent ensemble la ligne sous le nom. */
function LigneResultat({
  cible,
  indice,
  surChoix,
  surHaut,
}: {
  cible: Cible;
  indice: number;
  surChoix: (cible: Cible) => void;
  surHaut: () => void;
}) {
  const endroit = cible.chemin.slice(1).join(" · ");
  return (
    <li className={FILET_LIGNE}>
      <button
        type="button"
        id={`resultat-${indice}`}
        data-ancre={cible.ancre}
        onClick={() => surChoix(cible)}
        onKeyDown={(e) => toucheResultat(e, surHaut)}
        className={`${CORPS_LIGNE} w-full cursor-pointer rounded-md text-left transition-colors outline-none hover:bg-foreground/5 focus-visible:ring-[3px] focus-visible:ring-ring/50`}
      >
        <span className="min-w-0 flex-1 truncate max-sm:min-w-[45%] max-sm:whitespace-normal">{cible.nom}</span>
        <span className="flex min-w-0 max-w-[60%] shrink items-center gap-3 text-muted-foreground max-sm:max-w-none max-sm:basis-full max-sm:justify-end">
          {endroit && (
            <span className="min-w-0 truncate max-sm:whitespace-normal max-sm:text-right">
              {endroit}
            </span>
          )}
          <ChevronRight aria-hidden="true" className="size-4 shrink-0" />
        </span>
      </button>
    </li>
  );
}

const versLoupe = () => champLoupeVisible()?.focus();

/** Dans la liste des résultats, les flèches parcourent ; depuis le premier, la flèche du
 *  haut rend la main au champ — ou à la porte d'une liste imposée (`surHaut`). */
function toucheResultat(e: ToucheReact<HTMLButtonElement>, surHaut: () => void) {
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  e.preventDefault();
  const rang = Number(e.currentTarget.id.slice("resultat-".length));
  if (e.key === "ArrowUp" && rang === 0) {
    surHaut();
    return;
  }
  const voisin = rang + (e.key === "ArrowDown" ? 1 : -1);
  document.getElementById(`resultat-${voisin}`)?.focus();
}

const BOUTON_RETOUR =
  "-ml-2 mb-3 inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground dark:hover:bg-muted/60";

/** Les résultats, à la place de la page : le retour en haut, le titre et le compte, puis un
 *  groupe par entrée — son titre, et une ligne par réglage : son nom, et en gris l'endroit où
 *  il vit sous elle. Le vide dit ce qui a été cherché et propose d'effacer. Une liste imposée
 *  (les réglages modifiés, §40) donne son `titre` et sa porte de remontée `surHaut` : elle
 *  n'a jamais de vide. */
export function ResultatsRecherche({
  titre = "Search",
  mots,
  resultats,
  retour,
  surRetour,
  surEffacer,
  surChoix,
  surHaut = versLoupe,
}: {
  titre?: string;
  mots: string;
  resultats: Cible[];
  retour: string;
  surRetour: () => void;
  surEffacer: () => void;
  surChoix: (cible: Cible) => void;
  /** La flèche du haut depuis le premier résultat : par défaut, le champ de la loupe. */
  surHaut?: () => void;
}) {
  return (
    <section aria-labelledby="titre-recherche">
      <button type="button" onClick={surRetour} className={BOUTON_RETOUR}>
        <ChevronLeft aria-hidden="true" className="size-4" />
        {retour}
      </button>
      <div className="flex items-baseline justify-between gap-x-6">
        <h1 id="titre-recherche" className="text-[19px] font-bold tracking-tight">
          {titre}
        </h1>
        {resultats.length > 0 && (
          <p role="status" className="shrink-0 text-[12.5px] text-muted-foreground tabular-nums">
            {resultats.length} result{resultats.length > 1 ? "s" : ""}
          </p>
        )}
      </div>
      {resultats.length === 0 ? (
        <ul className="mt-6">
          <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
            <span
              role="status"
              className="min-w-0 flex-1 truncate max-sm:min-w-[45%] max-sm:whitespace-normal"
            >
              Nothing matches &quot;{mots.trim()}&quot;
            </span>
            <Button variant="outline" size="sm" onClick={surEffacer}>
              Clear
            </Button>
          </li>
        </ul>
      ) : (
        <ul className="mt-2">
          {groupesConsecutifs(resultats).map(({ entree, cibles, premier }) => (
            <li key={premier} className="mt-4 first:mt-1">
              <p id={`groupe-recherche-${premier}`} className={`${ETIQUETTE} mb-1`}>
                {entree}
              </p>
              <ul aria-labelledby={`groupe-recherche-${premier}`}>
                {cibles.map((cible, rang) => (
                  <LigneResultat
                    key={premier + rang}
                    cible={cible}
                    indice={premier + rang}
                    surChoix={surChoix}
                    surHaut={surHaut}
                  />
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** La cible du voyage d'un renvoi : la fiche qu'il nomme (`ecran`) s'ouvre comme un écran, le
 *  réglage de son ancre se lit dans la liste cherchée — tuiles des grilles comprises —, sinon
 *  l'entrée seule. */
export function cibleDuRenvoi(ligne: string, cible: CibleRenvoi, cherchables: Cible[]): Cible {
  if (cible.ecran) {
    return { nom: ligne, entree: cible.entree, ecran: cible.ecran, passage: { pli: "", avant: [] }, chemin: [] };
  }
  const connue = cible.ancre ? cherchables.find((c) => c.ancre === cible.ancre) : undefined;
  return connue ?? { nom: ligne, entree: cible.entree, chemin: [] };
}
