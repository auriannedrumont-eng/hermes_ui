// Diagnostic F-14 : pourquoi le sélecteur n'apparaît pas après régénération.
import { chromium } from "playwright";
import type { ConsoleMessage, Page } from "playwright";

/** État partagé des étapes du diagnostic : créé dans main, muté par référence. */
interface DiagCtx {
  consoleErrors: string[];
}

/** Handler « console » de la page : note les erreurs (tronquées) dans l'état. */
function noterErreurConsole(ctx: DiagCtx, m: ConsoleMessage): void {
    if (m.type() === "error") ctx.consoleErrors.push(m.text().slice(0, 200));
}

/** Exécutée DANS la page (sérialisée par Playwright) : ne capture rien du module.
 *  La zone de saisie existe et n'est pas désactivée. */
function zoneDeSaisieActive() {
      const el = document.querySelector("textarea");
      return el && !el.hasAttribute("disabled");
}

/** Exécutée DANS la page (sérialisée par Playwright) : ne capture rien du module.
 *  Le statut de réflexion n'est plus affiché (fin du tour). */
function statutReflechitAbsent() {
    return !document.body.textContent?.includes("Hermes réfléchit");
}

/** Exécutée DANS la page (sérialisée par Playwright) : ne capture rien du module.
 *  Tous les boutons « régénérer » et leurs attributs. */
function lireBoutonsRegenerer() {
    const out: Array<Record<string, string | null>> = [];
    for (const b of Array.from(document.querySelectorAll("button"))) {
      const hay = ((b.textContent ?? "") + (b.getAttribute("aria-label") ?? "") + (b.title ?? "")).toLowerCase();
      if (hay.includes("régén")) {
        out.push({
          text: (b.textContent ?? "").trim().slice(0, 30) || null,
          aria: b.getAttribute("aria-label"),
          title: b.title || null,
        });
      }
    }
    return out;
}

/** Exécutée DANS la page (sérialisée par Playwright) : ne capture rien du module.
 *  État du fil après régénération : ratio, navigation, erreur, queue du journal. */
function releverEtatVersions() {
  return ({
    hasRatio: document.body.textContent?.includes("/2") ?? false,
    prevBtns: document.querySelectorAll('button[aria-label="Version précédente"]').length,
    errorRow: document.body.textContent?.includes("Réessayer") ?? false,
    logTail: (document.querySelector('[role="log"]')?.textContent ?? "").slice(-200),
  });
}

/** Ouvre la page, pose la question et attend la fin du tour. */
async function ouvrirEtLancerTour(page: Page): Promise<void> {
  await page.goto("http://127.0.0.1:81/", { waitUntil: "networkidle" });
  await page.waitForFunction(
    zoneDeSaisieActive,
    undefined,
    { timeout: 20000 }
  );

  await page.fill("textarea", "Réponds en une phrase : capitale du Portugal ?");
  await page.keyboard.press("Enter");
  // Attend la fin du tour : plus de statut « réfléchit »
  await page.waitForFunction(
    statutReflechitAbsent,
    undefined,
    { timeout: 90000 }
  );
  await page.waitForTimeout(800);
}

/** Relève les boutons régénérer, clique le dernier, attend la fin du nouveau tour. */
async function cliquerRegenerer(page: Page): Promise<void> {
  // Cherche TOUS les boutons régénérer et leurs attributs
  const regenInfo = await page.evaluate(lireBoutonsRegenerer);
  console.log("boutons régénérer:", JSON.stringify(regenInfo));

  await page.screenshot({ path: "/tmp/qa-hermes/diag-1-apres-tour.png" });

  // Clic par aria-label précis si présent, sinon texte
  const target = page.locator('button[aria-label="Régénérer"]').last();
  if ((await target.count()) === 0) await page.locator('button:has-text("Régénérer")').last().click();
  else await target.click({ force: true });
  console.log("clic régénérer effectué");

  // Attend la fin du nouveau tour (retour au calme)
  await page.waitForFunction(
    statutReflechitAbsent,
    undefined,
    { timeout: 120000 }
  );
  await page.waitForTimeout(1000);
  await page.screenshot({ path: "/tmp/qa-hermes/diag-2-apres-regen.png" });
}

/** Relève l'état du fil après régénération et affiche le bilan. */
async function lireEtat(page: Page, ctx: DiagCtx): Promise<void> {
  const state = await page.evaluate(releverEtatVersions);
  console.log("état:", JSON.stringify(state, null, 1));
  console.log("erreurs console:", ctx.consoleErrors.slice(0, 5));
}

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const ctx: DiagCtx = { consoleErrors: [] };
  page.on("console", (m) => noterErreurConsole(ctx, m));
  await ouvrirEtLancerTour(page);
  await cliquerRegenerer(page);
  await lireEtat(page, ctx);

  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
