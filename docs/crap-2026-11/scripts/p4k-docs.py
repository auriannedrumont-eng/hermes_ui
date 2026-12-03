"""Docs P4-k (03/12) — p4k-verifs.txt, couverture-reelle.txt §29, README, FORK.md (147)."""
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


# ── p4k-verifs.txt ──
p_v = DOCS / "p4k-verifs.txt"
if not p_v.exists():
    ecrire_crlf(p_v, """== P4-k 2026-12-03 — vérifications (tsc, eslint, Vitest, suite, pile, rendu) ==

Deuxième cible du classement final : SystemSection 55
(src/components/settings/system-section.tsx, 674 lignes CRLF) — l'orchestrateur
de la page Paramètres > Système : disponibilité d'une mise à jour, journal MAJ,
fil live, garde-fou. Découpage en 3 hooks + 9 feuilles de fonction, corps VERBATIM
découpés du HEAD 8303d87 ; SystemSection garde signature, props et JSX (CC 2).
Aucun incident de séance côté code : tsc ×3 propre à la première écriture.

tsc ×3 (front, mini-service, scripts) : 0 erreur (exit 0 ×3)

-- eslint src/components/settings/system-section.tsx --
AVANT (HEAD 8303d87, arbre propre)  : 0 erreur, 1 avertissement
APRÈS (fichier livré)               : 0 erreur, 1 avertissement
Identique et antérieur : no-unused-vars `majAJour` (const morte à HEAD) —
ligne 377 → 445 (dans useVerificationMaj, non renommée, non supprimée).

-- Vitest (mini-services/hermes-chat/test) --
Test Files 7 passed (7) — Tests 144 passed (144)

-- Suite autonome (bun scripts/run-tests.ts) --
AVANT (référence P4-j = même contenu 8303d87, pile vivante) : 22/38, 1 ignoré, 15 échecs
APRÈS (arbre livré, pile vivante)                             : 22/38, 1 ignoré, 15 échecs
15 NOMS D'ÉCHECS IDENTIQUES (comparaison d'ensembles : 0 neuf, 0 disparu) :
429-reasons, agent-motor-flow, agent-resolution (EBUSY), agent-starter-core,
gateway-canonique, integration-fixes, origin-guards, pool-ghost-streams (EBUSY),
providers-opencode, providers-wallets, providers-zai-coding, reattach-stream,
render-pipeline, service-token, source-guards. Les 2 EBUSY = fichiers tenus par
la pile vivante (hermes-agent/, db/hermes-chat.sqlite) — pièges connus.

-- crapper (--no-coverage ; p4k-system-section-{avant,apres}.txt ; cliquet OK) --
   SystemSection             55 → 2
   sondeMajCheck · useJournalMaj — 10 (max)
   demanderMaj · reprendreJournal — 7
   appliquerJournal · useSynchroUpdateDispo — 6
   jalonDuFil · libelleVerification · lireJournalMaj — 4
   brancherRelaisJournal · sondeSilence — 3 · useVerificationMaj 1
   SystemEnteteApp 26 → 26 · SystemFilApp 23 → 23 (inchangés)
   (3 fonctions avant, 15 après) — GROSSIES 0, BAISSES 1, NOUVELLES 12.
Interface entière (p4k-crap-interface.txt ; « au-dessus de 30 » = ≥ 30,
convention des comptes rendus précédents) : 577 fonctions, 20 au-dessus de 30
(21 après P4-j), max 54 (ExtensionRow, StorageSection, useChatStream).

-- Preuve --
preuve_p4k_verbatim.py : rejeu de la transformation sur 8303d87 (git show),
fichier livré comparé OCTET PAR OCTET — PREUVE OK (674 → 854 lignes, CRLF
intact : 854 CRLF / 854 LF).

-- Pile (entrée réelle : Hermes-Web.exe) --
Arrêt propre 14:05:29 (hermes-ui.ps1 stop : tours clôturés, composants arrêtés),
5 ports fermés ; 1 superviseur survivant (20848) tué par taskkill /T /F avec ses
enfants (dont un Caddy déjà relancé) — RESTANTS=0. Pas de drapeau
build-echoue.flag. Marqueur eaaee2b ≠ HEAD 8303d87 : reconstruction NATURELLE,
aucune falsification. Hermes-Web.exe 14:06:19 :
  14:06:23   « construite sur la révision eaaee2b et le dossier est en 8303d87 → reconstruction »
  14:06:25   build de production… 14:06:49 OK (24 s), BUILD_ID P54cX0KFDyO_nSWNtob6v
             (14:06:45) — POSTÉRIEUR à la modification du source (14:03:20)
  14:06:50   « le marqueur des dépendances ment » → réinstallation (10 s)
  14:07:00   « dépendances installées et PROUVÉES par import (ruamel.yaml) »
  14:07:14   OK interface · 14:07:17 OK passerelle · liaison temps réelle vérifiée
  14:07:18   « port 9140 occupé mais non prouvé NOTRE passerelle → [HERMES_OFFLINE] »
             = fausse alerte connue (course d'amorçage, mise-a-jour-pile.md) :
             mini-service.log « agent Hermes détecté sur ws://127.0.0.1:9140 → mode gateway ».
.next/build-rev = 8303d87 (= HEAD). Page http://127.0.0.1:81/ : HTTP 200,
40 038 octets ; 14 chunks cités, 14/14 → 200 ; chunk principal changé
(3h3-e_h48m43y → 2wtld4g8le7sc.js, 639 154 octets). Empreinte de la structure
NEUVE dans ce chunk : `(e=!1)=>(function({setMajEtat:e,setMajMotif:t,setMajVerifieAt:r},n=!1){…`
= wrapper useCallback → sondeMajCheck (deps déstructurés) ;
`let{majEtat:a,setMajEtat:i,majMotif:o,setMajVerifieAt:l,majVerifieLabel:d,prodeMajCheck:c}=function(){…`
= SystemSection déstructurant useVerificationMaj (hook inliné par le compilateur).

-- Rendu servi (navigateur 1440x900, clics réels souris) --
Références capturées AVANT (13:57-14:00, build 146 P4-j) sur la page Système
(section[aria-label="Système"]) et sa carte application
(section[aria-labelledby="t-app"]) dans 3 états : défaut (À jour, 1 597 car.),
état en vol « Vérification… » (bouton grisé, 1 518 car., attrapé 28 ms après le
clic réel), après clic « Vérifier maintenant » (1 597). APRÈS (14:08, build
P4-k) mêmes gestes : 1 597 / 1 518 / 1 597. Comparaison SEGMENT PAR SEGMENT
(p4k_dom_compare.py, p4k-preuve-dom.txt) : carte application — en vol 12/12
identiques ; défaut et après-clic 11/12, le seul écart = la DONNÉE
« aujourd'hui à 13:57 » → « 14:08 » (heure de la sonde au boot, +0 car.). Page
entière : 110/113 et 111/113 — l'autre écart (+207 car.) est le bloc « Cause
connue » de la carte Hermes (AgentMotorEnTete, feuille NON touchée) : sa
« cause » est une ligne de cadre du journal de démarrage (└───┘), donnée lue au
boot de l'agent (démarré après le mini-service) — comportement antérieur,
disparaît à la re-sonde.
Chemins NON exercés (corps verbatim + preuve par rejeu ; non joués pour ne pas
lancer de mise à jour ni casser l'installation) : « Mettre à jour »
(demanderMaj), fil live d'une mise à jour en cours (appliquerJournal,
brancherRelaisJournal, reprendreJournal, sondeSilence, jalonDuFil), état
« erreur » (service muet, chien de garde 8 s).

Observations hors périmètre (à part) :
  1. « Cause connue » de la carte Hermes : après une relance où l'agent démarre
     après le mini-service, le bloc affiche une ligne de cadre du journal (ou une
     erreur périmée) jusqu'à la re-sonde > 15 min.
  2. « Contrôle automatique de l'interface » en ✕ (runSensesCheck) — non re-testé
     cette séance (pas de clic « Revérifier »).
  3. Lanceur : « le marqueur des dépendances ment » à chaque démarrage
     (réinstallation ~10 s) — 7e démarrage observé, SANS casse dotenv cette fois
     (3 casses sur 7 ; imports prouvés, agent branché). La ligne
     « [HERMES_OFFLINE] » du lanceur est une fausse alerte tant que la course
     d'amorçage n'est pas corrigée (correctif (124) proposé, non appliqué).
""")
    print("p4k-verifs.txt : écrit")
else:
    print("p4k-verifs.txt : déjà écrit — sauté")

# ── couverture-reelle.txt : §29 ──
p_cov = DOCS / "couverture-reelle.txt"
cov = lire_crlf(p_cov)
if cov.count("## 29 ") == 0:
    cov = cov.rstrip("\n") + "\n" + """
## 29 — Séance du 2026-12-03 : P4-k — SystemSection en 3 hooks + 9 feuilles (55 → 2)

Demande (deuxième cible du classement final §27) : SystemSection 55
(src/components/settings/system-section.tsx, 674 lignes CRLF) — l'orchestrateur
de la page Paramètres > Système : disponibilité d'une mise à jour (sonde unique
prodeMajCheck), journal MAJ, fil live, garde-fou « aucune nouvelle depuis 30 s »,
synchro du prop updateAvailable pendant le rendu.

### A. Chirurgie (une passe scriptée, corps CALCULÉS — HEAD découpé, aucun
### renommage, zéro transcription)

`scripts/p4k_system_section_feuilles.py` : trois plages de l'orchestrateur sont
coupées par ancres (comptage de lignes asserté : 59 / 16 / 183) —
R1 → useVerificationMaj() (état disponibilité + LA sonde + effet de montage),
SYNC → useSynchroUpdateDispo(...) (synchro du prop pendant le rendu, telle
quelle avec son commentaire), R2 → useJournalMaj(prodeMajCheck) (journal, fil
dérivé, garde-fou, reprise, 4 effets). PUIS, dans chaque plage, les corps des
callbacks partent en feuilles de fonction (patron P4-h : signature et fermeture
avalées, lignes de corps assertées) ; le useCallback / useMemo / useEffect
d'origine devient un wrapper d'une ligne — tableau de deps INCHANGÉ. Les valeurs
du hook passent en deps déstructurés sous le MÊME NOM (type `Setter<T>`, même
forme que Dispatch<SetStateAction<T>>). Neuf feuilles : libelleVerification 4 ·
sondeMajCheck 10 · appliquerJournal 6 · lireJournalMaj 4 · demanderMaj 7 ·
brancherRelaisJournal 3 · sondeSilence 3 · reprendreJournal 7 · jalonDuFil 4.
Les dérivations à CC 1 (fil, ageLigne, ageJournal, majAttendGitHub) restent
verbatim — zéro ligne retapée. SystemSection garde signature, props et JSX
(lignes 615-673 verbatim) : trois hooks déstructurés sous les mêmes noms + le
rendu. Le bandeau « Découpage en feuilles » reçoit une note P4-k (commentaire).
Aucun incident de séance côté code : tsc ×3 propre à la première écriture.

`scripts/preuve_p4k_verbatim.py` : rejeu de la transformation sur 8303d87
(git show) — fichier livré comparé OCTET PAR OCTET, OK (674 → 854 lignes).

### B. Résultat crapper (--no-coverage ; AVANT = HEAD 8303d87, arbre propre —
### APRÈS = fichier réel — `p4k-system-section-{avant,apres}.txt`)

   SystemSection             55 → 2
   sondeMajCheck · useJournalMaj — 10 (max) · demanderMaj · reprendreJournal 7
   appliquerJournal · useSynchroUpdateDispo 6 · jalonDuFil · libelleVerification
   · lireJournalMaj 4 · brancherRelaisJournal · sondeSilence 3 · useVerificationMaj 1
   SystemEnteteApp 26 · SystemFilApp 23 — inchangés (3 fonctions avant, 15 après)
Aucune fonction existante n'a grossi (cliquet : GROSSIES 0, BAISSES 1,
NOUVELLES 12). Interface entière (`p4k-crap-interface.txt`, ≥ 30 = convention
des comptes rendus) : 577 fonctions, 20 au-dessus de 30 (21 après P4-j), max 54.

### C. Vérification (`p4k-verifs.txt`, `p4k-preuve-dom.txt`)

- tsc ×3 : 0 erreur. eslint : 0 erreur + 1 avertissement avant comme après,
  identique et antérieur (`majAJour` non utilisé, const morte à HEAD — l. 377 → 445).
- Vitest : 144/144. Suite autonome : référence P4-j (même contenu) 22/38 (15
  échecs) → livré 22/38 — 15 NOMS identiques (comparaison d'ensembles), dont les
  2 EBUSY de la pile vivante.
- Pile relevée par l'entrée réelle (Hermes-Web.exe) : arrêt propre + 1
  superviseur tué par taskkill /T (RESTANTS=0, 5 ports fermés), marqueur
  eaaee2b ≠ HEAD → reconstruction NATURELLE (24 s), 14/14 chunks 200, chunk
  principal changé, BUILD_ID postérieur à la modification du source, empreinte
  du wrapper → sondeMajCheck et de SystemSection déstructurant
  useVerificationMaj lisible dans le chunk. Dépendances : marqueur déclaré
  menteur → réinstallation 10 s, imports PROUVÉS, agent branché (pas de casse
  dotenv cette fois) ; la ligne « [HERMES_OFFLINE] » du lanceur est la fausse
  alerte connue de la course d'amorçage.
- Rendu servi (1440x900, clics réels), références capturées sur le build 146 :
  carte application IDENTIQUE segment par segment en vol (12/12) ; 11/12 en
  défaut et après clic « Vérifier maintenant » — le seul écart est la donnée
  « aujourd'hui à 13:57 → 14:08 » (heure de la sonde au boot, +0 car.). Page
  entière : un seul autre écart (+207 car.) = le bloc « Cause connue » de la
  carte Hermes (AgentMotorEnTete, non touchée), dont la « cause » est une ligne
  de cadre du journal de démarrage lue au boot de l'agent — comportement
  antérieur, disparaît à la re-sonde.
- Chemins NON exercés (corps verbatim + preuve par rejeu) : « Mettre à jour »,
  fil live d'une mise à jour en cours, état « erreur » (service muet).
"""
    ecrire_crlf(p_cov, cov)
    print("couverture-reelle.txt : §29 ajoutée")
else:
    print("couverture-reelle.txt : §29 déjà présente — sautée")

# ── README.md ──
p_rd = DOCS / "README.md"
rd = lire_crlf(p_rd)
lignes = rd.split("\n")

i = ligne_unique(lignes, "| `p4j-agent-motor-card-avant.txt` / `-apres.txt`")
lignes.insert(i + 1, "| `p4k-system-section-avant.txt` / `-apres.txt` / `p4k-crap-interface.txt` / `p4k-preuve-verbatim.txt` / `p4k-preuve-dom.txt` / `p4k-dom-{avant,apres}.json` / `p4k-verifs.txt` | P4-k (03/12) — classement crapper du fichier AVANT (HEAD 8303d87) et APRÈS (SystemSection 55 → 2, feuille max 10) et de l'interface entière (577 fonctions, 20 au-dessus de 30, max 54) ; preuve par rejeu sur git show (octet par octet) ; preuve DOM segment par segment de la page Système et de sa carte application dans 3 états (défaut, en vol « Vérification… », après clic — JSON capturés avant/après) ; tsc ×3, eslint 0/1 identiques et antérieurs, Vitest 144/144, suite (15 noms identiques, 2 EBUSY pile vivante), pile relevée par Hermes-Web.exe (reconstruction naturelle), rendu servi identique. |")

i = ligne_unique(lignes, "| AgentMotorBlocs (settings/agent-motor-card.tsx) | 57 | 1 |")
lignes.insert(i + 1, "| SystemSection (settings/system-section.tsx) | 55 | 2 | 3 hooks VERBATIM (useVerificationMaj 1 · useJournalMaj 10 · useSynchroUpdateDispo 6) + 9 feuilles de fonction (sondeMajCheck 10 · demanderMaj 7 · reprendreJournal 7 · appliquerJournal 6 · lireJournalMaj 4 · jalonDuFil 4 · libelleVerification 4 · brancherRelaisJournal 3 · sondeSilence 3 — corps de callbacks, deps déstructurés sous le même nom, wrappers d'une ligne à deps inchangés), JSX verbatim, preuve par rejeu sur git show — P4-k, 03/12 |")

i = ligne_unique(lignes, "P4-j (2026-12-03, §28 de couverture-reelle.txt) : **AgentMotorBlocs")
lignes[i:i] = """P4-k (2026-12-03, §29 de couverture-reelle.txt) : **SystemSection
55 → 2** (settings/system-section.tsx) — l'orchestrateur de la page Paramètres >
Système ; deuxième cible du classement final §27. Trois plages coupées par
ancres (59 / 16 / 183 lignes, comptées) deviennent trois hooks —
useVerificationMaj (disponibilité + LA sonde), useJournalMaj (journal, fil,
garde-fou), useSynchroUpdateDispo (synchro du prop pendant le rendu) — et, dans
chaque plage, les corps des callbacks partent en neuf feuilles de fonction
(sondeMajCheck 10 · demanderMaj 7 · reprendreJournal 7 · appliquerJournal 6 ·
lireJournalMaj 4 · jalonDuFil 4 · libelleVerification 4 · brancherRelaisJournal
3 · sondeSilence 3) : deps déstructurés sous le même nom, useCallback / useMemo
/ useEffect d'origine en wrappers d'une ligne, tableaux de deps inchangés. Les
dérivations à CC 1 restent verbatim ; SystemSection garde signature, props et
JSX (trois hooks déstructurés + le rendu). Corps CALCULÉS, preuve par REJEU sur
git show, octet par octet (`preuve_p4k_verbatim.py`) ; tsc ×3, eslint 0 erreur /
1 avertissement identiques et antérieurs (`majAJour`, morte à HEAD), Vitest
144/144, suite 22/38 (15 noms identiques, 2 EBUSY pile vivante), pile relevée
par Hermes-Web.exe (reconstruction naturelle : marqueur ≠ HEAD, 24 s, 14/14
chunks 200, BUILD_ID postérieur au source, empreinte wrapper → sondeMajCheck
lisible dans le chunk ; dépendances réinstallées sans casse), rendu servi
IDENTIQUE segment par segment (en vol 12/12 ; défaut 11/12 — l'heure de la
sonde ; seul autre écart de la page : « Cause connue » de EnTete, non touchée).
Interface : 577 fonctions, 20 au-dessus de 30, max 54. Aucun incident de séance
côté code.

""".split("\n")

i = ligne_unique(lignes, "Prochaines cibles (classement final du 03/12, après le lot P4 et ses quatre")
j = ligne_unique(lignes, "CC²) — le chantier CRAP atteint son objectif posé à l'ouverture.")
assert j > i and j - i <= 20, (i, j)
lignes[i:j + 1] = """Prochaines cibles (classement final du 03/12, après le lot P4 et ses quatre
chantiers de séance — `hausses-p4-classement.txt`, delta contre
`hotspots.json` du 25/11 ; mis à jour après P4-k) : plus aucune fonction de
production au-dessus de CC 100 ; les hooks du chat sont tous sous la barre des
30 (useHermesChat 16 · useChatSocketEvents 10 · useTurnActions 9 ·
useConversations 16), la page d'accueil aussi (26), les six écrans du lot P4
(WebchatSection 75 → 21 · ProviderCard 69 → 4 · ModelPicker 57 → 22 · ModePicker
56 → 18 · AddProviderPanel 37 → 7), le corps du panneau d'artefact (ArtifactBody
78 → 8), l'en-tête du chat (ChatHeader 37 → 8), la feuille « blocs » de la
carte Hermes (AgentMotorBlocs 57 → 1) et l'orchestrateur de la page Système
(SystemSection 55 → 2). Interface (`p4k-crap-interface.txt`) : 577 fonctions,
20 au-dessus de 30 (21 après P4-j), max 54 ; PLUS AUCUNE HAUSSE depuis l'audit
dans l'interface. Par ordre décroissant : ExtensionRow 54 · StorageSection 54 ·
useChatStream 54 · AgentMotorCard 52 · MessageList 47 · Composer 45 · Sidebar
44 · VersionPopover 43 · AgentMotorEnTete 43. Côté service, hors des registres à
1 depuis P1, 24 fonctions dépassent 30 (testProviderKey 73 ·
buildMessageVersionsMethods 73 · createLlmPool 69 · parseModelOptions 68 ;
hausses restantes : buildArtifacts 36 → 49, parseModelOptions 66 → 68). La
couverture n'est pas mesurée (CRAP = CC²) — le chantier CRAP atteint son
objectif posé à l'ouverture.""".split("\n")

i = ligne_unique(lignes, "  `p4j_agent_motor_blocs_feuilles.py` + `preuve_p4j_verbatim.py` + `p4j_dom_compare.py`")
assert lignes[i + 4] == "  par segment de la carte servie avant/après).", lignes[i + 4]
assert lignes[i + 5].startswith("- QA DOM de la carte moteur"), lignes[i + 5]
lignes[i + 5:i + 5] = ["  `p4k_system_section_feuilles.py` + `preuve_p4k_verbatim.py` + `p4k_dom_compare.py`",
                       "  (P4-k 03/12 — SystemSection : 3 plages coupées par ancres → 3 hooks + 9 feuilles",
                       "  de fonction, corps de callbacks verbatim, deps déstructurés sous le même nom,",
                       "  wrappers d'une ligne à deps inchangés, preuve par rejeu sur git show ; comparaison",
                       "  DOM segment par segment de la page Système et de sa carte application, 3 états)."]

ecrire_crlf(p_rd, "\n".join(lignes))
print("README.md : 5 insertions")

# ── FORK.md §9 : entrée (147) ──
p_fk = RACINE / "FORK.md"
fk = lire_crlf(p_fk)
lignes = fk.split("\n")
i146 = ligne_unique(lignes, "| 2026-12-03 (146) |")
assert not any(l.startswith("| 2026-12-03 (147) |") for l in lignes)
entree = ("| 2026-12-03 (147) | **P4-k — SystemSection en 3 hooks + 9 feuilles (55 → 2)** (deuxième cible du classement final §27 : l'orchestrateur de la page Paramètres > Système, settings/system-section.tsx — "
          "disponibilité d'une mise à jour, journal MAJ, fil live, garde-fou). **Chirurgie** en une passe scriptée (docs/crap-2026-11/scripts/p4k_system_section_feuilles.py) : trois plages de l'orchestrateur coupées "
          "par ancres (59 / 16 / 183 lignes, comptées) deviennent trois hooks — useVerificationMaj (disponibilité + LA sonde), useJournalMaj (journal, fil, garde-fou), useSynchroUpdateDispo (synchro du prop "
          "pendant le rendu) — et, dans chaque plage, les corps des callbacks partent en neuf feuilles de fonction (sondeMajCheck 10, demanderMaj 7, reprendreJournal 7, appliquerJournal 6, lireJournalMaj 4, "
          "jalonDuFil 4, libelleVerification 4, brancherRelaisJournal 3, sondeSilence 3) : deps déstructurés sous le même nom (type Setter<T>), useCallback / useMemo / useEffect d'origine en wrappers d'une "
          "ligne, tableaux de deps INCHANGÉS ; dérivations à CC 1 restées verbatim ; SystemSection garde signature, props et JSX (trois hooks déstructurés + le rendu). **Corps CALCULÉS** (HEAD découpé, aucun "
          "renommage). **Preuve** : preuve_p4k_verbatim.py, rejeu sur 8303d87 (git show) — OCTET PAR OCTET, OK (674 → 854 lignes). **Vérifié** : tsc ×3 0 erreur ; eslint 0 erreur + 1 avertissement avant comme "
          "après, identiques et antérieurs (majAJour, const morte à HEAD) ; Vitest 144/144 ; suite autonome 22/38 — 15 noms identiques à la référence (2 EBUSY pile vivante) ; crapper SystemSection 2, feuille "
          "max 10, aucune fonction grossie ; interface 577 fonctions, 20 au-dessus de 30 (≥ 30), max 54 (ExtensionRow, StorageSection, useChatStream). **Pile** relevée par l'entrée réelle Hermes-Web.exe : arrêt "
          "propre + 1 superviseur tué par taskkill /T (RESTANTS=0, 5 ports fermés), marqueur eaaee2b ≠ HEAD → reconstruction NATURELLE 24 s, 14/14 chunks 200, chunk principal changé, BUILD_ID postérieur au "
          "source, empreinte du wrapper → sondeMajCheck et de SystemSection déstructurant useVerificationMaj lisible dans le chunk ; dépendances réinstallées (marqueur déclaré menteur) SANS casse dotenv, "
          "imports prouvés, agent branché ; ligne « [HERMES_OFFLINE] » du lanceur = fausse alerte connue de la course d'amorçage. **Rendu servi** 1440x900 clics réels, références capturées sur le build 146 : "
          "carte application IDENTIQUE segment par segment en vol (12/12), 11/12 en défaut et après clic « Vérifier maintenant » (seul écart : l'heure de la sonde 13:57 → 14:08, +0 car.) ; page entière : un "
          "autre écart (+207 car.) = le bloc « Cause connue » de AgentMotorEnTete (non touchée), dont la cause est une ligne de cadre du journal lue au boot de l'agent — antérieur, disparaît à la re-sonde. "
          "Chemins NON exercés (verbatim + rejeu) : « Mettre à jour », fil live d'une mise à jour, état « erreur ». Prochaine cible : ExtensionRow 54 / StorageSection 54 / useChatStream 54. Ce commit touche "
          "une source d'interface : le prochain démarrage du lanceur reconstruit. |")
lignes.insert(i146 + 1, entree)
ecrire_crlf(p_fk, "\n".join(lignes))
print("FORK.md : entrée (147) insérée après (146)")
