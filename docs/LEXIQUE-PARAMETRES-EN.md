# Lexique des Paramètres en anglais (FR → EN)

Décision du 18/12/2026 : l'interface des Paramètres passe en anglais, termes d'Hermes gardés,
anglais courant et jargon IA là où il faut. Mécanisme retenu : remplacement sur place, anglais
seul (pas de dictionnaire ni de bouton de langue).

État :

- Maquette `/parametres-apercu` : traduite le 18/12 (10 fichiers, environ 800 textes).
- Panneau réel `src/components/settings/` (36 fichiers), registre `src/lib/settings.ts`, messages du
  service `handlers/settings-system.ts`, renvois « Settings → … » hors Paramètres, hooks et
  composants voisins (`lib/modes.ts` champs affichés, `lib/profiles.ts`, `shared/model-choice-list`,
  `use-skills`, `use-providers`, `use-webchat`, `use-comptes`) : traduits le 18/12.
- Ce qui reste en français, par décision : le contenu (prompts enregistrés dans la bibliothèque,
  consignes système de `lib/modes.ts`, textes des skills), et le reste de l'application (chat,
  barre latérale, projets) jusqu'à une décision à part.
- Rail du panneau réel (ordre de la maquette depuis le 26/12, 422 ; « Models » absorbée le 26/12, 430 ; l'ordre de l'aperçu depuis le 27/12, 450 — plus « Presets », que l'app garde) : Settings · Hermes — ADD-ONS : Skills ·
  Providers · Tools & extensions — APPLICATION : Conversations · Presets (ex « Profiles »,
  27/12) · Modes (ex « Chat modes », 27/12) · Appearance · General (ex « Interface ») · Data & Privacy (ex « Storage », 27/12) · System. Le premier groupe ne porte pas de nom, comme sur la maquette ;
  « Models » vit dans Hermes › Model depuis le 26/12 ; « Profiles » — les profils du moteur — vit dans Hermes depuis le 27/12, et l'ancienne entrée « Profiles » de l'app (des lots de réglages du chat, `lib/profiles.ts`) s'appelle « Presets ». La bibliothèque d'Hermes › Instructions dit « prompt » (« New prompt », « Prompt name », « Delete the prompt ») : « preset » ne désigne plus que ces lots. Le bouton ⚙ de l'en-tête
  dit « Open Settings » ; le rail porte « Settings sections ».
- Effet visible assumé : les noms et descriptions des modes et des voix viennent de `lib/modes.ts`,
  source commune au volet et au sélecteur de mode du chat ; la liste de choix de modèle partagée dit
  « Main model ». Le renvoi de `hermes-section` cite « Compacter », libellé actuel de la jauge du
  chat : à reprendre quand le chat passe en anglais.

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

Paramètres → Settings · Ajouts → Add-ons (étiquette du rail et du menu mobile depuis le 409 ; « Upload » était le geste du 321 et ne nomme plus une famille ; la note de renvoi « missing add-on » s'est effacée depuis le 393) · Hermes / Application inchangés. Panneau réel (26/12, 422) : mêmes deux noms de famille, ADD-ONS et APPLICATION en capitales espacées au-dessus de leurs entrées, cachés sous 1100 px.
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
| personnalité et ton / SOUL.md / remettre à l'origine | Personality & style / SOUL.md / Reset to default |
| toujours autoriser / toujours refuser / sites bloqués | Always allow / Always refuse / Blocked sites |
| masquer les secrets / coffre / source | Redact secrets / vault / source |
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
| thème | Theme |
| afficher le raisonnement | Show reasoning |
| colonne des conversations (registre : Sidebar width / Sidebar hidden) | Conversations column |
| jauge de contexte (l'anneau du composeur) | Context gauge |
| ~~police et taille / contraste renforcé / animations / verbosité des outils~~ | retirés de l'écran (DESIGN-EPURE §60) : réglages sans source |
| ~~langue de l'interface / démarrage / lancer avec Windows / alertes de mise à jour / fonctions en essai~~ | retirés de l'écran (DESIGN-EPURE §61) : réglages sans source |
| son de fin de réponse / titre de l'onglet clignotant / notifications | End-of-response sound / Flash the tab title / Notifications |
| nouvelle conversation / palette de commandes / fermer le panneau, sinon arrêter la réponse en cours (touches Ctrl+Maj+O, Ctrl+K, Échap) | New conversation / Open the command palette / Close the open panel, else stop the response (keys Ctrl+Shift+O, Ctrl+K, Esc) |
| palette de commande / volet | command palette / panel |
| vos données / documents générés / épinglés | Your data / Generated documents / Pinned |
| versions dépassées / nettoyage par projet / annulation | Outdated versions / Clean up · Cleaning up… / Undo |
| ~~préférences de l'application / export / import / remise à zéro~~ | retirés de l'écran (DESIGN-EPURE §62) : réglages sans source |
| ~~partage de diagnostic et télémétrie / envoyer un diagnostic~~ | retirés de l'écran (DESIGN-EPURE §62) : réglages sans source |
| inventaire / N documents · X / Y récupérable en nettoyant | Inventory / N documents · X / Y recoverable by cleaning up |
| tous les documents générés par vos conversations, groupés par projet. Supprimez un fichier, ou nettoyez les versions dépassées d'un projet — toute suppression peut être annulée pendant 7 secondes. | Every file your conversations generated, grouped by project. Delete one file, or clean up a project's outdated versions — every deletion can be undone for 7 seconds. |
| hors projet / depuis « conversation » / supprimer nom v1 | No project / from “conversation” / Delete name v1 |
| « nom » (v1) supprimé — X libérés — l'annulation reste possible pendant 7 secondes. / rien à nettoyer dans « projet » / aucune version — ce projet a été entièrement nettoyé. | "name" (v1) deleted — X freed — undo is available for 7 seconds. / Nothing to clean up in "project" / No versions — this project was fully cleaned up. |
| ✓ N fichiers supprimés · X libérés (mesuré) | ✓ N files deleted · X freed (measured) |
| pas encore de documents / conversation exportée / conversation supprimée / plus aucune conversation à supprimer | No documents yet / Conversation exported. / Conversation deleted. / No conversation left to delete. |
| liens publics / depuis l'en-tête d'une conversation / format | Public links / From a conversation's header / Format (Markdown · JSON · PDF) |
| page Data & Privacy du panneau réel | Data & Privacy — l'ancienne « Storage » (450) est un alias cherché par la loupe, jamais montré |
| à jour / mise à jour disponible / mise à jour installée | Up to date / Update available / Update installed |
| ~~vérification automatique / fréquence / historique des mises à jour~~ | retirés de l'écran (DESIGN-EPURE §63) : réglages sans source — la vérification des 6 h est celle du moteur (Hermes › Engine) |
| dernier démarrage / tout est allumé / en cours / interrompu | Last startup / All on / In progress / Interrupted |
| contrôles du lanceur : Git (dans le dossier) / Python portable / pip / runtime de l'interface / passerelle / droits d'écriture / espace disque | Git (in the folder) / Portable Python (in the folder) / pip (in the portable) / Interface runtime (bun) / Gateway (caddy) / Write permission on the folder / Disk space |
| agent Hermes certifié / contrôles qui répondent | Hermes agent: certified / Checks responding: 4/4 |
| recharger la page / dernière vérification | Reload the page / Last check |
| ce qui est nouveau / 4 changements à installer / 4 changements installés aujourd'hui à 09:13 / 4 changements dans cette version | What's new / 4 changes to install / 4 changes installed today at 09:13 / 4 changes in this version |
| historique des mises à jour / 1 mise à jour / 2 mises à jour | Update history / 1 update / 2 updates |
| une ligne par changement que cette mise à jour apporte, la plus ancienne d'abord / chaque mise à jour que le petit programme a installée sur cette machine | One line per change this update brings, oldest first. / Each update the little program installed on this machine. |
| mise à jour installée — vos modifications locales ont été mises de côté, changements non consignés / mise à jour installée — 4 changements, voir Ce qui est nouveau | Update installed — your local changes were set aside, changes not recorded / Update installed — 4 changes, see What's new |
| mettre à jour Hermes / vérifier de nouveau / vérification en cours / vérification lancée | Update Hermes / Check again / Checking… / Check started |
| mise à jour disponible / mise à jour en cours / à jour / retour arrière en cours / reconnexion | Update available / Updating… / Up to date / Rolling back… / Reconnecting |
| la version actuelle est mise de côté avant toute modification : le retour arrière restera possible. | The current version is set aside before any change: the rollback will stay possible. |
| Version 1.0.8, vérifiée aujourd'hui à 09:37. La version précédente (0.23.6) reste en réserve : revenir en arrière si besoin. | Version 1.0.8, checked today at 09:37. The previous version (0.23.6) stays in reserve: roll back if needed. |
| le programme Hermes n'est plus joignable. Rien n'est perdu — la reconnexion est automatique. / Hermes gère sa propre mise à jour — les étapes sont ci-dessous, rien à faire. / Retour à la version précédente — la procédure officielle de Hermes, étapes ci-dessous. | The Hermes program can't be reached anymore. Nothing is lost — reconnection is automatic. / Hermes is handling its own update — the steps are below, nothing for you to do. / Rolling back to the previous version — Hermes's official procedure, steps below. |
| Demande envoyée / Sauvegarde / Mise à jour / Contrôle — et pour le retour : Demande envoyée / Arrêt / Restauration des fichiers / Contrôle | Request sent / Backup / Update / Check — and for the rollback: Request sent / Stop / Restore files / Check |
| mise à jour demandée — la version actuelle est d'abord mise de côté (sauvegarde complète). / Hermes s'arrête proprement (son travail est sauvegardé)… / la sauvegarde est la partie la plus longue : 14 minutes sur cette machine (1,9 Go, 23 nov.) — rejouée ici en quelques secondes. / Hermes a installé la nouvelle version — contrôle de la liaison maintenant (jusqu'à 2 minutes)… / contrôle réussi — l'application parle à Hermes. | Update requested — the current version is set aside first (full backup). / Shutting Hermes down gracefully (its work is saved)… / The backup is the longest part: 14 minutes on this machine (1.9 GB, Nov 23) — replayed here in seconds. / Hermes installed the new version — checking the link now (up to 2 minutes)… / Check passed — the app is talking to Hermes. |
| retour arrière demandé — la procédure officielle de Hermes, étape par étape. / restauration des fichiers de la version précédente… / relancez Hermes comme d'habitude — le contrôle suivra de lui-même (jusqu'à 2 minutes). / le retour arrière est fait — Hermes est revenu à la version précédente. | Rollback requested — Hermes's official procedure, step by step. / Restoring the previous version's files… / Relaunch Hermes as usual — the check will follow on its own (up to 2 minutes). / The rollback is done — Hermes is back on the previous version. |
| ce qui est nouveau dans 1.0.8 / paru le 19 décembre 2026 / liste complète (+23) / replier la liste / voir sur GitHub | What's new in 1.0.8 / Released December 19, 2026 / Full list (+23) / Collapse the list / View on GitHub → |
| étapes du fil : demande envoyée / téléchargement / installation / contrôle | Request sent / Download / Install / Check |
| mise à jour en cours / fermeture de l'application en douceur / recherche de la nouvelle version / nouvelle version téléchargée / code de l'interface modifié — reconstruction (1 à 3 minutes) / redémarrage de l'application / la connexion coupe et revient — c'est attendu pendant le redémarrage / tout est fait — la nouvelle version est installée | Updating… / Request sent — shutting the app down gracefully (about ten seconds)… / Looking for the new version… / New version downloaded. / The app code changed — rebuilding (1 to 3 minutes, the longest part)… / Restarting the app (the connection drops for about ten seconds, that's normal)… / The connection drops and comes back — this is expected during the restart. / All done — the new version is installed. Reload the page to see it. |
| l'histoire complète vit dans la fenêtre « Hermes Web » — ici, l'essentiel, en direct | The full story lives in the "Hermes Web" window — here, just the essentials, live. |
| skill : créer, décrire, intégré, importé, par projet | Create a skill, Describe the skill, Built-in, Imported, By project |
| sujet d'un skill / tous les sujets | Topic / All topics |
| registre des modifications de skills | Skill change log |
| skills modifiés par vous / jours avant d'être périmé | Skills modified by you / Days before stale |
| vérifier maintenant / tout mettre à jour / exécuter maintenant | Check now / Update all / Run now |
| fournisseur / clé / compte | provider / key / account |
| première disponible / la moins utilisée / tournante | First available / Least used / Round robin |
| clés des services / chats du web / modèles locaux | Services / Web chats / Local models |
| navigateur de pilotage | Automation browser |
| à venir / connecté / à reconnecter / en attente | Coming soon / Connected / Needs reconnecting / Pending |
| actif / arrêté / prêt | Active / Stopped / Ready |
| rechercher un réglage / résultat / aucun résultat | Search settings / result / No results — le panneau réel dit « Search settings » depuis (454) ; il disait « Search a setting » |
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
Navigateur → Browser · Terminal et fichiers → Terminal & files · Demandes d'approbation dans la
conversation → Approval requests in the conversation (21/12 : « chat » retiré, l'entrée dit Conversations).

## Écrans d'Hermes dessinés à la main (19/12 → 21/12, DESIGN-EPURE §43 à §56)

Un concept = un seul mot, pli, porte et écran. Les valeurs des portes se déduisent de l'état (§55) :

- Annonces des portes : 1 tâche → 1 job · en pause → paused · 1 objectif → 1 goal · 1 rappel → 1 reminder ·
  rien de planifié → None scheduled (409) · aucun dans cette conversation → None in this conversation ·
  éteint → Off · chercher et lire les pages / chercher seul → Search & read pages / Search only ·
  aucune règle → None set (409) · N règles → N rules · secrets affichés → secrets shown · par défaut / personnalisé →
  Default / Custom · mémoire vide / renseignée → None saved / Memory set (409) · 1 session trouvée / importée →
  1 session found / 1 session imported · à jour / mise à jour disponible → Up to date / Update available ·
  N réglages modifiés → N settings changed · jusqu'à N en parallèle → Up to N in parallel.
- Scheduled jobs : tâches → Jobs · aucune tâche planifiée → No scheduled jobs. · nouvelle tâche → New job ·
  nom / quand / faire → Name / When / Do · créer la tâche → Create job.
- Goals & reminders : objectif / nouvel objectif / limite de tours → Goal / New goal / Turn limit · lancer → Start ·
  effacer → Clear · actif · N tours max → Active · N turns max · aucun objectif → No goal in this conversation. ·
  rappels / nouveau rappel / rappel → Reminders / New reminder / Reminder · tous les / arrêter après / arrêter quand →
  Every / Stop after / Stop when · à son rythme → Own pace · arrêter → Stop · sans intervalle → Without an interval.
- Rules & blocklist : toujours autoriser / toujours refuser / sites bloqués → Always allow / Always refuse /
  Blocked sites · ajouter une commande autorisée / refusée, un site → Add an allowed command / Add a refused
  command / Add a blocked site · ajouter / bloquer → Add / Block · masquage des secrets / masquer les secrets →
  Secret redaction / Redact secrets.
- Saved logins : sources / coffre d'Hermes / identifiants → Sources / Hermes vault / Credentials ·
  non installé → Not installed · aucun identifiant enregistré → No saved credentials.
- Agent profiles : profils / nouveau profil / utiliser / créer → Profiles / New profile / Use / Create ·
  basculer de profil relance le moteur → Switching profiles restarts the engine.
- Import & export : archive du profil / exporter le profil / restaurer une archive / choisir un fichier… →
  Profile archive / Export profile / Restore an archive / Choose a file… · sessions d'autres agents / trouvées
  sur cette machine · 1 session / aucune session trouvée / aperçu / importer → Sessions from other agents /
  Found on this machine · 1 session / No sessions found / Preview / Import.
- Engine update : version / version installée / version précédente / revenir en arrière / vérifier une mise à
  jour / revérifier → Version / Installed version / Previous version / Roll back / Check for an update /
  Check again · revenue en arrière → Rolled back to X — the engine restarts.
- Engine connection : connexion / état / autre machine / adresse du moteur / code d'accès / connecter cette
  passerelle / déconnecter → Connection / State / Another machine / Engine address / Access code / Connect this
  gateway / Disconnect this gateway.
- Engine steps : historique / diagnostic / message de problème / copier → History / Diagnostic / Problem message / Copy.
- Terminal & files : où tournent les commandes / image / hôte / délai d'une commande → Where commands run /
  Image / Host / Command timeout · au redémarrage du moteur → applied on engine restart.
- Web search : lire les pages / clé du service → Read pages / Service key · à la prochaine conversation →
  Changes apply in the next conversation.
- Project instructions : dossiers → Folders (le chemin du dossier s'écrit sous le nom).
- Personality & style : la zone s'appelle Personality ; SOUL.md se nomme au compteur.
- Tool access (397 et 399, §69 ; noms tranchés 415, §76) : accès aux outils → Tool access · le jeu en service → Toolset in use (« Profile in use » avant 415) · l'étiquette du groupe → Toolset · les cinq familles →
  Search & read / See & create / Act on the computer / Organize / Communicate · chercher et lire des pages → Web search & read pages · rechercher dans
  les conversations passées → Past conversations · analyse / génération d'images → Image analysis / Image generation · analyse / génération de vidéo →
  Video analysis / Video generation · voix → Voice — read-aloud · pilotage de l'ordinateur → Computer use · exécution de code → Code execution ·
  connexions → Connections · tâches planifiées → Scheduled jobs · liste de tâches → To-do list · mémoire → Memory · sous-agents → Subagents · questions
  de clarification → Clarifying questions · état d'un groupe → On / Off · hors application → Not for this app · tous les jeux repliés → All toolsets (« Profiles & toolkits » avant 415) · choisi par surface, pas ici → Chosen per surface, not here. · en service → In use. · prérequis manquant → Needs an xAI key / Missing key / Needs a video-capable model / Needs a video generation provider · effet d'un interrupteur → Changes apply in the next conversation.

## Panneau réel de l'application (18/12)

Mêmes mots que la maquette pour les concepts communs. Termes propres au volet réel :

- Rail et cadres : Settings sections (aria-label du rail) · Open Settings (bouton ⚙) · Back (Retour) · Close (Fermer) · Update available · Application update available · Checks responding: N/4 (maillons) · service v1.3.0 (pied du rail, inchangé).
- Mises à jour : Up to date · Checking… · Updating… · Update installed · Check failed (pastille) · Couldn't check for updates (toast, phrase) · Check now · Check again (Revérifier) · Update Hermes · Update / Update all · Try again (Réessayer) · Reload the page · History · N steps · What's new in X · View on GitHub → · Full list (+N) · Hermes isn't responding · Hermes is installed on another machine · Engine address / Access code · Disconnect this gateway · Gateway connected / disconnected · Connection / Disconnect refused · Requesting… / Request not sent · Documents generated by Hermes →.
- Appearance (26/12, 425) : Theme · System / Light / Dark · In the conversation · Show reasoning · Context gauge · Columns · Conversations column width · N % · Conversations column hidden. Rien sous le titre, comme l'aperçu.
- Conversations (26/12, 425) : History · Conversation order · Recent / Created / Name · New conversations · Folder for first conversations · To set (required) · Until a folder is chosen, the first conversation is blocked. · Create a folder in the sidebar to start a first conversation.
- General (26/12, 425) : Notifications · End-of-response sound · Flash the tab title when a response ends · Sound and flash play when Hermes Web is in the background. · Keyboard shortcuts · New conversation · Open the command palette · Close the open panel, else stop the response. (« How this interface feels — applied as soon as you click. » et les descriptions de ligne partent avec le lot 2.)
- Models (entrée absorbée par Hermes › Model le 26/12, 430) : Who answers, who works in the background, and with how much effort. · Main model · Service model · Reasoning effort · Off / Low / Medium / High / Max · Favorite models · Model pricing · Input price / Output price · Depends on the model · No pricing set — … · Pricing not saved.
- Hermes, panneau réel (26/12, 430 et 432) : Model · Main model · For new conversations — the one in the composer stays that of the current conversation. · Reasoning effort · Auxiliary models · N tasks · same as conversation · N of N use another model · Small side tasks use the conversation model unless you choose another. · Applies to new conversations. · Conversation title / Automatic compression / Image description / Review / Skill curator / Approvals / MCP tool choice / Voice chat / Task triage / Task breakdown / Profile description (les 11 tâches du moteur, chacune avec sa note) · Subagents · N parallel · N level · No cap · Agent model · The model subagents think with. · Same as conversation · Parallel agents · How many subagents may run at once. · Levels below Hermes · How deep subagents may delegate — 1 means no sub-subagents. · Timeout per agent · A subagent that runs longer is stopped. · No cap / 30 s / 1 min / 5 min · Fallback models · None · Tried in this order when the main model fails. · Add a fallback model · Choose a model · Add · Remove X from the fallback list · Token prices · Hermes is off or did not answer — these lines are read from Hermes itself. · Setting not saved. (« Auto-approval » de l'aperçu n'est pas reporté : sans effet dans l'app.) · Instructions · Default / Custom · Memory & context · None saved · Learning off · Compression off.
- Conversations (450) : Conversations · Working folder · To set (required) · Until a folder is chosen, the first conversation is blocked. · Create a folder in the sidebar to start a first conversation. · New conversations · Mode for new conversations · History · Conversation order · Models & prompts · Favorites and prompts · Presets (lien).
- La loupe (452) : Search a setting (champ et attribut) · entry (la place d'une entrée du rail, à droite du résultat) · Hermes · Hermes › Model / Instructions / Memory & context / Capabilities / Permissions / Privacy / Limits / Automation / Profiles / Engine. Cherchables, jamais montrés : Storage, Stockage, Chat modes, Profiles.
- Appearance, In the conversation (450) : Steps in the conversation · Models in the steps (mêmes clés `hermes.modes.showFlow` / `showModels`).
- Modes (445 : « Chat modes ») : One card per mode, in picker order: voices and models, then the instructions… · Mode model · Main model · Mode instructions · added to every message as is — optional · Instructions — one per voice / role / step · Statement length · Free editing · Based on the preset "X" · Retry (étape Auto) · Leave empty — nothing is added. · Compare / Debate / Council · Skeptic / Pragmatist / Innovator / Judge / Chair / Voice A / Member A · Who's working. La carte « General » et ses trois lignes ont déménagé (450) : « Mode for new conversations » → Conversations › New conversations ; « Steps in the conversation » et « Models in the steps » → Appearance › In the conversation.
- Hermes : The agent's behavior — instructions that add to its own. · Custom instructions · inactive · Save · next turn · Memory · Empty · Automatic learning · Erase · Long conversations · Context window · 128k tokens (estimated) · Automatic compression · Compression threshold · Prompt library · New preset · « Compacter » (libellé encore français de la jauge du chat, cité tel quel).
- Skills / Providers / comptes : Manage keys · Create a skill · Updates · Maintenance · Sources · Advanced · Skill catalog (ex « Upload », 447) · SHOW · All · My skills · By project · Imported · Built-in · Topic · All topics · Origin · Official / Community · Featured · Uses · Editable by Hermes · no — locked · Engine refused — · Restoring… · Uninstall failed — · To be described. · just now / N hour(s) ago · Rate limit reached / Unreachable / Via the index · In one sentence · Last run · Paused / Resume / Pause · Key · Key label · Test · Check · Fix needed · Untested · Quota exhausted · Connector · wallet · Preparing / Waiting for authorization / Skipped / Failed / Authorization expired · Expired / Revoked / Inactive · Connection needed · Automation browser · Started / Running / Closed · Web AI chats — browser automation · Model choice.
- Aperçu — Skills (22/12 ; 409) : Skill catalog (boutons d'en-tête et d'état vide) · No skills installed. · No matching skills. · N shown · N installed · Show more · Disabled · Enabled · Skill text · SKILL.md · N lines · N characters · unsaved · Restore original · Open folder · Uninstall… · Already installed. · Describe the skill first. · Give the skill a name. · A skill with this name already exists. · Folder · Page address · N created — its card is in "My skills". · N installed — its card is in "Imported". · Built-in: it can be disabled but not removed. · Uses · never · N uses · Automatic maintenance · Days between runs · Days before archiving · Backup before each run · Skill change log · Description width in the index (characters) · Variables replaced in skills · Skill commands run on load · Timeout per skill command (s) · Profile folder · Official catalog · Engine-bundled skills · Add a source · Added · Checked just now · Update · Roll back to the previous version… · Previous version restored. · Up to date · 1 available · action required (mot du point du rail, pour les lecteurs d'écran) · takes effect in the next conversation.
- Aperçu — Providers (22/12) : Other — custom address · A provider not in this list. · On your machine — no key needed. · Continue · https required (http on this machine only). · Not installed · Local server — no key needed. · N models served by Hermes · Approve the access in the service's window. · Open the authorization window · Account / Accounts (N) · Models on this machine · Local model engine (llama.cpp) · Key tested — N models — account active. · No key needed — ready. · … added — no key needed. · Providers — action required.
- Aperçu — recherche (23/12, 385) : un seul champ — Search settings, celui du rail (« Skill name or topic » et « Search by name or description » retirés des grilles) · Search · N results · les résultats rangés par entrée, l'en-tête du groupe porte le titre de l'entrée (HERMES, SKILLS, PROVIDERS…) · une ligne : son nom, puis l'endroit où il vit sous l'entrée (« releve-des-prix · By project ») · une tuile choisie s'éclaire.
- Aperçu — recherche et point du rail (26/12, 413) : le titre d'une entrée est un résultat (Tools & extensions pour « tools ») · Hermes — action required (le point du rail d'Hermes, même mot que Skills, Providers et System) · « Open its page » ouvre la fiche du fournisseur (Tavily) quand elle existe.
- Aperçu — Tools & extensions (24/12, 387 à 393) : Tools & extensions (le panneau réel) · What Hermes can do (titre de tête de liste depuis 393, avec « 4 links » ; ses quatre lignes sont des liens vers l'entrée où le réglage vit — la place se lit à droite, flèche ↗) · Web search (lien vers l'écran Web search — « Hermes › Web search », 401) / Image analysis (lien vers l'écran Tool access — « Hermes › Tool access », 401) · Voice — dictation and read-aloud (lien vers « Conversations › Voice ») · Skills (lien vers son entrée) · 4 links · Repositories & servers (titre de l'écran ; l'étiquette de l'entrée disparaît au 391) · Add a repository or server (titre de l'entrée, même rang que « MCP servers » depuis 391) · N tools added · Add · A name (tavily) or an address (GitHub repository, https) · No repository or server yet — paste an address in the field above. · Added · Repository · Server · Waiting in Providers · Its page is waiting in Providers — add its key there. · Open its page · Enabled · Pin to this version · Pin · Pinned · Check · Nothing to report · "Check" pulls the latest repository changes. · Remove · Removed — no longer loaded on the next restart. This can't be undone. · MCP servers · First-turn wait for servers (s) · Servers connected at once (0 = unlimited) · Plugins · Update check every (hours, 0 = off) · Apply updates without asking · Third-party plugins run · In the engine process / In a separate host (registre : in_process / host) · Clone timeout (s) · Load timeout (s, 0 = none) · Plugin hook timeout (s, 0 = none) · Hooks · Accept new hook commands without asking (registre : hooks_auto_accept) · Event hooks · Event · Command · Asks before the first run · No hook yet. · Open its page — un lien vers Providers depuis 393.
- Aperçu — Limits (25/12, 403) : Agent runs · Per run · Turn limit · Time budget (seconds) · Warn before the cap · Loop guardrails · Guardrails · Warnings · Hard stop · Hard stop in unattended runs · Warn after · Stop after · Per turn · Same error · Same tool failing · No progress · Web searches · Subagents · Tool output · Sizes · Output size (chars) · Read limit (lines) · Line length (chars) · File read cap (chars) · Context files · Auto-loaded files · Context file cap (chars) · Read timeout (seconds) · Worktrees · Clean-up · Archive dirty worktrees · Archive limit (MB) · Archive retention (days) · Size budget (GB) · Missing checkout records (days) · annonces : No cap · N turns · Warn only · Hard stop on · Off · 50,000 chars · Auto · N days · Kept · pli : No cap · warn only.
- Aperçu — Privacy (25/12, 405) : Personal data · Conversations · Hide IDs from the model · Mask phone numbers in replies · Usage metrics · Metrics · Collect usage metrics · Send to Nous · Monitoring · Gateway · Gateway health export · OTLP endpoint · OTLP export · Install ID · Created on first use · Local network · Network · Reach local network addresses · Privacy settings (renvoi, Data & Privacy › Your data — place « Hermes › Privacy ») · annonces : Phone numbers masked · IDs hidden · Phone numbers shown · Off · Collected locally · Sending to Nous · Sending · Blocked · Allowed · pli : Nothing shared. Notes : One setting applied on engine restart / N settings applied on engine restart (même note que Limits).
- Aperçu — Quick commands et Checkpoints (25/12, 407) : Quick commands · Your commands · No quick commands. · New command · Name · Type · Shell command · Alias · Command · Target · Add command · Remove « X » (aria-label) · Checkpoints · Snapshots · Snapshots per folder · Store size cap (MB) · Skip files larger than (MB) · Delete old snapshots automatically · Keep snapshots for (days) · Cleanup at most every (hours) · Catch up missed runs · Preflight check · Scheduled runs may create jobs · Runs at once · in the next message (4e formule d'effet).
- Aperçu — vocabulaire (25/12, 409) : Add-ons (famille du rail et du menu mobile) · Skill catalog (titre de l'écran Skills et boutons de la grille) · Add provider or service (titre et boutons Providers ; choix Provider | Service) · Tavily · Key active · None (seul mot du vide : None scheduled · None shared · None set · None saved, puis Learning on / Learning off et Compression N% / Compression off). Le panneau réel disait encore Upload (trois endroits) et Nothing… : « Upload » est reporté (447 et 448, puis « Search settings » en 454) ; « Nothing… » reste (un refus d'enregistrement, pas un vide). — Reporté le 27/12 (447 et 448, DESIGN-EPURE §85) : Skill catalog, Add provider or service, Built-in ; « Nothing… » reste (un refus d'enregistrement, pas un vide).
- Panneau réel — mots posés après les cinq passes de vérification (27/12, 454 et 455, DESIGN-EPURE §88) : Search settings (champ de la loupe — le mot de l'aperçu) · Mode instructions (lien de Conversations › Models & prompts vers Modes) · Complete presets (lien vers Presets ; les favoris vivent dans le sélecteur de modèle du chat, la ligne n'en promet plus) · Privacy settings (lien de Data & Privacy vers Hermes › Privacy) · The service didn't respond (8 s). (la note de « Working folder » et le toast « Setting not saved » quand le service est muet — distingué de « The service rejected the value. ») · Data & Privacy (aussi le `aria-label` de la section). Échap ferme d'abord la liste de la loupe, puis seulement les Paramètres.
- Aperçu — Modes (22/12) : Main model · Custom instructions (annonce déduite) · Web AI chat · N turns · N members · N steps · Mode model · Mode instructions · Default turns (registre : Debate rounds) · Statement length (characters) · Advisor angles · Skeptic · Pragmatist · Innovator · Judge · Voice models · Voice instructions · {angle} = the advisor's stance · {tours} = the number of debate turns · Voice A · Voice B · Shared instructions · Default members (registre : Council members) · Member A…Member E · Chair · Read-only: members answer without being able to change anything — only the chair writes the final response. · Preliminary debate · Retries after failure (registre : Auto retries) · Step models · Step instructions · Steps in the conversation · Models in the steps.
- Aperçu — Appearance (22/12) : Theme · System / Light / Dark · In the conversation · Show reasoning · Steps in the conversation · Models in the steps · Context gauge · Columns · Conversations column width · N % · Conversations column hidden. Retirés (sans source, §60) : Fonts & size · Increased contrast · Animations · Timestamp before each message · Tool verbosity · Advanced.
- Data & Privacy (450 ; « Storage » reste un alias cherché, jamais montré) : Your data: the documents your conversations generate, grouped by project. · every deletion can be undone for 7 seconds · Inventory · Inventory unavailable. · Loading the inventory… · Clean up · Cleaning up… · Cleanup not confirmed · Undo / undo · Undo done · Undo not confirmed · Couldn't undo · Couldn't complete the action · Couldn't update · Couldn't delete · Undo window expired · Version pinned · Pin / Unpin · Pinned version — can't be deleted · imported repository / added server · Latest changes · Sort: size / date / name · Clear / Clear filters · Generated documents storage · Search by file name · Sort versions · Filter by type · All · No project.
- Profils : Your profiles · Create a profile · Create a profile (bouton) · Applied · Apply · Will be captured · No profiles — … · Loading profiles… · default settings · auto approval / approval on request · web on / web off · max tokens.
- Registre : Chat model · Action permissions · Per-turn web search · Applied profile · Debate rounds · Council members · Auto retries · Preliminary debate · Default voice models · Default mode models · Sidebar hidden (desktop) · Project sort order · Check for Hermes engine updates · End-of-response sound · Flash the tab title when a response ends · Hermes agent (catégorie).
- Messages du service et des hooks : Missing settings · Invalid settings · GitHub repository unreachable. · Too long (max N characters) · Update requested from the interface — waiting for the launcher… · Updating "X"… · Updating skills… · Installing "X"… · Uninstalling "X"… · Restoring "X" to its original text… · Running maintenance… · The service didn't respond. · The service didn't respond (8 s) — … · Browser settings saved — takes effect in the next turn. · Couldn't save N of M settings — the others are saved. · Automation browser started — sign in to the sites by hand, once.
- Hermes — report du 27/12, lot 2 (DESIGN-EPURE §82) : les quatre blocs et leurs lignes reprennent les mots de l'aperçu (Capabilities, Permissions, Privacy, Limits). Propres au panneau réel : Copy files before each change (l'interrupteur de « Checkpoints », pour ne pas répéter le nom de la ligne) · Hermes refuses to open the sites listed below. · Masks keys and tokens in what tools return to the model. Saved transcripts stay masked either way. · Read from Hermes — it cannot be changed from here yet. (Command approval) · Needs a key — add it under Providers. · Not in this Hermes · This version of Hermes has no such tool group. · Installation started in the background · Every tool group Hermes offers here, by family. Off means Hermes builds its next conversations without it. · They take effect after it restarts. File read cap applies at once. · Turn limit · Time budget (seconds).
- Hermes — report du 27/12, lot 3 (DESIGN-EPURE §83) : Automation, Profiles et Engine reprennent les mots de l'aperçu (Scheduled jobs, New job, Job settings, Catch up missed runs, Preflight check, Scheduled runs may create jobs, Runs at once, Time zone, Goal turn limit, Profiles, New profile, Profile archive, Export profile, Restore an archive, Sessions from other agents, Codex CLI, Claude Code). Propres au panneau réel : fermé, Automation dit « None scheduled » (rien), « N jobs » ou « N jobs · M paused » ; Profiles dit le profil servi ; Engine dit l'état de la carte (Up to date · Update available · Updating… · Rolling back… · Reconnecting · Hermes isn't responding · Hermes not detected) · No scheduled jobs. · No profile found. · No sessions found · last run OK · blocked: check its settings · In use (le profil servi — pas de « Use » : le lanceur impose default) · Create job · Job created. · Archive exported. · Profile restored. · Plain words or a cron expression — the field lists examples. A date alone (2026-12-31 09:00) runs the job once. · How many jobs may run at the same time. No cap = all of them at once. · Hermes, the engine, updates from its own block (System renvoie vers Hermes › Engine).
- Tools & extensions — report du 27/12, chantier 4 lot 1 (DESIGN-EPURE §84) : le panneau réel reprend les mots de l'aperçu (What Hermes can do, Web search, Image analysis, Skills, Add a repository or server, N tools added, MCP servers, Plugins, Hooks, leurs lignes et leurs choix), avec « 3 links » — « Voice » attend son bloc de Conversations (chantier 5). Propres au panneau réel : la place d'un lien se lit à droite (« Hermes › Capabilities », « Skills »), flèche ↗ ; fermé, « Add a repository or server » ne dit rien ; les blocs disent « 2 settings », « 6 settings », « 1 setting » ; le champ d'ajout : A name (tavily…) or an address (GitHub repository, https): Hermes finds and installs it. The key, if the service asks for one, is set on its page in "Providers". ; Off: Hermes Web asks you before a new hook is added. On: new hooks run from the next conversation without a question. ; « No hook yet. » ; la note sous « Event hooks » : A hook runs a shell command each time its event fires, in a new conversation. Hermes Web asks you before a new command is added — a terminal would ask on the first run. / You chose not to be asked: a new hook runs without a question. ; « not approved, it won't run » ; « Add » ; « Run this command? » · Hermes will run « X » each time EVENT fires, in new conversations. An approved hook keeps running without asking. · « Approve and add » / « Cancel » ; « Hook added. » · « Hook removed. ». Non retenus de l'aperçu : « Asks before the first run » (la passerelle ne demande jamais : c'est l'écran qui demande) ; « Repositories & servers » comme titre (le bloc replié est l'entrée).


## Choix de nom à confirmer par l'utilisateur

Ces lignes n'avaient pas de source dans le Hermes d'origine. Le choix fait est écrit ; il se
corrige ici et à l'écran en un lot. Depuis le 26/12 (415), les noms de « Tool access », « Limits », « Privacy » et « Quick commands » sont tranchés avec leur source (DESIGN-EPURE §76).

- Délai d'archivage → « Archive after » (littéral : Archiving delay).
- Récents → « Recent » (option de l'ordre des conversations).
- Objectifs et rappels → « Goals & reminders » (le mot du moteur, « Loops & heartbeats », est du jargon).
- Navigateur de pilotage → « Automation browser ».
- Sujet d'un skill → « Topic » (le Hermes d'origine dit « Category »).
- Étapes du moteur → « Engine steps ».
- Apprentissage automatique → « Automatic learning ».
- Code du soir (nom d'un exemple) → « Evening code ».
- « Tool access » (397) : l'accès aux outils — mot exact du Hermes d'origine (`settings.subpages.advancedTools`, `apps/desktop/src/i18n/en.ts`). Confirmé le 26/12 (415). « Profile in use » et « Profiles & toolkits » corrigés le même jour : le moteur dit « toolset » (`toolsets.py`) et « profile » est le mot des agent profiles — « Profile in use — hermes-cli » contredisait « Profiles — default » sur la même entrée. Désormais « Toolset in use » (étiquette « Toolset ») et « All toolsets ». « Not for this app » : les groupes d'une autre surface — confirmé.
- « Limits » (403) : le pli et ses cinq écrans suivent les clés du moteur — `agent.max_turns` → « Turn limit », `tool_loop_guardrails` → « Loop guardrails », `tool_output` → « Tool output », `context_file_*` → « Context files », `worktrees` → « Worktrees » ; « Agent runs », « Warn before the cap », « Hard stop in unattended runs », « Missing checkout records (days) » sont traduits des commentaires du moteur — confirmé le 26/12 (415) : l'amont dit « Agent limits » et « Output limits », le pli porte les deux.
- « Privacy » (405) : le pli, ses quatre écrans et leurs lignes suivent les clés du moteur — `privacy.redact_pii` → « Hide IDs from the model », `security.redact_phone_numbers` → « Mask phone numbers in replies », `telemetry.shared_metrics.enabled` → « Collect usage metrics », `.send` → « Send to Nous », `monitoring.gateway_health_export.enabled` → « Gateway health export », `monitoring.export.otlp.endpoint` → « OTLP endpoint », `.enabled` → « OTLP export », `security.allow_private_urls` → « Reach local network addresses » ; « Personal data », « Usage metrics », « Monitoring », « Local network », « Install ID » (« Created on first use ») et « None shared » (valeur du pli, 409 ; « Nothing shared » avant) sont des choix nouveaux — confirmés le 26/12 (415) ; « Privacy & network » de l'amont est écarté : « network » évoquerait « Engine connection ».
- « Quick commands » (407) et « Add-ons » (409) : confirmés le 26/12 (415) — le guide du moteur dit « Quick Commands » (`website/docs/user-guide/cli.md`) ; l'amont n'a pas de mot pour la famille du rail, et « Add-ons » ne se confond pas avec l'entrée « Tools & extensions ». Décision déléguée par l'utilisatrice (« prends les décisions pour moi ») : un nom dont l'amont porte le mot se tranche avec sa source au moment du lot.
- « Vocabulaire » (409) : le vide dit « None » seul — None saved, None scheduled, None shared, None set ; la famille du rail dit « Add-ons » ; Skills s'ouvre par « Skill catalog », Providers par « Add provider or service » ; « Tavily · Key active » reprend les mots de la tuile Tavily — confirmés (« go »).
