"use client";

// Tools & extensions — la partielle réelle (lot 4c, 07 §2) : l'entrée « outils » de
// `src/app/parametres-apercu/donnees-outils.ts`, dessinée par la bibliothèque, alimentée par
// l'application. Les neuf clés du moteur (`CLES_OUTILS` : mcp.*, plugins.*, hooks_auto_accept)
// sont lues et écrites par `useReglagesCles` (hermes:cles / hermes:cle-set) ; les hooks réels et
// la liste des événements par `useHooksMoteur` (hermes:hooks, hermes:hook-ajouter, hermes:hook-retirer,
// valid_events du moteur) ; la liste des dépôts et serveurs ajoutés par `donnees.api` (useProviders :
// extensions:list, extensions:toggle|pin|check|update|remove, registry:install). L'aperçu fait foi
// pour le dessin : le 4e pli est un titre qui ouvre l'écran « Repositories & servers » ; l'écran
// « Event hooks » montre les événements du moteur ; le 4e lien « Voice » de l'aperçu n'a aucune
// source réelle (07 §2.4) et n'est pas dessiné.
import { useCallback, useMemo, useState } from "react";
import { CLES_OUTILS, type ExtensionView, type HookMoteur, type ValeurCle } from "@/lib/chat-types";
import { useHooksMoteur } from "@/hooks/use-hooks-moteur";
import { useReglagesCles } from "@/hooks/use-reglages-cles";
import { useToast } from "@/hooks/use-toast";
import type { EcranDonnee, ElementListe, EntreeDonnees, LigneEcran, PliDonnee, Valeur } from "@/app/parametres-apercu/donnees-types";
import { EcranCorps, PiedEcran } from "@/app/parametres-apercu/entrees";
import type { EtatReglages } from "@/app/parametres-apercu/etat-reglages";
import { ciblesDesEntrees } from "@/app/parametres-apercu/recherche-reglages";
import { ancresModifiees, ecartsDeLaPortee, regleursDesEntrees, remettreOrigine } from "@/app/parametres-apercu/ecarts-origine";
import type { EcranRendu, OutilsEntree } from "@/app/parametres-apercu/source";
import { useDonneesTransition } from "../transition/contexte";

/** La partielle : `Partial` du contrat de la bibliothèque, sans le menu (qui lui appartient). */
import type { SourcePartielle } from "../composer";
export type { SourcePartielle };

/** La clé de la liste « ajout » de l'écran « Repositories & servers » (celle de l'aperçu). */
const CLE_LISTE = "outils:ajouter:0:0:ajouts";
/** L'événement choisi dans l'écran « Event hooks » (rang 0 du groupe 0 de l'écran). */
const CLE_EVENEMENT = "outils:hooks-evenements:0:0";
/** La liste « ajout » des commandes de l'écran « Event hooks » (rang 1 du groupe 0). */
const CLE_HOOKS = "outils:hooks-evenements:0:1:ajouts";
/** L'événement réel au repos : celui que l'ancien bloc Hooks choisit (outils-hooks.tsx). */
const EVENEMENT_DEFAUT = "pre_tool_call";

/** Les ids d'écrans de fiche : `outils:fiche|<id de l'extension>` (le « | » ne vit pas dans un id). */
const PREFIXE_FICHE = "outils:fiche|";
const ficheId = (extensionId: string) => `${PREFIXE_FICHE}${extensionId}`;
const cleFiche = (extensionId: string, champ: "enabled") => `${PREFIXE_FICHE}${extensionId}|${champ}`;

/** Le champ d'une clé de fiche, ou `null` si la clé n'en est pas une. */
function champFiche(cle: string): { id: string; champ: string } | null {
  if (!cle.startsWith(PREFIXE_FICHE)) return null;
  const reste = cle.slice(PREFIXE_FICHE.length);
  const barre = reste.lastIndexOf("|");
  if (barre <= 0) return null;
  return { id: reste.slice(0, barre), champ: reste.slice(barre + 1) };
}

const estCleMoteur = (cle: string) => (CLES_OUTILS as readonly string[]).includes(cle);

/** « N tools added » (outils-annonces.ts) : rien quand la liste est vide. */
const annonceAjouts = (n: number, mot: string): string | undefined =>
  n === 0 ? undefined : `${n} ${mot}${n > 1 ? "s" : ""} added`;

/** Le nom d'une extension à l'écran : son nom, sinon sa source, sinon son id. */
const nomExtension = (e: ExtensionView) => e.name || e.source || e.id;

/** Le titre de la fiche : « Repository » ou « Server », comme l'aperçu. */
const titreFiche = (e: ExtensionView) => (e.kind === "repo" ? "Repository" : "Server");

/** Une extension telle que la ligne « ajout » la montre : son nom, son état réel, sa fiche. */
function elementExtension(e: ExtensionView): ElementListe {
  const etat = e.updateAvailable ? "Update available" : e.enabled ? "Added" : "Disabled";
  return { nom: nomExtension(e), etat, ecran: ficheId(e.id) };
}

export function useSourceOutils(): SourcePartielle {
  const donnees = useDonneesTransition();
  const api = donnees.api;
  const reglages = useReglagesCles();
  const hooks = useHooksMoteur();
  const { toast } = useToast();
  const [ui, setUi] = useState<Record<string, Valeur>>({});

  const evenement = typeof ui[CLE_EVENEMENT] === "string" ? (ui[CLE_EVENEMENT] as string) : EVENEMENT_DEFAUT;

  // ── Les gestes réels des extensions (use-providers → socket) ───────────────
  const echec = useCallback(
    (titre: string, description: string) => toast({ title: titre, description, variant: "destructive" }),
    [toast]
  );

  const installer = useCallback(
    async (source: string) => {
      const nom = source.trim();
      if (!nom) return;
      const res = await api.installAnything(nom);
      // res === null : le service n'a pas acquitté (chien de garde 8 s) — jamais un succès supposé.
      if (res === null) {
        echec("Add failed", "The service didn't respond (8 s) — the install may not have finished, try again once the connection is back.");
        return;
      }
      if (res.error) {
        echec("Add failed", res.error);
        return;
      }
      api.refresh();
      if (res.what === "repo" && res.extension) {
        toast({ title: `${res.extension.name} installed`, description: `Repository ${res.extension.source} — takes effect on the next restart.` });
      } else if (res.what === "mcp") {
        toast({ title: "Server added", description: "Enabled on the next restart — current sessions will be notified." });
      } else if (res.what === "provider" && res.provider) {
        toast({
          title: `${res.provider.name} added`,
          description:
            res.provider.kind === "service"
              ? "Its screen is waiting in \"Providers\" — add its API key there, if the service asks for one."
              : "Its screen is waiting in \"Providers\" — add its key there.",
        });
      }
    },
    [api, echec, toast]
  );

  const surActiver = useCallback(
    async (id: string, actif: boolean) => {
      const res = await api.toggleExtension(id, actif);
      api.refresh();
      if (res === null || res.error) {
        echec("Setting not saved", res === null ? "The service didn't respond (8 s)." : (res.error ?? "The service refused the change."));
      }
    },
    [api, echec]
  );

  const surPin = useCallback(
    async (id: string) => {
      const res = await api.pinExtension(id, true);
      api.refresh();
      if (res === null || res.error) {
        echec("Pin failed", res === null ? "The service didn't respond (8 s)." : (res.error ?? "The service refused the pin."));
        return;
      }
      toast({ title: "Pinned", description: "This version is now the one kept." });
    },
    [api, echec, toast]
  );

  const surCheck = useCallback(
    async (id: string) => {
      const res = await api.checkExtension(id);
      api.refresh();
      if (res === null || res.error) {
        echec("Check failed", res === null ? "The service didn't respond (8 s)." : (res.error ?? "The service refused the check."));
        return;
      }
      const dispo = res.extension?.updateAvailable;
      toast({
        title: dispo ? "Update available" : "Nothing to report",
        description: dispo ? `Version ${dispo} is available for this repository.` : "This repository is up to date.",
      });
    },
    [api, echec, toast]
  );

  const surRetirer = useCallback(
    async (id: string) => {
      const res = await api.removeExtension(id);
      api.refresh();
      if (res === null || res.error || res.ok !== true) {
        echec("Remove failed", res === null ? "The service didn't respond (8 s)." : (res.error ?? "The service refused the removal."));
        return;
      }
      toast({ title: "Removed", description: "No longer loaded on the next restart. This can't be undone." });
    },
    [api, echec, toast]
  );

  /** Ajoute une commande à l'événement choisi chez le moteur (use-hooks-moteur). */
  const ajouterCommande = useCallback(
    async (commande: string) => {
      const texte = commande.trim();
      if (!texte) return;
      await hooks.ajouter(evenement, texte);
    },
    [hooks, evenement]
  );

  // ── L'entrée et ses écrans, bâtis depuis le modèle de l'aperçu ────────────
  const entrees = useMemo<EntreeDonnees[]>(() => {
    const extensions = api.extensions;
    const lus = hooks.etat;
    const listeHooks: HookMoteur[] = lus?.hooks ?? [];
    const evenements = lus?.evenements ?? [];
    const hooksChoisis = listeHooks.filter((h) => h.evenement === evenement);

    const ecranAjouter: EcranDonnee = {
      id: "outils:ajouter",
      titre: "Repositories & servers",
      groupes: [
        {
          lignes: [
            {
              kind: "ajout",
              nom: "Add",
              placement: "A name (tavily) or an address (GitHub repository, https)",
              libelle: "Add",
              etat: "Added",
              vide: extensions.length === 0 ? "No repository or server yet — paste an address in the field above." : undefined,
              elements: extensions.map(elementExtension),
              ecrit: true,
              attend: "redemarrage",
            },
          ],
        },
      ],
    };

    const ecranHooks: EcranDonnee = {
      id: "outils:hooks-evenements",
      titre: "Event hooks",
      note: "A hook runs each time its event fires. The first run of a new command asks for consent.",
      groupes: [
        {
          lignes: [
            {
              kind: "choix",
              nom: "Event",
              cle: CLE_EVENEMENT,
              valeur: evenement,
              options: evenements,
            },
            {
              kind: "ajout",
              nom: "Command",
              placement: "A shell command",
              libelle: "Add",
              etat: "Asks before the first run",
              vide: lus === null ? undefined : hooksChoisis.length === 0 ? "No hook yet." : undefined,
              elements: hooksChoisis.map((h): ElementListe => ({
                nom: h.commande,
                etat: h.approuve ? "Approved" : "Asks before the first run",
              })),
              ecrit: true,
            },
          ],
        },
      ],
    };

    const fiches: EcranDonnee[] = extensions.map((e) => {
      const depot = e.kind === "repo";
      const lignes: LigneEcran[] = [
        {
          kind: "interrupteur",
          nom: "Enabled",
          cle: cleFiche(e.id, "enabled"),
          valeur: e.enabled,
          attend: "redemarrage",
          ecrit: true,
        },
      ];
      if (depot) {
        lignes.push(
          {
            kind: "bouton",
            nom: "Pin to this version",
            libelle: "Pin",
            ecrit: true,
            action: () => void surPin(e.id),
          },
          {
            kind: "bouton",
            nom: "Check",
            libelle: "Check",
            note: "\"Check\" pulls the latest repository changes.",
            ecrit: true,
            action: () => void surCheck(e.id),
          }
        );
      }
      return {
        id: ficheId(e.id),
        titre: titreFiche(e),
        groupes: [{ lignes }],
        pied: [
          {
            libelle: "Remove",
            variante: "contour",
            ecrit: true,
            action: () => void surRetirer(e.id),
          },
        ],
      };
    });

    const plis: PliDonnee[] = [
      {
        // Ce que Hermes sait faire, comme dans le panneau réel — en liens (choix de
        // l'utilisatrice, 24/12). Le 4e lien de l'aperçu (« Voice ») n'a pas de source réelle
        // (07 §2.4) : l'application n'en dessine que trois.
        id: "outils:capacites",
        titre: "What Hermes can do",
        valeur: "3 links",
        entete: true,
        groupes: [
          {
            lignes: [
              { kind: "renvoi" as const, nom: "Web search", cible: "Hermes › Web search", entree: "hermes", ancre: "h-recherche-web-interrupteur" },
              { kind: "renvoi" as const, nom: "Image analysis", cible: "Hermes › Tool access", entree: "hermes", ancre: "h-acces-outils-vision" },
              { kind: "renvoi" as const, nom: "Skills", cible: "Skills", entree: "skills" },
            ],
          },
        ],
      },
      {
        // Un titre qui ouvre l'écran des dépôts et serveurs (choix de l'utilisatrice, 24/12) :
        // la valeur ne s'écrit qu'après le geste.
        id: "outils:depots",
        titre: "Add a repository or server",
        valeur: () => annonceAjouts(extensions.length, "tool"),
        ecran: "outils:ajouter",
        groupes: [],
      },
      {
        // Les clés du moteur, à leur défaut ; l'alias est le nom de l'aperçu — la loupe les cherche.
        id: "outils:mcp",
        titre: "MCP servers",
        valeur: "2 settings",
        avance: true,
        groupes: [
          {
            note: "When a conversation opens, Hermes looks for the servers added above: how long it waits for them on the first turn, and how many it connects at once (0 = unlimited). Applies to new conversations.",
            lignes: [
              {
                kind: "compteur" as const,
                nom: "First-turn wait for servers (s)",
                cle: "mcp_discovery_timeout",
                valeur: 1.5,
                min: 0,
                max: 60,
                pas: 0.5,
                attend: "conversation" as const,
                ecrit: true,
                alias: ["mcp_discovery_timeout"],
              },
              {
                kind: "compteur" as const,
                nom: "Servers connected at once (0 = unlimited)",
                cle: "mcp.discovery_concurrency",
                valeur: 4,
                min: 0,
                max: 32,
                attend: "conversation" as const,
                ecrit: true,
                alias: ["discovery_concurrency"],
              },
            ],
          },
        ],
      },
      {
        id: "outils:plugins",
        titre: "Plugins",
        valeur: "6 settings",
        avance: true,
        groupes: [
          {
            note: "Plugins extend Hermes with tools of their own. These lines are read when Hermes starts: they take effect after it restarts. The two timeouts apply at once.",
            lignes: [
              {
                kind: "compteur" as const,
                nom: "Update check every (hours, 0 = off)",
                cle: "plugins.auto_update_check_hours",
                valeur: 24,
                min: 0,
                max: 168,
                attend: "redemarrage" as const,
                ecrit: true,
                alias: ["auto_update_check_hours"],
              },
              {
                kind: "interrupteur" as const,
                nom: "Apply updates without asking",
                cle: "plugins.auto_apply",
                valeur: false,
                attend: "redemarrage" as const,
                ecrit: true,
                alias: ["auto_apply"],
              },
              {
                kind: "choix" as const,
                nom: "Third-party plugins run",
                cle: "plugins.isolation",
                valeur: "in_process",
                options: [
                  { valeur: "in_process", libelle: "In the engine process" },
                  { valeur: "host", libelle: "In a separate host" },
                ],
                attend: "redemarrage" as const,
                ecrit: true,
                alias: ["isolation", "in_process", "host"],
              },
              {
                kind: "compteur" as const,
                nom: "Clone timeout (s)",
                cle: "plugins.clone_timeout_seconds",
                valeur: 300,
                min: 10,
                max: 3600,
                ecrit: true,
                alias: ["clone_timeout_seconds"],
              },
              {
                kind: "compteur" as const,
                nom: "Load timeout (s, 0 = none)",
                cle: "plugins.load_timeout_seconds",
                valeur: 10,
                min: 0,
                max: 600,
                attend: "redemarrage" as const,
                ecrit: true,
                alias: ["load_timeout_seconds"],
              },
              {
                kind: "compteur" as const,
                nom: "Plugin hook timeout (s, 0 = none)",
                cle: "plugins.hook_callback_timeout",
                valeur: 30,
                min: 0,
                max: 600,
                attend: "session" as const,
                ecrit: true,
                alias: ["hook_callback_timeout"],
              },
            ],
          },
        ],
      },
      {
        id: "outils:hooks",
        titre: "Hooks",
        valeur: "1 setting",
        avance: true,
        groupes: [
          {
            lignes: [
              {
                kind: "interrupteur" as const,
                nom: "Accept new hook commands without asking",
                cle: "hooks_auto_accept",
                valeur: false,
                ecrit: true,
                alias: ["hooks_auto_accept"],
              },
              {
                kind: "porte" as const,
                nom: "Event hooks",
                valeur: () => annonceAjouts(listeHooks.length, "hook"),
                ecran: "outils:hooks-evenements",
              },
            ],
          },
        ],
      },
    ];

    return [
      {
        id: "outils",
        titre: "Tools & extensions",
        plat: true,
        plis,
        ecrans: [ecranAjouter, ecranHooks, ...fiches],
        ecransNonDessines: {},
      },
    ];
  }, [api.extensions, evenement, hooks.etat, surPin, surCheck, surRetirer]);

  const cherchables = useMemo(() => ciblesDesEntrees(entrees), [entrees]);
  const regleurs = useMemo(() => regleursDesEntrees(entrees), [entrees]);
  const titres = useMemo(() => {
    const plis = new Map<string, string>();
    const ecrans = new Map<string, string>();
    for (const entree of entrees) {
      for (const pli of entree.plis) plis.set(pli.id, pli.titre);
      for (const ecran of entree.ecrans) ecrans.set(ecran.id, ecran.titre);
    }
    return { plis, ecrans };
  }, [entrees]);

  // ── L'état plat réel : les clés du moteur + les clés de vue de nos écrans ──
  const lire = useCallback(
    (cle: string): Valeur | undefined => {
      if (Object.prototype.hasOwnProperty.call(ui, cle)) return ui[cle];
      const fiche = champFiche(cle);
      if (fiche) {
        const ext = api.extensions.find((e) => e.id === fiche.id);
        if (!ext) return undefined;
        return fiche.champ === "enabled" ? ext.enabled : undefined;
      }
      if (cle === CLE_EVENEMENT) return evenement;
      if (estCleMoteur(cle)) {
        const lue: ValeurCle | undefined = reglages.valeurs[cle];
        if (typeof lue === "string" || typeof lue === "number" || typeof lue === "boolean") return lue;
        if (Array.isArray(lue)) return lue.filter((v): v is string => typeof v === "string");
      }
      return undefined;
    },
    [ui, api.extensions, evenement, reglages.valeurs]
  );

  const changer = useCallback(
    (cle: string, valeur: Valeur) => {
      const fiche = champFiche(cle);
      if (fiche) {
        if (fiche.champ === "enabled") void surActiver(fiche.id, valeur === true);
        return;
      }
      if (cle === CLE_EVENEMENT) {
        if (typeof valeur === "string") setUi((u) => ({ ...u, [cle]: valeur }));
        return;
      }
      if (cle === CLE_LISTE) {
        const noms = Array.isArray(valeur) ? valeur.filter((n): n is string => typeof n === "string") : [];
        const saisi = noms[noms.length - 1];
        if (saisi) void installer(saisi);
        return;
      }
      if (cle === CLE_HOOKS) {
        const noms = Array.isArray(valeur) ? valeur.filter((n): n is string => typeof n === "string") : [];
        const saisi = noms[noms.length - 1];
        if (saisi) void ajouterCommande(saisi);
        return;
      }
      if (estCleMoteur(cle)) {
        void reglages.ecrireCle(cle, valeur as ValeurCle);
        return;
      }
      // Les marques des commandes (`<clé>:fait`) et toute clé de vue restent dans l'état local.
      setUi((u) => ({ ...u, [cle]: valeur }));
    },
    [installer, ajouterCommande, reglages, surActiver]
  );

  const etat = useMemo<EtatReglages>(() => ({ lire, changer }), [lire, changer]);

  // ── Les écrans réels : les lignes et le pied de la bibliothèque ────────────
  const ecranDe = useCallback(
    (id: string, outils: OutilsEntree): EcranRendu | undefined => {
      const ecran = entrees[0].ecrans.find((e) => e.id === id);
      if (!ecran) {
        if (id.startsWith(PREFIXE_FICHE)) {
          const absent: EcranDonnee = {
            id,
            titre: "Repository or server",
            note: "No longer in the list — it was removed or the list changed.",
            groupes: [],
          };
          return { titre: absent.titre, corps: <EcranCorps ecran={absent} {...outils} /> };
        }
        return undefined;
      }
      return {
        titre: ecran.titre,
        corps: (
          <>
            <div className="max-w-[760px] [&>*:first-child]:mt-0">
              <EcranCorps ecran={ecran} {...outils} />
              <PiedEcran ecran={ecran} {...outils} />
            </div>
          </>
        ),
      };
    },
    [entrees]
  );

  return {
    entrees,
    etat,
    cherchables,
    titreDeEntree: (id) => (id === "outils" ? "Tools & extensions" : ""),
    titreDePli: (id) => titres.plis.get(id),
    titreDeEcran: (id) => titres.ecrans.get(id) ?? (id.startsWith(PREFIXE_FICHE) ? "Repository or server" : undefined),
    alerteDe: (id) => id === "outils" && api.extensions.some((e) => Boolean(e.updateAvailable)),
    moteurEteint: (id) => id === "outils" && !donnees.engineGateway,
    moteurArrete: !donnees.engineGateway,
    ecranDe: ecranDe as NonNullable<SourcePartielle["ecranDe"]>,
    ecarts: (entree, ecran) => ecartsDeLaPortee(cherchables, ancresModifiees(regleurs, etat, []), entree, ecran),
    remettreOrigine: (ecarts) => remettreOrigine(ecarts, regleurs, etat, { entree: "", remettre: () => undefined }),
  };
}
