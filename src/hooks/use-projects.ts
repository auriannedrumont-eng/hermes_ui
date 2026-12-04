// Hook projets — extrait de use-hermes-chat.ts (découpage 2026-11, FORK.md §10).
// État `projects` + actions (create/rename/delete/reorder/move) : la couche
// conversation reste portée par l'orchestrateur use-hermes-chat.ts, qui
// appelle ce hook et expose les mêmes identifiants qu'avant (consommateurs
// inchangés — page.tsx, sidebar.tsx).
"use client";

import { useCallback, useState, type Dispatch, type SetStateAction } from "react";
import { emitAck } from "@/lib/emit-ack";
import type { Project, ProjectsUnlinkResult } from "@/lib/chat-types";

type MajProjets = Dispatch<SetStateAction<Project[]>>;

// ── Réponses d'ack `projects:*` (revue M-8) ──────────────────────────────
// Le CORPS d'un ack vit ici, pas dans le hook : un `?.` ou un `if` écrit dans
// le `.then` d'un hook React compte dans la complexité DU HOOK (cliquet
// crapper). Le hook se contente de passer la fabrique à `emitAck`.

/** Liste complète du service (silence 8 s = rien de neuf). */
function surListeProjets(setProjects: MajProjets) {
  return (res: { projects?: Project[] } | null): void => {
    if (res?.projects) setProjects(res.projects);
  };
}

/** Projet créé, ou `null` (refus ou silence). */
function projetCree(res: { project?: Project } | null): Project | null {
  return res?.project ?? null;
}

/** Déliaison : liste remplacée si le service la renvoie, résultat normalisé. */
function surDeliaison(setProjects: MajProjets) {
  return (
    res: (Partial<ProjectsUnlinkResult> & { projects?: Project[] }) | null
  ): ProjectsUnlinkResult => {
    if (Array.isArray(res?.projects)) setProjects(res.projects);
    return { ok: !!res?.ok, error: res?.error };
  };
}

/** Renommage : la fiche renvoyée remplace la ligne (les autres intactes). */
function surRenommage(id: string, setProjects: MajProjets) {
  return (res: { project?: Project } | null): void => {
    const projet = res?.project;
    if (projet) setProjects((prev) => prev.map((x) => (x.id === id ? projet : x)));
  };
}

/** Suppression : liste du service, sinon filtrage local. */
function surSuppression(id: string, setProjects: MajProjets) {
  return (res: { ok?: boolean; projects?: Project[] } | null): void => {
    if (!res?.ok) return;
    if (Array.isArray(res.projects)) setProjects(res.projects);
    else setProjects((prev) => prev.filter((x) => x.id !== id));
  };
}

/** Archivage : liste du service, sinon la fiche archivée seule. */
function surArchivage(id: string, setProjects: MajProjets) {
  return (res: { project?: Project; projects?: Project[] } | null): void => {
    if (Array.isArray(res?.projects)) {
      setProjects(res.projects);
      return;
    }
    const projet = res?.project;
    if (projet) setProjects((prev) => prev.map((x) => (x.id === id ? projet : x)));
  };
}

/** Réordonnancement : la liste complète du service. */
function surReordonnancement(setProjects: MajProjets) {
  return (res: { projects?: Project[] } | null): void => {
    if (res?.projects) setProjects(res.projects);
  };
}

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);

  /** Charge la liste des projets (rangement des conversations). */
  const fetchProjects = useCallback(() => {
    void emitAck<{ projects?: Project[] }>("projects:list").then(surListeProjets(setProjects));
  }, []);

  /** Crée un projet (rangement de conversations) — F-59 : `parentId`
   *  optionnel crée un sous-dossier (un seul niveau d'imbrication) ;
   *  `diskPath` optionnel lie un dossier du disque (validé côté service). */
  const createProject = useCallback(
    (
      name: string,
      parentId?: string | null,
      diskPath?: string | null
    ): Promise<Project | null> =>
      emitAck<{ project?: Project; error?: string }>("projects:create", {
        name,
        parentId: parentId ?? null,
        diskPath: diskPath ?? null,
      }).then(projetCree),
    []
  );

  /** ((112), 28/11) : délie un dossier du disque — le projet quitte la
   *  sidebar, ses conversations repartent « Sans dossier », rien n'est
   *  supprimé (le pendant doux de la suppression). */
  const unlinkProject = useCallback(
    (diskPath: string): Promise<ProjectsUnlinkResult> =>
      emitAck<Partial<ProjectsUnlinkResult> & { projects?: Project[] }>(
        "projects:unlink",
        { diskPath }
      ).then(surDeliaison(setProjects)),
    []
  );

  /** ((113), 28/11) : retire un dossier de la liste — même sémantique douce
   *  que unlink, ciblée par identifiant (menu de la sidebar). */
  const retirerProject = useCallback(
    (id: string): Promise<ProjectsUnlinkResult> =>
      emitAck<Partial<ProjectsUnlinkResult> & { projects?: Project[] }>(
        "projects:unlink",
        { id }
      ).then(surDeliaison(setProjects)),
    []
  );

  /** Renomme un projet. */
  const renameProject = useCallback((id: string, name: string) => {
    void emitAck<{ project?: Project }>("projects:rename", { id, name }).then(
      surRenommage(id, setProjects)
    );
  }, []);

  /** Supprime un projet — F-59 : le broadcast `projects:deleted` emporte la
   *  liste complète à jour (sous-dossiers promus racine côté service) ;
   *  on la remplace si présente, sinon fallback filtrage local. */
  const deleteProject = useCallback((id: string) => {
    void emitAck<{ ok?: boolean; projects?: Project[] }>("projects:delete", { id }).then(
      surSuppression(id, setProjects)
    );
  }, []);

  /** F-60 : archive (ou désarchive) un dossier — le broadcast
   *  `projects:updated` emporte la liste complète à jour (sous-dossiers
   *  propagés côté service) ; on la remplace si présente. */
  const setProjectArchived = useCallback((id: string, archived: boolean) => {
    void emitAck<{ project?: Project; projects?: Project[] }>("projects:setArchived", {
      id,
      archived,
    }).then(surArchivage(id, setProjects));
  }, []);

  /** Réordonne les projets (liste complète d'ids). */
  const reorderProjects = useCallback((ids: string[]) => {
    void emitAck<{ projects?: Project[] }>("projects:reorder", { ids }).then(
      surReordonnancement(setProjects)
    );
  }, []);

  return { projects, setProjects, fetchProjects, createProject, unlinkProject, retirerProject, renameProject, deleteProject, setProjectArchived, reorderProjects };
}
