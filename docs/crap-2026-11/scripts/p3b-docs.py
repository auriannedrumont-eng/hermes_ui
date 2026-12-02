"""Docs P3-b (02/12) — couverture-reelle.txt §14, README (Contenu, bilan,
séance, prochaines cibles, scripts), FORK.md §9 entrée (132).
Les trois fichiers sont 100 % CRLF : lecture normalisée \n, réécriture CRLF.
Usage : python p3b-docs.py
"""
from pathlib import Path

DOCS = Path(__file__).resolve().parents[1]
RACINE = DOCS.parents[1]


def lire_crlf(p: Path) -> str:
    # Normalise tout en \n ; ecrire_crlf réémet 100 % CRLF (convention du dépôt).
    return p.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire_crlf(p: Path, txt: str) -> None:
    p.write_bytes(txt.replace("\n", "\r\n").encode("utf-8"))
    assert lire_crlf(p) == txt


# ── 1. couverture-reelle.txt §14 ─────────────────────────────────────────
p_cov = DOCS / "couverture-reelle.txt"
cov = lire_crlf(p_cov)
assert cov.count("## 14 ") == 0
cov = cov.rstrip("\n") + "\n" + """
## 14 — Séance du 2026-12-02 : P3-b — useHermesChat en feuilles de module (88 → 16)

Demande (suite de P3-a) : la file — useHermesChat 88 (le hook orchestrateur
du chat, src/hooks/use-hermes-chat.ts, 738 lignes CRLF). Le hook est déjà
squelettique (8 sous-hooks depuis les vagues 3-4) ; le CC restant vit dans
les useMemo/useCallback internes et les champs dérivés du return.

### A. Chirurgie (une passe scriptée, corps découpés programmatiquement)

`scripts/p3b_hermes_chat_feuilles.py` — dix feuilles de module pures, corps
VERBATIM découpés entre marqueurs uniques du fichier courant (identiques par
construction, zéro transcription) ; le hook ne garde que l'état, le câblage
et l'ordre :

  promptInfoDe (idiome prompt ternaire ×2 reconnu) · etatTourDe ·
  modeEffectifDe · chargerPromptActif + suivreChangementPrompt (effet F-11)
  · appliquerChangementMode · appliquerListeModeles (models:list) ·
  brancherGateway (gateway:set) · baseContexteDe (jauge, useMemo) ·
  projectionServeur (champs dérivés du return, diffusés par spread —
  l'ordre des clés d'un objet littéral n'est pas un contrat).

`scripts/preuve_p3b_verbatim.py` : rejoue la transformation sur l'état HEAD
et compare OCTET PAR OCTET au fichier livré — PREUVE OK.

### B. Résultat crapper (`--no-coverage` ; AVANT = HEAD 0de35bc, arbre
### propre — APRÈS = fichier réel — `p3b-use-hermes-chat-avant/apres.txt`)

   useHermesChat         88 → 16
   projectionServeur      —   22 (feuille)
   baseContexteDe         —   14 (feuille)
   les autres feuilles    ≤ 9
Aucune fonction existante n'a grossi (cliquet) ; plus aucune fonction du
fichier au-dessus de 30.

### C. Vérification (même jour, pile vivante inchangée entre les deux runs)

- tsc ×3 : 0 erreur (front, mini-service, scripts).
- eslint du fichier : 0 erreur, 23 avertissements contre 24 au HEAD
  (worktree détaché) — l'un disparaît : l'import `ModelOption` jusqu'ici
  inutilisé est consommé par les feuilles ; les 22 autres sont identiques
  (lignes décalées).
- Vitest : 144/144. Suite autonome : 24/38, 1 ignoré, les MÊMES 13 échecs
  avant/après (HEAD matérialisé par checkout du seul fichier, puis
  restauration re-prouvée octet par octet). Écart avec la référence P3-a
  (23/38, 14 échecs, 30/11) : un test de plus passe aujourd'hui des DEUX
  côtés — dérive d'environnement entre séances, pas de la retouche
  (prouvé : le HEAD d'aujourd'hui donne aussi 24/38).
- Rendu servi : pile arrêtée, rebuild, relance, page :81 vérifiée au
  navigateur (détails dans `p3b-verifs.txt`).
"""
ecrire_crlf(p_cov, cov)
print("couverture-reelle.txt : §14 ajoutée")

# ── 2. README ────────────────────────────────────────────────────────────
p_rd = DOCS / "README.md"
rd = lire_crlf(p_rd)

# 2a. Table Contenu — après la ligne P3-a.
ancre = "| `p3-run-turn-apres.txt` / `p3-preuve-verbatim.txt` / `p3-sondes.txt` | P3-a (30/11) — classement crapper du fichier APRÈS (runAssistantTurn 77 → 28) ; preuve par rejeu de la chaîne (octet par octet) ; tour WS réel (deltas) + sonde regenerate 9/9. |"
assert rd.count(ancre) == 1
rd = rd.replace(ancre, ancre + "\n| `p3b-use-hermes-chat-avant.txt` / `-apres.txt` / `p3b-preuve-verbatim.txt` / `p3b-verifs.txt` | P3-b (02/12) — classement crapper du hook AVANT (HEAD 0de35bc, arbre propre) et APRÈS (useHermesChat 88 → 16, projectionServeur 22 max) ; preuve par rejeu (octet par octet) ; vérifications du jour (tsc ×3, eslint comparé, Vitest 144/144, suite 24/38 mêmes échecs, rendu servi). |")

# 2b. Bilan Refactoring — après la ligne P3-a.
ancre = "| runAssistantTurn (turn-runner.ts) | 77 | 28 | idiome varianteSeule ×14, 8 feuilles (preparerTour 19 · runConnecteurStage · creerEmetteurOutil · runOrchestreStage · resoudreSessionMoteur · systemPromptGateway · runWebchatStage · 3 closures d'émission) — P3-a, 30/11 |"
assert rd.count(ancre) == 1
rd = rd.replace(ancre, ancre + "\n| useHermesChat (use-hermes-chat.ts) | 88 | 16 | 10 feuilles de module VERBATIM (projectionServeur 22 · baseContexteDe 14 · promptInfoDe · etatTourDe · modeEffectifDe · chargerPromptActif · suivreChangementPrompt · appliquerChangementMode · appliquerListeModeles · brancherGateway), corps découpés programmatiquement, preuve par rejeu — P3-b, 02/12 |")

# 2c. Paragraphe de séance — après le paragraphe P3-a.
ancre = "Vitest 144/144, suite 23/38 mêmes 14 échecs, tsc ×3, eslint = les 6\navertissements préexistants au HEAD.\n"
assert rd.count(ancre) == 1
rd = rd.replace(ancre, ancre + "\nP3-b (2026-12-02, §14 de couverture-reelle.txt) : **useHermesChat 88 → 16**\n(use-hermes-chat.ts) — dix feuilles de module pures, corps VERBATIM découpés\nprogrammatiquement entre marqueurs uniques (projectionServeur 22 ·\nbaseContexteDe 14 · promptInfoDe — idiome prompt ×2 · etatTourDe ·\nmodeEffectifDe · chargerPromptActif + suivreChangementPrompt ·\nappliquerChangementMode · appliquerListeModeles · brancherGateway), preuve\npar REJEU sur HEAD, octet par octet (`preuve_p3b_verbatim.py`) ; tsc ×3,\neslint 23 avertissements contre 24 au HEAD (l'import ModelOption inutilisé\nest consommé par les feuilles), Vitest 144/144, suite 24/38 avec les MÊMES\n13 échecs avant/après le jour même, rendu servi vérifié au navigateur.\n")

# 2d. Prochaines cibles — la file change.
ancre = ("Prochaines cibles (classement après la vague 7 complète) : plus aucune\n"
         "fonction de production au-dessus de CC 100 ; la file reste à la demande\n"
         "(HermesWebPage 82 · WebchatSection 75 côté UI ; côté service, les registres de\n"
         "conversations.ts sont à 1 depuis P1 — restent useHermesChat 86, runAssistantTurn 84,\n"
         "useChatSocketEvents 81) —\n"
         "le chantier CRAP atteint son objectif posé à l'ouverture.")
assert rd.count(ancre) == 1
rd = rd.replace(ancre, ("Prochaines cibles (classement après la vague 7 complète, mis à jour P3-b) :\n"
                        "plus aucune fonction de production au-dessus de CC 100 ; la file reste à\n"
                        "la demande (HermesWebPage 82 · WebchatSection 75 côté UI ; côté service, les\n"
                        "registres de conversations.ts sont à 1 depuis P1, useHermesChat 16 depuis\n"
                        "P3-b — restent useChatSocketEvents 81, useTurnActions 70) —\n"
                        "le chantier CRAP atteint son objectif posé à l'ouverture."))

# 2e. Scripts — après l'entrée P3-a.
ancre = ("  `p3a_run_turn_idiomes.py` + `p3b_run_turn_chemins.py` +\n"
         "  `p3c_run_turn_preparation.py` + `preuve_p3_verbatim.py` (P3-a 30/11 —\n"
         "  runAssistantTurn en 8 feuilles, preuve par rejeu de la chaîne, octet par\n"
         "  octet).")
assert rd.count(ancre) == 1
rd = rd.replace(ancre, ancre + "\n  `p3b_hermes_chat_feuilles.py` + `preuve_p3b_verbatim.py` (P3-b 02/12 —\n  useHermesChat en 10 feuilles de module, corps découpés programmatiquement\n  entre marqueurs uniques, preuve par rejeu, octet par octet).")

ecrire_crlf(p_rd, rd)
print("README.md : 5 insertions")

# ── 3. FORK.md — entrée (132) après (131) ────────────────────────────────
p_fk = RACINE / "FORK.md"
fk = lire_crlf(p_fk)
lignes = fk.split("\n")
i131 = next(i for i, l in enumerate(lignes) if l.startswith("| 2026-11-30 (131)"))
assert not any(l.startswith("| 2026-12-02 (132)") for l in lignes)
entree = ("| 2026-12-02 (132) | **P3-b — useHermesChat en feuilles de module (88 → 16)** "
          "(suite de P3-a : le hook orchestrateur du chat, src/hooks/use-hermes-chat.ts — "
          "dernière fonction lourde du front avec useChatSocketEvents 81). **Chirurgie** en une passe "
          "scriptée (docs/crap-2026-11/scripts/p3b_hermes_chat_feuilles.py) : dix feuilles de module "
          "pures — promptInfoDe (idiome prompt ternaire ×2), etatTourDe, modeEffectifDe, "
          "chargerPromptActif + suivreChangementPrompt (effet F-11), appliquerChangementMode, "
          "appliquerListeModeles, brancherGateway, baseContexteDe (jauge), projectionServeur "
          "(champs dérivés du return, spread) — corps VERBATIM découpés programmatiquement entre "
          "marqueurs uniques (identiques par construction, zéro transcription). **Preuve** : "
          "preuve_p3b_verbatim.py rejoue la transformation sur HEAD, OCTET PAR OCTET — OK. "
          "**Vérifié** : tsc ×3 0 erreur ; eslint 23 avertissements contre 24 au HEAD "
          "(l'import ModelOption jusqu'ici inutilisé est consommé, aucun nouveau) ; Vitest 144/144 ; "
          "suite autonome 24/38, mêmes 13 échecs avant/après le jour même (HEAD matérialisé par "
          "checkout du fichier, restauration re-prouvée) — la référence P3-a (23/38, 14 échecs) "
          "dérive d'environnement, prouvée des deux côtés ; crapper : plus aucune fonction du "
          "fichier au-dessus de 30 (projectionServeur 22 max) ; rendu servi vérifié après rebuild. "
          "Reste la file : useChatSocketEvents 81, useTurnActions 70. |")
lignes.insert(i131 + 1, entree)
ecrire_crlf(p_fk, "\n".join(lignes))
print("FORK.md : entrée (132) insérée après (131)")
