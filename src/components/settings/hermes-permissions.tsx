// Le bloc « Permissions » de l'entrée Hermes (report de la maquette, chantier 3
// lot 2 — DESIGN-EPURE §82) : comment Hermes juge une commande risquée, ce
// qu'il a le droit de toucher, et ses copies de sécurité. Trois lignes :
//   • Command approval — LUE chez le moteur, jamais écrite d'ici : l'app ne
//     répond encore à aucune demande d'approbation, changer le mode la
//     bloquerait (relevé §7, décision du 26/12) ;
//   • Rules & blocklist — quatre réglages qui s'ouvrent sur place ; les trois
//     listes sont remplacées entières par la porte du moteur, le service ne fait
//     entrer ou sortir qu'UNE ligne ;
//   • Checkpoints — sept clés qui s'ouvrent sur place.
// Les noms et les phrases sont ceux de l'aperçu et du bureau d'origine
// (apps/desktop/src/i18n/en.ts) : le vocabulaire du Hermes d'origine fait autorité.
"use client";

import { useState } from "react";
import { Ligne, Liste } from "@/components/settings/plis";
import { LigneCle, ListeEntrees, Note, NoteHorsLigne, SousTitre, booleenDe, listeDe } from "@/components/settings/champs";
import type { ReglagesCles } from "@/hooks/use-reglages-cles";
import type { ValeurCle } from "@/lib/chat-types";

/** Les trois modes du moteur, dans les mots du bureau d'origine. */
const MODES: Record<string, { nom: string; sous: string }> = {
  manual: { nom: "Manual", sous: "Ask before actions that require approval" },
  smart: { nom: "Smart", sous: "Automatically assess actions and ask when needed" },
  off: { nom: "Off", sous: "Run without approval prompts" },
};

/** Le nombre de lignes des trois listes de règles. */
function reglesDe(valeurs: Record<string, ValeurCle>): number {
  return (
    listeDe(valeurs.command_allowlist).length +
    listeDe(valeurs["approvals.deny"]).length +
    listeDe(valeurs["security.website_blocklist.domains"]).length
  );
}

/** Ce que le bloc fermé annonce : le mode, puis les règles (« Smart · 2 rules »). */
export function annoncePermissions(valeurs: Record<string, ValeurCle>): string {
  const mode = MODES[String(valeurs["approvals.mode"] ?? "")];
  if (!mode) return "…";
  const n = reglesDe(valeurs);
  return `${mode.nom} · ${n ? `${n} rule${n > 1 ? "s" : ""}` : "No rules"}`;
}

export function HermesPermissions({ reglages }: { reglages: ReglagesCles }) {
  // Deux lignes s'ouvrent sur place, une à la fois.
  const [ouvert, setOuvert] = useState<"regles" | "checkpoints" | null>(null);
  const basculer = (id: "regles" | "checkpoints") => setOuvert((o) => (o === id ? null : id));
  const valeurs = reglages.valeurs;
  const mode = MODES[String(valeurs["approvals.mode"] ?? "")];
  const sites = booleenDe(valeurs["security.website_blocklist.enabled"]);
  const copies = booleenDe(valeurs["checkpoints.enabled"]);
  const attente = reglages.enCours;

  return (
    <>
      <NoteHorsLigne erreur={mode ? null : reglages.erreurLecture} />
      <Liste libelle="Permissions">
        <Ligne
          nom="Command approval"
          valeur={mode ? mode.nom : "…"}
          sous={mode ? `${mode.sous}. Read from Hermes — it cannot be changed from here yet.` : undefined}
        />
        <Ligne nom="Rules & blocklist" ouvert={ouvert === "regles"} onBasculer={() => basculer("regles")}>
          <Note>
            Commands and sites Hermes may or may not touch, line by line. This app cannot yet answer an approval request from
            Hermes.
          </Note>
          <SousTitre>Always allow</SousTitre>
          <ListeEntrees
            nom="Always allow"
            entrees={listeDe(valeurs.command_allowlist)}
            exemple="git status"
            desactive={attente}
            surAjouter={(ligne) => void reglages.liste("command_allowlist", ligne)}
            surRetirer={(ligne) => void reglages.liste("command_allowlist", undefined, ligne)}
          />
          <SousTitre>Always refuse</SousTitre>
          <ListeEntrees
            nom="Always refuse"
            entrees={listeDe(valeurs["approvals.deny"])}
            exemple="git push --force*"
            desactive={attente}
            surAjouter={(ligne) => void reglages.liste("approvals.deny", ligne)}
            surRetirer={(ligne) => void reglages.liste("approvals.deny", undefined, ligne)}
          />
          <Liste libelle="Blocked sites">
            <LigneCle
              cle="security.website_blocklist.enabled"
              reglages={reglages}
              sous="Hermes refuses to open the sites listed below."
            />
          </Liste>
          <ListeEntrees
            nom="Blocked sites"
            entrees={listeDe(valeurs["security.website_blocklist.domains"])}
            exemple="example.com"
            desactive={attente || !sites}
            surAjouter={(ligne) => void reglages.liste("security.website_blocklist.domains", ligne)}
            surRetirer={(ligne) => void reglages.liste("security.website_blocklist.domains", undefined, ligne)}
          />
          <Liste libelle="Secret redaction">
            <LigneCle
              cle="security.redact_secrets"
              reglages={reglages}
              sous="Masks keys and tokens in what tools return to the model. Saved transcripts stay masked either way."
            />
          </Liste>
        </Ligne>
        <Ligne nom="Checkpoints" ouvert={ouvert === "checkpoints"} onBasculer={() => basculer("checkpoints")}>
          <Note>
            Hermes copies the files of a folder before it changes them, so they can be restored. Copy settings apply to new
            conversations; clean-up runs in the background.
          </Note>
          <Liste libelle="Checkpoints">
            <LigneCle cle="checkpoints.enabled" nom="Copy files before each change" reglages={reglages} />
            <LigneCle cle="checkpoints.max_snapshots" reglages={reglages} desactive={!copies} />
            <LigneCle cle="checkpoints.max_total_size_mb" reglages={reglages} desactive={!copies} />
            <LigneCle cle="checkpoints.max_file_size_mb" reglages={reglages} desactive={!copies} />
            <LigneCle cle="checkpoints.auto_prune" reglages={reglages} desactive={!copies} />
            <LigneCle cle="checkpoints.retention_days" reglages={reglages} desactive={!copies || !booleenDe(valeurs["checkpoints.auto_prune"])} />
            <LigneCle cle="checkpoints.min_interval_hours" reglages={reglages} desactive={!copies || !booleenDe(valeurs["checkpoints.auto_prune"])} />
          </Liste>
        </Ligne>
      </Liste>
    </>
  );
}
