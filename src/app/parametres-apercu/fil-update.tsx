"use client";
// Le fil en direct d'une mise à jour de l'application — la maquette de la carte System
// (parametres-apercu). Le vrai fil est celui de system-section.tsx et fil-live.tsx : quatre
// étapes (Request sent, Download, Install, Check) et des phrases horodatées que le lanceur
// écrit dans desktop/runtime/maj.log. Ici, la maquette rejoue une mise à jour réussie en
// 9 secondes (les phrases gardent leurs durées vraies) ; les incidents (« The update did
// not complete… », « GitHub can't be reached… ») attendent un état d'échec dans l'aperçu.
// Ce composant est branché par `complement` sur le groupe de la carte Application et lit
// l'état partagé : « Update » posé lance le fil, la fin pose `TERMINEE` (le pli passe à
// « Update installed »), « Reload the page » le range (DESIGN-EPURE §64).
import { useEffect, useRef, useState } from "react";

export const DEMANDEE = "systeme:application:0:1:fait";
export const TERMINEE = "systeme:application:terminee";
/** « Reload the page » posé : le fil se range, la carte dit « Up to date » (la clé est lue par les deux). */
export const RECHARGEE = "systeme:application:rechargee";

type EtatFil = { lire(cle: string): unknown; changer(cle: string, valeur: boolean): void };

/** Les étapes du fil, dans l'ordre du lanceur ; la barre entre deux étapes passe au plein
 *  quand l'étape suivante est atteinte. */
const ETAPES = ["Request sent", "Download", "Install", "Check"];

type Phrase = { t: number; jalon: number; heure: string; texte: string; note?: string; verdict?: boolean };
/** Une phrase du fil réel : la même forme, sans horloge — l'ordre et le jalon suffisent. */
export type PhraseFil = Phrase;

/** Les phrases de la vraie carte, mot pour mot (traduireLigneApp), sur une horloge compressée. */
const PHRASES: Phrase[] = [
  { t: 0.4, jalon: 0, heure: "09:10", texte: "Request sent — shutting the app down gracefully (about ten seconds)…" },
  { t: 1.6, jalon: 1, heure: "09:10", texte: "Looking for the new version…" },
  { t: 3.0, jalon: 1, heure: "09:11", texte: "New version downloaded." },
  { t: 4.6, jalon: 2, heure: "09:11", texte: "The app code changed — rebuilding (1 to 3 minutes, the longest part)…" },
  {
    t: 6.2,
    jalon: 2,
    heure: "09:13",
    texte: "Restarting the app (the connection drops for about ten seconds, that's normal)…",
    note: "The connection drops and comes back — this is expected during the restart.",
  },
  { t: 8.0, jalon: 3, heure: "09:13", texte: "All done — the new version is installed. Reload the page to see it.", verdict: true },
];
/** Le verdict posé une seconde après la dernière phrase : le pli lit « Update installed ». */
const FIN = 9.0;

/** Les étapes d'un fil (celles du lanceur ou celles du moteur) : atteinte = plein, à venir = estompée ;
 *  la barre suit l'étape d'après. */
export function Jalons({ etapes, atteint }: { etapes: string[]; atteint: number }) {
  return (
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] uppercase tracking-wide text-muted-foreground">
      {etapes.map((etape, i) => (
        <li key={etape} className="flex items-center gap-2">
          {i > 0 && (
            <span aria-hidden className={`h-px w-5 ${i <= atteint ? "bg-foreground" : "bg-border"}`} />
          )}
          <span className={i <= atteint ? "font-medium text-foreground" : undefined}>{etape}</span>
        </li>
      ))}
    </ol>
  );
}

/** Le fil : celui de la démonstration (rejeu de 9 s) sans `phrases` ; avec `phrases`, celles-ci
 *  telles que le lanceur les a écrites — pas de minuteur, pas de verdict posé : l'appelant
 *  décide quand l'écran se range. */
export function FilUpdate({ etat, phrases, etapes = ETAPES }: { etat: EtatFil; phrases?: PhraseFil[]; etapes?: string[] }) {
  const reelles = phrases !== undefined;
  const demandee = reelles || (etat.lire(DEMANDEE) === true && etat.lire(RECHARGEE) !== true);
  const terminee = etat.lire(TERMINEE) === true;
  // Le fil déjà fini (on revient sur l'entrée) se montre entier, sans rejouer.
  const [visibles, setVisibles] = useState(terminee ? PHRASES.length : 0);
  // L'état se lit au moment du verdict, sans redémarrer les minuteurs quand il change.
  const etatRef = useRef(etat);
  useEffect(() => {
    etatRef.current = etat;
  }, [etat]);

  useEffect(() => {
    if (reelles || !demandee || terminee) return;
    const minuteurs = PHRASES.map((p, i) => setTimeout(() => setVisibles(i + 1), p.t * 1000));
    minuteurs.push(setTimeout(() => etatRef.current.changer(TERMINEE, true), FIN * 1000));
    return () => minuteurs.forEach(clearTimeout);
  }, [reelles, demandee, terminee]);

  if (!demandee) return null;
  const montrees = phrases ?? PHRASES.slice(0, visibles);
  const atteint = montrees.length === 0 ? -1 : montrees[montrees.length - 1].jalon;
  return (
    <div className="flex flex-col gap-2 py-2" data-slot="fil-update">
      <Jalons etapes={etapes} atteint={atteint} />
      <ol className="flex flex-col gap-1.5">
        {montrees.map((p) => (
          <li key={p.texte} className="grid grid-cols-[3.25rem_1fr] gap-x-2 text-sm">
            <span className="tabular-nums text-muted-foreground">{p.heure}</span>
            <span className={p.verdict ? "font-medium" : undefined}>
              {p.texte}
              {p.note && <span className="mt-0.5 block text-xs text-muted-foreground">{p.note}</span>}
            </span>
          </li>
        ))}
      </ol>
      <p className="text-xs text-muted-foreground">
        The full story lives in the "Hermes Web" window — here, just the essentials, live.
      </p>
    </div>
  );
}
