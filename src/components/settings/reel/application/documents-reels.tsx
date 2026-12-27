"use client";
// L'écran « Generated documents » (Data & Privacy, 06 §5) : l'inventaire réel du service
// (storage:list) dessiné par les pièces de la bibliothèque (CadreListeDocuments,
// GroupeDocumentsListe, BandeauMessageDocuments) — la même liste que l'aperçu, avec la corbeille
// à l'unité (storage:deleteVersion), le nettoyage par projet (storage:cleanProject), l'annulation
// de 7 s (storage:undo), le chien de garde de 8 s et la lecture qui relance après storage:changed.
// Le tri, le filtre par type et la recherche sont des clés de vue passées en lignes de l'écran
// (l'aperçu ne les a pas encore : lot 6) ; les versions épinglées ne se suppriment pas.
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { emitAck } from "@/lib/emit-ack";
import type { StorageEntry, StorageMutationError, StorageMutationResult, StorageUndoResult } from "@/lib/chat-types";
import type { EtatComplement } from "@/app/parametres-apercu/donnees-types";
import { BandeauMessageDocuments, CadreListeDocuments, GroupeDocumentsListe, type DocumentListe, type MessageDocuments } from "@/app/parametres-apercu/liste-documents";
import { VUE, octets } from "./cles-reelles";
import { FENETRE_ANNULATION_MS, TEXTES_STOCKAGE, useInventaireStockage } from "./stockage-reel";

const HORS_PROJET = "No project";
type Reponse<T> = (T & { ok: true }) | StorageMutationError | null;

const minus = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Le document tel que la liste le lit : la version storage:list, son auteur et son épingle. */
const versDocument = (e: StorageEntry): DocumentListe => ({
  id: e.id,
  nom: e.name,
  kind: e.kind,
  version: e.version,
  octets: e.size,
  date: e.createdAt,
  conversation: e.conversationTitle,
  epingle: e.pinned,
});

/** Un groupe de la liste : le projet (ou « No project », toujours en dernier) et ses versions. */
type Groupe = { cle: string; nom: string; horsProjet: boolean; entrees: StorageEntry[] };

function groupesDe(entrees: StorageEntry[]): Groupe[] {
  const parProjet = new Map<string, Groupe>();
  for (const e of entrees) {
    const cle = e.projectId ?? "__hors";
    let groupe = parProjet.get(cle);
    if (!groupe) {
      groupe = { cle, nom: e.projectId === null ? HORS_PROJET : e.projectName || HORS_PROJET, horsProjet: e.projectId === null, entrees: [] };
      parProjet.set(cle, groupe);
    }
    groupe.entrees.push(e);
  }
  return [...parProjet.values()].sort((a, b) => Number(a.horsProjet) - Number(b.horsProjet));
}

type Tri = "taille" | "date" | "nom";
const TRIER: Record<Tri, (a: StorageEntry, b: StorageEntry) => number> = {
  taille: (a, b) => b.size - a.size || a.name.localeCompare(b.name),
  date: (a, b) => b.createdAt.localeCompare(a.createdAt),
  nom: (a, b) => a.name.localeCompare(b.name) || b.version - a.version,
};

export function DocumentsReels({ etat }: { etat: EtatComplement }) {
  const inventaire = useInventaireStockage();
  const [message, setMessage] = useState<MessageDocuments | null>(null);
  const [enVol, setEnVol] = useState<string | null>(null);
  const [ouvert, setOuvert] = useState<string | null | undefined>(undefined);
  const montes = useRef(true);
  const minuteur = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    montes.current = true;
    return () => {
      montes.current = false;
      if (minuteur.current) clearTimeout(minuteur.current);
    };
  }, []);

  /** Le bandeau : un geste fait, et « Undo » tant que la fenêtre de 7 s est ouverte. */
  const annoncer = (m: MessageDocuments) => {
    if (!montes.current) return;
    if (minuteur.current) clearTimeout(minuteur.current);
    setMessage(m);
    if (m.annuler) minuteur.current = setTimeout(() => montes.current && setMessage(null), FENETRE_ANNULATION_MS);
  };

  const annuler = async (token: string, n: number) => {
    const res = await emitAck<Reponse<StorageUndoResult>>("storage:undo", { token });
    if (!montes.current) return;
    if (!res) return annoncer({ titre: "Undo not confirmed", description: "The service didn't respond (8 s) — check the list before concluding." });
    if (res.ok) return annoncer({ titre: "Undo done", description: `${n} version${n > 1 ? "s" : ""} restored.` });
    annoncer(
      res.code === "gone"
        ? { titre: "Undo window expired", description: "The 7 seconds are up — the deletion is permanent." }
        : { titre: "Couldn't undo", description: res.error }
    );
  };

  const supprimer = async (d: DocumentListe) => {
    if (!d.id || enVol) return;
    setEnVol(d.id);
    const res = await emitAck<Reponse<StorageMutationResult>>("storage:deleteVersion", { id: d.id });
    if (!montes.current) return;
    setEnVol(null);
    if (!res) return annoncer({ titre: "The service didn't respond (8 s) — check the list before concluding." });
    if (!res.ok) {
      return annoncer(
        res.code === "pinned"
          ? { titre: "This version is pinned — it stays", description: res.error }
          : { titre: `Couldn't delete "${d.nom}" (v${d.version})`, description: res.error }
      );
    }
    const jeton = res.undoToken;
    annoncer({
      titre: `"${d.nom}" (v${d.version}) deleted`,
      description: `${octets(res.bytesFreed)} freed (measured) — undo is available for 7 seconds.`,
      annuler: jeton ? () => void annuler(jeton, 1) : undefined,
    });
  };

  const nettoyer = async (g: Groupe) => {
    if (enVol) return;
    setEnVol(`projet:${g.cle}`);
    const res = await emitAck<Reponse<StorageMutationResult>>("storage:cleanProject", { projectId: g.horsProjet ? null : g.entrees[0]?.projectId ?? null });
    if (!montes.current) return;
    setEnVol(null);
    if (!res) return annoncer({ titre: "The service didn't respond (8 s) — check the list before concluding." });
    if (!res.ok) return annoncer({ titre: `Couldn't clean up "${g.nom}"`, description: res.error });
    if (!res.undoToken || res.removed === 0) {
      return annoncer({ titre: `Nothing to clean up in "${g.nom}"`, description: "The latest version of each document is kept — only outdated versions go." });
    }
    const jeton = res.undoToken;
    annoncer({
      titre: `${res.removed} versions deleted in "${g.nom}"`,
      description: `${octets(res.bytesFreed)} freed (measured) — undo is available for 7 seconds.`,
      annuler: () => void annuler(jeton, res.removed),
    });
  };

  const tri = (etat.lire(VUE.triDocuments) as Tri | undefined) ?? "taille";
  const type = (etat.lire(VUE.typeDocuments) as string | undefined) ?? "All";
  const recherche = minus(String(etat.lire(VUE.rechercheDocuments) ?? ""));
  const groupes = useMemo(() => {
    const entrees = inventaire.entrees ?? [];
    const filtrees = entrees.filter((e) => (type === "All" || e.kind === type) && (!recherche || minus(e.name).includes(recherche)));
    return groupesDe(filtrees).map((g) => ({ ...g, entrees: [...g.entrees].sort(TRIER[tri] ?? TRIER.taille) }));
  }, [inventaire.entrees, tri, type, recherche]);

  let corps: ReactNode;
  if (inventaire.enChargement && !inventaire.entrees) {
    corps = <p className="px-3 py-4 text-center text-[12.5px] text-muted-foreground">Loading generated documents…</p>;
  } else if (inventaire.erreur) {
    corps = (
      <div role="alert" className="flex flex-col items-center gap-2 px-3 py-5 text-center text-[12.5px]">
        <p className="font-medium text-destructive">{inventaire.erreur}</p>
        <Button type="button" variant="outline" size="sm" onClick={inventaire.relancer} className="text-[11px]">
          Try again
        </Button>
      </div>
    );
  } else if (groupes.length === 0) {
    corps = (
      <p role="status" className="px-3 py-4 text-center text-[12.5px] text-muted-foreground">
        {inventaire.entrees && inventaire.entrees.length > 0 ? "No files match these filters." : TEXTES_STOCKAGE.vide}
      </p>
    );
  } else {
    corps = groupes.map((g) => {
      const documents = g.entrees.map(versDocument);
      const ouvertIci = ouvert === undefined ? groupes.indexOf(g) === 0 : ouvert === g.cle;
      return (
        <GroupeDocumentsListe
          key={g.cle}
          nom={g.nom}
          horsProjet={g.horsProjet}
          documents={documents}
          deroule={ouvertIci}
          surDeroule={() => setOuvert(ouvertIci ? null : g.cle)}
          surSuppression={(d) => void supprimer(d)}
          surNettoyage={() => void nettoyer(g)}
          nettoyageInerte={enVol !== null}
          nettoyageEnCours={enVol === `projet:${g.cle}`}
        />
      );
    });
  }

  return <CadreListeDocuments enfants={corps} bandeau={message && <BandeauMessageDocuments message={message} />} />;
}
