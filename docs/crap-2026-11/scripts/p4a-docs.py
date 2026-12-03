"""Docs P4-a (02/12) — couverture-reelle.txt §17, README, FORK.md (135)."""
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
assert cov.count("## 17 ") == 0
cov = cov.rstrip("\n") + "\n" + """
## 17 — Séance du 2026-12-02 : P4-a — HermesWebPage en feuilles (93 → 26)

Demande (suite de P3-d) : HermesWebPage 93 (src/app/page.tsx, 792 lignes
CRLF) — l'orchestrateur de page : partage public (F-13/F-03), exports,
fork, raccourcis clavier, bandeau « écran périmé », réglages sidebar.

### A. Chirurgie (une passe scriptée, corps CALCULÉS — HEAD découpé +
### renommages énumérés, zéro transcription)

`scripts/p4a_page_feuilles.py` :
- le bloc partage (état, purge F-03 pendant le rendu, effets share:get et
  share:changed, handleShareCreate, handleShareRevoke) déménage dans le
  NOUVEAU hook `src/hooks/use-share-conversation.ts` (renommage énuméré
  chat.activeId → activeId) ;
- neuf feuilles de module : webSearchDisponible · exporterConversation ·
  exporterConversationSidebar (param interne finish renommé messages2) ·
  copierIdConversation · creerBranche (async) · outilsDuTour ·
  redimensionSidebar · basculerSidebarBureau · gesteClavier — wrappers en
  deps explicites, tableaux de deps INCHANGÉS, renommages chat.X → X
  énumérés ;
- deux formes JSX/effet : le bandeau « écran périmé » devient le
  composant feuille BandeauEcranPerime (JSX verbatim, onMasquer en prop) ;
  le corps de l'effet onSettingsChanged devient appliquerChangementReglage
  (sidebarRef et setSidebarHidden en params, garde-fou anti-boucle verbatim).

`scripts/preuve_p4a_verbatim.py` : rejeu sur HEAD — page ET hook comparés
OCTET PAR OCTET — OK.

### B. Résultat crapper (--no-coverage ; AVANT = HEAD 39f48ef, arbre
### propre — APRÈS = fichier réel — `p4a-page-{avant,apres}.txt`)

   HermesWebPage         93 → 26
   gesteClavier           —   17 (feuille, la plus lourde)
   les autres feuilles    ≤ 12
Aucune fonction existante n'a grossi (cliquet) ; plus aucune fonction de
la page au-dessus de 30.

### C. Vérification

- tsc ×3 : 0 erreur. eslint (page + hook) : 0 erreur, 0 avertissement.
- Vitest : 144/144. Suite autonome : couverte par le lot (avant-après
  global en clôture).
- Rendu servi : vérifié à la clôture du lot.
"""
ecrire_crlf(p_cov, cov)
print("couverture-reelle.txt : §17 ajoutée")

p_rd = DOCS / "README.md"
rd = lire_crlf(p_rd)

ancre = "| `p3d-turn-actions-avant.txt` / `-apres.txt` / `p3d-preuve-verbatim.txt` | P3-d (02/12) — classement crapper du fichier AVANT (HEAD 9dd3786, arbre propre) et APRÈS (useTurnActions 70 → 9, regenererTour 19 max) ; preuve par rejeu (octet par octet) ; tsc ×3, eslint 0/0, Vitest 144/144 (rendu servi vérifié à la clôture du lot). |"
assert rd.count(ancre) == 1
rd = rd.replace(ancre, ancre + "\n| `p4a-page-avant.txt` / `-apres.txt` / `p4a-preuve-verbatim.txt` | P4-a (02/12) — classement crapper de la page AVANT (HEAD 39f48ef) et APRÈS (HermesWebPage 93 → 26, gesteClavier 17 max) ; preuve par rejeu page + hook (octet par octet) ; tsc ×3, eslint 0/0, Vitest 144/144. |")

ancre = "| useTurnActions (use-turn-actions.ts) | 70 | 9 | 8 feuilles de module VERBATIM (regenererTour 19 · envoyerMessage 17 · modifierMessage 10), wrappers en deps explicites (tableaux inchangés), corps découpés programmatiquement, preuve par rejeu — P3-d, 02/12 |"
assert rd.count(ancre) == 1
rd = rd.replace(ancre, ancre + "\n| HermesWebPage (app/page.tsx) | 93 | 26 | partage → hook useShareConversation (nouveau fichier), 9 feuilles de module + BandeauEcranPerime (JSX verbatim), wrappers en deps explicites, renommages énumérés, preuve par rejeu page+hook — P4-a, 02/12 |")

ancre = ("Vitest 144/144, rendu servi vérifié à la clôture du lot.\n")
assert rd.count(ancre) == 1
rd = rd.replace(ancre, ancre + "\nP4-a (2026-12-02, §17 de couverture-reelle.txt) : **HermesWebPage\n93 → 26** (app/page.tsx) — le bloc partage déménage dans le NOUVEAU hook\nuse-share-conversation.ts, neuf feuilles de module (gesteClavier 17 ·\nexporterConversationSidebar · exporterConversation · creerBranche ·\noutilsDuTour · copierIdConversation · webSearchDisponible ·\nredimensionSidebar · basculerSidebarBureau), le bandeau « écran périmé »\ndevient le composant feuille BandeauEcranPerime, le corps de l'effet\nréglages devient appliquerChangementReglage ; corps CALCULÉS (HEAD découpé\n+ renommages énumérés), preuve par REJEU sur HEAD page + hook, octet par\noctet (`preuve_p4a_verbatim.py`) ; tsc ×3, eslint 0/0, Vitest 144/144,\nrendu servi vérifié à la clôture du lot.\n")

ancre = ("les hooks du chat sont tous sous la barre des 30 ; reste côté production :\n"
         "les grands écrans (HermesWebPage 82 · WebchatSection 75 · ProviderCard 69 ·\n"
         "ModelPicker 57 · ModePicker 56), traités dans la même séance —\n")
assert rd.count(ancre) == 1
rd = rd.replace(ancre,
    "les hooks du chat sont tous sous la barre des 30, la page d'accueil\n"
    "aussi (26) ; reste côté production : les grands écrans (WebchatSection 75 ·\n"
    "ProviderCard 69 · ModelPicker 57 · ModePicker 56), traités dans la même\n"
    "séance —\n")

ancre = ("  `p3d_turn_actions_feuilles.py` + `preuve_p3d_verbatim.py` (P3-d 02/12 —\n"
         "  useTurnActions en 8 feuilles de module, wrappers en deps explicites,\n"
         "  preuve par rejeu, octet par octet).")
assert rd.count(ancre) == 1
rd = rd.replace(ancre, ancre + "\n  `p4a_page_feuilles.py` + `preuve_p4a_verbatim.py` (P4-a 02/12 —\n  HermesWebPage : partage → hook useShareConversation + 11 feuilles,\n  corps calculés HEAD + renommages énumérés, preuve par rejeu page + hook).")

ecrire_crlf(p_rd, rd)
print("README.md : 5 insertions")

p_fk = RACINE / "FORK.md"
fk = lire_crlf(p_fk)
lignes = fk.split("\n")
i134 = next(i for i, l in enumerate(lignes) if l.startswith("| 2026-12-02 (134)"))
assert not any(l.startswith("| 2026-12-02 (135)") for l in lignes)
entree = ("| 2026-12-02 (135) | **P4-a — HermesWebPage en feuilles (93 → 26)** "
          "(suite de P3-d : l'orchestrateur de page — partage public F-13/F-03, exports, fork, "
          "raccourcis clavier, bandeau « écran périmé », réglages sidebar). **Chirurgie** en une "
          "passe scriptée (docs/crap-2026-11/scripts/p4a_page_feuilles.py) : le bloc partage "
          "déménage dans le NOUVEAU hook src/hooks/use-share-conversation.ts (état, purge F-03 "
          "pendant le rendu, effets share:get/share:changed, handleShareCreate/Revoke) ; neuf "
          "feuilles de module (gesteClavier 17, exporterConversationSidebar, exporterConversation, "
          "creerBranche async, outilsDuTour, copierIdConversation, webSearchDisponible, "
          "redimensionSidebar, basculerSidebarBureau) ; le bandeau devient le composant feuille "
          "BandeauEcranPerime (JSX verbatim) ; le corps de l'effet onSettingsChanged devient "
          "appliquerChangementReglage. **Corps CALCULÉS** (HEAD découpé + renommages énumérés "
          "chat.X → X — zéro transcription) ; wrappers en deps explicites, tableaux de deps "
          "inchangés. **Preuve** : preuve_p4a_verbatim.py, rejeu sur HEAD, page ET hook OCTET PAR "
          "OCTET — OK. **Vérifié** : tsc ×3 0 erreur ; eslint 0 erreur 0 avertissement ; Vitest "
          "144/144 ; crapper : max de la page = HermesWebPage 26, gesteClavier 17 ; rendu servi "
          "vérifié à la clôture du lot. Reste la file : WebchatSection 75 · ProviderCard 69 · "
          "ModelPicker 57 · ModePicker 56. |")
lignes.insert(i134 + 1, entree)
ecrire_crlf(p_fk, "\n".join(lignes))
print("FORK.md : entrée (135) insérée après (134)")
