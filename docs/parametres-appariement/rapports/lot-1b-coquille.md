# Lot 1b — la coquille réelle : le dialogue des Paramètres devient le panneau de l'aperçu

> Rapport du lot 1b du panneau réel (chantier « Paramètres : appariement aperçu ↔ application »).
> Plan : `docs/parametres-appariement/00-PLAN.md` §3, §5, §6, §9. Précédent : `lot-1a-bibliotheque.md`.
> Périmètre : la coquille (cadre, menu, loupe, notes du bas, navigation, dialogue). Le contenu des
> entrées reste ancien et monté tel quel : les lots 2 à 4 le remplacent.

## 1. L'effet à l'écran

On ouvre les Paramètres depuis le chat (le bouton ⚙ de l'en-tête). Le chat disparaît sous un fond
opaque — celui de la page de l'aperçu. La fenêtre devient la page de l'aperçu : la carte de 860 px
(`max-w-[860px]`, centrée, `p-6` autour, coin droit arrondi 22 px, ombre `shadow-2xl`, bordure,
fond `bg-card` sur fond `bg-background` — les classes de `classesDuCadre`, inchangées), le menu de
gauche de l'aperçu (marque, « Settings », loupe nue « Search settings » de 35 px, Hermes en tête,
« Add-ons » : Skills, Providers, Tools & extensions ; l'application : Conversations, Presets, Modes,
Appearance, General, Data & Privacy, System — onze entrées, graisse et points d'alerte de la
bibliothèque), les notes du bas du volet, et le pied ancien (« Hermes is off », « N pending ») sous
elles. L'ouverture se fait sur **Hermes**.

Tout ce qui se voit vient de la bibliothèque (`<Parametres source={…} piedDePage={…} />`,
`src/app/parametres-apercu/`) : aucun composant de l'aperçu n'a été recopié dans
`src/components/settings/`. Le dialogue Radix n'est plus qu'une enveloppe : overlay opaque, contenu
plein écran sans bordure, fond, marge ni largeur maximale, `role="dialog"`, piège de focus,
`aria-labelledby`, la croix en haut à droite de la fenêtre.

Sous 640 px : la liste déroulante native des entrées et la loupe en haut de la page, la carte centrée
— le point de rupture unique de la bibliothèque. Skills et Providers prennent la pleine largeur
(`classesDuCadre(true)` : plus de marge, de coin, de bordure ni d'ombre). Le défilement est celui
de l'aperçu : le conteneur du dialogue défile à la place de la fenêtre (Radix la verrouille), la
bibliothèque y remonte par l'attribut `data-defilement-parametres`.

Le contenu des entrées est l'ancien, tel quel (voir §2).

## 2. Ce qui reste ancien, et quand ça part

| Reste ancien | Où | Comment | Quand ça part |
| --- | --- | --- | --- |
| L'entrée Hermes : `HermesSection` et ses dix blocs en accordéon 19 px (son propre `h1` « Hermes ») | `hermes-section.tsx`, `hermes-*.tsx`, `plis.tsx` | rendue par `entreeHermes` de la partielle de transition (`reel/transition/entrees-anciennes.tsx`, `HermesAncien`), le pli demandé ouvert | lot 2 (`useSourceHermes`) |
| Les huit entrées du volet : General, Appearance, Conversations, Modes, Tools & extensions, Presets, System, Data & Privacy | `*-section.tsx` | un composant stable par entrée (`source.composants`), exactement les hooks et props qu'avait `settings-panel.tsx` ; la bibliothèque rend le titre, le `h1` doublon de la section se cache (`[&>section>h1]:hidden`) | lots 3 et 5 (`useSourceApplication`, `useSourceAjouts`) |
| Les pages Skills et Providers, leurs écrans à elles (fiche, « Upload », parcours) | `skills-page.tsx`, `providers-page.tsx` et les leurs | en pleine largeur par `source.grilles` (`reel/transition/pages-anciennes.tsx`) ; sur la grille, l'en-tête ancien (« ‹ Back », son titre) se cache et la ligne de liens reste ; sur un écran ouvert, « ‹ Skills » et le titre de l'écran restent | lot 4 (`useSourceAjouts`) — `page-entiere.tsx` part avec |
| Le pied « Hermes is off » / « N pending » | `pied-volet.tsx` | rendu par `piedDePage` sous les notes du volet | quand l'aperçu dit où va l'état du moteur |
| La navigation des anciennes pages (`useNavigationPage`) et le contexte de transition (`DonneesTransition`) | `page-entiere.tsx`, `reel/transition/contexte.tsx` | montés dans `settings-panel.tsx` / `PanneauParametresReels` | lot 4 |

Écarts visuels connus de la transition (attendus, mesurables) : Hermes n'a pas les onze plis de
l'aperçu ; Skills et Providers portent le titre de la bibliothèque **et**, sur un écran ouvert, le
titre de leur ancien en-tête ; la ligne de liens des deux pages passe sous le titre, pas à droite ;
le pied bordé reste sous les notes ; le numéro de version du service (`serverVersion`) ne s'affiche
plus (absent de l'aperçu). Le brief dit « carte collée au bord gauche » : la bibliothèque centre la
carte (`mx-auto`) — ses classes font foi et n'ont pas été touchées.

## 3. Fichiers

### Bibliothèque (additif, aperçu identique)

- `src/app/parametres-apercu/source.ts` — `PropsComposantEntree` (`outils`, `pli`, `surPli`, `ancre?`)
  et `SourceParametres.composants?: Record<string, ComponentType<PropsComposantEntree>>` :
  « une entrée dessinée par un composant : Presets, et pendant la transition les anciennes entrées ».
- `src/app/parametres-apercu/parametres.tsx` — prop `navigationRef?: RefObject<EtatParametres | null>`
  (l'état de navigation publié dans un effet, pour le dialogue qui garde Échap) ; le corps de
  l'entrée ouverte devient `CorpsEntree` : `EntreeTitre`, puis le composant de `source.composants`
  s'il existe, sinon `EntreeOuverte`. Rien ne change pour la démonstration.
- `src/app/parametres-apercu/navigation.ts` — `ancreDemandee` (l'ancre du dernier voyage de la
  loupe, reçue par une entrée composant), `allerA` (le voyage passe par lui), `remonterEnHaut`
  (la fenêtre, puis le conteneur `[data-defilement-parametres]` s'il existe), `EtatParametres`
  (type de l'état rendu), `usePublicationNavigation` (publie l'état dans la ref).

### Application — créés

- `src/components/settings/reel/menu-reel.ts` — `MENU_REEL` : `MenuParametres` depuis `entrees.ts`
  (Hermes, puis les ajouts, puis l'application — l'ordre du rail d'avant, avec Presets).
- `src/components/settings/reel/composer.ts` — `SourcePartielle = Partial<Omit<SourceParametres,
  "menu">>`, `composer(partiels)` (règles documentées en tête), `SANS_ETAT`.
- `src/components/settings/reel/source-reelle.tsx` — `<PanneauParametresReels navigationRef />` :
  lit le contexte, compose `{ menu: MENU_REEL, ...composer(partiels) }`, rend `<Parametres>` avec le
  pied. Le tableau `partiels` a une partielle aujourd'hui ; les lots 2 à 4 y ajoutent la leur.
- `src/components/settings/reel/transition/contexte.tsx` — `DonneesTransition` (les données
  qu'avait chaque section, `engineGateway`, `navPage`, `onRetour`) et son contexte.
- `src/components/settings/reel/transition/cibles-anciennes.ts` — `CIBLES_ANCIENNES` : les cibles de
  l'ancienne loupe en `Cible` (11 entrées, 10 blocs d'Hermes, les clés du moteur, le registre),
  `PLI_DU_BLOC`, `BLOC_DU_PLI`, `TITRE_DU_PLI`.
- `src/components/settings/reel/transition/entrees-anciennes.tsx` — `allerVers` (l'ancien `goto`),
  `COMPOSANTS_ANCIENS` (huit entrées), `HermesAncien`.
- `src/components/settings/reel/transition/pages-anciennes.tsx` — `GRILLES_ANCIENNES` (Skills,
  Providers), le focus du retour, le refermet de l'écran en quittant la page.
- `src/components/settings/reel/transition/partielle-transition.tsx` — `partielleDeTransition(etat)`.
- `docs/parametres-appariement/rapports/lot-1b-coquille.md` — ce rapport.

### Application — modifiés

- `parametres-dialogue.tsx` — réécrit : overlay opaque `bg-background`, contenu `fixed inset-0
  overflow-y-auto` + `data-defilement-parametres`, focus d'ouverture sur le conteneur, titre
  `sr-only`, croix toujours rendue. Props : `open`, `onOpenChange`, `onEscapeKeyDown`, `children`
  (plus de `page`).
- `settings-panel.tsx` — réécrit comme racine de composition : `PropsParametresReels` (les mêmes
  props qu'avant, `SettingsPanelProps` renommé), le rafraîchissement M-1 à l'ouverture,
  `useNavigationPage(dire)` pour les anciennes pages, le contexte de transition, la chaîne Échap,
  `<PanneauParametresReels>` dans le dialogue. `src/app/page.tsx` n'a pas changé.
- `page-entiere.tsx` — `PageEntiere`, `escapeDuDialogue`, `note` et `surEscape` partent ; restent
  `NavigationPage` (`ecran`, `ouvrir`, `retour`, `dire`), `useNavigationPage(dire)`, `EnTetePage`
  (importés par `skills-page.tsx`, `providers-page.tsx` et les leurs).
- `pied-volet.tsx` — plus de `note` (la bibliothèque la dit) ; le retrait vient de la colonne.
- `entrees.ts` — `page: true`, `PAGES`, `SectionIdPage`, `SectionIdVolet`, `enPageEntiere`,
  `estSection`, `FAMILLES` partent (sans importateur) ; `Famille = Entree["famille"]`.

### Application — supprimés (sans importateur ; l'histoire git les garde)

`rail-sections.tsx`, `loupe-reglages.tsx`, `rail-familles.tsx`.

## 4. Contrôles (après la dernière modification)

| Contrôle | Résultat |
| --- | --- |
| `./node_modules/.bin/tsc --noEmit -p tsconfig.json` | exit 0, **0 erreur** |
| `… -p scripts/tsconfig.json` | exit 0, **0 erreur** |
| `… -p mini-services/hermes-chat/tsconfig.json` | exit 0, **0 erreur** |
| (repassé une fois de plus après une retouche de commentaire, en fin de lot) | `tsconfig.json` : **2 erreurs, hors périmètre** — `reel/application/entree-conversations.ts` (48, 49) : `projets` absent de son type (fichier du lot 3, écrit pendant le lot ; mes fichiers : 0). |
| `./node_modules/.bin/eslint <16 fichiers du lot>` | **0 erreur, 0 avertissement** |
| `bun scripts/test-source-guards.ts` | **1 échec, hors périmètre** : « M-8 : aucune émission à ack sans chien de garde — `src/components/settings/reel/application/stockage-reel.ts → storage:list` » (fichier du lot 3, écrit pendant le lot). Avant ses écritures : 0 échec. |
| `cliquet-crapper.py` sur les 8 fichiers existants modifiés | exit 0 : **grossies aucune** ; amoindries 4 (`SettingsPanel` 11 → 9, `useNavigationPage` 6 → 4, `ParametresDialogue` 5 → 2, `PiedVolet` 4 → 3) ; disparues 4 (`PageEntiere`, `enPageEntiere`, `escapeDuDialogue`, `estSection`) ; nouvelles 3 (`CorpsEntree` 3, `remonterEnHaut` 2, `usePublicationNavigation` 2). 14 lignes de fonction lues avant, 13 après (une de moins : `PageEntiere` n'a pas de remplaçante). |
| `bun run scripts/test-settings-registry.ts` | Registre : 0 échec |
| `bun run scripts/test-hermes-reglages.ts` | 46 réussites, 0 échec |
| `bun run scripts/test-hermes-reglages-cles.ts` | 60 réussites, 0 échec |
| `bun run scripts/test-outils-extensions.ts` | 32 passé(s), 0 échec |
| `grep -rn "SettingsPanel\|RailSections\|LoupeReglages" src scripts` | `RailSections`, `LoupeReglages` : **0**. `SettingsPanel` : sa définition, son import et son usage dans `src/app/page.tsx` (le point d'entrée, conservé), deux commentaires de `agent-motor-card.tsx`. Rien dans `scripts`. |
| Aperçu servi, rendu serveur (`react-dom/server`, `scratch/appariement/lot1b/ssr-aperçu.ts`) | **37 209 caractères avant et après, `cmp` identique** (fichier de référence pris avant la première édition, à HEAD `b64633a`). |
| Rendu serveur de la source de transition (`ssr-transition.tsx`, `--tsconfig-override`) | **OK : 45 093 caractères** — 1 `h1` (Hermes), `navigation « Settings sections »` ×1, `aria-current` ×1 (Hermes), loupe « Search settings », les **11 entrées du menu dans l'ordre** ; la sonde `sonde-cibles.ts` rend **97 cibles**, 10 entrées de données minimales, 2 grilles, 8 composants, `surEnregistrement` absent, `etat.lire` → `undefined`. |
| Cycles d'imports à l'exécution depuis `settings-panel.tsx` | 125 modules atteints, **aucun cycle** ; `cycles.py` (couches de la bibliothèque) : 0 violation (les cycles qu'il liste entre `donnees-*.ts` sont ceux des lots voisins). |
| Fins de ligne | les 16 fichiers du lot sont en CRLF pur (convention du dépôt, `core.autocrlf=true`). |

**Non vérifié** (navigateur interdit) : le rendu réel, les gestes (Échap, focus, défilement, 640 px),
les scripts `qa-*.ts` (`qa-a11y-dom.ts`, `qa-v23-dom.ts`, `qa-v23-visual.ts`) et l'outil de mesure.

## 5. Comportements conservés, et comment

- **Échap** (02 §1) : Radix attrape la touche au document (capture) avant React ; `onEscapeKeyDown`
  de `SettingsPanel` lit `navigationRef.current` : recherche ouverte → `nav.recherche.fermer()`
  (la loupe se vide, le clavier revient au champ, `preventDefault`) ; écran ouvert de la
  bibliothèque → `nav.retour()` ; écran ouvert d'une ancienne page → `navPage.retour()` ; sinon
  Radix ferme. Les écouteurs de la bibliothèque (fenêtre) voient `defaultPrevented` et n'en font
  rien. La liste des réglages modifiés n'est pas traitée : pendant la transition il n'y a aucun
  écart, elle ne peut pas s'ouvrir.
- **Focus** : à l'ouverture, `onOpenAutoFocus` empêche Radix de focaliser le premier champ (dans
  l'aperçu rien n'est focalisé) et pose le focus sur le conteneur (`tabIndex -1` de Radix,
  `outline-none`) : le piège de focus de Radix tient, aucun cadre visible. Fermeture : Radix rend
  le focus au bouton ⚙. Un écran ouvert prend le focus sur « ‹ » (la bibliothèque pour ses écrans ;
  `useFocusRetour` pour ceux des anciennes pages) et le rend à sa porte (`porte-<id>`) au retour.
- **`goto(id, bloc)`** : `allerVers(outils, id, bloc)` passe par le voyage de la loupe
  (`outils.vers(libellé, { entree, ancre })`) : l'entrée s'ouvre ; un bloc ancien (« capacites »,
  « vie-privee ») devient le pli de l'aperçu (`PLI_DU_BLOC`), l'ancre `pli-hermes:<pli>` est connue
  de `CIBLES_ANCIENNES`, et `HermesAncien` donne `blocInitial = BLOC_DU_PLI[pli]` à `HermesSection`,
  dont `useBlocDemande` ouvre le bloc — même quand Hermes est déjà ouvert.
- **Croix** : `DialogPrimitive.Close`, `sr-only` « Close », `absolute top-4 right-4`, toujours
  rendue (les anciennes pages n'ont plus le monopole du « ‹ Back » sur leur grille).
- **Points d'alerte** : `alerteDe("outils")` = une extension installée a une mise à jour
  (`api.extensions.some(updateAvailable)`) ; `alerteDe("systeme")` = `updateAvailable` ;
  `alerteHermes` = faux. La bibliothèque les dessine (point, `aria-current`, « action required »).
- **Moteur éteint** : `engineGateway = connected && mode === "gateway"` ; `moteurEteint` et
  `moteurArrete` valent son contraire (lecture seule, props de `page.tsx`). Le pied dit
  « Hermes is off » quand on est connecté sans gateway, « N pending » pour les modifications en
  attente — comme avant.
- **Ouverture** : le contenu du dialogue se démonte à la fermeture, donc chaque ouverture repart
  de Hermes, loupe vide, aucun écran ; l'écran d'une ancienne page se referme en quittant la page
  (démontage) ; le rafraîchissement des fournisseurs à la transition fermé→ouvert (M-1) est
  conservé mot pour mot.
- **Skills** : lus chez le moteur quand la page est ouverte (`useSkills(true, dire)` dans le
  composant de la grille, monté seulement sur Skills).
- **Note d'un geste** : `navPage.dire` → `outils.confirmer(message)` → la note du bas du volet de la
  bibliothèque (elle s'efface seule).
- **Sélecteurs attendus par les qa** : `[role="dialog"][data-state="open"]`, `navigation` nommée
  « Settings sections », `id="porte-<écran>"`, « Other screens for Skills » (ancien) — conservés.

## 6. Ce que le vérificateur regarde en premier

1. `/parametres-apercu` : inchangé (mesure 172/172 attendue ; rendu serveur identique).
2. Ouvrir les Paramètres depuis le chat : fond opaque, carte 860 centrée à coin droit arrondi, deux
   tons, rail avec Hermes en tête et onze entrées, loupe nue sans cadre ni focus, **Hermes ouvert**
   (l'ancienne section, son `h1` à elle).
3. Deux lettres dans la loupe : la liste remplace la page ; ↓ ↑ Échap ; un bloc d'Hermes choisi
   s'ouvre ; une clé du moteur mène à son pli ou à Tools & extensions.
4. Échap trois fois : la loupe, puis rien (Hermes n'a pas d'écran), puis fermeture ; sur Skills,
   une fiche ouverte : la fiche se referme d'abord, le focus revient à sa porte.
5. Tools & extensions et System : point d'alerte quand il y a lieu ; croix en haut à droite.
6. Sous 640 px : liste déroulante native, loupe en haut, carte centrée ; Skills et Providers sans
   marge ni coin.
7. Data & Privacy → lien vie privée → Hermes › Privacy ouvert ; Tools & extensions → un lien
   « Capabilities » → Hermes › Capabilities ouvert.

## 7. Ce qui n'est pas fait, et pourquoi

- **Pas de vérification dans un navigateur** (interdit au lot) : les gestes, le focus, le point de
  rupture et les qa ne sont pas exercés ; le rendu serveur seul prête le squelette.
- **Pas d'écrans de la bibliothèque pour Skills et Providers** (`ecranDe`) : leurs fiches restent
  les anciennes, par leur navigation à eux ; le lot 4 les remplace par les explorateurs de l'aperçu.
- **La ligne de liens des pages** reste celle de l'ancien en-tête (sous le titre) : elle vient de
  `skills-page.tsx` / `providers-page.tsx`, hors périmètre.
- **`etat` plat réel** : vide (`SANS_ETAT`) — rien ne s'écrit par la bibliothèque pendant la
  transition ; le lot 3 apporte le sien.
- **`serverVersion`** et **`webSearchAvailable`** : plus lus (absents de l'aperçu), gardés dans les
  props pour les appelants.
- **La liste des réglages modifiés** n'entre pas dans la chaîne Échap : aucun écart pendant la
  transition.
- **Garde M-8 en échec** sur `reel/application/stockage-reel.ts` (lot 3) : signalée, pas corrigée.

## 8. Ce dont les lots 2 à 4 ont besoin

- **Une partielle** : `SourcePartielle = Partial<Omit<SourceParametres, "menu">>`, à importer de
  `@/components/settings/reel/composer`. Un hook par lot (`useSourceHermes`, `useSourceApplication`,
  `useSourceAjouts`, `useSourceSysteme`) rend la sienne ; **ses hooks se montent dans
  `<PanneauParametresReels>`** (`reel/source-reelle.tsx`), en tête du composant, jamais dans
  `entreeHermes` / `ecranDe` (appelées pendant le rendu de `<Parametres>`). On l'ajoute au tableau
  `partiels` ; `composer` : tableaux concaténés (`entrees`, `cherchables`), registres fusionnés
  (`grilles`, `composants` : une entrée appartient à une seule partielle), `etat` (qui connaît la
  clé la lit ; l'écriture passe à toutes), fonctions dispatchées au premier résultat non vide
  (`titreDeEntree`, `titreDePli`, `titreDeEcran`, `ecranDe` — « pas à moi » se dit par `undefined`
  ou `""`), `entreeHermes` : la première partielle qui la définit, OU (`alerteDe`, `moteurEteint`,
  `moteurArrete`, `alerteHermes`), chaînées (`ecarts`, `remettreOrigine`, `surEnregistrement`).
  **Quand un lot remplace une entrée de la transition, il retire cette entrée de
  `partielleDeTransition`** (`entrees`, `composants`, `grilles`, `cherchables`) : deux partiels ne
  définissent pas la même entrée.
- **Les ids attendus** : `entrees.ts` — `hermes`, `skills`, `providers`, `outils`, `conversations`,
  `profils` (Presets), `modes`, `appearance`, `interface` (General), `stockage` (Data & Privacy),
  `systeme`. Le menu vient de `MENU_REEL` (`reel/menu-reel.ts`) ; Hermes est `menu.hermes.id`.
  Les anciens blocs d'Hermes (`model`, `instructions`, `memoire`, `capacites`, `permissions`,
  `vie-privee`, `limites`, `automation`, `profils`, `moteur`) et les plis de l'aperçu
  (`capabilities`, `privacy`, `engine`, …) se correspondent dans `cibles-anciennes.ts`
  (`PLI_DU_BLOC`, `BLOC_DU_PLI`).
- **Ouvrir un écran** : `outils.ouvrir(id)` / `outils.porteVers(id).porte()` (`OutilsEntree`) ;
  `ecranDe(id, outils)` rend `{ titre, corps, pied? }`, `titreDeEcran(id)` dit le « ‹ Retour ».
  Un renvoi : `outils.vers(ligne, { entree, ancre?, ecran? })()` — l'ancre doit exister dans
  `cherchables` pour que le pli soit ouvert.
- **Une entrée par composant** (`source.composants[id]`, pour Presets) : composant **stable** (une
  identité neuve à chaque rendu le remonterait), props `{ outils, pli, surPli, ancre? }` — `ancre`
  est l'ancre demandée par la loupe : poser un élément qui la porte, la bibliothèque le met en vue
  350 ms plus tard. La bibliothèque rend le titre (`EntreeTitre`) ; le composant ne le rend pas.
- **Une grille pleine largeur** (`source.grilles[id]`, Skills, Providers) : `ComponentType<OutilsGrille>`
  (`etat`, `porteVers`, `confirmer`, `moteurEteint` — `explorateur-skills.tsx`).
- **Cherchables** : des `Cible` (`recherche-reglages.tsx`) — `chemin[0]` = le libellé de l'entrée
  (le regroupement des résultats), `chemin.slice(1)` = l'endroit montré ; seul le `nom` et les
  `alias` sont cherchés, jamais le chemin.
- **Échap** : la chaîne vit dans `settings-panel.tsx` (`navigationRef` → loupe, écran de la
  bibliothèque, écran des anciennes pages). Un état superposé propre à un lot doit s'y publier
  (ou remonter par `navigationRef`) pour garder son cran.
- **Défilement** : le conteneur du dialogue porte `data-defilement-parametres` ; la bibliothèque y
  remonte au changement d'entrée (`remonterEnHaut`). Un composant qui défile lui-même vise ce
  conteneur, pas la fenêtre.
- **Les données de la transition** (`DonneesTransition`, `reel/transition/contexte.tsx`) : les
  anciennes sections les lisent là ; les nouveaux composants prennent les leurs de leur hook,
  monté dans `PanneauParametresReels`. Le fournisseur part avec le dossier `transition/`.
