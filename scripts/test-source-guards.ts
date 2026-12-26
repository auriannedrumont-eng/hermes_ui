// Test de régression Lot 1 — gardes de source (audit L1-2 et L1-5) : deux
// correctifs d'une ligne fragile que la compilation ne détecte pas (le code
// compile même sans l'import — c'était le crash) et que la capture du fil
// d'une autre conversation ne révèle qu'à l'usage.
//   1. webchat/engine.ts importe `resolve` (sinon ReferenceError dès qu'un
//      site piloté produit des fichiers) et s'en sert pour borner le chemin ;
//   2. src/hooks/use-hermes-chat.ts : l'ack de conversations:open compare à
//      activeIdRef AVANT de couper le spinner (sinon navigation A→B→C rapide,
//      l'ack tardif de A écrase le fil de C) ;
//   3. chaque handler stream:*/mode:flow/artifact:* porte la garde
//      activeIdRef — les deltas d'une conversation en vol ne fuient pas dans
//      celle qu'on vient d'ouvrir ;
//   4. use-hermes-chat.ts : onHello compare appRevision du service à
//      BUILD_REVISION (révision cuite au build) et exige les deux côtés
//      présents — l'écran vieux affiche le bandeau « recharger » au lieu
//      de vivre des heures sur l'ancienne interface (§9 (61)) ;
//   5. les deux lanceurs INSTALLENT une copie fraîche officielle de l'agent
//      dans <racine>/hermes-agent et ne déplacent JAMAIS l'hermes existant
//      de l'utilisatrice — décision verrouillée (§9 (63)) : aucun
//      robocopy/robocopy /MOVE côté ps1, plus aucun bloc de rangement
//      (agent_src) côté sh, et l'appel à l'installeur est présent.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..");

let failures = 0;
function check(label: string, ok: boolean, extra = "") {
  console.log(`  ${ok ? "OK" : "ÉCHEC"}  ${label}${extra ? ` — ${extra}` : ""}`);
  if (!ok) failures++;
}

function read(rel: string): string {
  return readFileSync(join(ROOT, rel), "utf8");
}

/** Corps d'une fonction NOMMÉE d'un fichier source : de sa ligne
 *  `function nom(` jusqu'au prochain `function` de premier niveau. Depuis
 *  P4-n les corps de handlers vivent dans des fonctions nommées — une garde
 *  de source doit viser le corps, pas la flèche qui l'appelle. */
function corpsDe(source: string, nom: string): string {
  const debut = source.indexOf(`\nfunction ${nom}(`);
  if (debut < 0) return "";
  const fin = source.indexOf("\nfunction ", debut + 1);
  return source.slice(debut, fin > 0 ? fin : source.length);
}

/** Événements émis par `.emit(...)` dont le DERNIER argument est une fonction
 *  (donc un ack attendu). Lecture par équilibre des parenthèses : un ack peut
 *  s'étaler sur vingt lignes et contenir des chaînes avec des parenthèses. */
function appelsEmitAvecAck(source: string): string[] {
  const events: string[] = [];
  const motif = /\.emit\(/g;
  let m: RegExpExecArray | null;
  while ((m = motif.exec(source)) !== null) {
    let j = m.index + m[0].length;
    let depth = 1;
    while (j < source.length && depth > 0) {
      const c = source[j];
      if (c === "(") depth++;
      else if (c === ")") depth--;
      j++;
    }
    const call = source.slice(m.index, j);
    const args = call.slice(m[0].length);
    if (!/=>|function\s*\(/.test(args)) continue;
    const ev = /\.emit\(\s*"([^"]+)"/.exec(call)?.[1];
    if (ev) events.push(ev);
  }
  return events;
}

async function main() {
  gardeResolveEngine();
  gardeAckOuverture();
  gardeHandlersActifs();
  gardeEcranVieux();
  gardeCopieFraicheAgent();
  gardeMoteurRefus();
  gardeResolutionUnique();
  gardeAgentHorsBuild();
  gardeManifesteSante();
  gardeCoeurVenv();
  gardeFauxPython();
  gardePortabilitePython();
  gardeGitEtNode();
  gardeSessionsLecture();
  gardeBasculeRest();
  gardeRelanceLanceur();
  gardeAllumageAgent();
  gardePthPortable();
  gardeDepsDepot();
  gardeStarterOfficiel();
  gardeCarteCause();
  gardeDepsVerrou();
  gardeUnSeulPython();
  gardeRegardGit();
  gardePreuveDansDejaFait();
  gardeVerrouPythonPortable();
  gardeConstatsRevue();
  gardePasserelleParChemin();
  gardeBrowsingAgent();
  gardeOpencodeAffinite();

  console.log(failures === 0 ? "\nGardes de source : 0 échec" : `\nGardes de source : ${failures} échec(s)`);
  process.exit(failures === 0 ? 0 : 1);
}

/** [1] webchat/engine.ts : import resolve (L1-2) */
function gardeResolveEngine() {
  console.log("[1] webchat/engine.ts : import resolve (L1-2)");
  const engine = read("mini-services/hermes-chat/webchat/engine.ts");
  check("resolve est importé depuis node:path",
    engine.includes(`import { join, resolve } from "node:path"`));
  check("le bornage du chemin utilise resolve(safe)/resolve(path)",
    /resolve\(safe\)\s*!==\s*resolve\(path\)/.test(engine));

}

/** [2] use-hermes-chat.ts : ack conversations:open (L1-5) */
function gardeAckOuverture() {
  console.log("[2] use-hermes-chat.ts : ack conversations:open (L1-5)");
  // Audit CRAP 2026-11 : le câblage socket (onConnect/onHello/onArtifact*/
  // onMessage*…) vit désormais dans use-chat-socket-events.ts, corps verbatim.
  // Vague 3 : le CRUD conversations (create/open/delete/rename/pin/fork/
  // search/move) vit dans use-conversations.ts, corps verbatim — l'ack de
  // conversations:open et ses gardes sont vérifiés LÀ où le handler EST.
  const conversationsHook = read("src/hooks/use-conversations.ts");
  const openIdx = conversationsHook.indexOf('"conversations:open"');
  check("l'ouverture de conversation émet conversations:open", openIdx >= 0);
  // Revue M-8 : le corps de l'ack n'est plus dans la flèche — il vit dans la
  // feuille `surOuverture` (le hook ne fait que déléguer). La garde vise les
  // DEUX maillons, comme [3] : une flèche vidée passerait sinon pour intacte.
  const delegation = conversationsHook.slice(openIdx, openIdx + 400);
  check("l'ack délègue au corps nommé surOuverture", delegation.includes("surOuverture("));
  const ackWindow = corpsDe(conversationsHook, "surOuverture");
  // Fenêtre large : le corps de l'ack porte aussi le re-semis des tours en
  // vol (ré-attache « quitter puis revenir » : contenu accumulé + déroulé
  // multi-voix, ~2 000 car.) — l'invariant vérifié reste la POSITION
  // relative garde → coupure du spinner.
  const guardIdx = ackWindow.indexOf("id !== activeIdRef.current");
  const spinnerIdx = ackWindow.indexOf("setLoadingHistory(false)");
  const gateIdx = ackWindow.indexOf("loadingForRef.current === id");
  check("l'ack porte la garde activeIdRef", guardIdx >= 0);
  // (audit 2026-11-21) la coupure du spinner est ENCADRÉE par la porte
  // loadingForRef : elle ne s'exprime que si l'ack correspond au chargement
  // EN COURS — un ack tardif de A pendant que C charge ne coupe rien.
  // (L'ancien ordre « garde puis coupure » laissait au contraire le
  // squelette collé pour toujours quand A n'était plus active du tout :
  // nouvelle conversation, suppression pendant le chargement.)
  check("la coupure du spinner est gated par loadingForRef (l'ack tardif ne coupe pas le chargement de C)",
    gateIdx >= 0 && spinnerIdx >= 0 && gateIdx < spinnerIdx);
  const seedIdx = ackWindow.indexOf("res.live ?? []");
  check("le re-semis des tours en vol est dans l'ack, derrière la garde (l'ack tardif d'une autre conversation ne sème rien)",
    seedIdx > guardIdx);
  const flowIdx = ackWindow.indexOf("t.modeFlow?.length");
  check("le déroulé multi-voix (modeFlow) est ré-attaché dans l'ack, derrière la garde (le bloc des voix survit à quitter/ revenir)",
    flowIdx > guardIdx);

}

/** [3] handlers stream:* /mode:flow/artifact:* : garde activeIdRef */
function gardeHandlersActifs() {
  const socketEvents = read("src/hooks/use-chat-socket-events.ts");
  console.log("[3] handlers stream:*/mode:flow/artifact:* : garde activeIdRef");
  // Découpage 2026-11 (FORK.md §10) : les handlers stream:*/mode:flow vivent
  // dans use-chat-stream.ts ; les handlers conversationnels (artefacts,
  // messages) suivent le câblage socket dans use-chat-socket-events.ts.
  // P4-n a sorti chaque corps en fonction nommée (ouvrirStream,
  // accumulerDelta, surArtefactDelta…) et la flèche ne fait plus que
  // déléguer : la garde activeIdRef vit dans le CORPS. Les deux maillons
  // sont vérifiés — délégation, puis garde — sinon une flèche vidée
  // passerait pour une garde intacte.
  const streamHook = read("src/hooks/use-chat-stream.ts");
  const gardes: { handler: string; corps: string; fichier: "stream" | "events" }[] = [
    { handler: "onStreamStart", corps: "ouvrirStream", fichier: "stream" },
    { handler: "onStreamDelta", corps: "accumulerDelta", fichier: "stream" },
    { handler: "onStreamReasoning", corps: "accumulerRaisonnement", fichier: "stream" },
    { handler: "onStreamStatus", corps: "poserStatutStream", fichier: "stream" },
    { handler: "onStreamTool", corps: "ajouterEvenementOutil", fichier: "stream" },
    { handler: "onStreamDone", corps: "cloreStream", fichier: "stream" },
    { handler: "onStreamError", corps: "echouerStream", fichier: "stream" },
    { handler: "onModeFlow", corps: "pousserDeroule", fichier: "stream" },
    { handler: "onArtifactDelta", corps: "surArtefactDelta", fichier: "events" },
    { handler: "onArtifactCreated", corps: "surArtefactCree", fichier: "events" },
    { handler: "onArtifactUpdated", corps: "surArtefactMisAJour", fichier: "events" },
    { handler: "onMessageAppended", corps: "surMessageAjoute", fichier: "events" },
    { handler: "onMessagesRemoved", corps: "surMessagesRetires", fichier: "events" },
    { handler: "onMessagesSuperseded", corps: "surMessagesRemplaces", fichier: "events" },
    { handler: "onMessagesRefreshed", corps: "surMessagesRafraichis", fichier: "events" },
  ];
  for (const { handler, corps, fichier } of gardes) {
    const source = fichier === "stream" ? streamHook : socketEvents;
    const i = source.indexOf(`const ${handler} = `);
    const delegue = i >= 0 && source.slice(i, i + 600).includes(`${corps}(`);
    check(`handler ${handler} délègue à ${corps}`, delegue);
    const corpsSrc = corpsDe(source, corps);
    check(`corps ${corps} filtre par activeIdRef`,
      corpsSrc !== "" && corpsSrc.includes("activeIdRef.current"));
  }
}

/** [4] use-chat-socket-events.ts : écran vieux — comparaison révision bundle ↔ service (§9 (61)) */
function gardeEcranVieux() {
  const socketEvents = read("src/hooks/use-chat-socket-events.ts");
  console.log("[4] use-chat-socket-events.ts : écran vieux — comparaison révision bundle ↔ service (§9 (61))");
  const revLib = read("src/lib/build-revision.ts");
  check("BUILD_REVISION est lu depuis NEXT_PUBLIC_BUILD_REVISION",
    revLib.includes("NEXT_PUBLIC_BUILD_REVISION"));
  const helloIdx = socketEvents.indexOf("const onHello = ");
  check("le câblage socket traite le hello", helloIdx >= 0);
  // P4-n : le corps du hello vit dans surHello — la comparaison de révision
  // se vérifie LÀ, plus dans la flèche qui ne fait que déléguer.
  check("onHello délègue à surHello",
    socketEvents.slice(helloIdx, helloIdx + 200).includes("surHello("));
  const helloWindow = corpsDe(socketEvents, "surHello");
  check("surHello compare appRevision à BUILD_REVISION",
    helloWindow.includes("BUILD_REVISION") && helloWindow.includes("appRevision"));
  check("la comparaison exige les deux révisions présentes (jamais de bandeau sur supposition)",
    /if \(BUILD_REVISION && theirs\)/.test(helloWindow));
  check("une révision fermée ne ressuscite pas le bandeau (rediffusion hello)",
    helloWindow.includes("screenOutdatedDismissedRef.current !== theirs"));
  const page = read("src/app/page.tsx");
  check("page.tsx rend le bandeau quand screenOutdated est posé",
    page.includes("chat.screenOutdated") && page.includes("window.location.reload()"));

}

/** [5] lanceurs : copie fraîche de l'agent, jamais de déplacement de l'existant (§9 (63)) */
function gardeCopieFraicheAgent() {
  console.log("[5] lanceurs : copie fraîche de l'agent, jamais de déplacement de l'existant (§9 (63))");
  const ps1 = read("desktop/hermes-ui.ps1");
  const sh = read("desktop/hermes-ui.sh");
  check("ps1 : l'installeur officiel est défini ET appelé au démarrage",
    ps1.includes("function Install-AgentIntoHome") && ps1.includes("\n    Install-AgentIntoHome"));
  check("ps1 : source officielle NousResearch/hermes-agent",
    ps1.includes("https://github.com/NousResearch/hermes-agent"));
  check("ps1 : aucun déplacement de l'hermes existant (robocopy banni)", !ps1.includes("robocopy"));
  check("ps1 : le déplacement (62) est bien retiré", !ps1.includes("Move-AgentIntoHome"));
  check("sh : l'installeur officiel est défini ET appelé au démarrage",
    sh.includes("install_agent_fresh() {") && sh.includes("\n  install_agent_fresh"));
  check("sh : source officielle NousResearch/hermes-agent",
    sh.includes("https://github.com/NousResearch/hermes-agent"));
  check("sh : aucun déplacement de l'agent existant (bloc agent_src supprimé)", !sh.includes("agent_src"));

}

/** [6] moteur : refus AVANT lancement + sondes silencieuses sans fuite (§9 (64)) */
function gardeMoteurRefus() {
  console.log("[6] moteur : refus AVANT lancement + sondes silencieuses sans fuite (§9 (64))");
  const motor = read("mini-services/hermes-chat/agent-motor.ts");
  check("startAgentUpdate : pré-sonde de la passerelle avant tout lancement",
    motor.includes("if (await gatewayPortOpen()) {"));
  check("runLogged : la ligne d'arrêt est gated par quiet (plus de fuite « plus de 4 s »)",
    /if \(!opts\.quiet\) logLine\(deps, `\(arrêté/.test(motor));
  check("runLogged : « commande introuvable » est gated par quiet",
    /if \(!opts\.quiet\) logLine\(deps, `commande introuvable/.test(motor));
  check("verdict/traduction : le refus officiel est reconnu (MOTEUR MAJ REFUSÉ)",
    read("src/components/settings/fil-live.tsx").includes("MOTEUR MAJ REFUSÉ"));

}

/** [7] résolution : UNE SEULE source — la maison, aucun filet (§9 (65)) */
function gardeResolutionUnique() {
  const motor = read("mini-services/hermes-chat/agent-motor.ts");
  console.log("[7] résolution : UNE SEULE source — la maison, aucun filet (§9 (65))");
  // Décision verrouillée : resolveAgentDir ne connaît que
  // <racine interface>/hermes-agent (+ surcharge explicite pour les tests).
  // Aucune mention des anciens secours de (62) : frère, LOCALAPPDATA, ~/.hermes.
  const resolveIdx = motor.indexOf("export function resolveAgentDir");
  const resolveBody = motor.slice(resolveIdx, motor.indexOf("/** Dernière release", resolveIdx));
  check("resolveAgentDir ne connaît que hermes-agent dans l'interface",
    resolveBody.includes('join(repoRoot, "hermes-agent")'));
  check("exactement deux candidats : surcharge explicite + maison",
    (resolveBody.match(/candidates\.push/g) ?? []).length === 2);
  check("plus de %LOCALAPPDATA%\\hermes", !resolveBody.includes("LOCALAPPDATA"));
  check("plus de ~/.hermes", !resolveBody.includes(".hermes"));
  check("la surcharge explicite HERMES_AGENT_DIR reste (tests/bac à sable)",
    resolveBody.includes("HERMES_AGENT_DIR"));
  // Borné à la fonction d'installation : le .sh a un « SIGKILL de secours »
  // légitime dans l'arrêt du webchat, hors sujet ici.
  const ps1Install = read("desktop/hermes-ui.ps1").slice(
    read("desktop/hermes-ui.ps1").indexOf("function Install-AgentIntoHome"),
    read("desktop/hermes-ui.ps1").indexOf("── ARRET PROPRE")
  );
  const shFull = read("desktop/hermes-ui.sh");
  const shInstall = shFull.slice(shFull.indexOf("install_agent_fresh() {"), shFull.indexOf("── Démarrage des composants"));
  check("les lanceurs ne promettent plus de « secours » pour l'agent",
    !ps1Install.includes("secours") && !shInstall.includes("secours"));

}

/** [8] build : hermes-agent vit dans le dossier, jamais dans le build (§9 (66)) */
function gardeAgentHorsBuild() {
  console.log("[8] build : hermes-agent vit dans le dossier, jamais dans le build (§9 (66))");
  // Capture réelle : next build avalait le dépôt cloné (507 Ko d'erreurs
  // TS2307 des sources web/ evals/ website/ de l'agent) et l'interface
  // retombait en mode développement. L'agent vit chez nous, il ne fait
  // pas partie de notre build.
  const tsconfig = read("tsconfig.json");
  const excludeIdx = tsconfig.indexOf('"exclude"');
  check("tsconfig : hermes-agent exclu du type-check",
    tsconfig.slice(excludeIdx).includes('"hermes-agent"'));
  check("eslint : hermes-agent ignoré",
    read("eslint.config.mjs").includes('"hermes-agent/**"'));
  check("gitignore : la copie fraîche reste hors versionnage",
    // Les deux graphies sont correctes (git ignore le dossier racine) :
    // « /hermes-agent/ » (dir seule) ou « /hermes-agent » (dir+file) —
    // c'est l'ABSENCE de l'entrée que la garde condamne.
    read(".gitignore").includes("/hermes-agent"));

}

/** [9] manifeste de santé : une seule vérité, écrite et lue partout (§10 (68)) */
function gardeManifesteSante() {
  console.log("[9] manifeste de santé : une seule vérité, écrite et lue partout (§10 (68))");
  // La chaîne complète : ps1 + sh écrivent sante.json (et Die y consigne
  // l'échec), le service le lit et le diffuse, l'écran Système l'affiche —
  // plus jamais deux histoires différentes.
  const ps1Sante = read("desktop/hermes-ui.ps1");
  const shSante = read("desktop/hermes-ui.sh");
  const santeTs = read("mini-services/hermes-chat/sante.ts");
  check("ps1 : écrit sante.json + Die consigne l'échec",
    ps1Sante.includes("'sante.json'") && ps1Sante.includes("Write-Sante -pret 'echec' -cause $msg"));
  check("sh : écrit sante.json + die consigne l'échec",
    shSante.includes('"$RUNTIME_DIR/sante.json"') && shSante.includes('write_sante "echec" "$*"'));
  check("phase 0 : appelée avant tout démarrage de composant (ps1 + sh)",
    ps1Sante.includes("Phase-Prerequis") && shSante.includes("phase_prerequis"));
  check("service : lecteur honnête (null si absent), diffusé aux deux routes",
    santeTs.includes("SanteManifeste | null") &&
      read("mini-services/hermes-chat/index.ts").includes("manifeste: readSanteManifeste()") &&
      read("mini-services/hermes-chat/http-server.ts").includes("manifeste: readSanteManifeste()"));
  check("écran Système : la carte du manifeste est montée",
    read("src/components/settings/system-section.tsx").includes("<SanteCard />"));

}

/** [10] cœur (69) : venv dédié d'abord, certification réelle, cause affichée */
function gardeCoeurVenv() {
  console.log("[10] cœur (69) : venv dédié d'abord, certification réelle, cause affichée");
  // La panne du 23/11 (agent lancé, gateway muette) meurt ici : le python
  // dédié de la maison évite les conflits avec le python système, la
  // certification prouve l'allumage AVANT de déclarer l'agent prêt, et une
  // gateway muette montre désormais SA cause lue dans son journal.
  const ps1Coeur = read("desktop/hermes-ui.ps1");
  const shCoeur = read("desktop/hermes-ui.sh");
  const starterC = read("mini-services/hermes-chat/agent-starter.ts");
  const motorC = read("mini-services/hermes-chat/agent-motor.ts");
  check("ps1 : venv dédié + allumage d'essai + marqueur agent-certifie.ok",
    ps1Coeur.includes("'.venv\\Scripts\\python.exe'") &&
      ps1Coeur.includes("agent-certifie.ok") &&
      ps1Coeur.includes("Test-PortBusy $AgentPort"));
  check("sh : venv dédié + allumage d'essai + marqueur agent-certifie.ok",
    shCoeur.includes(".venv/bin/python") &&
      shCoeur.includes("agent-certifie.ok") &&
      shCoeur.includes('port_open "$AGENT_PORT"'));
  check("starter : le portable du dossier est le PREMIER candidat python (loi 8), venv ensuite",
    starterC.includes("portablePythonPath()") &&
      starterC.indexOf("portable") < starterC.indexOf("venvPython") &&
      starterC.includes("pythonCandidates(agentDir)") && starterC.includes(".venv"));  check("motor : la cause lue dans le journal est exposée (gatewayCause)",
    motorC.includes("gatewayCause") &&
      read("mini-services/hermes-chat/shared/chat-protocol.ts").includes("gatewayCause"));
  check("écran Système : la cause est affichée à la carte Hermes",
    read("src/components/settings/agent-motor-card.tsx").includes("Cause connue"));

}

/** [11] faux python du store + re-certification après mise à jour ((70)) */
function gardeFauxPython() {
  console.log("[11] faux python du store + re-certification après mise à jour ((70))");
  // Cas réel du 23/11 : le raccourci « python » du Microsoft Store répondait
  // AUSSI à la commande — un faux python disqualifié partout, et un changement
  // de version de l'agent qui refait dépendances + certification (vérifié
  // AVANT la sortie anticipée « déjà fait, on sort » que (69) avait ratée).
  const ps1F = read("desktop/hermes-ui.ps1");
  const shF = read("desktop/hermes-ui.sh");
  check("ps1 : le faux python est démasqué + remède exact (alias du store)",
    ps1F.includes("was not found") && ps1F.includes("Alias d'exécution d'applications"));
  check("sh : même détection du faux python + remède",
    shF.includes("was not found") && shF.includes("Alias d'exécution d'applications"));
  check("ps1 : la re-certification est vérifiée AVANT la sortie anticipée",
    ps1F.includes("-not $agentChange") && ps1F.includes("agent-deps-head.txt"));
  check("sh : la re-certification est vérifiée AVANT la sortie anticipée",
    shF.includes('[ "$agentchange" = "0" ]') && shF.includes("agent-deps-head.txt"));

}

/** [12] la portabilité totale : le lanceur possède son Python ((71), loi 8) */
function gardePortabilitePython() {
  const starterC = read("mini-services/hermes-chat/agent-starter.ts");
  const ps1F = read("desktop/hermes-ui.ps1");
  const shF = read("desktop/hermes-ui.sh");
  console.log("[12] la portabilité totale : le lanceur possède son Python ((71), loi 8)");
  // Rappel fondateur de l'utilisatrice : « tout doit fonctionner
  // indépendamment de ce qui est installé sur Windows, tout doit être
  // portable et utilisable depuis le dossier de l'interface » — le lanceur
  // télécharge et pose le Python DANS le dossier (comme Bun et Caddy déjà),
  // l'utilise en premier partout, et ne replie sur le python système
  // démasqué qu'en cas de besoin, avec la cause dite.
  check("ps1 : Ensure-PortablePython pose le python dans le dossier (python.org, zip autonome)",
    ps1F.includes("function Ensure-PortablePython") &&
      ps1F.includes("python.org/ftp/python") &&
      ps1F.includes("python-portable") &&
      ps1F.includes("get-pip.py"));
  check("ps1 : phase 0 = portable d'abord, système démasqué en repli",
    ps1F.includes("Python portable (dans le dossier)") && ps1F.includes("Python (repli système)"));
  check("ps1 : provisionnement et certification sur le portable",
    ps1F.includes("$pyKind -ne 'portable'") && ps1F.includes("python portable du dossier"));
  check("sh : ensure_portable_python télécharge dans le dossier (surchargeable pour les épreuves)",
    shF.includes("ensure_portable_python") &&
      shF.includes("HERMES_PYTHON_URL") &&
      shF.includes("python-portable"));
  check("sh : phase 0 et provisionnement passent par le portable en cas de besoin",
    shF.includes("Python (portable, dans le dossier)") &&
      // le .sh est versionné en CRLF : une assertion multi-ligne se lit sur
      // le texte normalisé (même précaution que psN au (79)).
      shF.replace(/\r\n/g, "\n").includes("le lanceur\n  # possède le sien") &&
      shF.includes("ensure_portable_python 2>/dev/null || echo ''"));
  check("starter : le python du dossier est résolu du vrai chemin, jamais deviné",
    starterC.includes('"desktop", "runtime", "python-portable"'));

}

/** [13] le lanceur possède aussi Git — et Node sous Unix ((72), loi 8) */
function gardeGitEtNode() {
  const ps1F = read("desktop/hermes-ui.ps1");
  const shF = read("desktop/hermes-ui.sh");
  console.log("[13] le lanceur possède aussi Git — et Node sous Unix ((72), loi 8)");
  // L'audit demandé par l'utilisatrice (« je suis sûre que tu as oublié des
  // choses ») a révélé deux trous : Git n'était que DÉTECTÉ sur Windows (ni
  // mise à jour ni clonage sur une machine vierge) et le miroir Unix exigeait
  // node du système. De plus, l'agent officiel réserve ses dépendances sûres
  // à Python >= 3.14 (pydantic-core sans segfault, correctifs CVE) : le
  // portable suit 3.14, pas 3.12.
  check("ps1 : MinGit posé dans tools\\git (zip sans installeur de git-for-windows)",
    ps1F.includes("MinGit-2.51.0-64-bit.zip") &&
      ps1F.includes("$Script:GitDir = Resolve-Tool 'git' 'git.exe' $GitZipUrl $true"));
  check("ps1 : le git posé du dossier est résolu AVANT la mise à jour GitHub et le clonage",
    (() => {
      // ((77)) l'appel de l'agent a déménagé après la Phase 0 : l'ordre se
      // vérifie sur les lignes d'APPEL (4 espaces), pas sur une séquence figée.
      const g = ps1F.indexOf("$Script:GitDir = Resolve-Tool 'git'");
      const m = ps1F.search(/^\s{4}Update-FromGit\s*$/m);
      const c = ps1F.search(/^\s{4}Install-AgentIntoHome\s*$/m);
      return g > -1 && m > g && c > g && ps1F.includes("& $Script:GitExe -C $Root @GitArgs");
    })());
  check("ps1 : plus AUCUN appel git direct au PATH (le PATH n'est pas une source de vérité)",
    ps1F.includes("& git -C $Root") === false &&
      ps1F.includes("& git -C $homeDir") === false &&
      ps1F.includes("git clone $u $d") === false);
  check("ps1 : phase 0 = « Git (dans le dossier) », système en repli",
    ps1F.includes("Git (dans le dossier)") && ps1F.includes("Git (repli système)"));
  check("ps1 : le Python portable suit la version exigée par l'agent (3.14)",
    ps1F.includes("python-3.14.3-embed"));
  check("sh : node du dossier d'abord (nodejs.org officiel, dans le dossier, surchargeable)",
    shF.includes("ensure_node") && shF.includes("HERMES_NODE_URL") &&
      shF.includes("nodejs.org/dist") && shF.includes("node-portable"));
  check("sh : le python portable suit la version exigée par l'agent (3.14, install_only)",
    shF.includes("cpython-3.14.10") && shF.includes("install_only"));

}

/** [14] sessions natives : fondation en lecture seule ((74)) */
function gardeSessionsLecture() {
  console.log("[14] sessions natives : fondation en lecture seule ((74))");
  // Le WS natif du moteur est un protocole fermé (JSON-RPC + tickets,
  // tui_gateway/ws.py) et `api_turn_v1` refuse toute clé inconnue
  // (session_api_turn.py:60-65, sans session_id). Nommer une session
  // passe donc par l'API REST OFFICIELLE du moteur (GET/POST
  // /api/sessions, header X-Hermes-Session-Id annoncé dans les CORS).
  // Ce tour ne pose que la fondation : la sonde LIT, jamais n'écrit
  // côté moteur — la base locale reste la seule source de vérité tant
  // que la bascule REST n'est pas construite et éprouvée.
  const msF = read("mini-services/hermes-chat/motor-sessions.ts");
  const schemaF = read("mini-services/hermes-chat/schema.ts");
  check("sonde : GET /api/sessions seulement — aucune méthode d'écriture côté moteur",
    msF.includes("/api/sessions") &&
      msF.includes("method:") === false &&
      msF.includes("\"POST\"") === false && msF.includes("'POST'") === false &&
      msF.includes("\"PUT\"") === false && msF.includes("\"DELETE\"") === false);
  check("sonde : non bloquante (aucun appelant n'attend son résultat)",
    read("mini-services/hermes-chat/index.ts").includes("void probeMotorSessionsOnce(connector, toHttpBase)"));
  check("schéma : la colonne de correspondance est une migration douce (base locale intacte)",
    schemaF.includes('softAlter(db, "conversations", "motor_session_id TEXT")'));

}

/** [15] sessions natives : la bascule REST avec filet WS ((75)) */
function gardeBasculeRest() {
  console.log("[15] sessions natives : la bascule REST avec filet WS ((75))");
  // La bascule est sûre par construction : REST d'abord, WebSocket du MÊME
  // moteur en repli à toute erreur avant premier delta ; la liaison est
  // idempotente (201/409), jamais bloquante (échec → null → WS inchangé) ;
  // le store local écrit la liaison, jamais la base du moteur (qui ne
  // reçoit que POST /api/sessions et /chat/stream du contrat amont).
  const mrF = read("mini-services/hermes-chat/motor-rest.ts");
  const runTurn = read("mini-services/hermes-chat/hermes-connector.ts");
  const runnerF = read("mini-services/hermes-chat/turn-runner.ts");
  check("connector : REST tenté puis WS en repli, dans cet ordre, même moteur",
    runTurn.indexOf("runRestTurn(") < runTurn.indexOf("return await this.runGatewayTurn(req, cb)") &&
      runTurn.includes("MÊME moteur, jamais un") &&
      runTurn.includes("restTurnCandidate(req)"));
  check("connector : REST refusé pour les tours avec pièces jointes",
    runTurn.includes("!req.motorSessionId || req.attachments?.length"));
  check("liaison : idempotente (201 OU 409) et non bloquante (échec → null)",
    mrF.includes("res.ok || res.status === 409") &&
      runnerF.includes("await ensureConversationMotorLink(") &&
      mrF.includes("if (!ok)") && mrF.includes("return null"));
  check("liaison : écrit la base LOCALE, jamais la base du moteur",
    mrF.includes("store.setConversationMotorSession(conversationId, sessionId)") &&
      mrF.includes("DELETE") === false && mrF.includes("PATCH") === false);
  check("moteur : seuls POST /api/sessions et /chat/stream sont appelés",
    mrF.includes("/api/sessions`") && mrF.includes("/chat/stream`") &&
      mrF.includes("/messages") === false && mrF.includes("/fork") === false);
  check("stop utilisateur : partiel rendu sans repli (pas de travail relancé)",
    mrF.includes("signal.aborted") && runTurn.includes("cb.signal.aborted"));

}

/** [16] mise à jour du lanceur : relance automatique, jamais de boucle ((76)) */
function gardeRelanceLanceur() {
  console.log("[16] mise à jour du lanceur : relance automatique, jamais de boucle ((76))");
  // Cas réel du 23/11 : la fenêtre tournait avec le lanceur d'AVANT la mise
  // à jour (PowerShell/bash ne relisent jamais leur propre fichier) — les
  // vieux messages restent affichés et l'installateur Python posé par la
  // mise à jour semblait ne rien faire. La relance immédiate du lanceur
  // mis à jour supprime ce retard d'un démarrage ; le marqueur (5 min côté
  // Windows, variable d'environnement côté Unix, conservée par exec)
  // interdit toute boucle de fenêtres.
  const shU = read("desktop/hermes-ui.sh");
  const psU = read("desktop/hermes-ui.ps1");
  check("sh : relance par exec du lanceur mis à jour, garde anti-boucle",
    shU.includes('exec bash "$0" start') &&
      shU.includes("HERMES_RELANCE") &&
      shU.includes("desktop/hermes-ui\\.sh$"));
  check("ps1 : relance Start-Process du lanceur mis à jour, marqueur 5 min",
    psU.includes("lanceur-relance.flag") &&
      psU.includes("$PSCommandPath") &&
      psU.includes("TotalMinutes -lt 5"));
  check("relance seulement pour start/restart (status/stop : pas de fenêtre surprise)",
    psU.includes("$Action -eq 'start' -or $Action -eq 'restart'"));
  check("relance APRÈS l'invalidation du build (le nouveau passage reconstruira)",
    psU.indexOf("Remove-Item -Recurse -Force (Join-Path $Root '.next')") < psU.indexOf("lanceur-relance.flag") &&
      shU.indexOf("rm -rf \"$ROOT/.next\"") < shU.indexOf("HERMES_RELANCE"));

}

/** [17] le lanceur ALLUME l'agent — jamais seulement sondé ((77)) */
function gardeAllumageAgent() {
  const shU = read("desktop/hermes-ui.sh");
  const psU = read("desktop/hermes-ui.ps1");
  console.log("[17] le lanceur ALLUME l'agent — jamais seulement sondé ((77))");
  // Cas réel du 23/11 matin : Phase 0 toute verte (Git, Python portable
  // 3.14.3, pip, bun, caddy ✓), interface et passerelle répondaient — et
  // pourtant le bandeau restait « Hermes éteint · vos clés répondent ».
  // Cause : après la liaison passerelle, le lanceur se bornait à SONDER le
  // port 9120 (son commentaire le disait : « branché sur notre agent, sur
  // le vôtre déjà en marche, ou muet ») et PERSONNE n'allumait jamais
  // run_api.py — ni le ps1, ni le sh, ni l'interface. Complété : l'essai de
  // certification s'arrête toujours, puis Start-AgentRuntime /
  // start_agent_runtime allument le vrai, l'adoptent s'il tourne déjà,
  // écrivent la cause honnête (db/agent.log) sinon ; l'arrêt propre tue le
  // PID enregistré ; Install-AgentIntoHome tourne après la Phase 0 (elle
  // a besoin du Python portable), plus avant.
  const psN = psU.replace(/\r\n/g, "\n");
  check("ps1 : Start-AgentRuntime existe, PID en état",
    psN.includes("function Start-AgentRuntime") &&
      psN.includes("State-Set 'AGENT_PID'") &&
      psN.includes("Test-PortBusy $AgentPort"));
  check("[78] LA COMMANDE OFFICIELLE amont, des deux lanceurs : python -m hermes_cli.main --profile default gateway run --quiet (cwd racine)",
    // Prouvé dans le dépôt amont : hermes_cli/gateway_runtime_start.py l.93
    // construit exactement [python, -m, hermes_cli.main, --profile, default,
    // gateway, run, --quiet] avec cwd = racine ; le listener 9120 est
    // gateway/webapp_listener.py (DEFAULT_PORT = 9120). Lancer
    // gateway/run_api.py en fichier était doublement faux : package
    // `gateway` non importable depuis son dossier (ModuleNotFoundError,
    // cas réel du 23/11 06:34) ET module qui exige un appelant ayant déjà
    // initialisé l'autorité de session.
    psN.includes("'-m', 'hermes_cli.main', '--profile', 'default', 'gateway', 'run', '--quiet'") &&
      shU.includes("-m hermes_cli.main --profile default gateway run --quiet") &&
      shU.includes('PYTHONIOENCODING=utf-8'));
  // (100) puis revue P1-P7 (B21) : la sonde d'identité du port de l'agent
  // vit DANS
  // Start-AgentRuntime (après le garde « maison installée »), et l'appel du
  // flux de boot est suivi du verdict — l'ancienne ligne de sonde qui suivait
  // l'appel a été retirée (elle écrasait le diagnostic de la sonde).
  check("ps1 : allumé dans le flux de boot avant le verdict, sonde du port de l'agent portée par Start-AgentRuntime ((100)/(B21))",
    /(^|\n)    Start-AgentRuntime\r?\n    Write-Sante -pret 'pret'/.test(psN) &&
      /function Start-AgentRuntime \{[\s\S]*?if \(Test-PortBusy \$AgentPort\)/.test(psN));
  check("arrêt propre : marque = le runtime supervise (plus run_api.py), les deux lanceurs",
    psN.includes("Stop-Tree 'AGENT_PID' $MAgent") &&
      psN.includes("$MAgent = 'hermes_cli\\.main.*gateway'") &&
      shU.includes('stop_tree AGENT_PID "hermes_cli\\.main.*gateway" TERM') &&
      shU.includes('wait_tree_gone AGENT_PID "hermes_cli\\.main.*gateway" 10'));
  check("ps1 : Install-AgentIntoHome déplacé APRÈS Phase-Prerequis (Python portable prêt)",
    (() => {
      // Lignes d'APPEL seules (la définition de fonction vit plus haut,
      // entre les deux appels — ce n'est pas elle qu'on ordonne).
      const upd = psN.search(/^\s{4}Update-FromGit\s*$/m);
      const pha = psN.search(/^\s{4}Phase-Prerequis\s*$/m);
      const ins = psN.search(/^\s{4}Install-AgentIntoHome\s*$/m);
      return upd > -1 && pha > upd && ins > pha &&
        psN.slice(upd, pha).search(/^\s{4}Install-AgentIntoHome\s*$/m) === -1;
    })());
  check("sh : start_agent_runtime existe, PID dans l'état, appelé avant la sonde",
    shU.includes("start_agent_runtime()") &&
      shU.includes("state_set AGENT_PID") &&
      /start_agent_runtime\r?\n\s*if port_open "\$AGENT_PORT"/.test(shU));
  check("sh : status connaît l'agent (la marque d'arrêt est vérifiée plus haut, [78])",
    shU.includes('"AGENT_PID:run_api.py:AGENT_OWNED:agent"'));
  check("allumage honnête : cause écrite si l'agent ne répond pas (db/agent.log), jamais de Die",
    psN.includes("db\\agent.log") && shU.includes("db/agent.log"));

}

/** [79] le portable EMBEDDABLE voit le code de l'agent — le ._pth doit contenir sa racine */
function gardePthPortable() {
  const shU = read("desktop/hermes-ui.sh");
  const psU = read("desktop/hermes-ui.ps1");
  const psN = psU.replace(/\r\n/g, "\n");
  console.log("[79] le portable EMBEDDABLE voit le code de l'agent — le ._pth doit contenir sa racine");
  // Cas réel du 23/11 12:03 : `ModuleNotFoundError: No module named
  // 'hermes_cli'` avec LE PORTABLE (F:\...\python-portable\python.exe). Le
  // « zip autonome » de python.org est l'embeddable : son ._pth force le
  // mode isolé — ni le dossier courant ni PYTHONPATH ne sont cherchés, même
  // en `python -m` avec le bon répertoire de travail. Le ps1 ouvrait déjà ce
  // ._pth pour pip (Lib\site-packages + import site) mais jamais pour le
  // code du dépôt. Corrigé : Add-AgentToPth inscrit la racine hermes-agent
  // dans le ._pth (idempotent, fichier du dossier de l'interface), appelé
  // AVANT l'essai de certification ET avant l'allumage ; le venv et les
  // pythons système ignorent le ._pth (aucun effet de bord). sh : PYTHONPATH
  // explicite par parité prudente.
  check("ps1 : Add-AgentToPth existe, écrit dans python*._pth, idempotent",
    psN.includes("function Add-AgentToPth") &&
      psN.includes("Filter 'python*._pth'") &&
      psN.includes("AppendAllText($pth.FullName") &&
      psN.includes("-ieq $houseDir"));
  check("ps1 : appelé AVANT l'essai de certification ET avant l'allumage",
    /Add-AgentToPth \$homeDir\r?\n\s*try \{ \$env:PYTHONIOENCODING/.test(psU) &&
      /Add-AgentToPth \$house\r?\n\s*try \{ \$env:PYTHONIOENCODING/.test(psU));
  check("sh : PYTHONPATH explicite dans les deux lancements (certification + allumage)",
    (shU.match(/PYTHONPATH="\$maison\$\{PYTHONPATH:\+:\$PYTHONPATH\}"/g) || []).length >= 2);

}

/** [80] les dépendances viennent du DÉPÔT (pyproject.toml) — jamais d'une liste en dur */
function gardeDepsDepot() {
  const shU = read("desktop/hermes-ui.sh");
  const psU = read("desktop/hermes-ui.ps1");
  const psN = psU.replace(/\r\n/g, "\n");
  console.log("[80] les dépendances viennent du DÉPÔT (pyproject.toml) — jamais d'une liste en dur");
  // Cas réel du 23/11 13:44 : `ModuleNotFoundError: No module named
  // 'ruamel'`. Le dépôt amont n'a PAS de requirements.txt : ses 45
  // dépendances core (ruamel.yaml, fastapi, uvicorn, pydantic, pywin32…,
  // pins exacts pour python 3.14 avec marqueurs) vivent dans
  // pyproject.toml. L'ancien lanceur, sans requirements.txt, écrivait
  // « sans-requirements » et n'installait RIEN. Corrigé : extraction
  // tomllib de [project].dependencies vers runtime/agent-requirements.txt
  // (régénérée dès que le pyproject est plus récent — un pull suffit),
  // repli sur requirements.txt du dépôt s'il en acquiert un un jour,
  // purge du marqueur périmé, timeout pip 5→10 min (45 paquets).
  check("ps1 : extraction tomllib de pyproject.toml vers agent-requirements.txt, régénérée si plus récent",
    psN.includes("agent-requirements.txt") &&
      psN.includes("tomllib.load(open(sys.argv[1],'rb'))") &&
      psN.includes("LastWriteTime -gt (Get-Item $req).LastWriteTime") &&
      psN.includes("Test-Path $reqDepot"));
  check("ps1 : le marqueur « sans-requirements » périmé est purgé (retente l'install)",
    psN.includes("sans-requirements") && psN.includes("Remove-Item $depsOk"));
  check("ps1 + sh : timeout pip 600 s (45 paquets)",
    psN.includes("-Timeout 600") && (shU.match(/timeout 600/g) || []).length >= 3);
  check("sh : extraction tomllib + repli requirements.txt du dépôt + purge marqueur vide",
    shU.includes("agent-requirements.txt") &&
      shU.includes('tomllib.load(open(sys.argv[1],"rb"))') &&
      shU.includes('[ "$maison/pyproject.toml" -nt "$genreq" ]') &&
      shU.includes("local reqsrc=") &&
      !shU.includes('-r "$maison/requirements.txt"'));
  check("sh : l'ancien early-return « requirements absent → rien installer » est parti",
    !/if \[ ! -f "\$maison\/requirements\.txt" \]; then\n\s*\[ -f "\$depsok" \] \|\| touch/.test(shU));

}

/** [81] le starter de l'INTERFACE lance la COMMANDE OFFICIELLE (plus de run_api.py) */
function gardeStarterOfficiel() {
  console.log("[81] le starter de l'INTERFACE lance la COMMANDE OFFICIELLE (plus de run_api.py)");
  // Cas réel du 23/11 après-midi : la carte « Moteur Hermes » affichait
  // « Cause connue, lue dans le journal : ModuleNotFoundError 'gateway' » —
  // erreur corrigée au (78) CÔTÉ LANCEUR mais vivante dans le second chemin
  // d'allumage : agent-starter.ts (mini-service) spawnait encore
  // `gateway/run_api.py` en fichier (package non importable depuis son
  // dossier, pas de __main__). Corrigé : même commande officielle que le
  // (78), PYTHONPATH/env, garde hermes_cli/main.py ; et la cause affichée
  // n'est lue que DEPUIS le dernier « lancement automatique » (une erreur
  // périmée ne passe plus pour actuelle).
  const starterUi = read("mini-services/hermes-chat/agent-starter.ts");
  const motorUi = read("mini-services/hermes-chat/agent-motor.ts");
  check("starter : plus AUCUN lancement de gateway/run_api.py",
    !starterUi.includes('"gateway", "run_api.py"') &&
      !starterUi.includes("join(agentDir, \"gateway\")"));
  check("starter : la commande officielle amont littérale (comme le (78))",
    starterUi.includes('"-m", "hermes_cli.main", "--profile", "default", "gateway", "run", "--quiet"'));
  check("starter : garde hermes_cli/main.py + env PYTHONIOENCODING/PYTHONPATH",
    starterUi.includes('"hermes_cli", "main.py"') &&
      starterUi.includes("PYTHONIOENCODING") &&
      starterUi.includes("PYTHONPATH"));
  check("starter : marqueur « lancement automatique » écrit AVANT le spawn",
    starterUi.indexOf("lancement automatique") < starterUi.indexOf("const child = spawn"));
  check("motor : la cause ne lit que depuis le dernier lancement",
    motorUi.includes('lastIndexOf("lancement automatique")'));

}

/** [82] la carte distingue cause-dépendances (remède : relance) et maj CLI */
function gardeCarteCause() {
  console.log("[82] la carte distingue cause-dépendances (remède : relance) et maj CLI");
  // Cas réel du 23/11 : cause « ModuleNotFoundError 'ruamel' » affichée à
  // côté du bouton « Mettre à jour » — la juxtaposition laissait croire que
  // la mise à jour de la CLI corrigait une cause qui relève du lanceur
  // (dépendances de la copie du dossier). La carte dit maintenant le bon
  // remède quand la cause est un défaut de modules. Carte passée en anglais
  // (18/12, lot Paramètres) : la garde suit ses mots.
  const motorCardUi = read("src/components/settings/agent-motor-card.tsx");
  check("carte : le défaut de dépendances renvoie à la RELANCE de l'application",
    motorCardUi.includes("modulenotfounderror|importerror") &&
      motorCardUi.includes("just restart the app") &&
      motorCardUi.includes("installs the dependencies from the project repository"));
  check("carte : le bouton CLI est explicitement dit non pertinent pour cette cause",
    motorCardUi.includes("won't fix it"));

}

/** [83] deps : plus de verrou horaire, échec détaillé, preuve par import */
function gardeDepsVerrou() {
  console.log("[83] deps : plus de verrou horaire, échec détaillé, preuve par import");
  // Cas réel du 23/11 : deux relances rapprochées, toujours « ruamel » —
  // l'ancien verrou « au plus tôt dans 1 h » sautait chaque nouvelle
  // tentative, le détail de l'échec pip était jeté, et « installées »
  // pouvait être écrit sans qu'aucun module ne s'importe vraiment.
  const ps183 = read("desktop/hermes-ui.ps1");
  const sh83 = read("desktop/hermes-ui.sh");
  const ps1Deps = ps183.split("\n").filter((l) => /dépendances/i.test(l)).join("\n");
  const shDeps = sh83.split("\n").filter((l) => /dépendances/i.test(l)).join("\n");
  check("ps1 : plus AUCUN verrou horaire sur les dépendances",
    !ps183.includes("depsDejaTentees") && !ps1Deps.includes("au plus tôt dans 1 h"));
  check("ps1 : l'échec pip montre ses dernières lignes",
    ps183.includes("détail de l'échec pip") && ps183.includes("Select-Object -Last 6"));
  check("ps1 : dépendances PROUVÉES par import de ruamel.yaml",
    /-c "import ruamel\.yaml/.test(ps183) && ps183.includes("PROUVÉES par import"));
  check("ps1 : filet pip absent (testé avant l'installation)",
    ps183.includes("-m pip --version"));
  check("sh : plus AUCUN verrou horaire sur les dépendances",
    !sh83.includes("depsrecent") && !shDeps.includes("au plus tôt dans 1 h"));
  check("sh : l'échec pip montre la fin du journal",
    sh83.includes("Dernières lignes pip") && sh83.includes("tail -n 3"));
  check("sh : dépendances PROUVÉES par import de ruamel.yaml",
    sh83.includes('import ruamel.yaml" >/dev/null') && sh83.includes("PROUVÉES par import"));

}

/** [84] un seul python de l'agent : portable d'abord, marqueur prouvé à chaque boot */
function gardeUnSeulPython() {
  console.log("[84] un seul python de l'agent : portable d'abord, marqueur prouvé à chaque boot");
  // Cas réel du 23/11 15:18 : les 45 dépendances installées dans le
  // portable, l'agent lancé dans le .venv hérité du python système →
  // 'ruamel' à chaque boot ; l'idempotence interdisait la réparation et
  // le lanceur semblait « à jour » en ne faisant rien.
  const ps184 = read("desktop/hermes-ui.ps1");
  const sh84 = read("desktop/hermes-ui.sh");
  const idxLaunch84 = ps184.indexOf("function Start-AgentRuntime");
  const launchZone = ps184.slice(idxLaunch84, ps184.indexOf("── ARRET PROPRE", idxLaunch84));
  const pyPortable = launchZone.indexOf("if ($Script:PortablePython) { $apy = $Script:PortablePython }");
  const pyVenv = launchZone.indexOf("elseif (Test-Path $venvPy) { $apy = $venvPy }");
  check("ps1 : le lancement de l'agent choisit le portable AVANT le venv",
    pyPortable >= 0 && pyVenv > pyPortable);
  check("ps1 : plus aucun lancement « venv d'abord » dans Start-AgentRuntime",
    !launchZone.split("\n").some((l) => l.trim().startsWith("if (Test-Path $venvPy) { $apy = $venvPy }")));
  check("ps1 : la preuve permanente dit le mensonge à voix haute",
    ps184.includes("le marqueur des dépendances ment") && ps184.includes("réinstallation immédiate"));
  check("sh : la preuve permanente dit le mensonge à voix haute",
    sh84.includes("le marqueur des dépendances ment") && sh84.includes("réinstallation immédiate"));
  check("harnais : le CAS K couvre le marqueur mensonger",
    read("scripts/test-lanceur-certification.sh").includes("CAS K : marqueur mensonger"));

}

/** [85] le regard git : référence en dur, origin/main explicite, jamais @{u} */
function gardeRegardGit() {
  console.log("[85] le regard git : référence en dur, origin/main explicite, jamais @{u}");
  // Cas réel du 23/11 15:32 : « a jour : aucune nouvelle version » éternel
  // pendant que GitHub avançait (remote faussé ou branche suivie morte) —
  // aucune réparation ne pouvait jamais arriver par le lanceur.
  const ps185 = read("desktop/hermes-ui.ps1");
  const sh85 = read("desktop/hermes-ui.sh");
  const harn85 = read("scripts/test-lanceur-certification.sh");
  check("ps1 : la référence du dépôt du projet est en dur (surchargeable)",
    ps185.includes("auriannedrumont-eng/hermes_ui.git") && ps185.includes("HERMES_FORK_URL"));
  // ((102)) la faute « drummont » (double m) rendait l'URL 404 : le lanceur
  // realignait origin dessus a chaque boot, donc tout push echouait et la
  // correction manuelle etait annulee au demarrage suivant.
  check("ps1 : l'adresse du dépôt ne porte pas la faute historique (double m)",
    !ps185.toLowerCase().includes("drummont-eng"));
  check("ps1 : plus AUCUNE comparaison sur la branche suivie @{u} (hors commentaires)",
    !ps185.split("\n").filter((l) => !l.trim().startsWith("#")).join("\n").includes("@{u}"));
  check("ps1 : comparaison sur origin/main explicite + réalignement d'origin",
    ps185.includes("'origin/main'") && ps185.includes("pointait ailleurs"));
  check("ps1 : ligne de transparence branche · dossier · dépôt",
    ps185.includes("verifie : branche {0} · dossier {1} · depot {2}"));
  check("sh : la référence du dépôt du projet est en dur (surchargeable)",
    sh85.includes("auriannedrumont-eng/hermes_ui.git") && sh85.includes("HERMES_FORK_URL"));
  check("sh : l'adresse du dépôt ne porte pas la faute historique (double m)",
    !sh85.toLowerCase().includes("drummont-eng"));
  check("sh : plus AUCUNE comparaison sur la branche suivie @{u} (hors commentaires)",
    !sh85.split("\n").filter((l) => !l.trim().startsWith("#")).join("\n").includes("@{u}"));
  check("sh : comparaison sur origin/main explicite + réalignement d'origin",
    sh85.includes("'origin/main'") && sh85.includes("pointait ailleurs"));
  check("sh : bornes d'épreuve du bloc maj (CAS L)",
    sh85.includes("── bloc maj (debut epreuve) ──") && sh85.includes("── bloc maj (fin epreuve) ──"));
  check("harnais : le CAS L couvre origin faussé + branche dérivée",
    harn85.includes("CAS L : origin faussé + branche dérivée"));

}

/** [86] la preuve dans le « déjà fait », un fetch qui dit sa cause */
function gardePreuveDansDejaFait() {
  console.log("[86] la preuve dans le « déjà fait », un fetch qui dit sa cause");
  // Cas réel du 23/11 15:55 : le ps1 (85) tournait enfin (origin
  // autoréparé) MAIS toujours aucune ligne de la preuve permanente (84) :
  // elle vivait APRÈS la sortie idempotente « maison valide → return » —
  // la leçon (69), vue une troisième fois. Et le fetch échouait en 13 s
  // sans jamais dire pourquoi (« réseau ou connexion », muet).
  const ps186 = read("desktop/hermes-ui.ps1");
  const sh86 = read("desktop/hermes-ui.sh");
  const harn86 = read("scripts/test-lanceur-certification.sh");
  check("ps1 : la preuve permanente vit DANS la sortie idempotente (bien plus haut que l'installation)",
    ps186.indexOf("le marqueur des dépendances ment") >= 0
    && ps186.indexOf("le marqueur des dépendances ment") < ps186.indexOf("Avec le portable, PAS de venv"));
  check("ps1 : le fetch raté est retenté SANS identifiants et affiche son détail",
    ps186.includes("credential.helper=") && ps186.includes("ils sont périmés") && ps186.includes("Détail : {0}"));
  check("ps1 : comparaison origin NORMALISÉE (un même dépôt n'est pas « ailleurs »)",
    ps186.includes("-replace '\\.git/?$',''"));
  check("sh : la preuve permanente vit DANS la sortie idempotente",
    sh86.indexOf("le marqueur des dépendances ment") >= 0
    && sh86.indexOf("le marqueur des dépendances ment") < sh86.indexOf("création de l'environnement python dédié"));
  check("sh : le fetch raté est retenté SANS identifiants et affiche son détail",
    sh86.includes("credential.helper=") && sh86.includes("ils sont périmés") && sh86.includes("Détail : $detailfetch"));
  check("sh : comparaison origin NORMALISÉE",
    sh86.includes("sed 's/\\.git$//;s/\\/$//'"));
  check("harnais : le CAS M couvre le fetch muet",
    harn86.includes("CAS M : GitHub injoignable"));

}

/** [151] Python portable : plus de verrou horaire, l'épreuve ne l'efface plus */
function gardeVerrouPythonPortable() {
  console.log("[151] Python portable : plus de verrou horaire, l'épreuve ne l'efface plus");
  // Cas réel du 03/12 (P4-n) : scripts/test-agent-starter-core.ts posait son
  // faux portable DANS desktop/runtime/python-portable puis l'effaçait d'un
  // rmSync récursif — le vrai Python partait à chaque run de la suite ; le
  // drapeau portable-python.flag (< 1 h) interdisait sa réinstallation et le
  // repli système tombait sur l'alias vide du Microsoft Store (code 1).
  // Même remède que (83) : le drapeau est un horodatage, jamais un interdit.
  const ps1151 = read("desktop/hermes-ui.ps1");
  const sh1151 = read("desktop/hermes-ui.sh");
  const debutPort = ps1151.indexOf("function Ensure-PortablePython");
  const finPort = ps1151.indexOf("\nfunction ", debutPort + 1);
  const ps1Port = debutPort >= 0 && finPort > debutPort ? ps1151.slice(debutPort, finPort) : "";
  const debutPortSh = sh1151.indexOf("ensure_portable_python() {");
  const finPortSh = debutPortSh >= 0 ? debutPortSh + sh1151.slice(debutPortSh).search(/\r?\n}\r?\n/) : -1;
  const shPort = finPortSh > debutPortSh ? sh1151.slice(debutPortSh, finPortSh) : "";
  const epreuve151 = read("scripts/test-agent-starter-core.ts");
  check("ps1 : plus AUCUN verrou horaire sur le Python portable, le drapeau reste écrit",
    ps1Port.includes("portable-python.flag") && ps1Port.includes("Set-Content $flagF")
      && !ps1Port.includes("au plus tôt dans 1 h") && !ps1Port.includes("TotalHours -lt 1"));
  check("sh : plus AUCUN verrou horaire sur le Python portable, le drapeau reste écrit",
    shPort.includes("portable-python.flag") && shPort.includes('touch "$RUNTIME_DIR/portable-python.flag"')
      && !shPort.includes("-lt 3600"));
  check("épreuve : le faux portable vit dans un dossier temporaire passé à pythonCandidates",
    epreuve151.includes('join(tmp, "runtime", "python-portable")')
      && epreuve151.includes("pythonCandidates(maison, portDir)"));

}

/** [180] revue M-8 / M-5 / 4.8 : acks bornés, page publique isolée, gardes d'ack */
function gardeConstatsRevue() {
  console.log("[180] constats de revue : acks bornés (M-8), page publique (M-5), artefact (4.8)");
  // M-8 — tout ack du front passe par emitAck (chien de garde 8 s). Les sites
  // listés gardent un `emit` brut pour une raison NOMMÉE : leur propre chien
  // de garde (storage, system) ou l'absence d'attente (poignée de main,
  // feu et oubli). Un nouvel ack brut ailleurs fait échouer cette garde.
  const horsPerimetre: Record<string, string[]> = {
    "src/components/settings/storage-section.tsx": ["storage:list", "storage:deleteVersion", "storage:cleanProject"],
    "src/components/settings/system-section.tsx": ["system:update-check", "system:update-request"],
    "src/hooks/use-chat-socket-events.ts": ["hello"],
    "src/hooks/use-conversations.ts": ["conversations:create"],
    "src/hooks/use-turn-actions.ts": ["conversation:compact", "chat:stop"],
  };
  const files = (readdirSync(join(ROOT, "src"), { recursive: true }) as string[])
    .map((f) => `src/${String(f).replace(/\\/g, "/")}`)
    .filter((f) => /\.tsx?$/.test(f) && !f.endsWith("src/lib/emit-ack.ts"));
  const violations: string[] = [];
  for (const rel of files) {
    let source: string;
    try {
      source = read(rel);
    } catch {
      continue;
    }
    const permis = horsPerimetre[rel] ?? [];
    const restants = appelsEmitAvecAck(source).filter((ev) => !permis.includes(ev));
    for (const ev of restants) violations.push(`${rel} → ${ev}`);
  }
  check("M-8 : aucune émission à ack sans chien de garde (hors sites justifiés)",
    violations.length === 0, violations.slice(0, 4).join(" ; "));

  // 4.8 — le journal des versions n'affirme plus la présence de l'artefact.
  const popover = read("src/components/chat/version-popover.tsx");
  // Les commentaires CITENT la faute d'origine : la garde lit le code seul.
  const codePopover = popover
    .split("\n")
    .filter((l) => !l.trim().startsWith("//") && !l.trim().startsWith("*"))
    .join("\n");
  check("4.8 : plus AUCUN `res.artifact!` dans le journal des versions",
    !codePopover.includes("res.artifact!"));
  check("4.8 : les trois mutations passent par le garde `ackArtefact`",
    (popover.match(/ackArtefact\(/g) ?? []).length === 4);

  // M-5 — la page publique a SON rendu markdown, en liste blanche.
  const vuePartage = read("src/components/shared/shared-conversation-view.tsx");
  const pagePartage = read("src/app/shared/[token]/page.tsx");
  const markdownPublic = read("src/components/shared/shared-markdown.tsx");
  check("M-5 : la page publique n'importe PAS le rendu markdown du chat",
    !vuePartage.includes("@/components/chat/markdown-content") &&
      !pagePartage.includes("@/components/chat/markdown-content") &&
      vuePartage.includes("@/components/shared/shared-markdown"));
  check("M-5 : l'instance publique porte une liste blanche d'éléments et de schémas",
    markdownPublic.includes("allowedElements") &&
      markdownPublic.includes("skipHtml") &&
      markdownPublic.includes("lienPublicSur") &&
      !markdownPublic.includes("dangerouslySetInnerHTML"));
  check("M-5 : aucun HTML brut dans le rendu public",
    !markdownPublic.includes("rehype-raw"));
}

/** [197] Lot 1.4 — passerelle par CHEMIN : la socket vit sur /socket.io/,
 *  chaque famille de routes du 3004 est routée par le Caddyfile ET par les
 *  rewrites de next.config.ts, plus aucun port ne vient de la requête
 *  (l'étiquette ?XTransformPort= est retirée partout, hors commentaires). */
const FAMILLES_3004 = ["diagnostics", "uploads", "artifacts", "share", "disk"];
const MOTIF_SITE_CADDY = "http://127.0.0.1:81, http://localhost:81 {";
const SONDE_LIAISON = "/socket.io/?EIO=4&transport=polling";
// Ports écrits par CONSTANTE (jamais « deux-points + port » en clair) : le
// runner classe un banc E2E dès que sa source porte le port du service ou
// de l'interface précédé de « deux-points », ou l'import playwright (isE2E)
// — les gardes doivent rester un banc AUTONOME.
const PORT_SOCKET = 3003;
const PORT_INTERFACE = 3000;

/** Le code seul : les commentaires citent l'ancienne étiquette exprès. */
function codeSeul(source: string): string {
  return source
    .split(/\r?\n/)
    .filter((l) => !/^\s*(\/\/|#|\*|\/\*)/.test(l))
    .join("\n");
}

function gardePasserelleParChemin() {
  console.log("[197] Lot 1.4 : passerelle par chemin, plus d'étiquette de port");
  gardeServiceSocketDedie();
  gardeCaddyParChemin();
  gardeNextParChemin();
  gardeClientPasserelle();
  gardeLanceursPasserelle();
  const soi = read("scripts/test-source-guards.ts");
  const importNavigateur = "from \"play" + "wright\"";
  check("gardes : ce fichier reste un banc AUTONOME (le runner ne le classe pas E2E)",
    !soi.includes(":" + PORT_SOCKET) && !soi.includes(":" + PORT_INTERFACE) && !soi.includes(importNavigateur));
}

/** Le service : socket.io sur /socket.io/ seulement ; les familles routées
 *  existent encore dans le serveur de fichiers (renommée = route perdue). */
function gardeServiceSocketDedie() {
  const service = read("mini-services/hermes-chat/index.ts");
  const debutIo = service.indexOf("const io = new Server(httpServer");
  const serveurIo = debutIo >= 0 ? service.slice(debutIo, service.indexOf("\n});", debutIo) + 4) : "";
  check("service : socket.io sur son chemin dédié /socket.io/ (plus jamais « / »)",
    serveurIo.includes('path: "/socket.io/"') && !serveurIo.includes('path: "/"'));
  const serveurFichiers = read("mini-services/hermes-chat/http-server.ts") + read("mini-services/hermes-chat/uploads.ts");
  const absents = FAMILLES_3004.filter((f) => !serveurFichiers.includes(`/${f}/`) && !serveurFichiers.includes(`/${f}"`));
  check("service : chaque famille routée existe encore dans le serveur de fichiers",
    absents.length === 0, absents.join(", "));
}

function gardeCaddyParChemin() {
  const caddy = read("Caddyfile");
  const code = codeSeul(caddy);
  check("Caddyfile : plus aucun relais par étiquette ni matcher de query",
    !code.includes("XTransformPort") && !/^\s*@\w+\s*\{[\s\S]*?query/m.test(code));
  check("Caddyfile : /socket.io/* → 3003, seul handle nommé pour la socket",
    code.includes("path /socket.io /socket.io/*") && code.includes(`reverse_proxy 127.0.0.1:${PORT_SOCKET}`));
  const ligneFichiers = code.split("\n").find((l) => l.includes("path /diagnostics")) ?? "";
  check("Caddyfile : chaque famille du 3004 routée vers 3004",
    FAMILLES_3004.every((f) => ligneFichiers.includes(`/${f}`)) && code.includes("reverse_proxy 127.0.0.1:3004"),
    ligneFichiers.trim());
  // Un replace de chaîne en JS ne touche que la PREMIÈRE occurrence : les
  // motifs du lanceur ne doivent exister qu'une fois, hors commentaire.
  check("Caddyfile : la ligne de site et l'upstream interface n'existent qu'UNE fois",
    code.includes(MOTIF_SITE_CADDY) && caddy.split(MOTIF_SITE_CADDY).length === 2 && caddy.split(`localhost:${PORT_INTERFACE}`).length === 2);
  check("Caddyfile : écoute en boucle locale uniquement",
    code.includes("bind 127.0.0.1") && !code.includes(":0.0.0.0"));
}

function gardeNextParChemin() {
  const next = codeSeul(read("next.config.ts"));
  check("next.config.ts : plus d'étiquette, la socket routée par son chemin vers 3003",
    !next.includes("XTransformPort") && next.includes("`${CHEMIN_SOCKET}/:path*`") && next.includes("3003${CHEMIN_SOCKET}/:path*`"));
  check("next.config.ts : les MÊMES familles que le Caddyfile, routées vers 3004",
    next.includes(`FAMILLES_FICHIERS = [${FAMILLES_3004.map((f) => `"${f}"`).join(", ")}]`) && next.includes("3004/${famille}/:path*`"));
}

function gardeClientPasserelle() {
  const socketClient = read("src/lib/socket.ts");
  const libService = read("src/lib/service.ts");
  check("client : la socket utilise SOCKET_PATH = /socket.io/ sur l'origine de la page",
    socketClient.includes('export const SOCKET_PATH = "/socket.io/";') && socketClient.includes("path: SOCKET_PATH") && socketClient.includes("io({"));
  check("client : serviceUrl ne porte plus de port (SERVICE_PORT/FILES_PORT retirés)",
    !libService.includes("export const SERVICE_PORT") && !libService.includes("export const FILES_PORT") && !codeSeul(libService).includes("XTransformPort"));
  const srcTsx = (readdirSync(join(ROOT, "src"), { recursive: true }) as string[])
    .map((f) => `src/${String(f).replace(/\\/g, "/")}`)
    .filter((f) => /\.tsx?$/.test(f));
  const etiquettes = srcTsx.filter((rel) => codeSeul(read(rel)).includes("XTransformPort"));
  check("interface : aucune étiquette XTransformPort hors commentaires", etiquettes.length === 0, etiquettes.join(", "));
  const sw = codeSeul(read("public/sw.js"));
  check("service worker : la socket et les familles de fichiers ne sont jamais mises en cache",
    sw.includes('"/socket.io/"') && FAMILLES_3004.every((f) => sw.includes(f)) && !sw.includes("XTransformPort"));
}

function gardeLanceursPasserelle() {
  const ps1 = read("desktop/hermes-ui.ps1");
  const sh = read("desktop/hermes-ui.sh");
  check("lanceur ps1 : le Caddyfile généré porte le port sur les DEUX noms, la sonde passe par /socket.io/",
    ps1.includes("-replace '127\\.0\\.0\\.1:81,'") && ps1.includes("-replace 'localhost:81 \\{'") && codeSeul(ps1).includes(SONDE_LIAISON));
  check("lanceur sh : le Caddyfile généré porte le port sur les DEUX noms, la sonde passe par /socket.io/",
    sh.includes("http://127\\.0\\.0\\.1:81, http://localhost:81 {") && codeSeul(sh).includes(SONDE_LIAISON));
}

/** [199] Browsing agent (§7.8) : les pages consultées viennent des trames
 *  d'outils du tour gateway — extraction pure, pastille en direct, sources
 *  persistées avec leur origine. Aucune page inventée, aucun appel tiers
 *  pour un favicon. */
function gardeBrowsingAgent() {
  console.log("[199] Browsing agent : pages consultées des outils, pas d'invention");
  const extracteur = read("mini-services/hermes-chat/browse-sources.ts");
  check("extracteur : web_search lit le JSON du moteur, URL validée par URL(), plafond posé",
    extracteur.includes("data?.web") && extracteur.includes("new URL(") && extracteur.includes("PAGES_MAX"));
  const sink = read("mini-services/hermes-chat/gateway-events.ts");
  check("sink : seules les trames tool.complete RÉUSSIES livrent des pages",
    sink.includes("collecterPages(evt, payload, toolName)") &&
      sink.includes('evt !== "tool.complete" || payload?.is_error === true'));
  const tour = read("mini-services/hermes-chat/turn-runner.ts");
  check("tour : pages poussées en direct (stream:browse) et versées dans les sources",
    tour.includes('io.emit("stream:browse"') &&
      tour.includes("sourcesEtOrigine(webSources, browseHits)"));
  check("tour : le pool garde la priorité (bouton Web) sur les pages de l'agent",
    tour.includes('if (pool?.length) return { sources: pool, origin: "pool" };') &&
      tour.indexOf('origin: "pool"') < tour.indexOf('origin: "tools"'));
  const store = read("mini-services/hermes-chat/store-messages.ts");
  check("store : l'origine des sources est persistée (colonne sources_origin)",
    store.includes("sources_origin") && store.includes("msg.sourcesOrigin ?? null"));
  const schema = read("mini-services/hermes-chat/schema.ts");
  check("schéma : migration douce additive (sources_origin TEXT)", schema.includes('softAlter(db, "messages", "sources_origin TEXT")'));
  const fil = read("src/components/chat/message-bubble.tsx");
  check("fil : la rangée dit la vérité selon l'origine (Sources / Pages consultées (n))",
    fil.includes('origine?: "pool" | "tools"') && fil.includes("Pages consultées (${sources.length})"));
  const composer = read("src/components/chat/composer.tsx");
  check("composer : pastille branchée sur le tour en vol, aucun favicon tiers",
    composer.includes("useStreamBrowse(") && composer.includes("Pages consultées ({pages.length})") &&
      !composer.includes("favicon") && !composer.includes("google.com/s2"));
  const hooks = read("src/hooks/use-chat-stream.ts");
  check("hooks : stream:browse accumule par URL (pages, pas appels d'outil)",
    hooks.includes("ajouterPageConsultee") && hooks.includes("s.browse.some((b) => b.url === p.hit.url)"));
}

/** [201] OpenCode Go/Zen : surfaces distinctes + `x-opencode-session`
 *  (sans cet en-tête le relais répond 400 MissingSessionID, mesuré). Le
 *  test de clé ET les tours du pool doivent le porter. */
function gardeOpencodeAffinite() {
  console.log("[201] OpenCode Go/Zen : surface dédiée + x-opencode-session partout");
  const mod = read("mini-services/hermes-chat/opencode.ts");
  check("module d'affinité : l'en-tête est celui du moteur, valeur stable en processus",
    mod.includes('OPENCODE_SESSION_HEADER = "x-opencode-session"') &&
      mod.includes("OPENCODE_GO_BASE") && mod.includes("porteeProcessus") &&
      mod.includes("hostname === \"opencode.ai\""));
  const prov = read("mini-services/hermes-chat/providers.ts");
  const iGo = prov.indexOf('name: "opencode Go"');
  const iGenerique = prov.indexOf('name: "opencode",');
  check("catalogue : l'entrée Go précède l'entrée « opencode » générique", iGo > 0 && iGenerique > iGo);
  check("catalogue : surface Go = /zen/go/v1, test sur SA liste de modèles",
    prov.includes('defaultBaseUrl: "https://opencode.ai/zen/go/v1"') &&
      prov.includes('url: "https://opencode.ai/zen/go/v1/models"'));
  check("test de clé : x-opencode-session part avec la liste", prov.includes("entetesOpencode(caps?.name, testUrl)"));
  check("test de clé : la mini-génération le porte aussi", prov.includes("entetesOpencode(caps.name, probeBase)"));
  const pool = read("mini-services/hermes-chat/llm-pool.ts");
  check("pool : l'endpoint d'appel porte l'en-tête (tous les chemins : chat, liste, compaction)",
    pool.includes("entetesOpencode(row.name, base)") && pool.includes("extraHeaders = { ...(extraHeaders ?? {}), ...opencode }"));
  check("pool : les deux surfaces sont des bases connues",
    pool.includes('"opencode Go": "https://opencode.ai/zen/go/v1"') && pool.includes('"opencode Zen": "https://opencode.ai/zen/v1"'));
}

main().catch((e) => {
  console.error("Erreur du test :", e);
  process.exit(1);
});
