"use client";

// Carte « Hermes » (v3 — v0.5.1), maquette validée
// design/maquette-systeme-v3.html : LA carte du moteur, même grammaire
// que la carte application (system-section.tsx). Ce qui change par
// rapport à la v0.4.1 : plus de lignes techniques en tableau (version
// installée / dernière release / dernier contact / liaison) — la version
// ne vit plus que dans le fil, en une phrase ; l'historique (ex carnet
// de bord) devient un repli de LA carte ; le « filet de sécurité » et
// la « liste des changements » ne sont plus des panneaux, ils sont des
// moments du fil ; le repli « autre poste » reste un lien discret qui
// ouvre l'étape guidée.
//
// v0.5.1 (revue) : la mécanique du fil vient de fil-live.tsx (partagée
// avec la carte application — plus de duplication). Quatre correctifs :
// (1) le battement lastSeen/onAny est RETIRÉ — il re-rendait la carte à
// chaque événement socket pour une valeur qui n'était plus affichée ;
// (2) garde de fraîcheur 10 min au montage : un verdict d'hier ne
// ressuscite plus le fil « Terminé » (même garde que la carte
// application, sauf opération en cours connue du service) ;
// (3) le bouton « Revérifier » est de nouveau présent quand Hermes
// n'est pas détecté (le fil y renvoie — régression v0.5.0) ;
// (4) les liens du fil sont de vrais éléments actionnables au clavier
// (des <a href> avec preventDefault, focusables — plus de <a> muets).
//
// Ce que la v3 conserve précieusement du v0.4 : le contrôle des sens,
// la détection « problème depuis la mise à jour » (rouge + retour
// arrière), le message prêt à copier, la fenêtre de confirmation 3
// promesses, et la SURCOUCHE — mise à jour et retour utilisent les
// commandes officielles de Hermes. L'interface demande, raconte et
// vérifie — Hermes agit.
//
// NB : l'étape guidée « autre poste » affiche adresse + code d'accès
// mais ne câble pas encore l'action de liaison (aucun envoi sans
// validation — comportement inchangé depuis v0.4.1, le branchement
// gateway:set reste à faire, cf. FORK.md §9).

import { useCallback, useEffect, useMemo, useState, type Dispatch, type SetStateAction } from "react";
import { Check, ChevronDown, Copy } from "lucide-react";
import { Pastille } from "@/components/settings/bits";
import { ConfirmDestructiveDialog } from "@/components/shared/confirm-destructive-dialog";
import {
  type FilLigne,
  heureVersMs,
  jalonsHtml,
  parseFil,
  traduireLigneMotor,
  useTick,
  verdictMotor,
} from "@/components/settings/fil-live";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { emitAck } from "@/lib/emit-ack";
import { getSocket } from "@/lib/socket";
import type {
  AgentRelease,
  MotorState,
  MotorOp,
  MotorControl,
  MotorJournalEntry as JournalWire,
} from "@/lib/chat-types";

export interface AgentMotorCardProps {
  /** État RÉEL de la socket vers le service — la pastille « connecté »
   *  suit ce flux (un seul flux, aucune requête dédiée). */
  connected?: boolean;
  /** Navigation vers la page Stockage (lien « documents générés »). */
  onNavigateStorage?: () => void;
  /** Revue 95 : branchement d'une gateway distante (repli « autre poste »)
   *  — l'ancien formulaire fantôme (champs muets) est maintenant relié :
   *  la validation appelle gateway:set via SettingsPanel. */
  onConnectGateway?: (
    url: string,
    token?: string
  ) => Promise<{ ok: boolean; error?: string }>;
}

const hf = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" });
const df = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

const JALONS_MAJ = ["Demande envoyée", "Sauvegarde", "Mise à jour", "Contrôle"];
const JALONS_RETOUR = ["Demande envoyée", "Arrêt", "Retour aux fichiers", "Contrôle"];

// ── Découpage en sous-cartes feuilles (chantier UI 2026-11-25) ─────────
// La carte (CC 179 au crapper) est démontée en trois feuilles appelées
// dans l'ordre du rendu, corps déplacés VERBATIM (aucune ligne de JSX ni
// de handler modifiée — les closures deviennent des props typées du même
// nom), par chirurgie ancrée (ce script, versionné) :
//   AgentMotorEnTete  — pastille, le fil (une phrase par état), la cause
//                       connue et les boutons d'action (toujours rendus) ;
//   AgentMotorBlocs   — les blocs d'état conditionnels : notes de version,
//                       scénario « problème », fil live de l'opération ;
//   AgentMotorReplis  — les replis et le pied de carte : « autre poste »,
//                       historique, lien documents générés.
// L'état de la carte reste dans l'orchestrateur (AgentMotorCard), sauf les
// états purement locaux d'un bloc (replis notes/diagnostic, copie, champs
// « autre poste ») qui descendent dans leur feuille — même durée de vie
// (les feuilles sont montées en continu). Structure DOM inchangée (mêmes
// nœuds dans le même ordre) ; props publiques de la carte inchangées.
/** Feuille 1 — l'en-tête de la carte : pastille, le fil (une phrase par
 *  état), la cause connue et les boutons d'action. Corps déplacé VERBATIM
 *  de l'orchestrateur (chantier UI 2026-11-25) ; la pastille et le libellé
 *  d'état sont dérivés des mêmes entrées, devenues des props. */
interface AgentMotorEnTeteProps {
  connected: boolean;
  op: MotorOp;
  installed: string | null;
  release: AgentRelease | null;
  previous: string | null;
  verifieLabel: string | null;
  stateConnu: boolean;
  pbDetecte: boolean;
  state: MotorState | null;
  checking: boolean;
  requesting: boolean;
  requestUpdate: () => void;
  requestCheck: () => void;
  setConfirmOpen: Dispatch<SetStateAction<boolean>>;
  setAdvOpen: Dispatch<SetStateAction<boolean>>;
}

function AgentMotorEnTete({
  connected,
  op,
  installed,
  release,
  previous,
  verifieLabel,
  stateConnu,
  pbDetecte,
  state,
  checking,
  requesting,
  requestUpdate,
  requestCheck,
  setConfirmOpen,
  setAdvOpen,
}: AgentMotorEnTeteProps) {
  const tone = toneDuMoteur({ connected, op, pbDetecte, release, installed });
  const etatLabel = libelleEtat({ connected, op, pbDetecte, release, installed });

  return (
    <>
        <div className="flex flex-wrap items-start justify-between gap-x-3.5 gap-y-2 max-[560px]:flex-col max-[560px]:items-stretch">
          <div className="min-w-[200px] flex-1">
            <h2 id="t-motor" className="flex flex-wrap items-center gap-2.5 text-[14px] font-bold">
              Hermes <Pastille tone={tone} label={etatLabel} />
            </h2>

            {/* LE fil : une phrase par état — la version ne vit qu'ici. */}
            <FilEntete
              connected={connected}
              op={op}
              pbDetecte={pbDetecte}
              release={release}
              installed={installed}
              verifieLabel={verifieLabel}
              previous={previous}
              setConfirmOpen={setConfirmOpen}
              setAdvOpen={setAdvOpen}
            />
            {/* Cause connue (refonte (69), loi 2 « un échec = cause ») :
                quand la gateway est lancée mais muette, le service lit la
                dernière ligne parlante de SON journal et la montre ici —
                plus jamais un « éteint » sans mot. ((82)) si cette cause
                est un défaut de modules/dépendances, le remède est la
                RELANCE de l'application — son lanceur extrait et installe
                les dépendances depuis le dépôt du projet ((80)) — pas la
                mise à jour de la CLI du poste, qui n'y répond pas : on le
                dit au lieu de laisser croire que le bouton corrige. */}
            <CauseConnue connected={connected} op={op} state={state} />
          </div>

          {/* Lot audit : classe Tailwind corrompue réparée (voir system-section). */}
          <ActionsEntete
            pbDetecte={pbDetecte}
            previous={previous}
            release={release}
            op={op}
            requesting={requesting}
            requestUpdate={requestUpdate}
            requestCheck={requestCheck}
            checking={checking}
            installed={installed}
            connected={connected}
            stateConnu={stateConnu}
            setConfirmOpen={setConfirmOpen}
          />
        </div>
    </>
  );
}

// ── Sous-feuilles d'AgentMotorBlocs (audit CRAP 2026-11, P4-j) : corps VERBATIM
// découpés du HEAD (aucun renommage) ; les commentaires qui PRÉCÈDENT un bloc
// restent au site d'appel, ceux qui sont DANS un bloc partent avec leur corps.
// Les états purement locaux descendent dans leur feuille, montée en continu
// (chaque bloc RÉÉMET son `{cond ? (` ouvrant) — durée de vie et DOM identiques.

/** Texte « message à transmettre » du scénario problème : vide hors problème. */
function messageDiagnostic(pbDetecte: boolean, control: MotorControl | null, previous: string | null) {
  /** Message à transmettre (copier-coller) si le contrôle échoue. */
  const messageATransmettre = pbDetecte
    ? [
        "Message préparé pour la personne qui adapte l'interface :",
        `— moteur Hermes : ${control?.versionLue ?? "?"} (mise à jour récente vue par l'interface)`,
        `— liaison gateway : ${control?.liaison === "ok" ? "fonctionne" : "en échec"}`,
        `— liste des modèles : ${control?.modeles === "ok" ? "fonctionne" : "en échec"}`,
        `— détail : ${control?.detail ?? "-"}`,
        previous ? `— retour arrière vers ${previous} : disponible` : "-",
      ].join("\n")
    : "";

  return messageATransmettre;
}

/** Copie du message préparé : « Copié » 2 s, ou toast d'échec. */
function useCopieMessage(messageATransmettre: string) {
  const { toast } = useToast();

  const [copied, setCopied] = useState(false);

  const copierMessage = async () => {
    try {
      await navigator.clipboard.writeText(messageATransmettre);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Lot audit : échec de copie = retour visible, plus un clic mort.
      setCopied(false);
      toast({
        title: "Copie impossible",
        description: "Sélectionnez le texte du message et copiez-le à la main.",
        variant: "destructive",
      });
    }
  };

  return { copied, copierMessage };
}

/** Fil de l'opération en cours : verdict, lignes, jalon courant, âge d'une ligne. */
function useFilOperation(op: MotorOp, log: string | null) {
  // ── Fil de l'opération en cours ─────────────────────────────────────
  const verdict = log !== null ? verdictMotor(log) : null;
  const fil = useMemo(() => (log !== null ? parseFil(log, traduireLigneMotor) : []), [log]);
  const jalonCourant = useMemo(() => {
    if (verdict === "ok") return -1;
    let max = 0;
    for (const l of fil) if (l.jalon > max) max = l.jalon;
    return max;
  }, [fil, verdict]);

  const tick = useTick(!!op);
  const ageLigne = (l: FilLigne): string | null => {
    if (!l.heure) return null;
    const age = Math.max(1, Math.round((tick - heureVersMs(l.heure)) / 1000));
    // Lot audit : format FR — plus de « il y a 600 s » au bout d'une minute.
    if (age < 60) return `il y a ${age} s`;
    return `il y a ${Math.floor(age / 60)} min`;
  };

  return { verdict, fil, jalonCourant, ageLigne };
}

/** Aperçu des changements de la release : 3 lignes, repli, marqueur « touche l'interface ». */
function ApercuNotes(props: { release: AgentRelease | null; op: MotorOp }) {
  const { release, op } = props;
  const [notesOpen, setNotesOpen] = useState(false);

  // Notes de version : les 3 premières entrées (aperçu borné maquette),
  // tout le reste au repli — jamais un mur.
  const notesToutes = (release?.notes ?? "")
    .split("\n")
    .filter((l) => l.trim().length > 0);
  const notesApercu = notesToutes.slice(0, 3);
  const notesReste = notesToutes.length - notesApercu.length;

  return (
    <>
        {release && !op ? (
          <div className="mt-3">
            {release.touchesInterface ? (
              <p
                className="mb-2 flex items-start gap-1.5 rounded-lg border border-warning/35 bg-warning/10 px-3 py-2 text-[12.5px] font-medium text-warning"
                role="alert"
              >
                <span aria-hidden>⚠</span>
                <span>Cette version touche la liaison avec l&apos;application — un contrôle automatique suivra la mise à jour.</span>
              </p>
            ) : null}
            {notesApercu.length > 0 ? (
              // Revue P1-P7 : le bloc déplié sort du clamp — l'ancien
              // conteneur max-h-[132px] overflow-hidden cachait aussi la
              // liste complète (notesOpen) : texte déplié invisible.
              <div className={`rounded-lg border border-border px-3 py-2.5 text-[12.5px] text-muted-foreground ${notesOpen ? "" : "max-h-[132px] overflow-hidden"}`}>
                <p className="mb-1.5 text-[12.5px] font-semibold text-foreground">
                  Ce qui change dans {release.name ?? release.tag}
                </p>
                {notesApercu.map((l, i) => (
                  <p key={i} className="mb-1 truncate">· {l}</p>
                ))}
                {notesReste > 0 || release.url ? (
                  <div className="mt-1.5 flex flex-wrap items-center gap-3">
                    {notesReste > 0 ? (
                      <Button
                        type="button"
                        variant="link"
                        onClick={() => setNotesOpen((v) => !v)}
                        className="h-auto px-0 py-0 text-[12.5px] font-semibold text-hermes-text hover:underline"
                      >
                        {notesOpen ? "Réduire la liste" : `Toute la liste (+${notesReste})`}
                      </Button>
                    ) : null}
                    {release.url ? (
                      <a
                        href={release.url}
                        target="_blank"
                        rel="noreferrer"
                        className="h-auto px-0 py-0 text-[12.5px] font-semibold text-hermes-text hover:underline"
                      >
                        Voir sur GitHub →
                      </a>
                    ) : null}
                  </div>
                ) : null}
                {notesOpen ? (
                  <div className="mt-1.5 max-h-40 overflow-y-auto border-t border-border pt-1.5">
                    {notesToutes.slice(3).map((l, i) => (
                      <p key={i} className="mb-1 truncate">· {l}</p>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : (
              <p className="text-[11px] text-muted-foreground">(pas de liste publiée)</p>
            )}
          </div>
        ) : null}

    </>
  );
}

/** Scénario « problème » : retour arrière d'abord, message prêt à copier ensuite. */
function ScenarioProbleme(props: {
  pbDetecte: boolean;
  op: MotorOp;
  previous: string | null;
  control: MotorControl | null;
}) {
  const { pbDetecte, op, previous, control } = props;
  const [diagOpen, setDiagOpen] = useState(false);

  const messageATransmettre = messageDiagnostic(pbDetecte, control, previous);
  const { copied, copierMessage } = useCopieMessage(messageATransmettre);

  return (
    <>
        {pbDetecte && !op ? (
          <div className="mt-3 rounded-lg border border-border px-3.5 py-3">
            <p className="text-[12.5px] font-bold">Deux façons de s&apos;en sortir</p>
            <p className="mt-0.5 mb-2 text-[12.5px] leading-relaxed text-muted-foreground">
              La plus simple d&apos;abord — le retour arrière utilise la procédure
              officielle de Hermes et ne touche à rien d&apos;autre.
            </p>
            {!previous ? (
              <p className="text-[12.5px] text-muted-foreground">
                (La version d&apos;avant n&apos;est plus en réserve — «&nbsp;Revérifier&nbsp;»
                pour retenter la liaison.)
              </p>
            ) : null}
            <p className="text-[12.5px] leading-relaxed text-muted-foreground">
              Si vous préférez décrire le problème à la personne qui maintient
              l&apos;application&nbsp;:{" "}
              <Button
                type="button"
                variant="link"
                onClick={() => setDiagOpen((v) => !v)}
                className="h-auto cursor-pointer px-0 py-0 font-semibold text-hermes-text hover:underline"
              >
                préparer un message prêt à copier
              </Button>.
            </p>
            {diagOpen ? (
              <div className="mt-2">
                <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg border border-border bg-background px-3 py-2 font-mono text-[11px] leading-relaxed text-muted-foreground">
                  {messageATransmettre}
                </pre>
                <Button
                  type="button"
                  variant="link"
                  onClick={copierMessage}
                  className="mt-1.5 inline-flex h-auto cursor-pointer items-center gap-1.5 px-0 py-0 text-[11px] font-semibold text-hermes-text hover:underline"
                >
                  {copied ? <Check className="size-[13px]" strokeWidth={2.5} /> : <Copy className="size-[13px]" strokeWidth={2.5} />}
                  {copied ? "Copié" : "Copier le message"}
                </Button>
              </div>
            ) : null}
          </div>
        ) : null}

    </>
  );
}

/** Une ligne du fil live : heure, texte, âge de la dernière ligne en cours. */
function LigneFil(props: {
  l: FilLigne;
  i: number;
  arr: FilLigne[];
  op: MotorOp;
  ageLigne: (l: FilLigne) => string | null;
}) {
  const { l, i, arr, op, ageLigne } = props;
  return (
                  <p
                    className={
                      "flex items-baseline gap-2.5 text-[12.5px] " +
                      (l.classe === "cur" || (l.classe === "" && i === arr.length - 1 && op)
                        ? "text-foreground before:inline-block before:size-[6px] before:flex-none before:rounded-full before:bg-hermes before:align-[1px] before:animate-pulse before:content-['']"
                        : l.classe === "ok"
                          ? "text-foreground before:mr-0 before:font-bold before:text-success before:content-['✓']"
                          : l.classe === "ko"
                            ? "text-foreground before:mr-0 before:font-bold before:text-destructive before:content-['✕']"
                            : "text-muted-foreground")
                    }
                  >
                    {l.heure ? (
                      <span className="flex-none font-mono text-[11px] tabular-nums text-muted-foreground opacity-80">
                        {l.heure}
                      </span>
                    ) : null}
                    <span className="min-w-0 flex-1">{l.texte}</span>
                    {op && i === arr.length - 1 && l.heure ? (
                      <span className="flex-none text-[11px] text-muted-foreground">{ageLigne(l)}</span>
                    ) : null}
                  </p>
  );
}

/** Fil live de l'opération (ou verdict frais) : jalons, déroulé, « Terminé ». */
function FilLive(props: { op: MotorOp; log: string | null }) {
  const { op, log } = props;
  const { verdict, fil, jalonCourant, ageLigne } = useFilOperation(op, log);
  return (
    <>
        {(op || (log !== null && verdict !== null)) && log !== null ? (
          <div className="mt-3 overflow-hidden rounded-[10px] border border-border">
            {op ? (
              <div className="flex flex-wrap items-center gap-2.5 px-3.5 pb-0.5 pt-2.5">
                {jalonsHtml(op.kind === "update" ? JALONS_MAJ : JALONS_RETOUR, jalonCourant)}
              </div>
            ) : null}
            <div className="mt-2 border-t border-border bg-background px-3.5 pb-3 pt-2.5">
              <div className="flex flex-col gap-1">
                {fil.slice(-6).map((l, i, arr) => (
                  <LigneFil
                    key={i}
                    l={l}
                    i={i}
                    arr={arr}
                    op={op}
                    ageLigne={ageLigne}
                  />
                ))}
              </div>
              {!op && verdict === "ok" ? (
                <p className="mt-2 text-[11px] text-muted-foreground">
                  Terminé — l&apos;historique ci-dessous garde la trace complète.
                </p>
              ) : null}
            </div>
          </div>
        ) : null}

    </>
  );
}

/** Feuille 2 — les blocs d'état conditionnels : aperçu des changements de
 *  la release, scénario « problème » avec message prêt à copier, fil live
 *  de l'opération (jalons + déroulé + verdict frais). Corps déplacés
 *  VERBATIM de l'orchestrateur (chantier UI 2026-11-25) ; les états
 *  purement locaux de ces blocs (replis notes/diagnostic, copie) descendent
 *  dans leurs sous-feuilles (ApercuNotes, ScenarioProbleme, FilLive — audit
 *  CRAP 2026-11, P4-j) ; mêmes nœuds, même durée de vie (les feuilles sont
 *  montées en continu et réémettent leur ouvrant). */
interface AgentMotorBlocsProps {
  release: AgentRelease | null;
  op: MotorOp;
  pbDetecte: boolean;
  previous: string | null;
  control: MotorControl | null;
  log: string | null;
}

function AgentMotorBlocs({
  release,
  op,
  pbDetecte,
  previous,
  control,
  log,
}: AgentMotorBlocsProps) {
  return (
    <>
        {/* Aperçu des changements (état disponible) : 3 lignes + repli +
            marqueur « touche l'interface ». Arbitrage v3 : cet aperçu
            n'existe que pour Hermes — l'application n'a pas de notes de
            version publiées (elle se compare en révisions brutes). */}
        <ApercuNotes
          release={release}
          op={op}
        />

        {/* Scénario problème : deux façons de s'en sortir (maquette) —
            retour arrière d'abord (procédure officielle), message prêt
            à copier ensuite. */}
        <ScenarioProbleme
          pbDetecte={pbDetecte}
          op={op}
          previous={previous}
          control={control}
        />

        {/* Opération en cours (ou verdict frais) : le fil live. */}
        <FilLive
          op={op}
          log={log}
        />
    </>
  );
}

// ── Feuilles d'AgentMotorReplis (audit CRAP 2026-11, P4-ac) : gestes de la
// gateway distante en fonctions de module, historique en composants. Corps
// VERBATIM : seules les références sorties de portée sont reprises (liste dans
// la preuve).

interface RepliGatewayDeps {
  onConnectGateway?: (
    url: string,
    token?: string
  ) => Promise<{ ok: boolean; error?: string }>;
  advUrl: string;
  advToken: string;
  setAdvBusy: Dispatch<SetStateAction<boolean>>;
  setAdvOpen: Dispatch<SetStateAction<boolean>>;
  setAdvUrl: Dispatch<SetStateAction<string>>;
  setAdvToken: Dispatch<SetStateAction<string>>;
  toast: ToastFn;
}

interface LigneJournalProps {
  e: JournalWire;
}

/** Relie cette application à une gateway distante (rien ne part sans validation). */
async function relierGateway(deps: RepliGatewayDeps) {
  const {
    onConnectGateway,
    advUrl,
    advToken,
    setAdvBusy,
    setAdvOpen,
    setAdvUrl,
    setAdvToken,
    toast,
  } = deps;
                    if (!onConnectGateway || !advUrl.trim()) return;
                    setAdvBusy(true);
                    try {
                      const res = await onConnectGateway(
                        advUrl.trim(),
                        advToken.trim() || undefined,
                      );
                      if (res.ok) {
                        toast({ title: "Gateway reliée", description: `Branché sur ${advUrl.trim()}.` });
                        setAdvOpen(false);
                        setAdvUrl("");
                        setAdvToken("");
                      } else {
                        toast({
                          title: "Branchement refusé",
                          description: res.error ?? "La gateway n'a pas répondu.",
                          variant: "destructive",
                        });
                      }
                    } catch (err) {
                      toast({
                        title: "Branchement refusé",
                        description: err instanceof Error ? err.message : "Erreur inconnue",
                        variant: "destructive",
                      });
                    } finally {
                      setAdvBusy(false);
                    }
}

/** Débranche la gateway distante : retour au défaut automatique (agent local). */
async function debrancherGateway(deps: RepliGatewayDeps) {
  const {
    onConnectGateway,
    setAdvBusy,
    setAdvOpen,
    setAdvUrl,
    setAdvToken,
    toast,
  } = deps;
                      if (!onConnectGateway) return;
                      setAdvBusy(true);
                      try {
                        const res = await onConnectGateway("");
                        if (res.ok) {
                          toast({ title: "Gateway débranchée", description: "Retour au défaut automatique (agent local)." });
                          setAdvOpen(false);
                          setAdvUrl("");
                          setAdvToken("");
                        } else {
                          toast({
                            title: "Débranchement refusé",
                            description: res.error ?? "La gateway n'a pas répondu.",
                            variant: "destructive",
                          });
                        }
                      } finally {
                        setAdvBusy(false);
                      }
}

/** Une ligne d'historique : heure, libellé, version et verdict. */
function LigneJournal({ e }: LigneJournalProps) {
  return (
                  <div
                    key={e.id}
                    className="flex flex-wrap items-baseline justify-between gap-x-3.5 gap-y-0.5 border-b border-border py-1.5 last:border-b-0"
                  >
                    <span className="flex-none font-mono text-[11px] tabular-nums text-muted-foreground">
                      {df.format(new Date(e.at))}
                    </span>
                    <span className="min-w-0 flex-1 text-[12.5px]">
                      {e.label}
                      {e.version ? <b className="ml-1.5 font-mono text-[11px] tabular-nums">v{e.version}</b> : null}
                    </span>
                    <span
                      className={
                        "flex-none text-[11px] font-semibold " +
                        (e.resultat === "ok" ? "text-success" : e.resultat === "echec" ? "text-destructive" : "text-muted-foreground")
                      }
                    >
                      {e.resultat === "ok" ? "✓" : e.resultat === "echec" ? "✕" : "·"}
                    </span>
                  </div>
  );
}

/** Historique de la carte : les huit dernières étapes, compte honnête. */
function HistoriqueEtapes({ journal }: { journal: JournalWire[] }) {
  return (
        <details className="mt-2 group">
          <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 py-1 text-[12.5px] font-semibold text-muted-foreground transition-colors hover:text-foreground [&::-webkit-details-marker]:hidden">
            <ChevronDown className="size-[11px] transition-transform group-open:rotate-180" strokeWidth={3} />
            Historique · {journal.length} étape{journal.length > 1 ? "s" : ""}
          </summary>
          <div className="mt-1.5 rounded-[10px] border border-dashed border-border px-4 py-2">
            {journal.length === 0 ? (
              <p className="py-1 text-[12.5px] text-muted-foreground">
                Rien pour l&apos;instant — l&apos;historique se remplit à la première vérification.
              </p>
            ) : (
              <>
                {journal.slice(0, 8).map((e) => (
                  <LigneJournal key={e.id} e={e} />
                ))}
                {/* Lot audit : l'en-tête annonçait N étapes mais n'en montrait
                    que 8 — le compte est maintenant honnête. */}
                {journal.length > 8 ? (
                  <p className="pt-1.5 text-[11px] text-muted-foreground">
                    Les 8 plus récentes sont affichées sur {journal.length}.
                  </p>
                ) : null}
              </>
            )}
          </div>
        </details>
  );
}

/** Feuille 3 — les replis et le pied de carte : étape guidée « autre poste »
 *  (formulaire relié à gateway:set), historique (ex carnet de bord) et lien
 *  documents générés. Corps déplacés VERBATIM de l'orchestrateur (chantier
 *  UI 2026-11-25) ; les champs contrôlés du formulaire descendent ici. */
interface AgentMotorReplisProps {
  op: MotorOp;
  pbDetecte: boolean;
  state: MotorState | null;
  journal: JournalWire[];
  installed: string | null;
  onNavigateStorage?: () => void;
  advOpen: boolean;
  setAdvOpen: Dispatch<SetStateAction<boolean>>;
  onConnectGateway?: (
    url: string,
    token?: string
  ) => Promise<{ ok: boolean; error?: string }>;
}

function AgentMotorReplis({
  op,
  pbDetecte,
  state,
  journal,
  installed,
  onNavigateStorage,
  advOpen,
  setAdvOpen,
  onConnectGateway,
}: AgentMotorReplisProps) {
  const { toast } = useToast();
  // Revue 95 : champs contrôlés du repli « autre poste » (advOpen reste à
  // l'orchestrateur — le lien du fil de l'en-tête l'ouvre aussi).
  const [advUrl, setAdvUrl] = useState("");
  const [advToken, setAdvToken] = useState("");
  const [advBusy, setAdvBusy] = useState(false);

  return (
    <>
        {/* Le repli « autre poste » : lien discret, étape guidée (v3 —
            plus de formulaire fantôme : rien n'est envoyé sans validation). */}
        {!op && !pbDetecte ? (
          <>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setAdvOpen((v) => !v)}
              aria-expanded={advOpen}
              className="mt-2 inline-flex cursor-pointer items-center gap-1.5 py-1 text-[12.5px] font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              <ChevronDown
                className={"size-[11px] transition-transform " + (advOpen ? "rotate-180" : "")}
                strokeWidth={3}
              />
              Hermes est installé sur un autre poste
            </Button>
            {advOpen ? (
              <div className="mt-1.5 rounded-[10px] border border-dashed border-border px-4 py-3.5">
                <p className="text-[12.5px] font-bold">Le relier à cette application</p>
                <p className="mb-3 mt-0.5 text-[12.5px] leading-relaxed text-muted-foreground">
                  Si Hermes tourne sur un autre ordinateur que celui-ci, indiquez
                  ici son adresse et son code d&apos;accès. Rien ne change avant que
                  vous validiez.
                </p>
                <label className="mt-2.5 block">
                  <span className="mb-1 block text-[11px] font-semibold text-muted-foreground">Adresse du moteur</span>
                  <Input
                    type="text"
                    value={advUrl}
                    onChange={(e) => setAdvUrl(e.target.value)}
                    placeholder="https://adresse-du-poste"
                    className="h-9 w-full rounded-lg border border-border bg-card px-2.5 text-[12.5px] text-foreground outline-none focus-visible:border-hermes/60"
                  />
                </label>
                <label className="mt-2.5 block">
                  <span className="mb-1 block text-[11px] font-semibold text-muted-foreground">Code d&apos;accès</span>
                  <Input
                    type="password"
                    value={advToken}
                    onChange={(e) => setAdvToken(e.target.value)}
                    placeholder="••••••••"
                    className="h-9 w-full rounded-lg border border-border bg-card px-2.5 text-[12.5px] text-foreground outline-none focus-visible:border-hermes/60"
                  />
                </label>
                {/* Revue 95 : la validation câble le branchement (gateway:set
                    via SettingsPanel) — rien ne part sans ce bouton. */}
                <Button
                  type="button"
                  disabled={advBusy || !advUrl.trim() || !onConnectGateway}
                  onClick={() =>
                    void relierGateway({
                      onConnectGateway,
                      advUrl,
                      advToken,
                      setAdvBusy,
                      setAdvOpen,
                      setAdvUrl,
                      setAdvToken,
                      toast,
                    })
                  }
                  className="mt-3 h-8 w-full rounded-lg bg-hermes text-[12.5px] font-semibold text-hermes-foreground hover:bg-hermes/90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {advBusy ? "Branchement…" : "Relier cette gateway"}
                </Button>
                {/* Revue P1-P7 : DÉBRANCHEMENT — l'ancien formulaire n'offrait
                    aucun moyen de quitter une gateway distante une fois
                    configurée (gateway:set avec url vide = retour au défaut
                    automatique ws://127.0.0.1:9120). */}
                {state?.gatewayUrl ? (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={advBusy}
                    onClick={() =>
                      void debrancherGateway({
                        onConnectGateway,
                        advUrl,
                        advToken,
                        setAdvBusy,
                        setAdvOpen,
                        setAdvUrl,
                        setAdvToken,
                        toast,
                      })
                    }
                    className="mt-2 h-8 w-full rounded-lg border-border text-[12.5px] font-semibold text-muted-foreground hover:text-foreground"
                  >
                    Débrancher cette gateway
                  </Button>
                ) : null}
              </div>
            ) : null}
          </>
        ) : null}

        {/* Historique (ex carnet de bord) : repli de LA carte — plus de
            carte séparée, plus de redite. <details> natif : l'état ouvert
            vit dans le DOM, pas dans React. */}
        <HistoriqueEtapes journal={journal} />

        {/* Lien documents générés : un lien du fil, pas un bouton en pied
            de carte (v3 : les détails sont des liens, pas des panneaux). */}
        {onNavigateStorage && installed ? (
          <Button
            type="button"
            variant="link"
            onClick={onNavigateStorage}
            className="mt-1 h-auto px-0 py-0 text-[12.5px] font-semibold text-hermes-text hover:underline"
          >
            Documents générés par Hermes →
          </Button>
        ) : null}
    </>
  );
}

// ── Feuilles d'AgentMotorCard (audit CRAP 2026-11, P4-o) : corps VERBATIM
// découpés du HEAD (aucun renommage) ; les commentaires qui PRÉCÈDENT un bloc
// restent au site d'appel, ceux qui sont DANS un bloc partent avec leur corps.
// Les états et le JSX restent dans l'orchestrateur (source unique) ; chaque
// feuille reçoit ses valeurs par un objet `deps` déstructuré sous le MÊME nom.

type JournalLogSnap = { exists?: boolean; text?: string; mtimeMs?: number };
type AppliqueLog = (snap?: JournalLogSnap) => void;
type ToastFn = ReturnType<typeof useToast>["toast"];
type Demander = (
  event: string,
  payload: Record<string, unknown> | undefined,
  onRes: (res: { ok?: boolean; error?: string; started?: boolean } | null) => void
) => void;

/** Corps d'appliqueLog : applique un snapshot du journal (toujours réel). */
function appliquerJournalLog(
  deps: { setLog: Dispatch<SetStateAction<string | null>>; setLogAt: Dispatch<SetStateAction<number>> },
  snap: JournalLogSnap = {},
) {
  const { setLog, setLogAt } = deps;
    if (!snap?.exists || typeof snap.text !== "string" || !snap.text.trim()) return;
    setLog(snap.text);
    if (typeof snap.mtimeMs === "number" && snap.mtimeMs > 0) setLogAt(snap.mtimeMs);
}

/** Ack `agent:journal` : le carnet remplace l'affiché. */
function surJournal(setJournal: Dispatch<SetStateAction<JournalWire[]>>) {
  return (r: { journal?: JournalWire[] } | null): void => {
    setJournal(r?.journal ?? []);
  };
}

/** Ack `agent:update-log` après une demande : le fil repart de ce que dit le
 *  service (silence 8 s = fil inchangé). */
function surJournalDemande(appliqueLog: AppliqueLog) {
  return (r: { exists?: boolean; text?: string; mtimeMs?: number } | null): void => {
    if (r) appliqueLog(r);
  };
}

/** Ack `agent:motor-state` au montage : snapshot + fil s'il est frais. */
function surEtatInitial(deps: {
  setState: Dispatch<SetStateAction<MotorState | null>>;
  setJournal: Dispatch<SetStateAction<JournalWire[]>>;
  appliqueLog: AppliqueLog;
}) {
  return (
    res: (MotorState & { journal?: JournalWire[] }) | { installed?: string | null; journal?: JournalWire[] } | null
  ): void => {
    if (res) surEtatMoteur(deps, res);
  };
}

/** Corps du callback « agent:motor-state » : snapshot au montage, puis fil si frais. */
function surEtatMoteur(
  deps: {
    setState: Dispatch<SetStateAction<MotorState | null>>;
    setJournal: Dispatch<SetStateAction<JournalWire[]>>;
    appliqueLog: AppliqueLog;
  },
  res: (MotorState & { journal?: JournalWire[] }) | { installed?: string | null; journal?: JournalWire[] },
) {
  const { setState, setJournal, appliqueLog } = deps;
        const st = res as MotorState;
        setState(st);
        setJournal(res.journal ?? []);
        // Le fil de l'opération au (re)montage : vécu si une opération est
        // EN COURS (le service la connaît en mémoire) ou si le journal est
        // frais (< 10 min) — sinon un verdict d'hier ne doit pas
        // ressusciter « Terminé » (v0.5.1, même garde que la carte
        // application ; l'âge porte sur mtimeMs, horloge du service A-2).
        // Revue M-8 : ack borné (8 s).
        void emitAck<{ exists?: boolean; text?: string; mtimeMs?: number }>(
          "agent:update-log"
        ).then((r) => {
          if (!r?.exists || typeof r.text !== "string" || !r.text.trim()) return;
          const frais =
            typeof r.mtimeMs === "number" &&
            Date.now() - r.mtimeMs < 10 * 60_000;
          if (st.op || frais) appliqueLog(r);
        });
}

/** Corps de onState (agent:motor-changed) : nouvel état + carnet. */
function surChangementMoteur(
  deps: {
    setState: Dispatch<SetStateAction<MotorState | null>>;
    setJournal: Dispatch<SetStateAction<JournalWire[]>>;
  },
  s: MotorState,
) {
  const { setState, setJournal } = deps;
      setState(s);
      // Revue M-8 : ack borné (8 s).
      void emitAck<{ journal?: JournalWire[] }>("agent:journal").then(surJournal(setJournal));
}

/** Champs dérivés de l'état moteur : opération, versions, contrôle, état connu. */
function useMotorChamps(state: MotorState | null) {
  const op = state?.op ?? null;
  const installed = state?.installed ?? null;
  const release: AgentRelease | null = state?.release ?? null;
  const previous = state?.previousVersion ?? null;
  const control = state?.lastControl ?? null;
  /** État moteur reçu au moins une fois — distingue « chargement » de
   *  « Hermes non détecté » (v0.5.1 : le bouton Revérifier suit). */
  const stateConnu = state !== null;
  return { op, installed, release, previous, control, stateConnu };
}

/** Libellé « vérifiée » : la vraie date si ce n'est pas aujourd'hui. */
function useVerifieLabel(state: MotorState | null) {
  // Lot audit : « vérifiée aujourd'hui à … » n'est plus affirmé quelle que
  // soit l'ancienneté — le libellé porte la vraie date si ce n'est pas
  // aujourd'hui (checkedAt est persisté côté service).
  // La dépendance du mémo est la DATE lue, pas l'objet état : une lecture
  // `state?.checkedAt` dans le corps déclare `state` entier.
  const checkedAt = state?.checkedAt;
  const verifieLabel = useMemo(() => {
    if (!checkedAt) return null;
    const d = new Date(checkedAt);
    if (Number.isNaN(d.getTime())) return null;
    const heure = hf.format(d);
    const memeJour = new Date().toDateString() === d.toDateString();
    return memeJour
      ? `vérifiée aujourd'hui à ${heure}`
      : `vérifiée le ${df.format(d)}`;
  }, [checkedAt]);
  return verifieLabel;
}

/** Scénario problème : mise à jour récente réussie + contrôle en échec, hors opération. */
function problemeDetecte(journal: JournalWire[], control: MotorControl | null, op: MotorOp) {
  /** Mise à jour récente (< 24 h) vue par l'interface : distingue « Hermes
   *  n'est pas lancé » (neutre) de « ça a cassé depuis la mise à jour »
   *  (rouge + retour arrière) — le carnet fait foi. */
  const majRecente = journal.some(
    (e) =>
      e.type === "maj" &&
      e.resultat !== "echec" &&
      Date.now() - new Date(e.at).getTime() < 24 * 3600_000
  );
  const pbDetecte =
    !!control && !control.ok && !!control.versionLue && majRecente && !op;
  return pbDetecte;
}

/** Corps de requestUpdate : demande de mise à jour (garde requesting, toasts, fil). */
function demanderMiseAJour(deps: {
  requesting: boolean;
  setRequesting: Dispatch<SetStateAction<boolean>>;
  demander: Demander;
  toast: ToastFn;
  appliqueLog: AppliqueLog;
}) {
  const { requesting, setRequesting, demander, toast, appliqueLog } = deps;
    if (requesting) return;
    setRequesting(true);
    demander("agent:update-request", undefined, (res) => {
      setRequesting(false);
      if (res === null) {
        toast({ title: "Demande non transmise", description: "Le service n'a pas répondu (8 s).", variant: "destructive" });
      } else if (!res.ok && res.error) {
        // window.alert remplacé par le système de toasts (cohérence volet).
        toast({ title: "Mise à jour impossible", description: res.error, variant: "destructive" });
      }
      // L'opération vient d'être demandée : son journal est vivant.
      void emitAck<{ exists?: boolean; text?: string; mtimeMs?: number }>(
        "agent:update-log"
      ).then(surJournalDemande(appliqueLog));
    });
}

/** Corps de requestRollback : retour arrière demandé depuis la confirmation. */
function demanderRetourArriere(deps: {
  setConfirmOpen: Dispatch<SetStateAction<boolean>>;
  requesting: boolean;
  setRequesting: Dispatch<SetStateAction<boolean>>;
  demander: Demander;
  toast: ToastFn;
  appliqueLog: AppliqueLog;
}) {
  const { setConfirmOpen, requesting, setRequesting, demander, toast, appliqueLog } = deps;
    setConfirmOpen(false);
    if (requesting) return;
    setRequesting(true);
    demander("agent:rollback-request", undefined, (res) => {
      setRequesting(false);
      if (res === null) {
        toast({ title: "Demande non transmise", description: "Le service n'a pas répondu (8 s).", variant: "destructive" });
      } else if (!res.ok && res.error) {
        toast({ title: "Retour arrière impossible", description: res.error, variant: "destructive" });
      }
      void emitAck<{ exists?: boolean; text?: string; mtimeMs?: number }>(
        "agent:update-log"
      ).then(surJournalDemande(appliqueLog));
    });
}

/** Corps de requestCheck : revérification (garde checking, toasts). */
function demanderVerification(deps: {
  checking: boolean;
  setChecking: Dispatch<SetStateAction<boolean>>;
  demander: Demander;
  toast: ToastFn;
}) {
  const { checking, setChecking, demander, toast } = deps;
    if (checking) return;
    setChecking(true);
    demander("agent:check-request", undefined, (res) => {
      setChecking(false);
      if (res === null) {
        toast({ title: "Vérification impossible", description: "Le service n'a pas répondu (8 s).", variant: "destructive" });
      } else if (res.ok) {
        toast({ title: "Vérification lancée", duration: 2500 });
      } else if (res.error) {
        toast({ title: "Vérification impossible", description: res.error, variant: "destructive" });
      }
    });
}

type ToneMoteur = "ok" | "warn" | "err" | "off" | "busy";

interface ToneDuMoteurDeps {
  connected: boolean;
  op: MotorOp;
  pbDetecte: boolean;
  release: AgentRelease | null;
  installed: string | null;
}

/** Feuille d'AgentMotorEnTete (audit CRAP 2026-11, P4-t) : la chaîne de priorite
 *  de la pastille, ternaires imbriques VERBATIM decoupes du HEAD. */
function toneDuMoteur(deps: ToneDuMoteurDeps): ToneMoteur {
  const { connected, op, pbDetecte, release, installed } = deps;
  // ── Pastille (liaison coupée > opération > problème > dispo > état) ──
  return (
    !connected
      ? "off"
      : op
        ? "busy"
        : pbDetecte
          ? "err"
          : release
            ? "warn"
            : installed
              ? "ok"
              : "off"
  );
}

interface LibelleEtatDeps {
  connected: boolean;
  op: MotorOp;
  pbDetecte: boolean;
  release: AgentRelease | null;
  installed: string | null;
}

/** Libelle de la pastille : meme priorite que la couleur, un texte par etat. */
function libelleEtat(deps: LibelleEtatDeps): string {
  const { connected, op, pbDetecte, release, installed } = deps;
  return (
    !connected
      ? "Reconnexion en cours"
      : op?.kind === "update"
        ? "Mise à jour en cours…"
        : op?.kind === "rollback"
          ? "Retour en cours…"
          : pbDetecte
            ? "Hermes ne répond plus"
            : release
              ? "Mise à jour disponible"
              : installed
                ? "À jour"
                : "Hermes non détecté"
  );
}

interface FilEnteteProps {
  connected: boolean;
  op: MotorOp;
  pbDetecte: boolean;
  release: AgentRelease | null;
  installed: string | null;
  verifieLabel: string | null;
  previous: string | null;
  setConfirmOpen: Dispatch<SetStateAction<boolean>>;
  setAdvOpen: Dispatch<SetStateAction<boolean>>;
}

/** LE fil de l'en-tete : une phrase par etat — la version ne vit qu'ici. */
function FilEntete({
  connected,
  op,
  pbDetecte,
  release,
  installed,
  verifieLabel,
  previous,
  setConfirmOpen,
  setAdvOpen,
}: FilEnteteProps) {
  return (
            <p className="fil mt-1 max-w-[520px] text-[12.5px] leading-relaxed text-muted-foreground [&_b]:font-semibold [&_b]:text-foreground">
              {!connected ? (
                <>Le programme Hermes n&apos;est plus joignable. Rien n&apos;est perdu — la reconnexion est automatique.</>
              ) : op?.kind === "update" ? (
                <>Hermes s&apos;occupe de sa propre mise à jour — le déroulé vit ci-dessous, rien à faire.</>
              ) : op?.kind === "rollback" ? (
                <>Retour vers la version d&apos;avant — procédure officielle de Hermes, déroulé ci-dessous.</>
              ) : pbDetecte ? (
                <>
                  Depuis la mise à jour, l&apos;application n&apos;arrive plus à joindre Hermes.
                  <b>Vos conversations et vos documents sont intacts.</b>
                </>
              ) : release ? (
                <>
                  Hermes <b>{release.tag}</b> est disponible (vous avez la <b>{installed ?? "version actuelle"}</b>).
                  La version actuelle est mise de côté avant tout changement&nbsp;: le retour
                  arrière restera possible.
                </>
              ) : installed ? (
                <>
                  Version <b>{installed}</b>{verifieLabel ? `, ${verifieLabel}` : ""}.
                  {previous ? (
                    <>
                      {" "}La version d&apos;avant (<b>{previous}</b>) reste en réserve&nbsp;:{" "}
                      <Button
                        type="button"
                        variant="link"
                        onClick={() => setConfirmOpen(true)}
                        className="h-auto px-0 py-0 font-semibold text-hermes-text underline-offset-2 hover:underline"
                      >
                        revenir en arrière
                      </Button> si besoin.
                    </>
                  ) : null}
                </>
              ) : (
                <>
                  Hermes n&apos;est pas encore installé dans le dossier de l&apos;application —
                  relancez l&apos;interface : sa copie s&apos;installera toute seule (réseau requis
                  une fois), puis «&nbsp;Revérifier&nbsp;». Ou <Button
                    type="button"
                    variant="link"
                    onClick={() => setAdvOpen(true)}
                    className="h-auto px-0 py-0 font-semibold text-hermes-text underline-offset-2 hover:underline"
                  >il est installé sur un autre poste</Button>.
                </>
              )}
            </p>
  );
}

interface CauseConnueProps {
  connected: boolean;
  op: MotorOp;
  state: MotorState | null;
}

/** Cause connue, lue dans le journal d'Hermes (+ remede si defaut de dependances). */
function CauseConnue({ connected, op, state }: CauseConnueProps) {
  return (
    <>
            {connected && !op && state?.gatewayCause ? (
              <>
                <p className="fil mt-1 text-[12.5px] leading-relaxed text-warning [&_b]:font-semibold">
                  Cause connue, lue dans le journal d&apos;Hermes&nbsp;: <b>{state.gatewayCause}</b>
                </p>
                {/modulenotfounderror|importerror/i.test(state.gatewayCause) ? (
                  <p className="fil mt-1 max-w-[520px] text-[12.5px] leading-relaxed text-muted-foreground [&_b]:font-semibold [&_b]:text-foreground">
                    C&apos;est un défaut de dépendances de la copie du dossier&nbsp;: <b>relancez simplement l&apos;application</b> —
                    son lanceur extrait et installe les dépendances depuis le dépôt du projet (une fois, 10&nbsp;min max, réseau requis),
                    puis l&apos;agent démarre. La mise à jour proposée ici concerne la CLI installée sur le poste&nbsp;:
                    elle est sûre (sauvegarde + retour arrière) mais <b>n&apos;y répond pas</b>.
                  </p>
                ) : null}
              </>
            ) : null}
    </>
  );
}

interface ActionsEnteteProps {
  pbDetecte: boolean;
  previous: string | null;
  release: AgentRelease | null;
  op: MotorOp;
  requesting: boolean;
  requestUpdate: () => void;
  requestCheck: () => void;
  checking: boolean;
  installed: string | null;
  connected: boolean;
  stateConnu: boolean;
  setConfirmOpen: Dispatch<SetStateAction<boolean>>;
}

/** Les boutons d'action de la carte : retour arriere, mise a jour, reverifier. */
function ActionsEntete({
  pbDetecte,
  previous,
  release,
  op,
  requesting,
  requestUpdate,
  requestCheck,
  checking,
  installed,
  connected,
  stateConnu,
  setConfirmOpen,
}: ActionsEnteteProps) {
  return (
          <div className="flex flex-none flex-wrap items-center gap-2 max-[560px]:min-w-[130px] max-[560px]:flex-1 max-[560px]:text-center">
            {pbDetecte && previous ? (
              <Button
                type="button"
                variant="primary"
                onClick={() => setConfirmOpen(true)}
                className="h-8 cursor-pointer rounded-lg bg-hermes-strong px-3.5 text-[12.5px] font-semibold text-hermes-foreground transition-opacity hover:opacity-90"
              >
                Revenir à la version d&apos;avant
              </Button>
            ) : release && !op ? (
              <Button
                type="button"
                variant="primary"
                onClick={requestUpdate}
                disabled={requesting}
                className="h-8 cursor-pointer rounded-lg bg-hermes-strong px-3.5 text-[12.5px] font-semibold text-hermes-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {requesting ? "Demande…" : "Mettre Hermes à jour"}
              </Button>
            ) : null}
            {/* v0.5.1 : « Revérifier » de retour quand Hermes n'est pas
                détecté (le fil y renvoie) — régression v0.5.0.
                Lot audit : état pending + retour visible. */}
            {pbDetecte || (!op && (installed || !connected || (stateConnu && !installed))) ? (
              <Button
                type="button"
                variant="outline"
                onClick={requestCheck}
                disabled={!!op || checking}
                className="h-8 cursor-pointer rounded-lg border border-border bg-card px-3.5 text-[12.5px] font-semibold text-foreground transition-colors hover:border-hermes/60 hover:text-hermes-text disabled:cursor-wait disabled:opacity-40"
              >
                {checking ? "Vérification…" : "Revérifier"}
              </Button>
            ) : null}
          </div>
  );
}

export function AgentMotorCard({ connected = true, onNavigateStorage, onConnectGateway }: AgentMotorCardProps) {
  const { toast } = useToast();
  // État de la carte : la source unique reste dans l'orchestrateur ; les
  // états purement locaux d'un bloc (replis notes/diagnostic, copie, champs
  // « autre poste ») vivent dans leur feuille (EnTete/Blocs/Replis).
  const [state, setState] = useState<MotorState | null>(null);
  const [journal, setJournal] = useState<JournalWire[]>([]);
  const [log, setLog] = useState<string | null>(null);
  const [logAt, setLogAt] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [advOpen, setAdvOpen] = useState(false);
  // Lot audit 2026-11-21 : états pending + chien de garde des demandes
  // (avant : « Revérifier » sans aucun retour, erreurs en window.alert).
  const [checking, setChecking] = useState(false);
  const [requesting, setRequesting] = useState(false);

  /** Applique un snapshot du journal d'opération (toujours réel — appelé
   *  par le relais en direct ou après une demande explicite). */
  const appliqueLog = useCallback((snap: { exists?: boolean; text?: string; mtimeMs?: number } = {}) => {
    appliquerJournalLog({ setLog, setLogAt }, snap);
  }, []);

  useEffect(() => {
    const socket = getSocket();
    // Revue M-8 : ack borné (8 s) — un service muet ne laisse pas la carte
    // sur « chargement » pour toujours.
    void emitAck<
      (MotorState & { journal?: JournalWire[] }) | { installed?: string | null; journal?: JournalWire[] }
    >("agent:motor-state").then(surEtatInitial({ setState, setJournal, appliqueLog }));
    const onState = (s: MotorState) =>
      surChangementMoteur({ setState, setJournal }, s);
    // Le relais ne diffuse que sur changement réel (signature service) :
    // toute ligne reçue ici est vivante.
    const onLog = (snap: { text?: string; mtimeMs?: number } = {}) => {
      appliqueLog({ exists: true, ...snap });
    };
    socket.on("agent:motor-changed", onState);
    socket.on("agent:update-log:changed", onLog);
    return () => {
      socket.off("agent:motor-changed", onState);
      socket.off("agent:update-log:changed", onLog);
    };
  }, [appliqueLog]);

  const { op, installed, release, previous, control, stateConnu } = useMotorChamps(state);
  const verifieLabel = useVerifieLabel(state);

  const pbDetecte = problemeDetecte(journal, control, op);

  /** Revue P1-P7 (B4) : émission via emitAck — omet le payload quand il
   *  vaut undefined. Sinon le sérialiseur socket.io transforme l'argument
   *  undefined en null sur le fil et le handler « (cb?) » reçoit
   *  (null, ackFn) : jamais acquitté, échec toasté à 8 s pendant que le
   *  serveur exécute l'opération. Le chien de garde interne à emitAck
   *  résout null au même délai (8 s) — même contrat pour l'appelant. */
  const demander = useCallback(
    (
      event: string,
      payload: Record<string, unknown> | undefined,
      onRes: (res: { ok?: boolean; error?: string; started?: boolean } | null) => void
    ) => {
      emitAck<{ ok?: boolean; error?: string; started?: boolean }>(event, payload).then(onRes);
    },
    []
  );

  const requestUpdate = () => {
    demanderMiseAJour({ requesting, setRequesting, demander, toast, appliqueLog });
  };
  const requestRollback = () => {
    demanderRetourArriere({ setConfirmOpen, requesting, setRequesting, demander, toast, appliqueLog });
  };
  const requestCheck = () => {
    demanderVerification({ checking, setChecking, demander, toast });
  };

  return (
    <>
      {/* ══ CARTE 2 — HERMES ═══════════════════════════════════════════ */}
      <section
        aria-labelledby="t-motor"
        className="rounded-xl border border-border bg-card px-4 py-4"
      >

        <AgentMotorEnTete
          connected={connected}
          op={op}
          installed={installed}
          release={release}
          previous={previous}
          verifieLabel={verifieLabel}
          stateConnu={stateConnu}
          pbDetecte={pbDetecte}
          state={state}
          checking={checking}
          requesting={requesting}
          requestUpdate={requestUpdate}
          requestCheck={requestCheck}
          setConfirmOpen={setConfirmOpen}
          setAdvOpen={setAdvOpen}
        />
        <AgentMotorBlocs
          release={release}
          op={op}
          pbDetecte={pbDetecte}
          previous={previous}
          control={control}
          log={log}
        />
        <AgentMotorReplis
          op={op}
          pbDetecte={pbDetecte}
          state={state}
          journal={journal}
          installed={installed}
          onNavigateStorage={onNavigateStorage}
          advOpen={advOpen}
          setAdvOpen={setAdvOpen}
          onConnectGateway={onConnectGateway}
        />
      </section>

      {/* Fenêtre de confirmation du retour arrière (3 promesses, v0.4).
          Lot audit : le dialog Radix du repo (ConfirmDestructiveDialog)
          remplace la modal maison — piège de focus réel, Escape, focus
          rendu à la fermeture (l'ancienne div role="dialog" laissait Tab
          atteindre la carte sous-jacente). */}
      <ConfirmDestructiveDialog
        open={confirmOpen && !!previous}
        onOpenChange={setConfirmOpen}
        title={`Revenir à Hermes ${previous ?? ""} ?`}
        description={
          <span className="block space-y-2">
            <span className="block">
              Hermes revient à la version <b>{previous}</b>, celle d&apos;avant la mise à jour. Le problème disparaît.
            </span>
            <span className="block">
              Vos fichiers, vos conversations et vos réglages <b>ne sont pas touchés</b>.
            </span>
            <span className="block">
              L&apos;interface se re-teste toute seule à la fin (jusqu&apos;à 2&nbsp;minutes). Vous pourrez re-tenter la mise à jour plus tard.
            </span>
          </span>
        }
        confirmLabel={previous ? `Oui, revenir à Hermes ${previous}` : "Confirmer"}
        onConfirm={requestRollback}
      />

    </>
  );
}
