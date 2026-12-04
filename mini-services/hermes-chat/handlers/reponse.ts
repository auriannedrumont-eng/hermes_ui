// Réponse socket.io — l'émetteur reçoit `data` s'il a passé un callback (le
// « cb facultatif » de tous les handlers du service), rien sinon. UNE seule
// vérité pour l'idiome `if (typeof cb === "function") cb(...)` recopié dans
// tous les registres (audit CRAP 2026-11, P5-a ; la copie privée vivait dans
// conversations.ts) ; les formes à repli `else socket.emit(...)` ou à
// évaluation différée restent explicites.

/** Rend `data` au callback de l'émetteur quand il en a fourni un. */
export function repondre(
  cb: ((data: unknown) => void) | undefined,
  data: unknown,
): void {
  if (typeof cb === "function") cb(data);
}
