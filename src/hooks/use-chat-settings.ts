// Hook réglages du compositeur — extrait de use-hermes-chat.ts (découpage
// 2026-11, FORK.md §10) : modèles, effort, mode expert (F-22), autorisations,
// recherche web (F-09/F-12) et le bus hermes-ui:settings-changed. L'état et
// les refs vivent ici ; l'orchestrateur re-expose les mêmes identifiants.
// Les MODELS sont chargés par l'orchestrateur (fetchModels suit onConnect) :
// ce hook fournit l'état et les setters.
"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";
import {
  deleteClientSetting,
  onSettingsChanged,
  ouDefaut,
  readClientSetting,
  writeClientSetting,
} from "@/lib/settings";
import type {
  ExpertSettings,
  ModelOption,
  ModelsResult,
  PermissionsMode,
} from "@/lib/chat-types";

const MODEL_SETTING_KEY = "hermes.model"; // registre des réglages (FORK.md §6)
/** Fournisseur de la LIGNE choisie pour `hermes.model` (slug du moteur).
 *  Deux surfaces peuvent servir le même identifiant (z.ai standard / coding) :
 *  cette clé dit LAQUELLE l'utilisateur a cliquée (05/12). */
const MODEL_PROVIDER_KEY = "hermes.model.provider";
const EFFORT_SETTING_KEY = "hermes.reasoning.effort";
const PERMISSIONS_SETTING_KEY = "hermes.permissions.mode";
// Mode expert (F-22) — registre des réglages (FORK.md §6)
const EXPERT_TEMPERATURE_KEY = "hermes.expert.temperature";
const EXPERT_MAX_TOKENS_KEY = "hermes.expert.maxTokens";
const EXPERT_SEED_KEY = "hermes.expert.seed";

// ── Feuilles de useChatSettings (audit CRAP 2026-11, P4-w) : corps VERBATIM
// découpés du HEAD ; les setters du bus arrivent par un objet `deps` déstructuré
// sous le MÊME nom, les autres valeurs sont des paramètres.

/** Réglages expert persistés (champs absents = valeur par défaut). */
function lireExpertPersiste(): ExpertSettings {
    // Mode expert (F-22) : champs individuels, absents = défaut du fournisseur.
    // Revue M-10 : le lecteur rend `number | undefined` (une clé absente du
    // registre n'est plus déguisée en valeur typée) — seul un nombre
    // effectivement lu devient un champ.
    const savedTemperature = readClientSetting<number>(EXPERT_TEMPERATURE_KEY);
    const savedMaxTokens = readClientSetting<number>(EXPERT_MAX_TOKENS_KEY);
    const savedSeed = readClientSetting<number>(EXPERT_SEED_KEY);
    return {
      ...(typeof savedTemperature === "number" ? { temperature: savedTemperature } : {}),
      ...(typeof savedMaxTokens === "number" ? { maxTokens: savedMaxTokens } : {}),
      ...(typeof savedSeed === "number" ? { seed: savedSeed } : {}),
    };
}

/** Applique un réglage expert venu du bus : chaque champ vit sa clé (null = retiré). */
function fusionnerReglageExpert(prev: ExpertSettings, key: string, value: unknown): ExpertSettings {
          const next = { ...prev };
          if (key === EXPERT_TEMPERATURE_KEY)
            next.temperature = typeof value === "number" ? value : undefined;
          if (key === EXPERT_MAX_TOKENS_KEY)
            next.maxTokens = typeof value === "number" ? value : undefined;
          if (key === EXPERT_SEED_KEY)
            next.seed = typeof value === "number" ? value : undefined;
          return next;
}

/** Réglages modifiés depuis le sheet Paramètres (hermes-ui:settings-changed). */
function appliquerReglageReglages(
  key: string,
  value: unknown,
  deps: {
    setSelectedModelState: Dispatch<SetStateAction<string | null>>;
    setEffortState: Dispatch<SetStateAction<string | null>>;
    setPermissionsMode: Dispatch<SetStateAction<PermissionsMode>>;
    setExpertState: Dispatch<SetStateAction<ExpertSettings>>;
    setWebSearchState: Dispatch<SetStateAction<boolean>>;
  }
): void {
  const { setSelectedModelState, setEffortState, setPermissionsMode, setExpertState, setWebSearchState } = deps;
      if (key === MODEL_SETTING_KEY && typeof value === "string") {
        setSelectedModelState(value);
      } else if (key === EFFORT_SETTING_KEY && typeof value === "string") {
        setEffortState(value);
      } else if (key === PERMISSIONS_SETTING_KEY) {
        setPermissionsMode(value === "auto" ? "auto" : "ask");
      } else if (
        key === EXPERT_TEMPERATURE_KEY ||
        key === EXPERT_MAX_TOKENS_KEY ||
        key === EXPERT_SEED_KEY
      ) {
        // Mode expert (F-22) : chaque champ vit sa clé (null = retiré)
        setExpertState((prev) => fusionnerReglageExpert(prev, key, value));
      } else if (key === "hermes.tools.web") {
        // v2.4 : appliqué par un profil — la bascule du composer suit en direct.
        setWebSearchState(value === true);
      }
}

/** Cran d'effort résolu pour l'échelle du modèle choisi (standard > medium > milieu). */
function cranEffortPourEchelle(
  models: ModelOption[],
  selectedModel: string | null,
  effort: string | null
): string | null {
    if (!models.length || !selectedModel) return effort;
    const model = models.find((m) => m.id === selectedModel);
    if (!model) return effort;
    const scale = model.efforts?.length ? model.efforts : ["off", "low", "medium", "high", "max"];
    if (effort && scale.includes(effort)) return effort;
    return (
      scale.find((e) => e === "standard") ??
      scale.find((e) => e === "medium") ??
      scale[Math.floor((scale.length - 1) / 2)] ??
      effort
    );
}

/** Persiste le cran résolu (comparé à la valeur PERSISTÉE, B17). */
function persisterCranEffort(
  effortResolvedFor: string | null,
  effortForScale: string | null
): void {
    if (effortResolvedFor === null) return; // premier rendu : rien à écrire
    if (effortForScale == null) return;
    // Revue P1-P7 (B17) : comparer à l'état `effort` était TOUJOURS faux à
    // ce stade — le setState du rendu (effortForScale) re-rend AVANT les
    // effets : effort === effortForScale, writeClientSetting ne partait
    // jamais et le cran résolu n'était jamais persisté. La comparaison se
    // fait contre la valeur PERSISTÉE (localStorage).
    if (readClientSetting<string>(EFFORT_SETTING_KEY) !== effortForScale) {
      writeClientSetting(EFFORT_SETTING_KEY, effortForScale);
    }
}

export function useChatSettings() {
  const [models, setModels] = useState<ModelOption[]>([]);
  const [modelsSource, setModelsSource] = useState<ModelsResult["source"] | null>(null);
  const [selectedModel, setSelectedModelState] = useState<string | null>(() =>
    ouDefaut(readClientSetting<string | null>(MODEL_SETTING_KEY), null)
  );
  /** Fournisseur de la LIGNE choisie (slug du moteur) — null = inconnu
   *  (sélection venue d'un écran qui ne connaît que l'id) : le moteur décide. */
  const [selectedProvider, setSelectedProviderState] = useState<string | null>(() =>
    ouDefaut(readClientSetting<string | null>(MODEL_PROVIDER_KEY), null)
  );
  /** Effort de raisonnement (valeur brute du fournisseur, persisté). */
  const [effort, setEffortState] = useState<string | null>(() =>
    ouDefaut(readClientSetting<string>(EFFORT_SETTING_KEY), null)
  );
  // ── Mode expert (F-22) : température, plafond de sortie, graine ─────
  /** Réglages expert persistés (champs absents = valeur par défaut). */
  const [expert, setExpertState] = useState<ExpertSettings>(lireExpertPersiste);
  /** Autorisations : reset sur « ask » à chaque session — jamais restauré. */
  const [permissionsMode, setPermissionsMode] = useState<PermissionsMode>("ask");
  /** F-09/F-12 — recherche web du tour (Tavily/Exa), persistée (hermes.tools.web). */
  const [webSearch, setWebSearchState] = useState<boolean>(
    () => readClientSetting<boolean>("hermes.tools.web") === true
  );
  const webSearchRef = useRef(webSearch);
  const selectedModelRef = useRef<string | null>(null);
  const selectedProviderRef = useRef<string | null>(null);
  const effortRef = useRef<string | null>(null);
  const expertRef = useRef<ExpertSettings>({});
  const permissionsRef = useRef<PermissionsMode>("ask");

  // Synchronise les refs (lecture seule côté handlers d'événements)
  useEffect(() => {
    selectedModelRef.current = selectedModel;
  }, [selectedModel]);

  useEffect(() => {
    selectedProviderRef.current = selectedProvider;
  }, [selectedProvider]);

  useEffect(() => {
    effortRef.current = effort;
  }, [effort]);

  useEffect(() => {
    expertRef.current = expert;
  }, [expert]);

  useEffect(() => {
    permissionsRef.current = permissionsMode;
  }, [permissionsMode]);

  useEffect(() => {
    webSearchRef.current = webSearch;
  }, [webSearch]);

  // Sélection persistée (registre des réglages, cf. FORK.md §6) : relue
  // paresseusement à l'initialisation (pas d'effet de relecture — les valeurs
  // du registre ne changent pas entre le montage et le premier rendu).
  // Les setters restent exposés : les effets ci-dessous (bus Paramètres)
  // et l'échelle d'effort écrivent par-dessus à la demande.

  // Autorisations : reset explicite sur « ask » à chaque session (spec) —
  // la persistance viendra plus tard de la page de paramètres.
  useEffect(() => {
    writeClientSetting(PERMISSIONS_SETTING_KEY, "ask");
  }, []);

  // ── Application immédiate : réglages modifiés depuis le sheet Paramètres ─
  // (modèle, effort, permissions — le bus hermes-ui:settings-changed, FORK.md §7.4)
  useEffect(() => {
    return onSettingsChanged(({ key, value }) =>
      appliquerReglageReglages(key, value, {
        setSelectedModelState,
        setEffortState,
        setPermissionsMode,
        setExpertState,
        setWebSearchState,
      })
    );
  }, []);

  /** Sélection d'une LIGNE du sélecteur : l'id ET son fournisseur partent
   *  ensemble (deux surfaces peuvent servir le même id — z.ai standard /
   *  coding). Provider absent (écran qui ne connaît que l'id) → la clé
   *  persistée est effacée : le moteur décide, comportement historique. */
  const setSelectedModel = useCallback((id: string, provider?: string | null) => {
    const p = typeof provider === "string" && provider.trim() ? provider.trim() : null;
    setSelectedModelState(id);
    writeClientSetting(MODEL_SETTING_KEY, id);
    setSelectedProviderState(p);
    if (p) writeClientSetting(MODEL_PROVIDER_KEY, p);
    else deleteClientSetting(MODEL_PROVIDER_KEY);
  }, []);

  /** Effort de raisonnement : valeur brute du fournisseur, persistée. */
  const setEffort = useCallback((e: string) => {
    setEffortState(e);
    writeClientSetting(EFFORT_SETTING_KEY, e);
  }, []);

  /** Mode expert (F-22) : fusionne et persiste champ par champ (undefined
   *  = retiré : la clé localStorage est EFFACÉE — pas écrite à null, sinon
   *  Number(null) persisterait 0 et la valeur « reviendrait » au rechargement). */
  const setExpert = useCallback((patch: Partial<ExpertSettings>) => {
    setExpertState((prev) => {
      const next = { ...prev, ...patch };
      // Champ présent → écrit ; champ retiré → suppression de la clé
      // (retour au défaut du fournisseur à la relecture).
      const persist = (key: string, v: number | undefined) => {
        if (v === undefined) deleteClientSetting(key);
        else writeClientSetting(key, v);
      };
      persist(EXPERT_TEMPERATURE_KEY, next.temperature);
      persist(EXPERT_MAX_TOKENS_KEY, next.maxTokens);
      persist(EXPERT_SEED_KEY, next.seed);
      return next;
    });
  }, []);

  /** Autorisations : armement explicite — jamais silencieux. */
  const changePermissions = useCallback((mode: PermissionsMode) => {
    setPermissionsMode(mode);
    writeClientSetting(PERMISSIONS_SETTING_KEY, mode);
  }, []);

  // L'échelle d'effort est portée par le modèle : quand le modèle change et
  // que l'effort courant n'existe pas dans la nouvelle échelle, on retombe
  // sur le cran équivalent le plus proche (standard > medium > milieu).
  // Synchronisation au rendu (pas d'effet) : le cran résolu EST l'état dérivé.
  const effortForScale = useMemo(
    () => cranEffortPourEchelle(models, selectedModel, effort),
    [models, selectedModel, effort]
  );
  // (audit 2026-11-21) La ref qui part dans chat:send / chat:regenerate /
  // message:edit suit TOUJOURS le cran résolu AFFICHÉ — jamais le brut
  // obsolète (l'UI montrait « medium », le tour partait avec « minimal »).
  useEffect(() => {
    effortRef.current = effortForScale;
  }, [effortForScale]);
  // Le cran résolu devient aussi l'état : motif React officiel « adjust
  // state on prop change » (re-render immédiat pendant le rendu, pas
  // d'effet — la ref, elle, est synchronisée par l'effet ci-dessus).
  const [effortResolvedFor, setEffortResolvedFor] = useState<string | null>(null);
  const effortSignature = `${selectedModel ?? ""}|${effort ?? ""}`;
  if (effortResolvedFor !== effortSignature) {
    setEffortResolvedFor(effortSignature);
    if (effortForScale !== effort && effortForScale != null) {
      setEffortState(effortForScale);
    }
  }
  // Persistance DÉPLACÉE hors du rendu (revue 95) : writeClientSetting
  // émettait un CustomEvent SYNCHRONE depuis le corps du rendu — les
  // composants écoutant cet événement font setState pendant le rendu
  // en cours (interdit React, source de « Cannot update a component
  // while rendering a different component »). L'effet ne part que sur
  // CHANGEMENT du cran résolu, exactement quand l'ancien code écrivait.
  useEffect(() => {
    persisterCranEffort(effortResolvedFor, effortForScale);
  }, [effortResolvedFor, effortForScale]);

  /** F-09/F-12 — bascule la recherche web du tour (persistée hermes.tools.web). */
  const toggleWebSearch = useCallback(() => {
    setWebSearchState((v) => {
      const next = !v;
      writeClientSetting("hermes.tools.web", next);
      return next;
    });
  }, []);

  return {
    models,
    setModels,
    modelsSource,
    setModelsSource,
    selectedModel,
    selectedModelRef,
    selectedProvider,
    selectedProviderRef,
    setSelectedModelState,
    effort: effortForScale,
    effortRef,
    expert,
    expertRef,
    permissionsMode,
    permissionsRef,
    webSearch,
    webSearchRef,
    setSelectedModel,
    setEffort,
    setExpert,
    changePermissions,
    toggleWebSearch,
  };
}
