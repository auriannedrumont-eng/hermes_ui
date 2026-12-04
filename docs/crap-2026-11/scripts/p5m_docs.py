"""P5-m — documentation : p5m-verifs.txt, couverture-reelle.txt (section 60),
FORK.md §9 (entree 179), docs/crap-2026-11/README.md (trois lignes).

Usage : python docs/crap-2026-11/scripts/p5m_docs.py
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


VERIFS = DOCS / "p5m-verifs.txt"
if VERIFS.exists():
    raise SystemExit("p5m-verifs.txt deja present")
TEXTE = """== P5-m 2026-12-04 — chantier SERVICE, lot 13 : les deux derniers `main` du perimetre ==
Dernier lot de la liste. Deux fichiers, une passe : webchat/driver.ts (le pilote
par site, un processus par tour) gardait main 36 ; scripts/preuve-debat-parallele.ts
(preuve jetable du debat parallele) gardait main 35.

1) Chirurgie CALCULEE — patron P5-c, deux fichiers d'une passe
   (docs/crap-2026-11/scripts/p5m_deux_main_feuilles.py) : tranches par INDICES
   1-based relues une a une AVANT toute ecriture (premiere ligne, derniere ligne,
   ligne d'APRES ; 19 bornes pour driver.ts, 16 pour la preuve ; 257 et 221 lignes
   attendues), corps copies tel quel, indentation d'origine conservee. Les `let`
   reassignes par des callbacks RESTENT dans l'appelant (regle du chantier) :
   page / targetId / lock du pilote, maxRunning / rowsSeen / done / finalContent
   de la preuve.
     driver.ts, main 36 -> 9 : preparerOnglet 10 (navigateur, veilleur, hygiene
       des onglets, onglet du site -> TargetInfo | null), lancerFluxDuSite 4
       (URL d'accueil, ctx, flux -> FlowResult), livrerResultatPilote 9 (fichiers
       gardefous ou texte -> code), finirSurErreur 2 (catch), libererPilote 7
       (finally). Deux imports gagnent un type (TargetInfo, SiteFiche) ; un alias
       `FinishFn` remplace la signature de la closure `finish`.
     preuve-debat-parallele.ts, main 35 -> 18 : lancerServiceJetable 1,
       connecterSocket 2, configurerFournisseurEtLongueur 5, lancerDebat 6,
       rapporterChevauchementEtDeroule 8 (rend le chevauchement). Un import gagne
       `type ChildProcess`.
   Un ecart AVORTE sans ecrire, dit : apres la premiere ecriture, eslint a leve
   un AVERTISSEMENT NOUVEAU sur la preuve (`cid` assigne sans usage au site
   d'appel — la feuille rendait un id que main n'utilisait plus) ; les deux
   fichiers remis a HEAD (git checkout -- fichiers) AVANT de corriger le script,
   lancerDebat rend desormais void, seconde ecriture sans ecart.

2) Preuve VERBATIM (preuve_p5m_verbatim.py, p5m-preuve-verbatim.txt) : rejeu sur
   `git show HEAD:<fichier>` pour les DEUX fichiers, comparaison LIGNE A LIGNE —
   driver.ts 286 lignes identiques (10 983 octets), preuve 246 lignes (9 624
   octets), livres 100 % CRLF.

3) tsc x3 (mini-service, front, scripts) : 0 erreur. eslint : driver.ts identique
   au HEAD (1 avertissement preexistant, `sleep` importe non utilise) ;
   preuve-debat-parallele.ts 0 erreur / 0 avertissement, identique au HEAD
   (worktree detache, retire et verifie absent).
   TROUVAILLE, dite : scripts/preuve-debat-parallele.ts n'est couvert par AUCUN
   projet tsc (le tsconfig du mini-service exclut `scripts`, celui de l'interface
   exclut `mini-services`). Controle cible par un tsconfig TEMPORAIRE etendant
   celui du mini-service (supprime apres) : le fichier livre porte EXACTEMENT
   l'erreur unique que HEAD porte deja (l. 130 = HEAD l. 78 : `mock.listen(PORT,
   "127.0.0.1", r)` — TS2769 sous bun-types). Preexistante, hors perimetre du
   chantier CRAP, laissee telle quelle et signalee.

4) Vitest (mini-services/hermes-chat/test) : 7 fichiers, 144/144 — aucun test ne
   couvre driver.ts ni la preuve (dits).

5) Suite autonome (p5m-suite.txt, pile VIVANTE comme la reference) : 24/38,
   1 ignore, 13 echecs — les 13 MEMES noms que la reference p5h-suite.txt ; les
   144 lignes de garde de test-source-guards.ts identiques a p5l-suite.txt.
   Le runner ne lance pas preuve-debat-parallele.ts (0 occurrence).

6) Pile relancee par la forme DETACHEE (arret par WMI, journal 04:56 : Arret
   termine, 1 superviseur tue, RESTANTS=0, PORTS_OUVERTS=0, state.env et
   arret-propre.flag absents ; Hermes-Web.exe : 5 ports a +21 s). Le bun 3003
   (PID 5284) est ne a 04:56:26, APRES les deux fichiers modifies a 04:55:01.
   launcher.log : « OK agent branche (9140) — c'est la copie du mini-service, le
   chat est vivant ».
   Sonde en trois volets (p5m-sonde.txt, aucune ecriture) :
   - driver.ts, chemins de REFUS executes par le VRAI fichier livre (bun direct),
     3/3 : sans argument -> exit 2 « site inconnu » ; --site gemini-app ->
     exit 1 « est indisponible » ; --site zai sans consigne -> exit 2 « consigne
     manquante » — la ligne JSON du contrat a chaque fois, aucun navigateur,
     aucun verrou.
   - socket webchat:status, 5/5 (module engine.ts charge par le service ;
     driver.ts n'est importe par personne — il est lance en sous-processus pendant
     un tour).
   - aucun dossier de profil / de sortie / fichier de consigne cree (1 puis 1
     element preexistant, db/webchat-profile).
   NON EXERCE, dit : le tour REEL (feuilles preparerOnglet, lancerFluxDuSite,
   livrerResultatPilote, libererPilote — navigateur pilote sur un site tiers) ;
   preuve-debat-parallele.ts ENTIERE (chemins Linux en dur /home/z/my-project,
   hors runner, non executable sur cette machine — la lancer y creerait des
   dossiers sur F: avant d'echouer). Preuves de ces corps : rejeu verbatim + tsc.
   PIEGE PAYE en route, corrige, dit : un fichier .ts sous db/ ENTRE dans le
   type-check de l'interface (tsconfig racine : include **/*.ts, db/ non exclu)
   et y traine le mini-service — 7 fausses erreurs (import.meta.dir, import .ts).
   La sonde P5-l (db/sonde-p5l-refus.ts, citee par p5l-verifs.txt) est devenue
   .mjs (bun importe les .ts depuis un .mjs) : tsc front retour a 0, sonde 5/5.

7) crapper (--no-coverage ; p5m-avant-*.txt, p5m-apres-*.txt, p5m-cliquet-*.txt) :
   driver.ts : GROSSIES 0, BAISSES 1 (36 -> 9), NOUVELLES 5 (2 a 10) ; plafond
   36 -> 17 (parseArgs devient le max du fichier).
   preuve : GROSSIES 0, BAISSES 1 (35 -> 18), NOUVELLES 5 (1 a 8) ; plafond 35 -> 18.
   Zone SERVICE (p5m-service-apres.txt) : 695 fonctions, mediane 4, UNE seule
   au-dessus de 30 — startFakeGateway 56, faux serveur des scripts de test, hors
   perimetre — et testZaiSurface 30, AU SEUIL. Contre 24 au-dessus de 30 au debut
   du chantier P5 (545 fonctions, max 73).

8) Reste dans le perimetre : RIEN. Hors perimetre, laisses tels quels :
   startFakeGateway 56 (scripts/fake-gateway-v2.ts) et testZaiSurface 30
   (providers.ts, au seuil).
"""
ecrit(VERIFS, TEXTE.replace("\n", "\r\n"))
print("p5m-verifs.txt ecrit (CRLF)")

COUV = DOCS / "couverture-reelle.txt"
txt = lit(COUV)
if "## 60 — Séance du 2026-12-04 : P5-m" in txt:
    raise SystemExit("section 60 deja presente")
SECTION = """## 60 — Séance du 2026-12-04 : P5-m — les deux derniers `main` (36 → 9, 35 → 18) — le chantier SERVICE est soldé

Treizième et dernier lot de la liste. `webchat/driver.ts` (le pilote par site)
gardait `main` 36 ; `scripts/preuve-debat-parallele.ts` gardait `main` 35.

### A. Chirurgie (patron P5-c, deux fichiers d'une passe)

`p5m_deux_main_feuilles.py` : tranches par indices relues une à une, corps
verbatim, indentation d'origine ; les `let` réassignés par des callbacks restent
dans l'appelant. driver.ts : `preparerOnglet` 10, `livrerResultatPilote` 9,
`libererPilote` 7, `lancerFluxDuSite` 4, `finirSurErreur` 2 ; deux imports typés,
alias `FinishFn`. preuve : `rapporterChevauchementEtDeroule` 8, `lancerDebat` 6,
`configurerFournisseurEtLongueur` 5, `connecterSocket` 2, `lancerServiceJetable` 1.
Un écart avorté, dit : un avertissement eslint nouveau (`cid` sans usage) après
la première écriture — fichiers remis à HEAD, `lancerDebat` rend void.

### B. Résultat crapper (--no-coverage ; `p5m-avant-*.txt`, `p5m-apres-*.txt`, `p5m-cliquet-*.txt`)

   main (driver)   36 → 9     plafond du fichier 36 → 17
   main (preuve)   35 → 18    plafond du fichier 35 → 18
   GROSSIES 0, BAISSES 2, NOUVELLES 10. Zone SERVICE : 695 fonctions, médiane 4,
   UNE seule au-dessus de 30 — `startFakeGateway` 56, hors périmètre — et
   `testZaiSurface` 30 au seuil. Contre 24 au-dessus de 30 (max 73) à l'ouverture
   du chantier P5.

### C. Vérification (`p5m-verifs.txt`, `p5m-sonde.txt`, `p5m-suite.txt`, `p5m-preuve-verbatim.txt`)

- Rejeu sur `git show HEAD:<fichier>` pour les deux fichiers : 286 et 246 lignes
  identiques, 100 % CRLF.
- tsc ×3 : 0 erreur. eslint identique au HEAD. Trouvaille dite : la preuve
  n'appartient à aucun projet tsc — contrôle ciblé par tsconfig temporaire : elle
  porte exactement l'erreur unique que HEAD porte déjà (`mock.listen`, TS2769),
  préexistante, laissée et signalée.
- Vitest 144/144. Suite autonome 24/38, les 13 mêmes noms, gardes identiques.
- Pile relancée (arrêt détaché, 5 ports à +21 s). Sonde sans écriture : refus
  de `driver.ts` exécutés par le vrai fichier (3/3 : codes de sortie et ligne
  JSON du contrat), socket `webchat:status` 5/5, aucun effet disque. NON
  exercés : le tour réel, et la preuve entière (chemins Linux en dur, hors
  runner). Piège payé, dit : un `.ts` sous db/ entre dans le type-check de
  l'interface — la sonde P5-l est devenue `.mjs`.

### D. Clôture du chantier SERVICE

La liste du périmètre est vide. Hors périmètre, laissés tels quels :
`startFakeGateway` 56 (faux serveur des scripts de test) et `testZaiSurface` 30
(au seuil).
"""
if not txt.endswith("\r\n"):
    txt += "\r\n"
ecrit(COUV, txt + SECTION.replace("\n", "\r\n"))
print("couverture : section 60 ajoutee")

FORK = RACINE / "FORK.md"
txt = lit(FORK)
if "2026-12-04 (179)" in txt:
    raise SystemExit("entree 179 deja presente")
lignes = txt.split("\r\n")
index = None
for i, l in enumerate(lignes):
    if l.startswith("| 2026-12-04 (178) |"):
        index = i
if index is None:
    raise SystemExit("ligne (178) introuvable dans FORK.md")
if not lignes[index].endswith("|"):
    raise SystemExit("ligne (178) sans fermeture de tableau")
ENTREE = (
    "| 2026-12-04 (179) | **P5-m — les deux derniers `main` : driver.ts 36 → 9, preuve-debat-parallele.ts 35 → 18 — chantier SERVICE soldé** "
    "(treizième et dernier lot, patron P5-c, deux fichiers d'une passe). **Chirurgie** calculée (`p5m_deux_main_feuilles.py`) : "
    "tranches par indices 1-based relues une à une avant toute écriture, corps verbatim, `let` réassignés par callbacks gardés dans "
    "l'appelant ; 10 feuilles à objet de dépendances déstructuré ; un avertissement eslint nouveau après la première écriture "
    "(`cid` sans usage), fichiers remis à HEAD, dite. **Preuves** (`p5m-verifs.txt`, `p5m-sonde.txt`, `p5m-suite.txt`, "
    "`p5m-preuve-verbatim.txt`) : rejeu sur `git show HEAD:<fichier>` (286 et 246 lignes identiques, 100 % CRLF) ; GROSSIES 0, "
    "BAISSES 2, NOUVELLES 10 ; zone SERVICE 695 fonctions, UNE seule au-dessus de 30 (startFakeGateway 56, hors périmètre) et "
    "testZaiSurface au seuil, contre 24 (max 73) à l'ouverture du chantier P5 ; tsc ×3, eslint identique au HEAD, Vitest 144/144, "
    "suite 24/38 avec les 13 mêmes noms ; trouvaille dite : la preuve n'appartient à aucun projet tsc et porte l'erreur unique "
    "préexistante de HEAD ; pile relancée (arrêt détaché), sonde sans écriture (refus de driver.ts par le vrai fichier 3/3, socket "
    "5/5, aucun effet disque), tour réel et preuve entière NON exercés, dits ; piège payé, dit : un .ts sous db/ entre dans le "
    "type-check de l'interface (sonde P5-l devenue .mjs). Aucune source d'interface touchée. |"
)
lignes.insert(index + 1, ENTREE)
ecrit(FORK, "\r\n".join(lignes))
print("FORK.md : entree (179) inseree apres (178)")

README = DOCS / "README.md"
txt = lit(README)
if "p5m_deux_main_feuilles.py" in txt:
    raise SystemExit("liste README deja mise a jour")
ancre = (
    "  `p5l_webchat_engine_feuilles.py` + `preuve_p5l_verbatim.py` (P5-l 04/12 — le tour webchat\r\n"
    "  (runWebchatTurn 34) en 4 feuilles a objet de dependances destructure, signature nommee ;\r\n"
    "  preuve par rejeu ; sonde 10/10 : socket + refus executes par le vrai module, sans ecriture).\r\n"
)
if txt.count(ancre) != 1:
    raise SystemExit(f"ancre README en {txt.count(ancre)} exemplaire(s)")
AJOUT = (
    "  `p5m_deux_main_feuilles.py` + `preuve_p5m_verbatim.py` (P5-m 04/12 — les deux derniers `main`\r\n"
    "  (driver.ts 36, preuve-debat-parallele.ts 35) en 10 feuilles, une passe ; chantier SERVICE solde :\r\n"
    "  zone 695 fonctions, une seule au-dessus de 30, hors perimetre ; sonde : refus du pilote 3/3, socket 5/5).\r\n"
)
txt = txt.replace(ancre, ancre + AJOUT)
ecrit(README, txt)
print("README crap : entree P5-m ajoutee (3 lignes)")
