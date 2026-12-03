"""P4-ab — documentation : couverture-reelle.txt (section 46), FORK.md §9
(entree 165), docs/crap-2026-11/README.md (liste des scripts) et CRLF du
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


# 1) verifs en CRLF
verifs = DOCS / "p4ab-verifs.txt"
brut = verifs.read_bytes().decode("utf-8")
if "\r\n" not in brut:
    ecrit(verifs, brut.replace("\n", "\r\n"))
    print("verifs : CRLF")

# 2) couverture-reelle.txt — section 46 en fin de fichier
COUV = DOCS / "couverture-reelle.txt"
txt = lit(COUV)
if "## 46 — Séance du 2026-12-04 : P4-ab" in txt:
    raise SystemExit("section 46 deja presente")
SECTION = """## 46 — Séance du 2026-12-04 : P4-ab — ArtifactCard 30 → 4

Demande (vingt-et-unième cible du classement final §27) : ArtifactCard 30
(chat/artifact-card.tsx) — la carte artefact du fil.

### A. Chirurgie (une passe scriptée, corps CALCULÉS — HEAD découpé)

1. `p4ab_artifact_card_feuilles.py` : quatre tranches verbatim — en-tête
   (103-204, 102 lignes), ligne de statut (119-147, 29), actions (165-203, 39),
   zone d'aperçu (207-261, 55).
2. Les deux sous-blocs de l'en-tête sont remplacés DANS l'en-tête par bornes
   TEXTUELLES (préfixe de ligne unique), jamais recopiés : c'est ce qui évite de
   retaper 68 lignes. L'en-tête devient `EnTeteArtefact` 2 et appelle ses deux
   feuilles.
3. `StatutArtefact` 8, `ActionsArtefact` 7, `ZoneApercu` 13 (chaîne de cinq états
   rendue dans un FRAGMENT — nue dans `return ( … )`, elle serait une erreur de
   syntaxe). `setImgError` entre en prop sous son nom, `onError` reste verbatim.
   La coquille garde l'état `imgError`, les cinq dérivations, la coquille de
   carte et les deux appels de feuille. CC 4.

### B. Résultat crapper (--no-coverage ; AVANT = HEAD 736a7a1 — APRÈS = fichier
### livré — `p4ab-artifact-card-{avant,apres}.txt`)

   ArtifactCard      30 → 4   (ZoneApercu 13 · StatutArtefact 8 ·
                               ActionsArtefact 7 · EnTeteArtefact 2)
   (4 fonctions avant, 8 après) — GROSSIES 0, BAISSES 1, NOUVELLES 4
(`p4ab-cliquet.txt`). Interface entière (`p4ab-crap-interface.txt`) : 735
fonctions, 1 au-dessus de 30 (AgentMotorReplis 30, la dernière cible), max 30.

### C. Vérification (`p4ab-verifs.txt`, `p4ab-artifact-card-preuve-verbatim.txt`,
### `p4ab-ecrans-compare.txt`)

- tsc ×3 : 0 erreur. eslint : 0/0 avant ET après. Vitest : 144/144. Suite
  autonome : 26/38 (worktree détaché) → 24/38 — 18 noms identiques, les deux de
  plus sont la paire EBUSY (agent-resolution, pool-ghost-streams), pile VIVANTE
  pendant les deux runs.
- Preuve verbatim : rejeu sur `git show 736a7a1:` — OCTET PAR OCTET (10 597 →
  13 551 octets), 6 tranches verbatim + 2 substitutions de bloc comptées.
- Rendu servi (1440x900, 2 conversations) : cartes de 3 993 et 3 972 caractères
  IDENTIQUES en brut ET en forme canonique (3 965 et 3 944). Branches exercées :
  statut « prêt », « Ouvrir dans un nouvel onglet », « Télécharger », aperçu.
- Build servi prouvé : le chunk qui porte la carte (0ue0donxf6rnk.js, 657 377
  octets, sha256 23096259…, daté 00:52:35) porte les clés de prop NOUVELLES
  `isGenerating:` et `setImgError:` ; c'est la seule copie de ce texte sur disque
  et il se sert avec le même sha256 sur :81 ; BUILD_ID sWsBsod7u8w7mBzqF4hm_
  postérieur au source (00:51:44).
- SANS OBJET (dit) : génération en vol, rendu Chrome en cours, erreur avec
  « Réessayer », badge de version, surcharge PDF — ils exigeraient un artefact
  fabriqué ; leurs blocs sont verbatim, prouvés par le rejeu.

### D. Suite

Dernière cible de l'interface : AgentMotorReplis 30
(settings/agent-motor-card.tsx). Après elle, la seconde zone est le service
(mini-services/hermes-chat), jamais mesurée dans ce chantier d'interface.
"""
if not txt.endswith("\r\n"):
    txt += "\r\n"
ecrit(COUV, txt + SECTION.replace("\n", "\r\n"))
print("couverture : section 46 ajoutee")

# 3) FORK.md §9 — entree (165) apres la ligne (164)
FORK = RACINE / "FORK.md"
txt = lit(FORK)
if "2026-12-04 (165)" in txt:
    raise SystemExit("entree 165 deja presente")
lignes = txt.split("\r\n")
index = None
for i, l in enumerate(lignes):
    if l.startswith("| 2026-12-04 (164) |"):
        index = i
if index is None:
    raise SystemExit("ligne (164) introuvable dans FORK.md")
if not lignes[index].endswith("|"):
    raise SystemExit("ligne (164) sans fermeture de tableau")
ENTREE = (
    "| 2026-12-04 (165) | **P4-ab — ArtifactCard 30 → 4 (quatre feuilles, deux sous-blocs remplacés dans l'en-tête)** "
    "(vingt-et-unième cible du classement final §27 : la carte artefact inline du fil). "
    "**Chirurgie** en une passe scriptée (docs/crap-2026-11/scripts/p4ab_artifact_card_feuilles.py) : quatre tranches "
    "verbatim — en-tête (103-204, 102 lignes), ligne de statut (119-147, 29), actions (165-203, 39), zone d'aperçu "
    "(207-261, 55) ; les deux sous-blocs de l'en-tête sont remplacés DANS l'en-tête par BORNES TEXTUELLES (préfixe de "
    "ligne unique), jamais recopiés — 68 lignes non retapées ; l'en-tête devient `EnTeteArtefact` 2 et appelle "
    "`StatutArtefact` 8 et `ActionsArtefact` 7 ; `ZoneApercu` 13 rend la chaîne de cinq états (erreur, vignette, "
    "source en vol, attente, extrait) dans un FRAGMENT, `setImgError` entre en prop sous son nom (`onError` verbatim) ; "
    "la coquille garde l'état `imgError`, les cinq dérivations, la coquille de carte et les deux appels. **Preuves** "
    "(`p4ab-verifs.txt`, `p4ab-artifact-card-preuve-verbatim.txt`, `p4ab-ecrans-compare.txt`) : rejeu sur `git show "
    "736a7a1:` OCTET PAR OCTET (10 597 → 13 551 octets), 6 tranches verbatim ; rendu SERVI comparé sur deux "
    "conversations (cartes de 3 993 et 3 972 caractères) IDENTIQUES en brut ET en forme canonique, branches exercées "
    "« prêt » / « Ouvrir dans un nouvel onglet » / « Télécharger » / aperçu ; build servi prouvé par le chunk de la "
    "carte (0ue0donxf6rnk.js, 657 377 octets, sha256 23096259…, clés de prop NOUVELLES `isGenerating:` et "
    "`setImgError:`, même sha256 sur :81) et un BUILD_ID postérieur au source ; tsc ×3, Vitest 144/144, suite 26/38 "
    "(worktree détaché) → 24/38 (18 noms identiques, les deux de plus sont la paire EBUSY agent-resolution / "
    "pool-ghost-streams, pile VIVANTE), eslint 0/0 avant ET après ; `p4ab-cliquet.txt` : GROSSIES 0, BAISSES 1, "
    "NOUVELLES 4. Interface : 735 fonctions, 1 au-dessus de 30 (AgentMotorReplis 30), max 30. Ce commit touche une "
    "source d'interface : `.next/build-rev` devient périmé et le prochain démarrage reconstruit (marqueur NON "
    "réaligné, le build courant a déjà été fait sur cet arbre). |"
)
lignes.insert(index + 1, ENTREE)
ecrit(FORK, "\r\n".join(lignes))
print("FORK.md : entree (165) inseree apres (164)")

# 4) docs/crap-2026-11/README.md — liste des scripts
README = DOCS / "README.md"
txt = lit(README)
if "p4ab_artifact_card_feuilles.py" in txt:
    raise SystemExit("liste README deja mise a jour")
ancre = "  canonique).\r\n"
if txt.count(ancre) != 1:
    raise SystemExit(f"ancre README en {txt.count(ancre)} exemplaire(s)")
AJOUT = (
    "  `p4ab_artifact_card_feuilles.py` + `preuve_p4ab_verbatim.py` + `p4ab_ecrans_compare.py`\r\n"
    "  (P4-ab 04/12 — ArtifactCard : en-tete, statut, actions et zone d'apercu en 4 feuilles,\r\n"
    "  sous-blocs remplaces par bornes textuelles, chaine d'etats en fragment ; preuve par\r\n"
    "  rejeu ; preuve des cartes servies, deux conversations, brut et forme canonique).\r\n"
)
txt = txt.replace(ancre, ancre + AJOUT)
ecrit(README, txt)
print("README crap : entree P4-ab ajoutee")
