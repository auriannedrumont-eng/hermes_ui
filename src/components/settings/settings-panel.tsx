"use client";

// Volet « Paramètres » v4 — remplace le sheet 460 px de la phase 1.
// Design de référence : design/maquette-parametres-v4.html (la maquette
// fait foi) : volet gauche ~860 px ancré (plein écran < 1100 px),
// navigation par rail, pastilles comme seule langue d'état, descriptions
// simples sous les libellés.
//
// v2.6 — rail à 9 sections : Outils + Extensions + Skills fusionnées
// (« Outils & extensions », ajout unifié par nom ou adresse), listes
// limitées à ce qui est réellement installé (les fournisseurs de modèles
// gardent leur catalogue), statut du moteur affiché en pied de volet une
// seule fois.
//
// Sections livrées : Interface (registres client, effet immédiat),
// Modèles (catalogue vivant du service + tarifs), Fournisseurs / Clés de
// services (porte-clés, test réel), Chats web, Outils & extensions
// (ajout unifié), Hermes (presets + instructions + mémoire +
// conversations longues), Profils et Système (statuts et sondes réels,
// jamais simulés ; le moteur reste verrouillé « gateway »).
// ── Report de la maquette (26/12, chantier 3 lot 1 — DESIGN-EPURE §81) ─────
// L'entrée « Models » part du rail : son contenu vit dans le bloc « Model » de
// l'entrée Hermes (hermes-section.tsx → hermes-modele.tsx), avec les modèles
// auxiliaires, les subagents et les modèles de repli, lus et écrits chez le
// moteur. « Profiles » reste jusqu'au lot 3.
// ── Le volet ─────────────────────────────────────────────────────────
// Lot audit 2026-11-21 : nettoyage du code mort — les imports non utilisés
// (useTheme, getSocket, Select, Slider, Segmented, Switch,
// readClientSetting), le EFFORT_LABELS dupliqué (la source est dans
// hermes-modele) et le SettingRow jamais rendu (chaque section a sa copie
// ; GeneralPane exporte celle de référence).

// Revue P1-P7 : nettoyage du code mort — les imports jamais utilisés
// (getSettingDef, onSettingsChanged, readClientSetting, writeClientSetting,
// GENERIC_EFFORTS, PRICING_KEY, PricingMap, parseModelLabel, useModelPricing,
// getSocket) sont retirés ; les props ignorées (engineProviders,
// chromeHeadless, gatewayUrl, gatewayConfigured, gatewayTokenSet) aussi —
// les sections qui en ont besoin les relisent du hello elles-mêmes.
// ── Deux contenances (2026-12, panneau réel lot 1 — DESIGN-EPURE §31) ──────
// Skills et Providers vivent en PAGE ENTIÈRE : parametres-dialogue.tsx passe
// le même dialogue à tout l'écran, page-entiere.tsx porte leur contenu ; les
// autres entrées restent dans le volet de 860 px. La liste des entrées vit dans
// entrees.ts ; le rail (rail-sections.tsx) et le pied (pied-volet.tsx) sont
// les mêmes des deux côtés. Décision « page entière » : DESIGN-EPURE §24.
// ── Lot 2 (DESIGN-EPURE §32) ────────────────────────────────────────────────
// La page a ses écrans à elle (fiche d'un objet, « Upload ») : leur navigation
// vit dans useNavigationPage (page-entiere.tsx) — Échap y remonte d'un cran
// avant de fermer le dialogue, et la note d'un geste se lit au pied.

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ModesSection } from "@/components/settings/modes-section";
import type {
  GatewayMode,
  MemoryState,
  ModelOption,
  Project,
  SystemPromptPreset,
} from "@/lib/chat-types";
import type { ProvidersApi } from "@/hooks/use-providers";
import { HermesSection } from "@/components/settings/hermes-section";
import { ToolsExtensionsSection } from "@/components/settings/outils-extensions-section";
import { ProfilesSection } from "@/components/settings/profiles-section";
import { SystemSection } from "@/components/settings/system-section";
import { StorageSection } from "@/components/settings/storage-section";
import { GeneralPane } from "@/components/settings/interface-section";
import { AppearancePane } from "@/components/settings/appearance-section";
import { ConversationsPane } from "@/components/settings/conversations-section";
import {
  enPageEntiere,
  estSection,
  type SectionId,
  type SectionIdVolet,
} from "@/components/settings/entrees";
import { ParametresDialogue } from "@/components/settings/parametres-dialogue";
import { RailSections } from "@/components/settings/rail-sections";
import { PiedVolet } from "@/components/settings/pied-volet";
import { PageEntiere, useNavigationPage } from "@/components/settings/page-entiere";
import { useSkills } from "@/hooks/use-skills";

interface SettingsPanelProps {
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
  /** Version du service (hello) — pied du rail. */
  serverVersion?: string | null;
  /** v0.3.3 — révision disponible sur GitHub : badge orange sur
   *  l'onglet Système (l'utilisateur voit SANS ouvrir la section). */
  updateAvailable?: string | null;
  /** v2.4 (section Système) — sondes réelles du hello. */
  appRevision?: string | null;
  /** Branche/débranche la gateway (section Système). */
  onConnectGateway?: (
    url: string,
    token?: string
  ) => Promise<{ ok: boolean; error?: string }>;
  /** v2.4 (section Outils) — même calcul que la bascule « Web » du composer.
   *  Plus lu par le volet depuis le report (§84) : l'état de la recherche web
   *  se lit dans Hermes › Capabilities. Gardé pour les appelants. */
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
  serverVersion,
  updateAvailable = null,
  appRevision = null,
  onConnectGateway,
}: SettingsPanelProps) {
  const [section, setSection] = useState<SectionId>("interface");
  // Le bloc d'Hermes demandé par un lien d'une autre entrée (« Web search » de
  // Tools & extensions → Capabilities) ; un passage par le rail l'efface.
  const [blocHermes, setBlocHermes] = useState<string | undefined>(undefined);
  // L'agent Hermes est branché (mode gateway) : ses gestes s'écrivent chez lui.
  const engineGateway = connected && mode === "gateway";
  // Les entrées en page entière prennent tout l'écran ; les autres tiennent
  // dans le volet de 860 px (DESIGN-EPURE §30–§31).
  const page = enPageEntiere(section);
  // Les écrans d'une page entière (fiche, « Upload ») et la note de son pied.
  const nav = useNavigationPage(section);
  // Les skills se lisent chez le moteur (lot 3 : DESIGN-EPURE §33) ; le
  // service n'en garde aucune copie, la page les relit à chaque ouverture.
  const skills = useSkills(open && section === "skills", nav.dire);

  // Chaque OUVERTURE repart de la première section — jamais un retour à
  // la fermeture : la page entière redeviendrait le volet le temps de son
  // animation de sortie (motif « adjust state on prop change »).
  const [dejaOuvert, setDejaOuvert] = useState(open);
  if (open !== dejaOuvert) {
    setDejaOuvert(open);
    if (open) setSection("interface");
  }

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


  const isLocal = connected && mode !== "gateway";
  // Loi « une seule voix » (24/11) : sans gateway, aucune réponse n'arrive —
  // plus d'état « vos clés répondent » (les clés ne parlent plus dans le chat).
  const extUpdate = api.extensions.some((e) => e.updateAvailable);

  // Navigation interne des Paramètres (liens croisés des sections v2.4) : une
  // entrée en page entière fait prendre à la page tout l'écran, une entrée du
  // volet ramène le volet — liens et rail suivent la même règle.
  const goto = (id: string, bloc?: string) => {
    if (estSection(id)) {
      setBlocHermes(bloc);
      setSection(id);
    }
  };

  // Une entrée, un panneau : la table remplace l'aiguillage (report de la
  // maquette, §78 — le lot 2 ajoute Appearance et Conversations). Une entrée
  // du volet manquante est une erreur de type, pas un écran vide ; les pages
  // entières (Skills, Providers) ne passent pas par ici.
  const panneaux: Record<SectionIdVolet, ReactNode> = {
    interface: <GeneralPane />,
    appearance: <AppearancePane />,
    conversations: <ConversationsPane projects={projects} onNavigate={goto} />,
    modes: <ModesSection models={models} connected={connected} />,
    outils: (
      <ToolsExtensionsSection
        onNavigate={goto}
        api={api}
        engineOn={engineGateway}
      />
    ),
    hermes: (
      <HermesSection
        blocInitial={blocHermes}
        presets={promptsApi.presets}
        customInstructions={promptsApi.customInstructions}
        customMaxChars={promptsApi.customMaxChars}
        onCreatePreset={promptsApi.createPreset}
        onUpdatePreset={promptsApi.updatePreset}
        onDeletePreset={promptsApi.deletePreset}
        onSaveCustomInstructions={promptsApi.saveCustomInstructions}
        memory={memoryApi.state}
        onSetMemoryEnabled={memoryApi.setEnabled}
        onSetMemoryAuto={memoryApi.setAuto}
        onSaveMemoryNotes={memoryApi.saveNotes}
        models={models}
        selectedModel={selectedModel}
        engineGateway={engineGateway}
        connected={connected}
        onNavigateStorage={() => goto("stockage")}
        onConnectGateway={onConnectGateway}
      />
    ),
    profils: <ProfilesSection />,
    systeme: (
      <SystemSection appRevision={appRevision} updateAvailable={updateAvailable} />
    ),
    // v0.3.0 : page Stockage — explorateur des documents générés
    // (liste intégrale, groupement client, undo 7 s — spec §4).
    stockage: <StorageSection onNavigatePrivacy={() => goto("hermes", "vie-privee")} />,
  };

  const pane = () => (enPageEntiere(section) ? null : panneaux[section]);

  return (
    <ParametresDialogue
      page={page}
      open={open}
      onOpenChange={onOpenChange}
      onEscapeKeyDown={nav.surEscape}
    >
      <RailSections
        section={section}
        choisir={goto}
        ouvrirBloc={(bloc) => goto("hermes", bloc)}
        extUpdate={extUpdate}
        updateAvailable={updateAvailable}
        serverVersion={serverVersion}
      />

      {/* ── Contenu ──────────────────────────────────────────────── */}
      {/* min-h-0 : sous 1100 px le rail passe en haut et la colonne devient un enfant
          de flex-col — sans elle, sa hauteur minimale est celle de son contenu :
          la zone ne défile plus et le pied sort de l'écran (mesuré à 900 et 375 px). */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col pt-4 min-[1100px]:pt-0">

        <div
          key={section}
          className="min-h-0 flex-1 animate-in fade-in overflow-y-auto overscroll-contain px-5 pt-2 pb-8 duration-150 min-[1100px]:px-[34px] min-[1100px]:pt-[26px] min-[1100px]:pb-[70px]"
        >
          {page ? (
            <PageEntiere
              section={section}
              api={api}
              skills={skills}
              engineOn={connected && mode === "gateway"}
              nav={nav}
              onRetour={() => onOpenChange(false)}
            />
          ) : (
            pane()
          )}
        </div>

        {/* Pied : état du moteur + modifications en attente (v4) ; la note
            d'un geste de la page entière (lot 2) */}
        <PiedVolet isLocal={isLocal} pendingEngineCount={api.pendingEngineCount} note={nav.note} />
      </div>
    </ParametresDialogue>
  );
}
