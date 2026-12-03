"""Docs P4-q (03/12) — p4q-verifs.txt, couverture-reelle.txt §35, README, FORK.md (154)."""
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


# ── p4q-verifs.txt ──
p_v = DOCS / "p4q-verifs.txt"
if not p_v.exists():
    ecrire_crlf(p_v, r"""== P4-q 2026-12-03 — vérifications (tsc, eslint, Vitest, suite, pile, compositeur servi, envoi réel) ==

Huitième cible du classement final (après P4-p) : Composer 45
(src/components/chat/composer.tsx, 1 057 lignes, LF) — l'orchestrateur de la barre
de saisie : état de la valeur et textarea, brouillons persistants (ajustement
pendant le rendu + cleanup, synchro, focus, debounce, redimensionnement), dictée
(insertText), commandes slash, pièces jointes (hook dédié, antérieur), verdict
d'envoi, jauge de contexte, submit, glisser-déposer (4 handlers inline) et le JSX
(feilles antérieures Recouvrement / Slash / Puces / Saisie / Barre / Alertes /
Pied). Découpage en 6 feuilles, corps VERBATIM découpés du HEAD afcf470 ;
l'orchestrateur garde useComposerAttachments, fileInputRef, permDialogOpen, la
jauge visible, useDictation et le JSX (CC 3).

Décisions de coupe :
  - useSaisie possède value / textareaRef et tout le bloc des brouillons (refs
    créés DANS le hook — leçon P4-o) ET les deux useCallback à deps [] insertText
    / applyPrompt : laissés dans l'orchestrateur, ils lisaient setValue et
    textareaRef depuis un hook → 2 avertissements react-hooks/exhaustive-deps
    NOUVEAUX à la première écriture ; désactivation de lint REFUSÉE, fichier
    remis à HEAD, callbacks descendus dans le hook (renommé useSaisie pour cela) ;
  - les 4 handlers de glisser-déposer inline deviennent des consts nommés dans
    useDepotGlisser (corps des handlers verbatim ; type de l'événement explicite
    ReactDragEvent<HTMLDivElement> — ajout d'un type à l'import react, seule
    ligne d'import touchée) ;
  - useSlash (états slashIndex / slashDismissed / lastSlashToken + ajustement
    pendant le rendu, verbatim), etatEnvoi (pur), useJaugeContexte (le useMemo
    tel quel), envoyer (corps de submit) ; deps déstructurés sous le MÊME NOM.

Incidents de séance (aucun fichier laissé cassé, tsc 0 à chaque écriture) :
  1. assertion de fin de tranche fausse (la tranche brouillon finit à la l. 844
     « }, [value]); », j'avais cité la l. 843) — abort au dry-run ;
  2. relecture du dry-run : setSlashDismissed passé à ComposerSaisie mais son état
     partait dans useSlash sans être retourné — corrigé AVANT écriture ;
  3. première écriture : +2 avertissements exhaustive-deps (voir plus haut) →
     remise à HEAD, callbacks descendus ;
  4. lignes vides doublées par le gabarit (une ligne de marque apporte son saut,
     la tranche le sien) → remise à HEAD, marques collées (jeton vide filtré),
     repli des vides consécutives dans le corps de l'orchestrateur (l'original
     n'en a jamais deux : asserté). Total : trois réécritures, aucune sur un
     fichier à moitié coupé.

tsc ×3 (front, mini-service, scripts) : 0 erreur (exit 0 ×3)

-- eslint src/components/chat/composer.tsx --
AVANT (HEAD afcf470, worktree détaché) : 0 erreur, 1 avertissement
APRÈS (fichier livré)                  : 0 erreur, 1 avertissement
IDENTIQUE et antérieur : « 'setPending' is assigned a value but never used »
(l. 743 → 987). Aucune entrée nouvelle (setters et refs créés dans useSaisie y
restent reconnus stables).

-- Vitest (mini-services/hermes-chat/test) --
Test Files 7 passed (7) — Tests 144 passed (144)

-- Suite autonome (bun scripts/run-tests.ts, pile ARRÊTÉE pour les deux runs) --
AVANT (référence : worktree détaché de HEAD afcf470) : 26/38, 1 ignoré, 11 échecs
APRÈS (arbre livré)                                  : 25/38, 1 ignoré, 12 échecs
11 NOMS D'ÉCHECS IDENTIQUES ; 1 écart environnemental, identique à P4-m/n/o/p :
agent-resolution (EXDEV). Portable intact : 10 966 fichiers.

-- crapper (--no-coverage ; p4q-composer-{avant,apres}.txt ; p4q-cliquet.txt OK) --
   Composer                   45 → 3
   useSaisie 15 · useDepotGlisser 11 · etatEnvoi 7 · useSlash 6 · envoyer 5
   useJaugeContexte 4
   (10 fonctions avant, 16 après) — GROSSIES 0, BAISSES 1, NOUVELLES 6 (crap-delta).
useSaisie 15 = à la limite ~15 : brouillons (8) + insertText (3) + applyPrompt ;
les callbacks y sont pour que eslint reconnaisse setters et refs comme stables.
Interface entière (p4q-crap-interface.txt ; « au-dessus de 30 » = ≥ 30) :
630 fonctions, 14 au-dessus de 30 (15 après P4-p), max 44 (Sidebar).

-- Preuve --
preuve_p4q_verbatim.py : rejeu de la transformation sur afcf470 (git show), fichier
livré comparé OCTET PAR OCTET — PREUVE OK (1 057 → 1 121 lignes, LF intact).

-- Pile (entrée réelle : Hermes-Web.exe) --
AVANT : pile levée à 21:45:40 (build P4-p iAO3da5DupbLyrdgIb3dE = HEAD afcf470
pour src/) ; capture AVANT à 21:56:54. Arrêt propre 21:57:14, RESTANTS=0, 5 ports
fermés. Suite autonome deux fois. Marqueur FALSIFIÉ. Lancement 21:57:51 :
  21:57:59-58:24   build de production (25 s) — BUILD_ID FNq9W9TflxnAHMLoXMsRQ
                   (21:58:20), POSTÉRIEUR au source (21:55:30)
  21:58:31         OK mini-service · 21:58:38 OK interface · 21:58:42 OK passerelle
  21:58:45         Surveillance active
build-rev = afcf470 ; pas de drapeau build-echoue.flag ; page 40 038 octets.
Empreinte du build SERVI : chunk principal 15s1c5fh7qnhl.js (644 014 octets,
sha256 c5854137…) AVANT → 1srbz1673mwf1.js (644 984 octets, sha256 c6978e47…)
APRÈS ; clé des deps de envoyer lisible dans le minifié : `clearAll:` 0 → 4 ; le
chunk servi sur :81 a le MÊME sha256.

-- Rendu servi (navigateur 1440x900 ; même script rejoué AVANT et APRÈS :
   scripts/capture_p4q_compositeur.py) — 7 états, TOUS IDENTIQUES OCTET PAR OCTET --
   repos 10 739 car. · frappe « Bonj » 10 731 (jauge : brouillon compté) ·
   menu slash « / » 19 056 (ouvert : /traduis, /resume, …) · « pl » 10 730
   (fermé) · glisser actif 11 028 (+289 : encart « déposer ici » + anneau) ·
   après glisser 10 739 · final 10 739 (brouillon effacé par touches réelles,
   aucune clé de brouillon dans localStorage). Valeurs, listes d'éléments et
   drapeaux identiques ; 0 erreur console (p4q_compositeur_compare.py,
   p4q-preuve-compositeur.txt).
   NB honnête : la frappe est RÉELLE (fill_input, touches Backspace) ; le
   glisser-déposer est exécuté par événements SYNTHÉTIQUES dragenter / dragleave
   portant un fichier fictif (DataTransfer vide : le handler exige « Files » dans
   types) — les 4 handlers tournent pour de vrai, le geste souris lui-même n'est
   pas rejoué.
Envoi RÉEL depuis le compositeur APRÈS la coupe (capture_p4p_fil.py) : message
« Reponds uniquement par le mot pong… » par frappe + Entrée → réponse « pong »,
0 erreur console, conversation de sonde supprimée (10 → 11 → 10 lignes) :
chemin submit → envoyer exercé (brouillon vidé après acceptation, envoi).
Chemins NON exercés (corps verbatim + preuve par rejeu) : refus d'envoi
(accepte === false), pièces jointes réelles (upload, puces, blocage), drop réel
de fichiers, dictée vocale, réglage fork.context.gauge changé en direct.

Pièges de séance (à retenir) :
  - un hook qui retourne setters / refs vers l'orchestrateur fait crier
    exhaustive-deps sur tout useCallback à deps [] du composant : les callbacks
    concernés descendent dans le hook ;
  - deux marques de gabarit « ligne de marque + ligne vide » donnent DEUX vides
    (la tranche finit déjà par un saut) : lignes de marque consécutives = un vide ;
  - DataTransfer vide : types ne contient pas « Files » — ajouter un File fictif ;
  - fill_input sur le textarea a REMPLACÉ la valeur (« / » puis « pl » → « pl »).

Observations hors périmètre (à part) : setPending inutilisé (antérieur).
""")
    print("p4q-verifs.txt : écrit")
else:
    print("p4q-verifs.txt : déjà écrit — sauté")

# ── couverture-reelle.txt : §35 ──
p_cov = DOCS / "couverture-reelle.txt"
cov = lire_crlf(p_cov)
if cov.count("## 35 ") == 0:
    cov = cov.rstrip("\n") + "\n" + r"""## 35 — Séance du 2026-12-03 : P4-q — Composer en 6 feuilles (45 → 3)

Demande (huitième cible du classement final §27) : Composer 45
(src/components/chat/composer.tsx, 1 057 lignes, LF) — l'orchestrateur de la
barre de saisie : valeur / textarea, brouillons persistants, dictée, commandes
slash, verdict d'envoi, jauge de contexte, submit, glisser-déposer et le JSX.

### A. Chirurgie (une passe scriptée, corps CALCULÉS — HEAD découpé, aucun
### renommage, zéro transcription)

`scripts/p4q_composer_feuilles.py` : le corps du composant (l. 738-1049) pris en
UN bloc (fin de signature → l. 1050), puis TRANCHÉ PAR LIGNES (bordures assertées)
; les 4 handlers inline de glisser-déposer deviennent des consts nommés (corps
verbatim, type ReactDragEvent<HTMLDivElement> ajouté à l'import react). Six
feuilles : useSaisie 15 (valeur, textarea, tout le bloc des brouillons ET les deux
useCallback insertText / applyPrompt — laissés dans l'orchestrateur, ils lisaient
setters et refs depuis un hook : deux avertissements exhaustive-deps nouveaux,
désactivation refusée), useDepotGlisser 11, etatEnvoi 7, useSlash 6, envoyer 5,
useJaugeContexte 4 ; l'orchestrateur garde CC 3. Trois aborts / réécritures
(assertion de fin, setSlashDismissed non retourné — vu au dry-run —, vides
doublées du gabarit), aucun fichier laissé cassé, tsc 0 à chaque écriture.

`scripts/preuve_p4q_verbatim.py` : rejeu sur afcf470 (git show) — fichier livré
comparé OCTET PAR OCTET, OK (1 057 → 1 121 lignes, LF intact).

### B. Résultat crapper (--no-coverage ; AVANT = HEAD afcf470, arbre propre —
### APRÈS = fichier réel — `p4q-composer-{avant,apres}.txt`)

   Composer                   45 → 3
   useSaisie 15 · useDepotGlisser 11 · etatEnvoi 7 · useSlash 6 · envoyer 5
   useJaugeContexte 4
   (10 fonctions avant, 16 après) — GROSSIES 0, BAISSES 1, NOUVELLES 6
(`p4q-cliquet.txt`, crap-delta.py du skill crapper). Interface entière
(`p4q-crap-interface.txt`, ≥ 30 = convention des comptes rendus) : 630 fonctions,
14 au-dessus de 30 (15 après P4-p), max 44 (Sidebar).

### C. Vérification (`p4q-verifs.txt`, `p4q-preuve-compositeur.txt`)

- tsc ×3 : 0 erreur. eslint : 1 avertissement identique et antérieur (setPending),
  aucune entrée nouvelle. Vitest : 144/144. Suite autonome (pile arrêtée) :
  worktree détaché de HEAD 26/38 (11 échecs) → livré 25/38 (12) — 11 noms
  identiques + agent-resolution EXDEV environnemental.
- Rendu servi (1440x900, même script AVANT / APRÈS) : 7 états du compositeur
  IDENTIQUES OCTET PAR OCTET (repos, frappe, menu slash ouvert / fermé, glisser
  actif, retour, brouillon effacé) ; valeurs et drapeaux identiques ; 0 erreur
  console. Frappe réelle ; glisser-déposer par événements synthétiques (dit).
  Envoi RÉEL depuis le compositeur après la coupe : « pong », sonde supprimée.
- Build servi prouvé : chunk principal 15s1c5fh7qnhl → 1srbz1673mwf1 (sha256
  changé, même sha256 servi sur :81), `clearAll:` 0 → 4 dans le minifié, BUILD_ID
  postérieur au source. Non exercés : refus d'envoi, pièces jointes réelles,
  drop réel, dictée, réglage de jauge en direct.
"""
    ecrire_crlf(p_cov, cov)
    print("couverture-reelle.txt : §35 ajoutée")
else:
    print("couverture-reelle.txt : §35 déjà présente — sautée")

# ── README.md ──
p_rd = DOCS / "README.md"
rd = lire_crlf(p_rd)
lignes = rd.split("\n")

i = ligne_unique(lignes, "| `p4p-message-list-avant.txt`")
lignes.insert(i + 1, "| `p4q-composer-avant.txt` / `-apres.txt` / `p4q-crap-interface.txt` / `p4q-cliquet.txt` / `p4q-preuve-verbatim.txt` / `p4q-preuve-compositeur.txt` / `p4q-compositeur-{avant,apres}.json` / `p4q-suite-{avant,apres}.txt` / `p4q-suite-compare.txt` / `p4q-verifs.txt` | P4-q (03/12) — classement crapper du fichier AVANT (HEAD afcf470) et APRÈS (Composer 45 → 3, feuille max 15) et de l'interface entière (630 fonctions, 14 au-dessus de 30, max 44) ; preuve par rejeu sur git show (octet par octet) ; preuve du COMPOSITEUR SERVI par 7 états (repos, frappe, menu slash, glisser-déposer, brouillon effacé) IDENTIQUES octet par octet avant/après + envoi réel « pong » ; build servi prouvé par l'empreinte d'une clé de deps dans le chunk ; tsc ×3, eslint identique à l'avant, Vitest 144/144, suite (11 noms identiques + agent-resolution EXDEV). |")

i = ligne_unique(lignes, "| MessageList (chat/message-list.tsx) | 47 | 5 |")
lignes.insert(i + 1, "| Composer (chat/composer.tsx) | 45 | 3 | 6 feuilles VERBATIM (useSaisie 15 · useDepotGlisser 11 · etatEnvoi 7 · useSlash 6 · envoyer 5 · useJaugeContexte 4 — valeur / textarea / brouillons + les deux useCallback à deps [] dans le même hook (setters et refs reconnus stables par eslint), 4 handlers de glisser-déposer en consts nommés, useMemo de la jauge tel quel, corps de submit), pièces jointes, useDictation et JSX verbatim, preuve par rejeu sur git show — P4-q, 03/12 |")

i = ligne_unique(lignes, "P4-p (2026-12-03, §34 de couverture-reelle.txt) : **MessageList")
lignes[i:i] = r"""P4-q (2026-12-03, §35 de couverture-reelle.txt) : **Composer
45 → 3** (chat/composer.tsx) — l'orchestrateur de la barre de saisie : valeur et
textarea, brouillons persistants (ajustement pendant le rendu + 5 effets), dictée,
commandes slash, verdict d'envoi, jauge de contexte, submit, glisser-déposer ;
huitième cible du classement final §27. Le corps du composant pris en UN bloc puis
tranché par lignes (bordures assertées) part en six feuilles (useSaisie 15 ·
useDepotGlisser 11 · etatEnvoi 7 · useSlash 6 · envoyer 5 · useJaugeContexte 4).
Décision de séance : la première écriture laissait insertText / applyPrompt dans
l'orchestrateur → deux avertissements exhaustive-deps NOUVEAUX (setters et refs
lus depuis un hook) — désactivation refusée, fichier remis à HEAD, callbacks
descendus dans le hook (useSaisie) ; les 4 handlers inline de glisser-déposer
deviennent des consts nommés au type explicite. Corps CALCULÉS, preuve par REJEU
sur git show, octet par octet (`preuve_p4q_verbatim.py`). **Preuve d'écran par le
rendu SERVI** (1440x900, même script AVANT / APRÈS) : 7 états du compositeur
IDENTIQUES OCTET PAR OCTET (repos, frappe « Bonj », menu slash « / » ouvert,
« pl » fermé, glisser actif, retour, brouillon effacé par touches réelles) ;
frappe réelle, glisser-déposer par événements synthétiques (dit) ; envoi RÉEL
après la coupe : « pong » (`p4q_compositeur_compare.py`). Build servi prouvé par
`clearAll:` 0 → 4 dans le chunk minifié et BUILD_ID postérieur au source. tsc ×3,
Vitest 144/144, suite 25/38 (11 noms identiques + agent-resolution EXDEV), eslint
1 avertissement identique et antérieur. Interface : 630 fonctions, 14 au-dessus
de 30, max 44.

""".split("\n")

i = ligne_unique(lignes, "Prochaines cibles (classement final du 03/12, après le lot P4 et ses neuf")
fin_para = "posé à l'ouverture."
j_trouves = [k for k, l in enumerate(lignes) if l.endswith(fin_para)]
assert len(j_trouves) == 1, j_trouves
j = j_trouves[0]
assert j > i and j - i <= 25, (i, j)
lignes[i:j + 1] = r"""Prochaines cibles (classement final du 03/12, après le lot P4 et ses dix
chantiers de séance — `hausses-p4-classement.txt`, delta contre
`hotspots.json` du 25/11 ; mis à jour après P4-q) : plus aucune fonction de
production au-dessus de CC 100 ; les hooks du chat sont tous sous la barre des
30 (useHermesChat 16 · useChatSocketEvents 10 · useTurnActions 9 ·
useConversations 16), le hook du flux de réponse aussi (useChatStream 54 → 5),
le fil de conversation aussi (MessageList 47 → 5), la barre de saisie aussi
(Composer 45 → 3), la page d'accueil aussi (26), les six écrans du lot P4
(WebchatSection 75 → 21 · ProviderCard 69 → 4 · ModelPicker 57 → 22 ·
ModePicker 56 → 18 · AddProviderPanel 37 → 7), le corps du panneau d'artefact
(ArtifactBody 78 → 8), l'en-tête du chat (ChatHeader 37 → 8), la feuille
« blocs » de la carte Hermes (AgentMotorBlocs 57 → 1) et son orchestrateur
(AgentMotorCard 52 → 4), l'orchestrateur de la page Système (SystemSection
55 → 2), la carte d'extension (ExtensionRow 54 → 4) et l'orchestrateur de la
page Stockage (StorageSection 54 → 11).
Interface (`p4q-crap-interface.txt`) : 630 fonctions, 14 au-dessus de 30 (15
après P4-p), max 44 ; PLUS AUCUNE HAUSSE depuis l'audit dans l'interface. Par
ordre décroissant : Sidebar 44 · VersionPopover 43 · AgentMotorEnTete 43 ·
ModesSection 40 · SingleTabGuard 40. Côté service, hors des registres à 1
depuis P1, 24 fonctions dépassent 30 (testProviderKey 73 ·
buildMessageVersionsMethods 73 · createLlmPool 69 · parseModelOptions 68 ;
hausses restantes : buildArtifacts 36 → 49, parseModelOptions 66 → 68). La
couverture n'est pas mesurée (CRAP = CC²) — le chantier CRAP atteint son objectif
posé à l'ouverture.""".split("\n")

i = ligne_unique(lignes, "  `p4p_message_list_feuilles.py`")
assert lignes[i + 4].endswith("identifiants auto-générés)."), lignes[i + 4]
lignes[i + 5:i + 5] = ["  `p4q_composer_feuilles.py` + `preuve_p4q_verbatim.py` + `p4q_compositeur_compare.py` +",
                       "  `capture_p4q_compositeur.py` (P4-q 03/12 — Composer : corps du composant pris en un bloc,",
                       "  tranché par lignes → 6 feuilles, callbacks à deps [] descendus dans le hook des setters,",
                       "  handlers de glisser-déposer en consts nommés ; preuve par rejeu sur git show ; preuve du",
                       "  compositeur servi par 7 états identiques octet par octet + envoi réel « pong »)."]

ecrire_crlf(p_rd, "\n".join(lignes))
print("README.md : 4 insertions/remplacements")

# ── FORK.md §9 : entrée (154) ──
p_fk = RACINE / "FORK.md"
fk = lire_crlf(p_fk)
lignes = fk.split("\n")
i153 = ligne_unique(lignes, "| 2026-12-03 (153) |")
assert not any(l.startswith("| 2026-12-03 (154) |") for l in lignes)
entree = ("| 2026-12-03 (154) | **P4-q — Composer en 6 feuilles (45 → 3)** (huitième cible du classement final §27 : l'orchestrateur de la barre de saisie, chat/composer.tsx — valeur et textarea, brouillons persistants, dictée, commandes slash, verdict d'envoi, jauge de contexte, submit, glisser-déposer, JSX). "
          "**Chirurgie** en une passe scriptée (docs/crap-2026-11/scripts/p4q_composer_feuilles.py) : le corps du composant (l. 738-1049) pris en UN bloc puis TRANCHÉ PAR LIGNES (bordures assertées) devient six feuilles — useSaisie 15, useDepotGlisser 11, etatEnvoi 7, useSlash 6, envoyer 5, useJaugeContexte 4 — deps déstructurés sous le même nom ; les refs restent créés DANS leur hook ; les 4 handlers inline de glisser-déposer deviennent des consts nommés au type explicite ReactDragEvent<HTMLDivElement> (un type ajouté à l'import react, seule ligne d'import touchée) ; useMemo de la jauge verbatim ; l'orchestrateur garde CC 3. **Décision de séance** : la première écriture laissait insertText / applyPrompt (useCallback à deps []) dans l'orchestrateur → deux avertissements react-hooks/exhaustive-deps NOUVEAUX (setValue et textareaRef lus depuis un hook) — désactivation de lint REFUSÉE, fichier remis à HEAD, callbacks descendus dans le hook (renommé useSaisie) ; trois réécritures en tout (assertion de fin, setSlashDismissed non retourné vu au dry-run, vides doublées du gabarit), aucun fichier laissé cassé. "
          "**Corps CALCULÉS** (HEAD découpé, aucun renommage). **Preuve** : preuve_p4q_verbatim.py, rejeu sur afcf470 (git show) — OCTET PAR OCTET, OK (1 057 → 1 121 lignes, LF intact). **Vérifié** : tsc ×3 0 erreur ; eslint 1 avertissement IDENTIQUE et antérieur (setPending), aucune entrée nouvelle ; Vitest 144/144 ; suite autonome 25/38 pile arrêtée — 11 noms identiques à la référence (worktree détaché de HEAD 26/38) + agent-resolution EXDEV environnemental ; crapper Composer 3, feuille max 15 (useSaisie : brouillons + les deux callbacks), aucune fonction grossie ; interface 630 fonctions, 14 au-dessus de 30 (≥ 30), max 44 (Sidebar). "
          "**Preuve d'écran par le rendu SERVI** (1440x900, même script AVANT / APRÈS) : 7 états du compositeur IDENTIQUES OCTET PAR OCTET (repos 10 739 car., frappe « Bonj », menu slash « / » ouvert 19 056, « pl » fermé, glisser actif 11 028, retour, brouillon effacé par touches réelles — aucune clé localStorage) ; valeurs et drapeaux identiques, 0 erreur console ; frappe RÉELLE, glisser-déposer par événements SYNTHÉTIQUES portant un fichier fictif (dit). Envoi RÉEL depuis le compositeur après la coupe : « pong », sonde supprimée (10 → 11 → 10). **Pile** : marqueur FALSIFIÉ → build 25 s, BUILD_ID FNq9W9TflxnAHMLoXMsRQ postérieur au source, pile levée 21:58:45 ; chunk principal 15s1c5fh7qnhl → 1srbz1673mwf1 (sha256 changé, même sha256 servi sur :81), `clearAll:` 0 → 4 dans le minifié. Chemins NON exercés (verbatim + rejeu) : refus d'envoi, pièces jointes réelles, drop réel, dictée, réglage de jauge en direct. "
          "Détail : docs/crap-2026-11/p4q-verifs.txt. Prochaine cible : Sidebar 44 / VersionPopover 43. "
          "Ce commit touche une source d'interface : le prochain démarrage du lanceur reconstruit. |")
lignes.insert(i153 + 1, entree)
ecrire_crlf(p_fk, "\n".join(lignes))
print("FORK.md : entrée (154) insérée après (153)")
