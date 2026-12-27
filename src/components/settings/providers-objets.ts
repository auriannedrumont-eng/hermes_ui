// Les objets de la grille de Providers (panneau réel, lot 2 : DESIGN-EPURE
// §32) — fonctions pures : ce que le service rend devient des tuiles, chacune
// avec son état en mots. Les maisons sont celles de l'aperçu (§22) qui ont une
// source réelle : les fournisseurs, les services, les chats du web (statut
// du navigateur de pilotage), les modèles locaux (un fournisseur sans clé) et
// les comptes (le catalogue des connecteurs hébergés que relaie le moteur,
// lot 5 : §36).
import type {
  CompteConnecteur,
  CompteHote,
  ConnecteurCatalogue,
  EtatCompte,
  ProviderKeyView,
  ProviderView,
} from "@/lib/chat-types";
import { keyStatusLabel } from "@/hooks/use-providers";
import type { SiteStatus } from "@/hooks/use-webchat";
import { normaliser, type Exception } from "@/components/settings/grille-commun";

export type { Exception };
/** L'état en mots d'un objet, l'exception qui a une couleur, et s'il est
 *  CONNECTÉ — une tuile qui ne l'est pas adopte une autre teinte (teinte
 *  atténuée, 285) : « connecté » = prêt à servir (clé acceptée avec des
 *  modèles, modèle local sans clé, chat vérifié, navigateur actif). */
export type EtatVu = { mots: string; exception?: Exception; connecte: boolean };

/** L'exception, et elle seule, a une couleur (DESIGN-EPURE E5). */
export const COULEUR_EXCEPTION: Record<Exception, string> = {
  erreur: "text-destructive",
  action: "text-hermes-strong",
};

export const FAMILLES = [
  { cle: "fournisseur", nom: "Providers" },
  { cle: "service", nom: "Services" },
  { cle: "chat", nom: "Web chats" },
  { cle: "local", nom: "Local models" },
  { cle: "compte", nom: "Accounts" },
] as const;
export type Famille = (typeof FAMILLES)[number]["cle"];
export type Affichage = "Toutes" | Famille;

/** Les identifiants des écrans ; une porte porte `porte-` + l'identifiant de
 *  son écran — le retour d'un écran lui rend le focus. */
export const ID_UPLOAD = "providers:upload";
export const ID_NAVIGATEUR = "providers:navigateur";
export const idFiche = (objet: string) => `providers:fiche:${objet}`;
export const idChat = (site: string) => `providers:chat:${site}`;
/** L'écran d'un connecteur hébergé (maison « Comptes »). */
export const PREFIXE_COMPTE = "comptes:fiche:";
export const idCompte = (slug: string) => `${PREFIXE_COMPTE}${slug}`;
export const porteDe = (ecran: string) => `porte-${ecran}`;

export const pluriel = (n: number, nom: string) => `${n} ${nom}${n > 1 ? "s" : ""}`;

/** Message commun quand le service n'acquitte pas (chien de garde 8 s). */
export const SILENT_SERVICE =
  "The service didn't respond (8 s) — try again once the connection is back.";

const ADRESSE_HTTP = /^https:\/\/\S/i;
const ADRESSE_LOCALE = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i;
/** https requis — http sur cette machine seulement : la règle du service,
 *  dite avant le geste. */
export const adresseValide = (valeur: string) => ADRESSE_HTTP.test(valeur) || ADRESSE_LOCALE.test(valeur);

/** Ce sur quoi la recherche porte en plus du nom (description, catégorie…). */
type Commun = { id: string; nom: string; famille: Famille; recherche?: string } & EtatVu;

export type ObjetGrille =
  | (Commun & { sorte: "provider"; provider: ProviderView })
  | (Commun & { sorte: "navigateur" })
  | (Commun & { sorte: "chat"; site: SiteStatus })
  | (Commun & { sorte: "compte"; connecteur: ConnecteurCatalogue; comptes: CompteHote[] });

/** Une maison par fournisseur : sans clé, c'est un modèle local (Ollama,
 *  LM Studio) ; sinon sa sorte. */
const familleDe = (p: ProviderView): Famille => (p.keyless ? "local" : p.kind === "llm" ? "fournisseur" : "service");

/** L'état d'une clé en deux mots, pour une tuile qui n'a qu'une clé en cause. */
const brefDe = (cle: ProviderKeyView): string => {
  if (cle.status === "error") return "Key rejected";
  if (cle.status === "exhausted") return "Quota exhausted";
  return "Untested";
};

/** Sans clé acceptée : à tester, ou en erreur — une seule clé dit sa cause. */
function etatPorteCles(cles: ProviderKeyView[], aTester: string): EtatVu {
  if (cles.length === 0) return { mots: "No key", connecte: false };
  if (cles.some((cle) => cle.status === "untested")) return { mots: aTester, exception: "action", connecte: false };
  return cles.length === 1
    ? { mots: brefDe(cles[0]), exception: "erreur", connecte: false }
    : { mots: "Fix needed", exception: "erreur", connecte: false };
}

/** L'état d'un fournisseur en mots : une clé acceptée suffit (`providerCardStatus`
 *  du volet d'avant) ; zéro modèle se dit, avec l'exception. */
export function etatProvider(p: ProviderView): EtatVu {
  const modeles = p.modelCount ?? 0;
  if (p.keyless) {
    return modeles > 0
      ? { mots: `${pluriel(modeles, "model")} · no key`, connecte: true }
      : { mots: "No key needed", connecte: false };
  }
  if (p.keys.some((cle) => cle.status === "ok")) {
    return modeles > 0
      ? { mots: `${pluriel(p.keys.length, "key")} · ${pluriel(modeles, "model")}`, connecte: true }
      : { mots: "No models", exception: p.origin === "engine" ? "erreur" : "action", connecte: false };
  }
  return etatPorteCles(p.keys, p.kind === "service" ? "Check needed" : "Untested");
}

export const etatChat = (site: SiteStatus): EtatVu =>
  site.verifie
    ? { mots: "Ready", connecte: true }
    : { mots: "Connection needed", exception: "action", connecte: false };

export const etatNavigateur = (webchat: { browserUp: boolean; port: number | null }): EtatVu =>
  webchat.browserUp
    ? { mots: `Active · ${webchat.port ?? "?"}`, connecte: true }
    : { mots: "Stopped", connecte: false };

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
          nom: "Automation browser",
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

/** L'état d'un compte connecté en un mot. */
export const MOTS_COMPTE: Record<EtatCompte, string> = {
  pending: "Pending",
  active: "Active",
  failed: "Failed",
  expired: "Expired",
  revoked: "Revoked",
  inactive: "Inactive",
};

/** L'état d'un connecteur du catalogue : ses comptes connectés d'abord (un
 *  actif = connecté ; plusieurs = leur nombre), sinon la ligne du moteur
 *  (`connectors.list`). Rien de connecté = teinte atténuée (285). */
export function etatDuCompte(
  siens: CompteHote[],
  ligne: CompteConnecteur | undefined
): EtatVu {
  if (siens.length === 0) {
    const statut = ligne?.status ?? null;
    if (ligne?.connected === true && statut === "active") return { mots: "Active", connecte: true };
    if (statut === "pending") return { mots: "Pending", exception: "action", connecte: false };
    if (statut === "failed" || statut === "expired") {
      return { mots: "Needs reconnecting", exception: "erreur", connecte: false };
    }
    return { mots: "", connecte: false };
  }
  const actifs = siens.filter((compte) => compte.status === "active");
  if (actifs.length > 0) {
    return {
      mots: actifs.length > 1 ? `${actifs.length} accounts` : "Active",
      connecte: true,
    };
  }
  const premier = siens[0].status;
  if (premier === "pending") return { mots: "Pending", exception: "action", connecte: false };
  if (premier === "failed" || premier === "expired") {
    return { mots: "Needs reconnecting", exception: "erreur", connecte: false };
  }
  return { mots: MOTS_COMPTE[premier] ?? premier, connecte: false };
}

/** Les objets de la maison « Comptes » : un par connecteur du catalogue
 *  (61 au 17/12), l'état venant des comptes connectés et de la liste du
 *  moteur. Le catalogue est la seule source des tuiles : sans lui, rien. */
export function objetsComptes(
  catalogue: ConnecteurCatalogue[] | null,
  connecteurs: CompteConnecteur[],
  comptes: CompteHote[]
): ObjetGrille[] {
  if (!catalogue) return [];
  const lignes = new Map(connecteurs.map((ligne) => [ligne.connector, ligne]));
  return catalogue.map((connecteur) => {
    const siens = comptes.filter((compte) => compte.connector === connecteur.slug);
    return {
      sorte: "compte" as const,
      id: idCompte(connecteur.slug),
      nom: connecteur.name,
      famille: "compte" as const,
      connecteur,
      comptes: siens,
      recherche: `${connecteur.description} ${connecteur.category}`,
      ...etatDuCompte(siens, lignes.get(connecteur.slug)),
    };
  });
}

/** Les objets que la pastille et la recherche laissent. */
export const filtrerObjets = (objets: ObjetGrille[], affichage: Affichage, terme: string) =>
  objets.filter(
    (objet) =>
      (affichage === "Toutes" || objet.famille === affichage) &&
      (!terme || normaliser(`${objet.nom} ${objet.recherche ?? ""}`).includes(terme))
  );

/** Le titre d'un écran ouvert : « Upload », ou le nom de son objet ; rien
 *  pour un écran que la grille ne connaît plus (objet retiré). */
export function titreEcran(id: string, objets: ObjetGrille[]): string | null {
  if (id === ID_UPLOAD) return "Add provider or service";
  return objets.find((objet) => objet.id === id)?.nom ?? null;
}

/** L'état d'une clé en mots : celui de son test, « à tester » sinon.
 *  keyStatusLabel traduit à l'affichage le libellé français du service
 *  (src/lib/providers-anglais.ts) : rien à faire ici. */
export const motsDeLaCle = (cle: ProviderKeyView) => keyStatusLabel(cle.status, cle.statusLabel) ?? "";
