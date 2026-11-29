// Unicité du nom d'un dossier parmi ses FRÈRES ((119), 29/11) : deux dossiers
// du même nom au même niveau rendent la sidebar illisible et le glisser
// ambigu. Module PUR, sans dépendance : le service l'appelle à la création et
// au renommage, la suite de tests l'éprouve directement.
import type { Project } from "./types";

/**
 * Nom déjà pris par un frère ? Comparaison sans casse ni espaces (un nom de
 * dossier Windows est insensible à la casse). Les frères archivés ne comptent
 * pas : ils ne sont pas affichés. `ignorerId` sert au renommage (un dossier ne
 * se compare pas à lui-même). Rend le nom du frère en conflit, ou null.
 */
export function nomDejaPris(
  projects: Project[],
  name: string,
  parentId: string | null,
  ignorerId?: string
): string | null {
  const cible = name.trim().toLocaleLowerCase("fr");
  if (!cible) return null;
  const frere = projects.find(
    (p) =>
      p.id !== ignorerId &&
      !p.archived &&
      (p.parentId ?? null) === (parentId ?? null) &&
      p.name.trim().toLocaleLowerCase("fr") === cible
  );
  return frere ? frere.name : null;
}
