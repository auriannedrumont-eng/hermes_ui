# Lot 2d — Hermes : les écrans au dessin de l'aperçu (passe c7-2d)

> Panneau réel (`useSourceHermes`, adaptateurs `src/components/settings/reel/hermes/*`) contre
> l'aperçu, mesure `c7-2d` du 27/12 (`F:/hermes/data/cache/appariement/comparer/c7-2d/vues/`).
> Aucun navigateur, aucun build, aucune relance du service : ce rapport décrit ce qui est corrigé
> dans le code et ce que la prochaine mesure doit montrer. C'est l'orchestrateur qui mesurera.
> Les squelettes de référence de l'aperçu n'ont pas changé (aucun dessin de l'aperçu modifié).

## 1. Ce qui a changé, en une phrase

- **L'adresse du moteur affichée est l'hôte et le port seuls** (« 127.0.0.1:9140 »), comme
  l'aperçu : le schéma, le chemin de la passerelle (`/api/ws`), la requête et le fragment ne sont
  plus montrés. Cela corrige les 3 FORME de `hermes-pli-engine` 390 et les 15 FORME de
  `hermes-ecran-engine-connection` 390 (la ligne ne passe plus à la ligne), et fait disparaître le
  bouton « Disconnect this gateway » quand la passerelle est la passerelle locale par défaut
  (il n'avait été affiché que parce que l'URL brute `127.0.0.1:9140/api/ws` ne valait pas
  `ADRESSE_MOTEUR`).
- **Le panneau « Engine update » reçoit la date de la dernière vérification** (`checkedAt` →
  `verifieeLe`, « checked today at HH:MM » / « checked on DD/MM, HH:MM »), comme la phrase
  « Up to date » de l'aperçu l'attend (`panneau-moteur.tsx:123`). Le reste des écarts de cet
  écran est l'écart d'ÉTAT (aperçu « Update available », réel « Up to date »), pas de dessin.
- **Le journal réel est traduit au besoin par son libellé aussi** (en plus du type) et la clé
  React des lignes est unique (deux entrées « 15:18 New version noted » partageaient la même clé).
- Rien d'autre : les écarts restants sont des **données** (longueur des listes réelles, heures,
  versions, verdicts, diagnostic nul) ou des **états réels**, documentés vue par vue ci-dessous.

## 2. Écart par écart

Chiffres de la mesure c7-2d (1440x900 / 390x844 ; FORME / TEXTE / VALEUR ; seul côté
aperçu–application).

### 2.1 Vue `hermes-pli-engine` — 0/0/8 (0-0) et 3/0/11 (0-0)

| Écart (390) | Cause | Correction |
| --- | --- | --- |
| 3 FORME : cadre du pli `[9, 615.5, 314, 232 → 248]`, ligne « Engine connection » `[25, 747.5, 294, 44 → 60]`, ligne « Engine steps » décalée de +16 px | La valeur réelle « Engine connection 127.0.0.1:9140/api/ws » est plus longue que l'exemple « 127.0.0.1:9140 » et passe à la ligne au repli (largeur 290) | `adresseDuMoteur` (`reel/hermes/index.ts:155-161`) : le schéma (`ws://`, `http(s)://`), le chemin (`/api/ws`), la requête et le fragment sont retirés → « 127.0.0.1:9140 ». La ligne reprend la hauteur 44 px de l'aperçu, et la valeur « Engine connection 127.0.0.1:9140 » rejoint l'aperçu (une VALEUR en moins) |
| Valeurs (8 en 1440, 11 en 390) | Données réelles | Laissées : modèle « anthropic/claude-fable-5.2 » contre « hermes-4-70b » ; mémoire « Learning off · Compression off » contre « Learning on · Compression 80% » ; capacités « 4 on » contre « 4 on · 1 key missing » ; « Engine Up to date » contre « Update available » (état) ; version 0.23.3 contre 0.23.6 ; « 29 steps » contre « 3 steps » |

Aucun TEXTE, aucun seul. Après correction : **FORME 0 attendu aux deux tailles** ; les VALEUR
restantes sont des données.

### 2.2 Vue `hermes-ecran-auxiliary-models` — 1/0/6 (0-18) et 2/0/6 (0-18)

| Écart | Cause | Sort |
| --- | --- | --- |
| FORME 1440 : bouton « Save » `[769.5, 357.5 → 621.5]` (+264 px). FORME 390 : « Save » `[255.5, 654.5 → 1110.5]` (+456 px) et cadre `[24, 24, 332, 820 → 1207.5]` | La liste réelle des tâches auxiliaires a **11 tâches** contre 5 exemples : 6 lignes en plus (Approvals, MCP tool choice, Voice chat, Task triage, Task breakdown, Profile description) = 6 × 44 px = 264 px au bureau, 6 × 76 px = 456 px au mobile ; le cadre mobile grandit avec le contenu | **Donnée** : aucune correction. Le dessin de chaque ligne est celui de l'aperçu (mêmes composants `EcranAuxiliaires` / `Ligne` / `Choix` : boîte 44 px, texte 14 px, liste déroulante 32 px, mêmes couleurs) — seule la longueur de la liste change. Le cadre 390 relève de la coquille du panneau (fichiers interdits à ce lot) |
| 18 éléments côté application seul | Les 6 lignes réelles en plus × 3 éléments (boîte, libellé, liste déroulante) | **Donnée**, laissée |
| 6 VALEUR : « Same as conversation » (réglage réel, état par défaut) contre « hermes-4-405b » (exemple), + 1 boîte décalée | Données | Laissées |

Aucun TEXTE. Les 1–2 FORME sont entièrement dus à la longueur réelle de la liste (donnée) ;
les corriger voudrait dire masquer 6 tâches que le moteur porte — refusé.

### 2.3 Vue `hermes-ecran-engine-update` — 2/4/5 (8-5) et 3/4/6 (8-5)

Les deux côtés dessinent le **même composant** : `EcranMajMoteur` (`ecrans-hermes.tsx:509-519`)
monte `PanneauMoteur` (`panneau-moteur.tsx`). La mesure compare deux états différents :

- l'aperçu montre son état d'exemple **« Update available »** (installée 0.23.6 → publiée 1.0.8,
  `versionPubliee = VERSION_PUBLIEE`, notes d'exemple `NOTES_APERCU`) ;
- l'application montre l'état réel **« Up to date »** (installée 0.23.3, pas de release publiée
  plus récente : `release` est nul chez le service quand rien n'est à installer, donc
  `versionPubliee = installed`).

**Les 8 éléments côté aperçu seul** (tous légitimes, rendus par les conditions du composant) :

| Élément | Pourquoi il n'est pas côté application |
| --- | --- |
| Bouton « Update Hermes » | `ActionsMoteur` ne le rend que si `installee !== versionPubliee` (`panneau-moteur.tsx:161-168`) |
| Pastille cible « 1.0.8 » et flèche « → » | `VersionsMoteur` ne rend la cible que si une version se propose ou s'installe (`:83-93`) |
| Boîte des notes `[21, 436, 290, 195]`, « What's new in », « 1.0.8 », « Released December 19, 2026 », lien « View on GitHub → » | `PanneauMoteur` ne rend `NotesMoteur` que si `installee !== versionPubliee` et des notes connues (`:289-291`) |

**Les 5 éléments côté application seul** (tous légitimes) : « Version », « 0.23.3 », « . »,
« The previous version ( », « 2026.9.24 » sont les mots de la phrase de l'état « Up to date »
(`panneau-moteur.tsx:121-137`) ; `2026.9.24` est la `previousVersion` réelle du service.

**Les 4 TEXTE et les 2–3 FORME** : « Update available » / « Up to date » (pastille, et sa couleur
#e69c3a / #9e9b97 selon le ton), « 0.23.6 » / « 0.23.3 » (version installée), la phrase d'état, le
résumé des notes contre « if needed. » (appariement de deux textes d'états différents),
« Check again » à x 200 contre 160 (seul bouton dans l'état à jour, contre deux). Ce sont des
**états**, pas des défauts de dessin : dans le même état, l'application rend exactement le dessin
de l'aperçu (c'est le même composant).

**Corrigé dans le même état** : `verifieeLe` n'était jamais rempli (`etat-reel.ts:213` mettait
`null` en dur) alors que le service fournit `checkedAt` (`MotorState.checkedAt`) et que la phrase
« Up to date » de l'aperçu l'affiche (`panneau-moteur.tsx:123` : `, ${verifieeLe}.`) :

- `verifieeLeDe` (`reel/hermes/index.ts:207-224`) : « checked today at HH:MM » si la date est
  aujourd'hui, sinon « checked on DD/MM, HH:MM » — la formulation de `useVerifieLabel`
  (`agent-motor-card.tsx:965-978`) ;
- `SourcesEtatReel.verifieeLe` (`etat-reel.ts:70-71`), relu dans `etatHermesReel`
  (`etat-reel.ts:215`) ;
- passé depuis `etatMoteur.etat?.checkedAt` (`reel/hermes/index.ts:276`).

Après correction, la phrase de l'état « Up to date » réel est exactement celle de l'aperçu :
« Version 0.23.3, checked today at HH:MM. The previous version (2026.9.24) stays in reserve:
roll back if needed. » Les 8/5 seuls et les 4 TEXTE resteront tant que la mesure comparera
l'état d'exemple « Update available » à l'état réel « Up to date » — ce n'est pas un écart à
effacer.

### 2.4 Vue `hermes-ecran-engine-connection` — 0/0/2 (0-1) et 15/0/2 (0-1)

| Écart (390) | Cause | Correction |
| --- | --- | --- |
| 15 FORME : ligne « Address » `[13, 273, 306, 44 → 76]` et tout le reste décalé de +32 px, bouton « Disconnect this gateway » sur une seconde ligne | L'adresse réelle « 127.0.0.1:9140/api/ws » passait à la ligne (au-delà des 290 px) | **Décision** (l'aperçu fait foi) : l'application montre l'hôte et le port seuls, comme l'aperçu — `adresseDuMoteur` (`reel/hermes/index.ts:155-161`) retire schéma / chemin / requête / fragment → « 127.0.0.1:9140 ». La ligne retrouve 44 px, les 14 autres boîtes se ré-alignent, et la valeur d'adresse rejoint l'exemple au pixel près |
| 1 élément côté application seul : bouton « Disconnect this gateway » | `EcranConnexion` (`ecrans-hermes.tsx:528, 536-547`) ne l'affiche que si `etat.adresse !== ADRESSE_MOTEUR` ; l'URL brute `127.0.0.1:9140/api/ws` ≠ `127.0.0.1:9140` faisait passer la passerelle **locale** pour distante | Même correction : l'adresse normalisée vaut `ADRESSE_MOTEUR`, la passerelle est locale, le bouton n'a plus lieu d'être (c'est cohérent : le bouton « Disconnect » ne sert qu'à quitter une passerelle réellement distante). Pour une passerelle distante (`ws://192.168.1.5:9140/api/ws`), l'adresse s'affiche « 192.168.1.5:9140 » et le bouton reste présent - côté application seulement : l'exemple de l'aperçu est local et ne le montre donc jamais. **L'ajout d'un exemple distant à l'aperçu appartient à un autre lot, non fait ici** |

Reste (2 VALEUR avant correction) : l'adresse et sa boîte deviennent identiques à l'aperçu —
**0 FORME, 0 TEXTE, 0 seul et 0 VALEUR attendus aux deux tailles** dans cet environnement.

### 2.5 Vue `hermes-ecran-engine-steps` — 17/8/9 (0-127) et 16/8/9 (0-127)

| Écart | Cause | Sort |
| --- | --- | --- |
| 127 éléments côté application seul ; FORME 17 (1440) / 16 (390) : décalage vertical de +968 px (22 lignes) et +1144 px (26 lignes) du bloc Diagnostic, cadre `[1, 1, 208, 818 → 1622.5]`, cadre fenêtre 1440 `[290 → 285]` | Le journal réel a **29 étapes** contre 3 exemples (26 lignes × 5 éléments = 130, moins les lignes appariées = 127). Le cadre fenêtre recule de 5 px parce que la barre de défilement de la fenêtre apparaît (contenu plus haut que 900 px) | **Donnée** (longueur du journal) et **coquille** (barre de défilement, fichiers interdits). Aucune correction |
| FORME : boîte du message de diagnostic `[243, 365, 582, 82]` contre `[243, 1509, 582, 44.5]` | L'aperçu montre son exemple sur 3 lignes ; le réel a `diagnostic = null` et rend le repli du composant « No problem detected — nothing to copy. » sur 1 ligne | **État/donnée** (aucun problème détecté). Le composant est le même |
| 8 TEXTE : heures (`14:02`/`02:01`, `14:01`/`01:56`, `13:40`/`06:32`), version (`v0.20.0`/`v0.21.0`), `✓`/`✗` (3×), texte du diagnostic | Heures réelles, étape réelle en échec contre exemple « OK », version réelle, diagnostic nul | **Données/états**. Les couleurs suivent le verdict réel : `✓` vert `#55cc9b` (`text-success`), `✗` rouge `#ff6467` (`text-destructive`), `·` gris `text-muted-foreground` — identiques pour un même verdict |
| 9 VALEUR (dont `desactive` du bouton « Copy » : vrai côté application, faux côté aperçu) | Bouton « Copy » désactivé quand le diagnostic est nul (aucune erreur, rien à copier) | **État/donnée**, laissé |

**Dessin vérifié** : la ligne réelle est rendue par `EcranEtapes` (`ecrans-hermes.tsx:592-637`),
le même composant que l'aperçu — `li` de 44 px, heure en `font-mono text-[11px]` grise, libellé
14 px, version en `font-mono text-[11px]` dans le libellé, verdict 14 px à droite ; les boîtes
mesurées sont au pixel près celles de l'aperçu pour chaque ligne appariée.

**Traduction des libellés** : le service nomme son journal en français
(`mini-services/hermes-chat/agent-motor.ts` : « Nouvelle version notée », « Contrôle automatique
de l'interface », « Mise à jour du moteur Hermes », « Retour arrière », « Le moteur Hermes a changé
de version »). Le réel les traduit déjà par le **type** (`MOTS_DES_ETAPES`, `reel/hermes/index.ts`),
d'où « Check », « New version noted », « Update », « Rollback » mesurés. Ajout d'un repli par
**libellé** (`MOTS_DES_LIBELLES`, `index.ts:193-201`, appliqué en `:464`) pour qu'un libellé
français connu reste traduit même si un type inconnu arrive.

**Corrigé sans effet visuel** : clé React des lignes rendue unique (`lignes.map((l, indice) =>`
et clé `${heure} ${libelle} ${indice}`, `ecrans-hermes.tsx:604-605`) — deux étapes réelles
« 15:18 New version noted » se partageaient la même clé.

## 3. Fichiers modifiés

- `src/components/settings/reel/hermes/index.ts` (CRLF conservé, 882 lignes)
  - `:155-161` `adresseDuMoteur` : hôte et port seuls (schéma, chemin, requête, fragment retirés)
  - `:193-201` `MOTS_DES_LIBELLES` ; `:464` repli de traduction par libellé
  - `:207-224` `verifieeLeDe` ; `:276` passage de `checkedAt` à `etatHermesReel`
- `src/components/settings/reel/hermes/etat-reel.ts` (CRLF conservé, 455 lignes)
  - `:70-71` `SourcesEtatReel.verifieeLe` ; `:215` `verifieeLe: s.verifieeLe ?? null`
- `src/app/parametres-apercu/ecrans-hermes.tsx` (LF conservé, 1205 lignes)
  - `:604-605` clé React unique par ligne d'étape (aucun changement de dessin)
- `docs/parametres-appariement/rapports/lot-2d-hermes-ecrans.md` (ce rapport)
- `docs/parametres-appariement/rapports/lot-2c-hermes-ecarts.md` (§ « Passe c7-2d (27/12, nuit) »)

**Aperçu modifié : oui**, uniquement la clé React de `ecrans-hermes.tsx:604-605` — le rendu
dessiné de l'aperçu est inchangé (la référence de mesure reste valable).

## 4. Contrôles (après la dernière modification)

| Contrôle | Résultat |
| --- | --- |
| `./node_modules/.bin/tsc --noEmit -p tsconfig.json` | 0 erreur (sortie vide) |
| `./node_modules/.bin/tsc --noEmit -p scripts/tsconfig.json` | 0 erreur (sortie vide) |
| `./node_modules/.bin/tsc --noEmit -p mini-services/hermes-chat/tsconfig.json` | 0 erreur (sortie vide) |
| `./node_modules/.bin/eslint src/components/settings/reel/hermes/index.ts src/components/settings/reel/hermes/etat-reel.ts src/app/parametres-apercu/ecrans-hermes.tsx` | 0 erreur, 0 avertissement (sortie vide) |
| `bun scripts/test-source-guards.ts` | « Gardes de source : 0 échec » |
| `bun scripts/test-hermes-reglages.ts` | « 46 réussites, 0 échecs » |
| `bun scripts/test-hermes-reglages-cles.ts` | « 60 réussites, 0 échecs » |
| `bun scripts/test-settings-registry.ts` | « Registre : 0 échec — invariants validés » |
| `bun scripts/test-hermes-automatisation.ts` | « 37 réussites, 0 échecs » |

`scripts/test-hermes-chat-service.ts` n'a pas été retenu : c'est un banc de bout en bout qui exige
le service vivant sur le port 3003 (il répond « Connexion impossible : Jeton de service invalide
ou manquant » sans service et sans jeton). Il ne juge pas le code modifié.

## 5. Ce qui reste et pourquoi

- **`hermes-ecran-engine-update`** : 8 éléments côté aperçu seul et 5 côté application seul,
  4 TEXTE et 2–3 FORME = deux états différents (aperçu « Update available » d'exemple, réel
  « Up to date »). Ce n'est pas un défaut de dessin ; le même composant les rend. Pour lire zéro
  il faudrait mesurer le même état des deux côtés.
- **`hermes-ecran-auxiliary-models`** : 18 éléments et 1–2 FORME = 6 tâches réelles de plus
  (données ; la liste d'exemple de l'aperçu est dans `page.tsx`, hors périmètre), cadre mobile
  = coquille.
- **`hermes-ecran-engine-steps`** : 127 éléments et les décalages = 26 étapes réelles de plus
  (données) ; les 8 TEXTE = heures, versions, verdicts réels et diagnostic nul (données/état) ;
  cadre = coquille (barre de défilement / hauteur au mobile).
- **`hermes-pli-engine`** et **`hermes-ecran-engine-connection`** : plus que des VALEUR (modèle,
  mémoire, capacités, état de mise à jour, version, nombre d'étapes) = données. Le bouton
  « Disconnect this gateway » n'apparaît que pour une passerelle réellement distante ; son
  exemple n'existe pas dans l'aperçu (autre lot).
- **Hors périmètre, non touché** : coquille du panneau réel (barre de défilement à 1440, hauteur
  mobile), `page.tsx`, `parametres.tsx`, service `hermes-chat` (libellés français du journal),
  `source-reelle.tsx`.
