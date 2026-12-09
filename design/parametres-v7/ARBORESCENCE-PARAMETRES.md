# Paramètres Hermes Web — arborescence v3 (06/12/2026)

Deux parties : la section Hermes (tout ce qui concerne l'agent) et les réglages de l'application.
Trois niveaux à l'écran : entrée du rail → sous-section (carte) → réglage. Titres en anglais, jargon des interfaces IA (ChatGPT, Claude, Claude Code, Hermes Desktop).

Frontière : un réglage concerne Hermes s'il change ce qu'il est, ce qu'il sait, ce qu'il peut faire ou par qui il est servi. Il concerne l'application s'il change l'écran, les données ou le programme.

Statut de chaque réglage (relevé dans le code du 06/12/2026, sans clic sur l'écran servi) :

- [E] existe aujourd'hui dans les Paramètres.
- [P] partiel : la fonction existe mais ailleurs que dans les Paramètres (compositeur, sélecteur, en-tête), ou incomplète.
- [+] à créer.

## Hermes

Frontière : tout ce qui concerne l'agent : son modèle, ses modes, ce qu'on lui dit, ce qu'il retient, ses skills, ses outils, ses accès, ses garde-fous, ce qu'il fait seul, ses versions, le moteur.

### Model — quel modèle répond

- [E] Main model — modèle des nouvelles conversations
- [E] Reasoning effort — effort de raisonnement
- [P] Favorite models — modèles épinglés (étoile du sélecteur)
- [E] Usage & pricing — tarifs par modèle, coût sous chaque réponse
- [P] Advanced parameters — température, plafond de jetons, graine (pliage Expert du sélecteur)
- [+] Auxiliary models — petits modèles du titre, du résumé, de la vision
- [+] Subagents — modèle et limites des agents délégués
- [+] Local models — modèles qui tournent sur la machine (llama.cpp)

### Modes — comment la conversation se déroule

- [E] Defaults — mode de démarrage, déroulé affiché, modèles affichés
- [E] Chat — modèle et consigne
- [E] Plan — modèle et consigne
- [E] Code — modèle et consigne
- [E] Compare — voix A et B, consigne commune
- [E] Debate — tours, longueur, angles, modèles des voix, consigne
- [E] Council — membres, lecture seule, modèles des voix, consigne
- [E] Auto — débat préalable, reprises, modèles et consignes des étapes

### Instructions — ce qu'on lui dit

- [E] Custom instructions — instructions appliquées à toutes les conversations
- [E] Prompt library — prompts prêts à appliquer à une conversation
- [+] Personality & style — personnalité et ton (SOUL.md)
- [+] Project instructions — règles propres à un dossier (AGENTS.md)

### Memory & context — ce qu'il retient

- [E] Memory — apprentissage automatique, contenu, effacement
- [E] Auto-summary — résumé automatique quand la conversation approche de la limite, seuil
- [P] Context usage — fenêtre du modèle, place prise par chaque élément de la conversation

### Skills — les procédures qu'il charge

- [+] Installed — liste, activer, désactiver, chercher — aujourd'hui un simple compte
- [+] Discover — catalogues et hubs, installer, contrôle de sécurité
- [+] Create — nouveau skill, apprendre depuis un dossier, une page ou la conversation
- [+] Updates — vérifier, mettre à jour, versions modifiées, restaurer
- [+] Maintenance — curateur : archivage, épinglage, périmés
- [+] Sources & bundles — dossiers externes, paquets de skills, skills intégrés

### Tools — ce qu'il sait faire et ce qu'on lui a ajouté

- [E] Add connector — ajout par nom ou adresse, en tête d'entrée
- [P] Web search — activation, bouton Web (la clé vit dans Providers)
- [P] Vision & image generation — analyse des images, génération d'images
- [P] Voice — dictée, lecture à voix haute
- [+] Browser — pilotage du navigateur et de l'ordinateur
- [+] Terminal & files — terminal (local, Docker, SSH), lecture et écriture des fichiers
- [E] MCP servers — serveurs ajoutés, activer, version épinglée, retirer
- [E] Plugins & extensions — dépôts GitHub, hooks, vérifier, mettre à jour

### Providers — par qui il est servi, avec quelle clé

- [E] Model providers — fournisseurs, pool de clés, relais, adresse
- [E] Service keys — clés des services (recherche web…)
- [E] Web chats — navigateur de pilotage, réglages avancés
- [+] Accounts — connexions par compte (OAuth)

### Permissions — ce qu'il a le droit de faire

- [P] Approval mode — demander ou approuver automatiquement (bouton du compositeur)
- [+] Rules & blocklist — commandes autorisées ou refusées, sites bloqués, secrets masqués, écritures faites par l'agent (skills, mémoire)
- [+] Checkpoints — snapshots avant une opération risquée, retour arrière
- [+] Saved logins — coffre des mots de passe et connexions remplis par l'agent

### Automation — ce qu'il fait tout seul

- [+] Scheduled jobs — tâches planifiées, historique, pause
- [+] Loops & heartbeats — rappels récurrents, objectif persistant dans une session
- [+] Webhooks — déclenchement par un événement extérieur

### Presets & profiles — des versions toutes prêtes de ses réglages, et d'autres Hermes

- [E] Presets — lots de réglages (modèle, effort, web, mode) : créer, appliquer, dupliquer
- [+] Agent profiles — instances Hermes isolées (config, skills, mémoire, sessions)
- [+] Import & export — emporter ou restaurer un profil, importer depuis Claude Code ou Codex

### Engine — le programme qui le fait tourner

- [E] Version & updates — version du moteur, mise à jour, retour à la version d'avant
- [P] Connection — adresse du moteur, contrôle
- [P] Logs — historique des étapes du moteur (carte du moteur) ; journaux complets à créer

## Conversations

Frontière : l'application : comment se comporte une conversation à l'écran.

- [P] Composer — boutons de la barre d'envoi (web, micro), touche Entrée
- [E] Projects & folders — dossier par défaut des premières conversations, dossier de travail
- [P] History — ordre des conversations ; reprise et archivage à créer
- [+] Artifacts — ouverture automatique du panneau, prévisualisation
## Appearance

Frontière : l'application : le confort de l'écran, effet immédiat.

- [E] Theme — système, clair, sombre
- [E] Layout — largeur de la colonne ; masquage (bouton de l'en-tête)
- [+] Fonts & size — police et taille du texte
- [E] Reasoning blocks — blocs de raisonnement affichés
- [E] Context gauge — jauge de contexte autour du bouton d'envoi
- [+] Timestamps — heure devant chaque message
## General

Frontière : l'application : les réglages qui ne parlent ni d'écran ni de conversation.

- [+] Language — langue de l'interface
- [+] Startup — rouvrir la dernière conversation, lancer avec Windows
- [P] Notifications — fin de réponse, alertes de mise à jour, sons
- [P] Keyboard shortcuts — raccourcis fixes (Ctrl+K, Ctrl+Maj+O, Échap), sans panneau
- [P] Experimental features — fonctions en essai (le labo caché)
## Data & Privacy

Frontière : l'application : vos données, où elles sont, qui les voit, comment les reprendre.

- [E] Storage — documents générés, versions, épinglés, nettoyage
- [P] Export & delete — exporter une conversation (Markdown), supprimer
- [P] Shared links — liens publics créés depuis l'en-tête
- [+] Data sharing — diagnostics et télémétrie, ce que voient les fournisseurs
## System

Frontière : l'application : son état et sa mise à jour.

- [E] App updates — vérification automatique, installer en direct, historique
- [E] Health check — vérifications du dernier démarrage de l'application et du service
## Rail (6 entrées, sans groupe)

Hermes · Conversations · Appearance · General · Data & Privacy · System

## Comptes

- 6 entrées, 75 réglages : 31 [E], 16 [P], 28 [+].
- Hermes : 11 sous-sections, 54 réglages. Application : 5 entrées, 21 réglages.
- Rapprochement avec la v2 (11 entrées, 75 réglages) : aucun réglage perdu ; 2 renommés (Version & updates, Health check) ; 7 groupes aplatis (Manage, Add, Advanced, Look & feel, Messages, App & engine, Diagnostics) ; 24 réglages déplacés vers Hermes (Skills 6, Tools 8, Providers 4, Automation 3, Engine 3).

## Ce qui a changé depuis la v2

1. La section Hermes devient à part entière : Skills, Tools, Providers, Automation et Engine y entrent. 11 entrées → 6.
2. À l'extérieur ne restent que les réglages de l'application : Conversations, Appearance, General, Data & Privacy, System.
3. Capabilities et Connectors fusionnent dans Tools (8 réglages).
4. Rénommages : Engine updates → Version & updates (sous-section Engine) ; Startup checks → Health check.
5. Groupes aplatis (plus de 4e niveau) : Manage, Add, Advanced dans Skills ; Look & feel, Messages dans Appearance ; App & engine, Diagnostics dans System.

## Décisions de nommage

1. « Hermes » n'apparaît qu'une fois dans le menu : la section. Le moteur s'appelle Engine.
2. Models ≠ Modes : Model = quel modèle répond ; Modes = comment la conversation se déroule (Chat, Plan, Code, Compare, Debate, Council, Auto).
3. Les instructions ont quatre maisons, par portée : Custom instructions (toutes les conversations), Prompt library (une conversation), Project instructions (un dossier), l'instruction d'un mode (dans Modes).
4. Presets (les « Profils » d'aujourd'hui, des lots de réglages) ≠ Agent profiles (un autre Hermes).
5. Conversations est l'entrée de l'application ; « Chat » reste le nom du mode ordinaire. Defaults remplace « General » dans Modes.
6. Aucun réglage Name : le code ne contient aucun renommage de l'agent.

## Hors périmètre proposé

Messageries (Telegram, Discord…), Bots (Bot Mode), Kanban, proxy de sortie et périmètre géré (parcs d'entreprise), mascottes, skins du terminal : fonctions de la passerelle du moteur ou du CLI, pas de cette interface de chat.

## Base de l'inventaire

- Interface : 19 composants de `src/components/settings/`, 27 clés du registre `src/lib/settings.ts`, 11 clés serveur de `SETTINGS_ALLOWED_KEYS`, 14 blocs de `design/parametres-v6/commun/blocs/`.
- Moteur : sections de `config.yaml`, commandes `/config`, `/skills`, `/tools`, `/permissions` (skill hermes-agent), pages Settings et Capabilities de Hermes Desktop, pages du Web Dashboard, système de skills, fichiers de contexte (SOUL.md, AGENTS.md).
- Jargon : menus Settings de ChatGPT et de Claude (extraits de recherche, 2026), pages de Claude Code.

## Non vérifié

- Les statuts [E] et [P] viennent de la lecture des composants et des blocs v6, pas d'un passage sur l'écran servi.
- Les réglages [+] issus du moteur existent dans la documentation amont ; la version clonée dans l'application ne les expose pas tous à sa passerelle — à prouver un par une avant de maquetter.
- Les menus ChatGPT et Claude ont été relevés dans des articles de 2026, pas dans les applications.
- Sous-menu de Hermes : 11 sous-sections, à remesurer à l'écran (la mesure de la v6 porte sur 12 entrées du rail, pas sur un sous-menu).
