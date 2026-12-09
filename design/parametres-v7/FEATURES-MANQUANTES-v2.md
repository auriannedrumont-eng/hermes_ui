# Ce qui manque — inventaire consolidé (07/12/2026, soir)

Six passes indépendantes, en lecture seule, fusionnées au script : **1 132 constats**, chacun cité
(fichier:ligne ou URL). Relevés bruts conservés dans `_fusion/01-contrat.txt` … `06-references.txt`.
Les propositions des agents sont des PISTES : les constats décisifs ont été revérifiés par moi (section B).

| Source | dans l'arbre | dans l'app / existe | MANQUANT | à dessiner | hors périmètre | à comprendre |
|---|---|---|---|---|---|---|
| 01 · Contrat moteur (264 méthodes, 16 requêtes serveur, 79 notifications) | 44 | 15 | 7 | – | 45 | 4 |
| 02 · Config et commandes du moteur | 93 | 8 | 52 | – | 118 | 4 |
| 03 · Registre et code de l'app | 180 | 77 | 14 | – | 8 | 2 |
| 04 · Écrans et états | 7 | 80 | – | 36 | 1 | 7 |
| 05 · Documentation du moteur (123 pages, 40 toolsets, 45 outils) | 90 | 10 | 35 | – | 100 | 0 |
| 06 · Menus ChatGPT / Claude / Claude Code (articles) | 53 | 0 | 9 | – | 25 | 8 |

## A. Corrections à porter dans l'arbre v4

1. **Local models** : le moteur gère un runtime llama.cpp supervisé (`local_runtime`, binaires officiels — `config_defaults.py:2651`, doc `local-models.md`). Indice corrigé : « Modèles locaux : le runtime llama.cpp du moteur, ou un serveur LM Studio / Ollama ajouté comme fournisseur Custom ».
2. **L'app appelle 10 méthodes, pas 9** (session.interrupt oublié) ; 4 d'entre elles (session.info, session.mutate, prompt.receipt, prompt.resolve_unknown) sont hors des 264 (canoniques).
3. **approvals.mode est joignable** par `config.get/set` (manual / smart / off) et `session.mutate edit_policy` ; le commentaire `types.ts:25` (« le contrat n'a pas de réglage de permissions ») est faux à ce commit.
4. **Timestamps** : le moteur expose `display.timestamps` pour SON terminal ; pour l'app, l'heure des messages reste un réglage de l'app [+].
5. **Webhooks** : confirmé hors périmètre (`WEBHOOK_ENABLED/PORT/SECRET` = récepteur de messageries).

## B. Défauts produits trouvés au passage (plus gros que le menu)

| N° | Défaut | Preuve |
|---|---|---|
| 1 | L'app ne répond à **aucune** demande du moteur (approbation, question, mot de passe sudo, secret, code de coffre) : `gateway-wire.ts` n'écoute que les réponses et les `event` ; `client.capabilities {server_requests:true}` n'est jamais envoyé | `gateway-wire.ts:59`, `gateway-events.ts:42` ; contrat l. 51522-51666 |
| 2 | Les conversations tournent dans le **dossier du moteur** (`session.create {}` : ni modèle, ni cwd, ni toolsets) ; un `AGENTS.md` de projet ne se charge jamais, le terminal part de `hermes-agent/` | `hermes-connector.ts:160, 789, 924` |
| 3 | **Permissions d'actions sans effet** : `hermes.permissions.mode` (ask/auto) est un réglage client que le moteur ne lit pas | `settings.ts:117`, `types.ts:25` |
| 4 | **Mode expert sans effet** en gateway : température, plafond, graine « restent hors contrat : aucune transmission » | `hermes-connector.ts:854` |
| 5 | **`hermes.model.provider` non enregistrée** : écrite par le hook, absente du registre → écrit refusé en silence, la ligne de fournisseur choisie n'est pas persistée | `use-chat-settings.ts:28`, `settings.ts` (absent) |
| 6 | La carte **[HERMES_OFFLINE] ouvre Paramètres sur « Interface »** au lieu de Hermes › Engine | `settings-panel.tsx:160,164` |
| 7 | **Deux homonymes à trancher** : deux mémoires (carte Memory de l'app `hermes.memory.*` ≠ mémoire du moteur `memory.*` / MEMORY.md), deux compactions (Résumé de l'app `hermes.compaction.*` ≠ compression du moteur `compression.*`), deux bibliothèques de prompts (`PROMPT_LIBRARY` en dur ≠ presets `system_prompts`) | `settings-system.ts:764`, `settings.ts:130`, `prompt-library.ts:1` |
| 8 | Doc périmée : `docs/ETAT.md:33` cite `fork.archives.collapsed`, absent du code et du registre | `rg` : 0 occurrence dans `src/` |

## C. Features manquantes — consolidées, avec verdict

Verdict : **Menu** = une ligne dans l'arbre ; **Avancé** = un pli « avancé » à l'intérieur d'un écran ; **À trancher** = décision de conception avant maquette ; **Hors menu** = pas un réglage (chat, installation, expert abscons).

### Priorité 1 — sans elles, le menu promet ce que l'app ne fait pas

| N° | Feature | Maison | Verdict |
|---|---|---|---|
| 1 | Répondre au moteur dans le fil : approbation (commande dangereuse), question (clarify, 1–5), mot de passe sudo, secret, code de coffre — cartes dans le chat + `client.capabilities` | Permissions + le fil | Menu |
| 2 | Dossier de travail de la conversation (cwd de session, lié au dossier de l'app) ; débloque Règles du dossier et Terminal | Conversations › Projects & folders ; Hermes › Instructions | Menu |
| 3 | Premier démarrage guidé : choisir un fournisseur, poser la clé, tester — geste de l'utilisateur, jamais automatique | Ajouts › Providers (vide au départ) | Menu |
| 4 | Appliquer sans redémarrer : `reload.env`, `reload.mcp` ; le badge « au redémarrage » ne garde que la config | Providers, Connectors | Menu |
| 5 | Débloquer « Image » et « Agent » de la barre d'envoi (F-09 partiel) | Capabilities ; Composer | Menu |
| 6 | Permissions qui agissent vraiment : relier `approvals.mode` (manual / smart / off) au réglage de l'app | Hermes › Permissions | Menu |

### Priorité 2 — le moteur les a, l'app ne les montre pas

| N° | Feature | Maison | Verdict |
|---|---|---|---|
| 7 | **Capabilities = la liste des toolsets du moteur** (`toolsets.list`, interrupteur par toolset) : couvre web, vision, image, browser, computer_use, terminal, file, skills, memory, delegation, cronjob, todo, tts, search, moa, a2a… sans énumération à la main ; aujourd'hui 4 lignes en dur | Hermes › Capabilities | Menu (liste dynamique) |
| 8 | Lignes de capacités à ajouter à la main parce qu'elles portent un choix : Code execution (`execute_code`, noyau Python), Vidéo (analyse et génération), Recherche X, Recherche dans les sessions (`session_search`), Listes de tâches (`todo`), LSP (diagnostics de code) | Hermes › Capabilities | Menu (6 lignes) ou Avancé pour LSP |
| 9 | Modèles de repli (`fallback_providers`, chaîne par tâche) — utile avec plusieurs relais | Hermes › Model | Menu |
| 10 | Mode rapide (`agent.service_tier`, `/fast`) — palier Codex | Hermes › Model › Advanced parameters | Avancé |
| 11 | Commandes `/` du moteur dans la barre d'envoi (`commands.catalog`, `complete.slash`, `slash.exec`) : /bg, /btw, /queue, /steer, /review, /goal, /loop, /compress… | Conversations › Composer | Menu (une ligne) + chat |
| 12 | Envoi pendant un tour : mettre en file, guider, interrompre (`busy`, `/queue`, `/steer`) | Conversations › Composer | Menu |
| 13 | Question en marge (/btw) et tâche en arrière-plan (/background) | Conversations | Menu (chat) |
| 14 | Longs collages réduits (`paste.collapse`, seuils) | Conversations › Composer | Menu |
| 15 | Statistiques d'usage : sessions et messages par jour, coût sur 7 / 30 jours (`insights.get`, `usage.bars`) | Conversations › History | Menu |
| 16 | Envoyer les étapes pour diagnostic (`diagnostics.share_nous`), derrière Partage de données (`shared_metrics.set`) | Hermes › Engine › Logs ; Data & Privacy | Menu |
| 17 | Fuseau horaire du moteur (`timezone`) — sert aux tâches planifiées | Hermes › Engine | Menu |
| 18 | Fournisseur de mémoire externe (`memory.provider` : honcho, mem0, supermemory…) et moteur de contexte (`context.engine`) | Ajouts › Connectors | Avancé |
| 19 | Hooks d'événements (gateway / shell / outbound) | Ajouts › Connectors › Plugins | Avancé |
| 20 | Compte Nous gratuit comme fournisseur (`free_tier.*`, `/login`) | Ajouts › Providers › Accounts | Menu (optionnel) |
| 21 | Mot de réveil (`wake.*`) — micro en continu | Conversations › Voice | À trancher (P3) |
| 22 | Mémoire propre à un projet (ChatGPT « project-only memory ») | Hermes › Memory & context | À trancher (dépend de 2) |
| 23 | Conversation éphémère (sans historique ni mémoire ; « temporary / incognito chat ») | Conversations | Menu (optionnel) |

### Priorité 3 — réglages de l'application absents de l'arbre

| N° | Feature | Maison | Verdict |
|---|---|---|---|
| 24 | Exporter / importer / réinitialiser les préférences de l'app (27 clés + 11 serveur) | System | Menu |
| 25 | Réduire les animations ; contraste renforcé (accessibilité, ChatGPT / Claude Code) | Appearance | Menu |
| 26 | Verbosité des outils (Claude Code « verbose ») | Appearance | Avancé |
| 27 | Son et clignotement de fin de réponse : pouvoir les couper | General › Notifications | Menu |
| 28 | Touche Entrée : envoyer / Maj+Entrée (choix) | Conversations › Composer | Menu |
| 29 | Voix de lecture (choix), lecture automatique | Conversations › Voice | Menu |
| 30 | Garde « un seul onglet » : désactivable | General | Menu (optionnel) |
| 31 | Conversation verrouillée (accès par code) ; pauses et heures calmes (Claude) | Data & Privacy ; General | À trancher (optionnel) |

### Avancé — clés expertes du moteur, regroupées en plis « avancé » (pas une ligne chacune)

- Hermes › Engine › **Limites et délais** : `agent.max_turns`, `run_budget_seconds`, `gateway_timeout`, `api_max_retries`, `auto_recovery_cycles`, `clarify_timeout`, délais des modèles locaux, `logging.*`, `network.force_ipv4`.
- Hermes › Model › **Avancé** : `reasoning_overrides` par modèle, `text_verbosity`, `daybreak`, `moa.*` (à trancher avec les modes Compare/Conseil de l'app), `prompt_caching` (TTL Anthropic), `openrouter.*`, `provider_routing`, `model_catalog`, `models_dev.url`, stratégies de pool de clés.
- Hermes › Permissions › Règles › **Avancé** : `smart_policy`, `denial_breaker_threshold`, `mcp_reload_confirm`, `destructive_slash_confirm`, `security.acked_advisories`.
- Ajouts › Connectors › MCP › **Avancé** : délais de découverte, rechargement automatique, concurrence, isolation et délais des plugins.
- Ajouts › Skills › **Avancé** : `ledger`, `index_desc_limit`, `inline_shell_timeout`, `template_vars`.
- Hermes › Automation › **Avancé** : rattrapage des tâches manquées, modèle des tâches, pré-vol, livraison.
- Hermes › Capabilities › Terminal › **Avancé** : `file_read_max_chars`, noyau `execute_code`, LSP.

### Hors menu (confirmé par au moins deux sources)

Messageries et bots (groups, bot_relay, bot_delivery, kanban, a2a, relay, pairing), Bot Screen et aperçu du bureau (display.*, preview.*, window.read), mascottes (pet.*), handoff, skins et affichage du terminal (display.* du TUI, tui_*, skin), compte / abonnement / facturation / entraînement du modèle, API serveur OpenAI-compatible, proxy de sortie, installation (WSL, Docker, source), ACP, Codex app-server, batch, worktrees, dashboard amont, webapp interne du moteur, PWA, garde un seul onglet (comportement).

## D. Ce qu'il manque à designer

**36 écrans secondaires** (boutons de la maquette 05 qui n'ouvrent rien) — relevé ligne par ligne dans `_fusion/04-ecrans-etats.txt` :
*Corrigé le 08/12 : la passe B en a livré 29 (14 Hermes, 6 Skills, 3 Connectors, 2 Providers, 2 Conversations,
1 General, 1 Data). Il manque 2 écrans du contrat — « Navigateur et Terminal » (choix du backend) et l'état
« OAuth en cours » — plus le parcours guidé de Providers (premier démarrage) et l'écran d'erreur homogène.*

- Hermes (16) : Paramètres experts · Auxiliaires · Agents délégués · Personnalité (éditeur SOUL.md) · Règles du dossier (choix du dossier + AGENTS.md) · Règles et blocs · Points de retour (liste, restaurer) · Connexions enregistrées (coffre, verrou, carte de code) · Tâches planifiées · Objectifs et rappels · Autres Hermes · Importer / Exporter · Étapes du moteur (visionneuse complète) · Permissions d'actions (segmenté dans le pli) · Navigateur et Terminal (interrupteurs + choix du backend).
- Ajouts (12) : Skills — liste installés, catalogue, installer avec contrôle de sécurité, créer, mises à jour, maintenance, sources · Connectors — OAuth en cours, clé d'API d'un serveur, options / version épinglée · Providers — comptes OAuth.
- Application (8) : barre d'envoi · favoris · documents générés · police et taille · heure des messages · langue · démarrage · notifications · raccourcis · liens publics (liste).

**80 écrans existants** à reprendre du DOM vivant (réserve) : carte moteur (version, retour arrière, autre poste, carnet de bord), fournisseur (carte, test réel, adresse, pool), clés de services, chats web, extensions (carte, options, mise à jour), presets, profils (formulaire, liste), stockage (barre, groupes, toasts), système (carte application, fil, garde-fou), santé, modes (briques), instructions, mémoire, conversations longues, tarifs, bibliothèque de prompts, palette Ctrl+K, gardes de suppression, jauge de contexte et sa décomposition, coût par réponse, « qui travaille », carte [HERMES_OFFLINE], badges hors ligne, pont de dépannage.

**7 états transversaux** — ce qui existe / ce qui manque :

| État | Existe | Manque |
|---|---|---|
| Liste vide | 9 vides dans l'app (presets, profils, extensions, fournisseurs, tarifs, inventaire, historique, versions, accueil) | vide unifié des Ajouts (une action en icône) ; vides de la recherche et des écrans neufs |
| En attente / redémarrage | pastille « N en attente » au pied, toasts « au prochain redémarrage » | badge par ligne, résumé d'état des plis, distinction méthode / config |
| Moteur éteint | pied « Hermes est éteint », bandeau, carte [HERMES_OFFLINE], badge en-tête, carte moteur | la carte doit ouvrir Hermes › Engine (aujourd'hui : Interface) |
| Premier démarrage | accueil « Bonjour », verrou première conversation, « .env vide » sur Système | parcours guidé dans Providers |
| Erreur | toasts 8 s partout, bandeaux modes, Réessayer stockage, garde-fou silence | écran d'erreur homogène pour les écrans neufs ; erreur moteur 5024 (recherche de skills) |
| Recherche | palette Ctrl+K, recherche du stockage, recherche du sélecteur | recherche du rail, son vide, recherche dans les listes Skills |
| Mobile < 1100 px | volet plein écran, rail horizontal, lignes qui replient | étiquettes de famille, recherche du rail, plis Hermes — maquette vérifiée à 1440 × 900 seulement |

**Dans l'arbre, absent de la maquette 05 (7)** : Seuil du résumé, Apprentissage automatique, Dossier de travail, Reprise / archivage des conversations, Masquage de la sidebar, Vérification automatique des mises à jour, et Context usage (fusionné).
*Corrigé le 08/12 : cette liste est antérieure à la passe A. La maquette a le Seuil du résumé, l'Apprentissage
automatique, le Dossier de travail, le Masquage de la barre latérale et la Vérification automatique ; « Context
usage » est fusionné avec la jauge par décision. Seule la reprise des tâches manquées vit dans le pli Avancé
d'Automation.*

## E. Plan en trois passes (inchangé, alimenté)

- **Passe A — chaque ligne a son vrai contenu** : ajouter les lignes 1 à 9, 11 à 17, 23 à 30 retenues ; corriger les 7 absences de la maquette ; listes réelles (60 skills, toolsets du moteur, fournisseurs, 0 tâche, coffre).
- **Passe B — chaque bouton ouvre un écran** : les 36 écrans, dans l'ordre Hermes (16) → Ajouts (12) → Application (8) ; les 80 existants repris tels quels.
- **Passe C — les 7 états**, puis l'amélioration du design.
