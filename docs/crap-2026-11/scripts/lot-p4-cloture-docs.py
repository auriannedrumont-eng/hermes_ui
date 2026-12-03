"""Clôture du lot P4 (03/12) — classement après lot archivé, README, couverture-reelle §22, FORK.md (140)."""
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


# ── Classement après lot : les trois passes + le delta, archivés ──
for src, dst in (("lotp4-crap-interface.txt", "lot-p4-crap-interface.txt"),
                 ("lotp4-crap-service.txt", "lot-p4-crap-service.txt"),
                 ("lotp4-crap-outillage.txt", "lot-p4-crap-outillage.txt"),
                 ("lotp4-classement.txt", "lot-p4-classement.txt")):
    shutil.copyfile(SCRATCH / src, DOCS / dst)
    assert (DOCS / dst).stat().st_size > 0
print("classement : 4 fichiers archivés")

# ── couverture-reelle.txt : §22 ──
p_cov = DOCS / "couverture-reelle.txt"
cov = lire_crlf(p_cov)
assert cov.count("## 22 ") == 0
cov = cov.rstrip("\n") + "\n" + """
## 22 — Séance du 2026-12-03 : clôture du lot P4 — classement après lot

Le lot « termine tous les chantiers » est fermé : P4-a (HermesWebPage 93 → 26),
P4-b (WebchatSection 75 → 21), P4-c (ProviderCard 69 → 4), P4-d (ModelPicker
57 → 22), P4-e (ModePicker 56 → 18) — commits 135 à 139, chaque étape avec
sa preuve par rejeu (octet par octet), tsc ×3, eslint comparé sur worktree,
Vitest 144/144, suite autonome comparée par noms, pile relevée par
Hermes-Web.exe et rendu servi identique avant/après en clics réels.

Classement crapper (--no-coverage) après lot, trois passes séparées, delta
contre le snapshot d'audit hotspots.json du 25/11 — `lot-p4-classement.txt`,
`lot-p4-crap-{interface,service,outillage}.txt`. La couverture n'est pas
mesurée : CRAP = CC², c'est la colonne CC qui se lit.

   Interface (src)  : 527 fonctions, moyenne 7,2, médiane 3 — 26 au-dessus de 30, max 78
   Service          : 544 fonctions, moyenne 7,6, médiane 4 — 24 au-dessus de 30, max 73
   Outillage        : 375 fonctions, moyenne 9,1, médiane 4 — tests et sondes, à part

BAISSES depuis l'audit (le chantier) : registerTurnHandlers 77 → 1 ·
useChatSocketEvents 81 → 10 · useHermesChat 86 → 16 · ProviderCard 69 → 4 ·
useTurnActions 70 → 5 · HermesWebPage 82 → 26 · runAssistantTurn 84 → 28 ·
WebchatSection 75 → 21 · ModelPicker 57 → 22 · ModePicker 48 → 18 ·
Sidebar 74 → 44 — et les registres de conversations.ts à 1 depuis P1.
HAUSSES depuis l'audit, HORS lot (autres chantiers de la semaine, à traiter
en premier) : ArtifactBody 72 → 78 (+6) · useConversations 42 → 46 (+4) ·
ChatHeader 34 → 37 (+3) · parseModelOptions 66 → 68 (+2) · buildArtifacts
36 → 49. Les « 36 → » de l'outillage sont un artefact du snapshot (valeur
plafonnée à l'audit), pas des régressions à lire.
Prochain candidat côté interface : AddProviderPanel 37 (même fichier que
ProviderCard, P4-c). Côté service, hors registres : testProviderKey 73,
buildMessageVersionsMethods 73, createLlmPool 69, parseModelOptions 68.

Build final : pile relevée par Hermes-Web.exe après le commit 139 — build
production 26 s, .next/build-rev = 3053f7b (= HEAD), 14/14 chunks 200 sur
:81, 9140 tenu par le python-portable du dossier, « mode gateway » ; rendu
servi contrôlé sur les trois surfaces du lot (Fournisseurs 11 361 et
sélecteur de mode 14 600 caractères : IDENTIQUES aux références d'avant ;
sélecteur de modèle : identique hors identifiants auto-générés de Radix).
Puis push.
"""
ecrire_crlf(p_cov, cov)
print("couverture-reelle.txt : §22 ajoutée")

# ── README.md ──
p_rd = DOCS / "README.md"
rd = lire_crlf(p_rd)
lignes = rd.split("\n")

i = ligne_unique(lignes, "| `p4e-mode-picker-avant.txt` / `-apres.txt` / `p4e-preuve-verbatim.txt` / `p4e-verifs.txt` |")
lignes.insert(i + 1, "| `lot-p4-classement.txt` / `lot-p4-crap-{interface,service,outillage}.txt` | Clôture du lot P4 (03/12) — classement crapper après lot, trois passes, delta contre hotspots.json (baisses du chantier, hausses hors lot, prochain candidat AddProviderPanel 37) ; build final build-rev = HEAD 139, rendu servi contrôlé sur les trois surfaces. |")

i = ligne_unique(lignes, "Prochaines cibles (classement après la vague 7 complète, mis à jour P3-c) :")
j = ligne_unique(lignes, "le chantier CRAP atteint son objectif posé à l'ouverture.")
assert j > i
lignes[i:j + 1] = """Prochaines cibles (classement après le lot P4, mis à jour 03/12 —
`lot-p4-classement.txt`, delta contre `hotspots.json` du 25/11) :
plus aucune fonction de production au-dessus de CC 100 ; les hooks du chat
sont tous sous la barre des 30 (useHermesChat 16 · useChatSocketEvents 10 ·
useTurnActions 9), la page d'accueil aussi (26), et les quatre grands écrans
du lot P4 sont traités (WebchatSection 75 → 21 · ProviderCard 69 → 4 ·
ModelPicker 57 → 22 · ModePicker 56 → 18). Interface : 527 fonctions, 26
au-dessus de 30, max 78 (ArtifactBody). Côté service, hors des registres à 1
depuis P1, 24 fonctions dépassent 30 (testProviderKey 73 ·
buildMessageVersionsMethods 73 · createLlmPool 69 · parseModelOptions 68).
Grossies depuis l'audit, hors lot, à traiter en premier : ArtifactBody 72 → 78,
useConversations 42 → 46, ChatHeader 34 → 37. Prochain candidat côté
interface : AddProviderPanel 37 (même fichier que ProviderCard, P4-c). La
couverture n'est pas mesurée (CRAP = CC²) —
le chantier CRAP atteint son objectif posé à l'ouverture.""".split("\n")

ecrire_crlf(p_rd, "\n".join(lignes))
print("README.md : table Contenu + Prochaines cibles réécrites")

# ── FORK.md §9 : entrée (140) ──
p_fk = RACINE / "FORK.md"
fk = lire_crlf(p_fk)
lignes = fk.split("\n")
i139 = ligne_unique(lignes, "| 2026-12-03 (139) |")
assert not any(l.startswith("| 2026-12-03 (140) |") for l in lignes)
entree = ("| 2026-12-03 (140) | **Clôture du lot P4 « termine tous les chantiers » — classement après lot, "
          "build final, push.** Le lot ferme P4-a (HermesWebPage 93 → 26), P4-b (WebchatSection 75 → 21), P4-c "
          "(ProviderCard 69 → 4), P4-d (ModelPicker 57 → 22), P4-e (ModePicker 56 → 18) — commits 135 à 139, "
          "chacun avec preuve par rejeu octet par octet, tsc ×3, eslint comparé sur worktree, Vitest 144/144, "
          "suite autonome comparée par noms, pile relevée par Hermes-Web.exe et rendu servi identique avant/après "
          "en clics réels. **Classement** crapper après lot, trois passes, delta contre hotspots.json du 25/11 "
          "(docs/crap-2026-11/lot-p4-classement.txt + lot-p4-crap-{interface,service,outillage}.txt) : "
          "interface 527 fonctions, 26 au-dessus de 30, max 78 (ArtifactBody) ; service 544 fonctions, 24 "
          "au-dessus de 30, max 73. Baisses du chantier : registerTurnHandlers 77 → 1, useHermesChat 86 → 16, "
          "useChatSocketEvents 81 → 10, useTurnActions 70 → 5, HermesWebPage 82 → 26, runAssistantTurn 84 → 28, "
          "WebchatSection 75 → 21, ProviderCard 69 → 4, ModelPicker 57 → 22, ModePicker 48 → 18, Sidebar 74 → 44. "
          "Hausses depuis l'audit, HORS lot (autres chantiers de la semaine) : ArtifactBody 72 → 78, "
          "useConversations 42 → 46, ChatHeader 34 → 37, parseModelOptions 66 → 68, buildArtifacts 36 → 49. "
          "Prochain candidat interface : AddProviderPanel 37 (même fichier que ProviderCard). La couverture n'est "
          "pas mesurée (CRAP = CC²). **Build final** : pile relevée après le commit 139 — build production 26 s, "
          ".next/build-rev = 3053f7b (= HEAD), 14/14 chunks 200 sur :81, 9140 tenu par le python-portable du "
          "dossier, « mode gateway » ; rendu servi contrôlé sur les trois surfaces du lot (Fournisseurs 11 361 "
          "et sélecteur de mode 14 600 caractères identiques aux références d'avant ; sélecteur de modèle "
          "identique hors identifiants auto-générés de Radix). Incidents d'environnement de la séance, hors "
          "code : python-dotenv sans dossier après l'étape dépendances du lanceur (1 démarrage raté sur 6, "
          "réparé par force-reinstall ciblé, import prouvé) ; le démon du harnais navigateur meurt à chaque "
          "relance de pile (reprise au second appel). Ce commit ne touche aucune source d'interface : "
          ".next/build-rev réaligné sur le nouveau HEAD après preuve que le diff src/ est vide. |")
lignes.insert(i139 + 1, entree)
ecrire_crlf(p_fk, "\n".join(lignes))
print("FORK.md : entrée (140) insérée après (139)")
