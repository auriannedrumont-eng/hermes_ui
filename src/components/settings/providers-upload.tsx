"use client";

// « Upload » et le parcours guidé de Providers (DESIGN-EPURE §22 et §29,
// panneau réel lot 2 : §32), branchés sur le service. « Upload » : un choix
// (Fournisseur ou Service), un formulaire, un seul « Ajouter » ; après le
// geste, la fiche de l'objet ajouté s'ouvre en racine — le « ‹ » remonte à la
// grille. Le parcours : trois pas (choisir, coller la clé, voir le test) — le
// fournisseur entre dans la liste, sa clé lui est confiée, le test du service
// dit son verdict. La clé saisie ne vit que dans son champ.

import { useState, type Dispatch, type SetStateAction } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { ProviderCatalogEntry } from "@/lib/chat-types";
import { enAnglais } from "@/lib/providers-anglais";
import type { ProvidersApi } from "@/hooks/use-providers";
import type { NavigationPage } from "@/components/settings/page-entiere";
import {
  CORPS_LIGNE,
  FILET_LIGNE,
  Ligne,
  Refus,
} from "@/components/settings/grille-commun";
import {
  SILENT_SERVICE,
  adresseValide,
  idFiche,
  motsDeLaCle,
  type Affichage,
  type Exception,
} from "@/components/settings/providers-objets";

/** L'exception, et elle seule, a une couleur (DESIGN-EPURE E5). */
const COULEUR_EXCEPTION: Record<Exception, string> = {
  erreur: "text-destructive",
  action: "text-hermes-strong",
};

const ADRESSE_REFUS = "https required (http on this machine only).";

type OutilsAjout = { api: ProvidersApi } & NavigationPage;

/** Le pied d'un formulaire d'ajout : LE geste de l'écran, un seul bouton plein. */
function PiedAjout({ bloque, surAjout }: { bloque: boolean; surAjout: () => void }) {
  return (
    <div className="mt-4 flex justify-end">
      <Button variant="primary" size="sm" disabled={bloque} onClick={surAjout}>
        Add
      </Button>
    </div>
  );
}

/** Un champ d'ajout sous son nom de ligne ; son refus se dit dessous. */
function ChampAAjouter({
  nom,
  valeur,
  placement,
  mono = false,
  refuse,
  surChangement,
  surValidation,
}: {
  nom: string;
  valeur: string;
  placement: string;
  mono?: boolean;
  /** Le refus en mots, quand il y en a un. */
  refuse: string | null;
  surChangement: (valeur: string) => void;
  /** Entrée valide. */
  surValidation: () => void;
}) {
  return (
    <>
      <Ligne nom={nom}>
        <Input
          value={valeur}
          spellCheck={false}
          aria-label={nom}
          placeholder={placement}
          onChange={(e) => surChangement(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") surValidation();
          }}
          className={`h-8 w-[340px] max-w-full text-[12.5px] ${mono ? "font-mono" : ""}`}
        />
      </Ligne>
      {refuse && <Refus texte={refuse} />}
    </>
  );
}

/** Un nom déjà dans la liste (casse ignorée) : le refus du formulaire. */
const dejaDansLaListe = (api: ProvidersApi, nom: string) =>
  nom !== "" && api.providers.some((p) => p.name.toLowerCase() === nom.toLowerCase());

/** Le choix par défaut de « Upload » : le premier fournisseur du catalogue qui
 *  n'est pas déjà dans la liste — sinon « Autre ». Un formulaire s'ouvre sur un
 *  état valide : le refus ne paraît qu'après un choix de l'utilisatrice. */
function premierAbsent(api: ProvidersApi, entrees: ProviderCatalogEntry[]): { nom: string; adresse: string } {
  const absent = entrees.find((c) => !dejaDansLaListe(api, c.name));
  return absent ? { nom: absent.name, adresse: absent.defaultBaseUrl ?? "" } : { nom: "__autre__", adresse: "" };
}

/** Ce qu'il faut savoir avant d'ajouter : un doublon, une adresse sans https. */
type EtatFormulaire = {
  entree: ProviderCatalogEntry | undefined;
  /** « Autre — adresse personnalisée » : le nom est l'adresse. */
  autre: boolean;
  nom: string;
  dejaLa: boolean;
  adresseOk: boolean;
  /** Le geste n'a pas à faire : en cours, doublon, adresse invalide. */
  bloque: boolean;
};

function etatDuFormulaire(
  api: ProvidersApi,
  entrees: ProviderCatalogEntry[],
  valeur: string,
  adresse: string,
  enCours: boolean
): EtatFormulaire {
  const entree = entrees.find((c) => c.name === valeur);
  const autre = !entree;
  const nom = entree?.name ?? adresse.trim();
  const dejaLa = dejaDansLaListe(api, nom);
  const adresseOk = autre ? adresseValide(adresse) : adresse === "" || adresseValide(adresse);
  return { entree, autre, nom, dejaLa, adresseOk, bloque: enCours || dejaLa || !adresseOk };
}

/** Le geste : le fournisseur entre dans la liste, sa fiche s'ouvre en racine
 *  (le « ‹ » remonte à la grille), la note vient après. L'adresse n'est
 *  envoyée que si elle diffère du défaut : non modifiée, le canon reste la
 *  référence. */
async function ajouterFournisseur(deps: {
  api: ProvidersApi;
  etat: EtatFormulaire;
  adresse: string;
  setEnCours: Dispatch<SetStateAction<boolean>>;
  setRefus: Dispatch<SetStateAction<string | null>>;
  ouvrir: (id: string) => void;
  dire: (message: string) => void;
}) {
  const { api, etat, adresse, setEnCours, setRefus, ouvrir, dire } = deps;
  setEnCours(true);
  setRefus(null);
  const res = await api.addProvider(
    etat.nom,
    "llm",
    etat.autre || adresse !== (etat.entree?.defaultBaseUrl ?? "") ? adresse : undefined
  );
  setEnCours(false);
  if (res === null) return setRefus(SILENT_SERVICE);
  if (res.error || !res.provider) return setRefus(res.error ?? "Add failed");
  ouvrir(idFiche(res.provider.id));
  dire(
    etat.entree?.keyless
      ? `${res.provider.name} added — no key needed.`
      : `${res.provider.name} added — now add your key.`
  );
}

/** « Ajouter un fournisseur » : un fournisseur connu du catalogue, ou une
 *  adresse — l'adresse est pré-remplie, modifiable (autre surface, proxy,
 *  serveur local). Un doublon bloque le geste, une adresse sans https aussi. */
function AjoutFournisseur({ api, ouvrir, dire }: OutilsAjout) {
  const entrees = api.catalog.filter((c) => c.kind === "llm");
  const premier = premierAbsent(api, entrees);
  // Tant que l'utilisatrice n'a pas choisi, le choix suit le catalogue à son
  // arrivée (ajustement d'état pendant le rendu, motif du repo).
  const [choix, setChoix] = useState<string | null>(null);
  const [adresse, setAdresse] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);
  const [refus, setRefus] = useState<string | null>(null);
  const valeur = choix ?? premier.nom;
  const adresseCourante = adresse ?? premier.adresse;
  const etat = etatDuFormulaire(api, entrees, valeur, adresseCourante.trim(), enCours);

  function choisir(v: string) {
    setChoix(v);
    setAdresse(entrees.find((c) => c.name === v)?.defaultBaseUrl ?? "");
    setRefus(null);
  }

  const ajouter = () => {
    if (etat.bloque) return;
    void ajouterFournisseur({
      api,
      etat,
      adresse: adresseCourante.trim(),
      setEnCours,
      setRefus,
      ouvrir,
      dire,
    });
  };

  return (
    <>
      <ul>
        <Ligne nom="Provider">
          <Select value={valeur} onValueChange={choisir}>
            <SelectTrigger aria-label="Provider" className="h-8 w-[340px] max-w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Known providers</SelectLabel>
                {entrees.map((c) => (
                  <SelectItem key={c.name} value={c.name}>
                    {enAnglais(c.label)}
                  </SelectItem>
                ))}
              </SelectGroup>
              <SelectSeparator />
              <SelectItem value="__autre__">Other — custom address</SelectItem>
            </SelectContent>
          </Select>
        </Ligne>
        {etat.entree && (
          <li className="-mx-2 px-2 text-[12.5px] leading-relaxed text-muted-foreground">
            {enAnglais(etat.entree.tagline)}
          </li>
        )}
        <ChampAAjouter
          nom={etat.autre ? "Provider address" : "Address"}
          valeur={adresseCourante}
          placement="https://…"
          mono
          refuse={!etat.dejaLa && adresseCourante.trim() !== "" && !etat.adresseOk ? ADRESSE_REFUS : null}
          surChangement={setAdresse}
          surValidation={ajouter}
        />
        {etat.dejaLa && <Refus texte={`${etat.nom} is already in the list.`} />}
        {refus && <Refus texte={refus} />}
      </ul>
      <PiedAjout bloque={etat.bloque} surAjout={ajouter} />
    </>
  );
}

/** « Ajouter un service » : le champ unique « nom ou adresse » — le service
 *  résout et installe seul (`registry:install`) ; la clé s'ajoute ensuite sur
 *  la fiche. Ce qui se révèle dépôt ou serveur vit ailleurs : le refus le dit. */
function AjoutService({ api, ouvrir, dire }: OutilsAjout) {
  const [saisie, setSaisie] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [refus, setRefus] = useState<string | null>(null);
  const nom = saisie.trim();
  const dejaLa = dejaDansLaListe(api, nom);

  async function ajouter() {
    if (nom === "" || dejaLa || enCours) return;
    setEnCours(true);
    setRefus(null);
    const res = await api.installAnything(nom);
    setEnCours(false);
    if (res === null) return setRefus(SILENT_SERVICE);
    if (res.error) return setRefus(res.error);
    if (res.what === "provider" && res.provider) {
      ouvrir(idFiche(res.provider.id));
      dire(`${res.provider.name} added — add its key.`);
      return;
    }
    setSaisie("");
    setRefus(
      res.what === "mcp"
        ? "It's a server — it's in \"Tools & extensions\"."
        : res.what === "repo"
          ? "It's a repository — it's in \"Tools & extensions\"."
          : "The service recognized no provider or service with that name."
    );
  }

  return (
    <>
      <ul>
        <ChampAAjouter
          nom="Name or address"
          valeur={saisie}
          placement="e.g. tavily"
          refuse={null}
          surChangement={setSaisie}
          surValidation={() => void ajouter()}
        />
        {dejaLa && <Refus texte={`${nom} is already in the list.`} />}
        {refus && <Refus texte={refus} />}
      </ul>
      <PiedAjout bloque={nom === "" || dejaLa || enCours} surAjout={() => void ajouter()} />
    </>
  );
}

/** « Upload » : ajouter un fournisseur, ajouter un service. Le choix suit la
 *  pastille de la grille ; après le geste, la fiche de l'objet ajouté s'ouvre. */
export function UploadProviders({
  afficher,
  ...outils
}: {
  /** La pastille de la grille : « Services » ouvre sur le formulaire « Service ». */
  afficher: Affichage;
} & OutilsAjout) {
  const [sorte, setSorte] = useState<"fournisseur" | "service">(
    afficher === "service" ? "service" : "fournisseur"
  );
  return (
    <div className="max-w-[760px]">
      <ToggleGroup
        type="single"
        size="sm"
        value={sorte}
        onValueChange={(valeur) => valeur && setSorte(valeur as "fournisseur" | "service")}
        aria-label="What to add"
      >
        <ToggleGroupItem value="fournisseur">Provider</ToggleGroupItem>
        <ToggleGroupItem value="service">Service</ToggleGroupItem>
      </ToggleGroup>
      <div className="mt-6">
        {sorte === "fournisseur" ? (
          <AjoutFournisseur {...outils} />
        ) : (
          <AjoutService {...outils} />
        )}
      </div>
    </div>
  );
}

// ── Le parcours guidé (premier démarrage) ─────────────────────────────────────

const PAS_PARCOURS = ["Choose a provider", "Paste the key", "Test"] as const;

/** Les titres des trois pas : le pas 2 se nomme « Sur votre machine » quand le
 *  fournisseur choisi n'a pas de clé (Ollama) — « Coller la clé » mentirait. */
const titresParcours = (sansCle: boolean) =>
  PAS_PARCOURS.map((titre, i) => (i === 1 && sansCle ? "On your machine" : titre));

function PasParcours({ pas, sansCle }: { pas: number; sansCle: boolean }) {
  return (
    <ol
      aria-label="First provider setup"
      className="flex flex-wrap items-center gap-x-2 text-[12.5px] text-muted-foreground"
    >
      {titresParcours(sansCle).map((titre, i) => (
        <li
          key={titre}
          aria-current={pas === i + 1 ? "step" : undefined}
          className={`flex items-center gap-1.5 ${pas === i + 1 ? "text-foreground" : ""}`}
        >
          {i > 0 && <span aria-hidden="true">·</span>}
          <span className="tabular-nums">{i + 1}</span>
          {titre}
        </li>
      ))}
    </ol>
  );
}

/** Pas 1 : les fournisseurs connus, une ligne chacun. */
function ChoixParcours({
  catalogue,
  surChoix,
}: {
  catalogue: ProviderCatalogEntry[];
  surChoix: (nom: string) => void;
}) {
  if (catalogue.length === 0) {
    return <p className="mt-4 text-[12.5px] text-muted-foreground">Loading known providers…</p>;
  }
  return (
    <ul className="mt-4">
      {catalogue.map((entree) => (
        <li key={entree.name}>
          <button
            type="button"
            onClick={() => surChoix(entree.name)}
            className={`${CORPS_LIGNE} ${FILET_LIGNE} w-full cursor-pointer text-left transition-colors hover:bg-foreground/5`}
          >
            <span className="min-w-0 flex-1 truncate">{enAnglais(entree.label)}</span>
            <span className="ml-3 min-w-0 max-w-[60%] shrink truncate text-[12.5px] text-muted-foreground">
              {enAnglais(entree.tagline)}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Pas 2 : la clé, masquée dans son champ ; « Tester » s'active à huit
 *  caractères. Un fournisseur de la machine n'a pas de clé à coller —
 *  « Continuer » suffit. */
function CleParcours({
  entree,
  cle,
  enCours,
  refus,
  surCle,
  surRetour,
  surSuite,
}: {
  entree: ProviderCatalogEntry;
  cle: string;
  enCours: boolean;
  refus: string | null;
  surCle: (valeur: string) => void;
  surRetour: () => void;
  surSuite: () => void;
}) {
  const assezLongue = cle.trim().length >= 8;
  return (
    <div className="mt-4 max-w-[560px]">
      <p className="text-sm">
        {enAnglais(entree.label)} — <span className="text-muted-foreground">{enAnglais(entree.tagline)}</span>
      </p>
      {entree.keyless ? (
        <>
          <p className="mt-3 text-[12.5px] text-muted-foreground">On your machine — no key needed.</p>
          <div className="mt-4 flex justify-end">
            <Button variant="primary" size="sm" disabled={enCours} onClick={surSuite}>
              Continue
            </Button>
          </div>
        </>
      ) : (
        <>
          <label htmlFor="cle-premier-fournisseur" className="mt-4 block text-sm font-medium">
            Key
          </label>
          <Input
            id="cle-premier-fournisseur"
            type="password"
            value={cle}
            autoComplete="new-password"
            spellCheck={false}
            aria-label="Provider key"
            onChange={(e) => surCle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && assezLongue) surSuite();
            }}
            className="mt-1.5 h-9 font-mono text-[12.5px]"
          />
          {!assezLongue && cle !== "" && (
            <p className="mt-1.5 text-[12.5px] text-muted-foreground">At least 8 characters.</p>
          )}
          {refus && <p className="mt-1.5 text-[12.5px] text-destructive">{refus}</p>}
          <div className="mt-4 flex items-center justify-between gap-3">
            <Button variant="ghost" size="sm" onClick={surRetour}>
              ‹ Change provider
            </Button>
            <Button variant="primary" size="sm" disabled={!assezLongue || enCours} onClick={surSuite}>
              {enCours ? "Test…" : "Test"}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

/** Pas 3 : le verdict du test, puis « Terminer » qui referme le parcours. */
function TestParcours({
  entree,
  verdict,
  surTerminer,
}: {
  entree: ProviderCatalogEntry;
  verdict: { mots: string; exception?: Exception };
  surTerminer: () => void;
}) {
  return (
    <div className="mt-4 max-w-[560px]">
      <p className="text-sm">{enAnglais(entree.label)}</p>
      <p className={`mt-2 text-[12.5px] ${verdict.exception ? COULEUR_EXCEPTION[verdict.exception] : "text-muted-foreground"}`}>
        {entree.keyless ? "No key needed — ready." : `Key tested — ${verdict.mots}.`}
      </p>
      <div className="mt-4 flex justify-end">
        <Button variant="primary" size="sm" onClick={surTerminer}>
          Finish
        </Button>
      </div>
    </div>
  );
}

/** Ce que dit le pas 3 : le verdict du test de la clé — ou la cause de son
 *  absence (service muet, refus), dans la couleur de l'exception. */
async function verdictDuTest(
  api: ProvidersApi,
  providerId: string,
  cle: string
): Promise<{ mots: string; exception?: Exception }> {
  const res = await api.addKey(providerId, "Key", cle);
  if (res === null) {
    return { mots: "saved — the service didn't respond, test it on its screen", exception: "action" };
  }
  if (res.error) return { mots: res.error, exception: "erreur" };
  const test = res.key ? await api.testKey(res.key.id) : null;
  if (test === null || test.error) {
    return {
      mots: test?.error ?? "saved — the service didn't respond to the test, test it on its screen",
      exception: "action",
    };
  }
  const acceptee = test.key?.status === "ok";
  return {
    mots: test.key ? motsDeLaCle(test.key) : (test.detail ?? "key accepted"),
    exception: acceptee ? undefined : "erreur",
  };
}

type DepsParcours = {
  api: ProvidersApi;
  entree: ProviderCatalogEntry;
  cle: string;
  setEnCours: Dispatch<SetStateAction<boolean>>;
  setRefus: Dispatch<SetStateAction<string | null>>;
  setVerdict: Dispatch<SetStateAction<{ mots: string; exception?: Exception } | null>>;
  setPas: Dispatch<SetStateAction<number>>;
  setCle: Dispatch<SetStateAction<string>>;
};

/** Le geste du pas 2 : le fournisseur entre dans la liste, sa clé lui est
 *  confiée, et le test du service dit son verdict. Un refus de l'ajout reste
 *  sur le pas, en rouge ; la clé quitte son champ dès qu'elle est envoyée. */
async function passerAuTest(deps: DepsParcours) {
  const { api, entree, cle, setEnCours, setRefus, setVerdict, setPas, setCle } = deps;
  setEnCours(true);
  setRefus(null);
  const ajoute = await api.addProvider(entree.name, "llm");
  if (ajoute === null) {
    setEnCours(false);
    return setRefus(SILENT_SERVICE);
  }
  if (ajoute.error || !ajoute.provider) {
    setEnCours(false);
    return setRefus(ajoute.error ?? "Add failed");
  }
  let vu: { mots: string; exception?: Exception } = { mots: "ready" };
  if (!entree.keyless) {
    vu = await verdictDuTest(api, ajoute.provider.id, cle);
    setCle("");
  }
  setVerdict(vu);
  setEnCours(false);
  setPas(3);
}

/** Le parcours guidé de Providers — premier démarrage (DESIGN-SECTIONS-v2,
 *  matrice des états) : trois pas, choisir un fournisseur, coller sa clé, voir
 *  le test. À « Tester », le fournisseur entre dans la liste, sa clé lui est
 *  confiée, et le test du service dit son verdict ; « Terminer » rend la
 *  grille. La clé saisie ne quitte pas son champ. */
export function ParcoursProviders({
  api,
  dire,
  terminer,
}: {
  api: ProvidersApi;
  dire: (message: string) => void;
  /** Referme le parcours : la grille revient. */
  terminer: () => void;
}) {
  const [pas, setPas] = useState(1);
  const [nom, setNom] = useState<string | null>(null);
  const [cle, setCle] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [refus, setRefus] = useState<string | null>(null);
  const [verdict, setVerdict] = useState<{ mots: string; exception?: Exception } | null>(null);
  const catalogue = api.catalog.filter((c) => c.kind === "llm");
  const entree = catalogue.find((c) => c.name === nom);

  return (
    <div className="max-w-[760px]">
      <PasParcours pas={pas} sansCle={entree?.keyless === true} />
      {pas === 1 && (
        <ChoixParcours
          catalogue={catalogue}
          surChoix={(valeur) => {
            setNom(valeur);
            setCle("");
            setRefus(null);
            setPas(2);
          }}
        />
      )}
      {pas === 2 && entree && (
        <CleParcours
          entree={entree}
          cle={cle}
          enCours={enCours}
          refus={refus}
          surCle={setCle}
          surRetour={() => setPas(1)}
          surSuite={() => {
            if (!entree.keyless) {
              void passerAuTest({ api, entree, cle, setEnCours, setRefus, setVerdict, setPas, setCle });
              return;
            }
            setPas(3);
          }}
        />
      )}
      {pas === 3 && entree && (
        <TestParcours
          entree={entree}
          verdict={verdict ?? { mots: "ready" }}
          surTerminer={() => {
            terminer();
            dire(
              entree.keyless
                ? `${enAnglais(entree.label)} added — no key needed.`
                : `${enAnglais(entree.label)} added.`
            );
          }}
        />
      )}
    </div>
  );
}
