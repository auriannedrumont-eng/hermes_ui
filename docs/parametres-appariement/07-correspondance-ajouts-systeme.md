# 07 — Correspondance : Skills, Providers, Tools & extensions, System

Lot 4, phase préparation (27/12/2026). **Lecture seule** : aucun fichier du dépôt
modifié, aucun `git` qui écrit, aucun navigateur, aucun build, aucune pile relancée.
Aucun `.env` lu ; aucune clé ni jeton recopié.

Abréviations : `A/` = `src/app/parametres-apercu/`, `S/` = `src/components/settings/`,
`H/` = `src/hooks/`, `K/` = `mini-services/hermes-chat/`.

Règle de lecture : l'aperçu fait foi pour ce qui se voit ; l'application pour les
données et les gestes. Chaque ligne dit sa **nature** :

| Nature | Sens |
| --- | --- |
| **RÉEL DIRECT** | le geste ou la donnée existe déjà côté application, même sens |
| **RÉEL À ADAPTER** | le geste ou la donnée existe, mais l'aperçu lit une table en dur ou un autre nom : il faut un adaptateur |
| **SANS DONNÉE RÉELLE** | l'aperçu montre une chose que le moteur n'a pas (ou qu'aucune route n'expose) |
| **À BÂTIR** | aucun geste ni aucune route n'existe ; à créer des deux côtés, ou à retirer |

Tout ce qui n'a pas été lu dans ce lot est écrit **NON VÉRIFIÉ**.

---

## 1. Skills et Providers

### 1.1 Ce que les explorateurs de l'aperçu reçoivent, et ce qu'ils importent en dur

#### Skills — `A/explorateur-skills.tsx` (916 l.)

**Props du contrat** (`A/explorateur-skills.tsx:496-501`) :

```ts
export type OutilsGrille = {
  etat: EtatPartage;                        // maison d'état de l'aperçu (clés positionnelles)
  porteVers: PorteVers;                     // navigation interne de l'aperçu (écrans)
  confirmer: (message: string) => void;     // la note du bas du volet
  moteurEteint: boolean;                    // gèle les gestes d'écriture
};
```

- `GrilleSkills({ etat, porteVers, confirmer })` : `A/explorateur-skills.tsx:652`.
- `FicheSkill({ skill, ...outils })` avec `OutilsSkill = { etat, confirmer, fermer, moteurEteint }` : `A/explorateur-skills.tsx:706, 879`.
- **Importé en dur** :
  - la table des skills installés `SKILLS_INSTALLES: SkillApercu[]` : `A/donnees-ajouts.ts:62`, importée `A/explorateur-skills.tsx:40` ; utilisée pour le compte des désinstallés (`:125`), les sujets (`:668`) ;
  - le compteur `TOTAL = 236` : `A/explorateur-skills.tsx:62`, servant au compte « N shown · 236 installed » (`:543`), au menu étroit (`:554`) et au filtre « All » (`:573`) ;
  - `lueChaine` de `./donnees-providers` (`A/explorateur-skills.tsx:60`) ;
  - la liste des skills passe par `skillsTous(etat)` (`A/donnees-ajouts.ts:147`), qui relit la table en dur plus les ajouts d'aperçu ;
  - `SKILLS: EntreeDonnees` (`A/donnees-ajouts.ts:368`) porte les plis, les filtres et les écrans de l'aperçu.

#### Providers — `A/explorateur-providers.tsx` (2 096 l.)

**Props** (`OutilsGrilleProviders` — même contrat que Skills ; `A/explorateur-providers.tsx:427` `GrilleProviders({ etat, porteVers, confirmer })`) :
`etat: EtatPartage`, `porteVers: PorteVers`, `confirmer: (message: string) => void`, `moteurEteint: boolean` (mêmes noms que `OutilsGrille`, `A/explorateur-skills.tsx:496-501`).

- `GrilleProviders` : `A/explorateur-providers.tsx:427` ; `CorpsProviders` : `:350` ; `EnTeteProviders` : `:267`.
- `UploadProviders` : `A/explorateur-providers.tsx:2063-2096` ; `ParcoursProviders` : `:778` ; `LigneCompte` : `:1606` ; `SectionConnexion` : `:1661`.
- **Importé en dur** :
  - `objetsProviders`, `alarmeProviders`, les types et `STRATEGIES` : `A/donnees-providers.ts:16-20, 472-485, 490-496` ;
  - `CATEGORIES`, `CATALOGUE_COMPTES`, `MOTS_ETAT` : `A/explorateur-providers.tsx:70` (depuis `A/donnees-comptes.ts`) — le catalogue des 61 services est **réel**, les comptes connectés sont fictifs (`A/donnees-providers.ts:1-11`) ;
  - `cleEtatApercu`, `estParcours`, `etatEcran`, `testsInactifs` : `A/explorateur-providers.tsx:84` (depuis `A/donnees-ajouts.ts`) ;
  - les constantes d'état : `ERREUR_PROVIDERS` (`:338`), `ATTENTE_COMPTES` (`:343`), `ERREUR_COMPTES` (`:344`), `MOTEUR_ETEINT_COMPTES` (`:345`) ;
  - les règles d'adresse : `ADRESSE_HTTPS` (`:106`), `HOTE_LOCAL` (`:108`) ; `DELAI_GESTE = 900` (`:111`).
- `objsets` : `A/explorateur-providers.tsx:457` recompte la liste (`List reloaded — N items.`) et `:461` le catalogue (`Account catalog reloaded — 61 services.`).

### 1.2 Gestes simulés de l'aperçu (ce qu'ils affichent)

Tous passent par `etat.changer(...)` (la maison `EtatPartage` de l'aperçu) ou `confirmer(...)`.

| Geste simulé | Effet visible | Source |
| --- | --- | --- |
| Activer / désactiver un skill | `etat.changer(cleActif(nom), v)` | `A/explorateur-skills.tsx:903` |
| Enregistrer le texte | note « Saved — takes effect in the next conversation. » | `:816-817` |
| Annuler le brouillon | remet `cles.brouillon` à l'enregistré | `:807` |
| « Restore original » | Confirmation « Restore {nom} to its original text? » → note « Original version restored. » | `:781-788` |
| « Uninstall… » | Confirmation « Uninstall {nom}? Its folder goes to the Recycle Bin. » → ferme la fiche, note « {nom} uninstalled — its folder goes to the Recycle Bin. » | `:838-844` |
| « Open folder » | note « The folder for {nom} is open in the file explorer. » | `:852-857` |
| Test d'une clé | `BoutonTest` (`:841`) → `useGeste` (`:114`) + `confirmer` | `A/explorateur-providers.tsx:841-860` |
| Remplacer une clé | note « Key replaced in the engine. » | `:1025` |
| Enregistrer l'adresse | note « Address saved. » / « Default address restored. » | `:1125, 1132` |
| Ajouter un fournisseur par le parcours | `ajouterDuParcours` → `confirmer(...)` | `:735-770` |
| Ajouter un service par le parcours | `ajouterObjet` (id de service) | `:2034` |
| Retirer un compte | Confirmation « Remove account “…”? » → note « Account "…" removed. » | `A/explorateur-providers.tsx:1606-1659` |
| Reconnecter un compte | pose `etat: "en-attente"`, note « Reconnection of "…" opened in the browser — approve it in its window. » | `:1606-1659` |
| Ouvrir le navigateur de pilotage | « Automation browser opened — profile dedicated to the app. » / « …closed. » | `:1398, 1412` |
| Enregistrer les pilotes du navigateur | « Browser controls saved. » | `:1372` |
| Lancer la mise à jour d'un dépôt | `etat.changer(...)` sur l'extension | `:1340-1380` (zone `PAS`-hors) — **lignes exactes NON VÉRIFIÉES**, lire `A/explorateur-providers.tsx` 1300-1600 |

### 1.3 Skills — chaque champ, chaque geste, son réel

| Champ / geste de l'aperçu | Réel (hook → handler → route) | Nature |
| --- | --- | --- |
| Liste des skills | `H/use-skills.ts:147` `useSkills(visible, dire)` ; `skills:list` (`:185`) → `K/handlers/skills.ts:181` → `GET /api/skills` (`K/engine-skills.ts:120`) ; diffusion `skills:changed` (`K/handlers/skills.ts:76, 79` ; écoutée `H/use-skills.ts:219`) | **RÉEL À ADAPTER** (source : `useSkills` au lieu de `SKILLS_INSTALLES`) |
| Compte « N shown · 236 installed » (`A/explorateur-skills.tsx:543`) | `S/skills-grille.tsx:198` `${affiches} shown · ${total} installed` | **RÉEL À ADAPTER** (`TOTAL = 236` → `api.skills.length`) |
| Pastille « By project » (`A/donnees-ajouts.ts` / `A/explorateur-skills.tsx:554`) | les provenances réelles sont `"hub" \| "bundled" \| "external" \| "agent"` (`K/shared/chat-protocol.ts:544`) ; `S/skills-objets.ts:15-22` `MAISONS` = My skills, External, Imported, Built-in ; `S/skills-objets.ts:6` : l'application ne donne aucun dossier de travail aux sessions, donc aucun skill de projet | **SANS DONNÉE RÉELLE** → pastille et section « BY PROJECT » à retirer de l'aperçu (§10) |
| Pastille « External » (réel) | `S/skills-objets.ts:15-22` | **ABSENT DE L'APERÇU** → à ajouter à l'aperçu (règle 3 : ce que l'application a s'ajoute aux deux) |
| Champ « Search skills » (réel `S/skills-grille.tsx:257-258`) | la recherche de l'aperçu passe par la loupe du rail (`A/explorateur-skills.tsx` — `recherche-tuiles.ts`, cité par l'inventaire 01) | **RÉEL À ADAPTER** : l'aperçu fait foi, donc le champ de la grille disparaît au lot 5 ; la loupe réelle doit couvrir les skills (**couverture NON VÉRIFIÉE** dans ce lot) |
| « ‹ Back » / « ‹ Skills » (réel `S/skills-page.tsx:9`, `S/skills-page.tsx:102-132`) | l'aperçu remplace la liste par un écran (E10) sans bouton « Back » | **RÉEL À ADAPTER** |
| Fiche — Source | `S/skills-fiche.tsx:33` `sourceDe(skill, importes)` ; `S/skills-objets.ts:183` | **RÉEL DIRECT** |
| Fiche — Topic | `S/skills-fiche.tsx:34` `nomSujet(skill.category)` (`S/skills-objets.ts:64`) | **RÉEL DIRECT** |
| Fiche — Folder | `S/skills-fiche.tsx:37` (depuis `contenu.path`, lu par `skills:content` `H/use-skills.ts:292` → `K/handlers/skills.ts:194` → `GET /api/skills/content?name=…` `K/engine-skills.ts:134`) | **RÉEL À ADAPTER** (champ asynchrone : la fiche de l'aperçu lit `skill.dossier` de la table) |
| Fiche — Uses | `S/skills-fiche.tsx:35` (`skill.usage`, `K/shared/chat-protocol.ts:561`) | **RÉEL DIRECT** |
| Fiche — « Editable by Hermes — no — locked » (réel `S/skills-fiche.tsx:38`) | `locked` (`K/shared/chat-protocol.ts:558`) | **ABSENT DE L'APERÇU** → à ajouter à l'aperçu |
| Fiche — Enabled (interrupteur) | `S/skills-fiche.tsx:353` + `api.basculer` (`:71`) → `H/use-skills.ts:238` `skills:toggle` → `K/handlers/skills.ts:225-226` → `PUT /api/skills/toggle` (`K/engine-skills.ts:160`) | **RÉEL DIRECT** |
| Fiche — Skill text (zone éditable, Save) | `S/skills-fiche.tsx:63` `api.enregistrerTexte` → `H/use-skills.ts:242` `skills:set-content` → `K/handlers/skills.ts:238-239` → `PUT /api/skills/content` (`K/engine-skills.ts:156`) | **RÉEL DIRECT** |
| Fiche — Restore original | `S/skills-fiche.tsx:82` `api.remettre` → `H/use-skills.ts:273` `skills:reset` → `K/handlers/skills.ts:358` → `hermes skills reset <nom> --restore --yes` (`K/engine-skills.ts:35`) | **RÉEL DIRECT** |
| Fiche — Uninstall… | `S/skills-fiche.tsx:92` `api.desinstaller` → `H/use-skills.ts:261` `skills:uninstall` → `K/handlers/skills.ts:321` | **RÉEL À ADAPTER** : l'aperçu n'affiche « Uninstall… » que hors `skill.moteur` (`A/explorateur-skills.tsx:858-862`) ; le panneau réel dit dans sa note « Created here: it can be disabled — the engine doesn't offer to delete it. » (matrice 03 §3.1) — le moteur ne désinstalle que ses importés (commentaire `K/engine-skills.ts:34-37`) |
| Fiche — note « Built-in: it can be disabled but not removed. » (`A/explorateur-skills.tsx:909-913`) | note réelle « Created here: it can be disabled — the engine doesn't offer to delete it. » (matrice 03 §3.1) | **RÉEL À ADAPTER** (texte à aligner) |
| Fiche — « Open folder » (`A/explorateur-skills.tsx:852-857`) | **aucun geste réel** : `grep "Open folder|showItemInFolder|explorer.exe|open-folder"` sur `src` = une seule occurrence, celle de l'aperçu (`A/explorateur-skills.tsx:856`) ; sur `K/` = 0 | **SANS DONNÉE RÉELLE** → à retirer de l'aperçu, ou porte à bâtir (§5) |
| Porte « Skill catalog » → écrans | `S/skills-objets.ts:26-31` (IDs), `:36-44` `LIENS_ECRANS`, `S/skills-page.tsx:19, 66-95` (aiguillage) | **RÉEL À ADAPTER** |
| Installer / téléverser un skill (Upload) | `S/skills-page.tsx:79` `UploadSkills` → `H/use-skills.ts:255` `skills:install` → `K/handlers/skills.ts:301-302` → `GET /api/skills/hub/search` (`K/engine-skills.ts:280`), `GET /api/skills/hub/preview` (`:309`) | **RÉEL DIRECT** |
| Créer un skill | `H/use-skills.ts:247` `skills:create` → `K/handlers/skills.ts:251-252` → `POST /api/skills` (`K/engine-skills.ts:169`) ; nom validé par `NOM_VALIDE` (`S/skills-objets.ts:242`) | **RÉEL DIRECT** |
| Mettre à jour (tous / un) | `H/use-skills.ts:143-144` `skills:update-one` / `skills:update` → `K/handlers/skills.ts:335, 340` → `hermes skills update <nom>` (`K/engine-skills.ts:37`) ; liste `skills:updates` (`H/use-skills.ts:185` → `K/handlers/skills.ts:185` → `GET /api/skills/hub/updates` `K/engine-skills.ts:332`) | **RÉEL DIRECT** |
| Maintenance | `H/use-skills.ts:278` `skills:maintenance-run` → `K/handlers/skills.ts:372` → `hermes curator run` (`K/engine-skills.ts:40`) ; pause `skills:curateur-pause` (`H/use-skills.ts:282`) → `PUT /api/curator/paused` (`K/engine-skills.ts:393`) ; lecture `GET /api/curator` (`:374`) | **RÉEL DIRECT** |
| Sources (dépôts du catalogue) | écran `S/skills-ecrans.tsx` (`Sources`, `S/skills-page.tsx:19`) ; `GET /api/skills/hub/sources` (`K/engine-skills.ts:255`) | **RÉEL DIRECT** |
| Advanced | écran `Avance` (`S/skills-page.tsx:19`) ; réglages `skills:reglages` / `skills:reglages-set` (`H/use-skills.ts:287, 314`) → `GET/PUT /api/config` (`K/engine-skills.ts:424, 442`) ; fichiers modifiés `skills:modifies` (`:197`) → `hermes skills list-modified --json` (`K/engine-skills.ts:349`) | **RÉEL DIRECT** |

### 1.4 Providers — chaque champ, chaque geste, son réel

| Champ / geste de l'aperçu | Réel (hook → handler → route) | Nature |
| --- | --- | --- |
| Liste des fournisseurs | `H/use-providers.ts:132` `providers:list` → `K/handlers/providers-extensions.ts:144` ; `providers:changed` (`H/use-providers.ts:154`) | **RÉEL À ADAPTER** (`A/donnees-providers.ts` → `api.providers`) |
| Catalogue | `H/use-providers.ts:135` `providers:catalog` → `K/handlers/providers-extensions.ts:155` (`ProviderCatalogEntry`, `K/shared/chat-protocol.ts:491-502`) | **RÉEL DIRECT** |
| Extensions (dépôts, serveurs) | `H/use-providers.ts:138` `extensions:list` → `K/handlers/providers-extensions.ts:591` | **RÉEL DIRECT** |
| Pastilles « Show » : Providers, Services, Web chats, Local models, Accounts | `S/providers-objets.ts:33-40` `FAMILLES` ; construites par `objetsProviders` (`S/providers-objets.ts:126`) depuis `api.providers`, `comptesApi`, `webchat` | **RÉEL À ADAPTER** |
| État de la pastille d'une tuile | `S/providers-objets.ts:81-82` (« Key rejected », « Quota exhausted »), `:97-109` `etatProvider`, `:112-117` `etatChat`/`etatNavigateur` ; `H/use-providers.ts:357-367` `providerCardStatus`, `:370-373` `keyStatusLabel` ; correspondance `KeyStatus` (`K/shared/chat-protocol.ts:458`) → `EtatCle` (`A/donnees-providers.ts:23`) | **RÉEL À ADAPTER** |
| Fiche — Statut / état | `ProviderView` (`K/shared/chat-protocol.ts:469-487`), `ProviderKeyView` (`:460-467`) | **RÉEL DIRECT** |
| Fiche — Address | `S/providers-fiche.tsx:415` (`aria-label="Address"` `:420`) ; `api.setProviderBase` (`:377, 389`) → `H/use-providers.ts:204` `providers:set-base` → `K/handlers/providers-extensions.ts:189` → `definirAdresse` (`:356`) → `actualiserAuMoteur` (`K/handlers/providers-engine.ts:210`) → `POST /api/providers/custom-endpoints` (`K/engine-providers.ts:340-341`) ; retour au défaut → `oublierAuMoteur` (`K/handlers/providers-engine.ts:252`) → `DELETE /api/providers/custom-endpoints/{id}` (`K/engine-providers.ts:364-367`) | **RÉEL DIRECT** |
| Fiche — Models | `S/providers-fiche.tsx:461-487` : n'affiche que le **nombre** (`provider.modelCount`, `:462`) ou une phrase (« No models — key rejected. » `:478`) | **RÉEL À ADAPTER** : l'aperçu dessine une liste de modèles par fournisseur (`A/explorateur-providers.tsx:1191-1199`, 1158-1230) ; l'application n'expose qu'un compte — la liste des modèles est **SANS DONNÉE RÉELLE** |
| Fiche — Keys (clés masquées) | `S/providers-fiche.tsx:564` (fournisseur), `:627` (service) ; `LigneCle` `:89`, `LigneAjoutCle` `:135` (`aria-label="Key label"` `:168`, `"Key value"` `:179`) | **RÉEL DIRECT** |
| Fiche — Key usage order (stratégie) | `S/providers-fiche.tsx:576` (`aria-label="Key usage order"` `:584`) ; `api.setStrategy` (`:537`) → `H/use-providers.ts:194` `providers:set-strategy` → `K/handlers/providers-extensions.ts:180` → `definirStrategieFournisseur` (`:332`) ; `ProviderStrategy` (`K/shared/chat-protocol.ts:457`) | **RÉEL DIRECT** |
| Fiche — Retirer (fournisseur) | `S/providers-fiche.tsx:490-527` `Retrait`, `api.removeProvider` (`:522`) → `H/use-providers.ts:188` `providers:remove` → `K/handlers/providers-extensions.ts:178` → `retirerFournisseur` (`:293`) → `oublierAuMoteur` (`K/handlers/providers-engine.ts:252`) | **RÉEL DIRECT** |
| Test d'une clé | `S/providers-fiche.tsx:218` `api.testKey` → `H/use-providers.ts:240` `providers:test-key` → `K/handlers/providers-extensions.ts:504-505` → `probeModels` (`K/handlers/providers-engine.ts:78`) → `GET /api/model/options` (`K/engine-providers.ts:166`) | **RÉEL DIRECT** |
| Ajouter une clé | `S/providers-fiche.tsx:267` `api.addKey` → `H/use-providers.ts:218` `providers:add-key` → `K/handlers/providers-extensions.ts:398-399` → `confierAuMoteur` (`K/handlers/providers-engine.ts:135`) → `PUT /api/env` (`K/engine-providers.ts:379-380`) ou `pushEndpoint` (`POST /api/providers/custom-endpoints`, `:340-341`) | **RÉEL DIRECT** |
| Remplacer une clé (clé déjà confiée au moteur) | `S/providers-fiche.tsx:239` `motDeLAjout(res, etiquette, verbe, remplace)` ; `remplacerCleMoteur` (`K/handlers/providers-engine.ts:269`) → `PUT /api/env` (`K/engine-providers.ts:379-380`) ; `remplacerCleDuMoteur` (`:305`) | **RÉEL DIRECT** |
| Retirer une clé | `S/providers-fiche.tsx:284` `api.removeKey` → `H/use-providers.ts:227` `providers:remove-key` → `K/handlers/providers-extensions.ts:463` → `retirerCleDuMoteur` (`K/handlers/providers-engine.ts:317`) → `DELETE /api/env` (`K/engine-providers.ts:392-393`) ; ou `retirerPointDAcces` (`:326`) → `DELETE /api/providers/custom-endpoints/{id}` | **RÉEL DIRECT** |
| Ajouter un fournisseur | `S/providers-upload.tsx:159` `api.addProvider`, `AjoutFournisseur` (`:178`, sélecteur `:215`, adresse `:238`) → `H/use-providers.ts:179` `providers:add` → `K/handlers/providers-extensions.ts:175` → `ajouterFournisseur` (`:210`) → `confierAuMoteur` (`K/handlers/providers-engine.ts:135`) | **RÉEL DIRECT** |
| Ajouter un service (nom ou adresse) | `S/providers-upload.tsx:257-291` `AjoutService` → `api.installAnything` (`:268`) → `H/use-providers.ts:256` `registry:install` → `K/handlers/providers-extensions.ts:721-722` | **RÉEL DIRECT** |
| Parcours guidé (3 pas) | `S/providers-upload.tsx:343` `PAS_PARCOURS`, `:350` `PasParcours`, `:372` `ChoixParcours`, `:405` `CleParcours`, `:474` `TestParcours`, `:566` `ParcoursProviders` ; `addProvider(entree.name, "llm")` (`:542`), `addKey(providerId, "Key", cle)` (`:505`), `testKey` (`:510`) | **RÉEL DIRECT** |
| Fiche d'un chat du web | `S/providers-chats-web.tsx:154` `FicheChat` (`:174` « Ready » / « Connection needed ») ; `webchat.ouvrir(site.id)` (`:166`) → `H/use-webchat.ts` ack `webchat:status` → `K/handlers/settings-system.ts:522` ; `webchat:open` (`:526-560`) | **RÉEL DIRECT** |
| Réglages du navigateur de pilotage | `S/providers-chats-web.tsx:16-20` (5 pilotes), clés serveur `fork.webchat.*` (`:26-30`) ; `PilotesDuNavigateur` (`:57`, section `:59`) ; enregistrement `webchat.enregistrer()` (`:94`) → `settings:set` ; lecture `webchat:status` (`K/handlers/settings-system.ts:522`) ; `FicheNavigateur` (`S/providers-chats-web.tsx:106`), `fermer` → `webchat:close` (`K/handlers/settings-system.ts:563`) | **RÉEL DIRECT** |
| Fiche d'un compte (catalogue) | `S/providers-comptes.tsx:228` `FicheCompte` : section « Connector » (`:258`), « Category » (`:260`), « Status » (`:265`) ; `connecter` (`:245`) → `H/use-comptes.ts` `comptes:connecter` → `K/handlers/comptes.ts:48` | **RÉEL DIRECT** |
| Ligne d'un compte connecté | `S/providers-comptes.tsx:115-173` `LigneCompte` : `reconnecter` (`:131`) → `H/use-comptes.ts` `comptes:reconnecter` → `K/handlers/comptes.ts:73, 81` ; `retirer` (`:142`) → `comptes:retirer` → `K/handlers/comptes.ts:64` ; `BlocConnexion` (`:175`, « Connect » `:219`) | **RÉEL DIRECT** |
| Catalogue des comptes (61 services) | `H/use-comptes.ts` `comptes:catalogue` → `K/handlers/comptes.ts:39` ; `comptes:liste` (`:42`), `comptes:comptes` (`:45`), `comptes:operation` (`:56`) | **RÉEL DIRECT** |
| Moteur éteint (Providers) | `S/settings-panel.tsx:148` `engineGateway` ; `S/grille-commun.tsx:183` `BANDEAU_MOTEUR` (cité par l'inventaire 02) | **RÉEL À ADAPTER** (`moteurEteint` de l'aperçu ← `!engineOn`) |
| Service muet | `S/providers-objets.ts:57-58` `SILENT_SERVICE` : « The service didn't respond (8 s) — try again once the connection is back. » | **RÉEL DIRECT** (les temps de l'aperçu sont simulés par `useGeste`, `:114`) |

### 1.5 Le dessin technique : injecter les vraies listes sans recopier

Point de départ (plan §5, `00-PLAN.md:44-45`) : `A/page.tsx` devient une bibliothèque
`<Parametres source={…} />`, avec un contrat `A/source.ts`. Les explorateurs ne se
recopient pas : **un seul exemplaire**, deux sources.

Proposition, dans l'ordre :

1. **Étendre le contrat existant, pas le casser.** `OutilsGrille`
   (`A/explorateur-skills.tsx:496-501`) et `OutilsGrilleProviders`
   (`A/explorateur-providers.tsx:427`) reçoivent **une prop de plus** :
   `source: SourceSkills` / `source: SourceProviders`, définie dans
   `A/source.ts` (les types vivent déjà côté service : `K/shared/chat-protocol.ts:455-589`
   pour `SkillView`, `ProviderView`, `ExtensionView` ; `:783-834` pour les comptes ;
   `A/donnees-providers.ts:16-20, 23-92` donne déjà le vocabulaire de l'écran).
2. **La source est un objet, pas un tableau** : données + gestes + états. Forme
   proposée pour Skills :

   ```ts
   type SourceSkills = {
     lire: () => { skills: SkillView[]; charge: "oui" | "non" | "erreur"; erreur?: string };
     catalogue: () => SkillCatalogResult | null;       // écrans Upload / What's new
     gestes: {
       basculer(nom: string, actif: boolean): Promise<{ ok: boolean; message?: string }>;
       enregistrerTexte(nom: string, texte: string): Promise<{ ok: boolean; message?: string }>;
       remettre(nom: string): Promise<{ ok: boolean; message?: string }>;
       desinstaller(nom: string): Promise<{ ok: boolean; message?: string }>;
       installer(identifiant: string): Promise<{ ok: boolean; message?: string }>;
       creer(nom: string, texte: string, categorie?: string): Promise<{ ok: boolean; message?: string }>;
       mettreAJour(nom?: string): Promise<{ ok: boolean; message?: string }>;
       maintenance(): Promise<{ ok: boolean; message?: string }>;
       lireTexte(nom: string): Promise<{ ok: boolean; contenu?: string }>;
     };
     fermer: () => void;   // la fiche se referme sur la grille
     moteurEteint: boolean;
     confirmer: (message: string) => void;
   };
   ```

   Même forme pour Providers (`ajouter`, `retirer`, `strategie`, `adresse`,
   `ajouterCle`, `retirerCle`, `testerCle`, `ajouterService`, `ouvrirNavigateur`,
   `fermerNavigateur`, `connecterCompte`, `reconnecterCompte`, `retirerCompte`,
   `enregistrerPilotes`), avec `extensions`, `webchat`, `comptes` dans `lire()`.
3. **La source d'aperçu garde les tables en dur** (`A/donnees-ajouts.ts:62`,
   `A/donnees-providers.ts:472-485`) : la route `/parametres-apercu` continue de
   marcher seule, et les états d'aperçu (`apercu:etat`, `A/donnees-ajouts.ts`) restent
   des cas de démonstration. **La source réelle** vit dans un adaptateur neuf
   `src/components/settings/reel/ajouts/source-skills.ts` et
   `source-providers.ts` : elle enveloppe `SkillsApi` (`H/use-skills.ts:387`) et
   `ProvidersApi` (`H/use-providers.ts`), `useComptes` (`H/use-comptes.ts`),
   `useWebchat` (`H/use-webchat.ts`), et rend les messages (`dire`) que
   l'explorateur passe déjà à `confirmer(message)`.
4. **Rien d'autre ne change dans l'explorateur** : il dessine, la source fait.
   Les clés positionnelles de l'aperçu (`cleDe(pli, gi, rang)`) restent dans la
   source d'aperçu ; la source réelle lit l'état des hooks, jamais un état partagé
   de maquette.
5. **Ce que l'application a et que l'aperçu n'a pas** (« Editable by Hermes — no —
   locked » `S/skills-fiche.tsx:38`, « External » `S/skills-objets.ts:15-22`,
   « Aucun résultat » `S/skills-grille.tsx:206` et `S/providers-grille.tsx:134`) :
   s'ajoute **aux deux**, dans le style de l'aperçu (règle 3).
6. **Ce que l'aperçu a et que le réel n'a pas** (« By project », la liste des
   modèles, « Open folder ») ne se dessine pas dans l'application : la source réelle
   rend une liste vide ou la ligne ne se dessine pas (plan §5, `00-PLAN.md:44`).

### 1.6 États : vide, erreur, non lu

| État | Aperçu | Réel | Correspondance |
| --- | --- | --- | --- |
| Chargement | `EtatEcran = "chargement"` (`A/donnees-ajouts.ts`, `etatEcran`) | Skills : `H/use-skills.ts:148-149` `skills`, `loaded` ; Providers : `H/use-providers.ts:92-97` `providersLoaded`, `providersError` | la source réelle mappe `!loaded` → « chargement » ; rien d'inventé |
| **Vide** | `vide` (`A/donnees-ajouts.ts`) ; texte « No results. » (`A/explorateur-providers.tsx:384`) | Skills : `S/skills-grille.tsx:206, 364` « No skills installed. » / « No results. » ; Providers : `S/providers-grille.tsx:134` `No providers yet — "Add provider or service" adds one.` / « No results. » ; dépôts : `S/outils-extensions-section.tsx:87` | la ligne de l'aperçu garde sa forme, le **mot est celui du réel** |
| **Erreur (liste)** | `ERREUR_SKILLS` (aperçu, cité par l'inventaire 02) ; `ERREUR_PROVIDERS` (`A/explorateur-providers.tsx:338`) | `S/skills-grille.tsx:56` `ERREUR_SKILLS`, `:361` `ErreurListe ... surReessai` ; `H/use-providers.ts:95-97` `providersError` ; compte : `A/explorateur-providers.tsx:344` vs `H/use-comptes.ts` `erreur` | **RÉEL À ADAPTER** : le texte réel remplace le texte d'aperçu ; `surReessai` → `api.refresh()` |
| **Moteur éteint** | `moteurEteint` (`A/explorateur-skills.tsx:500`) ; `MOTEUR_ETEINT_COMPTES` (`A/explorateur-providers.tsx:345`) ; Skills « attend » | `S/skills-grille.tsx:54` `BANDEAU_SKILLS` « Hermes is off — the skill list is waiting for it to come back. » ; `S/settings-panel.tsx:148` `engineGateway` ; `K/handlers/skills.ts` `SANS_MOTEUR` (inventaire 02) | **RÉEL À ADAPTER** : `moteurEteint` ← `!engineGateway` |
| **Service muet** | aucune ligne (délai simulé) | `S/providers-objets.ts:57-58` `SILENT_SERVICE` ; `H/use-skills.ts:40` `emitAck` borné (40 s / 25 s : `LENT`, `COMMANDE`) | **RÉEL DIRECT** (la note du geste) |
| **Premier démarrage** | `"premier-demarrage"` (`A/donnees-ajouts.ts`, `etatEcran`) | **aucune source réelle** dans `H/use-skills.ts` ni `H/use-providers.ts` | **SANS DONNÉE RÉELLE** : état d'aperçu seul ; la source réelle ne le rend jamais |

---

## 2. Tools & extensions

### 2.1 L'aperçu : ce qui est dessiné (`A/donnees-outils.ts`, 389 l.)

- Entrée « Tools & extensions » (`A/donnees-outils.ts:217-220`), cinq blocs :
  1. « What Hermes can do — 4 links » (`:227-248`) : Web search → `Hermes › Web search`
     (`:234`), Image analysis → `Hermes › Tool access` (`:235`), **Voice — dictation and
     read-aloud → `Conversations › Voice`, ancre `pli-conversations:conversations:voix`**
     (`:236-243`), Skills → `Skills` (`:244`) ;
  2. « Add a repository or server » : **un titre qui ouvre un écran**
     (`outils:ajouter`, `:253-257`), pas un pli ; valeur `nombreAjoutes(CLE_LISTE, "tool")` ;
  3. « MCP servers — 2 settings » (`:261-292`) : « First-turn wait for servers (s) »
     (défaut 1,5, alias `mcp_discovery_timeout`, `:269-278`), « Servers connected at once
     (0 = unlimited) » (défaut 4, alias `discovery_concurrency`, `:280-288`) ;
  4. « Plugins — 6 settings » (`:294-357`) : Update check every (hours, 0 = off) 24
     (`:303`), Apply updates without asking faux (`:313`), Third-party plugins run =
     « In the engine process » (`:321`), Clone timeout (s) 300 (`:330`), Load timeout (s,
     0 = none) 10 (`:338`), Plugin hook timeout (s, 0 = none) 30 (`:349`) ;
  5. « Hooks — 1 setting » (`:362-385`) : interrupteur « Accept new hook commands
     without asking » (`hooks_auto_accept`, `:371`) + porte « Event hooks » vers l'écran
     `outils:hooks-evenements` (`:377-381`).
- Écrans : `ECRAN_AJOUTER` (titre « Repositories & servers », `:112-113`), `outils:depot`
  (`:134-155` : Enabled, Pin to this version, Check), `outils:serveur` (`:156-168` :
  Enabled), `outils:fournisseur` (« Waiting in Providers », `:175-195`),
  `outils:hooks-evenements` (`:196-215` : Event `pre_tool_call` + Command + Add).
- Clés d'état : `CLE_LISTE`, `CLE_OUTIL_OUVERT`, `CLE_HOOKS` (`:23-27`).
- Hors aperçu, à jamais : `mcp.auto_reload_on_config_change`,
  `mcp_single_query_discovery_timeout` (`:15-17`).

### 2.2 L'application : ce qui est dessiné (`S/outils-extensions-section.tsx`, 164 l.)

- Trois liens seulement : « What Hermes can do — 3 links » (`:113`), Web search →
  Hermes › Capabilities (`:115`), Image analysis → Hermes › Capabilities (`:116`),
  Skills → Skills (`:117`) ; **pas de Voice** (`:13-15`).
- Quatre plis : « Add a repository or server » (`:123`, liste réelle + `AddAnything`
  `S/add-anything.tsx:85, 99`), « MCP servers » (`:128-138`), « Plugins » (`:141-155`),
  « Hooks » (`:158-160`).
- Compteurs fixes de l'annonce : `COMPTE_MCP = "2 settings"`,
  `COMPTE_PLUGINS = "6 settings"`, `COMPTE_HOOKS = "1 setting"` (`S/outils-annonces.ts:15-17`).
- `annonceDepots` → « N tools added » (`:8-11`), `annonceHooks` → « N hooks added » (`:20-23`).
- Moteur éteint : le champ d'ajout, les réglages et les hooks attendent
  (`S/outils-extensions-section.tsx:104` `desactive = !engineOn || reglages.enCours`).

### 2.3 Table ligne à ligne

| Ligne | Aperçu | Réel | Nature |
| --- | --- | --- | --- |
| Titre « Tools & extensions » | `A/donnees-outils.ts:219` | `S/outils-extensions-section.tsx:109` | **RÉEL DIRECT** |
| « What Hermes can do » | 4 liens (`A/donnees-outils.ts:227-248`) | 3 liens (`S/outils-extensions-section.tsx:113-118`) | **RÉEL À ADAPTER** : le 4e lien (Voice) est absent côté réel — voir 2.4 |
| Lien Web search | cible `Hermes › Web search`, ancre `h-recherche-web-interrupteur` (`:234`) | `versCapacites` → `onNavigate("hermes", "capacites")` (`:105, 115`) | **RÉEL À ADAPTER** (ancre différente : `h-recherche-web-interrupteur` vs bloc `capacites`) |
| Lien Image analysis | cible `Hermes › Tool access`, ancre `h-acces-outils-vision` (`:235`) | même `versCapacites` (`:116`) | **RÉEL À ADAPTER** |
| Lien Skills | cible `Skills` (`:244`) | `onNavigate("skills")` (`:117`) | **RÉEL DIRECT** |
| Lien Voice — dictation and read-aloud | `:236-243` → `Conversations › Voice`, ancre `pli-conversations:conversations:voix` | **absent** (`S/outils-extensions-section.tsx:13-15`) ; le bloc « Voice » de l'aperçu existe dans `A/donnees-application.ts:81-95` ; dans l'application, `S/conversations-section.tsx:10` cite « Composer, Voice, During a turn, Documents » comme des plis **sans source** (retirés) | **SANS DONNÉE RÉELLE** dans l'application (porte à bâtir au chantier 5, ou retirer ce lien de l'aperçu — voir 2.4) |
| « Add a repository or server » | titre + écran `outils:ajouter` (`A/donnees-outils.ts:253-257`) ; l'écran porte le champ « Nom ou adresse » (`:119`) et la fiche par nature (`natureDe` `:41-44`) | **pli** (`S/outils-extensions-section.tsx:123`) avec `AddAnything` (`S/add-anything.tsx:85, 99`), liste `ExtensionRow` (`S/outils-extensions-section.tsx:82-84`), vide « No repository or server yet — paste an address in the field above. » (`:87`), chargement « Loading… » (`:92`) | **RÉEL À ADAPTER** : c'est le 4e pli ; l'aperçu en fait une porte (écran), le réel un pli déplié sur place — l'aperçu fait foi (écran), donc l'adaptateur ouvre l'écran de l'aperçu avec la liste `api.extensions` |
| Fiche dépôt (Enabled, Pin, Check) | `A/donnees-outils.ts:134-155` | `H/use-providers.ts:262` `extensions:toggle` → `K/handlers/providers-extensions.ts:596` ; `:273` `extensions:pin` → `:628` ; `:278` `extensions:check` → `:822` ; `:283` `extensions:update` → `:861-862` ; retrait `:267` → `:617` | **RÉEL DIRECT** |
| Fiche serveur (Enabled) | `A/donnees-outils.ts:156-168` | `ExtensionView` (`K/shared/chat-protocol.ts:516-536`), `ExtensionRow` (`S/extensions-section.tsx`) | **RÉEL DIRECT** |
| Fiche « Waiting in Providers » | `A/donnees-outils.ts:175-195` | `registry:install` rend le fournisseur ajouté (`K/handlers/providers-extensions.ts:721-722`) ; `S/add-anything.tsx:62-70` toast « {nom} added » + renvoi vers Providers | **RÉEL DIRECT** |
| MCP servers — 2 clés | `A/donnees-outils.ts:261-292` | `S/outils-extensions-section.tsx:128-138` ; `LigneCle` `mcp_discovery_timeout` (`:135`), `mcp.discovery_concurrency` (`:136`) ; `useReglagesCles` (`:101`) | **RÉEL DIRECT** (mêmes clés, vérifiées : alias `mcp_discovery_timeout` `donnees-outils.ts:277` ↔ `:135` ; `discovery_concurrency` `:287` ↔ `mcp.discovery_concurrency` `:136`) |
| MCP — note | aucune note dans l'aperçu | `S/outils-extensions-section.tsx:130-133` | **ABSENT DE L'APERÇU** → à ajouter à l'aperçu |
| Plugins — 6 clés | `A/donnees-outils.ts:294-357` | `S/outils-extensions-section.tsx:148-153` : `plugins.auto_update_check_hours`, `plugins.auto_apply`, `plugins.isolation`, `plugins.clone_timeout_seconds`, `plugins.load_timeout_seconds`, `plugins.hook_callback_timeout` | **RÉEL DIRECT** (les alias de l'aperçu : `auto_update_check_hours` `:309`, `auto_apply` `:317`, `isolation` `:326`, `clone_timeout_seconds` `:335`, `load_timeout_seconds` `:345`, `hook_callback_timeout` `:355` — mêmes noms, préfixe `plugins.` en plus côté réel) |
| Plugins — note | aucune | `S/outils-extensions-section.tsx:143-146` | **ABSENT DE L'APERÇU** → à ajouter |
| Hooks — interrupteur | `A/donnees-outils.ts:369-375` (`hooks_auto_accept`) | `S/outils-hooks.tsx` `BlocHooks` (`S/outils-extensions-section.tsx:159`) | **RÉEL DIRECT** |
| Hooks — écran Event hooks (Event + Command + Add) | `A/donnees-outils.ts:196-215` | `S/outils-hooks.tsx` : `EVENEMENT_DEFAUT = "pre_tool_call"` (`:26`), liste « No hook yet. » (`:73`), ajout/retrait → `H/use-hooks-moteur.ts` `hermes:hook-ajouter` / `hermes:hook-retirer` ; confirmation « Run this command? » / « Approve and add » (`S/outils-hooks.tsx:190-206`) | **RÉEL À ADAPTER** : le réel déplie `BlocHooks` en place ; l'aperçu ouvre un écran |
| Hooks — porte HTTP | aucune | `K/engine-hermes-outils.ts` : `GET /api/ops/hooks`, `POST /api/ops/hooks {event, command, approve}`, `DELETE /api/ops/hooks {event, command}` (relevé du 27/12, `hermes_cli/web_routers/ops.py`) ; `hooksDepuis` rend `null` si le corps n'est pas conforme ; `NOM_EVENEMENT = /^[a-z0-9_]{1,64}$/` | **RÉEL DIRECT** (la route existe ; la lisibilité exacte des numéros de ligne de `K/engine-hermes-outils.ts` est **NON VÉRIFIÉE** dans ce lot) |
| Hooks — liste des événements | `A/donnees-outils.ts:59` et suiv. `EVENEMENTS` (VALID_HOOKS de `hermes_cli/plugins.py`, lue dans l'inventaire 01) | le moteur rend `valid_events` (**48** événements au relevé du 27/12, inventaire 02 §3 ; `H/use-hooks-moteur.ts` `etat: { hooks, evenements }`) | **RÉEL À ADAPTER** : l'aperçu garde une copie en dur ; la source réelle doit prendre `evenements` du moteur (sinon la liste de l'aperçu dérive) |
| `/api/tools/toolsets` | hors Tools & extensions : Hermes › Tool access (`A/donnees-acces-outils.ts:37-68`, 25 groupes) | `K/engine-hermes-reglages.ts:9, 12` ; lecture `GET /api/tools/toolsets` (`:178`), bascule `PUT /api/tools/toolsets/{name}` (`:200`) ; `K/shared/cles-hermes.ts:10, 289` ; 25 toolsets nommés au relevé (`docs/RELEVE-MOTEUR-PARAMETRES.md:126`) | **RÉEL À ADAPTER** (même liste, contrôle par `GET`) |
| `mcp.auto_reload_on_config_change`, `mcp_single_query_discovery_timeout` | hors aperçu, à jamais (`A/donnees-outils.ts:15-17`) | le relevé dit qu'ils ne sont lus que par `hermes info` / le CLI | **SANS DONNÉE RÉELLE** (rien à dessiner) |

### 2.4 Le 4e pli et « Voice » : ajouter à l'aperçu, ou retirer ?

**Le 4e pli.** L'application a quatre plis. L'aperçu les a aussi, mais le 4e —
« Add a repository or server » — y est un **titre-porte** vers un écran
(`A/donnees-outils.ts:249-257`, commentaire : « Un titre qui ouvre l'écran des dépôts
et serveurs, du même rang que les trois plis fermés (choix de l'utilisatrice, 24/12) »).
Ce n'est donc pas une ligne manquante : c'est la même chose dessinée autrement.
Décision à appliquer au lot 4 : c'est l'aperçu qui fait foi → le réel adopte le titre
qui ouvre l'écran ; le pli `depots` de `S/outils-extensions-section.tsx:123` disparaît
au lot 5. Rien à ajouter à l'aperçu.

**« Voice ».** Ce que le moteur possède réellement :

- **aucune clé `voice.*` / `audio.*`** dans le registre des clés du moteur :
  `grep "voice|audio|speech|tts|stt" K/shared/cles-hermes.ts` → 0 résultat ;
- un **groupe d'outils** « Voice — read-aloud », id `tts`, **allumé** par défaut
  (`A/donnees-acces-outils.ts:47`), qui est un interrupteur de toolset lu par
  `GET /api/tools/toolsets` et écrit par `PUT /api/tools/toolsets/{name}`
  (`K/engine-hermes-reglages.ts:178, 200`) ; le relevé nomme le toolset « Voice —
  read-aloud » parmi les 25 (`docs/RELEVE-MOTEUR-PARAMETRES.md:126`) ;
- un réglage `voice` de l'aperçu (`A/donnees-application.ts:81-95` : Read-aloud voice,
  Automatic read-aloud, Voice dictation, Wake word « Coming soon ») qui **n'a pas de
  source** : `S/conversations-section.tsx:10` liste « Composer, Voice, During a turn,
  Documents, Usage statistics » parmi les plis retirés faute de source ;
- un réglage « Dictée vocale » côté moteur ? **NON VÉRIFIÉ** : les routes `audio:transcribe`
  existent côté service (`K/handlers/providers-extensions.ts:109`), mais aucune clé de
  réglage `voice` n'a été trouvée dans `K/shared/cles-hermes.ts`.

**Conclusion, à écrire au plan §10** : le 4e lien « Voice » de « What Hermes can do »
ne doit pas être rétabli dans l'application. Sa cible (`Conversations › Voice`,
ancre `pli-conversations:conversations:voix`) est un réglage d'aperçu sans source. Le
moteur, lui, possède le **toolset** `tts` — sa place réelle est **Hermes › Tool
access** (`A/donnees-acces-outils.ts:47`, où il pointe aujourd'hui vers la ligne
inexistante). Recommandation : dans l'aperçu, soit retirer le renvoi « Voice » de
`A/donnees-outils.ts:236-243` (et laisser « 3 links » comme le réel), soit le pointer
vers la ligne `tts` de Tool access. Le second choix garde la promesse de l'aperçu
(4 liens) sans inventer de réglage. Décision de l'utilisatrice à prendre.

---

## 3. System

### 3.1 L'aperçu (DESIGN-EPURE §63–§65, `design/parametres-v7/DESIGN-EPURE.md:2560-2620`)

- **Carte Application** : deux plis, un état et un bouton par état (`:2567`),
  « Update available », « Update installed », « Up to date » ; gestes « Update »
  (note sur le petit programme Hermes Web, 15 s), « Reload the page », « Last check »
  et « Check now ».
- **Fil en direct** (`:2581-2600`) : quatre étapes `Request sent → Download → Install →
  Check`, phrases du lanceur mot pour mot, rejouées en 9 s (`A/fil-update.tsx:22, 46-59`) ;
  clés partagées `systeme:application:0:1:fait`, `systeme:application:terminee`,
  `systeme:application:rechargee` (`:13-16`).
- **Changelog** (`:2602-2620`) : portes « What's new » et « Update history » — report :
  le lanceur écrira `avant`/`après`, l'application lira `git log`.
- **Carte Last startup** (`:2569`) : celle du lanceur, `S/sante-card.tsx` +
  `desktop/runtime/sante.json` ; « All on · today at 09:10 », sept contrôles, verdict.
- **Carte Hermes (Engine update)** (`:2622-2662`) : pastille + boutons, versions en
  24 px (`0.23.6 → 1.0.8`), notes propres par `sansMarkdown` (`A/notes-moteur.ts:43-62`),
  fil `Request sent → Backup → Update → Check` / `Request sent → Stop → Restore files →
  Check` rejoué en 9 s (`A/fil-moteur.tsx`).
- **Écrans** : `maj-moteur` = « Engine update », `connexion` = « Engine connection »,
  `etapes` = « Engine steps » (`A/recherche-hermes.ts:53-55`) ; pli « Engine » à quatre
  lignes dans `A/page.tsx:3051-3069` (Engine version, Engine update, Engine connection,
  Engine steps).

### 3.2 L'application réelle

- `S/system-section.tsx` (846 l.) : commentaire de tête v3 (`:3-37` : deux cartes, une
  seule grammaire, « zéro accordéon ouvert au repos ») ; props `updateAvailable`
  (`:59`), `appRevision` (`:63`) ; `JALONS` (`:76`) ; `SystemEnteteApp` (`:124`) ;
  `SystemFilApp` (`:272`) ; `SystemSection` (`:762`) ; rendu `:786-844` : titre
  « System » (`:787`), phrase « Two programs work for you : this app, and Hermes. Each
  one updates in one click, and tells you everything, live. » (`:789-791`), carte
  Application (`:795-832`), phrase « Hermes, the engine, updates from its own block :
  Settings › Hermes › Engine. » (`:836-838`), `<SanteCard />` (`:842`).
- `S/sante-card.tsx` : `SanteCard` (`:30`), manifeste `system:sante-manifeste` (`:44`),
  écoute `system:update-state` (`:38`), libellé « Interrupted » / « All on » /
  « In progress » (`:55`).
- `S/agent-motor-card.tsx` (1 471 l.) : `AgentMotorCard` (`:1321`) ; jalons
  (`:82-83`) ; `ApercuNotes` (`:268`, 3 lignes + « Full list (+n) » `:313`) ;
  `ScenarioProbleme` (`:347`, « Copy the message » `:398`, `messageDiagnostic` `:202`) ;
  `FilLive` (`:445`) ; `relierGateway` (`:562`) / `debrancherGateway` (`:604`) ;
  `HistoriqueEtapes` (`:661`) ; repli « Hermes is installed on another machine » (`:746`,
  champs « Engine address » `:757`, « Access code » `:767`, bouton « Connect this
  gateway » `:795`, « Disconnect this gateway » `:820`) ; `libelleEtat` (`:1110-1125` :
  Reconnecting, Updating…, Rolling back…, « Hermes isn't responding », Update available,
  Up to date, Hermes not detected) ; `ActionsEntete` (`:1267`, « Update Hermes » `:1300`,
  « Check again » `:1314`) ; socket : `agent:motor-state` (`:1347-1349`),
  `agent:motor-changed` (`:1357`), `agent:update-log:changed` (`:1358`).
- `K/handlers/agent-motor.ts` : `agent:motor-state` (`:36`, sonde si > 15 min `:39`),
  `agent:update-log` (`:49`), `agent:update-request` (`:62`, acquittement en 1,5 s par
  `Promise.race` `:67-71`), `agent:rollback-request` (`:78`), `agent:check-request` (`:93`),
  `agent:journal` (`:100`).
- **Mise à jour de l'application** : `K/handlers/settings-system.ts:460-490`
  `system:update-request` : si le drapeau existe déjà → `{ ok: true, alreadyRunning: true }`
  (`:471-474`) ; sinon écrit le drapeau (`:476`), réécrit le journal (`:480`) ; le
  lanceur (`desktop/hermes-ui.ps1 | .sh`) le ramasse en ≤ 15 s et raconte dans
  `desktop/runtime/maj.log` (`:451-456`) ; lecture `system:update-log` (`:493`) ;
  vérification `system:update-check` (`:806`).
- **Connexion à la passerelle** : `K/handlers/settings-system.ts:355` `gateway:get`
  (url, tokenSet, mode) ; `:363-443` `gateway:set` : refus d'URL invalide (`:373-376`),
  refus SSRF (`:377-401`), `setGateway(url, token)` (`:415`), persistance SQLite
  `setSetting(GATEWAY_URL_KEY, url)` (`:416`) et du jeton (`:422-423`), diffusion
  `hello` + `models:changed` (`:428-429`). Côté volet, `onConnectGateway` (`:117-120`
  de `S/settings-panel.tsx`) est passé à `HermesSection` (`:240`) puis à la carte moteur.
- **Dossier de travail** : aucune ligne dans System. Il vit dans **Conversations ›
  Working folder** (`S/conversations-section.tsx:5, 142-149`) ; l'aperçu le porte en tête
  de son entrée Application (`A/donnees-application.ts:20-36`).
- **Diagnostic / journaux** : le réel a `ScenarioProbleme` (`S/agent-motor-card.tsx:347`,
  message prêt à copier `:202-218`), `FilLive` (`:445`) et son journal
  `agent:update-log` (`K/handlers/agent-motor.ts:49`) ; `system:update-log` pour
  l'application. L'aperçu a le fil rejoué (`A/fil-moteur.tsx`, `A/fil-update.tsx`) et
  `messageDiagnostic`/`verifieeLe` dans `A/etat-hermes.ts:501`.

### 3.3 Table : chaque écran et ligne de l'aperçu → son réel

| Ligne / écran de l'aperçu | Réel | Nature |
| --- | --- | --- |
| En-tête « System » + phrase des deux programmes | `S/system-section.tsx:787-791` (phrase présente côté réel, absente de l'aperçu — matrice 03 §3.10) | **ABSENT DE L'APERÇU** → à ajouter à l'aperçu |
| Carte Application : état + bouton par état | `S/system-section.tsx:795-832` ; `useVerificationMaj` (`:430`), `useJournalMaj` (`:626`), `JALONS` (`:76`) | **RÉEL À ADAPTER** : le dessin réel existe (une carte), l'aperçu le coupe en deux plis ; l'aperçu fait foi (plis + portes) → l'adaptateur branche `majEtat`, `majDone`, `prodeMajCheck` sur la source |
| « Update » / « Reload the page » | réel : `system:update-request` (`K/handlers/settings-system.ts:460`) + journal ; état partagé `hello.update` / `system:update-state` (`S/sante-card.tsx:38`, `S/system-section.tsx:34`) | **RÉEL À ADAPTER** |
| Fil « Request sent → Download → Install → Check » | `S/system-section.tsx` `SystemFilApp` (`:272`) + `fil-live.tsx` (`traduireLigneApp`, cité `:48` ; `S/fil-live.tsx` existe) | **RÉEL DIRECT** (le fil réel lit le journal ; l'aperçu le rejoue) |
| « What's new » / « Update history » (changelog) | **aucune source** : ni journal de versions ni `avant`/`après` écrit par le lanceur (DESIGN-EPURE `:2608-2611` : « au report, le lanceur enregistre `avant` et `après` ») | **À BÂTIR** (source à créer dans le lanceur) ; à retirer de l'aperçu d'ici là, ou laissé comme démonstration `complement` non branché en réel |
| Carte « Last startup » | `S/sante-card.tsx:30-67` (`system:sante-manifeste` `:44`, « All on » `:55`) ; `desktop/runtime/sante.json` (`A/donnees-application.ts` citation 648-652) | **RÉEL DIRECT** (mêmes mots ; noms des contrôles encore en français côté lanceur — DESIGN-EPURE `:2569`, `:2579`) |
| Pli « Engine » (4 lignes) | `A/page.tsx:3051-3069` (aperçu) ; côté réel : la carte moteur vit dans Hermes › Engine (`S/settings-panel.tsx:221-241` `HermesSection`), `AgentMotorCard` (`S/agent-motor-card.tsx:1321`) | **RÉEL À ADAPTER** |
| « Engine version » | `installed` de `agent:motor-state` (`K/handlers/agent-motor.ts:36`), version lue par `hermes --version` (DESIGN-EPURE `:2628`) | **RÉEL DIRECT** |
| « Engine update » → écran Engine update (`maj-moteur`) | `AgentMotorCard` : « Update Hermes » (`S/agent-motor-card.tsx:1300`) → `agent:update-request` (`K/handlers/agent-motor.ts:62`) → `hermes update --backup` (`:53-54`) ; « Check again » (`S/agent-motor-card.tsx:1314`) → `agent:check-request` (`K/handlers/agent-motor.ts:93`) ; retour arrière → `agent:rollback-request` (`:78`) | **RÉEL DIRECT** |
| « Engine connection » → écran Engine connection (`connexion`) | `AgentMotorReplis` (`S/agent-motor-card.tsx:711-826`) : « Connect this gateway » (`:795`) → `gateway:set` (`K/handlers/settings-system.ts:363`) | **RÉEL DIRECT** |
| Champ « Address » | `S/agent-motor-card.tsx:757` « Engine address » | **RÉEL DIRECT** |
| Champ « Access code » | `S/agent-motor-card.tsx:767` « Access code » (type password) | **RÉEL DIRECT** — ne jamais recopier la valeur |
| Bouton « Disconnect this gateway » (réel `:820`) | absent de l'aperçu | **ABSENT DE L'APERÇU** → à ajouter |
| « Engine steps » (`etapes`) | l'aperçu montre encore un exemple (DESIGN-EPURE `:2647` « les étapes d'Historique du pli (« Engine steps ») montrent encore des exemples (v0.21.0) ») ; le réel : `HistoriqueEtapes` (`S/agent-motor-card.tsx:661`) lit `journal` de `agent:motor-state` / `agent:journal` (`K/handlers/agent-motor.ts:100`) | **RÉEL À ADAPTER** (la ligne d'aperçu lit `A/etat-hermes.ts:251` `ETAPES` en dur) |
| Notes de version « What's new in Hermes Agent v1.0.8 » | `A/notes-moteur.ts` (notes réelles relues le 23/12) ; réel `ApercuNotes` (`S/agent-motor-card.tsx:268`) montre le Markdown brut coupé à 4 000 signes (DESIGN-EPURE `:2635, 2660`) | **RÉEL À ADAPTER** : rendre les notes avec `sansMarkdown` (`A/notes-moteur.ts:43-62`) |
| Panneau Diagnostic / « Copy the message » | `S/agent-motor-card.tsx:347-408` (`messageDiagnostic` `:202`) | **RÉEL DIRECT** — l'aperçu l'a laissé de côté (§66 `:2647`) → **ABSENT DE L'APERÇU**, à ajouter si l'utilisatrice veut la parité |
| « Hermes is installed on another machine » (repli réel `:733-747`) | absent de l'aperçu (l'aperçu a un écran dédié `connexion`) | **RÉEL À ADAPTER** (même geste, deux dessins) |
| Réglages de l'aperçu : « Installed version », « Automatic check », « Check frequency », « Update history » | retirés par la §63 (`:2566`) ; aucune source | **SANS DONNÉE RÉELLE** |
| Version de l'application | « l'application ne montre jamais sa version » (`:2562`) | **SANS DONNÉE RÉELLE** |
| État « Check failed — The service didn't respond (8 s) » | non construit (DESIGN-EPURE `:2570`) | **À BÂTIR** |

### 3.4 Les gestes à haut effet : comment ils se logent dans le dessin de l'aperçu

Règle : **l'effet ne change pas**, seul le dessin change. Trois règles de
branchement, dans l'ordre :

1. **La mise à jour de l'application** (drapeau + lanceur). L'écran de l'aperçu
   « Engine update »/pli Application garde son bouton unique. La source réelle appelle
   `emitAck("system:update-request")` (`K/handlers/settings-system.ts:460`) et lit le
   journal par `system:update-log` (`:493`) + l'abonnement `system:update-log:changed`
   (`S/system-section.tsx:578`). Deux issues à rendre dans la forme de l'aperçu :
   `alreadyRunning: true` (`:471-474`) → le fil reprend le journal existant au lieu de
   repartir de zéro ; erreur → le message de `error` dans le `SystemEnteteApp`
   (`S/system-section.tsx:827-831`). **Aucune écriture nouvelle** : le bouton n'écrit
   que le drapeau, comme aujourd'hui. Le fil de l'aperçu (`A/fil-update.tsx`) devient
   le rendu des phrases réelles de `traduireLigneApp` (`S/fil-live.tsx`) au lieu du
   rejeu de 9 s ; les jalons `JALONS` (`S/system-section.tsx:76`) restent.
2. **La mise à jour du moteur** (`hermes update --backup`). Le bouton « Update Hermes »
   de l'écran de l'aperçu appelle `agent:update-request` (`K/handlers/agent-motor.ts:62`) ;
   l'acquittement arrive en ≤ 1,5 s (`Promise.race`, `:67-71`) et le verdict long par
   `agent:motor-changed` (`:61`, écouté `S/agent-motor-card.tsx:1357`). L'aperçu doit
   accepter le cas « `{ ok: true, started: true }` puis silence » : c'est le fil qui
   finit. Le retour arrière reste la Confirmation réelle (`S/agent-motor-card.tsx:1448-1467`,
   « Roll back to Hermes X? ») ; pas de bouton au repos (DESIGN-EPURE `:2634`).
3. **Le jeton de la passerelle** (`gateway:set`). L'écran « Engine connection » de
   l'aperçu garde ses deux champs (Address, Access code) et son bouton « Connect this
   gateway ». La source réelle appelle `gateway:set { url, token }`
   (`K/handlers/settings-system.ts:363`) ; trois refus à rendre mot pour mot :
   « Invalid URL — expected ws://… or http(s)://… » (`:374`), le refus SSRF
   (`:397-398`), « Unreadable URL » (`:403`) ; le succès dit `mode` et `url`
   (`:430-435`). Le jeton **n'est jamais relu ni affiché** : `gateway:get` ne rend que
   `tokenSet: Boolean(...)` (`:356-360`). Le champ reste vide, avec un indice
   « laisser vide pour garder le jeton » — **cette mention n'existe pas aujourd'hui**
   (NON VÉRIFIÉ côté aperçu : l'aperçu ne peut montrer `tokenSet` que si la source le
   lui donne). Débrancher : `gateway:set { url: "" }` (`S/agent-motor-card.tsx:616`),
   bouton « Disconnect this gateway ».
   **Interdiction absolue** : ni le jeton, ni une clé, ni une valeur de `.env` dans un
   document, un écran d'aperçu, un jeu d'essai ou une capture.

---

## 4. Les points du menu

| Entrée | Condition réelle qui allume le point | Source réelle | Aperçu (pour mémoire) |
| --- | --- | --- | --- |
| **Skills** | **pas de point** — aucun prop de point sur le rail (`S/rail-sections.tsx:15-35` : `section, choisir, ouvrirBloc, extUpdate, updateAvailable, serverVersion`) ; aucun calcul dans `S/settings-panel.tsx:193` (seul `extUpdate` existe) | `S/rail-sections.tsx:15-35` ; `S/settings-panel.tsx:193` | l'aperçu n'en dessine pas non plus (**NON VÉRIFIÉ** : aucune ligne lue dans `A/page.tsx` 1856-1870 sur le point des entrées) |
| **Providers** | **pas de point** — rien dans le rail ni dans le panneau ; l'aperçu a `alarmeProviders` (« une clé attend — à tester, refusée ou épuisée », `A/donnees-providers.ts:490-496`) mais l'application ne l'a pas | `S/rail-sections.tsx:15-35` ; `S/settings-panel.tsx:193` | l'aperçu allume le point Providers depuis `alarmeProviders` (`A/donnees-providers.ts:490-496`) — l'aperçu fait foi pour ce qui se voit : **à porter** ? Décision : la règle « une ligne sans donnée réelle ne se dessine pas » ne s'applique pas ici, la donnée existe (`keyStatusLabel` `H/use-providers.ts:370-373`, `status`, `keyStatusLabel`) → le point est **à bâtir** : `some` sur `api.providers` (`sansCle` exclus, `status !== "ok"` ou `testedAt` absent) + `comptesApi` états non connectés. Non fait aujourd'hui |
| **Tools & extensions** | **une extension a une mise à jour** : `api.extensions.some((e) => e.updateAvailable)` | `S/settings-panel.tsx:193` ; pastille `S/rail-sections.tsx:86-91` (`bg-warning`, `aria-label="Update available"`) ; `ExtensionView.updateAvailable` (`K/shared/chat-protocol.ts:516-536`) | l'aperçu allume depuis `alarmeProviders` / une extension à mettre à jour — **ligne exacte NON VÉRIFIÉE** |
| **System** | **une révision de l'application est disponible** : `updateAvailable` (prop du panneau, `S/settings-panel.tsx:113, 266`), alimentée par `hello.update` / `system:update-state` (`S/system-section.tsx:34` ; `K/shared/chat-protocol.ts:405-407` : « le front badge l'onglet Système et l'engrenage, même volet fermé ») ; pastille `S/rail-sections.tsx:95-100` (`aria-label="Application update available"`) ; l'engrenage du bandeau la porte aussi (`src/components/chat/chat-header.tsx:422-433`) | `S/settings-panel.tsx:193, 266` ; `S/rail-sections.tsx:95-100` ; `src/components/chat/chat-header.tsx:431-433` | l'aperçu allume depuis `alarmeSysteme` (`A/donnees-application.ts:671`) |

**Points à noter pour le lot 4** :

- le point « System » de l'application est la **révision de l'application** (« v0.3.3 —
  révision disponible sur GitHub », `S/rail-sections.tsx:31-32`), **pas** une mise à
  jour du moteur ; la mise à jour du moteur n'allume aucun point du rail
  (`alarmeHermes` de l'aperçu, `A/etat-hermes.ts:489`, n'a pas d'équivalent réel lu) ;
- il n'y a **aucun point** sur Skills ni sur Providers aujourd'hui. Si l'utilisatrice
  veut les points de l'aperçu (clé à tester chez Providers), c'est **À BÂTIR** côté
  application, sur des données qui existent déjà ;
- la condition exacte de `extUpdate` (`e.updateAvailable` seul, sans regarder `enabled`
  ni `pinned`) : `S/settings-panel.tsx:193` ; une extension désactivée avec une mise à
  jour allume donc le point — **comportement constaté par lecture**.

---

## 5. Les écrans sans porte réelle (pour la section 10 du plan)

| Écran / ligne de l'aperçu | Raison | Source | Verdict |
| --- | --- | --- | --- |
| Skills : bouton « Open folder » (fiche) | aucun geste réel n'ouvre un dossier : 0 occurrence dans `src` hors aperçu, 0 dans `K/` | `A/explorateur-skills.tsx:852-857` ; recherches `Open folder|showItemInFolder|explorer.exe|open-folder|reveal` → 1 seule (l'aperçu), 0 dans `K/` | **ligne à retirer de l'aperçu** (ou porte à bâtir : un handler `skills:open-folder` côté service — rien n'existe) |
| Skills : pastille et section « By project » | l'application ne donne aucun dossier de travail aux sessions | `S/skills-objets.ts:6` ; provenances `K/shared/chat-protocol.ts:544` | **ligne à retirer de l'aperçu** |
| Skills : état « premier démarrage » (`premier-demarrage`) | aucun state réel dans `H/use-skills.ts` / `H/use-providers.ts` | `H/use-skills.ts:148-166` ; `H/use-providers.ts:92-97` | **état d'aperçu seul** — jamais rendu par la source réelle |
| Providers : liste des modèles par fournisseur (fiche) | l'application n'expose que `modelCount` | `S/providers-fiche.tsx:461-487` ; `K/shared/chat-protocol.ts:469-487` | **ligne à retirer de l'aperçu** (garder le compte) — ou porte à bâtir (route `/api/model/options` déjà lue par `probeModels`, `K/engine-providers.ts:166`, mais non exposée par fiche) |
| Providers : « Web chats » — liste des sites | `H/use-webchat.ts` lit `webchat:status` (`K/handlers/settings-system.ts:522`) ; les sites viennent du service (`FICHES`, `K/handlers/settings-system.ts:531-533`) ; le nombre de sites et leurs libellés : **NON VÉRIFIÉ** dans ce lot | `S/providers-chats-web.tsx:154-193` | **RÉEL** (pas dans cette liste) — à confirmer au lot 4 |
| Tools & extensions : 4e lien « Voice — dictation and read-aloud » | cible `Conversations › Voice` : pli d'aperçu sans source ; le moteur a le toolset `tts`, pas un bloc Voice | `S/outils-extensions-section.tsx:13-15` ; `S/conversations-section.tsx:10` ; `A/donnees-acces-outils.ts:47` | **ligne à retirer de l'aperçu**, ou repointer vers `Hermes › Tool access` ligne `tts` (voir 2.4) |
| System : « What's new » / « Update history » (changelog) | le lanceur n'écrit pas encore `avant`/`après` | DESIGN-EPURE `:2608-2611` | **porte à bâtir** (lot lanceur + `git log`) ; en attendant, ne pas dessiner en réel |
| System : note « Two programs work for you… » | présente dans l'application, absente de l'aperçu | `S/system-section.tsx:789-791` | **à ajouter à l'aperçu** (ce n'est pas une porte) |
| System : « Disconnect this gateway » | présent dans l'application, absent de l'aperçu | `S/agent-motor-card.tsx:801-822` | **à ajouter à l'aperçu** |
| System : écran « Engine steps » (exemples v0.21.0) | l'aperçu montre des exemples ; le réel lit le journal | `A/etat-hermes.ts:251` ; `S/agent-motor-card.tsx:661` | **ligne à brancher** (source réelle `journal`) |
| System : « Check failed — The service didn't respond (8 s) » | état non construit | DESIGN-EPURE `:2570` | **À BÂTIR** |
| Providers : point du rail (clé à tester, refusée, épuisée) | aucune condition réelle dans le rail | `S/rail-sections.tsx:15-35` ; `A/donnees-providers.ts:490-496` | **À BÂTIR** si l'utilisatrice veut le point de l'aperçu |

---

## 6. Les tests

Rappel du plan (`00-PLAN.md:§6`) : les gestes qui écrivent ne se jouent **jamais** sur
la pile vivante ; ils se jouent sur une pile isolée
(`bun scripts/run-tests.ts --e2e --iso <filtre>`, `scripts/run-tests.ts:22`) ou sur des
données fictives. Le filtre porte sur le **nom du fichier** (`scripts/run-tests.ts:37-38`).
En mode isolé, `test-providers-flow.ts` apporte son propre faux moteur et passe en
tête (`scripts/run-tests.ts:164-169`) ; `test-artifact-flow`, `test-expert-flow`,
`test-memory-flow`, `test-system-prompt-flow`, `test-single-tab` sont ignorés
(`scripts/run-tests.ts:172-178`).

### 6.1 Banques unitaires (à jouer avant tout, sans pile)

| Banque | Ce qu'elle juge | Périmètre du lot |
| --- | --- | --- |
| `scripts/test-providers-flow.ts` | fournisseurs, clés, extensions (faux moteur) | Providers |
| `scripts/test-providers-wallets.ts`, `test-providers-quota.ts`, `test-providers-opencode.ts`, `test-providers-zai-coding.ts` | états des clés, quotas, fournisseurs particuliers | Providers |
| `scripts/test-storage-flow.ts` | documents générés | Storage / System |
| `scripts/test-gateway-flow.ts`, `test-gateway-reel.ts`, `test-gateway-canonique.ts`, `test-gateway-pinned-relay.ts` | connexion passerelle, jeton | System (Engine connection) |
| `scripts/test-versions-flow.ts`, `scripts/test-version-flow.ts` | mise à jour, révisions (banques citées par `scripts/run-tests.ts:381`) | System |
| `scripts/test-outils-extensions.ts` | annonces (comptes, pluriels), blocs fermés | Tools & extensions |
| `scripts/test-hermes-reglages.ts`, `test-hermes-reglages-cles.ts` | clés du moteur, toolsets | Tools & extensions + Tool access |
| `scripts/test-agent-motor-flow.ts` | carte moteur, mise à jour, retour | System (Engine update) |
| `scripts/test-motor-rest-flow.ts` | carte moteur REST | System |
| `scripts/test-fil-live.ts` | fil live, étapes, traductions | System |
| `scripts/test-webchat-flow.ts` | chats du web, navigateur de pilotage | Providers |
| `scripts/test-settings-registry.ts` | registre des réglages (clés hors registre refusées) | tous |
| `scripts/test-source-guards.ts` | garde-fous de source | tous |
| `scripts/test-fil-live.ts` | phrases et jalons | System |

### 6.2 Pile isolée (`--e2e --iso`)

```bash
bun scripts/run-tests.ts --e2e --iso providers
bun scripts/run-tests.ts --e2e --iso storage
bun scripts/run-tests.ts --e2e --iso gateway
bun scripts/run-tests.ts --e2e --iso version
bun scripts/run-tests.ts --e2e --iso webchat
bun scripts/run-tests.ts --e2e --iso agent-motor
bun scripts/run-tests.ts --e2e --iso reglages
```

À jouer **par le lot 4** dès qu'un adaptateur touche un geste qui écrit (ajout de clé,
de fournisseur, bascule de skill, `gateway:set`, `system:update-request`) — sur la
pile jetable (ports 3313/3314, `scripts/run-tests.ts:152-160`).

### 6.3 Ce que le vérificateur regardera en premier

1. **Le verdict de l'outil de mesure** (`appariement-mesure.py`, plan §6) : comparaison
   des squelettes aperçu ↔ application sur Skills, Providers, Tools & extensions,
   System, aux deux tailles ; personne ne déclare un lot fini sans ce verdict.
2. **La cheminée des gestes jusqu'à la route** : chaque geste de l'explorateur appelle
   la source → le hook → le handler → la route (tableaux §1.3, §1.4). Un geste qui
   n'écrit nulle part est un échec.
3. **Aucune donnée d'aperçu dans l'écran réel** : pas de `TOTAL = 236`, pas de
   `SKILLS_INSTALLES`, pas de `CATALOGUE_COMPTES` fictif, pas de `VERSION_PUBLIEE`
   en dur, pas d'exemples v0.21.0.
4. **Aucun secret** : jamais de jeton ni de clé dans l'écran, le DOM, un jeu d'essai
   ou une capture ; `gateway:get` ne rend que `tokenSet` (`K/handlers/settings-system.ts:356-360`).
5. **Les états honnêtes** : une erreur dit le message réel (`SILENT_SERVICE`,
   `ERREUR_SKILLS`), un vide dit le mot du réel, le moteur éteint dit `BANDEAU_SKILLS`.
6. **Contrôles de code** (règles d'agent, plan §11) : `tsc` ×3, eslint sur les fichiers
   touchés, `bun scripts/test-source-guards.ts`, cliquet sur les fichiers existants,
   tests unitaires du périmètre.
7. **Les points du rail** : Skills et Providers sans point (sauf décision), Outils et
   System avec leur point réel ; aucun point inventé.
8. **Le compte de la couverture** : rien de ce qui marche n'est parti avant que sa
   nouvelle place marche (« Rien de ce qui marche ne part avant que sa nouvelle place
   marche », plan §3).

---

## 7. Plan d'implémentation (étapes ordonnées et vérifiables)

Fichiers neufs à créer :

- `src/components/settings/reel/ajouts/source-skills.ts` — adaptateur Skills
  (`SkillsApi` → `SourceSkills`) ;
- `src/components/settings/reel/ajouts/source-providers.ts` — adaptateur Providers
  (`ProvidersApi`, `useComptes`, `useWebchat` → `SourceProviders`) ;
- `src/components/settings/reel/ajouts/source-outils.ts` — adaptateur Tools &
  extensions (`useReglagesCles`, `useHooksMoteur`, `api.extensions`, `api.installAnything`) ;
- `src/components/settings/reel/ajouts/etats.ts` — projection des états réels
  (chargement, vide, erreur, moteur éteint) sur les états de l'aperçu ;
- `src/components/settings/reel/systeme/source-systeme.ts` — adaptateur System
  (application : `system:update-check`, `system:update-request`, `system:update-log` ;
  moteur : `agent:*` ; passerelle : `gateway:get`/`gateway:set` ; healthy : `system:sante-manifeste`) ;
- `src/components/settings/reel/systeme/notes.ts` — rendu des notes du moteur par
  `sansMarkdown` (repris de `A/notes-moteur.ts:43-62`, sans recopier le composant
  d'aperçu) ;
- `src/components/settings/reel/dossiers.ts` (ou équivalent dans `ajouts/`) — les
  points du menu calculés sur l'état réel (extension à mettre à jour, révision de
  l'application, clé à tester — si décision).

Étapes (chacune vérifiable, dans l'ordre) :

1. **Contrat** — ajouter `source` à `OutilsGrille` (`A/explorateur-skills.tsx:496-501`)
   et à `OutilsGrilleProviders` (`A/explorateur-providers.tsx:427`), types dans
   `A/source.ts`. **Note du 27/12** : le lot 1a (autre agent) est en train de créer
   `A/source.ts`, `A/parametres.tsx` et `A/navigation.ts` (fichiers non suivis vus par
   `git status --short`) ; le lot 4 partira de leurs contrats, sans les réécrire. Vérif :
   `tsc` ; l'aperçu, avec sa source de démonstration, rend **exactement** la même chose
   qu'avant (mesure `appariement-mesure.py`, verdict inchangé).
2. **Source de démonstration** — sortir `SKILLS_INSTALLES`, `TOTAL`, `objetsProviders`,
   `alarmeProviders` dans une `source-apercu.ts` ; la table en dur n'est plus importée
   par l'explorateur. Vérif : mesure inchangée ; `test-source-guards.ts`.
3. **Source réelle Skills** — `useSkills` + `emitAck` ; brancher `basculer`,
   `enregistrerTexte`, `remettre`, `desinstaller`, `installer`, `creer`, `mettreAJour`,
   `maintenance`, `lireTexte` ; retirer la pastille « By project » et le bouton
   « Open folder » de la source réelle (rendus seulement par la démo). Vérif :
   `bun scripts/run-tests.ts skills` puis `--e2e --iso reglages` (geste qui écrit).
4. **Source réelle Providers** — `useProviders` + `useComptes` + `useWebchat` ;
   brancher tous les gestes du tableau §1.4 ; retirer la liste des modèles de la source
   réelle (garder le compte). Vérif : `scripts/test-providers-flow.ts`,
   `--e2e --iso providers`.
5. **Tools & extensions** — source réelle (clés `mcp.*`, `plugins.*`, `hooks_auto_accept`
   via `useReglagesCles` ; hooks via `useHooksMoteur` ; liste des événements prise de
   `etat.evenements` et non de `EVENEMENTS` en dur) ; adopter le **titre-porte** de
   l'aperçu pour les dépôts ; retirer le 4e lien Voice (ou le repointer, selon
   décision). Vérif : `scripts/test-outils-extensions.ts`, `test-hermes-reglages-cles.ts`.
6. **System** — source réelle : carte Application (plis + bouton, `system:update-check`,
   `system:update-request`, journal live), carte Last startup (`system:sante-manifeste`),
   carte Engine (`agent:*`), écran Engine connection (`gateway:get/set`, jeton jamais
   affiché), notes par `sansMarkdown`, ajout des lignes absentes de l'aperçu (phrase des
   deux programmes, « Disconnect this gateway »), journal réel pour « Engine steps ».
   Vérif : `scripts/test-fil-live.ts`, `test-agent-motor-flow.ts`,
   `test-gateway-flow.ts`, puis `--e2e --iso gateway` et `--e2e --iso version` sur pile
   isolée.
7. **Points du menu** — calcul réel dans le panneau : `extUpdate` inchangé
   (`S/settings-panel.tsx:193`), `updateAvailable` inchangé (`:266`), rien sur Skills,
   rien sur Providers sauf décision ; les passer à la forme de l'aperçu. Vérif : mesure
   du rail, un test qui allume/éteint `updateAvailable` sur des données fictives.
8. **Mesure et bilan** — lancer `appariement-mesure.py` sur les quatre entrées, relire
   les captures, écrire le rapport dans `docs/parametres-appariement/rapports/`, mettre
   à jour `docs/parametres-appariement/00-PLAN.md` §10 et §12 (journal des lots).

### Ce qu'il ne faut pas toucher

- **Aucun fichier de l'aperçu tant que le lot 1a découpe `A/page.tsx`** (autre agent en
  cours) : le lot 4 ne touche ni `A/page.tsx`, ni `A/ecrans-hermes.tsx`, ni
  `A/donnees-application.ts`, ni `A/explorateur-skills.tsx`, ni
  `A/explorateur-providers.tsx`, ni `A/source.ts` **avant** que la bibliothèque soit
  posée (étape 1) ; la phase préparation (ce document) ne modifie rien du tout.
- **Le registre des clés du client** `src/lib/settings.ts` (29 clés) et la table de
  correspondance du moteur `K/shared/cles-hermes.ts` : aucune clé nouvelle sans passer
  par `scripts/test-settings-registry.ts`.
- **Les handlers** `K/handlers/skills.ts`, `providers-extensions.ts`,
  `settings-system.ts`, `agent-motor.ts`, `comptes.ts` : les gestes existent déjà, on
  ne fait que les câbler au dessin. Pas de nouvelle route au lot 4 (sauf porte bâtie
  décidée : `open-folder`, `avant`/`après` du lanceur — lots séparés).
- **Le lanceur** (`desktop/hermes-ui.ps1 | .sh`, `desktop/runtime/*`) et
  `S/settings-panel.tsx` (hors la ligne de props à passer) : la mise à jour par drapeau
  et la persistance du jeton restent telles quelles.
- **Les anciens composants de dessin du panneau réel** (`S/skills-*.tsx`,
  `S/providers-*.tsx`, `S/outils-*.tsx`, `S/system-section.tsx`, `S/agent-motor-card.tsx`,
  `S/sante-card.tsx`) : ils partent au **lot 5**, pas ici ; d'ici là, les deux rendus
  coexistent — aucune régression ne doit apparaître sur le panneau réel actuel.
- **Ne jamais lire un `.env`**, ne jamais recopier un jeton de passerelle ou une clé
  de fournisseur, ne jamais écrire une valeur secrète dans un jeu d'essai, un document
  ou une capture.

### Questions laissées à l'utilisatrice

1. **Voice** (Tools & extensions) : retirer le 4e lien de l'aperçu (« 3 links »), ou
   le repointer vers `Hermes › Tool access` ligne `tts` ? (2.4)
2. **Point du rail Providers** : bâtir le point « une clé attend » de l'aperçu
   (`A/donnees-providers.ts:490-496`) sur les données réelles, ou laisser sans point
   comme aujourd'hui ? (§4)
3. **Changelog de l'application** : retirer « What's new » / « Update history » de
   l'aperçu jusqu'à ce que le lanceur écrive `avant`/`après`, ou bâtir cette source
   d'abord ? (§3.3)
4. **Ligne « Open folder »** (fiche d'un skill) : retirer de l'aperçu, ou bâtir un
   geste côté service ? (§5)
5. **Liste des modèles par fournisseur** : retirer de l'aperçu (garder le compte),
   ou exposer les modèles par fournisseur ? (§5)

---

*Fin du 07. NON VÉRIFIÉ dans ce lot : les numéros de ligne exacts de
`K/engine-hermes-outils.ts` (routes hooks), de `A/explorateur-providers.tsx` 1300-1600
(geste de mise à jour d'un dépôt), la couverture exacte de la loupe réelle pour les
skills, la ligne du point Providers dans l'aperçu (`A/page.tsx`), et la présence d'un
réglage « dictée » dans les clés du moteur.*
