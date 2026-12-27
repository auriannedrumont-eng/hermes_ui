"use client";
// Le fil en direct d'une mise à jour du MOTEUR (Hermes lui-même) — la maquette de la carte
// moteur (parametres-apercu, écran « Engine update », section Hermes). Le vrai fil est celui de
// agent-motor-card.tsx et fil-live.tsx (traduireLigneMotor) : quatre étapes et des phrases
// horodatées que le service écrit dans db/agent-motor.log. Deux récits : la mise à jour
// (Request sent, Backup, Update, Check) et le retour arrière (Request sent, Stop, Restore
// files, Check). Ici, rejoués en 9 secondes ; les heures gardent les durées vraies — la
// sauvegarde d'avant mise à jour a pris 14 minutes sur cette machine (1,9 Go, 23/11).
// Les incidents (« .pyd locked », « MOTEUR MAJ ERREUR ») attendent un état d'échec dans
// l'aperçu (DESIGN-EPURE §66).
import { useEffect, useRef, useState } from "react";
import { Jalons } from "./fil-update";
import type { MajMoteur } from "./etat-hermes";

export type OperationMoteur = Exclude<MajMoteur, "repos">;

export type PhraseFilMoteur = {
  t: number;
  jalon: number;
  heure: string;
  texte: string;
  note?: string;
  technique?: boolean;
  verdict?: boolean;
};
type Phrase = PhraseFilMoteur;
type Recit = { etapes: string[]; phrases: Phrase[]; fin: number; pied: string };
/** Ce qu'un fil réel apporte : ses phrases (celles du journal du moteur, déjà traduites), ses
 *  étapes et son pied. Sans minuteur ni fin : l'opération se termine dans l'état du moteur. */
export type FilMoteurReel = { phrases: Phrase[]; etapes: string[]; pied?: string };

/** Les phrases de la vraie carte, mot pour mot (traduireLigneMotor), sur une horloge compressée. */
const RECITS: Record<OperationMoteur, Recit> = {
  miseAJour: {
    etapes: ["Request sent", "Backup", "Update", "Check"],
    phrases: [
      { t: 0.4, jalon: 0, heure: "09:20", texte: "Update requested — the current version is set aside first (full backup)." },
      { t: 1.0, jalon: -1, heure: "09:20", texte: "$ hermes update --backup", technique: true },
      {
        t: 1.8,
        jalon: 1,
        heure: "09:20",
        texte: "Shutting Hermes down gracefully (its work is saved)…",
        note: "The backup is the longest part: 14 minutes on this machine (1.9 GB, Nov 23) — replayed here in seconds.",
      },
      { t: 6.2, jalon: 3, heure: "09:35", texte: "Hermes installed the new version — checking the link now (up to 2 minutes)…" },
      { t: 8.0, jalon: 3, heure: "09:37", texte: "Check passed — the app is talking to Hermes.", verdict: true },
    ],
    fin: 9.0,
    pied: "Hermes handles its own update — these are its steps and phrases, live from its journal.",
  },
  retour: {
    etapes: ["Request sent", "Stop", "Restore files", "Check"],
    phrases: [
      { t: 0.4, jalon: 0, heure: "09:40", texte: "Rollback requested — Hermes's official procedure, step by step." },
      { t: 1.8, jalon: 1, heure: "09:40", texte: "Shutting Hermes down gracefully (its work is saved)…" },
      { t: 4.2, jalon: 2, heure: "09:42", texte: "Restoring the previous version's files…" },
      { t: 6.4, jalon: 3, heure: "09:43", texte: "Relaunch Hermes as usual — the check will follow on its own (up to 2 minutes)." },
      { t: 8.0, jalon: 3, heure: "09:45", texte: "The rollback is done — Hermes is back on the previous version.", verdict: true },
    ],
    fin: 9.0,
    pied: "The rollback is Hermes's official procedure — each step is written in its journal as it happens.",
  },
};

/** Le récit joue une fois ; sa fin rend la main à l'écran (`onFin`), lu au moment du verdict. */
export function FilMoteur({
  operation,
  onFin,
  reel,
}: {
  operation: OperationMoteur;
  onFin: () => void;
  /** Le fil réel : sans lui, le récit de la démonstration rejoué en 9 secondes. */
  reel?: FilMoteurReel;
}) {
  const recit = RECITS[operation];
  const [visibles, setVisibles] = useState(0);
  const finRef = useRef(onFin);
  useEffect(() => {
    finRef.current = onFin;
  }, [onFin]);

  const rejouer = reel === undefined;
  useEffect(() => {
    if (!rejouer) return;
    const minuteurs = recit.phrases.map((p, i) => setTimeout(() => setVisibles(i + 1), p.t * 1000));
    minuteurs.push(setTimeout(() => finRef.current(), recit.fin * 1000));
    return () => minuteurs.forEach(clearTimeout);
  }, [recit, rejouer]);

  const phrases = reel ? reel.phrases : recit.phrases.slice(0, visibles);
  const atteint = phrases.length === 0 ? -1 : Math.max(...phrases.map((p) => p.jalon));
  return (
    <div className="flex flex-col gap-2 py-2" data-slot="fil-moteur">
      <Jalons etapes={reel ? reel.etapes : recit.etapes} atteint={atteint} />
      <ol className="flex flex-col gap-1.5">
        {phrases.map((p) => (
          <li key={p.texte} className="grid grid-cols-[3.25rem_1fr] gap-x-2 text-sm">
            <span className="tabular-nums text-muted-foreground">{p.heure}</span>
            <span className={p.technique ? "font-mono text-xs text-muted-foreground" : p.verdict ? "font-medium" : undefined}>
              {p.texte}
              {p.note && <span className="mt-0.5 block text-xs text-muted-foreground">{p.note}</span>}
            </span>
          </li>
        ))}
      </ol>
      <p className="text-xs text-muted-foreground">{reel?.pied ?? recit.pied}</p>
    </div>
  );
}
