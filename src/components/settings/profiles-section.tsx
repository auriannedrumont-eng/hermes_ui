// Entrée « Presets » du volet Paramètres (v2.4) — des lots de réglages du
// chat (modèle, effort, permissions, recherche web, mode expert)
// applicables en un clic. Depuis le lot 3 (DESIGN-EPURE §83), l'entrée porte
// son nom d'aperçu : « Profiles » désigne les profils du MOTEUR, dans
// Hermes ; un preset n'est pas un profil. Le chantier 5 rangera cette
// entrée sous Conversations, comme sur la maquette. La LISTE vit côté service (settings,
// hermes.profiles) ; l'application passe par le bus de réglages client
// (effet immédiat, sans dépendance moteur) — FORK.md §7.4.
//
// Lot audit 2026-11-21 : créer/dupliquer/supprimer sont des read-modify-write
// de la liste serveur — ils sont VERROUILLÉS tant que la liste n'a pas été
// lue (`loaded`, sinon on écrase tout avec un instantané vide), l'ack de
// `settings:set` est vérifié (toast destructif sinon), la suppression passe
// par ConfirmDestructiveDialog (garde unique du repo), et « Dupliquer » a un
// retour visible. Le bandeau flash est annoncé aux lecteurs d'écran.
"use client";

import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { Check, Copy, PlusCircle, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { AddLine, Pastille } from "@/components/settings/bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfirmDestructiveDialog } from "@/components/shared/confirm-destructive-dialog";
import { deleteClientSetting, onSettingsChanged, ouDefaut, readClientSetting, writeClientSetting } from "@/lib/settings";
import { useChatProfiles } from "@/hooks/use-profiles";
import { emitAck } from "@/lib/emit-ack";
import { useToast } from "@/hooks/use-toast";
import {
  applyProfile,
  captureCurrentValues,
  profileSummary,
  serializeProfiles,
  type ChatProfile,
} from "@/lib/profiles";

const APPLIED_KEY = "hermes.profiles.applied";

// ── Feuilles de ProfilesSection (audit CRAP 2026-11, P4-y) : corps VERBATIM
// découpés du HEAD ; les dépendances arrivent par un objet `deps` déstructuré
// sous le MÊME nom, les composants reçoivent les setters en props.

type ProfilToast = ReturnType<typeof useToast>["toast"];

/** Persiste la nouvelle liste (ack vérifié + broadcast settings:changed).
 *  Retourne false en cas d'échec — l'appelant n'affiche PAS de succès. */
async function persisterProfils(list: ChatProfile[], deps: { toast: ProfilToast }): Promise<boolean> {
  const { toast } = deps;
    const res = await emitAck<{ ok?: boolean; error?: string }>("settings:set", {
      key: "hermes.profiles",
      value: serializeProfiles(list),
    });
    if (res === null) {
      toast({
        title: "Presets not saved",
        description: "The service didn't respond (8 s). Try again once the connection is back.",
        variant: "destructive",
      });
      return false;
    }
    if (res.error) {
      toast({ title: "Presets not saved", description: res.error, variant: "destructive" });
      return false;
    }
    return true;
}

interface CreationDeps {
  name: string;
  setName: Dispatch<SetStateAction<string>>;
  setCreating: Dispatch<SetStateAction<boolean>>;
  loaded: boolean;
  saving: boolean;
  profiles: ChatProfile[];
  persist: (list: ChatProfile[]) => Promise<boolean>;
  setSaving: Dispatch<SetStateAction<boolean>>;
  setFlash: Dispatch<SetStateAction<string | null>>;
}

/** Crée un profil à partir des réglages courants (garde : liste lue, pas en vol). */
async function creerProfil(deps: CreationDeps): Promise<void> {
  const { name, setName, setCreating, loaded, saving, profiles, persist, setSaving, setFlash } = deps;
    const trimmed = name.trim();
    if (!trimmed || !loaded || saving) return;
    const profile: ChatProfile = {
      id: `profile-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      name: trimmed.slice(0, 60),
      createdAt: new Date().toISOString(),
      values: captureCurrentValues(),
    };
    setSaving(true);
    const ok = await persist([...profiles, profile]);
    setSaving(false);
    if (!ok) return;
    setName("");
    setCreating(false);
    setFlash(`Preset "${profile.name}" created from the current settings.`);
}

interface DuplicationDeps {
  p: ChatProfile;
  loaded: boolean;
  saving: boolean;
  profiles: ChatProfile[];
  persist: (list: ChatProfile[]) => Promise<boolean>;
  setSaving: Dispatch<SetStateAction<boolean>>;
  setFlash: Dispatch<SetStateAction<string | null>>;
}

/** Duplique un profil (la copie porte le suffixe « (copie) »). */
async function dupliquerProfil(deps: DuplicationDeps): Promise<void> {
  const { p, loaded, saving, profiles, persist, setSaving, setFlash } = deps;
    if (!loaded || saving) return;
    const copy: ChatProfile = {
      ...p,
      id: `profile-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      name: `${p.name} (copy)`.slice(0, 60),
      createdAt: new Date().toISOString(),
    };
    setSaving(true);
    const ok = await persist([...profiles, copy]);
    setSaving(false);
    if (ok) setFlash(`Preset duplicated: "${copy.name}".`);
}

interface SuppressionDeps {
  p: ChatProfile;
  loaded: boolean;
  saving: boolean;
  appliedId: string | null;
  profiles: ChatProfile[];
  persist: (list: ChatProfile[]) => Promise<boolean>;
  setSaving: Dispatch<SetStateAction<boolean>>;
  setFlash: Dispatch<SetStateAction<string | null>>;
}

/** Supprime un profil (la mémorisation du profil appliqué tombe avec lui). */
async function supprimerProfil(deps: SuppressionDeps): Promise<void> {
  const { p, loaded, saving, appliedId, profiles, persist, setSaving, setFlash } = deps;
    if (!loaded || saving) return;
    setSaving(true);
    const ok = await persist(profiles.filter((x) => x.id !== p.id));
    setSaving(false);
    if (!ok) return;
    if (appliedId === p.id) deleteClientSetting(APPLIED_KEY);
    setFlash(`Preset "${p.name}" deleted.`);
}

/** Applique un profil : le bus de réglages client fait l'effet, sans le moteur. */
function appliquerProfil(p: ChatProfile, deps: { setFlash: Dispatch<SetStateAction<string | null>> }): void {
  const { setFlash } = deps;
    applyProfile(p);
    writeClientSetting(APPLIED_KEY, p.id);
    setFlash(`Preset "${p.name}" applied — takes effect on the next turn.`);
}

/** En-tête de la liste : titre, rappel et bouton « Créer un profil ». */
function EnTeteListe({ onCreer }: { onCreer: () => void }) {
  return (
      <div className="flex items-center justify-between">
        <div className="min-w-0">
          <h2 className="text-[14px] font-semibold tracking-tight">Your presets</h2>
          <p className="mt-px text-[12.5px] leading-snug text-muted-foreground">
            "Create" captures the current settings; "Apply" puts them back
            instantly.
          </p>
        </div>
        <AddLine
          onClick={onCreer}
          className="flex-none"
        >
          Create a preset
        </AddLine>
      </div>
  );
}

/** Bandeau de confirmation (role=status, annoncé aux lecteurs d'écran). */
function BandeauFlash({ flash }: { flash: string | null }) {
  return (
    <>
      {flash ? (
        <div
          role="status"
          className="mt-2.5 flex items-center gap-2 rounded-md border border-success/30 bg-success/8 px-3 py-2 text-[12.5px] font-medium text-success"
        >
          <Check className="size-[13px] flex-none" strokeWidth={2.5} />
          <span className="min-w-0 flex-1">{flash}</span>
        </div>
      ) : null}
    </>
  );
}

/** Bandeau « service muet » : les modifications restent bloquées, dit. */
function AlerteService({ error }: { error: unknown }) {
  return (
    <>
      {error ? (
        <div
          role="alert"
          className="mt-2.5 rounded-md border border-warning/40 bg-warning/8 px-3 py-2 text-[12.5px] font-medium text-warning"
        >
          The service didn&apos;t respond — the preset list isn&apos;t loaded. Changes
          are blocked so nothing gets overwritten; they unlock as soon as the
          connection is back.
        </div>
      ) : null}
    </>
  );
}

interface FormulaireCreationProps {
  creating: boolean;
  name: string;
  setName: Dispatch<SetStateAction<string>>;
  setCreating: Dispatch<SetStateAction<boolean>>;
  saving: boolean;
  loaded: boolean;
  onCreate: () => void;
}

/** Champ de nom + Annuler / Créer (Entrée crée, Échap annule). */
function FormulaireCreation({
  creating,
  name,
  setName,
  setCreating,
  saving,
  loaded,
  onCreate,
}: FormulaireCreationProps) {
  return (
    <>
      {creating ? (
        <div className="mt-2.5 rounded-lg border border-hermes/30 bg-hermes/5 p-3">
          <div className="flex items-center gap-2">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void onCreate();
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  setCreating(false);
                  setName("");
                }
              }}
              maxLength={60}
              placeholder="Preset name (e.g. 'Quick writing', 'Deep analysis')"
              aria-label="Preset name"
              autoFocus
              className="h-8 min-w-0 flex-1 rounded-md border border-border bg-background px-2.5 text-[12.5px] font-semibold outline-none focus-visible:border-hermes/60"
            />
            <span className="hidden flex-none text-[11px] tabular-nums text-muted-foreground sm:block">
              {name.length}/60
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="min-w-0 text-[11px] leading-snug text-muted-foreground">
              Will be captured: {profileSummary({ id: "", name: "", createdAt: "", values: captureCurrentValues() })}
            </span>
            <div className="flex flex-none items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setCreating(false);
                  setName("");
                }}
                className="inline-flex h-8 cursor-pointer items-center rounded-md px-3 text-[12.5px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={() => void onCreate()}
                disabled={!name.trim() || saving || !loaded}
                className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-hermes-strong px-3 text-[12.5px] font-semibold text-hermes-foreground transition-opacity hover:bg-hermes-strong/90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <PlusCircle className="size-3.5" strokeWidth={2.5} />
                {saving ? "Creating…" : "Create"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

interface ListeProfilsProps {
  profiles: ChatProfile[];
  loaded: boolean;
  error: unknown;
  creating: boolean;
  appliedId: string | null;
  saving: boolean;
  onApply: (p: ChatProfile) => void;
  onDuplicate: (p: ChatProfile) => void;
  onSupprimer: (p: ChatProfile) => void;
}

/** Cadre de la liste : chargement, liste vide, lignes. */
function ListeProfils({
  profiles,
  loaded,
  error,
  creating,
  appliedId,
  saving,
  onApply,
  onDuplicate,
  onSupprimer,
}: ListeProfilsProps) {
  return (
      <div className="mt-2.5 rounded-xl border border-border px-4 py-1">
        {!loaded && !error ? (
          <div className="py-4 text-center text-[12.5px] text-muted-foreground">
            Loading presets…
          </div>
        ) : null}
        {loaded && profiles.length === 0 && !creating ? (
          <div className="py-4 text-center text-[12.5px] text-muted-foreground">
            No presets — set up the chat the way you like, then "Create a
            preset" to keep it at hand.
          </div>
        ) : null}
        {profiles.map((p, i) => {
          const applied = appliedId === p.id;
          return (
            <LigneProfil
              key={p.id}
              p={p}
              applied={applied}
              premier={i > 0}
              saving={saving}
              onApply={() => onApply(p)}
              onDuplicate={() => onDuplicate(p)}
              onSupprimer={() => onSupprimer(p)}
            />
          );
        })}
      </div>
  );
}

interface LigneProfilProps {
  p: ChatProfile;
  applied: boolean;
  premier: boolean;
  saving: boolean;
  onApply: () => void;
  onDuplicate: () => void;
  onSupprimer: () => void;
}

/** Une ligne : nom, pastille « appliqué », résumé, trois boutons. */
function LigneProfil({ p, applied, premier, saving, onApply, onDuplicate, onSupprimer }: LigneProfilProps) {
  return (
            <div
              key={p.id}
              className={cn(
                "border-border py-[11px]",
                premier && "border-t",
                applied && "bg-hermes/5"
              )}
            >
              <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[12.5px] font-semibold">{p.name}</span>
                    {applied ? (
                      <Pastille tone="ok" label="Applied" />
                    ) : null}
                  </div>
                  <div className="mt-px line-clamp-1 text-[11px] leading-snug text-muted-foreground">
                    {profileSummary(p)}
                  </div>
                </div>
                <div className="flex flex-none items-center gap-1">
                  <Button
                    type="button"
                    variant="primary"
                    onClick={onApply}
                    title="Apply this preset now"
                    className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-sm bg-hermes-strong px-2.5 text-[12.5px] font-semibold text-hermes-foreground transition-opacity hover:bg-hermes-strong/90"
                  >
                    Apply
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    title="Duplicate"
                    aria-label={`Duplicate ${p.name}`}
                    onClick={onDuplicate}
                    disabled={saving}
                    className="flex size-[28px] cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <Copy className="size-[13px]" strokeWidth={2} />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    title="Delete"
                    aria-label={`Delete ${p.name}`}
                    onClick={onSupprimer}
                    className="flex size-[28px] cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive dark:hover:text-destructive"
                  >
                    <Trash2 className="size-[13px]" strokeWidth={2} />
                  </Button>
                </div>
              </div>
            </div>
  );
}

export function ProfilesSection() {
  const { profiles, loaded, error } = useChatProfiles();
  const { toast } = useToast();
  // Id du profil appliqué — clé client interne, suivie en direct via le bus.
  const [appliedId, setAppliedId] = useState<string | null>(() =>
    ouDefaut(readClientSetting<string | null>(APPLIED_KEY), null)
  );
  useEffect(
    () =>
      onSettingsChanged(({ key, value }) => {
        if (key === APPLIED_KEY) setAppliedId(typeof value === "string" ? value : null);
      }),
    []
  );

  // Création : nom + capture des réglages courants au moment du clic.
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [flash, setFlash] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  // Suppression : garde destructive (aucun remove en un clic).
  const [pendingRemove, setPendingRemove] = useState<ChatProfile | null>(null);

  /** Persiste la nouvelle liste (ack vérifié + broadcast settings:changed).
   *  Retourne false en cas d'échec — l'appelant n'affiche PAS de succès. */
  const persist = (list: ChatProfile[]): Promise<boolean> => persisterProfils(list, { toast });
  const create = () =>
    creerProfil({ name, setName, setCreating, loaded, saving, profiles, persist, setSaving, setFlash });
  const duplicate = (p: ChatProfile) =>
    dupliquerProfil({ p, loaded, saving, profiles, persist, setSaving, setFlash });
  const remove = (p: ChatProfile) =>
    supprimerProfil({ p, loaded, saving, appliedId, profiles, persist, setSaving, setFlash });
  const apply = (p: ChatProfile) => appliquerProfil(p, { setFlash });

  return (
    <section>
      <h1 className="text-[19px] font-bold tracking-tight">Presets</h1>
      <p className="mt-1 mb-5 max-w-[520px] text-[12.5px] leading-relaxed text-muted-foreground">
        Complete presets — model, effort, permissions, web search — applied in
        one click.
      </p>

      <EnTeteListe
        onCreer={() => {
          setCreating((v) => !v);
          setName("");
        }}
      />

      <BandeauFlash flash={flash} />
      <AlerteService error={error} />

      <FormulaireCreation
        creating={creating}
        name={name}
        setName={setName}
        setCreating={setCreating}
        saving={saving}
        loaded={loaded}
        onCreate={create}
      />

      <ListeProfils
        profiles={profiles}
        loaded={loaded}
        error={error}
        creating={creating}
        appliedId={appliedId}
        saving={saving}
        onApply={apply}
        onDuplicate={duplicate}
        onSupprimer={setPendingRemove}
      />

      {/* Garde destructive — la suppression d'un profil est irréversible. */}
      <ConfirmDestructiveDialog
        open={pendingRemove !== null}
        onOpenChange={(open) => {
          if (!open) setPendingRemove(null);
        }}
        title={`Delete "${pendingRemove?.name ?? ""}"?`}
        description="The preset is removed from the saved list. This can't be undone — the chat settings are not changed."
        confirmLabel="Delete the preset"
        onConfirm={() => {
          const p = pendingRemove;
          setPendingRemove(null);
          if (p) void remove(p);
        }}
      />
    </section>
  );
}
