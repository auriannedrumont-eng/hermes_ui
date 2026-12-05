// Accès aux ressources du mini-service hermes-chat, à travers la passerelle
// (Caddy, ou les rewrites de next.config.ts sans Caddy). Le CHEMIN choisit
// le service — /socket.io/* → socket, /uploads, /artifacts, /share, /disk,
// /diagnostics → fichiers du 3004 — jamais un port dans la requête
// (l'ancienne étiquette ?XTransformPort= est retirée : Lot 1.4, §9 (197)).
"use client";

/**
 * Jeton de service (revue 2026-11-13) : même jeton que HERMES_SERVICE_TOKEN
 * côté mini-service. Public par conception (le client tourne dans le
 * navigateur de l'utilisateur, qui peut de toute façon le lire) — le jeton
 * protège contre les AUTRES origines : une page malveillante visitée par
 * l'utilisateur ne peut pas inventer ce jeton ni le lire (CORS + pas de
 * cookie). Les liens de partage /share/... restent publics sans jeton.
 * Absent → mode dev sans authentification (comportement inchangé).
 */
export const SERVICE_TOKEN = process.env.NEXT_PUBLIC_SERVICE_TOKEN ?? null;

/**
 * URL d'une ressource servie par le mini-service (chemin relatif à l'origine
 * de la page, la passerelle le route). `options.auth = false` produit une
 * URL SANS jeton (audit passe 3, F-01) : réservé aux contenus
 * exportés/partageables (markdown…), qui ne doivent jamais divulguer le
 * jeton de service.
 */
export function serviceUrl(
  path: string,
  options: { auth?: boolean } = {}
): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  // Route de partage publique : PAS de jeton (le destinataire du lien n'a
  // pas de session — F-13). Toute autre route : jeton en query (?token=),
  // lisible par <img>/<iframe>/window.open qui ne peuvent pas mettre d'en-tête.
  const wantsAuth = options.auth !== false;
  const isShareRoute = clean.startsWith("/share/");
  if (!(SERVICE_TOKEN && wantsAuth && !isShareRoute)) return clean;
  const sep = clean.includes("?") ? "&" : "?";
  return `${clean}${sep}token=${encodeURIComponent(SERVICE_TOKEN)}`;
}

/** Init d'une requête fetch authentifiée vers le mini-service (Bearer). */
export function serviceFetchInit(): RequestInit {
  return SERVICE_TOKEN
    ? { headers: { Authorization: `Bearer ${SERVICE_TOKEN}` } }
    : {};
}
