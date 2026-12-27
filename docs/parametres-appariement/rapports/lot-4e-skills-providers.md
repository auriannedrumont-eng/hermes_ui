# Lot 4e — écarts de forme et de texte des entrées Skills et Providers

**État : corrections écrites et vérifiées en compilation, lint, gardes et tests ; AUCUNE re-mesure.**
Le lot n'a ni navigateur, ni relance, ni build : les chiffres cités sont ceux de la mesure du
27/12 20 h (`F:/hermes/data/cache/appariement/comparer/c7-2d/vues/`), pris AVANT corrections.
L'effet des corrections n'est prouvé que par lecture du code et par la géométrie mesurée (le squelette
de l'aperçu dit exactement quelle hauteur/largeur il rend). Pour la fiche d'un skill, la dernière
mesure où la porte s'ouvrait est `c7-2c` (27/12 20:21, aperçu d'alors) — citée comme régime attendu.

**Ce qu'il faut savoir avant tout :**

1. **La porte de la fiche d'un skill n'est pas en tort.** L'outil (`appariement-mesure.py:511-512`)
   demande la première porte de préfixe `porte-skills:fiche:` ; la bibliothèque rend
   `porte-skills:fiche:${skill.nom}` (`explorateur-skills.tsx:321`). Si `c7-2d` n'a trouvé aucune
   porte, c'est que l'application n'avait **aucune tuile** : la liste des skills était en état
   `erreur` (« The skill list could not be read: the engine search is down (5024) »). Cause :
   l'acquittement de `skills:list` a dépassé le chien de garde de 8 s (`emit-ack.ts:17`) au montage
   du panneau, et ni `useSkills` ni `useSourceSkills` ne relisaient ensuite. Correctif dans
   `reel/ajouts/skills.tsx` : la liste se relit toutes les 4 s tant qu'elle est en erreur.
2. **Le catalogue de l'aperçu gagne 8 entrées d'exemple (4 → 12)**, comme les 12 vedettes que
   `GET /api/skills/hub/sources` met en avant : l'écran a la même longueur des deux côtés, donc les
   4 FORME `y +352` (1440) et les 10 FORME `largeur −10` (390, barre de défilement présente d'un
   seul côté) tombent, et les 16 `application_seul` deviennent 12 VALEUR.
3. **Note du catalogue** : le réel dit désormais la phrase de l'aperçu — « 12 skills in the catalog »
   — avec le nombre que le service connaît (`catalogue.featured.length`). Le TEXTE 1 reste tant que
   `SkillCatalogResult` ne relaie pas le total de l'index du moteur (107 255) : voir §7.
4. **`providers-add` : le TEXTE 1 n'est pas un défaut** (même règle `premierAbsent` des deux côtés,
   listes de fournisseurs différentes) — voir §5.
5. **Les 4 `apercu_seul` de `providers` sont des données** (OpenRouter 3 clés / Z.AI 1 clé d'exemple,
   `SERVICES`, `LOCAL MODELS`) — voir §2.3.
6. **La couleur d'alarme** : l'aperçu la donne **rouge**, et le réel l'applique déjà (même composant,
   `etatPorteCles` → `exception: "erreur"` → `text-destructive`). Les 2 FORME « couleur » de
   `providers-fiche-premiere` viennent de l'**ordre des clés** (alarme au rang 1 côté réel, au rang 2
   côté aperçu), pas de la règle — voir §2.5. Aucun changement.
7. **Le français du service** (`statusLabel`, `tagline`) : table de traduction à l'affichage proposée
   §4, non appliquée (hors périmètre : `mini-services/hermes-chat/providers.ts`).
8. `scripts/qa-v24-dom.ts:184` attend toujours « Voice — dictation and read-aloud » dans l'aperçu
   (ligne retirée au lot 4d) : signalé, non modifié.

## 1. Effet à l'écran attendu

- **Skills** : la liste se lit (53 skills réels), les tuiles s'affichent, la première tuile rend sa
  porte `porte-skills:fiche:<nom>` → `skills-fiche-premiere` est mesurable à nouveau. L'écran
  d'erreur ne s'installe plus pour toujours : s'il paraît (ack perdu), « Try again » et la relecture
  automatique ramènent la grille.
- **Skills catalog** : 12 lignes des deux côtés (les 12 vedettes réelles / les 12 exemples de
  l'aperçu), même hauteur de page (976 px à 390 → même barre de défilement, même largeur 380), note
  réelle « 12 skills in the catalog ».
- **Providers / Add provider or service / fiche d'un objet** : inchangés (aucune correction : tout
  l'écart restant est de la donnée).

## 2. Écart par vue (mesure `c7-2d`, avant ce lot)

### 2.1 `skills` — 9/1/13 · seul 7/3 (1440) ; 18/1/7 · seul 7/3 (390)

- **État mesuré** : liste en **erreur** (`0 shown · 0 installed`, pastilles `All 0 / My skills 0 /
  Imported 0 / Built-in 0`, `Show All (0)` ; boîte `[242,182,1164,89]`, texte d'erreur
  `rgba(255,100,103,0.9)`, `No matching skills.`). Les 3 `application_seul` (1440 : la boîte, le
  texte, « No matching skills. » ; 390 : idem) et les 7 `apercu_seul` (comptes `My skills 162`,
  `Imported 4`, `Built-in 64` + 4 tuiles d'exemple) en découlent. Les 13 VALEUR sont les comptes
  ramenés à 0 (`13 shown · 230 installed` → `0 shown · 0 installed`, `All 230` → `All 0`, …).
- **Cause** : au montage du panneau, `useSkills(true)` (`reel/ajouts/skills.tsx:126`) lance
  `refresh()` **deux fois** (`skills:list`, second argument omis ⇒ `ACK_TIMEOUT_MS = 8000`,
  `use-skills.ts:184-186`, `emit-ack.ts:17`) **et** `refreshCatalogue()` (`skills:catalogue`, 40 s)
  **et** `refreshModifies()` (25 s). Côté service, `lireSkills` appelle `engineFetch("/api/skills")`
  **sans `timeoutMs`** (`engine-skills.ts:119-127`) : si le moteur répond après 8 s, l'ack est perdu,
  `appliquerListe(null)` fait `setError(true)` **sans** `setLoaded(true)` (`use-skills.ts`), et
  `etatDeLecran` rend `"erreur"` — définitivement (rien ne relit `skills:list`, et `useSkills` est
  monté avec `visible = true` figé). C'est ce qui distingue `c7-2d` de `c7-2c`, où la liste s'était
  chargée (53 skills) : le 5024 affiché est le texte figé de l'état d'erreur de la bibliothèque.
- **Correction (`reel/ajouts/skills.tsx`)** : un `useEffect` pose un `setInterval` de 4 s qui appelle
  `api.refresh()` tant que `api.error` est vrai ; le nettoyage arrête le minuteur dès que la liste a
  répondu (ou au démontage). Un `setTimeout` simple ne se serait pas réarmé : `setError(true)` sur un
  état déjà vrai ne relance pas de rendu, donc pas d'effet.
- **Ce qui reste après correction (données, pas défaut)** :
  - TEXTE 1 : `13 shown · 230 installed` (aperçu) / `53 shown · 53 installed` (réel).
  - VALEUR : `All 230`/`All 53`, `My skills 162`/`My skills 1`, `Imported 4`/`Imported 5`,
    `Built-in 64`/`Built-in 47`, `Show All (230)`/`Show All (53)`.
  - FORME : les décalages de largeur/position de voisins de même texte (`·`, `TOPIC`, `All topics`,
    y des tuiles et des titres `Imported`/`Built-in`) provoqués par ces libellés plus courts/longs
    et par les 4 tuiles d'exemple absentes du réel (régime `c7-2c` : 11 FORME à 1440, 13 à 390,
    tous de cette famille ; même liste). Les largeurs −10 px à 390 (`boîte`, `Search settings`,
    `Skills`) étaient la barre de défilement : avec la liste chargée, le contenu réel dépasse 844 px
    comme l'aperçu (1011 px) → les deux cadres font 380.
  - `Updates` sans annotation (aperçu : `Updates 1 available`) : la lecture `skills:updates`
    (garde 40 s, `use-skills.ts:305`) n'avait pas répondu dans `c7-2c` ; la valeur réelle s'affiche
    dès qu'elle arrive (`Up to date` ou `N available`, `index.tsx:128-137`). Donnée.

### 2.2 `skills-catalog` — 4/1/9 · seul 0/16 (1440) ; 10/1/9 · seul 0/16 (390)

- **`application_seul` (16 = 8 lignes × boîte + contrôle)** : le réel liste les **12** vedettes de
  `skills:catalogue` (`1password Official` … `ascii-art Official`, y = 180,5 … 664,5) ; l'aperçu
  n'en avait que **4** (`notion`, `obsidian`, `himalaya`, `google-workspace`, jusqu'à y = 312,5).
  Les 8 lignes en trop poussaient la note (d'où les 4 FORME `y +352` à 1440) et, à 390, faisaient
  dépasser 844 px au réel seul (page 976 px, barre de défilement → 10 FORME `largeur −10`).
  **Tranché : l'aperçu gagne les 8 entrées** (`donnees-ajouts.ts`, `CATALOGUE_SKILLS` : 12 entrées,
  dans son style, aucun nom déjà dans `SKILLS_INSTALLES`) — même longueur des deux côtés, et aucune
  perte de donnée réelle. À 1440 : aperçu 741 px < 820 (pas de barre), réel idem ; à 390 : les deux
  976 px, cadre 380. Résultat attendu : FORME 0, `seul` 0/0, 12 VALEUR (noms/sources réels ≠ exemples).
- **TEXTE 1** : `107,255 skills in the catalog` (aperçu) / `12 skills featured · 9 sources` (réel).
  **Correction (`reel/ajouts/skills-ecrans.tsx`)** : la note réelle prend la phrase de l'aperçu —
  `12 skills in the catalog` (`pluriel(vedettes.length, "skill")`, où `vedettes = catalogue.featured`).
  Le TEXTE subsiste sur le **nombre** seul : 107 255 est le total de l'index du moteur, que
  `SkillCatalogResult` ne relaie pas (`shared/chat-protocol.ts:600-625` — `sources`, `indexAvailable`,
  `featured`, `installed`). Voir §7 pour la proposition à un seul champ.

### 2.3 `providers` — 12/1/20 · seul 4/0 (1440) ; 13/1/16 · seul 4/0 (390)

- **`apercu_seul` (les 4, identiques aux deux tailles)** : `OpenRouter 3 keys · 12 models`,
  `Z.AI 1 key · 4 models`, le titre `SERVICES`, le titre `LOCAL MODELS`. Le réel a 4 fournisseurs
  (`z.ai Coding Plan 2 keys · 13 models`, `opencode 1 key · 63 models`, `OpenRouter 1 key · 46 models`,
  `Z.AI (GLM) 1 key · 15 models`), 0 service, 0 modèle local. L'aperçu apparie ses tuiles par
  position : ses 2 premières tuiles n'ont pas de jumelle de même texte (les deux premières tuiles
  réelles, différemment libellées, ont consommé les autres), `SERVICES` n'a pas de section vide à
  masquer côté réel (`SectionsTuiles` ne rend pas un groupe vide) et `LOCAL MODELS` non plus
  (`modelesLocaux: () => null`, `reel/ajouts/providers.tsx`). **Donnée** : rien à corriger.
- **FORME (12/13)** : largeur de `8 shown · 68 in total` / `10 shown · 71 in total` ; `All 68` /
  `All 71` ; les 4 tuiles jumelées porte/état (aperçu `NVIDIA Key rejected` grisé contre réel
  `OpenRouter` connecté, etc.) ; le y de `WEB CHATS` (−125,5 : l'aperçu a une section `SERVICES` de
  2 tuiles que le réel n'a pas). Tous les textes diffèrent (VALEUR) ou découlent d'une section
  absente (donnée). Aucun défaut de dessin.
- **TEXTE 1** : le compte de l'en-tête (`10 shown · 71 in total` / `8 shown · 68 in total`). Donnée.

### 2.4 `providers-add` — 0/1/3 · seul 0/0 (les deux tailles)

- TEXTE 1 : `On your machine — no key needed.` (aperçu, `Ollama`) / `The Nemotron models, with an
  NVIDIA developer account.` (réel, `NVIDIA`). VALEUR : `Ollama`/`NVIDIA`, l'adresse
  (`http://localhost:11434/v1` / `https://integrate.api.nvidia.com/v1`). Même h1, mêmes radios
  `Provider`/`Service`, bouton `Add` à l'identique. Voir §5 : **pas un défaut**.

### 2.5 `providers-fiche-premiere` — 22/9/16 · seul 6/0 (1440) ; 24/9/16 · seul 6/0 (390)

- **Le décalage de sujet** : aperçu = fiche d'exemple `OpenRouter` (3 clés : `Personal`, `Work`,
  `Trial`), réel = premier fournisseur réel `z.ai Coding Plan` (2 clés : `Clé`, `origin` ; 13
  modèles). Les 6 `apercu_seul` sont la 3e clé (`boite`, `sk-••••••••7f2a`, `Personal`,
  `12 models — account active`, `Test`, `Remove key "Personal"`) — une clé en moins d'où les
  deltas `[0, 0, 0, −44]` et `[0, −44, 0, 0]` en 1440 (`−53,5` / `[0, 23, 0, -76]` en 390, le
  résumé passant sur 2 lignes). Donnée.
- **TEXTE 9** : `OpenRouter`/`z.ai Coding Plan`, le résumé, les masques, `Work`/`Clé`, `Trial`/`origin`,
  `12 models`/`13 models`, et les libellés d'état en français (§4). Donnée (sauf le français : §4).
- **Couleur d'état — tranché par l'aperçu : rouge.** L'aperçu réserve le rouge à l'alarme :
  `COULEUR_CLE` (`explorateur-providers.tsx:171-176`) rend `text-muted-foreground` pour `ok`,
  `text-hermes-strong` pour `a-tester` (l'action) et `text-destructive` pour `erreur` et `epuisee` ;
  `COULEUR_EXCEPTION` (l.166-167) donne `erreur: "text-destructive"`, `action: "text-hermes-strong"` ;
  `alarmeProviders` (`donnees-providers.ts:517-523`) allume le point du rail dès qu'une clé n'est pas
  `ok` (`cleAttendue = cle.etat !== "ok"`, l.514). Le réel suit déjà cette règle : la partielle passe
  `etat: ETAT_CLE[cle.status]` (`reel/ajouts/providers.tsx:53-58` : `ok`, `error → erreur`,
  `exhausted → epuisee`, `untested → a-tester`) et l'état d'un fournisseur vient de `etatProvider` →
  `etatPorteCles` → `exception: "erreur"` (`providers-objets.ts`). Les 2
  FORME « couleur » mesurés opposent la clé 1 de l'aperçu (valide, grise) à la clé 1 réelle
  (`clé valide — solde insuffisant…`, rouge) et la clé 2 de l'aperçu (quota épuisé, rouge) à la clé 2
  réelle (valide, grise) : c'est l'**ordre des clés** dans les données, pas la couleur. **Aucun
  changement.**
- TEXTE `12 models`/`13 models` : compte réel (`modelCount` relu / `13 modèles` du `statusLabel`).

### 2.6 `skills-fiche-premiere` — absent en `c7-2d` (application : porte absente), 37/0 et 25/0 `apercu_seul`

Voir §3. Régime attendu (dernière mesure où la porte s'ouvrait, `c7-2c`) : 7/6/2 · seul 2/1 (1440),
21/6/2 · seul 2/1 (390) — nom, résumé, sujet, dossier, utilisations et taille du texte diffèrent
(`resume-de-reunion` contre `browser-games`), l'état `Enabled` et les gestes sont identiques.

## 3. La porte `skills-fiche-premiere` : identifiant attendu et cause réelle

- **Attendu par la table** (`appariement-mesure.py:511-512`, lecture seule) :
  `{"porte": {"premier_fiche": "porte-skills:fiche:"}}` — la première porte dont l'`id` commence par
  `porte-skills:fiche:`.
- **Rendu par l'application** : `explorateur-skills.tsx:321`, dans la bibliothèque commune aux deux
  côtés : `id={`porte-skills:fiche:${skill.nom}`}`. La table est **juste** ; rien à changer dans
  l'outil.
- **Cause** : la partielle ne rend cette porte que s'il existe des tuiles ; en `c7-2d` la liste était
  en erreur (§2.1), donc zéro tuile, zéro porte. Le correctif de relecture (§2.1) la rétablit : la
  grille réelle (53 skills) rend ses portes `porte-skills:fiche:revue-de-code`, etc. La fiche réelle
  passe par `ecranSkillReel` (`reel/ajouts/skills-ecrans.tsx:345-378`), qui monte la `FicheSkill` de
  l'aperçu avec `ctx.source` (texte lu par `skills:content`, bascule `skills:toggle`, désinstallation
  `skills:uninstall`).

## 4. Le français du service à l'affichage — table proposée (NON appliquée)

Ces textes viennent du catalogue du service (`mini-services/hermes-chat/providers.ts` :
`tagline`, `statusLabel`) et sont testés tels quels par `scripts/test-providers-quota.ts` (12/12) et
`test-providers-zai-coding.ts` (28 OK). **Ne pas les changer dans le service.** La traduction se
ferait à l'affichage, dans `reel/ajouts/providers.tsx`, par une table fermée (et non par une
traduction libre) :

| Texte du service (FR) | Affichage (EN) |
| --- | --- |
| `clés créées dans la section « Coding Plan » du tableau de bord z.ai` | `Keys created in the “Coding Plan” section of the z.ai dashboard` |
| `modèles GLM — clés de la section « API Keys », solde rechargeable` | `GLM models — keys from the “API Keys” section, prepaid balance` |
| `des dizaines de modèles sous un seul compte (Console opencode)` | `Dozens of models under a single account (opencode Console)` |
| `des centaines de modèles sous un même compte` | `Hundreds of models under one account` |
| `modèles Claude` | `Claude models` |
| `clé valide — solde insuffisant, rechargez le compte` | `valid key — insufficient balance, top up the account` |
| `clé valide — solde insuffisant (recharge requise)` | `valid key — insufficient balance (top-up required)` |
| `clé valide — quota gratuit épuisé (abonnement requis)` | `valid key — free quota exhausted (subscription required)` |
| `N modèles (Coding Plan) — compte actif` | `N models (Coding Plan) — account active` |
| `N modèles — compte actif` | `N models — account active` |

Forme applicable : `motsDeLaCle` et la `tagline` passent par `enAnglais(texte)` (table exacte, puis
`/^(\d+) modèles \(Coding Plan\) — compte actif$/` → `$1 models (Coding Plan) — account active`,
`/^(\d+) modèles — compte actif$/` → `$1 models — account active`, `/^(\d+) modèles$/` →
`$1 models`) ; tout texte inconnu reste tel quel. **Non fait** : c'est une décision de contenu (le
reste de l'application affiche ces mêmes libellés dans les autres surfaces `use-providers`), à
trancher pour tout le vocabulaire d'un coup. Signalé.

## 5. `providers-add` : pourquoi ce n'est pas corrigé

Le sujet du formulaire vient de `premierAbsent(etat)` (`explorateur-providers.tsx:1835`) : la
première entrée de `CATALOGUE` que `avisAjout(...).dejaLa === false`. `dejaListe` (l.1814) compare
les noms de `objetsProviders(etat)` (fournisseurs, services, **et chats**). Aperçu : OpenRouter,
Z.AI et NVIDIA sont déjà là → `Ollama` (sans clé). Réel : OpenRouter et Z.AI (par le chat `z.ai`,
même nom sans casse) sont comptés, NVIDIA ne l'est pas → `NVIDIA`. Même règle, deux listes
différentes : **donnée**, pas défaut de dessin. Le TEXTE 1 et les 2 VALEUR (indice + adresse) en
découlent. Quirk noté (non changé) : sans le chat `z.ai`, le réel choisirait `Z.AI`, alors que la
liste réelle contient déjà `Z.AI (GLM)` (même service, autre nom) — un vrai correctif demanderait
des alias de noms dans `dejaListe`, hors sujet ici.

## 6. Ce que ce lot change

| Fichier | Changement |
| --- | --- |
| `src/components/settings/reel/ajouts/skills.tsx` | Relecture de la liste toutes les 4 s tant que `api.error` est vrai (`setInterval`, arrêté dès la réponse) : l'état `erreur` n'est plus définitif ; la porte `porte-skills:fiche:` revient avec les tuiles. |
| `src/components/settings/reel/ajouts/skills-ecrans.tsx` | Note du catalogue réelle : « N skills in the catalog » (phrase de l'aperçu, N = `catalogue.featured.length`, 12 le 27/12) au lieu de « N skills featured · M sources ». |
| `src/app/parametres-apercu/donnees-ajouts.ts` | `CATALOGUE_SKILLS` : 4 → **12** entrées d'exemple (style de l'aperçu, noms non installés), pour la même longueur que les 12 vedettes réelles. **Aperçu modifié : oui.** |

Aucun autre fichier touché. `explorateur-providers.tsx`, `donnees-providers.ts`,
`donnees-acces-outils.ts`, `donnees-types.ts`, `etat-source.ts`, `providers.tsx`, `index.tsx`,
`outils.tsx` : inchangés.

## 7. Restants / à bâtir

1. **TEXTE du catalogue (nombre)** : `107,255 skills in the catalog` (aperçu) contre `12 skills in
   the catalog` (réel). Pour aligner sans inventer : relayer le total de l'index du moteur dans
   `SkillCatalogResult` (`mini-services/hermes-chat/shared/chat-protocol.ts`, `engine-skills.ts:230`
   `lireCatalogue` — ce que `GET /api/skills/hub/sources` donne comme total, ou la somme des
   `source_counts` de `skills:recherche`) puis formater en anglais (`Intl.NumberFormat("en-US")`).
   Hors périmètre de ce lot (service).
2. **Le chien de garde de 8 s sur `skills:list`** : le vrai correctif est à la source — donner un
   `timeoutMs` à `lireSkills` (`engine-skills.ts:119-127`) ou un délai d'ack aligné dans
   `use-skills.ts:184-186` (8 s par défaut alors que la lecture est sans plafond), et ne pas lancer
   la lecture réseau du catalogue en même temps que la liste. Hors périmètre (hooks, service). La
   relecture de ce lot rend le symptôme invisible.
3. **Français du service** : table §4, non appliquée.
4. **`scripts/qa-v24-dom.ts:184`** : attend encore « Voice — dictation and read-aloud » dans l'aperçu
   (retiré au lot 4d) — test ancien, signalé, non modifié.
5. **FORME restants des vues Skills et Providers** : tous de la donnée (comptes réels plus courts,
   tuiles/services/modèles locaux absents, clé en moins dans la fiche). Aucun défaut de dessin
   identifié après ce lot.

## 8. Contrôles et chiffres (sorties réelles, après la dernière modification)

Hôte : Windows, bash MSYS, `bun 1.4.4` (`/f/hermes_web/tools/bun/bun-windows-x64`), `tsc 5.9.3`.

```
== tsc tsconfig.json
exit=0
== tsc scripts/tsconfig.json
exit=0
== tsc mini-services/hermes-chat/tsconfig.json
exit=0
== eslint (skills.tsx, skills-ecrans.tsx, donnees-ajouts.ts)
eslint exit=0
```

```
bun scripts/test-source-guards.ts
OK  pool : les deux surfaces sont des bases connues

Gardes de source : 0 échec
guards exit=0
```

```
bun scripts/test-outils-extensions.ts
32 passé(s), 0 échec(s)
exit=0

bun scripts/test-providers-quota.ts
QA 12/12 : le bouton « Tester » dit désormais la vérité.   (35 OK, 0 ÉCHEC)
exit=0

bun scripts/test-providers-opencode.ts
TOUS LES TESTS PASSENT   (26 OK, 0 ÉCHEC)
exit=0

bun scripts/test-providers-wallets.ts
TOUS LES TESTS PASSENT   (50 OK, 0 ÉCHEC)
exit=0

bun scripts/test-providers-zai-coding.ts
TOUS LES TESTS PASSENT   (28 OK, 0 ÉCHEC)
exit=0

bun scripts/test-providers-flow.ts
Connexion impossible au service (port 3003) : Jeton de service invalide ou manquant
exit=1   — test E2E contre la pile vive (interdite ici : ni relance, ni pile) ; non concluant.
```

- `scripts/test-skills*.ts` : **aucun fichier** de ce nom dans `scripts/` (test du périmètre : néant).
- Fins de ligne des trois fichiers touchés : **CRLF** (vérifié octet par octet : 142/142,
  382/382, 581/581 lignes, 0 `\n` seul).
- Aucun navigateur, aucun build, aucune relance, aucune écriture hors des trois fichiers ci-dessus,
  outil de mesure non modifié, `qa-v24-dom.ts` non modifié, aucun secret recopié.

## 9. Non fait

- Pas de re-mesure (interdite sans navigateur) : les chiffres « après » du §2 sont déduits de la
  géométrie de l'aperçu et du code ; à confirmer par la prochaine mesure `c7-2e`.
- Non appliqué : traduction à l'affichage (§4), `timeoutMs` sur `lireSkills` et alignement de
  `use-skills.ts` (§7.2), alias de noms dans `dejaListe` (§5), champ `total` du catalogue (§7.1).
- Non modifiés : `scripts/qa-v24-dom.ts` (ligne 184 obsolète, signalée), `scripts/test-providers-flow.ts`
  (E2E, non exécutable ici), `appariement-mesure.py`.
