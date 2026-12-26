# Paramètres Hermes Web — arborescence v4 (07/12/2026)

Trois familles, lisibles dans le rail : Hermes (le cœur, tel que livré), Ajouts (ce que l'utilisateur apporte), Application (l'interface).
Mêmes trois niveaux à l'écran que la v3 : entrée du rail → carte → réglage. Titres en anglais, jargon des interfaces IA ; indices en français.
Cette v4 remplace la v3 du même dossier (ARBORESCENCE-PARAMETRES.md), qui reste comme référence des déplacements.
Maquette : `design/parametres-v6/05-trois-familles.html` (rail à trois familles, entrée Hermes en 8 plis ; voir `05-trois-familles/README.md`).

Statuts (inchangés, relevé du 06/12/2026, sans clic sur l'écran servi) : [E] existe dans les Paramètres · [P] partiel (vit ailleurs : compositeur, sélecteur, en-tête) · [+] à créer.

## Hermes

Frontière : le cœur : ce qui existe dans Hermes avant tout ajout. Un réglage y entre s'il fait partie du moteur livré ; il en sort s'il n'existe que parce que tu l'as apporté, ou s'il change l'écran, les données ou le programme.

### Hermes — ce qui est propre au moteur, sans rien y ajouter

#### Model — quel modèle répond

- [E] Main model — modèle des nouvelles conversations
- [E] Reasoning effort — effort de raisonnement
- [E] Usage & pricing — tarifs par modèle, coût sous chaque réponse
- [P] Advanced parameters — température, plafond de jetons, graine (pliage Expert du sélecteur)
- [+] Auxiliary models — petits modèles du titre, du résumé, de la vision
- [+] Subagents — modèle et limites des agents délégués
#### Instructions — ce qu'on lui dit

- [E] Custom instructions — instructions appliquées à toutes les conversations
- [+] Personality & style — personnalité et ton (SOUL.md)
- [+] Project instructions — règles propres à un dossier (AGENTS.md)
#### Memory & context — ce qu'il retient

- [E] Memory — apprentissage automatique, contenu, effacement
- [E] Auto-summary — résumé automatique quand la conversation approche de la limite, seuil
- [P] Context usage — fenêtre du modèle, place prise par chaque élément de la conversation
#### Capabilities — ce qu'il sait faire sans ajout

- [P] Web search — activation, bouton Web (la clé vit dans Providers)
- [P] Vision & image generation — analyse des images, génération d'images
- [+] Browser — pilotage du navigateur et de l'ordinateur
- [+] Terminal & files — terminal (local, Docker, SSH), lecture et écriture des fichiers
#### Permissions — ce qu'il a le droit de faire

- [P] Approval mode — demander ou approuver automatiquement (bouton du compositeur)
- [+] Rules & blocklist — commandes autorisées ou refusées, sites bloqués, secrets masqués (21/12 : « écritures faites par l'agent (skills, mémoire) » RAYÉ — le moteur n'a pas de réglage dédié, la section `approvals` de `config_defaults` porte le mode, les modes sans réponse et la liste de refus ; les écritures passent par le mode d'approbation)
- [+] Checkpoints — snapshots avant une opération risquée, retour arrière
- [+] Saved logins — coffre des mots de passe et connexions remplis par l'agent
#### Automation — ce qu'il fait tout seul

- [+] Scheduled jobs — tâches planifiées, historique, pause
- [+] Loops & heartbeats — rappels récurrents, objectif persistant dans une session
- [+] Webhooks — déclenchement par un événement extérieur
#### Profiles — d'autres Hermes, isolés

- [+] Agent profiles — instances Hermes isolées (config, skills, mémoire, sessions)
- [+] Import & export — emporter ou restaurer un profil, importer depuis Claude Code ou Codex
#### Engine — le programme qui le fait tourner

- [E] Version & updates — version du moteur, mise à jour, retour à la version d'avant
- [P] Connection — adresse du moteur, contrôle
- [P] Logs — historique des étapes du moteur (carte du moteur) ; journaux complets à créer

## Ajouts

Frontière : ce que tu apportes à Hermes. Rien de cette famille n'existe tant que tu ne l'as pas ajouté : skills, raccordements, fournisseurs et clés.

### Skills — les procédures que tu lui ajoutes

- [+] Installed — liste, activer, désactiver, chercher — aujourd'hui un simple compte
- [+] Discover — catalogues et hubs, installer, contrôle de sécurité
- [+] Create — nouveau skill, apprendre depuis un dossier, une page ou la conversation
- [+] Updates — vérifier, mettre à jour, versions modifiées, restaurer
- [+] Maintenance — curateur : archivage, épinglage, périmés
- [+] Sources & bundles — dossiers externes, paquets de skills, skills intégrés

### Connectors — ce que tu lui raccordes

- [E] Add connector — ajout par nom ou adresse, en tête d'entrée
- [E] MCP servers — serveurs ajoutés, activer, version épinglée, retirer
- [E] Plugins & extensions — dépôts GitHub, hooks, vérifier, mettre à jour

### Providers — par qui il est servi, avec la clé que tu apportes

- [E] Model providers — fournisseurs, pool de clés, relais, adresse
- [E] Service keys — clés des services (recherche web…)
- [E] Web chats — navigateur de pilotage, réglages avancés
- [+] Accounts — connexions par compte (OAuth)
- [+] Local models — modèles qui tournent sur la machine (llama.cpp)

## Application

Frontière : l'interface Hermes Web : ce qui change l'écran, les données ou le programme.

### Conversations — comment se comporte une conversation à l'écran

- [P] Composer — boutons de la barre d'envoi (web, micro), touche Entrée
- [P] Voice — dictée, lecture à voix haute
- [E] Prompt library — prompts prêts à appliquer à une conversation
- [E] Defaults — mode de démarrage, déroulé affiché, modèles affichés
- [P] Favorite models — modèles épinglés (étoile du sélecteur)
- [E] Presets — lots de réglages (modèle, effort, web, mode) : créer, appliquer, dupliquer
- [E] Projects & folders — dossier par défaut des premières conversations, dossier de travail
- [P] History — ordre des conversations ; reprise et archivage à créer
- [+] Artifacts — ouverture automatique du panneau, prévisualisation

### Modes — comment chaque type de conversation se déroule

- [E] Chat — modèle et consigne
- [E] Plan — modèle et consigne
- [E] Code — modèle et consigne
- [E] Compare — voix A et B, consigne commune
- [E] Debate — tours, longueur, angles, modèles des voix, consigne
- [E] Council — membres, lecture seule, modèles des voix, consigne
- [E] Auto — débat préalable, reprises, modèles et consignes des étapes

### Appearance — le confort de l'écran, effet immédiat

- [E] Theme — système, clair, sombre
- [E] Layout — largeur de la colonne ; masquage (bouton de l'en-tête)
- [+] Fonts & size — police et taille du texte
- [E] Reasoning blocks — blocs de raisonnement affichés
- [E] Context gauge — jauge de contexte autour du bouton d'envoi
- [+] Timestamps — heure devant chaque message

### General — les réglages qui ne parlent ni d'écran ni de conversation

- [+] Language — langue de l'interface
- [+] Startup — rouvrir la dernière conversation, lancer avec Windows
- [P] Notifications — fin de réponse, alertes de mise à jour, sons
- [P] Keyboard shortcuts — raccourcis fixes (Ctrl+K, Ctrl+Maj+O, Échap), sans panneau
- [P] Experimental features — fonctions en essai (le labo caché)

### Data & Privacy — vos données, où elles sont, qui les voit, comment les reprendre

- [E] Storage — documents générés, versions, épinglés, nettoyage
- [P] Export & delete — exporter une conversation (Markdown), supprimer
- [P] Shared links — liens publics créés depuis l'en-tête
- [+] Data sharing — diagnostics et télémétrie, ce que voient les fournisseurs

### System — l'état de l'application et sa mise à jour

- [E] App updates — vérification automatique, installer en direct, historique
- [E] Health check — vérifications du dernier démarrage de l'application et du service

## Rail (10 entrées, 3 familles)

Hermes · Ajouts : Skills, Connectors, Providers · Application : Conversations, Modes, Appearance, General, Data & Privacy, System

## Comptes

- 10 entrées, 75 réglages : 31 [E], 16 [P], 28 [+].
- Hermes : 1 entrée, 8 cartes, 28 réglages. Ajouts : 3 entrées, 14 réglages. Application : 6 entrées, 33 réglages.
- Rapprochement avec la v3 (6 entrées, 75 réglages) : aucun réglage perdu, aucun doublon, aucun statut changé (contrôle par script).
- 26 réglages quittent la section Hermes de la v3 : 14 vers Ajouts (Skills 6 ; Add connector, MCP servers, Plugins & extensions ; Model providers, Service keys, Web chats, Accounts, Local models), 12 vers Application (Defaults, Chat, Plan, Code, Compare, Debate, Council, Auto, Favorite models, Prompt library, Voice, Presets).
- Hermes garde 28 réglages en 8 cartes : Tools devient Capabilities (4 capacités natives : Web search, Vision & image generation, Browser, Terminal & files) ; Presets & profiles devient Profiles (2).

## Décisions de nommage

1. « Hermes » apparaît une fois : l'entrée du cœur. Le moteur s'appelle Engine (carte).
2. Trois familles portent les mots de l'utilisateur : Hermes (cœur), Ajouts, Application. Les entrées gardent le jargon ChatGPT/Claude de la v3.
3. Capabilities (ce que Hermes sait faire sans ajout) ≠ Connectors (ce qu'on lui raccorde) : la carte Tools de la v3 se scinde sur ce critère.
4. Providers (fournisseurs et clés) est un ajout, décision du 07/12 : la clé dit ce que l'utilisateur a apporté ; Main model dit ce que Hermes utilise.
5. Models ≠ Modes : Model (carte de Hermes) = quel modèle répond ; Modes (entrée de Application) = comment la conversation se déroule à l'écran.

## Placements à confirmer

- Voice (dictée, lecture à voix haute) : dans Conversations comme fonction de l'écran, pas dans Capabilities.
- Automation (Scheduled jobs, Loops & heartbeats, Webhooks) : dans Hermes comme capacité du moteur ; les tâches elles-mêmes sont créées dans l'application, pas ajoutées à Hermes.
- Local models (llama.cpp) : dans Providers, source de modèles apportée par l'utilisateur.
- Presets, Defaults, Favorite models, Prompt library : dans Conversations, lots de réglages et sélecteur de l'application.

## Passe 2 (07/12) — ce que la liste ne montrait pas (mesuré dans le code)

1. Écran d'aujourd'hui : rail de 11 entrées (Interface, Modèles, Modes de chat, Fournisseurs, Clés de services, Chats web, Outils & extensions, Hermes, Profils, Système, Stockage — `src/components/settings/settings-panel.tsx`). Six mélangent les trois familles : Interface (apparence + dossier par défaut), Modèles (modèle du cœur + favoris du sélecteur), Outils & extensions (recherche web native + connecteurs ajoutés), Hermes (presets de l'application + mémoire du moteur), Système (mise à jour de l'application + connexion au moteur), Profils (presets = application). La v4 les sépare : 11 → 10 entrées.
2. Rail : Hermes seul en tête, puis deux groupes étiquetés « Ajouts » et « Application » (libellés 11 px, idiome des maquettes v6). Décision : « Application » plutôt que « Interface » (Data & Privacy et System ne sont pas l'interface). Sous 1100 px (rail horizontal), les étiquettes de groupe disparaissent, l'ordre reste.
3. Hermes : 8 cartes en plis fermés, pas de sous-menu (la v3 prévoyait un sous-menu de 11 sous-sections). Un pli ouvert = un écran.
4. Trois familles, trois gestes : Hermes = valeurs et interrupteurs ; Ajouts = listes (ajouter, activer, retirer ; état vide = UNE action en icône, jamais un gros bouton) ; Application = préférences à effet immédiat.
5. Entrées du menu depuis l'écran : la carte [HERMES_OFFLINE] ouvre Hermes › Engine (Connection et Logs disent pourquoi) ; la mention « .env vide » (écran Système aujourd'hui) nomme Ajouts › Providers comme endroit de la clé.
6. Doublon : Context usage (Memory & context) n'est pas un réglage — c'est la fenêtre du modèle affichée dans la carte Résumé automatique (`hermes-section.tsx`, l. 204-213) ; la jauge est un réglage (`fork.context.gauge`, Appearance). Décision : fusionner dans Auto-summary → Hermes 27, total 74.
7. Textes qui nomment une entrée et deviendront faux : `src/hooks/use-conversations.ts` l. 50 (« Paramètres → Interface » → « Paramètres → Conversations »). Restent vrais : `use-chat-socket-events.ts` l. 133 et `chat-header.tsx` l. 422 (« Paramètres → Système »). Commentaires de code à aligner : `use-hermes-chat.ts` (Système → Hermes › Engine), `use-profiles.ts` (Profils → Conversations › Presets), `use-pricing.ts` et `lib/pricing.ts` (Modèles → Hermes › Model), `use-providers.ts` (→ Ajouts).
8. Registre `src/lib/settings.ts` : 27 clés (20 « Agent Hermes », 7 fork) ; le champ `category` (Agent Hermes / Interface / Projets / Système) doit suivre la v4. Clés serveur (`SETTINGS_ALLOWED_KEYS`, 11) : webchat ×6 → Ajouts › Providers ; `modes.prompts`, `modes.voiceChars` → Modes ; `conversations.defaultProject` → Conversations ; `pricing` → Hermes › Model ; `profiles` → Conversations › Presets.
9. À prouver avant toute maquette : les 28 [+] — la version clonée du moteur ne les expose pas tous à sa passerelle.

## Preuve des [+] (07/12) — contrat de la gateway + code du moteur cloné

Sources : `hermes-agent/apps/shared/src/gateway-contract.openrpc.json` (264 méthodes JSON-RPC, généré depuis `tui_gateway/contracts` ; commit moteur 0f602c5f6f du 22/11/2026), `hermes_cli/config_defaults.py` (sections de config), `tools/` (outils enregistrés), `hermes_cli/commands.py` (commandes). L'app se branche comme le bureau Hermes : `gateway attach --json` → ticket → WS `/api/ws` (sous-protocole `hermes-gateway-v1`) → même table de méthodes. Aujourd'hui l'app en utilise 9 (gateway.ping, session.create/resume/info/mutate, prompt.submit/receipt/resolve_unknown, image.attach_bytes) sur 264.

Sonde live (07/12, gateway 9140, profil « default » sur F:\hermes_web\data, lecture seule, aucun tour lancé) : `F:\hermes\data\cache\scratch\sonde-plus-probe.py` (+ probe2, probe3). Répondu OK : gateway.capabilities, toolsets.list, tools.list, skills.manage (list : 60 skills ; browse : catalogue officiel ; inspect), cron.manage list, vault.sources (coffre local + 1Password…), profiles.list, connectors.accounts, session.foreign.list (des sessions Codex trouvées), subagent.roster, delegation.status (max_spawn_depth 1, max_concurrent_children 10), config.get approvals.mode = smart, config.show. Refusés : config.get sur toute clé hors présentation (4001, par conception : gateway/session_config.py n'expose que affichage, approbation, collage, voix). Erreur moteur : skills.manage search → 5024 « 'SkillMeta' object has no attribute 'describe' » (bug du clone à ce commit). Non sondés (demandent une session ou une écriture) : rollback.list, session.control, tools.configure, browser.manage, vault.add, cron.manage add, profiles.create, connectors.connect, mcp.servers.oauth.*, export/import.

Règle d'écran qui en découle : un réglage porté par config.yaml (auxiliary, modèle des sous-agents, plafonds de checkpoints, curator, sources de skills, backend du terminal, browser) n'agit qu'au redémarrage du moteur → l'entrée Hermes porte le badge existant « en attente — appliqué au redémarrage du moteur ». Un réglage porté par une méthode (cron, vault, profiles, skills, tools, approvals.mode) agit tout de suite.

| [+] | Surface dans le moteur | Verdict |
|---|---|---|
| Auxiliary models | config `auxiliary` (vision, compression, titre, résumé) ; REFUSÉE par config.get (sonde : 4001) → joignable par data\config.yaml (pending, redémarrage) ou la commande CLI `config set` | prouvé (config.yaml, effet au redémarrage) |
| Subagents | config `delegation` ; RPC `delegation.status/pause` (sonde OK : limites lues en direct), `subagent.list/roster/steer/tail/interrupt` ; le modèle des enfants = config.yaml | prouvé (RPC ×7 + config.yaml) |
| Personality & style | fichier `$HERMES_HOME/SOUL.md` (config.py l. 532 le sème ; prompt_builder le charge au démarrage d'une session) ; `profiles.describe` le mentionne | prouvé (fichier ; effet à la prochaine session) |
| Project instructions | fichiers de contexte chargés depuis le dossier de travail de la session (agent/AGENTS.md) ; RPC `session.cwd.set`, `projects.add_folder` ; `/init` génère AGENTS.md | prouvé (dossier de session + fichier) |
| Browser | outil `browser_exec` (+ browser_cdp, browser_dialog, browser_vault, computer_use), toolset `browser`, config `browser`, RPC `browser.manage`, `tools.list/configure` | prouvé (RPC) |
| Terminal & files | outil `terminal`, toolsets terminal/file, backends local/docker/ssh/modal/daytona, config `terminal`, RPC `tools.configure` | prouvé (RPC) |
| Rules & blocklist | approvals.mode par RPC config.get/config.set (sonde OK : smart) ; le reste de `approvals` et `security` → config.yaml ; RPC `approval.pending/received/respond` pour répondre | prouvé (RPC pour le mode, config.yaml pour le reste) |
| Checkpoints | config `checkpoints` ; RPC `rollback.list/restore/diff` ; `/rollback` | prouvé (RPC ×3) |
| Saved logins | RPC `vault.add/list/lock/unlock/preview.fill/remove/source.set/sources` + requêtes serveur vault.code / vault.save_login / vault.unlock_prompt ; outil browser_vault | prouvé (RPC ×8) |
| Scheduled jobs | RPC `cron.manage` (list/add/remove/pause/resume), config `cron`, outil cronjob_manage, notification `cron.changed` | prouvé (RPC) |
| Loops & heartbeats | commandes `/goal`, `/heartbeat`, `/loop` ; RPC `session.control` / `session.control.read` (état persisté goal/loop/heartbeat) ; notification `session.control.update` ; config `goals` | prouvé (RPC session.control) |
| Webhooks | `gateway/webhook_targets.py` = cibles de LIVRAISON sortantes (telegram, discord…, `hermes webhook subscribe/list`) ; 0 méthode au contrat ; aucun déclenchement entrant exposé | NON PROUVÉ |
| Agent profiles | RPC `profiles.list/create/configure/describe/get_asset/set_asset`, config `profiles` | prouvé (RPC ×6) |
| Import & export | commandes CLI `export` (« config, skills, theme ») et `import` (archive de profil) ; RPC `session.foreign.list/import/preview` (sessions Claude Code / Codex) | prouvé (CLI via commandeMoteur + RPC) |
| Skills · Installed | RPC `skills.manage` (list), `skills.reload`, outil skills_list, notification `skills.changed` | prouvé (RPC) |
| Skills · Discover | RPC `skills.manage` : browse OK en sonde (catalogue officiel), inspect OK ; search → ERREUR MOTEUR 5024 à ce commit | prouvé pour parcourir/installer ; la recherche plante (filtrer les pages de browse côté app en attendant) |
| Skills · Create | outil `skill_manage` (tools/skill_manager_tool.py l. 954) : créé par l'agent dans un tour ; pas de RPC direct | prouvé (outil) |
| Skills · Updates | `skills.manage` installe ; « mettre à jour / restaurer » à lire dans le schéma SkillsManageParams | partiel |
| Skills · Maintenance | config `curator` (enabled, interval_hours, min_idle_hours, stale_after_days, archive_after_days, backup) ; agent/curator.py ; hors config.get → config.yaml | prouvé (config.yaml, redémarrage) |
| Skills · Sources & bundles | config `skills` (external_dirs, create_dir, trusted_project_dirs…) hors config.get → config.yaml ; `skills_hub_official.py` ; `skills.manage` | prouvé (config.yaml + RPC) |
| Providers · Accounts | RPC `connectors.accounts/remove/rename`, `connectors.connect`, `mcp.servers.oauth.start/poll/callback/cancel` | prouvé (RPC ×8) |
| Providers · Local models | fournisseurs plugins `custom` (OpenAI-compatible), `lmstudio`, `ollama-cloud` ; RPC `model.options`, `model.save_key` ; runtime llama.cpp **supervisé par le moteur** (`local_runtime`, `config_defaults.py:2651`, doc `local-models.md`) — correction du 08/12 : la mention « aucun llama.cpp embarqué » était fausse (voir FEATURES A.1) | prouvé (fournisseur + config) |
| Artifacts, Fonts & size, Timestamps, Language, Startup, Data sharing | hors moteur : réglages de l'application | rien à prouver côté moteur |

Bilan : 28 [+] = 6 hors moteur + 22 côté moteur → 21 prouvés (12 par RPC dédiée, 4 par config, 2 par fichier, 1 par commande CLI, 1 par outil), 1 partiel (Updates), 1 non prouvé (Webhooks).

Conséquences proposées sur la liste :
1. Webhooks sort de Hermes › Automation (la livraison vers des webhooks est une fonction de messagerie, hors périmètre). Automation = 2 réglages ; Hermes = 26 ; total = 73 (avec la fusion de Context usage).
2. Local models : indice corrigé en « modèles servis sur la machine (LM Studio, Ollama, serveur llama.cpp), via le fournisseur Custom ».
3. Skills › Updates : ne maquetter que ce que le schéma de `skills.manage` permet ; lecture du schéma avant la maquette.
4. Aucun réglage [+] de Hermes ne demande un changement du moteur : tous passent par le contrat existant. Le travail est côté app (parler au contrat), pas côté moteur.

## Passe A — lignes ajoutées à la maquette (07/12/2026, soir)

Décisions prises avant la passe : 20 (compte Nous) gardé ; 21 (mot de réveil) gardé pour plus tard, intégré à l'app —
marqué « à venir » ; 22 (mémoire par projet) gardé pour plus tard — « à venir » ; 23 (conversation éphémère) gardé ;
30, 31, MoA écartés. Règle « pas de doublons » : le moteur gère mémoire, résumé, prompt par conversation,
permissions, modèle et coût ; l'app s'y raccorde (COMPOSANTS.md, règle 0).

| Entrée | Lignes ajoutées | Avancé (pli fermé) |
|---|---|---|
| Hermes › Model | Modèles de repli ; Paramètres experts « prochaine session » (transmis à la nouvelle conversation) | 9 : mode rapide, effort par modèle, verbosité, Daybreak, cache de prompt, OpenRouter, routage, catalogue, pool de clés |
| Hermes › Instructions | Règles du dossier dépend du dossier de travail | — |
| Hermes › Memory & context | Apprentissage automatique [E] ; Seuil du résumé [E] (curseur, au redémarrage) ; Mémoire propre au projet (à venir) | — |
| Hermes › Capabilities | Écran « Tool access » (397, 399) : 25 groupes d'outils en 5 familles, chacun avec son interrupteur (17 allumés, 4 gris faute de prérequis), 9 liens vers leur réglage ; « Image analysis » et « Browser » ouvrent l'écran ; repliés : Not for this app (6), All toolsets (25) (« Profiles & toolkits » avant 415) | 1 pli |
| Hermes › Permissions | Demandes du moteur dans le fil (4 formes) ; Permissions d'actions = `approvals.mode`, immédiat | 4 |
| Hermes › Privacy (405) | Pli neuf, entre Permissions et Limits : Personal data, Usage metrics, Monitoring, Local network — chacun ouvre son écran (`privacy.redact_pii`, `security.redact_phone_numbers`, `telemetry.shared_metrics`, `monitoring`, `security.allow_private_urls`) ; Personal data et Usage metrics agissent tout de suite, Monitoring et Local network au redémarrage du moteur ; renvoi « Privacy settings » dans Data & Privacy › Your data | — |
| Hermes › Limits (403) | Pli neuf : Agent runs, Loop guardrails, Tool output, Context files, Worktrees — chacun ouvre son écran (`agent`, `tool_loop_guardrails`, `tool_output`, `context_file_*`, `worktrees`) ; effet au redémarrage du moteur | — |
| Hermes › Automation | Fuseau horaire | 3 |
| Hermes › Engine | Partage de diagnostic | 8 (limites et délais) |
| Ajouts › Skills | Liste réelle 53 / 10 catégories ; Discover filtre en local (recherche moteur en panne) | 4 |
| Ajouts › Connectors | Appliquer sans redémarrer ; Hooks d'événements | 5 |
| Ajouts › Providers | Connexions par compte (dont Nous) ; Modèles sur cette machine (runtime llama.cpp du moteur) ; Appliquer sans redémarrer | — |
| Conversations | Barre d'envoi en 5 lignes (Web, micro, Image, Agents débloqués, Entrée) ; Voix de lecture ; Mot de réveil (à venir) ; Longs collages ; Commandes « / » du moteur ; Envoi pendant un tour ; Question en marge ; Tâche en arrière-plan ; Dossier de travail ; Archivage automatique ; Conversations éphémères ; Statistiques d'usage | — |
| Appearance | Animations (suit le système) ; Contraste renforcé ; Barre latérale | 1 (verbosité des outils) |
| General | Son, clignotement, alertes de mise à jour en 3 lignes ; Lancer avec Windows ; Ctrl+, dans les raccourcis | — |
| Data & Privacy | Préférences de l'application (exporter, importer, réinitialiser) | — |
| System | Vérification automatique (toutes les 6 h) | — |

Total mesuré dans la maquette : 167 éléments de réglage (134 écrits + blocs produits), 10 entrées, aucun débordement.

## Hors périmètre (inchangé)

Messageries (Telegram, Discord…), Bots (Bot Mode), Kanban, proxy de sortie et périmètre géré, mascottes, skins du terminal.
