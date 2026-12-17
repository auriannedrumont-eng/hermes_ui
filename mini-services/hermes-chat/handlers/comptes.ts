// Handlers « Comptes » — la maison « Comptes » de Providers : les connecteurs
// hébergés que le moteur relaie depuis le portail Nous. Lectures : catalogue
// (`connectors.catalog`), état des connecteurs pour le compte (`connectors.list`),
// comptes connectés (`connectors.accounts`). Gestes : « Connecter »
// (`connectors.connect` — le moteur crée l'identité invitée au besoin et rend
// le lien d'autorisation à ouvrir) et l'état d'une opération
// (`connectors.operation.status`). Tout passe par la gateway du moteur, même
// socket d'attache que le chat ; le service ne voit aucun jeton.
import type { Socket } from "socket.io";
import { repondre } from "./reponse";
import {
  SLUG_CONNECTEUR,
  connecterCompte,
  lireCatalogueComptes,
  lireComptesHote,
  lireListeComptes,
  lireOperationCompte,
  reconnecterCompte,
  retirerCompte,
} from "../engine-comptes";
import type { Lecture } from "../engine-skills";

type Callback = ((data: unknown) => void) | undefined;

/** Un champ texte d'un payload, débarrassé de ses espaces (absent = vide). */
const champ = (valeur: unknown): string => (typeof valeur === "string" ? valeur.trim() : "");

/** Une lecture : sa valeur sous `cle`, ou la cause de son refus, en mots. */
async function repondreLecture<T>(
  cb: Callback,
  lecture: Promise<Lecture<T>>,
  cle: string
): Promise<void> {
  const res = await lecture;
  repondre(cb, res.ok ? { [cle]: res.valeur } : { error: res.error });
}

export function registerComptesHandlers(socket: Socket): void {
  socket.on("comptes:catalogue", (cb?: (data: unknown) => void) =>
    repondreLecture(cb, lireCatalogueComptes(), "catalogue")
  );
  socket.on("comptes:liste", (cb?: (data: unknown) => void) =>
    repondreLecture(cb, lireListeComptes(), "liste")
  );
  socket.on("comptes:comptes", (cb?: (data: unknown) => void) =>
    repondreLecture(cb, lireComptesHote(), "comptes")
  );
  socket.on("comptes:connecter", (payload: { slug?: string }, cb?: (data: unknown) => void) => {
    const slug = champ(payload?.slug);
    if (!SLUG_CONNECTEUR.test(slug)) {
      repondre(cb, { error: "Connecteur inconnu" });
      return;
    }
    return repondreLecture(cb, connecterCompte(slug), "connexion");
  });
  socket.on("comptes:operation", (payload: { opId?: string }, cb?: (data: unknown) => void) => {
    const opId = champ(payload?.opId);
    if (!opId) {
      repondre(cb, { error: "Opération inconnue" });
      return;
    }
    return repondreLecture(cb, lireOperationCompte(opId), "connexion");
  });
  socket.on("comptes:retirer", (payload: { connectionId?: string }, cb?: (data: unknown) => void) => {
    const connectionId = champ(payload?.connectionId);
    if (!connectionId) {
      repondre(cb, { error: "Compte inconnu" });
      return;
    }
    return repondreLecture(cb, retirerCompte(connectionId), "ok");
  });
  socket.on(
    "comptes:reconnecter",
    (payload: { slug?: string; connectionId?: string }, cb?: (data: unknown) => void) => {
      const slug = champ(payload?.slug);
      const connectionId = champ(payload?.connectionId);
      if (!SLUG_CONNECTEUR.test(slug) || !connectionId) {
        repondre(cb, { error: "Compte inconnu" });
        return;
      }
      return repondreLecture(cb, reconnecterCompte(slug, connectionId), "connexion");
    }
  );
}
