# Paramètres Hermes Web — arborescence v2 (06/12/2026)

Trois niveaux à l'écran : entrée du rail → sous-section (carte) → réglage. Titres en anglais, jargon des interfaces IA (ChatGPT, Claude, Claude Code, Hermes Desktop).

Statut de chaque réglage (relevé dans le code du 06/12/2026, sans clic sur l'écran servi) :

- [E] existe aujourd'hui dans les Paramètres.
- [P] partiel : la fonction existe mais ailleurs que dans les Paramètres (compositeur, sélecteur, en-tête), ou incomplète.
- [+] à créer.

## Hermes

Frontière : ce qui définit l'agent lui-même : son modèle, ce qu'on lui dit, ce qu'il retient, sa façon de travailler, ses garde-fous.

### Model

- [E] Main model — modèle des nouvelles conversations
- [E] Reasoning effort — effort de raisonnement
- [P] Favorite models — modèles épinglés (étoile du sélecteur)
- [E] Usage & pricing — tarifs par modèle, coût sous chaque réponse
- [P] Advanced parameters — température, plafond de jetons, graine (pliage Expert du sélecteur)
- [+] Auxiliary models — petits modèles du titre, du résumé, de la vision
- [+] Subagents — modèle et limites des agents délégués
- [+] Local models — modèles qui tournent sur la machine (llama.cpp)

### Modes

- [E] Defaults — mode de démarrage, déroulé affiché, modèles affichés
- [E] Chat — modèle et consigne
- [E] Plan — modèle et consigne
- [E] Code — modèle et consigne
- [E] Compare — voix A et B, consigne commune
- [E] Debate — tours, longueur, angles, modèles des voix, consigne
- [E] Council — membres, lecture seule, modèles des voix, consigne
- [E] Auto — débat préalable, reprises, modèles et consignes des étapes

### Instructions

- [E] Custom instructions — instructions appliquées à toutes les conversations
- [E] Prompt library — prompts prêts à appliquer à une conversation
- [+] Personality & style — personnalité et ton (SOUL.md)
- [+] Project instructions — règles propres à un dossier (AGENTS.md)

### Memory & context

- [E] Memory — apprentissage automatique, contenu, effacement
- [E] Auto-summary — résumé automatique quand la conversation approche de la limite, seuil
- [P] Context usage — fenêtre du modèle, place prise par chaque élément de la conversation

### Permissions

- [P] Approval mode — demander ou approuver automatiquement (bouton du compositeur)
- [+] Rules & blocklist — commandes autorisées ou refusées, sites bloqués, secrets masqués, écritures faites par l'agent (skills, mémoire)
- [+] Checkpoints — snapshots avant une opération risquée, retour arrière
- [+] Saved logins — coffre des mots de passe et connexions remplis par l'agent

### Presets & profiles

- [E] Presets — lots de réglages (modèle, effort, web, mode) : créer, appliquer, dupliquer
- [+] Agent profiles — instances Hermes isolées (config, skills, mémoire, sessions)
- [+] Import & export — emporter ou restaurer un profil, importer depuis Claude Code ou Codex

## Skills

Frontière : les procédures qu'Hermes charge, ajoutées de l'extérieur.

### Manage

- [+] Installed — liste, activer, désactiver, chercher — aujourd'hui un simple compte
- [+] Updates — vérifier, mettre à jour, versions modifiées, restaurer

### Add

- [+] Discover — catalogues et hubs, installer, contrôle de sécurité
- [+] Create — nouveau skill, apprendre depuis un dossier, une page ou la conversation

### Advanced

- [+] Maintenance — curateur : archivage, épinglage, périmés
- [+] Sources & bundles — dossiers externes, paquets de skills, skills intégrés

## Capabilities

Frontière : ce qu'Hermes sait faire de base, on/off.

- [P] Web search — activation, bouton Web (la clé vit dans Providers)
- [P] Vision & image generation — analyse des images, génération d'images
- [P] Voice — dictée, lecture à voix haute
- [+] Browser — pilotage du navigateur et de l'ordinateur
- [+] Terminal & files — terminal (local, Docker, SSH), lecture et écriture des fichiers
## Connectors

Frontière : ce qu'on branche sur Hermes : serveurs, dépôts, plugins.

- [E] Add connector — ajout par nom ou adresse, en tête d'entrée
- [E] MCP servers — serveurs ajoutés, activer, version épinglée, retirer
- [E] Plugins & extensions — dépôts GitHub, hooks, vérifier, mettre à jour
## Providers

Frontière : qui sert les modèles et avec quelle clé.

- [E] Model providers — fournisseurs, pool de clés, relais, adresse
- [E] Service keys — clés des services (recherche web…)
- [E] Web chats — navigateur de pilotage, réglages avancés
- [+] Accounts — connexions par compte (OAuth)
## Automation

Frontière : ce qu'Hermes fait tout seul, à heure fixe ou sur un événement.

- [+] Scheduled jobs — tâches planifiées, historique, pause
- [+] Loops & heartbeats — rappels récurrents, objectif persistant dans une session
- [+] Webhooks — déclenchement par un événement extérieur
## Conversations

Frontière : comment se comporte une conversation dans l'écran.

- [P] Composer — boutons de la barre d'envoi (web, micro), touche Entrée
- [E] Projects & folders — dossier par défaut des premières conversations, dossier de travail
- [P] History — ordre des conversations ; reprise et archivage à créer
- [+] Artifacts — ouverture automatique du panneau, prévisualisation
## Appearance

Frontière : le confort de l'écran, effet immédiat.

### Look & feel

- [E] Theme — système, clair, sombre
- [E] Layout — largeur de la colonne ; masquage (bouton de l'en-tête)
- [+] Fonts & size — police et taille du texte

### Messages

- [E] Reasoning blocks — blocs de raisonnement affichés
- [E] Context gauge — jauge de contexte autour du bouton d'envoi
- [+] Timestamps — heure devant chaque message

## General

Frontière : les réglages de l'application qui ne parlent ni d'écran ni de conversation.

- [+] Language — langue de l'interface
- [+] Startup — rouvrir la dernière conversation, lancer avec Windows
- [P] Notifications — fin de réponse, alertes de mise à jour, sons
- [P] Keyboard shortcuts — raccourcis fixes (Ctrl+K, Ctrl+Maj+O, Échap), sans panneau
- [P] Experimental features — fonctions en essai (le labo caché)
## Data & Privacy

Frontière : vos données : où elles sont, qui les voit, comment les reprendre.

- [E] Storage — documents générés, versions, épinglés, nettoyage
- [P] Export & delete — exporter une conversation (Markdown), supprimer
- [P] Shared links — liens publics créés depuis l'en-tête
- [+] Data sharing — diagnostics et télémétrie, ce que voient les fournisseurs
## System

Frontière : les deux programmes et leur état : l'application et le moteur.

### App & engine

- [E] App updates — vérification automatique, installer en direct, historique
- [E] Engine updates — version du moteur, mise à jour, retour à la version d'avant

### Diagnostics

- [P] Connection — adresse du moteur, contrôle
- [E] Startup checks — vérifications du dernier démarrage
- [P] Logs — historique des étapes du moteur (carte du moteur) ; journaux complets à créer

## Rail proposé (11 entrées, 3 groupes)

- L'agent : Hermes · Skills · Capabilities · Connectors · Providers · Automation
- L'écran : Conversations · Appearance · General
- Données & système : Data & Privacy · System

## Comptes

- 11 entrées, 41 lignes de niveau 2, 75 réglages : 31 [E], 16 [P], 28 [+].
- Hermes : 6 sous-sections, 30 réglages.
- Rapprochement avec la v1 (15 catégories, 72 sous-catégories) : aucune ligne perdue ; 6 renommées, 1 fusionnée, 6 réglages rendus explicites.

## Ce qui a changé depuis la v1

1. Section dédiée Hermes : Models, Modes, Personalization, Permissions et Profiles y entrent comme sous-sections (Model, Modes, Instructions, Memory & context, Permissions, Presets & profiles). 15 entrées → 11.
2. Rénommages : Reasoning → Reasoning effort ; Favorites → Favorite models ; Long conversations → Auto-summary ; Hermes engine → Engine updates ; Chat display → Messages (sous-section).
3. Fusions : About dans App & engine (la version figure sur chaque carte) ; Connection dans Diagnostics.
4. Réglages rendus explicites : Context usage, Reasoning blocks, Context gauge, Timestamps, Startup checks, Logs.

## Décisions de nommage

1. « Hermes » n'apparaît qu'une fois dans le menu : l'entrée. Le moteur s'appelle Engine dans System.
2. L'entrée Hermes ne garde que le fonctionnement interne de l'agent. Ce qui vient de l'extérieur a sa propre entrée : Skills, Capabilities, Connectors, Providers, Automation.
3. Models ≠ Modes : Model = quel modèle répond ; Modes = comment la conversation se déroule (Chat, Plan, Code, Compare, Debate, Council, Auto).
4. Les instructions ont quatre maisons, par portée : Custom instructions (toutes les conversations), Prompt library (une conversation), Project instructions (un dossier), l'instruction d'un mode (dans Modes).
5. Presets (les « Profils » d'aujourd'hui, des lots de réglages) ≠ Agent profiles (un Hermes séparé).
6. Conversations est l'entrée ; « Chat » reste le nom du mode ordinaire. Defaults remplace « General » dans Modes.
7. Aucun bloc Name : le code ne contient aucun réglage de renommage de l'agent.

## Hors périmètre proposé

Messageries (Telegram, Discord…), Bots (Bot Mode), Kanban, proxy de sortie et périmètre géré (parcs d'entreprise), mascottes, skins du terminal : fonctions du moteur ou du CLI, pas de cette interface de chat.

## Base de l'inventaire

- Interface : 19 composants de `src/components/settings/`, 27 clés du registre `src/lib/settings.ts`, 11 clés serveur de `SETTINGS_ALLOWED_KEYS`, 14 blocs de `design/parametres-v6/commun/blocs/`.
- Moteur : sections de `config.yaml`, commandes `/config`, `/skills`, `/tools`, `/permissions` (skill hermes-agent), pages Settings et Capabilities de Hermes Desktop, pages du Web Dashboard, système de skills, fichiers de contexte (SOUL.md, AGENTS.md).
- Jargon : menus Settings de ChatGPT et de Claude (extraits de recherche, 2026), pages de Claude Code.

## Non vérifié

- Les statuts [E] et [P] viennent de la lecture des composants et des blocs v6, pas d'un passage sur l'écran servi.
- Les réglages [+] issus du moteur existent dans la documentation amont ; la version clonée dans l'application ne les expose pas tous à sa passerelle — à prouver un par une avant de maquetter.
- Les menus ChatGPT et Claude ont été relevés dans des articles de 2026, pas dans les applications.
- Tenue du rail : 11 entrées et 3 groupes supposés tenir sans défilement d'après la mesure de la v6 (12 entrées, 5 groupes) ; à remesurer sur la maquette.
