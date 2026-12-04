"""P4-ac — documentation : couverture-reelle.txt (section 47), FORK.md §9
(entree 166), docs/crap-2026-11/README.md (liste des scripts) et CRLF du
fichier de verifications. Toutes les ecritures sont verifiees par relecture.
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


verifs = DOCS / "p4ac-verifs.txt"
brut = verifs.read_bytes().decode("utf-8")
if "\r\n" not in brut:
    ecrit(verifs, brut.replace("\n", "\r\n"))
    print("verifs : CRLF")

COUV = DOCS / "couverture-reelle.txt"
txt = lit(COUV)
if "## 47 — Séance du 2026-12-04 : P4-ac" in txt:
    raise SystemExit("section 47 deja presente")
SECTION = """## 47 — Séance du 2026-12-04 : P4-ac — AgentMotorReplis 30 → 12 (classement de l'interface soldé)

Demande (vingt-deuxième et DERNIÈRE cible du chantier d'interface) :
AgentMotorReplis 30 (settings/agent-motor-card.tsx) — le bloc des replis de la
carte moteur : lien « Hermes est installé sur un autre poste » et son étape
guidée, historique, lien documents générés.

### A. Chirurgie (une passe scriptée, corps CALCULÉS — HEAD découpé)

1. `p4ac_agent_motor_replis_feuilles.py` : les deux gestes de la gateway distante
   sortent en fonctions de module, corps verbatim — `relierGateway` 8 (28 lignes)
   et `debrancherGateway` 4 (19 lignes). Leurs `onClick={async () => { … }}`
   deviennent des enveloppes d'une ligne à objet `deps` déstructuré sous le même
   nom, donc le corps ne change pas d'un caractère.
2. L'historique sort en `HistoriqueEtapes` 4 (`<details>` natif, compte honnête)
   et `LigneJournal` 6 ; la prop porte le nom de la variable du corps (`e`), donc
   l'item de la boucle devient un appel sans reprise.
3. Le formulaire « autre poste » reste dans l'orchestrateur : ses trois états et
   `toast` y vivaient déjà. CC 30 → 12.

### B. Résultat crapper (--no-coverage ; AVANT = HEAD 327a6a8 — APRÈS = fichier
### livré — `p4ac-agent-motor-{avant,apres}.txt`)

   AgentMotorReplis   30 → 12   (relierGateway 8 · LigneJournal 6 ·
                                 HistoriqueEtapes 4 · debrancherGateway 4)
   (25 fonctions avant, 29 après) — GROSSIES 0, BAISSES 1, NOUVELLES 4
(`p4ac-cliquet.txt`). Le plafond du fichier passe de 30 à 15 (ApercuNotes,
antérieur). Interface entière (`p4ac-crap-interface.txt`) : 739 fonctions,
AUCUNE au-dessus de 30, max 29 (useDictation).

### C. Vérification (`p4ac-verifs.txt`, `p4ac-agent-motor-preuve-verbatim.txt`,
### `p4ac-ecrans-compare.txt`)

- tsc ×3 : 0 erreur. eslint : 1 erreur + 1 avertissement avant ET après, MÊMES
  règles (`react-hooks/preserve-manual-memoization` sur le `useMemo` de
  `useVerifieLabel`, `logAt` inutilisé) — antérieurs au diff. Vitest : 144/144.
  Suite autonome : 26/38 (worktree détaché) → 24/38 — 18 noms identiques, les
  deux de plus sont la paire EBUSY (agent-resolution, pool-ghost-streams), pile
  VIVANTE pendant les deux runs.
- Preuve verbatim : rejeu sur `git show 327a6a8:` — OCTET PAR OCTET (56 607 →
  60 355 octets), 5 tranches verbatim, 3 reprises + le bloc historique remplacé.
- Rendu servi (1440x900, Paramètres → Système) : bouton « autre poste » 1 028
  caractères, formulaire guidé 3 583 (ouvert par clic réel puis refermé,
  `aria-expanded` vérifié), historique replié 4 258 — IDENTIQUES en brut ET en
  forme canonique (1 013 / 3 553 / 4 254). Aucune écriture.
- Build servi prouvé : le chunk qui porte la carte (0otfq_qvmk44y.js, 657 922
  octets, sha256 791e17ac…) est la seule copie du texte sur disque, se sert avec
  le même sha256 sur :81 et porte les clés d'objet NOUVELLES `advUrl:`,
  `advToken:`, `setAdvBusy:` (les objets `deps`) ; BUILD_ID
  GOsyZAjQ2JmC7i61qtTP5 postérieur au source (01:01:09).
- NON exercé à l'écran (dit) : branchement et débranchement réellement validés
  (ils écriraient la passerelle dans les réglages), bouton « Débrancher »
  (`state.gatewayUrl` vide ici), lien « Documents générés » (`onNavigateStorage`
  non fourni à cet endroit), historique non vide — corps verbatim, prouvés par le
  rejeu.

### D. Suite

Le classement de l'interface est soldé : plus aucune fonction au-dessus de 30
sur `src/` (max 29). Le prochain chantier de la même méthode est la seconde zone,
le service (`mini-services/hermes-chat`), jamais mesurée.
"""
if not txt.endswith("\r\n"):
    txt += "\r\n"
ecrit(COUV, txt + SECTION.replace("\n", "\r\n"))
print("couverture : section 47 ajoutee")

FORK = RACINE / "FORK.md"
txt = lit(FORK)
if "2026-12-04 (166)" in txt:
    raise SystemExit("entree 166 deja presente")
lignes = txt.split("\r\n")
index = None
for i, l in enumerate(lignes):
    if l.startswith("| 2026-12-04 (165) |"):
        index = i
if index is None:
    raise SystemExit("ligne (165) introuvable dans FORK.md")
if not lignes[index].endswith("|"):
    raise SystemExit("ligne (165) sans fermeture de tableau")
ENTREE = (
    "| 2026-12-04 (166) | **P4-ac — AgentMotorReplis 30 → 12 ; le classement de l'interface est SOLDÉ (aucune fonction au-dessus de 30)** "
    "(vingt-deuxième et dernière cible du chantier d'interface : le bloc des replis de la carte moteur). "
    "**Chirurgie** en une passe scriptée (docs/crap-2026-11/scripts/p4ac_agent_motor_replis_feuilles.py) : les deux "
    "gestes de la gateway distante sortent en fonctions de module à objet `deps` déstructuré sous le même nom — "
    "`relierGateway` 8 (28 lignes verbatim) et `debrancherGateway` 4 (19 lignes), leurs `onClick={async () => { … }}` "
    "devenant des enveloppes d'une ligne ; l'historique sort en `HistoriqueEtapes` 4 et `LigneJournal` 6 (la prop "
    "porte le nom de la variable du corps `e`, donc l'item de boucle devient un appel sans reprise) ; le formulaire "
    "« autre poste » reste dans l'orchestrateur, où vivent déjà ses trois états et `toast`. **Preuves** "
    "(`p4ac-verifs.txt`, `p4ac-agent-motor-preuve-verbatim.txt`, `p4ac-ecrans-compare.txt`) : rejeu sur `git show "
    "327a6a8:` OCTET PAR OCTET (56 607 → 60 355 octets), 5 tranches verbatim, 3 reprises ; rendu SERVI comparé sur "
    "trois pièces (bouton « autre poste » 1 028 caractères, formulaire guidé 3 583 ouvert par clic réel puis refermé, "
    "historique replié 4 258) IDENTIQUES en brut ET en forme canonique, SANS AUCUNE ÉCRITURE ; build servi prouvé par "
    "le chunk de la carte (0otfq_qvmk44y.js, 657 922 octets, sha256 791e17ac…, clés d'objet NOUVELLES `advUrl:`, "
    "`advToken:`, `setAdvBusy:`, même sha256 sur :81) et un BUILD_ID postérieur au source ; tsc ×3, Vitest 144/144, "
    "suite 26/38 (worktree détaché) → 24/38 (18 noms identiques, les deux de plus sont la paire EBUSY "
    "agent-resolution / pool-ghost-streams, pile VIVANTE), eslint identique au HEAD (1 erreur `preserve-manual-"
    "memoization` dans `useVerifieLabel` + 1 avertissement `logAt`, antérieurs) ; `p4ac-cliquet.txt` : GROSSIES 0, "
    "BAISSES 1, NOUVELLES 4. Interface : 739 fonctions, AUCUNE au-dessus de 30, max 29 (useDictation) — le classement "
    "de l'interface est soldé. Ce commit touche une source d'interface : `.next/build-rev` devient périmé et le "
    "prochain démarrage reconstruit (marqueur NON réaligné, le build courant a déjà été fait sur cet arbre). |"
)
lignes.insert(index + 1, ENTREE)
ecrit(FORK, "\r\n".join(lignes))
print("FORK.md : entree (166) inseree apres (165)")

README = DOCS / "README.md"
txt = lit(README)
if "p4ac_agent_motor_replis_feuilles.py" in txt:
    raise SystemExit("liste README deja mise a jour")
ancre = "  rejeu ; preuve des cartes servies, deux conversations, brut et forme canonique).\r\n"
if txt.count(ancre) != 1:
    raise SystemExit(f"ancre README en {txt.count(ancre)} exemplaire(s)")
AJOUT = (
    "  `p4ac_agent_motor_replis_feuilles.py` + `preuve_p4ac_verbatim.py` + `p4ac_ecrans_compare.py`\r\n"
    "  (P4-ac 04/12 — AgentMotorReplis : gestes de la gateway distante en fonctions de module,\r\n"
    "  historique en deux composants, formulaire laisse dans l'orchestrateur ; preuve par rejeu ;\r\n"
    "  preuve des trois pieces servies, formulaire ouvert par clic reel puis referme).\r\n"
)
txt = txt.replace(ancre, ancre + AJOUT)
ecrit(README, txt)
print("README crap : entree P4-ac ajoutee")
