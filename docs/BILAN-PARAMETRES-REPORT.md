# Bilan — la maquette des Paramètres dans l'application

Fait le 27/12/2026. Le travail a duré deux jours (26/12 et 27/12).

Deux mots pour se repérer :

- L'**aperçu** est la maquette, visible à l'adresse `/parametres-apercu`.
- Le **moteur** est Hermes, la partie qui réfléchit. Ses réglages sont les siens ; l'application les montre et les change, un par un, quand tu agis à l'écran.

## L'essentiel

- **Fini** : les six chantiers. Chaque entrée des Paramètres a été redessinée, avec les vraies données.
- **Vérifié** : cinq lectures indépendantes, puis correction de tout ce qu'elles ont trouvé de réel.
- **Reste** : sept points de l'aperçu non reportés, chacun avec sa raison ; quatre questions pour toi.
- **Abandonné** : quatre idées de l'aperçu, par décision.
- **Le moteur** : la vérification n'a rien écrit chez lui. Ses réglages ne changent que quand tu agis à l'écran.

Depuis le report, pour une entrée reportée, c'est **l'application qui fait foi**. L'aperçu reste la référence de design.

## Ce qui est fini — ce que tu vois à l'écran

Le menu de gauche se lit maintenant dans cet ordre :
Hermes · Skills · Providers · Tools & extensions · Conversations · Presets · Modes · Appearance · General · Data & Privacy · System.

1. **Hermes** — dix blocs repliables, un seul ouvert à la fois. Fermé, chaque bloc annonce sa valeur (exemple : « Limits — No cap · warn only »). Les blocs : Model, Instructions, Memory & context, Capabilities, Permissions, Limits, Privacy, Automation, Profiles, Engine. Chaque geste écrit chez le moteur, puis relit : l'écran montre toujours ce que le moteur a vraiment.
2. **Skills** — en page entière. « Skill catalog » remplace « Upload ». Les skills livrés avec Hermes s'appellent « Built-in ».
3. **Providers** — en page entière. Le bouton dit « Add provider or service ».
4. **Tools & extensions** — trois blocs (MCP servers, Plugins, Hooks) et trois liens vers l'endroit où le réglage vit vraiment.
5. **Conversations** — quatre groupes : Working folder, New conversations, History, Models & prompts. Ce dernier porte deux liens : « Mode instructions » vers Modes, « Complete presets » vers Presets.
6. **Presets** — l'ancienne entrée « Profiles » de l'application.
7. **Modes** — une carte par mode. L'ancienne carte « General » a déménagé ligne par ligne.
8. **Appearance** — Theme ; In the conversation (Steps in the conversation, Models in the steps, Show reasoning, Context gauge) ; Columns.
9. **General** — Notifications (End-of-response sound, Flash the tab title when a response ends) et Keyboard shortcuts.
10. **Data & Privacy** — l'ancienne « Storage » : les documents générés. Un lien « Privacy settings » mène à Hermes › Privacy.
11. **System** — non touché par ce report.

Et, par-dessus :

- **La loupe** : un champ « Search settings » sous la marque du menu (à partir de 1100 px de large ; caché sur un téléphone). Il trouve une entrée, un bloc de Hermes ou un réglage. Il mène à l'écran qui porte le réglage. Les anciens noms (« Storage », « Chat modes ») se cherchent encore, sans jamais s'afficher. Échap ferme d'abord la liste, puis seulement les Paramètres.
- **Sur téléphone** : les filtres de Skills et de Providers deviennent des menus compacts.

## Ce qui a été vérifié

Cinq lectures indépendantes, en lecture seule : le code, la trace des anciens noms, l'écran servi en vrais clics (ordinateur et téléphone), les chemins « moteur éteint » et la sécurité, les documents face à la vérité.

Elles ont trouvé huit défauts réels. Tous sont corrigés, puis revus à l'écran :

1. La loupe menait deux réglages au mauvais endroit (le mode de départ, l'affichage des étapes).
2. Depuis Hermes, la loupe n'ouvrait pas le bloc demandé.
3. Échap dans le champ de la loupe fermait tous les Paramètres.
4. « Favorites and prompts » promettait des favoris qui vivent ailleurs (dans le choix de modèle du chat).
5. Skills et Providers affichaient « 0 » et « aucun » quand la liste n'avait pas pu être lue.
6. La note de « Working folder » disait « aucun dossier » quand le service ne répondait pas.
7. Data & Privacy portait un titre sans lien vers Privacy.
8. Trois valeurs de Modes ne servaient plus ; un mot de l'aperçu (« Search settings ») n'était pas repris ; un script de contrôle cherchait un ancien nom.

Tous les contrôles automatiques passent. L'écran a été mesuré après chaque correction, sans erreur.

## Ce qui reste — non reporté, et pourquoi

1. **« Restore » sur un écart** (revenir à la valeur d'origine) : l'origine vit dans le code du moteur, pas dans une table lisible par l'application. Le premier pas serait un relevé des valeurs d'origine, sans rien écrire.
2. **L'éclair d'une seconde sur la ligne où la loupe t'emmène** : la loupe ouvre le bloc, pas encore la ligne.
3. **« Voice »** (le 4e lien de Tools & extensions) **et les plis de Conversations sans réglage réel** : Composer, Voice, During a turn, Documents, Usage statistics. L'application n'a pas ces réglages ; rien de faux n'est dessiné.
4. **« Export or delete » et « Public links »** : exporter et supprimer vivent déjà dans le menu d'une conversation.
5. **Les titres déduits des modes** de l'aperçu : les cartes réelles montrent déjà la valeur sous chaque ligne.
6. **« External » garde son nom** : l'aperçu dit « By project », mais l'application n'a pas de lien entre un skill et un projet. Ce nom mentirait.
7. **Des détails de l'aperçu sans source** : « Asks before the first run », « Repositories & servers » comme titre, le point « une clé manque » du menu, « Approval requests in the conversation ».

## Ce qui est abandonné — par décision

1. **« Goals & reminders »** : c'est une conversation, pas un réglage.
2. **« Use » sur un profil du moteur** : un profil se choisit, il ne s'applique pas d'ici.
3. **Les réglages d'expert** : retirés le 26/12.
4. **« Auto-approval »** : reste dans l'aperçu, plus dans l'application.

## Quatre questions pour toi

1. **Envoyer sur GitHub ?** 240 changements sont enregistrés sur ton ordinateur seulement. Rien n'a été envoyé.
2. **La croix des pages entières.** Skills et Providers n'ont pas de « × » visible : Échap ou « ‹ Retour » les ferment. Garder ainsi, ou ajouter une croix ?
3. **L'entrée ouverte par défaut.** Aujourd'hui les Paramètres s'ouvrent sur General. Veux-tu Hermes ?
4. **La croix sur téléphone.** Une lecture a vu le « × » du dialogue passer sur la rangée d'onglets (à confirmer sur une capture). Corriger ?

À aligner sur ton avis, plus petit : l'aperçu garde « 4 links » et « Asks before the first run » que l'application ne dit pas ; le lanceur (System) est encore en français ; deux mots français restent hors Paramètres (« Afficher la sidebar », « Réponse prête »).

## Vu en passant, hors de ce travail

- La ligne « Model » annonce un modèle différent de celui du fichier de configuration du moteur.
- La carte du moteur propose une mise à jour (Hermes 1.1.1). Rien n'a été lancé : la mise à jour touche le lien avec l'application, la décision t'appartient.
- Juste après une relance, le moteur dit « 0 skill », puis « 60 skills » une demi-heure plus tard.
- Les notes de version de la carte du moteur s'affichent avec leurs marques d'écriture brutes.
- L'affichage de Tools & extensions « moteur éteint » n'a jamais été mesuré moteur éteint.

## Ce que ce travail n'a pas touché

- **Le moteur** : rien n'a été écrit chez lui pendant la vérification. Son fichier de configuration n'a pas bougé depuis le 26/12 à 23 h 23.
- **Le menu de gauche de l'application**, ses entrées, et le chat : hors du report.
- **GitHub** : rien d'envoyé.

Le détail jour par jour, avec les mesures avant et après, est dans `design/parametres-v7/DESIGN-EPURE.md`, sections 78 à 88.
