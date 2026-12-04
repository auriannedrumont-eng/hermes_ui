# Audit CRAP 2026-11 — crapper (unclebob) sur hermes_ui

Chantier mené le 2026-11-25 en trois phases, puis refactoring en trois vagues.
Formule : `CRAP = CC² × (1 − couverture)³ + CC`. Seuils Uncle Bob : ≤ 5 risque
faible · 5-30 à surveiller · > 30 complexe et sous-testé.

Contrainte centrale : la suite autonome du repo tourne sous **bun (JavaScriptCore)**,
invisible pour c8 (V8) — vérifié empiriquement (`NODE_V8_COVERAGE` ne produit rien
sous bun). La couverture TypeScript était donc non mesurable (0 %) ; les tests
Vitest ajoutés au mini-service en sont la **première couverture mesurable**.

## Contenu

| Fichier | Rôle |
| --- | --- |
| `audit-cc30.txt` | Phase 1 — audit des 44 fonctions de production CC ≥ 30 (1052 fonctions analysées), familles A-E. |
| `couverture-reelle.txt` | Phase 2 + vagues 1 à 4 + séances UI du 25/11 (vagues 5 à 7) — rapport de couverture réelle (Vitest 5.1 + @vitest/coverage-v8) et journal des vagues de refactoring, cibles suivantes incluses. |
| `suite-tests.log` | Preuves de validation brutes de la dernière séance (fichier LOCAL — `*.log` gitignore, non commité comme les précédents) : tsc ×3, eslint, suite autonome 33/33, gardes de source, Vitest 144/144, QA DOM dédiée Composer 25/25, preuve VERBATIM du découpage Composer (12 plages, 728 lignes), classement crapper après la vague 7 (Lot 6 : le log est celui de la séance vague 7 — en-tête « vague 7 UI : StorageSection + SystemSection » vérifié). |
| `refactoring.patch` | Vagues 1+2+3+4 + séances UI (vagues 5 à 7) — patch unifié `git diff HEAD` (nouveaux fichiers inclus via `git add -N`). Vérifié `git apply --check` sur HEAD propre. |
| `table-crap.txt` | Snapshot crapper complet après la vague 7 du 25/11 (fonction, namespace, CC, couverture, CRAP) — contient SystemSection 55 et StorageSection 54. |
| `rapport-crap-complet.txt` | Sortie brute de `crapper --use-existing-coverage` après la vague 7 du 25/11 (SystemSection présent). |
| `crap.edn` | Métriques au format EDN pour uml-viewer. |
| `hotspots.json` | Les 62 fonctions de production CC ≥ 30 après la vague 7 du 25/11 (chunks .next/ exclus de l'extraction ; 60 → 62 au passage des sous-registres, cf. couverture-reelle.txt §F), avec spans et décompte des décisions (if/ternaire/&&/…). |
| `digest-hotspots.txt` | Digest de lecture des hotspots : en-tête de fichier, signature, corps (le Top 15 = entrées 1-15). |
| `lcov-mini-service.info` | LCOV Vitest du mini-service (store-messages 81,8-100 %, providers-validate 100 %, parseRepoInput 100 %, models 100 %, modes 98 %, prompts 97 %, fiches 95 %, parseModelOptions 100 %). |
| `p1-conversations-avant.txt` / `p1-conversations-apres.txt` | P1 (30/11) — classement crapper de `handlers/conversations.ts` AVANT (worktree détaché HEAD f93376c) et APRÈS (fichier réel) : registres 78/75/73/56/13 → 1, 26 fonctions de module 2-36. |
| `p1-preuve-verbatim.txt` / `p1-sondes.txt` | P1 — sortie de `preuve_p1_verbatim.py` sur le fichier réel (81 formes, 26 corps identiques) ; sondes socket `db/sonde-p1-conversations.mjs` 27/27 et tour réel `db/sonde-p1-tour.mjs` 5/5. |
| `p2-regenerate-apres.txt` / `p2-preuve-verbatim.txt` / `p2-sonde.txt` | P2 (30/11) — classement crapper du fichier APRÈS (chatRegenerate 36 → 27) ; preuve verbatim (liste blanche exacte, 4 corps identiques) ; sonde socket chat:regenerate 9/9. |
| `p3-run-turn-apres.txt` / `p3-preuve-verbatim.txt` / `p3-sondes.txt` | P3-a (30/11) — classement crapper du fichier APRÈS (runAssistantTurn 77 → 28) ; preuve par rejeu de la chaîne (octet par octet) ; tour WS réel (deltas) + sonde regenerate 9/9. |
| `p3b-use-hermes-chat-avant.txt` / `-apres.txt` / `p3b-preuve-verbatim.txt` / `p3b-verifs.txt` | P3-b (02/12) — classement crapper du hook AVANT (HEAD 0de35bc, arbre propre) et APRÈS (useHermesChat 88 → 16, projectionServeur 22 max) ; preuve par rejeu (octet par octet) ; vérifications du jour (tsc ×3, eslint comparé, Vitest 144/144, suite 24/38 mêmes échecs, rendu servi). |
| `p3c-socket-events-avant.txt` / `-apres.txt` / `p3c-preuve-verbatim.txt` / `p3c-verifs.txt` | P3-c (02/12) — classement crapper du fichier AVANT (HEAD cb88c9f, arbre propre) et APRÈS (useChatSocketEvents 81 → 10, surHello 11 max) ; preuve par rejeu (octet par octet) ; vérifications du jour (tsc ×3, eslint comparé, Vitest 144/144, suite 23/38 mêmes échecs, rendu servi). |
| `p3d-turn-actions-avant.txt` / `-apres.txt` / `p3d-preuve-verbatim.txt` | P3-d (02/12) — classement crapper du fichier AVANT (HEAD 9dd3786, arbre propre) et APRÈS (useTurnActions 70 → 9, regenererTour 19 max) ; preuve par rejeu (octet par octet) ; tsc ×3, eslint 0/0, Vitest 144/144 (rendu servi vérifié à la clôture du lot). |
| `p4a-page-avant.txt` / `-apres.txt` / `p4a-preuve-verbatim.txt` | P4-a (02/12) — classement crapper de la page AVANT (HEAD 39f48ef) et APRÈS (HermesWebPage 93 → 26, gesteClavier 17 max) ; preuve par rejeu page + hook (octet par octet) ; tsc ×3, eslint 0/0, Vitest 144/144. |
| `p4b-webchat-section-avant.txt` / `-apres.txt` / `p4b-preuve-verbatim.txt` / `p4b-verifs.txt` | P4-b (03/12) — classement crapper de l'écran AVANT (HEAD e7567d7) et APRÈS (WebchatSection 75 → 21, valeursFormulaires 20 max) ; preuve par rejeu sur git show (octet par octet) ; tsc ×3, eslint 0/0, Vitest 144/144, suite (14 noms identiques + 1 échec environnement), pile relevée par Hermes-Web.exe, rendu servi (Réglages avancés, clics réels). |
| `p4c-providers-section-avant.txt` / `-apres.txt` / `p4c-preuve-verbatim.txt` / `p4c-verifs.txt` | P4-c (03/12) — classement crapper du fichier AVANT (HEAD 304dcdc) et APRÈS (ProviderCard 69 → 4, ReglagesAvancesFournisseur 11 max) ; preuve par rejeu sur git show (octet par octet) ; tsc ×3, eslint 0 erreur (1 avertissement antérieur), Vitest 144/144, suite (13 noms identiques + 2 EBUSY pile vivante), pile relevée par Hermes-Web.exe, rendu servi (DOM identique avant/après, clics réels). |
| `p4d-model-picker-avant.txt` / `-apres.txt` / `p4d-preuve-verbatim.txt` / `p4d-verifs.txt` | P4-d (03/12) — classement crapper du fichier AVANT (HEAD 346170f) et APRÈS (ModelPicker 57 → 22, LigneModele 16 max) ; preuve par rejeu sur git show (octet par octet) ; tsc ×3, eslint 0/0, Vitest 144/144, suite (13 noms identiques + 2 EBUSY pile vivante), pile relevée par Hermes-Web.exe (incident dotenv réparé), rendu servi (DOM du popover identique avant/après, clics réels). |
| `p4e-mode-picker-avant.txt` / `-apres.txt` / `p4e-preuve-verbatim.txt` / `p4e-verifs.txt` | P4-e (03/12) — classement crapper du fichier AVANT (HEAD d0a6121) et APRÈS (ModePicker 56 → 18, ListeModes 12 max) ; preuve par rejeu sur git show (octet par octet) ; tsc ×3, eslint 0/0, Vitest 144/144, suite (13 noms identiques + 2 EBUSY pile vivante), pile relevée par Hermes-Web.exe, rendu servi (DOM du popover identique avant/après en modes Chat et Débat, clics réels). |
| `lot-p4-classement.txt` / `lot-p4-crap-{interface,service,outillage}.txt` | Clôture du lot P4 (03/12) — classement crapper après lot, trois passes, delta contre hotspots.json (baisses du chantier, hausses hors lot, prochain candidat AddProviderPanel 37) ; build final build-rev = HEAD 139, rendu servi contrôlé sur les trois surfaces. |
| `p4f-providers-section-avant.txt` / `-apres.txt` / `p4f-preuve-verbatim.txt` / `p4f-verifs.txt` | P4-f (03/12) — classement crapper du fichier AVANT (HEAD 2cf2365) et APRÈS (AddProviderPanel 37 → 7, ajouterFournisseur 14 max) ; preuve par rejeu sur git show (octet par octet) ; tsc ×3, eslint 0 erreur (1 avertissement antérieur), Vitest 144/144, suite (13 noms identiques + 2 EBUSY pile vivante), pile relevée par Hermes-Web.exe (python portable réparé après l'étape dépendances), rendu servi (DOM identique avant/après, clics et clavier réels, garde « Adresse requise » exercée). |
| `p4g-artifact-panel-avant.txt` / `-apres.txt` / `p4g-preuve-verbatim.txt` / `p4g-verifs.txt` / `p4g-crap-interface.txt` | P4-g (03/12) — classement crapper du fichier AVANT (HEAD 8d2b70c) et APRÈS (ArtifactBody 78 → 8, BarreOutils 13 max), et passe interface après P4-f + P4-g (548 fonctions, 24 au-dessus de 30, max 57 — ArtifactBody sort des hausses) ; preuve par rejeu sur git show (octet par octet) ; tsc ×3, eslint 0 erreur (5 avertissements antérieurs), Vitest 144/144, suite (13 noms identiques + 2 EBUSY pile vivante), pile relevée par Hermes-Web.exe, rendu servi du panneau d'artefact IDENTIQUE avant/après en 4 états (Interactif, Miniature, Code, Code + wrap). |
| `p4h-use-conversations-avant.txt` / `-apres.txt` / `p4h-preuve-verbatim.txt` / `p4h-verifs.txt` | P4-h (03/12) — classement crapper du hook AVANT (HEAD e445f9f) et APRÈS (useConversations 46 → 16, ouvrirConversation 19 max) ; preuve par rejeu sur git show (octet par octet) ; tsc ×3, eslint 0/0, Vitest 144/144, suite (13 noms identiques + 2 EBUSY pile vivante), pile relevée par Hermes-Web.exe (python portable réparé une 2e fois), rendu servi : 2 ouvertures IDENTIQUES (DOM de <main>), création + suppression d'une conversation aux mêmes observables. |
| `p4i-chat-header-avant.txt` / `-apres.txt` / `p4i-preuve-verbatim.txt` / `p4i-verifs.txt` | P4-i (03/12) — classement crapper du fichier AVANT (HEAD 4561adf) et APRÈS (ChatHeader 37 → 8, MenuPartage 10 max) ; preuve par rejeu sur git show (octet par octet) ; tsc ×3, eslint 0/0, Vitest 144/144, suite (13 noms identiques + 2 EBUSY pile vivante), pile relevée par Hermes-Web.exe (aucun incident), rendu servi : DOM du <header> IDENTIQUE dans 4 états, menus Partager/Exporter identiques, infobulle du prompt. |
| `hausses-p4-classement.txt` / `hausses-p4-crap-{interface,service,outillage}.txt` | Clôture des hausses hors lot (03/12) — classement crapper après P4-f/g/h/i, trois passes, delta contre hotspots.json (interface 558 fonctions, 22 au-dessus de 30, max 57 ; plus aucune hausse dans l'interface ; prochaines cibles AgentMotorBlocs 57, SystemSection 55…). |
| `p4j-agent-motor-card-avant.txt` / `-apres.txt` / `p4j-crap-interface.txt` / `p4j-preuve-verbatim.txt` / `p4j-preuve-dom.txt` / `p4j-dom-{avant,apres,apres-reverifier,apres-1312}.json` / `p4j-verifs.txt` | P4-j (03/12) — classement crapper du fichier AVANT (HEAD eaaee2b) et APRÈS (AgentMotorBlocs 57 → 1, ApercuNotes 15 max) et de l'interface entière (565 fonctions, 21 au-dessus de 30, max 55) ; preuve par rejeu sur git show (octet par octet) ; preuve DOM segment par segment de la carte Hermes dans 4 états (JSON capturés avant/après) ; tsc ×3, eslint 1/1 identiques et antérieurs, Vitest 144/144, suite (13 noms identiques + 2 EBUSY pile vivante), pile relevée par Hermes-Web.exe (incident dotenv réparé), rendu servi identique. |
| `p4k-system-section-avant.txt` / `-apres.txt` / `p4k-crap-interface.txt` / `p4k-preuve-verbatim.txt` / `p4k-preuve-dom.txt` / `p4k-dom-{avant,apres}.json` / `p4k-verifs.txt` | P4-k (03/12) — classement crapper du fichier AVANT (HEAD 8303d87) et APRÈS (SystemSection 55 → 2, feuille max 10) et de l'interface entière (577 fonctions, 20 au-dessus de 30, max 54) ; preuve par rejeu sur git show (octet par octet) ; preuve DOM segment par segment de la page Système et de sa carte application dans 3 états (défaut, en vol « Vérification… », après clic — JSON capturés avant/après) ; tsc ×3, eslint 0/1 identiques et antérieurs, Vitest 144/144, suite (15 noms identiques, 2 EBUSY pile vivante), pile relevée par Hermes-Web.exe (reconstruction naturelle), rendu servi identique. |
| `p4l-extension-row-avant.txt` / `-apres.txt` / `p4l-crap-interface.txt` / `p4l-cliquet.txt` / `p4l-preuve-verbatim.txt` / `p4l-preuve-dom.txt` / `p4l-dom-{avant,apres,apres-verifier}.json` / `p4l-verifs.txt` | P4-l (03/12) — classement crapper du fichier AVANT (HEAD 2c9118c) et APRÈS (ExtensionRow 54 → 4, feuille max 11) et de l'interface entière (586 fonctions, 19 au-dessus de 30, max 54) ; cliquet contre p4k (0 grossie) ; preuve par rejeu sur git show (octet par octet) ; preuve DOM octet pour octet de la page Outils & extensions et de ses cartes dans 4 états (replié, dépôt déplié, serveur déplié, boîte « Retirer ? » — deux lignes temporaires posées/retirées par `db/sonde-p4l-extensions.mjs`) ; tsc ×3, eslint 0/0, Vitest 144/144, suite (15 noms identiques, 2 EBUSY pile vivante), pile relevée par Hermes-Web.exe (reconstruction naturelle ; dotenv cassé par l'étape dépendances, réparé), rendu servi identique. |
| `p4m-storage-section-avant.txt` / `-apres.txt` / `p4m-crap-interface.txt` / `p4m-cliquet.txt` / `p4m-preuve-verbatim.txt` / `p4m-preuve-dom.txt` / `p4m-dom-{avant,apres}.json` / `p4m-verifs.txt` | P4-m (03/12) — classement crapper du fichier AVANT (HEAD f5de2ac) et APRÈS (StorageSection 54 → 11, feuille max 12) et de l'interface entière (592 fonctions, 18 au-dessus de 30, max 54) ; preuve par rejeu sur git show (octet par octet) ; preuve DOM octet pour octet de la page Stockage et du dialogue Paramètres dans 7 états (défaut, recherche avec/sans résultat, clic en-tête, tri nom, filtre type, filtre + tri taille — JSON capturés avant/après) ; tsc ×3, eslint 1/1 identique et antérieur, Vitest 144/144, suite (12 noms identiques + agent-resolution EXDEV environnemental), pile relevée par Hermes-Web.exe (marqueur falsifié : HEAD = marqueur), rendu servi identique. |
| `p4n-use-chat-stream-avant.txt` / `-apres.txt` / `p4n-crap-interface.txt` / `p4n-cliquet.txt` / `p4n-preuve-verbatim.txt` / `p4n-preuve-tour.txt` / `p4n-tour-{avant,apres}.json` / `p4n-verifs.txt` | P4-n (03/12) — classement crapper du fichier AVANT (HEAD 9156204) et APRÈS (useChatStream 54 → 5, feuille max 14) et de l'interface entière (602 fonctions, 17 au-dessus de 30, max 52) ; preuve par rejeu sur git show (octet par octet) ; preuve par DEUX TOURS RÉELS du chat (message « pong », avant/après) : squelettes de page relevés pendant le vol, identiques après neutralisation des identifiants auto-générés, bulle utilisateur identique octet pour octet, 0 erreur console ; tsc ×3, eslint 2 erreurs / 5 avertissements (antérieurs), Vitest 144/144, suite (12 noms identiques + agent-resolution EXDEV), pile relevée par Hermes-Web.exe après l'échec phase 0 du lanceur (Python portable effacé par la suite — cause tracée). |
| `fix151-verifs.txt` | Correctif (151) (03/12) — lanceur/tests : la suite autonome n'efface plus le Python portable (pythonCandidates(agentDir, portableRoot?), épreuve sur dossier temporaire + empreinte du vrai portable) et le drapeau portable-python.flag n'interdit plus rien (règle (83), ps1 et sh) — tsc ×3, eslint, gardes (20 noms identiques + 3 gardes [151]), test seul 4 ECHEC + crash → 15/15, suite 25/38 avant/après, preuve lanceur par Hermes-Web.exe (drapeau frais + portable absent → réinstallation) |
| `p4o-agent-motor-card-avant.txt` / `-apres.txt` / `p4o-crap-interface.txt` / `p4o-cliquet.txt` / `p4o-preuve-verbatim.txt` / `p4o-preuve-dom.txt` / `p4o-preuve-dom-boot.txt` / `p4o-dom-{avant,apres,apres-boot}.json` / `p4o-suite-{avant,apres}.txt` / `p4o-suite-compare.txt` / `p4o-verifs.txt` | P4-o (03/12) — classement crapper du fichier AVANT (HEAD 2b444e1) et APRÈS (AgentMotorCard 52 → 4, feuille max 11) et de l'interface entière (611 fonctions, 16 au-dessus de 30, max 47) ; preuve par rejeu sur git show (octet par octet) ; preuve DOM par 4 états de la carte Hermes capturés par clics souris réels, AVANT et APRÈS IDENTIQUES octet par octet après la re-sonde (au boot : seul insert = bloc « Cause connue », donnée) ; build servi prouvé par l'empreinte des clés de deps dans le chunk ; clic réel « Revérifier » ; tsc ×3, eslint identique à l'avant, Vitest 144/144, suite (11 noms identiques + agent-resolution EXDEV). |
| `p4p-message-list-avant.txt` / `-apres.txt` / `p4p-crap-interface.txt` / `p4p-cliquet.txt` / `p4p-preuve-verbatim.txt` / `p4p-preuve-fil.txt` / `p4p-fil-{avant,apres}.json` / `p4p-suite-{avant,apres}.txt` / `p4p-suite-compare.txt` / `p4p-verifs.txt` | P4-p (03/12) — classement crapper du fichier AVANT (HEAD acbe5f7) et APRÈS (MessageList 47 → 5, feuille max 12) et de l'interface entière (624 fonctions, 15 au-dessus de 30, max 45) ; preuve par rejeu sur git show (octet par octet) ; preuve du FIL SERVI par 3 états à gestes réels (accueil identique octet par octet, conversation existante identique après neutralisation de 2 identifiants Radix, tour réel « pong » : bulle utilisateur et squelette FIN identiques même bruts, 0 erreur console) ; build servi prouvé par l'empreinte des clés de deps dans le chunk ; tsc ×3, eslint identique à l'avant, Vitest 144/144, suite (11 noms identiques + agent-resolution EXDEV). |
| `p4q-composer-avant.txt` / `-apres.txt` / `p4q-crap-interface.txt` / `p4q-cliquet.txt` / `p4q-preuve-verbatim.txt` / `p4q-preuve-compositeur.txt` / `p4q-compositeur-{avant,apres}.json` / `p4q-suite-{avant,apres}.txt` / `p4q-suite-compare.txt` / `p4q-verifs.txt` | P4-q (03/12) — classement crapper du fichier AVANT (HEAD afcf470) et APRÈS (Composer 45 → 3, feuille max 15) et de l'interface entière (630 fonctions, 14 au-dessus de 30, max 44) ; preuve par rejeu sur git show (octet par octet) ; preuve du COMPOSITEUR SERVI par 7 états (repos, frappe, menu slash, glisser-déposer, brouillon effacé) IDENTIQUES octet par octet avant/après + envoi réel « pong » ; build servi prouvé par l'empreinte d'une clé de deps dans le chunk ; tsc ×3, eslint identique à l'avant, Vitest 144/144, suite (11 noms identiques + agent-resolution EXDEV). |
| `p4r-sidebar-avant.txt` / `-apres.txt` / `p4r-crap-interface.txt` / `p4r-cliquet.txt` / `p4r-preuve-verbatim.txt` / `p4r-preuve-sidebar.txt` / `p4r-sidebar-{avant,apres}.json` / `p4r-suite-{avant,apres}.txt` / `p4r-suite-compare.txt` / `p4r-verifs.txt` | P4-r (03/12) — classement crapper du fichier AVANT (HEAD 68bab3b) et APRÈS (Sidebar 44 → 5, feuille max 16) et de l'interface entière (640 fonctions, 13 au-dessus de 30, max 43) ; preuve par rejeu sur git show (octet par octet) ; preuve de la SIDEBAR SERVI par 13 états IDENTIQUES EN BRUT avant/après (recherche, renommage, sous-dossier, dossier ouvert depuis les résultats, deux glisser-déposer réels sans mutation, liaison disque) ; build servi prouvé par le sha256 du chunk et deux clés de deps dans le minifié ; tsc ×3, eslint 0/0 avant et après, Vitest 144/144, suite (11 noms identiques + agent-resolution EXDEV). |
| `p4s-version-popover-avant.txt` / `-apres.txt` / `p4s-crap-interface.txt` / `p4s-cliquet.txt` / `p4s-preuve-verbatim.txt` / `p4s-preuve-popover.txt` / `p4s-popover-{avant,apres}.json` / `p4s-suite-{avant,apres}.txt` / `p4s-suite-compare.txt` / `p4s-verifs.txt` | P4-s (03/12) — classement crapper du fichier AVANT (HEAD 0b9a0b3) et APRÈS (VersionPopover 43 → 1, feuille max 14) et de l'interface entière (649 fonctions, 12 au-dessus de 30, max 43) ; preuve par rejeu sur git show (octet par octet) ; preuve du POPOVER SERVI par 5 états identiques (badge v2, liste, sélection, étiquette inline, réouverture) sur une v2 d'essai TEMPORAIRE (insérée puis supprimée, 4 → 3 vérifié) ; build servi prouvé par le sha256 du chunk et la clé `journal:` dans le minifié ; tsc ×3, eslint 0/0 avant et après, Vitest 144/144, suite (11 noms identiques + agent-resolution EXDEV). |
| `p4t-cibles-avant.txt` / `p4t-motor-card-apres.txt` / `p4t-crap-interface.txt` / `p4t-cliquet.txt` / `p4t-preuve-verbatim.txt` / `p4t-preuve-dom.txt` / `p4t-moteur-{avant,apres}.json` / `p4t-suite-{avant,apres}.txt` / `p4t-suite-compare.txt` / `p4t-verifs.txt` | P4-t (03/12) — classement crapper du fichier AVANT (HEAD ae7d69d) et APRÈS (AgentMotorEnTete 43 → 1, feuille max 14 : ActionsEntete) et de l'interface entière (655 fonctions, 11 au-dessus de 30, max 40) ; preuve par rejeu sur git show (octet par octet) ; preuve DOM de la carte moteur SERVIE : section `#t-motor` (9 889 octets) et son en-tête (2 628 octets) IDENTIQUES octet par octet AVANT/APRÈS, captures par gestes réels sur :81 ; build servi prouvé par le sha256 du chunk (ancien chunk P4-s 404) et un BUILD_ID postérieur au source ; tsc ×3, eslint 1/1 identiques et antérieurs, Vitest 144/144, suite (11 noms identiques + agent-resolution EXDEV). |
| `p4u-guard-avant.txt` / `p4u-guard-apres.txt` / `p4u-crap-interface.txt` / `p4u-cliquet.txt` / `p4u-preuve-verbatim.txt` / `p4u-preuve-garde.txt` / `p4u-garde-{avant,apres}.json` / `p4u-suite-{avant,apres}.txt` / `p4u-suite-compare.txt` / `p4u-verifs.txt` | P4-u (03/12) — classement crapper du fichier AVANT (HEAD e1ceaf1) et APRÈS (SingleTabGuard 40 → 14, feuille max 8 : creerRecharge) et de l'interface entière (664 fonctions, 10 au-dessus de 30, max 40) ; preuve par rejeu sur git show (octet par octet, 14 reprises de nom comptées) ; preuve DOM du bandeau « un seul onglet » SERVI par deux onglets réels sur :81 : 1 729 octets IDENTIQUES octet par octet à l'apparition et après la fenêtre de fermeture ; build servi prouvé par le chunk du bandeau (seule copie sur disque, même sha256 sur :81) et un BUILD_ID postérieur au source ; tsc ×3, eslint 0/0 avant et après, Vitest 144/144, suite (11 noms identiques + agent-resolution EXDEV ; pool-ghost-streams EBUSY si la pile vit). |
| `p4v-modes-avant.txt` / `p4v-modes-apres.txt` / `p4v-crap-interface.txt` / `p4v-cliquet.txt` / `p4v-preuve-verbatim.txt` / `p4v-preuve-modes.txt` / `p4v-modes-{avant,apres}.json` / `p4v-suite-{avant,apres}.txt` / `p4v-suite-compare.txt` / `p4v-verifs.txt` | P4-v (03/12) — classement crapper du fichier AVANT (HEAD 5511190) et APRÈS (ModesSection 40 → 6, feuille max 11 : lireDefautsModes) et de l'interface entière (676 fonctions, 9 au-dessus de 30, max 39) ; preuve par rejeu sur git show (octet par octet, 27 tranches, 4 reprises) ; preuve DOM de la section « Modes de chat » SERVIE : 72 162 caractères IDENTIQUES octet par octet, 13 textareas des deux côtés ; build servi prouvé par le chunk de la section (seule copie du texte, même sha256 sur :81) et un BUILD_ID postérieur au source ; tsc ×3, eslint 1 avertissement avant → 0/0 après, Vitest 144/144, suite (11 noms identiques + agent-resolution EXDEV). |
| `p4w-settings-avant.txt` / `p4w-settings-apres.txt` / `p4w-crap-interface.txt` / `p4w-cliquet.txt` / `p4w-preuve-verbatim.txt` / `p4w-preuve-reglages.txt` / `p4w-reglages-{avant,apres}.json` / `p4w-suite-{avant,apres}.txt` / `p4w-suite-compare.txt` / `p4w-verifs.txt` | P4-w (03/12) — classement crapper du fichier AVANT (HEAD a0c8047) et APRÈS (useChatSettings 39 → 7, feuille max 11) et de l'interface entière (681 fonctions, 8 au-dessus de 30, max 38) ; preuve par rejeu sur git show (octet par octet, 5 tranches dont 1 reprise) ; preuve DOM des réglages SERVIES : compositeur (10 739 caractères) et popover du sélecteur de modèle (50 291 caractères, bloc effort compris) IDENTIQUES octet par octet ; build servi prouvé par le chunk du hook (même sha256 sur :81) et un BUILD_ID postérieur au source ; tsc ×3, eslint 0/0 avant et après, Vitest 144/144, suite (11 noms identiques + agent-resolution EXDEV). |
| `p4x-composer-avant.txt` / `p4x-composer-apres.txt` / `p4x-crap-interface.txt` / `p4x-cliquet.txt` / `p4x-preuve-verbatim.txt` / `p4x-preuve-saisie.txt` / `p4x-saisie-{avant,apres}.json` / `p4x-suite-{avant,apres}.txt` / `p4x-suite-compare.txt` / `p4x-verifs.txt` | P4-x (03/12) — classement crapper du fichier AVANT (HEAD 62335e3) et APRÈS (ComposerSaisie 38 → 1, feuille max 15 : toucheSaisie) et de l'interface entière (689 fonctions, 7 au-dessus de 30, max 36) ; preuve par rejeu sur git show (octet par octet) ; preuve DOM de la rangée de saisie SERVIE par gestes réels (frappe « / », Flèche bas, Échap, effacement) : 4 états identiques, comportement identique, 0 erreur console (ordre d'attributs du bouton d'envoi neutralisé, dit) ; build servi prouvé par le chunk de la rangée (même sha256 sur :81) et un BUILD_ID postérieur au source ; tsc ×3, eslint 1 avertissement antérieur avant et après, Vitest 144/144, suite (11 noms identiques + agent-resolution EXDEV). |
| `p4y-profiles-avant.txt` / `p4y-profiles-apres.txt` / `p4y-crap-interface.txt` / `p4y-cliquet.txt` / `p4y-preuve-verbatim.txt` / `p4y-preuve-profils.txt` / `p4y-profils-{avant,apres}.json` / `p4y-suite-{avant,apres}.txt` / `p4y-suite-compare.txt` / `p4y-verifs.txt` | P4-y (03-04/12) — classement crapper du fichier AVANT (HEAD f8c0b6a) et APRÈS (ProfilesSection 36 → 7, feuille max 7) et de l'interface entière (700 fonctions, 6 au-dessus de 30, max 36) ; preuve par rejeu sur git show (octet par octet, 7 reprises dont la boucle réécrite) ; preuve DOM de la section « Profils » SERVIE par 5 états à gestes réels (liste vide, formulaire, profil de sonde créé, dialogue, après suppression) identiques, liste rendue à zéro vérifiée ; build servi prouvé par le chunk de la section (même sha256 sur :81) ; tsc ×3, eslint 0/0 avant et après, Vitest 144/144, suite (11 noms identiques + agent-resolution EXDEV). |
| `p4z-avant.txt` / `p4z-apres.txt` / `p4z-crap-interface.txt` / `p4z-cliquet.txt` / `p4z-preuve-verbatim.txt` / `p4z-panneau-preuve-verbatim.txt` / `p4z-attach-preuve-verbatim.txt` / `p4z-ecrans-{avant,apres}.json` / `p4z-ecrans-compare.txt` / `p4z-suite-{avant,apres}.txt` / `p4z-suite-compare.txt` / `p4z-verifs.txt` | P4-z (04/12) — classement crapper des trois fichiers AVANT (HEAD decfbe4) et APRÈS (useSystemPrompts 36 → 15, PromptPanelBody 36 → 1, AttachDiskDialog 31 → 9 ; feuille max 11) et de l'interface entière (725 fonctions, 3 au-dessus de 30, max 30) ; preuve par rejeu sur git show octet par octet sur les trois fichiers (7 corps, 10 blocs dont 8 reprises, 11 tranches) ; preuve DOM SERVIE du panneau « Prompt de la conversation » et de la modale « Ajouter un dossier » par sept états à gestes réels, identiques en brut ET en forme canonique, sans aucune écriture (prompt jamais enregistré, preset jamais créé, aucun dossier coché, champ « Nouveau dossier » jamais validé) ; sélecteur natif neutralisé (c'est le repli maison qui est testé, dit) ; build servi prouvé par le chunk du panneau (chaîne du panneau + clé `onAppliquer` NOUVELLE, même sha256 sur :81) et un BUILD_ID postérieur au source ; tsc ×3, eslint identique au HEAD sur les trois fichiers, Vitest 144/144, suite (11 noms identiques + agent-resolution EXDEV). |
| `p5n-crap-outillage.txt` / `p6a-crap-outillage.txt` / `p6a-cliquet.txt` / `p6a-garde-{avant,apres}.txt` / `p6a-suite.txt` / `p6a-verifs.txt` | P6-a (04/12) — zone OUTILLAGE (`scripts/`, jamais auditée en P5) : mesure (376 puis 403 fonctions, médiane 4, max 183), cliquet P4 → P5 (une seule fonction grossie : main de `test-source-guards` 128 → 138), découverte que les gardes de source étaient ROUGES depuis P4-n (20 échecs, corps de handlers déplacés en fonctions nommées), gardes ré-aimées sur les corps + preuve par casse volontaire, découpage de `main` en 26 feuilles (138 → 3, sortie du script identique au caractère près) ; tsc -p scripts 0, eslint 0/0, suite 25/38 (12 échecs antérieurs et environnementaux, dits). |
| `p6b-suite-avant.txt` / `p6b-suite.txt` / `p6b-verifs.txt` | P6-b (04/12) — FIABILITÉ DE LA SUITE : 25/38 → **34/38**, 2 ignorés, 2 échecs EBUSY nommés (pile vivante). Cinq causes de code, pas du bruit : `new URL(...).pathname` rend `/F:/…` sous Windows (`fileURLToPath`, 13 fichiers / 25 occurrences) ; base jetable purgée seulement à la fin (purge au boot) ; verrou ((127)) ignoré des bancs (`scripts/banc-projet.ts`) ; faux binaire POSIX (`EFTYPE`, partie B ignorée sous Windows) ; le runner extrayait le nom du test par `split("/")` alors que Windows écrit `\` (le service de fixture n'était jamais démarré → `basename`). WAL après SIGTERM déclaré SANS OBJET sous Windows (pas de SIGTERM ; SQLite réintègre à la réouverture). |

## Refactoring — bilan des quatre vagues + séances UI (corps VERBATIM)

| Fonction initiale | CC avant | CC après | Unités extraites |
| --- | --- | --- | --- |
| useHermesChat | 287 | 86 | use-chat-socket-events (81), use-conversations (42), use-turn-actions (70), use-attachments-wiring (12) — vagues 3+4 |
| registerConversationsHandlers | 261 | 1 | 5 sous-registres (13-77) |
| registerProvidersExtensionsHandlers | 239 | 1 | 4 sous-registres (6-114) |
| createLlmPool | 218 | 69 | llm-streams.ts : streamAnthropicTurn 57, streamOpenAiTurn 47, buildUserPayload 10, stallGuardFor 4, readErrorBody 11 ; createPoolCatalog 35 |
| buildMessages | 186 | 1 | 5 builders domaine (18-73), fusion par spread |
| registerSettingsSystemHandlers | 157 | 1 | 7 sous-registres thématiques (8-50) |
| AgentMotorCard | 179 | 52 | 3 sous-cartes feuilles VERBATIM : AgentMotorEnTete 43, AgentMotorBlocs 57, AgentMotorReplis 30 — séance UI 25/11 (QA DOM dédiée 41/41) |
| Sidebar | 138 | 74 | 5 feuilles VERBATIM (Recherche 8, Dossiers 8, Historique 2, Statut 13, Dialogues 15) + 2 algorithmes de module purs (computeSearchTree 11, reorderProjectsFlat 15) — vague 5 UI 25/11, 23 plages prouvées au HEAD |
| Composer | 110 | 45 | 7 feuilles VERBATIM (Recouvrement 2, Slash 2, Puces 2, Saisie 38, Barre 23, Alertes 3, Pied 2) — vague 6 UI 25/11, 12 plages (728 lignes) prouvées au HEAD, QA DOM dédiée 25/25 |
| runAssistantTurn | 147 | 84 | 7 étapes module-level (3-24) — vague 4 |
| registerProvidersHandlers | 114 | 96 | validations d'URL/clés → providers-validate.ts (8 helpers purs testés) — vague 4 |
| registerArtifactsSharesHandlers | 59 | 1 | 3 sous-registres (14-28) — vague 4 |
| registerExtensionsHandlers | 95 | 94 | validations → providers-validate.ts — vague 4 |
| buildMessageVersionsMethods | 73 | 73 | COUVERTURE réelle 91,8 % via Store jetable (CRAP 5402 → 75,9) — vague 4 + D-02 |
| buildConversationMethods | 40 | 40 | COUVERTURE réelle 98,5 % (CRAP 1640 → 40) — vague 4 |
| registerConversationLifecycle / Project / Turn / MessageAndStop / Compaction (conversations.ts) | 73 / 78 / 75 / 56 / 13 | 1 | helper `repondre(cb, data)` (76 idiomes retirés, 5 laissés) + 26 handlers en fonctions de module VERBATIM (2 à 36) — P1, 30/11 |
| chatRegenerate (conversations.ts) | 36 | 27 | 4 feuilles de module VERBATIM (tour 8 · restauration 3 · duos 1), maximum du fichier retombé à chatSend 29 — P2, 30/11 |
| runAssistantTurn (turn-runner.ts) | 77 | 28 | idiome varianteSeule ×14, 8 feuilles (preparerTour 19 · runConnecteurStage · creerEmetteurOutil · runOrchestreStage · resoudreSessionMoteur · systemPromptGateway · runWebchatStage · 3 closures d'émission) — P3-a, 30/11 |
| useHermesChat (use-hermes-chat.ts) | 88 | 16 | 10 feuilles de module VERBATIM (projectionServeur 22 · baseContexteDe 14 · promptInfoDe · etatTourDe · modeEffectifDe · chargerPromptActif · suivreChangementPrompt · appliquerChangementMode · appliquerListeModeles · brancherGateway), corps découpés programmatiquement, preuve par rejeu — P3-b, 02/12 |
| useChatSocketEvents (use-chat-socket-events.ts) | 81 | 10 | 24 feuilles de module VERBATIM (max surHello 11), payload + deps déstructuré sous son nom, corps découpés programmatiquement, preuve par rejeu — P3-c, 02/12 |
| useTurnActions (use-turn-actions.ts) | 70 | 9 | 8 feuilles de module VERBATIM (regenererTour 19 · envoyerMessage 17 · modifierMessage 10), wrappers en deps explicites (tableaux inchangés), corps découpés programmatiquement, preuve par rejeu — P3-d, 02/12 |
| useConversations (use-conversations.ts) | 46 | 16 | 2 feuilles de module VERBATIM (ouvrirConversation 19 · nouvelleConversation 13 — deps en `Pick<ConversationsDeps, …>` sous le même nom, useCallback d'origine en wrappers, tableaux de deps inchangés), les 6 petits callbacks restent dans le hook, preuve par rejeu sur git show — P4-h, 03/12 |
| ChatHeader (chat/chat-header.tsx) | 37 | 8 | 1 hook VERBATIM (useCopyShareLink 3) + 7 composants feuille (MenuPartage 10 · PastillePrompt 5 · BoutonParametres · BoutonSidebar · StatutConnexion · TitreConversation 4 · MenuExport 3 — JSX verbatim, fragments, ouvrants réémis), props du même nom, preuve par rejeu sur git show — P4-i, 03/12 |
| AgentMotorBlocs (settings/agent-motor-card.tsx) | 57 | 1 | 2 hooks VERBATIM (useFilOperation 8 · useCopieMessage 2) + 1 fonction pure (messageDiagnostic 11) + 4 composants feuille (ApercuNotes 15 · LigneFil 11 · FilLive 9 · ScenarioProbleme 7 — JSX verbatim, fragments, ouvrants réémis, états locaux descendus, `key={i}` sur l'appel LigneFil), corps d'avant le return tranché par lignes, preuve par rejeu sur git show — P4-j, 03/12 |
| SystemSection (settings/system-section.tsx) | 55 | 2 | 3 hooks VERBATIM (useVerificationMaj 1 · useJournalMaj 10 · useSynchroUpdateDispo 6) + 9 feuilles de fonction (sondeMajCheck 10 · demanderMaj 7 · reprendreJournal 7 · appliquerJournal 6 · lireJournalMaj 4 · jalonDuFil 4 · libelleVerification 4 · brancherRelaisJournal 3 · sondeSilence 3 — corps de callbacks, deps déstructurés sous le même nom, wrappers d'une ligne à deps inchangés), JSX verbatim, preuve par rejeu sur git show — P4-k, 03/12 |
| ExtensionRow (settings/extensions-section.tsx) | 54 | 4 | 5 feuilles de module VERBATIM (basculerExtension 5 · verifierExtension 9 · mettreAJourExtension 7 · epinglerExtension 5 · retirerExtension 3 — api/toast/setters en deps déstructurés sous le même nom, handlers d'origine en wrappers d'une ligne) + 1 fonction pure (libellesExtension 10 — les quatre dérivations) + 3 composants feuille (ExtensionEntete 5 · ActionsExtension 11 · DernieresModifications 4 — JSX verbatim, ouvrants réémis), boîte « Retirer ? » et conteneur du corps déplié restés dans la carte, preuve par rejeu sur git show — P4-l, 03/12 |
| StorageSection (settings/storage-section.tsx) | 54 | 11 | 6 feuilles de fonction VERBATIM (annulerSuppression 12 · supprimerVersion 11 · nettoyerProjet 10 · chargerInventaire 8 · resultatsDuGroupe 4 · totauxDe 4 — corps de callbacks, deps déstructurés sous le même nom, wrappers à deps inchangés), état, pushToast, effet de montage et JSX verbatim, preuve par rejeu sur git show — P4-m, 03/12 |
| useChatStream (hooks/use-chat-stream.ts) | 54 | 5 | 10 feuilles de fonction VERBATIM (echouerStream 14 · cloreStream 8 · ajouterEvenementOutil 7 · pousserDeroule 7 · declarerTourMort 5 · noticeDeSilence 5 · poserStatutStream 5 · accumulerDelta 3 · accumulerRaisonnement 3 · ouvrirStream 2 — corps des handlers socket stream:* / mode:flow, de la notice de silence et du release de la vigie ; deps déstructurés sous le même nom, enveloppes d'une ligne au même paramètre, types de payload recopiés par le script), état, effets et retour de même forme, preuve par rejeu sur git show — P4-n, 03/12 |
| AgentMotorCard (settings/agent-motor-card.tsx) | 52 | 4 | 9 feuilles de fonction VERBATIM (useMotorChamps 11 · surEtatMoteur 9 · appliquerJournalLog 7 · problemeDetecte 7 · useVerifieLabel 6 · demanderMiseAJour 5 · demanderRetourArriere 5 · demanderVerification 5 · surChangementMoteur 2 — corps du useCallback appliqueLog, des deux callbacks socket du useEffect (resté dans l'orchestrateur, deps verbatim), du useMemo verifieLabel, des dérivations et des trois demandes ; deps déstructurés sous le même nom, enveloppes d'une ligne au même paramètre), états, useEffect, demander et JSX verbatim, preuve par rejeu sur git show — P4-o, 03/12 |
| MessageList (chat/message-list.tsx) | 47 | 5 | 13 feuilles VERBATIM (useSuiviBas 12 · EnVol 10 · LignesFil 9 · CarteErreurTour 5 · etatDuFil 4 · dernierIdAssistant 3 · etatDeroule 3 · BoutonRetourBas 2 · NoticeSilence 2 · SkeletonChargement 2 · AccueilVide 1 · BandeauHorsLigne 1 · useReglagesDeroule 1 — 5 feuilles de fonction pour la logique d'avant le return, refs du suivi du bas créés dans leur hook ; 8 composants en fragment pour les blocs `{cond ? (` qui réémettent leur ouvrant ; deps par Pick<MessageListProps>, …>), store de streams et trame JSX verbatim, preuve par rejeu sur git show — P4-p, 03/12 |
| Composer (chat/composer.tsx) | 45 | 3 | 6 feuilles VERBATIM (useSaisie 15 · useDepotGlisser 11 · etatEnvoi 7 · useSlash 6 · envoyer 5 · useJaugeContexte 4 — valeur / textarea / brouillons + les deux useCallback à deps [] dans le même hook (setters et refs reconnus stables par eslint), 4 handlers de glisser-déposer en consts nommés, useMemo de la jauge tel quel, corps de submit), pièces jointes, useDictation et JSX verbatim, preuve par rejeu sur git show — P4-q, 03/12 |
| Sidebar (chat/sidebar.tsx) | 44 | 5 | 10 feuilles VERBATIM (gererDragEnd 16 · useRenommageDossier 6 · useSousDossier 5 · ouvrirDossierTrouve 4 · useRecherche 4 · useTriDossiers 4 · lierDossierDisque 3 · useNonRangees 3 · itemPropsDe 2 · useRepliDossier 2 — états dans le hook qui les lit, setFermes retourné pour ouvrirDossierTrouve, corps d'onSousDossier en const nommé, chaîne if / else if de dépôt gardée telle quelle ; deps par Pick<SidebarProps, …>, aucune ligne d'import touchée), requête, cibles de suppression, modale, sensors, actionsDossier (une ligne) et JSX verbatim, preuve par rejeu sur git show — P4-r, 03/12 |
| VersionPopover (chat/version-popover.tsx) | 43 | 1 | 9 feuilles VERBATIM (useJournalVersions 14 · LigneVersion 9 · PiedVersions 8 · EtiquetteVersion 5 · CorpsVersions 3 · EnteteVersions 3 · EtoileVersion 3 · appliquerEpingle 3 · appliquerEtiquette 3 — un hook qui porte les six états et les quatre callbacks (setters locaux, deps des useCallback inchangées), deux fonctions pures pour les ternaires imbriqués du journal, six composants ; `key` passé à l'appel de LigneVersion), coquille Popover + déclencheur + PopoverContent (C-04 verbatim) et deux appels, preuve par rejeu sur git show — P4-s, 03/12 |
| AgentMotorEnTete (settings/agent-motor-card.tsx) | 43 | 1 | 5 feuilles VERBATIM (ActionsEntete 14 · FilEntete 12 · libelleEtat 9 · CauseConnue 6 · toneDuMoteur 6 — deux fonctions pures pour les chaînes de priorité de la pastille (déclaration → `return (`, ASI évitée), trois composants pour le fil, la cause connue (fragment : conteneurs d'expression seuls) et les boutons ; coquille div + h2 + Pastille et cinq appels), preuve par rejeu sur git show — P4-t, 03/12 |
| SingleTabGuard (components/single-tab-guard.tsx) | 40 | 14 | 9 feuilles VERBATIM (creerRecharge 8 · battre 5 · creerRoles 4 · surMessageCanal 4 · BandeauDoublon 3 · battementMort 3 · poserVerrou 3 · surStorage 3 · creerCanal 2 — le `role` mutable vit dans creerRoles (claim/standBy verbatim), les compteurs de session dans creerRecharge (rechargerPrincipal verbatim, C-05), le bloc Web Locks dans poserVerrou (rendu par return), les trois écouteurs sans enveloppe ; 14 reprises de nom comptées ; BandeauDoublon = JSX inchangé, setters en props), états, effet de fermeture et coquille verbatim, preuve par rejeu sur git show — P4-u, 03/12 |
| ModesSection (settings/modes-section.tsx) | 40 | 6 | 12 feuilles VERBATIM (lireDefautsModes 11 · useConsignesModes 7 · useEnvoiConsignes 7 · BandeauConsignes 4 · CarteAuto 4 · CarteChat/Plan/Code/Comparer/Debat/Conseil 2 · CarteGeneral 1 — les défauts passent en état relu au bus (le useMemo à dépendance factice disparaît), le débounce et le flush dans leur hook, le ref des surcharges synchronisé dans un effet, l'effacement de l'erreur au geste « Réessayer », huit cartes à contexte unique `ContexteModes`), coquille et 9 appels, preuve par rejeu sur git show — P4-v, 03/12 |
| useChatSettings (hooks/use-chat-settings.ts) | 39 | 7 | 5 feuilles VERBATIM (appliquerReglageReglages 11 · cranEffortPourEchelle 11 · fusionnerReglageExpert 7 · lireExpertPersiste 4 · persisterCranEffort 4 — la chaîne du bus reçoit ses cinq setters par un `deps` déstructuré, l'updateur expert délègue à la feuille de fusion, le cran d'effort et sa persistance sortent des hooks ; états, effets de refs et ajustement d'état au rendu gardés), preuve par rejeu sur git show — P4-w, 03/12 |
| ComposerSaisie (chat/composer.tsx) | 38 | 1 | 8 feuilles VERBATIM (toucheSaisie 15 · BoutonDictee 12 · BoutonEnvoi 4 · collerFichiers 4 · BoutonJoindre 3 · ChampFichier 3 · texteInvite 3 · ChampTexte 1 — le clavier du textarea et le collage par `deps`/paramètres, le placeholder en fonction pure, input caché et trombone, textarea (trois gestionnaires remplacés par des appels), dictée et envoi en fragments ; deux types d'événement React ajoutés), coquille du div et 5 appels, preuve par rejeu sur git show — P4-x, 03/12 |
| ProfilesSection (settings/profiles-section.tsx) | 36 | 7 | 11 feuilles VERBATIM (FormulaireCreation 7 · ListeProfils 6 · creerProfil 5 · supprimerProfil 5 · LigneProfil 4 · dupliquerProfil 4 · persisterProfils 3 · AlerteService 2 · BandeauFlash 2 · EnTeteListe 1 · appliquerProfil 1 — les quatre gestes par `deps`, bandeaux en fragments, formulaire et liste en composants, la ligne recevant `applied`/`premier` et trois handlers, la boucle réécrite en appel de LigneProfil), états, bus, wrappers et garde destructive gardés, preuve par rejeu sur git show — P4-y, 03/12 |
| useSystemPrompts (hooks/use-system-prompts.ts) | 36 | 15 | 7 feuilles VERBATIM (resoudreSauvegardePrompt · resoudreRetraitPrompt · resoudreCreationPreset · resoudreMajPreset · resoudreSuppressionPreset · resoudreInstructions · rafraichirBibliotheque, 4 chacune — les six corps de `.then` d'ack (chaîne null / succès / error / inattendu) et le chargement d'ouverture sortent en fonctions de module à `deps` déstructuré sous le même nom, les huit useCallback gardent signature et tableau de dépendances), états, remise à null « adjust state », bus des trois diffusions gardés, preuve par rejeu sur git show — P4-z, 04/12 |
| PromptPanelBody (settings/system-prompt-panel.tsx) | 36 | 1 | 2 hooks + 6 feuilles VERBATIM (usePromptActes 11 · usePromptBrouillon 8 · BlocNouveauPreset 7 · PiedPanneau 7 · PresetsBibliotheque 3 · classeCompteur 3 · EntetePanneau 2 · ZoneEdition 2 — brouillon et gestes dans deux hooks liés par l'objet `brouillon`, blocs d'affichage en composants (fragments), compteur en fonction pure, 8 reprises de nom comptées), SystemPromptPanel intact (7), preuve par rejeu sur git show — P4-z, 04/12 |
| AttachDiskDialog (chat/attach-disk-dialog.tsx) | 31 | 9 | 11 feuilles VERBATIM (gesteRetourParent 4 · projetLieDe 4 · chargerLecteurs 3 · chargerDossier 3 · delierDossier 3 · gesteRafraichir 3 · gesteLierCourant 3 · gesteDelierCourant 3 · gesteLierCase 3 · basename 2 · lierDossier 2 — chargements, liaisons et gestes de navigation en fonctions de module, `basename` remonté, états, effet d'ouverture et JSX (champ « nouveau dossier », bandeau d'erreur) intacts), preuve par rejeu sur git show — P4-z, 04/12 |
| HermesWebPage (app/page.tsx) | 93 | 26 | partage → hook useShareConversation (nouveau fichier), 9 feuilles de module + BandeauEcranPerime (JSX verbatim), wrappers en deps explicites, renommages énumérés, preuve par rejeu page+hook — P4-a, 02/12 |
| WebchatSection (settings/webchat-section.tsx) | 75 | 21 | 6 feuilles de module VERBATIM (valeursFormulaires 20 · enregistrerTout 8 · ouvrirNavigateur 7) + composant ReglagesAvances (JSX verbatim, 16), setters en deps explicites, dérive calculée avant les callbacks, preuve par rejeu sur git show — P4-b, 03/12 |
| ProviderCard (settings/providers-section.tsx) | 69 | 4 | 7 feuilles de module VERBATIM (ajouterCle 11 · testerCle 8 · enregistrerAdresseAvancee 8 · reinitialiserAdresse 4 · retirerCle · retirerFournisseur · appliquerStrategie 3) + 5 composants feuille (ReglagesAvancesFournisseur 11 · ListeCles 8 · EnTeteCarte 7 · FormulaireAjoutCle 6 · GardesDestructives 5 — JSX verbatim, fragments), api/toast/setters en deps explicites sous le même nom, handlers d'origine en wrappers, preuve par rejeu sur git show — P4-c, 03/12 |
| ModelPicker (chat/model-picker.tsx) | 57 | 22 | 3 feuilles pures VERBATIM (regrouperModeles 7 · echelleEffort 6 · grouperParFournisseur 5) + 3 composants feuille (LigneModele 16 — l'ancien renderModel · ListeModeles 4 · BlocEffort 3 — JSX verbatim, blocs entiers), deps des useMemo inchangées, déclencheur asChild laissé en place, preuve par rejeu sur git show — P4-d, 03/12 |
| ModePicker (chat/mode-picker.tsx) | 56 | 18 | 1 feuille pure VERBATIM (configEffective 9 — callback du useMemo, deps inchangées) + 4 composants feuille (ListeModes 12 · QuiTravaille 10 · BornesMode 7 · ModeleDuMode 5 — blocs JSX entiers, conteneurs rendus dans un fragment), déclencheur asChild et handlers d'état laissés en place, preuve par rejeu sur git show — P4-e, 03/12 |
| AddProviderPanel (settings/providers-section.tsx) | 37 | 7 | 2 feuilles de module VERBATIM (ajouterFournisseur 14 · choisirPreset 4 — api/toast/setters en deps explicites sous le même nom, handlers d'origine en wrappers) + 4 composants feuille (AccrocheFournisseur 6 — emporte la const zaiSelected · SelecteurFournisseur 4 · ChampAdresseFournisseur 4 · BoutonsAjoutFournisseur 4 — JSX verbatim, fragments, ouvrants avalés réémis), preuve par rejeu sur git show — P4-f, 03/12 |
| ArtifactBody (chat/artifact-panel.tsx) | 78 | 8 | 1 hook VERBATIM (usePrevSource 7 : état + useMemo + effet du source précédent) + 5 composants feuille (BarreOutils 13 · ToggleVues 12 · ArtifactLiveBody 5 · BandeauSource 6 · ArtifactErrorBody 3 — JSX verbatim, racines réémis) + 9 feuilles de fonction (corpsSelonType 8 = la chaîne if/else if verbatim, chaque expression en feuille corpsXxx 1-7 — seul le `;` final retiré), setters en props sous le même nom, preuve par rejeu sur git show — P4-g, 03/12 |

Bilan : 29 unités cohérentes de CC 4 à 114 (vagues 1-3), plus 4 orchestrateurs
CC 1 ; la vague 4 ajoute le Store jetable (couverture RÉELLE des builders,
crap 5402 → 77 sur la machine F-14), un 4e registre démontlé (artifacts-shares
59 → 1), les validations d'URL/clés réunies en un module pur testé
(providers-validate.ts, 100 %), le hook géant sous la barre des 100 (86) et
le tour assistant décomposé en étapes (147 → 84). Vitest : 67 → 144 tests.
Les séances UI du 25/11 démontent les trois pires composants du front en
feuilles VERBATIM : AgentMotorCard 179 → 52, Sidebar 138 → 74 et
Composer 110 → 45 — plus aucune fonction UI au-dessus de la barre des 100.

Anomalie D-02 constatée en vague 4, **CORRIGÉE dans la séance UI du 25/11** :
la purge des versions inactives est passée AVANT les DELETE dans
deleteTrailingAssistant et editUserMessageAndTruncate — les version_group des
lignes tronquées sont relevés tant qu'ils existent ; les deux verrous de
comportement sont retournés (tests « D-02 corrigé »), couverture du builder
F-14 portée à 91,8 % (CRAP 75,9).

Séance UI du 25/11 (§8 de couverture-reelle.txt) : AgentMotorCard 179 → 52 en
3 sous-cartes feuilles VERBATIM (AgentMotorEnTete 43 · AgentMotorBlocs 57 ·
AgentMotorReplis 30), QA DOM dédiée scripts/qa-motor-card-v3-dom.ts **41/41**
(pile complète auto-portée via Caddy :81 — moteur stubbé, release fausse,
gateway 9120 pilotée) ; découverte de harnais consignée : Next dev accepte la
montée websocket /socket.io/ sans la relayer — les QA passent par Caddy, le
vrai chemin de production.

Vague 5 UI (2) du 25/11 (§9 de couverture-reelle.txt) : **Sidebar 138 → 74**
(CRAP 19 182 → 6 494) — 5 feuilles VERBATIM (SidebarRecherche 8 ·
SidebarDossiers 8 · SidebarHistorique 2 · SidebarStatut 13 · SidebarDialogues
15) + 2 algorithmes de module purs (computeSearchTree 11 ·
reorderProjectsFlat 15) ; 976 lignes déplacées prouvées identiques octet par
octet au HEAD (preuve_sidebar_verbatim.py), structure DOM et props publiques
inchangées, tout l'état reste à l'orchestrateur.

Vague 6 UI (3) du 25/11 (§10 de couverture-reelle.txt) : **Composer 110 → 45**
(CRAP 12 210 → 2 070, −83 %) — 7 feuilles VERBATIM (ComposerRecouvrement 2 ·
ComposerSlash 2 · ComposerPuces 2 · ComposerSaisie 38 · ComposerBarre 23 ·
ComposerAlertes 3 · ComposerPied 2) ; 345 lignes JSX déplacées, 12 plages
(728 lignes : morceaux + parent) prouvées identiques octet par octet au HEAD
(preuve_composer_verbatim.py), structure DOM et props publiques inchangées,
tout l'état reste à l'orchestrateur, refs textarea/file-input descendues en
props (convention RefObject du repo) ; QA DOM dédiée
scripts/qa-composer-dom.ts **25/25** (harnais auto-porté : service base
jetable + front dev + passerelle :81 du sandbox — structure, comportements
slash/envoi/dépôt, mobile 375 px).

Vague 7 UI (2026-11-25) : **StorageSection 105 → 54** en 5 feuilles
(Compteurs 4 · BarreFiltres 9 · Bandeau 9 · Groupe 28 · Toasts 7) et
**SystemSection 102 → 55** en 2 feuilles (EnteteApp 26 · FilApp 23) —
`extract_storage_leaves.py` / `preuve_storage_verbatim.py` (13 plages,
801 lignes) et `extract_system_leaves.py` / `preuve_system_verbatim.py`
(8 plages, 560 lignes) ; QA DOM dédiées `scripts/qa-storage-dom.ts` **21/21**
et `scripts/qa-system-dom.ts` **16/16** (harnais auto-porté, sonde réelle
« Vérification… » observée) ; `qa-motor-card-v3-dom.ts` TOUT VERT (41).
**Plus aucune fonction de production au-dessus de CC 100.**

Suite backend de la vague 7 (même séance) : `extract_sous_registres_providers_extensions.py`
+ `preuve_sous_registres_verbatim.py` (11 plages, 690 lignes) —
registerProvidersHandlers **96 → 1** (Catalog 3 · Mutations 57 · Keys 38) et
registerExtensionsHandlers **94 → 1** (Gestion 21 · Import 45 · Repo 30) ;
hotspots 60 → 62, le top global retombe à useHermesChat 86.

P1 (2026-11-30, §11 de couverture-reelle.txt) : **conversations.ts — les 4
sous-registres et compaction 78/75/73/56/13 → 1** ; helper `repondre(cb, data)`
(76 idiomes retirés, 5 formes laissées) et 26 handlers en fonctions de module
VERBATIM (2 à 36 — chatRegenerate 36 reste la seule au-dessus de 30 du fichier) :
`p1_conversations_handlers.py` + `preuve_p1_verbatim.py` (81 formes, 26 corps
identiques ligne à ligne) ; sonde socket `db/sonde-p1-conversations.mjs`
**27/27**, tour réel `db/sonde-p1-tour.mjs` **5/5** ; suite autonome 23/38 avec
les MÊMES 14 échecs avant/après, Vitest 144/144, tsc ×3 et eslint 0 erreur.

P2 (2026-11-30, §12 de couverture-reelle.txt) : **chatRegenerate 36 → 27** —
les chemins de tour deviennent 4 feuilles de module VERBATIM (lancerTourRegenere 8 ·
restaurerReponsesSansUtilisateur 3 · duos 1), le maximum du fichier retombe à
chatSend 29 : `p2_chat_regenerate_feuilles.py` + `preuve_p2_verbatim.py` (liste
blanche exacte des lignes apparues, 4 corps identiques ligne à ligne) ; sonde
réelle `db/sonde-p2-regenerate.mjs` **9/9** (ack, messages:superseded, nouvelle
réponse, restauration « sans utilisateur », garde sans id) ; Vitest 144/144,
suite 23/38 avec les mêmes 14 échecs, tsc ×3 et eslint 0 erreur. conversations.ts
n'a plus aucune fonction au-dessus de 30.

P3-a (2026-11-30, §13 de couverture-reelle.txt) : **runAssistantTurn 77 → 28**
(turn-runner.ts) — helper `varianteSeule` (idiome ×14), `preparerTour` 19
(mode compare, modèle du mode, clé de tour, arrêt du précédent), les trois
chemins de tour en feuilles (`runOrchestreStage` · `runWebchatStage` ·
`runConnecteurStage`), `creerEmetteurOutil`, `resoudreSessionMoteur`,
`systemPromptGateway` et trois closures d'émission uniques ; preuve par REJEU
de la chaîne des quatre passes sur HEAD, comparaison OCTET PAR OCTET
(`preuve_p3_verbatim.py`) ; tour WS réel avec deltas + sonde regenerate 9/9 ;
Vitest 144/144, suite 23/38 mêmes 14 échecs, tsc ×3, eslint = les 6
avertissements préexistants au HEAD.

P3-b (2026-12-02, §14 de couverture-reelle.txt) : **useHermesChat 88 → 16**
(use-hermes-chat.ts) — dix feuilles de module pures, corps VERBATIM découpés
programmatiquement entre marqueurs uniques (projectionServeur 22 ·
baseContexteDe 14 · promptInfoDe — idiome prompt ×2 · etatTourDe ·
modeEffectifDe · chargerPromptActif + suivreChangementPrompt ·
appliquerChangementMode · appliquerListeModeles · brancherGateway), preuve
par REJEU sur HEAD, octet par octet (`preuve_p3b_verbatim.py`) ; tsc ×3,
eslint 23 avertissements contre 24 au HEAD (l'import ModelOption inutilisé
est consommé par les feuilles), Vitest 144/144, suite 24/38 avec les MÊMES
13 échecs avant/après le jour même, rendu servi vérifié au navigateur.

P3-d (2026-12-02, §16 de couverture-reelle.txt) : **useTurnActions
70 → 9** (use-turn-actions.ts) — 8 feuilles de module (regenererTour 19 ·
envoyerMessage 17 · modifierMessage 10 · compacterAvantEnvoi ·
arreterGeneration · definirVersionMessage · supprimerMessage ·
compacterConversation), corps VERBATIM découpés programmatiquement ;
wrappers en deps EXPLICITES (objets construits avec les noms du tableau
du useCallback — lint et mémoisation inchangés), signatures
Pick<TurnActionsDeps,...> ; preuve par REJEU sur HEAD, octet par octet
(`preuve_p3d_verbatim.py`) ; tsc ×3, eslint 0 erreur 0 avertissement,
Vitest 144/144, rendu servi vérifié à la clôture du lot.

P4-a (2026-12-02, §17 de couverture-reelle.txt) : **HermesWebPage
93 → 26** (app/page.tsx) — le bloc partage déménage dans le NOUVEAU hook
use-share-conversation.ts, neuf feuilles de module (gesteClavier 17 ·
exporterConversationSidebar · exporterConversation · creerBranche ·
outilsDuTour · copierIdConversation · webSearchDisponible ·
redimensionSidebar · basculerSidebarBureau), le bandeau « écran périmé »
devient le composant feuille BandeauEcranPerime, le corps de l'effet
réglages devient appliquerChangementReglage ; corps CALCULÉS (HEAD découpé
+ renommages énumérés), preuve par REJEU sur HEAD page + hook, octet par
octet (`preuve_p4a_verbatim.py`) ; tsc ×3, eslint 0/0, Vitest 144/144,
rendu servi vérifié à la clôture du lot.

P4-b (2026-12-03, §18 de couverture-reelle.txt) : **WebchatSection
75 → 21** (settings/webchat-section.tsx) — reprise après plantage de disque
(la découpe JSX du 02/12 s'est arrêtée net ; le fichier à moitié coupé a fait
échouer le build du lanceur au redémarrage). Six feuilles de module
(valeursFormulaires 20 · enregistrerTout 8 · ouvrirNavigateur 7 ·
chargerStatutWebchat · enregistrerCle · fermerNavigateur) et le bloc
« Réglages avancés » en composant feuille ReglagesAvances (JSX verbatim) ;
setters React en deps explicites, dérive des champs calculée avant les
callbacks ; corps CALCULÉS (HEAD découpé), preuve par REJEU sur git show,
octet par octet (`preuve_p4b_verbatim.py`) ; tsc ×3, eslint 0/0, Vitest
144/144, suite 22/38 (14 noms identiques + 1 échec environnement), pile
relevée par Hermes-Web.exe, rendu servi vérifié (clics réels).

P4-c (2026-12-03, §19 de couverture-reelle.txt) : **ProviderCard
69 → 4** (settings/providers-section.tsx) — la carte fournisseur de
Paramètres. Sept feuilles de module (ajouterCle 11 · testerCle 8 ·
enregistrerAdresseAvancee 8 · reinitialiserAdresse · retirerCle ·
retirerFournisseur · appliquerStrategie) et cinq blocs JSX en composants
feuille (ReglagesAvancesFournisseur 11 · ListeCles 8 · EnTeteCarte 7 ·
FormulaireAjoutCle 6 · GardesDestructives 5) ; api, toast et setters en deps
explicites sous le même nom, handlers d'origine réduits à des wrappers ;
corps CALCULÉS (HEAD découpé), preuve par REJEU sur git show, octet par
octet (`preuve_p4c_verbatim.py`) ; tsc ×3, eslint 0 erreur (1 avertissement
antérieur), Vitest 144/144, suite 22/38 (13 noms identiques + 2 EBUSY pile
vivante), pile relevée par Hermes-Web.exe, rendu servi IDENTIQUE avant/après
(DOM octet pour octet, clics réels). Incident : en-têtes frappés à la main
corrompus à la première écriture — fichier remis à HEAD, garde ajoutée au
script.

P4-d (2026-12-03, §20 de couverture-reelle.txt) : **ModelPicker
57 → 22** (chat/model-picker.tsx) — le sélecteur de modèle du compositeur.
Trois feuilles pures (regrouperModeles 7 · echelleEffort 6 ·
grouperParFournisseur 5) et trois composants feuille (LigneModele 16 —
l'ancien renderModel · ListeModeles 4 · BlocEffort 3, blocs JSX entiers) ;
deps des useMemo inchangées, déclencheur `asChild` laissé en place (ref) ;
corps CALCULÉS (HEAD découpé), preuve par REJEU sur git show, octet par
octet (`preuve_p4d_verbatim.py`) ; tsc ×3, eslint 0/0, Vitest 144/144, suite
22/38 (13 noms identiques + 2 EBUSY pile vivante), pile relevée par
Hermes-Web.exe (au premier démarrage, python-dotenv sans son dossier après
l'étape dépendances du lanceur — réparé par force-reinstall ciblé, import
prouvé), rendu servi IDENTIQUE avant/après (DOM du popover, clics réels :
favori on/off, effort, sélection et retour).

P4-e (2026-12-03, §21 de couverture-reelle.txt) : **ModePicker
56 → 18** (chat/mode-picker.tsx) — le sélecteur de modes du compositeur. Une
feuille pure (configEffective 9) et quatre composants feuille (ListeModes 12
· QuiTravaille 10 · BornesMode 7 · ModeleDuMode 5, blocs JSX entiers rendus
dans un fragment) ; déclencheur `asChild` et handlers d'état laissés en
place ; corps CALCULÉS (HEAD découpé), preuve par REJEU sur git show, octet
par octet (`preuve_p4e_verbatim.py`) ; tsc ×3, eslint 0/0, Vitest 144/144,
suite 22/38 (13 noms identiques + 2 EBUSY pile vivante), pile relevée par
Hermes-Web.exe (build 28 s, aucun incident), rendu servi IDENTIQUE
avant/après (DOM du popover en modes Chat et Débat, clics réels : compteur,
interrupteur, liste de modèles d'une voix, Fermer/Voir, retour à Chat).

P4-f (2026-12-03, §23 de couverture-reelle.txt) : **AddProviderPanel
37 → 7** (settings/providers-section.tsx) — le panneau d'ajout d'un
fournisseur de Paramètres (sélecteur du catalogue, adresse éditable, pied
Annuler / Ajouter). Deux feuilles de module (ajouterFournisseur 14 ·
choisirPreset 4) et quatre blocs JSX en composants feuille
(AccrocheFournisseur 6 — emporte la const zaiSelected · SelecteurFournisseur
4 · ChampAdresseFournisseur 4 · BoutonsAjoutFournisseur 4) ; setters, api et
toast en deps explicites sous le même nom, handlers d'origine réduits à des
wrappers ; corps CALCULÉS (HEAD découpé), preuve par REJEU sur git show,
octet par octet (`preuve_p4f_verbatim.py`) ; tsc ×3, eslint 0 erreur (1
avertissement antérieur), Vitest 144/144, suite 22/38 (13 noms identiques + 2
EBUSY pile vivante), pile relevée par Hermes-Web.exe (marqueur falsifié pour
forcer le build ; python portable réparé après l'étape dépendances du
lanceur, piège documenté), rendu servi IDENTIQUE avant/après (DOM octet pour
octet replié, déplié, personnalisé ; clavier réel End/Home, frappe réelle,
Entrée sur adresse invalide → toast « Adresse requise », rien créé). Incident
: ouvrant `{selected ? (` avalé par l'ancre — tsc l'a pris, fichier remis à
HEAD, ouvrant réémis par la feuille.


P4-g (2026-12-03, §24 de couverture-reelle.txt) : **ArtifactBody
78 → 8** (chat/artifact-panel.tsx) — le corps du panneau d'artefact (un rendu
par type, génération en cours, erreur, bandeau de source, bascules, diff,
PDF) ; première des hausses hors lot. Un hook (usePrevSource 7 : l'état, le
useMemo et l'effet du source de la version précédente, verbatim), cinq
composants feuille (BarreOutils 13 · ToggleVues 12 · BandeauSource 6 ·
ArtifactLiveBody 5 · ArtifactErrorBody 3) et neuf feuilles de fonction (la
chaîne if / else if verbatim dans corpsSelonType 8, chaque expression dans
corpsHtml/Svg/Image/Pdf/Markdown/Csv/Json/Code — seul le `;` final retiré par
le script) ; corps CALCULÉS (HEAD découpé), preuve par REJEU sur git show,
octet par octet (`preuve_p4g_verbatim.py`) ; tsc ×3, eslint 0 erreur (5
avertissements antérieurs), Vitest 144/144, suite 22/38 (13 noms identiques + 2
EBUSY pile vivante), pile relevée par Hermes-Web.exe (build 31 s ; 9140 =
course documentée, mini-service « mode gateway », aucun bandeau), rendu servi
IDENTIQUE avant/après sur un artefact HTML réel (Interactif, Miniature, Code,
Code + wrap — DOM octet pour octet, clics réels). Incidents : signatures en
objet de corpsImage/corpsPdf (tsc TS2345 ×2, fichier remis à HEAD) ; trois
débuts d'ancre avalés repérés au dry-run avant écriture.


P4-h (2026-12-03, §25 de couverture-reelle.txt) : **useConversations
46 → 16** (hooks/use-conversations.ts) — le CRUD conversations du hook
principal ; deuxième des hausses hors lot. Deux feuilles de module
(nouvelleConversation 13 — double-clic, verrou « première conversation », chien
de garde ; ouvrirConversation 19 — fil vidé, garde de course, ré-attache des
tours en vol), deps en `Pick<ConversationsDeps, …>` sous le même nom, les
useCallback d'origine réduits à des wrappers (signatures et tableaux de deps
inchangés) ; corps CALCULÉS (HEAD découpé), preuve par REJEU sur git show,
octet par octet (`preuve_p4h_verbatim.py`) ; tsc ×3, eslint 0/0, Vitest
144/144, suite 22/38 (13 noms identiques + 2 EBUSY pile vivante), pile relevée
par Hermes-Web.exe (python portable cassé une 2e fois par l'étape dépendances
du lanceur — réparé, relance « agent branché »), rendu servi : deux ouvertures
IDENTIQUES (DOM de <main> octet pour octet), création puis suppression d'une
conversation aux mêmes observables (clics réels). Aucun incident de séance.


P4-k (2026-12-03, §29 de couverture-reelle.txt) : **SystemSection
55 → 2** (settings/system-section.tsx) — l'orchestrateur de la page Paramètres >
Système ; deuxième cible du classement final §27. Trois plages coupées par
ancres (59 / 16 / 183 lignes, comptées) deviennent trois hooks —
useVerificationMaj (disponibilité + LA sonde), useJournalMaj (journal, fil,
garde-fou), useSynchroUpdateDispo (synchro du prop pendant le rendu) — et, dans
chaque plage, les corps des callbacks partent en neuf feuilles de fonction
(sondeMajCheck 10 · demanderMaj 7 · reprendreJournal 7 · appliquerJournal 6 ·
lireJournalMaj 4 · jalonDuFil 4 · libelleVerification 4 · brancherRelaisJournal
3 · sondeSilence 3) : deps déstructurés sous le même nom, useCallback / useMemo
/ useEffect d'origine en wrappers d'une ligne, tableaux de deps inchangés. Les
dérivations à CC 1 restent verbatim ; SystemSection garde signature, props et
JSX (trois hooks déstructurés + le rendu). Corps CALCULÉS, preuve par REJEU sur
git show, octet par octet (`preuve_p4k_verbatim.py`) ; tsc ×3, eslint 0 erreur /
1 avertissement identiques et antérieurs (`majAJour`, morte à HEAD), Vitest
144/144, suite 22/38 (15 noms identiques, 2 EBUSY pile vivante), pile relevée
par Hermes-Web.exe (reconstruction naturelle : marqueur ≠ HEAD, 24 s, 14/14
chunks 200, BUILD_ID postérieur au source, empreinte wrapper → sondeMajCheck
lisible dans le chunk ; dépendances réinstallées sans casse), rendu servi
IDENTIQUE segment par segment (en vol 12/12 ; défaut 11/12 — l'heure de la
sonde ; seul autre écart de la page : « Cause connue » de EnTete, non touchée).
Interface : 577 fonctions, 20 au-dessus de 30, max 54. Aucun incident de séance
côté code.


P4-q (2026-12-03, §35 de couverture-reelle.txt) : **Composer
45 → 3** (chat/composer.tsx) — l'orchestrateur de la barre de saisie : valeur et
textarea, brouillons persistants (ajustement pendant le rendu + 5 effets), dictée,
commandes slash, verdict d'envoi, jauge de contexte, submit, glisser-déposer ;
huitième cible du classement final §27. Le corps du composant pris en UN bloc puis
tranché par lignes (bordures assertées) part en six feuilles (useSaisie 15 ·
useDepotGlisser 11 · etatEnvoi 7 · useSlash 6 · envoyer 5 · useJaugeContexte 4).
Décision de séance : la première écriture laissait insertText / applyPrompt dans
l'orchestrateur → deux avertissements exhaustive-deps NOUVEAUX (setters et refs
lus depuis un hook) — désactivation refusée, fichier remis à HEAD, callbacks
descendus dans le hook (useSaisie) ; les 4 handlers inline de glisser-déposer
deviennent des consts nommés au type explicite. Corps CALCULÉS, preuve par REJEU
sur git show, octet par octet (`preuve_p4q_verbatim.py`). **Preuve d'écran par le
rendu SERVI** (1440x900, même script AVANT / APRÈS) : 7 états du compositeur
IDENTIQUES OCTET PAR OCTET (repos, frappe « Bonj », menu slash « / » ouvert,
« pl » fermé, glisser actif, retour, brouillon effacé par touches réelles) ;
frappe réelle, glisser-déposer par événements synthétiques (dit) ; envoi RÉEL
après la coupe : « pong » (`p4q_compositeur_compare.py`). Build servi prouvé par
`clearAll:` 0 → 4 dans le chunk minifié et BUILD_ID postérieur au source. tsc ×3,
Vitest 144/144, suite 25/38 (11 noms identiques + agent-resolution EXDEV), eslint
1 avertissement identique et antérieur. Interface : 630 fonctions, 14 au-dessus
de 30, max 44.


P4-p (2026-12-03, §34 de couverture-reelle.txt) : **MessageList
47 → 5** (chat/message-list.tsx) — le composant du fil de conversation : suivi du
bas, store de streams, réglages du déroulé, déroulé vivant, état du fil, et le JSX
(bandeau, fil, accueil, squelette, lignes, bulle de stream, notice, carte d'erreur,
bouton bas) ; septième cible du classement final §27. Le corps du composant pris
en UN bloc puis tranché par lignes (bordures assertées 3 / 12 / 5 / 47 / 5 / 10 /
14 / 30 / 12 / 43 / 40 / 14 / 83 / 11) part en treize feuilles (useSuiviBas 12 ·
EnVol 10 · LignesFil 9 · CarteErreurTour 5 · etatDuFil 4 · dernierIdAssistant 3 ·
etatDeroule 3 · BoutonRetourBas 2 · NoticeSilence 2 · SkeletonChargement 2 ·
AccueilVide 1 · BandeauHorsLigne 1 · useReglagesDeroule 1) : les refs du suivi du
bas restent créés DANS leur hook (un hook externe les recevant ferait crier
exhaustive-deps — leçon P4-o), tableaux de deps verbatim, blocs `{cond ? (` en
composants FRAGMENTS qui réémettent leur ouvrant (aucun nœud DOM ajouté), deps par
`Pick<MessageListProps, …>`. Corps CALCULÉS, preuve par REJEU sur git show, octet
par octet (`preuve_p4p_verbatim.py`). **Preuve d'écran par le rendu SERVI**
(1440x900, gestes réels, même script AVANT / APRÈS) : accueil IDENTIQUE OCTET PAR
OCTET ; conversation existante identique après neutralisation de 2 identifiants
Radix (311/311) ; tour réel « pong » depuis une conversation neuve : contrôle
d'arrêt à +0,3 s, 2 bulles, même réponse, 0 erreur console ; bulle utilisateur
identique même brute, bulle assistant et squelette FIN identiques (FIN même brut,
176/176) ; en vol, squelette « trois points » commun et squelette « raisonnement »
d'AVANT = squelette FIN (latence du modèle : donnée) (`p4p_fil_compare.py`).
Build servi prouvé par l'empreinte des clés de deps dans le chunk minifié
(`liveFlowPending:` 0 → 4) et BUILD_ID postérieur au source ; conversations de
sonde supprimées après chaque tour (10 → 11 → 10 lignes). tsc ×3, Vitest 144/144,
suite 25/38 (11 noms identiques + agent-resolution EXDEV), eslint 5 avertissements
identiques et antérieurs. Interface : 624 fonctions, 15 au-dessus de 30, max 45.


P4-o (2026-12-03, §33 de couverture-reelle.txt) : **AgentMotorCard
52 → 4** (settings/agent-motor-card.tsx) — l'orchestrateur de la carte Hermes
(Paramètres > Système) : 9 états, relais socket, champs dérivés, libellé « vérifiée »,
scénario problème, trois demandes, JSX ; sixième cible du classement final §27. Le
corps d'avant le `return` pris en UN bloc puis tranché par lignes (bordures
assertées 3 / 15 / 4 / 5 / 13 / 3 / 11 / 15 / 14 / 12) part en neuf feuilles de
fonction (useMotorChamps 11 · surEtatMoteur 9 · appliquerJournalLog 7 ·
problemeDetecte 7 · useVerifieLabel 6 · demanderMiseAJour 5 · demanderRetourArriere
5 · demanderVerification 5 · surChangementMoteur 2) : deps déstructurés sous le même
nom, useCallback appliqueLog à signature et `[]` inchangés (corps = un appel),
useEffect RESTÉ dans l'orchestrateur (deps verbatim — la forme « hook externe »
passait tsc mais ajoutait un avertissement exhaustive-deps : désactivation de lint
refusée, fichier remis à HEAD, patron P4-n adopté), ses deux callbacks en enveloppes
d'une ligne au même paramètre ; états, demander et JSX verbatim. Corps CALCULÉS,
preuve par REJEU sur git show, octet par octet (`preuve_p4o_verbatim.py`).
**Preuve d'écran par le rendu SERVI** (1440x900, clics souris réels, ⚙ → Système →
replis) : 4 états de la carte (défaut, historique ouvert, « autre poste » ouvert,
notes « Toute la liste ») capturés par le même script AVANT (build (151)) et APRÈS
(build P4-o) — IDENTIQUES OCTET PAR OCTET après la re-sonde (0 écart ; au boot, un
seul insert = le bloc « Cause connue » d'AgentMotorEnTete, feuille non touchée,
donnée de la course au port). Build servi prouvé par l'empreinte des clés de deps
dans le chunk minifié (`appliqueLog:` 0 → 6) et BUILD_ID postérieur au source ; clic
réel « Revérifier » → historique 9 → 10 étapes (`p4o_dom_compare.py`). tsc ×3,
Vitest 144/144, suite 25/38 (11 noms identiques + agent-resolution EXDEV), eslint
identique à l'avant. Interface : 611 fonctions, 16 au-dessus de 30, max 47.


P4-n (2026-12-03, §32 de couverture-reelle.txt) : **useChatStream
54 → 5** (hooks/use-chat-stream.ts) — le hook du flux de réponse du chat
(registre des streams en vol, handlers socket stream:* / mode:flow, notice de
silence F-31, vigie « jamais bloqué ») ; cinquième cible du classement final
§27. Dix corps coupés par ancres (18 / 24 / 22 / 9 / 6 / 9 / 22 / 38 / 33 / 11
lignes, comptées) partent en dix feuilles de fonction (noticeDeSilence 5 ·
declarerTourMort 5 · ouvrirStream 2 · accumulerDelta 3 · accumulerRaisonnement 3
· poserStatutStream 5 · ajouterEvenementOutil 7 · cloreStream 8 · echouerStream
14 · pousserDeroule 7) : deps déstructurés sous le même nom (DepsStream, Pick
par feuille), chaque handler en enveloppe d'une ligne au même paramètre (les
lignes du type sont recopiées par le script dans un alias PayloadX), tableau de
deps inchangé ; noms des feuilles ≠ consts du hook. Le hook garde état, effets
et une valeur de retour de même forme. Corps CALCULÉS, preuve par REJEU sur git
show, octet par octet (`preuve_p4n_verbatim.py`). **Preuve d'écran par deux
TOURS RÉELS** (message « pong » au chat, avant/après) : mêmes phases (trois
points + bouton Arrêter, 2 bulles), même réponse, 0 erreur console ; bulle
utilisateur identique octet pour octet ; squelettes de page (repos, en vol,
fin) identiques après neutralisation des identifiants auto-générés Radix /
dnd-kit / poignée de redimensionnement (`p4n_tour_compare.py`). tsc ×3, Vitest
144/144, suite 24/38 (12 noms identiques + agent-resolution EXDEV), eslint :
5 avertissements identiques et antérieurs, erreurs 5 → 2 sans entrée nouvelle.
Interface : 602 fonctions, 17 au-dessus de 30, max 52. **Incident hors
périmètre** : la suite autonome efface le Python portable du lanceur
(`scripts/test-agent-starter-core.ts`), le lanceur est mort en phase 0 au
démarrage suivant (repli python système = alias Microsoft Store) — cause
tracée, récupération documentée, correction recommandée dans `p4n-verifs.txt`. **Corrigé en (151)** (03/12) : `pythonCandidates(agentDir, portableRoot?)`, épreuve sur dossier temporaire, verrou « 1 h » supprimé dans les deux lanceurs — `fix151-verifs.txt`.


P4-m (2026-12-03, §31 de couverture-reelle.txt) : **StorageSection
54 → 11** (settings/storage-section.tsx) — l'orchestrateur de la page Paramètres >
Stockage ; quatrième cible du classement final §27. Six corps coupés par ancres
(23 / 2 / 10 / 31 / 50 / 50 lignes, comptées) partent en six feuilles de fonction
(chargerInventaire 8 · resultatsDuGroupe 4 · totauxDe 4 · annulerSuppression 12 ·
supprimerVersion 11 · nettoyerProjet 10) : deps déstructurés sous le même nom,
useCallback / useMemo d'origine en wrappers à deps inchangés ; les noms des
feuilles diffèrent des consts locales (feuille homonyme = appel récursif). État,
pushToast, effet de montage, finFiltrage et JSX restent verbatim. Corps CALCULÉS,
preuve par REJEU sur git show, octet par octet (`preuve_p4m_verbatim.py`) ; tsc ×3,
eslint 1 erreur identique et antérieure (react-hooks/refs dans StorageBandeau),
Vitest 144/144, suite 24/38 (12 noms identiques à la référence worktree, plus
agent-resolution EXDEV environnemental), pile relevée par Hermes-Web.exe (HEAD =
marqueur après l'édition → marqueur falsifié pour reconstruire : 25 s, 14/14
chunks 200, BUILD_ID postérieur au source, empreinte des deps lisible dans le
chunk ; Python portable réinstallé en entier par le lanceur), rendu servi
IDENTIQUE OCTET POUR OCTET dans 7 états (14/14 captures, 0 écart). Interface :
592 fonctions, 18 au-dessus de 30, max 54. Quatre aborts d'ancre au dry-run et
1 TS1005 à la première écriture (parenthèse non réémise), corrigés avant livraison.


P4-l (2026-12-03, §30 de couverture-reelle.txt) : **ExtensionRow
54 → 4** (settings/extensions-section.tsx) — la carte d'une extension de la
page Paramètres > Outils & extensions ; troisième cible du classement final §27.
Cinq handlers en feuilles de module (basculerExtension 5 · verifierExtension 9 ·
mettreAJourExtension 7 · epinglerExtension 5 · retirerExtension 3) : api, toast
et setters en deps déstructurés sous le même nom, handlers d'origine en
wrappers d'une ligne, même signature ; les quatre dérivations en fonction pure
(libellesExtension 10, type de retour explicite) ; trois blocs JSX en
composants feuille (ExtensionEntete 5 · ActionsExtension 11 ·
DernieresModifications 4 — ouvrants réémis, conteneur d'expression rendu dans un
fragment) ; boîte « Retirer ? » et conteneur du corps déplié restés dans la
carte. Corps CALCULÉS, preuve par REJEU sur git show, octet par octet
(`preuve_p4l_verbatim.py`) ; tsc ×3 (1 TS2322 à la première écriture, fichier
remis à HEAD, type de retour explicite), eslint 0/0, Vitest 144/144, suite
22/38 (15 noms identiques, 2 EBUSY pile vivante), pile relevée par
Hermes-Web.exe (reconstruction naturelle : marqueur ≠ HEAD, 14/14 chunks 200,
BUILD_ID postérieur au source, empreintes de basculerExtension / wrapper /
libellesExtension dans le chunk ; étape dépendances : dotenv CASSÉ, 4e fois —
réparé par force-reinstall ciblé, passerelle allumée à la main, tour réel
« pong » par la gateway). Rendu servi : la base n'a aucune extension — la
sonde `db/sonde-p4l-extensions.mjs` pose deux lignes temporaires (serveur MCP
INSERT seul, dépôt par API GitHub en lecture seule) puis les retire ; page
Outils & extensions + cartes IDENTIQUES OCTET POUR OCTET dans 4 états (8/8, 0
écart) ; clic réel « Vérifier » en supplément (en vol, liste des 5 commits,
toast). Interface : 586 fonctions, 19 au-dessus de 30, max 54.



P4-j (2026-12-03, §28 de couverture-reelle.txt) : **AgentMotorBlocs
57 → 1** (settings/agent-motor-card.tsx) — la feuille « blocs d'état » de la
carte Hermes ; première cible du classement final §27. Le corps d'avant le
return (59 lignes) est coupé en un bloc puis tranché PAR LIGNES en trois
feuilles de fonction (messageDiagnostic 11 pure · useCopieMessage 2 ·
useFilOperation 8) ; les trois blocs JSX deviennent des composants qui
réémettent leur ouvrant et possèdent leur état local (ApercuNotes 15 ·
ScenarioProbleme 7 · FilLive 9), le `<p>` de la boucle du fil devient LigneFil
(11) avec `key={i}` sur l'appel. AgentMotorBlocs garde signature et props
(AgentMotorCard 52 ne bouge pas) et devient un emballage sans état ; corps
CALCULÉS, preuve par REJEU sur git show, octet par octet
(`preuve_p4j_verbatim.py`) ; tsc ×3, eslint 1/1 identiques et antérieurs,
Vitest 144/144, suite 22/38 (13 noms identiques + 2 EBUSY pile vivante), pile
relevée par Hermes-Web.exe (incident dotenv du lanceur, 3e fois — réparé),
rendu servi IDENTIQUE segment par segment dans 4 états (le seul écart : le
bloc « Cause connue » de EnTete, donnée périmée de l'incident, disparue seule
à 13:12). Interface : 565 fonctions, 21 au-dessus de 30, max 55. Aucun
incident de séance côté code.


P4-i (2026-12-03, §26 de couverture-reelle.txt) : **ChatHeader
37 → 8** (chat/chat-header.tsx) — l'en-tête du chat ; troisième et dernière
des hausses hors lot. Un hook (useCopyShareLink 3 : état de copie + copyLink
verbatim) et sept composants feuille (MenuPartage 10 · PastillePrompt 5 ·
BoutonParametres · BoutonSidebar · StatutConnexion · TitreConversation 4 ·
MenuExport 3), JSX verbatim dans des fragments, ouvrants avalés réémis par les
feuilles ; useMemo crumb et bouton Dépannage (aucune branche) laissés en place ;
corps CALCULÉS (HEAD découpé), preuve par REJEU sur git show, octet par octet
(`preuve_p4i_verbatim.py`) ; tsc ×3, eslint 0/0, Vitest 144/144, suite 22/38 (13
noms identiques + 2 EBUSY pile vivante), pile relevée par Hermes-Web.exe (build
37 s, aucun incident), rendu servi IDENTIQUE avant/après (DOM du <header> dans
4 états, menus Partager/Exporter, infobulle du prompt — clics et survol réels).
Incidents : la faute de P4-f reproduite (quatre ouvrants avalés, TS1381 ×4),
puis une prop typée obligatoire (TS2322) — fichier remis à HEAD deux fois.


P3-c (2026-12-02, §15 de couverture-reelle.txt) : **useChatSocketEvents
81 → 10** (use-chat-socket-events.ts) — 24 feuilles de module pures, corps
VERBATIM découpés programmatiquement (max surHello 11), deps déstructuré
sous son nom, déstructure du hook émondée des 17 noms partis avec les
feuilles, onConnect/onDisconnect gardés (disconnectTimer partagé), preuve
par REJEU sur HEAD, octet par octet (`preuve_p3c_verbatim.py`) ; tsc ×3,
eslint 1 avertissement (déps partielles volontaires ; le HEAD en comptait
2), Vitest 144/144, suite 23/38 avec les MÊMES 14 échecs avant/après le
jour même, rendu servi vérifié au navigateur.

P4-r (2026-12-03, §36 de couverture-reelle.txt) : **Sidebar
44 → 5** (chat/sidebar.tsx) — l'orchestrateur de la colonne unique : recherche,
tri des conversations, props partagées des lignes, repli des dossiers, renommage
et sous-dossier, ouverture d'un dossier trouvé, liaison disque, fin de
glisser-déposer ; neuvième cible du classement final §27. Le corps du composant pris
en UN bloc puis tranché par lignes (bordures assertées, 18 tranches) part en dix
feuilles (gererDragEnd 16 · useRenommageDossier 6 · useSousDossier 5 ·
ouvrirDossierTrouve 4 · useRecherche 4 · useTriDossiers 4 · lierDossierDisque 3 ·
useNonRangees 3 · itemPropsDe 2 · useRepliDossier 2) ; les états vivent dans le hook
qui les lit, aucun setter ne remonte vers un useCallback à deps [], aucune alerte
exhaustive-deps. Corps CALCULÉS, preuve par REJEU sur git show, octet par octet
(`preuve_p4r_verbatim.py`). **Preuve d'écran par le rendu SERVI** (1440x900, même
script AVANT / APRÈS) : 13 états IDENTIQUES EN BRUT (repos, recherche fructueuse et
vide, retour, renommage ouvert / fermé, sous-dossier ouvert / fermé, dossier ouvert
depuis les résultats, deux glisser-déposer RÉELS sans mutation — zone en
surbrillance, relâche sans effet —, dialogue de liaison et retour) ; gestes réels
(souris et clavier CDP) ; 0 erreur console (`p4r_sidebar_compare.py`). Build servi
prouvé par le sha256 du chunk principal (même sur :81), `onReorderProjects` 2 → 4
et `commencerSousDossier` 0 → 2 dans le minifié, BUILD_ID postérieur au source.
tsc ×3, Vitest 144/144, suite 25/38 (11 noms identiques + agent-resolution EXDEV),
eslint 0/0 avant et après. Interface : 640 fonctions, 13 au-dessus de 30, max 43.
SANS OBJET avec ces données : repli par chevron (pas de chevron sur le seul
dossier), archives, mutations réelles. Observation antérieure signalée : le focus
revient au bouton ⋯ après « Renommer » (Échap sans effet avant un clic dans le champ).


P4-s (2026-12-03, §37 de couverture-reelle.txt) : **VersionPopover
43 → 1** (chat/version-popover.tsx) — LE composant du versionnage (F-26) :
ouverture et journal (artifact:versions), sélection, étiquette inline,
épinglage, restauration, téléchargement, liste et pied ; dixième cible du
classement final §27. Le corps du composant (l. 55-326) pris en UN bloc puis
tranché par lignes (bordures assertées, 20 tranches) part en neuf feuilles :
un hook `useJournalVersions` (six états + fetch + ouverture + selected/current +
les quatre callbacks ; les setters naissent DANS le hook, donc les tableaux de
deps des useCallback restent inchangés et exhaustive-deps reste muet), deux
fonctions pures (appliquerEtiquette, appliquerEpingle — les ternaires imbriqués
`prev ? prev.map(…) : prev`) et six composants (EnteteVersions 3 ·
CorpsVersions 3 · LigneVersion 9 · EtoileVersion 3 · EtiquetteVersion 5 ·
PiedVersions 8) ; l'orchestrateur garde CC 1. Corps CALCULÉS, preuve par REJEU
sur git show, octet par octet (`preuve_p4s_verbatim.py`). **Preuve d'écran par
le rendu SERVI** (1440x900, même script AVANT / APRÈS) : 5 états IDENTIQUES
après neutralisation (carte badge v2 · ouvert avec la liste « v2 ↩ essai
sonde » + « v1 » · sélection d'une version non courante, « Restaurer v1 »
actif · double-clic d'étiquette, champ prérempli · réouverture) ; gestes réels
(souris et clavier CDP) ; 0 erreur console (`p4s_version_popover_compare.py`).
La v2 d'essai était TEMPORAIRE : insérée pour que le badge existe (il ne
s'affiche que si version > 1), supprimée ensuite, 4 → 3 vérifié ; aucune
mutation par l'interface. Seul écart brut : le libellé relatif « il y a 3 j »
→ « 4 j » (limite de 4 jours franchie entre les deux passes) — neutralisé,
dit. Échap dans le champ ferme aussi le popover (Radix écoute le document :
comportement d'origine, identique AVANT/APRÈS). Build servi prouvé par le
sha256 du chunk principal (même sur :81), la clé de prop `journal:` 0 → 14
dans le minifié et un BUILD_ID postérieur au source. tsc ×3, Vitest 144/144,
suite 25/38 (11 noms identiques + agent-resolution EXDEV), eslint 0/0 avant
et après. Interface : 649 fonctions, 12 au-dessus de 30, max 43
(AgentMotorEnTete). SANS OBJET avec ces données : restauration / épinglage /
étiquette validée / téléchargement réels, journal vide, chargement, plus de
deux versions.


P4-t (2026-12-03, §38 de couverture-reelle.txt) : **AgentMotorEnTete
43 → 1** (settings/agent-motor-card.tsx) — l'en-tête de la carte Hermes :
pastille et libellé d'état, le fil « une phrase par état », la cause connue lue
dans le journal, les boutons d'action ; onzième cible du classement final §27.
Cinq tranches découpées par ancres TEXTUELLES (première et dernière ligne
assertées) deviennent deux fonctions pures (`toneDuMoteur`, `libelleEtat` — les
chaînes de priorité verbatim ; la déclaration devient `return (` et le `;` final
`);`, la parenthèse évitant l'insertion de point-virgule après `return`) et trois
composants (`FilEntete` 12 · `CauseConnue` 6 · `ActionsEntete` 14 ; le bloc cause,
fait de conteneurs d'expression seuls, se rend dans un fragment) ;
l'orchestrateur garde sa coquille et cinq appels, CC 1. Corps CALCULÉS, aucun
renommage, commentaires qui précèdent un bloc laissés au site. Preuve par REJEU
sur `git show` octet par octet (`preuve_p4t_verbatim.py` : 53 244 → 57 948
octets, 5 tranches). **Preuve d'écran par le rendu SERVI** (1440x900, même script
AVANT / APRÈS) : la section `#t-motor` et son en-tête sont IDENTIQUES OCTET PAR
OCTET, 0 erreur console (`p4t_moteur_compare.py`) ; état des captures (donnée) :
pastille « Mise à jour disponible » (0.23.6 proposé), cause connue affichée, deux
boutons. Build servi prouvé par le sha256 du chunk principal
(3-4jom683ml_g.js, 648 291 octets, ea97c451…, identique sur :81), l'ancien chunk
P4-s en 404 et un BUILD_ID postérieur au source (marqueur build-rev FALSIFIÉ :
l'édition ne change pas HEAD, le lanceur aurait servi l'ancien build). tsc ×3,
Vitest 144/144, suite 26/38 → 25/38 (11 noms identiques + agent-resolution
EXDEV), eslint 1 erreur / 1 avertissement avant ET après (antérieurs). Interface
: 655 fonctions, 11 au-dessus de 30, max 40 (SingleTabGuard, ModesSection). SANS
OBJET (dit) : Hermes non détecté, opération en cours, retour arrière, fil de
secours — corps verbatim + rejeu.


P4-u (2026-12-03, §39 de couverture-reelle.txt) : **SingleTabGuard 40 → 14**
(components/single-tab-guard.tsx) — la garde « un seul onglet » : battement
localStorage, rôles principal / doublon, relais, verrou Web Locks, rechargement
volontaire (C-05) et bandeau du doublon ; douzième cible du classement final §27.
Onze tranches bornées descendent en neuf feuilles : le `role` mutable vit dans
`creerRoles` (claim et standBy VERBATIM), les compteurs de session dans
`creerRecharge` (`rechargerPrincipal` VERBATIM, commentaire C-05 compris), le
bloc Web Locks dans `poserVerrou` (rendu par `return notifyRelease`, donc
`if (locksApi) { … }` devient `if (!locksApi) return null;`), le JSX du bandeau
dans `BandeauDoublon` (INCHANGÉ, setters en props) ; les trois écouteurs partent
sans leur enveloppe. Quatorze reprises de nom, toutes COMPTÉES et listées par la
preuve. Preuve par REJEU sur `git show` octet par octet
(`preuve_p4u_verbatim.py` : 12 335 → 15 354 octets). **Preuve d'écran par le
rendu SERVI** (deux onglets réels sur :81, même script AVANT / APRÈS) : le
bandeau du doublon est IDENTIQUE OCTET PAR OCTET (1 729 octets) à l'apparition
et après la fenêtre de fermeture ; rôles primary/duplicate, deux boutons,
battement présent, 0 erreur console. Build servi prouvé par le chunk du bandeau
(3t8yc414fhrp7.js, 25 642 octets, sha256 491018056b3e9d8c…, seule copie du texte
sur disque, même sha256 sur :81) et un BUILD_ID postérieur au source ; le
contrôle « ancien chunk 404 » n'est pas utilisable (chunks inchangés au même nom,
copie standalone non purgée). tsc ×3, Vitest 144/144, suite 26/38 → 25/38
(11 noms identiques + agent-resolution EXDEV ; pool-ghost-streams EBUSY quand la
pile vit, rejoué arrêté), eslint 0/0 avant ET après. Interface : 664 fonctions,
10 au-dessus de 30, max 40 (ModesSection). SANS OBJET (dit) : texte de refus de
fermeture, relais après fermeture du principal, rechargement volontaire, replis
sans BroadcastChannel / sans Web Locks, /shared, PWA — corps verbatim + rejeu.


P4-v (2026-12-03, §40 de couverture-reelle.txt) : **ModesSection 40 → 6**
(settings/modes-section.tsx) — la section « Modes de chat » : défauts client,
sept cartes de mode, voix, treize consignes et bandeau « service muet » ;
treizième cible du classement final §27. 27 tranches bornées composent douze
feuilles : `lireDefautsModes` (l'ancien useMemo), `useEnvoiConsignes` (débounce,
flush, annulerEnvoi), `useConsignesModes`, `BandeauConsignes` et huit cartes dont
le JSX reste VERBATIM grâce à un contexte unique `ContexteModes` aux noms
d'origine. Quatre reprises : le ref des surcharges sort du rendu (règle
react-hooks/refs, apparue à l'extraction), `setPromptsError(false)` sort de
`loadPrompts` (set-state-in-effect), `onClick={loadPrompts}` → `onClick={onRetry}`,
le bloc d'annulation du débounce → `annulerEnvoi()`. Les défauts deviennent un
état relu dans le callback du bus : le useMemo à dépendance factice `[rev]`
disparaît (HEAD : 1 avertissement eslint → 0 après). Preuve par REJEU sur
`git show` octet par octet (`preuve_p4v_verbatim.py` : 46 514 → 53 273 octets).
**Preuve d'écran par le rendu SERVI** (Paramètres → Modes de chat, 1440x900) : la
section entière est IDENTIQUE OCTET PAR OCTET (72 162 caractères), 13 textareas
des deux côtés, 0 erreur console. Build servi prouvé par le chunk de la section
(2v0ar5bjf_f67.js, 650 318 octets, sha256 3d916878…, seule copie du texte, même
sha256 sur :81) et un BUILD_ID postérieur au source. tsc ×3, Vitest 144/144,
suite 26/38 → 25/38 (11 noms identiques + agent-resolution EXDEV). Interface :
676 fonctions, 9 au-dessus de 30, max 39 (useChatSettings). SANS OBJET (dit) :
bannière « service muet », états en vol, saisie/reset/changement de mode/débounce
— corps verbatim + rejeu ; le chargement des consignes est exercé.


P4-w (2026-12-03, §41 de couverture-reelle.txt) : **useChatSettings 39 → 7**
(hooks/use-chat-settings.ts) — les réglages du compositeur : modèles, effort
résolu par l'échelle, mode expert F-22, autorisations, recherche web et le bus
`hermes-ui:settings-changed` ; quatorzième cible du classement final §27. Cinq
tranches bornées : `lireExpertPersiste`, `fusionnerReglageExpert`,
`appliquerReglageReglages` (chaîne du bus verbatim, setters par `deps`),
`cranEffortPourEchelle` (corps du useMemo) et `persisterCranEffort` (corps de
l'effet de persistance). Une seule reprise : l'updateur expert délègue à la
feuille de fusion. Aucune règle de lint réveillée cette fois : eslint 0/0 avant
et après. Preuve par REJEU sur `git show` octet par octet
(`preuve_p4w_verbatim.py` : 10 693 → 12 945 octets). **Preuve d'écran par le
rendu SERVI** (1440x900, clic réel sur le sélecteur) : compositeur (10 739
caractères) et popover du sélecteur (50 291 caractères, bloc « effort » compris)
IDENTIQUES OCTET PAR OCTET, 7 lignes de modèle, 32 marqueurs d'effort, 0 erreur
console. Build servi prouvé par le chunk du hook (241t_703ua0c6.js, 116 482
octets, sha256 c39ccdff…, cité par la page, même sha256 sur :81) et un BUILD_ID
postérieur au source. tsc ×3, Vitest 144/144, suite 26/38 → 25/38 (11 noms
identiques + agent-resolution EXDEV). Interface : 681 fonctions, 8 au-dessus de
30, max 38 (ComposerSaisie). SANS OBJET (dit) : changement de modèle/d'effort/de
permissions, bascule recherche web, saisie d'un champ expert — la chaîne du bus
est exercée au chargement.


P4-x (2026-12-03, §42 de couverture-reelle.txt) : **ComposerSaisie 38 → 1**
(chat/composer.tsx) — la rangée de saisie : trombone et input caché, textarea
(menu slash, Entrée = envoi, collage), dictée, boutons stop / pièces jointes /
envoyer ; quinzième cible du classement final §27. Sept tranches bornées plus les
deux bords du textarea (les trois gestionnaires du milieu deviennent des appels)
donnent huit feuilles : `texteInvite`, `toucheSaisie` (clavier verbatim, `deps`),
`collerFichiers`, `ChampFichier`, `BoutonJoindre`, `ChampTexte`, `BoutonDictee`
et `BoutonEnvoi` (fragments) — ComposerSaisie garde le div et cinq appels.
Preuve par REJEU sur `git show` octet par octet (`preuve_p4x_verbatim.py` :
43 518 → 49 299 octets). **Preuve d'écran par le rendu SERVI** (1440x900, gestes
réels : frappe « / », Flèche bas, Échap, effacement) : rangée au repos, rangée
après saisie, menu slash et menu après Flèche bas identiques ; menu fermé par
Échap, « / » conservé, champ vidé, 0 erreur console. Écart brut **dit** :
l'ordre des attributs du bouton d'envoi change (`aria-label` / `disabled`) —
sérialisation React sans effet ; la forme canonique (attributs triés) donne les
quatre états identiques. Build servi prouvé par le chunk de la rangée
(2eg29w0djtaa1.js, 651 424 octets, sha256 473fd692…, cité par la page, même
sha256 sur :81) et un BUILD_ID postérieur au source. tsc ×3, Vitest 144/144,
suite 26/38 → 25/38 (11 noms identiques + agent-resolution EXDEV), eslint 1
avertissement antérieur identique. Interface : 689 fonctions, 7 au-dessus de 30,
max 36. SANS OBJET (dit) : Entrée = envoi (aucun message envoyé), collage,
dictée, plafond de pièces jointes, arrêt de génération.


P4-y (2026-12-03/04, §43 de couverture-reelle.txt) : **ProfilesSection 36 → 7**
(settings/profiles-section.tsx) — la section « Profils » : liste lue côté
service, création depuis les réglages courants, duplication, application par le
bus, suppression gardée, bandeaux ; seizième cible du classement final §27.
Huit tranches verbatim (`persisterProfils`, les trois gestes de liste,
`appliquerProfil`, `EnTeteListe`, `BandeauFlash`, `AlerteService`) et trois
tranches reprises (`FormulaireCreation`, `ListeProfils`, `LigneProfil`) — 7
reprises comptées, dont la ligne qui reçoit `applied` / `premier` et trois
handlers en props, et la boucle réécrite en appel de `LigneProfil`. Preuve par
REJEU sur `git show` octet par octet (`preuve_p4y_verbatim.py` : 13 407 →
19 490 octets). **Preuve d'écran par le rendu SERVI** (1440x900, 5 états à
gestes réels) : liste vide (1 899 caractères), formulaire (4 713), profil de
sonde « sonde p4y » créé (5 674), dialogue de suppression (22 486) et retour à
la liste vide (2 418) IDENTIQUES ; 0 profil avant la sonde, 0 après
suppression dans les deux passes, 0 erreur console. Build servi prouvé par le
chunk de la section (40-hvz0attled.js, 652 897 octets, sha256 6ab0c0e8…, seule
copie du texte, même sha256 sur :81). tsc ×3, Vitest 144/144, suite 26/38 →
25/38 (11 noms identiques + agent-resolution EXDEV), eslint 0/0 avant et après.
Interface : 700 fonctions, 6 au-dessus de 30, max 36. SANS OBJET (dit) :
application, duplication, « Annuler », Entrée / Échap, bandeaux de service muet.


P4-z (2026-12-04, §44 de couverture-reelle.txt) : trois cibles d'un même lot,
**useSystemPrompts 36 → 15**, **PromptPanelBody 36 → 1** et **AttachDiskDialog
31 → 9**. Sept corps de `.then` d'ack sortent en fonctions de module à `deps`
déstructuré ; le panneau du prompt se scinde en deux hooks (brouillon 8, gestes
11) et six feuilles, le compteur de caractères en fonction pure ; la modale
d'ajout passe ses chargements, liaisons et six gestes de navigation en fonctions
de module, `basename` remonté, effet d'ouverture et JSX intacts. Preuve par
REJEU sur `git show` octet par octet pour les trois fichiers
(`preuve_p4z_{prompts,panneau,attach}_verbatim.py` : 11 045 → 14 248, 15 985 →
21 683, 7 585 → 11 313 octets). **Preuve d'écran par le rendu SERVI** (1440x900,
7 états à gestes réels) : panneau (11 007 caractères), frappe locale (11 052),
bloc « Enregistrer dans la bibliothèque… » (12 704), modale sur « Ce PC »
(7 841), lecteur C: (22 535), retour (7 841) et champ « Nouveau dossier »
(23 283) IDENTIQUES en brut ET en forme canonique ; aucune écriture (prompt
jamais enregistré, preset jamais créé, aucun dossier coché) ; sélecteur natif
neutralisé (c'est le repli maison qui est testé, dit), 0 erreur console. Build
servi prouvé par le chunk du panneau (3m7qbql3wk827.js, 655 794 octets, sha256
5335a096…, porte la clé de prop NOUVELLE `onAppliquer`, même sha256 sur :81).
tsc ×3, Vitest 144/144, suite 26/38 → 25/38 (11 noms identiques +
agent-resolution EXDEV), eslint identique au HEAD (5 erreurs + 1 avertissement
antérieurs sur le panneau, 0/0 sur les deux autres fichiers). Interface : 725
fonctions, 3 au-dessus de 30, max 30. SANS OBJET (dit) : sauvegarde du prompt,
création de preset, coche / décolle d'un dossier, navigation profonde.


P6-a (2026-12-04, §45) : **zone OUTILLAGE — mesure, cliquet et gardes de
source réparées** (`scripts/`, 403 fonctions, médiane 4, max 183). La zone
n'avait jamais été auditée pendant P5 ; mesurée au HEAD 33587fe, elle rend
**une seule fonction grossie depuis P4** : `main` de `test-source-guards.ts`
(128 → 138, +10, la section [151] du correctif lanceur/tests) — le cliquet
REFUSE. En ouvrant le fichier, le vrai défaut apparaît : **les gardes de
source étaient rouges depuis P4-n**, 20 échecs sur 144 assertions, sans que
personne le voie. Trois causes : (a) le découpage P4-n a sorti chaque corps
de handler en fonction nommée (`ouvrirStream`, `accumulerDelta`,
`surArtefactDelta`, `surHello`…) et la garde cherchait encore
`const onX = (…) => {` — les invariants, eux, sont intacts ; (b) le `.sh`
est versionné en CRLF et l'assertion multi-ligne ne pouvait pas
correspondre ; (c) l'assertion ps1 exigeait `-c "import ruamel.yaml"` quand
le lanceur prouve cinq modules d'un coup. Correctif : la garde vise
désormais le CORPS (`corpsDe(source, nom)`, deux maillons vérifiés —
délégation puis garde), le hello est vérifié dans `surHello`, le `.sh` est lu
normalisé, le ps1 par expression régulière. **Preuve que la garde n'est pas
vide** : deux casses volontaires (garde `activeIdRef` retirée d'`ouvrirStream`
→ « corps ouvrirStream filtre par activeIdRef » ; `BUILD_REVISION && theirs`
remplacé par `theirs` → « la comparaison exige les deux révisions
présentes »), restaurées ensuite, 0 échec. Puis `main` (645 lignes, CC 138)
est découpé en **26 feuilles nommées**, une par section numérotée, appelées
dans l'ordre d'origine : CC 138 → 3, feuille max 15, 688 → 850 lignes. La
sortie du script sur l'arbre découpé est **identique au caractère près** à
celle du HEAD (même 144 assertions, mêmes 20 échecs), comparée par `diff`
avant le correctif des gardes. Vérifications : `bun scripts/test-source-guards.ts`
0 échec / 160 assertions, `tsc --noEmit -p scripts` 0, eslint 0/0,
`crap-delta` P5 → P6-a 0 grossie (27 nouvelles feuilles ≤ 15). Suite
autonome 25/38 : les 12 échecs sont **antérieurs et environnementaux**
(`EPERM mkdir 'F:'` sur test-providers-wallets, `ECONNREFUSED` sur
test-service-token, pile non lancée) — dits, non maquillés. 25 fonctions
restent ≥ 30 en outillage, toutes dans des scripts de test ou des sondes
(sauf `main` de `run-tests.ts`, 38) : suites LINÉAIRES d'assertions, un
découpage n'y réduirait aucun risque applicatif — la zone se juge à part,
décision de clôture.

P6-b (2026-12-04, §46) : **fiabilité de la suite autonome — 25/38 → 34/38**
(`p6b-suite-avant.txt` / `p6b-suite.txt`). Le tri des 12 échecs a montré
qu'aucun n'était du bruit : cinq causes de code, toutes des hypothèses POSIX
ou de l'état partagé. (1) `new URL(...).pathname` rend `/F:/…` sous Windows :
`mkdirSync` crée alors `F:` et échoue `EPERM`, `spawn(cwd)` part au mauvais
endroit — 13 fichiers, 25 occurrences, remplacées par `fileURLToPath`.
(2) La base jetable n'était purgée qu'à la FIN du test : un run avorté
laissait ses fournisseurs et le run suivant héritait d'un état inconnu
(« déjà dans la liste ») — purge AVANT le `mkdirSync`. (3) Les bancs à base
NEUVE ignoraient le verrou « première conversation rangée » ((127)) : les
tests qui ne surchargent pas `HERMES_CHAT_DB` lisent la base de dev, déjà
peuplée, et ne voient jamais la règle — nouveau `scripts/banc-projet.ts`
(`creerDossierDeBanc`, puis `{ projectId }`). (4) `test-agent-motor-flow`
écrivait un faux binaire POSIX (`.sh`) que `spawn` sans shell ne peut pas
exécuter sous Windows (`EFTYPE, uv_spawn`) : partie A vérifiée, partie B
IGNORÉE avec son motif (exit 42). (5) `scripts/run-tests.ts` extrayait le nom
du test par `split("/")` alors que Windows écrit `\` : `SERVICE_FIXTURES` ne
correspondait jamais et le service de fixture n'était pas démarré —
`test-service-token` « passait » ses cas de refus par accident (rien
n'écoutait) et échouait sur le cas d'acceptation. `basename` corrige les
deux. Cas particulier : l'assertion WAL après SIGTERM est déclarée SANS
OBJET sous Windows (pas de SIGTERM : `TerminateProcess`, le WAL reste, 41 232
o avant ET après ; aucune perte, SQLite réintègre à la réouverture) et reste
active ailleurs. Restent 2 échecs, ENVIRONNEMENTAUX et nommés :
`test-agent-resolution` (EBUSY sur `hermes-agent`, tenu par la passerelle
vivante) et `test-pool-ghost-streams` (EBUSY sur `db/hermes-chat.sqlite`,
tenu par le mini-service vivant) — ces deux épreuves renomment des fichiers
de l'app servie, elles ne peuvent pas passer pile allumée. Vérifications :
tsc -p scripts 0, eslint 0 erreur (1 avertissement antérieur), gardes 0
échec / 160 assertions, runs unitaires des 8 bancs corrigés tous verts
(opencode 26 · zai-coding 28 · reattach 25 · wallets 50 · 429-reasons 34 ·
gateway-canonique 35 · origin-guards 9 · service-token 5).

**État consolidé au 04/12** (`p6a-crap-{interface,service,outillage}.txt`) :
interface **739 fonctions, ZÉRO au-dessus de 30** (max 29 ; cliquet 0
grossie) ; service **695 fonctions, une seule au-dessus de 30** —
`startFakeGateway` 56, hors périmètre, et `testZaiSurface` 30 au seuil ;
outillage 403 fonctions, médiane 4, le reste jugé à part. Le chantier CRAP
n'a plus de cible de production.

Prochaines cibles (classement final du 03/12, après le lot P4 et ses douze
chantiers de séance — `hausses-p4-classement.txt`, delta contre
`hotspots.json` du 25/11 ; mis à jour après P4-z) : plus aucune fonction de
production au-dessus de CC 100 ; les hooks du chat sont tous sous la barre des
30 (useHermesChat 16 · useChatSocketEvents 10 · useTurnActions 9 ·
useConversations 16), le hook du flux de réponse aussi (useChatStream 54 → 5),
le fil de conversation aussi (MessageList 47 → 5), la barre de saisie aussi
(Composer 45 → 3), la sidebar aussi (Sidebar 44 → 5), le journal des versions
aussi (VersionPopover 43 → 1), l'en-tête de la carte Hermes aussi (AgentMotorEnTete
43 → 1), la garde « un seul onglet » aussi (SingleTabGuard 40 → 14), l'orchestrateur des
modes aussi (ModesSection 40 → 6), les réglages du compositeur aussi
(useChatSettings 39 → 7), la rangée de saisie aussi (ComposerSaisie 38 → 1), l'écran des profils aussi
(ProfilesSection 36 → 7), le prompt de la conversation et la modale d'ajout
d'un dossier aussi (PromptPanelBody 36 → 1, useSystemPrompts 36 → 15,
AttachDiskDialog 31 → 9), la page d'accueil aussi (26), les six écrans du
lot P4 (WebchatSection 75 → 21 · ProviderCard 69 → 4 · ModelPicker 57 → 22 ·
ModePicker 56 → 18 · AddProviderPanel 37 → 7), le corps du panneau d'artefact
(ArtifactBody 78 → 8), l'en-tête du chat (ChatHeader 37 → 8), la feuille
« blocs » de la carte Hermes (AgentMotorBlocs 57 → 1) et son orchestrateur
(AgentMotorCard 52 → 4), l'orchestrateur de la page Système (SystemSection
55 → 2), la carte d'extension (ExtensionRow 54 → 4) et l'orchestrateur de la
page Stockage (StorageSection 54 → 11).
Interface (`p4y-crap-interface.txt`) : 700 fonctions, 6 au-dessus de 30 (7
après P4-x), max 36 ; PLUS AUCUNE HAUSSE depuis l'audit dans l'interface. Par
ordre décroissant : PromptPanelBody 36 · useSystemPrompts 36 · AttachDiskDialog 31.
Côté service, hors des registres à 1 depuis P1, 24 fonctions dépassent 30
(testProviderKey 73 · buildMessageVersionsMethods 73 · createLlmPool 69 ·
parseModelOptions 68 ; hausses restantes : buildArtifacts 36 → 49,
parseModelOptions 66 → 68). La couverture n'est pas mesurée (CRAP = CC²) — le
chantier CRAP atteint son objectif posé à l'ouverture.

## Scripts de mesure et de chirurgie (`scripts/`)

- Mesure : `analyze_crap.py` (table + artefacts), `analyze_crap_edn.py`
  (analyse autoritative depuis crap.edn), `extract_hotspots.py` (hotspots.json
  via le parseur tree-sitter de crapper), `make_digest.py` (digest).
- Chirurgie par coupes ancrées (corps déplacés VERBATIM, bornes vérifiées) :
  `split_conversations.py` (vague 1), `extract_socket_events.py` +
  `inventory_effect{,2,3}.py` (vague 1 — inventaire des variables libres du
  grand useEffect), `refactor_llm_pool.py` (vague 2), `extract_conversations_hook.py`
  et `split_store_messages.py` (vague 3), `store_jetables.py`,
  `split_artifacts_shares.py`, `providers_valide.py`, `extract_turn_actions.py`
  et `split_turn_stages.py` (vague 4), `extract_agent_motor_leaves.py`
  (séance UI 25/11 — AgentMotorCard en 3 feuilles, JSX déplacé VERBATIM),
  `extract_sidebar_leaves.py` + `preuve_sidebar_verbatim.py` (vague 5 UI —
  Sidebar en 5 feuilles + 2 algorithmes purs, 23 plages prouvées au HEAD),
  `extract_composer_leaves.py` + `preuve_composer_verbatim.py` (vague 6 UI —
  Composer en 7 feuilles, 12 plages prouvées au HEAD),
  `extract_storage_leaves.py` + `preuve_storage_verbatim.py` (vague 7 UI —
  StorageSection en 5 feuilles, 13 plages / 801 lignes prouvées au HEAD),
  `extract_system_leaves.py` + `preuve_system_verbatim.py` (vague 7 UI —
  SystemSection en 2 feuilles, 8 plages / 560 lignes prouvées au HEAD),
  `p1_conversations_handlers.py` + `preuve_p1_verbatim.py` (P1 30/11 — helper
  `repondre(cb, data)` + 26 handlers de conversations.ts en fonctions de
  module, 81 formes prouvées au HEAD),
  `p2_chat_regenerate_feuilles.py` + `preuve_p2_verbatim.py` (P2 30/11 —
  chat:regenerate en 4 feuilles de module, liste blanche exacte des lignes
  apparues, 4 corps identiques ligne à ligne),
  `p3a_run_turn_idiomes.py` + `p3b_run_turn_chemins.py` +
  `p3c_run_turn_preparation.py` + `preuve_p3_verbatim.py` (P3-a 30/11 —
  runAssistantTurn en 8 feuilles, preuve par rejeu de la chaîne, octet par
  octet).
  `p3b_hermes_chat_feuilles.py` + `preuve_p3b_verbatim.py` (P3-b 02/12 —
  useHermesChat en 10 feuilles de module, corps découpés programmatiquement
  entre marqueurs uniques, preuve par rejeu, octet par octet).
  `p3c_socket_events_feuilles.py` + `preuve_p3c_verbatim.py` (P3-c 02/12 —
  useChatSocketEvents en 24 feuilles de module, corps découpés
  programmatiquement, preuve par rejeu, octet par octet).
  `p3d_turn_actions_feuilles.py` + `preuve_p3d_verbatim.py` (P3-d 02/12 —
  useTurnActions en 8 feuilles de module, wrappers en deps explicites,
  preuve par rejeu, octet par octet).
  `p4a_page_feuilles.py` + `preuve_p4a_verbatim.py` (P4-a 02/12 —
  HermesWebPage : partage → hook useShareConversation + 11 feuilles,
  corps calculés HEAD + renommages énumérés, preuve par rejeu page + hook).
  `p4b_webchat_feuilles.py` + `preuve_p4b_verbatim.py` (P4-b 03/12 —
  WebchatSection : 6 feuilles de module + composant ReglagesAvances, corps
  verbatim découpés du HEAD, preuve par rejeu sur git show, octet par octet).
  `p4c_provider_card_feuilles.py` + `preuve_p4c_verbatim.py` (P4-c 03/12 —
  ProviderCard : 7 feuilles de module + 5 composants feuille, corps
  verbatim découpés du HEAD, garde anti-gabarit-corrompu, preuve par rejeu
  sur git show, octet par octet).
  `p4d_model_picker_feuilles.py` + `preuve_p4d_verbatim.py` (P4-d 03/12 —
  ModelPicker : 3 feuilles pures + 3 composants feuille, corps verbatim
  découpés du HEAD, blocs JSX entiers, preuve par rejeu sur git show).
  `p4e_mode_picker_feuilles.py` + `preuve_p4e_verbatim.py` (P4-e 03/12 —
  ModePicker : 1 feuille pure + 4 composants feuille, corps verbatim
  découpés du HEAD, conteneurs rendus dans un fragment, preuve par rejeu).
  `p4f_add_provider_panel_feuilles.py` + `preuve_p4f_verbatim.py` (P4-f 03/12 —
  AddProviderPanel : 2 feuilles de module + 4 composants feuille, corps
  verbatim découpés du HEAD, ouvrants avalés réémis par les feuilles,
  preuve par rejeu sur git show, octet par octet).
  `p4g_artifact_body_feuilles.py` + `preuve_p4g_verbatim.py` (P4-g 03/12 —
  ArtifactBody : 1 hook + 5 composants feuille + 9 feuilles de fonction,
  corps verbatim découpés du HEAD, chaîne if/else if gardée telle et chaque
  expression en feuille, preuve par rejeu sur git show, octet par octet).
  `p4h_conversations_feuilles.py` + `preuve_p4h_verbatim.py` (P4-h 03/12 —
  useConversations : 2 feuilles de module verbatim, useCallback en
  wrappers avec deps inchangés, preuve par rejeu sur git show).
  `p4i_chat_header_feuilles.py` + `preuve_p4i_verbatim.py` (P4-i 03/12 —
  ChatHeader : 1 hook + 7 composants feuille, JSX verbatim dans des
  fragments, ouvrants avalés réémis, preuve par rejeu sur git show).
  `p4j_agent_motor_blocs_feuilles.py` + `preuve_p4j_verbatim.py` + `p4j_dom_compare.py`
  (P4-j 03/12 — AgentMotorBlocs : 2 hooks + 1 fonction pure + 4 composants
  feuille, corps d'avant le return tranché par lignes, JSX verbatim,
  ouvrants réémis, preuve par rejeu sur git show ; comparaison DOM segment
  par segment de la carte servie avant/après).
  `p4k_system_section_feuilles.py` + `preuve_p4k_verbatim.py` + `p4k_dom_compare.py`
  (P4-k 03/12 — SystemSection : 3 plages coupées par ancres → 3 hooks + 9 feuilles
  de fonction, corps de callbacks verbatim, deps déstructurés sous le même nom,
  wrappers d'une ligne à deps inchangés, preuve par rejeu sur git show ; comparaison
  DOM segment par segment de la page Système et de sa carte application, 3 états).
  `p4l_extension_row_feuilles.py` + `preuve_p4l_verbatim.py` + `p4l_dom_compare.py`
  (P4-l 03/12 — ExtensionRow : 5 handlers en feuilles de module à deps déstructurés,
  1 fonction pure (libellés), 3 blocs JSX en composants feuille, wrappers d'une ligne,
  preuve par rejeu sur git show ; comparaison DOM octet pour octet de la page Outils &
  extensions et de ses cartes dans 4 états, sonde `db/sonde-p4l-extensions.mjs`).
  `p4m_storage_section_feuilles.py` + `preuve_p4m_verbatim.py` + `p4m_cliquet.py` + `p4m_dom_compare.py`
  (P4-m 03/12 — StorageSection : 6 corps coupés par ancres → 6 feuilles de fonction
  à deps déstructurés, useCallback / useMemo en wrappers à deps inchangés, preuve
  par rejeu sur git show ; cliquet fonction par fonction ; comparaison DOM octet
  pour octet de la page Stockage et du dialogue Paramètres dans 7 états).
  `p4n_use_chat_stream_feuilles.py` + `preuve_p4n_verbatim.py` + `p4n_tour_compare.py`
  (P4-n 03/12 — useChatStream : 10 corps coupés par ancres → 10 feuilles de
  fonction à deps déstructurés, handlers en enveloppes d'une ligne au même
  paramètre, preuve par rejeu sur git show ; preuve par deux tours réels du
  chat, squelettes comparés après neutralisation des identifiants auto-générés).
  `p4o_agent_motor_card_feuilles.py` + `preuve_p4o_verbatim.py` + `p4o_dom_compare.py`
  (P4-o 03/12 — AgentMotorCard : corps d'avant le return pris en un bloc, tranché par
  lignes → 9 feuilles de fonction à deps déstructurés, callbacks du useEffect en
  enveloppes d'une ligne, preuve par rejeu sur git show ; preuve DOM par 4 états de la
  carte capturés par clics réels, identiques octet par octet après la re-sonde).
  `p4p_message_list_feuilles.py` + `preuve_p4p_verbatim.py` + `p4p_fil_compare.py`
  (P4-p 03/12 — MessageList : corps du composant pris en un bloc, tranché par lignes →
  13 feuilles, 5 de fonction (refs du suivi créés dans leur hook) et 8 composants en
  fragment ; preuve par rejeu sur git show ; preuve du fil servi par 3 états à gestes
  réels dont un tour « pong », identiques après neutralisation des identifiants auto-générés).
  `p4q_composer_feuilles.py` + `preuve_p4q_verbatim.py` + `p4q_compositeur_compare.py` +
  `capture_p4q_compositeur.py` (P4-q 03/12 — Composer : corps du composant pris en un bloc,
  tranché par lignes → 6 feuilles, callbacks à deps [] descendus dans le hook des setters,
  handlers de glisser-déposer en consts nommés ; preuve par rejeu sur git show ; preuve du
  compositeur servi par 7 états identiques octet par octet + envoi réel « pong »).
  `p4r_sidebar_feuilles.py` + `preuve_p4r_verbatim.py` + `p4r_sidebar_compare.py` +
  `capture_p4r_sidebar.py` + `p4r_suite_compare.py` (P4-r 03/12 — Sidebar : corps du composant
  pris en un bloc, tranché par lignes → 10 feuilles, états dans le hook qui les lit,
  chaîne if / else if de dépôt gardée telle quelle ; preuve par rejeu sur git show ; preuve de
  la sidebar servie par 13 états identiques en brut + deux glisser-déposer réels sans mutation).
  `p4s_version_popover_feuilles.py` + `preuve_p4s_verbatim.py` +
  `p4s_version_popover_compare.py` + `capture_p4s_version_popover.py` + `p4s_suite_compare.py`
  (P4-s 03/12 — VersionPopover : corps du composant pris en un bloc, tranché par lignes → 9
  feuilles (hook à setters locaux, 2 fonctions pures, 6 composants) ; preuve par rejeu sur
  git show ; preuve du popover servi par 5 états identiques sur une v2 d'essai temporaire).
  `p4t_motor_entete_feuilles.py` + `preuve_p4t_verbatim.py` + `p4t_moteur_compare.py`
  + `capture_p4t_moteur.py` + `p4t_suite_compare.py` (P4-t 03/12 — AgentMotorEnTete :
  cinq tranches par ancres textuelles → 2 fonctions pures (chaînes de ternaires verbatim,
  déclaration → `return (`) et 3 composants (fragment pour le bloc cause) ; preuve par
  rejeu sur git show ; preuve de la carte servie : section et en-tête identiques octet par
  octet, captures par gestes réels, ancien chunk en 404).
  `p4u_single_tab_guard_feuilles.py` + `preuve_p4u_verbatim.py` + `p4u_garde_compare.py`
  + `capture_p4u_garde.py` + `p4u_suite_compare.py` (P4-u 03/12 — SingleTabGuard :
  onze tranches bornées → rôle et compteurs dans leur fabrique, verrou Web Locks rendu
  par return, écouteurs sans enveloppe, bandeau en composant (JSX inchangé) ; preuve par
  rejeu (14 reprises comptées) ; preuve du bandeau servi par deux onglets réels).
  `p4v_modes_section_feuilles.py` + `preuve_p4v_verbatim.py` + `p4v_modes_compare.py`
  + `capture_p4v_modes.py` + `p4v_suite_compare.py` (P4-v 03/12 — ModesSection :
  27 tranches → 2 hooks, 1 fonction pure, 1 bandeau et 8 cartes à contexte unique ;
  preuve par rejeu ; preuve de la section servie : 72 162 caractères identiques).
  `p4w_chat_settings_feuilles.py` + `preuve_p4w_verbatim.py` + `p4w_reglages_compare.py`
  + `capture_p4w_reglages.py` + `p4w_suite_compare.py` (P4-w 03/12 — useChatSettings :
  5 tranches → chaîne du bus à deps déstructurés, fusion expert, cran d'effort, persistance ;
  preuve par rejeu ; preuve du compositeur et de son popover servis, identiques).
  `p4x_composer_saisie_feuilles.py` + `preuve_p4x_verbatim.py` + `p4x_saisie_compare.py`
  + `capture_p4x_saisie.py` + `p4x_suite_compare.py` (P4-x 03/12 — ComposerSaisie :
  7 tranches + les bords du textarea → 8 feuilles, gestionnaires en feuilles, blocs
  conditionnels en fragments ; preuve par rejeu ; preuve de la rangée servie par gestes
  réels, forme canonique des attributs).
  `p4y_profiles_feuilles.py` + `preuve_p4y_verbatim.py` + `p4y_profils_compare.py`
  + `capture_p4y_profils.py` + `p4y_suite_compare.py` (P4-y 03/12 — ProfilesSection :
  8 tranches verbatim + 3 reprises, gestes par `deps`, bandeaux en fragments, ligne et
  `p4z_system_prompts_feuilles.py` + `p4z_system_prompt_panel_feuilles.py`
  + `p4z_attach_disk_feuilles.py` + `preuve_p4z_prompts_verbatim.py`
  + `preuve_p4z_panneau_verbatim.py` + `preuve_p4z_attach_verbatim.py`
  + `p4z_ecrans_compare.py` + `capture_p4z_ecrans.py` + `p4z_suite_compare.py`
  (P4-z 04/12 — lot des trois dernieres cibles : 7 corps de `.then` en feuilles,
  2 hooks + 6 feuilles pour le panneau du prompt, 11 feuilles pour la modale
  d'ajout ; preuve par rejeu des trois fichiers ; preuve des sept etats servis,
  forme canonique des attributs).
  `p4aa_memory_card_feuilles.py` + `preuve_p4aa_verbatim.py` + `p4aa_ecrans_compare.py`
  (P4-aa 04/12 — MemoryCard : bloc etat+gestes en UN hook, trois feuilles a props nommees
  comme les variables du corps, deux fonctions pures pour les cadrans de la pastille ;
  preuve par rejeu ; preuve de la carte servie par 3 etats identiques en brut et en forme
  canonique).
  `p4ab_artifact_card_feuilles.py` + `preuve_p4ab_verbatim.py` + `p4ab_ecrans_compare.py`
  (P4-ab 04/12 — ArtifactCard : en-tete, statut, actions et zone d'apercu en 4 feuilles,
  sous-blocs remplaces par bornes textuelles, chaine d'etats en fragment ; preuve par
  rejeu ; preuve des cartes servies, deux conversations, brut et forme canonique).
  `p4ac_agent_motor_replis_feuilles.py` + `preuve_p4ac_verbatim.py` + `p4ac_ecrans_compare.py`
  (P4-ac 04/12 — AgentMotorReplis : gestes de la gateway distante en fonctions de module,
  historique en deux composants, formulaire laisse dans l'orchestrateur ; preuve par rejeu ;
  preuve des trois pieces servies, formulaire ouvert par clic reel puis referme).
  `p5a_repondre_gardes.py` + la sonde `db/sonde-p5a-repondre.mjs`
  (P5-a 04/12 — ouverture du chantier SERVICE : `handlers/reponse.ts` porte la definition
  unique de `repondre`, 120 gardes converties dans les deux registres, 16 fonctions en
  baisse ; sonde socket reelle en succes ET en refus).
  `p5b_sortir_handlers.py` (P5-b 04/12 — les corps de handlers sortent des registres :
  decoupage calcule par equilibre de parentheses/accolades, 4 handlers de mutations et
  7 de prompt en feuilles verbatim, registres a 1 ; sonde socket reelle, 9 verifications).
  `p5c_test_provider_key_feuilles.py` + `preuve_p5c_verbatim.py` (P5-c 04/12 — le test de cle
  sort en 9 feuilles verbatim : garde d'adresse, URL de test, surfaces z.ai, appel, quatre
  verdicts ; preuve par rejeu sur git show ; sonde socket reelle, 14 verifications).
  `p5d_store_versions_feuilles.py` + `preuve_p5d_verbatim.py` (P5-d 04/12 — la fabrique de
  versions du store rend une table de 10 feuilles (`this: Store` en premier parametre) ;
  preuve par rejeu ; sonde socket reelle, 6 verifications sur les chemins de refus).
  `p5e_llm_pool_feuilles.py` + `p5e2_resume_feuilles.py` + `p5e3_catalogue_feuilles.py` +
  `preuve_p5e_verbatim.py` (P5-e 04/12 — le pool LLM en 14 feuilles : selection, tour,
  repli vision, compaction, catalogue ; preuve par rejeu des TROIS passes ; sonde 6/6).
  `p5f_parse_model_options.py` + `preuve_p5f_verbatim.py` (P5-f 04/12 — l'extraction des
  modeles en 6 feuilles, expressions recopiees telles quelles ; 14 tests Vitest dedies).
  `p5g_llm_streams_feuilles.py` + `p5g2_trames_anthropic.py` + `preuve_p5g_verbatim.py`
  (P5-g 04/12 — les deux tours streaming : fetch et erreurs HTTP partages, boucle SSE
  partagee, etat de flux, trames Anthropic en feuilles ; preuve par rejeu des deux passes).
  `p5h_store_fabriques_feuilles.py` + `preuve_p5h_verbatim.py` (P5-h 04/12 — les deux
  dernieres fabriques du store (conversations 40, messages 41) en 14 feuilles `this: Store`).
  `p5i_store_artifacts_feuilles.py` + `preuve_p5i_verbatim.py` (P5-i 04/12 — la fabrique des
  artefacts du store (buildArtifacts 49) en 17 feuilles `this: Store`, dernier membre sans virgule ;
  preuve par rejeu ; sonde socket reelle, 10 verifications sans ecriture).
  `p5j_store_settings_feuilles.py` + `preuve_p5j_verbatim.py` (P5-j 04/12 — la fabrique des
  reglages du store (buildSettings 36) en 37 feuilles `this: Store`, docblock orphelin de fin garde ;
  preuve par rejeu ; sonde socket reelle, 15 verifications sans ecriture, vue des cles masquee).
  `p5k_webchat_flows_feuilles.py` + `preuve_p5k_verbatim.py` (P5-k 04/12 — les deux flux de
  pilotage par site (runAiStudio 48, runZai 34) en 9 feuilles `ctx: FlowCtx` par tranches d'indices ;
  preuve par rejeu ; sonde socket reelle `webchat:status`, tour reel sur site tiers non exerce).
  `p5l_webchat_engine_feuilles.py` + `preuve_p5l_verbatim.py` (P5-l 04/12 — le tour webchat
  (runWebchatTurn 34) en 4 feuilles a objet de dependances destructure, signature nommee ;
  preuve par rejeu ; sonde 10/10 : socket + refus executes par le vrai module, sans ecriture).
  `p5m_deux_main_feuilles.py` + `preuve_p5m_verbatim.py` (P5-m 04/12 — les deux derniers `main`
  (driver.ts 36, preuve-debat-parallele.ts 35) en 10 feuilles, une passe ; chantier SERVICE solde :
  zone 695 fonctions, une seule au-dessus de 30, hors perimetre ; sonde : refus du pilote 3/3, socket 5/5).
  liste en composants ; preuve par rejeu ; preuve des 5 états servis, profil de sonde
  créé puis supprimé, liste rendue à zéro).
- QA DOM de la carte moteur : `scripts/qa-motor-card-v3-dom.ts` (à la racine
  du repo, harnais auto-porté : Caddy :81 + front dev + service stubbé —
  scénario complet de la carte v3, 41 vérifications).
- QA DOM du Composer : `scripts/qa-composer-dom.ts` (à la racine du repo,
  harnais auto-porté : service base jetable + front dev + passerelle :81 du
  sandbox, journaux du service et du front en fichiers — 25 vérifications :
  structure des 7 feuilles, comportements slash/envoi/dépôt, mobile 375 px).
- QA DOM du Stockage : `scripts/qa-storage-dom.ts` (vague 7 UI — 21
  vérifications : compteurs, barre de filtres, bandeau de résultats,
  inventaire vide, effacement des filtres, mobile 375 px).
- QA DOM du Système : `scripts/qa-system-dom.ts` (vague 7 UI — 16
  vérifications : pastille d'état, chaîne de boutons, sonde « Vérifier
  maintenant » réelle, fil live absent au repos, carte Hermes, mobile).

## Reproduire la mesure

```bash
pip install -e <clone de github.com/unclebob/crapper>
cd mini-services/hermes-chat && bunx vitest run --coverage   # lcov Vitest
cp ../../target/coverage/typescript/mini-services__hermes-chat/lcov.info \
   ../../target/coverage/typescript/lcov.info                # lcov fusionné
cd ../.. && crapper --use-existing-coverage                  # table + crap.edn
```

Depuis la vague 4 : absolutiser les chemins SF du lcov fusionné avant crapper
(une ligne de sed, comme pour l'ambiguïté modes.ts) :

```bash
sed 's|^SF:|SF:/chemin/absolu/vers/hermes_ui/mini-services/hermes-chat/|' \
    target/coverage/typescript/mini-services__hermes-chat/lcov.info \
    > target/coverage/typescript/lcov.info
```

Le « Store jetable » (vague 4) fait tourner les builders du store sous Vitest :
sous Node, db-driver.ts bascule sur node:sqlite (le MÊME moteur SQLite) avec
une base :memory: — sous Bun, bun:sqlite natif reste utilisé par le service.

Deux exécutions successives post-vague 3 ont produit des rapports
**identiques octet par octet** (cf. `suite-tests.log`, contre-vérification).
