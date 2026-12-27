# Lot 3d / 4f — Système & application : écarts de forme et de texte contre l'aperçu

Relevé de référence : campagne **c7-2d** (`F:/hermes/data/cache/appariement/comparer/c7-2d/vues/`), tailles
1440×900 et 390×844. **Aucune re-mesure** n'a été faite après ces changements (navigateur, build et
lancement interdits) : la colonne « Après attendu » est une attente **justifiée par le code**, pas un
chiffre mesuré.

## 1. Avant (c7-2d)

| Vue | FORME 1440 / 390 | TEXTE 1440 / 390 | VALEUR 1440 / 390 | seul {aperçu, app} |
| --- | --- | --- | --- | --- |
| conversations-ecran-modeles-favoris | 12 / 11 | 4 / 4 | 15 / 15 | {0, 402} |
| conversations-ecran-presets | 1 / 2 | 1 / 1 | 1 / 1 | {5, 2} |
| modes, modes-pli-chat | 0 / 0 | 0 / 0 | 0 / 0 | {0, 3} |
| modes-pli-comparer | 0 / 0 | 0 / 0 | 2 / 2 | {0, 3} |
| modes-pli-plan, modes-pli-code | 0 / 0 | 1 / 1 | 2 / 2 | {0, 3} |
| modes-pli-debat, modes-pli-conseil | 1 / 0 | 1 / 1 | — | {0, 3-4} |
| modes-pli-auto | 1 / 0 | 4 / 4 | — | {0, 3} |
| system-pli-application | 7 / 7 | 0 / 0 | 0 / 0 | {8, 0} |
| system-pli-demarrage | 0 / 0 | 7 / 7 | 16 / 16 | {0, 0} |

## 2. Ce qui a changé, écart par écart

### 2.1 `conversations-ecran-modeles-favoris` (FORME 12/11, TEXTE 4 → attendu 0/0)

Trois causes, trois corrections :

- **TEXTE 4 et FORME 11 (rangées)** : l'aperçu montrait des noms fictifs (`hermes-4-70b`, `hermes-4-405b`,
  `deepseek-v4.1-flash`, `qwen-4-flash`) à des positions où l'application a les six premiers modèles du
  catalogue réel (`anthropic/claude-fable-5.2`, `anthropic/claude-opus-5.6`, `anthropic/claude-sonnet-5.6`,
  `anthropic/claude-haiku-5.5`, `openai/gpt-6.3-astra`, `openai/gpt-6.2-astra`). L'aperçu montre désormais
  ces six noms (`MODELES_FAVORIS`, `donnees-application.ts`) — même nombre de rangées, mêmes libellés.
  Les bascules restent en VALEUR (l'aperçu en coche 3, la pile réelle aucune : `hermes.models.favorites`
  est vide).
- **FORME 1 (volet de gauche `[1,1,208,6359.5]` au lieu de `[1,1,208,818]`)** : l'application dessinait
  les 139 modèles d'un coup, la page mesurait 6 359 px de haut et le volet suivait. L'écran réel
  (`ecranFavoris`, `entree-conversations.ts`) montre d'abord **six rangées** (`FAVORIS_VISIBLES = 6`) puis
  une commande réelle **« All models · Show all 139 models »** (clé de vue `VUE.favorisTout` dans
  `cles-reelles.ts`) qui déplie le catalogue entier ; une fois dépliée, « Show fewer » replie. Rien n'est
  caché sans recours ; rien ne s'écrit. Le défaut tient en 400 px de contenu, le volet retrouve la hauteur
  de l'aperçu.
- **seul {0, 402}** : inchangé par nature — les 133 modèles au-delà des six premiers restent « d'un seul
  côté » (app), plus la rangée « All models » (app seule, 2 éléments texte + bouton).

Risque noté : l'aperçu porte les six premiers noms **au 27/12** ; si l'ordre du catalogue `models:list`
change, les libellés divergeront (VALEUR ou TEXTE). Le correctif durable serait que l'aperçu lise le
catalogue réel (hors périmètre : l'aperçu n'a pas de service).

### 2.2 `conversations-ecran-presets` (FORME 1/2, TEXTE 1 → attendu 0/0)

L'application n'a **aucun preset** (pile réelle) : elle dessine l'état vide réel — note
« No presets — set up the chat the way you like, then "Create a preset" to keep it at hand. », une
rangée `Presets: None`, pied « Create a preset ». L'aperçu montrait trois presets fictifs et une autre
note. L'écran `conversations:presets` de l'aperçu montre désormais **le même état vide** (même note
`PRESETS_VIDE`, même rangée `valeur` avec `formulaire: true`, même pied). Les trois fiches d'exemple
(`conversations:presets:fiche:*`) et `conversations:presets:nouveau` restent dans l'aperçu (le dessin
d'une fiche quand un preset existe est réel ; `:nouveau` garde sa porte « Create a preset »). Les fiches
n'ont plus de porte depuis la liste tant qu'aucun preset n'existe — c'est l'état réel, pas une porte
morte.

### 2.3 Plis Modes (`modes-pli-*`)

- **Barre « 1 setting changed · Restore » (seul {0,3}, FORME 1 des plis Debater/Conseil/Auto à 1440)** :
  la pile réelle a `hermes.modes.councilMembers = 3` ; l'application prenait `COUNCIL_MEMBERS_MIN` (2)
  comme **origine** et comme repli (`entree-modes.ts`), donc 3 ≠ 2 → réglage « modifié ». L'origine et
  le repli valent maintenant **3** (`CONSEIL_MEMBRES_DEFAUT`, le défaut du registre `src/lib/settings.ts`
  l.197-227), comme l'aperçu. La barre disparaît ; le FORME de hauteur du volet tombe avec elle.
- **TEXTE 1 de `modes-pli-plan` / `modes-pli-code` (« 89 » contre « 192 »)** et **TEXTE 1 des plis
  Debater/Conseil** (compteur de « Voice instructions » : 56 au lieu de 211, 0 au lieu de 189) et
  **TEXTE 4 de `modes-pli-auto`** (compteurs Debate/Plan/Code/Test) : l'aperçu écrivait ses propres
  consignes d'exemple, plus courtes que les `DEFAULT_PROMPTS` réels de `src/lib/modes.ts`. L'aperçu lit
  désormais **`DEFAULT_PROMPTS`** pour toutes ces consignes (`CONSIGNES`, `debate.conseiller`,
  `council.membre`, `auto.debat`, `auto.plan`, `auto.code`, `auto.test`) : le compteur « N / 4,000 » et
  le texte grisé montrent la longueur réelle. Les VALEUR de `modes-pli-comparer` (« Main model » contre
  `hermes-4-405b` / `hermes-4-70b`) restent : ce sont des valeurs, pas du texte.

### 2.4 `system-pli-application` (FORME 7/7, seul 8/0 → attendu 0/0, seul app-only réduit)

Quatre corrections :

- **La carte restait « Checking… »** : `etatDeMaj()` (`etat-systeme.ts`) n'admettait « à jour » que si
  `installed` **et** `available` existaient ; or le service ne pose `available` **que s'il diffère** de
  `installed`. Une vérification passée (`checkedAt` posé, `available` nul) reste donc « inconnu ».
  Corrigé : `checkedAt` posé sans `available` ni `error` → `"ajour"`.
- **L'état n'était pas lu au montage** : `useEtatSysteme` n'écoutait que `system:update-state` et
  `system:update-log:changed`. Il appelle désormais `hello` au montage (le `helloPayload()` du service
  porte `update: currentUpdateState()` — `mini-services/hermes-chat/index.ts:764-796`) et écoute
  l'événement `hello` en plus, comme `system:update-state`.
- **L'aperçu dessinait une carte « Update available »** (fond orange, rayon 12 px, pli de 115,5 px,
  « What's new · 4 changes to install », « Update history · 1 update ») que l'application n'a jamais :
  dans la pile, le dépôt local est en avance sur GitHub (`available` nul). L'état de repos **Normal** de
  l'aperçu rend maintenant « **Up to date** » (`aJour` : `normal`, `premier-demarrage` ou `RECHARGEE`) :
  même en-tête, même pastille, même description, « Last check » + « Check now ». L'état
  « Update available » et le fil `FilUpdate` restent dans le code pour l'état `chargement` / `erreur` /
  `vide` de l'aperçu, mais ne sont plus l'état par défaut.
- **Portes retirées** (voir décision (a)) : « What's new » et « Update history » quittent l'aperçu
  (`donnees-application.ts` : lignes, écrans `systeme:nouveautes` / `systeme:historique`, `CHANGEMENTS`,
  `installeAujourdhui` supprimés). L'application n'avait déjà pas ces lignes : les 8 éléments
  « aperçu seul » disparaissent.

Le `system:update-log` réel (journal du lanceur) garde son consommateur : le fil en direct.

### 2.5 `system-pli-demarrage` (TEXTE 7 → attendu 0)

Le manifeste `desktop/runtime/sante.json` est écrit en français par `desktop/hermes-ui.ps1` ; on ne le
réécrit pas (écrire chez le lanceur est hors périmètre). Un nouveau module
`src/components/settings/reel/systeme/traduire-sante.ts` traduit **à l'affichage** :

- les douze noms de prérequis (`Git (dans le dossier)` → `Git (in the folder)`, `Python portable (dans le
  dossier)` → `Portable Python (in the folder)`, `pip (dans le portable)` → `pip (in the portable)`,
  `Runtime de l'interface (bun)` → `Interface runtime (bun)`, `Passerelle (caddy)` → `Gateway (caddy)`,
  `Droits d'écriture sur le dossier` → `Write permission on the folder`, `Espace disque` → `Disk space`,
  etc.) ;
- les notes (`git version 2.51.0.windows.1 — …` → `2.51.0 — updates and agent install active`,
  `Python 3.14.3 — aucune dépendance au python de Windows` → `3.14.3 — no dependency on Windows'
  Python`, `345 Go libres` → `345 GB free`, et les notes d'échec connues) ;
- l'état et la cause de l'agent (`certifié` → `certified`, `non installé` → `not installed`, …).

Les textes inconnus passent **tels quels** (jamais de mot inventé). `system-pli-demarrage` réel s'ouvre
avec `Git (in the folder)`, `Portable Python (in the folder)`, … et `Hermes agent · certified` : les 7
TEXTE tombent. Le reste du pli (VALEUR : `345 GB free` contre `355.6 GB free`, `4/4`, heure en 12 h
`today at 08:30 PM` contre `today at 09:10`) reste en VALEUR, comme avant.

## 3. Décisions de dessin

### (a) « What's new » et « Update history » — **retirées de l'aperçu**

Vérifié dans `mini-services/hermes-chat/handlers/settings-system.ts` : `system:update-state` (l.136,
176) ne porte que `installed / available / checkedAt / error` ; `system:update-log` (l.493, changé
l.802) est le **journal du lanceur** (`maj-journal.log`), pas un changelog entre deux révisions ; le
lanceur n'écrit ni `avant` ni `après` (commentaire de `reel/systeme/index.ts` §9-11). Aucune route ne
donne la liste des commits « avant / après » ni un historique de versions daté. **L'aperçu perd donc
ces deux portes** (règle « l'aperçu perd ce qui n'a pas de porte réelle », plan §9.10) : lignes retirées
du pli Application, écrans `systeme:nouveautes` et `systeme:historique` supprimés. Les vues de mesure
`system-ecran-whats-new` / `system-ecran-update-history` n'ont plus d'écran à comparer de l'aperçu.
`system:update-log` reste utilisé par le fil en direct de l'application.

### (b) « Disconnect this gateway » et « Roll back to the previous version… » — **signalé, non touché**

- « Disconnect this gateway » (`src/app/parametres-apercu/ecrans-hermes.tsx:545`) : aucune contrepartie
  dans les partielles réelles de `reel/**` (aucun bouton de déconnexion de passerelle ; le geste
  réel disponible est `system:gateway-config` / le champ jeton, pas une déconnexion). **Absent côté
  application.**
- « Roll back to the previous version… » (`src/app/parametres-apercu/entrees.tsx:668`) : aucune route
  de retour arrière dans `settings-system.ts` (`system:update-request`, `system:update-check`,
  `system:update-log`, `system:update-state`, `system:sante-manifeste` seulement). **Absent côté
  application.**

Les deux sont hors de mon périmètre (Hermes › Engine / écrans Hermes = agent 2d). Recommandation :
s'ils n'ont toujours pas de porte réelle au lot 6, l'aperçu les perd aussi (même règle que (a)). Je n'ai
rien modifié dans `ecrans-hermes.tsx` ni `entrees.tsx`.

### (c) « Local models » / « Models on this machine » (Providers) et liste des modèles par fournisseur

Aucune route réelle ne liste les modèles « locaux » ni une liste nominative par fournisseur côté
application (`providers:*` ne rend que les fournisseurs configurés + le compte de modèles `models:list`).
**Décision : note seule, pas de retrait dans ce lot** — la section « Local models » et la tuile
« Models on this machine » de l'aperçu Providers restent à trancher par l'agent 4e (Providers), hors de
mon périmètre (`donnees-providers.ts`, `explorateur-providers.tsx` non touchés). La règle (a) s'y
appliquera de la même façon : retrait de l'aperçu ou construction d'une porte si le service en gagne une.
La liste des modèles par fournisseur a déjà été retirée du réel au lot 4d (07 : « N models served by
Hermes » seul).

### (d) `skills-fiche` « State: Normal »

Signalé, non touché : l'aperçu `skills-fiche` porte un contrôle « State: Normal » sans équivalent réel
(la fiche skill réelle n'a pas de champ d'état). Agent 4e (Skills) — hors périmètre.

## 4. Non fait / restants

- **Aucune re-mesure** : les verdicts « après » ne sont pas des chiffres. À rejouer par la campagne
  suivante (c7-2e ou autre) : `conversations-ecran-modeles-favoris`, `conversations-ecran-presets`,
  `modes*`, `system-pli-application`, `system-pli-demarrage`, plus s'assurer que les vues
  `system-ecran-whats-new` / `system-ecran-update-history` ne sont plus attendues par l'outil (elles
  n'ont plus de porte côté aperçu ; l'outil peut les sauter ou les signaler manquantes — à vérifier
  avec lui, sans le modifier).
- **Fragilité des noms d'exemple des favoris** (six premiers modèles réels au 27/12) : si le catalogue
  change, l'écart TEXTE revient. Correctif durable : l'aperçu lit le catalogue (impossible sans
  service).
- **VALEUR restantes** (hors cible 0 FORME / 0 TEXTE) : bascules des favoris (3 cochées dans l'aperçu,
  aucune en réel), valeurs des plis Modes (`Main model` contre un modèle échantillon), valeurs de
  « Last startup » (`345 GB free` / `355.6 GB free`, heure 12 h/24 h, `4/4`), pastille « Last check ».
- **`system-storage` / `test-storage-flow` Partie B** et **`test-system-prompt-flow`** exigent le
  service vivant sur 3003 : non lancés (relance interdite). Sorties : Partie B « connexion service
  impossible : Jeton de service invalide ou manquant » ; `test-system-prompt-flow` « Service
  hermes-chat injoignable sur le port 3003 (lancer `bun run dev`) ».
- **`test-profiles-flow.ts`** : sortie vide, code de sortie 0 (le script est muet quand il passe ; sa
  partie service n'a pas pu être vérifiée faute de pile).
- La carte Application réelle dépend du `hello` du service : si le service ne répond pas dans les 8 s,
  la carte reste « Checking… » (compteur réel, honnête) — non vérifié en navigateur.
- L'état « Update available » de l'aperçu n'est plus atteignable par l'état Normal ; il reste dessiné
  pour les états `chargement` / `erreur` / `vide` (grille d'états), à relire si la grille change.

## 5. Contrôles (sorties réelles, après la dernière modification)

| Contrôle | Commande | Sortie |
| --- | --- | --- |
| tsc racine | `./node_modules/.bin/tsc --noEmit` | exit 0, aucune ligne |
| tsc service | `./node_modules/.bin/tsc --noEmit -p mini-services/hermes-chat` | exit 0, aucune ligne |
| tsc scripts | `./node_modules/.bin/tsc --noEmit -p scripts` | exit 0, aucune ligne |
| eslint (7 fichiers touchés) | `./node_modules/.bin/eslint src/app/parametres-apercu/donnees-application.ts src/components/settings/reel/application/{entree-modes,entree-conversations,cles-reelles}.ts src/components/settings/reel/systeme/{etat-systeme,index,traduire-sante}.ts` | exit 0, aucune ligne |
| gardes de source | `bun scripts/test-source-guards.ts` | `Gardes de source : 0 échec` |
| registre | `bun scripts/test-settings-registry.ts` | `Registre : 0 échec — invariants validés` |
| outils & extensions | `bun scripts/test-outils-extensions.ts` | `32 passé(s), 0 échec(s)` |
| automatisation | `bun scripts/test-hermes-automatisation.ts` | `37 réussites, 0 échecs` |
| modes (périmètre Modes) | `bun scripts/test-modes-flow.ts` | `[qa] 72 OK · 0 échec(s)` |
| storage | `bun scripts/test-storage-flow.ts` | unitaires verts ; Partie B : `connexion service impossible : Jeton de service invalide ou manquant` (service non relancé) |
| profil / système | `bun scripts/test-profiles-flow.ts` | sortie vide, exit 0 (muet quand vert ; partie service non vérifiée) |
| prompt système | `bun scripts/test-system-prompt-flow.ts` | `Service hermes-chat injoignable sur le port 3003 (lancer bun run dev)` — non lancé (relance interdite) |

Interdits respectés : aucun navigateur, aucun build, aucun `run-tests.ts` / `qa-*.ts`, aucun `.env`,
aucune écriture chez le moteur ni dans `desktop/`, aucune modification de l'outil de mesure, aucun
fichier hors périmètre, aucune recopie de composant de l'aperçu dans l'application.

## 6. Fichiers modifiés

- `src/app/parametres-apercu/donnees-application.ts` — favoris (`MODELES_FAVORIS`), presets (état vide),
  consignes = `DEFAULT_PROMPTS`, System (`aJour` en état Normal, portes What's new / Update history
  retirées, écrans retirés).
- `src/components/settings/reel/application/entree-conversations.ts` — six rangées d'abord + « Show
  all » / « Show fewer » (`FAVORIS_VISIBLES`).
- `src/components/settings/reel/application/cles-reelles.ts` — clé de vue `VUE.favorisTout`.
- `src/components/settings/reel/application/entree-modes.ts` — origine et repli de `hermes.modes.councilMembers`
  à 3 (`CONSEIL_MEMBRES_DEFAUT`).
- `src/components/settings/reel/systeme/etat-systeme.ts` — `etatDeMaj` (« à jour » sans `available`),
  `hello` au montage et écoute `hello`.
- `src/components/settings/reel/systeme/index.ts` — traduction du manifeste de santé à l'affichage.
- `src/components/settings/reel/systeme/traduire-sante.ts` — nouveau : traduction FR → EN des noms,
  notes, états et causes du lanceur.
