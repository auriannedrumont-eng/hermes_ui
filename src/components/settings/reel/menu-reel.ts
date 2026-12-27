// Le menu réel du rail (`MenuParametres`), depuis la liste des entrées (entrees.ts) : Hermes seule
// en tête, puis les ajouts (Skills, Providers, Tools & extensions), puis l'application — dans
// l'ordre du rail de l'aperçu. Dix entrées : Presets n'y est plus (écran de Conversations ›
// Models & prompts). La bibliothèque dessine ce menu (rail, sélecteur étroit, loupe) ; rien ici ne
// se voit.
import type { MenuParametres } from "@/app/parametres-apercu/source";
import { SECTIONS, type Famille } from "@/components/settings/entrees";

/** Les entrées d'une famille, dans l'ordre de la liste, sous la forme du menu de la bibliothèque. */
function entreesDe(famille: Famille) {
  return SECTIONS.filter((section) => section.famille === famille).map(({ id, icon, label }) => ({
    id,
    icon,
    label,
  }));
}

export const MENU_REEL: MenuParametres = {
  hermes: entreesDe("hermes")[0],
  ajouts: entreesDe("addons"),
  application: entreesDe("application"),
};
