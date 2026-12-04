// Panneau « Prompt système de la conversation » (F-11) — Sheet 460 px depuis
// la droite (même langue que l'ancien sheet Paramètres phase 1 : le chat reste
// visible, la conversation reste le chef d'orchestre). Édition libre ou
// application d'un preset de la bibliothèque ; l'effet est au prochain tour
// (le service recompose les instructions de base + F-19 + ce prompt).
"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Check, FileText, Sparkle, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { ConversationPrompt, SystemPromptPreset } from "@/lib/chat-types";

const MAX_PROMPT_CHARS = 12_000;

interface SystemPromptPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Prompt actif de la conversation (null si aucun). */
  prompt: ConversationPrompt | null;
  /** Bibliothèque de presets réutilisables. */
  presets: SystemPromptPreset[];
  conversationTitle: string | null;
  /** Sauvegarde — résout `true` UNIQUEMENT si le service a accepté :
   *  le badge « Non enregistré » du panneau en dépend. */
  onSave: (content: string, presetTitle?: string | null) => Promise<boolean>;
  /** Retrait — résout `true` UNIQUEMENT si le service a accepté. */
  onClear: () => Promise<boolean>;
  /** Crée un preset depuis le contenu en cours d'édition (F-11). */
  onCreatePreset: (title: string, content: string) => Promise<SystemPromptPreset | null>;
}

export function SystemPromptPanel({
  open,
  onOpenChange,
  prompt,
  presets,
  conversationTitle,
  onSave,
  onClear,
  onCreatePreset,
}: SystemPromptPanelProps) {
  // Pattern « reset by key » : le corps du sheet est remonté à chaque
  // ouverture (key = timestamp d'ouverture), l'état d'édition repart de
  // l'état serveur — pas de resynchronisation par effet.
  // Lot 3 (audit L3-3) : le timestamp est REMIS À ZÉRO à la fermeture — sinon
  // la key ne change qu'une fois par vie de l'app et rouvrir sur une AUTRE
  // conversation rééditait le prompt de la première. La key embarque aussi la
  // conversation cible. Lot audit 2026-11-21 : `updatedAt` en a été RETIRÉ —
  // un broadcast `system-prompt:changed` (autre onglet) pendant l'édition
  // remontait le corps et DÉTRUISAIT le brouillon en cours de frappe.
  // La clé est DÉRIVÉE (mémo : ouverture, fermeture, conversation cible) :
  // aucun ref n'est écrit pendant le rendu.
  const cleCorps = useMemo(
    () => `${open ? Date.now() : 0}|${prompt?.conversationId ?? "none"}`,
    [open, prompt?.conversationId]
  );
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        aria-describedby={undefined}
        className="w-full gap-0 overflow-hidden bg-card p-0 shadow-2xl sm:max-w-none min-[640px]:w-[460px] min-[640px]:max-w-[460px] min-[640px]:rounded-l-[22px] min-[640px]:border-l min-[640px]:border-border data-[state=open]:duration-300"
      >
        <SheetTitle className="sr-only">
          Prompt système de la conversation
        </SheetTitle>
        <PromptPanelBody
          key={cleCorps}
          prompt={prompt}
          presets={presets}
          conversationTitle={conversationTitle}
          onSave={onSave}
          onClear={onClear}
          onCreatePreset={onCreatePreset}
        />
      </SheetContent>
    </Sheet>
  );
}

// ── Feuilles de PromptPanelBody (audit CRAP 2026-11, P4-z) : brouillon et
// gestes dans deux hooks, blocs d'affichage en composants. Corps VERBATIM :
// seules les références sorties de portée sont reprises (liste dans la preuve).

type BrouillonPrompt = ReturnType<typeof usePromptBrouillon>;

/** Brouillon d'édition : état local, compteur, preset appliqué. */
function usePromptBrouillon(prompt: ConversationPrompt | null) {
  // Brouillon initialisé depuis l'état serveur (remontée à l'ouverture).
  const [draft, setDraft] = useState(prompt?.content ?? "");
  const [presetTitle, setPresetTitle] = useState<string | null>(prompt?.presetTitle ?? null);
  const [dirty, setDirty] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const remaining = MAX_PROMPT_CHARS - draft.length;

  /** Applique un preset au brouillon (le contenu fait foi, le titre suit). */
  const applyPreset = (p: SystemPromptPreset) => {
    setDraft(p.content);
    setPresetTitle(p.title);
    setDirty(true);
    textareaRef.current?.focus();
  };

  const canSave = dirty && draft.trim().length > 0 && remaining >= 0;

  /** Écrit la frappe dans le brouillon (le badge « Non enregistré » suit). */
  const changerBrouillon = (valeur: string) => {
    setDraft(valeur);
    setDirty(true);
  };

  return {
    draft,
    presetTitle,
    dirty,
    setDraft,
    setPresetTitle,
    setDirty,
    textareaRef,
    remaining,
    canSave,
    applyPreset,
    changerBrouillon,
  };
}

interface PromptActesDeps {
  presets: SystemPromptPreset[];
  onSave: (content: string, presetTitle?: string | null) => Promise<boolean>;
  onCreatePreset: (title: string, content: string) => Promise<SystemPromptPreset | null>;
  onClear: () => Promise<boolean>;
  brouillon: BrouillonPrompt;
}

/** Gestes asynchrones : sauvegarde, preset de bibliothèque, retrait. */
function usePromptActes({ presets, onSave, onCreatePreset, onClear, brouillon }: PromptActesDeps) {
  const { draft, presetTitle, setDraft, setPresetTitle, setDirty, canSave } = brouillon;
  const [saving, setSaving] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [creating, setCreating] = useState(false);
  const [presetSaving, setPresetSaving] = useState(false);
  const [newPresetName, setNewPresetName] = useState("");

  // Lot audit 2026-11-21 : la sauvegarde est ATTENDUE et son résultat fait
  // foi — avant, `dirty` repassait à false sans attendre l'ack : en cas
  // d'échec (service muet, refus), le badge « Non enregistré » disparaissait
  // alors que rien n'avait été persisté.
  const save = async () => {
    if (!canSave || saving) return;
    setSaving(true);
    const ok = await onSave(draft.trim(), presetTitle);
    setSaving(false);
    if (ok) setDirty(false);
  };

  /** Sauvegarde le brouillon courant comme preset de la bibliothèque. */
  const saveAsPreset = async () => {
    const title = newPresetName.trim();
    if (!title || !draft.trim() || presetSaving) return;
    setPresetSaving(true);
    const created = await onCreatePreset(title, draft.trim());
    setPresetSaving(false);
    if (created) {
      setPresetTitle(created.title);
      setCreating(false);
      setNewPresetName("");
      setDirty(true); // le brouillon reste à enregistrer pour la conversation
    }
  };

  const activePresetId = useMemo(
    () => presets.find((p) => p.title === presetTitle)?.id ?? null,
    [presets, presetTitle]
  );

  /** Retire le prompt de la conversation (un échec n'efface rien à l'écran). */
  const retirer = async () => {
                  // Lot audit : le retrait est ATTENDU — en cas d'échec le
                  // prompt serveur subsiste et réapparaît à la réouverture,
                  // l'UI ne doit donc pas l'effacer localement.
                  setClearing(true);
                  const ok = await onClear();
                  setClearing(false);
                  if (!ok) return;
                  setDraft("");
                  setPresetTitle(null);
                  setDirty(false);
  };

  const fermerCreation = () => setCreating(false);

  const ouvrirCreation = () => setCreating(true);

  return {
    saving,
    clearing,
    creating,
    presetSaving,
    newPresetName,
    activePresetId,
    save,
    saveAsPreset,
    retirer,
    fermerCreation,
    ouvrirCreation,
    setNewPresetName,
  };
}

/** En-tête du panneau : icône, titre, conversation visée. */
function EntetePanneau({ conversationTitle }: { conversationTitle: string | null }) {
  return (
      <div className="flex flex-none items-center gap-2.5 px-5 pt-5 min-[640px]:px-6">
        <span className="flex size-[26px] items-center justify-center rounded-sm bg-hermes/10 text-hermes-text">
          <Sparkle className="size-[14px]" strokeWidth={2} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[15px] font-bold tracking-tight">
            Prompt de la conversation
          </h2>
          <p className="truncate text-[11px] text-muted-foreground">
            {conversationTitle ?? "Nouvelle conversation"}
          </p>
        </div>
      </div>
  );
}

/** Largeur du compteur : rouge au dépassement, orange à l'approche. */
function classeCompteur(remaining: number): string | undefined {
  return remaining < 0
    ? "font-semibold text-destructive"
    : remaining < 800
      ? "text-warning"
      : undefined;
}

interface PresetsBibliothequeProps {
  presets: SystemPromptPreset[];
  activePresetId: string | null;
  onAppliquer: (p: SystemPromptPreset) => void;
}

/** Pastilles des presets applicables (rien quand la bibliothèque est vide). */
function PresetsBibliotheque({ presets, activePresetId, onAppliquer }: PresetsBibliothequeProps) {
  return (
    <>
            {presets.length > 0 ? (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Presets de la bibliothèque
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {presets.length}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {presets.map((p) => (
                    <Button
                      key={p.id}
                      type="button"
                      variant="ghost"
                      title={p.content.slice(0, 120)}
                      onClick={() => onAppliquer(p)}
                      className={cn(
                        "inline-flex cursor-pointer items-center gap-1 rounded-full border border-border px-2.5 py-1 text-[11px] font-medium transition-colors hover:border-hermes/60 hover:text-hermes-text focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-hermes",
                        activePresetId === p.id
                          ? "border-hermes/60 bg-hermes/10 text-hermes-text"
                          : "text-muted-foreground"
                      )}
                    >
                      {p.title}
                    </Button>
                  ))}
                </div>
              </div>
            ) : null}
    </>
  );
}

interface ZoneEditionProps {
  draft: string;
  presetTitle: string | null;
  remaining: number;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  onDraft: (valeur: string) => void;
}

/** Zone d'édition libre et compteur de caractères. */
function ZoneEdition({ draft, presetTitle, remaining, textareaRef, onDraft }: ZoneEditionProps) {
  return (
            <div className="flex min-h-[220px] flex-1 flex-col">
              <Textarea
                ref={textareaRef}
                value={draft}
                onChange={(e) => onDraft(e.target.value)}
                aria-label="Prompt système de la conversation"
                placeholder="Ex. : Tu réponds en une phrase, toujours en français, sans liste…"
                spellCheck={false}
                className="min-h-[220px] flex-1 resize-none rounded-lg border border-border bg-background px-3.5 py-3 font-mono text-[12.5px] leading-relaxed outline-none placeholder:text-muted-foreground/70 focus-visible:border-hermes/60 focus-visible:ring-2 focus-visible:ring-hermes/30"
              />
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
                <span>
                  {presetTitle ? (
                    <>
                      Basé sur le preset «&nbsp;{presetTitle}&nbsp;»
                    </>
                  ) : (
                    "Édition libre"
                  )}
                </span>
                <span
                  className={cn(
                    "tabular-nums",
                    classeCompteur(remaining)
                  )}
                >
                  {draft.length.toLocaleString("fr-FR")} /{" "}
                  {MAX_PROMPT_CHARS.toLocaleString("fr-FR")}
                </span>
              </div>
            </div>
  );
}

interface BlocNouveauPresetProps {
  creating: boolean;
  newPresetName: string;
  draft: string;
  presetSaving: boolean;
  saveAsPreset: () => void;
  onNom: (valeur: string) => void;
  onOuvrir: () => void;
  onFermer: () => void;
}

/** « Enregistrer dans la bibliothèque… » et son champ de nom. */
function BlocNouveauPreset({
  creating,
  newPresetName,
  draft,
  presetSaving,
  saveAsPreset,
  onNom,
  onOuvrir,
  onFermer,
}: BlocNouveauPresetProps) {
  return (
    <>
            {creating ? (
              <div className="flex items-center gap-2 rounded-lg border border-dashed border-border px-3 py-2.5">
                <Input
                  value={newPresetName}
                  onChange={(e) => onNom(e.target.value)}
                  placeholder="Nom du preset"
                  aria-label="Nom du nouveau preset"
                  className="h-8 min-w-0 flex-1 rounded-md border border-border bg-background px-2.5 text-[12.5px] outline-none focus-visible:border-hermes/60"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void saveAsPreset();
                    if (e.key === "Escape") onFermer();
                  }}
                />
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => void saveAsPreset()}
                  disabled={!newPresetName.trim() || !draft.trim() || presetSaving}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-hermes-strong px-3 text-[12.5px] font-semibold text-hermes-foreground transition-opacity hover:bg-hermes-strong/90 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Check className="size-3.5" strokeWidth={2.5} />
                  {presetSaving ? "Création…" : "Créer"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={onFermer}
                  className="size-8 cursor-pointer rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label="Annuler la création"
                >
                  <X className="size-3.5 mx-auto" strokeWidth={2} />
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                variant="ghost"
                onClick={onOuvrir}
                disabled={!draft.trim()}
                className="inline-flex w-fit cursor-pointer items-center gap-2 text-[12.5px] font-semibold text-hermes-text transition-opacity hover:opacity-75 disabled:opacity-40"
              >
                <FileText className="size-[13px]" strokeWidth={2} />
                Enregistrer dans la bibliothèque…
              </Button>
            )}
    </>
  );
}

interface PiedPanneauProps {
  prompt: ConversationPrompt | null;
  dirty: boolean;
  canSave: boolean;
  saving: boolean;
  clearing: boolean;
  save: () => void;
  onRetirer: () => void;
}

/** Pied : retrait à gauche, badge « Non enregistré » et sauvegarde à droite. */
function PiedPanneau({ prompt, dirty, canSave, saving, clearing, save, onRetirer }: PiedPanneauProps) {
  return (
          <div className="flex flex-none items-center justify-between gap-3 border-t border-border bg-background px-5 py-3 min-[640px]:px-6">
            {prompt ? (
              <Button
                type="button"
                variant="ghost"
                disabled={clearing}
                onClick={() => void onRetirer()}
                className="inline-flex cursor-pointer items-center gap-2 text-[12.5px] font-medium text-muted-foreground transition-colors hover:text-destructive dark:hover:text-destructive"
              >
                <Trash2 className="size-[13px]" strokeWidth={2} />
                {clearing ? "Retrait…" : "Retirer"}
              </Button>
            ) : (
              <span className="text-[11px] text-muted-foreground">
                {prompt === null ? "Aucun prompt actif" : ""}
              </span>
            )}
            <div className="flex items-center gap-2.5">
              {dirty ? (
                <span className="text-[11px] text-warning">
                  Non enregistré
                </span>
              ) : null}
              <Button
                type="button"
                variant="primary"
                onClick={() => void save()}
                disabled={!canSave || saving}
                className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md bg-hermes-strong px-4 text-[12.5px] font-semibold text-hermes-foreground shadow-sm transition-opacity hover:bg-hermes-strong/90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Check className="size-[14px]" strokeWidth={2.5} />
                {saving ? "Enregistrement…" : "Enregistrer · prochain tour"}
              </Button>
            </div>
          </div>
  );
}

/** Corps du sheet : en-tête, presets, zone d'édition, sauvegarde. */
function PromptPanelBody({
  prompt,
  presets,
  conversationTitle,
  onSave,
  onClear,
  onCreatePreset,
}: {
  prompt: ConversationPrompt | null;
  presets: SystemPromptPreset[];
  conversationTitle: string | null;
  onSave: (content: string, presetTitle?: string | null) => Promise<boolean>;
  onClear: () => Promise<boolean>;
  onCreatePreset: (title: string, content: string) => Promise<SystemPromptPreset | null>;
}) {
  const brouillon = usePromptBrouillon(prompt);
  const {
    draft,
    presetTitle,
    dirty,
    textareaRef,
    remaining,
    canSave,
    applyPreset,
    changerBrouillon,
  } = brouillon;
  const {
    saving,
    clearing,
    creating,
    presetSaving,
    newPresetName,
    activePresetId,
    save,
    saveAsPreset,
    retirer,
    fermerCreation,
    ouvrirCreation,
    setNewPresetName,
  } = usePromptActes({ presets, onSave, onCreatePreset, onClear, brouillon });

  return (
    <div className="flex h-app-full w-full flex-col overflow-hidden">
      {/* ── En-tête ─────────────────────────────────────────────── */}
      <EntetePanneau conversationTitle={conversationTitle} />

          {/* ── Corps ──────────────────────────────────────────────── */}
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain px-5 pb-4 pt-4 min-[640px]:px-6">
            <p className="text-[12.5px] leading-relaxed text-muted-foreground">
              Ces instructions s&apos;ajoutent à celles d&apos;Hermes pour{" "}
              <b className="font-semibold text-foreground">cette conversation</b>{" "}
              — elles prennent effet au prochain message. Les instructions
              personnalisées globales restent actives (section Hermes du volet).
            </p>

            {/* Presets applicables */}
            <PresetsBibliotheque
              presets={presets}
              activePresetId={activePresetId}
              onAppliquer={applyPreset}
            />

            {/* Zone d'édition */}
            <ZoneEdition
              draft={draft}
              presetTitle={presetTitle}
              remaining={remaining}
              textareaRef={textareaRef}
              onDraft={changerBrouillon}
            />

            {/* Enregistrer comme preset */}
            <BlocNouveauPreset
              creating={creating}
              newPresetName={newPresetName}
              draft={draft}
              presetSaving={presetSaving}
              saveAsPreset={saveAsPreset}
              onNom={setNewPresetName}
              onOuvrir={ouvrirCreation}
              onFermer={fermerCreation}
            />
          </div>

          {/* ── Pied : sauvegarde explicite ─────────────────────────── */}
          <PiedPanneau
            prompt={prompt}
            dirty={dirty}
            canSave={canSave}
            saving={saving}
            clearing={clearing}
            save={save}
            onRetirer={retirer}
          />
    </div>
  );
}
