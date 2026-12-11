// Données des trois entrées du groupe « Ajouts » : Skills, Connectors, Providers.
// Contenu repris de la maquette de référence (design/parametres-v6/05-trois-familles.html)
// et de l'arbre v4 (design/parametres-v7/ARBORESCENCE-PARAMETRES-v4.md) : aucun
// réglage perdu, mais sur la ligne « nom + une chose à droite ». Un réglage n'a
// qu'une maison : les clés, les fournisseurs, les services et les chats du web
// vivent dans Providers, nulle part ailleurs. Données fictives.
import type { EcranDonnee, EntreeDonnees, LigneDonnee } from "./donnees-types";

// ── Skills ────────────────────────────────────────────────────────────────
// Arbre : Installed, Discover, Create, Updates, Maintenance, Sources & bundles.
// « Installés » range par ORIGINE (DESIGN-EPURE §16 et §17), et chaque skill
// S'OUVRE sur sa fiche : le nom ouvre, l'interrupteur active — l'idiome du
// panneau réel (zone d'ouverture, Switch hors du bouton). Une liste de 236
// objets où l'on ne peut qu'allumer et éteindre ne sert à rien.

/** Un skill installé de l'aperçu : sa fiche se dessine depuis cette ligne. */
type SkillApercu = {
  nom: string;
  resume: string;
  /** « À toi », « Projets », « Catalogue », « Moteur ». */
  origine: string;
  /** Le projet, pour un skill de projet. */
  projet?: string;
  categorie: string;
  /** Le dossier sous le dossier des skills, tel qu'il apparaîtrait sur le disque. */
  dossier: string;
  utilise: string;
  actif: boolean;
  /** Fourni avec Hermes : il se désactive, ne se supprime pas. */
  moteur?: boolean;
};

const SKILLS_INSTALLES: SkillApercu[] = [
  { nom: "revue-de-code", resume: "Relire un diff avant de livrer : bugs, sécurité, conventions.", origine: "À toi", categorie: "software-development", dossier: "software-development/revue-de-code", utilise: "il y a 2 jours", actif: true },
  { nom: "resume-de-reunion", resume: "Transformer des notes de réunion en décisions, responsables et échéances.", origine: "À toi", categorie: "productivity", dossier: "productivity/resume-de-reunion", utilise: "hier", actif: true },
  { nom: "veille-actualites", resume: "Surveiller quelques sources et rendre une synthèse datée.", origine: "À toi", categorie: "research", dossier: "research/veille-actualites", utilise: "il y a 5 jours", actif: true },
  { nom: "plan-editorial", resume: "Tenir un calendrier de publications et proposer les sujets.", origine: "À toi", categorie: "creative", dossier: "creative/plan-editorial", utilise: "il y a 3 semaines", actif: false },
  { nom: "brouillons", resume: "Notes jetées en vrac, à trier un jour.", origine: "À toi", categorie: "Sans catégorie", dossier: "brouillons", utilise: "il y a 4 mois", actif: true },
  { nom: "suivi-des-taches", resume: "Tenir la liste de tâches d'un projet et son avancement.", origine: "Projets", projet: "Projets Hermes", categorie: "productivity", dossier: "productivity/suivi-des-taches", utilise: "hier", actif: true },
  { nom: "notes-de-version", resume: "Rédiger une note de version lisible à partir des commits.", origine: "Projets", projet: "Projets Hermes", categorie: "software-development", dossier: "software-development/notes-de-version", utilise: "il y a 3 jours", actif: true },
  { nom: "pages-wordpress", resume: "Créer et corriger les pages du site vitrine.", origine: "Projets", projet: "Site vitrine", categorie: "web", dossier: "web/pages-wordpress", utilise: "il y a 1 semaine", actif: true },
  { nom: "textes-du-site", resume: "Écrire les textes du site dans une seule voix.", origine: "Projets", projet: "Site vitrine", categorie: "creative", dossier: "creative/textes-du-site", utilise: "il y a 1 semaine", actif: true },
  { nom: "import-des-factures", resume: "Lire des factures PDF et remplir le suivi des ventes.", origine: "Projets", projet: "Suivi des ventes", categorie: "productivity", dossier: "productivity/import-des-factures", utilise: "il y a 2 semaines", actif: true },
  { nom: "releve-des-prix", resume: "Relever les prix d'une liste de produits et signaler les écarts.", origine: "Projets", projet: "Veille tarifs", categorie: "research", dossier: "research/releve-des-prix", utilise: "il y a 4 jours", actif: true },
  { nom: "excalidraw", resume: "Dessiner des schémas à la main.", origine: "Catalogue", categorie: "creative", dossier: "creative/excalidraw", utilise: "jamais", actif: true },
  { nom: "llama-cpp", resume: "Faire tourner un modèle local au format GGUF.", origine: "Catalogue", categorie: "mlops", dossier: "mlops/inference/llama-cpp", utilise: "il y a 3 semaines", actif: true },
  { nom: "huggingface-hub", resume: "Chercher, télécharger et publier des modèles.", origine: "Catalogue", categorie: "mlops", dossier: "mlops/huggingface-hub", utilise: "il y a 1 mois", actif: true },
  { nom: "weights-and-biases", resume: "Suivre des expériences d'entraînement.", origine: "Catalogue", categorie: "mlops", dossier: "mlops/evaluation/weights-and-biases", utilise: "jamais", actif: false },
  { nom: "docx", resume: "Créer, lire et modifier des documents Word.", origine: "Moteur", categorie: "productivity", dossier: "productivity/docx", utilise: "hier", actif: true, moteur: true },
  { nom: "pdf", resume: "Lire, créer, fusionner et remplir des PDF.", origine: "Moteur", categorie: "productivity", dossier: "productivity/pdf", utilise: "hier", actif: true, moteur: true },
  { nom: "xlsx", resume: "Créer, lire et modifier des classeurs Excel.", origine: "Moteur", categorie: "productivity", dossier: "productivity/xlsx", utilise: "il y a 2 jours", actif: true, moteur: true },
  { nom: "arxiv", resume: "Chercher des articles sur arXiv.", origine: "Moteur", categorie: "research", dossier: "research/arxiv", utilise: "il y a 1 semaine", actif: true, moteur: true },
];

/** Les catégories du filtre : les sujets réels du profil, par volume. */
const CATEGORIES_SKILL = [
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

/** La fiche d'un skill installé : ce qu'il fait, d'où il vient, où il vit, son
 *  état. L'interrupteur reste sur la ligne de la liste — une seule maison. */
function ficheSkill(s: SkillApercu): EcranDonnee {
  return {
    id: `skills:fiche:${s.nom}`,
    titre: s.nom,
    resume: s.resume,
    groupes: [
      {
        lignes: [
          { kind: "valeur", nom: "Origine", valeur: s.projet ? `${s.origine} — ${s.projet}` : s.origine },
          { kind: "valeur", nom: "Catégorie", valeur: s.categorie },
          { kind: "valeur", nom: "Dossier", valeur: s.dossier },
          { kind: "valeur", nom: "Dernière utilisation", valeur: s.utilise },
          {
            kind: "valeur",
            nom: "État",
            valeur: s.actif ? "Activé" : "Désactivé",
            exception: s.actif ? undefined : "action",
          },
        ],
      },
    ],
    pied: s.moteur
      ? [{ libelle: "Ouvrir le dossier", variante: "plein" }]
      : [
          { libelle: "Ouvrir le dossier", variante: "plein" },
          {
            libelle: "Désinstaller…",
            variante: "contour",
            apres: `${s.nom} désinstallé — son dossier part à la corbeille.`,
          },
        ],
    note: s.moteur ? "Fourni avec Hermes : il se désactive, ne se supprime pas." : undefined,
  };
}

/** Un skill du catalogue, pas encore installé : la fiche dit ce qu'il fait, sa
 *  source, et sa catégorie — demandée seulement quand elle manque. */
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
            ? { kind: "valeur", nom: "Catégorie", valeur: c.categorie }
            : {
                kind: "choix",
                nom: "Catégorie",
                valeur: "",
                placement: "Choisir une catégorie",
                options: [...CATEGORIES_SKILL, "Nouvelle catégorie…"],
              },
          { kind: "valeur", nom: "Fichiers", valeur: c.fichiers },
        ],
      },
    ],
    pied: [
      {
        libelle: "Installer",
        variante: "plein",
        apres: `${c.nom} installé — sa fiche est dans « Installés ».`,
      },
    ],
  };
}

/** Les lignes d'une origine : chaque skill ouvre sa fiche et porte son interrupteur. */
function lignesSkills(skills: SkillApercu[]): LigneDonnee[] {
  return skills.map((s) => ({
    kind: "porte",
    nom: s.nom,
    ecran: `skills:fiche:${s.nom}`,
    actif: s.actif,
    attend: "conversation",
    categorie: s.categorie,
  }));
}

/** Les projets du tier projet, dans l'ordre de première apparition. */
const PROJETS_SKILLS = [...new Set(SKILLS_INSTALLES.filter((s) => s.projet).map((s) => s.projet as string))].map(
  (nom) => ({ nom, skills: SKILLS_INSTALLES.filter((s) => s.projet === nom) })
);

export const SKILLS: EntreeDonnees = {
  id: "skills",
  titre: "Skills",
  plat: true,
  plis: [
    {
      id: "skills:gestion",
      titre: "Gestion des skills",
      valeur: "236 installés",
      groupes: [
        {
          lignes: [
            { kind: "porte", nom: "Installés", valeur: "236 skills", ecran: "skills:installes" },
            { kind: "porte", nom: "Découvrir", ecran: "skills:decouvrir" },
            { kind: "porte", nom: "Créer un skill", ecran: "skills:creer" },
            { kind: "porte", nom: "Mises à jour", valeur: "1 disponible", exception: "action", ecran: "skills:mises-a-jour" },
            { kind: "porte", nom: "Maintenance", valeur: "Tous les 7 jours", ecran: "skills:maintenance" },
            { kind: "porte", nom: "Sources", valeur: "2 sources", ecran: "skills:sources" },
          ],
        },
      ],
    },
    {
      id: "skills:avance",
      titre: "Avancé",
      valeur: "5 réglages experts",
      avance: true,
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
  ],
  ecrans: [
    {
      id: "skills:installes",
      titre: "Skills installés",
      recherche: "Nom d'un skill",
      // La catégorie de sujet devient un filtre (DESIGN-EPURE §16) ; « Sans
      // catégorie » existe : dix skills vivent à la racine du dossier des skills.
      filtre: { nom: "Catégorie", defaut: "Toutes", options: ["Toutes", ...CATEGORIES_SKILL] },
      // Les quatre origines et leurs registres (mesurés sur le profil : 236
      // skills affichés). Moteur : `.bundled_manifest`, 64. Catalogue :
      // `.hub/lock.json`, 4. À toi : le reste du profil, 162. Projets : le TIER
      // PROJET du moteur, 6 skills dans 4 dépôts de confiance, chargés seulement
      // dans les conversations de leur dossier (les noms ici sont des exemples).
      note: "un skill de projet ne se charge que dans son dossier · l'interrupteur vaut pour les nouvelles conversations",
      total: 236,
      groupes: [
        { libelle: "À toi · 162", lignes: lignesSkills(SKILLS_INSTALLES.filter((s) => s.origine === "À toi")) },
        {
          libelle: "Projets · 6",
          lignes: [],
          sousGroupes: PROJETS_SKILLS.map((projet) => ({
            libelle: `${projet.nom} · ${projet.skills.length}`,
            lignes: lignesSkills(projet.skills),
          })),
        },
        { libelle: "Catalogue · 4", lignes: lignesSkills(SKILLS_INSTALLES.filter((s) => s.origine === "Catalogue")) },
        {
          // Fournis avec Hermes : se désactivent, ne se suppriment pas ; fermés au repos.
          libelle: "Moteur",
          valeur: "64 skills",
          ferme: true,
          lignes: lignesSkills(SKILLS_INSTALLES.filter((s) => s.origine === "Moteur")),
        },
      ],
    },
    {
      id: "skills:decouvrir",
      titre: "Découvrir",
      recherche: "Nom dans le catalogue",
      // Le catalogue de la passe A : l'index du moteur (cache du 07/12) compte
      // 107 255 skills, officiels et de la communauté réunis.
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
              nom: "Catégorie",
              valeur: "",
              placement: "Choisir une catégorie",
              options: [...CATEGORIES_SKILL, "Nouvelle catégorie…"],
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
    ...SKILLS_INSTALLES.map(ficheSkill),
    ...CATALOGUE_SKILLS.map(ficheCatalogue),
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
// Arbre : Model providers, Service keys, Web chats, Accounts, Local models.
export const PROVIDERS: EntreeDonnees = {
  id: "providers",
  titre: "Providers",
  plat: true,
  plis: [
    {
      id: "providers:fournisseurs",
      titre: "Fournisseurs de modèles",
      valeur: "3 fournisseurs",
      groupes: [
        {
          lignes: [
            { kind: "porte", nom: "OpenRouter", valeur: "3 clés · 12 modèles", ecran: "providers:openrouter" },
            { kind: "porte", nom: "Z.AI", valeur: "1 clé · 4 modèles", ecran: "providers:zai" },
            { kind: "porte", nom: "NVIDIA", valeur: "Clé refusée", exception: "erreur", ecran: "providers:nvidia" },
            { kind: "porte", nom: "Ajouter un fournisseur", ecran: "providers:ajouter-fournisseur" },
            { kind: "porte", nom: "Modèles sur cette machine", valeur: "Aucun", ecran: "providers:locaux" },
            { kind: "bouton", nom: "Recharger les clés ajoutées", libelle: "Appliquer", apres: "À jour" },
          ],
        },
      ],
    },
    {
      id: "providers:services",
      titre: "Services",
      valeur: "1 clé active",
      groupes: [
        {
          lignes: [
            { kind: "porte", nom: "Tavily", valeur: "Clé active", ecran: "providers:tavily" },
            { kind: "porte", nom: "Exa", valeur: "Sans clé", ecran: "providers:exa" },
            { kind: "porte", nom: "Ajouter un service", ecran: "providers:ajouter-service" },
            { kind: "porte", nom: "Clé d'un serveur ajouté", valeur: "Aucune", ecran: "providers:cle-serveur" },
          ],
        },
      ],
    },
    {
      id: "providers:chats",
      titre: "Chats IA du web",
      valeur: "1 prêt",
      groupes: [
        {
          lignes: [
            { kind: "bouton", nom: "Navigateur de pilotage", libelle: "Ouvrir le navigateur", apres: "Ouvert" },
            { kind: "porte", nom: "z.ai", valeur: "Prêt", ecran: "providers:chat-zai" },
            { kind: "porte", nom: "AI Studio", valeur: "Connexion à faire", exception: "action", ecran: "providers:chat-ai-studio" },
          ],
        },
      ],
    },
    {
      id: "providers:comptes",
      titre: "Connexions par compte",
      valeur: "Aucun compte",
      groupes: [
        {
          lignes: [{ kind: "porte", nom: "Comptes connectés", valeur: "Aucun", ecran: "providers:comptes-ajouter" }],
        },
      ],
    },
  ],
  ecrans: [
    {
      id: "providers:openrouter",
      titre: "OpenRouter",
      groupes: [
        {
          lignes: [
            { kind: "texte", nom: "Adresse", valeur: "", placement: "Adresse par défaut" },
            { kind: "valeur", nom: "sk-…7f2a", valeur: "Utilisée, relais par défaut" },
            { kind: "valeur", nom: "sk-…91c4", valeur: "Prête, relais si limite" },
            { kind: "valeur", nom: "sk-…e0b3", valeur: "Limite atteinte à 03:00" },
            {
              kind: "ajout",
              nom: "Ajouter une clé",
              placement: "Une nouvelle clé",
              libelle: "Ajouter",
              etat: "Prête, relais si limite",
            },
          ],
        },
      ],
    },
    {
      id: "providers:zai",
      titre: "Z.AI",
      groupes: [
        {
          lignes: [
            { kind: "texte", nom: "Adresse", valeur: "", placement: "Adresse par défaut" },
            { kind: "valeur", nom: "…d41e", valeur: "Utilisée" },
            {
              kind: "ajout",
              nom: "Ajouter une clé",
              placement: "Une nouvelle clé",
              libelle: "Ajouter",
              etat: "Prête, relais si limite",
            },
          ],
        },
      ],
    },
    {
      id: "providers:nvidia",
      titre: "NVIDIA",
      groupes: [
        {
          lignes: [
            { kind: "texte", nom: "Adresse", valeur: "", placement: "Adresse par défaut" },
            { kind: "valeur", nom: "nvapi-…b7", valeur: "Refusée (401)" },
            { kind: "bouton", nom: "Vérifier la clé", libelle: "Vérifier", apres: "Vérifiée à l'instant" },
            {
              kind: "ajout",
              nom: "Remplacer la clé",
              placement: "Une nouvelle clé",
              libelle: "Remplacer",
              etat: "À vérifier",
            },
          ],
        },
      ],
    },
    {
      id: "providers:tavily",
      titre: "Tavily",
      groupes: [
        {
          lignes: [
            { kind: "valeur", nom: "Usage", valeur: "Recherche web" },
            { kind: "texte", nom: "Clé", valeur: "••••••••••••", masque: true },
            { kind: "bouton", nom: "Vérifier la clé", libelle: "Vérifier", apres: "Vérifiée à l'instant" },
          ],
        },
      ],
    },
    {
      id: "providers:exa",
      titre: "Exa",
      groupes: [
        {
          lignes: [
            { kind: "valeur", nom: "Usage", valeur: "Recherche web" },
            { kind: "texte", nom: "Clé", valeur: "", placement: "Aucune clé", masque: true },
          ],
        },
      ],
    },
    {
      id: "providers:ajouter-service",
      titre: "Ajouter un service",
      // Le vrai panneau ajoute un service par UN champ « nom ou adresse » (AddAnything) ;
      // la clé s'ajoute ensuite sur la fiche du service, ici et nulle part ailleurs.
      groupes: [
        {
          lignes: [
            {
              kind: "ajout",
              nom: "Service",
              placement: "Nom (ex. tavily) ou adresse",
              libelle: "Ajouter",
              etat: "Sans clé",
            },
          ],
        },
      ],
    },
    {
      id: "providers:locaux",
      titre: "Modèles sur cette machine",
      groupes: [
        {
          lignes: [
            { kind: "bouton", nom: "Moteur de modèles locaux (llama.cpp)", libelle: "Installer (≈ 200 Mo)", apres: "Installé" },
            {
              kind: "ajout",
              nom: "Ajouter un serveur local",
              placement: "Adresse du serveur local",
              libelle: "Ajouter",
              etat: "Ajouté",
              vide: "Aucun serveur local",
            },
          ],
        },
      ],
    },
    {
      id: "providers:comptes-ajouter",
      titre: "Connexions par compte",
      groupes: [
        {
          lignes: [
            {
              kind: "ajout",
              nom: "Ajouter un compte",
              placement: "Google, GitHub ou Nous",
              libelle: "Connecter",
              etat: "Connecté",
              vide: "Aucun compte connecté",
            },
          ],
        },
      ],
    },
  ],
  ecransNonDessines: {
    "providers:ajouter-fournisseur": "Ajouter un fournisseur",
    "providers:cle-serveur": "Clé d'un serveur ajouté",
    "providers:chat-zai": "Réglages avancés de z.ai",
    "providers:chat-ai-studio": "Réglages avancés de AI Studio",
  },
};

export const ENTREES_AJOUTS = [SKILLS, CONNECTORS, PROVIDERS];
