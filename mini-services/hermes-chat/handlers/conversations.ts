// Handlers « conversations » — extraits d'index.ts (découpage 2026-11, FORK.md §10).
// Pose ses socket.on(...) via register*(socket) ; les identifiants libres
// (ctx.store, ctx.io, ctx.connector, helpers du tour, vues wire) viennent du contexte
// partagé handlers/context.ts — câblé une fois par index.ts.
import type { Socket } from "socket.io";
import { realpathSync, statSync } from "node:fs";
import { normalizeDiskPath } from "../store-messages";
import { nomDejaPris } from "../project-name";
import { ctx } from "./context";
import { repondre } from "./reponse";
import type { Attachment, ChatMessage, Project, TurnSettings } from "../types";
import type { ModeConfig } from "../modes";

/** F-59 (J5) : valide un chemin de liaison disque — dossier EXISTANT
 *  uniquement (realpath suit les liens symboliques AVANT la vérification).
 *  ((107), 26/11) la borne HOME est levée : cohérente avec la navigation
 *  tous disques ((31), /disk/drives + /disk/list) — lier ce que l'on peut
 *  naviguer. L'endpoint reste jeton + 127.0.0.1 ; rien n'est lu ni déplacé
 *  à la liaison (noms seuls). */
function validDiskPath(raw: unknown): string | null {
  if (typeof raw !== "string" || !raw.trim()) return null;
  try {
    const target = realpathSync(raw);
    if (!statSync(target).isDirectory()) return null;
    return target;
  } catch {
    return null;
  }
}


/** ((108)) Supprime une conversation PARTOUT : pièces jointes, artefacts,
 *  partages et ligne interface, PUIS sa session moteur (best-effort — un
 *  échec réseau ne bloque jamais la suppression interface ; l'orphelin
 *  resterait visible dans le vidage manuel de data\state.db). */
async function supprimerConversationPartout(
  id: string,
): Promise<{ ok: boolean; erreurs: string[] }> {
  const attachments = ctx.store.conversationAttachments(id);
  const artifactRows = ctx.store.deleteConversationArtifacts(id);
  ctx.deleteAttachmentFiles(attachments);
  ctx.deleteArtifactFiles(artifactRows);
  // Les liens de partage deviennent 410 Gone (snapshot conservé en base)
  ctx.store.revokeSharesOfConversation(id);
  ctx.store.deleteConversation(id);
  // ((108)) la session moteur part via le canal WS du connecteur
  // (session.mutate delete) — best-effort, jamais bloquant.
  return ctx.connector.deleteMotorSessionById(
    ctx.store.getConversationMotorSession(id)
  );
}


/** ((127)) Rangement d'une conversation à la création : dossier choisi dans la
 *  modale, projet d'accueil, ou verrou « la première conversation doit être
 *  rangée ». Feuille à part : le handler ne garde que l'émission socket.
 *  - dossier choisi → il gagne (le dossier EST le rangement) ;
 *  - projet → la conversation hérite du dossier du disque du projet ;
 *  - rien et base vide sans réglage → refus, avec le chemin du réglage. */
function resoudreRangementDeCreation(
  src: { projectId?: string | null; diskPath?: string | null },
  store: {
    getSetting(key: string): string | null;
    getProject(id: string): { diskPath?: string | null } | null;
    listConversations(): unknown[];
  }
): { projectId: string | null; diskPath: string | null } | { error: string } {
  const dossierChoisi = validDiskPath(src.diskPath);
  let projectId = src.projectId ?? null;
  if (!projectId && !dossierChoisi) {
    const defaultProjectId = (store.getSetting("hermes.conversations.defaultProject") ?? "").trim();
    if (defaultProjectId && store.getProject(defaultProjectId)) {
      projectId = defaultProjectId;
    } else if (store.listConversations().length === 0) {
      return {
        error:
          "Choisissez d'abord un dossier par défaut dans Paramètres → Interface — la première conversation doit être rangée.",
      };
    }
  }
  const project = projectId ? store.getProject(projectId) : null;
  return { projectId, diskPath: dossierChoisi ?? project?.diskPath ?? null };
}

// ── Découpage interne (audit CRAP 2026-11) ────────────────────────────────
// registerConversationsHandlers ne pose plus 24 socket.on() dans un seul
// corps : cinq sous-registres, un par domaine, chacun appelé dans l'ordre
// source d'origine. Les blocs sont VERBATIM (aucune ligne de handler modifiée) ;
// seuls les corps englobants changent. Le comportement à l'enregistrement,
// l'ordre de pose et les identifiants ctx.* sont inchangés.
// (30/11, P1) Chaque socket.on pose une FONCTION DE MODULE (corps VERBATIM,
// indentation d'origine conservée) : le registre ne garde que la pose.

/** Cycle de vie du fil : lister, créer, changer de mode, renommer, supprimer,
 *  ouvrir (avec historique + tour en vol), épingler, créer un fork, chercher,
 *  lister les artefacts d'une conversation. */
function registerConversationLifecycleHandlers(socket: Socket) {
socket.on("conversations:list", (cb) => conversationsList(socket, cb));

socket.on("conversations:create", (payload, maybeCb) => conversationsCreate(socket, payload, maybeCb));

socket.on("conversations:setMode", (payload, cb) => conversationsSetMode(socket, payload, cb));

socket.on("conversations:rename", (payload, cb) => conversationsRename(socket, payload, cb));

socket.on("conversations:delete", async (payload, cb) => conversationsDelete(socket, payload, cb));

socket.on("conversations:open", (payload, cb) => conversationsOpen(socket, payload, cb));

socket.on("conversations:export", (payload, cb) => conversationsExport(socket, payload, cb));

// ── Artefacts ─────────────────────────────────────────────────────────

socket.on("artifacts:list", (payload, cb) => artifactsList(socket, payload, cb));

socket.on("conversations:pin", (payload, cb) => conversationsPin(socket, payload, cb));

socket.on("conversations:fork", (payload, cb) => conversationsFork(socket, payload, cb));

socket.on("conversations:search", (payload, cb) => conversationsSearch(socket, payload, cb));
}

// ── Handlers posés par registerConversationLifecycleHandlers — un socket.on = une fonction de module
// (audit CRAP 30/11, P1) : corps VERBATIM, ordre source d'origine ; le registre
// ci-dessus ne garde que la pose.

function conversationsList(socket: Socket, cb?: (data: unknown) => void) {
  const conversations = ctx.store.listConversations();
  if (typeof cb === "function") cb({ conversations });
  else socket.emit("conversations:list", { conversations });
}

function conversationsCreate(
    socket: Socket,
    payload:
      | {
          projectId?: string | null;
          mode?: string;
          modeConfig?: unknown;
          /** ((127)) dossier de la conversation, choisi dans la modale quand
           *  la conversation naît HORS projet (chemin réel validé ici). */
          diskPath?: string | null;
        }
      | ((data: unknown) => void),
    maybeCb?: (data: unknown) => void
  ) {
    // Compat : emit("conversations:create", cb) sans payload
    const cb = typeof payload === "function" ? payload : maybeCb;
    const src = payload && typeof payload === "object" ? payload : {};
    // ((127)) Rangement : dossier choisi (modale hors projet), projet, ou verrou.
    const rangement = resoudreRangementDeCreation(src, ctx.store);
    if ("error" in rangement) {
      repondre(cb, { error: rangement.error });
      return;
    }
    // F-30 : le mode des nouvelles conversations part du client (réglage
    // hermes.modes.defaultMode) — résolu et borné ici (valeur inconnue → chat).
    const mode = ctx.resolveMode(src.mode);
    const modeConfig = ctx.normalizeModeConfig(src.modeConfig);
    const rounds = mode === "debate" ? (modeConfig.rounds ?? null) : null;
    const conversation = ctx.store.createConversation(
      "Nouvelle conversation",
      rangement.projectId,
      mode === "chat" ? undefined : mode,
      rounds,
      Object.keys(modeConfig).length ? modeConfig : null,
      rangement.diskPath,
    );
    if (typeof cb === "function") {
      cb({ conversation });
      // Autres onglets/sessions : le créateur a son ack — les fenêtres
      // restées ouvertes suivent (socket.emit n'atteignait que l'émetteur).
      socket.broadcast.emit("conversations:created", { conversation });
    } else ctx.io.emit("conversations:created", { conversation });
}

// ── Modes du compositeur (F-30) : change le mode d'une conversation ──
// Le client ne décide pas du traitement : il demande, le service résout
// (valeur inconnue → chat), borne les nombres et persiste. Diffusé à
// toutes les sessions — deux fenêtres suivent le même mode en direct.
function conversationsSetMode(
    socket: Socket,
    payload: {
      conversationId?: string;
      mode?: string;
      config?: unknown;
    },
    cb?: (data: unknown) => void
  ) {
    const conversationId = payload?.conversationId;
    if (!conversationId) {
      repondre(cb, { error: "conversationId requis" });
      return;
    }
    // Lot audit passe 2 : refus PROPRE pendant un tour en vol — changer de
    // mode au milieu d'un déroulé multi-voix modifiait conversationMode à
    // l'écran en pleine exécution (consignes incohérentes entre les voix).
    // Même contrat que chat:send : le client arrête (chat:stop) puis change.
    if (ctx.isRunning(conversationId)) {
      repondre(cb, { error: "Un tour est en cours — arrêtez-le avant de changer de mode" });
      return;
    }
    const mode = ctx.resolveMode(payload?.mode);
    const config = ctx.normalizeModeConfig(payload?.config);
    const rounds = mode === "debate" ? (config.rounds ?? null) : null;
    const conversation = ctx.store.setConversationMode(
      conversationId,
      mode,
      rounds,
      Object.keys(config).length ? config : null,
    );
    if (!conversation) {
      repondre(cb, { error: "Conversation introuvable" });
      return;
    }
    repondre(cb, { ok: true, conversation });
    ctx.io.emit("conversations:mode", {
      conversationId,
      mode,
      rounds,
      config,
      conversation,
    });
}

function conversationsRename(socket: Socket, payload: { id?: string; title?: string }, cb?: (data: unknown) => void) {
  const id = payload?.id;
  // (audit 2026-11-21) payload réseau : title peut arriver non-chaîne
  // (client bogué) — .trim() sur un nombre levait un TypeError qui tuait
  // le process (socket.io n'isole pas les listeners).
  const title = String(payload?.title ?? "").trim();
  if (!id || !title) {
    repondre(cb, { error: "id et title requis" });
    return;
  }
  const conversation = ctx.store.renameConversation(id, title.slice(0, 120));
  repondre(cb, { conversation });
  // F-14 (broadcast) : io.emit — le renommage doit atteindre les autres
  // onglets/sessions, pas seulement la socket qui l'a demandé.
  if (conversation) ctx.io.emit("conversations:renamed", { conversation });
}

async function conversationsDelete(socket: Socket, payload: { id?: string }, cb?: (data: unknown) => void) {
  const id = payload?.id;
  if (!id) {
    repondre(cb, { error: "id requis" });
    return;
  }
  // Garde (Lot 2, audit L2-4) : refuser pendant un tour en vol — un abort
  // suivi d'une suppression laissait le finally du tour réécrire ses lignes
  // dans une conversation déjà supprimée (données orphelines recréées).
  // Refus propre identique aux autres mutations (F-02) : l'utilisateur
  // arrête le tour, puis supprime.
  if (ctx.isRunning(id)) {
    repondre(cb, { error: "Un tour est en cours dans cette conversation — arrêtez-le avant de la supprimer" });
    return;
  }
  // ((108)) Suppression PARTOUT : interface (pièces jointes, artefacts,
  // partages, ligne) ET session moteur (base data\state.db du moteur).
  await supprimerConversationPartout(id);
  repondre(cb, { ok: true, id });
  // F-14 (broadcast) : la suppression doit atteindre toutes les sessions.
  ctx.io.emit("conversations:deleted", { id });
}

function conversationsOpen(socket: Socket, payload: { id?: string }, cb?: (data: unknown) => void) {
  const id = payload?.id;
  // (audit 2026-11-21) id absent → ack d'erreur, jamais un return nu :
  // le client restait sinon suspendu sur son spinner d'historique.
  if (!id) {
    repondre(cb, { error: "conversationId requis" });
    return;
  }
  // Revue P1-P7 : conversation inexistante → erreur explicite (l'ancien
  // code répondait un fil vide comme si de rien n'était).
  if (!ctx.store.getConversation(id)) {
    repondre(cb, { error: "Conversation introuvable" });
    return;
  }
  const messages = ctx.store.getMessages(id);
  ctx.attachArtifactCards(id, messages, true);
  const compact = ctx.compactInfoWire(id);
  // Ré-attache : les tours en vol de cette conversation (contenu accumulé
  // inclus) partent avec le snapshot — le client qui revit la conversation
  // pendant une génération raccroche le fil au lieu de voir un tour mort.
  const live = ctx.liveTurnsOf(id);
  if (typeof cb === "function") cb({ conversationId: id, messages, compact, live });
  else socket.emit("conversations:messages", { conversationId: id, messages, compact, live });
}

// Export Markdown (menu de la sidebar) : lecture seule — la conversation et
// son fil sans effet de bord (conversations:open change la conversation
// active côté client ; ici l'export d'une conversation en arrière-plan ne
// doit rien déplacer). Mêmes gardes que conversations:open.
function conversationsExport(socket: Socket, payload: { id?: string }, cb?: (data: unknown) => void) {
  const id = payload?.id;
  if (!id) {
    repondre(cb, { error: "conversationId requis" });
    return;
  }
  const conversation = ctx.store.getConversation(id);
  if (!conversation) {
    repondre(cb, { error: "Conversation introuvable" });
    return;
  }
  const messages = ctx.store.getMessages(id);
  ctx.attachArtifactCards(id, messages, true);
  repondre(cb, { conversation, messages });
}

// Toutes les versions d'artefacts d'une conversation (métadonnées, sans contenu)
function artifactsList(socket: Socket, payload: { conversationId?: string }, cb?: (data: unknown) => void) {
    const id = payload?.conversationId;
    if (!id) {
      repondre(cb, { artifacts: [] });
      return;
    }
    const rows = ctx.store.listConversationArtifacts(id);
    const artifacts = rows.map((r) => ctx.wireArtifact(id, r.key, r));
    repondre(cb, { artifacts });
}

// Épingle / détache une conversation (remonte en haut de la liste)
function conversationsPin(socket: Socket, payload: { id?: string; pinned?: boolean }, cb?: (data: unknown) => void) {
    const id = payload?.id;
    if (!id) {
      repondre(cb, { error: "id requis" });
      return;
    }
    const conversation = ctx.store.setPinned(id, !!payload?.pinned);
    if (!conversation) {
      repondre(cb, { error: "Conversation introuvable" });
      return;
    }
    repondre(cb, { conversation });
    // F-14 (broadcast) : l'épingle doit atteindre toutes les sessions.
    ctx.io.emit("conversations:pinned", { conversation });
}

// Duplique une conversation (entière ou jusqu'à un message donné)
function conversationsFork(
    socket: Socket,
    payload: { conversationId?: string; fromMessageId?: string },
    cb?: (data: unknown) => void
  ) {
    const conversationId = payload?.conversationId;
    if (!conversationId) {
      repondre(cb, { error: "conversationId requis" });
      return;
    }
    const forked = ctx.store.forkConversation(conversationId, payload?.fromMessageId);
    if (!forked) {
      repondre(cb, { error: "Conversation introuvable" });
      return;
    }
    repondre(cb, { conversation: forked });
    // F-14 (broadcast) : l'émetteur a son ack et ouvre la branche via
    // conversations:open — les autres onglets suivent via broadcast.
    socket.broadcast.emit("conversations:created", { conversation: forked });
}

// Recherche plein-texte dans le contenu des messages
function conversationsSearch(socket: Socket, payload: { query?: string }, cb?: (data: unknown) => void) {
    const q = (payload?.query ?? "").trim();
    const results = q.length >= 2 ? ctx.store.searchMessages(q) : [];
    repondre(cb, { results });
}

/** Projets & rangement : dossiers (créer/renommer/archiver/supprimer/réordonner,
 *  liaison disque bornée au HOME) et rangement d'une conversation dans un dossier. */
function registerProjectHandlers(socket: Socket) {
// ── Projets : rangement des conversations par projet (fork) ───────────

socket.on("projects:list", (cb) => projectsList(socket, cb));

socket.on("projects:create", (payload, cb) => projectsCreate(socket, payload, cb));

socket.on("projects:unlink", (payload, cb) => projectsUnlink(socket, payload, cb));

socket.on("projects:rename", (payload, cb) => projectsRename(socket, payload, cb));

socket.on("projects:setArchived", (payload, cb) => projectsSetArchived(socket, payload, cb));

socket.on("projects:delete", async (payload, cb) => projectsDelete(socket, payload, cb));

socket.on("projects:reorder", (payload, cb) => projectsReorder(socket, payload, cb));

socket.on("conversations:move", (payload, cb) => conversationsMove(socket, payload, cb));
}

// ── Handlers posés par registerProjectHandlers — un socket.on = une fonction de module
// (audit CRAP 30/11, P1) : corps VERBATIM, ordre source d'origine ; le registre
// ci-dessus ne garde que la pose.

function projectsList(socket: Socket, cb?: (data: unknown) => void) {
  const projects = ctx.store.listProjects();
  if (typeof cb === "function") cb({ projects });
  else socket.emit("projects:list", { projects });
}

function projectsCreate(
    socket: Socket,
    payload: { name?: string; parentId?: string | null; diskPath?: string | null },
    cb?: (data: unknown) => void
  ) {
    const name = (payload?.name ?? "").trim();
    if (!name) {
      repondre(cb, { error: "name requis" });
      return;
    }
    // F-59 : parenté explicite — le parent doit exister et être racine
    // (un seul niveau d'imbrication, cas limite plan §6).
    let parentId: string | null = null;
    if (payload?.parentId) {
      const parent = ctx.store.getProject(payload.parentId);
      if (!parent) {
        repondre(cb, { error: "Dossier parent introuvable" });
        return;
      }
      if (parent.parentId) {
        repondre(cb, { error: "Un sous-dossier ne peut pas contenir de dossier (un seul niveau)" });
        return;
      }
      parentId = parent.id;
    }
    // F-59 (J5) : liaison disque optionnelle — validée côté service
    // (dossier existant ; borne HOME levée ((107)), voir validDiskPath).
    let diskPath: string | null = null;
    if (payload?.diskPath) {
      diskPath = validDiskPath(payload.diskPath);
      if (!diskPath) {
        repondre(cb, { error: "Chemin de disque invalide (dossier introuvable ?)" });
        return;
      }
    }
    const pris = nomDejaPris(ctx.store.listProjects(), name, parentId);
    if (pris) {
      // Le champ de la sidebar reste ouvert : l'utilisateur corrige sur place.
      repondre(cb, { error: `Un dossier « ${pris} » existe déjà ici` });
      return;
    }
    const project = ctx.store.createProject(name, parentId, diskPath);
    repondre(cb, { project });
    ctx.io.emit("projects:created", { project });
}

// ((112), 28/11) : DÉLIER un dossier — le projet quitte la sidebar, RIEN
// n'est supprimé : les conversations repartent « Sans dossier », les
// sous-dossiers éventuels deviennent racines (store deleteProject, déjà
// couvert par son test), le disque et le moteur ne sont pas touchés. C'est
// le pendant doux de la suppression ((108)), demandé pour les cases à
// cocher : décocher ne doit jamais perdre une conversation.
function projectsUnlink(socket: Socket, payload: { diskPath?: string; id?: string }, cb?: (data: unknown) => void) {
    // Cible par identifiant (menu de la sidebar) ou par chemin (cases de
    // la modale) — même sémantique douce dans les deux cas.
    let cible: Project | null | undefined;
    if (typeof payload?.id === "string" && payload.id) {
      cible = ctx.store.getProject(payload.id);
      if (!cible) {
        repondre(cb, { error: "Dossier introuvable" });
        return;
      }
    } else {
      const dir = validDiskPath(payload?.diskPath);
      if (!dir) {
        repondre(cb, { error: "Chemin de disque invalide (dossier introuvable ?)" });
        return;
      }
      cible = ctx.store
        .listProjects()
        .find((p) => p.diskPath && normalizeDiskPath(p.diskPath) === normalizeDiskPath(dir));
      if (!cible) {
        repondre(cb, { error: "Aucun dossier lié à ce chemin" });
        return;
      }
    }
    ctx.store.deleteProject(cible.id);
    const projects = ctx.store.listProjects();
    repondre(cb, { ok: true, projects });
    ctx.io.emit("projects:updated", { projects });
}

function projectsRename(socket: Socket, payload: { id?: string; name?: string }, cb?: (data: unknown) => void) {
    const id = payload?.id;
    const name = (payload?.name ?? "").trim();
    if (!id || !name) {
      repondre(cb, { error: "id et name requis" });
      return;
    }
    const actuel = ctx.store.getProject(id);
    const pris = actuel
      ? nomDejaPris(ctx.store.listProjects(), name, actuel.parentId ?? null, id)
      : null;
    if (pris) {
      repondre(cb, { error: `Un dossier « ${pris} » porte déjà ce nom ici` });
      return;
    }
    const project = ctx.store.renameProject(id, name);
    if (!project) {
      repondre(cb, { error: "Projet introuvable" });
      return;
    }
    repondre(cb, { project });
    ctx.io.emit("projects:renamed", { project });
}

// F-60 : archive (ou désarchive) un dossier — la propagation au sous-arbre
// vit dans le store ; le broadcast `projects:updated` porte le projet cible
// (les sous-dossiers changent aussi : le front reçoit le drapeau via le
// refetch des listes actives ou lit le projet retourné).
function projectsSetArchived(socket: Socket, payload: { id?: string; archived?: boolean }, cb?: (data: unknown) => void) {
    const id = payload?.id;
    if (!id || typeof payload?.archived !== "boolean") {
      repondre(cb, { error: "id et archived requis" });
      return;
    }
    const project = ctx.store.setProjectArchived(id, payload.archived);
    if (!project) {
      repondre(cb, { error: "Dossier introuvable" });
      return;
    }
    if (typeof cb === "function") cb({ project, projects: ctx.store.listProjects() });
    ctx.io.emit("projects:updated", { project, projects: ctx.store.listProjects() });
}

// Supprime un projet : les conversations (du dossier et de ses sous-dossiers,
// ((108)) Suppression d'un dossier : SOUS-ARBRE entier — le dossier, ses
// sous-dossiers et TOUTES leurs conversations disparaissent (côté interface
// ET côté moteur : sessions supprimées via DELETE /api/sessions). Le
// broadcast emporte la liste complète à jour : le front remplace sa liste
// en un seul événement (pas de cascade côté client).
async function projectsDelete(socket: Socket, payload: { id?: string }, cb?: (data: unknown) => void) {
    const id = payload?.id;
    if (!id) {
      repondre(cb, { error: "id requis" });
      return;
    }
    if (!ctx.store.getProject(id)) {
      repondre(cb, { error: "Dossier introuvable" });
      return;
    }
    // ((108)) Cascade SOUS-ARBRE (demande explicite de l'utilisatrice) :
    // le dossier, ses sous-dossiers et TOUTES leurs conversations — côté
    // interface ET côté moteur (session via DELETE /api/sessions).
    const sousArbre = new Set([id]);
    let grossi = true;
    while (grossi) {
      grossi = false;
      for (const p of ctx.store.listProjects()) {
        if (p.parentId && sousArbre.has(p.parentId) && !sousArbre.has(p.id)) {
          sousArbre.add(p.id);
          grossi = true;
        }
      }
    }
    const aSupprimer = ctx.store
      .listConversations()
      .filter((c) => c.projectId && sousArbre.has(c.projectId));
    const enTour = aSupprimer.find((c) => ctx.isRunning(c.id));
    if (enTour) {
      repondre(cb, { error: "Un tour est en cours dans ce dossier — arrêtez-le avant de le supprimer" });
      return;
    }
    for (const c of aSupprimer) await supprimerConversationPartout(c.id);
    for (const pid of sousArbre) ctx.store.deleteProject(pid);
    const projects = ctx.store.listProjects();
    repondre(cb, { ok: true, id, projects });
    ctx.io.emit("projects:deleted", { id, projects });
}

function projectsReorder(socket: Socket, payload: { ids?: string[] }, cb?: (data: unknown) => void) {
    const ids = Array.isArray(payload?.ids)
      ? payload.ids.filter((x): x is string => typeof x === "string")
      : [];
    if (!ids.length) {
      repondre(cb, { error: "ids requis" });
      return;
    }
    const projects = ctx.store.reorderProjects(ids);
    repondre(cb, { projects });
    ctx.io.emit("projects:reordered", { projects });
}

// Déplace une conversation vers un projet (projectId null = « Sans projet »)
function conversationsMove(socket: Socket, payload: { id?: string; projectId?: string | null }, cb?: (data: unknown) => void) {
    const id = payload?.id;
    if (!id) {
      repondre(cb, { error: "id requis" });
      return;
    }
    const conversation = ctx.store.moveConversation(id, payload?.projectId ?? null);
    if (!conversation) {
      repondre(cb, { error: "Conversation ou projet introuvable" });
      return;
    }
    repondre(cb, { conversation });
    ctx.io.emit("conversations:moved", { conversation });
}

/** Tours de chat : envoi et régénération (mode expert, recherche web,
 *  variantes de comparaison, versions). */
function registerTurnHandlers(socket: Socket) {
socket.on("chat:send", async (payload, cb) => chatSend(socket, payload, cb));

socket.on("chat:regenerate", async (payload, cb) => chatRegenerate(socket, payload, cb));

// Modifie un message utilisateur et relance le tour depuis ce point
}

// ── Handlers posés par registerTurnHandlers — un socket.on = une fonction de module
// (audit CRAP 30/11, P1) : corps VERBATIM, ordre source d'origine ; le registre
// ci-dessus ne garde que la pose.

/** Modèle, ligne choisie (fournisseur) et recherche web d'un tour simple —
 *  une seule lecture de la charge cliente pour chat:send, chat:regenerate et
 *  message:edit (les trois relancent le même tour). */
function ligneDuTour(payload: {
  model?: string;
  modelProvider?: string;
  webSearch?: boolean;
}): { modelId: string | null; modelProvider: string | null; webSearch: boolean } {
  return {
    modelId: payload?.model ?? null,
    modelProvider: payload?.modelProvider ?? null,
    webSearch: payload?.webSearch === true,
  };
}

async function chatSend(
    socket: Socket,
    payload: {
      conversationId?: string;
      content?: string;
      model?: string;
      /** Fournisseur de la ligne choisie (slug du moteur) — lève l'ambiguïté
       *  quand deux surfaces servent le même id (z.ai standard / coding). */
      modelProvider?: string;
      attachments?: Attachment[];
      effort?: string;
      permissionsMode?: "ask" | "auto";
      // Mode expert (F-22) — assaini avant l'envoi au moteur
      temperature?: unknown;
      maxTokens?: unknown;
      seed?: unknown;
      // Comparaison (F-17) : deux ids de modèles distincts
      compare?: string[];
      // F-09/F-12 : recherche web du tour (Tavily/Exa — ignorée en comparaison)
      webSearch?: boolean;
    },
    cb?: (data: unknown) => void
  ) {
    const conversationId = payload?.conversationId;
    const content = (payload?.content ?? "").trim();
    const compareIds = ctx.validCompareIds(payload?.compare);
    const attachments = Array.isArray(payload?.attachments)
      ? payload!.attachments!.slice(0, ctx.MAX_ATTACHMENTS_PER_MESSAGE)
      : [];
    if (!conversationId || (!content && attachments.length === 0)) {
      repondre(cb, { error: "Paramètres manquants" });
      return;
    }
    // Revue P1-P7 : conversation inexistante → refus (l'ancien code insérait
    // des messages (et lançait un tour) pour un conversationId fantôme).
    if (!ctx.store.getConversation(conversationId)) {
      repondre(cb, { error: "Conversation introuvable" });
      return;
    }

    // Ack (revue 2026-11-13) : un tour en vol sur CETTE conversation → refus
    // PROPRE avec accusé d'erreur, au lieu d'aborter silencieusement le
    // tour en cours et d'entrelacer deux streams sur le même fil. Le
    // client reste maître : il peut arrêter (chat:stop) puis renvoyer.
    if (ctx.isRunning(conversationId)) {
      repondre(cb, { error: "Un tour est déjà en cours dans cette conversation" });
      return;
    }
    if (payload?.compare !== undefined && !compareIds) {
      repondre(cb, { error: "Comparaison : deux modèles distincts sont requis" });
      return;
    }

    // 1. Persiste le message utilisateur (avec ses pièces jointes)
    const existing = ctx.store.getMessages(conversationId);
    const isFirstUserMessage = !existing.some((m) => m.role === "user");
    const userMessage = ctx.store.appendMessage({
      conversationId,
      role: "user",
      content,
      attachments: attachments.length ? attachments : undefined,
    });
    ctx.store.touchConversation(
      conversationId,
      isFirstUserMessage ? ctx.titleFrom(content, attachments) : undefined
    );
    // Notifie le client (remplace le message optimiste par l'id réel)
    ctx.io.emit("message:appended", { conversationId, message: userMessage });

    // 2. Lance le tour assistant (réglages additifs du chantier Composer v2).
    //    Ack positif AVANT le lancement : le tour tourne en arrière-plan,
    //    les streams suivent par les événements stream:*.
    repondre(cb, { ok: true, message: userMessage, ...(compareIds ? { compare: true } : {}) });
    const turnSettings: TurnSettings = {
      reasoningEffort: payload?.effort || undefined,
      permissionsMode: payload?.permissionsMode || undefined,
      ...ctx.sanitizeExpertSettings(payload),
    };
    // F-30 — Mode Plan : PAS de réglage moteur « mise en plan » — l'ancien
    // champ planMode (api_turn_v1) n'est lu par AUCUN connecteur depuis le
    // contrat canonique (audit 25/11) : la consigne ÉCRITE du mode
    // (modes.ts, recomposée à chaque envoi dans systemPrompt) est la
    // garantie unique, dans les deux moteurs.
    // F-17 : comparaison — deux tours parallèles, un par modèle. Le
    // message utilisateur est unique ; chaque réponse assistant porte
    // sa variante (a/b) et son modèle.
    if (compareIds) {
      await Promise.all([
        ctx.runAssistantTurn(conversationId, {
          content,
          attachments: attachments.length ? attachments : undefined,
          modelId: compareIds[0],
          settings: turnSettings,
          variant: "a",
        }),
        ctx.runAssistantTurn(conversationId, {
          content,
          attachments: attachments.length ? attachments : undefined,
          modelId: compareIds[1],
          settings: turnSettings,
          variant: "b",
        }),
      ]);
      return;
    }
    const ligne = ligneDuTour(payload);
    await ctx.runAssistantTurn(conversationId, {
      content,
      attachments: attachments.length ? attachments : undefined,
      modelId: ligne.modelId,
      modelProvider: ligne.modelProvider,
      settings: turnSettings,
      webSearch: ligne.webSearch,
    });
}

// Régénère la réponse : supprime les messages assistant en fin de fil
// et relance un tour à partir du dernier message utilisateur.
async function chatRegenerate(
    socket: Socket,
    payload: {
      conversationId?: string;
      model?: string;
      /** Fournisseur de la ligne choisie (slug du moteur). */
      modelProvider?: string;
      effort?: string;
      permissionsMode?: "ask" | "auto";
      // Mode expert (F-22) — assaini avant l'envoi au moteur
      temperature?: unknown;
      maxTokens?: unknown;
      seed?: unknown;
      // F-17 : régénérer UN côté ("a"/"b") ou les deux (compare)
      variant?: "a" | "b";
      compare?: string[];
      // F-09/F-12 : recherche web du tour (Tavily/Exa — ignorée en comparaison)
      webSearch?: boolean;
    },
    cb?: (data: unknown) => void
  ) {
    const conversationId = payload?.conversationId;
    // (audit 2026-11-21) id absent → ack d'erreur, jamais un return nu :
    // la promesse côté client restait pendante pour toujours.
    if (!conversationId) {
      repondre(cb, { error: "conversationId requis" });
      return;
    }
    // Garde (audit passe 3, F-02) : refuser pendant un tour en vol — la
    // troncature ci-dessous supprimerait le message que le tour rédige,
    // puis le tour aborté le ré-insérerait (message fantôme + streams
    // entrelacés). Même refus propre que chat:send (a et b compris).
    if (ctx.isRunning(conversationId)) {
      repondre(cb, { error: "Un tour est déjà en cours dans cette conversation" });
      return;
    }
    const compareIds = ctx.validCompareIds(payload?.compare);
    if (payload?.compare !== undefined && !compareIds) {
      repondre(cb, { error: "Comparaison : deux modèles distincts sont requis" });
      return;
    }
    if (payload?.variant && payload?.variant !== "a" && payload?.variant !== "b") {
      repondre(cb, { error: "Variante invalide" });
      return;
    }
    const variant = payload?.variant;
    // F-14 : les anciennes réponses ne sont PLUS supprimées — elles
    // passent inactives (conservées, navigables ‹ n/m ›). F-17 : variante
    // donnée → un seul côté ; compare → les deux côtés.
    const { lastUser, supersededIds, groups, activeByGroup } =
      ctx.store.supersedeTrailingAssistant(conversationId, variant);
    if (!lastUser) {
      restaurerReponsesSansUtilisateur(conversationId, groups, cb);
      return;
    }
    if (supersededIds.length) {
      ctx.io.emit("messages:superseded", { conversationId, messageIds: supersededIds });
    }
    repondre(cb, { ok: true });
    // Lot audit passe 2 : version affichée de chaque groupe AVANT la
    // supersession — transmise au tour pour qu'un arrêt/échec à vide
    // restaure CETTE version (v1 naviguée ‹ 1/2 ›), pas la plus récente.
    const restoreFor = (g?: string) => {
      const captured = g ? activeByGroup[g] : undefined;
      return captured ? { group: g as string, id: captured.id } : null;
    };
    const turnSettings = {
      reasoningEffort: payload?.effort || undefined,
      permissionsMode: payload?.permissionsMode || undefined,
      ...ctx.sanitizeExpertSettings(payload),
    };
    // C-08 : régénération en mode Comparer SANS paire explicite (le client
    // n'envoie plus compare depuis F-30 — le service fait foi). On relit
    // les voix A/B du mode de la conversation et les groupes de versions
    // par VARIANTE : groups.plain vaut undefined quand les réponses
    // précédentes portent variant a/b — le sélecteur ‹ 1/2 › n'apparaissait
    // jamais (F-14 perdu).
    if (!compareIds && !variant && ctx.conversationModeState(conversationId).mode === "compare") {
      const [idA, idB] = ctx.comparePairFromMode(
        ctx.conversationModeState(conversationId) as { config: ModeConfig | null },
      );
      await lancerDuoDepuisModeCompare(
        conversationId, lastUser, turnSettings, groups, restoreFor, idA, idB,
      );
      return;
    }
    if (compareIds) {
      await lancerDuoCompareExplicite(
        conversationId, lastUser, turnSettings, groups, restoreFor, compareIds,
      );
      return;
    }
    await lancerTourRegenere(
      conversationId, lastUser, payload, variant, turnSettings, groups, restoreFor,
    );
}

// ── Feuilles de chat:regenerate (audit CRAP 30/11, P2) : un chemin de tour =
// une fonction de module, corps VERBATIM (commentaires déplacés avec eux,
// arguments identiques) ; le handler ne garde que les gardes, la supersession
// et le choix du chemin.

function restaurerReponsesSansUtilisateur(
    conversationId: string,
    groups: { plain?: string; a?: string; b?: string },
    cb?: (data: unknown) => void
  ) {
      // (audit 2026-11-21) supersedeTrailingAssistant a DÉJÀ passé les
      // réponses en version_active = 0 avant de découvrir l'absence de
      // message utilisateur (ex. supprimé via message:delete). Sans
      // restauration, les réponses du fil disparaissaient en base sans
      // messages:refreshed ni chemin de retour — au rechargement, fil vide.
      const touchedGroups = [...new Set(Object.values(groups).filter(Boolean))];
      for (const g of touchedGroups) ctx.store.restoreLatestVersion(conversationId, g as string);
      if (touchedGroups.length) {
        const refreshed = ctx.store.getMessages(conversationId);
        ctx.attachArtifactCards(conversationId, refreshed, true);
        ctx.io.emit("messages:refreshed", { conversationId, messages: refreshed });
      }
      repondre(cb, { error: "Aucun message à régénérer" });
}

// Duo de tours A/B sur les voix du mode compare (C-08 : le client n'envoie
// plus compare depuis F-30 — le service fait foi).
async function lancerDuoDepuisModeCompare(
    conversationId: string,
    lastUser: ChatMessage,
    turnSettings: TurnSettings,
    groups: { plain?: string; a?: string; b?: string },
    restoreFor: (g?: string) => { group: string; id: string } | null,
    idA: string,
    idB: string
  ) {
      await Promise.all([
        ctx.runAssistantTurn(conversationId, {
          content: lastUser.content,
          attachments: lastUser.attachments,
          modelId: idA,
          settings: turnSettings,
          variant: "a",
          versionGroup: groups.a,
          versionRestore: restoreFor(groups.a),
        }),
        ctx.runAssistantTurn(conversationId, {
          content: lastUser.content,
          attachments: lastUser.attachments,
          modelId: idB,
          settings: turnSettings,
          variant: "b",
          versionGroup: groups.b,
          versionRestore: restoreFor(groups.b),
        }),
      ]);
}

// Duo de tours A/B sur une paire explicite (F-17 : variante ou comparaison).
async function lancerDuoCompareExplicite(
    conversationId: string,
    lastUser: ChatMessage,
    turnSettings: TurnSettings,
    groups: { plain?: string; a?: string; b?: string },
    restoreFor: (g?: string) => { group: string; id: string } | null,
    compareIds: [string, string]
  ) {
      await Promise.all([
        ctx.runAssistantTurn(conversationId, {
          content: lastUser.content,
          attachments: lastUser.attachments,
          modelId: compareIds[0],
          settings: turnSettings,
          variant: "a",
          versionGroup: groups.a,
          versionRestore: restoreFor(groups.a),
        }),
        ctx.runAssistantTurn(conversationId, {
          content: lastUser.content,
          attachments: lastUser.attachments,
          modelId: compareIds[1],
          settings: turnSettings,
          variant: "b",
          versionGroup: groups.b,
          versionRestore: restoreFor(groups.b),
        }),
      ]);
}

// Tour simple (pas de comparaison) : corps VERBATIM du chat:regenerate d'origine.
async function lancerTourRegenere(
    conversationId: string,
    lastUser: ChatMessage,
    payload: { model?: string; modelProvider?: string; webSearch?: boolean },
    variant: "a" | "b" | undefined,
    turnSettings: TurnSettings,
    groups: { plain?: string; a?: string; b?: string },
    restoreFor: (g?: string) => { group: string; id: string } | null
  ) {
    const ligne = ligneDuTour(payload);
    await ctx.runAssistantTurn(conversationId, {
      content: lastUser.content,
      attachments: lastUser.attachments,
      modelId: ligne.modelId,
      modelProvider: ligne.modelProvider,
      settings: turnSettings,
      webSearch: ligne.webSearch,
      variant,
      versionGroup: variant === "a" ? groups.a : variant === "b" ? groups.b : groups.plain,
      versionRestore: restoreFor(
        variant === "a" ? groups.a : variant === "b" ? groups.b : groups.plain
      ),
    });
}

/** Messages & contrôle du tour : édition, suppression, sélection de version,
 *  arrêt du tour en vol. */
function registerMessageAndStopHandlers(socket: Socket) {
socket.on("message:edit", async (payload, cb) => messageEdit(socket, payload, cb));

socket.on("message:delete", (payload, cb) => messageDelete(socket, payload, cb));

socket.on("message:setVersion", (payload, cb) => messageSetVersion(socket, payload, cb));

socket.on("chat:stop", (payload, cb) => chatStop(socket, payload, cb));
}

// ── Handlers posés par registerMessageAndStopHandlers — un socket.on = une fonction de module
// (audit CRAP 30/11, P1) : corps VERBATIM, ordre source d'origine ; le registre
// ci-dessus ne garde que la pose.

async function messageEdit(
    socket: Socket,
    payload: {
      conversationId?: string;
      messageId?: string;
      content?: string;
      model?: string;
      /** Fournisseur de la ligne choisie (slug du moteur). */
      modelProvider?: string;
      effort?: string;
      permissionsMode?: "ask" | "auto";
      // Mode expert (F-22) — assaini avant l'envoi au moteur
      temperature?: unknown;
      maxTokens?: unknown;
      seed?: unknown;
      // Comparaison (F-17) : relance les deux variantes après édition
      compare?: string[];
      // F-09/F-12 : recherche web du tour (Tavily/Exa — ignorée en comparaison)
      webSearch?: boolean;
    },
    cb?: (data: unknown) => void
  ) {
    const conversationId = payload?.conversationId;
    const messageId = payload?.messageId;
    const content = (payload?.content ?? "").trim();
    const compareIds = ctx.validCompareIds(payload?.compare);
    if (!conversationId || !messageId || !content) {
      repondre(cb, { error: "Paramètres manquants" });
      return;
    }
    // Garde (audit passe 3, F-02) : même refus que chat:send et
    // chat:regenerate — la troncature ne doit pas courir sous un tour
    // en vol, au risque d'un message fantôme ré-inséré après coup.
    if (ctx.isRunning(conversationId)) {
      repondre(cb, { error: "Un tour est déjà en cours dans cette conversation" });
      return;
    }
    if (payload?.compare !== undefined && !compareIds) {
      repondre(cb, { error: "Comparaison : deux modèles distincts sont requis" });
      return;
    }
    const result = ctx.store.editUserMessageAndTruncate(conversationId, messageId, content);
    if (!result) {
      repondre(cb, { error: "Message introuvable ou non modifiable" });
      return;
    }
    ctx.deleteAttachmentFiles(result.removedAttachments);
    // Lot 2 (audit L2-1) : la troncature (édition + messages suivants)
    // emporte les artefacts ancrés sur les messages supprimés.
    ctx.deleteArtifactFiles(ctx.store.deleteArtifactsOfMessages(conversationId, result.removedIds));
    // D-02.4 : un message résumé édité → le résumé ne décrit plus le fil :
    // invalidation (le contexte repart complet, la compaction suivante
    // re-résumera honnêtement).
    ctx.invalidateCompactIfNeeded(conversationId, [
      ...result.removedIds,
      messageId,
    ]);
    // D-02.4 (broadcast) : quand le résumé vient d'être invalidé, les autres
    // sessions (et la jauge locale) ne l'apprenaient pas — on diffuse l'état
    // de compaction à jour (null = contexte repart complet).
    ctx.io.emit("conversation:compacted", {
      conversationId,
      compact: ctx.compactInfoWire(conversationId),
    });
    repondre(cb, { ok: true, message: result.message, removedIds: result.removedIds });
    ctx.io.emit("message:updated", {
      conversationId,
      message: result.message,
      removedIds: result.removedIds,
    });
    const turnSettings = {
      reasoningEffort: payload?.effort || undefined,
      permissionsMode: payload?.permissionsMode || undefined,
      ...ctx.sanitizeExpertSettings(payload),
    };
    if (compareIds) {
      // F-17 : l'édition tronque tout ce qui suit (les deux variantes)
      // puis relance la comparaison sur le texte modifié.
      await Promise.all([
        ctx.runAssistantTurn(conversationId, {
          content,
          attachments: result.message.attachments,
          modelId: compareIds[0],
          settings: turnSettings,
          variant: "a",
        }),
        ctx.runAssistantTurn(conversationId, {
          content,
          attachments: result.message.attachments,
          modelId: compareIds[1],
          settings: turnSettings,
          variant: "b",
        }),
      ]);
      return;
    }
    const ligne = ligneDuTour(payload);
    await ctx.runAssistantTurn(conversationId, {
      content,
      attachments: result.message.attachments,
      modelId: ligne.modelId,
      modelProvider: ligne.modelProvider,
      settings: turnSettings,
      webSearch: ligne.webSearch,
    });
}

// Supprime un message individuel
function messageDelete(socket: Socket, payload: { conversationId?: string; messageId?: string }, cb?: (data: unknown) => void) {
    const conversationId = payload?.conversationId;
    const messageId = payload?.messageId;
    if (!conversationId || !messageId) {
      repondre(cb, { error: "Paramètres manquants" });
      return;
    }
    // F-14 (garde) : même refus propre que les autres mutations — la
    // suppression sous un tour en vol laissait le finally du tour
    // réinscrire sa réponse dans un fil amputé.
    if (ctx.isRunning(conversationId)) {
      repondre(cb, { error: "Un tour est déjà en cours dans cette conversation" });
      return;
    }
    const removed = ctx.store.deleteMessage(conversationId, messageId);
    if (!removed) {
      repondre(cb, { error: "Message introuvable" });
      return;
    }
    // Lot 2 (audit L2-1) : les artefacts ancrés sur ce message ne doivent
    // pas survivre à sa suppression (lignes + fichiers dérivés).
    ctx.deleteArtifactFiles(ctx.store.deleteArtifactsOfMessages(conversationId, [messageId]));
    ctx.deleteAttachmentFiles(removed.attachments ?? []);
    // D-02.4 : le résumé de compaction ne doit pas survivre au message
    // qui borne sa couverture (untilMessageId).
    ctx.invalidateCompactIfNeeded(conversationId, [messageId]);
    repondre(cb, { ok: true, messageId });
    // D-01 : si la version supprimée appartenait à un groupe F-14, la
    // version précédente a été PROMUE en base — mais message:deleted
    // retirait le message de l'écran au lieu de le remplacer par sa
    // version promue : la réponse disparaissait du fil jusqu'au prochain
    // rechargement. On rediffuse le fil complet (avec ses cartes
    // d'artefacts re-attachées) via messages:refreshed — le même
    // événement que message:setVersion ; message:deleted reste émis pour
    // les clients qui nettoient un état local (tours optimistes…).
    const refreshed = ctx.store.getMessages(conversationId);
    ctx.attachArtifactCards(conversationId, refreshed, true);
    // F-14 (compaction) : compactInfoWire (vue wire, pas le résumé brut de
    // readCompact) et TOUJOURS présent — même null quand le résumé vient
    // d'être invalidé, sinon le client garde sa jauge périmée.
    const compact = ctx.compactInfoWire(conversationId);
    ctx.io.emit("messages:refreshed", {
      conversationId,
      messages: refreshed,
      compact: compact ?? null,
    });
    ctx.io.emit("message:deleted", { conversationId, messageId });
}

// F-14 — naviguer entre les versions d'une réponse : la version choisie
// devient la version active (affichée ET envoyée au modèle dans le tour
// suivant) ; le fil entier est rediffusé à toutes les sessions.
function messageSetVersion(
    socket: Socket,
    payload: { conversationId?: string; group?: string; index?: number },
    cb?: (data: unknown) => void
  ) {
    const conversationId = payload?.conversationId;
    const group = payload?.group;
    const index = payload?.index;
    if (!conversationId || !group || typeof index !== "number") {
      repondre(cb, { error: "Paramètres manquants" });
      return;
    }
    if (ctx.isRunning(conversationId)) {
      repondre(cb, { error: "Un tour est en cours — attendez la fin de la génération" });
      return;
    }
    const messages = ctx.store.setMessageVersion(conversationId, group, index);
    if (!messages) {
      repondre(cb, { error: "Version introuvable" });
      return;
    }
    repondre(cb, { ok: true });
    // F-14 : les cartes d'artefacts doivent suivre le fil rediffusé — sans
    // l'attachement, TOUTES les cartes de la conversation disparaissaient
    // de l'écran dès qu'on naviguait entre ‹ 1/2 ›.
    ctx.attachArtifactCards(conversationId, messages, true);
    ctx.io.emit("messages:refreshed", { conversationId, messages });
}

function chatStop(socket: Socket, payload: { conversationId?: string }, cb?: (data: unknown) => void) {
  const id = payload?.conversationId;
  if (!id) {
    repondre(cb, { error: "id requis" });
    return;
  }
  // F-17 : stop coupe le tour simple ET les deux côtés d'une comparaison.
  // Lot 3 (audit L3-5) : ack posé — le client ferme sa promesse, l'état
  // « interrompu » reste porté par stream:status / stream:done.
  const had = ctx.isRunning(id);
  ctx.abortRunning(id);
  if (had) {
    ctx.io.emit("stream:status", { conversationId: id, messageId: null, status: "Génération interrompue" });
  }
  repondre(cb, { ok: true, stopped: had });
}

/** Compaction du contexte (chantier « Composer v2 »). */
function registerCompactionHandlers(socket: Socket) {
socket.on("conversation:compact", async (payload, cb) => conversationCompact(socket, payload, cb));
}

// ── Handlers posés par registerCompactionHandlers — un socket.on = une fonction de module
// (audit CRAP 30/11, P1) : corps VERBATIM, ordre source d'origine ; le registre
// ci-dessus ne garde que la pose.

// ── Compaction du contexte (chantier « Composer v2 ») ─────────────────
// Résume l'historique de la conversation et conserve la synthèse en tête
// de session : l'affichage reste intact, seul ce qui part au modèle change.
// Aucune troncature silencieuse — le client ne déclenche que sur demande
// explicite (bouton « Compacter » du popover de contexte).
async function conversationCompact(
    socket: Socket,
    payload: { conversationId?: string },
    cb?: (data: unknown) => void
  ) {
    const conversationId = payload?.conversationId;
    if (!conversationId) {
      repondre(cb, { error: "Paramètres manquants" });
      return;
    }
    if (ctx.isRunning(conversationId)) {
      repondre(cb, { error: "Un tour est en cours — attendez la fin de la génération" });
      return;
    }
    const messages = ctx.store.getMessages(conversationId);
    if (messages.length < 2) {
      repondre(cb, { error: "Rien à compacter : la conversation est trop courte" });
      return;
    }
    // v2.4 : UN SEUL ack, À LA FIN (avec le compact). L'ack « started »
    // intermédiaire a été retiré : socket.io n'accepte qu'un ack par
    // requête (le second appel, même id, est ignoré par le client) —
    // la compaction automatique de sendMessage repose sur cet ack final.
    try {
      const history = messages.map((m) => ({ role: m.role, content: m.content }));
      const summary = await ctx.connector.summarize(history);
      const untilMessageId = messages[messages.length - 1].id;
      ctx.store.setSetting(
        ctx.compactKey(conversationId),
        JSON.stringify({
          summary,
          at: new Date().toISOString(),
          untilMessageId,
          summarizedCount: messages.length,
        })
      );
      const compact = ctx.compactInfoWire(conversationId);
      ctx.io.emit("conversation:compacted", { conversationId, compact });
      repondre(cb, { ok: true, compact, done: true });
    } catch (err) {
      console.warn(
        "[hermes-chat] compaction impossible :",
        err instanceof Error ? err.message : err
      );
      // L'ack négatif suffit — le client l'affiche déjà proprement. Pas de
      // stream:error ici : cette alerte persistante propose « Réessayer »
      // qui RÉGÉNÈRE la dernière réponse assistant (comportement absurde
      // pour un échec de compaction).
      repondre(cb, {
        ok: false,
        error: `Compaction impossible : ${err instanceof Error ? err.message : "erreur inconnue"}`,
      });
    }
}

/** Point d'entrée inchangé (câblé par index.ts) : pose les 26 socket.on du
 *  domaine conversations, dans l'ordre source d'origine. */
export function registerConversationsHandlers(socket: Socket) {
  registerConversationLifecycleHandlers(socket);
  registerProjectHandlers(socket);
  registerTurnHandlers(socket);
  registerMessageAndStopHandlers(socket);
  registerCompactionHandlers(socket);
}
