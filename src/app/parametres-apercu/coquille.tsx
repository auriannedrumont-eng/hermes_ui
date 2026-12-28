"use client";
// La coquille des Paramètres : le cadre (panneau étroit ou page large), le rail des trois familles,
// le sélecteur étroit, les notes du bas du volet. Elle ne lit aucune donnée d'exemple : le menu
// lui vient de la source ; la loupe lui est passée toute faite.
import { type ReactNode } from "react";
import { Cpu, type LucideIcon } from "lucide-react";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Etiquette } from "./primitives";
import { EFFETS, type Effet } from "./effets";
import type { MenuParametres } from "./source";

export function EntreeRail({
  icon: Icon,
  label,
  actif = false,
}: {
  icon: LucideIcon;
  label: string;
  actif?: boolean;
}) {
  return (
    <span
      className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[12.5px] ${
        actif
          ? "bg-hermes-soft font-semibold text-hermes-text"
          : "font-medium text-muted-foreground"
      }`}
    >
      <Icon className="size-[14px]" />
      {label}
    </span>
  );
}

/** Une entrée du rail qui s'ouvre ; active, elle porte la même marque que « Hermes ».
 *  Un point, et un seul, pour ce qui demande une action (DESIGN-EPURE E5). */
export function EntreeRailCliquable({
  icon,
  id,
  label,
  actif,
  alerte = false,
  choisir,
}: {
  icon: LucideIcon;
  id: string;
  label: string;
  actif: boolean;
  alerte?: boolean;
  choisir: (id: string) => void;
}) {
  return (
    <button
      type="button"
      aria-current={actif ? "true" : undefined}
      onClick={() => choisir(id)}
      className="relative w-full cursor-pointer rounded-md text-left transition-colors hover:bg-foreground/5 focus-visible:ring-[3px] focus-visible:ring-ring/50 outline-none"
    >
      <EntreeRail icon={icon} label={label} actif={actif} />
      {alerte && (
        <>
          <span className="sr-only"> — action required</span>
          <span
            aria-hidden="true"
            className="absolute top-1/2 right-2.5 size-1.5 -translate-y-1/2 rounded-full bg-hermes-strong"
          />
        </>
      )}
    </button>
  );
}

export type PropsRail = {
  entree: string;
  choisir: (id: string) => void;
  loupe: ReactNode;
  /** Le point d'une entrée : ce qui demande une action, lu dans l'état quand l'entrée en a. */
  alerteDe: (id: string) => boolean;
  /** Le point d'Hermes, dont l'état vit dans la page. */
  alerteHermes: boolean;
  /** Le menu : Hermes seule en tête, les ajouts, les applications. */
  menu: MenuParametres;
};

/** Le contenu du rail : la marque, la loupe, les trois familles. Il suit le défilement (retouche
 *  du 26/12) : après une arrivée bas dans une page longue, la loupe et les sections ne quittent
 *  pas l'écran. */
export function ContenuRail({ entree, choisir, loupe, alerteDe, alerteHermes, menu }: PropsRail) {
  return (
    <div className="sticky top-3 flex flex-col gap-0.5">
      <div className="flex items-center gap-2 px-1 pb-2">
        <span className="flex size-[26px] items-center justify-center rounded-sm bg-hermes text-hermes-foreground">
          <Cpu className="size-[14px]" />
        </span>
        <b className="text-[14px] font-bold tracking-tight">Settings</b>
      </div>
      <div className="mb-1.5">{loupe}</div>
      <EntreeRailCliquable {...menu.hermes} actif={entree === menu.hermes.id} alerte={alerteHermes} choisir={choisir} />
      <Etiquette className="px-2.5">Add-ons</Etiquette>
      {menu.ajouts.map((entreeDuRail) => (
        <EntreeRailCliquable
          key={entreeDuRail.id}
          {...entreeDuRail}
          alerte={alerteDe(entreeDuRail.id)}
          actif={entree === entreeDuRail.id}
          choisir={choisir}
        />
      ))}
      <Etiquette className="px-2.5">Application</Etiquette>
      {menu.application.map((entreeDuRail) => (
        <EntreeRailCliquable
          key={entreeDuRail.id}
          {...entreeDuRail}
          alerte={alerteDe(entreeDuRail.id)}
          actif={entree === entreeDuRail.id}
          choisir={choisir}
        />
      ))}
    </div>
  );
}

/** Le rail : trois familles (Hermes, Add-ons, Application) ; l'entrée ouverte remplace le contenu
 *  du volet. Sa colonne court sur toute la hauteur du panneau ; son contenu, lui, reste en vue. */
export function RailParametres(props: PropsRail) {
  return (
    <nav
      aria-label="Settings sections"
      className="hidden w-[208px] flex-none flex-col border-r border-border bg-background p-3 sm:flex"
    >
      <ContenuRail {...props} />
    </nav>
  );
}

/** Sous 640 px le rail n'a pas la place et disparaît : ce menu tient sa place, en haut du
 *  contenu (DESIGN-EPURE §24, lot 4 — « rien ne le remplace »). Sur les écrans plus larges
 *  le rail est là, le menu ne se montre pas. */
export function SelecteurSections({ entree, choisir, menu }: { entree: string; choisir: (id: string) => void; menu: MenuParametres }) {
  return (
    <div className="mb-5 sm:hidden">
      {/* Le mot que le rail porte en tête de ses entrées : sans lui, à l'étroit, on ne
          sait plus qu'on est dans les Paramètres. */}
      <p className="mb-1.5 text-[12.5px] font-medium tracking-wide text-muted-foreground uppercase">Settings</p>
      <Select value={entree} onValueChange={choisir}>
        <SelectTrigger className="w-full" aria-label="Settings section">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={menu.hermes.id}>{menu.hermes.label}</SelectItem>
          <SelectGroup>
            <SelectLabel>Add-ons</SelectLabel>
            {menu.ajouts.map((entreeDuRail) => (
              <SelectItem key={entreeDuRail.id} value={entreeDuRail.id}>
                {entreeDuRail.label}
              </SelectItem>
            ))}
          </SelectGroup>
          <SelectGroup>
            <SelectLabel>Application</SelectLabel>
            {menu.application.map((entreeDuRail) => (
              <SelectItem key={entreeDuRail.id} value={entreeDuRail.id}>
                {entreeDuRail.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}

/** Ce qui attend et les renvois se disent ici, jamais sur une ligne ; l'écart à la valeur
 *  d'origine aussi (`avant`, §40), avant ce qui attend. */
export function NotesVolet({
  attente,
  note,
  avant,
}: {
  attente: Partial<Record<Effet, string[]>>;
  note: string | null;
  avant?: ReactNode;
}) {
  const attenteAffichee = (Object.keys(EFFETS) as Effet[]).filter(
    (e) => (attente[e]?.length ?? 0) > 0
  );
  return (
    <div role="status" aria-live="polite" className="mt-6 space-y-1">
      {avant}
      {attenteAffichee.map((effet) => {
        const n = attente[effet]?.length ?? 0;
        return (
          <p key={effet} className="text-[12.5px] text-muted-foreground">
            Pending — {n} setting{n > 1 ? "s" : ""} applied{" "}
            {EFFETS[effet]}
          </p>
        );
      })}
      {note && <p className="text-[12.5px] text-muted-foreground">{note}</p>}
    </div>
  );
}

/** Un navigateur de plusieurs centaines d'objets prend la page ; un écran de réglages
 *  reste dans le volet étroit. Providers et Skills sont larges d'un bout à l'autre : la
 *  grille est l'entrée, puis les fiches et les écrans autour (DESIGN-EPURE §22, §24). */
export function pageLargePour(entree: string, grilles: Record<string, unknown>): boolean {
  return Boolean(grilles[entree]);
}

/** La largeur du panneau : la moitié de l'écran sur ordinateur — décision de l'utilisatrice du
 *  28/12, un tiroir ouvert sur le chat voilé — et toute la largeur sur téléphone (une moitié de
 *  390 px serait illisible). Le dialogue (parametres-dialogue.tsx) et la page de l'aperçu
 *  portent tous deux cette classe autour de `<Parametres>` ; le cadre, lui, remplit son
 *  conteneur. */
export const LARGEUR_PANNEAU = "w-full sm:w-1/2";

/** Le panneau remplit son conteneur (pleine largeur sur téléphone, moitié sur ordinateur —
 *  voir `LARGEUR_PANNEAU`) : bord à bord, rail collé au bord gauche, sans marge, sans coin
 *  arrondi, sans bordure, sans ombre ; la hauteur suit le viewport dynamique par
 *  `h-app-full` (globals.css). Décision du 27/12 (plein écran) resserrée le 28/12.
 *
 *  Le défilement vit dans la page du panneau (`main`, `overflow-y-auto`), pas dans le cadre
 *  : le dialogue ne défile donc plus lui-même. La page de l'aperçu et le tiroir du dialogue
 *  ont ainsi le même défileur — même largeur utile quand ça défile (la barre rogne la page
 *  d'un côté comme de l'autre), sinon 5 à 10 px d'écart entre les deux. */
export function classesDuCadre() {
  return {
    page: "h-app-full w-full overflow-y-auto overscroll-contain bg-background",
    cadre: "flex min-h-app-full w-full overflow-clip bg-card",
  };
}
