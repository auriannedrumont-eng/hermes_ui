// Champ « Nom du nouveau dossier » de la navigation disque ((40), 29/11).
// Entrée crée le dossier RÉEL sur le disque (POST /disk/mkdir), Échap ou clic
// extérieur annule ; l'erreur du service (nom invalide, doublon) remonte à la
// zone d'erreur commune de la modale.
// ((127)) Feuille à part : les DEUX modales (ajouter un dossier, dossier de la
// conversation) créent un dossier avec le même champ, sans alourdir la
// navigation ni l'une des deux modales.
"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { creerDossier } from "@/lib/disk-listing";

export function ChampMkdirDossier({
  dossier,
  onErreur,
  onCree,
  onFerme,
}: {
  /** Dossier navigué : le nouveau dossier naît dedans. */
  dossier: string;
  onErreur: (message: string) => void;
  /** Succès : l'appelant referme le champ et relit le dossier. */
  onCree: () => Promise<void> | void;
  onFerme: () => void;
}) {
  const [nom, setNom] = useState("");
  const [occupe, setOccupe] = useState(false);

  const creer = async (): Promise<void> => {
    if (occupe) return;
    const nomPropre = nom.trim();
    if (!nomPropre) return;
    setOccupe(true);
    try {
      const erreur = await creerDossier(dossier, nomPropre);
      if (erreur) {
        onErreur(erreur);
        return;
      }
      await onCree();
    } finally {
      setOccupe(false);
    }
  };

  return (
    <Input
      autoFocus
      value={nom}
      onChange={(e) => setNom(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") void creer();
        else if (e.key === "Escape") onFerme();
      }}
      onBlur={onFerme}
      placeholder="Nom du nouveau dossier"
      aria-label="Nom du nouveau dossier"
      className="h-7 rounded-lg text-[12.5px]"
    />
  );
}
