# Composants du menu Paramètres — réutiliser, promouvoir, créer (07/12/2026)

Références chargées : skill `impeccable` (mode Operate : la familiarité est une feature, un seul vocabulaire de
contrôles, chaque état dessiné, pas de modale en premier réflexe, squelettes plutôt que spinners, vides qui
apprennent) ; Apple HIG « Settings » (des réglages par défaut qui conviennent au plus grand nombre, le MOINS de
réglages possible, un accès attendu, ne pas demander ce qu'on peut détecter, ne pas dupliquer les réglages
système, les options propres à une tâche restent DANS la tâche, mémoriser le dernier volet).
`impeccable context` : pas de PRODUCT.md ni DESIGN.md ; l'implémentation existante fait autorité (extension, pas
refonte visuelle) ; détecteur à lancer une fois l'interface modifiée (`impeccable detect --json --changed`).

## Règles qui lient les passes A, B, C

0. **Pas de doublons de features avec le moteur** (décision de l'utilisatrice, 07/12) : si Hermes possède déjà une feature, c'est lui qui la gère ; l'app s'y raccorde (contrat ou config) au lieu d'avoir sa copie. Seule exception : ce qu'une mise à jour du moteur écraserait (un fichier dans le dossier du moteur) — là, l'app garde sa copie dans `data\`. Application : la mémoire, le résumé automatique et le prompt par conversation deviennent ceux du moteur (cartes Memory, Auto-summary et Presets = fenêtres sur `memory.*`, `compression.*` / `session.compress`, `config.set prompt`) ; les permissions passent par `approvals.mode` ; le modèle par `session.create model` / `config.set model` ; le coût par réponse par les tarifs du moteur (`model_overrides`). Les clés client de l'app (`hermes.memory.*`, `hermes.compaction.*`, `hermes.permissions.mode`, `hermes.model.provider`, `hermes.expert.*`) deviennent des ponts vers ces surfaces, ou disparaissent.
1. Un seul vocabulaire de contrôle : interrupteur = on/off ; segmenté = 2 à 5 choix ; sélecteur = liste ; curseur = valeur ; champ + bouton = ajouter ; pli = détail d'un réglage ; dialogue = confirmation destructive ou choix de fichier, jamais un écran entier.
2. Chaque composant nouveau est dessiné avec ses sept états : repos, survol, focus, actif, désactivé, chargement (squelette), erreur (Réessayer) — plus « vide » pour les listes.
3. Les options propres à une tâche restent dans la tâche (bouton Web, micro, permissions, sélecteur de modèle dans la barre d'envoi) ; le menu n'en garde que la VALEUR PAR DÉFAUT.
4. Défauts qui conviennent : thème « système » ; « Réduire les animations » suit d'abord la préférence du système (`prefers-reduced-motion`) ; police « Système » par défaut.
5. Accès attendu : Ctrl+, ouvre les Paramètres (à ajouter à la palette) ; le volet rouvre sur la dernière entrée vue (à ajouter).
6. Les plis « avancé » sont fermés par défaut ; rien d'expert n'est visible sans ouvrir.
7. Surcouche hors conteneur : tout menu flottant passe par un portail (shadcn), jamais positionné dans le volet défilant.

Règles HIG « composants » (Apple, versions Markdown, lues le 07/12) :
- **Pop-up button** (notre sélecteur) : liste plate d'options exclusives ; une sélection par défaut utile ; le libellé du bouton annonce ce qu'on choisit ; une option « Personnalisé » quand un cas rare existe.
- **Disclosure controls** (nos plis) : cacher le détail jusqu'à ce qu'il soit pertinent ; ce qu'on utilise le plus en haut ; un libellé qui dit ce qui se déplie ; jamais plus d'un bouton de dépliage par vue (nos plis sont des triangles de liste, pas des boutons).
- **Text fields** (nos champs) : un indice dans le champ ET un libellé séparé ; champ sécurisé pour toute donnée sensible ; taille du champ proportionnée au texte attendu ; champs empilés, espacement régulier, ordre de tabulation logique ; validation au moment qui a du sens ; format numérique pour les nombres.
- **Layout** : ordre par importance ; alignement et indentation pour la hiérarchie ; regrouper ce qui se rapporte ; divulgation progressive ; distinguer les contrôles du contenu ; adapter la disposition aux tailles (structurale, pas fluide).
- **Toggles** (interrupteurs) : voir la page Toggles — un interrupteur est pour un effet IMMÉDIAT ; si un bouton « Enregistrer » est nécessaire, ce n'est pas un interrupteur.

## A. Réutilisables tels quels

| Composant | Fichier | Usage dans le menu |
|---|---|---|
| Sheet | ui/sheet.tsx | le volet (860 px, plein écran < 1100) |
| Button (primary / quiet / outline / destructive) | ui/button.tsx | actions |
| Switch | ui/switch.tsx | interrupteurs |
| Segmented | shared/segmented.tsx | effort, Demander/Auto, stratégie |
| Select | ui/select.tsx | modèle, mode, langue, police |
| Slider | ui/slider.tsx | seuil du résumé, largeur de colonne |
| Input, Textarea, Label | ui/* | formulaires |
| Popover, Tooltip, DropdownMenu | ui/* | info-bulles (InfoTip), menus d'options |
| Dialog, AlertDialog | ui/* | confirmations, choix de fichier |
| Collapsible | ui/collapsible.tsx | base des plis (à habiller en `SettingFold`) |
| Skeleton | ui/skeleton.tsx | chargement |
| Toast, Toaster | ui/* | retours « service n'a pas répondu (8 s) » |
| Pastille (ok / warn / err / off / busy) | settings/bits.tsx | états |
| AddLine (champ + bouton) | settings/bits.tsx | ajouter une clé, un service, un preset |
| ConfirmDestructiveDialog | shared/confirm-destructive-dialog.tsx | supprimer, restaurer, retour arrière |
| ModelChoiceList | shared/model-choice-list.tsx | choisir un modèle (auxiliaires, délégués, par mode) |
| InfoTip | shared/info-tip.tsx | « pris en compte au redémarrage » |
| attach-disk-dialog | chat/attach-disk-dialog.tsx | choix d'un dossier de travail (barre chemin, mkdir) |
| FilLive (jalons) + fil-live.tsx | settings/fil-live.tsx | étapes du moteur, mise à jour |
| SanteCard (prérequis ✓/✗) | settings/sante-card.tsx | état du moteur, de la connexion |
| context-gauge (popover de composition) | chat/context-gauge.tsx | « Fenêtre du modèle » |
| usage-row | chat/usage-row.tsx | coût sous chaque réponse |
| version-popover | chat/version-popover.tsx | restaurer / télécharger |
| debug-bridge (copier le diagnostic) | chat/debug-bridge.tsx | partage de diagnostic |
| command (palette) | ui/command.tsx | recherche d'un réglage dans le rail |

## B. À promouvoir (existent en local, à généraliser dans `components/shared/`)

| Composant | Aujourd'hui | Promotion |
|---|---|---|
| SettingRow | settings/interface-section.tsx (le GeneralPane y vit depuis le lot 2 du report, 425) | shared : libellé + description + emplacement contrôle + **emplacement badge d'état** |
| Stepper | settings/modes-section.tsx | shared : valeur ± (tours, membres, reprises) |
| PromptCard (zone + compteur + Réinitialiser) | settings/modes-section.tsx | shared `TextEditor` : SOUL.md, AGENTS.md, consignes, règles |
| Carte d'extension (icône, titre, sous-titre, pastille, interrupteur, actions) | settings/extensions-section.tsx:224 | shared `ItemRow` : skills, toolsets, connecteurs, profils, clés |
| Table des tarifs (sélecteur + entrée/sortie + Ajouter + liste) | settings/models-section.tsx:177 | shared `RateTable` |
| Formule « ajouter une clé » | settings/providers-section.tsx:522 | shared `SecretField` : clé, token, mot de passe (masqué, coller, tester) |
| 9 états vides disparates | presets, profils, extensions, fournisseurs, tarifs, inventaire, historique, versions, accueil | shared `EmptyState` : une phrase, UNE action |
| 3 états erreur disparates (+Réessayer) | stockage, modes, tarifs | shared `ErrorState` : le problème, la sortie |
| Point d'état du rail | settings/settings-panel.tsx:309-323 | shared `RailDot` (agrégé par entrée : clé refusée, mise à jour) |

## C. À créer

| Composant | Rôle | États clés | Où |
|---|---|---|---|
| RailGroup | étiquette de famille (« Ajouts », « Application »), 11 px, disparaît < 1100 px | — | rail |
| RailSearch | recherche d'un réglage, ouvre le pli qui contient la correspondance | vide (« Rien ne correspond à ») | rail |
| EntryHeader | titre d'entrée + une ligne d'accroche | — | chaque entrée |
| SettingFold | pli fermé : titre, état en résumé, contenu | ouvert / fermé / chargement | Hermes (8), avancé |
| StateBadge | « au redémarrage » (avertissement), « immédiat » (neutre) | — | lignes portées par la config |
| PendingFoot | « N en attente — appliqué au redémarrage » (existe au pied, à formaliser) | 0 / N | pied du volet |
| ToolsetList | Capabilities : chaque toolset du moteur, un interrupteur | vide (moteur éteint), erreur RPC | Hermes › Capabilities |
| LimitForm | bornes numériques (délégués 1–10, profondeur 1–3, délais) | erreur de clamp | Hermes › Model, Engine avancé |
| RuleEditor | listes autorisées / refusées / sites / secrets + ajout | vide (« par défaut ») | Hermes › Permissions |
| CheckpointList | sauvegardes (date, taille), restaurer avec confirmation | vide (« aucun snapshot ») | Hermes › Permissions |
| VaultPanel | sources, entrées masquées, verrouiller / déverrouiller, carte de code | verrouillé, code requis | Hermes › Permissions |
| CronList + CronForm | tâches (schedule, pause, historique) ; création (tous les / à, heure) | vide (« 0 tâche ») | Hermes › Automation |
| GoalForm | objectif / rappel : texte, limite de tours | erreur session | Hermes › Automation |
| EngineProfileList | profils du moteur (actif, créer, cloner, basculer) | vide, erreur | Hermes › Profiles |
| ArchivePicker | fichier d'archive à restaurer ; export | erreur fichier | Hermes › Profiles |
| ForeignSessionList | sessions Claude Code / Codex : liste, aperçu, importer | vide (« rien trouvé ») | Hermes › Profiles |
| LogViewer | étapes complètes : lignes, filtre, copier, partager pour diagnostic | vide, hors ligne | Hermes › Engine |
| SkillList | installés : recherche, activer / désactiver | vide, erreur 5024 | Ajouts › Skills |
| CatalogBrowser | catalogue : pages, fiche, installer avec contrôle de sécurité | vide, erreur moteur | Ajouts › Skills |
| SkillCreateDialog | trois sources : dossier, page, conversation | erreur | Ajouts › Skills |
| SourceList | dossiers externes et paquets de skills | vide | Ajouts › Skills |
| OAuthCard | connexion par compte en cours : fournisseur, lien, code, annuler | en cours, refusé, expiré | Ajouts › Providers, Connectors |
| OnboardingPanel | premier démarrage : choisir → clé → tester (3 pas) | vide, clé refusée | Ajouts › Providers |
| UsageStats | sessions et messages par jour, coût sur 7 / 30 j | vide, hors ligne | Conversations › History |
| ShortcutList | raccourcis fixes (touche → action) | — | General |
| PendingRequestCard | carte dans le FIL : approuver / refuser ; question 1–5 ; mot de passe ; code | en attente, expiré, répondu | chat (Permissions) |

Total : 26 réutilisables · 10 promotions · 26 créations — dont 12 deviennent « composant shadcn à installer + habillage aux tokens de l'app » (voir E).

## E. Catalogue shadcn/ui — parcouru le 07/12 (ui.shadcn.com/docs/components, ~70 composants)

Projet : `components.json` style new-york, baseColor neutral, cssVariables, icônes Lucide, Tailwind v4. Installés : 21 (alert-dialog, badge, button, collapsible, command, dialog, dropdown-menu, input, label, popover, resizable, select, sheet, skeleton, slider, switch, tabs, textarea, toast, toaster, tooltip). Installation à la mise en œuvre par `pnpm dlx shadcn@latest add <noms>` (fichiers dans `src/components/ui/` + dépendances Radix bornées), jamais à la main.

| Besoin du menu | Composant shadcn | Remplace / sert à | Quand |
|---|---|---|---|
| Pli fermé, un seul ouvert par entrée | **Accordion** (type single, collapsible) | SettingFold (au lieu de Collapsible + CSS) | passe A |
| Ligne de liste : icône, titre, description, état, actions | **Item** | ItemRow (skills, toolsets, connecteurs, profils, clés) | passe A |
| Ligne de formulaire : libellé, description, contrôle, erreur | **Field** | SettingRow en mode formulaire (CronForm, GoalForm, LimitForm) | passe B |
| État vide qui apprend | **Empty** | EmptyState | passe A |
| État erreur avec Réessayer | **Alert** (destructive) | ErrorState | passe A |
| Barre de progression (mise à jour) | **Progress** | trait sous l'entrée « mise à jour », carte moteur | passe B |
| Tableaux : tarifs, raccourcis, points de retour | **Table** | RateTable, ShortcutList, CheckpointList | passe B |
| Touches de raccourci | **Kbd** | ShortcutList | passe B |
| Codes à chiffres (coffre, connexion par code) | **Input OTP** | VaultPanel, OAuthCard | passe B |
| Champ + bouton soudés | **Input Group** | AddLine | passe A |
| Choix indépendants / exclusifs | **Checkbox**, **Radio Group** | notifications (3 cases), jours d'une tâche | passe B |
| Chargement en ligne (bouton) | **Spinner** | boutons « Recherche… », « Vérification… » | passe B |
| Sélecteur léger en formulaire | **Native Select** | formulaires simples | passe B |
| Sélecteur avec recherche | **Combobox** (Command + Popover, déjà installés) | choix d'un modèle, d'un skill | passe B |
| Choix de date | **Calendar**, **Date Picker** | tâche planifiée ponctuelle | passe B |
| Aperçu avant installation | **Hover Card** | fiche d'un skill, d'un connecteur | passe B |
| Pages du catalogue | **Pagination** | CatalogBrowser | passe B |
| Avatars de profils | **Avatar** | EngineProfileList | passe B |
| Cartes | **Card** | unifier les cartes du volet (la carte moteur a les siennes) | à l'occasion |
| Défilement stylé | **Scroll Area** | le volet (optionnel : l'app utilise overflow-y auto) | optionnel |
| Réglages sur mobile en tiroir | **Drawer** (vaul) | alternative au Sheet plein écran < 1100 px | optionnel |
| Questions 1 à 5 du moteur | **Questionnaire** (nouveau) | carte de clarification dans le fil — à évaluer | mise en œuvre |
| Séparateurs | **Separator** | entre groupes (l'app utilise des filets border-b) | à l'occasion |

Sans usage ici : Aspect Ratio, Attachment, Bubble, Message, Message Scroller, Trace, Marker, Direction, Typography, Breadcrumb, Carousel, Navigation Menu, Menubar, Context Menu (actions en ligne conservées), Sidebar (l'app a la sienne), Toggle / Toggle Group (l'app a son Segmented), Sonner (l'app a Toast).

Révision du décompte : sur les 26 créations, 12 sont un composant shadcn à installer puis habiller (SettingFold = Accordion, ItemRow = Item, lignes de formulaire = Field, EmptyState = Empty, ErrorState = Alert, RateTable / ShortcutList / CheckpointList = Table, Kbd, Input OTP, Input Group, Spinner, Pagination) ; 14 restent à écrire (RailGroup, RailSearch, EntryHeader, StateBadge, PendingFoot, RuleEditor, VaultPanel, CronForm, GoalForm, EngineProfileList, ArchivePicker, ForeignSessionList, LogViewer, OnboardingPanel, UsageStats, PendingRequestCard — certains assemblent les précédents).

## D. Hors liste, exprès

Menus flottants « ⋯ » (l'app garde les actions en ligne, décision de la maquette retenue), modale par écran
(les 36 écrans vivent en plis ou cartes dans la même page), tableaux génériques (aucun besoin), spinner central
(squelettes), boutons pleine largeur (refusés par l'utilisatrice, F-62).

## F. Remplacé le 08/12/2026 par `COMPOSANTS-SHADCN.md`

Trois relevés en lecture seule (inventaire des 21 primitives installées, catalogue ui.shadcn.com à 66
composants, traduction des 10 sections et 8 blocs de Hermes) ont tranché les contradictions de ce fichier :

- §D « tableaux génériques : aucun besoin » : **faux** — six tableaux réels (tarifs, raccourcis, sauvegardes,
  documents, tâches, mises à jour), zéro `<th>` aujourd'hui. `Table` est retenu.
- §D « modale par écran » : tenu. Les écrans sont des `Card` sur place.
- §D « menus ⋯ » : tenu (pas de `DropdownMenu` de ligne).
- §E « Toggle Group sans usage » : **faux** — le `Segmented` maison est monté sur `Tabs`, qui est une
  navigation. `ToggleGroup` le remplace.
- §A Collapsible / §E Accordion : les deux — `Accordion` pour les plis de section (exclusifs), `Collapsible`
  pour le pli « Avancé » imbriqué.
- §B EmptyState / §E Empty, §B ErrorState / §E Alert : `Empty` remplace EmptyState ; `Alert` **plus** un
  bouton Réessayer remplace ErrorState (une alerte seule ne rend pas la main).
- §E « Checkbox pour les 3 notifications » : **faux** — ce sont des interrupteurs à effet immédiat (HIG).
  `Checkbox` reste pour les jours d'une tâche.
- §E « Hover Card pour la fiche d'un skill » : non — le survol n'est ni une porte ni un écran.
- §E « Scroll Area optionnel » : non — le corps du volet et le journal du moteur en ont besoin.
- §E « Card à l'occasion » : non — c'est le patron des 29 écrans (titre, contenu, pied).
- §E « 12 composants shadcn à installer » : le compte est **19** (liste dans `COMPOSANTS-SHADCN.md`).
- Toast : le « toast » du catalogue 2026 est un autre composant (Base UI) et `sonner` n'est plus au registre ;
  on garde le toast Radix de l'app.
- `Resizable` est installé et importé nulle part : à retirer.
- `Native Select` n'est pas installé : un seul type de menu déroulant (`Select`).
