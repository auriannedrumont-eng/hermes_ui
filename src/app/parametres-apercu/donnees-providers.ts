// Données de l'entrée « Providers » de l'aperçu : les clés, les fournisseurs, les
// services et les chats du web — une seule maison (design/parametres-v7/DESIGN-EPURE.md
// §22). Les formes suivent le vrai panneau (mini-services/hermes-chat/shared/
// chat-protocol.ts : ProviderView, ProviderKeyView, KeyStatus, ProviderStrategy) pour
// que le branchement remplace la source sans refaire l'écran. Aucune donnée réelle :
// les clés sont fictives et déjà masquées, comme le service les rend (providers.ts,
// maskSecret) ; l'état d'une clé reprend les mots de son test (statusLabel).
// Seule exception, « Comptes » : le catalogue des 61 services est réel
// (donnees-comptes.ts) ; ses comptes connectés sont fictifs.
import type { EtatLecture, Exception } from "./donnees-types";
import type { EtatEcran } from "./donnees-ajouts";
import { CATALOGUE_COMPTES, COMPTES_EXEMPLES, MOTS_ETAT, type Compte } from "./donnees-comptes";

/** L'ordre d'utilisation des clés d'un fournisseur (ProviderStrategy). */
export type Strategie = "fill_first" | "round_robin" | "least_used";

export const STRATEGIES: { cle: Strategie; nom: string }[] = [
  { cle: "fill_first", nom: "First available" },
  { cle: "round_robin", nom: "Round robin" },
  { cle: "least_used", nom: "Least used" },
];

/** L'état d'une clé côté service (KeyStatus). */
export type EtatCle = "ok" | "erreur" | "epuisee" | "a-tester";

export type CleFournisseur = {
  id: string;
  /** La vue masquée du service — jamais le secret. */
  masquee: string;
  etiquette: string;
  etat: EtatCle;
  /** L'état en mots, tel que le test le rend. */
  mots: string;
  /** Le même état en deux mots, pour la tuile. */
  bref: string;
};

/** Les maisons de la grille : les pastilles « Afficher », dans leur ordre. */
export const FAMILLES = [
  { cle: "fournisseur", nom: "Providers" },
  { cle: "service", nom: "Services" },
  { cle: "chat", nom: "Web chats" },
  { cle: "local", nom: "Local models" },
  { cle: "compte", nom: "Accounts" },
] as const;
export type Famille = (typeof FAMILLES)[number]["cle"];

type Commun = { id: string; nom: string; resume: string };

/** Un fournisseur de modèles — ou, sans clé, un serveur local de la famille « local ». */
export type FournisseurDonnees = Commun & {
  sorte: "fournisseur";
  famille: "fournisseur" | "local";
  cles: CleFournisseur[];
  strategie: Strategie;
  adresseDefaut: string;
  /** Ce que dit le test d'une clé acceptée. */
  testOk: string;
  /** Modèles que le moteur sert avec une clé acceptée. */
  modeles: string[];
  /** Combien le moteur en sert, quand la source ne donne que le compte (ProviderView.modelCount). */
  nombreModeles?: number;
  /** Clé déjà confiée au moteur (son fichier de secrets) : elle se remplace, elle ne
   *  se retire pas ; son adresse vit là-bas. */
  moteur?: boolean;
  /** Serveur local sans clé (Ollama, LM Studio). */
  sansCle?: boolean;
};

export type ServiceDonnees = Commun & {
  sorte: "service";
  famille: "service";
  cles: CleFournisseur[];
  testOk: string;
};

export type ChatDonnees = Commun & {
  sorte: "chat";
  famille: "chat";
  /** Le navigateur de pilotage, partagé par tous les chats du web. */
  navigateur?: boolean;
  pret?: boolean;
};

/** Un objet qui n'est qu'une maison : « Modèles sur cette machine ». */
export type HubDonnees = Commun & { sorte: "hub"; famille: "local" };

/** Un service du catalogue « Comptes » : ce que le moteur sait brancher par un
 *  compte (le catalogue réel, `donnees-comptes.ts`). */
export type ConnecteurDonnees = Commun & {
  sorte: "connecteur";
  famille: "compte";
  slug: string;
  categorie: string;
};

export type ObjetDonnees = FournisseurDonnees | ServiceDonnees | ChatDonnees | HubDonnees | ConnecteurDonnees;

const MODELES_OPENROUTER = [
  "hermes-4-70b",
  "hermes-4-405b",
  "glm-5.4",
  "glm-4.7",
  "claude-sonnet-5",
  "gpt-5.4",
  "gpt-5.4-mini",
  "gemini-3.8-flash",
  "deepseek-v4.1",
  "qwen-3.8",
  "kimi-k3",
  "mistral-large-4",
];
const MODELES_ZAI = ["glm-5.4", "glm-5.3-flash", "glm-4.7", "glm-4.6"];
const MODELES_NVIDIA = [
  "nemotron-4-340b",
  "nemotron-4-150b",
  "llama-5-maverick",
  "llama-5-scout",
  "qwen-3.8",
  "mistral-large-4",
];
const MODELES_NOUS = ["hermes-4-70b", "hermes-4-405b", "hermes-4"];

export const ID_NAVIGATEUR = "providers:navigateur";
export const ID_LOCAUX = "providers:locaux";

/** Ce que la grille montre : quatre fournisseurs, deux services, trois chats du web,
 *  les modèles de la machine — et, à part, les 61 services du catalogue « Comptes ».
 *  Chaque état réel y est une fois. */
export const OBJETS: ObjetDonnees[] = [
  {
    id: "providers:openrouter",
    nom: "OpenRouter",
    resume: "Model relay: several providers behind a single key.",
    sorte: "fournisseur",
    famille: "fournisseur",
    strategie: "fill_first",
    adresseDefaut: "https://openrouter.ai/api/v1",
    testOk: "12 models — account active",
    modeles: MODELES_OPENROUTER,
    cles: [
      { id: "openrouter-perso", masquee: "sk-••••••••7f2a", etiquette: "Personal", etat: "ok", mots: "12 models — account active", bref: "Accepted" },
      { id: "openrouter-boulot", masquee: "sk-••••••••91c4", etiquette: "Work", etat: "ok", mots: "9 models — account active", bref: "Accepted" },
      { id: "openrouter-essai", masquee: "sk-••••••••e0b3", etiquette: "Trial", etat: "epuisee", mots: "valid key — free quota exhausted (subscription required)", bref: "Quota exhausted" },
    ],
  },
  {
    id: "providers:zai",
    nom: "Z.AI",
    resume: "The GLM models — pay-as-you-go or on a Coding Plan.",
    sorte: "fournisseur",
    famille: "fournisseur",
    strategie: "fill_first",
    adresseDefaut: "https://api.z.ai/api/paas/v4",
    testOk: "4 models — Coding Plan",
    modeles: MODELES_ZAI,
    cles: [
      { id: "zai-coding", masquee: "a82••••••••d41e", etiquette: "Coding Plan", etat: "ok", mots: "4 models — Coding Plan", bref: "Accepted" },
    ],
  },
  {
    id: "providers:nvidia",
    nom: "NVIDIA",
    resume: "The Nemotron models, with an NVIDIA developer account.",
    sorte: "fournisseur",
    famille: "fournisseur",
    strategie: "fill_first",
    adresseDefaut: "https://integrate.api.nvidia.com/v1",
    testOk: "6 models — account active",
    modeles: MODELES_NVIDIA,
    cles: [
      { id: "nvidia-perso", masquee: "nva••••••••9b7f", etiquette: "Personal", etat: "erreur", mots: "key rejected", bref: "Key rejected" },
    ],
  },
  {
    id: "providers:nous",
    nom: "Nous Research",
    resume: "The provider behind Hermes — its key is already in the engine.",
    sorte: "fournisseur",
    famille: "fournisseur",
    moteur: true,
    strategie: "fill_first",
    adresseDefaut: "",
    testOk: "",
    modeles: MODELES_NOUS,
    cles: [
      { id: "nous-moteur", masquee: "sk-••••••••4e9d", etiquette: "Provided to the engine", etat: "ok", mots: "present in the engine", bref: "Present" },
    ],
  },
  {
    id: "providers:tavily",
    nom: "Tavily",
    resume: "Web search.",
    sorte: "service",
    famille: "service",
    testOk: "Key active",
    cles: [
      { id: "tavily-perso", masquee: "tvl••••••••4c8a", etiquette: "Personal", etat: "ok", mots: "Key active", bref: "Accepted" },
    ],
  },
  { id: "providers:exa", nom: "Exa", resume: "Semantic web search.", sorte: "service", famille: "service", testOk: "Key active", cles: [] },
  {
    id: ID_NAVIGATEUR,
    nom: "Automation browser",
    resume: "The browser dedicated to web chats.",
    sorte: "chat",
    famille: "chat",
    navigateur: true,
  },
  {
    id: "providers:chat-zai",
    nom: "z.ai",
    resume: "Public AI chat, automated in its real browser.",
    sorte: "chat",
    famille: "chat",
    pret: true,
  },
  {
    id: "providers:chat-aistudio",
    nom: "AI Studio",
    resume: "Google's public AI chat, automated in its real browser.",
    sorte: "chat",
    famille: "chat",
    pret: false,
  },
  {
    id: ID_LOCAUX,
    nom: "Models on this machine",
    resume: "The Hermes local engine — the models it runs on this machine.",
    sorte: "hub",
    famille: "local",
  },
];

/** Ce que sert un serveur local (Ollama, LM Studio) : le service le lit dès l'ajout. */
export const MODELES_SERVEUR_LOCAL = ["qwen3:8b", "gemma3:12b", "llama3.1:8b"];

/** Le catalogue de « Upload » : ce que le vrai sélecteur offre (ProviderCatalogEntry). */
export const CATALOGUE: {
  nom: string;
  accroche: string;
  adresse: string;
  sansCle?: boolean;
  testOk: string;
  modeles: string[];
}[] = [
  {
    nom: "OpenRouter",
    accroche: "Model relay: several providers behind a single key.",
    adresse: "https://openrouter.ai/api/v1",
    testOk: "12 models — account active",
    modeles: MODELES_OPENROUTER,
  },
  {
    nom: "Z.AI",
    accroche: "The GLM models — pay-as-you-go or on a Coding Plan.",
    adresse: "https://api.z.ai/api/paas/v4",
    testOk: "4 models — Coding Plan",
    modeles: MODELES_ZAI,
  },
  {
    nom: "NVIDIA",
    accroche: "The Nemotron models, with an NVIDIA developer account.",
    adresse: "https://integrate.api.nvidia.com/v1",
    testOk: "6 models — account active",
    modeles: MODELES_NVIDIA,
  },
  {
    nom: "Ollama",
    accroche: "On your machine — no key needed.",
    adresse: "http://localhost:11434/v1",
    sansCle: true,
    testOk: "",
    modeles: MODELES_SERVEUR_LOCAL,
  },
];
/** La valeur du sélecteur pour « Autre » : une adresse personnalisée. */
export const AUTRE = "__autre__";
export type EntreeCatalogue = (typeof CATALOGUE)[number];
/** Ce que devient un fournisseur ajouté par son adresse : son nom est l'adresse. */
export const MODELES_ADRESSE = ["glm-5.4", "glm-5.3-flash"];
/** Le verdict du test d'une clé apportée par son adresse. */
export const TEST_ADRESSE = "2 models — account active";

/** Les modèles du catalogue local, ceux que le moteur de Hermes télécharge. */
export const MODELES_LOCAUX = ["Qwen 3 8B", "Gemma 3 12B", "Llama 3.1 8B"];

// ── L'état de la page : ce que chaque geste retient ─────────────────────────────

/** L'état partagé de la page : ce qu'un écran retient sous sa clé. */
export type EtatPartage = EtatLecture & {
  changer(cle: string, valeur: string | boolean | number | string[]): void;
};

export const K = {
  /** La pastille « Afficher » en cours — « Upload » l'ouvre sur la même maison. */
  afficher: "providers:afficher",
  ajouts: "providers:ajouts",
  objet: (id: string) => `providers:objet:${id}`,
  retire: (id: string) => `providers:retire:${id}`,
  cle: (id: string) => `providers:cle:${id}`,
  cleRetiree: (id: string) => `providers:cle-retiree:${id}`,
  clesAjoutees: (objet: string) => `providers:cles-ajoutees:${objet}`,
  adresse: (objet: string) => `providers:adresse:${objet}`,
  adresseBrouillon: (objet: string) => `providers:adresse-brouillon:${objet}`,
  strategie: (objet: string) => `providers:strategie:${objet}`,
  navigateur: "providers:navigateur",
  /** À part des pilotes : le navigateur s'ouvre d'un geste qui dure, sans relire les pilotes. */
  navigateurOuvert: "providers:navigateur:ouvert",
  navigateurBrouillon: "providers:navigateur:brouillon",
  chat: (objet: string) => `providers:chat:${objet}`,
  moteurLocal: "providers:local:moteur",
  modeleTelecharge: (nom: string) => `providers:local:telecharge:${nom}`,
  modeleUtilise: "providers:local:utilise",
  /** Les comptes connectés du catalogue « Comptes » (liste rangée en JSON) et le pli
   *  de son bloc sous « Tout ». */
  comptes: "providers:comptes",
  comptesDeplies: "providers:comptes:deplies",
};

export const lueVrai = (etat: EtatLecture, cle: string) => etat.lire(cle) === true;

export const lueChaine = (etat: EtatLecture, cle: string, defaut: string) => {
  const valeur = etat.lire(cle);
  return typeof valeur === "string" ? valeur : defaut;
};

export const lueListe = (etat: EtatLecture, cle: string) => {
  const valeur = etat.lire(cle);
  return Array.isArray(valeur) ? (valeur as string[]) : [];
};

/** Un objet rangé en JSON sous sa clé — ou rien. */
export const lueJson = <T>(etat: EtatLecture, cle: string): T | undefined => {
  const valeur = etat.lire(cle);
  return typeof valeur === "string" ? (JSON.parse(valeur) as T) : undefined;
};

export const ecrireJson = (etat: EtatPartage, cle: string, valeur: unknown) =>
  etat.changer(cle, JSON.stringify(valeur));

/** Un identifiant neuf pour un objet ou une clé ajoutée. */
export const idNeuf = () => Date.now().toString(36);

/** Ce que le service rend d'un secret : trois premiers caractères, des points, quatre
 *  derniers. Dans le vrai panneau, c'est lui qui masque. */
export const masquer = (secret: string) =>
  secret.length <= 8 ? `${secret.slice(0, 2)}••••` : `${secret.slice(0, 3)}••••••••${secret.slice(-4)}`;

export const pluriel = (n: number, nom: string) => `${n} ${nom}${n > 1 ? "s" : ""}`;

// ── Ce que chaque écran lit ──────────────────────────────────────────────────────

/** Les clés d'un objet : les siennes (moins les retirées, avec l'état de leur dernier
 *  test), puis celles ajoutées ici. */
export function clesDe(objet: FournisseurDonnees | ServiceDonnees, etat: EtatLecture): CleFournisseur[] {
  const ajoutees = lueListe(etat, K.clesAjoutees(objet.id)).map((id) => lueJson<CleFournisseur>(etat, K.cle(id)));
  return [...objet.cles, ...ajoutees]
    .filter((cle): cle is CleFournisseur => cle !== undefined && !lueVrai(etat, K.cleRetiree(cle.id)))
    .map((cle) => lueJson<CleFournisseur>(etat, K.cle(cle.id)) ?? cle);
}

/** Un objet ajouté par « Upload » : sa fiche et sa tuile se dessinent depuis ses données. */
export function ajouterObjet(etat: EtatPartage, objet: ObjetDonnees) {
  ecrireJson(etat, K.objet(objet.id), objet);
  etat.changer(K.ajouts, [...lueListe(etat, K.ajouts), objet.id]);
}

/** Les pilotes du navigateur de pilotage (fork.webchat.*). */
export type Pilotes = { port: string; plafond: string; veilleur: string; dossier: string; chemin: string };
export const PILOTES_DEFAUT: Pilotes = { port: "9222", plafond: "240", veilleur: "5", dossier: "", chemin: "" };

export const lirePilotes = (etat: EtatLecture): Pilotes => ({
  ...PILOTES_DEFAUT,
  ...lueJson<Pilotes>(etat, K.navigateur),
});

export const navigateurOuvert = (etat: EtatLecture) => lueVrai(etat, K.navigateurOuvert);

export const pret = (objet: ChatDonnees, etat: EtatLecture) =>
  lueChaine(etat, K.chat(objet.id), objet.pret ? "pret" : "a-faire") === "pret";

/** L'état en mots, l'exception, et s'il est connecté — une tuile non connectée
 *  prend une autre teinte (285), comme dans l'application. */
type EtatVu = { mots: string; exception?: Exception; connecte: boolean };
export type ObjetVu = EtatVu & { donnees: ObjetDonnees };

/** Sans clé acceptée : à tester, ou en erreur — une seule clé dit sa cause. */
function etatPorteCles(cles: CleFournisseur[], aTester: string, plusieurs: string): EtatVu {
  if (cles.length === 0) return { mots: "No key", connecte: false };
  if (cles.some((cle) => cle.etat === "a-tester")) return { mots: aTester, exception: "action", connecte: false };
  return cles.length === 1
    ? { mots: cles[0].bref, exception: "erreur", connecte: false }
    : { mots: plusieurs, exception: "erreur", connecte: false };
}

/** Un serveur local n'a pas de clé : ses modèles le disent connecté, ou rien encore. */
function etatServeurLocal(objet: FournisseurDonnees): EtatVu {
  return objet.modeles.length > 0
    ? { mots: pluriel(objet.modeles.length, "model"), connecte: true }
    : { mots: "No models yet", exception: "action", connecte: false };
}

function etatFournisseur(objet: FournisseurDonnees, etat: EtatLecture): EtatVu {
  if (objet.sansCle) return etatServeurLocal(objet);
  const cles = clesDe(objet, etat);
  if (cles.some((cle) => cle.etat === "ok")) {
    return nombreModelesDe(objet) > 0
      ? { mots: `${pluriel(cles.length, "key")} · ${pluriel(nombreModelesDe(objet), "model")}`, connecte: true }
      : { mots: "No models", exception: "action", connecte: false };
  }
  return etatPorteCles(cles, "Untested", "Fix needed");
}

function etatModelesLocaux(etat: EtatLecture): EtatVu {
  if (lueChaine(etat, K.moteurLocal, "absent") !== "installe") return { mots: "Not installed", connecte: false };
  const telecharges = MODELES_LOCAUX.filter((nom) => lueVrai(etat, K.modeleTelecharge(nom)));
  return telecharges.length === 0
    ? { mots: "Engine installed", connecte: false }
    : { mots: `${pluriel(telecharges.length, "model")} on this machine`, connecte: true };
}

/** Combien de modèles un fournisseur sert : le compte de la source, sinon ceux que l'aperçu
 *  nomme. */
export const nombreModelesDe = (objet: FournisseurDonnees) => objet.nombreModeles ?? objet.modeles.length;

/** L'état d'un objet en mots — et sa couleur quand c'est une exception. */
export function etatDe(objet: ObjetDonnees, etat: EtatLecture): EtatVu {
  switch (objet.sorte) {
    case "fournisseur":
      return etatFournisseur(objet, etat);
    case "service": {
      const cles = clesDe(objet, etat);
      if (cles.some((cle) => cle.etat === "ok")) return { mots: "Key active", connecte: true };
      return etatPorteCles(cles, "Check needed", "Fix needed");
    }
    case "chat":
      if (objet.navigateur) {
        return navigateurOuvert(etat)
          ? { mots: `Active · ${lirePilotes(etat).port}`, connecte: true }
          : { mots: "Stopped", connecte: false };
      }
      return pret(objet, etat)
        ? { mots: "Ready", connecte: true }
        : { mots: "Connection needed", exception: "action", connecte: false };
    case "connecteur":
      return etatConnecteur(objet, etat);
    default:
      return etatModelesLocaux(etat);
  }
}

/** L'identifiant d'un service du catalogue « Comptes ». */
export const idCompte = (slug: string) => `compte:${slug}`;

/** La propriété par laquelle un état dit quelle SOURCE de providers il porte (le panneau
 *  réel : la sienne, alimentée par le moteur). Absente, c'est l'état de la démonstration et
 *  ses tables. La loupe et les liens de l'entrée lisent ainsi la vraie liste sans connaître
 *  la source ; la grille et les parcours (explorateur-providers.tsx) en demandent plus. */
export const SOURCE_PROVIDERS: unique symbol = Symbol("source-providers");
export type SourceProvidersLecture = {
  ecran(): EtatEcran;
  /** Les objets rangés par maison, chacun avec son état en mots, puis les services du catalogue. */
  objets(): ObjetVu[];
  /** Les comptes connectés du catalogue « Comptes ». */
  comptes(): Compte[];
  /** Le point du rail de Providers : une clé attend. */
  alarme(): boolean;
};
type EtatPorteur = EtatLecture & { [SOURCE_PROVIDERS]?: SourceProvidersLecture };
export const sourceProvidersDe = (etat: EtatLecture): SourceProvidersLecture | undefined =>
  (etat as EtatPorteur)[SOURCE_PROVIDERS];

/** Les comptes connectés : les trois d'exemple, tels que les gestes de l'aperçu les
 *  ont changés (connexion, reconnexion, retrait). */
export const comptesDe = (etat: EtatLecture): Compte[] =>
  sourceProvidersDe(etat)?.comptes() ?? lueJson<Compte[]>(etat, K.comptes) ?? COMPTES_EXEMPLES;

/** L'état d'un service du catalogue : celui de ses comptes — un actif le connecte ;
 *  sans compte, rien à dire (la teinte atténuée le dit, 285) ; sinon l'état du
 *  premier, en couleur d'exception. */
function etatConnecteur(objet: ConnecteurDonnees, etat: EtatLecture): EtatVu {
  const siens = comptesDe(etat).filter((compte) => compte.slug === objet.slug);
  if (siens.length === 0) return { mots: "", connecte: false };
  const actifs = siens.filter((compte) => compte.etat === "actif");
  if (actifs.length > 0) {
    return { mots: actifs.length > 1 ? pluriel(actifs.length, "account") : "Active", connecte: true };
  }
  return { ...MOTS_ETAT[siens[0].etat], connecte: false };
}

/** Ce que la grille montre : les objets de l'aperçu et ceux ajoutés ici, moins les
 *  retirés, rangés par maison — chaque objet avec son état en mots —, puis les 61
 *  services du catalogue « Comptes ». */
export function objetsProviders(etat: EtatLecture): ObjetVu[] {
  const source = sourceProvidersDe(etat);
  if (source) return source.objets();
  const ajoutes = lueListe(etat, K.ajouts).map((id) => lueJson<ObjetDonnees>(etat, K.objet(id)));
  const connecteurs: ObjetDonnees[] = CATALOGUE_COMPTES.map((service) => ({
    id: idCompte(service.slug),
    nom: service.nom,
    resume: service.description,
    sorte: "connecteur",
    famille: "compte",
    slug: service.slug,
    categorie: service.categorie,
  }));
  return [...OBJETS, ...ajoutes, ...connecteurs]
    .filter((objet): objet is ObjetDonnees => objet !== undefined && !lueVrai(etat, K.retire(objet.id)))
    .sort((a, b) => FAMILLES.findIndex((f) => f.cle === a.famille) - FAMILLES.findIndex((f) => f.cle === b.famille))
    .map((donnees) => ({ donnees, ...etatDe(donnees, etat) }));
}

const cleAttendue = (cle: CleFournisseur) => cle.etat !== "ok";
/** Le point du rail de Providers : une clé attend — à tester, refusée ou épuisée. Un service
 *  proposé sans clé ni un chat à connecter ne demande rien : rien ne les a encore demandés. */
export const alarmeProviders = (etat: EtatLecture): boolean =>
  sourceProvidersDe(etat)?.alarme() ?? objetsProviders(etat).some((objet) => {
    const donnees = objet.donnees;
    if (donnees.sorte === "fournisseur" && !donnees.sansCle) return clesDe(donnees, etat).some(cleAttendue);
    if (donnees.sorte === "service") return clesDe(donnees, etat).some(cleAttendue);
    return false;
  });
