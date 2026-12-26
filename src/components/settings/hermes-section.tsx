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
"use client";

import { useEffect, useState } from "react";
import { Accordion } from "@/components/ui/accordion";
import { Pli } from "@/components/settings/plis";
import { HermesModele } from "@/components/settings/hermes-modele";
import { InstructionsHermes, annonceInstructions } from "@/components/settings/hermes-instructions";
import { MemoireContexte, annonceMemoire, etatCompression } from "@/components/settings/hermes-memoire";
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
}: HermesSectionProps) {
  // Un seul bloc ouvert ; « Model » à l'ouverture (l'aperçu ouvre replié, sur
  // un écran déjà dense — ici le bloc tient lieu d'entrée « Models » partie).
  const [ouvert, setOuvert] = useState("model");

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
      </Accordion>
    </section>
  );
}
