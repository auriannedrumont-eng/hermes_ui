# Paramètres — 4 maquettes complètes (v6, 05/12/2026)

**Décision (05/12) : la maquette 1 « Volet regroupé » est retenue**, en version 2 :
12 entrées courtes en 5 groupes (rien à faire défiler pour trouver), contrôles d'une
seule hauteur, plis fermés au repos — voir `01-volet-regroupe/README.md`. Les trois
autres maquettes restent livrées telles quelles pour mémoire.

Quatre façons d'organiser la MÊME page Paramètres, dans la coquille réelle de l'app
(fond de chat, volet, palette blanc chaud + terracotta, sombre charbon), avec les mêmes
réglages. La différence est le TYPE de design : où l'on regarde, combien de clics, et
comment la mise à jour se montre.

Ouvrir chaque fichier dans un navigateur (double-clic). La pilule « Maquette · simulation »
en bas à droite joue les états de la mise à jour : À jour · Disponible · Lancer (60 s en
temps réel) · Silence (la reconstruction se prolonge, le garde-fou parle à 30 s) · Échec ·
Terminer. La lune de l'en-tête bascule clair / sombre.

| N° | Type de design | Fichier |
|---|---|---|
| 1 | Volet regroupé | `01-volet-regroupe.html` |
| 2 | Une seule page | `02-page-unique.html` |
| 3 | État d'abord | `03-etat-dabord.html` |
| 4 | Liste directe | `04-liste-directe.html` |

## Ce qui change par rapport à aujourd'hui (mesuré dans l'app)

- **11 entrées dans le rail → 7 sujets.** « Modèles » et « Modes de chat » se rejoignent ;
  « Fournisseurs », « Clés de services » et « Chats web » forment « Comptes & clés » ;
  « Système » et « Stockage » se rejoignent. Aucun réglage ne disparaît : les blocs sont
  les mêmes, inclus tels quels dans les 4 maquettes (46 lignes de réglage, 7 plis de mode
  de chat, les listes de fournisseurs, clés, presets, profils et documents).
- **Pendant une mise à jour, quatre choses visibles en continu** (aujourd'hui absentes) :
  1. l'étape en cours ET sa durée habituelle (« Installation · 1 à 3 min ») à côté du
     temps passé dans l'étape — de quoi juger si c'est long ou normal ;
  2. le temps total depuis le clic (« en cours depuis 1 min 05 s ») ;
  3. le temps depuis la dernière nouvelle (« il y a 3 s »), qui vit chaque seconde ;
  4. après 30 s de silence, un message honnête : si c'est attendu (la reconstruction se
     tait), ce qui vient ensuite, et à partir de quand regarder la fenêtre « Hermes Web ».
- **Aucun chiffre inventé** : pas de pourcentage d'avancement, pas de vitesse. Les seuls
  signes sont ceux que le produit a vraiment (les lignes du programme d'installation, leurs
  heures, l'état de la connexion).

## Les 4 types, en une phrase chacun

1. **Volet regroupé** — le volet actuel, avec 7 sujets, une recherche en tête du rail, et la
   mise à jour qui laisse un trait de progression sous son entrée quand on est ailleurs.
   *Familier, sobre ; la mise à jour se lit en détail seulement sur sa page.*
2. **Une seule page** — plus de rail : tout se voit en défilant, des puces pour sauter à un
   sujet, et un bandeau collant qui montre la mise à jour en permanence, où qu'on soit.
   *Zéro clic pour voir ; page longue ; le bandeau occupe une ligne pendant la mise à jour.*
3. **État d'abord** — un tableau de bord de 4 tuiles (« tout va bien ? ») au-dessus des
   réglages repliés avec leur résumé ; pendant la mise à jour, la tuile devient une grande
   chronologie verticale, étape par étape, et une pilule collante en bas du volet rappelle
   l'état quand on est descendu dans les réglages.
   *La meilleure lecture de la mise à jour ; un clic de plus pour déplier un réglage.*
4. **Liste directe** — une liste où chaque réglage montre sa valeur sans rien ouvrir (les
   interrupteurs restent directs), et une « activité en direct » épinglée en haut qui se
   déplie en fil complet.
   *On lit l'état de tout d'un coup ; un clic pour modifier un réglage non-interrupteur.*

## Tableau comparatif

| Critère | 1 · Volet regroupé | 2 · Une seule page | 3 · État d'abord | 4 · Liste directe |
|---|---|---|---|---|
| Clics pour VOIR un réglage | 1 (entrée) ou 0 avec la recherche | 0 (défilement) | 1 (déplier) | 0 (valeur affichée) |
| Clics pour CHANGER un réglage | 1 + le contrôle | le contrôle seul | 1 + le contrôle | 1 + le contrôle (0 pour un interrupteur) |
| Mise à jour visible depuis une autre section | trait seul | bandeau complet | chronologie tant qu'on est en haut | activité épinglée partout |
| Silence de 30 s expliqué | oui (dans la carte) | oui (bandeau + carte) | oui (grande) | oui (carte dépliable) |
| Longueur de la page | une section à la fois | très longue | moyenne | longue |
| Risque | faible (continuité) | page longue, lassante | « tableau de bord » si mal lu | liste dense |

## Recommandation

**Maquette 3 (État d'abord) comme base**, avec l'« activité en direct » épinglée de la
maquette 4 : la tuile de mise à jour devient la grande chronologie quand on est en haut,
puis se replie en une ligne épinglée quand on descend dans les réglages. Raison : la
demande première est « savoir à chaque seconde ce qu'il se passe » — la chronologie
répond le mieux à « est-ce que ça avance ou pas », et la ligne épinglée empêche de perdre
la mise à jour de vue.

## Comment c'est fait

- `commun/` : le socle — `base.css` (tokens et composants), `base.js` (moteur de la mise
  à jour `Maj`, un seul état partagé par toutes les vues), `coquille.html` (l'app derrière),
  `blocs/` (le contenu des 7 sujets, inclus tel quel), `demo.html` (la pilule de simulation).
- `01-…/`, `02-…/`, `03-…/`, `04-…/` : la partie propre à chaque maquette (`body.html`,
  `stance.css`, `stance.js`).
- `python assembler.py` écrit les 4 fichiers autonomes `0N-….html`.
- `SPEC.md` : la consigne de construction (sujets, moteur, règles de design).

## Ce qui a été vérifié (05/12, navigateur headless dédié, 1440 × 900)

- Les 4 fichiers s'ouvrent sans erreur JavaScript ; les 7 sujets sont présents dans
  chacun (aucun réglage perdu : contrôle des libellés du DOM vivant contre les blocs).
- Scénarios joués sur les 4 : À jour · Disponible · Lancer (60 s réelles) · Silence
  (garde-fou à 30 s) · Échec (arrêt au Téléchargement, « Réessayer ») · Terminer
  (« Recharger la page »). Le bandeau de la 2, la chronologie de la 3 et l'activité de la 4
  restent visibles pendant qu'on défile.
- Recherche « thème » : seule la ligne « Thème » reste, dans la seule section Interface ;
  effacement : tout revient.
- Thème clair et sombre regardés sur les 4 ; aucun élément hors du volet.
- Defauts du socle trouves par les maquettes 2 à 4 et corriges pour les 4 : lignes que la
  recherche ne cachait pas, valeurs non mises a jour apres un clic, « depuis » qui repartait
  a 0 a chaque ligne d'une etape, navigation initiale qui cachait les sections d'une page unique.

## Revue adversariale — faiblesses trouvees moi-meme

1. **Maquette 1, mise a jour vue d'ailleurs** : depuis une autre section, on ne voit qu'un
   trait de progression, pas les nouvelles. C'est le prix de la continuite ; la 2, la 3 et
   la 4 repondent mieux a la demande « savoir a chaque seconde ».
2. **Maquette 2, action en double** : « Mettre a jour » existait dans le bandeau ET dans la
   carte Systeme. Corrige : le bandeau porte seule l'action, la carte ne fait que raconter.
3. **Maquette 3, case vide** : pendant la mise a jour, la tuile pleine largeur laissait un
   trou dans la grille 2 × 2. Corrige : les trois autres tuiles passent sur une rangee de trois.
4. **Durees du scenario** : la reconstruction dure 42 s dans la maquette alors que l'etape
   annonce « 1 a 3 min ». Compression volontaire pour la demo ; a l'ecran, le produit vera
   de vraies minutes.
5. **Seuil « apres 4 minutes » du garde-fou** : proposition honnete (3 min annoncees + marge),
   pas une mesure du produit. A valider.
6. **Mots techniques qui restent** : « jetons » (128k jetons, prix par million de jetons),
   « depot GitHub » : vocabulaire deja present dans le produit, conserve.

## Non verifie

- Rendu dans un navigateur visible (le headless ralentit les animations) ; clavier et
  lecteur d'ecran non exerces ; largeurs autres que 1440 × 900 ; le vrai rythme du
  programme d'installation (les phrases sont reelles, les durees sont compressees).

## Audit « impeccable » (plancher de craft, fait après coup le 05/12)

La règle maison impose de charger la skill impeccable pour toute surface d'UI nouvelle.
Elle avait été appelée mais son contenu était revenu tronqué : lu réellement ensuite,
avec `reference/craft-floor.md`, `reference/mode-operate.md` et `reference/onboard.md`.
Le détecteur mécanique (`impeccable detect --json`) a tourné sur les 4 fichiers.

| Contrôle du plancher | Verdict | Ce qui a été fait |
|---|---|---|
| Contraste ≥ 4,5:1 | Pass | textes mesurés ; garde-fou en clair foncé pour passer ; étiquette de la pilule Démo foncée |
| Ombres avec décalage et flou | Pass | aucune auréole décorative |
| Espacement : plus d'air au-dessus des titres | Pass | marges lues (22–26 px avant, 2–4 px après) |
| Échelle de texte, mesure 65–75 caractères | Pass | échelle du produit 11 · 12.5 · 14 · 19 ; descriptions ≤ 520 px |
| Mouvement : un moment, pas des effets dispersés | Corrigé | une seule pulsation par vue (l'étape en cours) ; lignes et chronomètre fixes |
| États : survol, désactivé, chargement, erreur, vide | Corrigé | état vide de la recherche (« Rien ne correspond à « … » · Effacer la recherche ») ajouté aux 4 |
| Surfaces du navigateur thémées | Corrigé | sélection et curseur de saisie aux couleurs du produit (ascenseurs et focus l'étaient) |
| Copie : la langue du produit, l'erreur nomme le problème et la sortie | Pass | phrases de `fil-live.tsx` conservées |
| Couverture de la demande | Pass | 7 sujets, mise à jour lisible à la seconde |
| Interdit : boîte dans une boîte | Corrigé | les listes dans les cartes perdent leur bord (filets seuls) |
| Interdit : caractères ✓ ✕ › comme icônes | Corrigé | icônes SVG dessinées (mêmes traits que Lucide) dans les 4 étapes, le fil, la liste de démarrage, les liens |
| Interdit : titre d'annonce au-dessus d'un titre | Pass | aucun |
| Hiérarchie des titres (h1 → h2 → h3) | Corrigé | blocs en h2, sous-blocs en h3 (6 sauts de niveau en moins) |
| Mode « Operate » : contrôles standards, compas qui varient l'organisation | Pass | boutons, segments, sélecteurs, interrupteurs, plis natifs ; 4 organisations différentes |

Restent signalés par le détecteur, par choix (la demande du produit prime) : les textes de
11 px (métadonnées : pastilles, comptes, heures — échelle déclarée du produit), le
segmenté à 2 px d'insertion (dessin du produit), les tirets cadratins (voix du produit).
