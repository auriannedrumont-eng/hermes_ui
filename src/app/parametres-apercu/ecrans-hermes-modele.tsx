"use client";
// Les quatre écrans du pli Model d'Hermes, écrits à la main : Advanced parameters, Auxiliary models,
// Subagents, Fallback models. Leur état (EtatModele) vit chez la source — la page d'exemple ou le
// panneau réel ; ils reçoivent `changer` et `salir`, comme les écrans d'Hermes reçoivent les leurs
// par OutilsEcran. Leurs commandes du bas (BoutonSave) restent chez qui les sert.
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Liste, Ligne, Choix, Compteur } from "./primitives";
import type { EcartDeclare } from "./ecarts-origine";

export const EXPERTS_PAR_DEFAUT = { temperature: 0.7, plafond: 4096, graine: "" };

/** L'état des réglages d'Hermes écrits à la main dans les plis et les écrans du modèle — ni dans
 *  `EtatHermes` ni dans l'état plat : la source le tient (l'aperçu d'exemple le tient de ses
 *  valeurs d'origine, le panneau réel de ses hooks). */
export type EtatModele = {
  modele: string;
  effort: string;
  seuil: number[];
  apprentissage: boolean;
  approbation: string;
  fuseau: string;
  repli: string[];
  choixRepli: string | undefined;
  temperature: number[];
  plafond: number;
  graine: string;
  auxiliaires: Record<string, string>;
  modeleAgents: string;
  parallele: number;
  niveaux: number;
  delaiAgent: string;
  autoApprobation: boolean;
};

/** Ce que `changer` prend : les valeurs à changer, ou une fonction qui les déduit de l'état. */
export type MajModele = Partial<EtatModele> | ((etat: EtatModele) => Partial<EtatModele>);

/** Les listes d'options de ces réglages : l'aperçu les prend de ses tables d'exemple, le panneau
 *  réel des siennes. */
export type ListesHermes = { modeles: string[]; efforts: string[]; tachesAuxiliaires: string[] };

/** Ce que les quatre écrans reçoivent : l'état du modèle, de quoi le changer, et de quoi dire
 *  qu'un réglage de l'écran a changé depuis son « Save » (§55). */
export type OutilsModele = {
  modele: EtatModele;
  changer: (maj: MajModele) => void;
  salir: (id: string) => void;
  /** Lot 2 de l'appariement : une ligne que le réel ne dessine pas (sa porte n'existe pas
   *  chez le service). L'aperçu ne le passe pas : chaque ligne se dessine. */
  masquee?: (ancre: string) => boolean;
};

/** Les trois réglages experts, écrits à la main : leur origine est connue de la page. */
export function expertsModifiesDe(modele: EtatModele): EcartDeclare[] {
  return [
    { ancre: "h-experts-temperature", modifie: modele.temperature[0] !== EXPERTS_PAR_DEFAUT.temperature },
    { ancre: "h-experts-plafond-de-reponse", modifie: modele.plafond !== EXPERTS_PAR_DEFAUT.plafond },
    { ancre: "h-experts-graine", modifie: modele.graine !== EXPERTS_PAR_DEFAUT.graine },
  ];
}

export const nbModifies = (l: { modifie: boolean }[]) => l.filter((m) => m.modifie).length;

/** Advanced parameters : les trois réglages experts, écrits à la main (leurs ancres vivent
 *  aussi dans la page : `expertsModifiesDe`). */
export function EcranExperts({ modele, changer, salir, note }: OutilsModele & { note?: string }) {
  const expertsModifies = expertsModifiesDe(modele);
  return (
    <>
    <Liste>
      <Ligne
        ancre="h-experts-temperature"
        nom="Temperature"
        modifie={expertsModifies[0].modifie}
        commande={
          <div className="flex w-[220px] items-center gap-3 max-sm:basis-full max-sm:w-full">
            <Slider
              value={modele.temperature}
              onValueChange={(v) => {
                changer({ temperature: v });
                salir("experts");
              }}
              min={0}
              max={2}
              step={0.1}
              aria-label="Temperature"
            />
            <span className="w-9 text-right tabular-nums">
              {modele.temperature[0].toLocaleString("en-US", {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              })}
            </span>
          </div>
        }
      />
      <Ligne
        ancre="h-experts-plafond-de-reponse"
        nom="Max response tokens"
        modifie={expertsModifies[1].modifie}
        commande={
          <Compteur
            valeur={modele.plafond}
            min={512}
            max={32768}
            pas={512}
            libelle="Max response tokens"
            surChangement={(v) => {
              changer({ plafond: v });
              salir("experts");
            }}
          />
        }
      />
      <Ligne
        ancre="h-experts-graine"
        nom="Seed"
        modifie={expertsModifies[2].modifie}
        commande={
          <Input
            aria-label="Seed"
            placeholder="none"
            value={modele.graine}
            onChange={(e) => {
              changer({ graine: e.target.value });
              salir("experts");
            }}
            className="h-8 w-40"
          />
        }
      />
    </Liste>
    {note && <p className="mt-4 text-[12.5px] text-muted-foreground">{note}</p>}
    </>
  );
}

/** Auxiliary models : un modèle par tâche auxiliaire ; la liste des tâches vient de la source. */
export function EcranAuxiliaires({ modele, changer, salir, modeles, taches, defaut }: OutilsModele & { modeles: string[]; taches: string[]; defaut?: string }) {
  return (
    <Liste>
      {taches.map((tache, indice) => (
        <Ligne ancre={`h-auxiliaires-${indice}`}
          key={tache}
          nom={tache}
          commande={
            <Choix
              valeur={modele.auxiliaires[tache] ?? defaut ?? modeles[1]}
              surChangement={(v) => {
                changer((a) => ({ auxiliaires: { ...a.auxiliaires, [tache]: v } }));
                salir("auxiliaires");
              }}
              options={modeles}
              libelle={tache}
            />
          }
        />
      ))}
    </Liste>
  );
}

/** Subagents : le modèle des agents, les limites et l'approbation automatique de leurs gestes. */
export function EcranDelegues({ modele, changer, salir, modeles, masquee, optionsDelai }: OutilsModele & { modeles: string[]; optionsDelai?: string[] }) {
  return (
    <Liste>
      <Ligne
        ancre="h-delegues-modele-des-agents"
        nom="Agent model"
        commande={
          <Choix
            valeur={modele.modeleAgents}
            surChangement={(v) => {
              changer({ modeleAgents: v });
              salir("delegues");
            }}
            options={modeles}
            libelle="Agent model"
          />
        }
      />
      <Ligne
        ancre="h-delegues-agents-en-parallele"
        nom="Parallel agents"
        commande={
          <Compteur
            valeur={modele.parallele}
            min={1}
            max={10}
            libelle="Parallel agents"
            surChangement={(v) => {
              changer({ parallele: v });
              salir("delegues");
            }}
          />
        }
      />
      <Ligne
        ancre="h-delegues-niveaux-sous-hermes"
        nom="Levels below Hermes"
        commande={
          <Compteur
            valeur={modele.niveaux}
            min={1}
            max={3}
            libelle="Levels below Hermes"
            surChangement={(v) => {
              changer({ niveaux: v });
              salir("delegues");
            }}
          />
        }
      />
      <Ligne
        ancre="h-delegues-delai-par-agent"
        nom="Timeout per agent"
        commande={
          <Choix
            valeur={modele.delaiAgent}
            surChangement={(v) => {
              changer({ delaiAgent: v });
              salir("delegues");
            }}
            options={optionsDelai ?? ["No cap", "30 s", "1 min", "5 min"]}
            libelle="Timeout per agent"
          />
        }
      />
      {masquee?.("h-delegues-approbation-automatique") ? null : (
      <Ligne
        ancre="h-delegues-approbation-automatique"
        nom="Auto-approval"
        commande={
          <Switch
            aria-label="Auto-approval"
            checked={modele.autoApprobation}
            onCheckedChange={(v) => {
              changer({ autoApprobation: v });
              salir("delegues");
            }}
          />
        }
      />
      )}
    </Liste>
  );
}

/** Fallback models : les modèles de repli, dans l'ordre — le premier est essayé d'abord. */
export function EcranRepli({ modele, changer, salir, modeles }: OutilsModele & { modeles: string[] }) {
  const restants = modeles.filter((m) => !modele.repli.includes(m));
  return (
    <>
      {modele.repli.length === 0 && (
        <p className="text-muted-foreground">
          No fallback model: if the main model fails, Hermes stops.
        </p>
      )}
      <Liste>
        {modele.repli.map((m, i) => (
          <Ligne
            key={m}
            nom={`Fallback ${i + 1}`}
            valeur={m}
            commande={
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Remove ${m}`}
                onClick={() => {
                  changer((r) => ({ repli: r.repli.filter((x) => x !== m) }));
                  salir("repli");
                }}
              >
                <X />
              </Button>
            }
          />
        ))}
        <Ligne
          ancre="h-repli-ajouter-un-modele-de-repli"
          nom="Add a fallback model"
          commande={
            <div className="flex items-center gap-2">
              <Choix
                valeur={modele.choixRepli}
                surChangement={(v) => changer({ choixRepli: v })}
                options={restants}
                libelle="Fallback model to add"
                placement={restants.length ? "Choose a model" : "All models are added"}
              />
              <Button
                variant="outline"
                size="sm"
                disabled={!modele.choixRepli}
                onClick={() => {
                  const choix = modele.choixRepli;
                  if (choix) changer((r) => ({ repli: [...r.repli, choix] }));
                  changer({ choixRepli: undefined });
                  salir("repli");
                }}
              >
                Add
              </Button>
            </div>
          }
        />
      </Liste>
    </>
  );
}
