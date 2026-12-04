// Hook « prompt système & instructions personnalisées » — F-11 / F-19
// (FORK.md §7.7). Consomme le singleton socket du chat :
//  - prompt actif de la conversation ouverte (system-prompt:*) ;
//  - bibliothèque de presets réutilisables (system-prompts:*) ;
//  - instructions personnalisées globales (custom-instructions:*, F-19).
// Le registre des réglages n'est pas sollicité : ces valeurs vivent côté
// service (table `system_prompts` / réglage `hermes.instructions.custom`).
"use client";

import { useCallback, useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { emitAck } from "@/lib/emit-ack";
import { getSocket } from "@/lib/socket";
import { useToast } from "@/hooks/use-toast";
import type {
  ConversationPrompt,
  SystemPromptPreset,
} from "@/lib/chat-types";

/** Déclencheurs FR des toasts de sauvegarde (utilisés par les deux panneaux). */
const SAVED_TOAST = { title: "Prompt enregistré", duration: 2500 } as const;
const INSTRUCTIONS_TOAST = {
  title: "Instructions personnalisées enregistrées",
  duration: 2500,
} as const;

// Lot audit 2026-11-21 : chien de garde sur TOUS les acks (avant, socket
// coupée = promesse jamais résolue, bouton « Enregistrer » bloqué à vie)
// et aucun échec silencieux — chaque `null`/ack inattendu est toasté.

// ── Feuilles de useSystemPrompts (audit CRAP 2026-11, P4-z) : corps VERBATIM
// découpés du HEAD ; les dépendances arrivent par un objet `deps` déstructuré
// sous le MÊME nom, les useCallback gardent signature et deps inchangés.

type PromptToast = ReturnType<typeof useToast>["toast"];

interface DepsPrompt {
  setPrompt: Dispatch<SetStateAction<ConversationPrompt | null>>;
  toast: PromptToast;
}

/** Ack de `system-prompt:set` : pose le prompt, ou toasté l'échec. */
function resoudreSauvegardePrompt(
  res: { prompt?: ConversationPrompt; error?: string } | null,
  deps: DepsPrompt
): ConversationPrompt | null {
  const { setPrompt, toast } = deps;
        if (res === null) {
          toast({
            title: "Prompt non enregistré",
            description: "Le service n'a pas répondu (8 s).",
            variant: "destructive",
          });
          return null;
        }
        if (res.prompt) {
          setPrompt(res.prompt);
          toast(SAVED_TOAST);
          return res.prompt;
        }
        if (res.error) {
          toast({ title: "Prompt refusé", description: res.error, variant: "destructive" });
          return null;
        }
        // Ack inattendu (ni prompt ni error) — ne pas faire croire au succès.
        toast({
          title: "Prompt non enregistré",
          description: "Réponse inattendue du service.",
          variant: "destructive",
        });
        return null;
}

/** Ack de `system-prompt:clear` : retire le prompt affiché sur succès. */
function resoudreRetraitPrompt(
  res: { ok?: boolean; error?: string } | null,
  deps: DepsPrompt
): boolean {
  const { setPrompt, toast } = deps;
        if (res === null) {
          toast({
            title: "Retrait impossible",
            description: "Le service n'a pas répondu (8 s).",
            variant: "destructive",
          });
          return false;
        }
        if (res.ok) {
          setPrompt(null);
          return true;
        }
        toast({
          title: "Retrait impossible",
          description: res.error ?? "Réponse inattendue du service.",
          variant: "destructive",
        });
        return false;
}

/** Ack de `system-prompts:create` (bibliothèque de presets). */
function resoudreCreationPreset(
  res: { preset?: SystemPromptPreset; error?: string } | null,
  deps: { toast: PromptToast }
): SystemPromptPreset | null {
  const { toast } = deps;
        if (res === null) {
          toast({
            title: "Preset non créé",
            description: "Le service n'a pas répondu (8 s).",
            variant: "destructive",
          });
          return null;
        }
        if (res.preset) return res.preset;
        toast({
          title: "Preset refusé",
          description: res.error ?? "Réponse inattendue du service.",
          variant: "destructive",
        });
        return null;
}

/** Ack de `system-prompts:update`. */
function resoudreMajPreset(
  res: { preset?: SystemPromptPreset; error?: string } | null,
  deps: { toast: PromptToast }
): SystemPromptPreset | null {
  const { toast } = deps;
        if (res === null) {
          toast({
            title: "Preset non enregistré",
            description: "Le service n'a pas répondu (8 s).",
            variant: "destructive",
          });
          return null;
        }
        if (res.preset) return res.preset;
        toast({
          title: "Preset refusé",
          description: res.error ?? "Réponse inattendue du service.",
          variant: "destructive",
        });
        return null;
}

/** Ack de `system-prompts:delete`. */
function resoudreSuppressionPreset(
  res: { ok?: boolean; error?: string } | null,
  deps: { toast: PromptToast }
): boolean {
  const { toast } = deps;
          if (res === null) {
            toast({
              title: "Suppression impossible",
              description: "Le service n'a pas répondu (8 s).",
              variant: "destructive",
            });
            return false;
          }
          if (res.ok) return true;
          toast({
            title: "Suppression impossible",
            description: res.error ?? "Réponse inattendue du service.",
            variant: "destructive",
          });
          return false;
}

/** Ack de `custom-instructions:set` (F-19). */
function resoudreInstructions(
  res: { ok?: boolean; error?: string } | null,
  deps: {
    setCustomInstructions: Dispatch<SetStateAction<string | null>>;
    toast: PromptToast;
    /** Valeur envoyée : le corps la cite (« setCustomInstructions(value) »). */
    value: string;
  }
): boolean {
  const { setCustomInstructions, toast, value } = deps;
          if (res === null) {
            toast({
              title: "Instructions non enregistrées",
              description: "Le service n'a pas répondu (8 s).",
              variant: "destructive",
            });
            return false;
          }
          if (res.ok) {
            setCustomInstructions(value);
            toast(INSTRUCTIONS_TOAST);
            return true;
          }
          toast({
            title: "Instructions refusées",
            description: res.error ?? "Réponse inattendue du service.",
            variant: "destructive",
          });
          return false;
}

interface DepsChargement {
  setPresets: Dispatch<SetStateAction<SystemPromptPreset[]>>;
  setCustomInstructions: Dispatch<SetStateAction<string | null>>;
  setCustomMaxChars: Dispatch<SetStateAction<number>>;
}

/** Ack `system-prompts:list` : la bibliothèque remplace l'affichée. */
function surPresets(setPresets: Dispatch<SetStateAction<SystemPromptPreset[]>>) {
  return (res: { presets?: SystemPromptPreset[] } | null): void => {
    if (Array.isArray(res?.presets)) setPresets(res.presets);
  };
}

/** Ack `custom-instructions:get` : texte global et sa limite. */
function surInstructions(deps: Omit<DepsChargement, "setPresets">) {
  const { setCustomInstructions, setCustomMaxChars } = deps;
  return (res: { value?: string; maxChars?: number } | null): void => {
    if (typeof res?.value === "string") setCustomInstructions(res.value);
    if (typeof res?.maxChars === "number") setCustomMaxChars(res.maxChars);
  };
}

/** Ack `system-prompt:get` : la garde anti-course (ack de A vs écran de B)
 *  vit ici, plus dans le hook. */
function surPromptConversation(
  annule: () => boolean,
  setPrompt: Dispatch<SetStateAction<ConversationPrompt | null>>
) {
  return (res: { prompt?: ConversationPrompt | null } | null): void => {
    if (annule()) return;
    if (res) setPrompt(res.prompt ?? null);
  };
}

/** Charge la bibliothèque de presets et les instructions globales. */
function rafraichirBibliotheque(deps: DepsChargement): void {
  const { setPresets, setCustomInstructions, setCustomMaxChars } = deps;
      // Revue M-8 : deux lectures bornées (8 s) — un service muet ne laisse
      // pas la bibliothèque et les instructions sur l'état précédent sans le dire.
      void emitAck<{ presets?: SystemPromptPreset[] }>("system-prompts:list").then(
        surPresets(setPresets)
      );
      void emitAck<{ value?: string; maxChars?: number }>("custom-instructions:get").then(
        surInstructions({ setCustomInstructions, setCustomMaxChars })
      );
}

export function useSystemPrompts(activeConversationId: string | null) {
  const { toast } = useToast();
  const [prompt, setPrompt] = useState<ConversationPrompt | null>(null);
  const [presets, setPresets] = useState<SystemPromptPreset[]>([]);
  const [customInstructions, setCustomInstructions] = useState<string | null>(
    null
  );
  /** Limite de caractères des instructions globales (renvoyée par le service). */
  const [customMaxChars, setCustomMaxChars] = useState<number>(4000);

  // Charge l'état à la connexion / au changement de conversation active.
  useEffect(() => {
    const socket = getSocket();
    const refresh = () =>
      rafraichirBibliotheque({ setPresets, setCustomInstructions, setCustomMaxChars });
    if (socket.connected) refresh();
    socket.on("connect", refresh);
    return () => {
      socket.off("connect", refresh);
    };
  }, []);

  // Prompt de la conversation active : chargé au changement (ack), suivi par
  // bus. Le reset passe par la clé d'effet : la valeur chargée du précédent id
  // ne fuit jamais vers la nouvelle conversation (guarded par comparaison).
  // Lot 3 (audit L3-3) : sans conversation active, le prompt de la PRÉCÉDENTE
  // restait affiché — remise à null pendant le rendu (motif React officiel
  // « adjust state when a prop changes » ; un setState synchrones dans un
  // effet est interdit par la règle react-hooks).
  const [lastActiveId, setLastActiveId] = useState<string | null>(null);
  if ((activeConversationId ?? null) !== lastActiveId) {
    setLastActiveId(activeConversationId ?? null);
    if (!activeConversationId) setPrompt(null);
  }
  useEffect(() => {
    if (!activeConversationId) return;
    // Revue P1-P7 : garde anti-course — l'ack lent de A n'écrase plus le
    // prompt affiché pour B quand l'utilisateur navigue vite A → B.
    let cancelled = false;
    // Revue M-8 : lecture bornée (8 s) — l'ack lent de A n'écrase plus le
    // prompt affiché pour B, et un service muet ne laisse pas l'ancien.
    void emitAck<{ prompt?: ConversationPrompt | null }>("system-prompt:get", {
      conversationId: activeConversationId,
    }).then(surPromptConversation(() => cancelled, setPrompt));
    return () => {
      cancelled = true;
    };
  }, [activeConversationId]);

  // Bus : prompt modifié depuis un autre client (broadcast du service).
  useEffect(() => {
    const socket = getSocket();
    const onPromptChanged = (p: {
      conversationId: string;
      prompt?: ConversationPrompt | null;
    }) => {
      if (p.conversationId === activeConversationId) {
        setPrompt(p.prompt ?? null);
      }
    };
    const onPresetsChanged = (p: { presets?: SystemPromptPreset[] } = {}) => {
      if (Array.isArray(p.presets)) setPresets(p.presets);
    };
    const onInstructionsChanged = (p: { value?: string } = {}) => {
      if (typeof p.value === "string") setCustomInstructions(p.value);
    };
    socket.on("system-prompt:changed", onPromptChanged);
    socket.on("system-prompts:changed", onPresetsChanged);
    socket.on("custom-instructions:changed", onInstructionsChanged);
    return () => {
      socket.off("system-prompt:changed", onPromptChanged);
      socket.off("system-prompts:changed", onPresetsChanged);
      socket.off("custom-instructions:changed", onInstructionsChanged);
    };
  }, [activeConversationId]);

  /** Définit le prompt de la conversation active (effet au prochain tour).
   *  Résout `null` en cas d'échec — l'appelant ne doit PAS considérer la
   *  valeur comme enregistrée ; la cause est toastée ici. */
  const savePrompt = useCallback(
    (
      content: string,
      presetTitle?: string | null
    ): Promise<ConversationPrompt | null> =>
      emitAck<{ prompt?: ConversationPrompt; error?: string }>("system-prompt:set", {
        conversationId: activeConversationId,
        content,
        presetTitle: presetTitle ?? null,
      }).then((res) => resoudreSauvegardePrompt(res, { setPrompt, toast })),
    [activeConversationId, toast]
  );

  /** Retire le prompt de la conversation active (toast sur tout échec). */
  const clearPrompt = useCallback(
    (): Promise<boolean> => {
      if (!activeConversationId) {
        toast({
          title: "Aucune conversation active",
          description: "Ouvrez une conversation pour retirer son prompt.",
          variant: "destructive",
        });
        return Promise.resolve(false);
      }
      return emitAck<{ ok?: boolean; error?: string }>("system-prompt:clear", {
        conversationId: activeConversationId,
      }).then((res) => resoudreRetraitPrompt(res, { setPrompt, toast }));
    },
    [activeConversationId, toast]
  );

  /** Crée un preset dans la bibliothèque (section Hermes du volet). */
  const createPreset = useCallback(
    (title: string, content: string): Promise<SystemPromptPreset | null> =>
      emitAck<{ preset?: SystemPromptPreset; error?: string }>("system-prompts:create", {
        title,
        content,
      }).then((res) => resoudreCreationPreset(res, { toast })),
    [toast]
  );

  /** Met à jour un preset existant. */
  const updatePreset = useCallback(
    (id: string, title: string, content: string): Promise<SystemPromptPreset | null> =>
      emitAck<{ preset?: SystemPromptPreset; error?: string }>("system-prompts:update", {
        id,
        title,
        content,
      }).then((res) => resoudreMajPreset(res, { toast })),
    [toast]
  );

  /** Supprime un preset de la bibliothèque. */
  const deletePreset = useCallback(
    (id: string): Promise<boolean> =>
      emitAck<{ ok?: boolean; error?: string }>("system-prompts:delete", { id }).then(
        (res) => resoudreSuppressionPreset(res, { toast })
      ),
    [toast]
  );

  /** Enregistre les instructions personnalisées globales (F-19). */
  const saveCustomInstructions = useCallback(
    (value: string): Promise<boolean> =>
      emitAck<{ ok?: boolean; error?: string }>("custom-instructions:set", { value }).then(
        (res) => resoudreInstructions(res, { setCustomInstructions, toast, value })
      ),
    [toast]
  );

  return {
    prompt,
    presets,
    customInstructions,
    customMaxChars,
    savePrompt,
    clearPrompt,
    createPreset,
    updatePreset,
    deletePreset,
    saveCustomInstructions,
  };
}
