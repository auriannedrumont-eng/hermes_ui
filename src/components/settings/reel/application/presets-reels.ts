// Les gestes réels des presets (profiles-section.tsx, lib/profiles.ts) : créer depuis les réglages
// courants, dupliquer, supprimer (la mémorisation du preset appliqué tombe avec lui), appliquer par
// le bus des réglages client. Chaque geste lit-modifie-écrit la liste serveur `hermes.profiles`
// (settings:set), puis la laisse se relire par son propre store (use-profiles.ts écoute
// settings:changed). Une porte muette rend `ok: false` et ses mots ; rien n'est supposé réussi.
import { emitAck } from "@/lib/emit-ack";
import { deleteClientSetting, writeClientSetting } from "@/lib/settings";
import { PROFILES_STORAGE_KEY, applyProfile, captureCurrentValues, profileSummary, serializeProfiles, type ChatProfile } from "@/lib/profiles";
import { K } from "./cles-reelles";

export type ResultatPreset = { ok: boolean; note: string };

const NON_SAUVE = "Presets not saved — the service didn't respond (8 s). Try again once the connection is back.";
const MAX_NOM = 60;

/** L'identifiant d'un preset, comme la vraie page le forge. */
const nouvelId = () => `profile-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

/** Écrit la liste serveur ; `true` seulement sur un acquittement `ok`. */
export async function persisterProfils(profils: ChatProfile[]): Promise<boolean> {
  const res = await emitAck<{ ok?: boolean }>("settings:set", { key: PROFILES_STORAGE_KEY, value: serializeProfiles(profils) });
  return res?.ok === true;
}

/** Ce que dira la ligne « Will be captured » : la synthèse des réglages courants, capturés à l'instant. */
export const resumeCourant = () => profileSummary({ id: "", name: "", createdAt: "", values: captureCurrentValues() });

export async function creerPreset(nom: string, profils: ChatProfile[]): Promise<ResultatPreset> {
  const sain = nom.trim();
  if (!sain) return { ok: false, note: "A name is required." };
  const preset: ChatProfile = {
    id: nouvelId(),
    name: sain.slice(0, MAX_NOM),
    createdAt: new Date().toISOString(),
    values: captureCurrentValues(),
  };
  const ok = await persisterProfils([...profils, preset]);
  return ok ? { ok: true, note: `Preset "${preset.name}" created from the current settings.` } : { ok: false, note: NON_SAUVE };
}

export async function dupliquerPreset(p: ChatProfile, profils: ChatProfile[]): Promise<ResultatPreset> {
  const copie: ChatProfile = { ...p, id: nouvelId(), name: `${p.name} (copy)`.slice(0, MAX_NOM), createdAt: new Date().toISOString() };
  const ok = await persisterProfils([...profils, copie]);
  return ok ? { ok: true, note: `Preset duplicated: "${copie.name}".` } : { ok: false, note: NON_SAUVE };
}

export async function supprimerPreset(p: ChatProfile, profils: ChatProfile[], presetApplique: string | null): Promise<ResultatPreset> {
  const ok = await persisterProfils(profils.filter((x) => x.id !== p.id));
  if (!ok) return { ok: false, note: NON_SAUVE };
  if (presetApplique === p.id) deleteClientSetting(K.presetApplique);
  return { ok: true, note: `Preset "${p.name}" deleted.` };
}

/** Applique un preset : le bus des réglages client fait l'effet, sans le moteur. */
export function appliquerPreset(p: ChatProfile): ResultatPreset {
  applyProfile(p);
  writeClientSetting(K.presetApplique, p.id);
  return { ok: true, note: `Preset "${p.name}" applied — takes effect on the next turn.` };
}
