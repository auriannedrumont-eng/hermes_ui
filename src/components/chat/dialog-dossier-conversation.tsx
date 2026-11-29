// Modale « Dossier de la conversation » ((127), 29/11).
//
// Demande : « une modale s'ouvre lorsqu'on crée une conversation hors projet
// pour choisir le dossier où seront stockées les choses de cette
// conversation. proposer un dossier "conversations" par défaut. »
//
// Le dossier NAVIGUÉ est le dossier choisi (pas de case à cocher : une seule
// décision, un seul contrôle). À l'ouverture, la modale propose
// `<dossier personnel>/conversations` et le crée s'il n'existe pas encore.
// Grammaire reprise de la modale d'ajout : barre du chemin, liste des
// sous-dossiers, création d'un dossier réel.
"use client";

import { useCallback, useEffect, useState } from "react";
import { Folder, FolderPlus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AttachBarreChemin } from "@/components/chat/attach-navigateur";
import { ChampMkdirDossier } from "@/components/chat/champ-mkdir-dossier";
import {
  creerDossier,
  dernierSegment,
  dossierParDefaut,
  lireDossier,
  lireLecteurs,
} from "@/lib/disk-listing";
import type { VueCourante } from "@/lib/disk-listing";

/** Liste des sous-dossiers du dossier courant (clic = entrer). */
function ListeDossiers({
  vue,
  loading,
  onOuvrir,
}: {
  vue: VueCourante | null;
  loading: boolean;
  onOuvrir: (path: string) => void;
}) {
  if (loading && !vue) {
    return (
      <p className="flex items-center gap-2 px-3 py-4 text-[12.5px] text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        Lecture du disque…
      </p>
    );
  }
  if (vue?.vue === "drives") {
    return (
      <ul className="py-1">
        {vue.drives.drives.map((d) => (
          <li key={d.path}>
            <button
              type="button"
              onClick={() => onOuvrir(d.path)}
              disabled={loading}
              className="flex w-full items-center gap-2 px-3 py-1.5 text-left transition-colors hover:bg-sidebar-accent disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Folder className="h-3.5 w-3.5 shrink-0 text-hermes-text" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate text-[12.5px]">{d.name}</span>
            </button>
          </li>
        ))}
      </ul>
    );
  }
  if (vue?.vue !== "dossier") return null;
  if (vue.listing.dirs.length === 0) {
    return <p className="px-3 py-4 text-[12.5px] text-muted-foreground">Aucun sous-dossier.</p>;
  }
  return (
    <ul className="py-1">
      {vue.listing.dirs.map((d) => (
        <li key={d.path}>
          <button
            type="button"
            onClick={() => onOuvrir(d.path)}
            disabled={loading}
            className="flex w-full items-center gap-2 px-3 py-1.5 text-left transition-colors hover:bg-sidebar-accent disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Folder className="h-3.5 w-3.5 shrink-0 text-hermes-text" aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate text-[12.5px]">{d.name}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Ouvre le dossier proposé par défaut ; le crée s'il manque à l'appel.
 *  Proposition : `Documents/conversations` (l'endroit où l'on cherche ses
 *  fichiers sous Windows) ; sans dossier « Documents », la racine du dossier
 *  personnel. */
async function ouvrirParDefaut(): Promise<VueCourante> {
  const lecteurs = await lireLecteurs();
  const propose = dossierParDefaut(await racineProposee(lecteurs.home));
  try {
    return { vue: "dossier", listing: await lireDossier(propose) };
  } catch {
    // Premier usage : le dossier proposé n'existe pas encore.
    await creerDossier(dirnameDe(propose), dernierSegment(propose));
    return { vue: "dossier", listing: await lireDossier(propose) };
  }
}

/** Racine de la proposition : « Documents » s'il existe, sinon le dossier
 *  personnel. Un dossier personnel illisible laisse simplement sa racine. */
async function racineProposee(home: string): Promise<string> {
  try {
    const maison = await lireDossier(home);
    return maison.dirs.find((d) => d.name.toLowerCase() === "documents")?.path ?? home;
  } catch {
    return home;
  }
}

/** Dossier parent du dossier proposé (pour le créer). */
function dirnameDe(path: string): string {
  const coupe = path.replace(/[\\/]+$/, "").split(/[\\/]/);
  coupe.pop();
  return coupe.join(path.includes("\\") ? "\\" : "/") || path;
}

/** Pied : le dossier choisi (nom, chemin au survol) et l'unique action. */
function PiedDossier({
  dossier,
  envoi,
  onValider,
}: {
  dossier: string | null;
  envoi: boolean;
  onValider: () => void;
}) {
  return (
    <DialogFooter className="items-center gap-2 sm:justify-between">
      <p
        className="flex min-w-0 flex-1 items-center gap-1.5 truncate text-[12.5px] text-muted-foreground"
        title={dossier ?? undefined}
      >
        <Folder className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="min-w-0 truncate">{dossier ? dernierSegment(dossier) : "…"}</span>
      </p>
      <Button
        size="sm"
        className="shrink-0 gap-1.5"
        disabled={!dossier || envoi}
        onClick={onValider}
      >
        {envoi ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <FolderPlus className="h-3.5 w-3.5" />
        )}
        Créer la conversation
      </Button>
    </DialogFooter>
  );
}

/** Flèche « dossier parent » : parent du dossier, ou « Ce PC » à la racine. */
function allerAuParent(
  vue: VueCourante | null,
  ouvrirDossier: (path: string) => void,
  ouvrirLecteurs: () => void
): void {
  if (vue?.vue !== "dossier") return;
  if (vue.listing.parent) ouvrirDossier(vue.listing.parent);
  else ouvrirLecteurs();
}

/** Rafraîchir : relit le dossier courant. */
function rafraichirDossier(
  vue: VueCourante | null,
  ouvrirDossier: (path: string) => void
): void {
  if (vue?.vue === "dossier") ouvrirDossier(vue.listing.path);
}

export function DialogDossierConversation({
  open,
  onOpenChange,
  onCreer,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Valide : le parent crée la conversation dans ce dossier. */
  onCreer: (dossier: string) => Promise<void> | void;
}) {
  const [vue, setVue] = useState<VueCourante | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mkdirOuverte, setMkdirOuverte] = useState(false);
  const [envoi, setEnvoi] = useState(false);

  const dossierCourant = vue?.vue === "dossier" ? vue.listing.path : null;

  /** Chargement déclenché par un GESTE (navigation, rafraîchir). */
  const ouvrir = useCallback(async (charger: () => Promise<VueCourante>) => {
    setLoading(true);
    setError(null);
    try {
      setVue(await charger());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Service injoignable");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Chaque ouverture repart du dossier proposé : le disque a pu changer.
    // L'état ne suit que les RÉPONSES du disque (jamais le corps de l'effet) —
    // l'affichage « Lecture du disque… » vient de vue === null.
    if (!open) return;
    let vivant = true;
    ouvrirParDefaut()
      .then((v) => {
        if (!vivant) return;
        setVue(v);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!vivant) return;
        setError(err instanceof Error ? err.message : "Service injoignable");
      });
    return () => {
      vivant = false;
    };
  }, [open]);

  const valider = async (): Promise<void> => {
    if (!dossierCourant || envoi) return;
    setEnvoi(true);
    try {
      await onCreer(dossierCourant);
    } finally {
      setEnvoi(false);
    }
  };

  /** Navigue vers un dossier (ou le dossier personnel si absent). */
  const ouvrirDossier = useCallback(
    (path?: string) => {
      void ouvrir(async () => ({ vue: "dossier", listing: await lireDossier(path) }));
    },
    [ouvrir]
  );

  const ouvrirLecteurs = useCallback(() => {
    void ouvrir(async () => ({ vue: "drives", drives: await lireLecteurs() }));
  }, [ouvrir]);

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        // Fermeture : le champ « nouveau dossier » ne survit pas à la modale.
        if (!o) setMkdirOuverte(false);
        onOpenChange(o);
      }}
    >
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Folder className="h-4 w-4 text-hermes-text" />
            Dossier de la conversation
          </DialogTitle>
        </DialogHeader>

        <AttachBarreChemin
          vue={vue}
          loading={loading}
          mkdirOuverte={mkdirOuverte}
          onParent={() => allerAuParent(vue, ouvrirDossier, ouvrirLecteurs)}
          onRafraichir={() => rafraichirDossier(vue, ouvrirDossier)}
          onBasculerMkdir={() => setMkdirOuverte((v) => !v)}
        />

        {mkdirOuverte && dossierCourant ? (
          <ChampMkdirDossier
            dossier={dossierCourant}
            onErreur={setError}
            onCree={() => {
              setMkdirOuverte(false);
              ouvrirDossier(dossierCourant);
            }}
            onFerme={() => setMkdirOuverte(false)}
          />
        ) : null}

        <div className="max-h-72 min-h-16 overflow-y-auto rounded-lg border border-border">
          <ListeDossiers
            vue={vue}
            loading={loading}
            onOuvrir={ouvrirDossier}
          />
        </div>

        {error ? (
          <p className="text-[12.5px] text-destructive" role="alert">
            {error}
          </p>
        ) : null}

        <PiedDossier dossier={dossierCourant} envoi={envoi} onValider={() => void valider()} />
      </DialogContent>
    </Dialog>
  );
}
