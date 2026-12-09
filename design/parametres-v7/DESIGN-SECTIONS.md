# Paramètres Hermes Web — la pensée de design, section par section

08/12/2026. Document de conception. Rien n'est codé, rien n'est modifié dans la maquette.

> **Remplacé sur 10 points par `DESIGN-SECTIONS-v2.md` (passe 2, même jour)** : plis fermés au repos,
> vocabulaire des effets, lignes expertes, « ⋯ », doublons de features, écrans jamais ouverts, recherche du
> rail, pastilles, faux sélecteurs, conformité de System. Le reste de cette passe 1 tient.

## Ce qui a été chargé, et ce qui a été regardé

Références chargées pour de vrai :
- skill `impeccable` : SKILL.md (mode Operate — « la familiarité est une feature »), `reference/operate.md`,
  `reference/shape.md`, `reference/critique-rubric.md` (charge mentale en 8 points, heuristiques de Nielsen,
  personas), `references/apple-hig-settings.md` ;
- `impeccable context --target src/components/settings/settings-panel.tsx` : pas de PRODUCT.md ni de
  DESIGN.md ; l'implémentation existante fait autorité (extension, pas refonte) ; détecteur à lancer après
  modification, pas maintenant ;
- Apple HIG, versions Markdown (la page d'accueil exige JavaScript, `.md` non) : Settings, Designing for
  macOS, Toggles (page entière, y compris cases à cocher et boutons radio), Pop-up buttons, Disclosure
  controls, Text fields, Layout.

Écran regardé : `design/parametres-v6/05-trois-familles.html`, 1440 × 900, sombre. Les 10 entrées au repos ;
les 8 plis de Hermes ouverts un à un ; le pli « Avancé » de Model ; le rail seul ; quatre entrées en clair
(le socle bascule par la classe `dark`, pas par `data-theme`).

Mesures prises au navigateur :
- titre d'entrée 19 px / 700 ; titre de bloc 14 px / 600 ; libellé de ligne 14 px / 500 ;
  titre de groupe 12,5 px / 600 gris ; ligne experte (`.row-mini`) 12,5 px / 500 ; résumé de pli 14 px / 600,
  résumé du pli « Avancé » 12,5 px / 500 ;
- description plafonnée à 288 px sur une ligne de 513 px dans Hermes ;
- contraste WCAG : texte secondaire 5,76:1 (clair) et 6,01:1 (sombre), liens orange 5,2:1 et 6,37:1,
  titre 18,47:1 et 13,57:1 — conforme AA dans les deux thèmes ;
- dans Hermes, 27 lignes sur 84 ne portent aucun contrôle (ni interrupteur, ni champ, ni lien, ni chevron) ;
  les 9 lignes du pli « Avancé » en font partie, et aucun gestionnaire de clic n'existe sur une ligne ;
- les plis de Hermes ne sont pas exclusifs : seuls les plis de Modes le sont (`stance.js`, `details.mode`) ;
- 10 catégories de skills, toutes « ● actives » : 10 points verts identiques.

Non regardé, et il faut le dire : les 29 écrans de la passe B (seulement ceux visibles par hasard), le
mobile (< 1100 px), les 7 états de la passe C, la recherche du rail, les scénarios de mise à jour.

## Les six règles qui viennent des références

| Règle | Source | Ce qu'elle change ici |
|---|---|---|
| Le moins de réglages possible, de bons défauts, ne pas demander ce qu'on peut détecter | HIG Settings | On ne retire aucun réglage (décision de l'utilisatrice) : on révèle par plis et par groupes |
| Ce qui est propre à une tâche reste dans la tâche ; le menu garde la valeur par défaut | HIG Settings | Rechercher / trier / filtrer des documents n'est pas un réglage |
| Un interrupteur = effet immédiat ; s'il faut un bouton Enregistrer, ce n'est pas un interrupteur | HIG Toggles | Les interrupteurs « au redémarrage » restent, mais l'effet est dit une fois, pas sur chaque ligne |
| Ordonner par importance, regrouper, aligner et indenter pour la hiérarchie ; un libellé dit ce qu'il déplie | HIG Layout, Disclosure controls | Le sous-titre de groupe doit passer devant ses lignes, pas derrière |
| Un champ a un indice **et** un libellé ; champ sécurisé pour tout secret ; taille du champ proportionnée | HIG Text fields | Rien à changer sur les champs ; les clés restent masquées |
| Familiarité, un seul vocabulaire de contrôles, une action principale par écran, chaque état dessiné | impeccable, mode Operate | Une seule forme pour « ajouter », une seule pour « ouvrir un écran » |

## Règles transversales — 15 décisions

D1. **Une seule forme pour « ajouter ».** Aujourd'hui quatre : Connectors (champ + bouton plein
« Ajouter »), Skills (bouton plein « Parcourir » + lien « Nouveau »), Providers (lien « + Ajouter un
fournisseur » en tête de bloc), Conversations (bouton contour « + Créer un profil » + lien
« + Nouveau preset »).
  - Option A : un lien « + Ajouter… » en tête de bloc ; un clic déplie le formulaire sur place (champ +
    bouton), comme les écrans de la passe B.
  - Option B : champ + bouton toujours visibles en tête de bloc.
  - Recommandation : A. Moins de hauteur, un seul bouton plein par écran, et le geste est déjà celui des
    écrans secondaires.

D2. **Trois formes de bouton, trois sens.** Plein = l'action principale de l'écran, une seule (Mettre à
jour, Enregistrer, Ajouter). Contour = agit tout de suite, sans écran (Vérifier maintenant, Ouvrir le
navigateur). Lien discret = ouvre un écran (Réglages, Choisir, Gérer, Détails, Voir, Nouveau, Régler).
  - Option A : cette règle. Option B : garder les quatre formes actuelles.
  - Recommandation : A. Effet à l'écran : « Parcourir » (Skills) et « Ajouter » (Connectors) deviennent des
    liens ou des formulaires dépliés ; « Créer un profil » (Conversations) devient un lien.

D3. **Colonne de droite, ordre fixe : état · commande · effet · porte.** C'est déjà le cas sur presque
toutes les lignes. Une seule ligne désobéit : « Hooks d'événements » met l'effet après la porte.

D4. **Pas de pastille d'état devant un interrupteur.** « Apprentissage automatique — ● activé [on] » et
« Points de retour — ● désactivés [off] » répètent ce que l'interrupteur montre déjà (HIG : l'état se lit
sur la forme, jamais par la couleur seule).

D5. **L'effet se dit une fois par bloc quand toutes les lignes le partagent.** Le pli « Avancé » de Model
affiche 9 fois « ● au redémarrage ». Capabilities montre déjà la bonne forme en une ligne :
« Tous les outils du moteur — appliqués à la prochaine conversation ».

D6. **Trois effets visibles, nommés par ce que fait l'utilisateur** : « au prochain message », « à la
prochaine conversation », « au redémarrage de Hermes ». « Immédiat » ne s'affiche pas (rien à attendre =
rien à dire). Aujourd'hui quatre mots cohabitent : prochain tour, prochaine session, au redémarrage,
immédiat.
  - Option A : ces trois libellés. Option B : garder les quatre mots techniques.
  - Recommandation : A. La différence technique reste dans la description quand elle compte.

D7. **Couleurs : une seule signification par couleur.** Vert = ça marche ; orange = attention (limite
atteinte, mise à jour disponible) ; rouge = erreur (clé refusée) ; gris = rien / arrêté. L'effet
(« au redémarrage ») devient neutre : gris, avec une petite horloge, plus jamais orange. Aujourd'hui
l'orange sert à trois choses (lien d'action, effet, attention) et « refusée » est rouge dans la liste mais
orange sur le rail.
  - Option A : cette règle. Option B : garder l'orange polyvalent.
  - Recommandation : A.

D8. **Les plis de Hermes s'ouvrent un à un.** Aujourd'hui Model et Instructions peuvent être ouverts
ensemble : deux boutons pleins « Enregistrer » sur la même page, et 4 353 px de haut dans Capabilities.
  - Option A : un seul pli ouvert par entrée, et le pli ouvert vient en haut du panneau.
  - Option B : plis indépendants, mais défilement vers le pli qu'on vient d'ouvrir.
  - Recommandation : A (c'est la décision v4 : « un pli ouvert = un écran » ; la maquette ne l'applique
    qu'aux Modes).

D9. **Un seul niveau 3.** Constat mesuré : le titre de groupe (12,5 px gris) est **plus discret** que ses
lignes (14 px blanc) — la hiérarchie est inversée ; et le même niveau s'écrit de trois façons :
petites capitales grises (« RECHERCHE ET LECTURE », Capabilities), gras 14 px (« Conversations longues »,
Memory & context), maigre gris (« Barre d'envoi », Conversations, General). Décision : petites capitales
grises partout, et un titre pour les 9 blocs de Conversations qui n'en ont pas.

D10. **Une valeur affichée a toujours sa commande.** Trois cas : « Vérification automatique — ● toutes les
6 h » (aucun moyen de changer 6 h) ; les 9 lignes du pli « Avancé » (état sans commande, aucun clic) ;
« Voix de lecture » et « Archivage automatique » (le sélecteur reste actif quand l'interrupteur est
éteint). Effet : le délai devient un menu (6 h / 12 h / jour) ; chaque ligne experte reçoit sa commande ;
un sélecteur dépendant s'éteint quand son interrupteur est éteint.

D11. **Un objet, une maison.** Doublons mesurés, détail plus bas : Analyse d'images (deux fois dans
Capabilities), « Appliquer sans redémarrer » (Connectors et Providers), le moteur (Engine et la carte
« Hermes » de System), les documents générés (Conversations, Data & Privacy, carte moteur), « Exporter »
(deux fois dans Data & Privacy), la barre latérale (deux lignes dans Appearance).

D12. **« Vous » partout.** Aujourd'hui « ton geste », « ton dossier » côtoient « vous », « vos ».

D13. **La description prend la largeur quand la ligne n'a rien à droite.** Mesuré : 288 px sur 513 dans
Hermes, y compris sur des lignes dont la droite ne porte que deux pastilles — les phrases se coupent en
deux lignes pour rien.

D14. **« À venir » : en fin de groupe, estompé, jamais entre deux lignes actives** (Mot de réveil,
Mémoire propre au projet).

D15. **La maquette dit la même valeur partout.** Le résumé de Model annonce « glm-5.4 » et son sélecteur
affiche « hermes-4-70b » ; Profiles annonce « glm-5.3-flash » : trois noms de modèle dans la même
maquette, parce que le générateur mélange la sonde et le DOM du produit. À corriger au générateur, pas à
la main.

## Section par section

### Hermes (l'entrée)
Ce qui tient : 8 plis avec le résumé d'état à droite — on lit l'état sans ouvrir ; Model ouvert en
premier (le plus utilisé, HIG Disclosure) ; les 8 plis couvrent le cœur sans mélanger les familles ;
« ● 127.0.0.1:9140 » mis à part, les résumés sont des phrases utiles.
Ce qui gêne : le pli « Avancé » a la même puce et le même bord gauche que ses frères (mesuré : x = 202
pour Model, Avancé et Instructions) — il se lit comme un 9e pli de Hermes alors qu'il appartient à Model ;
des résumés techniques (« 127.0.0.1:9140 », « glm-5.3-flash ») ; les descriptions coupées à 288 px.
Décisions : D8 (plis exclusifs), D16 (Avancé retiré de 12 px sous son pli parent, son titre restant plus
petit — c'est déjà 12,5 px), D17 (résumé = ce que l'utilisateur reconnaît : « à jour · connecté » ;
l'adresse descend dans la carte Engine), D13, D15.

### Hermes › Model
Ce qui tient : la table des tarifs est lisible ; le retrait d'un tarif est un × discret ; l'effort en
segmenté de 5 ; le compteur ± pour les agents délégués.
Ce qui gêne : quatre lignes-portes (Paramètres experts, Petits modèles auxiliaires, Agents délégués,
Modèles de repli) ont le même poids que les lignes à valeur, avec un lien orange au même endroit — l'œil
ne sépare pas « je règle ici » de « j'ouvre un écran » ; 9 pastilles « ● au redémarrage » identiques dans
Avancé ; ces 9 lignes n'ont aucune commande, ce qui contredit la vérification « aucune ligne sans
contrôle » du README.
Décisions : D2 (les quatre portes prennent le lien discret), D5, D10, D15.

### Hermes › Instructions
Ce qui tient : un exemple dans le champ, un compteur « 0 / 4 000 », Effacer + Enregistrer ; la phrase dit
« à toutes les conversations ».
Ce qui gêne : deux boutons pleins visibles quand deux plis sont ouverts (D8) ; « ton dossier » (D12).
Décision : D18 — « Enregistrer » n'est plein que quand le texte a changé ; sinon discret et inactif. Effet :
jamais deux actions principales sur une page.

### Hermes › Memory & context
Ce qui tient : quatre lignes nettes ; le seuil du résumé en curseur avec sa valeur ; « 128k jetons
(estimée) » avoue l'estimation.
Ce qui gêne : « Conversations longues » (gras 14 px) a la même voix qu'une ligne, et c'est un titre de
groupe (D9) ; « 128k » (jargon et abréviation) ; « Mémoire propre au projet — à venir » entre deux lignes
actives.
Décisions : D9, D14, D19 (« Fenêtre du modèle — 128 000 jetons (estimation) »).

### Hermes › Capabilities
Ce qui tient : les 30 toolsets réels, groupés en 5 ; les groupes en petites capitales ; la note d'effet
unique « appliqués à la prochaine conversation » ; les interrupteurs alignés.
Ce qui gêne : « Analyse d'images » apparaît deux fois (résumé en tête, avec « ● selon le modèle », puis
ligne avec interrupteur) ; « 18 outils du moteur activés sur 30 » compte des groupes alors que chaque
ligne dit « 2 outils » — même mot, deux comptes ; les boîtes à outils recouvrent des lignes voisines
(« Boîte à outils de codage — 23 outils — fichiers, terminal, recherche, documentation » à côté de
« Terminal », « Fichiers », « Exécution de code Python ») : on ne sait pas ce que coupe l'un ni l'autre.
Décisions : D20 (l'interrupteur d'Analyse d'images remonte sur le résumé ; la ligne de la liste
disparaît), D21 (« 18 groupes d'outils activés sur 30 »), D22 — les trois boîtes recouvrantes descendent
dans le pli fermé « hors application », avec la mention de ce qu'elles recouvrent.
  - Option A : D22 (les boîtes descendent). Option B : elles restent, avec « inclut : Terminal, Fichiers »
    dans la description.
  - Recommandation : A. Un utilisateur non développeur règle des capacités qu'il nomme, pas des paquets.

### Hermes › Permissions
Ce qui tient : le segmenté Demander / Auto avec « ● immédiat » ; les 5 lignes couvrent le sujet ; « Règles
et blocs » annonce exactement ce qu'on y trouve.
Ce qui gêne : « Permissions d'actions » répète le nom du pli ; « Règles » sous « Règles et blocs » (une
porte qui porte le nom de sa ligne) ; « Points de retour » a quatre objets à droite (état + interrupteur +
effet + porte) ; l'état répète l'interrupteur (D4).
Décisions : D23 (« Approbation des commandes », porte « Modifier les règles »), D4, D3 (une ligne).

### Hermes › Automation
Ce qui tient : trois lignes, un résumé qui dit les trois (« 0 tâche · aucun objectif · Europe/Paris ») ;
le fuseau en sélecteur ; le vide de chaque liste est une action.
Décisions : aucune de fond. Le pli est le modèle à suivre.

### Hermes › Profiles
Ce qui tient : deux lignes ; « Autres Hermes » est le bon nom (des instances isolées) ; Importer / Exporter
côte à côte.
Ce qui gêne : le résumé « 1 profil · default · glm-5.3-flash » parle technique ; le titre de pli
« Profiles » et le nom de ligne « Autres Hermes » ne se ressemblent pas (le jargon anglais est voulu pour
les titres, donc on garde).
Décisions : D17 appliqué (« 1 seul autre Hermes · glm-5.3-flash »).

### Hermes › Engine
Ce qui tient : quatre lignes, toutes du moteur ; « Étapes du moteur » a une porte claire.
Ce qui gêne : recouvre l'entrée System (voir D46) ; « Envoyer… » explique sa dépendance dans une pastille
(« ● autorisé par Partage de données ») au lieu de s'éteindre ; « Adresse » comme nom de porte.
Décisions : D24 — Engine garde le moteur (version, mise à jour, retour arrière, **vérification
automatique du moteur**, connexion, étapes, diagnostic) ; « Envoyer… » inactif tant que le partage de
données est éteint, avec l'indice qui dit pourquoi ; porte « Modifier l'adresse ».

### Ajouts › Skills
Ce qui tient : le compte réel (53 installés, 10 catégories) ; Découvrir dit franchement que la recherche du
moteur est en panne ; Maintenance en interrupteur avec effet ; Sources avec son compte.
Ce qui gêne : les 10 lignes de catégories « ● actives » occupent 450 px et poussent Découvrir, Créer,
Mises à jour, Maintenance et Sources sous le volet — dix points verts identiques ne disent rien ; « ● 1
jour » ne veut pas dire quoi ; « Maintenance » porte trois objets (pastille + interrupteur + « Régler ») ;
« Parcourir » est le seul bouton plein.
Décisions : D26 — la liste se replie : « 10 catégories, toutes actives › » ; ouverte, l'état ne s'affiche
que là où il diffère (« 2 désactivés » en orange).
  - Option A : repliée par défaut. Option B : ouverte mais compacte (une ligne par catégorie, sans la
    liste des skills).
  - Recommandation : A.
D27 (« Mises à jour — vérifiées il y a 1 jour »), D28 (la panne de la recherche se dit dans l'écran
Découvrir, pas dans la description du bloc), D2 (« Parcourir » redevient un lien discret), D4.

### Ajouts › Connectors
Ce qui tient : l'accroche donne les comptes (« 0 serveur MCP, 1 dépôt ») ; la liste des deux dépôts avec
leur état et leur type ; le champ + bouton d'ajout, tel que D1 le veut ; « Clé d'un serveur » annonce qu'il
n'y en a pas.
Ce qui gêne : « Appliquer sans redémarrer » est une ligne sans réglage, avec l'état « ● à jour », et elle
propose « Appliquer maintenant » alors que tout est appliqué ; elle existe en double (Providers) ; le « ⋯ »
des lignes de dépôt contredit `COMPOSANTS.md` §D (« menus flottants ⋯ : hors liste, exprès ») ; « Hooks
d'événements » met son effet après sa porte (D3).
Décisions : D29 — la ligne disparaît des deux entrées ; le pied du volet dit « Tout est appliqué » ou
« 2 changements en attente — Appliquer maintenant » (le pied d'attente est déjà prévu). D30 — les actions
d'une ligne : quand il y a quelque chose à faire, l'action paraît en ligne (« Mettre à jour » à côté de
« mise à jour dispo ») ; le reste (épingler, retirer) reste dans « ⋯ ».
  - Option A : garder « ⋯ » partout. Option B : action en ligne quand elle existe, « ⋯ » pour le reste.
  - Recommandation : B.

### Ajouts › Providers
Ce qui tient : les trois blocs du produit (fournisseurs, services, chats du web) avec leur état réel ; les
clés masquées en monospace ; « ● refusée » en rouge avec « Vérifier » à côté ; l'accroche dit qui sert qui.
Ce qui gêne : quatre formes d'ajout (D1) ; « Chats IA du web » commence par une ligne « Navigateur de
pilotage » au poids d'une ligne ordinaire, puis mélange des chats de poids différents (« z.ai » maigre,
« AI Studio » gras) ; la liste ressemble à celle des fournisseurs (z.ai, NVIDIA y reviennent) et on croit
à un doublon.
Décisions : D1 ; D31 — le bloc s'ouvre par une phrase qui dit le navigateur (« les chats que Hermes pilote
dans son navigateur dédié »), le navigateur devient la première ligne de la liste, chaque chat une ligne de
même poids ; D7 (le rouge « refusée » remonte aussi sur le point du rail).

### Application › Conversations
Ce qui tient : tout ce qui touche une conversation au même endroit ; les segmentés de 2 et 3 choix ;
« Envoi pendant un tour » avec ses trois stratégies ; l'archivage avec son interrupteur et son délai.
Ce qui gêne : 22 lignes d'un trait et trois groupes seulement — les 9 blocs entre « Barre d'envoi » et
« Dossiers et historique » (Voix, Mot de réveil, Longs collages, Commandes « / », Envoi pendant un tour,
Question en marge, Tâche en arrière-plan, Modèles favoris, Bibliothèque, Vos profils) sont lus comme
« Barre d'envoi » ; les titres de groupe (12,5 px gris) passent derrière leurs lignes (mesuré) ; « Vos
profils » est l'homonyme de Hermes › Profiles ; « + Nouveau preset » se trouve sous « Bibliothèque de
prompts » (deux mots pour deux objets) ; deux sélecteurs restent actifs alors que leur interrupteur est
éteint ; « Mot de réveil — à venir » entre deux lignes actives.
Décisions : D32 — six groupes nommés : Barre d'envoi · Voix et saisie · Pendant un tour · Modèles et
prompts · Dossiers et historique · Statistiques d'usage. D33 — « Vos profils » devient « Presets » (décision
v4) et « + Nouveau preset » devient « + Nouveau prompt ». D10, D14, D9.
C'est l'entrée qui demande le plus de travail : elle passe de 4 à 5 échecs sur la liste impeccable à 1 ou 2.

### Application › Modes
Ce qui tient : le mode de démarrage en tête ; sept plis avec une description en une ligne et un état à
droite — le format le plus lisible de la maquette ; seul le pli ouvert l'est (exclusivité respectée).
Ce qui gêne : la pastille orange « ce que toute nouvelle conversation utilise » est une note déguisée en
état ; les résumés portent un point vert alors que ceux de Hermes n'en ont pas ; « 192 car. de consigne ».
Décisions : D34 — la phrase devient la description de « Mode des nouvelles conversations » ; D35 — pas de
point vert dans les résumés ; D36 — « 192 caractères de consigne ».

### Application › Appearance
Ce qui tient : un seul vocabulaire (interrupteur, segmenté, sélecteur, curseur), effet immédiat annoncé
dans l'accroche, aucune porte ; c'est l'entrée la plus propre avec Modes.
Ce qui gêne : « Largeur de la sidebar » et « Barre latérale » sont le même objet, en deux lignes et deux
langues ; « Avancé — 1 réglage expert » est un pli pour une ligne ; la valeur « 19 % » est orange alors que
toutes les autres valeurs sont grises.
Décisions : D37 — une seule ligne : interrupteur « Afficher la barre latérale » et, juste dessous, le
curseur de largeur, éteint quand la barre est masquée.
  - Option A : cette ligne unique. Option B : deux lignes voisines sous un titre « Barre latérale ».
  - Recommandation : A (deux lignes pour un objet, c'est ce qui fait dire « pourquoi deux endroits se
    ressemblent ? »).
D38 — la ligne experte remonte en clair, le pli pour une ligne disparaît. D39 — valeur en gris.

### Application › General
Ce qui tient : court, groupé, cohérent (interrupteurs à droite) ; « Notifications » est bien un groupe.
Ce qui gêne : l'accroche définit par la négative (« Les réglages qui ne parlent ni d'écran ni de
conversation ») ; « Le labo caché. » sous « Fonctions en essai » ; « Raccourcis clavier » dit trois fois la
même chose (une phrase, une touche, une porte).
Décisions : D40 — accroche « Langue, démarrage, notifications, raccourcis. » D41 — « Fonctions en essai —
Instables, elles peuvent disparaître. » D42 — résumé « 4 raccourcis » + « Voir ».

### Application › Data & Privacy
Ce qui tient : l'accroche dit où sont les données, qui les voit, comment les reprendre ; l'annulation de 7
secondes est annoncée ; Exporter / Importer / Réinitialiser regroupés ; « Liens publics » avec son compte.
Ce qui gêne : le bloc Documents est un gestionnaire de fichiers dans le volet — recherche, tri, filtre,
38 fichiers — c'est une tâche, pas un réglage (HIG Settings : ce qui est propre à une tâche reste dans la
tâche) et il pousse le reste sous le volet ; « Exporter » apparaît deux fois pour deux objets différents ;
« Supprimer… » ne dit pas quoi ; « ton geste » ; la dépendance du diagnostic en parenthèse.
Décisions : D43 — Documents repliés : une ligne « 38 fichiers · 12 Mo · 3 projets — les versions dépassées
se nettoient seules » + « Gérer les documents › » ; ouverte, la recherche, le tri, le filtre et la liste.
  - Option A : replié par défaut. Option B : ouvert comme aujourd'hui.
  - Recommandation : A — l'entrée tient alors en un écran et demi, et la tâche est toujours là, à un clic.
D44 — portes nommées par leur objet (« Exporter des conversations… », « Supprimer des conversations… »,
« Exporter les réglages… », « Importer des réglages… », « Réinitialiser les réglages… »). D45 — « Rien ne
part sans votre geste. » et la dépendance se voit sur le bouton inactif.

### Application › System
Ce qui tient : deux cartes de même forme (titre + état + action), une seule action pleine ; l'historique et
« Documents générés » ont un compte.
Ce qui gêne : la carte s'appelle « Hermes » — le nom de la première entrée du rail — et double Engine
(version, retour arrière, vérification) ; « ● toutes les 6 h » sans commande ; « Revenir à cette version »
est un lien orange à un clic (action irréversible).
Décisions : D46 — System = « L'application » (mise à jour, historique, vérification automatique de
l'application) + « Dernier démarrage » ; le moteur retourne dans Hermes › Engine.
  - Option A : cette séparation (elle suit l'arbre v4). Option B : garder la carte et supprimer Engine.
  - Recommandation : A — à l'écran, plus de « Hermes » dans System, et un seul endroit pour ce qui touche
    au moteur.
D47 — le délai de vérification devient un menu (6 h / 12 h / jour). D48 — « Revenir à la version
d'avant… », avec confirmation (passe C).

### Le rail
Ce qui tient : trois familles lisibles, recherche en tête, l'entrée active marquée (fond teinté + icône
orange), les icônes cohérentes.
Ce qui gêne : un point vert sur Skills seulement (que veut dire « tout va bien » pour une seule entrée ?) ;
Providers porte un point orange alors que sa liste affiche « refusée » en rouge.
Décisions : D49 — un point seulement pour ce qui demande une action (orange, rouge) ; rien pour « tout va
bien ». Effet : le rail redevient un signal, pas une décoration.

## Doublons mesurés (un objet, deux maisons)

| Objet | Maison 1 | Maison 2 | Décision |
|---|---|---|---|
| Analyse d'images | Résumé en tête de Capabilities (« selon le modèle ») | Ligne de la liste des toolsets (interrupteur) | D20 |
| Appliquer sans redémarrer | Connectors | Providers | D29 |
| Version / retour arrière / vérification du moteur | Hermes › Engine | Carte « Hermes » de System | D46 |
| Documents générés | Conversations | Data & Privacy › Documents, carte moteur (System) | D43 + D46 |
| Exporter | Data & Privacy (conversations) | Data & Privacy (réglages) | D44 |
| Barre latérale | « Largeur de la sidebar » (Appearance) | « Barre latérale » (Appearance) | D37 |
| Profils | Hermes › Profiles (instances isolées) | « Vos profils » (Conversations = presets) | D33 |
| Mises à jour | Skills › Mises à jour | System / Engine (moteur) | D46 (trois objets distincts : skills, moteur, application — les nommer) |

## Charge mentale (liste impeccable en 8 points, estimation à l'écran)

| Entrée | Points en échec | Lesquels |
|---|---|---|
| Appearance | 0–1 | choix minimal (curseur + 2 segmentés) |
| Modes | 1 | hiérarchie (point vert dans les résumés, pastille-note) |
| General | 1 | jargon (« le labo caché ») |
| Connectors | 1 | une ligne sans objet (D29) |
| System | 2 | mémoire de travail (carte « Hermes » vs entrée), deux systèmes de mise à jour |
| Hermes | 3 | hiérarchie (Avancé), choix minimal (9 lignes expertes sans commande), focus |
| Skills | 3 | focus (10 lignes de statut), découpage (10 items d'un coup), regroupement |
| Providers | 3 | choix minimal (3 blocs + clés), 4 formes d'ajout, hiérarchie (navigateur, chats) |
| Data & Privacy | 3 | focus (2 tâches), découpage (gestionnaire de fichiers), divulgation progressive |
| Conversations | 4 | découpage (9 blocs sans groupe), hiérarchie (mesurée), focus (22 lignes), dépendances |

Personas retenus (rubrique impeccable) : « Alex » (utilisateur pressé, clavier) et « Sam » (clavier seul,
contraste, lecteur d'écran). Ce que les deux demandent ici : les plis au clavier (Espace/Entrée sur le
résumé, déjà un `<summary>`), un ordre de tabulation qui suit la page, et des liens discrets qui ont un
libellé explicite pour le lecteur d'écran (« Choisir les petits modèles » plutôt que « Choisir »).

## Ce que je ne tranche pas

1. Le nombre de groupes de Conversations (six) et leurs noms : à valider, c'est le plus gros changement.
2. Faut-il replier les catégories de Skills par défaut, ou les garder ouvertes mais compactes (D26) ?
3. « Presets » contre un mot français (« Lots de réglages ») : décision de jargon, pas de design.
4. L'ordre exact des plis de Hermes (Model, Instructions, Memory, Capabilities, Permissions, Automation,
   Profiles, Engine) : il suit les dépendances, pas la fréquence d'usage — à confirmer.
5. Les 5 plis « Avancé » (Model, Permissions, Automation, Engine, Appearance, Skills, Connectors) : garder
   un pli par bloc, ou un seul pli « Réglages experts » en pied d'entrée ?

## État et suite

Fait : références chargées et citées ; écran regardé et mesuré (10 entrées, 8 plis, 2 thèmes) ; 49
décisions numérotées, chacune avec son effet à l'écran.
Reste : trancher les décisions ; puis la passe C « les états » (vide, en attente, moteur éteint, premier
démarrage, erreur, recherche, mobile) ; puis l'UI réelle en trois lots annoncés (structure, câblage,
finitions). Aucune ligne de code avant ces décisions.
Fichier des constats bruts : ce document ; captures : `F:\hermes\data\cache\scratch\captures-parametres\`.
