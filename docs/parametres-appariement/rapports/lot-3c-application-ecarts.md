# Lot 3c — les écarts de forme et de texte de l'application (Conversations, Modes, Appearance, General, Data & Privacy)

Mesure de référence : `F:/hermes/data/cache/appariement/comparer/c7-2b-2/` (27/12 19 h, 1440×900 et
390×844). Aucun navigateur, aucun build : l'analyse vient des verdicts et des deux squelettes
(`vues/<vue>-<taille>.json`) et des sources. **Rien n'a été remesuré** : les chiffres « après »
de ce rapport sont des attentes justifiées par le code, pas des mesures.

## 1. Effet à l'écran attendu

- **Conversations** — trois plis seulement : *Working folder*, *New conversations*, *Models &
  prompts* (les six plis sans porte — Composer, Voice, During a turn, History, Documents, Usage
  statistics — ne se dessinent plus, ni dans l'aperçu ni dans le panneau). Le pli *Working folder*
  montre un menu de dossiers (« No folder ») et la note « Until a folder is chosen, the first
  conversation is blocked. » ; la ligne « Folder rules (AGENTS.md) », son bouton *Create* et leurs
  deux rangées ne se dessinent plus nulle part. Le pli *Models & prompts* a trois lignes :
  *Favorite models* (porte), *Prompt library* (renvoi vers Hermes › Instructions), *Presets*
  (porte).
- **Presets** — l'écran de Conversations est désormais l'écran à portes de la bibliothèque :
  une note, une rangée par preset (nom + résumé `profil · effort · approbation · web`), le pied
  *Create a preset*. Chaque preset ouvre une fiche (résumé, *Apply*, *Duplicate*, *Delete*) —
  la fiche, la suppression et la création ont maintenant leur dessin dans la bibliothèque
  (`conversations:presets:fiche:<id>`, `conversations:presets:nouveau`).
- **Modes** — les sept plis gardent leur dessin ; chaque consigne (Mode instructions, Shared
  instructions, Voice instructions, Step instructions) montre comme le vrai volet le compte
  `N / 4,000` et le bouton *Reset* (grisé tant que la valeur est celle d'origine).
- **Data & Privacy** — le pli *Your data* n'a plus que deux lignes : *Generated documents* (porte)
  et *Privacy settings* (renvoi vers Hermes › Privacy). Les lignes *Export or delete* et *Public
  links* et l'écran *Export or delete* ne se dessinent plus. L'écran *Generated documents* montre,
  dans l'ordre : *Inventory*, *Recoverable by cleaning up* (masquée quand rien n'est récupérable),
  puis la barre réelle *Search files*, *Sort versions* (Size / Date / Name), *File type*
  (All / HTML), puis la liste par projet **triée par taille décroissante** (le défaut de la page
  réelle), donc `invaders-neon.html` (20.2 KB), `2048-neon.html` (17.1 KB), `compteur-clics.html`
  (1.4 KB) — et non plus l'ordre d'insertion de l'aperçu.
- **Appearance** et **General** n'ont pas bougé (0/0/0 au relevé).

## 2. Écart par écart

Chiffres « avant » = relevé du 27/12 19 h (FORME/TEXTE/VALEUR, `s<aperçu_seul>-<application_seul>`).

| Vue | Avant (1440) | Classement | Cause | Correction |
| --- | --- | --- | --- | --- |
| `conversations` | 3/0/2 s14-0 | (b) + (a) | 6 plis de l'aperçu sans porte réelle (Composer, Voice, During a turn, History, Documents, Usage statistics) + leur barre « 2 settings changed » ; l'aperçu annonçait le pli *Working folder* à « None » là où le vrai affiche « No folder » | Aperçu : plis retirés et trois plis seulement (`donnees-application.ts:16-169`) ; `valeur: "No folder"` (`donnees-application.ts:33`) |
| `conversations-pli-dossier-de-travail` | 7/0/2 s21-2 | (b) | L'aperçu dessinait un champ texte « Folder location », la ligne « Folder rules (AGENTS.md) → Missing » et le bouton *Create* : aucune clé de registre, aucune route (06 §1.1) ; le vrai a un menu de dossiers et la note | Aperçu : le pli devient un menu de dossiers + note (`donnees-application.ts:28-49`), sans la ligne des règles ni le bouton |
| `conversations-pli-nouvelles-conversations` | 4/0/2 s23-0 | (b) | Trois lignes sans donnée réelle dans le pli (Steps above the response, Model for each step, Project for the first conversation) | Aperçu : une seule ligne, le menu du mode (`donnees-application.ts:54-63`) |
| `conversations-pli-modeles-et-prompts` | 8/0/4 s15-0 | (a) | La ligne *Prompt library* était une porte vers un écran sans porte réelle ; le vrai ne la dessinait pas (06 §7.2 : elle doit renvoyer vers Hermes › Instructions) | Aperçu : la porte devient un renvoi (`donnees-application.ts:67`) ; réel : le même renvoi ajouté (`entree-conversations.ts:213`), `ecransNonDessines` vidé (`entree-conversations.ts:223`) ; aperçu : l'écran `conversations:prompts` retiré |
| `conversations-ecran-modeles-favoris` | 26/4/4 s1-403 | (b) + (c) | La note « Up to three » de l'aperçu n'a aucune porte dans le code (06 §7.3 : non vérifiée ; `toggleFavorite` ne pose aucun plafond) → retirée de l'aperçu. Le reste n'est pas un écart de dessin : la bibliothèque montre **six modèles d'exemple** (`MODELES` + deux noms), le vrai montre les **139 modèles du catalogue** du service (06 §7.3 impose « options = modèles réels du service, pas MODELES ») — même dessin (groupe « Pinned at the top of the picker », un interrupteur par modèle), longueur de liste = données | Aperçu : seule la note est retirée (`donnees-application.ts:75-91`). Réel inchangé : pas de plafond inventé (la liste réelle reste entière) |
| `conversations-ecran-presets` | 10/1/2 s6-1 | (a) + (b) | Le dessin de l'aperçu ne correspondait pas au vrai écran : l'aperçu montrait trois boutons *Apply* et un pied *Duplicate… / Create a preset* ; le vrai a des portes vers une fiche (Apply / Duplicate / Delete) et un écran de création. La bibliothèque n'avait ni fiche ni écran de création | Aperçu : écran *Presets* réécrit en portes + note + pied *Create a preset* (`donnees-application.ts:92-106`), trois fiches d'exemple (`:107-148`) et l'écran *Create a preset* (`:149-165`) ; réel inchangé (il suit désormais le dessin) |
| `modes`, `modes-pli-chat` | 0/0/0, 14/0/0 s0-8 | (a) | Le modèle texte de l'aperçu n'utilisait ni `max` ni `reset` : le vrai dessinait en plus, par consigne, le compte `0 / 4,000` (trois nœuds de texte) et le bouton *Reset* — 4 éléments par consigne (06 §12 : « RÉEL À ADAPTER — le kind texte de l'aperçu n'a ni maxLength, ni compteur, ni bouton Reset ») | Aperçu : `max: PLAFOND_CONSIGNE` (4 000, `MAX_MODE_PROMPT_CHARS`) et `reset: true` sur les neuf consignes (`donnees-application.ts:180, 228, 241, 254, 268, 301-302, 326, 353-356`) |
| `modes-pli-plan`, `-code`, `-debat`, `-conseil`, `-auto` | 12/0/1, 10/0/1, 9/0/1, 6/0/1, 14/0/4 (s0-8 à s0-20) | (a) + (c) | Même cause (compteur + Reset). Reste, après correction, l'écart de **valeur** des consignes (l'exemple anglais de l'aperçu n'est pas le défaut français de `lib/modes`) : le nombre du compte `N` diffère, donc son nœud de texte et sa boîte | Aperçu : `max`/`reset` seulement ; **les exemples de consignes n'ont pas été recopiés** du défaut réel (ce serait écrire une donnée en dur pour faire coïncider) |
| `modes-pli-comparer` | 8/0/2 s0-8 | (a) | Défaut réel : les options d'une voix retirent le modèle de l'autre — y compris « Main model ». Deux voix au défaut pointent le même modèle : le menu n'avait plus d'option pour sa propre valeur et n'affichait **rien** (le squelette remontait le libellé accessible, « Voice A » / « Voice B ») | Réel : « Main model » reste toujours offert (`contexte.ts:35-42`) |
| `data-privacy` | 3/0/0 s6-0 | (b) | L'aperçu dessinait *Export or delete* (porte + écran `donnees:exporter-ou-supprimer`) et *Public links* : pas de porte dans les Paramètres (l'export et la suppression vivent dans le menu d'une conversation ; aucun registre de liens publics) | Aperçu : ligne *Export or delete*, ligne *Public links*, écran `donnees:exporter-ou-supprimer` et ses exemples retirés (`donnees-application.ts:478-563`) ; réel : `ecransNonDessines` vidé (`entree-donnees.ts:82`) |
| `data-privacy-ecran-documents` | 47/7/3 s0-7 | (a) | Trois causes : (1) le vrai ajoutait `Search files`, `Sort versions`, `File type` que l'aperçu ne dessinait pas (leurs clés de vue le disent : « lot 6 pour l'aperçu ») ; (2) le vrai n'avait pas les compteurs *Inventory* / *Recoverable by cleaning up* de l'aperçu ; (3) la liste de l'aperçu restait dans l'ordre d'insertion alors que la page réelle trie par taille décroissante | Aperçu : les trois lignes de barre en lignes de l'écran, avec leurs clés de vue (`donnees-application.ts:519-543`, clés `documents-generes.ts:22-29`) ; `ListeDocuments` lit tri, type et recherche, trie par taille (défaut), filtre et dit « No files match these filters. » (`liste-documents.tsx:229-260, 288-295`) ; réel : *Inventory* + *Recoverable by cleaning up* ajoutées (`entree-donnees.ts:36-46`) et le poids récupérable calculé comme la page réelle (`index.ts:76-95`, `isStorageCleanable`) |
| `data-privacy-ecran-export-delete` | écran absent | (b) | Écran de l'aperçu sans porte réelle | Retiré avec la ligne (*voir ci-dessus*) |
| `conversations-pli-barre-envoi`, `-voix`, `-pendant-un-tour`, `-historique`, `-documents`, `-statistiques`, `conversations-ecran-chiffres-usage` | « pli introuvable » côté application | (b) | Plis et écran de l'aperçu sans porte réelle | Retirés de l'aperçu (`donnees-application.ts`) |
| `conversations-ecran-prompts` | porte absente côté application | (b) | Écran sans porte réelle | Écran retiré ; la ligne devient un renvoi (*voir ci-dessus*) |
| `presets` (vue de l'entrée), `conversations-ecran-reglages-modifies` | entrée non ouverte / outil de maquette | — | L'entrée *Presets* n'existe plus au menu (l'écran vit dans Conversations) ; l'outil « réglages modifiés » est un outil de la maquette | Rien à faire |
| VALEUR (toutes vues) | 2 à 4 par vue | (c) | Données réelles : dossiers du service, favoris (0), presets (aucun), textes des consignes, inventaire du stockage | Laissées telles quelles |

## 3. Lignes, plis et écrans retirés de l'aperçu

Règle appliquée : **l'aperçu perd ce qui n'a pas de porte** (aucune clé du registre, aucune route —
06 §5 et rapport lot 3). Tous dans `src/app/parametres-apercu/donnees-application.ts`.

| Retiré | Type | Pourquoi |
| --- | --- | --- |
| `conversations:barre-envoi` (Composer) | pli | Aucune clé du registre (`hermes.*`), aucun geste réel |
| `conversations:voix` (Voice) | pli | Idem (pas de réglage de voix persisté côté panneau) |
| `conversations:pendant-un-tour` (During a turn) | pli | Idem |
| `conversations:historique` (History) | pli | Pas de tri ni d'archivage réel des conversations (06 §7.2) |
| `conversations:documents` (Documents) | pli | Pas de réglage réel du panneau documents |
| `conversations:statistiques` (Usage statistics) | pli | Aucun chiffre d'usage servi |
| `conversations:chiffres-usage` (Usage figures) | écran | Écran de ce pli |
| `conversations:prompts` (Prompt library) | écran + porte | La bibliothèque réelle vit dans Hermes › Instructions : la ligne est devenue un renvoi (`pli-hermes:instructions`) |
| Ligne « Folder rules (AGENTS.md) », bouton *Create the rules file*, ligne « Folder location » en champ texte | lignes du pli Working folder | Remplacées par le menu des dossiers réel + la note ; aucune clé pour un AGENTS.md par projet |
| Steps above the response, Model for each step, Project for the first conversation | lignes du pli New conversations | Sans clé |
| Note « Up to three » (écran Favorite models) | note | Sans porte dans le code (06 §7.3) |
| `donnees:exporter-ou-supprimer` (Export or delete) | écran + porte + ligne | Pas de porte dans les Paramètres (menu de conversation) |
| Ligne « Public links » | ligne | Aucun registre de liens publics |

## 4. Aperçu modifié

**Aperçu modifié : oui.**

Fichiers de l'aperçu touchés :

- `src/app/parametres-apercu/donnees-application.ts` — Conversations réécrite (3 plis, renvoi
  Prompt library, écrans Favorite models sans note, Presets en portes + 3 fiches + création),
  Modes (plafond + Reset sur les neuf consignes), Data & Privacy (2 lignes, écran documents en
  barre de vue + compteurs, écran Export or delete retiré).
- `src/app/parametres-apercu/documents-generes.ts` — +`VUE_DOCUMENTS` (les trois clés de vue) et
  le type `TriDocuments`.
- `src/app/parametres-apercu/liste-documents.tsx` — `ListeDocuments` lit tri, type et recherche
  dans l'état, trie par taille par défaut, filtre et dit « No files match these filters. » quand
  rien ne reste.

Fichiers réels touchés (`src/components/settings/reel/application/`) :

- `entree-conversations.ts` — renvoi *Prompt library* ; `ecransNonDessines` vidé.
- `entree-donnees.ts` — type `ResumeInventaire` (+`cleanable`), compteurs *Inventory* et
  *Recoverable by cleaning up*, renvoi *Privacy settings*, `ecransNonDessines` vidé.
- `index.ts` — `resumeInventaire` calcule le poids récupérable (`isStorageCleanable`, même règle
  que la page réelle).
- `contexte.ts` — `optionsVoixCompare` garde toujours « Main model ».
- `cles-reelles.ts` — `ID.historique` retiré (pli supprimé).

## 5. Restants / à bâtir

1. **Favorite models — longueur de liste (non résolu, données).** Le vrai rend les 139 modèles du
   catalogue (403 éléments au-delà des 22 appariés), l'aperçu en montre six par exemple. Le dessin
   est le même et 06 §7.3 impose les modèles réels ; limiter le vrai à six modèles interdirait
   d'épingler les autres. Pour faire coïncider la mesure, il faudrait un dessin de liste longue
   (recherche + « N shown · M total », comme les explorateurs Skills/Providers) — à décider, ce
   serait un ajout à la bibliothèque **et** au modèle `EcranDonnee`.
2. **Presets — état vide (données d'état).** La mesure a été prise avec zéro preset : le vrai
   montre la ligne « Presets → None » et la note « No presets — set up the chat the way you like,
   then "Create a preset" to keep it at hand. », que la bibliothèque ne dessine pas (son exemple a
   trois presets et la note d'intro). Dès qu'un preset existe, la rangée (porte + résumé) et la
   fiche suivent le dessin de l'aperçu. Reste à décider un dessin de l'état vide pour Presets.
3. **Barre « N settings changed · Restore » (modes, vue de l'entrée).** Le relevé montre « 1
   setting changed » côté application : c'est l'état réel à l'instant de la mesure (un réglage
   Modes différent de son origine), pas un défaut d'adaptateur. L'aperçu de démonstration n'a, lui,
   aucun réglage modifié. Même mécanisme pour la barre à deux réglages du pli History, disparue
   avec le pli.
4. **Comptes des consignes (Modes).** Après `max`/`reset`, le nombre affiché (`0` vs `211`, etc.)
   suit la longueur du texte : c'est une différence de valeur. Pour l'effacer il faudrait écrire
   les défauts français de `lib/modes` dans l'aperçu — refusé (valeur en dur).
5. **Lien « maison » mort dans l'aperçu.** `src/app/parametres-apercu/donnees-acces-outils.ts:47`
   (ligne « Voice — read-aloud » de Tools & extensions) pointe encore sur l'ancre
   `pli-conversations:conversations:voix` : ce pli n'existe plus. Fichier hors du périmètre de ce
   lot (entrée Tools & extensions) — à réordonner au prochain lot sur cet aperçu.
6. **À bâtir (service) :** rien de nouveau. Les écrans retirés faute de route (usage figures,
   export/suppression dans les Paramètres, liens publics, règles AGENTS.md par projet) restent
   sans service ; s'ils reviennent, il faudra leur route **et** leur dessin.

## 6. Contrôles et chiffres

Contrôles passés après la dernière modification :

- `./node_modules/.bin/tsc --noEmit -p tsconfig.json` → **0 erreur** (au dernier passage ; une
  erreur passagère dans `reel/ajouts/index.tsx` venait d'un lot voisin, corrigée entre-temps).
- `./node_modules/.bin/tsc --noEmit -p scripts/tsconfig.json` → **0 erreur**.
- `./node_modules/.bin/tsc --noEmit -p mini-services/hermes-chat/tsconfig.json` → **0 erreur**.
- `./node_modules/.bin/eslint src/app/parametres-apercu src/components/settings` →
  **2 erreurs, 6 avertissements**, aucune dans un fichier de ce lot :
  - erreurs : `src/components/settings/reel/ajouts/index.tsx:193` et `:194` (réécriture en cours
    d'un autre lot, hors périmètre — `reel/ajouts/**` est interdit ici) ;
  - avertissements : les six connus (`agent-motor-card.tsx:1329`, `hermes-instructions.tsx:112`,
    `hermes-memoire.tsx:47`, `hermes-modele.tsx:195`, `system-prompt-panel.tsx:8`,
    `system-section.tsx:437`).
  - Pendant le lot, ces sorties ont bougé (erreurs passagères dans `reel/ajouts/**`,
    `reel/hermes/index.ts`, `ecrans-hermes.tsx`, `explorateur-skills.tsx`, `page.tsx`) : ce sont
    les lots voisins qui écrivaient en même temps dans l'arbre ; à aucun moment un fichier de ce
    lot n'a porté d'erreur.
- `./node_modules/.bin/eslint` sur mes six fichiers (aperçu + `reel/application`) → 0 problème.
- `bun scripts/test-source-guards.ts` → **« Gardes de source : 0 échec »**.
- Vérification statique de l'aperçu (script jetable hors dépôt, import des entrées) : les trois
  plis de Conversations, les six écrans (favoris, presets, 3 fiches, création) et le pli Data &
  Privacy ne laissent **aucune porte, aucun pied ni renvoi sans cible**.

Chiffres attendus après correction (calculés du code, **non remesurés**) :

| Vue | Avant (1440) | Attendu |
| --- | --- | --- |
| conversations | 3/0/2 s14-0 | 0/0/1 (le compte du pli Models & prompts) |
| conversations-pli-dossier-de-travail | 7/0/2 s21-2 | 0/0/1 |
| conversations-pli-nouvelles-conversations | 4/0/2 s23-0 | 0/0/1 |
| conversations-pli-modeles-et-prompts | 8/0/4 s15-0 | 0/0/3 (favoris, presets, compte du pli) |
| conversations-ecran-modeles-favoris | 26/4/4 s1-403 | 26/4/4 s0-403 (longueur de la liste réelle) |
| conversations-ecran-presets | 10/1/2 s6-1 | note d'état vide + rangée unique côté réel : texte ~1, quelques formes de rangée |
| modes / pli chat | 0/0/0 / 14/0/0 s0-8 | 0/0/0 / 0/0/0 (s0-5 : barre « 1 setting changed ») |
| modes-pli-plan, -code, -debat, -conseil | 12/0/1, 10/0/1, 9/0/1, 6/0/1 | 1/1 (chiffres du compte, valeur), s0-5 |
| modes-pli-comparer | 8/0/2 | 1/1 (valeur « Main model »), s0-5 |
| modes-pli-auto | 14/0/4 s0-20 | 4/4 (quatre comptes), s0-5 |
| appearance, general | 0/0/0 s0-1 | inchangés |
| data-privacy | 3/0/0 s6-0 | 0/0/0 |
| data-privacy-ecran-documents | 47/7/3 s0-7 | 0/0/0 (compteurs, barre et ordre identiques) |

## 7. Non fait

- Pas de remesure (navigateur et build interdits) : les chiffres « attendu » ci-dessus restent à
  confirmer par la prochaine campagne d'appariement.
- Pas de dessin de liste longue pour *Favorite models* (point 5.1) ni de dessin de l'état vide
  pour *Presets* (5.2) : décisions de bibliothèque, à trancher avant de les écrire.
- Pas corrigé `donnees-acces-outils.ts:47` (hors périmètre, point 5.5).
- Pas touché aux fichiers interdits (`reel/hermes/**`, `reel/ajouts/**`, `reel/systeme/**`,
  `source-reelle.tsx`, le menu, la coquille, `globals.css`, `00-PLAN.md`).
- Fins de ligne : les six fichiers touchés étaient en LF avant ce lot et le restent (git les
  convertit en CRLF à la prochaine prise, `core.autocrlf = true`) ; le présent rapport est en
  CRLF.
