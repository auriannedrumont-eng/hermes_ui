#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────
# Hermes Web — lanceur bureau
# Démarre la pile complète (mini-service chat, interface Next, passerelle
# Caddy), ouvre le navigateur, puis surveille les composants.
#
# Usage :
#   hermes-ui.sh start     démarre la pile et ouvre le navigateur (défaut)
#   hermes-ui.sh stop      arrêt propre de tout ce que CE lanceur a démarré
#   hermes-ui.sh status    état de la pile + derniers logs
#   hermes-ui.sh restart   stop puis start
#
# Cas couverts (ouverture) :
#   • dépendance manquante (bun / caddy / node_modules) → message clair
#   • pile déjà lancée (PID actif) → on ouvre juste le navigateur
#   • verrou périmé (plantage précédent) → nettoyage et démarrage normal
#   • demi-pile (service vivant, interface morte…) → adoption des sains,
#     démarrage des manquants, arrêt sélectif à la fermeture
#   • port occupé par un tiers : passerelle (81) et interface (3000)
#     basculent automatiquement sur un port libre ; 3003/3004 sont fixes
#     (codés dans le client) → erreur explicite si indisponibles
#   • pas de navigateur détecté → l'URL est affichée
#
# Cas couverts (fermeture) :
#   • Ctrl-C / fermeture du terminal (SIGHUP) / SIGTERM → arrêt propre :
#     interface et passerelle d'abord, mini-service EN DERNIER (SIGTERM →
#     checkpoint WAL, cf. correctif F-09 du service), puis SIGKILL de secours
#   • arrêt par ARBRE de processus (les enfants comme next-server suivent)
#   • composant qui plante en cours de route → redémarré (3 essais max),
#     puis arrêt général propre si ça persiste
#   • on ne tue JAMAIS un processus hors de ce projet : chaque cible est
#     validée (marqueur de commande OU répertoire de travail sous le projet)
#     avant tout signal — un PID réutilisé par l'OS ne suffit pas
# ─────────────────────────────────────────────────────────────────────────
set -u

# ── Racine du projet : le répertoire parent de celui du script ─────────
SCRIPT_DIR="$(cd "$(dirname "$(readlink -f "${BASH_SOURCE[0]}")")" && pwd)"
ROOT="$(dirname "$SCRIPT_DIR")"
RUNTIME_DIR="$SCRIPT_DIR/runtime"
LOG_DIR="$SCRIPT_DIR/logs"
STATE_FILE="$RUNTIME_DIR/state.env"
# Drapeau « mise à jour demandée depuis l'interface » : posé par le
# mini-service (system:update-request), ramassé par la boucle de surveillance
# (cycle suivant) — arrêt propre, mise à jour GitHub, relance. L'onglet
# Hermes reste ouvert : l'utilisateur le rafraîchit (F5) quand c'est terminé.
MAJ_FLAG="$RUNTIME_DIR/maj-demandee.flag"
# Journal live de la mise à jour : le lanceur y raconte chaque étape
# (marqueurs terminaux « MAJ OK » / « MAJ ERREUR »), le mini-service le relit
# et le diffuse à l'interface (Paramètres → Système — console en direct).
# CONTRAT (audit v3, A-1) : l'interface lit le verdict comme la DERNIÈRE
# ligne du journal qui porte un marqueur « MAJ OK » / « MAJ ERREUR ».
# N'écrire AUCUNE ligne informative APRÈS le marqueur final — si une
# remarque doit suivre (ex. lanceur lui-même mis à jour), elle passe
# AVANT le verdict.
MAJ_LOG="$RUNTIME_DIR/maj.log"
MAJ_ENCOURS=0
# Drapeau « arrêt propre des tours en vol » (loi jamais bloqué, 2026-11-22) :
# déposé par le lanceur AVANT chaque arrêt du mini-service (arrêt général,
# mise à jour, Ctrl-C). Le service le lit (500 ms), clôt chaque tour en vol
# (partiel persisté + événement terminal par écran), supprime le drapeau —
# le lanceur attend au plus 8 s puis arrête. Les écrans clients reçoivent
# leur fin de tour au lieu d'un mort dans l'œuf.
DRAIN_FLAG="$RUNTIME_DIR/arret-propre.flag"
mkdir -p "$RUNTIME_DIR" "$LOG_DIR" 2>/dev/null || true

# ── Manifeste de santé (§10 refonte (68), loi « une seule vérité ») ──────
# Un seul état écrit par le lanceur à chaque phase — prérequis ✓/✗, état de
# l'agent, maillons — lu par le mini-service (/diagnostics) et affiché à
# l'écran Système. Plus jamais deux histoires différentes entre la fenêtre
# du lanceur et l'interface. Convention ok : 0 = vrai, 1 = faux.
SANTE_FILE="$RUNTIME_DIR/sante.json"
SANTE_PREREQUIS=""
SANTE_AGENT_ETAT="inconnu"
SANTE_AGENT_CAUSE=""
SANTE_MAILLONS_SERVICE="en attente"
SANTE_MAILLONS_INTERFACE="en attente"
SANTE_MAILLONS_PASSERELLE="en attente"
SANTE_MAILLONS_AGENT="en attente"

write_sante() { # [pret] [cause] — jamais bloquant
  local pret="${1:-en cours}" cause="${2:-}"
  local commit
  commit="$(git -C "$ROOT" rev-parse --short HEAD 2>/dev/null || echo '')"
  printf '{"horodatage":"%s","commit":"%s","pret":"%s","cause":"%s","prerequis":[%s],"agent":{"etat":"%s","cause":"%s"},"maillons":{"service":"%s","interface":"%s","passerelle":"%s","agent":"%s"}}\n' \
    "$(date +%Y-%m-%dT%H:%M:%S%z)" "$commit" "$pret" "$cause" \
    "$SANTE_PREREQUIS" "$SANTE_AGENT_ETAT" "$SANTE_AGENT_CAUSE" \
    "$SANTE_MAILLONS_SERVICE" "$SANTE_MAILLONS_INTERFACE" \
    "$SANTE_MAILLONS_PASSERELLE" "$SANTE_MAILLONS_AGENT" \
    > "$SANTE_FILE" 2>/dev/null || true
}
add_sante_prerequis() { # nom ok(0/1) [note] — affiche ✓/✗ ET enregistre
  local nom="$1" ok="$2" note="${3:-}" mark json_ok aff
  if [ "$ok" = "0" ]; then mark="✓"; json_ok="true"; else mark="✗"; json_ok="false"; fi
  aff="$nom"
  [ -n "$note" ] && aff="$nom — $note"
  log "  $mark $aff"
  # Échappement JSON minimal : ni guillemets ni antislashs dans les champs.
  nom="$(printf '%s' "$nom" | tr -d '"\\')"
  note="$(printf '%s' "$note" | tr -d '"\\')"
  [ -n "$SANTE_PREREQUIS" ] && SANTE_PREREQUIS="$SANTE_PREREQUIS,"
  SANTE_PREREQUIS="$SANTE_PREREQUIS$(printf '{"nom":"%s","ok":%s,"note":"%s"}' "$nom" "$json_ok" "$note")"
}
set_sante_agent() { # etat [cause]
  SANTE_AGENT_ETAT="$1"; SANTE_AGENT_CAUSE="${2:-}"; write_sante "en cours"
}
set_sante_maillon() { # nom etat
  case "$1" in
    service)   SANTE_MAILLONS_SERVICE="$2" ;;
    interface) SANTE_MAILLONS_INTERFACE="$2" ;;
    passerelle) SANTE_MAILLONS_PASSERELLE="$2" ;;
    agent)     SANTE_MAILLONS_AGENT="$2" ;;
  esac
  write_sante "en cours"
}
# ── BLOC PORTABLE (loi 8, chantier 5) — extrait tel quel par les épreuves ──
# Phase 0 — prérequis parlants (§10 refonte (68)). Bloquants (arrêt propre
# avec remède) : bun, caddy, droits d'écriture, disque. Non bloquants mais
# DITS clairement : Git (mises à jour + clone désactivés si absent),
# Python/pip (provisionnement de l'agent — si absents, l'interface tournera
# sur vos clés et le manifeste le dira).
# Loi 8 (plan v2, chantier 5) : le dossier sait se suffire — même sur Unix,
# un poste sans VRAI python3 n'est pas un cul-de-sac. Le lanceur télécharge
# alors un python portable (construction autonome du projet python-build-
# standalone) DANS le dossier de l'interface : ni PATH ni rien d'autre ne
# sont touchés. Sur Unix, un python3 système réel passe d'abord (c'est
# l'équivalent Unix d'une installation saine) ; le portable n'est téléchargé
# que si aucun python réel n'existe — ou est muet/faux. Les messages passent
# par stderr (écran + journal) : la fonction REND le chemin sur stdout,
# capturé par $(...) chez les appelants.
log_stderr() { printf '[%s] %s\n' "$(date '+%H:%M:%S')" "$*" | tee -a "$LAUNCHER_LOG" >&2; }
ensure_portable_python() {
  local portdir="$RUNTIME_DIR/python-portable"
  local portpy="$portdir/python/bin/python3"
  if [ ! -x "$portpy" ]; then portpy="$portdir/bin/python3"; fi
  if [ -x "$portpy" ]; then
    if "$portpy" --version >/dev/null 2>&1; then printf '%s' "$portpy"; return 0; fi
    # Cas 31 : présent mais illisible — rien de menteur n'est gardé.
    log_stderr "• le Python portable du dossier est illisible — nettoyage puis retéléchargement."
    rm -rf "$portdir" 2>/dev/null || true
  fi
  # ((151)) Même règle que (83) côté ps1 : fini le verrou « au plus tôt dans
  # 1 h », tout démarrage RE-TENTE l'installation. Cas réel du 03/12 : portable
  # effacé, drapeau frais, repli système muet — pile à terre. Le drapeau reste
  # un horodatage de la dernière tentative, jamais un interdit.
  touch "$RUNTIME_DIR/portable-python.flag" 2>/dev/null || true
  # 3.14 : la version que l'agent EXIGE — ses dépendances sûres (pydantic
  # sans le core qui segfaulte, httpx/requests avec les correctifs CVE)
  # sont réservées à python >= 3.14 par le projet amont.
  local url="${HERMES_PYTHON_URL:-https://github.com/astral-sh/python-build-standalone/releases/download/20261110/cpython-3.14.10+20261110-x86_64-unknown-linux-gnu-install_only.tar.gz}"
  local tarball="$RUNTIME_DIR/python-portable.tar.gz"
  log_stderr "• installation du Python portable de l'application (construction autonome officielle, dans le dossier — rien d'autre n'est touché)…"
  if ! curl -fsSL -m 300 -o "$tarball" "$url" 2>/dev/null || [ ! -s "$tarball" ]; then
    log_stderr "  ATTENTION : téléchargement impossible — l'interface tourne sur vos clés ce démarrage ; nouvelle tentative au prochain démarrage."
    rm -f "$tarball" 2>/dev/null || true
    return 1
  fi
  mkdir -p "$portdir" 2>/dev/null || true
  if ! tar xzf "$tarball" -C "$portdir" 2>/dev/null; then
    log_stderr "  ATTENTION : archive illisible — rien de menteur n'est gardé ; nouvelle tentative au prochain démarrage."
    rm -rf "$portdir" "$tarball" 2>/dev/null || true
    return 1
  fi
  rm -f "$tarball" 2>/dev/null || true
  portpy="$portdir/python/bin/python3"
  if [ ! -x "$portpy" ]; then portpy="$portdir/bin/python3"; fi
  if [ ! -x "$portpy" ] || ! "$portpy" --version >/dev/null 2>&1; then
    log_stderr "  ATTENTION : python portable reçu illisible — rien de menteur n'est gardé ; nouvelle tentative au prochain démarrage."
    rm -rf "$portdir" 2>/dev/null || true
    return 1
  fi
  log_stderr "  Python portable prêt ($("$portpy" --version 2>/dev/null || echo '')) — il vit dans le dossier de l'interface."
  printf '%s' "$portpy"
  return 0
}
# === FIN-BLOC-PORTABLE ===

phase_prerequis() {
  log "── Phase 0 : prérequis ─────────────────────────────────"
  if command -v git >/dev/null 2>&1; then
    add_sante_prerequis "Git" 0
  else
    add_sante_prerequis "Git" 1 "mises à jour GitHub et installation de l'agent désactivées ce démarrage"
  fi
  local pycmd="" pyver="" pipok=1 portpy=""
  if command -v python3 >/dev/null 2>&1; then pycmd="python3"
  elif command -v python >/dev/null 2>&1; then pycmd="python"; fi
  if [ -n "$pycmd" ]; then pyver="$("$pycmd" --version 2>&1 || echo '')"; fi
  # Le faux raccourci du Microsoft Store répond AUSSI à « python » : sa
  # phrase « Python was not found » prouve qu'il n'y a AUCUN vrai python
  # derrière (cas réel du 23/11 — la cause exacte affichée en Système).
  case "$pyver" in *"was not found"*) pycmd=""; pyver="" ;; esac
  if [ -n "$pycmd" ]; then
    add_sante_prerequis "Python" 0 "$pyver"
    if "$pycmd" -m pip --version >/dev/null 2>&1; then pipok=0; fi
  else
    # Loi 8 (plan v2, chantier 5) : aucun vrai python → le lanceur possèdera
    # le sien (Python portable téléchargé DANS le dossier, une fois, borné).
    portpy="$(ensure_portable_python 2>/dev/null || echo '')"
    if [ -n "$portpy" ]; then
      add_sante_prerequis "Python (portable, dans le dossier)" 0 "$("$portpy" --version 2>/dev/null || echo '') — aucune dépendance au python du poste"
      pycmd="$portpy"
      if "$pycmd" -m pip --version >/dev/null 2>&1; then pipok=0; fi
    else
      add_sante_prerequis "Python" 1 "aucun python utilisable ce démarrage — l'agent ne s'installera pas ; l'interface restera sur vos clés. Remède : réseau (le Python portable s'installera tout seul au prochain démarrage), ou python.org avec « Add python.exe to PATH », ou désactivez les faux raccourcis (Paramètres > Applications > Alias d'exécution d'applications)"
    fi
  fi
  if [ "$pipok" = "0" ]; then
    add_sante_prerequis "pip (module python)" 0
  else
    add_sante_prerequis "pip (module python)" 1 "installation des dépendances de l'agent impossible"
  fi
  if command -v bun >/dev/null 2>&1; then
    add_sante_prerequis "Runtime de l'interface (bun)" 0
  else
    add_sante_prerequis "Runtime de l'interface (bun)" 1 ""
    write_sante "echec" "runtime de l'interface introuvable (bun) — vérifiez votre réseau ou réinstallez"
    die "runtime de l'interface introuvable (bun) — vérifiez votre réseau ou réinstallez."
  fi
  if command -v caddy >/dev/null 2>&1; then
    add_sante_prerequis "Passerelle (caddy)" 0
  else
    add_sante_prerequis "Passerelle (caddy)" 1 ""
    write_sante "echec" "caddy introuvable — réinstallez ou vérifiez le réseau"
    die "caddy introuvable — réinstallez-le ou vérifiez le réseau."
  fi
  if touch "$ROOT/.hermes-ecriture-test" 2>/dev/null; then
    rm -f "$ROOT/.hermes-ecriture-test"
    add_sante_prerequis "Droits d'écriture sur le dossier" 0
  else
    add_sante_prerequis "Droits d'écriture sur le dossier" 1 "vérifiez la lecture seule / OneDrive / antivirus"
    write_sante "echec" "écriture impossible dans le dossier de l'application"
    die "écriture impossible dans le dossier de l'application — vérifiez qu'il n'est pas en lecture seule (antivirus, OneDrive, droits)."
  fi
  local free_kb
  free_kb="$(df -Pk "$ROOT" 2>/dev/null | awk 'NR==2 {print $4}')"
  if [ -n "$free_kb" ] && [ "$free_kb" -ge 524288 ]; then
    add_sante_prerequis "Espace disque" 0 "$(( free_kb / 1048576 )) Go libres"
  else
    add_sante_prerequis "Espace disque" 1 "${free_kb:-inconnu} Ko libres — un build a besoin de marge ; libérez de la place"
    write_sante "echec" "espace disque insuffisant sur le disque du dossier"
    die "espace disque insuffisant — libérez de la place puis relancez."
  fi
  # État de l'agent : lu sur le disque (maison + marqueurs) ; la vérité du
  # LIVE (branché / en allumage) reste celle de l'interface et du service.
  if [ ! -e "$ROOT/hermes-agent/.git" ] && [ ! -f "$ROOT/hermes-agent/gateway/run_api.py" ]; then
    if [ -n "$pycmd" ]; then
      set_sante_agent "non installé" "l'installation se fera au prochain démarrage (réseau requis une fois)"
    else
      set_sante_agent "non installé" "python absent — installez Python puis relancez"
    fi
  elif [ -f "$RUNTIME_DIR/agent-certifie.ok" ]; then
    set_sante_agent "certifié" ""
  elif [ -f "$RUNTIME_DIR/agent-deps.ok" ]; then
    set_sante_agent "installé (dépendances réussies, pas encore certifié)" ""
  else
    if [ -n "$pycmd" ]; then
      set_sante_agent "installé sans dépendances complètes" "les dépendances seront retentées au prochain démarrage"
    else
      set_sante_agent "installé sans dépendances complètes" "python absent — installez Python puis relancez"
    fi
  fi
  write_sante "en cours"
}

LAUNCHER_LOG="$LOG_DIR/launcher.log"
UI_LOG="$LOG_DIR/interface.log"
CHAT_LOG="$LOG_DIR/mini-service.log"
GW_LOG="$LOG_DIR/passerelle.log"

# Ports fixes imposés par le client (constantes SERVICE_PORT/FILES_PORT)
CHAT_PORT=3003
FILES_PORT=3004
# Ordre de préférence pour les ports mobiles. (audit 2026-11-21) Sous
# Linux, les ports < 1024 sont PRIVILÉGIÉS : un caddy non root ne peut pas
# les binder (permission denied) et pick_port ne teste que l'occupation —
# le premier lancement échouait donc chez un utilisateur standard au lieu
# de basculer sur 8081. On ne propose 81 qu'à root.
GW_PORTS=(81 8081 8181 18081)
if [ "$(id -u)" -ne 0 ]; then
  GW_PORTS=(8081 8181 18081)
fi
UI_PORTS=(3000 3001 3002 3005)
# ((104)) Port de la passerelle amont de CETTE installation (webapp.port
# pose par le lanceur dans config.yaml) — distinct du 9120 amont pour ne
# jamais croiser une autre installation Hermes (incidents du 24/11, 26/11).
AGENT_PORT=9140
export HERMES_AGENT_GATEWAY_PORT="$AGENT_PORT"

MAX_RESTARTS=3
URL_DISPLAY=""

log() { echo "[$(date '+%H:%M:%S')] $*" | tee -a "$LAUNCHER_LOG"; }
# Journal de mise à jour : actif seulement après une demande venue de
# l'interface (MAJ_ENCOURS posé au ramassage du drapeau) — les démarrages
# ordinaires ne polluent pas le journal.
maj_log() { [ "$MAJ_ENCOURS" = "1" ] || return 0; printf '[%s] %s\n' "$(date '+%H:%M:%S')" "$*" >> "$MAJ_LOG" 2>/dev/null || true; }
die() { maj_log "MAJ ERREUR - $*"; log "ERREUR : $*"; write_sante "echec" "$*"; echo "Hermes Web n'a pas démarré : $*" >&2; exit 1; }

# ── Aides ────────────────────────────────────────────────────────────────
port_open() { # port → 0 si occupé
  (exec 3<>"/dev/tcp/127.0.0.1/$1") 2>/dev/null && { exec 3>&- 3<&-; return 0; } || return 1
}
http_code() { # url [timeout_s] → code HTTP ou 000
  curl -s -o /dev/null -m "${2:-4}" -w '%{http_code}' "$1" 2>/dev/null || echo 000
}
pid_alive() { [ -n "${1:-}" ] && [ "$1" -gt 1 ] 2>/dev/null && kill -0 "$1" 2>/dev/null; }

# Un processus nous appartient-il ? (cmdline évoquant le projet, ou cwd
# dans le projet) — c'est la garde anti « kill d'un processus innocent ».
our_process() { # pid
  local pid="$1" cmd cwd
  [ -n "$pid" ] && [ "$pid" -gt 1 ] 2>/dev/null || return 1
  cmd="$(tr '\0' ' ' < "/proc/$pid/cmdline" 2>/dev/null)"
  cwd="$(readlink "/proc/$pid/cwd" 2>/dev/null)"
  case "$cwd" in "$ROOT"|"$ROOT"/*) return 0 ;; esac
  case "$cmd" in *"hermes-chat"*|*"hermes_ui"*|*"$ROOT"*) return 0 ;; esac
  return 1
}
# Descendants d'un pid (profondeur quelconque)
descendants() {
  local pid="$1" child
  for child in $(pgrep -P "$pid" 2>/dev/null); do
    printf '%s\n' "$child"
    descendants "$child"
  done
}
# Arrête l'arbre complet d'un composant : le PID enregistré + tous les
# processus du système qui portent le marqueur ET vivent dans le projet.
stop_tree() { # var_état marqueur signal
  local var="$1" marker="$2" sig="$3"
  local targets="" p pid
  pid="$(state_get "$var")"
  pid_alive "$pid" && our_process "$pid" && targets="$pid"
  for p in $(pgrep -f "$marker" 2>/dev/null); do
    our_process "$p" && targets="$targets $p"
  done
  local all="$targets" t
  for t in $targets; do all="$all $(descendants "$t")"; done
  all="$(printf '%s\n' $all | sort -u | tr '\n' ' ')"
  [ -n "$(echo $all | tr -d ' ')" ] || { log "  (rien à arrêter pour $marker)"; return 0; }
  log "  signal $sig → $marker [$all]"
  # feuille → racine : les enfants d'abord pour éviter les ré-spawn
  for p in $(printf '%s\n' $all | tac); do kill -"$sig" "$p" 2>/dev/null; done
}
wait_tree_gone() { # var_état marqueur [timeout_s]
  local var="$1" marker="$2" t="${3:-10}" i p rest
  for ((i = 0; i < t; i++)); do
    rest=""
    for p in $(pgrep -f "$marker" 2>/dev/null); do
      our_process "$p" && rest="$rest$p "
    done
    local lp; lp="$(state_get "$var")"
    pid_alive "$lp" && our_process "$lp" && rest="${rest}$lp "
    [ -z "$(echo $rest | tr -d ' ')" ] && return 0
    sleep 1
  done
  log "  $marker récalcitrant → SIGKILL [$rest]"
  for p in $rest; do kill -9 "$p" 2>/dev/null; done
  sleep 1
}
wait_http() { # url attendu tentative_s label
  local url="$1" want="$2" tries="${3:-40}" label="$4" i code
  for ((i = 1; i <= tries; i++)); do
    code="$(http_code "$url" 3)"
    if [ "$code" = "$want" ]; then log "  ✓ $label prêt (HTTP $code)"; return 0; fi
    # Pendant l'attente d'un composant, la console restait muette —
    # l'utilisateur croyait à un blocage (cas réel du 24/11). Un point
    # d'état toutes les 10 s rend l'attente visible.
    if (( i % 10 == 0 )); then log "  … $label toujours muet après ${i}s (HTTP $code)"; fi
    sleep 1
  done
  log "  ✗ $label : HTTP $code après ${tries}s (attendu $want)"
  return 1
}
# Affiche la FIN des journaux d'un composant : quand il ne répond pas, la
# cause réelle (crash au boot, import manquant, port refusé) est dans ces
# lignes — renvoyer l'utilisateur ouvrir les fichiers à la main laissait le
# diagnostic inaccessible. Dernières lignes seulement : le boot peut être long.
show_log_tail() { # fichier...
  local f l
  for f in "$@"; do
    [ -f "$f" ] || continue
    log "---- fin de $(basename "$f") ----"
    while IFS= read -r l; do log "  $l"; done < <(tail -n 25 "$f" 2>/dev/null)
    log "---- $(basename "$f") : fin ----"
  done
}

# ── État persistant (PID/ports/ownership) ───────────────────────────────
state_set() { # clé valeur
  sed -i "/^$1=/d" "$STATE_FILE" 2>/dev/null; echo "$1=$2" >> "$STATE_FILE"
}
state_get() { grep "^$1=" "$STATE_FILE" 2>/dev/null | tail -1 | cut -d= -f2-; }

# ── BLOC NODE-PORTABLE (loi 8, chantier 6) — extrait tel quel par les épreuves ──
# Node construit l'interface (npm run build). Sur Unix il existe presque
# partout ; s'il est absent, le lanceur possèdera le sien (distribution
# officielle nodejs.org, tarball autonome, DANS le dossier — rien d'autre
# n'est touché). Messages par stderr ; le chemin est rendu sur stdout.
log_node() { printf '[%s] %s\n' "$(date '+%H:%M:%S')" "$*" | tee -a "$LAUNCHER_LOG" >&2; }
ensure_node() {
  if command -v node >/dev/null 2>&1; then command -v node; return 0; fi
  local portdir="$RUNTIME_DIR/node-portable"
  local portnode="$portdir/bin/node"
  if [ -x "$portnode" ] && "$portnode" --version >/dev/null 2>&1; then printf '%s' "$portnode"; return 0; fi
  if [ -f "$RUNTIME_DIR/portable-node.flag" ] && [ "$(( $(date +%s) - $(date -r "$RUNTIME_DIR/portable-node.flag" +%s 2>/dev/null || echo 0) ))" -lt 3600 ]; then
    log_node "• Node portable : la dernière tentative d'installation a échoué — nouvelle tentative au plus tôt dans 1 h."
    return 1
  fi
  touch "$RUNTIME_DIR/portable-node.flag" 2>/dev/null || true
  local narch
  case "$(uname -m)" in
    aarch64|arm64) narch="linux-arm64" ;;
    *) narch="linux-x64" ;;
  esac
  local url="${HERMES_NODE_URL:-https://nodejs.org/dist/v22.20.0/node-v22.20.0-$narch.tar.xz}"
  local tarball="$RUNTIME_DIR/node-portable.tar.xz"
  log_node "• installation du Node portable de l'application (source officielle nodejs.org, dans le dossier — rien d'autre n'est touché)…"
  if ! curl -fsSL -m 300 -o "$tarball" "$url" 2>/dev/null || [ ! -s "$tarball" ]; then
    log_node "  ATTENTION : téléchargement impossible — installez Node.js ou vérifiez le réseau ; nouvelle tentative au prochain démarrage."
    rm -f "$tarball" 2>/dev/null || true
    return 1
  fi
  mkdir -p "$portdir" 2>/dev/null || true
  if ! tar xJf "$tarball" -C "$portdir" --strip-components=1 2>/dev/null; then
    log_node "  ATTENTION : archive illisible — rien de menteur n'est gardé ; nouvelle tentative au prochain démarrage."
    rm -rf "$portdir" "$tarball" 2>/dev/null || true
    return 1
  fi
  rm -f "$tarball" 2>/dev/null || true
  if [ ! -x "$portnode" ]; then
    # Layout inattendu (préfixe non retiré) : on cherche le binaire réel.
    portnode="$(find "$portdir" -type f -name node -path '*/bin/node' 2>/dev/null | head -1)"
  fi
  if [ -z "$portnode" ] || [ ! -x "$portnode" ] || ! "$portnode" --version >/dev/null 2>&1; then
    log_node "  ATTENTION : Node portable reçu illisible — rien de menteur n'est gardé ; nouvelle tentative au prochain démarrage."
    rm -rf "$portdir" 2>/dev/null || true
    return 1
  fi
  log_node "  Node portable prêt ($("$portnode" --version 2>/dev/null || echo '')) — il vit dans le dossier de l'interface."
  printf '%s' "$portnode"
  return 0
}
# === FIN-BLOC-NODE-PORTABLE ===

# ── Dépendances ──────────────────────────────────────────────────────────
check_deps() {
  command -v bun >/dev/null 2>&1 || die "« bun » est introuvable (https://bun.sh)."
  # Loi 8 (chantier 6) : node du dossier d'abord (posé par le lanceur si
  # absent), système sinon — et le PATH en profite pour npm.
  local portnode
  portnode="$(ensure_node 2>/dev/null || echo '')"
  if [ -n "$portnode" ]; then
    case "$portnode" in
      */node-portable/*)
        log "• Node du dossier en service ($("$portnode" --version 2>/dev/null || echo '')) — le système n'a plus rien à dire."
        ;;
      *) log "• Node système détecté ($("$portnode" --version 2>/dev/null || echo ''))." ;;
    esac
    export PATH="$(dirname "$portnode"):$PATH"
  elif ! command -v node >/dev/null 2>&1; then
    die "« node » est introuvable et le Node portable n'a pas pu s'installer — installez Node.js ou vérifiez le réseau, puis relancez."
  fi
  [ -f "$ROOT/mini-services/hermes-chat/index.ts" ] || die "projet introuvable autour de $ROOT"
  [ -d "$ROOT/node_modules" ] || die "node_modules absent — lancez « npm install » dans $ROOT"
  [ -d "$ROOT/mini-services/hermes-chat/node_modules" ] || \
    die "dépendances du mini-service absentes — lancez « bun install » dans $ROOT/mini-services/hermes-chat"
}

pick_port() { # liste… → port libre (vide si aucun)
  local p
  for p in "$@"; do port_open "$p" || { echo "$p"; return; }; done
  echo ""
}

chat_healthy() {
  [ "$(http_code "http://127.0.0.1:$CHAT_PORT/socket.io/?EIO=4&transport=polling" 3)" = "200" ]
}
ui_healthy() { [ "$(http_code "http://127.0.0.1:$(state_get UI_PORT)/" 6)" = "200" ]; }
gw_healthy() { [ "$(http_code "http://127.0.0.1:$(state_get GW_PORT)/" 4)" = "200" ]; }

# §9 (63)/(67) — copie fraîche de l'agent dans le dossier de l'application.
# L'interface installe SA copie de l'agent officiel (NousResearch/hermes-agent,
# surcharge HERMES_AGENT_REPO_URL) dans <racine>/hermes-agent — le dossier que
# le service consulte EN PREMIER. Les installations existantes (dossier frère
# « hermes », ~/.hermes) ne sont JAMAIS lues, déplacées ni modifiées : elles
# vivent leur vie — et depuis (65) elles ne sont même plus un filet : la
# maison est l'UNIQUE emplacement que le service connaît ; si le clone échoue,
# l'interface reste sans agent (état honnête) jusqu'à une installation
# réussie au prochain démarrage.
# Dépendances python (67) : tentées tant que le marqueur agent-deps.ok
# n'existe pas — au plus une fois par heure (flag daté). Avant (67) elles
# n'étaient tentées qu'au moment du clone : un échec silencieux laissait
# l'agent mort pour toujours (« Hermes éteint · vos clés répondent »).
# Idempotent ; clone borné 10 min, dépendances 5 min ; jamais bloquant.
install_agent_fresh() {
  local maison="$ROOT/hermes-agent" flag="$RUNTIME_DIR/agent-install.flag" url
  local depsok="$RUNTIME_DIR/agent-deps.ok" depsflag="$RUNTIME_DIR/agent-deps.flag"
  # Le code de l'agent a-t-il changé depuis les dernières dépendances ?
  # (mise à jour → dépendances et certification refaites, sans attendre la
  # limite d'1 h — ce n'est pas une ré-essai, c'est du neuf.) Vérifié AVANT
  # toute sortie anticipée : c'est exactement ce que (69) avait raté — la
  # vérification vivait APRÈS le « déjà fait, on sort » et ne tournait jamais.
  local househead="" headavant="" agentchange=0
  if [ -e "$maison/.git" ] || [ -f "$maison/gateway/run_api.py" ]; then
    househead="$(git -C "$maison" rev-parse HEAD 2>/dev/null || echo '')"
    if [ -n "$househead" ] && [ -f "$RUNTIME_DIR/agent-deps-head.txt" ]; then
      headavant="$(cat "$RUNTIME_DIR/agent-deps-head.txt" 2>/dev/null || echo '')"
    fi
    if [ -n "$househead" ] && [ -n "$headavant" ] && [ "$househead" != "$headavant" ]; then
      agentchange=1
    fi
  fi
  if [ -e "$maison/.git" ] || [ -f "$maison/gateway/run_api.py" ]; then
    # maison valide : rien SAUF si le code a changé (mise à jour), si les
    # dépendances n'ont jamais réussi, ou si le marqueur MENT ((84) : la
    # preuve par import vit ICI, AVANT la sortie anticipée — même leçon que
    # (69) : une vérification placée après le « déjà fait, on sort » ne
    # tourne jamais. Cas réel du ps1 du 23/11 15:18 : deps réussies dans un
    # python, l'agent lancé dans un autre, marqueur jamais invalidé.)
    if [ -f "$depsok" ] && [ "$agentchange" = "0" ]; then
      pp="$maison/.venv/bin/python"
      if [ -x "$pp" ] && ! "$pp" -c "import ruamel.yaml" >/dev/null 2>&1; then
        log "• le marqueur des dépendances ment : ruamel.yaml ne s'importe pas dans le python qui lance l'agent — invalidation, réinstallation immédiate."
        rm -f "$depsok" 2>/dev/null || true
      else
        return 0
      fi
    fi
    if [ "$agentchange" = "1" ]; then
      log "• le code de l'agent a changé (mise à jour) — dépendances et certification refaites pour la nouvelle version."
      rm -f "$depsok" "$RUNTIME_DIR/agent-certifie.ok" "$depsflag" "$RUNTIME_DIR/agent-certif.flag" 2>/dev/null || true
    fi
  else
    # Installation fraîche : la base des dépendances repart de zéro.
    rm -f "$RUNTIME_DIR/agent-deps-head.txt" 2>/dev/null || true
    if [ -f "$flag" ] && [ "$(( $(date +%s) - $(date -r "$flag" +%s 2>/dev/null || echo 0) ))" -lt 3600 ]; then
      log "• pas d'agent dans le dossier de l'application — installation réessayée au plus tôt dans 1 h (d'ici là, l'interface tourne sans agent)."
      return 0
    fi
    touch "$flag" 2>/dev/null || true
    if [ -d "$maison" ]; then
      log "• hermes-agent existe sans installation valide (clone avorté ?) — nettoyage puis installation fraîche."
      rm -rf "$maison" 2>/dev/null || { log "  ATTENTION : nettoyage impossible — pas d'agent installé ; l'installation retentera au prochain démarrage."; return 0; }
    fi
    url="${HERMES_AGENT_REPO_URL:-https://github.com/NousResearch/hermes-agent}"
    log "• installation d'une copie fraîche de l'agent Hermes dans le dossier de l'application (hermes-agent, source : $url)…"
    if command -v timeout >/dev/null 2>&1; then
      timeout 600 git clone "$url" "$maison" >>"$LAUNCHER_LOG" 2>&1
    else
      git clone "$url" "$maison" >>"$LAUNCHER_LOG" 2>&1
    fi
    if [ -f "$maison/gateway/run_api.py" ]; then
      log "  copie fraîche installée — c'est elle que l'interface allume ; vos installations existantes restent intactes."
      # La copie fraîche a un HEAD : c'est lui la base des dépendances.
      househead="$(git -C "$maison" rev-parse HEAD 2>/dev/null || echo '')"
    else
      log "  ATTENTION : clone échoué — pas d'agent installé : l'installation retentera au prochain démarrage."
      rm -rf "$maison" 2>/dev/null || true
      return 0
    fi
  fi
  # ── Environnement python DÉDIÉ (refonte (69) D1) + dépendances + certification (D2) ──
  # Le python système sert aussi à vos autres installations Hermes : leurs
  # dépendances se marchent dessus (la panne du 23/11). La maison a donc SON
  # python (.venv créé une fois), SES dépendances, et doit PROUVER qu'elle
  # s'allume : allumage d'essai borné (90 s) avec sonde réelle du port de l'agent.
  # ((80)) Les dépendances sont résolues plus bas, depuis LE DÉPÔT
  # (pyproject.toml) — jamais depuis une liste copiée en dur : l'ancien
  # test « requirements.txt absent → rien installer » laissait l'agent
  # SANS AUCUNE dépendance (le dépôt amont n'a pas de requirements.txt,
  # cas réel du 23/11 13:44 : ModuleNotFoundError 'ruamel').
  local pycmd="" pyver="" venvpy="" pp=""
  if command -v python3 >/dev/null 2>&1; then pycmd="python3"
  elif command -v python >/dev/null 2>&1; then pycmd="python"; fi
  if [ -n "$pycmd" ]; then
    # Le faux raccourci du Microsoft Store répond AUSSI à « python » (cas
    # réel du 23/11) : sa phrase « was not found » disqualifie le candidat.
    pyver="$("$pycmd" --version 2>&1 || echo '')"
    case "$pyver" in *"was not found"*) pycmd="" ;; esac
  fi
  # Loi 8 (plan v2, chantier 5) : aucun vrai python sur le poste → le lanceur
  # possède le sien : le Python portable téléchargé DANS le dossier.
  if [ -z "$pycmd" ]; then pycmd="$(ensure_portable_python 2>/dev/null || echo '')"; fi
  if [ -z "$pycmd" ]; then
    log "• ATTENTION : aucun VRAI python, ni dans le dossier (portable) ni sur ce poste — l'agent ne peut pas démarrer ce tour. Remède : réseau (le Python portable s'installera tout seul au prochain démarrage), ou python.org avec « Add python.exe to PATH » ; si un vrai Python existe déjà, désactivez les alias (Paramètres > Applications > Alias d'exécution d'applications)."
    return 0
  fi
  # ((80)) Dépendances : depuis LE DÉPÔT, jamais une liste copiée en dur.
  # requirements.txt du dépôt s'il en a un un jour ; sinon extraction de
  # pyproject.toml ([project].dependencies avec leurs marqueurs — pip les
  # évalue lui-même). Régénérée dès que le pyproject est plus récent (un
  # pull suffit). Cas réel du 23/11 13:44 : rien n'était installé du tout
  # (« sans-requirements » quand le dépôt n'a pas de requirements.txt)
  # → ModuleNotFoundError 'ruamel'.
  local reqsrc="$maison/requirements.txt"
  local genreq="$RUNTIME_DIR/agent-requirements.txt"
  if [ ! -f "$reqsrc" ] && [ -f "$maison/pyproject.toml" ] && [ -n "$pycmd" ]; then
    if [ ! -f "$genreq" ] || [ "$maison/pyproject.toml" -nt "$genreq" ]; then
      if "$pycmd" -c 'import tomllib,sys;d=tomllib.load(open(sys.argv[1],"rb"));req=[l.strip() for l in d["project"].get("dependencies",[]) if l.strip()];open(sys.argv[2],"w",encoding="utf-8").write("\n".join(req)+"\n");print("DEPS=%d"%len(req))' "$maison/pyproject.toml" "$genreq" >>"$LAUNCHER_LOG" 2>&1; then
        log "• dépendances de l'agent extraites du pyproject du dépôt — plus jamais une liste copiée en dur."
      else
        rm -f "$genreq" 2>/dev/null || true
      fi
    fi
    [ -f "$genreq" ] && reqsrc="$genreq"
  fi
  if [ ! -f "$reqsrc" ]; then
    [ -f "$depsok" ] || touch "$depsok" 2>/dev/null || true
    return 0
  fi
  # Un marqueur « sans-requirements » (ou vide : l'ancien sh) est périmé
  # depuis le (80) — la source existe maintenant, on retente pour de vrai.
  if [ -f "$depsok" ] && ! grep -qs . "$depsok"; then rm -f "$depsok" 2>/dev/null || true; fi
  # ((83)) FINI le verrou horaire : après un échec, chaque démarrage
  # RE-TENTE l'installation — l'ancien « au plus tôt dans 1 h » figeait la
  # panne pendant que l'utilisatrice relançait deux fois de suite (cas
  # réel du 23/11 : deux relances, toujours 'ruamel').
  venvpy="$maison/.venv/bin/python"
  # Le marqueur « venv » sans venv réel ne ment pas deux fois : on repart.
  if [ -f "$depsok" ] && grep -q venv "$depsok" 2>/dev/null && [ ! -x "$venvpy" ]; then
    rm -f "$depsok" 2>/dev/null || true
  fi
  # ((84)) PREUVE PERMANENTE : le marqueur peut mentir — écrit par un boot
  # où pip a « réussi » dans un AUTRE python que celui qui lance l'agent
  # (cas réel du ps1 : deps dans le portable, lancement dans le venv).
  # Une preuve par import (< 1 s) à chaque démarrage ; si elle rate, le
  # marqueur est invalidé et l'installation se refait ICI.
  if [ -f "$depsok" ]; then
    pp="${venvpy:-}"; [ -x "$pp" ] || pp="${pycmd:-}"
    if [ -n "$pp" ] && ! "$pp" -c "import ruamel.yaml" >/dev/null 2>&1; then
      log "• le marqueur des dépendances ment : ruamel.yaml ne s'importe pas dans le python qui lance l'agent — invalidation, réinstallation immédiate."
      rm -f "$depsok" 2>/dev/null || true
    fi
  fi
  if [ ! -x "$venvpy" ]; then
    touch "$depsflag" 2>/dev/null || true
    log "• création de l'environnement python dédié de l'agent (.venv — isolé du python système)…"
    if command -v timeout >/dev/null 2>&1; then
      timeout 120 "$pycmd" -m venv "$maison/.venv" >>"$LAUNCHER_LOG" 2>&1
    else
      "$pycmd" -m venv "$maison/.venv" >>"$LAUNCHER_LOG" 2>&1
    fi && [ -x "$venvpy" ] \
      && log "  environnement dédié prêt — vos autres installations python ne sont pas touchées." \
      || log "  ATTENTION : création de l'environnement dédié impossible (module venv absent ? python3-venv à installer ?) — repli sur le python système."
    [ -x "$venvpy" ] && venvpy="$maison/.venv/bin/python" || venvpy=""
  elif [ ! -x "$venvpy" ]; then
    venvpy=""
  fi
  # Dépendances : dans l'environnement dédié s'il existe, sinon système
  # (repli dit clairement). Marquées « réussies » uniquement sur code 0.
  if [ ! -f "$depsok" ]; then
    touch "$depsflag" 2>/dev/null || true
    local piprc=1
    if [ -n "$venvpy" ]; then
      log "• installation des dépendances python de l'agent (environnement dédié, 10 min max — 45 paquets chez l'amont)…"
      if command -v timeout >/dev/null 2>&1; then
        timeout 600 "$venvpy" -m pip install -r "$reqsrc" >>"$LAUNCHER_LOG" 2>&1 && piprc=0
      else
        "$venvpy" -m pip install -r "$reqsrc" >>"$LAUNCHER_LOG" 2>&1 && piprc=0
      fi
    else
      log "• installation des dépendances python de l'agent (python système — repli, 10 min max — 45 paquets chez l'amont)…"
      if command -v timeout >/dev/null 2>&1; then
        if timeout 600 pip3 install -r "$reqsrc" >>"$LAUNCHER_LOG" 2>&1 \
           || timeout 600 python3 -m pip install -r "$reqsrc" >>"$LAUNCHER_LOG" 2>&1; then
          piprc=0
        fi
      else
        if pip3 install -r "$reqsrc" >>"$LAUNCHER_LOG" 2>&1 \
           || python3 -m pip install -r "$reqsrc" >>"$LAUNCHER_LOG" 2>&1; then
          piprc=0
        fi
      fi
    fi
    if [ "$piprc" = "0" ]; then
      # ((83)) PREUVE PAR IMPORT : pip peut dire 0 sans que le python
      # importe vraiment (paquet tronqué, cache mensonger) — la cause
      # 'ruamel' n'est déclarée réglée que si le module s'importe.
      if "${venvpy:-python3}" -c "import ruamel.yaml" >/dev/null 2>&1; then
        if [ -n "$venvpy" ]; then printf 'venv' > "$depsok" 2>/dev/null || touch "$depsok"
        else printf 'systeme' > "$depsok" 2>/dev/null || touch "$depsok"; fi
        log "  dépendances installées et PROUVÉES par import (ruamel.yaml) — l'agent peut démarrer."
        # Le HEAD actuel devient la base des dépendances (réussies).
        [ -n "$househead" ] && printf '%s' "$househead" > "$RUNTIME_DIR/agent-deps-head.txt" 2>/dev/null || true
      else
        log "  ATTENTION : l'installation dit ok mais l'import de ruamel.yaml échoue — retenté au prochain démarrage."
        rm -f "$depsflag" 2>/dev/null || true
        return 0
      fi
    else
      # ((83)) L'échec montre SES dernières lignes (le journal pip complet
      # vit dans LAUNCHER_LOG) et ne verrouille plus : le prochain
      # démarrage retente.
      log "  ATTENTION : dépendances incomplètes — nouvelle tentative au prochain démarrage. Dernières lignes pip :"
      tail -n 3 "$LAUNCHER_LOG" 2>/dev/null | cut -c1-200 | sed 's/^/    /'
      rm -f "$depsflag" 2>/dev/null || true
      return 0
    fi
  fi
  # ── CERTIFICATION (refonte (69) D2) : la gateway doit PROUVER qu'elle
  # répond — allumage d'essai borné (90 s), sonde réelle du port de l'agent. Port déjà
  # occupé (votre agent en marche ?) → reporté : on ne certifie jamais sur
  # le processus de quelqu'un d'autre.
  local certok="$RUNTIME_DIR/agent-certifie.ok" certflag="$RUNTIME_DIR/agent-certif.flag"
  [ -f "$certok" ] && return 0
  if port_open "$AGENT_PORT"; then
    log "• certification de l'agent reportée : le port $AGENT_PORT est déjà occupé (votre Hermes est-il déjà en marche ?) — l'interface l'adoptera tant qu'il vit."
    return 0
  fi
  if [ -f "$certflag" ] && [ "$(( $(date +%s) - $(date -r "$certflag" +%s 2>/dev/null || echo 0) ))" -lt 3600 ]; then
    log "• certification de l'agent : tentative récente — prochaine tentative au plus tôt dans 1 h."
    return 0
  fi
  local certpy="$pycmd" certlog="$ROOT/db/agent-certification.log"
  [ -n "$venvpy" ] && certpy="$venvpy"
  touch "$certflag" 2>/dev/null || true
  mkdir -p "$ROOT/db" 2>/dev/null || true
  log "• certification de l'agent : allumage d'essai (90 s max)…"
  # ((78)) Commande officielle du projet amont : le runtime supervise
  # (python -m hermes_cli.main gateway run) allume lui-même le listener (webapp.port).
  # run_api.py en fichier était doublement faux : package `gateway` non
  # importable depuis son dossier (ModuleNotFoundError, cas réel du 23/11)
  # et module qui exige un appelant ayant initialisé l'autorité de session.
  # ((79)) PYTHONPATH : parité avec le ps1 (Add-AgentToPth) — sous Unix les
  # pythons normaux voient le cwd, on l'explicite quand même au cas où un
  # python « isolé » traîne (l'embeddable Windows ne cherche JAMAIS le cwd).
  ( cd "$maison" && PYTHONPATH="$maison${PYTHONPATH:+:$PYTHONPATH}" PYTHONIOENCODING=utf-8 exec "$certpy" -m hermes_cli.main --profile default gateway run --quiet >>"$certlog" 2>&1 ) &
  local trial=$! certup=0 i
  for i in $(seq 1 45); do
    sleep 2
    kill -0 "$trial" 2>/dev/null || break
    if port_open "$AGENT_PORT"; then certup=1; break; fi
  done
  if [ "$certup" = "1" ]; then
    log "  agent CERTIFIÉ : la gateway a répondu à l'essai — elle saura s'allumer toute seule."
    touch "$certok" 2>/dev/null || true
  else
    log "  ATTENTION : l'essai n'a pas répondu — $(tail -n 5 "$certlog" 2>/dev/null | grep -m 1 . || echo 'aucune sortie lue'). Nouvelle tentative au prochain démarrage (au plus tôt dans 1 h) ; détail : $certlog"
  fi
  # L'essai s'arrête TOUJOURS (notre pid, jamais celui de quelqu'un d'autre).
  kill "$trial" 2>/dev/null || true
  sleep 1
  kill -9 "$trial" 2>/dev/null || true
  return 0
}

# ── Démarrage des composants ─────────────────────────────────────────────
# exec : le PID enregistré EST le processus (cmdline exploitable, pas un
# sous-shell wrapper). nohup + </dev/null : survit à la fermeture du terminal.
start_chat() {
  if chat_healthy; then log "• mini-service déjà actif sur :$CHAT_PORT (adopté)"; state_set CHAT_OWNED 0; return 0; fi
  if port_open "$CHAT_PORT" || port_open "$FILES_PORT"; then
    die "les ports $CHAT_PORT/$FILES_PORT sont occupés par un autre programme alors que le service Hermes n'y répond pas. Libérez-les (ss -tlnp | grep -E '3003|3004')."
  fi
  log "• démarrage du mini-service (ports $CHAT_PORT/$FILES_PORT)…"
  # (88) Jeton de session du webapp de l'agent : depuis hermes-agent 0.21.x
  # avec webapp.enabled, la poignée de main /api/ws n'admet sur la boucle
  # locale QUE le jeton de session en ?token= (web_server_chat.py lit
  # ws.query_params.get("token")) ; l'en-tête Bearer reste pour le REST.
  # Le connecteur du mini-service lit ce jeton via HERMES_GATEWAY_TOKEN.
  # Maison qui porte le jeton (hermes_constants.get_hermes_home) :
  # HERMES_HOME sinon la plateforme — linux : ~/.hermes (+ suffixe
  # HERMES_DATA_DIR_SUFFIX). Écrit à la première utilisation du webapp
  # (webapp_listener.py : browser_session_token, 43 caractères).
  # Un HERMES_GATEWAY_TOKEN déjà réglé par l'utilisateur est respecté.
  if [ -n "${HERMES_GATEWAY_TOKEN:-}" ]; then
    log "• jeton de session webapp : déjà réglé par l'environnement — respecté"
  else
    # LOI 1 (revue P1-P7, B1) : le jeton n'est lu QUE dans <racine>/data —
    # l'ancienne liste sondait aussi ~/.hermes : le jeton d'une AUTRE
    # installation Hermes était injecté dans HERMES_GATEWAY_TOKEN.
    local gwf="" tok="" d
    for d in "${HERMES_HOME:-}"; do
      [ -n "$d" ] || continue
      if [ -f "$d/webapp/session-token" ]; then gwf="$d/webapp/session-token"; break; fi
    done
    if [ -n "$gwf" ]; then
      tok="$(tr -d '\r\n' <"$gwf" 2>/dev/null)" || tok=""
      if [ -n "$tok" ]; then
        export HERMES_GATEWAY_TOKEN="$tok"
        log "• jeton de session webapp : $gwf (${#tok} caractères)"
      else
        log "• jeton de session webapp : $gwf vide/illisible — mini-service en mode local"
      fi
    else
      log "• jeton de session webapp ABSENT (cherché : ${HERMES_HOME:-$HOME/.hermes})/webapp/session-token — la gateway ne l'a pas encore écrit ; mini-service en mode local"
    fi
  fi
  ( cd "$ROOT/mini-services/hermes-chat" && exec nohup bun index.ts >>"$CHAT_LOG" 2>&1 </dev/null ) &
  state_set CHAT_PID "$!"
  state_set CHAT_OWNED 1
  # 90 s (ancien 40) : une initialisation lente ne doit plus tuer la pile —
  # le service ouvre ses ports dès la première seconde, cette marge n'est
  # là QUE pour les cas extrêmes, et l'attente est visible (points / 10 s).
  wait_http "http://127.0.0.1:$CHAT_PORT/socket.io/?EIO=4&transport=polling" 200 90 "mini-service" \
    || { show_log_tail "$CHAT_LOG" "$CHAT_LOG.err"; die "le mini-service ne répond pas — consultez $CHAT_LOG"; }
}

start_ui() {
  local port; port="$(state_get UI_PORT)"
  if [ "$(http_code "http://127.0.0.1:$port/" 4)" = "200" ]; then
    log "• interface déjà active sur :$port (adoptée)"; state_set UI_OWNED 0; return 0
  fi
  if port_open "$port"; then die "le port $port est occupé sans servir l'interface — libérez-le."; fi
  if [ -f "$ROOT/.next/standalone/server.js" ]; then
    log "• démarrage de l'interface (build production) sur :$port…"
    ( cd "$ROOT" && PORT="$port" HOSTNAME=127.0.0.1 exec nohup bun .next/standalone/server.js >>"$UI_LOG" 2>&1 </dev/null ) &
    state_set UI_MODE "production"
  else
    log "• démarrage de l'interface (mode développement) sur :$port…"
    log "  (pour le mode production : npm run build une fois, puis relancez)"
    ( cd "$ROOT" && exec nohup ./node_modules/.bin/next dev -p "$port" >>"$UI_LOG" 2>&1 </dev/null ) &
    state_set UI_MODE "développement"
  fi
  state_set UI_PID "$!"
  state_set UI_OWNED 1
  # le premier build dev peut être long : 120 s de marge
  wait_http "http://127.0.0.1:$port/" 200 120 "interface ($(state_get UI_MODE))" \
    || { show_log_tail "$UI_LOG" "$UI_LOG.err"; die "l'interface ne répond pas — consultez $UI_LOG"; }
}

start_gateway() {
  local port; port="$(state_get GW_PORT)"
  local url="http://127.0.0.1:$port/"
  # Sert-elle déjà notre interface ? (passerelle existante, p.ex. système)
  if [ "$(http_code "$url" 4)" = "200" ]; then
    log "• passerelle déjà active sur :$port (adoptée)"; state_set GW_OWNED 0; return 0
  fi
  command -v caddy >/dev/null 2>&1 || die "« caddy » est introuvable et le port $port est libre — installez caddy (https://caddyserver.com) ou libérez une passerelle existante."
  if port_open "$port"; then die "le port $port est occupé sans servir l'interface — libérez-le."; fi
  # Caddyfile généré avec les ports choisis à l'exécution
  local cf="$RUNTIME_DIR/Caddyfile"
  sed -e "s|^http://127\.0\.0\.1:81, http://localhost:81 {|http://127.0.0.1:$port, http://localhost:$port {|" \
    -e "s#localhost:3000#localhost:$(state_get UI_PORT)#" \
    "$ROOT/Caddyfile" > "$cf"
  log "• démarrage de la passerelle Caddy sur :$port (→ interface :$(state_get UI_PORT))…"
  ( cd "$ROOT" && exec nohup caddy run --config "$cf" --adapter caddyfile >>"$GW_LOG" 2>&1 </dev/null ) &
  state_set GW_PID "$!"
  state_set GW_OWNED 1
  wait_http "$url" 200 20 "passerelle" || { show_log_tail "$GW_LOG" "$GW_LOG.err"; die "la passerelle ne répond pas — consultez $GW_LOG"; }
}

open_browser() {
  local url="$1" opener=""
  for c in xdg-open gio gnome-open kde-open wslview; do
    command -v "$c" >/dev/null 2>&1 && { opener="$c"; break; }
  done
  if [ -n "${BROWSER:-}" ] && command -v "${BROWSER%% *}" >/dev/null 2>&1; then
    nohup "$BROWSER" "$url" >/dev/null 2>&1 &
  elif [ -n "$opener" ]; then
    nohup "$opener" "$url" >/dev/null 2>&1 &
  else
    URL_DISPLAY="$url"
  fi
  log "• navigateur : $url"
}

# ── ARRÊT PROPRE ─────────────────────────────────────────────────────────
# Loi jamais bloqué (2026-11-22) : demande au mini-service de clore ses
# tours en vol AVANT l'arrêt — drapeau déposé, le service l'accuse en 500 ms
# (partiels persistés, événement terminal par écran), le lanceur attend
# au plus 8 s. Sans accusé (service déjà muet), on arrête sans attendre plus.
request_chat_drain() {
  [ -n "$(state_get CHAT_PID)" ] || return 0
  [ -f "$DRAIN_FLAG" ] || : > "$DRAIN_FLAG" 2>/dev/null || return 0
  log "• clôture des tours en vol avant l'arrêt (arret-propre.flag)…"
  local i
  for i in 1 2 3 4 5 6 7 8; do
    [ -f "$DRAIN_FLAG" ] || { log "• tours clôturés (le service a accusé)."; return 0; }
    sleep 1
  done
  log "• pas d'accusé en 8 s (service déjà muet ?) — arrêt forcé."
}

start_agent_runtime() {
  # (77) LE LANCEUR ALLUME L'AGENT. Déjà en marche : adopté sans rien
  # toucher. PID dans l'état pour l'arrêt propre.
  local maison="$ROOT/hermes-agent" apy up=0 cause
  if [ ! -d "$maison/.git" ] && [ ! -f "$maison/gateway/run_api.py" ]; then
    # Loi 2 (revue P1-P7, B2) : plus aucune mention de « vos clés » —
    # l'interface ne tourne JAMAIS sur des clés locales : sans agent, le
    # chat est éteint ([HERMES_OFFLINE]), le message le dit.
    set_sante_maillon agent "pas installé — chat éteint (relancez pour installer)"
    log "• agent : pas encore installé dans le dossier — le chat reste éteint ([HERMES_OFFLINE]) tant que le moteur n'est pas installé."
    return 0
  fi
  if port_open "$AGENT_PORT"; then
    set_sante_maillon agent "répond ($AGENT_PORT) — adopté"
    log "• agent : déjà en marche sur le port $AGENT_PORT — l'interface l'adopte."
    return 0
  fi
  # Revue P1-P7 (B22) : le chemin Python est recalculé ICI — l'ancien code
  # lisait $venvpy/$pycmd déclarés « local » dans d'autres fonctions (toujours
  # vides) : le lanceur ignorait .venv et le python portable, puis échouait
  # avec le python3 système (dépendances ailleurs). Ordre : venv → portable
  # → python3.
  if [ -x "$maison/.venv/bin/python" ]; then apy="$maison/.venv/bin/python"; fi
  if [ -z "$apy" ]; then
    local portdir="$RUNTIME_DIR/python-portable"
    if [ -x "$portdir/python/bin/python3" ]; then apy="$portdir/python/bin/python3"; fi
    [ -n "$apy" ] || { [ -x "$portdir/bin/python3" ] && apy="$portdir/bin/python3"; }
  fi
  [ -n "$apy" ] || apy="$(command -v python3 2>/dev/null || true)"
  if [ -z "$apy" ]; then
    set_sante_maillon agent "aucun python pour l'allumer — chat éteint"
    log "• agent : installé mais aucun python pour l'allumer — le chat reste éteint ce démarrage ([HERMES_OFFLINE])."
    return 0
  fi
  log "• démarrage de l'agent (moteur local) sur :$AGENT_PORT…"
  # (C1, plan 25/11 — constat n°1) Écouteur STABLE : sans bloc webapp dans
  # config.yaml, la gateway démarre sur un port ÉPHÉMÈRE que la sonde du
  # port de l'agent ci-dessus ne verra jamais. Pose idempotente avec le
  # port ((104)) ; HERMES_DISABLE_WEBAPP=1
  # bloque (installation spéciale) ; une ligne webapp: existante n'est
  # jamais réécrite.
  if [ -z "$HERMES_DISABLE_WEBAPP" ] && [ -n "$maison" ]; then
    local cfgw="$maison/config.yaml"
    if [ ! -s "$cfgw" ] || ! grep -q '^webapp:' "$cfgw" 2>/dev/null; then
      [ -s "$cfgw" ] && [ -n "$(tail -c1 "$cfgw" 2>/dev/null)" ] && printf '\n' >>"$cfgw"
      printf 'webapp:\n  enabled: true\n  port: %s\n' "$AGENT_PORT" >>"$cfgw"
      log "• écouteur webapp de l'agent posé (port $AGENT_PORT) : certification et chat le verront."
    fi
  fi
  # ((78)) Commande officielle amont (cf. l'essai de certification) : le
  # runtime supervise allume lui-même le listener (webapp.port).
  mkdir -p "$ROOT/db"
  ( cd "$maison" && PYTHONPATH="$maison${PYTHONPATH:+:$PYTHONPATH}" PYTHONIOENCODING=utf-8 exec "$apy" -m hermes_cli.main --profile default gateway run --quiet >>"$ROOT/db/agent.log" 2>&1 ) &
  state_set AGENT_PID "$!"
  # Revue P1-P7 (B22) : la pile AGENT_OWNED 1 est posée — sinon l'agent
  # démarré ici n'était jamais supervisé ni arrêté proprement (do_stop ne
  # touche que ce que le lanceur possède).
  state_set AGENT_OWNED 1
  for _ in $(seq 1 45); do
    if port_open "$AGENT_PORT"; then up=1; break; fi
    pid_alive "$(state_get AGENT_PID)" || break
    sleep 1
  done
  if [ "$up" = 1 ]; then
    set_sante_maillon agent "répond ($AGENT_PORT)"
    log "  OK agent branché ($AGENT_PORT) — le moteur local tient la mémoire de vos tours."
  else
    cause="$(tail -5 "$ROOT/db/agent.log" 2>/dev/null | grep -v '^[[:space:]]*$' | tail -1)"
    [ -n "$cause" ] || cause="toujours muet après 45 s (ou processus terminé)"
    set_sante_maillon agent "n'a pas répondu — chat éteint (détail : db/agent.log)"
    log "  ATTENTION : l'agent n'a pas répondu en 45 s — $cause ; le chat reste éteint ce démarrage ([HERMES_OFFLINE], détail : db/agent.log)."
  fi
  return 0
}
do_stop() {
  log "Arrêt demandé…"
  request_chat_drain
  # 1. Ce qui reçoit le trafic d'abord : passerelle puis interface
  stop_tree GW_PID  "caddy run" TERM
  stop_tree UI_PID  "next dev|standalone/server\.js|next-server" TERM
  # 2. Battement : laisse les réponses en vol se terminer
  sleep 1
  # 3. Le mini-service EN DERNIER : son handler SIGTERM fait le
  #    checkpoint WAL (données intégrées au fichier SQLite principal)
  stop_tree CHAT_PID "bun index\.ts|hermes-chat/index" TERM
  stop_tree AGENT_PID "hermes_cli\.main.*gateway" TERM
  wait_tree_gone CHAT_PID "bun index\.ts|hermes-chat/index" 10
  wait_tree_gone UI_PID  "next dev|standalone/server\.js|next-server" 10
  wait_tree_gone GW_PID  "caddy run" 10
  wait_tree_gone AGENT_PID "hermes_cli\.main.*gateway" 10
  rm -f "$STATE_FILE" "$RUNTIME_DIR"/*.pid 2>/dev/null
  # Composants adoptés (OWNED=0) : volontairement NON arrêtés — ils
  # n'ont pas été démarrés par ce lanceur.
  log "Arrêt terminé."
}

# ── SURVEILLANCE ─────────────────────────────────────────────────────────
# Santé = l'endpoint répond. Un PID disparu avec un service qui répond →
# simple ré-adoption (pas une grève). Une grève = service inaccessible.
supervise_one() { # nom fn_healthy fn_start var_owned ref_compteur
  local name="$1" healthy="$2" start="$3" owned_var="$4"
  local -n count_ref="$5"
  [ "$(state_get "$owned_var")" = "1" ] || return 0
  if "$healthy"; then
    local pvar="${owned_var%_OWNED}_PID"
    if ! pid_alive "$(state_get "$pvar")"; then
      log "• $name répond mais son PID a changé → ré-adopté (pas de grève)"
      state_set "$owned_var" 0
    fi
    return 0
  fi
  if [ "$((count_ref + 1))" -gt "$MAX_RESTARTS" ]; then
    log "⚠ $name : trop de redémarrages — arrêt propre de tout."
    do_stop; exit 1
  fi
  count_ref=$((count_ref + 1))
  log "⚠ $name inaccessible → redémarrage ($count_ref/$MAX_RESTARTS)"
  "$start"
}

supervise() {
  local n_gw=0 n_ui=0 n_chat=0 maj_demandee=0
  log "Surveillance active (Ctrl-C ou fermeture de cette fenêtre = arrêt propre)."
  trap 'log "Signal reçu — arrêt propre."; do_stop; exit 0' INT TERM HUP
  while :; do
    sleep 5
    # Mise à jour demandée depuis l'interface (Paramètres → Système) :
    # arrêt propre, mise à jour GitHub + reconstruction si nécessaire, relance.
    if [ -f "$MAJ_FLAG" ]; then
      rm -f "$MAJ_FLAG" 2>/dev/null
      maj_demandee=1
      MAJ_ENCOURS=1
      maj_log "MAJ DEBUT - demande ramassée par le lanceur"
      log "• mise à jour demandée depuis l'interface — arrêt, mise à jour GitHub, relance (1 à 2 minutes)."
      break
    fi
    supervise_one "passerelle"   gw_healthy   start_gateway GW_OWNED   n_gw
    supervise_one "interface"    ui_healthy   start_ui      UI_OWNED   n_ui
    supervise_one "mini-service" chat_healthy start_chat    CHAT_OWNED n_chat
  done
  if [ "$maj_demandee" = "1" ]; then
    log "Arrêt pour mise à jour (demandée depuis l'interface) — données sauvegardées."
    do_stop
    maj_log "services arrêtés — mise à jour GitHub puis relance…"
    sleep 1
    SANS_NAVIGATEUR=1
    do_start || maj_log "MAJ ERREUR - échec de la relance (détail : $LAUNCHER_LOG)"
  fi
}

# ── COMMANDES ────────────────────────────────────────────────────────────
# Jeton de service (Lot 1, audit L1-1) : généré UNE FOIS puis persisté dans
# desktop/runtime/service-token.env — injecté au mini-service
# (HERMES_SERVICE_TOKEN) et à l'interface (NEXT_PUBLIC_SERVICE_TOKEN, lu par
# Next au build/dev). Sans lui, le service reste protégé par les gardes
# d'origine boucle locale, mais le lanceur ferme la porte à toute page tierce.
SERVICE_TOKEN_FILE="$RUNTIME_DIR/service-token.env"
ensure_service_token() {
  SERVICE_TOKEN="$(grep '^HERMES_SERVICE_TOKEN=' "$SERVICE_TOKEN_FILE" 2>/dev/null | tail -1 | cut -d= -f2-)"
  if [ -z "$SERVICE_TOKEN" ]; then
    SERVICE_TOKEN="$(od -An -N16 -tx1 /dev/urandom | tr -d ' \n')"
    printf 'HERMES_SERVICE_TOKEN=%s\n' "$SERVICE_TOKEN" > "$SERVICE_TOKEN_FILE"
    log "• jeton de service généré et persisté ($SERVICE_TOKEN_FILE)"
  fi
  export HERMES_SERVICE_TOKEN="$SERVICE_TOKEN"
  export NEXT_PUBLIC_SERVICE_TOKEN="$SERVICE_TOKEN"
  # L'interface embarque le jeton à la BUILD (NEXT_PUBLIC_* inliné) : si le
  # build existant a été fait avec un autre jeton (ou avant ce mécanisme),
  # il doit être reconstruit — sinon l'interface présenterait un jeton refusé.
  if [ -f "$ROOT/.next/standalone/server.js" ]; then
    local built
    built="$(head -1 "$ROOT/.next/service-token" 2>/dev/null || true)"
    if [ "$built" != "$SERVICE_TOKEN" ]; then
      log "• jeton de service changé depuis le dernier build — reconstruction de l'interface…"
      rm -rf "$ROOT/.next"
    fi
  fi
}

do_status() {
  echo "── Hermes Web ─────────────────────────────────────"
  if [ ! -f "$STATE_FILE" ]; then
    echo "  état      : arrêté (aucune pile enregistrée)"
  else
    echo "  adresse   : http://127.0.0.1:$(state_get GW_PORT)/"
    echo "  interface : port $(state_get UI_PORT) ($(state_get UI_MODE)), mini-service : $CHAT_PORT/$FILES_PORT"
    local pid
    for spec in "GW_PID:caddy run:GW_OWNED:passerelle" "UI_PID:next dev|server.js:UI_OWNED:interface" "CHAT_PID:index.ts:CHAT_OWNED:mini-service" "AGENT_PID:run_api.py:AGENT_OWNED:agent"; do
      IFS=: read -r var marker owned name <<<"$spec"
      pid="$(state_get "$var")"
      if pid_alive "$pid" && our_process "$pid"; then echo "  $name : actif (pid $pid, à nous)"
      elif [ "$(state_get "$owned")" = "0" ]; then echo "  $name : actif (externe/adopté)"
      else echo "  $name : ARRÊTÉ"; fi
    done
  fi
  echo "── derniers logs ($LAUNCHER_LOG) ──────────────────"
  tail -n 8 "$LAUNCHER_LOG" 2>/dev/null || echo "  (vide)"
}

# ((89)) Maison de l'agent déterministe, DANS le dossier : <racine>/data
# toujours (choix tranché : tout vit dans le dossier, quel que soit le mode
# de lancement). HERMES_HOME est exportée : agent et mini-service héritent.
# /data/ est hors git.
# LOI 1 (revue P1-P7, B1) : AUCUNE migration depuis une autre installation
# Hermes (~/.hermes, HERMES_HOME hérité d'une console étrangère) — le lanceur
# copiait le dossier ENTIER (config, jeton du webapp, clés) d'une installation
# voisine : données mélangées entre installations. <racine>/data est créé
# VIDE si absent ; c'est la seule maison connue.
set_agent_home() {
  local dh="$ROOT/data"
  if port_open "$AGENT_PORT"; then
    log "• maison de l'agent : agent déjà en marche sur $AGENT_PORT — maison non migrée ce boot (arrêtez tout, puis relancez, pour migrer)."
    [ -n "${HERMES_HOME:-}" ] || export HERMES_HOME="$dh"
    return 0
  fi
  mkdir -p "$dh"
  export HERMES_HOME="$dh"
  log "• maison de l'agent : $dh (dans le dossier, (89)) — plus aucune dépendance à la console de lancement, aucune lecture d'une autre installation."
}

do_start() {
  ensure_service_token
  check_deps
  # ((89)) Maison de l'agent : déterministe, dans le dossier — AVANT le
  # moindre démarrage de composant (mini-service lit le jeton, agent hérite).
  set_agent_home
  # Phase 0 (refonte (68)) : prérequis vérifiés et AFFICHÉS (✓/✗) + écrits
  # dans le manifeste — avant le moindre démarrage de composant.
  phase_prerequis

  # Drapeau resté posé (demande faite sans lanceur vivant) : le démarrage fait
  # de toute façon la mise à jour GitHub — le retirer évite une relance
  # supplémentaire dès le premier cycle de surveillance.
  rm -f "$MAJ_FLAG" 2>/dev/null

  # Revue P1-P7 (B22) : le test LAUNCHER_PID arrive AVANT la mise à jour
  # GitHub — l'ancien ordre exécutait git fetch/merge, rm -rf .next et
  # npm run build AVANT de vérifier qu'un lanceur vivant tenait déjà la
  # pile : relancer le script pendant que la pile vit détruisait .next
  # sous le serveur actif. Le test périmé/vivant reste complet ici.
  local pid debut scriptmt
  pid="$(state_get LAUNCHER_PID)"
  if pid_alive "$pid" && our_process "$pid" && grep -aq "hermes-ui" "/proc/$pid/cmdline" 2>/dev/null; then
    # Début du processus (epoch) : /proc/PID (ctime = démarrage) — Linux
    # uniquement ; sans cette donnée, comportement simple conservé.
    debut="$(stat -c %Y "/proc/$pid" 2>/dev/null || true)"
    scriptmt="$(stat -c %Y "$0" 2>/dev/null || true)"
    if [ -n "$debut" ] && [ -n "$scriptmt" ] && [ $((scriptmt - debut)) -gt 5 ]; then
      log "REPRISE EN MAIN : un lanceur périmé tourne encore (pid $pid, son script est plus récent sur disque) — arrêt de l'ancien lanceur et de sa pile, puis redémarrage avec le code à jour."
      kill "$pid" 2>/dev/null || true
      sleep 2
      if pid_alive "$pid"; then kill -9 "$pid" 2>/dev/null || true; sleep 1; fi
    else
      log "Pile déjà démarrée (lanceur pid $pid) — ouverture du navigateur uniquement."
      open_browser "http://127.0.0.1:$(state_get GW_PORT)/"
      echo "Hermes Web est déjà lancé : http://127.0.0.1:$(state_get GW_PORT)/"
      echo "  Rien à relancer. (Pour REMPLACER le lanceur : fermez sa fenêtre puis relancez ce fichier.)"
      sleep 8
      return 0
    fi
  fi

  # Mise à jour GitHub (même idiome que le lanceur Windows : fusion rapide
  # ff-only ; en cas d'écart local, version locale conservée sans toucher).
  # (audit 2026-11-21) apres initialisé : sous set -u, un git fetch qui
  # échoue (réseau coupé) laissait apres non définie et la comparaison
  # avala fin « unbound variable » — arrêt brutal, ni marqueur MAJ ni
  # relance de la pile.
  # ── bloc maj (debut epreuve) ──
  # ((85)) LE DEPOT DU PROJET EST LA REFERENCE — en dur (surcharge
  # d'epreuve : HERMES_FORK_URL). origin est réaligné s'il pointait
  # ailleurs, et la comparaison porte sur origin/main explicite — plus
  # jamais sur la branche suivie (@{u}), qui peut pointer une référence
  # morte pendant que GitHub avance (cas réel du 23/11 15:32 : « a jour »
  # éternellement vrai, aucune réparation ne pouvait jamais arriver).
  # ((86)) le test origin est NORMALISÉ (sans « .git » final, sans « / »
  # traînant, casse unifiée) : un MÊME dépôt écrit différemment n'est pas
  # « ailleurs » ; le fetch raté est retenté SANS identifiants enregistrés
  # (un jeton périmé peut seul bloquer un dépôt public) et l'échec final
  # affiche SA dernière ligne git — plus jamais muet (cas réel du 23/11
  # 15:55 : 13 secondes, aucune cause dite).
  local avant="" apres="" fork="" urlactuel="" branche="" okfetch=0 errf=""
  # ((102)) adresse corrigee : « drummon t » n'existe pas, origin etait
  # realigne sur un 404 a chaque demarrage (cf. hermes-ui.ps1, meme correctif).
  fork="${HERMES_FORK_URL:-https://github.com/auriannedrumont-eng/hermes_ui.git}"
  urlactuel="$(git -C "$ROOT" remote get-url origin 2>/dev/null || echo '')"
  if [ -z "$urlactuel" ]; then
    git -C "$ROOT" remote add origin "$fork" 2>/dev/null || true
  elif [ "$(printf '%s' "$urlactuel" | sed 's/\.git$//;s/\/$//' | tr '[:upper:]' '[:lower:]')" != "$(printf '%s' "$fork" | sed 's/\.git$//;s/\/$//' | tr '[:upper:]' '[:lower:]')" ]; then
    log "• origin pointait ailleurs ($urlactuel) — réaligné sur le dépôt du projet."
    git -C "$ROOT" remote set-url origin "$fork" 2>/dev/null || true
  fi
  avant="$(git -C "$ROOT" rev-parse HEAD 2>/dev/null)"
  maj_log "consultation de GitHub…"
  errf="$RUNTIME_DIR/fetch-erreur.txt"; : >"$errf" 2>/dev/null || errf=/dev/null
  if [ -n "$avant" ] && git -C "$ROOT" fetch --quiet origin 2>>"$errf"; then
    okfetch=1
  elif [ -n "$avant" ] && git -C "$ROOT" -c credential.helper= fetch --quiet origin 2>>"$errf"; then
    okfetch=1
    log "  téléchargement réussi SANS vos identifiants enregistrés — ils sont périmés et bloquent GitHub. Remède : Gestionnaire d'identifiants Windows > Identifiants Windows > supprimez l'entrée git:https://github.com (le dépôt du projet est public)."
    maj_log "téléchargement réussi sans identifiants enregistrés — identifiants périmés à supprimer"
  fi
  if [ "$okfetch" = "1" ]; then
    apres="$(git -C "$ROOT" rev-parse 'origin/main' 2>/dev/null)"
    branche="$(git -C "$ROOT" rev-parse --abbrev-ref HEAD 2>/dev/null || echo '?')"
    log "• vérifié : branche $branche · dossier ${avant:0:7} · dépôt ${apres:0:7}"
    if [ -n "$apres" ] && [ "$apres" != "$avant" ]; then
      if git -C "$ROOT" merge --ff-only "$apres" >/dev/null 2>&1; then
        log "• mise à jour appliquée : $(git -C "$ROOT" diff --name-only "$avant" "$apres" 2>/dev/null | grep -c . || echo '?') fichier(s) récupéré(s)"
        maj_log "mise à jour appliquée : $(git -C "$ROOT" diff --name-only "$avant" "$apres" 2>/dev/null | grep -c . || echo '?') fichier(s) récupéré(s)"
        # Code de l'interface modifié → reconstruction du build production.
        if git -C "$ROOT" diff --name-only "$avant" "$apres" 2>/dev/null | grep -qE '^(src|public)/|^(package|next\.config|postcss\.config|tailwind\.config|tsconfig)'; then
          if [ -f "$ROOT/.next/standalone/server.js" ]; then
            log "  code de l'interface modifié : reconstruction du build production…"
            maj_log "code de l'interface modifié — reconstruction (1 à 3 minutes)…"
            rm -rf "$ROOT/.next"
            ( cd "$ROOT" && npm run build >>"$LOG_DIR/build.log" 2>&1 ) \
              && { log "  reconstruction terminée."; maj_log "reconstruction terminée"; echo "$SERVICE_TOKEN" > "$ROOT/.next/service-token"; } \
              || { log "  ATTENTION : reconstruction échouée — mode développement au démarrage (voir logs/build.log)."; maj_log "ATTENTION - reconstruction échouée — mode développement au démarrage"; }
          fi
        fi
        # Le lanceur lui-même a-t-il changé ? bash a déjà lu ce script en
        # mémoire : sans relance, le vieux code resterait en service un
        # démarrage de plus (cas réel du 23/11 côté Windows : « Python absent »
        # affiché par le lanceur d'avant pendant que la mise à jour apportait
        # l'installateur). exec remplace la session par le NOUVEAU lanceur,
        # même fenêtre ; la variable d'environnement (conservée par exec)
        # interdit toute boucle de relances.
        if git -C "$ROOT" diff --name-only "$avant" "$apres" 2>/dev/null | grep -q '^desktop/hermes-ui\.sh$'; then
          if [ "${HERMES_RELANCE:-0}" != "1" ]; then
            export HERMES_RELANCE=1
            log "  le lanceur lui-même a été mis à jour : relance automatique avec la nouvelle version…"
            log "  (la fenêtre se rouvre toute seule — rien d'autre à faire)"
            maj_log "lanceur mis à jour — relance automatique avec la nouvelle version"
            sleep 1
            exec bash "$0" start
          fi
        fi
      else
        log "• ATTENTION : nouvelle version disponible mais non appliquée (fichiers locaux modifiés) — version locale conservée."
        maj_log "ATTENTION - nouvelle version disponible mais non appliquée — version locale conservée"
      fi
    else
      maj_log "déjà à jour — aucune nouvelle version sur GitHub"
    fi
  else
    # ((86)) l'échec final dit SA cause : la dernière ligne git réelle
    local detailfetch=""
    detailfetch="$(grep -v '^$' "$errf" 2>/dev/null | tail -n 1 || true)"
    [ -n "$detailfetch" ] || detailfetch="(aucune sortie git)"
    log "  pas de mise à jour récupérée (réseau ou connexion GitHub) — version locale conservée. Détail : $detailfetch"
    maj_log "GitHub injoignable — version locale conservée"
  fi
  # ── bloc maj (fin epreuve) ──

  # Installation de l'agent dans le dossier de l'application (§9 (63),
  # décision : « pas de déplacement de mon hermes actuel — l'interface
  # installe une copie fraîche dans son dossier ») : clone officiel dans
  # hermes-agent/, zéro contact avec les installations existantes.
  install_agent_fresh

  # Verrou périmé (plantage sauvage précédent) : nettoie les restes éventuels
  if [ -f "$STATE_FILE" ]; then
    log "Verrou d'une session précédente trouvé — nettoyage des restes éventuels."
    stop_tree UI_PID  "next dev|standalone/server\.js|next-server" TERM
    stop_tree CHAT_PID "bun index\.ts|hermes-chat/index" TERM
    stop_tree GW_PID  "caddy run" TERM
    stop_tree AGENT_PID "hermes_cli\.main.*gateway" TERM
    sleep 1
    rm -f "$STATE_FILE" "$RUNTIME_DIR"/*.pid 2>/dev/null
  fi

  # Choix des ports mobiles AVANT le moindre démarrage (tout ou rien)
  local gw ui
  gw="$(pick_port "${GW_PORTS[@]}")"; [ -n "$gw" ] || die "aucun port libre pour la passerelle (essayés : ${GW_PORTS[*]})."
  ui="$(pick_port "${UI_PORTS[@]}")"; [ -n "$ui" ] || die "aucun port libre pour l'interface (essayés : ${UI_PORTS[*]})."
  state_set GW_PORT "$gw"; state_set UI_PORT "$ui"
  state_set LAUNCHER_PID "$$"
  log "════ Démarrage Hermes Web (passerelle :$gw, interface :$ui) ════"

  maj_log "relance des services…"
  start_chat
  set_sante_maillon service "répondu"
  start_ui
  set_sante_maillon interface "répondu"
  start_gateway
  set_sante_maillon passerelle "répondu"
  # Chemin COMPLET (refonte (69)) : la vraie liaison que la page utilise —
  # la poignée de main temps réel à travers la passerelle, sur le chemin
  # dédié de la socket ((197) : /socket.io/* → 3003, plus d'étiquette).
  # Le « OK passerelle » à l'ancienne ne prouvait que la PAGE, pas cette
  # liaison : c'est elle qui disait « Hors ligne » à l'écran (23/11).
  via="$(http_code "http://127.0.0.1:$gw/socket.io/?EIO=4&transport=polling" 6)"
  if [ "$via" = "200" ]; then
    set_sante_maillon passerelle "répondue — page ET liaison temps réelle vérifiées"
    log "  OK liaison temps réelle à travers la passerelle vérifiée"
  else
    set_sante_maillon passerelle "page OK mais liaison temps réelle muette (code $via)"
    log "  ATTENTION : liaison temps réelle muette à travers la passerelle (code $via) — l'onglet dirait « Hors ligne »"
  fi
  # Agent : LE LANCEUR L'ALLUME (77), puis la sonde du port tranche la vérité
  # du live (branché sur le nôtre, sur le vôtre déjà en marche, ou muet).
  start_agent_runtime
  if port_open "$AGENT_PORT"; then set_sante_maillon agent "répond ($AGENT_PORT)"; else set_sante_maillon agent "ne répond pas ($AGENT_PORT)"; fi
  write_sante "pret"
  if [ "${SANS_NAVIGATEUR:-0}" = "1" ]; then
    # Le lanceur lui-même fait-il partie de ce qui vient d'être reçu ? Dans
    # ce cas il continue de tourner en mémoire avec l'ancien code : la
    # prochaine mise à jour serait muette tant qu'on ne le relance pas.
    if [ -n "$avant" ] && [ -n "$apres" ] && git -C "$ROOT" diff --name-only "$avant" "$apres" 2>/dev/null | grep -q '^desktop/hermes-ui\.sh'; then
      maj_log "remarque - le lanceur lui-même a été mis à jour : fermez sa fenêtre puis relancez Hermes-Web.sh (une seule fois) pour que les PROCHAINES mises à jour s'affichent en direct."
      log "• le lanceur lui-même a été mis à jour — fermez sa fenêtre puis relancez Hermes-Web.sh (une seule fois)."
    fi
    maj_log "MAJ OK - pile relancée, rafraîchissez l'onglet Hermes (F5) pour charger la nouvelle version."
    log "• pile relancée après mise à jour — rafraîchissez votre onglet Hermes (F5) pour charger la nouvelle version."
  else
    open_browser "http://127.0.0.1:$gw/"
  fi

  echo ""
  echo "  ┌────────────────────────────────────────────────┐"
  echo "  │  Hermes Web est prêt : http://127.0.0.1:$gw/"
  if [ -n "$URL_DISPLAY" ]; then
    echo "  │  Aucun navigateur détecté — ouvrez l'URL       │"
    echo "  │  ci-dessus manuellement.                       │"
  fi
  echo "  │  Fermez cette fenêtre (ou Ctrl-C) pour tout    │"
  echo "  │  arrêter PROPREMENT (données sauvegardées).    │"
  echo "  └────────────────────────────────────────────────┘"

  supervise
}

case "${1:-start}" in
  start)   do_start ;;
  stop)    do_stop ;;
  status)  do_status ;;
  restart) do_stop; sleep 1; do_start ;;
  *) echo "Usage : $0 {start|stop|status|restart}"; exit 2 ;;
esac
