# 06 — Correspondance des entrées de l'application (lot 3, préparation)

État : préparé le 27/12/2026, lecture seule. Aucun fichier du dépôt modifié hors ce document.
Portée : les six entrées génériques de l'application — Conversations, Presets, Modes, Appearance, General, Data & Privacy. Hermes, Skills, Providers, Tools & extensions, System et les 11 tâches auxiliaires sont hors de ce document (lots 2, 4, et inventaires 05/07).

## 0. Notation et méthode

- `DA` = `src/app/parametres-apercu/donnees-application.ts`
- `AP` = `src/app/parametres-apercu/page.tsx`
- `DT` = `src/app/parametres-apercu/donnees-types.ts`
- `RR` = `src/app/parametres-apercu/recherche-reglages.tsx`
- `EO` = `src/app/parametres-apercu/ecarts-origine.tsx`
- `DG` = `src/app/parametres-apercu/documents-generes.ts`
- `S/<f>` = `src/components/settings/<f>`
- `REG` = `src/lib/settings.ts`
- `LM` = `src/lib/modes.ts`
- `H/<f>` = `src/hooks/<f>`
- `M/<f>` = `mini-services/hermes-chat/handlers/<f>`

**La clé d'une ligne de l'aperçu.** Elle est positionnelle : `cleDe(pli.id, gi, rang)` (`AP:756`, `RR:150`) pour un pli, `cleDe(ecran.id, gi, rang)` pour un écran (`EO:46-66`). `gi` est l'indice du groupe, `rang` l'indice de la ligne dans le groupe **y compris les lignes cachées** (`AP:1586`). Les exemples qui suivent sont ceux des données actuelles ; ils bougeront dès qu'une ligne sera ajoutée ou retirée (c'est le défaut que la section 3 corrige).

**Les natures.** `RÉEL DIRECT` : le réglage existe et se branche sans changer le modèle de l'aperçu. `RÉEL À ADAPTER` : le réglage existe mais le contrôle, le libellé, l'unité, les options ou l'écriture diffèrent de l'aperçu — l'écart est dit dans la cellule. `SANS DONNÉE RÉELLE` : aucune clé du registre (`REG:54-373`), aucun geste, aucune route lue pour cette ligne. `À BÂTIR` : la ligne a un sens fonctionnel et une route pourrait exister, mais elle n'existe pas.

**Règle de retrait.** Décision §9.10 du plan (`00-PLAN.md:102`) : une ligne sans porte réelle n'est pas dessinée dans l'application ; au lot 6, elle quitte l'aperçu, ou la porte est bâtie si le moteur possède le réglage.

---

## 1. La table

### 1.1 Conversations (`DA:30-238`)

#### Pli `conversations:dossier-de-travail` — « Working folder » (`DA:35-47`)

| Clé positionnelle | Ligne de l'aperçu (texte · contrôle · `DA:l`) | Côté réel (clé · hook · handler · route · `f:l`) | Nature |
| --- | --- | --- | --- |
| `conversations:dossier-de-travail:0:0` | **Folder location** · texte, placement « No folder » · `DA:41` | Clé serveur `hermes.conversations.defaultProject` (`REG:362-365`). Select des projets réels (`S/conversations-section.tsx:143-159`), lu par `settings:get` (`l.107-109`), écrit par `settings:set` (`l.112-118`), clé autorisée `M/settings-system.ts:213`, bornée `l.291-342`. | **RÉEL À ADAPTER** — contrôle : un Select des projets (id + nom), pas un champ texte ; un menu de projets au lieu d'un chemin. Le libellé réel est « Working folder » (`l.143`). Placeholder réel « … » / « To set (required) » (`l.150`), pas « No folder ». L'écriture est serveur, toast « Default folder saved » / « Setting not saved » (`l.120-127`). |
| `conversations:dossier-de-travail:0:1` | **Folder rules (AGENTS.md)** · valeur « Missing » · `DA:42` | Rien : aucune clé au registre (`REG:54-373`), aucune ligne réelle. | **SANS DONNÉE RÉELLE** — la présence d'un `AGENTS.md` se lirait dans le dossier, ce n'est pas un réglage ; aucune route lue. |
| `conversations:dossier-de-travail:0:2` | **Create the rules file** · bouton « Create » → « Created » · `DA:43` | Rien. | **À BÂTIR** — écrire un fichier `AGENTS.md` dans le dossier ; aucune route lue (NON VÉRIFIÉ). |

#### Pli `conversations:nouvelles-conversations` — « New conversations » (`DA:49-62`)

| Clé | Ligne de l'aperçu | Côté réel | Nature |
| --- | --- | --- | --- |
| `conversations:nouvelles-conversations:0:0` | **Mode for new conversations** · choix Chat/Plan/Code/Compare/Debate/Council/Auto · `DA:55` | Clé client `hermes.modes.defaultMode` (`REG:186-190`), `type: "enum"`. Select (`S/conversations-section.tsx:166`), via `useReglagesClient` (`l.95`, `S/reglages-client.ts:21-32`), valeur lue par `resolveMode` (`l.136`). | **RÉEL À ADAPTER** — options : le réel affiche `{label} — {desc}` (`l.171-174`) et stocke l'id (`m.id`) ; l'aperçu n'affiche que des noms et écrit le libellé. |
| `conversations:nouvelles-conversations:0:1` | **Steps above the response** · interrupteur, exemple `true` · `DA:56` | Clé client `hermes.modes.showFlow` (`REG:233-236`), mais la ligne réelle vit dans **Appearance** (`S/appearance-section.tsx:65-71`). | **RÉEL À ADAPTER** — doublon d'une même clé avec `appearance:dans-la-conversation:0:1`. Un réglage vit à un endroit : retirer cette ligne de Conversations (aperçu compris) au lot 6. |
| `conversations:nouvelles-conversations:0:2` | **Model for each step** · interrupteur, exemple `true` · `DA:57` | Clé client `hermes.modes.showModels` (`REG:243-246`), ligne réelle dans Appearance (`S/appearance-section.tsx:72-78`). | **RÉEL À ADAPTER** — doublon de `appearance:dans-la-conversation:0:2` ; même retrait. |
| `conversations:nouvelles-conversations:0:3` | **Project for the first conversation** · choix de 3 projets d'exemple · `DA:58` | Même clé que `dossier-de-travail:0:0` : `hermes.conversations.defaultProject` (`REG:362`). | **RÉEL À ADAPTER** — doublon de « Folder location » ; une seule ligne, options = projets réels. Retirer celle ci de l'aperçu. |

#### Pli `conversations:barre-envoi` — « Composer » (`DA:64-80`)

| Clé | Ligne | Côté réel | Nature |
| --- | --- | --- | --- |
| `conversations:barre-envoi:0:0` | **Web button** · interrupteur · `DA:70` | Aucune ligne. Clé voisine : `hermes.tools.web` (`REG:161-166`, « Per-turn web search — The Composer's toggle », dossier). | **SANS DONNÉE RÉELLE** — NON VÉRIFIÉ que cette clé règle l'**affichage** du bouton ; elle décrit l'état du bouton au tour. |
| `conversations:barre-envoi:0:1` | **Mic button** · interrupteur · `DA:71` | Rien. | **SANS DONNÉE RÉELLE**. |
| `conversations:barre-envoi:0:2` | **Image button** · interrupteur · `DA:72` | Rien. | **SANS DONNÉE RÉELLE**. |
| `conversations:barre-envoi:0:3` | **Agents button** · interrupteur · `DA:73` | Rien. | **SANS DONNÉE RÉELLE**. |
| `conversations:barre-envoi:0:4` | **Enter key** · segmenté « Enter: send / Enter: new line » · `DA:74` | Rien. | **SANS DONNÉE RÉELLE** — comportement fixe du composeur. |
| `conversations:barre-envoi:0:5` | **Collapse long pasted text** · interrupteur · `DA:75` | Rien. | **SANS DONNÉE RÉELLE**. |
| `conversations:barre-envoi:0:6` | **Slash commands from the engine** · interrupteur · `DA:76` | Rien au registre. | **SANS DONNÉE RÉELLE** — NON VÉRIFIÉ côté moteur. |

#### Pli `conversations:voix` — « Voice » (`DA:82-95`)

| Clé | Ligne | Côté réel | Nature |
| --- | --- | --- | --- |
| `conversations:voix:0:0` | **Read-aloud voice** · choix « System voice / Other… » · `DA:88` | Rien : aucune clé `voice`, `dictation`, `speech` dans `REG:54-373`. | **SANS DONNÉE RÉELLE**. |
| `conversations:voix:0:1` | **Automatic read-aloud** · interrupteur · `DA:89` | Rien. | **SANS DONNÉE RÉELLE**. |
| `conversations:voix:0:2` | **Voice dictation** · interrupteur · `DA:90` | Rien. | **SANS DONNÉE RÉELLE** — NON VÉRIFIÉ côté composeur. |
| `conversations:voix:0:3` | **Wake word** · valeur « Coming soon » · `DA:91` | Rien. | **SANS DONNÉE RÉELLE** — annonce d'un réglage absent. |

#### Pli `conversations:pendant-un-tour` — « During a turn » (`DA:97-109`)

| Clé | Ligne | Côté réel | Nature |
| --- | --- | --- | --- |
| `conversations:pendant-un-tour:0:0` | **Send during a turn** · segmenté Queue/Interrupt/Redirect · `DA:103` | Rien. | **SANS DONNÉE RÉELLE** — le comportement d'envoi pendant un tour n'a pas de clé. |
| `conversations:pendant-un-tour:0:1` | **Quick question** · interrupteur · `DA:104` | Rien. | **SANS DONNÉE RÉELLE**. |
| `conversations:pendant-un-tour:0:2` | **Background task** · interrupteur · `DA:105` | Rien. | **SANS DONNÉE RÉELLE**. |

#### Pli `conversations:modeles-et-prompts` — « Models & prompts » (`DA:111-123`)

| Clé | Ligne | Côté réel | Nature |
| --- | --- | --- | --- |
| `conversations:modeles-et-prompts:0:0` | **Favorite models** · porte « 3 pinned » → écran `conversations:modeles-favoris` · `DA:117`, `DA:168` | Clé client `hermes.models.favorites` (`REG:66-70`, JSON, « Model IDs pinned at the top of the picker »). Édité dans le sélecteur du composeur ; aucune ligne du panneau ne la porte (inventaire 02 §6.1, d'après inventaire 04). | **RÉEL À ADAPTER** — l'écran doit lire/écrire un tableau JSON d'ids ; options = modèles réels du service, pas `MODELES`. La note « Up to three » (`DA:170`) est NON VÉRIFIÉE côté code. |
| `conversations:modeles-et-prompts:0:1` | **Prompt library** · porte « 2 prompts » → écran `conversations:prompts` · `DA:118`, `DA:186` | Presets de prompts du système : événements `system-prompts:list|create|update|delete` (`M/settings-system.ts:593-601`), hook `use-system-prompts`. Aucun rapport avec la table `settings` : c'est une table à part. | **RÉEL À ADAPTER** — la bibliothèque réelle vit dans **Hermes › Instructions** ; la ligne doit être un `renvoi` vers Hermes (ou l'écran appeler ces événements). Le lien réel de Conversations ne mène qu'à Modes et Presets (`S/conversations-section.tsx:76-82`). |
| `conversations:modeles-et-prompts:0:2` | **Presets** · porte « 3 presets » → écran `conversations:presets` · `DA:119`, `DA:208` | Entrée réelle **`profils`** du rail (`S/entrees.ts:50`), `useChatProfiles` (`H/use-profiles.ts:72`), clé serveur `hermes.profiles` (`M/settings-system.ts:215`, `S/profiles-section.tsx:49`), clé client `hermes.profiles.applied` (`REG:172-175`). | **RÉEL À ADAPTER** — entrée à part entière + renvoi depuis Conversations. L'écran d'exemple (3 lignes « Apply ») ne couvre ni la création, ni la duplication, ni la suppression (voir §6.1). |

#### Pli `conversations:historique` — « History » (`DA:125-138`)

| Clé | Ligne | Côté réel | Nature |
| --- | --- | --- | --- |
| `conversations:historique:0:0` | **Conversation order** · choix « Name (A → Z) », origine « Recent », options 2 · `DA:131` | Clé client `fork.projects.sort` (`REG:298-302`), options `updated|created|title`, Select (`S/conversations-section.tsx:187-201`), libellés `SORT_LABELS` Recent/Created/Name (`l.31-35`), défaut `updated` (`l.134`). | **RÉEL À ADAPTER** — 3 options réelles, pas 2 ; la valeur stockée est un id (`updated`), l'écran montre un libellé (`Recent`). L'aperçu mêle valeur et libellé dans `options` : il faut `{valeur, libelle}`. L'origine réelle est `updated`. |
| `conversations:historique:0:1` | **Automatic archiving** · interrupteur · `DA:132` | Rien. | **SANS DONNÉE RÉELLE**. |
| `conversations:historique:0:2` | **Archive after** · choix 30 days/90 days/1 year, `selon` · `DA:133` | Rien. | **SANS DONNÉE RÉELLE**. |
| `conversations:historique:0:3` | **Ephemeral conversations by default** · interrupteur, origine `false` · `DA:134` | Rien au registre. | **SANS DONNÉE RÉELLE** — NON VÉRIFIÉ côté moteur. |

#### Pli `conversations:documents` — « Documents » (`DA:140-151`)

| Clé | Ligne | Côté réel | Nature |
| --- | --- | --- | --- |
| `conversations:documents:0:0` | **Open the documents panel** · interrupteur · `DA:146` | Rien au registre ; le panneau des artefacts existe côté chat (`src/components/chat/artifact-panel.tsx` — import de `formatArtifactBytes`). | **SANS DONNÉE RÉELLE** — NON VÉRIFIÉ qu'un réglage d'ouverture existe. |
| `conversations:documents:0:1` | **Preview documents** · interrupteur · `DA:147` | Rien. | **SANS DONNÉE RÉELLE**. |

#### Pli `conversations:statistiques` — « Usage statistics » (`DA:153-164`)

| Clé | Ligne | Côté réel | Nature |
| --- | --- | --- | --- |
| `conversations:statistiques:0:0` | **Period** · segmenté 7 days/30 days · `DA:159` | Rien. | **SANS DONNÉE RÉELLE**. |
| `conversations:statistiques:0:1` | **Usage figures** · porte « 12 sessions · 148 messages » → écran `conversations:chiffres-usage` · `DA:160`, `DA:225` | Rien au panneau ; aucun comptage lu. | **SANS DONNÉE RÉELLE** — À BÂTIR si un comptage en base est exposé (NON VÉRIFIÉ). |

#### Écrans de Conversations (`DA:166-236`)

| Clé | Ligne | Côté réel | Nature |
| --- | --- | --- | --- |
| `conversations:modeles-favoris:0:0` … `:0:5` | **six modèles** · interrupteurs, exemples `MODELES` + 2 noms · `DA:175-180` | Clé unique `hermes.models.favorites` (`REG:66-70`), tableau JSON d'ids. | **RÉEL À ADAPTER** — l'écran coche/décoche l'appartenance d'un id au tableau ; options = modèles réels du service ; `MODELES` en dur (`DA` haut de fichier) ne doit pas rester. |
| `conversations:prompts:0:0` | **Add a prompt** · ajout (« Prompt title / Add / Never used »), éléments d'exemple · `DA:192-201` | `system-prompts:list|create|update|delete` (`M/settings-system.ts:593-601`). | **RÉEL À ADAPTER** — l'écran réel (Hermes › Instructions) a un titre, un corps de prompt et un compte d'usage ; « Never used » / « Used yesterday » : NON VÉRIFIÉ (aucun compteur d'usage lu). |
| `conversations:presets:0:0` … `:0:2` | **3 presets d'exemple** · boutons « Apply » → confirmations · `DA:213-215` | `hermes.profiles` serveur ; `applyProfile` écrit 7 clés client (`src/lib/profiles.ts:101-110`), `hermes.profiles.applied` (`REG:172`). | **RÉEL À ADAPTER** — noms et résumés viennent de `profileSummary` (`profiles.ts:114-128`) ; il manque Duplicate / Delete par ligne et le bouton « Create a preset » (pied, `DA:220-221`, déclare des gestes que l'écran n'appelle pas). |
| `conversations:presets` (pied) | **Duplicate… / Create a preset** · `DA:220-221` | `createProfile`, `duplicateProfile`, `deleteProfile`, `applyProfile` (`S/profiles-section.tsx` ; `src/lib/profiles.ts:101-110`). | **RÉEL À ADAPTER** — le geste réel a un formulaire (nom, `/60`, « Will be captured: … », Cancel/Create — `S/profiles-section.tsx:252-263`) et une confirmation de suppression (`l.502-503`). |
| `conversations:chiffres-usage:0:0` | **Sessions** · valeur « 12 » · `DA:230` | Rien. | **SANS DONNÉE RÉELLE**. |
| `conversations:chiffres-usage:0:1` | **Messages** · valeur « 148 » · `DA:231` | Rien. | **SANS DONNÉE RÉELLE**. |

---

### 1.2 Modes (`DA:284-430`)

Le réel : `S/modes-section.tsx`, une carte par mode. Les modèles viennent du service (`models`, `l.792`), pas de `MODELES`. Toutes les consignes vivent dans la clé serveur `hermes.modes.prompts` (`M/settings-system.ts:211`, `M/settings-system.ts:291-342` ; `LM:321-348`), éditée par `editPrompt` avec envoi débouncé 300 ms et vidange au démontage (`S/modes-section.tsx:562-606`, `668-678`), longueur max 4 000 (`LM:50` ; `l.405`, `407`, `429`, `441`), bouton Reset (`l.696-708`, ex. `l.811`).

#### Pli `modes:chat` (`DA:289-300`)

| Clé | Ligne | Côté réel | Nature |
| --- | --- | --- | --- |
| `modes:chat:0:0` | **Mode model** · choix « Main model, …MODELES, Web AI chat » · `DA:295` | Clé client `hermes.modes.models` JSON (par mode) (`REG:263-266`) ; ligne `ModeModelRow` (`S/modes-section.tsx:799-803`), écriture `setModeModelDefault` (`l.1184-1187`). | **RÉEL À ADAPTER** — contrôle réel : liste de modèles (`ModeModelRow`), pas un Select ; options = `models` réels ; « Main model » = `null` (libellé exact du composant NON VÉRIFIÉ). |
| `modes:chat:0:1` | **Mode instructions** · texte 3 lignes, exemple « » · `DA:296` | Clé serveur `hermes.modes.prompts`, sous-clé `chat.main` (`LM:322`), `PromptCard` (`S/modes-section.tsx:805-812`). | **RÉEL À ADAPTER** — le `kind: "texte"` de l'aperçu n'a ni `maxLength`, ni compteur « N / 4,000 », ni bouton Reset (`l.441`, `l.811`) ; l'écriture réelle n'a pas de « Save » (envoi débouncé, `l.562-606`), l'aperçu écrit à la frappe ; le défaut réel se lit au service (`settings:get`), il ne se recopie pas. |

#### Pli `modes:plan` (`DA:302-313`)

| Clé | Ligne | Côté réel | Nature |
| --- | --- | --- | --- |
| `modes:plan:0:0` | **Mode model** · choix · `DA:308` | Idem chat, mode `plan` (`S/modes-section.tsx:826-830`). | **RÉEL À ADAPTER** (mêmes écarts). |
| `modes:plan:0:1` | **Mode instructions** · texte 3 lignes · `DA:309` | `hermes.modes.prompts` → `plan.main` (`LM:323-324`), `PromptCard` avec `hint` (`S/modes-section.tsx:832-840`). | **RÉEL À ADAPTER** — mêmes écarts ; le `hint` réel (« le moteur est aussi prié de passer en mode plan au premier message », `l.839`) n'a pas de place dans l'aperçu (voir §4). |

#### Pli `modes:code` (`DA:315-326`)

| Clé | Ligne | Côté réel | Nature |
| --- | --- | --- | --- |
| `modes:code:0:0` | **Mode model** · choix · `DA:321` | Idem, mode `code` (`S/modes-section.tsx:854-858`). | **RÉEL À ADAPTER**. |
| `modes:code:0:1` | **Mode instructions** · texte 3 lignes · `DA:322` | `hermes.modes.prompts` → `code.main` (`LM:325-326`), `PromptCard` (`S/modes-section.tsx:860-866`). | **RÉEL À ADAPTER**. |

#### Pli `modes:comparer` (`DA:328-340`)

| Clé | Ligne | Côté réel | Nature |
| --- | --- | --- | --- |
| `modes:comparer:0:0` | **Voice A** · choix, options moins le modèle de B · `DA:334` | `hermes.modes.voices` JSON, voix `compare.a` (`LM:118`), `setVoices("compare", v.id, mid)` (`S/modes-section.tsx:892`), défaut réel `hermes-4-405b` (`LM:118`). | **RÉEL À ADAPTER** — options = `models` réels ; la règle « A et B ne prennent pas le même modèle » (aperçu, `DA:270-273`) est NON VÉRIFIÉE côté réel. |
| `modes:comparer:0:1` | **Voice B** · choix · `DA:335` | `hermes.modes.voices` → `compare.b`, défaut `hermes-4-70b` (`LM:118`). | **RÉEL À ADAPTER**. |
| `modes:comparer:0:2` | **Shared instructions** · texte 3 lignes, placement « Optional » · `DA:336` | `hermes.modes.prompts` → `compare.main` (`LM:345`), Reset `l.905`. | **RÉEL À ADAPTER** — libellé réel à confronter au lexique ; mêmes écarts de `texte` (Reset, max, compteur). |

#### Pli `modes:debat` (`DA:342-374`)

| Clé | Ligne | Côté réel | Nature |
| --- | --- | --- | --- |
| `modes:debat:0:0` | **Default turns** · compteur 3–10 · `DA:348` | Clé client `hermes.modes.debateRounds` (`REG:197-200`), `Stepper` (`S/modes-section.tsx:928-935`), bornes `DEBATE_ROUNDS_MIN/MAX` (`l.930-931`), écriture `l.934`. | **RÉEL DIRECT** — même contrôle − +, mêmes bornes. |
| `modes:debat:0:1` | **Statement length (characters)** · compteur 500–8000, pas 500 · `DA:349` | Clé serveur `hermes.modes.voiceChars` (`M/settings-system.ts:212` ; `LM:99-104` : défaut 2000), `Stepper` pas 500 (`S/modes-section.tsx:942-950`), `saveVoiceChars` → `settings:set` (`l.135`). | **RÉEL DIRECT** — libellé réel « Statement length » (`l.938`), l'aperçu ajoute l'unité entre parenthèses ; écriture serveur relue. |
| `modes:debat:0:2` | **Advisor angles** · valeur « Skeptic, Pragmatist, Innovator » · `DA:350` | Ligne fixe `fixed="Skeptic · Pragmatist · Innovator"` (`S/modes-section.tsx:952-957`). | **RÉEL DIRECT** — séparateur aperçu « , » contre « · » réel (détail de rendu). |
| `modes:debat:1:0` | **Skeptic** · choix · `DA:356` | `hermes.modes.voices` → `debate.sceptique` (`LM:115` ; `S/modes-section.tsx:915-916`, `970`). | **RÉEL À ADAPTER** — options `models` réels ; le réel ajoute un rôle sous le nom (« looks for what breaks », `l.916`). |
| `modes:debat:1:1` | **Pragmatist** · choix · `DA:357` | `debate.pragmatique` (`LM:115`, `l.917`, `970`). | **RÉEL À ADAPTER**. |
| `modes:debat:1:2` | **Innovator** · choix · `DA:358` | `debate.innovateur` (`LM:115`, `l.918`, `970`). | **RÉEL À ADAPTER**. |
| `modes:debat:1:3` | **Judge** · choix · `DA:359` | `debate.juge` (`LM:115`, `l.919`, `970`). | **RÉEL À ADAPTER**. |
| `modes:debat:2:0` | **Voice instructions** · texte 3 lignes + note `{angle}`/`{tours}` · `DA:365-369` | **Deux** réglages réels : `debate.conseiller` (`LM:327-328`, Reset `l.983`) et `debate.juge` (`LM:329-330`, Reset `l.991`). | **RÉEL À ADAPTER** — une ligne d'aperçu pour deux zones de texte réelles ; la note `{angle}`/`{tours}` vaut pour `debate.conseiller` seul ; scinder en deux lignes (chacune sa clé explicite). |

#### Pli `modes:conseil` (`DA:376-395`)

| Clé | Ligne | Côté réel | Nature |
| --- | --- | --- | --- |
| `modes:conseil:0:0` | **Default members** · compteur 2–5 · `DA:381` | Clé client `hermes.modes.councilMembers` (`REG:206-209`), `Stepper` bornes `COUNCIL_MEMBERS_MIN/MAX` (`S/modes-section.tsx:1016-1022`). | **RÉEL DIRECT**. |
| (note du groupe) | Note « Read-only: members answer without being able to change anything… » · `DA:382` | Ligne fixe réelle `Read-only` → « Always on » (`S/modes-section.tsx:1025-1030`). | **RÉEL DIRECT** — le réel en fait une ligne (valeur), l'aperçu une note de groupe ; garder la note de l'aperçu (le fait n'est pas un réglage). |
| `modes:conseil:1:0` … `:1:4` | **Member A … Member E** · choix, `si` indice < membres · `DA:275-282`, `DA:387` | `hermes.modes.voices` → `council.membre-a` … `membre-e` (`LM:116` ; `S/modes-section.tsx:1043`). | **RÉEL À ADAPTER** — options `models` réels ; le `si` de l'aperçu correspond au filtrage réel (liste construite selon le compte, `l.1035-1045`). |
| `modes:conseil:1:5` | **Chair** · choix · `DA:388` | `council.president` (`LM:116`, `l.1007`, `1043`). | **RÉEL À ADAPTER**. |
| `modes:conseil:2:0` | **Voice instructions** · texte 3 lignes, « Optional » · `DA:392` | **Deux** réglages : `council.membre` (`LM:331-332`, Reset `l.1056`) et `council.president` (`LM:333-334`, Reset `l.1064`). | **RÉEL À ADAPTER** — scinder en deux lignes. |

#### Pli `modes:auto` (`DA:397-426`)

| Clé | Ligne | Côté réel | Nature |
| --- | --- | --- | --- |
| `modes:auto:0:0` | **Preliminary debate** · interrupteur · `DA:403` | Clé client `hermes.modes.autoDebate` (`REG:224-227`), lue `!== false` (`S/modes-section.tsx:555`), Switch `l.1088-1092`. | **RÉEL DIRECT**. |
| `modes:auto:0:1` | **Retries after failure** · compteur 0–3 · `DA:404` | Clé client `hermes.modes.autoRetries` (`REG:215-218`), `Stepper` bornes `AUTO_RETRIES_MIN/MAX` (`l.1098-1104`), défaut 2 (`l.550`). | **RÉEL DIRECT**. |
| `modes:auto:1:0` | **Debate** · choix, `selon` Preliminary debate · `DA:410` | `hermes.modes.voices` → `auto.debat` (`LM:117` ; `S/modes-section.tsx:1119`), retirée quand `autoDebate` est faux (`l.1074-1076`). | **RÉEL À ADAPTER** — le `selon` correspond au filtrage réel ; options `models` réels. |
| `modes:auto:1:1` | **Plan** · choix · `DA:411` | `auto.plan` (`LM:117`, `l.1119`). | **RÉEL À ADAPTER**. |
| `modes:auto:1:2` | **Code** · choix · `DA:412` | `auto.code` (`LM:117`, `l.1119`). | **RÉEL À ADAPTER**. |
| `modes:auto:1:3` | **Test** · choix · `DA:413` | `auto.test` (`LM:117`, `l.1119`). | **RÉEL À ADAPTER**. |
| `modes:auto:2:0` | **Debate** (instructions) · texte, `selon` · `DA:419` | `hermes.modes.prompts` → `auto.debat` (`LM:335-336`, Reset `l.1134`). | **RÉEL À ADAPTER** — mêmes écarts de `texte` ; l'exemple de l'aperçu (« Frame the need… ») n'est pas le défaut réel (`LM:336`). |
| `modes:auto:2:1` | **Plan** · texte « Optional » · `DA:420` | `auto.plan` (`LM:337-338`). | **RÉEL À ADAPTER**. |
| `modes:auto:2:2` | **Code** · texte « Optional » · `DA:421` | `auto.code` (`LM:339-340`). | **RÉEL À ADAPTER**. |
| `modes:auto:2:3` | **Test** · texte « Optional » · `DA:422` | `auto.test` (`LM:341-342`). | **RÉEL À ADAPTER**. |
| — | **Absent de l'aperçu** : consigne `auto.reprise` · — | `hermes.modes.prompts` → `auto.reprise` (`LM:343-344`), 13e clé, affichée par le réel (`S/modes-section.tsx:1126-1139`, `PROMPTS_BY_MODE.auto`). | **À AJOUTER À L'APERÇU** (lot 6) — ligne texte dans le groupe « Step instructions », note sur la cause racine (`l.1136-1138`). |

Note du pied de Modes : le réel affiche la phrase des limites et des mots-clés (`S/modes-section.tsx:1267-1276`), absente de l'aperçu → note du bas du volet (voir §4).

---

### 1.3 Appearance (`DA:438-484`, entrée à plat)

| Clé | Ligne de l'aperçu | Côté réel | Nature |
| --- | --- | --- | --- |
| `appearance:theme:0:0` | **Theme** · segmenté System/Light/Dark · `DA:449` | `useTheme()` / `setTheme` de `next-themes` (`S/appearance-section.tsx:25`, `48-59`) ; fournisseur `<ThemeProvider attribute="class" defaultTheme="dark" enableSystem>` (`src/app/layout.tsx:64-69`). Hors registre (`REG:54-373` ne le porte pas). | **RÉEL DIRECT** — même contrôle segmenté (`Segmented` partagé, `l.14`, `49-57`). |
| `appearance:dans-la-conversation:0:0` | **Show reasoning** · interrupteur · `DA:460` | Clé client `fork.ui.showReasoning` (`REG:317-320`), lue `!== false` (`S/appearance-section.tsx:38`), écrite `l.83`. | **RÉEL DIRECT** — position réelle 3e, aperçu 1er (l'ordre de l'aperçu fait foi). |
| `appearance:dans-la-conversation:0:1` | **Steps in the conversation** · interrupteur · `DA:461` | Clé client `hermes.modes.showFlow` (`REG:233-236`), `S/appearance-section.tsx:39`, `69`. | **RÉEL DIRECT**. |
| `appearance:dans-la-conversation:0:2` | **Models in the steps** · interrupteur, `selon` Steps in the conversation · `DA:462` | Clé client `hermes.modes.showModels` (`REG:243-246`), `S/appearance-section.tsx:40`, `76`. | **RÉEL DIRECT** — le réel n'applique pas l'inertie `selon` (pas de `disabled`, `l.72-78`) ; la bibliothèque de l'aperçu l'apporte. |
| `appearance:dans-la-conversation:0:3` | **Context gauge** · interrupteur · `DA:463` | Clé client `fork.context.gauge` (`REG:308-311`), `S/appearance-section.tsx:37`, `90`. | **RÉEL DIRECT**. |
| `appearance:colonnes:0:0` | **Conversations column width** · curseur 12–34, unité % · `DA:475` | Clé client `fork.ui.sidebar.width` (`REG:277-280`), lue défaut 19 (`S/appearance-section.tsx:33`), `Slider` (`l.98-104`). | **RÉEL DIRECT** — mêmes bornes ; l'affichage de la valeur passe au style de l'aperçu (14 px au lieu de 11 px gras orange). |
| `appearance:colonnes:0:1` | **Conversations column hidden** · interrupteur · `DA:476` | Clé client `fork.sidebar.hidden` (`REG:287-290`), `S/appearance-section.tsx:36`, `112-116`. | **RÉEL DIRECT**. |

---

### 1.4 General (`DA:498-537`, entrée à plat)

| Clé | Ligne de l'aperçu | Côté réel | Nature |
| --- | --- | --- | --- |
| `general:notifications:0:0` | **End-of-response sound** · interrupteur · `DA:510` | Clé client `fork.notify.sound` (`REG:328-331`), lue `!== false` (`S/interface-section.tsx:54`), écrite `l.62-66`. | **RÉEL DIRECT**. |
| `general:notifications:0:1` | **Flash the tab title when a response ends** · interrupteur · `DA:511` | Clé client `fork.notify.flash` (`REG:339-342`), `S/interface-section.tsx:55`, `69-73`. | **RÉEL DIRECT**. |
| (note du groupe) | « Sound and flash play when Hermes Web is in the background. » · `DA:513` | Même phrase (`S/interface-section.tsx:77`). | **RÉEL DIRECT**. |
| `general:raccourcis-clavier:0:0` | **New conversation** · valeur « Ctrl+Shift+O » · `DA:525` | Ligne fixe, `Kbd` (`S/interface-section.tsx:82-84`). | **RÉEL DIRECT** — le `Kbd` réel cède la place au texte de valeur de l'aperçu. |
| `general:raccourcis-clavier:0:1` | **Open the command palette** · valeur « Ctrl+K » · `DA:526` | Ligne fixe (`S/interface-section.tsx:85-87`). | **RÉEL DIRECT**. |
| `general:raccourcis-clavier:0:2` | **Close the open panel, else stop the response** · valeur « Esc » · `DA:529` | Ligne fixe (`S/interface-section.tsx:88-90`). | **RÉEL DIRECT**. |

---

### 1.5 Data & Privacy (`DA:559-645`, entrée à plat)

| Clé | Ligne de l'aperçu | Côté réel | Nature |
| --- | --- | --- | --- |
| `donnees:vos-donnees:0:0` | **Generated documents** · porte, valeur = inventaire · `DA:573` | Page réelle `StorageSection` (`S/storage-section.tsx`), événements socket `storage:list` (`l.671`), `storage:deleteVersion` (`l.800`), `storage:cleanProject` (`l.854`), `storage:undo` (`l.776`), diffusion `storage:changed` (`M/storage.ts`, `S/storage-section.tsx:7`) ; compteurs `totaux` (`l.206`, `l.224`). | **RÉEL À ADAPTER** — toute la carte (recherche, tri, filtres de type, groupes par projet, épingles, corbeille, nettoyage, Undo) doit vivre dans l'écran `donnees:documents` ; l'aperçu n'a qu'une liste d'exemple (`DG`). |
| `donnees:vos-donnees:0:1` | **Export or delete** · porte → écran `donnees:exporter-ou-supprimer` · `DA:574` | Rien dans le panneau : l'export Markdown/JSON/PDF et la suppression vivent dans le menu de la conversation (commentaire `DA:549-550` ; aucun handler de panneau lu). | **SANS DONNÉE RÉELLE** — décision §9.10 : la ligne ne se dessine pas ; l'écran d'exemple (`DA:603-642`) ne se porte pas. |
| `donnees:vos-donnees:0:2` | **Public links** · valeur « From a conversation's header » · `DA:575` | Rien : « aucune liste n'existe » (commentaire `DA:545-546`). | **SANS DONNÉE RÉELLE**. |
| `donnees:vos-donnees:0:3` | **Privacy settings** · renvoi vers Hermes › Privacy, ancre `pli-hermes:privacy` · `DA:577` | `LienViePrivee` (`S/storage-section.tsx:889-895`, rappel `1044-1046`) navigue vers `hermes` ; ancre réelle `vie-privee` (`S/settings-panel.tsx:249`). | **RÉEL DIRECT** — renvoi ; l'ancre cible diffère (`pli-hermes:privacy` contre `vie-privee`) : l'adaptateur doit fournir la cible réelle. |
| `donnees:documents:0:0` | **Inventory** · valeur (exemple « 6 documents · 38.8 KB ») · `DA:593` | Compteurs réels `totaux.docs · formatArtifactBytes(totaux.bytes) in total · … recoverable by cleaning up` (`S/storage-section.tsx:224`). | **RÉEL À ADAPTER** — phrase réelle (3 segments) au lieu du texte d'exemple `inventaire` (`DG:76-79`) ; unités : l'aperçu écrit « KB/MB » (`DG:68-71`) et la vraie page « Ko/Mo » (`DG:68-69`) — à trancher (le réel en anglais : la correction est signalée à `DG:68-69`). |
| `donnees:documents:0:1` | **Recoverable by cleaning up** · valeur, `si` non vide · `DA:595` | `totaux.cleanable` (`S/storage-section.tsx:224`). | **RÉEL À ADAPTER** — même source que la ligne précédente. |
| (groupe 1) | complément `ListeDocuments` · `DA:599` | Groupes par projet `groupByProject` (`S/storage-section.tsx:95-127`), tri `sortEntries` (`l.73-83`), filtres/recherche (`l.179-192`), épingles (`l.534`, `l.549`). | **RÉEL À ADAPTER** — remplacer les groupes d'exemple par les groupes réels (`storage:list`) et loger les gestes réels (§5). |
| `donnees:exporter-ou-supprimer:0:0` … `:0:3` + pied | **Conversations / Conversation / Format / Export… / Delete…** · `DA:609-640` | Rien dans le panneau. | **SANS DONNÉE RÉELLE** — écran entier à retirer (ou à bâtir avec le menu de conversation, hors panneau). |

---

### 1.6 Presets — l'entrée réelle `profils` (absente de l'aperçu)

Le panneau réel a une entrée de plus que l'aperçu : **Presets** (`S/entrees.ts:50`, famille Profiles). L'aperçu ne la montre que comme un écran de Conversations (`DA:208`). Correspondance de ses éléments réels :

| Élément réel (`S/profiles-section.tsx` / `H/use-profiles.ts`) | Dessin actuel | Dessin proposé dans le style de l'aperçu (lot 6) |
| --- | --- | --- |
| Titre « Presets » + sous-titre « Complete presets — model, effort, permissions, web search — applied in one click. » (`l.457-459`) | `h1` + phrase | Entrée du rail `profils`, titre d'entrée ; la phrase devient la note du groupe (ou disparaît, cf. §4). |
| « Your presets » + phrase « Create captures… » (`l.162-165`) | Sous-titre | Groupe unique de l'entrée, sans libellé en capitales (style à plat). |
| « Create a preset » (`l.172`) → formulaire : nom (`l.252`, max 60), « Will be captured: {profileSummary} » (`l.263`), Cancel / Create | Bouton + formulaire | Ligne `bouton` (ou `ajout`/porte vers un écran « Create a preset » : nom `texte`, résumé `valeur`, pied Cancel/Create). |
| Liste : nom, pastille « Applied », résumé `profileSummary` (`l.381`), Apply, Duplicate, Delete (`l.389`, `l.457-510`) | lignes épaisses | Une `Ligne` par preset : nom = nom du preset, valeur = `profileSummary` (4 mots max, sinon la ligne `entier`), action = `porte` vers une fiche du preset (Apply, Duplicate, Delete) ; ou une ligne `bouton` « Apply » + un menu. Décision à prendre au lot 3. |
| Chargement « Loading presets… » (`l.323`) | texte | Ligne `valeur` grise ou état de l'écran (style des états de Skills). |
| Vide « No presets — set up the chat… » (`l.328-329`) | texte | Ligne `valeur` (« None ») + note d'action. |
| Erreur « The service didn't respond — the preset list isn't loaded… » (`l.204`) | bandeau | Bandeau d'état (comme `BandeauConsignes`, `S/modes-section.tsx:758-787`) au-dessus des lignes. |
| Bandeau flash (créé / dupliqué / supprimé / appliqué) (`l.97`, `123`, `146`, `154`) | `BandeauFlash` | La note du bas du volet (`confirmer`, mécanisme de l'aperçu `AP:766`) — même texte. |
| Dialogue de suppression (`l.502-503`) | `ConfirmDestructiveDialog` | Même dialogue, ouvert par l'action de la ligne. |
| Clés : `hermes.profiles` (serveur, `M/settings-system.ts:215`), `hermes.profiles.applied` (client, `REG:172`), 7 clés capturées (`src/lib/profiles.ts:16-24`), appliquées par `applyProfile` (`l.101-110`) | — | Valeurs lues par `useChatProfiles` (`H/use-profiles.ts:72-92`), appliquées par `applyProfile`. |

---

## 2. L'inverse : chaque geste réel et sa ligne

### 2.1 Gestes réels des six entrées → ligne de l'aperçu

| Geste réel (écriture) | Où dans le réel | Ligne de l'aperçu qui le portera |
| --- | --- | --- |
| `hermes.conversations.defaultProject` (serveur) | `S/conversations-section.tsx:112-118` | `conversations:dossier-de-travail:0:0` (Folder location) |
| `hermes.modes.defaultMode` (client) | `S/conversations-section.tsx:166` | `conversations:nouvelles-conversations:0:0` |
| `fork.projects.sort` (client) | `S/conversations-section.tsx:187` | `conversations:historique:0:0` |
| `hermes.models.favorites` (client, JSON) | écrit dans le sélecteur du composeur (aucune ligne du panneau) | écran `conversations:modeles-favoris` |
| `system-prompts:*` (table prompts) | `M/settings-system.ts:593-601` | `conversations:prompts` — à déplacer en renvoi Hermes |
| `hermes.profiles` (serveur), `hermes.profiles.applied` (client), 7 clés par `applyProfile` | `S/profiles-section.tsx:49`, `153` ; `profiles.ts:101-110` | entrée **Presets** (à ajouter) ; renvoi `conversations:modeles-et-prompts:0:2` |
| `hermes.modes.models` (client, JSON) | `S/modes-section.tsx:1184-1187` | `modes:{chat,plan,code}:0:0` |
| `hermes.modes.voices` (client, JSON) | `S/modes-section.tsx:1170-1183`, `892`, `970`, `1043`, `1119` | `modes:comparer:0:0-1`, `modes:debat:1:0-3`, `modes:conseil:1:0-5`, `modes:auto:1:0-3` |
| `hermes.modes.prompts` (serveur, JSON, debounce 300 ms, vidange au démontage) | `S/modes-section.tsx:98`, `562-606`, `668-678` | `modes:{chat,plan,code}:0:1`, `modes:comparer:0:2`, `modes:debat:2:0`, `modes:conseil:2:0`, `modes:auto:2:0-3` (+ `auto.reprise` à ajouter), Reset par ligne |
| `hermes.modes.voiceChars` (serveur) | `S/modes-section.tsx:135` | `modes:debat:0:1` |
| `hermes.modes.debateRounds`, `.councilMembers`, `.autoRetries`, `.autoDebate` (client) | `S/modes-section.tsx:934`, `1022`, `1104`, `1091` | `modes:debat:0:0`, `modes:conseil:0:0`, `modes:auto:0:1`, `modes:auto:0:0` |
| thème `next-themes` | `S/appearance-section.tsx:57` | `appearance:theme:0:0` |
| `fork.ui.showReasoning`, `hermes.modes.showFlow`, `hermes.modes.showModels`, `fork.context.gauge` | `S/appearance-section.tsx:83`, `69`, `76`, `90` | `appearance:dans-la-conversation:0:0..3` |
| `fork.ui.sidebar.width`, `fork.sidebar.hidden` | `S/appearance-section.tsx:104`, `116` | `appearance:colonnes:0:0-1` |
| `fork.notify.sound`, `fork.notify.flash` | `S/interface-section.tsx:66`, `73` | `general:notifications:0:0-1` |
| `storage:deleteVersion`, `storage:cleanProject`, `storage:undo` | `S/storage-section.tsx:800`, `854`, `776` | écran `donnees:documents` (gestes dans le complément, §5) |
| Lecture `storage:list` (+ `storage:changed`) | `S/storage-section.tsx:671`, `7` | écran `donnees:documents` et `donnees:vos-donnees:0:0` (inventaire) |
| Renvoi vers Hermes › Privacy | `S/storage-section.tsx:889-895` | `donnees:vos-donnees:0:3` |

### 2.2 Ce que l'application a et que l'aperçu n'a pas → à ajouter à l'aperçu (lot 6)

1. **Presets** : entrée du rail à part entière (`S/entrees.ts:50`) — dessin : une entrée à plat, une ligne par preset (nom + `profileSummary`), action « Create a preset » (bouton plein), Duplicate/Delete dans la fiche ou le menu de la ligne, bandeau flash porté par la note du bas du volet.
2. **Prompt library réelle** (Hermes › Instructions) : l'écran de Conversations doit renvoyer vers Hermes ; l'écran réel a titre, corps, éventuellement « Used… » (NON VÉRIFIÉ).
3. **Tri des conversations à 3 options** : `updated|created|title` avec libellés Recent/Created/Name (`S/conversations-section.tsx:31-35`) — dessin : un `choix` à options `{valeur, libelle}` (3 choix restent dans le menu `Choix`).
4. **Filtres et tri de Data & Privacy** : recherche, tri taille/date/nom, filtres par type (`S/storage-section.tsx:179-192`) — dessin : barre de recherche (`EcranDonnee.recherche`, `DT:214`) + un `choix` « Sort: Largest / Newest / Name » dans le groupe du haut, puces de type en `segmente` (si ≤ 3 types) ou menu (règle E8).
5. **Épingles de Data & Privacy** : une version épinglée refuse la suppression (`S/storage-section.tsx:534`, `549`) — dessin : petite marque à droite de la ligne (« Pinned ») et action de suppression inertée.
6. **« Undo » de 7 s** : suppression réversible, bandeau avec compte à rebours (`S/storage-section.tsx:942-949`, `STORAGE_UNDO_MS`) — dessin : note du bas du volet avec bouton « Undo ».
7. **Nettoyage par projet** : « Clean up » sur l'en-tête d'un groupe (`S/storage-section.tsx:854`) — dessin : une ligne d'en-tête de groupe cliquable, ou un bouton « Clean up » dans le groupe (le groupe de l'aperçu n'a pas de bouton : à ajouter au modèle `GroupeEcran`).
8. **États vide / chargement / erreur du stockage** : « Couldn't load storage » + Try again (`l.1090`), « No generated documents yet… » (`l.1123`), watchdog 8 s (`l.54`, `l.667`) — dessin : états d'écran de l'aperçu (comme Skills) et bandeau.
9. **Compteurs réels en 3 segments** (`l.224`) — dessin : deux lignes `valeur` (Inventory / Recoverable by cleaning up) alimentées par les trois nombres.
10. **Effort « Max »** et **11 tâches auxiliaires** : hors de ces six entrées (Hermes) — à traiter au lot 2/6 ; signalés ici pour mémoire.
11. **Phrases de rôle sous les noms de voix** (`S/modes-section.tsx:916-919`, « looks for what breaks »…) : l'aperçu ne les montre pas ; les garder dans la fiche ou la note du groupe, pas sous la ligne (règle E1/E3).
12. **Bouton Reset d'une consigne** (`S/modes-section.tsx:811`, etc.) et **compteur N / 4,000** (`l.441`) : à ajouter au modèle `texte` de l'aperçu (ou action de ligne).
13. **Note d'erreur des consignes** (`S/modes-section.tsx:772-774`) : bandeau au-dessus des cartes.

---

## 3. Les clés : de la position à une clé de réglage explicite

### 3.1 Le champ à ajouter

Dans `BaseLigne` (`DT:35-69`), ajouter :

```ts
/** La clé réelle du réglage (registre client, clé serveur, clé JSON, ou id de tableau).
 *  Absente : ligne d'exemple, la clé reste positionnelle (`cleDe(pli, gi, rang)`). */
cle?: string;
```

Règles :
- une ligne dont la donnée réelle existe **porte `cle`** ; une ligne d'exemple seulement n'en porte pas ;
- dans une même `EntreeDonnees`, deux lignes ne peuvent pas porter la même `cle` (le doublon d'une même clé dans deux entrées — `hermes.modes.showFlow` — est interdit : un réglage vit à un endroit) ;
- les constantes d'annonce des plis (`CLE_TOURS`, `CLE_MEMBRES`, `CLE_DEBAT_PREALABLE`, `cleModele`, `cleConsigne`, `DA:247-267`) et `optionsVoixCompare` (`DA:270-273`) lisent la **même** clé explicite que la ligne, exportée en constante (ex. `const CLE = { tours: "hermes.modes.debateRounds", … }`).

### 3.2 Effets sur le code de l'aperçu

| Endroit | Aujourd'hui | Après |
| --- | --- | --- |
| Où la clé est calculée | `lignesVisibles` `AP:1586-1588`, `LignesPli` `AP:1613`, `GroupesDuPli` `AP:1625-1628`, écrans `AP` (mêmes appels), `freresDuPli` `AP:1580-1584` | un seul helper `cleDeLigne(ligne, prefixe, rang) = ligne.cle ?? cleDe(prefixe, rang)`, utilisé partout (y compris `freresDuPli`, `estInerte` `AP:1575`, `selon`). |
| `lue()` | `lue(etat, cle, defaut)` `AP:752-754` ; l'état de l'aperçu est un `Record<string, Valeur>` (`AP:744`) | signature inchangée ; l'état reçoit la clé explicite. La source réelle fournit un `Etat` dont `lire(cle)` lit le registre / la réponse serveur. |
| `cleDe` | `AP:756`, `RR:50` | reste pour les lignes d'exemple ; ne change pas. |
| La loupe | `ciblesDesPlis` `RR:143-151` ancre `ancreLigne(cleDe(pli.id, gi, rang))` ; `ancreLigne` `RR:55` | ancre `ancreLigne(cleDeLigne(ligne, …))`. La clé réelle devient l'ancre : l'ancre ne bouge plus si une ligne est ajoutée au-dessus. Le voyage (`vers`) et la mise en vue restent identiques. |
| Écarts / « Restore » | `regleursDesEntrees` `EO:46-69` (clé `cleDe`), `estModifiee` `EO:73-76`, `remettreOrigine` `EO:111-123` | mêmes clés explicites. L'origine réelle se lit au registre (`REG`, champ `default`) ; sans origine lisible, la décision §9.8 (`00-PLAN.md:100`) s'applique : pas de point, pas de « Restore » dans l'application. |
| État `EtatReglages` | `AP:737-749` ; la valeur suit le type du défaut (`lue`, `AP:752`) | inchangé pour l'aperçu. Pour le réel, l'adaptateur lit la valeur réelle et convertit (id de tri → libellé, id de modèle → nom, JSON → lignes). |
| Garde | aucune | garde de source : duplicata de `cle` interdit ; `cle` d'une ligne réelle connue du registre ou de la liste serveur (`M/settings-system.ts:204-216`) ; pas de `cle` sur une ligne dont la nature est SANS DONNÉE RÉELLE. |

### 3.3 Table ligne → clé (lignes réelles)

| Clé réelle | Source | Ligne(s) de l'aperçu |
| --- | --- | --- |
| `hermes.conversations.defaultProject` | serveur (`REG:362`) | `conversations:dossier-de-travail:0:0` (retirer le doublon `nouvelles-conversations:0:3`) |
| `hermes.modes.defaultMode` | client enum (`REG:186`) | `conversations:nouvelles-conversations:0:0` |
| `fork.projects.sort` | client enum (`REG:298`) | `conversations:historique:0:0` |
| `hermes.models.favorites` | client JSON (`REG:66`) | écran `conversations:modeles-favoris` (une clé pour 6 lignes : lignes d'écran sans `cle` propre, l'écran porte la clé) |
| `hermes.modes.models` | client JSON (`REG:263`) | `modes:chat:0:0`, `modes:plan:0:0`, `modes:code:0:0` — sous-clé par mode : `hermes.modes.models:chat` etc. |
| `hermes.modes.voices` | client JSON (`REG:253`) | `modes:comparer:0:0-1`, `modes:debat:1:0-3`, `modes:conseil:1:0-5`, `modes:auto:1:0-3` — sous-clé `:compare.a`, `:debate.sceptique`, `:council.membre-a`, `:auto.debat` |
| `hermes.modes.debateRounds` | client number (`REG:197`) | `modes:debat:0:0` |
| `hermes.modes.voiceChars` | serveur (`M/settings-system.ts:212`) | `modes:debat:0:1` |
| `hermes.modes.councilMembers` | client number (`REG:206`) | `modes:conseil:0:0` |
| `hermes.modes.autoRetries` | client number (`REG:215`) | `modes:auto:0:1` |
| `hermes.modes.autoDebate` | client boolean (`REG:224`) | `modes:auto:0:0` |
| `hermes.modes.prompts` | serveur (`M/settings-system.ts:211`) | une clé par consigne : `chat.main`, `plan.main`, `code.main`, `compare.main`, `debate.conseiller`, `debate.juge`, `council.membre`, `council.president`, `auto.debat`, `auto.plan`, `auto.code`, `auto.test`, `auto.reprise` |
| `hermes.modes.showFlow` | client (`REG:233`) | `appearance:dans-la-conversation:0:1` (retirer `conversations:nouvelles-conversations:0:1`) |
| `hermes.modes.showModels` | client (`REG:243`) | `appearance:dans-la-conversation:0:2` (retirer `conversations:nouvelles-conversations:0:2`) |
| `fork.ui.showReasoning` | client (`REG:317`) | `appearance:dans-la-conversation:0:0` |
| `fork.context.gauge` | client (`REG:308`) | `appearance:dans-la-conversation:0:3` |
| `fork.ui.sidebar.width` | client (`REG:277`) | `appearance:colonnes:0:0` |
| `fork.sidebar.hidden` | client (`REG:287`) | `appearance:colonnes:0:1` |
| `theme` (next-themes) | hors registre (`src/app/layout.tsx:64-69`) | `appearance:theme:0:0` — clé lue par `useTheme()` |
| `fork.notify.sound` | client (`REG:328`) | `general:notifications:0:0` |
| `fork.notify.flash` | client (`REG:339`) | `general:notifications:0:1` |
| `hermes.profiles` | serveur (`M/settings-system.ts:215`) | entrée **Presets** |
| `hermes.profiles.applied` | client (`REG:172`) | entrée **Presets** (pastille « Applied ») |
| `donnees:documents` (pas de clé settings) | socket `storage:*` (`S/storage-section.tsx:671`, `800`, `854`, `776`) | écran `donnees:documents` — clé d'écran `storage` |

---

## 4. Les phrases d'explication de l'application

L'application met une phrase grise (12,5 px) sous presque chaque contrôle (`S/interface-section.tsx:21-47`, `SettingRow`). L'aperçu ne garde qu'une note de groupe (`GroupeDonnee.note`, `DT:144`) ou une note de ligne (`BaseLigne.note`, `DT:60`). Décision §9.5 (`00-PLAN.md:97`) : la phrase part avec l'ancien dessin ; si elle compte, elle va dans une note du bas du volet ou une note de groupe.

| Phrase réelle (`f:l`) | Ce qu'elle dit | Compte ? | Où elle peut vivre |
| --- | --- | --- | --- |
| « The starting mode of a new conversation — Chat to simply talk. A conversation can always change it from the send box. » (`S/conversations-section.tsx:179-182`) | Ce que fait le mode par défaut, et qu'on peut changer dans la barre d'envoi | Moyen | Note du groupe « New conversations » (`note` de groupe) |
| Notes d'état du dossier : « The service didn't respond (8 s). » / « Create a folder in the sidebar to start a first conversation. » / « Until a folder is chosen, the first conversation is blocked. » (`l.56-58`) | État réel, pas explication | **Oui** | État de la ligne Folder location (texte sous la ligne, rôle `status`) — à garder |
| « 3 to 10 — the counter stops here, as in the picker menu. » (`S/modes-section.tsx:926`) | Bornes | Faible | Les bornes sont dans le compteur ; rien |
| « 500 to 8000 characters per voice — read on every turn: immediate effect, even mid-debate. Shorter = faster, more readable debate. » (`l.939`) + tip (`l.940`, 2000 bon équilibre) | Effet immédiat, pas de redémarrage, 2000 recommandé | **Oui** | Note du groupe « Debate » (1re phrase) ; le tip en note du bas du volet Modes si la place manque |
| « Three fixed stances — the debate doesn't invent its advisors. » (`l.954`) | Les angles sont fixes | Faible | Le nom et la valeur le disent ; rien |
| « What Chat/Plan/Code uses by default — engine model or web AI chat; if none, the conversation's. » (`l.797`, `824`, `852`) | « aucun » = modèle de la conversation | **Oui** | Note du groupe de chaque mode : « If none, the conversation's model is used. » |
| « On the first message, the engine is also asked to switch to plan mode — if it doesn't know how, the message is sent anyway: these instructions remain the guarantee. » (`l.839`, `hint`) | Le moteur reçoit aussi l'ordre de passer en mode plan | **Oui** | Note de la ligne « Mode instructions » du pli Plan (`BaseLigne.note`, après `kind: "texte"`) |
| « One model per advisor and for the judge; if none, the conversation's. » (`l.960`) | « aucun » = modèle de la conversation | **Oui** | Note du groupe « Voice models » (Debate) |
| « 2 to 5 — anonymized A, B, C… in the conversation. » (`l.1014`) | Bornes + anonymat | Faible | Les bornes sont dans le compteur ; l'anonymat est déjà la note du groupe (`DA:382`) |
| « Members answer without being able to change anything. » (`l.1027`) + tip (`l.1028`) | Règle du Conseil | **Oui** | Déjà la note du groupe (`DA:382`) |
| « One model per member and for the chair; if none, the conversation's. » (`l.1033`) | « aucun » = modèle de la conversation | **Oui** | Note du groupe « Voice models » (Council) |
| « Framing before acting — can be turned off for obvious tasks. » (`l.1086`) | Usage du débat préalable | Faible | Rien (le nom le dit) |
| « 0 to 3 — the real cause gets fixed, never a patch. » (`l.1096`) | Bornes + règle de la reprise | Moyen | Bornes dans le compteur ; la règle dans la note de la ligne `auto.reprise` (à ajouter) |
| « The real cause is mandatory — never a random patch… » (`l.1136-1138`) | Règle de la reprise | **Oui** | Note de la ligne `auto.reprise` |
| Bandeau : « The service can't be reached — the saved instructions are not loaded. The editing areas stay closed so nothing is overwritten; they will open as soon as loading succeeds. » + « Try again » (`l.772-783`) | État réel | **Oui** (état, pas explication) | Bandeau au-dessus des lignes, style état de l'aperçu ; garder tel quel |
| Pied : « Instructions are saved on the service side and read on every send: a change applies to the next message in all conversations — without a restart. The keywords {angle} {tours} {membres} {reprises} are replaced at send time, never stored already replaced. The displayed limits (3–10 turns, 2–5 members, 0–3 retries, 4,000 characters) are rechecked by the service. » (`l.1267-1275`) | Effet immédiat, mots-clés, limites | **Oui** | Note du bas du volet Modes (mécanisme `NoteDePied` / `confirmer`) |
| « Sound and flash play when Hermes Web is in the background. » (`S/interface-section.tsx:77`) | Condition d'effet | **Oui** | Déjà la note du groupe (`DA:513`) — identique |
| « Clean up runs project by project; every deletion can be undone for 7 seconds. » (`S/storage-section.tsx` ; aperçu `DA:589`) | Portée et Undo | **Oui** | Déjà la note de l'écran (`DA:589`) |
| « Every file your conversations generated, grouped by project… » (`DA:588`, reprise de la vraie page) | Présentation | Moyen | Résumé de l'écran (`EcranDonnee.resume`, `DT:210`) |
| Notes uniques du stockage : « The service didn't respond (8 s). », « Pinned version — deletion is refused. », « Deletion failed », « Couldn't load storage » (`S/storage-section.tsx:667`, `824-825`, `1090`, `1123`) | États et refus | **Oui** | États de l'écran et toasts/notes (`confirmer`) — garder |
| Presets : « Complete presets — model, effort, permissions, web search — applied in one click. » (`S/profiles-section.tsx:459`), « Will be captured: … » (`l.263`), « The preset is removed… This can't be undone… » (`l.502`) | Rôle du preset, ce qui est capturé, conséquence | **Oui** | Sous-titre → note du groupe ; « Will be captured » → sous le champ du nom dans le formulaire ; la conséquence → dialogue de suppression |
| Aucune description sur les lignes réelles d'Appearance (`S/appearance-section.tsx:48-116`) et de General (hors note) | — | — | Rien à déplacer |

---

## 5. Data & Privacy — dessin technique de l'adaptateur

**Ce que l'aperçu a** (`DA:559-645`) : entrée à plat, un pli `donnees:vos-donnees`, quatre lignes ; l'écran `donnees:documents` avec deux lignes (`Inventory`, `Recoverable by cleaning up`) et un complément dessiné à la main `ListeDocuments` (`DA:599`, données d'exemple `DG`), et l'écran `donnees:exporter-ou-supprimer` (sans donnée réelle).

**Ce que l'application a** : la carte `StorageSection` (`S/storage-section.tsx`) avec :
- compteurs globaux (`StorageCompteurs`, `l.210-240`) : `totaux.docs`, `totaux.bytes`, `totaux.cleanable`, et `freedTotal` après geste (`l.229`) ;
- barre recherche / tri / filtres par type (`StorageBarreFiltres`, `l.243-...`) : recherche normalisée sans accents (`l.46-47`), tri `taille|date|nom` (`l.73-83`), filtres par type conservés (`l.14`) ;
- groupes par projet (`groupByProject`, `l.95-127`), groupe « No project » (`l.101`) ;
- en-tête de groupe : nom, nombre de documents, poids, action « Clean up » (`l.472`, `491`, `854`) ;
- ligne de document : badge de type (`KindBadge`, `l.146-156`), nom, taille, date (`l.540`), badge de version (`VersionTag`, `l.158-169`), épingle (`l.534`, `549`), corbeille à l'unité (`l.800`) ;
- verrou global `busy`, chien de garde 8 s (`STORAGE_WATCHDOG_MS`, `l.54`, `l.667`), demande d'inventaire `storage:list` (`l.671`), écoute `storage:changed` (`l.7`) ;
- annulation 7 s : `storage:undo` (`l.776`), `STORAGE_UNDO_MS` (`l.942-949`), bandeau avec bouton « Undo » et expiration ;
- états : erreur « Couldn't load storage » + « Try again » (`l.1090`), vide « No generated documents yet… » (`l.1123`), chargement (squelette/texte — NON VÉRIFIÉ ligne exacte), garde « hors projet » (`l.101`).

**Où vit la liste des documents dans le dessin de l'aperçu.** Dans l'écran `donnees:documents` (`DA:585-601`), et seulement là :
1. les deux lignes `valeur` du haut (`Inventory`, `Recoverable by cleaning up`) sont alimentées par `totaux` réel (`l.224`) — pas par `inventaire` d'exemple (`DG:76`) ;
2. le complément `ListeDocuments` (`DA:599`) devient un composant réel `DocumentsReels` qui rend les groupes par projet : chaque groupe = un `Liste` (libellé = nom du projet, valeur à droite = « N documents · size »), chaque document = une `Ligne` de l'aperçu (nom = nom du fichier, valeur = « size · date », action = corbeille) ; l'épingle apparaît à droite (« Pinned », couleur d'exception `action`) ; la ligne de projet porte un bouton « Clean up » (à ajouter au modèle de groupe, ou en ligne d'en-tête du groupe) ;
3. la barre recherche / tri / filtres se loge au-dessus des groupes, dans l'écran : `recherche` existe déjà dans `EcranDonnee` (`DT:214`) ; le tri et le filtre de type se posent comme un `choix` + un `segmente`/`choix` dans un groupe de l'écran (ou un composant frère au-dessus de la liste si le modèle ne suffit pas) ;
4. les gestes réels : `supprimerVersion` → `storage:deleteVersion` (`l.800`), `nettoyerProjet` → `storage:cleanProject` (`l.854`), `annulerSuppression` → `storage:undo` (`l.776`) ; l'état `busy` désactive les commandes ; le chien de garde 8 s et les toasts d'échec passent par la note du bas du volet / le toast existant ;
5. le bandeau « Undo » de 7 s : note du bas de l'écran (même mécanique que la note d'aperçu), avec le compte à rebours et le bouton « Undo » ;
6. l'inventaire de la ligne du pli (`donnees:vos-donnees:0:0`, `DA:573`) lit le même `totaux` (`storage:list`) — au montage de l'entrée, pas au montage de l'écran.

**Ce qui n'a pas de place :**
- l'écran `donnees:exporter-ou-supprimer` et la ligne « Export or delete » : aucune contrepartie dans le panneau (export et suppression d'une conversation vivent dans son menu) → non dessinés dans l'application ; à retirer de l'aperçu au lot 6 (`00-PLAN.md:102`) ;
- « Public links » : aucune liste n'existe (`DA:545-546`) → non dessiné ;
- la pagination : la carte réelle n'en a pas (`storage:list` renvoie tout — NON VÉRIFIÉ côté handler `M/storage.ts`) ;
- les filtres de type du réel sont dynamiques (types présents) ; l'aperçu ne modélise pas de filtre à options dynamiques dans `EcranDonnee` (`DT:217` : `filtre: { nom, options, defaut }`) — les options peuvent être calculées depuis les documents au montage ;
- « hors projet » est une valeur réelle (`projectId: null`, `l.101`) et non un groupe d'exemple à part.

---

## 6. L'adaptateur — le morceau « entrées de l'application » de la source réelle (lot 3)

### 6.1 Principe

- Un composant par entrée, dans `src/components/settings/reel/application/` (fichiers neufs), monté par la source réelle `<Parametres source={…}>` (contrat `source.ts`, lot 1a).
- Chaque composant monte **ses** hooks existants (`useReglagesClient`, `useChatProfiles`, `useTheme`, les hooks socket du stockage — `use-storage` s'il existe, sinon `emitAck` direct comme `S/storage-section.tsx`), construit un `EntreeDonnees` (valeurs réelles, gestes réels) et le passe au rendu de la bibliothèque. Aucune valeur inventée : une valeur non lue dit son état (« … » / « None » / bandeau), jamais un exemple.
- Aucune recopie de composant de l'aperçu (`00-PLAN.md:89`).
- Convention : interface anglaise, vide = « None », fins de ligne des voisins.

### 6.2 Ce que chaque composant construit

| Composant (fichier neuf) | Hooks / écritures | Construit |
| --- | --- | --- |
| `entree-conversations.tsx` | `useReglagesClient` (`S/reglages-client.ts`), `emitAck("settings:get/set", …)` pour `hermes.conversations.defaultProject`, `useProjects` (fourni par la coquille/`use-providers` — NON VÉRIFIÉ le nom exact du hook projets) | pli Working folder (Select projets → `saveDefaultProject`, notes d'état `NOTES_DOSSIER` `l.55-59`) ; pli New conversations (mode `hermes.modes.defaultMode`) ; pli History (tri `fork.projects.sort`, options `{valeur, libelle}`) ; pli Models & prompts : renvoi Modes, renvoi Presets, écran Favorites (`hermes.models.favorites` JSON, modèles réels) ; les autres plis (Composer, Voice, During a turn, Documents, Usage statistics) ne sont pas dessinés tant qu'ils sont SANS DONNÉE RÉELLE (décision §9.10, liste §7.2) |
| `entree-modes.tsx` | `useReglagesClient`, chargement des consignes par `settings:get hermes.modes.prompts` + `voiceChars` (`S/modes-section.tsx:71-135`), envoi débouncé 300 ms + vidange au démontage (`l.562-606`), `models` réels du service | 7 plis Modes : modèles (`hermes.modes.models`), voix (`hermes.modes.voices`), consignes en **une ligne par clé** (`hermes.modes.prompts:<sous-clé>`), compteurs (`debateRounds`, `voiceChars`, `councilMembers`, `autoRetries`), interrupteurs (`autoDebate`), valeurs fixes (Advisor angles, note Read-only), Reset par consigne, bandeau d'erreur `BandeauConsignes`, note du pied (`l.1267-1275`). États : `promptsLoaded` faux → zones fermées + bandeau ; service muet → bandeau + « Try again » |
| `entree-appearance.tsx` | `useReglagesClient`, `useTheme()` (`next-themes`) | Theme (segmenté), In the conversation (4 interrupteurs, dont `selon` sur Models in the steps), Columns (curseur 12–34 `%`, interrupteur) |
| `entree-general.tsx` | `useReglagesClient` | Notifications (2 interrupteurs + note), Keyboard shortcuts (3 valeurs fixes) |
| `entree-donnees.tsx` | `emitAck("storage:list")` + écoute `storage:changed`, `storage:deleteVersion`, `storage:cleanProject`, `storage:undo` (handlers `M/storage.ts`), verrou `busy`, chien de garde 8 s, `formatArtifactBytes` | pli Your data : Generated documents (ligne porte, valeur = compteurs réels), Privacy settings (renvoi Hermes, cible réelle `hermes` / `vie-privee`) ; écran Generated documents : Inventory, Recoverable by cleaning up, barre recherche/tri/filtres, groupes par projet, lignes de documents (corbeille, épingle), Clean up par projet, note Undo 7 s ; écrans/états vide, erreur, chargement |
| `entree-presets.tsx` | `useChatProfiles` (`H/use-profiles.ts`), `emitAck("settings:set", { key: "hermes.profiles" })` (`S/profiles-section.tsx:49`), `applyProfile` / `createProfile` / `duplicateProfile` / `deleteProfile` (`profiles.ts:101-110`), `hermes.profiles.applied` (`REG:172`) | entrée Presets : liste (nom, `profileSummary`, pastille Applied), formulaire de création (nom, résumé capturé, Cancel/Create), Apply / Duplicate / Delete (confirmation), états chargement / vide / erreur, flash → note du bas du volet |

### 6.3 Les états (même grammaire pour tous)

| État | Comment il se dit |
| --- | --- |
| **Non lu / chargement** | Valeurs « … » ou ligne `valeur` grise ; jamais une valeur d'exemple. Un seul état de chargement par entrée, dans la coquille (comme l'aperçu). |
| **Vide** | « None » (règle `00-PLAN.md:117`) ; pour le stockage : « No generated documents yet — the files produced by your… » (texte réel `S/storage-section.tsx:1123`, tronqué à la ligne). |
| **Erreur service** | Bandeau au-dessus des lignes avec le texte réel et « Try again » (modèle : `BandeauConsignes` `S/modes-section.tsx:767-784`), ou note du bas du volet (`confirmer`) ; jamais de valeur inventée. |
| **Moteur éteint** | Concerne ce qui écrit chez le moteur (`ecrit` des lignes, `DT:64`) ; dans ces six entrées, aucun geste n'écrit chez le moteur (tout est local ou service) — vérifié par les clés ci-dessus. |
| **Refus d'écriture** | Toast existant « Setting not saved » (`S/reglages-client.ts:25-27`) → ou note du bas du volet ; texte réel du refus serveur (`S/conversations-section.tsx:123-127`). |

---

## 7. Plan d'implémentation du lot 3

### 7.1 Étapes ordonnées et vérifiables

1. **Poser les clés explicites dans le modèle** (fichier `DT`) : champ `cle?: string` (`DT:35-69`) ; helper `cleDeLigne` ; remplacer dans `AP` les appels `cleDe(prefixe, rang)` (`AP:1586-1588`, `1613`, `1625-1628`, `freresDuPli` `1580-1584`, `estInerte` `1575`) et dans `RR` (`143-151`), `EO` (`46-69`). *Vérifiable* : l'aperçu a le même rendu (mesure lot 0 = 0 écart) ; la loupe atteint chaque ligne ; les tests unitaires de `recherche-reglages` passent.
2. **Remplir `cle` dans les six entrées** (`DA`) selon §3.3, en retirant les doublons (`conversations:nouvelles-conversations:0:1`, `:0:2`, `:0:3`), en exportant les constantes utilisées par les annonces (`DA:247-267`, `270-273`), et en ajoutant `auto.reprise` (+ `auto.reprise` dans `modes:auto:2`). *Vérifiable* : garde « pas de clé en double » ; aucune annonce ne lit une clé positionnelle.
3. **Compléter ce que le modèle ne sait pas encore dessiner** (si nécessaire, décidé à l'étape 2) : `texte` avec `max`/compteur/Reset ; `choix` avec options `{valeur, libelle}` ; bouton de groupe pour « Clean up ». *Vérifiable* : l'aperçu de démonstration rend les mêmes contrôles, mesure 0 écart.
4. **Écrire les adaptateurs** (`src/components/settings/reel/application/`, fichiers du §6.2) : un par entrée, valeurs réelles et gestes réels ; écran `donnees:documents` réel (`DocumentsReels`). *Vérifiable* : chaque entrée se monte avec les hooks existants ; une donnée absente dit son état ; aucun exemple de `DA` n'est importé par ces fichiers.
5. **Brancher la source réelle** : `<Parametres source={sourceReelle}>` pour ces six entrées ; les entrées Hermes, Skills, Providers, Tools & extensions, System restent sur les anciens écrans jusqu'aux lots 2 et 4 (la coquille du lot 1b les monte). *Vérifiable* : clic sur chaque entrée = la vue de l'aperçu, valeurs réelles, gestes réels (pile isolée pour les gestes qui écrivent).
6. **Retirer ce qui n'a pas de porte réelle** (§7.2) de la source réelle d'abord, puis de l'aperçu au lot 6 (c'est le lot 6 qui les enlève de la maquette ; le lot 3 ne fait que ne pas les dessiner dans l'application).
7. **Contrôles et mesure** : `tsc` ×3, eslint, `bun scripts/test-source-guards.ts`, cliquet, tests unitaires du périmètre ; l'orchestrateur lance la mesure (`appariement-mesure.py`) — verdict 0 écart de forme, écarts de valeur listés ; gestes qui écrivent sur pile isolée (`bun scripts/run-tests.ts --e2e --iso <filtre>`).

### 7.2 Fichiers neufs à créer

Dans `src/components/settings/reel/application/` :
- `entree-conversations.tsx`
- `entree-modes.tsx`
- `entree-appearance.tsx`
- `entree-general.tsx`
- `entree-donnees.tsx`
- `entree-presets.tsx`
- `documents-reels.tsx` (la liste par projet, la barre recherche/tri/filtres, l'Undo 7 s — complément de l'écran `donnees:documents`)
- `cles-reelles.ts` (table clé → libellé/ valeurs ; constantes `hermes.modes.prompts:<sous-clé>`, chemins JSON `hermes.modes.voices`, `hermes.modes.models`)
- `index.ts` (exporte les six composants + la table des entrées)

Hors `reel/application/` (à la charge des lots 1a/1b, pas de ce lot) : `source.ts`, `<Parametres source>`, la découpe de `page.tsx`.

### 7.3 Ce qu'il ne faut pas toucher

- `src/app/parametres-apercu/page.tsx` en cours de découpe (lot 1a) : **ne pas modifier** ; les étapes 1-3 sont à faire par le lot 1a/6 ou après sa fin.
- Aucun composant de l'aperçu recopié dans `src/components/settings/` (`00-PLAN.md:89`).
- Les hooks et handlers existants (`src/hooks/use-*.ts`, `mini-services/hermes-chat/handlers/*.ts`) : lus, appelés, pas réécrits (les corrections de comportement, s'il y en a, sont hors périmètre).
- `src/lib/settings.ts` (registre) : aucune clé ajoutée, aucun libellé changé par ce lot (sauf décision explicite d'un autre lot).
- Les anciens composants `S/modes-section.tsx`, `S/storage-section.tsx`, `S/profiles-section.tsx`, `S/conversations-section.tsx`, `S/appearance-section.tsx`, `S/interface-section.tsx` : ils restent en place jusqu'au lot 5 (`00-PLAN.md:48`), montés provisoirement par la coquille. Le lot 3 ajoute les adaptateurs, il ne supprime pas les sections.
- Pas de `.env`, pas de `git` qui écrit, pas de build, pas de pile relancée, pas de navigateur, pas d'écriture chez le moteur.

### 7.4 Liens entre lots

- **Lot 6 (l'aperçu)** : retirer `conversations:nouvelles-conversations:0:1/0:2/0:3` (doublons), `conversations:barre-envoi`, `conversations:voix`, `conversations:pendant-un-tour`, `conversations:historique:0:1/0:2/0:3`, `conversations:documents`, `conversations:statistiques`, écrans `conversations:presets` (remplacé par l'entrée Presets), `conversations:chiffres-usage`, `conversations:prompts` (renvoi Hermes), `donnees:vos-donnees:0:1/0:2` et l'écran `donnees:exporter-ou-supprimer`; ajouter l'entrée Presets, `auto.reprise`, les filtres/tri/épingles/Undo/Clean up de Data & Privacy, le compteur/Reset des consignes.
- **Lot 5** : retirer les anciens dessins, une fois la mesure passée.
