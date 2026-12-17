// Les objets de la grille de Providers (panneau réel, lot 2 : DESIGN-EPURE
// §32) — fonctions pures : ce que le service rend devient des tuiles, chacune
// avec son état en mots. Les maisons sont celles de l'aperçu (§22) qui ont une
// source réelle : les fournisseurs, les services, les chats du web (statut
// du navigateur de pilotage) et les modèles locaux (un fournisseur sans clé).
// « Comptes » n'y est pas : aucune source prouvée côté moteur (RPC
// `connectors.*`), rien de faux à l'écran.
import type { ProviderKeyView, ProviderView } from "@/lib/chat-types";
import { keyStatusLabel } from "@/hooks/use-providers";
import type { SiteStatus } from "@/hooks/use-webchat";
import { normaliser, type Exception } from "@/components/settings/grille-commun";

export type { Exception };
/** L'état en mots d'un objet, l'exception qui a une couleur, et s'il est
 *  CONNECTÉ — une tuile qui ne l'est pas adopte une autre teinte (teinte
 *  atténuée, 285) : « connecté » = prêt à servir (clé acceptée avec des
 *  modèles, modèle local sans clé, chat vérifié, navigateur actif). */
export type EtatVu = { mots: string; exception?: Exception; connecte: boolean };

export const FAMILLES = [
  { cle: "fournisseur", nom: "Fournisseurs" },
  { cle: "service", nom: "Services" },
  { cle: "chat", nom: "Chats du web" },
  { cle: "local", nom: "Modèles locaux" },
] as const;
export type Famille = (typeof FAMILLES)[number]["cle"];
export type Affichage = "Toutes" | Famille;

/** Les identifiants des écrans ; une porte porte `porte-` + l'identifiant de
 *  son écran — le retour d'un écran lui rend le focus. */
export const ID_UPLOAD = "providers:upload";
export const ID_NAVIGATEUR = "providers:navigateur";
export const idFiche = (objet: string) => `providers:fiche:${objet}`;
export const idChat = (site: string) => `providers:chat:${site}`;
export const porteDe = (ecran: string) => `porte-${ecran}`;

export const pluriel = (n: number, nom: string) => `${n} ${nom}${n > 1 ? "s" : ""}`;

/** Message commun quand le service n'acquitte pas (chien de garde 8 s). */
export const SILENT_SERVICE =
  "Le service n'a pas répondu (8 s) — réessayez une fois la connexion rétablie.";

const ADRESSE_HTTP = /^https:\/\/\S/i;
const ADRESSE_LOCALE = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i;
/** https requis — http sur cette machine seulement : la règle du service,
 *  dite avant le geste. */
export const adresseValide = (valeur: string) => ADRESSE_HTTP.test(valeur) || ADRESSE_LOCALE.test(valeur);

type Commun = { id: string; nom: string; famille: Famille } & EtatVu;

export type ObjetGrille =
  | (Commun & { sorte: "provider"; provider: ProviderView })
  | (Commun & { sorte: "navigateur" })
  | (Commun & { sorte: "chat"; site: SiteStatus });

/** Une maison par fournisseur : sans clé, c'est un modèle local (Ollama,
 *  LM Studio) ; sinon sa sorte. */
const familleDe = (p: ProviderView): Famille => (p.keyless ? "local" : p.kind === "llm" ? "fournisseur" : "service");

/** L'état d'une clé en deux mots, pour une tuile qui n'a qu'une clé en cause. */
const brefDe = (cle: ProviderKeyView): string => {
  if (cle.status === "error") return "Clé refusée";
  if (cle.status === "exhausted") return "Crédit épuisé";
  return "À tester";
};

/** Sans clé acceptée : à tester, ou en erreur — une seule clé dit sa cause. */
function etatPorteCles(cles: ProviderKeyView[], aTester: string): EtatVu {
  if (cles.length === 0) return { mots: "Sans clé", connecte: false };
  if (cles.some((cle) => cle.status === "untested")) return { mots: aTester, exception: "action", connecte: false };
  return cles.length === 1
    ? { mots: brefDe(cles[0]), exception: "erreur", connecte: false }
    : { mots: "À réparer", exception: "erreur", connecte: false };
}

/** L'état d'un fournisseur en mots : une clé acceptée suffit (`providerCardStatus`
 *  du volet d'avant) ; zéro modèle se dit, avec l'exception. */
export function etatProvider(p: ProviderView): EtatVu {
  const modeles = p.modelCount ?? 0;
  if (p.keyless) {
    return modeles > 0
      ? { mots: `${pluriel(modeles, "modèle")} · sans clé`, connecte: true }
      : { mots: "Aucune clé nécessaire", connecte: false };
  }
  if (p.keys.some((cle) => cle.status === "ok")) {
    return modeles > 0
      ? { mots: `${pluriel(p.keys.length, "clé")} · ${pluriel(modeles, "modèle")}`, connecte: true }
      : { mots: "Aucun modèle", exception: p.origin === "engine" ? "erreur" : "action", connecte: false };
  }
  return etatPorteCles(p.keys, p.kind === "service" ? "À vérifier" : "À tester");
}

export const etatChat = (site: SiteStatus): EtatVu =>
  site.verifie
    ? { mots: "Prêt", connecte: true }
    : { mots: "Indisponible", exception: "action", connecte: false };

export const etatNavigateur = (webchat: { browserUp: boolean; port: number | null }): EtatVu =>
  webchat.browserUp
    ? { mots: `Actif · ${webchat.port ?? "?"}`, connecte: true }
    : { mots: "Arrêté", connecte: false };

/** Ce que la grille montre : les fournisseurs du service, puis le navigateur
 *  de pilotage et un objet par chat du web — rangés par maison, dans l'ordre
 *  du service à l'intérieur d'une maison. Sans statut webchat encore lu,
 *  les chats attendent : rien d'imaginaire. */
export function objetsProviders(
  providers: ProviderView[],
  webchat: { sites: SiteStatus[]; browserUp: boolean; port: number | null } | null
): ObjetGrille[] {
  const tuiles: ObjetGrille[] = providers.map((provider) => ({
    sorte: "provider",
    id: idFiche(provider.id),
    nom: provider.name,
    famille: familleDe(provider),
    provider,
    ...etatProvider(provider),
  }));
  const chats: ObjetGrille[] = webchat
    ? [
        {
          sorte: "navigateur",
          id: ID_NAVIGATEUR,
          nom: "Navigateur de pilotage",
          famille: "chat",
          ...etatNavigateur(webchat),
        },
        ...webchat.sites.map((site) => ({
          sorte: "chat" as const,
          id: idChat(site.id),
          nom: site.label,
          famille: "chat" as const,
          site,
          ...etatChat(site),
        })),
      ]
    : [];
  const rang = (f: Famille) => FAMILLES.findIndex((famille) => famille.cle === f);
  return [...tuiles, ...chats].sort((a, b) => rang(a.famille) - rang(b.famille));
}

/** Les objets que la pastille et la recherche laissent. */
export const filtrerObjets = (objets: ObjetGrille[], affichage: Affichage, terme: string) =>
  objets.filter(
    (objet) =>
      (affichage === "Toutes" || objet.famille === affichage) &&
      (!terme || normaliser(objet.nom).includes(terme))
  );

/** Le titre d'un écran ouvert : « Upload », ou le nom de son objet ; rien
 *  pour un écran que la grille ne connaît plus (objet retiré). */
export function titreEcran(id: string, objets: ObjetGrille[]): string | null {
  if (id === ID_UPLOAD) return "Upload";
  return objets.find((objet) => objet.id === id)?.nom ?? null;
}

/** L'état d'une clé en mots : celui de son test, « à tester » sinon. */
export const motsDeLaCle = (cle: ProviderKeyView) => keyStatusLabel(cle.status, cle.statusLabel) ?? "";
