"""P5-k — documentation : p5k-verifs.txt, couverture-reelle.txt (section 58),
FORK.md §9 (entree 177), docs/crap-2026-11/README.md (trois lignes).

Usage : python docs/crap-2026-11/scripts/p5k_docs.py
"""
from pathlib import Path

RACINE = Path(r"F:\hermes_web")
DOCS = RACINE / "docs/crap-2026-11"


def lit(p: Path) -> str:
    return p.read_bytes().decode("utf-8")


def ecrit(p: Path, txt: str) -> None:
    if "\r" in txt.replace("\r\n", ""):
        raise SystemExit(f"CR isole — {p}")
    p.write_bytes(txt.encode("utf-8"))
    if lit(p) != txt:
        raise SystemExit(f"RELECTURE : differe — {p}")


VERIFS = DOCS / "p5k-verifs.txt"
if VERIFS.exists():
    raise SystemExit("p5k-verifs.txt deja present")
TEXTE = """== P5-k 2026-12-04 — chantier SERVICE, lot 11 : les deux flux de pilotage par site ==
Suite de P5-j. webchat/flows.ts gardait deux fonctions au-dessus de 30 :
runAiStudio 48 et runZai 34 — les flux z.ai (annexe A) et Google AI Studio
(annexe B) du pilotage par site, en phases A a E.

1) Chirurgie CALCULEE — patron P5-c, PAS le gabarit des fabriques : ces deux
   fonctions ne sont pas des objets litteraux. Tranches par INDICES 1-based
   relues une a une AVANT toute ecriture (premiere ligne, derniere ligne, ligne
   d'APRES ; bornes des deux orchestrateurs verifiees ; 573 lignes attendues),
   corps copies tel quel (docs/crap-2026-11/scripts/p5k_webchat_flows_feuilles.py).
   Chaque phase devient une feuille de module `async function xxx(ctx: FlowCtx)`
   qui DESTRUCTURE le contexte sous les memes noms (`page`, `fiche`) — le corps
   reste verbatim ; les commentaires de phase qui precedent un bloc partent
   avec lui ; un docblock d'une ligne est pose sur les feuilles dont le corps
   n'en portait pas. Un ecart AVORTE sans ecrire, dit : la premiere passe a
   bute sur la ligne 138 (la chaîne attendue avait perdu une parenthese
   fermante) — fichier intact, corrige, relance.
     runZai 34 -> 2 : envoyerConsigneZai 8, attendreGenerationZai 14 (rend
       producedFiles), recupererFichiersZai 10, lireTexteZai 4.
     runAiStudio 48 -> 1 : ouvrirDiscussionNeuveAiStudio 8, choisirModeleAiStudio
       18, envoyerConsigneAiStudio 8, attendreGenerationAiStudio 13,
       lireTexteAiStudio 5.
   Seules lignes ecrites a la main : en-tetes et pieds des feuilles, la
   destructuration, et les sites d'appel (une ligne par phase ; runZai garde
   `const { fiche } = ctx;` pour son attente du compositeur, et le commentaire
   D/E. qui decrit les deux branches).

2) Preuve VERBATIM (preuve_p5k_verbatim.py, p5k-preuve-verbatim.txt) : rejeu sur
   `git show HEAD:...webchat/flows.ts`, comparaison LIGNE A LIGNE — 618 lignes
   identiques (26 322 octets), livre 100 % CRLF.

3) tsc x3 (mini-service, front, scripts) : 0 erreur. eslint du fichier : 0 erreur,
   0 avertissement — identique au HEAD (worktree detache .wt-avant, retire et
   verifie absent apres la mesure).

4) Vitest (mini-services/hermes-chat/test) : 7 fichiers, 144/144 — AUCUN test ne
   couvre flows.ts (dit : les feuilles ne sont prouvees que par le rejeu).

5) Suite autonome (p5k-suite.txt, pile VIVANTE comme la reference) : 24/38,
   1 ignore, 13 echecs — les 13 MEMES noms que la reference p5h-suite.txt,
   aucun nom nouveau.

6) Pile relancee. PIEGE PAYE, dit : lance depuis le shell de la session Hermes,
   `hermes-ui.ps1 -Action stop` TUE CE SHELL — son balayage par marqueur
   (Get-MarkedOurs : motif + chemin racine ou « hermes-chat ») attrape les
   enveloppes bash de la session des que leur ligne de commande porte un
   marqueur, et l'appel meurt en cours d'arret (code -1, journal coupe avant
   « Arret termine ») ; l'arret lui-meme avait bien eu lieu. Forme qui tient :
   lancer l'arret DETACHE par WMI (Win32_Process.Create — parent WmiPrvSE, hors
   de l'arbre du shell), journal dans db/relance-stop.log, puis relire le
   journal et verifier les ports dans un appel SEPARE. Premiere forme detachee
   (stop2) refusee par le parseur PowerShell 5.1 (`@(...).Count` dans une
   concatenation) — morte avant d'ecrire, remplacee (stop3) ; un deuxieme piege
   PowerShell releve en route : `@($null).Count` vaut 1, donc un compte vide
   s'affichait 1 (corrigé : N renvoie 0 sur null).
   Etat AVANT le start : 0 port, 0 superviseur, state.env et arret-propre.flag
   absents (verifies). Hermes-Web.exe : 5 ports a +15 s, sans reconstruction.
   Le bun 3003 (PID 7312) est ne a 04:41:38, APRES flows.ts modifie a 04:32:39 :
   il sert le nouveau module (flows.ts est importe par driver.ts, lui-meme par
   le service — un module casse tuerait le boot). launcher.log : « OK agent
   branche (9140) — c'est la copie du mini-service, le chat est vivant ».
   Sonde socket REELLE (db/sonde-p5k-webchat.mjs, p5k-sonde.txt, 5/5, aucune
   ecriture, aucun navigateur ouvert) : webchat:status -> les 3 sites des
   FICHES (zai, aistudio, gemini-app non verifie — les memes objets que la
   feuille `fiche` des feuilles) + config du navigateur pilote (port 9222,
   navigateur trouve), reponse identique avant/apres.
   NON EXERCE par la sonde, dit : le tour REEL runZai / runAiStudio et ses
   9 feuilles — il ouvre le navigateur pilote sur un site tiers et consomme
   le quota du site (effet de bord refuse pour une sonde). Preuves des feuilles
   : rejeu verbatim + tsc ; le seul appelant est webchat/driver.ts (lot suivant).

7) crapper (--no-coverage ; p5k-avant.txt, p5k-apres.txt, p5k-cliquet.txt) :
   GROSSIES 0, BAISSES 2 (48 -> 1 et 34 -> 2), NOUVELLES 9 (feuilles de 4 a 18).
   flows.ts : plafond 48 -> 18.
   Zone SERVICE (p5k-service-apres.txt) : 681 fonctions, mediane 4, 4 au-dessus
   de 30 — dont startFakeGateway 56, outil de test hors perimetre — contre 24 au
   debut du chantier P5.

8) Reste, par taille : main (webchat/driver) 36, main (preuve-debat-parallele)
   35, runWebchatTurn 34, testZaiSurface 30 (au seuil). Hors perimetre :
   startFakeGateway 56.
"""
ecrit(VERIFS, TEXTE.replace("\n", "\r\n"))
print("p5k-verifs.txt ecrit (CRLF)")

COUV = DOCS / "couverture-reelle.txt"
txt = lit(COUV)
if "## 58 — Séance du 2026-12-04 : P5-k" in txt:
    raise SystemExit("section 58 deja presente")
SECTION = """## 58 — Séance du 2026-12-04 : P5-k — les deux flux de pilotage par site (48 → 1, 34 → 2)

Onzième lot du chantier SERVICE. `webchat/flows.ts` gardait deux fonctions
au-dessus de 30 : `runAiStudio` 48 et `runZai` 34 (phases A à E des annexes A
et B du pilotage par site).

### A. Chirurgie (patron P5-c : tranches par indices relus une à une)

Ni l'une ni l'autre n'est une fabrique d'objet littéral : le gabarit P5-d/P5-h
ne s'applique pas. `p5k_webchat_flows_feuilles.py` découpe par INDICES 1-based
vérifiés avant toute écriture (première ligne, dernière ligne, ligne d'après) ;
chaque phase devient une feuille `async function xxx(ctx: FlowCtx)` qui
destructure le contexte sous les mêmes noms — corps verbatim, commentaires de
phase emportés avec leur bloc. Un écart avorté sans écrire, dit (une parenthèse
manquante dans une chaîne attendue).

9 feuilles : `choisirModeleAiStudio` 18, `attendreGenerationZai` 14,
`attendreGenerationAiStudio` 13, `recupererFichiersZai` 10,
`envoyerConsigneZai` 8, `envoyerConsigneAiStudio` 8,
`ouvrirDiscussionNeuveAiStudio` 8, `lireTexteAiStudio` 5, `lireTexteZai` 4.

### B. Résultat crapper (--no-coverage ; `p5k-avant.txt`, `p5k-apres.txt`, `p5k-cliquet.txt`)

   runAiStudio   48 → 1
   runZai        34 → 2
   GROSSIES 0, BAISSES 2, NOUVELLES 9 (feuilles de 4 à 18). Plafond du fichier
   48 → 18. Zone SERVICE : 681 fonctions, 4 au-dessus de 30 (dont
   `startFakeGateway` 56, hors périmètre) — contre 24 au début du chantier P5.

### C. Vérification (`p5k-verifs.txt`, `p5k-sonde.txt`, `p5k-suite.txt`,
`p5k-preuve-verbatim.txt`)

- Rejeu sur `git show HEAD:…webchat/flows.ts` : 618 lignes identiques, 100 % CRLF.
- tsc ×3 : 0 erreur. eslint : 0/0 identique au HEAD. Vitest 144/144 (aucun test
  ne couvre flows.ts, dit). Suite autonome : 24/38, les 13 mêmes noms d'échec.
- Piège de relance payé, dit : lancé depuis le shell de la session Hermes,
  `hermes-ui.ps1 -Action stop` tue ce shell (balayage par marqueur). Forme qui
  tient : arrêt DÉTACHÉ par WMI, journal relu dans un appel séparé. Pile
  relancée (5 ports à +15 s, bun 3003 né après la modification).
- Sonde socket RÉELLE, 5/5 : `webchat:status` (sites des FICHES + config du
  navigateur pilote). NON exercé : le tour réel sur un site tiers (effet de
  bord) — les feuilles sont prouvées par le rejeu et tsc.

### D. Suite

Reste, par taille : `main` (webchat/driver) 36, `main` (preuve-debat-parallele)
35, `runWebchatTurn` 34, `testZaiSurface` 30 (au seuil). Hors périmètre :
`startFakeGateway` 56.
"""
if not txt.endswith("\r\n"):
    txt += "\r\n"
ecrit(COUV, txt + SECTION.replace("\n", "\r\n"))
print("couverture : section 58 ajoutee")

FORK = RACINE / "FORK.md"
txt = lit(FORK)
if "2026-12-04 (177)" in txt:
    raise SystemExit("entree 177 deja presente")
lignes = txt.split("\r\n")
index = None
for i, l in enumerate(lignes):
    if l.startswith("| 2026-12-04 (176) |"):
        index = i
if index is None:
    raise SystemExit("ligne (176) introuvable dans FORK.md")
if not lignes[index].endswith("|"):
    raise SystemExit("ligne (176) sans fermeture de tableau")
ENTREE = (
    "| 2026-12-04 (177) | **P5-k — les deux flux de pilotage par site : runAiStudio 48 → 1, runZai 34 → 2 (neuf feuilles)** "
    "(onzième lot du chantier SERVICE, patron P5-c — pas une fabrique). **Chirurgie** calculée (`p5k_webchat_flows_feuilles.py`) : "
    "tranches par indices 1-based relus une à une avant toute écriture, corps verbatim, chaque phase en feuille "
    "`async function xxx(ctx: FlowCtx)` qui déstructure le contexte sous les mêmes noms ; un écart avorté sans écrire, dit. "
    "**Preuves** (`p5k-verifs.txt`, `p5k-sonde.txt`, `p5k-suite.txt`, `p5k-preuve-verbatim.txt`) : rejeu sur "
    "`git show HEAD:…webchat/flows.ts` (618 lignes identiques, 100 % CRLF) ; GROSSIES 0, BAISSES 2, NOUVELLES 9 (4 à 18) ; "
    "fichier 48 → 18 ; zone SERVICE 681 fonctions, 4 au-dessus de 30 (dont startFakeGateway 56, hors périmètre) contre 24 au "
    "début du chantier P5 ; tsc ×3, eslint 0/0, Vitest 144/144, suite 24/38 avec les 13 mêmes noms d'échec ; piège de relance "
    "payé et documenté (l'arrêt par marqueur tue le shell de la session : arrêt détaché par WMI) ; sonde socket RÉELLE 5/5 "
    "(`webchat:status`), tour réel sur site tiers NON exercé, dit. Aucune source d'interface touchée. |"
)
lignes.insert(index + 1, ENTREE)
ecrit(FORK, "\r\n".join(lignes))
print("FORK.md : entree (177) inseree apres (176)")

README = DOCS / "README.md"
txt = lit(README)
if "p5k_webchat_flows_feuilles.py" in txt:
    raise SystemExit("liste README deja mise a jour")
ancre = (
    "  `p5j_store_settings_feuilles.py` + `preuve_p5j_verbatim.py` (P5-j 04/12 — la fabrique des\r\n"
    "  reglages du store (buildSettings 36) en 37 feuilles `this: Store`, docblock orphelin de fin garde ;\r\n"
    "  preuve par rejeu ; sonde socket reelle, 15 verifications sans ecriture, vue des cles masquee).\r\n"
)
if txt.count(ancre) != 1:
    raise SystemExit(f"ancre README en {txt.count(ancre)} exemplaire(s)")
AJOUT = (
    "  `p5k_webchat_flows_feuilles.py` + `preuve_p5k_verbatim.py` (P5-k 04/12 — les deux flux de\r\n"
    "  pilotage par site (runAiStudio 48, runZai 34) en 9 feuilles `ctx: FlowCtx` par tranches d'indices ;\r\n"
    "  preuve par rejeu ; sonde socket reelle `webchat:status`, tour reel sur site tiers non exerce).\r\n"
)
txt = txt.replace(ancre, ancre + AJOUT)
ecrit(README, txt)
print("README crap : entree P5-k ajoutee (3 lignes)")
