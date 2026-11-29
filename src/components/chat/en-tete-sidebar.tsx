// En-tête de la sidebar ((119), 28/11) : marque, nom, sous-titre, les deux
// créations à droite, puis la recherche. Extrait de l'orchestrateur pour
// garder la Sidebar lisible (elle portait ce bloc en clair et ne faisait que
// composer). Aucune décision : tout arrive par props.
"use client";

import type { RefObject } from "react";
import { FolderDown, Plus, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HermesLogo } from "@/components/chat/hermes-logo";

export function EnTeteSidebar({
  baseVide,
  query,
  champRecherche,
  onQuery,
  onNouvelle,
  onLierDossier,
}: {
  /** Base vide : la section « Projets » porte déjà l'unique action d'ajout. */
  baseVide: boolean;
  query: string;
  champRecherche: RefObject<HTMLInputElement | null>;
  onQuery: (v: string) => void;
  onNouvelle: () => void;
  onLierDossier: () => void;
}) {
  return (
    <>
      <div className="flex items-center gap-2.5 px-3 pb-2 pt-4">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-hermes text-hermes-foreground">
          <HermesLogo className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[15px] font-semibold tracking-tight">Hermes</p>
          <p className="truncate text-[11px] text-muted-foreground">Web · Nous Research</p>
        </div>
        {baseVide ? null : (
          <>
            <Button
              variant="ghost"
              size="icon"
              className="size-7 shrink-0 text-muted-foreground hover:text-sidebar-foreground"
              onClick={onNouvelle}
              aria-label="Nouvelle conversation"
              title="Nouvelle conversation"
            >
              <Plus className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-7 shrink-0 text-muted-foreground hover:text-sidebar-foreground"
              onClick={onLierDossier}
              aria-label="Lier un dossier du disque"
              title="Lier un dossier du disque"
            >
              <FolderDown className="h-4 w-4" />
            </Button>
          </>
        )}
      </div>

      <div className="px-3 pb-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            ref={champRecherche}
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") onQuery("");
            }}
            placeholder="Rechercher…"
            aria-label="Rechercher dans les dossiers, les conversations et les messages"
            className="h-9 w-full rounded-xl border border-transparent bg-sidebar-accent pl-9 pr-8 text-[12.5px] text-sidebar-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-transparent focus-visible:ring-1 focus-visible:ring-ring"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                onQuery("");
                champRecherche.current?.focus();
              }}
              aria-label="Effacer la recherche"
              title="Effacer"
              className="absolute right-1.5 top-1/2 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-sidebar hover:text-sidebar-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>
      </div>
    </>
  );
}
