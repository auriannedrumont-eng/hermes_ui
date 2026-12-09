# Ce qui manque — inventaire mesuré (07/12/2026)

Sources : registre des features de l'app (`docs/ROADMAP_FRONT.md`, 32 F-xx ; `docs/ETAT.md`), contrat du moteur
(`hermes-agent/apps/shared/src/gateway-contract.openrpc.json`, 264 méthodes, 15 requêtes serveur→client), code de
l'app (`src/hooks`, `src/components`, `mini-services/hermes-chat/handlers`), maquette 05 (`design/parametres-v6/05-trois-familles.html`).

## A. Features qui manquent

### Priorité 1 — sans elles, le menu promet ce que l'app ne fait pas

| N° | Feature | Preuve de l'absence | Surface moteur | Maison proposée |
|---|---|---|---|---|
| 1 | **Répondre au moteur dans le fil** : approuver ou refuser une commande dangereuse ; répondre à une question (1 à 5) ; donner un mot de passe sudo, un secret, un code de coffre | 0 occurrence de `server_requests` / `approval` / `clarify` dans `hermes-connector.ts`, `turn-runner.ts` ; aucun composant d'approbation dans `src/` | requêtes `approval`, `clarify`, `sudo`, `secret`, `vault.*` ; `client.capabilities {server_requests:true}` ; `approval.respond`, `request.answer`, `clarify.lock` | Permissions (et le fil de chat) |
| 2 | **Dossier de travail de la conversation** : la session du moteur tourne dans le dossier du moteur (`cwd = hermes-agent`), jamais dans un dossier à l'utilisateur ; un `AGENTS.md` de projet ne se charge donc jamais, le terminal part du mauvais endroit | `hermes-connector.ts` l. 160 : `cwd = resolveAgentDir() ?? process.cwd()` ; `config.show` → Working Dir `F:\hermes_web\hermes-agent` | `session.cwd.set`, `projects.add_folder`, `session.workspace.move`, `project.facts` | Conversations › Projects & folders ; Hermes › Règles du dossier |
| 3 | **Premier démarrage guidé** : choisir un fournisseur, poser sa clé, tester — aujourd'hui seulement une mention « .env vide » sur l'écran Système | registre : rien ; skill hermes-web : « ne jamais combler automatiquement » | `onboarding.start/state/set_run/skip`, `setup.runtime_check/status`, `model.save_key`, `reload.env` | Ajouts › Providers (accueil de l'entrée quand rien n'est configuré) |
| 4 | **Appliquer sans redémarrer** : une clé ou un serveur MCP ajouté s'applique tout de suite | le pied du volet dit « pris en compte au prochain redémarrage » pour tout | `reload.env`, `reload.mcp` | Providers, Connectors : bouton « Appliquer maintenant » ; le badge « au redémarrage » ne reste que pour la config (auxiliary, delegation, curator, checkpoints, skills) |
| 5 | **Débloquer « Image » et « Agent »** dans la barre d'envoi (verrouillés « nécessite la gateway » ; la gateway est réelle depuis) | F-09 « Partiel » au registre | toolsets `vision`, `image_gen`, `delegation` ; `tools.configure` | Capabilities ; Barre d'envoi |

### Priorité 2 — existantes au moteur, utiles, sans écran dans l'app

| N° | Feature | Surface moteur | Maison proposée |
|---|---|---|---|
| 6 | Longs collages réduits en une ligne (préférence de collage) | `clipboard.paste`, `paste.collapse` ; `config.get` « paste preferences » | Conversations › Barre d'envoi |
| 7 | Statistiques d'usage : sessions et messages par jour, coût sur 7 / 30 jours | `insights.get`, `usage.bars` | Conversations › Historique (ou une carte Usage) |
| 8 | Envoyer les étapes du moteur pour diagnostic | `diagnostics.share_nous` | Engine › Étapes du moteur, derrière le réglage Partage de données |
| 9 | Compte Nous (gratuit) comme fournisseur | `free_tier.*`, `onboarding.*`, `/login` | Providers › Connexions par compte (optionnel : tu utilises tes propres clés) |
| 10 | Mot de réveil (« OK Hermes ») | `wake.*` (6 méthodes) ; micro en continu | Conversations › Voix — lourd, à décider (P3) |
| 11 | Processus en arrière-plan lancés par Hermes | `process.list/kill/stop`, `subagent.roster` | pas un réglage : la vue « qui travaille » du chat |
| 12 | Question en marge (/btw), agent d'arrière-plan (/background) | `prompt.btw`, `prompt.background` | features de chat, hors menu |
| 13 | Parcours d'apprentissage (« journey ») | `learning.frames/detail/edit/delete` | à comprendre avant de placer (Memory & context ?) |

Hors périmètre confirmé (Bot Mode, salles, mascottes, Bot Screen, aperçu du bureau, handoff, relais bots).

### Priorité 3 — réglages de l'application elle-même, absents de l'arbre

| N° | Feature | Maison proposée |
|---|---|---|
| 14 | Exporter / réinitialiser les préférences de l'application (27 clés au registre) | System (ou Data & Privacy) |
| 15 | Réduire les animations | Appearance |

## B. Ce qu'il manque à designer (les écrans derrière les boutons de la maquette 05)

« Existe » = déjà dans l'app, à reprendre du DOM vivant ; « nouveau » = à dessiner.

- **Hermes (15 écrans)** — Paramètres experts (existe : pliage Expert du sélecteur) · Petits modèles auxiliaires (nouveau : une ligne par tâche) · Agents délégués (nouveau : limites) · Personnalité (nouveau : éditeur SOUL.md, réinitialiser) · Règles du dossier (nouveau : choix du dossier, création/édition d'AGENTS.md) · Règles et blocs (nouveau : commandes autorisées/refusées, sites, secrets) · Points de retour (nouveau : liste, restaurer, limites) · Connexions enregistrées (nouveau : liste, ajouter, verrouiller, carte de code) · Tâches planifiées (nouveau : liste, créer, pause, historique) · Objectifs et rappels (nouveau : formulaire, en cours) · Autres Hermes (nouveau : liste, créer/cloner, basculer, renommer, supprimer) · Emporter ou restaurer (nouveau : archive ; liste des sessions Claude Code / Codex avec aperçu) · Version du moteur (existe : carte moteur v0.4.0 — vérifier, installer, retour arrière, carnet de bord) · Connexion (existe : écran Système) · Étapes du moteur (existe en partie : carnet de bord ; nouveau : visionneuse complète + partage).
- **Skills (6)** — liste complète avec activer/désactiver et recherche locale (nouveau) · catalogue (nouveau, browse + filtre local) · installer avec contrôle de sécurité (nouveau) · créer depuis un dossier, une page ou la conversation (nouveau) · mises à jour (nouveau) · sources (nouveau).
- **Connectors (4 nouveaux + 2 existants)** — ajouter (existe : add-anything) · liste (existe : extensions-section) · options, version épinglée (nouveau) · carte de connexion OAuth en cours (nouveau : `connection.request/update`) · clé d'API d'un serveur (nouveau) · statut et test (nouveau).
- **Providers (2 nouveaux + 3 existants)** — fournisseurs (existe : carte, test réel) · clés de services (existe) · chats web (existe) · comptes OAuth (nouveau) · modèles locaux (nouveau : adresse d'un serveur LM Studio / Ollama / llama.cpp).
- **Conversations (3 nouveaux + 4 existants)** — barre d'envoi (nouveau : contrôles réels) · favoris (nouveau : sélecteur) · documents générés (nouveau : 2 interrupteurs) · bibliothèque, presets, dossier par défaut, ordre (existent).
- **Appearance (2 nouveaux + 4 existants)** — police et taille, heure des messages.
- **General (3 nouveaux)** — notifications (détail), raccourcis (liste), démarrage.
- **Data & Privacy (1 nouveau + 3 existants)** — partage de données (nouveau) · stockage, export/suppression, liens publics (existent).
- **System, Modes (0)** — existent en entier.

Total : 33 écrans secondaires à dessiner, 16 écrans existants à reprendre.

**États transversaux (7)** : liste vide (une action, en icône) · « en attente — appliqué au redémarrage » (badge + pied du volet) · moteur éteint (ce que montrent Hermes et Ajouts quand la gateway ne répond pas) · premier démarrage (rien de configuré) · erreur (clé refusée : point sur l'entrée) · recherche (filtre + plis ouverts) · mobile < 1100 px (rail horizontal sans étiquettes).

## C. Plan proposé en trois passes

- **Passe A — chaque ligne a son vrai contenu** : ajouter à la maquette les features 1 à 9 retenues, les listes réelles (60 skills, fournisseurs de la sonde, 0 tâche, coffre local), les contrôles réels de chaque ligne. Livrable : la maquette complète en lignes.
- **Passe B — chaque bouton ouvre un écran** : les 33 écrans secondaires, dans l'ordre Hermes (12 nouveaux) → Ajouts (12) → Application (9) ; les 16 existants repris du DOM vivant. Chaque écran vit dans la même page (pli ou carte), pas de nouvelle page.
- **Passe C — les 7 états**.
- Ensuite seulement : l'amélioration du design.
