// Les réglages d'Hermes, écrits à la main dans page.tsx : ce que la loupe cherche
// (recherche-reglages.tsx). Chaque entrée dit son pli, l'écran quand le réglage vit
// derrière une porte, et l'ancre de sa ligne — le voyage de la recherche s'y arrête.
// L'ancre (`ancre` de la ligne, dans page.tsx) et le nom se lisent ensemble : une
// sonde compare, pli par pli sur la maquette servie, les noms rendus à ceux d'ici.

/** Un réglage d'Hermes : la ligne porte son ancre, le voyage s'y arrête. */
export type CibleHermes = { nom: string; pli: string; ecran?: string; ancre: string };

/** Les plis d'Hermes, dans l'ordre de l'accordéon. */
export const PLIS_HERMES = [
  "model",
  "instructions",
  "memoire",
  "capabilities",
  "permissions",
  "automation",
  "profiles",
  "engine",
];

/** Les titres des écrans qu'Hermes dessine lui-même (page.tsx, `ecranRendu`). */
export const TITRES_ECRANS_HERMES: Record<string, string> = {
  tarifs: "Tarifs",
  experts: "Paramètres experts",
  auxiliaires: "Modèles auxiliaires",
  delegues: "Agents délégués",
  repli: "Modèles de repli",
};

export const CIBLES_HERMES: CibleHermes[] = [
  // ── Model ─────────────────────────────────────────────────────────────
  { nom: "Modèle de conversation", pli: "model", ancre: "h-model-modele-de-conversation" },
  { nom: "Effort de raisonnement", pli: "model", ancre: "h-model-effort-de-raisonnement" },
  { nom: "Coût affiché sous les réponses", pli: "model", ancre: "h-model-cout-affiche-sous-les-reponses" },
  { nom: "Tarifs", pli: "model", ancre: "h-model-tarifs" },
  { nom: "Paramètres experts", pli: "model", ancre: "h-model-parametres-experts" },
  { nom: "Modèles auxiliaires", pli: "model", ancre: "h-model-modeles-auxiliaires" },
  { nom: "Agents délégués", pli: "model", ancre: "h-model-agents-delegues" },
  { nom: "Modèles de repli", pli: "model", ancre: "h-model-modeles-de-repli" },
  { nom: "Ajouter un modèle", pli: "model", ecran: "tarifs", ancre: "h-tarifs-ajouter-un-modele" },
  { nom: "Température", pli: "model", ecran: "experts", ancre: "h-experts-temperature" },
  { nom: "Plafond de réponse", pli: "model", ecran: "experts", ancre: "h-experts-plafond-de-reponse" },
  { nom: "Graine", pli: "model", ecran: "experts", ancre: "h-experts-graine" },
  // Les tâches auxiliaires : une ligne chacune, l'ancre par son rang (page.tsx).
  { nom: "Titre de la conversation", pli: "model", ecran: "auxiliaires", ancre: "h-auxiliaires-0" },
  { nom: "Résumé automatique", pli: "model", ecran: "auxiliaires", ancre: "h-auxiliaires-1" },
  { nom: "Description des images", pli: "model", ecran: "auxiliaires", ancre: "h-auxiliaires-2" },
  { nom: "Revue", pli: "model", ecran: "auxiliaires", ancre: "h-auxiliaires-3" },
  { nom: "Curateur des skills", pli: "model", ecran: "auxiliaires", ancre: "h-auxiliaires-4" },
  { nom: "Modèle des agents", pli: "model", ecran: "delegues", ancre: "h-delegues-modele-des-agents" },
  { nom: "Agents en parallèle", pli: "model", ecran: "delegues", ancre: "h-delegues-agents-en-parallele" },
  { nom: "Niveaux sous Hermes", pli: "model", ecran: "delegues", ancre: "h-delegues-niveaux-sous-hermes" },
  { nom: "Délai par agent", pli: "model", ecran: "delegues", ancre: "h-delegues-delai-par-agent" },
  { nom: "Approbation automatique", pli: "model", ecran: "delegues", ancre: "h-delegues-approbation-automatique" },
  { nom: "Ajouter un modèle de repli", pli: "model", ecran: "repli", ancre: "h-repli-ajouter-un-modele-de-repli" },

  // ── Instructions ──────────────────────────────────────────────────────
  { nom: "Instructions personnalisées", pli: "instructions", ancre: "h-instructions-texte" },
  { nom: "Personnalité et ton", pli: "instructions", ancre: "h-instructions-personnalite-et-ton" },
  { nom: "Règles du dossier", pli: "instructions", ancre: "h-instructions-regles-du-dossier" },

  // ── Memory & context ──────────────────────────────────────────────────
  { nom: "Mémoire", pli: "memoire", ancre: "h-memoire-texte" },
  { nom: "Apprentissage automatique", pli: "memoire", ancre: "h-memoire-apprentissage-automatique" },
  { nom: "Fenêtre du modèle", pli: "memoire", ancre: "h-memoire-fenetre-du-modele" },
  { nom: "Seuil du résumé", pli: "memoire", ancre: "h-memoire-seuil-du-resume" },

  // ── Capabilities ──────────────────────────────────────────────────────
  { nom: "Recherche web", pli: "capabilities", ancre: "h-capabilities-recherche-web" },
  { nom: "Analyse d'images", pli: "capabilities", ancre: "h-capabilities-analyse-d-images" },
  { nom: "Génération d'images", pli: "capabilities", ancre: "h-capabilities-generation-d-images" },
  { nom: "Navigateur", pli: "capabilities", ancre: "h-capabilities-navigateur" },
  { nom: "Terminal et fichiers", pli: "capabilities", ancre: "h-capabilities-terminal-et-fichiers" },

  // ── Permissions ───────────────────────────────────────────────────────
  { nom: "Approbation des commandes", pli: "permissions", ancre: "h-permissions-approbation-des-commandes" },
  { nom: "Demandes du moteur dans le fil", pli: "permissions", ancre: "h-permissions-demandes-du-moteur-dans-le-fil" },
  { nom: "Règles et blocs", pli: "permissions", ancre: "h-permissions-regles-et-blocs" },
  { nom: "Points de retour", pli: "permissions", ancre: "h-permissions-points-de-retour" },
  { nom: "Connexions enregistrées", pli: "permissions", ancre: "h-permissions-connexions-enregistrees" },

  // ── Automation ────────────────────────────────────────────────────────
  { nom: "Tâches planifiées", pli: "automation", ancre: "h-automation-taches-planifiees" },
  { nom: "Objectifs et rappels", pli: "automation", ancre: "h-automation-objectifs-et-rappels" },
  { nom: "Fuseau horaire", pli: "automation", ancre: "h-automation-fuseau-horaire" },

  // ── Profiles ──────────────────────────────────────────────────────────
  { nom: "Autres Hermes", pli: "profiles", ancre: "h-profiles-autres-hermes" },
  { nom: "Emporter ou restaurer", pli: "profiles", ancre: "h-profiles-emporter-ou-restaurer" },

  // ── Engine ────────────────────────────────────────────────────────────
  { nom: "Version du moteur", pli: "engine", ancre: "h-engine-version-du-moteur" },
  { nom: "Mise à jour du moteur", pli: "engine", ancre: "h-engine-mise-a-jour-du-moteur" },
  { nom: "Connexion au moteur", pli: "engine", ancre: "h-engine-connexion-au-moteur" },
  { nom: "Étapes du moteur", pli: "engine", ancre: "h-engine-etapes-du-moteur" },
];
