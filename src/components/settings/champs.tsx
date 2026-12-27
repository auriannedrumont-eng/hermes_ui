// Les champs des blocs de l'entrée Hermes, lot 2 (report de la maquette,
// chantier 3 — DESIGN-EPURE §82) : une ligne à interrupteur, un nombre, un
// court texte, une liste où l'on ajoute ou retire UNE ligne. Chaque champ
// écrit chez le moteur au moment du geste (flou ou Entrée pour une saisie :
// jamais à chaque frappe) — la valeur affichée est toujours celle que le
// moteur a rendue après le geste.
"use client";

import { useId, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Ligne } from "@/components/settings/plis";
import { CLE_HERMES, type ValeurCle } from "@/lib/chat-types";
import type { ReglagesCles } from "@/hooks/use-reglages-cles";

/** La note d'un bloc ouvert : ce que le réglage fait, en une ou deux phrases. */
export function Note({ children }: { children: ReactNode }) {
  return <p className="mb-1 text-[12.5px] leading-snug text-muted-foreground">{children}</p>;
}

/** La cause d'une lecture impossible, dite une fois par bloc ouvert. */
export function NoteHorsLigne({ erreur }: { erreur: string | null }) {
  if (!erreur) return null;
  return (
    <p className="mb-1 text-[11.5px] leading-snug text-warning" role="status">
      Hermes is off or did not answer — these lines are read from Hermes itself. ({erreur})
    </p>
  );
}

/** Un sous-titre dans un bloc ouvert (« Warn after », « Snapshots »). */
export function SousTitre({ children }: { children: ReactNode }) {
  return <p className="mt-3 mb-0.5 text-[12.5px] font-medium">{children}</p>;
}

/** Une ligne à interrupteur : allumé ou éteint chez le moteur. */
export function Interrupteur({
  nom,
  actif,
  surActivation,
  desactive = false,
  sous,
  valeur,
}: {
  nom: string;
  actif: boolean;
  surActivation: (actif: boolean) => void;
  desactive?: boolean;
  sous?: ReactNode;
  /** Ce que la ligne dit en gris quand l'interrupteur attend (« Missing key »). */
  valeur?: ReactNode;
}) {
  return (
    <Ligne
      nom={nom}
      sous={sous}
      valeur={valeur}
      commande={<Switch aria-label={nom} checked={actif} disabled={desactive} onCheckedChange={surActivation} />}
    />
  );
}

function brutDe(valeur: number | null): string {
  return valeur === null ? "" : String(valeur);
}

/** Un nombre chez le moteur, borné ; `nul` = le champ vide est permis et veut
 *  dire `vide` (« No cap »). Une saisie hors bornes est rendue à la valeur du
 *  moteur, jamais envoyée. */
export function ChampNombre({
  nom,
  valeur,
  surChangement,
  min,
  max,
  pas = 1,
  nul = false,
  vide,
  unite,
  /** Ce que 0 veut dire (« unlimited »), montré en gris à la place du 0. */
  zero,
  desactive = false,
  sous,
}: {
  nom: string;
  valeur: number | null;
  surChangement: (valeur: number | null) => void;
  min: number;
  max: number;
  pas?: number;
  nul?: boolean;
  vide?: string;
  unite?: string;
  zero?: string;
  desactive?: boolean;
  sous?: ReactNode;
}) {
  const [reference, setReference] = useState(valeur);
  const [saisie, setSaisie] = useState(brutDe(valeur));
  // La valeur du moteur a bougé ailleurs : le champ la suit (ajustement
  // pendant le rendu, le motif du repo pour un état dérivé).
  if (reference !== valeur) {
    setReference(valeur);
    setSaisie(brutDe(valeur));
  }

  const valider = () => {
    const brut = saisie.trim();
    if (brut === "") {
      if (nul && valeur !== null) surChangement(null);
      else setSaisie(brutDe(valeur));
      return;
    }
    const n = Number(brut);
    // Un pas entier réclame un nombre entier : ce que le service refuserait ne
    // part pas, le champ reprend la valeur du moteur.
    if (!Number.isFinite(n) || n < min || n > max || (pas >= 1 && !Number.isInteger(n))) {
      setSaisie(brutDe(valeur));
      return;
    }
    if (n !== valeur) surChangement(n);
  };

  return (
    <Ligne
      nom={nom}
      sous={sous}
      valeur={valeur === 0 && zero ? zero : undefined}
      commande={
        <div className="flex items-center gap-2">
          <Input
            type="number"
            inputMode={pas < 1 ? "decimal" : "numeric"}
            min={min}
            max={max}
            step={pas}
            value={saisie}
            placeholder={vide}
            aria-label={nom}
            disabled={desactive}
            onChange={(e) => setSaisie(e.target.value)}
            onBlur={valider}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                valider();
              }
            }}
            className={`w-28 ${pas < 1 ? "[&::-webkit-inner-spin-button]:appearance-none" : ""}`}
          />
          {unite ? <span className="text-[12.5px] text-muted-foreground">{unite}</span> : null}
        </div>
      }
    />
  );
}

/** Un court texte chez le moteur (une adresse, un identifiant) — ou une ligne
 *  qui ne fait que le montrer (`lectureSeule`). `suggestions` : des valeurs
 *  que le navigateur propose pendant la saisie (une liste de noms connus). */
export function ChampTexte({
  nom,
  valeur,
  surChangement,
  vide,
  lectureSeule = false,
  desactive = false,
  sous,
  suggestions,
}: {
  nom: string;
  valeur: string;
  surChangement?: (valeur: string) => void;
  vide?: string;
  lectureSeule?: boolean;
  desactive?: boolean;
  sous?: ReactNode;
  suggestions?: readonly string[];
}) {
  const [reference, setReference] = useState(valeur);
  const [saisie, setSaisie] = useState(valeur);
  const liste = useId();
  if (reference !== valeur) {
    setReference(valeur);
    setSaisie(valeur);
  }

  if (lectureSeule) {
    return <Ligne nom={nom} sous={sous} valeur={valeur || vide} />;
  }

  const valider = () => {
    const brut = saisie.trim();
    setSaisie(brut);
    if (brut !== valeur) surChangement?.(brut);
  };

  return (
    <Ligne
      nom={nom}
      sous={sous}
      commande={
        <>
          <Input
            value={saisie}
            placeholder={vide}
            aria-label={nom}
            disabled={desactive}
            list={suggestions?.length ? liste : undefined}
            onChange={(e) => setSaisie(e.target.value)}
            onBlur={valider}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                valider();
              }
            }}
            className="h-8 w-full max-w-[340px]"
          />
          {suggestions?.length ? (
            <datalist id={liste}>
              {suggestions.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          ) : null}
        </>
      }
    />
  );
}

/** Une liste chez le moteur : chaque ligne part d'un geste, une ligne entre
 *  d'un geste — jamais les deux à la fois (la porte remplace la liste entière,
 *  le service ne fait entrer ou sortir qu'UNE ligne). */
export function ListeEntrees({
  nom,
  entrees,
  surAjouter,
  surRetirer,
  exemple,
  desactive = false,
}: {
  nom: string;
  entrees: string[];
  surAjouter: (ligne: string) => void;
  surRetirer: (ligne: string) => void;
  /** L'exemple montré dans le champ vide. */
  exemple: string;
  desactive?: boolean;
}) {
  const [saisie, setSaisie] = useState("");
  const ajouter = () => {
    const ligne = saisie.trim();
    if (!ligne || desactive) return;
    setSaisie("");
    surAjouter(ligne);
  };

  return (
    <ul aria-label={nom} className="mt-1">
      {entrees.length === 0 ? (
        <li className="py-1.5 text-[12.5px] text-muted-foreground">None</li>
      ) : (
        entrees.map((entree) => (
          <li key={entree} className="relative -mx-2 flex min-h-9 items-center gap-2 px-2 py-1 text-sm before:absolute before:top-0 before:left-2 before:right-2 before:h-px before:bg-border first:before:hidden">
            <span className="min-w-0 flex-1 break-all">{entree}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Remove: ${entree}`}
              disabled={desactive}
              onClick={() => surRetirer(entree)}
              className="size-8 shrink-0"
            >
              <X className="size-4" />
            </Button>
          </li>
        ))
      )}
      <li className="relative -mx-2 flex items-center gap-2 px-2 py-1 before:absolute before:top-0 before:left-2 before:right-2 before:h-px before:bg-border first:before:hidden">
        <Input
          value={saisie}
          placeholder={exemple}
          aria-label={`Add to ${nom}`}
          disabled={desactive}
          onChange={(e) => setSaisie(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              ajouter();
            }
          }}
          className="h-8 min-w-0 flex-1"
        />
        <Button type="button" variant="outline" size="sm" disabled={desactive || !saisie.trim()} onClick={ajouter}>
          Add
        </Button>
      </li>
    </ul>
  );
}

// ── La ligne d'UNE clé du moteur, guidée par la table ─────────────────────

/** Un choix fermé chez le moteur : un menu, une option à la fois. Une valeur
 *  reçue hors options (fixée ailleurs) se montre telle quelle — on peut la
 *  changer, jamais la masquer. */
export function Choix({
  nom,
  valeur,
  options,
  surChoix,
  desactive = false,
  sous,
}: {
  nom: string;
  valeur: string;
  options: { valeur: string; libelle: string }[];
  surChoix: (valeur: string) => void;
  desactive?: boolean;
  sous?: ReactNode;
}) {
  const toutes =
    valeur && !options.some((o) => o.valeur === valeur) ? [...options, { valeur, libelle: valeur }] : options;
  return (
    <Ligne
      nom={nom}
      sous={sous}
      commande={
        <Select value={valeur} onValueChange={surChoix} disabled={desactive}>
          <SelectTrigger size="sm" className="w-52 max-sm:basis-full" aria-label={nom}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="max-h-[280px]">
            {toutes.map((o) => (
              <SelectItem key={o.valeur} value={o.valeur}>
                {o.libelle}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      }
    />
  );
}

/** La valeur d'une clé sous sa forme ; ce que le moteur n'a pas rendu lisible
 *  se lit vide — jamais deviné. */
export function booleenDe(v: ValeurCle | undefined): boolean {
  return v === true;
}
export function nombreDe(v: ValeurCle | undefined): number | null {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}
export function listeDe(v: ValeurCle | undefined): string[] {
  return Array.isArray(v) ? v : [];
}

/** La ligne d'UNE clé de la table (shared/cles-hermes.ts) : l'interrupteur,
 *  le nombre, le texte ou la liste que sa forme réclame — le nom et les bornes
 *  viennent de la table. Un geste écrit la clé chez le moteur ; l'écran
 *  reçoit la valeur relue. */
export function LigneCle({
  cle,
  reglages,
  nom,
  sous,
  exemple,
  desactive = false,
  suggestions,
}: {
  cle: string;
  reglages: ReglagesCles;
  /** Un autre nom que celui de la table (deux lignes « Same error »). */
  nom?: string;
  sous?: ReactNode;
  /** L'exemple du champ d'ajout d'une liste. */
  exemple?: string;
  desactive?: boolean;
  /** Des valeurs proposées pendant la saisie d'un texte (les fuseaux connus). */
  suggestions?: readonly string[];
}) {
  const regle = CLE_HERMES[cle];
  if (!regle) return null;
  const v = reglages.valeurs[cle];
  const forme = regle.forme;
  const attente = desactive || reglages.enCours;
  const libelle = nom ?? regle.libelle;
  const texteLu = typeof v === "string" ? v : "";
  if (forme === "booleen") {
    return (
      <Interrupteur
        nom={libelle}
        actif={booleenDe(v)}
        sous={sous}
        desactive={attente}
        surActivation={(actif) => void reglages.ecrireCle(cle, actif)}
      />
    );
  }
  if (forme === "liste") {
    return (
      <ListeEntrees
        nom={libelle}
        entrees={listeDe(v)}
        exemple={exemple ?? ""}
        desactive={attente}
        surAjouter={(ligne) => void reglages.liste(cle, ligne)}
        surRetirer={(ligne) => void reglages.liste(cle, undefined, ligne)}
      />
    );
  }
  if ("texte" in forme) {
    return (
      <ChampTexte
        nom={libelle}
        valeur={texteLu}
        vide={regle.vide}
        lectureSeule={regle.lectureSeule === true}
        desactive={attente}
        sous={sous}
        suggestions={suggestions}
        surChangement={(texte) => void reglages.ecrireCle(cle, texte)}
      />
    );
  }
  if ("choix" in forme) {
    return (
      <Choix
        nom={libelle}
        valeur={texteLu}
        options={forme.choix.options}
        desactive={attente}
        sous={sous}
        surChoix={(valeur) => void reglages.ecrireCle(cle, valeur)}
      />
    );
  }
  const bornes = "entier" in forme ? forme.entier : forme.decimal;
  return (
    <ChampNombre
      nom={libelle}
      valeur={nombreDe(v)}
      min={bornes.min}
      max={bornes.max}
      pas={"entier" in forme ? 1 : forme.decimal.pas}
      nul={regle.nul === true}
      vide={regle.vide}
      zero={regle.zero}
      desactive={attente}
      sous={sous}
      surChangement={(n) => void reglages.ecrireCle(cle, n)}
    />
  );
}
