"""Docs P4-j (03/12) — p4j-verifs.txt, couverture-reelle.txt §28, README, FORK.md (146)."""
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


# ── p4j-verifs.txt ──
p_v = DOCS / "p4j-verifs.txt"
if not p_v.exists():
    ecrire_crlf(p_v, """== P4-j 2026-12-03 — vérifications (tsc, eslint, Vitest, suite, pile, rendu) ==

Première cible du classement final (145) : AgentMotorBlocs 57
(src/components/settings/agent-motor-card.tsx, 1002 lignes CRLF) — la feuille
« blocs d'état » de la carte Hermes (Paramètres > Système) : aperçu des
changements de la release, scénario « problème » avec message prêt à copier,
fil live de l'opération. Découpage en 2 hooks + 1 fonction pure + 4 composants
feuille, corps VERBATIM découpés du HEAD ; AgentMotorBlocs devient un
emballage sans état (CC 1), même signature, mêmes props — AgentMotorCard (52)
ne bouge pas. Aucun incident de séance côté code : tsc front propre à la
première écriture (la règle de l'ouvrant réémis, appliquée dès le gabarit).

tsc ×3 (front, mini-service, scripts) : 0 erreur (exit 0 ×3)

-- eslint src/components/settings/agent-motor-card.tsx --
AVANT (HEAD eaaee2b, worktree détaché) : 1 erreur, 1 avertissement
APRÈS (fichier livré)                  : 1 erreur, 1 avertissement
Les deux sont ANTÉRIEURS et identiques, dans AgentMotorCard (non touché) :
  react-hooks/preserve-manual-memoization sur le useMemo `verifieLabel`
  (déps [state?.checkedAt] vs `state` inféré) — ligne 837 → 937 ;
  no-unused-vars `logAt` — ligne 772 → 872.

-- Vitest (mini-services/hermes-chat/test) --
Test Files 7 passed (7) — Tests 144 passed (144)

-- Suite autonome (bun scripts/run-tests.ts) --
AVANT (référence, worktree détaché HEAD eaaee2b) : 24/38 passé(s), 1 ignoré(s), 13 échec(s)
APRÈS (arbre livré, pile vivante)              : 22/38 passé(s), 1 ignoré(s), 15 échec(s)
13 noms d'échecs IDENTIQUES (429-reasons, agent-motor-flow, agent-starter-core,
gateway-canonique, integration-fixes, origin-guards, providers-opencode,
providers-wallets, providers-zai-coding, reattach-stream, render-pipeline,
service-token, source-guards). 2 échecs NEUFS, environnement seulement :
  scripts/test-agent-resolution.ts — EBUSY rename F:\\hermes_web\\hermes-agent
  scripts/test-pool-ghost-streams.ts — EBUSY rename db\\hermes-chat.sqlite
  (fichiers tenus par la passerelle et le service de la pile vivante ; ces deux
  tests PASSENT dans le worktree — piège connu).

-- crapper (--no-coverage ; p4j-agent-motor-card-{avant,apres}.txt ; cliquet crap-delta OK) --
   AgentMotorBlocs           57 → 1
   ApercuNotes               —   15 (feuille, la plus lourde : bloc notes + état + 3 const)
   LigneFil · messageDiagnostic — 11
   FilLive 9 · useFilOperation 8 · ScenarioProbleme 7 · useCopieMessage 2
   AgentMotorCard 52 → 52 · AgentMotorEnTete 43 → 43 · AgentMotorReplis 30 → 30
   (4 fonctions avant, 11 après) — GROSSIES 0, BAISSES 1, NOUVELLES 7.
Interface entière (p4j-crap-interface.txt) : 565 fonctions, 21 au-dessus de 30
(22 avant), max 55 (SystemSection).

-- Preuve --
preuve_p4j_verbatim.py : rejeu de la transformation sur eaaee2b (git show),
fichier livré comparé OCTET PAR OCTET — PREUVE OK (1002 → 1102 lignes, CRLF
intact : 1102 CRLF / 1102 LF).

-- Pile (entrée réelle : Hermes-Web.exe) --
Arrêt propre 12:51:22, 5 ports fermés, 2 superviseurs survivants tués par
taskkill /T (RESTANTS=0), pas de drapeau build-echoue.flag. build-rev = eaaee2b
= HEAD (fichier non commité) : marqueur FALSIFIÉ pour forcer la reconstruction.
Hermes-Web.exe 12:51:56 :
  12:52:05   build de production… 12:52:31 OK (26 s), BUILD_ID bZC-TE07cMmVWI4Il2fTU
             (12:52:27)
  12:52:33   « le marqueur des dépendances ment » → réinstallation
  12:52:48   « l'installation dit ok mais l'import de ruamel.yaml échoue »
  12:53:01   OK interface · 12:53:04 OK passerelle · 12:53:34 agent muet en
             45 s : ModuleNotFoundError 'dotenv' → [HERMES_OFFLINE] (3e
             occurrence de l'incident d'ENVIRONNEMENT documenté §27).
Réparation 12:54:37 : pip --force-reinstall --no-deps python_dotenv==1.2.4
(dist-info sans dossier dotenv/), preuve par IMPORT OK (ruamel.yaml, dotenv,
anyio, starlette, uvicorn, click). Le lanceur ne relance pas un agent mort
après son boot → arrêt + arbres tués (RESTANTS=0, 5 ports fermés) + Hermes-Web.exe
12:55:55 (mon script de lancement a refalsifié le marqueur → seconde
reconstruction 24 s, même source, inoffensive) :
  12:56:27   « dépendances installées et PROUVÉES par import (ruamel.yaml) »
  12:56:39   OK interface · 12:56:42 OK passerelle
  12:56:44   OK agent branché (9140) — aucun bandeau, pastille « Hermes branché ».
.next/build-rev = eaaee2b (= HEAD 145). BUILD_ID 7NnqhBl464UymDQPyXuB4 écrit
12:56:19, POSTÉRIEUR à la modification du source (12:49:08). Page
http://127.0.0.1:81/ : HTTP 200, 40 038 octets ; 14 chunks cités, 14/14
répondent 200 ; chunk principal changé (1lyx2qh → 3h3-e_h48m43y.js). Empreinte
de la structure NEUVE dans ce chunk (clés de props lisibles) :
`function pZ(e){let{l:t,i:r,arr:n,op:s,ageLigne:a}=e;return(0,A.jsxs)("p",{className:"flex
items-baseline gap-2.5 text-[12.5px] "…` = LigneFil ; `{op:a,log:i}=e,{verdict:o,fil:l,jalonCourant:d,ageLigne:c}=`
= FilLive (useFilOperation inliné par React Compiler).

-- Rendu servi (navigateur 1440x900, clics réels souris) --
Références capturées AVANT (12:47, build 145, BUILD_ID wuLuy9aAqRxRjdE4gM8mG) sur
la carte en état « Mise à jour disponible » (0.23.6) : défaut 9 594 car. ;
historique ouvert 9 602 ; « autre poste » ouvert 13 195 ; notes dépliées
(« Toute la liste ») 15 717. APRÈS (12:57, build P4-j) mêmes gestes : 10 316 /
10 324 / 13 917 / 16 439 — comparaison SEGMENT PAR SEGMENT (p4j_dom_compare.py,
p4j-preuve-dom.txt) : 91/91, 91/91, 105/105, 121/121 segments identiques, UN
seul écart identique dans les 4 états = le bloc « Cause connue » (+722 car.)
de AgentMotorEnTete (feuille NON touchée) : donnée state.gatewayCause encore
« No module named 'dotenv' » — l'état moteur est calculé au boot du
mini-service (12:56:31) alors que l'agent n'ouvrait 9140 qu'à 12:56:44, et
agent:motor-state ne recalcule que si la dernière vérification a > 15 min.
Comportement ANTÉRIEUR du service, hors périmètre. Clic réel « Revérifier »
12:59 : entrée d'historique « Contrôle automatique de l'interface » (✕ comme
toutes les entrées depuis le 21/11 — état antérieur) → +40 car. de DONNÉES.
À 13:12:40 (re-sonde passée) : cause disparue seule, pastille « Hermes branché »,
aucun [HERMES_OFFLINE] ; défaut 9 634 = AVANT + les 40 car. du journal (84/91
segments identiques, 3 écarts = cette entrée) ; deltas des replis identiques
(notes +2 522 · autre poste +3 593).
Chemins NON exercés (corps verbatim + preuve par rejeu ; non joués pour ne pas
lancer de mise à jour ni casser l'installation) : scénario « problème »
(pbDetecte : retour arrière, message prêt à copier, copie), fil live d'une
opération en cours (jalons, âge des lignes, « Terminé »), clic « Mettre Hermes
à jour », « Relier/Débrancher cette gateway », « Documents générés ». Le QA DOM
dédié (scripts/qa-motor-card-v3-dom.ts, 41 vérifications) est Linux-only
(chemins /home/z, /tmp, stub sh) et monte sa propre pile sur 81/3000/3003 :
non jouable ici.

Observations hors périmètre (à part) :
  1. « Cause connue » PÉRIMÉE jusqu'à 15 min après une relance où l'agent
     démarre après le mini-service (cause lue au boot, gardée jusqu'à la
     prochaine sonde) — ici encore nourrie par l'incident dotenv.
  2. « Contrôle automatique de l'interface » en échec (✕) sur TOUTES les
     entrées du journal depuis le 21/11 (runSensesCheck).
  3. Étape dépendances du lanceur : python_dotenv cassé (dist-info sans
     dossier) au 3e démarrage sur 6 (§27 : 2 sur 5).
""")
    print("p4j-verifs.txt : écrit")
else:
    print("p4j-verifs.txt : déjà écrit — sauté")

# ── couverture-reelle.txt : §28 ──
p_cov = DOCS / "couverture-reelle.txt"
cov = lire_crlf(p_cov)
if cov.count("## 28 ") == 0:
    cov = cov.rstrip("\n") + "\n" + """
## 28 — Séance du 2026-12-03 : P4-j — AgentMotorBlocs en feuilles (57 → 1)

Demande (première cible du classement final §27) : AgentMotorBlocs 57
(src/components/settings/agent-motor-card.tsx, 1002 lignes CRLF) — la feuille
« blocs d'état » de la carte Hermes (Paramètres > Système) : aperçu des
changements de la release, scénario « problème » avec message prêt à copier,
fil live de l'opération.

### A. Chirurgie (une passe scriptée, corps CALCULÉS — HEAD découpé, aucun
### renommage, zéro transcription)

`scripts/p4j_agent_motor_blocs_feuilles.py` : le corps d'avant le return
(59 lignes : états, message à transmettre, copie, fil, notes) est coupé en UN
bloc puis TRANCHÉ PAR LIGNES (chaque bordure assertée — aucun caractère de
bordure recopié) en trois feuilles de fonction :
- messageDiagnostic (11) — fonction pure : le texte « message à transmettre » ;
- useCopieMessage (2) — hook : toast, état `copied`, copierMessage ;
- useFilOperation (8) — hook : verdict, fil, jalonCourant, tick, ageLigne.
Les trois blocs JSX deviennent des composants qui RÉÉMETTENT leur ouvrant
(`{cond ? (`, avalé par l'ancre) et possèdent leur état local :
ApercuNotes (15 : notesOpen + les 3 const de notes) · ScenarioProbleme (7 :
diagOpen) · FilLive (9, via useFilOperation). Dans la boucle du fil, le `<p>`
devient LigneFil (11) et `key={i}` passe sur l'appel (précédent P4-c) — la
seule ligne du corps frappée à la main hors gabarits. Le docblock « Feuille 2 »
est mis à jour (commentaire, hors corps). AgentMotorBlocs garde signature et
props (AgentMotorCard 52 ne bouge pas) et devient un emballage sans état.
Aucun incident de séance côté code : tsc front propre à la première écriture.

`scripts/preuve_p4j_verbatim.py` : rejeu de la transformation sur eaaee2b
(git show) — fichier livré comparé OCTET PAR OCTET, OK (1002 → 1102 lignes).

### B. Résultat crapper (--no-coverage ; AVANT = HEAD eaaee2b, arbre propre —
### APRÈS = fichier réel — `p4j-agent-motor-card-{avant,apres}.txt`)

   AgentMotorBlocs             57 → 1
   ApercuNotes                 —   15 (feuille, la plus lourde)
   LigneFil · messageDiagnostic — 11
   FilLive 9 · useFilOperation 8 · ScenarioProbleme 7 · useCopieMessage 2
   AgentMotorCard 52 · AgentMotorEnTete 43 · AgentMotorReplis 30 — inchangés
   (4 fonctions avant, 11 après)
Aucune fonction existante n'a grossi (cliquet crap-delta). Interface entière
(`p4j-crap-interface.txt`) : 565 fonctions, 21 au-dessus de 30, max 55.

### C. Vérification (`p4j-verifs.txt`, `p4j-preuve-dom.txt`)

- tsc ×3 : 0 erreur. eslint : 1 erreur + 1 avertissement avant comme après,
  identiques et antérieurs (preserve-manual-memoization sur verifieLabel,
  logAt non utilisé — dans AgentMotorCard, non touché).
- Vitest : 144/144. Suite autonome : référence worktree HEAD 24/38 (13
  échecs) → livré 22/38 — 13 noms IDENTIQUES + 2 échecs neufs, environnement
  seulement (EBUSY pile vivante).
- Pile relevée par l'entrée réelle (Hermes-Web.exe) : marqueur falsifié
  (fichier non commité), build 26 s, 14/14 chunks 200, chunk principal changé,
  BUILD_ID postérieur à la modification du source, empreinte de LigneFil et
  FilLive lisible dans le chunk. INCIDENT D'ENVIRONNEMENT (le troisième,
  §27) : l'étape dépendances a cassé python_dotenv (dist-info sans dossier),
  agent muet [HERMES_OFFLINE] — réparé par force-reinstall ciblé, prouvé par
  import, pile relancée, « OK agent branché (9140) », aucun bandeau.
- Rendu servi (1440x900, clics réels), références capturées sur le build 145 :
  DOM de la carte IDENTIQUE segment par segment dans 4 états (défaut,
  historique ouvert, « autre poste », notes dépliées par « Toute la liste »)
  — un seul écart, identique dans les 4 : le bloc « Cause connue » de
  AgentMotorEnTete (feuille non touchée), donnée state.gatewayCause périmée
  de l'incident dotenv (calculée au boot du mini-service avant l'agent, gardée
  15 min) ; disparue seule à 13:12, défaut = AVANT + l'entrée de journal de
  mon propre « Revérifier ».
- Chemins NON exercés (corps verbatim + preuve par rejeu) : scénario
  « problème », fil live d'une opération en cours, mise à jour, liaison
  gateway, documents générés. Le QA DOM dédié (qa-motor-card-v3-dom.ts) est
  Linux-only : non jouable ici.
"""
    ecrire_crlf(p_cov, cov)
    print("couverture-reelle.txt : §28 ajoutée")
else:
    print("couverture-reelle.txt : §28 déjà présente — sautée")

# ── README.md ──
p_rd = DOCS / "README.md"
rd = lire_crlf(p_rd)
lignes = rd.split("\n")

i = ligne_unique(lignes, "| `hausses-p4-classement.txt` / `hausses-p4-crap-{interface,service,outillage}.txt` |")
lignes.insert(i + 1, "| `p4j-agent-motor-card-avant.txt` / `-apres.txt` / `p4j-crap-interface.txt` / `p4j-preuve-verbatim.txt` / `p4j-preuve-dom.txt` / `p4j-dom-{avant,apres,apres-reverifier,apres-1312}.json` / `p4j-verifs.txt` | P4-j (03/12) — classement crapper du fichier AVANT (HEAD eaaee2b) et APRÈS (AgentMotorBlocs 57 → 1, ApercuNotes 15 max) et de l'interface entière (565 fonctions, 21 au-dessus de 30, max 55) ; preuve par rejeu sur git show (octet par octet) ; preuve DOM segment par segment de la carte Hermes dans 4 états (JSON capturés avant/après) ; tsc ×3, eslint 1/1 identiques et antérieurs, Vitest 144/144, suite (13 noms identiques + 2 EBUSY pile vivante), pile relevée par Hermes-Web.exe (incident dotenv réparé), rendu servi identique. |")

i = ligne_unique(lignes, "| ChatHeader (chat/chat-header.tsx) | 37 | 8 |")
lignes.insert(i + 1, "| AgentMotorBlocs (settings/agent-motor-card.tsx) | 57 | 1 | 2 hooks VERBATIM (useFilOperation 8 · useCopieMessage 2) + 1 fonction pure (messageDiagnostic 11) + 4 composants feuille (ApercuNotes 15 · LigneFil 11 · FilLive 9 · ScenarioProbleme 7 — JSX verbatim, fragments, ouvrants réémis, états locaux descendus, `key={i}` sur l'appel LigneFil), corps d'avant le return tranché par lignes, preuve par rejeu sur git show — P4-j, 03/12 |")

i = ligne_unique(lignes, "P4-i (2026-12-03, §26 de couverture-reelle.txt) : **ChatHeader")
lignes[i:i] = """P4-j (2026-12-03, §28 de couverture-reelle.txt) : **AgentMotorBlocs
57 → 1** (settings/agent-motor-card.tsx) — la feuille « blocs d'état » de la
carte Hermes ; première cible du classement final §27. Le corps d'avant le
return (59 lignes) est coupé en un bloc puis tranché PAR LIGNES en trois
feuilles de fonction (messageDiagnostic 11 pure · useCopieMessage 2 ·
useFilOperation 8) ; les trois blocs JSX deviennent des composants qui
réémettent leur ouvrant et possèdent leur état local (ApercuNotes 15 ·
ScenarioProbleme 7 · FilLive 9), le `<p>` de la boucle du fil devient LigneFil
(11) avec `key={i}` sur l'appel. AgentMotorBlocs garde signature et props
(AgentMotorCard 52 ne bouge pas) et devient un emballage sans état ; corps
CALCULÉS, preuve par REJEU sur git show, octet par octet
(`preuve_p4j_verbatim.py`) ; tsc ×3, eslint 1/1 identiques et antérieurs,
Vitest 144/144, suite 22/38 (13 noms identiques + 2 EBUSY pile vivante), pile
relevée par Hermes-Web.exe (incident dotenv du lanceur, 3e fois — réparé),
rendu servi IDENTIQUE segment par segment dans 4 états (le seul écart : le
bloc « Cause connue » de EnTete, donnée périmée de l'incident, disparue seule
à 13:12). Interface : 565 fonctions, 21 au-dessus de 30, max 55. Aucun
incident de séance côté code.

""".split("\n")

i = ligne_unique(lignes, "Prochaines cibles (classement final du 03/12, après le lot P4 et ses quatre")
j = ligne_unique(lignes, "CC²) — le chantier CRAP atteint son objectif posé à l'ouverture.")
assert j > i and j - i <= 20, (i, j)
lignes[i:j + 1] = """Prochaines cibles (classement final du 03/12, après le lot P4 et ses quatre
chantiers de séance — `hausses-p4-classement.txt`, delta contre
`hotspots.json` du 25/11 ; mis à jour après P4-j) : plus aucune fonction de
production au-dessus de CC 100 ; les hooks du chat sont tous sous la barre des
30 (useHermesChat 16 · useChatSocketEvents 10 · useTurnActions 9 ·
useConversations 16), la page d'accueil aussi (26), les six écrans du lot P4
(WebchatSection 75 → 21 · ProviderCard 69 → 4 · ModelPicker 57 → 22 · ModePicker
56 → 18 · AddProviderPanel 37 → 7), le corps du panneau d'artefact (ArtifactBody
78 → 8), l'en-tête du chat (ChatHeader 37 → 8) et la feuille « blocs » de la
carte Hermes (AgentMotorBlocs 57 → 1). Interface (`p4j-crap-interface.txt`) :
565 fonctions, 21 au-dessus de 30 (22 après le lot), max 55 ; PLUS AUCUNE
HAUSSE depuis l'audit dans l'interface. Par ordre décroissant : SystemSection
55 · ExtensionRow 54 · StorageSection 54 · useChatStream 54 · AgentMotorCard
52 · MessageList 47 · Composer 45 · Sidebar 44 · VersionPopover 43 ·
AgentMotorEnTete 43. Côté service, hors des registres à 1 depuis P1, 24
fonctions dépassent 30 (testProviderKey 73 · buildMessageVersionsMethods 73 ·
createLlmPool 69 · parseModelOptions 68 ; hausses restantes : buildArtifacts
36 → 49, parseModelOptions 66 → 68). La couverture n'est pas mesurée (CRAP =
CC²) — le chantier CRAP atteint son objectif posé à l'ouverture.""".split("\n")

i = ligne_unique(lignes, "  `p4i_chat_header_feuilles.py` + `preuve_p4i_verbatim.py` (P4-i 03/12 —")
assert lignes[i + 2] == "  fragments, ouvrants avalés réémis, preuve par rejeu sur git show).", lignes[i + 2]
assert lignes[i + 3].startswith("- QA DOM de la carte moteur"), lignes[i + 3]
lignes[i + 3:i + 3] = ["  `p4j_agent_motor_blocs_feuilles.py` + `preuve_p4j_verbatim.py` + `p4j_dom_compare.py`",
                       "  (P4-j 03/12 — AgentMotorBlocs : 2 hooks + 1 fonction pure + 4 composants",
                       "  feuille, corps d'avant le return tranché par lignes, JSX verbatim,",
                       "  ouvrants réémis, preuve par rejeu sur git show ; comparaison DOM segment",
                       "  par segment de la carte servie avant/après)."]

ecrire_crlf(p_rd, "\n".join(lignes))
print("README.md : 5 insertions")

# ── FORK.md §9 : entrée (146) ──
p_fk = RACINE / "FORK.md"
fk = lire_crlf(p_fk)
lignes = fk.split("\n")
i145 = ligne_unique(lignes, "| 2026-12-03 (145) |")
assert not any(l.startswith("| 2026-12-03 (146) |") for l in lignes)
entree = ("| 2026-12-03 (146) | **P4-j — AgentMotorBlocs en feuilles (57 → 1)** (première cible du classement final §27 : la feuille "
          "« blocs d'état » de la carte Hermes, settings/agent-motor-card.tsx — aperçu des changements, scénario « problème », fil live). "
          "**Chirurgie** en une passe scriptée (docs/crap-2026-11/scripts/p4j_agent_motor_blocs_feuilles.py) : le corps d'avant le "
          "return (59 lignes) coupé en un bloc puis TRANCHÉ PAR LIGNES en trois feuilles de fonction (messageDiagnostic 11 pure, "
          "useCopieMessage 2, useFilOperation 8) ; les trois blocs JSX deviennent des composants qui RÉÉMETTENT leur ouvrant et "
          "possèdent leur état local (ApercuNotes 15, ScenarioProbleme 7, FilLive 9) ; le <p> de la boucle du fil devient LigneFil (11), "
          "`key={i}` sur l'appel — seule ligne frappée à la main hors gabarits. AgentMotorBlocs garde signature et props (AgentMotorCard "
          "52 ne bouge pas), emballage sans état. **Corps CALCULÉS** (HEAD découpé, aucun renommage). **Preuve** : preuve_p4j_verbatim.py, "
          "rejeu sur eaaee2b (git show) — OCTET PAR OCTET, OK (1002 → 1102 lignes). **Vérifié** : tsc ×3 0 erreur ; eslint 1 erreur + "
          "1 avertissement avant comme après, identiques et antérieurs (dans AgentMotorCard) ; Vitest 144/144 ; suite autonome 22/38 — "
          "13 noms identiques à la référence, 2 neufs = EBUSY pile vivante ; crapper AgentMotorBlocs 1, ApercuNotes 15 max, aucune "
          "fonction grossie ; interface 565 fonctions, 21 au-dessus de 30, max 55 (SystemSection). **Pile** relevée par l'entrée réelle "
          "Hermes-Web.exe (marqueur falsifié : fichier non commité) : build 26 s, 14/14 chunks 200, chunk principal changé, BUILD_ID "
          "postérieur au source, empreinte LigneFil/FilLive lisible dans le chunk. INCIDENT d'ENVIRONNEMENT (3e fois, §27) : l'étape "
          "dépendances a cassé python_dotenv (dist-info sans dossier), agent muet [HERMES_OFFLINE] — force-reinstall ciblé, prouvé par "
          "import, pile relancée, « OK agent branché (9140) », aucun bandeau. **Rendu servi** 1440x900 clics réels, références capturées "
          "sur le build 145 : DOM de la carte IDENTIQUE segment par segment dans 4 états (défaut, historique, autre poste, notes "
          "dépliées) ; seul écart : le bloc « Cause connue » de EnTete (non touchée), donnée périmée de l'incident, disparue seule à "
          "13:12. Chemins NON exercés (verbatim + rejeu) : scénario problème, fil live d'une opération, mise à jour, liaison gateway. "
          "Observations à part : cause périmée jusqu'à 15 min après une relance ; « Contrôle automatique de l'interface » en ✕ sur "
          "toutes les entrées du journal depuis le 21/11 ; python_dotenv cassé au 3e démarrage sur 6. Prochaine cible : SystemSection 55. |")
lignes.insert(i145 + 1, entree)
ecrire_crlf(p_fk, "\n".join(lignes))
print("FORK.md : entrée (146) insérée après (145)")
