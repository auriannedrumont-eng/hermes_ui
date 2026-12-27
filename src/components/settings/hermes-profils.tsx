// Le bloc « Profiles » de l'entrée Hermes (report de la maquette, chantier 3
// lot 3 — DESIGN-EPURE §83) : les profils du moteur — un Hermes par profil
// (ses clés, ses réglages, ses skills) —, l'archive d'un profil, et les
// sessions des autres agents de cette machine. Les noms et les phrases sont
// ceux de l'aperçu ; chaque geste passe par la porte du moteur et l'écran
// reçoit la liste RELUE (use-automatisation). Deux écarts, dits à l'écran :
//   • l'aperçu offre « Use » (bascule du profil servi) : basculer relance le
//     moteur, et cette application démarre toujours Hermes sur son profil
//     défaut — le bouton n'est pas reporté, le profil servi est marqué ;
//   • « Choose a file… » : le moteur attend le CHEMIN d'une archive sur CE
//     disque (POST /api/profiles/import {archive}) ; un navigateur ne donne
//     pas le chemin d'un fichier choisi — le champ le demande.
// Les presets de l'application (ses lots de réglages de conversation) ne sont
// pas des profils : ils gardent leur entrée « Presets », à part.
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Ligne, Liste } from "@/components/settings/plis";
import { Note, NoteHorsLigne, SousTitre } from "@/components/settings/champs";
import type { Automatisation } from "@/hooks/use-automatisation";
import type { ProfilMoteur, SessionEtrangere } from "@/lib/chat-types";
import { SOURCES_ETRANGERES } from "@/lib/chat-types";

/** Ce que le bloc fermé annonce : le profil servi (« default »). */
export function annonceProfils(moteur: { profils: ProfilMoteur[]; courant: string | null } | null): string {
  if (moteur === null) return "…";
  return moteur.courant ?? moteur.profils.find((p) => p.defaut)?.nom ?? moteur.profils[0]?.nom ?? "None";
}

/** Le nom sous un profil : son modèle et son compte de skills, quand le moteur les dit. */
function sousProfil(p: ProfilMoteur): string | undefined {
  const parts: string[] = [];
  if (p.modele) parts.push(p.modele);
  if (p.competences !== null) parts.push(`${p.competences} skill${p.competences === 1 ? "" : "s"}`);
  return parts.length ? parts.join(" · ") : undefined;
}

/** Une source étrangère : son compte, et les titres des premières sessions. */
function ligneSessions(source: string, sessions: SessionEtrangere[]): { valeur: string; sous?: string } {
  const deLaSource = sessions.filter((s) => s.source === source);
  if (deLaSource.length === 0) return { valeur: "No sessions found" };
  return {
    valeur: `${deLaSource.length} session${deLaSource.length > 1 ? "s" : ""} found`,
    sous: deLaSource.slice(0, 3).map((s) => s.titre).join(" · "),
  };
}

export function HermesProfils({ auto }: { auto: Automatisation }) {
  const [nouveau, setNouveau] = useState(false);
  const [nom, setNom] = useState("");
  const [chemin, setChemin] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const moteur = auto.moteur;
  const profils = moteur?.profils ?? [];
  const courant = moteur?.courant ?? null;
  const servi = annonceProfils(moteur);
  const sessions = auto.sessions ?? [];
  const attente = auto.enCours;

  const creer = async () => {
    const issue = await auto.creerProfil(nom);
    if (!issue.ok) return;
    setMessage(`Profile "${nom.trim().toLowerCase()}" created.`);
    setNom("");
    setNouveau(false);
  };

  const exporter = async () => {
    const issue = await auto.exporterProfil(servi);
    if (issue.ok) setMessage(typeof issue.archive === "string" ? `Archive written by Hermes: ${issue.archive}` : "Archive exported.");
  };

  const restaurer = async () => {
    const issue = await auto.restaurerProfil(chemin);
    if (!issue.ok) return;
    setMessage(typeof issue.nom === "string" ? `Profile "${issue.nom}" restored.` : "Profile restored.");
    setChemin("");
  };

  return (
    <>
      <NoteHorsLigne erreur={moteur === null || auto.sessions === null ? auto.erreurLecture : null} />
      <Note>
        A profile is a Hermes of its own: its keys, its settings, its skills. This app always starts Hermes on
        its default profile.
      </Note>
      <Liste libelle="Profiles">
        {profils.map((p) => (
          <Ligne key={p.nom} nom={p.nom} sous={sousProfil(p)} valeur={courant === p.nom ? "In use" : undefined} />
        ))}
        {moteur !== null && profils.length === 0 ? (
          <li className="min-h-11 py-1.5 text-sm text-muted-foreground">No profile found.</li>
        ) : null}
        <Ligne nom="New profile" ouvert={nouveau} onBasculer={() => setNouveau((o) => !o)}>
          <Note>
            Hermes copies the running profile&apos;s keys into the new one — its own default — so it can run
            on its own.
          </Note>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <Input
              aria-label="Name"
              placeholder="e.g. research"
              value={nom}
              maxLength={64}
              onChange={(e) => setNom(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (nom.trim() && !attente) void creer();
                }
              }}
              className="h-8 w-full max-w-[340px]"
            />
            <Button type="button" size="sm" disabled={attente || !nom.trim()} onClick={() => void creer()}>
              Create
            </Button>
          </div>
        </Ligne>
      </Liste>

      <SousTitre>Profile archive</SousTitre>
      <Liste libelle="Profile archive">
        <Ligne
          nom="Export profile"
          valeur={servi}
          commande={
            <Button type="button" variant="outline" size="sm" disabled={attente || moteur === null} onClick={() => void exporter()}>
              Export
            </Button>
          }
          sous="Hermes writes an archive of the profile in use on this computer."
        />
        <Ligne
          nom="Restore an archive"
          sous="The path, on this computer, of a profile archive (e.g. C:\\Users\\you\\Downloads\\work.tar.gz)."
          commande={
            <div className="flex flex-wrap items-center gap-2">
              <Input
                aria-label="Archive path"
                placeholder="C:\\Users\\you\\…\\work.tar.gz"
                value={chemin}
                maxLength={500}
                onChange={(e) => setChemin(e.target.value)}
                className="h-8 w-full max-w-[340px]"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={attente || !chemin.trim()}
                onClick={() => void restaurer()}
              >
                Restore
              </Button>
            </div>
          }
        />
        {message ? (
          <li className="py-1 text-[12.5px] text-muted-foreground">
            <span role="status">{message}</span>
          </li>
        ) : null}
      </Liste>

      <SousTitre>Sessions from other agents</SousTitre>
      <Liste libelle="Sessions from other agents">
        {SOURCES_ETRANGERES.map((source) => {
          const ligne = ligneSessions(source, sessions);
          return (
            <Ligne
              key={source}
              nom={source === "codex" ? "Codex CLI" : "Claude Code"}
              valeur={auto.sessions === null ? (auto.erreurLecture ? "Not read" : "…") : ligne.valeur}
              sous={ligne.sous}
            />
          );
        })}
      </Liste>
    </>
  );
}
