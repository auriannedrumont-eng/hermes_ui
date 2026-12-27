# Lot 2c — Hermes : les écarts de forme et de texte, réduits

> Panneau réel (`useSourceHermes`) contre l'aperçu, mesure `c7-2b-2` du 27/12 à 19 h
> (`F:/hermes/data/cache/appariement/comparer/c7-2b-2`). Aucun navigateur, aucun build :
> ce rapport décrit ce qui est corrigé dans le code et ce que la mesure suivante doit montrer.
> La mesure n'a **pas** été rejouée ici ; l'aperçu ayant changé, la référence
> (`F:/hermes/data/cache/appariement/reference/`) doit être refaite avant la prochaine mesure.

## 1. L'effet à l'écran attendu

- L'entrée **Hermes** a dix plis dans l'aperçu comme dans le panneau réel, au même ordre.
  Le décalage de 45 px qui poussait « Profiles » et « Engine » vers le bas a disparu (il venait
  du pli « Quick commands », qui n'existe que dans l'aperçu).
- Pli **Model** : plus de ligne « Advanced parameters » ni de pli « Quick commands » ; la ligne
  « Subagents » dit « Up to N in parallel » des deux côtés, « Auxiliary models » dit « N tasks ».
- Pli **Instructions** : plus de lignes « Personality & style » ni « Project instructions » ;
  la note du mode gateway sous « Custom instructions » est dessinée des deux côtés (l'aperçu
  l'avait en plus que le réel, d'où l'écart de 62 px).
- Pli **Permissions** : « Command approval » est une ligne lue (nom, valeur, phrase dessous) des
  deux côtés ; plus d'interrupteur Ask/Auto, plus de ligne « Approval requests in the
  conversation », plus de ligne « Saved logins ». Le seul écart de texte du lot disparaît.
- Pli **Automation** : plus de ligne « Goals & reminders » (44 px).
- Pli **Profiles** : plus de ligne « Import & export », plus de bouton « Use » ni de note de
  bascule sur l'écran Agent profiles.
- Pli **Engine** : « Engine connection » porte l'adresse réelle (sans schéma), « Engine steps »
  son compte réel ; l'écran **Engine connection** s'ouvre (il était absent des écrans réels).
- Écran **Engine update** : dessiné par le `PanneauMoteur` de l'aperçu avec les données de la
  release (version publiée, date, résumé, suite des lignes, lien), plus par `AgentMotorCard`.
- Écran **Engine steps** : les lignes du journal sont dites dans les mots de l'aperçu
  (« Update », « Check », « New version noted », « Rollback ») et la version en `v0.23.3`.
- Écran **Tool access** : plus de groupe « Toolset » (titre `TOOLSET` + « Toolset in use
  hermes-cli », 91 px), plus de groupe « Other » ajouté par le réel, plus de prérequis
  double (« Missing key Missing key ») ; la ligne « Image generation » redevient un renvoi
  vers Providers comme dans l'aperçu.
- Écran **Subagents** : plus d'interrupteur « Auto-approval ».

## 2. Écart par écart

Chiffres de départ (1440x900, FORME/TEXTE/VALEUR, seul côté aperçu-application).

### 2.1 Vue `hermes` — 3/0/5 (2-1)

| Écart | Cause | Correction |
| --- | --- | --- |
| 3 boîtes décalées de −45 px (« Profiles », « Engine », rail) | Pli « Quick commands » dessiné par l'aperçu seul | Pli retiré (`entree-hermes.tsx`, ex-l. 478-484) ; `TITRE_DU_PLI` sans `commandes` et `PLIS_REELS` = les dix plis (`reel/hermes/index.ts:110-124`) ; cible de loupe et titre retirés (`recherche-hermes.ts`) |
| Valeurs (données) | Modèle, mémoire, capacités, permissions, Engine : données réelles | Laissées (règle : VALEUR = données) |

### 2.2 Vue `hermes-pli-model` — 26/0/8 (4-1)

| Écart | Cause | Correction |
| --- | --- | --- |
| 4 boîtes −44 px au-dessus de « Auxiliary models…Engine » | Ligne « Advanced parameters » et son écran `EcranExperts` dessinés par l'aperçu seul | Ligne retirée (`entree-hermes.tsx`, bloc Model) ; écran, `EXPERTS_PAR_DEFAUT`, `expertsModifiesDe`, `nbModifies`, champs `temperature/plafond/graine` retirés (`ecrans-hermes-modele.tsx`, `page.tsx:262`, `etat-reel.ts`) |
| 2 boîtes + rail −89 px (Profiles, Engine) | Pli « Quick commands » de l'entrée (45 px) en plus | Même retrait que 2.1 |
| Rail −103,5 px | 44 + 45 + 14,5 px (voir 2.10 pour les 14,5 px de la coquille) | Partiel : 44 et 45 corrigés ; 14,5 px restent (hors périmètre) |
| « Auxiliary models : 5 tasks » contre « 11 tasks · same as conversation » | Le réel résumait autrement (`resumeAuxiliaires`) | Le réel dit `${n} task(s)` comme l'aperçu (`reel/hermes/index.ts:474`) — le nombre reste une donnée (VALEUR) |
| « Subagents : Up to 10 in parallel » contre « 10 parallel · 1 level · No cap » | Le réel résumait autrement (`resumeSubagents`) | Le réel appelle `annonceSubagents(maxConcurrentChildren)` (`reel/hermes/index.ts:475`, `etat-hermes.ts:450`) ; `resumeSubagents` retiré |

### 2.3 Vue `hermes-pli-instructions` — 18/0/5 (6-2)

| Écart | Cause | Correction |
| --- | --- | --- |
| 2 boîtes −44 px (« Personality & style », « Project instructions ») | Lignes et écrans `EcranPersonnalite`, `EcranReglesDossier` sans porte (05 §4 #4 et #5) | Lignes et écrans retirés ; champs `personnalite`, `SOUL_PAR_DEFAUT`, `SOUL_MAX`, `annoncePersonnalite` retirés |
| Note « Has no effect on the connected Hermes agent… » côté application seule (+26 px, d'où −62) | L'aperçu ne la dessinait pas ; le réel la passait sous condition (`noteInstructions`) | La phrase devient la constante `NOTE_INSTRUCTIONS_GATEWAY` de l'aperçu (`entree-hermes.tsx:43`), dessinée par défaut (`entree-hermes.tsx:165`) ; le réel la passe quand le moteur est branché (`reel/hermes/index.ts:672`) |
| Rail −107 px | −62 + 45 (Quick commands) | Corrigé par les deux retraits |

### 2.4 Vue `hermes-pli-memoire` — 10/0/5 (2-1)

| Écart | Cause | Correction |
| --- | --- | --- |
| Rail −59,5 px, 2 boîtes −45 px (Profiles, Engine) | Pli « Quick commands » de l'entrée | Même retrait que 2.1 |
| 6 états d'interrupteurs : « Automatic learning » et « Automatic compression » cochés dans l'aperçu, décochés dans le réel ; « Compression threshold » actif dans l'aperçu, grisé dans le réel (fond, coche, désactivé) | **Données** : le moteur dit `autoLearn` faux, le réglage client `hermes.compaction.auto` n'est pas posé (donc compression éteinte, seuil grisé). L'aperçu montre son exemple allumé | Laissées : elles disent l'état réel. Ce sont des états de données comptés en FORME par la mesure |

### 2.5 Vue `hermes-pli-capabilities` — 5/0/7 (3-3)

| Écart | Cause | Correction |
| --- | --- | --- |
| Rail −59,5 px, 2 boîtes −45 px | Pli « Quick commands » | Même retrait |
| Ligne « Image generation » : contrôle « Image generation Missing key » dans l'aperçu, deux textes « Image generation » + « On » dans le réel | Le réel passait `sansRenvoi` et le composant retirait le renvoi vers Providers : la ligne cessait d'être un contrôle | `sansRenvoi` retiré du type et du réel ; la ligne est de nouveau un renvoi (`entree-hermes.tsx:254-259`). Le mot (« On » contre « Missing key ») est une donnée → VALEUR |
| Valeur « Terminal & files » | Le réel écrasait l'annonce de l'aperçu (`annonceTerminalReel(g)`) par un Oui/Non | L'écrasement retiré (`reel/hermes/index.ts:498`) : le lieu réel passe par `annonceTerminal(hermes.etat.terminal)` comme dans l'aperçu |

### 2.6 Vue `hermes-pli-permissions` — 20/1/5 (8-2)

| Écart | Cause | Correction |
| --- | --- | --- |
| **Le seul TEXTE** : « Approval requests in the conversation » (aperçu) contre « Smart » (application) | L'aperçu dessinait une ligne à interrupteur sans état (05 §4 #10) et « Command approval » en ToggleGroup Ask/Auto ; le réel lisait la même valeur (« Smart ») sur une ligne lue avec sa phrase dessous | Ligne retirée ; « Command approval » devient une ligne lue dans l'aperçu (`entree-hermes.tsx:287-298`), valeur par défaut « Smart », phrase par défaut = celle du réel ; `lectureSeule` retiré du type et du réel ; le ToggleGroup n'est plus importé. `approvals.mode` est `lectureSeule: true` (`cles-hermes.ts:112`) et le service ne l'écrit pas |
| Contrôles « Ask » et « Auto » côté aperçu seul ; phrase du mode côté application seule | Même cause | Même correction |
| Ligne « Saved logins » côté aperçu seul (05 §4 #7) + écran `EcranCoffre` | Aucune porte ; supprimée | Retirées (`entree-hermes.tsx`, `ecrans-hermes.tsx`) |
| 8 boîtes décalées (−46,5 et −91,5) et −2,5 px | Lignes retirées + pli « Quick commands » | Corrigé |
| Champ `approbation` d'`EtatModele` | Ne servait qu'au ToggleGroup | Retiré (`ecrans-hermes-modele.tsx:13`, `page.tsx:262`, `etat-reel.ts`, `reel/hermes/index.ts`) |

### 2.7 Vues `hermes-pli-privacy` (4/0/5) et `hermes-pli-limites` (5/0/5)

- Rail (−21 / −59,5 px) et boîtes « Profiles »/« Engine » −45 px : pli « Quick commands » de
  l'entrée seulement. Corrigé par 2.1. Aucun autre écart de forme.

### 2.8 Vue `hermes-pli-automation` — 7/0/6 (4-1)

| Écart | Cause | Correction |
| --- | --- | --- |
| 4 boîtes −44 px (cadre, « Time zone », « Profiles », « Engine ») + 2 × −89 px | Ligne « Goals & reminders » et ses écrans `EcranObjectifs`, `EcranRappels` sans route (05 §4 #1) ; pli « Quick commands » | Lignes et écrans retirés ; `cadenceDuRappel`, `EcranRappels`, `EcranObjectifs`, `LigneCommande`, `NouvelleCommande`, `CommandesRapides` retirés de `ecrans-hermes.tsx` ; types `Rappel`, `Objectif`, `CommandeRapide` et champs `commandes`, `objectif`, `rappels` retirés de `EtatHermes` ; `annonceObjectifs`, `annonceCommandes` retirés ; `annonceAutomation(taches)` ne prend plus que les tâches (`etat-hermes.ts:285`) |

### 2.9 Vue `hermes-pli-profiles` — 7/0/4 (4-1)

| Écart | Cause | Correction |
| --- | --- | --- |
| Ligne « Import & export » côté aperçu seul (boîte 44 px + cadre/rayon) + écran `EcranImportExport` | Aucune route (05 §4) | Ligne et écran retirés ; champ `sessionsImportees`, `annonceImport` retirés |
| « Engine Connected » (aperçu) contre « Engine Update available » (application) | Valeur : le réel dit l'état du moteur | Laissée (VALEUR) ; voir 2.10 pour la valeur par défaut |
| 4 boîtes décalées −45 px | Pli « Quick commands » | Corrigé |

### 2.10 Vue `hermes-pli-engine` — 14/0/8 (2-1)

| Écart | Cause | Correction |
| --- | --- | --- |
| « Engine connection » (application sans valeur) | Le réel n'avait pas d'adresse (`adresse: ""`) | `SourcesEtatReel.adresse` ajouté (`etat-reel.ts:69`, `:210`) ; `adresseDuMoteur` (sans schéma, sans barre finale ; repli `ADRESSE_MOTEUR`) (`reel/hermes/index.ts:155`, `:244`) |
| « Engine version 0.23.6 » contre « 0.23.3 », « Engine steps 3 steps » contre « 29 steps », « Engine Connected » contre « Update available » | Valeurs réelles | Laissées |
| 14 boîtes décalées de −45 px | Pli « Quick commands » | Corrigé |
| Pli `engine` valeur par défaut | L'aperçu écrivait « Connected » en dur | Remplacé par `annonceMoteur(hermes.etat)` (`entree-hermes.tsx:421`), même fonction que le réel |

### 2.11 Vue `hermes-ecran-auxiliary-models` — 2/0/5 (0-19)

- 19 éléments en plus côté application : la liste réelle des tâches (`task` d'`auxiliary`) est plus
  longue que l'exemple de l'aperçu (11 contre 5). **Donnée**, laissée. Les 2 FORME sont deux
  boîtes décalées par cette longueur (264 px).

### 2.12 Vue `hermes-ecran-tool-access` — 186/0/0 (4-11)

| Écart | Cause | Correction |
| --- | --- | --- |
| Décalage de −90,5/−91 px de tout l'écran à partir de « SEARCH & READ » | L'aperçu dessinait un groupe « Toolset » (titre `TOOLSET` + « Toolset in use hermes-cli »), alimenté par la constante d'aperçu `PROFIL_EN_USAGE` : aucune clé ni route ne dit le toolset d'un profil (« All toolsets (25) » porte déjà « CLI · In use ») | Groupe retiré (`ecrans-hermes.tsx`, `EcranAccesOutils`) ; import `PROFIL_EN_USAGE` retiré ; le champ `masquee` (qui masquait ce groupe côté réel) retiré de la bibliothèque et du réel |
| Groupe « OTHER » (Speech-to-Text, Context Engine, A2A) côté application seul | Le réel ajoutait `autresGroupes` = toolsets du moteur hors table de l'aperçu ; l'aperçu ne montre pas ce groupe | `autresGroupes` retiré d'`OutilsEcran`, d'`EcranAccesOutils` et du réel ; import `GROUPES_OUTILS` retiré du réel |
| Prérequis doublé (texte de l'aperçu puis prérequis du réel) | Ordre de résolution | Le réel d'abord (`prerequisDe(groupe.id) ?? groupe.prerequis?.texte`) |
| Interrupteur « Image generation » : coché orange dans le réel, décoché dans l'aperçu | **Donnée** : le moteur rend le groupe `image_gen` `enabled: true` et `configured: false` (`outils` = groupes allumés, `etat-reel.ts:83`) → coché + grisé (clé manquante). L'aperçu montre son exemple éteint | Laissée |
| Boîte vide de 10 px en bas côté application (1 un_seul) | Coquille du panneau réel (voir 2.13) | Hors périmètre |

### 2.13 Vue `hermes-ecran-scheduled-jobs` — 1/0/0 (0-1, 1440 seulement)

- Une seule boîte : `[243, 801.5, 582, 10]` côté application, vide, en bas du contenu ; le rail
  a 14,5 px de moins. On la retrouve au bas de **chaque** écran réel mesuré (tool-access,
  engine-update, engine-steps). Elle n'est pas dans le périmètre de ce lot (coquille du panneau
  réel : `parametres-dialogue.tsx`/`page-entiere.tsx`/`pied-volet.tsx`, interdits).
  Rien d'autre dans cette vue.

### 2.14 Vue `hermes-ecran-engine-update` — 3/0/0 (13-79)

| Écart | Cause | Correction |
| --- | --- | --- |
| L'écran était rendu par `AgentMotorCard` (le réel passait `carteMoteur`) alors que l'aperçu rend `PanneauMoteur` : 13 éléments de l'aperçu absents (Update available, pastille, flèche, phrase, date, « What's new in 1.0.8 », « Full list », lien) et 79 éléments de l'application en plus (titre « Hermes », phrase « is available (you have…) », avertissement `⚠`, notes en Markdown brut `# …`, `**Release Date:**`, « History · 29 step s ») | Le réel dessinait avec un autre composant et des notes non nettoyées | Le réel dessine le `PanneauMoteur` de l'aperçu (`EcranMajMoteur`, `ecrans-hermes.tsx:509-520`) avec `sourceMoteur` (`reel/hermes/index.ts:447`) : `versionPubliee` = `release.tag` (repli : version installée, jamais l'exemple), `notes` = `notesDeRelease` (date « Released … », résumé, suite des lignes passées par `sansMarkdown`, lien de la release) (`index.ts:171`), `surVerification` → `agent:check-request` (`index.ts:455`). Le membre `carteMoteur` d'`OutilsEcran` est remplacé par `sourceMoteur?: SourcePanneauMoteur` (`ecrans-hermes.tsx:78`, `:80`) ; `AgentMotorCard` n'est plus importé par le réel. La boîte bordure/rayon de 10 px restante est celle de la coquille (2.13) |

### 2.15 Vue `hermes-ecran-engine-steps` — 23/9/0 (0-128)

| Écart | Cause | Correction |
| --- | --- | --- |
| 128 éléments en plus (29 étapes contre 3) | Le journal réel du moteur a 29 étapes | **Donnée**, laissée |
| Libellés en français (« Contrôle automatique de l'interface », « Nouvelle version notée », « Mise à jour du moteur Hermes », « Retour arrière ») contre « Check », « New version noted », « Update », « Rollback » | Le service nomme le journal en français (`mini-services/hermes-chat/agent-motor.ts:486,493,624,677,718,788,851`) | Traduits à l'affichage par le réel : `MOTS_DES_ETAPES` par `type` d'étape (`reel/hermes/index.ts:183`, :432-433). La source n'est pas touchée (le service n'est pas dans le périmètre) |
| Version « 0.23.3 » contre « v0.23.0 » | Le réel passait la version brute | Préfixe `v` ajouté (`reel/hermes/index.ts:433`) |
| Bouton `Copy` désactivé et texte « No problem detected — nothing to copy. » côté application ; actif et boîte de message côté aperçu | **Donnée** : le moteur ne signale ni erreur ni cause (`diagnostic` = `null`), l'aperçu montre son exemple | Laissée (le dessin est le même, seul l'état du bouton suit la donnée) |

### 2.16 Vue `hermes-ecran-engine-connection` — NON MESURÉE (« la porte n'a rien ouvert »)

| Écart | Cause | Correction |
| --- | --- | --- |
| La porte « Engine connection » du pli Engine n'ouvrait aucun écran dans le réel | `"connexion"` manquait dans `ECRANS_REELS` (`reel/hermes/ecrans-reels.tsx`) : `ecranReel` rendait « This screen has no door in the service yet. » | `"connexion"` ajouté (`ecrans-hermes/reel/hermes/ecrans-reels.tsx:42`) ; `pretPour` exige l'état du moteur pour `maj-moteur`, `connexion`, `etapes` (`reel/hermes/index.ts:625-628`) ; l'entrée accepte l'adresse réelle (2.10) |
| Le code d'accès saisi n'était transmis nulle part | `EcranConnexion` n'envoyait que `adresse` ; le réel n'avait pas de geste | `EtatHermes.codeAcces` ajouté (`etat-hermes.ts:172`, vide par défaut) ; l'écran émet `{ adresse, codeAcces }` (`ecrans-hermes.tsx:543` et le bouton « Connect this gateway ») ; le réel traite `maj.adresse` → `donnees.onConnectGateway(url, code)` (`reel/hermes/index.ts:336-338`) : « Disconnect » renvoie l'adresse par défaut et un code vide → `gateway:set` avec `url: ""` (route `settings-system.ts:364`) |
| `Update Hermes` / `Rollback` n'étaient pas des gestes | `changerHermes` appliquait l'état local | Le réel émet `agent:update-request` / `agent:rollback-request` par `emitAck` (`reel/hermes/index.ts:330-334`) — les mêmes portes que `agent-motor-card.tsx:1008/1036` ; un `majMoteur` ne modifie plus l'état local |

### 2.17 Mécanismes retirés de la bibliothèque (sans effet visible dans l'aperçu)

- `EntreeHermesReel.masquee`, `lectureSeule`, `sansRenvoi` ; `OutilsEcran.masquee`, `autresGroupes`,
  `carteMoteur` ; `OutilsModele.masquee` ; `EcranMajMoteur` reçoit `sourceMoteur`.
- L'aperçu ne passe pas `reel` : rien de tout cela ne change son rendu démo.

## 3. Lignes, plis et écrans retirés de l'aperçu, et pourquoi

| Retiré | Où (aperçu) | Pourquoi (source : `05-correspondance-hermes.md` §4) |
| --- | --- | --- |
| Pli « Quick commands » et `CommandesRapides` | `entree-hermes.tsx`, `ecrans-hermes.tsx` | Aucun pli réel ; absent de `CLE_HERMES` (§4 #6). Le moteur a `quick_commands` : à bâtir |
| Ligne « Advanced parameters » + `EcranExperts` | `entree-hermes.tsx`, `ecrans-hermes-modele.tsx`, `page.tsx` (`ECRANS_A_DESSINER`, `ecrans`), `recherche-hermes.ts` | Clés du registre client que le moteur ne reçoit pas (§4 #12) ; aucune porte |
| Ligne et écran « Personality & style » (`EcranPersonnalite`) | `entree-hermes.tsx`, `ecrans-hermes.tsx`, `page.tsx`, `recherche-hermes.ts` | Aucune route ni clé (§4 #4). Le moteur a `GET/PUT /api/profiles/{name}/soul` : à bâtir |
| Ligne et écran « Project instructions » (`EcranReglesDossier`) | idem | Aucune route ; seuls les plafonds des fichiers de contexte existent (§4 #5) — le moteur n'a pas le réglage |
| Ligne « Approval requests in the conversation » | `entree-hermes.tsx` | Interrupteur sans état ni clé (§4 #10) |
| Ligne « Saved logins » + `EcranCoffre` | `entree-hermes.tsx`, `ecrans-hermes.tsx`, `page.tsx`, `recherche-hermes.ts` | Le service n'a pas de porte (§4 #7) |
| Ligne « Goals & reminders » + `EcranRappels`, `EcranObjectifs`, `LigneCommande`, `NouvelleCommande` | `entree-hermes.tsx`, `ecrans-hermes.tsx`, `page.tsx`, `recherche-hermes.ts` | Aucune route ne liste ni ne crée objectif ou rappel (§4 #1) ; « Turn limit » reste dans Limits (`EcranLimitesAgent`) |
| Ligne « Import & export » + `EcranImportExport` | `entree-hermes.tsx`, `ecrans-hermes.tsx`, `page.tsx`, `recherche-hermes.ts` | Porte absente (lot 6) |
| Bouton « Use » d'Agent profiles + note « Switching profiles restarts the engine. » | `ecrans-hermes.tsx` | Le service n'appelle pas `POST /api/profiles/active` (§4 #3) ; `basculeProfil` retiré |
| Interrupteur « Auto-approval » de l'écran Subagents | `ecrans-hermes-modele.tsx`, `page.tsx`, `etat-reel.ts`, `reel/hermes/index.ts` | Décision §4 #2 : la clé n'agit qu'en terminal ; retirer la ligne de l'aperçu |
| Groupe « Toolset » (`TOOLSET` + « Toolset in use hermes-cli ») de Tool access | `ecrans-hermes.tsx` | Constante d'aperçu (`PROFIL_EN_USAGE`) sans clé ni route ; « All toolsets (25) » porte déjà « CLI · In use » |
| Mécanisme `autresGroupes` (groupe « Other ») | `ecrans-hermes.tsx`, `reel/hermes/index.ts` | L'aperçu ne le montre pas ; le réel l'ajoutait |
| Cibles et titres de recherche de ces plis/écrans | `recherche-hermes.ts` (233 → 189 lignes) | La loupe ne pointe plus vers des portes inexistantes |

Fichiers de données nettoyés en conséquence : `etat-hermes.ts` (types `Rappel`, `Objectif`,
`CommandeRapide` ; champs `personnalite`, `commandes`, `objectif`, `rappels`, `sessionsImportees`,
`SOUL_PAR_DEFAUT`, `SOUL_MAX` ; fonctions `annonceCommandes`, `annonceObjectifs`,
`annoncePersonnalite`, `annonceImport`, `annonceExperts`, `basculeProfil`), `page.tsx`
(`ETAT_MODELE_EXEMPLE` sans `temperature`, `plafond`, `graine`, `approbation`,
`autoApprobation`).

**Défauts de la bibliothèque (`primitives.tsx`, `entrees.tsx`) : aucun** — aucune modification
n'y a été nécessaire.

## 4. Aperçu modifié

**Oui.** Fichiers de l'aperçu touchés par ce lot :

- `src/app/parametres-apercu/entree-hermes.tsx`
- `src/app/parametres-apercu/ecrans-hermes.tsx`
- `src/app/parametres-apercu/ecrans-hermes-modele.tsx`
- `src/app/parametres-apercu/etat-hermes.ts`
- `src/app/parametres-apercu/page.tsx`
- `src/app/parametres-apercu/recherche-hermes.ts`

Fichiers de l'adaptateur réel touchés :

- `src/components/settings/reel/hermes/index.ts`
- `src/components/settings/reel/hermes/etat-reel.ts`
- `src/components/settings/reel/hermes/ecrans-reels.tsx`

Autres fichiers modifiés dans l'arbre de travail (`documents-generes.ts`, `donnees-ajouts.ts`,
`donnees-application.ts`, `donnees-outils.ts`, `explorateur-*.tsx`, `liste-documents.tsx`,
`reel/ajouts/**`, `reel/application/**`) : **pas de ce lot** (lots voisins) ; à ne pas attribuer ici.
La référence `F:/hermes/data/cache/appariement/reference/` doit être refaite.

## 5. Écarts laissés (à bâtir côté service, avec la source moteur)

- **`quick_commands`** (pli Quick commands retiré) : le moteur porte `quick_commands` dans sa
  configuration ; le service n'a ni clé dans `CLE_HERMES` ni route. À bâtir : clé + handler, puis
  remettre le pli de l'aperçu et `CommandesRapides`.
- **SOUL d'un profil** (« Personality & style » retiré) : `GET/PUT /api/profiles/{name}/soul`
  (`M/W/profiles.py`). À bâtir une route du service ; l'écran `EcranPersonnalite` est à rétablir
  avec sa zone de texte — source aperçu supprimée ici, à recréer depuis `05-correspondance` §4.
- **Bascule de profil** (« Use » retiré) : `POST /api/profiles/active` (`profiles.py:833`). À
  bâtir ; rétablir le bouton et la note.
- **Auto-approval des sous-agents** : `delegation.subagent_auto_approve` est admis par le service
  (`hermes-reglages.ts:71`) mais n'agit qu'en terminal ; ligne retirée sur décision §4 #2.
- **Saved logins** : porte du service inexistante ; coffre 1Password/Bitwarden non vérifié.
- **Goals & reminders** : aucune route du service.
- **Import & export** : aucune route.
- **Project instructions (AGENTS.md)** : le moteur n'a pas le réglage ; rien à bâtir.
- **Advanced parameters** : pas de porte moteur ; rien à bâtir tant que le moteur ne les reçoit pas.
- **Journal du moteur en français** : le service écrit les libellés en français
  (`agent-motor.ts`). Traduits à l'affichage ici ; si la langue du journal doit changer, c'est au
  service.
- **États d'interrupteurs qui restent en FORME** (données, pas dessin) :
  `hermes-pli-memoire` — `Automatic learning` (décoché : `memoryApi` dit `autoLearn` faux),
  `Automatic compression` (décoché : réglage client `hermes.compaction.auto` non posé) et
  `Compression threshold` (grisé par la compression éteinte) : 6 entrées ;
  `hermes-ecran-tool-access` — interrupteur `Image generation` coché et grisé (groupe
  `image_gen` allumé, clé absente) ; `hermes-pli-capabilities` — valeur « On » contre « Missing
  key » (donnée). Pour zéro, il faudrait poser les réglages réels ou changer l'exemple de
  l'aperçu — refusé (donnée, pas dessin).
- **Coquille du panneau réel** : boîte vide de 10 px au bas de chaque écran côté application
  (1 FORME par écran, et 14,5 px de rail). Fichiers interdits à ce lot.
- **Longueur des listes réelles** (auxiliary models : 11 tâches contre 5 ; engine steps : 29
  étapes contre 3 ; règles, taches, profils) : données, laissées.

## 6. Contrôles (après la dernière modification)

| Contrôle | Résultat |
| --- | --- |
| `./node_modules/.bin/tsc --noEmit -p tsconfig.json` | 0 erreur (0 ligne) |
| `./node_modules/.bin/tsc --noEmit -p scripts/tsconfig.json` | 0 erreur (0 ligne) |
| `./node_modules/.bin/tsc --noEmit -p mini-services/hermes-chat/tsconfig.json` | 0 erreur (0 ligne) |
| `./node_modules/.bin/eslint src/app/parametres-apercu src/components/settings` | 0 erreur, 6 avertissements — les six connus : `agent-motor-card.tsx` (`logAt`), `hermes-instructions.tsx` (`editing`), `hermes-memoire.tsx` (`rev`), `hermes-modele.tsx` (`rev`), `system-prompt-panel.tsx` (`useEffect`), `system-section.tsx` (`majAJour`) |
| `bun scripts/test-source-guards.ts` | « Gardes de source : 0 échec » |
| `bun scripts/test-hermes-reglages-cles.ts` | « 60 réussites, 0 échecs » |
| Fins de ligne | préservées : CRLF sur `entree-hermes.tsx` (442 l.), `ecrans-hermes-modele.tsx` (200), `page.tsx` (390), `reel/hermes/index.ts` (850), `etat-reel.ts` (453), `ecrans-reels.tsx` (119) ; LF sur `ecrans-hermes.tsx` (1205), `etat-hermes.ts` (508), `recherche-hermes.ts` (189) ; aucun mélange |

## 7. Ce que je n'ai pas fait

- **Pas de nouvelle mesure** ni de capture : navigateur et build interdits ; l'effet est décrit
  d'après le code et l'ancienne mesure. La prochaine mesure exigera une référence refaite.
- Pas touché `reel/source-reelle.tsx`, `reel/composer.ts`, `reel/menu-reel.ts`,
  `reel/application/**`, `reel/ajouts/**`, `reel/systeme/**`, `entrees.ts`, `settings-panel.tsx`,
  `parametres-dialogue.tsx`, `page-entiere.tsx`, `pied-volet.tsx`, `globals.css`, `00-PLAN.md`,
  ni `primitives.tsx`/`entrees.tsx`.
- Pas touché au service (`mini-services/hermes-chat/**`) : libellés français du journal, absence
  de route pour `quick_commands`, SOUL, bascule de profil, objectifs, rapports, coffre.
- Pas touché `agent-motor-card.tsx` (la carte reste pour la passerelle du panneau Sysème ; le
  réel Hermes ne l'importe plus).
- Pas touché `parametres.tsx` ni la coquille (la boîte de 10 px).
- Pas supprimé la vue de mesure `hermes-pli-commandes` ni les entrées de `05-correspondance`
  (document non demandé ici).
- Pas cherché à effacer les VALEUR ni les états de données décrits en 5.


## Passe c7-2d (27/12, nuit) — les écrans Hermes au dessin de l'aperçu

Rapport complet : `docs/parametres-appariement/rapports/lot-2d-hermes-ecrans.md`. Mesure de
départ : `F:/hermes/data/cache/appariement/comparer/c7-2d/vues/` (aucun navigateur, aucun build).

- **`hermes-pli-engine` 390 (3 FORME) et `hermes-ecran-engine-connection` 390 (15 FORME)** :
  `adresseDuMoteur` (`src/components/settings/reel/hermes/index.ts:155-161`) montre désormais
  l'hôte et le port seuls — « 127.0.0.1:9140 » — comme l'aperçu ; le schéma, le chemin
  (`/api/ws`), la requête et le fragment ne sont plus affichés. La ligne « Engine connection » ne
  passe plus à la ligne (+16 px) et l'écran de connexion retrouve les 44 px et l'alignement de
  l'aperçu. Conséquence : la passerelle locale vaut `ADRESSE_MOTEUR`, `distante` est faux et le
  bouton « Disconnect this gateway » (seul 0/1) disparaît quand la passerelle est locale ; pour
  une passerelle réellement distante il reste côté application seulement (l'exemple de l'aperçu
  est local — son ajout à l'aperçu appartient à un autre lot).
- **`hermes-ecran-engine-update` (2–3 FORME, 4 TEXTE, 8/5 seul)** : les deux côtés dessinent le
  même `PanneauMoteur` ; l'écart est l'ÉTAT (aperçu « Update available » d'exemple, réel
  « Up to date »), pas le dessin. Corrigé dans le même état : `verifieeLe` était toujours nul
  (`etat-reel.ts`) alors que le service fournit `checkedAt` ; `verifieeLeDe`
  (`index.ts:207-224`) le dit comme la vraie carte (« checked today at HH:MM » / « checked on
  DD/MM, HH:MM ») et `etatHermesReel` le porte (`etat-reel.ts:70-71, 215`). Les 8 éléments côté
  aperçu seul (Update Hermes, cible 1.0.8, flèche, boîte des notes, What's new in, date, lien) et
  les 5 côté application seul (Version, 0.23.3, « The previous version ( », 2026.9.24) sont des
  états légitimes.
- **`hermes-ecran-auxiliary-models` (1–2 FORME, 18 seul)** : 11 tâches réelles contre 5 exemples
  (6 × 44 px au bureau, 6 × 76 px au mobile) → bouton « Save » décalé et cadre mobile plus haut.
  Donnée (et coquille pour le cadre), pas un défaut de dessin ; les lignes sont celles de l'aperçu.
- **`hermes-ecran-engine-steps` (17/16 FORME, 8 TEXTE, 127 seul)** : 29 étapes réelles contre 3
  exemples → décalages verticaux de +968/+1144 px et 127 éléments (donnée) ; les 8 TEXTE sont des
  heures, versions, verdicts réels et le diagnostic nul (données/états) ; la ligne réelle a le
  dessin de l'aperçu (44 px, polices, ✓ vert `#55cc9b` / ✗ rouge `#ff6467` selon le verdict).
  Libellés : traduction déjà faite par type, ajout d'un repli par libellé français
  (`MOTS_DES_LIBELLES`, `index.ts:193-201, 464`). Clé React unique par ligne
  (`ecrans-hermes.tsx:604-605`, aucun effet visuel).
- **Contrôles** : `tsc` tsconfig / scripts / mini-service = 0 erreur ; `eslint` sur les 3 fichiers
  modifiés = 0 erreur, 0 avertissement ; `bun scripts/test-source-guards.ts` = « Gardes de
  source : 0 échec » ; `test-hermes-reglages.ts` = 46 réussites, 0 échecs ;
  `test-hermes-reglages-cles.ts` = 60 réussites, 0 échecs ; `test-settings-registry.ts` =
  « Registre : 0 échec — invariants validés » ; `test-hermes-automatisation.ts` = 37 réussites,
  0 échecs.
