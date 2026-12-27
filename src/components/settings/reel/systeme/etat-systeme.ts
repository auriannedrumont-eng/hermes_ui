"use client";

// L'état réel de System (lot 4c, 07 §3) : la mise à jour de l'application et la santé du dernier
// démarrage. Rien d'inventé : les faits viennent du service — `system:update-state` (l'état
// partagé : installed / available / checkedAt / error), `system:update-request` (drapeau posé,
// déjà en vol ou refus), `system:update-log` + `system:update-log:changed` (le journal des
// lanceurs, traduit par `traduireLigneApp`), `system:update-check` (la sonde GitHub) et
// `system:sante-manifeste` (le manifeste du lanceur, `desktop/runtime/sante.json`). Une donnée
// absente reste nulle — l'écran dit « … » ou porte « Checking… », jamais un exemple.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { emitAck } from "@/lib/emit-ack";
import { getSocket } from "@/lib/socket";
import { derniereLigne, parseFil, traduireLigneApp, verdictApp, type FilLigne } from "@/components/settings/fil-live";
import { useDonneesTransition } from "../transition/contexte";

/** Les étapes du fil de l'application (`S/system-section.tsx` : JALONS). */
export const JALONS_APP = ["Request sent", "Download", "Install", "Check"];

/** Un prérequis vérifié par le lanceur avant d'allumer quelque chose. */
export interface SantePrerequis {
  nom: string;
  ok: boolean;
  note: string;
}

/** Le manifeste du dernier démarrage (`desktop/runtime/sante.json`, lu par `S/sante-card.tsx`). */
export interface SanteManifeste {
  horodatage: string;
  commit: string;
  pret: string;
  cause: string;
  prerequis: SantePrerequis[];
  agent: { etat: string; cause: string };
  maillons: { service: string; interface: string; passerelle: string; agent: string };
}

/** L'état de mise à jour tel que le service le tient (`K/handlers/settings-system.ts`). */
export type EtatMaj = {
  installed: string | null;
  available: string | null;
  checkedAt: string | null;
  error: string | null;
};

/** Les quatre verdicts de la carte Application (S/system-section.tsx, majEtat). */
export type MajEtat = "inconnu" | "ajour" | "disponible" | "erreur";

type ReponseVerification = Partial<EtatMaj>;

/** « today at 09:12 » / « on Dec 3 at 09:12 » — le libellé réel de la dernière vérification. */
export function libelleVerification(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const heure = d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  const memeJour = new Date().toDateString() === d.toDateString();
  return memeJour ? `today at ${heure}` : `on ${d.toLocaleDateString("en-US", { day: "numeric", month: "short" })} at ${heure}`;
}

/** Le verdict de la carte : l'erreur d'abord, puis les deux révisions comparées quand elles
 *  existent. Une vérification passée sans nouvelle version (`checkedAt` posé, `available` nul)
 *  est « à jour » : le service ne renvoie `available` que s'il diffère de l'installé. */
export function etatDeMaj(maj: EtatMaj): MajEtat {
  if (maj.error) return "erreur";
  if (maj.installed && maj.available) return maj.installed === maj.available ? "ajour" : "disponible";
  if (maj.installed && maj.checkedAt && !maj.available) return "ajour";
  if (maj.checkedAt && !maj.error && !maj.available) return "ajour";
  return "inconnu";
}

/** Les lignes du journal : l'heure est portée par le préfixe `[HH:MM:SS]` (fil-live). */
function heureDuVerdict(texte: string): string | null {
  const lignes = texte.split("\n").filter((l) => l.trim().length > 0);
  const derniere = lignes[lignes.length - 1] ?? "";
  return derniere.match(/^\[(\d{2}:\d{2}:\d{2})\]/)?.[1] ?? null;
}

export type EtatSysteme = {
  maj: EtatMaj;
  majEtat: MajEtat;
  verifieLabel: string | null;
  /** Le journal des lanceurs (null = pas encore lu / absent). */
  majLog: string | null;
  /** Une mise à jour court : journal frais sans verdict terminal. */
  majActif: boolean;
  majDone: null | "ok" | "erreur";
  /** Heure du verdict (dernière ligne du journal). */
  majFinA: string | null;
  /** Le refus ou le silence du service (demande ou vérification). */
  majErreur: string | null;
  fil: FilLigne[];
  manifeste: SanteManifeste | null;
  /** « Update » : pose le drapeau (`system:update-request`), puis suit le journal. */
  demarrerMaj: () => void;
  /** « Check now » : sonde GitHub (`system:update-check`). */
  verifierMaj: () => void;
};

const FRAICHEUR_JOURNAL_MS = 10 * 60_000;

export function useEtatSysteme(): EtatSysteme {
  const donnees = useDonneesTransition();
  const [maj, setMaj] = useState<EtatMaj>({
    installed: donnees.appRevision ?? null,
    available: donnees.updateAvailable ?? null,
    checkedAt: null,
    error: null,
  });
  const [majLog, setMajLog] = useState<string | null>(null);
  const [majDone, setMajDone] = useState<null | "ok" | "erreur">(null);
  const [majFinA, setMajFinA] = useState<string | null>(null);
  const [majErreur, setMajErreur] = useState<string | null>(null);
  const [manifeste, setManifeste] = useState<SanteManifeste | null>(null);
  const enVol = useRef(false);

  /** Applique une réponse du service : seuls les champs présents changent. */
  const appliquerEtat = useCallback((reponse: ReponseVerification) => {
    setMaj((avant) => ({
      installed: reponse.installed !== undefined ? reponse.installed : avant.installed,
      available: reponse.available !== undefined ? reponse.available : avant.available,
      checkedAt: reponse.checkedAt !== undefined ? reponse.checkedAt : avant.checkedAt,
      error: reponse.error !== undefined ? reponse.error : avant.error,
    }));
  }, []);

  /** Applique un journal : le texte, son verdict (marqueurs réels MAJ OK / MAJ ERREUR) et l'heure. */
  const appliquerJournal = useCallback((texte: string, mtimeMs?: number) => {
    if (!texte.trim()) return;
    // Le journal reçu par le relais sur changement réel — un journal périmé n'est jamais repris.
    if (mtimeMs !== undefined && Date.now() - mtimeMs >= FRAICHEUR_JOURNAL_MS && verdictApp(texte) === null) return;
    setMajLog(texte);
    const verdict = verdictApp(texte);
    setMajDone(verdict);
    if (verdict) setMajFinA(heureDuVerdict(texte));
  }, []);

  const relireJournal = useCallback(() => {
    void emitAck<{ exists?: boolean; text?: string; mtimeMs?: number }>("system:update-log").then((res) => {
      if (!res?.exists || typeof res.text !== "string" || !res.text.trim()) return;
      const frais = typeof res.mtimeMs === "number" && Date.now() - res.mtimeMs < FRAICHEUR_JOURNAL_MS;
      if (frais) appliquerJournal(res.text, res.mtimeMs);
      else if (verdictApp(res.text) !== null) {
        // Un verdict récent se montre même s'il date de plus de dix minutes (maquette : « Done at HH:MM »).
        appliquerJournal(res.text, res.mtimeMs);
      }
    });
  }, [appliquerJournal]);

  const demarrerMaj = useCallback(() => {
    if (enVol.current) return;
    enVol.current = true;
    void emitAck<{ ok?: boolean; alreadyRunning?: boolean; error?: string }>("system:update-request").then((res) => {
      enVol.current = false;
      if (res === null) {
        setMajErreur("The service didn't respond (8 s) — try again once the connection is back.");
        return;
      }
      if (res.ok) {
        setMajErreur(null);
        setMajDone(null);
        // Déjà en vol (autre client, double-clic) : on suit le journal existant au lieu d'en inventer un.
        relireJournal();
      } else {
        setMajErreur(res.error ?? "Couldn't submit the update request");
      }
    });
  }, [relireJournal]);

  const verifierMaj = useCallback(() => {
    void emitAck<ReponseVerification>("system:update-check").then((res) => {
      if (res === null) {
        setMajErreur("The service didn't respond (8 s) — try again once the connection is back.");
        return;
      }
      setMajErreur(null);
      appliquerEtat(res);
    });
  }, [appliquerEtat]);

  // Le service pousse `system:update-state` (démarrage + 6 h) ; le relais pousse le journal.
  useEffect(() => {
    const socket = getSocket();
    const onEtat = (payload: unknown) => {
      const p = (payload ?? {}) as ReponseVerification & { manifeste?: SanteManifeste | null };
      if (p.manifeste) setManifeste(p.manifeste);
      appliquerEtat({
        installed: p.installed,
        available: p.available,
        checkedAt: p.checkedAt,
        error: p.error,
      });
    };
    const onJournal = (snapshot: { text?: string; mtimeMs?: number } = {}) => {
      if (typeof snapshot.text !== "string") return;
      appliquerJournal(snapshot.text, snapshot.mtimeMs);
    };
    const onHello = (payload: unknown) => {
      const p = (payload ?? {}) as { update?: ReponseVerification | null };
      if (!p.update) return;
      appliquerEtat({
        installed: p.update.installed,
        available: p.update.available,
        checkedAt: p.update.checkedAt,
        error: p.update.error,
      });
    };
    const onConnect = () => relireJournal();
    socket.on("system:update-state", onEtat);
    socket.on("hello", onHello);
    socket.on("system:update-log:changed", onJournal);
    socket.on("connect", onConnect);
    return () => {
      socket.off("system:update-state", onEtat);
      socket.off("hello", onHello);
      socket.off("system:update-log:changed", onJournal);
      socket.off("connect", onConnect);
    };
  }, [appliquerEtat, appliquerJournal, relireJournal]);

  // Au montage : l'état partagé de mise à jour (le hello du service porte
  // installed/available/checkedAt/error — le même que system:update-state), le manifeste du lanceur
  // et le journal frais (même borné à 8 s, comme S/sante-card).
  useEffect(() => {
    void emitAck<{ update?: ReponseVerification | null }>("hello").then((info) => {
      const u = info?.update;
      if (!u) return;
      appliquerEtat({ installed: u.installed, available: u.available, checkedAt: u.checkedAt, error: u.error });
    });
    void emitAck<{ manifeste?: SanteManifeste | null }>("system:sante-manifeste").then((res) => {
      if (res?.manifeste) setManifeste(res.manifeste);
    });
    relireJournal();
  }, [appliquerEtat, relireJournal]);

  const fil = useMemo(() => (majLog !== null ? parseFil(majLog, traduireLigneApp) : []), [majLog]);
  const majEtat = etatDeMaj(maj);
  const majActif = majLog !== null && majDone === null;

  return {
    maj,
    majEtat,
    verifieLabel: libelleVerification(maj.checkedAt),
    majLog,
    majActif,
    majDone,
    majFinA,
    majErreur,
    fil,
    manifeste,
    demarrerMaj,
    verifierMaj,
  };
}

/** La ligne utile du journal (contexte du garde-fou) — exportée pour la partielle. */
export const derniereLigneJournal = (majLog: string | null): string => (majLog ? derniereLigne(majLog) : "");
