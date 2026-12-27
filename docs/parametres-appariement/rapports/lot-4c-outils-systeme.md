# Lot 4c — Tools & extensions réel + partielle System réelle

Chantier 7, « Le rendu ». L'aperçu fait foi pour le dessin ; l'application apporte les données et les gestes.
Ce lot livre (A) l'entrée `outils` en données réelles et (B) la partielle `systeme` réelle (carte Application + fil réel + Last startup). La carte moteur et la passerelle restent à la partielle Hermes (lot 2) — voir §3.

## 1. Fichiers créés / modifiés

| Fichier | État | Lignes | Rôle |
| --- | --- | --- | --- |
| `src/components/settings/reel/ajouts/outils.tsx` | **créé** | 586 | `useSourceOutils()` : l'entrée `outils` en données + ses écrans + l'état réel des neuf clés du moteur, des hooks et des extensions |
| `src/components/settings/reel/systeme/index.ts` | **réécrit** (squelette de 18 l. → 288 l.) | 288 | `useSourceSysteme()` : l'entrée `systeme` en données (Application + Last startup), le fil réel, l'état de mise à jour |
| `src/components/settings/reel/systeme/etat-systeme.ts` | **créé** | 233 | `useEtatSysteme()` : socket `system:update-state`, `system:update-request`, `system:update-log` (+ `:changed`), `system:update-check`, `system:sante-manifeste` ; verdicts et libellés réels |
| `src/components/settings/reel/systeme/fil-reel.tsx` | **créé** | 18 | `faireFilReel(phrases)` : colle les phrases réelles du journal dans le `FilUpdate` de la bibliothèque |

Aucun fichier de la bibliothèque n'a été modifié : l'extension nécessaire existait déjà.
- `donnees-types.ts` : `LigneAjout` (`kind: "ajout"`, `elements`, `vide`, `fiche`) et `GroupeDonnee.complement` existaient. Pas de `kind: "ajout"` dans `LigneDonnee` — l'ajout est une `LigneEcran`, c'est ce que l'ancien agent avait manqué.
- `entrees.tsx` : `case "ajout"` (l. 359), `LigneAjout`, `Elements` et `complement` (`<groupe.complement etat={outils.etat} />`, l. 847) dessinaient déjà tout.
- `fil-update.tsx` : `FilUpdate` accepte déjà `phrases` + `etapes` (diff d'un agent précédent).
- `panneau-moteur.tsx` / `fil-moteur.tsx` : `PanneauMoteur` accepte déjà `versionPubliee`, `notes`, `fils`, `surVerification` ; `FilMoteur` accepte `reel` — non utilisés par ce lot (voir §3).

Aucune retouche de `donnees-types.ts`, `entrees.tsx`, `panneau-moteur.tsx`, `fil-moteur.tsx`, `fil-update.tsx`, du menu ou d'un fichier interdit.

## 2. Ce qui est réel (ligne ↔ porte réelle)

### (A) `outils.tsx` — `useSourceOutils()`

| Élément de l'aperçu | Réel |
| --- | --- |
| Entrée `outils`, titre « Tools & extensions » | `titreDeEntree("outils")`, `alerteDe` = une extension a `updateAvailable` (07 §4), `moteurEteint` / `moteurArrete` = `!engineGateway` |
| Pli « What Hermes can do » | 3 renvois (Web search, Image analysis, Skills), `valeur: "3 links"` — **le 4e lien « Voice » n'est pas dessiné** (aucune source réelle, 07 §2.4 / §5) |
| Pli « Add a repository or server » (titre-porte) | `ecran: "outils:ajouter"`, valeur dérivée du nombre réel d'extensions (`annonceAjouts`) |
| Écran « Repositories & servers » — ligne `ajout` | `elements` = `api.extensions` (nom, état réel `Added` / `Disabled` / `Update available`, `ecran: outils:fiche|<id>`) ; `vide` quand la liste réelle est vide |
| Ajout d'un dépôt / serveur / fournisseur | `changer(CLE_LISTE)` → `api.installAnything(source)` (socket `registry:install`) ; toasts = mots de `add-anything.tsx` ; `res === null` (chien 8 s) → erreur dite ; `provider` → renvoi Providers |
| Fiche d'une extension (`outils:fiche|<id>`, titre `Repository` / `Server`) | interrupteur `Enabled` → `api.toggleExtension` ; bouton `Pin` → `api.pinExtension` ; bouton `Check` → `api.checkExtension` ; pied `Remove` → `api.removeExtension` ; `api.refresh()` après chaque geste ; erreurs en toast |
| Pli « MCP servers » (2 lignes) | clés réelles `mcp_discovery_timeout`, `mcp.discovery_concurrency` lues dans `useReglagesCles` (`hermes:cles`), écrites par `hermes:cle-set` |
| Pli « Plugins » (6 lignes) | clés réelles `plugins.auto_update_check_hours`, `plugins.auto_apply`, `plugins.isolation` (options `in_process` / `host` avec libellés), `plugins.clone_timeout_seconds`, `plugins.load_timeout_seconds`, `plugins.hook_callback_timeout` ; notes = mots de `outils-extensions-section.tsx` |
| Pli « Hooks » | interrupteur `hooks_auto_accept` (clé réelle) ; ligne `porte` « Event hooks » avec compteur réel des hooks ; `ecran: "outils:hooks-evenements"` |
| Écran « Event hooks » | menu `Event` = `hooks.etat.evenements` (valid_events du moteur via `useHooksMoteur`, ~48 au relevé, plus aucun exemple) ; défaut `pre_tool_call` ; ligne `Command` (`ajout`) → `hooks.ajouter(evenement, commande)` ; `elements` = hooks réels de l'événement (`Approved` / `Asks before the first run`) ; `vide` seulement quand le moteur a échoué à lire (`hooks.etat === null` → rien) |
| État `etat` | `lire` ne répond que pour `CLES_OUTILS`, les clés de vue (`outils:*`) et les fiches (`outils:fiche|<id>|enabled`) — il ne vole aucune clé aux autres partielles ; `changer` route vers `ecrireCle`, `installAnything`, `hooks.ajouter`, `toggleExtension` |
| `cherchables` / `ecarts` / `remettreOrigine` | `ciblesDesEntrees`, `regleursDesEntrees`, mêmes helpers que la partielle Application |

`surEnregistrement` : aucun — nos écrans n'ont pas de « Save ».

### (B) `systeme/index.ts` — `useSourceSysteme()`

| Élément de l'aperçu | Réel |
| --- | --- |
| Entrée `systeme`, titre « System » | `titreDeEntree` ; `alerteDe` = révision disponible (`majEtat === "disponible"`, pas la mise à jour du moteur : 07 §4) ; `moteurEteint` / `moteurArrete` conservés |
| Pli « Application » — pastille | dérivée comme `S/system-section.tsx` : `Update installed` / `Updating…` / `Check failed` / `Up to date` / `Update available` / `Checking…` ; orange `action` sauf à jour / installé, rouge `erreur` si `Check failed` |
| Ligne « Last check » | `checkedAt` de `system:update-state` / `system:update-check` → `libelleVerification` réel (« today at HH:MM ») ; « … » si non lu ; ligne d'erreur avec `error` réel si `Check failed` |
| Bouton « Update » | clic → marque `DEMANDEE` (`systeme:application:0:1:fait`, même clé que `fil-update.tsx`) → `emitAck("system:update-request")` ; `alreadyRunning` → relit le journal existant ; refus ou silence 8 s → ligne d'erreur réelle |
| Fil en direct | `FilUpdate` de la bibliothèque avec `phrases` = `parseFil(journal, traduireLigneApp)` (aucune phrase inventée, `t` inutilisé) et `etapes` = `JALONS_APP` (JALONS réels) ; le journal arrive par `system:update-log` (frais < 10 min) + `system:update-log:changed` + reprise à `connect` |
| Bouton « Reload the page » | affiché quand le verdict `MAJ OK` est posé (`verdictApp`) ; clic marque `RECHARGEE` et recharge la page |
| Bouton « Check now » | `emitAck("system:update-check")` → relit l'état partagé (`installed` / `available` / `checkedAt` / `error`) |
| Paste « Last startup » | `system:sante-manifeste` (manifeste du lanceur) ; valeur = `All on` / `In progress` / `Interrupted` · heure réelle ; lignes = `prerequisite` réels (`nom`, `note` ou `OK` / `Failed`), `Hermes agent` (`agent.etat` + cause), `Checks responding` (`n/4` sur `maillons`) ; **le pli disparaît si le manifeste est null** (rien d'inventé) |
| Changelog « What's new » / « Update history » | **non dessiné** : aucune source réelle (07 §3.3) |

## 3. Ce qui manque et pourquoi

1. **Carte moteur (`agent:*`), passerelle (`gateway:get` / `gateway:set`), diagnostic et journaux du moteur, écrans `maj-moteur` / `connexion` / `etapes`** : non livrés par ce lot. Ils appartiennent à l'entrée **Hermes › Engine** et à la partielle Hermes (lot 2, autre agent, `reel/hermes/`). Les briques de bibliothèque sont prêtes (`PanneauMoteur` + `versionPubliee` / `notes` / `fils` / `surVerification`, `FilMoteur` + `reel`, `ecranDeHermes` + `carteMoteur` / `etapes` / `diagnostic`). Ma partielle ne fournit aucun `ecranDe` et ne touche pas à ces écrans.
2. **`surEnregistrement` (A)** : sans objet — aucun écran « Tools & extensions » n'a de « Save » (tout écrit immédiatement, comme le panneau réel).
3. **Garde-fou de silence 30 s / 45 s, `majStale`, `majReconnect`, `majFinA` hors journal frais** : non portés dans `useEtatSysteme` (socle réduit à journal + verdict + erreurs). La reprise d'un verdict hors 10 min est conservée.
4. **Fiche fournisseur** : `outils:fournisseur` non dessiné — une extension réelle est `repo` ou `mcp` ; un fournisseur ajouté par `registry:install` part dans Providers (toast réel, comme `add-anything.tsx`).
5. **Point de composition à corriger hors périmètre** : dans `composer.ts`, `ecranDe` prend la première partielle non vide. Or `application/index.ts` rend un écran « absent » (non vide) pour **tout** id inconnu. Si `application` est placé avant `outils` dans `partiels`, les écrans `outils:*` ne seront jamais atteints. Ordre à respecter par l'orchestrateur : `hermes`, `ajouts` (outils), `application` — ou corriger `application/index.ts` pour rendre `undefined` sur un id inconnu (fichier interdit pour ce lot).
6. **`reel/hermes/etat-reel.ts`** (autre agent) porte une erreur tsc TS2304 `libelleDelaiCommande` (l. 108) au moment du contrôle — hors de mon périmètre.

## 4. Contrôles et chiffres exacts

| Contrôle | Résultat |
| --- | --- |
| `./node_modules/.bin/tsc --noEmit -p tsconfig.json` | **1 erreur** — `src/components/settings/reel/hermes/etat-reel.ts(108,38): error TS2304: Cannot find name 'libelleDelaiCommande'` (fichier d'un autre agent). **0 erreur dans mes 4 fichiers** |
| `./node_modules/.bin/tsc --noEmit -p scripts/tsconfig.json` | **0 erreur** |
| `./node_modules/.bin/tsc --noEmit -p mini-services/hermes-chat/tsconfig.json` | **0 erreur** |
| `./node_modules/.bin/eslint` sur `outils.tsx`, `systeme/index.ts`, `etat-systeme.ts`, `fil-reel.tsx` | **0 erreur, 0 avertissement** (exit 0) |
| `bun scripts/test-source-guards.ts` | **0 échec** (« Gardes de source : 0 échec ») |

Fins de ligne : CRLF sur les 4 fichiers.

## 5. Ce que le vérificateur regarde en premier

1. `outils.tsx` : l'entrée `outils` est bien en **données** (`EntreeDonnees`), sans markup recopié ; `etat.lire` ne répond qu'à `CLES_OUTILS` + clés de vue + fiches (pas de vol de clés Hermes).
2. `outils.tsx` : les 9 clés affichées sont les vraies (`mcp.*`, `plugins.*`, `hooks_auto_accept`) ; l'écran Event hooks tire ses options de `hooks.etat.evenements` ; le 4e lien « Voice » n'existe pas ; aucune valeur d'exemple dans les `elements` (états réels `Added` / `Disabled` / `Update available`, `Approved` / `Asks before the first run`).
3. `systeme/index.ts` : aucune trace de « What's new » / « Update history » ; `Last startup` disparaît sans manifeste ; l'erreur et le « … » sont réels.
4. `etat-systeme.ts` : `system:update-request` (avec `alreadyRunning`), `system:update-log` + `:changed`, `system:update-check`, `system:update-state`, `system:sante-manifeste` ; chien de garde par `emitAck` (8 s) — jamais un succès supposé sur ack nul.
5. Ordre des partielles dans `source-reelle.tsx` (non touché) : `application` avant `outils` masquerait les écrans `outils:*` (voir §3.5).
6. Reporter sans faute : `bun scripts/test-source-guards.ts` = 0 échec ; `tsc -p tsconfig.json` = 1 erreur restante, dans `reel/hermes/etat-reel.ts` (autre agent), 0 dans mes fichiers.
