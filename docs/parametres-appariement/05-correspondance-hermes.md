# 05 — Correspondance de Hermes : l'aperçu ↔ l'application

**Lot 2, phase préparation.** Livrable de lecture seule, 27/12/2026. Aucun fichier du dépôt modifié hors ce document ; aucun `git`, build, test ni navigateur ; aucune clé ni jeton recopié.

**Règles** (`docs/parametres-appariement/00-PLAN.md` §3) : l'aperçu fait foi pour ce qui se voit ; l'application pour les données et les gestes ; une seule écriture (l'application dessine avec les composants de l'aperçu) ; une ligne sans donnée réelle ne se dessine pas (§10) ; rien de ce qui marche ne part avant que sa nouvelle place marche.

**Relevé.** Lignes lues le 27/12 vers 16 h. Le lot 1a découpe `src/app/parametres-apercu/page.tsx` (3 120 lignes) en même temps : les numéros `A/page.tsx:ligne` valent pour cette version-là. Après découpe, retrouver par `<Pli id="…">` et par les mots d'écran cités ici.

**Natures** (colonne « Nature ») :

- **RÉEL DIRECT** — même sens, même unité ; l'aperçu dessine ce que le hook expose déjà.
- **RÉEL À ADAPTER** — la donnée existe, la forme diffère : écriture immédiate contre « Save », unité, valeur calculée, lecture seule.
- **SANS DONNÉE RÉELLE** — rien à lire ni à écrire côté application ; ligne à retirer de l'aperçu (§10 du plan).
- **À BÂTIR** — le moteur a le réglage (clé, fichier de configuration) mais le service n'a ni route ni handler ; le tableau dit ce qu'il faut ajouter.

**Abréviations.** `A/` = `src/app/parametres-apercu/` · `S/` = `src/components/settings/` · `H/` = `src/hooks/` · `K/` = `mini-services/hermes-chat/` · `K/H/` = `mini-services/hermes-chat/handlers/` · `C/` = `K/shared/cles-hermes.ts` · `R/` = `src/lib/settings.ts` · `M/` = `hermes-agent/hermes_cli/` (moteur cloné dans le dépôt) · `M/W` = `hermes-agent/hermes_cli/web_routers/`.

**Trois faits avant les tableaux**

1. L'aperçu a **11 plis** dans l'entrée Hermes (`A/page.tsx:2678, 2738, 2771, 2833, 2881, 2930, 2960, 2996, 3029, 3034, 3052`) ; le panneau réel en monte **10** : il n'a pas « Quick commands » (`S/hermes-section.tsx:173-227` : model, instructions, memoire, capacites, permissions, vie-privee, limites, automation, profils, moteur). L'ordre réel place « Profiles » avant « Engine » comme l'aperçu, mais sans « Quick commands » entre Automation et Profiles.
2. Les libellés de Permissions, Privacy, Limits, Checkpoints et Automation de l'aperçu sont **mot pour mot** les `libelle` du registre `CLE_HERMES` (`C/:112-226`) : la correspondance est bijective et se vérifie au mot.
3. La page de l'aperçu ne garde pas « six » `useState` mais **dix-sept** pour Hermes (`A/page.tsx:2117-2133`), plus `etat` (`:2135`), `attentes` (`:2136`), `attente` (`:2137`), `confirmation` (`:2138`), `note` (`:2139`). La liste exacte est au §3.4.
4. Les quatre écrans écrits dans `page.tsx` sont **quatre** (`A/page.tsx:2330` experts, `:2401` auxiliaires, `:2427` délégués, `:2512` repli) dans `ecranRendu` (`A/page.tsx:2328-2576`) ; les autres passent par `ecranParDefaut` et `ECRANS_HERMES` (`A/ecrans-hermes.tsx:1485-1518`). Un cinquième écran « écrit à la main » n'a pas été trouvé — **NON VÉRIFIÉ**.

---

### 1.1 Les onze plis — vue d'ensemble

| # | Pli (aperçu) | Annonce du pli fermé | Lignes, portes, écrans | Côté réel | Nature |
|---|---|---|---|---|---|
| 1 | **Model** — `A/page.tsx:2678` | `{modele}` | Main model, Reasoning effort ; portes : Advanced parameters → `experts`, Auxiliary models → `auxiliaires`, Subagents → `delegues`, Fallback models → `repli` (`:2682-2733`) | `R/hermes.model:56`, `R/hermes.reasoning.effort:75` ; `S/hermes-modele.tsx` ; `H/use-reglages-moteur.ts` ; `K/H/hermes-reglages.ts:150-225` | RÉEL À ADAPTER (registre client, pas une clé moteur) |
| 2 | **Instructions** — `A/page.tsx:2738` | `annonceInstructions(hermes.instructions)` | Custom instructions (zone de texte + Save) ; portes : Personality & style → `personnalite`, Project instructions → `regles-dossier` (`:2739-2765`) | `K/prompts.ts:81` `hermes.instructions.custom` ; `K/H/settings-system.ts:581-589` ; `S/hermes-instructions.tsx:21,80` | RÉEL DIRECT pour la zone ; SANS DONNÉE RÉELLE pour les deux portes (voir §4) |
| 3 | **Memory & context** — `A/page.tsx:2771` | `annonceMemoire(…, apprentissage, …)` | Notes (zone + Save), Automatic learning, Automatic compression, Compression threshold (`:2772-2822`) | `K/prompts.ts:87-91` ; `K/H/settings-system.ts:764,776,787,810` ; `R/hermes.compaction.auto:130`, `:141` ; `H/use-memory.ts:20-169` | RÉEL DIRECT pour notes et learning ; RÉEL À ADAPTER pour la compression (registre client, décision « compression = le moteur » au 00-PLAN §4) |
| 4 | **Capabilities** — `A/page.tsx:2832-2836` | `annonceCapacites(hermes)` | Web search `recherche-web`, Image analysis et Browser et Tool access `acces-outils`, Image generation (sans porte, `:2854`), Terminal & files `terminal-fichiers` (`:2839-2874`) | `H/use-reglages-cles.ts` ; `K/H/hermes-reglages-cles.ts:175,245` ; 25 groupes `K/engine-hermes-reglages.ts:9-15` | RÉEL DIRECT pour les groupes ; Image generation SANS DONNÉE RÉELLE (`:2854-2855`) |
| 5 | **Permissions** — `A/page.tsx:2880-2884` | `approbation === "demander" ? "Ask" : "Auto"` | Command approval (lecture), Approval requests in the conversation (sans état), portes : Rules & blocklist → `regles`, Checkpoints → `checkpoints`, Saved logins → `coffre` | `C/:44-56, 112-126` ; `K/H/hermes-reglages-cles.ts:175-259` ; `S/hermes-permissions.tsx:22-26,59-63,110` | RÉEL À ADAPTER (l'aperçu n'a que Ask/Auto, le moteur a `manual/smart/off`) ; Approval requests SANS DONNÉE RÉELLE ; Saved logins SANS DONNÉE RÉELLE |
| 6 | **Privacy** — `A/page.tsx:2930` | `annonceViePrivee(hermes.viePrivee)` | Quatre portes : Personal data → `vie-privee-donnees`, Usage metrics → `vie-privee-metriques`, Monitoring → `vie-privee-supervision`, Local network → `vie-privee-reseau` (`:2932-2954`) | `C/:59-69, 129-139` ; `S/hermes-vie-privee.tsx:20,32` | RÉEL DIRECT (une réserve d'unité : « Send to Nous » suit « Collect » par `K/H/hermes-reglages-cles.ts:161`) |
| 7 | **Limits** — `A/page.tsx:2960` | `annonceLimites(hermes.limites)` | Cinq portes : Agent runs → `limites-agent`, Loop guardrails → `limites-garde-fous`, Tool output → `limites-sortie`, Context files → `limites-contexte`, Worktrees → `limites-worktrees` (`:2962-2990`) | `C/:71-96, 144-168` ; `S/hermes-limites.tsx:24,36` | RÉEL DIRECT (une unité à trancher : `tool_output.max_bytes` nommé « chars ») |
| 8 | **Automation** — `A/page.tsx:2996` | `annonceAutomation(hermes.taches, hermes.rappels)` | Scheduled jobs → `taches`, Goals & reminders → `objectifs`, Time zone (choix) (`:2998-3020`) | `H/use-automatisation.ts` ; `K/H/hermes-automatisation.ts:153-216` ; `C/:174-180, 220-226` | RÉEL DIRECT sauf l'écran « objectifs » (SANS DONNÉE RÉELLE sauf `goals.max_turns`) |
| 9 | **Quick commands** — `A/page.tsx:3029` | `annonceCommandes(hermes.commandes)` | `CommandesRapides` (`A/ecrans-hermes.tsx:721-741`) : liste, retrait, ajout (`:726-736`) | Aucun pli réel ; moteur : `quick_commands` (`M/config_defaults.py:1649`) | À BÂTIR (clé moteur sans route ni clé du registre) |
| 10 | **Profiles** — `A/page.tsx:3034` | `annonceProfilActif(hermes.profils)` | Agent profiles → `autres-hermes`, Import & export → `emporter` (`:3036-3046`) | `H/use-automatisation.ts` ; `K/H/hermes-automatisation.ts:153-216` ; `K/engine-hermes-automatisation.ts:8-24` ; `S/hermes-profils.tsx:27-184` | RÉEL DIRECT sauf « Use » sur un profil (À BÂTIR côté service, voir §4) |
| 11 | **Engine** — `A/page.tsx:3052` | `"Connected"` (constante) | Engine version (`:3054`), Engine update → `maj-moteur`, Engine connection → `connexion`, Engine steps → `etapes` (`:3055-3066`) | `S/hermes-moteur.tsx:18` ; `K/H/agent-motor.ts:36-100` ; `K/H/settings-system.ts:355-423` ; `S/agent-motor-card.tsx:944,1131,1357-1358` | RÉEL DIRECT sauf « Connected » (valeur calculée) et « 3 steps » (valeur calculée) |

---

### 1.2 Pli Model — `A/page.tsx:2678-2735`

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| Pli « Model », valeur `{modele}` — `A/page.tsx:2678` | `useState` `modele` (`:2117`) | `R/hermes.model:56` ; `S/hermes-section.tsx:160` (`models.find(...)?.label ?? "Service model"`) | RÉEL À ADAPTER — l'annonce réelle est le libellé du modèle choisi, pas l'identifiant |
| « Main model » + `Choix` `options={MODELES}` — `A/page.tsx:2680-2691` | `modele` / `setModele` | `R/hermes.model:56` ; `H/use-chat-settings.ts` ; modèles via `models:list` (`K/H/providers-extensions.ts:50` cité par 02 §2) | RÉEL À ADAPTER — liste des modèles du service, pas `MODELES` ; écriture immédiate dans le registre |
| « Reasoning effort » + `Choix` `options={EFFORTS}` — `A/page.tsx:2692-2703` | `effort` / `setEffort` | `R/hermes.reasoning.effort:75` (défaut `medium`) ; libellés `S/hermes-modele.tsx:52` (`EFFORT_LABELS`) | RÉEL DIRECT — mêmes valeurs, même unité |
| « Advanced parameters » → porte `experts`, valeur `annonceExperts(nbModifies(expertsModifies))` — `A/page.tsx:2706-2711` | `experts`, `expertsModifies` | `R/hermes.expert.temperature:86`, `maxTokens:97`, `seed:107` ; le moteur n'a aucune porte (`S/hermes-modele.tsx:7-9`) | RÉEL À ADAPTER — clés du registre client seulement ; décision 26/12 : non reporté (voir §4) |
| « Auxiliary models » → porte `auxiliaires`, valeur « 5 tasks » (constante) — `A/page.tsx:2712-2717` | — | `H/use-reglages-moteur.ts` ; `K/H/hermes-reglages.ts:150,174` ; `K/engine-hermes.ts:8-12` (`GET /api/model/auxiliary`, `POST /api/model/set`) | RÉEL À ADAPTER — l'annonce réelle compte les tâches lues (`auxiliairesDepuis`, `K/engine-hermes.ts:59`) |
| « Subagents » → porte `delegues`, valeur `annonceSubagents(parallele)` — `A/page.tsx:2718-2723` | `parallele` (`:2130`) | `K/H/hermes-reglages.ts:151,199` ; `K/engine-hermes.ts:13-21` (`GET /api/config`, `PUT /api/config`) | RÉEL DIRECT — même valeur (1-10) |
| « Fallback models » → porte `repli`, valeur « None » ou « N model(s) » — `A/page.tsx:2724-2733` | `repli` (`:2123`) | `K/H/hermes-reglages.ts:152,208` ; `K/engine-hermes.ts:78,241-256` | RÉEL DIRECT |

---

### 1.3 Pli Instructions — `A/page.tsx:2738-2767`

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| Pli « Instructions », valeur `annonceInstructions(hermes.instructions)` — `A/page.tsx:2738` | `hermes.instructions` (`EtatHermes`) | `S/hermes-instructions.tsx:80` (`annonceInstructions` : « Custom » / « Default ») ; `K/prompts.ts:81` | RÉEL DIRECT |
| `ZoneTexte` des instructions, `texte={hermes.instructions}`, `surEnregistrer={() => enregistrer("session", "instructions")}` — `A/page.tsx:2739-2752` | `hermes.instructions` ; `attentes` | `H/use-system-prompts.ts` ; `system-prompt:get/set/clear` (`K/H/settings-system.ts:581-589`) ; borne 4 000 caractères `K/prompts.ts:98` | RÉEL À ADAPTER — geste immédiat côté réel (la zone enregistre au « blur »/Entrée, `S/champs.tsx:1-6`) contre « Save » dans l'aperçu ; borne à afficher |
| « Personality & style » → porte `personnalite` — `A/page.tsx:2755-2759` | `hermes.personnalite` | Moteur : `GET/PUT /api/profiles/{name}/soul` (`M/W/profiles.py:927,942`) ; aucun handler du service | À BÂTIR (voir §4) — le moteur a le réglage (SOUL.md du profil) |
| « Project instructions » → porte `regles-dossier`, valeur « 2 rules files » (constante) — `A/page.tsx:2761-2765` | `hermes.reglesDossiers` (`NON VÉRIFIÉ` pour le nom exact du champ d'écran) | Aucune route ni clé ; le moteur lit les fichiers de contexte (clés `context_file_max_chars`, `C/:90`) | SANS DONNÉE RÉELLE (voir §4) |

---

### 1.4 Pli Memory & context — `A/page.tsx:2771-2831`

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| Pli « Memory & context », valeur `annonceMemoire(hermes.memoire, apprentissage, …)` — `A/page.tsx:2771` | `hermes.memoire` | `S/hermes-memoire.tsx:171` (`MemoireContexte`) | RÉEL DIRECT |
| `ZoneTexte` des notes, `surEnregistrer={() => enregistrer("session", "memoire")}` — `A/page.tsx:2772-2785` | `hermes.memoire` | `H/use-memory.ts:91` (`memory:set-notes`) ; `K/prompts.ts:91` `hermes.memory.notes` ; borne 12 000 `K/prompts.ts:92` | RÉEL À ADAPTER — geste immédiat contre « Save » ; borne à afficher |
| « Automatic learning » + `Switch` — `A/page.tsx:2788-2798` | `apprentissage` (`:2120`) | `H/use-memory.ts:88` (`memory:set-auto`) ; `K/prompts.ts:88` `hermes.memory.auto` | RÉEL DIRECT — écriture immédiate des deux côtés |
| « Automatic compression » + `Switch` — `A/page.tsx:2799-2808` | `hermes.compression` ou `R/hermes.compaction.auto` (NON VÉRIFIÉ lequel) | `R/hermes.compaction.auto:130` (registre client) ; `S/hermes-memoire.tsx:29` (`ConversationsLonguesCard`) | RÉEL À ADAPTER — clé du registre, pas du moteur ; décision « compression = le moteur » au 00-PLAN §4 |
| « Compression threshold » — `A/page.tsx:2810-2826` | `seuil` (`:2119`) | `R/hermes.compaction.threshold:141` (défaut 80) | RÉEL À ADAPTER — même remarque ; unité « % de la fenêtre » |

---

### 1.5 Pli Capabilities — `A/page.tsx:2832-2878`

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| Pli « Capabilities », valeur `annonceCapacites(hermes)` — `A/page.tsx:2832-2836` | `hermes.web`, `hermes.outils`, `hermes.terminal` | `S/hermes-section.tsx:207` (`annonceCapacites(reglages.groupes)`) | RÉEL DIRECT |
| « Web search » → porte `recherche-web`, valeur `annonceWeb(hermes.web)` — `A/page.tsx:2839-2843` | `hermes.web` | Groupe `web` (`M/toolsets.py:72`) ; `H/use-reglages-cles.ts` ; `K/H/hermes-reglages-cles.ts:174` (`hermes:outils`) | RÉEL DIRECT |
| « Image analysis » → porte `acces-outils`, valeur `annonceOutil(hermes.outils, "vision")` — `A/page.tsx:2845-2849` | `hermes.outils.vision` | Groupe `vision` (`M/toolsets.py:82`) ; `hermes:outils-set` (`K/H/hermes-reglages-cles.ts:245`) | RÉEL DIRECT |
| « Image generation », valeur « Missing key » (constante, pas de porte) — `A/page.tsx:2852-2855` | `hermes.outils` | Groupe `image_gen` (`M/toolsets.py:84`) ; l'aperçu ne l'ouvre pas ; la ligne existe dans l'écran Tool access | RÉEL À ADAPTER — la porte réelle est `acces-outils` ; « Missing key » doit venir de `configured` du groupe (`K/engine-hermes-reglages.ts:9-15`) |
| « Browser » → porte `acces-outils`, valeur `annonceOutil(hermes.outils, "browser")` — `A/page.tsx:2857-2862` | `hermes.outils.browser` | Groupe `browser` (`M/toolsets.py:108`) | RÉEL DIRECT |
| « Terminal & files » → porte `terminal-fichiers`, valeur `annonceTerminal(hermes.terminal)` — `A/page.tsx:2864-2868` | `hermes.terminal` | Groupes `terminal` et `file` (`M/toolsets.py:98,118`) ; écran `terminal-fichiers` (§1.13) | RÉEL À ADAPTER — le moteur a deux groupes, l'aperçu un écran |
| « Tool access » → porte `acces-outils`, valeur `annonceAccesOutils(hermes.outils)` — `A/page.tsx:2870-2874` | `hermes.outils` | `K/H/hermes-reglages-cles.ts:174,245` ; 25 groupes `K/engine-hermes-reglages.ts:9-15` | RÉEL DIRECT |

---

### 1.6 Pli Permissions — `A/page.tsx:2880-2927`

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| Pli « Permissions », valeur `approbation === "demander" ? "Ask" : "Auto"` — `A/page.tsx:2880-2884` | `approbation` (`:2121`) | `C/:112` `approvals.mode` `lectureSeule:true` ; `C/:105` `MODES_APPROBATION = ["manual","smart","off"]` ; `S/hermes-permissions.tsx:22-26,59-63` | RÉEL À ADAPTER — l'aperçu a deux valeurs (Ask/Auto), le moteur trois (manual/smart/off) ; lecture seule dans les deux |
| « Command approval » + contrôle — `A/page.tsx:2887-2901` | `approbation` | `approvals.mode` (`C/:112`), jamais écrit : la clé est `lectureSeule` et `cleEcrivable` la refuse (`C/:272`) ; l'app ne répond à aucune demande d'approbation (décision du lot 3, en-tête `S/hermes-permissions.tsx:59-63`) | RÉEL À ADAPTER — ligne en lecture, trois modes du moteur à afficher |
| « Approval requests in the conversation » + `Switch defaultChecked` — `A/page.tsx:2903-2906` | aucun (sans état, `defaultChecked`) | Rien côté application ; le moteur a `approvals` (allowlist, mode) mais pas de clé « demandes dans la conversation » | SANS DONNÉE RÉELLE |
| « Rules & blocklist » → porte `regles`, valeur `annonceRegles(hermes.regles)` — `A/page.tsx:2908-2912` | `hermes.regles` | `C/:45,46,47,48,49` (`command_allowlist`, `approvals.deny`, `security.website_blocklist.enabled`, `.domains`, `security.redact_secrets`) | RÉEL DIRECT |
| « Checkpoints » → porte `checkpoints`, valeur `annoncePointsDeRetour(hermes.pointsDeRetour)` — `A/page.tsx:2914-2918` | `hermes.pointsDeRetour` | `C/:50-56, 120-126` ; `S/hermes-permissions.tsx:110-122` | RÉEL DIRECT |
| « Saved logins » → porte `coffre`, valeur « No credentials » (constante) — `A/page.tsx:2920-2924` | `hermes.coffre` (NON VÉRIFIÉ) | Moteur : `GET/POST/DELETE /api/credentials/pool` (`M/W/ops.py:365,394,456`) ; aucune route du service ; l'app gère ses clés dans Providers | SANS DONNÉE RÉELLE (voir §4) |

---

### 1.7 Pli Privacy — `A/page.tsx:2930-2957`

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| Pli « Privacy », valeur `annonceViePrivee(hermes.viePrivee)` — `A/page.tsx:2930` | `hermes.viePrivee` | `S/hermes-vie-privee.tsx:20,32` (quatre plis `perso|metriques|supervision|reseau`) | RÉEL DIRECT |
| « Personal data » → porte `vie-privee-donnees` — `A/page.tsx:2932-2936` | `hermes.viePrivee.donnees` | `C/:60-61, 129-130` (`privacy.redact_pii`, `security.redact_phone_numbers`) | RÉEL DIRECT |
| « Usage metrics » → porte `vie-privee-metriques` — `A/page.tsx:2938-2942` | `hermes.viePrivee.metriques` | `C/:62-63, 133-134` (`telemetry.shared_metrics.enabled\|send`) ; `PUT /api/shared-metrics/consent` (`K/engine-hermes-reglages.ts:22-23`) ; `K/H/hermes-reglages-cles.ts:158-161` | RÉEL À ADAPTER — « Send to Nous » ne s'arme que si « Collect » est vrai (`metriquesValides`, `:161`) ; à dire à l'écran |
| « Monitoring » → porte `vie-privee-supervision` — `A/page.tsx:2944-2948` | `hermes.viePrivee.supervision` | `C/:64-67, 135-138` (`monitoring.*`) | RÉEL DIRECT — `monitoring.install_id` est `lectureSeule` (`C/:138`) |
| « Local network » → porte `vie-privee-reseau` — `A/page.tsx:2950-2954` | `hermes.viePrivee.reseauLocal` | `C/:68, 139` (`security.allow_private_urls`) | RÉEL DIRECT |

---

### 1.8 Pli Limits — `A/page.tsx:2960-2993`

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| Pli « Limits », valeur `annonceLimites(hermes.limites)` — `A/page.tsx:2960` | `hermes.limites` | `S/hermes-limites.tsx:24,36` (cinq plis `agent|gardes|sortie|contexte|worktrees`) | RÉEL DIRECT |
| « Agent runs » → porte `limites-agent` — `A/page.tsx:2962-2966` | `hermes.limites.agent` | `C/:72-74, 144-146` (`agent.max_turns`, `run_budget_seconds`, `budget_warning_ratio`) | RÉEL DIRECT |
| « Loop guardrails » → porte `limites-garde-fous` — `A/page.tsx:2968-2972` | `hermes.limites.gardeFous` | `C/:75-85, 147-157` (`tool_loop_guardrails.*`) | RÉEL DIRECT |
| « Tool output » → porte `limites-sortie` — `A/page.tsx:2974-2978` | `hermes.limites.sortie` | `C/:86-89, 158-160` (`tool_output.max_bytes\|max_lines\|max_line_length`, `file_read_max_chars`) | RÉEL À ADAPTER — `max_bytes` est en octets, l'aperçu écrit « Output size (chars) » (`C/:158`) |
| « Context files » → porte `limites-contexte` — `A/page.tsx:2980-2984` | `hermes.limites.contexte` | `C/:90-91, 160` (`context_file_max_chars`, `context_file_read_timeout`) | RÉEL DIRECT |
| « Worktrees » → porte `limites-worktrees` — `A/page.tsx:2986-2990` | `hermes.limites.worktrees` | `C/:92-96, 164-168` (`worktrees.*`) | RÉEL DIRECT |

---

### 1.9 Pli Automation — `A/page.tsx:2996-3027`

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| Pli « Automation », valeur `annonceAutomation(hermes.taches, hermes.rappels)` — `A/page.tsx:2996` | `hermes.taches`, `hermes.rappels` | `S/hermes-automatisation.tsx:35-41` (`annonceAutomation` : « 3 jobs · 1 paused » / « None scheduled ») | RÉEL À ADAPTER — l'annonce réelle ne compte pas les rappels (pas de rappels réels) |
| « Scheduled jobs » → porte `taches`, valeur `annonceTaches(hermes.taches)` — `A/page.tsx:2998-3002` | `hermes.taches` | `H/use-automatisation.ts` ; `hermes:taches` (`K/H/hermes-automatisation.ts:153`) ; RPC `cron.manage` (`K/engine-hermes-automatisation.ts:8-24`) | RÉEL DIRECT |
| « Goals & reminders » → porte `objectifs`, valeur `annonceObjectifs(hermes.objectif, hermes.rappels)` — `A/page.tsx:3004-3008` | `hermes.objectif`, `hermes.rappels` | `goals.max_turns` seul (`C/:180`, `S/hermes-automatisation.tsx:16-18, 218`) ; aucun objectif ni rappel listé par une route | SANS DONNÉE RÉELLE sauf le plafond de tours (`goals.max_turns`, RÉEL DIRECT depuis l'écran `objectifs`) |
| « Time zone » + `Choix` `options={["System time zone", ...FUSEAUX_HORAIRES]}` — `A/page.tsx:3010-3021` | `fuseau` (`:2122`) | `C/:226, 244-250` (clé `timezone`, `FUSEAUX`, validation `FORME_FUSEAU`) ; `CLES_AUTOMATION` (`K/H/hermes-reglages-cles.ts:220`) | RÉEL À ADAPTER — geste immédiat côté réel ; « System time zone » doit correspondre à la valeur vide ou absente (NON VÉRIFIÉ : la forme exacte de la valeur « système » dans `C/:250-262`) |

---

### 1.10 Pli Quick commands — `A/page.tsx:3029-3032`

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| Pli « Quick commands », valeur `annonceCommandes(hermes.commandes)` — `A/page.tsx:3029` | `hermes.commandes` | Aucun pli réel (`S/hermes-section.tsx:173-227`) | À BÂTIR |
| `CommandesRapides` : « Your commands », « No quick commands. », retrait, « New command » (Name, Type, Command, Target), « Add command » — `A/ecrans-hermes.tsx:721-741`, 726, 729, 733, 736, 684-700 | `etat.commandes` / `changer({commandes})` | Moteur : `quick_commands` = `{}` (`M/config_defaults.py:1649`, « type: exec only ») ; lisible et écrivable par `PUT /api/config` (`M/W/config_env.py:140`) ; pas dans `CLE_HERMES`, donc `cleEcrivable` refuse la clé (`C/:272`) | À BÂTIR — ajouter la clé au registre (forme objet, nom + type + commande), un handler qui lit `GET /api/config` et écrit par `PUT /api/config` |

---

### 1.11 Pli Profiles — `A/page.tsx:3034-3050`

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| Pli « Profiles », valeur `annonceProfilActif(hermes.profils)` — `A/page.tsx:3034` | `hermes.profils` | `S/hermes-profils.tsx:27-30` (`annonceProfils(auto.moteur)`) | RÉEL DIRECT |
| « Agent profiles » → porte `autres-hermes`, valeur `annonceProfilActif(hermes.profils)` — `A/page.tsx:3036-3040` | `hermes.profils` | `hermes:profils` (`K/H/hermes-automatisation.ts:156`) ; `GET /api/profiles`, `GET /api/profiles/active` (`K/engine-hermes-automatisation.ts:8-24`) | RÉEL DIRECT |
| « Import & export » → porte `emporter`, valeur `annonceImport(hermes.sessionsImportees)` — `A/page.tsx:3042-3046` | `hermes.sessionsImportees` | `hermes:sessions-etrangeres` (`K/H/hermes-automatisation.ts:160`) ; RPC `session.foreign.list` (`K/engine-hermes-automatisation.ts:8-24`) ; `S/hermes-profils.tsx:41,168` | RÉEL DIRECT |

---

### 1.12 Pli Engine — `A/page.tsx:3052-3072`

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| Pli « Engine », valeur « Connected » (constante) — `A/page.tsx:3052` | — | `S/hermes-moteur.tsx:18` (`useEtatMoteur`) ; `S/hermes-section.tsx:225` (`annonceMoteur(etatMoteur, journalMoteur, connected)`) | RÉEL À ADAPTER — valeur calculée (`etatMoteur`, `connected`), pas une constante |
| « Engine version », valeur `hermes.versions.installee` (sans porte) — `A/page.tsx:3054` | `hermes.versions.installee` | `agent:motor-state` (`K/H/agent-motor.ts:36`) ; `S/agent-motor-card.tsx:1131` (`libelleMoteurDepuis`) | RÉEL DIRECT |
| « Engine update » → porte `maj-moteur`, valeur `annonceMoteur(hermes)` — `A/page.tsx:3055` | `hermes.versions` | `agent:update-request` (`K/H/agent-motor.ts:62`), `agent:rollback-request` (`:78`), `agent:check-request` (`:93`), `agent:update-log` (`:49`), `agent:journal` (`:100`) | RÉEL DIRECT |
| « Engine connection » → porte `connexion`, valeur `hermes.adresse` — `A/page.tsx:3057-3060` | `hermes.adresse` | `gateway:get` (`K/H/settings-system.ts:355`), `gateway:set` (`:364-423`) ; clés `hermes.gateway.url` et `hermes.gateway.token` (citées par 02 §2, `K/index.ts:182-183`) | RÉEL DIRECT — l'adresse réelle est l'URL du gateway enregistrée ; le jeton n'est jamais affiché en clair (`S/champs.tsx` motif de champ secret, NON VÉRIFIÉ ligne) |
| « Engine steps » → porte `etapes`, valeur « 3 steps » (constante) — `A/page.tsx:3062-3066` | `hermes.etapes` | `agent:journal` (`K/H/agent-motor.ts:100`) ; `S/agent-motor-card.tsx:944` | RÉEL À ADAPTER — l'annonce réelle compte les entrées du journal, si le journal en tient lieu (NON VÉRIFIÉ que « steps » = journal) |

---

### 1.13 Les écrans — un par un

Vingt-quatre écrans dans `ECRANS_HERMES` (`A/ecrans-hermes.tsx:1485-1518`) et quatre dans `ecranRendu` (`A/page.tsx:2328-2576`). `EcranRappels` (`A/ecrans-hermes.tsx:551-609`) est une fonction à part, rendue au milieu de l'écran `objectifs` (`A/ecrans-hermes.tsx:653`).

#### E1. `EcranPersonnalite` — `A/ecrans-hermes.tsx:295-364` (écran `personnalite`, porte : Instructions › Personality & style, `A/page.tsx:2758`)

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| Zone de texte « Personality & style » (SOUL.md) — `:295-347` (texte `:312`) | `hermes.personnalite.soul` (`NON VÉRIFIÉ` pour le nom du champ) | Moteur : `GET /api/profiles/{name}/soul` (`M/W/profiles.py:927`), `PUT /api/profiles/{name}/soul` (`:942`) ; aucun handler du service, aucun composant réel (recherche `soul.md|personality` dans `S/` : rien) | À BÂTIR — service : deux handlers (`hermes:hover-disque`…) ou plus simple : une clé du registre + lecture/écriture du SOUL via la route moteur ; dire aussi à quel profil il s'applique |
| « Reset » — `:348` | idem | `PUT /api/profiles/{name}/soul` avec le SOUL vide (NON VÉRIFIÉ : le moteur accepte-t-il un corps vide) | À BÂTIR |

#### E2. `EcranReglesDossier` — `A/ecrans-hermes.tsx:365-384` (écran `regles-dossier`, porte : Instructions › Project instructions, `A/page.tsx:2764`)

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| « Folders » : « Hermes projects », « Showcase site » — `:368-370` | `hermes.reglesDossiers` | Aucune route ni clé ; le moteur lit les fichiers de contexte (AGENTS.md, SOUL.md…) dont seules les bornes sont réglables (`C/:90-91`) ; l'app a « Working folder » de conversation (inventaire 02 §3) | SANS DONNÉE RÉELLE — retirer l'écran (ou renvoyer au dossier de travail de la conversation, `S/conversations-section.tsx`) |

#### E3. `EcranRegles` — `A/ecrans-hermes.tsx:385-448` (écran `regles`, porte : Permissions › Rules & blocklist, `A/page.tsx:2911`)

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| « Always allow » (liste) — `:399` | `hermes.regles.autorises` | `command_allowlist` (`C/:45, 115`) ; geste `liste-set` (`K/H/hermes-reglages-cles.ts:220`) | RÉEL DIRECT |
| « Always refuse » (liste) — `:410` | `hermes.regles.refuses` | `approvals.deny` (`C/:46, 116`) ; `liste-set` | RÉEL DIRECT |
| « Blocked sites » (liste) + interrupteur `security.website_blocklist.enabled` — `:421` | `hermes.regles.sitesBloques` | `security.website_blocklist.enabled` + `.domains` (`C/:47-48, 117-118`) | RÉEL DIRECT — deux clés pour une ligne d'aperçu |
| « Secret redaction » + « Redact secrets » — `:431, 435` | `hermes.regles.redaction` | `security.redact_secrets` (`C/:49, 119`) | RÉEL DIRECT |
| Pied « Save » : `BoutonSave enAttente={outils.enAttente("regles")} surEnregistrement={() => outils.enregistrer("redemarrage", "regles")}` — `A/ecrans-hermes.tsx:1490` | `attentes` | Réel : écriture immédiate au geste (`S/champs.tsx:1-6`) | RÉEL À ADAPTER — brouillon + « Save » qui rejoue les clés modifiées (voir §3.3) |

#### E4. `EcranCoffre` — `A/ecrans-hermes.tsx:449-475` (écran `coffre`, porte : Permissions › Saved logins, `A/page.tsx:2923`)

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| « Sources » : « Hermes vault », « 1Password », « Bitwarden » — `:452-455` | `hermes.coffre.sources` | Moteur : `credential_pool_strategies` (`M/config_defaults.py:30`) ; `GET/POST/DELETE /api/credentials/pool` (`M/W/ops.py:365,394,456`) ; l'app gère ses clés dans Providers (`PUT/DELETE /api/env`, inventaire 02 §3) | SANS DONNÉE RÉELLE pour les trois sources (NON VÉRIFIÉ que le moteur sache lire 1Password ou Bitwarden) — renvoyer aux clés de Providers |
| « Credentials » (liste) — `:457` | `hermes.coffre.entre` | Porte moteur existante (`/api/credentials/pool`) mais aucune du service ; l'app montre ses clés dans Providers | SANS DONNÉE RÉELLE |

#### E5. `EcranTaches` — `A/ecrans-hermes.tsx:484-550` (écran `taches`, porte : Automation › Scheduled jobs, `A/page.tsx:3001`)

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| « Jobs » (liste : nom, quand, fait) — `:487` ; champs d'état `:61-65` de `S/hermes-automatisation.tsx` | `hermes.taches` | `hermes:taches` (`K/H/hermes-automatisation.ts:153`) ; RPC `cron.manage` (`K/engine-hermes-automatisation.ts:8-24`) ; `H/use-automatisation.ts:78-101` | RÉEL DIRECT |
| « New job » : « Name », « When », « Do », bouton « Create job » — `:505-511` | champs locaux | `hermes:tache-creer` (`K/H/hermes-automatisation.ts:164`) ; `H/use-automatisation.ts:103-117` | RÉEL DIRECT — « When » est une expression cron, l'aperçu doit montrer la forme attendue |
| Interrupteur pause/reprise d'un job (dans la liste) | — | `hermes:tache-basculer` (`K/H/hermes-automatisation.ts:174`) et `hermes:tache-retirer` (`:184`) | RÉEL DIRECT |
| « Settings » : « Catch up missed runs » — `:521` | `hermes.taches[].settings` | `cron.catch_up_missed` (`C/:174, 221`) | RÉEL DIRECT |
| « Preflight check » — `:522` | idem | `cron.preflight` (`C/:175, 222`) | RÉEL DIRECT |
| « Scheduled runs may create jobs » — `:524` | idem | `cron.allow_agent_scheduling` (`C/:176, 223`) | RÉEL DIRECT |
| « Runs at once » — `:529` | idem | `cron.max_parallel_jobs` (`C/:177, 224`) | RÉEL DIRECT |

#### E6. `EcranRappels` — `A/ecrans-hermes.tsx:551-609` (lot `objectifs`)

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| « Reminders » (liste) — `:560` | `hermes.rappels` | Moteur : `loops` (`M/config_defaults.py:1360-1365`, cité par `C/:178-179` via la commande `/loop`) ; aucune route de liste | SANS DONNÉE RÉELLE |
| « New reminder » : « Reminder », « Every », « Stop after », « Stop when », « Start » — `:577-590` | champs locaux | Commande `/loop` en conversation (`C/:179`), pas une porte de réglage | SANS DONNÉE RÉELLE — retirer l'écran |

#### E7. `EcranObjectifs` — `A/ecrans-hermes.tsx:610-720` (écran `objectifs`, porte : Automation › Goals & reminders, `A/page.tsx:3007`)

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| « Goal » : texte d'objectif, « New goal », « Start » — `:617-646` | `hermes.objectif` | Commande `/goal` en conversation (`C/:178-179`) ; aucune route ne liste ni ne crée un objectif | SANS DONNÉE RÉELLE — retirer ces lignes |
| « Turn limit » — `:637` | `hermes.objectif.plafond` | `goals.max_turns` (`C/:180, 225`) ; rendu réel : `S/hermes-automatisation.tsx:215-222` (`LigneCle cle="goals.max_turns"`) | RÉEL DIRECT — c'est la seule ligne réelle de l'écran ; la remonter dans le pli Automation |

#### E8. `CommandesRapides` — `A/ecrans-hermes.tsx:721-741` (pli Quick commands, `A/page.tsx:3030`)

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| « Your commands », « No quick commands. », retrait — `:726-733` | `etat.commandes` | `quick_commands` (`M/config_defaults.py:1649`) ; aucune route du service ; absent de `CLE_HERMES` (`C/:108-226`) | À BÂTIR |
| « New command » : « Name », « Type », « Command », « Target », « Add command » — `:684-700` | idem | Idem ; le moteur ne connaît que le type `exec` (`M/config_defaults.py:1649`), l'aperçu propose aussi « gateway command » (`:688-694`) | À BÂTIR — retirer le type non su ou le marquer |

#### E9. `EcranAgentProfiles` — `A/ecrans-hermes.tsx:748-787` (écran `autres-hermes`, porte : Profiles › Agent profiles, `A/page.tsx:3039`)

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| « Profiles » (liste), marqueur du profil servi — `:754` | `hermes.profils` | `hermes:profils` (`K/H/hermes-automatisation.ts:156`) ; `GET /api/profiles`, `GET /api/profiles/active` (`K/engine-hermes-automatisation.ts:8-24`) ; `S/hermes-profils.tsx:27-33` | RÉEL DIRECT |
| « New profile » : « Name », « Create » — `:768-772` | champ local | `hermes:profil-creer` (`K/H/hermes-automatisation.ts:194`) ; `POST /api/profiles` (`K/engine-hermes-automatisation.ts:8-24`) | RÉEL DIRECT |
| Bouton « Use » sur une ligne de profil — `:761-763` | — | Moteur : `POST /api/profiles/active` (`M/W/profiles.py:833`) ; le service ne l'appelle pas ; le lanceur part toujours du profil par défaut (`S/hermes-profils.tsx:7-10`) | À BÂTIR — ou retirer « Use » de l'aperçu (§4) |

#### E10. `EcranImportExport` — `A/ecrans-hermes.tsx:788-839` (écran `emporter`, porte : Profiles › Import & export, `A/page.tsx:3045`)

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| « Profile archive » : « Export » — `:793` | `hermes.profils` | `hermes:profil-exporter` (`K/H/hermes-automatisation.ts:204`) ; `POST /api/profiles/{name}/export` (`M/W/profiles.py:1025`) | RÉEL DIRECT |
| « Restore » : champ chemin, « Restore » — `:794-806` | `hermes.archive` | `hermes:profil-restaurer` (`K/H/hermes-automatisation.ts:216`) ; `POST /api/profiles/import` (`M/W/profiles.py:1043`) ; message « Hermes did not say where the archive is. » (`K/engine-hermes-automatisation.ts:215`) | RÉEL À ADAPTER — « Choose a file… » est remplacé par un champ chemin dans le réel (`S/hermes-profils.tsx:146-157`) |
| « Sessions from other agents » : « Claude Code » (et le compteur `annonceImport`) — `:808, 829` | `hermes.sessionsImportees` | `hermes:sessions-etrangeres` (`K/H/hermes-automatisation.ts:160`) ; RPC `session.foreign.list` (`K/engine-hermes-automatisation.ts:8-24`) ; `S/hermes-profils.tsx:41,168` | RÉEL DIRECT |

#### E11. `EcranMajMoteur` — `A/ecrans-hermes.tsx:840-853` (écran `maj-moteur`, porte : Engine › Engine update, `A/page.tsx:3055`)

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| Rend `PanneauMoteur` (`A/panneau-moteur.tsx`) : version, « Check again », « Update Hermes », « Roll back », « Back up first », journal, « Reconnecting » — `A/panneau-moteur.tsx:59,124-142` | `hermes.versions` | `agent:motor-state` (`K/H/agent-motor.ts:36`), `agent:check-request` (`:93`), `agent:update-request` (`:62`), `agent:rollback-request` (`:78`), `agent:update-log` (`:49`), `agent:journal` (`:100`) ; `S/agent-motor-card.tsx:944,1131,1357-1358` | RÉEL DIRECT |

#### E12. `EcranConnexion` — `A/ecrans-hermes.tsx:854-920` (écran `connexion`, porte : Engine › Engine connection, `A/page.tsx:3059`)

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| « Connection » : « Address » + bouton « Disconnect this gateway » — `:862-877` | `hermes.adresse` | `gateway:get` (`K/H/settings-system.ts:355`), `gateway:set` (`:364-423`) ; `hermes.gateway.url` / `hermes.gateway.token` (`K/index.ts:182-183`) | RÉEL DIRECT |
| « State » : « Connected » — `:879` | — | `etatMoteur` (`S/hermes-moteur.tsx:18`) et `connected` (`S/hermes-section.tsx:135`) | RÉEL À ADAPTER — valeur calculée |
| « Another machine » : « Engine address » — `:882` | `url` | `gateway:set` (`K/H/settings-system.ts:364-423`) | RÉEL DIRECT |
| « Access code » (mot de passe) — `:887` | `code` | `gateway:set` (`:422-423`) ; le jeton n'est jamais renvoyé (`gateway:get`, `:355-363`) | RÉEL À ADAPTER — champ vide à l'ouverture, jamais prérempli |
| Bouton « Connect » — `:892-905` | — | `gateway:set` (`:364-423`) | RÉEL DIRECT |

#### E13. `EcranEtapes` — `A/ecrans-hermes.tsx:921-952` (écran `etapes`, porte : Engine › Engine steps, `A/page.tsx:3065`)

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| « History » (liste d'étapes datées) — `:925` | `hermes.etapes` | `agent:journal` (`K/H/agent-motor.ts:100`) ; `S/agent-motor-card.tsx:944` ; `useEtatMoteur` (`S/hermes-moteur.tsx:18-45`) | RÉEL À ADAPTER — la forme des entrées du journal réel est à regarder |
| « Diagnostic » : message du problème, copie — `:937` | idem | `libelleMoteurDepuis` (`S/agent-motor-card.tsx:1131`) ; pas de bouton « copie » trouvé dans le réel — **NON VÉRIFIÉ** | RÉEL À ADAPTER |

#### E14. `EcranRechercheWeb` — `A/ecrans-hermes.tsx:960-993` (écran `recherche-web`, porte : Capabilities › Web search, `A/page.tsx:2842`)

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| « Search » : « Web search » (interrupteur du groupe) — `:969, 972` | `hermes.web` | Groupe `web` (`M/toolsets.py:72`) ; `hermes:outils` / `hermes:outils-set` (`K/H/hermes-reglages-cles.ts:174,245`) | RÉEL DIRECT |
| « Read pages » — `:976` | `hermes.web.pages` | Le moteur a deux groupes, `web` (`M/toolsets.py:72`) et `search` (`:73`) ; le contenu exact de chacun — **NON VÉRIFIÉ** | RÉEL À ADAPTER — nommer la ligne d'après le libellé réel du groupe |
| « Key » → « Service key » (renvoi) — `:979-980` | — | Clés des fournisseurs dans Providers (`PUT/DELETE /api/env`, inventaire 02 §3) | RÉEL À ADAPTER — renvoi vers l'entrée Providers |

#### E15. `EcranTerminalFichiers` — `A/ecrans-hermes.tsx:994-1045` (écran `terminal-fichiers`, porte : Capabilities › Terminal & files, `A/page.tsx:2867`)

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| « Terminal » (interrupteur du groupe) — `:1003` | `hermes.terminal.actif` | Groupe `terminal` (`M/toolsets.py:98`) ; `hermes:outils-set` | RÉEL DIRECT |
| « Terminal & files » : « Where commands run » (Local / Docker / SSH) — `:1006, 1015` | `hermes.terminal.ou` | Moteur : `GET /api/tools/terminal/backends`, `PUT /api/tools/terminal/backend` (`M/W/tools.py:646, 673`) ; clé `terminal.backend` (`M/config_defaults.py:286`) | À BÂTIR — le moteur a la porte, le service ne l'expose pas |
| « Image » — `:1024` | `hermes.terminal.image` | Clé `docker_image` du moteur (cherchée au fichier de configuration, ligne NON RELEVÉE — **NON VÉRIFIÉ**) | À BÂTIR |
| « Host » — `:1025` | `hermes.terminal.hote` | Clés SSH du moteur (NON VÉRIFIÉ) | À BÂTIR — sinon SANS DONNÉE RÉELLE |
| « Command timeout » — `:1033` | `hermes.terminal.delai` | `terminal.timeout` (`M/config_defaults.py:286-292`, clé `timeout`) | À BÂTIR |

#### E16. `EcranAccesOutils` — `A/ecrans-hermes.tsx:1047-1195` (écran `acces-outils`, porte : Capabilities › Tool access, `A/page.tsx:2873`)

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| « Toolset » / « Toolset in use » (titre de tableau) — `:1117-1118` | `hermes.outils` | `reglages.groupes` (`H/use-reglages-cles.ts`) ; 25 groupes (`K/engine-hermes-reglages.ts:9-15`) ; `hermes:outils` (`K/H/hermes-reglages-cles.ts:174`) | RÉEL DIRECT |
| Une ligne par groupe (`LigneOutil`, `:1067-1097`) : nom, sous-titre, interrupteur, lien vers l'écran du groupe — `:1117-1195` | `hermes.outils[nom]` | `hermes:outils-set` (`K/H/hermes-reglages-cles.ts:245`) ; `PUT /api/tools/toolsets/{name} {enabled}` (`K/engine-hermes-reglages.ts:9-15, 194-207`) ; `post_setup_started` | RÉEL DIRECT — « sous » vient de `configured` du groupe |

#### E17. `EcranLimitesAgent` — `A/ecrans-hermes.tsx:1197-1229` (écran `limites-agent`, porte : Limits › Agent runs, `A/page.tsx:2965`)

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| « Per run » : « Turn limit » — `:1197-1198` | `hermes.limites.agent.tours` | `agent.max_turns` (`C/:72, 144`) ; `LigneCle` (`S/hermes-limites.tsx:36`, `S/champs.tsx:418-459`) | RÉEL DIRECT |
| « Time budget (seconds) » — `:1199` | `hermes.limites.agent.delai` | `agent.run_budget_seconds` (`C/:73, 145`) | RÉEL DIRECT |
| « Warn before the cap » — `:1201` | `hermes.limites.agent.alerte` | `agent.budget_warning_ratio` (`C/:74, 146`) | RÉEL DIRECT — décimal 0,01-0,99 |

#### E18. `EcranGardeFous` — `A/ecrans-hermes.tsx:1231-1270` (écran `limites-garde-fous`, porte : Limits › Loop guardrails, `A/page.tsx:2971`)

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| « Guardrails » : « Warnings » — `:1231-1232` | `hermes.limites.gardeFous.avertissements` | `tool_loop_guardrails.warnings_enabled` (`C/:75, 147`) | RÉEL DIRECT |
| « Hard stop » — `:1233` | idem | `tool_loop_guardrails.hard_stop_enabled` (`C/:76, 148`) | RÉEL DIRECT |
| « Hard stop in unattended runs » — `:1235` | idem | `tool_loop_guardrails.non_interactive_hard_stop_enabled` (`C/:77, 149`) | RÉEL DIRECT |
| Seuils « Same error », « Same tool failing », « No progress » (avertissement et arrêt) — `C/:150-155` | `hermes.limites.gardeFous.seuils` | `tool_loop_guardrails.warn_after.*` et `hard_stop_after.*` | RÉEL DIRECT |
| « Web searches » — `:1252` | `hermes.limites.gardeFous.recherches` | `tool_loop_guardrails.loop_caps.max_web_searches` (`C/:84, 156`) | RÉEL DIRECT |
| « Subagents » — `:1253` | `hermes.limites.gardeFous.sousAgents` | `tool_loop_guardrails.loop_caps.max_subagents` (`C/:85, 157`) | RÉEL DIRECT |

#### E19. `EcranSortieOutils` — `A/ecrans-hermes.tsx:1272-1295` (écran `limites-sortie`, porte : Limits › Tool output, `A/page.tsx:2977`)

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| « Sizes » : « Output size (chars) » — `:1272-1273` | `hermes.limites.sortie.taille` | `tool_output.max_bytes` (`C/:86, 158`) | RÉEL À ADAPTER — octets contre chars : trancher l'unité dans le libellé |
| « Read limit (lines) » — `:1274` | idem | `tool_output.max_lines` (`C/:87, 159`) | RÉEL DIRECT |
| « Line length (chars) » — `:1275` | idem | `tool_output.max_line_length` (`C/:88, 160`) | RÉEL DIRECT |
| « File read cap (chars) » — `:1276` | idem | `file_read_max_chars` (`C/:89`) | RÉEL DIRECT |

#### E20. `EcranFichiersContexte` — `A/ecrans-hermes.tsx:1297-1317` (écran `limites-contexte`, porte : Limits › Context files, `A/page.tsx:2983`)

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| « Auto-loaded files » : « Context file cap (chars) » — `:1297-1298` | `hermes.limites.contexte.plafond` | `context_file_max_chars` (`C/:90`) | RÉEL DIRECT |
| « Read timeout (seconds) » — `:1299` | idem | `context_file_read_timeout` (`C/:91`) | RÉEL DIRECT |

#### E21. `EcranWorktrees` — `A/ecrans-hermes.tsx:1319-1338` (écran `limites-worktrees`, porte : Limits › Worktrees, `A/page.tsx:2989`)

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| « Clean-up » : « Archive dirty worktrees » — `:1319-1320` | `hermes.limites.worktrees.archive` | `worktrees.archive_dirty` (`C/:92, 164`) | RÉEL DIRECT |
| « Archive limit (MB) » — `:1321` | idem | `worktrees.archive_max_file_mb` (`C/:93, 165`) | RÉEL DIRECT |
| « Archive retention (days) » — `:1322` | idem | `worktrees.archive_retention_days` (`C/:94, 166`) | RÉEL DIRECT |
| « Size budget (GB) » — `:1323` | idem | `worktrees.max_total_gb` (`C/:95, 167`) | RÉEL DIRECT |
| « Missing checkout records (days) » — `:1324` | idem | `worktrees.install_state_retention_days` (`C/:96, 168`) | RÉEL DIRECT |

#### E22. `EcranDonneesPerso` — `A/ecrans-hermes.tsx:1340-1361` (écran `vie-privee-donnees`, porte : Privacy › Personal data, `A/page.tsx:2935`)

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| « Conversations » : « Hide IDs from the model » — `:1340-1341` | `hermes.viePrivee.donnees.id` | `privacy.redact_pii` (`C/:60, 129`) | RÉEL DIRECT |
| « Mask phone numbers in replies » — `:1342` | idem | `security.redact_phone_numbers` (`C/:61, 130`) | RÉEL DIRECT |

#### E23. `EcranMetriques` — `A/ecrans-hermes.tsx:1363-1388` (écran `vie-privee-metriques`, porte : Privacy › Usage metrics, `A/page.tsx:2941`)

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| « Metrics » : « Collect usage metrics » — `:1363-1364` | `hermes.viePrivee.metriques.recolte` | `telemetry.shared_metrics.enabled` (`C/:62, 133`) ; `PUT /api/shared-metrics/consent` (`K/engine-hermes-reglages.ts:22-23`) ; `hermes:metriques-set` (`K/H/hermes-reglages-cles.ts:236`) | RÉEL DIRECT |
| « Send to Nous » — `:1365` | idem | `telemetry.shared_metrics.send` (`C/:63, 134`) ; forcé à vrai seulement si « Collect » est vrai (`metriquesValides`, `K/H/hermes-reglages-cles.ts:155-161`) | RÉEL À ADAPTER — deuxième interrupteur grisé quand le premier est éteint |

#### E24. `EcranSupervision` — `A/ecrans-hermes.tsx:1390-1408` (écran `vie-privee-supervision`, porte : Privacy › Monitoring, `A/page.tsx:2947`)

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| « Gateway » : « Gateway health export » — `:1390-1391` | `hermes.viePrivee.supervision.sante` | `monitoring.gateway_health_export.enabled` (`C/:64, 135`) | RÉEL DIRECT |
| « OTLP endpoint » — `:1392` | idem | `monitoring.export.otlp.endpoint` (`C/:65, 136`) | RÉEL DIRECT |
| « OTLP export » — `:1393` | idem | `monitoring.export.otlp.enabled` (`C/:66, 137`) | RÉEL DIRECT |
| « Install ID » (lecture) — `:1394` | idem | `monitoring.install_id` (`C/:67, 138`, `lectureSeule:true`, vide « Created on first use ») | RÉEL DIRECT — lecture seule des deux côtés |

#### E25. `EcranReseauLocal` — `A/ecrans-hermes.tsx:1410-1432` (écran `vie-privee-reseau`, porte : Privacy › Local network, `A/page.tsx:2953`)

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| « Network » : « Reach local network addresses » — `:1410-1412` | `hermes.viePrivee.reseauLocal` | `security.allow_private_urls` (`C/:68, 139`) | RÉEL DIRECT |

#### E26. `EcranPointsDeRetour` — `A/ecrans-hermes.tsx:1434-1482` (écran `checkpoints`, porte : Permissions › Checkpoints, `A/page.tsx:2917`)

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| « Snapshots » : « Checkpoints » — `:1444-1445` | `hermes.pointsDeRetour.actif` | `checkpoints.enabled` (`C/:50, 120`) ; `S/hermes-permissions.tsx:110-122` | RÉEL DIRECT |
| « Snapshots per folder » — `:1446` | idem | `checkpoints.max_snapshots` (`C/:51, 121`) | RÉEL DIRECT |
| « Store size cap (MB) » — `:1447` | idem | `checkpoints.max_total_size_mb` (`C/:52, 122`) | RÉEL DIRECT |
| « Skip files larger than (MB) » — `:1448` | idem | `checkpoints.max_file_size_mb` (`C/:53, 123`) | RÉEL DIRECT |
| « Cleanup » : « Delete old snapshots automatically » — `:1450-1452` | idem | `checkpoints.auto_prune` (`C/:54, 124`) | RÉEL DIRECT |
| « Keep snapshots for (days) » — `:1458` | idem | `checkpoints.retention_days` (`C/:55, 125`) | RÉEL DIRECT |
| « Cleanup at most every (hours) » — `:1466` | idem | `checkpoints.min_interval_hours` (`C/:56, 126`) | RÉEL DIRECT |

---

#### Les quatre écrans écrits dans `page.tsx` (`ecranRendu`, `A/page.tsx:2328-2576`)

##### E27. `experts` — « Advanced parameters », `A/page.tsx:2330-2399`

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| « Temperature » — `A/page.tsx:2337, 2350` | `temperature` (`:2125`) | `R/hermes.expert.temperature:86` (registre client) ; le moteur n'a aucune porte (`S/hermes-modele.tsx:7-9`) | RÉEL À ADAPTER — réglage client, jamais envoyé au moteur (décision 26/12 : non reporté) ; retirer de l'aperçu ou le dire |
| « Max response tokens » — `:2363, 2371` | `plafond` (`:2126`) | `R/hermes.expert.maxTokens:97` | RÉEL À ADAPTER — idem |
| « Seed » — `:2381, 2385` | `graine` (`:2127`) | `R/hermes.expert.seed:107` | RÉEL À ADAPTER — idem |
| Pied « Save » : `BoutonSave … enregistrer("session", "experts")` — `A/page.tsx:2399` | `attentes` | Réel : aucune porte moteur ; registre client | RÉEL À ADAPTER |

##### E28. `auxiliaires` — « Auxiliary models », `A/page.tsx:2401-2425`

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| Une ligne par tâche (modèle + fournisseur) — `:2401-2423` | `auxiliaires` (`:2128`) | `H/use-reglages-moteur.ts` ; `hermes:auxiliaires` / `hermes:auxiliaires-set` (`K/H/hermes-reglages.ts:150, 174`) ; `GET /api/model/auxiliary` / `POST /api/model/set` (`K/engine-hermes.ts:8-12`) ; `TACHES` (`S/hermes-modele.tsx:66`) | RÉEL À ADAPTER — écriture immédiate + confirmation en deux gestes (`confirm_required` puis `confirm_expensive_model`, `K/engine-hermes.ts:8-12`) contre « Save » |
| Pied « Save » : `BoutonSave … enregistrer("redemarrage", "auxiliaires")` — `A/page.tsx:2425` | `attentes` | `hermes:auxiliaires-set` (`K/H/hermes-reglages.ts:174`) | RÉEL À ADAPTER |

##### E29. `delegues` — « Subagents », `A/page.tsx:2427-2510`

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| « Agent model » — `:2434, 2443` | `modeleAgents` (`:2129`) | `delegation.model` / `delegation.provider` (`K/engine-hermes.ts:13-21`, `K/H/hermes-reglages.ts:65-72`) | RÉEL DIRECT |
| « Parallel agents » — `:2449, 2455` | `parallele` (`:2130`) | `delegation.maxConcurrentChildren` (1-10) (`K/H/hermes-reglages.ts:69`) | RÉEL DIRECT |
| « Levels below Hermes » — `:2465, 2471` | `niveaux` (`:2131`) | `delegation.maxSpawnDepth` (1-3) (`K/H/hermes-reglages.ts:70`) | RÉEL DIRECT |
| « Timeout per agent » — `:2481, 2490` | `delaiAgent` (`:2132`) | `delegation.childTimeoutSeconds` ∈ {0, 30, 60, 300} (`K/H/hermes-reglages.ts:75`) | RÉEL DIRECT — unité secondes, liste fermée |
| « Auto-approval » + interrupteur — `:2496, 2499` | `autoApprobation` (`:2133`) | `delegation.subagentAutoApprove` admis par le service (`K/H/hermes-reglages.ts:71`) mais sans effet ici : « n'agit qu'en terminal » (`S/hermes-modele.tsx:15-19`) | SANS DONNÉE RÉELLE (à l'écran) — retirer la ligne (§4) |
| Pied « Save » : `BoutonSave … enregistrer("redemarrage", "delegues")` — `A/page.tsx:2510` | `attentes` | Gestes `delegation-set` (`K/H/hermes-reglages.ts:199`) | RÉEL À ADAPTER — brouillon + Save (voir §3.3) |

##### E30. `repli` — « Fallback models », `A/page.tsx:2512-2576`

| Élément (aperçu) | État aperçu | Côté réel | Nature |
|---|---|---|---|
| Liste des replis (modèle, fournisseur, retrait) — `:2515-2545` | `repli` (`:2123`) | `hermes:repli` (`K/H/hermes-reglages.ts:152`), `hermes:repli-set` (`:208`) ; `GET /api/config` / `PUT /api/config` (`K/engine-hermes.ts:13-21`) ; `ecrireRepli` (`K/engine-hermes.ts:241-256`) | RÉEL À ADAPTER — le service réécrit la liste ENTIÈRE à chaque geste (une ligne ajoutée ou retirée) (`K/engine-hermes.ts:13-21`) ; message d'erreur `:253` |
| « Add a fallback model » : « Fallback model to add » — `:2546, 2553` | `choixRepli` (`:2124`) | Idem | RÉEL DIRECT |
| Pied « Save » : `BoutonSave … enregistrer("redemarrage", "repli")` — `A/page.tsx:2574` | `attentes` | `hermes:repli-set` (`K/H/hermes-reglages.ts:208`) | RÉEL À ADAPTER |

---

## 2. L'inverse — chaque geste réel et sa place dans l'aperçu

Source : inventaire `02-panneau-reel-comportements.md` §3 (lignes 1 à 19 = le bloc Hermes ; 20 à 40 = les autres entrées, hors mission). Colonnes : geste réel (`fichier:ligne`) | écran de l'aperçu | ligne / contrôle qui le portera | reste à faire.

| # | Geste réel (source) | Écran de l'aperçu | Ligne / contrôle | Reste à faire |
|---|---|---|---|---|
| 1 | Main model : `R/hermes.model:56` ; `models:list` | Pli Model | « Main model » `A/page.tsx:2682-2688` | rien — `Choix` sur les modèles du service |
| 2 | Reasoning effort : `R/hermes.reasoning.effort:75` ; `S/hermes-modele.tsx:52` | Pli Model | « Reasoning effort » `:2694-2700` | rien |
| 3 | Tâche auxiliaire : `hermes:auxiliaires-set` (`K/H/hermes-reglages.ts:174`), 2 gestes (`K/engine-hermes.ts:8-12`) | `auxiliaires` | une ligne par tâche `A/page.tsx:2401-2423` + « Save » `:2425` | accord de l'écran avec « Save » (draft) et la confirmation en deux gestes |
| 4 | Sous-agents : `hermes:delegation-set` (`K/H/hermes-reglages.ts:199`) | `delegues` | Agent model `:2443`, Parallel `:2455`, Levels `:2471`, Timeout `:2490` | Auto-approval (`:2499`) n'a pas d'effet ici (`S/hermes-modele.tsx:15-19`) → retirer |
| 5 | Replis : `hermes:repli-set` (`K/H/hermes-reglages.ts:208`) ; `ecrireRepli` (`K/engine-hermes.ts:241-256`) | `repli` | liste `:2515-2545`, ajout `:2546-2553` | le « reorder » de 02 §3 n'a pas de contrôle dans l'aperçu → **à ajouter** si le réel le garde |
| 6 | Prix des tokens : `settings:set` clé `hermes.pricing` (`S/tarifs-modeles.tsx:52-55`) | **aucun** | — | **à ajouter à l'aperçu** : carte « Token prices » dans le pli Memory & context ou Model (voir liste ci-dessous) |
| 7 | Custom instructions : `system-prompt:set` (`K/H/settings-system.ts:585`) | Pli Instructions | `ZoneTexte` `:2739-2752` | « Save » contre geste immédiat |
| 8 | Prompt library : `system-prompt:set/clear` (`:585, 589`), `system-prompts:create/update/delete` (`:595, 598, 601`) | Pli Instructions (partiel) | `PresetEditor` réel (`S/hermes-instructions.tsx:21`) | **à ajouter à l'aperçu** : section « Prompt library » (liste, set, clear, create, update, delete) |
| 9 | Conversations longues (compression auto) : `memory:set-auto` (`:787`) ; `R/hermes.compaction.auto:130` | Pli Memory & context | « Automatic compression » `:2799-2808`, seuil `:2810-2826` | trancher registre client contre clé moteur (00-PLAN §4) |
| 10 | Mémoire : `memory:set-enabled` (`:776`), `memory:set-auto` (`:787`), `memory:set-notes` (`:810`), effacement (`H/use-memory.ts`) | Pli Memory & context | notes `:2772-2785`, « Automatic learning » `:2788-2798` | **à ajouter** : geste « Erase » (efface les notes) — présent au réel (02 §3 ligne 10), absent de l'aperçu |
| 11 | Capacités : `hermes:outils-set` (`K/H/hermes-reglages-cles.ts:245`) | Pli Capabilities, `recherche-web`, `acces-outils`, `terminal-fichiers` | interrupteurs `A/ecrans-hermes.tsx:1067-1097` | « Where commands run », « Image », « Host », « Command timeout » : À BÂTIR côté service |
| 12 | Permissions : `hermes:cle-set` (`:211`) et `liste-set` (`:220`) | `regles`, `checkpoints` | `A/ecrans-hermes.tsx:399-435` ; `:1444-1466` | brouillon + Save pour `regles` |
| 13 | Vie privée : 9 clés (`hermes:cle-set`, `hermes:metriques-set` `:236`) | `vie-privee-*` (4 écrans) | `:1340-1412` | couplage « Send to Nous » / « Collect » à montrer |
| 14 | Limites : ~35 clés (`hermes:cle-set`) | `limites-*` (5 écrans) | `:1197-1338` | unité « bytes » de `tool_output.max_bytes` |
| 15 | Automatisation : `hermes:tache-creer/basculer/retirer` (`:164, 174, 184`) | `taches` | `A/ecrans-hermes.tsx:487-529` | rien |
| 16 | `cron.*`, `goals.max_turns`, `timezone` (`hermes:cle-set`) | Pli Automation et `objectifs` | `A/page.tsx:2998-3021` ; `goals.max_turns` `A/ecrans-hermes.tsx:637` | retirer objectifs et rappels, remonter `goals.max_turns` dans le pli |
| 17 | Profils : `hermes:profil-creer/exporter/restaurer` (`:194, 204, 216`), `hermes:sessions-etrangeres` (`:160`) | `autres-hermes`, `emporter` | `:754-829` | « Use » à trancher (§4) |
| 18 | Gateway : `gateway:set` (`K/H/settings-system.ts:364-423`) | `connexion` | `A/ecrans-hermes.tsx:862-905` | ne jamais préremplir le jeton |
| 19 | Moteur : `agent:update-request` (`K/H/agent-motor.ts:62`), `agent:check-request` (`:93`), `agent:rollback-request` (`:78`) | `maj-moteur` | `PanneauMoteur` `A/panneau-moteur.tsx:124-142` | vérifier que « Roll back » et « Back up first » ont leur bouton dans le panneau (NON VÉRIFIÉ sur l'aperçu) |

### À ajouter à l'aperçu, dans son style (ce que le réel écrit et que l'aperçu n'a pas)

1. **Token prices** (`hermes.pricing`, `S/tarifs-modeles.tsx:36-59`) — une liste de couples (modèle, entrée, sortie) avec ajout / édition / retrait, bouton « Save », dans le pli `Model` ou l'écran `memoire`.
2. **Prompt library** (presets : créer, dupliquer, supprimer, éditer, appliquer, retirer — `system-prompts:*`, `S/hermes-instructions.tsx:21`) — section dans le pli `Instructions`, sous la zone de texte.
3. **Erase memory** — un bouton « Erase » dans le pli `Memory & context`, à côté de la zone des notes (le réel l'a, 02 §3 ligne 10).
4. **Long conversations / contexte** — si la compression reste côté application, la carte `ConversationsLonguesCard` (`S/hermes-memoire.tsx:29`) doit avoir sa forme dans l'aperçu (le pli Memory a déjà « Automatic compression » et « Compression threshold »).
5. **Roll back** du moteur (`agent:rollback-request`, `K/H/agent-motor.ts:78`) — bouton dans `PanneauMoteur` s'il n'y est pas.
6. **Relecture « The service didn't respond (8 s). »** — la note du bas du volet (`confirmer`) doit savoir dire l'échec (voir §3.6) ; l'aperçu ne connaît que le succès (`A/page.tsx:2246`).
7. **Moteur éteint** — la note « Hermes is off or did not answer — these settings are read from Hermes itself. » et le grisé des lignes qui écrivent (le réel `S/champs.tsx:25-32` le fait ; l'aperçu ne l'a que sur la carte moteur, `A/ecrans-hermes.tsx:846`).

---

## 3. L'adaptateur — le morceau « Hermes » de la source réelle (lot 2)

### 3.1 Ce qui se monte, et où

Aujourd'hui (`S/settings-panel.tsx:222-234`, `S/hermes-section.tsx:148-152`) :

| Hook | Monté aujourd'hui dans | Ce qu'il tient |
|---|---|---|
| `useSystemPrompts` (`promptsApi`) | `S/settings-panel.tsx:93, 224-230` | presets, instructions personnalisées (lues par `system-prompts:list`, `system-prompt:get`) |
| `useMemory` (`memoryApi`) | `S/settings-panel.tsx:103, 231-234` | mémoire (`memory:get`, suit `memory:changed`) |
| `useReglagesCles` | `S/hermes-section.tsx:148` | `valeurs` (clés moteur), `groupes` (25 outils) |
| `useAutomatisation` | `S/hermes-section.tsx:150` | `taches`, `moteur` (profils), `sessions` |
| `useEtatMoteur` | `S/hermes-section.tsx:152` ; défini `S/hermes-moteur.tsx:18` | `etat` (moteur), `journal` |
| `useReglagesMoteur` | `S/hermes-modele.tsx` | `auxiliaires` (tâches), `delegation`, `repli` |
| `usePricing` | `S/hermes-modele.tsx:47`, `S/tarifs-modeles.tsx:23` | `hermes.pricing` |

Cible (lot 2) : un seul composant d'entrée, `src/components/settings/reel/hermes/entree-hermes.tsx`. Il monte **une fois** `useReglagesMoteur`, `useReglagesCles`, `useAutomatisation`, `useEtatMoteur`, `usePricing` ; `memoryApi` et `promptsApi` restent passés par le panneau (props, comme `S/hermes-section.tsx:121-131`). Il compte un `rev` sur `onSettingsChanged` (`S/hermes-section.tsx:156-158`) pour recalculer les annonces. Les composants d'écran viennent de la bibliothèque de l'aperçu (`Ecran*`, `CommandesRapides`, `EcranRappels`) ; l'adaptateur ne dessine rien lui-même.

Fichiers neufs proposés (dossier à créer) :

- `reel/hermes/entree-hermes.tsx` — les 11 plis, les annonces, les portes.
- `reel/hermes/outils-ecran.ts` — `useOutilsEcran(...)` (ci-dessous).
- `reel/hermes/etat-depuis-reel.ts` — fonction pure `etatDepuisReel(sources): EtatHermes`.
- `reel/hermes/ecrans.tsx` — correspondance `id d'écran → composant` (l'aperçu : `A/ecrans-hermes.tsx:1485-1518`) ; un fichier par groupe si l'ensemble dépasse trop (`ecrans-limites.tsx`, `ecrans-vie-privee.tsx`…).
- `reel/hermes/notes.ts` — textes des messages (§3.6).

### 3.2 `OutilsEcran` au-dessus des hooks et des portes

Le contrat est celui de `A/ecrans-hermes.tsx:53-72`. Chaque membre a une source réelle :

| Membre | Implémentation côté réel | Remarque |
|---|---|---|
| `etat` | `etatDepuisReel({ valeurs: reglages.valeurs, groupes: reglages.groupes, auxiliaires, delegation, repli, taches: auto.taches, profils: auto.moteur, sessions: auto.sessions, version: etatMoteur, gateway: { url, connecte: connected }, presets: promptsApi.presets, instructions: promptsApi.custom, memoire: memoryApi })` | Aucune copie locale : recalcul à chaque rendu ; les hooks tiennent la valeur relue du service (`rendreRelu`) |
| `changer(maj)` | Traduire le patch en gestes réels, champ par champ (table ci-dessous). Écran à « Save » : `changer` n'écrit **que le brouillon** ; écran immédiat : `changer` appelle la porte. | Une seule porte par clé ; le brouillon porte `MajHermes` de l'aperçu |
| `enAttente(id)` | `brouillons[id] !== undefined` (mis par `salir`) | Même sens que l'aperçu (`A/page.tsx:2136`) |
| `salir(id)` | `brouillons[id] = maj` | Le « Save » s'allume |
| `enregistrer(effet, id)` | `await appliqueBrouillon(id)` : pour chaque clé du brouillon, la porte réelle (cle-set, liste-set, auxiliaires-set, delegation-set, repli-set) ; attendre l'ack `{ok:true,…}` ; si `{ok:true, aRelire:true}` → `relire()` ; en cas d'échec, garder le brouillon et `confirmer(erreur)` (voir §3.6) ; au succès, vider le brouillon, `marquer(effet, id)` puis note « Saved — applied …. » | L'écriture réelle advient au « Save », pas avant |
| `marquer(effet, id)` | Pousse la note de bas de volet `EFFETS[effet]` dans l'état local des notes | Comme `A/page.tsx:2176` |
| `confirmer(message)` | Pousse une note éphémère du bas du volet | Comme `A/page.tsx:2231-2246` |
| `moteurEteint` | `reglages.erreurLecture !== null || auto.erreurLecture !== null || !connected` | Sert à la carte moteur (`PanneauMoteur`, « Reconnecting ») et au grisé (§3.7) |
| `renvoi(ligne, cible)` | Naviguer vers l'entrée réelle nommée par `cible` (ex. « Service key » → Providers ; « Tool access » → Capabilities). Passer par le même canal que `onNavigateStorage` (`S/hermes-section.tsx:136`) | Le réel ne renvoie qu'aux entrées qu'il a |
| `ouvrir(id)` | Empiler l'écran courant et ouvrir `id` (pile du `‹ Retour`, E10) | Comme `A/page.tsx:2182-2193` |

**Table `changer` → gestes réels** :

| Champ du patch `MajHermes` | Geste réel | Porte |
|---|---|---|
| une clé simple des plis / écrans | `cles.ecrire(cle, valeur)` | `hermes:cle-set` (`K/H/hermes-reglages-cles.ts:211`) |
| une liste (`command_allowlist`, `approvals.deny`, `security.website_blocklist.domains`) | `cles.ecrireListe(cle, valeurs)` | `hermes:liste-set` (`:220`) |
| l'état d'un groupe d'outils | `cles.basculerOutil(nom, actif)` | `hermes:outils-set` (`:245`) |
| le couple métriques | `cles.ecrireMetriques(collecte, envoi)` | `hermes:metriques-set` (`:236`) |
| `auxiliaires[tâche]` | `moteur.definirAuxiliaire(tâche, fournisseur, modèle)` (2 gestes si `confirm_required`) | `hermes:auxiliaires-set` (`K/H/hermes-reglages.ts:174`) |
| `delegation.*` | `moteur.definirDelegation(patch)` | `hermes:delegation-set` (`:199`) |
| `repli` (ajout / retrait) | `moteur.ecrireRepli(liste)` | `hermes:repli-set` (`:208`) |
| `taches` (créer, basculer, retirer) | `auto.creerTache(…)`, `auto.basculerTache(…)`, `auto.retirerTache(…)` | `hermes:tache-*` (`K/H/hermes-automatisation.ts:164, 174, 184`) |
| `profils` (créer, exporter, restaurer) | `auto.creerProfil`, `auto.exporterProfil`, `auto.restaurerProfil` | `hermes:profil-*` (`:194, 204, 216`) |
| `instructions` | `onSaveCustomInstructions(texte)` | `system-prompt:set` (`K/H/settings-system.ts:585`) |
| `memoire` (texte) | `onSaveMemoryNotes(texte)` | `memory:set-notes` (`:810`) |
| `apprentissage` | `onSetMemoryAuto(bool)` | `memory:set-auto` (`:787`) |
| `modele` | `writeClientSetting("hermes.model", id)` | registre `R/hermes.model:56` |
| `effort` | `writeClientSetting("hermes.reasoning.effort", valeur)` | `R/:75` |
| `seuil`, compression | `writeClientSetting("hermes.compaction.*", …)` | `R/:130, :141` |
| `fuseau` | `cles.ecrire("timezone", valeur)` puis `marquer("redemarrage", …)` | `hermes:cle-set` |
| `adresse` / `code` (gateway) | `emitAck("gateway:set", { url, token })` | `K/H/settings-system.ts:364-423` |
| `version` (mise à jour) | `agent:check-request`, `agent:update-request`, `agent:rollback-request` | `K/H/agent-motor.ts:62, 78, 93` |

### 3.3 Modèle d'attente, écran par écran

| Écran | Modèle | Pourquoi |
|---|---|---|
| `regles` | **brouillon + Save** | l'aperçu a « Save » (E3) ; le réel écrit au geste (`S/champs.tsx:1-6`) |
| `experts` | **brouillon + Save** (clés du registre client) | l'aperçu a « Save » ; pas de porte moteur |
| `auxiliaires` | **brouillon + Save** | l'aperçu a « Save » ; l'écriture réelle reste `hermes:auxiliaires-set` avec ses deux gestes au moment du « Save » |
| `delegues` | **brouillon + Save** | l'aperçu a « Save » ; un seul `hermes:delegation-set` par clé changée |
| `repli` | **brouillon + Save** | l'aperçu a « Save » ; le service relit et réécrit la liste |
| Tous les autres écrans à interrupteurs et champs (`taches`, `checkpoints`, `limites-*`, `vie-privee-*`, `objectifs` pour `goals.max_turns`, `memoire` pour `Automatic learning`) | **geste immédiat** | l'aperçu n'a pas de « Save » ; le réel non plus |
| `instructions` (zone) et `memoire` (notes) | **geste immédiat au flou/Entrée** (le « Save » de l'aperçu n'existe pas ici dans le réel) | l'aperçu a pourtant un bouton « Save » sur les deux zones (`A/page.tsx:2752, 2785`) → trancher : soit garder « Save » (brouillon + écriture au Save), soit retirer le bouton. Recommandation : garder « Save » (l'aperçu fait foi pour le visible) |
| `connexion` | **geste immédiat** sur « Connect » / « Disconnect » | boutons, pas de « Save » |
| `maj-moteur` | **geste immédiat** | boutons |
| `fuseau` | **geste immédiat** puis note de redémarrage (`marquer`) | comme `A/page.tsx:3016` |

### 3.4 Les dix-sept `useState` de Hermes dans `A/page.tsx:2117-2133`

| Ligne | Variable (aperçu) | Source réelle | Nature |
|---|---|---|---|
| 2117 | Model principal | `R/hermes.model:56` | RÉEL À ADAPTER |
| 2118 | Reasoning effort | `R/hermes.reasoning.effort:75` | RÉEL DIRECT |
| 2119 | Compression threshold | `R/hermes.compaction.threshold:141` | RÉEL À ADAPTER |
| 2120 | Automatic learning | `K/prompts.ts:88` (`hermes.memory.auto`) ; `memory:set-auto` | RÉEL DIRECT |
| 2121 | Command approval | `C/:112` `approvals.mode`, lecture seule | RÉEL À ADAPTER |
| 2122 | Time zone | `C/:226` `timezone` ; `hermes:cle-set` | RÉEL DIRECT |
| 2123 | Fallback list | `hermes:repli` ; `K/engine-hermes.ts:241-256` | RÉEL DIRECT |
| 2124 | Fallback to add | champ local | — |
| 2125 | Temperature | `R/hermes.expert.temperature:86` | RÉEL À ADAPTER (client seul) |
| 2126 | Max response tokens | `R/hermes.expert.maxTokens:97` | RÉEL À ADAPTER (client seul) |
| 2127 | Seed | `R/hermes.expert.seed:107` | RÉEL À ADAPTER (client seul) |
| 2128 | Auxiliary models | `hermes:auxiliaires` (`K/H/hermes-reglages.ts:150`) | RÉEL DIRECT |
| 2129 | Agent model (subagents) | `delegation.model/provider` | RÉEL DIRECT |
| 2130 | Parallel agents | `delegation.maxConcurrentChildren` | RÉEL DIRECT |
| 2131 | Levels below Hermes | `delegation.maxSpawnDepth` | RÉEL DIRECT |
| 2132 | Agent timeout | `delegation.childTimeoutSeconds` | RÉEL DIRECT |
| 2133 | Auto-approval | `delegation.subagentAutoApprove` (sans effet ici) | SANS DONNÉE RÉELLE à l'écran |

Puis `etat` (`:2135`) = `EtatHermes` construit par l'adaptateur ; `attentes` (`:2136`), `attente` (`:2137`), `confirmation` (`:2138`), `note` (`:2139`) = état de volet, porté par l'adaptateur (notes et brouillons, §3.2).

### 3.5 Relecture après écriture

- Le service répond `{ok:true, <clé>: valeur}` ou `{ok:true, aRelire:true}` : `rendreRelu` (`K/H/hermes-reglages.ts:52-58`, `K/H/hermes-reglages-cles.ts:187-190`).
- Listes (tâches, profils) : `geste()` relit les listes après chaque geste (`H/use-automatisation.ts:78-101`).
- Mémoire : suit `memory:changed` (`H/use-memory.ts:76`).
- Moteur : suit `agent:motor-changed` (`S/hermes-moteur.tsx:39-43`).
- **Règle de l'adaptateur** : ne jamais écrire une valeur locale en attendant l'ack ; afficher la valeur rendue (`champs.tsx:1-6`). Après un `Save`, l'écran se redessine sur les valeurs relues.

### 3.6 Messages (à montrer dans la note du bas du volet ou sous la ligne)

| Message exact | Où il naît | Où le montrer |
|---|---|---|
| `The service didn't respond (8 s).` | `H/use-reglages-cles.ts:28, 78` ; `H/use-automatisation.ts:21, 86` | note du bas (`confirmer`), en remplacement de la confirmation |
| `Not done` | `H/use-automatisation.ts:72` | note du bas |
| `Setting not saved` | `H/use-reglages-cles.ts:64` | note du bas |
| `Pricing not saved` | `S/tarifs-modeles.tsx:58` | note du bas |
| `Hermes is off or did not answer — these settings are read from Hermes itself.` | `K/H/hermes-reglages.ts:25` | sous le pli (ligne grisée, note) |
| `Hermes is off or did not answer — these lines are read from Hermes itself. ({erreur})` | `S/champs.tsx:29` ; `S/hermes-modele.tsx:568` | sous l'écran |
| `Hermes refused the write.` | `K/H/hermes-reglages-cles.ts:205` | note du bas |
| `Unknown setting: ${cle}` | `K/H/hermes-reglages.ts:83` | note du bas (défaut à ne pas masquer) |
| `Unknown toolset.` | `K/engine-hermes-reglages.ts:199` | note du bas |
| `The auxiliary task is missing.` / `Choose a model (and its provider).` | `K/H/hermes-reglages.ts:26-27` | sous la ligne |
| `Hermes holds its fallback model list in an unreadable form — nothing was rewritten.` | `K/engine-hermes.ts:253` | note du bas |
| `Hermes did not say where the archive is.` | `K/engine-hermes-automatisation.ts:215` | note du bas |
| `Too long (max 12,000 characters)` | `K/H/settings-system.ts:741, 816` | sous la zone |
| `Installation started in the background` | `H/use-reglages-cles.ts:88-91` | note du bas |
| `Mémoire non chargée` / `Modification refusée` / `Mémoire non enregistrée` | `H/use-memory.ts:66, 128, 145` | **à passer en anglais** (UI en anglais) |
| `Saved — applied …` | `A/page.tsx:2246` (aperçu) | note du bas au succès du « Save » |

Vides : « None » (règle du plan) ; « No quick commands. » (`A/ecrans-hermes.tsx:729`) ; « Created on first use » (`C/:138`).

### 3.7 Quand le moteur est éteint

- Côté service : `SANS_MOTEUR` quand `cibleMoteur()` est nul (`K/H/hermes-reglages.ts:25, 40-44` ; `K/H/hermes-reglages-cles.ts` même texte). Toute écriture échoue ; `erreurLecture` est posé.
- Côté hooks : les valeurs restent celles de la dernière lecture ; aucun geste ne part.
- Côté écran : `moteurEteint` à vrai → la carte moteur dit « Reconnecting » (`A/panneau-moteur.tsx:59` ; `A/ecrans-hermes.tsx:846`) ; les lignes qui écrivent se grisent et la note « Hermes is off or did not answer… » s'affiche. L'aperçu ne connaît que la carte (`testsInactifs(etat)`, `A/page.tsx:2277`) : **à ajouter à l'aperçu dans son style** pour les autres lignes.
- Les réglages qui ne dépendent pas du moteur (modèle, effort, compression, instructions — registre client et service) restent actifs.

---

## 4. Les écrans (et lignes) sans porte réelle — pour la section 10 du plan

**État du fichier du moteur.** `F:/hermes_web/data/config.yaml` (lu en lecture seule, valeurs non recopiées) ne porte que les sections `model`, `_config_version`, `webapp`, `providers`, `skills`, `delegation`, `auxiliary`. Aucune des clés ci-dessous n'y est écrite : le moteur les prend à ses défauts (`M/config_defaults.py`). Retirer une clé de `data/config.yaml` ou la lire n'était pas le but.

| # | Écran / ligne (aperçu) | Raison | Le moteur a-t-il le réglage ? | Décision |
|---|---|---|---|---|
| 1 | `objectifs` — « Goals & reminders » (`A/page.tsx:3007`), `EcranObjectifs` (`A/ecrans-hermes.tsx:610-720`) sauf « Turn limit » (`:637`), et `EcranRappels` (`:551-609`) | aucune route ne liste ni ne crée un objectif ou un rappel ; ils vivent dans la conversation (`/goal`, `/loop`, cités `C/:178-179`) | Oui en partie : `goals.max_turns` (`M/config_defaults.py:1352`), `loops` (`:1360`) ; seul `goals.max_turns` est dans `CLE_HERMES` (`C/:180, 225`) | **retirer** l'écran et le sous-écran rappels ; **remonter** « Turn limit » (`goals.max_turns`) dans le pli Automation (le réel : `S/hermes-automatisation.tsx:215-222`) |
| 2 | `delegues` — « Auto-approval » (`A/page.tsx:2496-2499`, `useState` `:2133`) | la clé n'agit qu'en terminal : « n'agit qu'en terminal » (`S/hermes-modele.tsx:15-19`) | Oui : `delegation.subagent_auto_approve`, admis par le service (`K/H/hermes-reglages.ts:71`) | **retirer** la ligne de l'aperçu |
| 3 | `autres-hermes` — bouton « Use » sur un profil (`A/ecrans-hermes.tsx:761-763`) | le service ne l'appelle pas ; le lanceur part toujours du profil par défaut (`S/hermes-profils.tsx:7-10`) | Oui : `POST /api/profiles/active` (`M/W/profiles.py:833`) | **retirer** le bouton (ou À BÂTIR : handler + lanceur qui lit le profil actif — plus lourd) |
| 4 | `personnalite` — « Personality & style » (`A/ecrans-hermes.tsx:295-364`, porte `A/page.tsx:2758`) | aucun handler ni clé du service ; aucun composant réel (recherche `soul.md|personality` dans `S/` : rien) | Oui : `GET/PUT /api/profiles/{name}/soul` (`M/W/profiles.py:927, 942`) — le SOUL.md du profil. `display.personality` (`M/config_defaults.py:805`) est autre chose (nom d'affichage du prompt) | **À BÂTIR** : deux handlers du service (lecture et écriture du SOUL du profil actif) + les lignes de l'écran |
| 5 | `regles-dossier` — « Project instructions » (`A/ecrans-hermes.tsx:365-384`, porte `A/page.tsx:2764`) | aucune route ni clé ; seuls les plafonds des fichiers de contexte existent (`M/config_defaults.py:509`, `C/:90-91`) | Non | **retirer** l'écran ; à la place, renvoi vers le dossier de travail de la conversation (réel, inventaire 02 §3 ligne 33) |
| 6 | Pli « Quick commands » (`A/page.tsx:3029`), `CommandesRapides` (`A/ecrans-hermes.tsx:721-741`) | aucun pli réel (`S/hermes-section.tsx:173-227`) ; absent de `CLE_HERMES` (`C/:108-226`), donc `cleEcrivable` refuse (`C/:272`) | Oui : `quick_commands` = `{}` (`M/config_defaults.py:1649`), « type: exec only » ; écrivable par `PUT /api/config` (`M/W/config_env.py:140`) | **À BÂTIR** : ajouter la clé au registre (forme objet) et un handler ; retirer le type « gateway command » (`A/ecrans-hermes.tsx:688-694`) que le moteur ne connaît pas |
| 7 | `coffre` — « Saved logins » (`A/ecrans-hermes.tsx:449-475`, porte `A/page.tsx:2923`) | le service n'a pas de porte ; l'app gère ses clés dans Providers ; 1Password/Bitwarden : **NON VÉRIFIÉ** dans le code du moteur | En partie : `GET/POST/DELETE /api/credentials/pool` (`M/W/ops.py:365, 394, 456`), `credential_pool_strategies` (`M/config_defaults.py:30`) | **retirer** l'écran ; renvoi vers Providers |
| 8 | `terminal-fichiers` — « Where commands run », « Image », « Host », « Command timeout » (`A/ecrans-hermes.tsx:1015-1033`) | les interrupteurs « Terminal » sont réels ; ces quatre champs ne sont pas exposés par le service | Oui : `GET /api/tools/terminal/backends`, `PUT /api/tools/terminal/backend` (`M/W/tools.py:646, 673`) ; bloc `terminal` (`M/config_defaults.py:285-292`), `docker_image` (`:338`) ; clés SSH : **NON VÉRIFIÉ** | **À BÂTIR** côté service (lecture/écriture du backend et du délai) ; « Host » à retirer si le moteur n'a pas de clé SSH |
| 9 | `checkpoints` — `EcranPointsDeRetour` (`A/ecrans-hermes.tsx:1434-1482`, porte `A/page.tsx:2917`) | — **ce n'est PAS un écran sans porte** : les sept clés sont réelles | Oui : `C/:50-56, 120-126` ; rendu réel `S/hermes-permissions.tsx:110-122` | **garder** (l'écran est RÉEL DIRECT ; vérifier seulement les sept lignes une à une) |
| 10 | Pli Permissions — « Approval requests in the conversation » (`A/page.tsx:2903-2906`) | interrupteur sans état (`defaultChecked`), aucune clé | Non | **retirer** la ligne |
| 11 | Pli Capabilities — « Image generation » sans porte, valeur « Missing key » (`A/page.tsx:2852-2855`) | le groupe existe ; la ligne ne mène nulle part | Oui : groupe `image_gen` (`M/toolsets.py:84`) | **garder** la ligne mais lui donner la porte `acces-outils` ; « Missing key » vient de `configured` (`K/engine-hermes-reglages.ts:9-15`) |
| 12 | `experts` — « Advanced parameters » (`A/page.tsx:2330-2399`) | clés du registre client (`R/hermes.expert.*:86-115`) que le moteur ne reçoit pas (`S/hermes-modele.tsx:7-9`) | Non (aucune porte moteur) | **vérifier** si le compositeur de chat lit encore ces clés ; s'il ne les lit plus, **retirer** l'écran et la porte (`A/page.tsx:2709`) |

**Liste courte pour la section 10 (à retirer de l'aperçu ou à y bâtir)** :

- à retirer : `regles-dossier`, `objectifs` (sauf « Turn limit »), `EcranRappels`, `coffre`, « Approval requests in the conversation », « Auto-approval », « Use » (profil) ;
- à bâtir : `personnalite` (SOUL), `quick_commands`, terminal (« Where commands run », « Image », « Command timeout ») ;
- à confirmer : `experts` ;
- `checkpoints` : réel, rien à retirer.

---

## 5. Les tests

### 5.1 Bancs à jouer (inventaire 02 §4, cités tels quels)

- Lanceur : `bun scripts/run-tests.ts [--unit|--e2e|--qa-dom] [--iso <filtre>]` (`scripts/run-tests.ts:1-30`). `--iso` : pile jetable privée (ports 3100/3103).
- **Unitaires** : `test-settings-registry.ts` (registre client) ; `test-hermes-reglages.ts`, `test-hermes-reglages-cles.ts`, `test-hermes-automatisation.ts`, `test-outils-extensions.ts` (ce que le service tire des réponses moteur) ; `test-source-guards.ts` (garde « M-8 » `scripts/test-source-guards.ts:888-908` : `emit(…, ack)` sans `emitAck` fait échouer) ; `test-audit-passe3.ts` ; `test-agent-motor-flow.ts` (faux binaire `hermes`) ; `test-modes-flow.ts` ; `test-dossier-conversation.ts`.
- **E2E `--iso`** : `test-profiles-flow.ts` (partie lib + E2E), `test-providers-flow.ts`, `test-storage-flow.ts` (A/B/C), `test-gateway-flow.ts`, `test-webchat-flow.ts`, `test-memory-wire.ts`, `test-version-flow.ts`.
- **DOM (`--qa-dom`, sur la pile vivante, jamais isolée — `scripts/run-tests.ts:661`)** : `qa-system-dom.ts`, `qa-storage-dom.ts`, `qa-motor-card-v3-dom.ts`, `qa-a11y-dom.ts`.
- **vitest** du service : `K/vitest.config.ts` (168 tests, périmètre exact **NON VÉRIFIÉ**).

### 5.2 Ce qui manque (à écrire au lot 2)

1. `scripts/test-hermes-adaptateur.ts` — unitaire : `etatDepuisReel` rend un `EtatHermes` complet depuis des réponses factices ; chaque `id` de `ECRANS_HERMES` (`A/ecrans-hermes.tsx:1485-1518`) a une source réelle ou est dans la liste sans porte (§4) ; le vide dit « None ».
2. Un banc du brouillon : `changer` sur un écran à « Save » n'émet **aucun** `emitAck` avant `enregistrer` ; `enregistrer` émet une porte par clé modifiée, puis relit ; un échec garde le brouillon et dit « The service didn't respond (8 s). ».
3. `scripts/qa-hermes-dom.ts` — DOM sur la pile vivante : les 11 plis, les annonces, le « Save » qui n'écrit pas avant clic, le grisé quand le moteur est éteint (l'inventaire 02 §4 note « Aucun test » pour Permissions/Privacy/Limits UI).
4. Un test de non-recopie : les composants d'écran importés viennent de `A/ecrans-hermes.tsx`, pas d'une copie dans `S/` (à faire par garde de source dans `test-source-guards.ts`).

### 5.3 Ce que le vérificateur regarde d'abord

1. **Aucune valeur inventée** : chercher dans `S/reel/hermes/` les constantes de l'aperçu (« 5 tasks », « 2 rules files », « 3 steps », « Connected », « No credentials », « Missing key ») ; il ne doit en rester aucune qui ne soit calculée.
2. **Les onze plis** présents dans l'ordre de l'aperçu (`A/page.tsx:2678-3052`) et l'annonce de chacun = la fonction `annonce*` réelle (`S/hermes-section.tsx:173-227`).
3. **Le « Save » n'écrit pas avant le clic** ; l'écriture advient au clic, une porte par clé, et l'écran relit.
4. **Moteur éteint** : la carte dit « Reconnecting » (`A/panneau-moteur.tsx:59`), les lignes qui écrivent se grisent, la note « Hermes is off or did not answer — these settings are read from Hermes itself. » apparaît (`K/H/hermes-reglages.ts:25`).
5. **Sortie** : `tsc` ×3, `eslint`, `bun scripts/test-source-guards.ts`, cliquet, tests unitaires — et aucun `git` d'écriture externe de l'agent.
6. **`git diff --stat`** : aucun composant de l'aperçu recopié ; aucun fichier du lot 1a touché.

---

## 6. Plan d'implémentation (lot 2)

Étapes ordonnées et vérifiables. Chaque étape se referme sur un contrôle qui passe.

**Étape 0 — préparation (faite par ce document).** Lire `05-correspondance-hermes.md` ; ne rien éditer.

**Étape 1 — l'état et l'adaptateur (neuf, sans UI).**
- Créer `src/components/settings/reel/hermes/etat-depuis-reel.ts` (`etatDepuisReel`) : une correspondance par source (tableaux §1).
- Créer `src/components/settings/reel/hermes/outils-ecran.ts` (`useOutilsEcran`) : `etat`, `changer`, `enAttente`, `salir`, `enregistrer`, `marquer`, `confirmer`, `moteurEteint`, `renvoi`, `ouvrir` (§3.2) ; brouillons par `id` d'écran (§3.3).
- Contrôle : `tsc` ; revue de `etat-depuis-reel.ts` : aucune valeur littérale de l'aperçu.

**Étape 2 — l'entrée et ses onze plis.**
- Créer `src/components/settings/reel/hermes/entree-hermes.tsx` (montage des hooks §3.1 ; les 11 `<Pli>` ; annonces des `annonce*` réels).
- Créer `src/components/settings/reel/hermes/notes.ts` (textes §3.6).
- Contrôle : l'arbre rendu (test de rendu ou lecture) montre les 11 titres dans l'ordre de `A/page.tsx:2678-3052` ; les annonces passent.

**Étape 3 — les écrans.**
- Créer `src/components/settings/reel/hermes/ecrans.tsx` : `id → composant` des 24 écrans de `ECRANS_HERMES` (`A/ecrans-hermes.tsx:1485-1518`) + `experts`, `auxiliaires`, `delegues`, `repli` ; chaque composant importé de la bibliothèque de l'aperçu.
- Consommer `useOutilsEcran` ; brancher les gestes (§3.2).
- Contrôle : `test-hermes-adaptateur.ts` (ids, portes, vides « None »).

**Étape 4 — le « Save ».**
- Brancher les cinq écrans à brouillon (`regles`, `experts`, `auxiliaires`, `delegues`, `repli`) ; les autres en geste immédiat (§3.3).
- Contrôle : banc du brouillon (§5.2 n° 2).

**Étape 5 — les ajouts à l'aperçu (dans son style) et les retraits (§4).**
- Retirer de l'aperçu les lignes/écrans de la liste courte ; remonter `goals.max_turns` ; ajouter les sept ajouts du §2 (« Token prices », « Prompt library », « Erase », « Roll back », note d'échec, note moteur éteint, éventuellement « Long conversations »).
- **Attention** : `src/app/parametres-apercu/` est en cours de découpage par le lot 1a : ne pas y écrire pendant ce lot ; faire ces ajouts à la pose suivante, ou les faire valider par le lot 1a.
- Contrôle : la liste du §4 est vide pour les écrans dessinés ; les nouveaux écrans ont leur ligne dans `recherche-hermes.ts` (plis et ancres).

**Étape 6 — les portes du service à bâtir (apres le rendu, si l'on garde ces écrans).**
- `quick_commands` : clé au registre `CLE_HERMES` (forme objet) + handler lisant/écrivant par `GET/PUT /api/config` (`M/W/config_env.py:82, 140`).
- `personnalite` : handlers `SOUL` (`M/W/profiles.py:927, 942`).
- terminal : handlers `backends` / `backend` (`M/W/tools.py:646, 673`).
- Contrôle : `test-hermes-reglages-cles.ts`, vitest du service.

**Étape 7 — les contrôles de sortie.**
`tsc` ×3 ; `eslint` ; `bun scripts/test-source-guards.ts` ; cliquet ; tests unitaires (`test-settings-registry.ts`, `test-hermes-*.ts`, `test-source-guards.ts`) ; `bun scripts/run-tests.ts --unit`. Un banc E2E seulement par `--iso`.

**Étape 8 — le rapport.**
Écrire `docs/parametres-appariement/rapports/` (rapport du lot 2) : ce qui est fait, ce qui reste, la liste §4 reportée.

### Fichiers neufs (tous dans `src/components/settings/reel/hermes/`)

- `entree-hermes.tsx`
- `outils-ecran.ts`
- `etat-depuis-reel.ts`
- `ecrans.tsx` (et, si trop gros, `ecrans-limites.tsx`, `ecrans-vie-privee.tsx`, `ecrans-permissions.tsx`, `ecrans-automatisation.tsx`, `ecrans-profils.tsx`, `ecrans-moteur.tsx`)
- `notes.ts`

### Fichiers existants à ne pas toucher (ce lot)

- `src/app/parametres-apercu/page.tsx` et tout `src/app/parametres-apercu/` — lot 1a en cours sur `page.tsx`.
- `src/components/settings/hermes-section.tsx` et `hermes-*.tsx` — restent en place tant que leur remplacement ne marche pas (« rien de ce qui marche ne part avant que sa nouvelle place marche »).
- `src/hooks/use-*.ts`, `mini-services/hermes-chat/**`, `src/lib/settings.ts` — lus, non modifiés au lot 2 (sauf étape 6, décidée à part).
- `F:/hermes_web/data/config.yaml` — lecture seule ; jamais écrire.
- `data/config.yaml` et tout `.env` — jamais lus pour leurs valeurs ni recopiés.

### Points à trancher avant de coder

1. `hermes.compaction.*` : registre client (aujourd'hui) ou clé moteur (décision « compression = le moteur », 00-PLAN §4) ?
2. Les zones `instructions` et `memoire` : garder le « Save » de l'aperçu (brouillon) ou accepter la zone au fil du geste ?
3. `experts` : les clés `hermes.expert.*` servent-elles encore au compositeur ?
4. « Use » sur un profil : retirer (recommandé) ou bâtir la porte + le lanceur ?
5. La forme « système » du fuseau : valeur vide ou clé absente (NON VÉRIFIÉ, `C/:250-262`) ?
