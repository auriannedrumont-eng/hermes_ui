"""Preuve P2 (30/11) — chatRegenerate : feuilles VERBATIM.

Usage :
  python preuve_p2_verbatim.py <avant.ts> <apres.ts>

Refuse toute différence hors formes reconnues :
1. DISPARU : uniquement l'ancienne ligne d'import (ChatMessage ajouté).
2. APPARU : uniquement la liste blanche ci-dessous — appels de feuilles,
   signatures, commentaires d'en-tête, import. AUCUNE ligne de corps.
3. Chaque corps de feuille relu dans APRÈS existe TEL QUEL, ligne à ligne,
   dans AVANT (les blocs déplacés existaient déjà dans chatRegenerate).
Sortie 0 = PREUVE OK ; 1 = refus avec la première divergence.
"""
import sys
from collections import Counter
from pathlib import Path

LIGNE_IMPORT_AVANT = 'import type { Attachment, Project, TurnSettings } from "../types";'

# Toutes les lignes autorisées à APPARAÎTRE (multiset exact, ordre libre).
LISTE_BLANCHE_APPARUES = [
    'import type { Attachment, ChatMessage, Project, TurnSettings } from "../types";',
    # séparateurs et accolades des 4 feuilles
    "", "", "", "", "",
    "}", "}", "}", "}",
    "  ) {", "  ) {", "  ) {", "  ) {",
    # appels dans chatRegenerate + fermetures
    "      restaurerReponsesSansUtilisateur(conversationId, groups, cb);",
    "      await lancerDuoDepuisModeCompare(",
    "        conversationId, lastUser, turnSettings, groups, restoreFor, idA, idB,",
    "      );",
    "      await lancerDuoCompareExplicite(",
    "        conversationId, lastUser, turnSettings, groups, restoreFor, compareIds,",
    "      );",
    "    await lancerTourRegenere(",
    "      conversationId, lastUser, payload, variant, turnSettings, groups, restoreFor,",
    "    );",
    # en-tête de section
    "// ── Feuilles de chat:regenerate (audit CRAP 30/11, P2) : un chemin de tour =",
    "// une fonction de module, corps VERBATIM (commentaires déplacés avec eux,",
    "// arguments identiques) ; le handler ne garde que les gardes, la supersession",
    "// et le choix du chemin.",
    # signatures des 4 feuilles
    "function restaurerReponsesSansUtilisateur(",
    "    conversationId: string,", "    conversationId: string,",
    "    conversationId: string,", "    conversationId: string,",
    "    groups: { plain?: string; a?: string; b?: string },",
    "    groups: { plain?: string; a?: string; b?: string },",
    "    groups: { plain?: string; a?: string; b?: string },",
    "    groups: { plain?: string; a?: string; b?: string },",
    "    cb?: (data: unknown) => void",
    "async function lancerDuoDepuisModeCompare(",
    "    lastUser: ChatMessage,", "    lastUser: ChatMessage,", "    lastUser: ChatMessage,",
    "    turnSettings: TurnSettings,", "    turnSettings: TurnSettings,",
    "    turnSettings: TurnSettings,",
    "    restoreFor: (g?: string) => { group: string; id: string } | null,",
    "    restoreFor: (g?: string) => { group: string; id: string } | null,",
    "    idA: string,", "    idB: string",
    "// Duo de tours A/B sur les voix du mode compare (C-08 : le client n'envoie",
    "// plus compare depuis F-30 — le service fait foi).",
    "async function lancerDuoCompareExplicite(",
    "    compareIds: [string, string]",
    "// Duo de tours A/B sur une paire explicite (F-17 : variante ou comparaison).",
    "async function lancerTourRegenere(",
    "    payload: { model?: string; webSearch?: boolean },",
    '    variant: "a" | "b" | undefined,',
    "    restoreFor: (g?: string) => { group: string; id: string } | null",
    "// Tour simple (pas de comparaison) : corps VERBATIM du chat:regenerate d'origine.",
]


def lire(p: str) -> list:
    return Path(p).read_bytes().decode("utf-8").replace("\r\n", "\n").split("\n")


def corps_de_feuille(lignes: list, nom: str) -> list:
    """Lignes du corps d'une feuille dans APRÈS, de «  ) { » à l'accolade « } »."""
    debut = next(i for i, l in enumerate(lignes) if nom in l and l.endswith("("))
    ouvrante = next(i for i in range(debut, len(lignes)) if lignes[i] == "  ) {")
    fermante = next(i for i in range(ouvrante + 1, len(lignes)) if lignes[i] == "}")
    return lignes[ouvrante + 1 : fermante]


def present_contigu(aiguille: list, meule: list) -> bool:
    n = len(aiguille)
    return any(meule[i : i + n] == aiguille for i in range(len(meule) - n + 1))


def main() -> None:
    avant, apres = lire(sys.argv[1]), lire(sys.argv[2])
    ca, cn = Counter(avant), Counter(apres)

    manquantes = list((ca - cn).elements())
    if manquantes != [LIGNE_IMPORT_AVANT]:
        print("REFUS — lignes disparues hors liste :", manquantes[:5])
        raise SystemExit(1)

    apparues = Counter((cn - ca).elements())
    blanche = Counter(LISTE_BLANCHE_APPARUES)
    if apparues != blanche:
        en_trop = list((apparues - blanche).elements())
        manquantes_bl = list((blanche - apparues).elements())
        print("REFUS — apparues hors liste :", [repr(x) for x in en_trop[:5]])
        print("        attendues absentes :", [repr(x) for x in manquantes_bl[:5]])
        raise SystemExit(1)

    # Chaque corps de feuille existait TEL QUEL dans AVANT.
    for nom in (
        "function restaurerReponsesSansUtilisateur",
        "async function lancerDuoDepuisModeCompare",
        "async function lancerDuoCompareExplicite",
        "async function lancerTourRegenere",
    ):
        corps = corps_de_feuille(apres, nom)
        if not present_contigu(corps, avant):
            print(f"REFUS — corps de {nom} introuvable TEL QUEL dans l'avant")
            raise SystemExit(1)
        print(f"corps {nom.split()[-1]} : {len(corps)} lignes identiques ligne à ligne à l'avant")

    print("\nPREUVE OK — aucune différence de comportement observable hors formes reconnues")


if __name__ == "__main__":
    main()
