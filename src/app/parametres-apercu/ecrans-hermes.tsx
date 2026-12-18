"use client";

// Les écrans d'Hermes restés « pas encore dessinés » dans l'aperçu : dessinés ici,
// un composant par écran, rendus par le `ecranRendu` de page.tsx. Les sources réelles
// (SOUL.md lu par le moteur…) décident de ce que l'écran promet ; les exemples sont
// des données d'aperçu. Effet et confirmation passent par `enregistrer` de la page.
import { useState } from "react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Confirmation } from "./explorateur-skills";

export type EffetEcran = "redemarrage" | "conversation" | "session";

/** Ce que la page prête à un écran d'Hermes : marquer un réglage qui attend et dire son effet. */
export type OutilsEcran = { enregistrer: (effet: EffetEcran, id: string) => void };

export type EcranApercu = { titre: string; corps: ReactNode; pied?: ReactNode };

const nombre = (n: number) => n.toLocaleString("en-US");

/** Le texte d'origine de SOUL.md : l'identité par défaut du moteur (`default_soul.py`). */
const SOUL_PAR_DEFAUT = `You are Hermes Agent, built by Nous Research. Be direct: match the length of your reply to the weight of the ask — a one-line question gets a one-line answer, and finished work gets a short report of what changed, what's verified, and what's left, never a replay of the process. No filler ("Great question," "I'd be happy to"), no restating the request back, no re-summarizing what you already said, no narrating tool calls the user can see. Plain claims over adjectives; when unsure, say so plainly. Agree because it's right, not because the user said it. Depth is earned — give it when the user asks for detail, teaches, or the stakes demand it, not by default.`;

/** La borne de la zone : celle de « Custom instructions » ; le moteur n'en fixe pas pour SOUL.md. */
const SOUL_MAX = 12000;

/** Personality & style — le fichier SOUL.md du moteur : édité sur place, enregistré à la
 *  prochaine session ; « Reset to default » n'apparaît qu'au repos, quand un texte
 *  personnalisé est enregistré, et se demande sur place (un geste qui efface). */
function EcranPersonnalite({ enregistrer }: OutilsEcran) {
  const [enregistre, setEnregistre] = useState(SOUL_PAR_DEFAUT);
  const [brouillon, setBrouillon] = useState(SOUL_PAR_DEFAUT);
  const [demande, setDemande] = useState(false);
  const modifie = brouillon !== enregistre;
  const personnalise = enregistre !== SOUL_PAR_DEFAUT;
  function sauver() {
    setEnregistre(brouillon);
    enregistrer("session", "personnalite");
  }
  function reinitialiser() {
    setEnregistre(SOUL_PAR_DEFAUT);
    setBrouillon(SOUL_PAR_DEFAUT);
    setDemande(false);
    enregistrer("session", "personnalite");
  }
  return (
    <div className="max-w-[760px]">
      <div id="h-personnalite-texte">
        <label htmlFor="personnalite-soul" className="text-sm font-medium">
          SOUL.md
        </label>
        <Textarea
          id="personnalite-soul"
          value={brouillon}
          maxLength={SOUL_MAX}
          onChange={(e) => {
            setBrouillon(e.target.value);
            setDemande(false);
          }}
          rows={10}
          spellCheck={false}
          className="mt-2"
        />
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[12.5px] text-muted-foreground tabular-nums">
            {nombre(brouillon.length)} / {nombre(SOUL_MAX)}
          </span>
          {modifie && (
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setBrouillon(enregistre)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={sauver}>
                Save
              </Button>
            </div>
          )}
          {!modifie && personnalise && !demande && (
            <Button variant="outline" size="sm" onClick={() => setDemande(true)}>
              Reset to default
            </Button>
          )}
        </div>
        {!modifie && demande && (
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <Confirmation
              message="Reset the personality to default?"
              libelle="Reset"
              surAnnulation={() => setDemande(false)}
              surConfirmation={reinitialiser}
            />
          </div>
        )}
      </div>
    </div>
  );
}

const ECRANS: Record<string, (outils: OutilsEcran) => EcranApercu> = {
  personnalite: (outils) => ({
    titre: "Personality & style",
    corps: <EcranPersonnalite {...outils} />,
  }),
};

/** L'écran d'Hermes dessiné à la main pour cet id, sinon null (données et autres maîtres). */
export function ecranDeHermes(id: string, outils: OutilsEcran): EcranApercu | null {
  return ECRANS[id]?.(outils) ?? null;
}
