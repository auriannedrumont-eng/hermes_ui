"""Docs P4-f (03/12) — couverture-reelle.txt §23, README, FORK.md (141)."""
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


# ── couverture-reelle.txt : §23 ──
p_cov = DOCS / "couverture-reelle.txt"
cov = lire_crlf(p_cov)
assert cov.count("## 23 ") == 0
cov = cov.rstrip("\n") + "\n" + """
## 23 — Séance du 2026-12-03 : P4-f — AddProviderPanel en feuilles (37 → 7)

Demande (suite du lot P4, « hausses hors lot » ensuite) : AddProviderPanel 37
(src/components/settings/providers-section.tsx, 1052 lignes CRLF) — le
panneau d'ajout d'un fournisseur de Paramètres → Fournisseurs : sélecteur du
catalogue ou « Adresse personnalisée », adresse éditable pré-remplie, pied
Annuler / Ajouter. Même fichier que ProviderCard (P4-c).

### A. Chirurgie (une passe scriptée, corps CALCULÉS — HEAD découpé, aucun
### renommage, zéro transcription)

`scripts/p4f_add_provider_panel_feuilles.py` :
- deux feuilles de module : choisirPreset (ex-`pick`, 4) · ajouterFournisseur
  (ex-`handleAdd`, async, 14) — setters React, api, toast et valeurs lues en
  deps explicites sous le MÊME NOM, déstructurés en tête de feuille (le corps
  reste verbatim) ; les handlers d'origine deviennent des wrappers d'une
  ligne ; le type ProviderCatalogEntry rejoint l'import `@/lib/chat-types` ;
- quatre blocs JSX en composants feuille : SelecteurFournisseur ·
  AccrocheFournisseur · ChampAdresseFournisseur · BoutonsAjoutFournisseur —
  props du même nom que les variables du panneau, corps verbatim, rendus dans
  un fragment (aucun nœud DOM ajouté) ; SelecteurFournisseur et
  ChampAdresseFournisseur réémettent le `<Label …>` avalé par leur ancre,
  AccrocheFournisseur le `{selected ? (` ouvrant, BoutonsAjoutFournisseur le
  `<div className="mt-2.5 flex justify-end gap-2">` — DOM rendu identique ;
- la ligne `const zaiSelected = …` (logique d'affichage de l'accroche seule)
  est coupée du panneau et vit dans AccrocheFournisseur, verbatim.

Incident de séance : la première écriture laissait AccrocheFournisseur sans
son `{selected ? (` ouvrant (ancre avalée, corps terminé par un `) : null}`
orphelin) — tsc front l'a pris (TS1381). Fichier remis à HEAD, ouvrant réémis
par la feuille. Les corps déplacés, eux, sont découpés programmatiquement.

`scripts/preuve_p4f_verbatim.py` : rejeu de la transformation sur 2cf2365
(git show) — fichier livré comparé OCTET PAR OCTET, OK (1052 → 1178 lignes).

### B. Résultat crapper (--no-coverage ; AVANT = HEAD 2cf2365, arbre propre —
### APRÈS = fichier réel — `p4f-providers-section-{avant,apres}.txt`)

   AddProviderPanel            37 → 7
   ajouterFournisseur          —   14 (feuille, la plus lourde)
   AccrocheFournisseur         —    6
   choisirPreset · SelecteurFournisseur · ChampAdresseFournisseur ·
   BoutonsAjoutFournisseur     —    4 chacun
   ProviderCard 4 → 4 · ProvidersSection 9 → 9 (16 fonctions avant, 22 après)
Aucune fonction existante n'a grossi (cliquet, fonction par fonction).

### C. Vérification (`p4f-verifs.txt`)

- tsc ×3 : 0 erreur. eslint : 0 erreur, 1 avertissement antérieur (useEffect
  inutilisé, L19) avant comme après (worktree détaché).
- Vitest : 144/144. Suite autonome : référence worktree HEAD 24/38 (13
  échecs) → livré 22/38 — 13 noms IDENTIQUES + 2 échecs neufs, environnement
  seulement (EBUSY pile vivante : test-agent-resolution, test-pool-ghost-streams).
- Pile relevée par l'entrée réelle (Hermes-Web.exe) : build-rev = HEAD, donc
  marqueur FALSIFIÉ pour forcer la reconstruction (un démarrage conforme ne
  rebuild pas) — build production 54 s, build-rev 2cf2365, 14/14 chunks 200
  sur :81, chunk servi portant les clés de props des feuilles (0 dans HEAD).
  Incident d'ENVIRONNEMENT, hors code : l'étape dépendances du lanceur a
  laissé python-dotenv et ruamel.yaml sans dossiers (No module named
  'dotenv', passerelle 9140 à terre, piège documenté) — réparé par
  force-reinstall ciblé, preuve d'import du lanceur OK ; relance : « agent
  branché (9140) — c'est la copie du mini-service », « mode gateway », aucun
  bandeau. L'écart de longueur de l'accueil (61 656 vs 59 874) est la carte
  de la garde mon-onglet (le lanceur ramène l'onglet Brave, le harnais en
  ouvre un second) — pas une régression.
- Rendu servi (1440x900, clics réels + clavier réel), références capturées
  sur le build HEAD avant reconstruction : section Fournisseurs IDENTIQUE
  octet par octet repliée (11 361), dépliée (16 219), panneau seul (4 859) ;
  End → « Adresse personnalisée » : adresse vidée, libellé changé, 0 note,
  « Ajouter » désactivé (4 149 IDENTIQUE) ; frappe « https: » → désactivé,
  URL complète → activé (4 160 IDENTIQUE) ; Home → retour identique ;
  Entrée RÉELLE sur adresse invalide → garde de ajouterFournisseur : toast
  « Adresse requise — Collez l'adresse complète du fournisseur (https://…). »,
  aucun fournisseur créé ; Annuler → repliée identique.
- Chemins NON exercés (corps verbatim + preuve par rejeu, non joués pour ne
  pas muter la configuration) : ajout réel d'un fournisseur, issues
  « Ajout impossible ».
"""
ecrire_crlf(p_cov, cov)
print("couverture-reelle.txt : §23 ajoutée")

# ── README.md : table Contenu, bilan Refactoring, séance, prochaines cibles, scripts ──
p_rd = DOCS / "README.md"
rd = lire_crlf(p_rd)
lignes = rd.split("\n")

i = ligne_unique(lignes, "| `lot-p4-classement.txt` / `lot-p4-crap-{interface,service,outillage}.txt` |")
lignes.insert(i + 1, "| `p4f-providers-section-avant.txt` / `-apres.txt` / `p4f-preuve-verbatim.txt` / `p4f-verifs.txt` | P4-f (03/12) — classement crapper du fichier AVANT (HEAD 2cf2365) et APRÈS (AddProviderPanel 37 → 7, ajouterFournisseur 14 max) ; preuve par rejeu sur git show (octet par octet) ; tsc ×3, eslint 0 erreur (1 avertissement antérieur), Vitest 144/144, suite (13 noms identiques + 2 EBUSY pile vivante), pile relevée par Hermes-Web.exe (python portable réparé après l'étape dépendances), rendu servi (DOM identique avant/après, clics et clavier réels, garde « Adresse requise » exercée). |")

i = ligne_unique(lignes, "| ModePicker (chat/mode-picker.tsx) | 56 | 18 |")
lignes.insert(i + 1, "| AddProviderPanel (settings/providers-section.tsx) | 37 | 7 | 2 feuilles de module VERBATIM (ajouterFournisseur 14 · choisirPreset 4 — api/toast/setters en deps explicites sous le même nom, handlers d'origine en wrappers) + 4 composants feuille (AccrocheFournisseur 6 — emporte la const zaiSelected · SelecteurFournisseur 4 · ChampAdresseFournisseur 4 · BoutonsAjoutFournisseur 4 — JSX verbatim, fragments, ouvrants avalés réémis), preuve par rejeu sur git show — P4-f, 03/12 |")

i = ligne_unique(lignes, "P3-c (2026-12-02, §15 de couverture-reelle.txt) : **useChatSocketEvents")
lignes[i:i] = """P4-f (2026-12-03, §23 de couverture-reelle.txt) : **AddProviderPanel
37 → 7** (settings/providers-section.tsx) — le panneau d'ajout d'un
fournisseur de Paramètres (sélecteur du catalogue, adresse éditable, pied
Annuler / Ajouter). Deux feuilles de module (ajouterFournisseur 14 ·
choisirPreset 4) et quatre blocs JSX en composants feuille
(AccrocheFournisseur 6 — emporte la const zaiSelected · SelecteurFournisseur
4 · ChampAdresseFournisseur 4 · BoutonsAjoutFournisseur 4) ; setters, api et
toast en deps explicites sous le même nom, handlers d'origine réduits à des
wrappers ; corps CALCULÉS (HEAD découpé), preuve par REJEU sur git show,
octet par octet (`preuve_p4f_verbatim.py`) ; tsc ×3, eslint 0 erreur (1
avertissement antérieur), Vitest 144/144, suite 22/38 (13 noms identiques + 2
EBUSY pile vivante), pile relevée par Hermes-Web.exe (marqueur falsifié pour
forcer le build ; python portable réparé après l'étape dépendances du
lanceur, piège documenté), rendu servi IDENTIQUE avant/après (DOM octet pour
octet replié, déplié, personnalisé ; clavier réel End/Home, frappe réelle,
Entrée sur adresse invalide → toast « Adresse requise », rien créé). Incident
: ouvrant `{selected ? (` avalé par l'ancre — tsc l'a pris, fichier remis à
HEAD, ouvrant réémis par la feuille.

""".split("\n")

i = ligne_unique(lignes, "Prochaines cibles (classement après le lot P4, mis à jour 03/12 —")
j = ligne_unique(lignes, "le chantier CRAP atteint son objectif posé à l'ouverture.")
assert j > i
lignes[i:j + 1] = """Prochaines cibles (classement après le lot P4, mis à jour 03/12 après
P4-f — `lot-p4-classement.txt`, delta contre `hotspots.json` du 25/11) :
plus aucune fonction de production au-dessus de CC 100 ; les hooks du chat
sont tous sous la barre des 30 (useHermesChat 16 · useChatSocketEvents 10 ·
useTurnActions 9), la page d'accueil aussi (26), et les cinq écrans du lot
P4 sont traités (WebchatSection 75 → 21 · ProviderCard 69 → 4 · ModelPicker
57 → 22 · ModePicker 56 → 18 · AddProviderPanel 37 → 7). Interface : 527
fonctions, 26 au-dessus de 30, max 78 (ArtifactBody). Côté service, hors des
registres à 1 depuis P1, 24 fonctions dépassent 30 (testProviderKey 73 ·
buildMessageVersionsMethods 73 · createLlmPool 69 · parseModelOptions 68).
Grossies depuis l'audit, hors lot, à traiter en premier : ArtifactBody 72 → 78,
useConversations 42 → 46, ChatHeader 34 → 37 (P4-g/h/i). La couverture n'est
pas mesurée (CRAP = CC²) —
le chantier CRAP atteint son objectif posé à l'ouverture.""".split("\n")

i = ligne_unique(lignes, "  découpés du HEAD, conteneurs rendus dans un fragment, preuve par rejeu).")
lignes[i + 1:i + 1] = ["  `p4f_add_provider_panel_feuilles.py` + `preuve_p4f_verbatim.py` (P4-f 03/12 —",
                       "  AddProviderPanel : 2 feuilles de module + 4 composants feuille, corps",
                       "  verbatim découpés du HEAD, ouvrants avalés réémis par les feuilles,",
                       "  preuve par rejeu sur git show, octet par octet)."]

ecrire_crlf(p_rd, "\n".join(lignes))
print("README.md : 5 insertions")

# ── FORK.md §9 : entrée (141) ──
p_fk = RACINE / "FORK.md"
fk = lire_crlf(p_fk)
lignes = fk.split("\n")
i140 = ligne_unique(lignes, "| 2026-12-03 (140) |")
assert not any(l.startswith("| 2026-12-03 (141) |") for l in lignes)
entree = ("| 2026-12-03 (141) | **P4-f — AddProviderPanel en feuilles (37 → 7)** (suite du lot P4 : le panneau "
          "d'ajout d'un fournisseur de Paramètres → Fournisseurs — sélecteur du catalogue ou « Adresse "
          "personnalisée », adresse éditable, pied Annuler / Ajouter). **Chirurgie** en une passe scriptée "
          "(docs/crap-2026-11/scripts/p4f_add_provider_panel_feuilles.py) : deux feuilles de module "
          "(ajouterFournisseur 14 — ex-handleAdd, async ; choisirPreset 4 — ex-pick ; api, toast, setters et valeurs "
          "lues en deps explicites sous le MÊME NOM, handlers d'origine réduits à des wrappers d'une ligne ; "
          "ProviderCatalogEntry rejoint l'import chat-types) et quatre blocs JSX en composants feuille "
          "(SelecteurFournisseur 4, AccrocheFournisseur 6, ChampAdresseFournisseur 4, BoutonsAjoutFournisseur 4 — "
          "props du même nom, corps verbatim, fragments ; les ouvrants avalés par les ancres sont réémis par les "
          "feuilles : deux <Label>, le `{selected ? (` et le div du pied — aucun nœud DOM ajouté) ; la const "
          "zaiSelected, logique d'affichage de l'accroche seule, est coupée du panneau et vit dans sa feuille. "
          "**Corps CALCULÉS** (HEAD découpé, aucun renommage — zéro transcription). Incident : à la première "
          "écriture l'ouvrant `{selected ? (` restait avalé (corps terminé par un `) : null}` orphelin) — tsc l'a "
          "pris (TS1381), fichier remis à HEAD, ouvrant réémis par la feuille. **Preuve** : preuve_p4f_verbatim.py, "
          "rejeu sur 2cf2365 (git show) — OCTET PAR OCTET, OK (1052 → 1178 lignes). **Vérifié** : tsc ×3 0 erreur ; "
          "eslint 0 erreur, 1 avertissement antérieur avant comme après (worktree détaché) ; Vitest 144/144 ; suite "
          "autonome 22/38 — 13 noms d'échecs identiques à la référence (worktree HEAD, même séance), 2 échecs neufs "
          "= EBUSY pile vivante ; crapper AddProviderPanel 7, ajouterFournisseur 14 max, aucune fonction grossie. "
          "**Pile** relevée par l'entrée réelle Hermes-Web.exe : build-rev = HEAD donc marqueur FALSIFIÉ pour forcer "
          "le build (un démarrage conforme ne reconstruit pas) — build production 54 s, 14/14 chunks 200 sur :81, "
          "chunk servi portant les clés de props des feuilles (0 dans HEAD). Incident d'ENVIRONNEMENT, hors code : "
          "l'étape dépendances du lanceur a laissé python-dotenv et ruamel.yaml sans dossiers dans le python portable "
          "(No module named 'dotenv', passerelle 9140 à terre — piège documenté) ; réparé par force-reinstall ciblé, "
          "preuve d'import du lanceur OK, relance : « agent branché (9140) — c'est la copie du mini-service », mode "
          "gateway, aucun bandeau. L'écart de longueur de l'accueil (61 656 contre 59 874) est la carte de la garde "
          "mon-onglet (onglet Brave ramené par le lanceur + onglet du harnais), pas une régression. **Rendu servi** "
          "1440x900, clics et clavier réels, références capturées sur le build HEAD avant reconstruction : section "
          "Fournisseurs IDENTIQUE octet pour octet repliée (11 361), dépliée (16 219), panneau seul (4 859) ; End → "
          "« Adresse personnalisée » : adresse vidée, libellé changé, 0 note, « Ajouter » désactivé (4 149 identique) ; "
          "frappe « https: » → désactivé, URL complète → activé (4 160 identique) ; Home → retour identique ; Entrée "
          "RÉELLE sur adresse invalide → garde de ajouterFournisseur, toast « Adresse requise — Collez l'adresse "
          "complète du fournisseur (https://…). », aucun fournisseur créé ; Annuler → repliée identique. Chemins NON "
          "exercés (corps verbatim + preuve par rejeu, non joués pour ne pas muter la configuration) : ajout réel "
          "d'un fournisseur, issues « Ajout impossible ». Ce commit touche une source d'interface : le prochain "
          "démarrage du lanceur reconstruit (~1 min). Reste la file des hausses hors lot : ArtifactBody 78 · "
          "useConversations 46 · ChatHeader 37. |")
lignes.insert(i140 + 1, entree)
ecrire_crlf(p_fk, "\n".join(lignes))
print("FORK.md : entrée (141) insérée après (140)")
