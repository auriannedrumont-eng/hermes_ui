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
import type { OutilsEntree } from "./source";
import { expertsModifiesDe, nbModifies, type EtatModele, type MajModele, type ListesHermes } from "./ecrans-hermes-modele";
import { CommandesRapides, type OutilsEcran } from "./ecrans-hermes";
import { ANCRE_TITRE_ENTREE } from "./recherche-reglages";
import { annonceTaches, annonceCommandes, annoncePointsDeRetour, annonceObjectifs, annonceAutomation, annonceCapacites, annonceWeb, annonceAccesOutils, annonceOutil, annonceTerminal, annonceLimitesAgent, annonceGardeFous, annonceSortie, annonceContexte, annonceWorktrees, annonceLimites, annonceDonneesPerso, annonceMetriques, annonceSupervision, annonceReseauLocal, annonceViePrivee, annonceRegles, annoncePersonnalite, annonceInstructions, annonceMemoire, annonceProfilActif, annonceImport, annonceMoteur, annonceExperts, annonceSubagents } from "./etat-hermes";
import { FUSEAUX_HORAIRES } from "./fuseaux-horaires";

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
}) {
  const expertsModifies = expertsModifiesDe(etatModele);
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
                <Pli id="model" ancre="pli-hermes:model" titre="Model" valeur={etatModele.modele}>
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
                    <Ligne
                      ancre="h-model-parametres-experts"
                      {...outils.porteVers("experts")}
                      nom="Advanced parameters"
                      valeur={annonceExperts(nbModifies(expertsModifies))}
                    />
                    <Ligne
                      ancre="h-model-modeles-auxiliaires"
                      {...outils.porteVers("auxiliaires")}
                      nom="Auxiliary models"
                      valeur="5 tasks"
                    />
                    <Ligne
                      ancre="h-model-agents-delegues"
                      {...outils.porteVers("delegues")}
                      nom="Subagents"
                      valeur={annonceSubagents(etatModele.parallele)}
                    />
                    <Ligne
                      ancre="h-model-modeles-de-repli"
                      {...outils.porteVers("repli")}
                      nom="Fallback models"
                      valeur={
                        etatModele.repli.length === 0
                          ? "None"
                          : `${etatModele.repli.length} model${etatModele.repli.length > 1 ? "s" : ""}`
                      }
                    />
                  </Liste>
                  </Pli>

                {/* ── Instructions ───────────────────────────────────── */}
                <Pli id="instructions" ancre="pli-hermes:instructions" titre="Instructions" valeur={annonceInstructions(hermes.etat.instructions)}>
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
                    surEnregistrer={() => outils.enregistrer("session", "instructions")}
                  />
                  <Liste>
                    <Ligne
                      ancre="h-instructions-personnalite-et-ton"
                      {...outils.porteVers("personnalite")}
                      nom="Personality & style"
                      valeur={annoncePersonnalite(hermes.etat.personnalite)}
                    />
                    <Ligne
                      ancre="h-instructions-regles-du-dossier"
                      {...outils.porteVers("regles-dossier")}
                      nom="Project instructions"
                      valeur="2 rules files"
                    />
                  </Liste>
                </Pli>

                {/* ── Memory & context ───────────────────────────────── */}
                <Pli id="memoire" ancre="pli-hermes:memoire" titre="Memory & context" valeur={annonceMemoire(hermes.etat.memoire, etatModele.apprentissage, hermes.etat.compression, etatModele.seuil[0])}>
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
                    surEnregistrer={() => outils.enregistrer("session", "memoire")}
                  />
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
                  valeur={annonceCapacites(hermes.etat)}
                >
<Liste>
  <Ligne
    ancre="h-capabilities-recherche-web"
    {...outils.porteVers("recherche-web")}
    nom="Web search"
    valeur={annonceWeb(hermes.etat.web)}
  />
  <Ligne
    ancre="h-capabilities-analyse-d-images"
    {...outils.porteVers("acces-outils")}
    nom="Image analysis"
    valeur={annonceOutil(hermes.etat.outils, "vision")}
  />
  {/* Lien de secours : il ne paraît que quand l'ajout manque (DESIGN-EPURE §14). */}
  <Ligne
    ancre="h-capabilities-generation-d-images"
    nom="Image generation"
    valeur="Missing key"
    renvoi={outils.vers("Image generation", { entree: "providers" })}
  />
  <Ligne
    ancre="h-capabilities-navigateur"
    {...outils.porteVers("acces-outils")}
    nom="Browser"
    valeur={annonceOutil(hermes.etat.outils, "browser")}
  />
  <Ligne
    ancre="h-capabilities-terminal-et-fichiers"
    {...outils.porteVers("terminal-fichiers")}
    nom="Terminal & files"
    valeur={annonceTerminal(hermes.etat.terminal)}
  />
  <Ligne
    ancre="h-capabilities-tool-access"
    {...outils.porteVers("acces-outils")}
    nom="Tool access"
    valeur={annonceAccesOutils(hermes.etat.outils)}
  />
</Liste>
                </Pli>

                {/* ── Permissions ────────────────────────────────────── */}
                <Pli
                  id="permissions"
                  ancre="pli-hermes:permissions"
                  titre="Permissions"
                  valeur={etatModele.approbation === "demander" ? "Ask" : "Auto"}
                >
                  <Liste>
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
                    <Ligne
                      ancre="h-permissions-demandes-d-approbation-dans-le-fil"
                      nom="Approval requests in the conversation"
                      commande={<Switch defaultChecked aria-label="Approval requests in the conversation" />}
                    />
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
                    <Ligne
                      ancre="h-permissions-connexions-enregistrees"
                      {...outils.porteVers("coffre")}
                      nom="Saved logins"
                      valeur="No credentials"
                    />
                  </Liste>
                </Pli>

                {/* ── Privacy ───────────────────────────────────────── */}
                <Pli id="privacy" ancre="pli-hermes:privacy" titre="Privacy" valeur={annonceViePrivee(hermes.etat.viePrivee)}>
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
                <Pli id="limites" ancre="pli-hermes:limites" titre="Limits" valeur={annonceLimites(hermes.etat.limites)}>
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
                <Pli id="automation" ancre="pli-hermes:automation" titre="Automation" valeur={annonceAutomation(hermes.etat.taches, hermes.etat.rappels)}>
                  <Liste>
                    <Ligne
                      ancre="h-automation-taches-planifiees"
                      {...outils.porteVers("taches")}
                      nom="Scheduled jobs"
                      valeur={annonceTaches(hermes.etat.taches)}
                    />
                    <Ligne
                      ancre="h-automation-objectifs-et-rappels"
                      {...outils.porteVers("objectifs")}
                      nom="Goals & reminders"
                      valeur={annonceObjectifs(hermes.etat.objectif, hermes.etat.rappels)}
                    />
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
                </Pli>

                {/* ── Quick commands ────────────────────────────────── */}
                <Pli id="commandes" ancre="pli-hermes:commandes" titre="Quick commands" valeur={annonceCommandes(hermes.etat.commandes)}>
                  <CommandesRapides outils={hermes} />
                </Pli>

                {/* ── Profiles ───────────────────────────────────────── */}
                <Pli id="profiles" ancre="pli-hermes:profiles" titre="Profiles" valeur={annonceProfilActif(hermes.etat.profils)}>
                  <Liste>
                    <Ligne
                      ancre="h-profiles-autres-hermes"
                      {...outils.porteVers("autres-hermes")}
                      nom="Agent profiles"
                      valeur={annonceProfilActif(hermes.etat.profils)}
                    />
                    <Ligne
                      ancre="h-profiles-emporter-ou-restaurer"
                      {...outils.porteVers("emporter")}
                      nom="Import & export"
                      valeur={annonceImport(hermes.etat.sessionsImportees)}
                    />
                  </Liste>
                </Pli>

                {/* ── Engine ─────────────────────────────────────────── */}
                <Pli id="engine" ancre="pli-hermes:engine" titre="Engine" valeur="Connected">
                  <Liste>
                    <Ligne ancre="h-engine-version-du-moteur" nom="Engine version" valeur={hermes.etat.versions.installee} />
                    <Ligne ancre="h-engine-mise-a-jour-du-moteur" {...outils.porteVers("maj-moteur")} nom="Engine update" valeur={annonceMoteur(hermes.etat)} />
                    <Ligne
                      ancre="h-engine-connexion-au-moteur"
                      {...outils.porteVers("connexion")}
                      nom="Engine connection"
                      valeur={hermes.etat.adresse}
                    />
                    <Ligne
                      ancre="h-engine-etapes-du-moteur"
                      {...outils.porteVers("etapes")}
                      nom="Engine steps"
                      valeur="3 steps"
                    />
                  </Liste>
                  </Pli>
              </Accordion>
    </>
  );
}
