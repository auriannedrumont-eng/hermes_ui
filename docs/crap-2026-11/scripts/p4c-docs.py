"""Docs P4-c (03/12) — couverture-reelle.txt §19, README, FORK.md (137)."""
from pathlib import Path

DOCS = Path(__file__).resolve().parents[1]
RACINE = DOCS.parents[1]


def lire_crlf(p):
    return p.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire_crlf(p, txt):
    p.write_bytes(txt.replace("\n", "\r\n").encode("utf-8"))
    assert lire_crlf(p) == txt


def ligne_unique(lignes, prefixe):
    trouves = [i for i, l in enumerate(lignes) if l.startswith(prefixe)]
    assert len(trouves) == 1, f"{prefixe!r} : {len(trouves)} ligne(s)"
    return trouves[0]


# ── couverture-reelle.txt : §19 ──
p_cov = DOCS / "couverture-reelle.txt"
cov = lire_crlf(p_cov)
assert cov.count("## 19 ") == 0
cov = cov.rstrip("\n") + "\n" + """
## 19 — Séance du 2026-12-03 : P4-c — ProviderCard en feuilles (69 → 4)

Demande (suite de P4-b, lot « termine tous les chantiers ») : ProviderCard 69
(src/components/settings/providers-section.tsx, 765 lignes CRLF) — la carte
fournisseur de Paramètres → Fournisseurs / Clés de services : porte-clés
multi-clés, test réel exécuté par le service, stratégie d'ordre d'utilisation,
adresse éditable, deux gardes destructives (ConfirmDestructiveDialog).

### A. Chirurgie (une passe scriptée, corps CALCULÉS — HEAD découpé, aucun
### renommage, zéro transcription)

`scripts/p4c_provider_card_feuilles.py` :
- sept feuilles de module : ajouterCle · testerCle · retirerCle ·
  retirerFournisseur · appliquerStrategie · enregistrerAdresseAvancee ·
  reinitialiserAdresse (async) — api, toast et setters React en deps
  explicites sous le MÊME NOM, déstructurés en tête de feuille (le corps
  reste verbatim) ; les handlers d'origine deviennent des wrappers d'une
  ligne ;
- cinq blocs JSX en composants feuille : EnTeteCarte · GardesDestructives ·
  ListeCles · FormulaireAjoutCle · ReglagesAvancesFournisseur — props du
  même nom que les variables de la carte, corps verbatim ; EnTeteCarte
  réémet le <div className="flex items-center gap-2.5"> avalé par l'ancre,
  les quatre autres rendent un fragment (aucun nœud DOM ajouté). Les
  commentaires qui PRÉCÈDENT un bloc restent au site d'appel, ceux qui sont
  DANS un bloc partent avec leur corps.

Incident de séance : la première écriture a posé des en-têtes de feuilles
corrompus (frappés à la main : « keySecret: *** ») — tsc front l'a pris à la
première passe. Fichier remis à HEAD, six lignes corrigées, garde ajoutée au
script (avorte AVANT toute écriture si un gabarit contient « *** » ou « ... »).
Les corps déplacés, eux, sont découpés programmatiquement — jamais touchés.

`scripts/preuve_p4c_verbatim.py` : rejeu de la transformation sur 304dcdc
(git show, aucune copie nécessaire) — fichier livré comparé OCTET PAR OCTET,
OK (765 → 1052 lignes).

### B. Résultat crapper (--no-coverage ; AVANT = HEAD 304dcdc, arbre propre —
### APRÈS = fichier réel — `p4c-providers-section-{avant,apres}.txt`)

   ProviderCard               69 → 4
   ReglagesAvancesFournisseur —   11 (feuille, la plus lourde)
   ajouterCle                 —   11
   ListeCles · enregistrerAdresseAvancee · testerCle — 8
   les autres feuilles        ≤ 7
   AddProviderPanel           37 → 37 (inchangé, même fichier, hors périmètre)
Aucune fonction existante n'a grossi (cliquet) ; plus aucune fonction de la
carte au-dessus de 11.

### C. Vérification (`p4c-verifs.txt`)

- tsc ×3 : 0 erreur. eslint : 0 erreur, 1 avertissement antérieur (useEffect
  inutilisé, L19) avant comme après (worktree détaché).
- Vitest : 144/144. Suite autonome : 22/38 — les 13 noms d'échecs de la
  référence du lot (worktree HEAD, même séance) identiques ; 2 échecs neufs,
  environnement seulement (EBUSY : test-agent-resolution renomme
  hermes-agent/, test-pool-ghost-streams renomme db/hermes-chat.sqlite —
  fichiers tenus par la pile vivante, ces deux tests passent dans le worktree).
- Pile relevée par l'entrée réelle (Hermes-Web.exe) : build production 22 s,
  build-rev 304dcdc, 14/14 chunks 200 sur :81, chunk servi portant les clés
  de props des feuilles (0 dans HEAD). L'avertissement 9140 au boot est la
  course documentée (PID = python-portable du dossier, mini-service « mode
  gateway ») — aucun bandeau [HERMES_OFFLINE].
- Rendu servi (1440x900, clics réels) : DOM de la section Fournisseurs
  IDENTIQUE octet par octet avant/après, replié (11 361 caractères) comme
  déplié (20 247) ; frappe « Essai » dans l'étiquette → « Ajouter » reste
  désactivé ; Entrée sur clé vide → garde, aucun toast ; « Tester » sur la
  clé origin → « Test… » désactivé puis retour en 1,1 s, statut inchangé ;
  brouillon effacé, dialogue fermé.
- Chemins NON exercés (corps verbatim + preuve par rejeu, non joués pour ne
  pas muter la configuration) : ajout réel de clé, retraits, stratégie,
  enregistrement et réinitialisation d'adresse.
"""
ecrire_crlf(p_cov, cov)
print("couverture-reelle.txt : §19 ajoutée")

# ── README.md : table Contenu, bilan Refactoring, séance, prochaines cibles, scripts ──
p_rd = DOCS / "README.md"
rd = lire_crlf(p_rd)
lignes = rd.split("\n")

i = ligne_unique(lignes, "| `p4b-webchat-section-avant.txt` / `-apres.txt` / `p4b-preuve-verbatim.txt` / `p4b-verifs.txt` |")
lignes.insert(i + 1, "| `p4c-providers-section-avant.txt` / `-apres.txt` / `p4c-preuve-verbatim.txt` / `p4c-verifs.txt` | P4-c (03/12) — classement crapper du fichier AVANT (HEAD 304dcdc) et APRÈS (ProviderCard 69 → 4, ReglagesAvancesFournisseur 11 max) ; preuve par rejeu sur git show (octet par octet) ; tsc ×3, eslint 0 erreur (1 avertissement antérieur), Vitest 144/144, suite (13 noms identiques + 2 EBUSY pile vivante), pile relevée par Hermes-Web.exe, rendu servi (DOM identique avant/après, clics réels). |")

i = ligne_unique(lignes, "| WebchatSection (settings/webchat-section.tsx) | 75 | 21 |")
lignes.insert(i + 1, "| ProviderCard (settings/providers-section.tsx) | 69 | 4 | 7 feuilles de module VERBATIM (ajouterCle 11 · testerCle 8 · enregistrerAdresseAvancee 8 · reinitialiserAdresse 4 · retirerCle · retirerFournisseur · appliquerStrategie 3) + 5 composants feuille (ReglagesAvancesFournisseur 11 · ListeCles 8 · EnTeteCarte 7 · FormulaireAjoutCle 6 · GardesDestructives 5 — JSX verbatim, fragments), api/toast/setters en deps explicites sous le même nom, handlers d'origine en wrappers, preuve par rejeu sur git show — P4-c, 03/12 |")

i = ligne_unique(lignes, "relevée par Hermes-Web.exe, rendu servi vérifié (clics réels).")
lignes[i + 1:i + 1] = """
P4-c (2026-12-03, §19 de couverture-reelle.txt) : **ProviderCard
69 → 4** (settings/providers-section.tsx) — la carte fournisseur de
Paramètres. Sept feuilles de module (ajouterCle 11 · testerCle 8 ·
enregistrerAdresseAvancee 8 · reinitialiserAdresse · retirerCle ·
retirerFournisseur · appliquerStrategie) et cinq blocs JSX en composants
feuille (ReglagesAvancesFournisseur 11 · ListeCles 8 · EnTeteCarte 7 ·
FormulaireAjoutCle 6 · GardesDestructives 5) ; api, toast et setters en deps
explicites sous le même nom, handlers d'origine réduits à des wrappers ;
corps CALCULÉS (HEAD découpé), preuve par REJEU sur git show, octet par
octet (`preuve_p4c_verbatim.py`) ; tsc ×3, eslint 0 erreur (1 avertissement
antérieur), Vitest 144/144, suite 22/38 (13 noms identiques + 2 EBUSY pile
vivante), pile relevée par Hermes-Web.exe, rendu servi IDENTIQUE avant/après
(DOM octet pour octet, clics réels). Incident : en-têtes frappés à la main
corrompus à la première écriture — fichier remis à HEAD, garde ajoutée au
script.""".split("\n")

i = ligne_unique(lignes, "aussi (26) ; reste côté production : les grands écrans (WebchatSection 75 ·")
assert lignes[i + 1].startswith("ProviderCard 69 · ModelPicker 57 · ModePicker 56), traités dans la même")
lignes[i:i + 2] = ["aussi (26) ; reste côté production : les grands écrans (WebchatSection 21",
                   "depuis P4-b · ProviderCard 4 depuis P4-c ; reste ModelPicker 57 · ModePicker",
                   "56), traités dans la même"]

i = ligne_unique(lignes, "  verbatim découpés du HEAD, preuve par rejeu sur git show, octet par octet).")
lignes[i + 1:i + 1] = ["  `p4c_provider_card_feuilles.py` + `preuve_p4c_verbatim.py` (P4-c 03/12 —",
                       "  ProviderCard : 7 feuilles de module + 5 composants feuille, corps",
                       "  verbatim découpés du HEAD, garde anti-gabarit-corrompu, preuve par rejeu",
                       "  sur git show, octet par octet)."]

ecrire_crlf(p_rd, "\n".join(lignes))
print("README.md : 5 insertions")

# ── FORK.md §9 : entrée (137) ──
p_fk = RACINE / "FORK.md"
fk = lire_crlf(p_fk)
lignes = fk.split("\n")
i136 = ligne_unique(lignes, "| 2026-12-03 (136) |")
assert not any(l.startswith("| 2026-12-03 (137) |") for l in lignes)
entree = ("| 2026-12-03 (137) | **P4-c — ProviderCard en feuilles (69 → 4)** (suite de P4-b : la carte "
          "fournisseur de Paramètres → Fournisseurs / Clés de services — porte-clés multi-clés, test réel, "
          "stratégie d'ordre, adresse éditable, deux gardes destructives). **Chirurgie** en une passe scriptée "
          "(docs/crap-2026-11/scripts/p4c_provider_card_feuilles.py) : sept feuilles de module (ajouterCle 11, "
          "testerCle 8, retirerCle, retirerFournisseur, appliquerStrategie, enregistrerAdresseAvancee 8, "
          "reinitialiserAdresse — async, api/toast/setters React en deps explicites sous le MÊME NOM, handlers "
          "d'origine réduits à des wrappers d'une ligne) et cinq blocs JSX en composants feuille (EnTeteCarte 7, "
          "GardesDestructives 5, ListeCles 8, FormulaireAjoutCle 6, ReglagesAvancesFournisseur 11 — props du même "
          "nom que les variables de la carte, corps verbatim ; EnTeteCarte réémet le div avalé par l'ancre, les "
          "quatre autres rendent un fragment — aucun nœud DOM ajouté). **Corps CALCULÉS** (HEAD découpé, aucun "
          "renommage — zéro transcription). Incident de séance : des en-têtes de feuilles frappés à la main "
          "étaient corrompus (« keySecret: *** ») — tsc l'a pris à la première écriture, fichier remis à HEAD, "
          "garde anti-gabarit-corrompu ajoutée au script (avorte avant toute écriture). **Preuve** : "
          "preuve_p4c_verbatim.py, rejeu sur 304dcdc (git show) — OCTET PAR OCTET, OK (765 → 1052 lignes). "
          "**Vérifié** : tsc ×3 0 erreur ; eslint 0 erreur, 1 avertissement antérieur (useEffect inutilisé) "
          "avant comme après (worktree détaché) ; Vitest 144/144 ; suite autonome 22/38 — les 13 noms d'échecs "
          "de la référence (worktree HEAD, même séance) identiques, 2 échecs neufs = EBUSY pile vivante "
          "(test-agent-resolution renomme hermes-agent/, test-pool-ghost-streams renomme db/hermes-chat.sqlite ; "
          "ils passent dans le worktree) ; pile relevée par l'entrée réelle Hermes-Web.exe (build production 22 s, "
          "build-rev 304dcdc, 14/14 chunks 200 sur :81, chunk servi portant les clés de props des feuilles — 0 "
          "dans HEAD ; l'avertissement 9140 au boot est la course documentée : PID = python-portable du dossier, "
          "mini-service « mode gateway », aucun bandeau offline) ; rendu servi au navigateur 1440x900 en clics "
          "réels : DOM de la section IDENTIQUE octet pour octet avant/après, replié (11 361 caractères) comme "
          "déplié (20 247) ; frappe « Essai » dans l'étiquette → « Ajouter » reste désactivé ; Entrée sur clé "
          "vide → garde de ajouterCle, aucun toast ; « Tester » sur la clé origin → « Test… » désactivé puis "
          "retour en 1,1 s, statut inchangé ; brouillon effacé, dialogue fermé. Chemins NON exercés (corps "
          "verbatim + preuve par rejeu, non joués pour ne pas muter la configuration) : ajout réel de clé, "
          "retraits de clé/fournisseur, stratégie, enregistrement et réinitialisation d'adresse. crapper : "
          "ProviderCard 4 ; AddProviderPanel 37 inchangé (même fichier, hors périmètre — candidat P4-f). "
          "Reste la file : ModelPicker 57 · ModePicker 56. |")
lignes.insert(i136 + 1, entree)
ecrire_crlf(p_fk, "\n".join(lignes))
print("FORK.md : entrée (137) insérée après (136)")
