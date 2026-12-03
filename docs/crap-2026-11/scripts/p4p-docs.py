"""Docs P4-p (03/12) — p4p-verifs.txt, couverture-reelle.txt §34, README, FORK.md (153)."""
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


# ── p4p-verifs.txt ──
p_v = DOCS / "p4p-verifs.txt"
if not p_v.exists():
    ecrire_crlf(p_v, r"""== P4-p 2026-12-03 — vérifications (tsc, eslint, Vitest, suite, pile, fil servi, tour réel) ==

Sixième cible du classement final (après P4-o) : MessageList 47
(src/components/chat/message-list.tsx, 713 lignes, LF) — le composant du fil de
conversation : suivi du bas (3 refs, état showJump, 3 effets, handleScroll,
jumpToBottom), store de streams, réglages du déroulé, déroulé vivant, dernier id
assistant, état du fil (vide / hors ligne), et le JSX : bandeau hors ligne, fil
déroulant, accueil (Bonjour + suggestions), squelette, lignes (bulles / paires de
comparaison), bulle de stream + encart du déroulé, notice de silence, carte
d'erreur, bouton retour en bas. Découpage en 13 feuilles, corps VERBATIM découpés
du HEAD acbe5f7 ; l'orchestrateur garde store de streams, streaming et la trame
JSX (CC 5).

Décisions de coupe :
  - les refs du suivi du bas (scroll, pinned, frame) restent créés DANS le hook
    useSuiviBas — un hook externe les recevant par deps ferait crier
    react-hooks/exhaustive-deps (leçon P4-o) ; les trois tableaux de deps sont
    verbatim ;
  - les blocs `{cond ? ( … ) : null}` deviennent des composants en FRAGMENT qui
    RÉÉMETTENT leur ouvrant : aucun nœud DOM ajouté, mêmes conditions ;
  - types des deps par Pick<MessageListProps, …> ; les valeurs calculées
    (effectiveStreams, lastAssistantId, showFlow…) typées explicitement.

Incidents de séance (aucun fichier à moitié coupé, aucune réécriture) : trois
aborts au dry-run avant écriture — compte de lignes décalé de un (l'ancre de fin
`  );` COMMENCE à la ligne 589), deux marques collées donnant une marque vide,
fusion des deux tranches du suivi sous une seule marque. tsc 0 à la première
écriture.

tsc ×3 (front, mini-service, scripts) : 0 erreur (exit 0 ×3)

-- eslint src/components/chat/message-list.tsx --
AVANT (HEAD acbe5f7, worktree détaché) : 0 erreur, 5 avertissements
APRÈS (fichier livré)                   : 0 erreur, 5 avertissements
IDENTIQUES et antérieurs : import GitBranch inutilisé, prop engineProviders
inutilisée, deps `flowRev` jugées inutiles sur les deux useMemo (l. 240/244 →
268/272 : tableaux verbatim), argument `i` inutilisé de la map. Aucune entrée
nouvelle (les refs créés dans useSuiviBas y restent reconnus stables).

-- Vitest (mini-services/hermes-chat/test) --
Test Files 7 passed (7) — Tests 144 passed (144)

-- Suite autonome (bun scripts/run-tests.ts, pile ARRÊTÉE pour les deux runs) --
AVANT (référence : worktree détaché de HEAD acbe5f7) : 26/38, 1 ignoré, 11 échecs
APRÈS (arbre livré)                                  : 25/38, 1 ignoré, 12 échecs
11 NOMS D'ÉCHECS IDENTIQUES ; 1 écart environnemental, identique à P4-m/n/o :
agent-resolution (EXDEV, renommage F:\hermes_web\hermes-agent vers la temp de C: —
le worktree n'a pas de hermes-agent/). Portable intact : 10 966 fichiers.

-- crapper (--no-coverage ; p4p-message-list-{avant,apres}.txt ; p4p-cliquet.txt OK) --
   MessageList                47 → 5
   useSuiviBas 12 · EnVol 10 · LignesFil 9 · CarteErreurTour 5 · etatDuFil 4
   dernierIdAssistant 3 · etatDeroule 3 · BoutonRetourBas 2 · NoticeSilence 2
   SkeletonChargement 2 · AccueilVide 1 · BandeauHorsLigne 1 · useReglagesDeroule 1
   (4 fonctions avant, 17 après) — GROSSIES 0, BAISSES 1, NOUVELLES 13 (crap-delta.py).
Interface entière (p4p-crap-interface.txt ; « au-dessus de 30 » = ≥ 30) :
624 fonctions, 15 au-dessus de 30 (16 après P4-o), max 45 (Composer).

-- Preuve --
preuve_p4p_verbatim.py : rejeu de la transformation sur acbe5f7 (git show), fichier
livré comparé OCTET PAR OCTET — PREUVE OK (713 → 942 lignes, LF intact : 0 CRLF,
le fichier est en LF contrairement à agent-motor-card.tsx).

-- Pile (entrée réelle : Hermes-Web.exe) --
AVANT : pile levée à 21:12:35 (build P4-o 5-Aj_HU2RXB_Rjj3A2ro- = HEAD acbe5f7
pour src/) ; capture du fil AVANT à 21:43:06 sur ce build. Arrêt propre 21:43:44,
3 superviseurs tués (RESTANTS=0, 5 ports fermés). Suite autonome deux fois.
Marqueur .next/build-rev FALSIFIÉ (HEAD = marqueur après l'édition). Lancement
21:44:32 :
  21:44:46-45:16   build de production (30 s) — BUILD_ID iAO3da5DupbLyrdgIb3dE
                   (21:45:13), POSTÉRIEUR au source (21:38:57)
  21:45:17         phase 0 OK — Python portable présent, aucune réinstallation
  21:45:23         OK mini-service · 21:45:33 OK interface · 21:45:36 OK passerelle
  21:45:40         Surveillance active
build-rev = acbe5f7 ; pas de drapeau build-echoue.flag ; page 40 038 octets.
Empreinte du build SERVI : le fil vit dans le chunk principal (même que la carte
moteur) — 1tmbeeq2x993x.js (641 635 octets, sha256 3c62dd5e…) AVANT,
15s1c5fh7qnhl.js (644 014 octets, sha256 c5854137…) APRÈS ; clés des objets deps
lisibles dans le minifié : `liveFlowPending:` 0 → 4, `jumpToBottom:` 0 → 4,
`lastAssistantId:` 0 → 2 ; le chunk servi sur :81 a le MÊME sha256.

-- Rendu servi (navigateur 1440x900, gestes RÉELS ; même script rejoué AVANT et
   APRÈS : capture_p4p_fil.py, 3 états) --
1. Accueil vide (Bonjour + suggestions) : 4 544 car. AVANT et APRÈS —
   IDENTIQUE OCTET PAR OCTET.
2. Conversation existante « cree un petit jeu » (lecture seule, 2 bulles) :
   21 833 → 21 831 car. ; 2 écarts bruts = identifiants Radix auto-générés
   (radix-_r_16_ / _r_17_ → _r_r_ / _r_s_) ; neutralisés : 311/311 segments
   IDENTIQUES.
3. Tour réel « Reponds uniquement par le mot pong, sans point, rien d autre. »
   depuis une conversation neuve (+ → modale → Créer), frappe + Entrée réelles,
   relevés du fil à +0,3 / 1 / 2,5 / 5 s puis à la fin (stabilité 2,5 s) :
   AVANT 10,5 s, APRÈS 14,7 s (latence du modèle : donnée). Contrôle d'arrêt
   présent à +0,3 s et +1 s les deux fois ; 2 bulles dès +0,3 s ; réponse « pong »
   (bloc Raisonnement, « ≈ 2 jetons ») les deux fois ; 0 erreur console.
   Bulle utilisateur IDENTIQUE même brute (51/51 segments, 4 880 car.). Bulle
   assistant : 1 identifiant Radix, neutralisée identique. Squelette FIN IDENTIQUE
   MÊME BRUT (176/176 segments, 14 136 car.). En vol : AVANT 2 squelettes distincts
   (trois points 6 018 car. / raisonnement 14 136), APRÈS 1 (trois points : la
   réponse est arrivée après le relevé de 5 s) — le squelette « raisonnement »
   d'AVANT en vol est IDENTIQUE au squelette FIN, lui-même identique AVANT/APRÈS ;
   le squelette « trois points » est commun. Règle du comparateur : chaque
   squelette vu d'un côté est vu de l'autre, ou identique au squelette FIN de
   l'autre (p4p_fil_compare.py, p4p-preuve-fil.txt : VERDICT STRUCTURE IDENTIQUE).
   Conversation de sonde supprimée après chaque tour par le menu ⋯ (ciblée par
   titre) : lignes de la barre latérale 10 → 11 → 10 les deux fois.
Premier run de la capture AVANT (21:3x) : trois défauts de SCRIPT (la 1re rangée
« Options pour » est le DOSSIER du projet ; détection de fin fondée sur le texte
du bouton d'arrêt, qui porte un aria-label ; suppression lancée avant la mise à
jour du titre de la rangée) — conversation de sonde supprimée à la main
(11 → 10), script corrigé, capture AVANT refaite proprement (21:43).
Chemins exercés pour de vrai : AccueilVide (rendu + envoi d'un message),
LignesFil (bulles utilisateur et assistant, isLastAssistant), EnVol (bulle de
stream : trois points puis raisonnement), useSuiviBas (suivi du bas pendant le
tour), useReglagesDeroule / etatDeroule / etatDuFil / dernierIdAssistant (rendu).
Chemins NON exercés à l'écran (corps verbatim + preuve par rejeu) : BandeauHorsLigne
(gateway branchée), SkeletonChargement (historique déjà chargé), NoticeSilence,
CarteErreurTour (aucune erreur), paire de comparaison (mode chat), encart du
déroulé vivant seul, BoutonRetourBas (fil court, jamais défilé), réglages
showFlow / showModels hors valeurs par défaut.

Pièges de séance (à retenir) :
  - sidebar : la 1re rangée « Options pour … » est le dossier du PROJET — cibler
    une conversation par le TITRE de son menu, jamais « la première rangée » ;
  - le bouton d'arrêt d'un tour porte un aria-label (le textContent ne suffit pas) ;
  - le titre de la rangée d'une conversation neuve suit la FIN du tour : attendre
    avant de cibler sa suppression ;
  - un sélecteur JS avec guillemets imbriqués passe par des échappements doubles
    (\" et \\) dans la chaîne Python qui le construit.

Observations hors périmètre (à part) :
  1. 4 conversations vides « Nouvelle conversation » dans la sidebar (antérieures).
  2. eslint : import GitBranch et prop engineProviders inutilisés — antérieurs.
""")
    print("p4p-verifs.txt : écrit")
else:
    print("p4p-verifs.txt : déjà écrit — sauté")

# ── couverture-reelle.txt : §34 ──
p_cov = DOCS / "couverture-reelle.txt"
cov = lire_crlf(p_cov)
if cov.count("## 34 ") == 0:
    cov = cov.rstrip("\n") + "\n" + r"""## 34 — Séance du 2026-12-03 : P4-p — MessageList en 13 feuilles (47 → 5)

Demande (septième cible du classement final §27) : MessageList 47
(src/components/chat/message-list.tsx, 713 lignes, LF) — le composant du fil de
conversation : suivi du bas, store de streams, réglages du déroulé, déroulé vivant,
dernier id assistant, état du fil, et le JSX (bandeau, fil, accueil, squelette,
lignes, bulle de stream, notice, carte d'erreur, bouton bas).

### A. Chirurgie (une passe scriptée, corps CALCULÉS — HEAD découpé, aucun
### renommage, zéro transcription)

`scripts/p4p_message_list_feuilles.py` : le corps du composant (l. 221-588) pris
en UN bloc (fin de signature → l. 589 `  );`), puis TRANCHÉ PAR LIGNES (bordures
assertées : 3 / 12 / 5 / 47 / 5 / 10 / 14 / 30 / 12 / 43 / 40 / 14 / 83 / 11).
Treize feuilles : useSuiviBas 12, EnVol 10, LignesFil 9, CarteErreurTour 5,
etatDuFil 4, dernierIdAssistant 3, etatDeroule 3, BoutonRetourBas 2,
NoticeSilence 2, SkeletonChargement 2, AccueilVide 1, BandeauHorsLigne 1,
useReglagesDeroule 1. Les refs du suivi du bas restent créés DANS leur hook
(useSuiviBas : un hook externe les recevant par deps ferait crier
exhaustive-deps — leçon P4-o) ; tableaux de deps verbatim ; blocs `{cond ? (` en
composants FRAGMENTS qui réémettent leur ouvrant (aucun nœud DOM ajouté) ; types
des deps par `Pick<MessageListProps, …>`. Trois aborts au dry-run (compte de
lignes, marque vide, fusion des tranches) ; tsc 0 à la première écriture.

`scripts/preuve_p4p_verbatim.py` : rejeu sur acbe5f7 (git show) — fichier livré
comparé OCTET PAR OCTET, OK (713 → 942 lignes, LF intact).

### B. Résultat crapper (--no-coverage ; AVANT = HEAD acbe5f7, arbre propre —
### APRÈS = fichier réel — `p4p-message-list-{avant,apres}.txt`)

   MessageList                47 → 5
   useSuiviBas 12 · EnVol 10 · LignesFil 9 · CarteErreurTour 5 · etatDuFil 4
   dernierIdAssistant 3 · etatDeroule 3 · BoutonRetourBas 2 · NoticeSilence 2
   SkeletonChargement 2 · AccueilVide 1 · BandeauHorsLigne 1 · useReglagesDeroule 1
   (4 fonctions avant, 17 après) — GROSSIES 0, BAISSES 1, NOUVELLES 13
(`p4p-cliquet.txt`, crap-delta.py du skill crapper). Interface entière
(`p4p-crap-interface.txt`, ≥ 30 = convention des comptes rendus) : 624 fonctions,
15 au-dessus de 30 (16 après P4-o), max 45 (Composer).

### C. Vérification (`p4p-verifs.txt`, `p4p-preuve-fil.txt`)

- tsc ×3 : 0 erreur. eslint : 5 avertissements IDENTIQUES et antérieurs, aucune
  entrée nouvelle. Vitest : 144/144. Suite autonome (pile arrêtée) : worktree
  détaché de HEAD 26/38 (11 échecs) → livré 25/38 (12) — 11 noms identiques +
  agent-resolution EXDEV environnemental.
- Rendu servi (1440x900, gestes réels, même script AVANT / APRÈS) : accueil
  IDENTIQUE OCTET PAR OCTET ; conversation existante identique après neutralisation
  de 2 identifiants Radix (311/311) ; tour réel « pong » depuis une conversation
  neuve : contrôle d'arrêt à +0,3 s, 2 bulles, même réponse, 0 erreur console ;
  bulle utilisateur identique même brute ; bulle assistant et squelette FIN
  identiques (FIN même brut, 176/176) ; en vol, squelette « trois points » commun
  et squelette « raisonnement » d'AVANT = squelette FIN (la réponse APRÈS est
  arrivée après le relevé de 5 s : latence, donnée). Conversations de sonde
  supprimées après chaque tour (lignes 10 → 11 → 10).
- Build servi prouvé : chunk principal 1tmbeeq2x993x → 15s1c5fh7qnhl (sha256
  changé, même sha256 servi sur :81), clés des deps lisibles dans le minifié
  (`liveFlowPending:` 0 → 4, `jumpToBottom:` 0 → 4), BUILD_ID postérieur au source.
- Non exercés (verbatim + rejeu) : bandeau hors ligne, squelette de chargement,
  notice de silence, carte d'erreur, paire de comparaison, encart du déroulé seul,
  bouton retour bas, réglages showFlow / showModels.
"""
    ecrire_crlf(p_cov, cov)
    print("couverture-reelle.txt : §34 ajoutée")
else:
    print("couverture-reelle.txt : §34 déjà présente — sautée")

# ── README.md ──
p_rd = DOCS / "README.md"
rd = lire_crlf(p_rd)
lignes = rd.split("\n")

i = ligne_unique(lignes, "| `p4o-agent-motor-card-avant.txt`")
lignes.insert(i + 1, "| `p4p-message-list-avant.txt` / `-apres.txt` / `p4p-crap-interface.txt` / `p4p-cliquet.txt` / `p4p-preuve-verbatim.txt` / `p4p-preuve-fil.txt` / `p4p-fil-{avant,apres}.json` / `p4p-suite-{avant,apres}.txt` / `p4p-suite-compare.txt` / `p4p-verifs.txt` | P4-p (03/12) — classement crapper du fichier AVANT (HEAD acbe5f7) et APRÈS (MessageList 47 → 5, feuille max 12) et de l'interface entière (624 fonctions, 15 au-dessus de 30, max 45) ; preuve par rejeu sur git show (octet par octet) ; preuve du FIL SERVI par 3 états à gestes réels (accueil identique octet par octet, conversation existante identique après neutralisation de 2 identifiants Radix, tour réel « pong » : bulle utilisateur et squelette FIN identiques même bruts, 0 erreur console) ; build servi prouvé par l'empreinte des clés de deps dans le chunk ; tsc ×3, eslint identique à l'avant, Vitest 144/144, suite (11 noms identiques + agent-resolution EXDEV). |")

i = ligne_unique(lignes, "| AgentMotorCard (settings/agent-motor-card.tsx) | 52 | 4 |")
lignes.insert(i + 1, "| MessageList (chat/message-list.tsx) | 47 | 5 | 13 feuilles VERBATIM (useSuiviBas 12 · EnVol 10 · LignesFil 9 · CarteErreurTour 5 · etatDuFil 4 · dernierIdAssistant 3 · etatDeroule 3 · BoutonRetourBas 2 · NoticeSilence 2 · SkeletonChargement 2 · AccueilVide 1 · BandeauHorsLigne 1 · useReglagesDeroule 1 — 5 feuilles de fonction pour la logique d'avant le return, refs du suivi du bas créés dans leur hook ; 8 composants en fragment pour les blocs `{cond ? (` qui réémettent leur ouvrant ; deps par Pick<MessageListProps>, …>), store de streams et trame JSX verbatim, preuve par rejeu sur git show — P4-p, 03/12 |")

i = ligne_unique(lignes, "P4-o (2026-12-03, §33 de couverture-reelle.txt) : **AgentMotorCard")
lignes[i:i] = r"""P4-p (2026-12-03, §34 de couverture-reelle.txt) : **MessageList
47 → 5** (chat/message-list.tsx) — le composant du fil de conversation : suivi du
bas, store de streams, réglages du déroulé, déroulé vivant, état du fil, et le JSX
(bandeau, fil, accueil, squelette, lignes, bulle de stream, notice, carte d'erreur,
bouton bas) ; septième cible du classement final §27. Le corps du composant pris
en UN bloc puis tranché par lignes (bordures assertées 3 / 12 / 5 / 47 / 5 / 10 /
14 / 30 / 12 / 43 / 40 / 14 / 83 / 11) part en treize feuilles (useSuiviBas 12 ·
EnVol 10 · LignesFil 9 · CarteErreurTour 5 · etatDuFil 4 · dernierIdAssistant 3 ·
etatDeroule 3 · BoutonRetourBas 2 · NoticeSilence 2 · SkeletonChargement 2 ·
AccueilVide 1 · BandeauHorsLigne 1 · useReglagesDeroule 1) : les refs du suivi du
bas restent créés DANS leur hook (un hook externe les recevant ferait crier
exhaustive-deps — leçon P4-o), tableaux de deps verbatim, blocs `{cond ? (` en
composants FRAGMENTS qui réémettent leur ouvrant (aucun nœud DOM ajouté), deps par
`Pick<MessageListProps, …>`. Corps CALCULÉS, preuve par REJEU sur git show, octet
par octet (`preuve_p4p_verbatim.py`). **Preuve d'écran par le rendu SERVI**
(1440x900, gestes réels, même script AVANT / APRÈS) : accueil IDENTIQUE OCTET PAR
OCTET ; conversation existante identique après neutralisation de 2 identifiants
Radix (311/311) ; tour réel « pong » depuis une conversation neuve : contrôle
d'arrêt à +0,3 s, 2 bulles, même réponse, 0 erreur console ; bulle utilisateur
identique même brute, bulle assistant et squelette FIN identiques (FIN même brut,
176/176) ; en vol, squelette « trois points » commun et squelette « raisonnement »
d'AVANT = squelette FIN (latence du modèle : donnée) (`p4p_fil_compare.py`).
Build servi prouvé par l'empreinte des clés de deps dans le chunk minifié
(`liveFlowPending:` 0 → 4) et BUILD_ID postérieur au source ; conversations de
sonde supprimées après chaque tour (10 → 11 → 10 lignes). tsc ×3, Vitest 144/144,
suite 25/38 (11 noms identiques + agent-resolution EXDEV), eslint 5 avertissements
identiques et antérieurs. Interface : 624 fonctions, 15 au-dessus de 30, max 45.

""".split("\n")

i = ligne_unique(lignes, "Prochaines cibles (classement final du 03/12, après le lot P4 et ses huit")
fin_para = "posé à l'ouverture."
j_trouves = [k for k, l in enumerate(lignes) if l.endswith(fin_para)]
assert len(j_trouves) == 1, j_trouves
j = j_trouves[0]
assert j > i and j - i <= 25, (i, j)
lignes[i:j + 1] = r"""Prochaines cibles (classement final du 03/12, après le lot P4 et ses neuf
chantiers de séance — `hausses-p4-classement.txt`, delta contre
`hotspots.json` du 25/11 ; mis à jour après P4-p) : plus aucune fonction de
production au-dessus de CC 100 ; les hooks du chat sont tous sous la barre des
30 (useHermesChat 16 · useChatSocketEvents 10 · useTurnActions 9 ·
useConversations 16), le hook du flux de réponse aussi (useChatStream 54 → 5),
le fil de conversation aussi (MessageList 47 → 5), la page d'accueil aussi (26),
les six écrans du lot P4 (WebchatSection 75 → 21 · ProviderCard 69 → 4 ·
ModelPicker 57 → 22 · ModePicker 56 → 18 · AddProviderPanel 37 → 7), le corps
du panneau d'artefact (ArtifactBody 78 → 8), l'en-tête du chat (ChatHeader
37 → 8), la feuille « blocs » de la carte Hermes (AgentMotorBlocs 57 → 1) et son
orchestrateur (AgentMotorCard 52 → 4), l'orchestrateur de la page Système
(SystemSection 55 → 2), la carte d'extension (ExtensionRow 54 → 4) et
l'orchestrateur de la page Stockage (StorageSection 54 → 11).
Interface (`p4p-crap-interface.txt`) : 624 fonctions, 15 au-dessus de 30 (16
après P4-o), max 45 ; PLUS AUCUNE HAUSSE depuis l'audit dans l'interface. Par
ordre décroissant : Composer 45 · Sidebar 44 · VersionPopover 43 ·
AgentMotorEnTete 43 · ModesSection 40 · SingleTabGuard 40. Côté service, hors
des registres à 1 depuis P1, 24 fonctions dépassent 30 (testProviderKey 73 ·
buildMessageVersionsMethods 73 · createLlmPool 69 · parseModelOptions 68 ;
hausses restantes : buildArtifacts 36 → 49, parseModelOptions 66 → 68). La
couverture n'est pas mesurée (CRAP = CC²) — le chantier CRAP atteint son objectif
posé à l'ouverture.""".split("\n")

i = ligne_unique(lignes, "  `p4o_agent_motor_card_feuilles.py`")
assert lignes[i + 4].endswith("après la re-sonde)."), lignes[i + 4]
lignes[i + 5:i + 5] = ["  `p4p_message_list_feuilles.py` + `preuve_p4p_verbatim.py` + `p4p_fil_compare.py`",
                       "  (P4-p 03/12 — MessageList : corps du composant pris en un bloc, tranché par lignes →",
                       "  13 feuilles, 5 de fonction (refs du suivi créés dans leur hook) et 8 composants en",
                       "  fragment ; preuve par rejeu sur git show ; preuve du fil servi par 3 états à gestes",
                       "  réels dont un tour « pong », identiques après neutralisation des identifiants auto-générés)."]

ecrire_crlf(p_rd, "\n".join(lignes))
print("README.md : 4 insertions/remplacements")

# ── FORK.md §9 : entrée (153) ──
p_fk = RACINE / "FORK.md"
fk = lire_crlf(p_fk)
lignes = fk.split("\n")
i152 = ligne_unique(lignes, "| 2026-12-03 (152) |")
assert not any(l.startswith("| 2026-12-03 (153) |") for l in lignes)
entree = ("| 2026-12-03 (153) | **P4-p — MessageList en 13 feuilles (47 → 5)** (septième cible du classement final §27 : le composant du fil de conversation, chat/message-list.tsx — suivi du bas, store de streams, réglages du déroulé, déroulé vivant, état du fil, et le JSX : bandeau, fil, accueil, squelette, lignes, bulle de stream, notice, carte d'erreur, bouton bas). "
          "**Chirurgie** en une passe scriptée (docs/crap-2026-11/scripts/p4p_message_list_feuilles.py) : le corps du composant (l. 221-588) pris en UN bloc puis TRANCHÉ PAR LIGNES (bordures assertées 3 / 12 / 5 / 47 / 5 / 10 / 14 / 30 / 12 / 43 / 40 / 14 / 83 / 11) devient treize feuilles — useSuiviBas 12, EnVol 10, LignesFil 9, CarteErreurTour 5, etatDuFil 4, dernierIdAssistant 3, etatDeroule 3, BoutonRetourBas 2, NoticeSilence 2, SkeletonChargement 2, AccueilVide 1, BandeauHorsLigne 1, useReglagesDeroule 1 — les refs du suivi du bas RESTENT créés dans leur hook (un hook externe les recevant par deps ferait crier exhaustive-deps : leçon P4-o), tableaux de deps INCHANGÉS, blocs `{cond ? (` en composants FRAGMENTS qui réémettent leur ouvrant (aucun nœud DOM ajouté), types des deps par Pick<MessageListProps, …> ; store de streams, streaming et trame JSX verbatim ; l'orchestrateur garde CC 5. Trois aborts au dry-run (compte de lignes, marque vide, fusion des tranches), tsc 0 à la première écriture. "
          "**Corps CALCULÉS** (HEAD découpé, aucun renommage). **Preuve** : preuve_p4p_verbatim.py, rejeu sur acbe5f7 (git show) — OCTET PAR OCTET, OK (713 → 942 lignes, LF intact). **Vérifié** : tsc ×3 0 erreur ; eslint 5 avertissements IDENTIQUES et antérieurs (GitBranch, engineProviders, deps flowRev ×2, argument i), aucune entrée nouvelle ; Vitest 144/144 ; suite autonome 25/38 pile arrêtée — 11 noms identiques à la référence (worktree détaché de HEAD 26/38) + agent-resolution EXDEV environnemental ; crapper MessageList 5, feuille max 12, aucune fonction grossie ; interface 624 fonctions, 15 au-dessus de 30 (≥ 30), max 45 (Composer). "
          "**Preuve d'écran par le rendu SERVI** (1440x900, gestes réels, même script AVANT / APRÈS) : accueil IDENTIQUE OCTET PAR OCTET (4 544 car.) ; conversation existante « cree un petit jeu » identique après neutralisation de 2 identifiants Radix (311/311) ; TOUR RÉEL « pong » depuis une conversation neuve (+ → modale → Créer, frappe + Entrée) : contrôle d'arrêt à +0,3 s, 2 bulles, même réponse « pong », 0 erreur console ; bulle utilisateur IDENTIQUE même brute (51/51) ; bulle assistant et squelette FIN identiques (FIN même brut, 176/176, 14 136 car.) ; en vol, squelette « trois points » commun, squelette « raisonnement » d'AVANT = squelette FIN (la réponse APRÈS est arrivée après le relevé de 5 s : latence, donnée) — p4p_fil_compare.py, VERDICT STRUCTURE IDENTIQUE ; conversations de sonde supprimées après chaque tour (lignes 10 → 11 → 10). **Pile** : marqueur FALSIFIÉ (HEAD = marqueur après l'édition) → build 30 s, BUILD_ID iAO3da5DupbLyrdgIb3dE postérieur au source, pile levée 21:45:40 ; chunk principal 1tmbeeq2x993x → 15s1c5fh7qnhl (sha256 changé, même sha256 servi sur :81), clés des deps lisibles dans le minifié (`liveFlowPending:` 0 → 4, `jumpToBottom:` 0 → 4, `lastAssistantId:` 0 → 2). "
          "Premier run de capture AVANT : trois défauts de SCRIPT (1re rangée = dossier du projet, bouton d'arrêt par aria-label, titre de rangée mis à jour en fin de tour) — sonde supprimée à la main, script corrigé, capture refaite. Chemins NON exercés (verbatim + rejeu) : bandeau hors ligne, squelette de chargement, notice de silence, carte d'erreur, paire de comparaison, encart du déroulé seul, bouton retour bas, réglages showFlow / showModels. "
          "Détail : docs/crap-2026-11/p4p-verifs.txt. Prochaine cible : Composer 45 / Sidebar 44. "
          "Ce commit touche une source d'interface : le prochain démarrage du lanceur reconstruit. |")
lignes.insert(i152 + 1, entree)
ecrire_crlf(p_fk, "\n".join(lignes))
print("FORK.md : entrée (153) insérée après (152)")
