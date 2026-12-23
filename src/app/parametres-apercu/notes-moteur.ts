// Les notes de la dernière version publiée du moteur, MOT POUR MOT : le corps brut de la release
// GitHub v1.0.8 (2026-12-20), coupé à 4 000 signes comme le fait le service
// (agent-motor.ts, `notes`), ses lignes vides retirées — ce que la vraie carte montre, Markdown compris.
// Relu le 23/12/2026.
export const VERSION_PUBLIEE_NOM = "Hermes Agent v1.0.8";
export const VERSION_PUBLIEE_LIEN = "https://github.com/NousResearch/hermes-agent/releases/tag/v1.0.8";
export const NOTES_PUBLIEE: string[] = [
  "# Hermes Agent v1.0.8",
  "**Release Date:** December 19, 2026",
  "> This patch rolls up 416 PRs merged since v1.0.7 for the CLI, desktop apps, Microsoft Store, Docker and Hermes Cloud. Full curated notes follow in v1.1.0.",
  "<!-- HERMES_BUILDS_TABLE -->",
  "## Desktop downloads",
  "| Platform | Installer |",
  "|---|---|",
  "| macOS · Apple Silicon | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.0.8/HermesBundled-1.0.8-mac-arm64.dmg) |",
  "| Windows · Universal | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.0.8/HermesBundled-2026.8478.2506.0-win.msixbundle) |",
  "| Windows · x64 | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.0.8/HermesBundled-1.0.8-win-x64.msixbundle) |",
  "| Windows · ARM64 | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.0.8/HermesBundled-1.0.8-win-arm64.msixbundle) |",
  "| Linux · x64 | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.0.8/HermesBundled-1.0.8-linux-x86_64.AppImage) |",
  "| Linux · ARM64 | [Download](https://hermes-assets.nousresearch.com/releases/tag/rc.1-v1.0.8/HermesBundled-1.0.8-linux-arm64.AppImage) |",
  "<!-- /HERMES_BUILDS_TABLE -->",
  "## About this release",
  "Measured at commit `a6a705983d77`, the window since v1.0.7 contains **2,058 non-merge commits** across **2,159 changed files** (+121,288 / −20,507), **416 merged PRs** and **154 closed issues**.",
  "You can share projects across agents, preview custom accent colors during setup, tint Desktop backgrounds with your accent, and copy agents to a Cloud machine alongside the agents already there. Scheduled jobs can opt into staggered start times, webhooks can queue distinct events for a single run, and shell hooks can wake idle sessions. This patch also speeds up CLI streaming, session search and resuming compressed chats.",
  "**Full curated release notes for this window ship with v1.1.0**, covering everything since v1.0.0, including highlights and contributor credits.",
  "## Updating",
  "- **CLI:** Run `hermes update` or re-run the installer.",
  "- **Docker / Hermes Cloud:** Pull `nousresearch/hermes-agent:stable` (or `:latest`) and recreate the container.",
  "- **Desktop:** Use the in-app updater or download a build above. Microsoft Store installs update through the Store.",
  "**Full Changelog:** [v1.0.7...v1.0.8](https://github.com/NousResearch/hermes-agent/compare/v1.0.7...v1.0.8)",
  "> [!NOTE]",
  "> Published with auto-waived test: `Full CI pipeline / Desktop core E2E / Desktop core E2E (Linux, 1/10)` (failed in [the release run](https://github.com/NousResearch/hermes-agent/actions/runs/50592565099); accepted at publish)",
  "> Published with auto-waived test: `Full CI pipeline / Desktop core E2E / Desktop core E2E (Linux, 10/10)` (failed in [the release run](https://github.com/NousResearch/hermes-agent/actions/runs/50592565099); accepted at publish)",
  "> Published with auto-waived test: `Full CI pipeline / Desktop core E2E / Desktop core E2E (Linux, 3/10)` (failed in [the release run](https://github.com/NousResearch/hermes-agent/actions/runs/50592565099); accepted at publish)",
  "> Published with auto-waived test: `Full CI pipeline / Desktop core E2E / Desktop core E2E (Linux, 6/10)` (failed in [the release run](https://github.com/NousResearch/hermes-agent/actions/runs/50592565099); accepted at publish)",
  "> Published with auto-waived test: `Full CI pipeline / Desktop core E2E / Desktop core E2E (Linux, 9/10)` (failed in [the release run](https://github.com/NousResearch/hermes-agent/actions/runs/50592565099); accepted at publish)",
];

/** Une ligne de notes, dite proprement : plus de marques Markdown — un titre perd son « # », un gras ses
 *  astérisques, un lien son adresse, une ligne de tableau ses barres ; les marqueurs (commentaire HTML,
 *  ligne de séparation, « [!NOTE] ») ne disent rien. C'est ce que l'application devra rendre au report
 *  (DESIGN-EPURE §66) : aujourd'hui sa carte montre le Markdown brut. */
export function sansMarkdown(ligne: string): string {
  if (/^(<!--.*-->|\|?[\s|:-]+\|?|\[![A-Z]+\])$/.test(ligne.trim())) return "";
  if (ligne.startsWith("|")) {
    return ligne
      .trim()
      .replace(/^\||\|$/g, "")
      .split("|")
      .map((cellule) => sansMarkdown(cellule.trim()))
      .filter(Boolean)
      .join(" — ");
  }
  return ligne
    .replace(/^>\s?/, "")
    .replace(/^#+\s*/, "")
    .replace(/^- /, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .trim();
}

/** Les notes telles que l'écran les montre : le titre de la release, sa date, son résumé (entier), la suite. */
export const NOTES_PUBLIEES_PROPRES = (() => {
  const [, date, resume, ...suite] = NOTES_PUBLIEE.map(sansMarkdown);
  return { date: date.replace(/^Release Date:\s*/, "Released "), resume: resume ?? "", reste: suite.filter(Boolean) };
})();
