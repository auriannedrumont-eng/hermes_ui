# Paramètres Hermes Web — passe 2 (08/12/2026)

Deuxième passe de réflexion. Elle remplace `DESIGN-SECTIONS.md` (passe 1) sur les points listés au §2.
Rien n'est codé. La maquette n'est pas modifiée.

## 1. Preuves nouvelles (lues et mesurées dans cette passe)

Documents du chantier lus en entier cette fois :
- `ARBORESCENCE-PARAMETRES-v4.md` : 10 entrées, 75 réglages, 8 cartes en plis **fermés**, « Hermes apparaît
  une fois ; le moteur s'appelle Engine », System = App updates + Health check, « un réglage porté par
  config.yaml agit au redémarrage, un réglage porté par une méthode agit tout de suite », trois mots d'effet
  (au redémarrage / prochaine session / immédiat).
- `COMPOSANTS.md` : règle 0 (le moteur gère, l'app se raccorde : pas de doublon de feature) ; règle 1 (un
  seul vocabulaire de contrôles) ; règle 6 (plis « avancé » fermés) ; §D (pas de menus flottants « ⋯ », pas
  de modale, actions en ligne).
- `FEATURES-MANQUANTES-v2.md` : §B défauts produits (dont 7 : deux mémoires, deux compactions, deux
  bibliothèques de prompts) ; §D 36 écrans à dessiner ; A.1 corrige le runtime llama.cpp.
- `05-trois-familles/README.md` : « chaque écran a un titre, un contenu et un pied d'actions » ; 29 écrans.

Mesures au navigateur (1440 × 900, sombre, puis 1100 et 900) :
- 29 écrans, 28 boutons d'ouverture, 0 bouton sans cible ; **7 écrans seulement ont un pied d'actions** ;
  **5 boutons Annuler/Fermer** dans toute la maquette ; **Échap ne fait rien** (aucun gestionnaire) ; le
  bouton qui ouvre est le seul qui referme (il bascule, avec `aria-expanded` correct).
- **46 lignes sans aucun contrôle**, dont **34 dans les sept plis « Avancé »** (Model 9, Engine 8, Permissions 4,
  Automation 3, Skills 4, Connectors 5, Appearance 1) ; les 12 autres sont des états (Analyse d'images, Voix —
  dictée et lecture, Partage de diagnostic, Mot de réveil, chiffres des statistiques, lignes produit, deux
  valeurs des modes).
- **13 sélecteurs à une seule option** : 12 dans Modes (« Modèle de la conversation ») et « Profil à
  exporter : default ». Un sélecteur qui n'offre qu'un choix n'est pas un choix.
- Doublon de libellé mesuré : le sélecteur « Résumé automatique » propose deux fois « selon le modèle
  principal ».
- Rail : 208 px de large ; volet 651 px à 1440, 892 à 1100, 692 à 900. À 1100 et 900 le volet est bien plein
  écran, mais le rail **reste vertical** (23 % de la largeur à 900). Le plan v4 (« sous 1100 px, rail
  horizontal, étiquettes de famille masquées ») n'est pas implémenté.
- Recherche du rail (`[data-recherche]`) : taper « thème » ouvre un pli **dans une autre section**, sans
  changer d'entrée : rien ne bouge à l'écran. « zzzz » n'affiche aucun vide. Aucun surlignage, aucun compte.
- Clavier : au vrai Tab, le focus est visible (contour orange 2 px) ✓. 77 interrupteurs, **0 sans nom
  accessible** ✓. Mais les portes sont homonymes : « Réglages » ×2, « Choisir » ×2, « Gérer » ×2,
  « Détails » ×2 — un lecteur d'écran annonce « Gérer » sans dire quoi.
- Tableaux : **0 élément `<table>`, 0 `<th>`** ; les tarifs, les raccourcis et les statistiques sont des
  `div` — un lecteur d'écran lit une suite de nombres sans en-têtes.
- Pastilles : le mot porte le sens (« actives », « par défaut », « au redémarrage ») ✓ ; mais le point
  « off » est quasi invisible en clair (0,915 de clarté sur blanc) et à 10 % de blanc en sombre.
- Contrastes : texte secondaire 5,76:1 (clair) et 6,01:1 (sombre) ; liens 5,2:1 et 6,37:1 — AA ✓.
- Aucun `localStorage`, aucun gestionnaire `Escape`, aucun `Ctrl+,` : les décisions 5 de `COMPOSANTS.md`
  (dernière entrée rouverte, raccourci d'ouverture) ne sont pas dans la maquette.

## 2. Ce que la passe 1 a raté (dix points, avec la preuve)

1. **J'ai félicité « Model ouvert en premier ».** L'arbre dit « 8 cartes en plis fermés » (v4 §Passe 2
   n°3) et le README dit « plis fermés au repos ». À l'écran, Model ouvert fait 1 275 px et cache les 7
   autres plis. Les 8 plis fermés tiennent en un écran : c'est la bonne ouverture.
2. **J'ai inventé trois mots d'effet** (« au prochain message », « à la prochaine conversation ») alors que
   le chantier en a trois, déjà écrits : « au redémarrage », « prochaine session », « immédiat » (le dernier
   ne s'affiche pas). Le vrai intrus est « Enregistrer · prochain tour » (bouton d'Instructions) : un
   quatrième mot que ni l'arbre ni le README ne prévoient.
3. **J'ai proposé « chaque ligne experte reçoit sa commande »** sans l'arbre : les plis « Avancé » groupent
   des clés de types différents (un booléen, un nombre, un choix, un paquet comme `openrouter.*`).
   Trente-quatre lignes sont dans ce cas. La bonne règle est plus fine (P3).
4. **J'ai recommandé « ⋯ pour le reste »** — contre la décision écrite : `COMPOSANTS.md` §D exclut les menus
   flottants, et la passe B a déjà un écran d'options. Les « ⋯ » des connecteurs, des prompts et des profils
   sont des intrus, pas des composants à généraliser.
5. **J'ai raté les doublons de features que la règle 0 interdit** : deux mémoires, deux compactions, deux
   bibliothèques de prompts (FEATURES §B n°7). Sur l'écran, « Résumé automatique » + « Seuil du résumé »
   peut cacher deux objets pour un, et « Bibliothèque de prompts » + « Presets » aussi.
6. **J'ai jugé les écrans sans en ouvrir un seul.** Vingt-deux des vingt-neuf n'ont aucun pied d'actions.
   Cinq boutons Annuler/Fermer en tout. Échap ne fait rien. Le README affirme « chaque écran a un pied
   d'actions » : c'est faux, mesuré.
7. **J'ai cru la recherche du rail fonctionnelle.** Elle ouvre des plis dans des sections cachées : l'action
   est invisible pour l'utilisateur. « Rien ne correspond » n'existe pas.
8. **J'ai écrit « conforme AA » sans mesurer les pastilles.** Le texte passe, mais l'état « off » repose sur
   un point invisible ; le mot le porte, donc ce n'est pas bloquant — mais il faut le savoir et le garder.
9. **J'ai laissé passer treize faux menus déroulants** à une seule option (douze dans Modes). À l'écran, un
   sélecteur qui n'offre qu'un choix est une promesse vide.
10. **J'ai accepté la carte « Hermes » dans System** sans voir que l'arbre (décision de nommage 1) dit le
    contraire : « Hermes apparaît une fois ; le moteur s'appelle Engine ». Ma D46 était juste, mais elle
    était une opinion ; elle est maintenant une conformité à une décision écrite.

Dérives de la documentation, à corriger avant la prochaine passe :
- FEATURES §D « Dans l'arbre, absent de la maquette 05 (7) » : la maquette les a (Apprentissage, Seuil du
  résumé, Dossier de travail, Barre latérale, Vérification automatique…) — la liste est antérieure à la
  passe A.
- FEATURES §D « 36 écrans » contre 29 livrés : l'écart n'est pas expliqué ; deux écrans du contrat manquent
  (navigateur et terminal avec choix du backend ; l'état « OAuth en cours »).
- Le tableau des preuves dit « aucun llama.cpp embarqué » ; A.1 dit le contraire (runtime supervisé,
  `config_defaults.py:2651`) et la maquette suit A.1. L'arbre doit être corrigé.

## 3. Les décisions de la passe 1 : ce qui change

- D2 (trois formes de bouton) : **précisée, pas changée**. La maquette a déjà `btn-quiet` / `btn-outline` /
  `btn-primary` ; le défaut est l'usage, pas l'invention : « Parcourir » (plein) et « Ajouter » (plein +
  champ) et « + Créer un profil » (contour) doivent descendre au même sens.
- D6 (effets) : **corrigée**. On garde les trois mots du chantier ; on supprime « prochain tour ».
- D8 (plis exclusifs) : **complétée** par P1 (fersés au repos + défilement).
- D10 (chaque valeur a sa commande) : **corrigée** par P3 (contrôle simple ou porte, jamais des pastilles
  seules).
- D26 (catégories de Skills repliées) : **tient**, et se justifie mieux : l'interrupteur par skill vit dans
  l'écran « Installés » ; les 10 lignes de l'entrée ne portent qu'un état, donc rien à replier de vivant.
- D30 (« ⋯ » pour le reste) : **retirée** (voir §2.4). Remplacée par P4.
- D32 (six groupes de Conversations) : **tient**, et s'appuie maintenant sur l'arbre : Composer, Voice,
  Prompt library, Defaults, Favorite models, Presets, Projects & folders, History, Artifacts.
- D33 (« Presets » + « + Nouveau prompt ») : **complétée** par P5 (deux bibliothèques = un doublon de
  feature à trancher).
- D37 (une seule ligne pour la barre latérale) : **confirmée** par l'arbre, qui n'a qu'un réglage « Layout —
  largeur de la colonne ; masquage ».
- D43 (Documents repliés) : **tient** ; la règle HIG citée est la bonne (une tâche reste une tâche).
- D46 (System = l'application seule) : **confirmée** par la décision de nommage 1 et par la carte
  [HERMES_OFFLINE] qui doit ouvrir Hermes › Engine.
- D49 (point du rail = action seulement) : **tient**.
- Tout le reste de D1 à D49 tient.

## 4. Décisions nouvelles (P)

P1. **Les 8 plis de Hermes sont fermés au repos.** Un clic ouvre, un seul à la fois, le pli ouvert vient en
haut du panneau, le résumé à droite dit l'état. Effet : l'entrée Hermes tient en un écran ; l'utilisateur
voit les huit sujets avant d'en choisir un.

P2. **Trois mots d'effet, et rien d'autre** : « au redémarrage » (config), « prochaine session »
(personnalité, paramètres experts), et rien pour « immédiat ». « prochain tour » disparaît.

P3. **Dans un pli « Avancé », une ligne est soit un contrôle, soit une porte.** Une clé simple reçoit son
contrôle : interrupteur (Daybreak, rechargement automatique, isolation des plugins, rattrapage des tâches,
`mcp_reload_confirm`, `destructive_slash_confirm`), menu de 2–5 choix (verbosité du texte, verbosité des outils,
routage par fournisseur, modèle des tâches, livraison), nombre avec unité (cache de prompt en minutes,
concurrence, délais de découverte MCP, `index_desc_limit`, `inline_shell_timeout`, `denial_breaker_threshold`),
champ + bouton (catalogue de modèles, adresse de models.dev). Un **paquet** de clés reçoit une porte nommée,
parce qu'un seul contrôle ne peut pas le dire : effort par modèle (`reasoning_overrides`), options OpenRouter,
stratégies de pool de clés, variables de gabarit (`template_vars`), sécurité acquittée
(`security.acked_advisories`), journaux (`logging.*`). Aucune ligne ne montre un état sans moyen d'agir ; le
partage exact se vérifie clé par clé en passe C.

P4. **Pas de « ⋯ ».** Une action principale en ligne quand elle existe (« Mettre à jour » à côté de « mise à
jour disponible »), une porte nommée pour le reste (« Gérer webchat-pilot », « Gérer les prompts »). Effet :
les trois « ⋯ » de la maquette (connecteurs, prompts, profils) deviennent des portes ; l'écran d'options
existant garde son contenu mais s'ouvre par le nom de l'objet.

P5. **Un objet, un moteur, un nom : les trois doublons de la règle 0.** Sur l'écran : la mémoire (Hermes ›
Memory) est la seule ; le résumé et son seuil décrivent la compression du moteur (une ligne de description
dit laquelle) ; la bibliothèque de prompts est celle du moteur (`system_prompts`) — si l'app garde sa liste
en dur, elle devient un pont, pas un second objet. Effet visible : « Bibliothèque de prompts » et
« Presets » restent deux choses, mais la description dit ce que chacune est, et aucune ne promet une copie.

P6. **Chaque écran a un pied : Annuler + Enregistrer, ou Fermer seul.** Échap ferme d'abord l'écran, puis le
volet. Enregistrer ferme et confirme (« Enregistré — au redémarrage »). Effet : 22 écrans à doter, 5 boutons
déjà conformes ; plus aucun cul-de-sac.

P7. **Une porte a un nom complet pour le lecteur d'écran.** Le libellé visible reste court (« Gérer »),
l'`aria-label` dit l'objet (« Gérer les tâches planifiées »). Mesuré : quatre familles d'homonymes.

P8. **Un choix à une seule option n'est pas un sélecteur.** On affiche la valeur et une porte « Choisir un
modèle » ; treize cas mesurés. Effet : plus de menu déroulant qui s'ouvre sur un seul choix.

P9. **La recherche du rail fait ce qu'elle promet, ou elle disparaît.** Elle change d'entrée, ouvre le pli,
amène la ligne en vue, surligne, compte (« 3 réglages trouvés »), et son vide dit « Rien ne correspond à
« xyz » » avec l'action « effacer ». Sinon on la retire : un champ qui ne fait rien coûte plus qu'il ne
rapporte.

P10. **Sous 1200 px, le rail rétrécit ; sous 600 px seulement, il passe en bandeau.** Mesuré et corrigé le
08/12 avec Material 3 (Google) : le rail d'icônes y fait 80 px, et le passage à un bandeau horizontal est
réservé aux écrans compacts (< 600 px). À 900 px — classe « expanded » chez Google — on garde donc le rail,
mais sans les libellés (80 px, icône seule, libellé au survol). La passe 3 disait « bandeau horizontal à
1100 px » : c'était faux pour un écran de bureau.

P11. **Les chiffres ont des en-têtes.** Les tarifs, les raccourcis et les statistiques deviennent de vrais
tableaux (`<table>`, `<th scope>`), ou reçoivent des rôles équivalents. Mesuré : zéro `<th>` aujourd'hui.

P12. **Langue : n'offrir que ce qui existe.** Le sélecteur propose « Français » et « English » ; si
l'interface n'est pas traduite, « English » est retiré ou marqué « à venir », et la ligne attend.

P13. **État « moteur éteint » : une seule maison.** Hermes › Engine porte l'état et l'action (« Démarrer ») ;
toutes les autres entrées affichent un bandeau court et laissent lire leurs valeurs locales (les
préférences de l'application ne dépendent pas du moteur). La carte [HERMES_OFFLINE] ouvre Engine (décision
déjà écrite, non implémentée : elle ouvre « Interface »).

P14. **« Dernier démarrage » et « Étapes du moteur » disent leur portée.** L'un est l'application, l'autre
le moteur ; leur nom le dit, et la porte de chacun est dans la bonne entrée (System / Engine).

## 5. Le patron des 29 écrans, et ses manques

Ce qui est bon, mesuré : l'écran est une carte dans le pli (x = 258, largeur 557 pour un volet de 651), sous
la ligne qui l'a ouvert ; un seul écran ouvert dans le pli ; le bouton d'ouverture porte
`aria-expanded` ; les champs ont un `aria-label` ; les pieds, quand ils existent, portent l'effet et l'action
(« au redémarrage · Enregistrer », « 8 affichés sur 53 · Suivants »).

Ce qui manque :
- 22 écrans sans pied : aucune sortie, aucune validation (Tâches planifiées, Objectifs, Autres Hermes,
  Coffre, Modèles favoris, Connexions par compte, Modèles de la machine, Liens publics, Statistiques…).
- Aucun « Enregistré » : l'utilisateur ne sait pas si son clic a agi (HIG : visibilité de l'état).
- Pas d'Échap ; le seul retour est le bouton d'ouverture (invisible en tant que retour).
- Le même mot pour quatre portes différentes (« Gérer », « Choisir », « Réglages », « Détails »).
- Les tableaux ne sont pas des tableaux (0 `<th>`).
- Deux écrans du contrat de la passe B ne sont pas dessinés : « Navigateur et Terminal » (choix du backend
  et interrupteurs) et l'état « OAuth en cours » (fournisseur, lien, code, annuler).
- Le patron est écrit nulle part : le README décrit les 29 contenus, pas la forme commune. À ajouter dans
  COMPOSANTS.md (§C, `ScreenShell` : titre, contenu, pied, Échap, `aria-expanded`).

## 6. La matrice des états (pensée pour la passe C)

Sept états transversaux ; quatre changent vraiment un écran : moteur éteint, liste vide, erreur, premier
démarrage. « En attente » est un pied, « recherche » un champ, « mobile » une mise en page.

| Entrée | Moteur éteint | Vide | Erreur | Premier démarrage |
|---|---|---|---|---|
| Hermes › Model | valeurs du dernier relevé, portes inactives sauf Connection | « aucun modèle choisi » + Choisir | pastille rouge + Vérifier | « choisissez un fournisseur » + une action |
| Hermes › Instructions | texte lisible et modifiable (fichier local) | champ vide + exemple | toast « n'a pas écrit » + texte gardé | exemple par défaut |
| Hermes › Memory | lecture seule | « mémoire vide » — aucune action (c'est normal) | Réessayer | mémoire vide |
| Hermes › Capabilities | « liste indisponible » + Réessayer (squelette) | moteur sans toolset : phrase + Réessayer | Alert + Réessayer | liste par défaut |
| Hermes › Permissions | mode « inconnu » + Réessayer | — | Réessayer | « Demander » par défaut |
| Hermes › Automation | listes désactivées, fuseau lisible | « 0 tâche » + Nouvelle tâche | Réessayer | 0 tâche |
| Hermes › Profiles | liste du dernier relevé | jamais vide (default) | Réessayer | 1 profil |
| Hermes › Engine | **la maison de l'état** : « éteint » + Démarrer + étapes lisibles | — | 3 essais + diagnostic | connexion à faire |
| Ajouts › Skills | comptes du dernier relevé | « aucun skill » + action en icône | 5024 : « la recherche du moteur est en panne, le filtre local marche » | 53 installés |
| Ajouts › Connectors | liste lisible, ajout inactif | « aucun serveur » + ajout | OAuth refusé/expiré | « ajoutez votre premier serveur » |
| Ajouts › Providers | clés lisibles, tests inactifs | fournisseurs vides → **parcours guidé (3 pas)** | clé refusée : rouge + Vérifier | parcours guidé |
| Application › Conversations | aucun effet (préférences locales) | — | — | valeurs par défaut |
| Application › Modes | sélecteurs de modèle inactifs | — | — | un seul modèle : valeur + Choisir (P8) |
| Application › Appearance | aucun effet | — | — | suit le système |
| Application › General | aucun effet | — | — | — |
| Application › Data & Privacy | liste locale | « aucun document » + action | Réessayer | — |
| Application › System | état du service dans le dernier démarrage | — | Alert + Réessayer | première vérification |

Règles qui sortent de la matrice :
- un seul endroit porte l'action de reprise (Engine), les autres disent l'état en une ligne ;
- un vide de liste porte UNE action (règle de l'arbre pour les Ajouts), jamais un gros bouton ;
- l'erreur d'une liste ne vide jamais la liste : elle s'affiche au-dessus, avec Réessayer (le socle a
  `Alert`) ;
- l'attente est un squelette dans la liste, pas un spinner central (`COMPOSANTS.md`).

## 7. Trois personas sur le volet (marche, pas score)

Alex (pressé, clavier) :
- les 8 plis fermés (P1) lui donnent les huit sujets en un écran : il atteint Appearance en 1 clic + 1 Tab ;
- Ctrl+, annoncé mais absent : il cherche le raccourci et ne le trouve pas ;
- les écrans ne se ferment pas à Échap : il clique deux fois le même bouton ;
- « Enregistrer » sans retour : il ne sait pas si c'est pris.

Sam (lecteur d'écran, clavier seul) :
- 77 interrupteurs nommés, focus visible ✓ ;
- quatre familles de portes homonymes (« Gérer » ×2…) : il entend le même nom pour des choses différentes ;
- les tableaux ne sont pas des tableaux : les tarifs se lisent « hermes-4-70b 0,30 1,20 » ;
- les plis sont des `<details><summary>` natifs : Entrée les ouvre ✓.

Riley (bords) :
- 53 skills : « 8 affichés sur 53 » + Suivants ✓, mais la recherche ne dit pas combien elle trouve ;
- 0 tâche, 0 serveur, 0 compte : les vides existent, sauf dans Providers (parcours guidé non dessiné) ;
- un nom très long dans une ligne : la description coupe à 288 px (D13) et le libellé ne coupe pas
  (à vérifier dans l'UI réelle) ;
- recharger la page perd l'entrée courante et l'écran ouvert (pas de `localStorage`).

## 8. Ce qui tient (ne pas rouvrir)

Les trois familles et le rail (10 entrées, deux étiquettes, un point seulement pour ce qui demande une
action) ; les plis comme unité de sujet ; l'effet dit par un mot ; l'écran sur place, jamais une modale ;
le pied d'attente ; le contraste ; le focus visible ; les interrupteurs nommés ; les comptes réels dans les
accroches ; Appearance et Modes comme étalons de vocabulaire ; « pas de doublons » comme loi ; les sept états
comme passe C.

## 9. Décisions tranchées le 08/12

1. **Conversations** : six groupes nommés (D32), noms retenus tels quels — Barre d'envoi · Voix et saisie ·
   Pendant un tour · Modèles et prompts · Dossiers et historique · Statistiques d'usage.
2. **Skills** : catégories repliées par défaut (D26).
3. **« Presets »** (D33) ; la bibliothèque de prompts est celle du moteur (P5) — elle devient un pont si l'app
   garde sa liste en dur.
4. **Ordre des plis de Hermes : inchangé**, celui du produit (Model, Instructions, Memory & context,
   Capabilities, Permissions, Automation, Profiles, Engine). Raison : à huit plis fermés, l'ordre est une table
   des matières ; il raconte une histoire — le modèle, la façon de parler, ce qu'il retient, ce qu'il sait
   faire, ce qu'il a le droit de faire, ce qu'il fait seul, les autres instances, le moteur. On le réordonnera
   sur les chiffres d'usage réels, pas sur une intuition.
5. **Un pli « Avancé » par bloc**, sauf quand le bloc n'a qu'un réglage expert : Appearance remonte sa ligne en
   clair, sans pli.
6. **English : l'application n'a aucune traduction.** Vérifié le 08/12 : aucun fichier de langue, aucune chaîne
   anglaise dans `src/`. Donc « Langue » n'offre pas « English » ; la ligne affiche « Français » comme une
   valeur (pas un sélecteur) et la description dit « L'interface n'existe qu'en français pour l'instant ».
   « English » apparaîtra quand la traduction existera. Traduire l'interface est un autre chantier.
7. **Lignes expertes : P3 s'applique** — un contrôle pour une clé simple, une porte pour un paquet. L'estimation
   « 6 contrôles / 13 portes » de la passe 1 était fausse : il y a 34 lignes, une majorité de contrôles, et six
   paquets identifiés.

Reste à trancher, rien de bloquant : traduire l'interface un jour ; le nom français de « Presets » si
l'anglais gêne.

## 10. État

Fait : documents du chantier lus en entier ; 29 écrans et la recherche mesurés ; deux thèmes, trois largeurs ;
clavier, noms accessibles, tableaux, pastilles, contrastes ; 49 décisions de la passe 1 revues (10 corrigées ou
complétées, 1 retirée) ; 14 décisions nouvelles ; matrice des états ; trois personas ; **sept questions
tranchées le 08/12 (§9)** ; **trois dérives de documentation corrigées** (FEATURES §D deux fois, arbre v4 sur
llama.cpp) ; **la traduction de l'application vérifiée absente**.
Reste : la passe C (les sept états, à dessiner sur la matrice) ; puis l'UI réelle en trois lots. Aucune ligne
de code avant.
