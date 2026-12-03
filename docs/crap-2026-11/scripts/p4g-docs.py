"""Docs P4-g (03/12) — couverture-reelle.txt §24, README, FORK.md (142)."""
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


# ── couverture-reelle.txt : §24 ──
p_cov = DOCS / "couverture-reelle.txt"
cov = lire_crlf(p_cov)
assert cov.count("## 24 ") == 0
cov = cov.rstrip("\n") + "\n" + """
## 24 — Séance du 2026-12-03 : P4-g — ArtifactBody en feuilles (78 → 8)

Demande (première des « hausses hors lot » après P4-f) : ArtifactBody 78
(src/components/chat/artifact-panel.tsx, 954 lignes CRLF) — le corps du panneau
d'artefact : un rendu par type (code, image/SVG, HTML, Markdown, CSV, JSON,
PDF), la génération en cours, l'erreur de rendu, le bandeau d'échec de source,
les bascules Aperçu/Code et Interactif/Miniature, le retour à la ligne, le
diff et le PDF. Grossi de 72 à 78 depuis l'audit (autres chantiers).

### A. Chirurgie (une passe scriptée, corps CALCULÉS — HEAD découpé, aucun
### renommage, zéro transcription)

`scripts/p4g_artifact_body_feuilles.py` :
- UN hook, usePrevSource(diff, versions, artifact) : la ligne useState de
  prevSource, le useMemo prevArtifact et l'effet de chargement du source de la
  version précédente, tous verbatim ; rend [prevSource, setPrevSource] — le
  reset du corps (changement d'artefact ou de version) appelle toujours le
  setter ;
- CINQ composants feuille : ArtifactLiveBody · ArtifactErrorBody (les deux
  retours anticipés, JSX verbatim, racine réémise) · BandeauSource (const
  sourceFailed + retryBanner verbatim, `return retryBanner;`) · ToggleVues
  (const hasPreviewToggle + toggle verbatim, `return toggle;`) · BarreOutils
  (le div d'outils verbatim, racine réémise ; son `{toggle}` devient
  <ToggleVues … />) ;
- NEUF feuilles de fonction : la chaîne `let body = null; if (kind === "html")
  { body = … } else if … else { // code … }` reste verbatim dans
  corpsSelonType (lignes de colle, commentaires de branche), chaque
  EXPRESSION part dans une feuille — corpsHtml · corpsSvg · corpsImage ·
  corpsPdf · corpsMarkdown · corpsCsv · corpsJson · corpsCode — découpée telle
  quelle, seul le `;` de fin d'instruction est retiré par le script (l'expression
  devient `return …;`).

Incident de séance : la première écriture donnait à corpsImage/corpsPdf une
signature en objet alors que la chaîne les appelle avec l'artefact seul — tsc
front l'a pris (TS2345 ×2) ; fichier remis à HEAD, signatures en paramètre
direct. Au dry-run, trois débuts d'ancre avalés sans réémission (ouverture du
useMemo, `const hasPreviewToggle =`, `const toggle = `) ont été repérés à la
relecture des feuilles et corrigés avant toute écriture. Les corps déplacés,
eux, sont découpés programmatiquement.

`scripts/preuve_p4g_verbatim.py` : rejeu de la transformation sur 8d2b70c
(git show) — fichier livré comparé OCTET PAR OCTET, OK (954 → 1155 lignes).

### B. Résultat crapper (--no-coverage ; AVANT = HEAD 8d2b70c, arbre propre —
### APRÈS = fichier réel — `p4g-artifact-panel-{avant,apres}.txt`)

   ArtifactBody                78 → 8
   BarreOutils                 —   13 (feuille, la plus lourde)
   ToggleVues                  —   12
   corpsSelonType              —    8
   corpsMarkdown · usePrevSource — 7 · BandeauSource · corpsHtml 6
   ArtifactLiveBody 5 · corpsCode 5 · corpsCsv 4 · corpsJson 4
   ArtifactErrorBody 3 · corpsSvg 3 · corpsImage 1 · corpsPdf 1
   ArtifactViewerDialog 26 → 26 · ArtifactPanel 23 → 23 (8 fonctions avant, 23 après)
Aucune fonction existante n'a grossi (cliquet, fonction par fonction).

### C. Vérification (`p4g-verifs.txt`)

- tsc ×3 : 0 erreur. eslint : 0 erreur, 5 avertissements antérieurs (imports
  inutilisés, prop fetchVersions, deux variables d'ArtifactPanel) avant comme
  après (worktree détaché) ; aucun avertissement react-hooks neuf.
- Vitest : 144/144. Suite autonome : référence worktree HEAD 24/38 (13
  échecs) → livré 22/38 — 13 noms IDENTIQUES + 2 échecs neufs, environnement
  seulement (EBUSY pile vivante : test-agent-resolution, test-pool-ghost-streams).
- Pile relevée par l'entrée réelle (Hermes-Web.exe) : build production 31 s,
  build-rev 8d2b70c (= HEAD 141), 14/14 chunks 200 sur :81, chunk servi portant
  les clés de props des feuilles (0 dans l'ancien source). L'étape dépendances
  du lanceur a rejoué (« le marqueur ment ») et prouvé ses imports ; au boot,
  « le port 9140 est occupé mais la sonde n'a pas prouvé que c'est NOTRE
  passerelle » = la course documentée : 9140 est tenu par le python-portable du
  dossier (copie du mini-service), mini-service « mode gateway », aucun bandeau
  à l'écran.
- Rendu servi (1440x900, clics réels) sur la conversation « cree un petit jeu »
  (artefact HTML invaders-neon.html, v1, PDF 133 Ko), références capturées sur
  le build 141 avant reconstruction : DOM de la racine du panneau IDENTIQUE
  octet par octet en Interactif (10 857), Miniature (12 107), Code (241 759),
  Code + retour à la ligne (241 811) et au retour Interactif.
- Chemins NON exercés (corps verbatim + preuve par rejeu ; aucun artefact de la
  base ne les réunit) : génération en cours, rendu échoué, bandeau de source,
  diff (aucune version > 1), types svg / image / pdf / markdown / csv / json.
"""
ecrire_crlf(p_cov, cov)
print("couverture-reelle.txt : §24 ajoutée")

# ── README.md ──
p_rd = DOCS / "README.md"
rd = lire_crlf(p_rd)
lignes = rd.split("\n")

i = ligne_unique(lignes, "| `p4f-providers-section-avant.txt` / `-apres.txt` / `p4f-preuve-verbatim.txt` / `p4f-verifs.txt` |")
lignes.insert(i + 1, "| `p4g-artifact-panel-avant.txt` / `-apres.txt` / `p4g-preuve-verbatim.txt` / `p4g-verifs.txt` / `p4g-crap-interface.txt` | P4-g (03/12) — classement crapper du fichier AVANT (HEAD 8d2b70c) et APRÈS (ArtifactBody 78 → 8, BarreOutils 13 max), et passe interface après P4-f + P4-g (548 fonctions, 24 au-dessus de 30, max 57 — ArtifactBody sort des hausses) ; preuve par rejeu sur git show (octet par octet) ; tsc ×3, eslint 0 erreur (5 avertissements antérieurs), Vitest 144/144, suite (13 noms identiques + 2 EBUSY pile vivante), pile relevée par Hermes-Web.exe, rendu servi du panneau d'artefact IDENTIQUE avant/après en 4 états (Interactif, Miniature, Code, Code + wrap). |")

i = ligne_unique(lignes, "| AddProviderPanel (settings/providers-section.tsx) | 37 | 7 |")
lignes.insert(i + 1, "| ArtifactBody (chat/artifact-panel.tsx) | 78 | 8 | 1 hook VERBATIM (usePrevSource 7 : état + useMemo + effet du source précédent) + 5 composants feuille (BarreOutils 13 · ToggleVues 12 · ArtifactLiveBody 5 · BandeauSource 6 · ArtifactErrorBody 3 — JSX verbatim, racines réémis) + 9 feuilles de fonction (corpsSelonType 8 = la chaîne if/else if verbatim, chaque expression en feuille corpsXxx 1-7 — seul le `;` final retiré), setters en props sous le même nom, preuve par rejeu sur git show — P4-g, 03/12 |")

i = ligne_unique(lignes, "P3-c (2026-12-02, §15 de couverture-reelle.txt) : **useChatSocketEvents")
lignes[i:i] = """P4-g (2026-12-03, §24 de couverture-reelle.txt) : **ArtifactBody
78 → 8** (chat/artifact-panel.tsx) — le corps du panneau d'artefact (un rendu
par type, génération en cours, erreur, bandeau de source, bascules, diff,
PDF) ; première des hausses hors lot. Un hook (usePrevSource 7 : l'état, le
useMemo et l'effet du source de la version précédente, verbatim), cinq
composants feuille (BarreOutils 13 · ToggleVues 12 · BandeauSource 6 ·
ArtifactLiveBody 5 · ArtifactErrorBody 3) et neuf feuilles de fonction (la
chaîne if / else if verbatim dans corpsSelonType 8, chaque expression dans
corpsHtml/Svg/Image/Pdf/Markdown/Csv/Json/Code — seul le `;` final retiré par
le script) ; corps CALCULÉS (HEAD découpé), preuve par REJEU sur git show,
octet par octet (`preuve_p4g_verbatim.py`) ; tsc ×3, eslint 0 erreur (5
avertissements antérieurs), Vitest 144/144, suite 22/38 (13 noms identiques + 2
EBUSY pile vivante), pile relevée par Hermes-Web.exe (build 31 s ; 9140 =
course documentée, mini-service « mode gateway », aucun bandeau), rendu servi
IDENTIQUE avant/après sur un artefact HTML réel (Interactif, Miniature, Code,
Code + wrap — DOM octet pour octet, clics réels). Incidents : signatures en
objet de corpsImage/corpsPdf (tsc TS2345 ×2, fichier remis à HEAD) ; trois
débuts d'ancre avalés repérés au dry-run avant écriture.

""".split("\n")

i = ligne_unique(lignes, "Prochaines cibles (classement après le lot P4, mis à jour 03/12 après")
j = ligne_unique(lignes, "le chantier CRAP atteint son objectif posé à l'ouverture.")
assert j > i
lignes[i:j + 1] = """Prochaines cibles (classement après le lot P4, mis à jour 03/12 après
P4-f et P4-g — `lot-p4-classement.txt`, delta contre `hotspots.json` du
25/11) : plus aucune fonction de production au-dessus de CC 100 ; les hooks
du chat sont tous sous la barre des 30 (useHermesChat 16 · useChatSocketEvents
10 · useTurnActions 9), la page d'accueil aussi (26), les cinq écrans du lot
P4 (WebchatSection 75 → 21 · ProviderCard 69 → 4 · ModelPicker 57 → 22 ·
ModePicker 56 → 18 · AddProviderPanel 37 → 7) et le corps du panneau
d'artefact (ArtifactBody 78 → 8). Interface (mesure P4-g, 03/12) : 548
fonctions, 24 au-dessus de 30 (26 après le lot P4), max 57 (AgentMotorBlocs).
Côté service, hors des registres
à 1 depuis P1, 24 fonctions dépassent 30 (testProviderKey 73 ·
buildMessageVersionsMethods 73 · createLlmPool 69 · parseModelOptions 68).
Grossies depuis l'audit, hors lot, restant à traiter : useConversations 42 → 46,
ChatHeader 34 → 37 (P4-h/i). La couverture n'est pas mesurée (CRAP = CC²) —
le chantier CRAP atteint son objectif posé à l'ouverture.""".split("\n")

i = ligne_unique(lignes, "  verbatim découpés du HEAD, ouvrants avalés réémis par les feuilles,")
lignes[i + 2:i + 2] = ["  `p4g_artifact_body_feuilles.py` + `preuve_p4g_verbatim.py` (P4-g 03/12 —",
                       "  ArtifactBody : 1 hook + 5 composants feuille + 9 feuilles de fonction,",
                       "  corps verbatim découpés du HEAD, chaîne if/else if gardée telle et chaque",
                       "  expression en feuille, preuve par rejeu sur git show, octet par octet)."]

ecrire_crlf(p_rd, "\n".join(lignes))
print("README.md : 5 insertions")

# ── FORK.md §9 : entrée (142) ──
p_fk = RACINE / "FORK.md"
fk = lire_crlf(p_fk)
lignes = fk.split("\n")
i141 = ligne_unique(lignes, "| 2026-12-03 (141) |")
assert not any(l.startswith("| 2026-12-03 (142) |") for l in lignes)
entree = ("| 2026-12-03 (142) | **P4-g — ArtifactBody en feuilles (78 → 8)** (première des hausses hors lot : le corps "
          "du panneau d'artefact, chat/artifact-panel.tsx — un rendu par type, génération en cours, erreur de rendu, "
          "bandeau de source, bascules Aperçu/Code et Interactif/Miniature, retour à la ligne, diff, PDF). **Chirurgie** "
          "en une passe scriptée (docs/crap-2026-11/scripts/p4g_artifact_body_feuilles.py) : UN hook (usePrevSource 7 — la "
          "ligne useState de prevSource, le useMemo prevArtifact et l'effet de chargement du source précédent, verbatim, "
          "rend [prevSource, setPrevSource]), CINQ composants feuille (ArtifactLiveBody 5 et ArtifactErrorBody 3 — les deux "
          "retours anticipés ; BandeauSource 6 — consts verbatim + `return retryBanner;` ; ToggleVues 12 — hasPreviewToggle "
          "+ toggle ; BarreOutils 13 — le div d'outils, son `{toggle}` devient <ToggleVues/>) et NEUF feuilles de fonction "
          "(corpsSelonType 8 : la chaîne `let body = null; if … else if … else { // code }` verbatim, lignes de colle et "
          "commentaires de branche compris ; chaque EXPRESSION dans corpsHtml 6 · corpsSvg 3 · corpsImage 1 · corpsPdf 1 · "
          "corpsMarkdown 7 · corpsCsv 4 · corpsJson 4 · corpsCode 5 — découpée telle quelle, seul le `;` final retiré par le "
          "script). **Corps CALCULÉS** (HEAD découpé, aucun renommage — zéro transcription). Incidents : signatures en objet "
          "de corpsImage/corpsPdf alors que la chaîne appelle avec l'artefact seul — tsc l'a pris (TS2345 ×2), fichier remis à "
          "HEAD ; trois débuts d'ancre avalés sans réémission (ouverture du useMemo, `const hasPreviewToggle =`, `const toggle "
          "= `) repérés à la relecture des feuilles au dry-run et corrigés avant toute écriture. **Preuve** : "
          "preuve_p4g_verbatim.py, rejeu sur 8d2b70c (git show) — OCTET PAR OCTET, OK (954 → 1155 lignes). **Vérifié** : "
          "tsc ×3 0 erreur ; eslint 0 erreur, 5 avertissements antérieurs avant comme après (worktree détaché), aucun "
          "react-hooks neuf ; Vitest 144/144 ; suite autonome 22/38 — 13 noms identiques à la référence, 2 neufs = EBUSY pile "
          "vivante ; crapper ArtifactBody 8, BarreOutils 13 max, aucune fonction grossie. **Pile** relevée par l'entrée réelle "
          "Hermes-Web.exe : build production 31 s, build-rev = HEAD, 14/14 chunks 200 sur :81, chunk servi portant les clés "
          "de props des feuilles (0 dans l'ancien source) ; l'étape dépendances a rejoué et prouvé ses imports ; au boot "
          "« le port 9140 est occupé mais la sonde n'a pas prouvé que c'est NOTRE passerelle » = la course documentée (9140 "
          "tenu par le python-portable du dossier, copie du mini-service ; mini-service « mode gateway » ; aucun bandeau à "
          "l'écran). **Rendu servi** 1440x900, clics réels, sur la conversation « cree un petit jeu » (artefact HTML "
          "invaders-neon.html), références capturées sur le build 141 avant reconstruction : DOM de la racine du panneau "
          "IDENTIQUE octet pour octet en Interactif (10 857), Miniature (12 107), Code (241 759), Code + retour à la ligne "
          "(241 811) et au retour — sélecteurs bornés à #artifact-tabpanel après un premier clic « Code » qui avait visé le "
          "sélecteur de mode du compositeur. Chemins NON exercés (corps verbatim + preuve par rejeu, aucun artefact de la base "
          "ne les réunit) : génération en cours, rendu échoué, bandeau de source, diff, types svg/image/pdf/markdown/csv/json. "
          "Reste la file : useConversations 46 · ChatHeader 37. |")
lignes.insert(i141 + 1, entree)
ecrire_crlf(p_fk, "\n".join(lignes))
print("FORK.md : entrée (142) insérée après (141)")
