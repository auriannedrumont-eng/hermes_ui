"use client";

// Le rail des Paramètres — un seul rail pour les deux contenances
// (DESIGN-EPURE §31) : le volet de 860 px et la page entière. Corps VERBATIM
// de settings-panel.tsx (découpage 2026-12, lot 1 du panneau réel).
// Les entrées s'y lisent en familles (DESIGN-EPURE §78) : rail-familles.tsx.
import { Fragment } from "react";
import { Sparkle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { groupesDuRail, TitreFamille } from "@/components/settings/rail-familles";
import { LoupeReglages } from "@/components/settings/loupe-reglages";
import type { SectionId } from "@/components/settings/entrees";

export function RailSections({
  section,
  choisir,
  ouvrirBloc,
  extUpdate,
  updateAvailable,
  serverVersion,
}: {
  /** L'entrée ouverte. */
  section: SectionId;
  /** Ouvre une entrée : elle remplace le contenu, dans sa contenance. */
  choisir: (id: SectionId) => void;
  /** La loupe : ouvre Hermes sur l'un de ses blocs (un résultat de recherche). */
  ouvrirBloc: (bloc: string) => void;
  /** Une extension a une mise à jour disponible (point sur « Outils & extensions »). */
  extUpdate: boolean;
  /** v0.3.3 — révision disponible sur GitHub : badge orange sur « Système ». */
  updateAvailable: string | null;
  /** Version du service (hello) — pied du rail. */
  serverVersion?: string | null;
}) {
  return (
    <nav
      aria-label="Settings sections"
      className="flex flex-none flex-col gap-2 border-border bg-background p-3 max-[1100px]:flex-row max-[1100px]:overflow-x-auto max-[1100px]:border-b max-[1100px]:pr-12 min-[1100px]:w-[208px] min-[1100px]:border-r"
    >
      <div className="flex items-center gap-2 px-1 pb-1 max-[1100px]:hidden">
        {/* Maquette : logo 26 px PLEIN --hermes, icône --hermes-foreground,
            titre 14 px/700 (audit design §2.3 — la pastille pâle 22 px
            affaiblissait le pavage de marque). */}
        <span className="flex size-[26px] items-center justify-center rounded-sm bg-hermes text-hermes-foreground">
          <Sparkle className="size-[14px]" strokeWidth={2} />
        </span>
        <b className="text-[14px] font-bold tracking-tight">Settings</b>
      </div>
      {/* La loupe (DESIGN-EPURE §39, §87) : sous la marque, dans la colonne. */}
      <LoupeReglages choisir={choisir} ouvrirBloc={ouvrirBloc} />
      {/* Fenêtre très basse : les entrées défilent, la marque et le pied restent. */}
      <div className="flex flex-col gap-0.5 max-[1100px]:flex-row max-[1100px]:gap-1 min-[1100px]:min-h-0 min-[1100px]:overflow-y-auto">
        {groupesDuRail().map((groupe) => (
          <Fragment key={groupe.id}>
            <TitreFamille titre={groupe.titre} />
            {groupe.entrees.map(({ id, icon: Icon, label }) => {
              const active = id === section;
              return (
                <Button
                  key={id}
                  type="button"
                  variant="ghost"
                  onClick={() => choisir(id)}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    // justify-start : le socle Button shadcn centre son
                    // contenu (justify-center) — sans override, le rail
                    // finissait avec des entrées centrées (et les libellés
                    // courts, type « Hermes » / « Profils », paraissaient
                    // indentés). La maquette .rn aligne à gauche.
                    "flex flex-none cursor-pointer items-center justify-start gap-2.5 rounded-md px-2.5 py-2 text-[12.5px] font-medium text-muted-foreground transition-colors",
                    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-hermes",
                    // Maquette .rn.on : l'entrée active est TEINTÉE hermès
                    // (--hermes-soft + hermes-text, 4,50/4,91:1 mesurés) —
                    // la signature du rail (audit design §2.2). Le survol
                    // gris ne s'applique qu'aux entrées au repos : survolée,
                    // l'entrée active garde sa teinte (290).
                    active
                      ? "bg-hermes-soft font-semibold text-hermes-text"
                      : "hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon className="size-[14px] flex-none" strokeWidth={2} />
                  <span className="whitespace-nowrap">{label}</span>
                  {id === "outils" && extUpdate ? (
                    <i
                      className="ml-auto size-[7px] flex-none rounded-full bg-warning max-[1100px]:ml-1"
                      aria-label="Update available"
                    />
                  ) : null}
                  {/* v0.3.3 : une mise à jour de l'application elle-même est
                      disponible (vérifiée par le service, même volet fermé)
                      — badge orange sur « Système ». */}
                  {id === "systeme" && updateAvailable ? (
                    <i
                      className="ml-auto size-[7px] flex-none rounded-full bg-warning max-[1100px]:ml-1"
                      aria-label="Application update available"
                    />
                  ) : null}
                </Button>
              );
            })}
          </Fragment>
        ))}
      </div>
      {/* Version du service — l'état du moteur est en pied de volet,
          une seule fois (v2.6 : doublon retiré). Maquette .rail-foot :
          isolée par un filet haut (audit design §2.4). */}
      <div className="mt-auto border-t border-border px-2 pt-3 text-[11px] whitespace-nowrap text-muted-foreground max-[1100px]:hidden">
        {serverVersion ? <span>service v{serverVersion}</span> : null}
      </div>
    </nav>
  );
}
