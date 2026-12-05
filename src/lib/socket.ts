// Singleton socket.io vers le mini-service hermes-chat (3003), sur l'origine
// de la page : la passerelle (Caddyfile, ou les rewrites de next.config.ts
// sans Caddy) route le chemin dédié /socket.io/ vers le service.
"use client";

import { io } from "socket.io-client";
import { SERVICE_TOKEN } from "@/lib/service";

/** Chemin dédié de la socket : le défaut de socket.io, partagé avec le
 *  service (mini-services/hermes-chat/index.ts) et les deux routeurs
 *  (Caddyfile, next.config.ts). Aucun port ne voyage dans la requête. */
export const SOCKET_PATH = "/socket.io/";

let socket: ReturnType<typeof io> | null = null;

export function getSocket() {
  if (!socket) {
    socket = io({
      path: SOCKET_PATH,
      transports: ["websocket", "polling"],
      // Résilience de reconnexion : si la poignée de main websocket échoue
      // (intermédiaire qui casse les upgrades — proxy redémarré, réseau
      // corporate), engine.io essaie le transport SUIVANT de la liste dans
      // la MÊME tentative. Sans cette option, il réessayait websocket à
      // l'infini et ne se reconnectait jamais, même là où le polling passe.
      // Chaque tentative repart de la première entrée (tableau copié par
      // connexion) : les environnements où le polling est bloqué (CORS,
      // origine non boucle locale) ne changent pas de comportement.
      tryAllTransports: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      timeout: 10000,
      // Jeton de service (revue 2026-11-13) : auth de la socket —
      // une page malveillante visitée ne peut pas se connecter sans lui.
      ...(SERVICE_TOKEN ? { auth: { token: SERVICE_TOKEN } } : {}),
    });
  }
  return socket;
}
