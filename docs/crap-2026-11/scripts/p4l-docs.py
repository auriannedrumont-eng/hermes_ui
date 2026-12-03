"""Docs P4-l (03/12) — p4l-verifs.txt, couverture-reelle.txt §30, README, FORK.md (148)."""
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


# ── p4l-verifs.txt ──
p_v = DOCS / "p4l-verifs.txt"
if not p_v.exists():
    ecrire_crlf(p_v, """== P4-l 2026-12-03 — vérifications (tsc, eslint, Vitest, suite, pile, rendus) ==

Troisième cible du classement final : ExtensionRow 54
(src/components/settings/extensions-section.tsx, 318 lignes CRLF) — la carte
d'une extension (dépôt importé ou serveur MCP) de la page Paramètres > Outils &
extensions : bascule, Vérifier, Mettre à jour, Épingler, Retirer (garde
destructive), corps déplié. Découpage en 5 feuilles de module + 1 fonction pure
+ 3 composants feuille, corps VERBATIM découpés du HEAD 2c9118c ; ExtensionRow
garde signature, props, état local, boîte « Retirer ? » et conteneur du corps
déplié (CC 4).
Incident de séance côté code : 1 erreur tsc à la première écriture (TS2322 —
le `tone` renvoyé par libellesExtension s'élargit en string, PastilleTone
attendu) ; fichier remis à HEAD, type de retour explicite posé sur la fonction
pure, réécrit — tsc ×3 propre ensuite.

tsc ×3 (front, mini-service, scripts) : 0 erreur (exit 0 ×3)

-- eslint src/components/settings/extensions-section.tsx --
AVANT (HEAD 2c9118c, arbre propre)  : 0 erreur, 0 avertissement
APRÈS (fichier livré)               : 0 erreur, 0 avertissement

-- Vitest (mini-services/hermes-chat/test) --
Test Files 7 passed (7) — Tests 144 passed (144)

-- Suite autonome (bun scripts/run-tests.ts) --
AVANT (référence du jour, HEAD 2c9118c arbre propre, pile vivante) : 22/38, 1 ignoré, 15 échecs
APRÈS (arbre livré, pile vivante)                                   : 22/38, 1 ignoré, 15 échecs
15 NOMS D'ÉCHECS IDENTIQUES (comparaison d'ensembles : 0 neuf, 0 disparu) :
429-reasons, agent-motor-flow, agent-resolution (EBUSY), agent-starter-core,
gateway-canonique, integration-fixes, origin-guards, pool-ghost-streams (EBUSY),
providers-opencode, providers-wallets, providers-zai-coding, reattach-stream,
render-pipeline, service-token, source-guards. Les 2 EBUSY = fichiers tenus par
la pile vivante (hermes-agent/, db/hermes-chat.sqlite) — pièges connus.

-- crapper (--no-coverage ; p4l-extension-row-{avant,apres}.txt ; cliquet OK) --
   ExtensionRow               54 → 4
   ActionsExtension — 11 (max) · libellesExtension 10 · verifierExtension 9
   mettreAJourExtension 7 · ExtensionEntete · basculerExtension · epinglerExtension 5
   DernieresModifications 4 · retirerExtension 3 · timeAgo 4 (inchangée)
   (2 fonctions avant, 11 après) — GROSSIES 0, BAISSES 1, NOUVELLES 9.
Interface entière (p4l-crap-interface.txt ; « au-dessus de 30 » = ≥ 30,
convention des comptes rendus précédents) : 586 fonctions, 19 au-dessus de 30
(20 après P4-k), max 54 (StorageSection, useChatStream).

-- Preuve --
preuve_p4l_verbatim.py : rejeu de la transformation sur 2c9118c (git show),
fichier livré comparé OCTET PAR OCTET — PREUVE OK (318 → 462 lignes, CRLF
intact : 462 CRLF / 462 LF).

-- Pile (entrée réelle : Hermes-Web.exe) --
Arrêt propre 14:47:09-12 (hermes-ui.ps1 stop : tours clôturés, composants arrêtés),
5 ports fermés ; 1 superviseur survivant (4836) tué par taskkill /T /F —
RESTANTS=0, 5 ports revérifiés libres. Pas de drapeau build-echoue.flag.
Marqueur 8303d87 ≠ HEAD 2c9118c : reconstruction NATURELLE, aucune
falsification. Hermes-Web.exe 14:47:40 :
  14:47:44   « construite sur la révision 8303d87 et le dossier est en 2c9118c → reconstruction »
  14:47:51   build de production… BUILD_ID 1U4zxUOxsX--7wydayQRp (14:48:11) —
             POSTÉRIEUR à la modification du source (14:45:34)
  14:48:16   « le marqueur des dépendances ment » → réinstallation (15 s)
  14:48:32   « l'installation dit ok mais l'import de ruamel.yaml échoue »
  14:48:37   OK mini-service · 14:48:47 OK interface · 14:48:50 OK passerelle
  14:49:20   « l'agent n'a pas répondu en 45 s — ModuleNotFoundError: No module
             named 'dotenv' ; le chat reste éteint ([HERMES_OFFLINE]) »
  = 4e casse dotenv de l'étape dépendances (3 sur 7 démarrages avant celui-ci ;
  8e démarrage observé). Constaté par le site-packages : python_dotenv-1.2.4.dist-info
  présente, dossier dotenv/ ABSENT. Réparation : pip --force-reinstall --no-deps
  python-dotenv==1.2.4, imports PROUVÉS (ruamel.yaml, dotenv, anyio, starlette,
  uvicorn) ; passerelle allumée À LA MAIN à 14:51:00 (PID 14984) avec la commande
  du lanceur (python portable -m hermes_cli.main --profile default gateway run
  --quiet, cwd hermes-agent, HERMES_HOME=data, port 9140) — hors Job Object du
  lanceur ; mini-service.log « agent Hermes détecté sur ws://127.0.0.1:9140/api/ws
  → mode gateway » ; tour réel db/ws-turn-probe.py : deltas + message.complete
  « pong » ; 0 ligne « tour fournisseur » (le tour est passé par la gateway).
.next/build-rev = 2c9118c (= HEAD). Page http://127.0.0.1:81/ : 14 chunks cités,
14/14 → 200 ; chunk principal changé (2wtld4g8le7sc.js → 1_pqklvz_pnej.js,
640 225 octets, 14:47:59). Empreintes de la structure NEUVE dans ce chunk :
`async function pb({ext:e,api:t,toast:r,toggling:n,setToggling:s},a){…`
= basculerExtension (deps déstructurés en signature) ;
`g=async r=>pb({ext:e,api:t,toast:o,toggling:m,setToggling:p},r)` = wrapper
handleToggle ; `statusLabel:k,sub:N}` = retour de libellesExtension.

-- Rendu servi (navigateur 1440x900, clics réels souris) --
La base ne contient AUCUNE extension (table extensions : 0 ligne) : la carte
n'est rendue nulle part. Sonde db/sonde-p4l-extensions.mjs : deux lignes
TEMPORAIRES posées par la socket réelle puis retirées (0 ligne après, vérifié
en lecture seule) — serveur MCP « https://sonde-p4l.local/mcp » (extensions:add
kind=mcp : INSERT seul, handlers/providers-extensions.ts l. 515-529, aucun
réseau) et dépôt « crapper » (unclebob/crapper : API GitHub en LECTURE seule,
repos/commits/tags, INSERT seul ; aucun « Mettre à jour » cliqué, aucun clone).
Captures AVANT (14:40, build 147) et APRÈS (14:52, build P4-l) de la page
Outils & extensions (section du dialogue Paramètres) et du conteneur des deux
cartes, 4 états par clics réels : replie (page 11 323 car. · cartes 6 001),
dépôt déplié (14 871 · 9 549), serveur déplié dépôt replié (12 662 · 7 340),
boîte « Retirer https://sonde-p4l.local/mcp ? » (page 12 662 · boîte 2 491),
fermée par Échap. Comparaison (p4l_dom_compare.py, p4l-preuve-dom.txt) :
8/8 IDENTIQUES OCTET POUR OCTET — 120/120, 62/62, 146/146, 88/88, 137/137,
79/79, 137/137, 10/10 segments, 0 écart (les identifiants Radix eux-mêmes n'ont
pas bougé : même ordre de montage).
État APRÈS seul (p4l-dom-apres-verifier.json, 14:53) : clic réel « Vérifier »
sur la carte dépôt — en vol attrapé à +108 ms (bouton grisé + Loader2), puis la
liste « Dernières modifications » rendue (5 commits, « il y a 7 j ») et le
toast « Vérification faite — Rien à signaler » (capture) : wrapper →
verifierExtension → onCommits → DernieresModifications branche liste, exercés
pour de vrai sur l'API GitHub.
Chemins NON exercés à l'écran (corps verbatim + preuve par rejeu ; non joués
pour ne rien casser ni cloner) : « Mettre à jour » (mettreAJourExtension),
« Épingler » (epinglerExtension), la bascule (basculerExtension), le retrait
confirmé (retirerExtension), l'état « service muet » (chien de garde 8 s).

Observations hors périmètre (à part) :
  1. NOUVELLE : la ligne secondaire d'une carte serveur affiche deux fois
     « serveur ajouté » (description posée par le service = « serveur ajouté »,
     puis typeLabel ajouté parce qu'une description est présente,
     l. 153-154 à HEAD) — antérieur, non touché.
  2. Lanceur : « le marqueur des dépendances ment » à chaque démarrage, et son
     étape de réinstallation casse un paquet une fois sur deux (dotenv cette
     fois) — la passerelle allumée à la main n'est pas dans le Job Object du
     lanceur ; le prochain arrêt la reprend par son marqueur de ligne de commande.
  3. « Contrôle automatique de l'interface » et « Cause connue » : non
     re-testés cette séance.
""")
    print("p4l-verifs.txt : écrit")
else:
    print("p4l-verifs.txt : déjà écrit — sauté")

# ── couverture-reelle.txt : §30 ──
p_cov = DOCS / "couverture-reelle.txt"
cov = lire_crlf(p_cov)
if cov.count("## 30 ") == 0:
    cov = cov.rstrip("\n") + "\n" + """
## 30 — Séance du 2026-12-03 : P4-l — ExtensionRow en 5 feuilles + 1 pure + 3 composants (54 → 4)

Demande (troisième cible du classement final §27) : ExtensionRow 54
(src/components/settings/extensions-section.tsx, 318 lignes CRLF) — la carte
d'une extension de la page Paramètres > Outils & extensions : bascule, Vérifier,
Mettre à jour, Épingler, Retirer sous garde destructive, corps déplié.

### A. Chirurgie (une passe scriptée, corps CALCULÉS — HEAD découpé, aucun
### renommage, zéro transcription)

`scripts/p4l_extension_row_feuilles.py` (gabarits p4c + décisions p4k) : les
cinq handlers (signature et fermeture `};` avalées, lignes de corps assertées :
15 / 22 / 16 / 14 / 9) partent en feuilles de module — basculerExtension 5 ·
verifierExtension 9 · mettreAJourExtension 7 · epinglerExtension 5 ·
retirerExtension 3 — api, toast et setters React en deps déstructurés sous le
MÊME NOM en tête de signature (`Setter<T>`, `ToastFn`) ; les handleX d'origine
deviennent des wrappers d'une ligne, même signature. Les quatre dérivations
(tone, statusLabel, typeLabel, sub — 10 lignes) partent dans la fonction pure
libellesExtension (type de retour explicite : `tone: PastilleTone`), la carte
ne déstructure que tone, statusLabel et sub ; isRepo (CC 1) reste. Trois blocs
JSX coupés ligne à ligne deviennent des composants feuille — ExtensionEntete
(38 lignes, réémet son <div>), ActionsExtension (53 lignes, réémet son <div>),
DernieresModifications (20 lignes, `{isRepo ? … : null}` rendu dans un
fragment) — props du même nom que les variables de la carte ; les commentaires
qui précèdent restent au site d'appel. La boîte « Retirer … ? » et le
conteneur du corps déplié restent dans ExtensionRow (CC 4).
Incident : 1 erreur tsc à la première écriture (TS2322, élargissement de
`tone` en string) — fichier remis à HEAD, type de retour explicite, réécrit.

`scripts/preuve_p4l_verbatim.py` : rejeu de la transformation sur 2c9118c
(git show) — fichier livré comparé OCTET PAR OCTET, OK (318 → 462 lignes).

### B. Résultat crapper (--no-coverage ; AVANT = HEAD 2c9118c, arbre propre —
### APRÈS = fichier réel — `p4l-extension-row-{avant,apres}.txt`)

   ExtensionRow               54 → 4
   ActionsExtension 11 (max) · libellesExtension 10 · verifierExtension 9
   mettreAJourExtension 7 · ExtensionEntete · basculerExtension · epinglerExtension 5
   DernieresModifications 4 · retirerExtension 3 · timeAgo 4 (inchangée)
   (2 fonctions avant, 11 après) — GROSSIES 0, BAISSES 1, NOUVELLES 9
Aucune fonction existante n'a grossi (cliquet `p4l-cliquet.txt`). Interface
entière (`p4l-crap-interface.txt`, ≥ 30 = convention des comptes rendus) : 586
fonctions, 19 au-dessus de 30 (20 après P4-k), max 54 (StorageSection,
useChatStream).

### C. Vérification (`p4l-verifs.txt`, `p4l-preuve-dom.txt`)

- tsc ×3 : 0 erreur. eslint : 0 erreur / 0 avertissement avant comme après.
- Vitest : 144/144. Suite autonome : référence du jour (HEAD, arbre propre,
  pile vivante) 22/38 (15 échecs) → livré 22/38 — 15 NOMS identiques
  (comparaison d'ensembles), dont les 2 EBUSY de la pile vivante.
- Pile relevée par l'entrée réelle (Hermes-Web.exe) : arrêt propre + 1
  superviseur tué par taskkill /T (RESTANTS=0, 5 ports fermés), marqueur
  8303d87 ≠ HEAD → reconstruction NATURELLE, 14/14 chunks 200, chunk principal
  changé, BUILD_ID postérieur à la modification du source, empreintes de
  basculerExtension (deps déstructurés), du wrapper handleToggle et du retour
  de libellesExtension lisibles dans le chunk. Dépendances : marqueur déclaré
  menteur → réinstallation, qui a CASSÉ dotenv (dist-info sans dossier, 4e
  fois) → agent « ModuleNotFoundError » au boot ; réparé par force-reinstall
  ciblé, imports prouvés, passerelle allumée à la main avec la commande du
  lanceur, mode gateway retrouvé, tour réel « pong » par la gateway.
- Rendu servi (1440x900, clics réels) : la base n'a aucune extension — la
  sonde `db/sonde-p4l-extensions.mjs` pose deux lignes temporaires (serveur
  MCP : INSERT seul ; dépôt : API GitHub en lecture seule) et les retire.
  Page Outils & extensions + conteneur des cartes, 4 états (replié, dépôt
  déplié, serveur déplié, boîte « Retirer ? ») : 8/8 IDENTIQUES OCTET POUR
  OCTET avant/après, 0 écart. En supplément après seulement : clic réel
  « Vérifier » → en vol (bouton grisé + Loader2), liste des 5 derniers commits
  et toast « Vérification faite » — verifierExtension et la branche liste de
  DernieresModifications exercées pour de vrai.
- Chemins NON exercés (corps verbatim + preuve par rejeu) : « Mettre à jour »,
  « Épingler », bascule, retrait confirmé, état « service muet ».
- Observation nouvelle hors périmètre : ligne secondaire d'une carte serveur
  en double « serveur ajouté · serveur ajouté » (description du service +
  typeLabel) — antérieur.
"""
    ecrire_crlf(p_cov, cov)
    print("couverture-reelle.txt : §30 ajoutée")
else:
    print("couverture-reelle.txt : §30 déjà présente — sautée")

# ── README.md ──
p_rd = DOCS / "README.md"
rd = lire_crlf(p_rd)
lignes = rd.split("\n")

i = ligne_unique(lignes, "| `p4k-system-section-avant.txt` / `-apres.txt`")
lignes.insert(i + 1, "| `p4l-extension-row-avant.txt` / `-apres.txt` / `p4l-crap-interface.txt` / `p4l-cliquet.txt` / `p4l-preuve-verbatim.txt` / `p4l-preuve-dom.txt` / `p4l-dom-{avant,apres,apres-verifier}.json` / `p4l-verifs.txt` | P4-l (03/12) — classement crapper du fichier AVANT (HEAD 2c9118c) et APRÈS (ExtensionRow 54 → 4, feuille max 11) et de l'interface entière (586 fonctions, 19 au-dessus de 30, max 54) ; cliquet contre p4k (0 grossie) ; preuve par rejeu sur git show (octet par octet) ; preuve DOM octet pour octet de la page Outils & extensions et de ses cartes dans 4 états (replié, dépôt déplié, serveur déplié, boîte « Retirer ? » — deux lignes temporaires posées/retirées par `db/sonde-p4l-extensions.mjs`) ; tsc ×3, eslint 0/0, Vitest 144/144, suite (15 noms identiques, 2 EBUSY pile vivante), pile relevée par Hermes-Web.exe (reconstruction naturelle ; dotenv cassé par l'étape dépendances, réparé), rendu servi identique. |")

i = ligne_unique(lignes, "| SystemSection (settings/system-section.tsx) | 55 | 2 |")
lignes.insert(i + 1, "| ExtensionRow (settings/extensions-section.tsx) | 54 | 4 | 5 feuilles de module VERBATIM (basculerExtension 5 · verifierExtension 9 · mettreAJourExtension 7 · epinglerExtension 5 · retirerExtension 3 — api/toast/setters en deps déstructurés sous le même nom, handlers d'origine en wrappers d'une ligne) + 1 fonction pure (libellesExtension 10 — les quatre dérivations) + 3 composants feuille (ExtensionEntete 5 · ActionsExtension 11 · DernieresModifications 4 — JSX verbatim, ouvrants réémis), boîte « Retirer ? » et conteneur du corps déplié restés dans la carte, preuve par rejeu sur git show — P4-l, 03/12 |")

i = ligne_unique(lignes, "P4-j (2026-12-03, §28 de couverture-reelle.txt) : **AgentMotorBlocs")
lignes[i:i] = """P4-l (2026-12-03, §30 de couverture-reelle.txt) : **ExtensionRow
54 → 4** (settings/extensions-section.tsx) — la carte d'une extension de la
page Paramètres > Outils & extensions ; troisième cible du classement final §27.
Cinq handlers en feuilles de module (basculerExtension 5 · verifierExtension 9 ·
mettreAJourExtension 7 · epinglerExtension 5 · retirerExtension 3) : api, toast
et setters en deps déstructurés sous le même nom, handlers d'origine en
wrappers d'une ligne, même signature ; les quatre dérivations en fonction pure
(libellesExtension 10, type de retour explicite) ; trois blocs JSX en
composants feuille (ExtensionEntete 5 · ActionsExtension 11 ·
DernieresModifications 4 — ouvrants réémis, conteneur d'expression rendu dans un
fragment) ; boîte « Retirer ? » et conteneur du corps déplié restés dans la
carte. Corps CALCULÉS, preuve par REJEU sur git show, octet par octet
(`preuve_p4l_verbatim.py`) ; tsc ×3 (1 TS2322 à la première écriture, fichier
remis à HEAD, type de retour explicite), eslint 0/0, Vitest 144/144, suite
22/38 (15 noms identiques, 2 EBUSY pile vivante), pile relevée par
Hermes-Web.exe (reconstruction naturelle : marqueur ≠ HEAD, 14/14 chunks 200,
BUILD_ID postérieur au source, empreintes de basculerExtension / wrapper /
libellesExtension dans le chunk ; étape dépendances : dotenv CASSÉ, 4e fois —
réparé par force-reinstall ciblé, passerelle allumée à la main, tour réel
« pong » par la gateway). Rendu servi : la base n'a aucune extension — la
sonde `db/sonde-p4l-extensions.mjs` pose deux lignes temporaires (serveur MCP
INSERT seul, dépôt par API GitHub en lecture seule) puis les retire ; page
Outils & extensions + cartes IDENTIQUES OCTET POUR OCTET dans 4 états (8/8, 0
écart) ; clic réel « Vérifier » en supplément (en vol, liste des 5 commits,
toast). Interface : 586 fonctions, 19 au-dessus de 30, max 54.


""".split("\n")

i = ligne_unique(lignes, "Prochaines cibles (classement final du 03/12, après le lot P4 et ses quatre")
j = ligne_unique(lignes, "objectif posé à l'ouverture.")
assert j > i and j - i <= 24, (i, j)
lignes[i:j + 1] = """Prochaines cibles (classement final du 03/12, après le lot P4 et ses cinq
chantiers de séance — `hausses-p4-classement.txt`, delta contre
`hotspots.json` du 25/11 ; mis à jour après P4-l) : plus aucune fonction de
production au-dessus de CC 100 ; les hooks du chat sont tous sous la barre des
30 (useHermesChat 16 · useChatSocketEvents 10 · useTurnActions 9 ·
useConversations 16), la page d'accueil aussi (26), les six écrans du lot P4
(WebchatSection 75 → 21 · ProviderCard 69 → 4 · ModelPicker 57 → 22 · ModePicker
56 → 18 · AddProviderPanel 37 → 7), le corps du panneau d'artefact (ArtifactBody
78 → 8), l'en-tête du chat (ChatHeader 37 → 8), la feuille « blocs » de la
carte Hermes (AgentMotorBlocs 57 → 1), l'orchestrateur de la page Système
(SystemSection 55 → 2) et la carte d'extension (ExtensionRow 54 → 4).
Interface (`p4l-crap-interface.txt`) : 586 fonctions, 19 au-dessus de 30 (20
après P4-k), max 54 ; PLUS AUCUNE HAUSSE depuis l'audit dans l'interface. Par
ordre décroissant : StorageSection 54 · useChatStream 54 · AgentMotorCard 52 ·
MessageList 47 · Composer 45 · Sidebar 44 · VersionPopover 43 ·
AgentMotorEnTete 43 · SingleTabGuard 40 · ModesSection 40. Côté service, hors
des registres à 1 depuis P1, 24 fonctions dépassent 30 (testProviderKey 73 ·
buildMessageVersionsMethods 73 · createLlmPool 69 · parseModelOptions 68 ;
hausses restantes : buildArtifacts 36 → 49, parseModelOptions 66 → 68). La
couverture n'est pas mesurée (CRAP = CC²) — le chantier CRAP atteint son
objectif posé à l'ouverture.""".split("\n")

i = ligne_unique(lignes, "  `p4k_system_section_feuilles.py` + `preuve_p4k_verbatim.py` + `p4k_dom_compare.py`")
assert lignes[i + 4] == "  DOM segment par segment de la page Système et de sa carte application, 3 états).", lignes[i + 4]
assert lignes[i + 5].startswith("- QA DOM de la carte moteur"), lignes[i + 5]
lignes[i + 5:i + 5] = ["  `p4l_extension_row_feuilles.py` + `preuve_p4l_verbatim.py` + `p4l_dom_compare.py`",
                       "  (P4-l 03/12 — ExtensionRow : 5 handlers en feuilles de module à deps déstructurés,",
                       "  1 fonction pure (libellés), 3 blocs JSX en composants feuille, wrappers d'une ligne,",
                       "  preuve par rejeu sur git show ; comparaison DOM octet pour octet de la page Outils &",
                       "  extensions et de ses cartes dans 4 états, sonde `db/sonde-p4l-extensions.mjs`)."]

ecrire_crlf(p_rd, "\n".join(lignes))
print("README.md : 5 insertions")

# ── FORK.md §9 : entrée (148) ──
p_fk = RACINE / "FORK.md"
fk = lire_crlf(p_fk)
lignes = fk.split("\n")
i147 = ligne_unique(lignes, "| 2026-12-03 (147) |")
assert not any(l.startswith("| 2026-12-03 (148) |") for l in lignes)
entree = ("| 2026-12-03 (148) | **P4-l — ExtensionRow en 5 feuilles + 1 pure + 3 composants (54 → 4)** (troisième cible du classement final §27 : la carte d'une extension de la page Paramètres > Outils & extensions, settings/extensions-section.tsx — bascule, Vérifier, Mettre à jour, Épingler, Retirer sous garde). "
          "**Chirurgie** en une passe scriptée (docs/crap-2026-11/scripts/p4l_extension_row_feuilles.py, gabarits p4c + décisions p4k) : cinq handlers en feuilles de module (basculerExtension 5, verifierExtension 9, mettreAJourExtension 7, epinglerExtension 5, retirerExtension 3) — api, toast et setters en deps déstructurés sous le même nom (Setter<T>, ToastFn), handlers d'origine en wrappers d'une ligne, même signature ; "
          "les quatre dérivations en fonction pure libellesExtension 10 (type de retour explicite) ; trois blocs JSX en composants feuille (ExtensionEntete 5, ActionsExtension 11, DernieresModifications 4 — JSX verbatim, ouvrants réémis, conteneur d'expression dans un fragment) ; boîte « Retirer ? » et conteneur du corps déplié restés dans la carte (CC 4). **Corps CALCULÉS** (HEAD découpé, aucun renommage). "
          "**Preuve** : preuve_p4l_verbatim.py, rejeu sur 2c9118c (git show) — OCTET PAR OCTET, OK (318 → 462 lignes). **Vérifié** : tsc ×3 0 erreur (1 TS2322 à la première écriture — fichier remis à HEAD, type de retour explicite) ; eslint 0/0 avant comme après ; Vitest 144/144 ; suite autonome 22/38 — 15 noms identiques à la référence du jour (2 EBUSY pile vivante) ; crapper ExtensionRow 4, feuille max 11, aucune fonction grossie ; interface 586 fonctions, 19 au-dessus de 30 (≥ 30), max 54 (StorageSection, useChatStream). "
          "**Pile** relevée par l'entrée réelle Hermes-Web.exe : arrêt propre + 1 superviseur tué par taskkill /T (RESTANTS=0, 5 ports fermés), marqueur 8303d87 ≠ HEAD → reconstruction NATURELLE, 14/14 chunks 200, chunk principal changé, BUILD_ID postérieur au source, empreintes de basculerExtension (deps déstructurés), du wrapper handleToggle et du retour de libellesExtension dans le chunk ; étape dépendances : dotenv CASSÉ (dist-info sans dossier, 4e fois) → agent sans passerelle au boot ; réparé par force-reinstall ciblé, imports prouvés, passerelle allumée À LA MAIN avec la commande du lanceur, mode gateway retrouvé, tour réel « pong » par la gateway. "
          "**Rendu servi** 1440x900 clics réels : la base n'a aucune extension — la sonde db/sonde-p4l-extensions.mjs pose deux lignes temporaires (serveur MCP : INSERT seul ; dépôt : API GitHub en lecture seule) puis les retire (0 ligne) ; page Outils & extensions + conteneur des cartes IDENTIQUES OCTET POUR OCTET dans 4 états (replié, dépôt déplié, serveur déplié, boîte « Retirer ? ») — 8/8, 0 écart ; clic réel « Vérifier » en supplément (en vol +108 ms, liste des 5 commits, toast). "
          "Chemins NON exercés (verbatim + rejeu) : « Mettre à jour », « Épingler », bascule, retrait confirmé, service muet. Observation nouvelle hors périmètre : ligne secondaire d'une carte serveur en double « serveur ajouté · serveur ajouté » (antérieure). Prochaines cibles : StorageSection 54 / useChatStream 54 / AgentMotorCard 52. Ce commit touche une source d'interface : le prochain démarrage du lanceur reconstruit. |")
lignes.insert(i147 + 1, entree)
ecrire_crlf(p_fk, "\n".join(lignes))
print("FORK.md : entrée (148) insérée après (147)")
