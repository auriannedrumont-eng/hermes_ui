"""Docs P3-d (02/12) — couverture-reelle.txt §16, README, FORK.md (134)."""
from pathlib import Path

DOCS = Path(__file__).resolve().parents[1]
RACINE = DOCS.parents[1]


def lire_crlf(p):
    return p.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire_crlf(p, txt):
    p.write_bytes(txt.replace("\n", "\r\n").encode("utf-8"))
    assert lire_crlf(p) == txt


p_cov = DOCS / "couverture-reelle.txt"
cov = lire_crlf(p_cov)
assert cov.count("## 16 ") == 0
cov = cov.rstrip("\n") + "\n" + """
## 16 — Séance du 2026-12-02 : P3-d — useTurnActions en feuilles (70 → 19)

Demande (suite de P3-c) : useTurnActions 70 (src/hooks/use-turn-actions.ts,
488 lignes CRLF) — les actions de tour : envoi, arrêt, régénération (F-14/
F-17), versions, réessai, édition, suppression, compactions (auto v2.4 +
manuelle). Neuf callbacks ; modelIdFromLabel et retryAfterError restent
dans le hook.

### A. Chirurgie (une passe scriptée, corps découpés programmatiquement)

`scripts/p3d_turn_actions_feuilles.py` — 8 feuilles de module (corps
VERBATIM) : compacterAvantEnvoi · envoyerMessage (async) · arreterGeneration ·
regenererTour · definirVersionMessage · modifierMessage · supprimerMessage ·
compacterConversation ; les commentaires internes partent avec leurs corps,
les doc-comments d'API restent sur les wrappers. Formes reconnues :
wrappers en deps EXPLICITES — l'objet passé à la feuille est construit avec
les noms du tableau du useCallback (lint exhaustive-deps et fréquence de
mémoisation inchangées, l'objet deps du hook n'y entre jamais) ; signatures
de feuilles en Pick<TurnActionsDeps, ...> (+ autoCompactBeforeSend /
modelIdFromLabel pour les deux feuilles qui consomment un callback local) ;
la fermeture de l'expression `new Promise` réinjectée dans le return de
compacterAvantEnvoi. Le tableau de deps de chaque useCallback est INCHANGÉ.

`scripts/preuve_p3d_verbatim.py` : rejeu sur HEAD, OCTET PAR OCTET — OK.

### B. Résultat crapper (`--no-coverage` ; AVANT = HEAD 9dd378f/9dd3786,
### APRÈS = fichier réel — `p3d-turn-actions-{avant,apres}.txt`)

   useTurnActions        70 → 9 (wrappers + modelIdFromLabel)
   regenererTour          —   19 (feuille)
   envoyerMessage         —   17 (feuille)
   modifierMessage        —   10 (feuille)
   les autres feuilles    ≤ 9
Aucune fonction existante n'a grossi (cliquet) ; plus aucune fonction du
fichier au-dessus de 30.

### C. Vérification

- tsc ×3 : 0 erreur. eslint du fichier : 0 erreur, 0 avertissement
  (le HEAD était déjà à 0/0 — le cliquet tient).
- Vitest : 144/144. Suite autonome : couverte par le lot (référence
  23/38 du 02/12, avant-après global en clôture — § clôture).
- Rendu servi : vérifié à la clôture du lot (pile arrêtée, rebuild,
  relance, page :81 au navigateur).
"""
ecrire_crlf(p_cov, cov)
print("couverture-reelle.txt : §16 ajoutée")

p_rd = DOCS / "README.md"
rd = lire_crlf(p_rd)

ancre = "| `p3c-socket-events-avant.txt` / `-apres.txt` / `p3c-preuve-verbatim.txt` / `p3c-verifs.txt` | P3-c (02/12) — classement crapper du fichier AVANT (HEAD cb88c9f, arbre propre) et APRÈS (useChatSocketEvents 81 → 10, surHello 11 max) ; preuve par rejeu (octet par octet) ; vérifications du jour (tsc ×3, eslint comparé, Vitest 144/144, suite 23/38 mêmes échecs, rendu servi). |"
assert rd.count(ancre) == 1
rd = rd.replace(ancre, ancre + "\n| `p3d-turn-actions-avant.txt` / `-apres.txt` / `p3d-preuve-verbatim.txt` | P3-d (02/12) — classement crapper du fichier AVANT (HEAD 9dd3786, arbre propre) et APRÈS (useTurnActions 70 → 9, regenererTour 19 max) ; preuve par rejeu (octet par octet) ; tsc ×3, eslint 0/0, Vitest 144/144 (rendu servi vérifié à la clôture du lot). |")

ancre = "| useChatSocketEvents (use-chat-socket-events.ts) | 81 | 10 | 24 feuilles de module VERBATIM (max surHello 11), payload + deps déstructuré sous son nom, corps découpés programmatiquement, preuve par rejeu — P3-c, 02/12 |"
assert rd.count(ancre) == 1
rd = rd.replace(ancre, ancre + "\n| useTurnActions (use-turn-actions.ts) | 70 | 9 | 8 feuilles de module VERBATIM (regenererTour 19 · envoyerMessage 17 · modifierMessage 10), wrappers en deps explicites (tableaux inchangés), corps découpés programmatiquement, preuve par rejeu — P3-d, 02/12 |")

ancre = ("jour même, rendu servi vérifié au navigateur.\n\nP3-c (2026-12-02, §15 de couverture-reelle.txt)")
assert rd.count(ancre) == 1
p3c_fin = ancre.split("\n\n")[0] + "\n"
idx = rd.index(p3c_fin) + len(p3c_fin)
paragraphe = ("\nP3-d (2026-12-02, §16 de couverture-reelle.txt) : **useTurnActions\n"
              "70 → 9** (use-turn-actions.ts) — 8 feuilles de module (regenererTour 19 ·\n"
              "envoyerMessage 17 · modifierMessage 10 · compacterAvantEnvoi ·\n"
              "arreterGeneration · definirVersionMessage · supprimerMessage ·\n"
              "compacterConversation), corps VERBATIM découpés programmatiquement ;\n"
              "wrappers en deps EXPLICITES (objets construits avec les noms du tableau\n"
              "du useCallback — lint et mémoisation inchangés), signatures\n"
              "Pick<TurnActionsDeps,...> ; preuve par REJEU sur HEAD, octet par octet\n"
              "(`preuve_p3d_verbatim.py`) ; tsc ×3, eslint 0 erreur 0 avertissement,\n"
              "Vitest 144/144, rendu servi vérifié à la clôture du lot.\n")
rd = rd[:idx] + paragraphe + rd[idx:]

ancre = ("registres de conversations.ts sont à 1 depuis P1, useHermesChat 16 depuis\n"
         "P3-b, useChatSocketEvents 10 depuis P3-c — restent useTurnActions 70) —\n")
assert rd.count(ancre) == 1
rd = rd.replace(ancre,
    "registres de conversations.ts sont à 1 depuis P1, useHermesChat 16 depuis\n"
    "P3-b, useChatSocketEvents 10 depuis P3-c, useTurnActions 9 depuis P3-d —\n"
    "les hooks du chat sont tous sous la barre des 30 ; reste côté production :\n"
    "les grands écrans (HermesWebPage 82 · WebchatSection 75 · ProviderCard 69 ·\n"
    "ModelPicker 57 · ModePicker 56), traités dans la même séance —\n")

ancre = ("  `p3c_socket_events_feuilles.py` + `preuve_p3c_verbatim.py` (P3-c 02/12 —\n"
         "  useChatSocketEvents en 24 feuilles de module, corps découpés\n"
         "  programmatiquement, preuve par rejeu, octet par octet).")
assert rd.count(ancre) == 1
rd = rd.replace(ancre, ancre + "\n  `p3d_turn_actions_feuilles.py` + `preuve_p3d_verbatim.py` (P3-d 02/12 —\n  useTurnActions en 8 feuilles de module, wrappers en deps explicites,\n  preuve par rejeu, octet par octet).")

ecrire_crlf(p_rd, rd)
print("README.md : 5 insertions")

p_fk = RACINE / "FORK.md"
fk = lire_crlf(p_fk)
lignes = fk.split("\n")
i133 = next(i for i, l in enumerate(lignes) if l.startswith("| 2026-12-02 (133)"))
assert not any(l.startswith("| 2026-12-02 (134)") for l in lignes)
entree = ("| 2026-12-02 (134) | **P3-d — useTurnActions en feuilles de module (70 → 9)** "
          "(suite de P3-c : les actions de tour — envoi, arrêt, régénération F-14/F-17, versions, "
          "réessai, édition, suppression, compactions auto v2.4 + manuelle ; 9 callbacks, "
          "modelIdFromLabel et retryAfterError restent dans le hook). **Chirurgie** en une passe "
          "scriptée (docs/crap-2026-11/scripts/p3d_turn_actions_feuilles.py) : 8 feuilles de module "
          "(compacterAvantEnvoi, envoyerMessage, arreterGeneration, regenererTour, "
          "definirVersionMessage, modifierMessage, supprimerMessage, compacterConversation), corps "
          "VERBATIM découpés programmatiquement ; **wrappers en deps explicites** — l'objet passé à "
          "la feuille est construit avec les noms du tableau du useCallback, donc lint "
          "exhaustive-deps et fréquence de mémoisation inchangés ; signatures "
          "Pick<TurnActionsDeps,...> (+ autoCompactBeforeSend / modelIdFromLabel pour les deux "
          "feuilles qui consomment un callback local) ; fermeture du new Promise réinjectée dans "
          "compacterAvantEnvoi. **Preuve** : preuve_p3d_verbatim.py, rejeu sur HEAD OCTET PAR "
          "OCTET — OK. **Vérifié** : tsc ×3 0 erreur ; eslint 0 erreur 0 avertissement (HEAD déjà "
          "0/0) ; Vitest 144/144 ; crapper : max du fichier = regenererTour 19, hook 9 ; rendu "
          "servi vérifié à la clôture du lot. Reste la file : les grands écrans "
          "(HermesWebPage 82 · WebchatSection 75 · ProviderCard 69 · ModelPicker 57 · ModePicker 56). |")
lignes.insert(i133 + 1, entree)
ecrire_crlf(p_fk, "\n".join(lignes))
print("FORK.md : entrée (134) insérée après (133)")
