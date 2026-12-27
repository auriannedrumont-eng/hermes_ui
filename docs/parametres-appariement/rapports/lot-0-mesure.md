# Lot 0 — l'outil de mesure « aperçu contre application »

Date : 27/12/2026. Chantier 7 « Le rendu ».
Règle : l'aperçu fait foi pour ce qui se voit ; l'application, pour les données et les gestes.
Un lot n'est fini que si une MESURE dit « 0 écart » entre l'aperçu servi et l'application servie.
Ce lot n'a modifié aucun fichier du dépôt, sauf ce rapport. Effet à l'écran : AUCUN.

## 1. Ce qui est livré

| Livrable | Chemin |
| --- | --- |
| L'outil de mesure | `F:/hermes/data/skills/software-development/hermes-web/scripts/appariement-mesure.py` |
| Son mode d'emploi | `F:/hermes/data/skills/software-development/hermes-web/references/appariement-mesure.md` |
| Squelettes de référence de l'aperçu | `F:/hermes/data/cache/appariement/reference/` — 172 JSON (86 vues × 2 tailles), 283 captures, `index.json` |
| Le rapport de départ (verdicts) | `F:/hermes/data/cache/appariement/comparer/20261227-depart/` — `verdicts.json`, 174 verdicts, 466 captures, `rapport.md`, `gestes.jsonl`, `vues/` |
| La preuve de stabilité | `F:/hermes/data/cache/appariement/apercu/20261227-stabilite/` — 172 verdicts, 0 écart |
| Ce rapport | `F:/hermes_web/docs/parametres-appariement/rapports/lot-0-mesure.md` |

L'outil couvre **87 vues** : la coquille, Hermes (entrée, 11 plis, 28 écrans), Skills, Providers, Tools & extensions, Conversations, Modes, Appearance, General, Data & Privacy, System — et, côté application seulement, Presets.
Chaque vue est mesurée aux deux tailles : **1440×900** et **390×844**.

## 2. Comment lancer l'outil

Dans `browser_exec`, session par défaut, sur l'onglet déjà ouvert (ne pas relancer ni rebâtir l'application) :

```python
exec(compile(open(r'F:/hermes/data/skills/software-development/hermes-web/scripts/appariement-mesure.py', encoding='utf-8').read(), 'mesure', 'exec'), globals())
```

Puis un des trois modes :

```python
mode_reference()                                                          # squelettes de l'aperçu → reference/
mode_comparer(horodate='20261227-depart', depuis_reference=True)           # aperçu contre application → rapport
mode_apercu(horodate='20261227-stabilite')                                # aperçu actuel contre référence (0 écart attendu)
```

Filtres utiles : `vues='Hermes'` (une entrée), `vues=['hermes', 'hermes-pli-model']` (des vues), `vues='pre:hermes-ecran-'`, `tailles=['1440x900']`.
Un passage complet se découpe en plusieurs appels (la connexion du harnais tombe vers 40 mesures par appel) ; les modes **fusionnent** avec le `verdicts.json` du dossier : on relance avec le même `horodate`, rien n'est perdu.
Détails, table des vues, signification du verdict et limites : `references/appariement-mesure.md`.

## 3. Compte des vues couvertes, par entrée et par taille

Chaque vue est mesurée à 1440×900 et à 390×844. « Côté aperçu » / « Côté application » = nombre de vues ouvrables de ce côté. « Non mesurables » compte des verdicts (vue × taille).

| Entrée | Vues | Côté aperçu | Côté application | Verdicts 1440×900 | Verdicts 390×844 | Mesurables | Non mesurables |
| --- | --- | --- | --- | --- | --- | --- | --- |
| coquille | 1 | 1 | 1 | 1 | 1 | 2 | 0 |
| Hermes | 40 | 40 | 33 | 40 | 40 | 66 | 14 |
| Skills | 3 | 3 | 3 | 3 | 3 | 6 | 0 |
| Providers | 3 | 3 | 3 | 3 | 3 | 6 | 0 |
| Tools & extensions | 6 | 6 | 6 | 6 | 6 | 12 | 0 |
| Conversations | 15 | 15 | 14 | 15 | 15 | 28 | 2 |
| Presets | 1 | 0 | 1 | 1 | 1 | 0 | 2 |
| Modes | 8 | 8 | 8 | 8 | 8 | 16 | 0 |
| Appearance | 1 | 1 | 1 | 1 | 1 | 2 | 0 |
| General | 1 | 1 | 1 | 1 | 1 | 2 | 0 |
| Data & Privacy | 3 | 3 | 2 | 3 | 3 | 2 | 4 |
| System | 5 | 5 | 3 | 5 | 5 | 6 | 4 |
| **Total** | **87** | **86** | **76** | **87** | **87** | **148** | **26** |

- 87 vues dans la table ; 86 existent dans l'aperçu (Presets n'existe que dans l'application) ; 76 sont ouvrables dans l'application aujourd'hui (11 vues de l'aperçu n'y ont pas d'équivalent ouvrable, voir § 6).
- 174 verdicts = 87 vues × 2 tailles. 148 mesurables, 26 non mesurables (13 vues × 2 tailles).
- Référence : 172 squelettes (86 vues × 2 tailles) et 283 captures.

## 4. Tableau des verdicts de départ (27/12/2026, avant tout lot)

Lecture : **FORME** = géométrie, couleurs, bordures, rayons, ombres, cadre ; **TEXTE** = texte hors valeur ; **VALEUR** = texte d'un contrôle ou d'une valeur grisée à droite (la donnée réelle diffère de l'exemple : attendu) ; **seul ap/app** = éléments présents d'un seul côté.
Une case `—` avec « ABSENT… » = vue non mesurable.
Verdict « ÉCARTS » = au moins un écart de forme ; « OK » = 0 forme et 0 texte.

| Vue | FORME 1440 | TEXTE 1440 | VALEUR 1440 | seul 1440 ap/app | FORME 390 | TEXTE 390 | VALEUR 390 | seul 390 ap/app | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| coquille | 12 | 0 | 0 | 3 / 7 | 3 | 0 | 0 | 0 / 11 | ÉCARTS |
| hermes | 34 | 0 | 5 | 4 / 8 | 27 | 0 | 5 | 6 / 14 | ÉCARTS |
| hermes-pli-model | 44 | 0 | 9 | 5 / 12 | 49 | 0 | 9 | 8 / 12 | ÉCARTS |
| hermes-pli-instructions | 45 | 0 | 9 | 8 / 36 | 49 | 1 | 8 | 11 / 36 | ÉCARTS |
| hermes-pli-memoire | 36 | 0 | 8 | 15 / 25 | 41 | 0 | 8 | 18 / 25 | ÉCARTS |
| hermes-pli-capabilities | 38 | 0 | 7 | 7 / 12 | 43 | 0 | 7 | 10 / 12 | ÉCARTS |
| hermes-pli-permissions | 35 | 1 | 7 | 9 / 4 | 40 | 1 | 7 | 12 / 4 | ÉCARTS |
| hermes-pli-privacy | 38 | 0 | 9 | 3 / 3 | 43 | 0 | 9 | 6 / 3 | ÉCARTS |
| hermes-pli-limites | 42 | 0 | 10 | 3 / 3 | 47 | 0 | 10 | 6 / 3 | ÉCARTS |
| hermes-pli-automation | 33 | 0 | 6 | 4 / 26 | 38 | 0 | 6 | 7 / 26 | ÉCARTS |
| hermes-pli-commandes | — | — | — | — | — | — | — | — | ABSENT DE L'APPLICATION |
| hermes-pli-profiles | 40 | 0 | 7 | 3 / 24 | 45 | 0 | 7 | 6 / 24 | ÉCARTS |
| hermes-pli-engine | 44 | 0 | 7 | 6 / 77 | 49 | 0 | 7 | 9 / 77 | ÉCARTS |
| hermes-ecran-advanced-parameters | — | — | — | — | — | — | — | — | ABSENT DE L'APPLICATION |
| hermes-ecran-auxiliary-models | 30 | 1 | 6 | 2 / 72 | 34 | 1 | 6 | 5 / 72 | ÉCARTS |
| hermes-ecran-subagents | 33 | 1 | 2 | 4 / 46 | 37 | 1 | 2 | 7 / 46 | ÉCARTS |
| hermes-ecran-fallback-models | 20 | 1 | 2 | 3 / 43 | 24 | 1 | 2 | 6 / 43 | ÉCARTS |
| hermes-ecran-personality-style | — | — | — | — | — | — | — | — | ABSENT DE L'APPLICATION |
| hermes-ecran-project-instructions | — | — | — | — | — | — | — | — | ABSENT DE L'APPLICATION |
| hermes-ecran-web-search | — | — | — | — | — | — | — | — | ABSENT DE L'APPLICATION |
| hermes-ecran-tool-access | 133 | 13 | 12 | 109 / 47 | 137 | 13 | 12 | 112 / 47 | ÉCARTS |
| hermes-ecran-terminal-files | 13 | 4 | 1 | 9 / 39 | 17 | 4 | 1 | 12 / 39 | ÉCARTS |
| hermes-ecran-rules-blocklist | 39 | 5 | 6 | 9 / 37 | 43 | 5 | 6 | 12 / 37 | ÉCARTS |
| hermes-ecran-checkpoints | 28 | 2 | 1 | 11 / 36 | 32 | 2 | 1 | 14 / 36 | ÉCARTS |
| hermes-ecran-saved-logins | — | — | — | — | — | — | — | — | ABSENT DE L'APPLICATION |
| hermes-ecran-personal-data | 12 | 1 | 0 | 5 / 31 | 16 | 1 | 0 | 8 / 31 | ÉCARTS |
| hermes-ecran-usage-metrics | 15 | 1 | 1 | 4 / 31 | 19 | 1 | 1 | 7 / 31 | ÉCARTS |
| hermes-ecran-monitoring | 23 | 1 | 1 | 3 / 31 | 27 | 1 | 1 | 6 / 31 | ÉCARTS |
| hermes-ecran-local-network | 8 | 1 | 0 | 4 / 31 | 12 | 1 | 0 | 7 / 31 | ÉCARTS |
| hermes-ecran-agent-runs | 14 | 1 | 0 | 7 / 36 | 18 | 1 | 0 | 10 / 36 | ÉCARTS |
| hermes-ecran-loop-guardrails | 40 | 1 | 0 | 18 / 44 | 44 | 1 | 0 | 21 / 44 | ÉCARTS |
| hermes-ecran-tool-output | 16 | 1 | 0 | 8 / 37 | 20 | 1 | 0 | 11 / 37 | ÉCARTS |
| hermes-ecran-context-files | 10 | 1 | 0 | 6 / 35 | 14 | 1 | 0 | 9 / 35 | ÉCARTS |
| hermes-ecran-worktrees | 20 | 1 | 0 | 7 / 40 | 24 | 1 | 0 | 10 / 40 | ÉCARTS |
| hermes-ecran-scheduled-jobs | 32 | 2 | 3 | 11 / 37 | 35 | 2 | 3 | 15 / 38 | ÉCARTS |
| hermes-ecran-goals-reminders | — | — | — | — | — | — | — | — | ABSENT DE L'APPLICATION |
| hermes-ecran-agent-profiles | 24 | 3 | 3 | 4 / 41 | 28 | 3 | 3 | 7 / 41 | ÉCARTS |
| hermes-ecran-import-export | 25 | 3 | 2 | 4 / 32 | 29 | 3 | 2 | 7 / 32 | ÉCARTS |
| hermes-ecran-engine-update | 18 | 2 | 2 | 12 / 99 | 22 | 2 | 2 | 15 / 99 | ÉCARTS |
| hermes-ecran-engine-connection | 26 | 4 | 1 | 10 / 103 | 28 | 4 | 0 | 14 / 104 | ÉCARTS |
| hermes-ecran-engine-steps | 26 | 8 | 0 | 11 / 91 | 31 | 8 | 0 | 14 / 91 | ÉCARTS |
| skills | 38 | 4 | 9 | 26 / 19 | 22 | 4 | 5 | 28 / 21 | ÉCARTS |
| skills-catalog | 26 | 0 | 4 | 6 / 21 | 31 | 0 | 4 | 9 / 21 | ÉCARTS |
| skills-fiche-premiere | 10 | 6 | 2 | 5 / 3 | 27 | 6 | 2 | 8 / 3 | ÉCARTS |
| providers | 47 | 1 | 12 | 8 / 12 | 31 | 1 | 8 | 10 / 18 | ÉCARTS |
| providers-add | 4 | 1 | 2 | 3 / 2 | 18 | 1 | 2 | 6 / 2 | ÉCARTS |
| providers-fiche-premiere | 37 | 9 | 4 | 11 / 2 | 42 | 9 | 4 | 14 / 2 | ÉCARTS |
| tools-extensions | 35 | 0 | 4 | 3 / 8 | 30 | 0 | 4 | 5 / 14 | ÉCARTS |
| tools-extensions-pli-mcp | 26 | 1 | 4 | 8 / 6 | 36 | 1 | 4 | 11 / 6 | ÉCARTS |
| tools-extensions-pli-plugins | 42 | 3 | 4 | 14 / 8 | 50 | 3 | 4 | 17 / 8 | ÉCARTS |
| tools-extensions-pli-hooks | 32 | 0 | 4 | 2 / 4 | 39 | 0 | 4 | 5 / 4 | ÉCARTS |
| tools-extensions-add | 17 | 1 | 3 | 3 / 21 | 19 | 2 | 2 | 6 / 21 | ÉCARTS |
| tools-extensions-event-hooks | 16 | 1 | 0 | 4 / 29 | 20 | 1 | 0 | 7 / 29 | ÉCARTS |
| conversations | 30 | 0 | 0 | 14 / 21 | 23 | 0 | 0 | 16 / 27 | ÉCARTS |
| conversations-pli-dossier-de-travail | 27 | 0 | 0 | 21 / 15 | 32 | 0 | 0 | 24 / 15 | ÉCARTS |
| conversations-pli-nouvelles-conversations | 28 | 0 | 0 | 24 / 15 | 33 | 0 | 0 | 27 / 15 | ÉCARTS |
| conversations-pli-barre-envoi | 27 | 0 | 0 | 34 / 15 | 32 | 0 | 0 | 37 / 15 | ÉCARTS |
| conversations-pli-voix | 25 | 0 | 0 | 24 / 15 | 30 | 0 | 0 | 27 / 15 | ÉCARTS |
| conversations-pli-pendant-un-tour | 23 | 0 | 0 | 23 / 15 | 28 | 0 | 0 | 26 / 15 | ÉCARTS |
| conversations-pli-modeles-et-prompts | 25 | 0 | 2 | 16 / 13 | 30 | 0 | 2 | 19 / 13 | ÉCARTS |
| conversations-pli-historique | 22 | 0 | 0 | 26 / 15 | 27 | 0 | 0 | 29 / 15 | ÉCARTS |
| conversations-pli-documents | 22 | 0 | 0 | 18 / 15 | 27 | 0 | 0 | 21 / 15 | ÉCARTS |
| conversations-pli-statistiques | 21 | 0 | 0 | 19 / 15 | 26 | 0 | 0 | 22 / 15 | ÉCARTS |
| conversations-ecran-modeles-favoris | 22 | 2 | 0 | 15 / 17 | 25 | 2 | 0 | 18 / 17 | ÉCARTS |
| conversations-ecran-prompts | 12 | 1 | 0 | 9 / 21 | 15 | 1 | 0 | 12 / 21 | ÉCARTS |
| conversations-ecran-presets | 12 | 1 | 0 | 10 / 21 | 15 | 1 | 0 | 13 / 21 | ÉCARTS |
| conversations-ecran-chiffres-usage | 10 | 1 | 0 | 6 / 22 | 13 | 1 | 0 | 9 / 22 | ÉCARTS |
| conversations-ecran-reglages-modifies | — | — | — | — | — | — | — | — | ABSENT DE L'APPLICATION |
| presets | — | — | — | — | — | — | — | — | ABSENT DE L'APERÇU |
| modes | 55 | 0 | 8 | 1 / 273 | 48 | 0 | 8 | 3 / 279 | ÉCARTS |
| modes-pli-chat | 51 | 0 | 8 | 4 / 266 | 56 | 0 | 8 | 7 / 266 | ÉCARTS |
| modes-pli-plan | 53 | 0 | 9 | 4 / 266 | 58 | 0 | 8 | 7 / 266 | ÉCARTS |
| modes-pli-code | 56 | 0 | 10 | 3 / 265 | 57 | 0 | 8 | 7 / 266 | ÉCARTS |
| modes-pli-comparer | 60 | 0 | 10 | 5 / 264 | 62 | 0 | 8 | 9 / 265 | ÉCARTS |
| modes-pli-debat | 88 | 1 | 11 | 19 / 257 | 90 | 1 | 9 | 23 / 258 | ÉCARTS |
| modes-pli-conseil | 82 | 1 | 11 | 13 / 259 | 84 | 1 | 9 | 17 / 260 | ÉCARTS |
| modes-pli-auto | 105 | 1 | 13 | 18 / 251 | 98 | 1 | 9 | 25 / 255 | ÉCARTS |
| appearance | 38 | 0 | 0 | 21 / 25 | 32 | 0 | 0 | 23 / 31 | ÉCARTS |
| general | 34 | 0 | 0 | 12 / 18 | 27 | 0 | 0 | 14 / 24 | ÉCARTS |
| data-privacy | 30 | 1 | 1 | 6 / 49 | 23 | 1 | 1 | 8 / 55 | ÉCARTS |
| data-privacy-ecran-documents | — | — | — | — | — | — | — | — | NON MESURABLE |
| data-privacy-ecran-export-delete | — | — | — | — | — | — | — | — | ABSENT DE L'APPLICATION |
| system | 18 | 0 | 0 | 4 / 16 | 11 | 0 | 0 | 6 / 22 | ÉCARTS |
| system-pli-application | 15 | 0 | 1 | 8 / 8 | 20 | 0 | 1 | 11 / 8 | ÉCARTS |
| system-pli-demarrage | 14 | 0 | 0 | 30 / 9 | 19 | 0 | 0 | 33 / 9 | ÉCARTS |
| system-ecran-whats-new | — | — | — | — | — | — | — | — | ABSENT DE L'APPLICATION |
| system-ecran-update-history | — | — | — | — | — | — | — | — | ABSENT DE L'APPLICATION |

Totaux (148 verdicts mesurables) : **FORME 4 952**, **TEXTE 192**, **VALEUR 502**, **d'un seul côté — aperçu 1 878**, **d'un seul côté — application 7 814**.
Aucune vue n'est à 0 écart aujourd'hui : c'est le point de départ attendu.

### Où se concentrent les écarts de forme

| Motif (`quoi`) | Occurrences |
| --- | --- |
| `boite` (position ou taille) | 2 505 |
| `rayon` | 710 |
| `bordure` | 551 |
| `fond` | 335 |
| `couleur` | 213 |
| `etendu` (pli ouvert / fermé) | 179 |
| `cadre-boite` | 148 |
| `cadre-bordure` | 136 |
| `cadre-rayon` | 68 |
| `desactive` | 49 |
| `ombre` | 40 |
| `cadre-fond` | 12 |

## 5. Les 10 écarts les plus visibles

1. **Le cadre.** L'aperçu est une carte flottante centrée : boîte `[290, 24, 860, 820]`, une seule bordure à droite (`1px solid rgba(245,255,255,0.1)`), rayon 22 px à droite. L'application est une fenêtre collée au bord gauche : `[0, 0, 860, 900]`, bordée des deux côtés. 148 verdicts sur 148 le constatent (`cadre-boite`, `cadre-bordure`).
2. **Le menu : 11 entrées contre 10, et un pied de version.** L'application ajoute « Presets » entre Conversations et Modes, et « service v1.3.0 » en pied de menu. Les entrées suivantes glissent : « Modes » +46,5 px, « Appearance » +47,5 px, « System » +51,5 px (vue `coquille`, 1440×900).
3. **La recherche du menu.** Aperçu : un champ (`input`, 12,5 px, graisse 500, boîte `[48, 57, 137, 19]`). Application : une liste déroulante ARIA (`combobox`, 14 px, graisse 400, boîte `[16, 50, 175, 32]`). Deux signatures différentes : l'élément est compté d'un seul côté de chaque côté.
4. **Les entrées du menu : 36 px de haut contre 35, graisse 500 contre 600.** Dans l'aperçu les boutons du menu sont en 12,5 px / 600 ; dans l'application 12,5 px / 500. Avec « Presets », le décalage vertical s'accumule jusqu'à 51,5 px.
5. **Hermes : 18 px entre le titre et le premier pli.** Premier pli à y = 61,5 dans l'aperçu, 79,5 dans l'application ; tout le contenu d'Hermes suit (`hermes-pli-engine` : 44 écarts de forme, dont tous les plis décalés de 18 px).
6. **Le pli « Quick commands » n'existe pas dans l'application.** L'aperçu l'affiche (« None ») ; l'application n'a pas ce pli (présent d'un seul côté — aperçu). Conséquence : un décalage d'appariement sur « Profiles » / « Engine » dans la vue `hermes`.
7. **Hermes › Capabilities › « Tool access » : un écran d'un côté, un dépli de l'autre.** L'aperçu ouvre un écran (« Tool access », 109 éléments propres à l'aperçu) ; l'application déplie sur place et garde toute la liste d'Hermes au-dessus (47 éléments propres à l'application). 133 écarts de forme, 13 de texte — le plus gros verdict de la mesure. Même mécanique pour « Rules & blocklist », « Checkpoints », « Personal data », « Local network », « Engine steps »…
8. **Skills et Providers : fond et largeur.** L'aperçu est bord à bord avec le fond de carte `#1f1e1d` (1430 × 1166 pour Skills, 1440 × 820 pour Providers) ; l'application est en `#151312` sur 1440 × 900. L'application ajoute un bouton « Back » et une recherche propre à l'entrée (« Search skills », « Search in Providers »).
9. **Providers : la liste réelle remplace les sections de l'aperçu.** L'aperçu montre les sections SERVICES et LOCAL MODELS (« OpenRouter 3 keys · 12 models », « Z.AI 1 key · 4 models », « NVIDIA Key rejected »), l'application les fiches réelles (« z.ai Coding Plan 2 keys · 13 models », « opencode 1 key · 63 models », « OpenRouter 1 key · 46 models »). Valeurs attendues ; en forme : 47 écarts, titres et compteurs (« All 71 » contre « All 68 », « Accounts 61 » contre « Accounts 60 »).
10. **Modes et les descriptions en ligne grise.** L'application déplie les modes en cartes (jusqu'à 273 éléments propres à l'application dans la vue `modes`) ; l'aperçu montre des lignes avec « + » (valeurs « + » contre « − »). Et sous presque chaque nom l'application ajoute une ligne de description en 12,5 px gris (ex. « For new conversations — … » sous « Model »), comptée d'un seul côté — application.

## 6. Vues non mesurables (26 verdicts = 13 vues × 2 tailles)

| Vue | Tailles | Pourquoi |
| --- | --- | --- |
| `presets` | 1440 et 390 | ABSENT DE L'APERÇU : l'aperçu n'a pas cette entrée ; l'application a été mesurée (2 captures) |
| `hermes-pli-commandes` | 1440 et 390 | ABSENT DE L'APPLICATION : le pli « Quick commands » n'existe pas |
| `hermes-ecran-advanced-parameters` | 1440 et 390 | ABSENT DE L'APPLICATION : pas de porte « Advanced parameters » (pas de réglages d'expert) |
| `hermes-ecran-personality-style` | 1440 et 390 | ABSENT DE L'APPLICATION : pas de porte « Personality & style » |
| `hermes-ecran-project-instructions` | 1440 et 390 | ABSENT DE L'APPLICATION : pas de porte « Project instructions » |
| `hermes-ecran-web-search` | 1440 et 390 | ABSENT DE L'APPLICATION : l'interrupteur « Web search » est en place, sans porte |
| `hermes-ecran-saved-logins` | 1440 et 390 | ABSENT DE L'APPLICATION : pas de porte « Saved logins » |
| `hermes-ecran-goals-reminders` | 1440 et 390 | ABSENT DE L'APPLICATION : pas de porte « Goals & reminders » |
| `conversations-ecran-reglages-modifies` | 1440 et 390 | ABSENT DE L'APPLICATION : outil de maquette (« Changed settings ») |
| `data-privacy-ecran-documents` | 1440 et 390 | NON MESURABLE : la porte « No project » de l'application ne s'ouvre pas au clic (constat de la matrice § 4.4) ; l'aperçu, lui, ouvre l'écran « Generated documents » |
| `data-privacy-ecran-export-delete` | 1440 et 390 | ABSENT DE L'APPLICATION : pas de porte « Export or delete » |
| `system-ecran-whats-new` | 1440 et 390 | ABSENT DE L'APPLICATION : pas de porte « What's new » |
| `system-ecran-update-history` | 1440 et 390 | ABSENT DE L'APPLICATION : pas de porte « Update history » |

Ces vues ne sont pas comptées comme écarts : leur absence est un fait, à traiter (ou non) par les lots suivants.
Tout le reste est mesuré aux deux tailles.

## 7. Stabilité de l'outil (mode `apercu` contre la référence)

Passe `apercu` sur les 86 vues de l'aperçu, aux deux tailles, après la référence :

| Mesure | Valeur |
| --- | --- |
| Verdicts | 172 |
| Écarts de forme | 0 |
| Écarts de texte | 0 |
| Écarts de valeur | 0 |
| Éléments d'un seul côté | 0 |
| Non mesurables | 0 |

Sortie : `F:/hermes/data/cache/appariement/apercu/20261227-stabilite/`.
L'outil est donc stable : remesurer l'aperçu rend exactement la référence. Un découpage de `src/app/parametres-apercu/page.tsx` peut être jugé sur ce mode.

## 8. Gestes joués et empreinte du moteur

Gestes permis et seulement eux : ouvrir, naviguer dans le menu, déplier un pli, ouvrir une porte, Échap, remettre le défileur à zéro, retirer le focus.
Le garde-fou refuse tout contrôle de valeur (interrupteur, curseur, case, radio, onglet, liste déroulante, champ) et tout bouton d'action (`Save`, `Add`, `Delete`, `Erase`, `Update`, `Test`, `Upload`, `Install`, `Create`, `Restore`, `Export`…). Voir `references/appariement-mesure.md`.
Journal des gestes : `comparer/20261227-depart/gestes.jsonl` et `apercu/20261227-stabilite/gestes.jsonl`.

Empreinte de `F:/hermes_web/data/config.yaml` :

| Moment | SHA-256 |
| --- | --- |
| avant le lot 0 | `bbce199e507fbf91d2024d6fccda96bbba31586e4444b36efc33176c0242cc07` |
| après la référence | `bbce199e507fbf91d2024d6fccda96bbba31586e4444b36efc33176c0242cc07` |
| après le comparatif de départ | `bbce199e507fbf91d2024d6fccda96bbba31586e4444b36efc33176c0242cc07` |
| après la passe de stabilité | `bbce199e507fbf91d2024d6fccda96bbba31586e4444b36efc33176c0242cc07` |
| à la fin du lot | `bbce199e507fbf91d2024d6fccda96bbba31586e4444b36efc33176c0242cc07` |

Rien ne s'est écrit chez le moteur.

## 9. Ce que l'outil ne voit pas (rappel)

Clavier, focus, survol, fenêtres surgissantes (listes déroulantes déployées, menus, confirmations), gestes qui écrivent, animations, mise en forme interne d'un contrôle (nom + valeur lus comme un texte), images et icônes, contenu hors conteneur, tailles intermédiaires (640 px), défilement horizontal, rendu des polices, erreurs console.
Détail complet : `references/appariement-mesure.md`, section « Limites connues ».

## 10. Suite

- Les lots suivants se jugent avec `mode_comparer(horodate='<lot>', depuis_reference=True)` : même mesure, même table, mêmes verdicts.
- Un lot est fini quand les vues de son périmètre rendent `forme == 0` et `un_seul_cote == {0, 0}` (les `valeur` restent attendues, les `texte` doivent tomber à 0).
- Après le lot 1b (chemins d'ouverture alignés), `_CHEMIN_APP = "commun"` fait jouer à l'application le même chemin que l'aperçu (`menu › pli › porte`), avec repli sur le chemin actuel.
