# Maquette 5 — « Trois familles » (passe A, 07/12/2026)

Fichier à ouvrir : `../05-trois-familles.html` (double-clic ; pilule « Maquette · simulation » en bas à droite).
Arbre : `../../parametres-v7/ARBORESCENCE-PARAMETRES-v4.md` (+ section « Passe A »). Composants : `../../parametres-v7/COMPOSANTS.md`.

## Ce qu'elle montre

- **Le rail en trois familles** : Hermes seul en tête (le cœur) ; « Ajouts » = Skills, Connectors, Providers ; « Application » = Conversations, Modes, Appearance, General, Data & Privacy, System. 10 entrées, deux étiquettes.
- **Chaque entrée, chaque ligne, son vrai contrôle** (passe A) : interrupteur, segmenté, sélecteur, curseur, compteur ±, champ + bouton, liste, tableau.
- **Listes réelles** relevées par sonde sur la gateway de l'utilisatrice (07/12) : 53 skills en 10 catégories, 60 toolsets (30 affichés, 30 de messagerie / bureau / kanban repliés « hors de cette application »), 1 profil (`default`, glm-5.3-flash), 0 tâche, coffre local, 0 serveur MCP, 0 compte.
- **Deux voies, deux effets** : badge « au redémarrage » (config du moteur : auxiliaires, délégués, seuil, points de retour, fuseau, tout « Avancé ») ; « prochaine session » (paramètres experts, personnalité) ; « immédiat » (permissions, apprentissage).
- **Plis « Avancé » fermés** (8 plis, 34 clés expertes) : Model, Permissions, Automation, Engine, Skills, Connectors, Appearance, et les toolsets hors application.
- **Règle « pas de doublons »** visible : la carte Mémoire, le résumé et les presets sont décrits comme les fenêtres du moteur ; Permissions passe par `approvals.mode` (immédiat).

## Correspondance arbre → maquette (blocs produits inclus tels quels)

| Entrée | Contenu | Source |
|---|---|---|
| Hermes › Model | Modèle, Effort (bloc produit) + Coût des réponses + table des tarifs + Paramètres experts, Petits modèles auxiliaires, Agents délégués, Modèles de repli + Avancé | `modeles.html`, `tarifs`, lignes écrites |
| Hermes › Instructions | Instructions personnalisées (bloc produit) + Personnalité et ton, Règles du dossier | `hermes-instructions.html`, lignes écrites |
| Hermes › Memory & context | Mémoire (bloc produit) + Apprentissage automatique + Fenêtre du modèle, Résumé automatique (bloc produit) + Seuil du résumé + Mémoire propre au projet (à venir) | `hermes-memoire.html`, `hermes-conversations-longues.html` |
| Hermes › Capabilities | Recherche web, Analyse d'images (lignes produit) + 30 toolsets réels en 5 groupes + 30 toolsets hors application (pli) | `outils-savoir-faire-web/images`, sonde |
| Hermes › Permissions, Automation, Profiles, Engine | lignes écrites (demandes du moteur, règles, points de retour, coffre, tâches, objectifs, fuseau, profils, import, version, connexion, étapes, diagnostic) + Avancé | lignes écrites |
| Ajouts › Skills | Liste réelle (53) + Découvrir, Créer, Mises à jour, Maintenance, Sources + Avancé | sonde, lignes écrites |
| Ajouts › Connectors | Ajouter un outil + Dépôts & serveurs ajoutés (blocs produit) + Appliquer sans redémarrer, Hooks + Avancé | `outils-ajout`, `outils-depots` |
| Ajouts › Providers | Fournisseurs, Services, Chats IA du web (blocs produit) + Connexions par compte, Modèles sur cette machine, Appliquer sans redémarrer | `comptes`, `cles`, `chatsweb` |
| Conversations | Barre d'envoi (5 lignes), Voix, Voix de lecture, Mot de réveil (à venir), Longs collages, Commandes « / », Envoi pendant un tour, Question en marge, Tâche en arrière-plan, Modèles favoris, Bibliothèque, Vos profils, Dossier de travail, Ordre, Dossier des premières conversations, Archivage, Éphémères, Documents générés, Statistiques | `outils-savoir-faire-voix`, `prompts`, `profils`, `interface-b` |
| Modes | Bloc produit (le mode de démarrage y vit) | `modes.html` |
| Appearance | Thème, Largeur (bloc produit), Police et taille, Jauge, Raisonnement (bloc produit), Heure des messages, Animations, Contraste, Barre latérale + Avancé | `interface-a`, `interface-c` |
| General, Data & Privacy, System | lignes écrites ; Stockage, carte « L'application », Dernier démarrage (blocs produit) | `stockage`, `systeme`, `systeme-demarrage` |

## Mesures (navigateur headless dédié, 1440 × 900, sombre)

`Maj` présent ; 10/10 entrées affichent leur section et seulement elle ; aucun débordement horizontal ; aucune ligne
sans contrôle ; 167 éléments de réglage — Hermes 84 · Skills 9 · Connectors 9 · Providers 6 · Conversations 22 ·
Modes 11 · Appearance 10 · General 8 · Data & Privacy 5 · System 3. Équilibre `<div>` et `<details>` vérifié par
section sur le corps assemblé. Regards : Model ouvert, Capabilities ouvert, Conversations, Skills.
Défaut trouvé et corrigé pendant la passe : descriptions de toolsets en anglais (langue du moteur) → une ligne
française par outil. Les maquettes 01-04 ré-assemblées sont identiques au bit.

## Ce qui reste (passes B et C)

Passe B : les écrans derrière les boutons (36, voir `FEATURES-MANQUANTES-v2.md` §D). Passe C : les 7 états
(vide, en attente, moteur éteint, premier démarrage, erreur, recherche, mobile). Non vérifié ici : largeurs autres
que 1440 × 900, scénarios de mise à jour (mêmes blocs que la 01).

## Passe B — les 29 écrans (07/12/2026)

Principe : un bouton ouvre son écran SUR PLACE, juste sous sa ligne, dans son pli ; un seul écran ouvert à la fois ;
jamais de modale. Chaque écran a un titre, un contenu réaliste et un pied d'actions. Les états vides et erreurs
généraux viennent en passe C ; certains vides réels sont déjà montrés (coffre, hooks, objectifs, liens publics).

Lot 1 — Hermes (14)

| Bouton | Écran |
|---|---|
| Paramètres experts · Réglages | Température (curseur), Plafond de réponse (±), Graine ; Réinitialiser · Enregistrer (prochaine session) |
| Petits modèles auxiliaires · Choisir | 5 tâches (titre, résumé, vision, revue, curateur), un sélecteur de modèle chacune ; au redémarrage |
| Agents délégués · Réglages | Modèle des agents, parallelèle (± 1–10), niveaux (± 1–3), délai par agent, approbation automatique |
| Personnalité et ton · Modifier | Éditeur SOUL.md (zone + compteur), Réinitialiser à l'origine, Enregistrer |
| Règles du dossier · Choisir un dossier | Dossier de travail (champ + Parcourir), AGENTS.md absent · Créer le fichier |
| Règles et blocs · Règles | Toujours autoriser / toujours refuser (listes + ajout), sites bloqués, secrets masqués |
| Points de retour · Détails | Interrupteur, dernières sauvegardes (restaurer), conservation (jours, nombre), créer maintenant |
| Connexions enregistrées · Ouvrir | Sources (coffre local déverrouillé ; 1Password, Bitwarden non installés), identifiants vides, verrouiller |
| Tâches planifiées · Gérer | Une tâche (interrupteur, historique), formulaire Nouvelle tâche (nom, quand, consigne) |
| Objectifs et rappels · Nouveau | Aucun objectif ; formulaire (objectif, limite de tours, rappel) |
| Autres Hermes · Gérer | Liste (default · en service), Créer / Cloner / Renommer / Supprimer |
| Emporter ou restaurer · Importer / Exporter | Exporter le profil, restaurer une archive, sessions d'autres agents (Codex trouvé, Claude Code aucun) |
| Étapes du moteur · Ouvrir | Filtre (Tout / Outils / Erreurs), journal (heure, type, texte), Copier, Partager pour diagnostic |
| Modèles de repli · Choisir | Liste ordonnée (1 · glm-5.4), ajout, portée toutes les tâches / par tâche |

Mesuré : 14 écrans, cachés au départ, chacun sous sa ligne et dans son pli, ouverture et fermeture, exclusivité dans le pli, aucun débordement.
Défaut trouvé et corrigé pendant le lot : les plis tiennent sur une ligne du corps, une découpe « fin de ligne » avait sorti les 14 écrans des plis — découpe par balises équilibrées désormais.

Lot 2 — Ajouts (15)

| Entrée · bouton | Écran |
|---|---|
| Skills · Installés — Détails | Recherche + catégorie, 8 skills sur 53 avec interrupteur, « Suivants » |
| Skills · Découvrir — Parcourir | Recherche locale, 4 fiches du catalogue (source, confiance, Installer), page 1 / 3, note de contrôle de sécurité |
| Skills · Créer — Nouveau | Source (conversation, dossier, page), description, nom ; « Créer le skill » |
| Skills · Mises à jour — Vérifier | 1 mise à jour disponible (github 2.3 → 2.4), tout mettre à jour, revenir |
| Skills · Maintenance — Régler | Fréquence, périmé après, archiver après, sauvegarde avant, exécuter maintenant |
| Skills · Sources — Gérer | Dossier du profil, catalogue officiel, ajout |
| Connectors · Clé d'un serveur — Renseigner | Serveur, clé masquée, coller, vérifier |
| Connectors · Options (⋯ d'un connecteur) | webchat-pilot : version épinglée, vérifier, mettre à jour, retirer |
| Connectors · Hooks d'événements — Gérer | Vide + création |
| Providers · Connexions par compte — Ajouter | Google, GitHub, Nous (gratuit) : Connecter ; note sur le mot de passe |
| Providers · Modèles sur cette machine — Ajouter | Runtime llama.cpp du moteur (installer ≈ 200 Mo) ; serveur local (adresse) |

Lot 3 — Application (4)

| Entrée · bouton | Écran |
|---|---|
| Conversations · Modèles favoris — Choisir | 6 modèles, épinglés (3) ou à épingler |
| Conversations · Statistiques — Détails | Barres sur 7 jours, sessions, messages, coût |
| General · Raccourcis clavier — Voir | Ctrl+, · Ctrl+K · Ctrl+Maj+O · Échap |
| Data & Privacy · Liens publics — Gérer | Vide : un lien se crée depuis l'en-tête |

Mesure d'ensemble : 29 écrans, tous cachés au départ, dans leur section, ouverture et fermeture, aucun débordement ; aucun écran sans titre.
Défaut corrigé pendant les lots 2 et 3 : le bouton primaire « Parcourir » perdait son texte à l'ouverture (règle de couleur d'accent appliquée aux boutons primaires) — limitée aux boutons discrets.

## Files

`body.html` est **généré** (ne pas l'éditer à la main) : `gen-body.py` (même dossier) lit `sonde-donnees.json`, le
relevé de `sonde.py` (lecture seule sur la gateway : skills, toolsets, profils, tâches, coffre, comptes, modèles) ;
puis `gen-ecrans.py` insère les écrans secondaires (passe B) sous leur ligne.
`stance.css` (étiquettes de famille, plis, plis « Avancé », lignes compactes, statistiques), `stance.js`
(cartes de mise à jour, liens transversaux, recherche qui ouvre le pli).
Assemblage : `python ../assembler.py 05` puis, après un changement de listes réelles, `python sonde.py` puis `python gen-body.py`.
