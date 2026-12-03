"""Docs P4-m (03/12) — p4m-verifs.txt, couverture-reelle.txt §31, README, FORK.md (149)."""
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


# ── p4m-verifs.txt ──
p_v = DOCS / "p4m-verifs.txt"
if not p_v.exists():
    ecrire_crlf(p_v, """== P4-m 2026-12-03 — vérifications (tsc, eslint, Vitest, suite, pile, rendus) ==

Quatrième cible du classement final : StorageSection 54
(src/components/settings/storage-section.tsx, 1014 lignes CRLF) — l'orchestrateur
de la page Paramètres > Stockage : inventaire (storage:list, chien de garde 8 s),
filtres, compteurs, trois mutations (undo, deleteVersion, cleanProject) et le
rendu. Découpage en 6 feuilles de fonction, corps VERBATIM découpés du HEAD
f5de2ac ; StorageSection garde signature, props, tout l'état, pushToast,
fetchEntries, l'effet de montage, finFiltrage et le JSX (CC 11).
Incidents de séance côté code : 4 aborts d'ancre au dry-run (ils avortent AVANT
toute écriture) — compte du corps d'undo 31 et non 32 (la lecture du fichier
avait replié une longue ligne en deux), signature de StorageSection sur une
ligne, parenthèse de filter avalée par l'ancre de resultatsDe et non réémise ->
1 erreur tsc TS1005 à la première écriture : fichier remis à HEAD, gabarit
corrigé, réécrit ; setFreedTotal manquant des deps des deux mutations, vu à la
relecture du dry-run avant la première écriture. tsc ×3 propre à la 2e écriture.

tsc ×3 (front, mini-service, scripts) : 0 erreur (exit 0 ×3)

-- eslint src/components/settings/storage-section.tsx --
AVANT (HEAD f5de2ac, fichier en place)  : 1 erreur, 0 avertissement
APRÈS (fichier livré)                   : 1 erreur, 0 avertissement
Identique et antérieur : react-hooks/refs « Cannot access refs during render »
(`onClick={() => finFiltrage(inputRef.current)}`, StorageBandeau, non touchée) —
ligne 384 → 391 (décalage de la note P4-m, 7 lignes).

-- Vitest (mini-services/hermes-chat/test) --
Test Files 7 passed (7) — Tests 144 passed (144)

-- Suite autonome (bun scripts/run-tests.ts) --
AVANT (référence : worktree détaché de HEAD f5de2ac, même séance, pile arrêtée) : 25/38, 1 ignoré, 12 échecs
APRÈS (arbre livré, pile arrêtée)                                                  : 24/38, 1 ignoré, 13 échecs
12 NOMS D'ÉCHECS IDENTIQUES (comparaison d'ensembles : 0 disparu) :
429-reasons, agent-motor-flow, agent-starter-core, gateway-canonique,
integration-fixes, origin-guards, providers-opencode, providers-wallets,
providers-zai-coding, reattach-stream, service-token, source-guards.
1 écart, environnemental : agent-resolution échoue dans l'arbre principal par
EXDEV (« cross-device link not permitted » : le test renomme F:\\hermes_web\\hermes-agent
vers la temp de C:) et n'a rien à renommer dans le worktree (dossier non suivi,
absent). Aucun lien avec un fichier .tsx du front. Pile arrêtée : les 2 EBUSY
des comptes rendus précédents ne reproduisent pas — pool-ghost-streams passe.

-- crapper (--no-coverage ; p4m-storage-section-{avant,apres}.txt ; p4m-cliquet.txt OK) --
   StorageSection             54 → 11
   StorageGroupe — 28 (max, inchangée) · annulerSuppression 12 · supprimerVersion 11
   nettoyerProjet 10 · chargerInventaire 8 · resultatsDuGroupe 4 · totauxDe 4
   (14 fonctions avant, 20 après) — GROSSIES 0, BAISSES 1, NOUVELLES 6.
Interface entière (p4m-crap-interface.txt ; « au-dessus de 30 » = ≥ 30,
convention des comptes rendus précédents) : 592 fonctions, 18 au-dessus de 30
(19 après P4-l), max 54 (useChatStream).

-- Preuve --
preuve_p4m_verbatim.py : rejeu de la transformation sur f5de2ac (git show),
fichier livré comparé OCTET PAR OCTET — PREUVE OK (1014 → 1097 lignes, CRLF
intact : 1097 CRLF / 1097 LF).

-- Pile (entrée réelle : Hermes-Web.exe) --
AVANT : marqueur 2c9118c ≠ HEAD f5de2ac → reconstruction NATURELLE. Lancement
19:20:37, build 19:20:52 → 19:22:01 (BUILD_ID z7uSnPWiRMn_l9wvQ7KaJ), 19:22:47
pile prête (5 ports), agent branché (copie du mini-service). 7 états capturés
19:23-19:25. Arrêt propre 19:26:20-24 (hermes-ui.ps1 stop : tours clôturés,
composants arrêtés) ; 3 superviseurs (17404, 11196, 4808) tués par taskkill /T /F
— RESTANTS=0, 0 port en écoute.
APRÈS : HEAD inchangé (f5de2ac) = marqueur → marqueur FALSIFIÉ (« falsifie-p4m »,
19:35) pour forcer la reconstruction ; Hermes-Web.exe 19:35:43 :
  19:35:46   « construite sur la revision falsifi et le dossier est en f5de2ac → reconstruction »
  19:35:50   build de production… 19:36:15 OK (25 s), BUILD_ID Lfwl__aky24dSblCWPqo5
             (19:36:11) — POSTÉRIEUR à la modification du source (19:32:13)
  19:36:16   installation du Python portable de l'application (refaite, 20 s)
  19:36:38   « le marqueur des dépendances ment » → réinstallation des dépendances
             python de l'agent (≈ 2 min)
  19:38:44   OK passerelle · 19:38:53 OK agent branché (9140, moteur local)
.next/build-rev = f5de2ac (= HEAD). Page http://127.0.0.1:81/ : HTTP 200,
40 038 octets ; 14 chunks cités, 14/14 → 200 ; chunk principal changé
(1_pqklvz_pnej.js → 29i1bmd2h9bdb.js, 640 775 octets). Empreinte de la structure
NEUVE dans ce chunk : `setBusy:t,setFreedTotal:r,pushToast:n,mountedRef:s}` =
deps déstructurés des wrappers supprimerVersion / nettoyerProjet ; `reqSeqRef`
et `storage:deleteVersion` présents. Pas de drapeau build-echoue.flag.

-- Rendu servi (navigateur 1440x900, clics réels souris) --
Inventaire réel : 3 versions HTML dans « Hors projet » (39 Ko, 0 o récupérable).
Captures AVANT (19:23-19:25, build f5de2ac ancien) et APRÈS (19:41, build P4-m) de
la page Stockage (section[aria-label="Stockage des documents générés"]) et du
dialogue Paramètres entier, 7 états par gestes réels : défaut (page 12 558 car. ·
dialogue 28 652), recherche « a » (1 fichier correspond : 10 152 · 26 246),
recherche sans résultat (8 194 · 24 288), retour par « effacer les filtres » puis
clic en-tête « Hors projet » (12 558 · 28 652), tri par nom au clavier (12 558 ·
28 652, ordre des lignes changé), filtre type HTML (13 400 · 29 494), filtre +
tri par taille (13 400 · 29 494). Comparaison (p4m_dom_compare.py,
p4m-preuve-dom.txt) : 14/14 IDENTIQUES OCTET POUR OCTET — 122/122, 287/287,
84/84, 249/249, 61/61, 226/226, 127/127, 292/292 segments, 0 écart.
Chemins exercés pour de vrai : chargerInventaire (storage:list au montage),
resultatsDuGroupe (filtres), totauxDe (compteurs), finFiltrage, tri.
Chemins NON exercés à l'écran (corps verbatim + preuve par rejeu ; non joués pour
ne rien supprimer) : annulerSuppression, supprimerVersion, nettoyerProjet, état
« service muet » (chien de garde 8 s), écran d'erreur « Réessayer ».

Observations hors périmètre (à part) :
  1. L'en-tête du groupe « Hors projet » ne déplie rien (aria-expanded reste
     false au clic) : hors filtrage, le déroulé exige g.id !== null et ce groupe
     a un id nul (StorageGroupe, l. 433-435 à HEAD) ; ses lignes ne se voient
     que pendant un filtrage. Antérieur, non touché.
  2. eslint : 1 erreur react-hooks/refs antérieure dans StorageBandeau (voir
     plus haut) — le fichier n'était pas propre à HEAD.
  3. Lanceur : « le marqueur des dépendances ment » à chaque démarrage, et cette
     fois réinstallation COMPLÈTE du Python portable + des dépendances de
     l'agent (≈ 3 min 10 s de démarrage) ; agent branché sans casse cette fois.
  4. « Contrôle automatique de l'interface » et « Cause connue » : non re-testés
     cette séance.
""")
    print("p4m-verifs.txt : écrit")
else:
    print("p4m-verifs.txt : déjà écrit — sauté")

# ── couverture-reelle.txt : §31 ──
p_cov = DOCS / "couverture-reelle.txt"
cov = lire_crlf(p_cov)
if cov.count("## 31 ") == 0:
    cov = cov.rstrip("\n") + "\n" + """
## 31 — Séance du 2026-12-03 : P4-m — StorageSection en 6 feuilles de fonction (54 → 11)

Demande (quatrième cible du classement final §27) : StorageSection 54
(src/components/settings/storage-section.tsx, 1014 lignes CRLF) — l'orchestrateur
de la page Paramètres > Stockage : demande d'inventaire (storage:list, chien de
garde 8 s), filtres, compteurs, trois mutations (undo, deleteVersion,
cleanProject) et rendu. Sur les 54 points, 33 venaient des trois mutations, 8 de
la demande d'inventaire, 5 des deux calculs dérivés.

### A. Chirurgie (une passe scriptée, corps CALCULÉS — HEAD découpé, aucun
### renommage, zéro transcription)

`scripts/p4m_storage_section_feuilles.py` : six corps coupés par ancres (lignes
de corps assertées : 23 / 2 / 10 / 31 / 50 / 50), signature et fermeture avalées
(patron P4-h) ; les valeurs de l'orchestrateur passent en deps déstructurés sous
le MÊME NOM (types Dispatch / SetStateAction / RefObject déjà importés), le
useCallback / useMemo d'origine devient un wrapper — tableau de deps INCHANGÉ
(eslint exhaustive-deps muet). Les noms des feuilles diffèrent des consts locales
(une feuille homonyme serait masquée par la const : appel récursif). Six
feuilles : chargerInventaire 8 (demandeInventaire) · resultatsDuGroupe 4
(useCallback à expression : l'ancre avale `),` et la feuille réémet la
parenthèse avant de fermer son `return (`) · totauxDe 4 (useMemo) ·
annulerSuppression 12 (undo) · supprimerVersion 11 (deleteVersion) ·
nettoyerProjet 10 (cleanProject). pushToast, fetchEntries, l'effet de montage,
finFiltrage, les dérivations à CC ≤ 1 et le JSX restent verbatim. Le bandeau
« Découpage en feuilles » reçoit une note P4-m (commentaire). Quatre aborts
d'ancre au dry-run (aucun n'écrit) et 1 erreur tsc TS1005 à la première écriture
(parenthèse non réémise) : fichier remis à HEAD, gabarit corrigé, réécrit —
tsc ×3 propre à la deuxième écriture.

`scripts/preuve_p4m_verbatim.py` : rejeu de la transformation sur f5de2ac
(git show) — fichier livré comparé OCTET PAR OCTET, OK (1014 → 1097 lignes,
1097 CRLF / 1097 LF).

### B. Résultat crapper (--no-coverage ; AVANT = HEAD f5de2ac, arbre propre —
### APRÈS = fichier réel — `p4m-storage-section-{avant,apres}.txt`)

   StorageSection             54 → 11
   StorageGroupe — 28 (max, inchangée) · annulerSuppression 12 · supprimerVersion 11
   nettoyerProjet 10 · chargerInventaire 8 · resultatsDuGroupe 4 · totauxDe 4
   (14 fonctions avant, 20 après) — GROSSIES 0, BAISSES 1, NOUVELLES 6
(`p4m_cliquet.py`, `p4m-cliquet.txt`). Interface entière (`p4m-crap-interface.txt`,
≥ 30 = convention des comptes rendus) : 592 fonctions, 18 au-dessus de 30
(19 après P4-l), max 54 (useChatStream).

### C. Vérification (`p4m-verifs.txt`, `p4m-preuve-dom.txt`)

- tsc ×3 : 0 erreur. eslint : 1 erreur avant comme après, identique et
  antérieure (react-hooks/refs, `finFiltrage(inputRef.current)` dans
  StorageBandeau, l. 384 → 391).
- Vitest : 144/144. Suite autonome : worktree détaché de HEAD 25/38 (12 échecs)
  → livré 24/38 (13 échecs) — 12 noms identiques ; le 13e, agent-resolution,
  est environnemental (EXDEV : renommage de hermes-agent/ de F: vers la temp de
  C:, dossier absent du worktree). Pile arrêtée pour les deux runs.
- Pile relevée par l'entrée réelle (Hermes-Web.exe) : arrêt propre + 3
  superviseurs tués par taskkill /T (RESTANTS=0, 0 port) ; HEAD = marqueur après
  l'édition → marqueur FALSIFIÉ pour reconstruire (25 s), BUILD_ID
  Lfwl__aky24dSblCWPqo5 postérieur au source, 14/14 chunks 200, chunk principal
  changé, empreinte des deps `setBusy:t,setFreedTotal:r,pushToast:n,mountedRef:s`
  lisible dans le chunk. Lanceur : Python portable réinstallé en entier +
  dépendances de l'agent (≈ 3 min 10 s).
- Rendu servi (1440x900, clics réels), 7 états (défaut, recherche avec et sans
  résultat, clic en-tête « Hors projet », tri par nom au clavier, filtre type,
  filtre + tri taille) capturés avant ET après : 14/14 IDENTIQUES OCTET POUR
  OCTET (page + dialogue), 0 écart.
- Chemins NON exercés (corps verbatim + preuve par rejeu ; rien supprimé) :
  undo, deleteVersion, cleanProject, état « service muet », « Réessayer ».
- Observation hors périmètre : l'en-tête « Hors projet » ne déplie rien (id nul
  exigé non nul par le déroulé hors filtrage) — antérieur.
"""
    ecrire_crlf(p_cov, cov)
    print("couverture-reelle.txt : §31 ajoutée")
else:
    print("couverture-reelle.txt : §31 déjà présente — sautée")

# ── README.md ──
p_rd = DOCS / "README.md"
rd = lire_crlf(p_rd)
lignes = rd.split("\n")

i = ligne_unique(lignes, "| `p4l-extension-row-avant.txt` / `-apres.txt`")
lignes.insert(i + 1, "| `p4m-storage-section-avant.txt` / `-apres.txt` / `p4m-crap-interface.txt` / `p4m-cliquet.txt` / `p4m-preuve-verbatim.txt` / `p4m-preuve-dom.txt` / `p4m-dom-{avant,apres}.json` / `p4m-verifs.txt` | P4-m (03/12) — classement crapper du fichier AVANT (HEAD f5de2ac) et APRÈS (StorageSection 54 → 11, feuille max 12) et de l'interface entière (592 fonctions, 18 au-dessus de 30, max 54) ; preuve par rejeu sur git show (octet par octet) ; preuve DOM octet pour octet de la page Stockage et du dialogue Paramètres dans 7 états (défaut, recherche avec/sans résultat, clic en-tête, tri nom, filtre type, filtre + tri taille — JSON capturés avant/après) ; tsc ×3, eslint 1/1 identique et antérieur, Vitest 144/144, suite (12 noms identiques + agent-resolution EXDEV environnemental), pile relevée par Hermes-Web.exe (marqueur falsifié : HEAD = marqueur), rendu servi identique. |")

i = ligne_unique(lignes, "| ExtensionRow (settings/extensions-section.tsx) | 54 | 4 |")
lignes.insert(i + 1, "| StorageSection (settings/storage-section.tsx) | 54 | 11 | 6 feuilles de fonction VERBATIM (annulerSuppression 12 · supprimerVersion 11 · nettoyerProjet 10 · chargerInventaire 8 · resultatsDuGroupe 4 · totauxDe 4 — corps de callbacks, deps déstructurés sous le même nom, wrappers à deps inchangés), état, pushToast, effet de montage et JSX verbatim, preuve par rejeu sur git show — P4-m, 03/12 |")

i = ligne_unique(lignes, "P4-l (2026-12-03, §30 de couverture-reelle.txt) : **ExtensionRow")
lignes[i:i] = """P4-m (2026-12-03, §31 de couverture-reelle.txt) : **StorageSection
54 → 11** (settings/storage-section.tsx) — l'orchestrateur de la page Paramètres >
Stockage ; quatrième cible du classement final §27. Six corps coupés par ancres
(23 / 2 / 10 / 31 / 50 / 50 lignes, comptées) partent en six feuilles de fonction
(chargerInventaire 8 · resultatsDuGroupe 4 · totauxDe 4 · annulerSuppression 12 ·
supprimerVersion 11 · nettoyerProjet 10) : deps déstructurés sous le même nom,
useCallback / useMemo d'origine en wrappers à deps inchangés ; les noms des
feuilles diffèrent des consts locales (feuille homonyme = appel récursif). État,
pushToast, effet de montage, finFiltrage et JSX restent verbatim. Corps CALCULÉS,
preuve par REJEU sur git show, octet par octet (`preuve_p4m_verbatim.py`) ; tsc ×3,
eslint 1 erreur identique et antérieure (react-hooks/refs dans StorageBandeau),
Vitest 144/144, suite 24/38 (12 noms identiques à la référence worktree, plus
agent-resolution EXDEV environnemental), pile relevée par Hermes-Web.exe (HEAD =
marqueur après l'édition → marqueur falsifié pour reconstruire : 25 s, 14/14
chunks 200, BUILD_ID postérieur au source, empreinte des deps lisible dans le
chunk ; Python portable réinstallé en entier par le lanceur), rendu servi
IDENTIQUE OCTET POUR OCTET dans 7 états (14/14 captures, 0 écart). Interface :
592 fonctions, 18 au-dessus de 30, max 54. Quatre aborts d'ancre au dry-run et
1 TS1005 à la première écriture (parenthèse non réémise), corrigés avant livraison.

""".split("\n")

i = ligne_unique(lignes, "Prochaines cibles (classement final du 03/12, après le lot P4 et ses cinq")
j = ligne_unique(lignes, "objectif posé à l'ouverture.")
assert j > i and j - i <= 25, (i, j)
lignes[i:j + 1] = """Prochaines cibles (classement final du 03/12, après le lot P4 et ses six
chantiers de séance — `hausses-p4-classement.txt`, delta contre
`hotspots.json` du 25/11 ; mis à jour après P4-m) : plus aucune fonction de
production au-dessus de CC 100 ; les hooks du chat sont tous sous la barre des
30 (useHermesChat 16 · useChatSocketEvents 10 · useTurnActions 9 ·
useConversations 16), la page d'accueil aussi (26), les six écrans du lot P4
(WebchatSection 75 → 21 · ProviderCard 69 → 4 · ModelPicker 57 → 22 · ModePicker
56 → 18 · AddProviderPanel 37 → 7), le corps du panneau d'artefact (ArtifactBody
78 → 8), l'en-tête du chat (ChatHeader 37 → 8), la feuille « blocs » de la
carte Hermes (AgentMotorBlocs 57 → 1), l'orchestrateur de la page Système
(SystemSection 55 → 2), la carte d'extension (ExtensionRow 54 → 4) et
l'orchestrateur de la page Stockage (StorageSection 54 → 11).
Interface (`p4m-crap-interface.txt`) : 592 fonctions, 18 au-dessus de 30 (19
après P4-l), max 54 ; PLUS AUCUNE HAUSSE depuis l'audit dans l'interface. Par
ordre décroissant : useChatStream 54 · AgentMotorCard 52 · MessageList 47 ·
Composer 45 · Sidebar 44 · VersionPopover 43 · AgentMotorEnTete 43 ·
SingleTabGuard 40 · ModesSection 40. Côté service, hors des registres à 1 depuis
P1, 24 fonctions dépassent 30 (testProviderKey 73 · buildMessageVersionsMethods
73 · createLlmPool 69 · parseModelOptions 68 ; hausses restantes : buildArtifacts
36 → 49, parseModelOptions 66 → 68). La couverture n'est pas mesurée (CRAP = CC²)
— le chantier CRAP atteint son objectif posé à l'ouverture.""".split("\n")

i = ligne_unique(lignes, "  `p4l_extension_row_feuilles.py` + `preuve_p4l_verbatim.py` + `p4l_dom_compare.py`")
assert lignes[i + 4].startswith("  extensions et de ses cartes dans 4 états"), lignes[i + 4]
lignes[i + 5:i + 5] = ["  `p4m_storage_section_feuilles.py` + `preuve_p4m_verbatim.py` + `p4m_cliquet.py` + `p4m_dom_compare.py`",
                       "  (P4-m 03/12 — StorageSection : 6 corps coupés par ancres → 6 feuilles de fonction",
                       "  à deps déstructurés, useCallback / useMemo en wrappers à deps inchangés, preuve",
                       "  par rejeu sur git show ; cliquet fonction par fonction ; comparaison DOM octet",
                       "  pour octet de la page Stockage et du dialogue Paramètres dans 7 états)."]

ecrire_crlf(p_rd, "\n".join(lignes))
print("README.md : 5 insertions")

# ── FORK.md §9 : entrée (149) ──
p_fk = RACINE / "FORK.md"
fk = lire_crlf(p_fk)
lignes = fk.split("\n")
i148 = ligne_unique(lignes, "| 2026-12-03 (148) |")
assert not any(l.startswith("| 2026-12-03 (149) |") for l in lignes)
entree = ("| 2026-12-03 (149) | **P4-m — StorageSection en 6 feuilles de fonction (54 → 11)** (quatrième cible du classement final §27 : l'orchestrateur de la page Paramètres > Stockage, settings/storage-section.tsx — inventaire, "
          "filtres, compteurs, mutations undo/deleteVersion/cleanProject, rendu). **Chirurgie** en une passe scriptée (docs/crap-2026-11/scripts/p4m_storage_section_feuilles.py) : six corps coupés par ancres (23 / 2 / 10 / 31 / 50 / 50 lignes, comptées) deviennent six feuilles de fonction — chargerInventaire 8, resultatsDuGroupe 4, totauxDe 4, "
          "annulerSuppression 12, supprimerVersion 11, nettoyerProjet 10 — deps déstructurés sous le même nom (Dispatch / SetStateAction / RefObject déjà importés), useCallback / useMemo d'origine en wrappers, tableaux de deps INCHANGÉS ; noms des feuilles distincts des consts locales (feuille homonyme = appel récursif) ; état, pushToast, "
          "effet de montage, finFiltrage et JSX restés verbatim. **Corps CALCULÉS** (HEAD découpé, aucun renommage). **Preuve** : preuve_p4m_verbatim.py, rejeu sur f5de2ac (git show) — OCTET PAR OCTET, OK (1014 → 1097 lignes, 100 % CRLF). **Vérifié** : tsc ×3 0 erreur ; eslint 1 erreur avant comme après, identique et antérieure "
          "(react-hooks/refs, StorageBandeau l. 384 → 391) ; Vitest 144/144 ; suite autonome 24/38 — 12 noms identiques à la référence (worktree détaché de HEAD, pile arrêtée) + agent-resolution EXDEV environnemental (renommage F: → C:) ; crapper StorageSection 11, feuille max 12, StorageGroupe 28 inchangée, aucune fonction grossie (p4m_cliquet.py) ; interface 592 fonctions, "
          "18 au-dessus de 30 (≥ 30), max 54 (useChatStream). **Pile** relevée par l'entrée réelle Hermes-Web.exe : arrêt propre + 3 superviseurs tués par taskkill /T (RESTANTS=0, 0 port) ; HEAD = marqueur après l'édition → marqueur FALSIFIÉ pour reconstruire (25 s), 14/14 chunks 200, chunk principal changé, BUILD_ID postérieur au source, empreinte "
          "`setBusy:t,setFreedTotal:r,pushToast:n,mountedRef:s` lisible dans le chunk ; lanceur : Python portable réinstallé en entier + dépendances de l'agent (≈ 3 min). **Rendu servi** 1440x900 clics réels, 7 états capturés AVANT (build 148) et APRÈS (build P4-m) : 14/14 IDENTIQUES OCTET POUR OCTET (page Stockage + dialogue), 0 écart. Chemins NON exercés (verbatim + rejeu, rien "
          "supprimé) : undo, deleteVersion, cleanProject, service muet, Réessayer. Observation hors périmètre : l'en-tête « Hors projet » ne déplie rien (id nul) — antérieur. Incidents : 4 aborts d'ancre au dry-run, 1 TS1005 à la première écriture (parenthèse non réémise), fichier remis à HEAD puis réécrit. Prochaine cible : useChatStream 54 / AgentMotorCard 52. "
          "Ce commit touche une source d'interface : le prochain démarrage du lanceur reconstruit. |")
lignes.insert(i148 + 1, entree)
ecrire_crlf(p_fk, "\n".join(lignes))
print("FORK.md : entrée (149) insérée après (148)")
