# Dettes 2 et 3 du chantier 7 — total du catalogue de skills et plafond de `lireSkills`

Date : 27/12/2026. Périmètre : `mini-services/hermes-chat/engine-skills.ts`,
`src/hooks/use-skills.ts` (et, en lecture seule, `hermes-agent/` et
`src/app/parametres-apercu/`). Aucun commit, aucune relance, aucun build.

## 1. Fichiers modifiés

| Fichier | Changement |
| --- | --- |
| `mini-services/hermes-chat/engine-skills.ts` | Constante `LISTE_MS = 15_000` (l.83, voisine de `LENT_MS` / `DUREE_MAX_MS`) et `lireSkills` la passe à `engineFetch` : `{ timeoutMs: LISTE_MS }` (l.126). |
| `src/hooks/use-skills.ts` | Constante `LISTE = 20_000` (l.37, voisine de `LENT` / `COMMANDE`) ; `refresh` passe `LISTE` à `appel("skills:list", undefined, LISTE)` (l.191) et **rend sa promesse** ; l'effet `visible` (l.233-245) lance le catalogue et les fournis modifiés dans le `.then` de la liste au lieu du même tour. Commentaires des l.155-157 et 233-238 mis à jour. |
| `docs/parametres-appariement/rapports/dettes-a-catalogue-skills.md` | Ce rapport. |

**Intacts** : `mini-services/hermes-chat/shared/chat-protocol.ts`,
`handlers/skills.ts`, `src/components/settings/reel/ajouts/skills-ecrans.tsx`,
`src/components/settings/reel/ajouts/skills.tsx`, et tout le reste.

## 2. Dette 3 — plafond de `lireSkills` et acquittement de `skills:list`

### Ce qui se passait

- `engineFetch` (`engine-providers.ts:68,91`) borne chaque requête par `TIMEOUT_MS = 8000` quand
  `timeoutMs` est omis ; `lireSkills` l'omettait : la lecture de `GET /api/skills` était coupée à
  8 s par le service.
- Côté écran, `appel("skills:list")` n'avait aucun délai : `emitAck` retombait sur
  `ACK_TIMEOUT_MS = 8000` (`src/lib/emit-ack.ts:19`).
- Les deux chiens de garde expiraient donc au même instant : le hook rendait `null`, `appliquerListe`
  posait `error = true`, l'écran affichait « erreur » même si le moteur répondait à 9 s.
- Concurrence vérifiée : l'effet `visible` appelait `refresh()`, `refreshCatalogue()` et
  `refreshModifies()` dans le même tour — la lecture du catalogue (réseau chez le moteur, 3 à 15 s)
  partait donc **en même temps** que `skills:list`, comme le signalait le lot 4e (§7.2).

### Ce qui est fait

- `LISTE_MS = 15_000` : plafond nommé pour la liste (au-dessus du défaut de 8 s d'`engineFetch`,
  sous le délai d'acquittement du hook). Le service rend désormais sa cause
  (`le moteur n'a pas répondu dans le délai`) au lieu d'abandonner en silence.
- `LISTE = 20_000` dans `use-skills.ts` : délai d'acquittement = 15 s du service + 5 s de marge
  (aller-retour socket). **Une lecture de 8 à 15 s n'est plus une erreur.**
- Le catalogue et les fournis modifiés partent **après** l'acquittement de la liste
  (`void refresh().then(...)`) : ils ne retardent plus la réponse de `skills:list`.
  `refresh` ne rejette jamais (`emitAck` résout `null` au pire), le `.then` s'exécute donc toujours.
- Relecture conservée telle quelle : `reel/ajouts/skills.tsx:64-70` pose toujours un `setInterval`
  de 4 s tant que `api.error` est vrai (fichier non modifié) ; `refresh` reste exposé et appelé
  par `connect` (l.224) et par cet intervalle.

### Effet à l'écran

- Rien de nouveau quand tout va vite : la grille s'affiche comme avant, le catalogue arrive juste
  après (décalage d'un aller-retour, invisible).
- Moteur lent (8 à 15 s) : la liste s'affiche au lieu de passer en erreur, puis de se relire.
- Moteur muet : l'erreur arrive au bout de 20 s (au lieu de 8 s) et la relecture toutes les 4 s
  reste le filet, comme avant.

## 3. Dette 2 — total du catalogue : NON FAITE, aucune source vérifiable chez le moteur

Je n'invente aucun nombre. Ce qui a été lu, dans le clone `hermes-agent/` du dépôt (commit
`0f602c5f6f`, 2026-11-22 — celui que cite l'en-tête d'`engine-skills.ts`) :

| Chemin lu | Ce que la route rend | Total ? |
| --- | --- | --- |
| `hermes-agent/hermes_cli/web_routers/skills.py:165-200` — `GET /api/skills/hub/sources` (`list_skills_hub_sources`) | `{"sources": [...], "index_available": bool, "featured": [≤ 12 entrées], "installed": {...}}` ; `featured` = `src.search("", limit=12)` sur l'index (l.187-188) | **aucun champ total** ; une entrée de `sources` = `id`, `label`, `available`, `rate_limited`, `searchable` seulement |
| `hermes-agent/hermes_cli/web_routers/skills.py:203-233` — `GET /api/skills/hub/search` | `{"results", "source_counts", "timed_out", "installed"}` ; requête vide → `{"results": [], "source_counts": {}}` (l.208-209) ; `source_counts[sid] = len(results)` après la limite par source (`tools/skills_hub_search.py:208`) | des **comptes de résultats** pour une requête, plafonnés — pas un total de catalogue ; inutilisable sans requête |
| `hermes-agent/hermes_cli/web_routers/skills.py:141-162` — `GET /api/skills/hub/official` | `{"skills": [...]}` du catalogue `optional-skills/` embarqué (scan local) | autre catalogue que l'index (pas les 107 255), donc pas le total cherché |
| `hermes-agent/tools/skills_hub_official.py:294-343` — source `hermes-index` | l'index JSON a bien une liste `"skills"` (`_load_hermes_index`, `tools/skills_hub_search.py:68`) mais `is_available` ne dit que « non vide » et `search("", limit)` renvoie un extrait | `len(index["skills"])` existe **en interne**, n'est exposé par aucune route |
| `hermes-agent/apps/desktop/src/types/hermes.ts:1775-1780` — type amont `SkillHubSourcesResponse` | `sources`, `index_available`, `featured`, `installed` | le client amont non plus ne reçoit pas de total |

Conclusion : **le moteur n'expose aucun total vérifiable**. Je n'ai donc ajouté aucun champ à
`SkillCatalogResult` (`chat-protocol.ts:607-613`), rien changé dans `lireCatalogue` ni dans
`skills-ecrans.tsx` : la note reste `${pluriel(vedettes.length, "skill")} in the catalog`, soit
`12 skills in the catalog` (12 vedettes le 27/12), face à `107,255 skills in the catalog` dans
l'aperçu (`src/app/parametres-apercu/donnees-ajouts.ts:409`, lu en lecture seule — phrase exacte
confirmée).

Pour clore la dette 2, il faut d'abord une route amont qui compte : p. ex. dans
`list_skills_hub_sources`, `"total": len(src._skills())` pour `hermes-index` (ou `null` quand
l'index est indisponible). Alors seulement : `total: number | null` dans `SkillCatalogResult`,
rempli dans `lireCatalogue`, et la note formatée avec `Intl.NumberFormat("en-US")` —
`"${n} skills in the catalog"` — avec repli sur le compte des vedettes quand `total` est `null`.

## 4. Contrôles (sorties réelles, arbre final)

Hôte : Windows, bash MSYS, `bun 1.4.4` (`/f/hermes_web/tools/bun/bun-windows-x64`), `tsc 5.9.3`.

```
== tsc --noEmit -p tsconfig.json                          exit=0
== tsc --noEmit -p scripts/tsconfig.json                  exit=0
== tsc --noEmit -p mini-services/hermes-chat/tsconfig.json exit=0
== eslint mini-services/hermes-chat/engine-skills.ts src/hooks/use-skills.ts
   (et, en lecture seule) src/components/settings/reel/ajouts/skills.tsx, skills-ecrans.tsx
                                                          exit=0
```

```
bun scripts/test-source-guards.ts
  … (toutes les gardes OK)
  [180] M-8 : aucune émission à ack sans chien de garde (hors sites justifiés)  OK
  Gardes de source : 0 échec
  exit=0

bun scripts/test-settings-registry.ts
  Registre : 0 échec — invariants validés
  exit=0
```

- `scripts/test-skills-*.ts` : **aucun fichier de ce nom** (`ls scripts/test-skills-*.ts` →
  `No such file or directory`). Aucun test unitaire de `use-skills.ts` ni d'`engine-skills.ts`
  ailleurs (`mini-services/hermes-chat/test/` : commandes, engine-providers, hermes-connector-models,
  models, modes, prompts, providers-validate, store-messages, webchat-fiches). Pas de harnais créé.
- Fins de ligne : `engine-skills.ts` 448 lignes LF (0 CRLF), `use-skills.ts` 397 lignes LF
  (0 CRLF), 0 BOM — l'état d'origine sur disque était déjà LF dans ces deux fichiers, il est gardé.
- Preuves textuelles :
  `engine-skills.ts:83 const LISTE_MS = 15_000;`
  `engine-skills.ts:126 const res = await engineFetch(target, "/api/skills", { timeoutMs: LISTE_MS });`
  `use-skills.ts:37 const LISTE = 20_000;`
  `use-skills.ts:191 appel<{ skills?: SkillView[] }>("skills:list", undefined, LISTE).then(...)`
  `use-skills.ts:241 void refresh().then(() => { refreshCatalogue(); refreshModifies(); });`
- L'arbre portait déjà, à l'arrivée, des modifications d'autres agents (`scripts/qa-v24-dom.ts`,
  `src/app/parametres-apercu/etat-hermes.ts`, `src/app/parametres-apercu/page.tsx`) : non touchées.

## 5. Ce qui reste / non fait

- **Dette 2** : non faite, faute de total côté moteur (§3). Le chemin lu et le champ attendu
  (`total`, absent de `GET /api/skills/hub/sources`) sont ci-dessus.
- **Commentaire périmé hors zone** : `src/components/settings/reel/ajouts/skills.tsx:59-62` parle
  encore du « chien de garde de 8 s de `emitAck` » ; le comportement qu'il décrit (relecture 4 s)
  reste vrai, seul le chiffre a vieilli. Fichier hors de ma zone, non modifié.
- **Pas de mesure nouvelle** de la durée réelle de `GET /api/skills` : la pile n'est pas relancée
  ici. `LISTE_MS = 15 000` est un plafond choisi (au-dessus du défaut de 8 s, sous les 20 s du
  hook), pas une mesure.
- **Pas de test rapide du périmètre** : aucun `test-skills-*.ts`, donc rien à lancer (§4).

## 6. Risques

- Catalogue et mises à jour partent désormais après l'acquittement de la liste : si le service ne
  répond pas du tout (socket coupée), ils attendent jusqu'à 20 s avant de partir (pire cas
  ~20 s + 35 s pour `skills:catalogue`). En marche normale la liste acquitte en moins d'une seconde.
- `refresh()` rend maintenant une promesse : aucun appelant ne l'ignorait de façon bloquante
  (`void` explicite ou valeur ignorée) ; `tsc` 0 sur les trois projets et `eslint` 0 le confirment.
- Les deux chiens de garde (15 s service, 20 s hook) restent liés par un commentaire croisé et
  non par un import (le hook et le mini-service sont deux projets séparés) : un changement futur
  de l'un sans l'autre rouvrirait l'écart, de 5 s seulement.
