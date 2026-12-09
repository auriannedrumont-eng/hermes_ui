# Paramètres Hermes Web — arborescence from scratch (v7, 06/12/2026)

Deux niveaux : catégories → sous-catégories. Titres en anglais, jargon des interfaces IA
(ChatGPT, Claude, Claude Code, Hermes Desktop).

Statut de chaque sous-catégorie (relevé dans le code du 06/12/2026, sans clic sur l'écran servi) :

- [E] existe aujourd'hui dans les Paramètres.
- [P] partiel : la fonction existe mais ailleurs que dans les Paramètres (compositeur, sélecteur, en-tête), ou incomplète.
- [+] à créer.

## General

- [+] Language — langue de l'interface
- [+] Startup — rouvrir la dernière conversation, lancer avec Windows
- [P] Notifications — fin de réponse, alertes de mise à jour, sons
- [P] Keyboard shortcuts — raccourcis fixes (Ctrl+K, Ctrl+Maj+O, Échap), sans panneau
- [P] Experimental features — fonctions en essai (le labo caché)

## Appearance

- [E] Theme — système, clair, sombre
- [E] Layout — largeur de la colonne ; masquage (bouton de l'en-tête)
- [E] Chat display — blocs de raisonnement, jauge de contexte
- [+] Fonts & size — police et taille du texte

## Conversations

- [P] Composer — boutons de la barre d'envoi (web, micro), touche Entrée
- [E] Projects & folders — dossier par défaut des premières conversations, dossier de travail
- [P] History — ordre des conversations ; reprise et archivage à créer
- [E] Long conversations — résumé automatique, seuil, fenêtre du modèle
- [+] Artifacts — ouverture automatique du panneau, prévisualisation

## Models

- [E] Main model — modèle des nouvelles conversations
- [E] Reasoning — effort de raisonnement
- [P] Favorites — modèles épinglés (étoile du sélecteur)
- [E] Usage & pricing — tarifs par modèle, coût sous chaque réponse
- [P] Advanced parameters — température, plafond de jetons, graine (pliage Expert du sélecteur)
- [+] Auxiliary models — modèles du titre, du résumé, de la vision
- [+] Subagents — modèle et limites des agents délégués
- [+] Local models — modèles qui tournent sur la machine (llama.cpp)

## Modes

- [E] Defaults — mode de démarrage, déroulé affiché, modèles affichés
- [E] Chat — modèle et consigne
- [E] Plan — modèle et consigne
- [E] Code — modèle et consigne
- [E] Compare — voix A et B, consigne commune
- [E] Debate — tours, longueur, angles, modèles des voix, consigne
- [E] Council — membres, lecture seule, modèles des voix, consigne
- [E] Auto — débat préalable, reprises, modèles et consignes des étapes

## Providers

- [E] Model providers — fournisseurs, pool de clés, relais, adresse
- [E] Service keys — clés des services (recherche web…)
- [E] Web chats — navigateur de pilotage, réglages avancés
- [+] Accounts — connexions par compte (OAuth)

## Personalization

- [E] Custom instructions — instructions appliquées à toutes les conversations
- [E] Prompt library — prompts prêts à appliquer à une conversation
- [+] Personality & style — personnalité (SOUL.md), style de réponse
- [+] Project instructions — règles propres à un dossier (AGENTS.md)
- [E] Memory — apprentissage automatique, contenu, effacement

## Skills

- [+] Installed — liste, activer, désactiver, chercher — aujourd'hui un simple compte
- [+] Discover — catalogues et hubs, installer, contrôle de sécurité
- [+] Updates — vérifier, mettre à jour, versions modifiées, restaurer
- [+] Create — nouveau skill, apprendre depuis un dossier, une page ou la conversation
- [+] Maintenance — curateur : archivage, épinglage, périmés
- [+] Sources & bundles — dossiers externes, paquets de skills, skills intégrés

## Connectors

- [E] MCP servers — serveurs ajoutés, activer, version épinglée, retirer
- [E] Plugins & extensions — dépôts GitHub, hooks, vérifier, mettre à jour
- [E] Add connector — ajout par nom ou adresse

## Capabilities

- [P] Web search — activation, bouton Web (la clé vit dans Providers)
- [P] Vision & image generation — analyse des images, génération d'images
- [P] Voice — dictée, lecture à voix haute
- [+] Browser — pilotage du navigateur et de l'ordinateur
- [+] Terminal & files — terminal (local, Docker, SSH), lecture et écriture des fichiers

## Permissions

- [P] Approval mode — demander ou approuver automatiquement (bouton du compositeur)
- [+] Rules & blocklist — commandes autorisées ou refusées, sites bloqués, secrets masqués
- [+] Checkpoints — snapshots avant une opération risquée, retour arrière
- [+] Saved logins — coffre des mots de passe et connexions remplis par l'agent

## Data & Privacy

- [E] Storage — documents générés, versions, épinglés, nettoyage
- [P] Export & delete — exporter une conversation (Markdown), supprimer
- [P] Shared links — liens publics créés depuis l'en-tête
- [+] Data sharing — diagnostics et télémétrie, ce que voient les fournisseurs

## Automation

- [+] Scheduled jobs — tâches planifiées, historique, pause
- [+] Loops & heartbeats — rappels récurrents, objectif persistant dans une session
- [+] Webhooks — déclenchement par un événement extérieur

## Profiles

- [E] Presets — lots de réglages (modèle, effort, web, mode) : créer, appliquer, dupliquer
- [+] Agent profiles — instances Hermes isolées (config, skills, mémoire, sessions)
- [+] Import & export — emporter ou restaurer un profil, importer depuis Claude Code ou Codex

## System

- [E] App updates — vérification automatique, installer en direct, historique
- [E] Hermes engine — version, mise à jour, retour à la version d'avant
- [P] Connection — adresse du moteur, contrôle
- [E] Diagnostics — vérifications du dernier démarrage
- [P] About — versions, licences, liens

## Comptes

- 15 catégories, 72 sous-catégories : 30 [E], 15 [P], 27 [+].

## Décisions de nommage

1. Models ≠ Modes. Models = quel modèle répond. Modes = comment la conversation se déroule (Chat, Plan, Code, Compare, Debate, Council, Auto).
2. Providers = qui sert les modèles et avec quelle clé : fournisseurs, clés de services, chats web, comptes.
3. Les instructions ont quatre maisons, par portée : Custom instructions (toutes les conversations), Prompt library (une conversation, prompt tout prêt), Project instructions (un dossier), l'instruction d'un mode (dans Modes).
4. Profiles ≠ Presets. Preset = un lot de réglages de conversation (les « Profils » d'aujourd'hui). Agent profile = un Hermes séparé (config, skills, mémoire, sessions).
5. Skills = procédures que l'agent charge (fichiers). Connectors = ce qu'on branche de l'extérieur (serveurs MCP, dépôts, plugins). Capabilities = outils intégrés, on/off (web, vision, voix, navigateur, terminal).
6. Conversations remplace « Chat » comme catégorie : « Chat » reste le nom du mode ordinaire.

## Hors périmètre proposé

Messageries (Telegram, Discord…), Bots (Bot Mode), Kanban, proxy de sortie et périmètre géré (parcs d'entreprise), mascottes, skins du terminal : fonctions du moteur ou du CLI, pas de cette interface de chat.

## Base de l'inventaire

- Interface : 19 composants de `src/components/settings/`, 27 clés du registre `src/lib/settings.ts`, 11 clés serveur de `SETTINGS_ALLOWED_KEYS`, 14 blocs de `design/parametres-v6/commun/blocs/`.
- Moteur : sections de `config.yaml`, commandes `/config`, `/skills`, `/tools`, `/permissions` (skill hermes-agent), pages Settings et Capabilities de Hermes Desktop, pages du Web Dashboard, système de skills.
- Jargon : menus Settings de ChatGPT et de Claude (extraits de recherche, 2026), pages de Claude Code.

## Non vérifié

- Les statuts [E] et [P] viennent de la lecture des composants et des blocs v6, pas d'un passage sur l'écran servi.
- Les sous-catégories [+] issues du moteur existent dans la documentation amont ; la version clonée dans l'application ne les expose pas toutes à sa passerelle — à prouver une par une avant de maquetter.
- Les menus ChatGPT et Claude ont été relevés dans des articles de 2026, pas dans les applications.