"use client";
// L'écran « Engine update » de l'aperçu (section Hermes) : la vraie carte moteur
// (src/components/settings/agent-motor-card.tsx) — une pastille d'état, UN bouton par état, le fait
// versionné en tête d'affiche, UNE phrase par état, les notes de la version publiée et, pendant
// l'opération, son fil (fil-moteur.tsx). Les versions sont réelles (`hermes --version` : 0.23.6 ;
// dernière release GitHub : 1.0.8), les notes aussi (notes-moteur.ts), dites proprement.
// Dessin (DESIGN-EPURE §66, 381) : une seule tête — la pastille et les boutons sur une ligne, la
// version en grand, la phrase sur toute la largeur, les notes sans marques Markdown (ce que
// l'application devra rendre au report). « roll back » n'est que le lien de la phrase « Up to
// date » (la vraie carte) ; le bouton du scénario problème reste avec les incidents.
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FilMoteur, type FilMoteurReel, type OperationMoteur } from "./fil-moteur";
import { NOTES_PUBLIEES_PROPRES, VERSION_PUBLIEE_LIEN } from "./notes-moteur";
import {
  VERSION_PUBLIEE,
  avecMoteurInstalle,
  avecRetourMoteur,
  avecVerification,
  type EtatHermes,
  type MajHermes,
  type MajMoteur,
} from "./etat-hermes";

type Tone = "ok" | "warn" | "busy";

/** La pastille de la vraie carte (bits.tsx), d'un cran : un point et un mot, rien d'autre. */
function PastilleMoteur({ tone, label }: { tone: Tone; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex flex-none items-center gap-2 text-[13px] font-semibold whitespace-nowrap",
        tone === "warn" ? "text-warning" : "text-muted-foreground"
      )}
    >
      <i
        aria-hidden
        className={cn("size-2 rounded-full", {
          ok: "bg-success",
          warn: "bg-warning",
          busy: "bg-muted-foreground animate-pulse",
        })[tone]}
      />
      {label}
    </span>
  );
}

const EN_COURS: Partial<Record<MajMoteur, { label: string; tone: Tone }>> = {
  miseAJour: { label: "Updating…", tone: "busy" },
  retour: { label: "Rolling back…", tone: "busy" },
};

const operationMoteur = (e: EtatHermes): OperationMoteur | null => (e.majMoteur === "repos" ? null : e.majMoteur);

/** Ce que l'écran réel apporte en plus de l'état : la version que GitHub propose (celle de
 *  l'aperçu par défaut), les notes publiées de cette version (null : pas de notes à montrer),
 *  le fil réel de l'opération quand ses phrases sont connues, et le geste de « Check again ». */
export type SourcePanneauMoteur = {
  versionPubliee?: string;
  notes?: NotesVersion | null;
  fils?: Partial<Record<OperationMoteur, FilMoteurReel>>;
  surVerification?: () => void;
};
/** Les notes publiées d'une version : titre « What's new in X », date, résumé, liste et lien. */
export type NotesVersion = { date: string; resume: string; reste: string[]; lien: string };

/** Le libellé de la vraie carte (`libelleEtat`), dans son ordre : hors ligne, opération, versions. */
function etatMoteur(e: EtatHermes, moteurEteint: boolean, versionPubliee: string): { label: string; tone: Tone } {
  if (moteurEteint) return { label: "Reconnecting", tone: "busy" };
  const enCours = EN_COURS[e.majMoteur];
  if (enCours) return enCours;
  return e.versions.installee === versionPubliee
    ? { label: "Up to date", tone: "ok" }
    : { label: "Update available", tone: "warn" };
}

/** Le fait versionné, en tête d'affiche : « 0.23.6 → 1.0.8 » quand une version se propose ou s'installe,
 *  « 1.0.8 → 0.23.6 » pendant le retour, la version seule quand elle est à jour. */
function VersionsMoteur({ e, versionPubliee }: { e: EtatHermes; versionPubliee: string }) {
  const v = e.versions;
  const cible =
    e.majMoteur === "retour" ? v.precedente : e.majMoteur === "miseAJour" || v.installee !== versionPubliee ? versionPubliee : null;
  return (
    <p className="mt-4 text-2xl font-semibold tracking-tight text-foreground tabular-nums" data-slot="versions-moteur">
      {v.installee}
      {cible && (
        <span className="mx-2 text-muted-foreground" aria-hidden>
          →
        </span>
      )}
      {cible}
    </p>
  );
}

/** LA phrase de l'état (`FilEntete`), une par état, sur toute la largeur. */
function PhraseMoteur({
  e,
  moteurEteint,
  surRetour,
  versionPubliee,
}: {
  e: EtatHermes;
  moteurEteint: boolean;
  surRetour: () => void;
  versionPubliee: string;
}) {
  const operation = operationMoteur(e);
  const v = e.versions;
  return (
    <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground [&_b]:font-semibold [&_b]:text-foreground">
      {moteurEteint ? (
        <>The Hermes program can&apos;t be reached anymore. Nothing is lost — reconnection is automatic.</>
      ) : operation === "miseAJour" ? (
        <>Hermes is handling its own update — the steps are below, nothing for you to do.</>
      ) : operation === "retour" ? (
        <>Rolling back to the previous version — Hermes&apos;s official procedure, steps below.</>
      ) : v.installee === versionPubliee ? (
        <>
          Version <b>{v.installee}</b>
          {e.verifieeLe ? `, ${e.verifieeLe}` : ""}.{" "}
          {v.precedente && (
            <>
              The previous version (<b>{v.precedente}</b>) stays in reserve:{" "}
              <Button
                type="button"
                variant="link"
                onClick={surRetour}
                className="h-auto px-0 py-0 text-[13px] font-semibold text-foreground underline-offset-2 hover:underline"
              >
                roll back
              </Button>{" "}
              if needed.
            </>
          )}
        </>
      ) : (
        <>The current version is set aside before any change: the rollback will stay possible.</>
      )}
    </p>
  );
}

/** « Update Hermes » quand une version est proposée, « Check again » sinon (`ActionsEntete`). */
function ActionsMoteur({
  e,
  verification,
  surUpdate,
  surCheck,
  versionPubliee,
}: {
  e: EtatHermes;
  verification: boolean;
  surUpdate: () => void;
  surCheck: () => void;
  versionPubliee: string;
}) {
  const operation = operationMoteur(e);
  const disponible = e.versions.installee !== versionPubliee;
  return (
    <div className="flex flex-none flex-wrap items-center gap-2">
      {disponible && !operation && (
        <Button type="button" id="h-maj-moteur-update" onClick={surUpdate}>
          Update Hermes
        </Button>
      )}
      {!operation && (
        <Button type="button" variant="outline" id="h-maj-moteur-verifier" disabled={verification} onClick={surCheck}>
          {verification ? "Checking…" : "Check again"}
        </Button>
      )}
    </div>
  );
}

/** Les notes de la version proposée, dites proprement : le titre, la date, le résumé entier, la suite
 *  (« Full list (+N) ») et le lien de la release. */
function NotesMoteur({ versionPubliee, notes: publiees }: { versionPubliee: string; notes: NotesVersion }) {
  const [ouvertes, setOuvertes] = useState(false);
  const notes = publiees;
  return (
    <div className="mt-5 rounded-lg border border-border px-4 py-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p id="h-maj-moteur-notes" tabIndex={-1} className="text-[14px] font-semibold text-foreground">
          What&apos;s new in {versionPubliee}
        </p>
        <span className="text-[12px] text-muted-foreground">{notes.date}</span>
      </div>
      <p className="mt-2 text-[13px] leading-relaxed text-foreground">{notes.resume}</p>
      <div className="mt-2.5 flex flex-wrap items-center gap-4">
        <Button
          type="button"
          variant="link"
          id="h-maj-moteur-liste"
          onClick={() => setOuvertes((v) => !v)}
          className="h-auto px-0 py-0 text-[13px] font-semibold text-foreground hover:underline"
        >
          {ouvertes ? "Collapse the list" : `Full list (+${notes.reste.length})`}
        </Button>
        <a
          href={publiees.lien}
          target="_blank"
          rel="noreferrer"
          id="h-maj-moteur-github"
          className="text-[13px] font-semibold text-foreground underline-offset-2 hover:underline"
        >
          View on GitHub →
        </a>
      </div>
      {ouvertes && (
        <ol className="mt-3 max-h-56 list-disc space-y-1.5 overflow-y-auto border-t border-border pl-5 pt-3 text-[12.5px] leading-relaxed text-muted-foreground">
          {notes.reste.map((ligne) => (
            <li key={ligne}>{ligne}</li>
          ))}
        </ol>
      )}
    </div>
  );
}

/** Les notes de la démonstration : celles de la version publiée que l'aperçu connaît. */
const NOTES_APERCU: NotesVersion = { ...NOTES_PUBLIEES_PROPRES, lien: VERSION_PUBLIEE_LIEN };

/** « Check again » : « Checking… » le temps d'une demande, puis la note « Check started » de la vraie carte. */
const DUREE_VERIFICATION_MS = 1500;

export function PanneauMoteur({
  etat,
  changer,
  confirmer,
  moteurEteint,
  versionPubliee = VERSION_PUBLIEE,
  notes,
  fils,
  surVerification,
}: {
  etat: EtatHermes;
  changer: (maj: MajHermes) => void;
  confirmer: (message: string) => void;
  moteurEteint: boolean;
} & SourcePanneauMoteur) {
  const [verification, setVerification] = useState(false);
  useEffect(() => {
    if (!verification) return;
    const minuteur = setTimeout(() => setVerification(false), DUREE_VERIFICATION_MS);
    return () => clearTimeout(minuteur);
  }, [verification]);

  const operation = operationMoteur(etat);
  const pastille = etatMoteur(etat, moteurEteint, versionPubliee);
  const notesAffichees = notes === undefined ? NOTES_APERCU : notes;
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <PastilleMoteur tone={pastille.tone} label={pastille.label} />
        <ActionsMoteur
          e={etat}
          verification={verification}
          versionPubliee={versionPubliee}
          surUpdate={() => changer({ majMoteur: "miseAJour" })}
          surCheck={() => {
            setVerification(true);
            if (surVerification) surVerification();
            else {
              changer(avecVerification(etat));
              confirmer("Check started");
            }
          }}
        />
      </div>
      <VersionsMoteur e={etat} versionPubliee={versionPubliee} />
      <PhraseMoteur
        e={etat}
        moteurEteint={moteurEteint}
        versionPubliee={versionPubliee}
        surRetour={() => changer({ majMoteur: "retour" })}
      />
      {operation ? (
        <div className="mt-4">
          <FilMoteur
            operation={operation}
            reel={fils?.[operation]}
            onFin={() => changer(operation === "miseAJour" ? avecMoteurInstalle(etat) : avecRetourMoteur(etat))}
          />
        </div>
      ) : (
        !moteurEteint && etat.versions.installee !== versionPubliee && notesAffichees && (
          <NotesMoteur versionPubliee={versionPubliee} notes={notesAffichees} />
        )
      )}
    </div>
  );
}
