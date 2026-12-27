// L'entrée « Modes » réelle (06 §1.2) : chaque mode garde ses portes — le modèle du mode
// (hermes.modes.models, JSON client par mode), les voix (hermes.modes.voices), les consignes
// (la table serveur hermes.modes.prompts, une sous-clé par voix), les tours du débat
// (hermes.modes.debateRounds), la longueur d'une intervention (hermes.voiceChars, clé serveur),
// les membres du conseil (hermes.modes.councilMembers), les reprises et le débat préalable d'Auto
// (hermes.modes.autoRetries, hermes.modes.autoDebate). Trois consignes réelles n'ont pas de place
// dans l'aperçu et ne se dessinent pas — debate.juge, council.president, auto.reprise : lot 6.
import type { LigneDonnee, PliDonnee, EntreeDonnees } from "@/app/parametres-apercu/donnees-types";
import {
  COUNCIL_MEMBERS_MAX,
  COUNCIL_MEMBERS_MIN,
  DEBATE_ROUNDS_MAX,
  DEBATE_ROUNDS_MIN,
  VOICE_CHARS_DEFAULT,
  VOICE_CHARS_MAX,
  VOICE_CHARS_MIN,
  VOICE_CHARS_STEP,
  voicesFor,
} from "@/lib/modes";
import { cleConsigne, cleModeleDuMode, cleVoix, K, LIBELLE_MODE, ORIGINE } from "./cles-reelles";
import { libelleModele, lignesConsignes, optionsModeles, optionsVoixCompare, type ContexteEntrees } from "./contexte";

const MAIN = ORIGINE.modele;

/** Défaut du registre pour `hermes.modes.councilMembers` (`src/lib/settings.ts` : default 3) —
 *  `COUNCIL_MEMBERS_MIN` (2) n'est que le plancher du compteur. L'aperçu montre 3 membres par
 *  défaut ; prendre le plancher comme origine marquait à tort un conseil à 3 comme « modifié ». */
const CONSEIL_MEMBRES_DEFAUT = 3;

const ANNONCE_CONSIGNE = "{angle} = the advisor's stance · {tours} = the number of debate turns";
const NOTE_CONSEIL = "Read-only: members answer without being able to change anything — only the chair writes the final response.";
const LETTRES = ["A", "B", "C", "D", "E"] as const;

const nombre = (etat: { lire(cle: string): unknown }, cle: string, defaut: number) => {
  const lue = etat.lire(cle);
  return typeof lue === "number" ? lue : defaut;
};

/** L'annonce d'un mode simple : son modèle, et « Custom instructions » quand une consigne le dit. */
const annonceSimple = (c: ContexteEntrees, mode: "chat" | "plan" | "code") => (etat: { lire(cle: string): unknown }) => {
  const modele = libelleModele(typeof etat.lire(cleModeleDuMode(mode)) === "string" ? (etat.lire(cleModeleDuMode(mode)) as string) : undefined, c.modeles);
  const consigne = etat.lire(cleConsigne(`${mode}.main`));
  return [modele, typeof consigne === "string" && consigne.trim() ? "Custom instructions" : ""].filter(Boolean).join(" · ");
};

function ligneModele(c: ContexteEntrees, nom: string, cle: string): LigneDonnee {
  return {
    kind: "choix",
    nom,
    cle,
    valeur: MAIN,
    options: optionsModeles(c.modeles),
    origine: MAIN,
    alias: ["Default voice models"],
  };
}

function pliModeSimple(c: ContexteEntrees, mode: "chat" | "plan" | "code", titre: string): PliDonnee {
  const placement = mode === "chat" ? "E.g.: reply in French, briefly" : undefined;
  return {
    id: `modes:${mode}`,
    titre,
    valeur: annonceSimple(c, mode),
    groupes: [
      {
        lignes: [
          { kind: "choix", nom: "Mode model", cle: cleModeleDuMode(mode), valeur: MAIN, options: optionsModeles(c.modeles), origine: MAIN, alias: ["Default mode models"] },
          ...lignesConsignes(c, [{ sousCle: `${mode}.main`, nom: "Mode instructions", extra: { placement } }]),
        ],
      },
    ],
  };
}

function pliCompare(c: ContexteEntrees): PliDonnee {
  const cleA = cleVoix("compare", "a");
  const cleB = cleVoix("compare", "b");
  return {
    id: "modes:comparer",
    titre: "Compare",
    valeur: "2 voices",
    groupes: [
      {
        lignes: [
          { kind: "choix", nom: "Voice A", cle: cleA, valeur: MAIN, options: optionsVoixCompare(c.modeles, cleB), origine: MAIN, alias: ["Models A and B", "Default voice models"] },
          { kind: "choix", nom: "Voice B", cle: cleB, valeur: MAIN, options: optionsVoixCompare(c.modeles, cleA), origine: MAIN, alias: ["Default voice models"] },
          ...lignesConsignes(c, [{ sousCle: "compare.main", nom: "Shared instructions", extra: { placement: "Optional" } }]),
        ],
      },
    ],
  };
}

function pliDebat(c: ContexteEntrees): PliDonnee {
  const voix = voicesFor("debate", null);
  const angles = voix.filter((v) => v.id !== "juge").map((v) => v.name);
  return {
    id: "modes:debat",
    titre: "Debate",
    valeur: (etat) => `${nombre(etat, K.tours, DEBATE_ROUNDS_MIN)} turns`,
    groupes: [
      {
        lignes: [
          { kind: "compteur", nom: "Default turns", cle: K.tours, valeur: DEBATE_ROUNDS_MIN, min: DEBATE_ROUNDS_MIN, max: DEBATE_ROUNDS_MAX, origine: DEBATE_ROUNDS_MIN, alias: ["Debate rounds"] },
          {
            kind: "compteur",
            nom: "Statement length (characters)",
            cle: K.longueurVoix,
            valeur: VOICE_CHARS_DEFAULT,
            min: VOICE_CHARS_MIN,
            max: VOICE_CHARS_MAX,
            pas: VOICE_CHARS_STEP,
            origine: VOICE_CHARS_DEFAULT,
            alias: ["Length of a statement"],
          },
          { kind: "valeur", nom: "Advisor angles", valeur: angles.join(", ") },
        ],
      },
      { libelle: "Voice models", lignes: voix.map((v) => ligneModele(c, v.name, cleVoix("debate", v.id))) },
      {
        lignes: lignesConsignes(c, [{ sousCle: "debate.conseiller", nom: "Voice instructions", extra: { note: ANNONCE_CONSIGNE } }]),
      },
    ],
  };
}

function pliConseil(c: ContexteEntrees): PliDonnee {
  const membres = (etat: { lire(cle: string): unknown }) => nombre(etat, K.membres, CONSEIL_MEMBRES_DEFAUT);
  const lignesMembres: LigneDonnee[] = LETTRES.map((lettre, indice) => ({
    ...ligneModele(c, `Member ${lettre}`, cleVoix("council", `membre-${lettre.toLowerCase()}`)),
    si: (etat) => indice < membres(etat),
  }));
  return {
    id: "modes:conseil",
    titre: "Council",
    valeur: (etat) => `${membres(etat)} members`,
    groupes: [
      {
        lignes: [
          { kind: "compteur", nom: "Default members", cle: K.membres, valeur: CONSEIL_MEMBRES_DEFAUT, min: COUNCIL_MEMBERS_MIN, max: COUNCIL_MEMBERS_MAX, origine: CONSEIL_MEMBRES_DEFAUT, alias: ["Council members"] },
        ],
        note: NOTE_CONSEIL,
      },
      { libelle: "Voice models", lignes: [...lignesMembres, ligneModele(c, "Chair", cleVoix("council", "president"))] },
      { lignes: lignesConsignes(c, [{ sousCle: "council.membre", nom: "Voice instructions", extra: { placement: "Optional" } }]) },
    ],
  };
}

function pliAuto(c: ContexteEntrees): PliDonnee {
  const etapes: { voix: string; nom: string; sousCle: string; selon?: string }[] = [
    { voix: "debat", nom: "Debate", sousCle: "auto.debat", selon: "Preliminary debate" },
    { voix: "plan", nom: "Plan", sousCle: "auto.plan" },
    { voix: "code", nom: "Code", sousCle: "auto.code" },
    { voix: "test", nom: "Test", sousCle: "auto.test" },
  ];
  return {
    id: "modes:auto",
    titre: "Auto",
    valeur: (etat) => `${(etat.lire(K.debatPrealable) ?? true) ? 4 : 3} steps`,
    groupes: [
      {
        lignes: [
          { kind: "interrupteur", nom: "Preliminary debate", cle: K.debatPrealable, valeur: true, origine: true },
          { kind: "compteur", nom: "Retries after failure", cle: K.reprises, valeur: 2, min: 0, max: 3, origine: 2, alias: ["Auto retries"] },
        ],
      },
      {
        libelle: "Step models",
        lignes: etapes.map((e) => ({ ...ligneModele(c, e.nom, cleVoix("auto", e.voix)), si: e.selon ? (etat) => (etat.lire(K.debatPrealable) ?? true) === true : undefined })),
      },
      {
        libelle: "Step instructions",
        lignes: lignesConsignes(
          c,
          etapes.map((e) => ({ sousCle: e.sousCle, nom: e.nom, extra: { placement: "Optional", si: e.selon ? (etat: { lire(cle: string): unknown }) => (etat.lire(K.debatPrealable) ?? true) === true : undefined } }))
        ),
      },
    ],
  };
}

export function entreeModes(c: ContexteEntrees): EntreeDonnees {
  const plis: PliDonnee[] = [
    pliModeSimple(c, "chat", LIBELLE_MODE.chat),
    pliModeSimple(c, "plan", LIBELLE_MODE.plan),
    pliModeSimple(c, "code", LIBELLE_MODE.code),
    pliCompare(c),
    pliDebat(c),
    pliConseil(c),
    pliAuto(c),
  ];
  return { id: "modes", titre: "Modes", plis, ecrans: [], ecransNonDessines: {} };
}
