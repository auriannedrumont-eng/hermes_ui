// Le bloc « Hooks » de l'entrée « Tools & extensions » (report de la maquette,
// chantier 4 lot 1 — DESIGN-EPURE §84) : un interrupteur du moteur et la ligne
// « Event hooks », qui s'ouvre sur place — la liste des hooks shell (lus chez
// le moteur), le menu de l'événement, la commande, « Add ». Dans cette app,
// la passerelle ne demande jamais son consentement à un terminal : une commande
// ajoutée sans approbation ne s'enregistre pas (agent/shell_hooks.py). La
// porte du moteur (POST /api/ops/hooks) approuve au geste — c'est donc l'écran
// qui demande quand « Accept new hook commands without asking » est éteint, et
// qui n'a rien à demander quand il est allumé.
// Les gestes sont des fonctions de MODULE (règle du cliquet : un geste imbriqué
// compte dans son composant) ; le composant ne garde que le rendu.
"use client";

import { useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { Ligne, Liste } from "@/components/settings/plis";
import { Choix, LigneCle, Note, NoteHorsLigne, booleenDe } from "@/components/settings/champs";
import { ConfirmDestructiveDialog } from "@/components/shared/confirm-destructive-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import type { ReglagesCles } from "@/hooks/use-reglages-cles";
import type { HooksMoteur } from "@/hooks/use-hooks-moteur";

/** L'événement proposé d'abord (celui de l'aperçu). */
const EVENEMENT_DEFAUT = "pre_tool_call";

type Dire = (t: { title: string; description?: string }) => void;
type HookLu = { evenement: string; commande: string; approuve: boolean };

/** L'événement du menu : celui qu'on a choisi s'il est encore accepté par le
 *  moteur, sinon le premier de sa liste. */
function evenementRetenu(choisi: string, evenements: string[]): string {
  return evenements.includes(choisi) ? choisi : (evenements[0] ?? "");
}

/** « Add » : écrit chez le moteur (approuvé au geste), vide le champ si fait. */
async function ajouterSurEcran(
  hooks: HooksMoteur,
  dire: Dire,
  h: { evenement: string; commande: string },
  vider: () => void
): Promise<void> {
  const issue = await hooks.ajouter(h.evenement, h.commande);
  if (!issue.ok) return;
  vider();
  dire({ title: "Hook added", description: `« ${h.commande} » runs each time ${h.evenement} fires, in new conversations.` });
}

/** « Remove » : le moteur retire du même geste son approbation. */
async function retirerSurEcran(hooks: HooksMoteur, dire: Dire, h: HookLu): Promise<void> {
  const issue = await hooks.retirer(h.evenement, h.commande);
  if (issue.ok) dire({ title: "Hook removed", description: `« ${h.commande} » no longer runs.` });
}

/** La phrase sous « Event hooks » : ce que fait un hook, et qui demande ici. */
function noteHooks(sansDemande: boolean): ReactNode {
  return (
    <>
      A hook runs a shell command each time its event fires, in a new conversation.{" "}
      {sansDemande
        ? "You chose not to be asked: a new hook runs without a question."
        : "Hermes Web asks you before a new command is added — a terminal would ask on the first run."}
    </>
  );
}

/** Les hooks du moteur, chacun avec son retrait. Vide, la liste le dit. */
function ListeHooks({ liste, attente, surRetirer }: { liste: HookLu[]; attente: boolean; surRetirer: (h: HookLu) => void }) {
  return (
    <ul aria-label="Hooks" className="mt-1">
      {liste.length === 0 ? (
        <li className="py-1.5 text-[12.5px] text-muted-foreground">No hook yet.</li>
      ) : (
        liste.map((h, i) => (
          <li
            key={`${h.evenement}:${h.commande}:${i}`}
            className="relative -mx-2 flex min-h-9 items-center gap-2 px-2 py-1 text-sm before:absolute before:top-0 before:left-2 before:right-2 before:h-px before:bg-border first:before:hidden"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[12.5px] font-medium">{h.evenement}</span>
              <span className="block break-all text-[12px] text-muted-foreground">
                {h.commande}
                {h.approuve ? null : " — not approved, it won't run"}
              </span>
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Remove hook: ${h.commande}`}
              disabled={attente}
              onClick={() => surRetirer(h)}
              className="size-8 shrink-0"
            >
              <X className="size-4" />
            </Button>
          </li>
        ))
      )}
    </ul>
  );
}

export function BlocHooks({
  reglages,
  hooks,
  desactive = false,
}: {
  reglages: ReglagesCles;
  hooks: HooksMoteur;
  /** Moteur éteint : tout attend. */
  desactive?: boolean;
}) {
  const { toast } = useToast();
  const [ouvert, setOuvert] = useState(false);
  const [choisi, setChoisi] = useState(EVENEMENT_DEFAUT);
  const [commande, setCommande] = useState("");
  const [aApprouver, setAApprouver] = useState(false);
  const attente = desactive || hooks.enCours || reglages.enCours;
  const sansDemande = booleenDe(reglages.valeurs["hooks_auto_accept"]);
  const liste = hooks.etat?.hooks ?? [];
  const evenements = hooks.etat?.evenements ?? [];
  const evenement = evenementRetenu(choisi, evenements);
  const pret = !attente && commande.trim() !== "" && evenement !== "";
  const ajouter = () => void ajouterSurEcran(hooks, toast, { evenement, commande: commande.trim() }, () => setCommande(""));

  return (
    <>
      <NoteHorsLigne
        erreur={reglages.valeurs["hooks_auto_accept"] === undefined ? reglages.erreurLecture : null}
      />
      <Liste libelle="Hooks">
        <LigneCle
          cle="hooks_auto_accept"
          reglages={reglages}
          desactive={desactive}
          sous="Off: Hermes Web asks you before a new hook is added. On: new hooks run from the next conversation without a question."
        />
        <Ligne nom="Event hooks" valeur={annonceHooks(liste)} ouvert={ouvert} onBasculer={() => setOuvert((o) => !o)}>
          <NoteHorsLigne erreur={hooks.erreurLecture} />
          <Note>{noteHooks(sansDemande)}</Note>
          <ListeHooks liste={liste} attente={attente} surRetirer={(h) => void retirerSurEcran(hooks, toast, h)} />
          <Liste libelle="New hook">
            <Choix
              nom="Event"
              valeur={evenement}
              options={evenements.map((e) => ({ valeur: e, libelle: e }))}
              surChoix={setChoisi}
              desactive={attente}
            />
            <Ligne
              nom="Command"
              commande={
                <div className="flex min-w-0 max-w-[340px] flex-1 items-center gap-2">
                  <Input
                    value={commande}
                    placeholder="A shell command"
                    aria-label="Command"
                    disabled={attente}
                    spellCheck={false}
                    onChange={(e) => setCommande(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        if (sansDemande) ajouter();
                        else if (pret) setAApprouver(true);
                      }
                    }}
                    className="h-8 min-w-0 flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!pret}
                    onClick={() => (sansDemande ? ajouter() : setAApprouver(true))}
                  >
                    Add
                  </Button>
                </div>
              }
            />
          </Liste>
        </Ligne>
      </Liste>

      {/* La demande de consentement — ici, puisque la passerelle ne demande
          jamais : une commande qui tourne à chaque événement, approuvée d'un geste. */}
      <ConfirmDestructiveDialog
        open={aApprouver}
        onOpenChange={setAApprouver}
        title="Run this command?"
        description={
          <>
            Hermes will run « {commande.trim()} » each time {evenement} fires, in new conversations. An
            approved hook keeps running without asking.
          </>
        }
        confirmLabel="Approve and add"
        cancelLabel="Cancel"
        onConfirm={() => {
          setAApprouver(false);
          ajouter();
        }}
      />
    </>
  );
}

/** Fermée, la ligne dit son compte — rien au repos. */
function annonceHooks(liste: HookLu[]): string | undefined {
  const n = liste.length;
  return n === 0 ? undefined : `${n} hook${n > 1 ? "s" : ""} added`;
}
