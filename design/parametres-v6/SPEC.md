# Spec — maquettes 02, 03, 04 de la page « Paramètres » (Hermes Web, v6)

Tu construis UNE maquette HTML complète de la page **Paramètres** de l'app
« Hermes Web », dans la coquille RÉELLE de l'app (fond de chat + volet), à partir d'un
socle commun déjà écrit et d'une maquette de référence déjà vérifiée. La maquette 01
est la référence : lis-la avant d'écrire une ligne.

## Où vivent les choses (ne rien déplacer)

- Dossier : `F:\hermes_web\design\parametres-v6\`
- Socle partagé, **NE PAS MODIFIER** (si un défaut du socle te bloque, signale-le dans
  ton rapport, ne le corrige pas toi-même) :
  - `commun/squelette.html` — gabarit de la page (tokens `{{…}}` remplis par l'assembleur)
  - `commun/base.css` — tokens de l'app (palette blanc chaud + terracotta, sombre = charbon
    chaud), coquille (sidebar, en-tête, compositeur), volet (`.sheet`, `.rail`, `.pane`),
    contrôles (`.btn*`, `.switch`, `.seg`, `.select`, `.slider`, `.champ`, `.stepper`,
    `.chip`, `.pastille`), listes (`.data*`), fil de mise à jour (`.jalons`, `.fil`,
    `.garde`, `.chrono`), toast, pilule Démo.
  - `commun/base.js` — moteur de la mise à jour `Maj` (UNE vérité d'état), rendu par
    défaut `carteApplication(el)`, helpers `MajVue` (esc, pastille, jalonsHtml, filHtml,
    gardeHtml, chronoHtml, duree), navigation `goto(id)`, recherche `recherche(q)`,
    `toast(msg)`, et les comportements génériques (switch, segments, steppers, sliders,
    selects, boutons `[data-sauver]`, thème `[data-theme-toggle]`, pilule Démo).
  - `commun/coquille.html` (fond de l'app), `commun/demo.html` (pilule de simulation).
  - `commun/blocs/*.html` — LE CONTENU de chaque sujet (lignes de réglage, listes,
    cartes). **À inclure tel quel** avec `<!--@include commun/blocs/XXX.html-->`.
    Ne réécris jamais un libellé du produit ; tu peux envelopper un bloc (le mettre
    dans un pli, une carte, une colonne) mais pas changer son texte.
- Référence vérifiée : `01-volet-regroupe/body.html`, `stance.css`, `stance.js` et le
  fichier assemblé `01-volet-regroupe.html` (ouvrable dans un navigateur).
- Ta maquette : `0N-<nom>/body.html` (l'intérieur du volet), `0N-<nom>/stance.css`
  (uniquement ce qui est propre à ta maquette), `0N-<nom>/stance.js`. Puis
  `python F:\hermes_web\design\parametres-v6\assembler.py 0N` écrit `0N-<nom>.html`
  (fichier autonome, ~100 Ko). C'est CE fichier que tu vérifies.

## Les 7 sujets et leurs blocs (aucun réglage ne doit disparaître)

| id (`data-pane`) | Titre affiché | Phrase d'accroche (une ligne) | Blocs à inclure |
|---|---|---|---|
| `interface` | Interface | Le confort de cette interface — appliqué dès le clic. | `interface.html` |
| `modeles` | Modèles & modes | Qui répond, avec quel effort, et ce que chaque mode ajoute à vos conversations. | `modeles.html` puis `modes.html` (précédé d'un h2 « Modes de chat ») |
| `comptes` | Comptes & clés | Vos accès aux modèles, aux services et aux chats IA du web. | `comptes.html` |
| `outils` | Outils & extensions | Ce qu'Hermes sait faire, et ce que vous lui avez ajouté. | `outils.html` |
| `hermes` | Hermes | Le comportement de l'agent — instructions qui s'ajoutent aux siennes. | `hermes.html` |
| `profils` | Profils | Des préréglages complets, applicables en un clic. | `profils.html` |
| `systeme` | Système & stockage | Deux programmes travaillent pour vous : cette application, et Hermes. Chacun se met à jour en un clic et vous dit tout, en direct. | `systeme.html` puis un h2 « Stockage » + `stockage.html` |

Raccourcis transversaux déjà câblés dans les blocs : `data-goto="comptes"` (Gérer les
clés), `data-goto="stockage"` (Documents générés → Ouvrir). Dans le socle, `goto(id)`
affiche le panneau du même nom ou, à défaut, fait défiler jusqu'à `[data-blocs="id"]`.
Si ta maquette n'utilise PAS le modèle « un panneau visible à la fois », tu dois
intercepter ces clics en phase de capture (`document.addEventListener('click', h, true)`
+ `e.stopPropagation()`) pour remplacer le comportement par le tien (défilement,
ouverture d'un pli), sinon le socle cachera tes sections.

Recherche : tout champ `<input data-recherche>` appelle `recherche(q)` (≥ 2 caractères) :
les sections sans correspondance se cachent, les lignes sans correspondance se cachent.
Si ta page montre toutes les sections à la fois, pose `document.body.dataset.recherchePage = "1"`
dès le chargement (sinon la fin de recherche cachera tout). Les lignes à l'intérieur d'un
`[data-reglage]` parent (ex. les plis `details.mode`) ne sont pas filtrées individuellement :
ouvre toi-même les plis qui contiennent une correspondance.

## Le moteur de mise à jour (`Maj`, dans base.js)

La demande centrale de l'utilisatrice : **pendant une mise à jour, savoir à chaque
seconde ce qu'il se passe, pour juger si quelque chose avance vraiment ou non.**

- États : `verif` (vérification…), `ajour`, `disponible`, `encours`, `termine`, `erreur`.
- `Maj.on(fn)` abonne `fn(snapshot)` ; le moteur ré-émet chaque seconde pendant `encours`
  et à chaque changement. Snapshot :
  - `etat`, `verdict` ("ok" | "erreur" | null), `finA` ("HH:MM:SS"), `verifieLabel`
  - `jalons` : 4 étapes `{label, duree}` — Demande envoyée (~10 s), Téléchargement (~30 s),
    Installation (1 à 3 min), Vérification (~15 s)
  - `jalon` (index de l'étape courante, -1 au départ), `jalonAge` (secondes passées dans
    l'étape courante), `elapsed` (secondes depuis le clic), `lastAge` (secondes depuis la
    dernière nouvelle, null si aucune)
  - `lignes` : les 6 dernières `{h, txt, classe ("cur"|"ok"|"ko"|""), age}` — `age` n'est
    renseigné que sur la dernière ligne pendant `encours`
  - `stale` ( vrai ≥ 30 s sans nouvelle ), `silenceAttendu` (le silence a lieu pendant
    l'étape Installation : c'est normal), `reco` (la connexion coupe pendant le redémarrage)
- Les phrases des lignes sont celles du vrai produit — ne les réécris pas.
- `carteApplication(el)` : rendu par défaut de la carte « L'application » (pastille +
  phrase + UN bouton, puis le fil : 4 jalons, chronomètre, lignes horodatées, note de
  reconnexion, garde-fou). `commun/blocs/systeme.html` contient `<div class="card app-card"
  data-app-card>` : appelle `carteApplication(document.querySelector('[data-app-card]'))`
  pour la vivre. Tu peux écrire d'autres vues avec `MajVue.*`.
- Pilule « Démo » (bas à droite, hors produit) : boutons `data-demo="ajour|disponible|lancer|
  silence|echec|finir"`. Le scénario « Lancer » dure 60 s réelles ; « Silence » reste bloqué
  dans la reconstruction (le garde-fou parle après 30 s) ; « Échec » montre l'arrêt au
  téléchargement ; « Terminer » saute à la fin.
- L'engrenage de l'en-tête porte un point orange `[data-gear]` quand une mise à jour est
  disponible ou en cours (géré par le socle).

## Règles de design (celles de l'utilisatrice — non négociables)

1. **Épuré, intuitif, façon Claude/ChatGPT** : le moins de clics possible ; aucune
   redondance (une action = un seul endroit) ; pas de gros boutons (hauteur 32 px max,
   `.btn` du socle) ; les actions secondaires sont des icônes 27 px (`.iconbtn`).
2. **Langage utilisateur, jamais machine.** Mots interdits à l'écran : révision, git,
   lanceur, drapeau, journal, gateway, socket, jeton, token, WS, splash, dépôt (sauf
   « Dépôts & serveurs ajoutés », libellé du produit). Dire « le petit programme
   « Hermes Web » » pour le programme qui installe, « fenêtre « Hermes Web » ».
   Phrases courtes, une idée par phrase, mots simples. Aucune phrase qui explique comment
   fonctionne l'interface : seules les phrases d'ÉTAT (ce qui se passe maintenant, depuis
   combien de temps, quoi faire) ont le droit d'être longues.
3. **Pendant la mise à jour, l'utilisateur voit toujours** : l'étape en cours, le temps
   passé dans l'étape ET la durée habituelle de l'étape (pour comparer), le temps depuis la
   dernière nouvelle, le temps total, la dernière nouvelle en mots simples, et — si le
   silence dépasse 30 s — un message honnête qui dit si c'est attendu et jusqu'où attendre.
4. **Un seul monde visuel** : uniquement les variables `var(--…)` du socle (aucune couleur
   en dur sauf noir/blanc purs pour un liseré), échelle de texte 11 · 12.5 · 14 · 15 · 17 ·
   19 · 26 px, rayons 8 · 10 · 12 · 14 · 22, hauteurs de contrôle 32 · 36 · 40. Icônes =
   SVG Lucide en ligne (trait 2), jamais d'emoji comme icône. Aucune ressource externe.
5. **Ne promets rien que le produit ne fait pas** : pas de pourcentage d'avancement
   inventé, pas de « vitesse de téléchargement », pas de bouton Annuler (il n'existe pas).
   Les seuls signaux réels sont les lignes du fil, leurs heures, l'état de la connexion.
6. **Thème** : la page s'ouvre en sombre (`<html class="dark">`, géré par le squelette) ;
   ton CSS doit marcher en clair aussi (l'en-tête a une lune `[data-theme-toggle]`).
7. Accessibilité de base : boutons réels, `aria-current` sur l'élément actif, contrastes
   des tokens (ne pas mettre de texte terracotta sur fond terracotta).

## Vérification obligatoire (phase 5 de la méthode : preuve, pas promesse)

1. `python F:\hermes_web\design\parametres-v6\assembler.py 0N` → le fichier `0N-<nom>.html`
   existe et fait > 80 Ko.
2. Ouvre-le dans TON navigateur headless dédié : `browser_exec` avec
   `session="maq-0N"`, `new_tab("file:///F:/hermes_web/design/parametres-v6/0N-<nom>.html")`,
   puis `cdp('Emulation.setDeviceMetricsOverride', width=1440, height=900, deviceScaleFactor=1,
   mobile=False)`. Ne touche à aucun port, ne lance aucun service, n'ouvre jamais
   `http://127.0.0.1:3000` ni `:81` (c'est l'app vivante de l'utilisatrice).
3. Contrôles : `typeof Maj === 'object'`, aucune erreur JavaScript (vérifie que tes
   abonnés `Maj.on` ont rendu : la vue de mise à jour contient du texte), clique chaque
   sujet/pli/ancre, joue `data-demo=lancer` (attends 12 s : la vue doit montrer l'étape,
   « depuis », « il y a »), `data-demo=silence` (attends 36 s : le garde-fou doit
   apparaître), `data-demo=echec` (10 s : l'état d'échec + « Réessayer »),
   `data-demo=finir` (état terminé + « Recharger la page »), bascule le thème clair.
4. Capture (`capture_screenshot()`) et REGARDE (`vision_analyze`) : rien qui déborde, se
   chevauche ou se coupe ; le volet reste dans 1440 × 900 ; en clair comme en sombre.
5. Corrige, ré-assemble, re-vérifie. Un défaut vu et non corrigé se dit dans le rapport.

## Livrable (ton rapport final, en français)

- `chemin` : le fichier assemblé.
- `sujets_inclus` : les 7 id, chacun avec la ligne « inclus » ou « manquant » + raison.
- `controles` : ce que tu as réellement exécuté (avec les valeurs observées), pas ce que tu
  comptais faire.
- `defauts_corriges` : ce que tu as trouvé en regardant et corrigé.
- `non_verifie` : ce que tu n'as pas pu vérifier et pourquoi.
- `notes_socle` : défauts ou manques du socle (sans y toucher).
