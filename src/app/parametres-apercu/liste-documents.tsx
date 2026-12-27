"use client";
// La liste des documents générés, par projet — sous les lignes de l'écran « Generated documents »
// (Data & Privacy). La structure et les mots sont ceux de la vraie page Storage
// (src/components/settings/storage-section.tsx) : un en-tête par projet (« N documents · taille »,
// « Clean up »), une rangée par version (sigle du type, nom, « v1 » verte quand c'est la dernière,
// taille · date, corbeille), l'annulation de 7 secondes. Ajout du dessin (DESIGN-EPURE §67) : la
// conversation d'où vient le fichier, sous son nom, et la phrase du haut qui dit la suppression
// à l'unité. La liste n'existe que dans la vraie page : la maquette ne montrait que des synthèses.
// Les pièces du dessin (rangée, groupe, cadre, bandeau) sont exportées et ne lisent que leurs
// props : l'aperçu leur donne ses documents d'exemple, l'application ses versions de storage:list.
import { useEffect, useState, type ReactNode } from "react";
import { ChevronDown, ChevronRight, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { EtatComplement } from "./donnees-types";
import {
  HORS_PROJET,
  VUE_DOCUMENTS,
  cleSuppression,
  depassees,
  groupesVisibles,
  marquerVide,
  nomDe,
  octets,
  sansDocuments,
  type DocumentGenere,
  type GroupeDocuments,
  type TriDocuments,
} from "./documents-generes";
import { COULEUR_EXCEPTION } from "./primitives";

/** STORAGE_UNDO_MS : la fenêtre d'annulation de la vraie page. */
const UNDO_MS = 7000;
const DATE = new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short", year: "numeric" });
const SIGLE: Record<string, string> = { html: "HTML", svg: "SVG", image: "IMG", markdown: "MD", code: "CODE", csv: "CSV", json: "JSON", pdf: "PDF" };
export const libelleDate = (iso: string) => DATE.format(new Date(iso));

/** Un document de la liste, tel que le dessin le lit : l'aperçu donne ses `DocumentGenere`,
 *  l'application ses versions de `storage:list`. `epingle` : la version est épinglée — elle reste,
 *  sa corbeille est sourde. */
export type DocumentListe = {
  /** L'identifiant de la version chez le service (storage:list) ; l'aperçu n'en a pas. */
  id?: string;
  nom: string;
  kind: string;
  version: number;
  octets: number;
  date: string;
  conversation: string;
  epingle?: boolean;
};

/** Ce que dit le bandeau sous la liste : un geste fait, et son annulation quand la fenêtre est ouverte. */
export type MessageDocuments = { titre: string; description?: string; annuler?: () => void };

/** La version : « v1 », verte quand c'est la dernière de son nom, grise quand elle est dépassée. */
function PastilleVersion({ document: d, derniere }: { document: { version: number }; derniere: boolean }) {
  return (
    <span className={cn("flex-none rounded-full px-[7px] py-px text-[11px] font-bold", derniere ? "bg-success/10 text-success" : "bg-muted text-muted-foreground")}>
      v{d.version}
    </span>
  );
}

/** La rangée d'une version ; `inerte` : la corbeille attend (version épinglée, ou un geste en vol). */
export function LigneDocument({
  document: d,
  derniere,
  surSuppression,
  inerte = false,
}: {
  document: DocumentListe;
  derniere: boolean;
  surSuppression: () => void;
  inerte?: boolean;
}) {
  return (
    <div className="group flex items-center gap-2 rounded-sm px-1.5 py-1.5 text-[12.5px] hover:bg-muted">
      <span className="grid h-[22px] w-[34px] flex-none place-items-center rounded-[4px] bg-muted text-[11px] font-bold tracking-[0.03em] text-muted-foreground">
        {SIGLE[d.kind] ?? d.kind.toUpperCase().slice(0, 4)}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-px">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="truncate font-medium">{d.nom}</span>
          <PastilleVersion document={d} derniere={derniere} />
        </span>
        <span className="truncate text-[11px] text-muted-foreground">from “{d.conversation}”</span>
        {/* Étroit : la taille et la date passent sous le nom, le nom garde sa place. */}
        <span className="truncate text-[11px] text-muted-foreground tabular-nums sm:hidden">
          {octets(d.octets)} · {libelleDate(d.date)}
        </span>
      </span>
      <span className="flex-none text-[11px] whitespace-nowrap text-muted-foreground tabular-nums max-sm:hidden">
        {octets(d.octets)} · {libelleDate(d.date)}
      </span>
      {d.epingle && <span className={cn("flex-none text-[11px] font-semibold", COULEUR_EXCEPTION.action)}>Pinned</span>}
      <Button
        type="button"
        variant="ghost"
        onClick={surSuppression}
        disabled={inerte}
        title={d.epingle ? `${d.nom} v${d.version} — pinned version, can't be deleted` : `Delete ${d.nom} v${d.version}`}
        aria-label={`Delete ${d.nom} v${d.version}`}
        className="grid size-6 flex-none place-items-center rounded-sm text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
      >
        <Trash2 className="size-[13px]" strokeWidth={2} />
      </Button>
    </div>
  );
}

/** Un projet : son en-tête (déroulé, compte, « Clean up ») et, déroulé, ses documents. `nettoyageEnCours` :
 *  le geste est en vol — la commande le dit et attend. */
export function GroupeDocumentsListe({
  nom,
  horsProjet,
  documents,
  deroule,
  surDeroule,
  surSuppression,
  surNettoyage,
  nettoyageInerte = false,
  nettoyageEnCours = false,
}: {
  nom: string;
  horsProjet: boolean;
  documents: DocumentListe[];
  deroule: boolean;
  surDeroule: () => void;
  surSuppression: (d: DocumentListe) => void;
  surNettoyage: () => void;
  nettoyageInerte?: boolean;
  nettoyageEnCours?: boolean;
}) {
  const poids = octets(documents.reduce((n, d) => n + d.octets, 0));
  const derniereDe = new Map<string, number>();
  documents.forEach((d) => derniereDe.set(d.nom, Math.max(derniereDe.get(d.nom) ?? 0, d.version)));
  return (
    <section aria-label={horsProjet ? nom : `Project ${nom}`} className="border-t border-border first:border-t-0">
      <div className="flex items-center gap-2.5 px-3 py-2 hover:bg-muted">
        <button
          type="button"
          aria-expanded={deroule}
          aria-label={`${nom} — ${documents.length} documents, ${poids}`}
          onClick={surDeroule}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-sm text-left hover:bg-transparent"
        >
          {deroule ? <ChevronDown aria-hidden className="size-3.5 flex-none text-muted-foreground" /> : <ChevronRight aria-hidden className="size-3.5 flex-none text-muted-foreground" />}
          <span className={cn("min-w-0 flex-1 truncate text-[12.5px] font-bold", horsProjet && "font-semibold text-muted-foreground")}>{nom}</span>
          {/* Étroit : le compte reste dans le nom accessible, l'en-tête ne garde que le nom du projet. */}
          <span className="flex-none text-[11px] whitespace-nowrap text-muted-foreground tabular-nums max-sm:hidden">
            {documents.length} document{documents.length === 1 ? "" : "s"} · {poids}
          </span>
        </button>
        <Button type="button" variant="outline" size="sm" onClick={surNettoyage} disabled={nettoyageInerte} className="flex-none text-[11px]">
          {nettoyageEnCours ? "Cleaning up…" : "Clean up"}
        </Button>
      </div>
      {deroule && (
        <div className="pb-2.5 pl-[22px] pr-1.5">
          {documents.length === 0 && (
            <p className="px-1.5 py-2 text-center text-[12.5px] text-muted-foreground">No versions — this project was fully cleaned up.</p>
          )}
          {documents.map((d) => (
            <LigneDocument key={`${d.nom}:v${d.version}`} document={d} derniere={d.version === derniereDe.get(d.nom)} surSuppression={() => surSuppression(d)} />
          ))}
        </div>
      )}
    </section>
  );
}

/** Le cadre de la liste : les groupes y sont séparés par un filet, dans un bloc arrondi ; le bandeau
 *  du geste se pose sous le bloc, dans le même cadre. */
export function CadreListeDocuments({ enfants, bandeau }: { enfants: ReactNode; bandeau?: ReactNode }) {
  return (
    <div className="mt-6" data-slot="liste-documents">
      <div className="overflow-hidden rounded-xl border border-border">{enfants}</div>
      {bandeau}
    </div>
  );
}

/** Le bandeau sous la liste : ce qui vient de se passer, et « Undo » tant que la fenêtre est ouverte. */
export function BandeauMessageDocuments({ message }: { message: MessageDocuments }) {
  return (
    <div role="status" className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2 text-[12.5px]">
      <div className="min-w-0">
        <p className="font-semibold">{message.titre}</p>
        {message.description && <p className="text-muted-foreground">{message.description}</p>}
      </div>
      {message.annuler && (
        <Button type="button" variant="link" onClick={message.annuler} className="h-auto flex-none px-0 py-0 text-[12.5px] font-semibold">
          Undo
        </Button>
      )}
    </div>
  );
}

/** Un projet de l'aperçu : son groupe d'exemple, dessiné par les mêmes pièces que la vraie page. */
function GroupeDocument({
  groupe,
  deroule,
  surDeroule,
  surSuppression,
  surNettoyage,
}: {
  groupe: GroupeDocuments;
  deroule: boolean;
  surDeroule: () => void;
  surSuppression: (d: DocumentGenere) => void;
  surNettoyage: () => void;
}) {
  return (
    <GroupeDocumentsListe
      nom={nomDe(groupe)}
      horsProjet={groupe.projet === null}
      documents={groupe.documents}
      deroule={deroule}
      surDeroule={surDeroule}
      surSuppression={surSuppression}
      surNettoyage={surNettoyage}
    />
  );
}

/** Normalisation sans accents pour la recherche, comme la page réelle. */
const sansAccents = (texte: string) => texte.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Les trois tris de l'écran : la taille (le défaut), la date, le nom — ceux de la page réelle. */
const TRIER: Record<TriDocuments, (a: DocumentGenere, b: DocumentGenere) => number> = {
  taille: (a, b) => b.octets - a.octets || a.nom.localeCompare(b.nom),
  date: (a, b) => b.date.localeCompare(a.date),
  nom: (a, b) => a.nom.localeCompare(b.nom) || b.version - a.version,
};

/** La liste par projet, avec la suppression à l'unité, le nettoyage par projet et l'annulation de 7 s.
 *  Les lignes de l'écran donnent le tri, le type et la recherche : la liste les lit dans l'état. */
export function ListeDocuments({ etat }: { etat: EtatComplement }) {
  const [ouvert, setOuvert] = useState<string | null>(HORS_PROJET);
  const [message, setMessage] = useState<MessageDocuments | null>(null);
  useEffect(() => {
    if (!message?.annuler) return;
    const minuteur = setTimeout(() => setMessage(null), UNDO_MS);
    return () => clearTimeout(minuteur);
  }, [message]);
  if (sansDocuments(etat)) return null;

  const tri = (etat.lire(VUE_DOCUMENTS.tri) as TriDocuments | undefined) ?? "taille";
  const type = (etat.lire(VUE_DOCUMENTS.type) as string | undefined) ?? "All";
  const recherche = sansAccents(String(etat.lire(VUE_DOCUMENTS.recherche) ?? ""));
  const filtre = type !== "All" || recherche !== "";
  const groupes = groupesVisibles(etat)
    .map((g) => ({
      ...g,
      documents: g.documents
        .filter((d) => (type === "All" || d.kind === type) && (!recherche || sansAccents(d.nom).includes(recherche)))
        .sort(TRIER[tri] ?? TRIER.taille),
    }))
    .filter((g) => !filtre || g.documents.length > 0);
  const retirer = (documents: DocumentGenere[]) => documents.forEach((d) => etat.changer(cleSuppression(d), true));
  const restaurer = (documents: DocumentGenere[]) => documents.forEach((d) => etat.changer(cleSuppression(d), false));
  const supprimer = (g: GroupeDocuments, d: DocumentGenere) => {
    retirer([d]);
    if (g.documents.length === 1) marquerVide(etat, g);
    setMessage({
      titre: `"${d.nom}" (v${d.version}) deleted`,
      description: `${octets(d.octets)} freed — undo is available for 7 seconds.`,
      annuler: () => restaurer([d]),
    });
  };
  const nettoyer = (g: GroupeDocuments) => {
    const vieilles = depassees(g.documents);
    if (vieilles.length === 0) {
      setMessage({ titre: `Nothing to clean up in "${nomDe(g)}"` });
      return;
    }
    retirer(vieilles);
    if (g.documents.length === vieilles.length) marquerVide(etat, g);
    setMessage({
      titre: `✓ ${vieilles.length} files deleted · ${octets(vieilles.reduce((n, d) => n + d.octets, 0))} freed (measured)`,
      annuler: () => restaurer(vieilles),
    });
  };

  return (
    <CadreListeDocuments
      enfants={
        groupes.length === 0 ? (
          // Une recherche ou un filtre ne laisse rien : la page réelle le dit, elle ne montre pas de cadre vide.
          <p role="status" className="px-3 py-4 text-center text-[12.5px] text-muted-foreground">
            No files match these filters.
          </p>
        ) : (
          groupes.map((g) => (
            <GroupeDocument
              key={nomDe(g)}
              groupe={g}
              deroule={ouvert === nomDe(g)}
              surDeroule={() => setOuvert((v) => (v === nomDe(g) ? null : nomDe(g)))}
              surSuppression={(d) => supprimer(g, d)}
              surNettoyage={() => nettoyer(g)}
            />
          ))
        )
      }
      bandeau={message && <BandeauMessageDocuments message={message} />}
    />
  );
}
