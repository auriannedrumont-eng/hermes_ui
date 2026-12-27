# Lot 2 (suite) — la partielle réelle « Hermes »

Hook : `useSourceHermes(opts?) : SourcePartielle`. Il monte les vrais hooks et rend la
bibliothèque de l'aperçu (`entree-hermes.tsx`, `ecrans-hermes.tsx`,
`ecrans-hermes-modele.tsx`) avec les vraies données et les vrais gestes.

## 1. Fichiers créés / modifiés

| Fichier | Lignes | État |
| --- | --- | --- |
| `src/components/settings/reel/hermes/index.ts` | 829 | créé |
| `src/components/settings/reel/hermes/etat-reel.ts` | 462 | créé |
| `src/components/settings/reel/hermes/ecrans-reels.tsx` | 118 | créé |
| `src/app/parametres-apercu/entree-hermes.tsx` | 2 lignes encadrées de `masquee(...)` | modifié (ADDITIF) |
| `docs/parametres-appariement/rapports/lot-2-hermes.md` | ce fichier | créé |

Les deux retouches de `entree-hermes.tsx` :

- `h-model-parametres-experts` et `h-profiles-emporter-ou-restaurer` sont entourées de
  `{masquee("…") ? null : (…)}`. L'aperçu ne passe pas de `reel` : `masquee` reste
  `false`, le rendu de la démo est identique.
- `src/components/settings/reel/hermes/modeles.ts` (agent H) et les autres fichiers H ne
  sont pas touchés.

## 2. Ce qui est réel (ligne ↔ porte réelle)

### Les hooks montés

| Hook | Source | Ce qu'il donne |
| --- | --- | --- |
| `useReglagesCles` | `src/hooks/use-reglages-cles.ts` | `valeurs` (`hermes:cles`), `groupes` (`hermes:outils`) |
| `useReglagesMoteur` | `src/hooks/use-reglages-moteur.ts` | `auxiliaires`, `delegation`, `repli` |
| `useAutomatisation` | `src/hooks/use-automatisation.ts` | `taches`, `moteur` (profils + courant) |
| `useEtatMoteur` | `src/components/settings/hermes-moteur.tsx` | `etat` (MotorState), `journal` |
| `useModelPricing` / `usePricingState` | `src/hooks/use-pricing.ts` | disponibilité des tarifs |
| `useDonneesTransition` | `../transition/contexte` | `api`, `memoryApi`, `promptsApi`, `models`, `engineGateway`, `connected`, `onConnectGateway` |

### Gestes → portes (une porte par clé)

| Geste de la bibliothèque | Porte réelle |
| --- | --- |
| `changer({outils})` / `changer({web})` / `changer({terminal.actif})` | `hermes:outils-set` (`basculerOutil`) |
| `changer({web.lirePages})` | `web` off + `search` on, ou l'inverse (`hermes:outils-set`) |
| `changer({terminal.lieu/image/hote/delai})` | `hermes:cle-set` : `terminal.backend`, `terminal.docker_image`, `terminal.ssh_host`, `terminal.timeout` |
| `changer({limites.agent})` | `agent.max_turns`, `agent.run_budget_seconds`, `agent.budget_warning_ratio` |
| `changer({limites.gardeFous})` | `tool_loop_guardrails.*` (3 booléens, `warn_after.*`, `hard_stop_after.*`, `loop_caps.*`) |
| `changer({limites.sortie})` | `tool_output.max_bytes/max_lines/max_line_length`, `file_read_max_chars` |
| `changer({limites.contexte})` | `context_file_max_chars`, `context_file_read_timeout` |
| `changer({limites.worktrees})` | `worktrees.*` (5 clés) |
| `changer({viePrivee.donnees})` | `privacy.redact_pii`, `security.redact_phone_numbers` |
| `changer({viePrivee.metriques})` | `hermes:metriques-set` (`ecrireMetriques`) |
| `changer({viePrivee.supervision})` | `monitoring.gateway_health_export.enabled`, `monitoring.export.otlp.enabled/endpoint` |
| `changer({viePrivee.reseauLocal})` | `security.allow_private_urls` |
| `changer({regles})` | `hermes:liste-set` (une ligne à la fois) : `command_allowlist`, `approvals.deny`, `security.website_blocklist.domains` ; `security.redact_secrets` |
| `changer({pointsDeRetour})` | `checkpoints.*` (7 clés) |
| `changer({reglagesTaches})` | `cron.catch_up_missed`, `cron.preflight`, `cron.allow_agent_scheduling`, `cron.max_parallel_jobs` |
| `changer({taches})` | `hermes:tache-basculer` (`id` réel retrouvé par le nom) |
| `changer({instructions})` puis Save | brouillon local → `promptsApi.saveCustomInstructions` |
| `changer({memoire})` puis Save | brouillon local → `memoryApi.saveNotes` |
| `changer({compression})` | `writeClientSetting("hermes.compaction.auto")` |
| `creerTache` / `retirerTache` | `hermes:tache-creer` / `hermes:tache-retirer` |
| `creerProfil` | `hermes:profil-creer` |
| `changerModele({modele, effort, seuil, apprentissage})` | `hermes.model`, `hermes.reasoning.effort`, `hermes.compaction.threshold`, `memoryApi.setAuto` |
| `changerModele({fuseau})` | `hermes:cle-set` `timezone` ("" = `System time zone`) |
| `changerModele({auxiliaires})` | `hermes:auxiliaires-set` |
| `changerModele({modeleAgents, parallele, niveaux, delaiAgent, autoApprobation})` | `hermes:delegation-set` |
| `changerModele({repli})` | `hermes:repli-set` (ajouter / retirer une ligne) |

Une clé n'est écrite que si elle a été lue (`cle in valeurs`) et si sa valeur change : la
lecture de `hermes:cles` couvre les 52 clés employées (vérifié par sonde, 0 absente de
`CLES_HERMES`). Les gestes partent l'un après l'autre (file d'attente) pour que deux
bascules d'outils ne se croisent pas.

### Écrans réels (offerts par `ecranDe`, la loupe et les renvois)

| Écran | Composant | Condition pour l'ouvrir |
| --- | --- | --- |
| `auxiliaires` | `EcranAuxiliaires` (bibliothèque) | `hermes:auxiliaires` lu |
| `delegues` | `EcranDelegues` | `hermes:delegation` lu |
| `repli` | `EcranRepli` | `hermes:repli` lu |
| `tarifs` | `TarifsModeles` (réel) | tarifs lus |
| `regles` | `EcranRegles` | clés lues |
| `checkpoints`, `limites-*` (5), `vie-privee-*` (4) | écrans de la bibliothèque | clés lues |
| `terminal-fichiers`, `recherche-web`, `acces-outils` | écrans de la bibliothèque | groupes d'outils lus |
| `taches` | `EcranTaches` | clés lues + tâches lues |
| `autres-hermes` | `EcranAgentProfiles` | profils lus |
| `maj-moteur` | `AgentMotorCard` (vraie carte, `outils.carteMoteur`) | toujours |
| `etapes` | `EcranEtapes` avec le vrai journal (`agent:journal`) et un diagnostic | toujours |

Écrans qui n'existent pas chez le service et qui ne sont ni offerts ni cherchables :
`experts`, `personnalite`, `regles-dossier`, `coffre`, `objectifs`, `emporter`,
`connexion`. Si `ecranDe` est appelé quand même (état non lu), il rend un écran « Nothing
is shown here: the service has not answered for this screen yet. »

### Valeurs lues, jamais inventées

- Pli Capabilities : `annonceCapacites`, `annonceTerminal`, `annonceAcces` réelles
  (`hermes-capacites.tsx`) ; lignes web / vision / image_gen / browser déduites des
  groupes réels ; « Not in this Hermes » si le groupe manque ; « Missing key » si
  `configured` est faux.
- Pli Permissions : `annoncePermissions` réelle ; la ligne « Command approval » est en
  `lectureSeule` avec la phrase du réel sous le nom
  (« … . Read from Hermes — it cannot be changed from here yet. »).
- Plis Privacy / Limits / Automation / Profiles / Engine : annonces réelles
  (`hermes-vie-privee`, `hermes-limites`, `hermes-automatisation`, `hermes-profils`,
  `hermes-moteur`, `hermes-instructions`).
- État non lu → « … » sur le pli et sur les lignes ; aucune porte ouverte tant que la
  donnée manque.
- Le brouillon d'instructions porte la note réelle du mode gateway (« Has no effect on the
  connected Hermes agent — see the agent profile configuration (C6). »).

### Le reste du contrat

- `entrees` : l'entrée Hermes (`id: "hermes"`, `titre: "Hermes"`), les 10 plis réels
  (tous sauf `commandes`), les 22 écrans adossés.
- `etat` : `EtatReglages` plat — `hermes.model`, `hermes.reasoning.effort`,
  `hermes.compaction.auto`, `hermes.compaction.threshold`, puis toute clé de `valeurs`.
- `cherchables` : `ciblesHermes` filtrée (lignes masquées et écrans absents retirés,
  pli `commandes` retiré) + la cible « Token prices ».
- `titreDeEntree`, `titreDePli`, `titreDeEcran` ; `alerteDe` = false ;
  `alerteHermes` = une version publiée que le moteur n'a pas installée ;
  `moteurEteint("hermes")` et `moteurArrete` = `!engineGateway` (ou `opts.moteurArrete`) ;
  `ecarts` / `remettreOrigine` = vide ; `surEnregistrement` envoie les brouillons.
- Masquées (`LIGNES_MASQUEES`) : `commandes`, `h-model-parametres-experts`,
  `h-instructions-personnalite-et-ton`, `h-instructions-regles-du-dossier`,
  `h-permissions-demandes-d-approbation-dans-le-fil`,
  `h-permissions-connexions-enregistrees`, `h-automation-objectifs-et-rappels`,
  `h-profiles-emporter-ou-restaurer`, `h-acces-outils-profil`, `h-profils-use`.

## 3. Ce qui manque, et pourquoi

1. **Branchement** : `useSourceHermes()` n'est pas encore appelé dans
   `source-reelle.tsx` (fichier interdit à ce lot). À ajouter dans `partiels`.
2. **Lignes sans porte** (masquées, listées plus haut) : paramètres experts
   (température, plafond, graine), personnalité, règles de dossier, approbations dans le
   fil, connexions enregistrées, objectifs et rappels, import/export, profil d'outils en
   cours, « Use » d'un profil. Aucune porte du service dans `useReglagesCles` /
   `useAutomatisation`.
3. **Mémoire activée/désactivée** : le pli de l'aperçu n'a pas de ligne
   « Memory on/off » ; `memoryApi.setEnabled` n'est donc appelé nulle part ici.
4. **`security.website_blocklist.enabled`** : l'écran Regles de la bibliothèque n'a que
   la liste de sites ; son interrupteur (présent dans la vraie carte) n'est pas
   représenté. Ajouter un domaine écrit bien la liste, mais n'active pas le blocage s'il
   est désactivé chez le moteur.
5. **Service key** (`h-recherche-web-cle`) : affiche « … ». La clé vit dans Providers et
   n'est pas lue par cette partielle (`cibleCleWeb` mène à Providers).
6. **Token prices** : l'écran existe (`TarifsModeles`) et la loupe l'atteint ; aucune
   ligne visible dans le pli Model (`supplementModel` n'est pas utilisé — l'aperçu n'a
   pas cette ligne, l'ajouter serait du dessin neuf).
7. **Save des écrans Regles / Auxiliaires / Subagents / Fallback** : l'écriture part au
   geste (pas de brouillon) ; le bouton Save s'allume puis `surEnregistrement` ne fait
   rien (affiche la confirmation d'effet). Même remarque pour `Regles` (effet
   « redemarrage »).
8. **Diagnostic de l'écran `etapes`** : reconstruit (`installed · error · gatewayCause`)
   ou `null` ; ce n'est pas le message de `agent-motor-card.tsx`.
9. **`ecarts` / `remettreOrigine`** : vides ; aucun suivi « modifié » côté réel.
10. **`h-model-*` en état non lu** : les valeurs affichent « … » mais la porte reste
    cliquable jusqu'à la lecture (l'écran, lui, refuse de dessiner et dit pourquoi).

## 4. Contrôles et chiffres exacts

| Contrôle | Résultat |
| --- | --- |
| `tsc --noEmit -p tsconfig.json` | 0 erreur |
| `tsc --noEmit -p scripts/tsconfig.json` | 0 erreur |
| `tsc --noEmit -p mini-services/hermes-chat/tsconfig.json` | 0 erreur |
| `eslint src/components/settings/reel/hermes/ src/app/parametres-apercu/entree-hermes.tsx` | 0 erreur, 0 avertissement |
| `bun scripts/test-source-guards.ts` | « Gardes de source : 0 échec » |
| `bun scripts/test-hermes-reglages-cles.ts` | 60 réussites, 0 échec |
| Sonde `etat-reel.ts` (bun, valeurs factices) | `agent.max_turns` 12 → « tours » écrit seule la clé changée ; retrait d'une règle → `{genre:"liste", retirer}` ; décalage `terminal.delai` → `terminal.timeout` = 180 ; 52 clés employées, 0 absente de `CLES_HERMES` |

Fins de ligne : CRLF sur les trois fichiers créés.

## 5. Ce que le vérificateur regarde en premier

1. `src/app/parametres-apercu/entree-hermes.tsx` : seules deux enveloppes
   `{masquee("…") ? null : (…)}` ont été ajoutées ; l'aperçu rend comme avant.
2. `useSourceHermes` : signature et retour (`SourcePartielle`), pas de markup recopié,
   tout passe par `createElement(EntreeHermes, …)` / `ecranReel`.
3. `etat-reel.ts` : chaque clé du moteur ↔ un champ de `EtatHermes` ; `poser` n'écrit
   qu'une clé lue, et seulement si elle change.
4. `ecrans-reels.tsx` : `ECRANS_REELS` = les seuls écrans réellement adossés ;
   « Same as conversation » en tête des choix d'auxiliaire et de modèle des agents.
5. `LIGNES_MASQUEES` et `pretPour` : ni ligne ni écran sans porte.
