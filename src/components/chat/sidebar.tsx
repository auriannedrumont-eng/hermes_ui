// Sidebar standard, UNE seule colonne ((115), 28/11 — remplace le « rail +
// contenu » jugé minable) : la recherche en haut (toujours), les deux actions
// de création à sa droite (nouvelle conversation, lier un dossier du disque),
// puis l'arbre des dossiers et les conversations — plus de rail d'icônes
// muettes. Une action = une icône (F-62) ; un dossier se replie (chevron) ;
// glisser une conversation sur un dossier la range, glisser une racine sur une
// autre les réordonne. Le gabarit d'une ligne de dossier et d'un groupe vit
// dans la feuille ligne-dossier.tsx : cet orchestrateur ne fait que composer.
"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import {
  DndContext,
  PointerSensor,
  pointerWithin,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  Archive,
  ArchiveRestore,
  Folder,
  FolderDown,
  MessageSquare,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ConfirmDestructiveDialog } from "@/components/shared/confirm-destructive-dialog";
import { SEARCH_DEBOUNCE_MS } from "@/lib/constants";
import { ConversationItem, type ConvItemShared } from "@/components/chat/conversation-item";
import { AttachDiskDialog } from "@/components/chat/attach-disk-dialog";
import { SidebarDemarrage } from "@/components/chat/sidebar-demarrage";
import { HermesLogo } from "@/components/chat/hermes-logo";
import {
  GroupeDossier,
  type CreationSousDossier,
  type EditionDossier,
} from "@/components/chat/ligne-dossier";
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

/** Réordonnancement F-59 : entre racines uniquement. */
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

/** Libellé de section : une seule grammaire (11 px, gris, sans majuscules). */
function EtiquetteSection({ children }: { children: ReactNode }) {
  return (
    <p className="px-2 pb-0.5 pt-3 text-[11px] font-medium text-muted-foreground">{children}</p>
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
}: {
  q: string;
  actifs: Project[];
  conversations: ConversationMeta[];
  messageHits: SearchHit[];
  searching: boolean;
  onOuvrir: (id: string) => void;
}) {
  const qn = foldAccents(q);
  const dossiers = actifs.filter((p) => foldAccents(p.name).includes(qn));
  const convs = conversations.filter((c) => foldAccents(c.title).includes(qn));
  const vide = dossiers.length === 0 && convs.length === 0 && messageHits.length === 0 && !searching;

  return (
    <div className="pb-2">
      {dossiers.length > 0 ? (
        <>
          <EtiquetteSection>Dossiers</EtiquetteSection>
          {dossiers.map((d) => (
            <div key={d.id} className="flex h-8 items-center gap-2 rounded-md px-2 text-[12.5px]">
              <Folder className="h-3.5 w-3.5 shrink-0 text-hermes-text" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">{d.name}</span>
            </div>
          ))}
        </>
      ) : null}
      {convs.length > 0 ? (
        <>
          <EtiquetteSection>Conversations</EtiquetteSection>
          {convs.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onOuvrir(c.id)}
              className="flex h-8 w-full cursor-pointer items-center gap-2 rounded-md px-2 text-left text-[12.5px] hover:bg-sidebar-accent"
            >
              <MessageSquare className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">{c.title}</span>
            </button>
          ))}
        </>
      ) : null}
      {messageHits.length > 0 ? (
        <>
          <EtiquetteSection>Dans les messages</EtiquetteSection>
          {messageHits.map((h) => (
            <button
              key={h.messageId}
              type="button"
              onClick={() => onOuvrir(h.conversationId)}
              className="flex w-full cursor-pointer flex-col gap-0.5 rounded-md px-2 py-1.5 text-left hover:bg-sidebar-accent"
            >
              <span className="truncate text-[12.5px]">{h.conversationTitle}</span>
              <span className="truncate text-[11px] text-muted-foreground">{h.excerpt}</span>
            </button>
          ))}
        </>
      ) : null}
      {vide ? <p className="px-2 py-3 text-[12px] text-muted-foreground">Aucun résultat.</p> : null}
    </div>
  );
}

/** Archives : les dossiers archivés, désarchiver ou supprimer. */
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
  if (archives.length === 0) return null;
  return (
    <>
      <EtiquetteSection>Archives</EtiquetteSection>
      {archives.map((p) => {
        const count = conversationsDe(p.id).length;
        return (
          <div
            key={p.id}
            className="group/a flex h-8 items-center gap-2 rounded-md px-2 hover:bg-sidebar-accent"
          >
            <Archive className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate text-[12.5px] text-muted-foreground">{p.name}</span>
            {count > 0 ? (
              <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">{count}</span>
            ) : null}
            <Button
              variant="ghost"
              size="icon"
              className="size-6 shrink-0 opacity-0 transition-opacity focus-visible:opacity-100 group-hover/a:opacity-100"
              onClick={() => onRestaurer(p.id)}
              aria-label={`Désarchiver le dossier ${p.name}`}
              title="Désarchiver"
            >
              <ArchiveRestore className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-6 shrink-0 opacity-0 transition-opacity focus-visible:opacity-100 group-hover/a:opacity-100"
              onClick={() => onSupprimer(p)}
              aria-label={`Supprimer le dossier archivé ${p.name}`}
              title="Supprimer"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        );
      })}
    </>
  );
}

/** « Sans dossier » : conversations groupées par date, zone de dépôt. */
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
  const drop = useDroppable({ id: "zone:sans-dossier", data: { type: "dropzone", projectId: null } });
  const groupes = new Map<string, ConversationMeta[]>();
  for (const c of nonRangees) {
    const cle = groupLabel(c.updatedAt);
    const liste = groupes.get(cle) ?? [];
    liste.push(c);
    groupes.set(cle, liste);
  }
  return (
    <div
      ref={drop.setNodeRef}
      className={cn("rounded-md", drop.isOver && "bg-hermes/10 ring-1 ring-inset ring-hermes/40")}
    >
      <EtiquetteSection>Sans dossier</EtiquetteSection>
      {nonRangees.length === 0 ? (
        <p className="px-2 pb-1 text-[11px] text-muted-foreground/70">Déposez ici une conversation.</p>
      ) : (
        [...groupes.entries()].map(([label, items]) => (
          <div key={label}>
            <p className="px-3 pb-0.5 pt-1.5 text-[11px] text-muted-foreground">{label}</p>
            <ul className="space-y-px pr-1">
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
        ))
      )}
    </div>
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
  const [creatingSubId, setCreatingSubId] = useState<string | null>(null);
  const [newSubName, setNewSubName] = useState("");
  /** Dossiers repliés — état de session, tout est déplié au départ. */
  const [fermes, setFermes] = useState<Set<string>>(new Set());
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const actifs = useMemo(() => projects.filter((p) => !p.archived), [projects]);
  const archives = useMemo(() => projects.filter((p) => p.archived), [projects]);
  const conversationsDe = (id: string) => conversations.filter((c) => c.projectId === id);

  // Tri des conversations (fork.projects.sort, épinglées d'abord) — le
  // réglage vit dans Paramètres → Interface ; un changement re-trie.
  const [sortMode, setSortMode] = useState(readClientSetting<string>("fork.projects.sort") || "updated");
  useEffect(() => onSettingsChanged(({ key }) => {
    if (key === "fork.projects.sort") setSortMode(readClientSetting<string>("fork.projects.sort") || "updated");
  }), []);

  const tri = (liste: ConversationMeta[]) =>
    liste.slice().sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      if (sortMode === "created") return b.createdAt.localeCompare(a.createdAt);
      if (sortMode === "title") return a.title.localeCompare(b.title, "fr");
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const conversationsDeTri = useMemo(() => (id: string) => tri(conversationsDe(id)), [conversations, sortMode]);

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

  const racines = actifs
    .filter((p) => !p.parentId)
    .sort((a, b) => a.position - b.position);
  const sousDossiersDe = (id: string) =>
    actifs.filter((p) => p.parentId === id).sort((a, b) => a.position - b.position);
  const nonRangees = useMemo(
    () => conversations.filter((c) => !c.projectId).sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.updatedAt.localeCompare(a.updatedAt);
    }),
    [conversations]
  );
  const baseVide = conversations.length === 0 && projects.length === 0;

  const basculer = (id: string) =>
    setFermes((prev) => {
      const suivant = new Set(prev);
      if (suivant.has(id)) suivant.delete(id);
      else suivant.add(id);
      return suivant;
    });
  const estOuvert = (id: string) => !fermes.has(id);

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
  const creerSousDossier = async () => {
    const name = newSubName.trim();
    const parentId = creatingSubId;
    setCreatingSubId(null);
    setNewSubName("");
    if (!name || !parentId) return;
    await onCreateProject(name, parentId);
  };
  const editionDe = (id: string): EditionDossier | null =>
    renamingProjectId === id
      ? {
          valeur: projectRenameValue,
          onChange: setProjectRenameValue,
          onValider: commitRename,
          onAnnuler: () => setRenamingProjectId(null),
        }
      : null;
  const creationDe = (id: string): CreationSousDossier | null =>
    creatingSubId === id
      ? {
          parentId: id,
          nom: newSubName,
          onChange: setNewSubName,
          onValider: () => void creerSousDossier(),
          onAnnuler: () => {
            setCreatingSubId(null);
            setNewSubName("");
          },
        }
      : null;

  const ajoutDossier = async () => {
    const picked = await pickWindowsDirectory();
    if (picked?.name) {
      await onCreateProject(picked.name, null, null);
      return;
    }
    setAttachDiskOpen(true);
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

  const actionsDossier = {
    onNouvelle: (id: string) => onNew(id),
    onSousDossier: (id: string) => {
      setCreatingSubId(id);
      setNewSubName("");
    },
    onRenommer: startRename,
    onArchiver: (id: string) => onSetProjectArchived(id, true),
    onRetirer: (id: string) => void onRetirerProject(id),
    onSupprimer: (p: Project) => setDeleteProjectTarget(p),
  };

  return (
    <DndContext collisionDetection={pointerWithin} sensors={sensors} onDragEnd={handleDragEnd}>
      <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
        {/* en-tête de la sidebar : marque + les deux créations */}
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
                onClick={() => onNew(null)}
                aria-label="Nouvelle conversation"
                title="Nouvelle conversation"
              >
                <Plus className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="size-7 shrink-0 text-muted-foreground hover:text-sidebar-foreground"
                onClick={() => void ajoutDossier()}
                aria-label="Lier un dossier du disque"
                title="Lier un dossier du disque"
              >
                <FolderDown className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>

        {/* recherche, toujours en haut de la liste */}
        <div className="px-3 pb-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              ref={champRecherche}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setQuery("");
              }}
              placeholder="Rechercher…"
              aria-label="Rechercher dans les dossiers, les conversations et les messages"
              className="h-9 w-full rounded-xl border border-transparent bg-sidebar-accent pl-9 pr-8 text-[12.5px] text-sidebar-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-transparent focus-visible:ring-1 focus-visible:ring-ring"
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
                className="absolute right-1.5 top-1/2 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-sidebar hover:text-sidebar-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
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
            />
          ) : (
            <>
              {racines.length > 0 ? (
                <>
                  <EtiquetteSection>Dossiers</EtiquetteSection>
                  {racines.map((r) => (
                    <div key={r.id} className="pb-1">
                    <GroupeDossier
                      projet={r}
                      sousDossiers={sousDossiersDe(r.id)}
                      conversationsDe={conversationsDeTri}
                      niveau={0}
                      estOuvert={estOuvert}
                      onBasculer={basculer}
                      edition={editionDe(r.id)}
                      creation={creationDe(r.id)}
                      actions={actionsDossier}
                      conversations={{
                        activeId,
                        renamingId,
                        renameValue,
                        setRenameValue,
                        setRenamingId,
                        itemProps,
                      }}
                    />
                    </div>
                  ))}
                </>
              ) : null}
              <VueSansDossier
                nonRangees={nonRangees}
                activeId={activeId}
                renamingId={renamingId}
                renameValue={renameValue}
                setRenameValue={setRenameValue}
                setRenamingId={setRenamingId}
                itemProps={itemProps}
              />
              <VueArchives
                archives={archives}
                conversationsDe={conversationsDe}
                onRestaurer={(id) => onSetProjectArchived(id, false)}
                onSupprimer={(p) => setDeleteProjectTarget(p)}
              />
            </>
          )}
        </div>
      </div>

      {/* modale de liaison disque (📁 du haut) */}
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
    </DndContext>
  );
}
