// Hook projets — extrait de use-hermes-chat.ts (découpage 2026-11, FORK.md §10).
// État `projects` + actions (create/rename/delete/reorder/move) : la couche
// conversation reste portée par l'orchestrateur use-hermes-chat.ts, qui
// appelle ce hook et expose les mêmes identifiants qu'avant (consommateurs
// inchangés — page.tsx, sidebar.tsx).
"use client";

import { useCallback, useState } from "react";
import { getSocket } from "@/lib/socket";
import type { Project, ProjectsUnlinkResult } from "@/lib/chat-types";

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);

  /** Charge la liste des projets (rangement des conversations). */
  const fetchProjects = useCallback(() => {
    getSocket().emit("projects:list", (res: { projects?: Project[] } = {}) => {
      if (res.projects) setProjects(res.projects);
    });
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
      new Promise((resolve) => {
        getSocket().emit(
          "projects:create",
          { name, parentId: parentId ?? null, diskPath: diskPath ?? null },
          (res: { project?: Project; error?: string } = {}) => {
            resolve(res.project ?? null);
          }
        );
      }),
    []
  );

  /** ((112), 28/11) : délie un dossier du disque — le projet quitte la
   *  sidebar, ses conversations repartent « Sans dossier », rien n'est
   *  supprimé (le pendant doux de la suppression). */
  const unlinkProject = useCallback(
    (diskPath: string): Promise<ProjectsUnlinkResult> =>
      new Promise((resolve) => {
        getSocket().emit(
          "projects:unlink",
          { diskPath },
          (res: Partial<ProjectsUnlinkResult> & { projects?: Project[] } = {}) => {
            if (Array.isArray(res.projects)) setProjects(res.projects);
            resolve({ ok: !!res.ok, error: res.error });
          }
        );
      }),
    []
  );

  /** ((113), 28/11) : retire un dossier de la liste — même sémantique douce
   *  que unlink, ciblée par identifiant (menu de la sidebar). */
  const retirerProject = useCallback(
    (id: string): Promise<ProjectsUnlinkResult> =>
      new Promise((resolve) => {
        getSocket().emit(
          "projects:unlink",
          { id },
          (res: Partial<ProjectsUnlinkResult> & { projects?: Project[] } = {}) => {
            if (Array.isArray(res.projects)) setProjects(res.projects);
            resolve({ ok: !!res.ok, error: res.error });
          }
        );
      }),
    []
  );

  /** Renomme un projet. */
  const renameProject = useCallback((id: string, name: string) => {
    getSocket().emit(
      "projects:rename",
      { id, name },
      (res: { project?: Project } = {}) => {
        if (res.project)
          setProjects((prev) => prev.map((x) => (x.id === id ? res.project! : x)));
      }
    );
  }, []);

  /** Supprime un projet — F-59 : le broadcast `projects:deleted` emporte la
   *  liste complète à jour (sous-dossiers promus racine côté service) ;
   *  on la remplace si présente, sinon fallback filtrage local. */
  const deleteProject = useCallback((id: string) => {
    getSocket().emit(
      "projects:delete",
      { id },
      (res: { ok?: boolean; projects?: Project[] } = {}) => {
        if (!res.ok) return;
        if (Array.isArray(res.projects)) setProjects(res.projects);
        else setProjects((prev) => prev.filter((x) => x.id !== id));
      }
    );
  }, []);

  /** F-60 : archive (ou désarchive) un dossier — le broadcast
   *  `projects:updated` emporte la liste complète à jour (sous-dossiers
   *  propagés côté service) ; on la remplace si présente. */
  const setProjectArchived = useCallback((id: string, archived: boolean) => {
    getSocket().emit(
      "projects:setArchived",
      { id, archived },
      (res: { project?: Project; projects?: Project[] } = {}) => {
        if (Array.isArray(res.projects)) setProjects(res.projects);
        else if (res.project)
          setProjects((prev) => prev.map((x) => (x.id === id ? res.project! : x)));
      }
    );
  }, []);

  /** Réordonne les projets (liste complète d'ids). */
  const reorderProjects = useCallback((ids: string[]) => {
    getSocket().emit(
      "projects:reorder",
      { ids },
      (res: { projects?: Project[] } = {}) => {
        if (res.projects) setProjects(res.projects);
      }
    );
  }, []);

  return { projects, setProjects, fetchProjects, createProject, unlinkProject, retirerProject, renameProject, deleteProject, setProjectArchived, reorderProjects };
}
