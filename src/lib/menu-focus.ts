// Focus d'un menu Radix à SA fermeture ((181), 04/12).
//
// Radix rend le focus au déclencheur quand le contenu se ferme (focus scope).
// Un item qui ouvre un champ inline (« Renommer », « Nouveau sous-dossier »)
// voyait donc son autofocus écrasé : le champ restait affiché SANS focus, et
// Échap — écouté par le champ — n'avait aucun effet avant un clic dedans.
//
// Usage : `const { demander, fermer } = useFermetureSansVolDeChamp()`, puis
//   - dans l'item qui ouvre le champ : onClick={() => demander(() => …)}
//   - sur le contenu du menu          : onCloseAutoFocus={fermer}
// Le focus n'est rendu au déclencheur QUE si aucun champ ne naît : le
// comportement Radix d'origine reste donc intact partout ailleurs (archivage,
// suppression, menu d'une conversation…).
import { useCallback, useEffect, useRef } from "react";

/** Focus d'un champ qui vient de NAÎTRE sous un menu Radix.
 *
 *  `autoFocus` seul perd la course : le menu garde un PIÈGE de focus
 *  (FocusScope `trapped`) jusqu'à son démontage complet, et il reprenait le
 *  focus donné au champ ; le champ restait affiché SANS focus et Échap — lu
 *  par le champ — n'avait aucun effet. On repose donc le focus à la fin des
 *  frames suivantes, et on s'arrête dès qu'il tient (jamais de boucle ouverte).
 *  `actif` = le champ existe-t-il ? (composant qui bascule en édition). */
export function useFocusApresFermeture<T extends HTMLElement>(actif = true) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (!actif) return;
    let frames = 0;
    let id = requestAnimationFrame(function essayer() {
      const champ = ref.current;
      if (!champ || document.activeElement === champ) return;
      champ.focus();
      if (++frames < 15) id = requestAnimationFrame(essayer);
    });
    return () => cancelAnimationFrame(id);
  }, [actif]);
  return ref;
}


export function useFermetureSansVolDeChamp() {
  const champDemande = useRef(false);

  /** À appeler dans l'item : marque le champ comme attendu, puis ouvre. */
  const demander = useCallback((ouvrir: () => void) => {
    champDemande.current = true;
    ouvrir();
  }, []);

  /** onCloseAutoFocus : laisse Radix rendre le focus, sauf si un champ naît. */
  const fermer = useCallback((event: Event) => {
    if (!champDemande.current) return;
    champDemande.current = false;
    event.preventDefault();
  }, []);

  return { demander, fermer };
}
