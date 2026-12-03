"""P4-aa — documentation : couverture-reelle.txt (section 45), FORK.md §9
(entree 164), docs/crap-2026-11/README.md (liste des scripts) et CRLF du
fichier de verifications. Toutes les ecritures sont verifiees par relecture.
"""
from pathlib import Path

RACINE = Path(r"F:\hermes_web")
DOCS = RACINE / "docs/crap-2026-11"


def lit(p: Path) -> str:
    return p.read_bytes().decode("utf-8")


def ecrit(p: Path, txt: str) -> None:
    p.write_bytes(txt.encode("utf-8"))
    if lit(p) != txt:
        raise SystemExit(f"RELECTURE : differe — {p}")


# 1) verifs en CRLF (comme p4z-verifs.txt)
verifs = DOCS / "p4aa-verifs.txt"
brut = verifs.read_bytes().decode("utf-8")
if "\r\n" not in brut:
    ecrit(verifs, brut.replace("\n", "\r\n"))
    print("verifs : CRLF")

# 2) couverture-reelle.txt — section 45 en fin de fichier
COUV = DOCS / "couverture-reelle.txt"
txt = lit(COUV)
if "## 45 — Séance du 2026-12-04 : P4-aa" in txt:
    raise SystemExit("section 45 deja presente")
SECTION = """## 45 — Séance du 2026-12-04 : P4-aa — MemoryCard 30 → 2

Demande (vingtième cible du classement final §27) : MemoryCard 30
(settings/memory-card.tsx) — la carte « Mémoire » de la section Hermes, première
des trois dernières cibles.

### A. Chirurgie (une passe scriptée, corps CALCULÉS — HEAD découpé)

1. `p4aa_memory_card_feuilles.py` : une tranche de 43 lignes (bloc 32-74 :
   commentaires d'intention, trois `useState`, six dérivations `??` / `&&`,
   quatre gestes async avec verrou de bascule) posée VERBATIM dans
   `useMemoireChamps` 17 ; la liste de retour est la seule ligne ajoutée.
2. Trois composants feuille, corps verbatim, props nommées comme les variables
   du corps (zéro reprise) : `EnteteMemoire` 2, `LigneApprentissage` 2,
   `PiedMemoire` 7.
3. Deux fonctions pures pour les cadrans de la pastille, corps verbatim rendu
   par `return (` (ASI évitée), 2 reprises comptées : `tonaliteMemoire` 3,
   `libelleMemoire` 3.
   La coquille ne garde que le hook, la coquille de carte (`cn` et son
   ternaire), le textarea des notes et les quatre appels de feuille. CC 2.

### B. Résultat crapper (--no-coverage ; AVANT = HEAD e1eb9d0 — APRÈS = fichier
### livré — `p4aa-memory-card-{avant,apres}.txt`)

   MemoryCard        30 → 2   (useMemoireChamps 17 · PiedMemoire 7 ·
                               libelleMemoire 3 · tonaliteMemoire 3 ·
                               EnteteMemoire 2 · LigneApprentissage 2)
   (1 fonction avant, 7 après) — GROSSIES 0, BAISSES 1, NOUVELLES 6
(`p4aa-cliquet.txt`). Interface entière (`p4aa-crap-interface.txt`) : 731
fonctions, 2 au-dessus de 30 (ArtifactCard 30, AgentMotorReplis 30 — les deux
cibles restantes), max 30 (725 fonctions, 3 au-dessus de 30 après P4-z).

### C. Vérification (`p4aa-verifs.txt`, `p4aa-memory-card-preuve-verbatim.txt`,
### `p4aa-ecrans-compare.txt`)

- tsc ×3 : 0 erreur. eslint : 0/0 avant ET après. Vitest : 144/144. Suite
  autonome : 26/38 (worktree détaché) → 24/38 — 18 noms identiques, les deux de
  plus sont la paire EBUSY (agent-resolution, pool-ghost-streams) due à la pile
  VIVANTE pendant les deux runs.
- Preuve verbatim : rejeu sur `git show e1eb9d0:` — OCTET PAR OCTET (8 083 →
  11 318 octets), 7 tranches verbatim + 2 reprises (tone, label).
- Rendu servi (1440x900, 3 états par gestes réels) : carte au repos 7 051
  caractères, frappe locale 7 034, retour à vide 7 051 — IDENTIQUES en brut ET
  en forme canonique (7 021 / 7 004 / 7 021). Aucune écriture : la frappe ne
  touche que le brouillon local.
- Build servi prouvé : le chunk qui porte la carte (1sbigwttmnb43.js, 656 682
  octets, sha256 111dc5d1…, daté 00:41:21) porte les clés de prop NOUVELLES
  `toggleEnabled:`, `saveNotes:` et `erase:` ; c'est la seule copie de ce texte
  sur disque et il se sert avec le même sha256 sur :81 ; BUILD_ID
  nmEVYQ-jOOwEn2NSypZlU postérieur au source (00:39:02).
- SANS OBJET (dit) : pastille « désactivée » (exigerait d'écrire un réglage),
  apprentissage automatique et effacement (écrivent un réglage ou la mémoire) —
  ternaires identiques ligne pour ligne, prouvés par le rejeu.

### D. Suite

Les deux dernières cibles du classement : ArtifactCard 30
(chat/artifact-card.tsx) et AgentMotorReplis 30 (settings/agent-motor-card.tsx).
Après elles, la seconde zone est le service (mini-services/hermes-chat), jamais
mesurée dans ce chantier d'interface.
"""
if not txt.endswith("\r\n"):
    txt += "\r\n"
ecrit(COUV, txt + SECTION.replace("\n", "\r\n"))
print("couverture : section 45 ajoutee")

# 3) FORK.md §9 — entree (164) apres la derniere ligne du tableau
FORK = RACINE / "FORK.md"
txt = lit(FORK)
if "2026-12-04 (164)" in txt:
    raise SystemExit("entree 164 deja presente")
lignes = txt.split("\r\n")
index = None
for i, l in enumerate(lignes):
    if l.startswith("| 2026-12-04 (163) |"):
        index = i
if index is None:
    raise SystemExit("ligne (163) introuvable dans FORK.md")
if not lignes[index].endswith("|"):
    raise SystemExit("ligne (163) sans fermeture de tableau")
ENTREE = (
    "| 2026-12-04 (164) | **P4-aa — MemoryCard 30 → 2 (un hook, trois feuilles, deux fonctions pures)** "
    "(vingtième cible du classement final §27 : la carte « Mémoire » de la section Hermes des Paramètres). "
    "**Chirurgie** en une passe scriptée (docs/crap-2026-11/scripts/p4aa_memory_card_feuilles.py) : le bloc "
    "32-74 du HEAD (commentaires d'intention, trois `useState`, six dérivations `??`/`&&`, quatre gestes async "
    "avec verrou de bascule) est coupé EN UNE TRANCHE et posé verbatim dans `useMemoireChamps` 17, seule la "
    "liste de retour est ajoutée ; trois composants feuille à props NOMMÉES COMME LES VARIABLES DU CORPS "
    "(zéro reprise) — `EnteteMemoire` 2, `LigneApprentissage` 2, `PiedMemoire` 7 ; deux fonctions pures pour "
    "les cadrans de la pastille, corps verbatim rendu par `return (` (ASI évitée) — `tonaliteMemoire` 3, "
    "`libelleMemoire` 3, 2 reprises comptées ; la coquille ne garde que le hook, la coquille de carte, le "
    "textarea et les quatre appels de feuille. **Preuves** (`p4aa-verifs.txt`, "
    "`p4aa-memory-card-preuve-verbatim.txt`, `p4aa-ecrans-compare.txt`) : rejeu sur `git show e1eb9d0:` OCTET "
    "PAR OCTET (8 083 → 11 318 octets), 7 tranches verbatim ; rendu SERVI comparé par trois états à gestes "
    "réels (carte au repos 7 051 caractères, frappe locale « abcd » 7 034 avec pastille « active » et "
    "compteur 4, retour à vide 7 051 — via Backspace réels) IDENTIQUES en brut ET en forme canonique (attributs "
    "triés), SANS AUCUNE ÉCRITURE (brouillon local seulement, la mémoire n'est ni activée ni désactivée) ; "
    "build servi prouvé par le chunk de la carte (1sbigwttmnb43.js, 656 682 octets, sha256 111dc5d1…, clés de "
    "prop NOUVELLES `toggleEnabled:`, `saveNotes:`, `erase:`, même sha256 sur :81) et un BUILD_ID postérieur au "
    "source ; tsc ×3, Vitest 144/144, suite 26/38 (worktree détaché) → 24/38 (18 noms identiques, les deux de "
    "plus sont la paire EBUSY agent-resolution / pool-ghost-streams, pile VIVANTE pendant les deux runs), "
    "eslint 0/0 avant ET après ; `p4aa-cliquet.txt` : GROSSIES 0, BAISSES 1, NOUVELLES 6. Interface : 731 "
    "fonctions, 2 au-dessus de 30 (ArtifactCard 30, AgentMotorReplis 30), max 30. Ce commit touche une source "
    "d'interface : `.next/build-rev` devient périmé et le prochain démarrage reconstruit (marqueur NON "
    "réaligné, le build courant a déjà été fait sur cet arbre). |"
)
lignes.insert(index + 1, ENTREE)
ecrit(FORK, "\r\n".join(lignes))
print("FORK.md : entree (164) inseree apres (163)")

# 4) docs/crap-2026-11/README.md — liste des scripts, apres le bloc P4-z
README = DOCS / "README.md"
txt = lit(README)
if "p4aa_memory_card_feuilles.py" in txt:
    raise SystemExit("liste README deja mise a jour")
ancre = "  forme canonique des attributs).\r\n"
if txt.count(ancre) != 1:
    raise SystemExit(f"ancre README en {txt.count(ancre)} exemplaire(s)")
AJOUT = (
    "  `p4aa_memory_card_feuilles.py` + `preuve_p4aa_verbatim.py` + `p4aa_ecrans_compare.py`\r\n"
    "  (P4-aa 04/12 — MemoryCard : bloc etat+gestes en UN hook, trois feuilles a props nommees\r\n"
    "  comme les variables du corps, deux fonctions pures pour les cadrans de la pastille ;\r\n"
    "  preuve par rejeu ; preuve de la carte servie par 3 etats identiques en brut et en forme\r\n"
    "  canonique).\r\n"
)
txt = txt.replace(ancre, ancre + AJOUT)
ecrit(README, txt)
print("README crap : entree P4-aa ajoutee")
