// Les écrans de l'entrée Hermes pour le panneau réel (lot 2) : la bibliothèque dessine
// (ecrans-hermes.tsx, ecrans-hermes-modele.tsx), ce module choisit le composant et lui
// donne les outils réels. Ce qui n'a pas de porte chez le service n'est pas dessiné :
// `ecranReel` rend alors un écran à dire honnête, et l'adaptateur (index.ts) ne l'offre pas.
import type { ModelOption } from "@/lib/chat-types";
import type { EcranRendu, OutilsEntree } from "@/app/parametres-apercu/source";
import { BoutonSave, ecranDeHermes, type OutilsEcran } from "@/app/parametres-apercu/ecrans-hermes";
import {
  EcranAuxiliaires,
  EcranDelegues,
  EcranRepli,
  type EtatModele,
  type ListesHermes,
  type MajModele,
} from "@/app/parametres-apercu/ecrans-hermes-modele";
import { TITRES_ECRANS_HERMES } from "@/app/parametres-apercu/recherche-hermes";
import { MEME_CONVERSATION } from "./modeles";
import { TarifsModeles } from "@/components/settings/tarifs-modeles";

/** Les écrans qui ont une porte réelle chez le service : offerts par l'entrée, la loupe et les renvois. */
export const ECRANS_REELS: readonly string[] = [
  "auxiliaires",
  "delegues",
  "repli",
  "tarifs",
  "regles",
  "checkpoints",
  "terminal-fichiers",
  "recherche-web",
  "acces-outils",
  "limites-agent",
  "limites-garde-fous",
  "limites-sortie",
  "limites-contexte",
  "limites-worktrees",
  "vie-privee-donnees",
  "vie-privee-metriques",
  "vie-privee-supervision",
  "vie-privee-reseau",
  "taches",
  "autres-hermes",
  "connexion",
  "maj-moteur",
  "etapes",
];

export type ContexteEcran = {
  /** Les outils de l'entrée (l'attente, le « Save », la note du bas). */
  outils: OutilsEntree;
  /** Les outils de l'écran d'Hermes (l'état réel et ses gestes). */
  outilsEcran: OutilsEcran;
  etatModele: EtatModele;
  changerModele: (maj: MajModele) => void;
  listes: ListesHermes;
  models: ModelOption[];
};

/** L'écran réel d'Hermes par son id : la bibliothèque, les trois écrans du pli Model, les tarifs. */
export function ecranReel(id: string, ctx: ContexteEcran): EcranRendu {
  const { outils, outilsEcran, etatModele, changerModele, listes } = ctx;
  const outilsModele = { modele: etatModele, changer: changerModele, salir: outils.salir };
  // Les choix d'un modèle de tâche : « Same as conversation » d'abord (hermes-modele.tsx).
  const modelesAvecDefaut = [MEME_CONVERSATION, ...listes.modeles];
  switch (id) {
    case "auxiliaires":
      return {
        titre: TITRES_ECRANS_HERMES.auxiliaires,
        corps: (
          <EcranAuxiliaires
            {...outilsModele}
            modeles={modelesAvecDefaut}
            taches={listes.tachesAuxiliaires}
          />
        ),
        pied: (
          <BoutonSave
            enAttente={outils.enAttente("auxiliaires")}
            surEnregistrement={() => outils.enregistrer("redemarrage", "auxiliaires")}
          />
        ),
      };
    case "delegues":
      return {
        titre: TITRES_ECRANS_HERMES.delegues,
        corps: <EcranDelegues {...outilsModele} modeles={modelesAvecDefaut} />,
        pied: (
          <BoutonSave
            enAttente={outils.enAttente("delegues")}
            surEnregistrement={() => outils.enregistrer("redemarrage", "delegues")}
          />
        ),
      };
    case "repli":
      return {
        titre: TITRES_ECRANS_HERMES.repli,
        corps: <EcranRepli {...outilsModele} modeles={listes.modeles} />,
        pied: (
          <BoutonSave
            enAttente={outils.enAttente("repli")}
            surEnregistrement={() => outils.enregistrer("redemarrage", "repli")}
          />
        ),
      };
    case "tarifs":
      return { titre: "Token prices", corps: <TarifsModeles models={ctx.models} /> };
    default: {
      const ecran = ecranDeHermes(id, outilsEcran);
      if (ecran) return ecran;
      return {
        titre: TITRES_ECRANS_HERMES[id] ?? id,
        corps: (
          <p className="text-sm text-muted-foreground">
            This screen has no door in the service yet. Nothing is shown here.
          </p>
        ),
      };
    }
  }
}
