"""Docs P4-h (03/12) — couverture-reelle.txt §25, README, FORK.md (143)."""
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


# ── couverture-reelle.txt : §25 ──
p_cov = DOCS / "couverture-reelle.txt"
cov = lire_crlf(p_cov)
assert cov.count("## 25 ") == 0
cov = cov.rstrip("\n") + "\n" + """
## 25 — Séance du 2026-12-03 : P4-h — useConversations en feuilles (46 → 16)

Demande (deuxième des « hausses hors lot ») : useConversations 46
(src/hooks/use-conversations.ts, 476 lignes CRLF) — le CRUD conversations du
hook principal, extrait de useHermesChat à la vague 3. Grossi de 42 à 46 depuis
l'audit (verrou « première conversation », ré-attache des tours en vol).

### A. Chirurgie (une passe scriptée, corps CALCULÉS — HEAD découpé, aucun
### renommage, zéro transcription)

`scripts/p4h_conversations_feuilles.py` : deux feuilles de module —
nouvelleConversation (ex-corps de newConversation, async : garde anti
double-clic, verrou « première conversation », émission + chien de garde de
10 s) et ouvrirConversation (ex-corps d'openConversation : fil vidé,
« conversations:open », garde de course, ré-attache des tours en vol,
artefacts). Les valeurs du hook principal passent en deps explicites sous le
MÊME NOM (déstructurées en tête de feuille : le corps reste verbatim), typées
par `Pick<ConversationsDeps, …>` ; les useCallback d'origine deviennent des
wrappers — signatures, tableaux de deps et commentaires inchangés. Les six
petits callbacks restent dans le hook.

Aucun incident : une ancre non unique (`(id: string) => {` sert aussi
togglePin) a été repérée au dry-run (compte 2) et étendue à la ligne
`const openConversation = useCallback(` avant toute écriture.

`scripts/preuve_p4h_verbatim.py` : rejeu de la transformation sur e445f9f
(git show) — fichier livré comparé OCTET PAR OCTET, OK (476 → 606 lignes).

### B. Résultat crapper (--no-coverage ; AVANT = HEAD e445f9f, arbre propre —
### APRÈS = fichier réel — `p4h-use-conversations-{avant,apres}.txt`)

   useConversations            46 → 16
   ouvrirConversation          —   19 (feuille, la plus lourde)
   nouvelleConversation        —   13
   verrouPremiereConversation  7 → 7 (inchangée, déjà feuille)
Aucune fonction existante n'a grossi (cliquet).

### C. Vérification (`p4h-verifs.txt`)

- tsc ×3 : 0 erreur. eslint : 0 erreur, 0 avertissement avant comme après
  (worktree détaché) — deps des useCallback inchangés, aucune trouvaille
  react-hooks.
- Vitest : 144/144. Suite autonome : référence worktree HEAD 24/38 (13
  échecs) → livré 22/38 — 13 noms IDENTIQUES + 2 échecs neufs, environnement
  seulement (EBUSY pile vivante).
- Pile relevée par l'entrée réelle (Hermes-Web.exe) : build production 26 s,
  build-rev e445f9f (= HEAD 142), 14/14 chunks 200 ; le chunk principal a
  changé (0m6l4kkj → 2xgzgo9m), BUILD_ID postérieur à la modification du
  source. Incident d'ENVIRONNEMENT, hors code, 2e fois en 4 démarrages de la
  séance : l'étape dépendances du lanceur laisse python-dotenv et ruamel.yaml
  sans dossiers (No module named 'dotenv', agent à terre) — réparé par
  force-reinstall ciblé, relance : « agent branché (9140) », « mode gateway »,
  aucun bandeau.
- Rendu servi (1440x900, clics réels), références capturées sur le build 142
  avant reconstruction : ouverture de deux conversations — DOM de <main>
  IDENTIQUE octet par octet (41 651 et 42 334) ; création (« + » → modale
  « Dossier de la conversation » → « Créer la conversation ») : 10 → 11 lignes,
  accueil « Bonjour… » ; menu ⋯ (6 items), dialogue de suppression, retour à
  10 lignes — mêmes observables avant/après, la conversation d'essai est
  supprimée sur les deux builds.
- Chemins NON exercés (corps verbatim + preuve par rejeu) : verrou « Première
  conversation bloquée » (base non vide), chien de garde de 10 s, ré-attache
  d'un tour en vol, fork, épingle, renommage, déplacement, recherche.
"""
ecrire_crlf(p_cov, cov)
print("couverture-reelle.txt : §25 ajoutée")

# ── README.md ──
p_rd = DOCS / "README.md"
rd = lire_crlf(p_rd)
lignes = rd.split("\n")

i = ligne_unique(lignes, "| `p4g-artifact-panel-avant.txt` / `-apres.txt` / `p4g-preuve-verbatim.txt` / `p4g-verifs.txt` / `p4g-crap-interface.txt` |")
lignes.insert(i + 1, "| `p4h-use-conversations-avant.txt` / `-apres.txt` / `p4h-preuve-verbatim.txt` / `p4h-verifs.txt` | P4-h (03/12) — classement crapper du hook AVANT (HEAD e445f9f) et APRÈS (useConversations 46 → 16, ouvrirConversation 19 max) ; preuve par rejeu sur git show (octet par octet) ; tsc ×3, eslint 0/0, Vitest 144/144, suite (13 noms identiques + 2 EBUSY pile vivante), pile relevée par Hermes-Web.exe (python portable réparé une 2e fois), rendu servi : 2 ouvertures IDENTIQUES (DOM de <main>), création + suppression d'une conversation aux mêmes observables. |")

i = ligne_unique(lignes, "| useTurnActions (use-turn-actions.ts) | 70 | 9 |")
lignes.insert(i + 1, "| useConversations (use-conversations.ts) | 46 | 16 | 2 feuilles de module VERBATIM (ouvrirConversation 19 · nouvelleConversation 13 — deps en `Pick<ConversationsDeps, …>` sous le même nom, useCallback d'origine en wrappers, tableaux de deps inchangés), les 6 petits callbacks restent dans le hook, preuve par rejeu sur git show — P4-h, 03/12 |")

i = ligne_unique(lignes, "P3-c (2026-12-02, §15 de couverture-reelle.txt) : **useChatSocketEvents")
lignes[i:i] = """P4-h (2026-12-03, §25 de couverture-reelle.txt) : **useConversations
46 → 16** (hooks/use-conversations.ts) — le CRUD conversations du hook
principal ; deuxième des hausses hors lot. Deux feuilles de module
(nouvelleConversation 13 — double-clic, verrou « première conversation », chien
de garde ; ouvrirConversation 19 — fil vidé, garde de course, ré-attache des
tours en vol), deps en `Pick<ConversationsDeps, …>` sous le même nom, les
useCallback d'origine réduits à des wrappers (signatures et tableaux de deps
inchangés) ; corps CALCULÉS (HEAD découpé), preuve par REJEU sur git show,
octet par octet (`preuve_p4h_verbatim.py`) ; tsc ×3, eslint 0/0, Vitest
144/144, suite 22/38 (13 noms identiques + 2 EBUSY pile vivante), pile relevée
par Hermes-Web.exe (python portable cassé une 2e fois par l'étape dépendances
du lanceur — réparé, relance « agent branché »), rendu servi : deux ouvertures
IDENTIQUES (DOM de <main> octet pour octet), création puis suppression d'une
conversation aux mêmes observables (clics réels). Aucun incident de séance.

""".split("\n")

i = ligne_unique(lignes, "Prochaines cibles (classement après le lot P4, mis à jour 03/12 après")
j = ligne_unique(lignes, "le chantier CRAP atteint son objectif posé à l'ouverture.")
assert j > i
lignes[i:j + 1] = """Prochaines cibles (classement après le lot P4, mis à jour 03/12 après
P4-f, P4-g et P4-h — `lot-p4-classement.txt`, delta contre `hotspots.json` du
25/11) : plus aucune fonction de production au-dessus de CC 100 ; les hooks
du chat sont tous sous la barre des 30 (useHermesChat 16 · useChatSocketEvents
10 · useTurnActions 9 · useConversations 16), la page d'accueil aussi (26),
les cinq écrans du lot P4 (WebchatSection 75 → 21 · ProviderCard 69 → 4 ·
ModelPicker 57 → 22 · ModePicker 56 → 18 · AddProviderPanel 37 → 7) et le corps
du panneau d'artefact (ArtifactBody 78 → 8). Interface (mesure P4-g, 03/12) :
548 fonctions, 24 au-dessus de 30 (26 après le lot P4), max 57 (AgentMotorBlocs).
Côté service, hors des registres à 1 depuis P1, 24 fonctions dépassent 30
(testProviderKey 73 · buildMessageVersionsMethods 73 · createLlmPool 69 ·
parseModelOptions 68). Grossies depuis l'audit, hors lot, restant à traiter :
ChatHeader 34 → 37 (P4-i). La couverture n'est pas mesurée (CRAP = CC²) —
le chantier CRAP atteint son objectif posé à l'ouverture.""".split("\n")

i = ligne_unique(lignes, "  expression en feuille, preuve par rejeu sur git show, octet par octet).")
lignes[i + 1:i + 1] = ["  `p4h_conversations_feuilles.py` + `preuve_p4h_verbatim.py` (P4-h 03/12 —",
                       "  useConversations : 2 feuilles de module verbatim, useCallback en",
                       "  wrappers avec deps inchangés, preuve par rejeu sur git show)."]

ecrire_crlf(p_rd, "\n".join(lignes))
print("README.md : 5 insertions")

# ── FORK.md §9 : entrée (143) ──
p_fk = RACINE / "FORK.md"
fk = lire_crlf(p_fk)
lignes = fk.split("\n")
i142 = ligne_unique(lignes, "| 2026-12-03 (142) |")
assert not any(l.startswith("| 2026-12-03 (143) |") for l in lignes)
entree = ("| 2026-12-03 (143) | **P4-h — useConversations en feuilles (46 → 16)** (deuxième des hausses hors lot : le CRUD "
          "conversations du hook principal, hooks/use-conversations.ts — création avec verrou « première conversation », "
          "ouverture avec ré-attache des tours en vol, suppression, renommage, épingle, fork, recherche, déplacement). "
          "**Chirurgie** en une passe scriptée (docs/crap-2026-11/scripts/p4h_conversations_feuilles.py) : deux feuilles "
          "de module (nouvelleConversation 13 — garde anti double-clic, verrou, émission + chien de garde ; "
          "ouvrirConversation 19 — fil vidé, conversations:open, garde de course, ré-attache des tours en vol, artefacts), "
          "deps en `Pick<ConversationsDeps, …>` déstructurées sous le MÊME NOM, les useCallback d'origine réduits à des "
          "wrappers — signatures, tableaux de deps et commentaires inchangés ; les six petits callbacks restent dans le hook. "
          "**Corps CALCULÉS** (HEAD découpé, aucun renommage — zéro transcription). Aucun incident : une ancre non unique "
          "(`(id: string) => {` sert aussi togglePin) repérée au dry-run et étendue avant toute écriture. **Preuve** : "
          "preuve_p4h_verbatim.py, rejeu sur e445f9f (git show) — OCTET PAR OCTET, OK (476 → 606 lignes). **Vérifié** : tsc ×3 "
          "0 erreur ; eslint 0 erreur, 0 avertissement avant comme après (worktree détaché), aucune trouvaille react-hooks ; "
          "Vitest 144/144 ; suite autonome 22/38 — 13 noms identiques à la référence, 2 neufs = EBUSY pile vivante ; crapper "
          "useConversations 16, ouvrirConversation 19 max, aucune fonction grossie. **Pile** relevée par l'entrée réelle "
          "Hermes-Web.exe : build production 26 s, build-rev = HEAD 142, 14/14 chunks 200, chunk principal changé "
          "(0m6l4kkj → 2xgzgo9m), BUILD_ID postérieur à la modification du source. Incident d'ENVIRONNEMENT, hors code, "
          "2e fois en 4 démarrages de la séance : l'étape dépendances du lanceur laisse python-dotenv et ruamel.yaml sans "
          "dossiers (No module named 'dotenv', agent à terre) — réparé par force-reinstall ciblé, relance : « agent branché "
          "(9140) — c'est la copie du mini-service », mode gateway, aucun bandeau. **Rendu servi** 1440x900, clics réels, "
          "références capturées sur le build 142 avant reconstruction : ouverture de deux conversations — DOM de <main> "
          "IDENTIQUE octet pour octet (41 651 et 42 334) ; création (« + » → modale « Dossier de la conversation » → « Créer "
          "la conversation ») : 10 → 11 lignes, accueil « Bonjour… » ; menu ⋯ (6 items), dialogue de suppression, retour à "
          "10 lignes — mêmes observables avant/après, la conversation d'essai supprimée sur les deux builds. Chemins NON "
          "exercés (corps verbatim + preuve par rejeu) : verrou « Première conversation bloquée », chien de garde de 10 s, "
          "ré-attache d'un tour en vol, fork, épingle, renommage, déplacement, recherche. Reste la file : ChatHeader 37. |")
lignes.insert(i142 + 1, entree)
ecrire_crlf(p_fk, "\n".join(lignes))
print("FORK.md : entrée (143) insérée après (142)")
