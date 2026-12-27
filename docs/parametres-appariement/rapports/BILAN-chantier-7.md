# Bilan du chantier 7 — « le rendu »

Date : 27/12/2026 (nuit, 22 h 45). Auteur : orchestrateur (vagues d'agents 1 à 6).
But : appliquer la maquette des Paramètres (`design/parametres-v7/DESIGN-EPURE.md`) à
l'application Hermes Web, en entier — cadre, menu, loupe, points, anatomie des lignes.

## 1. La règle du chantier

- **L'aperçu fait foi** (`/parametres-apercu`, bibliothèque `src/app/parametres-apercu/*`)
  pour tout ce qui se voit.
- **L'application apporte les données et les gestes** (`src/components/settings/**`) et
  **dessine avec les composants de l'aperçu** (adaptateurs `reel/**`), plus de copie de formes.
- **L'aperçu ne garde que ce qui a une contrepartie réelle.** Ce qui n'a pas de porte
  (aucune route, aucun geste) est retiré de l'aperçu, pas de l'application.
- **Rien de faux à l'écran** : le vide dit `None`, un état inconnu dit `…` puis sa valeur,
  jamais un exemple.

## 2. Ce qui a été livré (commits 458 à 462)

| commit | objet |
| --- | --- |
| 458 `b487376` | docs — le plan et la méthode du chantier 7 dans `00-PLAN.md` |
| 459 `b64633a` | lot 1a — l'aperçu devient une bibliothèque : `primitives`, `coquille`, `entrees`, `navigation`, `source.ts` (le contrat d'une source), `parametres.tsx` (`<Parametres source={…} />`) |
| 460 `de4ac12` | lot 1b — le panneau réel rend la bibliothèque ; partielles réelles par famille, transition retirée |
| 461 `ed4f6d3` | vagues 4 et 5 — six lots d'agents : 2c, 3c, 4d, 2d, 3d, 4e |
| 462 | lot 6 — l'aperçu perd « Roll back to the previous version… » et la tuile « Models on this machine » ; bilan |

Aucun commit n'est poussé : 246 commits d'avance sur `origin/main`.

### Ce que les vagues 4 et 5 ont corrigé

- **Cause unique des six portes qui ne s'ouvraient pas** : la partielle « ajouts » ne
  fournissait aucun écran (`ecrans: []`). `reel/ajouts/index.tsx` + `skills-ecrans.tsx`
  rendent maintenant les 5 écrans Skills, la fiche d'un skill, « Add provider or service »,
  la fiche d'un objet.
- **Hermes** : adresse du moteur en `hôte:port` (plus de `/api/ws` qui passait à la ligne
  à 390), `verifieeLe` lu de `checkedAt`, journal du moteur traduit à l'affichage,
  clé React unique des étapes.
- **Application** : favoris en 6 rangées + « Show all 139 models », Presets à l'état vide,
  origine de `councilMembers` au défaut (la barre « 1 setting changed » disparaît),
  consignes Modes sur les défauts réels (`N / 4,000` et `Reset`), barre de l'écran
  Generated documents (Search files, Sort versions, File type), tri par taille par défaut.
- **Système** : état de mise à jour « Up to date » quand `checkedAt` est posé sans
  `available` ; manifeste de santé lu (chemin à deux niveaux, BOM retiré) et traduit à
  l'affichage ; carte Application riche au lieu de « Checking… » ; portes What's new et
  Update history retirées de l'aperçu (aucune route : `system:update-state` ne porte que
  installed/available/checkedAt/error, `system:update-log` est le journal du lanceur).
- **Skills** : la liste ne restait plus en erreur (relecture toutes les 4 s tant que
  `api.error` est vrai) ; le catalogue gagne 8 entrées d'exemple (12 comme le réel) ;
  la note reprend le nombre réel.
- **Providers** : la couleur d'état suit l'aperçu (rouge `text-destructive` dès qu'une clé
  n'est pas ok) ; liste des modèles en compte seul.
- **Outils** : 4e lien « Voice » retiré (3 liens), notes d'intro MCP/Plugins ajoutées ;
  maison « By project » retirée de Skills.

### Ce que l'aperçu a perdu

17 vues sans porte réelle, listées dans `RETIRES_APERCU` (outil de mesure) :
plis Composer, Voice, During a turn, History, Documents, Usage statistics, pli Quick
commands, écrans Advanced parameters, Personality style, Project instructions, Saved
logins, Goals & reminders, Import/export, Usage figures, Prompt library, outil de
maquette « réglages modifiés », écran Export or delete. Plus, au lot 6 : What's new,
Update history (vagues 4 et 5), la commande « Roll back to the previous version… » et la
tuile « Models on this machine ».

Deux retraits ont été **refusés** à la relecture (`lot-6-apercu-sans-porte.md`, encadré) :
la famille « Local models », où le panneau réel range les fournisseurs sans clé du service,
et le sélecteur « State » du pied de page, outil de la maquette pour juger ses six états.

## 3. La mesure — c7-2g (27/12, 22 h 30)

Outil : `F:/hermes/data/skills/software-development/hermes-web/scripts/appariement-mesure.py`
(hors dépôt). Sorties : `F:/hermes/data/cache/appariement/comparer/c7-2e/` (la mesure
complète, après les vagues 4 et 5) et `…/c7-2g/` (re-mesure des 39 vues Hermes, Skills et
Providers après le lot 6). Référence de l'aperçu : `…/reference/`, refaite le même soir.
Les chiffres qui suivent fusionnent les deux.

- **174 verdicts** (87 vues × 2 tailles : 1440×900 et 390×844).
- **132 mesurables** (66 vues), **42 non mesurés** (21 vues retirées de l'aperçu).
- **114 verdicts à zéro écart de forme et de texte** — dont **112 identiques aussi en
  nombre d'éléments** (aucun élément d'un seul côté). Avant le chantier 7 : 43 sur 120.
- Sur les **10 vues** qui gardent un écart : FORME 129, TEXTE 64, VALEUR 325, éléments
  d'un seul côté 26 (aperçu) / 298 (application).
- FORME 129 se lit : 101 boîtes décalées à texte égal (une liste réelle plus longue ou
  plus courte décale la suite), 22 éléments appariés à texte différent (un autre
  fournisseur, un autre skill), 6 comptés sans détail (un par vue : le cadre de la fenêtre).
  Aucune différence de police, de couleur ou de dessin sur un contenu identique.

Comment la mesure classe :

- **FORME** = dessin différent alors que le contenu est le même (couleur, fond, bordure,
  rayon, taille de police, boîte à texte égal).
- **TEXTE** = phrase différente qui n'est ni un contrôle ni une valeur à droite.
- **VALEUR** = donnée réelle : état d'une bascule ou d'une case, texte d'une valeur,
  boîte plus grande quand le texte diffère (donc le contenu réel diffère).
- **seul** = élément présent d'un seul côté.

Ce que l'outil attend avant de mesurer : deux lectures identiques à 0,4 s, la fin des
placeholders (« Nothing is shown here… », « Checking… ») et la fin des valeurs « … »
(les réglages du moteur arrivent ~9 s après l'ouverture d'un pli). Le pied de page est
masqué des deux côtés : c'est un emplacement de l'hôte, hors panneau.

## 4. Ce qui reste — et pourquoi

| vue | reste (1440 / 390) | cause |
| --- | --- | --- |
| `hermes-ecran-engine-steps` | F 17/16, T 8, seul 0/127 | liste réelle de 29 étapes contre 3 exemples ; dessin de ligne identique (44 px, ✓ vert / ✗ rouge) |
| `hermes-ecran-engine-update` | F 3/3, T 5 | l'aperçu montre l'état « Update available », le réel est « Up to date » — deux états du même panneau, pas un défaut |
| `hermes-ecran-auxiliary-models` | F 1/2, seul 0/18 | 11 tâches réelles contre 5 exemples : le bouton Save descend (donnée) |
| `skills` | F 2/7, T 1, seul 4/0 | comptes réels (53 contre 13), pastille « 1 available » sur l'onglet Updates, barre de défilement 10 px à 390, 4 tuiles d'exemple |
| `skills-catalog` | T 1 | total du catalogue non relayé par le service (« 12 skills » contre « 107,255 » d'exemple) |
| `skills-fiche-premiere` | T 6, F 0/13 | l'application ouvre le premier skill de SA grille (`browser-games`), l'aperçu le sien (`resume-de-reunion`) ; le dessin suit |
| `providers` | F 9/10, T 1, seul 3/1 | fournisseurs réels (z.ai, Z.AI, AI Studio) contre exemples (OpenRouter, Z.AI) ; comptes ; section Services en plus dans l'aperçu |
| `providers-add` | T 1 | la ligne appariée est la description de deux fournisseurs différents |
| `providers-fiche-premiere` | F 22/24, T 9, seul 6/0 | fiche d'un autre fournisseur (z.ai, 2 clés) contre l'exemple (OpenRouter, 3 clés) : la boîte perd 44 px, tout le reste suit ; textes du service en français (§5) |
| `conversations-ecran-modeles-favoris` | seul 0/3 | le bouton « Show all 139 models / Show fewer » n'existe pas dans l'aperçu (il ne se montre qu'au-delà de 6 favoris) |

## 5. Dettes connues, hors périmètre de ce chantier

1. **Textes du service en français** dans la fiche Providers (états, taglines) : table de
   traduction à l'affichage proposée au §4 de `lot-4e-skills-providers.md`, non appliquée
   (les tests `test-providers-quota` 12/12 seraient touchés).
2. **Total du catalogue de skills** non relayé par `SkillCatalogResult`
   (`mini-services/hermes-chat/engine-skills.ts`) — la note dit « 12 skills » au lieu du
   total réel.
3. **`lireSkills` sans plafond de temps** (`engine-skills.ts:119-127`) : un acquittement
   perdu de 8 s laisse l'écran en erreur ; la relecture du lot 4e masque le symptôme.
4. **Bouton « Disconnect this gateway »** : visible pour une passerelle distante seulement ;
   l'aperçu n'a pas d'exemple de passerelle distante.
5. **`scripts/qa-v24-dom.ts:184`** attend encore « Voice — dictation and read-aloud », ligne
   retirée au lot 4d : test à adapter.
6. **Barre de défilement du téléphone** : en aperçu le défilement est celui de la page
   (10 px), dans l'application celui du dialogue ; l'écart ne se voit que sur une liste
   longue (skills à 390).
7. `scripts/test-providers-flow.ts`, `test-storage-flow.ts` et `test-system-prompt-flow.ts`
   demandent la pile vive (port 3003) : non lancés ici.

## 6. Comment revérifier

```
export PATH="/f/hermes_web/tools/bun/bun-windows-x64:$PATH"
cd /f/hermes_web
./node_modules/.bin/tsc --noEmit -p tsconfig.json
./node_modules/.bin/tsc --noEmit -p scripts/tsconfig.json
./node_modules/.bin/tsc --noEmit -p mini-services/hermes-chat/tsconfig.json
./node_modules/.bin/eslint src/app/parametres-apercu src/components/settings
bun scripts/test-source-guards.ts
bun scripts/test-settings-registry.ts
```

Relecture de la mesure (navigateur requis) :
`F:/hermes/data/skills/software-development/hermes-web/scripts/appariement-mesure.py`,
`mode_reference()` puis `mode_comparer(horodate=…)`, par tranches de 10 à 14 vues.

Garde moteur : `sha256` de `F:/hermes_web/data/config.yaml` =
`bbce199e507fbf91d2024d6fccda96bbba31586e4444b36efc33176c0242cc07`, retrouvé identique
après c7-2e.
