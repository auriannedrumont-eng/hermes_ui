// Les objets de la grille de Skills (panneau réel, lot 4 : DESIGN-EPURE §34) —
// fonctions pures : ce que le service rend (SkillView) devient des tuiles, chacune
// dans sa maison. Les maisons sont les quatre provenances que le moteur classe :
// agent (créé ici), external (monté d'un dossier), hub (importé du catalogue),
// bundled (fourni avec Hermes). « Par projet » n'y est pas : le service ne donne
// aucun dossier de travail à ses sessions, donc aucun skill de projet ne se charge
// ici (lot 3, §33). Aucune date d'utilisation n'existe : la fiche dit le compte.
import type { SkillHubInstalled, SkillView } from "@/lib/chat-types";
import { normaliser } from "@/components/settings/grille-commun";

export type Maison = SkillView["provenance"];

/** Les quatre maisons, dans l'ordre de la grille : leur nom À L'ÉCRAN, ce que dit
 *  la fiche (« Source »), et leur pli de départ sous « Tout ». */
export const MAISONS = [
  { cle: "agent", nom: "My skills", source: "My skills", replie: false },
  { cle: "external", nom: "External", source: "External folder", replie: true },
  { cle: "hub", nom: "Imported", source: "Imported", replie: true },
  { cle: "bundled", nom: "Built-in", source: "Built into Hermes", replie: true },
] as const;

export type Affichage = "Toutes" | Maison;

/** Les identifiants des écrans ; une porte porte `porte-` + l'identifiant de son
 *  écran — le retour d'un écran lui rend le focus. */
export const ID_UPLOAD = "skills:upload";
export const ID_CREER = "skills:creer";
export const ID_MISES_A_JOUR = "skills:mises-a-jour";
export const ID_MAINTENANCE = "skills:maintenance";
export const ID_SOURCES = "skills:sources";
export const ID_AVANCE = "skills:avance";
export const idFiche = (nom: string) => `skills:fiche:${nom}`;
export const idFicheCatalogue = (identifiant: string) => `skills:catalogue:${identifiant}`;

/** La ligne du titre : les écrans autour de la grille, chacun une porte. */
export const LIENS_ECRANS = [
  { id: ID_CREER, nom: "Create a skill" },
  { id: ID_MISES_A_JOUR, nom: "Updates" },
  { id: ID_MAINTENANCE, nom: "Maintenance" },
  { id: ID_SOURCES, nom: "Sources" },
  { id: ID_AVANCE, nom: "Advanced" },
] as const;

/** Une grille de plusieurs dizaines d'objets se parcourt par 50 tuiles : la suite
 *  se demande d'un clic. */
export const PAR_PAGE = 50;

/** Les sujets à l'écran (la table du lot 4 de l'aperçu, §27) — la clé du dossier
 *  ne s'écrit jamais ; une clé inconnue se dit telle quelle. */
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
};

/** Le nom d'un sujet ; « Sans sujet » pour un skill qui n'en porte pas. */
export const nomSujet = (cle: string) => (cle === "" ? "No topic" : (NOMS_SUJETS[cle] ?? cle));

/** La clé du filtre « Sujet » d'un skill : sa catégorie, vide = sans sujet. */
export const sujetDe = (skill: SkillView) => skill.category;

/** Le nom du fichier SKILL.md complet d'un chemin rendu par le moteur : son dossier. */
export const dossierDe = (chemin: string) => {
  const coupe = chemin.replace(/[\\/][^\\/]+$/, "");
  return coupe === chemin ? "" : coupe;
};

export type ObjetSkill = { id: string; nom: string; resume: string; maison: Maison; skill: SkillView };

export const objetsSkills = (skills: SkillView[]): ObjetSkill[] =>
  skills.map((skill) => ({
    id: idFiche(skill.name),
    nom: skill.name,
    resume: skill.description,
    maison: skill.provenance,
    skill,
  }));

export type Sujet = { cle: string; nom: string; compte: number };

/** Les sujets présents dans la liste, par volume puis par nom affiché. */
export function sujetsDe(skills: SkillView[]): Sujet[] {
  const comptes = new Map<string, number>();
  for (const skill of skills) comptes.set(sujetDe(skill), (comptes.get(sujetDe(skill)) ?? 0) + 1);
  return [...comptes.entries()]
    .sort((a, b) => b[1] - a[1] || nomSujet(a[0]).localeCompare(nomSujet(b[0]), "fr"))
    .map(([cle, compte]) => ({ cle, nom: nomSujet(cle), compte }));
}

/** Un filtre en cours (recherche ou sujet) : la grille déplie tout — une maison
 *  repliée cacherait ce qu'il trouve. */
export const filtreEnCours = (recherche: string, sujet: string) =>
  recherche.trim() !== "" || sujet !== "Toutes";

/** Ce que la grille retient d'une vue à l'autre : ses filtres, ses plis et ses
 *  limites. L'état vit dans la page (la grille se démonte quand une fiche
 *  s'ouvre) : ouvrir une fiche puis revenir rend la grille telle quelle. */
export type VueGrille = {
  afficher: Affichage;
  recherche: string;
  /** La clé du sujet choisi ; « Toutes » = tous les sujets, "" = sans sujet. */
  sujet: string;
  /** Les maisons dépliées sous « Tout » (le pli de départ est dans MAISONS). */
  deplie: Partial<Record<Maison, boolean>>;
  /** La limite de tuiles par maison (PAR_PAGE au départ). */
  limite: Partial<Record<Maison, number>>;
};

export const VUE_GRILLE_DEPART: VueGrille = {
  afficher: "Toutes",
  recherche: "",
  sujet: "Toutes",
  deplie: {},
  limite: {},
};

/** La recherche lit le nom, ce que le skill fait, le sujet — sa clé ET son nom affiché. */
export const correspondAuTerme = (skill: SkillView, terme: string) =>
  normaliser(`${skill.name} ${skill.description} ${skill.category} ${nomSujet(skill.category)}`).includes(terme);

/** Les tuiles que la pastille, le sujet et la recherche laissent. */
export const filtrerSkills = (
  objets: ObjetSkill[],
  afficher: Affichage,
  terme: string,
  sujet: string
): ObjetSkill[] =>
  objets.filter(
    (objet) =>
      (afficher === "Toutes" || objet.maison === afficher) &&
      (sujet === "Toutes" || objet.skill.category === sujet) &&
      (!terme || correspondAuTerme(objet.skill, terme))
  );

/** Le volume d'une maison : ce que la pastille annonce. */
export const compteMaison = (objets: ObjetSkill[], maison: Maison) =>
  objets.filter((objet) => objet.maison === maison).length;

/** La provenance d'un skill importé, lue dans son identifiant du catalogue :
 *  « official/<sujet>/<nom> » est officiel, le reste vient de la communauté. */
export const provenanceDe = (identifiant: string) =>
  identifiant.startsWith("official/") ? "Official" : "Community";

export type GroupeObjets = { nom: string; objets: ObjetSkill[] };

/** Les importés, sous-groupés par provenance — Officiel d'abord, Communauté
 *  ensuite (DESIGN-EPURE §28). Sans catalogue lu, pas de sous-groupes (null) :
 *  un sous-titre qui n'a pas de source ne s'écrit pas. Un importé que le
 *  catalogue ne nomme pas va sous « Importé », sans affirmation. */
export function groupesImportes(
  objets: ObjetSkill[],
  importes: SkillHubInstalled[] | null
): GroupeObjets[] | undefined {
  if (!importes) return undefined;
  const identifiantDe = new Map(importes.map((i) => [i.name, i.identifier]));
  const groupes: GroupeObjets[] = [
    { nom: "Official", objets: [] },
    { nom: "Community", objets: [] },
    { nom: "Imported", objets: [] },
  ];
  for (const objet of objets) {
    const identifiant = identifiantDe.get(objet.nom);
    if (!identifiant) {
      groupes[2].objets.push(objet);
    } else if (provenanceDe(identifiant) === "Official") {
      groupes[0].objets.push(objet);
    } else {
      groupes[1].objets.push(objet);
    }
  }
  return groupes.filter((groupe) => groupe.objets.length > 0);
}

/** La ligne « Source » de la fiche : la maison, et la provenance d'un importé
 *  (« Importé — Officiel ») quand le catalogue la connaît. */
export function sourceDe(skill: SkillView, importes: SkillHubInstalled[] | null): string {
  const maison = MAISONS.find((m) => m.cle === skill.provenance);
  if (skill.provenance !== "hub") return maison?.source ?? skill.provenance;
  const importe = importes?.find((i) => i.name === skill.name);
  return importe ? `Imported — ${provenanceDe(importe.identifier)}` : "Imported";
}

/** Le titre d'un écran ouvert ; null pour un écran que la grille ne connaît plus
 *  (skill désinstallé, fiche du catalogue inconnue). */
export function titreEcran(
  id: string,
  etat: { skills: SkillView[]; apercus: Record<string, SkillOverviewLite> }
): string | null {
  const fixe = TITRES[id];
  if (fixe) return fixe;
  if (id.startsWith("skills:fiche:")) {
    const nom = id.slice("skills:fiche:".length);
    return etat.skills.some((s) => s.name === nom) ? nom : null;
  }
  if (id.startsWith("skills:catalogue:")) {
    const identifiant = id.slice("skills:catalogue:".length);
    return etat.apercus[identifiant]?.name ?? identifiant.split("/").pop() ?? identifiant;
  }
  return null;
}

/** Ce que `titreEcran` lit d'une fiche du catalogue déjà lue. */
export type SkillOverviewLite = { name: string };

const TITRES: Record<string, string> = {
  [ID_UPLOAD]: "Upload",
  [ID_CREER]: "Create a skill",
  [ID_MISES_A_JOUR]: "Updates",
  [ID_MAINTENANCE]: "Maintenance",
  [ID_SOURCES]: "Sources",
  [ID_AVANCE]: "Advanced",
};

/** Le texte de départ d'un skill créé ici : son frontmatter (nom, description) puis
 *  un corps à compléter — un skill se relit avant de servir. La description est
 *  mise entre guillemets JSON (une chaîne JSON est un scalaire YAML valide) :
 *  une phrase qui porte « : » ou « # » ne casse pas le frontmatter. */
export function brouillonDeSkill(nom: string, description: string, corps: string): string {
  const texte = corps.trim() || description || "To be described.";
  return [
    "---",
    `name: ${nom}`,
    `description: ${JSON.stringify(description)}`,
    "---",
    "",
    `# ${nom}`,
    "",
    texte,
    "",
  ].join("\n");
}

/** Le nom d'un skill tel que le moteur l'accepte : minuscules, chiffres, tirets,
 *  points, tirets bas ; commence par une lettre ou un chiffre (64 caractères au plus). */
export const NOM_VALIDE = /^[a-z0-9][a-z0-9._-]{0,63}$/;

/** Le compte d'une date de dernier passage en mots simples (« il y a 3 jours »),
 *  null = jamais. */
export function depuisDate(iso: string | null): string {
  if (!iso) return "never";
  const quand = new Date(iso);
  if (Number.isNaN(quand.getTime())) return "never";
  const heures = Math.max(0, Math.floor((Date.now() - quand.getTime()) / 3_600_000));
  if (heures < 1) return "just now";
  if (heures < 24) return `${heures} hour${heures > 1 ? "s" : ""} ago`;
  const jours = Math.round(heures / 24);
  return `${jours} day${jours > 1 ? "s" : ""} ago`;
}
