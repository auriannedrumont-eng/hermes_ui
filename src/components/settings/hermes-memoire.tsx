// Le bloc « Memory & context » de l'entrée Hermes (report de la maquette,
// chantier 3 lot 1 — DESIGN-EPURE §81) : la mémoire utilisateur (F-18 :
// consultable, éditable, effaçable) et les conversations longues (v2.4 :
// résumé automatique avec seuil, fenêtre suivie). Le code est celui de la
// section Hermes d'origine, rangé dans son bloc : rien ne change à l'écran
// que la forme du bloc. La compression est encore celle de l'application
// (décision du 26/12, relevé §7 : « compression = le moteur » — elle passe au
// moteur à la pose suivante).
"use client";

import { useEffect, useMemo, useState } from "react";
import { MessagesSquare } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import { MemoryCard } from "@/components/settings/memory-card";
import type { MemoryState, ModelOption } from "@/lib/chat-types";
import { onSettingsChanged, readClientSetting, writeClientSetting } from "@/lib/settings";
import { contextWindowOf, formatK } from "@/lib/tokens";
import {
  COMPACT_THRESHOLD_MAX,
  COMPACT_THRESHOLD_MIN,
  clampCompactThreshold,
} from "@/lib/compaction";

/** Carte « Conversations longues » (v2.4) — résumé automatique avec seuil.
 *  Le résumé lui-même est réel (événement conversation:compact existant) ; la
 *  décision appartient au client au moment d'envoyer (src/lib/compaction). */
function ConversationsLonguesCard({
  models,
  selectedModel,
}: {
  models: ModelOption[];
  selectedModel: string | null;
}) {
  // Réglages suivis en direct via le bus (même discipline que GeneralPane).
  const [rev, setRev] = useState(0);
  useEffect(() => onSettingsChanged(() => setRev((r) => r + 1)), []);

  const { auto, threshold } = useMemo(
    () => ({
      auto: readClientSetting<boolean>("hermes.compaction.auto") === true,
      threshold: clampCompactThreshold(
        readClientSetting<number>("hermes.compaction.threshold")
      ),
    }),
    [rev]
  );

  const model = models.find((m) => m.id === selectedModel) ?? null;
  const { windowTokens, estimated } = contextWindowOf(model);

  return (
    <div
      className={cn(
        "rounded-xl border px-4 py-3 transition-colors",
        auto ? "border-border" : "border-border/60"
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[14px] font-semibold">
            <MessagesSquare className="size-[14px] text-hermes-text" strokeWidth={2} />
            Long conversations
          </div>
          <div className="mt-px text-[12.5px] leading-snug text-muted-foreground">
            When the conversation nears the limit, Hermes summarizes it and
            keeps going — nothing is cut off.
          </div>
        </div>
        {/* Interrupteur résumé automatique — le Switch Radix unique du repo */}
        <Switch
          checked={auto}
          onCheckedChange={(v) => {
            void writeClientSetting("hermes.compaction.auto", v)
          }}
          aria-label={auto ? "Turn off automatic compression" : "Turn on automatic compression"}
        />
      </div>

      {/* Fenêtre du modèle : information suivie (jamais réglée à la main) */}
      <div className="mt-3 flex items-center justify-between gap-3 rounded-md border border-border/70 bg-muted/30 px-3 py-2">
        <span className="min-w-0">
          <span className="block text-[12.5px] font-medium">Context window</span>
          <span className="mt-px block text-[11px] leading-snug text-muted-foreground">
            It follows the chosen model (Model, in the Hermes entry) — detected
            automatically, nothing to set by hand.
          </span>
        </span>
        <span className="flex-none text-[12.5px] font-semibold tabular-nums text-muted-foreground">
          {formatK(windowTokens)} tokens
          {estimated ? " (estimated)" : ""}
        </span>
      </div>

      {/* Seuil : visible seulement quand le résumé automatique est actif */}
      {auto ? (
        <div className="mt-2 rounded-md border border-border/70 bg-muted/30 px-3 py-2">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[12.5px] font-medium">Compression threshold</span>
            <span className="text-[12.5px] font-semibold tabular-nums text-hermes-text">
              {threshold}%
            </span>
          </div>
          <Slider
            min={COMPACT_THRESHOLD_MIN}
            max={COMPACT_THRESHOLD_MAX}
            step={5}
            value={[threshold]}
            onValueChange={([v]) =>
              writeClientSetting(
                "hermes.compaction.threshold",
                clampCompactThreshold(v)
              )
            }
            aria-label="Automatic compression threshold"
            className="mt-3 w-full"
          />
          <div className="mt-1 text-[11px] leading-snug text-muted-foreground">
            Triggers compression at this fill level of the context window. Higher:
            longer conversations before compression, at the cost of a higher cost
            per message.
          </div>
        </div>
      ) : null}

      <div className="mt-2 text-[11px] leading-snug text-muted-foreground">
        You can also compress by hand: context gauge (the ring in the composer) →
        "Compacter".
      </div>
    </div>
  );
}

/** L'état de la compression tel que l'application le tient (registre) — ce
 *  que le bloc annonce fermé le déduit. */
export function etatCompression(): { auto: boolean; seuil: number } {
  return {
    auto: readClientSetting<boolean>("hermes.compaction.auto") === true,
    seuil: clampCompactThreshold(readClientSetting<number>("hermes.compaction.threshold")),
  };
}

/** Ce que le bloc « Memory & context » annonce fermé : la mémoire, l'apprentissage,
 *  la compression et son seuil (l'aperçu, etat-hermes.ts `annonceMemoire`). */
export function annonceMemoire(
  memory: MemoryState | null,
  compression: { auto: boolean; seuil: number }
): string {
  return [
    !memory?.enabled
      ? "Memory off"
      : memory.notes.trim()
        ? "Memory set"
        : "None saved",
    memory?.enabled && memory.autoLearn ? "Learning on" : "Learning off",
    compression.auto ? `Compression ${compression.seuil}%` : "Compression off",
  ].join(" · ");
}

interface MemoireContexteProps {
  memory: MemoryState | null;
  models: ModelOption[];
  selectedModel: string | null;
  engineGateway: boolean;
  onSetMemoryEnabled: (enabled: boolean) => Promise<boolean>;
  onSetMemoryAuto: (autoLearn: boolean) => Promise<boolean>;
  onSaveMemoryNotes: (value: string) => Promise<boolean>;
}

export function MemoireContexte({
  memory,
  models,
  selectedModel,
  engineGateway,
  onSetMemoryEnabled,
  onSetMemoryAuto,
  onSaveMemoryNotes,
}: MemoireContexteProps) {
  return (
    <>
      {/* ── Mémoire utilisateur (F-18) ─────────────────────────────── */}
      <div>
        {engineGateway && (
          <div className="mb-1.5 text-[11.5px] leading-snug text-muted-foreground">
            Sent to the connected Hermes agent on each turn — an instructions
            block at the top of the message (the gateway contract has no system
            prompt field).
          </div>
        )}
        <MemoryCard
          state={memory}
          onSetEnabled={onSetMemoryEnabled}
          onSetAuto={onSetMemoryAuto}
          onSaveNotes={onSaveMemoryNotes}
        />
      </div>

      {/* ── Conversations longues (v2.4) ──────────────────────────── */}
      <div className="mt-4">
        <ConversationsLonguesCard models={models} selectedModel={selectedModel} />
      </div>
    </>
  );
}
