// Ligne de dossier et groupe (arbre) de la sidebar ((115), 28/11 — refonte
// standard : une seule colonne, plus de rail d'icônes). Une ligne de dossier
// fait 32 px : chevron de repli, icône, nom, compteur, puis deux icônes au
// survol (nouvelle conversation, menu). Un dossier racine se glisse sur un
// autre pour réordonner ; une conversation se dépose sur n'importe quelle
// ligne pour y être rangée. Feuilles séparées : l'orchestrateur Sidebar ne
// porte ni le gabarit d'une ligne ni celui d'un groupe.
"use client";
/* eslint-disable react-hooks/refs -- dnd-kit expose setNodeRef/isOver/transform au
   rendu : c'est son API documentée (useDraggable/useDroppable), la règle du
   compilateur React ne modélise pas ces retours. */

import { useDraggable, useDroppable } from "@dnd-kit/core";
import {
  Archive,
  Check,
  ChevronRight,
  Folder,
  FolderMinus,
  FolderPlus,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useFermetureSansVolDeChamp, useFocusApresFermeture } from "@/lib/menu-focus";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConversationItem, type ConvItemShared } from "@/components/chat/conversation-item";
import type { ConversationMeta, Project } from "@/lib/chat-types";

/** Renommage inline (dossier ou sous-dossier). */
export interface EditionDossier {
  valeur: string;
  onChange: (v: string) => void;
  onValider: () => void;
  onAnnuler: () => void;
}

/** Création inline d'un sous-dossier sous un dossier donné. */
export interface CreationSousDossier {
  parentId: string;
  nom: string;
  onChange: (v: string) => void;
  onValider: () => void;
  onAnnuler: () => void;
}

const CHAMP =
  "h-7 min-w-0 flex-1 border-none bg-transparent text-[12.5px] focus-visible:ring-0";

/** Sous-dossier : un cran de retrait, rien de plus. */
const pad = (niveau: 0 | 1): string => (niveau === 1 ? "pl-6" : "px-1");

/** Champ d'une seule ligne (rename, nouveau sous-dossier). */
function ChampNom({
  champRef,
  valeur,
  onChange,
  onValider,
  onAnnuler,
  placeholder,
  etiquette,
}: {
  champRef: React.RefObject<HTMLInputElement | null>;
  valeur: string;
  onChange: (v: string) => void;
  onValider: () => void;
  onAnnuler: () => void;
  placeholder?: string;
  etiquette: string;
}) {
  return (
    <div className="flex items-center gap-1 rounded-md bg-sidebar-accent px-1.5 py-1">
      <Input
        ref={champRef}
        autoFocus
        value={valeur}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") onValider();
          else if (e.key === "Escape") onAnnuler();
        }}
        maxLength={80}
        placeholder={placeholder}
        className={CHAMP}
        aria-label={etiquette}
      />
      <Button variant="ghost" size="icon" className="size-6 shrink-0" onClick={onValider} aria-label="Valider">
        <Check className="h-3.5 w-3.5" />
      </Button>
      <Button variant="ghost" size="icon" className="size-6 shrink-0" onClick={onAnnuler} aria-label="Annuler">
        <X className="h-3.5 w-3.5" />
      </Button>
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
  className,
  sousDossierPossible = true,
}: {
  nom: string;
  onNouveauSousDossier: () => void;
  onRenommer: () => void;
  onArchiver: () => void;
  onRetirer: () => void;
  onSupprimer: () => void;
  className?: string;
  /** F-59 : un seul niveau — inutile de proposer un sous-dossier à un sous-dossier. */
  sousDossierPossible?: boolean;
}) {
  // Radix rend le focus à son déclencheur à la fermeture du menu : il écrasait
  // l'autofocus du champ ouvert par « Renommer » / « Nouveau sous-dossier »
  // (champ affiché sans focus, Échap sans effet) — garde partagé, src/lib/menu-focus.ts.
  const { demander, fermer } = useFermetureSansVolDeChamp();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "size-6 shrink-0 text-muted-foreground opacity-0 transition-opacity hover:text-sidebar-foreground group-hover/g:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100",
            className
          )}
          aria-label={`Options pour ${nom}`}
          title="Options du dossier"
        >
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-48"
        onCloseAutoFocus={fermer}
      >
        {sousDossierPossible ? (
          <DropdownMenuItem onClick={() => demander(onNouveauSousDossier)}>
            <FolderPlus className="h-3.5 w-3.5" />
            Nouveau sous-dossier
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem onClick={() => demander(onRenommer)}>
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

/** Champs d'une ligne : renommage et/ou nouveau sous-dossier. */
function ChampsDossier({
  edition,
  creation,
  niveau,
}: {
  edition: EditionDossier | null;
  creation: CreationSousDossier | null;
  niveau: 0 | 1;
}) {
  const retrait = pad(niveau);
  // Le champ naît pendant que le menu se ferme : il prend le focus lui-même
  // (autoFocus seul perdait la course, cf. src/lib/menu-focus.ts). La ligne
  // est DÉJÀ montée quand le champ apparaît : l'activation suit sa présence.
  const champ = useFocusApresFermeture<HTMLInputElement>(edition !== null || creation !== null);
  return (
    <>
      {edition ? (
        <div className={retrait}>
          <ChampNom
            champRef={champ}
            valeur={edition.valeur}
            onChange={edition.onChange}
            onValider={edition.onValider}
            onAnnuler={edition.onAnnuler}
            etiquette="Nouveau nom du dossier"
          />
        </div>
      ) : null}
      {creation ? (
        <div className={retrait}>
          <ChampNom
            champRef={champ}
            valeur={creation.nom}
            onChange={creation.onChange}
            onValider={creation.onValider}
            onAnnuler={creation.onAnnuler}
            placeholder="Nom du nouveau dossier"
            etiquette="Nom du nouveau sous-dossier"
          />
        </div>
      ) : null}
    </>
  );
}

/** Métadonnées d'une ligne de dossier : compteur, « + », menu ⋯. */
function ActionsDossier({
  nom,
  nombre,
  sousDossierPossible,
  onNouvelle,
  onSousDossier,
  onRenommer,
  onArchiver,
  onRetirer,
  onSupprimer,
}: {
  nom: string;
  nombre: number;
  sousDossierPossible: boolean;
  onNouvelle: () => void;
  onSousDossier: () => void;
  onRenommer: () => void;
  onArchiver: () => void;
  onRetirer: () => void;
  onSupprimer: () => void;
}) {
  return (
    <>
      {nombre > 0 ? (
        <span
          className="shrink-0 text-[11px] tabular-nums text-muted-foreground"
          title={`${nombre} conversation${nombre > 1 ? "s" : ""} directement dans ${nom}`}
        >
          {nombre}
        </span>
      ) : null}
      <Button
        variant="ghost"
        size="icon"
        className="size-6 shrink-0 text-muted-foreground opacity-0 transition-opacity hover:text-sidebar-foreground focus-visible:opacity-100 group-hover/g:opacity-100"
        onClick={onNouvelle}
        aria-label={`Nouvelle conversation dans ${nom}`}
        title="Nouvelle conversation"
      >
        <Plus className="h-3.5 w-3.5" />
      </Button>
      <MenuDossier
        nom={nom}
        onNouveauSousDossier={onSousDossier}
        onRenommer={onRenommer}
        onArchiver={onArchiver}
        onRetirer={onRetirer}
        onSupprimer={onSupprimer}
        sousDossierPossible={sousDossierPossible}
      />
    </>
  );
}

/** Une ligne de dossier (racine ou sous-dossier), zone de dépôt et de glisser. */
export function LigneDossier({
  projet,
  nombre,
  niveau,
  ouvert,
  onBasculer,
  onNouvelle,
  onSousDossier,
  onRenommer,
  onArchiver,
  onRetirer,
  onSupprimer,
  edition,
  creation,
  draggable,
  repliable,
  sousDossierPossible,
}: {
  projet: Project;
  /** Conversations directement dans ce dossier. */
  nombre: number;
  niveau: 0 | 1;
  ouvert: boolean;
  onBasculer: () => void;
  onNouvelle: () => void;
  onSousDossier: () => void;
  onRenommer: () => void;
  onArchiver: () => void;
  onRetirer: () => void;
  onSupprimer: () => void;
  edition: EditionDossier | null;
  creation: CreationSousDossier | null;
  /** Seules les racines se réordonnent par glisser. */
  draggable: boolean;
  /** Faux = rien à replier : pas de chevron (un dossier vide reste muet). */
  repliable: boolean;
  /** F-59 : un sous-dossier ne peut pas en contenir un autre. */
  sousDossierPossible: boolean;
}) {
  const drag = useDraggable({
    id: `proj:${projet.id}`,
    data: { type: "project", id: projet.id },
    disabled: !draggable || !!edition,
  });
  const drop = useDroppable({
    id: `zone:${projet.id}`,
    data: { type: "dropzone", projectId: projet.id },
  });

  return (
    <div
      id={`dossier-${projet.id}`}
      ref={drop.setNodeRef}
      className={cn("rounded-md", drop.isOver && "bg-hermes/10 ring-1 ring-inset ring-hermes/40")}
    >
      <div
        ref={drag.setNodeRef}
        style={
          drag.transform
            ? { transform: `translate3d(${drag.transform.x}px, ${drag.transform.y}px, 0)` }
            : undefined
        }
        {...(draggable ? { ...drag.attributes, ...drag.listeners } : {})}
        className={cn(
          "group/g flex h-8 items-center gap-1 rounded-md pr-1 hover:bg-sidebar-accent",
          niveau === 1 ? "pl-5" : "pl-0.5",
          drag.isDragging && "opacity-40",
          draggable && "cursor-grab active:cursor-grabbing"
        )}
      >
        {repliable ? (
          <button
            type="button"
            onClick={onBasculer}
            aria-expanded={ouvert}
            aria-label={ouvert ? `Replier ${projet.name}` : `Déplier ${projet.name}`}
            className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground transition-colors hover:text-sidebar-foreground"
          >
            <ChevronRight className={cn("h-3.5 w-3.5 transition-transform", ouvert && "rotate-90")} />
          </button>
        ) : (
          <span className="size-5 shrink-0" aria-hidden="true" />
        )}
        <Folder className="h-3.5 w-3.5 shrink-0 text-hermes-text" aria-hidden="true" />
        {repliable ? (
          <button
            type="button"
            onClick={onBasculer}
            className="min-w-0 flex-1 cursor-pointer truncate text-left text-[12.5px] font-medium"
            title={projet.name}
          >
            {projet.name}
          </button>
        ) : (
          /* rien à replier : un libellé, pas un bouton qui ne fait rien */
          <span
            className="min-w-0 flex-1 truncate text-left text-[12.5px] font-medium"
            title={projet.name}
          >
            {projet.name}
          </span>
        )}
        <ActionsDossier
          nom={projet.name}
          nombre={nombre}
          sousDossierPossible={sousDossierPossible}
          onNouvelle={onNouvelle}
          onSousDossier={onSousDossier}
          onRenommer={onRenommer}
          onArchiver={onArchiver}
          onRetirer={onRetirer}
          onSupprimer={onSupprimer}
        />
      </div>
      <ChampsDossier edition={edition} creation={creation} niveau={niveau} />
    </div>
  );
}

/** Conversations d'un dossier, alignées sous son nom (32 px de retrait). */
function ListeConversations({
  conversations,
  niveau,
  activeId,
  renamingId,
  renameValue,
  setRenameValue,
  setRenamingId,
  itemProps,
}: {
  conversations: ConversationMeta[];
  niveau: 0 | 1;
  activeId: string | null;
  renamingId: string | null;
  renameValue: string;
  setRenameValue: (v: string) => void;
  setRenamingId: (id: string | null) => void;
  itemProps: ConvItemShared;
}) {
  if (conversations.length === 0) return null;
  return (
    <ul className={cn("space-y-px pb-1 pr-1", niveau === 1 ? "pl-14" : "pl-8")}>
      {conversations.map((c) => (
        <ConversationItem
          key={c.id}
          c={c}
          isActive={c.id === activeId}
          renaming={renamingId === c.id}
          renameValue={renameValue}
          setRenameValue={setRenameValue}
          setRenamingId={setRenamingId}
          dndEnabled
          {...itemProps}
        />
      ))}
    </ul>
  );
}

/** Un dossier avec son sous-dossier (un seul niveau, F-59) et ses conversations. */
export function GroupeDossier({
  projet,
  sousDossiers,
  conversationsDe,
  niveau,
  estOuvert,
  onBasculer,
  editionDe,
  creationDe,
  actions,
  conversations,
}: {
  projet: Project;
  sousDossiers: Project[];
  conversationsDe: (id: string) => ConversationMeta[];
  niveau: 0 | 1;
  estOuvert: (id: string) => boolean;
  onBasculer: (id: string) => void;
  /** Renommage en cours pour CET identifiant (racine ou sous-dossier). */
  editionDe: (id: string) => EditionDossier | null;
  /** Création en cours sous CET identifiant. */
  creationDe: (id: string) => CreationSousDossier | null;
  actions: {
    onNouvelle: (id: string) => void;
    onSousDossier: (id: string) => void;
    onRenommer: (id: string) => void;
    onArchiver: (id: string) => void;
    onRetirer: (id: string) => void;
    onSupprimer: (p: Project) => void;
  };
  conversations: {
    activeId: string | null;
    renamingId: string | null;
    renameValue: string;
    setRenameValue: (v: string) => void;
    setRenamingId: (id: string | null) => void;
    itemProps: ConvItemShared;
  };
}) {
  const directes = conversationsDe(projet.id);
  const ouvert = estOuvert(projet.id);
  return (
    <div>
      <LigneDossier
        projet={projet}
        nombre={directes.length}
        niveau={niveau}
        ouvert={ouvert}
        onBasculer={() => onBasculer(projet.id)}
        onNouvelle={() => actions.onNouvelle(projet.id)}
        onSousDossier={() => actions.onSousDossier(projet.id)}
        onRenommer={() => actions.onRenommer(projet.id)}
        onArchiver={() => actions.onArchiver(projet.id)}
        onRetirer={() => actions.onRetirer(projet.id)}
        onSupprimer={() => actions.onSupprimer(projet)}
        edition={editionDe(projet.id)}
        creation={creationDe(projet.id)}
        draggable={niveau === 0}
        repliable={sousDossiers.length > 0 || directes.length > 0}
        sousDossierPossible={niveau === 0}
      />
      {ouvert ? (
        <>
          <ListeConversations conversations={directes} niveau={niveau} {...conversations} />
          {sousDossiers.map((s) => {
            const convs = conversationsDe(s.id);
            const sousOuvert = estOuvert(s.id);
            return (
              <div key={s.id}>
                <LigneDossier
                  projet={s}
                  nombre={convs.length}
                  niveau={1}
                  ouvert={sousOuvert}
                  onBasculer={() => onBasculer(s.id)}
                  onNouvelle={() => actions.onNouvelle(s.id)}
                  onSousDossier={() => actions.onSousDossier(s.id)}
                  onRenommer={() => actions.onRenommer(s.id)}
                  onArchiver={() => actions.onArchiver(s.id)}
                  onRetirer={() => actions.onRetirer(s.id)}
                  onSupprimer={() => actions.onSupprimer(s)}
                  edition={editionDe(s.id)}
                  creation={creationDe(s.id)}
                  draggable={false}
                  repliable={convs.length > 0}
                  sousDossierPossible={false}
                />
                {sousOuvert ? (
                  <ListeConversations conversations={convs} niveau={1} {...conversations} />
                ) : null}
              </div>
            );
          })}
        </>
      ) : null}
    </div>
  );
}
