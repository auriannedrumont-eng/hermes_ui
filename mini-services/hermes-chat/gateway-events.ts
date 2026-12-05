// C5 (25/11) — Réduction des événements de tour : la chaîne if/else du
// onEvent d'origine (delta, raisonnement, outils, statut, complétion,
// erreur) vit ici, séparée du framing et du canal. Le sink ACCUMULE le
// contenu et le raisonnement, tient les outils ouverts (loi du fil
// propre 24/11 : seul le couple tool.start → tool.complete crée/ferme
// une carte) et rend un verdict par trame — le tour (gateway-turn.ts)
// n'a plus qu'à régler sa promesse sur le verdict.
import type { TurnCallbacks } from "./local-engine";
import { WRITE_TOOLS } from "./file-writes";
import { extrairePagesOutils } from "./browse-sources";

export type EventVerdict = "live" | "complete" | "error";

/** Callbacks strictement nécessaires au sink (le tour garde l'abort). */
export type SinkCallbacks = Pick<
  TurnCallbacks,
  "onDelta" | "onReasoning" | "onStatus" | "onToolEvent" | "onFileWrite" | "onBrowse"
>;

export class TurnEventSink {
  content = "";
  reasoning = "";
  /** Usage porté par `message.complete` (vue TUI amont : compteurs CUMULÉS
   *  de la session — input/output/total). Le tour en tire le delta du tour
   *  avec la baseline du wire (gateway-wire.usageBaseline) ; absent = le
   *  moteur n'a rien publié → l'interface n'affiche PAS d'usage. */
  finalUsage: { input: number; output: number; total: number } | null = null;
  private endedProperly = false;
  private finalError: Error | null = null;
  private readonly openTools = new Set<string>();

  constructor(private readonly cb: SinkCallbacks) {}

  get ended(): boolean {
    return this.endedProperly;
  }

  get error(): Error | null {
    return this.finalError;
  }

  /** Traite UNE trame d'événement (params de la notification `event`).
   *  Le signal d'abort est déjà filtré en amont : le sink ne voit que
   *  des trames d'un tour vivant. Budget CRAP du plan : ≤ 20. */
  handle(params: unknown): EventVerdict {
    const p = (params ?? {}) as any;
    const evt = String(p?.type ?? "");
    const payload = p?.payload ?? {};
    if (evt === "message.delta" || evt === "reasoning.delta" || evt === "thinking.delta") {
      this.onTextFrame(evt, payload);
      return "live";
    }
    if (evt.startsWith("tool.")) {
      this.onToolFrame(evt, payload);
      return "live";
    }
    if (evt === "status.update") {
      this.onStatusFrame(payload);
      return "live";
    }
    if (evt === "message.complete") {
      this.onCompleteFrame(payload);
      return "complete";
    }
    if (evt === "error") {
      this.finalError = new Error(String(payload?.error ?? payload?.message ?? "Erreur gateway"));
      return "error";
    }
    return "live";
  }

  /** Statut textuel du moteur (libellé amont, repli générique). */
  private onStatusFrame(payload: any): void {
    this.cb.onStatus(String(payload?.text ?? payload?.status ?? "Hermes travaille…"));
  }

  /** message.delta (contenu) et reasoning/thinking.delta (raisonnement) :
   *  accumulation + callback, uniquement si le texte est non vide. */
  private onTextFrame(evt: string, payload: any): void {
    const text = payload?.text;
    if (typeof text !== "string" || !text) return;
    if (evt === "message.delta") {
      this.content += text;
      this.cb.onDelta(text);
    } else {
      this.reasoning += text;
      this.cb.onReasoning(text);
    }
  }

  /** Texte final autoritaire + filet outils : tout outil resté
   *  « running » (complete perdu) est clos — le fil ne garde AUCUN
   *  spinner après la réponse livrée. L'usage cumulé de session porté
   *  par la trame (vue TUI amont) est capturé : le tour en tire son
   *  delta avec la baseline du submit (gateway-turn, F-21). */
  private onCompleteFrame(payload: any): void {
    this.closeOpenTools();
    const finalText = payload?.text ?? payload?.content;
    if (typeof finalText === "string" && finalText) this.content = finalText;
    const u = payload?.usage;
    if (u && typeof u === "object") {
      const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
      this.finalUsage = { input: num(u.input), output: num(u.output), total: num(u.total) };
    }
    this.endedProperly = true;
  }

  private onToolFrame(evt: string, payload: any): void {
    // Loi du fil propre (24/11) : SEUL le couple tool.start →
    // tool.complete crée/ferme une carte. Les autres variantes
    // (tool.generating, tool.progress, tool.output_risk) sont des
    // signaux intermédiaires : les transformer en cartes créait des
    // spinners JAMAIS fermés après la réponse livrée.
    if (evt !== "tool.start" && evt !== "tool.complete") return;
    const toolName = String(payload?.name ?? payload?.tool ?? "outil");
    if (evt === "tool.complete") this.openTools.delete(toolName);
    else this.openTools.add(toolName);
    // Miroir artefacts : appel inconditionnel, la méthode filtre elle-même
    // (la CC de ce récepteur reste inchangée).
    this.mirrorWrittenPath(evt, payload, toolName);
    this.collecterPages(evt, payload, toolName);
    this.cb.onToolEvent({
      name: toolName,
      status: evt === "tool.complete" ? "done" : "running",
      detail: payload?.summary ?? payload?.preview,
    });
  }

  /** Browsing agent (§7.8) : une trame tool.complete RÉUSSIE de recherche ou
   *  de navigation livre ses pages (extraction pure, browse-sources.ts).
   *  Un échec (is_error) ne produit AUCUNE page : rien n'a été consulté. */
  private collecterPages(evt: string, payload: any, toolName: string): void {
    if (evt !== "tool.complete" || payload?.is_error === true || !this.cb.onBrowse) return;
    for (const hit of extrairePagesOutils(toolName, payload?.args, payload?.result)) {
      this.cb.onBrowse(hit);
    }
  }

  closeOpenTools(): void {
    for (const name of this.openTools) this.cb.onToolEvent({ name, status: "done" });
    this.openTools.clear();
  }

  /** Miroir artefacts (file-writes.ts) : une écriture RÉUSSIE (write_file /
   *  patch) note son chemin — le tour relit le fichier sur disque à la
   *  clôture. Les échecs (is_error) et les trames sans args (tool.generating,
   *  call_id absent) sont ignorés. */
  private mirrorWrittenPath(evt: string, payload: any, toolName: string): void {
    if (
      evt === "tool.complete" &&
      payload?.is_error !== true &&
      WRITE_TOOLS.has(toolName) &&
      typeof payload?.args?.path === "string"
    ) {
      this.cb.onFileWrite?.({ path: payload.args.path, tool: toolName });
    }
  }
}
