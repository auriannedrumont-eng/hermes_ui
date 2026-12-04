"""P5-h — documentation : couverture-reelle.txt (section 55), FORK.md §9
(entree 174), docs/crap-2026-11/README.md (liste des scripts).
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


COUV = DOCS / "couverture-reelle.txt"
txt = lit(COUV)
if "## 55 — Séance du 2026-12-04 : P5-h" in txt:
    raise SystemExit("section 55 deja presente")
SECTION = """## 55 — Séance du 2026-12-04 : P5-h — les deux dernières fabriques du store (41 → 1, 40 → 1)

Huitième lot du chantier SERVICE. `store-messages.ts` gardait deux fabriques
au-dessus de 30 : `buildConversationMethods` 40 (douze méthodes) et
`buildMessagesCoreMethods` 41 (deux méthodes, `getMessages` gonflée par les
`??`).

### A. Chirurgie (même patron que P5-d, une passe calculée)

`p5h_store_fabriques_feuilles.py` : membres isolés par équilibre d'accolades
(commentaires neutralisés), docblocks ET commentaires de section emportés avec
leur méthode, accolade du CORPS trouvée en ignorant les types de retour, corps
copié tel quel. Chaque méthode devient une feuille `this: Store` en premier
paramètre ; les fabriques rendent une table `nom: feuille`. Les deux fabriques
sont traitées de bas en haut pour garder les numéros de ligne valides.

14 feuilles : `listerConversations` 7, `creerConversation` 11,
`lireDossierConversation` 1, `supprimerConversation` 1, `renommerConversation`
2, `lireConversation` 8, `lireEtatModeConversation` 7, `definirModeConversation`
5, `lireSessionMoteur` 3, `definirSessionMoteur` 1, `definirEpinglage` 3,
`toucherConversation` 2, `lireMessages` 19, `ajouterMessage` 23.

### B. Résultat crapper (--no-coverage ; `p5h-avant.txt`, `p5h-apres.txt`, `p5h-cliquet.txt`)

   buildMessagesCoreMethods   41 → 1
   buildConversationMethods   40 → 1
   GROSSIES 0, BAISSES 2, NOUVELLES 14 (feuilles de 1 à 23). Plafond du fichier
   41 → 23. Zone SERVICE : 618 fonctions, 9 au-dessus de 30 — contre 24 au début
   du chantier P5.

### C. Vérification (`p5h-verifs.txt`, `p5h-sonde.txt`, `p5h-suite.txt`,
`p5h-preuve-verbatim.txt`)

- Rejeu sur `git show HEAD:…store-messages.ts` : 1 226 lignes identiques,
  fichier 100 % CRLF.
- tsc ×3 : 0 erreur. eslint : 0 erreur, 6 avertissements d'imports inutilisés
  identiques au HEAD. Vitest : 144/144 (dont `store-messages.test.ts` sur le
  store réel). Suite autonome : 24/38, les 13 mêmes noms d'échec.
- Sonde socket RÉELLE, 5/5, aucune écriture : `conversations:list` (feuille
  `listerConversations`), `conversations:open` sur une id réelle (feuilles
  `lireConversation` et `lireMessages`), liste identique avant/après. Deux
  corrections de sonde en route, dites : l'événement est `conversations:open`
  (pas `:get`), il attend `id`, et son ack porte `{ conversationId, messages }`.

### D. Suite

Reste, par taille : `startFakeGateway` 56 (outil de test), `buildArtifacts` 49,
`runAiStudio` 48, `buildSettings` 36, `main` (webchat/driver) 36, `main`
(preuve-debat-parallele) 35, `runWebchatTurn` 34, `runZai` 34, `testZaiSurface`
30.
"""
if not txt.endswith("\r\n"):
    txt += "\r\n"
ecrit(COUV, txt + SECTION.replace("\n", "\r\n"))
print("couverture : section 55 ajoutee")

FORK = RACINE / "FORK.md"
txt = lit(FORK)
if "2026-12-04 (174)" in txt:
    raise SystemExit("entree 174 deja presente")
lignes = txt.split("\r\n")
index = None
for i, l in enumerate(lignes):
    if l.startswith("| 2026-12-04 (173) |"):
        index = i
if index is None:
    raise SystemExit("ligne (173) introuvable dans FORK.md")
if not lignes[index].endswith("|"):
    raise SystemExit("ligne (173) sans fermeture de tableau")
ENTREE = (
    "| 2026-12-04 (174) | **P5-h — les deux dernières fabriques du store : 41 → 1 et 40 → 1** (huitième lot du chantier "
    "SERVICE, patron P5-d). **Chirurgie** calculée (`p5h_store_fabriques_feuilles.py`) : membres isolés par équilibre "
    "d'accolades, docblocks ET commentaires de section emportés avec leur méthode, accolade du CORPS trouvée en ignorant les "
    "types de retour, corps copié tel quel ; 14 feuilles `this: Store` de 1 à 23 ; les deux fabriques traitées de bas en haut "
    "pour garder les lignes valides. **Preuves** (`p5h-verifs.txt`, `p5h-sonde.txt`, `p5h-suite.txt`, "
    "`p5h-preuve-verbatim.txt`) : rejeu sur `git show HEAD:…store-messages.ts` (1 226 lignes identiques, 100 % CRLF) ; "
    "GROSSIES 0, BAISSES 2, NOUVELLES 14 ; fichier 41 → 23 ; zone SERVICE 618 fonctions, 9 au-dessus de 30 contre 24 au début "
    "du chantier P5 ; tsc ×3, eslint identique au HEAD, Vitest 144/144, suite 24/38 avec les 13 mêmes noms d'échec ; sonde "
    "socket RÉELLE 5/5 sans écriture (`conversations:list`, `conversations:open` sur une id réelle). Aucune source d'interface "
    "touchée. |"
)
lignes.insert(index + 1, ENTREE)
ecrit(FORK, "\r\n".join(lignes))
print("FORK.md : entree (174) inseree apres (173)")

README = DOCS / "README.md"
txt = lit(README)
if "p5h_store_fabriques_feuilles.py" in txt:
    raise SystemExit("liste README deja mise a jour")
ancre = "  partagee, etat de flux, trames Anthropic en feuilles ; preuve par rejeu des deux passes).\r\n"
if txt.count(ancre) != 1:
    raise SystemExit(f"ancre README en {txt.count(ancre)} exemplaire(s)")
AJOUT = (
    "  `p5h_store_fabriques_feuilles.py` + `preuve_p5h_verbatim.py` (P5-h 04/12 — les deux\n"
    "  dernieres fabriques du store (conversations 40, messages 41) en 14 feuilles `this: Store`).\r\n"
)
txt = txt.replace(ancre, ancre + AJOUT)
ecrit(README, txt)
print("README crap : entree P5-h ajoutee")
