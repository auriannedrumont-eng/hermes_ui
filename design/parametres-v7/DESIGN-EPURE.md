# Paramètres Hermes Web — l'épuration : moins de choses à l'écran (09/12/2026)

Verdict de l'utilisatrice (09/12) : « la maquette est trop chargée visuellement, pas assez épurée ».
Passe de conception. Au moment de cette passe, rien n'était codé ; la maquette 05 et la page d'aperçu
n'étaient pas modifiées.
**Verdict de l'utilisatrice (09/12) : « ok » — les neuf mouvements sont retenus ; le dixième est appliqué sur
recommandation.** Mise en œuvre et mesures : §12.

## 1. Chargé, regardé, non regardé

- Skills : `impeccable` (SKILL.md, `reference/distill.md` — « strip to its essence »,
  `reference/operate.md`, `references/apple-hig-settings.md`), `design-polish`, `settings-menu-architecture`
  (passe de conception sans code), `hermes-web`.
- `impeccable context --target src/app/parametres-apercu/page.tsx` : pas de PRODUCT.md ni DESIGN.md ;
  l'implémentation existante fait autorité (raffinement, pas refonte) ; détecteur à lancer après
  modification, pas maintenant.
- Non chargées : les pages HIG en ligne (seule la version condensée de la skill), `critique-rubric.md`,
  `craft-floor.md` (aucune édition).
- Regardé à 1440 × 900, sombre :
  - page d'aperçu (`http://127.0.0.1:3000/parametres-apercu`, la version servie) : au repos, « Model »
    ouvert, « Capabilities » ouvert ;
  - maquette 05 : Hermes (Model ouvert), Conversations, Skills, Providers, Appearance, et un écran
    secondaire ouvert (« Paramètres experts »).
- Non regardé : Modes, General, Data & Privacy, System, Connectors ; les 28 autres écrans ; le thème clair ;
  toute autre largeur que 1440 × 900 ; le mobile.
- Documents du chantier lus en entier : `ARBORESCENCE-PARAMETRES-v4.md`, `COMPOSANTS.md`,
  `COMPOSANTS-SHADCN.md`, `DESIGN-SECTIONS.md` (v1), `-v2.md`, `-v3.md`, `UI-SECTIONS.md`,
  `FEATURES-MANQUANTES-v2.md`, `05-trois-familles/README.md`. Non relus : `LIVRAISON.md`, `SPEC.md`.

## 2. Mesures

« Morceaux de texte » = fragments de texte visibles ; « cadres » = éléments visibles portant une bordure ;
« commandes » = boutons, champs, listes, interrupteurs, onglets, curseurs visibles.

| Écran | Morceaux | Mots | Tailles de texte | Cadres | Commandes | Hauteur du panneau |
|---|---|---|---|---|---|---|
| Aperçu, pli « Model » ouvert | 41 | 121 | 4 (14 · 13,5 · 12,5 · 12) | 9 | 13 | 718 px |
| Maquette 05, Hermes (Model ouvert) | 50 | 187 | 4 (19 · 14 · 12,5 · 11) | 18 | 19 | 1 275 px |
| Maquette 05, Conversations | 36 | 195 | 4 | 14 | 15 | 1 984 px |
| Maquette 05, Skills | 53 | 178 | 4 | 7 | 7 | 1 032 px |
| Maquette 05, Providers | 52 | 169 | 4 | 14 | 4 | 1 302 px |
| Maquette 05, Appearance | 33 | 131 | 5 | 11 | 13 | 900 px |

Maquette 05 en entier (dix entrées, pliés inclus) : **221 lignes de réglage, 212 avec une phrase
d'explication (95,9 %)** ; **1 929 mots de phrases pour 558 mots de noms : les phrases font 77,6 % de la
lecture** ; 172 pastilles ; 136 boutons (97 discrets, 32 pleins, 6 contours) ; 77 interrupteurs ;
39 menus déroulants ; 34 textes en police de code ; 20 « chips » ; 13 segmentés ; 14 compteurs ± ;
10 phrases d'accroche (une par entrée) ; 29 écrans.

Aperçu : deux polices (système + Geist Mono, cette dernière en italique pour les résumés de pli), trois
graisses ; pastilles à contour (« prochaine session », « au redémarrage », « aucun », « 2 modèles tarifs »).

## 3. Diagnostic : la cause est la ligne, pas l'espace autour

La ligne de réglage porte **quatre places** — un nom, une phrase d'explication, une pastille, une commande —
et parfois un lien en cinquième. Un écran en aligne huit à vingt-deux : la charge vient de leur multiplication.
L'aperçu en ligne applique proprement le socle retenu (`Item` titre + description + actions, `Badge` dans le
déclencheur de pli, `StateBadge` sur les lignes — `COMPOSANTS-SHADCN.md` §1 et §2) : il a deux fois moins
de cadres que la maquette 05 et plus de liens orange, et il reste chargé pour la même raison. Espacer ou
harmoniser ne suffit pas : il faut retirer des places à la ligne.

Sept sources, du plus lourd au plus léger :
1. **Les phrases d'explication** : 77,6 % des mots. Presque toutes répètent le nom (« Heure des messages —
   L'heure devant chaque message. », « Thème — L'apparence de l'interface, claire ou sombre. »,
   « Animations — Suit d'abord la préférence du système. »).
2. **Les pastilles et les points** : 172. La plupart disent un état normal : « actives » ×10 dans Skills,
   « tout répond » ×3 dans Providers, « au redémarrage » ×9 dans le pli Avancé de Model.
3. **Les résumés de pli à trois faits**, en italique et en police de code : « 0 tâche · aucun objectif ·
   Europe/Paris », « demander à chaque fois · 4 formes de demandes ». Une deuxième colonne de texte, en
   face des noms.
4. **Les voix typographiques** : quatre tailles, trois à cinq graisses, deux polices, de l'italique. Chaque
   morceau a un costume différent, l'œil ne groupe rien.
5. **Les sortes de commandes visibles ensemble** : dans « Model », un menu, un segmenté à cinq crans, un
   interrupteur, un tableau et des liens.
6. **Les cadres dans les cadres** : le volet, le pli, puis le tableau des tarifs ou l'écran ouvert
   (mesuré : un cadre de 557 × 265 px dans le pli).
7. **L'orange** (maquette 05) : liens (« Détails », « Réglages », « Choisir », « Vérifier »), points,
   boutons, interrupteurs, la valeur « 19 % », le mot « hermes » dans une phrase. L'aperçu a déjà retiré
   l'orange des liens.

S'y ajoutent les dix phrases sous les titres d'entrée, que la règle du 25/11 interdit déjà (zéro phrase
explicative).

## 4. Les neuf mouvements

Chaque mouvement se lit par son effet à l'écran.

**E1. Une ligne = un nom + une valeur. Rien d'autre.**
Plus de phrase sous les noms. La valeur dit l'état présent ; s'il n'y a pas d'état simple, elle dit ce
qu'on trouve derrière. Quatre mots au plus.
Exemples : « Agents délégués — Jusqu'à 10 en parallèle › » ; « Paramètres experts — Température, plafond… › » ;
« Mises à jour — À jour › ».
Si un nom reste obscur, on le renomme (règle déjà écrite : un libellé qui doit être expliqué est un libellé
raté). S'il reste un cas vraiment difficile, un « i » ouvre une infobulle : l'app a déjà ce composant
(`src/components/shared/info-tip.tsx`, ouvert au survol, au clavier et au tap).
Une ligne à interrupteur, à segmenté ou à curseur garde sa commande à la place de la valeur.

**E2. À droite d'une ligne, une seule chose : une valeur, ou une commande, ou une flèche. Jamais deux.**
Effet : la pastille disparaît des lignes à interrupteur et des lignes à flèche ; « Maintenance » ne porte
plus un interrupteur et une porte ensemble.

**E3. Un pli fermé dit une seule chose.**
Texte gris simple, quatre mots au plus (22 caractères au plus dans les huit exemples), pas d'italique, pas de
police de code, pas de point, pas de pastille à contour.
« Model — hermes-4-70b › », « Instructions — Par défaut › », « Memory & context — Mémoire vide › »,
« Capabilities — 18 outils actifs › », « Permissions — Demander à chaque fois › »,
« Automation — Aucune tâche › », « Profiles — default › », « Engine — Connecté › ».

**E4. L'effet (« au redémarrage », « prochaine session ») ne s'écrit plus sur les lignes. Il se dit quand il
compte : après le changement.**
Effet : plus aucune pastille « au redémarrage » au repos. Quand un réglage qui attend est touché, la ligne
du bas du volet le dit et reste affichée jusqu'au redémarrage (elle existe : `settings-panel.tsx:366`).
Sur un écran qui a un bouton Enregistrer, la confirmation le dit (« Enregistré — au redémarrage »).
Les trois mots d'effet du chantier sont gardés.

**E5. Un état normal ne s'affiche pas. Seule l'exception a une couleur, et toujours avec un mot.**
Effet : plus de points verts, plus de « actives » ×10, plus de « tout répond ». « NVIDIA — Clé refusée › »
reste en rouge ; « Mise à jour disponible » en orange. Prolonge la règle déjà décidée pour le rail (un point
seulement pour ce qui demande une action).

**E6. Deux tailles de texte, une police, ni italique ni police de code au repos.**
14 px pour les noms et les valeurs ; 12,5 px pour les étiquettes de groupe, les notes et les étiquettes de
famille du rail — les deux crans du dépôt (son échelle : 11 · 12,5 · 14 · 15 · 17 · 19 · 26 px ; 12 et 13,5,
utilisés par l'aperçu d'avant, y sont interdits) ; le titre garde sa taille. Trois graisses en tout (normal,
demi-gras pour les titres de pli et les étiquettes, gras pour le titre). La police de code reste
seulement là où l'on lit ou copie un texte brut (journal du moteur, diagnostic).

**E7. L'orange a trois usages : interrupteur allumé, entrée active du rail, bouton principal (un seul par
écran).**
Effet : portes et renvois redeviennent du texte simple avec leur flèche (› ou ↗) ; aucune valeur en orange.
Conforme à la règle des couleurs déjà décidée (une signification par couleur).

**E8. Moins de commandes visibles.**
Au-delà de trois choix, un menu qui montre la valeur en cours (« Effort de raisonnement — Moyen ⌄ ») et non
cinq mots côte à côte. Le segmenté reste pour deux ou trois choix qu'on bascule souvent (Thème,
Demander / Auto, Touche Entrée). Les tableaux vivent derrière une porte (« Tarifs — 2 modèles tarifés › »).
Un pli ouvert ne contient aucun cadre intérieur.

**E9. De l'air, peu de cadres.**
Lignes de 44 px au moins ; 24 à 32 px entre groupes ; un filet court entre les lignes (il commence au nom),
aucun entre les groupes ; le contenu d'un pli ouvert en retrait de 12 px sous son titre ; pas de phrase
sous le titre de l'entrée ; la recherche du rail garde sa loupe et perd son cadre (le cadre vient au clic).

**E10 (facultatif — change un choix d'avant). Un écran ouvert remplace la liste.**
Aujourd'hui l'écran s'insère sous sa ligne, dans un cadre, entre les lignes voisines. Proposition : il prend
la place de la liste dans le volet, avec « ‹ Model » en haut pour revenir ; Échap revient.
Pour : une seule chose à l'écran, plus de cadre dans le pli, et un retour qui vaut « Fermer ».
Contre : on ne voit plus les lignes voisines.

## 5. Avant / après — le pli « Model » (aperçu en ligne)

Aujourd'hui (mesuré) : 41 morceaux de texte, 121 mots, 9 cadres, 4 tailles de texte. Chaque ligne : un nom,
une phrase, une pastille, un lien.

Demain — **mesuré sur l'aperçu corrigé, pli ouvert avec sa ligne de titre : 19 bouts de texte, 44 mots,
2 cadres, une taille de texte, 501 px de haut** (l'esquisse comptait 17 bouts et 41 mots hors la ligne de
titre) :

```
Model                                   hermes-4-70b  ⌃
    Modèle de conversation               hermes-4-70b  ⌄
    Effort de raisonnement                        Moyen  ⌄
    Coût affiché sous les réponses                   [●]
    Tarifs                             2 modèles tarifés  ›
    Paramètres experts                 Température, plafond…  ›
    Modèles auxiliaires                  Titre, résumé, vision  ›
    Agents délégués                    Jusqu'à 10 en parallèle  ›
    Modèles de repli                                Aucun  ›
    Fournisseurs et clés                  3 fournisseurs  ↗
Instructions                                      Par défaut  ›
Memory & context                                Mémoire vide  ›
Capabilities                              18 outils actifs  ›
Permissions                           Demander à chaque fois  ›
Automation                                    Aucune tâche  ›
Profiles                                           default  ›
Engine                                           Connecté  ›
```

## 6. Effet sur les autres entrées regardées

| Entrée | Aujourd'hui | Avec les neuf mouvements |
|---|---|---|
| Conversations | 22 lignes à phrase, 1 984 px | 22 lignes nom + interrupteur, six groupes : environ 1 150 px (estimation) |
| Skills | 10 lignes « ● actives » en gras et police de code, puis 5 lignes à pastille et lien orange | « Installés — 53 skills › », « Découvrir › », « Créer un skill › », « Mises à jour — À jour › », « Maintenance — Activée › », « Sources — 2 › » |
| Providers | une carte par fournisseur, clés en police de code, « ● tout répond » | « OpenRouter — 3 clés · 12 modèles › », « ZAI — 1 clé · 4 modèles › », « NVIDIA — Clé refusée › » ; une ligne par service |
| Appearance | 9 lignes à phrase, valeur « 19 % » en orange | 9 lignes nom + commande, valeur en gris |
| Capabilities | pastille + renvoi sur la même ligne | « Recherche web [●] » et, en dessous, « Clé Tavily — active ↗ » |

## 7. Ce que cela change des décisions d'avant

- Ligne de réglage : `Item` titre + description + actions et `StateBadge` (`COMPOSANTS-SHADCN.md` §1, §2 ;
  `SettingRow` libellé + description + badge, `COMPOSANTS.md` §B) → nom + valeur ou commande.
  `ItemDescription` ne sert plus au repos.
- Colonne de droite « état · commande · effet · porte » (passe 1) → une seule chose (E2).
- Segmenté de 2 à 5 choix (`COMPOSANTS.md`, règle 1) → de 2 à 3 (E8).
- Effet sur les lignes (passe 1 ; passe 2 « trois mots d'effet ») → après le changement (E4) ; les trois mots restent.
- Résumé de pli en `Badge` à contour (`COMPOSANTS-SHADCN.md` §5 Hermes) → une valeur en texte gris (E3).
- Titre d'entrée + une phrase (`EntryHeader`, `COMPOSANTS-SHADCN.md` §1 ; `UI-SECTIONS.md`) → titre seul (E9).
- Facultatif : écran en `Card` sous sa ligne (passe B ; `COMPOSANTS-SHADCN.md` §3 n°8) → remplace la liste (E10).

## 8. Ce qui ne change pas

Les trois familles et le rail de dix entrées ; les plis, un seul ouvert à la fois, fermés au repos ; l'écran
sur place, jamais de fenêtre modale ; aucun réglage retiré ni perdu (les neuf mouvements retirent de
l'affichage, pas des réglages) ; le contraste, le focus visible, les interrupteurs nommés ; les comptes
réels ; « pas de doublons » ; les quatre signes d'action (plein, contour, lien, lien « ↗ ») ; les étiquettes de
groupe en 12 px gris.

## 9. Risques et parades

1. **Un nom technique sans sa phrase devient obscur.** Parade : renommer d'abord ; garder le « i » pour le
   reste. Noms à revoir en premier : Jauge de contexte, Agents délégués, Modèles auxiliaires, Modèles de
   repli, Presets, Règles du dossier.
2. **Un résumé à un fait cache les deux autres.** Assumé : le fait le plus utile suffit, les autres sont à un clic.
3. **Un menu déroulant cache ses options.** Parade : segmenté gardé pour deux ou trois choix fréquents.
4. **L'effet dit après le changement surprend.** Parade : la ligne d'attente reste en bas du volet jusqu'au
   redémarrage.

## 10. Ce que cette passe n'a pas couvert

Le thème clair (le gris des valeurs y est mesuré AA depuis la passe 2 : 5,76:1) ; les largeurs sous 1200 px ;
l'infobulle au doigt ; les 28 écrans non ouverts ; le contenu des écrans secondaires (ils suivront la même
ligne) ; les états de la passe C. Les chiffres « après » du §5 étaient des estimations ; ils sont mesurés au §12
(objectif pour « Model » ouvert : 20 morceaux, 45 mots, 3 cadres, 2 tailles — atteint : 19, 44, 2, 1).

## 11. Repéré au passage (hors sujet)

- L'aperçu en ligne ne montrait pas les étiquettes de famille « Ajouts » et « Application » dans le rail
  (décision de l'arbre v4) : remises le 09/12.
- Jusqu'au 09/12, les documents du dossier `parametres-v7`, la maquette 05, ses générateurs et ses quinze
  partiels n'étaient pas enregistrés dans git (le commit 213 ne contient que les composants). Enregistrés le
  09/12 (218) ; `sonde-donnees.json` reste hors dépôt et ignoré (titres de conversations de la gateway
  locale : le dépôt est public).
- Deux entrées du rail partagent la même icône (Skills et Data & Privacy ; Providers et System).

## 12. Verdict et mise en œuvre (09/12)

Verdict : « ok » — les neuf mouvements sont retenus ; le dixième (l'écran remplace la liste) est appliqué
sur recommandation, faute de refus.

Fait, sur la page d'aperçu `src/app/parametres-apercu/page.tsx` (données fictives, panneau réel intact) :
- les huit plis de Hermes en ligne « nom + valeur » : plus de phrase sous les noms, plus de pastille, plus de
  point ; un pli fermé dit une valeur (« Model — hermes-4-70b ») ;
- à droite d'une ligne, une seule chose : une valeur, une commande ou une flèche ; lignes de 44 px, groupes
  séparés de 24 px, contenu d'un pli en retrait de 12 px, filet court entre les lignes ;
- « au redémarrage » ne s'écrit plus sur les lignes : toucher un réglage qui attend fait paraître en bas
  « En attente — 1 réglage appliqué au redémarrage du moteur » ; « Enregistrer » répond « Enregistré —
  appliqué à la prochaine session » ;
- une taille de texte dans un pli (14 px), une police, ni italique ni police de code ; 12,5 px pour les
  étiquettes ; orange sur les interrupteurs allumés, l'entrée active du rail et le bouton plein ;
- « Effort de raisonnement » en menu qui montre la valeur ; les tarifs derrière une porte ; aucun cadre
  à l'intérieur d'un pli ;
- cinq écrans de Model dessinés (Tarifs, Paramètres experts, Modèles auxiliaires, Agents délégués, Modèles de
  repli) : ils prennent la place de la liste, « ‹ Model » ou Échap revient, le focus revient à sa porte ;
  les dix autres portes ouvrent un écran qui dit qu'il n'est pas encore dessiné ;
- les renvois (Fournisseurs et clés, Clé Tavily, Règles du dossier, Mise à jour de l'application) disent
  leur cible dans une note du bas du volet.

Noms changés pour se passer de leur phrase : « Coût des réponses » → « Coût affiché sous les réponses » ;
« Petits modèles auxiliaires » → « Modèles auxiliaires » ; « Aucun modèle de repli » → « Modèles de repli —
Aucun » ; « L'application se met à jour dans System » → « Mise à jour de l'application ». Deux boutons
passent derrière une porte (« Envoyer… », « Importer » / « Exporter »). Aucun réglage retiré : 36 lignes et
2 zones de texte avant, 36 et 2 après.

Mesuré sur le rendu servi (1440 × 900), pli « Model » ouvert avec sa ligne de titre :

| | Avant | Après |
|---|---|---|
| Bouts de texte | 41 | 19 |
| Mots | 121 | 44 |
| Tailles de texte | 4 | 1 |
| Polices | 2 | 1 |
| Cadres (hors filets) | 9 | 2 |
| Commandes | 13 | 10 |
| Hauteur du pli | 718 px | 501 px |

Vérifié par vraie souris et vrai clavier sur le build servi : ouverture d'un pli, entrée dans un écran,
retour par le bouton et par Échap, focus rendu à la porte, compteur ±, « Enregistrer » et sa confirmation,
interrupteur et ligne d'attente, note d'un renvoi ; aucun débordement, aucune troncature, aucune erreur
console ; sombre et clair ; chaque ligne des huit plis et des cinq écrans finit au même bord.

Appris en route : deux relances de 2 minutes ont été payées pour l'alignement à droite (une ligne sans
interaction garde une largeur automatique ; le bouton d'une ligne a besoin d'une largeur pleine). Mesurer le
bord droit de chaque ligne, dans tous les états, avant de reconstruire.

Non vérifié le 09/12 : l'état de survol, les largeurs sous 1200 px, le thème clair sur les écrans ouverts,
les noms longs. Vérifié le 10/12 — voir la fin de §13.

## 13. Marquage du pli ouvert — trois essais à l'écran (09/12)

Demande de l'utilisatrice : « lorsqu'un accordéon est déplié, des bordures colorées afin de le distinguer,
à moins d'une meilleure idée ».

Pourquoi ne pas partir sur la bordure : elle remet un cadre (mouvement 9) et un quatrième usage de l'orange
(mouvement 7) ; et un trait orange ressemble au liseré de focus clavier, qui est aussi terracotta — on ne
saurait plus si le pli est ouvert ou simplement sous le focus.

Trois marquages sont mis côte à côte sur la page, à basculer par un sélecteur d'essai au-dessus du volet
(« Essai — marquage du pli ouvert », à retirer après choix) :

| Essai | Effet à l'écran | Mesuré |
|---|---|---|
| Teinte (recommandation) | le pli ouvert porte un fond très pâle de la marque, coins arrondis, sans trait | marque à 16 % en sombre, 12 % en clair, rayon 12 px, le bloc s'étend de 12 px de chaque côté du texte |
| Titre gras | seul le titre du pli ouvert devient gras | graisse 500 → 700, rien d'autre |
| Bordure (l'idée demandée) | un trait fin de la marque autour du pli ouvert, coins arrondis | 1 px, marque à 60 % |

Recommandation : Teinte — même langage que l'entrée active du rail (« ce qui est actif ici »), sans trait,
donc sans confusion avec le focus. Si elle paraît trop discrète : Teinte plus titre gras.

Vérifié sur le rendu servi, en vrais clics : les trois essais basculent à chaud, sombre et clair ; le dernier pli
(Engine) porte bien son trait ou sa teinte sur ses quatre côtés ; chaque ligne reste alignée (écart 0) ; aucune
erreur console.

Choix de l'utilisatrice : **Teinte** (09/12). Appliquée (222) : le sélecteur d'essai est retiré, il ne reste
que la teinte. Vérifié le 10/12 sur le rendu servi de la révision `951c447`, en vrais clics : pli « Model »
ouvert — marque à 16 % en sombre, 12 % en clair, rayon 12 px, sans trait, bloc étendu de 12 px de chaque
côté du texte ; plus aucun sélecteur d'essai ; aucune erreur console.

Les quatre points « non vérifié » de §12 sont clos sur le même rendu :

| Point | Mesuré |
|---|---|
| Survol d'une porte | transparente au repos, fond du texte à 5 % survolée, coins arrondis (pseudo-état forcé : la souris du harnais ne sait pas le jouer) |
| Largeurs sous 1200 px | 1024, 900 et 760 px : aucun débordement, rail de 208 px, volet réduit |
| Thème clair, écrans ouverts | Tarifs et Paramètres experts : lisibles, teinte à 12 %, aucune erreur console |
| Noms longs | nom et valeur tronqués en points de suspension, ligne à 44 px, flèche au bord droit |

Base de comparaison de l'entrée Hermes relevée avant de dessiner les neuf autres entrées : huit plis
(501, 333, 343, 457, 277, 189, 145, 300 px de haut) et cinq écrans (leur texte).

## 14. Frontière des trois familles — remarque de l'utilisatrice (10/12)

Remarque : « Tavily est répertorié dans Hermes, alors que c'est un ajout. » Puis : « corrige, mais réfléchis
d'abord, puisque parfois plusieurs maisons sont possibles ; des liens croisés, ou une meilleure idée. »

Constat d'origine : la ligne « Clé Tavily — Active ↗ » de Hermes › Capabilities ne vient pas de l'arbre v4, qui
dit l'inverse (« Web search — activation ; la clé vit dans Providers »), mais des seize renvois de
`DESIGN-SECTIONS-v3.md` (08/12) : des liens posés en permanence dans Hermes vers les autres entrées.

### Une maison, et trois outils pour l'autre endroit

Un réglage vit à un endroit : l'entrée de son SUJET (les trois familles de l'arbre v4). Quand un sujet pourrait
vivre à deux endroits (il est utilisé depuis les deux), l'autre endroit ne porte jamais une copie. Il porte un
seul de ces trois outils, du plus discret au plus visible :

| Outil | Quand | Forme à l'écran |
|---|---|---|
| 1. L'état | toujours | la valeur en gris, sans lien : « Version du moteur — 0.23.3 » |
| 2. Le lien de secours | seulement quand quelque chose manque ou demande un geste | la ligne devient une porte au moment du besoin : « Génération d'images — Clé manquante › » (mène à Ajouts › Providers) |
| 3. Le lien permanent | rare : un sujet qu'on va chercher depuis deux endroits par habitude, et DANS un écran, jamais dans une liste | une ligne, nommée par sa cible, qui dit son état : dans l'écran de mise à jour, « Moteur — À jour » |

Deux compléments : un vrai doublon (une même chose sous deux noms) se fusionne, il ne se lie pas ; la recherche
du volet (prévue par la maquette) remplace le reste des liens, puisqu'elle trouve un réglage là où il vit.

Traduction pour Hermes : rien d'ajouté ne s'y affiche tant que tout est en place ; le nom d'un fournisseur ou
d'un service n'y apparaît jamais ; une capacité qui manque de son ajout le dit par son état et, ce seul cas,
mène vers Ajouts.

### Décisions, cas par cas (aperçu Hermes : lignes servies lues contre l'arbre v4 et `src/lib/settings.ts`)

| Ligne ou sujet | Ce qu'il en est | Décision |
|---|---|---|
| Capabilities › Clé Tavily | la clé d'un service : un ajout | retirée ; outils 1 et 2 sur « Recherche web » |
| Model › Fournisseurs et clés | un ajout ; lien permanent alors qu'il n'était prévu que sans modèle | retirée ; outil 2 quand la liste des modèles est vide (« Aucun modèle — Ajouter un fournisseur › ») ; à l'usage, la liste des modèles se terminera par « Gérer les modèles… », dans le contrôle, pas dans la liste |
| Engine › Mise à jour de l'application | un réglage de l'application | retirée ; Engine reçoit « Mise à jour du moteur » (l'arbre : Version & updates) ; outil 3 entre les deux écrans de mise à jour seulement |
| Engine › Partage de diagnostic | le geste, posé à côté des étapes ; l'autorisation vit dans Data & Privacy | retirée de la liste : autorisation et geste vivent dans Data & Privacy ; l'écran des étapes garde le geste, qui mène à Data & Privacy s'il n'est pas autorisé (outil 2) |
| Capabilities › Recherche web | le bouton « Web » de la barre d'envoi (`hermes.tools.web`) | une seule ligne, la capacité, avec son état ; le bouton est décrit dans Conversations avec les autres boutons |
| Capabilities › Recherche web et lecture des pages · Recherche web seule | deux modes du moteur (toolsets `web` et `search`) ; aucun réglage de l'application sous ces noms | retirées de la liste ; à dessiner dans l'écran de la capacité si le besoin s'en fait sentir |
| Capabilities › Lecture à voix haute · Conversations › Voix de lecture | un même sujet vu de deux endroits : l'outil de lecture du moteur, et le bouton qui lit une réponse | fusion : la voix vit dans Conversations (dictée, voix, lecture automatique) ; rien dans Capabilities |
| Capabilities : Navigateur, Terminal et fichiers absents | deux des quatre capacités natives de l'arbre | ajoutées |
| Instructions › Règles du dossier | dépend du dossier de travail, qui vit dans Conversations | outil 1 : l'état (« 2 fichiers de règles ») ; outil 2 seulement sans dossier (« Aucun dossier › ») |
| Icônes du rail | bouclier sur Appearance, document sur Data & Privacy (celui de Skills), serveur sur Providers et System, silhouette sur General | corrigées : palette (Appearance), curseurs (General), bouclier (Data & Privacy), disque (System) |

Conformes, rien à changer : Instructions hors la ligne « Règles du dossier », Memory & context, Permissions,
Automation, Profiles, et Model hors « Fournisseurs et clés ». Laissé tel quel : « Coût affiché sous les
réponses » dans Model (l'arbre v4 l'y range).

Sur l'aperçu, le pli fermé « Capabilities » dit « 4 sur 5 actives » : la génération d'images y joue le rôle du
cas où l'ajout manque.

## 15. Suite

1. FAIT (10/12) — Teinte retenue ; sélecteur d'essai retiré (222).
2. Son regard sur le reste de l'aperçu « Hermes ».
3. FAIT (11/12) — les neuf autres entrées de l'aperçu (commits 224 à 226), dessinées depuis des données
   (`donnees-types.ts`, `donnees-ajouts.ts`, `donnees-application.ts`) par un rendu générique qui réutilise
   `Pli`, `Liste`, `Ligne`. Skills, Providers, Appearance et Conversations sont à plat (§6), leur pli
   « Avancé » fermé ; Connectors, Modes, General, Data & Privacy et System en plis fermés. Exceptions en
   couleur (E5) et point du rail sur les trois entrées qui demandent une action.
4. FAIT (11/12) — §14 appliqué à l'aperçu Hermes et prouvé à l'écran.

Preuve du 11/12, 01:47, rendu servi de la révision `aa944b0`, en vrais clics : les neuf entrées s'ouvrent
depuis le rail ; 137 lignes mesurées, toutes à 44 px sauf les dix consignes de Modes (champ de plusieurs
lignes, 90 px) ; bords droits alignés ; aucune erreur console. Hermes : Model 501 → 433 px (9 → 8 lignes),
Capabilities 457 → 277 px (7 → 5), Engine 300 → 232 px (5 → 4) ; Memory & context, Permissions, Automation
et Profiles identiques à la base relevée avant ; les cinq écrans de Model s'ouvrent et Échap rend la porte.
Un défaut pris par cette preuve : ouvrir une porte de Hermes vidait la page (libellé du retour lu dans la
table des neuf entrées seulement) ; corrigé (226). Non vérifié sur les neuf entrées : thème clair, largeurs
sous 1440 px, survol, clavier. Huit écrans restent « pas encore dessiné ».
5. La passe C (les états), puis le panneau réel.
6. SUIVANT (validé le 11/12) — redessiner « Installés » par origine (§16 : À toi, Projets, Catalogue, Moteur,
   dans cet ordre), puis dessiner « Découvrir », « Créer un skill » et « Ajouter un service » (§16), remplacer
   « 53 skills » par des comptes réalistes, et vérifier la piste « un skill de projet ne se charge que dans son
   projet ».

## 16. Les skills rangés par origine — validé par l'utilisatrice (11/12)

Remarque de l'utilisatrice : « ce qui m'embête, c'est d'avoir toutes les skills en vrac : celles créées pour les
projets par Hermes, celles d'Hermes moteur, les miennes et les autres. »

Mesuré sur son profil le 11/12 : 230 skills sur le disque (hors archive), 83 sous un dossier `custom`, plus de
seize catégories de sujet (software-development 76, productivity 34, creative 31, research 18…). Le moteur tient
déjà trois registres cachés dans `skills/` : `.bundled_manifest` (skills fournis), `.hub` (installations du
catalogue), `.usage.json` (marque `created_by: agent` sur 28 skills). Rien n'enregistre « pour quel projet ».

Proposition : dans « Installés », ranger d'abord par ORIGINE, en quatre groupes, par ordre alphabétique à
l'intérieur ; la catégorie de sujet devient un filtre.

| Groupe | Ce qu'il contient | Ce que le moteur sait déjà | Ce qu'il faut ajouter |
|---|---|---|---|
| À toi | tes skills généraux, valables dans tous les projets | le dossier `custom` ; l'absence de la marque « créé par Hermes » | un réglage « Rangement » par skill |
| Projets | créés par Hermes pour un projet, sous-groupés par projet | la marque `created_by: agent` (28) | une ligne « projet » écrite à la création : le dossier de travail de la conversation |
| Catalogue | installés depuis le catalogue ou une adresse Git | le registre `.hub` | rien |
| Moteur | fournis avec Hermes : se désactivent, ne se suppriment pas ; groupe fermé par défaut | `.bundled_manifest` | rien |

Loi « pas de doublons » : le moteur range (il crée et connaît l'origine), l'application se raccorde — la liste des
skills de la passerelle doit dire l'origine et le projet de chaque skill.

Déroulé proposé pour l'ajout (11/12) : la catégorie vient avec le skill ; elle n'est demandée que si le skill ne
la dit pas (c'est ce que fait l'installeur du moteur : catégories existantes, nouveau nom, ou rien).

Piste à vérifier avant de promettre : un skill de projet ne se chargerait que dans les conversations de ce
projet ; aujourd'hui les 230 skills entrent dans l'index de chaque session.

Chiffre de l'aperçu : « 53 skills » vient de la maquette ; à remplacer par des comptes plausibles.

## 17. Les skills rangés par origine — le dessin et la piste vérifiée (11/12)

Décision du §16 mise en dessin (commit 230) : « Installés » range les skills par ORIGINE — À toi,
Projets, Catalogue, Moteur — et la catégorie de sujet devient un filtre. La piste du §16 a été
vérifiée dans le code du moteur : elle est **à moitié fausse**, et le point important y était déjà
résolu. L'aperçu disait « 53 skills » (compte de la maquette du 07/12) ; il porte les comptes mesurés.

### La piste vérifiée : un skill de projet ne se charge que dans son projet — OUI, par le tier projet

- L'index des skills est rendu dans le prompt système au **premier tour** d'une session, et jamais
  re-rendu ensuite (`agent/system_prompt.py:777-789`, `agent/conversation_loop.py:822-948`). Il scanne
  le profil, puis le **tier projet**, puis `skills.create_dir` et `skills.external_dirs`
  (`agent/prompt_builder.py:1242-1470`).
- Le tier projet, c'est `<racine git>/.hermes/skills` et `.agents/skills`, chargés **seulement** si
  (a) la racine du dépôt est listée dans `skills.trusted_project_dirs` (`hermes skills trust`), et
  (b) le dossier de travail de la session est ce dépôt (`agent/skill_utils.py:511-665`,
  `config_defaults.py:1404`, `tui_gateway/contracts/sessions.py:118`). Trois limites : il faut une
  racine `.git` (un simple dossier ne suffit pas), `skills.project_discovery: false` coupe tout, et le
  tier projet **passe avant** les autres (un skill de dépôt masque sans le dire un skill de profil de
  même nom).
- Conséquence pour la promesse : « ne se charge que dans son dossier » est vrai **sous ces trois
  conditions**. Le panneau réel doit le dire ainsi, pas plus largement.

### Ce que les registres disent de l'origine (mesuré sur le profil, 11/12)

| Origine | Source | Compte | Ce qu'il faut savoir |
|---|---|---|---|
| À toi | le reste du profil (aucun registre, ou `created_by` qui ne prouve rien) | 162 | `created_by` vaut `agent`, `learn`, `installed` ou rien : c'est un opt-in de curation, pas une preuve d'auteur (`tools/skill_usage.py:290-341`) |
| Projets | le TIER PROJET du moteur | 6 | 6 skills dans 4 dépôts de confiance (2 + 2 + 1 + 1) ; ils vivent dans les dépôts, pas dans le profil |
| Catalogue | `.hub/lock.json` | 4 | 12 installés, dont 8 déjà fournis avec le moteur ; le registre porte source, identifiant, fichiers, dates |
| Moteur | `.bundled_manifest` | 64 | format `nom:hash`, pas de version ; il se désactive, ne se supprime pas |

Profil : 230 fichiers `SKILL.md`, 211 noms distincts (19 skills vivent dans deux catégories), 23
catégories, 10 à la racine — d'où l'option « Sans catégorie » du filtre, qui les retrouve. Plus les
6 du tier projet : l'écran « Installés » compte **236**. Le catalogue de « Découvrir » compte
107 255 skills (index du moteur, cache du 07/12).

Deux corrections au §16 : « la marque `created_by: agent` (28) » ne dit pas « créé par Hermes pour un
projet » (22 présents, 6 archivés — c'est une marque de curation, sans projet attaché), et « une ligne
« projet » écrite à la création » n'est plus nécessaire pour que le projet soit su : le tier le sait
par l'emplacement du skill.

### L'écran « Installés »

- quatre groupes, chacun avec son compte dans son étiquette (« À toi · 162 ») ; les skills de projet se
  sous-groupent par projet (« Projets Hermes · 2 ») ; le Moteur est un pli FERMÉ au repos
  (« Moteur — 64 skills ») ;
- une ligne « Catégorie — Toutes ⌄ » filtre la liste ; chaque skill porte sa catégorie dans les
  données, jamais à l'écran (le sujet devient le filtre, il ne s'écrit plus sur la ligne) ;
- la note du bas compte ce que la recherche et le filtre laissent (« 19 sur 236 », « 5 sur 236 ») puis
  dit les deux effets : un skill de projet ne se charge que dans son dossier, l'interrupteur vaut pour
  les nouvelles conversations ;
- l'interrupteur reste la seule chose à droite d'une ligne de skill.

### Les trois écrans

- « Découvrir » : une recherche, la liste du catalogue (nom, source « Officiel » ou « Communauté »,
  flèche), la note « 107 255 skills au catalogue ». Une fiche exemplaire (« pdf ») : son résumé, sa
  source, sa catégorie — qui vient avec le skill —, ses fichiers, et « Installer » (un seul bouton
  plein). Les autres fiches restent « pas encore dessiné ».
- « Créer un skill » : la source (segmenté à trois : une conversation, un dossier, une page), la
  description (zone de trois lignes), le nom, la catégorie (menu vide tant que rien ne la dit — elle
  n'est demandée que si elle manque, avec « Nouvelle catégorie… »). Après le geste : « Brouillon
  écrit — relis-le avant de l'enregistrer. »
- « Ajouter un service » : UNE ligne « Service » avec le champ unique « Nom (ex. tavily) ou
  adresse » et son bouton, comme le vrai panneau (`providers-section.tsx`, v2.6) ; la clé s'ajoute
  ensuite sur la fiche du service. Le service ajouté apparaît « Sans clé ».

### Ce que le vrai panneau pourra lire (vérifié dans le moteur)

- L'origine par skill n'est agrégée qu'à **un** endroit : la route REST `GET /api/skills`
  (`hermes_cli/web_routers/skills.py:360-395`) — origine (hub > fourni > externe > agent), `locked`,
  `enabled`, usage. Ailleurs elle est perdue : `find_all_skills()` ne rend que nom, description,
  catégorie, et le tier projet n'y survit que par un préfixe `[project]` dans l'index.
- Le reste de la surface utile est REST aussi : `PUT /api/skills/toggle` (activé/désactivé),
  `PUT /api/skills/lock`, `POST /api/skills` (création **avec catégorie**), `PUT /api/skills/content`,
  `POST /api/skills/hub/uninstall` (catalogue seulement), `GET /api/skills/hub/search`.
- La méthode RPC `skills.manage` ne suffit pas : `list` n'est pas lié à la session, ne dit ni
  l'origine ni l'état ; il n'y a ni création, ni suppression, ni activation, ni catégorie à
  l'installation ; et `search` casse à cette version (`r.describe()` sur des `SkillMeta` qui n'en ont
  pas → erreur 5024). Le catalogue se cherche par `GET /api/skills/hub/search`.
- Désactivation : listes de noms dans `config.yaml` (`skills.disabled`,
  `skills.platform_disabled.<plateforme>`), les skills essentiels ne se désactivent pas. Suppression :
  le catalogue seulement ; un skill local s'archive dans `skills/.archive/`.

### Mesuré sur le rendu servi (révision `77b68b8`, 1440 × 900, vrais clics)

- « Installés » : 17 lignes à l'écran (deux filtres, quinze skills), 44 px chacune, un seul bord
  droit (écart 0) ; étiquettes À toi · 162, Projets · 6, Projets Hermes · 2, Site vitrine · 2, Suivi
  des ventes · 1, Veille tarifs · 1, Catalogue · 4 ; pli « Moteur — 64 skills » fermé, ouvert à la
  demande (4 lignes : docx, pdf, xlsx, arxiv).
- Filtre : « productivity » → 3 lignes et le pli Moteur garde ses 3 skills de la catégorie ;
  « Sans catégorie » → 1 (« brouillons ») et le pli Moteur disparaît ; recherche « reunion » → 1 ;
  la note se recalcule à chaque fois. Retour à « Toutes » : 19 sur 236.
- Trois écrans et la fiche ouverts par de vrais clics ; notes des commandes lues (« pdf installé —
  sa fiche est dans « Installés ». », « Brouillon écrit — relis-le avant de l'enregistrer. »,
  « tavily » saisi au clavier puis ajouté : la ligne dit « Sans clé ») ; retour par « ‹ » et Échap
  vérifiés sur un écran sans menu ; aucune erreur console (collecteur posé avant les scripts).
- Régression : les huit plis de Hermes mesurent 433 / 333 / 343 / 277 / 277 / 189 / 145 / 232 px,
  identiques au §15 ; les sept autres entrées n'ont pas bougé (mêmes lignes au repos, mêmes plis).
- Limite : Échap juste après l'usage d'un menu déroulant — l'onglet du harnais (`visibilityState:
  hidden`) garde le menu monté (animation de sortie figée) et avale la touche ; à recontrôler dans
  un onglet visible. Non vérifié : thème clair des nouveaux écrans, largeurs sous 1440 px, survol,
  clavier (Tab).

### Défauts trouvés et corrigés au passage

- La note du bas suivait d'un écran à l'autre (« Brouillon écrit… » affichée sur Providers) : elle
  est effacée quand on ouvre une porte, quand on revient et quand on change d'entrée.
- Le compte de la note était figé (« 14 affichés sur 53 ») : il se compte maintenant sur ce que la
  recherche et le filtre laissent voir.
- Le champ texte non masqué portait `type="***"` (valeur d'attribut invalide, héritée du commit 224).
- L'échantillon n'avait aucun skill sans catégorie, si bien que « Sans catégorie » rendait « Aucun
  résultat » : un skill d'exemple (« brouillons ») montre le cas réel des dix skills de la racine.

### Suite

1. Le regard de l'utilisatrice sur les quatre écrans.
2. La passe des états (recherche vide, skill désactivé, installation en cours, service refusé), puis le
   panneau réel — qui lira `GET /api/skills` et non `skills.manage`.
3. Trancher le sort des skills créés par Hermes hors projet : ils restent dans « À toi » (la marque
   `created_by` ne prouve pas l'auteur). Si l'on veut qu'ils suivent un projet, il faut que le moteur
   écrive le dossier de travail de la conversation à la création, puis les charge comme le tier
   projet : c'est une évolution du moteur, pas un réglage.

## 18. « L'ui n'est pas du tout pratique » — la ligne d'objet (11/12)

Reproche de l'utilisatrice devant les quatre écrans livrés. Relevé fait sur l'écran servi AVANT de
corriger : 17 lignes, 0 lien, clic sur le nom d'un skill sans effet, 236 objets dont la seule
commande était un interrupteur. Le panneau réel fait l'inverse (`extensions-section.tsx:209-262` :
zone d'ouverture + Switch hors du bouton). Un écran de réglages répond à « où je change X » ; une
liste de DONNÉES répond à « qu'est-ce que c'est, et qu'est-ce que j'en fais » — celle-là n'avait que
la première moitié.

### La ligne d'objet

- Le nom ouvre la fiche (chevron), l'interrupteur reste à droite : DEUX commandes. C'est une
  exception assumée à « une chose à droite » (E2), et elle est motivée : sur 236 objets, une liste
  sans ouverture ne sert à rien, et le panneau réel a déjà cette forme.
- Un skill désactivé dit « désactivé » sur sa ligne (le mot + la couleur de l'exception) : l'état
  anormal se voit sans ouvrir.
- La ligne de réglage, elle, ne change pas.

### La fiche d'un skill (une par skill, générée depuis un tableau)

Ce qu'il fait (son résumé), Origine, Catégorie, Dossier, Dernière utilisation, État — puis
« Ouvrir le dossier » (plein) et, sauf pour le Moteur, « Désinstaller… ». Le Moteur dit « Fourni
avec Hermes : il se désactive, ne se supprime pas » et n'offre pas la suppression. L'interrupteur
n'est PAS répété dans la fiche : l'état a une seule maison (la ligne).

### Les fiches du catalogue

Les quatre entrées de « Découvrir » ouvrent leur fiche (notion, obsidian, himalaya,
google-workspace) : résumé, Source, Catégorie, Fichiers, puis « Installer ». La catégorie est
montrée en valeur quand le skill la porte, et DEMANDÉE (menu, vide) quand elle manque — himalaya
montre le cas. Plus aucun « pas encore dessiné » dans Skills.

### Mesuré (build `e7fdac8`, 1440 × 900, vrais clics)

- « Installés » : 17 lignes de 44 px, bords droits 0 ; chaque ligne de skill = bouton d'ouverture
  + interrupteur nommé (« Désactiver revue-de-code », « Activer plan-editorial »).
- La bascule change la ligne (« veille-actualites désactivé ») ; la fiche de revue-de-code porte
  ses cinq valeurs et ses deux gestes ; celle de docx (Moteur) porte la note et un seul geste.
- Filtre : « productivity » → 3 lignes, note « 6 sur 236 » ; « Sans catégorie » → 1.
- Aucune erreur console. Limite du harnais : un pli ouvert, l'animation d'accordéon figée de
  l'onglet caché décale les lignes et rend le clic d'une ligne de pli impossible — injecter
  `animation:none!important` (fait pour ouvrir la fiche de docx).

### Suite

1. Le regard de l'utilisatrice sur la ligne d'objet et sur une fiche.
2. La passe des états, puis le panneau réel.
3. Le filtre parle encore les noms de dossiers (« software-development ») : les traduire en mots de
   l'utilisatrice, ou les garder en affichant leur nombre, est une décision à prendre.

## 19. Le navigateur des skills — trois zones, et l'éditeur (11/12)

Deuxième reproche : « toujours pas assez pratique pour accéder facilement à une skill : va y en
avoir des centaines. Pense autre chose qu'une liste comme layout. + je veux pouvoir éditer la
skill. »

### Pourquoi la liste tombe

Une liste se parcoure du premier au dernier : à 236 lignes on cherche au lieu de trouver, et le lot
précédent (origines, filtre, fiches) ne changeait pas cette promenade. Trois dispositions écartées :
le tableau à colonnes triables (toujours une liste, en plus dense), la palette de commande seule
(très rapide quand on connaît le nom, nulle pour découvrir), la grille de tuiles par catégorie sans
filtres (23 catégories d'un coup).

### Les trois zones (commit 234)

L'écran « Installés » prend **la largeur de la page** : un écran de réglages reste dans le volet
étroit, un navigateur de plusieurs centaines d'objets a besoin de place.

- À gauche, les facettes : l'origine (Toutes 236, À toi 162, Projets 6, Catalogue 4, Moteur 64),
  puis la catégorie avec son volume réel (software-development 76, productivity 34…). La facette en
  cours prend la teinte pâle de la marque — celle du pli ouvert.
- En haut, une recherche : nom, sujet ou catégorie ; à sa droite le compte (« 6 affichés · 236
  installés »).
- Au milieu, les skills en **tuiles sur deux colonnes** : le nom, ce qu'il fait, et « désactivé » en
  couleur d'exception. La tuile choisie prend la teinte.
- À droite, la fiche du skill choisi : ce qu'il fait, Origine, Catégorie, Dossier, Dernière
  utilisation, l'interrupteur (une seule maison : la fiche) et trois gestes — Modifier (plein),
  Ouvrir le dossier, Désinstaller… sauf pour le Moteur, qui dit qu'il se désactive seulement.

### L'éditeur

« Modifier » ouvre, à la place de la fiche, le texte du skill (son SKILL.md) dans une zone à chasse
fixe, avec le compte des lignes et des caractères, Annuler et Enregistrer. Après le geste :
« enregistré — pris en compte à la prochaine conversation » (l'index des skills est rendu au
premier tour d'une session). Échap ne jette pas un brouillon modifié : il ferme l'éditeur seulement
si le texte n'a pas changé, et ne quitte jamais l'écran. Dans le vrai panneau la route existe déjà
(`PUT /api/skills/content`).

### Mesuré (build `075f07e`, 1440 × 900, vrais clics)

- Page de 1280 px ; colonnes de 196, 448 et 318 px ; 19 tuiles sur l'échantillon ; compte
  « 19 affichés · 236 installés ».
- Facette « Projets » → 6 tuiles, la fiche suit (Projets — Projets Hermes) ; « Moteur » → 4 tuiles,
  docx sans « Désinstaller… » et avec la note ; recherche « reunion » → 1 tuile ; effacée → 19.
- Éditeur : 15 lignes montrées ; une ligne tapée puis Échap → l'éditeur reste et l'écran ne bouge
  pas ; Enregistrer → la note ; réouverture → le texte ajouté est conservé.
- L'interrupteur de la fiche dit « désactivé » sur la tuile. Aucune erreur console.
- Non vérifié : les flèches du clavier dans les tuiles, le thème clair, les largeurs sous 1440 px,
  et le chargement par lots au-delà de l'échantillon.

### Suite

1. Le regard de l'utilisatrice sur les trois zones et sur l'éditeur.
2. Les tuiles par 50 au-delà de l'échantillon, le tri (récent, nom), les flèches du clavier.
3. Traduire ou non les noms de catégories.

### Retouches « trop compact » (236)

Verdict sur la première mise en page : « y a de l'idée mais c'est trop compact ». La disposition
reste ; l'air change.

- Page de 1280 à 1600 px ; colonnes de 208 / souple / 368 px, 28 px entre les zones (elles
  prenaient 196 / souple / 318 avec 20 px).
- Facettes : rangées de 36 px, 28 px entre les deux groupes.
- Tuiles : `px-4 py-3`, 12 px d'écart, description tenue à deux lignes.
- Fiche : interligne sur la description, 12 px entre ses lignes, gestes à la taille normale et
  empilés sur toute la largeur (plus de libellé coupé).
- Éditeur : 430 px de haut, avec une marge intérieure.
- Les trois zones tiennent dans la hauteur de la fenêtre (`calc(100vh - 324px)`) : plus de double
  ascenseur (la page et les tuiles).

Mesuré sur le rendu servi (build `a15d8ca`, vrais clics) : à 1440 × 900, colonnes 208 / 482 / 368,
tuiles de 222 px de large et 86 px de haut ; à 1920 × 1080, colonnes 208 / 690 / 368, tuiles de
326 px ; aucune page ne défile aux deux tailles (900/900 et 1080/1080) ; 19 tuiles ; l'éditeur garde
368 px de large et 430 de haut ; aucune erreur console.

### Vocabulaire des maisons (238)

« Origine », « À toi », « Catalogue », « Moteur » sont des mots de conception, pas d'application.
Demande : « trouve d'autres noms pour le menu origine, plus app friendly ».

- Le groupe s'appelle **Afficher** (il filtre, comme dans les boutiques d'applications) :
  **Tout** (236), **Mes skills** (162), **Par projet** (6), **Boutique** (4), **Intégrés** (64).
  « Par projet » dit l'essentiel — le skill ne se charge que là ; « Intégrés » est le mot des
  applications pour ce qui est fourni avec l'outil ; « Boutique » dit où l'aller chercher.
- La fiche dit **Source** : Mes skills, Par projet — <projet>, Boutique, Intégré à Hermes.
- Le second groupe devient **Sujet** — le mot de la décision du 11/12 (« le sujet devient un
  filtre ») — et non « Catégorie » ; même mot sur les fiches du catalogue et sur « Créer un
  skill » (« Choisir un sujet », « Nouveau sujet… ») ; les skills sans sujet se disent
  « Sans sujet ».
- Les clés des données ne changent pas (À toi, Projets, Catalogue, Moteur) : le vocabulaire vit
  dans une seule table, `ORIGINES` du navigateur.

Deux autres jeux de noms ont été écartés : « Les miens · En projet · La boutique · Fournis par
Hermes » (parle en « tu », mais « Les miens » est ambigu et « En projet » moins juste que « Par
projet ») ; « Partout · Par projet · Boutique · Intégrés » (dit où le skill se charge, mais
« Partout » se confond avec « Tout »).

Mesuré (build `9adf162`, vrais clics) : AFFICHER / SUJET, facettes « Tout 236, Mes skills 162,
Par projet 6, Boutique 4, Intégrés 64 » ; fiche « Source Mes skills · Sujet software-development »,
« Source Par projet — Projets Hermes », « Source Intégré à Hermes » ; fiche de catalogue
« Sujet — Choisir un sujet » ; « Créer un skill » : « Sujet — Choisir un sujet ». Aucune erreur
console.

## 20. Deux temps pleine largeur — et « Upload » (11/12)

Reproche : « c'est n'importe quoi : 1. titres : hermes, upload. Remplace discover par upload.
2. je ne veux pas de 3 panneaux côte à côte. »

### Le layout : plus rien côte à côte

Le navigateur à trois zones (§19) est retiré. Les skills se parcourent en DEUX TEMPS, chacun sur
toute la largeur de la page :

1. **La grille** : une recherche, des filtres EN LIGNE — des pastilles « Afficher : Tout · Mes
   skills · Par projet · Boutique · Intégrés » et un menu « Sujet » — puis les tuiles sur des
   colonnes automatiques (240 px au moins : quatre à 1440 px, davantage sur un grand écran). Chaque
   tuile dit le nom, ce qu'il fait, et « désactivé » en couleur.
2. **La fiche du skill** : un écran à part entière, en colonne lisible (760 px) — ce qu'il fait,
   Source, Sujet, Dossier, Dernière utilisation, l'interrupteur, puis Modifier, Ouvrir le dossier
   et Désinstaller… (pas pour le Moteur).
3. **L'éditeur** : un écran — le texte du skill sur 920 px, Annuler et Enregistrer.

Chaque temps remplace le précédent ; « ‹ » et Échap reviennent comme sur tout l'aperçu (la
navigation de la page, pas une navigation parallèle). L'état d'un skill a une clé NOMMÉE : la fiche
le règle, la tuile le dit. Les gestes de l'éditeur sont rendus par la page, en JSX, comme le
« ‹ Retour » — une fonction qui lit un ref ne se passe pas pendant le rendu (`react-hooks/refs`).

### Les titres

- « Découvrir » devient **Upload** (la porte et l'écran) : ce qu'on ajoute à Hermes depuis le
  catalogue.
- Le groupe du rail « Ajouts » devient **Upload** — lecture retenue de « titres : hermes, upload »,
  à confirmer par l'utilisatrice.

### Mesuré (build `854a605`, 1440 × 900, vrais clics)

- Rail : Hermes ; UPLOAD : Skills, Connectors, Providers ; APPLICATION : … L'entrée Skills :
  Installés 236 skills, Upload, Créer un skill, Mises à jour, Maintenance, Sources. L'écran
  « Upload » porte son titre.
- La grille : 19 tuiles sur quatre colonnes (267 px), plus de panneau de filtres, pastilles « Tout
  236, Mes skills 162, Par projet 6, Boutique 4, Intégrés 64 », compte « 19 affichés · 236
  installés », la page ne défile pas. « Par projet » → 6 tuiles ; « Tout » → 19.
- Tuile docx → la fiche (« ‹ Skills installés »), gestes Modifier et Ouvrir le dossier sans
  Désinstaller ; « Modifier » → « Modifier docx » (« ‹ docx »), zone de 920 × 504 px ; une ligne
  tapée puis Échap → l'éditeur reste ; Enregistrer → la fiche et la note « enregistré — pris en
  compte à la prochaine conversation » ; réouverture → le texte est conservé ; Annuler → la fiche.
- L'interrupteur de la fiche coupe docx : de retour à la grille, sa tuile dit « désactivé ».
  Aucune erreur console.
- Non vérifié : les flèches du clavier dans la grille, le thème clair, le chargement par lots
  au-delà de l'échantillon.

### Suite

1. Le regard de l'utilisatrice sur les deux temps — et la confirmation du titre « Upload » pour le
   groupe du rail.
2. Le tri par usage récent, les noms de sujets traduits, les tuiles par 50 au-delà de l'échantillon.

## 21. Le texte du skill s'édite sur sa fiche — et « Remettre d'origine » (11/12)

Demande : « je veux pouvoir éditer la skill directement sur son panneau, sans clic. Prévois un
bouton pour remettre la skill d'origine. »

- L'écran d'édition séparé (§20, troisième temps) est retiré. La fiche porte **le texte du skill** :
  SKILL.md en chasse fixe, redimensionnable, avec le compte des lignes et des caractères, et
  « non enregistré » dès que le brouillon diffère du texte enregistré. Le brouillon vit dans l'état
  de la page : quitter la fiche ne le perd pas.
- Les gestes n'apparaissent que quand ils ont à faire : « Enregistrer » (plein) et « Annuler » quand
  il y a un brouillon à enregistrer ; **« Remettre d'origine »** quand le skill a une origine (Moteur,
  Boutique) et que son texte en diffère. Il restaure la version d'origine — enregistrée et brouillon —
  et le dit. Plus de bouton « Modifier ».
- Un skill de « Mes skills » ou « Par projet » n'a pas d'origine : rien à remettre ; il garde
  « Annuler » pour un brouillon.
- Pour le vrai panneau : la route existe (`PUT /api/skills/content`) ; l'origine d'un skill fourni
  est connue par `.bundled_manifest` (son empreinte), celle d'un skill du catalogue par
  `.hub/lock.json` (son empreinte de contenu, réinstallable).

### Mesuré (build `f496cc6`, 1440 × 900, vrais clics)

- La fiche de docx s'ouvre sur son texte (zone de 760 × 320), sans « Modifier » ; elle porte une
  modification enregistrée d'exemple, donc « Remettre d'origine » se voit d'emblée.
- Une ligne tapée → « 17 lignes · 265 caractères · non enregistré », et trois gestes : Remettre
  d'origine, Annuler, Enregistrer.
- « Remettre d'origine » → le texte revient à l'original (15 lignes · 198 caractères), la note
  « Version d'origine de docx restaurée. », plus aucun geste d'édition.
- Une ligne tapée puis « Enregistrer » → la note « docx enregistré — pris en compte à la prochaine
  conversation. » ; « Remettre d'origine » reste (le texte enregistré diffère de l'origine) ; la
  fiche rouverte garde le texte enregistré.
- revue-de-code (sans origine) : taper → Annuler et Enregistrer seulement ; « Annuler » jette le
  brouillon. Aucune erreur console.
## 22. Providers — la grille, la fiche de l'objet, et « Upload » (11/12)

Demande : « refaire le panneau Providers dans le même esprit que le panneau Skills » — deux temps pleine largeur,
le contenu éditable sur place, les gestes seulement quand ils ont à faire, une seule maison pour les clés, les
fournisseurs, les services et les chats du web.

### Ce que l'aperçu disait avant, et ce que dit le vrai panneau

Quatorze lignes à plat en quatre groupes, quatre écrans « pas encore dessiné » (ajouter un fournisseur, clé d'un
serveur ajouté, réglages avancés de z.ai et d'AI Studio), et une ligne « Recharger les clés ajoutées ». Le vrai
panneau (`providers-section.tsx`, `webchat-section.tsx`, `use-providers.ts`) dit autre chose : une carte par
fournisseur avec son porte-clés, un « Tester » que le service exécute pour de vrai, un retrait gardé par une boîte
de confirmation, des réglages avancés repliés.

### L'entrée s'ouvre sur sa grille

Onze objets n'ont pas besoin d'un menu devant eux : le rail « Providers » ouvre la grille, en pleine largeur
(1600 px). Skills garde sa liste courte devant sa grille parce qu'elle a cinq autres écrans ; Providers n'en a
qu'un, « Upload ».

- Une recherche (« Nom d'un fournisseur, d'un service… »), le compte (« 11 affichés · 11 au total »), et la porte
  **Upload** en haut à droite.
- Les pastilles **Afficher** : Tout, Fournisseurs, Services, Chats du web, Modèles locaux, Comptes — avec leur
  volume, comme celles des skills. Le filtre se retient sous une clé nommée : « Upload » s'ouvre sur la même
  maison (la pastille « Services » mène au formulaire « Service »).
- La tuile dit le nom, ce que c'est, et **l'état en mots** : « 3 clés · 12 modèles », « Clé active », « Sans clé »,
  « Prêt », « Arrêté », « Aucun ». L'exception, et elle seule, a une couleur : « Clé refusée » en rouge,
  « Connexion à faire » en orange.
- Une tuile est une porte nommée : le « ‹ Retour » et Échap lui rendent le focus. La recherche ne prend pas le
  focus à l'ouverture.

### La fiche d'un objet (colonne de 760 px)

Tout est sur la fiche, rien derrière un pli ni un bouton « Modifier » ; les gestes ne paraissent que quand ils
ont à faire.

**Un fournisseur de modèles** : « Clés », « Adresse », « Ordre d'utilisation des clés », « Modèles », puis le retrait.

- Clés : une ligne par clé — sa vue masquée (`sk-••••••••7f2a`, le masque du service), son étiquette, l'état en
  mots tel que le test le rend (« 12 modèles — compte actif », « clé valide — quota gratuit épuisé (abonnement
  requis) »), « Tester », et une croix. « Tester » dit « Test… », puis le verdict reste sur la ligne et se dit en
  note ; un refus reste en rouge.
- Le retrait d'une clé se demande **sur sa ligne** (« Supprimer la clé « Essai » ? C'est irréversible. » — Annuler,
  Supprimer), jamais dans une boîte.
- La ligne d'ajout est toujours visible : étiquette, clé. « Ajouter » ne paraît qu'avec une clé saisie et reste sans
  effet en dessous de huit caractères (« 8 caractères au moins. »). Le champ est en mot de passe ; la clé saisie ne
  quitte pas son champ — seules les vues masquées entrent dans l'état de la page.
- Adresse : le champ montre l'adresse en cours ; « Enregistrer » et « Annuler » paraissent sur la même ligne avec
  une modification (https requis), « Revenir à l'adresse par défaut » avec une adresse enregistrée. Le brouillon vit
  dans l'état de la page.
- L'ordre des clés ne se montre qu'à partir de deux clés (Première disponible, Tournante, La moins utilisée).
- Modèles : ce que le moteur sert vraiment — « 12 modèles proposés par Hermes » et cinq noms ; zéro modèle se dit
  avec sa cause (« Aucun modèle — clé refusée. »).
- « Retirer OpenRouter… » se confirme sur place (« Retirer OpenRouter et ses 3 clés ? ») ; la fiche se referme sur
  la grille, la note vient après.

**Une clé du moteur** (Nous Research, fictive, pour montrer le cas) : la ligne dit « Fournie au moteur — présente
dans le moteur » ; ni « Tester », ni croix, ni adresse, ni retrait du fournisseur. La ligne du bas demande
« Nouvelle clé » et **Remplacer** garde l'étiquette. Le vrai panneau fait de même (`origin === "engine"` : pas de
test, pas de réglages avancés, pas de retrait ; `providers:add-key` y remplace la clé).

**Un service** : « Clé » — le même porte-clés, avec **Vérifier** ; puis « Retirer Tavily… ».

**Les autres tuiles** :

- Navigateur de pilotage : « Ouvrir le navigateur » (plein), puis « Actif · 9222 » et « Fermer » ; « Pilotes du
  navigateur » (port, plafond de génération, veilleur, dossier de sortie, chemin) — « Enregistrer » et « Annuler »
  avec une modification. C'est la seule maison de ces cinq réglages : tous les chats du web les partagent.
- Un chat du web (z.ai, AI Studio) : État (Prêt, Connexion à faire), l'état du navigateur de pilotage, « Ouvrir
  z.ai » — on s'y connecte une fois, à la main.
- Modèles sur cette machine : « Installer » le moteur local (llama.cpp), puis le catalogue (Télécharger, Utiliser —
  un seul modèle en usage) ; « Serveurs locaux » : une adresse ajoutée devient une tuile sans clé, avec sa fiche.
- Comptes connectés : les comptes, et « Connecter » (Google, GitHub ou Nous) ; la validation se fait dans la
  fenêtre du fournisseur.

### « Upload »

Un écran, un choix (Fournisseur ou Service), un formulaire, un seul « Ajouter ».

- Fournisseur : le catalogue (« Fournisseurs connus ») ou « Autre — adresse personnalisée » ; l'adresse est
  pré-remplie, modifiable. Un doublon se dit (« NVIDIA est déjà dans la liste. ») et bloque le geste ; une adresse
  sans https aussi.
- Service : le champ unique « Nom ou adresse » du vrai panneau (ex. tavily) — la clé s'ajoute ensuite sur la fiche.

Après le geste, la fiche de l'objet ajouté s'ouvre, et le « ‹ Retour » remonte à la grille, pas au formulaire :
l'écran s'ouvre en racine de son entrée, sans pile.

### Où sont passées les quatorze lignes

| Ligne d'avant | Où elle vit maintenant |
|---|---|
| OpenRouter, Z.AI, NVIDIA | des tuiles et leurs fiches (NVIDIA : « Clé refusée » en rouge) |
| Ajouter un fournisseur, Ajouter un service | l'écran « Upload » |
| Modèles sur cette machine | une tuile et sa fiche (moteur local, catalogue, serveurs locaux) |
| Tavily, Exa | des tuiles et leurs fiches |
| Navigateur de pilotage | une tuile et sa fiche — une seule maison pour ses cinq pilotes |
| z.ai, AI Studio | des tuiles et leurs fiches |
| Comptes connectés | une tuile et sa fiche |
| Recharger les clés ajoutées | retirée : aucune clé ne demande un rechargement (une clé confiée part au moteur tout de suite) ; le « N en attente » du vrai panneau compte les connecteurs, et « Recharger les outils ajoutés » est déjà dans Connectors |
| Clé d'un serveur ajouté | plus d'écran : un serveur ajouté par nom ou adresse devient une fiche de service, sa clé s'ajoute dessus (ce que fait `registry:install` du vrai panneau) |

### Ce que le vrai panneau lira

- `providers:list` (ProviderView : id, name, kind, strategy, baseUrl, keyless, keys, modelCount, origin, engineId,
  engineVar), `providers:catalog`, `providers:add`, `remove`, `set-base`, `set-strategy`, `add-key`, `remove-key`,
  `test-key`, et `registry:install` pour le champ « nom ou adresse ». Les pilotes du navigateur sont les clés
  serveur `fork.webchat.*` ; l'état des chats vient du statut webchat (sites, `verifie`, navigateur).
- L'état d'une clé est `KeyStatus` (untested, ok, error, exhausted) et `statusLabel` : les mots de l'aperçu sont
  ceux du service, lus dans son code — pas mesurés sur de vraies clés. L'état d'une tuile suit
  `providerCardStatus` : une clé acceptée suffit ; sinon à tester ; sinon à réparer (une seule clé dit sa cause).
- Le masque vient du service (`maskSecret`) : l'aperçu le reproduit pour une clé saisie, le vrai panneau le recevra.
- Non prouvés côté moteur, à vérifier avant le branchement : les noms de modèles par fournisseur à l'écran
  (ProviderView ne porte que `modelCount`), l'état « Connexion à faire » d'un chat (sa session vit dans les
  cookies du profil dédié), le catalogue des modèles locaux (`hermes model`, Local models), les comptes (RPC
  `connectors.connect`, `connectors.accounts.*`). Les noms de modèles de l'aperçu sont fictifs.

### Mesuré (build `ol8oZTe89RYY0doJes3Wf`, révision `232c62e`, vrais clics)

- **La grille** : page de 1392 px à 1440 × 900 et de 1600 px à 1920 × 1080 ; tuiles de 267 × 111 px sur quatre
  colonnes à 1440, de 252 × 111 sur cinq à 1920 ; la ligne des pastilles tient sur 34 px ; aucune page ne défile
  (900 / 900, 1080 / 1080). À l'ouverture le focus reste sur le rail ; après « ‹ » ou Échap, il revient à la tuile
  d'où l'on vient, ou à la porte « Upload ».
- **OpenRouter** : quatre sections et le retrait, 736 px de haut, aucun geste au repos ; la page ne défile pas.
  Avec une note, elle dépasse de 41 px : le pied de l'aperçu (« Aperçu de conception… », 49 px) en est la cause —
  il n'existera pas dans le panneau.
- « Tester » → « Test… » → verdict ; clé trop courte : « Ajouter » grisé et « 8 caractères au moins. » ; une clé de
  26 caractères → « Ajouter », la ligne naît « sk-••••••••wxyz · Essai 2 · à tester », le secret ne paraît nulle
  part ; « Tester » → « 12 modèles — compte actif ».
- Adresse modifiée → Annuler et Enregistrer sur la ligne du champ ; sans https → « https requis (http sur cette
  machine seulement). » ; enregistrée → « Revenir à l'adresse par défaut » ; le retour donne l'adresse d'origine.
- Ordre : « Tournante » choisie. Croix d'une clé → demande sur la ligne → Supprimer : la ligne part. « Retirer
  OpenRouter… » → « Retirer OpenRouter et ses 3 clés ? » → la grille sans lui (« Tout 10 », « Fournisseurs 3 »).
- **Nous Research** (clé du moteur) : ni « Tester », ni croix, ni adresse, ni retrait ; « Nouvelle clé » +
  « Remplacer » → « sk-••••••••abcd », étiquette gardée.
- **Tavily** : « Vérification… » → « Clé active ». **Exa** : la ligne d'ajout seule ; clé ajoutée → « à tester » →
  « Clé active » ; sa tuile le dit.
- **Navigateur de pilotage** : « Ouverture… » → « Actif · 9222 » et « Fermer » ; port modifié (9333) → Annuler et
  Enregistrer → « Actif · 9333 ». **AI Studio** : « Connexion à faire », « Ouvrir AI Studio » → « …connectez-vous
  dans sa fenêtre. »
- **Modèles sur cette machine** : « Installer » → « Installation… » → « Installé » et trois modèles ;
  « Télécharger », « Utiliser » → « Utilisé par les nouvelles conversations » ; un serveur local ajouté → sa
  ligne, puis sa tuile (« Modèles locaux 2 »). **Comptes** : « Nous » + « Connecter » → « Connecté » ; tuile
  « 1 compte ».
- **Upload** : NVIDIA → « NVIDIA est déjà dans la liste. » ; « Autre » sans https → refus ; avec → la fiche
  « https://relais.example.com/v1 », retour « ‹ Providers » ; « serper » en Service → sa fiche, tuile « Sans clé ».
- Pastille « Services » → 3 tuiles ; recherche « nvidia » : « Aucun résultat. » sous Services, 1 tuile sous Tout.
- Aucune erreur console. Thème clair regardé (grille et fiche d'OpenRouter). Non vérifié : le clavier dans la
  grille (Tab, flèches), les largeurs sous 1440 px, le survol.

### Trois défauts vus à l'écran, corrigés (245)

- Une clé du moteur portait une croix de retrait, et son étiquette « Fournie au moteur » était tronquée ;
  « Remplacer » la renommait en « Clé ».
- Les gestes de l'adresse prenaient une ligne de plus : la fiche tenait en 900 px au repos, plus avec une adresse
  enregistrée.
- La recherche prenait le focus à l'ouverture et le reprenait après Échap.

### Suite

1. Le regard de l'utilisatrice — en particulier sur quatre choix qui ne sont pas dans sa demande : l'entrée ouverte
   directement sur la grille, « Tester » pour un fournisseur et « Vérifier » pour un service (le vrai panneau dit
   « Tester » pour les deux), le retrait demandé sur place, « Installer » sans taille (la maquette disait
   ≈ 200 Mo ; la doc du moteur dit « quelques centaines de Mo »).
2. Connectors, dernière entrée du groupe encore en lignes à plat ; puis la passe des états ; puis le panneau réel.
## 23. Sous « Tout », des sections par type — Providers et les skills (11/12)

Remarque de l'utilisatrice : « le panneau principal des providers (tout) devrait avoir des sections par type de
providers plutôt que tout en vrac. Pareil pour le panneau principal des skill. »

### Ce qui change

- Un composant pour les deux grilles (`SectionsTuiles`, `explorateur-skills.tsx`) : sous « Tout », une section par
  maison — l'étiquette, puis ses tuiles en colonnes automatiques ; 24 px entre deux sections. Providers : Fournisseurs,
  Services, Chats du web, Modèles locaux, Comptes. Skills : Mes skills, Par projet, Boutique, Intégrés.
- Une pastille ne laisse qu'une section : pas d'étiquette, la pastille la dit déjà. Une recherche garde les sections
  où elle laisse des tuiles ; une section vide ne se montre pas ; « Aucun résultat » sans aucune.
- L'étiquette ne répète pas le compte : il est sur les pastilles, juste au-dessus.
- Chaque liste porte le nom de sa section (`aria-label`), au lieu de « Providers » ou « Skills ».

### Ce que cela coûte : la page défile sous « Tout »

Les sections s'empilent, et chacune porte une étiquette. Mesuré (build `H91o-C85yArzcwHl3ha-H`, révision
`595ec34`, vrais clics) :

| Écran sous « Tout » | Sections (tuiles) | Tuiles | Hauteur de page à 1440 × 900 | à 1920 × 1080 |
|---|---|---|---|---|
| Providers | 5 : 4, 2, 3, 1, 1 | 264 × 111 px, 4 colonnes | 1117 px — 217 px de défilement | 1117 px — 37 px |
| Skills installés | 4 : 5, 6, 4, 4 | 264 × 86 px, 4 colonnes | 1103 px — 203 px de défilement | aucune |

- Pastille « Services » : 2 tuiles, sans étiquette, page de 900 px ; « Par projet » : 6 tuiles, sans étiquette.
- Recherche « chat » : la seule section « Chats du web » (3 tuiles) ; « zzzz » : « Aucun résultat. »
- Aucune erreur console.

Avant ce lot, la grille à plat tenait dans la fenêtre aux deux tailles (§20, §22). Le défilement est le prix des
sections ; il l'était déjà pour les 236 skills réels.

### Non demandé, non fait

- Des sous-groupes par projet dans « Par projet » (un troisième niveau).
- Un compte par section.

## 24. La revue du 16/12 — et le lot 1, les gestes sûrs (16/12)

Demande : « charge impeccable. pense encore ui des panneau skill et provider ». Méthode : une lecture sur
l'écran servi (6 écrans, 1440 et 860 px), deux évaluations isolées (une revue de design, un détecteur avec
mesures), le tout croisé par l'agent. Revue indépendante : 23 sur 36 (l'aide, n° 10, sans objet) — plus
faibles : la cohérence entre les deux entrées, la prévention des erreurs, la rapidité sur une longue
liste. Détecteur : 0 constat sur les sources ; sur la page, le pied de l'aperçu (11 px) et les exemples
gris des champs (4,2:1 pour 4,5 requis).

### Ce qui tient

La fiche : tout sur place, les gestes quand ils ont à faire, les clés masquées, l'exception seule en
couleur (9 tuiles grises sur 11). La recherche et les pastilles « Afficher ». Le retour par « ‹ » et Échap,
qui rend le focus à la tuile sur Providers. 0 erreur de console sur 21 états ; contrastes des textes gris,
orange et rouge de 5,2 à 6,4:1.

### Ce qui ne va pas, et l'ordre retenu

1. Les gestes qui effacent : « Remettre d'origine » effaçait en un clic le texte enregistré ET le
   brouillon, sans demande, et restait affiché pendant l'édition à côté d'« Annuler » ; « Désinstaller… »
   s'exécutait aussitôt ; la note « enregistré » tombait en bas de l'écran (142 px sous le bouton) ;
   « Upload » s'ouvrait sur « OpenRouter est déjà dans la liste. » ; deux refus en gris.
2. Deux chemins pour le même genre d'entrée : « Skills » demande « Installés » avant sa grille,
   « Providers » ouvre la sienne ; « Upload » est une ligne de liste dans l'un, un bouton en haut à
   droite dans l'autre ; un lien de retour sur une grille seulement.
3. La grille est calibrée sur 19 tuiles d'exemple : sous « Tout », 236 skills font environ 60 rangées
   (≈ 6 700 px à 1440, ≈ 12 700 à 860 : estimé depuis le pas mesuré) ; « Boutique » et « Intégrés »
   prennent 17 rangées pour ce qu'on regarde rarement ; la recherche et les pastilles partent avec le
   défilement (le rail n'est pas fixe).
4. Les mots et l'accès : « Sujet : productivity », « mlops », deux « Tout » sur la même ligne ; une
   tuile annoncée « option, non sélectionnée » à un lecteur d'écran, des flèches sans effet ; le focus ne
   revient pas à la tuile d'un skill ; sous 640 px le rail disparaît et rien ne le remplace.

Décision de l'utilisatrice (16/12) : **ces deux écrans vivent en page entière, comme l'aperçu** — « Skills »
et « Providers » prennent tout l'écran, le chat quitte l'écran, « ‹ » ou Échap ramène au chat ; les huit
autres entrées restent dans le volet de 860 px. Effet au passage dans le panneau réel.

Quatre lots, dans cet ordre : 1 les gestes sûrs ; 2 un seul chemin ; 3 la grille aux bonnes dimensions
(tuile de provider : nom et état ; maisons qui se replient ; tri par dernière utilisation ; tuiles par
50 ; recherche et pastilles fixes) ; 4 les mots et l'accès. Non demandé, non fait : la zone « Texte du
skill » (le fichier, tel quel) et son compte de lignes.

### Le lot 1 — ce qui change (commit 249, révision `8f8be7c`)

- « Remettre d'origine » ne se montre qu'au repos, quand une origine existe et que le texte en diffère ;
  pendant l'édition, « Annuler » est le seul à effacer un brouillon. Le geste se demande sur place :
  « Remettre docx à son texte d'origine ? | Annuler | Remettre ».
- « Désinstaller… » honore ses points de suspension : « Désinstaller excalidraw ? Son dossier part à la
  corbeille. | Annuler | Désinstaller ». Après le geste, la fiche se referme sur la grille sans sa tuile,
  et les comptes baissent (« Tout 235 », « Boutique 3 », « 235 installés ») — ce que faisait déjà le
  retrait d'un provider.
- La note du dernier geste s'écrit sous la zone de texte, à la place du compte, et s'efface à la frappe :
  « Enregistré — pris en compte à la prochaine conversation. », « Version d'origine restaurée. ».
- « Upload » s'ouvre sur le premier fournisseur du catalogue absent de la liste (ici Ollama), sinon
  « Autre » : un formulaire s'ouvre sur un état valide, le doublon se dit après le choix.
- Le doublon (« … est déjà dans la liste. ») prend la couleur d'erreur. Les conseils de frappe (« https
  requis », « 8 caractères au moins. ») restent gris : ils parlent pendant la frappe, avant le geste.
- `Confirmation` et `Refus` vivent dans `explorateur-skills.tsx`, avec les formes partagées par les deux
  explorateurs (providers importait déjà de skills : pas d'import en cycle).

### Mesuré (build `O-9mUD2c0gijl4tNQQ_c6`, révision `8f8be7c`, vrais clics, 1440 × 900 et 1920 × 1080)

- docx au repos : « Remettre d'origine », « Ouvrir le dossier », « 17 lignes · 250 caractères ». Une
  ligne tapée : « Remettre d'origine » disparaît, « Annuler » et « Enregistrer », « 17 lignes ·
  267 caractères · non enregistré » ; « Annuler » rend le repos.
- « Remettre d'origine » → « Remettre docx à son texte d'origine ? », « Annuler » et « Remettre » ; le
  texte n'a pas bougé ; « Annuler » rend le repos ; « Remettre » rend le texte d'origine, la note
  « Version d'origine restaurée. » à 8 px sous la zone, plus aucun geste d'édition.
- « Enregistrer » : la note « Enregistré — pris en compte à la prochaine conversation. » à 17 px sous la
  zone (idem à 1920), aucun paragraphe en bas de page ; une frappe l'efface et rend le compte.
- excalidraw : « Désinstaller… » → « Désinstaller excalidraw ? Son dossier part à la corbeille. » sur une
  ligne avec ses deux gestes (y 761, dans les 900 px ; y 756 à 1920) ; « Annuler » rend le repos ;
  « Désinstaller » → la grille à 18 tuiles, « Tout 235 · Mes skills 162 · Par projet 6 · Boutique 3 ·
  Intégrés 64 », « 18 affichés · 235 installés », la note en bas.
- « Upload » au repos : « Fournisseur : Ollama », « Sur votre machine — aucune clé nécessaire. »,
  `http://localhost:11434/v1`, aucun refus, « Ajouter » actif. Choix d'OpenRouter : « OpenRouter est déjà
  dans la liste. » en couleur d'erreur, « Ajouter » bloqué. Service « tavily » : même refus en rouge.
- Aucune erreur console. Le littéral « son texte d'origine » se lit dans un chunk servi
  (`/_next/static/chunks/2orgijci-nzll.js`). Preuves de code : tsc ×3, eslint 0 message, crapper
  (TexteSkill 10 → 4, FicheSkill 8 → 7, GestesTexte 10, GestesSkill 3, aucune fonction grossie, maximum
  42), détecteur impeccable sans constat, gardes de source 0 échec, suite autonome 37/41 (2 ignorés, les
  2 EBUSY de pile vivante), sonde de rendu 78/78 et sonde du lot 18/18 (`db/sonde-rendu-lot1.tsx`).

### Repéré au passage (hors lot)

- Le refus d'un doublon de fournisseur s'écrit sous la ligne « Adresse » alors qu'il parle du choix
  « Fournisseur ».
- Après un retrait ou une désinstallation, le focus va au « ‹ » de la grille : la tuile n'existe plus.
- Trois points orange du rail à la fois (« Skills », « Providers », « System »).

### Suite

Lot 2 — un seul chemin ; lot 3 — la grille aux bonnes dimensions ; lot 4 — les mots et l'accès ; puis la
passe des états, puis le panneau réel, en page entière pour ces deux entrées.

## 25. Le lot 2 — un seul chemin (16/12)

Demande : la suite du §24, lot 2. Constat repris : « Skills » demandait « Installés » avant sa
grille, « Providers » ouvrait la sienne ; « Upload » était une ligne de liste dans l'un, un bouton en
haut à droite dans l'autre ; un lien de retour sur une grille seulement.

### Ce qui change (commits 251 et 252, révision `698492c`)

- « Skills » s'ouvre sur sa grille, comme « Providers » : même en-tête — recherche (qui ne prend
  plus le focus à l'ouverture), compte, « Upload » en haut à droite —, pastilles « Afficher », menu
  « Sujet ». La liste « Gestion des skills » et l'écran « Skills installés » n'existent plus : ni
  « ‹ » ni titre intermédiaire. Les deux grilles se choisissent par une table (`GRILLE_ENTREE`), pas
  par une branche de plus.
- Les autres écrans de Skills tiennent sur une ligne de liens, à droite du titre : « Créer un skill ·
  Mises à jour · 1 disponible · Maintenance · Sources · Avancé ». Un lien est une porte
  (`porte-<écran>`) : le « ‹ Retour » et Échap lui rendent le focus. L'exception seule est en
  couleur : « 1 disponible » en orange, sous le point du rail. Les valeurs des anciennes lignes
  (« Tous les 7 jours », « 2 sources », « 5 réglages experts ») ne sont plus : un lien dit où il
  mène, l'écran dit l'état.
- « Avancé » (5 réglages experts) est un écran derrière son lien : laissé en pli fermé, il vivait
  sous soixante rangées de tuiles. Mêmes lignes, mêmes clés d'état (`skills:avance:0:i`).
- L'entrée étant large d'un bout à l'autre, ses écrans de données (Upload, Créer un skill, Mises à
  jour, Maintenance, Sources, Avancé, fiches du catalogue) tiennent en 760 px avec leurs commandes,
  comme une fiche. Dans le volet étroit (Connectors, Application), rien ne bouge : premier rang à
  16 px du titre, un seul bord droit par liste, commandes au bord du contenu.
- Une porte porte l'id de l'écran qu'elle ouvre : « Upload » portait `porte-skills:upload` et ouvrait
  `skills:decouvrir` — le retour laissait le focus au corps. Vu à l'écran, corrigé en 252.

### Mesuré (build servi, révision `698492c`, vrais clics, 1440 × 900 et 860 × 900)

- « Skills » : titre à y 49 ; la ligne de liens sur la même ligne (y 55, de x 903 à 1371) ; recherche
  à y 94 (848 px) ; compte ; « Upload » à (1283, 98), 88 × 32 — le même bouton, au même endroit, que
  celui de Providers ; bord droit des liens = bord droit du bouton (1371). Pastilles à y 155,
  19 tuiles. Ni « Installés », ni « Gestion des skills ». Le focus reste sur l'entrée du rail.
- À 860 px : les liens passent sous le titre (y 84, de x 267 à 735), la recherche se serre (268 px),
  aucun défilement horizontal (850 sur 860).
- « Upload » → « ‹ Skills », le catalogue en 760 px (5 lignes de 44 px, un bord droit) ; retour →
  focus sur « Upload ». « Mises à jour » → 3 lignes, « Tout mettre à jour » au bord droit du bloc
  (1027) ; retour → focus sur le lien. « Avancé » → 5 lignes ; « Maintenance » → 5 lignes et ses
  deux commandes ; « Sources » → 4 lignes : chacun rend le focus à son lien. « Upload » › notion :
  « ‹ Upload », « Installer » ; Échap deux fois rend la grille, focus sur « Upload ». Une tuile
  (docx) : « ‹ Skills » ; au retour le focus tombe au corps — la tuile n'a pas d'id (lot 4).
- Connectors, voie étroite (chemin inchangé) : « Options du connecteur », premier rang à 16 px sous
  le titre, 4 lignes de 44 px à un seul bord droit, « Mettre à jour » au bord du contenu.
- Providers : inchangé (11 tuiles, « Upload » à (1283, 98)).
- Aucune erreur console. Preuves de code : tsc ×3, eslint 0 message, crapper (aucune fonction
  grossie, maximum 42 ; `ecranHorsHermes` 9 → 8, `pageLargePour` 4 → 1 ; `LiensEcrans` 4,
  `EntreeTitre` 2), détecteur impeccable sans constat, gardes de source 0 échec, suite autonome
  37/41 (2 ignorés, les 2 EBUSY de pile vivante), sonde de rendu du lot 17/17
  (`db/sonde-rendu-lot2.tsx`), sonde du lot 1 18/18, sonde Providers 78/78. Compte des lignes par
  genre sur toutes les entrées hors Hermes, même traversée sur HEAD : seules les six portes de la
  liste partent (21 → 15), aucun réglage ne bouge.

### Repéré au passage (hors lot)

- Sous 860 px, pastilles et « Sujet » prennent trois lignes avant la première tuile (déjà là avant
  le lot ; lot 3 : recherche et pastilles fixes).
- La tuile d'un skill n'a pas d'id : le retour d'une fiche ne lui rend pas le focus (lot 4).

### Suite

Lot 3 — la grille aux bonnes dimensions ; lot 4 — les mots et l'accès ; puis la passe des états, puis
le panneau réel, en page entière pour ces deux entrées.

## 26. Le lot 3 — la grille aux bonnes dimensions (16/12)

Demande : la suite du §24, lot 3 — « tuile de provider : nom et état ; maisons qui se replient ;
tri par dernière utilisation ; tuiles par 50 ; recherche et pastilles fixes ». Constat : la grille
était calibrée sur 19 tuiles d'exemple ; sous « Tout », 236 skills faisaient environ 60 rangées, et
la recherche partait avec le défilement.

### Ce qui change (commits 254 et 255, révision `539d5ef`)

- La tuile d'un provider dit le nom puis l'état en mots : deux lignes (« OpenRouter », « 3 clés ·
  12 modèles »). Le résumé (« ce que c'est ») reste sur sa fiche. La grille de Providers passe de
  1117 px à 930 px de page : 30 px de défilement contre 217.
- Les maisons se replient d'un clic sur leur étiquette, devenue un bouton (`aria-expanded`, chevron
  qui tourne). Sous « Tout », « Boutique » et « Intégrés » s'ouvrent repliées ; « Mes skills » et
  « Par projet » ouvertes. Le pli vit dans l'état de la page (`skills:deplie:<maison>`) : ouvrir
  une fiche puis revenir le rend tel quel.
- Tri par dernière utilisation : le skill servi le plus récemment d'abord (« hier », puis « il y a
  N jours »), « jamais » en dernier, le nom départage les ex æquo. La donnée d'aperçu porte des
  jours (`utiliseJours`, `null` = jamais) ; la fiche dit les mêmes mots qu'avant
  (`depuis(jours)`).
- 50 tuiles par maison, le reste se demande : un bouton « Afficher plus (N) » sous la grille
  (`skills:limite:<maison>` dans l'état de la page).
- La recherche et les pastilles restent en haut de la fenêtre pendant que les tuiles défilent :
  l'en-tête des deux grilles est un bloc collant (`EnTeteGrille`, `sticky top-0`, fond de la
  carte, filet dessous). La carte de l'aperçu passe de `overflow-hidden` à `overflow-clip` — un
  ancêtre `hidden` est le conteneur de défilement du `sticky` et l'en-tête ne se fixait pas.
- Une recherche ou un sujet en cours déplie tout : sous « Tout », « docx » laissait la seule maison
  « Intégrés » repliée sur son étiquette (« 1 affichés » sans tuile). Recherche effacée, les
  maisons reprennent leur pli (commit 255, vu au contrôle).

### Mesuré (build `4HjZkE4udGCOZpuvs1Z3D`, révision `539d5ef`, vrais clics, 1440 × 900 et 860 × 900)

- Skills au repos, 1440 × 900 : 11 tuiles montées (Mes skills 5, Par projet 6) ; « Boutique » et
  « Intégrés » repliées (chevron à droite), les deux autres ouvertes ; page de 900 px, aucun
  défilement. Ordre : `resume-de-reunion` (hier) → `brouillons` (il y a 4 mois) ; Par projet :
  `suivi-des-taches` → `import-des-factures`. Compte inchangé : « 19 affichés · 236 installés ».
- « Boutique » cliquée : 15 tuiles, `excalidraw` et `weights-and-biases` en dernier (« jamais »,
  départagés par le nom) ; « Intégrés » cliquée : 19 tuiles, page de 1056 px (156 px de
  défilement). Défilé : la bande reste à 0 (bas à 121 px), la recherche à 16 px du haut, et un
  point pris dans la bande rend la pastille — la bande couvre les tuiles.
- 860 × 900, 19 tuiles : page de 1565 px ; défilé de 600 px, la bande tient en haut (0 → 209 px,
  pastilles sur trois lignes), recherche à 16 px.
- Recherche « docx » : « 1 affichés », la maison « Intégrés » s'ouvre, la tuile `docx` paraît ;
  recherche effacée (quatre Backspace réels) : 11 tuiles, les deux maisons se replient.
- Fiche `excalidraw` : « Dernière utilisation jamais » ; « ‹ Retour » rend 15 tuiles et
  « Boutique » toujours dépliée ; le focus tombe au corps (la tuile n'a pas d'id — lot 4).
- Providers : 11 tuiles de 264 × 71 px, deux lignes (« OpenRouter », « 3 clés · 12 modèles ») ;
  aucune phrase de résumé dans la grille ; « Clé refusée » en rouge, « Connexion à faire » en
  orange ; page de 930 px (30 px de défilement). Fiche OpenRouter : le résumé y est ; retour,
  focus sur la tuile.
- Aucune erreur console sur ces gestes (collecteur posé avant les scripts de la page).
- Limite : l'échantillon (19 tuiles) ne dépasse 50 nulle part — le bouton « Afficher plus »
  n'apparaît donc pas sur l'écran servi. Il est prouvé par la sonde de rendu : 120 tuiles donnent
  50 montrées et « Afficher plus (70) » ; la limite de « Mes skills » posée à 2 dans l'état donne
  8 tuiles et « Afficher plus (3) ».
- Preuves de code : tsc ×3, eslint 0 message sur les fichiers touchés (dépôt : 0 erreur,
  169 avertissements), crapper (`GrilleSkills` 7 → 6, aucune fonction grossie, `SectionGrille` 10,
  `sectionSkill` 5, `filtreEnCours` 2, `EnTeteGrille` 1, maximum 42), détecteur impeccable sans
  constat, gardes de source 0 échec, suite autonome 37/41 (2 ignorés, les 2 EBUSY de pile
  vivante), sonde de rendu du lot 29/29 (`db/sonde-rendu-lot3.tsx`), sonde du lot 1 18/18 et du
  lot 2 17/17 (maisons dépliées pour retrouver les 19 tuiles), sonde Providers 78/78.

### Repéré au passage (hors lot)

- Le compte « 19 affichés · 236 installés » compte ce que les filtres laissent, maisons repliées
  comprises : à l'écran, 11 tuiles pour « 19 affichés » (même famille que « 236 affichés » sous
  50 tuiles). À trancher à la passe des états, avec le compte du service au panneau réel.
- La bande collante n'a ni ombre ni fond distinct : au défilement, le filet coupe les tuiles à vif
  au milieu de leurs titres. À regarder (une ombre portée sous la bande).
- Sous 860 px, pastilles et « Sujet » prennent trois lignes : la bande collante fait 209 px.
- La tuile d'un skill n'a pas d'id : le retour d'une fiche laisse le focus au corps (lot 4).

### Suite

Lot 4 — les mots et l'accès ; puis la passe des états, puis le panneau réel, en page entière pour
ces deux entrées.

## 27. Le lot 4 — les mots et l'accès (16/12)

Demande : la suite du §24, lot 4 — « les mots et l'accès » : « Sujet : productivity », « mlops »,
deux « Tout » sur la même ligne ; une tuile annoncée « option, non sélectionnée » à un lecteur
d'écran, des flèches sans effet ; le focus ne revient pas à la tuile d'un skill ; sous 640 px le
rail disparaît et rien ne le remplace.

### Ce qui change (commits 257 et 258, révision `04d462a`)

- Les sujets se disent en français : une table (`NOMS_SUJETS`, `donnees-ajouts.ts`) — productivity
  → Productivité, mlops → IA et modèles, software-development → Développement logiciel, creative →
  Créatif, research → Recherche, meta → Agent et skills, github → GitHub, media → Médias, web →
  Web, note-taking → Prise de notes, Sans catégorie → Sans sujet ; une clé inconnue se dit telle
  quelle. La clé des données ne bouge pas ; la fiche, le catalogue et « Créer un skill » lisent la
  table, et la recherche lit aussi le mot affiché.
- Plus deux « Tout » sur la ligne des filtres : le menu Sujet ouvre sur « Tous les sujets » ; la
  pastille « Afficher » garde « Tout ».
- Les tuiles ne sont plus des « option » dans une liste fausse : `role="option"`, `aria-selected`
  et `role="listbox"` retirés des deux grilles. Ce sont des boutons (`data-tuile`), et la grille ne
  promet plus de flèches.
- Chaque tuile de skill porte l'id de sa porte (`porte-skills:fiche:<nom>`) : le « ‹ Retour » de la
  fiche lui rend le focus, comme sur Providers depuis le §22.
- Les étiquettes de maison sont des titres (`h2`) ; le bouton de pli vit dedans.
- Sous 640 px, où le rail disparaît, un menu de section en haut du contenu (étiquette
  « Paramètres », puis Hermes · Upload (Skills, Connectors, Providers) · Application) le remplace ;
  il ne se montre pas au-delà (commit 258 : la capture à 375 px montrait « Skills » deux fois, le
  mot « Paramètres » du rail avait disparu avec lui).

### Mesuré (build `Mua6OK5DgaYfvXUoc2Vbs`, révision `04d462a`, vrais clics, 1440 × 900 et 375 × 800)

- Skills, 1440 × 900 : 0 `role="option"`, 0 `role="listbox"`, 0 `aria-selected` ; 4 titres (Mes
  skills, Par projet, Boutique, Intégrés) ; 11 tuiles `button`, la première porte
  `id="porte-skills:fiche:resume-de-reunion"`. Le déclencheur du sujet dit « Tous les sujets ».
- Menu Sujet ouvert : « Tous les sujets, Développement logiciel, Productivité, Créatif, Recherche,
  IA et modèles, Web, Sans sujet » ; aucune clé anglaise dans le texte de la page. « Productivité »
  choisie : 6 tuiles (Mes skills, Par projet, Intégrés), « 6 affichés · 236 installés ».
- Fiche `resume-de-reunion` : « Sujet Productivité » (le dossier reste `productivity/...`) ;
  « ‹ Retour » : le focus est sur `porte-skills:fiche:resume-de-reunion`.
- Providers, 1440 × 900 : 0 option, 0 liste ; 5 titres ; 11 tuiles.
- 375 × 800 : le rail n'est pas là, le menu de section est là (étiquette « Paramètres », valeur
  « Hermes »), aucun débordement horizontal. Menu ouvert : les 10 entrées (Hermes, Skills,
  Connectors, Providers, Conversations, Modes, Appearance, General, Data & Privacy, System),
  groupées Upload / Application. « Skills » choisi : titre Skills, 11 tuiles, le menu dit
  « Skills ». À 1440, le menu étroit est en `display: none` et le rail est visible.
- Aucune erreur console sur ces gestes (collecteur posé avant les scripts de la page).
- Preuves de code : tsc ×3, eslint 0 message, crapper (aucune fonction grossie, `ParametresApercu`
  42, `SectionGrille` 10, `GrilleSkills` 6, `nomSujet` 2, `SelecteurSections` 1), détecteur
  impeccable sans constat, gardes de source 0 échec, suite autonome 37/41 (2 ignorés, les 2 EBUSY
  de pile vivante), sonde de rendu du lot 19/19 (`db/sonde-rendu-lot4.tsx`), lot 1 18/18, lot 2
  17/17, lot 3 29/29 (tuiles comptées par `data-tuile`), Providers 78/78.

### Choix fait, non demandé

- La grille est une liste de boutons : Tab les parcourt, aucun role ne promet des flèches. Une
  vraie navigation aux flèches (focus déplacé) reste possible si on la veut.
- Pas de retouche des pastilles sous 860 px : la bande collante y mesure 209 px (trois lignes,
  inchangée depuis le lot 3) ; les pastilles gardent leur taille partout. À trancher à la passe des
  états.

### Repéré au passage (hors lot)

- À 375 px, la ligne des liens du titre casse après un « · » (« Mises à jour 1 disponible · » en
  fin de ligne) : laissé au lot des liens (§25).
- Le compte « 19 affichés » sous maisons repliées reste celui du §26.

### Suite

La passe des états, puis le panneau réel, en page entière pour ces deux entrées.

## 28. Par projet et Importé — des sous-groupes, et un nom neuf (16/12)

Demande : « par projet, il n'y a pas de section de projets. pareil pour boutique, il n'y a pas les
provenances. changer le nom boutique pour "uploaded" "importé" ».

### Ce qui change (commit 260, révision `dff61ed`)

- « Boutique » s'appelle **« Importé »** : la pastille (« Importé 4 »), le titre de la maison, la
  source de la fiche (« Importé — Officiel », « Importé — Communauté »). En anglais « Uploaded »
  était l'autre mot proposé ; « Importé » suit les autres maisons, toutes en français.
- Sous « Par projet », un sous-groupe par projet (titre discret, puis ses tuiles) : Projets
  Hermes, Site vitrine, Suivi des ventes, Veille tarifs dans l'échantillon, par ordre de nom ;
  dans chaque groupe, la dernière utilisation d'abord.
- Sous « Importé », un sous-groupe par provenance : Officiel d'abord, Communauté ensuite ; la
  donnée d'aperçu porte la provenance (`SkillApercu.provenance` : excalidraw et llama-cpp
  officiels, les deux autres de la communauté). La fiche d'un skill importé dit sa provenance
  dans sa ligne « Source ».
- Les sous-groupes se montrent aussi quand une pastille n'en laisse qu'une maison (le titre de la
  maison se tait, les sous-groupes restent) ; un groupe vide ne se montre pas ; la limite de 50
  tuiles coupe l'ensemble des groupes (« Afficher plus » annonce le reste).
- La note d'installation d'une fiche du catalogue parlait encore d'un écran « Installés » disparu
  au lot 2 : elle dit « Importé ».

### Mesuré (build `rEywSa3Wm9DZCrf1LmE8A`, révision `dff61ed`, vrais clics, 1440 × 900)

- Skills au repos : titres « Mes skills, Par projet, Importé, Intégrés » ; sous « Par projet »
  quatre sous-titres (Projets Hermes, Site vitrine, Suivi des ventes, Veille tarifs) ; 11 tuiles ;
  « Boutique » n'apparaît plus nulle part ; pastilles « Tout 236, Mes skills 162, Par projet 6,
  Importé 4, Intégrés 64 ».
- « Importé » dépliée : deux sous-titres « Officiel » (llama-cpp, excalidraw) et « Communauté »
  (huggingface-hub, weights-and-biases) ; 15 tuiles.
- Fiche excalidraw : « Source Importé — Officiel », « Sujet Créatif ».
- Pastille « Par projet » : aucun titre de maison, les quatre sous-titres restent, 6 tuiles,
  « 6 affichés · 236 installés ». Pastille « Importé » : les sous-titres Officiel et Communauté,
  4 tuiles, « 4 affichés · 236 installés ».
- Aucune erreur console.
- Preuves de code : tsc ×3, eslint 0 message, crapper (aucune fonction grossie : `SectionGrille`
  10, `GrilleSkills` 6 ; nouveaux `groupesDe` 7, `sourceDe` 5, `couperGroupes` 4, `CorpsSection`
  3, `Grille` 1), détecteur impeccable sans constat, gardes de source 0 échec, suite autonome
  37/41 (2 ignorés, les 2 EBUSY de pile vivante), sonde de rendu du lot 15/15
  (`db/sonde-rendu-lot5.tsx`), lot 1 18/18, lot 2 17/17, lot 3 29/29, lot 4 19/19, Providers
  78/78.

### Repéré au passage (hors lot)

- Les sous-titres des sous-groupes sont discrets (même gris que les résumés des tuiles, sans
  graisse) : à renforcer (graisse, ou petite icône) si la hiérarchie ne se lit pas d'emblée.
- Les compteurs par sous-groupe ne sont pas affichés (`Projets Hermes` est à 2 tuiles) : non
  demandé.

### Suite

La passe des états, puis le panneau réel, en page entière pour ces deux entrées.

## 29. La passe des états — six états sur les deux grilles, et le parcours guidé (16/12)

Demande : la suite du §24 — la passe des états, avant le panneau réel (matrice de
DESIGN-SECTIONS-v2 : moteur éteint, liste vide, erreur, premier démarrage ; l'attente est un
squelette dans la liste ; l'erreur d'une liste ne la vide jamais ; un vide porte une action ;
l'action de reprise du moteur est une seule, dans Hermes › Engine).

### Ce qui change (commits 262 à 265, révision `d0e7b2a`)

- Un sélecteur « État » au pied de l'aperçu — sur Skills et Providers seulement — choisit ce
  que la grille montre : Normal, Chargement, Vide, Erreur, Moteur éteint, Premier démarrage.
  C'est un outil de maquette : le vrai panneau lira l'état de ses appels.
- Chargement : un squelette dans la liste (huit tuiles grises, `Skeleton`), le compte se tait ;
  la recherche et « Upload » restent.
- Vide : Skills montre « Aucun skill installé. » avec « Upload » seul dans l'en-tête (ni
  recherche ni pastilles : chercher dans rien n'avance à rien). Providers montre le parcours
  guidé en trois pas : « 1 Choisir un fournisseur · 2 Coller la clé · 3 Tester ». Une ligne par
  fournisseur connu (OpenRouter, Z.AI, NVIDIA, Ollama) ; la clé se colle en champ masqué
  (jamais dans l'état de la page), l'indice « 8 caractères au moins. » tombe, « Tester » dit
  « Test… » puis le verdict « Clé testée — 12 modèles — compte actif. » ; « Terminer » ajoute le
  fournisseur avec sa clé testée (sa vue masquée seule) et rend la grille. Ollama n'a pas de
  clé : le pas 2 s'appelle « Sur votre machine », « Continuer » mène au même verdict.
- Erreur : une alerte au-dessus de la liste, qui reste lisible (Skills : « la recherche du
  moteur est en panne (5024). Le filtre local marche encore. » ; Providers : « le service n'a
  pas répondu. Les clés restent lisibles. »), et « Réessayer » qui rend la liste et le dit en
  note (« Liste relue — 236 skills. »).
- Moteur éteint : une ligne, sans action — « Moteur éteint — dernier relevé. Le démarrer dans
  Hermes › Engine. » — et la liste ; sur la fiche d'un fournisseur, « Tester » et « Vérifier »
  sont inactifs (la clé reste lisible, son test attend le moteur).
- Premier démarrage : le parcours chez Providers, la grille chez Skills (53 installés chez
  elle).
- Deux correctifs vus au contrôle : « Terminer » sur OpenRouter ne double plus sa tuile de
  l'échantillon (l'objet du même nom s'efface, commit 263) ; le pas 2 s'appelle « Sur votre
  machine » pour Ollama (264, découpage en 265).

### Mesuré (build `pgFXbHbbyDz28Q3NI1T3h`, révision `d0e7b2a`, vrais clics, 1440 × 900)

- Skills : Normal 11 tuiles, « 19 affichés · 236 installés » ; Chargement 8 tuiles grises,
  aucune tuile, compte tu ; Vide « Aucun skill installé. », ni recherche ni pastille, « Upload »
  seul ; Erreur l'alerte 5024, « Réessayer » et les 11 tuiles ; « Réessayer » rend Normal et la
  note « Liste relue — 236 skills. » ; Moteur éteint la ligne et les 11 tuiles ; Premier
  démarrage la grille (11 tuiles).
- Providers : Normal 11 tuiles ; Premier démarrage le bandeau des trois pas et les quatre
  fournisseurs en lignes ; OpenRouter → pas 2, champ `password` vide, indice « 8 caractères au
  moins. », « Tester » inactif ; 20 caractères tapés → indice éteint, « Tester » actif, clé
  jamais en clair dans la page ; « Tester » → « Test… » → « Clé testée — 12 modèles — compte
  actif. » ; « Terminer » → Normal, 11 tuiles, une seule tuile OpenRouter « 1 clé · 12
  modèles », note « OpenRouter ajouté — clé testée : 12 modèles — compte actif. ». Ollama :
  pas 2 « Sur votre machine » sans champ, « Continuer » → « Aucune clé nécessaire — prêt. »,
  « Terminer » → 12 tuiles, tuile « Ollama / Aucune clé nécessaire », note « Ollama ajouté —
  aucune clé nécessaire. ».
- Moteur éteint sur Providers : la ligne et 11 tuiles ; fiche OpenRouter : « Tester » inactif,
  clé masquée `sk-••••••••5678`. Erreur : l'alerte du service, « Réessayer » → Normal, note
  « Liste relue — 11 objets. ».
- Les six états traversés sur Providers avec collecteur posé avant les scripts : aucune erreur
  console. Aucune sur les gestes de Skills.
- Preuves de code : tsc ×3, eslint 0 message, crapper (aucune fonction grossie :
  `ParametresApercu` 42, `GrilleSkills` 6, `GrilleProviders` 4 → 2, `LigneCle` 5 → 3,
  `BlocCles` 9, `SectionGrille` 10 ; nouveaux `ParcoursProviders` 8, `ajouterDuParcours` 6,
  `CleParcours` 5, `CorpsSkills` 5, `CorpsProviders` 4, `BoutonTest` 4, `filtrerObjets` 4,
  `PasParcours` 4, `titresParcours` 3, `sansCleDe` 2, `PiedApercu` 2), détecteur impeccable
  sans constat, gardes de source 0 échec, suite autonome 37/41 (2 ignorés, les 2 EBUSY de pile
  vivante), sonde de rendu des états 21/21 (`db/sonde-rendu-etats.tsx`), lot 1 18/18, lot 2
  17/17, lot 3 29/29, lot 4 19/19, lot 5 15/15, Providers 78/78.

### Choix fait, non demandé

- Le parcours ne propose pas « Autre — adresse personnalisée » : les quatre fournisseurs du
  catalogue suffisent au premier ; l'adresse libre reste sur l'écran « Upload ».
- « Réessayer » rend la liste de l'aperçu (état normal) au lieu de rejouer une lecture : c'est
  la maquette, l'état est simulé.
- Erreur de Providers : le bandeau du service au-dessus de la liste (la clé refusée de NVIDIA,
  l'exception rouge de la tuile et de la fiche, reste le cas d'un objet).

### Repéré au passage (hors lot)

- Les six états ne sont dessinés que pour les deux grilles ; les huit autres entrées n'ont que
  leurs valeurs locales (la matrice des états de DESIGN-SECTIONS-v2 reste à faire pour elles).
- Le sélecteur « État » est un outil d'aperçu : il n'existera pas dans le panneau réel.

### Suite

Le panneau réel, en page entière pour ces deux entrées (Skills, Providers).

## 30. Le panneau réel — état des lieux et plan (16/12, sans code)

Le chantier de design (lots 1 à 4, « Par projet »/« Importé », la passe des états) est fini : les
deux aperçus sont la référence. Reste à porter ces deux écrans dans l'application.

### Ce qui existe aujourd'hui dans l'application

- `SettingsPanel` (`src/components/settings/settings-panel.tsx`, ouvert par `src/app/page.tsx` à
  la ligne 705) est un volet latéral `Sheet` de 860 px, avec onze entrées : Interface, Modèles,
  Modes de chat, Fournisseurs, Clés de services, Chats web, Outils & extensions, Hermes, Profils,
  Système, Stockage.
- Providers dans le vrai panneau, ce sont deux entrées : « Fournisseurs » (`ProvidersSection
  kind="llm"`) et « Clés de services » (`kind="service"`), toutes deux sur `use-providers` (`api` :
  providers:list, clés, tests, ajout par `registry:install`… — par socket.io).
- Il n'y a AUCUN écran Skills dans l'application réelle : ni section, ni handler dans
  `mini-services/hermes-chat/handlers/` (aucun `skills:*`), ni route. Le design dit qu'il lira
  `GET /api/skills` (ou `skills.manage` côté gateway — `search` rendait 5024 le 07/12, cf.
  parametres-chantier.md).

### Le plan proposé (quatre lots, un par session)

1. **La page entière** : un conteneur plein écran pour deux entrées (« Skills » et « Providers »)
   dans l'application — le chat quitte l'écran, « ‹ » ou Échap ramène —, les autres entrées
   restent dans le volet de 860 px. Sans données encore : la coquille et la navigation.
2. **Providers réel** : la grille, la fiche de l'objet, « Upload » et le parcours guidé branchés
   sur `use-providers` (providers:list, add-key, test-key, remove, registry:install…), avec les
   états réels du service (moteur éteint, erreur, chargement, vide, premier démarrage). Les deux
   entrées « Fournisseurs » et « Clés de services » du volet cèdent la place à « Providers » en
   page entière.
3. **Skills réel — la source** : trouver ou écrire la lecture des skills du moteur (liste, dossier,
   source, provenance, dernière utilisation, contenu, activer/désactiver, désinstaller, installer
   depuis le catalogue, mises à jour) ; côté service et contrat de la gateway.
4. **Skills réel — l'écran** : la grille, la fiche, « Créer un skill », « Mises à jour »,
   « Maintenance », « Sources », « Avancé », « Upload », les états et le compte, branchés sur la
   source du lot 3.

### Points à vérifier d'abord (lot 1)

- Où vit la décision « page entière » dans le code : overlay dans `page.tsx` (comme SettingsPanel)
  ou route dédiée ? L'aperçu, lui, est une route (`/parametres-apercu`).
- Le volet reste un `Sheet` pour les autres entrées ; comment les deux entrées « page entière » y
  sont listées (entrées du rail qui ouvrent l'écran plein) ?
- Ce que devient la paire « Fournisseurs » + « Clés de services » : une seule entrée « Providers »,
  comme dans l'aperçu.

## 31. Le panneau réel — lot 1, la page entière (17/12)

Demande : la suite du §30 — le lot 1, la coquille et la navigation, sans données.

### Ce qui change (commits 268 et 269, révision `a52d6ce`)

- Skills et Providers vivent en page entière dans l'application : tu cliques sur l'une des deux
  dans le rail, le volet s'efface et la page Paramètres prend tout l'écran — même rail à gauche,
  carte de 1600 px dans une marge de 24 px, comme l'aperçu. « ‹ Retour » ramène au chat ; Échap
  fait pareil.
- La page n'est pas une route : c'est le même dialogue que le volet, passé à tout l'écran
  (`parametres-dialogue.tsx`). Le chat reste monté dessous — socket, tour en vol, brouillon — et
  l'arbre est le même des deux côtés : le focus reste sur l'entrée du rail que tu viens de
  choisir.
- Une seule liste d'entrées (`entrees.ts`), chacune avec sa contenance ; le rail
  (`rail-sections.tsx`) et le pied (`pied-volet.tsx`) sont communs au volet et à la page, corps
  verbatim de l'ancien volet. Dans le rail de la page, une entrée du volet (« Interface »)
  referme la page et ouvre le volet dessus ; dans le volet, « Skills » et « Providers » ouvrent
  la page.
- Le rail garde onze entrées : « Fournisseurs » et « Clés de services » n'en font plus qu'une,
  « Providers », et « Skills » prend la place libre. Rien ne se perd : en attendant sa grille
  (lot 2), la page Providers montre les deux panneaux actuels, en 760 px comme une fiche ; le
  pied y dit l'état du moteur et les modifications en attente, comme dans le volet.
- La page Skills porte seulement le titre et la pastille « à venir » : aucune source encore
  (lot 3), rien de faux à l'écran.
- Les mots qui nommaient les deux entrées disent « Providers » : l'infobulle du bouton Web, la
  note du sélecteur de modèles, le toast d'ajout, le refus du service, l'indice et le renvoi
  « Gérer les clés » d'Outils & extensions.
- Chaque ouverture repart d'« Interface » ; la fermeture ne change plus l'entrée (le retour se
  faisait à la fermeture : la page serait redevenue le volet le temps de son animation de
  sortie).
- Vu à la mesure, corrigé dans le lot (269) : sous 1100 px, le rail passe en haut et la colonne
  de contenu ne pouvait plus rétrécir — rien ne défilait, le pied sortait de l'écran. Elle
  reçoit `min-h-0`. Le volet d'avant le lot avait le même défaut (« Modes de chat » y était coupé
  sans ascenseur).

### Mesuré (build `ZRdr9roSO2nkvbTYbasgl`, révision `a52d6ce`, vrais clics, 1440 × 900, 900 × 800 et 375 × 800)

- L'engrenage ouvre le volet : 860 px, onze entrées dans l'ordre Interface, Modèles, Modes de
  chat, Skills, Providers, Chats web, Outils & extensions, Hermes, Profils, Système, Stockage,
  sa croix en haut à droite.
- Les neuf entrées du volet se comparent à la relève d'avant le lot, entrée par entrée (titre,
  longueur du texte, nombre de cartes) : sept identiques ; Outils & extensions a perdu sept
  caractères (son indice dit « Providers ») ; Système annonce une mise à jour du moteur
  disponible, que la relève d'avant ne montrait pas — un état lu au service, qui diffère d'une
  relance à l'autre (non mesuré comme tel).
- « Providers » : le dialogue couvre 1440 × 900, la carte va de 24 à 1416 ; l'entrée active et
  le focus sont sur « Providers » ; titres « Providers », « Fournisseurs », « Clés de services » ;
  un bouton « Retour », pas de croix ; la zone défile, le pied finit à 875 px.
- « ‹ Retour » : le dialogue se referme, le compositeur est visible, le brouillon saisi avant
  l'ouverture est toujours là (effacé après la mesure). Échap sur la page : referme.
- « Skills » : titre « Skills », pastille « à venir », rien d'autre.
- De la page Skills, un clic sur « Interface » : la page se referme, le volet s'ouvre sur
  Interface (860 px, focus sur l'entrée). Rouvert par l'engrenage : Interface.
- « Outils & extensions » → « Gérer les clés » : la page Providers.
- 900 × 800 : carte 852 × 752, rail en haut (76 px), zone de 639 px qui défile, pied à 775 px,
  aucun débordement horizontal. 375 × 800 : carte 327 × 752, rail de 61 px, zone de 654 px, pied
  à 775 px. Le volet à 900 px : « Modes de chat » défile (zone de 689 px, déplacement réel de
  400 px), pied à 800 px.
- Aucune erreur console sur ces gestes (collecteur posé avant les scripts de la page).
- Preuves de code : tsc ×3, eslint 0 message sur les fichiers du lot (un avertissement antérieur
  dans composer.tsx), crapper (`SettingsPanel` 26 → 17, `AddAnything` 17 → 16 ; nouveaux
  `RailSections` 8, `ParametresDialogue` 5, `PiedVolet` 3, `PageEntiere` 2), détecteur impeccable
  sans constat, gardes de source 0 échec, suite autonome 37/41 (2 ignorés, les 2 EBUSY de pile
  vivante).

### Choix fait, non demandé

- La page est un volet qui prend tout l'écran, pas une route : le chat ne se démonte pas, et
  « Retour » le retrouve tel qu'il était.
- La carte garde la hauteur de la fenêtre et la colonne défile (rail et pied fixes) ; l'aperçu,
  lui, fait défiler la page entière. La différence ne se voit que sur un contenu plus haut que
  l'écran.
- La page n'a pas de croix : une action, un seul endroit — « ‹ Retour ».
- En attendant le lot 2, « Providers » montre les panneaux actuels sous leur propre titre
  (« Fournisseurs », « Clés de services ») : trois titres de même taille se suivent ; ils
  partent avec la grille.
- « Retour » ne dit que cela : l'écran d'où l'on vient (le chat) n'a pas de nom.

### Repéré au passage (hors lot)

- À 375 px, les cartes de fournisseur actuelles débordent à droite dans leur carte (l'état
  d'une clé et « Tester » sont coupés) : elles partent au lot 2.
- Le rail d'origine (corps verbatim) : l'entrée ACTIVE, survolée, perd sa teinte — le gris du
  survol l'emporte sur la teinte de la marque (mesuré par pseudo-état forcé : `--hermes-soft` à
  16 % au repos, gris à 50 % sous le pointeur). Laissé : ce n'est pas du lot ; à corriger sur le
  rail commun, d'un seul geste, si le signalement de l'entrée ouverte doit tenir sous le
  pointeur.

### Suite

Le lot 2 : Providers réel — la grille, la fiche de l'objet, « Upload » et le parcours guidé
branchés sur le service, avec leurs états. La coquille attend un contenu à côté du titre (les
liens d'écrans) et un corps ; « ‹ Retour » devra remonter d'un cran dans la page avant de
ramener au chat ; l'en-tête collant des grilles se vérifie dans la zone qui défile.

## 32. Le panneau réel — lot 2, Providers branché sur le service (17/12)

Demande : la suite du §31 — la vraie grille de Providers, branchée sur les données du service.

### Ce qui change (commits 271 et 272, révision `25680d2`)

- La page Providers n'héberge plus les deux panneaux d'avant : elle s'ouvre sur sa GRILLE, comme
  l'aperçu (§22) — recherche, compte (« 8 affichés · 8 au total »), porte « Upload » en haut à droite,
  pastilles « Afficher », les objets en tuiles par maison, chacune avec son état en mots. Tout vient
  du service : `providers:list` pour les fournisseurs et leurs clés, `webchat:status` pour les chats
  du web.
- Les maisons sont celles de l'aperçu qui ont une source réelle : Fournisseurs, Services, Chats du
  web, Modèles locaux (un fournisseur sans clé). « Comptes » n'y est pas : aucune source prouvée côté
  moteur (RPC `connectors.*`, §22), rien de faux à l'écran. Les tuiles « Modèles sur cette machine »
  (moteur llama.cpp et son catalogue) non plus.
- L'état d'une tuile suit le vrai porte-clés : une clé acceptée suffit (« 2 clés · 13 modèles ») ;
  zéro modèle se dit avec l'exception ; sinon « Sans clé », « À tester » / « À vérifier » en couleur
  d'action, ou la cause en rouge (« Clé refusée », « Crédit épuisé », « À réparer »). Un site de chat
  dit « Prêt » ou « Indisponible » (ses sélecteurs ont été constatés sur la page vivante, ou non) ;
  le navigateur de pilotage « Arrêté » ou « Actif · port ».
- Les états sont ceux des appels : en attente, huit tuiles grises et pas de compte ; liste refusée
  (service muet au-delà des 8 s), une alerte et « Réessayer » au-dessus de la liste qui reste —
  `providersError`, nouveau dans `use-providers` ; moteur éteint, une ligne au-dessus de la grille et
  « Tester » / « Vérifier » inactifs sur les fiches ; sans un seul objet au premier démarrage, le
  parcours guidé prend l'écran.
- La fiche d'un fournisseur de modèles (760 px) : « Clés » — une ligne par clé (vue masquée du
  service, étiquette, l'état en mots tel que le test le rend), « Tester », une croix ; le retrait se
  demande sur sa ligne ; la ligne d'ajout toujours visible (« Ajouter » paraît avec une clé saisie,
  sans effet sous huit caractères) ; « Adresse » (Enregistrer / Annuler, retour à l'adresse du
  catalogue) ; « Ordre d'utilisation des clés » dès deux clés ; « Modèles » — ce que le moteur sert
  vraiment, zéro avec sa cause ; « Retirer… » sur place, la fiche se referme sur la grille sans sa
  tuile. Une clé du moteur : « Fournie au moteur », ni test ni croix ni adresse ni retrait, une
  « Nouvelle clé » qui la remplace. La fiche d'un service : « Clés » avec « Vérifier », puis le retrait.
- Les chats du web : la fiche du navigateur de pilotage (l'ouvrir, le fermer, ses cinq réglages
  `fork.webchat.*` — la seule maison de ceux-ci) et une fiche par site (État, l'état du navigateur,
  « Ouvrir {site} » — sans geste quand il est indisponible).
- « Upload » : Fournisseur ou Service. Fournisseur : le catalogue du service ou « Autre — adresse
  personnalisée », l'adresse pré-remplie et modifiable ; un doublon se dit en rouge et bloque le
  geste. Service : le champ unique « nom ou adresse » (`registry:install`) ; ce qui se révèle dépôt
  ou serveur est renvoyé vers « Outils & extensions ». Après le geste, la fiche de l'objet ajouté
  s'ouvre en racine : le « ‹ » remonte à la grille.
- Le parcours guidé : choisir un fournisseur du catalogue, coller sa clé (champ masqué), « Tester » —
  le fournisseur entre dans la liste, sa clé lui est confiée, le test du service dit son verdict ;
  « Terminer » rend la grille. Le parcours reste à l'écran jusqu'à « Terminer » : le fournisseur y
  entre avant la fin.
- La page a ses écrans à elle : « ‹ Providers » remonte d'un cran à la grille avant de ramener au
  chat ; Échap fait pareil (`onEscapeKeyDown` du dialogue, un écran ouvert garde la touche) ; le
  focus va au « ‹ » d'un écran ouvert et revient à sa porte en revenant ; ce qu'un geste vient de
  faire se lit en une note au pied, qui s'efface seule et appartient à la vue (le retour l'efface).
- L'entrée « Chats web » du volet part : ses réglages vivent dans Providers, une action un seul
  endroit (arbre v4 : webchat → Ajouts › Providers). Le rail garde dix entrées. Les deux panneaux
  d'avant (`providers-section.tsx`, `webchat-section.tsx`) sont supprimés ; le texte du sélecteur de
  modèles dit « Paramètres → Providers → Chats du web ».
- Vu à la mesure, corrigé dans le lot (272) : à 375 px, la ligne d'une clé coupait « Tester », la
  croix et le troisième choix de l'ordre des clés. Étroit, l'état passe à la ligne avec ses gestes,
  l'ordre des clés s'enroule, les champs d'« Upload » et des pilotes tiennent dans la colonne.

### Mesuré (build `UJ5-PNxbM7wvwZIckVDjj`, révision `25680d2`, vrais clics, 1440 × 900 et 375 × 800)

- Le volet par l'engrenage : 860 px, dix entrées — plus de « Chats web ». « Providers » : le dialogue
  couvre 1440 × 900, h1 « Providers », « ‹ Retour », le focus sur l'entrée du rail.
- La grille : « 8 affichés · 8 au total » ; pastilles Tout 8, Fournisseurs 4, Services 0, Chats du
  web 4, Modèles locaux 0 ; deux maisons (Fournisseurs, Chats du web) ; tuiles de 267 px sur quatre
  colonnes ; la zone ne défile pas (831 px pour 831). Les états lus sur les tuiles : « 2 clés · 13
  modèles », « 1 clé · 58 modèles », deux fournisseurs fournis au moteur (« 1 clé · 46 modèles », « 1
  clé · 15 modèles »), « Arrêté », « Prêt », « Prêt », « Indisponible » en orange.
- La fiche d'un fournisseur : « ‹ Providers » porte le focus, h1 à son nom, l'accroche du catalogue ;
  sections Clés (deux lignes : vue masquée, étiquette, l'état en mots — l'épuisée en rouge —,
  « Tester », croix ; puis la ligne d'ajout et ses deux champs), Adresse (l'adresse réelle), Ordre
  d'utilisation des clés (trois choix, le premier en cours), Modèles (« 13 modèles proposés par
  Hermes »), « Retirer … ». Aucune clé en clair dans la page. « Tester » réel : « Test… » pendant
  l'appel, puis la note au pied dit le verdict du service (« clé valide — solde insuffisant… »).
- Échap depuis la fiche : la grille revient, le dialogue reste ouvert, le focus est sur la tuile
  d'où l'on vient, la note s'est effacée.
- « Upload » : h1 « Upload », « ‹ Providers », Fournisseur / Service ; le choix par défaut est le
  premier fournisseur du catalogue absent de la liste, l'adresse pré-remplie, « Ajouter » actif.
  Choisir un fournisseur déjà listé : « … est déjà dans la liste. » en rouge, « Ajouter » inactif.
  Échap : la grille, le focus sur la porte « Upload ».
- « Navigateur de pilotage » : « Ouvrir le navigateur » (arrêté), « Pilotes du navigateur » et ses
  cinq réglages aux valeurs du service. « Google AI Studio » : État « Prêt », navigateur « Arrêté »,
  « Ouvrir Google AI Studio ». « gemini.google.com » : « Indisponible » en orange, aucun geste. À
  chaque retour, le focus sur la tuile.
- « ‹ Retour » depuis la grille : le dialogue se referme, le compositeur est visible. « Outils &
  extensions » → « Gérer les clés » : la page Providers.
- 375 × 800 : carte 327 × 752, zone de 325 px qui défile, pied à 775 px ; grille, fiche, « Upload »
  et pilotes sans rien de coupé (la ligne d'une clé fait 68 px sur deux lignes, 44 à 1440).
- Aucune erreur console sur ces gestes (collecteur posé avant les scripts de la page).
- Preuves de code : tsc ×3, eslint 0 message sur les fichiers du lot (deux avertissements antérieurs
  dans `use-providers.ts`), crapper (nouvelles fonctions ≤ 20 : `valeursFormulaires` 20 — corps
  verbatim de l'ancienne section —, `SettingsPanel` 17 inchangé, `PageProviders` 14 ; `BlocCles` 29 →
  6, `ParcoursProviders` 28 → 10, `AdresseFournisseur` 23 → 13, `AjoutFournisseur` 31 → 13 par
  découpage en feuilles), détecteur impeccable sans constat, gardes de source 0 échec, suite autonome
  37/41 (2 ignorés, les 2 EBUSY de pile vivante).

### Choix fait, non demandé

- Le parcours guidé ne prend l'écran que si la liste est VIDE et le moteur allumé. Une liste vide
  moteur éteint montre la grille et son bandeau : ce n'est pas un premier démarrage, c'est une panne.
- La note d'un geste vit au pied de la page (une ligne, six secondes), pas dans un toast : c'est la
  note de l'aperçu, et elle appartient à la vue.
- Une clé du moteur ne porte pas de croix, contrairement au panneau d'avant : elle se remplace, elle
  ne se retire pas (§22, et le service refuse de retirer un fournisseur intégré).
- Les noms de modèles ne s'affichent pas : `ProviderView` ne porte que `modelCount` (§22, non prouvé
  côté moteur). La fiche dit le nombre.
- « Indisponible » en orange pour un site de chat non vérifié : l'état « Connexion à faire » de
  l'aperçu supposait lu le cookie du profil dédié, que le service ne lit pas.

### Repéré au passage (hors lot)

- L'entrée ouverte du rail perd sa teinte sous le pointeur (§31) : toujours là, rail commun.
- Un écran ouvert met le focus sur son « ‹ » : l'anneau de focus se voit autour du bouton à
  l'ouverture. C'est celui de l'aperçu ; à rejuger si l'utilisatrice le trouve bruyant.

### Suite

Le lot 3 : Skills réel — la source (liste, dossier, provenance, activation, désinstallation,
installation depuis le catalogue) côté service et contrat de la gateway. « Comptes » et « Modèles sur
cette machine » attendent une source prouvée avant d'entrer dans la grille.
## 33. Le panneau réel — lot 3, la source des skills (17/12)

Demande : la suite du §32 — la source des skills : liste, dossier, provenance, activation,
installation, côté service et contrat de la gateway. L'écran des skills est le lot 4.

### Ce qui change (commit 274, révision `096a630`)

- Les skills se lisent et s'écrivent CHEZ LE MOTEUR, par ses routes HTTP officielles (un ticket
  à usage unique par appel) : `engine-skills.ts` les appelle, `handlers/skills.ts` les expose au
  fil, le protocole partagé (`chat-protocol.ts`) porte leurs formes. Le service ne garde aucune
  copie : rien de faux ne peut rester affiché.
- Ce que la liste rend (`skills:list`, `GET /api/skills`) : le nom, ce que le skill fait, son
  sujet, d'où il vient (importé du catalogue, fourni avec Hermes, monté d'un dossier externe,
  ou créé ici), activé ou non, verrouillé ou non contre les modifications de l'agent, et un
  NOMBRE d'utilisations. Elle ne rend AUCUNE date : « dernière utilisation » n'a pas de source,
  l'écran ne l'inventera pas.
- Le texte d'un skill se lit et s'écrit (`skills:content`, `skills:set-content`), avec le chemin
  de son fichier : le dossier d'un skill ne se sait qu'en lisant son texte. Un skill se crée
  (`skills:create`), s'active et se désactive (`skills:toggle`).
- Le catalogue du moteur se lit : ses sources et ses skills à la une (`skills:catalogue`), une
  recherche (`skills:recherche`), la fiche d'un skill avant de l'installer (`skills:preview`),
  les mises à jour disponibles (`skills:updates`).
- Installer (`skills:install`), désinstaller (`skills:uninstall`) et mettre à jour
  (`skills:update`) passent par la commande du moteur — « hermes skills install… », lancée avec
  le python de l'application. La route du moteur lance la même commande par son chargeur
  d'environnement, qui refuse dans cette installation (mesuré : « no dependency environment is
  committed for this install ; run hermes pm repair »). Le geste rend la main tout de suite ;
  l'issue arrive dans une note, avec la cause du moteur quand il refuse.
- Un geste fait relit la liste et la diffuse (`skills:changed`) ; si la liste ne peut pas être
  relue, l'écran garde la sienne et la note le dit — jamais une liste vide à sa place.
- L'écran : la page Skills dit son compte en gris à droite de la ligne du titre (« 53 skills ») ;
  la pastille « à venir » part, la source existant. Ses états : liste refusée (« Réessayer »),
  moteur éteint (une ligne). La page relit la liste chaque fois qu'elle s'ouvre : un skill peut
  naître pendant une conversation.
- Vu à la mesure, corrigé dans le lot : la fiche du catalogue, la recherche et les mises à jour
  vont chercher un paquet sur le réseau (3 à 11 secondes) — le délai de 8 secondes des appels au
  moteur les coupait ; il se règle maintenant par appel.

### Mesuré (build `XGfE2bLzQ6kanPufmUD8l`, révision `096a630`, vrais clics, 1440 × 900 et 375 × 800)

- Sur le moteur de l'application (53 skills : 47 fournis avec Hermes, 5 importés — tous du
  catalogue officiel —, 1 créé ici ; aucun désactivé, aucun verrouillé ; dix sujets), par la
  socket du service réel, tout remis en état à la fin :
  - la liste en 150 à 220 ms, sept champs par ligne, par ordre de nom ; le texte d'un skill et
    le chemin de son fichier ; le catalogue (9 sources, 12 skills à la une, 5 importés) ; une
    recherche (30 résultats) ; la fiche d'un skill du catalogue ; les mises à jour (0 à 1, 15 s) ;
  - désactiver puis réactiver un skill : la liste dit l'état à chaque pas ; en réactivant, le
    moteur écrit lui-même `skills: disabled: []` dans sa configuration (deux lignes, aucun skill
    désactivé) ;
  - créer un skill de sonde, écrire son texte, le relire ; il vit sous `data/skills`, puis il
    en est retiré : il quitte la liste ;
  - `official/security/1password` installé en 4 s : il entre dans la liste comme importé (54
    skills, 6 importés), puis désinstallé (53 skills). Une première tentative a échoué par QUOTA
    GitHub anonyme épuisé (60 requêtes par heure, consommées par les lectures du catalogue) : la
    cause du moteur est rendue telle quelle dans la note — un compte GitHub déclaré chez le
    moteur lèverait cette limite ;
  - désinstaller un skill qui n'est pas importé : refusé par le moteur, dit par la note.
- La page Skills : l'engrenage ouvre le volet (860 px, dix entrées) ; « Skills » prend tout
  l'écran — titre « Skills », « 53 skills » à droite de la ligne du titre, plus de « à venir »,
  « ‹ Retour » ; le focus est sur l'entrée du rail. 375 × 800 : carte 327 × 752, zone de 325 px
  sans rien qui dépasse, pied à 775 px. « ‹ Retour » : le dialogue se referme, le compositeur
  revient. Aucune erreur console sur ces gestes.
- Preuves de code : tsc ×3, eslint 0 message sur les fichiers du lot, crapper (nouvelles fonctions
  ≤ 17 : `registerSkillsGestes` 17, `chercherCatalogue` et `lireFicheCatalogue` 9,
  `lancerCommandeSkills` 4), détecteur impeccable sans constat, gardes de source 0 échec, suite
  autonome 37/41 (2 ignorés, les 2 EBUSY de pile vivante).

### Choix fait, non demandé

- La source ne passe jamais par les fichiers du moteur (ni `data/skills`, ni `.usage.json`, ni
  `.hub/lock.json`) : ses routes et sa commande, rien d'autre — une mise à jour du moteur peut
  changer un fichier, pas son contrat.
- Trois gestes prennent la commande du moteur plutôt que sa route : la route échoue dans cette
  installation. C'est la même commande, avec le python qui sert déjà le moteur de l'application.
- `skills:update` ne force rien : un skill modifié ici est sauté par le moteur, jamais écrasé.
- Le compte des skills se dit « 53 skills », à droite de la ligne du titre, dans la grammaire de
  la ligne (un nom, une chose à droite) ; la grille du lot 4 le reprendra dans son en-tête.
- Non joué : `skills:update` sur les skills de l'utilisatrice (il les mettrait à jour sans
  retour arrière) ; son mécanisme est celui d'installer et désinstaller, éprouvé.

### Repéré au passage (hors lot)

- Ce que le moteur ne sait pas faire, et que l'écran du lot 4 ne promettra pas : retirer un skill
  créé ici ou fourni avec Hermes (`uninstall_skill` ne retire que les importés : ils se
  désactivent) ; dire quand un skill a servi (un compte seulement) ; charger un skill de projet —
  le service ne donne aucun dossier de travail à ses sessions, la maison « Par projet » n'a pas
  de source dans l'application.
- Trouvé dans la ligne de commande du moteur, pour le lot 4 : `hermes skills reset <nom>
  --restore` remet un skill fourni à son texte d'origine (« Remettre d'origine ») ;
  `hermes skills list-modified --json` dit quels fournis diffèrent (« modifié ») ; `hermes
  skills diff <nom>` les montre.
- L'entrée ouverte du rail perd sa teinte sous le pointeur (§31) : toujours là, rail commun.
- Le quota GitHub anonyme (60 requêtes par heure) borne les lectures du catalogue : une recherche
  et quelques fiches l'épuisent ; sans compte déclaré chez le moteur, l'écran devra le dire.

### Suite

Le lot 4 : Skills réel — l'écran. La grille (recherche, compte, « Upload », maisons repliables,
filtre par sujet), la fiche (ce qu'il fait, origine, sujet, dossier, état, texte, gestes), « Créer
un skill », « Upload », « Mises à jour », « Sources » ; « Maintenance » et « Avancé » lisent des
réglages du moteur (`curator.*`, `skills.*`) dont la source reste à prouver. Les lectures lentes
(fiche du catalogue, recherche, mises à jour) demandent à l'écran un délai d'acquittement plus
long que ses 8 secondes.

## 34. Le panneau réel — lot 4, Skills réel : l'écran (17/12)

Demande : la suite du §33 — l'écran des skills, branché sur la source du lot 3. C'est le dernier
lot du plan du §30 : le panneau réel est complet.

### Ce qui change (commits 276, 277 et 279, révision `bfc87cf`, `853cd30` puis `975204e`)

- La page Skills s'ouvre sur sa GRILLE (§25 à §29) : recherche, compte « N affichés · M
  installés », porte « Upload », pastilles « Afficher » (Tout, Mes skills, Externes, Importé,
  Intégrés), menu « Sujet » (sujets en français, « Tous les sujets », « Sans sujet »), tuiles par
  maison. « Importé » et « Intégrés » partent repliées ; sous « Importé », un sous-groupe par
  provenance (Officiel / Communauté, lus dans l'identifiant du catalogue) ; 50 tuiles par maison
  puis « Afficher plus (N) ». Filtres, plis et limites vivent dans la page : ouvrir une fiche
  puis revenir rend la grille telle quelle. Une recherche ou un sujet en cours déplie tout.
- La ligne du titre porte les portes : « Créer un skill · Mises à jour · Maintenance · Sources ·
  Avancé » (id `porte-skills:<écran>` — le retour leur rend le focus). La pastille « à venir » et
  le compte à droite du titre partent : le compte vit dans l'en-tête de la grille, comme sur
  Providers. La ligne « Skills » d'Outils & extensions, qui disait « à venir », devient une porte
  vers la page.
- La FICHE d'un skill (760 px, §21 et §24) : ce qu'il fait, Source (« Importé — Officiel » pour
  un importé que le catalogue nomme), Sujet, Dossier (lu avec le texte : le moteur ne le rend
  qu'avec `GET /api/skills/content`), Utilisations (le compte — aucune date n'existe chez le
  moteur), verrou s'il est posé, interrupteur « Activé », et le texte SKILL.md éditable sur
  place (brouillon gardé hors de la fiche, lignes et caractères, « non enregistré »,
  Enregistrer / Annuler, note sous la zone). « Remettre d'origine » se montre au repos pour un
  fourni dont la copie diffère de l'origine (`hermes skills list-modified --json` nomme les
  fournis modifiés) et se demande sur place ; « Désinstaller… » se demande sur place et n'est
  offert qu'aux importés. Un fourni ou un skill créé ici disent qu'ils se désactivent.
- Les écrans : « Upload » (recherche dans le catalogue — délai de 40 s —, à la une, fiche du
  catalogue — source, provenance, sujet officiel lu dans l'identifiant, fichiers, texte — et
  « Installer » par la commande du moteur) ; « Créer un skill » (nom, sujet existant ou nouveau,
  phrase d'index bornée par `skills.index_desc_limit`, corps ; le geste écrit le SKILL.md et
  ouvre la fiche du nouveau-né) ; « Mises à jour » (ce que le moteur trouve chez les sources,
  « Vérifier », « Mettre à jour » par skill, « Tout mettre à jour », la ligne des fournis
  modifiés) ; « Maintenance » (l'état EFFECTIF du curator : activée, en pause, jours entre deux
  passages, jours avant d'être périmé, jours avant archivage, sauvegarde, dernier passage —
  `GET /api/curator` — plus « Suspendre » / « Reprendre » par `PUT /api/curator/paused`,
  « Exécuter maintenant » par `hermes curator run`, et les `curator.*` éditables) ; « Sources »
  (les sources du catalogue et leur état : Disponible, Par l'index, Injoignable, Limite de
  requêtes atteinte) ; « Avancé » (les cinq réglages `skills.*`).
- Service : `skills:modifies`, `skills:curateur`, `skills:reglages` (GET /api/config — le moteur
  rend TOUTE sa configuration : seuls les blocs `skills` et `curator` en sortent),
  `skills:curateur-pause`, `skills:reglages-set` (PUT /api/config, la porte du tableau de bord
  du moteur : fusion profonde, seules les clés envoyées ; table blanche et bornes côté service :
  60..1024, 1..120, 24..720 h, 7..180, 30..365), `skills:reset`, `skills:update-one`,
  `skills:maintenance-run`. `lancerCommande` est généralisé aux commandes hors « skills ». La
  note de `skills:changed` se lit au pied de la page ; l'action en cours sous l'en-tête de la
  grille. 277 : la note d'une mise à jour joint les derniers mots du moteur — `skills update`
  sort en code 0 en disant « No updates available. » quand il n'y a rien à faire.

### Mesuré (build du 276 `bfc87cf`, 1440 × 900 et 375 × 800, vrais gestes)

- Sur le moteur de l'application (53 skills : 1 créé ici, 5 importés, 47 fournis), tout remis en
  état, config.yaml restauré octet pour octet (empreinte `6a72e8f46815cbf9`) :
  - service, `db/sonde-skills-lot4.mjs` 13/13 : `modifies` (`["p5js"]`, 1,7 s), `curateur`,
    `reglages` (les deux blocs seuls), pause puis reprise (état lu chaque fois), clé inconnue
    et nombre hors bornes refusés, écriture `curator.stale_after_days` 14 -> 15 relue puis
    remise à 14, `update-one` d'un inconnu (la note porte « No updates available. ») ;
  - grille : pastilles Tout 53, Mes skills 1, Externes 0, Importé 5, Intégrés 47 ; une tuile au
    repos (`browser-games`), « 53 affichés · 53 installés » ; « Importé » dépliée : sous-groupe
    « Officiel », 5 tuiles ; recherche « p5js » : 1 tuile, « 1 affichés · 53 installés » ;
    effacée à quatre Retours arrière réels : 6 tuiles, les plis gardés ;
  - fiche `design-md` : Source « Importé — Officiel », Sujet « Créatif », Dossier
    `…\data\skills\creative\design-md`, Utilisations « jamais », 221 lignes · 8 435
    caractères, « Désinstaller… » seul ; retour : focus `porte-skills:fiche:design-md` ;
  - fiche `p5js` (fourni modifié) : « Intégré à Hermes », « 5 utilisations », « Remettre
    d'origine » au repos ; le geste s'ouvre en confirmation sur place (« Remettre p5js à son
    texte d'origine ? »), « Annuler » le rend au repos ; une frappe dans le texte fait paraître
    « Annuler » et « Enregistrer » seuls, « 561 lignes · 27 648 caractères · non enregistré » ;
    « Annuler » rend le repos (rien n'a été écrit) ;
  - fiche `browser-games` (créé ici) : Source « Mes skills », Sujet « Sans sujet », 86
    utilisations, aucun geste de retrait, la ligne « Créé ici : il se désactive — le moteur
    n'offre pas à le supprimer. » ;
  - « Créer un skill » : bouton inactif tant que les champs manquent ; `sonde-lot4` créé (54
    skills), sa fiche s'ouvre, texte relu, « Enregistrer » -> note « Enregistré — pris en compte
    à la prochaine conversation. » ; dossier retiré du disque, liste relue : 53 ;
  - « Mises à jour » : « Vérification… » puis `llm-wiki · official · Mettre à jour` et « Skills
    modifiés par vous : p5js » (17 s ; non joué : mettre à jour) ;
  - « Maintenance » : 7 jours, 14, 30, sauvegarde oui, « Dernier passage il y a 6 h » ;
    « Suspendre » -> « suspendue », note « Maintenance suspendue. » ; « Reprendre » -> « en
    marche », note « Maintenance reprise. » ;
  - « Sources » : 9 sources — 4 « Disponible », 5 « Par l'index » — et « 5 skills » importés ;
  - « Avancé » : true, 60, true, false, 10 ; basculer « Registre des modifications » puis
    « Enregistrer » -> note « Réglages enregistrés chez le moteur. », le moteur écrit deux lignes
    (`skills:` / `ledger: true`) ; valeur remise, fichier restauré ;
  - « Upload » : « 9 sources au catalogue », 12 skills à la une ; recherche « pdf » : 30
    résultats (sources mêlées) ; fiche `1password` : « Official catalog », « Officiel », Sujet
    « security », 3 fichiers, texte de 5 644 caractères, « Installer » ; le geste rend la grille
    (« Installation de « 1password » en cours… »), puis 54 skills, Importé 6 ; sa fiche :
    « Désinstaller… » -> confirmation sur place -> grille, 53 skills, Importé 5 ;
  - 375 × 800 : zone de 325 px, aucun débordement horizontal (grille et fiche), la fiche
    défile (874 px) ; 1440 × 900 : zone de 1 182 px, aucun débordement ;
- 279, vu à la capture de 375 px : l'en-tête des deux grilles tenait recherche, compte et
  « Upload » sur une ligne — la recherche tombait à 50 px (un carré, saisie impossible) — et
  les « · » de la ligne de liens restaient orphelins après un retour à la ligne. En-tête en
  flex-wrap, recherche à 200 px au moins (étroit, compte et « Upload » dessous ; à 1440 rien
  ne change) ; séparateurs masqués sous 640 px. Mesuré après relance : 285 px de recherche à
  375 (Skills et Providers), 865 px et « Upload » sur la même ligne à 1440 ;
  - le focus revient à chaque porte : lien du titre, tuile, ligne du catalogue ; 0 erreur
    console sur tous les gestes.
- Preuves de code : tsc ×3, eslint 0 message sur les fichiers du lot, crapper (nouvelles
  fonctions ≤ 17 : Maintenance 17, FicheCatalogue 16, MisesAJour 14, Avance 13,
  LignesMaintenance 13, LignesAvance 6 ; `useSkills` 7 -> 4, `SettingsPanel` 18 inchangé,
  `registerSkillsGestes` 17 inchangé, `actionDeFond` 6), détecteur impeccable sans constat,
  gardes de source 0 échec, suite autonome 37/41 (2 ignorés, les 2 EBUSY de pile vivante).

### Choix fait, non demandé

- Aucune source, rien à l'écran : pas de maison « Par projet » (le service ne donne aucun
  dossier de travail à ses sessions), pas de date d'utilisation, pas de bouton « Ouvrir le
  dossier » (aucune porte dans le service), pas de retrait d'un skill créé ici, pas de
  « Revenir à la version d'avant », pas d'ajout de source (`hermes skills tap` non éprouvé).
- Sous « Importé », les sous-groupes par provenance n'apparaissent que lorsque le catalogue est
  lu (l'identifiant y donne Officiel / Communauté) ; un importé que le catalogue ne nomme pas
  va sous « Importé », sans affirmation. Après une installation, le catalogue lu à l'ouverture
  peut être en retard d'un skill : sa fiche dit alors « Importé » sans la provenance.
- « Remettre d'origine » n'est offert qu'aux fournis : le moteur ne rend le texte d'origine que
  d'eux (`skills reset --restore`, `list-modified`).
- Le réglage « Commandes d'un skill exécutées à son chargement » (`skills.inline_shell`) se
  règle comme les autres : l'ouvrir autorise les `!\`cmd\`` des skills dans le moteur — le
  défaut est fermé.
- « Exécuter maintenant » attend la commande du moteur (180 s au plus) ; la note dit son issue.
- Un réglage remis à sa valeur par défaut par PUT /api/config reste écrit dans config.yaml (le
  moteur garde un réglage qu'on a explicitement posé) : même effet, deux lignes de plus.

### Repéré au passage (hors lot)

- `hermes skills update <nom>` sort en code 0 sans rien dire d'utile quand le nom est inconnu
  (« No updates available. ») — la note le rend tel quel depuis 277.
- L'entrée active du rail perd sa teinte sous le pointeur (§31) : toujours là, rail commun.
- `docs/ETAT.md` (synthèse du 16/12) dit encore « Skills à venir » dans sa ligne Paramètres.
- `hermes curator archive <nom>` existe (archivage récupérable, `curator restore`) : ce serait
  la porte pour retirer un skill créé ici — non éprouvée, non dessinée.
- « Comptes » (connexion par compte, OAuth) — SONDÉ le 17/12 (`db/sonde-comptes.mjs`, même socket d'attache que le chat) : `connectors.list {owner: account}` rend `{available: true, connectors: []}`, `connectors.accounts` `{accounts: []}`, `connectors.catalog` le catalogue public (61 connecteurs : airtable, gmail, googlecalendar…), `connectors.policy.get` un refus « Sign in to use connectors. » (NEEDS_NOUS_AUTH). Aucun jeton Nous dans la maison de l'application (`data/auth.json` n'a que zai / opencode-go / openrouter) ; `nous.guest: true` laisse `connectors.connect` créer une identité invitée. Rien n'est dessiné : sans sign-in, la liste des comptes est vide et le catalogue ne sert qu'à inviter à se connecter. GitHub n'y est pas (question du 17/12) : ni dans les 61 connecteurs hébergés, ni dans le catalogue MCP du moteur (66 entrées : GitLab, deepwiki pour les dépôts publics, pas de GitHub) — un accès GitHub passerait par un jeton ou `gh` côté moteur, pas par « Comptes ». L'onglet « Connectors » de l'aperçu, reste de la maquette d'avant le panneau réel, est retiré (281) : l'ajout d'un outil ou d'un serveur vit dans « Outils et extensions ».

### Suite

Le plan du §30 est terminé : le panneau réel (Skills, Providers) est complet. Restent, au
choix : l'entrée active du rail sous le pointeur ; mettre `docs/ETAT.md` à jour ; la preuve
d'`archive` pour les skills créés ici, si on la veut.

## 35. Providers — les cartes non connectées prennent une autre teinte (17/12, 285)

Demande de l'utilisatrice, après la règle posée pour les « Comptes » : « fait pareil pour les providers » — toute carte qui n'est pas connectée adopte une autre teinte.

### Ce qui change (commit 285)

- Chaque objet de la grille de Providers dit s'il est CONNECTÉ (prêt à servir) : fournisseur avec une clé acceptée et des modèles, modèle local sans clé avec des modèles, chat du web vérifié, navigateur de pilotage actif. Les autres états ne le sont pas : Sans clé, À tester, À vérifier, Aucun modèle, Clé refusée, Crédit épuisé, À réparer, Aucune clé nécessaire, Indisponible, Arrêté, Connexion à faire.
- Carte non connectée : teinte atténuée — bordure `border-border/70`, fond `bg-muted/40` (survol `bg-muted/60`), nom en gris (`text-muted-foreground`) ; la carte connectée garde la teinte normale (bordure `border-border`, survol `bg-foreground/[3%]`). L'état en mots garde sa couleur d'exception.
- L'aperçu (`/parametres-apercu`) reçoit la même règle : `connecte` dans `EtatVu` (`donnees-providers.ts`), tuile teintée (`explorateur-providers.tsx`). Aperçu et application disent la même chose.
- Cette teinte est aussi celle que prendront les cartes non connectées de la future maison « Comptes » dans Providers (§34, Repéré).

### Mesuré sur le rendu servi (build `d0e8470`, 1440 × 900)

- Application, grille Providers : 8 cartes — 6 connectées (z.ai Coding Plan « 2 clés · 13 modèles », opencode, OpenRouter, Z.AI (GLM), z.ai « Prêt », Google AI Studio « Prêt ») ; 2 atténuées (Navigateur de pilotage « Arrêté », gemini.google.com « Indisponible »). Fond des connectées transparent, bordure `lab(100 0 0 / 0.1)` ; fond des atténuées `oklab(0.26 … / 0.4)`, bordure `oklab(1 … / 0.07)`. 0 erreur console.
- Aperçu, même grille : 11 cartes — 5 connectées / 6 atténuées, mêmes valeurs calculées.
- Preuves de code : tsc front, eslint 0 message ; crapper : `Tuile` 2 → 5 (aperçu 2 → 6), `etatProvider` 8, `etatDe` 11, `GrilleProviders` 8 inchangés. Capture : `lot5-providers-teintes-1440.png` (éphémère).

### Reste

« Comptes » (maison à venir dans Providers) : plan exposé, en attente du go ; sa règle de teinte est acquise (ce § et §34).


## 36. La maison « Comptes » dans Providers (17/12, 287-288)

Demande de l'utilisatrice : « les comptes, comptes de quoi ? » — la sonde du 17/12 a nommé les connecteurs hébergés du portail Nous que le moteur relaie — puis « go », puis « va le plus loin possible sans moi » : porter « Comptes » dans l'application réelle comme maison de Providers (pas d'entrée de rail séparée : des tuiles), le catalogue toujours visible même sans aucun compte connecté, toute carte non connectée d'une autre teinte (règle du §35).

### Ce qui change (commits 287 et 288)

- **La source chez le service (287).** Les méthodes `connectors.*` du moteur ne sont pas des routes REST : elles passent par la gateway, même socket d'attache que le chat. `gateway-http-ticket.ts` : `mintTicket(home, purpose)` (extrait de `mintNativeHttpTicket`, même CC 22) et `mintInteractiveTicket` (le repli legacy de la gateway exige le grant interactif complet ; le ticket `native-http` seul ne donne que `http:owner`). `gateway-rpc.ts` : socket éphémère, ticket par le contrôle en millisecondes (sans python), une requête JSON-RPC, la réponse ou le refus `{code, message, raison}` — ne jette jamais. `engine-comptes.ts` : `connectors.catalog` (61 connecteurs), `connectors.list {owner: {type: "account"}}`, `connectors.accounts`, `connectors.connect` (opération : `op_id`, `seq`, `settled`, cibles `name/state/resolved/detail/instructions/connect_url/alias/connection_id`), `connectors.operation.status`, `connectors.accounts.remove`, `connectors.connect {reconnect, connection_id}`. `handlers/comptes.ts` : `comptes:catalogue`, `comptes:liste`, `comptes:comptes`, `comptes:connecter {slug}`, `comptes:operation {opId}`, `comptes:retirer {connectionId}`, `comptes:reconnecter {slug, connectionId}` ; le slug est validé à la règle du contrat (`ConnectorSlug`). Types au protocole partagé : `ConnecteurCatalogue`, `CompteConnecteur`, `CompteHote`, `CompteCible`, `CompteConnexion`, `EtatCompte`.
- **La maison dans l'écran (288).** `FAMILLES` gagne « Comptes » (5e pastille) ; `objetsComptes` : un objet par connecteur du catalogue, l'état venant des comptes connectés puis de la ligne `connectors.list` (`etatDuCompte` : actif = connecté, plusieurs = leur nombre, en attente = action, échec ou expiré = « À reconnecter ») ; `filtrerObjets` cherche aussi dans la description et la catégorie.
- `use-comptes.ts` : les trois lectures partent ensemble à l'ouverture de la page Providers (le catalogue vient du portail Nous : 600 ms mesurés au premier appel) ; l'opération ouverte se suit toutes les 2 s jusqu'à son règlement, puis les listes se relisent ; gestes `connecter`, `reconnecter`, `retirer`. `queueMicrotask` pour l'effet initial (règle du repo).
- `providers-comptes.tsx` : `TuileCompte` — nom, état en mots s'il y en a un, description sur deux lignes ; non connectée = teinte atténuée du §35 (`border-border/70 bg-muted/40`, nom grisé), `data-connecte` oui ou non, porte = id de la fiche. `FicheCompte` — description, `Catégorie`, `État`, les comptes connectés (`LigneCompte` : nom, état, « Reconnecter », « Retirer » avec confirmation sur la ligne), puis la section `Connexion` : « Connecter » ouvre l'opération chez le moteur et le lien d'autorisation dans un onglet ; l'état de la cible s'écrit en mots du moteur (`pending` En préparation, `initiated` En attente d'autorisation, `connected` Connecté, `failed` Échec, `expired` Autorisation expirée, `skipped` Ignoré, `not_connected` Non connecté), le lien « Ouvrir l'autorisation » reste offert, « Réessayer » apparaît une fois l'opération réglée sans succès. Aucun jeton n'entre dans l'écran : le lien est celui du portail, le secret vit chez le moteur.
- `providers-grille.tsx` : la section « Comptes » montre les connectés en tête (s'il y en a), puis le catalogue groupé par catégorie (8 groupes : Commerce 2, Communication 5, Data and monitoring 7, Design and media 1, Developer 24, Files and docs 9, Sales and support 6, Work management 7) ; lignes « Comptes — lecture du catalogue… » et la cause d'un refus. `providers-fiche.tsx` route `comptes:fiche:<slug>` vers `FicheCompte`. `COULEUR_EXCEPTION` passe dans `providers-objets.ts` (grille et fiche la partagent).

### Mesuré sur le rendu servi (build `f448dda`, 1440 × 900 et 375 × 812)

(État d'avant le repli : le bloc était ouvert sous « Tout » ; voir « Replié sous « Tout » » ci-dessous.)

- 1440 × 900 : `Providers` — pastilles Tout 69 / Fournisseurs 4 / Services 0 / Chats du web 4 / Modèles locaux 0 / Comptes 61 ; sections `Fournisseurs`, `Chats du web`, `Comptes` ; dans `Comptes` 61 tuiles, toutes `data-connecte="non"` (aucun compte connecté), 6 connectées sur les 69 (fournisseurs et chats d'avant). Teinte calculée : non connectée, fond `oklab(0.26 … / 0.4)`, bordure `oklab(1 … / 0.07)`, nom grisé ; connectée, fond transparent, bordure `lab(100 0 0 / 0.1)`. Débordement horizontal 0.
- Recherche « gmail » : 1 tuile (`gmail`), « 1 affichés · 69 au total ». Pastille `Comptes` : 61 affichés, seuls les groupes (pas de titre de page).
- Fiche `gmail` : titre Gmail, description « Read, search, draft, and send email », `Catégorie` Communication, `État` Non connecté, section `Connexion` — « Ce connecteur n'est pas connecté. » et bouton « Connecter ».
- 375 × 812 : grille 69 tuiles en une colonne, recherche 285 px, « Upload » passé dessous (y 247), débord 0 ; fiche : « Connecter » 89 × 32, débord 0.
- Sonde service `db/sonde-comptes-lot1.mjs` : 7/7 (catalogue 61, relecture, liste `available: true` vide, comptes `[]`, slug invalide refusé, opération inconnue dite, sans `opId` refusé). Moteur : `connectors.connect {connectors: []}` → 4000 INVALID_PARAMS sans effet ; `connectors.operation.status {op_id: "x"}` → 4004 UNKNOWN_OPERATION.
- Preuves de code : tsc front et service exit 0 ; eslint 0 message ; crapper : `useComptes` 10, `motifRefus` 13, `useSuiviOperation` 10, `BlocConnexion` 13, `FicheCompte` 11, `LigneCompte` 8, `TuileCompte` 6, `sectionComptes` 5, `etatDuCompte` 16, `EcranProviders` 16, `GrilleProviders` 12, `PageProviders` 14, `rpcGateway` 16 ; gardes de source 0 échec ; suite 37/41 (2 ignorés, 2 EBUSY connus : `test-agent-resolution`, `test-pool-ghost-streams`, pile vivante).


### Replié sous « Tout » (293)

Choix de l'utilisatrice : « replier le bloc » — les 61 cartes grises ne doivent pas noyer la grille.

- Sous « Tout », la section « Comptes » est repliée sur son étiquette : une ligne « Comptes 61 » à chevron, qui s'ouvre d'un clic et se referme d'un second (le mécanisme des maisons repliables de Skills : `plie`, `surPliage`).
- L'état du pli vit dans la page (`PageProviders` : `comptesDeplies`) : une fiche ouverte puis refermée rend le bloc tel quel ; il se replie en quittant la page.
- Une recherche ouvre le bloc d'elle-même (`blocComptesPlie`) : un résultat caché ne servirait à rien ; il se replie quand la recherche se vide.
- Derrière la pastille « Comptes », pas de pli : la pastille demande ces cartes (61, groupes par catégorie, sans étiquette).
- Le compte de l'en-tête ne compte plus les cachées : « 8 affichés · 69 au total » plié, « 69 affichés » ouvert (avant 293 : « 69 affichés » alors que 61 cartes étaient invisibles).
- `SectionTuiles` gagne `compte` (facultatif) : le nombre de tuiles dit à côté de l'étiquette repliable. Aucune section de Skills ne le passe : ses étiquettes sont inchangées.

Mesuré sur le rendu servi (build `671d24b`, 1440 × 900) : plié — 8 tuiles, « Comptes 61 » `aria-expanded="false"`, aucun sous-titre, « 8 affichés · 69 au total » ; clic — 69 tuiles, 8 groupes, `aria-expanded="true"`, « 69 affichés » ; fiche `gmail` puis « ‹ » — le bloc reste ouvert et le focus revient à sa tuile ; second clic — replié ; recherche « gmail » — ouvert, 1 tuile, « 1 affichés · 69 au total » ; recherche vidée — replié ; pastille « Comptes » — 61 tuiles, pas d'étiquette, 8 groupes ; retour à « Tout » — plié. À 375 × 812 : la ligne « Comptes 61 » mesure 96 × 19 dans l'écran, clic → 69 tuiles, débord 0. Skills : « Mes skills », « Importé », « Intégrés » inchangés, « 53 affichés · 53 installés ». Crapper : `GrilleProviders` 13, `SectionGrille` 11, `PageProviders` 14, `sectionComptes` 5, `blocComptesPlie` 3.

### La maquette (17/12, 295 et 296)

Après le repli, choix de l'utilisatrice : « 3. continuons la maquette » — l'application reste telle quelle, « Comptes » se dessine dans l'aperçu (`/parametres-apercu`), et l'application s'alignera quand la maquette est validée.

- `donnees-comptes.ts` : le catalogue RÉEL des 61 services (nom, description et catégorie tels que `connectors.catalog` les rend, relevé par `db/catalogue-comptes.mjs`, hors dépôt ; les descriptions gardent la langue du catalogue), les huit catégories dites en français, trois comptes d'exemple — Gmail « Actif », Google Calendar « En attente », Airtable « À reconnecter » —, fictifs comme toutes les données de l'aperçu.
- La grille : pastille « Comptes 61 » ; sous « Tout », le bloc replié (« Comptes 61 », l'état du pli dans l'état de la page, une recherche l'ouvre) ; ouvert ou derrière sa pastille, « Connectés » (tout service qui a un compte) puis le catalogue par catégorie ; la carte : nom, état en mots s'il a un compte, ce qu'il fait (deux lignes au plus), teinte atténuée sans compte (285) ; le compte de l'en-tête ne compte pas les cachées.
- La fiche d'un service : ce qu'il fait, `Service` (Catégorie, État), `Compte connecté` (Reconnecter, Retirer — la question SEULE sur sa ligne, 296 : à côté du libellé, elle tombait à un mot par ligne en étroit), `Connexion` : « Connecter » (le geste dure, le compte entre « En attente »), « Ouvrir l'autorisation » pendant l'attente, « Connecté. » ensuite.
- Les états du pied de page pilotent le bloc : chargement (squelette puis « Comptes — lecture du catalogue… »), erreur (la cause et « Réessayer », sans les cartes, pastille « Comptes 0 »), moteur éteint (la ligne, sans les cartes).
- L'ancienne carte « Comptes connectés » et son champ de saisie disparaissent : on choisit dans le catalogue, on ne tape plus un nom. `SectionTuiles` gagne `compte` (facultatif ; aucune section de Skills ne le passe). « Upload » ne compte plus les 61 services dans ses doublons (code ; aucune collision possible par l'adresse, non joué).

Mesuré sur la maquette servie (build `d9b122c`) : 1440 × 900 — plié : 10 cartes, « Comptes 61 » replié, « 10 affichés · 71 au total » ; ouvert : 71 cartes, « Connectés » 3 puis Commerce 2, Communication 4, Design et médias 1, Développement 24, Données et supervision 7, Fichiers et documents 8, Travail et organisation 6, Ventes et support 6 ; teintes : Gmail connecté (fond transparent, bordure `lab(100 0 0 / 0.1)`), les autres atténuées (`oklab(0.26 … / 0.4)`, `oklab(1 … / 0.07)`) ; pastille « Comptes » : 61 cartes sans étiquette ; recherche « email » → 3 (Gmail, Resend, SendGrid), « développement » (catégorie) → 24 ; fiche Shopify : « Non connecté », « Connecter » → « Ouverture… » → « En attente », le compte et « Ouvrir l'autorisation », note « Connexion à Shopify ouverte dans le navigateur… » ; « Retirer » → la question sur sa ligne → compte retiré ; fiche Gmail : « Actif », « Connecté. », « Reconnecter » → « En attente » ; états : chargement, erreur (deux « Réessayer », l'un pour la liste, l'autre pour le catalogue), moteur éteint ; « Réessayer » du catalogue → « Catalogue des comptes relu — 61 services. ». 375 × 812 : la ligne « Comptes 61 » (96 × 19) s'ouvre au clic, 71 cartes en une colonne, fiche lisible, la question de retrait sur deux lignes avec ses deux boutons, débord 0. Skills inchangé (étiquettes sans nombre). Aucune erreur JavaScript relevée pendant les gestes de la fiche (écoute d'erreurs posée).

Ce qui diffère de l'application (à aligner après validation) : « Connectés » rassemble tout service qui a un compte (l'application ne met en tête que les actifs) ; les catégories sont en français ; la ligne d'erreur porte « Réessayer » et le moteur éteint a sa ligne ; la question de retrait est seule sur sa ligne (l'application la serre à côté du libellé en étroit) ; la fiche dit `Service`, `Compte connecté`, `Connecté.` (l'application : `Connecteur`, `Comptes connectés (n)`, `Connecté — le moteur voit ce compte.`).


### Reste

- Non joués, dits : un « Connecter » valide (le moteur crée l'identité invitée et ouvre une opération chez le portail ; l'utilisatrice ne veut pas connecter de compte pour l'instant), « Reconnecter » et « Retirer » (aucun compte connecté).
- L'aperçu est dessiné (295, 296, ci-dessus) et attend le regard de l'utilisatrice ; l'application s'alignera sur la maquette validée (écarts ci-dessus). Points à trancher avec elle : le mot « services » pour les 61 alors que « Services » nomme déjà les services à clé ; les deux « Réessayer » de l'état Erreur ; les descriptions en anglais ; les trois comptes d'exemple.
- L'entrée active du rail qui perdait sa teinte sous le pointeur (rail commun, §31) : corrigée au 290 — les classes de survol ne s'appliquent plus qu'aux entrées au repos, l'entrée active garde `bg-hermes-soft text-hermes-text` sous le pointeur (mesuré par pseudo-état forcé, build `54c78ab` : au repos `lab(66.497 41.2866 54.4513 / 0.16)`, survol forcé le même pixel 243, 131, 62, 41 ; l'entrée au repos n'a pas `bg-hermes-soft`, `RailSections` crapper 8 inchange).


## 37. Les plis à teinte — où il en faut (17/12, 298 et 299)

Demande de l'utilisatrice, après « la maquette me convient » : « continuons la maquette : comme pour l'onglet Hermes, regarde là où on aurait besoin d'accordéons avec teinte ». En restant dans la maquette ; l'application attend.

### Ce que dit le relevé (maquette servie, 1440 × 900)

- Le pli de l'onglet Hermes (§13) : fermé, son titre et sa valeur ; ouvert, la teinte pâle de la marque ; un seul ouvert à la fois.
- Les plis existants, comptés sur le rendu (déclencheurs d'accordéon) : Hermes 8 (Model, Instructions, Memory & context, Capabilities, Permissions, Automation, Profiles, Engine) ; Modes 7 (un par mode) ; General 4 ; System 2 ; Appearance 1 (« Avancé ») ; Data & Privacy 1 (« Vos données ») ; Conversations aucun. C'est le choix de §6 et de la passe du 11/12 : Skills, Providers, Appearance et Conversations « à plat » (leurs réglages visibles sans clic), le reste en plis fermés.
- Skills et Providers sont depuis en page entière ; leurs pages ne sont pas longues : page d'un fournisseur 864 px de contenu (Clés 240, Adresse 100, Ordre des clés 96, Modèles 248), page d'un skill 939, pour 750 px visibles.
- Deux propositions faites à l'oral sont tombées en relisant avant de dessiner : la section « Modèles » d'un fournisseur ne liste AUCUN modèle — deux lignes (un compte, cinq noms, « et N autres »), dans l'aperçu comme dans l'application (`providers-fiche.tsx`, `Modeles` : « 46 modèles proposés par Hermes ») ; le texte d'un skill vit dans une zone de 320 px de haut qui défile en interne (`TexteSkill`). Le volume réel ne les allonge pas.
- Le candidat mesuré est Conversations : 7 groupes, 31 lignes, tout ouvert — Nouvelles conversations 179 px, Barre d'envoi 267, Voix et saisie 291, Pendant un tour 179, Modèles et prompts 179, Dossiers et historique 423, Statistiques d'usage 287 — environ 1 800 px, plus de deux écrans ; §6 l'estimait à 1 150 px. Chaque groupe porte déjà sa valeur dans les données (« Nouvelles conversations — Chat », « Barre d'envoi — Web, micro, image, agents », « Statistiques d'usage — 0,42 $ cette semaine »). Appearance tient en un écran (9 lignes, 3 groupes, plus son pli « Avancé »).
- Volumes réels mesurés au passage (à garder) : 104 fichiers SKILL.md sur la machine, 2 336 caractères au minimum, 8 679 en médiane, 35 808 au plus ; 45 dépassent 10 000. OpenRouter sert 46 modèles, opencode 58.

### Ce qui est dessiné (aperçu)

- Dans la grille des skills, chaque ligne repliable dit son compte, comme un pli dit sa valeur : « Mes skills 162 », « Par projet 6 », « Importé 4 », « Intégrés 64 » — le même nombre que sa pastille (le volume de la maison, diminué des désinstallations) ; sous une recherche, celui des résultats. « Comptes 61 » le disait déjà (§36).
- Mesuré sur la maquette servie (build `bbfaac7`) : 1440 × 900 — les quatre lignes comme les pastilles ; recherche « reunion » → « Mes skills 1 » ; 375 × 812 : mêmes lignes, débord 0. Détecteur impeccable : aucun constat. L'application suivra à l'alignement (`skills-grille.tsx`, même ligne).

### Ce qui est dessiné : Conversations en sept plis (301)

Choix de l'utilisatrice : « ok » après la recommandation (« Conversations en sept plis ; Appearance reste à plat »). Un seul changement dans les données : le drapeau `plat` retiré de CONVERSATIONS (`donnees-application.ts`) — le rendu des plis existait déjà (`EntreeGenerique`, `Pli`). Fermés au repos, chacun dit sa valeur : « Nouvelles conversations — Chat », « Barre d'envoi — Web, micro, image, agents », « Voix et saisie — Dictée et lecture », « Pendant un tour — Mettre en file », « Modèles et prompts — 3 favoris · 2 prompts », « Dossiers et historique — Aucun dossier de travail », « Statistiques d'usage — 0,42 $ cette semaine ». Ouvert, le pli prend la teinte (mesuré : fond `lab(66.497 41.2866 54.4513 / 0.16)`, rayon 12 px), un seul à la fois.

Mesuré sur la maquette servie (build `e481ae8`) : 1440 × 900 — 7 plis fermés, aucun réglage visible sans clic ; « Barre d'envoi » ouvert → 5 lignes, « Dossiers » refermé ; « Dossiers et historique » ouvert → 8 lignes, pli de 433 px ; Appearance inchangé (1 pli : « Avancé »). 375 × 812 : sept lignes de 285 à 325 px de large sur 44 px de haut, dans l'écran, débord 0 ; « Dossiers » ouvert → 8 lignes, débord 0. Détecteur impeccable : aucun constat. §6 (« Conversations à plat ») est remplacé pour cette entrée : l'entrée faisait deux écrans et demi, pas un.

### En attente

- Facultatif : Appearance en trois plis (« Thème et texte — Sombre », « Dans la conversation — Raisonnement affiché », « Colonnes — 19 % »), pour le même langage — elle reste à plat sur décision de l'utilisatrice.
- À part : la liste COMPLETE des modèles d'un fournisseur sur demande (aujourd'hui « et 41 autres » ne se voit nulle part) — un manque, pas une longueur.

Écarté : la teinte sur les sections ouvertes des grilles (47 cartes teintées, c'est trop) ; « Pilotes du navigateur » et « Serveurs locaux », qui sont le sujet de leur page ; le texte du skill en pli, qui cacherait la matière du skill derrière un clic.

À savoir : dans l'application, l'onglet Hermes n'a PAS encore ces plis — il montre tout ouvert sur plus d'un écran et demi (colonne de 881 px, contenu de 1 423 px). Il les aura quand la maquette y sera reportée.


## 38. La page Conversations après sa critique (18/12, 303)

Critique demandée (« critique la page conversations. + que manque t il »), puis « go » pour une première fournée. La critique a été relevée sur la maquette servie (1440 × 900, plis ouverts et fermés ; 375 × 812), pas de mémoire.

### Ce qui a été corrigé (303)

- Découpe de « Dossiers et historique » (8 lignes, 4 sujets, la valeur ne disait qu'un sujet) en trois plis : « Dossier de travail — Aucun » (champ, règles AGENTS.md, bouton Créer — l'écran `conversations:dossier-de-travail` disparaît), « Historique — Sans archivage automatique » (ordre des conversations, archivage automatique, délai d'archivage, éphémères) et « Documents — Panneau et aperçu actifs » (panneau, prévisualisation). Le classement « Dossier des premières conversations » rejoint « Nouvelles conversations ».
- « Voix » (ex « Voix et saisie », valeur « Dictée et lecture » : une description, pas un état) : valeur d'état « Voix du système » ; la dictée est ajoutée (« Dictée vocale ») — l'arbre la met chez Voice, l'application a la dictée (`use-dictation.ts`, `audio:transcribe`) ; « Mot de réveil — À venir » reste ; les deux lignes de saisie (longs collages, menu /) rejoignent « Barre d'envoi » (7 lignes).
- Inertie : `selon` sur une ligne — le nom d'un interrupteur du même groupe — grise la ligne et désactive sa commande tant qu'il est éteint : « Délai d'archivage » sans « Archivage automatique ». Générique : `estInerte`, `LignesPli`, `Ligne`, `Choix`, `Compteur` (`desactive`), `LigneReglage` (`inerte`).
- « Statistiques d'usage — 0,42 $ » : le pli ne garde que la période (réglage) et une porte « Chiffres d'usage — 12 sessions · 148 messages » vers l'écran des trois chiffres ; « cette semaine » ne contredit plus « 7 jours ».

### Mesuré sur la maquette servie (build `e549ebe`)

Neuf plis : « Nouvelles conversations — Chat », « Barre d'envoi — Web, micro, image, agents », « Voix — Voix du système », « Pendant un tour — Mettre en file », « Modèles et prompts — 3 favoris · 2 prompts », « Dossier de travail — Aucun », « Historique — Sans archivage automatique », « Documents — Panneau et aperçu actifs », « Statistiques d'usage — 0,42 $ ».

1440 × 900 : contenu de chaque pli vérifié (« Voix » 4 lignes dont « Dictée vocale » ; « Barre d'envoi » 7 ; « Nouvelles conversations » 4 ; « Documents » 2 ; « Historique » 4) ; « Délai d'archivage » : nom gris et menu désactivé quand « Archivage automatique » est éteint, vif et actif après un clic réel sur l'interrupteur, inerte de nouveau après un second clic ; « Créer » → la ligne dit « Créé » et le bouton disparaît ; porte « Chiffres d'usage » → écran à trois lignes (Sessions 12, Messages 148, Coût 0,42 $), Échap ramène aux neuf plis ; Appearance inchangé (1 pli, 9 lignes). 375 × 812 : neuf lignes, aucun titre coupé, débord 0 ; « Historique » ouvert : « 90 jours » désactivé, « Récents » actif. Détecteur impeccable : aucun constat.

### Correction d'une mesure de la critique

Le retrait du contenu d'un pli ouvert est bien de 12 px (E9) : le texte du titre est à 533, celui de la première ligne à 545. La mesure de 4 px (528 → 532) lisait la boîte de la ligne, qui porte la marge -8 du filet (`FILET_LIGNE`) et dont le texte commence 8 px plus loin. Rien à corriger, ni ici ni dans Hermes.

### Deuxième fournée (305) : le contexte en tête, les libellés

- « Dossier de travail — Aucun » est le premier pli : c'est le contexte de tout le reste (règles AGENTS.md, fichiers), il était le sixième, derrière deux clics. Son champ dit « Emplacement du dossier » au lieu de répéter le titre du pli.
- Neuf libellés renommés, sur le sens relu dans l'application et les documents de design (E1 : un libellé qui doit être expliqué est un libellé raté) :
  - « Déroulé dans la conversation » → « Étapes au-dessus de la réponse » (`modes-section.tsx` : les tours du débat, les membres du conseil, les étapes de l'auto s'affichent dans la conversation, au-dessus de la réponse) ; « Modèles dans le déroulé » → « Modèle de chaque étape ».
  - « Réduire les longs collages » → « Replier les longs textes collés » (`paste.collapse` : un long texte collé tient en une ligne).
  - « Commandes du moteur dans le menu / » → « Commandes « / » du moteur ».
  - « Question en marge » → « Question en passant » (`/btw` : une question à côté, sans interrompre le tour) ; l'option « Guider » → « Rediriger » (`/steer` : le message redresse le travail en cours).
  - « Presets » → « Jeux de réglages » : un lot modèle, effort, web, mode ; messages « Jeu « Défaut » appliqué. », « Jeu dupliqué. », « Créer un jeu de réglages ».
  - « Dossier des premières conversations » → « Projet de la première conversation » (la toute première conversation naît dans ce projet ; il n'y avait que deux sens de « dossier » sur la même page).
  - « Bouton Web », « Bouton Image », « Bouton Agents » en minuscules, comme « Bouton micro ».
- Pas touché : « Mot de réveil — À venir » (marqueur assumé, à garder ou retirer) ; « Tâche en arrière-plan » (compris tel quel).
- Mesuré sur la maquette servie (build `a78ee52`) : neuf plis dans l'ordre (dossier en tête) ; le contenu de cinq plis relu ; la porte « Jeux de réglages » ouvre son écran sur un clic réel, Échap ramène.

### Relevé à 375 × 812 — corrigé (307)

Dans les plis ouverts, neuf noms de lignes sont coupés : « Emplacement du dossier » (champ), « Mode des nouvelles conversations » et « Projet de la première conversation » (menus), « Touche Entrée » (segmenté), « Voix de lecture » (menu), « Envoi pendant un tour » (segmenté), « Ordre des conversations » et « Délai d'archivage » (menus), « Chiffres d'usage » (porte à longue valeur). Cause : les commandes ont une largeur fixe — menu 192 px (`Choix`), champ 288 px (`Input`), segmenté et valeur jusqu'à 60 % de la ligne — et le nom se coupe sur une seule ligne. Corrigé (307), sous 640 px seulement : le nom passe sur deux lignes en entier (jamais rogné, au moins 45 % de la ligne) ; une commande large — menu, champ, zone de texte, segmenté, curseur — prend la ligne entière sous son nom ; un segmenté trop large replie son dernier choix ; la ligne d'ajout d'une liste laisse le champ céder la place au bouton ; la valeur d'un pli fermé trop longue passe aussi sur deux lignes, à droite. Au-dessus de 640 px, rien ne change : une ligne, le nom avec points de suite s'il n'a pas la place, la commande à droite.

Mesuré sur la maquette servie (build `2a3edb6`) : 1440 × 900 — cinq plis relus, une ligne par réglage (44 px), aucun nom coupé ; 375 × 812 — plus aucun nom coupé dans les plis ouverts, les lignes à commande large passent à 76 px (segmenté à trois choix : 108 px), la valeur « Sans archivage automatique » tient sur deux lignes (52 px), débord 0 partout ; l'écran « Bibliothèque de prompts » : le champ et le bouton « Ajouter » tiennent sous le nom.

### Ce qui reste ouvert (de la critique)

- Deux chantiers à part : la recherche d'un réglage dans le volet (aucune aujourd'hui : le rail n'a que dix entrées et la seule recherche vit dans des sous-écrans) ; l'écart au défaut et « Rétablir » (une ligne qui n'apparaît qu'en cas d'écart) — faits depuis : §39 et §40.
- États d'exception non prévus (« Aucune voix disponible sur ce système », « Dossier introuvable »).
- « Mot de réveil — À venir » : marqueur assumé, à garder ou retirer.
- Appearance reste à plat (choix de l'utilisatrice).

## 39. La recherche d'un réglage dans le volet (18/12, 309 à 313)

Reste ouvert du §38 : « la recherche d'un réglage dans le volet (aucune aujourd'hui : le rail n'a que dix entrées et la seule recherche vit dans des sous-écrans) ». Depuis les plis, plus aucun réglage ne se voyait sans clic sur les entrées à plis : il fallait deviner son pli. Effet annoncé en mots d'écran, puis « ok ». Trois décisions d'avant sont tenues ensemble : E9 (la recherche du rail garde sa loupe et perd son cadre — resté sur le papier depuis le 09/12), P9 de la passe 2 (la recherche change d'entrée, ouvre le pli, amène la ligne, surligne, compte, et son vide dit ce qui a été cherché avec « effacer ») et la passe 3 §5 (la recherche sait aller à un réglage là où il vit).

### Ce qui est dessiné (aperçu)

- Dans le rail, sous « Paramètres » : une loupe et « Rechercher un réglage », en gris, sans cadre, 35 px comme une section ; le cadre vient au clic. En écran étroit, le champ passe au-dessus du menu des sections.
- Dès deux lettres, la page en cours se met de côté et la liste des résultats prend sa place : « ‹ » ce qui est dessous (la section, le pli ou l'écran), « Recherche », le compte à droite, puis une ligne par résultat — le nom, et en gris l'endroit où il vit (« Conversations · Historique »), la flèche.
- Un résultat choisi : l'entrée s'ouvre, son pli se déplie — ou l'écran prend la place de la liste, et « ‹ Retour » ramène au pli de sa porte, le clavier à sa porte ; la ligne se met en vue, prend le clavier et s'éclaire une seconde (un voile neutre, visible sur la teinte du pli ouvert, qui s'efface). La loupe se vide.
- Rien trouvé : « Rien ne correspond à « xyz » » et un bouton « Effacer ». Échap ou « ‹ » referme : la page revient telle qu'elle était, pli ouvert compris. Un clic sur une section du rail ferme aussi la recherche.
- Clavier : la flèche du bas passe du champ au premier résultat, les flèches parcourent la liste (la flèche du haut, depuis le premier, rend la main au champ), Entrée ouvre.
- Sous 640 px : le nom sur une ligne, l'endroit et sa flèche sur la ligne entière dessous, alignés à droite (deux lignes quand l'endroit a trois niveaux).
- Sur Skills et Providers, deux recherches à deux places : la loupe du rail cherche les réglages, le champ de la page cherche les cartes. La liste des résultats tient en 760 px dans la carte large.

### Ce qu'elle trouve

- 251 cibles, dans l'ordre du rail : Hermes 57 (les 8 titres de plis, 34 lignes, 15 lignes de ses 5 écrans écrits à la main), Skills 43, Conversations 54, Modes 40, Appearance 11, General 15, Data & Privacy 18, System 13 — titres des plis fermés au repos, lignes des plis et des listes à plat, liens du titre d'une grille, lignes des écrans (leurs groupes repliés compris). Les cartes de skills, de fournisseurs et de comptes ne sont pas cherchées : leurs grilles ont leur recherche.
- Sans casse ni accent ; tous les mots demandés doivent se trouver, dans le nom du réglage ou dans l'endroit où il vit. Un mot trouve sa forme voisine : un début de mot de trois lettres (« rechercher » trouve « Recherche web »), ou cinq premières lettres pareilles (« archive » trouve « archivage »). Un mot trop court du texte (« à », « de ») ne fait pas un rapprochement.
- L'index se bâtit des données (`ciblesDesEntrees` : plis, écrans, la porte qui ouvre chaque écran et les écrans avant lui). Hermes, écrit à la main dans `page.tsx`, a sa liste déclarée (`recherche-hermes.ts`) ; chaque ligne et chaque pli portent une ancre (`ancre` : l'id de l'élément où le voyage s'arrête).

### Mesuré sur la maquette servie (build `FC74iIuTSSmK7zQLuVLLi`, révision `4293c86`, vrais gestes)

1440 × 900 — la loupe à 35 px, comme les neuf sections ; cadre transparent au repos, bord et anneau au clic. « ar » → 57 résultats ; « archivage » → 3 (« Jours avant archivage — Skills · Maintenance », « Archivage automatique », « Délai d'archivage ») ; « delai » → 3 ; « temperature » → 1 ; « zz » et une lettre → rien. Lignes de 44 px, nom 14 px, endroit gris 14 px, flèche 16, rien de coupé, débord 0. « zzzz » → « Rien ne correspond à « zzzz » » et « Effacer » ; le clic vide la loupe, rend le clavier au champ et la page. Arrivées : « Délai d'archivage » → Conversations, pli Historique ouvert, ligne en vue, clavier dessus, éclairée puis décolorée (inerte : nom gris, menu désactivé) ; « Température » → écran « Paramètres experts », « ‹ Model » ramène à Model ouvert, le clavier à sa porte ; « Historique » (titre de pli) → le pli ouvert, son déclencheur éclairé ; « Maintenance » (lien du titre de Skills) → l'écran, « ‹ Skills », rien à éclairer, la carte reste large (1392) et la liste tient en 760 ; « Jours avant archivage » → sa ligne dans l'écran. Clavier : flèche bas → premier résultat, deuxième, remontée au champ ; Entrée → le pli « Voix » ouvert, contour de focus visible. Échap → recherche fermée, mots effacés, le pli d'avant intact ; un clic sur une section ferme la recherche.

375 × 812 — le champ encadré de 285 × 36 en tête, le menu et son étiquette masqués pendant la recherche ; lignes de 64 px, l'endroit et sa flèche sous le nom à droite, 84 px pour trois niveaux ; aucun nom coupé, débord 0 ; arrivée sur « Délai d'archivage », puis « ‹ Skills » depuis l'écran de Skills.

Contrastes (AA) : sombre — mots suggérés 6,02, nom 13,59, endroit et compte 6,02, vide 13,59 ; clair — 5,56, 18,52, 5,74.

Couverture : 251 cibles relues pli par pli et écran par écran sur le rendu servi — Hermes : 57 ancres en place, aucun nom divergent, aucune ligne rendue hors index ; les sept autres entrées idem, les 6 liens d'écran ont leur porte ; hors index, par conception : la ligne « Rechercher » d'un écran, deux éléments d'une liste, les replis numérotés. 0 erreur console dans toutes les séries.

### Corrigé pendant la mesure (310, 311, 312, 313)

- La loupe faisait 37 px pour 35 à une section : son cadre transparent d'un pixel s'ajoutait (310).
- `ouvrirFerme` et le `ferme` d'une cible ne servaient rien — aucun écran des données n'a plus de groupe replié : retirés, ce qui ne peut pas se prouver à l'écran ne reste pas (310).
- À 375 px, quand le nom et l'endroit tenaient sur une ligne, la flèche tombait seule sur une seconde ligne, à gauche ; puis l'endroit, gardant sa borne de 60 %, se coupait en deux lignes pour rien. L'endroit et sa flèche forment un seul groupe, qui prend sous 640 px la ligne entière sous le nom, sans borne (311, 312, 313).

### Repéré au passage (hors lot)

- Quand la liste dépasse l'écran, la barre de défilement (10 px) décale la carte de 5 px : le fait de la page, pas de la recherche (même décalage à l'ouverture d'un pli long).
- Après une arrivée bas dans une page longue, la loupe est hors d'écran : le rail ne suit pas le défilement. À revoir au report dans le panneau réel.
- Les lignes d'objet d'un écran (les jeux de réglages, une mise à jour) rendent leur nom sans les « · » de la donnée : l'ancre est en place, la sonde de couverture les lit comme « divergents » — à savoir en relisant son rapport.

### Reste

- À juger à l'écran : sans cadre, la ligne de recherche ressemble à une section. Si cela gêne, un fond gris discret.
- Pas de raccourci clavier : Ctrl K ouvre la palette de commandes du chat.
- Les renvois (`renvoi`, note du bas du volet) n'empruntent pas encore ce voyage : à raccorder quand les renvois de la passe 3 se dessinent.
- Un titre anglais se cherche en anglais (« Capabilities », « Memory & context ») : des alias si le besoin se fait sentir.
- L'application réelle n'a pas la recherche : au report.
- Suite du §38 : l'écart au défaut et « Rétablir » — fait (§40) ; restent les états d'exception.

### Retouche du 24/12 (385) : un seul champ, les tuiles, l'exact d'abord

Source : la critique globale du 23/12 (recherches4.json). Deux loupes en concurrence — celle du rail et celle de chaque grille ; « prix » sur Skills donnait « Nothing matches » alors que la tuile « releve-des-prix » était à l'écran ; « model » rendait 58 résultats, le titre du pli père (« Model ») faisant sortir toutes ses lignes. Décision de l'utilisatrice : première fournée — un seul champ, tout l'écran (tuiles comprises), l'exact d'abord, rangé par entrée.

- **Un seul champ.** Les loupes des grilles Skills et Providers partent (« Skill name or topic », « Search by name or description ») ; `recherche-reglages.tsx` ne garde que celle du rail. L'en-tête des grilles garde son compte et « Upload » (375 : 195 px, sans champ). Les filtres « Show » et « Topic » de Skills vivent dans l'état de la page : une fiche peut en poser un d'entrée de jeu, et ils tiennent d'une fiche à l'autre.
- **La loupe voit les tuiles** (`donnees-ajouts.ts` : les cibles des deux grilles par leur nom ; `recherche-tuiles.ts` : le voyage). Une tuile choisie ouvre sa voie dans le même geste que le changement d'entrée : les filtres de sa grille se remettent (« All », tous les sujets), sa maison se déplie même repliée au repos, le bloc des comptes aussi ; puis elle se met en vue et s'éclaire (1,1 s), le focus va à la tuile.
- **Rangé par entrée.** Un en-tête par entrée (HERMES, SKILLS, PROVIDERS…), puis une ligne par résultat : son nom, et l'endroit où il vit sous elle (la maison, le pli, la famille) ; l'entrée la plus exacte d'abord, à égalité l'ordre du rail. Dans une entrée : le nom entier, un mot du nom, le début d'un mot, puis un alias.
- **Le nom du père ne fait plus sortir ses lignes** : une ligne se cherche par son nom et ses alias, jamais par le titre de son groupe. « model » : 58 → 38 (« Model » en tête, puis Main model, Agent model… ; HERMES, CONVERSATIONS, MODES, PROVIDERS, APPEARANCE, SKILLS). « maintenance » : « Maintenance » de Skills en tête. La liste des réglages modifiés (§40) prend la même forme.

Preuves : tsc 0, eslint 0, cliquet OK (aucune fonction existante grossie ; 394 fonctions, max CC 36) ; index 266 → 356 cibles (97 Hermes, 169 entrées, 19 tuiles Skills, 71 tuiles Providers), 0 ancre absente. Servi sur `47f13bf`, gestes réels : « prix » → 1 résultat « releve-des-prix · By project », clic → Skills, tuile en vue et focalisée ; « excalidraw » filtre « My skills » posé (5 tuiles) → clic → « All », maison « Imported » dépliée, tuile en vue ; « pdf » → « pdf · Built-in » puis « import-des-factures · By project » (alias), clic → tuile teintée et focalisée à +0,6 s, teinte partie à +1,6 s, focus gardé ; « openrouter » filtre « Web chats » posé (« 3 shown · 71 in total ») → « OpenRouter · Providers » en tête, clic → « All », tuile teintée, « 10 shown · 71 in total » ; « airtable » → « Airtable · Accounts », clic → bloc des comptes ouvert, « 71 shown · 71 in total » ; « model » → 38 résultats (HERMES 6, CONVERSATIONS 4, MODES 20, PROVIDERS 4, APPEARANCE 1, SKILLS 3) ; « voice » → CONVERSATIONS, MODES, SKILLS ; clavier ↓ ↓ ↑ ↑ → résultat 0, résultat 1, résultat 0, le champ ; Échap ferme, vide le champ, rend le focus ; réglages modifiés : « Changed settings · 3 results », groupe CONVERSATIONS ; 375 : en-tête Skills 195 px sans champ, « Upload » à droite, débord 0, résultats nom puis chemin dessous ; couverture Hermes 97/97, Providers 71/71, Skills 51/58 (six liens sans ancre, un nom divergent préexistant), total 356/346, 0 erreur console.

Reste : la règle des trois lettres reste large (« openrouter » touche « Open the documents panel » par « open ») — ces lignes viennent en dernier de leur entrée ; à resserrer si cela gêne. Les renvois et la note du bas n'empruntent pas encore ce voyage ; le rail ne suit pas le défilement (ci-dessus). Les filtres de Skills à 375 (610 px) : hors fournée.

## 40. L'écart à la valeur d'origine et « Rétablir » (18/12, 315 et 316)

Reste ouvert du §38 : « l'écart au défaut et « Rétablir » (une ligne qui n'apparaît qu'en cas d'écart) » — la critique disait : « rien ne dit quels réglages s'écartent des valeurs d'origine, ni comment les rétablir ». Effet annoncé en mots d'écran, puis « ok ». Une règle tenue : une action, un seul endroit — le bouton « Réinitialiser » de « Paramètres experts » part, son rôle passe à la ligne du bas.

### Ce qui est dessiné (aperçu)

- Au repos, rien : ni ligne ni marque, tant que les réglages sont d'origine.
- Un réglage dont la valeur n'est pas celle d'origine porte un point gris dans la marge de sa ligne (5 px, à 3 px du nom), à la hauteur de la première ligne du nom ; le nom ne bouge pas ; et le mot « — modifié » pour les lecteurs d'écran.
- En bas du volet, là où s'écrivent les notes : « N réglages modifiés · Rétablir », seulement en cas d'écart. La ligne parle de ce qui est devant : l'onglet ouvert, ou l'écran ouvert.
- Le compte ouvre la liste de ces réglages : la liste de la recherche (même composant), titre « Réglages modifiés », une ligne par réglage — son nom, l'endroit où il vit —, et « ‹ » ce qui est dessous. Un résultat choisi mène à sa ligne par le voyage de la recherche. « ‹ » ou Échap referme, le clavier revient au compte ; la flèche du haut depuis le premier résultat aussi ; un autre onglet ferme la liste ; la recherche ouverte passe devant.
- « Rétablir » se demande sur place : « Rétablir 2 réglages ? », « Annuler », « Rétablir » — la question seule sur sa ligne. Le clavier va à « Annuler » d'abord ; refermée, la question le rend à son lien. Après l'accord, les valeurs d'origine reviennent, le point et la ligne disparaissent, une note dit « 2 réglages rétablis. », et ce qui attendait (au redémarrage, à la prochaine session) oublie ces réglages.
- Un bloc fermé ne change pas : son titre et sa valeur, rien d'autre.

### D'où vient l'écart

- La donnée : `origine` sur une ligne de réglage (interrupteur, choix, segmenté, compteur, curseur, texte). Absente, la valeur de l'exemple EST l'origine ; présente, l'exemple s'en écarte. Deux exemples dès l'ouverture de Conversations, bloc « Historique » : l'ordre des conversations par nom, les conversations éphémères allumées. Ni l'une ni l'autre ne touche à l'archivage : la valeur du bloc fermé (« Sans archivage automatique ») reste vraie après la remise — un premier exemple (archivage allumé, délai à 30 jours) l'aurait démentie à l'écran.
- Un réglage jamais touché porte la valeur de la donnée ; touché, sa clé d'état ; l'écart compare l'un ou l'autre à l'origine.
- Hermes, écrit à la main : seuls les trois réglages de « Paramètres experts » ont une origine connue, que la page déclare. Ce qui n'a pas d'origine connue ne se dessine pas : le reste d'Hermes suivra au report, quand il sera refait depuis les données du moteur.
- Portée : 96 réglages des sept entrées dessinées depuis leurs données (Skills 15, Conversations 31, Modes 31, Appearance 9, General 7, Data & Privacy 1, System 2), plus les 3 experts. Les commandes, les portes et les ajouts de liste ne sont pas des réglages. Les zones de texte de plusieurs lignes deviennent pilotées par l'état : elles se rétablissent comme les autres.

### Mesuré sur la maquette servie (builds `s_flT16PKSZ4nSpu86_Ru` puis `jNQf8mQlL0teBWmMwV-BN`, révisions `8485fbb` puis `149571e`, gestes réels)

1440 × 900 — à l'ouverture des neuf onglets, la ligne du bas n'existe que dans Conversations (« 2 réglages modifiés · Rétablir »). « Historique » ouvert : deux points (5 × 5 px, à 537 px ; les noms à 545), le centre du point au centre de la première ligne du nom, les quatre noms alignés, lignes de 44 px, points de suite conservés, débord 0. Un vrai clic sur le compte : la liste (« ‹ Conversations », « Réglages modifiés », « 2 résultats », deux lignes), le clavier sur le premier résultat ; un résultat choisi : le bloc ouvert, la ligne en vue, surlignée, le clavier dessus (les minuteurs de l'onglet caché du harnais sont ralentis : lu à 1,7 s) ; Échap et « ‹ » referment, le clavier revient au compte ; la flèche du haut depuis le premier résultat aussi. « Rétablir » : la question seule sur sa ligne ; « Annuler » ne touche à rien ; l'accord remet « Récents » et l'interrupteur éteint, note « 2 réglages rétablis. ». Un interrupteur éteint (« Bouton web ») : la ligne passe à trois et sa liste les nomme ; un autre onglet ferme la liste ; au retour l'écart est gardé, la remise dit « 3 réglages rétablis. ». Une zone de texte saisie (« Consigne du mode », trouvée par la loupe) porte le point ; rétablie, elle revient vide. Hermes : « Paramètres experts » n'a plus que « Enregistrer » ; la flèche du curseur fait 0,8 — point sur « Température », « 1 réglage modifié · Rétablir » ; « Enregistrer » ajoute « En attente — 1 réglage appliqué à la prochaine session » ; « ‹ Model » garde les deux ; la remise depuis la racine efface l'un et l'autre. Clavier : après le lien, le clavier est sur « Annuler » ; Entrée referme et le rend au lien ; Entrée sur le lien rouvre la question, Tab va au geste, Entrée rétablit.

375 × 812 — la ligne du bas tient sur une ligne ; « Ordre des conversations » (76 px, la commande dessous) porte son point au centre de la première ligne de son nom ; aucun nom coupé, débord 0 ; la liste et la question tiennent sans débord.

Contrastes (pixels des captures) : le point sur la teinte du bloc ouvert — clair 3,46:1, sombre 4,05:1 ; le lien du compte — clair 5,74, sombre 6,02.

### Corrigé pendant la mesure (316 et 318)

- À 375 px, le point au centre de la ligne tombait entre le nom et la commande passée dessous : il se cale sur la première ligne du nom (le nom et sa marque dans une même boîte), et passe de 6 à 5 px pour tenir à 3 px du nom.
- La question « Rétablir » laissait le clavier nulle part : elle le prend (« Annuler » d'abord) et le rend en refermant.
- Relevé par la relecture indépendante des captures, défaut d'avant le lot : à 375 px, deux titres de blocs fermés se coupaient (« Barre d'en… », « Modèles et pro… ») — la valeur restait sur la ligne du titre. Sous 640 px, une valeur qui n'a pas la place passe sous le titre, alignée à droite ; le titre s'écrit en entier ; une valeur courte reste au titre (318). Les mêmes règles, injectées sur la page servie avant enregistrement, ont montré l'effet ; mesuré sur le build `UjOLjtrEQGcy3CDSwtPmu` (révision `0de4c86`) : à 375 px, neuf blocs de Conversations et huit d'Hermes sans titre ni valeur coupés, deux valeurs passent dessous (lignes de 52 px), les autres à 44 px, débord 0 ; à 1440 px rien ne change (une ligne, 44 px, la valeur à droite).

### Repéré au passage (hors lot)

- Quand la liste est ouverte, le compte paraît deux fois : « 2 résultats » en tête de liste, « 2 réglages modifiés » dans la ligne du bas. À juger à l'écran.
- Relecture indépendante des six captures (un second regard) : rien à relever sur le lot ; son seul constat, les titres coupés à 375 px, est corrigé au 318.
- Après l'accord, le clavier revient au corps : la ligne qui le portait a disparu.

### Reste

- Suite du §38 : les états d'exception (« Aucune voix disponible sur ce système », « Dossier introuvable »).
- Au report : le reste d'Hermes (écrit à la main) ; dans l'application réelle, l'écart ne se montrera que pour les réglages dont l'origine est connue — ceux de l'application le sont (leur registre porte leur défaut), ceux du moteur restent à vérifier.

## 41. La maquette des Paramètres en anglais (18/12, 320 à 322)

Décision de l'utilisatrice : toute l'interface des Paramètres en anglais, termes d'Hermes gardés, anglais courant plus jargon IA là où il faut. Mécanisme A : remplacement sur place, anglais seul, ni dictionnaire ni bouton de langue. La maquette d'abord ; le panneau réel, le registre, les messages du service, les renvois hors Paramètres et les tests attendent un « go » à part.

### Ce qui est traduit

- 10 fichiers de l'aperçu (781 lignes changées, environ 800 textes) : rail et familles (Settings, Upload, Application), section Hermes écrite à la main (plis, écrans, ancres intactes), entrées Skills et Providers, recherche d'un réglage, écart à l'origine.
- Noms affichés de `page.tsx` strictement identiques à ceux de `recherche-hermes.ts` (49 noms, 5 titres d'écran) ; `selon` suit son interrupteur ; aucune ancre, aucun id d'écran, aucun slug, aucun nom de modèle ne change.
- Quatre retouches de forme, minimales : pluriel anglais dans `accordes()`, compte de la grille Providers, note du volet, `depuis()` ; nombres à l'anglaise (locale en-US, 0.30 au lieu de 0,30).
- Les clés de données internes restent en français (« À toi » ×6, « Sans catégorie » ×3) : jamais affichées.

### Les noms à confirmer (lexique : `docs/LEXIQUE-PARAMETRES-EN.md`)

Délai d'archivage → Archive after · Récents → Recent · Objectifs et rappels → Goals & reminders · Navigateur de pilotage → Automation browser · Sujet d'un skill → Topic · Étapes du moteur → Engine steps · Apprentissage automatique → Automatic learning · Code du soir → Evening code. Règle : un concept, un mot, partout ; sources : l'application anglaise du Hermes d'origine (`apps/desktop/src/i18n/en.ts`) et la maquette v7.

### Relevé sur le rendu servi (1440 × 900, build `mhrv_HLH4wGr0sNz1XxMI`, révision `d200b22`)

- Couverture (recette couverture.py sur le rendu) : 251 cibles, 241 ancres relues conformes, 0 ancre absente, 0 porte absente ; 4 lignes dont le texte rendu porte un mot en plus (3 jeux de réglages suivis de leur bouton Apply, veille-depots suivi de « update ») ; 6 cibles sans ancre (portes et liens, structure inchangée).
- Recherche : « temp » → « Search 1 result », « Temperature Hermes · Model · Advanced parameters » ; clic réel → pli ouvert, ligne surlignée ; Échap → vue fermée, champ vidé ; « zz » → Nothing matches "zz" avec Clear.
- Écart : au repos « 2 settings changed · Restore » à Conversations (rien ailleurs), points 5 × 5 px sur la première ligne des noms, liste « Changed settings » (2 résultats, puis 3 avec Web button), question « Restore 2 settings? » avec Cancel et Restore, « 2 settings restored. » ; Hermes : « Advanced parameters », curseur à 0.8, « 1 setting changed · Restore Pending — 1 setting applied in the next session », remise « 1 setting restored. ».
- 375 × 812 : débord 0, aucun nom coupé (etroit_noms_coupes vide), liste et question « Restore 2 settings? Cancel Restore » sans débord. Thème clair et sombre : contrastes inchangés (point 2.26 clair / 1.72 sombre, lien 5.74 / 6.02). Erreurs console : 0.
- Reliquats relevés à l'écran, corrigés dans le lot : « Aucun » (tuile Modèles locaux) → None, renvoi « Add-ons » → « Upload › Providers › Service keys » (321) ; « add-on missing » → « missing add-on » (322). Relevé final sur la révision d200b22 : note « "Image generation" — missing add-on: Upload › Providers › Service keys. », 0 erreur.

### Repéré au passage

- L'inventaire automatique (accents + mots-outils) laisse échapper un mot seul sans accent (« Aucun ») : la porte « zéro texte français » se juge sur le DOM servi, pas sur le seul script.
- Les recettes de la skill (harnais, couverture, ecarts, épreuve, index) lisent les libellés par leur nom : recalées dans le même lot (Search settings, Settings sections, Restore, Cancel, Save, Clear, Nothing matches, mode instructions) ; épreuve bun 26 sur 26, index 251 cibles (57 Hermes).
- Le registre des textes d'écran : `docs/LEXIQUE-PARAMETRES-EN.md` ; règles d'écriture anglaise et procédure : skill hermes-web, `references/interface-en-anglais.md`.

### Reste

- Sur un « go » à part : le panneau réel (`src/components/settings/`, 36 fichiers, ≈ 670 textes), le registre `src/lib/settings.ts` (≈ 65), les messages du service (≈ 17), les 30 renvois « Paramètres → … », les 15 assertions de tests ; puis le report des libellés renommés de la maquette vers l'application.
- La suite du §38 : les états d'exception.

## 42. Les Paramètres de l'application en anglais (18/12, 324)

« Go pour l'app » après la maquette (§41) : même mécanisme (remplacement sur place, anglais seul), mêmes mots (lexique : `docs/LEXIQUE-PARAMETRES-EN.md`). Quatre groupes de fichiers traduits en parallèle, puis une relecture croisée des quatre comptes rendus avant l'enregistrement.

### Ce qui est traduit

- Le volet réel : 36 fichiers de `src/components/settings/` (environ 690 textes) — rail, General, Models, Chat modes, Tools & extensions, Hermes, Profiles, System, Storage, pages Skills et Providers, carte moteur, fil de mise à jour, mémoire, santé.
- Huit fichiers voisins dont les textes s'affichent dans le volet : `lib/modes.ts` (champs affichés seulement), `lib/profiles.ts`, `shared/model-choice-list.tsx`, `use-skills`, `use-providers`, `use-webchat`, `use-comptes`.
- Le registre `src/lib/settings.ts` (27 noms, 27 descriptions, 4 catégories), les 25 messages de `handlers/settings-system.ts`, 27 renvois « Settings → … » dans 14 fichiers du chat et du service (seul le morceau qui nomme les Paramètres).
- Rail : Settings · General (ex « Interface ») · Models · Chat modes · Skills · Providers · Tools & extensions · Hermes · Profiles · System · Storage ; aria-label « Settings sections » ; bouton ⚙ « Open Settings ».

### Frontières tenues

- Restent en français : les commentaires ; les clés de données comparées par le code (« Toutes », marqueurs de journal de fil-live, préfixe « répond » du manifeste) ; les 11 consignes système de `lib/modes.ts` (instructions au modèle) ; le contenu (prompts enregistrés dans la bibliothèque, textes des skills) ; le reste de l'application (chat, barre latérale, projets).
- Effet visible assumé : les noms et descriptions des modes (Compare, Debate, Council…) et des voix (Skeptic, Pragmatist, Innovator, Judge, Chair) viennent de `lib/modes.ts`, source commune au volet et au sélecteur de mode du chat ; la liste de choix de modèle partagée dit « Main model ».
- Le renvoi de `hermes-section` cite « Compacter », libellé actuel de la jauge du chat, pour ne pas nommer à l'écran un bouton inexistant ; à reprendre quand le chat passe en anglais.

### Relevé sur le rendu servi (1440 × 900, build `7N17sz2Vhfze3FBQHFymu`, révision `3c74396`, gestes réels)

- Bouton ⚙ : « Open Settings » / « Settings ». Rail : les dix entrées en anglais, pied « service v1.3.0 ».
- General, Models, Chat modes, Tools & extensions, Profiles, System, Storage : aucun texte français ; Chat modes porte 5 036 caractères lus (cartes General, Chat, Plan…), System montre la carte moteur réelle (« Application · Up to date · Check now », « Hermes · Update available · Update Hermes · Check again », « History · 29 steps »).
- Hermes : les libellés sont anglais ; les six lignes françaises restantes sont les descriptions des prompts enregistrés (contenu de `prompts.ts` du service), pas de l'interface.
- Pages Skills (« Back · Skills · Create a skill · Updates · Maintenance · Sources · Advanced · 53 shown · 53 installed · Upload · SHOW · All 53… ») et Providers (« 8 shown · 69 in total », tuiles « 2 keys · 13 models », « Automation browser · Stopped », « Connection needed ») : aucun texte français hors contenu.
- 375 × 812 : rail en ligne défilante, débord 0, aucun libellé coupé (les deux seules boîtes hors champ sont le titre et le bouton « Close » masqués aux yeux, lus par les lecteurs d'écran). Erreurs console : 0.
- Relecture croisée après les quatre groupes : « Steps in the conversation » / « Models in the steps » (le registre disait « Flow »), « Folder for first conversations » (deux formes), « Who's working » (le registre citait encore « qui travaille »), « Couldn't check for updates » (toasts ; la pastille courte reste « Check failed »), « Try again », « (8 s) », « Checks responding: N/4 », « in the chat ».

### Repéré au passage

- Les scripts de test et de QA lisaient les libellés français par leur nom (test-fil-live, test-pool-flow, prompts.test, qa-*) : recalés au commit qui suit, jamais contre la pile vivante.
- L'inventaire (accents + mots-outils) laisse passer un mot seul sans accent : ici encore, seule la lecture du DOM servi fait foi (un scan mot-à-mot insensible à la casse sur les littéraux a été passé sur les 56 fichiers).
- Un select étroit coupe « Chat — Plain conversatio… » (Chat modes, General) : largeur fixe du sélecteur, déjà étroite en français ; à élargir au lot design.

### Reste

- Le reste de l'application (chat, barre latérale, projets) : en anglais sur une décision à part.
- Le report de la maquette dans l'application (libellés renommés à aligner) et la suite du §38 (états d'exception).

## 43. Les écrans restés « pas encore dessinés » : Personality & style (19/12, 327)

Demande : « quels écrans ne sont pas encore dessinés, commence par Paramètre Hermes », puis « section par section. on commence avec la section hermes ». Onze écrans restaient (dix dans Hermes, un dans System) ; le premier, la porte de la ligne Instructions, s'ouvre sur son écran.

- **Où il vit** : `src/app/parametres-apercu/ecrans-hermes.tsx` (un composant par écran, table id → rendu), appelé par `ecranParDefaut` de page.tsx avant les données et les autres maîtres. Fonction de module : un `??` dans `ecranRendu` aurait fait grossir `ParametresApercu` (cliquet 41).
- **L'écran** : titre « Personality & style », retour vers Instructions ; zone `SOUL.md` (exemple : le texte par défaut du moteur, identité comprise, 663 signes), compteur `663 / 12,000` ; `Cancel` + `Save` quand le texte diffère de l'enregistré, `Save` plein seulement alors ; « Reset to default » au repos, et seulement quand un texte personnalisé est enregistré : la question se pose sur place (`Cancel` / `Reset`) — un geste qui efface. `Save` et `Reset` marquent l'effet « session » : « Saved — applied in the next session. » sous l'écran, « Pending — 1 setting applied in the next session. » au pied du volet.
- **La source** : `SOUL.md`, que le moteur lit et écrit (`GET/PUT /api/profiles/{name}/soul`, `default_soul.py`) ; un fichier vide rend l'identité par défaut. L'exemple est `DEFAULT_SOUL_MD`.
- **Relevé sur le rendu servi** (1440 × 900, build `e25858f`, gestes réels au clavier : focus + Entrée, frappe par insertion) : porte → écran ; frappe → 683 / 12,000, `Cancel` + `Save` ; `Cancel` → 663, plus de bouton ; `Save` → « Reset to default », confirmation et note du bas ; la question sur place puis `Reset` → 663, plus de bouton ; Échap → entrée Hermes, pli Instructions ouvert, focus sur `porte-personnalite` ; 375 × 812 : zone 275 px de large, débord 0 ; loupe « soul » → « SOUL.md · Hermes · Instructions · Personality & style », le clic ouvre l'écran, la zone est en vue, surlignée une seconde et prend le focus. 0 erreur console.
- **Couverture** : 252 cibles, 242 vues (Hermes 58 / 58, 0 absente) — même écart de 10 qu'avant le lot (noms divergents préexistants, hors Hermes).

### Reste

- Les neuf autres écrans d'Hermes (Permissions : Rules & blocklist, Saved logins ; Automation : Scheduled jobs, Goals & reminders ; Profiles : Agent profiles, Import & export ; Engine : Engine update, Engine connection, Engine steps) et System › Update history, section par section.

## 44. Les écrans d'Hermes : section Permissions — Rules & blocklist, Saved logins (19/12, 329)

Suite de « section par section » : les deux écrans de la section Permissions, dans `ecrans-hermes.tsx` (mêmes briques que les lignes de la page : nom + chose à droite, filet court, 44 px de haut).

- **Rules & blocklist** (porte `regles`) : trois groupes — Always allow (`command_allowlist`), Always refuse (`approvals.deny`), Blocked sites (`security.website_blocklist`) — chacun une ligne d'ajout (champ + geste : `Add`, `Add`, `Block`) et le retrait sur la ligne ajoutée ; puis « Redact secrets » (`security.redact_secrets`, interrupteur allumé comme à l'installation). État de repos : aucune règle, comme la valeur de la porte (« No rules »). `Save` en pied : effet « redémarrage » — « Saved — applied on engine restart. » et « Pending — 1 setting applied on engine restart. ».
- **Saved logins** (porte `coffre`) : Sources (Hermes vault · Local ; 1Password, Bitwarden · Not installed — `vault.sources`), Credentials vides (« No saved credentials — Hermes offers to save one the first time it fills a form. »), note « Passwords are never shown; a manager asks for its master password to unlock. ». Aucun bouton : rien ne promet ce que le coffre ne fait pas.
- **Index** : titres `Rules & blocklist`, `Saved logins` ; ancres Always allow, Always refuse, Blocked sites, Redact secrets, Hermes vault, 1Password, Bitwarden (7 cibles).
- **Relevé servi** (1440 × 900, révision `2e142be`, gestes réels au clavier) : porte `regles` → écran, retour « Permissions » ; frappe « git status » → `Add` actif → ligne « git status » + `Remove git status` ; retrait → ligne partie ; interrupteur basculé ; `Save` → confirmation et note du bas ; Échap → focus `porte-regles` ; porte `coffre` → texte lu tel quel ; 0 erreur console.
- **Corrigé au contrôle** : les deux champs « Add a command » partageaient leur aria-label — renommés (Add an allowed command / Add a refused command / Add a blocked site).

### Reste

- Sections Automation (Scheduled jobs, Goals & reminders), Profiles (Agent profiles, Import & export), Engine (Engine update, Engine connection, Engine steps) et System › Update history.

## 45. Les écrans d'Hermes : section Automation — Scheduled jobs, Goals & reminders (19/12, 331)

- **Scheduled jobs** (porte `taches`) : groupe *Jobs* — au repos « No scheduled jobs. » ; une tâche créée s'y lit nom + quand + interrupteur — puis *New job* : `Name`, `When` (placeholder « every monday 9am · 30m · 0 9 * * * », les formes que le parseur du moteur accepte), `Do` (zone de texte) et `Create job`, allumé quand les trois champs sont remplis ; créer vide le formulaire et ajoute la ligne. Source : `cron.manage` (liste, ajout, pause, reprise ; RPC 5023).
- **Goals & reminders** (porte `objectifs`) : groupe *Goal* — au repos « No goal in this conversation. » — puis *New goal* : `Goal` (zone), `Turn limit` (20 par défaut, `goals.max_turns`), `Start` ; un objectif actif se lit « Active · N turns max » avec `Clear`. Source : `/goal` du moteur (relances jusqu'à la limite, pause, reprise, effacement).
- **Index** : titres `Scheduled jobs`, `Goals & reminders` ; ancres Jobs, New job, Goal, New goal, Turn limit (5 cibles).
- **Reste** : Profils (Agent profiles, Import & export), Engine (Engine update, Engine connection, Engine steps), System › Update history.

## 46. Les écrans d'Hermes : section Profiles — Agent profiles, Import & export (19/12, 333)

- **Agent profiles** (porte `autres-hermes`) : groupe *Profiles* — au repos `default` marqué `Active` ; un profil créé s'y ajoute avec un bouton `Use` qui le rend actif (les autres repassent inactifs, la note du bas dit « Profile research created. ») ; puis *New profile* : `Name` et `Create`. Note de pied « Switching profiles restarts the engine. ». Sources : `profiles.list`, `profiles.create`, bascule active (`/api/profiles/active`).
- **Import & export** (porte `emporter`) : *Profile archive* — `Export profile` (`default`, bouton `Export` → note « Archive exported. ») et `Restore an archive` (« Choose a file… ») ; *Sessions from other agents* — `Codex CLI` (« Found on this machine · 1 session », `Preview` / `Import`) et `Claude Code` (« No sessions found »). Sources : commandes export / import, `session.foreign.list/preview/import`.
- **Index** : titres `Agent profiles`, `Import & export` ; ancres Profiles, New profile, Profile archive, Restore an archive, Codex CLI, Claude Code (6 cibles ; Hermes 76 / 76 vues).
- **Relevé servi** (1440 × 900, révision `99b55dc`) : création, Use, notes lues ; 375 × 812 : débord 0 ; 0 erreur console.
- **Reste** : Engine (Engine update, Engine connection, Engine steps), System › Update history.

## 47. Les écrans d'Hermes : section Engine — Engine update, Engine connection, Engine steps (19/12, 335)

- **Engine update** (porte `maj-moteur`) : groupe *Version* — `Installed version` (0.21.0, exemple), `Previous version` (0.20.0) avec `Roll back` → note « Roll back requested — the steps are on Engine steps. », `Check for an update` avec `Check again` → note « Up to date. ». Note de pied « The current version is set aside before any change: the rollback stays possible. ». Source : la carte moteur de l'application (`agent:motor-state` ; l'ancienne version reste en réserve pour le retour arrière).
- **Engine connection** (porte `connexion`) : *Connection* — `Address` (127.0.0.1:9140, la valeur de la porte) et `State` (`Connected`) ; *Another machine* — `Engine address` (exemple « https://machine-address »), `Access code` (champ masqué), `Connect this gateway` → l'adresse saisie devient Address, `Disconnect this gateway` paraît et ramène au moteur local. Notes « Connected to … », « Gateway disconnected — back to the default (local agent). », et « Nothing changes until you confirm. Reconnection is automatic — nothing is lost. ». Source : `gateway:set` (adresse + code, débranchement = défaut automatique).
- **Engine steps** (porte `etapes`) : *History* — trois lignes d'exemple (14:02 Update v0.21.0 ✓, 14:01 Check ✓, 13:40 Update v0.20.0 ✓) ; *Diagnostic* — `Problem message` + `Copy` → note « Message copied. ». Source : l'historique du moteur (`agent:journal`) et le message prêt à copier de la carte moteur.
- **Index** : titres `Engine update`, `Engine connection`, `Engine steps` ; 10 ancres (Installed version, Previous version, Roll back, Check again, Address, Engine address, Access code, Connect this gateway, History, Diagnostic) ; Hermes 86 / 86, total 280 / 270.
- **Relevé servi** (1440 × 900 puis 375 × 812, révision `24796fe`) : Check again, Roll back, Connect, Disconnect, Copy lus en notes ; 375 : débord 0, champs 275 px ; 0 erreur console.
- **Reste** : System › Update history (hors Hermes) — les dix écrans d'Hermes de l'arborescence v4 sont dessinés.

## 48. System › Update history : le dernier écran « pas encore dessiné » (19/12, 337)

- **Maison** : les données de l'entrée System (`donnees-application.ts`) — écran `systeme:historique`, titre `Update history`, derrière la porte « Update history · 3 updates » du pli Application (v4 : App updates — vérification automatique, installer en direct, historique). `ecransNonDessines` de l'entrée tombe à vide.
- **Contenu** : groupe *Updates* — trois lignes de valeur : 1.4.2 « Installed on Dec 18 », 1.4.1 « Installed on Dec 5 », 1.4.0 « Installed on Nov 21 ». Cohérent avec la porte (3 updates) et le pli (1.4.2 installée, 1.4.3 proposée). Dates au format de l'aperçu (« Dec 2 » ailleurs).
- **Index** : les trois lignes entrent seules dans la recherche (cibles dérivées des données) ; System 13 → 16 cibles ; total 283 (Hermes 86).
- **Relevé servi** (1440 × 900 puis 375 × 812, révision `58d1b5b`) : porte → écran, trois lignes lues, « ‹ Retour » ramène à Application ; 375 : débord 0 ; 0 erreur console ; couverture System 16 / 16.
- **Bilan** : plus aucun écran « pas encore dessiné » dans l'aperçu — les dix écrans d'Hermes (327 à 335) et Update history (337). Reste le report de la maquette dans l'application.

## 49. Update history : les modifications de chaque mise à jour (19/12, 339)

- **Demande** : « dans update history, j'aimerais la liste des modifications faites par l'update ».
- **Écran** (données, `systeme:historique`) : un groupe par version, son titre porte la date — « 1.4.2 · Installed on Dec 18 », « 1.4.1 · Installed on Dec 5 », « 1.4.0 · Installed on Nov 21 » — et sous chacun trois lignes : nom = la modification, valeur à droite = son genre (`New`, `Fixed`), comme la règle de la ligne (un nom, une chose à droite).
- **Contenu** : 1.4.2 — Settings search finds settings inside screens (New), A failed provider test keeps the pasted key (Fixed), The chat keeps its place when a reply arrives (Fixed) ; 1.4.1 — Projects share one set of instructions (New), A mode can be duplicated (New), Long conversations summarize on time (Fixed) ; 1.4.0 — Skills show their topic and can be filtered (New), The settings rail groups sections by subject (New), Skill scripts accept paths with spaces (Fixed).
- **Index** : les neuf lignes entrent seules dans la recherche (cibles dérivées des données) ; System 16 → 22 cibles ; total 289 (Hermes 86).
- **Relevé servi** (1440 × 900 puis 375 × 812, révision `098a4e0`) : trois groupes et neuf lignes lues ; 375 : débord 0 ; 0 erreur console ; couverture System 22 / 22 (total 289 / 279).

## 50. Critique de la section Hermes — première fournée (19/12, 341)

- **Annonces des portes** : Agent profiles → `default` (le pli disait default, la porte None) ; Engine steps → `3 steps` ; Import & export → `1 session found`.
- **Version du moteur, une seule maison** : la ligne Engine version affiche `0.21.0` au lieu d'un bouton (`Check` / `Checking…` / `Up to date`) ; l'état `verification`, son minuteur et `LIBELLE_VERIFICATION` sont retirés ; la vérification vit dans l'écran Engine update.
- **Coût sous les réponses** : la ligne quitte le pli Model et rejoint l'écran Pricing (ancre `h-tarifs-cout-sous-les-reponses`).
- **Culs-de-sac fermés** : Project instructions devient une porte vers un écran (`regles-dossier`, titre Project instructions) — groupe *Folders* : Hermes projects / Showcase site, `AGENTS.md` chacun, note « Loaded when a conversation works in the folder. /init writes one. » ; la ligne Context window (chiffre non réglable) sort du pli Memory & context.
- **Mots alignés** : pli Permissions = `Ask` / `Auto` selon la commande ; `Europe/Londres` → `Europe/London` ; Goals & reminders = `None in this chat`.
- **Index** : −1 cible (Context window), +3 (Folders, Hermes projects, Showcase site), +1 titre (`regles-dossier`) ; cost en cible d'écran (tarifs) ; Hermes 86 → 88 ; total 291.
- **Relevé servi** (révision `a22ceae`, 1440 puis 375) : plis relus, Model sans le coût, Pricing avec la ligne, Project instructions ouvre l'écran, Memory sans Context window, 375 : débord 0, 0 erreur console, couverture Hermes 88 / 88 (total 291 / 281).
- **Laissé de côté (chantiers à part)** : Loops & heartbeats (pas de maison), le mot Auto-summary / Compression threshold, le compte « 4 of 5 on ».

## 51. Critique de la section Hermes — les chantiers laissés de côté (19/12, 343)

- **Rappels (/loop) entrent dans Goals & reminders** (leur maison, mot du lexique : le jargon « Loops & heartbeats » reste hors écran) : groupe *Reminders* — au repos « No reminders in this conversation. » ; un rappel créé s'y lit avec sa cadence (« Every 5m » ou « Own pace »), son nombre de fois et sa condition, plus `Stop` — puis *New reminder* : `Reminder` (texte), `Every` (« e.g. 5m · 1h30m — empty: Hermes picks the pace »), `Stop after` (« e.g. 10 times »), `Stop when` (« e.g. the tests pass »), `Start`. Note « Without an interval, Hermes starts at 1m and slows to 15m while nothing changes. ». Sources : `hermes_cli/loops.py` — intervalle 30s / 5m / 2h / 1h30m, mode self-paced 60 s doublé jusqu'à 15 min, `--times N`, `--until`.
- **Mot du résumé** : ligne `Automatic compression` (interrupteur, mot de l'application et du lexique) devant `Compression threshold` dans Memory & context.
- **Capacités** : la valeur du pli ne compte plus la clé manquante comme une capacité éteinte — `4 on · 1 key missing` (avant `4 of 5 on`).
- **Index** : +6 cibles (Automatic compression ; Reminders, New reminder, Every, Stop after, Stop when) ; Hermes 88 → 94, total 297.
- **Relevé servi** (révision `59b4f38`, 1440 puis 375) : valeur Capabilities, Memory avec Automatic compression, Goals & reminders avec rappels ; rappel créé (« Every 5m · 10 times · until the tests pass ») puis arrêté ; 375 : débord 0 ; 0 erreur console ; couverture Hermes 94 / 94 (total 297 / 287).

## 52. Retrait du coût des tokens de la maquette (19/12, 345)

- **Demande** : « pour l'instant, on va retirer tout ce qui concerne le coût des tokens dans la maquette ». Retrait temporaire de l'aperçu ; l'arborescence v4 (« Usage & pricing ») reste la référence d'origine.
- **Hermes › Model** : la porte `Pricing` (« N models priced ») quitte le pli ; l'écran `tarifs` disparaît de `ecranRendu` (table Model / Input $/M / Output $/M, « Add a model », « Cost shown under responses »), avec l'état `tarifs` / `choixTarif` et les imports `Table*`. La loupe perd Cost shown under responses, Pricing, Add a model et le titre `tarifs`.
- **Conversations › Usage statistics** : la valeur du pli passe de « $0.42 » à « 148 messages » ; l'écran Usage figures perd sa ligne Cost ($0.42) — restent Sessions (12) et Messages (148).
- **Gardé** : « Max response tokens » (plafond de génération, pas un coût).
- **Index** : Hermes 94 → 91 cibles, conversations 54 → 53, total 297 → 293.
- **Relevé servi** (révision `99c6180`) : pli Model sans Pricing, page sans « Pricing » ni « $ » ; Usage statistics « 148 messages » ; Usage figures sans Cost ; 0 erreur console ; couverture Hermes 91 / 91, total 293 / 283.

## 53. Seconde critique de la section Hermes — première fournée (19/12, 347)

- **Memory a ses gestes** : Clear / Save (grisés au repos) comme Custom instructions, compteur existant, effet « in the next session ».
- **Auxiliary models** : annonce du pli `5 tasks` (les cinq tâches de l'écran : Conversation title, Automatic compression, Image description, Review, Skill curator) — avant : « Title, summary, vision ».
- **Subagents aux valeurs du moteur** : Auto-approval éteint au repos (`subagent_auto_approve` = false) ; Timeout per agent `No cap`, menu No cap / 30 s / 1 min / 5 min (`child_timeout_seconds` = 0 par défaut, 30 s = plancher).
- **Automation** : valeur du pli `Nothing scheduled` (couvre tâches et rappels).
- **Rules & blocklist** : phrases du vide pour les trois listes (No allowed commands yet. / No refused commands yet. / No blocked sites yet.) par `GroupeListeRegles` ; `Redact secrets` rangé sous le groupe **Secret redaction**.
- **Permissions** : `Engine requests in the conversation` → `Approval requests in the chat`.
- **Index** : +1 cible (Secret redaction) ; Hermes 91 → 92, total 294.
- **Relevé servi** (révision `aa155b1`, 1440 puis 375) : plis, Memory (Clear/Save grisés), Permissions, Rules (vides + groupe), Subagents (No cap, switch éteint) ; 375 : débord 0 ; 0 erreur console ; couverture Hermes 92 / 92.
- **Chantiers à part (non faits)** : Time zone une vraie liste (source à décider) ; Terminal & files (lieu d'exécution : local, Docker, SSH) ; exemples chiffrés des écrans (0.7, 4,096 tokens) à confronter aux défauts du moteur.

## 54. Chantiers restants de la critique Hermes : Time zone, Terminal & files (19/12, 349)

- **Time zone** : liste IANA de la plateforme (445 fuseaux) dans `fuseaux-horaires.ts` ; le menu prend `System time zone` en tête (défaut du moteur : `timezone` vide = l'heure de la machine) puis les fuseaux ; valeur de repos Europe/Paris.
- **Terminal & files** : la ligne du pli Capabilities devient une porte (valeur `Local`, `terminal.backend` par défaut) vers l'écran Terminal & files — *Terminal* : Terminal & files (interrupteur, déplacé du pli vers l'écran), `Where commands run` (Local | Docker | SSH ; Docker ajoute `Image`, défaut `nousresearch/hermes-sandbox:desktop` = `terminal.docker_image` ; SSH ajoute `Host`), `Command timeout` (1 min | 3 min | 10 min ; 3 min = `terminal.timeout`, 180 s). Sources : `config_defaults` (`terminal.backend`, `timeout`, `docker_image`, `DEFAULT_SANDBOX_IMAGE`).
- **Index** : +2 cibles (Where commands run, Command timeout), +1 titre (`terminal-fichiers`) ; Hermes 92 → 94, total 294 → 296.
- **Relevé servi** (révision `96542b4`, 1440 puis 375) : Capabilities « Terminal & files · Local » ; écran ouvert (switch on, Local, 3 min) ; Docker → Image « nousresearch/hermes-sandbox:desktop », SSH → Host ; menu Time zone 446 options (« System time zone » en tête, Europe/Paris présent) ; 375 : débord 0 ; 0 erreur console ; couverture Hermes 94 / 94.
- **Laissé** : exemples chiffrés (Temperature 0.7, Max response tokens 4,096, Seed) — pas de défaut vérifiable dans le moteur de ce dépôt (paramètres omis = défaut du fournisseur).

## 55. Troisième critique de la section Hermes : l'état partagé — ce qu'un geste change, la porte le dit (21/12, 351)

- **Demande** : « panneau Hermes dans Paramètres : maquette ok ? critique », puis « travaille en autonomie jusqu'à ce que la maquette de la section Hermes soit complète ». Critique mesurée sur le rendu servi (341 à 349 avaient tenu la structure) : ce qui ne tenait pas était de deux ordres — des valeurs de portes écrites en dur qui mentaient dès le premier geste (tâche créée → « None »), et des gestes sans effet annoncé (Terminal & files sans « au redémarrage », « Save » au repos disant « Pending »).
- **Un état, une maison** : `etat-hermes.ts` porte l'état des écrans d'Hermes dessinés à la main et les annonces des portes (`annonceTaches`, `annonceObjectifs`, `annonceCapacites`, `annonceRegles`, `annoncePersonnalite`, `annonceImport`, `annonceMiseAJour`…) — une valeur annoncée se DÉDUIT de l'état. Les écrans (`ecrans-hermes.tsx`) sont pilotés par `OutilsEcran` (etat, changer, enAttente, salir, enregistrer, marquer, confirmer) ; seuls les brouillons de formulaire restent locaux. Les zones de texte des plis (Custom instructions, Memory) vivent aussi dans l'état : un pli refermé démonte son contenu.
- **« Save » à l'écart seulement** : un écran entre en « attente » dès qu'un réglage change et en sort à l'enregistrement (`BoutonSave`, plein et actif alors, discret sinon) — Advanced parameters, Auxiliary models, Subagents, Fallback models (qui gagne son Save, comme ses trois voisins), Rules & blocklist, Custom instructions, Memory. Conséquence voulue : « Clear » puis « Save » efface un texte enregistré (impossible avant : Save gris quand le champ était vide).
- **Réglage inerte** : Compression threshold gris et sourd quand Automatic compression est éteint (même règle que « Délai d'archivage » sans archivage, 303).
- **Effet dit** : Terminal & files marque « applied on engine restart » à chaque réglage (comme Time zone) — `terminal.backend`, `timeout`, `docker_image` sont portés par le fichier du moteur.
- **Mots** : « None in this conversation » (la porte disait « chat », l'écran « conversation ») ; « Approval requests in the conversation ».
- **Culs-de-sac fermés** : Project instructions montre le chemin du dossier sous chaque nom (lecture seule : le fichier se modifie dans le dossier ou par `/init`) ; Engine steps montre le message de diagnostic avant « Copy » (construit de l'état : application, moteur, passerelle, trois étapes).
- **Libellés** : la zone de Personality & style s'appelle « Personality », SOUL.md se nomme au compteur ; Advanced parameters annonce « Default » puis « N settings changed » ; Subagents annonce le parallèle réel.
- **Index** : deux cibles renommées (Approval requests in the conversation ; SOUL.md → Personality) ; Hermes 94, total 296.
- **Relevé servi** (révision `b2d502a`, 1440 puis 375) : 17 valeurs de repos lues ; 14 gestes rejoués avec l'annonce en retour (tâche « 1 job », objectif « 1 goal », rappel « 1 goal · 1 reminder », Docker + interrupteur éteint « Off » / « 3 on » / « Pending — applied on engine restart », règle « 1 rule », personnalité « Custom », mémoire « Memory set », compression éteinte → seuil `data-disabled` sous une enveloppe à 50 %, repli « 1 model », retour arrière « Update available », connexion « https://engine.lan », import « 1 session imported ») ; « Save » gris au repos, plein après changement (5 écrans) ; 375 : débord 0 sur 8 plis et 12 écrans, aucun nom coupé ; 0 erreur console ; couverture Hermes 94 / 94, 0 ancre absente, 0 nom divergent.
- **Laissé au lot suivant** : l'écran de la capacité Web search (deux toolsets du moteur, `web` et `search`) ; le lexique (45 mots des écrans d'Hermes à inscrire, deux lignes périmées) ; l'arborescence v4 (« écritures faites par l'agent » sans source).

## 56. Écran Web search : deux toolsets du moteur, une porte (21/12, 353 et 354)

- **Demande** : « travaille en autonomie jusqu'à ce que la maquette de la section Hermes soit complète » — le dernier écran que la v4 laissait « à dessiner dans l'écran de la capacité si le besoin s'en fait sentir » (09/12).
- **Sources** (`toolsets.py` du moteur cloné) : toolset `web` = « Web research and content extraction tools » (`web_search`, `web_extract`) ; toolset `search` = « Web search only (no content extraction/scraping) » (`web_search`). Les toolsets se choisissent à la création d'une conversation (`enabled_toolsets` de l'agent) : l'effet est « in the next conversation », pas au redémarrage.
- **La ligne du pli** : « Web search » quitte ses interrupteurs et devient une porte — valeur dérivée de l'état (`annonceWeb`) : « Search & read pages » (toolset `web`, repos de l'aperçu), « Search only » (toolset `search`), « Off ». Le compte du bloc Capabilities la suit (recherche éteinte → « 3 on · 1 key missing »).
- **L'écran** — groupe *Search* : Web search (interrupteur), Read pages (interrupteur, inerte tant que la recherche est éteinte : nom gris, commande désactivée, enveloppe à 50 % — même règle que le seuil sous Automatic compression) ; groupe *Key* : Service key « Tavily · Set », ligne entière = porte ↗ vers Upload › Providers › Service keys (la clé est un ajout, décision du 07/12) ; note « Changes apply in the next conversation. ».
- **Correctif (354)** : le renvoi d'un écran dessiné à la main rendait le callback sans l'appeler — `vers` rend une fonction pour la prop `renvoi` des lignes du pli ; l'outil des écrans l'appelle. Vu sur le servi : aucun mot du bas après le clic ; la note se lit désormais.
- **Index** : +2 cibles (Read pages, Service key), +1 titre (`recherche-web`) ; Hermes 94 → 96, total 298.
- **Relevé servi** (révisions `84173f0` puis `5f95060`, 1440 puis 375) : porte « Search & read pages » ; Read pages éteint → porte « Search only », « Pending — 1 setting applied in the next conversation » ; Web search éteint → Read pages `disabled`, opacité 0,5, porte « Off », bloc « 3 on » ; clic Service key → la note de renvoi ; 375 : débord 0 ; 0 erreur console ; couverture Hermes 96 / 96, 0 ancre absente, 0 nom divergent.
- **Docs du même lot (355)** : lexique — section « Écrans d'Hermes dessinés à la main » (annonces des portes et mots de chaque écran), « Ajouts → Upload » (étiquette du rail depuis 321), « Approval requests in the conversation » ; arborescence v4 — « écritures faites par l'agent (skills, mémoire) » rayée de Rules & blocklist (aucun réglage dédié : la section `approvals` porte le mode, les modes sans réponse et la liste de refus).
- **Bilan** : la section Hermes de l'aperçu est complète au regard de la v4 et des trois critiques — 8 plis, 17 portes, 96 cibles ; restent hors section : le report dans l'application.


## 57. Section Skills — critique et première fournée : les gestes écrivent dans l'état, les annonces suivent (22/12, 356 et 357)

Critique de la section Skills (22/12, texte seul) sur le rendu servi, puis « go » pour la fournée. Ce qui tenait : la grille, la fiche et son texte édité sur place, les comptes qui suivent un skill éteint ou désinstallé, la recherche et les filtres. Ce qui ne tenait pas : moteur éteint, « Install » et « Create the skill » réussissaient quand même ; installer ou créer n'ajoutait rien ; « Create a skill » acceptait un formulaire vide et comptait « Source » comme un réglage ; Updates ne suivait pas les gestes (« 1 available » et le point du rail après « Update all », « modified by you · None » devant un « Restore original », « Roll back » avant toute mise à jour) ; Maintenance : « Save » sans changement disait « Saved », ses jours restaient vifs la maintenance éteinte, 30 et 90 jours au lieu de 14 et 30 ; à 375 la recherche se réduisait à un carré et le dossier de la fiche se coupait ; « Built-in », « Built into Hermes », « Bundled » pour une chose ; « Last used » sans source (le moteur ne connaît qu'un compte).

- **Moteur éteint** : ce qui écrit chez le moteur attend — les commandes d'écran (Install, Create the skill, Update, Update all, Roll back, Run now), l'ajout d'une liste, « Uninstall… », l'interrupteur Enabled, « Save » et « Restore original » d'une fiche, le « Save » d'un écran ; la lecture reste. `OutilsEntree.moteurEteint`, lu par `moteurEteintPour(entree, etat)` : l'état d'aperçu de la grille ouverte, jamais celui d'une autre entrée.
- **Installer, créer** : la carte entre dans la grille (`skills:ajoutes` + un skill en JSON sous son nom, comme les objets de Providers) ; la grille, les comptes (shown, installed, pastilles, volumes) et la fiche lisent l'échantillon ET les ajouts ; la ligne du catalogue dit « Installed ».
- **Un formulaire n'est pas une liste de réglages** : `formulaire` sur une ligne — ni point gris, ni « N settings changed », ni « Restore », et la loupe ne la cherche pas (−4 cibles) ; une ligne conditionnelle (`si`) ne se montre que si sa condition tient (le dossier quand « Source » dit « A folder ») et, cachée, garde son rang et sa clé ; une commande d'écran peut refuser (`refus`) : le mot se lit sous les lignes, à la couleur d'erreur, et s'efface dès que l'écran retient autre chose ; elle agit (`action`) avant sa note, et sa note se lit AVANT le geste quand elle parle d'un champ que le geste efface (le nom du skill créé).
- **Updates** : `annonce` d'un lien du titre (valeur et couleur déduites de l'état) — « 1 available » en orange, « Up to date » après la mise à jour, rien sans skill installé ; le point du rail suit (`alerteDuRail`, chez Skills seul) ; une commande faite peut changer de nom (`nomApres` : « veille-depots · 2.4 ») et poser une clé (`marque`) ; « Roll back » ne se montre qu'après une mise à jour (`si`) et ramène chaque commande ; « Skills modified by you » compte les textes enregistrés qui diffèrent de l'original — la règle même de « Restore original ».
- **Maintenance** : ses jours et « Backup » suivent « Automatic maintenance » (`selon` — qui ne valait que dans un pli : `LignesGroupe` le pose aussi dans un écran) ; « Save » ne s'allume qu'à l'écart (`queSiEcart` → `BoutonSave`, allumé par un réglage de l'écran depuis le dernier enregistrement) ; dans un écran à « Save », les réglages ne déclarent pas l'attente chacun : le Save l'applique (« Pending — 1 setting applied on engine restart ») ; valeurs du moteur : 14 jours avant périmé, 30 avant archive.
- **État vide** : « No skills installed. » et, à côté, « Upload a skill » — l'en-tête se tait (une action, un seul endroit) ; « Updates » sans valeur, le point du rail éteint.
- **Écran étroit** : la recherche garde 200 px (la ligne passe dessous, comme l'application réelle au 279) ; le dossier de la fiche s'écrit en entier.
- **Mots** : « Built-in » partout (groupe, fiche, note) ; « Uses · N uses » à la place de « Last used » ; la grille trie par utilisations.
- **Index** : −4 cibles (les champs du formulaire) ; Skills 43 → 39, total 294 (Hermes 96).
- **Relevé servi** (révisions `8523501` puis `18d8b1f`, 1440 puis 375, gestes réels) : moteur éteint — Install, Create the skill, Check, Update, Update all, Run now, Add, Uninstall… et l'interrupteur grisés ; installation de himalaya → « 20 shown · 237 installed », Imported 5, sa carte sous Imported, sa ligne « Installed » ; création « tri-des-photos » → « Describe the skill first. », puis « Give the skill a name. », « A folder » fait paraître « Folder » sans « setting changed », « tri-des-photos created — its card is in "My skills". », « 21 shown », My skills 163, fiche (Source My skills, Topic No topic, Uses never) ; Updates — « 1 skill » au repos, pas de « Roll back », « Update all » → « veille-depots · 2.4 », lien « Up to date », point éteint, « Roll back » → tout revient ; Maintenance — au repos Save gris, maintenance éteinte : trois jours et Backup gris et sourds, jour changé : Save plein, Save → « Saved — applied on engine restart. », « Pending — 1 setting applied on engine restart », Save gris de nouveau ; vide — la phrase, « Upload a skill », pas d'en-tête, « Updates » sans valeur, point éteint ; fiche docx — Source Built-in, Uses 20 uses, note « Built-in: … » ; 375 — recherche 285 px, compte et « Upload » dessous, dossier de la fiche sur deux lignes, débord 0 ; 0 erreur console ; couverture Hermes 96 / 96, total 294 / 284, 0 ancre absente (les « extras » de Create a skill sont ses quatre champs, hors loupe par design).
- **Laissé pour décision** : « Open folder », « Add a source », « Roll back » sans source dans l'application ; épinglage et scan à l'installation (v4) sans écran ; « By project » sans liaison skill ↔ projet ; « N shown » compte ce que les replis cachent (le compte viendra du service).

## 58. Section Providers — critique et première fournée : ce qui écrit attend, le point du rail dérive des clés, un serveur local entre sans clé (22/12, 359 à 361)

Critique de la section Providers (22/12 après-midi, texte seul) puis « go ». Ce qui tenait : la grille et ses groupes, les fiches, l'ordre des clés, Upload. Ce qui ne tenait pas : moteur éteint, chaque geste qui écrit chez le moteur (test, ajout, retrait, remplacement d'une clé, adresse, ordre, suppression du fournisseur, Install, Download, Use, Connect, Reconnect, Remove d'un compte, autorisation) réussissait quand même ; « Connected. » s'affichait sur un compte actif comme sur un compte à reconnecter ; le point du rail de Providers était un drapeau fixe ; « Other » manquait au parcours de premier démarrage (aucune adresse possible sans le catalogue), un serveur local demandait une clé et ne montrait jamais ses modèles ; http était accepté partout ; « Local servers » de la carte « Models on this machine » ouvrait un écran sans geste ; « Services » manquait au lexique.

### Décisions

- **Moteur éteint : ce qui écrit attend, la lecture reste.** `testsInactifs(etat)` porte l'inertie de tous les gestes qui écrivent : Test, croix, Replace, Save et Restore de l'adresse, ordre des clés, Remove du fournisseur, Add d'Upload, Install, Download, Use, Connect, Reconnect, Remove d'un compte, Open the authorization window — gris et sourds. La recherche, les fiches, le navigateur de pilotage et les chats du web restent vifs (« Open the browser », « Open AI Studio » : des services, pas des écritures chez le moteur).
- **Point du rail dérivé des clés** : `alarmeProviders(etat)` — une clé à tester, refusée ou épuisée ; un service sans clé ou un chat à connecter ne compte pas. Le drapeau fixe est retiré de Providers (System garde le sien : à sa critique).
- **Parcours de premier démarrage** : ligne « Other — custom address » (adresse, puis clé ; un serveur de cette machine passe sans clé — « On your machine », Continue) et porte « Upload ». Un ajout pendant le parcours le referme (état Normal) ; l'homonyme de l'échantillon s'efface (`retirerHomonyme`), `dejaListe` ne compte que les ajouts en parcours.
- **Comptes** : « Connected. » n'existe plus. La section Connection ne se montre que sans compte (Connect) ou quand un compte attend (« Approve the access in the service's window. », Open the authorization window) ; « Account » / « Accounts (N) » ; « Reconnect » caché sur un compte en attente.
- **Serveur local** : une carte, un geste (Upload › Other ou le catalogue Ollama), sans clé ; ses modèles se lisent dès l'ajout (`sertModeles` : tuile et fiche d'accord). Le bloc « Local servers » est retiré de « Models on this machine » (un pli de plus qui n'ouvrait rien) ; « Not installed » sur la tuile.
- **Adresse** : https, ou http sur cette machine seulement (`adresseValide`, `estServeurLocal`) — Upload, fiche, parcours : « https required (http on this machine only). »
- **Étroit** : recherche 275 px à 375 (200 minimum) ; la vue masquée et l'étiquette forment un bloc de 312 px qui se resserre avant d'enrouler la ligne avec ses gestes (un conteneur qui s'enroule ne resserre pas ses enfants — 360 l'a appris) : deux rangs, rien ne sort de l'écran ; la ligne de compte s'enroule avec les siens.
- **Mots** : « Services » (lexique, renvois Web search et Image generation) ; « Not installed » ; « Search by name or description ».

### Preuves

Code : tsc ×3 0, eslint 0, cliquet OK — aucune fonction existante n'a grossi ; 21 fonctions nouvelles portent les décisions, `ajouterFournisseur` 18 → 5, `FicheConnecteur` 9 → 6. Servi (révisions `f1575c8` → `d2453a2` → `f00abbf`, gestes réels) : grille « 10 shown · 71 in total », tuile « Models on this machine · Not installed » ; moteur éteint — NVIDIA : Test, Remove key, Add (après saisie), Remove NVIDIA… gris ; OpenRouter : 3 Test, 3 croix, 3 ordres, Remove gris ; Upload : Add gris ; hub : Install gris ; Airtable : « Status · Needs reconnecting », « ACCOUNT · Airtable · Needs reconnecting · Reconnect · Remove », pas de Connection ; Gmail : « ACCOUNT · Gmail · Active », pas de Connection ; Upload Other : http distant refusé, https et http local acceptés ; ajout local → « http://localhost:1234/v1 added — no key needed. », tuile « 3 models », fiche « 3 models served by Hermes · qwen3:8b · gemma3:12b · llama3.1:8b » ; parcours : « Other — custom address », http refusé, Test, « Key tested — 2 models — account active. », Finish → tuile « https://api.example.com/v1 · 1 key · 2 models », état Normal ; serveur local par le parcours → « 3 models » ; point du rail : « Providers — action required » avant, « Providers » après Delete de la clé Trial et de la clé NVIDIA refusée ; 375 : recherche 275 px, ligne de clé 76 px (deux rangs ; 1440 : 44 px, un rang), compte 76 px, tous les enfants ≤ 320, débord 0 ; 0 erreur console ; couverture Hermes 96 / 96, total 294 / 284. Limite : les gestes d'un compte moteur éteint ne se mesurent pas à l'écran (le catalogue des comptes ne se lit pas moteur éteint) — prouvés par le code (`GestesCompte` reçoit `inerte`).

### Laissé pour décision

Sens du point du rail de System ; approbation simulée (comptes, chats du web) ; « Use » local → Hermes › Model ; libellés Browser controls.

## 59. Section Modes — critique et première fournée : l'annonce suit le geste, moteur éteint, les étapes d'Auto, deux voix distinctes (22/12, 363 à 365)

Critique de la section Modes (22/12 soir, texte seul) puis « go ». Ce qui tenait : sept plis, un par mode ; modèle et consigne par mode ; les groupes de voix. Ce qui ne tenait pas : un titre fixe qui ne suivait pas le geste (« Debate 3 turns » après quatre tours, « Auto 4 steps » après six réglages, « Chat Main model » après « Web AI chat ») ; Compare acceptait les deux voix sur le même modèle (le panneau réel exige deux modèles distincts) ; les listes de modèles différaient d'un pli à l'autre (Plan sans glm-5.4, Code à un seul, Voice A sans « Main model ») ; « Read-only · Always on » et « Advisor angles » se donnaient pour des réglages sans commande ; l'étape « Debate » d'Auto se montrait sans « Preliminary debate » ; moteur éteint, tout restait vif ; « Length of a statement (characters) » n'était pas le mot du registre (« Debate rounds », « Council members », « Auto retries ») ; une consigne « {angle}, {tours} » sans mot sous la ligne ; « Shared instructions » pour ce que le panneau réel appelle « Instructions ».

### Décisions

- **L'annonce d'un pli fermé se déduit de l'état** (`PliDonnee.valeur : ValeurDerivee`, `valeurAnnoncee`) : « Web AI chat · Custom instructions » après le geste sur Chat ; la même règle pour Plan et Code (« Main model · Custom instructions » au repos) ; « 4 turns », « 5 members », « 3 steps » sans débat préalable. Un titre ne recopie plus une valeur.
- **Moteur éteint : Modes écrit au moteur** (`REGLAGES_DU_MOTEUR`) — chaque mode agit à la prochaine réponse ; `LigneReglage` pose l'inertie sur chaque commande (`sourd`) : menu, zone de texte, compteur, interrupteur gris et sourds, leur place gardée. Appearance et General restent vives : réglages de l'écran seul.
- **Auto : l'étape Debate suit « Preliminary debate »** — dans tout le pli, groupes compris (`freresDuPli`, `inerteDansLePli`, `lignesVisibles`) : modèle et consigne gris et sourds, l'annonce dit « 3 steps ».
- **Compare : deux modèles distincts par construction** — une voix ne propose pas le modèle de l'autre (`options` déduites, `optionsDe`). Un refus sous la ligne aurait vécu après que l'autre voix ait changé ; ici rien à refuser. Chat, Plan et Code partagent la même liste (catalogue + « Web AI chat ») ; les voix des autres modes : « Main model » + catalogue.
- **Council : un membre par lettre, A à E** (`si` sur le compte : sa ligne se montre quand le compte le nomme) ; « Read-only » n'est pas un réglage — la règle se lit en note de groupe (« Read-only: members answer without being able to change anything — only the chair writes the final response. », `NoteDeListe`).
- **Mots** : « Statement length (characters) » ; « Advisor angles » reste une valeur (le registre ne le règle pas) ; la note sous la consigne de Debate (`note`, `SousLigne` : « {angle} = the advisor's stance · {tours} = the number of debate turns ») ; Appearance › In the conversation : « Steps in the conversation », « Models in the steps » (les deux réglages d'affichage du panneau réel des modes).
- **La loupe connaît les mots du registre réel** (`alias` : Debate rounds, Council members, Auto retries, Default voice models, Default mode models, Models A and B), jamais l'écran ne les montre ; une ligne cachée au repos n'est pas indexée (`indexable`).

### Preuves

Code : tsc ×3 0, eslint 0, cliquet OK — aucune fonction existante n'a grossi ; 18 fonctions nouvelles portent les décisions. Servi (révisions `4f88ba9` → `f09b7c8` → `caaf697`, gestes réels) : au repos « Chat Main model », « Plan Main model · Custom instructions », « Compare 2 voices », « Debate 3 turns », « Council 3 members », « Auto 4 steps » ; modèle → « Chat Web AI chat », consigne → « · Custom instructions » ; +1 tour → « Debate 4 turns » ; 5 membres → Member A à E et Chair, « Council 5 members » ; 2 → Member A, B, Chair ; débat préalable éteint → « Auto 3 steps », Debate gris ×2, les six autres lignes vives ; Voice A sans hermes-4-70b, Voice B sans hermes-4-405b. Moteur éteint : menu, zone de texte, interrupteur gris ; un geste sur le compteur de tours ne change rien ; Appearance vive (trois interrupteurs et le thème). Recherche : « rounds » → Default turns ; « council members » → Default members, Member A, B, C ; « auto retries » ; « default voice models » → quatorze lignes ; « statement » ; « models a and b » → Voice A. 375 × 812 : annonces enroulées sous le titre (« Code / Main model · Custom instructions » en deux lignes), la note en deux lignes, rien ne sort de l'écran. Couverture : Modes 40/40, Appearance 13/13, total 296 cibles / 286 vues (les dix écarts connus de Skills et Conversations).

### Laissé pour décision

« Web AI chat » dans la liste des modèles (registre réel : `hermes.modes.models`) ; « Shared instructions » contre le « Instructions » du panneau réel ; les bornes des compteurs (tours 3 à 10, longueur 500 à 8 000 par 500, membres 2 à 5, tentatives 0 à 3) ; « Advisor angles » comme valeur sans réglage.

## 60. Section Appearance — critique et première fournée : rien de faux à l'écran, le vrai nom d'un réglage, le maximum du curseur (22/12, 367)

Critique de la section Appearance (22/12 soir, texte seul) puis « ok ». Ce qui tenait : l'entrée plate, trois groupes et un pli ; Theme en System / Light / Dark comme le panneau réel ; le curseur et les interrupteurs ; moteur éteint, tout vif (règle posée en §59) ; First startup et Empty identiques ; en écran étroit, les choix passent sous le nom. Ce qui ne tenait pas : cinq réglages sans source (ni panneau réel, ni registre, ni moteur) — « Fonts & size » (le geste ne change pas la taille du texte), « Increased contrast », « Animations », « Timestamp before each message » (le moteur connaît `display.timestamps` pour son CLI et son TUI, jamais pour cette application), « Tool verbosity » (une valeur sans commande, seule dans un pli « Advanced ») ; « Context space around the send button » nommait mal « Context gauge » (l'anneau du composeur, `fork.context.gauge` : usage du contexte en k et %) ; le curseur allait à 40 quand l'application s'arrête à 34 ; « sidebar » ne trouvait rien ; « Models in the steps » restait vif sans les étapes.

### Décisions

- **Un réglage sans source ne se dessine pas** : les cinq lignes et le pli « Advanced » sont retirés de l'écran. L'arbre v4 garde « Fonts & size » et « Timestamps » comme chantiers à bâtir ; « Contrast » et « Animations », jamais prévus, sortent aussi de l'arbre.
- **Le vrai nom** : « Context gauge », à sa place dans In the conversation.
- **Les bornes de l'application** : 12 à 34, 19 par défaut. Les mots du registre (« Sidebar width », « Sidebar hidden (desktop) ») sont des alias de recherche, jamais montrés.
- **Une ligne qui dépend d'un interrupteur attend en gris** : « Models in the steps » suit « Steps in the conversation » (`selon`, déjà porté par `LignesPli`).
- **Un groupe à une ligne dit son contenu** : « Theme ».

### Preuves

Code : tsc 0, eslint 0, cliquet OK — donnée seule, aucune fonction changée ; index Appearance 7 cibles, total 290. Servi (révision `f17c451`, gestes réels) : THEME (Theme), IN THE CONVERSATION (Show reasoning, Steps in the conversation, Models in the steps, Context gauge), COLUMNS (Conversations column width 19 %, Conversations column hidden), aucun pli ; Steps éteint → Models gris et sourd, « 1 setting changed · Restore », rallumé → vif ; flèche droite jusqu'au bout → « 34 % » ; moteur éteint : tout vif, le geste sur Context gauge écrit ; loupe : « gauge » → Context gauge, « sidebar » → les deux lignes de colonne, « font », « contrast », « animation », « verbosity » → rien d'Appearance, « timestamp » → plus rien d'Appearance. 375 × 812 : Theme en deux lignes (les choix sous le nom), rien ne sort. Couverture : Appearance 7/7, total 290 cibles / 280 vues (les dix écarts connus).

### Laissé pour décision

Bâtir un jour « Fonts & size » et « Timestamps » dans l'application (alors ils reviennent à l'écran) ; « Steps in the conversation » et « Models in the steps » vivent dans le panneau Modes de l'application réelle, dans Appearance ici — le report les déplacera.

## 61. Section General — critique et première fournée : rien de faux à l'écran, un raccourci se lit sur l'application (22/12, 369)

Critique de la section General (22/12 soir, texte seul, six défauts) puis « go ». Ce qui tenait : tout en anglais ; moteur éteint, tout vif (réglages de l'écran seul, règle de §59) ; First startup et Empty identiques ; en écran étroit, rien ne sort ; le son et le clignotement ont une source dans l'application (`lib/notify.ts`). Ce qui ne tenait pas : « Open folders — Ctrl+Shift+O » était faux — ces touches démarrent une nouvelle conversation (`gesteClavier` → `handleNew`, la palette l'écrit) ; six réglages sans source (ni panneau réel, ni registre, ni moteur, ni lanceur) — « Interface language » (aucun choix de langue ; la tête disait « French » sur une page en anglais), « Reopen the last conversation », « Launch with Windows », « Update alerts » (le point de la molette renvoie à « open Settings → System »), « Open Settings — Ctrl+, » (aucune touche), « Experimental features » (le labo est une adresse `?labo=1` ; un pli d'une ligne qui répétait son titre) ; les têtes de pli recopiées (« French », « Sound and alerts on », « Off » ne suivaient pas le geste) ; quatre plis pour onze lignes (tout ouvert tenait en un écran) ; « Ctrl » et « Esc » ne trouvaient aucun raccourci ; « Flashing window » promettait la fenêtre quand l'application fait clignoter le titre de l'onglet, et seulement la page en arrière-plan.

### Décisions

- **Un réglage sans source ne se dessine pas** (même loi qu'en §60) : les six lignes et le pli « Experimental features » se retirent. L'arbre v4 garde « Language », « Launch with Windows » et « Ctrl+, » comme chantiers à bâtir ; ils reviennent à l'écran le jour où l'application les tient.
- **Une liste de raccourcis se lit sur le gestionnaire de touches de l'application**, jamais sur l'arbre : « New conversation — Ctrl+Shift+O », « Open the command palette — Ctrl+K », « Close the open panel — Esc », « Stop the response in progress — Esc » (Échap ferme le panneau des artefacts, puis arrête la réponse en cours).
- **Le vrai nom et la portée** : « Flash the tab title when a response ends » ; une note sous le groupe, « Sound and flash play when Hermes Web is in the background. » (`document.hidden` : le bip et le clignotement ne jouent que la page hors vue).
- **Six lignes se lisent sans clic** : l'entrée est à plat comme Appearance (`plat: true`), deux groupes — Notifications, Keyboard shortcuts. Plus de tête à déduire.
- **Les touches se cherchent** : la valeur d'une ligne ne s'indexe pas, la touche entre en `alias`.

### Preuves

Code : tsc ×3 0, eslint 0, cliquet OK — donnée seule (ParametresApercu 36, LigneReglage 20 inchangés) ; index General 15 → 6 cibles, total 290 → 281. Servi (révision `0af537e`, gestes réels) : NOTIFICATIONS (End-of-response sound, Flash the tab title when a response ends, la note), KEYBOARD SHORTCUTS (quatre valeurs, aucune commande), aucun pli ; son éteint → « 1 setting changed · Restore » ; moteur éteint : tout vif, le geste prend ; First startup et Empty : les six lignes ; loupe : « Ctrl » → New conversation et Open the command palette, « Esc » → Close the open panel et Stop the response in progress, « Experimental », « language », « Windows », « French », « Update alerts » → rien. 375 × 812 : le nom long et la note sur deux lignes, rien ne sort. Couverture : General 6/6, Hermes 96/96, total 281/271 (les dix écarts connus).

### Laissé pour décision

Bâtir un jour « Interface language » (le moteur connaît `display.language` pour son CLI et son TUI, jamais pour cette application), « Launch with Windows » (une entrée de démarrage écrite par le lanceur) et « Ctrl+, » (un cas dans `gesteClavier`) — alors ils reviennent à l'écran. La palette réelle écrit encore « Maj+Ctrl+O » en français : à aligner au report. General tient en six lignes : l'entrée du rail se garde (le rail est validé, ces réglages y rentreront). « Update alerts » : le sujet vit dans System (Automatic check, Update available) — la critique de System le reprendra.

## 62. Section Data & Privacy — critique et première fournée : un geste agit sur un objet, ce qui écrit attend (23/12, 371)

Critique de la section Data & Privacy (22/12 soir, texte seul, neuf défauts, quatre manques) puis « go ». Ce qui tenait : tout en anglais ; le pli « Your data » et ses quatre portes s'ouvraient et rendaient le focus ; rien ne sortait en écran étroit. Ce qui ne tenait pas : « Diagnostics and telemetry sharing » et « Send diagnostics » n'ont aucune source — le diagnostic de l'application se copie (Dépannage), rien ne s'envoie jamais, et le bouton disait « Diagnostics shared. » ; « App preferences » (Export, Import, Reset) n'existe nulle part ; « Public links » promettait une liste qui n'existe pas (un lien se crée et se révoque depuis l'en-tête d'une conversation) ; « Generated documents » était un résumé sans prise — « Clean up outdated versions » global, alors que la page Storage réelle nettoie projet par projet et annule pendant 7 secondes ; les compteurs ne suivaient pas le geste (« 6 outdated versions deleted. » puis toujours « 6 to clean up », « 38 files » sur le pli ET sa première porte) ; « Export or delete » réussissait sans objet ; moteur éteint, tout restait vif ; First startup et Empty gardaient « 38 files » ; la loupe ne trouvait ni « Storage », ni « Clean up », ni « Revoke ».

### Décisions

- **Un réglage sans source ne se dessine pas** (§60, §61) : l'interrupteur, « Send diagnostics », la porte et l'écran « App preferences », la porte « Public links » se retirent. L'arbre v4 garde « Data sharing » et « App preferences » comme chantiers ; « Shared links » se réduit à une ligne valeur, « Public links — From a conversation's header ».
- **L'entrée est à plat** (`plat: true`) : Generated documents (valeur dérivée « N versions · X MB »), Export or delete, Public links. Trois lignes, aucun pli qui répète sa première porte.
- **La page Storage réelle est la source** (`storage-section.tsx`, ses mots et ses gestes) : Inventory « N versions · X MB » et Recoverable by cleaning up « Y MB » (la longue phrase se coupait : deux lignes) ; BY PROJECT, une ligne par projet — son compte en note (« 21 versions · 7.4 MB · 6 outdated »), son « Clean up » ; après le geste la ligne dit « 6 versions deleted · 1.2 MB freed », l'inventaire baisse, « Undo » paraît au pied (annulation de 7 secondes chez l'application) ; note « Clean up runs project by project; every deletion can be undone for 7 seconds. » ; « No documents yet » en Premier démarrage et Vide (les projets se cachent).
- **Un geste agit sur un objet** : Export or delete = Conversation (liste ; la supprimée en sort), Format Markdown · JSON · PDF (les trois formats du menu réel), Export…, Delete… au pied ; sans conversation (premier démarrage, vide, ou tout supprimé), l'écran dit « Conversations — None yet » et la porte « No conversations yet ». Choisir l'objet n'est pas un réglage : `formulaire: true` (ni point, ni compte « N settings changed », ni loupe).
- **Ce qui écrit attend le moteur** : `ecrit: true` sur une ligne ou un pied — aperçu « Engine off », Clean up, Delete et Undo se grisent et restent sourds (`moteurArrete`, `attendLeMoteur`, hors d'une entrée à état moteur) ; l'export, lecture du poste, reste vif.
- **Un bouton porte sa note** (`sous`) : le compte d'un projet se lit sous son nom.
- **Les mots réels se cherchent** : alias Storage (sur Generated documents), Clean up (sur chaque projet), Public link, Revoke, Export a conversation, Delete a conversation ; l'alias et la règle « cachée au repos » valent pour les lignes d'écran comme pour celles d'un pli (`indexable`).

### Preuves

Code : tsc ×3 0, eslint 0, cliquet OK — ParametresApercu 36 et LigneReglage 20 inchangés, CommandeEcran 4 → 5, LignesGroupe et LignesPli 1 → 2, fonctions nouvelles ≤ 3 ; index donnees 18 → 9 cibles, total 281 → 272 ; suite bun 36/41, les trois échecs (`.z-ai-config`, deux gardes de la carte de dépendances) identiques sur le HEAD d'avant. Servi (révision `7f2b4fd`, gestes réels) : trois lignes sans pli ; nettoyage de deux projets → « 30 versions · 10.5 MB », « 0.6 MB », « Undo done. » puis tout rendu ; quatre suppressions → « Conversations — None yet », porte « No conversations yet » ; choisir une conversation ne compte pas ; moteur éteint : Clean up et Delete gris et sourds, Export vif ; First startup et Empty : « No documents yet », « No conversations yet » ; loupe « Storage » → Generated documents, « Clean up » → quatre résultats (Recoverable by cleaning up et les trois projets), « Revoke » → Public links, « telemetry » et « Preferences » → rien, « Diagnostics » → la seule ligne Diagnostic d'Hermes › Engine steps (la vraie) ; 375 × 812 : débord 0, aucune valeur coupée ; couverture donnees 9/9, total 272/262, 0 erreur console.

### Laissé pour décision

Une liste de liens publics (demande une source côté service : aujourd'hui un lien se gère depuis l'en-tête d'une conversation) ; export, import et remise à zéro des préférences (aucun geste réel) ; une phrase de vie privée vraie (ce que l'application garde, où, combien de temps — décision de l'utilisatrice) ; à aligner au report : la palette réelle de l'application écrit encore « Maj+Ctrl+O » (§61).

## 63. Section System — critique et première fournée : un état et un bouton par état, rien de faux (23/12, 373)

Critique de la dernière section du rail (23/12 à 2 h 15, texte seul, six défauts, cinq manques) puis « go ». Ce qui tenait : tout en anglais ; les deux plis portaient leur état et le rail disait « action required » comme le vrai ; la vérification automatique des mises à jour du moteur était bien dans Hermes › Engine, pas ici. Ce qui ne tenait pas : « Installed version 1.4.2 » — l'application ne montre jamais sa version, le chiffre était inventé ; « Update » donnait « Installed » pendant que la version, le pli, le rail et « Update history » contredisaient le geste ; « Automatic check » et « Check frequency » n'ont aucune source (la vérification des 6 h est celle du moteur) ; « Update history » et ses trois versions datées n'ont aucune source ; « Last startup » portait trois lignes inventées (Interface, deux « 4/4 », Key files) et ni la pastille, ni les sept contrôles réels du lanceur, ni son verdict ; la loupe ne trouvait ni « Check now », ni « Reload », ni « Disk space », ni « Git ».

### Décisions

- **Un réglage sans source ne se dessine pas** (§60 à §62) : « Installed version », « Automatic check », « Check frequency », « Update history » et son écran se retirent. L'arbre v4 garde « App updates » comme la carte Application ; un journal de versions reste un chantier (source à créer).
- **La carte Application est celle de l'application** (`system-section.tsx`) : la pastille d'état comme valeur du pli — « Update available », « Update installed », « Up to date » — et UN bouton par état : « Update » (sa note est la phrase de la vraie carte, mot pour mot : le petit programme « Hermes Web » prend la requête en 15 secondes, met à jour, redémarre ; les fichiers modifiés partent dans une sauvegarde datée), puis « Reload the page », puis « Last check » et « Check now ». Après « Update » : « Update installed — done at 09:12. Reload the page to see the new version. Your conversations and settings are untouched. » Après « Reload » : « Up to date », « Last check — Today at 09:12. Your version is the latest. » Premier démarrage : « Up to date » d'emblée.
- **L'exception d'un pli se déduit de l'état** (`ExceptionDerivee`) : l'orange ne reste que sur les deux états qui attendent un geste ; « Up to date » redevient gris.
- **La carte Last startup est celle du lanceur** (`sante-card.tsx`, `desktop/runtime/sante.json`) : « All on · today at 09:10 », la note « What the launcher checked before turning anything on — the same list as in its window. », les sept contrôles un par ligne (Git (in the folder) 2.51.0, Portable Python (in the folder) 3.14.3, pip (in the portable), Interface runtime (bun), Gateway (caddy), Write permission on the folder, Disk space 355.6 GB free) et le verdict (Hermes agent certified, Checks responding 4/4). Le lanceur écrit ces noms en français : la maquette les traduit, le report les fera écrire en anglais.
- **Rien ne se grise en « Engine off »** : la mise à jour passe par le service et le lanceur, pas par le moteur. L'état « Check failed — The service didn't respond (8 s) » de la vraie carte reste à bâtir.
- **Les mots réels se cherchent** : « Updating », « All on », « In progress », « Interrupted », « Startup stopped » en alias ; « Check now » et « Reload the page » sont des lignes conditionnelles — cachées au repos, elles n'entrent pas dans la loupe (règle générale).

### Preuves

Code : tsc ×3 0, eslint 0, cliquet OK — Pli 2 → 3, fonctions nouvelles ≤ 3, rien d'autre ne bouge ; index systeme 22 → 12 cibles, total 272 → 262. Servi (révision `a69aa01`, gestes réels) : « Update » → « Reload the page », pli « Update installed » en orange ; « Reload » → « Up to date » en gris, « Last check — Today at 09:12. Your version is the latest. », « Check now » ; « Check now » → « Just now » ; aucun « settings changed » (ce ne sont pas des réglages) ; premier démarrage « Up to date » ; moteur éteint : « Update » vif, aucun bandeau ; loupe « Git », « Disk space », « All on », « Interrupted », « Startup stopped » trouvés, « Installed version » ne rend plus que celle du moteur, « Update history », « Automatic check », « Key files » → rien ; 375 × 812 : débord 0, la note de « Update » se replie sur trois lignes, rien n'est coupé ; couverture systeme 12/12, total 262/252, 0 erreur console.

### Laissé pour décision

Le fil en direct d'une mise à jour (les jalons, « The connection drops and comes back — this is expected during the restart. », « No news for 30 seconds… ») : une séquence chronométrée ; l'état « Interrupted » du dernier démarrage (« Startup stopped here: … » : un échantillon de démarrage en échec, ou un cinquième état d'aperçu) ; l'état « Check failed » quand le service ne répond pas ; un journal de versions (source à créer) ; le numéro de version de l'application (non montré aujourd'hui) ; le badge du rail est un échantillon fixe (il reste après « Reload », comme ceux de Skills et Providers) ; au report, les noms des contrôles écrits en français par le lanceur.

## 64. Le fil en direct d'une mise à jour — quatre étapes et des phrases horodatées, de la demande au verdict (23/12, 375)

Demande de l'utilisatrice (23/12, 2 h 40) : « dans System, j'aurais besoin du détail de l'update ». La vraie carte (`system-section.tsx`, `fil-live.tsx`) tient une promesse — « tells you everything, live » — que la maquette ne montrait pas : une barre de quatre étapes (Request sent → Download → Install → Check) et, dessous, les phrases que le lanceur écrit dans `desktop/runtime/maj.log`, horodatées, traduites une à une (`traduireLigneApp`).

### Décisions

- **Les mots sont ceux de la vraie carte, mot pour mot.** Six phrases dans l'ordre du lanceur : « Request sent — shutting the app down gracefully (about ten seconds)… », « Looking for the new version… », « New version downloaded. », « The app code changed — rebuilding (1 to 3 minutes, the longest part)… », « Restarting the app (the connection drops for about ten seconds, that's normal)… » — avec la note « The connection drops and comes back — this is expected during the restart. » —, puis le verdict « All done — the new version is installed. Reload the page to see it. ». En pied : « The full story lives in the "Hermes Web" window — here, just the essentials, live. ». Les phrases conditionnelles (« Your local changes are set aside… ») et les incidents restent à part.
- **La maquette compresse le temps, pas les phrases** : la mise à jour réussie se rejoue en 9 secondes (0,4 s la demande, 1,6 s la recherche, 3,0 s le téléchargement, 4,6 s la reconstruction, 6,2 s le redémarrage, 8,0 s le verdict, 9,0 s la fin) ; les phrases gardent leurs durées vraies (« about ten seconds », « 1 to 3 minutes »).
- **Une séquence minutée n'entre pas dans le modèle de données** : elle se branche par `complement` — un composant dessiné à la main, rendu sous les lignes d'un groupe (`GroupeDonnee.complement`, `EtatComplement`), qui lit l'état partagé et y pose la fin de son geste (`TERMINEE`). Le reste de l'entrée en déduit : « Update » posé → pli « Updating… » ; `TERMINEE` → « Update installed » et « Reload the page » (sa note : « Done at 09:13 — your conversations and settings are untouched. ») ; « Reload » range le fil.
- **Le fil reste affiché après la fin, jusqu'au rechargement de la page** — comme la vraie carte. Quitter l'entrée en cours de fil puis y revenir : le fil rejoue depuis le début et finit (la vraie carte relit son journal).
- **Aucune couleur nouvelle** : étapes atteintes en plein, à venir estompées, barres pleines ou en trait, verdict en gras. La maquette garde la loi « l'exception, et elle seule, a une couleur » ; le vert de la vraie carte est un point de report.
- **Moteur éteint : le fil court pareil** — la mise à jour passe par le service et le lanceur, pas par le moteur.

### Preuves

Code : tsc ×3 0, eslint 0 (react-hooks/refs : l'état se lit au moment du verdict via une ref posée dans un effet, pour que les minuteurs ne redémarrent pas quand l'état change), cliquet OK — FilUpdate 9, Jalons 4, GroupesDuPli 1 → 2, etatApplication 3 → 4 ; index inchangé (262 cibles, systeme 12 : la ligne « Update » est la seule visible au repos). Servi (révision `e1cc3eb`, gestes réels) : à 1 s une phrase et Request sent allumée ; à 3 s deux phrases et Download ; à 6,6 s cinq phrases et Install, la note sous « Restarting… » ; à 9,8 s les six, Check, pli « Update installed » en orange, « Reload the page » ; « Reload » → fil rangé, « Up to date » gris, « Last check » + « Check now » ; retour sur l'entrée : toujours rangé ; sortie en cours de fil puis retour : « Updating… », le fil rejoue et finit ; moteur éteint (page neuve) : « Update » vif, le fil court, aucun bandeau ; 375 × 812 en cours de fil : débord 0, cinq lignes en 393 px ; aucun « settings changed » ; couverture systeme 12/12, total 262/252, 0 erreur console. Premier envoi : la promesse « Reload range le fil » n'était pas tenue — lu par geste, corrigé avant la livraison.

### Laissé pour décision

Les incidents du vrai fil (« The update did not complete. Nothing changed — the current app keeps working… », « GitHub can't be reached (connection?)… », « Turns out everything was already up to date… », « The rebuild did not complete — the app will start in development mode… ») : ils demandent un état d'échec dans l'aperçu ; les phrases conditionnelles (« Your local changes are set aside… ») ; le « No news for 30 seconds… » d'un fil muet ; le vert du verdict et des étapes ; le changelog de la mise à jour (ce qu'elle apporte) — source proposée : les commits entre les deux révisions, que le lanceur connaît déjà (`$before`, `$upstream`).

## 65. Le changelog de la mise à jour — ce qu'elle apporte, lu dans les commits entre les deux révisions (23/12, 377)

Suite du détail de l'update demandé le 23/12 : « le fil en direct, mais aussi le changelog ». La §63 avait retiré « Update history » et son écran de trois versions datées parce qu'aucun journal de versions n'existe. Une source existe pourtant, que personne ne lisait : le lanceur connaît la révision d'avant et celle d'après une mise à jour (`$before` et `$upstream` dans `hermes-ui.ps1`, qu'il écrit déjà dans son journal : « vérifié : branche main · dossier 7f2b4fd · dépôt … »). Les commits entre les deux SONT le changelog de cette mise à jour.

### Décisions

- **Option A, décidée par l'utilisatrice** : le changelog vient des commits entre les deux révisions — pas d'un CHANGELOG.md. Au report, le lanceur enregistre `avant` et `après` à chaque mise à jour ; l'application lit `git log` entre les deux : avant l'installation, ce qui se propose ; après, ce qui est entré.
- **La langue des sujets est une décision de report**, pas de la maquette : les sujets réels sont en français (convention du dépôt) ; la maquette en montre la traduction (les quatre envois du 23/12, 371 à 374, avec leur date réelle). Au report, soit les sujets s'écrivent en anglais, soit l'interface anglaise montre des données en français.
- **Deux portes sous la carte Application**, cachées pendant « Updating… » (le fil occupe la carte) : « What's new » — « 4 changes to install », puis « 4 changes installed today at 09:13 » ; « Update history » — « 1 update », puis « 2 updates ». Au premier démarrage, rien n'a été installé aujourd'hui : « 4 changes in this version », « 1 update ».
- **Écran « What's new in this update »** : une ligne par changement, la plus ancienne d'abord — la phrase à gauche, la date à droite. **Écran « Update history »** : chaque mise à jour que le petit programme a installée sur cette machine — « Update installed — your local changes were set aside, changes not recorded — Nov 23, 17:34 » (la seule mise à jour datée que le lanceur a gardée : `desktop/runtime/maj-sauvegarde-20261123-173402`), puis « Update installed — 4 changes, see What's new — Today at 09:13 ». Aucune autre entrée : elle serait inventée.
- **Une phrase se dit en entier** (`entier` sur une ligne) : le nom se replie au lieu d'être coupé d'une ellipse — un libellé de réglage reste d'une ligne, la phrase d'un changelog non. Les autres lignes ne changent pas.

### Preuves

Code : tsc 0, eslint 0, cliquet OK — Ligne 9 → 10 (le repli du nom), installeAujourdhui 1 ; index systeme 12 → 19 cibles, total 262 → 269. Servi (révision `31e30f4`, gestes réels) : les deux portes et les deux écrans avant l'installation, cachées pendant « Updating… », « 4 changes installed today at 09:13 » et « 2 updates » après, inchangés après « Reload » ; premier démarrage sur page neuve : « 4 changes in this version », « 1 update », une seule entrée d'historique ; les quatre phrases entières sur deux lignes à 1440, la date à droite ; 375 : débord 0 ; loupe « changelog » → « Skill change log » et « Update history », « versions », « What's new » (les quatre changements se cherchent) ; aucun « settings changed » ; couverture systeme 19/19, total 269/259, 0 erreur console. Premier envoi : les phrases étaient coupées d'une ellipse et le premier démarrage prétendait à une installation d'aujourd'hui — lus sur le servi, corrigés avant la livraison.

### Report et laissé pour décision

Au report : le lanceur écrit `avant`/`après` à chaque mise à jour (un petit fichier daté, comme ses sauvegardes) ; l'application lit `git log` entre les deux ; la langue des sujets se décide. Laissé : les incidents du fil (§64) ; une entrée d'historique qui OUVRIRAIT ses changements (aujourd'hui l'entrée dit « see What's new » — un écran ouvert depuis un écran revient à l'entrée, pas à l'écran précédent) ; le « · » dans un nom est évité (la couverture le lit comme un diacritique).

## 66. Le panneau de mise à jour du moteur — la vraie carte moteur dans la section Hermes (23/12, 379)

« Un panneau update dans la section Hermes » : le même traitement que System (§63–§65), pour le moteur. L'application garde son panneau dans System ; le moteur a le sien dans Hermes › Engine › « Engine update », qui remplaçait un écran de trois lignes (« Installed version », « Previous version », « Roll back ») dont les versions étaient périmées et le bouton inventé.

### Source

- La vraie carte : `src/components/settings/agent-motor-card.tsx` (`AgentMotorEnTete`, `FilEntete`, `ActionsEntete`, `ApercuNotes`) et son fil `fil-live.tsx` (`traduireLigneMotor`). Le service : `mini-services/hermes-chat/agent-motor.ts` — version installée par `hermes --version`, version publiée par `releases/latest` de GitHub, mise à jour par `hermes update --backup`, retour arrière par la procédure officielle, journal `db/agent-motor.log`.
- Les valeurs réelles, lues le 23/12 : installée **0.23.6** (23/09) ; publiée **1.0.8** (19/12), 29 lignes de notes. La sauvegarde d'avant mise à jour a pris **14 minutes** sur cette machine le 23/11 (1,9 Go), puis la mise à jour a été refusée (Hermes tournait ailleurs).

### Décisions

- **Une pastille, une phrase, un ou deux boutons** — ceux de la vraie carte, dans son ordre : moteur éteint → « Reconnecting » (« The Hermes program can't be reached anymore. Nothing is lost — reconnection is automatic. ») ; opération → « Updating… » / « Rolling back… » ; version publiée → « Update available » (« Hermes 1.0.8 is available (you have 0.23.6). The current version is set aside before any change: the rollback will stay possible. ») + « Update Hermes » ; sinon « Up to date » (« Version 1.0.8, checked today at 09:37. The previous version (0.23.6) stays in reserve: roll back if needed. »). « Check again » partout au repos (« Checking… », note « Check started ») ; pendant l'opération, aucun bouton.
- **« roll back » est le lien de la phrase**, pas un bouton : la vraie carte ne montre « Roll back to the previous version » qu'après un contrôle échoué (scénario problème, laissé avec les incidents). L'ancien bouton au repos était inventé — retiré.
- **« What's new in Hermes Agent v1.0.8 » : les notes réelles**, comme la vraie carte les montre — corps brut coupé à 4 000 signes, lignes vides retirées : trois lignes, « Full list (+26) », « Collapse the list », « View on GitHub → » vers la release. Masquées pendant l'opération et une fois à jour. Le Markdown brut (`# Hermes Agent v1.0.8`, `**Release Date:**`) est ce que la vraie carte fait : un défaut de l'application à corriger au report, pas de la maquette.
- **Le fil rejoue l'opération en 9 s**, phrases de `traduireLigneMotor` mot pour mot. Mise à jour — Request sent → Backup → Update → Check : « Update requested — the current version is set aside first (full backup). », la commande « $ hermes update --backup » (discrète, comme dans la vraie), « Shutting Hermes down gracefully (its work is saved)… » avec la note de durée réelle (« The backup is the longest part: 14 minutes on this machine (1.9 GB, Nov 23) — replayed here in seconds. »), « Hermes installed the new version — checking the link now (up to 2 minutes)… », « Check passed — the app is talking to Hermes. » Retour arrière — Request sent → Stop → Restore files → Check : « Rollback requested — Hermes's official procedure, step by step. », « Shutting Hermes down gracefully… », « Restoring the previous version's files… », « Relaunch Hermes as usual — the check will follow on its own (up to 2 minutes). », « The rollback is done — Hermes is back on the previous version. »
- **La fin d'un fil écrit l'état** : mise à jour → version 1.0.8 installée, 0.23.6 en réserve, « checked today at 09:37 » ; retour → 0.23.6 revient, 1.0.8 en réserve, « Update available » de nouveau. « Check again » avance l'heure d'une minute (09:38, 09:39…) : l'horloge de l'aperçu ne recule pas. La porte du pli suit (« Update available » → « Updating… » → « Up to date » → « Rolling back… »), « Engine version » aussi.
- **Moteur éteint** : la carte dit « Reconnecting » (priorité de `libelleEtat`), « Update Hermes » reste possible — c'est le service qui mène la mise à jour, pas le moteur — et la carte reste « Reconnecting » après.
- La barre des étapes se partage : `Jalons` s'exporte de `fil-update.tsx` et prend ses étapes.

### Preuves

Code : tsc 0, eslint 0, cliquet OK (EcranMajMoteur 3 → 1 ; 11 feuilles nouvelles, max CC 7) ; index Hermes 96 → 97, total 269 → 270. Servi (révision `f64393e`, gestes réels) : repos (pastille, phrase, deux boutons, trois lignes tronquées comme la vraie carte, lien GitHub réel) ; « Full list (+26) » → 29 lignes, « Collapse the list » → 3 ; « Update Hermes » → fil à +1 s (deux phrases), +3 s (trois, la note de durée), +7 s (cinq, le verdict), fin à +10 s → « Up to date », porte « Up to date », « Engine version 1.0.8 » ; « Check again » → « Checking… », note « Check started », 09:38 ; « roll back » → son fil, puis « Update available », « Engine version 0.23.6 » ; moteur éteint (posé depuis Skills, puis Hermes) → « Reconnecting », la mise à jour tourne quand même ; 375 : débord 0 ; captures lues (repos, fil, à jour, reconnexion, 375) ; couverture Hermes 97/97, total 270/260, 0 erreur console.

### Report et laissé pour décision

Au report : la carte moteur réelle n'a pas à changer — la maquette la reproduit ; à corriger côté application : le Markdown brut des notes de version (rendre les lignes, ou les couper proprement), et le bouton « Roll back » de l'ancien écran n'existait pas. Laissé : le scénario problème (« Hermes isn't responding », « Roll back to the previous version »), le refus « .pyd locked » vécu le 23/11 (« Hermes is running: the official program refuses to update while it runs… », « Force update ») ; les étapes d'Historique du pli (« Engine steps ») montrent encore des exemples (v0.21.0) ; le bouton « Update Hermes » pendant une demande (« Requesting… »).

### Retouche (381) — « pas fou le design » : une tête, la version en grand, les notes propres

Le soir même, l'utilisatrice : « pas fou le design pour engine update ». Le relevé sur le servi, aux mesures : deux titres empilés (« Engine update » 19 px, puis « Hermes » 14 px gras et sa pastille 11 px) ; le fait versionné écrit comme une note de bas de page — 12,5 px gris, tassé sur 334 px par les boutons, trois lignes ; deux largeurs qui ne s'alignaient pas (tête 334 px, notes 520 px, écran 582 px) ; les notes en Markdown brut, le titre de la release répété dans son propre bloc (« · # Hermes Agent v1.0.8 »), « **Release Date:** » et ses astérisques, le seul résumé utile coupé d'une ellipse ; 322 px occupés sur 900. Aucun point focal.

**Décision — sur place, avec les composants existants.** (Alternative citée et écartée : calquer la carte « Application » de System — pastille dans le pli, phrase, un bouton, portes — pour que les deux mises à jour se ressemblent ; plus lourd, il aurait changé la structure de l'entrée Hermes.)

1. **Une seule tête.** La pastille d'état (13 px, un point et un mot) et les boutons « Update Hermes » / « Check again » (taille normale) sur une ligne, aux deux bouts. La ligne « Hermes » disparaît : l'écran s'appelle déjà « Engine update ».
2. **Le fait versionné en tête d'affiche.** « 0.23.6 → 1.0.8 » en 24 px, chiffres alignés (`VersionsMoteur`). Pendant le retour arrière : « 1.0.8 → 0.23.6 ». À jour : la version seule. La phrase de la vraie carte suit sur toute la largeur (une ligne au lieu de trois) et perd sa première partie — « Hermes 1.0.8 is available (you have 0.23.6). » — que le titre porte désormais.
3. **Les notes dites proprement.** « What's new in 1.0.8 » et, à droite du titre, « Released December 19, 2026 » ; le résumé ENTIER (il se replie, il ne se coupe plus) ; « Full list (+23) » ouvre la suite sans marques Markdown (un titre perd son « # », un gras ses astérisques, un lien son adresse, une ligne de tableau devient « cellule — cellule » ; les commentaires HTML, les lignes de séparation et « [!NOTE] » tombent) ; « View on GitHub → » à côté. Même largeur que la tête.
4. **Pendant l'opération**, le fil prend la place des notes ; la tête garde « Updating… » / « Rolling back… » et le titre versionné reste.

**Exigence de report (nouvelle) :** rendre les notes de version — `sansMarkdown` est la maquette de ce rendu ; aujourd'hui la vraie carte montre le corps brut coupé à 4 000 signes. Les mots, les états et le fil de la vraie carte ne changent pas.

**Preuves (révision `257aba3`).** Mesures : pastille 13 px/600, versions 24 px/600 sur 582 px, phrase 13 px sur 582 px, notes 582 px, boutons 36 px. Gestes : « Full list » → 23 lignes propres (« Desktop downloads », « Platform — Installer », « macOS · Apple Silicon — Download ») et retour ; « Update Hermes » → fil, fin « Up to date », « 1.0.8 », phrase du retour arrière ; « Check again » → « Checking… » ; « roll back » → « 1.0.8 → 0.23.6 », puis « Update available » et « Engine version 0.23.6 » ; moteur éteint → « Reconnecting » ; 375 : débord 0, pastille au-dessus des boutons, titre sur une ligne, notes 275 px ; captures lues (repos, liste, fil, à jour, reconnexion, 375) ; couverture Hermes 97/97, System 19/19, total 270/260, 0 erreur console. tsc 0, eslint 0, cliquet OK (4 feuilles nouvelles, max CC 5).

## 67. Data & Privacy — la liste des documents générés, par projet, avec la corbeille à l'unité (23/12, 383)

« La liste des fichiers générés dans chaque projet, et la possibilité de les supprimer à l'unité » — plus « revois le design ».

### Source et constat

- La vraie page : `src/components/settings/storage-section.tsx` (« Storage ») — un groupe par projet (le hors-projet s'appelle « No project »), un en-tête « N documents · taille » avec « Clean up », une rangée par version (sigle du type, nom, « v1 » verte quand c'est la dernière, taille · date, corbeille), l'annulation de 7 secondes (`STORAGE_UNDO_MS`), les bandeaux « "nom" (v1) deleted — X freed — undo is available for 7 seconds. », « ✓ N files deleted · X freed (measured) », « Nothing to clean up in "projet" », « No versions — this project was fully cleaned up. ».
- La maquette ne montrait AUCUN fichier : trois lignes de synthèse fictives (« Hermes projects », « Showcase site », « Sales tracking », 38 versions · 12 MB) et un « Clean up » chacune. Données réelles de cette installation, lues le 23/12 dans `db/hermes-chat.sqlite` : trois fichiers HTML du 29/11/2026, hors projet — invaders-neon.html (20 730 o), compteur-clics.html (1 402 o), 2048-neon.html (17 548 o) — et un projet (« __ANTOINE BOUGANNE - Tiktok Organique »), sans fichier.

### Décisions

- **Les vrais fichiers, rien d'autre.** `documents-generes.ts` porte ce que la base contient ; les trois projets imaginaires tombent. L'inventaire (« Inventory », la ligne du pli) suit les gestes : « 3 documents · 38.8 KB », puis « 2 documents · 18.5 KB ».
- **Un bloc par projet, comme la vraie page** (`liste-documents.tsx`, un `complement` du groupe d'écran) : en-tête déroulant (« No project — 3 documents · 38.8 KB ») et « Clean up » à droite ; déroulé, une rangée par version : sigle « HTML », nom, « v1 » verte quand c'est la dernière version de son nom, taille · date, corbeille (grise, rouge au survol, « Delete nom vN »). Un projet vide depuis le début ne se liste pas — la vraie page non plus ; un projet vidé par un geste garde son en-tête et dit « No versions — this project was fully cleaned up. »
- **La conversation sous le nom** — l'ajout du dessin : « from “cree un petit jeu” », pour savoir d'où vient un fichier. La vraie page ne le dit pas ; à reprendre au report.
- **La suppression à l'unité** : la rangée part, l'inventaire suit, une barre sous la liste dit « "invaders-neon.html" (v1) deleted — 20.2 KB freed — undo is available for 7 seconds. » avec « Undo » ; la fenêtre ferme à 7 secondes, le geste est définitif.
- **« Clean up » reste par projet** : « Nothing to clean up in "No project" » quand tout est en dernière version (le cas réel aujourd'hui : tout est en v1) ; sinon « ✓ N files deleted · X freed (measured) » et Undo. « Recoverable by cleaning up » ne se montre que s'il y a quelque chose à récupérer.
- **La phrase du haut dit la suppression à l'unité** : « Every file your conversations generated, grouped by project. Delete one file, or clean up a project's outdated versions — every deletion can be undone for 7 seconds. » La vraie page ne parle que du nettoyage et des épingles : à reprendre au report.
- **Les tailles en anglais** (« 20.2 KB », « 38.8 KB »). La vraie page écrit encore « Ko »/« Mo » (`formatArtifactBytes`) : à corriger au report.
- **Étroit (375)** : le compte quitte l'en-tête (il reste dans le nom accessible), la taille et la date passent sous le nom — les noms restent entiers.
- **Non dessiné** : la recherche, le tri et le filtre par type de la vraie page (trois fichiers) ; les épingles (aucune dans la base). Ils restent dans l'application.

### Preuves

Code : tsc 0, eslint 0, cliquet OK (20 feuilles nouvelles, max CC 9 ; `groupesFiltres` 5 → 4) ; index 270 → 266, Hermes 97. Servi (révision `906fa0e`, gestes réels) : ligne du pli « Generated documents — 3 documents · 38.8 KB » ; l'écran : la phrase, « Inventory — 3 documents · 38.8 KB », la carte « No project » et ses trois rangées ; corbeille d'invaders → « 2 documents · 18.5 KB », la barre ; « Undo » → retour à 3 ; corbeille de compteur puis 7,6 s → barre fermée, « 2 documents · 37.4 KB » ; « Clean up » → « Nothing to clean up in "No project" » ; repli (0 rangée) et déroulé (3) ; les trois corbeilles → en-tête gardé, « No versions — this project was fully cleaned up. », « No documents yet » ; « Undo » → « 1 document · 17.1 KB » ; premier démarrage → « No documents yet », sans liste ; 375 : débord 0, noms entiers, taille · date sous le nom ; captures lues (entrée, écran, suppression, vide, 375) ; couverture Data & Privacy 5/5, Hermes 97/97, total 266/256, 0 erreur console.

## 68. Tools & extensions — l'entrée rouverte : ce que Hermes sait faire, les dépôts et serveurs ajoutés, et les réglages du moteur (24/12, 387)

« Connecteurs, serveurs MCP, extensions : retirés de la maquette au lot 281 (“ça vit dans Outils et extensions”) — mais le panneau réel a une entrée “Tools & extensions” (nom ou adresse GitHub) et le moteur a mcp, mcp_servers, plugins, hooks. Au report, l'entrée disparaît. » — critique du 23/12, premier chantier « à part » (ordre 1→7) ; décision : la rouvrir avant le report.

### Source et constat

- La vraie entrée : `src/components/settings/outils-extensions-section.tsx` (id « outils », icône Wrench, « Tools & extensions ») — une phrase, un champ « un nom ou une adresse » qui trouve et installe, la liste « Added repositories & servers » (une rangée par extension : nom, description · « imported repository » ou « added server » · version ou canal, pastille « N available », interrupteur, puis « Update », « Check », « Pin »/« Unpin », « Remove », « Latest changes »), « What Hermes can do » (Web search — Ready ou No key ; Image analysis — Depends on the model ; Voice — Present) et la carte Skills. Le geste prend effet au redémarrage ; « Remove » demande confirmation.
- L'état réel de l'app le 24/12 : `db/hermes-chat.sqlite`, table des extensions, 0 ligne ; `data/config.yaml` sans `mcp`, `plugins`, `hooks` — tout au défaut du moteur.
- Le moteur (le clone `hermes-agent/` de l'app, `hermes_cli/config_defaults.py` et hooks.md) : `mcp_discovery_timeout` 1,5 s, `mcp.discovery_concurrency` 4 ; `plugins.auto_update_check_hours` 24, `auto_apply` faux, `isolation` in_process, `clone_timeout_seconds` 300, `load_timeout_seconds` 10, `hook_callback_timeout` 30 ; `hooks` (un événement de `VALID_HOOKS` — 48 noms — vers une commande, marqueur et délai facultatifs) et `hooks_auto_accept` faux : le premier lancement d'une commande nouvelle demande consentement.
- Deux clés ne se dessinent pas, chacune pour une raison lue dans le code : `mcp.auto_reload_on_config_change` n'est lue que par `hermes info` dans ce moteur ; `mcp_single_query_discovery_timeout` sert la requête seule du CLI, jamais l'app.

### Décisions

- **Une entrée à plat, dixième du rail, après Providers** — la place de la vraie. En haut, le titre qui ouvre l'écran des dépôts et serveurs ajoutés ; les réglages du moteur restent fermés en bas.
- **Ce que Hermes sait faire se lit en liens (387, retiré au 389, remis au 393)** : le bloc « What Hermes can do » du panneau réel est dessiné en tête de l'entrée, de la classe d'un titre de pli ; ses quatre lignes sont des LIENS vers l'entrée où le réglage vit — « Web search » et « Image analysis » vers Hermes › Capabilities, la voix vers Conversations › Voice, « Skills » vers son entrée — jamais un réglage répété (§14). Dessiné au lot 387 par quatre lignes qui ouvraient un écran ou ne menaient nulle part, retiré au 389 sur la remarque « tu as encore déplacé des paramètres Hermes hors de la section Hermes ! », remis en liens au 393 sur la demande de l'utilisatrice (détail ci-dessous).
- **Le titre qui ouvre un écran a la classe d'un pli fermé (retouche 391)** : « Add a repository or server » se lit comme « MCP servers », « Plugins », « Hooks » — même graisse, même rangée, valeur à droite (rien au repos, « N tools added » après le geste), la flèche › au lieu du chevron. L'étiquette « Repositories & servers » ne se montre plus dans l'entrée : elle reste le titre de l'écran. Demande de l'utilisatrice : « je veux “add repository or server” meme classe titre que “mcp server” ».
- **La liste est vraie : vide au repos.** Aucun exemple inventé : « No repository or server yet — paste an address in the field above. » ; le titre qui ouvre l'écran dit « N tools added » après le geste.
- **Le geste décide la fiche** : une adresse (https, hôte:port) est un serveur ; un dépôt (owner/repo, github.com/…) un dépôt importé ; un nom nu est un fournisseur dont la page attend dans Providers (le toast réel). Trois fiches : « Repository » (Enabled, Pin to this version, Check — « Nothing to report », « "Check" pulls the latest repository changes. »), « Server » (Enabled), « Waiting in Providers » (Open its page). « Remove » retire la ligne et dit : « Removed — no longer loaded on the next restart. This can't be undone. »
- **Modèle** : une ligne « ajout » peut donner une fiche aux éléments qu'elle ajoute (`fiche: { ecran, cle }`) ; la clé d'état retient lequel est ouvert. Le composant neuf `ElementAjoute` ouvre la fiche — `LigneAjout` garde son compte.
- **Les clés du moteur aux défauts, leur nom en alias de la loupe** (jamais affiché). Effets : « in the next conversation » pour la découverte MCP, « on engine restart » pour les plugins, « in the next session » pour le délai des hooks de plugin.
- **Hooks** : un réglage (accept new hook commands without asking — off) et un écran « Event hooks » : l'événement parmi les 48, la commande, « Asks before the first run ».
- **Sous « Engine off »**, l'entrée attend comme Modes : portes et réglages gris et sourds.

### Preuves

Code : tsc 0, eslint 0 ; rien n'a grossi (66 fonctions dans `page.tsx`, une nouvelle ; `LigneAjout` 49 lignes, CC 8) ; index (bun) 356 → 385 cibles (Hermes 97, entrées 198 dont outils 29), ancres Hermes absentes 0. Servi (`1c2a2ae`, gestes réels, 1440 × 900) : le rail à dix entrées, « Tools & extensions » après Providers ; au repos : un titre sans valeur puis trois plis fermés (retouche 389 : le bloc « What Hermes can do » du 387 n'est plus dessiné ; retouche 391 : ce titre a pris la classe d'un pli fermé, l'étiquette « Repositories & servers » ne se montre plus) (« MCP servers 2 settings », « Plugins 6 settings », « Hooks 1 setting »). « github.com/nousresearch/hermes-agent » + Add → la ligne « … Added », la note « Pending — 1 setting applied on engine restart » ; clic → « Repository » ; Pin → « Pinned », Check → « Nothing to report », Enabled → « — changed ». « https://mcp.example.com/sse » → « Server » ; « tavily » → « Waiting in Providers », Remove → la liste à 2, la porte « 2 tools added ». « Web search » ouvre l'écran d'Hermes, « ‹ Tools & extensions » revient. Compteur MCP 1,5 → 2,5 « — changed », « in the next conversation » ; choix « In a separate host ». « Event hooks » : 48 options, « python notify.py » → « Asks before the first run », la porte « 1 hook added ». Loupe : « timeout » 8 résultats (TOOLS & EXTENSIONS : Clone, Load, Plugin hook timeout), « hooks » 4, « pin » 2 (TOOLS & EXTENSIONS en tête). 375 : l'entrée se choisit dans le menu du rail, aucun débordement, noms entiers. « Engine off » : les cinq lignes grasses. Couverture : total 381/363, outils 25/17 après la retouche 389 (385/367 et 29/21 au 387 ; les 8 autres vivent dans les trois fiches, vues par le geste), Hermes 97/97, Providers 71/71, 0 erreur console.

### Reste

- Le titre d'une entrée n'est pas une cible de la loupe : « tools », « extensions », « appearance » ne trouvent rien (règle générale, antérieure à ce lot).
- Les renvois disent « missing add-on » et n'emportent pas (point ouvert depuis 385). « Check » ne se grise pas quand la version est épinglée ; « Latest changes » n'a pas d'écran (aucun commit réel à montrer).
- La liste des hooks ne range pas par événement (la config du moteur, si) ; un hook de dossier (`hooks/<nom>/HOOK.yaml`, la passerelle) n'est pas dessiné.
- « UPLOAD » reste l'étiquette de la famille Skills / Providers / Tools & extensions (chantier 6).
- Au report : la phrase du haut de la vraie entrée, la pastille « N available », « Latest changes » ; le bloc « What Hermes can do » du panneau réel reste, en liens depuis le 393 : au report, ses lignes deviennent des liens vers la maison de chaque réglage.

### Retouche (389) — « une seule maison » : le bloc « What Hermes can do » quitte l'entrée

- **Remarque** (24/12) : « tu as encore déplacé des paramètres Hermes hors de la section Hermes ! »
- **Cause** : le lot 387 a recopié le panneau réel, qui montre ce bloc dans son entrée Outils, sans passer ses quatre lignes au test de la maison (§14 ; loi « une action, un seul endroit »). Web search et Image analysis se règlent dans Hermes › Capabilities (`h-capabilities-recherche-web`, `h-capabilities-analyse-d-images`), la dictée et la lecture dans Conversations › Voice (« Voice dictation », « Automatic read-aloud » — le 389 avait écrit « Appearance » : erreur de lieu, corrigée au 394), Skills a son entrée. Les renvois « missing add-on » mesurés au 387 étaient le symptôme d'un renvoi qui ne naviguait pas — lus à tort comme un doublon (393) : une ligne qui annonce une autre maison sans y mener est un défaut ; un lien qui y mène n'est pas un doublon.
- **Effet** : l'entrée ouvre sur « Add a repository or server », puis les trois plis fermés. Rien ne change dans Hermes ni dans Appearance.
- **Ce qui reste, et pourquoi** : « MCP servers », « Plugins », « Hooks » — l'arborescence v4 les range dans la famille Ajouts (« MCP servers, Plugins & extensions », « Hooks d'événements »). Le choix reste ouvert : l'utilisatrice peut les demander dans Hermes.
- **Preuves** (`4465dd3`, gestes réels) : au repos une ligne, étiquette « REPOSITORIES & SERVERS », plus aucune occurrence de « What Hermes can do » ; Hermes › Capabilities garde « Web search — Search & read pages » et « Image analysis » ; loupe « image analysis » 1 résultat sous HERMES, « web search » 3 (HERMES, PROVIDERS), « voice » 21 (CONVERSATIONS, MODES, SKILLS) — rien sous TOOLS & EXTENSIONS ; l'ajout, la fiche « Repository » et ses commandes passent encore ; 375 : débord 0 ; couverture 381/363, outils 25/17, Hermes 97/97, 0 erreur console.
- **Corrigé depuis (393)** : le bloc est revenu, en liens ; la voix vit dans Conversations › Voice, pas dans Appearance. Voir la retouche 393.
- **Dette** : le type de ligne `renvoi` n'a plus d'usage dans les données (il n'en avait pas avant 387) — à retirer ou à réemployer au chantier des renvois.

### Retouche (391) — « même classe titre » : la ligne qui ouvre l'écran devient un titre de pli

- **Demande** (24/12) : « je veux “add repository or server” meme classe titre que “mcp server” ».
- **Constat** : le 387 avait posé l'ouverture de la liste en ligne simple sous l'étiquette « Repositories & servers » — deux titres empilés au-dessus d'une ligne, à côté de trois titres de plis : quatre objets de rangs différents dans une même entrée.
- **Effet** : l'entrée montre quatre titres du même rang et du même style, le premier avec la flèche ›. Rien ne change à l'écran « Repositories & servers », ni dans Hermes.
- **Modèle** : dans une entrée à plat, un pli peut ouvrir un écran (`ecran`, `groupes` vides). `PliPorte` pose la classe d'un pli fermé (`CLASSE_TITRE_PLI`, partagée avec `Pli`), `CorpsTitrePli` porte le titre et la valeur des deux ; l'ancre du pli porte sur la boîte, l'id de porte sur le bouton. La loupe en fait une cible visible et garde le passage de l'écran.
- **Preuves** (`956b1a5`, gestes réels) : les quatre titres ont même graisse (500), même corps (14 px), même rangée (44 px), mêmes classes ; flèche › sur le premier, chevron sur les trois autres ; clic sur le titre → écran « Repositories & servers » ; retour → focus rendu au titre, « 1 tool added » ; loupe « add » → « Add · Add a repository or server · Repositories & servers » ouvre l'écran ; « repository or server » → 1 résultat, teinte d'arrivée sur le titre, effacée à 2 s ; à 375 px, entrée choisie par le menu déroulant, les quatre titres sans débord ; « Engine off » : titre gris et sourd ; Hermes › Capabilities inchangé ; General garde ses étiquettes ; couverture 381/363 (outils 25/17, 0 absent, 0 divergent), 0 erreur console.
- **Reste** : les trois fiches d'élément ajouté n'ont pas d'ancre au repos (elles se prouvent par le geste). Toute entrée à plat qui ouvre un écran par une ligne seule recevra le même traitement.
- **Idée notée** (point 1 du même message) : des raccourcis vers les outils de Hermes dans « Tools & extensions » — de simples liens, jamais un réglage répété (§14). C'était la demande elle-même : dessiné au 393 (ci-dessous). Le chantier « Tool access » (la liste des groupes d'outils du moteur dans Hermes › Capabilities) est une autre idée, annoncée sans être demandée — elle attend.

### Retouche (393) — « remets les avec des crosslink vers section hermes pour réglages » : le bloc revient en liens

- **Remarque** (24/12, après l'annonce d'un chantier « Tool access » et d'une liste de groupes d'outils) : « putain tu n'ecoute pas ce que je te dis. on parlait de l'onglet tool and extension. au depart, tu y avais mis des parametres hermes. remets les avec des crosslink vers section hermes pour reglages ».
- **Cause** : deux fautes de lecture. (1) Au 389, « tu as encore déplacé des paramètres Hermes hors de la section Hermes » a été lue comme « retire le bloc » : la réponse attendue était « garde-le, en liens ». (2) Le point 1 du même message (« après, dans tools, on pourrait ajouter des raccourcis vers les tools hermes ») a été lu comme un chantier neuf et annoncé comme tel : il parlait de l'onglet en cours. Un « a » reçu en réponse a été pris pour un choix d'option.
- **Effet** : « Tools & extensions » ouvre sur « What Hermes can do — 4 links », titre de tête de liste, de la classe d'un titre de pli ; dessous, quatre lignes — « Web search », « Image analysis », « Voice — dictation and read-aloud », « Skills » — chacune avec sa place en gris à droite (« Hermes › Capabilities », « Conversations › Voice », « Skills ») et la flèche ↗. Un clic ouvre l'entrée du réglage, déplie son groupe et éclaire sa ligne. Aucun interrupteur, aucune valeur de réglage : le lien ne répète rien. « Add a repository or server », « MCP servers », « Plugins », « Hooks » suivent, inchangés (391).
- **Modèle** : un renvoi porte sa cible — `kind: "renvoi"` avec `cible` (la place, en mots), `entree` et `ancre` (`CibleRenvoi`, `donnees-types.ts`) ; `vers(ligne, cible)` (`page.tsx`) cherche l'ancre dans l'index de la recherche et voyage (`useAllerA`), sinon ouvre l'entrée seule ; plus de note « missing add-on ». Un pli à plat peut poser son titre en tête de liste (`PliDonnee.entete`, `enTeteDe`, prop `entete` de `Liste`) : de la classe d'un titre de pli, même graisse que « MCP servers », sans étiquette en capitales. Un lien n'attend pas le moteur : `case "renvoi"` ne passe plus `inerte`.
- **Preuves** (`50fa167`, gestes réels, onglet caché) : titre « What Hermes can do 4 links » (DIV, graisse 500, 14 px, 44 px de haut) ; les quatre liens sont des boutons actifs, flèche `arrow-up-right` ; clic « Web search » → Hermes, « Capabilities » déplié, « Web search — Search & read pages » éclairé et sous le curseur, l'éclat s'éteint en une seconde ; « Image analysis » → même groupe, sa ligne ; « Voice » → Conversations, groupe « Voice » déplié, son titre éclairé ; « Skills » → l'entrée Skills ; Entrée au clavier sur « Skills » → Skills ; aucune note « missing add-on ». « Open its page » (fiche « Waiting in Providers ») → Providers ; « Service key » (Hermes › Web search) → Providers ; « Image generation » → Providers. Loupe « image analysis » → 2 résultats (Capabilities ; What Hermes can do) ; clic sur le second → la ligne de Tools, éclairée. 375 : titre 275 px, les places passent sous le nom, débord 0 ; « Engine off » : « Add a repository or server » grisé, les quatre liens actifs, clic → Hermes. Index 385 (outils 29) ; couverture 385/367, outils 29/21, 0 ancre absente ; 0 erreur console.
- **Ce qui reste** : « Open its page » ouvre Providers, pas la fiche du fournisseur. Les trois plis (MCP servers, Plugins, Hooks) : choix Hermes ou Tools toujours ouvert.
- **Corrigé depuis (395)** : une tuile arrivant d'une autre entrée s'éclaire aussi — par le lien comme par la loupe (qui allumait déjà ; mesuré, onglet caché : 0,40–1,37 s). Voir la retouche 395.

### Retouche (395) — « corrige » : le renvoi vers une tuile l'allume

- **Demande** : « corrige » — la tuile qui ne s'allumait pas en arrivant d'une autre entrée (reste noté au 393).
- **Cause** : `vers(ligne, cible)` (`page.tsx`) cherchait `cible.ancre` dans `CIBLES`, les cibles statiques (réglages d'Hermes + entrées dessinées depuis leurs données), qui ne portent pas les ancres des tuiles (`porte-providers:fiche:…`, `porte-skills:fiche:…`) : les tuiles viennent des grilles, à l'état de la page. Ancre introuvable → cible sans `ancre` → l'entrée s'ouvrait seule, sans voyage ni éclat. La loupe, elle, lit la liste cherchable et allumait déjà : l'ont fait croire en défaut deux mesures — l'onglet caché étire les minuteurs (éclat vers 0,7 s, éteint vers 1,7 s) et un sondage `js()` en boucle prend ~1 s par tour, donc rate la fenêtre.
- **Correctif** : la liste cherchable de la loupe, `ciblesCherchables(CIBLES, ORDRE_RAIL, etat)`, est calculée une fois par rendu (`cherchables`) et sert à `useRechercheReglages` comme à `vers()` : un renvoi vers une tuile la trouve comme une ligne.
- **Preuves** (`5fde108`, gestes réels) : « Service key » (écran Web search) → Providers, tuile Tavily allumée 0,69–1,59 s, clavier dessus ; loupe « tavily » depuis Hermes → 0,40–1,37 s ; lien « Web search » des Tools → ligne Hermes allumée 0,81–1,78 s ; 375 : tuile allumée 0,70–1,70 s (MutationObserver), débord −10 ; Engine off : liens actifs, « Add a repository or server » grisé ; couverture 385/367, outils 29/21 ; 0 erreur console. tsc 0, eslint 0 ; index 385 inchangé.
- **Leçon** : deux listes de cibles cohabitent — statique (`CIBLES`) et cherchable (avec tuiles) ; un renvoi qui lit la mauvaise perd son ancre sans erreur. Et un éclat court sur onglet caché se prouve par un MutationObserver sur la classe, pas par un sondage espacé.
- **Leçon** : la loi « un réglage a une maison » (§14) parle du réglage, pas de son accès. Un panneau qui PARLE d'un réglage peut en montrer le lien ; il ne le règle pas. Et une demande qui arrive sur l'onglet en cours se traite sur cet onglet : annoncer un chantier neuf en réponse est une façon de ne pas écouter.

### Retouche (401) — « que le lien envoie directement sur le panneau du paramètre » : les liens Capabilities ouvrent l'écran

- **Demande** (25/12) : « dans Tools & extensions quand je clique sur une hermes capabilities autant que le lien envoie directement sur le panneau du parametre ».
- **Constat** (`8471de0`, geste réel, 1440 × 900) : les liens « Web search » et « Image analysis » de « What Hermes can do » ouvraient Hermes, le pli « Capabilities » déplié, la ligne allumée (ancres de ligne de pli `h-capabilities-recherche-web`, `h-capabilities-analyse-d-images`, cibles sans `ecran`) ; le panneau demandait un second clic.
- **Effet** : « Web search » ouvre l'écran Web search (`recherche-web`), la ligne « Web search » en vue ; « Image analysis » ouvre l'écran Tool access (`acces-outils`), la ligne « Image analysis » en vue ; la place à droite dit la nouvelle destination (« Hermes › Web search », « Hermes › Tool access ») ; « ‹ Capabilities » ramène dans Hermes, pli Capabilities ouvert, focus au lien. « Voice — dictation and read-aloud » et « Skills » inchangés.
- **Modèle** : un renvoi qui vise un panneau vise une ancre DE l'écran — la cible trouvée dans `ciblesCherchables` porte `ecran` et `passage` : le voyage ouvre l'écran et allume la ligne. La cible « Web search » d'Hermes (`recherche-hermes.ts`) vise la ligne de l'écran (`h-recherche-web-interrupteur`, `ecran: "recherche-web"`) : la loupe y mène aussi, comme elle menait déjà à la ligne « Image analysis » de Tool access. La ligne « Web search » du pli reste une porte vers l'écran (extra informatif de la couverture).
- **Preuves** (`5296623`, gestes réels, 1440 × 900) : clic « Web search » → écran « Web search » (Web search, Read pages, Service key), `h-recherche-web-interrupteur` allumée à 0,45 s, éteinte à 1,75 s, clavier dessus ; retour « ‹ Capabilities » → Hermes, `pli-hermes:capabilities` ouvert, focus `porte-recherche-web` ; clic « Image analysis » → écran « Tool access », `h-acces-outils-vision` allumée, retour idem (`porte-acces-outils`) ; loupe « web search » → 1er résultat « Web search · Capabilities · Web search » → écran ; « Voice — dictation and read-aloud » → Conversations, pli « Voice » ouvert (inchangé) ; 375 × 812 : débord −10, titres entiers, clic réel → écran, retour « Capabilities » ; couverture 414/396 (Hermes 126/126), 0 erreur console ; tsc 0, eslint 0 ; index 414.
- **Leçon** : un renvoi « au réglage » qui s'arrête sur la ligne du pli fait faire un second clic quand le réglage vit dans un écran : viser la ligne de l'écran. La loupe suit la même règle — une cible, un seul chemin jusqu'au réglage.

## 69. Tool access — les groupes d'outils du moteur, lus et réglés dans Hermes › Capabilities (24/12, 397 ; retouche 399)

- **Demande** : chantier 2 de la critique du 23/12 (« go chantier 2 »), sur la proposition en cinq points et l'option A.
- **Décision (option A — retirée par la retouche 399, voir plus bas)** : l'écran LIT l'état, sans interrupteur. Un jeu d'outils se choisit par surface (`toolsets`, `hermes-cli` par défaut, `hermes tools`) ; le panneau réel n'a pas cet écran (aucune occurrence de `toolset` dans `src/components/settings`), et rien ne prouve que `disabled_toolsets` soit relu au démarrage : un interrupteur qui promet plus que le moteur n'applique est le défaut refusé ailleurs (règle « rien de faux à l'écran »). Option B (interrupteur simulé, grisé sous Engine off) écartée.
- **Écran** : Hermes › Capabilities garde ses lignes (Web search, Image analysis, Image generation, Browser, Terminal & files) et gagne une cinquième, « Tool access · 18 on · 7 off », qui ouvre un écran comme « Engine update ». En tête « Profile in use · hermes-cli » (devenu « Toolset in use », 415). Puis 25 groupes d'outils en 5 familles (Search & read 3, See & create 5, Act on the computer 7, Organize 5, Communicate 5) : un groupe qui a déjà son réglage montre le LIEN vers sa maison (§14) — 11 groupes ; les autres disent « On » / « Off ». En bas, deux plis fermés : « Not for this app (6) », « Profiles & toolkits (25) » (devenu « All toolsets », 415) et la note « Chosen per surface, not here. ».
- **Source des données** : `TOOLSETS` du moteur (`hermes-agent/toolsets.py`, 57 entrées : 22 jeux par surface, 3 toolkits, 32 groupes) ; `resolve_toolset("hermes-cli")` = 41 outils ; un groupe est allumé quand le jeu contient tous ses outils (18 sur 25 ; `search`, variante de `web`, est couverte par l'écran Web search). Données d'aperçu : `donnees-acces-outils.ts`, à relever de nouveau quand le moteur bouge.
- **Deux façons d'ouvrir** : `OutilsEcran.ouvrir(id)` empile un écran d'Hermes au-dessus du précédent (« ‹ Capabilities », retour au lien) ; `renvoi()` prend le voyage de la recherche (une ligne de pli, une autre entrée). Un pli DANS un écran (`PliEcran`) : `<details>` fermé au repos, titre de la classe d'un groupe fermé (§68), ancre de recherche sur la boîte.
- **Preuves** (`4c84cfa`, gestes réels) : lien « Web search » → écran Web search, retour → Tool access, focus au lien ; « Image analysis » → ligne du pli Capabilities allumée à 0,95 s, clavier dessus ; « Scheduled jobs » → pli Automation ouvert, ligne allumée ; « Subagents » → écran ; « Skills » → l'entrée Skills ; les deux plis : fermés au repos, s'ouvrent et se referment au clic, flèche à 90° ; 375 : débord −10, 26 lignes de 291 px (44 ou 52 px), rien coupé ; Engine off : 11 liens actifs ; loupe « x search » depuis Tools → écran, ligne allumée à 0,95 s ; couverture 414/396, Hermes 126/126 ; 0 erreur console.
- **Leçons** : (1) Tailwind 4 écrit `rotate-90` sur la propriété `rotate`, pas `transform` — une mesure sur `transform` fait croire que la flèche ne tourne pas ; `group-open:` n'a pas produit de règle ici, la variante arbitraire sur le pli (`[&[open]>summary>svg]:rotate-90`) oui. (2) Une maison sans ancre (l'entrée Skills) n'est pas un état : `renvoi()` ouvre l'entrée seule. (3) Le sélecteur d'état de l'aperçu n'existe que sur les deux grilles (Skills, Providers) : poser l'état depuis là, puis naviguer.
- **Retouche 399 (25/12) — l'option A est retirée.** À la question « pourquoi pas d'interrupteurs, pour Video analysis ? quid si je veux paramétrer ? », vérification dans le moteur : chaque groupe a un vrai réglage, la liste des groupes activés (`platform_toolsets.cli` ; `hermes_cli/tools_config.py`, `CONFIGURABLE_TOOLSETS` = 25 toolsets dont « Video Analysis », `video` dans `_DEFAULT_OFF_TOOLSETS`) ; elle est relue à chaque construction d'agent (`tui_gateway/agent_factory.py`, `_load_enabled_toolsets` → `load_config()` ; `_load_disabled_toolsets`) ; le contrat de l'app (`apps/shared/src/gateway-contract.openrpc.json`) porte `tools.list` (l'état par toolset) et `profiles.configure` avec `enabled_toolsets` (écriture, remplacement de la liste). La raison de l'option A (« rien ne prouve que le moteur relit le réglage ») était une hypothèse non vérifiée : règle 18 de la critique.
- **Écran (399)** : chaque groupe porte son interrupteur (On / Off) ; il écrit l'état `outils` de la page, la note du bas dit « Pending — 1 setting applied in the next conversation » et la note sous la dernière famille « Changes apply in the next conversation. ». Un groupe qui a son écran de réglages garde son lien : le nom est le bouton, l'interrupteur reste hors du lien (idiome de `LigneObjet`, 9 groupes : Web search, Voice, Terminal, Files, Skills, Scheduled jobs, Memory, Subagents ; X search, Image generation et Video generation mènent à Providers). Prérequis manquant (X search : clé xAI ; Image generation : clé ; Video analysis : modèle capable ; Video generation : fournisseur) : interrupteur éteint et grisé, la raison sous le nom, lien vers Providers quand c'est là que ça se comble. Dans Capabilities, « Image analysis » et « Browser » n'ont plus d'interrupteur : ils ouvrent Tool access et disent l'état (un réglage, une maison, §14). La ligne « Tool access · 17 on · 8 off » se déduit de l'état (17 : `image_gen` se lit éteint tant que la clé manque).
- **Preuves** (`cd0a9b9`, gestes réels) : Kanban off au clic → note du bas ; retour au pli → la ligne dit le nouvel état (Discord on → « 18 on · 7 off », To-do list off → « 16 on · 9 off ») ; interrupteur gris : le clic ne prend pas ; lien « Web search » → écran, retour → Tool access, focus au lien ; porte « Image analysis » du pli → Tool access ; X search → Providers ; loupe « video analysis » → 1 résultat, écran, ligne teintée ; 375 : débord −10, rien coupé (lignes de 44 à 74 px), interrupteur dans sa ligne, clic réel à 375 ; Engine off : 21 interrupteurs actifs (4 gris), 11 liens actifs ; couverture 414/396, Hermes 126/126 ; 0 erreur console.
- **Port réel** (au moment du panneau réel) : lire `tools.list` ; écrire par `profiles.configure` → `enabled_toolsets` (remplacement : envoyer la liste ENTIÈRE, le composite `hermes-cli` compris) ; effet à la prochaine conversation (ou rafraîchi par `_refresh_live_sessions`) ; l'état d'un prérequis vient du moteur (modèle capable, clés), pas d'un relevé.
- **Ce qui reste** : noms tranchés le 26/12 (415, §76 : « Toolset in use », « All toolsets ») ; l'état des prérequis (clés, modèle capable) reste un relevé d'aperçu : le panneau réel le lira au moteur (`tools.list`) ; l'écran montre l'état d'`hermes-cli` seul (les autres jeux, repliés, sans leur détail) ; « Open its page » (Providers) et les trois plis MCP servers / Plugins / Hooks : inchangés.

## 70. Limits — les limites de l'agent et ses sorties : un neuvième pli dans Hermes, cinq écrans (25/12, 403)

- **Demande** : chantier 3 de la critique du 23/12 (« go » du 25/12 ; option A choisie : « A »).
- **Décision (option A)** : un neuvième pli **Limits** dans l'entrée Hermes, entre Permissions et Automation, valeur au repos « No cap · warn only » ; cinq lignes-portes, un écran chacune, retour « Limits ». Option B (disperser : garde-fous → Permissions, sorties et fichiers de contexte → Capabilities, worktrees → Engine) écartée : un même sujet dans trois plis, et « Turn limit » / « Time budget » sans maison.
- **Écran** : Agent runs — Turn limit (No cap), Time budget (seconds) (Off), Warn before the cap (exemple 0.75), grisé tant que Turn limit dit No cap ; Loop guardrails — Warnings, Hard stop, Hard stop in unattended runs, puis trois plis fermés : Warn after (Same error 2 · Same tool failing 3 · No progress 2), Stop after (5 · 8 · 5), Per turn (Web searches 50 · Subagents 50 ; 0 = unlimited) ; Tool output — Output size (chars) 50 000, Read limit (lines) 2 000, Line length (chars) 2 000, File read cap (chars) 100 000 ; Context files — Context file cap (chars) Auto, Read timeout (seconds) 5 ; Worktrees — Archive dirty worktrees, Archive limit (MB) 50, Archive retention (days) 30, Size budget (GB) 0, Missing checkout records (days) 14. Chaque écran dit en note ce que le chiffre veut dire (tête et queue gardées, ≈ 12–15K tokens ; Auto suit la fenêtre du modèle : 20 000 à 500 000 ; 0 = illimité ; unattended = scheduled jobs and gateway conversations).
- **Source des données** : `hermes-agent/hermes_cli/config_defaults.py` (relevé du 25/12) : `agent.max_turns`, `agent.run_budget_seconds`, `agent.budget_warning_ratio`, `tool_loop_guardrails` (warnings_enabled, hard_stop_enabled, non_interactive_hard_stop_enabled, warn_after {exact_failure, same_tool_failure, idempotent_no_progress}, hard_stop_after, loop_caps {max_web_searches, max_subagents}), `tool_output` (max_bytes, max_lines, max_line_length), `file_read_max_chars`, `context_file_max_chars`, `context_file_read_timeout`, `worktrees` (archive_dirty, archive_max_file_mb, archive_retention_days, max_total_gb, install_state_retention_days). Défauts dans `LIMITES_PAR_DEFAUT` (`etat-hermes.ts`) ; annonces `annonceLimites`, `annonceLimitesAgent`, `annonceGardeFous`, `annonceSortie`, `annonceContexte`, `annonceWorktrees` (valeur vide = défaut du moteur : No cap, Off, Auto ; retention 0 = Kept).
- **Effet** : clés du fichier du moteur → chaque geste marque « on engine restart » (note du bas « Pending — N setting applied on engine restart »), comme Time zone ; pas de bouton Save : `changer(avecLimites(etat, { groupe: { ...g, champ } }))` puis `marquer("redemarrage", id)`.
- **Preuves** (`99e351d`, gestes réels) : pli 6e de Hermes (« Limits No cap · warn only »), cinq lignes (« Agent runs No cap », « Loop guardrails Warn only », « Tool output 50,000 chars », « Context files Auto », « Worktrees 30 days ») ; Agent runs ouvert (Turn limit, Time budget, Warn before the cap gris), Turn limit 100 → le champ Warn avant le cap passe actif, note du bas « Pending — 1 setting applied on engine restart », retour → « Limits 100 turns · warn only » et « Agent runs 100 turns » ; Loop guardrails : Warnings, Hard stop, Hard stop in unattended runs + 8 champs dans trois plis fermés (Warn after, Stop after, Per turn) ; Tool output : 50000 / 2000 / 2000 / 100000 ; Context files : vide (Auto) / 5.0 ; Worktrees : interrupteur + 50 / 30 / 0 / 14 ; loupe « archive retention » → 1 résultat, écran Worktrees, `h-limites-worktrees-retention` allumée ; 375 × 812 : débord 0, cinq lignes de 279 px, clic réel → écran, champs entiers ; couverture 440/422 (Hermes 152/152), 0 erreur console ; tsc 0 ×3, eslint 0 ; index 414 → 440 ; cliquet crapper : 0 fonction existante grossie, 15 nouvelles (CC ≤ 3).
- **Hors lot** (annoncé, sans objection) : `session.terminal_continue` (ne parle qu'à `hermes -c`), `max_live_sessions` (16), `max_concurrent_sessions` (aucun), `delegation.max_iterations` (250 — ira à l'écran Subagents).
- **Ce qui reste** : les noms des cinq lignes et des champs sont ceux de la proposition ; un champ vide dit le défaut du moteur, le panneau réel les lira dans `config.get` / `config.set` ; `session.terminal_continue` et `max_live_sessions` à décider ; couverture moteur : 43 sections sur 101 depuis ce lot (27 sans ligne).
- **Leçons** : (1) un réglage sans « Save » qui vit dans le fichier du moteur suit Time zone (`marquer("redemarrage", id)`) — le mot de la note du bas est déjà là (`redemarrage: "on engine restart"`, `page.tsx`). (2) Le cliquet crapper compte la conditionnelle dans une classe : `desactive ? "…" : ""` a fait grossir `LigneChamp` (CC 1 → 3) ; une fonction d'aide `grise(desactive, base, extra)` garde la fonction existante à CC 1. (3) Les lignes d'un pli fermé d'écran (`PliEcran`) ne prennent pas d'ancre de cible : la couverture ne l'ouvre pas ; l'ancre de la boîte se lit sur le titre replié.

## 71. Privacy — la vie privée et la télémétrie du moteur : un dixième pli dans Hermes, quatre écrans, un renvoi dans Data & Privacy (25/12, 405)

- **Demande** : chantier 4 de la critique du 23/12 (« go » du 25/12 ; bloc validé : « a »). Le reproche : une entrée « Data & Privacy » sans aucun réglage de vie privée.
- **Décision** : un dixième pli **Privacy** dans l'entrée Hermes, entre Permissions et Limits, valeur au repos « Nothing shared » ; quatre lignes-portes, un écran chacune, retour « Privacy ». Et dans Data & Privacy › Your data, une ligne de renvoi **Privacy settings** (place « Hermes › Privacy », ancre `pli-hermes:privacy`) : le nom de l'entrée tient sa promesse, les réglages restent dans Hermes (règle du 24/12). Option écartée : poser les quatre lignes dans Data & Privacy — les réglages du moteur sortiraient d'Hermes.
- **Écrans** : Personal data — Hide IDs from the model (éteint ; `privacy.redact_pii`, relu à chaque message), Mask phone numbers in replies (allumé ; `security.redact_phone_numbers`, relu à chaque réponse) ; Usage metrics — Collect usage metrics (`telemetry.shared_metrics.enabled`, éteint), Send to Nous (`.send`, éteint, grisé tant que Collect est éteint ; éteindre Collect éteint Send) ; Monitoring — Gateway health export (`monitoring.gateway_health_export.enabled`), OTLP endpoint (`monitoring.export.otlp.endpoint`, vide), OTLP export (`monitoring.export.otlp.enabled`, grisé tant que l'endpoint est vide), Install ID en lecture « Created on first use » ; Local network — Reach local network addresses (`security.allow_private_urls`, éteint). Chaque écran porte une note qui dit l'effet (plateformes de messagerie seulement ; compteurs bornés ; rien avant endpoint + OTLP ; navigateur local non concerné).
- **Source des données** : `hermes_cli/config_defaults.py` (relevé du 25/12) : `privacy.redact_pii` (false), `security.redact_phone_numbers` (true), `telemetry.shared_metrics` (enabled false, send false), `monitoring.gateway_health_export.enabled` (false), `monitoring.export.otlp` (enabled false, endpoint « »), `security.allow_private_urls` (false) ; consommation : `gateway/run_turn_prepare.py:794` (relu par message), `agent/redact_phone_policy.py` (relu par réponse), `hermes_cli/observability/relay_shared_metrics.py` (`enabled()` lit la config à chaque appel), démarrage de la passerelle pour `monitoring`, mémo par processus pour `allow_private_urls` ; `hermes_cli/observability/shared_metrics_consent.py` (« bounded counters : activity, outcomes, error classes, model routes, token totals, feature use and coarse machine facts. Never prompts, files, paths, setting values or error text »). Défauts dans `VIE_PRIVEE_PAR_DEFAUT` (`etat-hermes.ts`) ; annonces `annonceDonneesPerso`, `annonceMetriques`, `annonceSupervision`, `annonceReseauLocal`, `annonceViePrivee`.
- **Effet** : Personal data et Usage metrics agissent tout de suite (aucune note d'attente) ; Monitoring et Local network marquent « on engine restart » (`marquer("redemarrage", id)`). `LigneInterrupteur` reçoit `desactive` (grise via `grise()`), comme `LigneChamp`.
- **Preuves** (`df7bec0`, gestes réels) : pli 6e de Hermes (« Privacy Nothing shared »), quatre lignes (« Personal data Phone numbers masked », « Usage metrics Off », « Monitoring Off », « Local network Blocked ») ; Personal data : Hide IDs allumé → retour, « IDs hidden » et pli « IDs hidden », aucune note ; Usage metrics : Send grisé au repos, Collect allumé → Send actif, Send allumé → « Sending to Nous » ; Collect éteint → Send éteint et grisé ; Monitoring : OTLP export grisé sans endpoint, endpoint saisi → OTLP export actif, les deux allumés → note « Pending — 1 setting applied on engine restart », retour « Monitoring Sending », pli « IDs hidden · Monitoring on » ; Local network : allumé → note « Pending — 2 settings applied on engine restart », retour « Local network Allowed », pli « IDs hidden · Monitoring on · Local network open » ; renvoi Data & Privacy › Privacy settings → Hermes, pli Privacy déplié, focus sur le trigger ; loupe « privacy » → 4 résultats (dont « Privacy settings Your data ») ; « phone numbers » → Mask phone numbers in replies ; 375 × 812 : débord 0 (pli et écran), champ OTLP 275 px ; couverture 455/437 (Hermes 166/166, Data & Privacy 6/6), 0 erreur console ; tsc 0 ×3, eslint 0 ; index 440 → 455 ; cliquet crapper : 0 fonction existante grossie, 10 nouvelles (CC ≤ 7) ; couverture moteur : 46 sections sur 101 (24 sans ligne).
- **Hors lot** (annoncé, sans objection) : `security.redact_secrets` (déjà dans Rules & blocklist), `security.allow_data_training_tiers_noninteractive` (acquit d'un avertissement au démarrage) ; `redact_pii` ne touche pas les noms d'utilisateur.
- **Ce qui reste** : les noms des lignes et des écrans sont ceux de la proposition (« Nothing shared », « Personal data », « Usage metrics », « Monitoring », « Local network », « Install ID ») ; le panneau réel lira ces clés par `config.get` / `config.set` ; la passerelle réelle n'a pas encore d'écran de consentement (le moteur pose la question au premier chat, `offer_consent_before_chat`) ; `monitoring.install_id` n'a pas de valeur à l'écran.
- **Leçons** : (1) une ligne du pli « Privacy » annonce une valeur déduite de l'état ; `annonceViePrivee` compose les quatre annonces et retombe sur « Nothing shared » — pas de valeur écrite en dur. (2) Un renvoi vers un pli d'Hermes s'écrit avec l'ancre du pli (`pli-hermes:privacy`) et sa `cible` dit la place réelle (« Hermes › Privacy ») : le clic ouvre Hermes, déplie le pli, laisse le focus sur le trigger. (3) Un interrupteur grisé (Send sous Collect, OTLP export sous endpoint) tient par `desactive` sur `LigneInterrupteur` + `grise()` : le cliquet ne bouge pas. (4) La note du bas compte une entrée par écran (`marquer` par id) : deux écrans marqués disent « 2 settings ».

## 72. Quick commands — les commandes rapides, les points de reprise et les réglages des tâches planifiées (25/12, 407)

- **Demande** : chantier 5 de la critique du 23/12 (« go » du 25/12, option A : « a »).
- **Décision** : un onzième pli **Quick commands** dans l'entrée Hermes, entre Automation et Profiles, valeur au repos « None » ; la ligne **Checkpoints** de Permissions devient une porte vers l'écran « Checkpoints » ; Scheduled jobs gagne un groupe **Settings**.
- **Écran** : Quick commands — liste « Your commands » (« No quick commands. »), formulaire « New command » (Name ; Type : Shell command | Alias ; Command ou Target ; « Add command » grisé tant qu'un champ manque ; une commande du même nom remplace l'ancienne), corps exporté `CommandesRapides`. Checkpoints — Snapshots (interrupteur Checkpoints, Snapshots per folder 20, Store size cap (MB) 500, Skip files larger than (MB) 10 — 0 = pas de plafond / pas de filtre) et Cleanup (Delete old snapshots automatically, Keep snapshots for (days) 7, Cleanup at most every (hours) 24 ; les deux champs grisés quand il est éteint). Scheduled jobs — Settings : Catch up missed runs, Preflight check, Scheduled runs may create jobs, Runs at once (vide = pas de plafond).
- **Source des données** : `hermes_cli/config_defaults.py` — `quick_commands: {}`, `checkpoints` (`enabled` false, `max_snapshots` 20, `max_total_size_mb` 500, `max_file_size_mb` 10, `auto_prune` true, `retention_days` 7, `min_interval_hours` 24), `cron` (`catch_up_missed` true, `allow_agent_scheduling` false, `preflight` true, `failure_repeat_alert_hours` 6, `media_send_timeout_seconds` 300). `cli.py` : précédence `quick_commands -> plugins -> bundles -> skills -> prefix expansion` ; `_run_quick_command` 30 s au plus, sans modèle. `gateway/run.py` relit `checkpoints.enabled` à chaque message (`_CACHE_BUSTING`).
- **Effet** : 4e formule d'`EffetEcran`, `message` — « in the next message » (les clés `checkpoints.*`) ; les autres réglages lisent à leur tour (démarrage, tick).
- **Preuves** (`b682e03`, gestes réels) : pli 9e de Hermes (« Quick commands None ») ; Add /status → « 1 command », ligne « /status · Shell · systemctl status hermes-agent · Remove » → Remove → « None » ; Type Alias → ligne Target ; porte Checkpoints, note « Pending — 1 setting applied in the next message », champs grisés avec le nettoyage éteint ; retour « Checkpoints On » ; Scheduled jobs Settings ; loupe « quick », « snapshots » 4, « catch up » 1 ; 375 : débord 0, champs 263 px ; couverture 474/456 (Hermes 185/185) ; couverture moteur 101 sections / 47 représentées / 23 sans ligne, checkpoints 7/7, cron 7/17 ; index 455 → 474 ; tsc 0 ×3, eslint 0, cliquet : 0 grossie, 8 nouvelles (max 5), 433 → 441.
- **Hors lot** : la restauration dans cette app (`/rollback` reste au terminal et aux messageries) ; les 10 clés `cron` restantes.
- **Ce qui reste** : le panneau réel lira `quick_commands`, `checkpoints.*`, `cron.*` via `config.get` / `config.set`.
- **Leçons** : (1) un pli qui PORTE un formulaire ne se referme pas sur lui-même : le brouillon et la liste vivent dans le corps exporté (recette §5). (2) Une clé relue à chaque message (`checkpoints.*`) a sa formule d'effet propre — « in the next message » ; « on engine restart » aurait menti. (3) Les champs d'un nettoyage éteint se grisent (`grise()`), pas une classe conditionnelle.

## 73. Vocabulaire — le vide dit « None » seul, la famille « Add-ons » et des portes qui nomment leur contenu (25/12, 409)

- **Demande** : chantier 6 de la critique du 23/12 (« go » du 25/12) : un seul mot pour le vide, un geste ne nomme pas une famille.
- **Décision** : le vide dit **None** seul (`annonceAutomation` → « None scheduled », `annonceViePrivee` → « None shared », `annonceRegles` → « None set ») ; `annonceMemoire(texte, apprentissage, compression, seuil)` couvre les trois lignes de Memory & context (« None saved · Learning on · Compression 80% » ; « Memory set » dès qu'une mémoire est écrite ; Learning off / Compression off selon les interrupteurs) ; l'interrupteur Automatic learning tient son état dans la page (`useState(true)`), comme `seuil` ; « Tavily · Set » → « Tavily · Key active ». « Upload » (un geste) quitte les écrans : famille du rail et du menu mobile « Add-ons » ; Skills — titre de l'écran, boutons d'en-tête et d'état vide « Skill catalog » (icône Library) ; Providers — titre, boutons d'en-tête et du parcours « Add provider or service » (icône Plus).
- **Inchangés** : les « None » déjà là (Scheduled jobs, Quick commands, Fallback models, Working folder, Skills modified by you) ; « None yet » ; « None in this conversation » ; Off / On / No cap / Default / No key / No models yet ; « Send to Nous uploads the counters… » (autre emploi du verbe).
- **Source des données** : aucune nouvelle clé — les annonces restent déduites de l'état (`etat-hermes.ts`) ; « Key active » est déjà le mot de la tuile Tavily (`donnees-providers.ts`).
- **Preuves** (`2b6bac0`, gestes réels) : pli « None saved · Learning on · Compression 80% », interrupteurs → « Learning off », « Compression off » (seuil grisé), mémoire tapée → « Memory set » ; Permissions › Rules & blocklist « None set » ; écran Web search « Service key · Tavily · Key active » ; rail « ADD-ONS » ; Skills « Skill catalog » (« 107,255 skills in the catalog » ; vide : « No skills installed. » + « Skill catalog ») ; Providers « Add provider or service » (choix Provider | Service ; état vide : le parcours) ; loupe « skill catalog » 1 ; 375 : débord 0 (boutons 119 et 191 px) ; index 474 ; tsc 0 ×3, eslint 0, cliquet : 0 grossie, 2 nouvelles (max 2), 441 → 443.
- **Ce qui reste** : le panneau réel dit encore « Upload » (trois endroits) et « Nothing… » : il suit au report ; chantier 7 (largeur du panneau, règle « Esc », filtres mobiles).
- **Leçons** : (1) une annonce qui couvre plus de lignes prend ses mots en arguments ; la fonction existante ne grossit pas (cliquet) : deux aides privées (`memoireMots`, `compressionMots`) portent les branches. (2) Une icône de téléversement dans un bouton de catalogue promet un geste qui n'existe pas : une icône de contenu (Library) ou aucune. (3) Lire une valeur composée qui inclut un interrupteur oblige à donner un état à cet interrupteur — sinon la valeur ment.

## 74. Largeur unique, règle « Esc », filtres mobiles — le volet de 860 px et la page bord à bord (26/12, 411)

- **Demande** : chantier 7 de la critique du 23/12, le dernier des sept (« go » du 26/12 sur les quatre recommandations A).
- **Décision** : le panneau garde **860 px** pour les huit entrées ; Skills et Providers prennent l'écran **bord à bord** — sans la marge de 24 px, sans coin arrondi, sans bordure ni ombre (`classesDuCadre` rend `page`, `cadre`, `marge`). La règle « Échap » s'écrit en **une ligne** : « Close the open panel, else stop the response — Esc » ; la valeur du pli passe de 4 à 3 raccourcis. Sous **640 px**, les filtres de Skills (Show, Topic) et de Providers (Show) deviennent des **menus sur une ligne** (`MenuEtroit` : étiquette dans le déclencheur, h-8) ; les pastilles et le menu Topic restent à partir de sm. Les phrases d'explication restent (General, Web search, mise à jour, bandeau « Engine off », Council).
- **Source des données** : `src/app/page.tsx` `gesteClavier` (panneau ouvert → fermé ; sinon arrête la réponse en cours) ; aucune nouvelle clé.
- **Preuves** (`c18e47e`, servi) : 1440×900 — volet 860 (contenu 582) pour les huit entrées ; Skills 1430 (barre de défilement) et Providers 1440 bord à bord (contenu 1154/1164, grille 4 colonnes), plus de saut de bord ; General › Keyboard shortcuts : 3 lignes ; 375×812 — bande collante 243 → 109 px (Skills), 201 → 109 px (Providers), première tuile 560 → 426 px (Skills), 462 → 370 px (Providers) ; Show : Imported (4) → 4 tuiles, Local models (1) → 1 tuile ; débord 0 ; index 474 → 473 (General 6 → 5 cibles) ; tsc 0 ×3, eslint 0, cliquet : 0 grossie, 1 nouvelle (`MenuEtroit`, CC 1), 443 → 444.
- **Ce qui reste** : rien pour les sept chantiers du 23/12 ; le panneau réel suit au report (Upload, Nothing…, largeur, Esc, filtres mobiles).
- **Leçons** : (1) un panneau qui change de largeur d'une entrée à l'autre fait sauter ses deux bords : un cadre unique et une page bord à bord suffisent. (2) Sous 640 px, un filtre à pastilles se remplace par un menu à étiquette dans le déclencheur — deux menus tiennent sur 335 px. (3) Une touche qui fait deux choses dans l'ordre se dit en une ligne.

## 75. Retouches de l'aperçu : le rail suit le défilement, le titre d'une entrée entre dans la loupe, la règle des trois lettres resserrée, « Open its page » ouvre la fiche, le point du rail lu dans l'état (26/12, 413)

- **Demande** : les cinq retouches ouvertes de POSITION.md après le chantier 7 (« fais au mieux »).
- **Décision** : (1) le rail — loupe et sections — **reste en vue** quand la page défile : sa colonne court sur toute la hauteur du panneau et son contenu s'y colle à 12 px du bord haut (`ContenuRail`, `sticky top-3`) ; une entrée qui s'ouvre, ou une recherche qui s'ouvre, **repart du haut** de sa page (`useRetourEnHaut`) — le rail étant atteignable en bas de page, un choix ne doit pas atterrir au milieu de l'entrée suivante ; une recherche refermée ne bouge pas la page. Sous 640 px (rail absent), seul le retour en haut s'applique. (2) Le **titre d'une entrée est un résultat** de la loupe (`cibleDeTitre`, Hermes compris) : « tools », « extensions » ou « appearance » trouvent leur entrée ; la ligne choisie l'ouvre, plis fermés, et **l'éclaire** (`ANCRE_TITRE_ENTREE` sur le `h1`). (3) La règle des trois lettres se **resserre** : un mot du nom qui n'est que le début d'un mot demandé **deux fois plus long** ne fait plus un rapprochement (`commencentLunParLautre`) — « openrouter » ne touche plus « Open the documents panel », « maintenance » ne tire plus « Main model » ; « recherche » trouve toujours « rechercher », les cinq premières lettres pareilles aussi. (4) « **Open its page** » ouvre la **fiche du fournisseur** nommé quand Providers a déjà sa carte (`pageDuFournisseur`, `CibleRenvoi.ecran`, `cibleDuRenvoi`) ; sans carte, Providers seul ; « ‹ Providers » ramène à la grille et le focus à la tuile. (5) Le **point du rail** se lit dans l'état partout : Hermes l'allume sur « Update available » au repos et l'éteint dès le fil (`alarmeHermes`) ; System suit sa carte (`alarmeSysteme`) à la place de l'échantillon fixe — « Up to date » seul l'éteint.
- **Source des données** : aucun réglage moteur ; l'état de la page (`etat-hermes.ts`, `donnees-application.ts`, `donnees-outils.ts`).
- **Preuves** (`e33431d`, servi) : 1440×900 — Skills en bas (défilement 266, page 1166) : contenu du rail collé à 12 px, loupe sous le pointeur ; entrée choisie depuis le bas → défilement 0 ; recherche ouverte en bas → défilement 0 ; « tools » 3 résultats (Tools & extensions d'abord), « extensions » 1, « openrouter » 1 (OpenRouter), « appearance » 1, « maintenance » 3 ; « Open its page » : tavily (carte) → Providers › Tavily avec « ‹ Providers », « ‹ Providers » → grille et focus sur la tuile, acme (sans carte) → grille ; points au chargement Hermes, Skills, Providers, System ; System : Update → Updating… → Update installed → Reload → Up to date, point éteint ; Hermes : Update Hermes → point éteint dès le fil, « Up to date » ; 375×812 — rail absent, menu « Settings section », recherche et titre éclairé, débord 0 ; couverture 483 cibles, 465 lignes relues, 0 ancre absente, 0 erreur ; index 473 → 483 (Hermes 185 → 186) ; tsc 0 ×3, eslint 0, cliquet : 0 grossie, 2 baisses (motsProches 7 → 4, ParametresApercu 38 → 36), 10 nouvelles, 1 disparue, 444 → 453.
- **Ce qui reste** : noms tranchés le 26/12 (415, §76) ; le panneau réel suit au report.
- **Leçons** : (1) un menu latéral qui défile avec une page longue disparaît dès qu'on descend : sa colonne doit s'étirer à toute la hauteur pour que son contenu s'y colle. (2) Une recherche qui ne trouve pas le nom d'une entrée semble cassée : le titre est une cible comme une ligne. (3) « Trois lettres en commun » rapproche « open » d'« openrouter » : un mot du nom doit couvrir au moins la moitié du mot demandé. (4) Un point de menu écrit en dur ment après le geste qui le corrige : il se déduit de l'état, entrée par entrée.
## 76. Les noms de l'aperçu : cinq confirmés avec leur source, deux libellés de « Tool access » corrigés (26/12, 415)

- **Demande** : « prends les décisions pour moi, réfléchis » sur la suite ouverte de la §75 — confirmer ou renommer « Tool access », « Limits », « Privacy », « Quick commands » et « Add-ons ». Décision déléguée : annoncée en mots d'écran à 12 h 30 (texte seul, rien écrit), puis « go ».
- **Méthode** : chercher chaque mot dans l'application de bureau du Hermes d'origine (`hermes-agent/apps/desktop/src/i18n/en.ts` — `settings.nav`, `settings.sections`, `settings.subpages`), dans le guide du moteur et dans `toolsets.py` ; ouvrir les cinq écrans servis (1440×900, `e33431d`) avant de trancher.
- **Décision** : (1) « Tool access » gardé — mot exact de l'amont (`advancedTools: 'Tool access'`, l.718). (2) « Limits » gardé — l'amont dit « Agent limits » (`advancedRuntime`) et « Output limits » (`advancedOutput`) ; le pli porte les deux, plus « Context files » et « Worktrees ». (3) « Privacy » gardé — l'amont dit « Privacy & network » (`safetyPrivacy`) ; « network » écarté : il évoquerait « Engine connection », et l'entrée « Data & Privacy » garde son renvoi « Privacy settings ». (4) « Quick commands » gardé — le guide du moteur dit « Quick Commands » (`website/docs/user-guide/cli.md`, `configuration.md`). (5) « Add-ons » gardé — aucun mot amont pour la famille ; il ne se confond pas avec l'entrée « Tools & extensions ». Les écrans et champs sous « Limits », « Privacy » et « Quick commands » gardent leurs noms (mots et commentaires du moteur) ; « Not for this app » gardé ; « MCP servers », « Plugins » et « Hooks » restent dans « Tools & extensions », auprès de ce qu'ils règlent.
- **Correction** : dans « Tool access », « Profile in use » mentait — le moteur nomme « toolset » le jeu en service (`toolsets.py` : `hermes-cli` est un bundle ; `coding`, `safe`, `debugging` des toolkits ; « profile » est le mot des agent profiles). Sur la même entrée, « Profile in use — hermes-cli » contredisait « Profiles — default ». L'étiquette du groupe passe de « Profile » à « Toolset », la ligne à « Toolset in use » ; le pli replié des 25 jeux, « Profiles & toolkits », devient « All toolsets ». Ancres et identifiants inchangés (`h-acces-outils-profil`, `h-acces-outils-profils`, `PROFIL_EN_USAGE`, `PROFILS_OUTILS`).
- **Source des données** : aucune ; deux libellés d'`ecrans-hermes.tsx` et deux noms de cible de `recherche-hermes.ts`.
- **Preuves** (`9ac582e`, servi, relance 103 s, build-rev = tête) : 1440×900, vrais clics — Hermes › Capabilities › Tool access : en haut « TOOLSET / Toolset in use / hermes-cli » ; en bas « Not for this app (6) », « All toolsets (25) » ; vrai clic sur le pli : ouvert, « Chosen per surface, not here. », « CLI — In use », « Coding — coding » ; anciens noms absents (« Profile in use », « Profiles & toolkits », « Profile » seul). Loupe « toolset » : 5 résultats — « Toolset in use » (Capabilities · Tool access) et « All toolsets » (Capabilities · Tool access) en tête, puis « Tool access », « Tool output », « Tools & extensions » ; vrai clic sur le résultat → écran « Tool access » ouvert, focus sur `h-acces-outils-profil` (« Toolset in use hermes-cli »), défilement 0. 375×812 : débord 0, la ligne tient de 37 à 338 px, le pli replié fait 285 px, rien coupé. Aucune erreur de page. Couverture 483 cibles / 465 lignes relues, Hermes 186/186, 0 ancre absente, 0 nom divergent ; index 483 (Hermes 186, entrées 207). tsc 0 ×3, eslint 0 ; cliquet : 0 grossie sur 453 fonctions.
- **Ce qui reste** : plus aucun nom « à confirmer » né des chantiers 1 à 7 ; le panneau réel suit au report. Ouvert sans demande : le chat de cette application n'exécutait pas les commandes rapides (aucun `slash.exec` dans `src/` ni `mini-services/`) — fermé le 26/12 par la §77 : le chat exécute, la note de l'écran le dit.
- **Leçons** : (1) Un nom laissé « à confirmer » sans source cache souvent un mot que l'amont porte déjà : le chercher dans `en.ts` au moment du lot et trancher avec lui. (2) Un mot qui désigne deux choses se voit sur l'écran servi, pas dans le lexique : « Profile » (un toolset) contre « Profiles » (des profils d'agents) se contredisaient à six lignes d'écart. (3) Un libellé hérité d'un écran amont (« Configuring : profil ») ne se recopie pas sans relire ce qu'il nomme ici.

## 77. Le chat exécute les commandes du moteur — un bloc « Commande » dans le fil, la note de « Quick commands » dit le vrai (26/12, 417 à 419)

- **Demande** : « faire exécuter » les commandes rapides par le chat de l'application. Plan annoncé en mots d'écran, puis « go ». Le point « ouvert sans demande » de la §76 est fermé par ce lot.
- **Source** : le moteur exécute déjà — `gateway/session_commands.py` (`slash.exec` : `session_id`, `command` ; retours `exec`, `send`, `skill` ; refus `4001 unsupported_command`, `detail` facultatif) ; `gateway/run_busy.py` (`_check_slash_access` : sans liste d'administrateurs, aucune restriction par surface) ; `/whoami` à l'écran : « Tier: unrestricted », « Slash commands: all available ». Sonde en lecture seule : `/help`, `/status`, `/version` répondent en Markdown.
- **Décision** : un message qui commence par « / » est TOUJOURS une commande — jamais au modèle. L'application demande, le moteur décide et exécute ; l'application n'ajoute aucun droit et n'interdit aucune commande. Alternative écartée : ne traiter que les commandes connues (l'application ne connaît pas la liste du moteur, qui suit ses compétences). Le menu des gabarits garde la main quand un titre de gabarit contient le mot tapé : Entrée insère le gabarit, Échap ferme le menu sans toucher au texte.
- **Écran — le chat de l'application** : pendant la frappe, le pied dit « Commande : exécutée par le moteur, sans passer par le modèle. /help liste les commandes. » ; à l'envoi, la bulle porte le texte tapé, puis un bloc étiqueté « Commande » montre la sortie du moteur, mise en forme, d'une hauteur bornée avec défilement ; sa seule action est « Copier ». Refus : « Commande indisponible ici : /xyz », puis le conseil du moteur s'il en donne un, sinon « /help liste les commandes qui tournent ici. ». Arrêt : « Commande arrêtée avant sa réponse — le moteur a pu l'exécuter tout de même. ». Sortie vide : « (La commande n'a rien renvoyé.) ». Le bloc reste hors dialogue : il n'entre ni dans l'historique envoyé au modèle, ni dans le lien de partage. L'indice reste en français comme la barre d'envoi où il vit.
- **Écran — l'aperçu** : la note de « Quick commands » ne dit plus « This app's chat is not concerned. » ; sa première phrase nomme « … and in this app's chat ».
- **Preuves** (`c33a3c3`, `ccdb172`, `cb1e469`, servis) : vrais clics 1440×900 — « /status » → bloc avec le statut du moteur ; « /xyz avec args » → le refus ; « /help » → la liste ligne à ligne, 320 px montrés pour 2693 px de contenu ; « /whoami » et « /export » lus ; rechargement → tout le fil revient depuis la base ; Hermes › Quick commands → la nouvelle note, à 375×812 aussi (6 lignes, débord 0). Détail et mesures : FORK.md §9 (417) à (419).
- **Ce qui reste** : aucune commande rapide n'est configurée dans cette application — un `/nom` de coquille n'a pas tourné pour de vrai (lu dans le moteur seulement). Le retour `skill` et le bloc d'arrêt sont couverts par les tests et le faux moteur, pas par un vrai clic. Le panneau réel « Quick commands » attend toujours sa source.
- **Décidé (26/12, 421)** : depuis le chat, TOUTES les commandes du moteur restent lancables — `/yolo`, `/restart`, `/update`, `/rollback` comprises, comme au terminal. Options données : A, laisser tel quel (le moteur reste seul juge) ; B, une liste de refus courte côté application (recommandée). Choix de l'utilisatrice : A. Aucune commande de cette liste n'a été lancée. Reste à vérifier, sans y toucher sans accord : ce que montre le fil quand une commande fait ensuite travailler le moteur seule (`/goal`, `/loop`, `/bg`).
- **Leçons** : (1) La forme d'une sortie se vérifie contre le vrai moteur avant de choisir son rendu : l'aide et le statut sont du Markdown, pas du texte brut. (2) Une loi qui change rend fausse une phrase déjà dessinée : chercher les notes qui la citaient (§76, écran « Quick commands ») dans le même lot. (3) Le faux moteur se calque sur le contrat lu ; la sonde en lecture seule montre ce que le moteur renvoie vraiment.

## 78. Le report dans le panneau réel commence : le rail se lit en familles, Skills et Providers bord à bord (26/12, 422 à 424)

- **Demande** : « il serait peut-être temps de reporter la maquette sur l'application. Pense les chantiers. Ne code pas » (26/12). Plan en six chantiers exposé en texte seul, rien écrit ; puis « commence chantier 1 ».
- **Décisions du plan** : (1) les prix des tokens restent, rangés sous Hermes › Model — le retrait du 19/12 (§52) était temporaire, la maquette les y remet au chantier 3 ; (2) les réglages d'expert (le modèle du chat : sa maison ou Hermes › Model) — « je ne sais pas » : des options sont rendues au lot 1 d'Hermes.
- **Les six chantiers** : 1. le cadre, puis l'entrée d'essai (General → Appearance, Conversations, General ; son de fin, clignotement de l'onglet) ; 2. ce que le moteur accepte vraiment (relevé sans écriture, point d'arrêt : rien ne s'écrit chez le moteur avant avis) ; 3. Hermes, en trois lots (Instructions, Model, Memory & context ; Capabilities, Permissions, Limits, Privacy ; Automation, Profiles, Engine — « Models » et « Profiles » disparaissent dans Hermes) ; 4. Add-ons (Skills ; Providers ; Tools & extensions) ; 5. Application (Conversations ; Modes ; Data & Privacy, qui remplace Storage ; System) ; 6. finitions (la loupe, l'écart à la valeur d'origine, le ménage).
- **Méthode** : chaque entrée est redessinée dans le vrai panneau avec les vraies données ; les morceaux propres de la maquette sont repris tels quels ; pas de bascule en bloc (la maquette vit sur des données inventées, ses plus grosses pièces dépassent la taille que l'application admet). Trois règles : rien de ce qui marche ne part avant que sa nouvelle place marche ; les réglages du moteur passent par sa propre porte d'entrée (lire d'abord, sans rien écrire) ; un « go » couvre un lot — l'écran est annoncé, puis enregistré, l'application relancée, l'écran servi vérifié. Pendant le report, la maquette reste à `/parametres-apercu` ; pour une entrée reportée, c'est l'application qui fait foi.
- **Lot 1 — le cadre** (`0f35a1a`) : `entrees.ts` — chaque entrée dit sa famille (`famille` : `hermes`, `addons`, `application`) et la liste prend l'ordre de la maquette : Hermes, Models, Profiles · Skills, Providers, Tools & extensions · General, Chat modes, Storage, System. « Models » et « Profiles » restent au menu, dans le groupe d'Hermes, jusqu'à ce qu'Hermes les absorbe ; « Storage » passe avant « System », comme Data & Privacy le précédera. `rail-familles.tsx` (neuf) : `groupesDuRail` (la liste groupée par famille) et `TitreFamille` (le nom au-dessus de ses entrées, caché sous 1100 px, où le rail passe en ligne) ; le premier groupe ne porte pas de nom, comme sur la maquette. `rail-sections.tsx` : le corps de l'entrée est verbatim, seulement ré-indenté ; sur une fenêtre très basse les entrées défilent, la marque et le pied restent. `parametres-dialogue.tsx` : la page entière perd la marge de 24 px, le coin arrondi, la bordure et l'ombre (§74).
- **Mesuré avant** (`cb1e469` servi, 1440×900) : rail à plat — General, Models, Chat modes, Skills, Providers, Tools & extensions, Hermes, Profiles, System, Storage —, aucun nom de famille ; Skills et Providers dans une carte à 24 px du bord (coin 22 px, bordure 1 px, ombre) ; le menu restait déjà en vue quand le contenu défile, le contenu ayant sa propre zone de défilement — la retouche 1 de la §75 n'avait ici rien à faire.
- **Mesuré après** (`eb33b41` servi, relance 83 s) : rail — Hermes, Models, Profiles, « ADD-ONS », Skills, Providers, Tools & extensions, « APPLICATION », General, Chat modes, Storage, System ; Skills et Providers de 0 à 1440 px, sans marge, coin, bordure ni ombre ; General et Hermes gardent le volet de 860 ; écran bas (1440×520, 1440×420) : contenu défilé, menu et première entrée à la même place ; 1000 et 390 px de large : rail en ligne, noms de famille cachés, débord 0 ; aucune erreur de page. Aucun réglage ne bouge, aucun nom d'entrée ne change.
- **Garde 82 remise à l'anglais** (`eb33b41`) : elle cherchait les mots français de la carte du moteur, traduite le 18/12 — deux échecs à chaque suite depuis ; mêmes phrases en anglais (« just restart the app », « installs the dependencies from the project repository », « won't fix it »).
- **Preuves** : tsc 0 ×3, eslint 0, détecteur `[]` ; cliquet sur `src/components/settings` : 0 grossie (RailSections 8, ParametresDialogue 5), 2 nouvelles (`groupesDuRail` CC 4, `TitreFamille` CC 2), 329 → 331 ; gardes de source 0 échec ; suite autonome 38/42, 2 ignorés, 2 échecs EBUSY de pile vivante (`test-agent-resolution`, `test-pool-ghost-streams`), identiques à la référence.
- **Ce qui reste** : lot 2 du chantier 1 (General → Appearance, Conversations, General) ; l'entrée ouverte par défaut reste « General » — à trancher quand Hermes sera reporté ; la maquette n'a pas encore retrouvé les prix des tokens ; le chat et la colonne restent en français (décision à part).
- **Leçons** : (1) Un effet annoncé se mesure avant d'être promis : le menu du panneau réel ne défile pas avec le contenu, la retouche de la maquette ne se recopie pas. (2) Une garde qui cite des mots d'écran meurt à la traduction : les gardes se vérifient dans le lot qui traduit. (3) Un rail à plat devient un groupement sans qu'aucune fonction grossisse : le groupe et son nom vivent dans une feuille pure, la boucle du rail parcourt des groupes. (4) Ré-indenter un bloc par ancres : contrôler toutes les ancres de tous les fichiers avant la première écriture, attester le début ET la fin du bloc, relire après.

## 79. Le report, lot 2 : « General » se partage en Appearance, Conversations, General (26/12, 425)

- **Demande** : « commence chantier 1 » (26/12) — le lot 2 enchaîne sans nouveau go. Puis « je ne vois pas la nouvelle version » : la capture montrait le rail en familles (lot 1 servi) et l'écran Hermes inchangé. Le lot 1 ne touche que le cadre ; le contenu d'une entrée vient avec son lot. Dit tel quel.
- **L'écran** : dans la famille Application, « General » devient trois entrées — General · Appearance · Conversations · Chat modes · Storage · System. Appearance, à plat et sans phrase sous le titre : Theme ; « In the conversation » : Show reasoning, Context gauge ; « Columns » : Conversations column width (12 à 34 %), Conversations column hidden. Conversations : « History » : Conversation order ; « New conversations » : Folder for first conversations, avec une note d'état qui ne paraît que tant qu'aucun dossier n'est choisi (« Until a folder is chosen, the first conversation is blocked. » ; sans aucun dossier : « Create a folder in the sidebar to start a first conversation. »). General : « Notifications » — End-of-response sound, Flash the tab title when a response ends, et la note « Sound and flash play when Hermes Web is in the background. » ; « Keyboard shortcuts » — New conversation (Ctrl+Shift+O), Open the command palette (Ctrl+K), Close the open panel, else stop the response (Esc), en lecture seule. Les six lignes de l'ancien General se répartissent 4 / 2 / 0 : rien ne se perd. Sa phrase sous le titre (« How this interface feels… ») part, comme l'aperçu.
- **Adaptations à la maquette** : (1) « Theme » n'est pas répété en étiquette de groupe ET en nom de ligne — la ligne vient seule sous le titre ; (2) la maquette dit « Project for the first conversation » : le panneau réel et le registre disent « Folder for first conversations », et gardent leur mot ; (3) « Steps in the conversation » et « Models in the steps » ne se dessinent pas : aucun réglage réel (§60).
- **Ce qui est neuf sous l'écran** : deux registres clients, `fork.notify.sound` et `fork.notify.flash` (défaut : allumé, comme avant) ; `avertirFinDeReponse` (`lib/notify.ts`) les lit au moment de jouer — la page d'accueil ne garde que la condition « page en arrière-plan ». Un geste partagé, `useReglagesClient` (`reglages-client.ts`, neuf) : écrire un registre client, prévenir quand l'écriture échoue, redessiner au changement. `SettingRow` reste dans `interface-section.tsx` (le `GeneralPane` y vit) ; la table des panneaux (`Record<SectionIdVolet, ReactNode>`) remplace l'aiguillage de `settings-panel.tsx` — une entrée du volet manquante est une erreur de type.
- **Mesuré avant** (`2af0ded` servi, 1440×900) : General — titre, phrase sous le titre, six lignes avec description (Theme, Sidebar width, Conversation order, Folder for first conversations, Context gauge, Show reasoning).
- **Mesuré après** (`3d1a425` servi, relance 80 s) : rail à douze entrées ; les trois écrans comme annoncé, rien sous le titre ; 1000 et 390 px : débord 0, les commandes passent sous le nom ; gestes vérifiés — les deux interrupteurs écrivent leur clé, la colonne se masque et revient (même clé que le bouton d'en-tête), le thème change au clic ; 0 erreur de page.
- **Preuves** : tsc 0 ×3, eslint 0 erreur et 0 avertissement neuf, détecteur `[]` ; cliquet : 0 grossie, `SettingsPanel` 18 → 11, 6 nouvelles dont un déménagement (`surDossierParDefaut`), la plus haute à 11 (`ConversationsPane`) ; `InterfacePane` part. Gardes de source 0 échec ; suite autonome 38/42, 2 ignorés, 2 échecs EBUSY de pile vivante, identiques à la référence.
- **Ce qui reste** : chantier 2 — ce que le moteur accepte vraiment (relevé sans écriture, point d'arrêt). Observé en passant, hors lot : le bouton d'en-tête de la colonne dit encore « Afficher la sidebar » ; le message clignotant de l'onglet est en français (« Réponse prête — Hermes Web »).
- **Leçons** : (1) La sonde a ses noms réservés (`LECTURE`) : un bout de mesure personnel prend un autre nom, sinon la lecture rend un objet là du texte est attendu. (2) Le segmenté est un onglet Radix : un `.click()` lancé par script ne fait rien — le thème se vérifie au vrai clic. (3) Un aiguillage d'entrées grossit à chaque entrée : une table typosée tient le cliquet sans effort.

## 80. Ce que le moteur accepte vraiment — le relevé en lecture seule, point d'arrêt (26/12, 427)

- **Demande** : « reprise hermes web. continue chantier » — le chantier 2 du plan de §78.
- **Fait, sans rien écrire chez le moteur** : 74 lectures sur la pile du lanceur (54 méthodes par la socket de tour, 20 routes), après vérification de l'identité de la maison servie. Relevé complet : `docs/RELEVE-MOTEUR-PARAMETRES.md`. Brute masquée : hors dépôt, éphémère.
- **Trouvé** : (1) Le moteur a une porte pour presque tout ce que la maquette dessine dans Hermes — ses 25 toolsets existent un à un, chaque réglage de Limits, Privacy et Checkpoints a sa clé au schéma officiel (928 champs). (2) Cette porte est sa route de configuration (`GET` / `PUT /api/config`, fusion partielle) plus ses méthodes d'objets ; c'est celle que l'app pratique déjà pour Skills. (3) `config.get` ne rend que huit réglages de présentation : il ne remplit pas l'écran. (4) Aucune porte pour Temperature, Max response tokens, Seed. (5) Quatre maisons doubles : instructions, mémoire, compression, permissions (Ask | Auto côté app, Manual | Smart | Off côté moteur, Smart aujourd'hui). (6) L'app ne répond à aucune demande du moteur : le mode Manual bloquerait les tours.
- **Outil corrigé** : la sonde du skill cherchait la maison à la racine de la réponse d'attach (`profile_id`) ; elle vient sous `endpoint.profile_id`. La sonde refusait toute passerelle, y compris la nôtre.
- **Ce qui change à l'écran** : rien. Aucun fichier de l'interface n'est touché.
- **Non exercé** : toute écriture (`config.set`, `PUT /api/config`, `tools.configure`, `cron.submit`…) — prouvée par le code seulement.
- **Point d'arrêt** : six décisions attendent l'avis de l'utilisatrice avant la première écriture chez le moteur (porte d'écriture ; les trois lignes sans porte ; instructions, mémoire, compression ; permissions ; liste des toolsets ; clés que Hermes n'écrira jamais). Recommandations dans le relevé, § 7.
- **Décision (26/12, 428)** : « ça me paraît OK » — les six recommandations s'appliquent telles quelles (porte d'écriture : la route de configuration du moteur ; les trois lignes sans porte se retirent ; instructions et mémoire restent à l'app, la compression passe au moteur ; permissions lues d'abord ; la liste des outils vient du moteur ; quatre clés interdites à Hermes). La première écriture chez le moteur est autorisée, sous ses gardes : copie datée de `config.yaml`, une clé par écriture, relecture après.
- **Leçons** : (1) Une garde d'identité qui lit le mauvais champ dit « étranger » à sa propre maison : quand une sonde refuse, relire le JSON d'attach avant d'accuser la pile. (2) L'identité se lit sous `endpoint.profile_id`, comme l'app (`gateway-http-ticket.ts`). (3) Les valeurs du moteur se lisent par sa route de configuration ; `config.get` n'est que la présentation du terminal. (4) Le schéma officiel (`GET /api/config/schema`) est la liste de ce que le moteur accepte : 928 champs — y chercher avant de dire « aucun réglage ».

## 81. Le report, chantier 3 : Hermes en trois blocs, Model et ses lignes — lot 1 (26/12, 429 à 433)

- **Demande** : « ça me paraît OK » sur les six choix du relevé (428) — le chantier 3 du plan de §78, lot 1.
- **Fait, côté écran (430)** : l'entrée Hermes s'ouvre sur trois blocs repliables, un seul ouvert à la fois ; « Model » est ouvert. Chaque bloc annonce fermé sa valeur (le modèle ; « Default » ou « Custom » ; la mémoire et la compression). Model : Main model et Reasoning effort (déplacés depuis l'entrée « Models », inchangés), puis quatre lignes repliées qui s'ouvrent sur place — Auxiliary models (les 11 tâches du moteur, lues chez lui : « 11 tasks · same as conversation »), Subagents (« 10 parallel · 1 level · No cap »), Fallback models (« None »), Token prices (le bloc des prix, déplacé). L'entrée « Models » quitte le rail ; « Profiles » reste jusqu'au lot 3. Les trois réglages de l'aperçu sans porte chez le moteur (Temperature, Max response tokens, Seed) ne sont pas reportés.
- **Fait, côté service (429)** : chaque ligne du moteur s'écrit par sa propre porte — `PUT /api/config` sur la seule clé touchée, `POST /api/model/set` pour une tâche auxiliaire — une clé par geste, puis relecture ; l'app ne garde aucune copie, et `GET /api/config` n'est jamais relayé en entier (seuls `delegation` et `fallback_providers` sortent). Épreuve sans réseau : `scripts/test-hermes-reglages.ts` (431).
- **Adaptations à la maquette** : (1) Les sous-agents ne sont plus un écran à part : une ligne qui s'ouvre sur place. (2) En-tête aligné sur General : titre seul, filet. (3) « Applies to new conversations » sous Auxiliary models, Subagents et Fallback models : les limites des sous-agents viennent de la politique figée de la conversation (`gateway/session_worker_child.delegation_limits`), la liste de repli est lue à l'ouverture d'une conversation (`agent_init_fallback`). (4) La ligne « Auto-approval » de l'aperçu n'est pas reportée (432) : la clé `delegation.subagent_auto_approve` n'agit que dans les sessions d'un terminal (`tools/delegate_tool_config`) ; dans Hermes Web, une commande risquée d'un sous-agent passe toujours par la carte d'approbation. Un réglage sans effet dans l'app ne s'affiche pas. **L'aperçu garde sa ligne : à aligner sur avis.**
- **Première écriture chez le moteur (26/12, 23 h 16)**, sous les gardes de §80 : copie datée de `config.yaml` ; « Parallel agents » 10 → 9 puis 10 ; la tâche « Review » changée puis remise sur « Same as conversation ». Chaque écriture relue à l'écran (valeur relue par le service) et dans le fichier : seules diffèrent les lignes que le moteur a écrites lui-même (un bloc `delegation` et un bloc `auxiliary.review`, aux valeurs par défaut) ; les 29 lignes de commentaire du fichier sont intactes. Incident : un clic de sonde décalé a choisi un autre modèle pour « Review » ; remis trois minutes plus tard, vérifié.
- **Non exercé** : l'ajout et le retrait d'un modèle de repli, un modèle auxiliaire cher (accord demandé par le moteur) — lus dans le code du moteur seulement.
- **Mesuré sur l'écran servi** (`d805c8d`, 1440 × 900 et 390 × 844) : rail sans « Models » ; Hermes : titre seul ; Model ouvert ; quatre lignes fermées avec leur valeur ; chaque ligne s'ouvre et se referme sur place ; aucune erreur, aucun débordement horizontal ; en étroit, le dialogue prend toute la largeur et les lignes se replient sur deux lignes de texte.
- **Leçons** : (1) Un réglage du moteur n'est pas forcément un réglage de l'app : lire le lecteur de la clé avant d'écrire sa phrase. (2) Une liste envoyée à `PUT /api/config` remplace la liste entière (fusion profonde des dictionnaires, remplacement des listes) ; une clé omise ne supprime rien. (3) Un choix de menu ne se clique jamais sur des coordonnées prises juste après un défilement : au clavier, option surlignée lue avant Entrée. (4) La porte du moteur laisse écrite une valeur remise à son défaut ; son rédacteur garde les commentaires. (5) Le lanceur ne reconstruit qu'après un envoi : envoyer, relancer, puis relire l'écran servi.
## 82. Le report, chantier 3 : Hermes, quatre blocs après « Memory & context » — lot 2 (27/12, 434 à 438)

- **Demande** : « continue chantier » (27/12), puis « go » sur l'écran annoncé la veille — lot 2 du chantier 3 (plan de §78).
- **Fait, côté écran (435, `32c53a8`)** : après « Memory & context », quatre blocs repliés, un seul ouvert à la fois, chacun annonçant fermé sa valeur — Capabilities (« 4 on »), Permissions (« Smart · No rules »), Privacy (« None shared »), Limits (« No cap · warn only »). Capabilities : quatre interrupteurs (Web search, Image analysis, Image generation, Browser), puis deux lignes qui s'ouvrent sur place — « Terminal & files » (Terminal, Files) et « Tool access », qui liste TOUS les groupes du moteur par famille (Search & read, See & create, Act on the computer, Organize, Communicate, Other ; un groupe inconnu de l'aperçu se range sous « Other », sous son titre du moteur). Permissions : « Command approval », LUE sans écriture ; « Rules & blocklist » (Always allow, Always refuse — une ligne à la fois —, Blocked sites, Secret redaction) ; « Checkpoints ». Privacy : Personal data, Usage metrics, Monitoring, Local network. Limits : Agent runs, Loop guardrails, Tool output, Context files, Worktrees. « Model », « Instructions » et « Memory & context » ne changent pas.
- **Fait, côté service (434, `38c9f3e`)** : chaque ligne vit chez le moteur. Une table des clés (`shared/cles-hermes.ts` : clé, forme, libellé, bornes) dit ce qui se lit et ce qui s'écrit ; ni le service ni le registre ne gardent de copie ; après chaque geste, la valeur affichée est celle RELUE chez le moteur. Groupes d'outils : `GET /api/tools/toolsets`, bascule par `PUT /api/tools/toolsets/{name}` — effet à la prochaine conversation, une installation lancée en fond se dit par un message. Métriques par `GET/PUT /api/shared-metrics/consent`, jamais par `/api/config`. Listes : le moteur remplace la liste entière, le service n'ajoute ou ne retire qu'UNE ligne. « No cap » : `null` là où la clé peut manquer, `0` là où 0 est un vrai réglage ; les libellés du moteur sont gardés (`agent.max_turns` → « Turn limit », `agent.run_budget_seconds` → « Time budget (seconds) »). Épreuve sans réseau : `scripts/test-hermes-reglages-cles.ts` (436, `1a141c7`).
- **Correctif après lecture de l'écran servi (437, `c75d104`)** : dans « Rules & blocklist », « Blocked sites » et « Secret redaction » s'affichaient deux fois de suite (un sous-titre, puis la ligne de l'interrupteur) — le sous-titre part, l'interrupteur garde le nom et gagne sa phrase ; dans « Checkpoints », la première ligne portait le nom de la ligne qui l'ouvre — elle s'appelle « Copy files before each change ».
- **Adaptations à la maquette** : (1) L'ensemble des groupes que le moteur accepte n'est pas sa liste figée : à ses 25 groupes intégrés s'ajoutent les groupes de plugins (ici `a2a`) — d'où 26 groupes, et 30 interrupteurs avec les quatre lignes du haut. (2) « Command approval » reste en lecture seule : changer le mode bloquerait les tours tant que l'app ne répond à aucune demande d'approbation. (3) Les états « Missing key » / « Not in this Hermes » existent et sont joués sans réseau ; sur cette installation, aucun groupe n'est sans clé : ils ne se sont pas vus à l'écran.
- **Chez le moteur** : aucune écriture par ce lot — que des lectures ; `config.yaml` n'a pas bougé depuis le 26/12 (23 h 23). Aucun geste n'a été joué pour de vrai sur la pile : bascule d'un groupe, ajout à une liste, changement de champ ont été joués sans réseau (épreuve, composants seuls) — à faire au premier usage, sur accord.
- **Mesuré sur l'écran servi** (`c75d104`, après deux relances — 00 h 28 et 00 h 43 — 1440 × 900 et 390 × 844) : sept blocs, « Model » seul ouvert à l'ouverture ; chaque bloc s'ouvre seul ; chaque ligne qui s'ouvre sur place se lit ; 30 interrupteurs, « Tool access » annonce « 18 on · 8 off » ; rien ne dépasse ; le bas de la page s'atteint ; aucune erreur du navigateur.
- **Non reporté** : « Approval requests in the conversation » (aucune clé réelle) ; les groupes d'outils d'une autre surface (sans interrupteur).
- **Leçons** : (1) Une mesure de l'écran servi repart TOUJOURS d'un chargement neuf : l'état du panneau survit d'une lecture à l'autre, un bloc resté ouvert fait échouer « Model seul ouvert » et le geste qui devait ouvrir une ligne referme le bloc. (2) Une ligne qui s'ouvre sur place n'a pas d'enfant de son nom : son premier interrupteur dit ce qu'il fait. (3) Avant d'annoncer un compte ou un état, passer dans les lecteurs les corps RÉELS du moteur (masqués) : cette installation a 26 groupes, 18 allumés, aucun sans clé. (4) Lire le LECTEUR de la clé avant d'écrire sa phrase : `security.redact_secrets` ne porte que sur la copie en mémoire et l'avancement en direct ; les enregistrements restent masqués.

## 83. Le report, chantier 3 : Hermes — trois blocs après « Limits », lot 3 (27/12, 439 à 444)

- **Demande** : « go » (27/12) sur le lot 3 annoncé la veille (POSITION.md : Automation, Profiles et Engine entrent dans Hermes ; « Profiles » quitte le rail). Plan en huit étapes lu avec le go.
- **Fait, côté service (439, `8ec2c42`)** : rien ne vit dans le service. Les tâches planifiées par `cron.manage` (liste avec les tâches en pause, ajout, pause, reprise, retrait) ; les sessions des autres agents par `session.foreign.list` ; les profils du moteur par `GET /api/profiles` et `/api/profiles/active` (création, export et import par ses routes). Les corps sont jugés avant d'être lus : une réponse qui n'est pas celle du moteur rend rien, jamais une liste vide mensongère. Un geste fait mais une relecture impossible rend `aRelire` : l'écran ne garde pas un état que le moteur n'a pas confirmé. Les réglages d'Automation passent par la porte du lot 2 (`PUT /api/config`, la seule clé) : `cron.catch_up_missed`, `cron.preflight`, `cron.allow_agent_scheduling`, `cron.max_parallel_jobs`, `timezone`, `goals.max_turns`. Le fuseau est jugé dans le service contre la liste que la machine connaît (`Intl`) : le moteur ne juge pas la clé `timezone`, une valeur inconnue y retombe en silence sur celui de la machine.
- **Fait, côté écran (440, `21967cc`)** : après « Limits », trois blocs repliés, un seul ouvert à la fois, chacun annonçant fermé sa valeur — Automation (« None scheduled », ou « N jobs · M paused »), Profiles (le profil servi : « default »), Engine (la même lecture que la pastille de la carte : « Up to date », « Update available », « Updating… », « Rolling back… », « Reconnecting », « Hermes isn't responding », « Hermes not detected »). Automation : les tâches du moteur (interrupteur, retrait), « New job » qui s'ouvre sur place (Name, When, Do ; la note dit que le résultat reste chez Hermes, rien n'arrive dans le chat) ; Job settings (Catch up missed runs, Preflight check, Scheduled runs may create jobs, Runs at once, Time zone) ; Goals (Goal turn limit — une ligne, pas le bloc « Goals & reminders » de l'aperçu, qui parle d'une conversation). Profiles : les profils du MOTEUR, le profil servi marqué « In use » ; « New profile » ; Profile archive (Export profile, Restore an archive) ; Sessions from other agents (Codex CLI, Claude Code). Engine : la carte du moteur TELLE QUELLE, sortie de System ; l'état du moteur est lu et suivi avant que la carte soit montée (`hermes-moteur.tsx`) ; System garde l'application et dit où est la carte (« Hermes, the engine, updates from its own block »).
- **Le déménagement** : l'entrée « Profiles » du rail devient « Presets » et passe dans la famille Application, après Conversations — un preset (un lot de réglages du chat, `src/lib/profiles.ts`) n'est pas un profil (un Hermes à part) ; le chantier 5 la rangera sous Conversations, comme sur la maquette. Aucun réglage n'est perdu : les sept réglages d'un preset se lisent et s'écrivent comme avant. Dans Hermes › Instructions, la bibliothèque dit « prompt » partout (« New prompt », « Prompt name », « Delete the prompt ») : « preset » ne désigne plus que les lots de réglages.
- **Épreuves (441, `12a1a61`)** : `scripts/test-hermes-automatisation.ts` (37 réussites) — les lecteurs sur des corps de la forme de ceux du moteur, les valideurs, les clés d'Automation ; la liste unique des clés couvre les quatre blocs (52) ; `test-profiles-flow.ts` juge enfin les mots anglais (deux expressions régulières encore françaises depuis le 18/12 : échec préexistant, réparé) ; les gardes de System et de l'entrée « Presets » suivent le déménagement. Preuves : `tsc` front et service 0 ; eslint 0 erreur (168 avertissements préexistants, 0 neuf) ; gardes de source 0 échec ; suite autonome 41/45, 2 ignorés, 2 échecs de pile vivante identiques à la référence ; banc isolé `test-profiles-flow` 19 OK. Les deux blocs rendus seuls, sans pile ni réseau (`react-dom/server`, les deux React pris dans le dépôt) : 18 états vécus — vide, en chargement, lu, en erreur, en attente.
- **Correctifs après lecture de l'écran servi (442, `6c4f456` ; 443, `78cad22`)** : le champ « When » portait ses exemples en texte fantôme, illisibles sur un téléphone — il prend son nom, une liste de suggestions (every monday 9am, weekdays at 9am, every 2h, 30m, 0 9 * * *) et une ligne qui dit qu'une date seule joue une fois (les formes de `cron/jobs.py`, `parse_schedule`). « Runs at once » : vide ou 0 = sans limite (`hermes_cli/config_defaults.py`), pas « le défaut du moteur » ; la note le dit. Le profil servi disait « 0 skill ». À regarder : dans les minutes qui suivent une relance, le moteur a répondu « 0 skill » pour ce profil, puis « 60 skills » une demi-heure plus tard — la première lecture dit moins que la seconde ; relire avant de croire un compte.
- **Adaptations à la maquette** : (1) Pas de bouton « Use » sur un profil du moteur : `POST /api/profiles/active` ne change que les prochains lancements, et le lanceur comme `agent-starter.ts` démarrent la passerelle sur `--profile default` — un « Use » promettrait un changement qui n'arrive pas ; le profil servi porte « In use ». (2) « Choose a file… » devient un champ de chemin : un navigateur ne donne pas le chemin d'un fichier choisi ; l'import attend un chemin sur CE disque. (3) « Preview » et « Import » d'une session d'un autre agent ne sont pas reportés : aucune session étrangère sur cette installation pour les exercer. (4) La carte du moteur n'est pas re-skinnée : ses parties (version, mise à jour, « History · N steps », « Hermes is installed on another machine ») sont les lignes « Engine version », « Engine update », « Engine connection », « Engine steps » de l'aperçu.
- **Chez le moteur** : aucune écriture par ce lot — `config.yaml` n'a pas bougé depuis le 26/12 (23 h 23). Aucun geste n'a été joué pour de vrai : création d'une tâche, interrupteur d'une tâche, réglage d'Automation, création ou export d'un profil, restauration d'une archive — joués sans réseau. Le premier « Create job » se joue sur accord.
- **Mesuré sur l'écran servi** (`78cad22`, après trois relances — 02 h 18, 02 h 25 et 02 h 45 — 1440 × 900 et 390 × 844) : dix blocs dans Hermes, « Model » seul ouvert à l'ouverture ; chaque bloc s'ouvre seul ; « New job » et ses champs tiennent dans les deux tailles ; rien ne dépasse ; aucune erreur du navigateur. Valeurs réelles lues : « No scheduled jobs » ; Catch up missed runs et Preflight check allumés, Scheduled runs may create jobs éteint ; « Runs at once : No cap » ; « Time zone : System time zone » ; « Goal turn limit : 20 » ; un profil, « default », « In use » ; « No sessions found » pour Codex CLI et Claude Code ; Engine annonce « Update available » (Hermes 1.1.1 est paru, 0.23.3 en place — la carte seule le dit, rien n'a été lancé).
- **Non reporté** : le bloc « Goals & reminders » de l'aperçu (une conversation, pas un réglage) ; « Use », « Choose a file… », « Preview » et « Import » (ci-dessus) ; l'entrée « Presets » sous Conversations (chantier 5).
- **Leçons** : (1) « Vide » n'est pas « défaut » : lire le commentaire de la clé chez le moteur (`max_parallel_jobs` : « None/0 = unbounded ») avant d'écrire la phrase sous un champ. (2) Un texte fantôme n'est pas une explication : il disparaît à la première lettre et ne se lit pas sur un écran étroit — une liste de suggestions et une ligne. (3) Une épreuve qui juge des mots d'écran meurt à la traduction, des mois plus tard ; la suite autonome ne la joue pas (elle demande la pile) — le banc isolé l'a montrée. (4) Rendre un composant seul depuis un script hors dépôt prend DEUX React (celui du dépôt et celui du cache de bun) : `createRequire("…/package.json")("react-dom/server")`. (5) Une clé que le moteur ne juge pas (`timezone`) se juge côté service, contre la liste que la machine connaît. (6) Hors lot, constaté sur la carte du moteur : les notes de version s'y affichent en Markdown brut (« **Release Date:** »).

## 84. Le report, chantier 4 — Add-ons : Tools & extensions, lot 1 (27/12, 445 et 446)

- **Demande** : « go » (27/12) sur le lot 1 du chantier 4 annoncé le même jour — l'entrée encore ancienne de novembre prend la maquette (§68, §14) ; Skills puis Providers suivent.
- **Fait, l'écran (445, `d79f211`)** : le titre seul — la phrase sous le titre part. « What Hermes can do — 3 links » : trois liens, leur place en gris à droite, une flèche ↗ ; Web search et Image analysis mènent à Hermes › Capabilities (le bloc s'y ouvre ; un passage par le rail rouvre Hermes sur Model — la demande vaut pour cette venue), Skills à sa page. Aucun interrupteur, aucune pastille : un lien ne règle rien, il mène au réglage. « Ready », « No key », « Depends on the model », « Present », le bouton « Manage keys » et la carte « Skills · Open » partent. « Add a repository or server » : le titre a la classe d'un bloc fermé ; fermé, rien ; « N tools added » après un ajout ; ouvert, le champ (AddAnything) et la liste réelle (ExtensionRow : Enabled, Update, Check, Pin, Remove, « N available », « Latest changes »). Trois blocs fermés portent les clés du moteur, lues chez lui (relevé du 27/12 : tout au défaut sur cette installation) : « MCP servers · 2 settings » (First-turn wait for servers (s) 1,5 ; Servers connected at once 4, 0 = unlimited ; la note dit « new conversations »), « Plugins · 6 settings » (Update check every (hours) 24 ; Apply updates without asking Off ; Third-party plugins run — In the engine process, ou In a separate host ; Clone timeout (s) 300 ; Load timeout (s) 10 ; Plugin hook timeout (s) 30 ; la note dit « read when Hermes starts »), « Hooks · 1 setting » (Accept new hook commands without asking Off ; la ligne « Event hooks » s'ouvre sur place : la liste des hooks shell du moteur — « No hook yet. » —, l'événement en menu fermé (les 48 noms de `VALID_HOOKS`), la commande, « Add » ; « Remove » retire le hook et son approbation). Moteur éteint : le champ d'ajout (un `fieldset` natif), les réglages et les hooks attendent, gris ; les liens restent actifs — ils mènent à l'entrée, qui dit son état.
- **Fait, le service (445)** : rien ne vit dans le service. Neuf clés dans la table unique (`CLES_OUTILS` : `mcp_discovery_timeout`, `mcp.discovery_concurrency`, six `plugins.*`, `hooks_auto_accept`), écrites par la porte du lot 2, une clé par geste ; une forme neuve « choix fermé » (`plugins.isolation` : in_process / host — une valeur reçue hors options se montre brute, jamais masquée). Les hooks par la porte dédiée du moteur (`GET / POST / DELETE /api/ops/hooks`, `hermes_cli/web_routers/ops.py`) : les corps jugés avant d'être lus (une réponse qui n'est pas celle de la porte rend rien, jamais une liste vide), chaque geste suivi de sa relecture (sinon `aRelire`).
- **Décision — l'approbation d'un hook** : la maquette disait « Asks before the first run ». Dans cette app, la passerelle ne demande jamais son consentement à un terminal (`agent/shell_hooks.py`) : une commande ajoutée sans approbation ne s'enregistre pas. L'approbation se donne donc au geste, par la porte du moteur — c'est l'écran qui demande (« Run this command? » → « Approve and add ») quand « Accept new hook commands without asking » est éteint, et qui n'a rien à demander quand il est allumé ; la note sous « Event hooks » le dit.
- **Épreuves (445)** : `scripts/test-outils-extensions.ts` (32 réussites) — le lecteur des hooks sur des corps de la forme de la porte (48 événements, deux hooks dont un sans approbation, un corps qui n'en est pas un rend null), les valideurs (événement, commande d'une ligne, 1 000 signes), les neuf clés (bornes, choix fermé, hors tableau refusé), la lecture d'une configuration (tout au défaut ; sans `mcp` ni `plugins` tout se lit nul, jamais un défaut deviné), les annonces des blocs fermés ; `test-hermes-reglages-cles.ts` : la liste unique couvre cinq blocs (52). Preuves : `tsc` 0 ×3 ; eslint 0 erreur, 0 avertissement neuf ; gardes de source 0 échec ; cliquet 0 grossie (SettingsPanel 11 → 11, LigneCle 14 → 12 ; les gestes de Hooks en fonctions de module — BlocHooks 14) ; suite autonome 42/46, 2 ignorés, 2 échecs de pile vivante (`test-agent-resolution`, `test-pool-ghost-streams`) identiques à la référence.
- **Mesuré sur l'écran servi** (`d79f211` ; relance 74 s, 04 h 22 : 36 → 04 h 23 : 50 ; marqueur de construction = HEAD ; 81, 3000, 3003 et 9140 écoutent). À 1440 × 900, chargement neuf : le titre sans phrase ; « What Hermes can do — 3 links », puis trois liens (« Web search · Hermes › Capabilities ↗ », « Image analysis · Hermes › Capabilities ↗ », « Skills · Skills ↗ ») ; quatre blocs fermés — « Add a repository or server » (sans valeur), « MCP servers · 2 settings », « Plugins · 6 settings », « Hooks · 1 setting » ; débord 0, aucune erreur de console. Le lien « Web search » ouvre Hermes, Capabilities seul ouvert ; le rail mène à Tools & extensions (tout fermé), puis à Hermes : Model ouvert. Chaque bloc ouvert montre ses valeurs réelles : 1,5 · 4 ; 24 · Off · In the engine process · 300 · 10 · 30 ; Off · « No hook yet. » · pre_tool_call · « Add » en attente. À 390 × 844 : aucun débord, le menu sous son nom, la zone défile.
- **Chez le moteur** : aucune écriture par ce lot — aucun réglage changé, aucun hook ni serveur ajouté. Le premier hook, le premier serveur et le premier réglage changé se jouent sur accord. L'affichage « moteur éteint » n'a pas été mesuré sur la pile (moteur allumé pendant la mesure).
- **Non reporté** : le 4e lien « Voice » (attend son bloc « Voice » de Conversations, chantier 5 : aujourd'hui il mènerait à une ligne qui n'existe pas) ; « Asks before the first run » (ci-dessus) ; « Repositories & servers » comme titre (le bloc replié est l'entrée) ; l'éclair d'une seconde sur la ligne arrivée (chantier 6, avec la loupe).
- **Leçons** : (1) Un nouveau fichier dans la liste du cliquet rend « avant 0 » : la mesure ne compare rien — ne nommer que les fichiers d'avant, lire les nouveaux à part. (2) Un `&&` dans le JSX est une décision : un état lu par deux entrées se calcule une fois (`engineGateway`). (3) Griser un composant partagé sans le toucher : un `fieldset disabled` autour — natif, zéro propriété neuve. (4) Une clé absente de la configuration se lit `null` ; `undefined` dit « pas lue » (moteur éteint, lecture en cours) — l'épreuve et la note hors ligne s'appuient sur cette différence. (5) Un lien vers un bloc d'une autre entrée passe par l'état du panneau (`goto(id, bloc)` → `blocInitial`) : un passage par le rail efface la demande. (6) `&` dans une commande du terminal la coupe : un message de commit s'écrit dans un fichier (`git commit -q -F`).

## 85. Le report, chantier 4 — Add-ons : Skills (lot 2) et Providers (lot 3) (27/12, 447 à 449)

- **Demande** : « termine tous les chantiers. Travaille en autonomie. Je veux que ce soit fini la prochaine fois que je reviens » (27/12) — les lots s'enchaînent sans nouveau « go », chaque écran annoncé ici avant d'être posé.
- **Mesuré avant** (`e8841df` servi, 1440 × 900) : Skills — « Back Skills · Create a skill · Updates · Maintenance · Sources · Advanced », « 53 shown · 53 installed », « Upload », pastilles « All 53 · My skills 1 · External 0 · Imported 5 · Built-in 47 », « Topic » ; la source d'un skill intégré se lisait « Built into Hermes », la fiche « Bundled with Hermes » ; à 390 px les pastiles restent en pastilles. Providers — « Upload », « No providers yet — "Upload" adds one. ».
- **Fait (447, `9070bb5` ; 448, `3dac8d2`)** : le panneau réel prend le vocabulaire de l'aperçu (§73) — « Skill catalog » (bouton d'en-tête, icône Library ; titre de l'écran) ; « Add provider or service » (bouton, icône Plus ; titre de l'écran ; la phrase de l'état vide) ; « Built-in » partout (groupe, source, note de la fiche). Sous 640 px (§74), les pastilles « Show » et le menu « Topic » de Skills, les pastilles « Show » de Providers deviennent des menus à étiquette dans le déclencheur (`MenuEtroit`, corps de l'aperçu repris tel quel, posé dans `grille-commun`) ; à partir de sm, rien ne change. `FiltresSkills` extraite : `EnTeteSkills` ne grossit pas.
- **Déjà vrai, dit telquel** : moteur éteint (ce qui écrit attend), « Save » allumé à l'écart seulement, 14 et 30 jours lus chez le moteur, « Uses » sans « Last used », un serveur local entre sans clé et renvoie à Tools & extensions. **Non reporté** : la maison « External » garde son nom — l'aperçu dit « By project » (§28), mais le panneau réel n'a pas de liaison skill ↔ projet : ce nom mentirait ; le point du rail « une clé manque » de l'aperçu (§58) — l'état des clés se lit dans la tuile.
- **Preuves** : tsc 0 ; eslint 0 ; gardes de source 0 échec ; cliquet 0 grossie (`MenuSujet` 5 → 3 ; nouvelles `FiltresSkills` 2, `MenuEtroit` 1, `sujetEnCours` 3). Relance 62 s (04 h 50 : 59 → 04 h 52 : 01), marqueur = HEAD.
- **Mesuré après** (`3dac8d2` servi) : à 1440 × 900 — Skills « Skill catalog », cinq pastilles visibles, menu « Topic » 224 px ; Providers « Add provider or service » ; débord 0. À 390 × 844 — Skills : zéro pastille visible, deux menus « Show · All 53 » et « Topic · All topics » de 171 px sur une ligne ; Providers : menu « Show · All 68 » de 335 px ; débord 0 ; aucune erreur de console.
- **Chez le moteur** : aucune écriture.
- **Leçons** : (1) Un mot d'écran qui change se cherche dans tout le dossier : « Upload » vivait dans un bouton, un titre d'écran et une phrase d'état vide. (2) Un composant de l'aperçu propre (`MenuEtroit`) se pose dans le module partagé des grilles, pour que les deux entrées le prennent au même endroit.

## 86. Le report, chantier 5 — Application : le rail, Conversations, Modes et Appearance, Data & Privacy (27/12, 450 et 451)

- **Demande** : « termine tous les chantiers… ne t'arrête pas avant que tout soit fini, peaufiné et vérifié » (27/12).
- **Mesuré avant** (`3dac8d2` servi) : rail « General · Appearance · Conversations · Presets · Chat modes · Storage · System » ; Conversations n'avait que « History — Conversation order » et « New conversations — Folder for first conversations » ; les modes ouvraient sur une carte « General » (mode des nouvelles conversations, déroulé, modèles dans les étapes) ; « Storage ».
- **Fait (450, `cf54ebf`)** : le rail suit l'ordre et les noms de l'aperçu — Conversations, Presets, Modes, Appearance, General, Data & Privacy, System. Conversations, en quatre groupes : **Working folder** (le dossier où naît la première conversation — même clé serveur, même verrou, la note ne paraît que tant que le dossier manque) ; **New conversations** (« Mode for new conversations », quitté la carte General des modes : un réglage vit à l'entrée de son sujet) ; **History** ; **Models & prompts** — un lien vers Presets, où vivent les favoris et les prompts. Appearance › In the conversation reçoit « Steps in the conversation » et « Models in the steps » (mêmes clés) : ce que l'écran montre. Les cartes des modes ne changent pas ; la carte « General » part avec ses trois lignes. « Storage » devient « Data & Privacy » (titre, phrase d'intro, nom accessible).
- **Non reporté, et pourquoi** : les plis de l'aperçu sans source dans l'application — Composer, Voice, During a turn, Documents, Usage statistics — ne se dessinent pas (loi « rien de faux à l'écran ») ; le 4ᵉ lien « Voice » de Tools & extensions reste donc attendu ; « Export or delete » et « Public links » de l'aperçu — exporter et supprimer vivent déjà dans le menu d'une conversation (un réglage vit à un endroit) ; les titres déduits des modes de l'aperçu (« Plan · Main model · Custom instructions ») — les cartes réelles montrent déjà la valeur sous chaque ligne.
- **Preuves** : tsc 0 ; eslint 0 ; gardes de source 0 échec ; cliquet — `ConversationsPane` 11 → 10 (`noteDossier` extraite), `CarteGeneral` disparue (ses trois lignes ont déménagé), plus haute `StorageGroupe` 28. Relance 62 s (05 h 00 : 20 → 05 h 01 : 22), marqueur = HEAD.
- **Mesuré après** (`cf54ebf` servi, 1440 × 900) : rail « Hermes | Skills | Providers | Tools & extensions | Conversations | Presets | Modes | Appearance | General | Data & Privacy | System » ; Conversations « Working folder · To set (required) · Until a folder is chosen, the first conversation is blocked. · New conversations · Mode for new conversations · Chat — Plain conversation… · History · Conversation order Recent · Models & prompts · Favorites and prompts · Presets » ; le lien ouvre Presets ; Modes commence par « Chat », sans carte General ; Appearance « In the conversation : Steps in the conversation · Models in the steps · Show reasoning · Context gauge » ; Data & Privacy « Generated documents 3 versions · 39 Ko in total · 0 o recoverable by cleaning up » ; débord 0 ; aucune erreur.
- **Chez le moteur** : aucune écriture.
- **Leçon** : un réglage déménage avec sa clé — l'écran qui le reçoit lit et écrit la même clé ; rien à migrer, rien à perdre.

## 87. Le report, chantier 6 — finitions : la loupe ; ce qui reste non reporté ; fin du report (27/12, 452 et 453)

- **Demande** : « termine tous les chantiers… ne t'arrête pas avant que tout soit fini, peaufiné et vérifié » (27/12).
- **Fait (452, `6639a86`)** : la loupe (§39) — un champ « Search a setting » sous la marque du rail, dans la colonne (à partir de 1100 px ; le rail du téléphone est une rangée d'onglets, sans champ). Il cherche parmi ce qui a un nom dans une table : les entrées du rail, les blocs de Hermes, les clés du moteur (`cles-hermes.ts`) et les réglages du registre (`lib/settings.ts`). Un résultat mène à son entrée ; une ligne de Hermes ouvre son bloc par la porte du lot 1. Huit résultats au plus ; flèches, Entrée, Échap au clavier. Les anciens noms restent cherchables (« Storage », « Chat modes »), jamais montrés. Une ligne sans nom dans une table ne se trouve pas ici : elle se trouve à l'œil.
- **Non reporté, et pourquoi** : (1) « Restore » sur un écart à la valeur d'origine (§40) — les origines vivent dans le code du moteur, pas dans une table que l'app puisse lire ; le premier pas serait un relevé des valeurs par défaut, sans écriture ; (2) l'éclair d'une seconde sur la ligne arrivée — la loupe ouvre le bloc, pas encore la ligne ; (3) le 4ᵉ lien « Voice » de Tools & extensions et les plis de Conversations sans source (Composer, Voice, During a turn, Documents, Usage statistics) — l'app n'a pas ces réglages ; (4) « Export or delete » et « Public links » — exporter et supprimer vivent déjà dans le menu d'une conversation ; (5) les titres déduits des modes — les cartes réelles montrent la valeur sous chaque ligne ; (6) l'aperçu reste la référence de design : ses plis non reportés y restent, la liste en est tenue ici (§81 à §87).
- **Preuves** : tsc ×3 0 ; eslint 0 ; gardes de source 0 échec ; cliquet 0 grossie ; le nouveau fichier lu seul : plus haute `LoupeReglages` 10. Relance 66 s (05 h 06 : 05 → 05 h 07 : 11), marqueur = HEAD. Suite autonome : 42/46 — 2 échecs connus de pile vivante (`test-agent-resolution`, `test-pool-ghost-streams`), 2 ignorés ; voir (453).
- **Mesuré après** (`6639a86` servi) : à 1440 × 900 — champ 175 × 32 px ; « sto » → « Data & Privacy · entry », « Store size cap (MB) · Hermes › Permissions », « Hard stop · Hermes › Limits » ; « perm » → « Permissions · Hermes » ; « chat modes » → « Modes · entry » ; « limits » + Entrée → Hermes ouvert, le pli « Limits » seul ouvert, le champ vidé. À 390 × 844 — champ caché (0 px) ; Conversations sans débord ; aucune erreur de console.
- **Chez le moteur** : aucune écriture par les chantiers 4 (lots 2 et 3), 5 et 6.
- **Fin du report** : les six chantiers sont fermés. L'application fait foi pour toute entrée reportée ; l'aperçu reste à `/parametres-apercu` comme référence de design. — Corrigé après les cinq passes de vérification : §88 (le champ de la loupe dit « Search settings », le mot de l'aperçu, depuis (454)).

## 88. Le report, après les cinq passes de vérification — corrections (27/12, 454 à 456)

- **Demande** : « envoie d'abord plusieurs agents faire des passes de verification en tout genre » (27/12). Cinq passes en lecture seule, en parallèle (revue du diff `e8841df..HEAD` ; contrôles statiques et traçabilité des anciens noms ; écran servi en vrais clics à 1440 × 900 et 390 × 844 ; chemins « moteur éteint » et sécurité ; les documents face à la vérité, l'aperçu compris) ; aucun fichier touché par elles.
- **Fait (454, `2c2a445` ; 455, `bbb4443`)** : (1) La loupe mène un réglage à l'entrée qui le PORTE — « Mode for new conversations » → Conversations, « Steps in the conversation » → Appearance (table `ENTREE_EXPLICITE`), les clés de Tools & extensions → leur pli nommé ; les clés sans écran dans les Paramètres (les favoris, `agent.update`) ne sont plus indexées ; un résultat depuis Hermes ouvre son pli, entrée déjà ouverte (`useBlocDemande`) ; le champ dit « Search settings » ; Échap referme la liste sans fermer les Paramètres (Radix écoute Échap au document, avant React — `escapeDuDialogue`). (2) Conversations › « Models & prompts » porte deux liens vrais : « Mode instructions » → Modes, « Complete presets » → Presets (les favoris vivent dans le sélecteur de modèle du chat) ; la note de « Working folder » dit « The service didn't respond (8 s). » quand la liste n'a pas pu être lue, au lieu de « aucun dossier » ; le toast « Setting not saved » distingue service muet et refus. (3) Skills et Providers : ni compte ni « No … installed » quand la liste n'a pas été lue. (4) Data & Privacy : `aria-label` aligné sur le titre ; lien « Privacy settings » → Hermes › Privacy. (5) Modes : trois valeurs calculées que plus aucune carte ne lisait, retirées. (6) `scripts/qa-storage-dom.ts` cherche le `aria-label` actuel.
- **Preuves** : tsc ×3 0 ; eslint 0 ; gardes de source 0 échec ; cliquet 0 grossie (7 fonctions amoindries, 12 nouvelles, plus haute `casDossier` 4) ; suite autonome 42/46 (les 2 échecs connus de pile vivante), 2 ignorés. Relances : 88 s (11 h 35 : 01 → 11 h 36 : 29) puis 61 s (11 h 41 : 16 → 11 h 42 : 17), marqueur = HEAD.
- **Mesuré après** (`bbb4443` servi) : à 1440 × 900 — « mode for new » → « Mode for new conversations · Conversations », Entrée ouvre Conversations ; depuis Hermes, « limits » + Entrée → le pli « Limits » seul ouvert ; « steps in the conv » → Appearance ; « plugins » → « Tools & extensions › Plugins » ; « favorites » → rien ; « storage » → « Data & Privacy · entry » ; « chat modes » → « Modes · entry » ; Échap la liste ouverte → liste fermée, champ vidé, dialogue ouvert ; Échap sans liste → dialogue fermé ; « Complete presets » → Presets ; « Mode instructions » → Modes ; « Privacy settings » → Hermes, pli « Privacy » seul ouvert ; aucune erreur. À 390 × 844 — champ caché ; les deux liens dans la largeur du dialogue (20 → 369 px) ; page 390/390.
- **Chez le moteur** : aucune écriture.
- **Leçons** : (1) Une loupe qui indexe une clé suit l'écran qui la porte : une table explicite pour les clés déménagées, pas le préfixe hérité du registre. (2) Radix écoute Échap au document, en capture, avant React : pour qu'Échap ferme une liste avant le dialogue, c'est `onEscapeKeyDown` du dialogue qui cède (`preventDefault`) quand la liste est dans le DOM. (3) « Aucun » et « non lu » ne sont pas la même phrase : un compte ou un vide ne s'affiche qu'après une lecture réussie.
