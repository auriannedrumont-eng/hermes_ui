// LABO SIDEBAR — maquettes VIVANTES dans la coquille réelle de l'app
// (loi : jamais d'imitation hors de l'app servie). Cinq layouts sur les
// DONNÉES RÉELLES du chat (socket + useHermesChat). Éphémère : la variante
// choisie sera implémentée dans la vraie sidebar, ce laboratoire sera
// retiré. Interactions réduites à l'essentiel du design (ouvrir, choisir) ;
// drag, menus et recherche complète ne sont câblés qu'après choix.
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Archive,
  ChevronLeft,
  Folder,
  HardDrive,
  MessageSquare,
  Plus,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useHermesChat } from "@/hooks/use-hermes-chat";
import type { ConversationMeta, Project } from "@/lib/chat-types";

const VARIANTES = [
  { id: "tout", nom: "Tout visible" },
  { id: "rail", nom: "Rail + contenu" },
  { id: "onglets", nom: "Onglets" },
  { id: "explorateur", nom: "Explorateur" },
  { id: "recents", nom: "Récent d'abord" },
] as const;

type VarianteId = (typeof VARIANTES)[number]["id"];

const jour = (iso: string): string => {
  const d = new Date(iso);
  const auj = new Date();
  const memeJour = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const hier = new Date(auj);
  hier.setDate(auj.getDate() - 1);
  if (memeJour(d, auj)) return "Aujourd'hui";
  if (memeJour(d, hier)) return "Hier";
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
};

export default function SidebarLabPage() {
  const chat = useHermesChat();
  const [variante, setVariante] = useState<VarianteId>("tout");

  const actifs = useMemo(
    () => chat.projects.filter((p) => !p.archived).sort((a, b) => a.position - b.position),
    [chat.projects]
  );
  const racines = actifs.filter((p) => !p.parentId);
  const sansDossier = chat.conversations.filter((c) => !c.projectId);
  const conversationsDe = (id: string) =>
    chat.conversations.filter((c) => c.projectId === id);
  const sousDossiersDe = (id: string) => actifs.filter((p) => p.parentId === id);

  return (
    <div className="flex h-dvh flex-col items-center gap-4 bg-background py-6">
      <header className="flex items-center gap-3">
        <Link
          href="/"
          className="rounded-md px-2 py-1 text-[12px] text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
        >
          ← Retour à l&apos;app
        </Link>
        <div className="flex items-center gap-1 rounded-lg border border-border bg-sidebar p-1">
          {VARIANTES.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setVariante(v.id)}
              className={cn(
                "rounded-md px-3 py-1 text-[12px] transition-colors",
                variante === v.id
                  ? "bg-hermes text-hermes-foreground"
                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
              )}
            >
              {v.nom}
            </button>
          ))}
        </div>
        <span className="text-[11px] text-muted-foreground">
          données réelles · maquette éphémère
        </span>
      </header>

      <div className="flex h-[640px] w-[300px] flex-col overflow-hidden rounded-xl border border-sidebar-border bg-sidebar text-sidebar-foreground">
        {variante === "tout" ? (
          <VarianteTout
            racines={racines}
            actifs={actifs}
            sansDossier={sansDossier}
            conversationsDe={conversationsDe}
            sousDossiersDe={sousDossiersDe}
            onOuvrir={chat.openConversation}
          />
        ) : variante === "rail" ? (
          <VarianteRail
            racines={racines}
            conversationsDe={conversationsDe}
            sousDossiersDe={sousDossiersDe}
            onOuvrir={chat.openConversation}
          />
        ) : variante === "onglets" ? (
          <VarianteOnglets
            racines={racines}
            archives={chat.projects.filter((p) => p.archived)}
            sansDossier={sansDossier}
            conversationsDe={conversationsDe}
            onOuvrir={chat.openConversation}
          />
        ) : variante === "explorateur" ? (
          <VarianteExplorateur
            racines={racines}
            conversationsDe={conversationsDe}
            sousDossiersDe={sousDossiersDe}
            onOuvrir={chat.openConversation}
          />
        ) : (
          <VarianteRecents
            racines={racines}
            conversations={chat.conversations}
            conversationsDe={conversationsDe}
            onOuvrir={chat.openConversation}
          />
        )}
      </div>
    </div>
  );
}

/* ── V1 « Tout visible » : aucun repli, l'arbre entier déroulé ────────── */

function VarianteTout({
  racines,
  actifs,
  sansDossier,
  conversationsDe,
  sousDossiersDe,
  onOuvrir,
}: {
  racines: Project[];
  actifs: Project[];
  sansDossier: ConversationMeta[];
  conversationsDe: (id: string) => ConversationMeta[];
  sousDossiersDe: (id: string) => Project[];
  onOuvrir: (id: string) => void;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="px-2 py-2">
        <div className="flex h-7 items-center gap-2 rounded-lg border border-border px-2 text-muted-foreground">
          <Search className="h-3.5 w-3.5" />
          <span className="text-[12px]">Rechercher…</span>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto pb-2">
        <Section titre="Mes dossiers" />
        {racines.map((r) => (
          <div key={r.id}>
            <LigneDossier nom={r.name} niveau={0} nombre={conversationsDe(r.id).length} />
            {sousDossiersDe(r.id).map((s) => (
              <div key={s.id}>
                <LigneDossier nom={s.name} niveau={1} nombre={conversationsDe(s.id).length} />
                {conversationsDe(s.id).map((c) => (
                  <LigneConversation key={c.id} titre={c.title} niveau={2} onOuvrir={() => onOuvrir(c.id)} />
                ))}
              </div>
            ))}
            {conversationsDe(r.id).map((c) => (
              <LigneConversation key={c.id} titre={c.title} niveau={1} onOuvrir={() => onOuvrir(c.id)} />
            ))}
          </div>
        ))}
        <Section titre="Sans dossier" />
        {sansDossier.map((c) => (
          <LigneConversation key={c.id} titre={c.title} niveau={0} onOuvrir={() => onOuvrir(c.id)} />
        ))}
        {actifs.some((p) => p.archived) ? <Section titre="Archives" /> : null}
      </div>
    </div>
  );
}

/* ── V2 « Rail + contenu » : icônes à gauche, conversations à droite ──── */

function VarianteRail({
  racines,
  conversationsDe,
  sousDossiersDe,
  onOuvrir,
}: {
  racines: Project[];
  conversationsDe: (id: string) => ConversationMeta[];
  sousDossiersDe: (id: string) => Project[];
  onOuvrir: (id: string) => void;
}) {
  const [choisi, setChoisi] = useState<string | null>(racines[0]?.id ?? null);
  const choisi_ = racines.find((r) => r.id === choisi) ?? null;
  const convs = choisi ? conversationsDe(choisi) : [];
  const sous = choisi ? sousDossiersDe(choisi) : [];
  const enfantsConvs = sous.flatMap((s) => conversationsDe(s.id));

  return (
    <div className="flex min-h-0 flex-1">
      <div className="flex w-12 flex-col items-center gap-1 border-r border-sidebar-border py-2">
        {racines.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => setChoisi(r.id)}
            title={r.name}
            className={cn(
              "relative flex h-9 w-9 items-center justify-center rounded-lg transition-colors",
              choisi === r.id
                ? "bg-hermes text-hermes-foreground"
                : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
            )}
          >
            <Folder className="h-4 w-4" />
            {conversationsDe(r.id).length + sousDossiersDe(r.id).reduce((n, s) => n + conversationsDe(s.id).length, 0) > 0 ? (
              <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-hermes" />
            ) : null}
          </button>
        ))}
        <button
          type="button"
          className="mt-auto flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
          title="Nouvelle conversation"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex h-9 items-center gap-2 border-b border-sidebar-border px-3">
          <Folder className="h-3.5 w-3.5 text-hermes-text" />
          <span className="truncate text-[12.5px] font-medium">
            {choisi_ ? choisi_.name : "Tout"}
          </span>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto py-1">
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
          {enfantsConvs.length > 0 ? (
            <>
              <p className="px-3 pt-2 pb-1 text-[11px] text-muted-foreground">Sous-dossiers</p>
              {enfantsConvs.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onOuvrir(c.id)}
                  className="flex h-7 w-full items-center gap-2 px-3 text-left hover:bg-sidebar-accent"
                >
                  <MessageSquare className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1 truncate text-[12.5px] text-muted-foreground">
                    {c.title}
                  </span>
                </button>
              ))}
            </>
          ) : null}
          {convs.length === 0 && enfantsConvs.length === 0 ? (
            <p className="px-3 py-3 text-[12px] text-muted-foreground">Vide.</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* ── V3 « Onglets » : trois listes simples, jamais d'arbre ────────────── */

function VarianteOnglets({
  racines,
  archives,
  sansDossier,
  conversationsDe,
  onOuvrir,
}: {
  racines: Project[];
  archives: Project[];
  sansDossier: ConversationMeta[];
  conversationsDe: (id: string) => ConversationMeta[];
  onOuvrir: (id: string) => void;
}) {
  const [onglet, setOnglet] = useState<"dossiers" | "recents" | "archives">("dossiers");
  const recents = [...sansDossier, ...racines.flatMap((r) => conversationsDe(r.id))].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt)
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex gap-1 border-b border-sidebar-border p-2">
        {(
          [
            ["dossiers", `Dossiers ${racines.length}`],
            ["recents", `Récents ${recents.length}`],
            ["archives", `Archives ${archives.length}`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setOnglet(id)}
            className={cn(
              "flex-1 rounded-md px-2 py-1 text-[11.5px] transition-colors",
              onglet === id
                ? "bg-sidebar-accent text-sidebar-foreground"
                : "text-muted-foreground hover:bg-sidebar-accent/60"
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto py-1">
        {onglet === "dossiers"
          ? racines.map((r) => (
              <div
                key={r.id}
                className="flex h-9 w-full items-center gap-2 px-3 hover:bg-sidebar-accent"
              >
                <Folder className="h-4 w-4 shrink-0 text-hermes-text" />
                <span className="min-w-0 flex-1 truncate text-[12.5px]">{r.name}</span>
                <span className="text-[11px] tabular-nums text-muted-foreground">
                  {conversationsDe(r.id).length}
                </span>
              </div>
            ))
          : null}
        {onglet === "recents"
          ? recents.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onOuvrir(c.id)}
                className="flex h-8 w-full items-center gap-2 px-3 text-left hover:bg-sidebar-accent"
              >
                <MessageSquare className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 truncate text-[12.5px]">{c.title}</span>
                <span className="shrink-0 text-[10.5px] text-muted-foreground">{jour(c.updatedAt)}</span>
              </button>
            ))
          : null}
        {onglet === "archives"
          ? archives.map((a) => (
              <div key={a.id} className="flex h-9 w-full items-center gap-2 px-3">
                <Archive className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 truncate text-[12.5px] text-muted-foreground">
                  {a.name}
                </span>
              </div>
            ))
          : null}
      </div>
    </div>
  );
}

/* ── V4 « Explorateur » : un niveau à la fois, fil d'Ariane ───────────── */

function VarianteExplorateur({
  racines,
  conversationsDe,
  sousDossiersDe,
  onOuvrir,
}: {
  racines: Project[];
  conversationsDe: (id: string) => ConversationMeta[];
  sousDossiersDe: (id: string) => Project[];
  onOuvrir: (id: string) => void;
}) {
  const [pile, setPile] = useState<Project[]>([]);
  const courant = pile[pile.length - 1] ?? null;
  const dossiers = courant ? sousDossiersDe(courant.id) : racines;
  const convs = courant ? conversationsDe(courant.id) : [];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-9 items-center gap-1 border-b border-sidebar-border px-2">
        {pile.length > 0 ? (
          <button
            type="button"
            onClick={() => setPile((p) => p.slice(0, -1))}
            className="flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-sidebar-accent"
            aria-label="Dossier parent"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
        ) : (
          <HardDrive className="ml-1 h-3.5 w-3.5 text-muted-foreground" />
        )}
        <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium">
          {courant ? courant.name : "Ce disque"}
        </span>
        <span className="text-[11px] tabular-nums text-muted-foreground">
          {dossiers.length + convs.length}
        </span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto py-1">
        {dossiers.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => setPile((p) => [...p, d])}
            className="flex h-8 w-full items-center gap-2 px-3 text-left hover:bg-sidebar-accent"
          >
            <Folder className="h-4 w-4 shrink-0 text-hermes-text" />
            <span className="min-w-0 flex-1 truncate text-[12.5px]">{d.name}</span>
            <span className="text-[11px] tabular-nums text-muted-foreground">
              {conversationsDe(d.id).length + sousDossiersDe(d.id).length}
            </span>
          </button>
        ))}
        {convs.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => onOuvrir(c.id)}
            className="flex h-8 w-full items-center gap-2 px-3 text-left hover:bg-sidebar-accent"
          >
            <MessageSquare className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1 truncate text-[12.5px]">{c.title}</span>
          </button>
        ))}
        {dossiers.length === 0 && convs.length === 0 ? (
          <p className="px-3 py-3 text-[12px] text-muted-foreground">Vide.</p>
        ) : null}
      </div>
    </div>
  );
}

/* ── V5 « Récent d'abord » : conversations datées, dossiers en puces ──── */

function VarianteRecents({
  racines,
  conversations,
  conversationsDe,
  onOuvrir,
}: {
  racines: Project[];
  conversations: ConversationMeta[];
  conversationsDe: (id: string) => ConversationMeta[];
  onOuvrir: (id: string) => void;
}) {
  const [filtre, setFiltre] = useState<string | null>(null);
  const visibles = filtre
    ? conversationsDe(filtre)
    : [...conversations].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const groupes = new Map<string, ConversationMeta[]>();
  for (const c of visibles) {
    const cle = jour(c.updatedAt);
    const liste = groupes.get(cle) ?? [];
    liste.push(c);
    groupes.set(cle, liste);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap gap-1 border-b border-sidebar-border p-2">
        <button
          type="button"
          onClick={() => setFiltre(null)}
          className={cn(
            "rounded-full px-2.5 py-1 text-[11.5px] transition-colors",
            filtre === null
              ? "bg-hermes text-hermes-foreground"
              : "bg-sidebar-accent text-muted-foreground hover:text-sidebar-foreground"
          )}
        >
          Tout
        </button>
        {racines.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => setFiltre(r.id)}
            className={cn(
              "flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] transition-colors",
              filtre === r.id
                ? "bg-hermes text-hermes-foreground"
                : "bg-sidebar-accent text-muted-foreground hover:text-sidebar-foreground"
            )}
          >
            <Folder className="h-3 w-3" />
            {r.name}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto pb-2">
        {[...groupes.entries()].map(([label, items]) => (
          <div key={label}>
            <p className="px-3 pt-2 pb-1 text-[11px] text-muted-foreground">{label}</p>
            {items.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onOuvrir(c.id)}
                className="flex h-8 w-full items-center gap-2 px-3 text-left hover:bg-sidebar-accent"
              >
                <MessageSquare className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 truncate text-[12.5px]">{c.title}</span>
              </button>
            ))}
          </div>
        ))}
        {visibles.length === 0 ? (
          <p className="px-3 py-3 text-[12px] text-muted-foreground">Vide.</p>
        ) : null}
      </div>
    </div>
  );
}

/* ── briques communes ──────────────────────────────────────────────────── */

function Section({ titre }: { titre: string }) {
  return (
    <p className="px-3 pt-3 pb-1 text-[10.5px] font-medium uppercase tracking-wider text-muted-foreground">
      {titre}
    </p>
  );
}

function LigneDossier({
  nom,
  niveau,
  nombre,
}: {
  nom: string;
  niveau: number;
  nombre: number;
}) {
  return (
    <div
      className="flex h-7 items-center gap-2 pr-3 hover:bg-sidebar-accent"
      style={{ paddingLeft: 12 + niveau * 16 }}
    >
      <Folder className="h-3.5 w-3.5 shrink-0 text-hermes-text" aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium">{nom}</span>
      {nombre > 0 ? (
        <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">{nombre}</span>
      ) : null}
    </div>
  );
}

function LigneConversation({
  titre,
  niveau,
  onOuvrir,
}: {
  titre: string;
  niveau: number;
  onOuvrir: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onOuvrir}
      className="flex h-7 w-full items-center gap-2 pr-3 text-left hover:bg-sidebar-accent"
      style={{ paddingLeft: 12 + niveau * 16 }}
    >
      <MessageSquare className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate text-[12.5px]">{titre}</span>
    </button>
  );
}
