# Les sections, une par une — comment l'interface est pensée (08/12/2026)

But de ce fichier : montrer la pensée d'interface section par section, en mots simples.
Rien n'est dessiné ici. Les captures et la maquette restent `design/parametres-v6/05-trois-familles.html`.

## Ce que j'ai lu pour cette passe

- skills `impeccable` (mode Operate : l'interface d'un outil se juge à la familiarité, pas à l'originalité)
  et `settings-menu-architecture` (le sujet décide du rangement, jamais le mécanisme).
- Apple HIG : settings, toggles, pop-up buttons, disclosure controls, text fields, layout.
- Google Material 3 : Lists, Breakpoints. (La page Switch exige JavaScript ; non lue.)

Ce que Material apporte, et qui me corrige :
1. **Le rail d'icônes fait 80 px chez Google.** Le nôtre en fait 208. À 900 px de large, il prend 23 % de
   l'écran. correction : le rail rétrécit à 80 px (icône seule, libellé au survol) à partir de 1200 px de
   large, et ne devient un bandeau horizontal que sous 600 px (téléphone). J'avais écrit « bandeau à 1100 » :
   c'était faux pour un écran de bureau.
2. **Une liste se lit d'un format constant** : même place pour l'icône, le texte, l'action ; items courts ;
   ordre logique. C'est la justification de « un seul signe par fonction » (bouton plein, contour, lien, lien
   qui change de section).
3. **Cinq tailles d'écran, pas une infinité.** 900 px = « expanded » chez Google : deux panneaux (rail +
   contenu), pas un écran réorganisé.

## La règle de lecture des fiches

Chaque section tient en cinq lignes :
- **Sujet** : ce qu'on vient y régler, en une phrase.
- **On voit** : la forme de l'écran en arrivant.
- **On fait** : les gestes possibles.
- **Renvois** : les liens qui mènent à un réglage qui vit ailleurs.
- **Pourquoi** : la raison de cette forme, en une phrase.

Les huit blocs de l'entrée Hermes sont détaillés à part (un bloc = un écran quand il est ouvert).

---

## 1. Hermes

Sujet : ce qui est propre au moteur, tel qu'il est livré (les clés, les skills et les raccordements vivent
dans Ajouts).
On voit : le titre, une phrase, et **huit blocs fermés**. Chaque bloc annonce son état à droite (« 18 outils
activés sur 30 », « 0 tâche · Europe/Paris », « connecté »).
On fait : ouvrir un bloc ; un seul à la fois ; il vient en haut du volet.
Renvois : aucun — cette entrée ne dépend de rien ; elle porte l'état du moteur.
Pourquoi : les huit sujets tiennent dans un écran, et l'état se lit sans ouvrir. Aujourd'hui Model est ouvert
au départ (1 275 px) : demain, tout est fermé.

### Les huit blocs

1. **Model** — quel modèle répond, à quel prix. Trois lignes de valeur en haut (modèle, effort, coût affiché),
   le tableau des tarifs, puis quatre portes (experts, auxiliaires, délégués, repli).
   Renvoi : « Fournisseurs et clés ↗ » quand aucun modèle n'existe.
2. **Instructions** — ce qu'on lui dit pour toutes les conversations. Un grand champ avec un exemple, un
   compteur, Effacer / Enregistrer ; puis la personnalité (fichier) ; puis les règles du dossier.
   Renvoi : « Dossier de travail — aucun ↗ » (le dossier vit dans Conversations).
3. **Memory & context** — ce qu'il retient. La mémoire (champ + compteur), l'apprentissage automatique
   (interrupteur), la fenêtre et le seuil du résumé (curseur).
4. **Capabilities** — ce qu'il sait faire. Deux lignes d'état, puis 30 groupes d'outils en cinq familles, un
   interrupteur par groupe.
   Renvois : « Clé Tavily ↗ », « Navigateur — z.ai ↗ », « Approbation — Demander ↗ ».
5. **Permissions** — ce qu'il a le droit de faire. Cinq lignes : approbation (Demander / Auto), demandes dans
   le fil, règles et blocs, points de retour, coffre.
6. **Automation** — ce qu'il fait tout seul. Trois lignes : tâches, objectifs, fuseau.
7. **Profiles** — d'autres Hermes, isolés. Deux lignes : les gérer, emporter/restaurer.
8. **Engine** — le moteur. Version, connexion, étapes, diagnostic.
   Renvoi : « L'application se met à jour dans System ↗ ».

## 2. Ajouts › Skills

Sujet : les procédures ajoutées (53 aujourd'hui, en 10 catégories).
On voit : le compte, puis **une seule ligne « 10 catégories, toutes actives › »** (repliée), puis Découvrir,
Créer, Mises à jour, Maintenance, Sources.
On fait : parcourir le catalogue ; ouvrir la liste des installés (un interrupteur par skill) ; vérifier les
mises à jour ; régler le curateur ; ajouter une source.
Renvois : aucun.
Pourquoi : dix lignes de statut identiques poussaient Découvrir sous le volet ; repliées, le premier écran
sert à quelque chose.

## 3. Ajouts › Connectors

Sujet : les serveurs et dépôts ajoutés.
On voit : « Ajouter un outil » (un champ, un bouton), la liste des ajouts avec leur état, puis la clé d'un
serveur et les hooks.
On fait : ajouter par nom ou adresse ; mettre à jour ; ouvrir les options ; renseigner une clé.
Renvois : « Clés des services ↗ » pour la clé ; le pied d'attente quand quelque chose attend un redémarrage.
Pourquoi : une liste courte et un ajout à un seul champ (un nom suffit à trouver).

## 4. Ajouts › Providers

Sujet : par qui il est servi, avec quelle clé.
On voit : les fournisseurs (clés masquées, modèles, état), les services (Tavily…), les chats du web (le
navigateur puis les chats), les connexions par compte, les modèles sur la machine.
On fait : ajouter un fournisseur ; tester ou remplacer une clé ; connecter un compte ; ouvrir le navigateur.
Renvois : c'est ici qu'arrivent « Clé Tavily ↗ » et « Navigateur ↗ ».
Pourquoi : l'état se lit en premier (● tout répond, ● clé refusée) ; une clé ne s'affiche jamais en clair.

## 5. Application › Conversations

Sujet : comment se comporte une conversation.
On voit : **six groupes nommés** — Barre d'envoi · Voix et saisie · Pendant un tour · Modèles et prompts ·
Dossiers et historique · Statistiques d'usage.
On fait : les interrupteurs d'affichage ; la touche Entrée ; l'envoi pendant un tour ; les presets ; le dossier
de travail ; l'archivage ; les statistiques.
Renvois : « Dossier de travail » est la cible du renvoi d'Instructions ; « Documents générés ↗ » vers
Data & Privacy ; « D'où viennent ces prix ↗ » vers Model.
Pourquoi : 22 lignes d'un trait ne se lisent pas ; six groupes nommés se parcourent.

## 6. Application › Modes

Sujet : comment chaque type de conversation se déroule.
On voit : le mode de départ, puis sept blocs (Chat, Plan, Code, Comparer, Débat, Conseil, Auto), chacun avec
sa consigne et son modèle.
On fait : choisir le mode de départ ; régler chaque mode.
Renvois : « Choisir un modèle » quand un seul modèle existe (au lieu d'un menu qui n'offre qu'un choix).
Pourquoi : le format « titre + phrase + état » sur une ligne est le plus lisible du volet ; c'est le modèle à
suivre.

## 7. Application › Appearance

Sujet : le confort de l'écran.
On voit : neuf lignes, un seul vocabulaire (interrupteur, choix court, curseur).
On fait : thème, barre latérale (largeur et masquage), police, contraste, animations.
Renvois : aucun.
Pourquoi : tout agit tout de suite ; rien n'ouvre d'écran. L'utilisateur voit l'effet en cliquant.

## 8. Application › General

Sujet : langue, démarrage, notifications, raccourcis.
On voit : quatre lignes, le groupe Notifications, les raccourcis, les fonctions en essai.
On fait : langue de l'écran ; démarrer avec Windows ; les alertes ; voir les raccourcis.
Renvois : « La langue des réponses se règle dans Instructions ↗ » — changer la langue des écrans ne change
pas celle de l'assistant.
Pourquoi : rien de technique ; huit lignes. L'anglais arrivera avec la traduction, pas avant.

## 9. Application › Data & Privacy

Sujet : où sont les données, qui les voit, comment les reprendre.
On voit : les documents **repliés en une ligne** (« 38 fichiers · 12 Mo · 3 projets »), puis exporter /
supprimer, les préférences de l'application, les liens publics, le partage de données.
On fait : gérer les documents ; exporter ; supprimer ; réinitialiser.
Renvois : « Ce que le diagnostic envoie ↗ » vers Engine ; c'est ici la maison des documents générés.
Pourquoi : un gestionnaire de fichiers n'est pas un réglage ; il s'ouvre quand on le demande.

## 10. Application › System

Sujet : l'état de l'application et sa mise à jour.
On voit : la mise à jour de l'application, l'historique, le dernier démarrage.
On fait : mettre à jour l'application ; vérifier ; ouvrir les étapes.
Renvois : « Le moteur se met à jour dans Engine ↗ ».
Pourquoi : une seule action principale ; le reste est de l'état. La carte « Hermes » disparaît d'ici (le
moteur s'appelle Engine, et Hermes est déjà le nom de la première entrée du rail).

---

## Les quatre signes (à tenir partout)

1. **Bouton plein** : l'action principale de l'écran. Une seule par écran (Mettre à jour, Enregistrer,
   Ajouter).
2. **Bouton contour** : agit tout de suite, sans ouvrir d'écran (Vérifier maintenant, Ouvrir le navigateur).
3. **Lien discret** : ouvre un écran sur place (Réglages, Gérer, Détails, Choisir).
4. **Lien avec « ↗ »** : change de section (renvoi). Après le saut, « Retour à Model » reste dix secondes.

## Ce qui reste

Le dessin : appliquer ces fiches à la maquette, section par section, puis les quatre états (moteur éteint,
liste vide, erreur, premier démarrage) et les deux états d'un renvoi (ligne clignotée, bouton Retour).
