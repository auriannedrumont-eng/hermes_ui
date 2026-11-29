// QA DOM de la sidebar ((121), 29/11 — contrat de la refonte (115)) : l'arbre
// des dossiers, la recherche, le repli, l'archivage et le masquage se
// vérifient sur le RENDU RÉEL, avec des données semées par socket (comme le
// ferait l'utilisatrice) puis supprimées. Prérequis : pile complète en marche
// (interface 81 via Caddy, mini-service 3003) et jeton de service (qa-socket).
// Le navigateur est celui déjà installé (qa-navigateur) : aucun téléchargement.
import { io } from "socket.io-client";
import { authService } from "./qa-socket";
import { lancerNavigateur } from "./qa-navigateur";

const BASE = process.env.BASE_URL ?? "http://localhost:81/";
const SOCKET_URL = process.env.SOCKET_URL ?? "http://localhost:3003";
const MARK = "qa-f59";
const DOSSIER = `Contrats ${MARK}`;
const SOUS = `Signature ${MARK}`;
const RECHERCHE =
  'input[aria-label="Rechercher dans les dossiers, les conversations et les messages"]';

let failures = 0;
function check(label: string, ok: boolean, extra = "") {
  if (ok) console.log(`OK  ${label}${extra ? ` — ${extra}` : ""}`);
  else {
    failures++;
    console.log(`ÉCHEC  ${label}${extra ? ` — ${extra}` : ""}`);
  }
}

function emit(socket: ReturnType<typeof io>, event: string, payload?: unknown): Promise<any> {
  return new Promise((resolve) => {
    if (payload === undefined) socket.emit(event, (res: any) => resolve(res ?? {}));
    else socket.emit(event, payload, (res: any) => resolve(res ?? {}));
  });
}

async function connecter(): Promise<ReturnType<typeof io>> {
  const socket = io(SOCKET_URL, { transports: ["websocket"], ...authService() });
  await new Promise<void>((resolve, reject) => {
    socket.on("connect", () => void resolve());
    socket.on("connect_error", (e: Error) => reject(e));
    setTimeout(() => reject(new Error("socket timeout")), 15000);
  });
  return socket;
}

/** Supprime tout dossier de QA restant (jamais les données réelles). */
async function nettoyer() {
  const socket = await connecter();
  const liste = (await emit(socket, "projects:list")).projects ?? [];
  for (const p of liste) {
    if (typeof p.name === "string" && p.name.includes(MARK)) {
      await emit(socket, "projects:delete", { id: p.id });
    }
  }
  const restants = ((await emit(socket, "projects:list")).projects ?? []).filter((p: any) =>
    String(p.name).includes(MARK)
  ).length;
  socket.close();
  check("nettoyage : aucun dossier de QA restant", restants === 0, `${restants} restant(s)`);
}

async function main() {
  await nettoyer();

  // ── 0. Préparation : un dossier, une conversation nommée dedans ───────
  const socket = await connecter();
  const seme = await emit(socket, "projects:create", { name: DOSSIER });
  const dossierId: string = seme.project?.id ?? "";
  check("préparation : dossier semé", !!dossierId, dossierId);
  const conv = await emit(socket, "conversations:create", {});
  await emit(socket, "conversations:move", {
    id: conv.conversation.id,
    projectId: dossierId,
  });
  await emit(socket, "conversations:rename", {
    id: conv.conversation.id,
    title: `Contrat du bail ${MARK}`,
  });
  socket.close();

  const browser = await lancerNavigateur();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  try {
    await page.goto(BASE, { waitUntil: "networkidle" });
    await page.waitForTimeout(2000);

    // ── 1. En-tête : marque, recherche en haut, deux actions d'icône ─────
    const corps = await page.locator("body").innerText();
    check("en-tête : sous-titre de marque", /Web · Nous Research/.test(corps));
    const champ = page.locator(RECHERCHE).first();
    const section = page.getByText("Dossiers", { exact: true }).first();
    const yChamp = (await champ.boundingBox())?.y ?? 1e6;
    const ySection = (await section.boundingBox())?.y ?? -1e6;
    check(
      "recherche AU-DESSUS de la liste",
      yChamp < ySection,
      `${Math.round(yChamp)} < ${Math.round(ySection)}`
    );

    const plus = page.locator('button[aria-label="Nouvelle conversation"]').first();
    const lier = page.locator('button[aria-label="Lier un dossier du disque"]').first();
    check("action « nouvelle conversation » dans l'en-tête", (await plus.count()) === 1);
    check("action « lier un dossier » dans l'en-tête", (await lier.count()) === 1);
    const largeurPlus = (await plus.boundingBox())?.width ?? 999;
    check(
      "F-62 : action en icône, pas en gros bouton",
      largeurPlus < 40,
      `${Math.round(largeurPlus)} px`
    );

    // ── 2. Arbre : dossier semé, déplié, compteur juste ─────────────────
    const chevron = page.locator(`button[aria-label="Replier ${DOSSIER}"]`).first();
    check("dossier semé visible et déplié", (await chevron.count()) === 1);
    const ligne = page.locator(`#dossier-${dossierId}`).first();
    check("compteur du dossier = 1", (await ligne.innerText()).includes("1"));
    check(
      "conversation du dossier visible",
      /Contrat du bail qa-f59/.test(await page.locator("body").innerText())
    );

    // ── 3. Menu : 5 entrées, sous-dossier en tête ───────────────────────
    await page.locator(`button[aria-label="Options pour ${DOSSIER}"]`).first().click();
    await page.waitForTimeout(300);
    const items = await page.getByRole("menuitem").allInnerTexts();
    check("menu : 5 entrées", items.length === 5, items.join(" | ").slice(0, 90));
    check(
      "menu : « Nouveau sous-dossier » en tête",
      /sous-dossier/i.test(items[0] ?? ""),
      items[0] ?? ""
    );
    await page.getByRole("menuitem", { name: /Nouveau sous-dossier/i }).click();
    await page.waitForTimeout(300);
    const champSous = page.locator('input[aria-label="Nom du nouveau sous-dossier"]').first();
    check("champ inline de création", (await champSous.count()) === 1);
    await champSous.fill(SOUS);
    await champSous.press("Enter");
    await page.waitForTimeout(1200);

    // ── 4. Sous-dossier : indenté, menu SANS « nouveau sous-dossier » ───
    // Un sous-dossier VIDE n'a pas de chevron (rien à replier) : on le repère
    // par son nom, pas par un bouton de repli.
    const nomSous = page.getByText(SOUS, { exact: true }).first();
    check("sous-dossier créé et visible", (await nomSous.count()) === 1);
    const xSous = (await nomSous.boundingBox())?.x ?? 0;
    const nomRacine = page.getByText(DOSSIER, { exact: true }).first();
    const xRacine = (await nomRacine.boundingBox())?.x ?? 0;
    check(
      "sous-dossier indenté sous son parent",
      xSous > xRacine,
      `+${Math.round(xSous - xRacine)} px`
    );
    await page.locator(`button[aria-label="Options pour ${SOUS}"]`).first().click();
    await page.waitForTimeout(300);
    const itemsSous = await page.getByRole("menuitem").allInnerTexts();
    check(
      "F-59 : pas de sous-sous-dossier au menu",
      !itemsSous.some((t) => /sous-dossier/i.test(t)),
      itemsSous.join(" | ").slice(0, 80)
    );
    await page.keyboard.press("Escape");

    // ── 5. Doublon de nom refusé, champ maintenu ────────────────────────
    await page.locator(`button[aria-label="Options pour ${DOSSIER}"]`).first().click();
    await page.waitForTimeout(300);
    await page.getByRole("menuitem", { name: /Nouveau sous-dossier/i }).click();
    await page.waitForTimeout(300);
    const champDup = page.locator('input[aria-label="Nom du nouveau sous-dossier"]').first();
    await champDup.fill(SOUS.toUpperCase());
    await champDup.press("Enter");
    await page.waitForTimeout(900);
    check(
      "doublon de nom refusé, champ maintenu",
      (await page.locator('input[aria-label="Nom du nouveau sous-dossier"]').count()) === 1
    );
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);

    // ── 6. Repli / dépliage du dossier ──────────────────────────────────
    await chevron.click();
    await page.waitForTimeout(400);
    check(
      "repli : sous-dossier masqué",
      (await page.locator(`button[aria-label="Déplier ${DOSSIER}"]`).count()) === 1
    );
    check(
      "repli : conversations masquées",
      !/Contrat du bail qa-f59/.test(await page.locator("body").innerText())
    );
    await page.locator(`button[aria-label="Déplier ${DOSSIER}"]`).first().click();
    await page.waitForTimeout(400);
    check(
      "dépliage : contenu revenu",
      (await page.locator(`button[aria-label="Replier ${DOSSIER}"]`).count()) === 1
    );

    // ── 7. Recherche : le dossier trouvé ramène à l'arbre ───────────────
    await champ.fill("Contrats");
    await page.waitForTimeout(900);
    check(
      "recherche : le dossier apparaît",
      /Contrats qa-f59/.test(await page.locator("body").innerText())
    );
    await page.getByRole("button", { name: DOSSIER, exact: true }).first().click();
    await page.waitForTimeout(600);
    check("clic sur un résultat : recherche vidée", (await champ.inputValue()) === "");
    check(
      "clic sur un résultat : dossier à l'écran",
      (await page.locator(`#dossier-${dossierId}`).count()) === 1
    );

    // ── 8. Archivage puis restauration ──────────────────────────────────
    await page.locator(`button[aria-label="Options pour ${DOSSIER}"]`).first().click();
    await page.waitForTimeout(300);
    await page.getByRole("menuitem", { name: /Archiver le dossier/i }).click();
    await page.waitForTimeout(1200);
    check(
      "archivé : sorti des dossiers",
      (await page.locator(`#dossier-${dossierId}`).count()) === 0
    );
    check(
      "archivé : section Archives visible",
      /Archives/.test(await page.locator("body").innerText())
    );
    const restaurer = page
      .locator(`button[aria-label="Désarchiver le dossier ${DOSSIER}"]`)
      .first();
    check("archivé : ligne dans les Archives", (await restaurer.count()) === 1);
    await restaurer.click();
    await page.waitForTimeout(1200);
    check(
      "restauré : revenu dans les dossiers",
      (await page.locator(`#dossier-${dossierId}`).count()) === 1
    );

    // ── 9. Masquage / réaffichage de la sidebar (F-61) ──────────────────
    await page.locator('button[aria-label="Masquer la sidebar"]').first().click();
    await page.waitForTimeout(800);
    check("sidebar masquée", !(await champ.isVisible()));
    await page.locator('button[aria-label="Afficher la sidebar"]').first().click();
    await page.waitForTimeout(800);
    check("sidebar réaffichée", await champ.isVisible());
  } catch (err) {
    check("scénario complet", false, String(err).slice(0, 140));
  } finally {
    await browser.close();
  }

  await nettoyer();
  console.log(
    failures === 0
      ? "\nSUCCÈS — QA DOM de la sidebar validée"
      : `\n${failures} échec(s) — QA DOM de la sidebar incomplète`
  );
  process.exit(failures === 0 ? 0 : 1);
}

void main();
