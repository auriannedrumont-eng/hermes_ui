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
      <GroupeRegles libelle="Always allow" ancre="h-regles-toujours-autoriser">
        {permis.map((r) => (
          <LigneRegle key={r} nom={r} surRetrait={() => setPermis((l) => l.filter((x) => x !== r))} />
        ))}
        <LigneAjoutRegle
          nom="Add an allowed command"
          exemple="e.g. git status"
          libelle="Add"
          surAjout={(v) => setPermis((l) => [...l, v])}
        />
      </GroupeRegles>
      <GroupeRegles libelle="Always refuse" ancre="h-regles-toujours-refuser">
        {refuses.map((r) => (
          <LigneRegle key={r} nom={r} surRetrait={() => setRefuses((l) => l.filter((x) => x !== r))} />
        ))}
        <LigneAjoutRegle
          nom="Add a refused command"
          exemple="e.g. rm -rf"
          libelle="Add"
          surAjout={(v) => setRefuses((l) => [...l, v])}
        />
      </GroupeRegles>
      <GroupeRegles libelle="Blocked sites" ancre="h-regles-sites-bloques">
        {sites.map((s) => (
          <LigneRegle key={s} nom={s} surRetrait={() => setSites((l) => l.filter((x) => x !== s))} />
        ))}
        <LigneAjoutRegle
          nom="Add a blocked site"
          exemple="A site or domain"
          libelle="Block"
          surAjout={(v) => setSites((l) => [...l, v])}
        />
      </GroupeRegles>
      <section className="mt-6 first:mt-0">
        <ul>
          <li
            id="h-regles-secrets-masques"
            tabIndex={-1}
            className={`${CORPS_LIGNE} ${FILET_LIGNE} ${ANCRE_LIGNE}`}
          >
            <span className="min-w-0 flex-1">Redact secrets</span>
            <Switch aria-label="Redact secrets" checked={masques} onCheckedChange={setMasques} />
          </li>
        </ul>
      </section>
    </div>
  );
}


/** Une ligne avec un champ : son nom, et le champ à droite (idiome des écrans de données). */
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
};

/** L'écran d'Hermes dessiné à la main pour cet id, sinon null (données et autres maîtres). */
export function ecranDeHermes(id: string, outils: OutilsEcran): EcranApercu | null {
  return ECRANS[id]?.(outils) ?? null;
}
