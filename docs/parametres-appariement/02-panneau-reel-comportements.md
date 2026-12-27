# 02 — Le PANNEAU RÉEL (`src/components/settings/`) : ce qui FAIT, ce qui DESSINE

> Inventaire en lecture seule, 27/12/2026. Branche `main`, commit `ddd2efe`.
> But : savoir exactement ce qui doit survivre intact quand le rendu sera remplacé
> par celui de l'aperçu (`src/app/parametres-apercu/`), et où les deux couches se séparent.
> Convention : `fichier:ligne` cite ce qui a été lu. « NON VÉRIFIÉ » = pas lu, pas déduit.
> Chemins : `S/` = `src/components/settings/`, `H/` = `src/hooks/`, `K/` = `mini-services/hermes-chat/`
> (`K/handlers/`, `K/engine-*.ts`, `K/shared/`), `A/` = `src/app/parametres-apercu/`.

## 0. Vue d'une phrase

- Le panneau réel est un **dialogue Radix posé sur le chat** (`S/parametres-dialogue.tsx:46-71`), pas une page.
  L'aperçu est une **page entière** (`A/page.tsx:2614-2636`, `min-h-screen`).
- Tout ce qui FAIT vit dans **19 hooks** (`src/hooks/use-*.ts`) et **un service socket**
  (`K/index.ts:88-115`, ~40 `register*Handlers`). Les composants de `S/` ne font que
  dessiner et appeler les hooks.
- Le volet (860 px) **n'a pas de sous-écrans** : ce qui ouvrait un écran dans l'aperçu
  déplie ici son contenu sous la ligne (`S/plis.tsx:5-7`). Seules Skills et Providers
  ont des pages « bord à bord » avec fiches (`S/entrees.ts:32-57`, `page: true`).
- L'aperçu n'a **pas d'entrée « Tools & extensions »** ni de plis MCP / Plugins / Hooks
  (A/`donnees-ajouts.ts` ne connaît que `skills` et `providers`, l.369 et l.542).
- Le registre client (`src/lib/settings.ts:54-373`, 29 clés) et les clés moteur
  (`K/shared/cles-hermes.ts:108-211`, ~60 clés sur 5 écrans) sont **deux mondes** ;
  `EtatHermes` (`A/etat-hermes.ts:160-189`) en mélange un troisième.

---

## 1. Le cadre réel

### 1.1 Ouverture depuis le chat

| Élément | Où | Effet |
| --- | --- | --- |
| État `settingsOpen` | `src/app/page.tsx:339` | `useState(false)` |
| Bouton du bandeau | `src/components/chat/chat-header.tsx:412-451` | `onOpenSettings` ; `title` = « Settings » ou « Update available — open Settings → System » (l.11) ; point `bg-warning` si mise à jour (l.20-22) |
| Deux boutons | `src/app/page.tsx:587`, `:604` | tous deux `onOpenSettings={() => setSettingsOpen(true)}` |
| Rendu | `src/app/page.tsx:703-704` | `<ParametresDialogue open={settingsOpen} onOpenChange={setSettingsOpen} …>` ; `onConnectGateway={chat.connectGateway}` (l.716) |
| Raccourci clavier | — | **NON VÉRIFIÉ** (aucun `KeyComma`/`","` trouvé dans `src/app/page.tsx` par grep) |

### 1.2 `parametres-dialogue.tsx` (83 lignes) — la fenêtre

- `CLASSE_VOLET` : `w-full min-[1100px]:w-[860px] min-[1100px]:max-w-[860px] min-[1100px]:rounded-r-[22px] min-[1100px]:border-r` (`S/parametres-dialogue.tsx:16-22`).
- `CLASSE_PAGE` : `w-full max-w-none border-0` (l.26-27) — la page « bord à bord » n'a ni bord ni rayon.
- `Dialog.Root open onOpenChange` (l.46) ; `Overlay` masqué si page (l.48-54) ;
  `Content` reçoit `onEscapeKeyDown` (l.55-62) ; `Title` sr-only « Settings » (l.63) ;
  le corps passe de `flex-col` à `flex-row` à partir de `min-[1100px]` (l.64-71) ;
  le bouton fermer (X) n'existe que dans le volet (l.73-78).
- Point de rupture réel : **1100 px**. Aperçu : `sm` (640 px) pour le rail (`A/page.tsx:1906`), 860 px pour le volet (`A/page.tsx:2047`).

### 1.3 `settings-panel.tsx` — le chef d'orchestre

- Section par défaut : `"interface"` (l.143). Entrée demandée : `blocHermes` (l.146) ; `engineGateway` (l.148) ; `page = enPageEntiere(section)` (l.151).
- `nav = useNavigationPage(section)` (l.153). `useSkills(open && section === "skills")` (l.156) — Skills n'est lu qu'à l'ouverture.
- **Remise à zéro à chaque ouverture** : section ← `"interface"`, bloc Hermes ← `null` (l.161-165).
- `apiRef.current?.refresh()` à l'ouverture (l.180-187).
- `goto(id, bloc)` (l.198-203) : `setSection(id)`, `setBlocHermes(bloc)`, puis `requestAnimationFrame` → focus.
- Table des panneaux (l.209-250) ; `pane` courant (l.252) ; `ParametresDialogue` avec `onEscapeKeyDown={nav.surEscape}` (l.255-260) ;
  `RailSections` (l.261-268) ; colonne de contenu (l.274) ; zone de défilement **remontée à chaque changement de section** (`key={section}`, l.276-292 ; `px-5` puis `min-[1100px]:px-[34px]`) ;
  `PageEntiere` ou le panneau (l.280-291) ; `PiedVolet` (l.296).
- `PiedVolet` (`S/pied-volet.tsx:21-45`) : « Hermes is off » + InfoTip, la note (`role=status`), « N pending » + InfoTip.

### 1.4 Le rail — `rail-sections.tsx`, `entrees.ts`, `rail-familles.tsx`

- `SECTIONS` (`S/entrees.ts:32-57`) : 11 entrées, `page: true` pour `skills` et `providers` ; `SectionIdPage` (l.61). Trois familles (`S/rail-familles.tsx:16-31`).
- Nav : `min-[1100px]:w-[208px]` ; sous 1100 px le rail devient une barre horizontale défilante (`max-[1100px]:flex-row overflow-x-auto`) (`S/rail-sections.tsx:37-40`).
- Marque en tête (l.41-49), `LoupeReglages` (l.51), entrées (l.53), `Button` avec `aria-current` (l.60-101).
- Deux points d'alerte : outils (`extUpdate`, l.86-91), système (`updateAvailable`, l.95-100). Version du service en pied (l.110-112).

### 1.5 `page-entiere.tsx` (170 lignes) — la navigation des pages Skills / Providers

- Type `NavigationPage` (l.19-34) : `ecran`, `note`, `ouvrir`, `retour`, `dire`, `surEscape`, `boutonRetourRef`.
- `useNavigationPage(section)` (l.36-80) : la note vit **6 s** (l.52-56) ; à la fermeture d'un écran le **focus revient au bouton `porte-${id}`** (l.58-63) ;
  `ouvrir(id)` (l.65-69), `retour()` (l.70-73), `dire(message)` (l.74), `surEscape` (l.75-78).
- `escapeDuDialogue` (l.85-90) — voir §1.7.
- `EnTetePage` (l.94-124) ; `PageEntiere` → `PageProviders` / `PageSkills` (l.126-170) ; focus sur le bouton retour (l.146-148).

### 1.6 `loupe-reglages.tsx` (273 lignes) — la loupe

- Source : **le registre client seulement** (`src/lib/settings.ts`) et **uniquement les clés `fork.*`** (`S/loupe-reglages.tsx:99-103`, `SANS_ECRAN` l.88) + trois entrées explicites (`ENTREE_EXPLICITE`, l.80-84). Les clés `hermes.*` ne sont **pas** indexées.
- Titres de blocs (l.39-50), bloc des listes (l.53-58), alias (l.61-66), `MAX_RESULTATS = 8` (l.68), entrée par morceau (l.91-95), index (l.126-184), `chercher` = tous les mots (l.186-190).
- Clavier (l.204-220) : **Échap vide le champ** (ne ferme pas le dialogue, cf. §1.7), flèches, Entrée.
- Ouvert à partir de 2 caractères (l.222) ; **cachée sous 1100 px** (`max-[1100px]:hidden`, l.224) ; `Input role=combobox aria-label="Search settings"` (l.226-243) ; liste `ul#loupe-reglages` (l.245-269).

### 1.7 Échap — le chemin complet

1. Radix déclenche `onEscapeKeyDown` sur `Content` (`S/parametres-dialogue.tsx:55-62`) → `nav.surEscape` (`S/settings-panel.tsx:255-260`) → `escapeDuDialogue` (`S/page-entiere.tsx:85-90`).
2. Si la liste de la loupe est ouverte : on la ferme et **`preventDefault`** (le dialogue reste).
3. Sinon si un écran de page est ouvert : `retour()` et **`preventDefault`**.
4. Sinon : Radix ferme le dialogue.
- Verrouillé par `scripts/qa-a11y-dom.ts:128-133` (sheet `role=dialog` ouvert puis fermé au second Échap) **sur la vraie pile**.
- Aperçu : listener `window` `keydown` (`A/page.tsx:2311-2320`) — même priorité liste > écran, mais **pas de dialogue** en dessous.

### 1.8 Largeurs récapitulatives

| Zone | Réel | Aperçu |
| --- | --- | --- |
| Volet | 860 px, rayon 22 px, bord droit (`S/parametres-dialogue.tsx:16-22`) | 860 px (`A/page.tsx:2047`) |
| Page bord à bord | `w-full max-w-none` (l.26-27) ; pages internes `max-w-[760px]` (`S/providers-fiche.tsx:643-692`) | `w-full` (`A/page.tsx:2037-2050`) |
| Rail | 208 px, ≥ 1100 px (`S/rail-sections.tsx:37-40`) | 208 px, ≥ 640 px (`A/page.tsx:1906`) |
| Marge de contenu | `px-5` / `px-[34px]` (`S/settings-panel.tsx:280-291`) | NON VÉRIFIÉ |

---

## 2. Par entrée du menu

### 2.1 Hermes

**Composants.** `S/hermes-section.tsx` (plis, un seul ouvert à la fois : l.143-144, `Accordion type="single" collapsible` l.166-170 ; ordre l.173-225 ; `useBlocDemande` l.113-118 ; `blocDebut` l.106-108). Sous-composants : `hermes-modele.tsx` (583 l.), `hermes-instructions.tsx`, `hermes-memoire.tsx`, `memory-card.tsx`, `hermes-capacites.tsx`, `hermes-permissions.tsx`, `hermes-vie-privee.tsx`, `hermes-limites.tsx` + `champs.tsx`, `hermes-automatisation.tsx`, `hermes-profils.tsx`, `hermes-moteur.tsx`, `agent-motor-card.tsx` (1 471 l.), `tarifs-modeles.tsx`.

**Modèle commun « écrire puis relire »** : chaque hook garde `valeurs` (ce que le service a **relu**), écrit, puis **remplace par la réponse du service** ; une clé absente de `valeurs` = « pas encore lu » et la ligne affiche l'erreur de lecture (`NoteHorsLigne`, `S/hermes-limites.tsx:44`). Les listes sont **remplacées entières** par le service, qui relit, ajoute/retire une ligne et réécrit (`K/shared/cles-hermes.ts` commentaire bloc Permissions).

#### Model (`hermes-modele.tsx`)
- Donnée : `useReglagesMoteur` (`H/use-reglages-moteur.ts`) → `hermes:auxiliaires`, `hermes:delegation`, `hermes:repli` + `-set`. Main model et effort : `writeClientSetting` (`S/hermes-modele.tsx:282` `hermes.model`, `:313` `hermes.reasoning.effort`) via `H/reglages-client.ts:21-32` (`settings:set`).
- Routes moteur : `GET /api/model/auxiliary` (`K/engine-hermes.ts:81`), `POST /api/model/set {scope:"auxiliary",…}` (l.100-101), `GET /api/config` (l.139), `PUT /api/config {config:{delegation}}` (l.171), `PUT /api/config {config:{fallback_providers}}` (l.255).
- Lignes : Main model (l.277), Reasoning effort (l.306), Auxiliary models (l.320), Subagents : Agent model / Parallel agents / Levels below Hermes / Timeout per agent (l.369-419), Fallback models (l.451, « Add a fallback model » l.483), Token prices (l.520, `tarifs-modeles.tsx`).
- Gestes : choisir le modèle, l'effort, une tâche auxiliaire (menu), une valeur de délégation, ajouter/retirer un repli, ajouter/modifier/supprimer un prix (`settings:set hermes.pricing`, `S/tarifs-modeles.tsx:52-65`).
- Messages : toast « Setting not saved » (l.212) ; dialogue de confirmation avant écrasement (l.221-223) ; tarifs : « Pricing not saved » (`S/tarifs-modeles.tsx`). Moteur coupé : « The service didn't respond (8 s). » (`H/use-reglages-moteur.ts:33`, `:81`).
- **Pas de « Advanced parameters »** dans le panneau réel (grep `Advanced|setExpert|hermes.expert` dans `S/` : vide) ; les clés `hermes.expert.*` se règlent depuis le compositeur (`src/app/page.tsx:631` `onExpertChange={chat.setExpert}`).

#### Instructions (`hermes-instructions.tsx`)
- Lignes : Custom instructions (l.179), Prompt library (l.231). Gestes : saisir (débordement 4 000 car. `K/prompts.ts:98`), activer un prompt, le retirer, créer/modifier/supprimer un preset (`ConfirmDestructiveDialog` l.314).
- Socket : `custom-instructions:get/set` (`H/use-system-prompts.ts:242`, `:390`), `system-prompts:list/create/update/delete` (l.239, 360, 370, 381), `system-prompt:get/set/clear` (l.288, 331, 350). Service : `K/handlers/settings-system.ts:581-601` (set), `:724-760` (presets → table `prompt_presets`), `:81-93` du même bloc (`custom-instructions:*` → clé `hermes.instructions.custom`, `K/prompts.ts:81`).
- Messages : **toasts en français** dans une UI anglaise (`H/use-system-prompts.ts:20-22`, `:48-193` : « Prompt enregistré », « Instructions personnalisées enregistrées »…).

#### Memory & context (`hermes-memoire.tsx`, `memory-card.tsx`)
- `MemoryCard` (`S/memory-card.tsx:255`) : interrupteur (l.140-147, `memory:set-enabled`), Automatic learning (l.183, `memory:set-auto`), « Erase all memory content? » (l.226), notes (l.303, `memory:set-notes`, 12 000 car. `K/prompts.ts:92`). Lecture `memory:get` + push `memory:changed` (`H/use-memory.ts:52-76`).
- `ConversationsLonguesCard` : `hermes.compaction.auto` / `hermes.compaction.threshold` (`src/lib/settings.ts:130`, `:141`).
- Messages : **toasts en français** (`H/use-memory.ts:66`, `:90`, `:101`, `:117`, `:128`, `:145`, `:159` : « Mémoire non chargée », « Modification non enregistrée »…).

#### Capabilities (`hermes-capacites.tsx`)
- Lignes : Web search / Image analysis / Browser (l.56-59), Terminal & files (l.144 ; Terminal l.147, Files l.148), Tool access (l.151, par famille l.36 du bloc).
- Geste : bascule d'un groupe → `reglages.basculerOutil` (l.113, l.122) → `hermes:outils-set` → `PUT /api/tools/toolsets/{name} {enabled}` (`K/engine-hermes-reglages.ts:200-201`) ; lecture `GET /api/tools/toolsets` (l.178).
- Messages : « The service didn't respond (8 s). » (`H/use-reglages-cles.ts:28`, `:78`), toast « Setting not saved » (l.64), toast « Installation started in the background » (l.89).

#### Permissions (`hermes-permissions.tsx`)
- Clés affichées : `approvals.mode` (**lecture seule**, l.39, l.50 ; `lectureSeule: true` `K/shared/cles-hermes.ts:112`), `command_allowlist` (l.75-76), `approvals.deny` (l.32, 81-85), `security.website_blocklist.enabled` (l.51, 89), `.domains` (l.96-100), `security.redact_secrets` (l.104), `checkpoints.*` ×6 (l.116-122).
- Routes : `hermes:cle-set` → `PUT /api/config` (`K/engine-hermes-reglages.ts:103`) ; `hermes:liste-set` → GET puis `PUT /api/config` (l.136-143) ; lecture `GET /api/config` (l.91).

#### Privacy (`hermes-vie-privee.tsx`)
- Clés : `privacy.redact_pii` (l.21), `telemetry.shared_metrics.enabled/send` (l.23, 36-37), `monitoring.gateway_health_export.enabled` (l.26), `monitoring.export.otlp.enabled` (l.27), `security.redact_phone_numbers` (l.51), monitoring (l.83-86, Install ID lecture seule), `security.allow_private_urls` (l.95).
- Geste particulier : les deux métriques → `reglages.ecrireMetriques` (l.65, l.72) → `hermes:metriques-set` → **`PUT /api/shared-metrics/consent {enabled, send}`** (`K/engine-hermes-reglages.ts:155`), qui ne passe PAS par `cleEcrivable` (`K/shared/cles-hermes.ts:131-132`).

#### Limits (`hermes-limites.tsx`, `champs.tsx`)
- ~35 clés `agent.*`, `tool_loop_guardrails.*`, `tool_output.*`, `file_read_max_chars`, `context_file_*`, `worktrees.*` (`K/shared/cles-hermes.ts:144-168`). Note « These three are read once by Hermes: they take effect after it restarts. » (`S/hermes-limites.tsx:91-93`).
- Geste : `LigneCle` → `reglages.ecrireCle` → `hermes:cle-set` → `PUT /api/config` (validation `fuseauValide` côté service).

#### Automation (`hermes-automatisation.tsx`)
- Lignes : New job (l.60-119, champs l.127-159), liste des tâches (bascule l.98, retrait l.106), interrupteurs cron, `goals.max_turns`, `timezone` (`K/shared/cles-hermes.ts:174-182`).
- Socket : `hermes:tache-creer/basculer/retirer` (`H/use-automatisation.ts:103-114`) → RPC `cron.manage` list/resume/pause/remove (`K/engine-hermes-automatisation.ts:84-126`). Clés → `hermes:cle-set`.
- Messages : « The service didn't respond (8 s). » (`H/use-automatisation.ts:21`, `:86`), toast « Not done » (l.72).

#### Profiles (`hermes-profils.tsx`)
- Lignes : New profile (l.97, « e.g. research » l.105, Create l.118), Export (l.124-131), Restore (chemin d'archive sur CE disque, l.137-156), Sessions from other agents (l.168).
- Routes : `GET /api/profiles` (`K/engine-hermes-automatisation.ts:176`), `GET /api/profiles/active` (l.180), `POST /api/profiles {name}` (l.197), `POST /api/profiles/{name}/export` (l.208-209), `POST /api/profiles/import {archive}` (l.222-223).

#### Engine (`hermes-moteur.tsx`, `agent-motor-card.tsx`)
- Lecture : `agent:motor-state` (`S/agent-motor-card.tsx:1347-1349`), push `agent:motor-changed`, `update-log:changed` (l.1357-1358).
- Gestes : Connect (URL + jeton, l.562-601) → `onConnectGateway` → `gateway:set` (`H/use-hermes-chat.ts:224-227`) → service `K/handlers/settings-system.ts:364-433` (**écrit le jeton en clair dans SQLite**, l.422 ; contrôle SSRF l.377-406) ; Disconnect (l.604-632) ; Update (`agent:update-request` l.1008 → `hermes update --backup`, `K/handlers/agent-motor.ts:53`) ; Check (`agent:check-request` l.1059) ; Roll back (`agent:rollback-request` l.1036, confirmation l.1448-1467).
- Messages : toasts l.581-627, l.1011-1066 ; vides « Nothing yet — history fills in on the first check. » (l.671) ; HistoriqueEtapes = 8 étapes (l.660-661).

### 2.2 Skills (page bord à bord)

- Composants : `S/skills-page.tsx:66-97` (`EcranSkills` : grille, `skills:upload`, `skills:creer`, `skills:maintenance`, `skills:avance`, fiche), `PageSkills` l.100 ; `skills-grille.tsx` (porte « Upload » l.232 → `nav.ouvrir("skills:upload")`, tuile l.273, « List reloaded. » l.339-340) ; `skills-fiche.tsx` (`enregistrerLeTexte` l.56 → `api.enregistrerTexte`, `basculerSkill` l.70, `remettreLeTexte` l.76, `desinstallerSkill` l.87) ; `skills-upload.tsx` (`api.rechercher` l.178, `api.installer` l.246, `nav.retour()` l.250, `FicheCatalogue` l.256) ; `skills-ecrans.tsx` (`api.creer` l.107 puis `nav.ouvrir(idFiche(nom))` l.116 ; `api.mettreAJour` l.295/l.365 ; `api.ecrireReglages` l.444 ; `api.pauserMaintenance` l.593 ; `api.lancerMaintenance` l.602) ; ids `S/skills-objets.ts:26-33`.
- Hook : `H/use-skills.ts` (`SILENT_SERVICE` l.57-58). Service : `K/handlers/skills.ts:181-372`. Routes : `GET /api/skills` (`K/engine-skills.ts:120`), `GET /api/skills/content?name=` (l.134), `PUT /api/skills/content` (l.156), `PUT /api/skills/toggle` (l.160), `POST /api/skills` (l.169), `GET /api/skills/hub/sources|search|preview|updates` (l.255-332), `GET /api/curator` (l.374), `PUT /api/curator/paused` (l.393), `GET/PUT /api/config` sections `skills`/`curator` (l.424, l.442 ; whitelist `REGLES` dans `K/handlers/skills.ts`).
- Messages : « Saved — takes effect in the next conversation. » (`S/skills-fiche.tsx:56-68`), « Restoring… » (l.76-85), « Uninstalling "…"… » (l.87-98), « Engine refused — … » (l.56-98), « Draft written — review it before saving. » (`S/skills-ecrans.tsx:107-117`), « Settings saved to the engine. » (l.444-448), **« Maintenance suspendue. / reprise. » en français** (l.593-598) ; erreurs du service **en français** (`K/handlers/skills.ts:215-285`).

### 2.3 Providers (page bord à bord)

- Composants : `S/providers-page.tsx` (`PageProviders`, `ParcoursProviders`, `GrilleProviders`/`EcranProviders`) ; ids `S/providers-objets.ts:45-52` ; `providers-fiche.tsx` (`FicheFournisseur` l.548, `EcranProviders` l.643-692 : upload / navigateur / `FicheCompte` / `FicheChat` / fournisseur LLM ou service) ; `providers-upload.tsx` ; `providers-comptes.tsx` ; `grille-commun.tsx` (`Confirmation` l.61, `Refus` l.91, `BANDEAU_MOTEUR` l.183 « Hermes is off — key testing waits for it to come back. », `ErreurListe` l.195).
- Hooks : `H/use-providers.ts` (lectures l.132-138, push `providers:changed`/`extensions:changed` l.154-155, actions l.177-285, `pendingEngineCount` l.288-289) ; `H/use-comptes.ts:34-102` (`comptes:catalogue|liste|connecter|reconnecter|retirer|operation`) ; `H/use-webchat.ts:55` (`settings:set fork.webchat.*`).
- Service : `K/handlers/providers-engine.ts:166-329` (`providers:add/remove/set-strategy/set-base/add-key/remove-key/test-key`) ; `providers-extensions.ts` (`extensions:add` l.653, `toggle/remove` l.596-623, `pin` l.628, `check` l.822, `update` l.861, `registry:install` l.722-813, erreurs **en français** l.726, 734, 764, 792-793, 810) ; `comptes.ts` (39-73).
- Routes moteur : `GET /api/env` (`K/engine-providers.ts:123`), `PUT /api/env` (l.379-380), `DELETE /api/env` (l.392-393), `GET/POST /api/providers/custom-endpoints` (l.143, l.340-341), `DELETE /api/providers/custom-endpoints/{id}` (l.366-367), `GET /api/model/options` (l.166). Comptes : RPC `connectors.catalog/list/accounts/connect/operation.status/accounts.remove` (`K/engine-comptes.ts:56-182`).
- Gestes : Add provider, Set base URL, Add key, Remove key, Test key, Strategy (`appliquerStrategie` l.532-540), Remove provider (`Retrait` l.489-517, inline confirmation « Remove {nom}? This can't be undone. »), Upload, Web chats (Connect → `window.open(connectUrl)` `S/providers-comptes.tsx:45` ; Reconnect l.134 ; Remove l.145), Browser (port, statut `webchat:status`, `webchat:close` → processus navigateur, `K/handlers/settings-system.ts:522-580`), Extensions (toggle, check, update, pin, remove, add, install from repo).
- Messages : « {name} removed — its N keys were deleted with it. » (`S/providers-fiche.tsx:521-530`), « Setting failed — … » (l.532-540), « Remove failed — … », « Reconnection refused — … » (`S/providers-comptes.tsx:134`), « Account "…" removed. » (l.145).

### 2.4 Tools & extensions

- Composants : `S/outils-extensions-section.tsx` (« What Hermes can do » 3 liens l.113-117 ; « Add a repository or server » l.123 ; MCP servers l.128 ; Plugins l.141 ; Hooks l.158) ; `add-anything.tsx` (`installAnything` l.33, toasts l.39-66) ; `extensions-section.tsx` (toasts l.62-185 : « Couldn't complete the action », « Version pinned », « Check done », « Extension removed from Hermes »…) ; `outils-hooks.tsx` (ajouter/retirer l.44-53, `BlocHooks` l.105).
- Donnée : mêmes hooks que Providers + `H/use-hooks-moteur.ts:42` (`hermes:hooks`), `:66` « Not done » ; service `K/handlers/hermes-outils.ts:83-104` ; routes `GET /api/ops/hooks` (`K/engine-hermes-outils.ts:55`), `POST /api/ops/hooks` (l.74-75), `DELETE /api/ops/hooks` (l.88-89) ; clés `plugins.*`, `mcp.*`, `hooks_auto_accept` (`K/shared/cles-hermes.ts:191-211`, **toutes à leur défaut, rien d'écrit** d'après le commentaire du bloc).

### 2.5 Conversations (`conversations-section.tsx`)

- Lignes : Working folder (l.143-160, `DEFAULT_PROJECT_KEY` l.40), Mode for new conversations (l.165-178), Conversation order (l.186-201), Models & prompts (2 renvois l.205-211).
- Gestes : `settings:get` l.107-109 ; `saveDefaultProject` l.112-131 (`settings:set hermes.conversations.defaultProject`, `src/lib/settings.ts:362`) ; `fork.projects.sort` l.134 (settings.ts:298) ; `hermes.modes.defaultMode` l.136 (settings.ts:186). Messages : « Default folder saved » / « Setting not saved » (l.112-131).

### 2.6 Presets (`profiles-section.tsx`)

- `ProfilesSection` l.421, titre l.457 ; `FormulaireCreation` l.224 ; `LigneProfil` l.362 (Duplicate/Delete l.398, 409) ; `ConfirmDestructiveDialog` l.496.
- Geste : `persisterProfils` l.47-66 (`settings:set hermes.profiles`, toast « Presets not saved ») ; Apply l.139-156 (`deleteClientSetting` de `hermes.profiles.applied`, `applyProfile` `src/lib/profiles.ts:101-106`, flash « Preset … applied — takes effect on the next turn. »). Lecture `settings:get` (`H/use-profiles.ts:46`) + push `settings:changed` (l.63-66).

### 2.7 Modes (`modes-section.tsx`, 1 279 l.)

- Lecture `getServerPrompts` l.71-85 (`settings:get hermes.modes.prompts`) ; écriture `saveServerPrompts` l.98-110 ; `voiceChars` l.114-138 (`VOICE_CHARS_KEY` `src/lib/modes.ts:99`) ; **débounce 300 ms + vidange au démontage** l.555-606, l.669-678 ; `reportSaveFailure` l.656-666 ; `editPrompt` l.684-694 ; `resetPrompt` l.696-709 (« Instructions not saved ») ; `debateRounds` l.934, `councilMembers` l.1022, `autoDebate` l.1091, `autoRetries` l.1104 (clés `src/lib/settings.ts:197-224`) ; voices l.1178 / models l.1186 (settings.ts:253, 263) ; « Statement length not saved » l.1201.

### 2.8 Appearance (`appearance-section.tsx`)

- `useTheme` l.25 ; Theme (segmenté) l.48-58 ; In the conversation : `hermes.modes.showFlow` (l.65-92 ; settings.ts:233), `hermes.modes.showModels` (243), `fork.ui.showReasoning` (317), `fork.context.gauge` (308) ; Columns : largeur du rail 12-34 (l.96-118 ; `fork.ui.sidebar.width` settings.ts:277), `fork.sidebar.hidden` (287). Clé du thème : **NON VÉRIFIÉ**.

### 2.9 General (`interface-section.tsx`)

- `SettingRow` l.21-47 ; `GeneralPane` l.51-94 : `fork.notify.sound` l.62-68 (settings.ts:328), `fork.notify.flash` l.69-75 (339), raccourcis clavier (affichage seul) l.81-91. Écriture : `H/reglages-client.ts:21-32` (toast « Setting not saved », « Local storage is unavailable »).

### 2.10 Data & Privacy (`storage-section.tsx`, 1 136 l.)

- `STORAGE_WATCHDOG_MS` 8 s (l.54) ; `chargerInventaire` l.658-685 (`storage:list`) ; **Undo 7 s** l.726-779 (`storage:undo`, jeton) ; supprimer une version l.782-833 (`storage:deleteVersion` ; « Pinned version — deletion is refused. ») ; nettoyer un projet l.836-884 (`storage:cleanProject`) ; lien Privacy l.892 ; `StorageSection` l.897, l.1037-1044. Service : `K/handlers/storage.ts:25-144` (push `storage:changed` l.83, 114, 144 ; annulation 410 si expirée, commentaire l.5-6). Effets réels : **fichiers sur le disque + base** (NON VÉRIFIÉ pour le détail des tables).

### 2.11 System (`system-section.tsx` 846 l., `agent-motor-card.tsx`)

- `sondeMajCheck` l.400-425 (`system:update-check`) ; `useVerificationMaj` l.430-463 ; `system:update-request` l.544 ; écouteurs socket l.578-580 ; « Reload the page » l.209 ; `SystemSection` l.762-846 (+ `SanteCard` l.842).
- Service : `system:update-request` **écrit un fanion sur le disque + un journal**, la mise à jour est appliquée par le lanceur (`K/handlers/settings-system.ts:460-490`) ; `system:sante-manifeste` (l.253), `system:update-log` (l.493), `system:update-check` (l.806).
- Carte moteur : voir §2.1 Engine. Le point « update available » du rail vient d'ici (`S/rail-sections.tsx:95-100`).

---

## 3. Table des comportements à préserver (tout geste qui écrit)

| # | Entrée | Verbe à l'écran | Effet réel | Route / fichier | Test |
| --- | --- | --- | --- | --- | --- |
| 1 | Hermes › Model | choisir Main model | SQLite `settings` clé `hermes.model` | `settings:set` (`H/reglages-client.ts:21-32`) ; `src/lib/settings.ts:56` | `test-settings-registry.ts` (invariants) ; UI : aucun |
| 2 | Hermes › Model | choisir Reasoning effort | idem `hermes.reasoning.effort` | settings.ts:75 | idem |
| 3 | Hermes › Model | tâche auxiliaire | `config.yaml` moteur via `POST /api/model/set` | `K/engine-hermes.ts:100` | `test-hermes-reglages.ts` (validateurs) |
| 4 | Hermes › Model | Agent model / Parallel / Levels / Timeout | `PUT /api/config {delegation}` | l.171 | idem |
| 5 | Hermes › Model | Fallback add/remove/reorder | `PUT /api/config {fallback_providers}` | l.255 | idem |
| 6 | Hermes › Model | Token prices add/edit/delete | SQLite `hermes.pricing` | `S/tarifs-modeles.tsx:52-65` ; allow-list `K/handlers/settings-system.ts:204-215` | NON VÉRIFIÉ |
| 7 | Hermes › Instructions | Custom instructions | SQLite `hermes.instructions.custom` | `custom-instructions:set` (`H/use-system-prompts.ts:390`) | `test-system-prompt-flow.ts` (E2E) |
| 8 | Hermes › Instructions | Prompt library : set / clear / create / update / delete | SQLite (prompt courant + `prompt_presets`) | l.288-381 | idem |
| 9 | Hermes › Memory | Long conversations | `hermes.compaction.auto/threshold` | settings.ts:130, 141 | aucun |
| 10 | Hermes › Memory | Memory on/off, Automatic learning, notes, erase | base du service (`memory:*`) | `H/use-memory.ts:86-140` | `test-memory-wire.ts` (E2E), `test-memory-flow.ts` |
| 11 | Hermes › Capabilities | bascule groupe / Terminal / Files | `PUT /api/tools/toolsets/{name}` | `K/engine-hermes-reglages.ts:200` | `test-hermes-reglages-cles.ts` (validateurs) |
| 12 | Hermes › Permissions | Always allow / refuse / Blocked sites / Secret redaction / Checkpoints | `PUT /api/config` | l.103, 143 | `test-hermes-reglages.ts` |
| 13 | Hermes › Privacy | 9 clés | `PUT /api/config` ; métriques → `PUT /api/shared-metrics/consent` | l.103, 155 | idem |
| 14 | Hermes › Limits | ~35 clés | `PUT /api/config` | l.103 | idem |
| 15 | Hermes › Automation | New job / bascule / Remove | RPC `cron.manage` add/resume/pause/remove | `K/engine-hermes-automatisation.ts:84-126` | `test-hermes-automatisation.ts` |
| 16 | Hermes › Automation | cron.*, goals.max_turns, timezone | `PUT /api/config` | `K/engine-hermes-reglages.ts:103` | idem |
| 17 | Hermes › Profiles | New / Export / Restore | `POST /api/profiles`, `/export`, `/import` (archive sur CE disque) | l.197-223 | idem |
| 18 | Hermes › Engine | Connect / Disconnect | SQLite (URL + **jeton en clair**) + test connexion | `gateway:set` (`K/handlers/settings-system.ts:364-433`) | `test-gateway-flow.ts` (E2E) |
| 19 | Hermes › Engine | Update / Check / Roll back | `hermes update --backup`, contrôle, retour (fichiers du moteur) | `agent:*-request` (`K/handlers/agent-motor.ts:53-97`) | `test-agent-motor-flow.ts` (stub), `qa-motor-card-v3-dom.ts` (vraie pile) |
| 20 | Skills | Upload / installer | `POST /api/skills` | `K/engine-skills.ts:169` | aucun script `test-skills*` (ls) |
| 21 | Skills | Save / Restore / toggle / Uninstall | `PUT /api/skills/content`, `/toggle`, suppression | l.156, 160 | aucun |
| 22 | Skills | Create | `POST /api/skills` | l.169 | aucun |
| 23 | Skills | Updates (one / all) | `GET /api/skills/hub/updates` + moteur | l.332 | aucun |
| 24 | Skills | Maintenance pause / run | `PUT /api/curator/paused` | l.393 | aucun |
| 25 | Skills | Advanced settings | `PUT /api/config {skills|curator}` | l.442 | aucun |
| 26 | Providers | Add provider / base URL | `POST /api/providers/custom-endpoints` | `K/engine-providers.ts:340` | `test-providers-flow.ts` (E2E iso) |
| 27 | Providers | Add / Remove key | `PUT` / `DELETE /api/env` (`.env` du moteur) | l.379, 392 | idem |
| 28 | Providers | Test key / Strategy / Remove | `GET /api/model/options`, endpoints, suppression | `K/handlers/providers-engine.ts:166-329` | idem |
| 29 | Providers | Extensions toggle/check/update/pin/remove/add/repo | système de plugins du moteur | `K/handlers/providers-extensions.ts:596-861` | idem (import GitHub réel) |
| 30 | Providers | Web chats Connect/Reconnect/Remove | RPC `connectors.*` + navigateur externe | `K/engine-comptes.ts:138-182` | NON VÉRIFIÉ |
| 31 | Providers | Browser (port, ouvrir/fermer) | SQLite `fork.webchat.port` ; processus navigateur | `H/use-webchat.ts:55` ; `K/handlers/settings-system.ts:522-580` | `test-webchat-flow.ts` (E2E) |
| 32 | Tools & extensions | Hook add / remove | `POST` / `DELETE /api/ops/hooks` (bloc `hooks:` du moteur) | `K/engine-hermes-outils.ts:74-89` | `test-outils-extensions.ts` |
| 33 | Conversations | Working folder / Mode / Order | SQLite 3 clés | `S/conversations-section.tsx:112-136` | `test-dossier-conversation.ts` (lib) |
| 34 | Presets | Create / duplicate / delete / edit / apply | SQLite `hermes.profiles` (+ clés appliquées) | `S/profiles-section.tsx:47-66`, `:139-156` | `test-profiles-flow.ts` (lib + E2E) |
| 35 | Modes | Edit prompt / Reset | SQLite `hermes.modes.prompts` (débounce 300 ms) | `S/modes-section.tsx:71-110` | `test-modes-flow.ts` |
| 36 | Modes | rounds / members / retries / auto / voices / models | 6 clés client | settings.ts:197-263 | idem |
| 37 | Appearance | Theme, flow, models, reasoning, gauge, colonnes | 6 clés client | `S/appearance-section.tsx:48-118` | aucun |
| 38 | General | Sound / Flash | 2 clés client | `S/interface-section.tsx:62-75` | aucun |
| 39 | Data & Privacy | Delete version / Undo / Clean up | **fichiers disque + base** | `K/handlers/storage.ts:25-144` | `test-storage-flow.ts` (E2E iso), `qa-storage-dom.ts` (vraie pile) |
| 40 | System | Update / Check now | fanion disque + journal | `K/handlers/settings-system.ts:460-490`, `:806` | `test-version-flow.ts` (E2E), `qa-system-dom.ts` (vraie pile) |

---

## 4. Les tests

- Lanceur : `bun scripts/run-tests.ts [--unit|--e2e|--qa-dom] [--iso <filtre>]` (`scripts/run-tests.ts:1-30`). `--iso` = pile jetable privée (ports 3100/3103, base jetable, l.171-190).
- Règle (`scripts/run-tests.ts:661`) : `iso = wantIso && e2e.includes(t)` → **les `qa-*-dom.ts` ne sont jamais isolées** : elles tapent sur la pile vivante (Caddy :81 / :3000 / :3003).
- Garde « M-8 » (`scripts/test-source-guards.ts:888-908`) : tout nouveau `.tsx` de `src/` qui appelle `emit(…, ack)` sans `emitAck` fait échouer le test.

| Script | Type | Entrée(s) couverte(s) |
| --- | --- | --- |
| `test-settings-registry.ts` | unitaire | registre client (unicité, types, défauts) |
| `test-hermes-reglages.ts`, `-cles.ts`, `test-hermes-automatisation.ts`, `test-outils-extensions.ts` | unitaires (côté service) | Hermes : ce que le service tire des réponses moteur (Limits/Privacy/Permissions, clés et groupes d'outils, Automation/Profiles, hooks) |
| `test-source-guards.ts`, `test-audit-passe3.ts` | unitaires | gardes de source ; non-régression |
| `test-modes-flow.ts`, `test-dossier-conversation.ts`, `test-agent-motor-flow.ts` | unitaires | Modes (lib), dossier de conversation, carte moteur (faux binaire `hermes`) |
| `test-profiles-flow.ts` | lib **+ E2E iso** | Presets + Système |
| `test-providers-flow.ts` | E2E iso | Providers (clés, test réel, stratégie, extensions) |
| `test-storage-flow.ts` | E2E iso (parties A/B/C) | Data & Privacy |
| `test-gateway-flow.ts`, `test-webchat-flow.ts`, `test-memory-wire.ts`, `test-version-flow.ts`, `test-system-prompt-flow.ts`, `test-memory-flow.ts` | E2E iso | Engine (gateway), Browser, Memory, System, Instructions |
| `qa-system-dom.ts`, `qa-storage-dom.ts`, `qa-motor-card-v3-dom.ts`, `qa-a11y-dom.ts` | DOM sur **vraie pile** | System, Data & Privacy, carte moteur, a11y (Échap, focus, listbox) |
| vitest (`K/vitest.config.ts`, 168 tests) | unitaires service | `*.test.ts` (NON VÉRIFIÉ : périmètre exact) |
| **Aucun test** | — | Skills (20-25), Appearance, General, Conversations (UI), Permissions/Privacy/Limits (UI), Tools & extensions (UI) |

---

## 5. La séparabilité

| Composant de rendu | Comportement extractible (déjà isolé) | Dessin | Enchevêtrement à défaire |
| --- | --- | --- | --- |
| `parametres-dialogue.tsx` | rien (pur Radix) | tout | `onEscapeKeyDown` câblé sur `nav.surEscape` (l.55-62) : à conserver tel quel si l'aperçu (page) remplace le dialogue, **Échap ne ferme plus rien** |
| `settings-panel.tsx` | `goto`, remise à zéro, `apiRef.refresh`, `key={section}` | table des panneaux, RailSections, PiedVolet | `engineGateway`/`blocHermes` passés en props à travers `pane` (l.209-250) ; `blocInitial` + `useBlocDemande` (`S/hermes-section.tsx:106-118`) pour la loupe |
| `rail-sections.tsx` + `entrees.ts` | `SECTIONS`, `goto`, points d'alerte | nav, marque, boutons | points `extUpdate`/`updateAvailable` fournis par deux hooks différents |
| `loupe-reglages.tsx` | index, `chercher`, clavier | champ, liste | **index limité aux clés `fork.*` + 3 entrées** (l.80-103) : l'aperçu indexe aussi Hermes par `alias` (`A/recherche-reglages.tsx`) — à brancher, pas à copier |
| `page-entiere.tsx` | `useNavigationPage` (pile, note 6 s, focus retour, Échap) | `EnTetePage`, pages | retour de focus sur `porte-${id}` (l.58-63) — l'aperçu garde le même préfixe (`A/page.tsx:2303`) |
| `hermes-section.tsx` | ordre des plis, `useBlocDemande` | `Pli`s | pli unique ouvert (l.143-144) ≠ aperçu (pli + `ecran`) |
| `hermes-modele.tsx` | `useReglagesMoteur`, `writeClientSetting`, confirmations (l.212-223) | menus, lignes | handlers inline `onValueChange` + état `brouillon` dans le composant |
| `hermes-limites.tsx` + `champs.tsx` | `reglages.ecrireCle` | `LigneCle` (7 formes) | validation d'affichage (nul/zéro/vide) dupliquée côté dessin |
| `hermes-permissions.tsx`, `hermes-vie-privee.tsx` | `reglages.ecrireCle/ecrireListe/ecrireMetriques` | listes, interrupteurs | idem |
| `memory-card.tsx` | `useMemory` | carte | état local `brouillon` notes |
| `hermes-automatisation.tsx`, `hermes-profils.tsx` | `useAutomatisation` | formulaires | état de formulaire local |
| `agent-motor-card.tsx` | `emitAck` l.1347-1349, `onConnectGateway`, 3 requêtes | 3 sous-cartes | 1 471 lignes : logique de toast et états dans le composant |
| `skills-*.tsx`, `providers-*.tsx` | `useSkills`, `useProviders`, `useComptes`, `useWebchat` | tuiles, fiches | `nav` (navigation page) passé en props dans chaque fiche (`outils`/`nav`) — pattern propre, réutilisable |
| `conversations-section.tsx`, `interface-section.tsx`, `appearance-section.tsx`, `modes-section.tsx`, `profiles-section.tsx` | `reglages-client.ts`, `useProfiles`, `lib/modes.ts`, `lib/profiles.ts` | SettingRow, Segmenteds | **débounce + vidange au démontage** de `modes-section.tsx:555-606, 669-678` : à conserver absolument |
| `storage-section.tsx` | `storage:*` (watchdog 8 s, undo 7 s) | inventaire, dialogues | logique d'annulation dans le composant |
| `system-section.tsx` | `system:*`, `useVerificationMaj` | cartes | écouteurs socket dans le composant (l.578-580) |

---

## 6. Le modèle de données réel

### 6.1 Registre client — `src/lib/settings.ts` (29 clés, l.54-373)

Préfixe localStorage `hermes-ui:` (l.375-378). Lecture : `readClientSetting` (l.412-422). Écriture : `writeClientSetting` (l.436-475) — **refuse toute clé hors registre** (retourne `false` → toast), émet `SETTINGS_CHANGED_EVENT` (l.16). Suppression : `deleteClientSetting` (l.480-498).

| Clé | Ligne | Écran réel |
| --- | --- | --- |
| `hermes.model` | 56 | Hermes › Model › Main model |
| `hermes.models.favorites` | 66 | compositeur (`components/chat/model-picker.tsx`) — **pas de ligne Paramètres** |
| `hermes.reasoning.effort` | 75 | Hermes › Model › Reasoning effort |
| `hermes.expert.temperature` / `maxTokens` / `seed` | 86 / 97 / 107 | **aucun écran Paramètres** (compositeur, `src/app/page.tsx:631`) |
| `hermes.permissions.mode` | 117 | lu par `use-chat-settings.ts`, `use-hermes-chat.ts`, `lib/profiles.ts` — écran : **NON VÉRIFIÉ** |
| `hermes.compaction.auto` / `.threshold` | 130 / 141 | Hermes › Memory & context › Long conversations |
| `hermes.tools.web` | 161 | lu par `use-chat-settings.ts`, `lib/profiles.ts` — **aucune ligne** ; coexiste avec `platform.tools.web` moteur (Capabilities) |
| `hermes.profiles.applied` | 172 | Presets › Apply |
| `hermes.modes.defaultMode` | 186 | Conversations › Mode for new conversations |
| `hermes.modes.debateRounds` / `councilMembers` / `autoRetries` / `autoDebate` | 197 / 206 / 215 / 224 | Modes |
| `hermes.modes.showFlow` / `showModels` | 233 / 243 | Appearance › In the conversation |
| `hermes.modes.voices` / `models` | 253 / 263 | Modes › voices / models |
| `fork.ui.sidebar.width` / `fork.sidebar.hidden` | 277 / 287 | Appearance › Columns |
| `fork.projects.sort` | 298 | Conversations › Conversation order |
| `fork.context.gauge` / `fork.ui.showReasoning` | 308 / 317 | Appearance |
| `fork.notify.sound` / `flash` | 328 / 339 | General |
| `fork.agent.update.autoCheck` | 350 | **aucun écran** (exclu de la loupe `SANS_ECRAN` l.88 ; non listé dans `SETTINGS_ALLOWED_KEYS`) |
| `hermes.conversations.defaultProject` | 362 | Conversations › Working folder |

### 6.2 Clés serveur (SQLite via `settings:set`) — `SETTINGS_ALLOWED_KEYS`, `K/handlers/settings-system.ts:204-215`

`fork.webchat.port`, `hermes.modes.prompts`, `hermes.pricing`, `hermes.profiles` (+ `hermes.instructions.custom`, `K/prompts.ts:81`, porte dédiée).

### 6.3 Clés moteur — `K/shared/cles-hermes.ts:108-211` (CLE_HERMES, 5 écrans)

Permissions (112-126) : `approvals.mode` (lecture seule), `command_allowlist`, `approvals.deny`, `security.website_blocklist.enabled/.domains`, `security.redact_secrets`, `checkpoints.*` ×6.
Privacy (129-139) : `privacy.redact_pii`, `security.redact_phone_numbers`, `telemetry.shared_metrics.enabled/.send`, `monitoring.gateway_health_export.enabled`, `monitoring.export.otlp.endpoint/.enabled`, `monitoring.install_id` (lecture seule), `security.allow_private_urls`.
Limits (144-168) : `agent.max_turns`, `agent.run_budget_seconds`, `agent.budget_warning_ratio`, `tool_loop_guardrails.*` ×10, `tool_output.*` ×3, `file_read_max_chars`, `context_file_max_chars`, `context_file_read_timeout`, `worktrees.*` ×5.
Automation (174-182) : `cron.*` ×4, `goals.max_turns`, `timezone`.
Tools & extensions (191-211) : `mcp_discovery_timeout`, `mcp.discovery_concurrency`, `plugins.*` ×6, `hooks_auto_accept`.
Hors CLE_HERMES : Model (`/api/model/*`, `agent.delegation.*`, `fallback_providers`, `K/engine-hermes.ts`), Capabilities (`platform.tools.*` via `/api/tools/toolsets`), Hooks (`/api/ops/hooks`), tâches (`cron.manage`), profils (`/api/profiles`). `cleEcrivable` (l.272-274) exclut les clés non persistantes.

### 6.4 Comparaison avec `EtatHermes` (`A/etat-hermes.ts:160-189`)

| Champ aperçu | Clé réelle | Écart |
| --- | --- | --- |
| `model` (161) | `hermes.model` (client) **et** `agent.model` (moteur) | deux sources ; l'aperçu n'en a qu'une |
| `reasoning` (162), `effort` | `hermes.reasoning.effort` | idem |
| `auxiliaires` (163) | `agent.auxiliary_models.*` | moteur seul |
| `delegation` (164) | `agent.delegation.*` | moteur seul |
| `repli` (165) | `fallback_providers` | moteur seul |
| `experts` (166) | `hermes.expert.*` (86-107) | **pas d'écran Paramètres réel** |
| `secretDefini` (167) | — | **aucune clé** (état dérivé de l'aperçu) |
| `memoire` (168) | `agent.memory_provider` etc. **absents de CLE_HERMES** ; réel = carte `memory:*` | écart de modèle |
| `outils` (169) | `platform.tools.*` | ok |
| `permissions` (170) | `approvals.mode` (lecture seule) + listes | ok |
| `telemetrie` (171) | `telemetry.shared_metrics.*` | ok |
| `limites` (172) | CLE_HERMES 144-168 | ok |
| `automate` (173) | `cron.*` + tâches | ok |
| `profils` (174) | `/api/profiles` | ok |
| `moteur` (175) | `agent:motor-state` | ok |
| `reglagesDossier` (176) | — | **aucune clé réelle** (grep `soul_md|system_prompt.items` dans `src/` et `K/` : vide) |
| `commandes` (177) | — | **aucune clé réelle** |
| `personnalite` (178) | — | **aucune clé réelle** (écran `EcranPersonnalite` `A/ecrans-hermes.ts:1485`) |
| — | `hermes.models.favorites`, `hermes.expert.*`, `hermes.tools.web`, `hermes.permissions.mode`, `fork.agent.update.autoCheck`, `checkpoints.*`, `worktrees.*`, `monitoring.*`, `plugins.*`, `mcp.*` | **clés réelles sans champ dans `EtatHermes`** |

---

## 7. Réel sans aperçu / aperçu sans réel (liste brute)

**Le réel a, l'aperçu n'a pas :**
- Entrée « Tools & extensions » + plis MCP servers / Plugins / Hooks + « Add a repository or server » (`S/outils-extensions-section.tsx:123-158`) — absent d'`A/` (grep `MCP|Plugins|Hooks` : vide hors `donnees-acces-outils.ts`).
- « What Hermes can do » 3 liens (`S/outils-extensions-section.tsx:113-117`).
- Token prices (`S/hermes-modele.tsx:520`).
- Point d'alerte « extension update » du rail (`S/rail-sections.tsx:86-91`).
- Carte moteur : HistoriqueEtapes, « What's new in … », connexion gateway avec jeton (`S/agent-motor-card.tsx:299`, `:562-632`, `:660`).
- « Sessions from other agents » (`S/hermes-profils.tsx:168`).
- Data & Privacy : inventaire + Undo 7 s + Clean up (`S/storage-section.tsx:658-884`) — l'aperçu n'a que « Inventory » et « Recoverable by cleaning up » en lecture (`A/donnees-application.ts:586-604`).
- Pied du volet : « Hermes is off », note, « N pending » (`S/pied-volet.tsx:21-45`).
- Skills : Maintenance / Sources / Advanced (`S/skills-page.tsx:80-84`) — écrans dessinés dans l'aperçu : **NON VÉRIFIÉ**.

**L'aperçu a, le réel n'a pas :**
- Sélecteur « Preview state » (`A/page.tsx:1963-1980`) — propre à la maquette.
- Plis Quick commands (`A/page.tsx:3029`), Goals & reminders, Engine steps ; écrans Personality & style (`A/ecrans-hermes.ts:1485`), Saved logins (l.1492), Project instructions, Terminal & files (l.1500), Web search, Engine connection (l.2330-2509 : experts, auxiliaires, delegues, repli).
- « Advanced parameters » (`A/page.tsx:2372`) — réel : compositeur.
- Conversations : Composer (7 lignes), Voice, During a turn, Documents, Usage statistics, History « Automatic archiving / Archive after / Ephemeral » (`A/donnees-application.ts:65-165`) — réel : 3 lignes.
- Modes : plis Chat / Plan / Code / Compare / Debate / Council / Auto (l.286-428) — réel : un seul formulaire.
- Appearance « In the conversation » aperçu ≠ réel (colonnes : **NON VÉRIFIÉ**).
- System : « Last startup », « Update history » écran (l.768-809) — réel : `SanteCard` seulement.
- Data & Privacy : écran « Export or delete » avec Format Markdown/JSON/PDF + Export (l.604-644) — réel : rien de tel.

---

## 8. Les risques (où remplacer le rendu casse un comportement)

1. **Échap** : réel = `onEscapeKeyDown` Radix → loupe puis écran puis fermeture (`S/page-entiere.tsx:85-90`). L'aperçu (page) n'a pas de dialogue : copié tel quel dans un Dialog, le listener `window` (`A/page.tsx:2311-2320`) et Radix se marchent dessus → fermeture intempestive. *Détection* : `qa-a11y-dom.ts:128-133` (cherche `role=dialog`) + test manuel.
2. **Garde M-8** : l'aperçu n'a aucun socket ; tout `emit(…, ack)` brut copié dans `src/` casse `test-source-guards.ts:888-908`. *Détection* : `bun scripts/run-tests.ts --unit`.
3. **« Écrire puis relire »** : les hooks remplacent `valeurs` par la réponse du service (`rendreRelu`, `K/handlers/hermes-reglages-cles.ts:187-190`) ; un rendu branché sur une copie locale (à la `EtatHermes`) affiche une valeur jamais relue. *Détection* : aucun test UI — il en faudra un (DOM) sur Limits/Permissions.
4. **Cible de loupe** : `goto(id, bloc)` → `blocInitial` + `useBlocDemande` + pli unique (`S/hermes-section.tsx:106-118`, `:143-144`) ; l'aperçu vise `pli-*` par ancre (`A/page.tsx:2678+`). Les identifiants d'ancre doivent être les mêmes des deux côtés. *Détection* : `qa-a11y-dom.ts` (focus) + manuel.
5. **Vidange au démontage** : Modes enregistre 300 ms après la frappe et vide au démontage (`S/modes-section.tsx:555-606`, `669-678`) ; `key={section}` remonte la zone (`S/settings-panel.tsx:276-292`). Un rendu qui change le cycle de vie perd la dernière frappe. *Détection* : `test-modes-flow.ts` (lib) ne voit pas l'UI — test manuel ou nouveau test DOM.
6. **Clés hors registre** : les champs de l'aperçu sans clé (`reglagesDossier`, `commandes`, `personnalite`, Composer, archivage…) ne peuvent pas passer par `writeClientSetting` (refus, toast « Setting not saved »). *Détection* : `test-settings-registry.ts` ne couvre que les clés existantes — à décider avant de dessiner.
7. **Retour de focus** : `porte-${id}` (`S/page-entiere.tsx:58-63`) et `aria-current` du rail (`S/rail-sections.tsx:60-101`). *Détection* : `qa-a11y-dom.ts`.
8. **Moteur coupé** : `BANDEAU_MOTEUR` (`S/grille-commun.tsx:183`), `SANS_MOTEUR` (`K/handlers/hermes-reglages-cles.ts:27`), pied « Hermes is off » (`S/pied-volet.tsx`), `pendingEngineCount` (`H/use-providers.ts:288`). L'aperçu simule (`A/page.tsx:2087-2090`) ; le réel doit lire `engineGateway` + `engineOn`. *Détection* : couper le moteur et parcourir chaque entrée (aucun test automatisé).
