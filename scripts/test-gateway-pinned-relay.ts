// Test de régression Lot 1 — passerelle Caddy figée (audit L1-1, correctif
// 1.4, refonte « chemin dédié socket.io » §9 (197)) : l'ancien relais
// ?XTransformPort=<n'importe quel port> permettait à une page web de pivoter
// vers un service local via la passerelle. Le Caddyfile route désormais par
// CHEMIN uniquement — /socket.io/* → 3003 (socket), /diagnostics, /uploads,
// /artifacts, /share, /disk → 3004 (fichiers) — et écoute la boucle locale
// seulement.
//
// Monte la vraie pile : mini-service sur 3003/3004 (l'instance déjà à
// l'écoute — dev ou pile du lanceur — est réutilisée, sinon une copie est
// démarrée), serveur pivot factice sur 9050, Caddy sur le Caddyfile généré
// comme le fait le lanceur (remplacement des ports).
//   1. /socket.io/ via passerelle, SANS étiquette → handshake OK (3003)
//   2. /diagnostics via passerelle → répond par le 3004 : 200, ou 401
//      « Jeton de service requis » quand le service porte un jeton ; la
//      racine / ne rend PLUS de handshake
//   3. l'ancien pivot : /?XTransformPort=9050 → PAS relayé (corps du pivot
//      absent) ; /socket.io/?XTransformPort=9050 → handshake quand même
//      (l'étiquette est ignorée, le chemin décide)
//   4. sans chemin de service → handle interface (502 attendu ici, pas d'UI)
//   5. la passerelle n'est pas joignable hors de la boucle locale (bind)
//
// SKIP (exit 42) si caddy est absent — la suite reste verte sans lui.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { networkInterfaces, tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const GW = 8181;
const PIVOT = 9050;
const HANDSHAKE = "/socket.io/?EIO=4&transport=polling";

let failures = 0;
function check(label: string, ok: boolean, extra = "") {
  console.log(`  ${ok ? "OK" : "ÉCHEC"}  ${label}${extra ? ` — ${extra}` : ""}`);
  if (!ok) failures++;
}

/** Une réponse est-elle une poignée de main engine.io (sid rendu) ? */
async function estHandshake(res: Response): Promise<boolean> {
  return res.status === 200 && (await res.text()).includes("\"sid\"");
}

/** Le caddy portable du lanceur (tools/caddy), sinon celui du PATH. */
function trouverCaddy(): string {
  const local = join(ROOT, "tools", "caddy", process.platform === "win32" ? "caddy.exe" : "caddy");
  if (existsSync(local)) return local;
  const quel = spawnSync(process.platform === "win32" ? "where" : "which", ["caddy"]);
  return quel.stdout?.toString().trim().split(/\r?\n/)[0] ?? "";
}

async function waitHttp(url: string, tries = 40): Promise<Response | null> {
  for (let i = 0; i < tries; i++) {
    try {
      return await fetch(url);
    } catch {
      await new Promise((r) => setTimeout(r, 250));
    }
  }
  return null;
}

/** Le Caddyfile du dépôt, ports passerelle/interface remplacés comme le
 *  font les lanceurs. Admin endpoint coupé : le Caddy de la pile vivante
 *  tient déjà 127.0.0.1:2019. */
async function caddyfileDeTest(dossier: string): Promise<string> {
  const tpl = await (await fetch(new URL("../Caddyfile", import.meta.url))).text();
  const motif = "http://127.0.0.1:81, http://localhost:81 {";
  if (!tpl.includes(motif)) throw new Error("Caddyfile : motif du lanceur introuvable");
  const cf = join(dossier, "Caddyfile");
  writeFileSync(
    cf,
    "{\n\tadmin off\n}\n" +
      tpl
        .replace(motif, `http://127.0.0.1:${GW}, http://localhost:${GW} {`)
        .replace("localhost:3000", "localhost:3900"),
  );
  return cf;
}

/** Le service sur 3003/3004 s'il écoute déjà, sinon une copie jetable. */
async function serviceOuCopie(): Promise<ReturnType<typeof spawn> | null> {
  if (await waitHttp(`http://127.0.0.1:3003${HANDSHAKE}`)) return null;
  const svc = spawn("bun", ["index.ts"], {
    cwd: join(ROOT, "mini-services", "hermes-chat"),
    env: { ...process.env, HERMES_CHAT_PORT: "3003", HERMES_CHAT_FILES_PORT: "3004" },
    stdio: "ignore",
  });
  if (!(await waitHttp(`http://127.0.0.1:3003${HANDSHAKE}`))) {
    throw new Error("mini-service injoignable sur 3003");
  }
  return svc;
}

async function verifierSocket(gw: number): Promise<void> {
  console.log("[1] la socket, sur son chemin dédié");
  const hs = await fetch(`http://127.0.0.1:${gw}${HANDSHAKE}`);
  check("/socket.io/ via passerelle → handshake OK", await estHandshake(hs), `statut ${hs.status}`);
}

async function verifierFichiers(gw: number): Promise<void> {
  console.log("[2] les fichiers, par leur chemin");
  const diag = await fetch(`http://127.0.0.1:${gw}/diagnostics`);
  const corps = await diag.text();
  const parLe3004 = (diag.status === 200 && corps.includes("\"service\"")) || (diag.status === 401 && corps.includes("Jeton de service requis"));
  check("/diagnostics via passerelle → le 3004 répond (200, ou 401 si jeton)", parLe3004, `statut ${diag.status}`);
  const racine = await fetch(`http://127.0.0.1:${gw}/?EIO=4&transport=polling`);
  check("/ sans chemin de socket → PAS de handshake (la racine n'est plus la socket)",
    !(await estHandshake(racine)), `statut ${racine.status}`);
}

async function verifierAncienRelais(gw: number): Promise<void> {
  console.log("[3] l'ancien relais par étiquette est mort");
  const piv = await fetch(`http://127.0.0.1:${gw}/?XTransformPort=${PIVOT}`);
  check("pivot /?XTransformPort=9050 → PAS relayé", !(await piv.text()).includes("PIVOT-EXPOSE-9050"), `statut ${piv.status}`);
  const piv2 = await fetch(`http://127.0.0.1:${gw}${HANDSHAKE}&XTransformPort=${PIVOT}`);
  check("/socket.io/ avec XTransformPort=9050 → handshake quand même (étiquette ignorée)",
    await estHandshake(piv2), `statut ${piv2.status}`);
}

async function verifierInterface(gw: number): Promise<void> {
  console.log("[4] handle par défaut = interface");
  const ui = await fetch(`http://127.0.0.1:${gw}/`);
  check("sans chemin de service → interface (absente ici → 502)", ui.status !== 200, `statut ${ui.status}`);
}

async function verifierBoucleLocale(gw: number): Promise<void> {
  console.log("[5] bind boucle locale uniquement");
  // Une interface non-loopback : la connexion doit échouer (refus/timeout).
  const ip = Object.values(networkInterfaces())
    .flat()
    .find((n) => n && n.family === "IPv4" && !n.internal)?.address;
  if (!ip) {
    console.log("  (pas d'IP non-loopback détectable — vérification sautée)");
    return;
  }
  let fuite = false;
  try {
    await fetch(`http://${ip}:${gw}/`, { signal: AbortSignal.timeout(3000) });
    fuite = true; // réponse reçue : la passerelle fuit hors boucle
  } catch {
    fuite = false;
  }
  check("passerelle injoignable hors boucle locale (" + ip + ")", !fuite);
}

async function main(caddyPath: string) {
  const tmp = mkdtempSync(join(tmpdir(), "hermes-gw-test-"));
  let svc: ReturnType<typeof spawn> | null = null;
  let caddy: ReturnType<typeof spawn> | null = null;
  const pivot = createServer((_req, res) => {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("PIVOT-EXPOSE-9050");
  });
  pivot.listen(PIVOT, "127.0.0.1");

  try {
    // Caddyfile de test écrit AVANT le lancement de Caddy (un config absent
    // le fait sortir).
    const cf = await caddyfileDeTest(tmp);
    caddy = spawn(caddyPath, ["run", "--config", cf, "--adapter", "caddyfile"], { stdio: "ignore" });
    svc = await serviceOuCopie();
    if (!(await waitHttp(`http://127.0.0.1:${GW}/`))) throw new Error("passerelle Caddy injoignable");
    console.log("• pile prête (service 3003/3004, passerelle " + GW + ", pivot " + PIVOT + ")");
    await verifierSocket(GW);
    await verifierFichiers(GW);
    await verifierAncienRelais(GW);
    await verifierInterface(GW);
    await verifierBoucleLocale(GW);
  } finally {
    caddy?.kill();
    svc?.kill();
    pivot.close();
    rmSync(tmp, { recursive: true, force: true });
  }

  console.log(failures === 0 ? "\nPasserelle figée : 0 échec" : `\nPasserelle figée : ${failures} échec(s)`);
  process.exit(failures === 0 ? 0 : 1);
}

const caddyPath = trouverCaddy();
if (!caddyPath) {
  console.log("SKIP — caddy indisponible sur cette machine, passerelle non testée");
  process.exit(42);
}

main(caddyPath).catch((e) => {
  console.error("Erreur du test :", e);
  process.exit(1);
});
