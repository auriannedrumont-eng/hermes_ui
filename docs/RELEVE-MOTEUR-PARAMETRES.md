# Ce que le moteur accepte vraiment — relevé en lecture seule

> Chantier 2 du report de la maquette des Paramètres (DESIGN-EPURE §78 et §80). Relevé fait le
> 26/12/2026 sur la pile du lanceur : moteur 0.23.3 (0.23.3+984), révision `eee1db2`.
> **Rien n'a été écrit chez le moteur.** Ce relevé attend l'avis de l'utilisatrice (point d'arrêt)
> avant la première écriture.
> Brute masquée (jetons et clés remplacés par `<masque>`) : hors dépôt, éphémère,
> `F:\hermes\data\cache\scratch\c2_releve.json`.

## 1. En bref

1. Le moteur a **une porte pour presque tout** ce que la maquette dessine dans Hermes. Les 25 toolsets
   qu'elle nomme existent un à un. Chaque réglage des plis Limits, Privacy, Checkpoints a sa clé au
   schéma officiel du moteur (928 champs).
2. Cette porte est **la route de configuration du moteur**, la même que son tableau de bord : lecture
   `GET /api/config`, écriture `PUT /api/config` (fusion partielle), plus les routes et méthodes
   dédiées aux objets (toolsets, profils, tâches planifiées, coffre, connecteurs, MCP). L'app la
   pratique déjà pour Skills (`mini-services/hermes-chat/engine-skills.ts`, l. 439).
3. La lecture **côté socket de tour** (`config.get`) ne rend que huit réglages de présentation
   (approbation, effort, mode rapide, thème, peau…). Cinq clés sont refusées sans session. Elle ne
   suffit pas à remplir l'écran.
4. **Trois lignes de la maquette n'ont aucune porte** : Temperature, Max response tokens, Seed
   (« Advanced parameters »). Ni au schéma, ni parmi les 28 paramètres d'ouverture de session, ni
   dans les défauts du moteur. L'app les garde comme « réglages d'expert » : ils ne changent rien aux
   conversations menées par le moteur.
5. **Quatre réglages vivent en double** — une maison dans l'app, une chez le moteur : les
   instructions, la mémoire, la compression, les permissions (l'app : Ask | Auto, stocké sans effet ;
   le moteur : Manual | Smart | Off, aujourd'hui Smart).
6. L'app ne répond **à aucune demande du moteur** (approbation, question, mot de passe). Tant que ce
   n'est pas branché, le mode Manual bloquerait les tours.

## 2. Méthode et limites

- **Attach** comme l'app : `gateway attach --json`, dossier `hermes-agent`, maison
  `F:\hermes_web\data`. Identité vérifiée avant tout appel : `endpoint.profile_id` doit être notre
  maison, sinon sortie sans appel.
- **74 lectures, aucune écriture** : 54 méthodes par la socket de tour (ticket interactif) et 20
  routes `GET` (ticket natif, un par requête). Aucun `session.create`, aucun tour, aucun
  `config.set`, aucun `PUT`.
- **Sources lues** : le contrat du moteur (`hermes-agent/apps/shared/src/gateway-contract.openrpc.json`,
  264 méthodes, 54 canoniques), `tui_gateway/methods_config.py`, `methods_config_set.py`,
  `gateway/session_config.py`, `hermes_cli/web_routers/config_env.py`, `config_defaults.py`
  (827 feuilles de défauts).
- **Non exercé — prouvé par le code seulement** : `config.set`, `PUT /api/config`,
  `tools.configure`, `profiles.configure`, `cron.submit`, `vault.*`, `connectors.connect`,
  `mcp.servers.*`, `shared_metrics.set`.
- **Refus rencontrés** (bornes du contrat, pas des pannes) : `config.get` avec `service_tier`,
  `busy`, `yolo`, `show_reasoning`, `verbose` (4001, sans session) ; `connectors.policy.get`
  (4032, « Sign in to use connectors ») ; `agents.list` (méthode inconnue) ;
  `/api/cron/jobs` (403 `profile_scope_mismatch` sans le profil) ; `/api/memory/providers` (404).
- **Vocabulaire des verdicts** (§ 5) : **prouvé** = lu en vrai ce jour ; **nommé** = clé au schéma
  officiel du moteur, valeur non lue en vrai (défaut tiré du code) ; **écart** = l'app dessine autre
  chose que le moteur ; **aucune porte** ; **hors moteur** = réglage de l'app, rien à écrire.

## 3. Les portes du moteur

| Porte | Lecture | Écriture | Étendue | Exercée ce jour |
| --- | --- | --- | --- | --- |
| A. Socket de tour (`/api/ws`, `hermes-gateway-v1`), méthodes `config.*` | `config.get` : 8 clés — `approvals.mode`, `reasoning`, `fast`, `daybreak`, `skin`, `theme`, `profile`, `mtime` ; `full` rend presque vide ; `config.show` (3 sections) | `config.set` : clés de présentation du terminal (`model`, `fast`, `busy`, `verbose`, `approvals.mode`, `yolo`, `reasoning`, `theme`, `indicator`, `skin`, `personality`, `prompt`…) | terminal | lecture oui, écriture non |
| B. Route de configuration `/api/config` | `GET` valeurs enregistrées (ou avec les défauts) ; `/defaults` ; `/schema` (928 champs, 15 catégories) | `PUT` : fusion en profondeur du corps envoyé ; `/raw` remplace tout le fichier — à ne jamais utiliser | tout le schéma : modèle, agent, terminal, sécurité, compression, mémoire, délégation, garde-fous, checkpoints, worktrees, télémétrie, suivi, fuseau | lecture oui, écriture non (l'app l'écrit déjà pour Skills) |
| C. Routes dédiées | `/api/model/options`, `/model/info`, `/model/auxiliary`, `/tools/toolsets`, `/profiles`, `/profiles/active`, `/memory`, `/curator`, `/mcp/servers`, `/shared-metrics/consent`, `/delegation/routing`, `/ops/hooks`, `/ui-preferences`, `/env`, `/status`, `/health`, `/skills`, `/cron/jobs`, `/hermes/update/receipt` | leurs sœurs `PUT` / `POST` | objets nommés | lecture oui |
| D. Méthodes d'objets (socket, ticket interactif) | `tools.list` (60), `toolsets.list`, `profiles.list`, `skills.manage list`, `cron.manage list`, `vault.sources`, `connectors.catalog` / `accounts`, `mcp.catalog` / `servers.list`, `plugins.list`, `commands.catalog`, `shared_metrics.status`, `delegation.status`, `session.list`, `session.foreign.list`, `runtime.describe` | `tools.configure`, `profiles.configure` / `create` / `set_asset`, `cron.submit` / `cancel`, `vault.*`, `connectors.connect`, `mcp.servers.*`, `plugins.manage`, `shared_metrics.set` | objets nommés | lecture oui, écriture non |
| E. Ouverture et pilotage de session | — | `session.create` (28 paramètres : `model`, `provider`, `reasoning`, `cwd`, `toolsets`, `max_turns`, `run_budget`, `checkpoints`, `yolo`, `service_tier`, `skills`, `ignore_rules`, `accept_hooks`…) ; `session.mutate` | par conversation | non (l'app ouvre `session.create {}`) |
| F. Fichiers de la maison `data\` | `SOUL.md` (667 octets), `memories\USER.md` (14 octets), `skills\` (21 entrées), `cron\`, `logs\` ; `MEMORY.md`, `profiles\`, `AGENTS.md` absents | éditeur de fichiers (aucune route) | personnalité, mémoire de l'agent | oui (liste) |
| G. Commandes en ligne | `hermes config show` / `get` / `path` / `check`, `hermes --version` | `hermes config set` / `unset` / `edit` / `migrate`, `hermes update --backup` | tout | oui (`--help`, version) |

## 4. État du moteur, lu ce jour

- **Modèle** : `glm-5.3-flash`, fournisseur `zai` ; fenêtre 1 000 000 jetons, sortie 131 072 ;
  raisonnement « medium » ; mode rapide « normal ».
- **Fournisseurs** : quatre authentifiés — OpenRouter (46 modèles), Z.AI / GLM (15), OpenCode Go (63),
  z.ai Coding Plan (13, fournisseur ajouté depuis l'app). 137 modèles.
- **Config enregistrée** : cinq sections seulement — `model`, `webapp` (port 9140, posé par le
  lanceur), `providers`, `skills.disabled` (vide), `model_context_length` (0). Tout le reste est aux
  défauts du moteur.
- **Toolsets** : 60 — 18 actifs (browser, clarify, code_execution, computer_use, connections,
  cronjob, delegation, file, image_gen, memory, project, session_search, skills, terminal, todo, tts,
  vision, web), 42 éteints.
- **Compétences** : 53 ; maintenance allumée (toutes les 168 h, dernier passage le 24/12).
  Connecteurs : 60 au catalogue, 0 compte. MCP : 66 au catalogue, 0 serveur. Plugins : 62.
- **Profils** : un seul, « default ». Tâches planifiées : 0. Hooks : 0. Sessions étrangères
  (Codex, Claude Code) : 0.
- **Coffre** : local allumé et déverrouillé ; 1Password et Bitwarden allumés par défaut, non installés.
- **Vie privée** : mesures d'usage éteintes, envoi éteint, choix non fait ; export de santé éteint ;
  vérification d'installation désactivée.
- **Variables d'environnement** : 392 décrites (252 messageries, 95 fournisseurs, 37 outils), 4 posées
  (les clés des quatre fournisseurs).
- **Commandes** : 131, en 6 catégories. Machine : Windows 11, AMD Ryzen 5 PRO, 15 Go, pas de carte
  NVIDIA ; langue du système fr-FR.

## 5. Ligne à ligne : Hermes dans la maquette face au moteur

La maquette compte 186 cibles pour Hermes (entrée, Model, Instructions, Capabilities, Permissions,
Privacy, Limits, Automation, Profiles, Engine). L'appariement ligne ↔ clé se fait par le nom : la
maquette a été dessinée sur le tableau de bord du moteur. À confirmer au dessin.

### Model (14)

| Ligne de la maquette | Porte du moteur | Valeur du moteur ce jour | Dans l'app aujourd'hui | Verdict |
| --- | --- | --- | --- | --- |
| Main model | lecture : `model.options`, `/api/model/info` ; écriture : `PUT /api/config {"model"}` ; par conversation : `session.create {model, provider}` | `glm-5.3-flash` / `zai` | `hermes.model` (réglage du navigateur) : choisi par conversation, envoyé à chaque tour avec le fournisseur de la ligne | prouvé |
| Reasoning effort | `session.create {reasoning}`, `config.get reasoning`, `config.set reasoning` | medium | `hermes.reasoning.effort` : envoyé à chaque tour | prouvé |
| Advanced parameters : Temperature, Max response tokens, Seed | aucune | — | `hermes.expert.temperature`, `.maxTokens`, `.seed` : lus par le chat, « hors contrat » (`hermes-connector.ts`, l. 797 et 853) ; ils n'agissent qu'en mode pool de clés | aucune porte |
| Auxiliary models : Conversation title, Automatic compression, Image description, Review, Skill curator | `/api/model/auxiliary` (11 tâches) ; `auxiliary.<tâche>.provider`, `.model` | 11 tâches en « auto » | rien | prouvé — 5 lignes de la maquette pour 11 tâches du moteur |
| Subagents : Agent model, Parallel agents, Levels below Hermes, Timeout per agent, Auto-approval | `delegation.status`, `/api/delegation/routing` ; `delegation.model`, `.provider`, `.max_concurrent_children`, `.max_spawn_depth`, `.child_timeout_seconds`, `.subagent_auto_approve` | 10 en parallèle, 1 niveau, délai 0 (sans limite), approbation automatique non ; modèle : celui du parent | rien (les modes de l'app sont orchestrés par l'app) | prouvé |
| Add a fallback model | `fallback_providers` (liste) ; `model.options` pour choisir | aucun | rien | nommé |

### Instructions (4)

| Ligne de la maquette | Porte du moteur | Valeur du moteur ce jour | Dans l'app aujourd'hui | Verdict |
| --- | --- | --- | --- | --- |
| Personality | fichier `SOUL.md` de la maison (lu par `agent/system_prompt.py`, `prompt_builder.py`, `prompt_refresh.py`) ; `display.personality` (texte d'affichage) | `SOUL.md` présent, 667 octets | rien | prouvé (fichier) — l'écriture est une édition de fichier, aucune route |
| Project instructions : Folders | `session.create {cwd, ignore_rules, accept_hooks}` ; `AGENTS.md` du dossier de travail (`agent/coding_context.py`) ; `projects.list` | dossier de travail : `F:\hermes_web\hermes-agent` ; 0 projet | l'app ouvre ses sessions sans dossier de travail (`session.create {}`) ; le dossier d'une conversation est dit dans le texte du tour | écart |
| Hermes projects | `projects.list` | 0 | rien | prouvé |
| Showcase site | exemple de la maquette (un projet et son fichier de règles) | — | — | — |

### Capabilities / Tool access (33)

| Ligne de la maquette | Porte du moteur | Valeur du moteur ce jour | Dans l'app aujourd'hui | Verdict |
| --- | --- | --- | --- | --- |
| Web search, Read pages | toolset `web` ; `web.search_backend`, `web.backend`, `web.extract_backend` | actif | `hermes.tools.web` : rédige une consigne du mode pool ; n'allume ni n'éteint l'outil du moteur | prouvé — écart |
| Service key | variables du moteur : `/api/env`, `PUT /api/env` | 4 posées | l'app écrit déjà `/api/env` (clés des fournisseurs) | prouvé |
| Where commands run | `terminal.cwd`, `session.create {cwd}` | `.` (dossier d'ouverture) | rien | nommé |
| Command timeout | `terminal.timeout` | 180 s | rien | nommé |
| Toolset in use | `session.create {toolsets}` ; `toolsets`, `agent.disabled_toolsets` | 18 actifs sur 60 | rien | prouvé |
| Les 25 toolsets nommés (Web search & read pages, X search, Past conversations, Image analysis, Image generation, Video analysis, Video generation, Voice — read-aloud, Browser, Computer use, Terminal, Files, Code execution, Skills, Connections, Scheduled jobs, To-do list, Memory, Kanban, Subagents, Clarifying questions, Discord, Discord admin, Feishu docs, Feishu drive) | `tools.list` (état), `tools.configure` (écriture), `/api/tools/toolsets` | 25 retrouvés un à un ; 17 actifs (web, vision, image_gen, tts, browser, computer_use, terminal, file, code_execution, skills, connections, cronjob, todo, memory, delegation, clarify, session_search) ; 8 éteints (x_search, video, video_gen, kanban, discord, discord_admin, feishu_doc, feishu_drive) | rien | prouvé |
| Not for this app | 35 autres toolsets du moteur : messageries et bots (`hermes-slack`, `hermes-telegram`…) et outils internes (`a2a`, `coding`, `search`, `safe`…) | tous éteints sauf `project` | rien | prouvé — le contenu du pli reste à définir |
| All toolsets | même liste, page entière | 60 | rien | prouvé |

### Permissions (16)

| Ligne de la maquette | Porte du moteur | Valeur du moteur ce jour | Dans l'app aujourd'hui | Verdict |
| --- | --- | --- | --- | --- |
| Command approval | `approvals.mode` (manual \| smart \| off) : `config.get`, `config.set`, `PUT /api/config` ; par session `session.create {yolo}` ; voisines `approvals.unattended_mode` (deny), `approvals.smart_policy`, `approvals.timeout` | smart | `hermes.permissions.mode` (ask \| auto, par conversation, réglage du navigateur) : enregistré, lu par aucun moteur | écart |
| Approval requests in the conversation | requête du moteur vers le client (`approval`), réponse canonique `approval.respond` | non exercé | l'app n'écoute aucune demande du moteur | écart — à brancher avant de promettre « Manual » |
| Always allow | `command_allowlist` (liste) | vide | rien | nommé |
| Always refuse | `approvals.deny` (liste) | vide | rien | nommé |
| Blocked sites | `security.website_blocklist.enabled`, `.domains` | éteint | rien | nommé |
| Secret redaction / Redact secrets | `security.redact_secrets` | allumé | rien | nommé |
| Checkpoints : Snapshots | `checkpoints.enabled` | éteint | rien | nommé |
| Snapshots per folder | `checkpoints.max_snapshots` | 20 | rien | nommé |
| Store size cap (MB) | `checkpoints.max_total_size_mb` | 500 | rien | nommé |
| Skip files larger than (MB) | `checkpoints.max_file_size_mb` | 10 | rien | nommé |
| Delete old snapshots automatically | `checkpoints.auto_prune` | allumé | rien | nommé |
| Keep snapshots for (days) | `checkpoints.retention_days` | 7 | rien | nommé |
| Cleanup at most every (hours) | `checkpoints.min_interval_hours` | 24 | rien | nommé |
| Saved logins : Hermes vault, 1Password, Bitwarden | `vault.sources` ; `vault.key_storage`, `vault.onepassword.enabled`, `.account`, `.binary_path`, `vault.bitwarden.enabled`, `.binary_path` | coffre local allumé et déverrouillé ; les deux autres non installés | rien | prouvé |

### Privacy (9)

| Ligne de la maquette | Porte du moteur | Valeur du moteur ce jour | Dans l'app aujourd'hui | Verdict |
| --- | --- | --- | --- | --- |
| Hide IDs from the model | `privacy.redact_pii` | éteint | rien | nommé |
| Mask phone numbers in replies | `security.redact_phone_numbers` | allumé | rien | nommé |
| Collect usage metrics | `telemetry.shared_metrics.enabled` ; `shared_metrics.status` / `set` ; `/api/shared-metrics/consent` | éteint, choix non fait | rien | prouvé |
| Send to Nous | `telemetry.shared_metrics.send` | éteint | rien | prouvé |
| Gateway health export | `monitoring.gateway_health_export.enabled` | éteint | rien | nommé |
| OTLP endpoint, OTLP export | `monitoring.export.otlp.endpoint`, `.enabled` | éteint | rien | nommé |
| Install ID | `monitoring.install_id` ; `/api/status` | présent | rien | prouvé |
| Reach local network addresses | `security.allow_private_urls` | éteint | rien | nommé |

### Limits (20)

| Ligne de la maquette | Porte du moteur | Valeur du moteur ce jour | Dans l'app aujourd'hui | Verdict |
| --- | --- | --- | --- | --- |
| Turn limit | `agent.max_turns` | sans limite | rien | nommé |
| Time budget (seconds) | `agent.run_budget_seconds` ; `session.create {run_budget}` | sans limite | rien | nommé |
| Warn before the cap | `tool_loop_guardrails.warnings_enabled` | allumé | rien | nommé |
| Warnings, Warn after | `tool_loop_guardrails.warn_after.exact_failure`, `.same_tool_failure`, `.idempotent_no_progress` | 2 (échec identique) | rien | nommé |
| Hard stop | `tool_loop_guardrails.hard_stop_enabled` | éteint | rien | nommé |
| Hard stop in unattended runs | `tool_loop_guardrails.non_interactive_hard_stop_enabled` | allumé | rien | nommé |
| Stop after | `tool_loop_guardrails.hard_stop_after.*` | 5 (échec identique) | rien | nommé |
| Per turn | `tool_loop_guardrails.loop_caps.max_web_searches`, `.max_subagents` | 50 et 50 | rien | nommé |
| Output size (chars) | `tool_output.max_bytes` | 50 000 | rien | nommé |
| Read limit (lines) | `tool_output.max_lines` | 2 000 | rien | nommé |
| Line length (chars) | `tool_output.max_line_length` | 2 000 | rien | nommé |
| File read cap (chars) | `file_read_max_chars` | 100 000 | rien | nommé |
| Context file cap (chars) | `context_file_max_chars` | sans limite | rien | nommé |
| Read timeout (seconds) | `context_file_read_timeout` | 5 | rien | nommé |
| Archive dirty worktrees | `worktrees.archive_dirty` | allumé | rien | nommé |
| Archive limit (MB) | `worktrees.archive_max_file_mb` | 50 | rien | nommé |
| Archive retention (days) | `worktrees.archive_retention_days` | 30 | rien | nommé |
| Size budget (GB) | `worktrees.max_total_gb` | 0 | rien | nommé |
| Missing checkout records (days) | `worktrees.install_state_retention_days` | 14 | rien | nommé |

### Automation (15)

| Ligne de la maquette | Porte du moteur | Valeur du moteur ce jour | Dans l'app aujourd'hui | Verdict |
| --- | --- | --- | --- | --- |
| Jobs, New job | `cron.manage` (list, submit, cancel) ; `cron.*` (20 clés) ; `/api/cron/jobs` (403 sans le profil) | 0 tâche | rien | prouvé |
| Catch up missed runs | `cron.catch_up_missed` | allumé | rien | nommé |
| Preflight check | `cron.preflight` | allumé | rien | nommé |
| Scheduled runs may create jobs | `cron.allow_agent_scheduling` | éteint | rien | nommé |
| Runs at once | `cron.max_parallel_jobs` | sans limite | rien | nommé |
| Goal, New goal, Turn limit, Stop after, Stop when | `goals.max_turns` ; `loops.*` (4 clés) ; `session.automation`, `session.control` | 20 tours | rien | nommé (lecture non faite) |
| Reminders, New reminder, Every, Stop after, Stop when | pas de clé « rappel » au schéma : un rappel est une tâche planifiée (`cron.submit`) | — | rien | à trancher |
| Time zone | `timezone` (598 fuseaux) | vide = celui du système (fr-FR) | rien | nommé |

### Profiles (6) et Engine (11)

| Ligne de la maquette | Porte du moteur | Valeur du moteur ce jour | Dans l'app aujourd'hui | Verdict |
| --- | --- | --- | --- | --- |
| Profiles, New profile | `profiles.list`, `describe`, `create`, `configure`, `set_asset` ; `/api/profiles` | 1 profil, « default » | `hermes.profiles.applied` : profils propres à l'app (`src/lib/profiles.ts`) | prouvé — écart : deux maisons |
| Profile archive, Restore an archive | commandes du moteur (export, import), non lues | — | rien | non prouvé |
| Codex CLI, Claude Code | `session.foreign.list` / `preview` / `import` | 0 session étrangère | rien | prouvé |
| Update Hermes, Check again, What's new, Full list, View on GitHub | `/api/status` (`can_update_hermes`), `/api/hermes/update/receipt` ; commande `hermes update --backup` | 0.23.3, mise à jour autorisée | déjà live : la carte « Moteur Hermes » (version, mise à jour, carnet) | déjà dans l'app |
| Engine address, Access code, Connect this gateway, History, Diagnostic | réglages de l'app (`hermes.gateway.url`, `hermes.gateway.token`), pas du moteur | — | déjà live : carte « Moteur Hermes » | hors moteur |

## 6. Ce que l'application écrit déjà — et où cela va

| Clé | Maison | Où cela va |
| --- | --- | --- |
| `hermes.model` | navigateur | envoyé à chaque tour, avec le fournisseur de la ligne |
| `hermes.model.provider` | navigateur | écriture refusée : clé hors registre |
| `hermes.models.favorites` | navigateur | sélecteur de modèles |
| `hermes.reasoning.effort` | navigateur | envoyé à chaque tour |
| `hermes.expert.temperature`, `.maxTokens`, `.seed` | navigateur | nulle part avec le moteur (« hors contrat ») |
| `hermes.permissions.mode` | navigateur, par conversation | enregistré, lu par aucun moteur |
| `hermes.compaction.auto`, `.threshold` | navigateur | résumé de l'app au moment d'envoyer un tour |
| `hermes.tools.web` | navigateur | consigne du mode pool |
| `hermes.profiles.applied` | navigateur | profils de l'app (paquets de réglages de l'app) |
| `hermes.modes.*` (7 clés) | navigateur | modes de conversation de l'app |
| `hermes.memory.enabled`, `.notes`, `.autoLearn` | serveur de l'app | notes de mémoire dans la consigne du tour |
| `hermes.instructions.custom` | serveur de l'app | consigne du tour |
| `hermes.gateway.url`, `.token` | serveur de l'app | liaison au moteur |
| `hermes.conversations.defaultProject`, `hermes.modes.prompts`, `hermes.modes.voiceChars`, `hermes.pricing`, `hermes.profiles` | serveur de l'app | usage propre à l'app |

## 7. Décisions à prendre avant la première écriture

Chaque décision : deux voies, une recommandation.

> **Avis de l'utilisatrice (26/12, 428)** : « ça me paraît OK » — les six recommandations s'appliquent.

1. **Par où l'app écrira chez le moteur.**
   - A (recommandé) : la route de configuration du moteur, `PUT /api/config` sur les seules clés
     touchées, et les méthodes d'objets pour ce qui en a une (toolsets, tâches planifiées, coffre).
     C'est la porte que l'app pratique déjà pour Skills.
   - B : la socket de tour (`config.set`). Vingt-cinq clés de présentation seulement : Limits,
     Privacy et Checkpoints n'y sont pas.
   - C : écrire `config.yaml` soi-même. Refusé : contourne la porte du moteur et risque d'écraser
     `webapp.port`, posé par le lanceur.
2. **Temperature, Max response tokens, Seed.**
   - A (recommandé) : retirer les trois lignes du panneau réel au lot 1 d'Hermes. Elles promettent un
     effet que le moteur n'a pas.
   - B : les garder, montrées seulement quand la conversation parle au pool de clés (sans moteur).
     Pour : le mode pool les utilise. Contre : un réglage visible selon le mode trouble l'écran.
3. **Les maisons doubles.**
   - Instructions — A (recommandé) : l'app reste la maison ; ses instructions, globales et par
     conversation, partent déjà au moteur dans la consigne du tour. Pas de seconde consigne chez le
     moteur. B : ouvrir aussi la consigne globale du moteur (`config.set prompt`).
   - Mémoire — A (recommandé) : la ligne « Memory » montre la mémoire de l'app (notes,
     apprentissage), celle que ses conversations lisent. B : la mémoire de l'agent
     (`MEMORY.md`, `memories\`), quasi vide aujourd'hui (14 octets).
   - Compression — A (recommandé) : les lignes « Automatic compression » et « Compression
     threshold » montrent les seuils du moteur, lui qui tient l'historique des conversations ; le
     résumé de l'app quitte Hermes. B : garder le résumé de l'app. Contre B : deux mécanismes sur le
     même historique.
4. **Les permissions.**
   - A (recommandé, en deux temps) : lire d'abord — la ligne « Command approval » affiche le mode du
     moteur (Manual | Smart | Off) sans pouvoir le changer ; puis, quand l'app saura répondre aux
     demandes d'approbation, la ligne écrit chez le moteur. Le Ask | Auto de l'app s'en va alors.
   - B : écrire les trois modes tout de suite. Refusé : l'app ne répond à aucune demande — Manual
     bloquerait les tours sans que personne puisse dire oui.
   - C : garder Ask | Auto. Refusé : stocké, sans effet.
5. **Tool access.**
   - A (recommandé) : la liste vient du moteur, lue en vrai (60 toolsets) — le moteur seule
     autorité, comme Skills et Providers. « Not for this app » reçoit les 35 autres.
   - B : la liste fixe de la maquette. Contre : elle ment dès qu'un outil change.
6. **Ce que l'entrée Hermes n'écrira jamais** (à confirmer) : `webapp.port` (posé par le lanceur),
   `providers` (page Providers), `skills` (page Skills), `model` (la ligne Main model seule).

**Gardes de la première écriture** (quel que soit l'avis) : une copie datée de `config.yaml` avant ;
une écriture = une clé, relue juste après ; le mot « pris en compte au redémarrage » seulement si le
lecteur de la clé a été relu dans le code ; jamais `/api/config/raw`.

## 8. Reproduire le relevé

Script hors dépôt : `F:\hermes\data\cache\scratch\c2_releve.py` (python portable du lanceur,
`HERMES_HOME=F:\hermes_web\data`, `TMPDIR` sur le dossier éphémère). Il attache, vérifie l'identité,
lit, masque, écrit `c2_releve.json`. La sonde du skill (`scripts/sonde-gateway-lecture-seule.py`,
skill `hermes-web`) fait la même identité et moins de lectures. Ne jamais démarrer la pile pour une
lecture : le lanceur la gère.
