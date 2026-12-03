"""Docs P4-i (03/12) — couverture-reelle.txt §26, README, FORK.md (144)."""
from pathlib import Path

DOCS = Path(__file__).resolve().parents[1]
RACINE = DOCS.parents[1]


def lire_crlf(p):
    return p.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire_crlf(p, txt):
    p.write_bytes(txt.replace("\n", "\r\n").encode("utf-8"))
    assert lire_crlf(p) == txt


def ligne_unique(lignes, prefixe):
    trouves = [i for i, l in enumerate(lignes) if l.startswith(prefixe)]
    assert len(trouves) == 1, f"{prefixe!r} : {len(trouves)} ligne(s)"
    return trouves[0]


# ── couverture-reelle.txt : §26 ──
p_cov = DOCS / "couverture-reelle.txt"
cov = lire_crlf(p_cov)
assert cov.count("## 26 ") == 0
cov = cov.rstrip("\n") + "\n" + """
## 26 — Séance du 2026-12-03 : P4-i — ChatHeader en feuilles (37 → 8)

Demande (troisième et dernière des « hausses hors lot ») : ChatHeader 37
(src/components/chat/chat-header.tsx, 445 lignes CRLF) — l'en-tête du chat :
fil d'Ariane, pastille du prompt système, statut de connexion, Dépannage,
menus Partager et Exporter, thème, Paramètres.

### A. Chirurgie (une passe scriptée, corps CALCULÉS — HEAD découpé, aucun
### renommage, zéro transcription)

`scripts/p4i_chat_header_feuilles.py` :
- UN hook, useCopyShareLink(share) : la ligne useState de `copied` et la
  fonction copyLink, verbatim ; rend { copied, copyLink } ;
- SEPT composants feuille : BoutonSidebar · TitreConversation · PastillePrompt ·
  StatutConnexion · MenuPartage · MenuExport · BoutonParametres — props du même
  nom que les variables de l'en-tête ; les blocs `{cond ? ( … ) : null}` rendent
  dans un fragment et RÉÉMETTENT leur ouvrant (avalé par l'ancre) ;
  BoutonParametres réémet les quatre lignes d'ouverture du <Button>. Les
  commentaires qui précèdent un bloc restent au site d'appel. Le useMemo `crumb`
  et le bouton Dépannage (aucune branche) restent dans l'en-tête.

Incident de séance : la faute de P4-f reproduite — quatre feuilles sans leur
`{cond ? (` ouvrant (TS1381 ×4), fichier remis à HEAD ; puis la prop
onToggleSidebar de BoutonSidebar typée obligatoire (TS2322), fichier remis à
HEAD. La règle « l'ouvrant avalé est réémis par la feuille » est désormais
écrite dans le gabarit de découpage (skill hermes-web).

`scripts/preuve_p4i_verbatim.py` : rejeu de la transformation sur 4561adf
(git show) — fichier livré comparé OCTET PAR OCTET, OK (445 → 574 lignes).

### B. Résultat crapper (--no-coverage ; AVANT = HEAD 4561adf, arbre propre —
### APRÈS = fichier réel — `p4i-chat-header-{avant,apres}.txt`)

   ChatHeader                 37 → 8
   MenuPartage                —   10 (feuille, la plus lourde)
   PastillePrompt             —    5
   BoutonParametres · BoutonSidebar · StatutConnexion · TitreConversation — 4
   MenuExport 3 · useCopyShareLink 3 (3 fonctions avant, 11 après)
Aucune fonction existante n'a grossi (cliquet).

### C. Vérification (`p4i-verifs.txt`)

- tsc ×3 : 0 erreur. eslint : 0 erreur, 0 avertissement avant comme après.
- Vitest : 144/144. Suite autonome : référence worktree HEAD 24/38 (13
  échecs) → livré 22/38 — 13 noms IDENTIQUES + 2 échecs neufs, environnement
  seulement (EBUSY pile vivante).
- Pile relevée par l'entrée réelle (Hermes-Web.exe) : build production 37 s,
  build-rev 4561adf (= HEAD 143), 14/14 chunks 200, chunk principal changé,
  BUILD_ID postérieur à la modification du source ; dépendances PROUVÉES (aucun
  incident cette fois) ; 9140 = la course documentée, « mode gateway », aucun
  bandeau.
- Rendu servi (1440x900, clics réels + survol réel), références capturées sur
  le build 143 avant reconstruction : DOM du <header> IDENTIQUE octet par octet
  à l'accueil (7 364), en conversation (9 810), sidebar masquée (9 809) et
  réaffichée ; menus Partager et Exporter ouverts puis fermés — textes
  IDENTIQUES ; infobulle du prompt au survol réel.
- Chemins NON exercés (corps verbatim + preuve par rejeu) : lien public (création,
  copie, vue publique, révocation), export, clics Paramètres/Dépannage/thème,
  fil d'Ariane à deux niveaux, point de mise à jour.
"""
ecrire_crlf(p_cov, cov)
print("couverture-reelle.txt : §26 ajoutée")

# ── README.md ──
p_rd = DOCS / "README.md"
rd = lire_crlf(p_rd)
lignes = rd.split("\n")

i = ligne_unique(lignes, "| `p4h-use-conversations-avant.txt` / `-apres.txt` / `p4h-preuve-verbatim.txt` / `p4h-verifs.txt` |")
lignes.insert(i + 1, "| `p4i-chat-header-avant.txt` / `-apres.txt` / `p4i-preuve-verbatim.txt` / `p4i-verifs.txt` | P4-i (03/12) — classement crapper du fichier AVANT (HEAD 4561adf) et APRÈS (ChatHeader 37 → 8, MenuPartage 10 max) ; preuve par rejeu sur git show (octet par octet) ; tsc ×3, eslint 0/0, Vitest 144/144, suite (13 noms identiques + 2 EBUSY pile vivante), pile relevée par Hermes-Web.exe (aucun incident), rendu servi : DOM du <header> IDENTIQUE dans 4 états, menus Partager/Exporter identiques, infobulle du prompt. |")

i = ligne_unique(lignes, "| useConversations (use-conversations.ts) | 46 | 16 |")
lignes.insert(i + 1, "| ChatHeader (chat/chat-header.tsx) | 37 | 8 | 1 hook VERBATIM (useCopyShareLink 3) + 7 composants feuille (MenuPartage 10 · PastillePrompt 5 · BoutonParametres · BoutonSidebar · StatutConnexion · TitreConversation 4 · MenuExport 3 — JSX verbatim, fragments, ouvrants réémis), props du même nom, preuve par rejeu sur git show — P4-i, 03/12 |")

i = ligne_unique(lignes, "P3-c (2026-12-02, §15 de couverture-reelle.txt) : **useChatSocketEvents")
lignes[i:i] = """P4-i (2026-12-03, §26 de couverture-reelle.txt) : **ChatHeader
37 → 8** (chat/chat-header.tsx) — l'en-tête du chat ; troisième et dernière
des hausses hors lot. Un hook (useCopyShareLink 3 : état de copie + copyLink
verbatim) et sept composants feuille (MenuPartage 10 · PastillePrompt 5 ·
BoutonParametres · BoutonSidebar · StatutConnexion · TitreConversation 4 ·
MenuExport 3), JSX verbatim dans des fragments, ouvrants avalés réémis par les
feuilles ; useMemo crumb et bouton Dépannage (aucune branche) laissés en place ;
corps CALCULÉS (HEAD découpé), preuve par REJEU sur git show, octet par octet
(`preuve_p4i_verbatim.py`) ; tsc ×3, eslint 0/0, Vitest 144/144, suite 22/38 (13
noms identiques + 2 EBUSY pile vivante), pile relevée par Hermes-Web.exe (build
37 s, aucun incident), rendu servi IDENTIQUE avant/après (DOM du <header> dans
4 états, menus Partager/Exporter, infobulle du prompt — clics et survol réels).
Incidents : la faute de P4-f reproduite (quatre ouvrants avalés, TS1381 ×4),
puis une prop typée obligatoire (TS2322) — fichier remis à HEAD deux fois.

""".split("\n")

i = ligne_unique(lignes, "Prochaines cibles (classement après le lot P4, mis à jour 03/12 après")
j = ligne_unique(lignes, "le chantier CRAP atteint son objectif posé à l'ouverture.")
assert j > i
lignes[i:j + 1] = """Prochaines cibles (classement après le lot P4 et ses trois hausses hors lot,
mis à jour 03/12 — `lot-p4-classement.txt`, delta contre `hotspots.json` du
25/11) : plus aucune fonction de production au-dessus de CC 100 ; les hooks du
chat sont tous sous la barre des 30 (useHermesChat 16 · useChatSocketEvents 10 ·
useTurnActions 9 · useConversations 16), la page d'accueil aussi (26), les cinq
écrans du lot P4 (WebchatSection 75 → 21 · ProviderCard 69 → 4 · ModelPicker
57 → 22 · ModePicker 56 → 18 · AddProviderPanel 37 → 7), le corps du panneau
d'artefact (ArtifactBody 78 → 8) et l'en-tête du chat (ChatHeader 37 → 8). Interface
(mesure P4-g, 03/12, avant P4-h/i) : 548 fonctions, 24 au-dessus de 30, max 57
(AgentMotorBlocs) — la clôture (145) re-mesure. Côté service, hors des registres
à 1 depuis P1, 24 fonctions dépassent 30 (testProviderKey 73 ·
buildMessageVersionsMethods 73 · createLlmPool 69 · parseModelOptions 68). Les
trois hausses hors lot de l'audit sont traitées. La couverture n'est pas mesurée
(CRAP = CC²) —
le chantier CRAP atteint son objectif posé à l'ouverture.""".split("\n")

i = ligne_unique(lignes, "  wrappers avec deps inchangés, preuve par rejeu sur git show).")
lignes[i + 1:i + 1] = ["  `p4i_chat_header_feuilles.py` + `preuve_p4i_verbatim.py` (P4-i 03/12 —",
                       "  ChatHeader : 1 hook + 7 composants feuille, JSX verbatim dans des",
                       "  fragments, ouvrants avalés réémis, preuve par rejeu sur git show)."]

ecrire_crlf(p_rd, "\n".join(lignes))
print("README.md : 5 insertions")

# ── FORK.md §9 : entrée (144) ──
p_fk = RACINE / "FORK.md"
fk = lire_crlf(p_fk)
lignes = fk.split("\n")
i143 = ligne_unique(lignes, "| 2026-12-03 (143) |")
assert not any(l.startswith("| 2026-12-03 (144) |") for l in lignes)
entree = ("| 2026-12-03 (144) | **P4-i — ChatHeader en feuilles (37 → 8)** (troisième et dernière des hausses hors lot : "
          "l'en-tête du chat, chat/chat-header.tsx — fil d'Ariane, pastille du prompt système, statut de connexion, "
          "Dépannage, menus Partager et Exporter, thème, Paramètres). **Chirurgie** en une passe scriptée "
          "(docs/crap-2026-11/scripts/p4i_chat_header_feuilles.py) : UN hook (useCopyShareLink 3 — la ligne useState de "
          "copied et copyLink, verbatim, rend { copied, copyLink }) et SEPT composants feuille (BoutonSidebar, "
          "TitreConversation, PastillePrompt, StatutConnexion, MenuPartage 10, MenuExport 3, BoutonParametres — JSX "
          "verbatim dans des fragments, ouvrants `{cond ? (` avalés par l'ancre RÉÉMIS par les feuilles, BoutonParametres "
          "réémet l'ouverture du <Button> ; commentaires de tête restés au site d'appel) ; useMemo crumb et bouton "
          "Dépannage (aucune branche) laissés en place. **Corps CALCULÉS** (HEAD découpé, aucun renommage — zéro "
          "transcription). Incidents : la faute de P4-f reproduite — quatre feuilles sans leur ouvrant (TS1381 ×4), "
          "fichier remis à HEAD ; puis la prop onToggleSidebar typée obligatoire (TS2322), fichier remis à HEAD ; la "
          "règle est désormais écrite dans le gabarit du skill. **Preuve** : preuve_p4i_verbatim.py, rejeu sur 4561adf "
          "(git show) — OCTET PAR OCTET, OK (445 → 574 lignes). **Vérifié** : tsc ×3 0 erreur ; eslint 0 erreur, "
          "0 avertissement avant comme après (worktree détaché) ; Vitest 144/144 ; suite autonome 22/38 — 13 noms "
          "identiques à la référence, 2 neufs = EBUSY pile vivante ; crapper ChatHeader 8, MenuPartage 10 max, aucune "
          "fonction grossie. **Pile** relevée par l'entrée réelle Hermes-Web.exe : build production 37 s, build-rev = "
          "HEAD 143, 14/14 chunks 200, chunk principal changé, BUILD_ID postérieur à la modification du source ; "
          "dépendances PROUVÉES (aucun incident cette fois) ; 9140 = la course documentée (python-portable du dossier, "
          "mini-service « mode gateway »), aucun bandeau. **Rendu servi** 1440x900, clics et survol réels, références "
          "capturées sur le build 143 avant reconstruction : DOM du <header> IDENTIQUE octet pour octet à l'accueil "
          "(7 364), en conversation (9 810), sidebar masquée (9 809) et réaffichée ; menus Partager et Exporter ouverts "
          "puis fermés — textes identiques ; infobulle « Aucun prompt système — cliquez pour le définir » au survol. "
          "Chemins NON exercés (corps verbatim + preuve par rejeu, non joués pour ne pas créer de lien public) : lien "
          "public, export, clics Paramètres/Dépannage/thème, fil d'Ariane à deux niveaux, point de mise à jour. Les "
          "trois hausses hors lot de l'audit sont traitées : reste la clôture (classement re-mesuré, skill). |")
lignes.insert(i143 + 1, entree)
ecrire_crlf(p_fk, "\n".join(lignes))
print("FORK.md : entrée (144) insérée après (143)")
