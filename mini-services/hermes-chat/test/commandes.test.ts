// Tests des commandes du moteur dans le chat (26/12) — commandes.ts (règle,
// contrat, refus), tour-commande.ts (ce que l'écran voit), le transport du
// refus (gateway-wire), la marque en base et le partage.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Server } from "socket.io";
import { MemoryStore } from "../store-memory";
import { GatewayWire } from "../gateway-wire";
import {
  estDialogue,
  estRefusMoteur,
  lireSortieCommande,
  nomCommande,
  texteCommande,
  texteRefusCommande,
} from "../commandes";
import { tourDeCommande, type DepsTourCommande } from "../tour-commande";
import { buildSnapshot } from "../shares";
import type { ChatMessage } from "../types";

// ── La règle : « / » en tête = commande ─────────────────────────────────

describe("texteCommande — un message qui commence par « / » est une commande", () => {
  it("« /status » et « /skill foo bar » : texte brut trimé", () => {
    expect(texteCommande("/status")).toBe("/status");
    expect(texteCommande("  /skill foo bar \n")).toBe("/skill foo bar");
  });

  it("un texte ordinaire, un « / » seul, un « // », un « /2 » : pas une commande", () => {
    expect(texteCommande("bonjour")).toBeNull();
    expect(texteCommande("/")).toBeNull();
    expect(texteCommande("/ ")).toBeNull();
    expect(texteCommande("// commentaire de code")).toBeNull();
    expect(texteCommande("/2 tasses")).toBeNull();
    expect(texteCommande("1/2 tasse")).toBeNull();
  });

  it("nomCommande : le mot sans le « / », sans ses arguments", () => {
    expect(nomCommande("/status")).toBe("status");
    expect(nomCommande("/skill mon-skill avec args")).toBe("skill");
  });
});

// ── Le contrat du moteur ────────────────────────────────────────────────

describe("lireSortieCommande — réponse de slash.exec", () => {
  it("exec : la sortie du moteur, telle quelle", () => {
    expect(lireSortieCommande({ type: "exec", output: "Hermes 5.1 — session x" })).toEqual({
      type: "exec",
      texte: "Hermes 5.1 — session x",
    });
  });

  it("send : le message que le client doit soumettre, et la remarque du moteur", () => {
    expect(
      lireSortieCommande({ type: "send", message: "Charge la compétence pdf…", notice: "Contexte bas" }),
    ).toEqual({ type: "send", message: "Charge la compétence pdf…", notice: "Contexte bas" });
    expect(lireSortieCommande({ type: "send", message: "Compétence x" })).toEqual({
      type: "send",
      message: "Compétence x",
      notice: "",
    });
  });

  it("skill (contrat réel du moteur, session_commands.py) : un tour à soumettre — display n'est pas réaffiché", () => {
    expect(
      lireSortieCommande({
        type: "skill",
        name: "pdf",
        message: "<skillInvocation>…",
        display: "/pdf facture.pdf",
        notice: "Compétences ignorées : x",
      }),
    ).toEqual({ type: "send", message: "<skillInvocation>…", notice: "Compétences ignorées : x" });
    expect(lireSortieCommande({ type: "skill", message: "Charge", display: "/Charge" })).toEqual({
      type: "send",
      message: "Charge",
      notice: "",
    });
  });

  it("conversation en lecture seule dans le moteur : le moteur le dit, avec son détail", () => {
    expect(
      texteRefusCommande("/status", { code: 4001, data: { reason: "session_read_only", detail: "start a new chat" } }),
    ).toBe("Cette conversation est en lecture seule dans le moteur : /status\n\nstart a new chat");
  });

  it("tolérant : réponse vide, nulle ou d'une autre forme → exec sans texte", () => {
    expect(lireSortieCommande(null)).toEqual({ type: "exec", texte: "" });
    expect(lireSortieCommande({})).toEqual({ type: "exec", texte: "" });
    expect(lireSortieCommande({ type: "send", message: "" })).toEqual({ type: "exec", texte: "" });
  });
});

describe("texteRefusCommande — la raison du moteur, gardée telle quelle", () => {
  it("commande inconnue : intitulé + renvoi à /help, rien d'inventé", () => {
    const err = Object.assign(new Error("unsupported_command"), {
      code: 4001,
      data: { reason: "unsupported_command" },
    });
    expect(texteRefusCommande("/xyz avec args", err)).toBe(
      "Commande indisponible ici : /xyz\n\n/help liste les commandes qui tournent ici.",
    );
    expect(estRefusMoteur(err)).toBe(true);
  });

  it("commande réservée au terminal : le conseil du moteur est montré", () => {
    const err = Object.assign(new Error("unsupported_command"), {
      code: 4001,
      data: { reason: "unsupported_command", detail: "Run `hermes profile export [name] -o <file>` in a terminal." },
    });
    expect(texteRefusCommande("/export", err)).toBe(
      "Commande indisponible ici : /export\n\nRun `hermes profile export [name] -o <file>` in a terminal.\n\n/help liste les commandes qui tournent ici.",
    );
  });

  it("session occupée, dossier absent, raison inconnue : dit ce que le moteur a dit", () => {
    expect(texteRefusCommande("/status", { code: 4009, data: { reason: "busy" } })).toMatch(
      /^Le moteur est occupé/,
    );
    expect(texteRefusCommande("/build", { code: 4001, data: { reason: "cwd_unavailable" } })).toMatch(
      /^La session n'a pas de dossier de travail/,
    );
    expect(texteRefusCommande("/x", { code: 4001, data: { reason: "read_only" } })).toBe(
      "Commande refusée par le moteur (read_only) : /x",
    );
  });

  it("une erreur sans data.reason n'est PAS un refus : c'est le transport", () => {
    expect(estRefusMoteur(new Error("[HERMES_OFFLINE] gateway absente"))).toBe(false);
    expect(estRefusMoteur(new Error("Connexion gateway fermée"))).toBe(false);
    expect(estRefusMoteur({ code: 4009, message: "session busy" })).toBe(false);
  });
});

describe("gateway-wire — un refus JSON-RPC garde ses données (data.reason, data.detail)", () => {
  class FauxWs {
    private readonly handlers = new Map<string, Array<(raw: unknown) => void>>();
    on(ev: string, fn: (raw: unknown) => void) {
      this.handlers.set(ev, [...(this.handlers.get(ev) ?? []), fn]);
      return this;
    }
    once(ev: string, fn: (raw: unknown) => void) {
      return this.on(ev, fn);
    }
    recevoir(trame: unknown) {
      for (const fn of this.handlers.get("message") ?? []) fn(JSON.stringify(trame));
    }
    send() {
      /* la fausse gateway ne lit pas les requêtes : elle répond sur id = 1 */
    }
  }

  it("l'erreur porte code ET data", async () => {
    const faux = new FauxWs();
    const wire = new GatewayWire(faux as unknown as ConstructorParameters<typeof GatewayWire>[0]);
    const promesse = wire.rpc("slash.exec", { session_id: "s1", command: "/export" });
    faux.recevoir({
      jsonrpc: "2.0",
      id: 1,
      error: { code: 4001, message: "unsupported_command", data: { reason: "unsupported_command", detail: "Va voir ailleurs" } },
    });
    await expect(promesse).rejects.toMatchObject({
      message: "unsupported_command",
      code: 4001,
      data: { reason: "unsupported_command", detail: "Va voir ailleurs" },
    });
  });
});

// ── La marque en base et le partage ─────────────────────────────────────

describe("bloc « Commande » en base et dans un partage", () => {
  let store: MemoryStore;

  beforeEach(() => {
    store = new MemoryStore();
  });
  afterEach(() => {
    store.close();
  });

  it("kind « command » s'écrit, se relit dans le fil ET seul ; absent = message ordinaire", () => {
    const conv = store.createConversation("Commandes");
    const bloc = store.appendMessage({
      conversationId: conv.id,
      role: "assistant",
      kind: "command",
      content: "Sortie de /status",
    });
    store.appendMessage({ conversationId: conv.id, role: "assistant", content: "Réponse du modèle" });
    expect(bloc.kind).toBe("command");
    expect(store.getMessages(conv.id).map((m) => m.kind)).toEqual(["command", undefined]);
    expect(store.getMessage(conv.id, bloc.id)?.kind).toBe("command");
    expect(estDialogue(bloc)).toBe(false);
    expect(estDialogue({ kind: undefined })).toBe(true);
  });

  it("un lien de partage montre le dialogue, sans les blocs « Commande »", () => {
    const conv = store.createConversation("Commandes");
    store.appendMessage({ conversationId: conv.id, role: "user", content: "/status" });
    store.appendMessage({
      conversationId: conv.id,
      role: "assistant",
      kind: "command",
      content: "Sortie de /status",
    });
    store.appendMessage({ conversationId: conv.id, role: "assistant", content: "Voici la réponse" });
    const { data } = buildSnapshot(conv, store.getMessages(conv.id) as ChatMessage[]);
    expect(data.messageCount).toBe(2);
    expect(data.messages.map((m) => m.content)).toEqual(["/status", "Voici la réponse"]);
  });
});

// ── Le tour de commande : ce que l'écran voit ───────────────────────────

interface Opts extends Record<string, unknown> {
  content: string;
  variant?: "a" | "b";
}

function harnais(executer: DepsTourCommande<Opts>["executer"]) {
  const store = new MemoryStore();
  const conv = store.createConversation("Commandes");
  const emits: Array<{ event: string; payload: Record<string, unknown> }> = [];
  const io = {
    emit: (event: string, payload: Record<string, unknown>) => {
      emits.push({ event, payload });
    },
  };
  const running = new Map<string, AbortController>();
  const lances: Array<{ id: string; content: string }> = [];
  const deps: DepsTourCommande<Opts> = {
    store,
    io: io as unknown as Pick<Server, "emit">,
    running,
    sessionMoteur: async () => "session-moteur-1",
    executer,
    lancerTour: async (id, o) => {
      lances.push({ id, content: o.content });
    },
  };
  return { store, conv, emits, running, lances, deps };
}

const resume = (emits: Array<{ event: string; payload: Record<string, unknown> }>) =>
  emits.map((e) => e.event);

describe("tourDeCommande — une commande exécutée", () => {
  it("attente « Commande /status… » puis bloc « Commande » avec la sortie ; le fil est libéré", async () => {
    const appels: Array<[string | null, string]> = [];
    const h = harnais(async (id, commande) => {
      appels.push([id, commande]);
      return { type: "exec", output: "Hermes 5.1 — session x" };
    });
    await tourDeCommande(h.deps, h.conv.id, "/status", { content: "/status" });
    // La commande part sur la session moteur de la conversation, texte tapé en entier.
    expect(appels).toEqual([["session-moteur-1", "/status"]]);
    expect(resume(h.emits)).toEqual(["stream:start", "stream:status", "stream:done"]);
    expect(h.emits[1].payload.status).toBe("Commande /status…");
    const fin = h.emits[2].payload.message as ChatMessage;
    expect(fin).toMatchObject({ role: "assistant", kind: "command", content: "Hermes 5.1 — session x" });
    expect(h.emits[2].payload.messageId).toBe(h.emits[0].payload.messageId);
    expect(h.store.getMessages(h.conv.id).map((m) => m.content)).toEqual(["Hermes 5.1 — session x"]);
    expect(h.running.size).toBe(0);
    expect(h.lances).toEqual([]); // aucun tour de modèle
  });

  it("sortie vide : le bloc le dit, il ne reste pas blanc", async () => {
    const h = harnais(async () => ({ type: "exec", output: "" }));
    await tourDeCommande(h.deps, h.conv.id, "/vide", { content: "/vide" });
    expect((h.emits[2].payload.message as ChatMessage).content).toBe("(La commande n'a rien renvoyé.)");
  });

  it("refus du moteur : le bloc dit la raison, rien n'est lancé", async () => {
    const h = harnais(async () => {
      throw Object.assign(new Error("unsupported_command"), {
        code: 4001,
        data: { reason: "unsupported_command" },
      });
    });
    await tourDeCommande(h.deps, h.conv.id, "/xyz", { content: "/xyz" });
    expect((h.emits[2].payload.message as ChatMessage).content).toBe(
      "Commande indisponible ici : /xyz\n\n/help liste les commandes qui tournent ici.",
    );
    expect(h.lances).toEqual([]);
    expect(h.running.size).toBe(0);
  });
});

describe("tourDeCommande — un skill que le moteur demande de soumettre", () => {
  it("avec remarque : bloc de la remarque, attente close, tour lancé avec le message du moteur", async () => {
    const h = harnais(async () => ({
      type: "send",
      message: "Charge la compétence pdf pour facture.pdf",
      notice: "Contexte bas",
    }));
    const opts = { content: "/pdf facture.pdf", modelId: "glm" };
    await tourDeCommande(h.deps, h.conv.id, "/pdf facture.pdf", opts);
    expect(resume(h.emits)).toEqual(["stream:start", "stream:status", "message:appended", "stream:done"]);
    expect(h.emits[2].payload.message).toMatchObject({ kind: "command", content: "Contexte bas" });
    expect(h.emits[3].payload.message).toBeUndefined(); // l'attente se ferme sans bloc
    expect(h.lances).toEqual([{ id: h.conv.id, content: "Charge la compétence pdf pour facture.pdf" }]);
    // Les autres réglages du tour sont conservés, le texte tapé n'est pas réécrit.
    expect(opts.content).toBe("/pdf facture.pdf");
    expect(h.running.size).toBe(0);
  });

  it("sans remarque : aucune carte, le tour part directement", async () => {
    const h = harnais(async () => ({ type: "send", message: "Compétence x" }));
    await tourDeCommande(h.deps, h.conv.id, "/x", { content: "/x" });
    expect(resume(h.emits)).toEqual(["stream:start", "stream:status", "stream:done"]);
    expect(h.lances.map((l) => l.content)).toEqual(["Compétence x"]);
    expect(h.store.getMessages(h.conv.id)).toEqual([]);
  });
});

describe("tourDeCommande — arrêt, doublon, gateway absente", () => {
  it("Stop : l'attente se ferme sans attendre le moteur — un bloc dit l'arrêt, la sortie n'est pas inventée", async () => {
    let appels = 0;
    const h = harnais(
      () =>
        new Promise(() => {
          appels++; // le moteur ne répond jamais
        }),
    );
    const tour = tourDeCommande(h.deps, h.conv.id, "/lent", { content: "/lent" });
    await new Promise((r) => setTimeout(r, 20));
    expect(appels).toBe(1);
    expect(h.running.get(h.conv.id)).toBeInstanceOf(AbortController);
    h.running.get(h.conv.id)!.abort();
    await tour;
    expect(resume(h.emits)).toEqual(["stream:start", "stream:status", "stream:done"]);
    expect(h.emits[2].payload.message).toMatchObject({
      kind: "command",
      content: "Commande arrêtée avant sa réponse — le moteur a pu l'exécuter tout de même.",
    });
    expect(h.store.getMessages(h.conv.id)).toHaveLength(1);
    expect(h.running.size).toBe(0);
  });

  it("un second appel pendant l'exécution ne relance pas la commande", async () => {
    let appels = 0;
    let liberer: () => void = () => {};
    const h = harnais(
      () =>
        new Promise((r) => {
          appels++;
          liberer = () => r({ type: "exec", output: "ok" });
        }),
    );
    const premier = tourDeCommande(h.deps, h.conv.id, "/status", { content: "/status" });
    await tourDeCommande(h.deps, h.conv.id, "/status", { content: "/status" });
    expect(appels).toBe(1);
    liberer();
    await premier;
    expect(h.store.getMessages(h.conv.id)).toHaveLength(1);
  });

  it("une variante de comparaison occupe SA clé, l'autre variante peut tourner", async () => {
    const liberations: Array<() => void> = [];
    const h = harnais(
      () =>
        new Promise((r) => {
          liberations.push(() => r({ type: "exec", output: "ok" }));
        }),
    );
    const a = tourDeCommande(h.deps, h.conv.id, "/status", { content: "/status", variant: "a" });
    const b = tourDeCommande(h.deps, h.conv.id, "/status", { content: "/status", variant: "b" });
    expect([...h.running.keys()].sort()).toEqual([`${h.conv.id}:a`, `${h.conv.id}:b`]);
    await new Promise((r) => setTimeout(r, 20)); // le temps que la commande parte au moteur
    expect(liberations).toHaveLength(2);
    for (const lib of liberations) lib();
    await Promise.all([a, b]);
    expect(h.running.size).toBe(0);
    expect(h.emits.filter((e) => e.event === "stream:start").map((e) => e.payload.variant)).toEqual(["a", "b"]);
  });

  it("gateway absente : l'erreur de transport remonte telle quelle (le filet du tour l'affiche)", async () => {
    const h = harnais(async () => {
      throw new Error("[HERMES_OFFLINE] gateway absente");
    });
    await expect(tourDeCommande(h.deps, h.conv.id, "/status", { content: "/status" })).rejects.toThrow(
      "[HERMES_OFFLINE]",
    );
    expect(h.emits.filter((e) => e.event === "stream:done")).toEqual([]); // jamais maquillée en sortie
    expect(h.store.getMessages(h.conv.id)).toEqual([]);
    expect(h.running.size).toBe(0);
  });
});
