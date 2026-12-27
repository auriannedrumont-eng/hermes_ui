# Lot 4 — Skills, Providers, Tools & extensions, System réels

**État : partiel.** Les fondations sont posées et compilent ; quatre des cinq blocs de l'effet attendu ne sont pas encore dessinés en réel. Ce que le vérificateur doit savoir avant tout : voir §8.

## 1. Effet à l'écran

- **Skills** : l'explorateur de l'aperçu (`GrilleSkills`, pleine largeur, sans bouton Back, sans champ de recherche ajouté) rendu par la bibliothèque, alimenté par les listes et les gestes réels du service (`useSkills` : `skills:list`, `skills:toggle`, `skills:content`, `skills:set-content`, `skills:uninstall`, `skills:update`). Les tuiles, les maisons, les sujets, le compte des modifiés, les bannières (chargement, vide, erreur, moteur éteint) et les fiches viennent de la liste réelle. Un geste simulé de l'aperçu est devenu un appel au service de même signature ; la démonstration, elle, ne reçoit aucune source et garde ses tables d'exemple.
- **Providers** : non branché. La grille réelle exige la source providers complète (fournisseurs, clés, stratégie, adresse, comptes, chats du web, pilotes) ; le fichier écrit a buté sur les types réels de `useComptes` (`ConnecteurCatalogue`, `CompteHote`) et de `useWebchat` (`fork.webchat.*`) et a été retiré plutôt que livré faux.
- **Tools & extensions** : non branché. L'entrée réelle (blocs MCP, Plugins, Hooks avec les neuf clés `mcp.*`, `plugins.*`, `hooks_auto_accept`, la liste des événements de `valid_events`, le titre-porte « Add a repository or server », les notes de l'application) a été écrite puis retirée : le type `LigneDonnee` de la bibliothèque n'admet pas `kind: "ajout"` (seul `LigneEcran` l'admet) et le reste demandait le type exact de `LigneAjout`.
- **System** : non dessiné. La partielle ne rend que ses conditions (`alerteDe`, `moteurEteint`, `moteurArrete`).

## 2. Ce que chaque partielle fournit et comment l'orchestrateur les branche

- `src/components/settings/reel/ajouts/index.ts` → `useSourceAjouts(): SourcePartielle` :
  `entrees` = `[SKILLS]` (entrée vide : titre, ni pli, ni écran), `grilles` = `{ skills: GrilleSkillsReelle }`, `titreDeEntree`, `moteurEteint`, `moteurArrete`.
- `src/components/settings/reel/systeme/index.ts` → `useSourceSysteme(): SourcePartielle` :
  `alerteDe` (mise à jour de l'application), `moteurEteint`, `moteurArrete`.
- `SourcePartielle` est défini dans chaque `index.ts` comme `Partial<Omit<SourceParametres, "menu">>` : le type n'existe pas encore dans `source.ts` (il appartient à l'agent de la bibliothèque) ; le jour où il y est exporté, remplacer l'import local par celui de `@/app/parametres-apercu/source`.
- Branchement attendu (agent coquille) : `useSourceAjouts()` et `useSourceSysteme()` appelés en tête du composant propriétaire, leurs objets ajoutés au tableau `partiels` de `reel/source-reelle.tsx`, que `composer` fusionne (`entrees`/`cherchables` concaténés, `grilles` fusionnées par id, `etat` : première partielle qui connaît la clé lit, toutes écrivent ; `alerteDe`/`moteurEteint`/`moteurArrete` en OU).
- Les deux hooks lisent `useDonneesTransition()` (`api: ProvidersApi`, `engineGateway`) et n'écrivent rien.

## 3. Table geste / ligne → porte réelle

| Geste ou ligne | Porte réelle | État |
| --- | --- | --- |
| Skill — activer / désactiver | `useSkills.basculer(nom, actif)` → `skills:toggle` | branché |
| Skill — supprimer | `useSkills.desinstaller(nom)` → `skills:uninstall` | branché |
| Skill — lire / enregistrer le texte | `contenu` / `enregistrerTexte` → `skills:content`, `skills:set-content` | branché |
| Skill — restaurer l'original | `remettre(nom)` → `skills:update` | branché |
| Skill — brouillon local | `setBrouillon` (état du hook) | branché |
| Skill — « Open folder » | aucune | la ligne reste (aperçu fait foi), la note répond « This app can't open a folder yet. » |
| Skill — compte des mises à jour | `skills:updates` | non branché : `annonceUpdates` rend `{}` |
| Skills — liens « Create a skill », « Updates », « Maintenance », « Sources », « Advanced » | écrans de l'aperçu non bâtis en réel | non dessinés (pas de liens dans l'entrée réelle) |
| Providers (tout geste) | `useProviders`, `useComptes`, `useWebchat` | non dessiné |
| Tools & extensions (clés, événements, hooks) | `useReglagesCles` (`hermes:outils-set`, `hermes:cle-set`), `useHooksMoteur` (`hermes:hook-ajouter`, `hermes:hook-retirer`), `useProviders.extensions` (`installAnything`, `removeExtension`) | non dessiné |
| System — Application, fil, Last startup, moteur, connexion, dossier de travail, diagnostic | `useDonneesTransition` (`updateAvailable`, `extUpdate`, `appRevision`, `engineGateway`) | non dessiné |

## 4. Points du menu et condition réelle

- **Skills** : aucun point.
- **Providers** : aucun point.
- **Tools & extensions** : non fourni (la condition prévue : `api.extensions.some(e => e.updateAvailable)`).
- **System** : point quand `donnees.updateAvailable` est vrai (mise à jour de l'application).

## 5. Changements des explorateurs (props / contexte)

- `explorateur-skills.tsx` : `SourceSkills` (liste, écran, modifiés, volumes, sujets, gestes de texte, `ouvrirDossier`, `reessayer`), `SOURCE_SKILLS` et `sourceSkillsDe(etat)` pour que la source voyage sous un symbole dans l'état de la bibliothèque ; `GrilleSkills` accepte `source?: SourceSkills` ; défaut = tables d'exemple (`SKILLS_INSTALLES`).
- `explorateur-providers.tsx` : même dispositif (`SOURCE_PROVIDERS`, `sourceProvidersDe`, `nombreModeles` par fournisseur) ; `OutilsGrilleProviders` reste `{ etat, porteVers, confirmer }` pour que `page.tsx` (démonstration) compile à l'identique.
- `donnees-ajouts.ts`, `donnees-providers.ts`, `donnees-comptes.ts` : ajouts seulement (`SkillApercu`, `skillsTous`, `compteModifies`, `Compte.id?`, `nombreModeles?`).
- `fil-moteur.tsx`, `fil-update.tsx`, `panneau-moteur.tsx` : fils réels acceptés (`FilMoteurReel`, `PhraseFil`), récit rejoué conservé par défaut.

## 6. Fichiers

Nouveaux :
- `src/components/settings/reel/ajouts/index.ts` — `useSourceAjouts`
- `src/components/settings/reel/ajouts/skills.tsx` — `useSourceSkills`, `GrilleSkillsReelle`, `versApercu`
- `src/components/settings/reel/ajouts/etat-source.ts` — `useEtatSource` (état partagé portant la source sous son symbole)
- `src/components/settings/reel/systeme/index.ts` — `useSourceSysteme`
- `docs/parametres-appariement/rapports/lot-4-ajouts-systeme.md` — ce rapport

Modifiés (bibliothèque) : `explorateur-skills.tsx`, `explorateur-providers.tsx`, `donnees-ajouts.ts`, `donnees-providers.ts`, `donnees-comptes.ts`, `fil-moteur.tsx`, `fil-update.tsx`, `panneau-moteur.tsx`.

## 7. Contrôles et chiffres

- `tsc --noEmit -p tsconfig.json` : aucune erreur sur les fichiers du lot 4. Erreurs restantes chez d'autres agents : voir la sortie au moment du lot (aucune sur `reel/ajouts`, `reel/systeme`, `parametres-apercu`).
- `eslint` sur les fichiers neufs : 0 erreur, 0 avertissement.
- `bun scripts/test-source-guards.ts` : 1 échec, hors lot — `M-8 … reel/application/stockage-reel.ts → storage:list` (agent « entrées de l'application »).
- `grep -n "SKILLS_INSTALLES\|objetsProviders\|COMPTES_EXEMPLES" -r src/components/settings/reel/` : vide.
- `git status --short` : seuls les fichiers du lot 4 sont ajoutés par moi ; les autres modifications sont celles des trois agents en parallèle.
- Non lancés : `tsc -p scripts/tsconfig.json`, `-p mini-services/hermes-chat/tsconfig.json`, `cliquet-crapper.py`, `test-outils-extensions.ts`, `test-hermes-reglages*.ts` (aucun fichier de `mini-services/` ni `scripts/` touché par ce lot), rendu serveur jetable (aucun écran réel branché à vérifier).

## 8. Ce que le vérificateur regarde en premier

1. `src/components/settings/reel/ajouts/index.ts` : la partielle rend `grilles.skills`, `moteurEteint`, `moteurArrete` ; `entrees` ne contient qu'une entrée Skills vide.
2. `src/components/settings/reel/ajouts/skills.tsx` : aucun composant recopié, tout vient de `@/app/parametres-apercu/explorateur-skills` ; la démonstration n'est pas touchée (source absente → tables d'exemple).
3. `src/components/settings/reel/systeme/index.ts` : trois fonctions seulement — rien n'est dessiné.
4. `grep SKILLS_INSTALLES|objetsProviders|COMPTES_EXEMPLES` dans `reel/` : vide.

## 9. Ce qui n'est pas fait

- **Providers réels** : la source (fournisseurs, clés, stratégie, adresse, test de clé, ajout/retrait, comptes, chats du web, pilotes du navigateur, upload, fiches) et la grille `GrilleProvidersReelle`. Blocage : types de `useComptes` (`ConnecteurCatalogue.nom/category`, `CompteHote.id/slug/etat/libelle`) et de `useWebchat` (clés `fork.webchat.*`) à relever avant d'écrire ; `EntreeCatalogue` de l'aperçu n'a pas `kind`.
- **Tools & extensions réels** : entrée de données (9 clés, notes MCP/Plugins, 3 renvois sans « Voice », titre-porte, écrans « Repositories & servers » et « Event hooks »), `etat` (écriture d'une clé, diff de la liste des extensions → `installAnything`/`removeExtension`, diff des hooks → `ajouter`/`retirer`), `cherchables`, `alerteDe`, `ecranDe`. Blocage : `LigneDonnee` n'admet pas `kind: "ajout"` ; il faut le type exact de la ligne d'ajout d'un écran de données (`LigneAjout` de `donnees-outils.ts`).
- **System réel** : entrée de données (carte Application avec révision et état de mise à jour, fil de mise à jour réel, Last startup), écrans, `surEnregistrement`. « What's new » / « Update history » et « Check failed » restent non dessinés (porte à bâtir) ; « Disconnect this gateway » et la phrase « Two programs work for you… » sont à ajouter à l'aperçu (lot 6).
- **Entrée Skills** : liens « Create a skill », « Updates », « Maintenance », « Sources », « Advanced » non dessinés ; `annonceUpdates` non branché.
- **Vérifications** : contrôles `scripts/tsconfig.json`, `mini-services`, `cliquet-crapper`, tests unitaires du périmètre et rendu serveur jetable non passés.
