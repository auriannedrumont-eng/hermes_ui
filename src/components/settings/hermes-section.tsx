// Section « Hermes » du volet Paramètres — report de la maquette (chantier 3
// lot 1, DESIGN-EPURE §81) : trois blocs repliables, un seul ouvert à la fois,
// « Model » ouvert à l'ouverture.
//   • Model — qui répond et avec quel effort, puis les lignes qui s'ouvrent
//     sur place : modèles auxiliaires, subagents, modèles de repli (chez le
//     moteur), prix des jetons (hermes-modele.tsx). Il remplace l'entrée
//     « Models » du rail, qui part ;
//   • Instructions — instructions personnalisées, bibliothèque de prompts
//     (hermes-instructions.tsx : les cartes F-11 et F-19 d'origine) ;
//   • Memory & context — mémoire, conversations longues (hermes-memoire.tsx :
//     les cartes F-18 et v2.4 d'origine).
// Chaque bloc annonce fermé ce qu'il règle (l'aperçu : « Model — glm-5.4 › »,
// « Instructions — Default › », « Memory & context — None saved · … › »).
// v2.6 : aucun bloc « à venir » décoratif — ne se montre que ce qui est livré.
//
// Lot 2 (DESIGN-EPURE §82) : quatre blocs de plus, lus et écrits CHEZ LE MOTEUR
// (use-reglages-cles) — rien ne vit dans le registre de l'app :
//   • Capabilities — web, images, navigateur, terminal & fichiers, et la porte
//     « Tool access » : tous les groupes d'outils du moteur (hermes-capacites.tsx) ;
//   • Permissions — commandes risquées, règles, copies de sécurité
//     (hermes-permissions.tsx) ;
//   • Privacy — données personnelles, métriques, supervision, réseau local
//     (hermes-vie-privee.tsx) ;
//   • Limits — courses, boucles, sorties, fichiers de contexte, worktrees
//     (hermes-limites.tsx).
// Les quatre sont repliés à l'ouverture (l'aperçu aussi).
//
// Lot 3 (DESIGN-EPURE §83) : trois blocs de plus —
//   • Automation — les tâches planifiées du moteur et leur course
//     (hermes-automatisation.tsx), lues et écrites chez lui ;
//   • Profiles — les profils du moteur, l'archive, les sessions des autres
//     agents (hermes-profils.tsx) ; l'entrée « Profiles » du rail part, et
//     les presets de l'app gardent leur entrée propre (« Presets ») ;
//   • Engine — la carte du moteur, TELLE QUELLE, sortie de System
//     (hermes-moteur.tsx : son titre annonce l'état avant que la carte
//     soit montée).
"use client";

import { useEffect, useState } from "react";
import { Accordion } from "@/components/ui/accordion";
import { Pli } from "@/components/settings/plis";
import { HermesModele } from "@/components/settings/hermes-modele";
import { InstructionsHermes, annonceInstructions } from "@/components/settings/hermes-instructions";
import { MemoireContexte, annonceMemoire, etatCompression } from "@/components/settings/hermes-memoire";
import { HermesCapacites, annonceCapacites } from "@/components/settings/hermes-capacites";
import { HermesPermissions, annoncePermissions } from "@/components/settings/hermes-permissions";
import { HermesViePrivee, annonceViePrivee } from "@/components/settings/hermes-vie-privee";
import { HermesLimites, annonceLimites } from "@/components/settings/hermes-limites";
import { HermesAutomatisation, annonceAutomation } from "@/components/settings/hermes-automatisation";
import { HermesProfils, annonceProfils } from "@/components/settings/hermes-profils";
import { AgentMotorCard } from "@/components/settings/agent-motor-card";
import { annonceMoteur, useEtatMoteur } from "@/components/settings/hermes-moteur";
import { useReglagesCles } from "@/hooks/use-reglages-cles";
import { useAutomatisation } from "@/hooks/use-automatisation";
import type { MemoryState, ModelOption, SystemPromptPreset } from "@/lib/chat-types";
import { onSettingsChanged } from "@/lib/settings";

interface HermesSectionProps {
  presets: SystemPromptPreset[];
  customInstructions: string | null;
  customMaxChars: number;
  memory: MemoryState | null;
  onCreatePreset: (title: string, content: string) => Promise<SystemPromptPreset | null>;
  onUpdatePreset: (id: string, title: string, content: string) => Promise<SystemPromptPreset | null>;
  onDeletePreset: (id: string) => Promise<boolean>;
  onSaveCustomInstructions: (value: string) => Promise<boolean>;
  onSetMemoryEnabled: (enabled: boolean) => Promise<boolean>;
  onSetMemoryAuto: (autoLearn: boolean) => Promise<boolean>;
  onSaveMemoryNotes: (value: string) => Promise<boolean>;
  /** Fenêtre du modèle sélectionné (carte Conversations longues) et lignes de
   *  modèles du bloc Model. */
  models: ModelOption[];
  selectedModel: string | null;
  /** true = l'agent Hermes est branché (mode gateway) : instructions et
   *  mémoire partent à l'agent (voir hermes-instructions.tsx). */
  engineGateway: boolean;
  /** État RÉEL de la socket vers le service : la carte du moteur (bloc
   *  Engine) et son titre suivent ce flux. */
  connected?: boolean;
  /** Carte du moteur (bloc Engine) : navigation vers la page Stockage. */
  onNavigateStorage?: () => void;
  /** Carte du moteur (bloc Engine) : branchement d'une gateway distante. */
  onConnectGateway?: (url: string, token?: string) => Promise<{ ok: boolean; error?: string }>;
  /** Le bloc à ouvrir d'abord, quand une autre entrée ou la loupe mène ici
   *  (« Web search » de Tools & extensions → Capabilities). Une demande
   *  nouvelle ouvre son pli, même entrée déjà ouverte ; un passage par le rail
   *  efface la demande, le pli ouvert reste. */
  blocInitial?: string;
}

/** Les blocs de l'entrée, par l'id de leur pli. */
const BLOCS_HERMES = [
  "model",
  "instructions",
  "memoire",
  "capacites",
  "permissions",
  "vie-privee",
  "limites",
  "automation",
  "profils",
  "moteur",
];

/** Le bloc ouvert d'abord : celui qu'un lien demande s'il existe, « Model » sinon. */
function blocDebut(demande: string | undefined): string {
  return demande && BLOCS_HERMES.includes(demande) ? demande : "model";
}

/** Une demande de bloc qui arrive alors que l'entrée est déjà ouverte (la
 *  loupe, depuis Hermes) : le pli demandé s'ouvre. L'état suit la prop dans un
 *  queueMicrotask (pas de setState synchrone dans le corps d'un effet). */
function useBlocDemande(blocInitial: string | undefined, setOuvert: (bloc: string) => void) {
  useEffect(() => {
    if (!blocInitial) return;
    queueMicrotask(() => setOuvert(blocDebut(blocInitial)));
  }, [blocInitial, setOuvert]);
}

export function HermesSection({
  presets,
  customInstructions,
  customMaxChars,
  memory,
  onCreatePreset,
  onUpdatePreset,
  onDeletePreset,
  onSaveCustomInstructions,
  onSetMemoryEnabled,
  onSetMemoryAuto,
  onSaveMemoryNotes,
  models,
  selectedModel,
  engineGateway,
  connected = true,
  onNavigateStorage,
  onConnectGateway,
  blocInitial,
}: HermesSectionProps) {
  // Un seul bloc ouvert ; « Model » à l'ouverture (l'aperçu ouvre replié, sur
  // un écran déjà dense — ici le bloc tient lieu d'entrée « Models » partie),
  // sauf bloc demandé par un lien d'une autre entrée.
  const [ouvert, setOuvert] = useState(blocDebut(blocInitial));
  useBlocDemande(blocInitial, setOuvert);

  // Les quatre blocs du lot 2 : lus à l'ouverture de l'entrée et après chaque
  // geste, chez le moteur — un bloc fermé annonce pourtant son état.
  const reglages = useReglagesCles();
  // Lot 3 : les tâches et les profils du moteur, même discipline.
  const auto = useAutomatisation();
  // Lot 3 : l'état du moteur, pour le titre du bloc Engine.
  const { etat: etatMoteur, journal: journalMoteur } = useEtatMoteur();

  // Le registre change dans un bloc (compression, mémoire) : la valeur
  // annoncée par le bloc fermé se recalcule.
  const [rev, setRev] = useState(0);
  useEffect(() => onSettingsChanged(() => setRev((r) => r + 1)), []);
  void rev;

  const modele = models.find((m) => m.id === selectedModel)?.label ?? "Service model";

  return (
    <section>
      <h1 className="text-[19px] font-bold tracking-tight">Hermes</h1>

      <Accordion
        type="single"
        collapsible
        value={ouvert}
        onValueChange={(v) => setOuvert(v)}
        className="mt-6 w-full border-t"
      >
        <Pli id="model" titre="Model" valeur={modele}>
          <HermesModele models={models} selectedModel={selectedModel} />
        </Pli>
        <Pli
          id="instructions"
          titre="Instructions"
          valeur={annonceInstructions(customInstructions)}
        >
          <InstructionsHermes
            presets={presets}
            customInstructions={customInstructions}
            customMaxChars={customMaxChars}
            engineGateway={engineGateway}
            onCreatePreset={onCreatePreset}
            onUpdatePreset={onUpdatePreset}
            onDeletePreset={onDeletePreset}
            onSaveCustomInstructions={onSaveCustomInstructions}
          />
        </Pli>
        <Pli
          id="memoire"
          titre="Memory & context"
          valeur={annonceMemoire(memory, etatCompression())}
        >
          <MemoireContexte
            memory={memory}
            models={models}
            selectedModel={selectedModel}
            engineGateway={engineGateway}
            onSetMemoryEnabled={onSetMemoryEnabled}
            onSetMemoryAuto={onSetMemoryAuto}
            onSaveMemoryNotes={onSaveMemoryNotes}
          />
        </Pli>
        <Pli id="capacites" titre="Capabilities" valeur={annonceCapacites(reglages.groupes)}>
          <HermesCapacites reglages={reglages} />
        </Pli>
        <Pli id="permissions" titre="Permissions" valeur={annoncePermissions(reglages.valeurs)}>
          <HermesPermissions reglages={reglages} />
        </Pli>
        <Pli id="vie-privee" titre="Privacy" valeur={annonceViePrivee(reglages.valeurs)}>
          <HermesViePrivee reglages={reglages} />
        </Pli>
        <Pli id="limites" titre="Limits" valeur={annonceLimites(reglages.valeurs)}>
          <HermesLimites reglages={reglages} />
        </Pli>
        <Pli id="automation" titre="Automation" valeur={annonceAutomation(auto.taches)}>
          <HermesAutomatisation auto={auto} reglages={reglages} />
        </Pli>
        <Pli id="profils" titre="Profiles" valeur={annonceProfils(auto.moteur)}>
          <HermesProfils auto={auto} />
        </Pli>
        <Pli id="moteur" titre="Engine" valeur={annonceMoteur(etatMoteur, journalMoteur, connected)}>
          <AgentMotorCard connected={connected} onNavigateStorage={onNavigateStorage} onConnectGateway={onConnectGateway} />
        </Pli>
      </Accordion>
    </section>
  );
}
