# Dette 4 — un exemple de passerelle distante dans l'aperçu

Date : 27/12/2026. Auteur : agent (vague dettes du chantier 7).
Objet : `BILAN-chantier-7.md` §5 point 4 — le bouton « Disconnect this gateway » n'existe que pour
une passerelle distante, et l'aperçu des Paramètres n'en montrait aucun exemple.

## Ce qui change

- **`src/app/parametres-apercu/etat-hermes.ts`**
  - nouvelle constante `ADRESSE_PASSERELLE_DISTANTE = "https://hermes.example:9140"` (adresse
    d'exemple, commentée) ;
  - nouveau geste `avecPasserelle(distante: boolean): MajHermes` — « Remote » pose cette adresse
    et un code d'accès vide ; « Local » remet `ADRESSE_MOTEUR` (`127.0.0.1:9140`) et un code
    d'accès vide.
- **`src/app/parametres-apercu/page.tsx`**
  - le pied de l'aperçu (`PiedApercu`) gagne un sélecteur « Gateway: » (`Local` / `Remote`),
    même famille et mêmes composants que le sélecteur « State: » (`Select`, `SelectTrigger
    size="sm"`, `h-7 w-[180px] text-[11px]`, `aria-label="Preview gateway"`, libellés en anglais),
    listé par `PASSERELLES_APERCU` comme `ETATS_APERCU` le fait pour les états ;
  - il n'est montré que sur l'écran **Engine connection** (id `connexion` des écrans d'Hermes à la
    main, `ECRANS_A_DESSINER.connexion` / `ecranDeHermes`) : `avecPasserelle={ecranOuvert ===
    "connexion"}` ;
  - la valeur affichée se déduit de l'état, jamais écrite à côté : `hermes.adresse ===
    ADRESSE_MOTEUR ? "local" : "remote"` — un geste de l'écran (« Connect this gateway »,
    « Disconnect this gateway ») la fait donc suivre ;
  - comment la page connaît l'écran ouvert : `Parametres` publie son état de navigation dans sa
    prop existante `navigationRef` (celle du panneau réel, `settings-panel.tsx`) à chaque rendu,
    dans un effet ; l'écriture de cette ref recopie `nav.ecran` dans un état de la page
    (`ecranOuvert`). Aucun changement dans `parametres.tsx` ni `navigation.ts`.
- Effet visible : sur Engine connection, « Remote » pose l'adresse d'exemple dans l'état du
  panneau — la ligne Address l'affiche et le bouton « Disconnect this gateway » déjà codé dans
  `ecrans-hermes.tsx` (condition `distante = etat.adresse !== ADRESSE_MOTEUR`) apparaît ; le
  bouton remet l'adresse locale, et le sélecteur repasse à « Local ».

## Ce qui ne change pas

- **`ETAT_HERMES_VIDE` et `ADRESSE_MOTEUR` sont intacts** : au repos (état par défaut), l'aperçu
  montre l'adresse locale `127.0.0.1:9140` et aucun bouton « Disconnect this gateway ».
- **Les six états du sélecteur « State: »** (Normal, Loading, Empty, Error, Engine off, First
  startup) et sa condition d'apparition (`pageLarge`) sont inchangés ; aucun de leurs rendus ne
  bouge.
- **`ecrans-hermes.tsx` n'est pas modifié** : l'écran Engine connection et son bouton
  « Disconnect this gateway » étaient déjà là.
- Aucun autre écran, aucun autre sélecteur. `coquille.tsx`, `navigation.ts`, `globals.css`,
  `src/components/settings/**`, `mini-services/**`, `scripts/**`, `FORK.md`,
  `BILAN-chantier-7.md` ne sont pas touchés.
- Rien d'écrit côté moteur : l'outil ne vit que dans l'état d'aperçu de la page.

## Mesure — la référence HTML de l'aperçu doit être refaite

**La référence HTML de l'aperçu doit être refaite (`mode_reference`) avant la prochaine mesure.**
Le HTML rendu de l'aperçu change : le sélecteur « Gateway: » apparaît dans le pied de page de
l'écran Engine connection, et l'écran connaît désormais deux états de plus (adresse locale /
adresse distante d'exemple). La référence existante (`F:/hermes/data/cache/appariement/comparer/
reference/`, refaite le 27/12 au soir) est antérieure à ce changement. Le pied de page étant
masqué de la comparaison (`data-pied-de-page`), aucun verdict des vues mesurées ne devrait
changer — mais la référence est le HTML de l'aperçu, et elle doit être refaite avant toute
nouvelle mesure (`mode_reference()` puis `mode_comparer(horodate=…)`).

## Contrôles lancés sur l'arbre final

```
export PATH="/f/hermes_web/tools/bun/bun-windows-x64:$PATH"
cd /f/hermes_web
./node_modules/.bin/tsc --noEmit -p tsconfig.json                      # 0 erreur
./node_modules/.bin/tsc --noEmit -p scripts/tsconfig.json              # 0 erreur
./node_modules/.bin/tsc --noEmit -p mini-services/hermes-chat/tsconfig.json  # 0 erreur
./node_modules/.bin/eslint src/app/parametres-apercu/page.tsx \
  src/app/parametres-apercu/etat-hermes.ts src/app/parametres-apercu/ecrans-hermes.tsx  # 0
bun scripts/test-source-guards.ts                                      # 0 échec
bun scripts/test-settings-registry.ts                                  # 0 échec
```

Le motif de publication (la ref écrite par un effet de l'enfant, recopiée dans l'état de la
page) a été éprouvé à part dans un navigateur sous React 19 : le sélecteur apparaît à l'entrée
sur l'écran, disparaît au retour, sans boucle de rendu.

L'aperçu servi sur `127.0.0.1:3000` n'a pas pu être revérifié dans le navigateur : il sert le
build de production antérieur (`.next/standalone/server.js`, réponse `x-nextjs-prerender`). Ni
`next build` ni relance de la pile, conformément aux règles du chantier : le contrôle visuel de
l'aperçu reste à faire après son prochain build.

## Fichiers touchés

- `src/app/parametres-apercu/page.tsx`
- `src/app/parametres-apercu/etat-hermes.ts`
- `docs/parametres-appariement/rapports/dettes-d-passerelle-distante.md` (ce rapport)
