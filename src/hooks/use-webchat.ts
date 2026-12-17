// Chats du web — l'état du navigateur de pilotage et ses réglages
// (panneau réel, lot 2 : DESIGN-EPURE §32). Ce que lisait la section
// « Chats web » du volet, en un seul état : le statut réel (sonde du port
// CDP, sites vérifiés ou non, navigateur trouvé) et les clés serveur
// `fork.webchat.*`. Les gestes rendent leur message en retour : la page le
// dit dans la note du bas du pied.
"use client";

import { useCallback, useEffect, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { emitAck } from "@/lib/emit-ack";

export interface SiteStatus {
  id: string;
  label: string;
  verifie: boolean;
  modes: string[];
  browserUp: boolean;
}

export interface WebchatStatusPayload {
  sites: SiteStatus[];
  config: {
    port: number;
    timeoutS: number;
    idleMin: number;
    outDir: string;
    profileDir: string;
    browserPath: string;
    browserFound: string;
    outDirExists: boolean;
  };
}

export type WebchatSettings = Partial<{
  "fork.webchat.port": number;
  "fork.webchat.timeoutS": number;
  "fork.webchat.idleMin": number;
  "fork.webchat.outDir": string;
  "fork.webchat.profileDir": string;
  "fork.webchat.browserPath": string;
}>;

export const WEBCHAT_DEFAUT = { port: 9222, timeoutS: 240, idleMin: 5 };

/** Lit une clé serveur (table settings — settings:get, avec chien de garde :
 *  null = le service n'a pas acquitté, JAMAIS confondu avec « clé absente »). */
function getServerSetting(key: string): Promise<{ value?: unknown } | null> {
  return emitAck<{ value?: unknown }>("settings:get", { key });
}

/** Écrit une clé serveur (settings:set — broadcast settings:changed).
 *  Chien de garde : false = pas d'ack (service muet). */
function setServerSetting(key: string, value: string | number): Promise<boolean> {
  return emitAck<{ ok?: boolean }>("settings:set", { key, value }).then((res) => res?.ok === true);
}

/** Relit l'état du pilote webchat — chien de garde 8 s : une socket muette
 *  laisse l'état précédent au lieu de laisser l'appelant en attente. */
function relireStatutWebchat(setStatus: Dispatch<SetStateAction<WebchatStatusPayload | null>>): void {
  void emitAck<WebchatStatusPayload>("webchat:status").then((res) => {
    if (res) setStatus(res);
  });
}

function chargerStatutWebchat(deps: {
  setStatus: Dispatch<SetStateAction<WebchatStatusPayload | null>>;
  setSettingsLoaded: Dispatch<SetStateAction<boolean>>;
  setLoadError: Dispatch<SetStateAction<boolean>>;
  setSettings: Dispatch<SetStateAction<WebchatSettings>>;
  setDrafts: Dispatch<SetStateAction<WebchatSettings>>;
}): void {
  const { setStatus, setSettingsLoaded, setLoadError, setSettings, setDrafts } = deps;
  relireStatutWebchat(setStatus);
  const keys = [
    "fork.webchat.port",
    "fork.webchat.timeoutS",
    "fork.webchat.idleMin",
    "fork.webchat.outDir",
    "fork.webchat.profileDir",
    "fork.webchat.browserPath",
  ];
  // queueMicrotask : pas de setState synchrone dans le corps d'un effet
  // (règle react-hooks/set-state-in-effect, motif du repo).
  queueMicrotask(() => setSettingsLoaded(false));
  Promise.all(keys.map((k) => getServerSetting(k))).then((acks) => {
    if (acks.some((a) => a === null)) {
      // Au moins une clé jamais acquittée : on ne touche à RIEN — afficher
      // des valeurs par défaut inviterait à les enregistrer par-dessus la
      // config réelle.
      setLoadError(true);
      return;
    }
    setLoadError(false);
    setSettingsLoaded(true);
    const next: WebchatSettings = {};
    keys.forEach((k, i) => {
      (next as Record<string, unknown>)[k] = acks[i]?.value ?? null;
    });
    setSettings(next);
    setDrafts(next);
  });
}

/** Les champs des pilotes, depuis le brouillon sinon la valeur enregistrée,
 *  sinon le défaut connu du service. */
function valeursFormulaires(drafts: WebchatSettings, settings: WebchatSettings) {
  const port = Number(drafts["fork.webchat.port"] ?? settings["fork.webchat.port"] ?? WEBCHAT_DEFAUT.port);
  const timeoutS = Number(
    drafts["fork.webchat.timeoutS"] ?? settings["fork.webchat.timeoutS"] ?? WEBCHAT_DEFAUT.timeoutS
  );
  const idleMin = Number(drafts["fork.webchat.idleMin"] ?? settings["fork.webchat.idleMin"] ?? WEBCHAT_DEFAUT.idleMin);
  const outDir = String(drafts["fork.webchat.outDir"] ?? settings["fork.webchat.outDir"] ?? "");
  const browserPath = String(drafts["fork.webchat.browserPath"] ?? settings["fork.webchat.browserPath"] ?? "");
  // Le défaut connu, plus la valeur du brouillon : comparer au `port` lui-même
  // masquait le bouton « Enregistrer » d'une installation neuve (clé absente).
  const modifie =
    port !== Number(settings["fork.webchat.port"] ?? WEBCHAT_DEFAUT.port) ||
    timeoutS !== Number(settings["fork.webchat.timeoutS"] ?? WEBCHAT_DEFAUT.timeoutS) ||
    idleMin !== Number(settings["fork.webchat.idleMin"] ?? WEBCHAT_DEFAUT.idleMin) ||
    outDir !== String(settings["fork.webchat.outDir"] ?? "") ||
    browserPath !== String(settings["fork.webchat.browserPath"] ?? "");
  return { port, timeoutS, idleMin, outDir, browserPath, modifie };
}

/** Enregistre les cinq clés, bornées à l'enregistrement (les attributs HTML
 *  ne bloquent pas la frappe et le service n'exige que n > 0 : un « 80 » en
 *  port CDP partait en base et sabotait le tour suivant). Les nombres partent
 *  en String() — le service enregistrait "" pour toute valeur non-chaîne. */
async function enregistrerTout(
  valeurs: ReturnType<typeof valeursFormulaires>,
  deps: {
    settingsLoaded: boolean;
    setSaving: Dispatch<SetStateAction<boolean>>;
    setDrafts: Dispatch<SetStateAction<WebchatSettings>>;
    setStatus: Dispatch<SetStateAction<WebchatStatusPayload | null>>;
  }
): Promise<string> {
  const { settingsLoaded, setSaving, setDrafts, setStatus } = deps;
  if (!settingsLoaded) {
    return "La configuration n'a pas pu être lue côté service — enregistrement bloqué pour ne pas écraser les vraies valeurs par des défauts.";
  }
  setSaving(true);
  const portClamp = Math.min(65535, Math.max(1024, Math.round(Number(valeurs.port) || 0)));
  const timeoutClamp = Math.min(1800, Math.max(30, Math.round(Number(valeurs.timeoutS) || 0)));
  const idleClamp = Math.min(60, Math.max(1, Math.round(Number(valeurs.idleMin) || 0)));
  setDrafts({
    "fork.webchat.port": portClamp,
    "fork.webchat.timeoutS": timeoutClamp,
    "fork.webchat.idleMin": idleClamp,
  });
  const targets: Array<[keyof WebchatSettings, string]> = [
    ["fork.webchat.port", String(portClamp)],
    ["fork.webchat.timeoutS", String(timeoutClamp)],
    ["fork.webchat.idleMin", String(idleClamp)],
    ["fork.webchat.outDir", valeurs.outDir.trim()],
    ["fork.webchat.browserPath", valeurs.browserPath.trim()],
  ];
  const failed: string[] = [];
  for (const [key, value] of targets) {
    if (!(await setServerSetting(key, value))) failed.push(key);
  }
  setSaving(false);
  relireStatutWebchat(setStatus);
  return failed.length === 0
    ? "Pilotes du navigateur enregistrés — pris en compte au prochain tour."
    : `Échec de l'enregistrement pour ${failed.length} réglage(s) sur ${targets.length} — les autres sont enregistrés.`;
}

/** Ouvre le navigateur de pilotage, sur un site donné ou seul. Le chien de
 *  garde rend toujours la main : sans lui, « Ouverture… » restait pour toujours. */
async function ouvrirNavigateur(
  site: string | null,
  setStatus: Dispatch<SetStateAction<WebchatStatusPayload | null>>
): Promise<string> {
  const res = await emitAck<{ ok?: boolean; error?: string; pid?: number }>("webchat:open", {
    site: site ?? undefined,
  });
  relireStatutWebchat(setStatus);
  if (res === null) return "Le service n'a pas répondu (8 s) — navigateur non lancé.";
  if (res.ok) {
    return res.pid
      ? "Navigateur de pilotage lancé — connectez-vous aux sites à la main, une seule fois."
      : "Navigateur de pilotage déjà lancé — connectez-vous aux sites à la main.";
  }
  return res.error ?? "Ouverture impossible.";
}

async function fermerNavigateur(
  setStatus: Dispatch<SetStateAction<WebchatStatusPayload | null>>
): Promise<string> {
  const res = await emitAck<{ ok?: boolean; closed?: boolean }>("webchat:close", undefined);
  relireStatutWebchat(setStatus);
  if (res === null) return "Le service n'a pas répondu — l'état du navigateur est incertain.";
  return res.closed ? "Navigateur de pilotage fermé." : "Le navigateur de pilotage n'était pas lancé.";
}

export function useWebchat() {
  const [status, setStatus] = useState<WebchatStatusPayload | null>(null);
  const [settings, setSettings] = useState<WebchatSettings>({});
  const [drafts, setDrafts] = useState<WebchatSettings>({});
  // `settingsLoaded` / `loadError` verrouillent l'enregistrement tant que la
  // lecture n'est pas complète et honnête : sinon les DÉFAUTS s'affichaient
  // comme la config réelle, et le premier « Enregistrer » les écrivait.
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [opening, setOpening] = useState<string | null>(null);

  const load = useCallback(() => {
    chargerStatutWebchat({ setStatus, setSettingsLoaded, setLoadError, setSettings, setDrafts });
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const valeurs = valeursFormulaires(drafts, settings);
  const sites = status?.sites ?? [];
  const browserUp = sites.some((s) => s.browserUp);

  const ouvrir = useCallback(
    async (site: string | null) => {
      setOpening(site ?? "x");
      const message = await ouvrirNavigateur(site, setStatus);
      setOpening(null);
      return message;
    },
    []
  );
  const fermer = useCallback(async () => fermerNavigateur(setStatus), []);
  const enregistrer = useCallback(
    () => enregistrerTout(valeursFormulaires(drafts, settings), { settingsLoaded, setSaving, setDrafts, setStatus }),
    [drafts, settings, settingsLoaded]
  );

  return {
    status,
    sites,
    browserUp,
    cfg: status?.config,
    settings,
    drafts,
    settingsLoaded,
    loadError,
    saving,
    opening,
    valeurs,
    setDrafts,
    annulerBrouillon: () => setDrafts(settings),
    ouvrir,
    fermer,
    enregistrer,
  };
}

export type WebchatApi = ReturnType<typeof useWebchat>;
