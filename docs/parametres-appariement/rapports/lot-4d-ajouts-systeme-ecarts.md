# Lot 4d — écarts de forme et de texte des entrées Skills, Providers, Tools & extensions et System

**État : corrections écrites et vérifiées en compilation, lint et gardes ; AUCUNE re-mesure.** Le lot n'a
ni navigateur ni build : les chiffres cités sont ceux de la mesure du 27/12 19 h
(`F:/hermes/data/cache/appariement/comparer/c7-2b-2/vues/`), pris AVANT corrections, et l'effet des
corrections n'est prouvé que par lecture du code.

**Ce qu'il faut savoir avant tout** :

1. Les quatre portes à vide (`skills-catalog`, `skills-fiche-premiere`, `providers-add`,
   `providers-fiche-premiere`) venaient d'une seule cause : la partielle « ajouts » (commit 460) ne
   fournissait **aucun écran** (`ecrans: []` pour `skills` et `providers`, pas de `ecranDe`). Un clic
   de porte ne pouvait donc rien ouvrir. Elle rend maintenant les cinq écrans de Skills, la fiche
   d'un skill, « Add provider or service » et la fiche d'un objet.
2. `skills-catalog` restera en échec à la prochaine mesure, pour une raison **côté outil de mesure**
   (à ne pas modifier par ce lot) : la vue demande à l'application la porte `porte-skills:upload`,
   qui n'existe nulle part dans la bibliothèque (la porte du catalogue est `porte-skills:decouvrir`,
   `explorateur-skills.tsx:622`, celle de l'aperçu). Voir §3.
3. `system-pli-demarrage` (« pli introuvable : Last startup ») : le manifeste du lanceur
   `desktop/runtime/sante.json` existe bien (27/12 19:08:53) mais commence par un **BOM UTF-8**
   (`EF BB BF`, vérifié : `JSON.parse` brut lève `Unrecognized token '\uFEFF'`, sans BOM il passe).
   `readSanteManifeste()` (`mini-services/hermes-chat/sante.ts:33`) fait `JSON.parse` du texte brut
   → exception → `null` → la partielle System ne dessine pas le pli. Le correctif est d'une ligne,
   mais il est **hors du périmètre autorisé** de ce lot : non appliqué, voir §6.
4. Les VALEUR et les écarts de largeur/hauteur qui viennent de comptes réels (« All 71 » / « All 68 »,
   « 19 shown · 230 installed » / « 53 shown · 53 installed ») restent : ce sont les données.

## 1. Effet à l'écran attendu

- **Skills** : la grille de l'aperçu (maisons My skills / Imported / Built-in, filtres, tuiles, pli,
  50 tuiles à la fois), la ligne de titre à **cinq liens** (Create a skill, Updates, Maintenance,
  Sources, Advanced), chacun ouvrant son écran réel ; la tuile ouvre la fiche d'un skill
  (`FicheSkill`) ; « Skill catalog » liste les vedettes de `skills:catalogue` et chacune ouvre sa
  fiche (`Install` → `skills:install`).
  - L'aperçu n'a plus de maison « By project » (ni pastille, ni groupe, ni ligne « By project — … »
    de la fiche) : le moteur ne donne aucun dossier de travail aux sessions (§4).
  - La fiche n'a plus de bouton « Open folder » (§4).
  - Le header affiche « 3 links » sous « What Hermes can do » (le 4e lien « Voice » est parti, §4).
  - Les plis MCP servers et Plugins portent, dans l'aperçu aussi, leur paragraphe d'intro (celui de
    l'application).
- **Providers** : la grille de l'aperçu, la fiche d'un fournisseur sans la liste des noms de
  modèles (le compte seul : « N models served by Hermes »), « Add provider or service » et la fiche
  d'un objet réels.
- **Tools & extensions / System** : inchangés côté réel ; l'aperçu perd le 4e lien « Voice ».

## 2. Écart par écart

### 2.1 Tools & extensions (9/0/1 · 9/0/1), pli-mcp (16/0/1 · 19/0/1), pli-plugins (35/0/1 · 34/0/1), pli-hooks (15/0/1 · 16/0/1)

- **FORME** : les 9 écarts de l'entrée sont un **décalage vertical uniforme de −44 px**
  (`deltas x/y/l/h = [0, -44.0, 0, 0]` sur 8 éléments + 1 boîte de carte), avec
  `apercu_seul = ["", "Voice — dictation and read-aloud Conversations › Voice"]`. Même −44 dans les
  trois plis (tous les éléments sous l'en-tête). Cause : l'aperçu dessine **4 lignes** sous « What
  Hermes can do » (la 4e vers `Conversations › Voice`), l'application 3 — la hauteur d'une ligne + son
  écart. Correction : `src/app/parametres-apercu/donnees-outils.ts:229` « 4 links » → « 3 links », et
  la ligne `renvoi` « Voice — dictation and read-aloud » supprimée (07 §5, §2.4 : la cible n'a aucune
  source réelle).
- **TEXTE** : 0 des deux côtés. **VALEUR** : 1 (comptes réels), laissée.
- **application_seul** (boîtes vides dans les plis) : les paragraphes d'intro des groupes `outils:mcp`
  et `outils:plugins` existaient côté application (`reel/ajouts/outils.tsx:327` et `:363`) et pas
  dans l'aperçu → ajoutés à l'identique dans l'aperçu
  (`donnees-outils.ts:259` et `:293`). Le paragraphe des hooks y était déjà (`:198`).
- `tools-extensions-add` et `-event-hooks` : 0/0/0, rien à faire.

### 2.2 Skills (17/1/9 · 14/1/5, s26-1)

- **FORME** (17) : décalages et largeurs pris dans la ligne de pastilles et les tuiles —
  `By project 6` présent seulement dans l'aperçu (`etendu` + boîtes de `My skills`, `Imported`,
  `Built-in`, `TOPIC`, `All topics` décalées par la pastille en plus), largeurs de `All 236`
  (−7,5 px), `My skills 162` (−22,5 px en x), `plan-editorial Disabled …`, et une boîte de section
  (`-346` px de hauteur). Cause : l'aperçu a une maison **de plus** (« By project », 6 tuiles) et des
  comptes d'exemple (236). Correction : maison retirée de l'aperçu
  (`donnees-ajouts.ts` : entrée `Projets` de `ORIGINES`, 6 skills `origine: "Projets"`, champ
  `projet` ; `TOTAL = 230` ; `explorateur-skills.tsx:66` et `:215` « List reloaded — 230 skills. » ;
  branche `Projets` de `groupesDe` retirée ; `sourceDe` ne lit plus `skill.projet`). Les largeurs qui
  restent sont les **chiffres réels** (« All 53 » contre « All 230 ») : laissées.
- **TEXTE** (1) : `19 shown · 236 installed` / `53 shown · 53 installed` — un compte réel (53 skills
  installés), l'outil le classe TEXTE parce que ce n'est ni un contrôle ni une valeur grisée :
  différence de **donnée**, laissée (l'aperçu dit désormais 230, toujours son échantillon).
- **VALEUR** (9) : données, laissées.
- **apercu_seul** (26) : les **cinq liens de titre** (Create a skill, Updates + « 1 available »,
  Maintenance, Sources, Advanced — 9 éléments avec les séparateurs), absents de l'application ;
  quatre tuiles d'exemple (`resume-de-reunion`, `revue-de-code`, `veille-actualites`, `brouillons`),
  le sous-groupe `Hermes projects` et des libellés de tuiles. Correction : l'entrée réelle porte
  maintenant ses `liens` (`skills-ecrans.tsx:317-323`) ; le reste est l'échantillon.
- **application_seul** (1) : une boîte vide, la même des deux côtés après recollement des comptes.

### 2.3 Providers (20/1/12 · 21/1/8, s6-1)

- **FORME** (20) : appariements décalés par des jeux de données différents — l'application a 68
  objets réels (8 montrés), l'aperçu un échantillon (10 montrés, 71 annoncés). Les écarts sont
  des paires « tuile d'aperçu (ex. `NVIDIA Key rejected`, grisée) ↔ tuile réelle (ex. `z.ai Coding
  Plan 2 keys · 13 models`) », donc couleur/fond/bordure du **style « clé refusée »** contre celui
  d'une tuile normale, et des x décalés de ±590 px (colonnes). Aucun défaut de grille : c'est le
  même composant des deux côtés. **Cause : données** (la mesure compare des tuiles différentes) →
  rien à corriger.
- **TEXTE** (1) : `10 shown · 71 in total` / `8 shown · 68 in total` : compte réel, laissé.
- **VALEUR** (12) : données, laissées.
- **apercu_seul** (6) : `OpenRouter 3 keys · 12 models`, `Z.AI 1 key · 4 models` (tuiles d'échantillon
  non appariées), titres `SERVICES` et `LOCAL MODELS` (l'application n'a aucun service et aucune
  route de modèles locaux : `modelesLocaux()` rend `null`, `reel/ajouts/providers.tsx:415`), et
  `State:` + combobox `Normal` (outil de la maquette de l'aperçu). Rien de code-level ici sauf la
  section « Local models » (voir §6, à décider).
- **application_seul** (1) : une boîte vide de 10 px (l'espace d'une section que l'application
  n'affiche pas).
- La fiche Providers n'a pas pu être mesurée (porte à vide). Elle perd la liste des noms de modèles
  (§4) et garde le compte.

### 2.4 System (2/0/0 · 2/0/0), system-pli-application (11/0/1 · 11/0/1), system-pli-demarrage

- **system** : `apercu_seul` = les boutons `Application Update available` et
  `Last startup All on · today at 09:10` ; `application_seul` = `Application Checking…` (le contrôle
  est apparié en VALEUR : « Update » / « Application Checking… »). Les 2 FORME sont la boîte de la
  carte (`deltas [0, 68, 0, -35]`) et sa bordure : la carte de l'application est plus courte parce
  qu'elle n'a pas le pli « Last startup » ni les deux lignes « What's new » / « Update history ».
- **system-pli-application** : même cause — 11 FORME de décalage/mise en page de la carte
  (`[-16, -44, 20, -59.5]`, `[-509.5, -50, 509.5, 12]`, `[-4, -123.5, -4, -34]`), 1 VALEUR
  (`Update` / `Application Checking…`), 8 `apercu_seul` = le bouton `Update`, sa phrase (« Installed by
  the little program… »), la boîte, `What's new 4 changes to install`, `Update history 1 update`,
  `Last startup …`.
- **Cause réelle du pli manquant** : voir §3.4 (BOM). **`What's new` / `Update history`** : écrans
  déclarés sans source (le lanceur n'écrit ni avant ni après) ; 07 §5 dit « porte à bâtir, ne pas
  dessiner en réel » → conservés dans l'aperçu, listés en §6.

## 3. Diagnostic des quatre portes (et des deux autres)

L'outil (`F:/hermes/data/skills/software-development/hermes-web/scripts/appariement-mesure.py`)
relève dans `[role=dialog] main` les `button, a[href], [id^=porte-]` qui portent
`id^=porte-`, `aria-expanded` ou `aria-haspopup` (`_PORTES_JS`, l. 845), clique la première dont
l'`id` ou le texte correspond (`_ouvrir_porte`, l. 863), et déclare le succès si `#titre-ecran`
change, ou le `h1`, ou si un bouton de retour existe sous `section[aria-labelledby="titre-ecran"]`,
ou si `aria-expanded` passe à `true`.

Les portes sont posées par les composants de la bibliothèque eux-mêmes
(`id="porte-skills:decouvrir"`, `id={porte-skills:fiche:…}`, `id="porte-providers:upload"`,
`id={porte-providers:fiche:…}`) : elles sont donc identiques dans l'aperçu et dans l'application.
L'application rend `<Parametres>` (la même page que l'aperçu, `parametres-dialogue.tsx:7`) : le
`h1 id="titre-ecran"` et le bouton de retour sont ceux de la bibliothèque.

**Cause commune aux quatre** : au commit 460, `reel/ajouts/index.ts` ne rendait **aucun écran** —
`SKILLS` et `PROVIDERS` étaient `{ plis: [], ecrans: [], ecransNonDessines: {} }` et la partielle
n'avait pas de `ecranDe`. Le clic ouvrait donc une porte dont `porteVers(id).porte()` changeait un
état d'écran que `ecranDe` ne savait pas dessiner (aucun résultat, ou `aucunEcran`). Rien à voir
avec l'identifiant ou le texte de la porte.

**Correction (réel)** :
- `reel/ajouts/index.tsx:247` (`ecranDe`) : rend « Add provider or service »
  (`providers:upload`), la fiche d'un objet (`providers:fiche:*`, `ficheProviders`), la fiche d'un
  skill (`skills:fiche:*`, `ecranSkillReel`), et tout écran de `entreeSkillsReelle().ecrans`
  (`EcranCorps` + `PiedEcran`, comme la page de l'aperçu).
- `reel/ajouts/skills-ecrans.tsx:123` (`entreeSkillsReelle`) : l'entrée Skills porte ses `liens`
  (les cinq portes de titre) et ses écrans `skills:decouvrir`, `skills:creer`,
  `skills:catalogue:<id>`, `skills:avance`, `skills:mises-a-jour`, `skills:maintenance`,
  `skills:sources`.
- `reel/ajouts/index.tsx:74` / `:92` : les deux grilles de module (`GrilleSkillsAjouts`,
  `GrilleProvidersAjouts`) qui relisent l'état partagé (symboles des sources).

**Point d'outil, à signaler (non modifié)** : la vue `skills-catalog` demande à l'application
`{"porte": {"id": "porte-skills:upload", "texte": "Skill catalog"}}` (`appariement-mesure.py:510`).
La comparaison d'id est stricte (`x.id === crit.id`, l. 882) : aucune porte ne porte cet id, ni
dans l'aperçu ni dans l'application (la porte du catalogue est `porte-skills:decouvrir`,
l'aperçu la désigne ainsi l. 509). La vue restera en « porte absente » tant que l'outil demandera
`porte-skills:upload` ; il suffit de mettre le même id que l'aperçu côté application.

### 3.4 `system-pli-demarrage` — « pli introuvable : Last startup »

- Le pli n'existe que si `systeme.manifeste` est non nul (`reel/systeme/index.ts:226`) ;
  `manifeste` vient de `system:sante-manifeste` (`reel/systeme/etat-systeme.ts:206`).
- Le service répond `{ manifeste: readSanteManifeste() }`
  (`mini-services/hermes-chat/handlers/settings-system.ts:253`).
- `readSanteManifeste()` fait `JSON.parse(readFileSync(chemin, "utf8"))` sans retirer le BOM
  (`mini-services/hermes-chat/sante.ts:33`). Le fichier du 27/12 19:08:53 porte `EF BB BF` (écrit
  par le lanceur PowerShell, `desktop/hermes-ui.ps1`) : `JSON.parse` lève, la fonction rend `null`.
- **Vérifié** : sonde jetable sur le fichier (`JSON.parse` brut → `SyntaxError … token '\uFEFF'` ;
  après `replace(/^\uFEFF/, "")` → OK, premier caractère `feff`), puis supprimée.
- **Correctif (hors périmètre du lot, non appliqué)** : lire
  `readFileSync(chemin, "utf8").replace(/^\uFEFF/, "")` dans `sante.ts:33`, et/ou écrire sans BOM
  côté lanceur.

## 4. Lignes retirées de l'aperçu, et pourquoi

| Ce qui part | Fichier | Pourquoi |
| --- | --- | --- |
| 4e lien « Voice — dictation and read-aloud » (`Conversations › Voice`) et « 4 links » → « 3 links » | `donnees-outils.ts:229` | Aucune source réelle : le moteur a le toolset `tts`, pas un bloc Voice (07 §5 et §2.4). C'était la cause des −44 px |
| Maison « By project » : entrée `Projets` de `ORIGINES`, 6 skills `origine: "Projets"`, champ `projet`, `TOTAL 236 → 230`, branche de `groupesDe`, `skill.projet` dans `sourceDe` | `donnees-ajouts.ts` ; `explorateur-skills.tsx:66,215`, `groupesDe`, `sourceDe` | L'application ne donne aucun dossier de travail aux sessions : aucun skill de projet (07 §5) |
| Bouton « Open folder » de la fiche d'un skill, `ouvrirDossier` de `SourceSkills` et de la source de démonstration, et son implémentation réelle | `explorateur-skills.tsx` (fiche, `SourceSkills`, `sourceSkillsDApercu`) ; `reel/ajouts/skills.tsx` | Aucun geste réel n'ouvre un dossier, aucune route (07 §5) |
| Liste des noms de modèles sous « N models served by Hermes » (fiche d'un fournisseur), le compte reste | `explorateur-providers.tsx` (`Modeles`) | L'application n'a que `modelCount` (07 §5) |
| Ajouts à l'aperçu (pas des retraits) : paragraphes d'intro des groupes MCP et Plugins | `donnees-outils.ts:259,293` | Présents dans l'application, absents de l'aperçu (07 §5, même famille que la note System) |

## 5. Aperçu modifié : oui

- `src/app/parametres-apercu/donnees-outils.ts`
- `src/app/parametres-apercu/donnees-ajouts.ts`
- `src/app/parametres-apercu/explorateur-skills.tsx`
- `src/app/parametres-apercu/explorateur-providers.tsx`

Fichiers réels touchés :

- `src/components/settings/reel/ajouts/etat-source.ts` (`useEtatSources`, `EtatPartage` = `EtatReglages`)
- `src/components/settings/reel/ajouts/skills.tsx` (`useSkillsReelles` ; `ouvrirDossier` retiré)
- `src/components/settings/reel/ajouts/providers.tsx` (`useProvidersReelles`)
- `src/components/settings/reel/ajouts/index.ts` **renommé** `index.tsx` (il porte du JSX) et réécrit
- `src/components/settings/reel/ajouts/skills-ecrans.tsx` (nouveau : entrée Skills, écrans, fiche)

## 6. Restants / à bâtir

1. **`sante.ts:33` (BOM)** — hors périmètre autorisé ; une ligne, voir §3.4. Sans elle,
   `system-pli-demarrage` reste « pli introuvable » et la carte Application reste plus courte.
   (Le même `readSanteManifeste` est aussi relu par la carte santé de l'ancienne page.)
2. **Outil de mesure** : `appariement-mesure.py:510` demande `porte-skills:upload` pour
   `skills-catalog` ; la porte réelle est `porte-skills:decouvrir`.
3. **« What's new » / « Update history »** (System) : portes à bâtir (lot lanceur + `git log`,
   07 §5) ; conservées dans l'aperçu, non dessinées en réel.
4. **Section « Local models » + tuile « Models on this machine » de l'aperçu** : aucune route réelle
   (`modelesLocaux()` rend `null`). À retirer de l'aperçu ou à bâtir — décision non prise ici
   (07 §5 ne la tranchait pas).
5. **Pied « Roll back to the previous version… » de l'écran Updates (aperçu)** : aucune route
   (`skills:update` / `skills:update-one` seulement) → sans porte réelle ; laissé dans l'aperçu,
   non repris en réel. À retirer ou à bâtir.
6. **Point du rail Providers** : l'aperçu le prévoit, la partielle ne le pose pas (07 §5 : à bâtir
   si l'utilisatrice le veut). Le point Skills suit désormais l'annonce réelle des mises à jour.
7. **Écrans non mesurables faute de porte** : après correction ils s'ouvriront, mais je n'ai pas
   pu vérifier leur rendu (voir §8).
8. **Notes des gestes** : mes messages après clic (« Update requested », « Checking… ») ne copient
   pas ceux de l'aperçu (« Checked just now », « 230 skills up to date. ») parce que le geste réel
   est asynchrone et que la note arrive par `skills:changed` ; assumé.
9. **Devise du curateur** : l'écran *Maintenance* montre « Days between runs » en jours (comme
   l'aperçu) et convertit en heures (`curator.intervalHours` × 24) à l'écriture et à la lecture
   (`reel/ajouts/index.tsx` `lire`/`ecrireReglage`).
10. **`scripts/qa-v24-dom.ts:184`** attend encore « Voice — dictation and read-aloud » dans l'aperçu
    (test ancien, hors périmètre) : il échouera sur ce point.

## 7. Contrôles et chiffres

Chiffres de la mesure du 27/12 19 h (avant corrections) — FORME / TEXTE / VALEUR, seul côté
aperçu−application :

| Vue | 1440x900 | 390x844 |
| --- | --- | --- |
| skills | 17/1/9 s26-1 | 14/1/5 s26-1 |
| skills-catalog, skills-fiche-premiere | porte à vide | porte à vide |
| providers | 20/1/12 s6-1 | 21/1/8 s6-1 |
| providers-add, providers-fiche-premiere | porte à vide | porte à vide |
| tools-extensions | 9/0/1 s2-1 | 9/0/1 |
| tools-extensions-pli-mcp | 16/0/1 s2-2 | 19/0/1 |
| tools-extensions-pli-plugins | 35/0/1 s2-2 | 34/0/1 |
| tools-extensions-pli-hooks | 15/0/1 s2-1 | 16/0/1 |
| tools-extensions-add, -event-hooks | 0/0/0 | 0/0/0 |
| system | 2/0/0 s2-1 | 2/0/0 |
| system-pli-application | 11/0/1 s8-0 | 11/0/1 |
| system-pli-demarrage | pli absent (BOM) | pli absent (BOM) |

Ce que les corrections devraient ôter à la prochaine mesure : les 9 FORME de Tools & extensions et
le décalage −44 des trois plis (lien Voice retiré), les boîtes vides « note » des plis MCP/Plugins,
la pastille `By project` et ses décalages dans Skills, les 9 éléments `apercu_seul` de la ligne de
titre de Skills, les 2 `apercu_seul` de System (`Last startup` revient dès que le BOM est corrigé),
et les quatre vues à porte vide deviennent mesurables. Restent, par nature : tous les comptes
(TEXTE des en-têtes, VALEUR), les largeurs de pastilles et les appariements de tuiles d'échantillon.

Contrôles joués après la dernière modification :

- `./node_modules/.bin/tsc --noEmit -p tsconfig.json` → **0 erreur**
- `./node_modules/.bin/tsc --noEmit -p scripts/tsconfig.json` → **0 erreur**
- `./node_modules/.bin/tsc --noEmit -p mini-services/hermes-chat/tsconfig.json` → **0 erreur**
- `./node_modules/.bin/eslint src/app/parametres-apercu src/components/settings` →
  **0 erreur, 6 avertissements** (les six préexistants : `agent-motor-card.tsx`,
  `hermes-instructions.tsx`, `hermes-memoire.tsx`, `hermes-modele.tsx`, `system-prompt-panel.tsx`,
  `system-section.tsx`)
- `bun scripts/test-source-guards.ts` → **« Gardes de source : 0 échec »**
- Fins de ligne CRLF sur les neuf fichiers touchés (vérifié octet par octet) ; commentaires en
  français, écran en anglais.

## 8. Non fait

- **Aucune re-mesure** (pas de navigateur, pas de build, pas de relance de la pile) : les effets
  décrits sont ceux du code, pas d'une nouvelle photographie.
- **`mini-services/hermes-chat/sante.ts` non modifié** (hors périmètre autorisé) → le pli
  « Last startup » reste absent et la carte Application reste plus courte jusqu'à ce correctif.
- **`appariement-mesure.py` non modifié** (consigne) → `skills-catalog` restera en « porte
  absente » tant que la vue demandera `porte-skills:upload`.
- **`scripts/qa-v24-dom.ts`** non modifié (test ancien, attend la ligne Voice).
- Les gestes réels des écrans Skills neufs (créer un skill, mettre à jour, maintenance, régler
  `skills.*` / `curator.*`) n'ont été vérifiés qu'à la compilation : ni clic ni socket dans ce lot.
- La grille de Providers et la fiche n'ont pas été relues ligne à ligne au-delà de la liste des
  modèles retirée ; la section « Local models » de l'aperçu est laissée en place.
