"use client";

// La partielle Hermes du panneau des Paramètres (lot 2 de l'appariement, chantier 7
// « Le rendu »). Elle monte les vrais hooks — les clés du moteur (`useReglagesCles`),
// l'état du moteur (`useEtatMoteur`), la mémoire et les instructions du panneau
// (`useDonneesTransition`), l'automatisation (`useAutomatisation`), les modèles
// auxiliaires et les tarifs (`useModelPricing`) — et rend une `SourcePartielle` :
// l'entrée Hermes dessinée par la bibliothèque (`entree-hermes.tsx`), ses écrans
// dessinés par `ecrans-hermes.tsx` / `ecrans-hermes-modele.tsx`, les vraies données
// dans `EtatHermes` / `EtatModele`, et chaque geste remis à sa porte réelle.
// Rien n'est recopié de l'aperçu : les composants sont importés, les valeurs sont
// lues. Une donnée absente s'écrit « … » et n'ouvre aucune porte.
import { createElement, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AgentRelease, Delegation, GroupeOutil, ModeleRepli, MotorState, ValeurCle } from "@/lib/chat-types";
import type { ModelOption } from "@/lib/chat-types";
import { emitAck } from "@/lib/emit-ack";
import { onSettingsChanged, readClientSetting, writeClientSetting } from "@/lib/settings";
import { clampCompactThreshold } from "@/lib/compaction";
import { useReglagesCles } from "@/hooks/use-reglages-cles";
import { useReglagesMoteur } from "@/hooks/use-reglages-moteur";
import { useAutomatisation } from "@/hooks/use-automatisation";
import { useModelPricing, usePricingState } from "@/hooks/use-pricing";
import { annonceMoteur as annonceMoteurReel, useEtatMoteur } from "@/components/settings/hermes-moteur";
import type { SourcePartielle } from "../composer";
import { useDonneesTransition } from "../transition/contexte";
import type { EntreeDonnees, EcranDonnee } from "@/app/parametres-apercu/donnees-types";
import type { EtatReglages } from "@/app/parametres-apercu/etat-reglages";
import type { Effet } from "@/app/parametres-apercu/effets";
import type { Cible } from "@/app/parametres-apercu/recherche-reglages";
import { ancrePli, ciblesHermes } from "@/app/parametres-apercu/recherche-reglages";
import {
  CIBLES_HERMES,
  TITRES_ECRANS_HERMES,
  type CibleHermes,
} from "@/app/parametres-apercu/recherche-hermes";
import type { EcranRendu, OutilsEntree } from "@/app/parametres-apercu/source";
import {
  EntreeHermes,
  NOTE_INSTRUCTIONS_GATEWAY,
  type EntreeHermesReel,
} from "@/app/parametres-apercu/entree-hermes";
import type { OutilsEcran } from "@/app/parametres-apercu/ecrans-hermes";
import type {
  EtatModele,
  ListesHermes,
  MajModele,
} from "@/app/parametres-apercu/ecrans-hermes-modele";
import {
  ADRESSE_MOTEUR,
  ETAT_HERMES_VIDE,
  LIMITES_PAR_DEFAUT,
  annonceMemoire,
  annonceSubagents,
  type EtatHermes,
  type MajHermes,
} from "@/app/parametres-apercu/etat-hermes";
import { sansMarkdown } from "@/app/parametres-apercu/notes-moteur";
import type { NotesVersion, SourcePanneauMoteur } from "@/app/parametres-apercu/panneau-moteur";
import { annonceCapacites as annonceCapacitesReel, annonceAcces as annonceAccesReel } from "@/components/settings/hermes-capacites";
import { annoncePermissions as annoncePermissionsReel } from "@/components/settings/hermes-permissions";
import { annonceViePrivee as annonceViePriveeReel } from "@/components/settings/hermes-vie-privee";
import { annonceLimites as annonceLimitesReel } from "@/components/settings/hermes-limites";
import { annonceAutomation as annonceAutomationReel } from "@/components/settings/hermes-automatisation";
import { annonceProfils as annonceProfilsReel } from "@/components/settings/hermes-profils";
import { annonceInstructions as annonceInstructionsReel } from "@/components/settings/hermes-instructions";
import {
  DELAIS,
  DELAIS_COMMANDE,
  LIEUX,
  MEME_CONVERSATION,
  effortsDu,
  libellesDe,
  ligneDe,
  ligneParLibelle,
  lignesModeles,
  secondesDeDelaiCommande,
  tachesTriees,
  titreDeTache,
  valeurEffort,
  valeurLieu,
  type LigneModele,
} from "./modeles";
import {
  appliquer,
  clesLues,
  ecrituresDe,
  etatHermesReel,
  fuseauDe,
  etatModeleReel,
  tachesReelles,
  type Ecriture,
  type SourcesModeleReel,
} from "./etat-reel";
import { ECRANS_REELS, ecranReel } from "./ecrans-reels";

/** Les nôtres — le module d'état n'importe pas le hook : la fusion est ici, relue de `etat-reel`. */
export { fuseauDe };

/** Les quatre réglages client du pli Model et de la compression, relus du registre. */
function lireReglagesClient() {
  return {
    modele: readClientSetting<string | null>("hermes.model") || null,
    effort: readClientSetting<string | null>("hermes.reasoning.effort") || null,
    compression: readClientSetting<boolean>("hermes.compaction.auto") === true,
    seuil: clampCompactThreshold(readClientSetting<number>("hermes.compaction.threshold")),
  };
}

/** Les titres des plis d'Hermes (ceux de l'aperçu, `page.tsx` TITRES_PLIS). */
const TITRE_DU_PLI: Record<string, string> = {
  model: "Model",
  instructions: "Instructions",
  memoire: "Memory & context",
  capabilities: "Capabilities",
  permissions: "Permissions",
  privacy: "Privacy",
  limites: "Limits",
  automation: "Automation",
  profiles: "Profiles",
  engine: "Engine",
};

/** Les plis que le réel dessine : les dix que l'aperçu montre. */
const PLIS_REELS = Object.keys(TITRE_DU_PLI);

/** Le budget de tours, l'effort : l'échelle générique de l'aperçu quand le modèle n'impose pas la sienne. */
const EFFORTS_GENERIQUES = ["Off", "Low", "Medium", "High", "Max"];
const VERSION_TITRE = "Hermes";

/** Les trois modes d'approbation, dans les mots du bureau d'origine (hermes-permissions.tsx). */
const APPROBATIONS: Readonly<Record<string, { nom: string; sous: string }>> = {
  manual: { nom: "Manual", sous: "Ask before actions that require approval" },
  smart: { nom: "Smart", sous: "Automatically assess actions and ask when needed" },
  off: { nom: "Off", sous: "Run without approval prompts" },
};

/** Les écrans du modèle réellement adossés (avec leurs titres, ceux de l'aperçu). */
const ECRANS_D_ADOSSES: Record<string, string> = {
  ...Object.fromEntries(
    ECRANS_REELS.flatMap((id) => {
      const titre =
        id === "tarifs"
          ? "Token prices"
          : TITRES_ECRANS_HERMES[id] ?? "";
      return titre ? [[id, titre] as const] : [];
    })
  ),
};

/** La clé texte lisible d'un état de moteur pour la bascule du pli Engine. */
const majDe = (op: "update" | "rollback" | undefined): EtatHermes["majMoteur"] =>
  op === "update" ? "miseAJour" : op === "rollback" ? "retour" : "repos";

/** L'adresse du moteur telle que l'aperçu la montre : l'hôte et le port seuls — sans le
 *  schéma, sans le chemin de la passerelle (`/api/ws`) ni la barre finale. */
function adresseDuMoteur(e: MotorState | null): string {
  const brut = (e?.gatewayUrl ?? "")
    .replace(/^[a-z][a-z0-9+.-]*:\/\//i, "")
    .replace(/[/?#].*$/, "");
  return brut || ADRESSE_MOTEUR;
}

/** La date publiée d'une release, dans les mots de l'aperçu (« Released December 19, 2026 »). */
function dateDePublication(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : `Released ${d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`;
}

/** Les notes d'une release, dites proprement comme l'aperçu les montre (notes-moteur.ts) :
 *  la date, le résumé, la suite des lignes et le lien de la release. */
function notesDeRelease(r: AgentRelease | null): NotesVersion | null {
  if (!r || !r.notes) return null;
  const lignes = r.notes.split(/\r?\n/).map(sansMarkdown).filter(Boolean);
  const iDate = lignes.findIndex((l) => /^Release Date:/i.test(l));
  const iResume = iDate >= 0 ? iDate + 1 : 1;
  const resume = lignes[iResume] ?? lignes[0] ?? "";
  if (!resume) return null;
  const date = iDate >= 0 ? lignes[iDate].replace(/^Release Date:\s*/i, "Released ") : dateDePublication(r.publishedAt);
  return { date, resume, reste: lignes.slice(iResume + 1), lien: r.url ?? "" };
}

/** Les mots du journal du moteur : le service les nomme en français, l'écran les dit en anglais. */
const MOTS_DES_ETAPES: Readonly<Record<string, string>> = {
  version: "New version noted",
  maj: "Update",
  controle: "Check",
  retour: "Rollback",
};

/** Les mêmes mots, par libellé : un type inconnu mais un libellé français connu reste traduit. */
const MOTS_DES_LIBELLES: Readonly<Record<string, string>> = {
  "Le moteur Hermes a changé de version": "New version noted",
  "Nouvelle version notée": "New version noted",
  "Contrôle automatique de l'interface": "Check",
  "Mise à jour du moteur Hermes": "Update",
  "Retour arrière": "Rollback",
};

const heureDe = (at: string): string => {
  const d = new Date(at);
  return Number.isNaN(d.getTime()) ? at : d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
};

/** La dernière vérification, dite comme la vraie carte (« checked today at 09:37 ») : la
 *  phrase « Up to date » de l'aperçu la reprend après la version (`verifieeLe`). */
const HEURE_LOCALE = new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit" });
const DATE_HEURE_LOCALE = new Intl.DateTimeFormat("en-US", {
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});
function verifieeLeDe(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const memeJour = new Date().toDateString() === d.toDateString();
  return memeJour
    ? `checked today at ${HEURE_LOCALE.format(d)}`
    : `checked on ${DATE_HEURE_LOCALE.format(d)}`;
}

export type SourceHermesOptions = {
  /** Force l'état « moteur éteint » ; par défaut, celui que donne `engineGateway`. */
  moteurArrete?: boolean;
};

/**
 * La partielle Hermes : ses données, ses gestes. Appelée une fois, en tête du panneau
 * (`source-reelle.tsx`) — les effets tournent, `entreeHermes` et `ecranDe` ne font que dessiner.
 */
export function useSourceHermes(opts: SourceHermesOptions = {}): SourcePartielle {
  const donnees = useDonneesTransition();
  const reglages = useReglagesCles();
  const moteur = useReglagesMoteur();
  const auto = useAutomatisation();
  const etatMoteur = useEtatMoteur();
  const pricing = useModelPricing();
  const { loaded: pricingLoaded } = usePricingState();

  // ── Les réglages client (registre `src/lib/settings.ts`) ────────────────────
  const [client, setClient] = useState(lireReglagesClient);
  useEffect(() => onSettingsChanged(() => setClient(lireReglagesClient())), []);
  const modeleChoisi = donnees.selectedModel || client.modele || null;
  const effort = client.effort;
  const compression = client.compression;
  const seuil = client.seuil;
  const fuseauHoraire = fuseauDe(reglages.valeurs["timezone"]);

  // ── Les brouillons (ils ne partent qu'au « Save ») ──────────────────────────
  const [brouillonInstructions, setBrouillonInstructions] = useState<string | null>(null);
  const [brouillonMemoire, setBrouillonMemoire] = useState<string | null>(null);
  const [choixRepli, setChoixRepli] = useState<string | undefined>(undefined);
  const instructions = brouillonInstructions ?? donnees.promptsApi.customInstructions ?? "";
  const memoire = brouillonMemoire ?? donnees.memoryApi.state?.notes ?? "";
  const apprentissage = donnees.memoryApi.state?.autoLearn === true;

  const groupes = reglages.groupes;
  const valeurs = reglages.valeurs;
  const lues = clesLues(valeurs);
  const taches = auto.taches;
  const profils = auto.moteur;

  // ── L'état partagé des écrans : les vraies clés, projetées dans `EtatHermes` ─
  const etat: EtatHermes = useMemo(
    () =>
      etatHermesReel({
        valeurs,
        groupes,
        taches,
        profils,
        adresse: adresseDuMoteur(etatMoteur.etat),
        verifieeLe: verifieeLeDe(etatMoteur.etat?.checkedAt),
        instructions,
        memoire,
        compression,
        version: {
          installee: etatMoteur.etat?.installed ?? null,
          precedente: etatMoteur.etat?.previousVersion ?? null,
          majMoteur: majDe(etatMoteur.etat?.op?.kind),
        },
      }),
    [valeurs, groupes, taches, profils, instructions, memoire, compression, etatMoteur.etat]
  );

  // ── Le pli Model : les vrais modèles, le vrai effort, les vrais auxiliaires ─
  const lignes = useMemo(() => lignesModeles(donnees.models), [donnees.models]);
  const libelles = useMemo(() => libellesDe(lignes), [lignes]);
  const modeleOption: ModelOption | null = donnees.models.find((m) => m.id === modeleChoisi) ?? null;
  const efforts = effortsDu(modeleOption, EFFORTS_GENERIQUES);
  const tachesAux = tachesReelles(moteur.auxiliaires);
  const tachesLabels = tachesAux.map((t) => titreDeTache(t.task));
  const sourcesModele: SourcesModeleReel = {
    models: donnees.models,
    modeleChoisi,
    effort,
    seuil,
    apprentissage,
    fuseau: fuseauHoraire,
    auxiliaires: moteur.auxiliaires,
    delegation: moteur.delegation,
    repli: moteur.repli,
    choixRepli,
  };
  const etatModele: EtatModele = useMemo(
    () => etatModeleReel(sourcesModele, lignes),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [donnees.models, modeleChoisi, effort, seuil, apprentissage, fuseauHoraire, moteur.auxiliaires, moteur.delegation, moteur.repli, choixRepli, lignes]
  );
  const listes: ListesHermes = useMemo(
    () => ({ modeles: libelles, efforts, tachesAuxiliaires: tachesLabels }),
    [libelles, efforts, tachesLabels]
  );

  // ── L'écriture : chaque patch de la bibliothèque devient un geste réel ──────
  const envoyer = useCallback(
    (e: Ecriture): Promise<unknown> => {
      switch (e.genre) {
        case "cle":
          return reglages.ecrireCle(e.cle, e.valeur);
        case "liste":
          return reglages.liste(e.cle, e.ajouter, e.retirer);
        case "outil":
          return reglages.basculerOutil(e.name, e.enabled);
        case "metriques":
          return reglages.ecrireMetriques(e.enabled, e.send);
        case "tache":
          return auto.basculerTache(e.id, e.actif);
      }
    },
    [reglages, auto]
  );
  // Les gestes partent l'un après l'autre : deux bascules d'outils ne se croisent pas.
  const file = useRef<Promise<unknown>>(Promise.resolve());
  const appliquerEcritures = useCallback(
    (ecritures: Ecriture[]) => {
      if (ecritures.length === 0) return;
      file.current = file.current.then(async () => {
        for (const e of ecritures) await envoyer(e);
      });
    },
    [envoyer]
  );

  const changerHermes = useCallback(
    (maj: MajHermes) => {
      if (maj.instructions !== undefined) {
        setBrouillonInstructions(maj.instructions);
        return;
      }
      if (maj.memoire !== undefined) {
        setBrouillonMemoire(maj.memoire);
        return;
      }
      if (maj.compression !== undefined && maj.compression !== etat.compression) {
        writeClientSetting("hermes.compaction.auto", maj.compression);
      }
      // « Update Hermes » et « roll back » sont des gestes du moteur (`agent:*`), pas un état local.
      if (maj.majMoteur !== undefined) {
        if (maj.majMoteur === "miseAJour") void emitAck("agent:update-request");
        if (maj.majMoteur === "retour") void emitAck("agent:rollback-request");
        return;
      }
      // « Connect this gateway » et « Disconnect this gateway » passent par `gateway:set`.
      if (maj.adresse !== undefined) {
        void donnees.onConnectGateway?.(maj.adresse === ADRESSE_MOTEUR ? "" : maj.adresse, maj.codeAcces || undefined);
        return;
      }
      const apres = appliquer(etat, maj);
      appliquerEcritures(
        ecrituresDe(etat, apres, {
          valeurs,
          groupes,
          taches: taches ?? [],
        })
      );
    },
    [etat, valeurs, groupes, taches, appliquerEcritures, setBrouillonInstructions, setBrouillonMemoire, donnees]
  );

  const changerModele = useCallback(
    (maj: MajModele) => {
      const m = typeof maj === "function" ? maj(etatModele) : maj;
      if (m.seuil !== undefined) writeClientSetting("hermes.compaction.threshold", clampCompactThreshold(m.seuil[0]));
      if (m.apprentissage !== undefined) void donnees.memoryApi.setAuto(m.apprentissage);
      if (m.modele !== undefined) {
        const l = ligneParLibelle(lignes, m.modele);
        if (l) writeClientSetting("hermes.model", l.model);
      }
      if (m.effort !== undefined) {
        const v = valeurEffort(m.effort, modeleOption, EFFORTS_GENERIQUES);
        if (v !== null) writeClientSetting("hermes.reasoning.effort", v);
      }
      if (m.fuseau !== undefined) {
        void reglages.ecrireCle("timezone", m.fuseau === "System time zone" ? "" : m.fuseau);
      }
      if (m.auxiliaires !== undefined) {
        for (const [label, choisi] of Object.entries(m.auxiliaires)) {
          if (choisi === etatModele.auxiliaires[label]) continue;
          const t = tachesAux.find((x) => titreDeTache(x.task) === label);
          if (!t) continue;
          const l = ligneParLibelle(lignes, choisi);
          void moteur.ecrireAuxiliaire(t.task, l ? l.provider : "auto", l ? l.model : "");
        }
      }
      const d: Delegation | null = moteur.delegation;
      if (d) {
        const patch: Partial<Delegation> = {};
        if (m.modeleAgents !== undefined) {
          const l = ligneParLibelle(lignes, m.modeleAgents);
          if (l) {
            patch.provider = l.provider;
            patch.model = l.model;
          } else if (m.modeleAgents === MEME_CONVERSATION) {
            patch.provider = "auto";
            patch.model = "";
          }
        }
        if (m.parallele !== undefined) patch.maxConcurrentChildren = m.parallele;
        if (m.niveaux !== undefined) patch.maxSpawnDepth = m.niveaux;
        if (m.delaiAgent !== undefined) {
          const delai = DELAIS.find((x) => x.libelle === m.delaiAgent);
          if (delai) patch.childTimeoutSeconds = delai.valeur;
        }
        if (Object.keys(patch).length > 0) void moteur.ecrireDelegation(patch);
      }
      if (m.repli !== undefined) {
        const avant = etatModele.repli;
        for (const libelle of m.repli) {
          if (avant.includes(libelle)) continue;
          const l = ligneParLibelle(lignes, libelle);
          if (l) void moteur.ecrireRepli({ ajouter: { provider: l.provider, model: l.model } });
        }
        for (const libelle of avant) {
          if (m.repli.includes(libelle)) continue;
          const r: ModeleRepli | undefined = (moteur.repli ?? []).find(
            (x) => ligneDe(lignes, x.provider, x.model) === libelle
          );
          if (r) void moteur.ecrireRepli({ retirer: { provider: r.provider, model: r.model } });
        }
      }
      if ("choixRepli" in m) setChoixRepli(m.choixRepli ?? undefined);
    },
    [etatModele, lignes, modeleOption, tachesAux, moteur, reglages, donnees.memoryApi, setChoixRepli]
  );

  // ── Le prérequis d'une ligne (une clé manquante), comme la ligne du pli le dit ──
  const prerequisDe = useCallback(
    (id: string): string | undefined => {
      const g = groupes?.find((x) => x.name === id);
      return g && !g.configured ? "Missing key" : undefined;
    },
    [groupes]
  );

  // ── Les étapes et le diagnostic réels (pli Engine) ─────────────────────────
  const etapes = useMemo(
    () =>
      etatMoteur.journal.map((e) => ({
        heure: heureDe(e.at),
        libelle: MOTS_DES_ETAPES[e.type] ?? MOTS_DES_LIBELLES[e.label] ?? e.label,
        version: e.version ? (e.version.startsWith("v") ? e.version : `v${e.version}`) : null,
        verdict: e.resultat,
      })),
    [etatMoteur.journal]
  );
  const diagnostic = useMemo(() => {
    const e = etatMoteur.etat;
    if (!e) return null;
    const cause = (e as unknown as { gatewayCause?: string | null }).gatewayCause ?? null;
    if (!e.error && !cause) return null;
    return [e.installed ?? "", e.error ?? "", cause ?? ""].filter(Boolean).join(" · ");
  }, [etatMoteur.etat]);

  // ── Le panneau « Engine update » de l'aperçu, avec les données de la release ──
  const sourceMoteur: SourcePanneauMoteur = useMemo(() => {
    const e = etatMoteur.etat;
    const release = e?.release ?? null;
    return {
      // Sans release lue chez GitHub, la version publiée est celle qui est installée : pas de
      // fausse mise à jour annoncée, pas de notes d'exemple.
      versionPubliee: release?.tag ?? e?.installed ?? "",
      notes: notesDeRelease(release),
      surVerification: () => {
        void emitAck("agent:check-request");
      },
    };
  }, [etatMoteur.etat]);

  // ── Les valeurs que la bibliothèque ne peut pas déduire de l'état ──────────
  const lignesValeurs = useMemo((): Record<string, string> => {
    const v: Record<string, string> = {};
    const g = groupes ? [...groupes] : null;
    const gDe = (nom: string): GroupeOutil | undefined => groupes?.find((x) => x.name === nom);
    const etatGroupe = (nom: string, absent: string): string => {
      if (!groupes) return "…";
      const x = gDe(nom);
      if (!x) return absent;
      return x.enabled ? "On" : x.configured ? "Off" : "Missing key";
    };
    // Model
    const nbAux = moteur.auxiliaires ? tachesTriees(moteur.auxiliaires.taches).length : null;
    v["h-model-modeles-auxiliaires"] = nbAux === null ? "…" : `${nbAux} task${nbAux > 1 ? "s" : ""}`;
    v["h-model-agents-delegues"] = moteur.delegation ? annonceSubagents(moteur.delegation.maxConcurrentChildren) : "…";
    v["h-model-modeles-de-repli"] = moteur.repli ? resumeRepli(moteur.repli) : "…";
    // Capabilities
    v["pli-hermes:capabilities"] = annonceCapacitesReel(g);
    if (!g) {
      v["h-capabilities-recherche-web"] = "…";
      v["h-capabilities-analyse-d-images"] = "…";
      v["h-capabilities-generation-d-images"] = "…";
      v["h-capabilities-navigateur"] = "…";
      v["h-capabilities-tool-access"] = "…";
    } else {
      const web = gDe("web");
      const search = gDe("search");
      v["h-capabilities-recherche-web"] = !search && !web
        ? "Not in this Hermes"
        : web?.enabled
          ? "Search & read pages"
          : search?.enabled
            ? "Search only"
            : "Off";
      v["h-capabilities-analyse-d-images"] = etatGroupe("vision", "Not in this Hermes");
      v["h-capabilities-generation-d-images"] = etatGroupe("image_gen", "Not in this Hermes");
      v["h-capabilities-navigateur"] = etatGroupe("browser", "Not in this Hermes");
      // « Terminal & files » se dit par `annonceTerminal(hermes.etat.terminal)` : le lieu réel.
      v["h-capabilities-tool-access"] = annonceAccesReel(g);
    }
    // Instructions & memory
    v["pli-hermes:instructions"] = annonceInstructionsReel(donnees.promptsApi.customInstructions);
    v["pli-hermes:memoire"] = annonceMemoire(donnees.memoryApi.state ? memoire : "", apprentissage, compression, seuil);
    // Permissions
    v["pli-hermes:permissions"] = annoncePermissionsReel(valeurs);
    const appro = APPROBATIONS[String(valeurs["approvals.mode"] ?? "")];
    v["h-permissions-approbation-des-commandes"] = appro ? appro.nom : "…";
    // Privacy & limits
    v["pli-hermes:privacy"] = lues ? annonceViePriveeReel(valeurs) : "…";
    v["pli-hermes:limites"] = lues ? annonceLimitesReel(valeurs) : "…";
    // Automation
    v["pli-hermes:automation"] = annonceAutomationReel(taches ? [...taches] : null);
    v["h-automation-fuseau-horaire"] = lues ? fuseauHoraire : "…";
    // Profiles
    v["pli-hermes:profiles"] = annonceProfilsReel(profils);
    v["h-profiles-autres-hermes"] = profils ? profils.courant ?? "…" : "…";
    // Engine
    const moteurMots = annonceMoteurReel(etatMoteur.etat, etatMoteur.journal, donnees.connected);
    v["pli-hermes:engine"] = moteurMots;
    v["h-engine-version-du-moteur"] = etatMoteur.etat?.installed ?? "…";
    v["h-engine-mise-a-jour-du-moteur"] = moteurMots;
    v["h-engine-etapes-du-moteur"] = etatMoteur.journal.length
      ? `${etatMoteur.journal.length} step${etatMoteur.journal.length > 1 ? "s" : ""}`
      : "…";
    // Web search key: the service key lives in Providers — nothing is claimed here.
    v["h-recherche-web-cle"] = "…";
    return v;
  }, [
    donnees.promptsApi.customInstructions,
    donnees.memoryApi.state,
    donnees.connected,
    groupes,
    valeurs,
    lues,
    taches,
    profils,
    memoire,
    apprentissage,
    compression,
    seuil,
    fuseauHoraire,
    moteur.auxiliaires,
    moteur.delegation,
    moteur.repli,
    etatMoteur.etat,
    etatMoteur.journal,
  ]);

  const sous = useMemo((): Record<string, string> => {
    const appro = APPROBATIONS[String(valeurs["approvals.mode"] ?? "")];
    return appro
      ? {
          "h-permissions-approbation-des-commandes": `${appro.sous}. Read from Hermes — it cannot be changed from here yet.`,
        }
      : {};
  }, [valeurs]);

  // ── Les écrans dessinés par la bibliothèque, avec les vrais outils ───────────
  const outilsEcranDe = useCallback(
    (outils: OutilsEntree): OutilsEcran => ({
      etat,
      changer: changerHermes,
      enAttente: outils.enAttente,
      salir: outils.salir,
      enregistrer: outils.enregistrer,
      marquer: outils.marquer,
      confirmer: outils.confirmer,
      moteurEteint: outils.moteurArrete,
      renvoi: (ligne, cible) => outils.vers(ligne, cible)(),
      ouvrir: (id) => outils.porteVers(id).porte(),
      valeurDe: (ancre) => lignesValeurs[ancre],
      cibleCleWeb: { entree: "providers" },
      etapes,
      diagnostic,
      copierDiagnostic: (texte) => {
        void navigator.clipboard?.writeText(texte);
        outils.confirmer("Message copied.");
      },
      sourceMoteur,
      prerequisDe,
      lieuxTerminal: Object.values(LIEUX),
      delaisCommande: [...DELAIS_COMMANDE],
      creerTache: (t) => void auto.creerTache(t),
      retirerTache: (nom) => {
        const t = (auto.taches ?? []).find((x) => x.nom === nom);
        if (t) void auto.retirerTache(t.id);
      },
      creerProfil: (nom) => void auto.creerProfil(nom),
    }),
    [etat, changerHermes, lignesValeurs, etapes, diagnostic, sourceMoteur, prerequisDe, auto]
  );

  /** Un écran n'a de porte que si ce qu'il lit est là : sinon l'adaptateur ne l'ouvre pas. */
  const pretPour = useCallback(
    (id: string): boolean => {
      switch (id) {
        case "recherche-web":
        case "terminal-fichiers":
        case "acces-outils":
          return groupes !== null;
        case "taches":
          return lues && taches !== null;
        case "autres-hermes":
          return profils !== null;
        case "regles":
        case "checkpoints":
        case "limites-agent":
        case "limites-garde-fous":
        case "limites-sortie":
        case "limites-contexte":
        case "limites-worktrees":
        case "vie-privee-donnees":
        case "vie-privee-metriques":
        case "vie-privee-supervision":
        case "vie-privee-reseau":
          return lues;
        case "auxiliaires":
          return moteur.auxiliaires !== null;
        case "delegues":
          return moteur.delegation !== null;
        case "repli":
          return moteur.repli !== null;
        case "tarifs":
          return pricingLoaded || Object.keys(pricing).length > 0;
        case "maj-moteur":
        case "connexion":
        case "etapes":
          return etatMoteur.etat !== null;
        default:
          return ECRANS_REELS.includes(id);
      }
    },
    [groupes, lues, taches, profils, moteur.auxiliaires, moteur.delegation, moteur.repli, pricingLoaded, pricing, etatMoteur.etat]
  );

  const ecranDe = useCallback(
    (id: string, outils: OutilsEntree): EcranRendu | undefined => {
      // Un écran qui n'est pas à Hermes (celui d'une autre partielle) : « pas à moi ».
      if (!ECRANS_REELS.includes(id)) return undefined;
      const outilsEcran = outilsEcranDe(outils);
      if (!pretPour(id)) {
        return {
          titre: ECRANS_D_ADOSSES[id] ?? id,
          corps: createElement(
            "p",
            { className: "text-sm text-muted-foreground" },
            "Nothing is shown here: the service has not answered for this screen yet."
          ),
        };
      }
      return ecranReel(id, {
        outils,
        outilsEcran,
        etatModele,
        changerModele,
        listes,
        models: donnees.models,
      });
    },
    [outilsEcranDe, pretPour, etatModele, changerModele, listes, donnees.models]
  );

  // ── L'entrée Hermes : la bibliothèque, l'état réel, ses listes, ses outils ──
  const entreeHermes: SourcePartielle["entreeHermes"] = useCallback(
    ({ outils, pli, surPli, confirmation }) => {
      const outilsEcran = outilsEcranDe(outils);
      const reel: EntreeHermesReel = {
        valeurs: lignesValeurs,
        sous,
        effetDe: (id) => (id === "instructions" || id === "memoire" ? "message" : undefined),
        seuilBornes: [50, 95],
        noteInstructions: donnees.engineGateway ? NOTE_INSTRUCTIONS_GATEWAY : undefined,
        placementModele: "Service model",
      };
      return createElement(EntreeHermes, {
        titre: VERSION_TITRE,
        outils,
        hermes: outilsEcran,
        etatModele,
        changerModele,
        listes,
        confirmation,
        pli,
        surPli,
        reel,
      });
    },
    [outilsEcranDe, lignesValeurs, sous, donnees.engineGateway, etatModele, changerModele, listes]
  );

  // ── L'entrée du rail (les 10 plis réels, les écrans adossés) ────────────────
  const entree: EntreeDonnees = useMemo(
    () => ({
      id: "hermes",
      titre: VERSION_TITRE,
      plis: PLIS_REELS.map((id) => ({
        id,
        titre: TITRE_DU_PLI[id],
        valeur: "",
        groupes: [],
      })),
      ecrans: Object.entries(ECRANS_D_ADOSSES).map(
        ([id, titre]): EcranDonnee => ({ id, titre, groupes: [] })
      ),
      ecransNonDessines: {},
    }),
    []
  );

  // ── La loupe : les cibles réelles, sans les lignes masquées ni les écrans absents ─
  const cherchables: Cible[] = useMemo(() => {
    const brutes: CibleHermes[] = CIBLES_HERMES.filter(
      (c) => !c.ecran || (ECRANS_REELS.includes(c.ecran) && pretPour(c.ecran))
    );
    const cibles = ciblesHermes(brutes, {
      plis: TITRE_DU_PLI,
      ecrans: ECRANS_D_ADOSSES,
    }).filter((c) => {
      // Un pli sans porte réelle n'est pas une cible.
      if (!c.pli && c.ancre?.startsWith("pli-hermes:")) return false;
      return true;
    });
    if (pretPour("tarifs")) {
      cibles.push({
        nom: "Token prices",
        entree: "hermes",
        pli: "model",
        ecran: "tarifs",
        passage: { pli: "model", avant: [] },
        chemin: ["Hermes", TITRE_DU_PLI.model, "Token prices"],
        ancre: "h-model-token-prices",
      });
    }
    return cibles;
  }, [pretPour]);

  // ── L'état plat : les vraies clés Hermes et les réglages client ─────────────
  const etatPlat: EtatReglages = useMemo(
    () => ({
      lire: (cle) => {
        switch (cle) {
          case "hermes.model":
            return modeleChoisi ?? undefined;
          case "hermes.reasoning.effort":
            return effort ?? undefined;
          case "hermes.compaction.auto":
            return compression;
          case "hermes.compaction.threshold":
            return seuil;
          default: {
            const v = valeurs[cle];
            if (v === null || v === undefined) return undefined;
            return v;
          }
        }
      },
      changer: (cle, valeur) => {
        switch (cle) {
          case "hermes.model":
            if (typeof valeur === "string") writeClientSetting("hermes.model", valeur);
            return;
          case "hermes.reasoning.effort":
            if (typeof valeur === "string") writeClientSetting("hermes.reasoning.effort", valeur);
            return;
          case "hermes.compaction.auto":
            if (typeof valeur === "boolean") writeClientSetting("hermes.compaction.auto", valeur);
            return;
          case "hermes.compaction.threshold":
            if (typeof valeur === "number") writeClientSetting("hermes.compaction.threshold", clampCompactThreshold(valeur));
            return;
          default:
            // Seules les clés que cette partielle lit s'écrivent ici : le composeur passe chaque
            // écriture à toutes les partielles, une clé étrangère (l'application, System) n'est
            // pas à nous et ne part pas chez le moteur.
            if (cle in valeurs) void reglages.ecrireCle(cle, valeur as ValeurCle);
        }
      },
    }),
    [modeleChoisi, effort, compression, seuil, valeurs, reglages]
  );

  // ── Le « Save » d'un écran : les brouillons partent, le reste est déjà écrit ─
  const surEnregistrement = useCallback(
    (effet: Effet, id: string) => {
      void effet;
      if (id === "instructions") {
        const texte = (brouillonInstructions ?? "").trim();
        void donnees.promptsApi.saveCustomInstructions(texte).then((ok) => {
          if (ok) setBrouillonInstructions(null);
        });
      }
      if (id === "memoire") {
        if (brouillonMemoire !== null) {
          void donnees.memoryApi.saveNotes(brouillonMemoire).then((ok) => {
            if (ok) setBrouillonMemoire(null);
          });
        }
      }
    },
    [brouillonInstructions, brouillonMemoire, donnees.promptsApi, donnees.memoryApi, setBrouillonInstructions, setBrouillonMemoire]
  );

  // Le point du rail : une version publiée que le moteur n'a pas encore installée.
  const alerteMaj = Boolean(
    etatMoteur.etat?.release?.tag &&
      etatMoteur.etat.installed &&
      etatMoteur.etat.release.tag !== etatMoteur.etat.installed
  );

  return useMemo(
    () => ({
      entrees: [entree],
      entreeHermes,
      etat: etatPlat,
      ecranDe,
      cherchables,
      titreDeEntree: (id) => (id === "hermes" ? VERSION_TITRE : ""),
      titreDePli: (id) => TITRE_DU_PLI[id],
      titreDeEcran: (id) => ECRANS_D_ADOSSES[id],
      alerteDe: () => false,
      alerteHermes: alerteMaj,
      moteurEteint: (id) => id === "hermes" && (opts.moteurArrete ?? !donnees.engineGateway),
      moteurArrete: opts.moteurArrete ?? !donnees.engineGateway,
      ecarts: () => [],
      remettreOrigine: () => [],
      surEnregistrement,
    }),
    [
      entree,
      entreeHermes,
      etatPlat,
      ecranDe,
      cherchables,
      opts.moteurArrete,
      alerteMaj,
      donnees.engineGateway,
      surEnregistrement,
    ]
  );
}

// ── Ce que la ligne fermée annonce, dans les mots du réel (hermes-modele.tsx) ──

function resumeRepli(r: readonly ModeleRepli[]): string {
  return r.length === 0 ? "None" : `${r.length} ${r.length === 1 ? "model" : "models"}`;
}

// Réexports pour les autres modules du lot : la porte des clés reste une seule.
export type { LigneModele };
export { ETAT_HERMES_VIDE, LIMITES_PAR_DEFAUT, ancrePli, etatModeleReel, etatHermesReel, ecrituresDe, secondesDeDelaiCommande, valeurLieu };
