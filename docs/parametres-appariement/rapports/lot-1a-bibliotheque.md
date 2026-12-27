# Lot 1a — L'aperçu devient une bibliothèque

Date : 27/12/2026. Périmètre : `src/app/parametres-apercu/` (page.tsx + dix fichiers neufs).
Effet à l'écran : aucun. L'aperçu rendu est identique au caractère près à celui d'avant.

Règle du lot : pur transport. Mêmes noms, mêmes classes, même ordre, mêmes textes, mêmes
comportements. Aucun défaut de l'aperçu n'a été corrigé (liste au §5). Les seuls ajouts sont des
`export`, des imports, le contrat `source.ts` et la séparation démonstration / bibliothèque.

---

## 1. L'architecture obtenue — un fichier = un rôle

Couches, du bas vers le haut (le sens des flèches est celui des imports) :

```
source.ts (types seuls, n'importe aucun fichier du dossier)
primitives.tsx        effets.ts        etat-reglages.ts
        ↓
entrees.tsx   ecrans-hermes-modele.tsx   entree-hermes.tsx
        ↓
coquille.tsx
        ↓
navigation.ts
        ↓
parametres.tsx
        ↓
page.tsx (la démonstration : source d'exemple + export par défaut)
```

Mesuré par script (`F:/hermes/data/cache/scratch/appariement/cycles.py`) : **0 cycle**, aucune
violation des couches. Aucun fichier d'une couche n'importe un fichier d'une couche supérieure.
`coquille.tsx` n'importe ni `entrees.tsx`, ni `navigation.ts` ; `navigation.ts` n'importe pas
`coquille.tsx` ; `parametres.tsx` assemble `coquille` + `entrees` + `navigation`.

### Les fichiers et leurs exports

| Fichier | Rôle | Exports |
| --- | --- | --- |
| `source.ts` (100 l.) | Le contrat : types commentés, aucune valeur. | `OutilsEntree`, `OutilsLigne`, `EcranRendu`, `EntreeMenu`, `MenuParametres`, `SourceParametres` |
| `primitives.tsx` (463 l.) | Le dessin pur : aucune ne lit d'état global, tout par props. | `nombre`, `Etiquette`, `Liste`, `FILET_LIGNE`, `ANCRE_LIGNE`, `CORPS_LIGNE`, `LigneProps`, `SousLigne`, `NoteDeListe`, `POINT_MODIFIE`, `MarqueModifie`, `Ligne`, `LigneObjet`, `PLI_OUVERT`, `COULEUR_EXCEPTION`, `ETAT_VIDE`, `valeurAnnoncee`, `CLASSE_TITRE_PLI`, `CorpsTitrePli`, `PliPorte`, `Pli`, `Choix`, `Compteur`, `ZoneTexte`, `valeurDe` |
| `effets.ts` (36 l.) | Ce qui attend : l'effet d'un réglage non appliqué (en bas du volet), l'écran dont un réglage a changé (§55). | `EFFETS`, `Effet`, `Attente`, `avecMarque`, `sansCles`, `Attentes`, `entrerAttente`, `quitterAttente` |
| `etat-reglages.ts` (29 l.) | L'état plat des réglages : une valeur par clé (positionnelle, `cleDe(pli, gi, rang)`). | `EtatReglages`, `useEtatReglages`, `lue`, `cleDe`, `normaliser` |
| `entrees.tsx` (976 l.) | Le rendu des entrées dessinées depuis leurs données : la ligne de réglage et ses sept formes, les groupes, les écrans, les renvois, les commandes du bas. | `optionsDe`, `surChangement`, `aUnSave`, `attenteDe`, `salirSiRegle`, `surBouton`, `commandeInerte`, `attendLeMoteur`, `nomDeCommande`, `ajoutBloque`, `valeurTeintee`, `cibleDuLien`, `LigneReglage`, `LigneElement`, `ElementAjoute`, `LigneAjout`, `lignesFiltrees`, `montree`, `GroupeVisible`, `aDuContenu`, `ComplementDe`, `groupesFiltres`, `LignesGroupe`, `GroupeEcranVisible`, `NoteEcran`, `EcranCorps`, `marquerFait`, `noteDe`, `fairePied`, `surPied`, `empreinteDe`, `boutonsVisibles`, `useRefus`, `CommandeEcran`, `PiedEcran`, `PropsEntree`, `estInerte`, `freresDuPli`, `lignesVisibles`, `gouverneurDe`, `inerteDansLePli`, `LignesPli`, `GroupesDuPli`, `enTeteDe`, `EntreePlat`, `EntreeGenerique`, `EntreeTitre`, `annonceDuLien`, `LiensEcrans`, `EntreeOuverte` |
| `ecrans-hermes-modele.tsx` (307 l.) | Les quatre écrans du pli Model écrits à la main : Advanced parameters, Auxiliary models, Subagents, Fallback models. Leur état (`EtatModele`) vit chez la source. | `EXPERTS_PAR_DEFAUT`, `EtatModele`, `MajModele`, `ListesHermes`, `OutilsModele`, `expertsModifiesDe`, `nbModifies`, `EcranExperts`, `EcranAuxiliaires`, `EcranDelegues`, `EcranRepli` |
| `entree-hermes.tsx` (453 l.) | L'entrée « Hermes » de l'aperçu : son titre et ses onze plis écrits à la main + `classesDuSeuil`. | `classesDuSeuil`, `EntreeHermes` |
| `coquille.tsx` (227 l.) | Le cadre, le rail des trois familles, le sélecteur étroit, les notes du bas. Le menu vient de la source ; la loupe est passée toute faite. | `EntreeRail`, `EntreeRailCliquable`, `PropsRail`, `ContenuRail`, `RailParametres`, `SelecteurSections`, `NotesVolet`, `pageLargePour`, `classesDuCadre` |
| `navigation.ts` (271 l.) | L'état de navigation — le seul que possède la bibliothèque : entrée, pli, écran, pile, recherche, écarts, attente, Échap, focus. | `libelleRetour`, `useRetourEnHaut`, `useNavigationParametres` |
| `parametres.tsx` (129 l.) | `<Parametres source={…} piedDePage={…} />` : le panneau réutilisable (cadre, menu, loupe, volet, notes, navigation). | `Parametres` |
| `page.tsx` (430 l.) | La démonstration : tables d'exemple, `ETAT_MODELE_EXEMPLE`, `LISTES_EXEMPLE`, `ecranRendu` (qui délègue), `entreeHermes`, la source d'exemple, le sélecteur « Preview state ». | `default ParametresApercu` (seul export, règle Next.js) |

---

## 2. Le contrat `source.ts` en phrases courtes

Un panneau de Paramètres ne possède rien : il reçoit une **source** et la dessine.

- `EntreeMenu` = une entrée du rail : `icon` (icône lucide), `id`, `label`. Son point d'alerte n'est
  pas dans l'objet : il se calcule (`alerteDe`).
- `MenuParametres` = `{ hermes, ajouts, application }` : Hermes seule en tête, puis les ajouts, puis
  l'application, dans l'ordre du rail.
- `OutilsEntree` = ce que la bibliothèque prête à une entrée : `etat` (l'état plat), `porteVers`,
  `vers` (renvoi vers un réglage d'une autre entrée), `marquer` (un effet attend), `confirmer`
  (note du bas qui s'efface), `enregistrer` (le « Save » d'un écran), `ouvrir` / `fermer` (un écran
  racine / retour), `moteurEteint` et `moteurArrete` (l'état « Engine off »), `enAttente` et `salir`
  (le « Save » qui s'allume, §55), `ecrans` (les écrans de données par id, pour dire si une ligne
  mène à un écran qui a un « Save »).
- `OutilsLigne` = `OutilsEntree` + `cle` + `ecran` : ce que reçoit une ligne.
- `EcranRendu` = `{ titre, corps, pied? }` : le rendu d'un écran.
- `SourceParametres` = tout ce qu'un panneau doit fournir :
  - `menu`, `entrees` (les entrées de données, hors Hermes), `grilles` (les entrées dont la grille
    est l'entrée, en pleine largeur : Skills, Providers) ;
  - `etat` (l'état plat des réglages), `cherchables` (tout ce que la loupe cherche, tuiles comprises) ;
  - `titreDeEntree`, `titreDePli`, `titreDeEcran` (le « ‹ Retour » et les en-têtes) ;
  - `alerteDe(id)`, `alerteHermes` (les points du rail) ;
  - `moteurEteint(entree)`, `moteurArrete` (l'état « moteur éteint ») ;
  - `entreeHermes({ outils, pli, surPli, confirmation })` : le rendu de l'entrée Hermes (ses plis
    écrits à la main) ;
  - `ecranDe(id, outils)` : le rendu d'un écran, par son id ;
  - `ecarts(entree, ecran)` : les réglages modifiés de la portée ; `remettreOrigine(ecarts)` :
    « Restore », rend les clés que l'attente doit oublier ;
  - `surEnregistrement?(effet, id)` : **le geste réel d'un « Save » ou d'un geste immédiat** —
    absent dans la démonstration, la confirmation et l'attente suffisent ; c'est le seul champ
    optionnel.

Ce que le panneau réel devra fournir : son menu (icônes + libellés), ses entrées de données (ou
aucune s'il n'en a pas), ses grilles, son état de réglages branché sur ses hooks, ses cibles de
loupe, ses titres, ses alertes, son état moteur, le rendu de son entrée Hermes et de ses écrans, le
calcul de ses écarts, sa remise à l'origine, et **son écriture réelle** dans `surEnregistrement`.
Rien d'autre : le cadre, le menu, la loupe, les notes du bas, l'attente et la navigation vivent
dans la bibliothèque.

---

## 3. Fichiers créés / modifiés

| Chemin | Avant | Après |
| --- | ---: | ---: |
| `src/app/parametres-apercu/page.tsx` | 3 120 l. | 430 l. |
| `src/app/parametres-apercu/primitives.tsx` | — | 463 l. |
| `src/app/parametres-apercu/entrees.tsx` | — | 976 l. |
| `src/app/parametres-apercu/coquille.tsx` | — | 227 l. |
| `src/app/parametres-apercu/ecrans-hermes-modele.tsx` | — | 307 l. |
| `src/app/parametres-apercu/entree-hermes.tsx` | — | 453 l. |
| `src/app/parametres-apercu/effets.ts` | — | 36 l. |
| `src/app/parametres-apercu/etat-reglages.ts` | — | 29 l. |
| `src/app/parametres-apercu/navigation.ts` | — | 271 l. |
| `src/app/parametres-apercu/parametres.tsx` | — | 129 l. |
| `src/app/parametres-apercu/source.ts` | — | 100 l. |
| `docs/parametres-appariement/rapports/lot-1a-bibliotheque.md` | — | ce rapport |

Total du dossier pour ces fichiers : 3 120 → 3 421 lignes (+301 : en-têtes de modules, imports,
commentaires, contrat, navigation). Tous les fichiers du dossier sont en CRLF, comme avant.

Aucun fichier en lecture seule n'a été modifié (`git status` : `page.tsx` modifié, dix fichiers
neufs, plus `docs/` non suivi préexistant).

### Les coutures (mêmes comportements, autre source pour les valeurs)

| Couture | Occurrences |
| --- | ---: |
| `hermes.x` → `hermes.etat.x` (état d'Hermes dans les plis ; `hermes` est devenu `OutilsEcran`) | 36 |
| `annonceMoteur(hermes)`, `annonceCapacites(hermes)`, `annonceMemoire(hermes.memoire, …)` → `hermes.etat…` | 3 |
| `{...porteVers(x)}` → `{...outils.porteVers(x)}` | 30 |
| `entrerAttente(setAttentes, x)` → `salir(x)` (écrans du modèle) ou `outils.salir(x)` (plis) | 3 + 1 + 5 + 2 (modèle), 2 (plis) |
| `attentes.includes(x)` → `outils.enAttente(x)` | 2 |
| `enregistrer(effet, id)` → `outils.enregistrer(effet, id)` (plis) | 2 |
| `marquer(effet, id)` → `outils.marquer(effet, id)` (plis) | 2 |
| `changerHermes(maj)` → `hermes.changer(maj)` | 3 |
| setters d'écran du modèle (`setTemperature`, `setPlafond`, `setGraine`, `setAuxiliaires`, `setModeleAgents`, `setParallele`, `setNiveaux`, `setDelaiAgent`, `setAutoApprobation`, `setRepli`, `setChoixRepli`) → `changer({…})` | 11 |
| setters des plis (`setModele`, `setEffort`, `setApprentissage`, `setSeuil`, `setApprobation`, `setFuseau`) → `changerModele({…})` | 6 |
| `MODELES` / `EFFORTS` / `TACHES_AUXILIAIRES` → `listes.modeles` / `listes.efforts` / `taches` / `modeles` | 7 |
| `outils={outilsHermes}` → `outils={hermes}` (CommandesRapides) | 1 |
| `vers("Image generation", …)` → `outils.vers("Image generation", …)` | 1 |
| `pageLargePour(entree)` → `pageLargePour(entree, grilles)` (la fonction prend les grilles en 2e) | 1 définition + 1 appel |
| `aUnSave(ecran)` → `aUnSave(ecran, ecrans)` (les écrans viennent de `outils.ecrans`) | 1 |
| `EntreeOuverte(props)` → `EntreeOuverte({ grille, ...props })` (`grille={source.grilles[id]}`) | 1 |
| `ContenuRail` / `SelecteurSections` : `HERMES`, `AJOUTS`, `APPLICATION` → `menu.hermes`, `menu.ajouts`, `menu.application` | 3 + 4 |
| `libelleRetour(pile, origine, titre)` → `libelleRetour(pile, origine, titre, { ecran, pli })` | 1 |
| `setAttentes` / `attentes` / `confirmation` / `note` / `setNote` / `setEntree`… → état du hook `useNavigationParametres` | — (la colle) |
| `boutonRetour` (ref locale de la page) → paramètre `boutonRetour` de `useNavigationParametres` (posé par `parametres.tsx`) | 1 |
| Commentaire de `EntreeOuverte` : `(GRILLE_ENTREE)` → `(source.grilles)` | 1 commentaire (2 mots) |

---

## 4. Contrôles et chiffres exacts

Base « avant », mesurée avant la première édition : `tsc` ×3 = 0 erreur ; `eslint` sur le dossier =
0 message ; gardes de source = « Gardes de source : 0 échec » ; cliquet = exit 0 (aucune fonction
grossie).

Après la dernière modification :

| Contrôle | Résultat |
| --- | --- |
| `./node_modules/.bin/tsc --noEmit -p tsconfig.json` | 0 erreur, code 0 |
| `./node_modules/.bin/tsc --noEmit -p scripts/tsconfig.json` | 0 erreur, code 0 |
| `./node_modules/.bin/tsc --noEmit -p mini-services/hermes-chat/tsconfig.json` | 0 erreur, code 0 |
| `./node_modules/.bin/eslint src/app/parametres-apercu -f json` | 33 fichiers, 0 message, 0 erreur, 0 avertissement |
| `bun scripts/test-source-guards.ts` | « Gardes de source : 0 échec », code 0 |
| `python3 …/cliquet-crapper.py src/app/parametres-apercu/page.tsx` | code 0 ; lignes de fonction lues : avant 94, après 10 ; grossies : aucune ; amoindries : `ParametresApercu 36 → 9` ; disparues : 84 (toutes déplacées dans les fichiers neufs) ; nouvelles : aucune ; plus haute après : 9 |
| `F:/tools/crapper/.venv/Scripts/crapper.exe --no-coverage` sur les 11 fichiers | code 0 ; aucune fonction nouvelle au-dessus de CC 2 ; les plus hautes sont d'origine : `LigneReglage` 21, `useNavigationParametres` 18, `EcranCorps` 12, `Ligne` 10 |
| Cycles d'imports (`cycles.py`, scratch) | 0 cycle ; 0 violation de couches |
| Rendu serveur avant / après (`bun -e`, `react-dom/server`, `renderToString`) | avant 37 209 caractères, après 37 209 caractères, **identiques** (`a === b` vrai) |

Deux erreurs corrigées en route (elles n'étaient pas dans l'aperçu mais dans les fichiers neufs) :
- 32 erreurs `react-hooks/refs` dans `parametres.tsx` : le hook retournait une ref (`boutonRetour`),
  ce qui marquait tout l'objet `nav` comme « porteur de ref » au rendu. Sorti du retour : la ref est
  passée en paramètre de `useNavigationParametres` et reste posée sur le bouton dans `parametres.tsx`.
  Deux dépendances d'effet `boutonRetour` ajoutées en conséquence (une ref ne change jamais).
- 4 imports inutilisés nés de la détection par usage (`surChangement` trois fois, `Terminal` et
  `Worktrees` une fois) : exclus de la génération.

### Les modules se chargent-ils à l'exécution ?

Oui, vérifié sans navigateur et sans build : `bun -e` a importé `src/app/parametres-apercu/page.tsx`
et rendu `<ParametresApercu />` par `renderToString` (37 209 caractères de HTML, aucun module en
erreur). Même test sur l'ancienne page (copie temporaire `page-avant.tsx`, supprimée ensuite) :
HTML identique au caractère près. Limite : seul l'état initial a été rendu (pli fermé, entrée
Hermes). Les interactions (clics, saisie) ne sont pas couvertes : pas de navigateur, pas de jsdom
dans le dépôt.

---

## 5. Défauts de l'aperçu vus et non corrigés (pour plus tard)

1. `coquille.tsx`, `classesDuCadre` : le champ `marge` est vide dans les deux branches (`""`) — il
   est mort (concaténé dans le JSX sans effet).
2. `entree-hermes.tsx` : l'indentation des plis d'Hermes est irrégulière dans l'original (le pli
   `Capabilities` a des lignes à 4 espaces au milieu d'un bloc à 14). Conservée telle quelle pour
   ne pas toucher au transport.
3. `page.tsx`, `titreDeEntree` : retombe sur `"Hermes"` pour toute entrée inconnue.
4. `page.tsx`, `ETAT_MODELE_EXEMPLE` : `choixRepli: undefined` est explicite alors que le champ est
   déjà optionnel par `undefined` (sans effet).
5. Le sélecteur « Preview state » et la clé d'état `apercu:etat` restent dans la page : propres à
   la maquette, hors bibliothèque (voulu).
6. `ecrans-hermes-modele.tsx`, `EcranRepli` : l'ajout d'un modèle de repli fait deux `changer(…)`
   successifs dans le même gestionnaire ; avec un `setState` React c'est équivalent à l'original,
   mais le panneau réel devra fournir un `changer` qui accepte des mises à jour fonctionnelles
   successives (ou regrouper les deux écritures).
7. `entree-hermes.tsx` : les plis reçoivent `outils` et `hermes` séparément — deux objets qui
   viennent tous deux de la source ; un seul objet pourrait suffire plus tard.

---

## 6. Ce qui n'est pas fait

- Le panneau réel (`src/components/settings/`) n'est pas touché et ne consomme pas encore
  `<Parametres source={…} />` — lots suivants.
- Aucun test d'interaction (clics, saisie, Échap, focus) n'a été joué : pas de navigateur, pas de
  jsdom dans le dépôt. Seul le rendu serveur initial a été comparé avant/après.
- Les inventaires `02-panneau-reel-comportements.md`, `03-matrice-ecarts-visuels.md`,
  `04-decisions-et-non-reportes.md` n'ont pas été lus (inutiles à ce lot).
- `ecrans-hermes.tsx`, `explorateur-skills.tsx`, `explorateur-providers.tsx`,
  `recherche-reglages.tsx`, `ecarts-origine.tsx` et les `donnees-*.ts` n'ont pas été découpés : ce
  ne sont pas des `page.tsx`, ils exportent déjà leurs composants.
- La mesure dans le navigateur (aperçu servi sur `/parametres-apercu`) reste à faire par
  l'orchestrateur.

---

## 7. Ce que le vérificateur doit regarder en premier

1. **Le rendu identique** : rejouer `bun -e` avec `renderToString` sur `git show HEAD:src/app/parametres-apercu/page.tsx`
   (copié temporairement dans le dossier) et sur le nouveau `page.tsx` ; comparer les chaînes
   (37 209 caractères chacune, `true`).
2. **`page.tsx` n'exporte que `default ParametresApercu`** (règle Next.js) — `grep '^export' page.tsx`.
3. **Le contrat `source.ts`** : vérifier que `SourceParametres` couvre tout ce que la bibliothèque
   lit, et que `useNavigationParametres` ne possède que la navigation (entrée, pli, écran, pile,
   recherche, écarts, attente, confirmation, note).
4. **Le graphe des imports** : `python3 F:/hermes/data/cache/scratch/appariement/cycles.py` plus haut
   dans le rapport ; revérifier les couches : `navigation` n'importe pas `coquille`, `coquille`
   n'importe ni `entrees` ni `navigation`.
5. **Les coutures** du §3 : surtout `hermes.` → `hermes.etat.` (36), `{...porteVers(` (30),
   `entrerAttente` → `salir` / `outils.salir`, `attentes.includes` → `outils.enAttente`,
   `pageLargePour(entree)` → `pageLargePour(entree, GRILLE_ENTREE)`.
6. **Le cliquet** : 84 fonctions disparues de `page.tsx` sont toutes dans les fichiers neufs (elles
   n'ont pas grossi : crapper sur les 11 fichiers le montre, CC max inchangés).
