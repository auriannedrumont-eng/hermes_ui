"use client";

// Le pied des Paramètres — état du moteur et modifications en attente (v4).
// Corps VERBATIM de settings-panel.tsx (découpage 2026-12, lot 1 du panneau
// réel) : le volet de 860 px et la page entière le disent pareil.
import { InfoTip } from "@/components/shared/info-tip";

export function PiedVolet({
  isLocal,
  pendingEngineCount,
  note = null,
}: {
  /** Connecté à un moteur local (pas la gateway). */
  isLocal: boolean;
  /** Modifications moteur pas encore appliquées (use-providers). */
  pendingEngineCount: number;
  /** La note d'une page entière : ce qu'un geste vient de faire (elle s'efface seule). */
  note?: string | null;
}) {
  return (
    <div className="flex flex-none items-center gap-2.5 border-t border-border bg-background px-5 py-[9px] min-[1100px]:px-[34px]">
      {isLocal ? (
        <div className="group relative flex min-w-0 cursor-help items-center gap-2 text-[11px] text-muted-foreground">
          <span className="size-[7px] flex-none rounded-full bg-muted-foreground/50" />
          <span className="truncate">Hermes est éteint</span>
          <span className="pointer-events-none absolute bottom-full left-0 mb-2 w-max max-w-[260px] rounded-md bg-foreground px-[11px] py-2 text-left text-[11px] leading-relaxed text-background opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
            L&apos;application l&apos;allume toute seule si Hermes est installé ;
            sinon lancez-le comme d&apos;habitude — la connexion est automatique.
            Sans lui, aucune réponse n&apos;est envoyée.
          </span>
        </div>
      ) : (
        <span className="min-w-0" />
      )}
      {note ? (
        <p role="status" className="min-w-0 flex-1 truncate text-right text-[12.5px] text-muted-foreground">
          {note}
        </p>
      ) : null}
      {pendingEngineCount > 0 ? (
        <span className="ml-auto flex h-6 flex-none items-center gap-1 rounded-full bg-hermes/10 px-2 text-[11px] font-semibold text-hermes-text">
          {pendingEngineCount} en attente
          <InfoTip>Modifications moteur pas encore appliquées — pris en compte au prochain redémarrage du moteur.</InfoTip>
        </span>
      ) : null}
    </div>
  );
}
