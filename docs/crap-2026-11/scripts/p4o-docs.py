"""Docs P4-o (03/12) — p4o-verifs.txt, couverture-reelle.txt §33, README, FORK.md (152)."""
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


# ── p4o-verifs.txt ──
p_v = DOCS / "p4o-verifs.txt"
if not p_v.exists():
    ecrire_crlf(p_v, r"""== P4-o 2026-12-03 — vérifications (tsc, eslint, Vitest, suite, pile, DOM servi, clic réel) ==

Sixième cible du classement final : AgentMotorCard 52
(src/components/settings/agent-motor-card.tsx, 1 102 lignes CRLF) — l'orchestrateur
de la carte Hermes (Paramètres > Système) : 9 états (source unique), relais socket
(snapshot au montage, changements, fil live), champs dérivés, libellé « vérifiée »,
scénario problème, trois demandes (mise à jour, retour arrière, revérification) et
le JSX (les trois feuilles de P4-j + le dialog de confirmation). Découpage en 9
feuilles de fonction, corps VERBATIM découpés du HEAD 2b444e1 ; l'orchestrateur
garde états, useEffect (deps verbatim), demander, et JSX (CC 4).

Incidents de séance (aucun n'a laissé de fichier à moitié coupé) :
  1. dry-run : ancre gardée fausse (l. 98 = docblock de demander, le useCallback
     est l. 104) — abort AVANT écriture, assertion corrigée.
  2. gabarit frappé à la main : un triple guillemet à la place de « /** » (docblock
     JS dans la chaîne Python) — vu par le lint du patch, corrigé avant tout dry-run.
  3. PREMIÈRE écriture (21:08:55) : le useEffect entier partait dans un hook
     useMotorWire(deps) — tsc 0 erreur, mais eslint +1 avertissement
     react-hooks/exhaustive-deps (« missing dependencies: setState, setJournal ») :
     reçus par deps, la règle ne sait plus qu'ils sont les setters useState (stables).
     Une désactivation de lint a été REFUSÉE : fichier remis à HEAD (git checkout),
     script adapté au patron P4-n (le useEffect reste dans l'orchestrateur, deps
     `[appliqueLog]` verbatim ; ses deux callbacks en enveloppes d'une ligne au même
     paramètre → surEtatMoteur, surChangementMoteur). Deuxième écriture : tsc 0,
     eslint identique à l'avant.

tsc ×3 (front, mini-service, scripts) : 0 erreur (exit 0 ×3)

-- eslint src/components/settings/agent-motor-card.tsx --
AVANT (HEAD 2b444e1, worktree détaché) : 1 erreur, 1 avertissement
APRÈS (fichier livré)                   : 1 erreur, 1 avertissement
IDENTIQUES et antérieurs : erreur « Compilation Skipped: Existing memoization could
not be preserved » (l. 937 → 952 : le useMemo verifieLabel, déplacé tel quel dans
useVerifieLabel — même trouvaille, même règle) ; avertissement « 'logAt' is assigned
a value but never used » (l. 872 → 1063 : état mort antérieur, resté verbatim).
Aucune entrée nouvelle.

-- Vitest (mini-services/hermes-chat/test) --
Test Files 7 passed (7) — Tests 144 passed (144)

-- Suite autonome (bun scripts/run-tests.ts, pile ARRÊTÉE pour les deux runs) --
AVANT (référence : worktree détaché de HEAD 2b444e1) : 26/38, 1 ignoré, 11 échecs
APRÈS (arbre livré)                                  : 25/38, 1 ignoré, 12 échecs
11 NOMS D'ÉCHECS IDENTIQUES ; 1 écart environnemental, identique à P4-m/P4-n :
agent-resolution (EXDEV, renommage F:\hermes_web\hermes-agent vers la temp de C: —
le worktree n'a pas de hermes-agent/). test-agent-starter-core OK des deux côtés
(le correctif (151) tient). Portable intact après les deux runs : 10 966 fichiers.

-- crapper (--no-coverage ; p4o-agent-motor-card-{avant,apres}.txt ; p4o-cliquet.txt OK) --
   AgentMotorCard             52 → 4
   useMotorChamps 11 · surEtatMoteur 9 · appliquerJournalLog 7 · problemeDetecte 7
   useVerifieLabel 6 · demanderMiseAJour 5 · demanderRetourArriere 5
   demanderVerification 5 · surChangementMoteur 2
   (11 fonctions avant, 20 après) — GROSSIES 0, BAISSES 1, NOUVELLES 9 (crap-delta.py).
Interface entière (p4o-crap-interface.txt ; « au-dessus de 30 » = ≥ 30) :
611 fonctions, 16 au-dessus de 30 (17 après P4-n), max 47 (MessageList).

-- Preuve --
preuve_p4o_verbatim.py : rejeu de la transformation sur 2b444e1 (git show), fichier
livré comparé OCTET PAR OCTET — PREUVE OK (1 102 → 1 206 lignes, CRLF intact :
1 206 CRLF / 1 206 LF).

-- Pile (entrée réelle : Hermes-Web.exe) --
AVANT : pile levée à 20:40:03 (build (151) RMCLB3laGaQv0XyxZfmsE = HEAD 2b444e1
pour src/) ; capture DOM AVANT à 21:05 sur ce build. Arrêt propre 21:10:31, 3
superviseurs tués (RESTANTS=0, 5 ports fermés). Suite autonome deux fois.
Marqueur .next/build-rev FALSIFIÉ (HEAD = marqueur après l'édition : sans cela
l'ancien build serait servi). Lancement 21:11:21 :
  21:12:08   phase 0 OK — Python portable présent (3.14.3), aucune réinstallation
  21:12:03   BUILD_ID 5-Aj_HU2RXB_Rjj3A2ro-, POSTÉRIEUR au source (21:08:55)
  21:12:14   OK mini-service · 21:12:22 OK interface · 21:12:25 OK passerelle
  21:12:35   OK agent branché (9140) — la copie du mini-service (course au port (124))
build-rev = 2b444e1 ; pas de drapeau build-echoue.flag ; page 40 038 octets.
Empreinte du build SERVI (les deps passés en objets littéraux sont MANGÉS par le
minifieur en noms de variables, pas en CLÉS — les clés restent lisibles) : le chunk
qui porte « agent:motor-state » est 29i1bmd2h9bdb.js (640 775 octets, sha256
e06c96df…) AVANT et 1tmbeeq2x993x.js (641 635 octets, sha256 3c62dd5e…) APRÈS ;
`appliqueLog:` 0 → 6, `setRequesting:` 0 → 4 ; extrait : `{socket:r,setState:n,
setJournal:s,appliqueLog:a}=e` (surEtatMoteur), `{…requesting:t,setRequesting:r,
demander:n,toast:s,appliqueLog:a}=e` (demanderMiseAJour). Le chunk servi sur :81
a le MÊME sha256 que le fichier du build. NB : les 14 chunks de la page initiale
ne contiennent pas la carte (panneau chargé à la demande) — chercher dans
.next/static/chunks (339 fichiers).

-- Rendu servi (navigateur 1440x900, clics souris RÉELS : ⚙ Paramètres → onglet
   Système → replis) ; même script rejoué AVANT et APRÈS --
4 états de la carte (capture_p4o_dom.py) : défaut 9 737 car. ; historique ouvert
(<details> natif) 9 745 ; « autre poste » ouvert 13 330 ; notes « Toute la liste
(+14) » 12 259.
APRÈS au boot (21:14, p4o-dom-apres-boot.json) : +849 car. dans les 4 états =
UN insert identique, le bloc « Cause connue » d'AgentMotorEnTete (feuille NON
touchée par P4-o) : « …python.exe: Error while finding module specification for
'hermes_cli.main' (ModuleNotFoundError: No module named 'hermes_cli') » — ligne de
la course au port entre les deux copies de l'agent au boot, lue depuis le journal
et gardée jusqu'à la re-sonde > 15 min (comportement du service, déjà vu en P4-j
avec une autre cause). Segments : 93/93, 93/93, 107/107, 109/109 identiques.
Chat prouvé vivant malgré ce libellé : tour WS réel (db/ws-turn-probe.py) →
message.delta pong → message.complete.
APRÈS re-sonde (21:29, 16 min après le boot, p4o-dom-apres.json) : 4/4 états
IDENTIQUES OCTET PAR OCTET à l'AVANT, 0 écart (p4o_dom_compare.py,
p4o-preuve-dom.txt).
Clic réel « Revérifier » 21:29 (APRÈS la comparaison — il ajoute une entrée
d'historique) : historique « 9 étapes » → « 10 étapes », 1re entrée « 03/12 21:29 ·
Contrôle automatique de l'interface » (✕ : état antérieur depuis le 21/11) → chemin
requestCheck → demanderVerification exercé pour de vrai ; toast non saisi (délai de
lecture). « Mettre Hermes à jour » NON cliqué : il déclencherait une vraie mise à
jour de l'agent. Le dialogue de retour arrière exige pbDetecte : non ouvert.
Chemins exercés pour de vrai : surEtatMoteur (montage de la carte → agent:motor-state),
useMotorChamps, useVerifieLabel (libellé « vérifiée » rendu), problemeDetecte (rendu
sans problème), demanderVerification. Chemins NON exercés (corps verbatim + preuve
par rejeu) : demanderMiseAJour, demanderRetourArriere, surChangementMoteur (aucun
changement moteur pendant la séance), appliquerJournalLog (aucun relais de fil),
branches « 8 s sans réponse » des toasts.

Pièges de séance (à retenir) :
  - après chaque relance de la pile le démon du harnais meurt : 1er browser_exec en
    PermissionError bu-default.port, le 2e passe (connu) ;
  - un onglet harnais laissé ouvert déclenche la garde « déjà ouvert dans un autre
    onglet » : fermer les cibles 127.0.0.1:81 avant la capture, et chercher le
    bouton « Garder cette page ouverte » sur TOUTE la page, pas dans la carte ;
  - curl.exe (natif) n'écrit pas sous /tmp MSYS : cible native F:/… ;
  - l'Historique de la carte est un <details> natif (summary), pas un <button>.

Observations hors périmètre (à part) :
  1. État mort `logAt` (l. 1063 après livraison) : déclaré, jamais lu — antérieur.
  2. eslint « memoization could not be preserved » sur le useMemo verifieLabel :
     antérieur, même règle avant/après.
""")
    print("p4o-verifs.txt : écrit")
else:
    print("p4o-verifs.txt : déjà écrit — sauté")

# ── couverture-reelle.txt : §33 ──
p_cov = DOCS / "couverture-reelle.txt"
cov = lire_crlf(p_cov)
if cov.count("## 33 ") == 0:
    cov = cov.rstrip("\n") + "\n" + r"""## 33 — Séance du 2026-12-03 : P4-o — AgentMotorCard en 9 feuilles de fonction (52 → 4)

Demande (sixième cible du classement final §27) : AgentMotorCard 52
(src/components/settings/agent-motor-card.tsx, 1 102 lignes CRLF) — l'orchestrateur
de la carte Hermes (Paramètres > Système) : 9 états, relais socket, champs dérivés,
libellé « vérifiée », scénario problème, trois demandes et le JSX.

### A. Chirurgie (une passe scriptée, corps CALCULÉS — HEAD découpé, aucun
### renommage, zéro transcription)

`scripts/p4o_agent_motor_card_feuilles.py` : le corps d'avant le `return` pris en
UN bloc (fin de signature → `  return (`), puis TRANCHÉ PAR LIGNES (bordures
assertées : 3 / 15 / 4 / 5 / 13 / 3 / 11 / 15 / 14 / 12). Neuf feuilles :
useMotorChamps 11 · surEtatMoteur 9 · appliquerJournalLog 7 · problemeDetecte 7 ·
useVerifieLabel 6 · demanderMiseAJour 5 · demanderRetourArriere 5 ·
demanderVerification 5 · surChangementMoteur 2. Valeurs par un objet `deps`
déstructuré sous le MÊME NOM ; le useCallback appliqueLog garde signature et `[]`
(seul son corps devient un appel) ; le useEffect RESTE dans l'orchestrateur
(deps `[appliqueLog]` verbatim, ses setters useState y restent reconnus stables)
et ses deux callbacks deviennent des enveloppes d'une ligne au même paramètre
(patron P4-n) ; demander verbatim ; états et JSX verbatim ; l'orchestrateur garde
CC 4. Décision de séance : la première forme (le useEffect entier dans un hook
useMotorWire) passait tsc mais ajoutait un avertissement exhaustive-deps (setters
reçus par deps) — une désactivation de lint a été refusée, fichier remis à HEAD,
patron P4-n adopté.

`scripts/preuve_p4o_verbatim.py` : rejeu sur 2b444e1 (git show) — fichier livré
comparé OCTET PAR OCTET, OK (1 102 → 1 206 lignes, 1 206 CRLF / 1 206 LF).

### B. Résultat crapper (--no-coverage ; AVANT = HEAD 2b444e1, arbre propre —
### APRÈS = fichier réel — `p4o-agent-motor-card-{avant,apres}.txt`)

   AgentMotorCard             52 → 4
   useMotorChamps 11 · surEtatMoteur 9 · appliquerJournalLog 7 · problemeDetecte 7
   useVerifieLabel 6 · demanderMiseAJour 5 · demanderRetourArriere 5
   demanderVerification 5 · surChangementMoteur 2
   (11 fonctions avant, 20 après) — GROSSIES 0, BAISSES 1, NOUVELLES 9
(`p4o-cliquet.txt`, crap-delta.py du skill crapper). Interface entière
(`p4o-crap-interface.txt`, ≥ 30 = convention des comptes rendus) : 611 fonctions,
16 au-dessus de 30 (17 après P4-n), max 47 (MessageList).

### C. Vérification (`p4o-verifs.txt`, `p4o-preuve-dom.txt`)

- tsc ×3 : 0 erreur. eslint : 1 erreur + 1 avertissement IDENTIQUES et antérieurs
  (memoization sur le useMemo verifieLabel, état mort logAt), aucune entrée nouvelle.
- Vitest : 144/144. Suite autonome (pile arrêtée) : worktree détaché de HEAD
  26/38 (11 échecs) → livré 25/38 (12) — 11 noms identiques + agent-resolution
  EXDEV environnemental (comme en P4-m/P4-n).
- Rendu servi (1440x900, clics souris réels, ⚙ → Système → replis), 4 états de la
  carte (défaut, historique ouvert, « autre poste » ouvert, notes « Toute la
  liste ») capturés par le MÊME script AVANT (build (151)) et APRÈS (build P4-o) :
  IDENTIQUES OCTET PAR OCTET après la re-sonde (0 écart) ; au boot, un seul insert
  identique = le bloc « Cause connue » d'AgentMotorEnTete (feuille non touchée,
  donnée de la course au port entre les deux copies de l'agent — chat prouvé vivant
  par tour WS réel « pong »).
- Build servi prouvé : chunk de la carte 29i1bmd2h9bdb → 1tmbeeq2x993x (sha256
  changé, servi sur :81), clés des deps lisibles dans le minifié (`appliqueLog:`
  0 → 6, `setRequesting:` 0 → 4), BUILD_ID postérieur au source.
- Clic réel « Revérifier » après la comparaison : historique 9 → 10 étapes —
  chemin demanderVerification exercé pour de vrai. Non exercés (verbatim + rejeu) :
  mise à jour (refusé : vrai effet), retour arrière (exige pbDetecte),
  surChangementMoteur, appliquerJournalLog, branches « 8 s sans réponse ».
"""
    ecrire_crlf(p_cov, cov)
    print("couverture-reelle.txt : §33 ajoutée")
else:
    print("couverture-reelle.txt : §33 déjà présente — sautée")

# ── README.md ──
p_rd = DOCS / "README.md"
rd = lire_crlf(p_rd)
lignes = rd.split("\n")

i = ligne_unique(lignes, "| `fix151-verifs.txt`")
lignes.insert(i + 1, "| `p4o-agent-motor-card-avant.txt` / `-apres.txt` / `p4o-crap-interface.txt` / `p4o-cliquet.txt` / `p4o-preuve-verbatim.txt` / `p4o-preuve-dom.txt` / `p4o-preuve-dom-boot.txt` / `p4o-dom-{avant,apres,apres-boot}.json` / `p4o-suite-{avant,apres}.txt` / `p4o-suite-compare.txt` / `p4o-verifs.txt` | P4-o (03/12) — classement crapper du fichier AVANT (HEAD 2b444e1) et APRÈS (AgentMotorCard 52 → 4, feuille max 11) et de l'interface entière (611 fonctions, 16 au-dessus de 30, max 47) ; preuve par rejeu sur git show (octet par octet) ; preuve DOM par 4 états de la carte Hermes capturés par clics souris réels, AVANT et APRÈS IDENTIQUES octet par octet après la re-sonde (au boot : seul insert = bloc « Cause connue », donnée) ; build servi prouvé par l'empreinte des clés de deps dans le chunk ; clic réel « Revérifier » ; tsc ×3, eslint identique à l'avant, Vitest 144/144, suite (11 noms identiques + agent-resolution EXDEV). |")

i = ligne_unique(lignes, "| useChatStream (hooks/use-chat-stream.ts) | 54 | 5 |")
lignes.insert(i + 1, "| AgentMotorCard (settings/agent-motor-card.tsx) | 52 | 4 | 9 feuilles de fonction VERBATIM (useMotorChamps 11 · surEtatMoteur 9 · appliquerJournalLog 7 · problemeDetecte 7 · useVerifieLabel 6 · demanderMiseAJour 5 · demanderRetourArriere 5 · demanderVerification 5 · surChangementMoteur 2 — corps du useCallback appliqueLog, des deux callbacks socket du useEffect (resté dans l'orchestrateur, deps verbatim), du useMemo verifieLabel, des dérivations et des trois demandes ; deps déstructurés sous le même nom, enveloppes d'une ligne au même paramètre), états, useEffect, demander et JSX verbatim, preuve par rejeu sur git show — P4-o, 03/12 |")

i = ligne_unique(lignes, "P4-n (2026-12-03, §32 de couverture-reelle.txt) : **useChatStream")
lignes[i:i] = r"""P4-o (2026-12-03, §33 de couverture-reelle.txt) : **AgentMotorCard
52 → 4** (settings/agent-motor-card.tsx) — l'orchestrateur de la carte Hermes
(Paramètres > Système) : 9 états, relais socket, champs dérivés, libellé « vérifiée »,
scénario problème, trois demandes, JSX ; sixième cible du classement final §27. Le
corps d'avant le `return` pris en UN bloc puis tranché par lignes (bordures
assertées 3 / 15 / 4 / 5 / 13 / 3 / 11 / 15 / 14 / 12) part en neuf feuilles de
fonction (useMotorChamps 11 · surEtatMoteur 9 · appliquerJournalLog 7 ·
problemeDetecte 7 · useVerifieLabel 6 · demanderMiseAJour 5 · demanderRetourArriere
5 · demanderVerification 5 · surChangementMoteur 2) : deps déstructurés sous le même
nom, useCallback appliqueLog à signature et `[]` inchangés (corps = un appel),
useEffect RESTÉ dans l'orchestrateur (deps verbatim — la forme « hook externe »
passait tsc mais ajoutait un avertissement exhaustive-deps : désactivation de lint
refusée, fichier remis à HEAD, patron P4-n adopté), ses deux callbacks en enveloppes
d'une ligne au même paramètre ; états, demander et JSX verbatim. Corps CALCULÉS,
preuve par REJEU sur git show, octet par octet (`preuve_p4o_verbatim.py`).
**Preuve d'écran par le rendu SERVI** (1440x900, clics souris réels, ⚙ → Système →
replis) : 4 états de la carte (défaut, historique ouvert, « autre poste » ouvert,
notes « Toute la liste ») capturés par le même script AVANT (build (151)) et APRÈS
(build P4-o) — IDENTIQUES OCTET PAR OCTET après la re-sonde (0 écart ; au boot, un
seul insert = le bloc « Cause connue » d'AgentMotorEnTete, feuille non touchée,
donnée de la course au port). Build servi prouvé par l'empreinte des clés de deps
dans le chunk minifié (`appliqueLog:` 0 → 6) et BUILD_ID postérieur au source ; clic
réel « Revérifier » → historique 9 → 10 étapes (`p4o_dom_compare.py`). tsc ×3,
Vitest 144/144, suite 25/38 (11 noms identiques + agent-resolution EXDEV), eslint
identique à l'avant. Interface : 611 fonctions, 16 au-dessus de 30, max 47.

""".split("\n")

i = ligne_unique(lignes, "Prochaines cibles (classement final du 03/12, après le lot P4 et ses sept")
fin_para = "— le chantier CRAP atteint son objectif posé à l'ouverture."
j_trouves = [k for k, l in enumerate(lignes) if l.endswith(fin_para)]
assert len(j_trouves) == 1, j_trouves
j = j_trouves[0]
assert j > i and j - i <= 25, (i, j)
lignes[i:j + 1] = r"""Prochaines cibles (classement final du 03/12, après le lot P4 et ses huit
chantiers de séance — `hausses-p4-classement.txt`, delta contre
`hotspots.json` du 25/11 ; mis à jour après P4-o) : plus aucune fonction de
production au-dessus de CC 100 ; les hooks du chat sont tous sous la barre des
30 (useHermesChat 16 · useChatSocketEvents 10 · useTurnActions 9 ·
useConversations 16), le hook du flux de réponse aussi (useChatStream 54 → 5),
la page d'accueil aussi (26), les six écrans du lot P4 (WebchatSection 75 → 21
· ProviderCard 69 → 4 · ModelPicker 57 → 22 · ModePicker 56 → 18 ·
AddProviderPanel 37 → 7), le corps du panneau d'artefact (ArtifactBody 78 → 8),
l'en-tête du chat (ChatHeader 37 → 8), la feuille « blocs » de la carte Hermes
(AgentMotorBlocs 57 → 1) et son orchestrateur (AgentMotorCard 52 → 4),
l'orchestrateur de la page Système (SystemSection 55 → 2), la carte d'extension
(ExtensionRow 54 → 4) et l'orchestrateur de la page Stockage (StorageSection
54 → 11).
Interface (`p4o-crap-interface.txt`) : 611 fonctions, 16 au-dessus de 30 (17
après P4-n), max 47 ; PLUS AUCUNE HAUSSE depuis l'audit dans l'interface. Par
ordre décroissant : MessageList 47 · Composer 45 · Sidebar 44 · VersionPopover
43 · AgentMotorEnTete 43 · SingleTabGuard 40 · ModesSection 40. Côté service, hors
des registres à 1 depuis P1, 24 fonctions dépassent 30 (testProviderKey 73 ·
buildMessageVersionsMethods 73 · createLlmPool 69 · parseModelOptions 68 ;
hausses restantes : buildArtifacts 36 → 49, parseModelOptions 66 → 68). La
couverture n'est pas mesurée (CRAP = CC²) — le chantier CRAP atteint son objectif
posé à l'ouverture.""".split("\n")

i = ligne_unique(lignes, "  `p4n_use_chat_stream_feuilles.py`")
assert lignes[i + 4].endswith("auto-générés)."), lignes[i + 4]
lignes[i + 5:i + 5] = ["  `p4o_agent_motor_card_feuilles.py` + `preuve_p4o_verbatim.py` + `p4o_dom_compare.py`",
                       "  (P4-o 03/12 — AgentMotorCard : corps d'avant le return pris en un bloc, tranché par",
                       "  lignes → 9 feuilles de fonction à deps déstructurés, callbacks du useEffect en",
                       "  enveloppes d'une ligne, preuve par rejeu sur git show ; preuve DOM par 4 états de la",
                       "  carte capturés par clics réels, identiques octet par octet après la re-sonde)."]

ecrire_crlf(p_rd, "\n".join(lignes))
print("README.md : 4 insertions/remplacements")

# ── FORK.md §9 : entrée (152) ──
p_fk = RACINE / "FORK.md"
fk = lire_crlf(p_fk)
lignes = fk.split("\n")
i151 = ligne_unique(lignes, "| 2026-12-03 (151) |")
assert not any(l.startswith("| 2026-12-03 (152) |") for l in lignes)
entree = ("| 2026-12-03 (152) | **P4-o — AgentMotorCard en 9 feuilles de fonction (52 → 4)** (sixième cible du classement final §27 : l'orchestrateur de la carte Hermes, settings/agent-motor-card.tsx — 9 états, relais socket, champs dérivés, libellé « vérifiée », scénario problème, trois demandes, JSX). "
          "**Chirurgie** en une passe scriptée (docs/crap-2026-11/scripts/p4o_agent_motor_card_feuilles.py) : le corps d'avant le return pris en UN bloc puis TRANCHÉ PAR LIGNES (bordures assertées 3 / 15 / 4 / 5 / 13 / 3 / 11 / 15 / 14 / 12) devient neuf feuilles — useMotorChamps 11, surEtatMoteur 9, appliquerJournalLog 7, problemeDetecte 7, useVerifieLabel 6, demanderMiseAJour 5, demanderRetourArriere 5, demanderVerification 5, surChangementMoteur 2 — deps déstructurés sous le même nom ; useCallback appliqueLog à signature et `[]` INCHANGÉS (corps = un appel) ; le useEffect RESTE dans l'orchestrateur (deps `[appliqueLog]` verbatim) et ses deux callbacks sont des enveloppes d'une ligne au même paramètre (patron P4-n) ; demander, les 9 états et le JSX verbatim ; l'orchestrateur garde CC 4. **Décision de séance** : la première forme (useEffect entier dans un hook useMotorWire) passait tsc mais ajoutait un avertissement react-hooks/exhaustive-deps (setters reçus par deps) — désactivation de lint REFUSÉE, fichier remis à HEAD, patron P4-n adopté ; deux autres aborts sans écriture (ancre gardée fausse, gabarit « \"\"\" » au lieu de « /** »). "
          "**Corps CALCULÉS** (HEAD découpé, aucun renommage). **Preuve** : preuve_p4o_verbatim.py, rejeu sur 2b444e1 (git show) — OCTET PAR OCTET, OK (1 102 → 1 206 lignes, 100 % CRLF). **Vérifié** : tsc ×3 0 erreur ; eslint 1 erreur + 1 avertissement IDENTIQUES et antérieurs (memoization sur le useMemo verifieLabel déplacé tel quel, état mort logAt), aucune entrée nouvelle ; Vitest 144/144 ; suite autonome pile arrêtée 25/38 — 11 noms identiques à la référence (worktree détaché de HEAD) + agent-resolution EXDEV environnemental ; crapper AgentMotorCard 4, feuille max 11, aucune fonction grossie ; interface 611 fonctions, 16 au-dessus de 30 (≥ 30), max 47 (MessageList). "
          "**Preuve d'écran par le rendu SERVI** (1440x900, clics souris réels : ⚙ Paramètres → Système → replis) : 4 états de la carte (défaut, historique ouvert, « autre poste » ouvert, notes « Toute la liste ») capturés par le MÊME script AVANT (build (151)) et APRÈS (build P4-o) — IDENTIQUES OCTET PAR OCTET après la re-sonde (0 écart) ; au boot, un seul insert identique = le bloc « Cause connue » d'AgentMotorEnTete (feuille NON touchée : donnée de la course au port entre les deux copies de l'agent, chat prouvé vivant par tour WS réel « pong »). Build servi prouvé : chunk de la carte 29i1bmd2h9bdb → 1tmbeeq2x993x (sha256 changé, même sha256 servi sur :81), clés des deps lisibles dans le minifié (`appliqueLog:` 0 → 6, `setRequesting:` 0 → 4), BUILD_ID 5-Aj_HU2RXB_Rjj3A2ro- postérieur au source (marqueur FALSIFIÉ, HEAD = marqueur après l'édition). Clic réel « Revérifier » après la comparaison : historique 9 → 10 étapes — demanderVerification exercé pour de vrai ; toast non saisi. Chemins NON exercés (verbatim + rejeu) : mise à jour (refusé : vrai effet), retour arrière (exige pbDetecte), surChangementMoteur, appliquerJournalLog, branches « 8 s sans réponse ». "
          "Détail : docs/crap-2026-11/p4o-verifs.txt. Prochaine cible : MessageList 47 / Composer 45. "
          "Ce commit touche une source d'interface : le prochain démarrage du lanceur reconstruit. |")
lignes.insert(i151 + 1, entree)
ecrire_crlf(p_fk, "\n".join(lignes))
print("FORK.md : entrée (152) insérée après (151)")
