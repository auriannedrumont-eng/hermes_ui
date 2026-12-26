// Le bloc « Model » de l'entrée Hermes (report de la maquette, chantier 3
// lot 1 — DESIGN-EPURE §81) : qui répond, avec quel effort ; puis quatre
// lignes qui s'ouvrent sur place, repliées par défaut — Auxiliary models,
// Subagents, Fallback models (tous trois LUS ET ÉCRITS chez le moteur,
// use-reglages-moteur : rien ne vit dans l'application) et Token prices (le
// registre de l'application). Il remplace l'entrée « Models » du rail, qui
// part : tout ce qu'elle montrait vit ici. Les trois réglages d'expert de
// l'aperçu (température, plafond de réponse, graine) ne sont pas reportés :
// le moteur n'a aucune porte pour eux (décision du 26/12, relevé §7).
//
// Les lignes du moteur disent « Applies to new conversations » : parole du
// moteur sur ses modèles auxiliaires (POST /api/model/set) ; la liste de
// repli est lue à l'ouverture d'une conversation (agent_init_fallback) ; les
// limites des sous-agents viennent de la politique figée de la conversation
// (gateway/session_worker_child.delegation_limits). La ligne « Auto-approval »
// de l'aperçu n'est pas reportée : delegation.subagent_auto_approve n'agit que
// dans les sessions d'un terminal (tools/delegate_tool_config) — ici, une
// commande risquée d'un sous-agent passe par la carte d'approbation, que
// l'interrupteur soit ouvert ou fermé.
"use client";

import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Segmented } from "@/components/shared/segmented";
import { Compteur, Ligne, Liste } from "@/components/settings/plis";
import { TarifsModeles } from "@/components/settings/tarifs-modeles";
import { useToast } from "@/hooks/use-toast";
import { useReglagesMoteur, type IssueGeste } from "@/hooks/use-reglages-moteur";
import { useModelPricing, usePricingState } from "@/hooks/use-pricing";
import { onSettingsChanged, readClientSetting, writeClientSetting } from "@/lib/settings";
import { GENERIC_EFFORTS, type Delegation, type ModelOption, type ModeleRepli } from "@/lib/chat-types";

// ── Libellés des valeurs brutes du registre (présentation seule) ──
const EFFORT_LABELS: Record<string, string> = {
  off: "Off",
  low: "Low",
  medium: "Medium",
  high: "High",
  max: "Max",
  standard: "Standard",
  minimal: "Minimal",
};

/** Les tâches auxiliaires que le moteur nomme : leur titre à l'écran et
 *  l'idée qu'elles donnent (la parole du moteur, ses propres mentions). En
 *  premier les cinq que l'aperçu nomme, dans son ordre ; une tâche qu'un
 *  plugin ajoute s'affiche sous son nom, sans note. */
const TACHES: Record<string, { titre: string; note: string }> = {
  title_generation: { titre: "Conversation title", note: "Writes the titles of new conversations." },
  compression: { titre: "Automatic compression", note: "Compacts the context when it fills up." },
  vision: { titre: "Image description", note: "Reads the images sent to Hermes." },
  review: { titre: "Review", note: "Reviews an answer on request." },
  curator: { titre: "Skill curator", note: "Reviews which skills were used." },
  approval: { titre: "Approvals", note: "Smart auto-approval of tool calls." },
  mcp: { titre: "MCP tool choice", note: "Routes a request to the MCP tools it needs." },
  voice_chat: { titre: "Voice chat", note: "Replies in voice mode." },
  triage_specifier: { titre: "Task triage", note: "Fleshes out a task before it is planned." },
  kanban_decomposer: { titre: "Task breakdown", note: "Splits a task into steps." },
  profile_describer: { titre: "Profile description", note: "Writes the descriptions of profiles." },
};
const ORDRE_TACHES = Object.keys(TACHES);

/** Les délais que l'aperçu propose pour un subagent. */
const DELAIS: { valeur: number; libelle: string }[] = [
  { valeur: 0, libelle: "No cap" },
  { valeur: 30, libelle: "30 s" },
  { valeur: 60, libelle: "1 min" },
  { valeur: 300, libelle: "5 min" },
];

const libelleDelai = (secondes: number): string =>
  DELAIS.find((d) => d.valeur === secondes)?.libelle ?? `${secondes} s`;

/** Une ligne de modèle du catalogue : ce que le moteur attend (son fournisseur
 *  par son nom court, le modèle par son identifiant). */
interface LigneModele {
  provider: string;
  model: string;
  libelle: string;
}

/** La clé de « Same as conversation » dans un menu de modèle — jamais une
 *  chaîne vide (un choix vide ferme le menu sans rien montrer). */
const MEME = "same-as-conversation";
const cleDe = (l: LigneModele): string => `${l.provider}::${l.model}`;

/** Les lignes que l'application connaît et que le moteur peut servir : les
 *  « chats IA web » (pilotes navigateur) et les lignes sans fournisseur
 *  n'entrent pas. */
function lignesModeles(models: ModelOption[]): LigneModele[] {
  const vues = new Set<string>();
  const lignes: LigneModele[] = [];
  for (const m of models) {
    if (m.webchat || !m.provider) continue;
    const cle = `${m.provider}::${m.id}`;
    if (vues.has(cle)) continue;
    vues.add(cle);
    lignes.push({ provider: m.provider, model: m.id, libelle: m.label });
  }
  return lignes;
}

/** Le menu d'UN modèle : « Same as conversation » (aucun fournisseur, aucun
 *  modèle) ou une ligne du catalogue. Un modèle en service hors catalogue
 *  s'affiche sous ses noms — on peut le remplacer, jamais le perdre. */
function MenuModele({
  courant,
  lignes,
  surChoix,
  libelle,
  desactive = false,
}: {
  courant: LigneModele | null;
  lignes: LigneModele[];
  surChoix: (ligne: LigneModele | null) => void;
  libelle: string;
  desactive?: boolean;
}) {
  const valeur = courant ? cleDe(courant) : MEME;
  const connue = courant === null || lignes.some((l) => cleDe(l) === valeur);
  const parCle = (cle: string): LigneModele | null =>
    cle === MEME ? null : (lignes.find((l) => cleDe(l) === cle) ?? courant);
  return (
    <Select value={valeur} onValueChange={(cle) => surChoix(parCle(cle))} disabled={desactive}>
      <SelectTrigger size="sm" className="w-52 max-sm:basis-full" aria-label={libelle}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="max-h-[280px]">
        <SelectItem value={MEME}>Same as conversation</SelectItem>
        {!connue && courant ? (
          <SelectItem value={valeur}>
            {courant.libelle || courant.model} · {courant.provider}
          </SelectItem>
        ) : null}
        {lignes.map((l) => (
          <SelectItem key={cleDe(l)} value={cleDe(l)}>
            <span className="flex flex-col items-start gap-0.5">
              <span className="text-[12.5px] font-medium">{l.libelle}</span>
              <span className="font-mono text-[11px] text-muted-foreground">{l.provider}</span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

type Bloc = "auxiliaires" | "delegues" | "repli" | "tarifs";

export function HermesModele({
  models,
  selectedModel,
}: {
  models: ModelOption[];
  selectedModel: string | null;
}) {
  const { toast } = useToast();
  const reglages = useReglagesMoteur();
  const { auxiliaires, delegation, repli, erreurLecture, enCours } = reglages;

  // Les quatre lignes se ferment l'une quand l'autre s'ouvre ; repliées d'office.
  const [bloc, setBloc] = useState<Bloc | null>(null);
  const basculer = (b: Bloc) => setBloc((ouvert) => (ouvert === b ? null : b));

  // Le moteur demande à confirmer un modèle coûteux : sa question, puis l'accord.
  const [aConfirmer, setAConfirmer] = useState<{
    task: string;
    ligne: LigneModele;
    question: string;
  } | null>(null);

  const lignes = useMemo(() => lignesModeles(models), [models]);

  // ── Modèle principal et effort : le registre de l'application (inchangés) ──
  const [rev, setRev] = useState(0);
  useEffect(() => onSettingsChanged(() => setRev((r) => r + 1)), []);
  const effort = useMemo(() => readClientSetting<string>("hermes.reasoning.effort"), [rev]);
  const effortOptions = useMemo(() => {
    const m = models.find((x) => x.id === selectedModel);
    const scale = m?.efforts?.length ? m.efforts : GENERIC_EFFORTS;
    return scale.map((v) => ({ value: v, label: EFFORT_LABELS[v] ?? v }));
  }, [models, selectedModel]);
  const activeEffort =
    effort && effortOptions.some((o) => o.value === effort) ? effort : null;

  // ── Prix des jetons : le compte pour la ligne fermée ──
  const pricing = useModelPricing();
  const { loaded: pricingLoaded } = usePricingState();
  const nbTarifs = Object.keys(pricing).length;

  // ── Les gestes chez le moteur ──
  const dire = (issue: IssueGeste) => {
    if (!issue.ok && issue.erreur) {
      toast({ title: "Setting not saved", description: issue.erreur, variant: "destructive" });
    }
  };
  const choisirTache = async (task: string, ligne: LigneModele | null) => {
    const issue = await reglages.ecrireAuxiliaire(
      task,
      ligne?.provider ?? "auto",
      ligne?.model ?? ""
    );
    if (issue.confirmation) {
      setAConfirmer({ task, ligne: ligne ?? { provider: "auto", model: "", libelle: "" }, question: issue.confirmation });
      return;
    }
    dire(issue);
  };
  const changerSubagents = async (patch: Partial<Delegation>) =>
    dire(await reglages.ecrireDelegation(patch));
  const retirerRepli = async (r: ModeleRepli) =>
    dire(await reglages.ecrireRepli({ retirer: { provider: r.provider, model: r.model } }));
  const ajouterRepli = async (cle: string) => {
    const ligne = lignes.find((l) => `${l.provider}::${l.model}` === cle);
    if (!ligne) return;
    dire(await reglages.ecrireRepli({ ajouter: { provider: ligne.provider, model: ligne.model } }));
    setChoixRepli("");
  };

  // ── Les valeurs annoncées par les lignes fermées ──
  const horsLigne = erreurLecture ? "Hermes is off" : null;
  const taches = auxiliaires?.taches ?? null;
  const tachesTriees = useMemo(() => {
    if (!taches) return null;
    // L'ordre de l'aperçu pour les tâches nommées ; les autres après, dans
    // l'ordre où le moteur les rend (le tri est stable).
    const rang = (t: { task: string }) => {
      const i = ORDRE_TACHES.indexOf(t.task);
      return i === -1 ? ORDRE_TACHES.length : i;
    };
    return [...taches].sort((a, b) => rang(a) - rang(b));
  }, [taches]);
  const autreModele = (t: { provider: string; model: string }) => t.model !== "" || t.provider !== "auto";
  const resumeAuxiliaires = horsLigne ?? (taches
    ? taches.every((t) => !autreModele(t))
      ? `${taches.length} tasks · same as conversation`
      : `${taches.filter(autreModele).length} of ${taches.length} use another model`
    : "…");
  const resumeSubagents = horsLigne ?? (delegation
    ? `${delegation.maxConcurrentChildren} parallel · ${delegation.maxSpawnDepth} ${delegation.maxSpawnDepth === 1 ? "level" : "levels"} · ${libelleDelai(delegation.childTimeoutSeconds)}`
    : "…");
  const resumeRepli = horsLigne ?? (repli
    ? repli.length === 0
      ? "None"
      : `${repli.length} ${repli.length === 1 ? "model" : "models"}`
    : "…");
  const resumeTarifs = !pricingLoaded ? "…" : nbTarifs === 0 ? "None" : `${nbTarifs} priced`;

  const libelleDe = (r: ModeleRepli) =>
    lignes.find((l) => l.provider === r.provider && l.model === r.model)?.libelle ?? r.model;
  const presents = new Set((repli ?? []).map((r) => `${r.provider}::${r.model}`));
  const candidats = lignes.filter((l) => !presents.has(`${l.provider}::${l.model}`));
  const [choixRepli, setChoixRepli] = useState("");

  return (
    <>
      <Liste>
        <Ligne
          nom="Main model"
          sous="For new conversations — the one in the composer stays that of the current conversation."
          commande={
            <Select
              value={selectedModel ?? undefined}
              onValueChange={(id) => writeClientSetting("hermes.model", id)}
            >
              <SelectTrigger
                aria-label="Main model"
                className="h-8 w-[230px] max-w-full rounded-md bg-background px-[11px] text-[12.5px] font-medium hover:border-hermes focus-visible:ring-hermes/50"
              >
                <SelectValue placeholder="Service model" />
              </SelectTrigger>
              <SelectContent className="max-h-[280px]">
                {models.map((m) => (
                  <SelectItem key={m.id} value={m.id} className="py-2">
                    <span className="flex flex-col items-start gap-0.5">
                      <span className="text-[12.5px] font-medium">{m.label}</span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {windowLabel(m)}
                      </span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          }
        />
        <Ligne
          nom="Reasoning effort"
          sous="How deeply the model thinks before answering — the levels offered depend on the chosen model."
          commande={
            <Segmented
              ariaLabel="Reasoning effort"
              options={effortOptions}
              value={activeEffort}
              onChange={(v) => writeClientSetting("hermes.reasoning.effort", v)}
            />
          }
        />

        {/* ── Auxiliary models : chez le moteur ─────────────────────── */}
        <Ligne
          nom="Auxiliary models"
          valeur={resumeAuxiliaires}
          ouvert={bloc === "auxiliaires"}
          onBasculer={() => basculer("auxiliaires")}
        >
          <p className="mb-1 text-[12.5px] leading-snug text-muted-foreground">
            Small side tasks use the conversation model unless you choose another.
            Applies to new conversations.
          </p>
          <NoteHorsLigne erreur={erreurLecture} />
          {tachesTriees ? (
            <Liste libelle="Auxiliary models">
              {tachesTriees.map((t) => {
                const titre = TACHES[t.task]?.titre ?? t.task.replace(/_/g, " ");
                return (
                  <Ligne
                    key={t.task}
                    nom={titre}
                    sous={TACHES[t.task]?.note}
                    commande={
                      <MenuModele
                        courant={autreModele(t) ? { provider: t.provider, model: t.model, libelle: "" } : null}
                        lignes={lignes}
                        surChoix={(ligne) => void choisirTache(t.task, ligne)}
                        libelle={titre}
                        desactive={enCours}
                      />
                    }
                  />
                );
              })}
            </Liste>
          ) : null}
        </Ligne>

        {/* ── Subagents : chez le moteur ────────────────────────────── */}
        <Ligne
          nom="Subagents"
          valeur={resumeSubagents}
          ouvert={bloc === "delegues"}
          onBasculer={() => basculer("delegues")}
        >
          <p className="mb-1 text-[12.5px] leading-snug text-muted-foreground">
            Applies to new conversations.
          </p>
          <NoteHorsLigne erreur={erreurLecture} />
          {delegation ? (
            <Liste libelle="Subagents">
              <Ligne
                nom="Agent model"
                sous="The model subagents think with."
                commande={
                  <MenuModele
                    courant={
                      delegation.model
                        ? { provider: delegation.provider, model: delegation.model, libelle: "" }
                        : null
                    }
                    lignes={lignes}
                    surChoix={(ligne) =>
                      void changerSubagents({
                        provider: ligne?.provider ?? "",
                        model: ligne?.model ?? "",
                      })
                    }
                    libelle="Agent model"
                    desactive={enCours}
                  />
                }
              />
              <Ligne
                nom="Parallel agents"
                sous="How many subagents may run at once."
                commande={
                  <Compteur
                    valeur={delegation.maxConcurrentChildren}
                    min={1}
                    max={10}
                    libelle="Parallel agents"
                    surChangement={(v) => void changerSubagents({ maxConcurrentChildren: v })}
                    desactive={enCours}
                  />
                }
              />
              <Ligne
                nom="Levels below Hermes"
                sous="How deep subagents may delegate — 1 means no sub-subagents."
                commande={
                  <Compteur
                    valeur={delegation.maxSpawnDepth}
                    min={1}
                    max={3}
                    libelle="Levels below Hermes"
                    surChangement={(v) => void changerSubagents({ maxSpawnDepth: v })}
                    desactive={enCours}
                  />
                }
              />
              <Ligne
                nom="Timeout per agent"
                sous="A subagent that runs longer is stopped."
                commande={
                  <Select
                    value={String(delegation.childTimeoutSeconds)}
                    onValueChange={(v) => void changerSubagents({ childTimeoutSeconds: Number(v) })}
                    disabled={enCours}
                  >
                    <SelectTrigger size="sm" className="w-40 max-sm:basis-full" aria-label="Timeout per agent">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DELAIS.some((d) => d.valeur === delegation.childTimeoutSeconds) ? null : (
                        <SelectItem value={String(delegation.childTimeoutSeconds)}>
                          {libelleDelai(delegation.childTimeoutSeconds)}
                        </SelectItem>
                      )}
                      {DELAIS.map((d) => (
                        <SelectItem key={d.valeur} value={String(d.valeur)}>
                          {d.libelle}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                }
              />
            </Liste>
          ) : null}
        </Ligne>

        {/* ── Fallback models : chez le moteur ──────────────────────── */}
        <Ligne
          nom="Fallback models"
          valeur={resumeRepli}
          ouvert={bloc === "repli"}
          onBasculer={() => basculer("repli")}
        >
          <p className="mb-1 text-[12.5px] leading-snug text-muted-foreground">
            Tried in this order when the main model fails.
            Applies to new conversations.
          </p>
          <NoteHorsLigne erreur={erreurLecture} />
          {repli ? (
            <Liste libelle="Fallback models">
              {repli.map((r) => (
                <Ligne
                  key={`${r.provider}::${r.model}`}
                  nom={libelleDe(r)}
                  valeur={r.personnalise ? `${r.provider} · custom address` : r.provider}
                  commande={
                    <Button
                      type="button"
                      variant="ghost"
                      aria-label={`Remove ${libelleDe(r)} from the fallback list`}
                      disabled={enCours}
                      onClick={() => void retirerRepli(r)}
                      className="flex h-6 w-6 flex-none cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40"
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  }
                />
              ))}
              <Ligne
                nom="Add a fallback model"
                commande={
                  candidats.length === 0 ? (
                    <span className="text-[12.5px] text-muted-foreground">All models are added</span>
                  ) : (
                    <>
                      <Select value={choixRepli || undefined} onValueChange={setChoixRepli} disabled={enCours}>
                        <SelectTrigger size="sm" className="w-52 max-sm:basis-full" aria-label="Fallback model to add">
                          <SelectValue placeholder="Choose a model" />
                        </SelectTrigger>
                        <SelectContent className="max-h-[280px]">
                          {candidats.map((l) => (
                            <SelectItem key={`${l.provider}::${l.model}`} value={`${l.provider}::${l.model}`}>
                              {l.libelle} · {l.provider}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button
                        type="button"
                        variant="primary"
                        disabled={!choixRepli || enCours}
                        onClick={() => void ajouterRepli(choixRepli)}
                        className="h-8 cursor-pointer rounded-md bg-hermes-strong px-3 text-[12.5px] font-medium text-hermes-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
                      >
                        Add
                      </Button>
                    </>
                  )
                }
              />
            </Liste>
          ) : null}
        </Ligne>

        {/* ── Token prices : le registre de l'application ───────────── */}
        <Ligne
          nom="Token prices"
          valeur={resumeTarifs}
          ouvert={bloc === "tarifs"}
          onBasculer={() => basculer("tarifs")}
        >
          <TarifsModeles models={models} />
        </Ligne>
      </Liste>

      {/* Le moteur garde la parole sur le prix : sa question, puis l'accord. */}
      <AlertDialog
        open={aConfirmer !== null}
        onOpenChange={(open) => {
          if (!open) setAConfirmer(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Use this model for the task?</AlertDialogTitle>
            <AlertDialogDescription>{aConfirmer?.question ?? ""}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const a = aConfirmer;
                setAConfirmer(null);
                if (a) {
                  void reglages
                    .ecrireAuxiliaire(a.task, a.ligne.provider, a.ligne.model, true)
                    .then(dire);
                }
              }}
            >
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

/** La cause d'une lecture impossible, dite une fois par bloc ouvert. */
function NoteHorsLigne({ erreur }: { erreur: string | null }) {
  if (!erreur) return null;
  return (
    <p className="mb-1 text-[11.5px] leading-snug text-warning" role="status">
      Hermes is off or did not answer — these lines are read from Hermes itself. ({erreur})
    </p>
  );
}

/** La fenêtre d'un modèle, telle qu'elle se lit sous son nom au menu (1 500 000
 *  jetons s'affichait « 2M » avec Math.round — décimale si besoin). */
function windowLabel(m: ModelOption): string {
  if (!m.contextWindow) return m.provider;
  const cw = m.contextWindow;
  const w =
    cw >= 1e6
      ? `${(cw / 1e6).toLocaleString("en-US", { maximumFractionDigits: 1 })}M`
      : `${Math.round(cw / 1000)}k`;
  return `${m.provider} · context window ${w}`;
}
