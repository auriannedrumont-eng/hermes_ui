"""P5-a — documentation : couverture-reelle.txt (section 48), FORK.md §9
(entree 167), docs/crap-2026-11/README.md (liste des scripts) et CRLF du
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


verifs = DOCS / "p5a-verifs.txt"
brut = verifs.read_bytes().decode("utf-8")
if "\r\n" not in brut:
    ecrit(verifs, brut.replace("\n", "\r\n"))
    print("verifs : CRLF")

COUV = DOCS / "couverture-reelle.txt"
txt = lit(COUV)
if "## 48 — Séance du 2026-12-04 : P5-a" in txt:
    raise SystemExit("section 48 deja presente")
SECTION = """## 48 — Séance du 2026-12-04 : P5-a — le service entre dans le chantier (120 gardes supprimées)

Ouverture de la seconde zone, jamais mesurée jusqu'ici : `mini-services/hermes-chat`
— 545 fonctions, médiane 4, max 73, 24 fonctions au-dessus de 30.

Demande : sortir l'idiome de réponse socket `if (typeof cb === "function") cb(x)`,
recopié 120 fois dans les deux registres de handlers, et sa copie privée dans
`conversations.ts`.

### A. Chirurgie (une passe scriptée, transformation MÉCANIQUE comptée)

`p5a_repondre_gardes.py` : `handlers/reponse.ts` devient la définition unique de
`repondre(cb, data)` (elle vivait en privé dans `conversations.ts`) ; les deux
registres sont convertis ligne à ligne — deux formes seulement (garde + appel sur
la même ligne, 46 + 36 ; garde seule, 23 + 15), aucune forme atypique. Le nombre
d'appels `repondre(cb,` écrit doit égaler le nombre de gardes converties : 120.

### B. Résultat crapper (--no-coverage ; AVANT = HEAD 55df140 — APRÈS = fichiers
### livrés — `p5a-{avant,apres}.txt`)

   120 gardes converties, 16 fonctions en BAISSE, 0 HAUSSE, 1 DISPARUE
     registerPromptHandlers             50 → 31
     registerExtensionsImportHandlers   45 → 29
     registerProvidersMutationsHandlers 57 → 43
     registerSanteSettingsHandlers      34 → 23
     registerProvidersKeysHandlers      38 → 28
     registerExtensionsRepoHandlers     30 → 19
     registerExtensionsGestionHandlers  21 → 12
     registerWebchatPilotHandlers       24 → 18
     (puis 7 baisses de 1 à 7)
   Les trois fichiers : max 57 → 43 (`p5a-cliquet.txt`, aucune fonction n'a grossi).

### C. Vérification (`p5a-verifs.txt`, `p5a-sonde.txt`, `p5a-suite.txt`)

- tsc ×3 : 0 erreur. eslint : 0/0 sur les quatre fichiers. Vitest : 144/144.
  Suite autonome : 24/38, 20 noms d'échec IDENTIQUES à la référence de l'arbre.
- Sonde socket RÉELLE (service redémarré, 7 vérifications, aucune écriture) :
  hello, providers:list, system-prompts:list (succès) ; system-prompt:get sans id,
  providers:remove inconnu, providers:set-strategy vide (refus) — les DEUX branches
  d'appel produites par la conversion répondent par la socket réelle. 7/7.

### D. Suite

Les deux cibles désignées restent au-dessus de 30 (mutations 43, prompt 31) : la
conversion des gardes ne suffit pas, il faut sortir les corps de handlers du
registre, patron déjà éprouvé dans `conversations.ts`.
"""
if not txt.endswith("\r\n"):
    txt += "\r\n"
ecrit(COUV, txt + SECTION.replace("\n", "\r\n"))
print("couverture : section 48 ajoutee")

FORK = RACINE / "FORK.md"
txt = lit(FORK)
if "2026-12-04 (167)" in txt:
    raise SystemExit("entree 167 deja presente")
lignes = txt.split("\r\n")
index = None
for i, l in enumerate(lignes):
    if l.startswith("| 2026-12-04 (166) |"):
        index = i
if index is None:
    raise SystemExit("ligne (166) introuvable dans FORK.md")
if not lignes[index].endswith("|"):
    raise SystemExit("ligne (166) sans fermeture de tableau")
ENTREE = (
    "| 2026-12-04 (167) | **P5-a — ouverture du chantier SERVICE : l'idiome de réponse devient partagé (120 gardes supprimées, 16 baisses)** "
    "(première mesure de la seconde zone, jamais auditée : 545 fonctions, médiane 4, max 73, 24 fonctions au-dessus de 30). "
    "**Chirurgie** mécanique et comptée (docs/crap-2026-11/scripts/p5a_repondre_gardes.py) : `handlers/reponse.ts` devient la "
    "définition UNIQUE de `repondre(cb, data)` (elle vivait en privé dans conversations.ts) ; les deux registres de handlers sont "
    "convertis ligne à ligne — 120 gardes `if (typeof cb === \"function\") cb(x)` (69 dans providers-extensions.ts, 51 dans "
    "settings-system.ts), deux formes seulement, aucune atypique (aucun `else socket.emit` sur une ligne de garde). **Preuves** "
    "(`p5a-verifs.txt`, `p5a-sonde.txt`, `p5a-suite.txt`) : 16 fonctions en BAISSE, 0 HAUSSE, 1 DISPARUE (la copie privée de "
    "`repondre`), plafond des trois fichiers 57 → 43 (registerPromptHandlers 50 → 31, registerExtensionsImportHandlers 45 → 29, "
    "registerProvidersMutationsHandlers 57 → 43, registerSanteSettingsHandlers 34 → 23, registerProvidersKeysHandlers 38 → 28, "
    "registerExtensionsRepoHandlers 30 → 19, …) ; tsc ×3, eslint 0/0 sur les quatre fichiers, Vitest 144/144, suite 24/38 avec 20 "
    "NOMS d'échec identiques à la référence ; sonde socket RÉELLE après redémarrage du service (bun sert son TypeScript "
    "directement) — 7/7 : listes en succès ET gardes en refus répondent, aucune écriture. Reste au-dessus de 30 : mutations 43 et "
    "prompt 31, qui demandent de sortir les corps de handlers du registre (lot suivant). Aucune source d'interface touchée : le "
    "marqueur de build reste valable. |"
)
lignes.insert(index + 1, ENTREE)
ecrit(FORK, "\r\n".join(lignes))
print("FORK.md : entree (167) inseree apres (166)")

README = DOCS / "README.md"
txt = lit(README)
if "p5a_repondre_gardes.py" in txt:
    raise SystemExit("liste README deja mise a jour")
ancre = "  preuve des trois pieces servies, formulaire ouvert par clic reel puis referme).\r\n"
if txt.count(ancre) != 1:
    raise SystemExit(f"ancre README en {txt.count(ancre)} exemplaire(s)")
AJOUT = (
    "  `p5a_repondre_gardes.py` + la sonde `db/sonde-p5a-repondre.mjs`\r\n"
    "  (P5-a 04/12 — ouverture du chantier SERVICE : `handlers/reponse.ts` porte la definition\r\n"
    "  unique de `repondre`, 120 gardes converties dans les deux registres, 16 fonctions en\r\n"
    "  baisse ; sonde socket reelle en succes ET en refus).\r\n"
)
txt = txt.replace(ancre, ancre + AJOUT)
ecrit(README, txt)
print("README crap : entree P5-a ajoutee")
