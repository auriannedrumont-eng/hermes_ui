// Données des trois entrées du groupe « Ajouts » : Skills, Connectors, Providers.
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
  { nom: "revue-de-code", resume: "Relire un diff avant de livrer : bugs, sécurité, conventions.", origine: "À toi", categorie: "software-development", dossier: "software-development/revue-de-code", utiliseJours: 2, actif: true },
  { nom: "resume-de-reunion", resume: "Transformer des notes de réunion en décisions, responsables et échéances.", origine: "À toi", categorie: "productivity", dossier: "productivity/resume-de-reunion", utiliseJours: 1, actif: true },
  { nom: "veille-actualites", resume: "Surveiller quelques sources et rendre une synthèse datée.", origine: "À toi", categorie: "research", dossier: "research/veille-actualites", utiliseJours: 5, actif: true },
  { nom: "plan-editorial", resume: "Tenir un calendrier de publications et proposer les sujets.", origine: "À toi", categorie: "creative", dossier: "creative/plan-editorial", utiliseJours: 21, actif: false },
  { nom: "brouillons", resume: "Notes jetées en vrac, à trier un jour.", origine: "À toi", categorie: "Sans catégorie", dossier: "brouillons", utiliseJours: 120, actif: true },
  { nom: "suivi-des-taches", resume: "Tenir la liste de tâches d'un projet et son avancement.", origine: "Projets", projet: "Projets Hermes", categorie: "productivity", dossier: "productivity/suivi-des-taches", utiliseJours: 1, actif: true },
  { nom: "notes-de-version", resume: "Rédiger une note de version lisible à partir des commits.", origine: "Projets", projet: "Projets Hermes", categorie: "software-development", dossier: "software-development/notes-de-version", utiliseJours: 3, actif: true },
  { nom: "pages-wordpress", resume: "Créer et corriger les pages du site vitrine.", origine: "Projets", projet: "Site vitrine", categorie: "web", dossier: "web/pages-wordpress", utiliseJours: 7, actif: true },
  { nom: "textes-du-site", resume: "Écrire les textes du site dans une seule voix.", origine: "Projets", projet: "Site vitrine", categorie: "creative", dossier: "creative/textes-du-site", utiliseJours: 7, actif: true },
  { nom: "import-des-factures", resume: "Lire des factures PDF et remplir le suivi des ventes.", origine: "Projets", projet: "Suivi des ventes", categorie: "productivity", dossier: "productivity/import-des-factures", utiliseJours: 14, actif: true },
  { nom: "releve-des-prix", resume: "Relever les prix d'une liste de produits et signaler les écarts.", origine: "Projets", projet: "Veille tarifs", categorie: "research", dossier: "research/releve-des-prix", utiliseJours: 4, actif: true },
  { nom: "excalidraw", resume: "Dessiner des schémas à la main.", origine: "Catalogue", provenance: "Officiel", categorie: "creative", dossier: "creative/excalidraw", utiliseJours: null, actif: true },
  { nom: "llama-cpp", resume: "Faire tourner un modèle local au format GGUF.", origine: "Catalogue", provenance: "Officiel", categorie: "mlops", dossier: "mlops/inference/llama-cpp", utiliseJours: 21, actif: true },
  { nom: "huggingface-hub", resume: "Chercher, télécharger et publier des modèles.", origine: "Catalogue", provenance: "Communauté", categorie: "mlops", dossier: "mlops/huggingface-hub", utiliseJours: 30, actif: true },
  { nom: "weights-and-biases", resume: "Suivre des expériences d'entraînement.", origine: "Catalogue", provenance: "Communauté", categorie: "mlops", dossier: "mlops/evaluation/weights-and-biases", utiliseJours: null, actif: false },
  { nom: "docx", resume: "Créer, lire et modifier des documents Word.", origine: "Moteur", categorie: "productivity", dossier: "productivity/docx", utiliseJours: 1, actif: true, moteur: true, modifie: "Ajout : vérifier les tableaux avant d'enregistrer." },
  { nom: "pdf", resume: "Lire, créer, fusionner et remplir des PDF.", origine: "Moteur", categorie: "productivity", dossier: "productivity/pdf", utiliseJours: 1, actif: true, moteur: true },
  { nom: "xlsx", resume: "Créer, lire et modifier des classeurs Excel.", origine: "Moteur", categorie: "productivity", dossier: "productivity/xlsx", utiliseJours: 2, actif: true, moteur: true },
  { nom: "arxiv", resume: "Chercher des articles sur arXiv.", origine: "Moteur", categorie: "research", dossier: "research/arxiv", utiliseJours: 7, actif: true, moteur: true },
];

/** La provenance d'un skill importé du catalogue — sa source au Skills Hub —, dans
 *  l'ordre où on la lit : l'officiel d'abord, la communauté ensuite. */
export const PROVENANCES = ["Officiel", "Communauté"] as const;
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
  { cle: "À toi", nom: "Mes skills", source: "Mes skills", compte: 162, replie: false },
  { cle: "Projets", nom: "Par projet", source: "Par projet", compte: 6, replie: false },
  // « Importé » (le catalogue d'où l'on tire un skill) et « Intégrés » se regardent
  // rarement : leurs maisons s'ouvrent repliées sous « Tout » (DESIGN-EPURE §24, lot 3).
  { cle: "Catalogue", nom: "Importé", source: "Importé", compte: 4, replie: true },
  { cle: "Moteur", nom: "Intégrés", source: "Intégré à Hermes", compte: 64, replie: true },
] as const;

/** La clé de l'état d'un skill (activé, désactivé) : la fiche la règle, la grille la lit. */
export const cleActif = (nom: string) => `skills:actif:${nom}`;

/** La clé d'un skill désinstallé depuis l'aperçu : sa tuile part, les comptes baissent. */
export const cleRetire = (nom: string) => `skills:retire:${nom}`;

/** Les sujets à l'écran — le mot de l'utilisatrice, jamais la clé du dossier (DESIGN-EPURE
 *  §24, lot 4 : « Sujet : productivity », « mlops »). Les clés des données ne changent pas. */
export const NOMS_SUJETS: Record<string, string> = {
  "software-development": "Développement logiciel",
  productivity: "Productivité",
  creative: "Créatif",
  research: "Recherche",
  mlops: "IA et modèles",
  meta: "Agent et skills",
  github: "GitHub",
  media: "Médias",
  web: "Web",
  "note-taking": "Prise de notes",
  "Sans catégorie": "Sans sujet",
};

/** Le nom d'un sujet à l'écran ; « Sans catégorie » (sans sujet) a le sien, une clé
 *  inconnue se dit telle quelle. */
export const nomSujet = (cle: string) => NOMS_SUJETS[cle] ?? cle;

/** La dernière utilisation en mots — « jamais », « hier », « il y a 3 semaines ». */
export function depuis(jours: number | null): string {
  if (jours === null) return "jamais";
  if (jours === 0) return "aujourd'hui";
  if (jours === 1) return "hier";
  if (jours < 7) return `il y a ${jours} jours`;
  if (jours < 28) {
    const semaines = Math.round(jours / 7);
    return `il y a ${semaines} semaine${semaines > 1 ? "s" : ""}`;
  }
  return `il y a ${Math.round(jours / 30)} mois`;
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
  { nom: "notion", resume: "Lire, créer et chercher des pages et des bases Notion.", source: "Officiel", categorie: "productivity", fichiers: "2 fichiers" },
  { nom: "obsidian", resume: "Lire, chercher et écrire dans un coffre Obsidian.", source: "Officiel", categorie: "note-taking", fichiers: "4 fichiers" },
  { nom: "himalaya", resume: "Envoyer et lire ses e-mails du terminal.", source: "Communauté", categorie: "", fichiers: "5 fichiers" },
  { nom: "google-workspace", resume: "Gmail, Agenda et Drive depuis la ligne de commande.", source: "Officiel", categorie: "productivity", fichiers: "6 fichiers" },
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
            ? { kind: "valeur", nom: "Sujet", valeur: nomSujet(c.categorie) }
            : {
                kind: "choix",
                nom: "Sujet",
                valeur: "",
                placement: "Choisir un sujet",
                options: [...CATEGORIES_SKILL.map(nomSujet), "Nouveau sujet…"],
              },
          { kind: "valeur", nom: "Fichiers", valeur: c.fichiers },
        ],
      },
    ],
    pied: [
      {
        libelle: "Installer",
        variante: "plein",
        apres: `${c.nom} installé — sa fiche est dans « Importé ».`,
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
    { nom: "Créer un skill", ecran: "skills:creer" },
    { nom: "Mises à jour", valeur: "1 disponible", exception: "action", ecran: "skills:mises-a-jour" },
    { nom: "Maintenance", ecran: "skills:maintenance" },
    { nom: "Sources", ecran: "skills:sources" },
    { nom: "Avancé", ecran: "skills:avance" },
  ],
  plis: [],
  ecrans: [
    {
      id: "skills:decouvrir",
      titre: "Upload",
      recherche: "Nom dans le catalogue",
      // « Upload » : ce qu'on ajoute à Hermes depuis le catalogue (le mot de
      // l'utilisatrice, 11/12, à la place de « Découvrir »). L'index du moteur
      // (cache du 07/12) compte 107 255 skills, officiels et de la communauté réunis.
      note: "107 255 skills au catalogue",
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
      titre: "Créer un skill",
      groupes: [
        {
          lignes: [
            { kind: "segmente", nom: "Source", valeur: "Une conversation", options: ["Une conversation", "Un dossier", "Une page"] },
            { kind: "texte", nom: "Décrire le skill", valeur: "", placement: "Ce qu'il doit faire, quand l'utiliser, les étapes", lignes: 3 },
            { kind: "texte", nom: "Nom", valeur: "", placement: "ex. resume-de-reunion" },
            {
              kind: "choix",
              nom: "Sujet",
              valeur: "",
              placement: "Choisir un sujet",
              options: [...CATEGORIES_SKILL.map(nomSujet), "Nouveau sujet…"],
            },
          ],
        },
      ],
      pied: [
        {
          libelle: "Créer le skill",
          variante: "plein",
          apres: "Brouillon écrit — relis-le avant de l'enregistrer.",
        },
      ],
    },
    ...CATALOGUE_SKILLS.map(ficheCatalogue),
    {
      id: "skills:avance",
      titre: "Avancé",
      // Clés réelles du moteur (skills.*) : nom, valeur par défaut et bornes
      // viennent de sa configuration ; rien n'est inventé.
      groupes: [
        {
          lignes: [
            { kind: "interrupteur", nom: "Registre des modifications de skills", valeur: true, attend: "redemarrage" },
            { kind: "compteur", nom: "Largeur des descriptions dans l'index (caractères)", valeur: 60, min: 60, max: 1024, attend: "session" },
            { kind: "interrupteur", nom: "Variables remplacées dans les skills", valeur: true, attend: "redemarrage" },
            { kind: "interrupteur", nom: "Commandes d'un skill exécutées à son chargement", valeur: false, attend: "redemarrage" },
            { kind: "texte", nom: "Délai de chaque commande de skill (s)", valeur: "10", court: true, attend: "redemarrage" },
          ],
        },
      ],
    },
    {
      id: "skills:mises-a-jour",
      titre: "Mises à jour",
      groupes: [
        {
          lignes: [
            { kind: "bouton", nom: "Vérifier maintenant", libelle: "Vérifier", apres: "Vérifié à l'instant" },
            { kind: "bouton", nom: "veille-depots · 2.3 → 2.4", libelle: "Mettre à jour", apres: "2.4" },
            { kind: "valeur", nom: "Skills modifiés par vous", valeur: "Aucun" },
          ],
        },
      ],
      pied: [
        { libelle: "Revenir à la version d'avant…", variante: "contour", apres: "Version d'avant restaurée." },
        { libelle: "Tout mettre à jour", variante: "plein", tout: true, apres: "236 skills à jour." },
      ],
    },
    {
      id: "skills:maintenance",
      titre: "Maintenance",
      groupes: [
        {
          lignes: [
            { kind: "interrupteur", nom: "Maintenance automatique", valeur: true, attend: "redemarrage" },
            { kind: "compteur", nom: "Jours entre deux passages", valeur: 7, min: 1, max: 30, attend: "redemarrage" },
            { kind: "compteur", nom: "Jours avant d'être périmé", valeur: 30, min: 7, max: 180, attend: "redemarrage" },
            { kind: "compteur", nom: "Jours avant archivage", valeur: 90, min: 30, max: 365, attend: "redemarrage" },
            { kind: "interrupteur", nom: "Sauvegarde avant chaque passage", valeur: true },
          ],
        },
      ],
      pied: [
        { libelle: "Exécuter maintenant", variante: "contour", apres: "Maintenance exécutée." },
        { libelle: "Enregistrer", variante: "plein", attend: "redemarrage" },
      ],
    },
    {
      id: "skills:sources",
      titre: "Sources",
      groupes: [
        {
          lignes: [
            { kind: "valeur", nom: "Dossier du profil", valeur: "Actif" },
            { kind: "valeur", nom: "Catalogue officiel", valeur: "Connecté" },
            { kind: "valeur", nom: "Skills intégrés au moteur", valeur: "Suivent le moteur" },
            {
              kind: "ajout",
              nom: "Ajouter une source",
              placement: "Un dossier ou un paquet",
              libelle: "Ajouter",
              etat: "Ajoutée",
              attend: "redemarrage",
            },
          ],
        },
      ],
    },
  ],
  ecransNonDessines: {},
};

// ── Connectors ────────────────────────────────────────────────────────────
// Arbre : Add connector, MCP servers, Plugins & extensions. La clé d'un serveur
// ajouté vit dans Providers : les clés n'ont qu'une maison.
export const CONNECTORS: EntreeDonnees = {
  id: "connectors",
  titre: "Connectors",
  plis: [
    {
      id: "connectors:outils",
      titre: "Outils ajoutés",
      valeur: "2 ajoutés",
      groupes: [
        {
          lignes: [
            { kind: "porte", nom: "Ajouter un outil", ecran: "connectors:outils-ajoutes" },
            { kind: "porte", nom: "Hooks d'événements", valeur: "Aucun", ecran: "connectors:hooks" },
            { kind: "bouton", nom: "Recharger les outils ajoutés", libelle: "Appliquer", apres: "À jour" },
          ],
        },
      ],
    },
    {
      id: "connectors:avance",
      titre: "Avancé",
      valeur: "7 réglages experts",
      // Clés réelles du moteur (mcp_discovery_timeout, mcp.*, plugins.*) : nom,
      // valeur par défaut et valeurs acceptées viennent de sa configuration.
      groupes: [
        {
          lignes: [
            { kind: "texte", nom: "Attente des serveurs au premier tour (s)", valeur: "1,5", court: true, attend: "redemarrage" },
            { kind: "interrupteur", nom: "Recharger dès que la liste des serveurs change", valeur: true, attend: "redemarrage" },
            { kind: "texte", nom: "Serveurs découverts à la fois (0 = illimité)", valeur: "4", court: true, attend: "redemarrage" },
            { kind: "choix", nom: "Lieu d'exécution des plugins", valeur: "in_process", options: ["in_process", "host"], attend: "redemarrage" },
            { kind: "texte", nom: "Délai de clonage d'un plugin (s)", valeur: "300", court: true, attend: "redemarrage" },
            { kind: "texte", nom: "Délai d'un rappel de hook (s)", valeur: "30", court: true, attend: "redemarrage" },
            { kind: "texte", nom: "Délai de chargement d'un plugin (s)", valeur: "10", court: true, attend: "redemarrage" },
          ],
        },
      ],
    },
  ],
  ecrans: [
    {
      id: "connectors:outils-ajoutes",
      titre: "Outils ajoutés",
      groupes: [
        {
          lignes: [
            {
              kind: "ajout",
              nom: "Ajouter un outil",
              placement: "nom ou adresse",
              libelle: "Ajouter",
              etat: "Installé",
              elements: [
                { nom: "webchat-pilot", etat: "À jour", ecran: "connectors:options-webchat-pilot" },
                { nom: "mem-local", etat: "Mise à jour disponible", ecran: "connectors:options-mem-local" },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "connectors:options-webchat-pilot",
      titre: "Options du connecteur",
      groupes: [
        {
          lignes: [
            { kind: "valeur", nom: "webchat-pilot", valeur: "Dépôt Git · 2.3.1" },
            { kind: "interrupteur", nom: "Outil activé", valeur: true, attend: "conversation" },
            { kind: "choix", nom: "Version épinglée", valeur: "2.3.1 (épinglée)", options: ["2.3.1 (épinglée)", "Dernière version"], attend: "redemarrage" },
            { kind: "bouton", nom: "Vérifier maintenant", libelle: "Vérifier", apres: "Vérifié à l'instant" },
          ],
        },
      ],
      pied: [
        { libelle: "Retirer…", variante: "contour", apres: "webchat-pilot retiré." },
        { libelle: "Mettre à jour", variante: "plein", apres: "Mis à jour." },
      ],
    },
    {
      id: "connectors:options-mem-local",
      titre: "Options du connecteur",
      groupes: [
        {
          lignes: [
            { kind: "valeur", nom: "mem-local", valeur: "Serveur local" },
            { kind: "interrupteur", nom: "Outil activé", valeur: true, attend: "conversation" },
            { kind: "choix", nom: "Version épinglée", valeur: "Dernière version", options: ["1.4.0 (épinglée)", "Dernière version"], attend: "redemarrage" },
            { kind: "bouton", nom: "Vérifier maintenant", libelle: "Vérifier", apres: "Vérifié à l'instant" },
          ],
        },
      ],
      pied: [
        { libelle: "Retirer…", variante: "contour", apres: "mem-local retiré." },
        { libelle: "Mettre à jour", variante: "plein", apres: "Mis à jour." },
      ],
    },
    {
      id: "connectors:hooks",
      titre: "Hooks d'événements",
      groupes: [
        {
          lignes: [
            {
              kind: "ajout",
              nom: "Ajouter un hook",
              placement: "Nom du hook",
              libelle: "Créer",
              etat: "Créé",
              vide: "Aucun hook",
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

export const ENTREES_AJOUTS = [SKILLS, CONNECTORS, PROVIDERS];
