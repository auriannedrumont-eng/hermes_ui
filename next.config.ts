import type { NextConfig } from "next";
import { execSync } from "node:child_process";

// §9 (61) — révision git au moment du build, cuite dans le bundle client
// (NEXT_PUBLIC_BUILD_REVISION). L'interface la compare à appRevision du
// hello du service : divergence → bandeau « Recharger la page » (écran
// vieux : onglet ouvert avant une mise à jour, reconnexion socket
// automatique qui masque sinon totalement la nouvelle version).
// Échec silencieux (pas de git, pas de dépôt) : chaîne vide, comparaison
// désactivée côté client — jamais de bandeau sur une supposition.
function buildRevision(): string {
  try {
    const sha = execSync("git rev-parse --short HEAD", {
      stdio: ["ignore", "pipe", "ignore"],
      encoding: "utf8",
    }).trim();
    return /^[0-9a-f]{7,40}$/i.test(sha) ? sha : "";
  } catch {
    return "";
  }
}

// Chemins routés vers le mini-service quand Caddy est absent (Lot 1.4,
// §9 (197)) — MÊMES familles que le Caddyfile (garde de source [197]) :
// la socket vit sur son chemin dédié /socket.io/, les fichiers (pièces
// jointes, artefacts, partages publics, disque, diagnostic) sur le 3004.
// Aucun port ne vient de la requête (l'ancienne étiquette ?XTransformPort=
// est retirée). Next redirige d'abord tout chemin terminé par « / » vers
// sa forme sans barre (308 interne, avant les rewrites) : la forme exacte
// « /socket.io » est donc routée aussi, et le chemin d'arrivée porte
// toujours sa barre finale — ce qu'engine.io attend.
const CHEMIN_SOCKET = "/socket.io";
const FAMILLES_FICHIERS = ["diagnostics", "uploads", "artifacts", "share", "disk"];

const nextConfig: NextConfig = {
  output: "standalone",
  /* config options here */
  /* Le type-check strict s'applique au build (P1 : les erreurs ne passent plus). */
  typescript: {
    ignoreBuildErrors: false,
  },
  reactStrictMode: true,
  devIndicators: false,
  async rewrites() {
    return [
      { source: CHEMIN_SOCKET, destination: `http://127.0.0.1:3003${CHEMIN_SOCKET}/` },
      { source: `${CHEMIN_SOCKET}/:path*`, destination: `http://127.0.0.1:3003${CHEMIN_SOCKET}/:path*` },
      ...FAMILLES_FICHIERS.flatMap((famille) => [
        { source: `/${famille}`, destination: `http://127.0.0.1:3004/${famille}` },
        { source: `/${famille}/:path*`, destination: `http://127.0.0.1:3004/${famille}/:path*` },
      ]),
    ];
  },
  // Inlinée à la compilation : chaque composant client voit la même
  // constante, aucune lecture de processus au runtime.
  env: {
    NEXT_PUBLIC_BUILD_REVISION: buildRevision(),
  },
};

export default nextConfig;
