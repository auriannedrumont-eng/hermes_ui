"use client";

// La fiche d'un objet de Providers (DESIGN-EPURE §22, panneau réel lot 2 :
// §32) : un écran de 760 px où tout se fait SUR PLACE, branché sur le service
// — les gestes ne se montrent que quand ils ont à faire. Un fournisseur de
// modèles : ses clés (« Tester »), son adresse, l'ordre de ses clés, ses
// modèles, son retrait. Une clé du moteur se remplace, elle ne se retire pas.
// Un service : ses clés (« Vérifier »), son retrait. Le retrait d'une clé se
// demande sur sa ligne, jamais dans une boîte. Le secret saisi ne vit que
// dans son champ : seules les vues masquées du service s'affichent.

import { useState, type Dispatch, type SetStateAction } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { KeyStatus, ProviderStrategy, ProviderView } from "@/lib/chat-types";
import type { ProvidersApi } from "@/hooks/use-providers";
import type { WebchatApi } from "@/hooks/use-webchat";
import {
  Confirmation,
  CORPS_LIGNE,
  FILET_LIGNE,
  Refus,
  Section,
} from "@/components/settings/grille-commun";
import { FicheChat, FicheNavigateur } from "@/components/settings/providers-chats-web";
import { FicheCompte } from "@/components/settings/providers-comptes";
import { UploadProviders } from "@/components/settings/providers-upload";
import {
  ID_NAVIGATEUR,
  ID_UPLOAD,
  PREFIXE_COMPTE,
  SILENT_SERVICE,
  adresseValide,
  idChat,
  idFiche,
  motsDeLaCle,
  objetsComptes,
  pluriel,
  type Affichage,
} from "@/components/settings/providers-objets";
import type { ComptesApi } from "@/hooks/use-comptes";
import type { NavigationPage } from "@/components/settings/page-entiere";

/** L'ordre d'utilisation des clés d'un fournisseur (ProviderStrategy). */
const STRATEGIES: { cle: ProviderStrategy; nom: string }[] = [
  { cle: "fill_first", nom: "Première disponible" },
  { cle: "round_robin", nom: "Tournante" },
  { cle: "least_used", nom: "La moins utilisée" },
];

/** L'état d'une clé : acceptée en gris, à tester en couleur d'action, refusée
 *  ou épuisée en couleur d'erreur. */
const COULEUR_CLE: Record<KeyStatus, string> = {
  ok: "text-muted-foreground",
  untested: "text-hermes-strong",
  error: "text-destructive",
  exhausted: "text-destructive",
};

const ADRESSE_REFUS = "https requis (http sur cette machine seulement).";

type OutilsFiche = { api: ProvidersApi; dire: (message: string) => void };

/** Le geste d'une clé : « Tester » ou « Vérifier » — inactif quand le moteur
 *  ne répond pas (la clé reste lisible, son test attend le moteur). */
function BoutonTest({
  verbe,
  enCours,
  desactive,
  surTest,
}: {
  verbe: string;
  enCours: boolean;
  desactive?: boolean;
  surTest: () => void;
}) {
  return (
    <Button variant="outline" size="sm" disabled={enCours || desactive === true} onClick={surTest}>
      {enCours ? (verbe === "Tester" ? "Test…" : "Vérification…") : verbe}
    </Button>
  );
}

/** Une clé : sa vue masquée, son étiquette, son état en mots — puis « Tester »
 *  ou « Vérifier », et son retrait (sauf une clé du moteur : elle ne se
 *  retire pas). */
function LigneCle({
  cle,
  enCours,
  verbe,
  desactive,
  surTest,
  surRetrait,
}: {
  cle: ProviderView["keys"][number];
  enCours: boolean;
  /** « Tester » pour un fournisseur, « Vérifier » pour un service ; rien pour une clé du moteur. */
  verbe: string | null;
  /** Le moteur ne répond pas : le test attend. */
  desactive?: boolean;
  surTest: () => void;
  surRetrait?: () => void;
}) {
  return (
    <li className={`${CORPS_LIGNE} ${FILET_LIGNE} flex-wrap gap-y-1`}>
      <code className="w-[150px] flex-none truncate font-mono text-[12.5px] text-muted-foreground max-sm:w-[120px]">
        {cle.masked}
      </code>
      <span className="w-[150px] flex-none truncate max-sm:w-auto max-sm:flex-1">{cle.label}</span>
      {/* Étroit (téléphone) : l'état passe à la ligne avec ses gestes, rien n'est coupé. */}
      <span className={`min-w-[140px] flex-1 truncate text-[12.5px] ${COULEUR_CLE[cle.status]}`}>
        {motsDeLaCle(cle)}
      </span>
      {verbe && <BoutonTest verbe={verbe} enCours={enCours} desactive={desactive} surTest={surTest} />}
      {surRetrait && (
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Retirer la clé « ${cle.label} »`}
          onClick={surRetrait}
        >
          <X />
        </Button>
      )}
    </li>
  );
}

/** La ligne d'ajout, toujours visible : le geste ne paraît qu'avec une clé
 *  saisie, et reste sans effet en dessous de huit caractères (le refus du
 *  service). La clé saisie ne vit que dans ce champ : il ne garde que la vue
 *  masquée — il s'efface au geste. */
function LigneAjoutCle({
  libelle,
  remplace = false,
  enCours,
  refus,
  surAjout,
}: {
  libelle: string;
  /** Une clé du moteur : la ligne demande la nouvelle clé, son étiquette ne change pas. */
  remplace?: boolean;
  enCours: boolean;
  /** Le refus du service en mots, quand il y en a un. */
  refus: string | null;
  surAjout: (etiquette: string, secret: string) => void;
}) {
  const [etiquette, setEtiquette] = useState("");
  const [secret, setSecret] = useState("");
  const valide = secret.trim().length >= 8;

  function ajouter() {
    if (!valide || enCours) return;
    surAjout(etiquette.trim() || "Clé", secret.trim());
    setEtiquette("");
    setSecret("");
  }

  return (
    <>
      <li className={`${CORPS_LIGNE} ${FILET_LIGNE} flex-wrap gap-y-1`}>
        {remplace ? (
          <span className="w-[150px] flex-none text-[12.5px] text-muted-foreground max-sm:w-[120px]">Nouvelle clé</span>
        ) : (
          <Input
            aria-label="Étiquette de la clé"
            placeholder="Étiquette (ex. Perso)"
            value={etiquette}
            onChange={(e) => setEtiquette(e.target.value)}
            className="h-8 w-[150px] flex-none max-sm:w-[120px]"
          />
        )}
        <Input
          type="password"
          autoComplete="new-password"
          spellCheck={false}
          aria-label="Valeur de la clé"
          placeholder="Clé (sk-…)"
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") ajouter();
          }}
          className="h-8 min-w-0 flex-1 font-mono text-[12.5px]"
        />
        {secret.trim() !== "" && (
          <Button variant="primary" size="sm" disabled={!valide || enCours} onClick={ajouter}>
            {enCours ? "Ajout…" : libelle}
          </Button>
        )}
      </li>
      {secret.trim() !== "" && !valide && (
        <li className="-mx-2 px-2 text-[12.5px] text-muted-foreground">8 caractères au moins.</li>
      )}
      {refus && <Refus texte={refus} />}
    </>
  );
}

/** Le porte-clés d'un objet, sur place : une ligne par clé, le test exécuté
 *  par le service, le retrait demandé sur sa ligne, et la ligne d'ajout. Les
 *  gestes sont des feuilles (l'état React passe en deps explicites). */
type CleVue = ProviderView["keys"][number];

async function testerUneCle(
  cle: CleVue,
  deps: {
    api: ProvidersApi;
    provider: ProviderView;
    dire: (message: string) => void;
    setEnCours: Dispatch<SetStateAction<string | null>>;
  }
) {
  const { api, provider, dire, setEnCours } = deps;
  setEnCours(cle.id);
  const res = await api.testKey(cle.id);
  setEnCours(null);
  if (res === null) return dire(SILENT_SERVICE);
  if (res.error) return dire(`Test impossible — ${res.error}`);
  // z.ai : le test a basculé le fournisseur sur le portefeuille qui accepte
  // la clé (clé Coding Plan ajoutée côté API standard, p. ex.).
  if (res.provider?.baseUrl && res.provider.baseUrl !== (provider.baseUrl ?? "")) {
    dire(`Adresse basculée — ${provider.name} répond sur l'autre portefeuille : ${res.provider.baseUrl}.`);
    return;
  }
  const verdict = res.key
    ? motsDeLaCle(res.key)
    : (res.detail ?? (res.ok ? "clé acceptée" : "clé refusée"));
  dire(`Clé « ${cle.label} » : ${verdict}.`);
}

type ReponseAjout = Exclude<Awaited<ReturnType<ProvidersApi["addKey"]>>, null>;

/** Ce que dit l'ajout d'une clé : le moteur est seul à pouvoir servir un
 *  modèle — le compte-rendu dit ce qu'il a réellement reçu, jamais « c'est
 *  fait » à tort. */
function motDeLAjout(res: ReponseAjout, etiquette: string, verbe: string | null, remplace: boolean): string {
  if (remplace) return "Clé remplacée dans le moteur.";
  const moteur = res.engine;
  if (moteur?.ok && moteur.models > 0) {
    return `Clé ajoutée — ${pluriel(moteur.models, "modèle")} disponible${moteur.models > 1 ? "s" : ""} chez Hermes.`;
  }
  if (moteur && !moteur.ok) {
    return `Clé enregistrée, pas encore utilisable par Hermes — ${moteur.error ?? "le moteur ne l'a pas acceptée"}.`;
  }
  return `Clé « ${res.key?.label ?? etiquette} » ajoutée — pensez à la ${verbe === "Vérifier" ? "vérifier" : "tester"}.`;
}

async function ajouterUneCle(
  etiquette: string,
  secret: string,
  deps: {
    api: ProvidersApi;
    provider: ProviderView;
    verbe: string | null;
    remplace: boolean;
    dire: (message: string) => void;
    setAjoutEnCours: Dispatch<SetStateAction<boolean>>;
    setRefus: Dispatch<SetStateAction<string | null>>;
  }
) {
  const { api, provider, verbe, remplace, dire, setAjoutEnCours, setRefus } = deps;
  setAjoutEnCours(true);
  setRefus(null);
  const res = await api.addKey(provider.id, etiquette, secret);
  setAjoutEnCours(false);
  if (res === null) return dire(SILENT_SERVICE);
  if (res.error) return setRefus(res.error);
  dire(motDeLAjout(res, etiquette, verbe, remplace));
}

async function retirerUneCle(
  cle: CleVue,
  deps: {
    api: ProvidersApi;
    dire: (message: string) => void;
    setEnCours: Dispatch<SetStateAction<string | null>>;
  }
) {
  const { api, dire, setEnCours } = deps;
  setEnCours(cle.id);
  const res = await api.removeKey(cle.id);
  setEnCours(null);
  if (res === null) return dire(SILENT_SERVICE);
  if (res.error) return dire(`Suppression impossible — ${res.error}`);
  dire(`Clé « ${cle.label} » supprimée.`);
}

function BlocCles({
  provider,
  verbe,
  remplace = false,
  engineOn,
  ...outils
}: {
  provider: ProviderView;
  verbe: string | null;
  /** Une clé du moteur : le geste la remplace, il ne l'ajoute pas. */
  remplace?: boolean;
  engineOn: boolean;
} & OutilsFiche) {
  const { api, dire } = outils;
  const [enCours, setEnCours] = useState<string | null>(null);
  const [ajoutEnCours, setAjoutEnCours] = useState(false);
  const [aRetirer, setARetirer] = useState<CleVue | null>(null);
  const [refus, setRefus] = useState<string | null>(null);
  const gestes = { api, provider, dire, setEnCours };

  return (
    <ul>
      {provider.keys.map((cle) =>
        aRetirer?.id === cle.id ? (
          <li key={cle.id} className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
            <Confirmation
              message={`Supprimer la clé « ${cle.label} » ? C'est irréversible.`}
              libelle="Supprimer"
              surAnnulation={() => setARetirer(null)}
              surConfirmation={() => {
                setARetirer(null);
                void retirerUneCle(cle, gestes);
              }}
            />
          </li>
        ) : (
          <LigneCle
            key={cle.id}
            cle={cle}
            enCours={enCours === cle.id}
            verbe={verbe}
            desactive={!engineOn}
            surTest={() => void testerUneCle(cle, gestes)}
            surRetrait={verbe ? () => setARetirer(cle) : undefined}
          />
        )
      )}
      <LigneAjoutCle
        libelle={remplace ? "Remplacer" : "Ajouter"}
        remplace={remplace}
        enCours={ajoutEnCours}
        refus={refus}
        surAjout={(etiquette, secret) =>
          void ajouterUneCle(etiquette, secret, {
            api,
            provider,
            verbe,
            remplace,
            dire,
            setAjoutEnCours,
            setRefus,
          })
        }
      />
    </ul>
  );
}

/** L'adresse, sur place : le champ montre l'adresse en cours ; « Enregistrer »
 *  et « Annuler » paraissent avec une modification, le retour à l'adresse du
 *  catalogue avec une adresse enregistrée. Les gestes sont des feuilles. */
type DepsAdresse = {
  api: ProvidersApi;
  provider: ProviderView;
  /** L'adresse du catalogue, vide s'il n'en a pas. */
  defaut: string;
  dire: (message: string) => void;
  setBrouillon: Dispatch<SetStateAction<string | null>>;
  setEnregistrement: Dispatch<SetStateAction<boolean>>;
};

/** L'adresse enregistrée : vide ou celle du catalogue = retour au canon. */
async function enregistrerAdresse(valeur: string, deps: DepsAdresse) {
  const { api, provider, defaut, dire, setBrouillon, setEnregistrement } = deps;
  const v = valeur.trim();
  setEnregistrement(true);
  const res = await api.setProviderBase(provider.id, v === defaut ? "" : v);
  setEnregistrement(false);
  if (res === null) return dire(SILENT_SERVICE);
  if (res.error) return dire(`Adresse refusée — ${res.error}`);
  setBrouillon(null);
  dire(`Adresse enregistrée — ${(res.provider?.baseUrl ?? defaut) || "celle du catalogue"}.`);
}

/** Le retour à l'adresse du catalogue. */
async function reprendreAdresseParDefaut(deps: DepsAdresse) {
  const { api, provider, defaut, dire, setEnregistrement } = deps;
  setEnregistrement(true);
  const res = await api.setProviderBase(provider.id, "");
  setEnregistrement(false);
  if (res === null) return dire(SILENT_SERVICE);
  if (res.error) return dire(`Réinitialisation impossible — ${res.error}`);
  dire(`Adresse par défaut rétablie — ${res.provider?.baseUrl ?? defaut}.`);
}

function AdresseFournisseur({
  provider,
  defaut,
  dire,
  api,
}: {
  provider: ProviderView;
  /** L'adresse du catalogue, vide s'il n'en a pas. */
  defaut: string;
} & OutilsFiche) {
  const enCours = provider.baseUrl ?? defaut;
  const [brouillon, setBrouillon] = useState<string | null>(null);
  const [enregistrement, setEnregistrement] = useState(false);
  const valeur = brouillon ?? enCours;
  const modifie = brouillon !== null && brouillon !== enCours;
  const refusee = valeur.trim() !== "" && !adresseValide(valeur.trim());
  const deps = { api, provider, defaut, dire, setBrouillon, setEnregistrement };

  return (
    <Section libelle="Adresse">
      <div className="flex min-h-9 flex-wrap items-center gap-2.5">
        <Input
          value={valeur}
          spellCheck={false}
          aria-label="Adresse"
          placeholder={defaut || "https://…"}
          onChange={(e) => setBrouillon(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && modifie && !refusee) void enregistrerAdresse(valeur, deps);
          }}
          className="h-9 w-[400px] max-w-full font-mono text-[12.5px]"
        />
        {modifie ? (
          <>
            <Button variant="outline" size="sm" onClick={() => setBrouillon(null)}>
              Annuler
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={refusee || enregistrement}
              onClick={() => void enregistrerAdresse(valeur, deps)}
            >
              Enregistrer
            </Button>
          </>
        ) : (
          provider.baseUrl && (
            <Button
              variant="outline"
              size="sm"
              disabled={enregistrement}
              onClick={() => void reprendreAdresseParDefaut(deps)}
            >
              Revenir à l'adresse par défaut
            </Button>
          )
        )}
      </div>
      {refusee && <p className="mt-1.5 text-[12.5px] text-muted-foreground">{ADRESSE_REFUS}</p>}
    </Section>
  );
}

/** Ce que le moteur sert vraiment avec ce fournisseur — zéro modèle se dit, avec sa cause. */
function Modeles({ provider }: { provider: ProviderView }) {
  const n = provider.modelCount ?? 0;
  if (n > 0) {
    return (
      <Section libelle="Modèles">
        <p className="text-sm">
          {pluriel(n, "modèle")} proposé{n > 1 ? "s" : ""} par Hermes
        </p>
      </Section>
    );
  }
  const refusee = provider.keys.some((cle) => cle.status === "error" || cle.status === "exhausted");
  const mots = provider.keyless
    ? "Aucun modèle pour l'instant."
    : provider.origin === "engine"
      ? "Aucun modèle — clé du moteur non reconnue."
      : refusee
        ? "Aucun modèle — clé refusée."
        : "Aucun modèle pour l'instant — ajoutez une clé, puis testez-la.";
  return (
    <Section libelle="Modèles">
      <p className={`text-[12.5px] leading-relaxed ${refusee ? "text-destructive" : "text-muted-foreground"}`}>
        {mots}
      </p>
    </Section>
  );
}

/** Retirer un objet de la liste : demandé sur place, jamais une boîte. */
function Retrait({
  nom,
  suite,
  surConfirmation,
}: {
  nom: string;
  /** Ce qui part avec lui : « et ses 3 clés ». */
  suite: string;
  surConfirmation: () => void;
}) {
  const [demande, setDemande] = useState(false);
  return (
    <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-border pt-5">
      {demande ? (
        <Confirmation
          message={`Retirer ${nom}${suite} ? C'est irréversible.`}
          libelle="Retirer"
          surAnnulation={() => setDemande(false)}
          surConfirmation={surConfirmation}
        />
      ) : (
        <Button variant="outline" onClick={() => setDemande(true)}>
          Retirer {nom}…
        </Button>
      )}
    </div>
  );
}

/** L'objet quitte la liste, la fiche se referme sur la grille — et la note
 *  vient après, sinon le retour l'efface. */
async function retirerFournisseur(provider: ProviderView, outils: OutilsFiche & NavigationPage) {
  const res = await outils.api.removeProvider(provider.id);
  if (res === null) return outils.dire(SILENT_SERVICE);
  if (res.error) return outils.dire(`Retrait impossible — ${res.error}`);
  const n = provider.keys.length;
  outils.retour();
  outils.dire(
    `${provider.name} retiré${n > 0 ? ` — ses ${pluriel(n, "clé")} ont été supprimées avec lui.` : "."}`
  );
}

async function appliquerStrategie(
  provider: ProviderView,
  strategie: ProviderStrategy,
  outils: OutilsFiche
) {
  const res = await outils.api.setStrategy(provider.id, strategie);
  if (res === null) return outils.dire(SILENT_SERVICE);
  if (res.error) outils.dire(`Réglage impossible — ${res.error}`);
}

/** « Clé » ou « Clés », selon le porte-clés. */
const libelleCles = (n: number) => (n > 1 ? "Clés" : "Clé");

/** La fiche d'un fournisseur de modèles : ses clés, son adresse, l'ordre de
 *  ses clés, ses modèles — et son retrait. Une clé du moteur se remplace,
 *  elle ne se retire pas ; son adresse vit là-bas. */
function FicheFournisseur({
  provider,
  defaut,
  engineOn,
  ...outils
}: {
  provider: ProviderView;
  defaut: string;
  engineOn: boolean;
} & OutilsFiche &
  NavigationPage) {
  const moteur = provider.origin === "engine";
  const cles = provider.keys;
  return (
    <div>
      {!provider.keyless && (
        <Section libelle={libelleCles(cles.length)}>
          <BlocCles
            provider={provider}
            verbe={moteur ? null : "Tester"}
            remplace={moteur}
            engineOn={engineOn}
            {...outils}
          />
        </Section>
      )}
      {moteur ? null : <AdresseFournisseur provider={provider} defaut={defaut} {...outils} />}
      {!moteur && !provider.keyless && cles.length > 1 && (
        <Section libelle="Ordre d'utilisation des clés">
          <ToggleGroup
            type="single"
            size="sm"
            value={provider.strategy}
            onValueChange={(valeur) => {
              if (valeur) void appliquerStrategie(provider, valeur as ProviderStrategy, outils);
            }}
            aria-label="Ordre d'utilisation des clés"
            className="w-auto max-w-full flex-wrap"
          >
            {STRATEGIES.map((strategie) => (
              <ToggleGroupItem key={strategie.cle} value={strategie.cle}>
                {strategie.nom}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </Section>
      )}
      <Modeles provider={provider} />
      {moteur ? (
        <p className="mt-6 border-t border-border pt-5 text-[12.5px] leading-relaxed text-muted-foreground">
          Cette clé vit dans le moteur : elle se remplace ici, elle ne se retire pas.
        </p>
      ) : (
        <Retrait
          nom={provider.name}
          suite={cles.length > 0 ? ` et ses ${pluriel(cles.length, "clé")}` : ""}
          surConfirmation={() => void retirerFournisseur(provider, outils)}
        />
      )}
    </div>
  );
}

/** La fiche d'un service : sa clé — « Vérifier » —, son adresse quand il en a
 *  une, et son retrait. */
function FicheService({
  provider,
  defaut,
  engineOn,
  ...outils
}: {
  provider: ProviderView;
  defaut: string;
  engineOn: boolean;
} & OutilsFiche &
  NavigationPage) {
  const cles = provider.keys;
  return (
    <div>
      <Section libelle={libelleCles(cles.length)}>
        <BlocCles provider={provider} verbe="Vérifier" engineOn={engineOn} {...outils} />
      </Section>
      {defaut || provider.baseUrl ? <AdresseFournisseur provider={provider} defaut={defaut} {...outils} /> : null}
      <Retrait
        nom={provider.name}
        suite={cles.length > 0 ? ` et ses ${pluriel(cles.length, "clé")}` : ""}
        surConfirmation={() => void retirerFournisseur(provider, outils)}
      />
    </div>
  );
}

/** L'écran ouvert dans la page : « Upload », un chat du web, le navigateur
 *  de pilotage, ou la fiche d'un fournisseur ou d'un service — depuis son
 *  identifiant de porte. Rien pour un objet que la grille ne connaît plus. */
export function EcranProviders({
  id,
  engineOn,
  afficher,
  webchat,
  comptes,
  ...outils
}: {
  id: string;
  engineOn: boolean;
  /** La pastille de la grille : « Upload » s'ouvre sur la même maison. */
  afficher: Affichage;
  webchat: WebchatApi;
  /** La source des comptes : la fiche d'un connecteur s'y lit et s'y joue. */
  comptes: ComptesApi;
} & OutilsFiche &
  NavigationPage) {
  if (id === ID_UPLOAD) return <UploadProviders afficher={afficher} {...outils} />;
  if (id === ID_NAVIGATEUR) return <FicheNavigateur webchat={webchat} dire={outils.dire} />;
  if (id.startsWith(PREFIXE_COMPTE)) {
    const slug = id.slice(PREFIXE_COMPTE.length);
    const connecteur = comptes.catalogue?.find((c) => c.slug === slug);
    if (!connecteur) return null;
    const objet = objetsComptes([connecteur], comptes.connecteurs, comptes.comptes)[0];
    if (!objet || objet.sorte !== "compte") return null;
    return <FicheCompte objet={objet} api={comptes} dire={outils.dire} />;
  }
  const site = webchat.sites.find((s) => idChat(s.id) === id);
  if (site) return <FicheChat site={site} webchat={webchat} dire={outils.dire} />;
  const provider = outils.api.providers.find((p) => idFiche(p.id) === id);
  if (!provider) return null;
  const entree = outils.api.catalog.find((c) => c.name === provider.name);
  const defaut = entree?.defaultBaseUrl ?? "";
  return (
    <div className="max-w-[760px]">
      {entree?.tagline ? (
        <p className="text-sm leading-relaxed text-muted-foreground">{entree.tagline}</p>
      ) : provider.keyless ? (
        <p className="text-sm leading-relaxed text-muted-foreground">
          Sur votre machine — aucune clé nécessaire.
        </p>
      ) : null}
      {provider.kind === "llm" ? (
        <FicheFournisseur provider={provider} defaut={defaut} engineOn={engineOn} {...outils} />
      ) : (
        <FicheService provider={provider} defaut={defaut} engineOn={engineOn} {...outils} />
      )}
    </div>
  );
}
