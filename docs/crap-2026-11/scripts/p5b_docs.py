"""P5-b — documentation : couverture-reelle.txt (section 49), FORK.md §9
(entree 168), docs/crap-2026-11/README.md (liste des scripts) et CRLF du
fichier de verifications.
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


verifs = DOCS / "p5b-verifs.txt"
brut = verifs.read_bytes().decode("utf-8")
if "\r\n" not in brut:
    ecrit(verifs, brut.replace("\n", "\r\n"))
    print("verifs : CRLF")

COUV = DOCS / "couverture-reelle.txt"
txt = lit(COUV)
if "## 49 — Séance du 2026-12-04 : P5-b" in txt:
    raise SystemExit("section 49 deja presente")
SECTION = """## 49 — Séance du 2026-12-04 : P5-b — les corps de handlers sortent des registres (43 → 1, 31 → 1)

Suite de P5-a. Les deux cibles encore au-dessus de 30 demandaient la sortie des
corps, pas la conversion des gardes.

### A. Chirurgie (une passe scriptée, découpage CALCULÉ)

`p5b_sortir_handlers.py` : le script identifie structurellement l'ouverture
`socket.on(`, la liste de paramètres typée et la flèche `=> {` (équilibre des
parenthèses et des accolades), puis sort le corps tel quel — aucune ligne
retapée. Les deux formes d'ouverture du dépôt sont couvertes (multiligne et une
seule ligne). Les commentaires qui précèdent un bloc restent au site d'appel.

1. `providers-extensions.ts` : 4 handlers de mutations sortis — `ajouterFournisseur`
   24, `definirAdresseFournisseur` 11, `definirStrategieFournisseur` 7,
   `retirerFournisseur` 4. Registre : 43 → 1.
2. `settings-system.ts` : 7 handlers de prompt sortis — `modifierPresetPrompt` 10,
   `definirPromptConversation` 9, `creerPresetPrompt` 7, `supprimerPresetPrompt` 4,
   `lirePromptConversation` 3, `retirerPromptConversation` 3, `listerPresetsPrompt` 1.
   Registre : 31 → 1.

### B. Résultat crapper (--no-coverage ; `p5b-apres.txt`, `p5b-cliquet.txt`)

   registerProvidersMutationsHandlers  43 → 1
   registerPromptHandlers              31 → 1
   GROSSIES 0, BAISSES 2, NOUVELLES 11 (feuilles de 1 à 24). Plafond des trois
   fichiers : 43 → 29 (chatSend, inchangé).

### C. Vérification (`p5b-verifs.txt`, `p5b-sonde.txt`, `p5b-suite.txt`)

- tsc ×3 : 0 erreur. eslint : 0/0 sur les deux fichiers. Vitest : 144/144. Suite
  autonome : 24/38, 20 noms d'échec identiques à la référence.
- Sonde socket RÉELLE après redémarrage (9 vérifications, aucune écriture) : 9/9 —
  dont DEUX refus traités par la feuille `ajouterFournisseur` (kind hors liste,
  nom vide), qui prouvent que le corps déplacé tourne dans le service.

### D. Suite

Cibles suivantes du service, par taille : `buildMessageVersionsMethods` 73 et
`testProviderKey` 73 (ce dernier est un outil de sonde, à traiter à part),
`createLlmPool` 69, `parseModelOptions` 68.
"""
if not txt.endswith("\r\n"):
    txt += "\r\n"
ecrit(COUV, txt + SECTION.replace("\n", "\r\n"))
print("couverture : section 49 ajoutee")

FORK = RACINE / "FORK.md"
txt = lit(FORK)
if "2026-12-04 (168)" in txt:
    raise SystemExit("entree 168 deja presente")
lignes = txt.split("\r\n")
index = None
for i, l in enumerate(lignes):
    if l.startswith("| 2026-12-04 (167) |"):
        index = i
if index is None:
    raise SystemExit("ligne (167) introuvable dans FORK.md")
if not lignes[index].endswith("|"):
    raise SystemExit("ligne (167) sans fermeture de tableau")
ENTREE = (
    "| 2026-12-04 (168) | **P5-b — les corps de handlers sortent des registres : 43 → 1 et 31 → 1** (suite de P5-a ; le remède "
    "n'était pas la garde mais la sortie des corps, patron de conversations.ts). **Chirurgie** calculée "
    "(docs/crap-2026-11/scripts/p5b_sortir_handlers.py) : le script repère structurellement `socket.on(`, la liste de paramètres "
    "typée et la flèche `=> {` (équilibre parenthèses/accolades) puis sort le corps tel quel, les deux formes d'ouverture du "
    "dépôt couvertes (multiligne et une ligne), les commentaires précédant un bloc restant au site d'appel — 4 handlers de "
    "mutations (`ajouterFournisseur` 24, `definirAdresseFournisseur` 11, `definirStrategieFournisseur` 7, `retirerFournisseur` 4) "
    "et 7 handlers de prompt (`modifierPresetPrompt` 10, `definirPromptConversation` 9, `creerPresetPrompt` 7, "
    "`supprimerPresetPrompt` 4, `lirePromptConversation` 3, `retirerPromptConversation` 3, `listerPresetsPrompt` 1). **Preuves** "
    "(`p5b-verifs.txt`, `p5b-sonde.txt`, `p5b-suite.txt`) : GROSSIES 0, BAISSES 2, NOUVELLES 11, plafond des trois fichiers "
    "43 → 29 (chatSend) ; tsc ×3, eslint 0/0 sur les deux fichiers, Vitest 144/144, suite 24/38 avec 20 noms d'échec identiques ; "
    "sonde socket RÉELLE après redémarrage — 9/9, dont DEUX refus traités par la feuille `ajouterFournisseur` (kind hors liste, nom "
    "vide), donc le corps déplacé tourne bien dans le service, sans aucune écriture. Aucune source d'interface touchée. |"
)
lignes.insert(index + 1, ENTREE)
ecrit(FORK, "\r\n".join(lignes))
print("FORK.md : entree (168) inseree apres (167)")

README = DOCS / "README.md"
txt = lit(README)
if "p5b_sortir_handlers.py" in txt:
    raise SystemExit("liste README deja mise a jour")
ancre = "  baisse ; sonde socket reelle en succes ET en refus).\r\n"
if txt.count(ancre) != 1:
    raise SystemExit(f"ancre README en {txt.count(ancre)} exemplaire(s)")
AJOUT = (
    "  `p5b_sortir_handlers.py` (P5-b 04/12 — les corps de handlers sortent des registres :\r\n"
    "  decoupage calcule par equilibre de parentheses/accolades, 4 handlers de mutations et\r\n"
    "  7 de prompt en feuilles verbatim, registres a 1 ; sonde socket reelle, 9 verifications).\r\n"
)
txt = txt.replace(ancre, ancre + AJOUT)
ecrit(README, txt)
print("README crap : entree P5-b ajoutee")
