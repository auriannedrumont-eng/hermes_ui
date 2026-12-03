"""Docs P4-s (03/12) — p4s-verifs.txt, couverture-reelle.txt §37, README, FORK.md (156)."""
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


# ── p4s-verifs.txt ──
p_v = DOCS / "p4s-verifs.txt"
if not p_v.exists():
    ecrire_crlf(p_v, r"""== P4-s 2026-12-03 — vérifications (tsc, eslint, Vitest, suite, crapper, pile, popover servi) ==

Dixième cible du classement final (après P4-r) : VersionPopover 43
(src/components/chat/version-popover.tsx, 328 lignes, CRLF) — LE composant du
versionnage (F-26) : ouverture du popover et chargement du journal
(artifact:versions), sélection d'une version, étiquette inline (double-clic),
épinglage, restauration (crée v(n+1)), téléchargement, et la liste
(étoile / ↩ / vN / date relative / étiquette) avec son pied à deux actions.
Découpage en 9 feuilles, corps VERBATIM découpés du HEAD 0b9a0b3 (aucun
renommage) ; l'orchestrateur ne garde que sa coquille Popover + déclencheur +
PopoverContent (attributs et commentaire C-04 verbatim) et deux appels (CC 1).

Décisions de coupe :
  - UN hook `useJournalVersions(artifact)` porte les six états (open, versions,
    selectedId, editingId, draft, restoring), le fetch, l'ouverture, selected /
    current et les QUATRE callbacks (commitLabel, togglePin, restore, download) :
    les setters sont créés DANS le hook, donc les tableaux de deps des useCallback
    restent INCHANGÉS et exhaustive-deps reste muet (leçon P4-o/6f : ne jamais
    faire passer un setter par deps) ; useToast est appelé dans le hook ;
  - deux fonctions pures pour les expressions lourdes : appliquerEtiquette et
    appliquerEpingle (les deux ternaires imbriqués `prev ? prev.map(…) : prev`) ;
    les callbacks ne gardent que leur garde d'erreur ;
  - six composants feuille : EnteteVersions 3 · CorpsVersions 3 (listbox :
    chargement, journal vide, lignes) · LigneVersion 9 (dérivations + rangée) ·
    EtoileVersion 3 · EtiquetteVersion 5 (fragment : un conteneur d'expression
    seul n'est pas un retour JSX valide, règle 6b) · PiedVersions 8 ;
  - la ligne devient un composant : `key` passe à l'appel
    (`<LigneVersion key={v.id} … />`), seule ligne frappée à la main de la boucle ;
  - commentaires : ceux qui documentent un bloc déplacé partent avec lui (les
    JSDoc des callbacks, le C-04 de PopoverContent reste au site) ; ceux qui
    précèdent un bloc resté en place restent (En-tête / Journal / Pied dans
    l'orchestrateur, Étoile / ↩ / Étiquette dans la ligne).

Incidents de séance (aucun fichier laissé cassé, tsc 0 à la seconde écriture) :
  1. dry-run : le garde « … » du gabarit attrapait les SPREADS légitimes
     (`{ ...v }`, `[...versions]`) — précisé (formes de spread autorisées, tout
     autre « … » avorte) ;
  2. dry-run : trois préfixes d'indentation faux (fermeture du if d'erreur à
     10 espaces, fermeture de callback à 8, `);` de la rangée à 14) ;
  3. dry-run : `ouvrant` déclarée en tranche alors qu'elle RESTE au site (aucun
     marqueur) — retirée de la liste ;
  4. écriture réelle : UNE erreur tsc (LigneVersion utilise aussi setEditingId
     et setDraft pour le double-clic, absents de sa déstructuration) — fichier
     rendu à HEAD (`git checkout --`), une correction ciblée du gabarit, tsc 0.

tsc ×3 (front, mini-service, scripts) : 0 erreur (exit 0 ×3)

-- eslint src/components/chat/version-popover.tsx --
AVANT (HEAD 0b9a0b3, worktree détaché) : 0 erreur, 0 avertissement
APRÈS (fichier livré)                  : 0 erreur, 0 avertissement
IDENTIQUE.

-- Vitest (mini-services/hermes-chat/test) --
Test Files 7 passed (7) — Tests 144 passed (144)

-- Suite autonome (bun scripts/run-tests.ts, pile ARRÊTÉE pour le run APRÈS) --
AVANT (référence : worktree détaché de HEAD 0b9a0b3, pile vivante) : 26/38, 1 ignoré, 11 échecs
APRÈS (arbre livré)                                               : 25/38, 1 ignoré, 12 échecs
Les 11 NOMS identiques (test-429-reasons, agent-motor-flow, gateway-canonique,
integration-fixes, origin-guards, providers-opencode, providers-wallets,
providers-zai-coding, reattach-stream, service-token, source-guards) + 1 écart
environnemental identique à P4-m/n/o/p/q/r : agent-resolution (EXDEV : rename
F:\hermes_web\hermes-agent → C:\...\Temp, cross-device).
(p4s-suite-{avant,apres}.txt, p4s-suite-compare.txt, scripts/p4s_suite_compare.py)

-- crapper (--no-coverage ; p4s-version-popover-{avant,apres}.txt ; p4s-cliquet.txt OK) --
   VersionPopover             43 → 1
   useJournalVersions 14 · LigneVersion 9 · PiedVersions 8 · EtiquetteVersion 5 ·
   CorpsVersions 3 · EnteteVersions 3 · EtoileVersion 3 · appliquerEpingle 3 ·
   appliquerEtiquette 3   (relativeDate 7, inchangée)
   (2 fonctions avant, 11 après) — GROSSIES 0, BAISSES 1, NOUVELLES 9 (crap-delta).
Interface entière (p4s-crap-interface.txt ; « au-dessus de 30 » = ≥ 30) :
649 fonctions, 12 au-dessus de 30 (13 après P4-r), max 43 (AgentMotorEnTete).

-- Preuve --
preuve_p4s_verbatim.py : rejeu de la transformation sur 0b9a0b3 (git show), fichier
livré comparé OCTET PAR OCTET — PREUVE OK (328 → 425 lignes) ; les 20 tranches
verbatim retrouvées telles quelles dans le fichier livré
(p4s-preuve-verbatim.txt).

-- Pile (entrée réelle : Hermes-Web.exe via Start-Process, appel séparé) --
AVANT : pile levée à 22:28:23 (build P4-r, BUILD_ID IQOmPOavVLvB1XFv3i4py 22:27:59,
build-rev 0b9a0b3, chunk principal 2tpy-_rmxhstb.js 646 321 octets sha256 33e73a75…) ;
capture AVANT à 22:47:06. Arrêt propre 22:48:42 → 22:48:56 (stop code 0, RESTANTS=0,
5 ports fermés). Suite autonome APRÈS. build-rev FALSIFIÉ. Lancement 22:51:24 :
  22:51:37-22:52:03  build de production (26 s) — BUILD_ID GCOF5ytU7pUPZKzOp36KX
                     (22:51:46), POSTÉRIEUR au source (22:44:20)
  22:51:57           OK mini-service · 22:51:59 OK interface · 22:52:07 OK passerelle
  22:52:10           Surveillance active
build-rev = 0b9a0b3 ; pas de drapeau build-echoue.flag ; page > 0.
Empreinte du build SERVI : chunk principal 2tpy-_rmxhstb (646 321, sha256 33e73a75…) AVANT → 3h6vkntxdydqg (647 325, sha256 67a772c1…) APRÈS ; le chunk
servi sur :81 a le MÊME sha256 67a772c1… ; clé de prop des composants `journal:`
0 → 14 dans le minifié (les NOMS de feuilles sont mangés, la prop JSX survit).
Ligne du lanceur « le port 9140 est occupé mais la sonde n'a pas prouvé que c'est
NOTRE passerelle » : course connue ((124)) — la page servie ne porte AUCUN bandeau
[HERMES_OFFLINE] (relevé dans les deux captures).

-- Rendu servi (navigateur 1440x900 ; même script AVANT / APRÈS :
   scripts/capture_p4s_version_popover.py ; comparateur p4s_version_popover_compare.py) --
   données : une v2 TEMPORAIRE a été insérée le temps des deux captures (id
   `p4s-sonde-…`, ↩ de v1, étiquette « essai sonde ») pour que le badge existe
   (il ne s'affiche que si version > 1) ; SUPPRIMÉE ensuite, 4 → 3 lignes vérifié
   en lecture SQL, la seule autre version de compteur-clics.html est la v1
   d'origine. Aucune mutation par l'interface : restauration, épinglage,
   étiquette validée et téléchargement ne sont PAS cliqués.
   5 états IDENTIQUES après neutralisation (Radix, styles de positionnement,
   libellés de date relative) : carte (badge v2) · ouvert (liste « v2 ↩ essai
   sonde » + « v1 », en-tête « compteur-clics.html ») · sélection de la version
   NON courante (bouton « Restaurer v1 » actif) · double-clic d'étiquette
   (champ « essai sonde », aria « Étiquette de v2 ») · réouverture. Drapeaux
   identiques (lignes, en-tête, sélection, bouton, valeurs) ; 0 erreur console.
   ÉCART DE DONNÉE, dit : le libellé relatif de v1 est passé de « il y a 3 j » à
   « il y a 4 j » entre les deux passes (limite de 4 jours franchie à 22:51:58 ;
   captures 22:47:06 et 22:53:44) — seule différence brute des 5 états (1
   caractère), neutralisée dans le comparateur (`normalise_dates`).
   Observation antérieure, identique AVANT/APRÈS : Échap dans le champ
   d'étiquette annule l'édition ET ferme le popover (Radix écoute le document ;
   le stopPropagation C-04 de PopoverContent ne l'empêche pas) — comportement
   d'origine, pas une régression.
SANS OBJET avec ces données (dit, corps verbatim + rejeu) : restaurer réellement
(artifact:restore crée v(n+1)), épingler (artifact:pin), valider une étiquette
(artifact:label), télécharger (window.open), l'état « Aucune version
enregistrée. » et l'indicateur de chargement (réponse locale trop rapide),
le journal de plus de deux versions.

Pièges de séance (à retenir) :
  - le badge du journal ne s'affiche que si `artifact.version > 1` : une sonde
    de popover exige une v2 — insérer une ligne TEMPORAIRE et la retirer (données
    rendues, compte vérifié), jamais restaurer/épingler pour « fabriquer » l'état ;
  - la liste reconstruit `[...versions].reverse()` : la ligne la plus récente est
    en HAUT, la version courante peut être n'importe où — sélectionner par
    `[role="option"]` d'index, pas par position sémantique ;
  - le premier bouton du contenu est l'ÉTOILE de la première ligne : cibler
    « Restaurer » par son texte (`/^Restaurer/`), pas « le premier bouton » ;
  - `relativeDate` rend un libellé qui vieillit (« il y a 3 j » → « 4 j » à la
    limite) : normaliser les dates relatives dans tout comparateur AVANT/APRÈS ;
  - Échap ferme le popover Radix même quand le champ avale le clavier (liste
    native du document) — ne pas en conclure une régression du stopPropagation.
""")
    print("p4s-verifs.txt : écrit")
else:
    print("p4s-verifs.txt : déjà écrit — sauté")

# ── couverture-reelle.txt : §37 ──
p_cov = DOCS / "couverture-reelle.txt"
cov = lire_crlf(p_cov)
if cov.count("## 37 ") == 0:
    cov = cov.rstrip("\n") + "\n" + r"""## 37 — Séance du 2026-12-03 : P4-s — VersionPopover en 9 feuilles (43 → 1)

Demande (dixième cible du classement final §27) : VersionPopover 43
(src/components/chat/version-popover.tsx, 328 lignes, CRLF) — LE composant du
versionnage (F-26) : ouverture et journal (artifact:versions), sélection,
étiquette inline, épinglage, restauration, téléchargement, liste et pied.

### A. Chirurgie (une passe scriptée, corps CALCULÉS — HEAD découpé, aucun
### renommage, zéro transcription)

`scripts/p4s_version_popover_feuilles.py` : le corps du composant (l. 55-326)
pris en UN bloc (fin de signature → l. 327), puis TRANCHÉ PAR LIGNES (bordures
assertées) en 20 tranches composant 2 fonctions pures (appliquerEtiquette,
appliquerEpingle), 1 hook (useJournalVersions : six états + fetch + ouverture +
selected/current + les quatre callbacks, deps des useCallback INCHANGÉES car
les setters naissent dans le hook) et 6 composants (EnteteVersions 3 ·
CorpsVersions 3 · LigneVersion 9 · EtoileVersion 3 · EtiquetteVersion 5 ·
PiedVersions 8) ; l'orchestrateur garde CC 1 (coquille Popover + déclencheur +
PopoverContent verbatim, deux appels). Quatre retouches au dry-run (garde « … »
vs spreads, trois préfixes d'indentation, tranche sans marqueur) et UNE erreur
tsc à la première écriture (deux setters manquants dans la déstructuration de
LigneVersion) : fichier rendu à HEAD, une correction ciblée, tsc 0.

`scripts/preuve_p4s_verbatim.py` : rejeu sur 0b9a0b3 (git show) — fichier livré
comparé OCTET PAR OCTET, OK (328 → 425 lignes), 20 tranches verbatim retrouvées
telles quelles.

### B. Résultat crapper (--no-coverage ; AVANT = HEAD 0b9a0b3, worktree détaché —
### APRÈS = fichier réel — `p4s-version-popover-{avant,apres}.txt`)

   VersionPopover             43 → 1
   useJournalVersions 14 · LigneVersion 9 · PiedVersions 8 · EtiquetteVersion 5 ·
   CorpsVersions 3 · EnteteVersions 3 · EtoileVersion 3 · appliquerEpingle 3 ·
   appliquerEtiquette 3   (relativeDate 7, inchangée)
   (2 fonctions avant, 11 après) — GROSSIES 0, BAISSES 1, NOUVELLES 9
(`p4s-cliquet.txt`, crap-delta.py du skill crapper). Interface entière
(`p4s-crap-interface.txt`, ≥ 30 = convention des comptes rendus) : 649
fonctions, 12 au-dessus de 30 (13 après P4-r), max 43 (AgentMotorEnTete).

### C. Vérification (`p4s-verifs.txt`, `p4s-preuve-popover.txt`)

- tsc ×3 : 0 erreur. eslint : 0 erreur / 0 avertissement avant ET après. Vitest :
  144/144. Suite autonome : worktree détaché de HEAD 26/38 (11 échecs) → livré
  25/38 (12) — 11 noms identiques + agent-resolution EXDEV environnemental.
- Rendu servi (1440x900, même script AVANT / APRÈS) : 5 états du popover
  IDENTIQUES après neutralisation (carte badge v2 · ouvert avec la liste v2 ↩
  « essai sonde » + v1 · sélection d'une version non courante, « Restaurer v1 »
  actif · double-clic d'étiquette avec le champ prérempli · réouverture) ;
  drapeaux identiques, 0 erreur console. La v2 d'essai était TEMPORAIRE
  (insérée pour que le badge existe, supprimée ensuite, 4 → 3 vérifié) ; aucune
  mutation par l'interface. Seul écart brut : le libellé relatif « il y a 3 j »
  → « 4 j » (limite de 4 jours franchie entre les deux passes) — neutralisé.
  Échap dans le champ ferme aussi le popover (Radix, comportement d'origine).
- Build servi prouvé : chunk principal 2tpy-_rmxhstb → 3h6vkntxdydqg (sha256
  33e73a75… → 67a772c1…, même sha256 servi sur :81), clé de prop `journal:`
  0 → 14 dans le minifié, BUILD_ID GCOF5ytU7pUPZKzOp36KX postérieur au source.
  SANS OBJET (dit) : restauration / épinglage / étiquette validée /
  téléchargement réels, journal vide, chargement, plus de deux versions.
"""
    ecrire_crlf(p_cov, cov)
    print("couverture-reelle.txt : §37 ajoutée")
else:
    print("couverture-reelle.txt : §37 déjà présente — sautée")

# ── README.md ──
p_rd = DOCS / "README.md"
rd = lire_crlf(p_rd)
lignes = rd.split("\n")

i = ligne_unique(lignes, "| `p4r-sidebar-avant.txt` / `-apres.txt` /")
lignes.insert(i + 1, "| `p4s-version-popover-avant.txt` / `-apres.txt` / `p4s-crap-interface.txt` / `p4s-cliquet.txt` / `p4s-preuve-verbatim.txt` / `p4s-preuve-popover.txt` / `p4s-popover-{avant,apres}.json` / `p4s-suite-{avant,apres}.txt` / `p4s-suite-compare.txt` / `p4s-verifs.txt` | P4-s (03/12) — classement crapper du fichier AVANT (HEAD 0b9a0b3) et APRÈS (VersionPopover 43 → 1, feuille max 14) et de l'interface entière (649 fonctions, 12 au-dessus de 30, max 43) ; preuve par rejeu sur git show (octet par octet) ; preuve du POPOVER SERVI par 5 états identiques (badge v2, liste, sélection, étiquette inline, réouverture) sur une v2 d'essai TEMPORAIRE (insérée puis supprimée, 4 → 3 vérifié) ; build servi prouvé par le sha256 du chunk et la clé `journal:` dans le minifié ; tsc ×3, eslint 0/0 avant et après, Vitest 144/144, suite (11 noms identiques + agent-resolution EXDEV). |")

i = ligne_unique(lignes, "| Sidebar (chat/sidebar.tsx) | 44 | 5 |")
lignes.insert(i + 1, "| VersionPopover (chat/version-popover.tsx) | 43 | 1 | 9 feuilles VERBATIM (useJournalVersions 14 · LigneVersion 9 · PiedVersions 8 · EtiquetteVersion 5 · CorpsVersions 3 · EnteteVersions 3 · EtoileVersion 3 · appliquerEpingle 3 · appliquerEtiquette 3 — un hook qui porte les six états et les quatre callbacks (setters locaux, deps des useCallback inchangées), deux fonctions pures pour les ternaires imbriqués du journal, six composants ; `key` passé à l'appel de LigneVersion), coquille Popover + déclencheur + PopoverContent (C-04 verbatim) et deux appels, preuve par rejeu sur git show — P4-s, 03/12 |")

i = ligne_unique(lignes, "Prochaines cibles (classement final du 03/12, après le lot P4 et ses onze")
lignes[i:i] = r"""P4-s (2026-12-03, §37 de couverture-reelle.txt) : **VersionPopover
43 → 1** (chat/version-popover.tsx) — LE composant du versionnage (F-26) :
ouverture et journal (artifact:versions), sélection, étiquette inline,
épinglage, restauration, téléchargement, liste et pied ; dixième cible du
classement final §27. Le corps du composant (l. 55-326) pris en UN bloc puis
tranché par lignes (bordures assertées, 20 tranches) part en neuf feuilles :
un hook `useJournalVersions` (six états + fetch + ouverture + selected/current +
les quatre callbacks ; les setters naissent DANS le hook, donc les tableaux de
deps des useCallback restent inchangés et exhaustive-deps reste muet), deux
fonctions pures (appliquerEtiquette, appliquerEpingle — les ternaires imbriqués
`prev ? prev.map(…) : prev`) et six composants (EnteteVersions 3 ·
CorpsVersions 3 · LigneVersion 9 · EtoileVersion 3 · EtiquetteVersion 5 ·
PiedVersions 8) ; l'orchestrateur garde CC 1. Corps CALCULÉS, preuve par REJEU
sur git show, octet par octet (`preuve_p4s_verbatim.py`). **Preuve d'écran par
le rendu SERVI** (1440x900, même script AVANT / APRÈS) : 5 états IDENTIQUES
après neutralisation (carte badge v2 · ouvert avec la liste « v2 ↩ essai
sonde » + « v1 » · sélection d'une version non courante, « Restaurer v1 »
actif · double-clic d'étiquette, champ prérempli · réouverture) ; gestes réels
(souris et clavier CDP) ; 0 erreur console (`p4s_version_popover_compare.py`).
La v2 d'essai était TEMPORAIRE : insérée pour que le badge existe (il ne
s'affiche que si version > 1), supprimée ensuite, 4 → 3 vérifié ; aucune
mutation par l'interface. Seul écart brut : le libellé relatif « il y a 3 j »
→ « 4 j » (limite de 4 jours franchie entre les deux passes) — neutralisé,
dit. Échap dans le champ ferme aussi le popover (Radix écoute le document :
comportement d'origine, identique AVANT/APRÈS). Build servi prouvé par le
sha256 du chunk principal (même sur :81), la clé de prop `journal:` 0 → 14
dans le minifié et un BUILD_ID postérieur au source. tsc ×3, Vitest 144/144,
suite 25/38 (11 noms identiques + agent-resolution EXDEV), eslint 0/0 avant
et après. Interface : 649 fonctions, 12 au-dessus de 30, max 43
(AgentMotorEnTete). SANS OBJET avec ces données : restauration / épinglage /
étiquette validée / téléchargement réels, journal vide, chargement, plus de
deux versions.

""".split("\n")

i = ligne_unique(lignes, "Prochaines cibles (classement final du 03/12, après le lot P4 et ses onze")
fin_para = "posé à l'ouverture."
j_trouves = [k for k, l in enumerate(lignes) if l.endswith(fin_para)]
assert len(j_trouves) == 1, j_trouves
j = j_trouves[0]
assert j > i and j - i <= 32, (i, j)
lignes[i:j + 1] = r"""Prochaines cibles (classement final du 03/12, après le lot P4 et ses douze
chantiers de séance — `hausses-p4-classement.txt`, delta contre
`hotspots.json` du 25/11 ; mis à jour après P4-s) : plus aucune fonction de
production au-dessus de CC 100 ; les hooks du chat sont tous sous la barre des
30 (useHermesChat 16 · useChatSocketEvents 10 · useTurnActions 9 ·
useConversations 16), le hook du flux de réponse aussi (useChatStream 54 → 5),
le fil de conversation aussi (MessageList 47 → 5), la barre de saisie aussi
(Composer 45 → 3), la sidebar aussi (Sidebar 44 → 5), le journal des versions
aussi (VersionPopover 43 → 1), la page d'accueil aussi (26), les six écrans du
lot P4 (WebchatSection 75 → 21 · ProviderCard 69 → 4 · ModelPicker 57 → 22 ·
ModePicker 56 → 18 · AddProviderPanel 37 → 7), le corps du panneau d'artefact
(ArtifactBody 78 → 8), l'en-tête du chat (ChatHeader 37 → 8), la feuille
« blocs » de la carte Hermes (AgentMotorBlocs 57 → 1) et son orchestrateur
(AgentMotorCard 52 → 4), l'orchestrateur de la page Système (SystemSection
55 → 2), la carte d'extension (ExtensionRow 54 → 4) et l'orchestrateur de la
page Stockage (StorageSection 54 → 11).
Interface (`p4s-crap-interface.txt`) : 649 fonctions, 12 au-dessus de 30 (13
après P4-r), max 43 ; PLUS AUCUNE HAUSSE depuis l'audit dans l'interface. Par
ordre décroissant : AgentMotorEnTete 43 · SingleTabGuard 40 · ModesSection 40.
Côté service, hors des registres à 1 depuis P1, 24 fonctions dépassent 30
(testProviderKey 73 · buildMessageVersionsMethods 73 · createLlmPool 69 ·
parseModelOptions 68 ; hausses restantes : buildArtifacts 36 → 49,
parseModelOptions 66 → 68). La couverture n'est pas mesurée (CRAP = CC²) — le
chantier CRAP atteint son objectif posé à l'ouverture.""".split("\n")

i = ligne_unique(lignes, "  `p4r_sidebar_feuilles.py` + `preuve_p4r_verbatim.py` + `p4r_sidebar_compare.py` +")
assert lignes[i + 4].endswith("la sidebar servie par 13 états identiques en brut + deux glisser-déposer réels sans mutation)."), lignes[i + 4]
lignes[i + 5:i + 5] = ["  `p4s_version_popover_feuilles.py` + `preuve_p4s_verbatim.py` +",
                       "  `p4s_version_popover_compare.py` + `capture_p4s_version_popover.py` + `p4s_suite_compare.py`",
                       "  (P4-s 03/12 — VersionPopover : corps du composant pris en un bloc, tranché par lignes → 9",
                       "  feuilles (hook à setters locaux, 2 fonctions pures, 6 composants) ; preuve par rejeu sur",
                       "  git show ; preuve du popover servi par 5 états identiques sur une v2 d'essai temporaire)."]

ecrire_crlf(p_rd, "\n".join(lignes))
print("README.md : 5 insertions/remplacements")

# ── FORK.md §9 : entrée (156) ──
p_fk = RACINE / "FORK.md"
fk = lire_crlf(p_fk)
lignes = fk.split("\n")
i155 = ligne_unique(lignes, "| 2026-12-03 (155) |")
assert not any(l.startswith("| 2026-12-03 (156) |") for l in lignes)
entree = ("| 2026-12-03 (156) | **P4-s — VersionPopover en 9 feuilles (43 → 1)** (dixième cible du classement final §27 : LE composant du versionnage F-26, chat/version-popover.tsx — ouverture et journal artifact:versions, sélection, étiquette inline, épinglage, restauration, téléchargement, liste et pied). "
          "**Chirurgie** en une passe scriptée (docs/crap-2026-11/scripts/p4s_version_popover_feuilles.py) : le corps du composant (l. 55-326) pris en UN bloc puis TRANCHÉ PAR LIGNES (bordures assertées, 20 tranches) devient 9 feuilles — 1 hook `useJournalVersions` (six états + fetch + ouverture + selected/current + les quatre callbacks commitLabel/togglePin/restore/download ; les setters naissent DANS le hook, deps des useCallback INCHANGÉES donc exhaustive-deps muet ; useToast appelé dans le hook), 2 fonctions pures (appliquerEtiquette, appliquerEpingle — les ternaires imbriqués `prev ? prev.map(…) : prev`, les callbacks ne gardent que leur garde d'erreur) et 6 composants (EnteteVersions 3 · CorpsVersions 3 · LigneVersion 9 · EtoileVersion 3 · EtiquetteVersion 5 · PiedVersions 8 ; `key` passé à l'appel, EtiquetteVersion rend un fragment) — l'orchestrateur garde CC 1 (coquille Popover + déclencheur + PopoverContent, attributs et commentaire C-04 verbatim, deux appels). Quatre retouches au dry-run (garde « … » vs spreads, trois préfixes d'indentation, tranche sans marqueur) et UNE erreur tsc à la première écriture (setEditingId/setDraft manquants dans la déstructuration de LigneVersion) : fichier rendu à HEAD, une correction ciblée, tsc 0. "
          "**Corps CALCULÉS** (HEAD découpé, aucun renommage). **Preuve** : preuve_p4s_verbatim.py, rejeu sur 0b9a0b3 (git show) — OCTET PAR OCTET, OK (328 → 425 lignes), 20 tranches verbatim retrouvées. **Vérifié** : tsc ×3 0 erreur ; eslint 0 erreur / 0 avertissement AVANT et APRÈS ; Vitest 144/144 ; suite autonome 25/38 pile arrêtée — 11 noms identiques à la référence (worktree détaché de HEAD 26/38) + agent-resolution EXDEV environnemental ; crapper VersionPopover 1, feuille max 14 (useJournalVersions), aucune fonction grossie ; interface 649 fonctions, 12 au-dessus de 30 (≥ 30), max 43 (AgentMotorEnTete). "
          "**Preuve d'écran par le rendu SERVI** (1440x900, même script AVANT / APRÈS) : 5 états IDENTIQUES après neutralisation (carte badge v2 · ouvert avec la liste « v2 ↩ essai sonde » + « v1 », en-tête compteur-clics.html · sélection d'une version NON courante, bouton « Restaurer v1 » actif · double-clic d'étiquette, champ prérempli et aria « Étiquette de v2 » · réouverture) ; drapeaux identiques, 0 erreur console. La v2 d'essai était TEMPORAIRE (le badge ne s'affiche que si version > 1) : insérée en SQL le temps des deux captures puis SUPPRIMÉE, 4 → 3 vérifié ; aucune mutation par l'interface (restauration, épinglage, étiquette validée et téléchargement non cliqués). Seul écart brut des 5 états : le libellé relatif « il y a 3 j » → « 4 j » (limite de 4 jours franchie à 22:51:58 entre les deux passes) — neutralisé dans le comparateur, dit. Observation antérieure identique AVANT/APRÈS : Échap dans le champ ferme aussi le popover (Radix écoute le document, le stopPropagation C-04 ne l'empêche pas). "
          "**Pile** : marqueur FALSIFIÉ → build 26 s, BUILD_ID GCOF5ytU7pUPZKzOp36KX postérieur au source, pile levée 22:52:10 ; chunk principal 2tpy-_rmxhstb → 3h6vkntxdydqg (sha256 33e73a75… → 67a772c1…, même sha256 servi sur :81), clé de prop `journal:` 0 → 14 dans le minifié. "
          "Détail : docs/crap-2026-11/p4s-verifs.txt. Prochaines cibles : AgentMotorEnTete 43 / SingleTabGuard 40 / ModesSection 40. "
          "Ce commit touche une source d'interface : le prochain démarrage du lanceur reconstruit. |")
lignes.insert(i155 + 1, entree)
ecrire_crlf(p_fk, "\n".join(lignes))
print("FORK.md : entrée (156) insérée après (155)")
