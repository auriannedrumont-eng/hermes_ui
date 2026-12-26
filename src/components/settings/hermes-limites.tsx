// Le bloc « Limits » de l'entrée Hermes (report de la maquette, chantier 3
// lot 2 — DESIGN-EPURE §82) : ce qui arrête une course trop longue, une boucle
// qui se répète, un résultat trop gros, un dossier de travail oublié. Cinq
// lignes qui s'ouvrent sur place, une à la fois. Les noms et les phrases sont
// ceux de l'aperçu ; chaque effet annoncé a été relu dans le code du moteur :
//   • agent.max_turns, run_budget_seconds : lus quand Hermes construit une
//     conversation (tui_gateway/agent_callbacks.py, agent/agent_init.py) ;
//   • tool_output.* : lus UNE fois par processus, cachés par dossier
//     (tools/tool_output_limits.py) ; file_read_max_chars : relu à chaque
//     lecture (tools/file_tools.py) ;
//   • worktrees.* : lus par le balayage en fond (hermes_cli/worktree_sweep.py).
// Null, 0 et -1 veulent dire « sans limite » pour le moteur ; l'écran n'envoie
// que null là où la clé peut manquer, et 0 là où 0 est un vrai réglage.
"use client";

import { useState } from "react";
import { Ligne, Liste } from "@/components/settings/plis";
import { LigneCle, Note, NoteHorsLigne, SousTitre, booleenDe, nombreDe } from "@/components/settings/champs";
import type { ReglagesCles } from "@/hooks/use-reglages-cles";
import type { ValeurCle } from "@/lib/chat-types";

/** Ce que le bloc fermé annonce : le plafond de tours, puis les garde-fous
 *  (« No cap · warn only »). */
export function annonceLimites(valeurs: Record<string, ValeurCle>): string {
  if (valeurs["agent.max_turns"] === undefined) return "…";
  const tours = nombreDe(valeurs["agent.max_turns"]);
  const arret = booleenDe(valeurs["tool_loop_guardrails.hard_stop_enabled"])
    ? "hard stop on"
    : booleenDe(valeurs["tool_loop_guardrails.warnings_enabled"])
      ? "warn only"
      : "off";
  return `${tours === null ? "No cap" : `${tours} turns`} · ${arret}`;
}

export function HermesLimites({ reglages }: { reglages: ReglagesCles }) {
  const [ouvert, setOuvert] = useState<"agent" | "gardes" | "sortie" | "contexte" | "worktrees" | null>(null);
  const basculer = (id: "agent" | "gardes" | "sortie" | "contexte" | "worktrees") => setOuvert((o) => (o === id ? null : id));
  const valeurs = reglages.valeurs;
  const avertissements = booleenDe(valeurs["tool_loop_guardrails.warnings_enabled"]);
  const arretDur = booleenDe(valeurs["tool_loop_guardrails.hard_stop_enabled"]);

  return (
    <>
      <NoteHorsLigne erreur={valeurs["agent.max_turns"] === undefined ? reglages.erreurLecture : null} />
      <Liste libelle="Limits">
        <Ligne nom="Agent runs" ouvert={ouvert === "agent"} onBasculer={() => basculer("agent")}>
          <Note>
            Turn limit and time budget stop a run that goes on for too long. Warn before the cap is a share of the turn limit,
            between 0 and 1; it waits while Turn limit is No cap. Read when Hermes builds a conversation: applies to new
            conversations.
          </Note>
          <Liste libelle="Agent runs">
            <LigneCle cle="agent.max_turns" reglages={reglages} />
            <LigneCle cle="agent.run_budget_seconds" reglages={reglages} />
            <LigneCle
              cle="agent.budget_warning_ratio"
              reglages={reglages}
              desactive={nombreDe(valeurs["agent.max_turns"]) === null}
            />
          </Liste>
        </Ligne>
        <Ligne nom="Loop guardrails" ouvert={ouvert === "gardes"} onBasculer={() => basculer("gardes")}>
          <Note>
            Stops Hermes from repeating the same failing call. Unattended runs are scheduled jobs and gateway conversations,
            where nobody can answer; 0 in Per turn means unlimited.
          </Note>
          <Liste libelle="Loop guardrails">
            <LigneCle cle="tool_loop_guardrails.warnings_enabled" reglages={reglages} />
            <LigneCle cle="tool_loop_guardrails.hard_stop_enabled" reglages={reglages} />
            <LigneCle cle="tool_loop_guardrails.non_interactive_hard_stop_enabled" reglages={reglages} />
          </Liste>
          <SousTitre>Warn after</SousTitre>
          <Liste libelle="Warn after">
            <LigneCle cle="tool_loop_guardrails.warn_after.exact_failure" reglages={reglages} desactive={!avertissements} />
            <LigneCle cle="tool_loop_guardrails.warn_after.same_tool_failure" reglages={reglages} desactive={!avertissements} />
            <LigneCle cle="tool_loop_guardrails.warn_after.idempotent_no_progress" reglages={reglages} desactive={!avertissements} />
          </Liste>
          <SousTitre>Stop after</SousTitre>
          <Liste libelle="Stop after">
            <LigneCle cle="tool_loop_guardrails.hard_stop_after.exact_failure" reglages={reglages} desactive={!arretDur} />
            <LigneCle cle="tool_loop_guardrails.hard_stop_after.same_tool_failure" reglages={reglages} desactive={!arretDur} />
            <LigneCle cle="tool_loop_guardrails.hard_stop_after.idempotent_no_progress" reglages={reglages} desactive={!arretDur} />
          </Liste>
          <SousTitre>Per turn</SousTitre>
          <Liste libelle="Per turn">
            <LigneCle cle="tool_loop_guardrails.loop_caps.max_web_searches" reglages={reglages} />
            <LigneCle cle="tool_loop_guardrails.loop_caps.max_subagents" reglages={reglages} />
          </Liste>
        </Ligne>
        <Ligne nom="Tool output" ouvert={ouvert === "sortie"} onBasculer={() => basculer("sortie")}>
          <Note>
            Output size caps what a command returns; read limit caps the lines of one file read; line length caps one line.
            These three are read once by Hermes: they take effect after it restarts. File read cap applies at once.
          </Note>
          <Liste libelle="Tool output">
            <LigneCle cle="tool_output.max_bytes" reglages={reglages} />
            <LigneCle cle="tool_output.max_lines" reglages={reglages} />
            <LigneCle cle="tool_output.max_line_length" reglages={reglages} />
            <LigneCle cle="file_read_max_chars" reglages={reglages} />
          </Liste>
        </Ligne>
        <Ligne nom="Context files" ouvert={ouvert === "contexte"} onBasculer={() => basculer("contexte")}>
          <Note>
            The files Hermes reads from its context folder at the start of a conversation. Auto follows the model window:
            20,000 to 500,000 characters.
          </Note>
          <Liste libelle="Context files">
            <LigneCle cle="context_file_max_chars" reglages={reglages} />
            <LigneCle cle="context_file_read_timeout" reglages={reglages} />
          </Liste>
        </Ligne>
        <Ligne nom="Worktrees" ouvert={ouvert === "worktrees"} onBasculer={() => basculer("worktrees")}>
          <Note>
            When Hermes works on a project copy (a worktree), these lines bound its cleaning: a copy with uncommitted or
            unpushed work is archived rather than kept, files too large are left out of the archive, and old archives go.
          </Note>
          <Liste libelle="Worktrees">
            <LigneCle cle="worktrees.archive_dirty" reglages={reglages} />
            <LigneCle cle="worktrees.archive_max_file_mb" reglages={reglages} sous="A copy holding a larger file is kept." />
            <LigneCle cle="worktrees.archive_retention_days" reglages={reglages} />
            <LigneCle cle="worktrees.max_total_gb" reglages={reglages} sous="Past it, the oldest idle copies are archived and removed first." />
            <LigneCle cle="worktrees.install_state_retention_days" reglages={reglages} />
          </Liste>
        </Ligne>
      </Liste>
    </>
  );
}
