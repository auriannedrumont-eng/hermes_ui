"""Docs P4-r (03/12) — p4r-verifs.txt, couverture-reelle.txt §36, README, FORK.md (155)."""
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


# ── p4r-verifs.txt ──
p_v = DOCS / "p4r-verifs.txt"
if not p_v.exists():
    ecrire_crlf(p_v, r"""== P4-r 2026-12-03 — vérifications (tsc, eslint, Vitest, suite, pile, sidebar servie) ==

Neuvième cible du classement final (après P4-q) : Sidebar 44
(src/components/chat/sidebar.tsx, 692 lignes, LF) — l'orchestrateur de la colonne
unique : recherche (effet débouncé), tri des conversations (réglage + effet settings),
props partagées des lignes, repli des dossiers, renommage et sous-dossier (champs),
ouverture d'un dossier trouvé, liaison disque, fin de glisser-déposer et le JSX
(feuilles antérieures EnTeteSidebar / LigneDossier / SidebarDemarrage /
GardesSuppression / VueRecherche / VueArchives / VueSansDossier). Découpage en
10 feuilles, corps VERBATIM découpés du HEAD 68bab3b ; l'orchestrateur garde la
requête, le champ de recherche, les cibles de suppression, le renommage de
conversation, la modale de liaison, les sensors, actifs/archives,
racines/sousDossiersDe, baseVide, actionsDossier (une ligne frappée) et le JSX (CC 5).

Décisions de coupe :
  - les états vivent dans le hook qui les lit (messageHits/searching dans
    useRecherche, renamingProjectId/projectRenameValue dans useRenommageDossier,
    creatingSubId/newSubName dans useSousDossier, fermes dans useRepliDossier,
    sortMode dans useTriDossiers) ; aucun setter remonte vers un useCallback à deps
    [] de l'orchestrateur : aucune alerte exhaustive-deps nouvelle (leçon P4-q
    inappliquable ici, vérifiée) ;
  - setFermes est retourné par useRepliDossier : ouvrirDossierTrouve déplie la
    lignée depuis le résultat de recherche (même setter, même nom) ;
  - le corps d'actionsDossier.onSousDossier devient le const nommé
    commencerSousDossier dans useSousDossier (ouvrant et fermant frappés à la main,
    les deux affectations verbatim) ; la propriété reçoit la référence ;
  - gererDragEnd reste UNE feuille (CC 16) : la chaîne if / else if de dépôt est
    gardée telle quelle (règle 6c), les gardes et les deux branches lisent mieux
    ensemble que coupés en deux feuilles à paramètres artificialisés ;
  - commentaires : un commentaire qui resterait orphelin part avec son bloc
    (en-tête du bloc trié, doc de l'état `fermes`, disable/enable eslint de
    l'effet de recherche) ; le JSDoc d'ouvrirDossier reste au site d'appel (le
    wrapper garde son ouvrant / fermant, le commentaire documente le wrapper).
  - aucune ligne d'import touchée (Dispatch, SetStateAction, DragEndEvent,
    ConvItemShared, ConversationMeta déjà importés) ; deps typés par
    Pick<SidebarProps, …>.

Incidents de séance (aucun fichier laissé cassé, tsc 0 à la seule écriture) :
  1. abort au dry-run : préfixe de la l. 468 cité avec 6 espaces (4 en vrai) ;
  2. relecture du dry-run : un `},` orphelin dans actionsDossier (la l. 583 devait
     être avalée avec la propriété onSousDossier) + une faute de frappe dans un
     JSDoc — corrigés AVANT écriture ;
  3. write_file refuse en boucle d'écraser capture_p4r_sidebar.py après une
     lecture paginée → écrit sous un nouveau nom puis `mv -f` (recette du skill) ;
  4. capture : quatre passes avant d'être juste (sélecteur CSS à crochets mal
     échappé en JS ; « chevron » qui était en fait le déclencheur ⋯ de Radix
     (aria-expanded) — le dossier n'a pas de chevron ; Échap sans effet parce que
     Radix rend le focus au déclencheur ; Object.defineProperty rend window →
     « Object reference chain is too long » : envelopper).

tsc ×3 (front, mini-service, scripts) : 0 erreur (exit 0 ×3)

-- eslint src/components/chat/sidebar.tsx --
AVANT (HEAD 68bab3b, worktree détaché ET arbre courant) : 0 erreur, 0 avertissement
APRÈS (fichier livré)                                : 0 erreur, 0 avertissement
IDENTIQUE (la remarque « erreurs react-hooks de sidebar.tsx antérieures » du skill
ne se reproduit plus : le fichier est propre au HEAD).

-- Vitest (mini-services/hermes-chat/test) --
Test Files 7 passed (7) — Tests 144 passed (144)

-- Suite autonome (bun scripts/run-tests.ts, pile ARRÊTÉE pour le run APRÈS) --
AVANT (référence : worktree détaché de HEAD 68bab3b, pile vivante) : 26/38, 1 ignoré, 11 échecs
APRÈS (arbre livré)                                        : 25/38, 1 ignoré, 12 échecs
11 NOMS D'ÉCHECS IDENTIQUES (test-429-reasons, agent-motor-flow, gateway-canonique,
integration-fixes, origin-guards, providers-opencode, providers-wallets,
providers-zai-coding, reattach-stream, service-token, source-guards) ; 1 écart
environnemental, identique à P4-m/n/o/p/q : agent-resolution (EXDEV : rename
F:\hermes_web\hermes-agent → C:\...\Temp, cross-device) — OK dans le worktree
(76 ms), ÉCHEC dans l'arbre principal (40 ms), comme à chaque fois.
(p4r-suite-{avant,apres}.txt, p4r-suite-compare.txt, scripts/p4r_suite_compare.py)

-- crapper (--no-coverage ; p4r-sidebar-{avant,apres}.txt ; p4r-cliquet.txt OK) --
   Sidebar                    44 → 5
   gererDragEnd 16 · useRenommageDossier 6 · useSousDossier 5 · ouvrirDossierTrouve 4 ·
   useRecherche 4 · useTriDossiers 4 · lierDossierDisque 3 · useNonRangees 3 ·
   itemPropsDe 2 · useRepliDossier 2
   (9 fonctions avant, 19 après) — GROSSIES 0, BAISSES 1, NOUVELLES 10 (crap-delta).
gererDragEnd 16 = gardes (6) + chaîne if / else if de dépôt (10) : gardée telle quelle
(règle 6c), un point au-dessus de la limite ~15 — dit.
Interface entière (p4r-crap-interface.txt ; « au-dessus de 30 » = ≥ 30) :
640 fonctions, 13 au-dessus de 30 (14 après P4-q), max 43 (VersionPopover).

-- Preuve --
preuve_p4r_verbatim.py : rejeu de la transformation sur 68bab3b (git show), fichier
livré comparé OCTET PAR OCTET — PREUVE OK (692 → 817 lignes, LF intact) ; les 18
tranches verbatim retrouvées telles quelles dans le fichier livré
(p4r-preuve-verbatim.txt).

-- Pile (entrée réelle : Hermes-Web.exe via Start-Process, appel séparé) --
AVANT : pile levée à 21:58:45 (build P4-q, BUILD_ID FNq9W9TflxnAHMLoXMsRQ 21:58:20,
build-rev afcf470, chunk principal 1srbz1673mwf1.js 644 984 octets sha256 c6978e47…) ;
capture AVANT à 22:25:25. Arrêt propre 22:26:24 → 22:26:38 (stop code 0, 2 superviseurs
tués, RESTANTS=0, 5 ports fermés). Suite autonome APRÈS. build-rev FALSIFIÉ.
Lancement 22:27:32 :
  22:27:34         « construite sur la revision falsifie et le dossier est en 68bab3b
                   -> reconstruction »
  22:27:37-28:03   build de production (26 s) — BUILD_ID IQOmPOavVLvB1XFv3i4py
                   (22:27:59), POSTÉRIEUR au source (22:15:38)
  22:28:09         OK mini-service · 22:28:17 OK interface · 22:28:20 OK passerelle
  22:28:23         Surveillance active
build-rev = 68bab3b ; pas de drapeau build-echoue.flag ; page 40 038 octets.
Empreinte du build SERVI : chunk principal 1srbz1673mwf1 (644 984, sha256 c6978e47…)
AVANT → 2tpy-_rmxhstb (646 321, sha256 33e73a75…) APRÈS ; clés des deps lisibles dans
le minifié : `onReorderProjects` 2 → 4, `commencerSousDossier` 0 → 2 ; le chunk servi
sur :81 a le MÊME sha256 33e73a75….
Ligne du lanceur « le port 9140 est occupé mais la sonde n'a pas prouvé que c'est
NOTRE passerelle » : course connue ((124)) — Get-NetTCPConnection 9140 → CommandLine
« F:\hermes_web\desktop\runtime\python-portable\python.exe … gateway run » = notre
maison ; la page servie ne porte AUCUN bandeau [HERMES_OFFLINE] (pastille verte).

-- Rendu servi (navigateur 1440x900 ; même script rejoué AVANT et APRÈS :
   scripts/capture_p4r_sidebar.py ; comparateur p4r_sidebar_compare.py) —
   13 états, TOUS IDENTIQUES EN BRUT (octet par octet, avant même neutralisation) --
   repos 25 025 car. · recherche « BOUGANNE » 5 122 (section Dossiers : le dossier
   trouvé) · recherche vide « zzqkxjw » 4 465 (« Aucun résultat. ») · retour de
   recherche 25 035 (requête effacée par Échap réel) · renommage ouvert 27 721
   (menu ⋯ réel → Renommer → champ portant le nom actuel) · renommage fermé 25 035
   (Échap réel après clic réel dans le champ) · sous-dossier ouvert 27 727 (⋯ →
   Nouveau sous-dossier → champ « Nom du nouveau dossier ») · fermé 25 035 · dossier
   ouvert depuis les résultats 25 035 (requête effacée, arbre de retour) ·
   après glisser conversation 25 044 · après glisser dossier 25 053 · après
   liaison fermée 25 053 · dialogue de liaison 7 891.
   Glisser-déposer RÉELS (souris CDP : pressed → +4 px → +14 px → cible → released),
   SANS mutation : une conversation « Sans dossier » relâchée sur le libellé de sa
   propre zone (gererDragEnd : conv.projectId null === cible null → onMoveConversation
   NON appelé) et la rangée du dossier relâchée sur elle-même (reorderRacines rend
   null → onReorderProjects NON appelé) ; pendant : zone en surbrillance
   (bg-hermes/10 ring-1), élément opacity-40 + aria-pressed + transform ; après :
   identique au repos ; aucune conversation ouverte par le relâcher (clic = ancêtre
   commun, sans handler). 0 erreur console (p4r-preuve-sidebar.txt).
   NB honnête : les 25 035 / 25 044 / 25 053 (retours au repos) diffèrent du repos
   brut (25 025) de 9 à 28 caractères d'identifiants Radix/dnd-kit et d'un
   `style=""` laissé par dnd-kit — AVANT et APRÈS portent LES MÊMES longueurs :
   chaque état est identique en brut d'un build à l'autre.
SANS OBJET avec ces données (dit, corps verbatim + rejeu) : repli par chevron (le
seul dossier n'a ni sous-dossier ni conversation directe : pas de chevron —
basculer / estOuvert non exercés à l'écran), section Archives (aucune archive),
base vide (SidebarDemarrage), création réelle d'un sous-dossier (onCreateProject),
renommage réel (onRenameProject), déplacement et réordonnancement réels
(onMoveConversation / onReorderProjects), sélecteur natif (showDirectoryPicker,
présent dans le harnais, désactivé DANS LA PAGE pour forcer le repli modale).

Observation hors périmètre (antérieure, identique AVANT/APRÈS) : après « Renommer »
ou « Nouveau sous-dossier », le focus revient au bouton ⋯ (Radix rend le focus au
déclencheur à la fermeture du menu et écrase l'autofocus de ChampNom) : Échap ne fait
rien tant que l'on n'a pas cliqué le champ (focus_apres_menu = « BUTTON Options
pour … » dans les DEUX captures). À corriger à part (onCloseAutoFocus du menu, ou
focus explicite au montage du champ).

Pièges de séance (à retenir) :
  - `aria-expanded` appartient AUSSI au déclencheur ⋯ d'un menu Radix : cibler les
    chevrons par aria-label (Replier / Déplier), jamais par aria-expanded seul ;
  - un glisser-déposer dnd-kit s'active par souris CDP (distance 6 : +4 puis +14 px) ;
    relâcher sur le libellé de la zone évite le clic d'ouverture (clic = ancêtre
    commun des cibles down/up) ; dnd-kit laisse `style=""` après relâche ;
  - Object.defineProperty rend l'objet : un js() qui l'appelle nu renvoie window →
    « Object reference chain is too long » ; envelopper dans une IIFE qui rend true ;
  - un sélecteur à crochets (`p.text-\[11px\]`) perd ses backslashes en traversant
    une chaîne JS : filtrer sur le texte, pas sur la classe ;
  - write_file refuse en boucle après une lecture paginée (même relue en entier) :
    écrire sous un nouveau nom puis `mv -f`.
""")
    print("p4r-verifs.txt : écrit")
else:
    print("p4r-verifs.txt : déjà écrit — sauté")

# ── couverture-reelle.txt : §36 ──
p_cov = DOCS / "couverture-reelle.txt"
cov = lire_crlf(p_cov)
if cov.count("## 36 ") == 0:
    cov = cov.rstrip("\n") + "\n" + r"""## 36 — Séance du 2026-12-03 : P4-r — Sidebar en 10 feuilles (44 → 5)

Demande (neuvième cible du classement final §27) : Sidebar 44
(src/components/chat/sidebar.tsx, 692 lignes, LF) — l'orchestrateur de la colonne
unique : recherche, tri des conversations, props partagées des lignes, repli des
dossiers, renommage et sous-dossier, ouverture d'un dossier trouvé, liaison disque,
fin de glisser-déposer et le JSX.

### A. Chirurgie (une passe scriptée, corps CALCULÉS — HEAD découpé, aucun
### renommage, zéro transcription)

`scripts/p4r_sidebar_feuilles.py` : le corps du composant (l. 388-690) pris en UN
bloc (fin de signature → l. 691), puis TRANCHÉ PAR LIGNES (bordures assertées) en
18 tranches composant 10 feuilles : useTriDossiers 4 (conversationsDe, réglage de
tri + effet settings, useMemo verbatim avec son disable-next-line), useRecherche 4
(états + effet débouncé, disable/enable eslint verbatim), itemPropsDe 2 (pur),
useNonRangees 3 (useMemo tel quel), useRepliDossier 2 (setFermes retourné),
useRenommageDossier 6, useSousDossier 5 (commencerSousDossier = corps de
actionsDossier.onSousDossier en const nommé), ouvrirDossierTrouve 4, lierDossierDisque
3, gererDragEnd 16 (chaîne if / else if gardée telle quelle) ; l'orchestrateur garde
CC 5 (wrappers à ouvrant/fermant verbatim, une ligne frappée dans actionsDossier).
Deux aborts / retouches au dry-run (préfixe de la l. 468, `},` orphelin d'actionsDossier
vu à la relecture), aucune écriture cassée, tsc 0 à la seule écriture.

`scripts/preuve_p4r_verbatim.py` : rejeu sur 68bab3b (git show) — fichier livré
comparé OCTET PAR OCTET, OK (692 → 817 lignes, LF intact), 18 tranches verbatim
retrouvées telles quelles.

### B. Résultat crapper (--no-coverage ; AVANT = HEAD 68bab3b, worktree détaché —
### APRÈS = fichier réel — `p4r-sidebar-{avant,apres}.txt`)

   Sidebar                    44 → 5
   gererDragEnd 16 · useRenommageDossier 6 · useSousDossier 5 · ouvrirDossierTrouve 4 ·
   useRecherche 4 · useTriDossiers 4 · lierDossierDisque 3 · useNonRangees 3 ·
   itemPropsDe 2 · useRepliDossier 2
   (9 fonctions avant, 19 après) — GROSSIES 0, BAISSES 1, NOUVELLES 10
(`p4r-cliquet.txt`, crap-delta.py du skill crapper). Interface entière
(`p4r-crap-interface.txt`, ≥ 30 = convention des comptes rendus) : 640 fonctions,
13 au-dessus de 30 (14 après P4-q), max 43 (VersionPopover).

### C. Vérification (`p4r-verifs.txt`, `p4r-preuve-sidebar.txt`)

- tsc ×3 : 0 erreur. eslint : 0 erreur / 0 avertissement avant ET après. Vitest :
  144/144. Suite autonome : worktree détaché de HEAD 26/38 (11 échecs) → livré
  25/38 (12) — 11 noms identiques + agent-resolution EXDEV environnemental.
- Rendu servi (1440x900, même script AVANT / APRÈS) : 13 états de la sidebar
  IDENTIQUES EN BRUT (repos, recherche fructueuse et vide, retour, renommage
  ouvert / fermé, sous-dossier ouvert / fermé, dossier ouvert depuis les résultats,
  deux glisser-déposer réels SANS mutation — zone en surbrillance, relâche sans
  effet —, dialogue de liaison et retour) ; drapeaux identiques ; 0 erreur console.
- Build servi prouvé : chunk principal 1srbz1673mwf1 → 2tpy-_rmxhstb (sha256
  c6978e47… → 33e73a75…, même sha256 servi sur :81), `onReorderProjects` 2 → 4 et
  `commencerSousDossier` 0 → 2 dans le minifié, BUILD_ID IQOmPOavVLvB1XFv3i4py
  postérieur au source. SANS OBJET (dit) : repli par chevron (pas de chevron sur
  le seul dossier), archives, création / renommage / déplacement réels, sélecteur
  natif. Observation antérieure : le focus revient au bouton ⋯ après « Renommer »
  (Échap sans effet avant un clic dans le champ).
"""
    ecrire_crlf(p_cov, cov)
    print("couverture-reelle.txt : §36 ajoutée")
else:
    print("couverture-reelle.txt : §36 déjà présente — sautée")

# ── README.md ──
p_rd = DOCS / "README.md"
rd = lire_crlf(p_rd)
lignes = rd.split("\n")

i = ligne_unique(lignes, "| `p4q-composer-avant.txt` / `-apres.txt`")
lignes.insert(i + 1, "| `p4r-sidebar-avant.txt` / `-apres.txt` / `p4r-crap-interface.txt` / `p4r-cliquet.txt` / `p4r-preuve-verbatim.txt` / `p4r-preuve-sidebar.txt` / `p4r-sidebar-{avant,apres}.json` / `p4r-suite-{avant,apres}.txt` / `p4r-suite-compare.txt` / `p4r-verifs.txt` | P4-r (03/12) — classement crapper du fichier AVANT (HEAD 68bab3b) et APRÈS (Sidebar 44 → 5, feuille max 16) et de l'interface entière (640 fonctions, 13 au-dessus de 30, max 43) ; preuve par rejeu sur git show (octet par octet) ; preuve de la SIDEBAR SERVI par 13 états IDENTIQUES EN BRUT avant/après (recherche, renommage, sous-dossier, dossier ouvert depuis les résultats, deux glisser-déposer réels sans mutation, liaison disque) ; build servi prouvé par le sha256 du chunk et deux clés de deps dans le minifié ; tsc ×3, eslint 0/0 avant et après, Vitest 144/144, suite (11 noms identiques + agent-resolution EXDEV). |")

i = ligne_unique(lignes, "| Composer (chat/composer.tsx) | 45 | 3 |")
lignes.insert(i + 1, "| Sidebar (chat/sidebar.tsx) | 44 | 5 | 10 feuilles VERBATIM (gererDragEnd 16 · useRenommageDossier 6 · useSousDossier 5 · ouvrirDossierTrouve 4 · useRecherche 4 · useTriDossiers 4 · lierDossierDisque 3 · useNonRangees 3 · itemPropsDe 2 · useRepliDossier 2 — états dans le hook qui les lit, setFermes retourné pour ouvrirDossierTrouve, corps d'onSousDossier en const nommé, chaîne if / else if de dépôt gardée telle quelle ; deps par Pick<SidebarProps, …>, aucune ligne d'import touchée), requête, cibles de suppression, modale, sensors, actionsDossier (une ligne) et JSX verbatim, preuve par rejeu sur git show — P4-r, 03/12 |")

i = ligne_unique(lignes, "Prochaines cibles (classement final du 03/12, après le lot P4 et ses dix")
lignes[i:i] = r"""P4-r (2026-12-03, §36 de couverture-reelle.txt) : **Sidebar
44 → 5** (chat/sidebar.tsx) — l'orchestrateur de la colonne unique : recherche,
tri des conversations, props partagées des lignes, repli des dossiers, renommage
et sous-dossier, ouverture d'un dossier trouvé, liaison disque, fin de
glisser-déposer ; neuvième cible du classement final §27. Le corps du composant pris
en UN bloc puis tranché par lignes (bordures assertées, 18 tranches) part en dix
feuilles (gererDragEnd 16 · useRenommageDossier 6 · useSousDossier 5 ·
ouvrirDossierTrouve 4 · useRecherche 4 · useTriDossiers 4 · lierDossierDisque 3 ·
useNonRangees 3 · itemPropsDe 2 · useRepliDossier 2) ; les états vivent dans le hook
qui les lit, aucun setter ne remonte vers un useCallback à deps [], aucune alerte
exhaustive-deps. Corps CALCULÉS, preuve par REJEU sur git show, octet par octet
(`preuve_p4r_verbatim.py`). **Preuve d'écran par le rendu SERVI** (1440x900, même
script AVANT / APRÈS) : 13 états IDENTIQUES EN BRUT (repos, recherche fructueuse et
vide, retour, renommage ouvert / fermé, sous-dossier ouvert / fermé, dossier ouvert
depuis les résultats, deux glisser-déposer RÉELS sans mutation — zone en
surbrillance, relâche sans effet —, dialogue de liaison et retour) ; gestes réels
(souris et clavier CDP) ; 0 erreur console (`p4r_sidebar_compare.py`). Build servi
prouvé par le sha256 du chunk principal (même sur :81), `onReorderProjects` 2 → 4
et `commencerSousDossier` 0 → 2 dans le minifié, BUILD_ID postérieur au source.
tsc ×3, Vitest 144/144, suite 25/38 (11 noms identiques + agent-resolution EXDEV),
eslint 0/0 avant et après. Interface : 640 fonctions, 13 au-dessus de 30, max 43.
SANS OBJET avec ces données : repli par chevron (pas de chevron sur le seul
dossier), archives, mutations réelles. Observation antérieure signalée : le focus
revient au bouton ⋯ après « Renommer » (Échap sans effet avant un clic dans le champ).

""".split("\n")

i = ligne_unique(lignes, "Prochaines cibles (classement final du 03/12, après le lot P4 et ses dix")
fin_para = "posé à l'ouverture."
j_trouves = [k for k, l in enumerate(lignes) if l.endswith(fin_para)]
assert len(j_trouves) == 1, j_trouves
j = j_trouves[0]
assert j > i and j - i <= 30, (i, j)
lignes[i:j + 1] = r"""Prochaines cibles (classement final du 03/12, après le lot P4 et ses onze
chantiers de séance — `hausses-p4-classement.txt`, delta contre
`hotspots.json` du 25/11 ; mis à jour après P4-r) : plus aucune fonction de
production au-dessus de CC 100 ; les hooks du chat sont tous sous la barre des
30 (useHermesChat 16 · useChatSocketEvents 10 · useTurnActions 9 ·
useConversations 16), le hook du flux de réponse aussi (useChatStream 54 → 5),
le fil de conversation aussi (MessageList 47 → 5), la barre de saisie aussi
(Composer 45 → 3), la sidebar aussi (Sidebar 44 → 5), la page d'accueil aussi (26),
les six écrans du lot P4 (WebchatSection 75 → 21 · ProviderCard 69 → 4 ·
ModelPicker 57 → 22 · ModePicker 56 → 18 · AddProviderPanel 37 → 7), le corps du
panneau d'artefact (ArtifactBody 78 → 8), l'en-tête du chat (ChatHeader 37 → 8),
la feuille « blocs » de la carte Hermes (AgentMotorBlocs 57 → 1) et son
orchestrateur (AgentMotorCard 52 → 4), l'orchestrateur de la page Système
(SystemSection 55 → 2), la carte d'extension (ExtensionRow 54 → 4) et
l'orchestrateur de la page Stockage (StorageSection 54 → 11).
Interface (`p4r-crap-interface.txt`) : 640 fonctions, 13 au-dessus de 30 (14
après P4-q), max 43 ; PLUS AUCUNE HAUSSE depuis l'audit dans l'interface. Par
ordre décroissant : VersionPopover 43 · AgentMotorEnTete 43 · SingleTabGuard 40 ·
ModesSection 40. Côté service, hors des registres à 1 depuis P1, 24 fonctions
dépassent 30 (testProviderKey 73 · buildMessageVersionsMethods 73 · createLlmPool
69 · parseModelOptions 68 ; hausses restantes : buildArtifacts 36 → 49,
parseModelOptions 66 → 68). La couverture n'est pas mesurée (CRAP = CC²) — le
chantier CRAP atteint son objectif posé à l'ouverture.""".split("\n")

i = ligne_unique(lignes, "  `p4q_composer_feuilles.py` + `preuve_p4q_verbatim.py` + `p4q_compositeur_compare.py` +")
assert lignes[i + 4].endswith("envoi réel « pong »)."), lignes[i + 4]
lignes[i + 5:i + 5] = ["  `p4r_sidebar_feuilles.py` + `preuve_p4r_verbatim.py` + `p4r_sidebar_compare.py` +",
                       "  `capture_p4r_sidebar.py` + `p4r_suite_compare.py` (P4-r 03/12 — Sidebar : corps du composant",
                       "  pris en un bloc, tranché par lignes → 10 feuilles, états dans le hook qui les lit,",
                       "  chaîne if / else if de dépôt gardée telle quelle ; preuve par rejeu sur git show ; preuve de",
                       "  la sidebar servie par 13 états identiques en brut + deux glisser-déposer réels sans mutation)."]

ecrire_crlf(p_rd, "\n".join(lignes))
print("README.md : 5 insertions/remplacements")

# ── FORK.md §9 : entrée (155) ──
p_fk = RACINE / "FORK.md"
fk = lire_crlf(p_fk)
lignes = fk.split("\n")
i154 = ligne_unique(lignes, "| 2026-12-03 (154) |")
assert not any(l.startswith("| 2026-12-03 (155) |") for l in lignes)
entree = ("| 2026-12-03 (155) | **P4-r — Sidebar en 10 feuilles (44 → 5)** (neuvième cible du classement final §27 : l'orchestrateur de la colonne unique, chat/sidebar.tsx — recherche, tri des conversations, props partagées des lignes, repli des dossiers, renommage et sous-dossier, ouverture d'un dossier trouvé, liaison disque, fin de glisser-déposer, JSX). "
          "**Chirurgie** en une passe scriptée (docs/crap-2026-11/scripts/p4r_sidebar_feuilles.py) : le corps du composant (l. 388-690) pris en UN bloc puis TRANCHÉ PAR LIGNES (bordures assertées, 18 tranches) devient dix feuilles — useTriDossiers 4, useRecherche 4, itemPropsDe 2, useNonRangees 3, useRepliDossier 2, useRenommageDossier 6, useSousDossier 5, ouvrirDossierTrouve 4, lierDossierDisque 3, gererDragEnd 16 (chaîne if / else if gardée telle quelle) — deps déstructurés sous le même nom et typés par Pick<SidebarProps, …> ; les états vivent dans le hook qui les lit, aucun setter ne remonte vers un useCallback à deps [] ; setFermes retourné par useRepliDossier pour ouvrirDossierTrouve ; le corps d'actionsDossier.onSousDossier devient le const nommé commencerSousDossier ; aucune ligne d'import touchée ; l'orchestrateur garde CC 5 (wrappers à ouvrant/fermant verbatim, une ligne frappée). Deux retouches au dry-run (préfixe de la l. 468, `},` orphelin d'actionsDossier vu à la relecture), aucune écriture cassée. "
          "**Corps CALCULÉS** (HEAD découpé, aucun renommage). **Preuve** : preuve_p4r_verbatim.py, rejeu sur 68bab3b (git show) — OCTET PAR OCTET, OK (692 → 817 lignes, LF intact), 18 tranches verbatim retrouvées. **Vérifié** : tsc ×3 0 erreur ; eslint 0 erreur / 0 avertissement AVANT et APRÈS ; Vitest 144/144 ; suite autonome 25/38 pile arrêtée — 11 noms identiques à la référence (worktree détaché de HEAD 26/38) + agent-resolution EXDEV environnemental ; crapper Sidebar 5, feuille max 16 (gererDragEnd : gardes + chaîne de dépôt, dite), aucune fonction grossie ; interface 640 fonctions, 13 au-dessus de 30 (≥ 30), max 43 (VersionPopover). "
          "**Preuve d'écran par le rendu SERVI** (1440x900, même script AVANT / APRÈS) : 13 états de la sidebar IDENTIQUES EN BRUT (repos 25 025 car., recherche fructueuse 5 122 et vide 4 465, retour, renommage ouvert 27 721 / fermé, sous-dossier ouvert 27 727 / fermé, dossier ouvert depuis les résultats, deux glisser-déposer RÉELS SANS mutation — souris CDP, zone en surbrillance au relâcher, onMoveConversation / onReorderProjects non appelés, aucun effet après relâche —, dialogue de liaison 7 891 et retour) ; drapeaux identiques, 0 erreur console. SANS OBJET avec ces données (dit) : repli par chevron (le seul dossier n'a ni sous-dossier ni conversation directe), archives, création / renommage / déplacement réels, sélecteur natif. Observation antérieure signalée : après « Renommer » le focus revient au bouton ⋯ (Radix) et Échap ne fait rien avant un clic dans le champ. **Pile** : marqueur FALSIFIÉ → build 26 s, BUILD_ID IQOmPOavVLvB1XFv3i4py postérieur au source, pile levée 22:28:23 ; chunk principal 1srbz1673mwf1 → 2tpy-_rmxhstb (sha256 c6978e47… → 33e73a75…, même sha256 servi sur :81), `onReorderProjects` 2 → 4 et `commencerSousDossier` 0 → 2 dans le minifié ; 9140 tenu par notre python portable (course (124) connue), aucun bandeau [HERMES_OFFLINE] servi. "
          "Détail : docs/crap-2026-11/p4r-verifs.txt. Prochaine cible : VersionPopover 43 / AgentMotorEnTete 43. "
          "Ce commit touche une source d'interface : le prochain démarrage du lanceur reconstruit. |")
lignes.insert(i154 + 1, entree)
ecrire_crlf(p_fk, "\n".join(lignes))
print("FORK.md : entrée (155) insérée après (154)")
