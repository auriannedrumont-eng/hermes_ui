# Composants shadcn du menu Paramètres — décisions (08/12/2026)

Source : trois relevés en lecture seule — inventaire des 21 primitives installées et de leur API réelle,
catalogue officiel ui.shadcn.com (66 composants, lus le 08/12), traduction des 10 sections et des 8 blocs de
Hermes en piles de composants. Ce fichier **remplace** les lignes contradictoires de `COMPOSANTS.md` (§E) ;
le reste de `COMPOSANTS.md` tient.

## 1. La pile commune

```
Sheet (le volet)
└─ ScrollArea (le corps qui défile)
   ├─ EntryHeader (h1 + une phrase)
   ├─ Command inline (recherche du rail, sans Dialog)
   ├─ Accordion type=single collapsible (les plis de section, exclusifs)
   │  └─ AccordionTrigger : titre + Badge d'état à droite
   │     └─ AccordionContent
   │        ├─ Item  (une ligne de réglage : média, titre, description, actions)
   │        ├─ Field (une ligne de formulaire : libellé, description, erreur)
   │        ├─ Separator + libellé (une famille)
   │        └─ Card  (un écran sur place : Header / Content / Footer)
   └─ PendingFoot (N en attente — Appliquer)
```

Deux niveaux de pli, deux composants, jamais l'inverse : **Accordion** pour les plis de section (exclusifs),
**Collapsible** pour le pli « Avancé » imbriqué.

## 2. Table transversale : type de contrôle → composant

| Type | Composant | Remarque |
|---|---|---|
| interrupteur on/off | Switch | état lu sur la forme, jamais par la couleur seule |
| 2 à 5 choix exclusifs en ligne | **ToggleGroup** | remplace le `Segmented` maison monté sur Tabs |
| liste fermée | Select | un seul type de menu déroulant dans tout le volet |
| liste longue ou cherchable | Combobox = Popover + Command | déjà installés, rien à ajouter |
| nombre borné pas à pas | Stepper local (Button + Input) | 1–10, 1–3, délais |
| valeur continue | Slider + valeur en texte | le curseur ne montre pas sa valeur tout seul |
| texte court | Field + Input | htmlFor systématique |
| texte long + compteur | Field + Textarea + compteur | consignes, mémoire, consignes de mode |
| secret | Field + Input password + Input Group (Afficher/Coller/Tester) | `SecretField` |
| champ + bouton soudés | **Input Group** + InputGroupButton | ajouter une clé, un service, une source |
| code à chiffres | **Input OTP** | coffre, code de connexion par compte |
| choix indépendants | Checkbox | seulement les jours d'une tâche |
| choix exclusif vertical | **RadioGroup** | 4 formats d'export, niveau de verbosité en formulaire |
| ligne de réglage | **Item** + ItemMedia/ItemContent(+Title/Description)/ItemActions | remplace 6 implémentations locales |
| ligne de formulaire | **Field** + FieldLabel/FieldDescription/FieldError | remplace Label+Input+`<p>` à la main |
| état | Badge (secondary/outline/destructive) = StateBadge | 3 mots : au redémarrage, prochaine session, rien |
| erreur avec reprise | **Alert** destructive + Button Réessayer | une Alert seule ne rend pas la main |
| liste ou recherche vide | **Empty** + action unique | « Rien ne correspond à … » |
| chargement | Skeleton | jamais de spinner central |
| chargement court sur un bouton | **Spinner** | « Vérification… » |
| tableau | **Table** | tarifs, raccourcis, sauvegardes, documents, tâches, mises à jour |
| touches | **Kbd** + KbdGroup | raccourcis |
| journal long | **ScrollArea** + LogViewer local | plus « optionnel » |
| recherche du rail | Command inline + CommandEmpty | pas CommandDialog |
| écran sur place | **Card** + Header/Content/Footer | 29 écrans, jamais de modale |
| renvoi vers une autre section | Button variant=link + ArrowUpRight + Badge | le signe « ↗ » |
| confirmation destructive | AlertDialog (installé) | la seule garde |
| retour annulable | Toast avec action | suppression annulable 7 s |

## 3. Les décisions qui tranchent les contradictions

1. **Table : oui.** §E la recommandait pour les tarifs et §D disait « tableaux génériques : aucun besoin ».
   Le menu a six tableaux (tarifs, raccourcis, sauvegardes, documents, tâches, mises à jour) et zéro `<th>`
   aujourd'hui : Table est retenu.
2. **ToggleGroup remplace le Segmented maison.** `shared/segmented.tsx` est monté sur `Tabs` : un groupe de
   réglages avec un rôle de navigation. Un geste, deux composants, une sémantique fausse. L'API value/onChange
   se transpose directement ; `data-[state=on]` remplace `data-[state=active]`.
3. **Accordion pour les plis de section, Collapsible pour le pli imbriqué.** §A disait Collapsible, §E
   Accordion : les deux sont vrais, à deux niveaux différents.
4. **Empty remplace EmptyState ; Alert + Button remplace ErrorState.** Installer Alert ne suffit pas : une
   erreur doit offrir une sortie.
5. **Un seul type de menu déroulant : Select.** Native Select n'est pas installé (deux vocabulaires sinon).
6. **Checkbox seulement pour les jours d'une tâche.** Les trois notifications restent des interrupteurs
   (HIG : effet immédiat ; une case dirait « Enregistrer »).
7. **Hover Card : non.** Le survol n'ouvre pas un écran ; c'est une porte nommée ou rien.
8. **Card n'est pas « à l'occasion » : c'est le patron des 29 écrans** (titre, contenu, pied).
9. **Pas de nouveau système de toast.** Le « toast » du catalogue 2026 est un autre composant (Base UI) ;
   `sonner` n'est plus au registre (404). On garde le toast Radix de l'app et on ne migre pas.
10. **Resizable est mort** (installé, importé nulle part) : à retirer.
11. **Pas de CommandDialog pour la recherche** : la recherche vit dans le rail, en Command inline.
12. **Pagination** pour les deux listes longues (catalogue, 53 skills installés) ; pas pour les listes courtes.
13. **Calendar** seulement quand une tâche planifiée choisit une date (« à », jour précis) — pas au premier lot.
14. **Input OTP** pour le coffre et le code de connexion par compte (deux usages réels, pas zéro).

## 4. À installer (19)

```
pnpm dlx shadcn@latest add accordion alert avatar card checkbox empty field item
pnpm dlx shadcn@latest add input-group input-otp kbd pagination progress radio-group
pnpm dlx shadcn@latest add scroll-area separator spinner table toggle-group
```
(`Combobox` ne s'installe pas : Popover + Command sont là. `calendrier` plus tard. Réservé : `calendar`.)

## 5. Les 10 sections et les 8 blocs — piles retenues

Format : composant — rôle — ce qu'il remplace dans la maquette.

### Hermes (entrée)
- Sheet (volet) — .sheet
- EntryHeader — h1 + accroche
- Accordion single collapsible — les 8 plis fermés (P1)
- Badge outline dans le Trigger — le résumé d'état (.val-fold)
- StateBadge (Badge) — au redémarrage / prochaine session (.pastille)
- Command inline + CommandEmpty — la recherche du rail (aujourd'hui inerte)
- PendingFoot — le pied d'attente (.pane-foot)
- Badge du rail (RailDot) — clé refusée, mise à jour

### Hermes › Model
- Item size=sm ×3 — modèle, effort, coût
- Combobox (Popover + Command) — le modèle ; valeur + porte « Choisir » s'il n'y en a qu'un (P8)
- ToggleGroup — effort (5 crans)
- Table + Badge — tarifs (0 `<th>` aujourd'hui)
- Item + Button link + ChevronRight ×4 — les quatre portes
- Card + Header/Content/Footer ×4 — les quatre écrans
- Field + Slider / Stepper / Input — température, plafond, graine
- Collapsible — pli Avancé (9 réglages, 34 lignes expertes au total)
- Button link + ArrowUpRight — « Fournisseurs et clés ↗ »

### Hermes › Instructions
- Field + Textarea + compteur — consignes
- CardFooter — Effacer (outline) + Enregistrer (plein, seulement si modifié)
- Item + Button link Modifier — personnalité
- Card + Field + Textarea — écran de la personnalité
- Item + Button link + ArrowUpRight — « Dossier de travail ↗ »

### Hermes › Memory & context
- Field + Textarea — mémoire
- Item + Switch + Badge — apprentissage automatique
- Item + monospace — fenêtre du modèle (lecture)
- Item + Slider + valeur — seuil du résumé
- Empty — mémoire vide, aucune action
- Alert + Réessayer — moteur muet

### Hermes › Capabilities
- Item ×2 — recherche web, analyse d'images
- Button link + ArrowUpRight ×3 — Tavily, Navigateur, Approbation
- Separator + libellé — les 5 familles
- Item + Switch ×30 — les toolsets
- Input Group (Search) — filtre local
- Skeleton / Alert + Réessayer / Empty — chargement, indisponible, vide

### Hermes › Permissions
- Item + ToggleGroup 2 + Badge — approbation Demander/Auto
- Item + Badge — demandes dans le fil
- Item + Button link > Card — règles et blocs
- RuleEditor (ItemGroup + Item + Input Group) — autorisées / refusées / sites / secrets
- CheckpointList (Table + Empty + AlertDialog) — points de retour
- VaultPanel (Card + Input OTP + Badge) — coffre

### Hermes › Automation
- Item + Badge + Button link « Gérer les tâches planifiées » — nom complet (P7)
- CronList (Card + Table + Empty) — tâches
- CronForm (Field + Input + RadioGroup + Checkbox + CardFooter) — créer
- GoalForm (Field + Textarea + Stepper) — objectif
- Item + Combobox — fuseau

### Hermes › Profiles
- Item + Avatar + Badge — profils
- ItemActions — basculer, cloner, renommer, supprimer
- AlertDialog — suppression
- ArchivePicker (Input Group + Alert) — restaurer
- ItemGroup + Empty — sessions Codex / Claude Code
- Button outline — exporter (jamais pleine largeur)

### Hermes › Engine
- Item + StateBadge + Button outline — version, vérifier
- Item + monospace — connexion
- LogViewer (ScrollArea + lignes mono + ToggleGroup + Button Copier) — étapes
- Progress + FilLive — mise à jour
- Item + Button + Badge — diagnostic
- Collapsible + LimitForm — Avancé (8)
- Alert + Button Démarrer — moteur éteint, seule maison de l'action (P13)

### Skills
- Item + Badge + Button link Détails — compte ; Collapsible — les 10 catégories (repliées)
- SkillList (Card + Input Group + Item + Switch + Pagination) — installés
- CatalogBrowser (Card + Item + Badge + Button + Pagination + Empty/Alert) — catalogue
- SkillCreate (Card + ToggleGroup 3 + Field + CardFooter)
- Item + Badge + Button outline — mises à jour ; Table — skill/version
- Item + Button link — maintenance ; SourceList (ItemGroup + Input Group + Empty)
- Collapsible + Field — Avancé (4)

### Connectors
- Input Group (Input + Button) — ajouter
- ItemGroup + Item + Badge + Button link « Gérer <nom> » — la liste (plus de « ⋯ »)
- Card + Field + Select — options (version épinglée)
- SecretField (Field + Input password + Input Group) — clé d'un serveur
- Item + Badge + Button link — hooks ; Empty — vide
- Item + Button outline — appliquer maintenant
- Collapsible + Field — Avancé (5)

### Providers
- Card + Item d'en-tête + Badge — carte fournisseur
- Item + clé masquée + Button link Tester + Button destructive — clés
- SecretField + Combobox — ajouter une clé
- ItemGroup + Item + Badge — services, chats du web, navigateur
- Button outline — ouvrir le navigateur
- OAuthCard (Card + Input OTP + Spinner + Alert) — connexion par compte
- Item + Button link > Card + Input Group — modèles sur la machine

### Conversations
- h2 + ItemGroup + ItemSeparator — les 6 groupes (D32)
- Item + Switch — affichage, collages, commandes, questions en marge
- Item + ToggleGroup 2 / 3 — Entrée ; envoi pendant un tour
- Item + Combobox + Switch — voix de lecture
- Item + Button link > Card + ItemGroup — modèles favoris
- Item + Card + Input Group + Empty — presets (bibliothèque du moteur, P5)
- Field + Input Group (chemin + Parcourir) — dossier de travail
- Item + Select + Switch — archivage
- Item + ToggleGroup 7j/30j + Card + Table — statistiques
- Button link + ArrowUpRight — documents, prix

### Modes
- Item + Combobox — mode de départ
- Accordion single + 7 Item — les 7 modes
- Badge dans le Trigger — état du mode
- Field + Combobox (ou valeur + Choisir) — modèle du mode (P8)
- Stepper — tours, longueur, membres
- Field + Textarea + compteur — consigne du mode

### Appearance
- Item + ToggleGroup 3 — thème
- Item + Slider + valeur — largeur ; Item + Select — police
- Item + Switch — 6 interrupteurs
- Aucun CardFooter : effet immédiat, donc pas d'Enregistrer (HIG)

### General
- Item + Badge — langue (valeur, pas sélecteur)
- Item + Switch — démarrage, son, clignotement, alertes
- Table + Kbd + KbdGroup — raccourcis
- Item + Badge + Button link ; Button link + ArrowUpRight — essai ; langue des réponses → Instructions

### Data & Privacy
- Collapsible + Item — documents repliés (P43)
- Card + Table + ToggleGroup + ScrollArea — gestionnaire
- Empty + Button — aucun document
- Item + Button outline/destructive + AlertDialog — exporter, supprimer
- Item + Button link > Card — préférences de l'application
- Item + Badge + Button link > Card — liens publics
- Item + Switch + Button link + ArrowUpRight ; Toast + action — partage, annulation 7 s

### System
- Card + Header/Content/Footer + Badge — carte de mise à jour
- Progress + FilLive — en cours
- Button default — une seule action principale
- Item + Button outline Revenir + AlertDialog — version d'avant
- Item + monospace + Button link + ArrowUpRight — documents → Data
- Item + Button link Voir > Card — historique
- Item + Select — vérification auto ; Collapsible + SanteCard — dernier démarrage
- Alert + Réessayer — service en erreur

## 6. Écartés, et pourquoi (les 66 ont été vus)

| Composant | Pourquoi non |
|---|---|
| Attachment, Bubble, Message, Message Scroller, Marker, Trace, Questionnaire | composants de fil de conversation, pas de menu |
| Carousel, Aspect Ratio, Chart | aucun usage dans des réglages (Chart seulement si une page de consommation arrive) |
| Breadcrumb, Menubar, Navigation Menu, Sidebar | l'app a sa navigation ; le rail du volet la remplace |
| Context Menu, Dropdown Menu | décision : actions en ligne, pas de menu « ⋯ » |
| Direction | réglage global d'application, pas une entrée |
| Drawer, Dialog (pour un écran) | pas de modale : les écrans s'ouvrent sur place en Card |
| Hover Card | le survol n'ouvre pas un écran |
| Resizable | installé et jamais monté ; à retirer |
| Sonner / nouveau Toast | un seul système de toast : celui de l'app |
| Native Select | un seul type de menu déroulant (Select) |
| Tabs (comme segmenté) | mauvais rôle : ToggleGroup le remplace |
| Toggle (seul) | ToggleGroup couvre le segmenté ; un Toggle isolé n'a pas d'usage |
| Data Table (TanStack) | aucun tableau triable/filtrable de cette taille ; Table suffit |
| Button Group | Pagination couvre précédent/suivant |
| Code Block, Typography | hors menu (diagnostic copié = bouton, pas de bloc) |
| Label (seul) | remplacé par Field |
| Collapsible (pour un pli de section) | Accordion pour les sections, Collapsible pour l'imbriqué |
| Calendar / Date Picker | plus tard, quand une tâche choisit un jour précis |
| Avatar | **retenu** finalement (profils) — voir install list |
| Input OTP | **retenu** (coffre, connexion) |

## 7. Ce qui reste à faire

1. ~~Installer les 19 composants~~ **fait le 08/12** : 20 fichiers écrits depuis le registre `new-york-v4`
   (le CLI `shadcn` échoue sur `bun add`, bun absent) ; `radix-ui` et `input-otp` ajoutés ; `button.tsx`,
   `input.tsx`, `label.tsx`, `textarea.tsx` **non écrasés** (variante maison `primary` préservée) ; typecheck
   vert ; commit (213).
   Page d'aperçu réelle : `src/app/parametres-apercu/page.tsx` → `http://127.0.0.1:81/parametres-apercu`.
   Elle rend l'entrée Hermes avec la pile : 8 plis `Accordion` fermés, résumés à droite, un seul ouvert,
   lignes `Item` à 62 px, tableau des tarifs avec en-têtes, interrupteurs nommés, renvois « ↗ ».
   Mesuré : déclencheur 14 px/600, titre de ligne 13,5 px/500, un seul pli ouvert, aucun débordement
   horizontal.
2. Écrire les composants locaux qui assemblent : `SettingRow` (Item), `StateBadge` (Badge), `SecretField`,
   `AddRow` (Input Group), `RailSearch` (Command), `SettingFold` (Accordion), `ScreenShell` (Card),
   `EmptyState` (Empty), `ErrorState` (Alert + Button), `PendingFoot`, `LogViewer`.
3. Dessiner les 10 sections dans cet ordre : Hermes (8 plis), puis Skills, Connectors, Providers, puis les
   cinq entrées de l'application.
4. Les quatre états (moteur éteint, vide, erreur, premier démarrage) et les deux états d'un renvoi.

Aucun de ces points n'est fait. Ce fichier est une décision de composants, pas un dessin.
