// Données des deux entrées du groupe « Ajouts » : Skills, Providers. L'entrée « Connectors »
// n'y est plus (281) : l'application réelle ne l'a pas — l'ajout d'un outil ou d'un serveur vit
// dans « Outils & extensions » ; les comptes ne sont pas dessinés.
// Contenu repris de la maquette de référence (design/parametres-v6/05-trois-familles.html)
// et de l'arbre v4 (design/parametres-v7/ARBORESCENCE-PARAMETRES-v4.md) : aucun
// réglage perdu, mais sur la ligne « nom + une chose à droite ». Un réglage n'a
// qu'une maison : les clés, les fournisseurs, les services et les chats du web
// vivent dans Providers, nulle part ailleurs. Données fictives.
// Les gestes de Skills écrivent dans l'état de la page (DESIGN-EPURE §57) : installer ou créer
// un skill ajoute sa carte à la grille, une mise à jour faite éteint « 1 available » et le point
// du rail, le compte des skills modifiés se lit sur les textes enregistrés — rien n'est recopié.
import type { EcranDonnee, EntreeDonnees, EtatLecture, EtatPage, Exception } from "./donnees-types";
import { ecrireJson, lueJson, lueListe, sourceProvidersDe, type EtatPartage } from "./donnees-providers";
import { OUTILS } from "./donnees-outils";

// ── Skills ────────────────────────────────────────────────────────────────
// Arbre : Installed, Skill catalog (ex-Discover), Create, Updates, Maintenance, Sources & bundles.
// L'entrée s'ouvre sur sa GRILLE comme Providers — un seul chemin pour le même genre
// d'entrée (DESIGN-EPURE §24) : « Skill catalog » est la porte en haut à droite de la grille,
// les autres écrans tiennent sur une ligne de liens à droite du titre. Plus de liste
// devant 230 objets : « Installés » n'était qu'un clic de plus. Chaque tuile s'OUVRE
// sur sa fiche (explorateur-skills.tsx). « Avancé » est un écran derrière son lien :
// un pli sous soixante rangées de tuiles ne se trouve pas.

/** L'état que l'aperçu montre des deux grilles — la passe des états (DESIGN-EPURE §24) : le
 *  sélecteur du pied de page le règle ; le vrai panneau, lui, le lira de ses appels. */
export const cleEtatApercu = "apercu:etat";
export type EtatEcran = "normal" | "chargement" | "vide" | "erreur" | "moteur-eteint" | "premier-demarrage";
/** La propriété par laquelle un état dit quelle SOURCE de skills il porte (le panneau réel :
 *  la sienne, alimentée par le moteur). Absente, c'est l'état de la démonstration et ses
 *  tables. La loupe (recherche-tuiles.ts) et les liens de l'entrée lisent ainsi la vraie
 *  liste sans connaître la source. */
export const SOURCE_SKILLS: unique symbol = Symbol("source-skills");
/** Ce que les liens de l'entrée et la loupe lisent d'une source de skills ; la grille et les
 *  fiches (explorateur-skills.tsx) en demandent plus — les gestes. */
export type SourceSkillsLecture = {
  liste(): SkillApercu[];
  ecran(): EtatEcran;
  /** Combien de skills l'utilisatrice a modifiés ; null tant que la source ne le sait pas. */
  modifies(): number | null;
  annonceUpdates(): { valeur?: string; exception?: Exception };
};
type EtatPorteur = EtatLecture & { [SOURCE_SKILLS]?: SourceSkillsLecture };
export const sourceSkillsDe = (etat: EtatLecture): SourceSkillsLecture | undefined => (etat as EtatPorteur)[SOURCE_SKILLS];

/** L'état d'écran en cours ; « normal » quand le sélecteur n'en a pas posé. La source qui
 *  porte l'état (skills, sinon providers) le dit la première : ses états sont les siens. */
export const etatEcran = (etat: EtatLecture): EtatEcran => {
  const source = sourceSkillsDe(etat) ?? sourceProvidersDe(etat);
  if (source) return source.ecran();
  const valeur = etat.lire(cleEtatApercu);
  return typeof valeur === "string" ? (valeur as EtatEcran) : "normal";
};
/** Le moteur ne répond pas : la liste reste lisible, ses gestes d'écriture attendent. */
export const testsInactifs = (etat: EtatLecture) => etatEcran(etat) === "moteur-eteint";
/** Providers sans un seul fournisseur : le parcours guidé prend l'écran. */
export const estParcours = (ecran: EtatEcran) => ecran === "vide" || ecran === "premier-demarrage";

/** Un skill installé de l'aperçu : sa fiche se dessine depuis cette ligne. */
export type SkillApercu = {
  nom: string;
  resume: string;
  /** « À toi », « Catalogue », « Moteur ». */
  origine: string;
  categorie: string;
  /** Le dossier sous le dossier des skills, tel qu'il apparaîtrait sur le disque. */
  dossier: string;
  /** D'où il a été importé du catalogue (Skills Hub) : officiel ou communauté. */
  provenance?: Provenance;
  /** Combien de fois ce skill a servi — 0 : jamais (tout ce que le moteur connaît : un compte,
   *  pas une date). Sert au TRI de la grille, et la fiche le dit (« 3 uses »). */
  utilisations: number;
  actif: boolean;
  /** Fourni avec Hermes : il se désactive, ne se supprime pas. */
  moteur?: boolean;
  /** Une modification déjà enregistrée : le texte diffère de l'origine — d'où « Restore original ». */
  modifie?: string;
};

export const SKILLS_INSTALLES: SkillApercu[] = [
  { nom: "revue-de-code", resume: "Review a diff before shipping: bugs, security, conventions.", origine: "À toi", categorie: "software-development", dossier: "software-development/revue-de-code", utilisations: 9, actif: true },
  { nom: "resume-de-reunion", resume: "Turn meeting notes into decisions, owners and deadlines.", origine: "À toi", categorie: "productivity", dossier: "productivity/resume-de-reunion", utilisations: 12, actif: true },
  { nom: "veille-actualites", resume: "Monitor a few sources and produce a dated summary.", origine: "À toi", categorie: "research", dossier: "research/veille-actualites", utilisations: 4, actif: true },
  { nom: "plan-editorial", resume: "Maintain a publishing calendar and suggest topics.", origine: "À toi", categorie: "creative", dossier: "creative/plan-editorial", utilisations: 1, actif: false },
  { nom: "brouillons", resume: "Rough notes dumped in as they come, to sort out someday.", origine: "À toi", categorie: "Sans catégorie", dossier: "brouillons", utilisations: 2, actif: true },
  { nom: "excalidraw", resume: "Draw diagrams by hand.", origine: "Catalogue", provenance: "Official", categorie: "creative", dossier: "creative/excalidraw", utilisations: 0, actif: true },
  { nom: "llama-cpp", resume: "Run a local model in GGUF format.", origine: "Catalogue", provenance: "Official", categorie: "mlops", dossier: "mlops/inference/llama-cpp", utilisations: 1, actif: true },
  { nom: "huggingface-hub", resume: "Search, download and publish models.", origine: "Catalogue", provenance: "Community", categorie: "mlops", dossier: "mlops/huggingface-hub", utilisations: 1, actif: true },
  { nom: "weights-and-biases", resume: "Track training experiments.", origine: "Catalogue", provenance: "Community", categorie: "mlops", dossier: "mlops/evaluation/weights-and-biases", utilisations: 0, actif: false },
  { nom: "docx", resume: "Create, read and edit Word documents.", origine: "Moteur", categorie: "productivity", dossier: "productivity/docx", utilisations: 20, actif: true, moteur: true, modifie: "Added: check the tables before saving." },
  { nom: "pdf", resume: "Read, create, merge and fill in PDFs.", origine: "Moteur", categorie: "productivity", dossier: "productivity/pdf", utilisations: 18, actif: true, moteur: true },
  { nom: "xlsx", resume: "Create, read and edit Excel workbooks.", origine: "Moteur", categorie: "productivity", dossier: "productivity/xlsx", utilisations: 11, actif: true, moteur: true },
  { nom: "arxiv", resume: "Search papers on arXiv.", origine: "Moteur", categorie: "research", dossier: "research/arxiv", utilisations: 2, actif: true, moteur: true },
];

/** La provenance d'un skill importé du catalogue — sa source au Skills Hub —, dans
 *  l'ordre où on la lit : l'officiel d'abord, la communauté ensuite. */
export const PROVENANCES = ["Official", "Community"] as const;
export type Provenance = (typeof PROVENANCES)[number];

/** Les catégories du filtre : les sujets réels du profil, par volume. */
export const CATEGORIES_SKILL = [
  "software-development",
  "productivity",
  "creative",
  "research",
  "mlops",
  "meta",
  "github",
  "media",
  "web",
  "Sans catégorie",
];

/** Les trois maisons d'un skill : leur nom À L'ÉCRAN (vocabulaire app friendly, 11/12),
 *  ce que dit la fiche, et leur volume réel. La clé reste celle des données. Un seul mot
 *  pour ce que Hermes fournit : « Built-in » — le groupe, la fiche et sa note. La maison
 *  « By project » de l'aperçu est partie au lot 4d : le moteur ne donne aucun dossier de
 *  travail aux sessions, donc aucun skill de projet (07 §5). */
export const ORIGINES = [
  { cle: "À toi", nom: "My skills", source: "My skills", compte: 162, replie: false },
  // « Importé » (le catalogue d'où l'on tire un skill) et « Intégrés » se regardent
  // rarement : leurs maisons s'ouvrent repliées sous « Tout » (DESIGN-EPURE §24, lot 3).
  { cle: "Catalogue", nom: "Imported", source: "Imported", compte: 4, replie: true },
  { cle: "Moteur", nom: "Built-in", source: "Built-in", compte: 64, replie: true },
] as const;

/** La clé de l'état d'un skill (activé, désactivé) : la fiche la règle, la grille la lit. */
export const cleActif = (nom: string) => `skills:actif:${nom}`;

/** La clé d'un skill désinstallé depuis l'aperçu : sa tuile part, les comptes baissent. */
export const cleRetire = (nom: string) => `skills:retire:${nom}`;
/** Les deux filtres de la grille, dans l'état de la page : la maison choisie sous « Show » et
 *  le sujet. La loupe du rail les remet quand elle mène à une tuile qu'ils cacheraient. */
export const cleFiltreOrigine = "skills:origine";
export const cleFiltreSujet = "skills:sujet";
/** Une grille se parcourt par 50 tuiles : la suite se demande d'un clic. */
export const PAR_PAGE = 50;
/** Les deux clés d'une maison de la grille, dans l'état de la page : dépliée (Imported et
 *  Built-in partent repliées), et combien de tuiles elle montre. Aller voir une fiche et
 *  revenir les rend telles quelles. */
export const cleDepliee = (maison: string) => `skills:deplie:${maison}`;
export const cleLimite = (maison: string) => `skills:limite:${maison}`;

// ── Les skills ajoutés depuis l'aperçu : installés du catalogue, créés ici ──────
// Même rangement que les objets de Providers (donnees-providers.ts) : la liste des noms sous
// une clé, chaque skill en JSON sous la sienne. La grille, les comptes et la fiche les lisent.

/** Les skills ajoutés à l'aperçu (installés, créés) : leurs noms. */
export const cleAjoutes = "skills:ajoutes";
const cleAjout = (nom: string) => `skills:ajout:${nom}`;

/** Les skills ajoutés et toujours là. */
export const ajoutes = (etat: EtatLecture): SkillApercu[] =>
  lueListe(etat, cleAjoutes)
    .map((nom) => lueJson<SkillApercu>(etat, cleAjout(nom)))
    .filter((skill): skill is SkillApercu => skill !== undefined);

/** Tout ce que la grille peut montrer : ce que la source de l'état tient, sinon l'échantillon
 *  et les ajouts de l'aperçu. */
export const skillsTous = (etat: EtatLecture): SkillApercu[] => sourceSkillsDe(etat)?.liste() ?? [...SKILLS_INSTALLES, ...ajoutes(etat)];

/** Le skill de ce nom — de l'échantillon ou ajouté depuis l'aperçu. */
export const skillDe = (nom: string, etat: EtatLecture) => skillsTous(etat).find((s) => s.nom === nom);

/** Installe ou crée : la carte entre dans la grille sous sa maison. Un nom déjà là n'entre
 *  pas deux fois. */
export function ajouterSkill(etat: EtatPartage, skill: SkillApercu): boolean {
  if (skillsTous(etat).some((s) => s.nom === skill.nom)) return false;
  ecrireJson(etat, cleAjout(skill.nom), skill);
  etat.changer(cleAjoutes, [...lueListe(etat, cleAjoutes), skill.nom]);
  return true;
}

/** Les sujets à l'écran — le mot de l'utilisatrice, jamais la clé du dossier (DESIGN-EPURE
 *  §24, lot 4 : « Sujet : productivity », « mlops »). Les clés des données ne changent pas. */
export const NOMS_SUJETS: Record<string, string> = {
  "software-development": "Software development",
  productivity: "Productivity",
  creative: "Creative",
  research: "Research",
  mlops: "AI & models",
  meta: "Agent & skills",
  github: "GitHub",
  media: "Media",
  web: "Web",
  "note-taking": "Note-taking",
  "Sans catégorie": "No topic",
};

/** Le nom d'un sujet à l'écran ; « Sans catégorie » (sans sujet) a le sien, une clé
 *  inconnue se dit telle quelle. */
export const nomSujet = (cle: string) => NOMS_SUJETS[cle] ?? cle;
/** La clé d'un sujet depuis son nom à l'écran ; sans sujet par défaut. */
const cleSujet = (nom: string) => Object.entries(NOMS_SUJETS).find(([, n]) => n === nom)?.[0] ?? "Sans catégorie";

/** « 1 use », « 3 uses », « 1 skill » : en anglais, seul du nom compte. */
export const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? "s" : ""}`;

/** « never », « 1 use », « 3 uses » : ce que le moteur connaît d'un skill — un compte. */
export const utilisationsDe = (n: number) => (n === 0 ? "never" : pluriel(n, "use"));

/** L'ordre de la grille des skills : le plus utilisé d'abord (« never » en dernier), le nom
 *  départage les ex æquo. */
export function parUtilisation(a: SkillApercu, b: SkillApercu): number {
  return b.utilisations - a.utilisations || a.nom.localeCompare(b.nom, "fr");
}

// ── Le texte d'un skill : l'original, l'enregistré, le brouillon ────────────
// Les clés vivent ici : la fiche écrit (explorateur-skills.tsx), l'écran Updates lit le compte
// des skills modifiés — une seule règle pour les deux.

/** Le texte d'un skill tel que l'éditeur le montre : un SKILL.md. */
export const texteSkill = (s: SkillApercu): string =>
  [
    "---",
    `name: ${s.nom}`,
    `description: ${s.resume}`,
    "---",
    "",
    `# ${s.nom}`,
    "",
    "## When to use it",
    "",
    s.resume,
    "",
    "## The steps",
    "",
    "1. Read what is asked.",
    "2. …",
  ].join("\n");

/** Les clés du texte d'un skill : le texte enregistré, et le brouillon en cours. */
export const clesTexte = (nom: string) => ({ texte: `skills:texte:${nom}`, brouillon: `skills:brouillon:${nom}` });

/** Ce que la fiche montre comme texte enregistré : ce qui a été sauvegardé, sinon l'original —
 *  ou l'exemple d'une modification déjà là (docx). */
export const enregistreDe = (s: SkillApercu, etat: EtatLecture): string =>
  (etat.lire(clesTexte(s.nom).texte) as string | undefined) ??
  (s.modifie ? `${texteSkill(s)}\n\n${s.modifie}` : texteSkill(s));

/** Modifié par l'utilisatrice : le texte enregistré diffère de l'original — la règle qui fait
 *  paraître « Restore original » sur la fiche, et le compte d'Updates. */
export const estModifieSkill = (s: SkillApercu, etat: EtatLecture) => enregistreDe(s, etat) !== texteSkill(s);
export const compteModifies = (etat: EtatLecture) =>
  sourceSkillsDe(etat)?.modifies() ?? skillsTous(etat).filter((s) => estModifieSkill(s, etat)).length;

// ── Les clés d'un formulaire et d'une mise à jour ──────────────────────────

/** Une clé d'état se lit `écran:groupe:rang`, comme celle que pose le rendu des lignes. */
const cleDe = (...parts: (string | number)[]) => parts.join(":");
const texte = (etat: EtatLecture, cle: string) => String(etat.lire(cle) ?? "").trim();

// ── Upload : le catalogue ─────────────────────────────────────────────────
/** Un skill du catalogue, pas encore installé : la fiche dit ce qu'il fait, sa
 *  source, et son sujet — demandé seulement quand il manque. */
type SkillCatalogue = {
  nom: string;
  resume: string;
  source: string;
  /** Vide : le skill n'en porte pas, la fiche la demande avant d'installer. */
  categorie: string;
  fichiers: string;
};

// Douze entrées, comme les douze « featured » que `GET /api/skills/hub/sources` met en avant
// (27/12) : l'écran du catalogue a la même longueur des deux côtés. Les noms et résumés restent
// ceux de l'aperçu — aucun n'est déjà installé dans SKILLS_INSTALLES.
const CATALOGUE_SKILLS: SkillCatalogue[] = [
  { nom: "notion", resume: "Read, create and search Notion pages and databases.", source: "Official", categorie: "productivity", fichiers: "2 files" },
  { nom: "obsidian", resume: "Read, search and write in an Obsidian vault.", source: "Official", categorie: "note-taking", fichiers: "4 files" },
  { nom: "himalaya", resume: "Send and read your email from the terminal.", source: "Community", categorie: "", fichiers: "5 files" },
  { nom: "google-workspace", resume: "Gmail, Calendar and Drive from the command line.", source: "Official", categorie: "productivity", fichiers: "6 files" },
  { nom: "github", resume: "Work with pull requests, issues and code reviews.", source: "Official", categorie: "github", fichiers: "5 files" },
  { nom: "maps", resume: "Geocode, find places and trace routes.", source: "Community", categorie: "web", fichiers: "2 files" },
  { nom: "youtube-content", resume: "Turn a transcript into a summary, a thread or a blog post.", source: "Community", categorie: "media", fichiers: "4 files" },
  { nom: "songsee", resume: "Read spectrograms and audio features.", source: "Community", categorie: "media", fichiers: "3 files" },
  { nom: "comfyui", resume: "Generate images, video and audio with diffusion workflows.", source: "Community", categorie: "creative", fichiers: "3 files" },
  { nom: "airtable", resume: "Read, create and update Airtable records.", source: "Official", categorie: "productivity", fichiers: "2 files" },
  { nom: "polymarket", resume: "Query markets, prices and order books.", source: "Community", categorie: "research", fichiers: "2 files" },
  { nom: "manim-video", resume: "Animate mathematical and technical explanations.", source: "Community", categorie: "creative", fichiers: "4 files" },
];

/** Le sujet choisi sur la fiche du catalogue (la ligne « Topic », deuxième du groupe). */
const sujetChoisi = (c: SkillCatalogue) => (etat: EtatLecture) => texte(etat, cleDe(`skills:catalogue:${c.nom}`, 0, 1));

/** « Install » : la carte entre sous « Imported », avec le sujet choisi — sans sujet, « No topic ». */
const installer = (c: SkillCatalogue) => (etat: EtatPage) => {
  const categorie = cleSujet(sujetChoisi(c)(etat)) || c.categorie || "Sans catégorie";
  ajouterSkill(etat, {
    nom: c.nom,
    resume: c.resume,
    origine: "Catalogue",
    provenance: c.source === "Official" ? "Official" : "Community",
    categorie,
    dossier: c.categorie ? `${c.categorie}/${c.nom}` : c.nom,
    utilisations: 0,
    actif: true,
  });
};

function ficheCatalogue(c: SkillCatalogue): EcranDonnee {
  return {
    id: `skills:catalogue:${c.nom}`,
    titre: c.nom,
    resume: c.resume,
    groupes: [
      {
        lignes: [
          { kind: "valeur", nom: "Source", valeur: c.source },
          c.categorie
            ? { kind: "valeur", nom: "Topic", valeur: nomSujet(c.categorie) }
            : {
                kind: "choix",
                nom: "Topic",
                valeur: "",
                placement: "Choose a topic",
                options: [...CATEGORIES_SKILL.map(nomSujet), "New topic…"],
              },
          { kind: "valeur", nom: "Files", valeur: c.fichiers },
        ],
      },
    ],
    pied: [
      {
        libelle: "Install",
        variante: "plein",
        action: installer(c),
        refus: (etat) => (skillDe(c.nom, etat) ? "Already installed." : null),
        apres: `${c.nom} installed — its card is in "Imported".`,
      },
    ],
  };
}

// ── Create a skill : un formulaire ────────────────────────────────────────
/** Les clés du formulaire se publient : l'application réelle y lit la même forme (un « Create the
 *  skill » réel écrit son geste, puis efface les mêmes champs). */
export const CREER = "skills:creer";
export const CLE_SOURCE = cleDe(CREER, 0, 0);
export const CLE_DOSSIER = cleDe(CREER, 0, 1);
export const CLE_PAGE = cleDe(CREER, 0, 2);
export const CLE_DESCRIPTION = cleDe(CREER, 0, 3);
export const CLE_NOM = cleDe(CREER, 0, 4);
export const CLE_SUJET = cleDe(CREER, 0, 5);
export const texteDe = (etat: EtatLecture, cle: string) => texte(etat, cle);
/** La source choisie : « A conversation » tant que le choix n'est pas fait. */
const sourceChoisie = (etat: EtatLecture) => texte(etat, CLE_SOURCE) || "A conversation";

/** Le refus d'une création : ce qui manque au formulaire, dans l'ordre de ses champs. */
export const refusCreer = (etat: EtatLecture) => {
  if (!texte(etat, CLE_DESCRIPTION)) return "Describe the skill first.";
  const nom = texte(etat, CLE_NOM);
  if (!nom) return "Give the skill a name.";
  return skillDe(nom, etat) ? "A skill with this name already exists." : null;
};

/** « Create the skill » : la carte entre sous « My skills », le formulaire se vide. Le nom
 *  se dit dans la note AVANT que les champs ne s'effacent. */
const creerSkill = (etat: EtatPage) => {
  ajouterSkill(etat, {
    nom: texte(etat, CLE_NOM),
    resume: texte(etat, CLE_DESCRIPTION),
    origine: "À toi",
    categorie: cleSujet(texte(etat, CLE_SUJET)),
    dossier: texte(etat, CLE_NOM),
    utilisations: 0,
    actif: true,
  });
  for (const cle of [CLE_DESCRIPTION, CLE_NOM, CLE_DOSSIER, CLE_PAGE, CLE_SUJET]) etat.changer(cle, "");
};
export const nomCree = (etat: EtatLecture) => texte(etat, CLE_NOM);

// ── Updates : ce que la mise à jour change ailleurs ────────────────────────
/** La mise à jour a été faite (« Update », « Update all ») ; « Roll back » l'efface. */
export const cleMajFaite = "skills:maj:faite";

/** L'annonce du lien « Updates » : rien sans skill installé ; « Up to date » après la mise à
 *  jour ; « 1 available » en orange sinon. Le point du rail suit la même lecture. */
export function annonceUpdates(etat: EtatLecture): { valeur?: string; exception?: Exception } {
  const source = sourceSkillsDe(etat);
  if (source) return source.annonceUpdates();
  if (etatEcran(etat) === "vide") return {};
  return etat.lire(cleMajFaite) === true ? { valeur: "Up to date" } : { valeur: "1 available", exception: "action" };
}
export const majDisponible = (etat: EtatLecture) => annonceUpdates(etat).exception === "action";

/** « Roll back to the previous version » : la mise à jour redevient disponible, chaque
 *  commande de l'écran revient. */
const retablirMaj = (etat: EtatPage, ecran: EcranDonnee) => {
  etat.changer(cleMajFaite, false);
  ecran.groupes.forEach((groupe, gi) =>
    groupe.lignes.forEach((ligne, li) => {
      if (ligne.kind === "bouton" && ligne.apres) etat.changer(`${cleDe(ecran.id, gi, li)}:fait`, false);
    })
  );
};

export const SKILLS: EntreeDonnees = {
  id: "skills",
  titre: "Skills",
  // La ligne du titre : les écrans autour de la grille, l'exception seule en couleur —
  // « Updates » dit l'état de la mise à jour, et le point orange du rail le suit.
  liens: [
    { nom: "Create a skill", ecran: "skills:creer" },
    { nom: "Updates", ecran: "skills:mises-a-jour", annonce: annonceUpdates },
    { nom: "Maintenance", ecran: "skills:maintenance" },
    { nom: "Sources", ecran: "skills:sources" },
    { nom: "Advanced", ecran: "skills:avance" },
  ],
  plis: [],
  ecrans: [
    {
      id: "skills:decouvrir",
      titre: "Skill catalog",
      recherche: "Name in the catalog",
      // « Skill catalog » : le contenu de l'écran — l'index du moteur (cache du
      // 07/12) compte 107 255 skills, officiels et de la communauté réunis. Le mot
      // « Upload » (un geste) est retiré (critique 23/12, chantier 6).
      note: "107,255 skills in the catalog",
      groupes: [
        {
          lignes: CATALOGUE_SKILLS.map((c) => ({
            kind: "porte" as const,
            nom: c.nom,
            valeur: (etat: EtatLecture) => (skillDe(c.nom, etat) ? "Installed" : c.source),
            ecran: `skills:catalogue:${c.nom}`,
          })),
        },
      ],
    },
    {
      id: CREER,
      titre: "Create a skill",
      // Un formulaire : ses champs ne sont pas des réglages (pas de point gris, pas de
      // « N settings changed ») ; le dossier ou la page ne se demandent que selon la source.
      groupes: [
        {
          lignes: [
            { kind: "segmente", nom: "Source", valeur: "A conversation", options: ["A conversation", "A folder", "A page"], formulaire: true },
            { kind: "texte", nom: "Folder", valeur: "", placement: "The folder to learn from", formulaire: true, si: (etat) => sourceChoisie(etat) === "A folder" },
            { kind: "texte", nom: "Page address", valeur: "", placement: "https://…", formulaire: true, si: (etat) => sourceChoisie(etat) === "A page" },
            { kind: "texte", nom: "Describe the skill", valeur: "", placement: "What it should do, when to use it, the steps", lignes: 3, formulaire: true },
            { kind: "texte", nom: "Name", valeur: "", placement: "e.g. resume-de-reunion", formulaire: true },
            {
              kind: "choix",
              nom: "Topic",
              valeur: "",
              placement: "Choose a topic",
              options: [...CATEGORIES_SKILL.map(nomSujet), "New topic…"],
              formulaire: true,
            },
          ],
        },
      ],
      pied: [
        {
          libelle: "Create the skill",
          variante: "plein",
          action: creerSkill,
          refus: refusCreer,
          apres: (etat) => `${nomCree(etat)} created — its card is in "My skills".`,
        },
      ],
    },
    ...CATALOGUE_SKILLS.map(ficheCatalogue),
    {
      id: "skills:avance",
      titre: "Advanced",
      // Clés réelles du moteur (skills.*) : nom, valeur par défaut et bornes
      // viennent de sa configuration ; rien n'est inventé.
      groupes: [
        {
          lignes: [
            { kind: "interrupteur", nom: "Skill change log", valeur: true, attend: "redemarrage" },
            { kind: "compteur", nom: "Description width in the index (characters)", valeur: 60, min: 60, max: 1024, attend: "session" },
            { kind: "interrupteur", nom: "Variables replaced in skills", valeur: true, attend: "redemarrage" },
            { kind: "interrupteur", nom: "Skill commands run on load", valeur: false, attend: "redemarrage" },
            { kind: "texte", nom: "Timeout per skill command (s)", valeur: "10", court: true, attend: "redemarrage" },
          ],
        },
      ],
    },
    {
      id: "skills:mises-a-jour",
      titre: "Updates",
      groupes: [
        {
          lignes: [
            { kind: "bouton", nom: "Check now", libelle: "Check", apres: "Checked just now" },
            {
              kind: "bouton",
              nom: "veille-depots · 2.3 → 2.4",
              libelle: "Update",
              apres: "2.4",
              nomApres: "veille-depots · 2.4",
              marque: cleMajFaite,
            },
            {
              kind: "valeur",
              nom: "Skills modified by you",
              valeur: (etat: EtatLecture) => {
                const n = compteModifies(etat);
                return n === 0 ? "None" : pluriel(n, "skill");
              },
            },
          ],
        },
      ],
      pied: [
        {
          libelle: "Roll back to the previous version…",
          variante: "contour",
          si: (etat) => etat.lire(cleMajFaite) === true,
          action: retablirMaj,
          apres: "Previous version restored.",
        },
        { libelle: "Update all", variante: "plein", tout: true, marque: cleMajFaite, apres: "230 skills up to date." },
      ],
    },
    {
      id: "skills:maintenance",
      titre: "Maintenance",
      // Les jours du curateur sont ceux du moteur (curator.stale_after_days 14,
      // archive_after_days 30) ; éteinte, la maintenance laisse ses jours inertes.
      groupes: [
        {
          lignes: [
            { kind: "interrupteur", nom: "Automatic maintenance", valeur: true, attend: "redemarrage" },
            { kind: "compteur", nom: "Days between runs", valeur: 7, min: 1, max: 30, attend: "redemarrage", selon: "Automatic maintenance" },
            { kind: "compteur", nom: "Days before stale", valeur: 14, min: 7, max: 180, attend: "redemarrage", selon: "Automatic maintenance" },
            { kind: "compteur", nom: "Days before archiving", valeur: 30, min: 30, max: 365, attend: "redemarrage", selon: "Automatic maintenance" },
            { kind: "interrupteur", nom: "Backup before each run", valeur: true, selon: "Automatic maintenance" },
          ],
        },
      ],
      pied: [
        { libelle: "Run now", variante: "contour", apres: "Maintenance completed." },
        { libelle: "Save", variante: "plein", attend: "redemarrage", queSiEcart: true },
      ],
    },
    {
      id: "skills:sources",
      titre: "Sources",
      groupes: [
        {
          lignes: [
            { kind: "valeur", nom: "Profile folder", valeur: "Active" },
            { kind: "valeur", nom: "Official catalog", valeur: "Connected" },
            { kind: "valeur", nom: "Engine-bundled skills", valeur: "Follow the engine" },
            {
              kind: "ajout",
              nom: "Add a source",
              placement: "A folder or a package",
              libelle: "Add",
              etat: "Added",
              attend: "redemarrage",
            },
          ],
        },
      ],
    },
  ],
  ecransNonDessines: {},
};

// ── Providers ─────────────────────────────────────────────────────────────
// Les clés, les fournisseurs, les services et les chats du web — une seule maison.
// L'entrée s'ouvre sur sa GRILLE, puis la FICHE de l'objet, où tout s'édite sur
// place (DESIGN-EPURE §22) : elle est dessinée par explorateur-providers.tsx depuis
// donnees-providers.ts — aucune ligne de réglage ici.
export const PROVIDERS: EntreeDonnees = {
  id: "providers",
  titre: "Providers",
  plis: [],
  ecrans: [],
  ecransNonDessines: {},
};

// Tools & extensions suit Providers, comme dans le panneau réel (donnees-outils.ts).
export const ENTREES_AJOUTS = [SKILLS, PROVIDERS, OUTILS];
