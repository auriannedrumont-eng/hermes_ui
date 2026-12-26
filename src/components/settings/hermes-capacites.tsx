// Le bloc « Capabilities » de l'entrée Hermes (report de la maquette, chantier 3
// lot 2 — DESIGN-EPURE §82) : ce que Hermes peut faire — chercher sur le web,
// lire et créer des images, conduire un navigateur, lancer des commandes et
// toucher des fichiers — puis la porte « Tool access » : TOUS les groupes
// d'outils qui ont un interrupteur, LUS chez le moteur (GET /api/tools/
// toolsets) et écrits UN à UN par sa porte. Les noms et les cinq familles
// sont ceux de l'aperçu ; un groupe que l'aperçu ne connaissait pas garde le
// titre du moteur, dans « Other » — la liste ne ment jamais quand le moteur
// change. Un groupe auquel il manque une clé se lit « Missing key » et son
// interrupteur attend. Effet à la prochaine conversation.
"use client";

import { useState } from "react";
import { Ligne, Liste } from "@/components/settings/plis";
import { Interrupteur, Note, NoteHorsLigne, SousTitre } from "@/components/settings/champs";
import type { GroupeOutil } from "@/lib/chat-types";
import type { ReglagesCles } from "@/hooks/use-reglages-cles";

type Famille = "Search & read" | "See & create" | "Act on the computer" | "Organize" | "Communicate" | "Other";

/** Les cinq familles de l'aperçu, dans l'ordre de l'écran ; « Other » reçoit
 *  ce que le moteur ajoute et que l'aperçu ne nommait pas. */
const FAMILLES: Famille[] = ["Search & read", "See & create", "Act on the computer", "Organize", "Communicate", "Other"];

/** Le nom et la maison de chaque groupe, tels que l'aperçu les a nommés. */
const NOMS: Record<string, { nom: string; famille: Famille }> = {
  web: { nom: "Web search & read pages", famille: "Search & read" },
  x_search: { nom: "X search", famille: "Search & read" },
  session_search: { nom: "Past conversations", famille: "Search & read" },
  vision: { nom: "Image analysis", famille: "See & create" },
  image_gen: { nom: "Image generation", famille: "See & create" },
  video: { nom: "Video analysis", famille: "See & create" },
  video_gen: { nom: "Video generation", famille: "See & create" },
  tts: { nom: "Voice — read-aloud", famille: "See & create" },
  browser: { nom: "Browser", famille: "Act on the computer" },
  computer_use: { nom: "Computer use", famille: "Act on the computer" },
  terminal: { nom: "Terminal", famille: "Act on the computer" },
  file: { nom: "Files", famille: "Act on the computer" },
  code_execution: { nom: "Code execution", famille: "Act on the computer" },
  skills: { nom: "Skills", famille: "Act on the computer" },
  connections: { nom: "Connections", famille: "Act on the computer" },
  cronjob: { nom: "Scheduled jobs", famille: "Organize" },
  todo: { nom: "To-do list", famille: "Organize" },
  memory: { nom: "Memory", famille: "Organize" },
  kanban: { nom: "Kanban", famille: "Organize" },
  delegation: { nom: "Subagents", famille: "Organize" },
  clarify: { nom: "Clarifying questions", famille: "Communicate" },
  discord: { nom: "Discord", famille: "Communicate" },
  discord_admin: { nom: "Discord admin", famille: "Communicate" },
  feishu_doc: { nom: "Feishu docs", famille: "Communicate" },
  feishu_drive: { nom: "Feishu drive", famille: "Communicate" },
};

/** Les quatre lignes du haut de l'aperçu, et le groupe du moteur qu'elles allument. */
const LIGNES_HAUT = [
  { name: "web", nom: "Web search" },
  { name: "vision", nom: "Image analysis" },
  { name: "image_gen", nom: "Image generation" },
  { name: "browser", nom: "Browser" },
];

function familleDe(g: GroupeOutil): Famille {
  return NOMS[g.name]?.famille ?? "Other";
}

function nomDe(g: GroupeOutil): string {
  return NOMS[g.name]?.nom ?? g.label;
}

/** Ce que le bloc fermé annonce : les groupes du haut allumés, puis ceux à
 *  qui il manque une clé (« 5 on · 1 key missing »). */
export function annonceCapacites(groupes: GroupeOutil[] | null): string {
  if (!groupes) return "…";
  const haut = groupes.filter((g) => LIGNES_HAUT.some((l) => l.name === g.name));
  const allumees = haut.filter((g) => g.enabled).length;
  const cles = haut.filter((g) => !g.configured).length;
  const cle = cles ? ` · ${cles} key${cles > 1 ? "s" : ""} missing` : "";
  return `${allumees} on${cle}`;
}

/** La porte « Terminal & files » : allumée dès que l'un des deux l'est. */
export function annonceTerminal(groupes: GroupeOutil[] | null): string {
  const terminal = groupes?.find((g) => g.name === "terminal");
  return terminal ? (terminal.enabled ? "On" : "Off") : "…";
}

/** La porte « Tool access » : les groupes allumés et éteints du moteur. */
export function annonceAcces(groupes: GroupeOutil[] | null): string {
  if (!groupes) return "…";
  const allumes = groupes.filter((g) => g.enabled).length;
  return `${allumes} on · ${groupes.length - allumes} off`;
}

/** Une ligne d'un groupe d'outils : son interrupteur — ou l'attente. */
function LigneOutil({ groupe, nom, reglages }: { groupe: GroupeOutil | undefined; nom: string; reglages: ReglagesCles }) {
  if (!reglages.groupes) {
    return <Ligne nom={nom} valeur="…" />;
  }
  if (!groupe) {
    return <Ligne nom={nom} valeur="Not in this Hermes" sous="This version of Hermes has no such tool group." />;
  }
  if (!groupe.configured) {
    // Éteint sans sa clé : l'interrupteur attend. Allumé sans sa clé (un
    // défaut du moteur) : on peut toujours l'éteindre.
    const attend = !groupe.enabled;
    return (
      <Interrupteur
        nom={nom}
        actif={groupe.enabled}
        valeur="Missing key"
        sous="Needs a key — add it under Providers."
        desactive={reglages.enCours || attend}
        surActivation={(actif) => void reglages.basculerOutil(groupe.name, actif)}
      />
    );
  }
  return (
    <Interrupteur
      nom={nom}
      actif={groupe.enabled}
      desactive={reglages.enCours}
      surActivation={(actif) => void reglages.basculerOutil(groupe.name, actif)}
    />
  );
}

export function HermesCapacites({ reglages }: { reglages: ReglagesCles }) {
  // Deux lignes s'ouvrent sur place, une à la fois.
  const [ouvert, setOuvert] = useState<"terminal" | "acces" | null>(null);
  const basculer = (id: "terminal" | "acces") => setOuvert((o) => (o === id ? null : id));
  const groupes = reglages.groupes;
  const parNom = new Map((groupes ?? []).map((g) => [g.name, g]));

  return (
    <>
      <Note>
        Applies to new conversations. Some tools install what they need in the background when turned on.
      </Note>
      <NoteHorsLigne erreur={groupes ? null : reglages.erreurLecture} />
      <Liste libelle="Capabilities">
        {LIGNES_HAUT.map((l) => (
          <LigneOutil key={l.name} groupe={parNom.get(l.name)} nom={l.nom} reglages={reglages} />
        ))}
        <Ligne nom="Terminal & files" valeur={annonceTerminal(groupes)} ouvert={ouvert === "terminal"} onBasculer={() => basculer("terminal")}>
          <Note>Hermes runs commands and edits files with these two tools.</Note>
          <Liste libelle="Terminal & files">
            <LigneOutil groupe={parNom.get("terminal")} nom="Terminal" reglages={reglages} />
            <LigneOutil groupe={parNom.get("file")} nom="Files" reglages={reglages} />
          </Liste>
        </Ligne>
        <Ligne nom="Tool access" valeur={annonceAcces(groupes)} ouvert={ouvert === "acces"} onBasculer={() => basculer("acces")}>
          <Note>Every tool group Hermes offers here, by family. Off means Hermes builds its next conversations without it.</Note>
          {groupes
            ? FAMILLES.map((famille) => {
                const membres = groupes.filter((g) => familleDe(g) === famille).sort((a, b) => nomDe(a).localeCompare(nomDe(b)));
                if (membres.length === 0) return null;
                return (
                  <div key={famille}>
                    <SousTitre>{famille}</SousTitre>
                    <Liste libelle={famille}>
                      {membres.map((g) => (
                        <LigneOutil key={g.name} groupe={g} nom={nomDe(g)} reglages={reglages} />
                      ))}
                    </Liste>
                  </div>
                );
              })
            : null}
        </Ligne>
      </Liste>
    </>
  );
}
