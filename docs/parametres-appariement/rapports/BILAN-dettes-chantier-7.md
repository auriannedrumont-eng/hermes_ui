# Dettes du chantier 7 — bilan

Date : 27/12/2026. Objet : les sept dettes listées au §5 de `BILAN-chantier-7.md`.
Faits : 5 soldées, 1 non faisable en l'état (le moteur ne donne pas la donnée), 1 requalifiée.

## Table des dettes

| # | Dette | Issue | Preuve ou limite |
| --- | --- | --- | --- |
| 1 | Textes français du service (taglines, libellés d'état des clés) | **Faite** | `src/lib/providers-anglais.ts` : table fermée (52 correspondances exactes + 7 formes paramétrées), appliquée à l'affichage seulement — `use-providers.ts` (`keyStatusLabel`), `reel/ajouts/providers.tsx`, `providers-upload.tsx`. Service et base intacts : quota 12/12, zai-coding OK, opencode OK, wallets OK, outils-extensions 32/32. Limite : `providers-upload.tsx` n'est importé par aucun module (code mort signalé) ; un libellé inconnu du service s'affiche tel quel. |
| 2 | Total du catalogue de skills dans la note | **Non faite** (donnée absente chez le moteur) | `GET /api/skills/hub/sources` (`hermes-agent/hermes_cli/web_routers/skills.py:165-200`) ne rend que `sources`, `index_available`, `featured` (≤ 12), `installed` — aucun total, ni par source ; `hub/search` plafonne ses `source_counts` par requête ; le type amont n'a pas de total. Aucun champ inventé : la note reste « 12 skills in the catalog » (compte des vedettes) face au « 107,255 » de l'aperçu. |
| 3 | `lireSkills` sans plafond de temps | **Faite** | `LISTE_MS = 15_000` passé à `engineFetch` (`engine-skills.ts`) ; acquittement du hook aligné à 20 s (`use-skills.ts`, `LISTE`) ; catalogue et fournis modifiés partent après l'acquittement de la liste. Effet : une lecture de 8 à 15 s n'est plus une erreur ; moteur muet → erreur à 20 s au lieu de 8 s. Plafond choisi, non mesuré sur pile vive. |
| 4 | Exemple de passerelle distante dans l'aperçu | **Faite** | Sélecteur « Gateway: Local / Remote » au pied de l'aperçu (même famille que « State »), visible sur l'écran Engine connection seulement. « Remote » pose `https://hermes.example:9140` et montre « Disconnect this gateway » ; « Local » = état par défaut, inchangé. Rendu serveur par défaut identique à HEAD (empreinte `53fbb8a73d65`). |
| 5 | `scripts/qa-v24-dom.ts:184` (ligne Voice retirée) | **Faite** | Les assertions de l'écran Outils décrivent maintenant les textes réels : « What Hermes can do » / « 3 links », Web search, Image analysis, « Add a repository or server », MCP servers, Plugins. Limite : script non exécuté (exige la pile servie et Playwright) ; le reste de sa phase A date de la v2.4. |
| 6 | Barre de défilement à 390 px (aperçu / application) | **Requalifiée** (écart de données, pas de CSS) | La barre du dialogue fait déjà 10 px comme celle de la page (providers, skills-catalog, fiche à 390 : 380 = 380). Le seul delta (skills-390, +10 px sur 7 boîtes) vient de la hauteur du contenu : aperçu = 5 exemples (1011,5 px, défile), application = 1 skill réel (820 px, ne défile pas). Aucun code changé. |
| 7 | Trois tests de flux exigeant la pile vive | **Deux sur trois** | En pile jetable isolée (`bun scripts/run-tests.ts --e2e --iso <filtre>`) : `test-providers-flow` OK (1,4 s), `test-storage-flow` OK (15 contrôles verts, 8,2 s). `test-system-prompt-flow` est IGNORÉ en mode isolé : il exige le vrai moteur, comme memory / expert / artifact. |

## Contrôles du chantier

- `tsc --noEmit` sur les trois configurations : 0 erreur.
- ESLint sur les 10 fichiers touchés : 0 erreur.
- `test-source-guards` : 0 échec. `test-settings-registry` : 0 échec.
- Suite autonome (`bun scripts/run-tests.ts`) : 42/46 passés, 2 ignorés, 2 échecs hors périmètre — `test-agent-resolution` et `test-pool-ghost-streams` échouent sur un verrou Windows (EBUSY) : `hermes-agent/` et `db/hermes-chat.sqlite` sont tenus par la pile vive.

## Suite du 28/12/2026

1. **Référence HTML refaite et mesure rejouée** (`comparer/20261228-plein-ecran`) : 174 verdicts, 132 mesurables, 114 à zéro écart, 9 vues en écart (les mêmes qu'au bilan, données réelles), 42 non mesurées. Le plein écran ne crée aucun écart. Quatre vues (subagents, tool-access, terminal-files, permissions) étaient sorties en écart parce que le service n'avait pas répondu dans le délai : rejouées, elles sont vertes.
2. **`test-system-prompt-flow` joué sur le vrai moteur** : pile jetable 3313/3314 (base neuve semée d'un dossier et d'une conversation) branchée sur le moteur 9140. 24 contrôles sur 25 verts. Le seul rouge : « le prompt de conversation oriente la réponse » — le modèle a rendu l'erreur du fournisseur (« Z.AI / GLM rate-limited every one of 3 attempts »). Ce n'est pas un défaut du code ; à rejouer quand le quota Z.AI revient. Le banc exige la semence dossier + conversation avant de courir : sans elle, `conversations:create` est refusé (« la première conversation doit être rangée »).
3. **Dette 2 — soldée (option A, 28/12)** : le mini-service lit l'index public Hermes (`https://hermes-agent.nousresearch.com/docs/api/skills-index.json`, `skill_count` = 2 383 au 28/12), le garde 6 h en mémoire et le rend dans `SkillCatalogResult.total` ; l'écran « Skill catalog » affiche « 2,383 skills in the catalog » (repli : le compte des vedettes si l'index ne répond pas). La route du moteur n'est pas touchée. Mesure de la vue (`comparer/20261228-total-catalogue`) : FORME 0, TEXTE 1 (« 107,255 », échantillon de l'aperçu, contre « 2,383 » réel), VALEUR 13 — inchangé, le reste étant des données réelles. L'outil de mesure attend désormais aussi la fin des placeholders « Reading… » et « Reading the catalog… ».

Rapports de lot : `dettes-a-catalogue-skills.md`, `dettes-b-providers-anglais.md`, `dettes-c-defilement-telephone.md`, `dettes-d-passerelle-distante.md`.
