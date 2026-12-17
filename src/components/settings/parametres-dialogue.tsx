"use client";

// Le dialogue des Paramètres, en deux contenances (DESIGN-EPURE §30–§31) : le
// volet de 860 px, et la page entière de Skills et Providers. UN SEUL dialogue
// Radix — la page est un volet qui prend tout l'écran, pas une route : le chat
// reste monté dessous (socket, tour en vol, brouillon), « ‹ » ou Échap le
// ramène. L'arbre est le même des deux côtés (enveloppe, rail, colonne) : le
// passage d'une contenance à l'autre garde le focus sur l'entrée choisie.
// Classes du volet : celles du Sheet `side="left"` tel que settings-panel.tsx
// le surchargeait (corps verbatim, ordre conservé pour tailwind-merge).
import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { XIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const CLASSE_VOLET = [
  "inset-y-0 left-0 h-full w-full border-r sm:max-w-none",
  "gap-0 overflow-hidden bg-card p-0 shadow-2xl",
  "data-[state=closed]:duration-300 data-[state=open]:duration-300",
  "data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left",
  "min-[1100px]:w-[860px] min-[1100px]:max-w-none min-[1100px]:rounded-r-[22px] min-[1100px]:border-r min-[1100px]:border-border",
].join(" ");

/** Toute la page, la marge de 24 px autour de la carte (comme l'aperçu). */
const CLASSE_PAGE =
  "inset-0 w-full bg-background p-6 data-[state=closed]:fade-out-0 data-[state=closed]:duration-200";

export function ParametresDialogue({
  open,
  onOpenChange,
  page,
  onEscapeKeyDown,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** True : la page entière ; false : le volet de 860 px. */
  page: boolean;
  /** Échap, AVANT que Radix ne referme : un écran ouvert dans la page le garde
   *  pour remonter d'un cran (preventDefault) ; sinon le dialogue se referme. */
  onEscapeKeyDown?: (e: KeyboardEvent) => void;
  children: React.ReactNode;
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          className={cn(
            "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50",
            // La page couvre tout : plus rien à assombrir derrière.
            page && "hidden"
          )}
        />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          onEscapeKeyDown={onEscapeKeyDown}
          className={cn(
            "fixed z-50 flex flex-col transition ease-in-out data-[state=open]:animate-in data-[state=closed]:animate-out",
            page ? CLASSE_PAGE : CLASSE_VOLET
          )}
        >
          <DialogPrimitive.Title className="sr-only">Paramètres</DialogPrimitive.Title>
          <div
            className={cn(
              "flex h-full w-full flex-col min-[1100px]:flex-row",
              page &&
                "mx-auto max-w-[1600px] overflow-clip rounded-r-[22px] border border-border bg-card shadow-2xl"
            )}
          >
            {children}
          </div>
          {/* Une action, un seul endroit : la page a « ‹ Retour », le volet a sa croix. */}
          {page ? null : (
            <DialogPrimitive.Close className="ring-offset-background focus:ring-ring data-[state=open]:bg-secondary absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none">
              <XIcon className="size-4" />
              <span className="sr-only">Fermer</span>
            </DialogPrimitive.Close>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
