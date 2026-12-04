// Pilote d'un chat IA web — un processus par tour, UNE ligne JSON sur stdout
// (contrat de la spec §4) :
//   { ok, site, url, text?, files?: [{name, bytes}], refused?, elapsed_s, error }
// Code de sortie 0 si ok, non nul sinon. Tout le journal va sur stderr.
//
// Paramètres : --site <zai|aistudio|gemini-app>,
// --prompt "…" | --prompt-file <chemin>, --out <dossier de sortie> (requis
// dès que le site produit des fichiers), --port <9222>, --timeout <240 s>,
// --profile <user-data-dir>, --browser <chemin>, --idle-min <minutes du
// veilleur>.
// Pas de --mode : la FORME de la réponse est observée dans la page (texte
// stable, ou carte des artefacts posés) — le site décide selon la demande.

import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { CdpPage, closeTarget, findTab, listTargets, newTab, sleep, type TargetInfo } from "./cdp";
import { ensureBrowser, launchWatchdog, touchActivity } from "./browser";
import { DriverLock, type LockInfo } from "./lock";
import { writeGuarded } from "./paths";
import { FICHES, type SiteFiche, type WebchatSiteId } from "./fiches";
import { runAiStudio, runGeminiApp, runZai, type FlowCtx, type FlowResult } from "./flows";

interface Args {
  site: WebchatSiteId;
  prompt: string;
  out: string | null;
  port: number;
  timeoutS: number;
  profile: string;
  browser: string | null;
  idleMin: number;
}

function argOf(flag: string): string | null {
  const i = process.argv.indexOf(flag);
  return i >= 0 && i + 1 < process.argv.length ? process.argv[i + 1] : null;
}

function parseArgs(): Args | { error: string } {
  const site = (argOf("--site") ?? "") as WebchatSiteId;
  if (!FICHES[site]) return { error: `site inconnu : « ${site} » (attendus : zai, aistudio, gemini-app)` };
  let prompt = argOf("--prompt");
  const promptFile = argOf("--prompt-file");
  if (promptFile) {
    try {
      prompt = readFileSync(promptFile, "utf-8");
    } catch (err) {
      return { error: `consigne illisible (${promptFile}) : ${err instanceof Error ? err.message : "erreur"}` };
    }
  }
  if (!prompt || !prompt.trim()) return { error: "consigne manquante (--prompt ou --prompt-file)" };
  const outArg = argOf("--out");
  return {
    site,
    prompt: prompt.trim(),
    out: outArg && outArg.trim() ? resolve(outArg) : null,
    port: Number(argOf("--port") ?? 9222) || 9222,
    timeoutS: Number(argOf("--timeout") ?? 240) || 240,
    profile: argOf("--profile") ?? join(process.cwd(), "webchat-profile"),
    browser: argOf("--browser"),
    idleMin: Number(argOf("--idle-min") ?? 5) || 5,
  };
}

/** Journal vers stderr uniquement — stdout garde le contrat (1 ligne JSON). */
const step = (msg: string) => console.error(`[webchat:${(argOf("--site") ?? "?")}] ${msg}`);

async function main(): Promise<number> {
  const started = Date.now();
  const parsed = parseArgs();
  if ("error" in parsed) {
    console.log(JSON.stringify({ ok: false, error: parsed.error, elapsed_s: 0 }));
    return 2;
  }
  const args = parsed;
  const fiche = FICHES[args.site];
  const finish = (payload: Record<string, unknown>, code: number): number => {
    console.log(
      JSON.stringify({ elapsed_s: Math.round((Date.now() - started) / 100) / 10, ...payload })
    );
    return code;
  };

  // 0. Un site non vérifié est INDISPONIBLE, pas cassé (spec §6).
  if (!fiche.verifie) {
    return finish(
      {
        ok: false,
        site: args.site,
        error:
          `${fiche.label} est indisponible : ses sélecteurs n'ont pas encore été ` +
          `relevés sur la page vivante (fiche verifie=false).`,
      },
      1
    );
  }

  // 1. Verrou mono-pilote — sortie propre en nommant le titulaire (§7.4).
  //    Une erreur disque (dossier/profil inaccessible…) jette : échec JSON
  //    franc, jamais un crash sans ligne de contrat sur stdout.
  const lockPath = join(args.profile, "hermes-pilot.lock");
  const lock = new DriverLock(lockPath);
  let holder: LockInfo | null = null;
  try {
    holder = lock.acquire(args.site, "auto");
  } catch (err) {
    return finish(
      {
        ok: false,
        site: args.site,
        error: err instanceof Error ? err.message : String(err),
      },
      1
    );
  }
  if (holder) {
    return finish(
      {
        ok: false,
        site: args.site,
        error:
          `verrou mono-pilote tenu par un autre pilote (pid ${holder.pid}, site ` +
          `${holder.site}/${holder.mode}, démarré ${holder.startedAt}) — réessayez une fois le tour terminé.`,
      },
      1
    );
  }

  const heartbeat = () => {
    lock.touch();
    touchActivity(args.profile);
  };

  let page: CdpPage | null = null;
  let targetId: string | null = null;
  try {
    const tab = await preparerOnglet({ args, fiche, heartbeat });
    if (!tab?.webSocketDebuggerUrl) {
      throw new Error(`onglet ${fiche.label} introuvable et impossible à créer`);
    }
    targetId = tab.id;
    page = await CdpPage.connect(tab.webSocketDebuggerUrl);
    await page.send("Page.enable");
    heartbeat();

    const flow = await lancerFluxDuSite({ args, fiche, page, heartbeat });

    return livrerResultatPilote({ args, flow, finish });
  } catch (err) {
    return finirSurErreur({ args, err, finish });
  } finally {
    await libererPilote({ args, fiche, page, targetId, lock });
  }
}

/** Cloture d'un tour : UNE ligne JSON sur stdout, puis le code de sortie. */
type FinishFn = (payload: Record<string, unknown>, code: number) => number;

/** Navigateur du profil (lance sinon, veilleur arme), hygiene des onglets, onglet du site retrouve ou cree. */
async function preparerOnglet({ args, fiche, heartbeat }: { args: Args; fiche: SiteFiche; heartbeat: () => void }): Promise<TargetInfo | null> {
    // 2. Le navigateur du profil tourne ; le lancer sinon (et armer le veilleur).
    const ensured = await ensureBrowser({
      port: args.port,
      profileDir: args.profile,
      browserPath: args.browser ?? undefined,
    });
    if (!ensured.up) {
      throw new Error(ensured.error ?? "navigateur de pilotage indisponible");
    }
    launchWatchdog(args.profile, args.idleMin);
    heartbeat();

    // 3. Onglet du site : le retrouver, ou le créer ; n'en garder qu'un
    //    (hygiène : about:blank et doublons fermés par /json/close).
    let targets = await listTargets(args.port);
    for (const t of targets) {
      if ((t.url ?? "") === "about:blank") await closeTarget(args.port, t.id);
    }
    const siteTabs = targets.filter((t) => (t.url ?? "").includes(fiche.onglet_match));
    for (const t of siteTabs.slice(1)) await closeTarget(args.port, t.id);
    targets = await listTargets(args.port);
    let tab = findTab(targets, fiche.onglet_match);
    if (!tab) {
      tab = await newTab(args.port, "about:blank");
    }
  return tab;
}

/** URL d'accueil du site, contexte du flux, flux du site (z.ai, AI Studio ou gemini). */
async function lancerFluxDuSite({ args, fiche, page, heartbeat }: { args: Args; fiche: SiteFiche; page: CdpPage; heartbeat: () => void }): Promise<FlowResult> {
    // 4. URL d'accueil (z.ai : l'ACCUEIL vaut nouvelle tâche — jamais « New
    //    Chat » ; AI Studio : son flux gère lui-même la discussion neuve).
    if (args.site !== "aistudio") {
      await page.navigate(fiche.url_accueil);
    }

    const ctx: FlowCtx = {
      page,
      fiche,
      prompt: args.prompt,
      timeoutMs: args.timeoutS * 1000,
      onStep: step,
      onHeartbeat: heartbeat,
    };
    const flow: FlowResult =
      args.site === "zai"
        ? await runZai(ctx)
        : args.site === "aistudio"
          ? await runAiStudio(ctx)
          : await runGeminiApp(ctx);
  return flow;
}

/** Fichiers produits (gardes de chemin, sorties refusées rapportées) ou texte — la ligne de contrat. */
function livrerResultatPilote({ args, flow, finish }: { args: Args; flow: FlowResult; finish: FinishFn }): number {
    // 9/10. Récupération — la garde de chemin vérifie CHAQUE destination :
    // un nom venu du réseau qui sortirait du dossier est refusé et rapporté.
    // La forme est celle OBSERVÉE dans la page : des fichiers, sinon le texte.
    if (flow.files?.length) {
      if (!args.out) {
        throw new Error("fichiers produites mais aucun dossier de sortie (--out)");
      }
      const { written, refused } = writeGuarded(args.out, flow.files);
      if (written.length === 0) {
        const why = refused[0]?.reason ?? "aucun fichier écrit";
        throw new Error(`aucun fichier écrit — ${why}`);
      }
      for (const r of refused) step(`REFUSÉ ${r.name} : ${r.reason}`);
      return finish(
        {
          ok: true,
          site: args.site,
          url: flow.url,
          files: written.map((w) => ({ name: w.name, bytes: w.bytes })),
          ...(refused.length ? { refused: refused.map((r) => ({ name: r.name, reason: r.reason })) } : {}),
          error: null,
        },
        0
      );
    }
    return finish(
      { ok: true, site: args.site, url: flow.url, text: flow.text, error: null },
      0
    );
}

/** Echec franc : ok:false + message qui dit quoi faire. */
function finirSurErreur({ args, err, finish }: { args: Args; err: unknown; finish: FinishFn }): number {
    // Échec franc : ok:false + message qui dit quoi faire (jamais de succès
    // silencieux, jamais de texte tronqué présenté comme complet).
    return finish(
      {
        ok: false,
        site: args.site,
        error: err instanceof Error ? err.message : String(err),
      },
      1
    );
}

/** Liberation du verrou et fermeture des onglets about:blank sortants (hygiene au mieux). */
async function libererPilote({ args, fiche, page, targetId, lock }: { args: Args; fiche: SiteFiche; page: CdpPage | null; targetId: string | null; lock: DriverLock }): Promise<void> {
    // 11. Libérer le verrou, nettoyer les onglets (about:blank sortants).
    page?.close();
    if (targetId) {
      // L'onglet du site reste ouvert (histoires de session) — seuls les
      // about:blank vides créés pour la navigation sont refermés.
      try {
        const targets = await listTargets(args.port);
        const siteTabs = targets.filter((t) => (t.url ?? "").includes(fiche.onglet_match));
        if (siteTabs.length > 1) {
          for (const t of siteTabs.slice(1)) await closeTarget(args.port, t.id);
        }
      } catch {
        /* hygiène au mieux */
      }
    }
    lock.release();
}

process.on("unhandledRejection", (err) => {
  console.error("[webchat] rejet non géré :", err instanceof Error ? err.message : err);
});

const code = await main();
process.exit(code);
