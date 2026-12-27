"use client";

// Le pied des Paramètres — état du moteur et modifications en attente (v4) — sous les notes du volet,
// pendant la transition du panneau réel (lot 1b). La note d'un geste se dit plus haut, par la
// bibliothèque (ses notes du bas du volet) : ce pied ne la porte plus. La colonne du volet donne le
// retrait des bords ; ici, seulement une ligne au-dessus.
import { InfoTip } from "@/components/shared/info-tip";

export function PiedVolet({
  isLocal,
  pendingEngineCount,
}: {
  /** Connecté à un moteur local (pas la gateway). */
  isLocal: boolean;
  /** Modifications moteur pas encore appliquées (use-providers). */
  pendingEngineCount: number;
}) {
  return (
    <div className="mt-4 flex flex-none items-center gap-2.5 border-t border-border pt-[9px]">
      {isLocal ? (
        <div className="group relative flex min-w-0 cursor-help items-center gap-2 text-[11px] text-muted-foreground">
          <span className="size-[7px] flex-none rounded-full bg-muted-foreground/50" />
          <span className="truncate">Hermes is off</span>
          <span className="pointer-events-none absolute bottom-full left-0 mb-2 w-max max-w-[260px] rounded-md bg-foreground px-[11px] py-2 text-left text-[11px] leading-relaxed text-background opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
            The app starts it on its own if Hermes is installed; otherwise start it
            as usual — the connection is automatic. Without it, no response is sent.
          </span>
        </div>
      ) : (
        <span className="min-w-0" />
      )}
      {pendingEngineCount > 0 ? (
        <span className="ml-auto flex h-6 flex-none items-center gap-1 rounded-full bg-hermes/10 px-2 text-[11px] font-semibold text-hermes-text">
          {pendingEngineCount} pending
          <InfoTip>Engine changes not applied yet — they take effect on the next engine restart.</InfoTip>
        </span>
      ) : null}
    </div>
  );
}
