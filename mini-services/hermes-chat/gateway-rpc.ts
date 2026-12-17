// Un appel JSON-RPC à la gateway du moteur par une socket ÉPHÉMÈRE : ticket
// « interactive » minté sur son socket de contrôle (quelques ms — pas de
// python), WebSocket /api/ws avec les sous-protocoles du canal, UNE requête,
// sa réponse, fermeture. Les méthodes hors session (connectors.* des
// « Comptes ») passent par le repli legacy de la gateway, qui exige ce grant
// (tui_gateway/ws_legacy_fallback.py : capabilities interactive complètes).
// Éprouvé le 17/12 : connectors.catalog / list / accounts répondent.
import WebSocket from "ws";
import { mintInteractiveTicket } from "./gateway-http-ticket";

export const GATEWAY_PROTOCOLE = "hermes-gateway-v1";
export const TICKET_PREFIXE = "hermes-gateway-ticket.";

/** L'erreur d'une méthode du moteur : code JSON-RPC, message, et la raison
 *  bornée de son enveloppe (`data.reason` : NEEDS_NOUS_AUTH…). */
export type ErreurRpc = { code?: number; message?: string; raison?: string };

/** Ce que rend un appel : `resultat` si le moteur a répondu, sinon l'erreur
 *  (ou `muet` : pas de réponse dans le délai / socket fermée). */
export type ReponseRpc = { resultat?: unknown; erreur?: ErreurRpc; muet?: boolean };

/** L'URL WebSocket de la gateway depuis l'origine HTTP que donne son contrôle. */
function urlWs(origine: string): string {
  const base = origine.trim().replace(/^http/i, "ws").replace(/\/+$/, "");
  return base.endsWith("/api/ws") ? base : `${base}/api/ws`;
}

/** Appelle UNE méthode du moteur et rend sa réponse (ou son refus). Ne jette
 *  jamais : un moteur éteint, muet ou qui refuse se lit dans `erreur`/`muet`. */
export async function rpcGateway(
  home: string,
  methode: string,
  params: Record<string, unknown>,
  delaiMs = 15_000
): Promise<ReponseRpc> {
  const jeton = await mintInteractiveTicket(home);
  if (!jeton) return { erreur: { message: "le moteur ne répond pas (ticket refusé)" } };
  if (!jeton.apiOrigin) return { erreur: { message: "origine du moteur inconnue" } };
  return await new Promise<ReponseRpc>((resolve) => {
    let fini = false;
    const ws = new WebSocket(urlWs(jeton.apiOrigin!), [GATEWAY_PROTOCOLE, TICKET_PREFIXE + jeton.ticket], {
      handshakeTimeout: delaiMs,
    });
    const finir = (r: ReponseRpc) => {
      if (fini) return;
      fini = true;
      clearTimeout(minuteur);
      try {
        ws.close();
      } catch {
        /* déjà fermée */
      }
      resolve(r);
    };
    const minuteur = setTimeout(
      () => finir({ muet: true, erreur: { message: `pas de réponse en ${Math.round(delaiMs / 1000)} s` } }),
      delaiMs
    );
    ws.on("error", (e: Error) => finir({ erreur: { message: e.message } }));
    ws.on("close", () => finir({ muet: true, erreur: { message: "connexion à la gateway fermée" } }));
    ws.on("open", () => {
      try {
        ws.send(JSON.stringify({ jsonrpc: "2.0", id: 1, method: methode, params }));
      } catch (e) {
        finir({ erreur: { message: e instanceof Error ? e.message : String(e) } });
      }
    });
    ws.on("message", (brut: unknown) => {
      let data: any;
      try {
        data = JSON.parse(String(brut));
      } catch {
        return; // trame non JSON : ignorée
      }
      if (data?.id !== 1) return; // events, autres réponses : pas pour nous
      if (data.error) {
        finir({
          erreur: {
            code: typeof data.error.code === "number" ? data.error.code : undefined,
            message: typeof data.error.message === "string" ? data.error.message : undefined,
            raison: typeof data.error?.data?.reason === "string" ? data.error.data.reason : undefined,
          },
        });
      } else {
        finir({ resultat: data.result });
      }
    });
  });
}
