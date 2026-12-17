// Comptes — les connecteurs hébergés (maison « Comptes » de Providers) : tout
// vient de la gateway du moteur (`connectors.*`, owner account), qui relaie le
// portail Nous. Le service ne tient AUCUNE copie et ne voit aucun jeton (le
// jeton vit chez le moteur). Éprouvé le 17/12 : catalogue 61 (742 ms au premier
// appel, ~30 ms ensuite), liste et comptes vides sans jeton Nous,
// `connectors.connect` valide ses paramètres (4000 INVALID_PARAMS) avant toute
// action, `operation.status` inconnue rend 4004 UNKNOWN_OPERATION.
import { hermesHome } from "./hermes-connector";
import { rpcGateway, type ReponseRpc } from "./gateway-rpc";
import type { Lecture } from "./engine-skills";
import type {
  CompteConnexion,
  CompteConnecteur,
  CompteCible,
  CompteHote,
  ConnecteurCatalogue,
  EtatCompte,
} from "./shared/chat-protocol";

/** Le slug d'un connecteur : minuscules, chiffres, tirets, tirets bas (la
 *  règle du contrat du moteur, ConnectorSlug). */
export const SLUG_CONNECTEUR = /^[a-z0-9][a-z0-9_-]{0,63}$/;

const texte = (v: unknown): string => (typeof v === "string" ? v.trim() : "");

const ETATS: readonly EtatCompte[] = ["pending", "active", "failed", "expired", "revoked", "inactive"];
const etatDe = (v: unknown): EtatCompte | null =>
  ETATS.includes(v as EtatCompte) ? (v as EtatCompte) : null;

/** L'erreur d'un appel, en mots : le message du moteur, sinon sa raison. */
function refus(rep: ReponseRpc): { ok: false; error: string } {
  return { ok: false, error: rep.erreur?.message || rep.erreur?.raison || "le moteur n'a pas répondu" };
}

/** L'échec d'un appel : la réponse du moteur quand elle a une erreur, ou
 *  l'absence de réponse (la socket est fermée dans les deux cas). */
const okRep = (rep: ReponseRpc) => rep.resultat !== undefined && !rep.erreur;

function catalogueDe(corps: any): ConnecteurCatalogue[] {
  const lignes = Array.isArray(corps?.connectors) ? corps.connectors : [];
  return lignes
    .map((c: any) => ({
      slug: texte(c?.slug),
      name: texte(c?.name) || texte(c?.slug),
      description: texte(c?.description),
      category: texte(c?.category),
      logoUrl: texte(c?.logo_url) || null,
    }))
    .filter((c: ConnecteurCatalogue) => c.slug !== "");
}

/** Le catalogue public des connecteurs hébergés (`connectors.catalog`). */
export async function lireCatalogueComptes(
  home = hermesHome()
): Promise<Lecture<ConnecteurCatalogue[]>> {
  const rep = await rpcGateway(home, "connectors.catalog", {});
  return okRep(rep) ? { ok: true, valeur: catalogueDe(rep.resultat) } : refus(rep);
}

function listeDe(corps: any): { available: boolean; connecteurs: CompteConnecteur[] } {
  const lignes = Array.isArray(corps?.connectors) ? corps.connectors : [];
  return {
    available: corps?.available === true,
    connecteurs: lignes
      .map((r: any) => ({
        connector: texte(r?.connector),
        enabled: r?.enabled === true,
        connected: r?.connected === true,
        status: etatDe(r?.connection_status),
        statusReason: texte(r?.status_reason) || null,
      }))
      .filter((r: CompteConnecteur) => r.connector !== ""),
  };
}

/** L'état de chaque connecteur pour le compte (`connectors.list {owner: account}`) :
 *  sans jeton Nous, le moteur rend `available: true` et une liste vide. */
export async function lireListeComptes(
  home = hermesHome()
): Promise<Lecture<{ available: boolean; connecteurs: CompteConnecteur[] }>> {
  const rep = await rpcGateway(home, "connectors.list", { owner: { type: "account" } });
  return okRep(rep) ? { ok: true, valeur: listeDe(rep.resultat) } : refus(rep);
}

function comptesDe(corps: any): CompteHote[] {
  const lignes = Array.isArray(corps?.accounts) ? corps.accounts : [];
  return lignes
    .map((a: any) => ({
      connectionId: texte(a?.connection_id),
      connector: texte(a?.connector),
      status: etatDe(a?.status) ?? "inactive",
      statusReason: texte(a?.status_reason) || null,
      label: texte(a?.label),
      alias: texte(a?.alias) || null,
      active: a?.active === true,
      disabled: a?.disabled === true,
    }))
    .filter((a: CompteHote) => a.connectionId !== "");
}

/** Les comptes connectés (`connectors.accounts`). */
export async function lireComptesHote(home = hermesHome()): Promise<Lecture<CompteHote[]>> {
  const rep = await rpcGateway(home, "connectors.accounts", {});
  return okRep(rep) ? { ok: true, valeur: comptesDe(rep.resultat) } : refus(rep);
}

function cibleDe(t: any): CompteCible {
  return {
    name: texte(t?.name),
    state: texte(t?.state),
    resolved: t?.resolved === true,
    detail: texte(t?.detail) || null,
    instructions: texte(t?.instructions) || null,
    connectUrl: texte(t?.connect_url) || null,
    alias: texte(t?.alias) || null,
    connectionId: texte(t?.connection_id) || null,
  };
}

function connexionDe(corps: any): CompteConnexion {
  return {
    opId: texte(corps?.op_id),
    seq: typeof corps?.seq === "number" ? corps.seq : 0,
    settled: corps?.settled === true,
    targets: Array.isArray(corps?.targets) ? corps.targets.map(cibleDe) : [],
  };
}

/** « Connecter » : le moteur ouvre l'opération (il crée l'identité invitée au
 *  besoin) et rend le lien d'autorisation à ouvrir — aucun jeton ici. Le
 *  délai est celui du desktop (45 s). */
export async function connecterCompte(
  slug: string,
  home = hermesHome()
): Promise<Lecture<CompteConnexion>> {
  const rep = await rpcGateway(
    home,
    "connectors.connect",
    { owner: { type: "account" }, connectors: [slug] },
    45_000
  );
  return okRep(rep) ? { ok: true, valeur: connexionDe(rep.resultat) } : refus(rep);
}

/** L'état d'une opération de connexion (`connectors.operation.status`). */
export async function lireOperationCompte(
  opId: string,
  home = hermesHome()
): Promise<Lecture<CompteConnexion>> {
  const rep = await rpcGateway(home, "connectors.operation.status", {
    owner: { type: "account" },
    op_id: opId,
  });
  return okRep(rep) ? { ok: true, valeur: connexionDe(rep.resultat) } : refus(rep);
}

/** Retire un compte connecté (`connectors.accounts.remove`) : le moteur rend
 *  `{connection_id, connector, status: "removed"}`. Non joué au 17/12 (aucun
 *  compte connecté ici). */
export async function retirerCompte(
  connectionId: string,
  home = hermesHome()
): Promise<Lecture<true>> {
  const rep = await rpcGateway(
    home,
    "connectors.accounts.remove",
    { connection_id: connectionId },
    45_000
  );
  return okRep(rep) ? { ok: true, valeur: true } : refus(rep);
}

/** « Reconnecter » un compte existant (réparation) : l'opération de connexion
 *  avec `reconnect` et l'identifiant du compte. Non joué au 17/12. */
export async function reconnecterCompte(
  slug: string,
  connectionId: string,
  home = hermesHome()
): Promise<Lecture<CompteConnexion>> {
  const rep = await rpcGateway(
    home,
    "connectors.connect",
    { owner: { type: "account" }, connectors: [slug], reconnect: true, connection_id: connectionId },
    45_000
  );
  return okRep(rep) ? { ok: true, valeur: connexionDe(rep.resultat) } : refus(rep);
}
