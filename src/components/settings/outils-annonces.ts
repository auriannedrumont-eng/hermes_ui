// Ce que les blocs fermés de « Tools & extensions » annoncent (report de la
// maquette, chantier 4 lot 1 — DESIGN-EPURE §84). Pur, sans React : l'épreuve
// scripts/test-outils-extensions.ts juge ces fonctions seules.
import type { ExtensionView, HookMoteur } from "@/lib/chat-types";

/** « Add a repository or server » : rien au repos, « N tools added » après le
 *  geste — le compte est celui de la liste RÉELLE des ajouts du service. */
export function annonceDepots(extensions: Pick<ExtensionView, "id">[] | undefined): string | undefined {
  const n = extensions?.length ?? 0;
  return n === 0 ? undefined : `${n} tool${n > 1 ? "s" : ""} added`;
}

/** Les trois blocs de clés du moteur : leur compte de réglages, fixe (le
 *  moteur les rend toutes, à leur défaut tant que rien n'est écrit). */
export const COMPTE_MCP = "2 settings";
export const COMPTE_PLUGINS = "6 settings";
export const COMPTE_HOOKS = "1 setting";

/** La ligne « Event hooks » : rien au repos, « N hooks added » ensuite. */
export function annonceHooks(hooks: HookMoteur[] | undefined): string | undefined {
  const n = hooks?.length ?? 0;
  return n === 0 ? undefined : `${n} hook${n > 1 ? "s" : ""} added`;
}

/** Le pluriel d'un compte, à l'anglaise. */
export function pluriel(n: number, mot: string): string {
  return `${n} ${mot}${n > 1 ? "s" : ""}`;
}
