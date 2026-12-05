## Maquette 1 — « Volet regroupé » (v2, retenue le 05/12)

### Position de design
Garder le volet que l'utilisatrice connaît (rail à gauche, contenu à droite), mais
avec UNE entrée par sujet : 12 entrées courtes en 5 groupes, rien à faire défiler
pour trouver un réglage, et la mise à jour visible depuis n'importe quelle entrée
par un fin trait de progression sous « Mise à jour ».

### L'arbre (12 entrées, 5 groupes)

    Écran         Interface
    Conversation  Modèles · Modes de chat · Profils
    Accès         Fournisseurs · Clés de services · Chats web
    Hermes        Hermes (instructions, mémoire, conversations longues) · Prompts · Outils & extensions
    Système       Mise à jour · Stockage

Mesuré à 1440 × 900 : le rail tient sans défilement ; aucune entrée ne dépasse un écran
(la plus haute, Hermes, fait 591 px pour 900 disponibles). « Tarifs des modèles » et
« Dernier démarrage » sont des plis fermés au repos ; les 7 modes de chat aussi.

### Ce qui a changé depuis la v1 (plus épuré)
- Plus de phrase d'accroche sous le titre d'une entrée ; plus de ligne de pied
  (« Hermes branché » vit déjà dans l'en-tête de l'app) ; plus de version dans le rail.
- Tous les contrôles à la même hauteur (32 px) ; zones de texte de 3 lignes ; lignes
  de réglage plus serrées ; descriptions coupées à l'essentiel ; deux phrases qui
  expliquaient le fonctionnement retirées.
- Un titre de bloc qui ne dit que le nom de son entrée se tait ; son action reste à droite.
- La recherche ouvre les plis qui contiennent une correspondance et les referme ensuite.

### Mise à jour
La carte « L'application » devient un fil : 4 étapes, durée habituelle de l'étape à côté
du temps passé dans l'étape, chronomètre total, « il y a N s », garde-fou honnête après
30 s de silence, note de reconnexion. Depuis une autre entrée : le trait de progression.
