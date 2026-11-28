// Feuille « navigation disque » de la modale d'ajout ((111), refonte du
// 28/11) — UNE grammaire : une case par dossier. Coché = projet lié ;
// décoché = pas de projet. Le dossier courant est la première ligne, ses
// sous-dossiers suivent indentés : l'arbre coché EST l'arbre obtenu.
// Le nom d'une ligne ouvre le dossier ; une case et un nom sont deux
// contrôles SŒURS (revue P1-P7 : jamais d'imbriqué).
"use client";

import { ArrowLeft, Folder, FolderPlus, FolderSymlink, HardDrive, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { VueCourante } from "@/lib/disk-listing";

export function AttachNavigateur({
  vue,
  loading,
  courantLie,
  linkedPaths,
  attaching,
  onOuvrir,
  onLierCourant,
  onDelierCourant,
  onLier,
  onDelier,
}: {
  /** Vue courante : lecteurs, dossier navigué, ou rien (chargement). */
  vue: VueCourante | null;
  loading: boolean;
  /** Le dossier courant est-il un projet lié ? */
  courantLie: boolean;
  /** Chemins déjà liés — la case est COCHÉE. */
  linkedPaths: Set<string>;
  /** Chemin en cours de liaison ou de déliaison (sa case est figée). */
  attaching: string | null;
  onOuvrir: (path: string) => void;
  /** Cocher / décocher le dossier COURANT. */
  onLierCourant: () => void;
  onDelierCourant: () => void;
  /** Cocher / décocher un sous-dossier (sous le courant si celui-ci est coché). */
  onLier: (name: string, path: string, sousCourant: boolean) => void;
  onDelier: (name: string, path: string) => void;
}) {
  const basename = (p: string) => p.split(/[\\/]/).filter(Boolean).pop() ?? p;

  return (
    <div className="max-h-72 min-h-16 overflow-y-auto rounded-lg border border-border">
      {loading && !vue ? (
        <p className="flex items-center gap-2 px-3 py-4 text-[12.5px] text-muted-foreground">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          Lecture du disque…
        </p>
      ) : vue?.vue === "drives" ? (
        <ul className="py-1">
          {vue.drives.drives.map((d) => (
            <li key={d.path}>
              <button
                type="button"
                onClick={() => onOuvrir(d.path)}
                disabled={loading}
                className="flex w-full items-center gap-2 px-3 py-1.5 text-left transition-colors hover:bg-sidebar-accent disabled:cursor-not-allowed disabled:opacity-50"
                aria-label={`Ouvrir le lecteur ${d.name}`}
              >
                <HardDrive className="h-3.5 w-3.5 shrink-0 text-hermes-text" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate text-[12.5px]">{d.name}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : vue?.vue === "dossier" ? (
        <div className="py-1">
          {/* le dossier courant : la première case */}
          <div className="flex w-full items-center gap-2 bg-sidebar-accent/40 px-3 py-1.5">
            <input
              type="checkbox"
              checked={courantLie}
              disabled={loading || attaching === vue.listing.path}
              onChange={() => (courantLie ? onDelierCourant() : onLierCourant())}
              className="h-3.5 w-3.5 shrink-0 accent-hermes"
              aria-label={`${courantLie ? "Délier" : "Lier"} ce dossier`}
            />
            <FolderSymlink
              className="h-3.5 w-3.5 shrink-0 text-hermes-text"
              aria-hidden="true"
            />
            <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium">
              {basename(vue.listing.path)}
            </span>
          </div>
          {/* ses sous-dossiers : la case décide, le nom ouvre */}
          {vue.listing.dirs.map((d) => {
            const linked = linkedPaths.has(d.path);
            return (
              <div
                key={d.path}
                className="flex w-full items-center gap-2 py-1.5 pl-7 pr-3 transition-colors hover:bg-sidebar-accent"
              >
                <input
                  type="checkbox"
                  checked={linked}
                  disabled={loading || attaching === d.path}
                  onChange={() =>
                    linked ? onDelier(d.name, d.path) : onLier(d.name, d.path, courantLie)
                  }
                  className="h-3.5 w-3.5 shrink-0 accent-hermes"
                  aria-label={`${linked ? "Délier" : "Lier"} le dossier ${d.name}`}
                />
                <button
                  type="button"
                  onClick={() => onOuvrir(d.path)}
                  disabled={loading}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label={`Ouvrir le dossier ${d.name}`}
                >
                  <Folder
                    className={cn("h-3.5 w-3.5 shrink-0 text-hermes-text", linked && "text-hermes")}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1 truncate text-[12.5px]">{d.name}</span>
                </button>
              </div>
            );
          })}
          {vue.listing.dirs.length === 0 ? (
            <p className="py-2 pl-7 text-[12.5px] text-muted-foreground">Aucun sous-dossier.</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/** Barre du chemin : retour (jusqu'à « Ce PC »), chemin, rafraîchir,
 *  nouveau dossier sur le disque ((40)). Corps déplacé VERBATIM de la
 *  modale : la barre appartient à la navigation, pas à l'état de la modale. */
export function AttachBarreChemin({
  vue,
  loading,
  mkdirOuverte,
  onParent,
  onRafraichir,
  onBasculerMkdir,
}: {
  vue: VueCourante | null;
  loading: boolean;
  /** Champ « Nouveau dossier » ouvert : le bouton ne doit pas voler son blur. */
  mkdirOuverte: boolean;
  /** Retour au parent, ou à « Ce PC » à la racine d'un lecteur. */
  onParent: () => void;
  onRafraichir: () => void;
  onBasculerMkdir: () => void;
}) {
  return (
    <div className="flex items-center gap-1.5 rounded-lg border border-border bg-sidebar-accent/50 px-2.5 py-1.5">
      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6 shrink-0"
        disabled={loading || vue?.vue !== "dossier"}
        onClick={onParent}
        aria-label="Dossier parent"
        title="Dossier parent"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6 shrink-0"
        disabled={loading || vue?.vue !== "dossier"}
        onClick={onRafraichir}
        aria-label="Rafraîchir"
        title="Rafraîchir"
      >
        <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6 shrink-0"
        disabled={loading || vue?.vue !== "dossier"}
        // Le clic sur le bouton pendant la saisie ne doit pas déclencher
        // le blur-annule du champ (sinon « fermer » puis « rouvrir »).
        onMouseDown={(e) => {
          if (mkdirOuverte) e.preventDefault();
        }}
        onClick={onBasculerMkdir}
        aria-label="Nouveau dossier"
        title="Nouveau dossier"
      >
        <FolderPlus className="h-3.5 w-3.5" />
      </Button>
      <p
        className="min-w-0 flex-1 truncate text-[12.5px] text-muted-foreground"
        title={vue?.vue === "dossier" ? vue.listing.path : undefined}
      >
        {vue?.vue === "dossier"
          ? vue.listing.path
          : vue?.vue === "drives"
            ? "Ce PC"
            : "…"}
      </p>
    </div>
  );
}
