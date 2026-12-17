// Données de l'entrée « Providers » de l'aperçu : les clés, les fournisseurs, les
// services et les chats du web — une seule maison (design/parametres-v7/DESIGN-EPURE.md
// §22). Les formes suivent le vrai panneau (mini-services/hermes-chat/shared/
// chat-protocol.ts : ProviderView, ProviderKeyView, KeyStatus, ProviderStrategy) pour
// que le branchement remplace la source sans refaire l'écran. Aucune donnée réelle :
// les clés sont fictives et déjà masquées, comme le service les rend (providers.ts,
// maskSecret) ; l'état d'une clé reprend les mots de son test (statusLabel).
// Seule exception, « Comptes » : le catalogue des 61 services est réel
// (donnees-comptes.ts) ; ses comptes connectés sont fictifs.
import type { Exception } from "./donnees-types";
import { CATALOGUE_COMPTES, COMPTES_EXEMPLES, MOTS_ETAT, type Compte } from "./donnees-comptes";

/** L'ordre d'utilisation des clés d'un fournisseur (ProviderStrategy). */
export type Strategie = "fill_first" | "round_robin" | "least_used";

export const STRATEGIES: { cle: Strategie; nom: string }[] = [
  { cle: "fill_first", nom: "Première disponible" },
  { cle: "round_robin", nom: "Tournante" },
  { cle: "least_used", nom: "La moins utilisée" },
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
  { cle: "fournisseur", nom: "Fournisseurs" },
  { cle: "service", nom: "Services" },
  { cle: "chat", nom: "Chats du web" },
  { cle: "local", nom: "Modèles locaux" },
  { cle: "compte", nom: "Comptes" },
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
    resume: "Relais de modèles : plusieurs fournisseurs derrière une même clé.",
    sorte: "fournisseur",
    famille: "fournisseur",
    strategie: "fill_first",
    adresseDefaut: "https://openrouter.ai/api/v1",
    testOk: "12 modèles — compte actif",
    modeles: MODELES_OPENROUTER,
    cles: [
      { id: "openrouter-perso", masquee: "sk-••••••••7f2a", etiquette: "Perso", etat: "ok", mots: "12 modèles — compte actif", bref: "Acceptée" },
      { id: "openrouter-boulot", masquee: "sk-••••••••91c4", etiquette: "Boulot", etat: "ok", mots: "9 modèles — compte actif", bref: "Acceptée" },
      { id: "openrouter-essai", masquee: "sk-••••••••e0b3", etiquette: "Essai", etat: "epuisee", mots: "clé valide — quota gratuit épuisé (abonnement requis)", bref: "Quota épuisé" },
    ],
  },
  {
    id: "providers:zai",
    nom: "Z.AI",
    resume: "Les modèles GLM — à la carte ou en Coding Plan.",
    sorte: "fournisseur",
    famille: "fournisseur",
    strategie: "fill_first",
    adresseDefaut: "https://api.z.ai/api/paas/v4",
    testOk: "4 modèles — Coding Plan",
    modeles: MODELES_ZAI,
    cles: [
      { id: "zai-coding", masquee: "a82••••••••d41e", etiquette: "Coding Plan", etat: "ok", mots: "4 modèles — Coding Plan", bref: "Acceptée" },
    ],
  },
  {
    id: "providers:nvidia",
    nom: "NVIDIA",
    resume: "Les modèles Nemotron, avec un compte développeur NVIDIA.",
    sorte: "fournisseur",
    famille: "fournisseur",
    strategie: "fill_first",
    adresseDefaut: "https://integrate.api.nvidia.com/v1",
    testOk: "6 modèles — compte actif",
    modeles: MODELES_NVIDIA,
    cles: [
      { id: "nvidia-perso", masquee: "nva••••••••9b7f", etiquette: "Perso", etat: "erreur", mots: "clé refusée", bref: "Clé refusée" },
    ],
  },
  {
    id: "providers:nous",
    nom: "Nous Research",
    resume: "Le fournisseur de Hermes — sa clé est déjà dans le moteur.",
    sorte: "fournisseur",
    famille: "fournisseur",
    moteur: true,
    strategie: "fill_first",
    adresseDefaut: "",
    testOk: "",
    modeles: MODELES_NOUS,
    cles: [
      { id: "nous-moteur", masquee: "sk-••••••••4e9d", etiquette: "Fournie au moteur", etat: "ok", mots: "présente dans le moteur", bref: "Présente" },
    ],
  },
  {
    id: "providers:tavily",
    nom: "Tavily",
    resume: "Recherche web.",
    sorte: "service",
    famille: "service",
    testOk: "Clé active",
    cles: [
      { id: "tavily-perso", masquee: "tvl••••••••4c8a", etiquette: "Perso", etat: "ok", mots: "Clé active", bref: "Acceptée" },
    ],
  },
  { id: "providers:exa", nom: "Exa", resume: "Recherche web sémantique.", sorte: "service", famille: "service", testOk: "Clé active", cles: [] },
  {
    id: ID_NAVIGATEUR,
    nom: "Navigateur de pilotage",
    resume: "Le navigateur dédié aux chats du web.",
    sorte: "chat",
    famille: "chat",
    navigateur: true,
  },
  {
    id: "providers:chat-zai",
    nom: "z.ai",
    resume: "Chat IA public, piloté dans son vrai navigateur.",
    sorte: "chat",
    famille: "chat",
    pret: true,
  },
  {
    id: "providers:chat-aistudio",
    nom: "AI Studio",
    resume: "Chat IA public de Google, piloté dans son vrai navigateur.",
    sorte: "chat",
    famille: "chat",
    pret: false,
  },
  {
    id: ID_LOCAUX,
    nom: "Modèles sur cette machine",
    resume: "LM Studio, Ollama, ou le moteur local de Hermes.",
    sorte: "hub",
    famille: "local",
  },
];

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
    accroche: "Relais de modèles : plusieurs fournisseurs derrière une même clé.",
    adresse: "https://openrouter.ai/api/v1",
    testOk: "12 modèles — compte actif",
    modeles: MODELES_OPENROUTER,
  },
  {
    nom: "Z.AI",
    accroche: "Les modèles GLM — à la carte ou en Coding Plan.",
    adresse: "https://api.z.ai/api/paas/v4",
    testOk: "4 modèles — Coding Plan",
    modeles: MODELES_ZAI,
  },
  {
    nom: "NVIDIA",
    accroche: "Les modèles Nemotron, avec un compte développeur NVIDIA.",
    adresse: "https://integrate.api.nvidia.com/v1",
    testOk: "6 modèles — compte actif",
    modeles: MODELES_NVIDIA,
  },
  {
    nom: "Ollama",
    accroche: "Sur votre machine — aucune clé nécessaire.",
    adresse: "http://localhost:11434/v1",
    sansCle: true,
    testOk: "",
    modeles: [],
  },
];
/** La valeur du sélecteur pour « Autre » : une adresse personnalisée. */
export const AUTRE = "__autre__";
export type EntreeCatalogue = (typeof CATALOGUE)[number];
/** Ce que devient un fournisseur ajouté par son adresse : son nom est l'adresse. */
export const MODELES_ADRESSE = ["glm-5.4", "glm-5.3-flash"];

/** Les modèles du catalogue local, ceux que le moteur de Hermes télécharge. */
export const MODELES_LOCAUX = ["Qwen 3 8B", "Gemma 3 12B", "Llama 3.1 8B"];

// ── L'état de la page : ce que chaque geste retient ─────────────────────────────

/** L'état partagé de la page : ce qu'un écran retient sous sa clé. */
export type EtatPartage = {
  lire(cle: string): unknown;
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

export const lueVrai = (etat: EtatPartage, cle: string) => etat.lire(cle) === true;

export const lueChaine = (etat: EtatPartage, cle: string, defaut: string) => {
  const valeur = etat.lire(cle);
  return typeof valeur === "string" ? valeur : defaut;
};

export const lueListe = (etat: EtatPartage, cle: string) => {
  const valeur = etat.lire(cle);
  return Array.isArray(valeur) ? (valeur as string[]) : [];
};

/** Un objet rangé en JSON sous sa clé — ou rien. */
export const lueJson = <T>(etat: EtatPartage, cle: string): T | undefined => {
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
export function clesDe(objet: FournisseurDonnees | ServiceDonnees, etat: EtatPartage): CleFournisseur[] {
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

export const lirePilotes = (etat: EtatPartage): Pilotes => ({
  ...PILOTES_DEFAUT,
  ...lueJson<Pilotes>(etat, K.navigateur),
});

export const navigateurOuvert = (etat: EtatPartage) => lueVrai(etat, K.navigateurOuvert);

export const pret = (objet: ChatDonnees, etat: EtatPartage) =>
  lueChaine(etat, K.chat(objet.id), objet.pret ? "pret" : "a-faire") === "pret";

/** L'état en mots, l'exception, et s'il est connecté — une tuile non connectée
 *  prend une autre teinte (285), comme dans l'application. */
type EtatVu = { mots: string; exception?: Exception; connecte: boolean };
export type ObjetVu = EtatVu & { donnees: ObjetDonnees };

/** Sans clé acceptée : à tester, ou en erreur — une seule clé dit sa cause. */
function etatPorteCles(cles: CleFournisseur[], aTester: string, plusieurs: string): EtatVu {
  if (cles.length === 0) return { mots: "Sans clé", connecte: false };
  if (cles.some((cle) => cle.etat === "a-tester")) return { mots: aTester, exception: "action", connecte: false };
  return cles.length === 1
    ? { mots: cles[0].bref, exception: "erreur", connecte: false }
    : { mots: plusieurs, exception: "erreur", connecte: false };
}

function etatFournisseur(objet: FournisseurDonnees, etat: EtatPartage): EtatVu {
  const cles = clesDe(objet, etat);
  if (objet.sansCle) return { mots: "Aucune clé nécessaire", connecte: false };
  if (cles.some((cle) => cle.etat === "ok")) {
    return objet.modeles.length > 0
      ? { mots: `${pluriel(cles.length, "clé")} · ${pluriel(objet.modeles.length, "modèle")}`, connecte: true }
      : { mots: "Aucun modèle", exception: "action", connecte: false };
  }
  return etatPorteCles(cles, "À tester", "À réparer");
}

function etatModelesLocaux(etat: EtatPartage): EtatVu {
  if (lueChaine(etat, K.moteurLocal, "absent") !== "installe") return { mots: "Aucun", connecte: false };
  const telecharges = MODELES_LOCAUX.filter((nom) => lueVrai(etat, K.modeleTelecharge(nom)));
  return telecharges.length === 0
    ? { mots: "Moteur installé", connecte: false }
    : { mots: `${pluriel(telecharges.length, "modèle")} sur cette machine`, connecte: true };
}

/** L'état d'un objet en mots — et sa couleur quand c'est une exception. */
export function etatDe(objet: ObjetDonnees, etat: EtatPartage): EtatVu {
  switch (objet.sorte) {
    case "fournisseur":
      return etatFournisseur(objet, etat);
    case "service": {
      const cles = clesDe(objet, etat);
      if (cles.some((cle) => cle.etat === "ok")) return { mots: "Clé active", connecte: true };
      return etatPorteCles(cles, "À vérifier", "À réparer");
    }
    case "chat":
      if (objet.navigateur) {
        return navigateurOuvert(etat)
          ? { mots: `Actif · ${lirePilotes(etat).port}`, connecte: true }
          : { mots: "Arrêté", connecte: false };
      }
      return pret(objet, etat)
        ? { mots: "Prêt", connecte: true }
        : { mots: "Connexion à faire", exception: "action", connecte: false };
    case "connecteur":
      return etatConnecteur(objet, etat);
    default:
      return etatModelesLocaux(etat);
  }
}

/** L'identifiant d'un service du catalogue « Comptes ». */
export const idCompte = (slug: string) => `compte:${slug}`;

/** Les comptes connectés : les trois d'exemple, tels que les gestes de l'aperçu les
 *  ont changés (connexion, reconnexion, retrait). */
export const comptesDe = (etat: EtatPartage): Compte[] =>
  lueJson<Compte[]>(etat, K.comptes) ?? COMPTES_EXEMPLES;

/** L'état d'un service du catalogue : celui de ses comptes — un actif le connecte ;
 *  sans compte, rien à dire (la teinte atténuée le dit, 285) ; sinon l'état du
 *  premier, en couleur d'exception. */
function etatConnecteur(objet: ConnecteurDonnees, etat: EtatPartage): EtatVu {
  const siens = comptesDe(etat).filter((compte) => compte.slug === objet.slug);
  if (siens.length === 0) return { mots: "", connecte: false };
  const actifs = siens.filter((compte) => compte.etat === "actif");
  if (actifs.length > 0) {
    return { mots: actifs.length > 1 ? pluriel(actifs.length, "comptes") : "Actif", connecte: true };
  }
  return { ...MOTS_ETAT[siens[0].etat], connecte: false };
}

/** Ce que la grille montre : les objets de l'aperçu et ceux ajoutés ici, moins les
 *  retirés, rangés par maison — chaque objet avec son état en mots —, puis les 61
 *  services du catalogue « Comptes ». */
export function objetsProviders(etat: EtatPartage): ObjetVu[] {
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
