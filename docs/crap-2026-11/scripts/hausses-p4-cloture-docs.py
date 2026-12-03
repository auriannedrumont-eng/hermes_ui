"""Clôture des hausses hors lot (03/12) — classement archivé, README, couverture-reelle §27, FORK.md (145)."""
import shutil
from pathlib import Path

DOCS = Path(__file__).resolve().parents[1]
RACINE = DOCS.parents[1]
SCRATCH = Path("F:/hermes/data/cache/scratch")


def lire_crlf(p):
    return p.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire_crlf(p, txt):
    p.write_bytes(txt.replace("\n", "\r\n").encode("utf-8"))
    assert lire_crlf(p) == txt


def ligne_unique(lignes, prefixe):
    trouves = [i for i, l in enumerate(lignes) if l.startswith(prefixe)]
    assert len(trouves) == 1, f"{prefixe!r} : {len(trouves)} ligne(s)"
    return trouves[0]


# ── Classement après les trois hausses : les trois passes + le delta, archivés ──
for src, dst in (("hausses-crap-interface.txt", "hausses-p4-crap-interface.txt"),
                 ("hausses-crap-service.txt", "hausses-p4-crap-service.txt"),
                 ("hausses-crap-outillage.txt", "hausses-p4-crap-outillage.txt"),
                 ("hausses-classement.txt", "hausses-p4-classement.txt")):
    shutil.copyfile(SCRATCH / src, DOCS / dst)
    assert (DOCS / dst).stat().st_size > 0
print("classement : 4 fichiers archivés")

# ── couverture-reelle.txt : §27 ──
p_cov = DOCS / "couverture-reelle.txt"
cov = lire_crlf(p_cov)
assert cov.count("## 27 ") == 0
cov = cov.rstrip("\n") + "\n" + """
## 27 — Séance du 2026-12-03 : clôture des hausses hors lot — classement final

Les trois fonctions qui avaient GROSSI depuis l'audit du 25/11, hors lot P4,
sont traitées dans la même séance que le dernier écran du lot : P4-f
(AddProviderPanel 37 → 7), P4-g (ArtifactBody 78 → 8), P4-h (useConversations
46 → 16), P4-i (ChatHeader 37 → 8) — commits 141 à 144, chacun avec sa preuve
par rejeu (octet par octet), tsc ×3, eslint comparé sur worktree, Vitest
144/144, suite autonome comparée par noms, pile relevée par Hermes-Web.exe et
rendu servi identique avant/après en clics réels.

Classement crapper (--no-coverage) après les trois hausses, trois passes
séparées, delta contre le snapshot d'audit hotspots.json du 25/11 —
`hausses-p4-classement.txt`, `hausses-p4-crap-{interface,service,outillage}.txt`.
La couverture n'est pas mesurée : CRAP = CC², c'est la colonne CC qui se lit.

   Interface (src)  : 558 fonctions, moyenne 6,9, médiane 4 — 22 au-dessus de 30 (26 après le lot P4), max 57
   Service          : 544 fonctions, moyenne 7,6, médiane 4 — 24 au-dessus de 30, max 73 (inchangé)
   Outillage        : 375 fonctions, moyenne 9,1, médiane 4 — inchangé (tests et sondes, à part)
   Delta            : 40 stables, 22 hausses, 63 baisses

BAISSES dues aux quatre chantiers de la séance : ArtifactBody 72 → 8 ·
useConversations 42 → 16 · ChatHeader 34 → 8 · AddProviderPanel 37 → 7 (la
dernière n'était pas une hausse, c'était le prochain candidat du lot).
HAUSSES depuis l'audit, restantes : plus AUCUNE dans l'interface. Côté service,
hors registres : buildArtifacts 36 → 49, parseModelOptions 66 → 68. Les
« 36 → » de l'outillage sont un artefact du snapshot (valeur plafonnée à
l'audit), pas des régressions à lire.

Prochaines cibles côté interface, par ordre décroissant : AgentMotorBlocs 57 ·
SystemSection 55 · ExtensionRow 54 · StorageSection 54 · useChatStream 54 ·
AgentMotorCard 52 · MessageList 47 · Composer 45 · Sidebar 44. Côté service :
testProviderKey 73, buildMessageVersionsMethods 73, createLlmPool 69,
parseModelOptions 68.

Incidents d'ENVIRONNEMENT de la séance, hors code : l'étape dépendances du
lanceur a laissé le python portable sans python-dotenv / ruamel.yaml (dist-info
sans dossiers) à DEUX des cinq démarrages (P4-f, P4-h) — « No module named
'dotenv' », passerelle 9140 à terre, réparé chaque fois par force-reinstall
ciblé puis relance. Les trois autres démarrages : « dépendances PROUVÉES par
import » du premier coup ; à chaque boot la copie du mini-service gagne la
course au port 9140 (ligne « le port est occupé mais la sonde n'a pas prouvé
que c'est NOTRE passerelle » du lanceur, sans effet : 9140 tenu par le
python-portable du dossier, « mode gateway », aucun bandeau).
"""
ecrire_crlf(p_cov, cov)
print("couverture-reelle.txt : §27 ajoutée")

# ── README.md ──
p_rd = DOCS / "README.md"
rd = lire_crlf(p_rd)
lignes = rd.split("\n")

i = ligne_unique(lignes, "| `p4i-chat-header-avant.txt` / `-apres.txt` / `p4i-preuve-verbatim.txt` / `p4i-verifs.txt` |")
lignes.insert(i + 1, "| `hausses-p4-classement.txt` / `hausses-p4-crap-{interface,service,outillage}.txt` | Clôture des hausses hors lot (03/12) — classement crapper après P4-f/g/h/i, trois passes, delta contre hotspots.json (interface 558 fonctions, 22 au-dessus de 30, max 57 ; plus aucune hausse dans l'interface ; prochaines cibles AgentMotorBlocs 57, SystemSection 55…). |")

i = ligne_unique(lignes, "Prochaines cibles (classement après le lot P4 et ses trois hausses hors lot,")
j = ligne_unique(lignes, "le chantier CRAP atteint son objectif posé à l'ouverture.")
assert j > i
lignes[i:j + 1] = """Prochaines cibles (classement final du 03/12, après le lot P4 et ses quatre
chantiers de séance — `hausses-p4-classement.txt`, delta contre
`hotspots.json` du 25/11) : plus aucune fonction de production au-dessus de CC
100 ; les hooks du chat sont tous sous la barre des 30 (useHermesChat 16 ·
useChatSocketEvents 10 · useTurnActions 9 · useConversations 16), la page
d'accueil aussi (26), les six écrans du lot P4 (WebchatSection 75 → 21 ·
ProviderCard 69 → 4 · ModelPicker 57 → 22 · ModePicker 56 → 18 · AddProviderPanel
37 → 7), le corps du panneau d'artefact (ArtifactBody 78 → 8) et l'en-tête du
chat (ChatHeader 37 → 8). Interface : 558 fonctions, 22 au-dessus de 30 (26
après le lot), max 57 ; PLUS AUCUNE HAUSSE depuis l'audit dans l'interface.
Par ordre décroissant : AgentMotorBlocs 57 · SystemSection 55 · ExtensionRow 54
· StorageSection 54 · useChatStream 54 · AgentMotorCard 52 · MessageList 47 ·
Composer 45 · Sidebar 44. Côté service, hors des registres à 1 depuis P1, 24
fonctions dépassent 30 (testProviderKey 73 · buildMessageVersionsMethods 73 ·
createLlmPool 69 · parseModelOptions 68 ; hausses restantes : buildArtifacts
36 → 49, parseModelOptions 66 → 68). La couverture n'est pas mesurée (CRAP =
CC²) — le chantier CRAP atteint son objectif posé à l'ouverture.""".split("\n")

ecrire_crlf(p_rd, "\n".join(lignes))
print("README.md : table Contenu + Prochaines cibles réécrites")

# ── FORK.md §9 : entrée (145) ──
p_fk = RACINE / "FORK.md"
fk = lire_crlf(p_fk)
lignes = fk.split("\n")
i144 = ligne_unique(lignes, "| 2026-12-03 (144) |")
assert not any(l.startswith("| 2026-12-03 (145) |") for l in lignes)
entree = ("| 2026-12-03 (145) | **Clôture des hausses hors lot — classement final, skill, build-rev réaligné, push.** "
          "La séance a traité AddProviderPanel 37 → 7 (P4-f, 141), ArtifactBody 78 → 8 (P4-g, 142), useConversations "
          "46 → 16 (P4-h, 143) et ChatHeader 37 → 8 (P4-i, 144) — les trois fonctions qui avaient grossi depuis l'audit "
          "du 25/11 sont en baisse, plus aucune hausse ne reste dans l'interface. **Classement** crapper après les "
          "quatre chantiers, trois passes, delta contre hotspots.json (docs/crap-2026-11/hausses-p4-classement.txt + "
          "hausses-p4-crap-{interface,service,outillage}.txt) : interface 558 fonctions, moyenne 6,9, 22 au-dessus de "
          "30 (26 après le lot), max 57 (AgentMotorBlocs) ; service 544 fonctions, 24 au-dessus de 30, max 73 "
          "(inchangé) ; outillage inchangé ; delta 40 stables, 22 hausses (aucune d'interface : les « 36 → » de "
          "l'outillage sont un artefact du snapshot ; côté service buildArtifacts 36 → 49, parseModelOptions 66 → "
          "68), 63 baisses. Prochaines cibles interface : AgentMotorBlocs 57 · SystemSection 55 · ExtensionRow 54 · "
          "StorageSection 54 · useChatStream 54. La couverture n'est pas mesurée (CRAP = CC²). **Skill hermes-web** : "
          "la règle « l'ouvrant avalé par l'ancre est réémis par la feuille » (faite deux fois dans la séance, P4-f et "
          "P4-i) est écrite dans references/decoupage-feuilles.md, avec la limite « clés de props non comparables dans "
          "le bundle minifié pour des deps en objets littéraux » (P4-h : preuve par hash de chunk et horodatage) et "
          "l'état de la concentration connu mis à jour. **Incidents d'environnement**, hors code : le python portable "
          "cassé par l'étape dépendances du lanceur à 2 des 5 démarrages (No module named 'dotenv' — réparé par "
          "force-reinstall ciblé, relance), la course au port 9140 gagnée par la copie du mini-service à chaque boot. "
          "Ce commit ne touche aucune source d'interface : .next/build-rev réaligné sur le nouveau HEAD après preuve "
          "que le diff src/ est vide. |")
lignes.insert(i144 + 1, entree)
ecrire_crlf(p_fk, "\n".join(lignes))
print("FORK.md : entrée (145) insérée après (144)")
