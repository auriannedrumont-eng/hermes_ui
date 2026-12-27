# Dette 1 du chantier 7 — les textes français du service pour les fournisseurs, traduits à l'affichage

Date : 27/12/2026. Auteur : agent de reprise (dette 1, `BILAN-chantier-7.md` §5 point 1,
table proposée au §4 de `lot-4e-skills-providers.md`).
Décision appliquée : le vocabulaire est traduit **à l'affichage, pour toute l'application**
(l'interface est en anglais) ; le service et les données stockées gardent le français.

## 1. Ce qui est fait

- Un module neuf, `src/lib/providers-anglais.ts` : `enAnglais(texte: string): string`.
  Table **fermée** (52 correspondances exactes FR → EN), puis des expressions régulières pour
  les formes paramétrées ; **tout texte inconnu revient tel quel** (aucune traduction inventée).
  Le module ne traduit que les chaînes du service pour les fournisseurs, pas les libellés
  d'interface. La recherche dans la table passe par `hasOwnProperty` : une étiquette saisie par
  l'utilisatrice (« toString », « constructor »…) ne rencontre pas le prototype de l'objet.
- Application **à l'affichage seulement** : jamais dans `mini-services/**` (inchangé, en lecture
  seule), jamais dans les données stockées (`status_label` en SQLite reste en français, relu et
  traduit à chaque affichage).
- Le service n'a pas été touché : `mini-services/hermes-chat/providers.ts` et
  `providers-wire.ts` sont identiques à `HEAD` ; `data/config.yaml` non touché.

## 2. Table appliquée (FR → EN)

### 2.1 Taglines du catalogue (`KNOWN_PROVIDERS[].tagline`, providers.ts)

| Texte du service (FR) | Affichage (EN) |
| --- | --- |
| clés créées dans la section « Coding Plan » du tableau de bord z.ai | Keys created in the “Coding Plan” section of the z.ai dashboard |
| modèles GLM — clés de la section « API Keys », solde rechargeable | GLM models — keys from the “API Keys” section, prepaid balance |
| l'abonnement OpenCode Go, surface /zen/go/v1 | The OpenCode Go subscription, /zen/go/v1 surface |
| OpenCode Zen, surface /zen/v1 | OpenCode Zen, /zen/v1 surface |
| des dizaines de modèles sous un seul compte (Console opencode) | Dozens of models under a single account (opencode Console) |
| des centaines de modèles sous un même compte | Hundreds of models under one account |
| modèles Claude | Claude models |
| modèles Mistral | Mistral models |
| modèles GPT | GPT models |
| modèles DeepSeek | DeepSeek models |
| inférence très rapide | Very fast inference |
| sur votre machine — aucune clé nécessaire | On your machine — no key needed |
| recherche web | Web search |
| images et vidéo | Images and video |
| vidéo et recherche sur X | Video and search on X |

### 2.2 Libellés du catalogue (`KNOWN_PROVIDERS[].label`, providers.ts)

| Texte du service (FR) | Affichage (EN) |
| --- | --- |
| z.ai — GLM Coding Plan (abonnement) | z.ai — GLM Coding Plan (subscription) |
| z.ai — API standard (paiement au jeton) | z.ai — Standard API (pay per token) |
| opencode Go — abonnement (zen/go) | opencode Go — subscription (zen/go) |
| opencode Zen — recharge à l'usage | opencode Zen — pay-as-you-go top-up |
| opencode — dizaines de modèles sous une seule clé | opencode — dozens of models under a single key |
| OpenRouter — des centaines de modèles | OpenRouter — hundreds of models |
| Anthropic — modèles Claude | Anthropic — Claude models |
| Mistral — modèles Mistral | Mistral — Mistral models |
| OpenAI — modèles GPT | OpenAI — GPT models |
| DeepSeek — modèles DeepSeek | DeepSeek — DeepSeek models |
| Groq — réponses très rapides | Groq — very fast responses |
| Ollama — sur votre machine, sans clé | Ollama — on your machine, no key |
| Tavily — recherche web | Tavily — web search |
| Exa — recherche web | Exa — web search |
| FAL.ai — images et vidéo | FAL.ai — images and video |
| xAI — vidéo et recherche sur X | xAI — video and search on X |

### 2.3 Libellés d'état des clés (`statusLabel`, providers.ts)

Toutes les valeurs réelles, relevées au grep dans le code du service (littéraux et compositions
`clé valide — ${why.short}`, `frModels(...)`, `planLabel`) :

| Texte du service (FR) | Affichage (EN) |
| --- | --- |
| connecté | connected |
| solde insuffisant (recharge requise) | insufficient balance (top-up required) |
| quota gratuit épuisé | free quota exhausted |
| trop de requêtes (réessayez) | too many requests (try again) |
| limite atteinte | limit reached |
| limite atteinte à l'usage | usage limit reached |
| clé valide — solde insuffisant, rechargez le compte | valid key — insufficient balance, top up the account |
| clé valide — solde insuffisant (recharge requise) | valid key — insufficient balance (top-up required) |
| clé valide — quota gratuit épuisé (abonnement requis) | valid key — free quota exhausted (subscription required) |
| clé valide — quota gratuit épuisé | valid key — free quota exhausted |
| clé valide — trop de requêtes (réessayez) | valid key — too many requests (try again) |
| clé valide — limite atteinte | valid key — limit reached |
| clé refusée | key rejected |
| clé refusée à l'usage | key rejected when tested |
| service injoignable (délai dépassé) | service unreachable (timed out) |
| service injoignable | service unreachable |
| adresse refusée : https requis (http admis sur localhost uniquement) | address refused: https required (http on localhost only) |
| adresse de base invalide | invalid base address |
| aucun test connu pour ce fournisseur | no known test for this provider |

Les quatre formes `clé valide — solde insuffisant (recharge requise)`, `clé valide — quota gratuit
épuisé`, `clé valide — trop de requêtes (réessayez)`, `clé valide — limite atteinte` ne sont pas
des littéraux de `providers.ts` : le service les compose à partir de `why.short` (ligne 553,
`statusLabel` préfixé par « clé valide — »). Elles sont dans la table **et** couvertes par la
règle de préfixe ci-dessous.

### 2.4 Clé déjà fournie au moteur (`providers-wire.ts`, `cleDuMoteur`)

| Texte du service (FR) | Affichage (EN) |
| --- | --- |
| clé présente dans le .env du moteur (statusLabel) | key present in the engine's .env |
| Fournie au moteur (label de la clé) | Provided to the engine |
| clé présente (masked, repli sans aperçu) | key present |

### 2.5 Formes paramétrées (expressions régulières)

| Forme du service (FR) | Affichage (EN) |
| --- | --- |
| `N modèle` / `N modèles` (`frModels`) | `N model` / `N models` |
| `N modèles (Coding Plan)` | `N models (Coding Plan)` |
| `N modèles — compte actif` | `N models — account active` |
| `N modèles (Coding Plan) — compte actif` | `N models (Coding Plan) — account active` |
| `réponse inattendue (HTTP N)` | `unexpected response (HTTP N)` |
| `réponse inattendue (code N)` | `unexpected response (code N)` |
| `clé valide — <raison>` | `valid key — <raison traduite par la même table>` ; un corps d'erreur du fournisseur reste tel quel après le préfixe |

Singulier : `1 modèle` → `1 model` (le service accorde déjà son « s » français ; l'anglais suit).
Un texte inconnu (corps d'erreur du fournisseur, masque `sk-••••••••7f2a`, étiquette saisie par
l'utilisatrice) revient **inchangé**.

## 3. Où la traduction s'applique (surfaces)

Vérifié au grep sur `src/` hors `src/app/parametres-apercu/` (déjà en anglais, non touché) :

| Surface | Ce qui est traduit | État |
| --- | --- | --- |
| `src/hooks/use-providers.ts:370` `keyStatusLabel` | `statusLabel` du service (`enAnglais`) | **modifié** |
| `src/components/settings/providers-objets.ts:243` `motsDeLaCle` | délègue à `keyStatusLabel` : couvert sans changement de code | commentaire seul |
| `src/components/settings/providers-upload.tsx` l.224, 235, 392, 394, 427, 486, 623-625 | `entree.label` (sélecteur, liste du parcours, en-tête du pas 2, pas 3, note de fin) et `entree.tagline` (l.235, 394, 427) | **modifié** |
| `src/components/settings/reel/ajouts/providers.tsx` l.185, 206-207, 226 | `catalogue?.tagline` → `resume` de la tuile / de la fiche ; `cle.label` → `etiquette` ; `cle.masked` → `masquee` ; `res.key?.label` → note d'ajout | **modifié** |

Aucune autre surface : `grep` de `statusLabel`, `tagline`, `keyStatusLabel`, `motsDeLaCle`,
`entree.label`, `.catalog` dans `src/` (hors aperçu) ne donne qu'une occurrence de `statusLabel`
affichée, dans `motsDeLaCle`, et les seules `tagline`/`label` du catalogue sont celles listées
ci-dessus. `test.detail` (corps d'erreur du fournisseur) n'est pas traduit : ce n'est pas une
chaîne française du service.

**Constat à signaler** : `src/components/settings/providers-upload.tsx` n'est importé par aucun
module de `src/` (`grep -rn "providers-upload" src` : vide ; l'écran réel « Add provider or
service » et le parcours guidé sont ceux de la bibliothèque, `explorateur-providers.tsx`). Le
fichier est traduit quand même (demande explicite), sans effet visible aujourd'hui.

## 4. Fichiers créés / modifiés

| Fichier | Changement | Fin de ligne |
| --- | --- | --- |
| `src/lib/providers-anglais.ts` | **NOUVEAU** : table fermée (52 entrées) + formes paramétrées, `enAnglais` | CRLF, sans BOM |
| `src/hooks/use-providers.ts` | import `enAnglais` ; `keyStatusLabel` traduit `statusLabel` | CRLF conservé |
| `src/components/settings/providers-upload.tsx` | import `enAnglais` ; `label` et `tagline` du catalogue traduits aux 7 points d'affichage | LF conservé |
| `src/components/settings/reel/ajouts/providers.tsx` | import `enAnglais` ; `resume` (tagline), `etiquette` (label), `masquee` (masked), note d'ajout | CRLF conservés |
| `src/components/settings/providers-objets.ts` | commentaire de traçabilité sur `motsDeLaCle` (aucun code) | LF conservé |
| `docs/parametres-appariement/rapports/dettes-b-providers-anglais.md` | ce rapport | CRLF |

Aucun autre fichier touché. Non modifiés : `src/app/parametres-apercu/**`, `mini-services/**`,
`scripts/qa-v24-dom.ts`, `engine-skills.ts`, `chat-protocol.ts`, `use-skills.ts`,
`skills-ecrans.tsx`, `FORK.md`, `BILAN-chantier-7.md`, `data/config.yaml`.

## 5. Contrôles (sorties réelles)

Hôte : Windows, bash MSYS, `bun 1.4.4` (`/f/hermes_web/tools/bun/bun-windows-x64`), `tsc 5.9.3`.

```
== tsc tsconfig.json
exit=0
== tsc scripts/tsconfig.json
exit=0
== tsc mini-services/hermes-chat/tsconfig.json
exit=0
== eslint src/lib/providers-anglais.ts src/hooks/use-providers.ts src/components/settings/providers-upload.tsx src/components/settings/providers-objets.ts src/components/settings/reel/ajouts/providers.tsx
F:\hermes_web\src\hooks\use-providers.ts
  142:6  warning  React Hook useCallback has missing dependencies: 'setCatalogIfChanged', 'setExtensionsIfChanged', and 'setProvidersIfChanged'. ...
  162:6  warning  React Hook useEffect has missing dependencies: 'setExtensionsIfChanged' and 'setProvidersIfChanged'. ...
✖ 2 problems (0 errors, 2 warnings)   (avertissements préexistants, lignes non touchées)
eslint exit=0
```

```
bun scripts/test-source-guards.ts
Gardes de source : 0 échec          exit=0

bun scripts/test-settings-registry.ts
Registre : 0 échec — invariants validés          exit=0

bun scripts/test-providers-quota.ts
QA 12/12 : le bouton « Tester » dit désormais la vérité.   (35 OK, 0 ÉCHEC)   exit=0

bun scripts/test-providers-zai-coding.ts
TOUS LES TESTS PASSENT   (28 OK, 0 ÉCHEC)   exit=0

bun scripts/test-providers-opencode.ts
TOUS LES TESTS PASSENT   (26 OK, 0 ÉCHEC)   exit=0

bun scripts/test-providers-wallets.ts
TOUS LES TESTS PASSENT   (50 OK, 0 ÉCHEC)   exit=0

bun scripts/test-outils-extensions.ts
32 passé(s), 0 échec(s)          exit=0

bun scripts/test-429-reasons.ts   (hors liste, lancé en plus : il lit « compte actif » du service)
TOUS LES TESTS PASSENT          exit=0
```

Vérification du module (script jetable, supprimé depuis) : 52 clés de table, 0 doublon, les 4
seules clés non littérales dans `providers.ts` sont les 4 formes composées `clé valide — …` ;
46 textes réels + 8 formes paramétrées + cas limites (`1 modèle`, corps fournisseur, texte
inconnu, masque) rendent tous la valeur attendue ; aucun texte réel ne reste en français.

`scripts/test-providers-flow.ts` (E2E) : `Connexion impossible au service (port 3003) : Jeton de
service invalide ou manquant`, `exit=1` — pile vive interdite ici, non concluant.

Aucun test unitaire d'affichage n'attend le français : `grep` de `providers-objets`,
`use-providers`, `keyStatusLabel`, `motsDeLaCle`, `providers-upload`, `reel/ajouts/providers`,
`enAnglais` dans `scripts/` : rien (les tests `test-providers-*` testent le service, inchangé, et
restent verts). `scripts/qa-v24-dom.ts` (non modifiable, non lancé : navigateur) n'attend aucun
libellé français de fournisseur (sa ligne 186 attend « Web search » en anglais pour l'outil).

Fins de ligne (octet par octet) : `providers-anglais.ts` 131 CRLF / 131 LF ; `use-providers.ts`
375 CRLF / 375 LF ; `providers-upload.tsx` 0 CRLF / 633 LF ; `reel/ajouts/providers.tsx` 517 CRLF
/ 517 LF ; `providers-objets.ts` 0 CRLF / 245 LF ; aucun BOM, aucun `\r` seul.

## 6. Non fait

- Aperçu `src/app/parametres-apercu/**` : non touché (déjà en anglais), conformément à la consigne.
- Service `mini-services/**` : non touché (les textes restent en français, les tests du service
  les vérifient).
- Données stockées : non migrées (`status_label` en SQLite reste en français ; il est traduit à
  l'affichage). Aucun changement des données d'exemple.
- Pas de re-mesure navigateur (interdite ici) : l'effet à l'écran est déduit du code ; les textes
  de l'application devraient se rapprocher de l'aperçu sur `providers-fiche-premiere` (libellés
  d'état) et `providers-add` (tagline).
- `scripts/test-providers-flow.ts` (E2E, pile vive) : non lancé.
- Les libellés d'autres objets du service (comptes, chats du web, connecteurs, artefacts) ne sont
  pas concernés par ce module ; ils restent hors périmètre.

## 7. Risques et points à savoir

1. **Texte jamais traduit si le service change de formulation** : la table est fermée, un nouveau
   libellé du service s'affichera en français tel quel. C'est le comportement voulu (pas de
   traduction inventée) ; il faudra compléter la table si `providers.ts` bouge.
2. **Préfixe `clé valide — `** : le préfixe est traduit et la raison passe par la même table ; un
   corps d'erreur du fournisseur (70 % des cas réels d'`explainQuotaError`) reste dans sa langue
   d'origine après `valid key — `. Comportement honnête, mais un message mixte anglais/fournisseur
   subsiste dans ce cas.
3. **`masked = "clé présente"` et `label = "Fournie au moteur"`** (clé du `.env` du moteur,
   `providers-wire.ts`) : traduits par correspondance exacte. Une étiquette saisie par
   l'utilisatrice qui vaudrait exactement l'un de ces textes serait traduite aussi — cas
   négligeable, mais c'est le prix d'une table exacte sur `label`.
4. **Accord singulier/pluriel** : `1 modèle` → `1 model` ; la règle regarde le chiffre, comme le
   service (`n > 1`). Un `0 modèle` (jamais produit par `frModels` avec n=0 réel) donnerait
   `0 models`.
5. **`keyStatusLabel`** sert aussi aux tuiles (`etatPorteCles`) et aux notes de test : toutes les
   surfaces qui passent par lui sont couvertes d'un coup ; aucune ne compare ces mots entre eux.
6. Avertissements eslint de `use-providers.ts` (lignes 142 et 162) : préexistants, hors périmètre.
