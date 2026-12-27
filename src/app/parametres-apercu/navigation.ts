"use client";
// La navigation des Paramètres : l'entrée ouverte, le pli ouvert, l'écran ouvert et la pile
// d'écrans, la recherche d'un réglage, l'écart à l'origine et l'attente — une seule fois, pour
// l'aperçu comme pour le panneau réel. La source dit ce qu'il y a à dessiner et où l'on va ;
// ce fichier dit où l'on est.
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import type { EcranDonnee } from "./donnees-types";
import { phraseRetablis, useListeEcarts, vueListe, type VueListe } from "./ecarts-origine";
import { EFFETS, avecMarque, entrerAttente, quitterAttente, sansCles, type Attente, type Effet } from "./effets";
import {
  cibleDuRenvoi,
  useAllerA,
  useRechercheReglages,
  type Cible,
  type Origine,
  type PileEcrans,
} from "./recherche-reglages";
import { ouvrirLaVoie } from "./recherche-tuiles";
import type { CibleRenvoi } from "./donnees-types";
import type { OutilsEntree, SourceParametres } from "./source";

/** Ce que dit le « ‹ Retour » : l'écran d'où l'on vient, sinon le pli de la
 *  liste — ou l'entrée quand elle est à plat (aucun pli ouvert). */
export function libelleRetour(
  pile: PileEcrans,
  origine: Origine | null,
  titreEntree: string,
  titres: { ecran: (id: string) => string | undefined; pli: (id: string) => string | undefined }
): string {
  const precedent = pile[pile.length - 1];
  if (precedent) return titres.ecran(precedent.ecran) ?? "";
  return titres.pli(origine?.pli ?? "") ?? titreEntree;
}

/** Une entrée qui s'ouvre repart du haut de sa page : le rail reste en vue quand la page défile
 *  (retouche du 26/12), un choix fait plus bas n'atterrit pas au milieu de l'entrée suivante. Une
 *  recherche qui s'ouvre y revient aussi — ses résultats se lisent depuis leur tête ; refermée,
 *  elle ne bouge pas la page. */
export function useRetourEnHaut(entree: string, rechercheOuverte: boolean) {
  const dejaOuverte = useRef(false);
  useEffect(() => {
    remonterEnHaut();
  }, [entree]);
  useEffect(() => {
    if (rechercheOuverte && !dejaOuverte.current) remonterEnHaut();
    dejaOuverte.current = rechercheOuverte;
  }, [rechercheOuverte]);
}

/** La fenêtre, puis le conteneur d'un dialogue : dans un `Dialog` Radix la fenêtre est verrouillée
 *  et ne défile plus — le panneau défile à sa place (l'attribut est posé par le dialogue). Sur la
 *  page d'aperçu, rien ne le porte : seul le premier appel a un effet. */
function remonterEnHaut() {
  window.scrollTo({ top: 0 });
  document.querySelector("[data-defilement-parametres]")?.scrollTo({ top: 0 });
}

/** L'état de navigation des Paramètres et ses gestes. La source est lue à chaque rendu : ses
 *  valeurs et ses écarts suivent l'état qu'elle porte. */
export function useNavigationParametres(source: SourceParametres, boutonRetour: RefObject<HTMLButtonElement | null>) {
  const [pli, setPli] = useState("");
  const [ecran, setEcran] = useState<string | null>(null);
  const [origine, setOrigine] = useState<Origine | null>(null);
  /** Les écrans d'où l'on vient quand une porte s'ouvre depuis un écran. */
  const [pile, setPile] = useState<PileEcrans>([]);
  /** Porte qui reçoit le focus au retour d'un écran. */
  const prochainFocus = useRef<string | null>(null);

  // L'écran dont un réglage a changé depuis son dernier « Save », l'attente des effets, la
  // confirmation d'un « Save » — lue sous le pied d'un écran — et la note du bas du volet.
  const [attentes, setAttentes] = useState<string[]>([]);
  const [attente, setAttente] = useState<Attente>({});
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  // L'entrée du rail ouverte.
  const [entree, setEntree] = useState(source.menu.hermes.id);
  // La recherche d'un réglage : ses mots et sa liste ; le voyage vers un réglage choisi.
  const recherche = useRechercheReglages(source.cherchables);
  useRetourEnHaut(entree, recherche.vue);
  const voyage = useAllerA({
    setEntree,
    setPli,
    setPile,
    setOrigine,
    setEcran,
    setConfirmation,
    setNote,
    effacerRecherche: recherche.effacer,
    ouvrirLaVoie: (cible) => ouvrirLaVoie(cible, source.etat),
  });
  /** L'ancre demandée par le dernier voyage (loupe, renvoi) : une entrée dessinée par un composant
   *  la reçoit (`SourceParametres.composants`) pour poser l'élément qui la portera. */
  const [ancreDemandee, setAncreDemandee] = useState<string | undefined>(undefined);
  function allerA(cible: Cible) {
    setAncreDemandee(cible.ancre);
    voyage.allerA(cible);
  }
  // La liste des réglages modifiés (§40) : ouverte depuis la ligne du bas.
  const listeEcarts = useListeEcarts();
  const ecarts = source.ecarts(entree, ecran);
  // Les écrans dessinés depuis leurs données, par id : une ligne dit si son écran a un « Save ».
  const ecrans: Record<string, EcranDonnee> = useMemo(
    () => Object.fromEntries(source.entrees.flatMap((e) => e.ecrans.map((donnee) => [donnee.id, donnee]))),
    [source.entrees]
  );

  /** Un réglage attend : l'effet se dit en bas du volet, pas sur la ligne. */
  function marquer(effet: Effet, id: string) {
    setAttente((a) => avecMarque(a, effet, id));
  }

  /** Une porte : la ligne ouvre son écran à la place de la liste. La note du bas
   *  appartient à la vue : elle ne suit pas d'un écran à l'autre. */
  function porteVers(id: string) {
    return {
      id,
      porte: () => {
        if (ecran) setPile((p) => [...p, { ecran, origine }]);
        setOrigine({ porte: id, pli });
        setConfirmation(null);
        setNote(null);
        setEcran(id);
      },
    };
  }

  /** Un renvoi mène à son réglage dans une autre entrée, par le voyage de la recherche : la voie
   *  s'ouvre, la ligne se met en vue et s'éclaire ; la fiche qu'il nomme s'ouvre comme un écran
   *  (`cibleDuRenvoi`). */
  function vers(ligne: string, cible: CibleRenvoi) {
    return () => allerA(cibleDuRenvoi(ligne, cible, source.cherchables));
  }

  function fermerEcran() {
    setNote(null);
    const precedent = pile[pile.length - 1];
    if (precedent) {
      setPile((p) => p.slice(0, -1));
      setOrigine(precedent.origine);
      setEcran(precedent.ecran);
      return;
    }
    setEcran(null);
    setConfirmation(null);
  }

  function retour() {
    prochainFocus.current = origine?.porte ?? null;
    fermerEcran();
  }

  /** Le rail ouvre une entrée : elle remplace le contenu du volet, plis fermés. */
  function choisirEntree(id: string) {
    setEntree(id);
    setAncreDemandee(undefined);
    recherche.effacer();
    listeEcarts.effacer();
    setPli("");
    setPile([]);
    setEcran(null);
    setConfirmation(null);
    setNote(null);
  }

  /** Ouvre un écran comme racine de son entrée : le « ‹ Retour » remonte à l'entrée,
   *  pas à l'écran d'où l'on vient — un objet ajouté depuis « Add provider or service » se lit depuis
   *  la grille. */
  function ouvrirSansPile(id: string) {
    setPile([]);
    setOrigine({ porte: id, pli });
    setConfirmation(null);
    setNote(null);
    setEcran(id);
  }

  function enregistrer(effet: Effet, id: string) {
    quitterAttente(setAttentes, id);
    marquer(effet, id);
    setConfirmation(`Saved — applied ${EFFETS[effet]}.`);
    source.surEnregistrement?.(effet, id);
  }

  /** « Rétablir » : chaque réglage modifié de la portée reprend son origine ; l'attente les oublie. */
  function retablir() {
    const cles = source.remettreOrigine(ecarts);
    setAttente((a) => sansCles(a, cles));
    setNote(phraseRetablis(ecarts.length));
  }

  /** L'état d'aperçu « moteur éteint » de l'entrée ouverte. */
  const moteurEteint = source.moteurEteint(entree);
  const moteurArrete = source.moteurArrete;

  /** Un réglage d'écran de données change : son « Save » ne s'allume qu'à l'écart (§55). */
  const salir = (id: string) => entrerAttente(setAttentes, id);

  /** Un réglage modifié choisi dans sa liste : le voyage de la recherche mène à sa ligne. */
  function allerAuModifie(cible: Cible) {
    listeEcarts.effacer();
    allerA(cible);
  }

  // Un écran ouvert prend le focus ; en revenant, il le rend à sa porte.
  useEffect(() => {
    if (ecran) boutonRetour.current?.focus();
  }, [ecran, boutonRetour]);

  useEffect(() => {
    if (!prochainFocus.current) return;
    const cible = prochainFocus.current;
    prochainFocus.current = null;
    document.getElementById(`porte-${cible}`)?.focus();
  }, [ecran]);

  // Échap remonte d'un cran, par le même chemin que le bouton « ‹ Retour ».
  // Un menu déroulant ouvert le garde pour lui : son événement est déjà pris
  // en charge.
  // La recherche ouverte garde Échap pour elle : elle se referme la première ; la liste
  // des réglages modifiés aussi (§40).
  useEffect(() => {
    if (!ecran || recherche.vue || listeEcarts.ouverte) return;
    const surTouche = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      boutonRetour.current?.click();
    };
    window.addEventListener("keydown", surTouche);
    return () => window.removeEventListener("keydown", surTouche);
  }, [ecran, recherche.vue, listeEcarts.ouverte, boutonRetour]);

  useEffect(() => {
    if (!note) return;
    const minuteur = setTimeout(() => setNote(null), 6000);
    return () => clearTimeout(minuteur);
  }, [note]);

  const outils: OutilsEntree = {
    etat: source.etat,
    ecrans,
    porteVers,
    vers,
    marquer,
    confirmer: setNote,
    enregistrer,
    ouvrir: ouvrirSansPile,
    fermer: fermerEcran,
    moteurEteint,
    moteurArrete,
    enAttente: (id) => attentes.includes(id),
    salir,
  };
  const ecranOuvert = ecran ? source.ecranDe(ecran, outils) : null;
  const libelle = libelleRetour(pile, origine, source.titreDeEntree(entree), {
    ecran: source.titreDeEcran,
    pli: source.titreDePli,
  });
  const vue: VueListe | null = vueListe({
    recherche: { ...recherche, choisir: allerA },
    modifies: {
      ouverte: listeEcarts.ouverte,
      resultats: ecarts,
      fermer: listeEcarts.fermer,
      choisir: allerAuModifie,
    },
    retour: libelle,
  });

  return {
    entree,
    pli,
    setPli,
    ancreDemandee,
    ecran,
    outils,
    ecranOuvert,
    vue,
    libelle,
    recherche,
    listeEcarts,
    ecarts,
    attente,
    note,
    confirmation,
    choisirEntree,
    retour,
    retablir,
  };
}

/** L'état de la navigation, tel que le hook le rend : un dialogue qui garde Échap (Radix l'attrape
 *  au document avant React) le lit pour remonter d'un cran — loupe, écarts, écran — avant de fermer. */
export type EtatParametres = ReturnType<typeof useNavigationParametres>;

/** Publie l'état de navigation dans la ref d'un dialogue, à chaque rendu — dans un effet, jamais
 *  pendant le rendu (règle react-hooks/refs). Sans ref (la page d'aperçu), rien ne se passe. */
export function usePublicationNavigation(
  nav: EtatParametres,
  navigationRef: RefObject<EtatParametres | null> | undefined
) {
  useEffect(() => {
    if (navigationRef) navigationRef.current = nav;
  }, [nav, navigationRef]);
}
