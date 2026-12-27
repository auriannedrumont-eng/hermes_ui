# Lot 4b — la grille Providers réelle

**État : livré.** La grille de Providers de l'aperçu (`src/app/parametres-apercu/explorateur-providers.tsx`, `GrilleProviders`) est montée par le panneau réel sur une source qui lit `useProviders`, `useWebchat` et `useComptes`. L'écran ne change pas ; seule la source est réelle. La démonstration `/parametres-apercu` rend comme avant (source absente → tables d'exemple).

## 1. Fichiers créés / modifiés

Créés :
- `src/components/settings/reel/ajouts/providers.tsx` — 519 lignes. `useSourceProviders(api, webchat, comptes, moteurEteint): SourceProviders` et `GrilleProvidersReelle({ porteVers, confirmer, moteurEteint }: OutilsGrille)`. Aucun markup recopié : il importe `GrilleProviders` de la bibliothèque. CRLF, comme `skills.tsx`.
- `docs/parametres-appariement/rapports/lot-4b-providers.md` — ce rapport.

Modifiés :
- `src/components/settings/reel/ajouts/index.ts` — 32 lignes. `grilles: { skills: GrilleSkillsReelle, providers: GrilleProvidersReelle }` ; entrée de données `PROVIDERS` (`id: "providers"`, `titre: "Providers"`, vide : ni pli, ni écran) ; `titreDeEntree` connaît `providers` ; `moteurEteint` vrai pour `providers` quand `!donnees.engineGateway`.
- `src/app/parametres-apercu/explorateur-providers.tsx` — 2 250 lignes, additif seulement :
  - `SourceProviders` : `changerStrategie` rend `string | Promise<string> | void` (l. 106) ; `enregistrerAdresse` / `remettreAdresse` rendent `string | Promise<string>` (l. 111-112) ; `reessayer` / `reessierComptes` rendent `string | Promise<string>` (l. 149-150). Défaut inchangé : la démo rend ses chaînes en synchrone, `void` pour la stratégie.
  - Les appelants passent par `dire` (déjà voisin du type) : l. 538-539 (`surReessai`, `surReessaiComptes`), l. 1170 (Entrée dans le champ Address), l. 1180-1181 (`surEnregistrement`, `surParDefaut`), l. 1303-1309 (`changerStrategie` : la note n'est dite que si la source en rend une).
  - `Modeles` (l. 1228) : la ligne des noms ne se dessine que si `objet.modeles.length > 0` — le service ne donne que le compte ; la démo a toujours des noms, son rendu ne bouge pas.
- `src/app/parametres-apercu/donnees-comptes.ts` — 113 lignes. `EtatCompte` gagne deux états réels du protocole : `"revoque"` (« Revoked ») et `"inactif"` (« Inactive »), sans exception, comme `MOTS_COMPTE` côté réel. Additif : les trois états d'exemple ne changent pas.

## 2. Ce qui est réel (geste ↔ porte réelle)

| Élément / geste | Source réelle | Porte |
| --- | --- | --- |
| Liste des fournisseurs | `api.providers` (`useProviders`) | `providers:list`, `providers:changed` |
| Catalogue (nom, tagline, adresse par défaut, sans-clé) | `api.catalog` | `providers:catalog` |
| Pastilles par maison | `FAMILLES` ; famille `local` pour `p.keyless`, `service` pour `kind === "service"` | — |
| État d'une tuile | `etatProvider`, `etatChat`, `etatNavigateur`, `etatDuCompte`, `motsDeLaCle`, `SILENT_SERVICE` — importés de `providers-objets.ts` (les mêmes mots que la page réelle) | `providerCardStatus`, `keyStatusLabel` |
| État d'une clé | `KeyStatus` → `EtatCle` (`ok`/`erreur`/`epuisee`/`a-tester`) ; `mots` = `motsDeLaCle` | `ProviderKeyView` |
| Fiche — clés | `source.cles()` sur `api.providers` | `providers:list` |
| Fiche — Address (Save) | `api.setProviderBase(id, valeur)` ; l'adresse d'exemple laissée telle quelle n'est pas envoyée (canon du service), le défaut du catalogue renvoie `""` | `providers:set-base` |
| Fiche — Restore default address | `api.setProviderBase(id, "")` | `providers:set-base` → `oublierAuMoteur` |
| Fiche — Key usage order | `api.setStrategy(id, strategie)` ; la note du refus arrive par `dire` | `providers:set-strategy` |
| Fiche — Test / Check d'une clé | `api.testKey(cle.id)` ; bascule d'adresse (z.ai) et verdict `Key "…": …` comme la fiche réelle | `providers:test-key` |
| Fiche — Add d'une clé | `api.addKey(id, etiquette, secret)` ; mot de `motDeLAjout` (moteur, modèles disponibles) | `providers:add-key` |
| Fiche — Replace (clé du moteur) | `api.addKey(id, "Key", secret)` ; « Key replaced in the engine. » | `providers:add-key` → `remplacerCleMoteur` |
| Fiche — Retirer une clé | `api.removeKey(cle.id)` ; « Key "…" deleted. » | `providers:remove-key` |
| Fiche — Retirer le fournisseur / service | `api.removeProvider(id)` ; « X removed — its N keys were deleted with it. » | `providers:remove` |
| Fiche — Models | `nombreModeles: p.modelCount ?? 0`, `modeles: []` — jamais de nom inventé | `ProviderView.modelCount` |
| Ajout — fournisseur (Upload et parcours) | `api.addProvider(nom, "llm", baseUrl?)` ; nom = canon réel si le catalogue le connaît, sinon l'adresse | `providers:add` |
| Ajout — service / adresse | `api.installAnything(nom)` ; fournisseur → fiche ouverte, sinon la note dit « Tools & extensions » | `registry:install` |
| Parcours guidé (pas 3, Finish) | `addProvider` puis `addKey(id, "Key", cle)` puis `testKey` ; note = verdict | `providers:add` + `providers:add-key` + `providers:test-key` |
| Chats du web — tuiles | `webchat.status.sites` (`providers:chat:<id>`) + carte « Automation browser » (`providers:navigateur`) | `webchat:status` |
| Chat — Open | `webchat.ouvrir(site.id)` ; `chatPret` = `site.verifie` | `webchat:open` |
| Navigateur de pilotage — Open / Close | `webchat.ouvrir(null)` / `webchat.fermer()` ; `navigateur()` = `browserUp`, port `cfg.port` ou « ? » | `webchat:open`, `webchat:close` |
| Pilotes (port, plafond, veilleur, dossier, chemin) | `webchat.settings` / `webchat.drafts` / `webchat.setDrafts` / `webchat.annulerBrouillon` / `webchat.enregistrer()` ; clés `fork.webchat.*`, défauts `WEBCHAT_DEFAUT` | `settings:get`, `settings:set` |
| Comptes — catalogue et tuiles | `comptes.catalogue` + `comptes.comptes` + `comptes.connecteurs` → `etatDuCompte` | `comptes:catalogue`, `comptes:liste`, `comptes:comptes` |
| Compte — Connect | `comptes.connecter(slug)` puis ouverture du `connectUrl` de la cible | `comptes:connecter`, `comptes:operation` |
| Compte — Reconnect / Remove | `comptes.reconnecter(slug, connectionId)` / `comptes.retirer(connectionId)` | `comptes:reconnecter`, `comptes:retirer` |
| Compte — fenêtre d'autorisation | `comptes.operation.targets` → `connectUrl` | `comptes:operation` |
| Réessayer / Réessayer les comptes | `api.refresh()` / `comptes.refresh()` | `providers:list` + `providers:catalog` + `extensions:list` / `comptes:*` |
| Alarme du rail | une clé non `ok` sur un fournisseur non `keyless` | — |
| Moteur éteint | `moteurEteint` ← `!donnees.engineGateway` ; état d'écran `moteur-eteint` | — |
| Écrans | `erreur` si `providersError`, `moteur-eteint`, `chargement` si `!providersLoaded`, `vide` si liste vide, sinon `normal` | `providers:list` |
| Montage | `GrilleProvidersReelle` monte `useProviders()`, `useWebchat()`, `useComptes()`, `useSourceProviders(...)`, `useEtatSource(source, SOURCE_PROVIDERS)` puis `<GrilleProviders etat porteVers confirmer />` — même geste que `GrilleSkillsReelle` | — |

Rien d'écrit chez le moteur par ce lot : seuls les gestes de l'utilisatrice appellent les portes ci-dessus.

## 3. Ce qui manque et pourquoi

- **Le choix du catalogue dans Upload et dans le parcours** reste celui de l'aperçu (`CATALOGUE` : OpenRouter, Z.AI, NVIDIA, Ollama). `SourceProviders` n'a pas de `catalogue()` : le choix est dessiné par la bibliothèque. L'adaptateur résout chaque choix vers le catalogue réel par nom (casse ignorée) ou par adresse ; NVIDIA, inconnu du service, part par son adresse (fournisseur personnalisé). Le texte du pas 3 (« Key tested — 12 models — account active. ») vient du `testOk` de la démo ; le vrai test a lieu au clic sur Finish. Pour corriger : ajouter `catalogue?()` optionnel à `SourceProviders` (non demandé par la consigne, non fait).
- **La liste des modèles** : le service ne rend que `modelCount` (`ProviderView`), jamais les noms. `modeles: []`, `nombreModeles: modelCount` ; la ligne des noms ne se dessine plus (garde additive dans `Modeles`).
- **Modèles locaux (llama.cpp)** : aucune porte dans le service (grep `llama.cpp|local-engine` vide côté handlers). `modelesLocaux()` rend `null` → la carte ne se dessine pas (07 §1.5 point 6). La maison « Local models » porte les fournisseurs `keyless` (Ollama).
- **`testOk`** d'un fournisseur réel : `""` (jamais lu par la fiche ; seul le parcours le lit, dans le catalogue de la démo).
- **Fiche — retrait en échec** : la bibliothèque ferme la fiche avant d'attendre la note (`retirer`), même si le service refuse ; la page réelle garde la fiche ouverte. Choix de l'écran, non modifié.
- **Connecteur sans compte mais ligne `active`** : `etatDuCompte` (réel) le dit « Active » ; si un autre chemin recompute l'état par `etatConnecteur` (bibliothèque, `donnees-providers.ts`), la ligne est vide. Les tuiles, elles, viennent de `source.objets()` (donc justes).
- **Pilotes non lus** (`settingsLoaded === false` ou `loadError`) : la fiche de la bibliothèque affiche les valeurs par défaut du service ; l'enregistrement rend le refus réel de `webchat.enregistrer()`. La bibliothèque n'a pas d'état « configuration illisible ».
- **`reessayer`** : `api.refresh()` part sans attendre l'acquittement (même comportement que la grille réelle) ; la note « List reloaded. » est dite tout de suite.

## 4. Contrôles et chiffres exacts

- `./node_modules/.bin/tsc --noEmit -p tsconfig.json` : **0 erreur dans les fichiers du lot** (les 4 fichiers). Sortie au moment du rendu : 1 ligne, hors lot, dans un fichier d'un autre agent en cours d'écriture (`src/components/settings/reel/hermes/etat-reel.ts(108,38): error TS2304: Cannot find name 'libelleDelaiCommande'.`). Deux passages intermédiaires ont aussi vu des erreurs transitoires chez d'autres agents (`reel/hermes/etat-reel.ts` import, `reel/systeme/index.ts` JSX dans un `.ts`), disparues entre-temps ; aucune n'a jamais cité un fichier du lot 4b (`grep` sur la sortie : 0 ligne).
- `./node_modules/.bin/tsc --noEmit -p scripts/tsconfig.json` : **0 erreur** (0 ligne, code 0).
- `./node_modules/.bin/tsc --noEmit -p mini-services/hermes-chat/tsconfig.json` : **0 erreur** (0 ligne, code 0).
- `./node_modules/.bin/eslint src/components/settings/reel/ajouts/providers.tsx src/components/settings/reel/ajouts/index.ts src/app/parametres-apercu/explorateur-providers.tsx src/app/parametres-apercu/donnees-comptes.ts` : **0 erreur, 0 avertissement** (code 0).
- `bun scripts/test-source-guards.ts` : **Gardes de source : 0 échec** (code 0).
- `grep "COMPTES_EXEMPLES|OBJETS|SKILLS_INSTALLES|OpenRouter|NVIDIA|Z\.AI|Ollama" providers.tsx` : vide — aucune valeur d'exemple dans l'adaptateur.
- Démonstration `/parametres-apercu` : non touchée dans son rendu. Les retouches de la bibliothèque sont additives : types élargis (défaut = comportement actuel), `dire` au lieu de `confirmer` (même effet pour une chaîne synchrone), garde `modeles.length > 0` (la démo a toujours des noms), deux états de compte ajoutés sans exception.

## 5. Ce que le vérificateur regarde en premier

1. `src/components/settings/reel/ajouts/providers.tsx` : `GrilleProvidersReelle` importe `GrilleProviders` de la bibliothèque (aucun markup recopié) et passe par `useEtatSource(source, SOURCE_PROVIDERS)` — `GrilleProviders` ne prend ni `source` ni `moteurEteint` en prop, c'est l'état qui porte la source.
2. `useSourceProviders` : chaque geste de `SourceProviders` a un appel réel (`api.*`, `webchat.*`, `comptes.*`) ; aucun `setTimeout` de démonstration, aucune table d'exemple.
3. `src/components/settings/reel/ajouts/index.ts` : `grilles.providers = GrilleProvidersReelle`, entrée `providers` (« Providers »), `titreDeEntree`, `moteurEteint("providers")`.
4. `explorateur-providers.tsx` : le diff du lot est additif (types élargis, `dire`, garde `Modeles`) ; la démo garde son comportement (`changerStrategie` rend `void`, pas de note).
5. `grep COMPTES_EXEMPLES|OBJETS|SKILLS_INSTALLES` dans `reel/ajouts/providers.tsx` : vide.
