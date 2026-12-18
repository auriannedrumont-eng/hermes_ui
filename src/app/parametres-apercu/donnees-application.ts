// Données des six entrées du groupe « Application » : Conversations, Modes,
// Appearance, General, Data & Privacy, System. Contenu repris de la maquette de
// référence (design/parametres-v6/05-trois-familles.html) et de l'arbre v4
// (design/parametres-v7/ARBORESCENCE-PARAMETRES-v4.md) : aucun réglage perdu,
// mais sur la ligne « nom + une chose à droite ». Un réglage n'a qu'une maison,
// celle que lui donne l'arbre v4. Données fictives.
import type { EntreeDonnees } from "./donnees-types";

const MODELES = ["hermes-4-70b", "hermes-4-405b", "glm-5.4", "glm-4.7"];

// ── Conversations ─────────────────────────────────────────────────────────
// Les groupes nommés d'UI-SECTIONS §5, plus le pli « Nouvelles conversations »
// (arbre : Defaults). Arbre : Composer, Voice, Prompt library, Defaults,
// Favorite models, Presets, Projects & folders, History, Artifacts.
// Découpe du 18/12 (303, DESIGN-EPURE §38) : « Dossiers et historique » (8 lignes,
// 4 sujets) devient trois plis — Dossier de travail, Historique, Documents ; le
// classement des premières conversations rejoint « Nouvelles conversations » ;
// les deux lignes de saisie rejoignent « Barre d'envoi » ; le pli « Voix » ne
// garde que la voix et ajoute la dictée (arbre : Voice — dictée, lecture à voix
// haute) ; les chiffres d'usage quittent le pli des réglages pour un écran, sur
// une porte. Puis (305) : le dossier de travail en tête — c'est le contexte de tout le
// reste — et neuf libellés obscurs renommés (DESIGN-EPURE §38).
// L'écart à la valeur d'origine (§40) : deux exemples visibles dès l'ouverture, dans
// « Historique » — l'ordre des conversations par nom, les conversations éphémères allumées.
// Ni l'une ni l'autre ne touche à l'archivage : la valeur du bloc fermé reste vraie.
export const CONVERSATIONS: EntreeDonnees = {
  id: "conversations",
  titre: "Conversations",
  plis: [
    {
      id: "conversations:dossier-de-travail",
      titre: "Dossier de travail",
      valeur: "Aucun",
      groupes: [
        {
          lignes: [
            { kind: "texte", nom: "Emplacement du dossier", valeur: "", placement: "Aucun dossier" },
            { kind: "valeur", nom: "Règles du dossier (AGENTS.md)", valeur: "Absentes" },
            { kind: "bouton", nom: "Créer le fichier de règles", libelle: "Créer", apres: "Créé" },
          ],
        },
      ],
    },
    {
      id: "conversations:nouvelles-conversations",
      titre: "Nouvelles conversations",
      valeur: "Chat",
      groupes: [
        {
          lignes: [
            { kind: "choix", nom: "Mode des nouvelles conversations", valeur: "Chat", options: ["Chat", "Plan", "Code", "Comparer", "Débat", "Conseil", "Auto"] },
            { kind: "interrupteur", nom: "Étapes au-dessus de la réponse", valeur: true },
            { kind: "interrupteur", nom: "Modèle de chaque étape", valeur: true },
            { kind: "choix", nom: "Projet de la première conversation", valeur: "Projets Hermes", options: ["Projets Hermes", "Site vitrine", "Demander"] },
          ],
        },
      ],
    },
    {
      id: "conversations:barre-envoi",
      titre: "Barre d'envoi",
      valeur: "Web, micro, image, agents",
      groupes: [
        {
          lignes: [
            { kind: "interrupteur", nom: "Bouton web", valeur: true },
            { kind: "interrupteur", nom: "Bouton micro", valeur: true },
            { kind: "interrupteur", nom: "Bouton image", valeur: true },
            { kind: "interrupteur", nom: "Bouton agents", valeur: true },
            { kind: "segmente", nom: "Touche Entrée", valeur: "Entrée : envoyer", options: ["Entrée : envoyer", "Entrée : retour"] },
            { kind: "interrupteur", nom: "Replier les longs textes collés", valeur: true },
            { kind: "interrupteur", nom: "Commandes « / » du moteur", valeur: true },
          ],
        },
      ],
    },
    {
      id: "conversations:voix",
      titre: "Voix",
      valeur: "Voix du système",
      groupes: [
        {
          lignes: [
            { kind: "choix", nom: "Voix de lecture", valeur: "Voix du système", options: ["Voix du système", "Autre…"] },
            { kind: "interrupteur", nom: "Lecture automatique", valeur: false },
            { kind: "interrupteur", nom: "Dictée vocale", valeur: true },
            { kind: "valeur", nom: "Mot de réveil", valeur: "À venir" },
          ],
        },
      ],
    },
    {
      id: "conversations:pendant-un-tour",
      titre: "Pendant un tour",
      valeur: "Mettre en file",
      groupes: [
        {
          lignes: [
            { kind: "segmente", nom: "Envoi pendant un tour", valeur: "Mettre en file", options: ["Mettre en file", "Interrompre", "Rediriger"] },
            { kind: "interrupteur", nom: "Question en passant", valeur: true },
            { kind: "interrupteur", nom: "Tâche en arrière-plan", valeur: true },
          ],
        },
      ],
    },
    {
      id: "conversations:modeles-et-prompts",
      titre: "Modèles et prompts",
      valeur: "3 favoris · 2 prompts",
      groupes: [
        {
          lignes: [
            { kind: "porte", nom: "Modèles favoris", valeur: "3 épinglés", ecran: "conversations:modeles-favoris" },
            { kind: "porte", nom: "Bibliothèque de prompts", valeur: "2 prompts", ecran: "conversations:prompts" },
            { kind: "porte", nom: "Jeux de réglages", valeur: "3 jeux", ecran: "conversations:presets" },
          ],
        },
      ],
    },
    {
      id: "conversations:historique",
      titre: "Historique",
      valeur: "Sans archivage automatique",
      groupes: [
        {
          lignes: [
            { kind: "choix", nom: "Ordre des conversations", valeur: "Nom (A → Z)", origine: "Récents", options: ["Récents", "Nom (A → Z)"] },
            { kind: "interrupteur", nom: "Archivage automatique", valeur: false },
            { kind: "choix", nom: "Délai d'archivage", valeur: "90 jours", options: ["30 jours", "90 jours", "1 an"], selon: "Archivage automatique" },
            { kind: "interrupteur", nom: "Conversations éphémères par défaut", valeur: true, origine: false },
          ],
        },
      ],
    },
    {
      id: "conversations:documents",
      titre: "Documents",
      valeur: "Panneau et aperçu actifs",
      groupes: [
        {
          lignes: [
            { kind: "interrupteur", nom: "Ouvrir le panneau des documents", valeur: true },
            { kind: "interrupteur", nom: "Prévisualiser les documents", valeur: true },
          ],
        },
      ],
    },
    {
      id: "conversations:statistiques",
      titre: "Statistiques d'usage",
      valeur: "0,42 $",
      groupes: [
        {
          lignes: [
            { kind: "segmente", nom: "Période", valeur: "7 jours", options: ["7 jours", "30 jours"] },
            { kind: "porte", nom: "Chiffres d'usage", valeur: "12 sessions · 148 messages", ecran: "conversations:chiffres-usage" },
          ],
        },
      ],
    },
  ],
  ecrans: [
    {
      id: "conversations:modeles-favoris",
      titre: "Modèles favoris",
      note: "Trois au plus",
      groupes: [
        {
          libelle: "Épinglés en tête du sélecteur",
          lignes: [
            { kind: "interrupteur", nom: MODELES[0], valeur: true },
            { kind: "interrupteur", nom: MODELES[1], valeur: true },
            { kind: "interrupteur", nom: MODELES[2], valeur: true },
            { kind: "interrupteur", nom: MODELES[3], valeur: false },
            { kind: "interrupteur", nom: "deepseek-v4.1-flash", valeur: false },
            { kind: "interrupteur", nom: "qwen-4-flash", valeur: false },
          ],
        },
      ],
    },
    {
      id: "conversations:prompts",
      titre: "Bibliothèque de prompts",
      groupes: [
        {
          lignes: [
            {
              kind: "ajout",
              nom: "Ajouter un prompt",
              placement: "Titre du prompt",
              libelle: "Ajouter",
              etat: "Jamais utilisé",
              vide: "Aucun prompt",
              elements: [
                { nom: "Revue de code stricte", etat: "Utilisé hier" },
                { nom: "Rédaction simplifiée", etat: "Utilisé le 2 déc." },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "conversations:presets",
      titre: "Jeux de réglages",
      groupes: [
        {
          lignes: [
            { kind: "bouton", nom: "Défaut · hermes-4-70b · Moyen · web", libelle: "Appliquer", confirme: "Jeu « Défaut » appliqué." },
            { kind: "bouton", nom: "Code du soir · hermes-4-405b · Élevé · sans web", libelle: "Appliquer", confirme: "Jeu « Code du soir » appliqué." },
            { kind: "bouton", nom: "Rédaction · glm-5.4 · sans effort · web", libelle: "Appliquer", confirme: "Jeu « Rédaction » appliqué." },
          ],
        },
      ],
      pied: [
        { libelle: "Dupliquer…", variante: "contour", apres: "Jeu dupliqué." },
        { libelle: "Créer un jeu de réglages", variante: "plein", apres: "Jeu créé à partir des réglages actuels." },
      ],
    },
    {
      id: "conversations:chiffres-usage",
      titre: "Chiffres d'usage",
      groupes: [
        {
          lignes: [
            { kind: "valeur", nom: "Sessions", valeur: "12" },
            { kind: "valeur", nom: "Messages", valeur: "148" },
            { kind: "valeur", nom: "Coût", valeur: "0,42 $" },
          ],
        },
      ],
    },
  ],
  ecransNonDessines: {},
};

// ── Modes ─────────────────────────────────────────────────────────────────
// Un pli par mode — Chat, Plan, Code, Compare, Debate, Council, Auto : modèle
// et consigne. Le mode de départ vit dans Conversations (arbre : Defaults).
export const MODES: EntreeDonnees = {
  id: "modes",
  titre: "Modes",
  plis: [
    {
      id: "modes:chat",
      titre: "Chat",
      valeur: "Modèle principal",
      groupes: [
        {
          lignes: [
            { kind: "choix", nom: "Modèle du mode", valeur: "Modèle principal", options: ["Modèle principal", ...MODELES.slice(1), "Chat IA web"] },
            { kind: "texte", nom: "Consigne du mode", valeur: "", placement: "Ex. : réponds en français, de façon brève", lignes: 3 },
          ],
        },
      ],
    },
    {
      id: "modes:plan",
      titre: "Plan",
      valeur: "Consigne personnalisée",
      groupes: [
        {
          lignes: [
            { kind: "choix", nom: "Modèle du mode", valeur: "Modèle principal", options: ["Modèle principal", MODELES[1], MODELES[0]] },
            { kind: "texte", nom: "Consigne du mode", valeur: "Propose un plan numéroté avant toute action. Attends mon accord avant de modifier quoi que ce soit.", lignes: 3 },
          ],
        },
      ],
    },
    {
      id: "modes:code",
      titre: "Code",
      valeur: "Consigne personnalisée",
      groupes: [
        {
          lignes: [
            { kind: "choix", nom: "Modèle du mode", valeur: "Modèle principal", options: ["Modèle principal", MODELES[2]] },
            { kind: "texte", nom: "Consigne du mode", valeur: "Lis le fichier avant de le modifier. Lance les tests après chaque changement et montre le résultat.", lignes: 3 },
          ],
        },
      ],
    },
    {
      id: "modes:comparer",
      titre: "Comparer",
      valeur: "2 voix",
      groupes: [
        {
          lignes: [
            { kind: "choix", nom: "Voix A", valeur: MODELES[1], options: MODELES },
            { kind: "choix", nom: "Voix B", valeur: MODELES[0], options: MODELES },
            { kind: "texte", nom: "Consigne commune", valeur: "", placement: "Optionnelle", lignes: 3 },
          ],
        },
      ],
    },
    {
      id: "modes:debat",
      titre: "Débat",
      valeur: "3 tours",
      groupes: [
        {
          lignes: [
            { kind: "compteur", nom: "Tours par défaut", valeur: 3, min: 3, max: 10 },
            { kind: "compteur", nom: "Longueur d'une intervention (caractères)", valeur: 2000, min: 500, max: 8000, pas: 500 },
            { kind: "valeur", nom: "Angles des conseillers", valeur: "Sceptique, Pragmatique, Innovateur" },
          ],
        },
        {
          libelle: "Modèles des voix",
          lignes: [
            { kind: "choix", nom: "Sceptique", valeur: "Modèle principal", options: ["Modèle principal", ...MODELES] },
            { kind: "choix", nom: "Pragmatique", valeur: "Modèle principal", options: ["Modèle principal", ...MODELES] },
            { kind: "choix", nom: "Innovateur", valeur: "Modèle principal", options: ["Modèle principal", ...MODELES] },
            { kind: "choix", nom: "Juge", valeur: "Modèle principal", options: ["Modèle principal", ...MODELES] },
          ],
        },
        {
          lignes: [
            { kind: "texte", nom: "Consigne des voix", valeur: "Une intervention par tour, {angle}, {tours} tours au total.", lignes: 3 },
          ],
        },
      ],
    },
    {
      id: "modes:conseil",
      titre: "Conseil",
      valeur: "3 membres",
      groupes: [
        {
          lignes: [
            { kind: "compteur", nom: "Membres par défaut", valeur: 3, min: 2, max: 5 },
            { kind: "valeur", nom: "Lecture seule", valeur: "Toujours en place" },
          ],
        },
        {
          libelle: "Modèles des voix",
          lignes: [
            { kind: "choix", nom: "Membre A", valeur: "Modèle principal", options: ["Modèle principal", ...MODELES] },
            { kind: "choix", nom: "Membre B", valeur: "Modèle principal", options: ["Modèle principal", ...MODELES] },
            { kind: "choix", nom: "Président", valeur: "Modèle principal", options: ["Modèle principal", ...MODELES] },
          ],
        },
        {
          lignes: [{ kind: "texte", nom: "Consigne des voix", valeur: "", placement: "Optionnelle", lignes: 3 }],
        },
      ],
    },
    {
      id: "modes:auto",
      titre: "Auto",
      valeur: "4 étapes",
      groupes: [
        {
          lignes: [
            { kind: "interrupteur", nom: "Débat préalable", valeur: true },
            { kind: "compteur", nom: "Reprises après échec", valeur: 2, min: 0, max: 3 },
          ],
        },
        {
          libelle: "Modèles des étapes",
          lignes: [
            { kind: "choix", nom: "Débat", valeur: "Modèle principal", options: ["Modèle principal", ...MODELES] },
            { kind: "choix", nom: "Plan", valeur: "Modèle principal", options: ["Modèle principal", ...MODELES] },
            { kind: "choix", nom: "Code", valeur: "Modèle principal", options: ["Modèle principal", ...MODELES] },
            { kind: "choix", nom: "Test", valeur: "Modèle principal", options: ["Modèle principal", ...MODELES] },
          ],
        },
        {
          libelle: "Consignes des étapes",
          lignes: [
            { kind: "texte", nom: "Débat", valeur: "Cadre le besoin en trois questions courtes avant de proposer.", lignes: 3 },
            { kind: "texte", nom: "Plan", valeur: "", placement: "Optionnelle", lignes: 3 },
            { kind: "texte", nom: "Code", valeur: "", placement: "Optionnelle", lignes: 3 },
            { kind: "texte", nom: "Test", valeur: "", placement: "Optionnelle", lignes: 3 },
          ],
        },
      ],
    },
  ],
  ecrans: [],
  ecransNonDessines: {},
};

// ── Appearance ────────────────────────────────────────────────────────────
// Arbre : Theme, Layout, Fonts & size, Reasoning blocks, Context gauge,
// Timestamps (+ Animations, Contraste renforcé, Barre latérale de la passe A).
export const APPEARANCE: EntreeDonnees = {
  id: "appearance",
  titre: "Appearance",
  plat: true,
  plis: [
    {
      id: "appearance:theme-et-texte",
      titre: "Thème et texte",
      valeur: "Sombre",
      groupes: [
        {
          lignes: [
            { kind: "segmente", nom: "Thème", valeur: "Sombre", options: ["Système", "Clair", "Sombre"] },
            { kind: "choix", nom: "Police et taille", valeur: "Système · 14 px", options: ["Système · 14 px", "Système · 15 px", "Système · 16 px"] },
            { kind: "interrupteur", nom: "Contraste renforcé", valeur: false },
            { kind: "segmente", nom: "Animations", valeur: "Suivre le système", options: ["Suivre le système", "Réduites", "Normales"] },
          ],
        },
      ],
    },
    {
      id: "appearance:dans-la-conversation",
      titre: "Dans la conversation",
      valeur: "Raisonnement affiché",
      groupes: [
        {
          lignes: [
            { kind: "interrupteur", nom: "Afficher le raisonnement", valeur: true },
            { kind: "interrupteur", nom: "Place restante autour de l'envoi", valeur: true },
            { kind: "interrupteur", nom: "Heure devant chaque message", valeur: false },
          ],
        },
      ],
    },
    {
      id: "appearance:colonnes",
      titre: "Colonnes",
      valeur: "19 %",
      groupes: [
        {
          lignes: [
            { kind: "curseur", nom: "Largeur de la colonne des conversations", valeur: 19, min: 12, max: 40, unite: "%" },
            { kind: "interrupteur", nom: "Colonne des conversations masquée", valeur: false },
          ],
        },
      ],
    },
    {
      id: "appearance:avance",
      titre: "Avancé",
      valeur: "1 réglage expert",
      avance: true,
      // Le nom vient de l'arbre v4 (passe A : « Avancé — 1 : verbosité des
      // outils ») ; la maquette ne donne aucun choix : la valeur se lit.
      groupes: [
        {
          lignes: [{ kind: "valeur", nom: "Verbosité des outils", valeur: "Normale" }],
        },
      ],
    },
  ],
  ecrans: [],
  ecransNonDessines: {},
};

// ── General ───────────────────────────────────────────────────────────────
// Arbre : Language, Startup, Notifications, Keyboard shortcuts, Experimental features.
export const GENERAL: EntreeDonnees = {
  id: "general",
  titre: "General",
  plis: [
    {
      id: "general:langue-et-demarrage",
      titre: "Langue et démarrage",
      valeur: "Français",
      groupes: [
        {
          lignes: [
            { kind: "choix", nom: "Langue de l'interface", valeur: "Français", options: ["Français", "English"] },
            { kind: "interrupteur", nom: "Rouvrir la dernière conversation", valeur: true },
            { kind: "interrupteur", nom: "Lancer avec Windows", valeur: false },
          ],
        },
      ],
    },
    {
      id: "general:notifications",
      titre: "Notifications",
      valeur: "Son et alertes actifs",
      groupes: [
        {
          lignes: [
            { kind: "interrupteur", nom: "Son de fin de réponse", valeur: true },
            { kind: "interrupteur", nom: "Fenêtre clignotante en fin de réponse", valeur: true },
            { kind: "interrupteur", nom: "Alertes de mise à jour", valeur: true },
          ],
        },
      ],
    },
    {
      id: "general:raccourcis-clavier",
      titre: "Raccourcis clavier",
      valeur: "Ctrl+, ouvre les Paramètres",
      groupes: [
        {
          lignes: [
            { kind: "valeur", nom: "Ouvrir les Paramètres", valeur: "Ctrl+," },
            { kind: "valeur", nom: "Ouvrir la palette de commande", valeur: "Ctrl+K" },
            { kind: "valeur", nom: "Ouvrir les dossiers", valeur: "Ctrl+Maj+O" },
            { kind: "valeur", nom: "Fermer le volet ou le menu ouvert", valeur: "Échap" },
          ],
        },
      ],
    },
    {
      id: "general:fonctions-en-essai",
      titre: "Fonctions en essai",
      valeur: "Désactivées",
      groupes: [
        {
          lignes: [{ kind: "interrupteur", nom: "Fonctions en essai", valeur: false }],
        },
      ],
    },
  ],
  ecrans: [],
  ecransNonDessines: {},
};

// ── Data & Privacy ────────────────────────────────────────────────────────
// Arbre : Storage, Export & delete, Shared links, Data sharing (+ les
// préférences de l'application, passe A). Le partage de diagnostic —
// l'autorisation et le geste — vit ici et nulle part ailleurs (DESIGN-EPURE §14).
export const DONNEES: EntreeDonnees = {
  id: "donnees",
  titre: "Data & Privacy",
  plis: [
    {
      id: "donnees:vos-donnees",
      titre: "Vos données",
      valeur: "38 fichiers · 12 Mo",
      groupes: [
        {
          lignes: [
            { kind: "porte", nom: "Documents générés", valeur: "38 fichiers · 12 Mo", ecran: "donnees:documents" },
            { kind: "porte", nom: "Exporter ou supprimer", ecran: "donnees:exporter-ou-supprimer" },
            { kind: "porte", nom: "Préférences de l'application", ecran: "donnees:preferences" },
            { kind: "porte", nom: "Liens publics", valeur: "Aucun", ecran: "donnees:liens-publics" },
            { kind: "interrupteur", nom: "Partage de diagnostic et télémétrie", valeur: false },
            { kind: "bouton", nom: "Envoyer un diagnostic", libelle: "Partager…", confirme: "Diagnostic partagé." },
          ],
        },
      ],
    },
  ],
  ecrans: [
    {
      id: "donnees:documents",
      titre: "Documents générés",
      groupes: [
        {
          libelle: "Par projet",
          lignes: [
            { kind: "valeur", nom: "Projets Hermes", valeur: "21 fichiers · 7,4 Mo" },
            { kind: "valeur", nom: "Site vitrine", valeur: "11 fichiers · 3,1 Mo" },
            { kind: "valeur", nom: "Suivi des ventes", valeur: "6 fichiers · 1,5 Mo" },
          ],
        },
        {
          lignes: [
            { kind: "valeur", nom: "Documents épinglés", valeur: "3 fichiers" },
            { kind: "valeur", nom: "Versions dépassées", valeur: "6 à nettoyer" },
          ],
        },
      ],
      pied: [{ libelle: "Nettoyer les versions dépassées", variante: "contour", apres: "6 versions dépassées supprimées." }],
    },
    {
      id: "donnees:exporter-ou-supprimer",
      titre: "Exporter ou supprimer",
      groupes: [
        {
          lignes: [
            { kind: "bouton", nom: "Exporter une conversation", libelle: "Exporter…", confirme: "Conversation exportée en Markdown." },
            { kind: "bouton", nom: "Supprimer une conversation", libelle: "Supprimer…", confirme: "Conversation supprimée." },
          ],
        },
      ],
    },
    {
      id: "donnees:preferences",
      titre: "Préférences de l'application",
      groupes: [
        {
          lignes: [
            { kind: "bouton", nom: "Exporter les préférences", libelle: "Exporter…", confirme: "Préférences exportées." },
            { kind: "bouton", nom: "Restaurer des préférences", libelle: "Importer…", confirme: "Préférences restaurées." },
            { kind: "bouton", nom: "Remettre les préférences à zéro", libelle: "Réinitialiser…", confirme: "Préférences réinitialisées." },
          ],
        },
      ],
    },
    {
      id: "donnees:liens-publics",
      titre: "Liens publics",
      groupes: [
        {
          lignes: [{ kind: "valeur", nom: "Liens créés depuis l'en-tête", valeur: "Aucun" }],
        },
      ],
    },
  ],
  ecransNonDessines: {},
};

// ── System ────────────────────────────────────────────────────────────────
// Arbre : App updates, Health check — l'application et son service ; le moteur
// vit dans Hermes › Engine. La liste d'états du dernier démarrage a le droit de
// dire l'état d'une autre maison (DESIGN-EPURE §14) : ce sont des états, pas
// des réglages.
export const SYSTEME: EntreeDonnees = {
  id: "systeme",
  titre: "System",
  plis: [
    {
      id: "systeme:application",
      titre: "Application",
      valeur: "Mise à jour disponible",
      exception: "action",
      groupes: [
        {
          lignes: [
            { kind: "valeur", nom: "Version installée", valeur: "1.4.2" },
            { kind: "bouton", nom: "Installer la mise à jour 1.4.3", libelle: "Mettre à jour", apres: "Installée" },
            { kind: "interrupteur", nom: "Vérification automatique", valeur: true },
            { kind: "choix", nom: "Fréquence des vérifications", valeur: "Toutes les 6 h", options: ["Toutes les 6 h", "Une fois par jour", "À l'ouverture"] },
            { kind: "porte", nom: "Historique des mises à jour", valeur: "3 mises à jour", ecran: "systeme:historique" },
          ],
        },
      ],
    },
    {
      id: "systeme:demarrage",
      titre: "Dernier démarrage",
      valeur: "Aujourd'hui à 09:10",
      groupes: [
        {
          libelle: "Application",
          lignes: [
            { kind: "valeur", nom: "Python portable", valeur: "3.12.4" },
            { kind: "valeur", nom: "Bun", valeur: "1.2.21" },
            { kind: "valeur", nom: "Interface", valeur: "À jour" },
          ],
        },
        {
          libelle: "Service et moteur",
          lignes: [
            { kind: "valeur", nom: "Service de chat", valeur: "4 vérifications sur 4" },
            { kind: "valeur", nom: "Moteur Hermes", valeur: "Branché · 4 sur 4" },
            { kind: "valeur", nom: "Fichiers de clés", valeur: "3 fournisseurs lus" },
          ],
        },
      ],
    },
  ],
  ecrans: [],
  ecransNonDessines: {
    "systeme:historique": "Historique des mises à jour",
  },
};

export const ENTREES_APPLICATION = [CONVERSATIONS, MODES, APPEARANCE, GENERAL, DONNEES, SYSTEME];
