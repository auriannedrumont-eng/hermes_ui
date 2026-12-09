"""Générateur du corps de la maquette 05 — passe A (07/12/2026).
Les toolsets et les catégories de skills viennent de la sonde (passe-a-donnees.json) ;
le reste est rédigé à la main. Écrit 05-trois-familles/body.html."""
import json, pathlib, html

V6 = pathlib.Path(r"F:/hermes_web/design/parametres-v6")
D = json.load(open(r"F:/hermes_web/design/parametres-v6/05-trois-familles/sonde-donnees.json", encoding="utf-8"))
OUT = V6 / "05-trois-familles" / "body.html"

def esc(s): return html.escape(s, quote=True)
def sw(on, label): return f'<button class="switch" role="switch" aria-checked="{"true" if on else "false"}" aria-label="{esc(label)}"></button>'
def seg(opts, on, label):
    return '<div class="seg" role="group" aria-label="%s">%s</div>' % (esc(label), "".join(
        f'<button type="button"{" class=\"on\"" if i == on else ""}>{esc(o)}</button>' for i, o in enumerate(opts)))
def sel(opts, label):
    return '<span class="select"><select aria-label="%s">%s</select></span>' % (esc(label), "".join(f"<option>{esc(o)}</option>" for o in opts))
def btn(t, cls="btn-quiet"): return f'<button class="btn {cls}" type="button">{esc(t)}</button>'
def pil(kind, t): return f'<span class="pastille {kind}"><i></i>{esc(t)}</span>'
RESTART = pil("warn", "au redémarrage"); SESSION = pil("off", "prochaine session"); NOW = pil("ok", "immédiat"); AVENIR = pil("off", "à venir")
def stepper(v, unit, lo, hi): return f'<span class="stepper" data-min="{lo}" data-max="{hi}" data-unite=" {esc(unit)}"><button type="button" aria-label="moins">−</button><span class="v">{esc(str(v))}</span><button type="button" aria-label="plus">+</button></span>'
def slider(v, lo, hi, label): return f'<input class="slider" type="range" min="{lo}" max="{hi}" value="{v}" aria-label="{esc(label)}" style="--p:{(v-lo)/(hi-lo)*100:.0f}%">'
def row(i, label, desc, ctl, top=False):
    return f'<div class="row" data-reglage="{i}"{" style=\"padding-top:4px\"" if top else ""}><div class="lbl"><b>{label}</b><span>{desc}</span></div><div class="ctl">{ctl}</div></div>'
def sub(t): return f'<h2 class="bloc-titre sous-titre">{t}</h2>'
def fold(title, state, inner, is_open=False, cls="fold-hermes"):
    return f'<details class="fold {cls}"{" open" if is_open else ""}><summary>{title}<span class="sp"></span><span class="val-fold">{state}</span></summary>{inner}</details>'
def av(lines):  # pli « Avancé » fermé, lignes compactes
    inner = "".join(f'<div class="row row-mini" data-reglage="{i}"><div class="lbl"><b>{l}</b><span>{d}</span></div><div class="ctl"><span class="pastille off"><i></i>{esc(v)}</span>{RESTART}</div></div>' for i, l, d, v in lines)
    return fold("Avancé", f"{len(lines)} réglage{'s' if len(lines) > 1 else ''} expert{'s' if len(lines) > 1 else ''}", inner, cls="fold avance")
def include(name): return f"<!--@include commun/blocs/{name}.html-->"
def head(t, a): return f'<h1 class="titre">{t}</h1><p class="ficelle accroche">{a}</p>'
def datah(name, small, right): return f'<div class="data-h">{name}<small>{small}</small><span class="sp"></span>{right}</div>'

# ---------- toolsets réels (sonde) ----------
TS = {t["name"]: t for t in D["toolsets.list"]["toolsets"]}
FR_DESC = {"web": "2 outils — chercher sur le web et lire une page", "search": "1 outil — chercher sur le web, sans lire les pages", "x_search": "1 outil — chercher des messages sur X (Twitter)",
      "session_search": "1 outil — retrouver ce qui a été dit dans les conversations passées", "vision": "1 outil — analyser les images jointes", "image_gen": "1 outil — générer des images",
      "video": "1 outil — analyser des vidéos", "video_gen": "3 outils — générer et monter des vidéos", "tts": "1 outil — lire un texte à voix haute",
      "browser": "4 outils — piloter un navigateur", "browser-cdp": "2 outils — piloter un navigateur déjà ouvert", "browser-use": "1 outil — piloter un navigateur dans le cloud",
      "computer_use": "1 outil — piloter l'écran, la souris et le clavier", "terminal": "2 outils — lancer des commandes et suivre leurs processus", "file": "4 outils — lire, écrire, corriger, chercher des fichiers",
      "code_execution": "1 outil — exécuter du code Python", "coding": "23 outils — codage : fichiers, terminal, recherche, documentation", "debugging": "8 outils — diagnostiquer et réparer", "safe": "4 outils — sans terminal",
      "skills": "3 outils — lire, consulter et gérer les skills", "memory": "1 outil — la mémoire d'une conversation à l'autre", "todo": "1 outil — listes de tâches d'un travail en plusieurs étapes",
      "cronjob": "1 outil — tâches planifiées", "delegation": "1 outil — déléguer à des agents", "clarify": "1 outil — poser une question avant d'agir", "connections": "1 outil — connecteurs et comptes",
      "project": "1 outil — projets du moteur", "context_engine": "0 outil — moteur de contexte (aucun actif)", "catalog": "1 outil — catalogue du bureau", "onboarding": "1 outil — premier démarrage du bureau"}
def tsrow(name, label, desc=""):
    t = TS[name]; on = bool(t.get("enabled"))
    return row(f"toolset-{name}", label, FR_DESC.get(name, f"{t.get('tool_count', 0)} outils"), sw(on, label))
GROUPS = [
    ("Recherche et lecture", ["web", "search", "x_search", "session_search"]),
    ("Images, vidéo, son", ["vision", "image_gen", "video", "video_gen", "tts"]),
    ("Navigateur et ordinateur", ["browser", "browser-cdp", "browser-use", "computer_use"]),
    ("Fichiers et code", ["terminal", "file", "code_execution", "coding", "debugging", "safe"]),
    ("Organisation du travail", ["skills", "memory", "todo", "cronjob", "delegation", "clarify", "connections", "project", "context_engine", "catalog", "onboarding"]),
]
FR = {"web": "Recherche web et lecture des pages", "search": "Recherche web seule", "x_search": "Recherche sur X (Twitter)", "session_search": "Recherche dans les conversations passées",
      "vision": "Analyse d'images", "image_gen": "Génération d'images", "video": "Analyse de vidéos", "video_gen": "Génération de vidéos", "tts": "Lecture à voix haute",
      "browser": "Navigateur", "browser-cdp": "Navigateur (connexion directe)", "browser-use": "Navigateur (cloud)", "computer_use": "Pilotage de l'ordinateur",
      "terminal": "Terminal", "file": "Fichiers — lire, écrire, corriger", "code_execution": "Exécution de code Python", "coding": "Boîte à outils de codage", "debugging": "Dépannage", "safe": "Boîte à outils sans terminal",
      "skills": "Gestion des skills", "memory": "Mémoire", "todo": "Listes de tâches", "cronjob": "Tâches planifiées", "delegation": "Agents délégués", "clarify": "Questions de clarification",
      "connections": "Connecteurs", "project": "Projets du moteur", "context_engine": "Moteur de contexte", "catalog": "Catalogue (bureau)", "onboarding": "Premier démarrage (bureau)"}
shown = {n for _, ns in GROUPS for n in ns}
hidden = sorted(set(TS) - shown)
cap_inner = include("outils-savoir-faire-web") + include("outils-savoir-faire-images") + sub("Tous les outils du moteur — appliqués à la prochaine conversation")
for g, names in GROUPS:
    cap_inner += f'<h3 class="groupe-titre">{g}</h3>' + "".join(tsrow(n, FR[n]) for n in names if n in TS)
cap_inner += fold("Outils hors de cette application", f"{len(hidden)} — messageries, bureau, kanban, bots",
                  '<p class="ficelle" style="padding:4px 0 8px">' + esc(", ".join(hidden)) + "</p>", cls="fold avance")

# ---------- skills réels (sonde) ----------
SK = D["skills.manage"]["skills"]
n_sk = sum(len(v) for v in SK.values())
sk_list = '<div class="data" style="margin-top:8px">' + "".join(
    datah(esc(k), f"{len(v)} skill{'s' if len(v) > 1 else ''} · " + esc(", ".join(v[:3]) + ("…" if len(v) > 3 else "")), pil("ok", "actives")) for k, v in SK.items()) + "</div>"

P = D["profiles.list"]["profiles"][0]
ON_N = sum(1 for _, ns in GROUPS for n in ns if n in TS and TS[n].get("enabled"))

parts = []
# ================= RAIL =================
parts.append('''<!-- Maquette 5 — « Trois familles », passe A (07/12/2026) : chaque entrée, chaque ligne, son vrai contrôle.
     Listes réelles relevées par sonde (53 skills, 60 toolsets, 1 profil, 0 tâche, coffre local). -->
<nav class="rail" aria-label="Sections des paramètres">
  <div class="rail-head">
    <span class="rail-logo"><svg class="ic" viewBox="0 0 24 24" style="width:14px;height:14px"><path d="M12 3v3"/><path d="M12 18v3"/><path d="M10.5 6.5 12 3l1.5 3.5"/><path d="M12 3a9 9 0 1 0 9 9"/><path d="m17 11 2-2 2 2"/><path d="M19 9v6"/></svg></span>
    <b>Paramètres</b>
  </div>
  <label class="rail-search">
    <svg class="ic" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
    <input data-recherche placeholder="Rechercher un réglage" aria-label="Rechercher un réglage" autocomplete="off">
  </label>
  <div class="rail-list">
    <button class="rn on" data-goto="hermes"><svg class="ic" viewBox="0 0 24 24"><path d="M12 3v3"/><path d="M12 18v3"/><path d="M10.5 6.5 12 3l1.5 3.5"/><path d="M12 3a9 9 0 1 0 9 9"/><path d="m17 11 2-2 2 2"/><path d="M19 9v6"/></svg><span>Hermes</span></button>
    <div class="rail-grp">Ajouts</div>
    <button class="rn" data-goto="skills"><svg class="ic" viewBox="0 0 24 24"><path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/></svg><span>Skills</span><span class="end"><i class="dot ok" title="53 installés"></i></span></button>
    <button class="rn" data-goto="connectors"><svg class="ic" viewBox="0 0 24 24"><path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/></svg><span>Connectors</span></button>
    <button class="rn" data-goto="providers"><svg class="ic" viewBox="0 0 24 24"><path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/></svg><span>Providers</span><span class="end"><i class="dot err" title="Une clé est refusée"></i></span></button>
    <div class="rail-grp">Application</div>
    <button class="rn" data-goto="conversations"><svg class="ic" viewBox="0 0 24 24"><path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"/><path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"/></svg><span>Conversations</span></button>
    <button class="rn" data-goto="modes"><svg class="ic" viewBox="0 0 24 24"><path d="M16 3h5v5"/><path d="M8 3H3v5"/><path d="M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3"/><path d="m15 9 6-6"/></svg><span>Modes</span></button>
    <button class="rn" data-goto="appearance"><svg class="ic" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/></svg><span>Appearance</span></button>
    <button class="rn" data-goto="general"><svg class="ic" viewBox="0 0 24 24"><line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/></svg><span>General</span></button>
    <button class="rn" data-goto="data"><svg class="ic" viewBox="0 0 24 24"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg><span>Data &amp; Privacy</span></button>
    <button class="rn" data-goto="system"><svg class="ic" viewBox="0 0 24 24"><path d="M20 7h-9"/><path d="M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/></svg><span>System</span><span class="end" data-end-maj><i class="dot" data-dot-systeme></i></span></button>
  </div>
</nav>
<div class="pane-wrap">
  <div class="pane">
''')

# ================= HERMES =================
H = ['<section data-pane="hermes" data-famille="hermes">', head("Hermes", "Ce qui est propre au moteur, tel qu'il est livré. Les clés, les skills et les raccordements vivent dans « Ajouts ».")]
# Model
m = include("modeles")
m += row("usage-pricing", "Coût des réponses", "Le tarif de chaque modèle, et le coût affiché sous chaque réponse.", pil("ok", "2 modèles tarifiés") + sw(True, "Afficher le coût sous chaque réponse"))
m += include("modeles-tarifs")
m += row("advanced-parameters", "Paramètres experts", "Température, plafond de réponse, graine — transmis au moteur à la nouvelle conversation.", pil("off", "par défaut") + SESSION + btn("Réglages"))
m += row("auxiliary-models", "Petits modèles auxiliaires", "Les modèles du titre, du résumé, de la vision, de la revue et du curateur.", RESTART + btn("Choisir"))
m += row("subagents", "Agents délégués", "Jusqu'à 10 agents en parallèle, un seul niveau sous Hermes ; leur modèle se règle ici.", stepper(10, "agents", 1, 10) + RESTART + btn("Réglages"))
m += row("fallback-models", "Modèles de repli", "Si un fournisseur refuse, essayer le suivant — dans l'ordre de la liste.", pil("off", "aucun") + RESTART + btn("Choisir"))
m += av([("fast-mode", "Mode rapide", "Palier de service des modèles qui le proposent.", "désactivé"), ("reasoning-overrides", "Effort de raisonnement par modèle", "Un effort propre à certains modèles.", "selon le modèle"),
         ("text-verbosity", "Verbosité du texte", "Réponses courtes ou détaillées.", "normale"), ("daybreak", "Daybreak", "Modèles du catalogue Codex.", "désactivé"), ("prompt-caching", "Cache de prompt", "Durée de vie du cache (Anthropic).", "par défaut"),
         ("openrouter-options", "Options OpenRouter", "Cache des réponses, score minimum de codage.", "par défaut"), ("provider-routing", "Routage par fournisseur", "Répartition entre plusieurs clés d'un même fournisseur.", "par défaut"),
         ("model-catalog", "Catalogue de modèles", "Source et corrections du catalogue.", "par défaut"), ("pool-strategies", "Stratégies de pool de clés", "Ordre et retrait des clés d'un pool.", "par défaut")])
H.append(fold("Model", "glm-5.4 · effort moyen · coût affiché", m, is_open=True))
# Instructions
i = include("hermes-instructions")
i += row("personality-style", "Personnalité et ton", "Le fichier qui décrit comment Hermes parle — le sien, dans ton dossier.", pil("off", "d'origine") + SESSION + btn("Modifier"))
i += row("project-instructions", "Règles du dossier", "Un fichier AGENTS.md dans le dossier de travail : les règles de ce projet. Nécessite un dossier de travail (Conversations).", pil("off", "aucun dossier") + btn("Choisir un dossier"))
H.append(fold("Instructions", "personnalisées · inactives · ton d'origine", i))
# Memory & context
mc = include("hermes-memoire")
mc += row("auto-learn", "Apprentissage automatique", "Hermes retient lui-même, dans sa mémoire, ce qui compte d'une conversation à l'autre.", pil("ok", "activé") + sw(True, "Apprentissage automatique") + NOW)
mc += include("hermes-conversations-longues")
mc += row("summary-threshold", "Seuil du résumé", "Niveau de remplissage à partir duquel Hermes résume la conversation.", slider(80, 50, 95, "Seuil du résumé") + '<span class="mono" style="font-size:12.5px;font-weight:600">80 %</span>' + RESTART)
mc += row("project-memory", "Mémoire propre au projet", "Une mémoire par dossier de travail, isolée des autres.", AVENIR)
H.append(fold("Memory &amp; context", "mémoire vide · résumé à 80 % · apprentissage", mc))
# Capabilities
H.append(fold("Capabilities", f"{ON_N} outils du moteur activés sur {len(shown)}", cap_inner))
# Permissions
p = row("approval-mode", "Permissions d'actions", "Demander : chaque commande sensible demande confirmation dans la conversation. Auto : approbation automatique, remise sur « Demander » à chaque session.", seg(["Demander", "Auto"], 0, "Permissions d'actions") + NOW)
p += row("engine-requests", "Demandes du moteur dans le fil", "Approuver une commande, répondre à une question, donner un mot de passe ou un code : Hermes demande dans la conversation.", pil("ok", "4 formes") + sw(True, "Demandes du moteur"))
p += row("rules-blocklist", "Règles et blocs", "Commandes toujours autorisées ou refusées, sites bloqués, secrets masqués dans les réponses.", pil("off", "par défaut") + btn("Règles"))
p += row("checkpoints", "Points de retour", "Une sauvegarde du dossier avant une opération risquée, et le retour en arrière.", pil("off", "désactivés") + sw(False, "Points de retour") + RESTART + btn("Détails"))
p += row("saved-logins", "Connexions enregistrées", "Le coffre où Hermes range vos identifiants. Aucun mot de passe ne s'affiche.", pil("ok", "coffre local · 0 identifiant") + btn("Ouvrir"))
p += av([("smart-policy", "Politique « smart »", "Ce que Hermes fait seul en mode smart.", "par défaut"), ("denial-breaker", "Coupure après refus", "Nombre de refus avant d'arrêter d'insister.", "par défaut"),
         ("mcp-reload-confirm", "Confirmation de rechargement MCP", "Demander avant de recharger un serveur.", "activé"), ("destructive-slash-confirm", "Confirmation des commandes destructives", "Demander avant une commande qui efface.", "activé")])
H.append(fold("Permissions", "demander à chaque fois · 4 formes de demandes", p))
# Automation
a = row("scheduled-jobs", "Tâches planifiées", "Ce qu'Hermes refait tout seul, à heure fixe.", pil("off", "0 tâche") + btn("Gérer"))
a += row("loops-heartbeats", "Objectifs et rappels", "Un objectif qu'Hermes poursuit d'un tour à l'autre ; un rappel quand la conversation se tait.", pil("off", "aucun") + btn("Nouveau"))
a += row("timezone", "Fuseau horaire", "L'heure des tâches planifiées et des journaux.", sel(["Europe/Paris", "UTC", "Autre…"], "Fuseau horaire") + RESTART)
a += av([("cron-catch-up", "Rattrapage des tâches manquées", "Rattraper une tâche sautée pendant un arrêt.", "par défaut"), ("cron-model", "Modèle des tâches", "Le modèle qui exécute les tâches, s'il diffère.", "le modèle principal"),
         ("cron-preflight", "Vérification avant exécution", "Conditions à vérifier avant de lancer une tâche.", "par défaut")])
H.append(fold("Automation", "0 tâche · aucun objectif · Europe/Paris", a))
# Profiles
pr = row("agent-profiles", "Autres Hermes", "Des instances isolées : leurs réglages, leurs skills, leur mémoire, leurs conversations.", pil("ok", f"1 profil · {P['name']}") + btn("Gérer"))
pr += row("import-export", "Emporter ou restaurer", "Une archive du profil ; ou des sessions de Claude Code et Codex à reprendre ici.", btn("Importer") + btn("Exporter"))
H.append(fold("Profiles", f"1 profil · {P['name']} · {P['model']}", pr))
# Engine
e = row("version-updates", "Version du moteur", "La version installée, la mise à jour, le retour à la version d'avant.", pil("ok", "à jour") + btn("Vérifier"))
e += row("connection", "Connexion au moteur", "L'adresse où l'application trouve Hermes. Le contrôle se fait à chaque démarrage.", pil("ok", "connecté · 127.0.0.1:9140") + btn("Adresse"))
e += row("logs", "Étapes du moteur", "Ce que le moteur a fait, dans l'ordre, avec ses heures.", btn("Ouvrir"))
e += row("diagnostic-share", "Partage de diagnostic", "Envoyer les étapes du moteur pour diagnostic — seulement sur ton geste, et si « Partage de données » l'autorise.", pil("off", "autorisé par Partage de données") + btn("Envoyer…"))
e += av([("max-turns", "Tours par réponse", "Nombre d'étapes avant d'arrêter.", "illimité"), ("run-budget", "Budget de temps", "Durée maximale d'une réponse.", "aucun"), ("gateway-timeout", "Délai d'inactivité", "Temps de silence avant d'arrêter un tour.", "30 min"),
         ("api-retries", "Nouvelles tentatives", "Réessais après un refus du fournisseur.", "3"), ("auto-recovery", "Récupérations automatiques", "Reprises après un incident.", "par défaut"), ("clarify-timeout", "Délai de question", "Temps laissé pour répondre à une question.", "90 s"),
         ("logging", "Journalisation", "Niveau de détail des étapes.", "info"), ("force-ipv4", "Forcer IPv4", "Quand le réseau refuse IPv6.", "désactivé")])
H.append(fold("Engine", "à jour · connecté · 127.0.0.1:9140", e))
parts.append("".join(H) + "</section>")

# ================= AJOUTS =================
S = ['<section data-pane="skills" data-famille="ajouts" hidden>', head("Skills", f"Les procédures que vous ajoutez à Hermes — {n_sk} installés en {len(SK)} catégories.")]
S.append(row("installed", f"Installés · {n_sk}", f"{len(SK)} catégories, toutes actives — un interrupteur par skill agit sur les nouvelles conversations.", btn("Détails"), top=True) + sk_list)
S.append(row("discover", "Découvrir", "Parcourir le catalogue et installer. La recherche du moteur est en panne à cette version : le parcours filtre en local.", btn("Parcourir", "btn-primary")))
S.append(row("create", "Créer un skill", "À partir d'un dossier, d'une page ou de la conversation.", btn("Nouveau")))
S.append(row("updates", "Mises à jour", "Vérifier, mettre à jour, revenir à la version d'avant.", pil("ok", "à jour") + btn("Vérifier")))
S.append(row("maintenance", "Maintenance", "Archiver les périmés, sauvegarder avant de toucher.", RESTART + sw(True, "Maintenance automatique") + btn("Régler")))
S.append(row("sources-bundles", "Sources", "Dossiers externes et paquets de skills.", pil("ok", "2 sources") + btn("Gérer")))
S.append(av([("skills-ledger", "Registre des skills", "Historique des installations et retours arrière.", "activé"), ("skills-index", "Taille des descriptions", "Longueur des descriptions dans l'index.", "par défaut"),
             ("skills-inline-shell", "Délai des commandes en ligne", "Temps d'une commande lancée depuis un skill.", "par défaut"), ("skills-template-vars", "Variables de gabarit", "Variables remplacées dans les skills.", "par défaut")]))
parts.append("".join(S) + "</section>")

C = ['<section data-pane="connectors" data-famille="ajouts" hidden>', head("Connectors", "Ce que vous raccordez à Hermes — 0 serveur MCP, 1 dépôt."),
     '<div class="blocs">', include("outils-ajout"), include("outils-depots"), "</div>",
     row("mcp-api-key", "Clé d'un serveur", "Certains serveurs MCP demandent une clé ; elle reste avec le serveur, jamais dans la config du moteur.", pil("off", "aucune") + btn("Renseigner")),
     '<div class="ecran" id="ecran-connector-options" hidden><h4 class="ecran-titre">Options du connecteur</h4>' + row("connector-options-item", "webchat-pilot", "dépôt GitHub · version installée 2.3.1", pil("ok", "à jour")) + row("connector-options-pin", "Version épinglée", "Rester sur cette version, ou suivre les mises à jour.", sel(["2.3.1 (épinglée)", "Suivre les mises à jour"], "Version épinglée")) + row("connector-options-check", "Vérifier maintenant", "Comparer avec le dépôt.", btn("Vérifier")) + '<div class="ecran-pied">' + btn("Mettre à jour") + '<span class="sp"></span>' + btn("Retirer…") + "</div></div>",
     row("apply-now-connectors", "Appliquer sans redémarrer", "Un serveur ajouté ou retiré se recharge tout de suite ; le reste attend le redémarrage.", pil("ok", "à jour") + btn("Appliquer maintenant")),
     row("event-hooks", "Hooks d'événements", "Des scripts lancés par le moteur à certains moments (gateway, shell, sortie).", pil("off", "aucun") + btn("Gérer") + RESTART),
     av([("mcp-discovery-timeout", "Délai de découverte MCP", "Temps d'attente des serveurs au premier tour.", "par défaut"), ("mcp-auto-reload", "Rechargement automatique", "Recharger dès qu'un fichier de serveur change.", "désactivé"),
        ("mcp-concurrency", "Découverte en parallèle", "Nombre de serveurs découverts à la fois.", "par défaut"), ("plugins-isolation", "Isolation des plugins", "Chaque plugin dans son processus.", "par défaut"), ("plugins-timeouts", "Délais des plugins", "Chargement, clonage, rappels de hooks.", "par défaut")])]
parts.append("".join(C) + "</section>")

V = ['<section data-pane="providers" data-famille="ajouts" hidden>', head("Providers", "Par qui Hermes est servi : fournisseurs, clés, comptes, modèles locaux."),
     '<div class="blocs">', include("comptes"), include("cles"), include("chatsweb"), "</div>",
     row("accounts", "Connexions par compte", "Se connecter avec un compte (Google, GitHub…) ou avec le compte Nous gratuit, plutôt qu'avec une clé.", pil("off", "0 compte") + btn("Ajouter")),
     row("local-models", "Modèles sur cette machine", "Le runtime llama.cpp du moteur (binaires officiels, supervisés), ou un serveur LM Studio / Ollama ajouté comme fournisseur.", pil("off", "aucun") + btn("Ajouter")),
     row("apply-now-providers", "Appliquer sans redémarrer", "Une clé ajoutée se recharge tout de suite ; le reste attend le redémarrage.", pil("ok", "à jour") + btn("Appliquer maintenant"))]
parts.append("".join(V) + "</section>")

# ================= APPLICATION =================
CV = ['<section data-pane="conversations" data-famille="application" hidden>', head("Conversations", "Comment se comporte une conversation à l'écran.")]
CV.append(sub("Barre d'envoi"))
CV.append(row("composer-web", "Bouton Web", "Recherche web pour ce tour — bouton dans la barre d'envoi.", sw(True, "Bouton Web"), top=True))
CV.append(row("composer-micro", "Bouton micro", "Dictée — bouton dans la barre d'envoi.", sw(True, "Bouton micro")))
CV.append(row("composer-image", "Bouton Image", "Joindre une image — débloqué, la passerelle est réelle.", sw(True, "Bouton Image")))
CV.append(row("composer-agent", "Bouton Agents", "Déléguer à des agents — débloqué, la passerelle est réelle.", sw(True, "Bouton Agents")))
CV.append(row("composer-entree", "Touche Entrée", "Ce que fait Entrée ; Maj+Entrée fait l'autre.", seg(["Entrée : envoyer", "Entrée : retour"], 0, "Touche Entrée")))
CV.append(include("outils-savoir-faire-voix"))
CV.append(row("voice-reading", "Voix de lecture", "La voix qui lit les réponses, et la lecture automatique.", sel(["Voix du système · français", "Autre…"], "Voix de lecture") + sw(False, "Lecture automatique")))
CV.append(row("wake-word", "Mot de réveil", "« OK Hermes » à la voix, micro en continu.", AVENIR))
CV.append(row("paste-collapse", "Longs collages", "Réduire un long collage à une ligne, développable.", sw(True, "Réduire les longs collages")))
CV.append(row("slash-commands", "Commandes « / » du moteur", "Proposer dans le menu / les commandes du moteur (planifier, objectif, compacter, revoir…).", sw(True, "Commandes du moteur")))
CV.append(row("busy-mode", "Envoi pendant un tour", "Ce que fait un envoi quand Hermes travaille encore.", seg(["Mettre en file", "Interrompre", "Guider"], 0, "Envoi pendant un tour")))
CV.append(row("btw", "Question en marge", "Poser une question à côté, sans interrompre le tour.", sw(True, "Question en marge")))
CV.append(row("background", "Tâche en arrière-plan", "Lancer une tâche sur un agent neuf, pendant que la conversation continue.", sw(True, "Tâche en arrière-plan")))
CV.append(row("favorite-models", "Modèles favoris", "Épinglés en tête du sélecteur.", pil("ok", "3 épinglés") + btn("Choisir")))
CV.append(include("prompts"))
CV.append(include("profils"))
CV.append(sub("Dossiers et historique"))
CV.append(row("working-folder", "Dossier de travail", "Le dossier où Hermes lit ses règles (AGENTS.md) et lance son terminal — par conversation, celui du dossier.", pil("off", "aucun") + btn("Choisir")))
CV.append(include("interface-b"))
CV.append(row("auto-archive", "Archivage automatique", "Archiver une conversation non ouverte depuis un certain temps.", sw(False, "Archivage automatique") + sel(["90 jours", "30 jours", "1 an"], "Délai d'archivage")))
CV.append(row("ephemeral", "Conversations éphémères", "Sans historique ni mémoire. À choisir à la création ; ici, la valeur par défaut.", sw(False, "Éphémères par défaut")))
CV.append(row("artifacts", "Documents générés", "Ouvrir le panneau tout seul, prévisualiser.", sw(True, "Ouvrir le panneau des documents")))
CV.append(sub("Statistiques d'usage"))
CV.append('<div class="row row-stats" data-reglage="usage-stats"><div class="lbl"><b>7 derniers jours</b><span>Sessions, messages et coût d\'après les tarifs déclarés.</span></div><div class="ctl"><span class="stat"><b>12</b>sessions</span><span class="stat"><b>148</b>messages</span><span class="stat"><b>0,42 $</b>coût</span>' + seg(["7 j", "30 j"], 0, "Période") + btn("Détails") + "</div></div>")
parts.append("".join(CV) + "</section>")

parts.append('<section data-pane="modes" data-famille="application" hidden>' + head("Modes", "Comment chaque type de conversation se déroule — le mode de démarrage se règle en tête de cette page.") + include("modes") + "</section>")

A = ['<section data-pane="appearance" data-famille="application" hidden>', head("Appearance", "Le confort de l'écran — appliqué dès le clic."), '<div class="blocs">', include("interface-a"),
     row("fonts-size", "Police et taille", "La police du texte et la taille de lecture.", sel(["Système · 14 px", "Système · 15 px", "Système · 16 px"], "Police et taille")),
     include("interface-c"),
     row("timestamps", "Heure des messages", "L'heure devant chaque message.", sw(False, "Heure des messages")),
     row("motion", "Animations", "Suit d'abord la préférence du système.", seg(["Suivre le système", "Réduites", "Normales"], 0, "Animations")),
     row("contrast", "Contraste renforcé", "Bords et textes plus marqués.", sw(False, "Contraste renforcé")),
     row("sidebar-hidden", "Barre latérale", "Masquer la colonne des conversations — le bouton de l'en-tête le fait aussi.", sw(False, "Barre latérande masquée").replace("latérande", "latérale")),
     av([("tool-verbosity", "Verbosité des outils", "Afficher le détail de chaque outil dans le fil.", "normale")]), "</div>"]
parts.append("".join(A) + "</section>")

G = ['<section data-pane="general" data-famille="application" hidden>', head("General", "Les réglages qui ne parlent ni d'écran ni de conversation."), '<div class="blocs">',
     row("language", "Langue", "La langue des menus — pas celle des réponses.", sel(["Français", "English"], "Langue"), top=True),
     row("startup-reopen", "Démarrage", "Rouvrir la dernière conversation à l'ouverture.", sw(True, "Rouvrir la dernière conversation")),
     row("startup-windows", "Lancer avec Windows", "Ouvrir l'application à la session.", sw(False, "Lancer avec Windows")),
     sub("Notifications"),
     row("notif-sound", "Son de fin de réponse", "Un bip quand la réponse est terminée.", sw(True, "Son de fin de réponse"), top=True),
     row("notif-blink", "Clignotement de fin de réponse", "Le titre de la fenêtre clignote.", sw(True, "Clignotement")),
     row("notif-update", "Alertes de mise à jour", "Prévenir quand une mise à jour est prête.", sw(True, "Alertes de mise à jour")),
     row("keyboard-shortcuts", "Raccourcis clavier", "Ctrl+, ouvre les Paramètres ; Ctrl+K la palette ; Ctrl+Maj+O les dossiers ; Échap ferme.", '<span class="chip">Ctrl+,</span>' + btn("Voir")),
     row("experimental", "Fonctions en essai", "Le labo caché.", sw(False, "Fonctions en essai")), "</div>"]
parts.append("".join(G) + "</section>")

DA = ['<section data-pane="data" data-famille="application" hidden>', head("Data &amp; Privacy", "Vos données : où elles sont, qui les voit, comment les reprendre."), '<div class="blocs">', include("stockage"),
      row("export-delete", "Exporter ou supprimer", "Exporter une conversation (Markdown, JSON, PDF, image), supprimer.", btn("Exporter") + btn("Supprimer…")),
      row("prefs-export", "Préférences de l'application", "Emporter, restaurer ou remettre à zéro les réglages de cette application.", btn("Exporter") + btn("Importer") + btn("Réinitialiser…")),
      row("shared-links", "Liens publics", "Créés depuis l'en-tête.", pil("off", "0 lien") + btn("Gérer")),
      row("data-sharing", "Partage de données", "Diagnostics et télémétrie : rien ne part sans ton geste ; le partage de diagnostic (Engine) en dépend.", sw(False, "Partage de données")), "</div>"]
parts.append("".join(DA) + "</section>")

SY = ['<section data-pane="system" data-famille="application" hidden>', head("System", "L'état de l'application et sa mise à jour."), include("systeme"),
      '<div class="blocs">', row("auto-check", "Vérification automatique", "Chercher une mise à jour du moteur toutes les 6 heures.", sw(True, "Vérification automatique") + pil("ok", "toutes les 6 h")), "</div>",
      '<details class="fold fold-demarrage"><summary>Dernier démarrage<span class="sp"></span><span class="val-fold">aujourd\'hui à 09:10 · tout est allumé</span></summary>', include("systeme-demarrage"), "</details></section>"]
parts.append("".join(SY))

parts.append("  </div>\n</div>")
OUT.write_text("\n".join(parts), encoding="utf-8", newline="\n")
import re
txt = OUT.read_text(encoding="utf-8")
ids = re.findall(r'data-reglage="([^"]+)"', txt)
print("body.html:", len(txt), "caractères ;", len(ids), "ids data-reglage ; toolsets affichés:", len(shown), "cachés:", len(hidden), "activés:", ON_N, "; skills:", n_sk)
