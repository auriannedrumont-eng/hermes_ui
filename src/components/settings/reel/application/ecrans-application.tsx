"use client";
// Le rendu d'un écran de données réel (un écran de la bibliothèque, ses lignes et son pied) et la
// garde des actions destructives des presets : la même composition que l'aperçu — les lignes et
// leurs commandes dans 760 px, comme une fiche — avec, pour la fiche d'un preset, le dialogue de
// confirmation de suppression (ConfirmDestructiveDialog, la garde unique du dépôt).
import type { ReactNode } from "react";
import { ConfirmDestructiveDialog } from "@/components/shared/confirm-destructive-dialog";
import type { ChatProfile } from "@/lib/profiles";
import type { EcranDonnee } from "@/app/parametres-apercu/donnees-types";
import { EcranCorps, PiedEcran } from "@/app/parametres-apercu/entrees";
import type { OutilsEntree } from "@/app/parametres-apercu/source";

/** La garde d'une suppression de preset : le texte de la vraie page (profiles-section.tsx). */
export type GardePreset = { preset: ChatProfile; onFermer: () => void; onConfirmer: () => void };

/** Ce que l'aperçu dit d'un écran absent de ses tables (titre seul). */
export function ecranAbsent(): ReactNode {
  return <p className="text-[12.5px] text-muted-foreground">This screen is not drawn yet in this preview.</p>;
}

/** Le corps d'un écran de données : les lignes réelles de l'écran, son pied, et au besoin la garde. */
export function corpsEcran(ecran: EcranDonnee, outils: OutilsEntree, garde?: GardePreset): ReactNode {
  return (
    <div className="max-w-[760px] [&>*:first-child]:mt-0">
      <EcranCorps ecran={ecran} {...outils} />
      <PiedEcran ecran={ecran} {...outils} />
      {garde && (
        <ConfirmDestructiveDialog
          open
          onOpenChange={(ouvert) => !ouvert && garde.onFermer()}
          title={`Delete "${garde.preset.name}"?`}
          description="The preset is removed from the saved list. This can't be undone — the chat settings are not changed."
          confirmLabel="Delete the preset"
          cancelLabel="Cancel"
          onConfirm={garde.onConfirmer}
        />
      )}
    </div>
  );
}
