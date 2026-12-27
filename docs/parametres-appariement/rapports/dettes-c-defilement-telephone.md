# Dette 6 du chantier 7 — barre de défilement à 390 px (aperçu / application)

Date : 27/12/2026. Auteur : agent de reprise (dette 6, bilan du chantier 7 §4 et §5 point 6).
Périmètre examiné : `src/app/globals.css`, `src/components/settings/parametres-dialogue.tsx`,
`src/app/parametres-apercu/coquille.tsx`, `src/app/parametres-apercu/navigation.ts`, et les
sorties brutes de mesure `F:/hermes/data/cache/appariement/comparer/c7-2e/` et `…/c7-2g/`.

## 1. Diagnostic — la dette est mal formulée : ce n'est ni une barre de 15 px, ni une barre d'un autre cadre

**Ce qui diffère exactement (vue `skills`, 390×844)** : le nœud compté est le **cadre** de la
vue (`[role=dialog] main > div` côté application, `main > div` côté aperçu) et **tous ses
descendants**.

| | aperçu | application |
| --- | --- | --- |
| boîte du cadre | `[0, 0, 380, 1011.5]` | `[0, 0, 390, 820]` |
| largeur du cadre | **380 px** | **390 px** |
| hauteur du contenu | 1011,5 px (> 844) | 820 px (≤ 844) |
| `page_defile` (meta de mesure) | `true` (page : 1012 > 844) | `false` (page : 844 = 844) |
| défileur | la page | **aucun** (le dialogue ne déborde pas) |

Les 7 écarts FORME de `skills-390x844.json` sont tous un delta de largeur de **+10 px** côté
application (x inchangé, largeur +10 ; les contrôles calés à droite suivent : « Skill catalog »
+10 en x, « Topic » +5/+5).
Preuve : `c7-2g/vues/skills-390x844.json` — `verdict.details.forme` (6 boîtes) et
`squelette_*/meta.cadre`.

**Cause réelle** : ce n'est pas une différence de règle CSS ni de largeur de barre. Les deux
côtés appliquent déjà la même barre fine de 10 px (`scrollbar-width: thin` sur `html` et sur
`[data-defilement-parametres]`, `globals.css:189-192` et `311-318`) :

- **Partout où le dialogue de l'application défile à 390, sa barre fait 10 px et le cadre mesure
  380 px comme l'aperçu** : `providers-390` A 380 / B 380 (contenu B 1168,5), `skills-catalog-390`
  A 380 / B 380 (976), `skills-fiche-premiere-390` A 380 / B 380 (1036).
- **Les 61 vues étroites à 390** (cadre 332 = 380 − 48 de marge `p-6`) : même barre de 10 px des
  deux côtés, 0 écart de largeur.
- **Quand ni l'un ni l'autre ne défile**, les cadres sont égaux sans barre : `providers-add-390`
  A 390×820 (`page_defile` false) / B 390×820 (`page_defile` false).
- **À 1440**, les 66 vues mesurables ont un cadre de largeur identique (0 écart).

Le seul cas où les largeurs divergent, `skills-390`, est donc un écart de **présence** de barre :
l'aperçu déborde (5 fiches d'exemple dans « My skills », page 1011,5 px) et affiche la barre de
10 px de sa page ; l'application ne déborde pas (1 seule fiche réelle `browser-games`, 69 px, les
groupes « Imported 5 » et « Built-in 47 » restent pliés ; contenu 820 px ≤ 844) et n'a donc
aucune barre à afficher. C'est un **écart de données** (5 exemples contre 1 skill réel), de la
même famille que « comptes réels (53 contre 13) » déjà listé pour cette vue dans le bilan §4.

## 2. Correctif : aucun changement de code

Le mécanisme (barre fine de 10 px, même couleur, même cadre de défilement par côté) est déjà
aligné. Aucune règle CSS ou attribut ne peut faire apparaître une barre de 10 px dans le dialogue
sans débordement **sans** créer l'écart inverse là où l'aperçu ne déborde pas (`providers-add-390`,
390 px des deux côtés aujourd'hui), ni sans toucher l'aperçu à 1440.

### Options chiffrées

1. **Ne rien changer, requalifier la dette 6 en écart de données** (recommandée).
   - Coût : 0 fichier, 0 ligne.
   - Effet : 1 vue sur 132 mesurables (`skills-390`) garde ses 10 px ; 131/132 restent à 0 écart
     de largeur de cadre ; les 66 vues à 1440 ne bougent pas ; l'écart disparaît de lui-même dès
     que le contenu réel dépasse la hauteur du cadre à 390 (2 fiches perso de plus).
2. **Réserver une gouttière de 10 px dans le dialogue de l'application**
   (`scrollbar-gutter: stable` sur `[data-defilement-parametres]` dans `globals.css`, 1 règle
   CSS, fichier autorisé ; éventuellement sous `@media (max-width: 639px)`).
   - Coût : 1 fichier (`src/app/globals.css`), ~4 lignes.
   - Effet sans média : corrige `skills-390` (+10) mais **décale les 66 vues à 1440** de 10 px
     (le dialogue n'y défile sur aucune vue : 0/66 barre présente) → 66 régressions pour 1 gain.
   - Effet sous `@media (max-width: 639px)` : corrige `skills-390` mais **casse
     `providers-add-390`** (l'aperçu n'y défile pas : 390 px des deux côtés ; le dialogue passerait
     à 380) → 1 vue corrigée, 1 vue cassée, 0 gain net.
   - Dans les deux variantes, la gouttière réservée dessine une bande vide de 10 px là où
     l'aperçu affiche une barre avec curseur : l'égalité de boîtes serait obtenue au prix d'un
     dessin différent.

### Recommandation

**Option 1** : ne rien modifier et requalifier la dette 6 dans le bilan du chantier 7 (écart de
données sur `skills-390`, comme « comptes réels »), pas un écart de défilement. La barre du
dialogue et celle de la page sont déjà la même (10 px, `scrollbar-width: thin`), et la largeur
du cadre ne diverge que parce que le contenu d'exemple de l'aperçu dépasse 844 px alors que le
compte réel tient dans le cadre.

## 3. Vérifications

- Usages de `data-defilement-parametres` : `parametres-dialogue.tsx:45` (posé sur le contenu du
  dialogue) et `navigation.ts:55` (remontée en haut au changement d'écran) — aucun autre ; la page
  d'aperçu ne porte jamais cet attribut, donc toute règle `[data-defilement-parametres]` ne
  touche que le dialogue de l'application.
- `scrollbar-width` / `scrollbar-color` / `::-webkit-scrollbar` : `globals.css` (bloc `@layer base`
  l.186-206 et bloc `[data-defilement-parametres]` l.311-318) et `message-bubble.tsx:279`
  (`[scrollbar-width:thin]` local) — inchangés.
- Page d'aperçu : aucun fichier de l'aperçu modifié ; son HTML SSR par défaut reste identique à
  référence.

### Contrôles sur l'arbre final (aucun fichier source modifié)

```
export PATH="/f/hermes_web/tools/bun/bun-windows-x64:$PATH"
cd /f/hermes_web
./node_modules/.bin/tsc --noEmit -p tsconfig.json                         # 0
./node_modules/.bin/tsc --noEmit -p scripts/tsconfig.json                 # 0
./node_modules/.bin/tsc --noEmit -p mini-services/hermes-chat/tsconfig.json # 0
./node_modules/.bin/eslint src/components/settings/parametres-dialogue.tsx \
    src/app/globals.css src/app/parametres-apercu/coquille.tsx \
    src/app/parametres-apercu/navigation.ts                               # 0 (1 avert. « globals.css ignoré »)
bun scripts/test-source-guards.ts                                         # 0 échec
bun scripts/test-settings-registry.ts                                     # 0 échec
```

Note : `git status --short` montre ` M scripts/qa-v24-dom.ts`, déjà présent au départ (dette 5 du
bilan) ; hors de ma zone, non touché.
