# Lot 6a — l'aperçu sans porte : retirer ce qui n'a aucune contrepartie réelle

> Rapport du lot 6a du chantier « Paramètres — le rendu » (chantier 7, `FORK.md` entrée 422 et suivantes).
> Règle appliquée : l'aperçu (`src/app/parametres-apercu/`) fait foi pour tout ce qui se voit, **mais**
> il ne garde que ce qui a une porte réelle dans `src/components/settings/` et `mini-services/hermes-chat/`.
> Périmètre : **uniquement** `src/app/parametres-apercu/` (+ ce rapport). Aucun fichier de
> `src/components/settings/**`, `mini-services/**`, `scripts/**`, `db/**` n'a été touché.

> **Décision de l'orchestrateur (27/12, 23 h 15) — à lire avant la suite.** Trois des retraits
> ci-dessous sont **annulés** ; ce rapport décrit l'état provisoire, pas l'état livré.
> 1. **Le sélecteur « State » du pied de page est rétabli** (`page.tsx`, remis à HEAD). Ce
>    n'était pas un contrôle de la fiche d'un skill : c'est l'outil de la maquette pour juger
>    les six états d'écran (DESIGN-EPURE §24). Il vit dans le pied de page, hors panneau, et la
>    mesure le masque (`data-pied-de-page`).
> 2. **La famille « Local models » est rétablie** (`donnees-providers.ts`, `explorateur-providers.tsx`,
>    `entrees.tsx`, `donnees-types.ts` remis à HEAD). Le panneau réel range dans cette famille tout
>    fournisseur sans clé du service (`reel/ajouts/providers.tsx` : `famille: p.keyless ? "local" :
>    "fournisseur"`) ; la retirer l'aurait fait disparaître de la grille. Les formes d'ajout sans clé
>    restent pour la même raison.
> 3. **Seule la tuile « Models on this machine » est retirée** : l'objet d'exemple et `ID_LOCAUX`
>    (`donnees-providers.ts`). Le service n'a aucune route pour elle (`modelesLocaux: () => null`),
>    le panneau réel ne la dessine jamais. Le dessin d'un tel hub reste dans la bibliothèque : il est
>    la branche d'un contrat de source, pas un exemple.
> 4. **« Roll back to the previous version… » reste retiré** (§1.1, tel que décrit).

## 1. Ce qui a été retiré

### 1.1 Le pied « Roll back to the previous version… » de l'écran Skills

Fichier : `src/app/parametres-apercu/donnees-ajouts.ts` (1 ajout, 19 retraits).

| Avant (HEAD) | Retiré | Motif |
| --- | --- | --- |
| l. 388-397 | `retablirMaj` et son commentaire (`« Roll back to the previous version » : la mise à jour redevient disponible, chaque commande de l'écran revient.`) | Aucune route de retour arrière dans `mini-services/hermes-chat/handlers/settings-system.ts` ; aucun geste réel ne rend `cleMajFaite` à `false`. |
| l. 511-517 | l'entrée `pied` `{ libelle: "Roll back to the previous version…", variante: "contour", si: (etat) => etat.lire(cleMajFaite) === true, action: retablirMaj, apres: "Previous version restored." }` | Idem. |
| l. 375 (commentaire) | `; « Roll back » l'efface` (la mention du geste disparu) | Le commentaire décrit encore le contrôle retiré. |

Ce qui reste : le pied de l'écran Skills garde ses deux commandes réelles — `Update selected` (fait par
ligne, `marque: cleMajFaite`) et `Update all` (l. 500, `tout: true, marque: cleMajFaite`). `cleMajFaite`,
`majDisponible` et `cleDe` restent utilisés ; `retablirMaj` n'est plus référencé nulle part
(`grep -rn "retablirMaj" src/ scripts/ db/` : 0).

### 1.2 La famille « Local models » de Providers

#### `src/app/parametres-apercu/donnees-providers.ts` (8 ajouts, 56 retraits)

| Avant (HEAD) | Retiré |
| --- | --- |
| l. 43 | `{ cle: "local", nom: "Local models" }` dans `FAMILLES` (la famille, donc la pastille de filtre, la section de grille et son titre) |
| l. 46 | `export type Famille` (plus aucun consommateur dans l'aperçu) |
| l. 66-67 | le champ `sansCle?: boolean` de `FournisseurDonnees` et son commentaire |
| l. 86, 97 | le type `HubDonnees` et sa branche dans l'union `ObjetDonnees` |
| l. 125 | `export const ID_LOCAUX` |
| l. 226-233 | l'objet hub `{ id: ID_LOCAUX, nom: "Models on this machine", … sorte: "hub", famille: "local" }` de `OBJETS` |
| l. 235-236 | le commentaire et `export const MODELES_SERVEUR_LOCAL` |
| l. 243 | `sansCle?: boolean` du type du `CATALOGUE` |
| l. 268-275 | l'entrée « Ollama » du `CATALOGUE` (le fournisseur « sans clé », `sansCle: true`) |
| l. 286 | `export const MODELES_LOCAUX` (le catalogue du hub) |
| l. 312-314 | les trois clés d'état `moteurLocal`, `modeleTelecharge`, `modeleUtilise` de `K` |
| l. 397-401 | `etatServeurLocal` (l'état d'un fournisseur sans clé) |
| l. 405 | la branche `if (objet.sansCle) return etatServeurLocal(objet)` de `etatFournisseur` |
| l. 414-420 | `etatModelesLocaux` (l'état du hub) |
| l. 448-449 | le `default: return etatModelesLocaux(etat)` de `etatDe` (le `switch` est exhaustif sur les quatre sortes restantes : fournisseur, service, chat, connecteur) |
| l. 520 | le `&& !donnees.sansCle` de `alarmeProviders` (l'aperçu n'a plus de fournisseur sans clé) |

Commentaires ajustés sans changement de sens : en-tête de liste l. 126-128 (« quatre fournisseurs, deux
services, trois chats du web — et, à part, les 61 services du catalogue « Comptes » »), commentaire de
`etatFournisseur`, commentaire de `FournisseurDonnees` (l. 49-53).

**Réserve documentée (voir § 3)** : `FournisseurDonnees.famille` garde la valeur `"local"` dans son
union (`"fournisseur" | "local"`, l. 53) et un commentaire explique pourquoi. C'est la seule ligne de la
famille « local » qui reste dans l'aperçu, et elle n'est ni une tuile, ni un écran, ni un filtre.

#### `src/app/parametres-apercu/explorateur-providers.tsx` (68 ajouts, 237 retraits)

| Avant (HEAD) | Retiré |
| --- | --- |
| l. 38-39 | imports `MODELES_LOCAUX`, `MODELES_SERVEUR_LOCAL` |
| l. 13-15 (commentaire d'en-tête) | « modèles locaux » dans la liste des gestes qui attendent moteur éteint |
| l. 136-139 | les méthodes `modelesLocaux`, `installerMoteurLocal`, `telechargerModele`, `utiliserModele` de `SourceProviders` : **déclarées optionnelles** (`?`) au lieu de requises, faute de contrepartie côté service (voir § 3) |
| l. 183-185 | `estServeurLocal` (et son commentaire) ; `HOTE_LOCAL` et `adresseValide` restent (la règle « http accepté sur cette machine seulement » est réelle) |
| l. 557-563 | `titresParcours` (« On your machine »), `sansCleDe` |
| l. 565, 571 | la prop `sansCle` de `PasParcours` et son usage |
| l. 662-665 | la clé `sansCle` de `suitePrete` (le pas 2 n'est prêt qu'avec une clé de 8 caractères) |
| l. 686-737 | la prop `sansCle` de `CleParcours`, la branche « On your machine — no key needed. » / bouton `Continue` sans clé, le commentaire correspondant |
| l. 749, 754, 761 | la prop `sansCle` de `TestParcours` et la note « No key needed — ready. » |
| l. 790 | `sansCle: false` de `AUTRE_ENTREE` |
| l. 796-807 | dans `formeDuParcours` : `sansCle` (catalogue ou `estServeurLocal`) et le choix `MODELES_SERVEUR_LOCAL` pour les modèles |
| l. 815-822 | dans `parcoursVu` : `sansCle` et `sansCleDe` |
| l. 841, 851, 872, 877, 881 | le fil `sansCle` dans `ParcoursProviders` (`PasParcours`, `CleParcours`, `TestParcours`, le `surSuite` qui sautait le test) |
| l. 1196 | dans `sertModeles` : `objet.sansCle === true ||` (signature passée de `(objet, cles)` à `(cles)`) |
| l. 1210-1214 | dans `Modeles` : le message « No models yet. » propre au serveur local |
| l. 1280 | `objet.sansCle ? [] : source.cles(objet)` → `source.cles(objet)` |
| l. 1287-1292 | le conditionnel `{!objet.sansCle && (… BlocCles …)}` → la section s'affiche toujours |
| l. 1293 | `&& !objet.sansCle` dans l'accordéon « Addressed providers » |
| l. 1482-1573 | l'écran du hub : `LigneModeleATelecharger`, `LigneModele`, `FicheModelesLocaux` (le bloc « Local model engine (llama.cpp) », `Install`, « Models », `Download`, `Use`, « Used by new conversations ») et le commentaire de section |
| l. 1789-1790 | le `default: return <FicheModelesLocaux …/>` de `FicheObjet` (le `switch` est exhaustif) |
| l. 1907-1918 | dans `formeAjoutee` : `serveurLocal`, `resume` « Local server — no key needed. », modèles `MODELES_SERVEUR_LOCAL`, `sansCle` |
| l. 2121 | `|| objet.sorte === "hub"` dans le message de retrait |
| l. 2148, 2149-2164 | dans la source d'aperçu : `modelesLocaux` (lu sur `K.moteurLocal`, `MODELES_LOCAUX`, `K.modeleUtilise`), `installerMoteurLocal`, `telechargerModele`, `utiliserModele` |
| l. 2182-2196 | dans `ajouterDuParcours` : `cleTestee` vide pour un fournisseur sans clé, `famille: forme.sansCle ? "local" : "fournisseur"`, `sansCle`, note « no key needed » |
| l. 2213-2223 | dans `ajouterFournisseur` : `famille: forme.serveurLocal ? "local" : "fournisseur"`, `sansCle`, note « no key needed » |

Résultat : la grille Providers n'a plus que quatre familles (Providers, Services, Web chats, Accounts),
la tuile « Models on this machine » et son écran ont disparu, le catalogue « Upload » n'a plus d'entrée
sans clé (OpenRouter, Z.AI, NVIDIA, Nous), le parcours de premier démarrage ne connaît plus que des
fournisseurs à clé, et les sept gestes du hub (`Install`, `Download`, `Use`, …) ne sont plus dessinés.

`src/app/parametres-apercu/recherche-tuiles.ts` n'a **pas** été modifié : il lit `FAMILLES` et
`objet.donnees.famille` par recherche (`?.nom ?? objet.donnees.famille`) et la branche `"local"` y
devient simplement inatteignable ; `tsc` le confirme (0 erreur). Aucun autre fichier de l'aperçu
n'importait `FAMILLES`, `HubDonnees`, `ID_LOCAUX`, `MODELES_SERVEUR_LOCAL` ou `MODELES_LOCAUX`.

### 1.3 Le contrôle « State: Normal » du pied de l'aperçu

Le contrôle n'est pas dans `explorateur-skills.tsx` : `grep -rn "State\|Normal"` sur l'aperçu ne
trouve qu'un seul sélecteur `State:` — celui du pied de page de l'aperçu, dessiné sur les deux grilles
pleine largeur (Skills **et** Providers), y compris quand la fiche d'un skill est ouverte. C'est celui
que la mesure de l'appariement a photographié sous « State: Normal ».

Fichier : `src/app/parametres-apercu/page.tsx` (5 ajouts, 50 retraits).

| Avant (HEAD) | Retiré |
| --- | --- |
| l. 18 | import `Select, SelectContent, SelectItem, SelectTrigger, SelectValue` (seul usage : ce sélecteur) |
| l. 32 | imports `cleEtatApercu`, `etatEcran`, `type EtatEcran` |
| l. 191-201 | `ETATS_APERCU` (les six états du sélecteur : Normal, Loading, Empty, Error, Engine off, First startup) |
| l. 203-232 | les props `avecEtats`, `ecran`, `surChoix` de `PiedApercu` et le bloc `<span>State:</span><Select …>` |
| l. 376, 382-386 | `const ecranApercu = etatEcran(etat)` et le passage `avecEtats={pageLarge} ecran=… surChoix={…}` |

`PiedApercu` ne rend plus que la note « Design preview — page outside the panel, sample data. »
(l. 191-198) et s'appelle sans argument : `piedDePage={() => <PiedApercu />}` (l. 342).

**Ce qui n'a pas été retiré** : `cleEtatApercu` (`"apercu:etat"`), `etatEcran`, `testsInactifs`,
`estParcours` et le type `EtatEcran` restent dans `donnees-ajouts.ts` — ils ne sont pas inutilisés :
`explorateur-skills.tsx`, `explorateur-providers.tsx` (parcours, `ecran: () => etatEcran(etat)`),
`documents-generes.ts` et `donnees-application.ts` les lisent toujours, et la source réelle peut poser
l'état elle-même. Conséquence à connaître : **l'aperçu ne permet plus de basculer les six états**
depuis l'écran (voir § 5).

## 2. Commentaires touchés hors du strict code retiré

- `src/app/parametres-apercu/donnees-types.ts` l. 213 : l'exemple de la condition `si` cite encore
  « Roll back » → remplacé par « une ligne conditionnelle d'un écran ». (1 ajout, 1 retrait ; LF
  conservé, comme à HEAD.)
- `src/app/parametres-apercu/entrees.tsx` l. 668-669 : le commentaire de `marquerFait` cite
  « (ou « Roll back ») » et « — ou revient — » → « « Update all » : chaque commande de l'écran est
  faite avec la clé qu'elle pose. » (1 ajout, 2 retraits ; CRLF conservé.)
- Commentaires internes des fichiers du § 1 (en-têtes, `etatFournisseur`, `FournisseurDonnees`,
  `SourceProviders`, `PiedApercu`, `AUTRE_ENTREE`, `sansCle`, section « Les comptes ») : ajustés pour
  ne plus décrire ce qui a été retiré.

Fins de ligne : `donnees-providers.ts` et `donnees-types.ts` étaient en **LF** à HEAD et le restent ;
`donnees-ajouts.ts`, `explorateur-providers.tsx`, `page.tsx` et `entrees.tsx` étaient en **CRLF** et le
restent (`file -b` vérifié après la dernière modification ; `git diff` ne signale aucun changement de
fin de ligne).

## 3. Ce que `tsc` (et l'essai de retrait) a révélé

Contrôle à blanc, sans rien garder : en retirant aussi `"local"` de `FournisseurDonnees.famille` et le
champ `sansCle`, `tsc --noEmit -p tsconfig.json` rendait exactement deux erreurs :

```
src/components/settings/reel/ajouts/providers.tsx(235,13): error TS2322: Type '"fournisseur" | "local"' is not assignable to type '"fournisseur"'.
  Type '"local"' is not assignable to type '"fournisseur"'.
src/app/parametres-apercu/donnees-providers.ts(472,53): error TS2339: Property 'sansCle' does not exist on type 'FournisseurDonnees'.
```

Décisions prises en conséquence, sans toucher `src/components/settings/reel/**` (interdit) :

1. **`FournisseurDonnees.famille` garde `"local"`** dans son union (l. 53) : `reel/ajouts/providers.tsx:235`
   assigne `p.keyless ? "local" : "fournisseur"`. Le type documente que c'est une trace du réel, pas
   une famille de l'aperçu (`FAMILLES` n'a plus « local », donc plus de pastille, plus de section, plus
   de tuile).
2. **`sansCle` est retiré** du type `FournisseurDonnees` : `reel` le passe en propriété étalée
   (`...(p.keyless ? { sansCle: true } : {})`, l. 244) et `tsc` ne signale pas les propriétés en trop
   issues d'un étalement — l'erreur restante venait uniquement de `alarmeProviders`, corrigée ici.
3. **Les quatre méthodes du moteur local de `SourceProviders`** (`modelesLocaux`,
   `installerMoteurLocal`, `telechargerModele`, `utiliserModele`, l. 135-138) restent **déclarées
   optionnelles** : `reel/ajouts/providers.tsx` les implémente (l. 415-418, `modelesLocaux: () =>
   null`, gestes `() => ""`) et un littéral typé `SourceProviders` les exige tant qu'elles sont
   requises. L'aperçu, lui, ne les implémente plus.
4. Le contrôle à blanc a aussi montré que `PiedApercu`/`page.tsx` laissait `etatEcran` importé sans
   usage une fois le sélecteur retiré (signalé par `eslint` : 1 warning) — import retiré.

Aucune autre référence orpheline : `grep -rn "retablirMaj|MODELES_SERVEUR_LOCAL|MODELES_LOCAUX|ID_LOCAUX|HubDonnees|estServeurLocal|serveurLocal|moteurLocal|modeleTelecharge|modeleUtilise|sansCle|Roll back to the previous|Local models|Models on this machine|State:" src/app/parametres-apercu/`
ne rend plus que deux commentaires (l. 134 d'`explorateur-providers.tsx`, qui explique le retrait, et
l. 53 de `donnees-providers.ts`, la réserve ci-dessus) et les fonctions homonymes `sansCles` d'`effets.ts`
(sans rapport : clés d'attente).

## 4. Contrôles (après la dernière modification)

| Contrôle | Résultat |
| --- | --- |
| `tsc --noEmit -p tsconfig.json` | **0 erreur** (`tsc root: 0 erreur`) |
| `tsc --noEmit -p scripts/tsconfig.json` | **0 erreur** (`tsc scripts: 0 erreur`) |
| `tsc --noEmit -p mini-services/hermes-chat/tsconfig.json` | **0 erreur** (`tsc mini-services: 0 erreur`) |
| `eslint src/app/parametres-apercu` | **0 erreur, 0 warning** (aucune ligne avant `/f/hermes_web` dans la sortie) |
| `bun scripts/test-source-guards.ts` | `Gardes de source : 0 échec` |
| `bun scripts/test-settings-registry.ts` | `Registre : 0 échec — invariants validés` |
| `bun scripts/test-outils-extensions.ts` | `32 passé(s), 0 échec(s)` |
| `bun scripts/test-modes-flow.ts` | `[qa] 72 OK · 0 échec(s)` (volet service sauté : `service non lancé … (volet service sauté — unitaires verts, le reste est prouvé hors pile)`) |

Aucun test unitaire ne cherchait dans l'aperçu « Local models », « Models on this machine »,
« Roll back to the previous version… », « Previous version restored. » ni « State: Normal » :
`grep -rln` sur `scripts/` ne rend que `scripts/qa-motor-card-v3-dom.ts`, qui teste la **vraie** carte
moteur (`agent-motor-card.tsx`, hors aperçu) — non affecté, non modifié.

## 5. Tests, sondes et références à adapter (hors périmètre, non modifiés)

- `db/sonde-rendu-providers-v2.tsx` (hors `tsconfig.json` racine, non compilé par les contrôles) :
  importe l. 12 `ID_LOCAUX`, l. 15 `MODELES_LOCAUX` et utilise l. 164-166 `K.modeleTelecharge`,
  `K.modeleUtilise`, `ID_LOCAUX`. **Cassée** par ce lot — à réécrire ou retirer (elle rendait le hub
  « Models on this machine »).
- `scripts/qa-motor-card-v3-dom.ts:257,273,279` et `scripts/qa-v040-motor.ts:201` : citent
  « Roll back to the previous version » / « Roll back to Hermes » — c'est le **panneau réel**
  (`agent-motor-card.tsx`), aucune dépendance à l'aperçu. À laisser.
- `design/parametres-v7/*.md` et `docs/` : mentions historiques de « Local models » dans la maquette
  d'origine et les rapports — documentation, pas du code ; à ne pas réécrire (hors périmètre).
- `FORK.md` : pas d'entrée ajoutée par ce lot (interdiction d'écrire hors aperçu et rapport).

## 6. Restants et risques (à trancher plus tard)

1. **Le panneau Providers réel et un fournisseur sans clé.** `reel/ajouts/providers.tsx:235` classe
   encore un `p.keyless` dans `famille: "local"`. Comme `FAMILLES` n'a plus « local », la grille
   (`explorateur-providers.tsx` l. 383-463) ne dessine plus de section pour lui et les pastilles de
   filtre n'en parlent plus — mais le compteur « N shown · M in total » compte toujours ces objets
   (`objets` les inclut). Pour un utilisateur qui a réellement un fournisseur sans clé (LM Studio,
   Ollama déclaré au service), sa tuile disparaîtrait de la grille. C'est la suite logique de la règle
   (« aucune route locale ») mais c'est un changement de comportement du réel **causé par l'aperçu**
   (l'aperçu porte le rendu) : à traiter côté réel (classer ces fournisseurs en `"fournisseur"`, ou
   les retirer de la liste) dans un lot dédié. Je n'y ai pas touché.
2. **Les six états de l'aperçu ne sont plus atteignables à l'écran.** Sans le sélecteur, l'état reste
   `normal` par défaut ; les vues « moteur éteint », « vide », « premier démarrage », « erreur »,
   « chargement » ne se montrent plus en servant `/parametres-apercu` (elles restent descriptibles par
   `apercu:etat` posé à la main ou par une source qui implémente `ecran()`). Si la passe d'états reste
   utile pour la QA visuelle, il faudra un autre déclencheur (paramètre d'URL, par exemple) — décision
   à prendre, hors lot 6a.
3. **La forme `famille: "fournisseur" | "local"`** de `FournisseurDonnees` est une verrue assumée,
   imposée par `reel/ajouts/providers.tsx:235` (§ 3). À nettoyer quand le réel sera adapté.
4. Le commentaire de `estParcours` et `EtatEcran` (donnees-ajouts l. 28-57) décrit toujours les six
   états ; il reste exact (l'état existe), seule la télécommande d'aperçu a disparu.

## 7. Fichiers modifiés

- `src/app/parametres-apercu/donnees-ajouts.ts` — +1 / −19 (l. 375, 388-397, 511-517 retirés ; « Update all » seul au pied).
- `src/app/parametres-apercu/donnees-providers.ts` — +8 / −56 (famille « local », hub, `ID_LOCAUX`, `MODELES_SERVEUR_LOCAL`, `MODELES_LOCAUX`, clés, états, Ollama).
- `src/app/parametres-apercu/explorateur-providers.tsx` — +68 / −237 (hub, serveur local, formes sans clé, source d'aperçu).
- `src/app/parametres-apercu/page.tsx` — +5 / −50 (sélecteur `State:` et ses imports).
- `src/app/parametres-apercu/donnees-types.ts` — +1 / −1 (commentaire `si`).
- `src/app/parametres-apercu/entrees.tsx` — +1 / −2 (commentaire de `marquerFait`).
- `docs/parametres-appariement/rapports/lot-6-apercu-sans-porte.md` — ce rapport.
Total : 84 insertions, 365 retraits dans `src/app/parametres-apercu/`.
