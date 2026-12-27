"use client";

// Page d'aperçu — l'entrée « Hermes » avec la ligne « nom + valeur »
// (design/parametres-v7/DESIGN-EPURE.md), et les neuf autres entrées du rail,
// dessinées depuis leurs données (donnees-ajouts.ts, donnees-application.ts)
// sur le même modèle. Skills et Providers s'ouvrent sur leur grille, en pleine
// largeur (explorateur-skills.tsx, explorateur-providers.tsx). Aucune donnée
// réelle : vue de conception, hors du panneau Paramètres.
// Au repos les plis sont fermés, un seul s'ouvre à la fois ; un pli ouvert se
// marque par une teinte pâle de la marque ; un écran ouvert remplace la liste,
// « ‹ Model » ou Échap revient. L'effet d'un réglage
// (au redémarrage…) ne s'écrit pas sur sa ligne : il se dit en bas du volet
// quand un réglage attend. Un réglage qui s'écarte de sa valeur d'origine porte un
// point gris dans la marge de sa ligne ; la ligne du bas dit l'écart, ouvre leur liste
// et les rétablit (ecarts-origine.tsx, DESIGN-EPURE §40).
import { useState } from "react";
import { Brain, Clock, Cpu, FileText, HardDrive, Palette, Server, ShieldCheck, SlidersHorizontal, Wrench } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EcranCorps, PiedEcran } from "./entrees";
import { useEtatReglages } from "./etat-reglages";
import type { OutilsEntree, EcranRendu, SourceParametres } from "./source";
import { EXPERTS_PAR_DEFAUT, expertsModifiesDe, EcranExperts, EcranAuxiliaires, EcranDelegues, EcranRepli, type EtatModele, type MajModele, type ListesHermes } from "./ecrans-hermes-modele";
import { EntreeHermes } from "./entree-hermes";
import { pageLargePour } from "./coquille";
import { Parametres } from "./parametres";
import { BoutonSave, ecranDeHermes, type OutilsEcran } from "./ecrans-hermes";
import { regleursDesEntrees, ancresModifiees, ecartsDeLaPortee, remettreOrigine } from "./ecarts-origine";
import { ciblesDesEntrees, ciblesHermes, type Cible } from "./recherche-reglages";
import { ciblesCherchables } from "./recherche-tuiles";
import { ETAT_HERMES_VIDE, alarmeHermes, type EtatHermes, type MajHermes } from "./etat-hermes";
import type { EtatLecture, EcranDonnee, EntreeDonnees } from "./donnees-types";
import { cleEtatApercu, etatEcran, testsInactifs, skillDe, majDisponible, ENTREES_AJOUTS, type EtatEcran } from "./donnees-ajouts";
import { alarmeSysteme, ENTREES_APPLICATION } from "./donnees-application";
import { alarmeProviders } from "./donnees-providers";
import { GrilleSkills, FicheSkill } from "./explorateur-skills";
import { GrilleProviders, ficheProviders, UploadProviders } from "./explorateur-providers";
import { TITRES_ECRANS_HERMES, CIBLES_HERMES } from "./recherche-hermes";

const MODELES = ["hermes-4-70b", "hermes-4-405b", "glm-5.4", "glm-4.7"];
const EFFORTS = ["Off", "Low", "Medium", "High", "Max"];
const TACHES_AUXILIAIRES = [
  "Conversation title",
  "Automatic compression",
  "Image description",
  "Review",
  "Skill curator",
];

const TITRES_PLIS: Record<string, string> = {
  model: "Model",
  instructions: "Instructions",
  memoire: "Memory & context",
  capabilities: "Capabilities",
  permissions: "Permissions",
  privacy: "Privacy",
  limites: "Limits",
  automation: "Automation",
  commandes: "Quick commands",
  profiles: "Profiles",
  engine: "Engine",
};

const ECRANS_A_DESSINER: Record<string, string> = {
  personnalite: "Personality & style",
  regles: "Rules & blocklist",
  coffre: "Saved logins",
  taches: "Scheduled jobs",
  objectifs: "Goals & reminders",
  "autres-hermes": "Agent profiles",
  emporter: "Import & export",
  connexion: "Engine connection",
  etapes: "Engine steps",
  "maj-moteur": "Engine update",
};

const HERMES = { icon: Cpu, id: "hermes", label: "Hermes" };
const AJOUTS = [
  { icon: FileText, id: "skills", label: "Skills", alerte: true },
  { icon: Server, id: "providers", label: "Providers", alerte: true },
  { icon: Wrench, id: "outils", label: "Tools & extensions" },
];
const APPLICATION = [
  { icon: Clock, id: "conversations", label: "Conversations" },
  { icon: Brain, id: "modes", label: "Modes" },
  { icon: Palette, id: "appearance", label: "Appearance" },
  { icon: SlidersHorizontal, id: "general", label: "General" },
  { icon: ShieldCheck, id: "donnees", label: "Data & Privacy" },
  { icon: HardDrive, id: "systeme", label: "System", alerte: true },
];
/** Les entrées dans l'ordre du rail : la loupe range ses résultats par entrée, dans cet ordre. */
const ORDRE_RAIL = [HERMES, ...AJOUTS, ...APPLICATION].map((entree) => entree.id);

// Les dix entrées dessinées depuis leurs données, et ce qu'il en faut pour le
// « ‹ Retour » et le titre des écrans restés à dessiner.
const ENTREES: EntreeDonnees[] = [...ENTREES_AJOUTS, ...ENTREES_APPLICATION];
const ENTREE_PAR_ID: Record<string, EntreeDonnees> = Object.fromEntries(
  ENTREES.map((entree) => [entree.id, entree] as const)
);
const TITRE_DU_PLI: Record<string, string> = {
  ...TITRES_PLIS,
  ...Object.fromEntries(ENTREES.flatMap((entree) => entree.plis.map((pli) => [pli.id, pli.titre] as const))),
};
const ECRANS_PAR_ID: Record<string, EcranDonnee> = Object.fromEntries(
  ENTREES.flatMap((entree) => entree.ecrans.map((ecran) => [ecran.id, ecran] as const))
);
const TITRE_ECRAN: Record<string, string> = {
  ...ECRANS_A_DESSINER,
  ...Object.fromEntries(ENTREES.flatMap((entree) => Object.entries(entree.ecransNonDessines))),
};
/** Tout ce que la loupe cherche : les réglages d'Hermes, puis ceux des entrées dessinées
 *  depuis leurs données, dans l'ordre du rail. */
const CIBLES: Cible[] = [
  ...ciblesHermes(CIBLES_HERMES, { plis: TITRE_DU_PLI, ecrans: TITRES_ECRANS_HERMES }),
  ...ciblesDesEntrees(ENTREES),
];
/** Les réglages des entrées, à leur clé d'état : l'écart à la valeur d'origine se lit ici (§40). */
const REGLEURS = regleursDesEntrees(ENTREES);

/** Les écrans de Providers : « Add provider or service » et la fiche d'un objet, dessinés par
 *  explorateur-providers.tsx (DESIGN-EPURE §22) — la grille est l'entrée même. */
function ecranProviders(id: string, outils: OutilsEntree): EcranRendu | null {
  if (id === "providers:upload") {
    return {
      titre: "Add provider or service",
      corps: <UploadProviders etat={outils.etat} ouvrir={outils.ouvrir} confirmer={outils.confirmer} />,
    };
  }
  if (!id.startsWith("providers:fiche:")) return null;
  return ficheProviders(id.slice("providers:fiche:".length), outils.etat, outils.confirmer, outils.fermer);
}

/** L'écran d'une entrée dessinée depuis ses données ; sans données, l'écran
 *  « pas encore dessiné ». Les écrans de Providers et la fiche d'un skill sont dessinés
 *  par leurs composants (explorateur-providers.tsx, §22 ; explorateur-skills.tsx, §20) ;
 *  la grille des skills est l'entrée même (EntreeOuverte). */
function ecranHorsHermes(id: string, outils: OutilsEntree): EcranRendu {
  const providers = ecranProviders(id, outils);
  if (providers) return providers;
  if (id.startsWith("skills:fiche:")) {
    const skill = skillDe(id.slice("skills:fiche:".length), outils.etat);
    if (skill) {
      return {
        titre: skill.nom,
        corps: (
          <div className="max-w-[760px]">
            <FicheSkill
              skill={skill}
              etat={outils.etat}
              confirmer={outils.confirmer}
              fermer={outils.fermer}
              moteurEteint={outils.moteurEteint}
            />
          </div>
        ),
      };
    }
  }
  const donnee = ECRANS_PAR_ID[id];
  if (!donnee) {
    return {
      titre: TITRE_ECRAN[id] ?? "",
      corps: (
        <p className="text-[12.5px] text-muted-foreground">
          This screen is not drawn yet in this preview.
        </p>
      ),
    };
  }
  // Une entrée en page entière (Skills) ouvre ses écrans larges : les lignes et leurs
  // commandes tiennent en 760 px, comme une fiche — dans le volet étroit, rien ne bouge.
  return {
    titre: donnee.titre,
    corps: (
      <div className="max-w-[760px] [&>*:first-child]:mt-0">
        <EcranCorps ecran={donnee} {...outils} />
        <PiedEcran ecran={donnee} {...outils} />
      </div>
    ),
  };
}

/** L'écran d'un id qui n'est pas l'un des cinq dessinés dans la page : un écran
 *  d'Hermes à la main (ecrans-hermes.tsx), sinon Providers, une fiche ou les données.
 *  Ici et pas dans le composant : un `??` dans `ecranRendu` grossirait ParametresApercu. */
function ecranParDefaut(id: string, outils: OutilsEntree, hermes: OutilsEcran): EcranRendu {
  return ecranDeHermes(id, hermes) ?? ecranHorsHermes(id, outils);
}

/** Les entrées dont la GRILLE est l'entrée, en pleine largeur : Providers (DESIGN-EPURE §22)
 *  et Skills (§24) — un seul chemin pour le même genre d'entrée. */
// Le type est celui de la grille la plus demandante (Skills reçoit le moteur éteint) : Providers,
// qui demande moins, s'y range.
const GRILLE_ENTREE: Record<string, typeof GrilleSkills> = { providers: GrilleProviders, skills: GrilleSkills };

/** Les états que la passe des états dessine (DESIGN-EPURE §24) : le sélecteur du pied de
 *  page les montre sur les deux grilles, Skills et Providers, pour les juger — le vrai
 *  panneau, lui, lira l'état de ses appels. */
const ETATS_APERCU: { cle: EtatEcran; nom: string }[] = [
  { cle: "normal", nom: "Normal" },
  { cle: "chargement", nom: "Loading" },
  { cle: "vide", nom: "Empty" },
  { cle: "erreur", nom: "Error" },
  { cle: "moteur-eteint", nom: "Engine off" },
  { cle: "premier-demarrage", nom: "First startup" },
];

/** Le pied de l'aperçu : sa note, et — sur les deux grilles à état — le sélecteur d'état. */
function PiedApercu({
  avecEtats,
  ecran,
  surChoix,
}: {
  avecEtats: boolean;
  ecran: EtatEcran;
  surChoix: (valeur: EtatEcran) => void;
}) {
  return (
    <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
      <p className="text-[11px] text-muted-foreground">Design preview — page outside the panel, sample data.</p>
      {avecEtats && (
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-muted-foreground">State:</span>
          <Select value={ecran} onValueChange={(valeur) => surChoix(valeur as EtatEcran)}>
            <SelectTrigger size="sm" aria-label="Preview state" className="h-7 w-[180px] text-[11px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ETATS_APERCU.map((etatPossible) => (
                <SelectItem key={etatPossible.cle} value={etatPossible.cle}>
                  {etatPossible.nom}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );
}

/** Le titre de l'entrée ouverte : Hermes n'est pas dans les données. */
function titreDeEntree(entree: string): string {
  return ENTREE_PAR_ID[entree]?.titre ?? "Hermes";
}

/** Le point du rail (DESIGN-EPURE E5) : ce qui demande une action, lu dans l'état — chez Skills,
 *  la mise à jour disponible ; chez Providers, une clé qui attend (à tester, refusée, épuisée) ;
 *  chez System, la mise à jour de l'application. Ailleurs, pas de point (retouche du 26/12 :
 *  l'échantillon fixe de System est parti). Hermes a le sien dans la page (`alarmeHermes`). */
const ALARME_PAR_ENTREE: Record<string, (etat: EtatLecture) => boolean> = {
  skills: majDisponible,
  providers: alarmeProviders,
  systeme: alarmeSysteme,
};
const pointEteint = (_etat: EtatLecture) => false;
const alerteDuRail = (id: string, etat: EtatLecture) => (ALARME_PAR_ENTREE[id] ?? pointEteint)(etat);

/** Les entrées dont un réglage n'a d'effet que par le moteur (chaque mode agit à la prochaine réponse) :
 *  moteur éteint, leurs lignes attendent. Appearance et General restent vives — réglages de l'écran seul. */
const REGLAGES_DU_MOTEUR: Record<string, boolean> = { modes: true, outils: true };
const ecritAuMoteur = (entree: string) => pageLargePour(entree, GRILLE_ENTREE) || Boolean(REGLAGES_DU_MOTEUR[entree]);
/** L'état d'aperçu « Engine off » d'une entrée : chez elle, ce qui écrit au moteur attend. */
const moteurEteintPour = (entree: string, etat: EtatLecture) => ecritAuMoteur(entree) && testsInactifs(etat);

/** L'état d'exemple des réglages d'Hermes écrits à la main : les valeurs d'origine des écrans
 *  du modèle et des plis. Le panneau réel les lira de ses hooks. */
const ETAT_MODELE_EXEMPLE: EtatModele = {
  modele: MODELES[0],
  effort: "Medium",
  seuil: [80],
  apprentissage: true,
  approbation: "demander",
  fuseau: "Europe/Paris",
  repli: [],
  choixRepli: undefined,
  temperature: [EXPERTS_PAR_DEFAUT.temperature],
  plafond: EXPERTS_PAR_DEFAUT.plafond,
  graine: EXPERTS_PAR_DEFAUT.graine,
  auxiliaires: {},
  modeleAgents: MODELES[0],
  parallele: 10,
  niveaux: 1,
  delaiAgent: "No cap",
  autoApprobation: false,
};

/** Les listes d'options de ces réglages : les tables d'exemple de la page. */
const LISTES_EXEMPLE: ListesHermes = {
  modeles: MODELES,
  efforts: EFFORTS,
  tachesAuxiliaires: TACHES_AUXILIAIRES,
};

/** L'aperçu des Paramètres : la démonstration qui construit la source d'exemple et rend le
 *  panneau de la bibliothèque (parametres.tsx). Aucune donnée réelle : vue de conception. */
export default function ParametresApercu() {
  const [etatModele, setEtatModele] = useState<EtatModele>(ETAT_MODELE_EXEMPLE);
  // L'état des écrans d'Hermes dessinés à la main : une seule maison, lue par les portes du pli.
  const [hermes, setHermes] = useState<EtatHermes>(ETAT_HERMES_VIDE);
  const etat = useEtatReglages();
  // La même liste pour la loupe et pour les renvois : elle porte aussi les tuiles des grilles.
  const cherchables = ciblesCherchables(CIBLES, ORDRE_RAIL, etat);
  // Les trois réglages experts, écrits à la main, déclarent leur écart à la page.
  const expertsModifies = expertsModifiesDe(etatModele);

  const changerModele = (maj: MajModele) =>
    setEtatModele((m) => ({ ...m, ...(typeof maj === "function" ? maj(m) : maj) }));
  const changerHermes = (maj: MajHermes) => setHermes((h) => ({ ...h, ...maj }));

  /** Ce que la page prête aux écrans d'Hermes dessinés à la main (ecrans-hermes.tsx). */
  function outilsHermesDe(outils: OutilsEntree): OutilsEcran {
    return {
      etat: hermes,
      changer: changerHermes,
      enAttente: outils.enAttente,
      salir: outils.salir,
      enregistrer: outils.enregistrer,
      marquer: outils.marquer,
      confirmer: outils.confirmer,
      moteurEteint: outils.moteurArrete,
      renvoi: (ligne, cible) => outils.vers(ligne, cible)(),
      ouvrir: (id) => outils.porteVers(id).porte(),
    };
  }

  /** Les quatre écrans d'Hermes dessinés dans la page délèguent à leurs composants
   *  (ecrans-hermes-modele.tsx) ; les autres écrans viennent d'ecranParDefaut. */
  function ecranRendu(id: string, outils: OutilsEntree): EcranRendu {
    const outilsModele = { modele: etatModele, changer: changerModele, salir: outils.salir };
    switch (id) {
      case "experts":
        return {
          titre: "Advanced parameters",
          corps: <EcranExperts {...outilsModele} />,
          pied: <BoutonSave enAttente={outils.enAttente("experts")} surEnregistrement={() => outils.enregistrer("session", "experts")} />,
        };
      case "auxiliaires":
        return {
          titre: "Auxiliary models",
          corps: <EcranAuxiliaires {...outilsModele} modeles={LISTES_EXEMPLE.modeles} taches={LISTES_EXEMPLE.tachesAuxiliaires} />,
          pied: <BoutonSave enAttente={outils.enAttente("auxiliaires")} surEnregistrement={() => outils.enregistrer("redemarrage", "auxiliaires")} />,
        };
      case "delegues":
        return {
          titre: "Subagents",
          corps: <EcranDelegues {...outilsModele} modeles={LISTES_EXEMPLE.modeles} />,
          pied: <BoutonSave enAttente={outils.enAttente("delegues")} surEnregistrement={() => outils.enregistrer("redemarrage", "delegues")} />,
        };
      case "repli":
        return {
          titre: "Fallback models",
          corps: <EcranRepli {...outilsModele} modeles={LISTES_EXEMPLE.modeles} />,
          pied: <BoutonSave enAttente={outils.enAttente("repli")} surEnregistrement={() => outils.enregistrer("redemarrage", "repli")} />,
        };
      default:
        return ecranParDefaut(id, outils, outilsHermesDe(outils));
    }
  }

  /** Les trois réglages experts, écrits à la main : leur origine est connue de la page. */
  const expertsHorsDonnees = {
    entree: HERMES.id,
    remettre: () => {
      changerModele({
        temperature: [EXPERTS_PAR_DEFAUT.temperature],
        plafond: EXPERTS_PAR_DEFAUT.plafond,
        graine: EXPERTS_PAR_DEFAUT.graine,
      });
    },
  };

  /** La source d'exemple : les tables de l'aperçu, son état, ses gestes. */
  const source: SourceParametres = {
    menu: { hermes: HERMES, ajouts: AJOUTS, application: APPLICATION },
    entrees: ENTREES,
    grilles: GRILLE_ENTREE,
    etat,
    cherchables,
    titreDeEntree,
    titreDePli: (id) => TITRE_DU_PLI[id],
    titreDeEcran: (id) => ECRANS_PAR_ID[id]?.titre ?? TITRE_ECRAN[id],
    alerteDe: (id) => alerteDuRail(id, etat),
    alerteHermes: alarmeHermes(hermes),
    moteurEteint: (entree) => moteurEteintPour(entree, etat),
    moteurArrete: testsInactifs(etat),
    entreeHermes: ({ outils, pli, surPli, confirmation }) => (
      <EntreeHermes
        titre={HERMES.label}
        outils={outils}
        hermes={outilsHermesDe(outils)}
        etatModele={etatModele}
        changerModele={changerModele}
        listes={LISTES_EXEMPLE}
        confirmation={confirmation}
        pli={pli}
        surPli={surPli}
      />
    ),
    ecranDe: ecranRendu,
    ecarts: (entree, ecran) =>
      ecartsDeLaPortee(CIBLES, ancresModifiees(REGLEURS, etat, expertsModifies), entree, ecran),
    remettreOrigine: (ecarts) => {
      // Les experts écrits à la main reprennent leur origine et l'attente oublie leur écran.
      let oubliees: string[] = [];
      const cles = remettreOrigine(ecarts, REGLEURS, etat, {
        entree: expertsHorsDonnees.entree,
        remettre: () => {
          expertsHorsDonnees.remettre();
          oubliees = ["experts"];
        },
      });
      return [...cles, ...oubliees];
    },
  };

  const ecranApercu = etatEcran(etat);

  return (
    <Parametres
      source={source}
      piedDePage={(pageLarge) => (
        <PiedApercu
          avecEtats={pageLarge}
          ecran={ecranApercu}
          surChoix={(valeur) => etat.changer(cleEtatApercu, valeur)}
        />
      )}
    />
  );
}
