// En-tête du panneau de contenu ((114), 28/11 — refonte des actions) :
// la RECHERCHE vit désormais au-dessus, première ligne du panneau dans
// TOUTES les vues ; cette ligne-ci nomme ce que la liste montre (nom du
// dossier, compteur, menu ⋯). Aucun « + » ici : la création n'a qu'un seul
// emplacement, le bas du rail (F-62, pas de gros bouton, pas de doublon).
// Feuille dédiée : l'orchestrateur Sidebar (CC 82) ne doit pas grossir.
"use client";

import type { ReactNode } from "react";
import {
  Archive,
  Check,
  FolderMinus,
  FolderPlus,
  MoreHorizontal,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface EnTeteEdition {
  valeur: string;
  onChange: (v: string) => void;
  onValider: () => void;
  onAnnuler: () => void;
}

/** Ligne de titre : icône, nom de la vue, compteur (si > 0), menu optionnel. */
export function EnTeteDossier({
  icone,
  titre,
  nombre,
  edition,
  menu,
}: {
  icone: ReactNode;
  titre: string;
  /** Conversations de la vue — absent ou 0 : pas de compteur. */
  nombre?: number;
  /** Renommage inline du dossier — absent : affichage simple. */
  edition?: EnTeteEdition | null;
  /** Menu ⋯ du dossier — absent : aucun menu (Archives, recherche). */
  menu?: ReactNode;
}) {
  return (
    <div className="flex h-9 shrink-0 items-center gap-1.5 px-2">
      {icone}
      {edition ? (
        <>
          <Input
            autoFocus
            value={edition.valeur}
            onChange={(e) => edition.onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") edition.onValider();
              else if (e.key === "Escape") edition.onAnnuler();
            }}
            className="h-7 min-w-0 flex-1 border-none bg-transparent text-[12.5px] focus-visible:ring-0"
            aria-label="Nouveau nom du dossier"
          />
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 shrink-0"
            onClick={edition.onValider}
            aria-label="Valider le nom du dossier"
          >
            <Check className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 shrink-0"
            onClick={edition.onAnnuler}
            aria-label="Annuler"
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        </>
      ) : (
        <>
          <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium">{titre}</span>
          {nombre ? (
            <span className="shrink-0 pr-0.5 text-[11px] tabular-nums text-muted-foreground">
              {nombre}
            </span>
          ) : null}
          {menu}
        </>
      )}
    </div>
  );
}

/** Menu ⋯ d'un dossier : sous-dossier, renommer, archiver, retirer, supprimer. */
export function MenuDossier({
  nom,
  onNouveauSousDossier,
  onRenommer,
  onArchiver,
  onRetirer,
  onSupprimer,
}: {
  nom: string;
  onNouveauSousDossier: () => void;
  onRenommer: () => void;
  onArchiver: () => void;
  onRetirer: () => void;
  onSupprimer: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 shrink-0 text-muted-foreground hover:text-sidebar-foreground data-[state=open]:text-sidebar-foreground"
          aria-label={`Options pour ${nom}`}
          title="Options du dossier"
        >
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={onNouveauSousDossier}>
          <FolderPlus className="h-3.5 w-3.5" />
          Nouveau sous-dossier
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onRenommer}>
          <Pencil className="h-3.5 w-3.5" />
          Renommer
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onArchiver}>
          <Archive className="h-3.5 w-3.5" />
          Archiver le dossier
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onRetirer}>
          <FolderMinus className="h-3.5 w-3.5" />
          Retirer de la liste
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onClick={onSupprimer}>
          <Trash2 className="h-3.5 w-3.5" />
          Supprimer le dossier
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
