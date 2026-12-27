# 01 — L'APERÇU (`src/app/parametres-apercu/`) comme ensemble de composants

> Inventaire en lecture seule. 23 fichiers, 13 477 lignes (`wc -l`). Toute affirmation cite `fichier:ligne`. Ce qui n'a pas été vérifié est marqué « NON VÉRIFIÉ ».
> Fait le 27/12/2026.

## Vue d'une phrase

L'aperçu est une **page Next.js pleine fenêtre** qui imite le panneau. Tout son état vit dans un seul composant (`ParametresApercu`, `page.tsx:2107`) via `useState`. Aucune primitive de dessin ne lit un état global (aucun `useContext`/`createContext`/`fetch`/`localStorage` dans le dossier — vérifié par recherche). Les données d'exemple entrent par **imports en dur** dans les composants et par des **constantes dans les tables de lignes**.

---

## 1. Le cadre (la coquille)

**Montage.** Route `/parametres-apercu`, composant par défaut `ParametresApercu` (`page.tsx:2107`). Ce n'est pas un dialogue : `<main className={cadre.page}>` (`page.tsx:2615`), puis `<div className={cadre.cadre}>` (`page.tsx:2618`) en `flex` horizontal : rail à gauche, contenu à droite.

**Deux cadres** — `classesDuCadre(pageLarge)` (`page.tsx:2037-2050`) :

| | page | cadre |
|---|---|---|
| Panneau (défaut) | `min-h-screen bg-background p-6` | `mx-auto flex min-h-[820px] w-full max-w-[860px] overflow-clip rounded-r-[22px] border border-border bg-card shadow-2xl` |
| Page large (Skills, Providers) | `min-h-screen bg-background` | `flex min-h-[820px] w-full overflow-clip bg-card` |

- Bascule : `pageLargePour(entree)` = `Boolean(GRILLE_ENTREE[entree])` (`page.tsx:2030-2032`), table `GRILLE_ENTREE = { providers: GrilleProviders, skills: GrilleSkills }` (`page.tsx:1728`).
- Le champ `marge` est `""` dans les deux branches (`page.tsx:2042, 2048`) : champ mort.
- `overflow-clip` et non `hidden` : commentaire `page.tsx:2616-2617` (le `sticky` de l'en-tête des grilles).

**Le rail.** `<nav aria-label="Settings sections" className="hidden w-[208px] flex-none flex-col border-r border-border bg-background p-3 sm:flex">` (`page.tsx:1904-1907`). Fond `bg-background`, filet droit `border-r border-border`. Son contenu est `sticky top-3 flex flex-col gap-0.5` (`page.tsx:1867`).

**La zone de contenu.** `<div className="min-w-0 flex-1 px-5 pt-6 pb-10 sm:px-[34px] …">` (`page.tsx:2629`). Fond hérité : `bg-card`.

**Largeurs.**
- Panneau : 860 px max. Rail 208 px (`w-[208px]`). Contenu = 860 − 208 = 652 px, moins 2 × 34 px de marge = **584 px de texte**.
- Écrans, recherche, fiches : `max-w-[760px]` (`page.tsx:1516, 1545, 2638` ; `ecrans-hermes.tsx` passim). Cette borne ne mord que sur page large.
- Tuiles des grilles : `[grid-template-columns:repeat(auto-fill,minmax(240px,1fr))]` (`explorateur-skills.tsx:254`, squelette ; NON VÉRIFIÉ pour les tuiles réelles).

**Points de rupture.** Un seul : `sm` = 640 px. Aucun `md:`, `lg:`, `xl:`, aucun seuil 1100 dans ce dossier (recherche `sm:|md:|lg:|xl:|1100` : seulement `sm:`/`max-sm:`). Ce qui change sous 640 px :
- Rail `hidden` (`page.tsx:1906`).
- `SelecteurSections` apparaît : `<div className="mb-5 sm:hidden">` (`page.tsx:1918`), un `<Select>` avec Hermes seul puis deux `SelectGroup` « Add-ons » / « Application » (`page.tsx:1922-1945`). Il se cache quand une liste (recherche, modifiés) prend la place (`page.tsx:2634-2636`).
- La loupe passe en haut avec `cadre` : `<div className="mb-5 sm:hidden"><LoupeRecherche cadre …/></div>` (`page.tsx:2631-2633`).
- Dans les lignes : `CORPS_LIGNE` a `flex-wrap` (`page.tsx:317`) et les commandes portent `max-sm:basis-full` (ex. `page.tsx:607, 918, 999, 1020`) → la commande passe sous le nom. Le nom prend `max-sm:whitespace-normal` au lieu de `truncate` (`page.tsx:384`).
- Titre de pli : la valeur passe sous le titre, alignée à droite (`CorpsTitrePli`, `page.tsx:503-505`).
- Grilles : filtres en deux menus `MenuEtroit` sur une ligne (`explorateur-skills.tsx:549-568`), pastilles cachées (`:570`).

**Marque en haut à gauche** (`page.tsx:1868-1873`) : conteneur `flex items-center gap-2 px-1 pb-2` ; pastille `flex size-[26px] items-center justify-center rounded-sm bg-hermes text-hermes-foreground` avec `<Cpu className="size-[14px]" />` ; mot `Settings` en `text-[14px] font-bold tracking-tight`. Le même mot « Settings » se répète en étiquette au-dessus du menu téléphone (`page.tsx:1921`).

**Pied de l'aperçu** — `PiedApercu` (`page.tsx:1963-1994`), rendu à `page.tsx:3111-3115` : conteneur `mt-8 flex flex-wrap items-center gap-x-4 gap-y-2` ; note `Design preview — page outside the panel, sample data.` en `text-[11px] text-muted-foreground` ; puis, seulement si `avecEtats` (= `pageLarge`, `page.tsx:3112`), un libellé `State:` et un `<SelectTrigger size="sm" className="h-7 w-[180px] text-[11px]">` listant `ETATS_APERCU` (`page.tsx:1953-1960`) : Normal, Loading, Empty, Error, Engine off, First startup. Le choix écrit la clé `apercu:etat` (`page.tsx:3114`, `donnees-ajouts.ts:27`).

**Notes du bas du volet** — `NotesVolet` (`page.tsx:1998-2025`) : `role="status" aria-live="polite" className="mt-6 space-y-1"`. Reçoit `avant` (la ligne d'écart `LigneEcart`), les « Pending — N settings applied on engine restart » (une ligne par effet, `EFFETS` `page.tsx:179-184`), puis la note éphémère. Texte en `text-[12.5px] text-muted-foreground`.

---

## 2. Le menu de gauche

**Composants** (tous dans `page.tsx`) :

| Composant | Ligne | Props | Rôle |
|---|---|---|---|
| `Etiquette` | 260 | `children`, `className?` | `mb-1 mt-4 text-[12.5px] font-medium tracking-wide text-muted-foreground uppercase` — sert dans le rail ET dans le contenu |
| `EntreeRail` | 270 | `icon: LucideIcon`, `label`, `actif?` | le dessin d'une entrée : `flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[12.5px]` ; actif → `bg-hermes-soft font-semibold text-hermes-text`, sinon `font-medium text-muted-foreground` ; icône `size-[14px]` |
| `EntreeRailCliquable` | 1816 | `icon`, `id`, `label`, `actif`, `alerte?`, `choisir` | `<button aria-current>` : `relative w-full cursor-pointer rounded-md text-left transition-colors hover:bg-foreground/5 focus-visible:ring-[3px] focus-visible:ring-ring/50 outline-none` ; contient `EntreeRail` + point |
| `ContenuRail` | 1865 | `PropsRail` | marque, loupe, Hermes, étiquette `Add-ons`, AJOUTS, étiquette `Application`, APPLICATION |
| `RailParametres` | 1902 | `PropsRail` | le `<nav>` + `ContenuRail` |
| `SelecteurSections` | 1916 | `entree`, `choisir` | le menu du téléphone |

`PropsRail` (`page.tsx:1852-1860`) : `entree`, `choisir(id)`, `loupe: ReactNode`, `alerteDe(id) => boolean`, `alerteHermes: boolean`.

**Le point d'alerte** (`page.tsx:1839-1847`) : `absolute top-1/2 right-2.5 size-1.5 -translate-y-1/2 rounded-full bg-hermes-strong` + `sr-only « — action required »`.

**Table des entrées** — ordre du rail = `ORDRE_RAIL` (`page.tsx:229`) = `[HERMES, ...AJOUTS, ...APPLICATION]` :

| # | id | Libellé | Famille | Icône (lucide) | Source |
|---|---|---|---|---|---|
| 1 | `hermes` | Hermes | — (seule) | `Cpu` | `page.tsx:214` |
| 2 | `skills` | Skills | Add-ons | `FileText` | `page.tsx:216` |
| 3 | `providers` | Providers | Add-ons | `Server` | `page.tsx:217` |
| 4 | `outils` | Tools & extensions | Add-ons | `Wrench` | `page.tsx:218` |
| 5 | `conversations` | Conversations | Application | `Clock` | `page.tsx:221` |
| 6 | `modes` | Modes | Application | `Brain` | `page.tsx:222` |
| 7 | `appearance` | Appearance | Application | `Palette` | `page.tsx:223` |
| 8 | `general` | General | Application | `SlidersHorizontal` | `page.tsx:224` |
| 9 | `donnees` | Data & Privacy | Application | `ShieldCheck` | `page.tsx:225` |
| 10 | `systeme` | System | Application | `HardDrive` | `page.tsx:226` |

Les titres affichés dans le contenu viennent des données : `titreDeEntree` = `ENTREE_PAR_ID[id]?.titre ?? "Hermes"` (`page.tsx:2053-2055`).

**Surprise :** `AJOUTS` et `APPLICATION` portent `alerte: true` en dur (`page.tsx:216, 217, 226`) mais la prop `alerte={alerteDe(id)}` est passée **après** le spread (`page.tsx:1878-1881, 1888-1891`) → le champ statique est écrasé, mort.

**Règle des points d'alerte.**

`alerteDe` = `(id) => alerteDuRail(id, etat)` (`page.tsx:2622`) → `ALARME_PAR_ENTREE[id] ?? pointEteint` (`page.tsx:2061-2067`) :

| Entrée | Fonction | Source | Condition d'allumage | Au repos |
|---|---|---|---|---|
| `skills` | `majDisponible` | `donnees-ajouts.ts:355` → `annonceUpdates` `:351-354` | `skills:maj:faite` n'est pas `true` ET état d'écran ≠ `vide` | **allumé** (« 1 available ») |
| `providers` | `alarmeProviders` | `donnees-providers.ts:490-496` | une clé de `OBJETS` fournisseur/service a `etat !== "ok"` | **allumé** (`openrouter-essai` « epuisee » `:141`, `nvidia-perso` « erreur » `:169`) |
| `systeme` | `alarmeSysteme` | `donnees-application.ts:671` → `exceptionApplication` `:668` | ni `RECHARGEE` posé, ni état `premier-demarrage` | **allumé** (« Update available ») |
| `hermes` | `alarmeHermes(hermes)` | `page.tsx:2623` → `etat-hermes.ts:489-490` | `majMoteur === "repos"` ET `versions.installee !== VERSION_PUBLIEE` | **allumé** (0.23.6 ≠ 1.0.8, `:197-198`) |

Toutes quatre sont **calculées** (pas des drapeaux statiques), mais sur des **données d'exemple** qui les allument toutes à l'ouverture. L'état lu est 100 % local (`useEtatReglages` `page.tsx:743-749` pour skills/providers/systeme ; `useState(ETAT_HERMES_VIDE)` `page.tsx:2135` pour hermes). Aucune lecture du moteur.

---

## 3. La loupe

**`LoupeRecherche`** (`recherche-reglages.tsx:488-524`). Props : `mots`, `surMots`, `cadre?` (défaut `false`).

- Conteneur : `rounded-md border transition-colors focus-within:border-input focus-within:ring-[3px] focus-within:ring-ring/50` + `border-transparent` (rail) ou `border-input` (cadre) (`:499-501`).
- Intérieur : `flex items-center gap-2.5 px-2.5 py-[7px] text-[12.5px]` (`:503`), icône `Search size-[14px] shrink-0 text-muted-foreground`.
- Champ : `<input placeholder="Search settings" aria-label="Search settings" autoComplete="off">`, classe `min-w-0 flex-1 bg-transparent font-medium text-foreground outline-none placeholder:text-muted-foreground` + `text-[12.5px]` (rail) / `text-sm` (cadre) (`:505-520`).
- Hauteur : aucune classe `h-` ; = `py-[7px]` + interligne. Fond transparent (celui du rail, `bg-background`).

**Clavier.**
- Champ : `ArrowDown` → focus `resultat-0` (`:512-516`).
- Résultats : `ArrowUp`/`ArrowDown` parcourent `resultat-<n>` (`toucheResultat` `:587-597`) ; `ArrowUp` au rang 0 → `surHaut` (défaut : le champ visible, `versLoupe` `:583`).
- `Escape` quand la vue est ouverte → vide et focus champ (`useRechercheReglages` `:375-385`). Dans la page, Échap ferme la recherche avant de retourner d'écran (`page.tsx:2311-2320`).

**D'où viennent les résultats.** `useRechercheReglages(cibles)` (`:370-400`) : `vue = assezDeLettres(mots)` (≥ 2 lettres hors espaces, `:276`), `resultats = chercher(cibles, mots)` (`:354-360`). `chercher` est pure : normalisation NFD sans diacritiques (`explorateur-skills.tsx:72`), rangs `NOM_ENTIER 4 > MOT_DU_NOM 3 > DEBUT_DU_MOT 2 > MILIEU_DU_MOT 1 > ALIAS 0` (`:292-297`), groupé par entrée, l'entrée la plus exacte d'abord, à égalité l'ordre de la liste (= ordre du rail) (`rangesParEntree` `:340-351`).

La liste `cibles` est bâtie dans `page.tsx:250-253` puis `:2146` :

| Source | Nature | Contenu |
|---|---|---|
| `CIBLES_HERMES` (`recherche-hermes.ts:58-233`) | **table statique** (~175 `{ nom, pli, ecran?, ancre }`) | ancres `h-…` écrites à la main dans `page.tsx` et `ecrans-hermes.tsx` ; doit correspondre (un commentaire `:4-5` parle d'une sonde) |
| `ciblesHermes(brutes, titres)` (`recherche-reglages.tsx:240-273`) | pure | ajoute le titre « Hermes », les titres de `PLIS_HERMES` (`recherche-hermes.ts:12-24`), les chemins |
| `ciblesDesEntrees(ENTREES)` (`recherche-reglages.tsx:225-236`) | pure, déduite des données | titre d'entrée, titres de plis, lignes indexables (`!formulaire && montree(ETAT_VIDE)` `:119`), lignes d'écrans, liens ; ancres `pli-<entree>:<pli>` et `reglage-<cle>` (`:53-55`) |
| `ciblesCherchables(…, ORDRE_RAIL, etat)` (`recherche-tuiles.ts:66-72`) | déduite de l'état | ajoute les tuiles `skillsTous(etat)` et `objetsProviders(etat)` (`:33-62`), ancre `porte-skills:fiche:<nom>` / `porte-providers:fiche:<id>`, et range tout par entrée du rail |

**Au choix d'un résultat** — `useAllerA(nav)` (`:436-483`).allerA(cible) :
1. `effacerRecherche()`, `setConfirmation(null)`, `setNote(null)` (`:460-462`).
2. `ouvrirLaVoie(cible, etat)` (`recherche-tuiles.ts:76-91`) : remet les filtres de la grille (Show/Topic/Afficher) et déplie la maison.
3. `setEntree(cible.entree)`. Sans écran : `setEcran(null)`, `setPli(pli)`, pile vidée. Avec écran : `setEcran`, pile = `passage.avant`, `origine` (`:465-479`).
4. Après 350 ms : `mettreEnVue(ancre)` (`:421-431`) — `scrollIntoView({block:"center"})`, classe `bg-foreground/10` (`TEINTE_ARRIVEE` `:417`), focus du premier élément focusable ; classe retirée à 1100 ms.

**`ResultatsRecherche`** (`:607-681`). Props : `titre?` (« Search »), `mots`, `resultats: Cible[]`, `retour`, `surRetour`, `surEffacer`, `surChoix`, `surHaut?`. Rendu dans `page.tsx:2638-2640` sous `max-w-[760px]`. Bouton retour `BOUTON_RETOUR` (`:599`), titre `text-[19px] font-bold tracking-tight`, compte `text-[12.5px] tabular-nums`, un groupe par entrée consécutive (`groupesConsecutifs` `:534-542`) avec étiquette `ETIQUETTE`, lignes `LigneResultat` (`:547-581`) : nom à gauche, `chemin.slice(1).join(" · ")` à droite en `text-muted-foreground`, `ChevronRight`. Vide : `Nothing matches "…"` + bouton `Clear`.

La vue est choisie par `vueListe(...)` (`ecarts-origine.tsx:197-227`) : la recherche si elle a ses mots, sinon la liste des réglages modifiés si ouverte et non vide, sinon rien.

---

## 4. Le modèle de données

### 4.1 Les types — `donnees-types.ts`

| Type | Ligne | Contenu |
|---|---|---|
| `Valeur` | 20 | `string \| number \| boolean \| string[]` |
| `EtatLecture` | 23 | `{ lire(cle: string): unknown }` — ce qu'une donnée lit |
| `EtatComplement` | 27 | `EtatLecture & { changer(cle, valeur: boolean) }` — pour un bloc dessiné à la main |
| `ValeurDerivee` | 30 | `string \| ((etat: EtatLecture) => string \| undefined)` |
| `EtatPage` | 33 | `EtatLecture & { changer(cle, valeur: Valeur) }` — pour un geste |
| `BaseLigne` | 35-69 | `nom`, `attend?`, `selon?`, `formulaire?`, `entier?`, `si?`, `exception?`, `categorie?`, `alias?`, `note?`, `ecrit?`, `origine?` |
| `LigneDonnee` | 71-112 | union discriminée par `kind` : `valeur`, `interrupteur`, `choix` (options liste ou fonction d'état), `segmente`, `compteur`, `curseur`, `texte`, `bouton` (`libelle`, `apres?`, `confirme?`, `nomApres?`, `marque?`), `porte` (`ecran`, `actif?`), `renvoi` (`cible`, `entree`, `ancre?`, `ecran?`, `selonEtat?`) |
| `LigneAjout` | 121-135 | `placement`, `libelle`, `etat`, `vide?`, `elements?`, `fiche?` |
| `LigneEcran` | 138 | `LigneDonnee \| LigneAjout` |
| `GroupeDonnee` | 141-147 | `libelle?`, `lignes`, `note?`, `complement?: ComponentType<{etat: EtatComplement}>` |
| `GroupeEcran` | 152-161 | idem + `sousGroupes?`, `ferme?`, `valeur?` |
| `PliDonnee` | 163-178 | `id`, `titre`, `valeur: ValeurDerivee`, `avance?`, `ecran?`, `entete?`, `exception?: ExceptionDerivee`, `groupes` |
| `BoutonPied` | 180-202 | `libelle`, `variante: "plein" \| "contour"`, `apres?`, `attend?`, `tout?`, `marque?`, `si?`, `action?(etat, ecran)`, `refus?(etat)`, `queSiEcart?`, `ecrit?` |
| `EcranDonnee` | 206-223 | `id`, `titre`, `resume?`, `note?`, `recherche?`, `filtre?`, `total?`, `groupes`, `pied?` |
| `LienEcran` | 227-234 | `nom`, `valeur?`, `exception?`, `ecran`, `annonce?(etat)` |
| `EntreeDonnees` | 236-247 | `id`, `titre`, `plat?`, `liens?`, `plis`, `ecrans`, `ecransNonDessines` |

### 4.2 `OutilsEcran` — `ecrans-hermes.tsx:53-72`

Ce que la page **prête** à un écran d'Hermes dessiné à la main :

```
etat: EtatHermes ; changer: (maj: MajHermes) => void ; enAttente(id) ; salir(id) ;
enregistrer(effet, id) ; marquer(effet, id) ; confirmer(message) ; moteurEteint: boolean ;
renvoi(ligne, cible: CibleRenvoi) ; ouvrir(id)
```
`EffetEcran` = `"redemarrage" | "conversation" | "session" | "message"` (`:49`). `EcranApercu = { titre, corps, pied? }` (`:74`).

### 4.3 `EtatHermes` — `etat-hermes.ts:160-189`

Un objet typé, 23 champs : `instructions`, `memoire`, `compression`, `personnalite` (texte SOUL.md), `outils: string[]`, `web`, `terminal`, `limites` (agent, gardeFous, sortie, contexte, worktrees), `viePrivee` (donnees, metriques, supervision, reseauLocal), `regles`, `taches`, `reglagesTaches`, `pointsDeRetour`, `commandes`, `objectif | null`, `rappels`, `profils`, `sessionsImportees: number`, `adresse`, `versions`, `majMoteur`, `verifieeLe`. Tous les champs numériques sont des **`string`** (ex. `LimitesAgent.tours: string` `:24`), sauf `sessionsImportees`. `MajHermes = Partial<EtatHermes>` (`:192`).

Valeur initiale `ETAT_HERMES_VIDE` (`:264-287`) : données d'exemple (versions 0.23.6/1.0.8, profil `default`, etc.) mais les défauts des sous-blocs reprennent `config_defaults` du moteur (`:205-248`). Fonctions `annonce*` (`:295-498`) et `avec*` (`:468-479, 509-557`) : **pures**.

### 4.4 `EtatReglages` — `page.tsx:737-749`

`{ lire(cle) => Valeur | undefined ; changer(cle, valeur) }` sur `useState<Record<string, Valeur>>({})`. Store **plat clé/valeur**. La clé d'une ligne est positionnelle : `cleDe(prefixe, rang)` (`page.tsx:756, 1236, 1582`). La valeur lue : `lue(etat, cle, defaut)` → `etat.lire(cle) ?? defaut` (`page.tsx:752-754`) — **la valeur d'exemple de la table est le défaut**.

### 4.5 Table des écrans d'Hermes

**Écrans écrits dans `page.tsx` `ecranRendu` (`:2328-2597`)** — état en `useState` propres à la page, hors `EtatHermes` :

| id | Titre | État (useState, ligne) | Gestes | Pied |
|---|---|---|---|---|
| `experts` | Advanced parameters | `temperature` (2125), `plafond` (2126), `graine` (2127) | `setTemperature/Plafond/Graine` + `entrerAttente("experts")` | `BoutonSave` → `enregistrer("session")` |
| `auxiliaires` | Auxiliary models | `auxiliaires: Record<string,string>` (2128) | `setAuxiliaires` + attente | `BoutonSave` → `"redemarrage"` |
| `delegues` | Subagents | `modeleAgents`, `parallele`, `niveaux`, `delaiAgent`, `autoApprobation` (2129-2133) | `set*` + attente | `BoutonSave` → `"redemarrage"` |
| `repli` | Fallback models | `repli: string[]`, `choixRepli` (2123-2124) | add/remove + attente | `BoutonSave` → `"redemarrage"` |

**Écrans de `ecrans-hermes.tsx`** (table `ECRANS` `:1484-1513`, dispatch `ecranDeHermes` `:1516-1518`) :

| Composant (ligne) | id | Titre | Lit (`etat.*`) | Gestes (`outils.*`) | Pied |
|---|---|---|---|---|---|
| `EcranPersonnalite` (295) | `personnalite` | Personality & style | `personnalite` | `changer({personnalite})`, `enregistrer("session")` ; Cancel/Save/Reset → `SOUL_PAR_DEFAUT` | — |
| `EcranReglesDossier` (365) | `regles-dossier` | Project instructions | **rien** | **rien** (2 `LigneValeur` en dur `:369-370`) | — |
| `EcranRegles` (385) | `regles` | Rules & blocklist | `regles` | `changer({regles})`, `salir("regles")` | `BoutonSave` → `"redemarrage"` |
| `EcranCoffre` (449) | `coffre` | Saved logins | **rien** | **rien** (3 lignes en dur `:453-455`) | — |
| `EcranTaches` (476) | `taches` | Scheduled jobs | `taches`, `reglagesTaches` | `changer({taches})`, `changer(avecReglagesTaches)` ; 3 champs locaux | — |
| `EcranRappels` (551) | (sous `objectifs`) | — | `rappels` | `changer({rappels})` ; 4 champs locaux ; Stop | — |
| `EcranObjectifs` (610) | `objectifs` | Goals & reminders | `objectif` | `changer({objectif})` ; texte + limite locaux ; Clear | — |
| `CommandesRapides` (721) | (pli `commandes`, `page.tsx:3030`) | — | `commandes` | `changer({commandes})` via `NouvelleCommande` (678) ; Remove | — |
| `EcranAgentProfiles` (748) | `autres-hermes` | Agent profiles | `profils` | `changer({profils: basculeProfil})`, `confirmer` | — |
| `EcranImportExport` (788) | `emporter` | Import & export | `profils`, `sessionsImportees` | `changer({sessionsImportees: +1})`, `confirmer` ×4 | — |
| `EcranMajMoteur` (840) | `maj-moteur` | Engine update | via `PanneauMoteur` | `changer({majMoteur})`, `avecVerification/avecMoteurInstalle/avecRetourMoteur` | — |
| `EcranConnexion` (854) | `connexion` | Engine connection | `adresse` | `changer({adresse})`, `confirmer` ; url/code locaux | — |
| `EcranEtapes` (921) | `etapes` | Engine steps | `versions`, `adresse` (`messageDiagnostic`) | `confirmer("Message copied.")` ; **`ETAPES` statique** | — |
| `EcranRechercheWeb` (960) | `recherche-web` | Web search | `web` | `changer(avecWeb)`, `marquer("conversation")`, `renvoi` vers providers | — |
| `EcranTerminalFichiers` (994) | `terminal-fichiers` | Terminal & files | `terminal` | `changer(avecTerminal)`, `marquer("redemarrage")` | — |
| `EcranAccesOutils` (1113) | `acces-outils` | Tool access | `outils[]` | `changer(avecOutil)`, `marquer("conversation")`, `renvoi`, `ouvrir` ; 2 `PliEcran` statiques | — |
| `EcranLimitesAgent` (1188) | `limites-agent` | Agent runs | `limites.agent` | `changer(avecLimites)`, `marquer("redemarrage")` | — |
| `EcranGardeFous` (1219) | `limites-garde-fous` | Loop guardrails | `limites.gardeFous` | idem | — |
| `EcranSortieOutils` (1263) | `limites-sortie` | Tool output | `limites.sortie` | idem | — |
| `EcranFichiersContexte` (1288) | `limites-contexte` | Context files | `limites.contexte` | idem | — |
| `EcranWorktrees` (1310) | `limites-worktrees` | Worktrees | `limites.worktrees` | idem | — |
| `EcranDonneesPerso` (1334) | `vie-privee-donnees` | Personal data | `viePrivee.donnees` | `changer(avecViePrivee)` (pas de `marquer` : effet immédiat) | — |
| `EcranMetriques` (1357) | `vie-privee-metriques` | Usage metrics | `viePrivee.metriques` | `changer(avecViePrivee)` ; 2 switch liés | — |
| `EcranSupervision` (1381) | `vie-privee-supervision` | Monitoring | `viePrivee.supervision` | `changer(avecViePrivee)`, `marquer("redemarrage")` | — |
| `EcranReseauLocal` (1405) | `vie-privee-reseau` | Local network | `viePrivee.reseauLocal` | idem | — |
| `EcranPointsDeRetour` (1434) | `checkpoints` | Checkpoints | `pointsDeRetour` | `changer(avecPointsDeRetour)`, `marquer("message")` | — |

**Les 11 plis d'Hermes** (`page.tsx:2670-3070`) : `model`, `instructions`, `memoire`, `capabilities`, `permissions`, `privacy`, `limites`, `automation`, `commandes`, `profiles`, `engine`. Leurs valeurs annoncées sont déduites par `annonce*`. Six `useState` de la page ne sont **pas** dans `EtatHermes` : `modele`, `effort`, `seuil`, `apprentissage`, `approbation`, `fuseau` (`page.tsx:2117-2122`). Valeurs **en dur** : « 5 tasks » (`:2716`), « 2 rules files » (`:2765`), « No credentials » (`:2924`), « Connected » (`:3052`), « 3 steps » (`:3066`), « Missing key » (`:2855`). Un `<Switch defaultChecked>` non contrôlé (`:2906`).

### 4.6 Table des entrées de `donnees-application.ts` (+ ajouts, outils)

Toutes rendues par `EntreeGenerique`/`EntreePlat` → `Pli`/`PliPorte` → `LignesPli` → `LigneReglage` (`page.tsx:1601-1722`). Les gestes passent par `surChangement`/`surBouton` (`page.tsx:795-820`) : `etat.changer(cle, valeur)` + `marquer` + `salir` ; ou `confirmer`.

| Entrée (ligne) | `plat` | Plis | Écrans | Ce qu'un geste modifie / particularités |
|---|---|---|---|---|
| `CONVERSATIONS` (30) | non | 12 : dossier-de-travail, nouvelles-conversations, barre-envoi, voix, pendant-un-tour, modeles-et-prompts, historique, documents, statistiques, modeles-favoris, prompts, presets (35-224) | 4 : modeles-favoris, prompts, presets, chiffres-usage (166-236) | état local ; **2 `origine`** dans History (`:131, 134`) → 2 points gris à l'ouverture ; `MODELES` dupliqué (`:13` vs `page.tsx:157`) |
| `MODES` (284) | non | 7 : chat, plan, code, comparer, debat, conseil, auto (289-428) | 0 | options de `choix` = fonctions d'état (Compare) |
| `APPEARANCE` (438) | oui | 3 : theme, dans-la-conversation, colonnes | 0 | |
| `GENERAL` (498) | oui | 2 : notifications, raccourcis-clavier | 0 | |
| `DONNEES` (559) | oui | 1 : vos-donnees (4 lignes dont 2 portes, 1 renvoi) | 2 : documents (complément `ListeDocuments`), exporter-ou-supprimer (pied `Delete…` `ecrit`) | imports `documents-generes.ts`, `liste-documents.tsx` ; `inventaire`/`recuperable` déduits de `DOCUMENTS_GENERES` |
| `SYSTEME` (698) | non | 2 : application (complément `FilUpdate`, exception dérivée), demarrage (`CONTROLES` statiques 673-683) | 2 : nouveautes (`CHANGEMENTS` statiques 688-693), historique | exporte `alarmeSysteme` |
| `SKILLS` (`donnees-ajouts.ts:368`) | — | 0 | decouvrir (catalogue), creer (formulaire, pied `Create the skill` avec `action: creerSkill`, `refus: refusCreer`), fiches catalogue, avance (5 lignes), mises-a-jour (3 lignes + pied Roll back/Update all), maintenance (5 lignes + pied Run now/Save `queSiEcart`), sources (4 lignes dont 1 ajout) | 5 liens de titre (`:374-378`) ; gestes posent `skills:ajout:<nom>`, `skills:maj:faite` |
| `PROVIDERS` (`donnees-ajouts.ts:541`) | — | 0 | 0 | grille dessinée par `explorateur-providers.tsx` |
| `OUTILS` (`donnees-outils.ts:217`) | oui | 5 : capacites (4 renvois), depots (porte), mcp, plugins, hooks | ajouter, depot, serveur, fournisseur, hooks-evenements | listes dans `outils:…:ajouts` ; `PIED_RETIRER` |

`ecransNonDessines` est `{}` partout (vérifié : `donnees-application.ts:237, 429, 483, 536, 644, 809` ; `donnees-outils.ts:388` ; `donnees-ajouts.ts:533, 546`). Le message « This screen is not drawn yet » (`page.tsx:1535`) ne paraît que pour un id inconnu.

---

## 5. Les primitives de dessin

**Réponse à la question « lisent-elles un état global ? » : non, aucune.** Recherche `useContext|createContext|fetch\(|socket\.|localStorage|from "@/components/settings|from "@/lib/settings|from "@/hooks` dans le dossier : **0 résultat**. Tout ce qui touche à l'état le reçoit par props (`etat`, `outils`).

### `page.tsx`

| Primitive | Ligne | Props | État |
|---|---|---|---|
| `Etiquette` | 260 | `children`, `className?` | non |
| `EntreeRail` | 270 | `icon`, `label`, `actif?` | non |
| `Liste` | 295 | `libelle?`, `note?`, `entete?: {texte, valeur?}`, `children` | non |
| `SousLigne` | 342 | `sous?` | non |
| `NoteDeListe` | 348 | `note?` | non |
| `MarqueModifie` | 366 | `modifie: boolean` | non |
| `Ligne` | 378 | `nom`, `valeur?`, `commande?`, `porte?`, `renvoi?`, `id?`, `ancre?`, `inerte?`, `entier?`, `modifie?`, `sous?` | non |
| `LigneObjet` | 429 | `nom`, `valeur?`, `actif`, `surActivation`, `porte`, `id?`, `ancre?` | non (shadcn `Switch`) |
| `CorpsTitrePli` | 501 | `titre`, `valeur: ValeurDerivee`, `couleur`, `etat: EtatLecture`, `suite?` | lit `etat` **en prop** |
| `PliPorte` | 516 | `ancre`, `titre`, `valeur`, `etat?`, `inerte?`, `id`, `porte` | non |
| `Pli` | 556 | `id`, `titre`, `valeur`, `exception?`, `ancre?`, `etat?`, `children` | non (shadcn `Accordion`) |
| `Choix` | 590 | `valeur?`, `surChangement`, `options: string[]`, `libelle`, `placement?`, `desactive?` | non (shadcn `Select`, trigger `size="sm" className="w-48 max-sm:basis-full"`) |
| `Compteur` | 622 | `valeur`, `min`, `max`, `pas?`, `libelle`, `surChangement`, `desactive?` | non |
| `ZoneTexte` | 669 | `id`, `ancre?`, `libelle`, `lignes`, `maximum`, `exemple`, `texte`, `surTexte`, `enAttente`, `message?`, `surEnregistrement?` | non (contient Clear + Save) |
| `LigneReglage` | 852 | `{ligne: LigneEcran, inerte?} & OutilsLigne` | **lit/écrit via `outils.etat`** (prop) ; dispatch sur `ligne.kind` |
| `LigneElement` / `ElementAjoute` / `LigneAjout` | 1080 / 1087 / 1105 | `{…} & OutilsLigne` | `etat.lire(`${cle}:ajouts`)` + `saisie` locale |
| `LignesGroupe` / `GroupeEcranVisible` / `EcranCorps` | 1220 / 1248 / 1299 | `{…} & OutilsEntree` | via `outils.etat` ; recherche et filtre d'écran dans l'état (`${ecran.id}:recherche`, `:categorie`) |
| `CommandeEcran` / `PiedEcran` | 1446 / 1474 | `{bouton?, ecran} & OutilsEntree` | via `outils` |
| `EntreePlat` / `EntreeGenerique` / `EntreeTitre` / `LiensEcrans` / `EntreeOuverte` | 1645 / 1703 / 1732 / 1758 / 1802 | `PropsEntree` | via `outils` |

`OutilsEntree` (`page.tsx:760-779`) : `etat`, `porteVers(id)`, `vers(ligne, cible)`, `marquer(effet, id)`, `confirmer(msg)`, `enregistrer(effet, id)`, `ouvrir(id)`, `fermer()`, `moteurEteint`, `moteurArrete`, `enAttente(id)`, `salir(id)`. `OutilsLigne = OutilsEntree & { cle, ecran? }` (`:781`).

### `ecrans-hermes.tsx`

| Primitive | Ligne | Props | État |
|---|---|---|---|
| `BoutonSave` (export) | 87 | `enAttente`, `surEnregistrement` | non |
| `GroupeRegles` | 96 | `libelle`, `ancre?`, `children` | non |
| `LigneValeur` | 107 | `nom`, `valeur: string`, `sous?`, `ancre?` | non |
| `LigneRenvoi` | 123 | `nom`, `valeur`, `ancre?`, `surRenvoi` | non |
| `LigneRegle` | 140 | `nom`, `surRetrait` | non |
| `LigneAjoutRegle` | 152 | `nom`, `exemple`, `libelle`, `surAjout` | `saisie` locale |
| `LigneChamp` | 196 | `nom`, `exemple`, `valeur`, `ancre?`, `surChangement`, `desactive?` | non |
| `LigneGeste` | 227 | `prete`, `libelle`, `surGeste` | non |
| `ChampTexte` | 238 | `nom`, `exemple`, `valeur`, `surChangement` | non |
| `GroupeListeRegles` | 255 | `libelle`, `ancre`, `entrees`, `vide`, `nomAjout`, `exempleAjout`, `libelleAjout`, `surRetrait`, `surAjout` | non |
| `PliEcran` | 1051 | `resume`, `ancre`, `note?`, `children` | non (`<details>` natif) |
| `LigneOutil` | 1067 | `nom`, `sous?`, `lien?: {libelle?, porte?, surLien}`, `actif`, `desactive?`, `surActivation`, `ancre` | non |
| `LigneInterrupteur` | 1169 | `nom`, `actif`, `ancre`, `surActivation`, `desactive?` | non |
| `LigneCommande` / `NouvelleCommande` | 664 / 678 | … | `saisie` locale pour la seconde |

**Doublon à noter.** `FILET_LIGNE` / `CORPS_LIGNE` / `ANCRE_LIGNE` sont **recopiés** dans 4 fichiers avec des variantes : `page.tsx:312-317` (avec `transition-colors duration-700`, `flex-wrap`), `ecrans-hermes.tsx:80-83` (idem page), `recherche-reglages.tsx:527-529` (sans `transition-colors duration-700`), `explorateur-providers.tsx:103-104` (sans `transition`, sans `flex-wrap`, sans `ANCRE_LIGNE`).

---

## 6. Skills et Providers

### `explorateur-skills.tsx` (916 l.)

**Données importées en dur** (`:35-60`) : `SKILLS_INSTALLES` (19 skills d'exemple, `donnees-ajouts.ts:62-82`), `ORIGINES` (4 maisons **avec comptes en dur** 162/6/4/64, `:106-113`), `CATEGORIES_SKILL` (`:90-101`), `PAR_PAGE = 50` (`:125`), les fonctions de clés et `skillsTous`, `ajoutes`, `texteSkill`, `enregistreDe`, `parUtilisation`. `TOTAL = 236` (`:62`). `lueChaine` de `donnees-providers` (`:60`).

**Composants :**
- `GrilleSkills({etat, porteVers, confirmer, moteurEteint})` (`:652`, type `OutilsGrille` `:496-501`). Lit dans `etat` : `cleFiltreOrigine`, `cleFiltreSujet` (`:653-654`), `etatEcran` (`:655`), `skillsTous(etat)` (`:659`). Écrit : filtres (`:679, 681`), `cleDepliee` (`:488`), `cleLimite` (`:490`), `cleEtatApercu = "normal"` sur « Réessayer » (`:694`).
- `FicheSkill({skill, ...outils: OutilsSkill})` (`:879`). `skill` vient de `skillDe(id, etat)` (`page.tsx:1511`). Écrit : `cleActif(nom)` (`:903`), `cles.texte`/`cles.brouillon` (`:785-786, 816`), `cleRetire(nom)` (`:842`). Sous-blocs : `TexteSkill` (`:710`), `GestesSkill` (`:832`).

**Primitives exportées** (réutilisables telles quelles, aucune donnée) : `normaliser` (`:72`), `ETIQUETTE` (`:74`), `Confirmation` (`:78`), `Refus` (`:108`), `Filtre` (`:130`), `MenuEtroit` (`:189`), `EnTeteGrille` (`:242`, `sticky top-0 z-10 … bg-card`), `GrilleSquelette` (`:252`), `BandeauEtat` (`:266`), `ErreurListe` (`:276`), `SectionsTuiles` (`:396`).

**Gestes simulés :** installer un skill du catalogue (`installer` `donnees-ajouts.ts:262` → `ajouterSkill` `:154`), créer (`creerSkill` `:331`), activer/désactiver, éditer le texte + Save + Restore original, désinstaller (`Confirmation`). Tous posent des clés `skills:*` dans l'état de page.

### `explorateur-providers.tsx` (2 096 l.)

**Données importées en dur** (`:32-69`) : `OBJETS` (via `objetsProviders`), `CATALOGUE` (`donnees-providers.ts:236`, catalogue d'ajout), `FAMILLES` (`:38`), `K` (clés d'état, `:292-316`), `STRATEGIES`, `MODELES_ADRESSE`, `MODELES_LOCAUX`, `MODELES_SERVEUR_LOCAL`, `TEST_ADRESSE` (`:278-283`, fictifs), et les fonctions `ajouterObjet`, `clesDe`, `comptesDe`, `etatDe`, `lirePilotes`, `objetsProviders`, `pret`, `masquer`… De `donnees-comptes.ts` (`:70`) : `CATALOGUE_COMPTES` (61 services **réels**, `:36`), `COMPTES_EXEMPLES` (3 comptes fictifs, `:104`), `MOTS_ETAT`, `CATEGORIES`. De `donnees-ajouts.ts` (`:84`) : l'état d'aperçu.

**Composants :**
- `GrilleProviders({etat, porteVers, confirmer})` (`:427`, type `OutilsGrilleProviders` `:264`). Lit `objetsProviders(etat)` = `OBJETS` + ajouts (`K.ajouts`) + connecteurs de `CATALOGUE_COMPTES` − retirés (`K.retire`) (`donnees-providers.ts:470-485`). Écrit : `K.afficher`, `K.comptesDeplies`, `cleEtatApercu`.
- `ParcoursProviders` (`:439`) : parcours guidé 3 pas quand `estParcours(ecran)`.
- `ficheProviders(id, etat, confirmer, fermer)` (`:1756-1773`) : trouve l'objet, rend `FicheObjet` (`:1775`).
- `UploadProviders({etat, ouvrir, confirmer})` (`:2063-2096`) : `ToggleGroup` Provider/Service → `AjoutFournisseur`/`AjoutService` → `ajouterObjet` (`donnees-providers.ts:361`) puis `ouvrir(fiche)`.

**Gestes simulés** (clés `K.*`) : ajouter/retirer une clé (`K.cle`, `K.cleRetiree`, `K.clesAjoutees`), changer l'adresse (`K.adresse`), la stratégie (`K.strategie`), le navigateur de pilotage (`K.navigateur*`, `PILOTES_DEFAUT` `:368`), un chat du web (`K.chat`), le moteur local (`K.moteurLocal`, `K.modeleTelecharge`), un compte (`K.comptes` via `ecrireJson`). La clé saisie ne quitte pas son champ : seule la vue `masquer()` (`:344`) entre dans l'objet.

### `donnees-comptes.ts`, `donnees-providers.ts`

- `CATALOGUE_COMPTES` (`donnees-comptes.ts:36`) : 61 connecteurs `{slug, nom, description, categorie}` — donnée **statique mais réelle** (relevée du moteur, NON VÉRIFIÉ ici).
- `OBJETS` (`donnees-providers.ts:127-232`) : 4 fournisseurs, 2 services, 3 chats, les modèles locaux ; clés masquées et états en dur (`:138-142, 154-156, 168-170`).
- `alarmeProviders` (`:490-496`) : voir §2.

---

## 7. Points de collage aux données d'exemple — liste complète

Critère : tout `import` d'un `donnees-*`, `etat-hermes.ts`, `notes-moteur.ts`, `documents-generes.ts`, `fuseaux-horaires.ts` **depuis un composant** (fichier `.tsx`), hors types. Plus les constantes écrites dans le composant.

| `fichier:ligne` | Importe | Depuis | Nature | Pour injecter du réel |
|---|---|---|---|---|
| `page.tsx:58-65` | `ENTREES_AJOUTS`, `cleEtatApercu`, `etatEcran`, `majDisponible`, `skillDe`, `testsInactifs` | `donnees-ajouts` | table + fonctions sur `etat` | passer `entrees: EntreeDonnees[]` en argument de `ciblesDesEntrees`/`regleursDesEntrees` ; les fonctions restent |
| `page.tsx:66` | `alarmeProviders` | `donnees-providers` | fonction sur `etat` + `OBJETS` | OK si `objetsProviders` reçoit la liste réelle |
| `page.tsx:67` | `ENTREES_APPLICATION`, `alarmeSysteme` | `donnees-application` | table + fonction | idem |
| `page.tsx:70` | `FUSEAUX_HORAIRES` | `fuseaux-horaires` | table pure (liste IANA, 450 l.) | réutilisable telle quelle |
| `page.tsx:72` | `CIBLES_HERMES`, `TITRES_ECRANS_HERMES` | `recherche-hermes` | **table statique d'ancres** | à dériver des données, ou à régénérer |
| `page.tsx:74-108` | `ETAT_HERMES_VIDE` + 29 `annonce*` + `alarmeHermes` | `etat-hermes` | `ETAT_HERMES_VIDE` = **données d'exemple** ; le reste = pur | remplacer `ETAT_HERMES_VIDE` par l'état réel (`useState(realState)`) |
| `page.tsx:157` | `MODELES` | conste locale | 4 noms de modèles fictifs | liste réelle du pool |
| `page.tsx:159` | `TACHES_AUXILIAIRES` | conste locale | 5 noms de tâches | NON VÉRIFIÉ qu'elles existent dans le moteur |
| `page.tsx:2117-2133` | 16 `useState(…)` | init locales | valeurs initiales fictives | valeurs initiales = valeurs réelles |
| `ecrans-hermes.tsx:18` | `FAMILLES_OUTILS`, `GROUPES_OUTILS`, `HORS_APPLICATION`, `PROFILS_OUTILS`, `PROFIL_EN_USAGE` | `donnees-acces-outils` | tables (41 outils relevés sur le moteur) ; `allume` = défaut | table statique plausible ; l'état allumé vient de `etat.outils` |
| `ecrans-hermes.tsx:23-47` | `ADRESSE_MOTEUR`, `ETAPES`, `SOUL_MAX`, `SOUL_PAR_DEFAUT`, `avec*`, `annonce*` | `etat-hermes` | `ETAPES` = **3 lignes fictives** ; `SOUL_PAR_DEFAUT` = texte réel | `ETAPES` → journal réel ; adresse → config |
| `ecrans-hermes.tsx:369-370` | 2 `LigneValeur` chemins `C:\Users\you\…` | **dans le composant** | statique | prop `dossiers` |
| `ecrans-hermes.tsx:453-455` | 3 `LigneValeur` coffre | dans le composant | statique | prop `sources` |
| `ecrans-hermes.tsx:879` | `"Connected"` | dans le composant | statique | état de connexion |
| `ecrans-hermes.tsx:980` | `"Tavily · Key active"` + ancre `providers:tavily` | dans le composant | statique | déduit de l'état providers |
| `ecrans-hermes.tsx:1394` | `"Created on first use"` | dans le composant | statique | install id réel |
| `ecrans-hermes.tsx:987-988` | `LIEUX_TERMINAL`, `DELAIS_COMMANDE` | constes locales | listes d'options | OK si fixes |
| `panneau-moteur.tsx:15` | `NOTES_PUBLIEES_PROPRES`, `VERSION_PUBLIEE_LIEN` | `notes-moteur` | **notes de release v1.0.8 en dur** | notes du service |
| `panneau-moteur.tsx:16-24` | `VERSION_PUBLIEE`, `avec*` | `etat-hermes` | `VERSION_PUBLIEE` en dur | version publiée réelle |
| `fil-moteur.tsx:21-52` | `RECITS` (phrases + heures) | conste locale | **rejoué sur minuterie 9 s** | se brancher sur le vrai fil (`db/agent-motor.log`) |
| `fil-update.tsx:13-16, 27-40` | clés `DEMANDEE`/`TERMINEE`/`RECHARGEE`, `PHRASES` | constes locales | clés d'état local + **phrases rejouées** | vrai fil (`desktop/runtime/maj.log`) |
| `liste-documents.tsx:14-25` | `HORS_PROJET`, `cleSuppression`, `depassees`, `groupesVisibles`, `marquerVide`, `nomDe`, `octets`, `sansDocuments` | `documents-generes` | fonctions pures + **`DOCUMENTS_GENERES`** (3 fichiers lus le 23/12, `:27`) | passer l'inventaire en argument |
| `explorateur-skills.tsx:35-60` | `SKILLS_INSTALLES`, `ORIGINES` (comptes en dur), `CATEGORIES_SKILL`, clés, fonctions | `donnees-ajouts` | **19 skills + 4 comptes en dur** | `skills: SkillApercu[]` + `compte` par maison en argument |
| `explorateur-skills.tsx:62` | `TOTAL = 236` | conste locale | **constante** | total réel |
| `explorateur-skills.tsx:60` | `lueChaine` | `donnees-providers` | pure | OK |
| `explorateur-providers.tsx:32-69` | `AUTRE`, `CATALOGUE`, `FAMILLES`, `K`, `MODELES_*`, `STRATEGIES`, `TEST_ADRESSE`, fonctions | `donnees-providers` | **`OBJETS` via `objetsProviders`** ; `MODELES_*`/`TEST_ADRESSE` fictifs | `objets: ObjetDonnees[]` en argument de `objetsProviders` |
| `explorateur-providers.tsx:70` | `CATEGORIES`, `CATALOGUE_COMPTES`, `MOTS_ETAT` | `donnees-comptes` | catalogue réel (61) | OK |
| `explorateur-providers.tsx:84` | `cleEtatApercu`, `estParcours`, `etatEcran`, `testsInactifs` | `donnees-ajouts` | état d'aperçu | remplacer par l'état des appels |
| `recherche-tuiles.ts:8-22` | `CATEGORIES`, `ORIGINES`, clés, `skillsTous`, `objetsProviders`… | `donnees-*` | fonctions sur `etat` | OK si les listes sont injectées en amont |
| `recherche-reglages.tsx:22-23` | `ETIQUETTE`, `normaliser`, `PLIS_HERMES` | `explorateur-skills`, `recherche-hermes` | const + table statique | `PLIS_HERMES` → dérivé des données |
| `ecarts-origine.tsx:15-16` | types + `ancreLigne`, `cleDe` | — | pures | OK |
| `donnees-application.ts:8-11` | `FilUpdate`, `DEMANDEE…`, `inventaire…`, `ListeDocuments` | `fil-update`, `documents-generes`, `liste-documents` | composants + fonctions sur `etat` | les compléments reçoivent `etat` → OK |
| `donnees-outils.ts:18` | `objetsProviders` | `donnees-providers` | fonction | lit `etat` |
| `donnees-ajouts.ts:13-14` | `ecrireJson`, `lueJson`, `lueListe`, `OUTILS` | `donnees-providers`, `donnees-outils` | fonctions + table | OK |

**Le collage le plus diffus n'est pas un import** : c'est la **valeur d'exemple dans chaque ligne** (`valeur:` de `LigneDonnee`). `lue()` tombe dessus quand `etat.lire(cle)` est `undefined` (`page.tsx:752-754`). Donc la valeur d'exemple **est** le défaut affiché. Pour injecter du réel, deux voies : (a) pré-remplir `etat` avec les valeurs réelles sous les clés `cleDe(pli, gi, rang)` — clés **positionnelles**, fragiles si les tables changent ; (b) ajouter à `BaseLigne` une clé de réglage explicite (ex. `registre: "hermes.model"`) et faire lire `lue()` par cette clé.

---

## 8. États et gestes propres à la maquette (liste brute)

- Sélecteur d'état du pied, 6 états (`page.tsx:1953-1994`), clé `apercu:etat` — sur Skills et Providers seulement.
- « Engine off » → `testsInactifs` (`donnees-ajouts.ts:35`) → `moteurEteint`/`moteurArrete` (`page.tsx:2277, 2283-2284`) désactivent tout geste d'écriture (`commandeInerte` `:828`, `attendLeMoteur` `:830`, `CommandeEcran` `:1464`).
- « Pending — N settings applied on engine restart / in the next conversation / in the next session / in the next message » (`NotesVolet` `page.tsx:2013-2021`) : dit l'effet, n'écrit rien.
- « Saved — applied … » (`page.tsx:2246`) : note de 6 s (`:2322-2326`).
- « N settings changed · Restore » (`LigneEcart` `ecarts-origine.tsx:236`) : le compte se compare aux valeurs d'exemple ; Restore remet `ligne.origine ?? ligne.valeur` (`:121`).
- Point gris « modifié » (`MarqueModifie` `page.tsx:366`) : même comparaison.
- Liste « Changed settings » (`vueListe` `ecarts-origine.tsx:216`) : réutilise `ResultatsRecherche`.
- Les 4 points du rail : tous allumés au repos (§2).
- Fil moteur `FilMoteur` et fil app `FilUpdate` : rejoués sur minuterie, phrases en dur.
- « Update Hermes », « Check again », roll back (`PanneauMoteur` `:226-243`) : changent `versions`/`majMoteur`/`verifieeLe` en mémoire.
- Tous les `confirme:` des lignes de données : `Preset "…" applied.`, `Archive exported.`, `Pick a profile archive file.`, `Session preview.`, `Session imported.`, `Message copied.`, `Profile … created.`, `Maintenance completed.`, `Checked just now…`, `236 skills up to date.`, `Request sent.`, `Up to date — …`, `Connected to ….`, `Gateway disconnected…`, `Check started`, `List reloaded…`, `Account catalog reloaded…`. Affichent une note, n'appellent rien.
- « Export… » / « Delete… » (`donnees-application.ts:620, 626-639`) : posent `donnees:supprime:<titre>` ; aucun téléchargement.
- « Create the skill », « Install », « Update », « Update all », « Roll back » (Skills) : posent `skills:ajout:<nom>`, `skills:maj:faite`.
- Désinstallation d'un skill : `skills:retire:<nom>`.
- « Add a source », « Add a prompt », « Add an allowed command », « Add a refused command », « Block », « Add a repository or server », « Add » hooks : listes dans `<cle>:ajouts`.
- « Disconnect this gateway » / « Connect this gateway » : `etat.adresse`.
- « Use » / « Create » profile : `profils`. « Start » goal/reminder : `objectif`/`rappels`. « Create job » : `taches`.
- « Reset to default » personality : remet `SOUL_PAR_DEFAUT` en mémoire.
- `<Switch defaultChecked>` « Approval requests in the conversation » (`page.tsx:2906`) : **non contrôlé**, aucun état derrière.
- « Time zone » : `marquer("redemarrage")`, valeur en `useState` local (`page.tsx:2122`).
- Filtres Skills (Show/Topic), Providers (Afficher), recherche/filtre d'écran (`${ecran.id}:recherche`, `:categorie`) : état local.
- « Réessayer » des erreurs (`explorateur-skills.tsx:694`, `explorateur-providers.tsx:456, 460`) : remet `apercu:etat` à `"normal"`.
- Retour en haut à chaque changement d'entrée (`useRetourEnHaut` `page.tsx:2073-2082`).
- Échap = retour d'écran (`page.tsx:2311-2320`), fermeture recherche (`recherche-reglages.tsx:375-385`), fermeture liste modifiés (`ecarts-origine.tsx:156-167`).
- Focus rendu à la porte au retour (`page.tsx:2299-2304`).
- « This screen is not drawn yet in this preview. » (`page.tsx:1535`) : n'apparaît que pour un id inconnu (`ecransNonDessines` vides partout).

---

## 9. Question centrale : le panneau réel peut-il rendre les composants de l'aperçu avec un adaptateur ?

**Faisabilité : forte pour le rendu, moyenne pour la navigation.** Raisons : les primitives de dessin (`Ligne`, `Pli`, `Choix`, `Compteur`, `LigneReglage`, `LigneValeur`, `LigneChamp`…) sont pures — aucune ne lit un état global ; elles prennnent des valeurs ou un objet `outils` en prop. Le contrat d'injection existe déjà (`OutilsEntree` `page.tsx:760`, `OutilsEcran` `ecrans-hermes.tsx:53`, `OutilsGrille` `explorateur-skills.tsx:496`). Les shadcn utilisés (`@/components/ui/*`) sont ceux du panneau réel.

**Obstacles principaux :**
1. **Deux maisons d'état, deux contrats.** `EtatReglages` (clé/valeur plat, `lire/changer`) pour les 9 entrées de données ; `EtatHermes` (objet typé, `changer(MajHermes)`) pour les ~30 écrans d'Hermes écrits à la main. L'adaptateur doit fournir les deux, ou unifier.
2. **La valeur d'exemple est le défaut** (`lue()` `page.tsx:752`) et la clé d'une ligne est **positionnelle** (`cleDe(pli, gi, rang)`). Aucune ligne de donnée ne porte le nom d'une clé du registre `src/lib/settings.ts`. Sans clé explicite, l'adaptateur doit pré-remplir l'état sous des clés d'indices.
3. **Hermes écrit à la main + ancres statiques.** 11 plis et 5 écrans dans `page.tsx:2670-3070`/`2328-2597`, 24 écrans dans `ecrans-hermes.tsx`, ~175 ancres dans `CIBLES_HERMES`. Rien ne lie une ligne à un réglage. Soit on garde ces écrans et on injecte `EtatHermes` (le contrat existe), soit on les convertit en `EntreeDonnees`.
4. **Les gestes sont des notes.** `confirmer`, `apres`, `marque`, `tout` ne font qu'afficher. L'adaptateur doit remplacer `confirmer`/`enregistrer`/`marquer` par de vrais appels (les routes du panneau réel existent déjà — NON VÉRIFIÉ ici, hors périmètre) et décider du modèle d'attente (Pending/Save).
5. **Skills et Providers lisent des tables en dur** via `skillsTous`/`objetsProviders` (`SKILLS_INSTALLES`, `OBJETS`, `TOTAL=236`, comptes d'`ORIGINES`). Il faut ajouter un paramètre « source » à ces fonctions ou passer les listes en prop de `GrilleSkills`/`GrilleProviders`.

**Ce qu'il faudrait décider :**
- Où vit l'état : un store de page (comme aujourd'hui) alimenté par les hooks du panneau réel, ou les hooks existants branchés directement dans `OutilsEntree`.
- Une clé de réglage explicite par ligne (`BaseLigne.registre`) pour remplacer les clés positionnelles — touche `donnees-types.ts`, `ecarts-origine.tsx`, `recherche-reglages.tsx`.
- Hermes : garder les écrans à la main avec injection `EtatHermes` (le moins de travail), ou les réécrire en données (le plus homogène).
- Le sort des états d'aperçu (`apercu:etat`, Engine off, Loading, Empty, Error) : les remplacer par les états réels des hooks, garder `EtatEcran` comme contrat.
- Les 4 points du rail : les garder calculés (ils le sont déjà) mais sur l'état réel.
