// Dossier de banc — prérequis des tests à base jetable.
//
// Règle ((127)) du service : la PREMIÈRE conversation d'une base neuve doit
// être rangée (« Choisissez d'abord un dossier par défaut dans Paramètres →
// Interface — la première conversation doit être rangée »). Un banc qui part
// d'une base vierge doit donc créer un dossier AVANT tout
// `conversations:create`, exactement comme le ferait l'utilisatrice.
//
// Les tests qui ne surchargent pas HERMES_CHAT_DB lisent la base de dev (déjà
// peuplée) et ne voient jamais cette règle : c'est ce qui a laissé les bancs
// isolés rouges sans que la cause soit lue.

/** Crée un dossier de banc et rend son identifiant. Échoue franchement si le
 *  service refuse — un banc qui continue sans dossier masquerait la cause. */
export function creerDossierDeBanc(socket: {
  emit: (event: string, payload: unknown, cb: (res: unknown) => void) => void;
}, nom = "Dossier de banc"): Promise<string> {
  return new Promise((resolve, reject) => {
    const minuteur = setTimeout(
      () => reject(new Error("projects:create sans réponse (5 s)")),
      5000,
    );
    socket.emit("projects:create", { name: nom }, (res: unknown) => {
      clearTimeout(minuteur);
      const id = (res as { project?: { id?: string } } | null)?.project?.id;
      if (!id) {
        reject(new Error(`dossier de banc non créé : ${JSON.stringify(res)}`));
        return;
      }
      resolve(id);
    });
  });
}
