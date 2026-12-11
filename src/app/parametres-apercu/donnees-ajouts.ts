// Données des trois entrées du groupe « Ajouts » : Skills, Connectors, Providers.
// Contenu repris de la maquette de référence (design/parametres-v6/05-trois-familles.html)
// et de l'arbre v4 (design/parametres-v7/ARBORESCENCE-PARAMETRES-v4.md) : aucun
// réglage perdu, mais sur la ligne « nom + une chose à droite ». Un réglage n'a
// qu'une maison : les clés, les fournisseurs, les services et les chats du web
// vivent dans Providers, nulle part ailleurs. Données fictives.
import type { EntreeDonnees } from "./donnees-types";

// ── Skills ────────────────────────────────────────────────────────────────
// Arbre : Installed, Discover, Create, Updates, Maintenance, Sources & bundles.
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
      // La catégorie de sujet devient un filtre (DESIGN-EPURE §16). « Sans catégorie »
      // existe vraiment : dix skills vivent à la racine du dossier des skills.
      filtre: {
        nom: "Catégorie",
        defaut: "Toutes",
        options: [
          "Toutes",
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
        ],
      },
      // Les quatre origines, dans l'ordre de la décision du 11/12, et leurs registres
      // (mesurés sur le profil : 236 skills affichés). Moteur : `.bundled_manifest`, 64.
      // Catalogue : `.hub/lock.json`, 4 (12 installés, dont 8 déjà fournis). À toi : le
      // reste du profil, 162 — la marque `created_by` ne dit pas qui a écrit, donc elle
      // ne sépare pas. Projets : le TIER PROJET du moteur (6 skills dans 4 dépôts
      // listés par `skills.trusted_project_dirs`), chargés seulement dans les
      // conversations de leur dossier — les noms de l'aperçu sont des exemples.
      note: "un skill de projet ne se charge que dans son dossier · l'interrupteur vaut pour les nouvelles conversations",
      total: 236,
      groupes: [
        {
          libelle: "À toi · 162",
          lignes: [
            { kind: "interrupteur", nom: "revue-de-code", valeur: true, attend: "conversation", categorie: "software-development" },
            { kind: "interrupteur", nom: "resume-de-reunion", valeur: true, attend: "conversation", categorie: "productivity" },
            { kind: "interrupteur", nom: "veille-actualites", valeur: true, attend: "conversation", categorie: "research" },
            { kind: "interrupteur", nom: "plan-editorial", valeur: false, attend: "conversation", categorie: "creative" },
            { kind: "interrupteur", nom: "brouillons", valeur: true, attend: "conversation", categorie: "Sans catégorie" },
          ],
        },
        {
          libelle: "Projets · 6",
          lignes: [],
          sousGroupes: [
            {
              libelle: "Projets Hermes · 2",
              lignes: [
                { kind: "interrupteur", nom: "suivi-des-taches", valeur: true, attend: "conversation", categorie: "productivity" },
                { kind: "interrupteur", nom: "notes-de-version", valeur: true, attend: "conversation", categorie: "software-development" },
              ],
            },
            {
              libelle: "Site vitrine · 2",
              lignes: [
                { kind: "interrupteur", nom: "pages-wordpress", valeur: true, attend: "conversation", categorie: "web" },
                { kind: "interrupteur", nom: "textes-du-site", valeur: true, attend: "conversation", categorie: "creative" },
              ],
            },
            {
              libelle: "Suivi des ventes · 1",
              lignes: [
                { kind: "interrupteur", nom: "import-des-factures", valeur: true, attend: "conversation", categorie: "productivity" },
              ],
            },
            {
              libelle: "Veille tarifs · 1",
              lignes: [
                { kind: "interrupteur", nom: "releve-des-prix", valeur: true, attend: "conversation", categorie: "research" },
              ],
            },
          ],
        },
        {
          libelle: "Catalogue · 4",
          lignes: [
            { kind: "interrupteur", nom: "excalidraw", valeur: true, attend: "conversation", categorie: "creative" },
            { kind: "interrupteur", nom: "llama-cpp", valeur: true, attend: "conversation", categorie: "mlops" },
            { kind: "interrupteur", nom: "huggingface-hub", valeur: true, attend: "conversation", categorie: "mlops" },
            { kind: "interrupteur", nom: "weights-and-biases", valeur: false, attend: "conversation", categorie: "mlops" },
          ],
        },
        {
          // Fournis avec Hermes : se désactivent, ne se suppriment pas ; fermés au repos.
          libelle: "Moteur",
          valeur: "64 skills",
          ferme: true,
          lignes: [
            { kind: "interrupteur", nom: "docx", valeur: true, attend: "conversation", categorie: "productivity" },
            { kind: "interrupteur", nom: "pdf", valeur: true, attend: "conversation", categorie: "productivity" },
            { kind: "interrupteur", nom: "xlsx", valeur: true, attend: "conversation", categorie: "productivity" },
            { kind: "interrupteur", nom: "arxiv", valeur: true, attend: "conversation", categorie: "research" },
          ],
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
          lignes: [
            { kind: "porte", nom: "pdf", valeur: "Officiel", ecran: "skills:fiche-pdf" },
            { kind: "porte", nom: "notion", valeur: "Officiel", ecran: "skills:fiche-autre" },
            { kind: "porte", nom: "himalaya", valeur: "Communauté", ecran: "skills:fiche-autre" },
            { kind: "porte", nom: "obsidian", valeur: "Officiel", ecran: "skills:fiche-autre" },
          ],
        },
      ],
    },
    {
      id: "skills:fiche-pdf",
      titre: "pdf",
      // La fiche d'un skill du catalogue : ce qu'il fait (son propre texte), d'où il
      // vient, et sa catégorie — qui vient avec lui, demandée seulement si elle manque.
      resume: "Lire, créer, fusionner et remplir des PDF.",
      groupes: [
        {
          lignes: [
            { kind: "valeur", nom: "Source", valeur: "Officiel" },
            { kind: "valeur", nom: "Catégorie", valeur: "productivity" },
            { kind: "valeur", nom: "Fichiers", valeur: "3 fichiers" },
          ],
        },
      ],
      pied: [
        {
          libelle: "Installer",
          variante: "plein",
          apres: "pdf installé — sa fiche est dans « Installés ».",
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
              options: [
                "software-development",
                "productivity",
                "creative",
                "research",
                "mlops",
                "meta",
                "web",
                "Nouvelle catégorie…",
              ],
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
  ecransNonDessines: {
    "skills:fiche-autre": "Fiche d'un skill du catalogue",
  },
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
