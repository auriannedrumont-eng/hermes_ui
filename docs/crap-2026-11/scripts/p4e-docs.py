"""Docs P4-e (03/12) — couverture-reelle.txt §21, README, FORK.md (139)."""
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


# ── couverture-reelle.txt : §21 ──
p_cov = DOCS / "couverture-reelle.txt"
cov = lire_crlf(p_cov)
assert cov.count("## 21 ") == 0
cov = cov.rstrip("\n") + "\n" + """
## 21 — Séance du 2026-12-03 : P4-e — ModePicker en feuilles (56 → 18)

Demande (suite de P4-d, lot « termine tous les chantiers ») : ModePicker 56
(src/components/chat/mode-picker.tsx, 593 lignes CRLF) — le sélecteur de
modes du compositeur : listbox des 7 modes et son clavier APG, bornes du mode
(tours, parallèle, membres, reprises, débat préalable), modèle du mode,
« qui travaille » et le modèle de chaque voix.

### A. Chirurgie (une passe scriptée, corps CALCULÉS — HEAD découpé, aucun
### renommage, zéro transcription)

`scripts/p4e_mode_picker_feuilles.py` :
- une feuille pure : configEffective — le callback du useMemo `current`
  (tableau de deps INCHANGÉ), paramètre `config` sous le même nom ;
- quatre composants feuille (blocs JSX coupés ligne à ligne, rendus tels
  quels — DOM identique) : ListeModes (la listbox et son clavier) ·
  BornesMode · ModeleDuMode · QuiTravaille — props du même nom que les
  variables du composant ; les trois derniers sont des conteneurs
  d'expression `{cond ? … : null}`, rendus dans un fragment (aucun nœud) ;
- restent dans ModePicker : le déclencheur (PopoverTrigger asChild, ref) et
  les handlers d'état (patch, setVoiceModel, setModeModel, switchTo).

Incident de séance : la première écriture rendait les conteneurs nus dans
`return ( … )` — 38 erreurs de syntaxe, vues par tsc ; fichier remis à HEAD,
fragment ajouté. Deux autres défauts de gabarit rattrapés au dry-run avant
toute écriture (ancres à backslash littéral, ligne vide L404 à avaler).

`scripts/preuve_p4e_verbatim.py` : rejeu de la transformation sur d0a6121
(git show) — fichier livré comparé OCTET PAR OCTET, OK (593 → 708 lignes).

### B. Résultat crapper (--no-coverage ; AVANT = HEAD d0a6121, arbre propre —
### APRÈS = fichier réel — `p4e-mode-picker-{avant,apres}.txt`)

   ModePicker               56 → 18
   ListeModes               —   12 (feuille, la plus lourde)
   QuiTravaille             —   10
   configEffective          —    9
   BornesMode               —    7
   ModeleDuMode             —    5
   modeModelDefaults 7 · voicesDefaults 7 · SwitchMini 3 · Stepper 1 — inchangées
Aucune fonction existante n'a grossi (cliquet).

### C. Vérification (`p4e-verifs.txt`)

- tsc ×3 : 0 erreur. eslint : 0 problème avant comme après (worktree détaché).
- Vitest : 144/144. Suite autonome : 22/38 — les 13 noms d'échecs de la
  référence (worktree HEAD, même séance) identiques ; 2 échecs neufs = EBUSY
  pile vivante.
- Pile relevée par l'entrée réelle (Hermes-Web.exe) : build production 28 s,
  build-rev d0a6121, 14/14 chunks 200 sur :81, chunk servi portant les clés
  de props des feuilles (0 dans HEAD) ; l'avertissement 9140 au boot est la
  course documentée (PID = python-portable du dossier, « mode gateway »),
  aucun bandeau. Aucun incident dotenv ce démarrage.
- Rendu servi (1440x900, clics réels) : DOM du popover IDENTIQUE octet par
  octet avant/après en mode Chat (14 600 caractères) comme en mode Débat
  (23 540) ; « + »/« − » des tours (3 → 4 → 3), interrupteur parallèle
  off/on, liste de modèles d'une voix ouverte/repliée, Fermer/Voir des voix,
  retour à Chat, Échap ferme. Tout revenu à l'état initial.
- Chemins NON exercés (corps verbatim + preuve par rejeu) : modes Conseil et
  Auto, choix effectif d'un modèle (voix ou mode : mute la config), clavier
  de la listbox.
"""
ecrire_crlf(p_cov, cov)
print("couverture-reelle.txt : §21 ajoutée")

# ── README.md ──
p_rd = DOCS / "README.md"
rd = lire_crlf(p_rd)
lignes = rd.split("\n")

i = ligne_unique(lignes, "| `p4d-model-picker-avant.txt` / `-apres.txt` / `p4d-preuve-verbatim.txt` / `p4d-verifs.txt` |")
lignes.insert(i + 1, "| `p4e-mode-picker-avant.txt` / `-apres.txt` / `p4e-preuve-verbatim.txt` / `p4e-verifs.txt` | P4-e (03/12) — classement crapper du fichier AVANT (HEAD d0a6121) et APRÈS (ModePicker 56 → 18, ListeModes 12 max) ; preuve par rejeu sur git show (octet par octet) ; tsc ×3, eslint 0/0, Vitest 144/144, suite (13 noms identiques + 2 EBUSY pile vivante), pile relevée par Hermes-Web.exe, rendu servi (DOM du popover identique avant/après en modes Chat et Débat, clics réels). |")

i = ligne_unique(lignes, "| ModelPicker (chat/model-picker.tsx) | 57 | 22 |")
lignes.insert(i + 1, "| ModePicker (chat/mode-picker.tsx) | 56 | 18 | 1 feuille pure VERBATIM (configEffective 9 — callback du useMemo, deps inchangées) + 4 composants feuille (ListeModes 12 · QuiTravaille 10 · BornesMode 7 · ModeleDuMode 5 — blocs JSX entiers, conteneurs rendus dans un fragment), déclencheur asChild et handlers d'état laissés en place, preuve par rejeu sur git show — P4-e, 03/12 |")

i = ligne_unique(lignes, "P3-c (2026-12-02, §15 de couverture-reelle.txt)")
lignes[i:i] = """P4-e (2026-12-03, §21 de couverture-reelle.txt) : **ModePicker
56 → 18** (chat/mode-picker.tsx) — le sélecteur de modes du compositeur. Une
feuille pure (configEffective 9) et quatre composants feuille (ListeModes 12
· QuiTravaille 10 · BornesMode 7 · ModeleDuMode 5, blocs JSX entiers rendus
dans un fragment) ; déclencheur `asChild` et handlers d'état laissés en
place ; corps CALCULÉS (HEAD découpé), preuve par REJEU sur git show, octet
par octet (`preuve_p4e_verbatim.py`) ; tsc ×3, eslint 0/0, Vitest 144/144,
suite 22/38 (13 noms identiques + 2 EBUSY pile vivante), pile relevée par
Hermes-Web.exe (build 28 s, aucun incident), rendu servi IDENTIQUE
avant/après (DOM du popover en modes Chat et Débat, clics réels : compteur,
interrupteur, liste de modèles d'une voix, Fermer/Voir, retour à Chat).
""".split("\n")

i = ligne_unique(lignes, "depuis P4-b · ProviderCard 4 depuis P4-c · ModelPicker 22 depuis P4-d ;")
assert lignes[i + 1].startswith("reste ModePicker 56), traités dans la même")
lignes[i:i + 2] = ["depuis P4-b · ProviderCard 4 depuis P4-c · ModelPicker 22 depuis P4-d ·",
                   "ModePicker 18 depuis P4-e), traités dans la même"]

i = ligne_unique(lignes, "  découpés du HEAD, blocs JSX entiers, preuve par rejeu sur git show).")
lignes[i + 1:i + 1] = ["  `p4e_mode_picker_feuilles.py` + `preuve_p4e_verbatim.py` (P4-e 03/12 —",
                       "  ModePicker : 1 feuille pure + 4 composants feuille, corps verbatim",
                       "  découpés du HEAD, conteneurs rendus dans un fragment, preuve par rejeu)."]

ecrire_crlf(p_rd, "\n".join(lignes))
print("README.md : 5 insertions")

# ── FORK.md §9 : entrée (139) ──
p_fk = RACINE / "FORK.md"
fk = lire_crlf(p_fk)
lignes = fk.split("\n")
i138 = ligne_unique(lignes, "| 2026-12-03 (138) |")
assert not any(l.startswith("| 2026-12-03 (139) |") for l in lignes)
entree = ("| 2026-12-03 (139) | **P4-e — ModePicker en feuilles (56 → 18)** (suite de P4-d : le sélecteur de "
          "modes du compositeur — listbox des 7 modes et son clavier APG, bornes du mode, modèle du mode, "
          "« qui travaille » et le modèle de chaque voix). **Chirurgie** en une passe scriptée "
          "(docs/crap-2026-11/scripts/p4e_mode_picker_feuilles.py) : une feuille pure (configEffective 9 — "
          "callback du useMemo current, deps inchangées) et quatre composants feuille (ListeModes 12, "
          "QuiTravaille 10, BornesMode 7, ModeleDuMode 5 — blocs JSX coupés ligne à ligne, props du même nom ; "
          "les trois derniers sont des conteneurs d'expression, rendus dans un fragment — aucun nœud DOM "
          "ajouté) ; le déclencheur asChild et les handlers d'état restent dans ModePicker. **Corps CALCULÉS** "
          "(HEAD découpé, aucun renommage). Incident de séance : la première écriture rendait les conteneurs "
          "nus dans `return ( … )` — 38 erreurs de syntaxe vues par tsc, fichier remis à HEAD, fragment "
          "ajouté ; deux défauts de gabarit rattrapés au dry-run avant écriture. **Preuve** : "
          "preuve_p4e_verbatim.py, rejeu sur d0a6121 (git show) — OCTET PAR OCTET, OK (593 → 708 lignes). "
          "**Vérifié** : tsc ×3 0 erreur ; eslint 0 problème avant/après (worktree détaché) ; Vitest 144/144 ; "
          "suite autonome 22/38 — 13 noms d'échecs identiques à la référence, 2 échecs neufs = EBUSY pile "
          "vivante ; pile relevée par Hermes-Web.exe : build 28 s, build-rev d0a6121, 14/14 chunks 200 sur :81, "
          "chunk servi portant les clés de props des feuilles (0 dans HEAD) ; l'avertissement 9140 au boot est "
          "la course documentée (PID = python-portable du dossier, « mode gateway »), aucun bandeau, aucun "
          "incident dotenv. Rendu servi au navigateur 1440x900 en clics réels : DOM du popover IDENTIQUE octet "
          "pour octet avant/après en mode Chat (14 600 caractères) comme en mode Débat (23 540) ; « + »/« − » "
          "des tours (3 → 4 → 3), interrupteur parallèle off/on, liste de modèles d'une voix ouverte/repliée, "
          "Fermer/Voir des voix, retour à Chat, Échap ferme — tout revenu à l'état initial. Chemins NON "
          "exercés : modes Conseil et Auto, choix effectif d'un modèle, clavier de la listbox. crapper : "
          "ModePicker 18, ListeModes 12. La file des grands écrans du lot P4 est VIDE : WebchatSection 21 · "
          "ProviderCard 4 · ModelPicker 22 · ModePicker 18. Reste repéré hors lot : AddProviderPanel 37 "
          "(même fichier que ProviderCard). |")
lignes.insert(i138 + 1, entree)
ecrire_crlf(p_fk, "\n".join(lignes))
print("FORK.md : entrée (139) insérée après (138)")
