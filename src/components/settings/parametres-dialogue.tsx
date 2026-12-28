"use client";

// Le dialogue des Paramètres — la fenêtre de l'aperçu posée sur le chat (panneau réel, lot 1b).
// UN SEUL dialogue Radix — pas une route : le chat reste monté dessous (socket, tour en vol,
// brouillon), la croix ou Échap le ramène. L'overlay est un voile (bg-black/50, comme les autres
// dialogues de l'application) : le chat reste visible, voilé, dans la moitié droite. Le contenu
// est un tiroir collé au bord gauche qui prend la moitié de l'écran sur ordinateur (toute la
// largeur sur téléphone, LARGEUR_PANNEAU dans coquille.tsx) : c'est `<Parametres>` (la
// bibliothèque) qui dessine la page, le cadre (rail collé au bord gauche), le menu, la loupe et
// le volet, exactement comme /parametres-apercu, dont la page porte la même largeur.
// Le focus : à l'ouverture il vient au conteneur (aucun cadre — dans l'aperçu, rien n'est focalisé) ;
// le piège de Radix et le retour du focus à l'ouverture restent les siens. Échap : Radix l'attrape au
// document avant React ; `onEscapeKeyDown` décide — loupe, écran ouvert : on remonte d'un cran et le
// dialogue reste ; sinon il se ferme. Le défilement : Radix verrouille la fenêtre ; la page du
// panneau (`main`, marquée `data-defilement-parametres`) défile dans le tiroir comme dans
// l'aperçu — le dialogue lui-même ne défile pas, et la bibliothèque y remonte par ce marqueur.
import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { XIcon } from "lucide-react";
import { LARGEUR_PANNEAU } from "@/app/parametres-apercu/coquille";

export function ParametresDialogue({
  open,
  onOpenChange,
  onEscapeKeyDown,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Échap, AVANT que Radix ne referme : la loupe ou un écran ouvert garde le dialogue
   *  pour remonter d'un cran (preventDefault) ; sinon le dialogue se referme. */
  onEscapeKeyDown?: (e: KeyboardEvent) => void;
  children: React.ReactNode;
}) {
  const contenu = React.useRef<HTMLDivElement | null>(null);
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        {/* Le voile des autres dialogues de l'application : le chat reste visible, voilé. */}
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <DialogPrimitive.Content
          ref={contenu}
          aria-describedby={undefined}
          onEscapeKeyDown={onEscapeKeyDown}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            contenu.current?.focus();
          }}
          className={`fixed inset-y-0 left-0 z-50 outline-none ${LARGEUR_PANNEAU}`}
        >
          <DialogPrimitive.Title className="sr-only">Settings</DialogPrimitive.Title>
          {children}
          {/* Une action, un seul endroit : la croix ferme, en haut à droite de la fenêtre. */}
          <DialogPrimitive.Close className="ring-offset-background focus:ring-ring data-[state=open]:bg-secondary absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none">
            <XIcon className="size-4" />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
