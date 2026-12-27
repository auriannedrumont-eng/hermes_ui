"use client";
// L'état plat réel des six entrées de l'application (lot 3) : une valeur par clé, lue par les lignes
// de l'aperçu (`etat.lire`), écrite par leurs commandes (`etat.changer`). Règle du chantier :
// « écrire puis relire » — chaque changement passe par la porte qui existait déjà (le registre
// client et son bus de réglages, settings:get/set pour les clés serveur, next-themes pour le thème)
// puis relit la vérité ; une porte muette rend l'ancienne valeur, jamais un succès supposé.
// Les consignes des modes gardent leur envoi débouncé de 300 ms et sa vidange au démontage
// (modes-section.tsx). Aucune donnée d'exemple : une valeur non lue reste absente.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { emitAck } from "@/lib/emit-ack";
import { getSettingDef, onSettingsChanged, readClientSetting, writeClientSetting } from "@/lib/settings";
import { DEFAULT_PROMPTS, MODE_PROMPT_KEYS, VOICE_CHARS_DEFAULT, VOICE_CHARS_MAX, VOICE_CHARS_MIN, VOICE_CHARS_STEP, clampInt } from "@/lib/modes";
import type { ConversationMode } from "@/lib/chat-types";
import type { EtatReglages } from "@/app/parametres-apercu/etat-reglages";
import type { Valeur } from "@/app/parametres-apercu/donnees-types";
import { AUCUN_DOSSIER, K, cleConsigne, ecrireFavoris, ecrireModeleDuMode, ecrireVoix, lireFavoris, lireModeleDuMode, lireVoix, sousCleDe } from "./cles-reelles";

type Lecture = Record<string, Valeur>;

/** « No folder » à l'écran, chaîne vide chez le service : l'état retient le mot du menu. */
const motDossier = (lue: string) => (lue === "" ? AUCUN_DOSSIER : lue);

/** Les clés du registre client que les six entrées lisent : relues ensemble à chaque écriture du
 *  bus (la nôtre comme celle d'un autre écran — le sélecteur de mode du composeur, les favoris). */
const CLES_CLIENT = [
  K.modeDefaut,
  K.triProjets,
  K.favoris,
  K.modeles,
  K.voix,
  K.tours,
  K.membres,
  K.reprises,
  K.debatPrealable,
  K.etapes,
  K.modelesEtapes,
  K.raisonnement,
  K.jauge,
  K.largeurColonne,
  K.colonneCachee,
  K.son,
  K.flash,
  K.presetApplique,
] as const;

/** Le délai d'un envoi de consignes, celui de l'ancien volet. */
const DELAI_CONSIGNES = 300;

/** Les refus d'une écriture serveur, dits par la ligne du dossier (les textes de l'ancien volet). */
const REFUS = {
  muet: "The service didn't respond (8 s).",
  ecriture: "Setting not saved",
} as const;

function lireClients(): Lecture {
  const valeurs: Lecture = {};
  for (const cle of CLES_CLIENT) {
    const lue = readClientSetting<unknown>(cle);
    if (lue === null || lue === undefined) continue;
    if (typeof lue === "string" || typeof lue === "number" || typeof lue === "boolean") valeurs[cle] = lue;
  }
  return valeurs;
}

/** Une clé serveur : sa valeur en chaîne, vide quand le service n'en a jamais rien eu ; `null` s'il
 *  n'a pas répondu. */
async function lireServeur(cle: string): Promise<string | null> {
  const res = await emitAck<{ value?: unknown }>("settings:get", { key: cle });
  if (res === null) return null;
  return res.value == null ? "" : String(res.value);
}

/** Une écriture serveur : `true` acquittée, `false` refusée, `null` sans réponse. */
async function ecrireServeur(cle: string, valeur: string): Promise<boolean | null> {
  const res = await emitAck<{ ok?: boolean; error?: string }>("settings:set", { key: cle, value: valeur });
  if (res === null) return null;
  return res.ok === true && !res.error;
}

/** La longueur d'une intervention, comme l'ancien volet la lisait : bornes et pas du compteur. */
export const longueurValide = (n: number) => {
  const alignee = Math.round(n / VOICE_CHARS_STEP) * VOICE_CHARS_STEP;
  return clampInt(alignee, VOICE_CHARS_MIN, VOICE_CHARS_MAX, VOICE_CHARS_DEFAULT);
};

// ── Les consignes : une table serveur { mode: { voix: texte } }, treize sous-clés à l'écran ──

/** La table telle que le service la garde : les textes qui diffèrent du défaut, rien d'autre. */
type Consignes = Record<string, string>;

async function lireConsignes(): Promise<Consignes | null> {
  const res = await emitAck<{ value?: unknown }>("settings:get", { key: K.consignes });
  if (res === null) return null;
  const brut = res.value;
  if (!brut || typeof brut !== "string") return {};
  try {
    const lu: unknown = JSON.parse(brut);
    if (!lu || typeof lu !== "object") return {};
    const plates: Consignes = {};
    for (const [mode, voix] of Object.entries(lu as Record<string, unknown>)) {
      if (!voix || typeof voix !== "object") continue;
      for (const [nom, texte] of Object.entries(voix as Record<string, unknown>)) {
        if (typeof texte === "string") plates[`${mode}.${nom}`] = texte;
      }
    }
    return plates;
  } catch {
    return {};
  }
}

/** La table repliée en { mode: { voix: texte } }, la forme exacte que le service attend. */
function nested(plates: Consignes): string {
  const table: Record<string, Record<string, string>> = {};
  for (const [cle, texte] of Object.entries(plates)) {
    const point = cle.indexOf(".");
    if (point <= 0) continue;
    (table[cle.slice(0, point)] ??= {})[cle.slice(point + 1)] = texte;
  }
  return JSON.stringify(table);
}

async function ecrireConsignes(plates: Consignes): Promise<boolean> {
  const res = await emitAck<{ ok?: boolean }>("settings:set", { key: K.consignes, value: nested(plates) });
  return res?.ok === true;
}

/** Ce que l'état retient pour les treize consignes : le texte du service, sinon le défaut de lib/modes. */
function etatDesConsignes(plates: Consignes): Lecture {
  const valeurs: Lecture = {};
  for (const sousCle of MODE_PROMPT_KEYS) valeurs[cleConsigne(sousCle)] = plates[sousCle] ?? DEFAULT_PROMPTS[sousCle] ?? "";
  return valeurs;
}

/** La table à écrire : les textes saisis qui diffèrent du défaut — un texte revenu au défaut s'efface. */
function overridesDes(courantes: Consignes): Consignes {
  const plates: Consignes = {};
  for (const [sousCle, texte] of Object.entries(courantes)) {
    if (texte !== (DEFAULT_PROMPTS[sousCle] ?? "")) plates[sousCle] = texte;
  }
  return plates;
}

/** Le mot du thème, comme la ligne le montre ; absent tant que next-themes n'a pas résolu. */
const LIBELLE_THEME: Record<string, string> = { system: "System", light: "Light", dark: "Dark" };

export type EtatApplication = {
  etat: EtatReglages;
  /** La lecture du moment : de quoi bâtir les lignes avec leurs vraies valeurs. */
  valeurs: Lecture;
  /** Les lectures serveur arrivées. Avant la première, une ligne dit « … », jamais un exemple. */
  charges: { dossier: boolean; consignes: boolean };
  /** Les lectures serveur restées sans réponse, ou une écriture refusée : la ligne ou le bandeau le dit. */
  erreurs: { dossier: boolean; consignes: boolean };
  /** Le refus de la dernière écriture du dossier, en mots ; effacé au prochain changement. */
  refusDossier: string | null;
  /** Relit tout — les clés client, les clés serveur, les consignes : le « Try again » d'un bandeau. */
  relire: () => void;
};

export function useEtatApplication(): EtatApplication {
  const { theme, setTheme } = useTheme();
  const [valeurs, setValeurs] = useState<Lecture>(lireClients);
  const [charges, setCharges] = useState({ dossier: false, consignes: false });
  const [erreurs, setErreurs] = useState({ dossier: false, consignes: false });
  const [refusDossier, setRefusDossier] = useState<string | null>(null);
  const montes = useRef(true);

  // Le thème suit next-themes : sa clé d'état n'est qu'un miroir du fournisseur, jamais une seconde
  // source (pas de localStorage à nous). Le miroir est posé hors du corps de l'effet (microtâche) :
  // un état posé en pleine exécution d'un effet déclencherait un rendu en cascade.
  useEffect(() => {
    const mot = theme ? LIBELLE_THEME[theme] : undefined;
    if (mot) queueMicrotask(() => setValeurs((v) => (v[K.theme] === mot ? v : { ...v, [K.theme]: mot })));
  }, [theme]);

  // Les consignes : ce que le service garde, ce qui attend l'envoi débouncé, et la version de la
  // saisie — une relecture ne remplace pas un texte tapé depuis.
  const consignesRef = useRef<Consignes>({});
  const enAttenteRef = useRef<Consignes>({});
  const versionRef = useRef(0);
  const minuteurRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const relire = useCallback(() => {
    setValeurs((v) => ({ ...v, ...lireClients() }));
    void lireServeur(K.dossier).then((lue) => {
      if (!montes.current) return;
      if (lue === null) return setErreurs((e) => ({ ...e, dossier: true }));
      setErreurs((e) => ({ ...e, dossier: false }));
      setCharges((c) => ({ ...c, dossier: true }));
      setValeurs((v) => ({ ...v, [K.dossier]: motDossier(lue) }));
    });
    void lireConsignes().then((plates) => {
      if (!montes.current) return;
      if (plates === null) return setErreurs((e) => ({ ...e, consignes: true }));
      consignesRef.current = plates;
      setErreurs((e) => ({ ...e, consignes: false }));
      setCharges((c) => ({ ...c, consignes: true }));
      if (Object.keys(enAttenteRef.current).length === 0) setValeurs((v) => ({ ...v, ...etatDesConsignes(plates) }));
    });
    void lireServeur(K.longueurVoix).then((lue) => {
      if (!montes.current || lue === null) return;
      const n = Number(lue);
      setValeurs((v) => ({ ...v, [K.longueurVoix]: lue === "" ? VOICE_CHARS_DEFAULT : longueurValide(n) }));
    });
  }, []);

  const envoyerConsignes = useCallback(async () => {
    if (minuteurRef.current) clearTimeout(minuteurRef.current);
    minuteurRef.current = null;
    const plates = enAttenteRef.current;
    enAttenteRef.current = {};
    const version = versionRef.current;
    const ok = await ecrireConsignes(overridesDes({ ...consignesRef.current, ...plates }));
    if (!montes.current) return;
    if (!ok) return setErreurs((e) => ({ ...e, consignes: true }));
    const relues = await lireConsignes();
    if (!montes.current) return;
    consignesRef.current = relues ?? consignesRef.current;
    if (versionRef.current === version && Object.keys(enAttenteRef.current).length === 0 && relues) {
      setValeurs((v) => ({ ...v, ...etatDesConsignes(relues) }));
    }
  }, []);

  // Au montage : le bus des réglages client (nos écritures et celles d'ailleurs), les clés serveur,
  // les consignes ; au démontage, la vidange d'un envoi qui attendait.
  useEffect(() => {
    montes.current = true;
    const desabonner = onSettingsChanged(() => setValeurs((v) => ({ ...v, ...lireClients() })));
    queueMicrotask(() => relire());
    return () => {
      montes.current = false;
      desabonner();
      if (minuteurRef.current) void envoyerConsignes();
    };
  }, [relire, envoyerConsignes]);

  const lire = useCallback(
    (cle: string): Valeur | undefined => {
      const lue = valeurs[cle];
      if (lue !== undefined) return cle === K.dossier ? motDossier(String(lue)) : lue;
      const sous = sousCleDe(cle);
      if (!sous) return undefined;
      const brut = valeurs[sous.racine];
      if (sous.racine === K.modeles) return lireModeleDuMode(brut, sous.membre as ConversationMode);
      if (sous.racine === K.voix) return sous.mode ? lireVoix(brut, sous.mode, sous.membre) : undefined;
      return lireFavoris(brut).includes(sous.membre);
    },
    [valeurs]
  );

  /** La porte d'une clé : le registre client, une sous-clé d'un JSON, le thème, une clé serveur,
   *  une consigne débouncée — ou rien (une clé de vue). Toujours suivie de sa relecture. */
  const ecrire = useCallback(async (cle: string, valeur: Valeur) => {
    if (cle === K.theme) return setTheme(String(valeur).toLowerCase());
    if (cle.startsWith(`${K.consignes}:`)) {
      const sousCle = cle.slice(K.consignes.length + 1);
      versionRef.current += 1;
      enAttenteRef.current = { ...enAttenteRef.current, [sousCle]: String(valeur) };
      setErreurs((e) => ({ ...e, consignes: false }));
      if (minuteurRef.current) clearTimeout(minuteurRef.current);
      minuteurRef.current = setTimeout(() => void envoyerConsignes(), DELAI_CONSIGNES);
      return;
    }
    const sous = sousCleDe(cle);
    if (sous) {
      const brut = valeurs[sous.racine] ?? readClientSetting<unknown>(sous.racine);
      if (sous.racine === K.modeles) writeClientSetting(K.modeles, ecrireModeleDuMode(brut, sous.membre as ConversationMode, String(valeur)));
      else if (sous.racine === K.voix && sous.mode) writeClientSetting(K.voix, ecrireVoix(brut, sous.mode, sous.membre, String(valeur)));
      else if (sous.racine === K.favoris) writeClientSetting(K.favoris, ecrireFavoris(brut, sous.membre, valeur === true));
      // Le bus des réglages relit le registre : la sous-clé se résoudra depuis la racine réécrite.
      return;
    }
    if (cle === K.dossier || cle === K.longueurVoix) {
      const texte = cle === K.dossier && valeur === AUCUN_DOSSIER ? "" : String(valeur);
      const ok = await ecrireServeur(cle, texte);
      if (!montes.current) return;
      if (cle === K.dossier) setRefusDossier(ok === false ? REFUS.ecriture : ok === null ? REFUS.muet : null);
      if (ok === null) return;
      const relue = await lireServeur(cle);
      if (!montes.current || relue === null) return;
      if (cle === K.dossier) return setValeurs((v) => ({ ...v, [cle]: motDossier(relue) }));
      return setValeurs((v) => ({ ...v, [cle]: relue === "" ? VOICE_CHARS_DEFAULT : longueurValide(Number(relue)) }));
    }
    if (getSettingDef(cle)?.scope === "client") return writeClientSetting(cle, valeur);
    // Une clé de vue : l'état la garde, rien ne s'écrit.
  }, [envoyerConsignes, setTheme, valeurs]);

  const changer = useCallback(
    (cle: string, valeur: Valeur) => {
      setValeurs((v) => ({ ...v, [cle]: valeur }));
      void ecrire(cle, valeur);
    },
    [ecrire]
  );

  const etat = useMemo<EtatReglages>(() => ({ lire, changer }), [lire, changer]);
  return { etat, valeurs, charges, erreurs, refusDossier, relire };
}
