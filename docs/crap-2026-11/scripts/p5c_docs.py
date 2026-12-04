"""P5-c — documentation : couverture-reelle.txt (section 50), FORK.md §9
(entree 169), docs/crap-2026-11/README.md (liste des scripts) et CRLF du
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


verifs = DOCS / "p5c-verifs.txt"
brut = verifs.read_bytes().decode("utf-8")
if "\r\n" not in brut:
    ecrit(verifs, brut.replace("\n", "\r\n"))
    print("verifs : CRLF")

COUV = DOCS / "couverture-reelle.txt"
txt = lit(COUV)
if "## 50 — Séance du 2026-12-04 : P5-c" in txt:
    raise SystemExit("section 50 deja presente")
SECTION = """## 50 — Séance du 2026-12-04 : P5-c — testProviderKey en 9 feuilles (73 → 9)

Troisième lot du chantier SERVICE. La plus grosse fonction encore en place était
le test de clé : `testProviderKey` 73, qui mêlait garde d'adresse, construction
d'URL, portefeuilles z.ai, appel réseau et quatre verdicts HTTP. Le corps est
sorti en FEUILLES de module ; le test ne fait plus que l'enchaînement.

### A. Chirurgie (une passe scriptée, découpage CALCULÉ)

`p5c_test_provider_key_feuilles.py` : le script tranche par INDICES 1-based
vérifiés un par un (chaque borne est relue avant toute écriture, un écart avorte
AVANT d'écrire), puis compose les feuilles avec les corps copiés tels quels. Neuf
feuilles : `refuserAdresseDeTest` 4, `adresseDeTest` 4, `appliquerAdresseDeTest`
11, `testerSurfacesZaiDeTest` 12, `refusDansLeCorps200` 11, `lancerAppelDeTest`
12, `resultatHttp200DeTest` 13, `resultatHttpErreurDeTest` 6,
`echecReseauDeTest` 3. Les commentaires précédant un bloc restent au site
d'appel ; le docblock du test est inchangé.

### B. Résultat crapper (--no-coverage ; `p5c-avant.txt`, `p5c-apres.txt`, `p5c-cliquet.txt`)

   testProviderKey   73 → 9
   GROSSIES 0, BAISSES 1, NOUVELLES 9 (feuilles de 3 à 13).
   Zone SERVICE entière : 565 fonctions, 17 au-dessus de 30, max 73
   (buildMessageVersionsMethods, non touché) — contre 545 / 24 avant P5-a.

### C. Vérification (`p5c-verifs.txt`, `p5c-sonde.txt`, `p5c-suite.txt`,
`p5c-preuve-verbatim.txt`)

- Rejeu sur `git show HEAD:mini-services/hermes-chat/providers.ts` comparé au
  fichier livré : 1 185 lignes identiques, fichier 100 % CRLF.
- tsc ×3 : 0 erreur. eslint du fichier : 0/0. Vitest : 144/144. Suite autonome :
  24/38, les 13 mêmes noms d'échec que la référence (comparaison par script).
- Sonde socket RÉELLE après redémarrage, 14/14 deux fois : 200 + 2 modèles, 401,
  429 solde nul, 200 portant `{"code":401}`, hôte `.invalid` — cinq chemins de
  feuille exercés par `providers:test-key`, fournisseurs de sonde créés puis
  supprimés, liste rendue à l'identique.

### D. Suite

Le plafond de la zone passe aux gros blocs : `buildMessageVersionsMethods` 73,
`createLlmPool` 69, `parseModelOptions` 68, `streamAnthropicTurn` 57,
`buildArtifacts` 49, `runAiStudio` 48 ; puis les registres tièdes
(`registerExtensionsImport` 29, `registerProvidersKeys` 28, `registerGateway` 25,
`registerSanteSettings` 23) avec `p5b_sortir_handlers.py`.
"""
if not txt.endswith("\r\n"):
    txt += "\r\n"
ecrit(COUV, txt + SECTION.replace("\n", "\r\n"))
print("couverture : section 50 ajoutee")

FORK = RACINE / "FORK.md"
txt = lit(FORK)
if "2026-12-04 (169)" in txt:
    raise SystemExit("entree 169 deja presente")
lignes = txt.split("\r\n")
index = None
for i, l in enumerate(lignes):
    if l.startswith("| 2026-12-04 (168) |"):
        index = i
if index is None:
    raise SystemExit("ligne (168) introuvable dans FORK.md")
if not lignes[index].endswith("|"):
    raise SystemExit("ligne (168) sans fermeture de tableau")
ENTREE = (
    "| 2026-12-04 (169) | **P5-c — testProviderKey 73 → 9 (neuf feuilles de module)** (troisième lot du chantier SERVICE : "
    "le test de clé mélangeait garde d'adresse, URL de test, portefeuilles z.ai, appel réseau et quatre verdicts HTTP). "
    "**Chirurgie** calculée (docs/crap-2026-11/scripts/p5c_test_provider_key_feuilles.py) : tranches par INDICES 1-based "
    "vérifiés un par un (un écart avorte avant écriture), corps copiés tels quels — `refuserAdresseDeTest` 4, `adresseDeTest` 4, "
    "`appliquerAdresseDeTest` 11, `testerSurfacesZaiDeTest` 12, `refusDansLeCorps200` 11, `lancerAppelDeTest` 12, "
    "`resultatHttp200DeTest` 13, `resultatHttpErreurDeTest` 6, `echecReseauDeTest` 3 ; commentaires précédant un bloc laissés au "
    "site d'appel, docblock inchangé. **Preuves** (`p5c-verifs.txt`, `p5c-sonde.txt`, `p5c-suite.txt`, "
    "`p5c-preuve-verbatim.txt`) : rejeu sur `git show HEAD:…providers.ts` comparé au fichier livré (1 185 lignes identiques, "
    "100 % CRLF) ; GROSSIES 0, BAISSES 1, NOUVELLES 9 ; zone SERVICE 565 fonctions, 17 au-dessus de 30, max 73 "
    "(buildMessageVersionsMethods) contre 545 / 24 avant P5-a ; tsc ×3, eslint 0/0, Vitest 144/144, suite 24/38 avec les "
    "13 mêmes noms d'échec que la référence ; sonde socket RÉELLE après redémarrage — 14/14 deux fois, cinq chemins de feuille "
    "exercés par `providers:test-key` (200 + 2 modèles, 401, 429 solde nul, 200 portant un code 401, hôte `.invalid`), "
    "fournisseurs de sonde créés puis supprimés, liste rendue à l'identique. Aucune source d'interface touchée. |"
)
lignes.insert(index + 1, ENTREE)
ecrit(FORK, "\r\n".join(lignes))
print("FORK.md : entree (169) inseree apres (168)")

README = DOCS / "README.md"
txt = lit(README)
if "p5c_test_provider_key_feuilles.py" in txt:
    raise SystemExit("liste README deja mise a jour")
ancre = "  7 de prompt en feuilles verbatim, registres a 1 ; sonde socket reelle, 9 verifications).\r\n"
if txt.count(ancre) != 1:
    raise SystemExit(f"ancre README en {txt.count(ancre)} exemplaire(s)")
AJOUT = (
    "  `p5c_test_provider_key_feuilles.py` + `preuve_p5c_verbatim.py` (P5-c 04/12 — le test de cle\n"
    "  sort en 9 feuilles verbatim : garde d'adresse, URL de test, surfaces z.ai, appel, quatre\n"
    "  verdicts ; preuve par rejeu sur git show ; sonde socket reelle, 14 verifications).\r\n"
)
txt = txt.replace(ancre, ancre + AJOUT)
ecrit(README, txt)
print("README crap : entree P5-c ajoutee")
