# Lexique des Paramètres en anglais (FR → EN)

Décision du 18/12/2026 : l'interface des Paramètres passe en anglais, termes d'Hermes gardés,
anglais courant et jargon IA là où il faut. Mécanisme retenu : remplacement sur place, anglais
seul (pas de dictionnaire ni de bouton de langue).

État :

- Maquette `/parametres-apercu` : traduite le 18/12 (10 fichiers, environ 800 textes).
- Panneau réel `src/components/settings/`, registre `src/lib/settings.ts`, messages du service
  `handlers/settings-system.ts`, renvois « Paramètres → … » hors Paramètres : à suivre, lot par lot.
- Reste de l'application (chat, sidebar, projets) : en français, décision à part.

Ce fichier dit comment écrire un texte d'écran anglais et retient un mot par concept. La
procédure complète (inventaire, ordre des lots, pièges) vit dans la skill `hermes-web` :
`references/interface-en-anglais.md`.

## Règles d'écriture

1. Anglais courant de ChatGPT et Claude, deuxième personne « you », phrases courtes.
2. Casse de phrase : « Chat modes », « Show reasoning » — jamais « Chat Modes ». La marque et
   les noms propres gardent leur majuscule (Hermes, Windows, Markdown, Tavily, OpenRouter, Z.AI).
3. Un bouton est un verbe : « Create », « Check now », « Update all ». Une erreur dit ce qui a
   échoué, puis quoi faire.
4. Jargon IA tel quel : token, turn, prompt, reasoning, context window, subagent, fallback, preset.
5. Mot d'Hermes d'origine en cas de doute (son application de bureau est en anglais :
   `apps/desktop/src/i18n/en.ts` dans le moteur cloné) : Composer, Context & compression,
   Approvals, Checkpoints, Scheduled jobs, Advanced, Auxiliary models, Fallback models.
6. Un concept = un seul mot, partout. Pas de variation pour le style.
7. Les identifiants ne changent jamais : `id`, clés, ancres (`h-…`), ids d'écran, slugs, noms de
   modèle. Les commentaires de code et les documents restent en français.
8. Apostrophe droite (`isn't`), pas de guillemets français « » à l'écran, pas d'espace avant %
   ni avant une unité (« 14px », « 19% »). Nombre à l'anglaise : `0.30`, `1,234`, `7.4 MB`.
9. Points de suspension « … ». Séparateur de chemin dans un renvoi : « › » (Settings › System).

## Familles et entrées du rail

Paramètres → Settings · Ajouts → Add-ons · Hermes / Application inchangés.
Entrées déjà anglaises, inchangées : Model, Instructions, Memory & context, Capabilities,
Permissions, Automation, Profiles, Engine, Skills, Connectors, Providers, Conversations, Modes,
Appearance, General, Data & Privacy, System.

## Mots qui reviennent

| Français | Anglais |
| --- | --- |
| réglage / réglages | setting / settings |
| rétablir / réinitialiser / annuler | Restore / Reset / Cancel |
| enregistrer / effacer / vérifier | Save / Clear / Check |
| modèle principal / auxiliaire / de repli | Main model / Auxiliary model / Fallback model |
| modèle de conversation | Main model |
| modèles favoris | Favorite models |
| effort de raisonnement (désactivé, léger, moyen, élevé) | Reasoning effort (Off, Low, Medium, High) |
| paramètres experts / avancé | Advanced parameters / Advanced |
| agents délégués | Subagents |
| jeu de réglages | Preset |
| bibliothèque de prompts | Prompt library |
| consigne / instructions personnalisées | instructions / Custom instructions |
| résumé automatique / seuil du résumé | Automatic compression / Compression threshold |
| fenêtre du modèle | Context window |
| mémoire / apprentissage automatique | Memory / Automatic learning |
| approbation (des commandes, automatique) | (Command) approval, Auto-approval |
| règles et blocs / points de retour / connexions enregistrées | Rules & blocklist / Checkpoints / Saved logins |
| tâches planifiées / objectifs et rappels / fuseau horaire | Scheduled jobs / Goals & reminders / Time zone |
| autres Hermes / emporter ou restaurer | Agent profiles / Import & export |
| moteur / passerelle | engine / gateway |
| version, mise à jour du moteur / connexion / étapes | Engine version, Engine update / Engine connection / Engine steps |
| barre d'envoi | Composer |
| touche Entrée / raccourci clavier | Enter key / Keyboard shortcut |
| tour / étape / réponse / jeton | turn / step / response / token |
| dossier de travail / emplacement / règles du dossier | Working folder / Folder location / Folder rules (AGENTS.md) |
| projet de la première conversation | Project for the first conversation |
| conversation éphémère / ordre des conversations | Ephemeral conversations / Conversation order |
| archivage automatique / délai d'archivage | Automatic archiving / Archive after |
| historique / période | History / Period |
| thème / police et taille / contraste renforcé | Theme / Fonts & size / Increased contrast |
| afficher le raisonnement | Show reasoning |
| colonne des conversations | Conversations column |
| verbosité des outils | Tool verbosity |
| langue de l'interface / démarrage | Interface language / Startup |
| lancer avec Windows | Launch with Windows |
| son de fin de réponse / fenêtre clignotante / alertes | End-of-response sound / Flashing window / Update alerts |
| fonctions en essai | Experimental features |
| palette de commande / volet | command palette / panel |
| vos données / documents générés / épinglés | Your data / Generated documents / Pinned |
| versions dépassées / nettoyage | Outdated versions / clean up |
| préférences de l'application / export / import | App preferences / Export / Import |
| partage de diagnostic et télémétrie / envoyer un diagnostic | Diagnostics and telemetry sharing / Send diagnostics |
| version installée / à jour / mise à jour disponible | Installed version / Up to date / Update available |
| vérification automatique / fréquence / historique des mises à jour | Automatic check / Check frequency / Update history |
| dernier démarrage / service de chat / fichiers de clés | Last startup / Chat service / Key files |
| skill : créer, décrire, intégré, importé, par projet | Create a skill, Describe the skill, Built-in, Imported, By project |
| sujet d'un skill / tous les sujets | Topic / All topics |
| registre des modifications de skills | Skill change log |
| skills modifiés par vous / jours avant d'être périmé | Skills modified by you / Days before stale |
| vérifier maintenant / tout mettre à jour / exécuter maintenant | Check now / Update all / Run now |
| fournisseur / clé / compte | provider / key / account |
| première disponible / la moins utilisée / tournante | First available / Least used / Round robin |
| clés des services / chats du web / modèles locaux | Service keys / Web chats / Local models |
| navigateur de pilotage | Automation browser |
| à venir / connecté / à reconnecter / en attente | Coming soon / Connected / Needs reconnecting / Pending |
| actif / arrêté / prêt | Active / Stopped / Ready |
| rechercher un réglage / résultat / aucun résultat | Search settings / result / No results |
| réglages modifiés | Changed settings |
| aperçu de conception / état de l'aperçu | Design preview / Preview state |

## Écrits à la main dans la page Hermes

Modèle de conversation → Main model · Coût affiché sous les réponses → Cost shown under
responses · Tarifs → Pricing · Ajouter un modèle → Add a model · Température → Temperature ·
Plafond de réponse → Max response tokens · Graine → Seed · Titre de la conversation → Conversation
title · Description des images → Image description · Revue → Review · Curateur des skills → Skill
curator · Modèle des agents → Agent model · Agents en parallèle → Parallel agents · Niveaux sous
Hermes → Levels below Hermes · Délai par agent → Timeout per agent · Personnalité et ton →
Personality & style · Règles du dossier (Instructions) → Project instructions · Recherche web →
Web search · Analyse d'images → Image analysis · Génération d'images → Image generation ·
Navigateur → Browser · Terminal et fichiers → Terminal & files · Demandes du moteur dans le fil →
Engine requests in the conversation

## Choix de nom à confirmer par l'utilisateur

Ces lignes n'avaient pas de source dans le Hermes d'origine. Le choix fait est écrit ; il se
corrige ici et à l'écran en un lot.

- Délai d'archivage → « Archive after » (littéral : Archiving delay).
- Récents → « Recent » (option de l'ordre des conversations).
- Objectifs et rappels → « Goals & reminders » (le mot du moteur, « Loops & heartbeats », est du jargon).
- Navigateur de pilotage → « Automation browser ».
- Sujet d'un skill → « Topic » (le Hermes d'origine dit « Category »).
- Étapes du moteur → « Engine steps ».
- Apprentissage automatique → « Automatic learning ».
- Code du soir (nom d'un exemple) → « Evening code ».
