"use client";

// Volet « Paramètres » — la fenêtre de l'aperçu posée sur le chat (panneau réel, lot 1b).
// Design de référence : /parametres-apercu (la bibliothèque fait foi pour tout ce qui se voit).
// Le dialogue (parametres-dialogue.tsx) couvre le chat d'un fond opaque et rend la bibliothèque
// (<Parametres>, src/app/parametres-apercu) sur la source réelle (reel/source-reelle.tsx) : cadre plein
// écran, rail collé au bord gauche, loupe, notes du bas — exactement l'aperçu. Le contenu des entrées reste
// ancien pendant la transition (lots 2 à 4) ; il lit ses données dans le contexte de la transition,
// avec les hooks et les props d'avant.
// Ici, la composition : le rafraîchissement des fournisseurs à l'ouverture, les données des anciennes
// sections, la navigation des anciennes pages Skills et Providers — leurs écrans à eux — et la chaîne
// Échap : loupe → écran ouvert → fermeture (02-panneau-reel-comportements.md §1).
//
// ── Ce qui reste des livraisons précédentes ────────────────────────────────
// Les props ignorées (engineProviders, chromeHeadless, gatewayUrl, gatewayConfigured,
// gatewayTokenSet) sont restées retirées (revue P1-P7) : les sections qui en ont besoin les
// relisent du hello elles-mêmes. `serverVersion` (pied du rail d'avant) et `webSearchAvailable`
// ne sont plus lus : l'aperçu n'affiche ni l'un ni l'autre ; gardés pour les appelants.

import { useCallback, useEffect, useRef } from "react";
import type {
  GatewayMode,
  MemoryState,
  ModelOption,
  Project,
  SystemPromptPreset,
} from "@/lib/chat-types";
import type { ProvidersApi } from "@/hooks/use-providers";
import { ParametresDialogue } from "@/components/settings/parametres-dialogue";
import { useNavigationPage } from "@/components/settings/page-entiere";
import { PanneauParametresReels } from "@/components/settings/reel/source-reelle";
import { ContexteDonneesTransition } from "@/components/settings/reel/transition/contexte";
import type { EtatParametres } from "@/app/parametres-apercu/parametres";

export interface PropsParametresReels {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: GatewayMode | null;
  connected: boolean;
  /** Catalogue vivant (service) pour la ligne « Modèle de conversation ». */
  models: ModelOption[];
  /** Modèle sélectionné (état du hook, source de vérité côté chat). */
  selectedModel: string | null;
  projects: Project[];
  /** Fournisseurs & extensions (use-providers). */
  api: ProvidersApi;
  /** Prompt système & instructions (use-system-prompts, F-11/F-19). */
  promptsApi: {
    presets: SystemPromptPreset[];
    customInstructions: string | null;
    customMaxChars: number;
    createPreset: (title: string, content: string) => Promise<SystemPromptPreset | null>;
    updatePreset: (id: string, title: string, content: string) => Promise<SystemPromptPreset | null>;
    deletePreset: (id: string) => Promise<boolean>;
    saveCustomInstructions: (value: string) => Promise<boolean>;
  };
  /** Mémoire utilisateur (use-memory, F-18). */
  memoryApi: {
    state: MemoryState | null;
    setEnabled: (enabled: boolean) => Promise<boolean>;
    setAuto: (autoLearn: boolean) => Promise<boolean>;
    saveNotes: (value: string) => Promise<boolean>;
  };
  /** Version du service (hello) — plus affichée dans l'aperçu ; gardée pour les appelants. */
  serverVersion?: string | null;
  /** v0.3.3 — révision disponible sur GitHub : point d'alerte sur System. */
  updateAvailable?: string | null;
  /** v2.4 (section Système) — sondes réelles du hello. */
  appRevision?: string | null;
  /** Branche/débranche la gateway (section Système). */
  onConnectGateway?: (
    url: string,
    token?: string
  ) => Promise<{ ok: boolean; error?: string }>;
  /** v2.4 — plus lu depuis le report (§84) : l'état de la recherche web se lit dans
   *  Hermes › Capabilities. Gardé pour les appelants. */
  webSearchAvailable?: boolean;
}

export function SettingsPanel({
  open,
  onOpenChange,
  mode,
  connected,
  models,
  selectedModel,
  projects,
  api,
  promptsApi,
  memoryApi,
  updateAvailable = null,
  appRevision = null,
  onConnectGateway,
}: PropsParametresReels) {
  // L'état de la bibliothèque, lu par Échap : Radix l'attrape au document avant React — la loupe
  // et l'écran ouvert s'y reconnaissent pour remonter d'un cran au lieu de fermer.
  const navigationRef = useRef<EtatParametres | null>(null);
  // La note d'un geste des anciennes pages se dit en bas du volet, par la bibliothèque (elle s'efface seule).
  const dire = useCallback((message: string) => navigationRef.current?.outils.confirmer(message), []);
  // Les écrans des anciennes pages Skills et Providers (fiche, « Upload ») : Échap y remonte d'un cran.
  const navPage = useNavigationPage(dire);
  // L'agent Hermes est branché (mode gateway) : ses gestes s'écrivent chez lui.
  const engineGateway = connected && mode === "gateway";

  // À l'ouverture : rafraîchit fournisseurs & extensions (données serveur).
  // Correctif 2026-11-19 (6), suite M-1 : la dépendance `api` re-déclenchait
  // l'effet à CHAQUE changement d'identité de l'objet — or les réponses du
  // service recréent les tableaux (nouvelles références, contenu identique)
  // à chaque refresh, donc `api` changeait à chaque réponse et le cycle
  // se réarmait seul : refresh → réponse → nouvel `api` → refresh… en boucle
  // infinie tant que le volet était ouvert (3 requêtes socket par cycle,
  // ~10 % CPU en continu, constat « ça monte dès qu'on touche un onglet »).
  // Seule la TRANSITION fermé→ouvert doit rafraîchir : `api` est une
  // référence stable (useMemo du hook, actions useCallback) et le volet lit
  // l'état courant par abonnement — il n'a pas besoin d'être re-déclenché.
  // (Le ref s'aligne dans un effet, jamais pendant le rendu — règle
  // react-hooks/refs.)
  const apiRef = useRef(api);
  useEffect(() => {
    apiRef.current = api;
  }, [api]);
  useEffect(() => {
    if (open) apiRef.current.refresh();
    // (deps volontairement sans `api` : cf. commentaire ci-dessus)
  }, [open]);

  // Échap, avant que Radix ne referme : la recherche ouverte se referme la première (le clavier
  // revient au champ) ; puis l'écran ouvert de la bibliothèque, puis celui d'une ancienne page —
  // chacun remonte d'un cran ; sinon le dialogue se referme, comme la croix.
  const { ecran: ecranPage, retour: retourPage } = navPage;
  const surEscape = useCallback(
    (e: KeyboardEvent) => {
      const nav = navigationRef.current;
      if (nav?.recherche.vue) {
        e.preventDefault();
        nav.recherche.fermer();
        return;
      }
      if (nav?.ecranOuvert) {
        e.preventDefault();
        nav.retour();
        return;
      }
      if (ecranPage) {
        e.preventDefault();
        retourPage();
      }
    },
    [ecranPage, retourPage]
  );

  return (
    <ParametresDialogue open={open} onOpenChange={onOpenChange} onEscapeKeyDown={surEscape}>
      <ContexteDonneesTransition.Provider
        value={{
          mode,
          connected,
          models,
          selectedModel,
          projects,
          api,
          promptsApi,
          memoryApi,
          updateAvailable,
          appRevision,
          onConnectGateway,
          engineGateway,
          navPage,
          onRetour: () => onOpenChange(false),
        }}
      >
        <PanneauParametresReels navigationRef={navigationRef} />
      </ContexteDonneesTransition.Provider>
    </ParametresDialogue>
  );
}
