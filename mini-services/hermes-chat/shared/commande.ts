// Règle partagée front ↔ service (26/12, commandes) : ce qui fait qu'un
// message est une COMMANDE « /… » pour le moteur. La barre d'envoi s'en sert
// pour son indice, le service (commandes.ts) pour router vers `slash.exec`.
// Une seule maison pour la règle : elle ne peut pas diverger d'un côté.

/** Texte envoyé → commande (texte brut, trimé), ou null si ce n'en est pas
 *  une : « / » puis une lettre, en tête du texte. Un « // » ou un « / »
 *  seul n'est pas une commande. */
export function texteCommande(texte: string): string | null {
  const brut = texte.trim();
  return /^\/[A-Za-z]/.test(brut) ? brut : null;
}

/** Mot-commande sans le « / » — pour les libellés (« /status… »). */
export function nomCommande(commande: string): string {
  return commande.slice(1).split(/\s+/, 1)[0];
}
