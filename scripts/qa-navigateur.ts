// Lancement du navigateur pour les QA ((121), 29/11) : les scripts appelaient
// `chromium.launch()` et exigeaient le binaire téléchargé par Playwright —
// absent sur cette machine (150 Mo à récupérer pour rien). On réutilise un
// Chromium DÉJÀ installé : Edge (présent sur Windows 10/11) via `channel`,
// sinon Brave, sinon le binaire Playwright s'il existe.
import { existsSync } from "node:fs";
import { chromium, type Browser } from "playwright";

const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const BRAVE = "C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe";

export async function lancerNavigateur(headless = true): Promise<Browser> {
  // 1. un Chromium déjà présent sur la machine
  if (existsSync(EDGE)) return chromium.launch({ channel: "msedge", headless });
  if (existsSync(BRAVE)) return chromium.launch({ executablePath: BRAVE, headless });
  // 2. sinon le binaire Playwright (échoue avec un message clair s'il manque)
  return chromium.launch({ headless });
}
