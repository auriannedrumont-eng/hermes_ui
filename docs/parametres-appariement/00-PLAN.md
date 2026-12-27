# Plan — appliquer l'aperçu des Paramètres à l'application (chantier 7 « Le rendu »)

État : ENGAGÉ le 27/12/2026, après les quatre inventaires (01 à 04, même dossier). L'utilisatrice a donné l'autonomie complète : « réalise tout en toute autonomie avec des agents. je veux que ce soit fini quand je reviens ».

## 1. La demande

Paroles de l'utilisatrice, dans l'ordre :

- « j'avais dit d'appliquer la maquette à l'application »
- « faire matcher toute la maquette à l'application hermes web »
- « penser avant d'agir », « ne pas se précipiter »
- « réalise tout en toute autonomie avec des agents. je veux que ce soit fini quand je reviens »

Deux mots pour se repérer : l'**aperçu** est la maquette, servie à `/parametres-apercu` (code : `src/app/parametres-apercu/`). Le **panneau réel** est ce que montre l'application quand on ouvre les Paramètres (code : `src/components/settings/`).

## 2. Pourquoi le report précédent n'a pas donné le rendu de la maquette

1. Il a copié les textes et les blocs, en gardant le cadre, le menu, la loupe et l'anatomie des lignes de l'ancienne application.
2. La règle écrite alors — « pour une entrée reportée, c'est l'application qui fait foi » — a laissé s'accumuler des écarts sans les signaler (inventaire 04).
3. Aucune mesure ne comparait l'écran de l'application à celui de l'aperçu.

## 3. La règle nouvelle (elle remplace la précédente)

1. **L'aperçu fait foi pour tout ce qui se voit** : le cadre, le menu, la loupe, les blocs, les lignes, les contrôles, les textes, les tailles, les couleurs, aux deux tailles d'écran.
2. **L'application fait foi pour les données et les gestes** : les valeurs viennent du moteur ; chaque contrôle fait un geste réel ; rien de faux à l'écran.
3. **Une seule écriture** : l'application dessine avec les composants de l'aperçu. On ne recopie plus leurs formes. Ce que l'aperçu n'a pas et que l'application a (une ligne, une entrée) s'ajoute aux deux, dans le style de l'aperçu.
4. Une ligne de l'aperçu sans donnée réelle ne se dessine pas dans l'application. La liste en est tenue (section 10).
5. Rien de ce qui marche ne part avant que sa nouvelle place marche.

## 4. Ce que les inventaires ont établi

- L'aperçu est déjà une bibliothèque en puissance : ses 41 primitives de dessin n lisent aucun état global, tout vient par des props (`OutilsEntree`, `OutilsEcran` `ecrans-hermes.tsx:53`, `OutilsGrille`). Aucun `useContext`, aucun `fetch` dans son dossier (01).
- Ses points de collage aux données d'exemple sont dénombrables : 22 imports, plus des constantes et des `useState` initiaux dans les composants (01, section 7). La valeur d'exemple de chaque ligne sert de défaut (`lue()`, `page.tsx:752`) ; la clé d'une ligne est positionnelle (`cleDe(pli, gi, rang)`).
- Trois maisons d'état, pas deux : `EtatReglages` (entrées génériques), `EtatHermes` (écrans d'Hermes), et six réglages d'Hermes dans des `useState` de la page (`page.tsx:2117-2122`).
- L'aperçu ouvre des écrans qui remplacent la liste, avec « ‹ Retour » (règle E10) ; l'application déplie sur place (03, 04).
- Les 860 px ne sont pas un écart : c'est la règle de l'aperçu (DESIGN-EPURE §74). L'écart est ailleurs : l'aperçu est un panneau collé au bord gauche (coin droit arrondi, ombre, deux tons) ; l'application un dialogue centré sur un seul ton (01, 03).
- Tout ce qui FAIT dans l'application vit dans 19 hooks (`src/hooks/use-*.ts`) et un service socket ; les composants dessinent et appellent. Règle « écrire puis relire » partout (02).
- L'application a de vraies portes que l'aperçu ne montre pas, et l'inverse (02 section 7, 04).

## 5. L'architecture cible

1. **L'aperçu devient une bibliothèque, plus une page de démonstration.** `page.tsx` (3 120 lignes) garde pour lui les primitives, la coquille et la colle ; un fichier `page.tsx` n'a pas le droit d'exporter autre chose que la page. Découpe en fichiers frères du même dossier : primitives, coquille (cadre, menu, loupe, notes du bas), rendu des entrées, écrans d'Hermes écrits dans la page, navigation. `page.tsx` garde l'état d'exemple et la page. Rendu de l'aperçu : identique avant et après (preuve : la mesure, section 6).
2. **La colle devient un composant** `<Parametres source={…} />` ; le contrat d'une source est écrit dans `src/app/parametres-apercu/source.ts` (types commentés). La page de démonstration fournit la source d'exemple. L'application fournit la source réelle. La navigation (entrée, pli, pile d'écrans, recherche, clavier, Échap) vit dans la bibliothèque, une seule fois.
3. **La source réelle** est un jeu d'adaptateurs, dans des fichiers neufs (`src/components/settings/reel/`). Un adaptateur monte les hooks qui existent, construit les valeurs et les gestes, et rend l'écran de l'aperçu. Les valeurs manquantes ne s'inventent pas : la ligne ne se dessine pas, ou elle dit la vérité (« The service didn't respond (8 s). »).
4. **Les clés deviennent explicites.** Une ligne de donnée peut porter une clé de réglage stable ; la clé positionnelle ne sert plus qu'à l'exemple. Une table de correspondance (inventaires 05 à 07) relie chaque ligne de l'aperçu à sa clé, sa route ou son hook réel.
5. **Le cadre** : les Paramètres de l'application s'ouvrent comme l'aperçu — un panneau de 860 px collé au bord gauche, coin droit arrondi, ombre, deux tons (menu plus sombre que le contenu), le reste de la fenêtre sombre. Skills et Providers prennent toute la largeur, sans coin ni ombre. Sous le capot cela reste un dialogue (`role="dialog"`) : Échap et les tests d'accessibilité gardent leur sens.
6. **Un seul point de rupture : 640 px.** Sous 640 : liste déroulante native des entrées, loupe en haut, carte centrée de 332 px — comme l'aperçu.
7. **Les anciens composants de dessin du panneau réel partent à la fin** (lot 5), quand leur remplacement est mesuré. Leurs parties « comportement » (hooks, handlers) restent, appelées par les adaptateurs.

## 6. La preuve : la mesure « aperçu contre application »

- Outil : `appariement-mesure.py`, dans les scripts de la skill `hermes-web` (il conduit le navigateur de test, comme la sonde des Paramètres). Mode d'emploi : `references/appariement-mesure.md` de la même skill.
- Pour chaque vue (une entrée, un pli ouvert, un écran), aux deux tailles (1440 × 900, 390 × 844), il ouvre l'aperçu puis l'application et écrit le **squelette** de chacune : la liste des éléments visibles de haut en bas — rôle, nature du contrôle, texte, taille, graisse, couleur, bordure, rayon, place, hauteur.
- Il compare les deux squelettes. Les valeurs sont masquées (les données diffèrent par construction) : un écart de texte compte pour « valeur » seulement si l'élément a le même rôle, la même place et le même contrôle.
- **Verdict par vue** : écarts de forme (rôle, contrôle, taille, couleur, place, hauteur) = 0 ; écarts de texte = 0 hors valeurs ; chaque écart de valeur est listé.
- Le même outil sert à l'aperçu : les squelettes de l'aperçu AVANT la découpe sont la référence ; APRÈS, 0 écart.
- **Personne ne déclare un lot fini sans ce verdict.**
- Les gestes qui écrivent ne se jouent jamais sur la pile vivante pour vérifier : ils se jouent sur une pile isolée (`bun scripts/run-tests.ts --e2e --iso <filtre>`) ou sur des données fictives.

## 7. Les lots

| Lot | Quoi | Effet visible à la fin du lot |
| --- | --- | --- |
| 0 | La mesure : l'outil, les squelettes de référence de l'aperçu, le rapport de départ | Aucun changement à l'écran |
| 1a | La bibliothèque : découpe de `page.tsx`, le contrat `source.ts`, `<Parametres source>` ; l'aperçu devient la première consommatrice | Aucun changement à l'écran (aperçu identique) |
| 1b | La coquille réelle : le dialogue devient le panneau de l'aperçu (cadre, menu avec ses 11 entrées, loupe, notes) ; les anciens écrans sont montés provisoirement tels quels | Cadre, menu, loupe, notes = l'aperçu ; le contenu des entrées est encore ancien |
| 2 | Hermes : les plis, leurs écrans, rendus par les écrans de l'aperçu ; adaptateur réel | Hermes = l'aperçu, avec les vraies valeurs |
| 3 | Conversations, Presets, Modes, Appearance, General, Data & Privacy : adaptateurs vers les entrées de l'aperçu | Ces six entrées = l'aperçu |
| 4 | Skills, Providers, Tools & extensions, System : les explorateurs et écrans de l'aperçu, données et gestes réels | Ces quatre entrées = l'aperçu |
| 5 | Téléphone, clavier, les états (vide, moteur éteint, non lu), mesure complète, ménage des anciens composants de dessin | Les deux tailles = l'aperçu ; le code mort est parti |
| 6 | L'aperçu reçoit ce que l'application a en plus, et perd ce qui n'aura jamais de porte réelle ; documents ; skill | Les deux côtés se correspondent ligne à ligne |

Chaque lot suit le même chemin :

1. L'effet à l'écran est annoncé (dans le rapport du lot).
2. Des agents écrivent le code, sur des fichiers disjoints ; un agent n'est jamais juge de son propre travail.
3. Les contrôles : `tsc` ×3, eslint, gardes de source, cliquet, les tests unitaires du périmètre.
4. L'orchestrateur relance la pile et lance la mesure du lot.
5. Des agents de vérification, en lecture seule, lisent l'écran et le rapport de mesure ; les gestes qui écrivent se jouent sur une pile isolée.
6. Les corrections, puis le commit.

## 8. Les gardes

- **Le moteur** : rien ne s'écrit chez lui hors d'un geste réel de l'utilisatrice. Empreinte du fichier de configuration au départ du chantier : `bbce199e507fbf91d2024d6fccda96bbba31586e4444b36efc33176c0242cc07` (26/12/2026 23:23:57). Elle est vérifiée à la fin de chaque lot.
- Aucun agent ne fait de `git`, ne relance la pile, ne lance de build, ne touche au navigateur de test (sauf l'agent de mesure désigné), ne joue de `qa-*.ts` ni de `run-tests.ts`.
- Les comportements existants (inventaire 02, section 3) : la liste est relue à chaque lot.
- Les fichiers sont disjoints entre agents qui travaillent en même temps.
- Rien n'est poussé sur GitHub.
- Interdiction absolue de recopier un composant de l'aperçu dans `src/components/settings/`.

## 9. Décisions prises d'avance (l'utilisatrice a donné l'autonomie)

1. **Le cadre** : panneau de 860 px collé au bord gauche, comme l'aperçu ; Skills et Providers pleine largeur. La croix et Échap ferment.
2. **Le point de rupture** : 640 px seul. Entre 641 et 1100 px, le menu de gauche reste visible (aujourd'hui l'application le remplace par des onglets).
3. **Les sous-écrans** : un pli qui ouvre un écran remplace la liste, avec « ‹ Retour » (règle E10). Les déplis sur place disparaissent.
4. **L'entrée ouverte par défaut** : Hermes (l'aperçu), plus General.
5. **Les phrases d'explication sous les lignes** partent avec l'ancien dessin. Une information qui compte et qui n'a plus de place va dans une note du bas du volet (le mécanisme de l'aperçu) ; la liste en est faite au lot 3.
6. **L'enregistrement** : un écran qui a un « Save » dans l'aperçu écrit au « Save », puis relit ; les autres écrivent au geste, puis relisent. La règle « écrire puis relire » reste partout.
7. **Les points du menu** : allumés par un état réel quand il existe (une extension à mettre à jour, une clé à tester, refusée ou épuisée, une mise à jour du moteur) ; sinon pas de point.
8. **« Restore » et « Changed settings »** : réels seulement si l'origine des valeurs se lit sans rien écrire ; sinon absents de l'application, et retirés de l'aperçu au lot 6.
9. **« Advanced parameters »** revient dans Hermes › Model, réel : les réglages d'expert existent (clés `hermes.expert.*`, réglés aujourd'hui depuis le composeur). Cette décision renverse celle du 26/12 (« réglages d'expert retirés ») : l'aperçu fait foi.
10. **Une ligne de l'aperçu sans porte réelle** n'est pas dessinée dans l'application. Au lot 6, si le moteur possède le réglage, la porte est bâtie ; sinon la ligne quitte l'aperçu. L'aperçu ne montre que ce qui est réel.
11. **Ce que l'application a et que l'aperçu n'a pas** (Token prices, Presets, Prompt library, Context window, Last startup, Copy files before each change, les 11 tâches auxiliaires, l'effort « Max », le tri et les filtres de Data & Privacy) : gardés dans l'application, dessinés dans le style de l'aperçu, ajoutés à l'aperçu au lot 6.
12. **La langue de l'écran** : anglais partout (lexique). Les messages français encore servis (toasts des prompts et de la mémoire, note de clé, journal du moteur) passent en anglais.
13. **Les petits défauts vus à la mesure** partent : le repère interne « (C6) », les espaces avant les deux-points.
14. **GitHub** : rien n'est poussé.

## 10. Lignes de l'aperçu sans donnée réelle

(Tenue au fil des lots : élément, raison, source. Candidates d'après les inventaires 02 et 04, à trancher par les correspondances 05 à 07 : Goals & reminders, Auto-approval, « Use » sur un profil, Choose a file, Preview / Import, « Voice » dans Tools & extensions, les plis de Conversations sans réglage (Composer, Voice, During a turn, Documents, Usage statistics), « Export or delete », « Public links ».)

## 11. Règles communes à tout agent d'implémentation

- Avant la première édition : skills `hermes-web` et `freebuff-agent-pack` chargées, les six fichiers du pack générique lus (02, 03, 04, 05, 06, 08), ce plan lu.
- Périmètre : seuls les fichiers listés dans sa mission. Interdictions : `git` qui écrit, relance, build, `run-tests.ts`, `qa-*.ts`, navigateur, `.env`, écriture chez le moteur, recopie d'un composant de l'aperçu.
- Contrôles obligatoires après la dernière modification : `tsc` ×3, eslint sur ses fichiers, `bun scripts/test-source-guards.ts`, le cliquet sur les fichiers existants modifiés, les tests unitaires du périmètre.
- Aucune donnée inventée ; l'interface en anglais ; le vide dit « None » ; les conventions des fichiers voisins ; chaque fichier garde sa fin de ligne.
- Livrable : un rapport dans `docs/parametres-appariement/rapports/` (effet à l'écran, fichiers, contrôles et chiffres, non fait, risques, fichiers hors périmètre à toucher).

## 12. Journal des lots

- 27/12, 14 h 41 : quatre inventaires en lecture seule lancés (délégation `deleg_9db57264`), rendus à 15 h 39 : 01 (47,5 Ko), 02 (46,9 Ko), 03 (66 Ko, 202 lignes de mesure, 54 captures), 04 (39,8 Ko).
- 27/12, 15 h 47 : première vague (cinq agents) — lot 0, lot 1a, trois correspondances (05, 06, 07).
- 27/12, 17 h : lot 0 rendu — l'outil `appariement-mesure.py` (87 vues, deux tailles, trois modes), 172 squelettes de référence, rapport de départ : FORME 4 952, TEXTE 192, VALEUR 502, aucun des deux côtés à 0 écart ; la passe de stabilité rend 0 écart.
- 27/12, 17 h : lot 1a rendu — `page.tsx` de 3 120 à 430 lignes, dix fichiers frères, `<Parametres source>`, contrat `source.ts`. Prouvé : rendu serveur identique (37 209 caractères), mesure servie « aperçu contre référence » 172 verdicts sur 172 à 0 écart, tsc ×3, eslint, gardes, cliquet, 0 cycle. Commits 458 (documents, `b487376`) et 459 (lot 1a, `b64633a`).
- 27/12, 17 h 25 : deuxième vague (quatre agents en parallèle, fichiers disjoints) — lot 1b (la coquille réelle), lot 2 (Hermes), lot 3 (les entrées de l'application), lot 4 (Skills, Providers, Tools & extensions, System). Chaque lot rend une « partielle » de source (`SourcePartielle = Partial<Omit<SourceParametres, "menu">>`) ; l'orchestrateur les câble.
- 27/12, 18 h 10 : deuxième vague rendue. Lot 1b : le dialogue des Paramètres rend `<Parametres source>` dans un conteneur plein écran, source de transition (anciens écrans montés, menu réel à onze entrées dont Presets pour l'instant). Lot 2, première moitié : la bibliothèque accepte une surcharge réelle (`entree-hermes.tsx` `reel?`, `ecrans-hermes*.tsx`, `reel/hermes/modeles.ts`, `CLES_TERMINAL`). Lot 3 : `reel/application/*` — les six entrées de l'application en données réelles, `etat-application.ts`, `ecranDe`, rapport `lot-3-application.md`. Lot 4, première moitié : Skills réel (`reel/ajouts/skills.tsx`). Hermes, Providers, Tools & extensions et System sont repris en troisième vague.
- 27/12, 18 h 25 : contrôles de l'arbre avant la troisième vague — tsc ×3 : 0 erreur (corrigé : `valeurDOption` dans `contexte.ts`, `LigneDonnee[]` dans `entree-modes.ts`) ; eslint : 0 erreur ; gardes de source : 0 échec (corrigé : `storage:list` par `emitAck`, huit secondes) ; rendu serveur de l'aperçu identique à la référence (37 209 caractères). Troisième vague (trois agents) : lot 2b (Hermes : `reel/hermes/index.ts`, `useSourceHermes`), lot 4b (Providers : `reel/ajouts/providers.tsx`, `index.ts`), lot 4c (Tools & extensions : `reel/ajouts/outils.tsx` ; System : `reel/systeme/index.ts`).
- 27/12, 19 h 30 : troisième vague intégrée (c7-2b) — `reel/source-reelle.tsx` compose les cinq partielles (Hermes, application, ajouts, Tools & extensions, System) ; la partielle de transition et ses trois fichiers sont retirés ; le menu réel suit l'aperçu (dix entrées : `Presets` en sort, `interface` → `general`, `stockage` → `donnees`) ; chaque partielle dit « pas à moi » pour un écran qui n'est pas le sien (`application`, `hermes`), et `ecrireCle` ne part plus chez le moteur pour une clé d'une autre partielle (garde `cle in valeurs`). Barre de défilement du dialogue : `scrollbar-width: thin` (globals.css) — sans elle la carte perdait 5 px à 390. Outil de mesure adapté au panneau réel (conteneur `[role=dialog] main`, même chemin que l'aperçu, pied de maquette écarté, reprise si le navigateur lâche) ; `_CHEMIN_APP = "commun"`. Mesure c7-2b-2 (174 verdicts, 2 tailles, empreinte config inchangée) : 120 mesurables, 43 à 0 écart, FORME 1 282, TEXTE 48, VALEUR 242 ; 54 non mesurés (écrans, plis et portes sans contrepartie réelle — à trancher au lot 6 pour l'aperçu, lots 2c/3c/4d pour le réel ; six portes réelles qui n'ouvrent rien, à diagnostiquer). Contrôles de l'arbre : tsc ×3 = 0, eslint 0 erreur (6 avertissements préexistants), gardes 0 échec, rendu serveur de l'aperçu identique (37 209 car.).
- 27/12, 21 h : vague 4 intégrée (c7-2c) — lots 2c (Hermes), 3c (application), 4d (ajouts + System) rendus par trois agents. Côté réel : la partielle « ajouts » rend enfin ses écrans (`reel/ajouts/index.tsx` + `skills-ecrans.tsx` : 5 écrans Skills, fiche, « Add provider or service », fiche d'un objet) — c'était la cause unique des portes qui n'ouvraient rien ; renvoi « Prompt library » vers Hermes › Instructions ; compteurs Inventory/Recoverable ; menu Compare des Modes ; Skills (5 liens de titre), Providers (compte de modèles seul). Côté aperçu (l'aperçu fait foi, il perd ce qui n'a pas de porte réelle) : 6 plis de Conversations et l'écran Usage figures retirés, ligne Folder rules/Create et 3 lignes de New conversations retirées, écran Prompt library devenu renvoi, écran Export or delete et ligne Public links retirés, écran Presets réécrit (portes + fiches Apply/Duplicate/Delete + écran Create a preset), consignes Modes avec max 4 000 et Reset, écran Generated documents avec la barre réelle (Search files, Sort versions, File type) et tri par taille par défaut, maison « By project » retirée de Skills (236 → 230), liste des noms de modèles retirée de Providers (compte seul), 4e lien « Voice » retiré de Tools & extensions (3 liens), notes d'intro MCP/Plugins ajoutées. Hors vague : `sante.ts` lisait `F:\desktop\runtime\sante.json` (trois « .. » au lieu de deux) et butait sur le BOM → `readSanteManifeste()` rendait null, le pli « Last startup » n'existait pas ; corrigé (deux « .. », BOM retiré). Outil de mesure : vues retirées de l'aperçu marquées absentes (RETIRES_APERCU, 17 vues), références périmées supprimées, classification affinée (l'état d'une bascule/`desactive`/`coche` et le fond d'une bascule = VALEUR ; une boîte plus grande quand le TEXTE diffère = VALEUR ; sinon FORME), tolérance : le pied de page est un emplacement de l'hôte (attribut `data-pied-de-page` posé dans `parametres.tsx`) — masqué des deux côtés avant mesure ; attente de stabilité de l'écran (2 lectures identiques à 0,4 s) et du placeholder « … » / « Checking… » / « Nothing is shown here… » (jusqu'à 15 s). Mesure c7-2d (174 verdicts, 130 mesurables, 94 à 0 FORME/TEXTE) : FORME 214, TEXTE 90, VALEUR 419 ; restent 18 vues avec un écart (engine-update, engine-connection 390, engine-steps, auxiliary-models, pli-engine 390 ; skills, skills-catalog, providers, providers-add, providers-fiche ; modeles-favoris, presets, modes-pli-*, system-pli-application, system-pli-demarrage) → vague 5 (`deleg_d93cb07b`).
- 27/12, 22 h 45 : lot 6 et mesure finale (c7-2g). L'aperçu perd « Roll back to the previous version… » et la tuile « Models on this machine » (aucune route réelle). Deux retraits d'un agent ont été annulés à la relecture (rapport lot 6, encadré) : la famille « Local models » — le panneau réel y range tout fournisseur sans clé du service (`reel/ajouts/providers.tsx`, `famille: p.keyless ? "local" : "fournisseur"`) — et le sélecteur « State » du pied de page, outil de la maquette pour juger ses six états (DESIGN-EPURE §24), qui vit hors panneau et que la mesure masque. Outil de mesure : attente de la fin des valeurs « … » seules (les réglages du moteur arrivent ~9 s après l'ouverture d'un pli Permissions, 40 essais de 0,5 s). Mesure c7-2g (re-mesure de 39 vues après lot 6, fusionnée avec c7-2e) : 174 verdicts, 132 mesurables, **114 à zéro FORME/TEXTE (112 aussi zéro élément d'un seul côté)**, FORME 129 (101 boîtes décalées à texte égal, 22 appariés à texte différent, 6 cadres), TEXTE 64, VALEUR 325 ; 10 vues gardent un écart, tous dus aux données réelles. Commit 462 ; bilan dans `rapports/BILAN-chantier-7.md`. Contrôles : tsc ×3 = 0, eslint 0, gardes 0 échec, `bun run test` 42/46 (2 échecs d'environnement : fichiers verrouillés par la pile).
