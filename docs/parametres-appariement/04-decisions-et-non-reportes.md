# 04 — Décisions, éléments gardés, écartés et non reportés pendant le report des Paramètres (26–27/12/2026)

Inventaire en lecture seule, fait le 27/12/2026. But : dire au nouveau chantier ce que le report du 26–27/12
a décidé, ce qu'il a gardé de l'application, ce qu'il a écarté de l'aperçu et ce qu'il n'a pas reporté —
avec, pour chaque point, la source.

Sources lues : `design/parametres-v7/DESIGN-EPURE.md` (règles E1–E10 l. 88–148 ; §7–§9, §12, §14, §40, §43–§47,
§52–§88 en entier), `FORK.md` §9 entrées (413) à (457) (l. 1564–1588), `docs/LEXIQUE-PARAMETRES-EN.md` (entier),
`docs/ETAT.md`, `docs/BILAN-PARAMETRES-REPORT.md` (entier), la référence de la skill
`F:/hermes/data/skills/software-development/hermes-web/references/parametres-report-chantier.md` (entier, citée
« réf. chantier »), `AGENTS.md`, deux lignes de `docs/RELEVE-MOTEUR-PARAMETRES.md`.

Limites de lecture : la fin de la ligne `ETAT.md:22` et la fin des lignes `FORK.md:1580`, `:1582`, `:1587` sont
coupées par le lecteur (lignes trop longues) ; `DESIGN-EPURE` §78–§88 couvre le même contenu. Aucun code n'a été
lu : « ce que montre l'application » est ce que les documents disent de l'application, pas une mesure.

Abréviations : **DE** = `DESIGN-EPURE.md` ; **LX** = `LEXIQUE-PARAMETRES-EN.md` ; **BIL** = `BILAN-PARAMETRES-REPORT.md` ;
**RC** = `parametres-report-chantier.md` ; **FK** = `FORK.md` §9.

---

## 1. Les règles de design de l'aperçu

Les dix mouvements (verdict « ok » de l'utilisatrice le 09/12 ; le dixième « appliqué sur recommandation, faute de
refus » — DE:238) :

| Règle | Énoncé (résumé fidèle) | Source |
| --- | --- | --- |
| E1 | Une ligne = un nom + une valeur. Rien d'autre. Pas de phrase sous les noms ; valeur de quatre mots au plus ; un nom obscur se renomme ; un « i » (infobulle) pour le cas difficile. | DE:88–96 |
| E2 | À droite d'une ligne, une seule chose : une valeur, ou une commande, ou une flèche. Jamais deux. | DE:98–100 |
| E3 | Un pli fermé dit une seule chose : texte gris, quatre mots au plus, ni italique, ni police de code, ni pastille. | DE:102–107 |
| E4 | L'effet (« au redémarrage », « prochaine session ») ne s'écrit plus sur les lignes ; il se dit après le changement, en bas du volet (ou par la confirmation d'« Enregistrer »). | DE:109–114 |
| E5 | Un état normal ne s'affiche pas. Seule l'exception a une couleur, toujours avec un mot. | DE:116–119 |
| E6 | Deux tailles de texte (14 px ; 12,5 px), une police, ni italique ni police de code au repos ; trois graisses. | DE:121–126 |
| E7 | L'orange a trois usages : interrupteur allumé, entrée active du rail, bouton principal (un seul par écran). | DE:128–131 |
| E8 | Moins de commandes visibles : au-delà de trois choix, un menu qui montre la valeur ; le segmenté reste pour deux ou trois choix fréquents ; les tableaux vivent derrière une porte ; aucun cadre dans un pli ouvert. | DE:133–137 |
| E9 | De l'air, peu de cadres : lignes de 44 px, 24–32 px entre groupes, filet court, retrait de 12 px, pas de phrase sous le titre d'entrée, loupe du rail sans cadre au repos. | DE:139–142 |
| E10 | Un écran ouvert remplace la liste (retour « ‹ Model » ou Échap). Facultatif ; appliqué sur recommandation. | DE:144–148 ; DE:253–255 |

Autres règles énoncées en tête de fichier :

- Ce que E1–E10 change des décisions d'avant : segmenté de 2–5 choix ramené à 2–3 ; résumé de pli en `Badge` → valeur en texte gris ; titre d'entrée + phrase → titre seul (DE:191–199).
- Ce qui ne change pas : les trois familles et le rail ; les plis, un seul ouvert à la fois, fermés au repos ; l'écran sur place, jamais de fenêtre modale ; **aucun réglage retiré ni perdu** ; les comptes réels ; « pas de doublons » (DE:203–207).
- Trois familles, « un réglage vit à un endroit » : l'entrée de son sujet ; l'autre endroit porte l'état, un lien de secours ou un lien permanent, jamais une copie ; un vrai doublon se fusionne (DE:342–353, §14).
- « Un état, une maison » : une valeur annoncée se déduit de l'état ; « Save » à l'écart seulement ; un réglage inerte est grisé et sourd (DE:2413–2415, §55).
- « Un réglage sans source ne se dessine pas » (loi dite « rien de faux à l'écran ») : posée pour Appearance (DE:2504, §60), General (DE:2524, §61), Data & Privacy (DE:2544, §62), System (DE:2566, §63) ; invoquée pour Tool access (DE:2775, §69).
- Le vide dit « None » seul ; « Upload » quitte l'écran : « Skill catalog », « Add provider or service », famille « Add-ons » (DE:2826, §73).
- Largeur : le panneau garde 860 px ; Skills et Providers prennent la page bord à bord ; règle « Échap » en une ligne ; sous 640 px les filtres en pastilles deviennent des menus (DE:2836, §74).
- Retouches : le rail suit le défilement ; le titre d'une entrée est un résultat de la loupe ; règle des trois lettres resserrée ; « Open its page » ouvre la fiche du fournisseur ; le point du rail se lit dans l'état (DE:2845, §75).
- Cinq noms confirmés avec leur source : Tool access, Limits, Privacy, Quick commands, Add-ons ; « Toolset in use », « All toolsets » (DE:2854–2855, §76).
- Règles d'écriture anglaise : casse de phrase, bouton = un verbe, un concept = un mot, identifiants inchangés, apostrophe droite (LX:31–47).

---

## 2. Les décisions du report qui s'écartent de l'aperçu

« Aperçu » = ce que DE §1–§77 décrit ; « Application » = ce que DE §78–§88, LX « Panneau réel », FK et BIL disent.

### 2.1 Le cadre et le rail

| Réf. | Ce que dit le document | Écran | Aperçu | Application |
| --- | --- | --- | --- | --- |
| DE:2876 §78 déc. (1) ; RC:43 | « les prix des tokens restent, rangés sous Hermes › Model — le retrait du 19/12 (§52) était temporaire, la maquette les y remet au chantier 3 ». DE:2884 : « la maquette n'a pas encore retrouvé les prix des tokens ». Aucune section du chantier 3 ne dit qu'ils y sont revenus. | Hermes › Model | « Pricing » retiré le 19/12 (DE:2384). | Bloc « Token prices » conservé (DE:2914). |
| DE:2884 §78 ; RC:45–46 ; BIL:80 | Entrée ouverte par défaut : « General » au chargement ; Hermes s'ouvre sur « Model » ; « à trancher quand tout Hermes sera reporté ». | Rail | S'ouvre sur Hermes, « Model » ouvert (DE:20). | S'ouvre sur General. |
| DE:2938 §83 ; RC:212–213 ; LX:17–20 | L'ancienne entrée « Profiles » de l'app (lots de réglages du chat, `lib/profiles.ts`) devient « Presets » et **reste une entrée du rail** dans Application. Leçon : « ne jamais écrire "l'ordre de l'aperçu" pour une entrée que l'aperçu n'a pas ("Presets") ». | Rail | Aucune entrée Presets (NON TROUVÉ dans DE §52–§77). | Entrée « Presets », après Conversations, plus un lien depuis Conversations (DE:2974). |
| DE:2878 §78 ; DE:2989 §87 ; RC:47–48, 66 ; BIL:18 | « Pendant le report, la maquette reste à `/parametres-apercu` ; pour une entrée reportée, c'est l'application qui fait foi. » Voir §6. | Tous | Référence de design. | Fait foi dès qu'une entrée est reportée. |

### 2.2 Hermes

| Réf. | Ce que dit le document | Écran | Aperçu | Application |
| --- | --- | --- | --- | --- |
| FK:1579 (428) déc. (2) ; DE:2903 §80 (4) ; DE:2914 §81 | Temperature, Max response tokens, Seed « retirées du panneau réel (aucune porte chez le moteur) ». | Hermes › Model | Écran « Advanced parameters » (DE:91, LX:67). | Retirées. L'aperçu garde l'écran ; « à aligner » : NON TROUVÉ pour ce point. |
| DE:2916 §81 adapt. (1) | « Les sous-agents ne sont plus un écran à part : une ligne qui s'ouvre sur place. » | Hermes › Model › Auxiliary models, Subagents, Fallback models | Cinq écrans de Model qui **remplacent la liste** (E10, DE:253–255). | Quatre lignes repliées qui s'ouvrent sur place (DE:2914). |
| DE:2914 §81 | Auxiliary models lit « les 11 tâches du moteur » ; Reasoning effort « inchangé » depuis l'entrée Models. | Hermes › Model | « 5 tasks » (DE:2393) ; effort Off / Low / Medium / High (LX:66). | 11 tâches (LX:222) ; effort Off / Low / Medium / High / **Max** (LX:221). Nature du contrôle dans l'app : NON TROUVÉ. |
| DE:2916 §81 adapt. (3) | « "Applies to new conversations" sous Auxiliary models, Subagents et Fallback models » (les limites viennent de la politique figée de la conversation ; la liste de repli est lue à l'ouverture). | Hermes › Model | Effet dit en bas du volet, après le changement (E4). | Note sous la ligne, au repos. |
| DE:2916 §81 adapt. (4) ; FK:1580 (432) ; BIL:74 | « La ligne "Auto-approval" de l'aperçu n'est pas reportée : la clé n'agit que dans les sessions d'un terminal… L'aperçu garde sa ligne : à aligner sur avis. » | Hermes › Model › Subagents | « Auto-approval » (DE:2394). | Rien. |
| LX:222, 245 | Phrases propres au panneau réel sous des lignes : « Hermes is off or did not answer — these lines are read from Hermes itself. » ; « Small side tasks use the conversation model unless you choose another. » ; « Hermes refuses to open the sites listed below. » ; « Masks keys and tokens in what tools return to the model… » ; « Read from Hermes — it cannot be changed from here yet. » | Hermes › Model ; Permissions | E1 : pas de phrase sous les noms (DE:88–90). DE:2926 (437) : « l'interrupteur garde le nom et gagne sa phrase ». | Phrases sous les lignes. |
| DE:2927 §82 adapt. (2) | « "Command approval" reste en lecture seule : changer le mode bloquerait les tours tant que l'app ne répond à aucune demande d'approbation. » FK:1579 (428) (4) : « l'écriture viendra quand l'app répond aux demandes d'approbation ». | Hermes › Permissions | Pli « Ask / Auto selon la commande » (DE:2368). | Lue sans écriture : « Smart · No rules » (DE:2924). |
| DE:2924 §82 ; DE:2782 §69 (399) | Capabilities : « quatre interrupteurs (Web search, Image analysis, Image generation, Browser) ». Aperçu (399) : « "Image analysis" et "Browser" n'ont plus d'interrupteur : ils ouvrent Tool access » ; « Web search » est une porte vers un écran (DE:2428). | Hermes › Capabilities | Deux lignes sans interrupteur + une porte. | Interrupteurs. |
| DE:2924 §82 ; DE:2405 §54 | « Terminal & files » : dans l'app, une ligne « (Terminal, Files) » qui s'ouvre sur place. Aperçu : une porte vers l'écran « Where commands run (Local \| Docker \| SSH) », « Image », « Host », « Command timeout ». Présence de ces champs dans l'app : NON TROUVÉ. | Hermes › Capabilities | Écran Terminal & files. | Deux interrupteurs. |
| DE:2924, 2927 §82 adapt. (1) | Tool access : « TOUS les groupes du moteur par famille (…, Other) » — 26 groupes ici (25 + le groupe de plugin `a2a`), « un groupe inconnu de l'aperçu se range sous "Other" ». Ouvre sur place. | Hermes › Capabilities › Tool access | Écran Tool access, 25 groupes en 5 familles, plis « Toolset in use », « Not for this app », « All toolsets » (DE:2776, 2855). | Ligne sur place ; 26 groupes ; famille « Other ». Pli « Toolset in use » / « All toolsets » dans l'app : NON TROUVÉ. |
| DE:2927 §82 adapt. (3) | États « Missing key » / « Not in this Hermes » joués sans réseau ; « sur cette installation, aucun groupe n'est sans clé : ils ne se sont pas vus à l'écran ». | Tool access | États dessinés (LX:210). | Existants, jamais vus à l'écran. |
| DE:2926 §82 (437) ; LX:245 | Checkpoints : la première ligne « s'appelle "Copy files before each change" ». | Hermes › Permissions › Checkpoints | Porte vers l'écran « Checkpoints » : interrupteur + Snapshots per folder, Store size cap, Skip files larger than, Delete old snapshots automatically, Keep snapshots for, Cleanup at most every (DE:2815). | Une ligne sur place ; un interrupteur nommé. Les six autres réglages dans l'app : NON TROUVÉ. |
| DE:2941 §83 adapt. (1) ; BIL:72 | « Pas de bouton "Use" sur un profil du moteur : `POST /api/profiles/active` ne change que les prochains lancements… le profil servi porte "In use". » Abandonné par décision. | Hermes › Profiles | Bouton « Use » (DE:2331). | « In use », pas de bouton. |
| DE:2941 §83 adapt. (2) | « "Choose a file…" devient un champ de chemin : un navigateur ne donne pas le chemin d'un fichier choisi. » | Hermes › Profiles › Profile archive | « Choose a file… » (LX:188). | Champ de chemin. |
| DE:2941 §83 adapt. (3) | « "Preview" et "Import" d'une session d'un autre agent ne sont pas reportés : aucune session étrangère sur cette installation pour les exercer. » | Hermes › Profiles › Sessions from other agents | « Preview » / « Import » (DE:2332). | « No sessions found » seulement. |
| DE:2941 §83 adapt. (4) ; BIL:90 | « La carte du moteur n'est pas re-skinnée » : ses parties sont les lignes « Engine version / update / connection / steps » de l'aperçu. | Hermes › Engine | Écran « Engine update » retouché (381) : une tête, version en 24 px, notes sans Markdown (DE:2655–2660). | Carte telle quelle ; notes en Markdown brut. |
| DE:2937, 2944 §83 ; BIL:71 | « Goals (Goal turn limit — une ligne, pas le bloc "Goals & reminders" de l'aperçu, qui parle d'une conversation) ». Abandonné. | Hermes › Automation | Écran « Goals & reminders » (DE:2325, 2375). | Une ligne `goals.max_turns`. |
| DE:2940 §83 (442) | Champ « When » : « un texte fantôme n'est pas une explication » → nom du champ, liste de suggestions (`datalist`) et une ligne. | Hermes › Automation › New job | Placeholder « every monday 9am · 30m · 0 9 * * * » (DE:2324). | Nom + suggestions + ligne. |
| DE:2938 §83 | Dans Hermes › Instructions, la bibliothèque dit « prompt » partout (« New prompt », « Prompt name ») ; « preset » ne désigne plus que les lots de réglages. | Hermes › Instructions | Mot de la bibliothèque dans l'aperçu : NON TROUVÉ (LX:227 note « New preset » pour le panneau réel au 18/12). | « prompt ». |
| DE:2937, 2941 §83 ; BIL:35, 83 | La carte moteur sort de System vers Hermes › Engine ; System « dit où est la carte ». BIL:35 : « System — non touché par ce report » ; BIL:83 : « le lanceur (System) est encore en français ». | System | Carte Application, fil en direct, What's new, Update history, Last startup en anglais (DE §63–§65). | System inchangé, en partie en français. |

### 2.3 Add-ons

| Réf. | Ce que dit le document | Écran | Aperçu | Application |
| --- | --- | --- | --- | --- |
| DE:2952 §84 ; DE:2956 ; BIL:67 | Approbation d'un hook : « la passerelle ne demande jamais son consentement à un terminal… c'est l'écran qui demande ("Run this command?" → "Approve and add") ». « Asks before the first run » non reporté. | Tools & extensions › Hooks | « Asks before the first run » (DE:2709). | Dialogue au geste. |
| DE:2950, 2956 §84 | « "Add a repository or server" : fermé, rien ; … ouvert, le champ et la liste réelle (Enabled, Update, Check, Pin, Remove, "N available", "Latest changes") ». « "Repositories & servers" comme titre » non reporté (« le bloc replié est l'entrée »). | Tools & extensions | Titre qui ouvre l'écran « Repositories & servers » (DE:2704, 2736–2738). | Bloc sur place ; rangées avec Update et Latest changes (que l'aperçu n'a pas : DE:2719, 2722). |
| DE:2950, 2956 §84 ; LX:247 | « What Hermes can do — 3 links » ; le 4e lien « Voice » attend son bloc. « Ready », « No key », « Depends on the model », « Present », « Manage keys », carte « Skills · Open » partent. | Tools & extensions | « 4 links » (DE:2748). | 3 liens. |
| DE:2964 §85 ; BIL:66 | « La maison "External" garde son nom — l'aperçu dit "By project" (§28), mais le panneau réel n'a pas de liaison skill ↔ projet : ce nom mentirait. » | Skills | « By project » (DE:2451). | « External ». |
| DE:2964 §85 ; BIL:67 | « Le point du rail "une clé manque" de l'aperçu (§58) — l'état des clés se lit dans la tuile. » Non reporté. | Rail (Skills, Providers) | Point dérivé des clés (DE:2460). | Non reporté. |
| LX:237 | « Le panneau réel disait encore "Upload" (trois endroits) et "Nothing…" : "Upload" est reporté (447 et 448…) ; "Nothing…" reste (un refus d'enregistrement, pas un vide). » | Skills, Providers | « None » seul (DE:2826). | « Nothing… » reste. |

### 2.4 Application

| Réf. | Ce que dit le document | Écran | Aperçu | Application |
| --- | --- | --- | --- | --- |
| DE:2891 §79 adapt. (2) | « La maquette dit "Project for the first conversation" : le panneau réel et le registre disent "Folder for first conversations", et gardent leur mot. » | Conversations › Working folder | « Project for the first conversation » (LX:88). | « Folder for first conversations ». |
| DE:2974 §86 ; DE:2994 §88 ; LX:238 | « Models & prompts — un lien vers Presets » ; puis (455) deux liens : « Mode instructions » → Modes, « Complete presets » → Presets ; « les favoris vivent dans le sélecteur de modèle du chat, la ligne n'en promet plus ». | Conversations › Models & prompts | Contenu du groupe dans l'aperçu : NON TROUVÉ dans les sections lues. | Deux liens. |
| LX:226 ; DE:2496 §59 | Modes : « Instructions — one per voice / role / step ». §59 l'avait laissé : « "Shared instructions" contre le "Instructions" du panneau réel ». | Modes | « Shared instructions » (DE:2478, 2496). | « Instructions ». |
| DE:2984, 2994 §87–§88 ; RC:77–80 | La loupe « cherche parmi ce qui a un nom dans une table : les entrées, les blocs de Hermes, les clés du moteur, les réglages du registre » ; « les clés sans écran dans les Paramètres (les favoris, `agent.update`) ne sont plus indexées » ; 8 résultats au plus. | Loupe | 483 cibles, lignes d'écran comprises, règle des trois lettres (DE:2757, 2845, 2847). | Périmètre plus étroit ; champ dit « Search settings » depuis (454) (DE:2989, LX:146). Règle des trois lettres dans l'app : NON TROUVÉ. |

Constat non étiqueté « décision » dans les documents : l'aperçu ouvre des **écrans qui remplacent la liste** (E10) pour Model, Tool access, Terminal & files, Rules & blocklist, Limits (5 écrans), Privacy (4 écrans), Checkpoints, Web search ; l'application reportée ouvre des **lignes sur place** (DE:2914, 2924, 2926). Seul §81 adapt. (1) le dit en toutes mots pour les sous-agents.

---

## 3. Éléments de l'aperçu déclarés « non reportés » ou « abandonnés »

| Élément | Raison écrite (citation courte) | Technique ou préférence | Ce qu'il faudrait pour le reporter avec de vraies données |
| --- | --- | --- | --- |
| « Restore » sur un écart à la valeur d'origine (DE §40) | « l'origine vit dans le code du moteur, pas dans une table lisible par l'application. Le premier pas serait un relevé des valeurs d'origine, sans rien écrire » (BIL:61 ; DE:2985 ; RC:81–82) | Technique | Un relevé des défauts du moteur (`hermes_cli/config_defaults.py`), sans écriture, puis une table lisible par l'app. À noter : `RELEVE-MOTEUR-PARAMETRES.md:60` mentionne une route `/defaults` (« `/raw` remplace tout le fichier — à ne jamais utiliser ») ; ce point n'est croisé avec la raison écrite nulle part. |
| L'éclair d'une seconde sur la ligne où la loupe mène | « la loupe ouvre le bloc, pas encore la ligne » (BIL:62 ; DE:2985) | Technique (ordre des lots) | Ouvrir la ligne, pas seulement le bloc (`useBlocDemande` ouvre le bloc depuis 454, DE:2994). |
| « Voice » (4e lien de Tools & extensions) et les plis de Conversations sans réglage réel : Composer, Voice, During a turn, Documents, Usage statistics | « L'application n'a pas ces réglages ; rien de faux n'est dessiné » (BIL:63 ; DE:2975) | Technique | Une source réelle par pli (registre, service ou moteur). Remarque : ETAT.md:12 liste « Uploads + dictée/TTS (F-07/F-16) » et LX:222 une tâche auxiliaire « Voice chat » — le lien avec le pli « Voice » n'est pas traité dans les documents. |
| « Export or delete » et « Public links » | « exporter et supprimer vivent déjà dans le menu d'une conversation » (BIL:64 ; DE:2975) | Préférence (règle « un réglage vit à un endroit », RC:67–69) | Rien, sauf à changer la règle ; pour « Public links », une liste côté service (DE:2558). |
| Les titres déduits des modes (« Plan · Main model · Custom instructions ») | « les cartes réelles montrent déjà la valeur sous chaque ligne » (BIL:65 ; DE:2975) | Préférence | Rien d'indiqué. |
| « External » → « By project » | « l'application n'a pas de lien entre un skill et un projet. Ce nom mentirait » (BIL:66 ; DE:2964) | Technique | Une liaison skill ↔ projet (piste §16/ETAT.md:25 : `<dépôt>/.hermes/skills`, `skills.trusted_project_dirs` ; `created_by` ne prouve pas l'auteur). |
| « Asks before the first run » | « la passerelle ne demande jamais (`agent/shell_hooks.py`) » (DE:2952, 2956 ; BIL:67) | Technique | Rien : remplacé par le dialogue au geste. |
| « Repositories & servers » comme titre | « le bloc replié est l'entrée » (DE:2956 ; BIL:67) | Préférence | Rien d'indiqué. |
| Le point « une clé manque » du menu | « l'état des clés se lit dans la tuile » (DE:2964 ; BIL:67) | Préférence | Rien d'indiqué. |
| « Approval requests in the conversation » | « aucune clé réelle » (DE:2930 ; BIL:67) | Technique | Une clé chez le moteur. |
| « Auto-approval » (abandonné) | « sa clé n'agit que dans les sessions d'un terminal » (DE:2916 ; BIL:74) | Technique | Rien ; « l'aperçu garde sa ligne : à aligner sur avis » (RC:40–42). |
| « Goals & reminders » (abandonné) | « c'est une conversation, pas un réglage » (BIL:71 ; DE:2944 ; RC:172–174) | Préférence (règle de la maison) | Fait autrement : la ligne « Goal turn limit » (`goals.max_turns`). |
| « Use » sur un profil du moteur (abandonné) | « un profil se choisit, il ne s'applique pas d'ici » ; le lanceur démarre la passerelle sur `--profile default` (BIL:72 ; DE:2941 ; RC:164–168) | Technique | Que le lanceur (`hermes-ui.ps1`, `agent-starter.ts`) lise le profil actif. |
| Les réglages d'expert (abandonnés côté application) | « aucune porte chez le moteur » (DE:2903 ; FK:1579) | Technique | Une porte chez le moteur — ou retirer l'écran de l'aperçu. |
| « Choose a file… » | « un navigateur ne donne pas le chemin d'un fichier choisi » (DE:2941) | Technique | Rien d'indiqué (champ de chemin posé). |
| « Preview » / « Import » d'une session d'un autre agent | « aucune session étrangère sur cette installation pour les exercer » (DE:2941) | Technique (pas de donnée réelle) | Une session Codex CLI ou Claude Code sur la machine. |

Éléments de l'aperçu absents des sections du report **et** des listes « non reporté / abandonné » (raison écrite : NON TROUVÉ) :

- Le pli « Quick commands » (DE:2814, 2854) — DE:2869 dit seulement « Le panneau réel "Quick commands" attend toujours sa source ». BIL:25 liste dix blocs dans Hermes, sans lui.
- L'écran « Saved logins » (DE:2313) — Permissions dans l'app : Command approval, Rules & blocklist, Checkpoints (DE:2924).
- L'écran « Personality & style » / SOUL.md (DE:2299–2300) et « Project instructions » (DE:2418) — Instructions dans l'app : LX:222, 227.
- L'écran « Terminal & files » et ses champs « Where commands run », « Image », « Host », « Command timeout » (DE:2405 ; LX:199–200).
- Les six réglages de Checkpoints (DE:2815).
- Les plis « Toolset in use », « All toolsets », « Not for this app » (DE:2776, 2855 ; LX:205–210).
- Toute la refonte de System (DE §63–§65) : fil en direct, « What's new », « Update history », « Last startup » en anglais — alors que le plan du chantier 5 prévoyait « System — touche le lanceur, français → anglais sur accord » (RC:16–17).
- Conversations : « Archive after », « Ephemeral conversations » (LX:90) — History dans l'app : « Conversation order » seul (DE:2977).
- Les décisions Providers de §58 (« Connected. » retiré, « Account / Accounts (N) », http sur cette machine seulement, parcours « Other — custom address ») — §85 ne rapporte que les mots et les menus mobiles (DE:2963).
- « Open its page » ouvre la fiche du fournisseur (DE:2845) ; la règle des trois lettres (DE:2845).

---

## 4. Ce que l'application a et que l'aperçu n'a pas

| Élément | Où | Décision qui l'a gardé |
| --- | --- | --- |
| « Token prices » (Input price / Output price, « Depends on the model », « Pricing not saved. » — LX:221) | Hermes › Model | DE:2876 §78 déc. (1) ; RC:43. |
| L'entrée « Presets » (sept réglages d'un lot de chat) | Rail, famille Application | DE:2938 §83 ; RC:212–213 ; LX:17–20. |
| Les 11 tâches auxiliaires du moteur (aperçu : 5) et l'effort « Max » | Hermes › Model | DE:2914 §81 (« lues chez lui ») ; LX:221–222. Aucune décision écrite : ce sont les vraies données. |
| « Copy files before each change » | Hermes › Permissions › Checkpoints | DE:2926 §82 (437) ; LX:245. |
| Les phrases propres au panneau réel (LX:245–247) : « Every tool group Hermes offers here, by family… », « They take effect after it restarts. File read cap applies at once. », « Needs a key — add it under Providers. », « Not in this Hermes », « Installation started in the background », « No hook yet. », « not approved, it won't run », « Hook added. », « Job created. », « Archive exported. », « Profile restored. », « last run OK », « blocked: check its settings » | Hermes ; Tools & extensions | LX:245–247 ; DE:2950, 2952. Aucune décision écrite. |
| La famille « Other » de Tool access (groupes de plugins) | Hermes › Capabilities | DE:2927 §82 adapt. (1). |
| « Update », « Latest changes », « N available » sur une rangée ajoutée | Tools & extensions | DE:2950 §84 (ExtensionRow) ; l'aperçu les jugeait « au report » (DE:2722). |
| Recherche, tri, filtre par type, épingles (« Version pinned », « Pin / Unpin ») de la page documents | Data & Privacy | DE:2683 §67 (« Ils restent dans l'application ») ; LX:241. |
| « Checks responding: N/4 », « service v1.3.0 » au pied du rail, « Open Settings », « Back », « Close » | Rail | LX:216. |
| Carte moteur : « History · N steps », « Hermes is installed on another machine », « Engine address / Access code », « Disconnect this gateway », « Gateway connected / disconnected », « Requesting… / Request not sent » | Hermes › Engine | LX:217 ; DE:2941 §83 adapt. (4). |
| « The service didn't respond (8 s). » (note de « Working folder » et toast) ; « Setting not saved » distingue service muet et refus | Conversations ; toasts | DE:2994 §88 ; LX:238. |
| « Nothing… » (refus d'enregistrement) | Skills, Providers | LX:237. |
| « Compacter » (libellé encore français de la jauge du chat, cité tel quel) | Hermes › Memory & context | LX:24, 227. |
| « Folder for first conversations » | Conversations | DE:2891 §79 adapt. (2). |
| « External » | Skills | DE:2964 §85. |
| « Instructions » (aperçu : « Shared instructions ») | Modes | LX:226 ; DE:2496 §59. |
| Interrupteurs sur « Image analysis » et « Browser » | Hermes › Capabilities | DE:2924 §82 (aucune décision écrite ; l'aperçu les avait retirés en 399, DE:2782). |
| « Search a setting » (avant 454) | Loupe | Remplacé par le mot de l'aperçu « Search settings » (DE:2989 ; LX:146). |

---

## 5. Les règles du dépôt qui s'appliquent au nouveau chantier

| Règle | Source |
| --- | --- |
| Lire `DEMARRAGE.md` et `docs/ETAT.md` en ouverture ; chercher avant de lire (`src/`, `mini-services/` à la demande) ; `design/` seulement en ciblant un panneau ; ne jamais lire `bun.lock`, `db/`, `download/`, `upload/`. | `AGENTS.md:8–15`, règle 1 (`AGENTS.md:19–20`) |
| FORK.md : ne pas le charger en entier ; §9 par entrées. | `AGENTS.md:21–24` |
| Pas de collage brut de logs ; un extrait plus le chemin. | `AGENTS.md:27–28` |
| Conventions : nouvelles fonctionnalités = nouveaux fichiers ; migrations SQLite additives ; registre `src/lib/settings.ts` pour tout réglage ; UI des Paramètres en anglais (lexique), panneau réel « suit lot par lot », reste de l'UI et doc en français ; entrée datée au journal FORK.md §9 pour toute décision structurante. | `AGENTS.md:29–35` |
| Tests : `scripts/test-*-flow.ts` du périmètre ; jamais un banc E2E seul contre la pile vivante — `bun scripts/run-tests.ts --e2e --iso <filtre>`. | `AGENTS.md:36–40` ; `ETAT.md:81, 85` |
| Livrables en Markdown uniquement (décision du 21/11) ; jamais `.docx`, `.pdf` ; pas d'export `.png` des maquettes. | `AGENTS.md:41–46` |
| Maquette de référence : « seule `maquette-parametres-v5.html` fait foi » (AGENTS.md:13) — mais `AGENTS.md:31–33`, `BIL:7, 18`, `DE:2878` désignent `/parametres-apercu` (v7). Voir §7. | `AGENTS.md:13` contre `AGENTS.md:31–33` |
| « Rien de faux à l'écran » : « Un réglage sans source ne se dessine pas » ; « la loi "rien de faux à l'écran" l'emporte sur la maquette ». | `DE:2504, 2524, 2544, 2566` ; `RC:64–66` |
| « Un réglage vit à un endroit » (trois familles) : l'autre endroit porte un LIEN (`LienRenvoi`, par `onNavigate`), jamais une copie ; un geste qui vit déjà ailleurs ne se redessine pas. | `DE:342–353` §14 ; `DE:2761` §68 ; `DE:2180` §40 ; `RC:67–69` ; `BIL:64` |
| Rien ne s'écrit chez le moteur sans avis : « point d'arrêt : rien ne s'écrit chez le moteur avant avis » ; six décisions attendent l'avis ; puis « ça me paraît OK » (26/12). Gardes : copie datée de `config.yaml`, une clé par écriture, relecture après. | `DE:2877, 2907, 2908` ; `FK:1579` (428) ; `RC:13–14, 56–57` ; `BIL:16, 95` |
| `/raw` interdit : « jamais le fichier, jamais `/api/config/raw` ». | `FK:1579` (428) ; `RELEVE-MOTEUR-PARAMETRES.md:60, 274` |
| Un réglage déménage avec sa clé (rien à migrer) ; un mot d'écran qui change se cherche dans tout `src/` ET `scripts/`. | `RC:70–73` |
| Mesurer avant et après sur l'écran servi (`scripts/parametres-servis.py`) ; un choix de menu se fait au clavier (un clic décalé a écrit chez le moteur le 26/12). | `RC:61–63, 86–99` ; `DE:2917, 2920` |

---

## 6. La règle « pour une entrée reportée, c'est l'application qui fait foi »

Où elle est écrite :

- `DE:2878` §78, « Méthode » : « Pendant le report, la maquette reste à `/parametres-apercu` ; pour une entrée reportée, c'est l'application qui fait foi. » — posée dans le plan des six chantiers.
- `DE:2989` §87, « Fin du report » : « L'application fait foi pour toute entrée reportée ; l'aperçu reste à `/parametres-apercu` comme référence de design. »
- `RC:47–48` (« Pendant le report ») et `RC:66` (règle 6 : « l'aperçu reste la référence de design, l'application fait foi pour une entrée reportée »).
- `BIL:18` : « Depuis le report, pour une entrée reportée, c'est **l'application qui fait foi**. L'aperçu reste la référence de design. »

Ce qu'elle n'est pas : dans les documents lus, aucun « ok » de l'utilisatrice portant sur cette règle seule — elle apparaît comme une phrase du plan (DE:2878), énoncée au même titre que la méthode (NON TROUVÉ pour une approbation datée). La demande d'origine était « il serait peut-être temps de reporter la maquette sur l'application » (DE:2875).

Ce qu'elle a permis de garder (tous cités au §2 et au §4) :

- Un mot de l'application : « Folder for first conversations » (DE:2891), « External » (DE:2964), « Instructions » dans Modes (LX:226), « Nothing… » (LX:237), « Compacter » (LX:24).
- Un contrôle existant : les interrupteurs d'« Image analysis » et « Browser » (DE:2924) ; « Update » et « Latest changes » des rangées ajoutées (DE:2950) ; la carte moteur telle quelle (DE:2941) ; Reasoning effort « inchangé » (DE:2914).
- Une phrase sous une ligne : DE:2926 ; LX:222, 245–247.
- Une entrée de plus au rail : « Presets » (DE:2938 ; RC:212–213).
- Un bloc de plus : « Token prices » (DE:2876).
- Une entrée non touchée : System (BIL:35).

---

## 7. Incohérences trouvées entre les documents (liste brute)

1. Référence de maquette : `AGENTS.md:13` (« seule `maquette-parametres-v5.html` fait foi ») contre `AGENTS.md:31–33` (aperçu `/parametres-apercu` en anglais depuis le 18/12), `BIL:7, 18` et `DE:2878` (aperçu v7 = référence de design).
2. `ETAT.md:1` : titre daté « 2026-12-17 » alors que le contenu suit jusqu'au 27/12 (ligne 22).
3. `ETAT.md:22` : « (422) à (456) » ; `FK:1588` porte une entrée (457) ; `BIL:3` date le bilan du 27/12.
4. `ETAT.md:15` : « la maquette se reporte… (DESIGN-EPURE §78, six chantiers) » et « le rail se lit en trois familles » ; `LX:17–19` : « Le premier groupe ne porte pas de nom » — trois groupes, deux noms de famille (ADD-ONS, APPLICATION).
5. `ETAT.md:15` : « "Modèles" absorbée » (français) ; `LX:17` : « "Models" absorbée » (anglais, mot à l'écran depuis le 18/12).
6. Nombre de toolsets : `FK:1579` (428) « la liste vient du moteur (60 toolsets) » ; `DE:2903` §80 « ses 25 toolsets » ; `DE:2777` §69 « 57 entrées : 22 jeux par surface, 3 toolkits, 32 groupes → 25 groupes ».
7. Commits d'avance : `RC:21` « 237 commits d'avance » ; `BIL:78` « 240 changements sont enregistrés » — deux chiffres le même jour, sans date de mesure.
8. Prix des tokens : `DE:2876` dit que la maquette « les y remet au chantier 3 » ; `DE:2884` « la maquette n'a pas encore retrouvé les prix » ; aucune section §81–§83 ne les remet ; `BIL:83` ne les liste pas parmi « à aligner ».
9. Nombre de « non reportés » : `BIL:14` « sept points » ; `DE:2985` en numérote six (dont un méta) ; `RC` n'en donne pas de nombre ; et les éléments listés au §3 (Quick commands, Saved logins, Personality & style, System…) ne figurent dans aucune liste.
10. Chantier 5 : `RC:16–17` prévoit « System — touche le lanceur, français → anglais sur accord » ; `DE:2970–2979` §86 ne mentionne pas System ; `BIL:35` « non touché par ce report ».
11. Loupe : `DE:2984` (452) « un champ "Search a setting" » ; `LX:146` : l'aperçu dit « Search settings » depuis le 23/12 — le report a d'abord pris un autre mot, corrigé en (454) (`DE:2989`).
12. `RC:4` : « DESIGN-EPURE §1–§80 » dans l'en-tête ; le fichier va jusqu'à §88.
13. « 860 px pour les huit entrées » (`DE:2836`) : l'aperçu a dix entrées à cette date (`DE:2702`) — huit au volet, Skills et Providers en page entière ; la formulation prête à lecture.
14. Terminologie Control approval : `DE:2397` « Approval requests in the chat » → `DE:2417` « in the conversation » ; `LX:161` « Approval requests in the conversation (21/12 : "chat" retiré) » — cohérent, mais `BIL:67` cite « Approval requests in the conversation » comme non reporté alors que `DE:2930` le dit sans clé réelle.
15. « Restore » : `BIL:61` et `RC:81–82` (« la table des clés n'a pas de défaut — les origines vivent dans le code du moteur ») contre `RELEVE-MOTEUR-PARAMETRES.md:60` (une route `/defaults` est listée dans la porte B).
16. Voix : `BIL:63` « l'application n'a pas ces réglages » (pli Voice) ; `ETAT.md:12` liste « dictée/TTS (F-07/F-16) » et `LX:222` une tâche « Voice chat ».
17. Écriture chez le moteur : `BIL:16` « Ses réglages ne changent que quand tu agis à l'écran » ; `DE:2917` rapporte un « clic de sonde décalé [qui] a choisi un autre modèle pour "Review" » — une écriture par une sonde, pas par l'utilisatrice.
18. Dates de relance et SHAs : `DE:2993` (454, `2c2a445` ; 455, `bbb4443`) ; `FK:1587` idem ; `ETAT.md:22` (non lue en fin) — non vérifiable.
19. « Nothing… » : `LX:237` le dit « reste » ; `DE:2830` (§73) disait « il suit au report » — la raison du changement d'avis n'est écrite qu'au LX.
20. Durée du report : `BIL:3` « deux jours (26/12 et 27/12) » ; `FK:1573` (422) 26/12 → `FK:1588` (457) 27/12 — cohérent ; mais `DE:2917` date la première écriture « 26/12, 23 h 16 » et `BIL:95` « 26/12 à 23 h 23 » (deux heures pour le même événement : geste et fin de relecture — non précisé).

---

## 8. Questions que le nouveau chantier devra trancher

- Faut-il garder « l'application fait foi pour une entrée reportée » (DE:2878 ; BIL:18), ou revenir à « l'aperçu fait foi, avec les vraies données » ? Recommandation dans les documents : aucune (règle posée par le plan, non approuvée séparément).
- Écran qui remplace la liste (E10, DE:144–148) ou ligne qui s'ouvre sur place (DE:2914, 2924) ? Aucune recommandation écrite pour l'application.
- « Token prices » : garder (DE:2876) ou retirer comme l'aperçu (DE:2384) ? Recommandation du plan : garder, et remettre dans la maquette.
- Réglages d'expert et « Auto-approval » : les retirer de l'aperçu (alignement) ou attendre une porte du moteur ? Recommandation : « à aligner sur avis » (DE:2916 ; RC:40–42).
- Entrée ouverte par défaut : General ou Hermes ? Posée à l'utilisatrice (BIL:80 ; RC:45–46), sans réponse dans les documents.
- Presets : entrée du rail (DE:2938) ou rangé sous Conversations « comme sur la maquette » (DE:2938) ? Les deux phrases coexistent dans la même section.
- « Command approval » : ouvrir l'écriture quand l'app répond aux demandes d'approbation (FK:1579 ; DE:2927) — chantier à planifier.
- « Restore » sur un écart : faire le relevé des défauts du moteur, sans écriture (BIL:61 ; RC:81–82 ; FK:1586 suite) — et vérifier d'abord la route `/defaults` (RELEVE:60).
- Les plis de Conversations sans source (Composer, Voice, During a turn, Documents, Usage statistics) et le 4e lien « Voice » : bâtir les réglages, ou les retirer de l'aperçu ? Recommandation : « rien de faux n'est dessiné » (BIL:63) ; `DE:2516` dit pour Appearance « ils reviennent à l'écran le jour où l'application les tient ».
- « By project » : créer la liaison skill ↔ projet ou garder « External » ? Recommandation : garder « External » tant que la liaison n'existe pas (DE:2964).
- « Use » sur un profil : changer le lanceur pour qu'il lise le profil actif (RC:164–168) ? Aucune recommandation.
- « Preview » / « Import » des sessions étrangères : reporter dès qu'une session existe (DE:2941).
- Le pli « Quick commands », « Saved logins », « Personality & style », « Project instructions », l'écran « Terminal & files », les six réglages de Checkpoints : reporter ou retirer de l'aperçu ? Aucune raison écrite, aucune recommandation.
- System : reporter la refonte §63–§65 (lanceur en anglais, fil, What's new, Update history depuis `git log`, DE:2608–2609) ou laisser ? Recommandation : « français → anglais sur accord » (RC:16–17) ; la langue des sujets du changelog « est une décision de report » (DE:2609).
- Les décisions Providers de §58 et la règle des trois lettres de la loupe : reportées ou abandonnées ? NON TROUVÉ.
- Deux mots français hors Paramètres (« Afficher la sidebar », « Réponse prête ») : traduire (DE:2896 ; RC:42) ; la palette écrit encore « Maj+Ctrl+O » (DE:2536).
- Le Markdown brut des notes de version (DE:2635, 2660 ; BIL:90) : rendre les notes (`sansMarkdown`).
- Envoyer sur GitHub (BIL:78) ; la croix des pages entières (BIL:79) ; la croix du dialogue sur téléphone (BIL:81).
