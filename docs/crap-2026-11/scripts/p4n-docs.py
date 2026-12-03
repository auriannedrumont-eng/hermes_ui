"""Docs P4-n (03/12) — p4n-verifs.txt, couverture-reelle.txt §32, README, FORK.md (150)."""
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


# ── p4n-verifs.txt ──
p_v = DOCS / "p4n-verifs.txt"
if not p_v.exists():
    ecrire_crlf(p_v, """== P4-n 2026-12-03 — vérifications (tsc, eslint, Vitest, suite, pile, tours réels) ==

Cinquième cible du classement final : useChatStream 54
(src/hooks/use-chat-stream.ts, 432 lignes CRLF) — le hook du flux de réponse du
chat : registre des streams en vol, handlers socket stream:* / mode:flow, erreur
persistante du tour, notice de silence (F-31) et vigie « jamais bloqué ».
Découpage en 10 feuilles de fonction, corps VERBATIM découpés du HEAD 9156204 ;
useChatStream garde état, effets et une valeur de retour de même forme (CC 5).
Aucun incident de séance côté code : dry-run valide du premier coup, tsc ×3
propre à la première écriture (comptes de lignes pris sur le fichier par
script, jamais sur la numérotation de la lecture — voir P4-m).

tsc ×3 (front, mini-service, scripts) : 0 erreur (exit 0 ×3)

-- eslint src/hooks/use-chat-stream.ts --
AVANT (HEAD 9156204, fichier en place)  : 5 erreurs, 5 avertissements
APRÈS (fichier livré)                   : 2 erreurs, 5 avertissements
5 avertissements IDENTIQUES et antérieurs (useStreamsRecord, getSocket,
setStallNotice inutilisés ; deps `tick` inutile ; `setTurnError` manquant dans
dismissTurnError). Erreurs « Cannot access refs during render » : 5 → 2 ; les
3 qui disparaissent sont les lectures `.current` de la notice de silence,
désormais dans la feuille noticeDeSilence — le linter ne les voit plus, le
comportement est INCHANGÉ (corps verbatim) : ce n'est pas un correctif. Les 2
qui restent (l. 470) signalent le passage des refs à noticeDeSilence pendant le
rendu. Aucune entrée nouvelle.

-- Vitest (mini-services/hermes-chat/test) --
Test Files 7 passed (7) — Tests 144 passed (144)

-- Suite autonome (bun scripts/run-tests.ts) --
AVANT (référence : worktree détaché de HEAD 9156204, même séance, pile arrêtée) : 25/38, 1 ignoré, 12 échecs
APRÈS (arbre livré, pile arrêtée)                                                  : 24/38, 1 ignoré, 13 échecs
12 NOMS D'ÉCHECS IDENTIQUES ; 1 écart environnemental, identique à P4-m :
agent-resolution (EXDEV, renommage F:\\hermes_web\\hermes-agent vers la temp de C:).
ATTENTION : cette suite DÉTRUIT le Python portable du lanceur —
scripts/test-agent-starter-core.ts (l. 26, 39, 45) écrit son faux portable DANS
desktop/runtime/python-portable puis `rmSync(portDir, { recursive: true, force:
true })`. Voir « Pile ».

-- crapper (--no-coverage ; p4n-use-chat-stream-{avant,apres}.txt ; p4n-cliquet.txt OK) --
   useChatStream              54 → 5
   echouerStream 14 · cloreStream 8 · ajouterEvenementOutil 7 · pousserDeroule 7
   declarerTourMort 5 · noticeDeSilence 5 · poserStatutStream 5 · accumulerDelta 3
   accumulerRaisonnement 3 · ouvrirStream 2
   (1 fonction avant, 11 après) — GROSSIES 0, BAISSES 1, NOUVELLES 10.
Interface entière (p4n-crap-interface.txt ; « au-dessus de 30 » = ≥ 30) :
602 fonctions, 17 au-dessus de 30 (18 après P4-m), max 52 (AgentMotorCard).

-- Preuve --
preuve_p4n_verbatim.py : rejeu de la transformation sur 9156204 (git show),
fichier livré comparé OCTET PAR OCTET — PREUVE OK (432 → 582 lignes, CRLF
intact : 582 CRLF / 582 LF).

-- Pile (entrée réelle : Hermes-Web.exe) --
AVANT : pile levée à 19:38:54 (build P4-m Lfwl__aky24dSblCWPqo5, identique à
HEAD pour use-chat-stream.ts) ; tour AVANT à 20:01. Arrêt propre 20:03:06-11,
3 superviseurs tués (RESTANTS=0, 0 port). Suite autonome lancée deux fois
(arbre livré + worktree de référence). Lancement 20:05:50 : marqueur f5de2ac ≠
HEAD 9156204 → reconstruction NATURELLE, OK build production 20:06:30 (26 s),
BUILD_ID -BecPCMxffg6RancXG3KL (20:06:26), POSTÉRIEUR au source (20:04:09).
PUIS ÉCHEC DU LANCEUR en phase 0 :
  20:06:31   « Python portable : la dernière tentative d'installation a échoué —
             nouvelle tentative au plus tôt dans 1 h (repli : python système) »
  20:06:32   « ✗ pip (module python) — installation des dépendances impossible »
  20:06:33   « création de l'environnement dédié impossible (code 9009) — repli
             sur le python système »
  lanceur-manuel.log : « python.exe : Python was not found; run without arguments
             to install from the Microsoft Store » → « === fin code 1 === »
Pile à terre (0 port), pastille orpheline. CAUSE : desktop/runtime/python-portable
avait DISPARU entre 20:03 et 20:05 — fenêtre des deux runs de la suite autonome ;
scripts/test-agent-starter-core.ts l'efface (rmSync récursif du vrai dossier).
Le drapeau portable-python.flag (19:36:16, moins d'1 h) interdisait la
réinstallation ; le repli « python système » tombe sur l'alias vide du
Microsoft Store. Même chaîne, masquée, en P4-m : le lancement de 19:35 avait
réinstallé le Python portable juste après la suite.
Récupération : portable-python.flag reculé à 10:00 (35 octets, le lanceur le
réécrit), pastille tuée (RESTANTS=0), Hermes-Web.exe 20:15:19 :
  20:15:22-45         Python portable réinstallé (23 s), pip posé
  20:15:46-20:17:21   dépendances de l'agent installées et PROUVÉES par import
  20:17:26            OK mini-service · 20:17:36 OK interface (build 20:06 conservé)
  20:17:39            OK passerelle · 20:17:45 OK agent branché (9140, moteur local)
.next/build-rev = 9156204 (= HEAD ; le build a été fait sur l'arbre modifié,
non commité — limitation connue du marqueur, compensée par l'empreinte
ci-dessous). Page http://127.0.0.1:81/ : HTTP 200, 40 038 octets ; 14 chunks
cités, 14/14 → 200. Empreinte de la structure NEUVE dans 2gcsjzz3pruk7.js
(116 218 octets) : `refreshConversations:t,setMessages:r,setModeFlowLive:s,
setStreamsRecord:n,setTurnError:i` = deps des enveloppes cloreStream /
echouerStream ; `activeIdRef:e,setModeFlowLive:t,runningVoiceRef:r` =
pousserDeroule. Pas de drapeau build-echoue.flag.

-- Tours réels (navigateur 1440x900, gestes réels : frappe puis Entrée) --
Message « Reponds uniquement par le mot pong, sans point, rien d autre. » depuis
l'accueil ; squelette de la page (textes retirés) relevé à +0,1 / 0,2 / 0,4 /
0,7 / 1,2 / 2 / 3 / 4,5 / 6,5 s puis à la fin ; erreurs console collectées.
AVANT 20:01 (build P4-m = HEAD pour ce fichier) : tour 15,5 s ; phase
« attente » (trois points + bouton « Arrêter la génération ») sur les 9
relevés, 2 bulles ; fin : réponse « pong » (bloc Raisonnement, « ≈ 2 jetons »).
APRÈS 20:18 (build P4-n) : tour 12,0 s ; MÊMES phases sur les 9 relevés, 2
bulles ; fin : même réponse. 0 erreur console avant comme après.
Comparaison (p4n_tour_compare.py, p4n-preuve-tour.txt) : bulle utilisateur
IDENTIQUE octet pour octet ; écarts bruts des squelettes de page = 11-12
segments, TOUS des identifiants auto-générés (aria-describedby DndDescribedBy-1
→ -0 ; id radix-_r_1c_ → radix-_r_11_ ; data-panel-resize-handle-id _r_u_ →
_R_gqaudb_) ; après neutralisation : repos, en vol, fin et bulle assistant
IDENTIQUES (squelettes distincts pendant le tour : 2 et 2, 2 communs).
Chemins exercés pour de vrai : ouvrirStream, accumulerDelta,
accumulerRaisonnement (bloc Raisonnement), cloreStream (message persisté +
refreshConversations), noticeDeSilence (rendu, sans silence), bumpActivity.
Conversations de sonde supprimées après chaque tour par le menu ⋯ (ciblées par
titre ; dialogue « Supprimer « Reponds uniquement… » ? ») ; lignes de la barre
latérale 10 → 11 → 10 les deux fois.
Chemins NON exercés à l'écran (corps verbatim + preuve par rejeu) :
poserStatutStream, ajouterEvenementOutil (aucun outil appelé), echouerStream,
pousserDeroule (modes multi-voix), declarerTourMort (silence de 360 s), notice
de silence ≥ 60 s, comparaison a/b.

Observations hors périmètre (à part) :
  1. GRAVE (lanceur / tests) : scripts/test-agent-starter-core.ts efface le
     vrai Python portable à chaque run de la suite (l. 26, 39, 45). Au
     démarrage suivant le lanceur réinstalle (≈ 3 min) — ou, si le drapeau
     portable-python.flag a moins d'1 h, meurt en code 1 (repli python système
     = alias Microsoft Store). Corrections possibles : (a) le test sauvegarde
     et restaure desktop/runtime/python-portable ; (b) pythonCandidates(maison)
     reçoit le dossier du portable en paramètre et le test pointe vers un
     dossier temporaire — recommandée (b). Et appliquer au drapeau du Python
     portable la règle (83) déjà appliquée aux dépendances (horodatage, jamais
     interdit).
  2. eslint : 5 erreurs + 5 avertissements antérieurs dans ce fichier (voir
     plus haut).
  3. « Contrôle automatique de l'interface » et « Cause connue » : non
     re-testés cette séance.
""")
    print("p4n-verifs.txt : écrit")
else:
    print("p4n-verifs.txt : déjà écrit — sauté")

# ── couverture-reelle.txt : §32 ──
p_cov = DOCS / "couverture-reelle.txt"
cov = lire_crlf(p_cov)
if cov.count("## 32 ") == 0:
    cov = cov.rstrip("\n") + "\n" + """
## 32 — Séance du 2026-12-03 : P4-n — useChatStream en 10 feuilles de fonction (54 → 5)

Demande (cinquième cible du classement final §27) : useChatStream 54
(src/hooks/use-chat-stream.ts, 432 lignes CRLF) — le hook du flux de réponse du
chat : registre des streams en vol, handlers socket stream:* / mode:flow, erreur
persistante du tour, notice de silence (F-31) et vigie « jamais bloqué ».

### A. Chirurgie (une passe scriptée, corps CALCULÉS — HEAD découpé, aucun
### renommage, zéro transcription)

`scripts/p4n_use_chat_stream_feuilles.py` : dix corps coupés par ancres (lignes
assertées : 18 / 24 / 22 / 9 / 6 / 9 / 22 / 38 / 33 / 11). Les huit handlers
`const onX = (p: { … }) => { … };` perdent leur corps au profit d'une feuille de
module ; les LIGNES du type du paramètre sont recopiées par le script dans un
alias `PayloadX`, partagé par la feuille et l'enveloppe d'une ligne — même
paramètre, même forme de retour (`StreamApi = ReturnType<typeof useChatStream>`
inchangé pour les trois hooks consommateurs), recréée à chaque rendu comme
avant. Déps déstructurés sous le MÊME NOM (type DepsStream, `Pick` par feuille ;
setters typés par `typeof streamStore.x`). La notice de silence (useMemo, le
commentaire « tick » reste au site d'appel) et le release de la vigie
(setInterval) partent aussi en feuilles. Dix feuilles : noticeDeSilence 5 ·
declarerTourMort 5 · ouvrirStream 2 · accumulerDelta 3 · accumulerRaisonnement 3
· poserStatutStream 5 · ajouterEvenementOutil 7 · cloreStream 8 · echouerStream
14 · pousserDeroule 7. Le hook garde état, effets et valeur de retour (CC 5).
Aucun incident : dry-run valide du premier coup, tsc ×3 propre à la première
écriture.

`scripts/preuve_p4n_verbatim.py` : rejeu sur 9156204 (git show) — fichier livré
comparé OCTET PAR OCTET, OK (432 → 582 lignes, 582 CRLF / 582 LF).

### B. Résultat crapper (--no-coverage ; AVANT = HEAD 9156204, arbre propre —
### APRÈS = fichier réel — `p4n-use-chat-stream-{avant,apres}.txt`)

   useChatStream              54 → 5
   echouerStream 14 · cloreStream 8 · ajouterEvenementOutil 7 · pousserDeroule 7
   declarerTourMort 5 · noticeDeSilence 5 · poserStatutStream 5 · accumulerDelta 3
   accumulerRaisonnement 3 · ouvrirStream 2
   (1 fonction avant, 11 après) — GROSSIES 0, BAISSES 1, NOUVELLES 10
(`p4m_cliquet.py`, `p4n-cliquet.txt`). Interface entière (`p4n-crap-interface.txt`,
≥ 30 = convention des comptes rendus) : 602 fonctions, 17 au-dessus de 30
(18 après P4-m), max 52 (AgentMotorCard).

### C. Vérification (`p4n-verifs.txt`, `p4n-preuve-tour.txt`)

- tsc ×3 : 0 erreur. eslint : 5 avertissements identiques et antérieurs ;
  erreurs « refs pendant le rendu » 5 → 2 (les lectures `.current` vivent dans
  la feuille : le linter ne les voit plus — comportement inchangé, pas un
  correctif), aucune entrée nouvelle.
- Vitest : 144/144. Suite autonome : worktree détaché de HEAD 25/38 (12 échecs)
  → livré 24/38 (13) — 12 noms identiques + agent-resolution EXDEV
  environnemental (comme en P4-m).
- Tours réels (1440x900, frappe + Entrée, message « pong ») AVANT (build P4-m =
  HEAD pour ce fichier) et APRÈS (build P4-n) : mêmes phases (trois points +
  bouton Arrêter, 2 bulles), même réponse, 0 erreur console ; bulle utilisateur
  identique octet pour octet ; squelettes de page identiques après
  neutralisation des identifiants auto-générés (Radix, dnd-kit, poignée de
  redimensionnement). Conversations de sonde supprimées après chaque tour.
- Chemins NON exercés (corps verbatim + preuve par rejeu) : statut global,
  événements d'outil, erreur de stream, déroulé multi-voix, tour mort (360 s),
  notice de silence ≥ 60 s, comparaison a/b.
- INCIDENT HORS PÉRIMÈTRE (lanceur / tests) : la suite autonome efface le vrai
  Python portable (scripts/test-agent-starter-core.ts, rmSync récursif de
  desktop/runtime/python-portable) ; au démarrage suivant le lanceur a refait
  un build (naturel), puis est MORT en phase 0 (drapeau < 1 h → repli python
  système = alias Microsoft Store → code 1). Récupération : drapeau reculé,
  pastille tuée, relance 20:15:19 → Python portable réinstallé, dépendances
  prouvées, pile levée 20:17:45. Correction recommandée : pythonCandidates()
  paramétrable + test sur dossier temporaire ; même règle (83) pour le drapeau
  du Python portable.
"""
    ecrire_crlf(p_cov, cov)
    print("couverture-reelle.txt : §32 ajoutée")
else:
    print("couverture-reelle.txt : §32 déjà présente — sautée")

# ── README.md ──
p_rd = DOCS / "README.md"
rd = lire_crlf(p_rd)
lignes = rd.split("\n")

i = ligne_unique(lignes, "| `p4m-storage-section-avant.txt` / `-apres.txt`")
lignes.insert(i + 1, "| `p4n-use-chat-stream-avant.txt` / `-apres.txt` / `p4n-crap-interface.txt` / `p4n-cliquet.txt` / `p4n-preuve-verbatim.txt` / `p4n-preuve-tour.txt` / `p4n-tour-{avant,apres}.json` / `p4n-verifs.txt` | P4-n (03/12) — classement crapper du fichier AVANT (HEAD 9156204) et APRÈS (useChatStream 54 → 5, feuille max 14) et de l'interface entière (602 fonctions, 17 au-dessus de 30, max 52) ; preuve par rejeu sur git show (octet par octet) ; preuve par DEUX TOURS RÉELS du chat (message « pong », avant/après) : squelettes de page relevés pendant le vol, identiques après neutralisation des identifiants auto-générés, bulle utilisateur identique octet pour octet, 0 erreur console ; tsc ×3, eslint 2 erreurs / 5 avertissements (antérieurs), Vitest 144/144, suite (12 noms identiques + agent-resolution EXDEV), pile relevée par Hermes-Web.exe après l'échec phase 0 du lanceur (Python portable effacé par la suite — cause tracée). |")

i = ligne_unique(lignes, "| StorageSection (settings/storage-section.tsx) | 54 | 11 |")
lignes.insert(i + 1, "| useChatStream (hooks/use-chat-stream.ts) | 54 | 5 | 10 feuilles de fonction VERBATIM (echouerStream 14 · cloreStream 8 · ajouterEvenementOutil 7 · pousserDeroule 7 · declarerTourMort 5 · noticeDeSilence 5 · poserStatutStream 5 · accumulerDelta 3 · accumulerRaisonnement 3 · ouvrirStream 2 — corps des handlers socket stream:* / mode:flow, de la notice de silence et du release de la vigie ; deps déstructurés sous le même nom, enveloppes d'une ligne au même paramètre, types de payload recopiés par le script), état, effets et retour de même forme, preuve par rejeu sur git show — P4-n, 03/12 |")

i = ligne_unique(lignes, "P4-m (2026-12-03, §31 de couverture-reelle.txt) : **StorageSection")
lignes[i:i] = """P4-n (2026-12-03, §32 de couverture-reelle.txt) : **useChatStream
54 → 5** (hooks/use-chat-stream.ts) — le hook du flux de réponse du chat
(registre des streams en vol, handlers socket stream:* / mode:flow, notice de
silence F-31, vigie « jamais bloqué ») ; cinquième cible du classement final
§27. Dix corps coupés par ancres (18 / 24 / 22 / 9 / 6 / 9 / 22 / 38 / 33 / 11
lignes, comptées) partent en dix feuilles de fonction (noticeDeSilence 5 ·
declarerTourMort 5 · ouvrirStream 2 · accumulerDelta 3 · accumulerRaisonnement 3
· poserStatutStream 5 · ajouterEvenementOutil 7 · cloreStream 8 · echouerStream
14 · pousserDeroule 7) : deps déstructurés sous le même nom (DepsStream, Pick
par feuille), chaque handler en enveloppe d'une ligne au même paramètre (les
lignes du type sont recopiées par le script dans un alias PayloadX), tableau de
deps inchangé ; noms des feuilles ≠ consts du hook. Le hook garde état, effets
et une valeur de retour de même forme. Corps CALCULÉS, preuve par REJEU sur git
show, octet par octet (`preuve_p4n_verbatim.py`). **Preuve d'écran par deux
TOURS RÉELS** (message « pong » au chat, avant/après) : mêmes phases (trois
points + bouton Arrêter, 2 bulles), même réponse, 0 erreur console ; bulle
utilisateur identique octet pour octet ; squelettes de page (repos, en vol,
fin) identiques après neutralisation des identifiants auto-générés Radix /
dnd-kit / poignée de redimensionnement (`p4n_tour_compare.py`). tsc ×3, Vitest
144/144, suite 24/38 (12 noms identiques + agent-resolution EXDEV), eslint :
5 avertissements identiques et antérieurs, erreurs 5 → 2 sans entrée nouvelle.
Interface : 602 fonctions, 17 au-dessus de 30, max 52. **Incident hors
périmètre** : la suite autonome efface le Python portable du lanceur
(`scripts/test-agent-starter-core.ts`), le lanceur est mort en phase 0 au
démarrage suivant (repli python système = alias Microsoft Store) — cause
tracée, récupération documentée, correction recommandée dans `p4n-verifs.txt`.

""".split("\n")

i = ligne_unique(lignes, "Prochaines cibles (classement final du 03/12, après le lot P4 et ses six")
j = ligne_unique(lignes, "— le chantier CRAP atteint son objectif posé à l'ouverture.")
assert j > i and j - i <= 25, (i, j)
lignes[i:j + 1] = """Prochaines cibles (classement final du 03/12, après le lot P4 et ses sept
chantiers de séance — `hausses-p4-classement.txt`, delta contre
`hotspots.json` du 25/11 ; mis à jour après P4-n) : plus aucune fonction de
production au-dessus de CC 100 ; les hooks du chat sont tous sous la barre des
30 (useHermesChat 16 · useChatSocketEvents 10 · useTurnActions 9 ·
useConversations 16), le hook du flux de réponse aussi (useChatStream 54 → 5),
la page d'accueil aussi (26), les six écrans du lot P4 (WebchatSection 75 → 21
· ProviderCard 69 → 4 · ModelPicker 57 → 22 · ModePicker 56 → 18 ·
AddProviderPanel 37 → 7), le corps du panneau d'artefact (ArtifactBody 78 → 8),
l'en-tête du chat (ChatHeader 37 → 8), la feuille « blocs » de la carte Hermes
(AgentMotorBlocs 57 → 1), l'orchestrateur de la page Système (SystemSection
55 → 2), la carte d'extension (ExtensionRow 54 → 4) et l'orchestrateur de la
page Stockage (StorageSection 54 → 11).
Interface (`p4n-crap-interface.txt`) : 602 fonctions, 17 au-dessus de 30 (18
après P4-m), max 52 ; PLUS AUCUNE HAUSSE depuis l'audit dans l'interface. Par
ordre décroissant : AgentMotorCard 52 · MessageList 47 · Composer 45 · Sidebar
44 · VersionPopover 43 · AgentMotorEnTete 43 · SingleTabGuard 40 ·
ModesSection 40. Côté service, hors des registres à 1 depuis P1, 24 fonctions
dépassent 30 (testProviderKey 73 · buildMessageVersionsMethods 73 ·
createLlmPool 69 · parseModelOptions 68 ; hausses restantes : buildArtifacts
36 → 49, parseModelOptions 66 → 68). La couverture n'est pas mesurée (CRAP =
CC²) — le chantier CRAP atteint son objectif posé à l'ouverture.""".split("\n")

i = ligne_unique(lignes, "  `p4m_storage_section_feuilles.py` + `preuve_p4m_verbatim.py` + `p4m_cliquet.py` + `p4m_dom_compare.py`")
assert lignes[i + 4].endswith("dans 7 états)."), lignes[i + 4]
lignes[i + 5:i + 5] = ["  `p4n_use_chat_stream_feuilles.py` + `preuve_p4n_verbatim.py` + `p4n_tour_compare.py`",
                       "  (P4-n 03/12 — useChatStream : 10 corps coupés par ancres → 10 feuilles de",
                       "  fonction à deps déstructurés, handlers en enveloppes d'une ligne au même",
                       "  paramètre, preuve par rejeu sur git show ; preuve par deux tours réels du",
                       "  chat, squelettes comparés après neutralisation des identifiants auto-générés)."]

ecrire_crlf(p_rd, "\n".join(lignes))
print("README.md : 5 insertions")

# ── FORK.md §9 : entrée (150) ──
p_fk = RACINE / "FORK.md"
fk = lire_crlf(p_fk)
lignes = fk.split("\n")
i149 = ligne_unique(lignes, "| 2026-12-03 (149) |")
assert not any(l.startswith("| 2026-12-03 (150) |") for l in lignes)
entree = ("| 2026-12-03 (150) | **P4-n — useChatStream en 10 feuilles de fonction (54 → 5)** (cinquième cible du classement final §27 : le hook du flux de réponse du chat, hooks/use-chat-stream.ts — registre des streams en vol, handlers socket stream:* / mode:flow, "
          "notice de silence F-31, vigie « jamais bloqué »). **Chirurgie** en une passe scriptée (docs/crap-2026-11/scripts/p4n_use_chat_stream_feuilles.py) : dix corps coupés par ancres (18 / 24 / 22 / 9 / 6 / 9 / 22 / 38 / 33 / 11 lignes, comptées) deviennent dix feuilles — noticeDeSilence 5, declarerTourMort 5, ouvrirStream 2, accumulerDelta 3, accumulerRaisonnement 3, "
          "poserStatutStream 5, ajouterEvenementOutil 7, cloreStream 8, echouerStream 14, pousserDeroule 7 — deps déstructurés sous le même nom (DepsStream, Pick par feuille), chaque handler en enveloppe d'une ligne au même paramètre (lignes du type recopiées par le script dans un alias PayloadX), tableaux de deps INCHANGÉS ; noms des feuilles distincts des consts du hook ; le hook garde état, effets et une valeur de retour de même forme. "
          "**Corps CALCULÉS** (HEAD découpé, aucun renommage). **Preuve** : preuve_p4n_verbatim.py, rejeu sur 9156204 (git show) — OCTET PAR OCTET, OK (432 → 582 lignes, 100 % CRLF). **Vérifié** : tsc ×3 0 erreur ; eslint 5 avertissements identiques et antérieurs, erreurs « refs pendant le rendu » 5 → 2 sans entrée nouvelle (lectures .current dans la feuille : comportement inchangé, pas un correctif) ; Vitest 144/144 ; "
          "suite autonome 24/38 — 12 noms identiques à la référence (worktree détaché de HEAD, pile arrêtée) + agent-resolution EXDEV environnemental ; crapper useChatStream 5, feuille max 14, aucune fonction grossie ; interface 602 fonctions, 17 au-dessus de 30 (≥ 30), max 52 (AgentMotorCard). **Preuve d'écran par deux TOURS RÉELS** (1440x900, frappe + Entrée, message « pong », avant/après) : mêmes phases (trois points + bouton Arrêter, 2 bulles), même réponse, 0 erreur console ; "
          "bulle utilisateur IDENTIQUE octet pour octet ; squelettes de page (repos, en vol, fin) IDENTIQUES après neutralisation des identifiants auto-générés Radix / dnd-kit / poignée de redimensionnement ; conversations de sonde supprimées après chaque tour (10 → 11 → 10 lignes). **Pile** : marqueur ≠ HEAD → reconstruction NATURELLE (26 s, BUILD_ID -BecPCMxffg6RancXG3KL postérieur au source, 14/14 chunks 200, empreinte des deps "
          "`refreshConversations:t,setMessages:r,setModeFlowLive:s,…` dans 2gcsjzz3pruk7.js) ; PUIS le lanceur est MORT en phase 0 : la suite autonome (scripts/test-agent-starter-core.ts, rmSync récursif) avait effacé le Python portable, le drapeau < 1 h a interdit sa réinstallation et le repli python système est tombé sur l'alias Microsoft Store (code 1) — récupération : drapeau reculé, pastille tuée, relance 20:15:19, Python portable réinstallé, dépendances prouvées, pile levée 20:17:45. "
          "**Incident hors périmètre à corriger** (chantier lanceur/tests séparé) : pythonCandidates() paramétrable + test sur dossier temporaire, et règle (83) pour le drapeau du Python portable. Chemins NON exercés (verbatim + rejeu) : statut global, outils, erreur de stream, déroulé multi-voix, tour mort, notice ≥ 60 s, comparaison a/b. Prochaine cible : AgentMotorCard 52 / MessageList 47. "
          "Ce commit touche une source d'interface : le prochain démarrage du lanceur reconstruit. |")
lignes.insert(i149 + 1, entree)
ecrire_crlf(p_fk, "\n".join(lignes))
print("FORK.md : entrée (150) insérée après (149)")
