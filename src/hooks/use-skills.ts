// Skills — la liste telle que le moteur la rend (panneau réel, lot 3 :
// DESIGN-EPURE §33). Le service ne garde aucune copie : chaque lecture va
// chez le moteur, et un geste fait diffuse la liste relue (`skills:changed`).
// Lot 3 branche la source ; les gestes de l'écran (lot 4) s'ajouteront ici.
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { emitAck } from "@/lib/emit-ack";
import { getSocket } from "@/lib/socket";
import type { SkillView } from "@/lib/chat-types";

export function useSkills(visible: boolean) {
  const [skills, setSkills] = useState<SkillView[]>([]);
  const [loaded, setLoaded] = useState(false);
  // La liste a-t-elle été REFUSÉE — le service n'a pas acquitté dans les 8 s,
  // ou le moteur ne répond pas. Sans cet état, un écran muet restait sur
  // « chargement » sans jamais le dire (même règle que use-providers).
  const [error, setError] = useState(false);
  // Même garde que use-providers : le service reconstruit ses listes à chaque
  // réponse ; n'engager l'état QUE si le contenu a changé (signature), sinon
  // l'objet `api` change à chaque lecture et re-rend la page.
  const derniereSignature = useRef("");

  const setIfChanged = useCallback((next: SkillView[]) => {
    const signature = JSON.stringify(next);
    if (signature === derniereSignature.current) return;
    derniereSignature.current = signature;
    setSkills(next);
  }, []);

  const refresh = useCallback(() => {
    void emitAck<{ skills?: SkillView[] }>("skills:list").then((res) => {
      // Pas de liste (ack perdu ou refus du moteur) : refus dit, l'état
      // « chargé » ne suit pas — une liste déjà lue reste affichée.
      if (!Array.isArray(res?.skills)) {
        setError(true);
        return;
      }
      setError(false);
      setIfChanged(res.skills);
      setLoaded(true);
    });
  }, [setIfChanged]);

  useEffect(() => {
    const socket = getSocket();
    const surChangement = (res: { skills?: SkillView[] } = {}) => {
      if (Array.isArray(res.skills)) {
        setIfChanged(res.skills);
        setLoaded(true);
      }
    };
    if (socket.connected) refresh();
    socket.on("connect", refresh);
    socket.on("skills:changed", surChangement);
    return () => {
      socket.off("connect", refresh);
      socket.off("skills:changed", surChangement);
    };
  }, [refresh, setIfChanged]);

  // La page qui montre la liste se rouvre : la liste se relit — un skill peut
  // naître pendant une conversation (Hermes en crée), et le service n'en
  // garde aucune copie.
  useEffect(() => {
    if (visible) refresh();
  }, [visible, refresh]);

  return useMemo(() => ({ skills, loaded, error, refresh }), [skills, loaded, error, refresh]);
}

export type SkillsApi = ReturnType<typeof useSkills>;
