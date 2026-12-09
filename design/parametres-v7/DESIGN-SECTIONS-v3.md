# Paramètres — passe 3 : les liens entre les sections (08/12/2026)

Cette passe ajoute une chose que les deux premières avaient laissée de côté : **les renvois**.
Un renvoi, c'est un lien qui mène à un réglage qui vit ailleurs. Exemple : sur la ligne « Recherche web »,
un lien « Clé Tavily » qui ouvre l'endroit où la clé se met.
Elle règle aussi l'anglais, et les réglages qui dépendent d'un autre.

## Lecture en une page (sans jargon)

Aujourd'hui, quand un réglage a besoin d'un autre réglage placé ailleurs, l'écran l'écrit en phrase :
« La clé se règle dans Clés de services », « Nécessite un dossier de travail (Conversations) ».
Vous devez alors chercher vous-même. Quatre phrases comme ça existent, et deux boutons qui font déjà le
travail (« Gérer les clés », « Choisir un dossier »).

La passe 3 transforme ces phrases en **liens** :
- un lien qui change de section porte le nom de la section et une flèche « ↗ » ;
- il ouvre la bonne section, le bon bloc, et amène la ligne à l'écran ; la ligne clignote une seconde ;
- un bouton « Retour à Model » apparaît en haut du volet, 10 secondes ;
- il ne copie jamais le réglage : le réglage vit à un seul endroit, le lien montre sa valeur actuelle.

Deuxième ajout : un réglage qui **dépend** d'un autre (la voix de lecture quand la voix est coupée) s'affiche
en gris, avec la raison et le lien vers ce qui manque. Il ne disparaît pas (on doit voir qu'il existe).

Troisième ajout : l'anglais. L'interface n'est pas traduite. La ligne « Langue » doit donc dire la vérité
aujourd'hui, et l'anglais devient un chantier de traduction, pas une option dans un menu.

## 1. Ce qui existe déjà (mesuré)

Phrases qui renvoient ailleurs (4) :
1. « Conversations › … Documents générés » — aucun renvoi, mais le même objet vit dans Data & Privacy.
2. « Instructions › Règles du dossier » : « Nécessite un dossier de travail (Conversations) » + bouton
   « Choisir un dossier ». Le bouton choisit un dossier sur le disque ; il ne mène pas à la ligne
   « Dossier de travail ».
3. « Capabilities › Recherche web » : « Gérer les clés » ouvre Providers, mais à son début, pas sur Tavily.
4. « Engine › Partage de diagnostic » : « ● autorisé par Partage de données » — une pastille qui explique une
   dépendance, sans lien.
5. « Connectors › ajout d'un outil » : « La clé, s'il en faut une, se règle dans Clés de services » — une
   phrase, pas un lien.
6. « General › Langue » : aucune phrase n'explique que la langue des réponses n'est pas celle de l'interface.
7. La carte « Hermes est éteint » ([HERMES_OFFLINE]) doit ouvrir Hermes › Engine (décidé, non fait).

Boutons qui font déjà un renvoi (3) : « Gérer les clés » (Capabilities → Providers), « Choisir un dossier »
(Instructions), « Ouvrir » (coffre), « Ouvrir » (documents).

## 2. Les règles du renvoi (sept)

R1. **Le lien dit le nom de ce qu'il ouvre.** « Dossier de travail », « Clé Tavily », « Étapes du moteur ».
    Jamais « ici », « plus », « détails ».
R2. **Il va à la ligne, pas au début de la section.** Même mécanisme que la recherche : ouvrir l'entrée,
    ouvrir le bloc, amener la ligne à l'écran, la faire clignoter une seconde.
R3. **Il y a un retour.** Après un saut, un bouton discret « Retour à Model » reste 10 secondes.
R4. **Il ne duplique pas.** Le réglage vit dans une seule section ; le lien montre sa valeur actuelle
    (« Dossier de travail — aucun — Choisir »). Un renvoi sans valeur oblige à sauter pour savoir : c'est un
    demi-lien.
R5. **Même nom aux deux bouts.** « Presets » ici et « Presets » là-bas. Jamais de synonyme.
R6. **Il peut traverser les familles.** Hermes vers Ajouts, Application vers Hermes : c'est permis, et le rail
    montre qu'on a changé de famille.
R7. **Il s'écrit avec une flèche « ↗ » et un fond discret**, parce qu'il change d'écran. Un bouton « Gérer »
    ouvre un écran sur place ; un renvoi change de section. Deux comportements, deux signes.

## 3. La liste des renvois (16)

| # | D'où | Vers | Ce que le lien montre |
|---|---|---|---|
| 1 | Hermes › Model, aucun modèle choisi | Ajouts › Providers | « Aucun modèle — choisir un fournisseur ↗ » |
| 2 | Hermes › Model, ligne « Modèle de conversation » | Ajouts › Providers | « Clés et fournisseurs ↗ » (état : 3 fournisseurs) |
| 3 | Hermes › Instructions, « Règles du dossier » | Application › Conversations › Dossier de travail | « Dossier de travail — aucun ↗ » |
| 4 | Hermes › Capabilities, « Recherche web » | Ajouts › Providers › Tavily | « Clé Tavily — active ↗ » |
| 5 | Hermes › Capabilities, « Navigateur » | Ajouts › Providers › Chats IA du web › Navigateur de pilotage | « Navigateur — z.ai ↗ » |
| 6 | Hermes › Capabilities, « Terminal » | Hermes › Permissions › Approbation | « Approbation — Demander ↗ » |
| 7 | Hermes › Permissions, « Secrets masqués » | Hermes › Permissions › Connexions enregistrées | « Coffre — 0 identifiant ↗ » (même section, autre bloc) |
| 8 | Hermes › Engine, « Version du moteur » | Application › System | « L'application se met à jour dans System ↗ » |
| 9 | Application › System, « L'application » | Hermes › Engine | « Le moteur se met à jour dans Engine ↗ » |
| 10 | Application › System, « Documents générés » | Application › Data & Privacy › Documents | « 38 fichiers ↗ » |
| 11 | Application › System, « Dernier démarrage » | Hermes › Engine › Étapes du moteur | « Voir les étapes ↗ » |
| 12 | Ajouts › Connectors, « Clé d'un serveur » | Ajouts › Providers › Clés des services | « Clés des services — 2 ↗ » |
| 13 | Application › Conversations, « Documents générés » | Application › Data & Privacy › Documents | « 38 fichiers · 12 Mo ↗ » |
| 14 | Application › Conversations › Statistiques | Hermes › Model › Tarifs | « D'où viennent ces prix ↗ » |
| 15 | Application › Data & Privacy, « Partage de données » | Hermes › Engine › Partage de diagnostic | « Ce que le diagnostic envoie ↗ » |
| 16 | Application › General, « Langue de l'interface » | Hermes › Instructions | « La langue des réponses se règle dans Instructions ↗ » |

Plus les trois liens qui existent déjà et restent : « Gérer les clés », « Choisir un dossier », « Ouvrir » le
coffre. Plus la carte « Hermes est éteint » qui ouvre Engine (#17 de fait).

Deux règles de choix qui sont sorties de la liste :
- **un seul renvoi par sens.** Engine → System et System → Engine, oui (les deux mises à jour) ; mais pas
  quatre liens pour le même objet.
- **un renvoi ne naît que d'un besoin réel** : écrire « la clé se règle ailleurs » oblige à un lien ; un objet
  qui vit ailleurs sans qu'on ait besoin de le savoir n'en reçoit pas.

## 4. Les dépendances (un réglage en commande un autre)

Mesurées sur la maquette :
- Conversations › « Voix de lecture » : le sélecteur reste actif quand l'interrupteur de lecture est éteint.
- Conversations › « Archivage automatique » : le délai « 90 jours » reste actif quand l'archivage est éteint.
- Instructions › « Règles du dossier » : le bouton reste actif sans dossier de travail.
- Permissions › « Points de retour » : l'état « désactivés » laisse la porte active.
- Memory › « Seuil du résumé » : le curseur reste actif quand « Résumé automatique » est éteint (à vérifier).
- Skills › « Maintenance » : l'interrupteur et « Régler » vivent sur la même ligne, sans dire lequel commande
  l'autre.

Règle : le réglage qui dépend d'un autre **reste visible mais grisé**, sa description dit ce qui manque, et un
renvoi mène à ce qui manque (« Dossier de travail — aucun ↗ »). Il ne disparaît jamais : on doit voir qu'il
existe, sinon on croit qu'on l'a perdu.

## 5. Le mécanisme (une seule fonction, deux entrées)

La recherche du rail et les renvois font la même chose : **aller à un réglage**.
- chaque ligne a une identité stable (`data-reglage` existe déjà dans la maquette) ;
- un renvoi porte la cible : section + bloc + ligne ;
- la fonction : changer de section (le rail suit), ouvrir le bloc, amener la ligne, faire clignoter, poser le
  bouton « Retour » ;
- la recherche utilise la même cible ; elle compte les résultats (« 3 réglages ») et affiche son vide.
Conséquence : un seul comportement à écrire et à tester, deux façons d'y arriver.

## 6. L'anglais

L'interface n'est pas traduite : aucun fichier de langue, aucune chaîne anglaise dans le code.
Décision :
- la ligne s'appelle **« Langue de l'interface »** (pas « Langue »), et son renvoi #16 explique que la langue
  des réponses se règle dans Instructions — c'est le piège classique : on change la langue de l'écran et on
  croit avoir changé celle de l'assistant ;
- aujourd'hui elle affiche « Français » comme une valeur, avec la phrase « L'anglais arrive avec la
  traduction » ;
- quand la traduction existe, la valeur devient un choix à deux : Français / English, appliqué tout de suite ;
- le chantier « traduction » est séparé : relever tous les textes de l'interface, les sortir du code, en faire
  une version anglaise, vérifier les écrans dans les deux langues. C'est un travail, pas un réglage.

## 7. Ce que la passe 3 change dans les décisions des passes 1 et 2

- **« Un objet, une maison » devient « une maison, et des renvois ».** Le doublon « Documents générés »
  (Conversations, Data, System) n'est plus une copie : la maison est Data, les deux autres lignes affichent
  le compte et renvoient (renvois #10 et #13).
- **Le vocabulaire des boutons gagne un quatrième signe** : plein (action principale), contour (agit tout de
  suite), lien discret (ouvre un écran sur place), lien avec « ↗ » (change de section). Trois signes
  existaient ; le quatrième est né des renvois, il faut l'assumer partout.
- **La recherche et les renvois sont un seul mécanisme** (P9 devient plus simple à tenir).
- **Les dépendances grisées** remplacent l'idée de cacher un réglage (HIG : ne pas cacher, expliquer).
- **Langue → Langue de l'interface**, avec renvoi #16.

## 8. Ce qui reste

La passe C : dessiner les quatre états qui changent un écran (moteur éteint, liste vide, erreur, premier
démarrage) et les deux états des renvois (ligne clignotée, bouton « Retour »). Ensuite l'UI réelle en trois
lots. Rien de tout cela n'est dessiné : cette passe est encore du papier.
