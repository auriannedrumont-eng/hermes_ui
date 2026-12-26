// Le bloc « Instructions » de l'entrée Hermes (report de la maquette, chantier 3
// lot 1 — DESIGN-EPURE §81) : les instructions personnalisées globales (F-19)
// et la bibliothèque de presets de prompt système (F-11, éditeur intégré). Le
// code est celui de la section Hermes d'origine, rangé dans son bloc : rien ne
// change à l'écran que la forme du bloc.
"use client";

import { useState } from "react";
import { Check, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { AddLine, Pastille } from "@/components/settings/bits";
import { ConfirmDestructiveDialog } from "@/components/shared/confirm-destructive-dialog";
import type { SystemPromptPreset } from "@/lib/chat-types";

/** Éditeur d'un preset (création ou modification) — ligne dépliable du volet.
 *  `busy` : verrou anti double-clic pendant l'aller-retour service (avant,
 *  deux clics rapides créaient deux presets identiques). */
function PresetEditor({
  initial,
  busy = false,
  onCancel,
  onSubmit,
}: {
  initial: { title: string; content: string } | null;
  busy?: boolean;
  onCancel: () => void;
  onSubmit: (title: string, content: string) => void;
}) {
  // État initialisé (jamais resynchronisé : l'éditeur vit le temps de son édition).
  const [title, setTitle] = useState(initial?.title ?? "");
  const [content, setContent] = useState(initial?.content ?? "");

  return (
    <div className="mt-2 rounded-lg border border-hermes/30 bg-hermes/5 p-3">
      <Input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Preset name"
        aria-label="Preset name"
        className="h-8 w-full rounded-md border border-border bg-background px-2.5 text-[12.5px] font-semibold outline-none focus-visible:border-hermes/60"
      />
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Preset instructions…"
        aria-label="Preset instructions"
        spellCheck={false}
        className="mt-2 min-h-[120px] w-full resize-y rounded-md border border-border bg-background px-3 py-2 font-mono text-[12.5px] leading-relaxed outline-none focus-visible:border-hermes/60"
      />
      <div className="mt-2 flex items-center justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          onClick={onCancel}
          className="inline-flex h-8 cursor-pointer items-center rounded-md px-3 text-[12.5px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          Cancel
        </Button>
        <Button
          type="button"
          variant="primary"
          onClick={() => onSubmit(title.trim(), content.trim())}
          disabled={!title.trim() || !content.trim() || busy}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-hermes-strong px-3 text-[12.5px] font-semibold text-hermes-foreground transition-opacity hover:bg-hermes-strong/90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Check className="size-3.5" strokeWidth={2.5} />
          {busy ? "Saving…" : initial ? "Save" : "Create"}
        </Button>
      </div>
    </div>
  );
}

/** Ce que le bloc « Instructions » annonce fermé : « Custom » quand des
 *  instructions sont enregistrées, « Default » sinon (l'aperçu,
 *  etat-hermes.ts `annonceInstructions`). */
export const annonceInstructions = (texte: string | null): string =>
  (texte ?? "").trim() ? "Custom" : "Default";

interface InstructionsHermesProps {
  presets: SystemPromptPreset[];
  customInstructions: string | null;
  customMaxChars: number;
  /** C6 (25/11) puis raccordement (25/11, séance modes) : true = l'agent
   *  Hermes est branché (mode gateway). Instructions (F-19) et mémoire
   *  (F-18) partent DÉSORMAIS à l'agent — bloc d'instructions en tête du
   *  texte du tour (le contrat prompt.submit n'a pas de champ prompt
   *  système), system_message sur le chemin REST sessions natives. */
  engineGateway: boolean;
  onCreatePreset: (title: string, content: string) => Promise<SystemPromptPreset | null>;
  onUpdatePreset: (id: string, title: string, content: string) => Promise<SystemPromptPreset | null>;
  onDeletePreset: (id: string) => Promise<boolean>;
  onSaveCustomInstructions: (value: string) => Promise<boolean>;
}

export function InstructionsHermes({
  presets,
  customInstructions,
  customMaxChars,
  engineGateway,
  onCreatePreset,
  onUpdatePreset,
  onDeletePreset,
  onSaveCustomInstructions,
}: InstructionsHermesProps) {
  // Éditeur ouvert : preset existant (id) ou création (null)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<{ title: string; content: string } | null>(null);
  // Instructions globales : édition locale, sauvegarde explicite
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  // Lot audit : verrou de soumission (double-clic) + garde destructive sur
  // la suppression d'un preset (règle du repo : toute destruction passe par
  // ConfirmDestructiveDialog).
  const [submitting, setSubmitting] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<SystemPromptPreset | null>(null);

  // Lot 3 (audit L3-2) : le brouillon n'est matérialisé QUE sur frappe —
  // l'ancienne initialisation par effet passait de null à « "" » avant la
  // réponse socket, puis ne suivait plus jamais la valeur serveur (un
  // sauvegarde distraite pouvait EFFACER les instructions). draft === null =
  // « suit la valeur du service » (premier chargement comme broadcast).
  const instructionsValue = draft ?? customInstructions ?? "";
  const remaining = customMaxChars - instructionsValue.length;
  const instructionsDirty =
    draft !== null && draft.trim() !== (customInstructions ?? "").trim();

  const openEditor = (preset: SystemPromptPreset) => {
    setEditingId(preset.id);
    setEditing({ title: preset.title, content: preset.content });
    setCreating(false);
  };

  const openCreate = () => {
    setCreating(true);
    setEditing(null);
    setEditingId(null);
  };

  const closeEditor = () => {
    setEditingId(null);
    setEditing(null);
    setCreating(false);
  };

  const submit = async (title: string, content: string) => {
    if (submitting) return;
    setSubmitting(true);
    try {
      if (editingId) {
        const updated = await onUpdatePreset(editingId, title, content);
        if (updated) closeEditor();
      } else {
        const created = await onCreatePreset(title, content);
        if (created) closeEditor();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const saveInstructions = async () => {
    setSaving(true);
    const ok = await onSaveCustomInstructions(instructionsValue.trim());
    setSaving(false);
    if (ok) setDraft(null); // re-suit la valeur du service (confirmée)
  };

  return (
    <>
      {/* ── Instructions personnalisées (F-19) ───────────────────────── */}
      <div className="rounded-xl border border-border px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[14px] font-semibold">Custom instructions</div>
            <div className="mt-px text-[12.5px] leading-snug text-muted-foreground">
              Your lasting preferences, applied to every conversation.
            </div>
            {engineGateway && (
              <div className="mt-1 text-[11.5px] leading-snug text-warning">
                Has no effect on the connected Hermes agent — see the agent
                profile configuration (C6).
              </div>
            )}
          </div>
          <Pastille
            tone={instructionsValue.trim() ? "ok" : "off"}
            label={instructionsValue.trim() ? "active" : "inactive"}
            className="flex-none"
          />
        </div>
        <Textarea
          value={instructionsValue}
          onChange={(e) => setDraft(e.target.value)}
          aria-label="Custom instructions"
          placeholder="E.g.: I prefer short, technical answers. I code in TypeScript. Keep it brief…"
          spellCheck={false}
          className="mt-2.5 min-h-[104px] w-full resize-y rounded-md border border-border bg-background px-3 py-2 text-[12.5px] leading-relaxed outline-none placeholder:text-muted-foreground/70 focus-visible:border-hermes/60 focus-visible:ring-2 focus-visible:ring-hermes/30"
        />
        <div className="mt-1.5 flex items-center justify-between">
          <span
            className={cn(
              "text-[11px] tabular-nums text-muted-foreground",
              remaining < 0 && "font-semibold text-destructive"
            )}
          >
            {instructionsValue.length.toLocaleString("en-US")} /{" "}
            {customMaxChars.toLocaleString("en-US")}
          </span>
          <Button
            type="button"
            variant="primary"
            onClick={() => void saveInstructions()}
            disabled={!instructionsDirty || remaining < 0 || saving}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-hermes-strong px-3 text-[12.5px] font-semibold text-hermes-foreground shadow-sm transition-opacity hover:bg-hermes-strong/90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Check className="size-[13px]" strokeWidth={2.5} />
            Save · next turn
          </Button>
        </div>
      </div>

      {/* ── Bibliothèque de presets (F-11) ───────────────────────────── */}
      <div className="mt-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-[14px] font-semibold tracking-tight">Prompt library</h2>
            <p className="mt-px text-[12.5px] leading-snug text-muted-foreground">
              Prompts ready to apply to a conversation — the "prompt" button in
              the header.
            </p>
          </div>
          <AddLine onClick={openCreate} className="flex-none">
            New preset
          </AddLine>
        </div>

        {creating ? (
          <PresetEditor
            initial={null}
            busy={submitting}
            onCancel={closeEditor}
            onSubmit={(t, c) => void submit(t, c)}
          />
        ) : null}

        <div className="mt-2.5 rounded-xl border border-border px-4 py-1">
          {presets.length === 0 && !creating ? (
            <div className="py-4 text-center text-[12.5px] text-muted-foreground">
              The library is empty — create a first preset.
            </div>
          ) : null}
          {presets.map((p, idx) => {
            const isOpen = editingId === p.id;
            return (
              <div
                key={p.id}
                className={cn("border-border py-[11px]", idx > 0 && "border-t")}
              >
                <div className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[12.5px] font-semibold">{p.title}</span>
                    </div>
                    <div className="mt-px line-clamp-2 text-[11px] leading-snug text-muted-foreground">
                      {p.content}
                    </div>
                  </div>
                  <div className="flex flex-none items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      title="Edit this preset"
                      aria-label={`Edit ${p.title}`}
                      onClick={() => (isOpen ? closeEditor() : openEditor(p))}
                      className={cn(
                        "flex size-[28px] cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                        isOpen && "bg-muted text-foreground"
                      )}
                    >
                      <Pencil className="size-[13px]" strokeWidth={2} />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      title="Delete this preset"
                      aria-label={`Delete ${p.title}`}
                      onClick={() => setPendingDelete(p)}
                      className="flex size-[28px] cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive dark:hover:text-destructive"
                    >
                      <Trash2 className="size-[13px]" strokeWidth={2} />
                    </Button>
                  </div>
                </div>
                {isOpen ? (
                  <PresetEditor
                    initial={{ title: p.title, content: p.content }}
                    busy={submitting}
                    onCancel={closeEditor}
                    onSubmit={(t, c) => void submit(t, c)}
                  />
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* Garde destructive — suppression d'un preset (irréversible). */}
      <ConfirmDestructiveDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title={`Delete the preset "${pendingDelete?.title ?? ""}"?`}
        description="The preset is removed from the library. This can't be undone — conversations already saved with this prompt are not changed."
        confirmLabel="Delete the preset"
        onConfirm={() => {
          const p = pendingDelete;
          setPendingDelete(null);
          if (p) void onDeletePreset(p.id);
        }}
      />
    </>
  );
}
