// Données des deux entrées du groupe « Ajouts » : Skills, Providers. L'entrée « Connectors »
// n'y est plus (281) : l'application réelle ne l'a pas — l'ajout d'un outil ou d'un serveur vit
// dans « Outils & extensions » ; les comptes ne sont pas dessinés.
// Contenu repris de la maquette de référence (design/parametres-v6/05-trois-familles.html)
// et de l'arbre v4 (design/parametres-v7/ARBORESCENCE-PARAMETRES-v4.md) : aucun
// réglage perdu, mais sur la ligne « nom + une chose à droite ». Un réglage n'a
// qu'une maison : les clés, les fournisseurs, les services et les chats du web
// vivent dans Providers, nulle part ailleurs. Données fictives.
import type { EcranDonnee, EntreeDonnees } from "./donnees-types";

// ── Skills ────────────────────────────────────────────────────────────────
// Arbre : Installed, Upload (ex-Discover), Create, Updates, Maintenance, Sources & bundles.
// L'entrée s'ouvre sur sa GRILLE comme Providers — un seul chemin pour le même genre
// d'entrée (DESIGN-EPURE §24) : « Upload » est la porte en haut à droite de la grille,
// les autres écrans tiennent sur une ligne de liens à droite du titre. Plus de liste
// devant 236 objets : « Installés » n'était qu'un clic de plus. Chaque tuile s'OUVRE
// sur sa fiche (explorateur-skills.tsx). « Avancé » est un écran derrière son lien :
// un pli sous soixante rangées de tuiles ne se trouve pas.

/** Un skill installé de l'aperçu : sa fiche se dessine depuis cette ligne. */
export type SkillApercu = {
  nom: string;
  resume: string;
  /** « À toi », « Projets », « Catalogue », « Moteur ». */
  origine: string;
  /** Le projet, pour un skill de projet. */
  projet?: string;
  categorie: string;
  /** Le dossier sous le dossier des skills, tel qu'il apparaîtrait sur le disque. */
  dossier: string;
  /** D'où il a été importé du catalogue (Skills Hub) : officiel ou communauté. */
  provenance?: Provenance;
  /** Jours depuis la dernière utilisation — `null` : jamais utilisé. Sert au TRI de
   *  la grille, et la fiche le dit en mots (« hier », « il y a 2 jours »). */
  utiliseJours: number | null;
  actif: boolean;
  /** Fourni avec Hermes : il se désactive, ne se supprime pas. */
  moteur?: boolean;
  /** Une modification déjà enregistrée : le texte diffère de l'origine — d'où « Remettre d'origine ». */
  modifie?: string;
};

export const SKILLS_INSTALLES: SkillApercu[] = [
  { nom: "revue-de-code", resume: "Review a diff before shipping: bugs, security, conventions.", origine: "À toi", categorie: "software-development", dossier: "software-development/revue-de-code", utiliseJours: 2, actif: true },
  { nom: "resume-de-reunion", resume: "Turn meeting notes into decisions, owners and deadlines.", origine: "À toi", categorie: "productivity", dossier: "productivity/resume-de-reunion", utiliseJours: 1, actif: true },
  { nom: "veille-actualites", resume: "Monitor a few sources and produce a dated summary.", origine: "À toi", categorie: "research", dossier: "research/veille-actualites", utiliseJours: 5, actif: true },
  { nom: "plan-editorial", resume: "Maintain a publishing calendar and suggest topics.", origine: "À toi", categorie: "creative", dossier: "creative/plan-editorial", utiliseJours: 21, actif: false },
  { nom: "brouillons", resume: "Rough notes dumped in as they come, to sort out someday.", origine: "À toi", categorie: "Sans catégorie", dossier: "brouillons", utiliseJours: 120, actif: true },
  { nom: "suivi-des-taches", resume: "Keep a project's task list and its progress up to date.", origine: "Projets", projet: "Hermes projects", categorie: "productivity", dossier: "productivity/suivi-des-taches", utiliseJours: 1, actif: true },
  { nom: "notes-de-version", resume: "Write a readable release note from the commits.", origine: "Projets", projet: "Hermes projects", categorie: "software-development", dossier: "software-development/notes-de-version", utiliseJours: 3, actif: true },
  { nom: "pages-wordpress", resume: "Create and fix the pages of the showcase site.", origine: "Projets", projet: "Showcase site", categorie: "web", dossier: "web/pages-wordpress", utiliseJours: 7, actif: true },
  { nom: "textes-du-site", resume: "Write the site copy in a single voice.", origine: "Projets", projet: "Showcase site", categorie: "creative", dossier: "creative/textes-du-site", utiliseJours: 7, actif: true },
  { nom: "import-des-factures", resume: "Read PDF invoices and fill in the sales tracking.", origine: "Projets", projet: "Sales tracking", categorie: "productivity", dossier: "productivity/import-des-factures", utiliseJours: 14, actif: true },
  { nom: "releve-des-prix", resume: "Record the prices of a product list and flag discrepancies.", origine: "Projets", projet: "Price monitoring", categorie: "research", dossier: "research/releve-des-prix", utiliseJours: 4, actif: true },
  { nom: "excalidraw", resume: "Draw diagrams by hand.", origine: "Catalogue", provenance: "Official", categorie: "creative", dossier: "creative/excalidraw", utiliseJours: null, actif: true },
  { nom: "llama-cpp", resume: "Run a local model in GGUF format.", origine: "Catalogue", provenance: "Official", categorie: "mlops", dossier: "mlops/inference/llama-cpp", utiliseJours: 21, actif: true },
  { nom: "huggingface-hub", resume: "Search, download and publish models.", origine: "Catalogue", provenance: "Community", categorie: "mlops", dossier: "mlops/huggingface-hub", utiliseJours: 30, actif: true },
  { nom: "weights-and-biases", resume: "Track training experiments.", origine: "Catalogue", provenance: "Community", categorie: "mlops", dossier: "mlops/evaluation/weights-and-biases", utiliseJours: null, actif: false },
  { nom: "docx", resume: "Create, read and edit Word documents.", origine: "Moteur", categorie: "productivity", dossier: "productivity/docx", utiliseJours: 1, actif: true, moteur: true, modifie: "Added: check the tables before saving." },
  { nom: "pdf", resume: "Read, create, merge and fill in PDFs.", origine: "Moteur", categorie: "productivity", dossier: "productivity/pdf", utiliseJours: 1, actif: true, moteur: true },
  { nom: "xlsx", resume: "Create, read and edit Excel workbooks.", origine: "Moteur", categorie: "productivity", dossier: "productivity/xlsx", utiliseJours: 2, actif: true, moteur: true },
  { nom: "arxiv", resume: "Search papers on arXiv.", origine: "Moteur", categorie: "research", dossier: "research/arxiv", utiliseJours: 7, actif: true, moteur: true },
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

/** Les quatre maisons d'un skill : leur nom À L'ÉCRAN (vocabulaire app friendly, 11/12),
 *  ce que dit la fiche, et leur volume réel. La clé reste celle des données. */
export const ORIGINES = [
  { cle: "À toi", nom: "My skills", source: "My skills", compte: 162, replie: false },
  { cle: "Projets", nom: "By project", source: "By project", compte: 6, replie: false },
  // « Importé » (le catalogue d'où l'on tire un skill) et « Intégrés » se regardent
  // rarement : leurs maisons s'ouvrent repliées sous « Tout » (DESIGN-EPURE §24, lot 3).
  { cle: "Catalogue", nom: "Imported", source: "Imported", compte: 4, replie: true },
  { cle: "Moteur", nom: "Built-in", source: "Built into Hermes", compte: 64, replie: true },
] as const;

/** La clé de l'état d'un skill (activé, désactivé) : la fiche la règle, la grille la lit. */
export const cleActif = (nom: string) => `skills:actif:${nom}`;

/** La clé d'un skill désinstallé depuis l'aperçu : sa tuile part, les comptes baissent. */
export const cleRetire = (nom: string) => `skills:retire:${nom}`;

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

/** La dernière utilisation en mots — « jamais », « hier », « il y a 3 semaines ». */
export function depuis(jours: number | null): string {
  if (jours === null) return "never";
  if (jours === 0) return "today";
  if (jours === 1) return "yesterday";
  if (jours < 7) return `${jours} days ago`;
  if (jours < 28) {
    const semaines = Math.round(jours / 7);
    return `${semaines} week${semaines > 1 ? "s" : ""} ago`;
  }
  return `${Math.round(jours / 30)} month${Math.round(jours / 30) > 1 ? "s" : ""} ago`;
}

/** L'ordre de la grille des skills : la dernière utilisation d'abord (« jamais » en
 *  dernier), le nom départage les ex æquo. */
export function parDerniereUtilisation(a: SkillApercu, b: SkillApercu): number {
  const ja = a.utiliseJours ?? Infinity;
  const jb = b.utiliseJours ?? Infinity;
  return ja === jb ? a.nom.localeCompare(b.nom, "fr") : ja - jb;
}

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

const CATALOGUE_SKILLS: SkillCatalogue[] = [
  { nom: "notion", resume: "Read, create and search Notion pages and databases.", source: "Official", categorie: "productivity", fichiers: "2 files" },
  { nom: "obsidian", resume: "Read, search and write in an Obsidian vault.", source: "Official", categorie: "note-taking", fichiers: "4 files" },
  { nom: "himalaya", resume: "Send and read your email from the terminal.", source: "Community", categorie: "", fichiers: "5 files" },
  { nom: "google-workspace", resume: "Gmail, Calendar and Drive from the command line.", source: "Official", categorie: "productivity", fichiers: "6 files" },
];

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
        apres: `${c.nom} installed — its card is in "Imported".`,
      },
    ],
  };
}

export const SKILLS: EntreeDonnees = {
  id: "skills",
  titre: "Skills",
  // La ligne du titre : les écrans autour de la grille, l'exception seule en couleur
  // (le point orange du rail sur « Skills » dit « Mises à jour »).
  liens: [
    { nom: "Create a skill", ecran: "skills:creer" },
    { nom: "Updates", valeur: "1 available", exception: "action", ecran: "skills:mises-a-jour" },
    { nom: "Maintenance", ecran: "skills:maintenance" },
    { nom: "Sources", ecran: "skills:sources" },
    { nom: "Advanced", ecran: "skills:avance" },
  ],
  plis: [],
  ecrans: [
    {
      id: "skills:decouvrir",
      titre: "Upload",
      recherche: "Name in the catalog",
      // « Upload » : ce qu'on ajoute à Hermes depuis le catalogue (le mot de
      // l'utilisatrice, 11/12, à la place de « Découvrir »). L'index du moteur
      // (cache du 07/12) compte 107 255 skills, officiels et de la communauté réunis.
      note: "107,255 skills in the catalog",
      groupes: [
        {
          lignes: CATALOGUE_SKILLS.map((c) => ({
            kind: "porte" as const,
            nom: c.nom,
            valeur: c.source,
            ecran: `skills:catalogue:${c.nom}`,
          })),
        },
      ],
    },
    {
      id: "skills:creer",
      titre: "Create a skill",
      groupes: [
        {
          lignes: [
            { kind: "segmente", nom: "Source", valeur: "A conversation", options: ["A conversation", "A folder", "A page"] },
            { kind: "texte", nom: "Describe the skill", valeur: "", placement: "What it should do, when to use it, the steps", lignes: 3 },
            { kind: "texte", nom: "Name", valeur: "", placement: "e.g. resume-de-reunion" },
            {
              kind: "choix",
              nom: "Topic",
              valeur: "",
              placement: "Choose a topic",
              options: [...CATEGORIES_SKILL.map(nomSujet), "New topic…"],
            },
          ],
        },
      ],
      pied: [
        {
          libelle: "Create the skill",
          variante: "plein",
          apres: "Draft written — review it before saving.",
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
            { kind: "bouton", nom: "veille-depots · 2.3 → 2.4", libelle: "Update", apres: "2.4" },
            { kind: "valeur", nom: "Skills modified by you", valeur: "None" },
          ],
        },
      ],
      pied: [
        { libelle: "Roll back to the previous version…", variante: "contour", apres: "Previous version restored." },
        { libelle: "Update all", variante: "plein", tout: true, apres: "236 skills up to date." },
      ],
    },
    {
      id: "skills:maintenance",
      titre: "Maintenance",
      groupes: [
        {
          lignes: [
            { kind: "interrupteur", nom: "Automatic maintenance", valeur: true, attend: "redemarrage" },
            { kind: "compteur", nom: "Days between runs", valeur: 7, min: 1, max: 30, attend: "redemarrage" },
            { kind: "compteur", nom: "Days before stale", valeur: 30, min: 7, max: 180, attend: "redemarrage" },
            { kind: "compteur", nom: "Days before archiving", valeur: 90, min: 30, max: 365, attend: "redemarrage" },
            { kind: "interrupteur", nom: "Backup before each run", valeur: true },
          ],
        },
      ],
      pied: [
        { libelle: "Run now", variante: "contour", apres: "Maintenance completed." },
        { libelle: "Save", variante: "plein", attend: "redemarrage" },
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

export const ENTREES_AJOUTS = [SKILLS, PROVIDERS];
