// Le bloc « Automation » de l'entrée Hermes (report de la maquette, chantier 3
// lot 3 — DESIGN-EPURE §83) : les tâches planifiées du moteur et ce qui règle
// leur course. Les noms et les phrases sont ceux de l'aperçu ; chaque effet
// annoncé a été relu dans le code du moteur :
//   • cron.catch_up_missed : la course manquée d'une tâche récurrente est
//     rejouée UNE fois au retour (cron/missed_runs.py) ; éteint, elle est
//     sautée ;
//   • cron.preflight : avant chaque course, le moteur vérifie que la tâche
//     peut réussir (clé, skills, livraison) — sinon « blocked_config » et une
//     alerte, une seule fois (cron/scheduler_preflight.py) ;
//   • cron.allow_agent_scheduling : ouvre aux conversations les outils cron du
//     moteur (cron/scheduler.py) ; éteint, seul cet écran les pilote ;
//   • cron.max_parallel_jobs : les courses en parallèle à chaque tour de
//     l'horloge ; vide ou 0 = sans limite (hermes_cli/config_defaults.py) ;
//   • timezone : relu à chaque calcul d'heure ; vide = celui de la machine ;
//   • goals.max_turns : la boucle /goal se met en pause d'elle-même quand son
//     budget de tours est épuisé (hermes_cli/goals.py).
// Une tâche créée d'ici garde la livraison du moteur (« local ») : son
// résultat reste AVEC elle, rien n'arrive dans le chat — la note le dit.
"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Ligne, Liste } from "@/components/settings/plis";
import { LigneCle, Note, NoteHorsLigne, SousTitre } from "@/components/settings/champs";
import type { Automatisation } from "@/hooks/use-automatisation";
import type { ReglagesCles } from "@/hooks/use-reglages-cles";
import { FUSEAUX, type TachePlanifiee } from "@/lib/chat-types";

/** Ce que le bloc fermé annonce : rien, ou « N jobs · M paused ». */
export function annonceAutomation(taches: TachePlanifiee[] | null): string {
  if (taches === null) return "…";
  if (taches.length === 0) return "None scheduled";
  const enPause = taches.filter((t) => !t.actif).length;
  const pluriel = taches.length > 1 ? "s" : "";
  return enPause === 0 ? `${taches.length} job${pluriel}` : `${taches.length} job${pluriel} · ${enPause} paused`;
}

/** La prochaine course d'une tâche, en mots (« Mon, Dec 28, 9:00 AM »). */
function prochaineEnMots(prochaine: string | null): string | null {
  if (!prochaine) return null;
  const date = new Date(prochaine);
  if (Number.isNaN(date.getTime())) return `next ${prochaine}`;
  return `next ${date.toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}`;
}

/** La dernière course, en mots ; les mots du moteur sinon, tels quels. */
function dernierEtatEnMots(etat: string | null): string | null {
  if (!etat) return null;
  if (etat === "ok") return "last run OK";
  if (etat === "error") return "last run failed";
  if (etat === "blocked_config") return "blocked: check its settings";
  return `last run: ${etat}`;
}

export function HermesAutomatisation({ auto, reglages }: { auto: Automatisation; reglages: ReglagesCles }) {
  const [nouvelle, setNouvelle] = useState(false);
  const [nom, setNom] = useState("");
  const [quand, setQuand] = useState("");
  const [fait, setFait] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const creer = async () => {
    const issue = await auto.creerTache({ nom, quand, fait });
    if (!issue.ok) return;
    setNom("");
    setQuand("");
    setFait("");
    setMessage(typeof issue.message === "string" && issue.message ? issue.message : "Job created.");
  };

  const taches = auto.taches ?? [];
  const attente = auto.enCours || reglages.enCours;

  return (
    <>
      <NoteHorsLigne erreur={auto.taches === null ? auto.erreurLecture : null} />
      <Liste libelle="Scheduled jobs">
        {taches.map((t) => {
          const deroule = [t.quand, prochaineEnMots(t.prochaine), dernierEtatEnMots(t.dernierEtat)]
            .filter(Boolean)
            .join(" · ");
          return (
            <Ligne
              key={t.id}
              nom={t.nom}
              sous={deroule || undefined}
              commande={
                <>
                  <Switch
                    aria-label={t.nom}
                    checked={t.actif}
                    disabled={attente}
                    onCheckedChange={(actif) => void auto.basculerTache(t.id, actif)}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove: ${t.nom}`}
                    disabled={attente}
                    onClick={() => void auto.retirerTache(t.id)}
                    className="size-7 text-muted-foreground hover:text-destructive"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </Button>
                </>
              }
            />
          );
        })}
        {auto.taches !== null && taches.length === 0 ? (
          <li className="min-h-11 py-1.5 text-sm text-muted-foreground">No scheduled jobs.</li>
        ) : null}
        <Ligne nom="New job" ouvert={nouvelle} onBasculer={() => setNouvelle((o) => !o)}>
          <Note>
            A job runs at its hour, in a fresh conversation, even when this app is closed. Its result is kept by
            Hermes with the job — nothing comes into this chat.
          </Note>
          <div className="mt-1 flex flex-col gap-2">
            <Input
              aria-label="Name"
              placeholder="Name"
              value={nom}
              maxLength={80}
              onChange={(e) => setNom(e.target.value)}
              className="h-8"
            />
            <Input
              aria-label="When"
              placeholder="When"
              list="hermes-quand-exemples"
              value={quand}
              maxLength={120}
              onChange={(e) => setQuand(e.target.value)}
              className="h-8"
            />
            {/* Les formes que le moteur entend (cron/jobs.py, parse_schedule) :
                mots simples (« every monday 9am », « weekdays at 9am »), un
                intervalle (« 30m », « every 2h »), une expression cron à cinq
                champs ou une date unique. Le champ les propose en liste. */}
            <datalist id="hermes-quand-exemples">
              <option value="every monday 9am" />
              <option value="weekdays at 9am" />
              <option value="every 2h" />
              <option value="30m" />
              <option value="0 9 * * *" />
            </datalist>
            <p className="-mt-1 text-xs text-muted-foreground">
              Plain words or a cron expression — the field lists examples. A date alone (2026-12-31 09:00) runs the
              job once.
            </p>
            <Textarea
              aria-label="Do"
              placeholder="Do: what Hermes does at each run"
              value={fait}
              maxLength={4000}
              rows={3}
              onChange={(e) => setFait(e.target.value)}
              className="min-h-0 text-sm"
            />
            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                size="sm"
                disabled={attente || !nom.trim() || !quand.trim() || !fait.trim()}
                onClick={() => void creer()}
              >
                Create job
              </Button>
              {message ? (
                <span role="status" className="min-w-0 flex-1 text-[12.5px] text-muted-foreground">
                  {message}
                </span>
              ) : null}
            </div>
          </div>
        </Ligne>
      </Liste>

      <SousTitre>Job settings</SousTitre>
      <Liste libelle="Job settings">
        <LigneCle
          cle="cron.catch_up_missed"
          reglages={reglages}
          sous="When Hermes was off at a job's hour, run it once on return. Off: the missed hour is skipped."
        />
        <LigneCle
          cle="cron.preflight"
          reglages={reglages}
          sous="Before each run, Hermes checks the job can succeed (key, skills, delivery). If not, the job is blocked and warned once."
        />
        <LigneCle
          cle="cron.allow_agent_scheduling"
          reglages={reglages}
          sous="Hermes may create, change or remove scheduled jobs from a conversation. Off: only you, from here."
        />
        <LigneCle
          cle="cron.max_parallel_jobs"
          reglages={reglages}
          sous="How many jobs may run at the same time. No cap = all of them at once."
        />
        <LigneCle
          cle="timezone"
          reglages={reglages}
          suggestions={FUSEAUX}
          sous="The zone in which each job's hour is read. Empty = this computer's zone."
        />
      </Liste>

      <SousTitre>Goals</SousTitre>
      <Liste libelle="Goals">
        <LigneCle
          cle="goals.max_turns"
          reglages={reglages}
          sous="A goal set in a conversation (/goal) works up to this many turns, then pauses on its own."
        />
      </Liste>
    </>
  );
}
