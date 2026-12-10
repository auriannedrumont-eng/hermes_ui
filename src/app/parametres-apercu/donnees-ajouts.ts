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
  plis: [
    {
      id: "skills:gestion",
      titre: "Gestion des skills",
      valeur: "53 installés",
      groupes: [
        {
          lignes: [
            { kind: "porte", nom: "Installés", valeur: "53 skills", ecran: "skills:installes" },
            { kind: "porte", nom: "Découvrir", ecran: "skills:decouvrir" },
            { kind: "porte", nom: "Créer un skill", ecran: "skills:creer" },
            { kind: "porte", nom: "Mises à jour", valeur: "1 disponible", ecran: "skills:mises-a-jour" },
            { kind: "porte", nom: "Maintenance", valeur: "Tous les 7 jours", ecran: "skills:maintenance" },
            { kind: "porte", nom: "Sources", valeur: "2 sources", ecran: "skills:sources" },
          ],
        },
      ],
    },
    {
      id: "skills:avance",
      titre: "Avancé",
      valeur: "4 réglages experts",
      groupes: [
        {
          lignes: [
            { kind: "interrupteur", nom: "Historique des installations", valeur: true, attend: "redemarrage" },
            { kind: "choix", nom: "Longueur des descriptions", valeur: "Par défaut", options: ["Par défaut", "Courte", "Complète"], attend: "redemarrage" },
            { kind: "choix", nom: "Durée maximale d'une commande de skill", valeur: "Par défaut", options: ["Par défaut", "1 min", "5 min", "15 min"], attend: "redemarrage" },
            { kind: "interrupteur", nom: "Variables remplacées dans les skills", valeur: true, attend: "redemarrage" },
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
      note: "8 affichés sur 53",
      groupes: [
        {
          libelle: "Rédaction",
          lignes: [
            { kind: "interrupteur", nom: "revue-de-code", valeur: true, attend: "conversation" },
            { kind: "interrupteur", nom: "resume-de-reunion", valeur: true, attend: "conversation" },
            { kind: "interrupteur", nom: "compte-rendu", valeur: false, attend: "conversation" },
          ],
        },
        {
          libelle: "Bureautique",
          lignes: [
            { kind: "interrupteur", nom: "tableur", valeur: true, attend: "conversation" },
            { kind: "interrupteur", nom: "presentation", valeur: true, attend: "conversation" },
          ],
        },
        {
          libelle: "Recherche",
          lignes: [
            { kind: "interrupteur", nom: "veille-actualites", valeur: true, attend: "conversation" },
            { kind: "interrupteur", nom: "traduction", valeur: false, attend: "conversation" },
            { kind: "interrupteur", nom: "veille-depots", valeur: true, attend: "conversation" },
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
        { libelle: "Tout mettre à jour", variante: "plein", tout: true, apres: "53 skills à jour." },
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
    "skills:decouvrir": "Découvrir",
    "skills:creer": "Créer un skill",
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
      valeur: "5 réglages experts",
      groupes: [
        {
          lignes: [
            { kind: "choix", nom: "Attente des serveurs au premier tour", valeur: "Par défaut", options: ["Par défaut", "10 s", "30 s", "1 min"], attend: "redemarrage" },
            { kind: "interrupteur", nom: "Recharger dès qu'un fichier change", valeur: false, attend: "redemarrage" },
            { kind: "choix", nom: "Serveurs découverts à la fois", valeur: "Par défaut", options: ["Par défaut", "5", "10", "20"], attend: "redemarrage" },
            { kind: "interrupteur", nom: "Un processus par plugin", valeur: true, attend: "redemarrage" },
            { kind: "choix", nom: "Délais des plugins", valeur: "Par défaut", options: ["Par défaut", "Courts", "Longs"], attend: "redemarrage" },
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
            { kind: "porte", nom: "NVIDIA", valeur: "Clé refusée", ecran: "providers:nvidia" },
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
            { kind: "porte", nom: "AI Studio", valeur: "Connexion à faire", ecran: "providers:chat-ai-studio" },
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
          lignes: [{ kind: "porte", nom: "Ajouter un compte", ecran: "providers:comptes-ajouter" }],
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
    "providers:ajouter-service": "Ajouter un service",
    "providers:cle-serveur": "Clé d'un serveur ajouté",
    "providers:chat-zai": "Réglages avancés de z.ai",
    "providers:chat-ai-studio": "Réglages avancés de AI Studio",
  },
};

export const ENTREES_AJOUTS = [SKILLS, CONNECTORS, PROVIDERS];
