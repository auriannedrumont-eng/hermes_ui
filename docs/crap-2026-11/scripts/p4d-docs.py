"""Docs P4-d (03/12) — couverture-reelle.txt §20, README, FORK.md (138)."""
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


# ── couverture-reelle.txt : §20 ──
p_cov = DOCS / "couverture-reelle.txt"
cov = lire_crlf(p_cov)
assert cov.count("## 20 ") == 0
cov = cov.rstrip("\n") + "\n" + """
## 20 — Séance du 2026-12-03 : P4-d — ModelPicker en feuilles (57 → 22)

Demande (suite de P4-c, lot « termine tous les chantiers ») : ModelPicker 57
(src/components/chat/model-picker.tsx, 583 lignes CRLF) — le sélecteur de
modèle du compositeur : popover cmdk (recherche insensible casse/accents,
section Favoris, groupes par fournisseur, chats IA web en fin), échelle
d'effort portée par le modèle, mode expert (ExpertPanel, inchangée).

### A. Chirurgie (une passe scriptée, corps CALCULÉS — HEAD découpé, aucun
### renommage, zéro transcription)

`scripts/p4d_model_picker_feuilles.py` :
- trois feuilles pures : grouperParFournisseur (l'expression `byProvider`) ·
  regrouperModeles (le callback du useMemo `grouped`, tableau de deps
  INCHANGÉ) · echelleEffort (efforts + activeEffort) — paramètres sous le
  même nom que les variables du composant ;
- trois composants feuille : LigneModele (l'ancien renderModel : ses trois
  dérivations et son JSX, verbatim — renderModel devient un wrapper qui le
  rend, key sur l'élément) · ListeModeles (le <CommandList> entier) ·
  BlocEffort (le <div> effort / pilotage navigateur, entier). Les deux blocs
  sont coupés ligne à ligne, balises comprises : la feuille les rend telles
  quelles — DOM identique.
- Le déclencheur (PopoverTrigger asChild) reste en place : enfant direct du
  Slot Radix, il reçoit un ref — l'extraire pour trois branches ne vaut pas
  le risque.

Incident de séance : la première coupe donnait `return ( …size > 1; );` —
l'expression d'origine porte son point-virgule. Vu par tsc à la première
écriture ; fichier remis à HEAD, le pied `;` est avalé par l'ancre fin.
Deux autres défauts de gabarit (corps vide, lignes vides) rattrapés au
dry-run, avant toute écriture.

`scripts/preuve_p4d_verbatim.py` : rejeu de la transformation sur 346170f
(git show) — fichier livré comparé OCTET PAR OCTET, OK (583 → 697 lignes).

### B. Résultat crapper (--no-coverage ; AVANT = HEAD 346170f, arbre propre —
### APRÈS = fichier réel — `p4d-model-picker-{avant,apres}.txt`)

   ModelPicker              57 → 22
   LigneModele              —   16 (feuille, la plus lourde)
   regrouperModeles         —    7
   echelleEffort            —    6
   grouperParFournisseur    —    5
   ListeModeles · BlocEffort — 4 · 3
   ExpertPanel 9 · expertClamp 5 · parseFavoriteIds 4 — inchangées
Aucune fonction existante n'a grossi (cliquet). Les 22 restants sont la somme
des petites flèches dérivées (useMemo, déclencheur asChild, onOpenChange) —
même niveau que WebchatSection 21 (P4-b).

### C. Vérification (`p4d-verifs.txt`)

- tsc ×3 : 0 erreur. eslint : 0 problème avant comme après (worktree détaché).
- Vitest : 144/144. Suite autonome : 22/38 — les 13 noms d'échecs de la
  référence (worktree HEAD, même séance) identiques ; 2 échecs neufs = EBUSY
  pile vivante (hermes-agent/ et db/hermes-chat.sqlite renommés par les tests).
- Pile relevée par l'entrée réelle (Hermes-Web.exe) : build production ~22 s,
  14/14 chunks 200 sur :81, chunk servi portant les clés de props des feuilles
  (0 dans HEAD). INCIDENT ENVIRONNEMENT au premier démarrage : l'étape
  « dépendances » du lanceur a laissé python-dotenv sans son dossier
  (dist-info présente, import en échec) — passerelle morte, chat
  [HERMES_OFFLINE]. Piège documenté du skill ; réparation ciblée
  (`--force-reinstall --no-deps python-dotenv==1.2.4`, import prouvé), pile
  relancée : « OK agent branché (9140) — c'est la copie du mini-service »,
  « mode gateway », aucun bandeau. 1 démarrage raté sur 4 dans la séance.
- Rendu servi (1440x900, clics réels) : DOM du popover IDENTIQUE octet par
  octet avant/après, sans recherche (48 907 caractères) comme avec « glm »
  (40 644) ; étoile favori ON → section « Favoris », OFF → disparue ; effort
  Low puis retour Medium ; sélection glm-4.6 → déclencheur « glm-4.6 »,
  retour glm-4.5. Tout revenu à l'état initial.
- Chemins NON exercés (corps verbatim + preuve par rejeu) : slotLabel A/B,
  `bare`, source « catalogue », ExpertPanel (inchangée).
"""
ecrire_crlf(p_cov, cov)
print("couverture-reelle.txt : §20 ajoutée")

# ── README.md ──
p_rd = DOCS / "README.md"
rd = lire_crlf(p_rd)
lignes = rd.split("\n")

i = ligne_unique(lignes, "| `p4c-providers-section-avant.txt` / `-apres.txt` / `p4c-preuve-verbatim.txt` / `p4c-verifs.txt` |")
lignes.insert(i + 1, "| `p4d-model-picker-avant.txt` / `-apres.txt` / `p4d-preuve-verbatim.txt` / `p4d-verifs.txt` | P4-d (03/12) — classement crapper du fichier AVANT (HEAD 346170f) et APRÈS (ModelPicker 57 → 22, LigneModele 16 max) ; preuve par rejeu sur git show (octet par octet) ; tsc ×3, eslint 0/0, Vitest 144/144, suite (13 noms identiques + 2 EBUSY pile vivante), pile relevée par Hermes-Web.exe (incident dotenv réparé), rendu servi (DOM du popover identique avant/après, clics réels). |")

i = ligne_unique(lignes, "| ProviderCard (settings/providers-section.tsx) | 69 | 4 |")
lignes.insert(i + 1, "| ModelPicker (chat/model-picker.tsx) | 57 | 22 | 3 feuilles pures VERBATIM (regrouperModeles 7 · echelleEffort 6 · grouperParFournisseur 5) + 3 composants feuille (LigneModele 16 — l'ancien renderModel · ListeModeles 4 · BlocEffort 3 — JSX verbatim, blocs entiers), deps des useMemo inchangées, déclencheur asChild laissé en place, preuve par rejeu sur git show — P4-d, 03/12 |")

i = ligne_unique(lignes, "P3-c (2026-12-02, §15 de couverture-reelle.txt)")
lignes[i:i] = """P4-d (2026-12-03, §20 de couverture-reelle.txt) : **ModelPicker
57 → 22** (chat/model-picker.tsx) — le sélecteur de modèle du compositeur.
Trois feuilles pures (regrouperModeles 7 · echelleEffort 6 ·
grouperParFournisseur 5) et trois composants feuille (LigneModele 16 —
l'ancien renderModel · ListeModeles 4 · BlocEffort 3, blocs JSX entiers) ;
deps des useMemo inchangées, déclencheur `asChild` laissé en place (ref) ;
corps CALCULÉS (HEAD découpé), preuve par REJEU sur git show, octet par
octet (`preuve_p4d_verbatim.py`) ; tsc ×3, eslint 0/0, Vitest 144/144, suite
22/38 (13 noms identiques + 2 EBUSY pile vivante), pile relevée par
Hermes-Web.exe (au premier démarrage, python-dotenv sans son dossier après
l'étape dépendances du lanceur — réparé par force-reinstall ciblé, import
prouvé), rendu servi IDENTIQUE avant/après (DOM du popover, clics réels :
favori on/off, effort, sélection et retour).
""".split("\n")

i = ligne_unique(lignes, "depuis P4-b · ProviderCard 4 depuis P4-c ; reste ModelPicker 57 · ModePicker")
assert lignes[i + 1].startswith("56), traités dans la même")
lignes[i:i + 2] = ["depuis P4-b · ProviderCard 4 depuis P4-c · ModelPicker 22 depuis P4-d ;",
                   "reste ModePicker 56), traités dans la même"]

i = ligne_unique(lignes, "  sur git show, octet par octet).")
lignes[i + 1:i + 1] = ["  `p4d_model_picker_feuilles.py` + `preuve_p4d_verbatim.py` (P4-d 03/12 —",
                       "  ModelPicker : 3 feuilles pures + 3 composants feuille, corps verbatim",
                       "  découpés du HEAD, blocs JSX entiers, preuve par rejeu sur git show)."]

ecrire_crlf(p_rd, "\n".join(lignes))
print("README.md : 5 insertions")

# ── FORK.md §9 : entrée (138) ──
p_fk = RACINE / "FORK.md"
fk = lire_crlf(p_fk)
lignes = fk.split("\n")
i137 = ligne_unique(lignes, "| 2026-12-03 (137) |")
assert not any(l.startswith("| 2026-12-03 (138) |") for l in lignes)
entree = ("| 2026-12-03 (138) | **P4-d — ModelPicker en feuilles (57 → 22)** (suite de P4-c : le sélecteur de "
          "modèle du compositeur — popover cmdk, favoris, groupes par fournisseur, échelle d'effort). "
          "**Chirurgie** en une passe scriptée (docs/crap-2026-11/scripts/p4d_model_picker_feuilles.py) : "
          "trois feuilles pures (grouperParFournisseur 5, regrouperModeles 7 — callback du useMemo, deps "
          "inchangées, echelleEffort 6) et trois composants feuille (LigneModele 16 — l'ancien renderModel et "
          "son JSX verbatim, renderModel devient un wrapper ; ListeModeles 4 — le <CommandList> entier ; "
          "BlocEffort 3 — le <div> effort/pilotage entier) ; le déclencheur PopoverTrigger asChild reste en "
          "place (enfant du Slot Radix, ref à faire suivre — trois branches ne valent pas le risque). "
          "**Corps CALCULÉS** (HEAD découpé, aucun renommage). Incident de séance : une coupe donnait "
          "`return ( …size > 1; )` — vu par tsc, fichier remis à HEAD, pied `;` avalé par l'ancre. **Preuve** : "
          "preuve_p4d_verbatim.py, rejeu sur 346170f (git show) — OCTET PAR OCTET, OK (583 → 697 lignes). "
          "**Vérifié** : tsc ×3 0 erreur ; eslint 0 problème avant/après (worktree détaché) ; Vitest 144/144 ; "
          "suite autonome 22/38 — 13 noms d'échecs identiques à la référence, 2 échecs neufs = EBUSY pile "
          "vivante ; pile relevée par Hermes-Web.exe : build 22 s, 14/14 chunks 200 sur :81, chunk servi portant "
          "les clés de props des feuilles (0 dans HEAD). INCIDENT ENVIRONNEMENT au premier démarrage : l'étape "
          "dépendances du lanceur a laissé python-dotenv sans son dossier (dist-info sans `dotenv`, import en "
          "échec, passerelle morte, chat [HERMES_OFFLINE]) — piège documenté ; réparation ciblée "
          "(`--force-reinstall --no-deps python-dotenv==1.2.4`, import prouvé), relance sans reconstruction, "
          "« OK agent branché (9140) — c'est la copie du mini-service », « mode gateway », aucun bandeau ; "
          "1 démarrage raté sur 4 dans la séance. Rendu servi au navigateur 1440x900 en clics réels : DOM du "
          "popover IDENTIQUE octet pour octet avant/après (48 907 caractères, 40 644 avec la recherche "
          "« glm ») ; étoile favori ON → section « Favoris », OFF → disparue ; effort Low puis retour Medium ; "
          "sélection glm-4.6 → déclencheur « glm-4.6 », retour glm-4.5 — tout revenu à l'état initial. Chemins "
          "NON exercés : slotLabel A/B, bare, source « catalogue ». crapper : ModelPicker 22, LigneModele 16 ; "
          "ExpertPanel 9 et expertClamp 5 inchangées. Reste la file : ModePicker 56. |")
lignes.insert(i137 + 1, entree)
ecrire_crlf(p_fk, "\n".join(lignes))
print("FORK.md : entrée (138) insérée après (137)")
