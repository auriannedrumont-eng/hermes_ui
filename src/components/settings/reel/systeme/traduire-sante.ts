// Traduction à l'affichage du manifeste de santé du lanceur (`desktop/runtime/sante.json`).
//
// Le manifeste est écrit en français par `desktop/hermes-ui.ps1` (noms des prérequis, notes,
// état de l'agent, causes) ; l'interface des réglages est en anglais depuis le 18/12 (voir
// docs/LEXIQUE-PARAMETRES-EN.md). On ne réécrit PAS le manifeste (il appartient au lanceur) :
// on traduit ici, au moment de dessiner la carte « Last startup ». Les textes inconnus passent
// tels quels — jamais de mot inventé à la place d'un autre.

const NOMS: Record<string, string> = {
  Git: "Git",
  "Git (dans le dossier)": "Git (in the folder)",
  "Git (repli système)": "Git (system fallback)",
  Python: "Python",
  "Python (repli système)": "Python (system fallback)",
  "Python portable (dans le dossier)": "Portable Python (in the folder)",
  "pip (dans le portable)": "pip (in the portable)",
  "pip (module python)": "pip (python module)",
  "Passerelle (caddy)": "Gateway (caddy)",
  "Runtime de l'interface (bun)": "Interface runtime (bun)",
  "Droits d'écriture sur le dossier": "Write permission on the folder",
  "Espace disque": "Disk space",
};

/** Nom d'un prérequis du lanceur (`prerequis[].nom`), dans le vocabulaire de l'aperçu. */
export function traduireNomPrerequis(nom: string): string {
  return NOMS[nom] ?? nom;
}

/** Note d'un prérequis (`prerequis[].note`). Vide → vide ; inconnue → telle quelle. */
export function traduireNotePrerequis(note: string): string {
  if (!note) return note;
  const git = /^git version ([0-9][\w.]*?)(?:\.windows\.\d+)? — mises à jour et installation de l'agent actives$/.exec(note);
  if (git) return `${git[1]} — updates and agent install active`;
  const py = /^Python ([0-9][\w.]*) — aucune dépendance au python de Windows$/.exec(note);
  if (py) return `${py[1]} — no dependency on Windows' Python`;
  const disque = /^(\d+(?:[.,]\d+)?) Go libres$/.exec(note);
  if (disque) return `${disque[1]} GB free`;
  const disquePlein = /^(\d+(?:[.,]\d+)?) Go libres — un build a besoin de marge ; libérez de la place$/.exec(note);
  if (disquePlein) return `${disquePlein[1]} GB free — a build needs headroom; free some space`;
  const gitRepli =
    /^repli ce démarrage ; MinGit s'installera dans le dossier au prochain démarrage$/.exec(note);
  if (gitRepli) return "fallback this startup; MinGit will install in the folder at the next startup";
  const gitAbsent = /^mises à jour GitHub et installation de l'agent désactivées ce démarrage$/.exec(note);
  if (gitAbsent) return "GitHub updates and agent install off this startup";
  const pyRepli =
    /^([0-9][\w.]*) — repli ce démarrage ; le Python portable s'installera au prochain démarrage$/.exec(note);
  if (pyRepli) return `${pyRepli[1]} — fallback this startup; portable Python will install at the next startup`;
  if (/^le portable sera réinstallé au prochain démarrage$/.test(note)) return "the portable will be reinstalled at the next startup";
  if (/^installation des dépendances de l'agent impossible$/.test(note)) return "the agent's dependencies cannot be installed";
  if (/^aucun python utilisable ce démarrage/.test(note))
    return "no usable Python this startup — the agent won't install; the interface stays on your keys. Fix: network (portable Python installs itself at the next startup), or python.org";
  if (/^vérifiez que le dossier n['’]?est pas en lecture seule ni verrouillé/.test(note))
    return "check the folder isn't read-only or locked (OneDrive, antivirus)";
  // « Déjà à jour » ou un état simple : on garde la note telle quelle plutôt que de l'inventer.
  return note;
}

/** État de l'agent (`agent.etat`) et sa cause (`agent.cause`). */
export function traduireEtatAgent(etat: string): string {
  switch (etat) {
    case "non installé":
      return "not installed";
    case "certifié":
      return "certified";
    case "installé (dépendances réussies, pas encore certifié)":
      return "installed (dependencies OK, not yet certified)";
    case "installé sans dépendances complètes":
      return "installed without full dependencies";
    default:
      return etat;
  }
}

export function traduireCauseAgent(cause: string): string {
  if (!cause) return cause;
  if (/^l'installation se fera au prochain démarrage \(réseau requis une fois\)$/.test(cause))
    return "install will happen at the next startup (network needed once)";
  if (/^python absent — installez Python puis relancez$/.test(cause))
    return "Python missing — install Python then start again";
  if (/^les dépendances seront retentées au prochain démarrage$/.test(cause))
    return "dependencies will be retried at the next startup";
  return cause;
}
