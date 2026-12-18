// Types des neuf entrées du rail dessinées depuis des données (page d'aperçu
// de l'écran Paramètres). Aucune donnée réelle : vue de conception.
// La ligne garde sa règle (design/parametres-v7/DESIGN-EPURE.md) : un nom, et
// UNE chose à droite — une valeur grise, une commande ou une flèche. L'effet
// d'un réglage (`attend`) ne s'écrit jamais sur la ligne : il se dit en bas du
// volet quand le réglage est touché.

/** Ce qu'un réglage attend : dit en bas du volet, jamais sur la ligne. */
export type EffetAttente = "redemarrage" | "conversation" | "session";

/** L'exception, et elle seule, a une couleur — toujours avec un mot (DESIGN-EPURE E5). */
export type Exception = "erreur" | "action";

/** Ce que retient l'état local d'une entrée, ligne par ligne. */
export type Valeur = string | number | boolean | string[];

type BaseLigne = {
  nom: string;
  attend?: EffetAttente;
  /** Le nom d'un interrupteur du même groupe, dans un pli : éteint, la ligne
   *  est inerte — grisée, sa commande désactivée (« Délai d'archivage » sans
   *  « Archivage automatique », 303). */
  selon?: string;
  /** Une valeur qui demande l'œil : « erreur » prend la couleur d'erreur du dépôt, « action » l'orange de la marque. */
  exception?: Exception;
  /** Le sujet d'un skill (sa catégorie) : lu par le filtre d'un écran, jamais dessiné
   *  sur la ligne. Un skill sans catégorie porte « Sans catégorie » — l'option du
   *  filtre qui les retrouve. */
  categorie?: string;
  /** La valeur d'origine du réglage (DESIGN-EPURE §40) : absente, la valeur de l'exemple EST
   *  l'origine ; présente, l'exemple s'en écarte — un point gris dans la marge de la ligne, et
   *  la ligne du bas dit l'écart. « Rétablir » rend l'origine. */
  origine?: string | number | boolean;
};

export type LigneDonnee =
  /** Un nom et une valeur grise, quatre mots au plus. */
  | (BaseLigne & { kind: "valeur"; valeur: string })
  | (BaseLigne & { kind: "interrupteur"; valeur: boolean })
  /** Un menu qui montre la valeur en cours. */
  | (BaseLigne & { kind: "choix"; valeur: string; options: string[]; placement?: string })
  /** Deux ou trois choix qu'on bascule souvent. */
  | (BaseLigne & { kind: "segmente"; valeur: string; options: string[] })
  /** Valeur bornée, pas à pas : − la valeur +. L'unité vit dans le nom. */
  | (BaseLigne & { kind: "compteur"; valeur: number; min: number; max: number; pas?: number })
  /** Un curseur et sa valeur ; l'unité est affichée. */
  | (BaseLigne & { kind: "curseur"; valeur: number; min: number; max: number; pas?: number; unite: string })
  /** Un champ d'une ligne ; `masque` pour ce qui ne se lit jamais en clair,
   *  `court` pour un nombre, `lignes` (plus de 1) pour une zone de texte. */
  | (BaseLigne & {
      kind: "texte";
      valeur: string;
      placement?: string;
      masque?: boolean;
      court?: boolean;
      lignes?: number;
    })
  /** Une commande : après le geste, la ligne dit `apres` (valeur) ou le volet dit `confirme`. */
  | (BaseLigne & { kind: "bouton"; libelle: string; apres?: string; confirme?: string })
  /** La ligne ouvre un écran à la place de la liste ; `actif` en fait une ligne
   *  d'objet : le nom ouvre la fiche, l'interrupteur active le skill. */
  | (BaseLigne & { kind: "porte"; valeur?: string; ecran: string; actif?: boolean })
  /** La ligne mène à une autre section : la cible se dit dans une note du bas du volet. */
  | (BaseLigne & { kind: "renvoi"; valeur?: string; cible: string });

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
};

/** Une ligne d'écran : les mêmes lignes que dans un pli, plus l'ajout d'une liste simple. */
export type LigneEcran = LigneDonnee | LigneAjout;

export type GroupeDonnee = { libelle?: string; lignes: LigneDonnee[] };

/** Un groupe d'écran ; `sousGroupes` range ses lignes par projet (skills créés
 *  pour un projet, DESIGN-EPURE §16) ; `ferme` en fait un pli fermé au repos,
 *  dont `valeur` dit ce qu'il contient (le groupe « Moteur » des skills). */
export type GroupeEcran = {
  libelle?: string;
  lignes: LigneEcran[];
  sousGroupes?: { libelle: string; lignes: LigneEcran[] }[];
  ferme?: boolean;
  valeur?: string;
};

export type PliDonnee = {
  id: string;
  titre: string;
  valeur: string;
  /** Dans une entrée à plat, reste un pli fermé, en bas de l'entrée. */
  avance?: boolean;
  exception?: Exception;
  groupes: GroupeDonnee[];
};

export type BoutonPied = {
  libelle: string;
  variante: "plein" | "contour";
  /** Message du bas du volet après le geste. */
  apres?: string;
  /** Le geste attend : « Enregistrer » le dit. */
  attend?: EffetAttente;
  /** Le geste vaut pour chaque commande de l'écran. */
  tout?: boolean;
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
export type LienEcran = { nom: string; valeur?: string; exception?: Exception; ecran: string };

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
