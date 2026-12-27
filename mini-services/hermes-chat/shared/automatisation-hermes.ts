// Les formes d'Automation et de Profiles, partagées par le service et
// l'écran (report de la maquette, chantier 3 lot 3 — DESIGN-EPURE §83) :
// source unique, côté fil. Aucune logique ici ; les lectures et les gestes
// vivent chez le moteur (engine-hermes-automatisation.ts).

/** Une tâche planifiée du moteur, telle que `cron.manage` la rend. */
export interface TachePlanifiee {
  id: string;
  /** Son nom, ou le début de ce qu'elle fait quand le moteur n'en a pas. */
  nom: string;
  /** Quand elle tourne, dans les mots du moteur (« every monday 9am »). */
  quand: string;
  /** Allumée = elle tournera à son heure ; éteinte = en pause. */
  actif: boolean;
  /** La prochaine fois, telle que le moteur la donne (ou rien). */
  prochaine: string | null;
  /** L'état de sa dernière course, dans les mots du moteur (ou rien). */
  dernierEtat: string | null;
}

/** Une session d'un autre agent (Codex CLI, Claude Code) que ce moteur sait lire. */
export interface SessionEtrangere {
  id: string;
  /** « codex » ou « claude », dans les mots du moteur. */
  source: string;
  titre: string;
  tours: number | null;
}

/** Les sources connues du moteur, dans l'ordre de l'écran ; une source sans
 *  session se lit « No sessions found ». */
export const SOURCES_ETRANGERES = ["codex", "claude"] as const;

/** Un profil du moteur (un dossier de sa maison : ses clés, ses réglages, ses skills). */
export interface ProfilMoteur {
  nom: string;
  /** Le profil que le moteur tient pour défaut. */
  defaut: boolean;
  modele: string | null;
  fournisseur: string | null;
  competences: number | null;
}

export interface ProfilsMoteur {
  profils: ProfilMoteur[];
  /** Le profil SERVI par la passerelle en cours (« current » chez le moteur). */
  courant: string | null;
}
