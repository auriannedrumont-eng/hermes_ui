// Sidebar « Rail + contenu » ((113), refonte du 28/11 — layout 2 du labo
// /?labo=1, choisi par l'utilisatrice) : un rail d'icônes à gauche (dossiers
// racine, « Sans dossier », Archives), le contenu du dossier choisi à droite
// (ses sous-dossiers en sections, puis ses conversations). Une seule méta
// par ligne (compteur, seulement si > 0), actions au survol, retrait doux
// ((113)) dans les menus, suppression destructive confirmée ((108)).
// Le drag conserve le rangement (glisser une conversation sur un icône du
// rail) et le réordonnancement des dossiers racine (icône sur icône).
"use client";

import { useEffect, useMemo, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import {
  DndContext,
  PointerSensor,
  pointerWithin,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  Archive,
  ArchiveRestore,
  Check,
  Folder,
  FolderMinus,
  FolderPlus,
  Inbox,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ConfirmDestructiveDialog } from "@/components/shared/confirm-destructive-dialog";
import { SEARCH_DEBOUNCE_MS } from "@/lib/constants";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { HermesLogo } from "@/components/chat/hermes-logo";
import { ConversationItem, type ConvItemShared } from "@/components/chat/conversation-item";
import { AttachDiskDialog } from "@/components/chat/attach-disk-dialog";
import { SidebarDemarrage } from "@/components/chat/sidebar-demarrage";
import { EnTeteDossier, MenuDossier } from "@/components/chat/en-tete-dossier";
import { subtreeIds } from "@/lib/project-tree";
import { onSettingsChanged, readClientSetting } from "@/lib/settings";
import { pickWindowsDirectory } from "@/lib/directory-picker";
import type {
  ConversationMeta,
  GatewayMode,
  Project,
  ProjectsUnlinkResult,
  SearchHit,
} from "@/lib/chat-types";

interface SidebarProps {
  conversations: ConversationMeta[];
  projects: Project[];
  activeId: string | null;
  mode: GatewayMode | null;
  engineProviders: string[] | null;
  connected: boolean;
  onNew: (projectId?: string | null) => void;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, title: string) => void;
  onTogglePin: (id: string) => void;
  onSearchMessages: (query: string) => Promise<SearchHit[]>;
  /** F-59 : `parentId` optionnel — crée un sous-dossier (un seul niveau) ;
   *  `diskPath` optionnel — lie un dossier du disque (validé côté service). */
  onCreateProject: (
    name: string,
    parentId?: string | null,
    diskPath?: string | null
  ) => Promise<Project | null>;
  /** ((112), 28/11) : délie un dossier — le projet quitte la sidebar, ses
   *  conversations repartent « Sans dossier », rien n'est supprimé. */
  onUnlinkProject: (diskPath: string) => Promise<ProjectsUnlinkResult>;
  /** ((113), 28/11) : retire un dossier de la liste (par identifiant). */
  onRetirerProject: (id: string) => Promise<ProjectsUnlinkResult>;
  onRenameProject: (id: string, name: string) => void;
  onDeleteProject: (id: string) => void;
  /** F-60 : archive (ou désarchive) un dossier — propagation au sous-arbre
   *  côté service, liste complète diffusée en retour. */
  onSetProjectArchived: (id: string, archived: boolean) => void;
  onReorderProjects: (ids: string[]) => void;
  onMoveConversation: (id: string, projectId: string | null) => void;
  /** Menu conversation : export Markdown (téléchargé côté client). */
  onExportConversation: (id: string) => void;
  /** Menu conversation : copie l'identifiant de la conversation. */
  onCopyConversationId: (id: string) => void;
}

function groupLabel(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const startOfDay = (x: Date) =>
    new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diffDays = Math.round(
    (startOfDay(now) - startOfDay(d)) / (1000 * 60 * 60 * 24)
  );
  if (diffDays <= 0) return "Aujourd'hui";
  if (diffDays === 1) return "Hier";
  if (diffDays <= 7) return "7 derniers jours";
  if (diffDays <= 30) return "30 derniers jours";
  return "Plus ancien";
}

// Recherche insensible aux ACCENTS (revue 95) : « reunion » doit trouver
// « Réunion » — normalisation NFD + retrait des diacritiques des deux côtés.
const foldAccents = (s: string): string =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Réordonnancement F-59 : entre FRÈRES uniquement — le rail ne déplace que
 *  les dossiers racine (icône sur icône). */
function reorderRacines(
  projets: Project[],
  draggedId: string,
  targetId: string
): string[] | null {
  if (targetId === draggedId) return null;
  const dragged = projets.find((p) => p.id === draggedId);
  const target = projets.find((p) => p.id === targetId);
  if (!dragged || !target) return null;
  if (dragged.parentId || target.parentId) return null;
  const ordonnees = projets
    .filter((p) => !p.parentId)
    .sort((a, b) => a.position - b.position)
    .map((p) => p.id);
  const from = ordonnees.indexOf(draggedId);
  if (from < 0) return null;
  ordonnees.splice(from, 1);
  const to = ordonnees.indexOf(targetId);
  ordonnees.splice(to < 0 ? ordonnees.length : to, 0, draggedId);
  // La liste plate attendue par projects:reorder : racines + leurs enfants.
  const flat: string[] = [];
  for (const id of ordonnees) {
    flat.push(id);
    for (const p of projets
      .filter((x) => x.parentId === id)
      .sort((a, b) => a.position - b.position)) {
      flat.push(p.id);
    }
  }
  return flat;
}

/** Item du rail : dossier racine (glisser pour réordonner, déposer une
 *  conversation dessus pour la ranger), « Sans dossier », Archives, ajouts. */
function RailItem({
  icon,
  label,
  selected,
  point,
  draggableId,
  projectId,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  selected: boolean;
  /** Point orange : le dossier contient au moins une conversation. */
  point: boolean;
  /** Identifiant draggable (projet) — absent pour les pseudo-items. */
  draggableId?: string;
  /** Cible de dépôt d'une conversation (projectId du dossier). */
  projectId: string | null;
  onClick: () => void;
}) {
  const drag = useDraggable({
    id: `proj:${draggableId ?? label}`,
    data: draggableId ? { type: "project", id: draggableId } : { type: "rail" },
    disabled: !draggableId,
  });
  const drop = useDroppable({
    id: `zone:${projectId ?? label}`,
    data: { type: "dropzone", projectId },
  });

  return (
    <div
      ref={drop.setNodeRef}
      className={cn("relative rounded-lg", drop.isOver && "bg-hermes/5 ring-1 ring-inset ring-hermes/50")}
    >
      <button
        type="button"
        ref={drag.setNodeRef}
        style={
          drag.transform
            ? { transform: `translate3d(${drag.transform.x}px, ${drag.transform.y}px, 0)` }
            : undefined
        }
        {...(draggableId ? { ...drag.attributes, ...drag.listeners } : {})}
        onClick={onClick}
        title={label}
        aria-label={label}
        aria-current={selected ? "page" : undefined}
        className={cn(
          "relative flex h-9 w-9 items-center justify-center rounded-lg transition-colors",
          draggableId ? "cursor-grab active:cursor-grabbing" : "cursor-pointer",
          drag.isDragging && "opacity-40",
          selected
            ? "bg-hermes text-hermes-foreground"
            : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
        )}
      >
        {icon}
        {point ? (
          <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-hermes" aria-hidden="true" />
        ) : null}
      </button>
    </div>
  );
}

function Rail({
  conversations,
  projects,
  selected,
  racineActive,
  cibleNom,
  onSelect,
  onNouvelleConv,
  onAddFolder,
}: {
  conversations: ConversationMeta[];
  projects: Project[];
  selected: string;
  /** Racine à mettre en évidence : un sous-dossier éclaire son dossier
   *  parent, sinon le rail n'aurait aucune tuile active. */
  racineActive: string;
  /** Nom de la vue affichée — les infobulles de création le nomment. */
  cibleNom: string;
  onSelect: (cible: string) => void;
  onNouvelleConv: () => void;
  onAddFolder: () => void;
}) {
  const actifs = projects.filter((p) => !p.archived);
  const racines = actifs.filter((p) => !p.parentId).sort((a, b) => a.position - b.position);
  const archives = projects.filter((p) => p.archived);
  const dansDossier = (id: string) => conversations.filter((c) => c.projectId === id).length;

  return (
    <div className="flex h-full w-14 shrink-0 flex-col items-center gap-1 border-r border-sidebar-border py-2">
      <span
        className="mb-1 flex h-8 w-8 items-center justify-center rounded-lg bg-hermes text-hermes-foreground"
        title="Hermes Web"
      >
        <HermesLogo className="h-5 w-5" />
      </span>
      <div className="flex min-h-0 flex-1 flex-col items-center gap-1 overflow-y-auto">
        {racines.map((r) => (
          <RailItem
            key={r.id}
            icon={<Folder className="h-4 w-4" />}
            label={r.name}
            selected={racineActive === r.id}
            point={dansDossier(r.id) > 0}
            draggableId={r.id}
            projectId={r.id}
            onClick={() => onSelect(r.id)}
          />
        ))}
        <RailItem
          icon={<Inbox className="h-4 w-4" />}
          label="Sans dossier"
          selected={selected === "inbox"}
          point={conversations.some((c) => !c.projectId)}
          projectId={null}
          onClick={() => onSelect("inbox")}
        />
        {archives.length > 0 ? (
          <RailItem
            icon={<Archive className="h-4 w-4" />}
            label="Archives"
            selected={selected === "archives"}
            point={false}
            projectId={null}
            onClick={() => onSelect("archives")}
          />
        ) : null}
      </div>
      {/* Zone de création, séparée de la navigation : lier un dossier du
          disque, puis la SEULE action primaire (nouvelle conversation). */}
      <div className="mt-1 flex w-full flex-col items-center gap-1 border-t border-sidebar-border pt-2">
        <RailItem
          icon={<FolderPlus className="h-4 w-4" />}
          label="Lier un dossier du disque"
          selected={false}
          point={false}
          projectId={null}
          onClick={onAddFolder}
        />
        <button
          type="button"
          onClick={onNouvelleConv}
          aria-label="Nouvelle conversation"
          title={`Nouvelle conversation dans ${cibleNom}`}
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-hermes text-hermes-foreground transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

/** Vue recherche : dossiers par nom, conversations par titre, messages. */
function VueRecherche({
  q,
  actifs,
  conversations,
  messageHits,
  searching,
  onOuvrir,
  onChoisirDossier,
}: {
  q: string;
  actifs: Project[];
  conversations: ConversationMeta[];
  messageHits: SearchHit[];
  searching: boolean;
  onOuvrir: (id: string) => void;
  onChoisirDossier: (id: string) => void;
}) {
  const qn = foldAccents(q);
  const dossiers = actifs.filter((p) => foldAccents(p.name).includes(qn));
  const convs = conversations.filter((c) => foldAccents(c.title).includes(qn));
  const vide = dossiers.length === 0 && convs.length === 0 && messageHits.length === 0 && !searching;

  return (
    <>
      {dossiers.length > 0 ? (
        <>
          <p className="px-3 pt-2 pb-1 text-[11px] text-muted-foreground">Dossiers</p>
          {dossiers.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => onChoisirDossier(d.id)}
              className="flex h-7 w-full items-center gap-2 px-3 text-left hover:bg-sidebar-accent"
            >
              <Folder className="h-3.5 w-3.5 shrink-0 text-hermes-text" />
              <span className="min-w-0 flex-1 truncate text-[12.5px]">{d.name}</span>
            </button>
          ))}
        </>
      ) : null}
      {convs.length > 0 ? (
        <>
          <p className="px-3 pt-2 pb-1 text-[11px] text-muted-foreground">Conversations</p>
          {convs.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onOuvrir(c.id)}
              className="flex h-7 w-full items-center gap-2 px-3 text-left hover:bg-sidebar-accent"
            >
              <MessageSquare className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate text-[12.5px]">{c.title}</span>
            </button>
          ))}
        </>
      ) : null}
      {messageHits.length > 0 ? (
        <>
          <p className="px-3 pt-2 pb-1 text-[11px] text-muted-foreground">Dans les messages</p>
          {messageHits.map((h) => (
            <button
              key={h.messageId}
              type="button"
              onClick={() => onOuvrir(h.conversationId)}
              className="flex w-full flex-col gap-0.5 px-3 py-1.5 text-left hover:bg-sidebar-accent"
            >
              <span className="truncate text-[12.5px]">{h.conversationTitle}</span>
              <span className="truncate text-[11px] text-muted-foreground">{h.excerpt}</span>
            </button>
          ))}
        </>
      ) : null}
      {vide ? <p className="px-3 py-3 text-[12px] text-muted-foreground">Aucun résultat.</p> : null}
    </>
  );
}

/** Vue archives : les dossiers archivés, désarchiver ou supprimer. */
function VueArchives({
  archives,
  conversationsDe,
  onRestaurer,
  onSupprimer,
}: {
  archives: Project[];
  conversationsDe: (id: string) => ConversationMeta[];
  onRestaurer: (id: string) => void;
  onSupprimer: (p: Project) => void;
}) {
  if (archives.length === 0) {
    return <p className="px-3 py-3 text-[12px] text-muted-foreground">Vide.</p>;
  }
  return (
    <>
      {archives.map((p) => {
        const count = conversationsDe(p.id).length;
        return (
          <div key={p.id} className="group/arch flex h-7 items-center gap-2 px-3 hover:bg-sidebar-accent">
            <Archive className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate text-[12.5px] text-muted-foreground">{p.name}</span>
            {count > 0 ? (
              <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">{count}</span>
            ) : null}
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 shrink-0 opacity-0 transition-opacity group-hover/arch:opacity-100"
              onClick={() => onRestaurer(p.id)}
              aria-label={`Désarchiver le dossier ${p.name}`}
            >
              <ArchiveRestore className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 shrink-0 opacity-0 transition-opacity group-hover/arch:opacity-100"
              onClick={() => onSupprimer(p)}
              aria-label={`Supprimer le dossier archivé ${p.name}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        );
      })}
    </>
  );
}

/** Vue dossier : ses sous-dossiers en sections, puis ses conversations. */
function VueDossier({
  projet,
  sousDossiers,
  conversationsDeTri,
  activeId,
  creatingSub,
  newSubName,
  onNewSubName,
  onCreerSousDossier,
  onAnnulerSub,
  onNew,
  renamingProjectId,
  projectRenameValue,
  onProjectRenameValue,
  onCommitRename,
  onAnnulerRename,
  onStartRename,
  renamingId,
  renameValue,
  setRenameValue,
  setRenamingId,
  onRetirer,
  onArchiver,
  onSupprimer,
  itemProps,
}: {
  projet: Project;
  sousDossiers: Project[];
  conversationsDeTri: (id: string) => ConversationMeta[];
  activeId: string | null;
  creatingSub: boolean;
  newSubName: string;
  onNewSubName: (v: string) => void;
  onCreerSousDossier: () => void;
  onAnnulerSub: () => void;
  onNew: (projectId: string) => void;
  renamingProjectId: string | null;
  projectRenameValue: string;
  onProjectRenameValue: (v: string) => void;
  onCommitRename: () => void;
  onAnnulerRename: () => void;
  onStartRename: (id: string) => void;
  /** Renommage inline des CONVERSATIONS (pass-through ConversationItem). */
  renamingId: string | null;
  renameValue: string;
  setRenameValue: Dispatch<SetStateAction<string>>;
  setRenamingId: (id: string | null) => void;
  onRetirer: (id: string) => void;
  onArchiver: (id: string) => void;
  onSupprimer: (p: Project) => void;
  itemProps: ConvItemShared;
}) {
  const directes = conversationsDeTri(projet.id);
  return (
    <>
      {creatingSub ? (
        <div className="mx-2 my-1 flex items-center gap-1 rounded-lg bg-sidebar-accent px-1.5 py-1">
          <FolderPlus className="h-3.5 w-3.5 shrink-0 text-hermes-text" />
          <Input
            autoFocus
            value={newSubName}
            onChange={(e) => onNewSubName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") onCreerSousDossier();
              else if (e.key === "Escape") onAnnulerSub();
            }}
            maxLength={80}
            placeholder="Nom du nouveau dossier"
            className="h-7 border-none bg-transparent text-[12.5px] focus-visible:ring-0"
            aria-label="Nom du nouveau sous-dossier"
          />
          <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={onCreerSousDossier} aria-label="Créer le dossier">
            <Check className="h-3 w-3" />
          </Button>
          <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={onAnnulerSub} aria-label="Annuler">
            <X className="h-3 w-3" />
          </Button>
        </div>
      ) : null}
      {sousDossiers.map((s) => {
        const convs = conversationsDeTri(s.id);
        const renommage = renamingProjectId === s.id;
        return (
          <div key={s.id} className="mb-1">
            <div className="group/sub flex h-7 items-center gap-2 pl-3 pr-2 hover:bg-sidebar-accent">
              <Folder className="h-3.5 w-3.5 shrink-0 text-hermes-text" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium">{s.name}</span>
              {convs.length > 0 ? (
                <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">{convs.length}</span>
              ) : null}
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6 shrink-0 opacity-0 transition-opacity group-hover/sub:opacity-100"
                onClick={() => onNew(s.id)}
                aria-label={`Nouvelle conversation dans ${s.name}`}
              >
                <Plus className="h-3.5 w-3.5" />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 shrink-0 opacity-0 transition-opacity group-hover/sub:opacity-100 data-[state=open]:opacity-100"
                    aria-label={`Options pour ${s.name}`}
                  >
                    <MoreHorizontal className="h-3.5 w-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                  <DropdownMenuItem onClick={() => onStartRename(s.id)}>
                    <Pencil className="h-3.5 w-3.5" />
                    Renommer
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => onRetirer(s.id)}>
                    <FolderMinus className="h-3.5 w-3.5" />
                    Retirer de la liste
                  </DropdownMenuItem>
                  <DropdownMenuItem variant="destructive" onClick={() => onSupprimer(s)}>
                    <Trash2 className="h-3.5 w-3.5" />
                    Supprimer le dossier
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            {renommage ? (
              <div className="mx-2 my-1 flex items-center gap-1 rounded-lg bg-sidebar-accent px-1.5 py-1">
                <Input
                  autoFocus
                  value={projectRenameValue}
                  onChange={(e) => onProjectRenameValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") onCommitRename();
                    else if (e.key === "Escape") onAnnulerRename();
                  }}
                  className="h-7 border-none bg-transparent text-[12.5px] focus-visible:ring-0"
                  aria-label="Nouveau nom du dossier"
                />
                <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={onCommitRename} aria-label="Valider le nom du dossier">
                  <Check className="h-3 w-3" />
                </Button>
                <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={onAnnulerRename} aria-label="Annuler">
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ) : null}
            {convs.length > 0 ? (
              <ul className="space-y-0.5 pl-6 pr-1">
                {convs.map((c) => (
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
            ) : null}
          </div>
        );
      })}
      {directes.length > 0 ? (
        <ul className="space-y-0.5 px-1 pt-1">
          {directes.map((c) => (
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
      ) : null}
      {sousDossiers.length === 0 && directes.length === 0 && !creatingSub ? (
        <p className="px-3 py-3 text-[12px] text-muted-foreground">Vide.</p>
      ) : null}
    </>
  );
}

/** Vue « Sans dossier » : conversations groupées par date. */
function VueSansDossier({
  nonRangees,
  activeId,
  renamingId,
  renameValue,
  setRenameValue,
  setRenamingId,
  itemProps,
}: {
  nonRangees: ConversationMeta[];
  activeId: string | null;
  renamingId: string | null;
  renameValue: string;
  setRenameValue: Dispatch<SetStateAction<string>>;
  setRenamingId: (id: string | null) => void;
  itemProps: ConvItemShared;
}) {
  if (nonRangees.length === 0) {
    return <p className="px-3 py-3 text-[12px] text-muted-foreground">Vide.</p>;
  }
  const groupes = new Map<string, ConversationMeta[]>();
  for (const c of nonRangees) {
    const cle = groupLabel(c.updatedAt);
    const liste = groupes.get(cle) ?? [];
    liste.push(c);
    groupes.set(cle, liste);
  }
  return (
    <>
      {[...groupes.entries()].map(([label, items]) => (
        <div key={label} className="mb-1">
          <p className="px-3 pt-2 pb-1 text-[11px] text-muted-foreground">{label}</p>
          <ul className="space-y-0.5">
            {items.map((c) => (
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
        </div>
      ))}
    </>
  );
}

export function Sidebar({
  conversations,
  projects,
  activeId,
  onNew,
  onOpen,
  onDelete,
  onRename,
  onTogglePin,
  onSearchMessages,
  onCreateProject,
  onUnlinkProject,
  onRetirerProject,
  onRenameProject,
  onDeleteProject,
  onSetProjectArchived,
  onReorderProjects,
  onMoveConversation,
  onExportConversation,
  onCopyConversationId,
}: SidebarProps) {
  const [query, setQuery] = useState("");
  const champRecherche = useRef<HTMLInputElement>(null);
  const [messageHits, setMessageHits] = useState<SearchHit[]>([]);
  const [searching, setSearching] = useState(false);
  const [deleteConvTarget, setDeleteConvTarget] = useState<ConversationMeta | null>(null);
  const [deleteProjectTarget, setDeleteProjectTarget] = useState<Project | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [renamingProjectId, setRenamingProjectId] = useState<string | null>(null);
  const [projectRenameValue, setProjectRenameValue] = useState("");
  const [attachDiskOpen, setAttachDiskOpen] = useState(false);
  const [creatingSub, setCreatingSub] = useState(false);
  const [newSubName, setNewSubName] = useState("");
  const [rev, setRev] = useState(0);
  // Le dossier affiché : id de projet, « inbox » ou « archives ». Suit la
  // conversation active (une ouverture ailleurs déplace la vue).
  const [cible, setCible] = useState<string>("inbox");
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const actifs = useMemo(() => projects.filter((p) => !p.archived), [projects]);
  const archives = useMemo(() => projects.filter((p) => p.archived), [projects]);
  const conversationsDe = (id: string) => conversations.filter((c) => c.projectId === id);
  const sousDossiersDe = (id: string) =>
    actifs.filter((p) => p.parentId === id).sort((a, b) => a.position - b.position);

  // Tri des conversations (fork.projects.sort, épinglées d'abord) — le
  // réglage vit dans Paramètres → Interface ; un changement re-trie.
  const [sortMode, setSortMode] = useState(readClientSetting<string>("fork.projects.sort") || "updated");
  useEffect(() => onSettingsChanged(({ key }) => {
    if (key === "fork.projects.sort") setSortMode(readClientSetting<string>("fork.projects.sort") || "updated");
  }), []);

  const conversationsDeTri = useMemo(() => {
    return (id: string) => {
      const epinglee = (c: ConversationMeta) => (c.pinned ? -1 : 0);
      return conversationsDe(id)
        .slice()
        .sort((a, b) => {
          if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
          if (epinglee(a) !== epinglee(b)) return epinglee(a) - epinglee(b);
          if (sortMode === "created") return b.createdAt.localeCompare(a.createdAt);
          if (sortMode === "title") return a.title.localeCompare(b.title, "fr");
          return b.updatedAt.localeCompare(a.updatedAt);
        });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversations, sortMode, rev]);

  // Suit la conversation active : la vue montre son dossier.
  useEffect(() => {
    if (!activeId) return;
    const c = conversations.find((x) => x.id === activeId);
    if (c) setCible(c.projectId ?? "inbox");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);

  // Cible invalide (dossier supprimé/archivé) → « Sans dossier ».
  useEffect(() => {
    if (cible !== "inbox" && cible !== "archives" && !actifs.some((p) => p.id === cible)) {
      setCible("inbox");
    }
  }, [actifs, cible]);

  const q = query.trim();
  const enRecherche = q.length >= 2;
  useEffect(() => {
    let cancelled = false;
    if (!enRecherche) {
      setMessageHits([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    const t = setTimeout(async () => {
      try {
        const hits = await onSearchMessages(q);
        if (!cancelled) setMessageHits(hits);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, SEARCH_DEBOUNCE_MS);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [q, enRecherche, onSearchMessages]);

  const itemProps: ConvItemShared = {
    onOpen,
    onRename,
    onTogglePin,
    onDelete: (id: string) => {
      const c = conversations.find((x) => x.id === id);
      if (c) setDeleteConvTarget(c);
    },
    onMove: onMoveConversation,
    onExportMarkdown: onExportConversation,
    onCopyId: onCopyConversationId,
    projects,
  };

  const projetCible = actifs.find((p) => p.id === cible) ?? null;
  // Le rail ne contient que les racines : une conversation rangée dans un
  // sous-dossier doit au moins éclairer son parent (sinon, rien d'actif).
  const racineActive = projetCible ? (projetCible.parentId ?? projetCible.id) : cible;
  const sousDossiers = projetCible ? sousDossiersDe(projetCible.id) : [];
  const baseVide = conversations.length === 0 && projects.length === 0;

  const startRename = (id: string) => {
    const p = projects.find((x) => x.id === id);
    setRenamingProjectId(id);
    setProjectRenameValue(p?.name ?? "");
  };
  const commitRename = () => {
    const id = renamingProjectId;
    const name = projectRenameValue.trim();
    setRenamingProjectId(null);
    if (id && name) onRenameProject(id, name);
  };
  const nouvelleConversation = () => {
    onNew(projetCible ? projetCible.id : null);
  };
  const choisir = (c: string) => setCible(c);
  const ajoutDossier = async () => {
    const picked = await pickWindowsDirectory();
    if (picked?.name) {
      await onCreateProject(picked.name, null, null);
      return;
    }
    setAttachDiskOpen(true);
  };
  const creerSousDossier = async () => {
    const name = newSubName.trim();
    setCreatingSub(false);
    setNewSubName("");
    if (!name || !projetCible) return;
    await onCreateProject(name, projetCible.id);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    const a = active.data.current as { type?: string; id?: string } | undefined;
    const o = over.data.current as { type?: string; projectId?: string | null } | undefined;
    if (!a?.type || o?.type !== "dropzone") return;
    if (a.type === "conversation" && a.id) {
      const cibleDossier = o.projectId ?? null;
      const conv = conversations.find((c) => c.id === a.id);
      if ((conv?.projectId ?? null) !== cibleDossier) onMoveConversation(a.id, cibleDossier);
    } else if (a.type === "project" && a.id && o.projectId) {
      const plat = reorderRacines(projects, a.id, o.projectId);
      if (plat) onReorderProjects(plat);
    }
  };

  const nonRangees = useMemo(
    () => conversations.filter((c) => !c.projectId).sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.updatedAt.localeCompare(a.updatedAt);
    }),
    [conversations]
  );

  // L'en-tête nomme ce que la liste montre (et son poids) : le dossier et son
  // sous-arbre, « Sans dossier », les archives. La recherche est globale, donc
  // son titre est « Recherche » — jamais le nom du dossier affiché avant.
  const enTete = (() => {
    if (cible === "archives") {
      // Même unité partout : des conversations, jamais des dossiers.
      const ids = new Set(archives.map((p) => p.id));
      return {
        icone: <Archive className="h-4 w-4 shrink-0 text-muted-foreground" />,
        nom: "Archives",
        nombre: conversations.filter((c) => c.projectId && ids.has(c.projectId)).length,
      };
    }
    if (projetCible) {
      const ids = new Set([projetCible.id, ...sousDossiers.map((s) => s.id)]);
      return {
        icone: <Folder className="h-4 w-4 shrink-0 text-hermes-text" />,
        nom: projetCible.name,
        nombre: conversations.filter((c) => c.projectId && ids.has(c.projectId)).length,
      };
    }
    return {
      icone: <Inbox className="h-4 w-4 shrink-0 text-muted-foreground" />,
      nom: "Sans dossier",
      nombre: nonRangees.length,
    };
  })();

  return (
    <DndContext
      collisionDetection={pointerWithin}
      sensors={sensors}
      onDragEnd={handleDragEnd}
    >
    <div className="flex h-full w-full bg-sidebar text-sidebar-foreground">
      {/* rail : dossiers racine, « Sans dossier », Archives, ajouts */}
      <Rail
        conversations={conversations}
        projects={projects}
        selected={cible}
        racineActive={racineActive}
        cibleNom={enTete.nom}
        onSelect={choisir}
        onNouvelleConv={nouvelleConversation}
        onAddFolder={() => void ajoutDossier()}
      />

      {/* contenu : la RECHERCHE est la première ligne, dans toutes les vues */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-10 shrink-0 items-center border-b border-sidebar-border px-2">
          <div className="flex h-7 w-full items-center gap-2 rounded-lg border border-border px-2 text-muted-foreground transition-colors focus-within:border-hermes/40 focus-within:text-sidebar-foreground">
            <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <input
              ref={champRecherche}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setQuery("");
              }}
              placeholder="Rechercher…"
              aria-label="Rechercher dans les dossiers, les conversations et les messages"
              className="h-full min-w-0 flex-1 bg-transparent text-[12.5px] text-sidebar-foreground outline-none placeholder:text-muted-foreground"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  champRecherche.current?.focus();
                }}
                aria-label="Effacer la recherche"
                title="Effacer"
                className="flex size-5 shrink-0 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            ) : null}
          </div>
        </div>

        {/* le titre nomme la liste : dossier, archives, ou « Recherche » */}
        <EnTeteDossier
          icone={
            enRecherche ? (
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            ) : (
              enTete.icone
            )
          }
          titre={enRecherche ? "Recherche" : enTete.nom}
          nombre={enRecherche ? 0 : enTete.nombre}
          edition={
            projetCible && renamingProjectId === projetCible.id
              ? {
                  valeur: projectRenameValue,
                  onChange: setProjectRenameValue,
                  onValider: commitRename,
                  onAnnuler: () => setRenamingProjectId(null),
                }
              : null
          }
          menu={
            projetCible && !enRecherche && renamingProjectId !== projetCible.id ? (
              <MenuDossier
                nom={projetCible.name}
                onNouveauSousDossier={() => setCreatingSub(true)}
                onRenommer={() => startRename(projetCible.id)}
                onArchiver={() => onSetProjectArchived(projetCible.id, true)}
                onRetirer={() => onRetirerProject(projetCible.id)}
                onSupprimer={() => setDeleteProjectTarget(projetCible)}
              />
            ) : null
          }
        />

        <div className="min-h-0 flex-1 overflow-y-auto pb-2">
          {baseVide ? (
            <SidebarDemarrage
              projects={actifs}
              onNew={onNew}
              onCreateProject={onCreateProject}
              onUnlinkProjects={onUnlinkProject}
            />
          ) : enRecherche ? (
            <VueRecherche
              q={q}
              actifs={actifs}
              conversations={conversations}
              messageHits={messageHits}
              searching={searching}
              onOuvrir={onOpen}
              onChoisirDossier={(id) => {
                setCible(id);
                setQuery("");
              }}
            />
          ) : cible === "archives" ? (
            <VueArchives
              archives={archives}
              conversationsDe={conversationsDe}
              onRestaurer={(id) => onSetProjectArchived(id, false)}
              onSupprimer={(p) => setDeleteProjectTarget(p)}
            />
          ) : projetCible ? (
            <VueDossier
              projet={projetCible}
              sousDossiers={sousDossiers}
              conversationsDeTri={conversationsDeTri}
              activeId={activeId}
              creatingSub={creatingSub}
              newSubName={newSubName}
              onNewSubName={setNewSubName}
              onCreerSousDossier={() => void creerSousDossier()}
              onAnnulerSub={() => {
                setCreatingSub(false);
                setNewSubName("");
              }}
              onNew={(id) => onNew(id)}
              renamingProjectId={renamingProjectId}
              projectRenameValue={projectRenameValue}
              onProjectRenameValue={setProjectRenameValue}
              onCommitRename={commitRename}
              onAnnulerRename={() => setRenamingProjectId(null)}
              onStartRename={startRename}
              renamingId={renamingId}
              renameValue={renameValue}
              setRenameValue={setRenameValue}
              setRenamingId={setRenamingId}
              onRetirer={onRetirerProject}
              onArchiver={(id) => onSetProjectArchived(id, true)}
              onSupprimer={(p) => setDeleteProjectTarget(p)}
              itemProps={itemProps}
            />
          ) : (
            <VueSansDossier
              nonRangees={nonRangees}
              activeId={activeId}
              renamingId={renamingId}
              renameValue={renameValue}
              setRenameValue={setRenameValue}
              setRenamingId={setRenamingId}
              itemProps={itemProps}
            />
          )}
        </div>
      </div>

      {/* modale de liaison disque (📁+ du rail) */}
      <AttachDiskDialog
        open={attachDiskOpen}
        onOpenChange={setAttachDiskOpen}
        projects={projects}
        onAttach={(name, diskPath, parentId) => onCreateProject(name, parentId, diskPath)}
        onDelier={onUnlinkProject}
      />

      {/* gardes de destruction (C5.1) */}
      <ConfirmDestructiveDialog
        open={!!deleteConvTarget}
        onOpenChange={(v) => {
          if (!v) setDeleteConvTarget(null);
        }}
        title={deleteConvTarget ? `Supprimer « ${deleteConvTarget.title} » ?` : ""}
        description="La conversation, son historique et le journal de versions de ses fichiers seront supprimés définitivement."
        confirmLabel="Supprimer la conversation"
        onConfirm={() => {
          if (deleteConvTarget) onDelete(deleteConvTarget.id);
          setDeleteConvTarget(null);
        }}
      />
      <ConfirmDestructiveDialog
        open={!!deleteProjectTarget}
        onOpenChange={(v) => {
          if (!v) setDeleteProjectTarget(null);
        }}
        title={deleteProjectTarget ? `Supprimer le dossier « ${deleteProjectTarget.name} » ?` : ""}
        description={
          deleteProjectTarget
            ? (() => {
                const ids = subtreeIds(deleteProjectTarget.id, projects);
                const count = conversations.filter((c) => c.projectId && ids.has(c.projectId)).length;
                const subs = projects.filter((p) => ids.has(p.id) && p.id !== deleteProjectTarget!.id).length;
                const convTxt =
                  count > 0
                    ? `Ses ${count} conversation${count > 1 ? "s" : ""} (dossier et sous-dossiers) seront supprimées : côté interface ET côté mémoire du moteur Hermes. `
                    : "Aucune conversation dans ce dossier et ses sous-dossiers. ";
                const subTxt =
                  subs > 0
                    ? `${subs} sous-dossier${subs > 1 ? "s" : ""} ser${subs > 1 ? "ont" : "a"} supprimé${subs > 1 ? "s" : ""} avec lui.`
                    : "";
                return `${convTxt}${subTxt}`;
              })()
            : undefined
        }
        confirmLabel="Supprimer le dossier"
        onConfirm={() => {
          if (deleteProjectTarget) onDeleteProject(deleteProjectTarget.id);
          setDeleteProjectTarget(null);
        }}
      />
    </div>
    </DndContext>
  );
}
