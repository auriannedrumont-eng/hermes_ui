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

## Ce qui reste ouvert

1. Dette 2 — bloquée par le moteur (pas de total dans la réponse ; une route ou un champ chez lui, ou la somme des sources, réglerait l'affichage).
2. `test-system-prompt-flow` — à jouer sur le vrai moteur.
3. La référence HTML de l'aperçu doit être refaite (`mode_reference`) avant la prochaine mesure : l'écran de connexion porte un nouveau sélecteur, et la référence enregistrée est déjà antérieure à HEAD.

Rapports de lot : `dettes-a-catalogue-skills.md`, `dettes-b-providers-anglais.md`, `dettes-c-defilement-telephone.md`, `dettes-d-passerelle-distante.md`.
