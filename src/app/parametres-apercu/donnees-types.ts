// Types des dix entrées du rail dessinées depuis des données (page d'aperçu
// de l'écran Paramètres). Aucune donnée réelle : vue de conception.
// La ligne garde sa règle (design/parametres-v7/DESIGN-EPURE.md) : un nom, et
// UNE chose à droite — une valeur grise, une commande ou une flèche. L'effet
// d'un réglage (`attend`) ne s'écrit jamais sur la ligne : il se dit en bas du
// volet quand le réglage est touché.

import type { ComponentType } from "react";

/** Ce qu'un réglage attend : dit en bas du volet, jamais sur la ligne. */
export type EffetAttente = "redemarrage" | "conversation" | "session";

/** L'exception, et elle seule, a une couleur — toujours avec un mot (DESIGN-EPURE E5). */
export type Exception = "erreur" | "action";
/** L'exception d'un pli, fixe ou déduite de l'état : « Update available » prend l'orange, « Up to date »
 *  après « Reload the page » ne le garde pas. */
export type ExceptionDerivee = Exception | ((etat: EtatLecture) => Exception | undefined);

/** Ce que retient l'état local d'une entrée, ligne par ligne. */
export type Valeur = string | number | boolean | string[];

/** Une option d'un menu : un libellé qui est aussi la valeur (l'aperçu), ou une valeur réelle
 *  (l'id d'un projet, d'un mode, d'un tri) et son libellé d'écran — l'état retient la valeur,
 *  la ligne montre le libellé. */
export type OptionChoix = string | { valeur: string; libelle: string };
export const valeurDOption = (option: OptionChoix) => (typeof option === "string" ? option : option.valeur);
export const libelleDOption = (option: OptionChoix) => (typeof option === "string" ? option : option.libelle);

/** Ce qu'une donnée lit de l'état de la page : ses clés, rien d'autre. */
export type EtatLecture = { lire(cle: string): unknown };

/** L'état lu par un bloc dessiné à la main sous les lignes d'un groupe (le fil d'une mise à jour) :
 *  il y pose la fin de son geste, le reste de l'entrée en déduit. */
export type EtatComplement = EtatLecture & { changer(cle: string, valeur: boolean): void };

/** Une valeur qui se déduit de l'état, jamais recopiée à côté de lui (« Skills modified by you »). */
export type ValeurDerivee = string | ((etat: EtatLecture) => string | undefined);

/** Ce qu'un geste d'écran reçoit : les clés lues, et de quoi en poser une (installer, créer). */
export type EtatPage = EtatLecture & { changer(cle: string, valeur: Valeur): void };

/** Ce qu'un geste asynchrone reçoit pour dire son résultat une fois la porte passée — la note du
 *  volet, par le même chemin que `confirme`. */
export type PorteNote = { confirmer(message: string): void };

type BaseLigne = {
  nom: string;
  /** La clé réelle du réglage (clé du registre client, clé serveur, sous-clé d'un JSON, id d'un
   *  tableau) : l'état la retient telle quelle. Absente, la clé reste positionnelle
   *  (`cleDe(pli, groupe, rang)`) — une ligne d'exemple. Deux lignes d'une même entrée ne la
   *  partagent jamais : un réglage vit à un endroit (garde `clesEnDouble`). */
  cle?: string;
  attend?: EffetAttente;
  /** Le nom d'un interrupteur du même groupe, dans un pli : éteint, la ligne
   *  est inerte — grisée, sa commande désactivée (« Délai d'archivage » sans
   *  « Archivage automatique », 303). */
  selon?: string;
  /** Un champ de formulaire, pas un réglage : ni point gris, ni compte « N settings changed », ni
   *  « Restore », et la loupe ne le cherche pas (« Source » de « Create a skill »). */
  formulaire?: boolean;
  /** Le nom se dit en entier : il se replie au lieu d'être coupé d'une ellipse — la phrase d'un
   *  changement dans un changelog, pas un libellé de réglage (DESIGN-EPURE §65). */
  entier?: boolean;
  /** La ligne ne se montre que si sa condition tient — le dossier quand « Source » dit « A folder » ;
   *  cachée, elle garde son rang et sa clé. */
  si?: (etat: EtatLecture) => boolean;
  /** Une valeur qui demande l'œil : « erreur » prend la couleur d'erreur du dépôt, « action » l'orange de la marque. */
  exception?: Exception;
  /** Le sujet d'un skill (sa catégorie) : lu par le filtre d'un écran, jamais dessiné
   *  sur la ligne. Un skill sans catégorie porte « Sans catégorie » — l'option du
   *  filtre qui les retrouve. */
  categorie?: string;
  /** Les mots d'une autre maison qui désignent le même réglage (le registre réel dit « Debate rounds ») :
   *  la loupe les cherche, jamais l'écran ne les montre. */
  alias?: string[];
  /** Un mot sous la ligne, pour ce qu'elle ne dit pas (« {tours} » d'une consigne). */
  note?: string;
  /** La commande écrit chez le service ou le moteur (effacer, nettoyer) : aperçu « Engine off », elle attend —
   *  grisée et sourde comme chez Skills ; l'export, lecture du poste, reste vif. */
  ecrit?: boolean;
  /** La valeur d'origine du réglage (DESIGN-EPURE §40) : absente, la valeur de l'exemple EST
   *  l'origine ; présente, l'exemple s'en écarte — un point gris dans la marge de la ligne, et
   *  la ligne du bas dit l'écart. « Rétablir » rend l'origine. */
  origine?: string | number | boolean;
};

export type LigneDonnee =
  /** Un nom et une valeur grise, quatre mots au plus. */
  | (BaseLigne & { kind: "valeur"; valeur: ValeurDerivee })
  | (BaseLigne & { kind: "interrupteur"; valeur: boolean })
  /** Un menu qui montre la valeur en cours ; les options se déduisent de l'état quand une autre ligne
   *  en retire (les deux voix de Compare ne prennent jamais le même modèle). */
  | (BaseLigne & { kind: "choix"; valeur: string; options: OptionChoix[] | ((etat: EtatLecture) => OptionChoix[]); placement?: string })
  /** Deux ou trois choix qu'on bascule souvent. */
  | (BaseLigne & { kind: "segmente"; valeur: string; options: string[] })
  /** Valeur bornée, pas à pas : − la valeur +. L'unité vit dans le nom. */
  | (BaseLigne & { kind: "compteur"; valeur: number; min: number; max: number; pas?: number })
  /** Un curseur et sa valeur ; l'unité est affichée. */
  | (BaseLigne & { kind: "curseur"; valeur: number; min: number; max: number; pas?: number; unite: string })
  /** Un champ d'une ligne ; `masque` pour ce qui ne se lit jamais en clair,
   *  `court` pour un nombre, `lignes` (plus de 1) pour une zone de texte — alors `max` borne
   *  la saisie et dit le compte « N / max », et `reset` pose un « Reset » qui rend l'origine. */
  | (BaseLigne & {
      kind: "texte";
      valeur: string;
      placement?: string;
      masque?: boolean;
      court?: boolean;
      lignes?: number;
      max?: number;
      reset?: boolean;
    })
  /** Une commande : après le geste, la ligne dit `apres` (valeur) ou le volet dit `confirme` ;
   *  son nom peut suivre (`nomApres` : « 2.3 → 2.4 » devient « 2.4 »), et le geste peut poser
   *  une clé d'état (`marque`) qu'une autre annonce lit. `action` : le geste réel, avec l'état. */
  | (BaseLigne & {
      kind: "bouton";
      libelle: string;
      apres?: string;
      confirme?: string;
      nomApres?: string;
      marque?: string;
      /** Le geste réel d'une commande de ligne ; il reçoit le volet pour dire un résultat qui
       *  dépend de sa porte (« Preset "X" created », ou le refus du service). */
      action?: (etat: EtatPage, outils?: PorteNote) => void;
    })
  /** La ligne ouvre un écran à la place de la liste ; `actif` en fait une ligne
   *  d'objet : le nom ouvre la fiche, l'interrupteur active le skill. */
  | (BaseLigne & { kind: "porte"; valeur?: ValeurDerivee; ecran: string; actif?: boolean })
  /** La ligne mène à un réglage d'une autre entrée — un lien, jamais un réglage répété
   *  (DESIGN-EPURE §14) : `cible` dit la place en mots, `entree` l'entrée, `ancre` la ligne ou
   *  le pli que le voyage met en vue ; sans `valeur`, la place se lit à droite de la ligne. */
  /** `selonEtat` : la cible se déduit de l'état (« Open its page » mène à la fiche du fournisseur ouvert). */
  | (BaseLigne & { kind: "renvoi"; valeur?: string; cible: string; selonEtat?: (etat: EtatLecture) => CibleRenvoi } & CibleRenvoi);

/** Où mène un renvoi : l'entrée, et l'id de la ligne ou du pli à mettre en vue — absent,
 *  l'entrée entière s'ouvre ; `ecran`, la fiche qu'il ouvre à la place de la liste. */
export type CibleRenvoi = { entree: string; ancre?: string; ecran?: string };

/** Une ligne d'une liste simple : un nom, un état ; `ecran` en fait une porte. */
export type ElementListe = { nom: string; etat: string; ecran?: string };

export type LigneAjout = BaseLigne & {
  kind: "ajout";
  /** Le texte attendu dans le champ. */
  placement: string;
  /** L'unique action de la liste. */
  libelle: string;
  /** L'état d'un élément ajouté. */
  etat: string;
  /** Ce que dit la liste vide. */
  vide?: string;
  elements?: ElementListe[];
  /** Un élément ajouté ouvre sa fiche : `ecran` la choisit d'après le nom saisi ; `cle` retient
   *  lequel est ouvert — la fiche la lit. */
  fiche?: { ecran: (nom: string) => string; cle: string };
};

/** Une ligne d'écran : les mêmes lignes que dans un pli, plus l'ajout d'une liste simple. */
export type LigneEcran = LigneDonnee | LigneAjout;

/** Un groupe de lignes d'un pli ; `note` se lit sous ses lignes (la règle du Conseil, qui n'est pas un réglage). */
export type GroupeDonnee = {
  libelle?: string;
  lignes: LigneDonnee[];
  note?: string;
  /** Un bloc dessiné à la main sous les lignes (une séquence minutée que le modèle de données ne dit pas). */
  complement?: ComponentType<{ etat: EtatComplement }>;
};

/** Un groupe d'écran ; `sousGroupes` range ses lignes par projet (skills créés
 *  pour un projet, DESIGN-EPURE §16) ; `ferme` en fait un pli fermé au repos,
 *  dont `valeur` dit ce qu'il contient (le groupe « Moteur » des skills). */
export type GroupeEcran = {
  libelle?: string;
  lignes: LigneEcran[];
  sousGroupes?: { libelle: string; lignes: LigneEcran[] }[];
  ferme?: boolean;
  valeur?: string;
  /** Un bloc dessiné à la main sous les lignes (la liste des documents générés par projet,
   *  DESIGN-EPURE §67) ; un groupe qui n'a que lui se montre quand même. */
  complement?: ComponentType<{ etat: EtatComplement }>;
};

export type PliDonnee = {
  id: string;
  titre: string;
  /** Ce que le pli fermé annonce : une valeur, ou ce que l'état en déduit (« 4 turns », « Web AI chat »). */
  valeur: ValeurDerivee;
  /** Dans une entrée à plat, reste un pli fermé, en bas de l'entrée. */
  avance?: boolean;
  /** Le titre ouvre un écran au lieu de se déplier — `groupes` est alors vide : même titre
   *  qu'un pli fermé, la flèche › des lignes qui ouvrent (DESIGN-EPURE §68). */
  ecran?: string;
  /** Dans une entrée à plat, le titre se pose en tête de sa liste, de la classe d'un titre de
   *  pli, avec sa valeur à droite — au lieu d'une étiquette en capitales (DESIGN-EPURE §68). */
  entete?: boolean;
  exception?: ExceptionDerivee;
  groupes: GroupeDonnee[];
};

export type BoutonPied = {
  libelle: string;
  variante: "plein" | "contour";
  /** Message du bas du volet après le geste — ou ce qu'il dit de l'état (le nom du skill créé). */
  apres?: string | ((etat: EtatLecture) => string);
  /** Le geste attend : « Enregistrer » le dit. */
  attend?: EffetAttente;
  /** Le geste vaut pour chaque commande de l'écran. */
  tout?: boolean;
  /** Le geste pose une clé d'état qu'une autre annonce lit (la mise à jour faite). */
  marque?: string;
  /** La commande ne se montre que si sa condition tient : « Roll back » après une mise à jour. */
  si?: (etat: EtatLecture) => boolean;
  /** Ce que le geste fait dans la page — installe le skill, le crée — avant sa note. */
  action?: (etat: EtatPage, ecran: EcranDonnee, outils?: PorteNote) => void;
  /** Après son geste, la commande ouvre un écran (« Create a preset » ouvre le formulaire). */
  ouvre?: string;
  /** Ce qui refuse le geste : le mot du refus sous les lignes, à la couleur d'erreur ; effacé à la frappe. */
  refus?: (etat: EtatLecture) => string | null;
  /** « Save » ne s'allume qu'à l'écart : gris au repos, plein après un changement, gris de nouveau
   *  après l'enregistrement (DESIGN-EPURE §55). */
  queSiEcart?: boolean;
  /** Le geste écrit chez le service ou le moteur : aperçu « Engine off », il attend. */
  ecrit?: boolean;
};

/** Un écran derrière une porte : des lignes de réglage. Une liste simple n'a
 *  que des valeurs et un ajout. */
export type EcranDonnee = {
  id: string;
  titre: string;
  /** Le contenu d'une fiche (ce que fait un skill du catalogue) — pas l'explication d'un libellé. */
  resume?: string;
  /** État dit sous les lignes. */
  note?: string;
  /** Un champ de recherche au-dessus des lignes, qui filtre sur leur nom. */
  recherche?: string;
  /** Un filtre au-dessus des lignes : un menu qui restreint la liste à une
   *  valeur de `categorie` (le sujet d'un skill) ; `defaut` vaut « toutes ». */
  filtre?: { nom: string; options: string[]; defaut: string };
  /** La taille de la liste réelle : la note dit alors « N affichés sur total »,
   *  N se comptant sur ce que la recherche et le filtre laissent voir. */
  total?: number;
  groupes: GroupeEcran[];
  pied?: BoutonPied[];
};

/** Les écrans d'une entrée dont la grille EST l'entrée (Skills, DESIGN-EPURE §24) : une ligne de liens
 *  à droite du titre, plus de liste devant la grille. `valeur` est l'exception — la seule en couleur. */
export type LienEcran = {
  nom: string;
  valeur?: string;
  exception?: Exception;
  ecran: string;
  /** La valeur et sa couleur se déduisent de l'état (« Updates · 1 available », puis « Up to date »). */
  annonce?: (etat: EtatLecture) => { valeur?: string; exception?: Exception };
};

export type EntreeDonnees = {
  id: string;
  titre: string;
  /** Liste à plat (DESIGN-EPURE §6) : les réglages visibles sans clic, en groupes. */
  plat?: boolean;
  /** Les autres écrans de l'entrée, sur la ligne du titre quand sa grille est l'entrée. */
  liens?: LienEcran[];
  plis: PliDonnee[];
  ecrans: EcranDonnee[];
  /** Écrans restés « pas encore dessiné » : leur titre. */
  ecransNonDessines: Record<string, string>;
};
