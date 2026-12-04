"""P5-g — llm-streams.ts : streamAnthropicTurn (57) et streamOpenAiTurn (47)
sortent en feuilles ; la boucle de lecture devient UNE seule feuille partagee.

Structure nouvelle : un etat de flux (texte, raisonnement, modele, usage) passe
d'une feuille a l'autre ; `ouvrirFluxDuTour` porte le fetch et la traduction des
erreurs HTTP (le bloc etait recopie a l'identique dans les deux tours) ;
`lireFluxDuTour` porte la boucle SSE ; deux feuilles consomment les trames.

Usage : python docs/crap-2026-11/scripts/p5g_llm_streams_feuilles.py [--dry-run]
"""

import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
CHEMIN = RACINE / "mini-services" / "hermes-chat" / "llm-streams.ts"


def remplacer(texte: str, avant: str, apres: str, fois: int) -> str:
    if texte.count(avant) != fois:
        raise SystemExit(f"{avant!r} en {texte.count(avant)} exemplaire(s) au lieu de {fois}")
    return texte.replace(avant, apres)


def decouper(txt: str) -> str:
    txt = txt.replace("\r\n", "\n")
    if "\r" in txt:
        raise SystemExit("CR isole detecte")
    ls = txt.split("\n")

    def l(n: int) -> str:
        return ls[n - 1]

    def attendu(n: int, valeur: str) -> None:
        if l(n) != valeur:
            raise SystemExit(f"ligne {n} inattendue:\n  attendu {valeur!r}\n  trouve  {l(n)!r}")

    def bloc(a: int, b: int) -> str:
        return "\n".join(ls[a - 1:b])

    attendu(162, "export async function streamOpenAiTurn(")
    attendu(169, "): Promise<PoolTurnResult> {")
    attendu(170, "  const system = req.systemPrompt ?? LOCAL_BASE_PROMPT;")
    attendu(193, "  };")
    attendu(243, "  const consume = (line: string) => {")
    attendu(266, "  };")
    attendu(268, "  try {")
    attendu(290, "  }")
    attendu(291, "  return { content, reasoning, model, provider: endpoint.providerLabel, usage };")
    attendu(292, "}")
    attendu(295, "export async function streamAnthropicTurn(")
    attendu(302, "): Promise<PoolTurnResult> {")
    attendu(303, "  const system = req.systemPrompt ?? LOCAL_BASE_PROMPT;")
    attendu(317, "  };")
    attendu(335, "    if (!res.ok) {")
    attendu(349, "    if (!res.body) throw new Error(`${endpoint.providerLabel} : flux vide`);")
    attendu(366, "  const consume = (line: string) => {")
    attendu(418, "  };")
    attendu(420, "  try {")
    attendu(443, "  return { content, reasoning, model, provider: endpoint.providerLabel, usage };")
    attendu(444, "}")

    corps_openai = bloc(170, 193)
    corps_anthropic = bloc(303, 317)
    erreurs = bloc(335, 349)
    boucle = remplacer(bloc(268, 290), "consume(", "consommer(", 2)
    trame_openai = bloc(244, 265)
    trame_anthropic = bloc(367, 417)

    for avant, apres, fois in [
        ("model = data.model;", "etat.model = data.model;", 1),
        ("usage = {", "etat.usage = {", 1),
        ("reasoning += r;", "etat.reasoning += r;", 1),
        ("content += d.content;", "etat.content += d.content;", 1),
        ("line.trim()", "ligne.trim()", 1),
    ]:
        trame_openai = remplacer(trame_openai, avant, apres, fois)

    for avant, apres, fois in [
        ("line.trim()", "ligne.trim()", 1),
        ("model = data.model;", "etat.model = data.model;", 1),
        ("model = data.message.model;", "etat.model = data.message.model;", 1),
        ("usage = {", "etat.usage = {", 2),
        ("usage?.input", "etat.usage?.input", 2),
        ("usage?.output", "etat.usage?.output", 2),
        ("cost: usage?.cost,", "cost: etat.usage?.cost,", 2),
        ("reasoning += d.thinking;", "etat.reasoning += d.thinking;", 1),
        ("content += d.text;", "etat.content += d.text;", 1),
    ]:
        trame_anthropic = remplacer(trame_anthropic, avant, apres, fois)

    entete = "\n".join(
        [
            "// ── Feuilles des tours streaming (P5-g) ──────────────────────────────",
            "// L'état d'un flux circule d'une feuille à l'autre ; le fetch et la",
            "// traduction des erreurs HTTP sont partagés par les deux styles.",
            "",
            "type EtatFluxDuTour = {",
            "  content: string;",
            "  reasoning: string;",
            "  model: string;",
            "  usage: TurnUsage | undefined;",
            "};",
            "",
            "function corpsDuTourOpenAi(",
            "  req: TurnRequest,",
            "  modelId: string,",
            "  endpoint: LlmEndpoint,",
            "): Record<string, unknown> {",
            corps_openai,
            "  return body;",
            "}",
            "",
            "function corpsDuTourAnthropic(",
            "  req: TurnRequest,",
            "  modelId: string,",
            "): Record<string, unknown> {",
            corps_anthropic,
            "  return body;",
            "}",
            "",
            "async function ouvrirFluxDuTour(",
            "  endpoint: LlmEndpoint,",
            "  chemin: string,",
            "  headers: Record<string, string>,",
            "  body: Record<string, unknown>,",
            "  guard: StreamGuard,",
            "): Promise<Response> {",
            "  let res: Response;",
            "  try {",
            '    res = await fetch(`${endpoint.base}${chemin}`, { redirect: "error",',
            '      method: "POST",',
            "      headers,",
            "      body: JSON.stringify(body),",
            "      signal: guard.signal,",
            "    });",
            "    // Les erreurs HTTP passent par ce try : lancées hors try, elles laissent",
            "    // l'entrée du garde à vie dans activeStreamEntries (flux fantôme éternel",
            "    // dans /diagnostics, timer qui fuit).",
            erreurs,
            "  } catch (err) {",
            "    guard.done();",
            "    throw err;",
            "  }",
            "  // Les en-têtes sont arrivés : le fournisseur vit — le minuteur repart",
            "  // pour la lecture du flux.",
            "  guard.reset();",
            "  return res;",
            "}",
            "",
            "function consommerTrameOpenAi(",
            "  ligne: string,",
            "  etat: EtatFluxDuTour,",
            "  cb: TurnCallbacks,",
            "): void {",
            trame_openai,
            "}",
            "",
            "function consommerTrameAnthropic(",
            "  ligne: string,",
            "  etat: EtatFluxDuTour,",
            "  endpoint: LlmEndpoint,",
            "  cb: TurnCallbacks,",
            "): void {",
            trame_anthropic,
            "}",
            "",
            "async function lireFluxDuTour(",
            "  res: Response,",
            "  guard: StreamGuard,",
            "  cb: TurnCallbacks,",
            "  consommer: (ligne: string) => void,",
            "): Promise<void> {",
            "  let buffer = \"\";",
            "  const decoder = new TextDecoder();",
            "  const reader = res.body!.getReader();",
            "",
            boucle,
            "}",
        ]
    )

    openai = "\n".join(
        [
            "/** POST {base}/chat/completions en streaming (style openai). */",
            "export async function streamOpenAiTurn(",
            "  stallGuard: StreamGuardFactory,",
            "  endpoint: LlmEndpoint,",
            "  secret: string | null,",
            "  modelId: string,",
            "  req: TurnRequest,",
            "  cb: TurnCallbacks,",
            "): Promise<PoolTurnResult> {",
            "  const guard = stallGuard(cb.signal, TURN_STALL_TIMEOUT_MS, endpoint.providerLabel, modelId);",
            "  const body = corpsDuTourOpenAi(req, modelId, endpoint);",
            "  const headers: Record<string, string> = {",
            '    "Content-Type": "application/json",',
            '    ...(endpoint.auth === "bearer" && secret ? { Authorization: `Bearer ${secret}` } : {}),',
            '    ...(endpoint.auth === "x-api-key" && secret ? { "x-api-key": secret } : {}),',
            "    ...(endpoint.extraHeaders ?? {}),",
            "  };",
            '  const res = await ouvrirFluxDuTour(endpoint, "/chat/completions", headers, body, guard);',
            '  const etat: EtatFluxDuTour = { content: "", reasoning: "", model: modelId, usage: undefined };',
            "  await lireFluxDuTour(res, guard, cb, (ligne) => consommerTrameOpenAi(ligne, etat, cb));",
            "  return { ...etat, provider: endpoint.providerLabel };",
            "}",
        ]
    )

    anthropic = "\n".join(
        [
            "/** POST {base}/messages en streaming (style anthropic). */",
            "export async function streamAnthropicTurn(",
            "  stallGuard: StreamGuardFactory,",
            "  endpoint: LlmEndpoint,",
            "  secret: string | null,",
            "  modelId: string,",
            "  req: TurnRequest,",
            "  cb: TurnCallbacks,",
            "): Promise<PoolTurnResult> {",
            "  const guard = stallGuard(cb.signal, TURN_STALL_TIMEOUT_MS, endpoint.providerLabel, modelId);",
            "  const body = corpsDuTourAnthropic(req, modelId);",
            "  const headers: Record<string, string> = {",
            '    "Content-Type": "application/json",',
            '    ...(endpoint.auth === "x-api-key" && secret ? { "x-api-key": secret } : {}),',
            "    ...(endpoint.extraHeaders ?? {}),",
            "  };",
            '  const res = await ouvrirFluxDuTour(endpoint, "/messages", headers, body, guard);',
            '  const etat: EtatFluxDuTour = { content: "", reasoning: "", model: modelId, usage: undefined };',
            "  await lireFluxDuTour(res, guard, cb, (ligne) => consommerTrameAnthropic(ligne, etat, endpoint, cb));",
            "  return { ...etat, provider: endpoint.providerLabel };",
            "}",
        ]
    )

    avant = ls[:160]        # jusqu'a la ligne 160 (le docblock openai est reemis)
    apres = ls[444:]
    sortie = "\n".join(avant + [entete, "", openai, "", anthropic] + apres)

    for nom in (
        "corpsDuTourOpenAi",
        "corpsDuTourAnthropic",
        "ouvrirFluxDuTour",
        "consommerTrameOpenAi",
        "consommerTrameAnthropic",
        "lireFluxDuTour",
    ):
        if sortie.count(f"function {nom}(") != 1:
            raise SystemExit(f"feuille absente ou dupliquee : {nom}")
    if sortie.count("export async function streamOpenAiTurn(") != 1:
        raise SystemExit("streamOpenAiTurn duplique ou absent")
    if sortie.count("export async function streamAnthropicTurn(") != 1:
        raise SystemExit("streamAnthropicTurn duplique ou absent")
    if "const consume = " in sortie:
        raise SystemExit("ancienne closure consume restante")
    if "***" in sortie:
        raise SystemExit("gabarit corrompu : ***")
    return sortie.replace("\n", "\r\n")


def main() -> int:
    sec = "--dry-run" in sys.argv
    avant = CHEMIN.read_bytes().decode("utf-8")
    apres = decouper(avant)
    if sec:
        print(apres.split("export async function streamOpenAiTurn(")[0][-3000:])
        return 0
    CHEMIN.write_bytes(apres.encode("utf-8"))
    print(f"ecrit : {CHEMIN} ({len(apres.splitlines())} lignes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
