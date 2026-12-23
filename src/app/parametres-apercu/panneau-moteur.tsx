"use client";
// L'écran « Engine update » de l'aperçu (section Hermes) : la vraie carte moteur
// (src/components/settings/agent-motor-card.tsx) — une pastille d'état, UNE phrase par état,
// « Update Hermes » / « Check again », les notes de la version publiée et, pendant
// l'opération, son fil (fil-moteur.tsx). Les versions sont réelles (`hermes --version` :
// 0.23.6 ; dernière release GitHub : 1.0.8), les notes aussi (notes-moteur.ts).
// « Roll back » n'existe au repos que comme le lien de la phrase « Up to date » (la vraie
// carte) ; le bouton « Roll back to the previous version » est celui du scénario problème,
// laissé avec les incidents (DESIGN-EPURE §66).
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FilMoteur, type OperationMoteur } from "./fil-moteur";
import { NOTES_PUBLIEE, VERSION_PUBLIEE_LIEN, VERSION_PUBLIEE_NOM } from "./notes-moteur";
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

/** La pastille de la vraie carte (bits.tsx) : un point et un mot, rien d'autre. */
function PastilleMoteur({ tone, label }: { tone: Tone; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex flex-none items-center gap-1.5 text-[11px] font-semibold whitespace-nowrap",
        tone === "warn" ? "text-warning" : "text-muted-foreground"
      )}
    >
      <i
        aria-hidden
        className={cn("size-[7px] rounded-full", {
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

/** Le libellé de la vraie carte (`libelleEtat`), dans son ordre : hors ligne, opération, versions. */
function etatMoteur(e: EtatHermes, moteurEteint: boolean): { label: string; tone: Tone } {
  if (moteurEteint) return { label: "Reconnecting", tone: "busy" };
  const enCours = EN_COURS[e.majMoteur];
  if (enCours) return enCours;
  return e.versions.installee === VERSION_PUBLIEE
    ? { label: "Up to date", tone: "ok" }
    : { label: "Update available", tone: "warn" };
}

const operationMoteur = (e: EtatHermes): OperationMoteur | null => (e.majMoteur === "repos" ? null : e.majMoteur);

/** LA phrase de l'en-tête, une par état (`FilEntete`) : la version ne vit qu'ici. */
function PhraseMoteur({ e, moteurEteint, surRetour }: { e: EtatHermes; moteurEteint: boolean; surRetour: () => void }) {
  const operation = operationMoteur(e);
  const v = e.versions;
  return (
    <p className="mt-1 max-w-[520px] text-[12.5px] leading-relaxed text-muted-foreground [&_b]:font-semibold [&_b]:text-foreground">
      {moteurEteint ? (
        <>The Hermes program can&apos;t be reached anymore. Nothing is lost — reconnection is automatic.</>
      ) : operation === "miseAJour" ? (
        <>Hermes is handling its own update — the steps are below, nothing for you to do.</>
      ) : operation === "retour" ? (
        <>Rolling back to the previous version — Hermes&apos;s official procedure, steps below.</>
      ) : v.installee === VERSION_PUBLIEE ? (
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
                className="h-auto px-0 py-0 text-[12.5px] font-semibold text-foreground underline-offset-2 hover:underline"
              >
                roll back
              </Button>{" "}
              if needed.
            </>
          )}
        </>
      ) : (
        <>
          Hermes <b>{VERSION_PUBLIEE}</b> is available (you have <b>{v.installee}</b>). The current version is set
          aside before any change: the rollback will stay possible.
        </>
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
}: {
  e: EtatHermes;
  verification: boolean;
  surUpdate: () => void;
  surCheck: () => void;
}) {
  const operation = operationMoteur(e);
  const disponible = e.versions.installee !== VERSION_PUBLIEE;
  return (
    <div className="flex flex-none flex-wrap items-center gap-2">
      {disponible && !operation && (
        <Button type="button" variant="primary" size="sm" id="h-maj-moteur-update" onClick={surUpdate}>
          Update Hermes
        </Button>
      )}
      {!operation && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          id="h-maj-moteur-verifier"
          disabled={verification}
          onClick={surCheck}
        >
          {verification ? "Checking…" : "Check again"}
        </Button>
      )}
    </div>
  );
}

/** Les notes de la version proposée (`ApercuNotes`) : trois lignes, « Full list (+N) », le lien GitHub. */
function NotesMoteur() {
  const [ouvertes, setOuvertes] = useState(false);
  const reste = NOTES_PUBLIEE.length - 3;
  return (
    <div className="mt-3 max-w-[520px] rounded-lg border border-border px-3 py-2.5 text-[12.5px] text-muted-foreground">
      <p id="h-maj-moteur-notes" tabIndex={-1} className="mb-1.5 text-[12.5px] font-semibold text-foreground">
        What&apos;s new in {VERSION_PUBLIEE_NOM}
      </p>
      {NOTES_PUBLIEE.slice(0, 3).map((l) => (
        <p key={l} className="mb-1 truncate">
          · {l}
        </p>
      ))}
      <div className="mt-1.5 flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="link"
          id="h-maj-moteur-liste"
          onClick={() => setOuvertes((v) => !v)}
          className="h-auto px-0 py-0 text-[12.5px] font-semibold text-foreground hover:underline"
        >
          {ouvertes ? "Collapse the list" : `Full list (+${reste})`}
        </Button>
        <a
          href={VERSION_PUBLIEE_LIEN}
          target="_blank"
          rel="noreferrer"
          id="h-maj-moteur-github"
          className="h-auto px-0 py-0 text-[12.5px] font-semibold text-foreground hover:underline"
        >
          View on GitHub →
        </a>
      </div>
      {ouvertes && (
        <div className="mt-1.5 max-h-40 overflow-y-auto border-t border-border pt-1.5">
          {NOTES_PUBLIEE.slice(3).map((l) => (
            <p key={l} className="mb-1 truncate">
              · {l}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

/** « Check again » : « Checking… » le temps d'une demande, puis la note « Check started » de la vraie carte. */
const DUREE_VERIFICATION_MS = 1500;

export function PanneauMoteur({
  etat,
  changer,
  confirmer,
  moteurEteint,
}: {
  etat: EtatHermes;
  changer: (maj: MajHermes) => void;
  confirmer: (message: string) => void;
  moteurEteint: boolean;
}) {
  const [verification, setVerification] = useState(false);
  useEffect(() => {
    if (!verification) return;
    const minuteur = setTimeout(() => setVerification(false), DUREE_VERIFICATION_MS);
    return () => clearTimeout(minuteur);
  }, [verification]);

  const operation = operationMoteur(etat);
  const pastille = etatMoteur(etat, moteurEteint);
  return (
    <div className="max-w-[760px]">
      <div className="flex flex-wrap items-start justify-between gap-x-3.5 gap-y-2">
        <div className="min-w-[200px] flex-1">
          <h2 className="flex flex-wrap items-center gap-2.5 text-[14px] font-bold">
            Hermes <PastilleMoteur tone={pastille.tone} label={pastille.label} />
          </h2>
          <PhraseMoteur
            e={etat}
            moteurEteint={moteurEteint}
            surRetour={() => changer({ majMoteur: "retour" })}
          />
        </div>
        <ActionsMoteur
          e={etat}
          verification={verification}
          surUpdate={() => changer({ majMoteur: "miseAJour" })}
          surCheck={() => {
            setVerification(true);
            changer(avecVerification(etat));
            confirmer("Check started");
          }}
        />
      </div>
      {operation ? (
        <FilMoteur
          operation={operation}
          onFin={() => changer(operation === "miseAJour" ? avecMoteurInstalle(etat) : avecRetourMoteur(etat))}
        />
      ) : (
        !moteurEteint && etat.versions.installee !== VERSION_PUBLIEE && <NotesMoteur />
      )}
    </div>
  );
}
