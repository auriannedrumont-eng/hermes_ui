// Jeton de service pour les scripts QA ((121), 29/11) : le mini-service
// refuse désormais toute connexion socket sans jeton, et les QA dom/visuelles
// se connectaient nues — elles échouaient toutes avec « Jeton de service
// invalide ou manquant ». La précédence est celle du lanceur : variable
// d'environnement d'abord (run-tests.ts la pose), fichier de runtime ensuite.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ici = dirname(fileURLToPath(import.meta.url));

export function jetonService(): string {
  const env = process.env.HERMES_SERVICE_TOKEN?.trim();
  if (env) return env;
  try {
    const fichier = join(ici, "..", "desktop", "runtime", "service-token.env");
    const ligne = readFileSync(fichier, "utf8")
      .split(/\r?\n/)
      .find((l) => l.startsWith("HERMES_SERVICE_TOKEN="));
    return ligne ? ligne.split("=")[1].trim() : "";
  } catch {
    return "";
  }
}

/** Options de connexion socket.io avec le jeton du service. */
export function authService(): { auth: { token: string } } {
  return { auth: { token: jetonService() } };
}
