"""Docs P3-c (02/12) — couverture-reelle.txt §15, README (Contenu, bilan,
séance, prochaines cibles, scripts), FORK.md §9 entrée (133).
Les trois fichiers sont 100 % CRLF : lecture normalisée \n, réécriture CRLF.
Usage : python p3c-docs.py
"""
from pathlib import Path

DOCS = Path(__file__).resolve().parents[1]
RACINE = DOCS.parents[1]


def lire_crlf(p: Path) -> str:
    return p.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire_crlf(p: Path, txt: str) -> None:
    p.write_bytes(txt.replace("\n", "\r\n").encode("utf-8"))
    assert lire_crlf(p) == txt


# ── 1. couverture-reelle.txt §15 ─────────────────────────────────────────
p_cov = DOCS / "couverture-reelle.txt"
cov = lire_crlf(p_cov)
assert cov.count("## 15 ") == 0
cov = cov.rstrip("\n") + "\n" + """
## 15 — Séance du 2026-12-02 : P3-c — useChatSocketEvents en feuilles (81 → 10)

Demande (suite de P3-b) : useChatSocketEvents 81 (src/hooks/
use-chat-socket-events.ts, 591 lignes CRLF) — le câblage socket du chat :
un seul useEffect de ~460 lignes portant 24 handlers.

### A. Chirurgie (une passe scriptée, corps découpés programmatiquement)

`scripts/p3c_socket_events_feuilles.py` — 24 feuilles de module pures
(payload + deps déstructuré sous SON NOM, corps VERBATIM) : surHello ·
surEtatMiseAJour · surConversationSupprimee · surConversationCompactee ·
surArtefactCree/Delta/MisAJour · surMessageAjoute/Supprime ·
surMessagesRetires/MisAJour/Remplaces/Rafraichis ·
surConversationsEpinglees/Creees/Renommees · surProjetCree/Renomme/
Supprime · surProjetsReordonnes/MisAJour · surConversationDeplacee ·
surConversationModeChange · surArretSysteme ; les commentaires d'origine
accompagnent leurs corps. Deux formes reconnues en plus des appels :
déstructure du hook ÉMONDÉE des 17 noms partis avec les feuilles ;
param `_p` sur surArretSysteme (payload non lu). onConnect /
onDisconnect restent dans le hook : propriété du disconnectTimer partagé
(let réassigné par des callbacks). Le câblage on/off et le tableau de
deps du useEffect ne bougent pas — les wrappers gardent le même nom,
donc le même nettoyage.

`scripts/preuve_p3c_verbatim.py` : rejeu sur HEAD, OCTET PAR OCTET —
PREUVE OK.

### B. Résultat crapper (`--no-coverage` ; AVANT = HEAD cb88c9f, arbre
### propre — APRÈS = fichier réel — `p3c-socket-events-avant/apres.txt`)

   useChatSocketEvents   81 → 10
   surHello               —   11 (feuille, la plus lourde)
   les autres feuilles    ≤ 9
Aucune fonction existante n'a grossi (cliquet) ; plus aucune fonction du
fichier au-dessus de 30.

### C. Vérification (même jour, pile vivante inchangée entre les deux runs)

- tsc ×3 : 0 erreur. eslint du fichier : 0 erreur, 1 avertissement —
  la déps partielle VOLONTAIRE du useEffect (classe déjà présente au
  HEAD, qui en comptait 2 : celle-ci + un argument p inutilisé, depuis
  consommé par surArretSysteme(_p)).
- Vitest : 144/144. Suite autonome : 23/38, 1 ignoré, les MÊMES 14 échecs
  avant/après (HEAD matérialisé par checkout du fichier, restauration
  re-prouvée octet par octet). (24/38 lors de P3-b le même jour : la
  suite dérive d'un run à l'autre ; avant = après reste la preuve.)
- Rendu servi : pile arrêtée, rebuild, relance, page :81 vérifiée au
  navigateur (détails dans `p3c-verifs.txt`).
"""
ecrire_crlf(p_cov, cov)
print("couverture-reelle.txt : §15 ajoutée")

# ── 2. README ────────────────────────────────────────────────────────────
p_rd = DOCS / "README.md"
rd = lire_crlf(p_rd)

ancre = "| `p3b-use-hermes-chat-avant.txt` / `-apres.txt` / `p3b-preuve-verbatim.txt` / `p3b-verifs.txt` | P3-b (02/12) — classement crapper du hook AVANT (HEAD 0de35bc, arbre propre) et APRÈS (useHermesChat 88 → 16, projectionServeur 22 max) ; preuve par rejeu (octet par octet) ; vérifications du jour (tsc ×3, eslint comparé, Vitest 144/144, suite 24/38 mêmes échecs, rendu servi). |"
assert rd.count(ancre) == 1
rd = rd.replace(ancre, ancre + "\n| `p3c-socket-events-avant.txt` / `-apres.txt` / `p3c-preuve-verbatim.txt` / `p3c-verifs.txt` | P3-c (02/12) — classement crapper du fichier AVANT (HEAD cb88c9f, arbre propre) et APRÈS (useChatSocketEvents 81 → 10, surHello 11 max) ; preuve par rejeu (octet par octet) ; vérifications du jour (tsc ×3, eslint comparé, Vitest 144/144, suite 23/38 mêmes échecs, rendu servi). |")

ancre = "| useHermesChat (use-hermes-chat.ts) | 88 | 16 | 10 feuilles de module VERBATIM (projectionServeur 22 · baseContexteDe 14 · promptInfoDe · etatTourDe · modeEffectifDe · chargerPromptActif · suivreChangementPrompt · appliquerChangementMode · appliquerListeModeles · brancherGateway), corps découpés programmatiquement, preuve par rejeu — P3-b, 02/12 |"
assert rd.count(ancre) == 1
rd = rd.replace(ancre, ancre + "\n| useChatSocketEvents (use-chat-socket-events.ts) | 81 | 10 | 24 feuilles de module VERBATIM (max surHello 11), payload + deps déstructuré sous son nom, corps découpés programmatiquement, preuve par rejeu — P3-c, 02/12 |")

ancre = ("jour même, rendu servi vérifié au navigateur.\n")
assert rd.count(ancre) == 1
rd = rd.replace(ancre, ancre + "\nP3-c (2026-12-02, §15 de couverture-reelle.txt) : **useChatSocketEvents\n"
               "81 → 10** (use-chat-socket-events.ts) — 24 feuilles de module pures, corps\n"
               "VERBATIM découpés programmatiquement (max surHello 11), deps déstructuré\n"
               "sous son nom, déstructure du hook émondée des 17 noms partis avec les\n"
               "feuilles, onConnect/onDisconnect gardés (disconnectTimer partagé), preuve\n"
               "par REJEU sur HEAD, octet par octet (`preuve_p3c_verbatim.py`) ; tsc ×3,\n"
               "eslint 1 avertissement (déps partielles volontaires ; le HEAD en comptait\n"
               "2), Vitest 144/144, suite 23/38 avec les MÊMES 14 échecs avant/après le\n"
               "jour même, rendu servi vérifié au navigateur.\n")

ancre = ("Prochaines cibles (classement après la vague 7 complète, mis à jour P3-b) :\n"
         "plus aucune fonction de production au-dessus de CC 100 ; la file reste à\n"
         "la demande (HermesWebPage 82 · WebchatSection 75 côté UI ; côté service, les\n"
         "registres de conversations.ts sont à 1 depuis P1, useHermesChat 16 depuis\n"
         "P3-b — restent useChatSocketEvents 81, useTurnActions 70) —\n"
         "le chantier CRAP atteint son objectif posé à l'ouverture.")
assert rd.count(ancre) == 1
rd = rd.replace(ancre, ("Prochaines cibles (classement après la vague 7 complète, mis à jour P3-c) :\n"
                        "plus aucune fonction de production au-dessus de CC 100 ; la file reste à\n"
                        "la demande (HermesWebPage 82 · WebchatSection 75 côté UI ; côté service, les\n"
                        "registres de conversations.ts sont à 1 depuis P1, useHermesChat 16 depuis\n"
                        "P3-b, useChatSocketEvents 10 depuis P3-c — restent useTurnActions 70) —\n"
                        "le chantier CRAP atteint son objectif posé à l'ouverture."))

ancre = ("  `p3b_hermes_chat_feuilles.py` + `preuve_p3b_verbatim.py` (P3-b 02/12 —\n"
         "  useHermesChat en 10 feuilles de module, corps découpés programmatiquement\n"
         "  entre marqueurs uniques, preuve par rejeu, octet par octet).")
assert rd.count(ancre) == 1
rd = rd.replace(ancre, ancre + "\n  `p3c_socket_events_feuilles.py` + `preuve_p3c_verbatim.py` (P3-c 02/12 —\n  useChatSocketEvents en 24 feuilles de module, corps découpés\n  programmatiquement, preuve par rejeu, octet par octet).")

ecrire_crlf(p_rd, rd)
print("README.md : 5 insertions")

# ── 3. FORK.md — entrée (133) après (132) ────────────────────────────────
p_fk = RACINE / "FORK.md"
fk = lire_crlf(p_fk)
lignes = fk.split("\n")
i132 = next(i for i, l in enumerate(lignes) if l.startswith("| 2026-12-02 (132)"))
assert not any(l.startswith("| 2026-12-02 (133)") for l in lignes)
entree = ("| 2026-12-02 (133) | **P3-c — useChatSocketEvents en feuilles de module (81 → 10)** "
          "(suite de P3-b : le câblage socket du chat — un seul useEffect de ~460 lignes portant 24 handlers). "
          "**Chirurgie** en une passe scriptée (docs/crap-2026-11/scripts/p3c_socket_events_feuilles.py) : "
          "24 feuilles de module pures (payload + deps déstructuré sous son nom), corps VERBATIM découpés "
          "programmatiquement — surHello, surEtatMiseAJour, surConversationSupprimee, surConversationCompactee, "
          "surArtefactCree/Delta/MisAJour, surMessageAjoute/Supprime, surMessagesRetires/MisAJour/Remplaces/Rafraichis, "
          "surConversationsEpinglees/Creees/Renommees, surProjetCree/Renomme/Supprime, surProjetsReordonnes/MisAJour, "
          "surConversationDeplacee, surConversationModeChange, surArretSysteme ; commentaires déplacés avec leurs corps ; "
          "déstructure du hook émondée des 17 noms partis avec les feuilles ; surArretSysteme(_p) (payload non lu) ; "
          "onConnect/onDisconnect gardés dans le hook (disconnectTimer partagé) ; câblage on/off et deps du "
          "useEffect inchangés. **Preuve** : preuve_p3c_verbatim.py, rejeu sur HEAD OCTET PAR OCTET — OK. "
          "**Vérifié** : tsc ×3 0 erreur ; eslint 1 avertissement (déps partielles volontaires — classe au HEAD, "
          "qui en comptait 2) ; Vitest 144/144 ; suite 23/38, mêmes 14 échecs avant/après le jour même "
          "(HEAD matérialisé, restauration re-prouvée) ; crapper : max du fichier = surHello 11, hook 10 ; "
          "rendu servi vérifié après rebuild. Reste la file : useTurnActions 70. |")
lignes.insert(i132 + 1, entree)
ecrire_crlf(p_fk, "\n".join(lignes))
print("FORK.md : entrée (133) insérée après (132)")
