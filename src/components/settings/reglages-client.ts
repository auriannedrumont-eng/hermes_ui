"use client";

// Écrire un réglage CLIENT des Paramètres (localStorage, effet immédiat) et
// suivre ce que les autres écrans écrivent. Trois entrées du report de la
// maquette (DESIGN-EPURE §78) lisent et écrivent par ici — Appearance,
// Conversations, General — comme le faisaient l'ancien volet General et la
// section Hermes. Une écriture ratée (navigation privée, quota) se dit à
// l'écran : avant le lot audit, le clic était mort sans message.
import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { onSettingsChanged, writeClientSetting } from "@/lib/settings";

export function useReglagesClient() {
  const { toast } = useToast();
  // La lecture (readClientSetting) n'est pas réactive : ce compte change à
  // chaque écriture, venue d'ici ou d'ailleurs — l'écran qui écrit redessine
  // seul, et relit donc la valeur fraîche.
  const [, setRev] = useState(0);
  useEffect(() => onSettingsChanged(() => setRev((r) => r + 1)), []);

  const write = useCallback(
    (key: string, value: unknown) => {
      if (!writeClientSetting(key, value)) {
        toast({
          title: "Setting not saved",
          description: "Local storage is unavailable (private browsing, quota reached).",
          variant: "destructive",
        });
      }
    },
    [toast]
  );

  return write;
}
