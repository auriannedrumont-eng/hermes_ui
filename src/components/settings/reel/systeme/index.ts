"use client";

// La partielle « système » réelle (lot 4c, 07 §3) : l'entrée « systeme » de
// `src/app/parametres-apercu/donnees-application.ts` — carte Application (mise à jour de
// l'application) et carte Last startup (manifeste du lanceur) — dessinée par la bibliothèque et
// alimentée par le service : `system:update-request`, `system:update-log` (+ `:changed`),
// `system:update-check`, `system:update-state` et `system:sante-manifeste` (voir `etat-systeme.ts`).
// Le fil en direct est celui de la bibliothèque (`FilUpdate`), nourri des phrases réelles du
// journal (`traduireLigneApp`). Sans source réelle, deux choses de l'aperçu ne sont pas dessinées
// en réel (07 §3.3) : « What's new » et « Update history » (le lanceur n'écrit ni `avant` ni
// `après`) — et ces deux portes ont été retirées de l'aperçu au lot 3d (l'aperçu perd ce qui n'a
// pas de porte réelle) ; l'écran vide se dit maintenant 0/0. Les libellés français du manifeste de
// santé sont traduits à l'affichage (`traduire-sante.ts`). La carte moteur, la passerelle et les
// écrans d'Engine vivent dans Hermes › Engine
// (`ecrans-hermes.tsx`, `panneau-moteur.tsx`) — une autre partielle (lot 2) ; leurs composants de
// bibliothèque sont prêts (`PanneauMoteur` + `fils` / `surVerification`).
import { useCallback, useMemo, useState } from "react";
import type { EtatReglages } from "@/app/parametres-apercu/etat-reglages";
import type { EntreeDonnees, LigneDonnee, PliDonnee, Valeur } from "@/app/parametres-apercu/donnees-types";
import { DEMANDEE, RECHARGEE, TERMINEE, type PhraseFil } from "@/app/parametres-apercu/fil-update";
import { ciblesDesEntrees } from "@/app/parametres-apercu/recherche-reglages";
import { ancresModifiees, ecartsDeLaPortee, regleursDesEntrees, remettreOrigine } from "@/app/parametres-apercu/ecarts-origine";
import { useDonneesTransition } from "../transition/contexte";
import { libelleVerification, useEtatSysteme, type SanteManifeste } from "./etat-systeme";
import { traduireCauseAgent, traduireEtatAgent, traduireNotePrerequis, traduireNomPrerequis } from "./traduire-sante";
import { faireFilReel } from "./fil-reel";

/** La partielle : `Partial` du contrat de la bibliothèque, sans le menu (qui lui appartient). */
import type { SourcePartielle } from "../composer";
export type { SourcePartielle };

// Les clés de vue de l'entrée (aucune n'est un réglage : la carte de l'aperçu se lit dans l'état).
const CLE_ETAT = "systeme:application:etat";
const CLE_MOTIF = "systeme:application:motif";
const CLE_VERIFIEE = "systeme:application:verifiee";
const CLE_FIN = "systeme:application:fin";
const CLE_LOG = "systeme:application:journal";
const CLE_A_JOUR = "systeme:application:a-jour";
const CLE_EN_COURS = "systeme:application:en-cours";
const CLE_INSTALLEE = "systeme:application:installee";
const CLE_ERREUR = "systeme:application:erreur";

/** Le libellé de la pastille « Last startup » — les mots de `S/sante-card.tsx`. */
function libelleDemarrage(manifeste: SanteManifeste): string {
  const pret = manifeste.pret === "pret";
  const echec = manifeste.pret === "echec";
  return echec ? "Interrupted" : pret ? "All on" : "In progress";
}

/** L'heure du dernier démarrage, en clair : « today at 09:10 » (ou le jour, « on Dec 3 at 09:10 »). */
function heureDemarrage(horodatage: string): string | null {
  return libelleVerification(horodatage);
}

export function useSourceSysteme(): SourcePartielle {
  const donnees = useDonneesTransition();
  const systeme = useEtatSysteme();
  const [ui, setUi] = useState<Record<string, Valeur>>({});

  // ── Les annonces de la carte Application (mêmes règles que `S/system-section.tsx`) ──
  const rechargee = ui[RECHARGEE] === true;
  const enCours = (systeme.majActif || ui[DEMANDEE] === true) && systeme.majDone === null && systeme.majErreur === null;
  const installee = (systeme.majDone === "ok" || ui[TERMINEE] === true) && !rechargee;
  const aJour = rechargee || (systeme.majEtat === "ajour" && !installee && !enCours);
  const etatLabel = installee
    ? "Update installed"
    : enCours
      ? "Updating…"
      : systeme.majEtat === "erreur" || systeme.majErreur !== null
        ? "Check failed"
        : aJour
          ? "Up to date"
          : systeme.majEtat === "disponible"
            ? "Update available"
            : "Checking…";

  const lire = useCallback(
    (cle: string): Valeur | undefined => {
      if (cle === CLE_ETAT) return etatLabel;
      if (cle === CLE_MOTIF) return systeme.maj.error ?? systeme.majErreur ?? undefined;
      if (cle === CLE_ERREUR) return systeme.majErreur !== null;
      if (cle === CLE_VERIFIEE) return systeme.verifieLabel ?? undefined;
      if (cle === CLE_FIN) return systeme.majFinA ?? undefined;
      if (cle === CLE_LOG) return systeme.majLog ?? undefined;
      if (cle === CLE_A_JOUR) return aJour;
      if (cle === CLE_EN_COURS) return enCours;
      if (cle === CLE_INSTALLEE) return installee;
      if (cle === DEMANDEE) return ui[DEMANDEE] === true || enCours || installee ? true : undefined;
      if (cle === RECHARGEE) return ui[RECHARGEE];
      if (cle === TERMINEE) return ui[TERMINEE] === true || installee ? true : undefined;
      if (Object.prototype.hasOwnProperty.call(ui, cle)) return ui[cle];
      return undefined;
    },
    [etatLabel, systeme, aJour, enCours, installee, ui]
  );

  const changer = useCallback(
    (cle: string, valeur: Valeur) => {
      if (cle === DEMANDEE && valeur === true) {
        // « Update » : la marque du bouton lance la vraie demande (system:update-request).
        setUi((u) => ({ ...u, [cle]: true }));
        systeme.demarrerMaj();
        return;
      }
      if (cle === RECHARGEE && valeur === true) {
        setUi((u) => ({ ...u, [cle]: true }));
        if (typeof window !== "undefined") window.location.reload();
        return;
      }
      if (cle === TERMINEE && valeur === true) {
        setUi((u) => ({ ...u, [cle]: true }));
        return;
      }
      setUi((u) => ({ ...u, [cle]: valeur }));
    },
    [systeme]
  );

  const etat = useMemo<EtatReglages>(() => ({ lire, changer }), [lire, changer]);

  // ── Le fil réel : les phrases du journal des lanceurs dans le FilUpdate de la bibliothèque ──
  const fil = systeme.fil;
  const complementFil = useMemo(() => {
    if (fil.length === 0) return undefined;
    const phrases: PhraseFil[] = fil.map((l) => ({
      t: 0,
      jalon: l.jalon,
      heure: l.heure ?? "",
      texte: l.texte,
      verdict: l.classe === "ok" ? true : l.classe === "ko" ? false : undefined,
    }));
    return faireFilReel(phrases);
  }, [fil]);

  const manifeste = systeme.manifeste;
  const verifierMaj = systeme.verifierMaj;
  const entrees = useMemo<EntreeDonnees[]>(() => {
    const plis: PliDonnee[] = [
      {
        id: "systeme:application",
        titre: "Application",
        valeur: (etatLu) => {
          const label = etatLu.lire(CLE_ETAT);
          return typeof label === "string" ? label : "…";
        },
        exception: (etatLu) => {
          const label = etatLu.lire(CLE_ETAT);
          if (label === "Up to date" || label === "Update installed") return undefined;
          return label === "Check failed" ? "erreur" : "action";
        },
        groupes: [
          {
            lignes: [
              {
                kind: "valeur",
                nom: "Last check",
                valeur: (etatLu) => {
                  const label = etatLu.lire(CLE_VERIFIEE);
                  if (typeof label !== "string" || !label) return "…";
                  return `${label.charAt(0).toUpperCase()}${label.slice(1)}. Your version is the latest.`;
                },
                si: (etatLu) => etatLu.lire(CLE_A_JOUR) === true,
              },
              {
                kind: "valeur",
                nom: "Last check",
                valeur: (etatLu) => {
                  const motif = etatLu.lire(CLE_MOTIF);
                  return `Couldn't check for updates (${typeof motif === "string" && motif ? motif : "unknown cause"}).`;
                },
                exception: "erreur",
                si: (etatLu) => etatLu.lire(CLE_ETAT) === "Check failed" && etatLu.lire(CLE_INSTALLEE) !== true,
              },
              {
                kind: "bouton",
                nom: "Update",
                alias: ["Updating", "Checking"],
                // La phrase de la vraie carte, mot pour mot.
                note: 'Installed by the little program "Hermes Web" that launched the app: it picks up the request within 15 seconds, updates everything, then restarts on its own. If you had modified any of the app\'s files, they are set aside in a dated backup — never lost.',
                libelle: "Update",
                apres: "Request sent.",
                si: (etatLu) =>
                  etatLu.lire(CLE_A_JOUR) !== true &&
                  etatLu.lire(CLE_EN_COURS) !== true &&
                  etatLu.lire(CLE_INSTALLEE) !== true &&
                  etatLu.lire(DEMANDEE) !== true &&
                  etatLu.lire(CLE_ETAT) === "Update available",
              },
              {
                kind: "valeur",
                nom: "Update",
                valeur: (etatLu) => {
                  const motif = etatLu.lire(CLE_MOTIF);
                  return typeof motif === "string" && motif ? motif : "…";
                },
                exception: "erreur",
                si: (etatLu) => etatLu.lire(CLE_ERREUR) === true && etatLu.lire(CLE_EN_COURS) !== true,
              },
              {
                kind: "bouton",
                nom: "Reload the page",
                libelle: "Reload",
                apres: "Up to date — your version is the latest.",
                marque: RECHARGEE,
                si: (etatLu) => etatLu.lire(CLE_INSTALLEE) === true,
                action: () => {
                  if (typeof window !== "undefined") window.location.reload();
                },
              },
              {
                kind: "bouton",
                nom: "Check now",
                libelle: "Check now",
                confirme: "Check started",
                si: (etatLu) => etatLu.lire(CLE_ETAT) === "Up to date",
                action: () => {
                  if (typeof window !== "undefined") {
                    // Le geste réel : la sonde GitHub (system:update-check), chien de garde 8 s.
                    verifierMaj();
                  }
                },
              },
            ],
            complement: complementFil,
          },
        ],
      },
    ];

    if (manifeste) {
      const prerequis: LigneDonnee[] = manifeste.prerequis.map((p) => ({
        kind: "valeur",
        nom: traduireNomPrerequis(p.nom),
        valeur: p.note ? traduireNotePrerequis(p.note) : p.ok ? "OK" : "Failed",
      }));
      const maillonsActifs = Object.values(manifeste.maillons).filter((m) => m.startsWith("répond")).length;
      const etatAgent = traduireEtatAgent(manifeste.agent.etat);
      const causeAgent = traduireCauseAgent(manifeste.agent.cause);
      const agentValeur = causeAgent ? `${etatAgent} — ${causeAgent}` : etatAgent;
      const heure = heureDemarrage(manifeste.horodatage);
      plis.push({
        id: "systeme:demarrage",
        titre: "Last startup",
        valeur: `${libelleDemarrage(manifeste)} · ${heure ?? "…"}`,
        groupes: [
          {
            note: "What the launcher checked before turning anything on — the same list as in its window.",
            lignes: [
              ...prerequis,
              { kind: "valeur", nom: "Hermes agent", valeur: agentValeur },
              {
                kind: "valeur",
                nom: "Checks responding",
                valeur: `${maillonsActifs}/4`,
                alias: ["All on", "In progress", "Interrupted", "Startup stopped"],
              },
            ],
          },
        ],
      });
    }

    return [
      {
        id: "systeme",
        titre: "System",
        plis,
        ecrans: [],
        ecransNonDessines: {},
      },
    ];
  }, [complementFil, manifeste, verifierMaj]);

  const cherchables = useMemo(() => ciblesDesEntrees(entrees), [entrees]);
  const regleurs = useMemo(() => regleursDesEntrees(entrees), [entrees]);
  const titres = useMemo(() => {
    const plis = new Map<string, string>();
    for (const entree of entrees) for (const pli of entree.plis) plis.set(pli.id, pli.titre);
    return plis;
  }, [entrees]);

  return {
    entrees,
    etat,
    cherchables,
    titreDeEntree: (id) => (id === "systeme" ? "System" : ""),
    titreDePli: (id) => titres.get(id),
    alerteDe: (id) => id === "systeme" && systeme.majEtat === "disponible",
    moteurEteint: (id) => id === "systeme" && !donnees.engineGateway,
    moteurArrete: !donnees.engineGateway,
    ecarts: (entree, ecran) => ecartsDeLaPortee(cherchables, ancresModifiees(regleurs, etat, []), entree, ecran),
    remettreOrigine: (ecarts) => remettreOrigine(ecarts, regleurs, etat, { entree: "", remettre: () => undefined }),
  };
}
