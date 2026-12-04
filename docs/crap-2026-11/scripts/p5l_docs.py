"""P5-l — documentation : p5l-verifs.txt, couverture-reelle.txt (section 59),
FORK.md §9 (entree 178), docs/crap-2026-11/README.md (trois lignes).

Usage : python docs/crap-2026-11/scripts/p5l_docs.py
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


VERIFS = DOCS / "p5l-verifs.txt"
if VERIFS.exists():
    raise SystemExit("p5l-verifs.txt deja present")
TEXTE = """== P5-l 2026-12-04 — chantier SERVICE, lot 12 : le tour webchat sort en feuilles ==
Suite de P5-k. webchat/engine.ts gardait une fonction au-dessus de 30 :
runWebchatTurn 34 — dont la quasi-totalite vivait dans une CLOSURE interne
(`job`), le reste etant la validation (id, site non verifie) et la file serialisee.

1) Chirurgie CALCULEE — patron P5-c (fonction, pas fabrique) : tranches par
   INDICES 1-based relues une a une AVANT toute ecriture (premiere ligne,
   derniere ligne, ligne d'APRES ; 20 bornes verifiees ; 394 lignes attendues),
   corps copies tel quel, indentation d'origine (4) conservee
   (docs/crap-2026-11/scripts/p5l_webchat_engine_feuilles.py). Quatre feuilles
   de module recevant un objet de dependances DESTRUCTURE sous les memes noms
   (opts, site, fiche, config, json) :
     executerTourWebchat 4   : annonce (statut, evenement d'outil, trace), puis
                               delegue aux trois suivantes et rend le livrable
     lancerPiloteWebchat 10  : arguments du pilote, sous-processus, suppression
                               du fichier de consigne, journal de fin
     annoncerFinPilote 9     : evenements d'outil de fin (echec -> throw)
     livrerResultatWebchat 12 : fichiers re-controles sous outDir, sinon texte
   runWebchatTurn 34 -> 3 (validation + refus + file).
   Lignes de structure changees a la main, dites : la signature inline de
   runWebchatTurn (l. 126-131) devient `opts: WebchatTurnOptions` (interface
   nommee de meme forme, exportee) ; deux interfaces ajoutees
   (WebchatTurnOptions, TourWebchatDeps) ; l'import de ./fiches gagne
   `type SiteFiche` ; la closure `job` devient `() => executerTourWebchat(deps)`.
   Un ecart AVORTE sans ecrire puis une erreur tsc, dits : rien au dry-run ;
   la premiere ecriture a echoue sur tsc (les feuilles relaient leur objet de
   dependances sans toutes ses cles : `fiche` puis `site` manquants) — fichier
   remis a HEAD (git checkout -- fichier) AVANT de corriger le script, les trois
   appels passent desormais les quatre cles + json ; seconde ecriture, tsc 0.

2) Preuve VERBATIM (preuve_p5l_verbatim.py, p5l-preuve-verbatim.txt) : rejeu sur
   `git show HEAD:...webchat/engine.ts`, comparaison LIGNE A LIGNE — 420 lignes
   identiques (15 947 octets), livre 100 % CRLF.

3) tsc x3 (mini-service, front, scripts) : 0 erreur. eslint du fichier : 0 erreur,
   0 avertissement — identique au HEAD (worktree detache, retire et verifie
   absent).

4) Vitest (mini-services/hermes-chat/test) : 7 fichiers, 144/144 — aucun test ne
   couvre engine.ts (dit).

5) Suite autonome (p5l-suite.txt, pile VIVANTE comme la reference) : 24/38,
   1 ignore, 13 echecs — les 13 MEMES noms que la reference p5h-suite.txt.
   De plus, verifie parce que scripts/test-source-guards.ts lit le SOURCE
   d'engine.ts (garde « resolve importe de node:path » + bornage du chemin) et
   echoue DEJA au HEAD : les 144 lignes OK/ECHEC de ce script sont IDENTIQUES
   entre p5k-suite.txt et p5l-suite.txt (124 OK, 20 echecs preexistants) — aucune
   garde ne se cache derriere l'echec global du script.

6) Pile relancee par la forme DETACHEE (arret par WMI, journal
   db/relance-stop.log : Arret termine, 1 superviseur tue, RESTANTS=0,
   PORTS_OUVERTS=0, state.env et arret-propre.flag absents ; Hermes-Web.exe :
   5 ports a +21 s). Le bun 3003 (PID 4832) est ne a 04:47:57, APRES engine.ts
   modifie a 04:45:49. launcher.log : « OK agent branche (9140) — c'est la copie
   du mini-service, le chat est vivant ».
   Sonde en DEUX volets (p5l-sonde.txt, 10/10, aucune ecriture) :
   - socket : webchat:status, 5/5 (module engine.ts charge par le service : les
     3 sites des FICHES + config du navigateur pilote), identique avant/apres.
   - chemins de REFUS de runWebchatTurn executes par le VRAI module livre
     (db/sonde-p5l-refus.ts, import direct du fichier du disque par bun), 5/5 :
     id de modele inconnu -> « id de modele webchat invalide » ; site non verifie
     (gemini-app) -> « est indisponible ... (fiche verifie=false) » ; aucun
     statut ni evenement d'outil emis (refus AVANT l'annonce) ; la file serialisee
     reste saine (un troisieme refus leve encore) ; aucun fichier de consigne
     residuel dans db/. Premier passage 4/5, dit : la regex de la sonde cherchait
     « modele » sans accent — comportement correct, regex corrigee, relance.
   NON EXERCE, dit : le tour REEL (site verifie) et les feuilles
   lancerPiloteWebchat / annoncerFinPilote / livrerResultatWebchat — il ouvre le
   navigateur pilote sur un site tiers et consomme son quota ; et chat:send avec
   un modele webchat ecrit un message en base (sonde sans ecriture). Preuves de
   ces corps : rejeu verbatim + tsc.

7) crapper (--no-coverage ; p5l-avant.txt, p5l-apres.txt, p5l-cliquet.txt) :
   GROSSIES 0, BAISSES 1 (34 -> 3), NOUVELLES 4 (feuilles de 4 a 12).
   engine.ts : plafond 34 -> 12.
   Zone SERVICE (p5l-service-apres.txt) : 685 fonctions, mediane 4, 3 au-dessus
   de 30 — dont startFakeGateway 56, outil de test hors perimetre — contre 24 au
   debut du chantier P5.

8) Reste, par taille : main (webchat/driver) 36, main (preuve-debat-parallele)
   35, testZaiSurface 30 (au seuil). Hors perimetre : startFakeGateway 56.
"""
ecrit(VERIFS, TEXTE.replace("\n", "\r\n"))
print("p5l-verifs.txt ecrit (CRLF)")

COUV = DOCS / "couverture-reelle.txt"
txt = lit(COUV)
if "## 59 — Séance du 2026-12-04 : P5-l" in txt:
    raise SystemExit("section 59 deja presente")
SECTION = """## 59 — Séance du 2026-12-04 : P5-l — le tour webchat (34 → 3, quatre feuilles)

Douzième lot du chantier SERVICE. `webchat/engine.ts` gardait une fonction
au-dessus de 30 : `runWebchatTurn` 34, dont la quasi-totalité vivait dans une
closure interne (`job`).

### A. Chirurgie (patron P5-c : tranches par indices relues une à une)

`p5l_webchat_engine_feuilles.py` : corps verbatim, indentation d'origine
conservée. Quatre feuilles de module recevant un objet de dépendances
déstructuré sous les mêmes noms (`opts`, `site`, `fiche`, `config`, `json`) :
`executerTourWebchat` 4 (annonce, puis délègue), `lancerPiloteWebchat` 10
(arguments, sous-processus, suppression du fichier de consigne, journal),
`annoncerFinPilote` 9 (événements d'outil de fin), `livrerResultatWebchat` 12
(fichiers re-contrôlés sous outDir, sinon texte). Lignes de structure dites :
signature inline → `WebchatTurnOptions`, deux interfaces ajoutées, `type
SiteFiche` importé, `job` devient une flèche d'une ligne. Une erreur tsc après
la première écriture (clés manquantes dans l'objet de dépendances) : fichier
remis à HEAD avant de corriger, dite.

### B. Résultat crapper (--no-coverage ; `p5l-avant.txt`, `p5l-apres.txt`, `p5l-cliquet.txt`)

   runWebchatTurn   34 → 3
   GROSSIES 0, BAISSES 1, NOUVELLES 4 (4 à 12). Plafond du fichier 34 → 12.
   Zone SERVICE : 685 fonctions, 3 au-dessus de 30 (dont `startFakeGateway` 56,
   hors périmètre) — contre 24 au début du chantier P5.

### C. Vérification (`p5l-verifs.txt`, `p5l-sonde.txt`, `p5l-suite.txt`,
`p5l-preuve-verbatim.txt`)

- Rejeu sur `git show HEAD:…webchat/engine.ts` : 420 lignes identiques, 100 % CRLF.
- tsc ×3 : 0 erreur. eslint 0/0 identique au HEAD. Vitest 144/144 (aucun test ne
  couvre engine.ts, dit). Suite autonome : 24/38, les 13 mêmes noms d'échec ; les
  144 lignes de garde de `test-source-guards.ts` (qui lit le source d'engine.ts)
  identiques à la référence.
- Pile relancée (arrêt détaché, 5 ports à +21 s, bun 3003 né après la
  modification). Sonde en deux volets, 10/10, aucune écriture : socket
  `webchat:status` ; refus de `runWebchatTurn` exécutés par le vrai module (id
  inconnu, site non vérifié, file saine, aucun fichier résiduel). NON exercé :
  le tour réel sur site tiers — corps prouvés par le rejeu et tsc.

### D. Suite

Reste, par taille : `main` (webchat/driver) 36, `main` (preuve-debat-parallele)
35, `testZaiSurface` 30 (au seuil). Hors périmètre : `startFakeGateway` 56.
"""
if not txt.endswith("\r\n"):
    txt += "\r\n"
ecrit(COUV, txt + SECTION.replace("\n", "\r\n"))
print("couverture : section 59 ajoutee")

FORK = RACINE / "FORK.md"
txt = lit(FORK)
if "2026-12-04 (178)" in txt:
    raise SystemExit("entree 178 deja presente")
lignes = txt.split("\r\n")
index = None
for i, l in enumerate(lignes):
    if l.startswith("| 2026-12-04 (177) |"):
        index = i
if index is None:
    raise SystemExit("ligne (177) introuvable dans FORK.md")
if not lignes[index].endswith("|"):
    raise SystemExit("ligne (177) sans fermeture de tableau")
ENTREE = (
    "| 2026-12-04 (178) | **P5-l — le tour webchat : runWebchatTurn 34 → 3 (quatre feuilles)** (douzième lot du chantier "
    "SERVICE, patron P5-c). **Chirurgie** calculée (`p5l_webchat_engine_feuilles.py`) : tranches par indices 1-based relues "
    "une à une avant toute écriture, corps verbatim, indentation d'origine ; quatre feuilles à objet de dépendances déstructuré "
    "sous les mêmes noms (annonce, lancement du pilote, événements de fin, livrable) ; signature inline → `WebchatTurnOptions`, "
    "dite ; une erreur tsc après la première écriture (clés manquantes), fichier remis à HEAD avant correction, dite. "
    "**Preuves** (`p5l-verifs.txt`, `p5l-sonde.txt`, `p5l-suite.txt`, `p5l-preuve-verbatim.txt`) : rejeu sur "
    "`git show HEAD:…webchat/engine.ts` (420 lignes identiques, 100 % CRLF) ; GROSSIES 0, BAISSES 1, NOUVELLES 4 (4 à 12) ; "
    "fichier 34 → 12 ; zone SERVICE 685 fonctions, 3 au-dessus de 30 (dont startFakeGateway 56, hors périmètre) contre 24 au "
    "début du chantier P5 ; tsc ×3, eslint 0/0, Vitest 144/144, suite 24/38 avec les 13 mêmes noms d'échec et les 144 lignes "
    "de garde identiques ; pile relancée (arrêt détaché), sonde 10/10 sans écriture (socket `webchat:status` + refus de "
    "`runWebchatTurn` exécutés par le vrai module), tour réel sur site tiers NON exercé, dit. Aucune source d'interface "
    "touchée. |"
)
lignes.insert(index + 1, ENTREE)
ecrit(FORK, "\r\n".join(lignes))
print("FORK.md : entree (178) inseree apres (177)")

README = DOCS / "README.md"
txt = lit(README)
if "p5l_webchat_engine_feuilles.py" in txt:
    raise SystemExit("liste README deja mise a jour")
ancre = (
    "  `p5k_webchat_flows_feuilles.py` + `preuve_p5k_verbatim.py` (P5-k 04/12 — les deux flux de\r\n"
    "  pilotage par site (runAiStudio 48, runZai 34) en 9 feuilles `ctx: FlowCtx` par tranches d'indices ;\r\n"
    "  preuve par rejeu ; sonde socket reelle `webchat:status`, tour reel sur site tiers non exerce).\r\n"
)
if txt.count(ancre) != 1:
    raise SystemExit(f"ancre README en {txt.count(ancre)} exemplaire(s)")
AJOUT = (
    "  `p5l_webchat_engine_feuilles.py` + `preuve_p5l_verbatim.py` (P5-l 04/12 — le tour webchat\r\n"
    "  (runWebchatTurn 34) en 4 feuilles a objet de dependances destructure, signature nommee ;\r\n"
    "  preuve par rejeu ; sonde 10/10 : socket + refus executes par le vrai module, sans ecriture).\r\n"
)
txt = txt.replace(ancre, ancre + AJOUT)
ecrit(README, txt)
print("README crap : entree P5-l ajoutee (3 lignes)")
