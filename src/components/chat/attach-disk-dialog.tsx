// Dialogue « Ajouter un dossier de mon disque » (F-59 J5 ; refonte du
// 28/11 : UNE grammaire, UNE case). Navigation tous disques ((31)) via
// GET /disk/drives + /disk/list ; chaque dossier porte SA case : coché =
// projet lié (dans le dossier courant si lui-même coché), décoché = délié
// ((112), rien n'est supprimé). La modale RESTE OUVERTE : on coche tout ce
// qu'on veut. Le dossier reste où il est — rien n'est lu (noms seuls).
"use client";

import { useCallback, useEffect, useState } from "react";
import { FolderSymlink } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AttachBarreChemin,
  AttachNavigateur,
} from "@/components/chat/attach-navigateur";
import { ChampMkdirDossier } from "@/components/chat/champ-mkdir-dossier";
import { lireDossier, lireLecteurs, memeDossier } from "@/lib/disk-listing";
import type { VueCourante } from "@/lib/disk-listing";
import type { Project, ProjectsUnlinkResult } from "@/lib/chat-types";

export function AttachDiskDialog({
  open,
  onOpenChange,
  projects,
  onAttach,
  onDelier,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Dossiers existants : une case déjà cochée = chemin déjà lié. */
  projects: Project[];
  /** Coche un dossier : crée le projet (projects:create). `parentId` non
   *  nul = le dossier devient un sous-dossier du projet courant. */
  onAttach: (
    name: string,
    diskPath: string,
    parentId: string | null
  ) => Promise<Project | null>;
  /** Décoche : le projet quitte la sidebar, ses conversations repartent
   *  « Sans dossier », rien n'est supprimé ((112)). */
  onDelier: (diskPath: string) => Promise<ProjectsUnlinkResult>;
}) {
  const [vue, setVue] = useState<VueCourante | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attaching, setAttaching] = useState<string | null>(null);
  // ((40)) création d'un dossier RÉEL sur le disque, dans le dossier
  // navigué (POST /disk/mkdir). L'état du champ vit dans ChampMkdirDossier.
  const [mkdirOuverte, setMkdirOuverte] = useState(false);

  const linkedPaths = new Set(
    projects.map((p) => p.diskPath).filter((x): x is string => !!x)
  );

  /** Charge la vue « Ce PC » : les lecteurs du poste. (31) */
  const loadDrives = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const json = await lireLecteurs();
      setVue({ vue: "drives", drives: json });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Service injoignable");
    } finally {
      setLoading(false);
    }
  }, []);

  const load = useCallback(async (path?: string) => {
    setLoading(true);
    setError(null);
    try {
      const json = await lireDossier(path);
      setVue({ vue: "dossier", listing: json });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Service injoignable");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Point d'entrée (31) : la vue « Ce PC » à l'ouverture. Recharge à
    // chaque ouverture : le disque peut avoir changé.
    // ((127)) Aucun setState dans le corps de l'effet (règle react-hooks) :
    // l'état ne suit que la réponse du disque ; « Lecture du disque… »
    // s'affiche tant qu'aucune vue n'est arrivée.
    if (!open) return;
    let vivant = true;
    lireLecteurs()
      .then((drives) => {
        if (!vivant) return;
        setVue({ vue: "drives", drives });
        setError(null);
      })
      .catch((err: unknown) => {
        if (vivant) setError(err instanceof Error ? err.message : "Service injoignable");
      });
    return () => {
      vivant = false;
    };
  }, [open]);

  /** Coche un dossier (le courant, ou un sous-dossier). La modale reste
   *  ouverte : on coche tout ce qu'on veut, une erreur se lit sur place. */
  const lier = async (
    name: string,
    path: string,
    parentId: string | null
  ) => {
    setError(null);
    setAttaching(path);
    try {
      const created = await onAttach(name, path, parentId);
      if (!created) setError(`La liaison de « ${name} » a échoué.`);
    } finally {
      setAttaching(null);
    }
  };

  /** Décoche un dossier : le projet quitte la sidebar, rien n'est supprimé. */
  const delier = async (name: string, path: string) => {
    setError(null);
    setAttaching(path);
    try {
      const res = await onDelier(path);
      if (!res.ok) setError(res.error ?? `La déliaison de « ${name} » a échoué.`);
    } finally {
      setAttaching(null);
    }
  };

  const basename = (p: string) => p.split(/[\\/]/).filter(Boolean).pop() ?? p;

  // Le dossier courant est-il déjà un projet ? (comparaison tolérante :
  // casse et séparateurs de Windows)
  const projetLie =
    vue?.vue === "dossier"
      ? projects.find((p) => p.diskPath && memeDossier(p.diskPath, vue.listing.path))
      : undefined;
  const courantLie = !!projetLie;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FolderSymlink className="h-4 w-4 text-hermes-text" />
            Ajouter un dossier
          </DialogTitle>
        </DialogHeader>

        <AttachBarreChemin
          vue={vue}
          loading={loading}
          mkdirOuverte={mkdirOuverte}
          onParent={() => {
            // Retour au parent, ou « Ce PC » à la racine d'un lecteur.
            if (vue?.vue !== "dossier") return;
            if (vue.listing.parent) void load(vue.listing.parent);
            else void loadDrives();
          }}
          onRafraichir={() => {
            if (vue?.vue === "dossier") void load(vue.listing.path);
          }}
          onBasculerMkdir={() => setMkdirOuverte((v) => !v)}
        />

        {/* ((40)) champ du nouveau dossier : Entrée crée RÉELLEMENT sur le
            disque, Échap ou clic extérieur annule. */}
        {mkdirOuverte && vue?.vue === "dossier" ? (
          <ChampMkdirDossier
            dossier={vue.listing.path}
            onErreur={setError}
            onCree={async () => {
              setMkdirOuverte(false);
              await load(vue.listing.path);
            }}
            onFerme={() => setMkdirOuverte(false)}
          />
        ) : null}

        <AttachNavigateur
          vue={vue}
          loading={loading}
          courantLie={courantLie}
          linkedPaths={linkedPaths}
          attaching={attaching}
          onOuvrir={(path) => void load(path)}
          onLierCourant={() => {
            if (vue?.vue !== "dossier") return;
            void lier(basename(vue.listing.path), vue.listing.path, null);
          }}
          onDelierCourant={() => {
            if (vue?.vue !== "dossier") return;
            void delier(basename(vue.listing.path), vue.listing.path);
          }}
          onLier={(name, path, sousCourant) => {
            // Coché sous un courant lui-même coché = projet DANS ce dossier ;
            // sinon le sous-dossier est un projet racine.
            void lier(name, path, sousCourant && projetLie ? projetLie.id : null);
          }}
          onDelier={(name, path) => void delier(name, path)}
        />

        {error ? (
          <p className="text-[12.5px] text-destructive" role="alert">
            {error}
          </p>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
