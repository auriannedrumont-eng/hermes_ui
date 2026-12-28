"use client";

// Les écrans réels de Skills (lot 4d, 07 §1.5) : l'entrée `skills` de la bibliothèque avec ses
// cinq liens de titre (Create a skill, Updates, Maintenance, Sources, Advanced), leurs écrans, et
// les deux écrans dessinés à la main — la fiche d'un skill (explorateur-skills.tsx) et celle d'un
// skill du catalogue. Le DESSIN est celui de l'aperçu (donnees-ajouts.ts) ; les données et les
// gestes sont ceux du service (`useSkills` : skills:catalogue, skills:install, skills:create,
// skills:updates, skills:update(s), skills:curateur, skills:reglages, skills:reglages-set,
// skills:maintenance-run). Rien n'est inventé : une valeur que le service ne rend pas ne se
// dessine pas (la liste des fichiers d'un skill du catalogue s'affiche quand `skills:preview` l'a
// rendue ; le total du catalogue vient de l'index public Hermes, lu par le service, et la note
// compte les vedettes quand il n'a pas répondu).

import type { CuratorState, SkillHubPreview, SkillSettingsPatch, SkillSettingsView, SkillUpdateRow } from "@/lib/chat-types";
import type { SkillsApi } from "@/hooks/use-skills";
import {
  CATEGORIES_SKILL,
  CLE_DESCRIPTION,
  CLE_DOSSIER,
  CLE_NOM,
  CLE_PAGE,
  CLE_SOURCE,
  CLE_SUJET,
  CREER,
  NOMS_SUJETS,
  nomCree,
  nomSujet,
  pluriel,
  refusCreer,
  texteDe,
} from "@/app/parametres-apercu/donnees-ajouts";
import type { EcranDonnee, EntreeDonnees, Valeur } from "@/app/parametres-apercu/donnees-types";
import { FicheSkill, type SourceSkills } from "@/app/parametres-apercu/explorateur-skills";
import type { EcranRendu, OutilsEntree } from "@/app/parametres-apercu/source";
import { brouillonDeSkill, idFicheCatalogue } from "@/components/settings/skills-objets";
import type { EtatPartage } from "./etat-source";

/** Les clés réelles des réglages du moteur (bloc `skills` puis `curator`), telles que
 *  `skills:reglages` les rend et que `skills:reglages-set` les écrit : l'état les retient sous ces
 *  noms-là, la ligne les porte par `cle`. */
export const CLE_LEDGER = "skills.ledger";
export const CLE_INDEX_DESC = "skills.index_desc_limit";
export const CLE_VARIABLES = "skills.template_vars";
export const CLE_COMMANDES = "skills.inline_shell";
export const CLE_TIMEOUT = "skills.inline_shell_timeout";
export const CLE_CURATEUR = "curator.enabled";
export const CLE_INTERVALLE = "curator.interval_hours";
export const CLE_PERIME = "curator.stale_after_days";
export const CLE_ARCHIVE = "curator.archive_after_days";
export const CLE_SAUVEGARDE = "curator.backup_enabled";

/** Ce que les écrans réels de Skills lisent : le service, la source, et ce qui est déjà relu. */
export type ContexteSkills = {
  api: SkillsApi;
  source: SourceSkills;
  updates: SkillUpdateRow[] | null;
  reglages: SkillSettingsView | null;
  curateur: CuratorState | null;
  /** Relit les mises à jour chez le moteur (`skills:updates`, le réseau : 7 à 15 s). */
  relireUpdates: () => void;
};

/** La clé de state d'un sujet depuis son nom à l'écran ; sans sujet, aucun (le moteur n'a pas de
 *  dossier de sujet vide). */
function cleSujetDuNom(nom: string): string | null {
  const cle = Object.entries(NOMS_SUJETS).find(([, n]) => n === nom)?.[0];
  return !cle || cle === "Sans catégorie" ? null : cle;
}

/** La source choisie du formulaire de création : « A conversation » au repos. */
const sourceChoisie = (etat: { lire(cle: string): unknown }) => texteDe(etat, CLE_SOURCE) || "A conversation";

/** Ce que le catalogue dit d'un skill : « Official » (fourni ou de confiance) ou « Community ». */
const sourceDe = (trustLevel: string) => (trustLevel === "community" ? "Community" : "Official");

/** Un skill du catalogue est-il déjà installé ici ? Par son identifiant (catalogue) ou son nom. */
const installe = (ctx: ContexteSkills, entree: { identifier: string; name: string }) =>
  Boolean(ctx.api.importes?.some((i) => i.identifier === entree.identifier)) ||
  ctx.source.liste().some((s) => s.nom === entree.name);

/** Les fichiers d'un skill du catalogue, quand `skills:preview` les a rendus. */
function fichiersDe(apercus: Record<string, SkillHubPreview>, identifier: string): string | null {
  const fiche = apercus[identifier];
  return fiche && fiche.files.length > 0 ? pluriel(fiche.files.length, "file") : null;
}

/** La fiche d'un skill du catalogue : sa source, son catalogue, ses fichiers quand ils sont lus,
 *  et son geste « Install » (`skills:install`). */
function ficheCatalogue(ctx: ContexteSkills, entree: SkillEntry): EcranDonnee {
  const fichiers = fichiersDe(ctx.api.apercus, entree.identifier);
  return {
    id: idFicheCatalogue(entree.identifier),
    titre: entree.name,
    resume: entree.description,
    groupes: [
      {
        lignes: [
          { kind: "valeur", nom: "Source", valeur: sourceDe(entree.trustLevel) },
          { kind: "valeur", nom: "Catalog", valeur: entree.source },
          ...(fichiers ? [{ kind: "valeur" as const, nom: "Files", valeur: fichiers }] : []),
        ],
      },
    ],
    pied: [
      {
        libelle: "Install",
        variante: "plein",
        action: () => {
          void ctx.api.installer(entree.identifier);
        },
        refus: () => (installe(ctx, entree) ? "Already installed." : null),
        apres: `${entree.name} installed — its card is in "Imported".`,
      },
    ],
  };
}

/** Le skill de catalogue tel que `skills:catalogue` le rend (la forme de l'aperçu : nom, résumé,
 *  source, identifiant, confiance). */
type SkillEntry = { name: string; description: string; source: string; identifier: string; trustLevel: string };

/** L'entrée Skills réelle : la grille est le contenu (`index.ts`), ses cinq liens et leurs écrans
 *  sont ici. */
export function entreeSkillsReelle(ctx: ContexteSkills): EntreeDonnees {
  const catalogue = ctx.api.catalogue;
  const vedettes: SkillEntry[] = catalogue ? catalogue.featured : [];
  // La phrase de l'aperçu (« 107,255 skills in the catalog ») : le total vient de l'index public
  // Hermes, que le service lit et garde 6 h (`SkillCatalogResult.total`, la route du moteur n'en
  // rend aucun). Sans lui (échec réseau), la note compte les vedettes que `skills:catalogue` rend —
  // elle n'invente pas de chiffre.
  const total = catalogue?.total;
  const noteCatalogue = catalogue
    ? total != null
      ? `${total.toLocaleString("en-US")} skills in the catalog`
      : `${pluriel(vedettes.length, "skill")} in the catalog`
    : "Reading the catalog…";
  const modifiees = ctx.source.modifies();

  const ecrans: EcranDonnee[] = [
    {
      id: "skills:decouvrir",
      titre: "Skill catalog",
      recherche: "Name in the catalog",
      // La note de l'aperçu (« 107,255 skills in the catalog ») est le total de l'index public,
      // que le service relit (`noteCatalogue`) ; les lignes, elles, sont les vedettes et les
      // sources de `skills:catalogue`.
      note: noteCatalogue,
      groupes: [
        {
          lignes: vedettes.map((entree) => ({
            kind: "porte" as const,
            nom: entree.name,
            valeur: installe(ctx, entree) ? "Installed" : sourceDe(entree.trustLevel),
            ecran: idFicheCatalogue(entree.identifier),
          })),
        },
      ],
    },
    {
      id: CREER,
      titre: "Create a skill",
      // Un formulaire : ses champs ne sont pas des réglages. Le dossier ou la page ne se demandent
      // que selon la source ; le geste écrit un SKILL.md (`skills:create`) et vide les champs.
      groupes: [
        {
          lignes: [
            { kind: "segmente", nom: "Source", valeur: "A conversation", options: ["A conversation", "A folder", "A page"], formulaire: true },
            { kind: "texte", nom: "Folder", valeur: "", placement: "The folder to learn from", formulaire: true, si: (etat) => sourceChoisie(etat) === "A folder" },
            { kind: "texte", nom: "Page address", valeur: "", placement: "https://…", formulaire: true, si: (etat) => sourceChoisie(etat) === "A page" },
            { kind: "texte", nom: "Describe the skill", valeur: "", placement: "What it should do, when to use it, the steps", lignes: 3, formulaire: true },
            { kind: "texte", nom: "Name", valeur: "", placement: "e.g. resume-de-reunion", formulaire: true },
            {
              kind: "choix",
              nom: "Topic",
              valeur: "",
              placement: "Choose a topic",
              options: CATEGORIES_SKILL.map(nomSujet),
              formulaire: true,
            },
          ],
        },
      ],
      pied: [
        {
          libelle: "Create the skill",
          variante: "plein",
          action: (etat) => {
            const nom = texteDe(etat, CLE_NOM);
            const description = texteDe(etat, CLE_DESCRIPTION);
            if (!nom || !description) return;
            const categorie = cleSujetDuNom(texteDe(etat, CLE_SUJET));
            void ctx.api.creer(nom, brouillonDeSkill(nom, description, description), categorie).then((res) => {
              if (res === null || res.error) return;
              for (const cle of [CLE_SOURCE, CLE_DOSSIER, CLE_PAGE, CLE_DESCRIPTION, CLE_NOM, CLE_SUJET]) etat.changer(cle, "");
            });
          },
          refus: refusCreer,
          apres: (etat) => `${nomCree(etat)} created — its card is in "My skills".`,
        },
      ],
    },
    ...vedettes.map((entree) => ficheCatalogue(ctx, entree)),
    {
      id: "skills:avance",
      titre: "Advanced",
      // Les réglages `skills.*` du moteur (GET /api/config) : noces par `cle`, écrits à l'unité par
      // `skills:reglages-set` (bloc « skills »). Un défaut n'est là que pour la première peinture.
      groupes: [
        {
          lignes: [
            { kind: "interrupteur", nom: "Skill change log", valeur: true, cle: CLE_LEDGER, attend: "redemarrage", ecrit: true, alias: ["ledger"] },
            { kind: "compteur", nom: "Description width in the index (characters)", valeur: 60, min: 60, max: 1024, cle: CLE_INDEX_DESC, attend: "session", ecrit: true, alias: ["index_desc_limit"] },
            { kind: "interrupteur", nom: "Variables replaced in skills", valeur: true, cle: CLE_VARIABLES, attend: "redemarrage", ecrit: true, alias: ["template_vars"] },
            { kind: "interrupteur", nom: "Skill commands run on load", valeur: false, cle: CLE_COMMANDES, attend: "redemarrage", ecrit: true, alias: ["inline_shell"] },
            { kind: "texte", nom: "Timeout per skill command (s)", valeur: "10", court: true, cle: CLE_TIMEOUT, attend: "redemarrage", ecrit: true, alias: ["inline_shell_timeout"] },
          ],
        },
      ],
    },
    {
      id: "skills:mises-a-jour",
      titre: "Updates",
      // Ce que `skills:updates` rend : les importés dont le moteur a trouvé une mise à jour. Chaque
      // ligne est un bouton réel (`skills:update-one`) ; « Update all » passe par `skills:update`.
      groupes: [
        {
          lignes: [
            {
              kind: "bouton",
              nom: "Check now",
              libelle: "Check",
              action: () => ctx.relireUpdates(),
              apres: "Checked just now",
            },
            ...(ctx.updates ?? []).map((ligne) => ({
              kind: "bouton" as const,
              nom: ligne.name,
              libelle: "Update",
              action: () => {
                void ctx.api.mettreAJour(ligne.name);
              },
              apres: "Update requested",
            })),
            {
              kind: "valeur",
              nom: "Skills modified by you",
              valeur: () => (modifiees === null ? "…" : modifiees === 0 ? "None" : pluriel(modifiees, "skill")),
            },
          ],
        },
      ],
      pied: [
        {
          libelle: "Update all",
          variante: "plein",
          tout: true,
          action: () => {
            void ctx.api.mettreAJour();
          },
          apres: "Update requested",
        },
      ],
    },
    {
      id: "skills:maintenance",
      titre: "Maintenance",
      // L'état EFFECTIF du curateur (GET /api/curator) : ses interrupteurs et ses seuils, lus par
      // `skills:curateur` / `skills:reglages`, écrits par `skills:reglages-set` (bloc « curator »).
      // Le moteur compte l'intervalle en heures ; l'écran le montre en jours (valeur × 24).
      groupes: [
        {
          lignes: [
            { kind: "interrupteur", nom: "Automatic maintenance", valeur: true, cle: CLE_CURATEUR, attend: "redemarrage", ecrit: true, alias: ["enabled", "paused"] },
            // Le moteur compte en HEURES (`curator.interval_hours`) ; l'écran en JOURS, comme
            // l'aperçu : la conversion se fait d'un côté comme de l'autre (index.tsx).
            { kind: "compteur", nom: "Days between runs", valeur: 7, min: 1, max: 30, cle: CLE_INTERVALLE, attend: "redemarrage", ecrit: true, selon: "Automatic maintenance", alias: ["interval_hours"] },
            { kind: "compteur", nom: "Days before stale", valeur: 14, min: 7, max: 180, cle: CLE_PERIME, attend: "redemarrage", ecrit: true, selon: "Automatic maintenance", alias: ["stale_after_days"] },
            { kind: "compteur", nom: "Days before archiving", valeur: 30, min: 30, max: 365, cle: CLE_ARCHIVE, attend: "redemarrage", ecrit: true, selon: "Automatic maintenance", alias: ["archive_after_days"] },
            { kind: "interrupteur", nom: "Backup before each run", valeur: true, cle: CLE_SAUVEGARDE, selon: "Automatic maintenance", ecrit: true, alias: ["backup_enabled"] },
          ],
        },
      ],
      pied: [
        {
          libelle: "Run now",
          variante: "contour",
          action: () => {
            void ctx.api.lancerMaintenance();
          },
          apres: "Maintenance requested",
        },
      ],
    },
    {
      id: "skills:sources",
      titre: "Sources",
      // Les sources du catalogue (Skills Hub) telles que `skills:catalogue` les rend : leur nom et
      // leur état. Le dossier du profil est actif quand la liste a répondu.
      groupes: [
        {
          lignes: [
            { kind: "valeur", nom: "Profile folder", valeur: ctx.api.loaded ? "Active" : "Reading…" },
            {
              kind: "valeur",
              nom: "Official catalog",
              valeur: catalogue ? (catalogue.indexAvailable ? "Connected" : "Not reachable") : "Reading…",
            },
            { kind: "valeur", nom: "Engine-bundled skills", valeur: "Follow the engine" },
            ...(catalogue?.sources ?? []).map((source) => ({
              kind: "valeur" as const,
              nom: source.label,
              valeur: source.available === false ? "Unreachable" : source.rateLimited ? "Rate limited" : "Available",
            })),
          ],
        },
      ],
    },
  ];

  return {
    id: "skills",
    titre: "Skills",
    // La ligne du titre : les cinq liens de l'aperçu, chacun une porte réelle. « Updates » dit ce
    // que `skills:updates` a trouvé (source.annonceUpdates), comme le point du rail.
    liens: [
      { nom: "Create a skill", ecran: CREER },
      { nom: "Updates", ecran: "skills:mises-a-jour", annonce: () => ctx.source.annonceUpdates() },
      { nom: "Maintenance", ecran: "skills:maintenance" },
      { nom: "Sources", ecran: "skills:sources" },
      { nom: "Advanced", ecran: "skills:avance" },
    ],
    plis: [],
    ecrans,
    ecransNonDessines: {},
  };
}

/** Les écrans de Skills dessinés à la main : la fiche d'un skill installé et celle d'un skill du
 *  catalogue sans catalogue chargé (le catalogue, lui, passe par `entreeSkillsReelle`). */
export function ecranSkillReel(
  id: string,
  ctx: ContexteSkills,
  outils: OutilsEntree,
  etat: EtatPartage,
  moteurEteint: boolean
): EcranRendu | undefined {
  if (!id.startsWith("skills:fiche:")) return undefined;
  const nom = id.slice("skills:fiche:".length);
  const skill = ctx.source.liste().find((s) => s.nom === nom);
  if (!skill) {
    return {
      titre: nom,
      corps: (
        <p className="text-[12.5px] text-muted-foreground">This skill is no longer in the list.</p>
      ),
    };
  }
  return {
    titre: skill.nom,
    corps: (
      <div className="max-w-[760px]">
        <FicheSkill
          skill={skill}
          etat={etat}
          source={ctx.source}
          confirmer={outils.confirmer}
          fermer={outils.fermer}
          moteurEteint={moteurEteint}
        />
      </div>
    ),
  };
}

/** La valeur d'une ligne de réglage réelle, lue dans l'état : le service l'a posée sous la clé du
 *  moteur (`skills.ledger`, `curator.enabled`…). */
export const valeurReglage = (etat: { lire(cle: string): unknown }, cle: string): Valeur | undefined => {
  const lue = etat.lire(cle);
  return typeof lue === "string" || typeof lue === "number" || typeof lue === "boolean" ? lue : undefined;
};

/** Le bloc de réglages qu'une clé du moteur désigne : `skills` ou `curator`. */
export function blocDe(cle: string): SkillSettingsPatch["section"] | null {
  if (cle.startsWith("skills.")) return "skills";
  if (cle.startsWith("curator.")) return "curator";
  return null;
}
