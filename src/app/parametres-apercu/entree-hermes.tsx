"use client";
// L'entrée « Hermes » de l'aperçu : son titre, et ses onze plis écrits à la main (Model,
// Instructions, Memory & context, Capabilities, Permissions, Privacy, Limits, Automation, Quick
// commands, Profiles, Engine). L'état vient de la source : `hermes` (les écrans d'Hermes, par
// OutilsEcran), `etatModele` (les réglages écrits à la main), `outils` (la navigation et l'attente).
import { Accordion } from "@/components/ui/accordion";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Liste, Ligne, Pli, Choix, ZoneTexte } from "./primitives";
import type { ReactNode } from "react";
import type { OutilsEntree } from "./source";
import { expertsModifiesDe, nbModifies, type EtatModele, type MajModele, type ListesHermes } from "./ecrans-hermes-modele";
import { CommandesRapides, type EffetEcran, type OutilsEcran } from "./ecrans-hermes";
import { ANCRE_TITRE_ENTREE } from "./recherche-reglages";
import { annonceTaches, annonceCommandes, annoncePointsDeRetour, annonceObjectifs, annonceAutomation, annonceCapacites, annonceWeb, annonceAccesOutils, annonceOutil, annonceTerminal, annonceLimitesAgent, annonceGardeFous, annonceSortie, annonceContexte, annonceWorktrees, annonceLimites, annonceDonneesPerso, annonceMetriques, annonceSupervision, annonceReseauLocal, annonceViePrivee, annonceRegles, annoncePersonnalite, annonceInstructions, annonceMemoire, annonceProfilActif, annonceImport, annonceMoteur, annonceExperts, annonceSubagents } from "./etat-hermes";
import { FUSEAUX_HORAIRES } from "./fuseaux-horaires";

/** Ce que l'adaptateur réel (lot 2 de l'appariement) ajoute à l'entrée d'aperçu : une ligne
 *  que le moteur n'alimente pas ne se dessine pas (`masquee`), une valeur que seuls les hooks
 *  réels connaît se dit par `valeurs` (par ancre — un pli par son id), une ligne lue chez le
 *  moteur se montre sans commande (`lectureSeule`, sa phrase sous le nom par `sous`), des
 *  lignes de l'application que l'aperçu n'a pas entrent par `supplement*`. L'aperçu ne le
 *  passe pas : son rendu reste identique. */
export type EntreeHermesReel = {
  /** Une ligne (par son ancre) ou un pli (par son id) que le réel ne dessine pas. */
  masquee: (cible: string) => boolean;
  /** Les valeurs réelles, par ancre de ligne ou id de pli (« pli-hermes:… »). */
  valeurs?: Readonly<Record<string, string>>;
  /** Une phrase sous le nom, par ancre (la vérité d'une ligne lue seule). */
  sous?: Readonly<Record<string, string>>;
  /** Des lignes sans commande : le moteur les lit, le service ne les écrit pas. */
  lectureSeule?: readonly string[];
  /** Des lignes sans lien de renvoi (la clé manquante ne se lit pas). */
  sansRenvoi?: readonly string[];
  /** L'effet d'un « Save » de zone de texte, par écran (la vérité du moteur). */
  effetDe?: (id: string) => EffetEcran | undefined;
  /** Ce que le menu « Main model » montre quand aucun modèle du catalogue n'est en service. */
  placementModele?: string;
  /** Une note sous une zone de texte (la vérité du mode gateway). */
  noteInstructions?: string;
  noteMemoire?: string;
  /** Des lignes de l'application absentes de l'aperçu, dessinées par l'adaptateur. */
  supplementModel?: ReactNode;
  supplementAutomation?: ReactNode;
  /** Les bornes du seuil de compression que le réel accepte (50 à 95 % ; l'aperçu : 0 à 100). */
  seuilBornes?: [number, number];
};

/** Un réglage inerte garde sa place : gris, sourd au geste. */
export const classesDuSeuil = (actif: boolean) =>
  `flex w-[220px] items-center gap-3 max-sm:basis-full max-sm:w-full ${actif ? "" : "pointer-events-none opacity-50"}`;

/** L'entrée Hermes ouverte : un seul pli à la fois (`pli`, `surPli`). */
export function EntreeHermes({
  titre,
  outils,
  hermes,
  etatModele,
  changerModele,
  listes,
  confirmation,
  pli,
  surPli,
  reel,
}: {
  titre: string;
  outils: OutilsEntree;
  hermes: OutilsEcran;
  etatModele: EtatModele;
  changerModele: (maj: MajModele) => void;
  listes: ListesHermes;
  confirmation: string | null;
  pli: string;
  surPli: (valeur: string) => void;
  reel?: EntreeHermesReel;
}) {
  const expertsModifies = expertsModifiesDe(etatModele);
  const masquee = (cible: string) => reel?.masquee(cible) ?? false;
  const valeurDe = (ancre: string, apercu: string) => reel?.valeurs?.[ancre] ?? apercu;
  const sousDe = (ancre: string) => reel?.sous?.[ancre];
  const lectureSeule = (ancre: string) => reel?.lectureSeule?.includes(ancre) ?? false;
  return (
    <>
              <h1 id={ANCRE_TITRE_ENTREE} className="text-[19px] font-bold tracking-tight">
                {titre}
              </h1>
              <Accordion
                type="single"
                collapsible
                value={pli}
                onValueChange={surPli}
                className="mt-2 w-full"
              >
                {/* ── Model ──────────────────────────────────────────── */}
                <Pli id="model" ancre="pli-hermes:model" titre="Model" valeur={valeurDe("pli-hermes:model", etatModele.modele)}>
                  <Liste>
                    <Ligne
                      ancre="h-model-modele-de-conversation"
                      nom="Main model"
                      commande={
                        <Choix
                          valeur={etatModele.modele}
                          surChangement={(v) => changerModele({ modele: v })}
                          options={listes.modeles}
                          libelle="Main model"
                          placement={reel?.placementModele}
                        />
                      }
                    />
                    <Ligne
                      ancre="h-model-effort-de-raisonnement"
                      nom="Reasoning effort"
                      commande={
                        <Choix
                          valeur={etatModele.effort}
                          surChangement={(v) => changerModele({ effort: v })}
                          options={listes.efforts}
                          libelle="Reasoning effort"
                        />
                      }
                    />
                  </Liste>
                  <Liste>
                    {masquee("h-model-parametres-experts") ? null : (
                      <Ligne
                        ancre="h-model-parametres-experts"
                        {...outils.porteVers("experts")}
                        nom="Advanced parameters"
                        valeur={annonceExperts(nbModifies(expertsModifies))}
                      />
                    )}
                    <Ligne
                      ancre="h-model-modeles-auxiliaires"
                      {...outils.porteVers("auxiliaires")}
                      nom="Auxiliary models"
                      valeur={valeurDe("h-model-modeles-auxiliaires", "5 tasks")}
                    />
                    <Ligne
                      ancre="h-model-agents-delegues"
                      {...outils.porteVers("delegues")}
                      nom="Subagents"
                      valeur={valeurDe("h-model-agents-delegues", annonceSubagents(etatModele.parallele))}
                    />
                    <Ligne
                      ancre="h-model-modeles-de-repli"
                      {...outils.porteVers("repli")}
                      nom="Fallback models"
                      valeur={
                        valeurDe(
                          "h-model-modeles-de-repli",
                          etatModele.repli.length === 0
                            ? "None"
                            : `${etatModele.repli.length} model${etatModele.repli.length > 1 ? "s" : ""}`
                        )
                      }
                    />
                  </Liste>
                  {reel?.supplementModel}
                  </Pli>

                {/* ── Instructions ───────────────────────────────────── */}
                <Pli id="instructions" ancre="pli-hermes:instructions" titre="Instructions" valeur={valeurDe("pli-hermes:instructions", annonceInstructions(hermes.etat.instructions))}>
                  <ZoneTexte ancre="h-instructions-texte"
                    id="instructions-personnalisees"
                    libelle="Custom instructions"
                    lignes={4}
                    maximum={4000}
                    exemple="E.g. answer in English, short sentences, one idea per sentence"
                    texte={hermes.etat.instructions}
                    surTexte={(t) => {
                      hermes.changer({ instructions: t });
                      outils.salir("instructions");
                    }}
                    enAttente={outils.enAttente("instructions")}
                    message={confirmation}
                    surEnregistrer={() => outils.enregistrer(reel?.effetDe?.("instructions") ?? "session", "instructions")}
                  />
                  {reel?.noteInstructions && <p className="mt-2 text-[12.5px] text-muted-foreground">{reel.noteInstructions}</p>}
                  <Liste>
                    {masquee("h-instructions-personnalite-et-ton") ? null : (
                    <Ligne
                      ancre="h-instructions-personnalite-et-ton"
                      {...outils.porteVers("personnalite")}
                      nom="Personality & style"
                      valeur={annoncePersonnalite(hermes.etat.personnalite)}
                    />
                    )}
                    {masquee("h-instructions-regles-du-dossier") ? null : (
                    <Ligne
                      ancre="h-instructions-regles-du-dossier"
                      {...outils.porteVers("regles-dossier")}
                      nom="Project instructions"
                      valeur="2 rules files"
                    />
                    )}
                  </Liste>
                </Pli>

                {/* ── Memory & context ───────────────────────────────── */}
                <Pli id="memoire" ancre="pli-hermes:memoire" titre="Memory & context" valeur={valeurDe("pli-hermes:memoire", annonceMemoire(hermes.etat.memoire, etatModele.apprentissage, hermes.etat.compression, etatModele.seuil[0]))}>
                  <ZoneTexte ancre="h-memoire-texte"
                    id="memoire"
                    libelle="Memory"
                    lignes={3}
                    maximum={12000}
                    exemple="What Hermes remembers about you: tastes, projects, habits"
                    texte={hermes.etat.memoire}
                    surTexte={(t) => {
                      hermes.changer({ memoire: t });
                      outils.salir("memoire");
                    }}
                    enAttente={outils.enAttente("memoire")}
                    message={confirmation}
                    surEnregistrer={() => outils.enregistrer(reel?.effetDe?.("memoire") ?? "session", "memoire")}
                  />
                  {reel?.noteMemoire && <p className="mt-2 text-[12.5px] text-muted-foreground">{reel.noteMemoire}</p>}
                  <Liste>
                    <Ligne
                      ancre="h-memoire-apprentissage-automatique"
                      nom="Automatic learning"
                      commande={
                        <Switch
                          aria-label="Automatic learning"
                          checked={etatModele.apprentissage}
                          onCheckedChange={(v) => changerModele({ apprentissage: v })}
                        />
                      }
                    />
                    <Ligne
                      ancre="h-memoire-compression-automatique"
                      nom="Automatic compression"
                      commande={
                        <Switch
                          aria-label="Automatic compression"
                          checked={hermes.etat.compression}
                          onCheckedChange={(v) => hermes.changer({ compression: v })}
                        />
                      }
                    />
                    <Ligne
                      ancre="h-memoire-seuil-du-resume"
                      nom="Compression threshold"
                      commande={
                        <div className={classesDuSeuil(hermes.etat.compression)}>
                          <Slider
                            disabled={!hermes.etat.compression}
                            min={reel?.seuilBornes?.[0] ?? 0}
                            max={reel?.seuilBornes?.[1] ?? 100}
                            value={etatModele.seuil}
                            onValueChange={(v) => {
                              changerModele({ seuil: v });
                              outils.marquer("redemarrage", "seuil");
                            }}
                            aria-label="Compression threshold"
                          />
                          <span className="w-10 text-right tabular-nums">{etatModele.seuil[0]}%</span>
                        </div>
                      }
                    />
                  </Liste>
                </Pli>

                {/* ── Capabilities ───────────────────────────────────── */}
                <Pli
                  id="capabilities"
                  ancre="pli-hermes:capabilities"
                  titre="Capabilities"
                  valeur={valeurDe("pli-hermes:capabilities", annonceCapacites(hermes.etat))}
                >
<Liste>
  <Ligne
    ancre="h-capabilities-recherche-web"
    {...outils.porteVers("recherche-web")}
    nom="Web search"
    valeur={valeurDe("h-capabilities-recherche-web", annonceWeb(hermes.etat.web))}
  />
  <Ligne
    ancre="h-capabilities-analyse-d-images"
    {...outils.porteVers("acces-outils")}
    nom="Image analysis"
    valeur={valeurDe("h-capabilities-analyse-d-images", annonceOutil(hermes.etat.outils, "vision"))}
  />
  {/* Lien de secours : il ne paraît que quand l'ajout manque (DESIGN-EPURE §14). */}
  <Ligne
    ancre="h-capabilities-generation-d-images"
    nom="Image generation"
    valeur={valeurDe("h-capabilities-generation-d-images", "Missing key")}
    renvoi={reel?.sansRenvoi?.includes("h-capabilities-generation-d-images") ? undefined : outils.vers("Image generation", { entree: "providers" })}
  />
  <Ligne
    ancre="h-capabilities-navigateur"
    {...outils.porteVers("acces-outils")}
    nom="Browser"
    valeur={valeurDe("h-capabilities-navigateur", annonceOutil(hermes.etat.outils, "browser"))}
  />
  <Ligne
    ancre="h-capabilities-terminal-et-fichiers"
    {...outils.porteVers("terminal-fichiers")}
    nom="Terminal & files"
    valeur={valeurDe("h-capabilities-terminal-et-fichiers", annonceTerminal(hermes.etat.terminal))}
  />
  <Ligne
    ancre="h-capabilities-tool-access"
    {...outils.porteVers("acces-outils")}
    nom="Tool access"
    valeur={valeurDe("h-capabilities-tool-access", annonceAccesOutils(hermes.etat.outils))}
  />
</Liste>
                </Pli>

                {/* ── Permissions ────────────────────────────────────── */}
                <Pli
                  id="permissions"
                  ancre="pli-hermes:permissions"
                  titre="Permissions"
                  valeur={valeurDe("pli-hermes:permissions", etatModele.approbation === "demander" ? "Ask" : "Auto")}
                >
                  <Liste>
                    {lectureSeule("h-permissions-approbation-des-commandes") ? (
                    <Ligne
                      ancre="h-permissions-approbation-des-commandes"
                      nom="Command approval"
                      valeur={valeurDe("h-permissions-approbation-des-commandes", "…")}
                      sous={sousDe("h-permissions-approbation-des-commandes")}
                    />
                    ) : (
                    <Ligne
                      ancre="h-permissions-approbation-des-commandes"
                      nom="Command approval"
                      commande={
                        <ToggleGroup
                          type="single"
                          size="sm"
                          value={etatModele.approbation}
                          onValueChange={(v) => v && changerModele({ approbation: v })}
                          aria-label="Command approval"
                        >
                          <ToggleGroupItem value="demander">Ask</ToggleGroupItem>
                          <ToggleGroupItem value="auto">Auto</ToggleGroupItem>
                        </ToggleGroup>
                      }
                    />
                    )}
                    {masquee("h-permissions-demandes-d-approbation-dans-le-fil") ? null : (
                    <Ligne
                      ancre="h-permissions-demandes-d-approbation-dans-le-fil"
                      nom="Approval requests in the conversation"
                      commande={<Switch defaultChecked aria-label="Approval requests in the conversation" />}
                    />
                    )}
                    <Ligne
                      ancre="h-permissions-regles-et-blocs"
                      {...outils.porteVers("regles")}
                      nom="Rules & blocklist"
                      valeur={annonceRegles(hermes.etat.regles)}
                    />
                    <Ligne
                      ancre="h-permissions-points-de-retour"
                      {...outils.porteVers("checkpoints")}
                      nom="Checkpoints"
                      valeur={annoncePointsDeRetour(hermes.etat.pointsDeRetour)}
                    />
                    {masquee("h-permissions-connexions-enregistrees") ? null : (
                    <Ligne
                      ancre="h-permissions-connexions-enregistrees"
                      {...outils.porteVers("coffre")}
                      nom="Saved logins"
                      valeur="No credentials"
                    />
                    )}
                  </Liste>
                </Pli>

                {/* ── Privacy ───────────────────────────────────────── */}
                <Pli id="privacy" ancre="pli-hermes:privacy" titre="Privacy" valeur={valeurDe("pli-hermes:privacy", annonceViePrivee(hermes.etat.viePrivee))}>
                  <Liste>
                    <Ligne
                      ancre="h-vie-privee-donnees"
                      {...outils.porteVers("vie-privee-donnees")}
                      nom="Personal data"
                      valeur={annonceDonneesPerso(hermes.etat.viePrivee.donnees)}
                    />
                    <Ligne
                      ancre="h-vie-privee-metriques"
                      {...outils.porteVers("vie-privee-metriques")}
                      nom="Usage metrics"
                      valeur={annonceMetriques(hermes.etat.viePrivee.metriques)}
                    />
                    <Ligne
                      ancre="h-vie-privee-supervision"
                      {...outils.porteVers("vie-privee-supervision")}
                      nom="Monitoring"
                      valeur={annonceSupervision(hermes.etat.viePrivee.supervision)}
                    />
                    <Ligne
                      ancre="h-vie-privee-reseau"
                      {...outils.porteVers("vie-privee-reseau")}
                      nom="Local network"
                      valeur={annonceReseauLocal(hermes.etat.viePrivee.reseauLocal)}
                    />
                  </Liste>
                </Pli>

                {/* ── Limits ────────────────────────────────────────── */}
                <Pli id="limites" ancre="pli-hermes:limites" titre="Limits" valeur={valeurDe("pli-hermes:limites", annonceLimites(hermes.etat.limites))}>
                  <Liste>
                    <Ligne
                      ancre="h-limites-agent-runs"
                      {...outils.porteVers("limites-agent")}
                      nom="Agent runs"
                      valeur={annonceLimitesAgent(hermes.etat.limites.agent)}
                    />
                    <Ligne
                      ancre="h-limites-loop-guardrails"
                      {...outils.porteVers("limites-garde-fous")}
                      nom="Loop guardrails"
                      valeur={annonceGardeFous(hermes.etat.limites.gardeFous)}
                    />
                    <Ligne
                      ancre="h-limites-tool-output"
                      {...outils.porteVers("limites-sortie")}
                      nom="Tool output"
                      valeur={annonceSortie(hermes.etat.limites.sortie)}
                    />
                    <Ligne
                      ancre="h-limites-context-files"
                      {...outils.porteVers("limites-contexte")}
                      nom="Context files"
                      valeur={annonceContexte(hermes.etat.limites.contexte)}
                    />
                    <Ligne
                      ancre="h-limites-worktrees"
                      {...outils.porteVers("limites-worktrees")}
                      nom="Worktrees"
                      valeur={annonceWorktrees(hermes.etat.limites.worktrees)}
                    />
                  </Liste>
                </Pli>

                {/* ── Automation ─────────────────────────────────────── */}
                <Pli id="automation" ancre="pli-hermes:automation" titre="Automation" valeur={valeurDe("pli-hermes:automation", annonceAutomation(hermes.etat.taches, hermes.etat.rappels))}>
                  <Liste>
                    <Ligne
                      ancre="h-automation-taches-planifiees"
                      {...outils.porteVers("taches")}
                      nom="Scheduled jobs"
                      valeur={annonceTaches(hermes.etat.taches)}
                    />
                    {masquee("h-automation-objectifs-et-rappels") ? null : (
                    <Ligne
                      ancre="h-automation-objectifs-et-rappels"
                      {...outils.porteVers("objectifs")}
                      nom="Goals & reminders"
                      valeur={annonceObjectifs(hermes.etat.objectif, hermes.etat.rappels)}
                    />
                    )}
                    <Ligne
                      ancre="h-automation-fuseau-horaire"
                      nom="Time zone"
                      commande={
                        <Choix
                          valeur={etatModele.fuseau}
                          surChangement={(v) => {
                            changerModele({ fuseau: v });
                            outils.marquer("redemarrage", "fuseau");
                          }}
                          options={["System time zone", ...FUSEAUX_HORAIRES]}
                          libelle="Time zone"
                        />
                      }
                    />
                  </Liste>
                  {reel?.supplementAutomation}
                </Pli>

                {/* ── Quick commands ────────────────────────────────── */}
                {masquee("commandes") ? null : (
                <Pli id="commandes" ancre="pli-hermes:commandes" titre="Quick commands" valeur={annonceCommandes(hermes.etat.commandes)}>
                  <CommandesRapides outils={hermes} />
                </Pli>
                )}

                {/* ── Profiles ───────────────────────────────────────── */}
                <Pli id="profiles" ancre="pli-hermes:profiles" titre="Profiles" valeur={valeurDe("pli-hermes:profiles", annonceProfilActif(hermes.etat.profils))}>
                  <Liste>
                    <Ligne
                      ancre="h-profiles-autres-hermes"
                      {...outils.porteVers("autres-hermes")}
                      nom="Agent profiles"
                      valeur={annonceProfilActif(hermes.etat.profils)}
                    />
                    {masquee("h-profiles-emporter-ou-restaurer") ? null : (
                      <Ligne
                        ancre="h-profiles-emporter-ou-restaurer"
                        {...outils.porteVers("emporter")}
                        nom="Import & export"
                        valeur={valeurDe("h-profiles-emporter-ou-restaurer", annonceImport(hermes.etat.sessionsImportees))}
                      />
                    )}
                  </Liste>
                </Pli>

                {/* ── Engine ─────────────────────────────────────────── */}
                <Pli id="engine" ancre="pli-hermes:engine" titre="Engine" valeur={valeurDe("pli-hermes:engine", "Connected")}>
                  <Liste>
                    <Ligne ancre="h-engine-version-du-moteur" nom="Engine version" valeur={valeurDe("h-engine-version-du-moteur", hermes.etat.versions.installee)} />
                    <Ligne ancre="h-engine-mise-a-jour-du-moteur" {...outils.porteVers("maj-moteur")} nom="Engine update" valeur={valeurDe("h-engine-mise-a-jour-du-moteur", annonceMoteur(hermes.etat))} />
                    {masquee("h-engine-connexion-au-moteur") ? null : (
                    <Ligne
                      ancre="h-engine-connexion-au-moteur"
                      {...outils.porteVers("connexion")}
                      nom="Engine connection"
                      valeur={valeurDe("h-engine-connexion-au-moteur", hermes.etat.adresse)}
                    />
                    )}
                    {masquee("h-engine-etapes-du-moteur") ? null : (
                    <Ligne
                      ancre="h-engine-etapes-du-moteur"
                      {...outils.porteVers("etapes")}
                      nom="Engine steps"
                      valeur={valeurDe("h-engine-etapes-du-moteur", "3 steps")}
                    />
                    )}
                  </Liste>
                  </Pli>
              </Accordion>
    </>
  );
}
