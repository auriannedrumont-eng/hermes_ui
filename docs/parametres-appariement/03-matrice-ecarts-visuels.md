# Paramètres — matrice des écarts visuels (aperçu servi ↔ panneau réel servi)

> Lecture seule. Rien n'a été modifié dans le dépôt, chez le moteur, ni dans les réglages. Aucun interrupteur, aucune liste déroulante, aucun curseur, aucun bouton d'enregistrement, d'ajout, de suppression, de téléversement ou de test n'a été actionné.
> Mesures : `getComputedStyle` + captures d'écran, 1440×900 (toutes les entrées) et 390×844 (coquille + Hermes).
> Aperçu = `http://127.0.0.1:81/parametres-apercu` (données d'exemple). Application = `http://127.0.0.1:81/`, panneau ouvert par l'icône des réglages (données réelles).
> Captures : `F:\hermes\data\cache\scratch\appariement\` — `<entrée>-<cote>-<taille>.png` pour la vue au repos, `<entrée>-pli-<bloc>-<cote>-<taille>.png` pour un bloc ouvert seul, `<entrée>-ecran-<nom>-<cote>-<taille>.png` (aperçu) et `<entrée>-ecran-<nom>-application-…png` (dépli en place) pour les sous-écrans. 169 fichiers.
> « NON MESURÉ » = pas pu être lu à l'écran ; rien n'est déduit. Aucune clé, aucun jeton n'est recopié.

**Natures d'écart** : IDENTIQUE · CADRE (structure, place, encadré) · CONTRÔLE (nature du contrôle) · TEXTE (mot d'écran) · TAILLE-COULEUR · DONNÉE-D'EXEMPLE (même élément, valeur inventée par l'aperçu : attendu, ce n'est pas un défaut) · ABSENT DE L'APPLICATION · ABSENT DE L'APERÇU.

**Comment lire cette matrice** : l'aperçu et l'application ne plient pas les sujets de la même façon. Dans l'aperçu, un **pli** s'ouvre sur une liste de **portes** ; chaque porte ouvre un **écran dédié** (bouton de retour « ‹ Nom du pli », titre, étiquettes de groupe, lignes, note en bas, bouton Save). Dans l'application, un **pli** s'ouvre sur des lignes et des **portes** ; chaque porte **déplie son contenu sur place, sous la ligne** (pas d'écran, pas de titre, pas de retour). Les lignes « sous-écran » ci-dessous comparent donc un écran dédié (aperçu) à un dépli en place (application).

**Trois écarts de cadre communs à presque toutes les entrées** (non répétés ligne à ligne) :
1. L'aperçu met une **description sous le nom** de très peu de lignes ; l'application en met sous presque chaque nom (12.5 px, `#9e9b97`), ce qui allonge les lignes (44 → 60 à 126 px).
2. L'aperçu affiche la **valeur dans la ligne** (« Checkpoints — Off », « Privacy — None shared ») ; l'application affiche souvent le nom seul.
3. Les champs numériques : boutons « − / + » dans l'aperçu, champ nombre dans l'application.

---

## 1. Coquille à 1440×900

Captures : `system-apercu-1440x900.png`, `system-application-1440x900.png`, `hermes-apercu-1440x900.png`, `hermes-application-1440x900.png`, `coquille-application-1440x900-ouverture.png`.

| Entrée | Élément (de haut en bas) | Aperçu (texte + contrôle) | Application (texte + contrôle) | Nature de l'écart | Remarque |
| --- | --- | --- | --- | --- | --- |
| Coquille | Cadre général | Carte de 860×820 centrée dans la page (à 290 px du bord gauche, 24 px du haut), rayon 22 px à droite, ombre portée, bordure 1 px | Boîte de dialogue de 860×900 collée au bord gauche et pleine hauteur, rayon 22 px à droite, ombre portée, bordure 1 px | CADRE | L'aperçu laisse la page autour ; l'application couvre toute la hauteur. Même largeur (860), même rayon, même ombre. |
| Coquille | Largeur du cadre selon l'entrée | 860 px pour toutes les entrées | 860 px pour Hermes, Tools & extensions, Conversations, Presets, Modes, Appearance, General, Data & Privacy, System ; **1440 px (toute la largeur) pour Skills et Providers** | CADRE | Zone de contenu mesurée à 1232 px de large sur Skills et Providers, 651 px ailleurs. |
| Coquille | Fond de la page derrière | `#151312` | `#151312` (page du chat visible à droite, assombrie par le dialogue) | IDENTIQUE | |
| Coquille | Fond de la carte / du dialogue | `#1f1e1d`, bordure droite `rgba(245,255,255,0.1)` | `#1f1e1d`, bordure droite `rgba(245,255,255,0.1)` | IDENTIQUE | |
| Coquille | Menu (colonne de gauche) | 208×818 à 1 px du bord de la carte, fond `#151312`, marge interne 12 px, bordure droite 1 px | 208×900 à 0, fond `#151312`, marge interne 12 px, bordure droite 1 px | IDENTIQUE | La hauteur suit celle du cadre. |
| Coquille | Marque « Settings » | Icône orange 26×26 (rayon 8, fond `#f3813f`, glyphe `#110c0a`) + « Settings » 14 px, graisse 700, `#e9e8e6` | Icône orange 26×26 (rayon 8, fond `#f3813f`) + « Settings » 14 px, graisse 700, `#e9e8e6` | IDENTIQUE | |
| Coquille | Champ de recherche | « Search settings » ; enveloppe 183×35, fond transparent, **bordure 1 px transparente**, rayon 10, texte 12.5 px, icône 14×14 | « Search settings » ; champ 175×32, fond `rgba(255,255,255,0.12)`, **bordure 1 px `rgba(255,255,255,0.4)`** au repos (1 px `#f3813f` quand le champ a le focus, à l'ouverture), rayon 10, texte 14 px, ombre | TAILLE-COULEUR | La recherche de l'application est un champ bordé et rempli ; celle de l'aperçu est nue. Hauteur 35 vs 32 ; texte 12.5 vs 14. |
| Coquille | Focus à l'ouverture | Aucun élément focalisé | Champ de recherche focalisé (anneau orange) | CADRE | |
| Coquille | Étiquettes de famille | « ADD-ONS », « APPLICATION » — 12.5 px, graisse 500, `#9e9b97`, majuscules | « ADD-ONS », « APPLICATION » — 12.5 px, graisse 500, `#9e9b97`, majuscules | IDENTIQUE | |
| Coquille | Entrées du menu | 10 entrées : Hermes, Skills, Providers, Tools & extensions, Conversations, Modes, Appearance, General, Data & Privacy, System. Bouton 183×35, texte 12.5 px graisse 500 `#9e9b97`, icône 14×14 | 11 entrées : mêmes 10 + **Presets** (entre Conversations et Modes). Bouton 183×36, texte 12.5 px graisse 500 `#9e9b97`, icône 14×14 | ABSENT DE L'APERÇU | « Presets » n'existe pas comme entrée de l'aperçu (il y a un écran « Presets » sous Conversations). Hauteur 35 vs 36 (1 px). |
| Coquille | Points du menu | Point orange 6×6 (`#f3813f`) à droite de Skills, Providers, System | Aucun point | ABSENT DE L'APPLICATION | L'aperçu signale une action à faire ; l'application ne montre rien. |
| Coquille | Suffixe « — action required » | Hermes, Skills, Providers, System portent le suffixe dans leur nom accessible | Aucun | ABSENT DE L'APPLICATION | Lu dans le nom des boutons ; le point orange est sa forme visible. Sur Hermes (entrée active), le point n'est pas mesuré. |
| Coquille | Entrée active | Fond `rgba(243,131,62,0.16)`, texte `#f3813f` graisse 600, icône orange, rayon 10 | Fond `rgba(243,131,62,0.16)`, texte `#f3813f` graisse 600, icône orange, rayon 10 ; anneau orange quand le bouton a le focus | IDENTIQUE | |
| Coquille | Entrée active à l'ouverture | Première entrée « Hermes » | **General** (9ᵉ entrée) | CADRE | Il faut remonter le menu pour atteindre Hermes. |
| Coquille | Pied du menu | Aucun | « service v1.3.0 » — 11 px, `#9e9b97`, en bas du menu, au-dessus d'un trait | ABSENT DE L'APERÇU | |
| Coquille | Bouton de fermeture | Aucun (page sans boîte) | Croix « × » 16×16 en haut à droite de la zone de contenu (à 827 px, 16 px), sans nom accessible | ABSENT DE L'APERÇU | L'aperçu n'est pas une boîte : rien à fermer. |
| Coquille | Titre de l'entrée (h1) | 19 px, graisse 700, `#e9e8e6`, hauteur 29 ; à 242 px du bord de la carte, 24 px du haut | 19 px, graisse 700, `#e9e8e6`, hauteur 29, interlettrage −0.475 px, interligne 28.5 px ; à 242 px du bord du dialogue, 26 px du haut | IDENTIQUE | Interlettrage de l'aperçu : NON MESURÉ. |
| Coquille | Zone de contenu | Largeur 650 px (582 utiles), marges internes 24 px en haut, 34 px sur les côtés, 40 px en bas ; défilement de la page | Largeur 651 px (583 utiles), marges internes 26 px en haut, 34 px sur les côtés, 70 px en bas ; défilement interne | IDENTIQUE | Écart de 2 px en haut, 30 px en bas (invisible). |
| Coquille | Hauteur d'une ligne de réglage | 44 px | 44 px (46 px dans General et Appearance, 45–46 px sur les lignes bordées) | IDENTIQUE | Mesuré sur Hermes ; General et Appearance : 46 px. |
| Coquille | Hauteur d'un pli fermé | 44 px, trait séparateur 1 px `rgba(255,255,255,0.1)` | 44 px ; trait séparateur : NON MESURÉ | IDENTIQUE | |
| Coquille | Pli fermé | Fond transparent, bordure 1 px `rgba(255,255,255,1)`, rayon 0, titre 14 px graisse 500 `#e9e7e5` | Fond : NON MESURÉ au repos | IDENTIQUE | Mesure de l'aperçu sur Hermes au repos. |
| Coquille | Pli ouvert (carte) | Fond `rgba(243,131,62,0.16)`, rayon 12, déborde de 12 px de chaque côté de la colonne, marge 4 px | Fond `rgba(243,131,62,0.16)`, rayon 12, déborde de 12 px de chaque côté, marge 4 px | IDENTIQUE | Mesuré sur Hermes › Capabilities des deux côtés. |
| Coquille | Titre du pli | 14 px, graisse 500, `#e9e8e6` ; valeur 14 px graisse 400 `#9e9b97` ; chevron 16×16 gris | 14 px, graisse 500, `#e9e8e6` ; valeur 14 px graisse 400 `#9e9b97` ; chevron 16×16 gris | IDENTIQUE | |
| Coquille | Nom d'une ligne | 14 px, graisse 400, `#e9e8e6` | 14 px, graisse 400 sur Hermes ; **graisse 500** sur Appearance, General, Conversations | TAILLE-COULEUR | L'application graisse certains noms de ligne. |
| Coquille | Note de bas de page | « Design preview — page outside the panel, sample data. » en 11 px gris sous chaque entrée | Aucune | ABSENT DE L'APPLICATION | Note de maquette ; à ne pas reporter. |
| Coquille | Sélecteur d'état de la maquette | Ligne « Normal » (liste déroulante, 11 px) en bas de Skills et de chaque sous-écran | Aucun | ABSENT DE L'APPLICATION | Outil de maquette (états) ; à ne pas reporter. |
| Coquille | Ligne « 2 settings changed » | Ligne « 2 settings changed » + « Restore » en tête de Conversations, écran « Changed settings » | Aucun | ABSENT DE L'APPLICATION | Outil de maquette ; à ne pas reporter. |
| Coquille | Interrupteur | 32×18, orange allumé, pouce 16×16 | 32×18, orange allumé, pouce 16×16 | IDENTIQUE | |
| Coquille | Erreurs de console | `[]` | `[]` | IDENTIQUE | |

### Coquille à 390×844

Captures : `coquille-apercu-390x844.png` (entrée Hermes), `coquille-application-390x844.png` (entrée Data & Privacy), `hermes-apercu-390x844.png`, `hermes-application-390x844.png`.

| Entrée | Élément (de haut en bas) | Aperçu (texte + contrôle) | Application (texte + contrôle) | Nature de l'écart | Remarque |
| --- | --- | --- | --- | --- | --- |
| Coquille 390 | Cadre | Carte 332×820 centrée (à 24 px du bord gauche et du haut), rayon 22 px à droite, ombre | Boîte de dialogue 390×844 pleine page, sans marge | CADRE | |
| Coquille 390 | Menu latéral | Masqué (aucune colonne) | Remplacé par un **bandeau d'onglets horizontal** en haut : 11 onglets de 36 px de haut (y = 12), 77 à 153 px de large, texte 12.5 px graisse 500 `#9e9b97`, icône 14×14 ; le bandeau dépasse l'écran (dernier onglet à 1203 px) et montre une **barre de défilement horizontale** | CADRE | Deux remplacements très différents du menu. |
| Coquille 390 | Changement d'entrée | **Liste déroulante native** « Hermes » (290×36) sous la recherche | Bandeau d'onglets (onglet actif : fond `rgba(243,131,62,0.16)`, texte `#f3813f` graisse 600) | CONTRÔLE | |
| Coquille 390 | Champ de recherche du menu | « Search settings » ; enveloppe 290×36, fond transparent, bordure 1 px `rgba(255,255,255,0.4)`, rayon 10, texte 14 px, icône 14×14, en tête du contenu (y = 49) | **Absent** : aucun champ « Search settings » rendu à cette largeur | ABSENT DE L'APPLICATION | À 390 px, l'application n'a plus de loupe. |
| Coquille 390 | Étiquette de famille | « SETTINGS » (12.5 px, graisse 500, `#9e9b97`, majuscules) au-dessus de la liste déroulante | Aucune étiquette « ADD-ONS » / « APPLICATION » trouvée | CADRE | |
| Coquille 390 | Marque « Settings » | Aucune | Aucune | IDENTIQUE | |
| Coquille 390 | Croix de fermeture | Aucune | Présente (vue sur la capture, en haut à droite) ; position : NON MESURÉE | ABSENT DE L'APERÇU | |
| Coquille 390 | Pied « service v1.3.0 » | Aucun | Aucun (non trouvé) | IDENTIQUE | |
| Coquille 390 | Titre de l'entrée (h1) | 19 px, graisse 700, `#e9e8e6`, hauteur 29 ; à 45 px du bord, 186 px du haut | 19 px, graisse 700, `#e9e8e6`, hauteur 29 ; à 20 px du bord, 100 px du haut | IDENTIQUE | Même style ; position différente parce que l'en-tête diffère (voir les lignes du menu). |
| Coquille 390 | Marges de la zone de contenu | 24 px en haut, 20 px sur les côtés, 40 px en bas | 8 px en haut, 20 px sur les côtés, 32 px en bas | CADRE | |
| Coquille 390 | Pli fermé | 44 px, valeur à droite du nom (52 px quand la valeur passe à la ligne) | 44 px, valeur à droite du nom | IDENTIQUE | Mesuré sur Hermes. |
| Coquille 390 | Erreurs de console | `[]` | `[]` | IDENTIQUE | |

---

## 2. Hermes à 1440×900

Captures : `hermes-apercu-1440x900.png`, `hermes-application-1440x900.png`, puis `hermes-pli-<bloc>-<cote>-1440x900.png` (pli ouvert seul) et `hermes-ecran-<nom>-<cote>-1440x900.png` (sous-écran de l'aperçu ; dépli en place de l'application).

### 2.1 Au repos

| Entrée | Élément | Aperçu | Application | Nature | Remarque |
| --- | --- | --- | --- | --- | --- |
| Hermes | Titre | « Hermes » | « Hermes » | IDENTIQUE | |
| Hermes | Pli 1 | « Model — hermes-4-70b » | « Model — anthropic/claude-fable-5.2 » | DONNÉE-D'EXEMPLE | |
| Hermes | Pli 2 | « Instructions — Default » | « Instructions — Default » | IDENTIQUE | |
| Hermes | Pli 3 | « Memory & context — None saved · Learning on · Compression 80% » | « Memory & context — None saved · Learning off · Compression off » | DONNÉE-D'EXEMPLE | |
| Hermes | Pli 4 | « Capabilities — 4 on · 1 key missing » | « Capabilities — 4 on » | DONNÉE-D'EXEMPLE | L'aperçu montre une clé manquante en plus. |
| Hermes | Pli 5 | « Permissions — Ask » | « Permissions — Smart · No rules » | DONNÉE-D'EXEMPLE | |
| Hermes | Pli 6 | « Privacy — None shared » | « Privacy — None shared » | IDENTIQUE | |
| Hermes | Pli 7 | « Limits — No cap · warn only » | « Limits — No cap · warn only » | IDENTIQUE | |
| Hermes | Pli 8 | « Automation — None scheduled » | « Automation — None scheduled » | IDENTIQUE | |
| Hermes | Pli 9 | « Quick commands — None » | **absent** | ABSENT DE L'APPLICATION | Pli entier manquant. |
| Hermes | Pli 10 | « Profiles — default » | « Profiles — default » | IDENTIQUE | |
| Hermes | Pli 11 | « Engine — Connected » | « Engine — Update available » | DONNÉE-D'EXEMPLE | |
| Hermes | Pli ouvert au repos | Aucun : les 11 plis sont fermés | Un pli ouvert par défaut (Engine à la première mesure) | CADRE | |
| Hermes | Nombre de plis | 11 | 10 | CADRE | |

### 2.2 Model

| Entrée | Élément | Aperçu | Application | Nature | Remarque |
| --- | --- | --- | --- | --- | --- |
| Hermes › Model | Ligne 1 | « Main model » + porte (chevron) vers un choix de modèle | « Main model » + porte (chevron) ; texte « anthropic/claude-fable-5.2 · openrouter » et description « For new conversations — the one in the composer stays that of the current conversation. » | TEXTE | L'application ajoute une description sous le nom et le fournisseur ; l'aperçu ne montre que « Main model — hermes-4-70b ». Hauteur 44 vs 77 px. |
| Hermes › Model | Ligne 2 | « Reasoning effort — Medium » : porte (liste déroulante) | « Reasoning effort » : barre à onglets « Off · Low · Medium · High · Max » (3ᵉ actif) + description « How deeply the model thinks before answering… » | CONTRÔLE | Liste déroulante vs barre à choix. Hauteur 44 vs 73 px. |
| Hermes › Model | Ligne 3 | « Advanced parameters — Default » : porte | **absent** | ABSENT DE L'APPLICATION | L'écran « Advanced parameters » (Temperature curseur, Max response tokens, Seed, Save) n'a pas d'équivalent. |
| Hermes › Model | Ligne 4 | « Auxiliary models — 5 tasks » : porte | « Auxiliary models — 11 tasks · same as conversation » : porte | DONNÉE-D'EXEMPLE | |
| Hermes › Model | Ligne 5 | « Subagents — Up to 10 in parallel » : porte | « Subagents — 10 parallel · 1 level · No cap » : porte | DONNÉE-D'EXEMPLE | |
| Hermes › Model | Ligne 6 | « Fallback models — None » : porte | « Fallback models — None » : porte | IDENTIQUE | |
| Hermes › Model | Ligne 7 | **absent** | « Token prices — None » : porte | ABSENT DE L'APERÇU | |
| Hermes › Model › Advanced parameters | Écran | Retour « ‹ Model » ; titre « Advanced parameters » ; « Temperature 0.7 » curseur ; « Max response tokens 4,096 » deux boutons ; « Seed » champ ; « Save » | — | ABSENT DE L'APPLICATION | Capture `hermes-ecran-experts-apercu-1440x900.png`. |
| Hermes › Model › Auxiliary models | Cadre | Écran dédié : retour « ‹ Model », titre « Auxiliary models », bouton « Save » | Dépli sur place sous la ligne ; pas de titre, pas de retour, pas de Save | CADRE | |
| Hermes › Model › Auxiliary models | Tâches | 5 lignes-portes : Conversation title, Automatic compression, Image description, Review, Skill curator (valeur « hermes-4-405b ») | 11 lignes-portes : les 5 mêmes + Approvals, MCP tool choice, Voice chat, Task triage, Task breakdown, Profile description ; chaque ligne porte une description | TEXTE | L'aperçu a 5 tâches, l'application 11. Mêmes noms pour les 5 communes. |
| Hermes › Model › Subagents | Lignes | « Agent model » porte ; « Parallel agents — 10 » deux boutons ; « Levels below Hermes — 1 » deux boutons ; « Timeout per agent » porte ; « Auto-approval » interrupteur ; « Save » | « Agent model » porte ; « Parallel agents — 10 » boutons ; « Levels below Hermes — 1 » ; « Timeout per agent » porte ; pas d'« Auto-approval » ; descriptions sous chaque nom | TEXTE | « Auto-approval » ABSENT DE L'APPLICATION. Cadre : écran vs dépli (CADRE). |
| Hermes › Model › Fallback models | Lignes | Note « No fallback model: if the main model fails, Hermes stops. » ; « Add a fallback model — Choose a model » champ + bouton « Add » ; « Save » | Description « Tried in this order when the main model fails. Applies to new conversations. » ; « Add a fallback model — Choose a model » + « Add » | TEXTE | Cadre : écran vs dépli. |
| Hermes › Model › Token prices | Écran | **absent** | Dépli : « Model to price », « Input price ($/M tokens) », « Output price ($/M tokens) » champs + « Add » | ABSENT DE L'APERÇU | |

### 2.3 Instructions

| Entrée | Élément | Aperçu | Application | Nature | Remarque |
| --- | --- | --- | --- | --- | --- |
| Hermes › Instructions | Lignes du pli | Deux portes : « Personality & style — Default », « Project instructions — 2 rules files » | Une zone de texte « Custom instructions » + description « Your lasting preferences, applied to every conversation. Has no effect on the connected Hermes agent — see the agent profile configuration (C6). inactive » ; compteur « 0 / 4,000 » ; bouton « Save · next turn » ; titre h2 « Prompt library » | CADRE | L'aperçu range les instructions dans deux sous-écrans ; l'application les pose à plat dans le pli. |
| Hermes › Instructions | Texte « (C6) » | **absent** | « …see the agent profile configuration (C6). » | TEXTE | « (C6) » est un repère interne ; il ne devrait pas s'afficher. |
| Hermes › Instructions | « Prompt library » | **absent** | Titre h2 « Prompt library » + description « Prompts ready to apply to a conversation — the "prompt" button in the header. New prompt » | ABSENT DE L'APERÇU | |
| Hermes › Instructions › Personality & style | Écran | Retour « ‹ Instructions » ; titre « Personality & style » ; « Personality » zone de texte (582×218) ; « 663 / 12,000 · SOUL.md » | — | ABSENT DE L'APPLICATION | Capture `hermes-ecran-personnalite-apercu-1440x900.png`. |
| Hermes › Instructions › Project instructions | Écran | Retour « ‹ Instructions » ; titre ; étiquette « Folders » ; deux lignes « Hermes projects — C:\Users\you\Projects\hermes-projects — AGENTS.md », « Showcase site — … — AGENTS.md » ; note « Loaded when a conversation works in the folder… » | — | ABSENT DE L'APPLICATION | Capture `hermes-ecran-regles-dossier-apercu-1440x900.png`. |

### 2.4 Memory & context

| Entrée | Élément | Aperçu | Application | Nature | Remarque |
| --- | --- | --- | --- | --- | --- |
| Hermes › Memory & context | Contenu du pli | Pas de porte. Une zone de texte « 0 / 12,000 » avec « Clear » et « Save » ; interrupteurs « Automatic learning » (allumé), « Automatic compression » (allumé) ; « Compression threshold — 80 % » curseur | Ligne « Memory — Empty » interrupteur allumé + description ; « Automatic learning » interrupteur éteint + zone de texte + description ; porte « Erase — 0 / 12,000 » + « Save · next turn » ; « Long conversations » interrupteur éteint + description ; « Context window — 128k tokens (estimated) » + description | CONTRÔLE | L'aperçu nomme « Automatic compression » avec un seuil (curseur) ; l'application « Long conversations » sans seuil. L'aperçu : « Clear » ; l'application : porte « Erase ». Valeurs : Learning on vs off, Compression 80% vs off (DONNÉE-D'EXEMPLE). |
| Hermes › Memory & context | « Context window » | **absent** | Ligne « Context window — 128k tokens (estimated) » | ABSENT DE L'APERÇU | |
| Hermes › Memory & context | « Erase » | Bouton « Clear » dans la ligne du compteur | Bouton « Erase » | CONTRÔLE | État après clic : non atteint (geste interdit). |

### 2.5 Capabilities

| Entrée | Élément | Aperçu | Application | Nature | Remarque |
| --- | --- | --- | --- | --- | --- |
| Hermes › Capabilities | Note de pli | Aucune | « Applies to new conversations. Some tools install what they need in the… » (12.5 px gris) | TEXTE | |
| Hermes › Capabilities | « Web search » | Porte « Web search — Search & read pages » (chevron) | Interrupteur allumé, sans valeur | CONTRÔLE | L'aperçu mène à un écran ; l'application bascule en place. |
| Hermes › Capabilities | « Image analysis » | Porte « Image analysis — On » | Interrupteur allumé | CONTRÔLE | |
| Hermes › Capabilities | « Image generation » | Ligne « Image generation — Missing key » + bouton « Providers » | Interrupteur allumé | CONTRÔLE | L'aperçu signale la clé manquante et renvoie vers Providers. |
| Hermes › Capabilities | « Browser » | Porte « Browser — On » | Interrupteur allumé | CONTRÔLE | |
| Hermes › Capabilities | « Terminal & files » | Porte « Terminal & files — Local » | Porte « Terminal & files — On » (dépli : « Terminal », « Files » interrupteurs) | IDENTIQUE | Porte des deux côtés ; contenu : écran vs dépli (CADRE). |
| Hermes › Capabilities | « Tool access » | Porte « Tool access — 17 on · 8 off » | Porte « Tool access — 18 on · 8 off » | DONNÉE-D'EXEMPLE | |
| Hermes › Capabilities › Web search | Écran | Retour « ‹ Capabilities » ; titre ; étiquettes « Search » (interrupteurs « Web search », « Read pages ») et « Key » (« Service key — Tavily · Key active ») ; note « Changes apply in the next conversation. » | — | ABSENT DE L'APPLICATION | Capture `hermes-ecran-recherche-web-apercu-1440x900.png`. |
| Hermes › Capabilities › Tool access | Cadre | Écran dédié, retour « ‹ Capabilities », titre « Tool access », note de fin | Dépli sur place, description en tête | CADRE | |
| Hermes › Capabilities › Tool access | Étiquettes de famille | 5 étiquettes : « Search & read », « See & create », « Act on the computer », « Organize », « Communicate » ; ligne « Toolset in use — hermes-cli » | Aucune étiquette ; familles écrites dans le texte comme descripteurs | TEXTE | L'application a 7 familles (dont « Other », « A2A », « Context Engine », « Speech-to-Text »), l'aperçu 5. |
| Hermes › Capabilities › Tool access | Lignes | 25 interrupteurs ; renvois « Providers », « Conversations › Voice », « Terminal & files », « Automation », « Memory & context », « Subagents » | 26 interrupteurs ; pas de renvoi visible dans le texte relevé | TEXTE | L'aperçu ajoute un renvoi quand le réglage vit ailleurs. |
| Hermes › Capabilities › Tool access | Pli « Not for this app (6) » | 6 lignes « Off » : Projects, Desktop panes, Onboarding, Catalog, Group chat, Context engine | **absent** | ABSENT DE L'APPLICATION | |
| Hermes › Capabilities › Tool access | Pli « All toolsets (25) » | 25 lignes nom → identifiant (CLI — hermes-cli, Coding — coding, …) ; note « Chosen per surface, not here. » | **absent** | ABSENT DE L'APPLICATION | |
| Hermes › Capabilities › Terminal & files | Contenu | Retour ; titre ; étiquette « Terminal » ; interrupteur « Terminal & files » ; « Where commands run » radio « Local · Docker · SSH » ; « Command timeout » radio « 1 min · 3 min · 10 min » | Dépli : description « Hermes runs commands and edits files with these two tools. » ; interrupteurs « Terminal », « Files » | TEXTE | L'aperçu propose « Where commands run » et « Command timeout » ; l'application deux interrupteurs. |

### 2.6 Permissions

| Entrée | Élément | Aperçu | Application | Nature | Remarque |
| --- | --- | --- | --- | --- | --- |
| Hermes › Permissions | « Command approval » | Radio « Ask · Auto » (Ask choisi) | Texte « Smart » + description « Automatically assess actions and ask when needed. Read from Hermes — it cannot be changed from here yet. » ; aucun contrôle | CONTRÔLE | Valeur : Ask vs Smart (DONNÉE-D'EXEMPLE). |
| Hermes › Permissions | « Approval requests in the conversation » | Interrupteur allumé | **absent** | ABSENT DE L'APPLICATION | |
| Hermes › Permissions | « Rules & blocklist » | Porte « Rules & blocklist — None set » | Porte « Rules & blocklist » (dépli) | IDENTIQUE | |
| Hermes › Permissions | « Checkpoints » | Porte « Checkpoints — Off » | Porte « Checkpoints » (dépli) | IDENTIQUE | |
| Hermes › Permissions | « Saved logins » | Porte « Saved logins — No credentials » | **absent** | ABSENT DE L'APPLICATION | Écran « Saved logins » (Hermes vault — Local, 1Password, Bitwarden) sans équivalent. |
| Hermes › Permissions › Rules & blocklist | Contenu | Retour « ‹ Permissions » ; titre ; étiquettes « Always allow », « Always refuse », « Blocked sites », « Secret redaction » ; lignes vides « No allowed commands yet. » + champ « Add an allowed command » + « Add » ; « Redact secrets » interrupteur ; « Save » | Dépli : description « Commands and sites Hermes may or may not touch, line by line. This app cannot yet answer an approval request from Hermes. » ; mêmes 4 sections sans étiquette (texte en continu) ; « Add » ; interrupteur « Secret redaction » éteint | TEXTE | Pas de ligne « No … yet. » ; pas d'étiquettes. État « Redact secrets » : allumé vs éteint (DONNÉE-D'EXEMPLE). |
| Hermes › Permissions › Checkpoints | Contenu | Retour ; titre ; étiquettes « Snapshots », « Cleanup » ; interrupteur « Checkpoints » éteint ; champs texte « Snapshots per folder » 20, « Store size cap (MB) » 500, « Skip files larger than (MB) » 10 ; « Delete old snapshots automatically » allumé ; « Keep snapshots for (days) » 7 ; « Cleanup at most every (hours) » 24 ; deux notes | Dépli : description « Hermes copies the files of a folder before it changes them… » ; interrupteur « Copy files before each change » éteint ; mêmes 6 lignes en champs **numériques** (20, 500, 10, allumé, 7, 24) | CONTRÔLE | Mêmes réglages et valeurs ; champ texte vs champ nombre ; « Checkpoints » vs « Copy files before each change » ; étiquettes absentes. Captures `hermes-ecran-checkpoints-apercu-1440x900.png` / `hermes-ecran-checkpoints-application-1440x900.png`. |

### 2.7 Privacy

| Entrée | Élément | Aperçu | Application | Nature | Remarque |
| --- | --- | --- | --- | --- | --- |
| Hermes › Privacy | Lignes du pli | 4 portes : « Personal data — Phone numbers masked », « Usage metrics — Off », « Monitoring — Off », « Local network — Blocked » | 4 portes sans valeur : « Personal data », « Usage metrics », « Monitoring », « Local network » | TEXTE | L'application n'affiche pas la valeur dans la porte. |
| Hermes › Privacy › Personal data | Contenu | Retour ; titre ; étiquette « Conversations » ; « Hide IDs from the model » éteint ; « Mask phone numbers in replies » allumé ; deux notes | Dépli : description « Hide IDs hashes user and chat IDs… » ; mêmes deux interrupteurs (éteint, allumé) | IDENTIQUE | Mêmes réglages, mêmes états. Cadre : écran vs dépli. |
| Hermes › Privacy › Usage metrics | Contenu | Étiquette « Metrics » ; « Collect usage metrics » éteint ; « Send to Nous » éteint ; deux notes | Dépli : description ; mêmes deux interrupteurs éteints ; « Turning it on also turns collection on: nothing is sent without it. » | IDENTIQUE | |
| Hermes › Privacy › Monitoring | Contenu | Étiquette « Gateway » ; « Gateway health export » éteint ; « OTLP endpoint » champ ; « OTLP export » éteint ; « Install ID — Created on first use » ; note | Dépli : description ; mêmes 4 lignes | IDENTIQUE | |
| Hermes › Privacy › Local network | Contenu | Étiquette « Network » ; « Reach local network addresses » éteint ; note | Dépli : description ; même interrupteur | IDENTIQUE | |

### 2.8 Limits

| Entrée | Élément | Aperçu | Application | Nature | Remarque |
| --- | --- | --- | --- | --- | --- |
| Hermes › Limits | Lignes du pli | 5 portes avec valeur : « Agent runs — No cap », « Loop guardrails — Warn only », « Tool output — 50,000 chars », « Context files — Auto », « Worktrees — 30 days » | 5 portes sans valeur | TEXTE | |
| Hermes › Limits › Agent runs | Contenu | Retour « ‹ Limits » ; titre ; étiquette « Per run » ; « Turn limit », « Time budget (seconds) », « Warn before the cap » champs texte ; note | Dépli : description ; mêmes 3 lignes en champs numériques | CONTRÔLE | Champ texte vs nombre ; étiquette absente. |
| Hermes › Limits › Loop guardrails | Contenu | Étiquette « Guardrails » ; « Warnings » allumé ; « Hard stop » éteint ; « Hard stop in unattended runs » allumé ; 3 plis « Warn after », « Stop after », « Per turn » (champs 2/3/2, 5/8/5, 50/50) ; note | Dépli : description ; mêmes 3 interrupteurs ; mêmes 9 lignes **à plat, sans pli intermédiaire**, en champs numériques | CONTRÔLE | L'aperçu groupe par 3 plis ; l'application liste 9 lignes à la suite. |
| Hermes › Limits › Tool output | Contenu | Étiquette « Sizes » ; 4 champs texte (50000, 2000, 2000, 100000) ; note | Dépli : description ; mêmes 4 champs numériques | CONTRÔLE | Champ texte vs nombre. |
| Hermes › Limits › Context files | Contenu | Étiquette « Auto-loaded files » ; « Context file cap (chars) » champ ; « Read timeout (seconds) » 5.0 ; note | Dépli : description ; mêmes 2 champs numériques | CONTRÔLE | Champ texte vs nombre. |
| Hermes › Limits › Worktrees | Contenu | Étiquette « Clean-up » ; « Archive dirty worktrees » allumé ; 4 champs (50, 30, 0, 14) | Dépli : description ; même interrupteur ; mêmes 4 champs numériques ; descriptions sous 3 lignes | CONTRÔLE | |

### 2.9 Automation

| Entrée | Élément | Aperçu | Application | Nature | Remarque |
| --- | --- | --- | --- | --- | --- |
| Hermes › Automation | Lignes du pli | 2 portes : « Scheduled jobs — None », « Goals & reminders — None in this conversation » ; porte « Time zone — Europe/Paris » | « No scheduled jobs. » (gris) ; porte « New job » ; « Catch up missed runs », « Preflight check », « Scheduled runs may create jobs », « Runs at once », « Time zone », « Goal turn limit » à plat avec descriptions | CADRE | L'aperçu range tout dans 2 écrans ; l'application ouvre le pli sur 6 réglages et une porte « New job ». |
| Hermes › Automation › Scheduled jobs | Contenu | Retour « ‹ Automation » ; titre ; étiquettes « Jobs » (« No scheduled jobs. »), « New job » (Name, When, Do, « Create job »), « Settings » (3 interrupteurs + « Runs at once ») ; deux notes | Dépli « New job » : description « A job runs at its hour, in a fresh conversation… » ; champs Name, When, Do ; bouton ; étiquette « Job settings » | TEXTE | Mêmes réglages, autre découpage. |
| Hermes › Automation › Goals & reminders | Contenu | Étiquettes « Goal », « New goal » (Goal, Turn limit 20, « Start »), « Reminders », « New reminder » (Reminder, Every, Stop after, Stop when, « Start ») ; note | **absent** comme écran ; l'application n'a que la ligne « Goal turn limit — 20 » | ABSENT DE L'APPLICATION | Le formulaire « New goal » / « New reminder » n'existe pas. |

### 2.10 Quick commands

| Entrée | Élément | Aperçu | Application | Nature | Remarque |
| --- | --- | --- | --- | --- | --- |
| Hermes › Quick commands | Pli | « Quick commands — None » ; ouvert : « No quick commands. » + « New command » ; « Name » champ ; « Type » radio « Shell command · Alias » ; « Command » champ ; « Add command » bouton | **absent** | ABSENT DE L'APPLICATION | Capture `hermes-pli-quick-commands-none-apercu-1440x900.png`. |

### 2.11 Profiles

| Entrée | Élément | Aperçu | Application | Nature | Remarque |
| --- | --- | --- | --- | --- | --- |
| Hermes › Profiles | Lignes du pli | 2 portes : « Agent profiles — default », « Import & export — 1 session found » | Ligne « default — In use » + texte « glm-5.3-flash · 60 skills » ; porte « New profile » ; « Export profile — default » + « Export » ; « Restore an archive » champ + « Restore » ; étiquette « Sessions from other agents » ; « Codex CLI — No sessions found » ; « Claude Code — No sessions found » | CADRE | L'aperçu : 2 écrans ; l'application : tout dans le pli. |
| Hermes › Profiles | Valeur du pli | « default » | « default » | IDENTIQUE | |
| Hermes › Profiles › Agent profiles | Contenu | Retour « ‹ Profiles » ; étiquette « Profiles » ; « default — Active » ; étiquette « New profile » ; « Name » champ ; « Create » ; note « Switching profiles restarts the engine. » | Dépli « New profile » : description « Hermes copies the running profile's keys into the new one… » ; champ ; bouton « Create » | TEXTE | « Active » vs « In use ». |
| Hermes › Profiles › Import & export | Contenu | Étiquettes « Profile archive » (« Export profile — default » + « Export » ; « Restore an archive — Choose a file… »), « Sessions from other agents » (« Codex CLI — Found on this machine · 1 session » + « Preview / Import » ; « Claude Code — No sessions found ») | Lignes équivalentes à plat, avec descriptions ; « Restore » = champ texte du chemin + bouton | CONTRÔLE | « Choose a file… » (sélecteur) vs champ de chemin. Valeur Codex : 1 session vs aucune (DONNÉE-D'EXEMPLE). |

### 2.12 Engine

| Entrée | Élément | Aperçu | Application | Nature | Remarque |
| --- | --- | --- | --- | --- | --- |
| Hermes › Engine | Lignes du pli | « Engine version — 0.23.6 » ; 3 portes : « Engine update — Update available », « Engine connection — 127.0.0.1:9140 », « Engine steps — 3 steps » | Carte « Hermes — Update available » (texte « Hermes 1.1.1 is available (you have current version). The current version is set aside before any change : the rollback will stay possible. » + boutons « Update Hermes », « Check again ») ; h2 « Hermes » ; porte « Hermes is installed on another machine » ; journal de 8 lignes « 12/04, 04:02 PM — Contrôle automatique de l'interface — v 0.23.3 · ✓ » ; « Showing the 8 most recent out of 29 . » | CADRE | L'aperçu : 1 ligne + 3 portes ; l'application : carte de mise à jour + journal en texte brut. |
| Hermes › Engine | Langue | Tout en anglais | Journal en français (« Contrôle automatique de l'interface », « Nouvelle version notée », « Le moteur Hermes a changé de version ») | TEXTE | Le journal vient du moteur ; le panneau est en anglais. |
| Hermes › Engine | Journal | Écran « Engine steps » : étiquette « History » ; 3 lignes « 14:02 — Update v0.21.0 — ✓ » ; étiquette « Diagnostic » ; « Problem message — Copy » ; bloc de diagnostic | 8 lignes bruts 11 px gris + « Showing the 8 most recent out of 29 . » | TEXTE | L'aperçu met le journal dans un écran, limité à 3 lignes, avec un bloc « Diagnostic ». |
| Hermes › Engine › Engine update | Contenu | Carte orange « Update available — Update Hermes · Check again » ; « 0.23.6 1.0.8 » en 24 px ; note ; « What's new in 1.0.8 — Released December 19, 2026 » ; texte de notes ; « Full list (+23) » ; « View on GitHub → » lien | Carte « Hermes — Update available » dans le pli : deux boutons, pas de numéro de version en gros, pas de notes de version | TEXTE | Versions 0.23.6 → 1.0.8 vs 1.1.1 (DONNÉE-D'EXEMPLE). |
| Hermes › Engine › Engine connection | Contenu | Écran : retour « ‹ Engine » ; étiquette « Connection » : « Address — 127.0.0.1:9140 », « State — Connected » ; étiquette « Another machine » : « Engine address » champ, « Access code » champ mot de passe, « Connect this gateway » bouton ; note | Dépli « Hermes is installed on another machine » : description ; « Engine address » champ ; « Access code » champ mot de passe ; deux boutons | TEXTE | L'application n'affiche ni « Address » ni « State ». |
| Hermes › Engine | Pli ouvert par défaut | Aucun | Un pli ouvert (Engine à la première mesure) | CADRE | Voir 2.1. |

### 2.13 Hermes à 390×844

Captures : `hermes-apercu-390x844.png`, `hermes-application-390x844.png`.

| Entrée | Élément | Aperçu | Application | Nature | Remarque |
| --- | --- | --- | --- | --- | --- |
| Hermes 390 | Accès à l'entrée | Liste déroulante native « Hermes » en tête du contenu | Onglet « Hermes » (92 px de large) dans le bandeau du haut | CADRE | |
| Hermes 390 | Titre | « Hermes » 19 px graisse 700 | « Hermes » 19 px graisse 700 | IDENTIQUE | |
| Hermes 390 | Pli ouvert à l'arrivée | Aucun (11 plis fermés) | « Model » ouvert | CADRE | État mesuré à cette largeur. |
| Hermes 390 | Pli « Memory & context » | Valeur sous le nom (2 lignes, 52 px) : « None saved · Learning on · Compression 80% » | Valeur sous le nom (2 lignes, 52 px) : « None saved · Learning off · Compression off » | DONNÉE-D'EXEMPLE | |
| Hermes 390 | Autres plis fermés | Nom à gauche, valeur à droite, 44 px (9 plis) | Nom à gauche, valeur à droite, 44 px (9 plis) | IDENTIQUE | |
| Hermes 390 | Ligne « Main model » | NON MESURÉ (pli non ouvert à cette taille) | Nom, valeur dessous (« anthropic/claude-fable-5.2 openrouter »), description dessous ; 126 px | — | |
| Hermes 390 | Ligne « Reasoning effort » | NON MESURÉ | Nom, barre à onglets « Off · Low · Medium · High · Max » (3ᵉ actif), description dessous ; 122 px | — | |
| Hermes 390 | Pied | « Design preview — page outside the panel, sample data. » | Aucun | ABSENT DE L'APPLICATION | Note de maquette. |

---

## 3. Autres entrées à 1440×900

### 3.1 Skills

Captures : `skills-apercu-1440x900.png`, `skills-application-1440x900.png`, `skills-pli-my-skills-…`, `skills-pli-imported-…`, `skills-pli-built-in-…`, `skills-pli-catalog-apercu-…`, `skills-ecran-decouvrir-apercu-…`, `skills-ecran-upload-application-…`, `skills-fiche-<nom>-<cote>-…`.

| Entrée | Élément (de haut en bas) | Aperçu (texte + contrôle) | Application (texte + contrôle) | Nature de l'écart | Remarque |
| --- | --- | --- | --- | --- | --- |
| Skills | Largeur du panneau | Carte 860 px | Panneau 1440 px (toute la largeur) | CADRE | |
| Skills | Bouton « ‹ Back » | Aucun | Bouton « ‹ Back » 69×32 au-dessus du titre | ABSENT DE L'APERÇU | |
| Skills | Actions d'en-tête | Ligne « Skills — Create a skill · Updates · Maintenance · Sources · Advanced » (16 px, hauteur 29) | Même ligne, mêmes 5 liens | IDENTIQUE | |
| Skills | Titre | « Skills » 19 px graisse 700 | « Skills » 19 px graisse 700 | IDENTIQUE | |
| Skills | Compteur | « 19 shown · 236 installed » (12.5 px gris) | « 53 shown · 53 installed » (12.5 px gris) | DONNÉE-D'EXEMPLE | |
| Skills | Champ de recherche | Aucun | Champ « Search skills » 888×40 | ABSENT DE L'APERÇU | |
| Skills | « Skill catalog » | Porte (14 px graisse 500, hauteur 32) | Porte (14 px graisse 500, hauteur 32) | IDENTIQUE | Ouvre un écran des deux côtés. |
| Skills | Filtres « Show » | 5 boutons 34 px de haut : « All », « My skills », « By project », « Imported », « Built-in » ; compteurs 14 px à côté (236, 162, 6, 4, 64) | 5 boutons 34 px de haut : « All », « My skills », **« External »**, « Imported », « Built-in » ; compteurs 14 px à côté (53, 1, 0, 5, 47) | CONTRÔLE | « By project » (aperçu) contre « External » (application). Valeurs : DONNÉE-D'EXEMPLE. |
| Skills | « Topic » | Étiquette « Topic » + porte « All topics » (hauteur 36) | Étiquette « Topic » + porte « All topics » (hauteur 36) | IDENTIQUE | |
| Skills | Sections | 4 sections dépliables 19 px : « MY SKILLS 162 », « BY PROJECT 6 », « IMPORTED 4 », « BUILT-IN 64 » | 3 sections dépliables 19 px : « MY SKILLS », « IMPORTED », « BUILT-IN » (sans compte) | CADRE | La section « By project » n'existe pas dans l'application ; les compteurs de section manquent. |
| Skills | Ligne de skill | Nom + description, porte, hauteur 86 (ex. « revue-de-code — Review a diff before shipping: bugs, security, conventions. ») | Nom + description, porte, hauteur 86 (ex. « browser-games — Build + verify small single-file HTML5 canvas games. ») | IDENTIQUE | |
| Skills | Fiche d'un skill | Écran dédié : retour « ‹ Skills », titre = nom du skill | Écran : retour « ‹ Skills » (71×32), titre = nom du skill ; « Skill text — SKILL.md » ; zone de texte en lecture seule 760×320 (contenu brut du fichier) ; « 57 lines · 8408 characters » ; note « Created here: it can be disabled — the engine doesn't offer to delete it. » | CADRE | Le reste de la fiche de l'aperçu (métadonnées, boutons) : NON MESURÉ ligne à ligne. |
| Skills | « Skill catalog » (écran) | Écran « Skill catalog » | Écran « Upload » (contenu : NON MESURÉ) | TEXTE | Captures `skills-ecran-decouvrir-apercu-1440x900.png`, `skills-ecran-upload-application-1440x900.png`. |

### 3.2 Providers

Captures : `providers-apercu-1440x900.png`, `providers-application-1440x900.png`, `providers-pli-section-<cote>-…`, `providers-ecran-upload-<cote>-…`, `providers-fiche-<nom>-<cote>-…`.

| Entrée | Élément | Aperçu | Application | Nature | Remarque |
| --- | --- | --- | --- | --- | --- |
| Providers | Largeur du panneau | Carte 860 px | Panneau 1440 px (toute la largeur) | CADRE | |
| Providers | Bouton « ‹ Back » | Aucun | Bouton « ‹ Back » 69×32 | ABSENT DE L'APERÇU | |
| Providers | Titre | « Providers » 19 px graisse 700 | « Providers » 19 px graisse 700 | IDENTIQUE | |
| Providers | Champ de recherche | Aucun | Champ « Search in Providers » 830×40 | ABSENT DE L'APERÇU | |
| Providers | « Add provider or service » | Porte (hauteur 32) | Porte (hauteur 32) | IDENTIQUE | |
| Providers | Filtres « Show » | 6 boutons 34 px : « All », « Providers », « Services », « Web chats », « Local models », « Accounts » | Mêmes 6 boutons | IDENTIQUE | |
| Providers | Sections | h2 « Providers » (12.5 px, graisse 500, gris) ; lignes de 71 px « OpenRouter — 3 keys · 12 models », « Z.AI — 1 key · 4 models », « NVIDIA — Key rejected », « Nous Research — 1 key · 3 models » ; h2 « Web chats » ; « ACCOUNTS 60 » | h2 « Providers » ; lignes de 71 px « z.ai Coding Plan — 2 keys · 13 models », « opencode — 1 key · 63 models », « OpenRouter — 1 key · 46 models », « Z.AI (GLM) — 1 key · 15 models » ; h2 « Web chats » (« Automation browser — Stopped », « z.ai — Ready », « Google AI Studio — Ready », « gemini.google.com — Connection needed ») ; « ACCOUNTS 60 » | DONNÉE-D'EXEMPLE | Même structure, mêmes hauteurs. Le contenu de « Web chats » de l'aperçu : NON MESURÉ ligne à ligne. |
| Providers | Fiche d'un fournisseur | Écran : retour « ‹ Providers » (102×32), titre, description du fournisseur (14 px gris), étiquettes « Keys » (3 lignes de clés avec nom, état et bouton « Test »), « Address » (champ), « Key usage order » (radio « First available · Round robin · Least used »), « Models » | Écran : retour « ‹ Providers » (102×32), titre, étiquette « Key » (1 clé, valeur masquée, note en français « Fournie au moteur — clé présente dans le .env du moteur »), « New key » champ, étiquette « Models » (« 46 models served by Hermes » + note) | TEXTE | L'application n'a ni description, ni « Address », ni « Key usage order ». Une note de l'application est en français dans une interface anglaise. |
| Providers | « Add provider or service » (écran) | Écran du même nom (contenu : NON MESURÉ ligne à ligne) | Écran : titre « Add provider or service », liste déroulante « Provider », lignes par type | — | Captures `providers-ecran-upload-<cote>-1440x900.png`. |

### 3.3 Tools & extensions

Captures : `tools-et-extensions-apercu-1440x900.png`, `tools-et-extensions-application-1440x900.png`, `tools-et-extensions-pli-<bloc>-<cote>-…`, `tools-et-extensions-ecran-<nom>-<cote>-…`.

| Entrée | Élément | Aperçu | Application | Nature | Remarque |
| --- | --- | --- | --- | --- | --- |
| Tools & extensions | Renvois en tête | 3 lignes de 44 px : « Image analysis — Hermes › Tool access », « Voice — dictation and read-aloud — Conversations › Voice », « Skills — Skills › Add a repository or server » (boutons) | Pli « What Hermes can do — 3 links » : « Web search — Hermes › Capabilities », « Image analysis — Hermes › Capabilities », « Skills — Skills » | CADRE | Autre découpage : lignes nues dans l'aperçu, bloc dépliable dans l'application ; « Voice » absent de l'application, « Web search » absent de l'aperçu. |
| Tools & extensions | Blocs | 3 plis : « MCP servers — 2 settings », « Plugins — 6 settings », « Hooks — 1 setting » | 4 plis : « Add — a repository or server », « MCP servers — 2 settings », « Plugins — 6 settings », « Hooks — 1 setting » | CADRE | L'application ajoute un pli « Add » ; l'aperçu range « Add a repository or server » dans un écran. |
| Tools & extensions | MCP servers | « First-turn wait for servers (s) — 1.5 » et « Servers connected at once (0 = unlimited) — 4 » : boutons − / + | « First-turn wait for servers (s) » et « Servers connected at once » : champ nombre (1.5, 4) | CONTRÔLE | Libellés raccourcis ; hauteur 48 au lieu de 44. |
| Tools & extensions | Plugins | « Update check every (hours, 0 = off) — 24 » ; « Apply updates without asking » interrupteur ; « Third-party plugins run — In the engine process » porte ; « Clone timeout (s) — 300 » ; « Load timeout (s, 0 = none) — 10 » ; « Plugin hook timeout (s, 0 = none) — 30 » | Mêmes 6 lignes ; champs nombre ; libellés sans la précision entre parenthèses ; descriptions sous les noms | CONTRÔLE | |
| Tools & extensions | Hooks | « Accept new hook commands without asking » interrupteur ; porte « Event hooks » | Mêmes deux lignes + description sous la première | IDENTIQUE | |
| Tools & extensions › Event hooks | Contenu | Écran : retour « ‹ Hooks » (81×32), titre « Event hooks », porte « Event — pre_tool_call », « No hook yet. », « Command » + « Add » | Dépli en place : description ; porte « pre_tool_call » ; « Command » + « Add » | CADRE | |
| Tools & extensions › Add a repository or server | Contenu | Écran « Repositories & servers » : retour « ‹ Hooks » (libellé de retour inattendu), « No repository or server yet — paste an address in the field above. », « Add » + champ | Dépli « Add — a repository or server » (contenu : NON MESURÉ) | CADRE | |

### 3.4 Conversations

Captures : `conversations-apercu-1440x900.png`, `conversations-application-1440x900.png`, `conversations-pli-<bloc>-apercu-…`, `conversations-ecran-<nom>-apercu-…`.

| Entrée | Élément | Aperçu | Application | Nature | Remarque |
| --- | --- | --- | --- | --- | --- |
| Conversations | Ligne « 2 settings changed » | Ligne 23 px « 2 settings changed » + « Restore » ; écran « Changed settings » | Aucune | ABSENT DE L'APPLICATION | Outil de maquette ; à ne pas reporter. |
| Conversations | Découpage | 9 plis fermés : « Working folder — None », « New conversations — Chat », « Composer — Web, mic, image, agents », « Voice — System voice », « During a turn — Queue », « Models & prompts — 3 favorites · 2 prompts », « Documents — Panel and preview on », « Usage statistics — 148 messages », « History — No automatic archiving » | 4 étiquettes et 5 lignes, à plat : « WORKING FOLDER » › « Working folder — To set (required) » ; « NEW CONVERSATIONS » › « Mode for new conversations » ; « HISTORY » › « Conversation order — Recent » ; « MODELS & PROMPTS » › « Mode instructions — Modes », « Complete presets — Presets » | CADRE | L'application ne replie rien et ne montre que 5 réglages. |
| Conversations | Working folder | Pli : « Folder location » champ ; « Folder rules (AGENTS.md) — Missing » ; « Create the rules file — Create » | Une ligne « Working folder — To set (required) » (porte, hauteur 61) | CADRE | |
| Conversations | New conversations | Pli : « Mode for new conversations — Chat » porte ; « Steps above the response » ; « Model for each step » ; « Project for the first conversation — Hermes projects » porte | Une ligne « Mode for new conversations » (hauteur 61) | ABSENT DE L'APPLICATION | Les 3 autres réglages ne sont pas rendus. |
| Conversations | Composer | Pli : Web button, Mic button, Image button, Agents button, Enter key (radio), Collapse long pasted text, Slash commands from the engine | **absent** | ABSENT DE L'APPLICATION | |
| Conversations | Voice | Pli : Read-aloud voice, Automatic read-aloud, Voice dictation, Wake word — Coming soon | **absent** | ABSENT DE L'APPLICATION | |
| Conversations | During a turn | Pli : Send during a turn (radio Queue · Interrupt · Redirect), Quick question, Background task | **absent** | ABSENT DE L'APPLICATION | |
| Conversations | Models & prompts | Pli : 3 portes « Favorite models — 3 pinned », « Prompt library — 2 prompts », « Presets — 3 presets » ; écrans dédiés | 2 lignes de renvoi : « Mode instructions — Modes », « Complete presets — Presets » | CADRE | |
| Conversations | Documents | Pli « Documents — Panel and preview on » | **absent** | ABSENT DE L'APPLICATION | |
| Conversations | Usage statistics | Pli « Usage statistics — 148 messages » | **absent** | ABSENT DE L'APPLICATION | |
| Conversations | History | Pli « History — No automatic archiving » | Une ligne « Conversation order — Recent » | CADRE | |

### 3.5 Presets

Captures : `presets-application-1440x900.png` ; aperçu : écran `conversations-ecran-presets-apercu-1440x900.png`.

| Entrée | Élément | Aperçu | Application | Nature | Remarque |
| --- | --- | --- | --- | --- | --- |
| Presets | Entrée du menu | **absente** (les presets vivent sous Conversations › Models & prompts) | Entrée « Presets » du menu | ABSENT DE L'APERÇU | |
| Presets | Contenu | Écran « Presets » (retour « ‹ Models & prompts », 3 presets ; contenu : NON MESURÉ ligne à ligne) | Titre « Presets » ; note ; étiquette « Your presets » ; aucune ligne ; texte « "Create" captures the current settings… » | CADRE | Aucun preset réel : liste vide. |

### 3.6 Modes

Captures : `modes-apercu-1440x900.png`, `modes-application-1440x900.png`, `modes-pli-<mode>-apercu-1440x900.png`.

| Entrée | Élément | Aperçu | Application | Nature | Remarque |
| --- | --- | --- | --- | --- | --- |
| Modes | Note d'en-tête | Aucune | 3 lignes « One card per mode, in picker order; voices and models, then the instructions — what the mode adds to each message… » | ABSENT DE L'APERÇU | |
| Modes | Découpage | 7 plis fermés de 44 px : « Chat — Main model », « Plan — Main model · Custom instructions », « Code — Main model · Custom instructions », « Compare — 2 voices », « Debate — 3 turns », « Council — 3 members », « Auto — 4 steps » | 7 **cartes ouvertes en permanence** : Chat, Plan, Code, Compare, Debate, Council, Auto ; titre 14 px graisse 700 + sous-titre 11 px gris (ex. « plain conversation — nothing added by default ») ; hauteur totale de la page : 5375 px | CADRE | Rien n'est replié dans l'application. |
| Modes | Mode model | « Mode model — Main model » porte | « Mode model » + description + liste déroulante « Main model » | CONTRÔLE | |
| Modes | Instructions | « Mode instructions » zone de texte (hauteur 90) | « Chat mode instructions » + description + zone de texte 504×86 + compteur « 0 / 4,000 » | TEXTE | Valeur du mode Plan en français dans l'application (contenu réel). |
| Modes | Compare | « Voice A — hermes-4-405b », « Voice B — hermes-4-70b », « Shared instructions » | « Voice A », « Voice B » + zone de texte | TEXTE | Valeurs : DONNÉE-D'EXEMPLE. |
| Modes | Debate | « Default turns — 3 » ; « Statement length (characters) — 2,000 » ; « Advisor angles » ; Skeptic, Pragmatist, Innovator, Judge ; « Voice instructions » | Mêmes réglages dans la carte | IDENTIQUE | |
| Modes | Council | « Default members — 3 » ; Member A, B, C ; Chair ; « Voice instructions » | Mêmes réglages dans la carte | IDENTIQUE | |
| Modes | Auto | « Preliminary debate » interrupteur ; « Retries after failure — 2 » ; Debate, Plan, Code, Test ; zone de texte par étape | Mêmes réglages dans la carte | IDENTIQUE | |

### 3.7 Appearance

Captures : `appearance-apercu-1440x900.png`, `appearance-application-1440x900.png`.

| Entrée | Élément | Aperçu | Application | Nature | Remarque |
| --- | --- | --- | --- | --- | --- |
| Appearance | « Theme » | Texte « Theme » (14 px) + groupe de boutons radio « System · Light · Dark » (179×32) | Ligne « Theme — System · Light · Dark » : barre à onglets (Dark actif), hauteur 57 | CONTRÔLE | Boutons radio vs barre à onglets. |
| Appearance | Étiquette « In the conversation » | Présente | Présente | IDENTIQUE | |
| Appearance | Interrupteurs | « Show reasoning », « Steps in the conversation », « Models in the steps », « Context gauge » ; lignes 44 px, nom 14 px graisse 400 | « Steps in the conversation », « Models in the steps », « Show reasoning », « Context gauge » ; lignes 45–46 px, nom 14 px graisse 500 | TAILLE-COULEUR | Ordre différent (Show reasoning en 1ʳᵉ dans l'aperçu, en 3ᵉ dans l'application). |
| Appearance | Étiquette « Columns » | Présente | Présente | IDENTIQUE | |
| Appearance | « Conversations column width » | Curseur (piste 56 px) ; valeur « 19 % » 14 px graisse 400 `#e9e8e6` | Curseur (piste 47 px) ; valeur « 19 % » 11 px graisse 600 `#f3813f` | TAILLE-COULEUR | |
| Appearance | « Conversations column hidden » | Interrupteur éteint | Interrupteur éteint | IDENTIQUE | |

### 3.8 General

Captures : `general-apercu-1440x900.png`, `general-application-1440x900.png`.

| Entrée | Élément | Aperçu | Application | Nature | Remarque |
| --- | --- | --- | --- | --- | --- |
| General | Étiquette « Notifications » | **absente** | Étiquette au-dessus de « End-of-response sound » | ABSENT DE L'APERÇU | |
| General | « End-of-response sound » | Interrupteur allumé | Interrupteur allumé | IDENTIQUE | |
| General | « Flash the tab title when a response ends » | Interrupteur allumé + note « Sound and flash play when Hermes Web is in the background. » | Interrupteur allumé + même note | IDENTIQUE | |
| General | Étiquette « Keyboard shortcuts » | Présente | Présente | IDENTIQUE | |
| General | Raccourcis | 3 lignes 44 px : « New conversation — Ctrl+Shift+O », « Open the command palette — Ctrl+K », « Close the open panel, else stop the response — Esc » | Mêmes 3 lignes (46 px), touches dans des capsules « kbd » | IDENTIQUE | |
| General | Nom de ligne | 14 px graisse 400 | 14 px graisse 500 | TAILLE-COULEUR | |

### 3.9 Data & Privacy

Captures : `data-privacy-apercu-1440x900.png`, `data-privacy-application-1440x900.png`, `data-privacy-documents-apercu-1440x900.png`, `data-privacy-exporter-ou-supprimer-apercu-1440x900.png`.

| Entrée | Élément | Aperçu | Application | Nature | Remarque |
| --- | --- | --- | --- | --- | --- |
| Data & Privacy | Note d'en-tête | Aucune | « Your data: the documents your conversations generate, grouped by project. Outdated versions can be cleaned up — every deletion can be undone for 7 seconds; pinn… » | ABSENT DE L'APERÇU | |
| Data & Privacy | « Privacy settings » | **absent** | Ligne « Privacy settings — Hermes › Privacy » (bouton de renvoi) | ABSENT DE L'APERÇU | |
| Data & Privacy | « Generated documents » | Ligne-porte « Inventory — No project — 3 documents · 38.8 KB » (44 px) vers un écran | Carte « Generated documents — 3 versions · 39 Ko in total · 0 recoverable by cleaning up » + note ; champ « Search files… » ; « Sort: size » (liste déroulante native) ; filtres « All », « HTML » ; ligne « No project — 3 documents · 39 Ko » + bouton « Clean up » | CADRE | L'aperçu ouvre un écran ; l'application montre une carte avec recherche, tri et filtres. |
| Data & Privacy | « Export or delete » | Ligne-porte vers l'écran « Export or delete » (liste déroulante de conversation, radio « Markdown · JSON · PDF », « Export… », « Delete… ») | **absent** | ABSENT DE L'APPLICATION | Aucun renvoi d'export trouvé dans l'entrée. |
| Data & Privacy | Unités | « 38.8 KB », « Nov 29, 2026 » | « 39 Ko » | TEXTE | |
| Data & Privacy | Contenu du projet | Écran « Generated documents » : 3 fichiers (nom, « v 1 », « from "…" », taille et date, bouton « Delete »), note « Clean up runs project by project; every deletion can be undone for 7 seconds. » | État non atteint : le dépli « No project » ne s'est pas ouvert au clic (contenu NON MESURÉ) | — | |

### 3.10 System

Captures : `system-apercu-1440x900.png`, `system-application-1440x900.png`.

| Entrée | Élément | Aperçu | Application | Nature | Remarque |
| --- | --- | --- | --- | --- | --- |
| System | Note d'en-tête | Aucune | « Two programs work for you : this app, and Hermes. Each one updates in one click, and tells you everything, live. » | ABSENT DE L'APERÇU | |
| System | Découpage | 2 plis fermés : « Application — Update available », « Last startup — All on · today at 09:10 » | Ligne « Application — Up to date — Last check : today at 03:01 PM. Your version is the latest. Check now » (hauteur 45) ; h2 « Application » ; texte « Hermes, the engine, updates from its own block : Settings › Hermes › Engine. » | CADRE | |
| System | « Last startup » | Pli | **absent** | ABSENT DE L'APPLICATION | |
| System | Ponctuation | « Last startup — All on » (pas de deux-points) | « Last check : today », « block : Settings » (espace avant les deux-points, à la française) | TEXTE | UI anglaise. |

---

## 4. Bilan

### 4.1 Compte par nature d'écart

| Nature d'écart | Lignes |
| --- | --- |
| CADRE | 35 |
| CONTRÔLE | 21 |
| TEXTE | 24 |
| TAILLE-COULEUR | 5 |
| ABSENT DE L'APPLICATION | 28 |
| ABSENT DE L'APERÇU | 18 |
| DONNÉE-D'EXEMPLE | 11 |
| IDENTIQUE | 56 |
| — (aperçu seul) | 4 |
| **Total** | **202** |

Détail par section : **1. Coquille à 1440×900** (29 lignes : identique 15, absent de l'application 5, cadre 4, absent de l'aperçu 3, taille-couleur 2) ; **Coquille à 390×844** (12 lignes : identique 5, cadre 4, contrôle 1, absent de l'application 1, absent de l'aperçu 1) ; **2.1 Au repos** (14 lignes : identique 6, donnée-d'exemple 5, cadre 2, absent de l'application 1) ; **2.2 Model** (13 lignes : texte 4, absent de l'application 2, donnée-d'exemple 2, absent de l'aperçu 2, contrôle 1, identique 1, cadre 1) ; **2.5 Capabilities** (14 lignes : texte 4, contrôle 4, absent de l'application 3, identique 1, donnée-d'exemple 1, cadre 1) ; **2.13 Hermes à 390×844** (8 lignes : cadre 2, identique 2, — (aperçu seul) 2, donnée-d'exemple 1, absent de l'application 1) ; **3.1 Skills** (13 lignes : identique 5, cadre 3, absent de l'aperçu 2, donnée-d'exemple 1, contrôle 1, texte 1) ; **3.2 Providers** (9 lignes : identique 3, absent de l'aperçu 2, cadre 1, donnée-d'exemple 1, texte 1, — (aperçu seul) 1) ; **3.4 Conversations** (11 lignes : absent de l'application 7, cadre 4) ; **3.6 Modes** (8 lignes : identique 3, texte 2, absent de l'aperçu 1, cadre 1, contrôle 1).

Lecture : une ligne porte **une** nature, la première nommée quand plusieurs conviennent ; les natures secondaires sont dans la colonne Remarque. « DONNÉE-D'EXEMPLE » n'est pas un défaut : l'aperçu montre des valeurs inventées. Les lignes « — (aperçu seul) » décrivent un élément aperçu sans équivalent mesuré côté application ; « NON MESURÉ » une ligne d'aperçu non ouverte. Les outils de maquette (note « Design preview », sélecteur d'état, « 2 settings changed ») sont comptés « ABSENT DE L'APPLICATION » mais ne sont pas à reporter.

### 4.2 Les 10 écarts les plus visibles

1. **Sous-écrans contre déplis en place** (Hermes entier) : l'aperçu ouvre un écran dédié par réglage (retour « ‹ Nom du pli », titre, étiquettes, Save) ; l'application déplie le contenu sous la ligne, sans titre ni retour.
2. **Skills et Providers en pleine largeur** : l'application passe le panneau de 860 à 1440 px et ajoute « ‹ Back » et un champ de recherche ; l'aperçu garde la carte de 860 px.
3. **Modes** : 7 plis fermés dans l'aperçu ; 7 cartes toujours ouvertes dans l'application (page de 5375 px).
4. **Conversations** : 9 plis dans l'aperçu ; 5 lignes à plat dans l'application (Composer, Voice, During a turn, Documents, Usage statistics absents).
5. **Capabilities** : portes vers un écran dans l'aperçu ; interrupteurs en place dans l'application ; « 4 on · 1 key missing » contre « 4 on ».
6. **Reasoning effort** : porte « Medium » dans l'aperçu ; barre à onglets « Off · Low · Medium · High · Max » dans l'application.
7. **Recherche du menu** : champ nu (fond et bordure transparents, 12.5 px) dans l'aperçu ; champ bordé et rempli (14 px, fond blanc 12 %, bordure blanche 40 %) dans l'application, focalisé à l'ouverture.
8. **À 390 px** : liste déroulante native de changement d'entrée et recherche conservée dans l'aperçu ; bandeau d'onglets horizontal avec barre de défilement et plus de recherche dans l'application.
9. **Descriptions sous les noms** : l'application en ajoute sous presque chaque ligne (lignes de 60 à 126 px) ; l'aperçu reste à 44 px et met la valeur à droite.
10. **Points du menu et ouverture** : points orange « action required » sur Skills, Providers, System et ouverture sur Hermes dans l'aperçu ; ni points ni suffixe, et ouverture sur General dans l'application.

### 4.3 Erreurs de console

- Aperçu (`http://127.0.0.1:81/parametres-apercu`) : `[]` — mesuré après Hermes, Skills, Providers, Tools & extensions, Conversations, Modes, Appearance, General, Data & Privacy, à 1440×900 et à 390×844.
- Application (`http://127.0.0.1:81/`, panneau ouvert) : `[]` — mesuré après chaque entrée, à 1440×900 et à 390×844.

### 4.4 Ce qui n'a pas pu être mesuré

- Fiche de skill de l'aperçu : détail des métadonnées et boutons (NON MESURÉ ligne à ligne).
- Écran « Skill catalog » (aperçu) et écran « Upload » (application) : contenu NON MESURÉ.
- Écran « Add provider or service » des deux côtés, section « Web chats » de l'aperçu : contenu NON MESURÉ ligne à ligne.
- Dépli « Add — a repository or server » (application) : contenu NON MESURÉ.
- Dépli « No project » de Data & Privacy (application) : état non atteint (le clic n'a pas déplié).
- Effet du bouton « Erase » (Hermes › Memory & context) : état non atteint (geste interdit).
- Lignes « Main model » et « Reasoning effort » de l'aperçu à 390×844 : NON MESURÉ (pli non ouvert à cette taille).
- Interlettrage du titre de l'aperçu, trait séparateur des plis fermés de l'application, position de la croix à 390 px : NON MESURÉ.
