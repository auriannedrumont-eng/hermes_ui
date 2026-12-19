"use client";

// Les écrans d'Hermes restés « pas encore dessinés » dans l'aperçu : dessinés ici,
// un composant par écran, rendus par le `ecranRendu` de page.tsx. Les sources réelles
// (SOUL.md lu par le moteur…) décident de ce que l'écran promet ; les exemples sont
// des données d'aperçu. Effet et confirmation passent par `enregistrer` de la page.
import { useState } from "react";
import type { ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Confirmation } from "./explorateur-skills";

export type EffetEcran = "redemarrage" | "conversation" | "session";

/** Ce que la page prête à un écran d'Hermes : marquer un réglage qui attend et dire son
 *  effet, ou dire un geste dans la note du bas du volet (`confirmer`). */
export type OutilsEcran = {
  enregistrer: (effet: EffetEcran, id: string) => void;
  confirmer: (message: string) => void;
};

export type EcranApercu = { titre: string; corps: ReactNode; pied?: ReactNode };

const nombre = (n: number) => n.toLocaleString("en-US");

/** Le texte d'origine de SOUL.md : l'identité par défaut du moteur (`default_soul.py`). */
const SOUL_PAR_DEFAUT = `You are Hermes Agent, built by Nous Research. Be direct: match the length of your reply to the weight of the ask — a one-line question gets a one-line answer, and finished work gets a short report of what changed, what's verified, and what's left, never a replay of the process. No filler ("Great question," "I'd be happy to"), no restating the request back, no re-summarizing what you already said, no narrating tool calls the user can see. Plain claims over adjectives; when unsure, say so plainly. Agree because it's right, not because the user said it. Depth is earned — give it when the user asks for detail, teaches, or the stakes demand it, not by default.`;

/** La borne de la zone : celle de « Custom instructions » ; le moteur n'en fixe pas pour SOUL.md. */
const SOUL_MAX = 12000;

/** Personality & style — le fichier SOUL.md du moteur : édité sur place, enregistré à la
 *  prochaine session ; « Reset to default » n'apparaît qu'au repos, quand un texte
 *  personnalisé est enregistré, et se demande sur place (un geste qui efface). */
function EcranPersonnalite({ enregistrer }: OutilsEcran) {
  const [enregistre, setEnregistre] = useState(SOUL_PAR_DEFAUT);
  const [brouillon, setBrouillon] = useState(SOUL_PAR_DEFAUT);
  const [demande, setDemande] = useState(false);
  const modifie = brouillon !== enregistre;
  const personnalise = enregistre !== SOUL_PAR_DEFAUT;
  function sauver() {
    setEnregistre(brouillon);
    enregistrer("session", "personnalite");
  }
  function reinitialiser() {
    setEnregistre(SOUL_PAR_DEFAUT);
    setBrouillon(SOUL_PAR_DEFAUT);
    setDemande(false);
    enregistrer("session", "personnalite");
  }
  return (
    <div className="max-w-[760px]">
      <div id="h-personnalite-texte">
        <label htmlFor="personnalite-soul" className="text-sm font-medium">
          SOUL.md
        </label>
        <Textarea
          id="personnalite-soul"
          value={brouillon}
          maxLength={SOUL_MAX}
          onChange={(e) => {
            setBrouillon(e.target.value);
            setDemande(false);
          }}
          rows={10}
          spellCheck={false}
          className="mt-2"
        />
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[12.5px] text-muted-foreground tabular-nums">
            {nombre(brouillon.length)} / {nombre(SOUL_MAX)}
          </span>
          {modifie && (
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setBrouillon(enregistre)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={sauver}>
                Save
              </Button>
            </div>
          )}
          {!modifie && personnalise && !demande && (
            <Button variant="outline" size="sm" onClick={() => setDemande(true)}>
              Reset to default
            </Button>
          )}
        </div>
        {!modifie && demande && (
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <Confirmation
              message="Reset the personality to default?"
              libelle="Reset"
              surAnnulation={() => setDemande(false)}
              surConfirmation={reinitialiser}
            />
          </div>
        )}
      </div>
    </div>
  );
}

// ── Briques communes des écrans (mêmes classes que les lignes de page.tsx) ──────────

const FILET_LIGNE =
  "relative -mx-2 px-2 transition-colors duration-700 first:before:hidden before:absolute before:top-0 before:left-2 before:right-2 before:h-px before:bg-border";
const CORPS_LIGNE = "flex min-h-11 flex-wrap items-center gap-3 py-1.5 text-sm";
const ANCRE_LIGNE = "rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

/** Un groupe de l'écran des règles : son étiquette (l'ancre de la recherche) et ses lignes. */
function GroupeRegles({
  libelle,
  ancre,
  children,
}: {
  libelle: string;
  ancre?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={ancre}
      tabIndex={ancre ? -1 : undefined}
      className="mt-6 outline-none first:mt-0"
    >
      <p className="mb-1 text-[12.5px] font-medium uppercase tracking-wide text-muted-foreground">
        {libelle}
      </p>
      <ul>{children}</ul>
    </section>
  );
}

/** Une ligne « nom + valeur » : ce que la ligne est, et ce qu'elle vaut. */
function LigneValeur({ nom, valeur, ancre }: { nom: string; valeur: string; ancre?: string }) {
  return (
    <li id={ancre} tabIndex={-1} className={`${CORPS_LIGNE} ${FILET_LIGNE} ${ANCRE_LIGNE}`}>
      <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">{nom}</span>
      <span className="text-muted-foreground">{valeur}</span>
    </li>
  );
}

/** Une règle de la liste : son texte, et le retrait sur sa ligne. */
function LigneRegle({ nom, surRetrait }: { nom: string; surRetrait: () => void }) {
  return (
    <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
      <span className="min-w-0 flex-1 max-sm:break-all">{nom}</span>
      <Button variant="ghost" size="sm" aria-label={`Remove ${nom}`} onClick={surRetrait}>
        <X className="size-3.5" />
      </Button>
    </li>
  );
}

/** La ligne d'ajout d'une liste de règles : un champ et UN geste. */
function LigneAjoutRegle({
  nom,
  exemple,
  libelle,
  surAjout,
}: {
  nom: string;
  exemple: string;
  libelle: string;
  surAjout: (valeur: string) => void;
}) {
  const [saisie, setSaisie] = useState("");
  return (
    <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
      <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">{nom}</span>
      <div className="flex items-center gap-2 max-sm:basis-full">
        <Input
          aria-label={nom}
          placeholder={exemple}
          value={saisie}
          onChange={(e) => setSaisie(e.target.value)}
          className="h-8 w-64 max-sm:w-auto max-sm:flex-1"
        />
        <Button
          variant="primary"
          size="sm"
          disabled={!saisie.trim()}
          onClick={() => {
            surAjout(saisie.trim());
            setSaisie("");
          }}
        >
          {libelle}
        </Button>
      </div>
    </li>
  );
}

/** Un groupe de la liste des règles : ses entrées, ou la phrase du vide, puis sa
 *  ligne d'ajout (un champ et un geste). */
function GroupeListeRegles({
  libelle,
  ancre,
  entrees,
  vide,
  surRetrait,
  ajout,
}: {
  libelle: string;
  ancre: string;
  entrees: string[];
  vide: string;
  surRetrait: (valeur: string) => void;
  ajout: ReactNode;
}) {
  return (
    <GroupeRegles libelle={libelle} ancre={ancre}>
      {entrees.length === 0 ? (
        <li className={CORPS_LIGNE}>
          <span className="text-muted-foreground">{vide}</span>
        </li>
      ) : (
        entrees.map((r) => <LigneRegle key={r} nom={r} surRetrait={() => surRetrait(r)} />)
      )}
      {ajout}
    </GroupeRegles>
  );
}

/** Rules & blocklist — les listes du moteur (`command_allowlist`, `approvals.deny`,
 *  `security.website_blocklist`) et le masquage des secrets (`security.redact_secrets`).
 *  Au repos ce qu'une installation neuve a : aucune règle, secrets masqués ; l'effet
 *  d'un enregistrement est « au redémarrage » (config.yaml). */
function EcranRegles() {
  const [permis, setPermis] = useState<string[]>([]);
  const [refuses, setRefuses] = useState<string[]>([]);
  const [sites, setSites] = useState<string[]>([]);
  const [masques, setMasques] = useState(true);
  return (
    <div className="max-w-[760px]">
      <GroupeListeRegles
        libelle="Always allow"
        ancre="h-regles-toujours-autoriser"
        entrees={permis}
        vide="No allowed commands yet."
        surRetrait={(v) => setPermis((l) => l.filter((x) => x !== v))}
        ajout={
          <LigneAjoutRegle
            nom="Add an allowed command"
            exemple="e.g. git status"
            libelle="Add"
            surAjout={(v) => setPermis((l) => [...l, v])}
          />
        }
      />
      <GroupeListeRegles
        libelle="Always refuse"
        ancre="h-regles-toujours-refuser"
        entrees={refuses}
        vide="No refused commands yet."
        surRetrait={(v) => setRefuses((l) => l.filter((x) => x !== v))}
        ajout={
          <LigneAjoutRegle
            nom="Add a refused command"
            exemple="e.g. rm -rf"
            libelle="Add"
            surAjout={(v) => setRefuses((l) => [...l, v])}
          />
        }
      />
      <GroupeListeRegles
        libelle="Blocked sites"
        ancre="h-regles-sites-bloques"
        entrees={sites}
        vide="No blocked sites yet."
        surRetrait={(v) => setSites((l) => l.filter((x) => x !== v))}
        ajout={
          <LigneAjoutRegle
            nom="Add a blocked site"
            exemple="A site or domain"
            libelle="Block"
            surAjout={(v) => setSites((l) => [...l, v])}
          />
        }
      />
      <GroupeRegles libelle="Secret redaction" ancre="h-regles-secret-redaction">
        <li
          id="h-regles-secrets-masques"
          tabIndex={-1}
          className={`${CORPS_LIGNE} ${FILET_LIGNE} ${ANCRE_LIGNE}`}
        >
          <span className="min-w-0 flex-1">Redact secrets</span>
          <Switch aria-label="Redact secrets" checked={masques} onCheckedChange={setMasques} />
        </li>
      </GroupeRegles>
    </div>
  );
}

function LigneChamp({
  nom,
  exemple,
  valeur,
  ancre,
  surChangement,
}: {
  nom: string;
  exemple: string;
  valeur: string;
  ancre?: string;
  surChangement: (valeur: string) => void;
}) {
  return (
    <li id={ancre} tabIndex={-1} className={`${CORPS_LIGNE} ${FILET_LIGNE} ${ANCRE_LIGNE}`}>
      <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">{nom}</span>
      <Input
        aria-label={nom}
        placeholder={exemple}
        value={valeur}
        onChange={(e) => surChangement(e.target.value)}
        className="h-8 w-72 max-sm:basis-full max-sm:w-full"
      />
    </li>
  );
}

/** Scheduled jobs — les tâches planifiées du moteur (`cron.manage` liste, ajoute, met en
 *  pause ; le programme accepte « every monday 9am », « 30m », « 0 9 * * * »). Au repos :
 *  aucune tâche, comme la porte (« None »). La tâche créée vit ici (mémoire d'aperçu). */
function EcranTaches() {
  const [taches, setTaches] = useState<{ nom: string; quand: string; actif: boolean }[]>([]);
  const [nom, setNom] = useState("");
  const [quand, setQuand] = useState("");
  const [quoi, setQuoi] = useState("");
  const prete = nom.trim() !== "" && quand.trim() !== "" && quoi.trim() !== "";
  function creer() {
    if (!prete) return;
    setTaches((l) => [...l, { nom: nom.trim(), quand: quand.trim(), actif: true }]);
    setNom("");
    setQuand("");
    setQuoi("");
  }
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Jobs" ancre="h-taches-jobs">
        {taches.length === 0 && (
          <li className={CORPS_LIGNE}>
            <span className="text-muted-foreground">No scheduled jobs.</span>
          </li>
        )}
        {taches.map((t) => (
          <li key={t.nom} className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
            <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">{t.nom}</span>
            <span className="text-muted-foreground">{t.quand}</span>
            <Switch
              aria-label={t.nom}
              checked={t.actif}
              onCheckedChange={(v) =>
                setTaches((l) => l.map((x) => (x.nom === t.nom ? { ...x, actif: v } : x)))
              }
            />
          </li>
        ))}
      </GroupeRegles>
      <GroupeRegles libelle="New job" ancre="h-taches-nouvelle-tache">
        <LigneChamp nom="Name" exemple="e.g. Weekly report" valeur={nom} surChangement={setNom} />
        <LigneChamp
          nom="When"
          exemple="every monday 9am · 30m · 0 9 * * *"
          valeur={quand}
          surChangement={setQuand}
        />
        <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
          <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">Do</span>
          <Textarea
            aria-label="Do"
            rows={2}
            placeholder="What Hermes does each run"
            value={quoi}
            onChange={(e) => setQuoi(e.target.value)}
            className="w-[420px] max-sm:basis-full max-sm:w-full"
          />
        </li>
        <li className={`${CORPS_LIGNE} ${FILET_LIGNE} justify-end`}>
          <Button variant="primary" size="sm" disabled={!prete} onClick={creer}>
            Create job
          </Button>
        </li>
      </GroupeRegles>
    </div>
  );
}


/** Les rappels d'une conversation — les /loop du moteur (`LoopManager`) : un texte,
 *  un intervalle facultatif (« 5m », « 1h30m » ; vide = au rythme du moteur : 1 min,
 *  doublé jusqu'à 15 min tant que rien ne change), un nombre de fois (« --times »)
 *  et une condition d'arrêt (« --until »). Au repos : aucun, comme la porte. */
function EcranRappels() {
  const [rappels, setRappels] = useState<
    { texte: string; cadence: string; fois: string; jusqua: string }[]
  >([]);
  const [rappel, setRappel] = useState("");
  const [cadence, setCadence] = useState("");
  const [fois, setFois] = useState("");
  const [jusqua, setJusqua] = useState("");
  return (
    <>
      <GroupeRegles libelle="Reminders" ancre="h-objectifs-rappels">
        {rappels.length === 0 ? (
          <li className={CORPS_LIGNE}>
            <span className="text-muted-foreground">No reminders in this conversation.</span>
          </li>
        ) : (
          rappels.map((r) => (
            <li key={r.texte} className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
              <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">{r.texte}</span>
              <span className="text-muted-foreground">
                {[
                  r.cadence === "" ? "Own pace" : `Every ${r.cadence}`,
                  r.fois === "" ? "" : `${r.fois} times`,
                  r.jusqua === "" ? "" : `until ${r.jusqua}`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setRappels((l) => l.filter((x) => x !== r))}
              >
                Stop
              </Button>
            </li>
          ))
        )}
      </GroupeRegles>
      <GroupeRegles libelle="New reminder" ancre="h-objectifs-nouveau-rappel">
        <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
          <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">Reminder</span>
          <Textarea
            aria-label="Reminder"
            rows={2}
            placeholder="What Hermes does on each wake-up"
            value={rappel}
            onChange={(e) => setRappel(e.target.value)}
            className="w-[420px] max-sm:basis-full max-sm:w-full"
          />
        </li>
        <LigneChamp
          nom="Every"
          exemple="e.g. 5m · 1h30m — empty: Hermes picks the pace"
          valeur={cadence}
          ancre="h-objectifs-cadence"
          surChangement={setCadence}
        />
        <LigneChamp
          nom="Stop after"
          exemple="e.g. 10 times"
          valeur={fois}
          ancre="h-objectifs-arret-fois"
          surChangement={setFois}
        />
        <LigneChamp
          nom="Stop when"
          exemple="e.g. the tests pass"
          valeur={jusqua}
          ancre="h-objectifs-arret-quand"
          surChangement={setJusqua}
        />
        <li className={`${CORPS_LIGNE} ${FILET_LIGNE} justify-end`}>
          <Button
            variant="primary"
            size="sm"
            disabled={rappel.trim() === ""}
            onClick={() => {
              setRappels((l) => [
                ...l,
                {
                  texte: rappel.trim(),
                  cadence: cadence.trim(),
                  fois: fois.trim(),
                  jusqua: jusqua.trim(),
                },
              ]);
              setRappel("");
              setCadence("");
              setFois("");
              setJusqua("");
            }}
          >
            Start
          </Button>
        </li>
      </GroupeRegles>
      <p className="mt-6 text-[12.5px] text-muted-foreground">
        Without an interval, Hermes starts at 1m and slows to 15m while nothing changes.
      </p>
    </>
  );
}

/** Goals & reminders — l'objectif d'une conversation (`/goal` du moteur : relances jusqu'à
 *  la limite de tours, `goals.max_turns` = 20 par défaut) ; au repos aucun, comme la
 *  porte (« None »). L'objectif vit dans cette conversation. */
function EcranObjectifs() {
  const [objectif, setObjectif] = useState<string | null>(null);
  const [texte, setTexte] = useState("");
  const [limite, setLimite] = useState("20");
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Goal" ancre="h-objectifs-goal">
        {objectif === null ? (
          <li className={CORPS_LIGNE}>
            <span className="text-muted-foreground">No goal in this conversation.</span>
          </li>
        ) : (
          <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
            <span className="min-w-0 flex-1 max-sm:break-words">{objectif}</span>
            <span className="text-muted-foreground">Active · {limite} turns max</span>
            <Button variant="outline" size="sm" onClick={() => setObjectif(null)}>
              Clear
            </Button>
          </li>
        )}
      </GroupeRegles>
      <GroupeRegles libelle="New goal" ancre="h-objectifs-nouveau">
        <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
          <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">Goal</span>
          <Textarea
            aria-label="Goal"
            rows={2}
            placeholder="What Hermes must get done, verifiable"
            value={texte}
            onChange={(e) => setTexte(e.target.value)}
            className="w-[420px] max-sm:basis-full max-sm:w-full"
          />
        </li>
        <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`} id="h-objectifs-limite" tabIndex={-1}>
          <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">Turn limit</span>
          <Input
            aria-label="Turn limit"
            inputMode="numeric"
            value={limite}
            onChange={(e) => setLimite(e.target.value.replace(/[^0-9]/g, ""))}
            className="h-8 w-24 text-right tabular-nums"
          />
        </li>
        <li className={`${CORPS_LIGNE} ${FILET_LIGNE} justify-end`}>
          <Button
            variant="primary"
            size="sm"
            disabled={texte.trim() === ""}
            onClick={() => {
              setObjectif(texte.trim());
              setTexte("");
            }}
          >
            Start
          </Button>
        </li>
      </GroupeRegles>
      <EcranRappels />
    </div>
  );
}


/** Agent profiles — les profils du moteur (`profiles.list`, `profiles.create`,
 *  `/api/profiles/active`) : un Hermes par profil. Ici l'actif (`default`) et les
 *  profils créés ; basculer relance le moteur (note du bas). */
function EcranAgentProfiles({ confirmer }: OutilsEcran) {
  const [profils, setProfils] = useState([{ nom: "default", actif: true }]);
  const [nom, setNom] = useState("");
  function creer() {
    const propre = nom.trim();
    if (propre === "") return;
    setProfils((l) => [...l, { nom: propre, actif: false }]);
    setNom("");
    confirmer(`Profile ${propre} created.`);
  }
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Profiles" ancre="h-profils-liste">
        {profils.map((p) => (
          <li key={p.nom} className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
            <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">{p.nom}</span>
            {p.actif ? (
              <span className="text-muted-foreground">Active</span>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setProfils((l) => l.map((x) => ({ ...x, actif: x.nom === p.nom })))
                }
              >
                Use
              </Button>
            )}
          </li>
        ))}
      </GroupeRegles>
      <GroupeRegles libelle="New profile" ancre="h-profils-nouveau">
        <LigneChamp nom="Name" exemple="e.g. research" valeur={nom} surChangement={setNom} />
        <li className={`${CORPS_LIGNE} ${FILET_LIGNE} justify-end`}>
          <Button
            variant="primary"
            size="sm"
            disabled={nom.trim() === ""}
            onClick={creer}
          >
            Create
          </Button>
        </li>
      </GroupeRegles>
      <p className="mt-6 text-[12.5px] text-muted-foreground">
        Switching profiles restarts the engine.
      </p>
    </div>
  );
}

/** Import & export — l'archive de profil (commandes export / import du moteur) et les
 *  sessions des autres agents trouvées sur la machine (`session.foreign.list` :
 *  Claude Code, Codex CLI). Les issues sont des exemples d'aperçu. */
function EcranImportExport({ confirmer }: OutilsEcran) {
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Profile archive" ancre="h-emporter-archive">
        <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
          <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">Export profile</span>
          <span className="text-muted-foreground">default</span>
          <Button variant="outline" size="sm" onClick={() => confirmer("Archive exported.")}>
            Export
          </Button>
        </li>
        <li
          id="h-emporter-restaurer"
          tabIndex={-1}
          className={`${CORPS_LIGNE} ${FILET_LIGNE} ${ANCRE_LIGNE}`}
        >
          <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">Restore an archive</span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => confirmer("Pick a profile archive file.")}
          >
            Choose a file…
          </Button>
        </li>
      </GroupeRegles>
      <GroupeRegles libelle="Sessions from other agents" ancre="h-emporter-sessions">
        <li
          id="h-emporter-codex"
          tabIndex={-1}
          className={`${CORPS_LIGNE} ${FILET_LIGNE} ${ANCRE_LIGNE}`}
        >
          <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">Codex CLI</span>
          <span className="text-muted-foreground">Found on this machine · 1 session</span>
          <Button variant="outline" size="sm" onClick={() => confirmer("Session preview.")}>
            Preview
          </Button>
          <Button variant="outline" size="sm" onClick={() => confirmer("Session imported.")}>
            Import
          </Button>
        </li>
        <LigneValeur ancre="h-emporter-claude" nom="Claude Code" valeur="No sessions found" />
      </GroupeRegles>
    </div>
  );
}


/** Engine update — la version du moteur, la précédente gardée en réserve et la
 *  vérification (l'application interroge `agent:motor-state` ; une mise à jour met
 *  l'ancienne version de côté pour pouvoir revenir). Au repos : à jour, comme la
 *  porte (« Up to date »). */
function EcranMajMoteur({ confirmer }: OutilsEcran) {
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Version" ancre="h-maj-moteur-version">
        <LigneValeur ancre="h-maj-moteur-installee" nom="Installed version" valeur="0.21.0" />
        <li
          id="h-maj-moteur-precedente"
          tabIndex={-1}
          className={`${CORPS_LIGNE} ${FILET_LIGNE} ${ANCRE_LIGNE}`}
        >
          <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">Previous version</span>
          <span className="text-muted-foreground">0.20.0</span>
          <Button
            id="h-maj-moteur-retour"
            variant="outline"
            size="sm"
            onClick={() => confirmer("Roll back requested — the steps are on Engine steps.")}
          >
            Roll back
          </Button>
        </li>
        <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
          <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">
            Check for an update
          </span>
          <Button
            id="h-maj-moteur-verifier"
            variant="outline"
            size="sm"
            onClick={() => confirmer("Up to date.")}
          >
            Check again
          </Button>
        </li>
      </GroupeRegles>
      <p className="mt-6 text-[12.5px] text-muted-foreground">
        The current version is set aside before any change: the rollback stays possible.
      </p>
    </div>
  );
}

const ADRESSE_MOTEUR = "127.0.0.1:9140";

/** Engine connection — où tourne le moteur (`gateway:set`) : ici 127.0.0.1:9140, ou
 *  sur un autre poste (Engine address, Access code) ; rien ne change avant le geste,
 *  la reconnexion est automatique. */
function EcranConnexion({ confirmer }: OutilsEcran) {
  const [adresse, setAdresse] = useState(ADRESSE_MOTEUR);
  const [url, setUrl] = useState("");
  const [code, setCode] = useState("");
  const distante = adresse !== ADRESSE_MOTEUR;
  const cible = url.trim();
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Connection" ancre="h-connexion-etat">
        <li
          id="h-connexion-adresse"
          tabIndex={-1}
          className={`${CORPS_LIGNE} ${FILET_LIGNE} ${ANCRE_LIGNE}`}
        >
          <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">Address</span>
          <span className="text-muted-foreground">{adresse}</span>
          {distante ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setAdresse(ADRESSE_MOTEUR);
                confirmer("Gateway disconnected — back to the default (local agent).");
              }}
            >
              Disconnect this gateway
            </Button>
          ) : null}
        </li>
        <LigneValeur nom="State" valeur="Connected" />
      </GroupeRegles>
      <GroupeRegles libelle="Another machine" ancre="h-connexion-autre-poste">
        <LigneChamp
          nom="Engine address"
          exemple="https://machine-address"
          valeur={url}
          ancre="h-connexion-url"
          surChangement={setUrl}
        />
        <li
          id="h-connexion-code"
          tabIndex={-1}
          className={`${CORPS_LIGNE} ${FILET_LIGNE} ${ANCRE_LIGNE}`}
        >
          <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">Access code</span>
          <Input
            type="password"
            aria-label="Access code"
            placeholder="••••••••"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="h-8 w-72 max-sm:basis-full max-sm:w-full"
          />
        </li>
        <li className={`${CORPS_LIGNE} ${FILET_LIGNE} justify-end`}>
          <Button
            id="h-connexion-relier"
            variant="primary"
            size="sm"
            disabled={cible === ""}
            onClick={() => {
              setAdresse(cible);
              setUrl("");
              setCode("");
              confirmer(`Connected to ${cible}.`);
            }}
          >
            Connect this gateway
          </Button>
        </li>
      </GroupeRegles>
      <p className="mt-6 text-[12.5px] text-muted-foreground">
        Nothing changes until you confirm. Reconnection is automatic — nothing is lost.
      </p>
    </div>
  );
}

/** Engine steps — l'historique des mises à jour et vérifications du moteur
 *  (`agent:journal` : heure, libellé, version, verdict) et le message prêt à copier
 *  pour décrire un problème. */
function EcranEtapes({ confirmer }: OutilsEcran) {
  const lignes = [
    { heure: "14:02", libelle: "Update", version: "v0.21.0" },
    { heure: "14:01", libelle: "Check", version: "" },
    { heure: "13:40", libelle: "Update", version: "v0.20.0" },
  ];
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="History" ancre="h-etapes-historique">
        {lignes.map((l) => (
          <li key={l.heure} className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
            <span className="flex-none font-mono text-[11px] tabular-nums text-muted-foreground">
              {l.heure}
            </span>
            <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">
              {l.libelle}
              {l.version ? (
                <span className="font-mono text-[11px] tabular-nums"> {l.version}</span>
              ) : null}
            </span>
            <span className="flex-none text-success">✓</span>
          </li>
        ))}
      </GroupeRegles>
      <GroupeRegles libelle="Diagnostic" ancre="h-etapes-diagnostic">
        <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
          <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">Problem message</span>
          <Button variant="outline" size="sm" onClick={() => confirmer("Message copied.")}>
            Copy
          </Button>
        </li>
      </GroupeRegles>
    </div>
  );
}


/** Project instructions — les fichiers de règles de dossier (AGENTS.md, lus par le
 *  moteur au début de chaque conversation qui travaille dans ce dossier ; /init en
 *  écrit un). Au repos : deux dossiers, comme la ligne du pli (« 2 rules files »). */
function EcranReglesDossier() {
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Folders" ancre="h-regles-dossier-dossiers">
        <LigneValeur ancre="h-regles-dossier-hermes" nom="Hermes projects" valeur="AGENTS.md" />
        <LigneValeur ancre="h-regles-dossier-showcase" nom="Showcase site" valeur="AGENTS.md" />
      </GroupeRegles>
      <p className="mt-6 text-[12.5px] text-muted-foreground">
        Loaded when a conversation works in the folder. /init writes one.
      </p>
    </div>
  );
}


const LIEUX_TERMINAL = ["Local", "Docker", "SSH"];
const DELAIS_COMMANDE = ["1 min", "3 min", "10 min"];

/** Terminal & files — ou tournent les commandes (`terminal.backend` : local, Docker,
 *  SSH), le delai d'une commande (`terminal.timeout`, 180 s par defaut) et l'image
 *  Docker (`terminal.docker_image` : nousresearch/hermes-sandbox:desktop). */
function EcranTerminalFichiers() {
  const [lieu, setLieu] = useState("Local");
  const [delai, setDelai] = useState("3 min");
  const [image, setImage] = useState("nousresearch/hermes-sandbox:desktop");
  const [hote, setHote] = useState("");
  return (
    <div className="max-w-[760px]">
      <GroupeRegles libelle="Terminal" ancre="h-terminal-fichiers-groupe">
        <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
          <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">Terminal & files</span>
          <Switch defaultChecked aria-label="Terminal & files" />
        </li>
        <li
          id="h-terminal-fichiers-lieu"
          tabIndex={-1}
          className={`${CORPS_LIGNE} ${FILET_LIGNE} ${ANCRE_LIGNE}`}
        >
          <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">Where commands run</span>
          <ToggleGroup
            type="single"
            size="sm"
            value={lieu}
            onValueChange={(v) => v && setLieu(v)}
            aria-label="Where commands run"
          >
            {LIEUX_TERMINAL.map((o) => (
              <ToggleGroupItem key={o} value={o}>
                {o}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </li>
        {lieu === "Docker" && (
          <LigneChamp nom="Image" exemple="e.g. python:3.12" valeur={image} surChangement={setImage} />
        )}
        {lieu === "SSH" && (
          <LigneChamp nom="Host" exemple="user@host" valeur={hote} surChangement={setHote} />
        )}
        <li
          id="h-terminal-fichiers-delai"
          tabIndex={-1}
          className={`${CORPS_LIGNE} ${FILET_LIGNE} ${ANCRE_LIGNE}`}
        >
          <span className="min-w-0 flex-1 truncate max-sm:whitespace-normal">Command timeout</span>
          <ToggleGroup
            type="single"
            size="sm"
            value={delai}
            onValueChange={(v) => v && setDelai(v)}
            aria-label="Command timeout"
          >
            {DELAIS_COMMANDE.map((o) => (
              <ToggleGroupItem key={o} value={o}>
                {o}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </li>
      </GroupeRegles>
    </div>
  );
}

const ECRANS: Record<string, (outils: OutilsEcran) => EcranApercu> = {
  personnalite: (outils) => ({
    titre: "Personality & style",
    corps: <EcranPersonnalite {...outils} />,
  }),
  regles: (outils) => ({
    titre: "Rules & blocklist",
    corps: <EcranRegles />,
    pied: (
      <Button variant="primary" size="sm" onClick={() => outils.enregistrer("redemarrage", "regles")}>
        Save
      </Button>
    ),
  }),
  coffre: () => ({
    titre: "Saved logins",
    corps: (
      <div className="max-w-[760px]">
        <GroupeRegles libelle="Sources">
          <LigneValeur ancre="h-coffre-vault-hermes" nom="Hermes vault" valeur="Local" />
          <LigneValeur ancre="h-coffre-onepassword" nom="1Password" valeur="Not installed" />
          <LigneValeur ancre="h-coffre-bitwarden" nom="Bitwarden" valeur="Not installed" />
        </GroupeRegles>
        <GroupeRegles libelle="Credentials">
          <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
            <span className="min-w-0 flex-1 text-muted-foreground max-sm:whitespace-normal">
              No saved credentials — Hermes offers to save one the first time it fills a form.
            </span>
          </li>
        </GroupeRegles>
        <p className="mt-6 text-[12.5px] text-muted-foreground">
          Passwords are never shown; a manager asks for its master password to unlock.
        </p>
      </div>
    ),
  }),
  taches: () => ({
    titre: "Scheduled jobs",
    corps: <EcranTaches />,
  }),
  objectifs: () => ({
    titre: "Goals & reminders",
    corps: <EcranObjectifs />,
  }),
  "autres-hermes": (outils) => ({
    titre: "Agent profiles",
    corps: <EcranAgentProfiles {...outils} />,
  }),
  emporter: (outils) => ({
    titre: "Import & export",
    corps: <EcranImportExport {...outils} />,
  }),
  "maj-moteur": (outils) => ({
    titre: "Engine update",
    corps: <EcranMajMoteur {...outils} />,
  }),
  connexion: (outils) => ({
    titre: "Engine connection",
    corps: <EcranConnexion {...outils} />,
  }),
  etapes: (outils) => ({
    titre: "Engine steps",
    corps: <EcranEtapes {...outils} />,
  }),
  "regles-dossier": () => ({
    titre: "Project instructions",
    corps: <EcranReglesDossier />,
  }),
  "terminal-fichiers": () => ({
    titre: "Terminal & files",
    corps: <EcranTerminalFichiers />,
  }),
};

/** L'écran d'Hermes dessiné à la main pour cet id, sinon null (données et autres maîtres). */
export function ecranDeHermes(id: string, outils: OutilsEcran): EcranApercu | null {
  return ECRANS[id]?.(outils) ?? null;
}
