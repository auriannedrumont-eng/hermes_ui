"use client";

// La grille de PROVIDERS réelle (lot 4b) : le dessin de l'aperçu (explorateur-providers.tsx),
// monté par le panneau réel sur une source qui lit le moteur — fournisseurs, clés, adresses,
// stratégies, ajouts (`providers:*`, `registry:install`), chats du web (`webchat:status`,
// `webchat:open`, `webchat:close`, `settings:*`) et comptes (`comptes:*`), 07 §1.4.
// L'écran ne change pas : seule la source change. Chaque geste rend la note que le `dire`
// de la grille envoie à `confirmer`, tout de suite ou quand le service a répondu.
import { useMemo, useState } from "react";
import { useComptes, type ComptesApi } from "@/hooks/use-comptes";
import { useProviders, type EngineHandoff, type ProvidersApi } from "@/hooks/use-providers";
import { useWebchat, WEBCHAT_DEFAUT, type WebchatApi, type WebchatSettings } from "@/hooks/use-webchat";
import type {
  CompteHote,
  EtatCompte as EtatHote,
  KeyStatus,
  ProviderCatalogEntry,
  ProviderKeyView,
  ProviderView,
} from "@/lib/chat-types";
import {
  etatChat,
  etatDuCompte,
  etatNavigateur,
  etatProvider,
  motsDeLaCle,
  SILENT_SERVICE,
} from "@/components/settings/providers-objets";
import {
  FAMILLES,
  ID_NAVIGATEUR,
  idCompte,
  pluriel,
  SOURCE_PROVIDERS,
  type ChatDonnees,
  type CleFournisseur,
  type ConnecteurDonnees,
  type EntreeCatalogue,
  type EtatCle,
  type FournisseurDonnees,
  type ObjetDonnees,
  type ObjetVu,
  type Pilotes,
  type ServiceDonnees,
  type Strategie,
} from "@/app/parametres-apercu/donnees-providers";
import type { Compte, EtatCompte } from "@/app/parametres-apercu/donnees-comptes";
import type { EtatEcran } from "@/app/parametres-apercu/donnees-ajouts";
import { GrilleProviders, type Ajout, type SourceProviders } from "@/app/parametres-apercu/explorateur-providers";
import type { OutilsGrille } from "@/app/parametres-apercu/explorateur-skills";
import { useEtatSource } from "./etat-source";

// ── États : clé, compte, écran ─────────────────────────────────────────────────

/** L'état d'une clé du service dans le vocabulaire de l'aperçu. */
const ETAT_CLE: Record<KeyStatus, EtatCle> = {
  ok: "ok",
  error: "erreur",
  exhausted: "epuisee",
  untested: "a-tester",
};

/** L'état d'une clé en deux mots, pour une tuile dont elle est la cause. */
function brefDe(cle: ProviderKeyView): string {
  if (cle.status === "ok") return "Accepted";
  if (cle.status === "error") return "Key rejected";
  if (cle.status === "exhausted") return "Quota exhausted";
  return "Untested";
}

/** Un compte du moteur dans la forme de l'aperçu : `CompteHote` et `EtatCompte` (chat-protocol). */
const ETAT_COMPTE: Record<EtatHote, EtatCompte> = {
  active: "actif",
  pending: "en-attente",
  failed: "a-reconnecter",
  expired: "a-reconnecter",
  revoked: "revoque",
  inactive: "inactif",
};

/** L'état d'écran de la grille : l'erreur d'abord, puis le moteur éteint, la lecture, le vide. */
function ecranDeProviders(api: ProvidersApi, moteurEteint: boolean): EtatEcran {
  if (api.providersError) return "erreur";
  if (moteurEteint) return "moteur-eteint";
  if (!api.providersLoaded) return "chargement";
  return api.providers.length === 0 ? "vide" : "normal";
}

// ── Le catalogue réel : nom canonique et défaut d'adresse ─────────────────────

/** L'entrée du catalogue du service pour ce nom — la comparaison ignore la casse. */
function entreeDuCatalogue(catalogue: ProviderCatalogEntry[], nom: string): ProviderCatalogEntry | undefined {
  const cible = nom.trim().toLowerCase();
  return catalogue.find((entree) => entree.name.toLowerCase() === cible);
}

/** Deux adresses pour la même base : sans slash final, sans souci de casse. */
const memeBase = (a: string, b: string) =>
  a.trim().replace(/\/+$/, "").toLowerCase() === b.trim().replace(/\/+$/, "").toLowerCase();

/** Le nom et l'adresse que le service reçoit pour le fournisseur choisi dans l'aperçu : le nom
 *  canonique du catalogue réel s'il le connaît, son adresse sinon (un fournisseur personnalisé) ;
 *  l'adresse n'est envoyée que si elle a été changée — l'adresse d'exemple collée telle quelle
 *  laisse le canon du service. */
function formeReelle(
  catalogue: ProviderCatalogEntry[],
  entree: EntreeCatalogue | undefined,
  adresse: string
): { nom: string; baseUrl?: string; keyless: boolean } {
  const a = adresse.trim();
  const connue = entree
    ? (entreeDuCatalogue(catalogue, entree.nom) ??
      (entree.adresse
        ? catalogue.find((c) => c.defaultBaseUrl !== null && memeBase(c.defaultBaseUrl, entree.adresse))
        : undefined))
    : a
      ? catalogue.find((c) => c.defaultBaseUrl !== null && memeBase(c.defaultBaseUrl, a))
      : undefined;
  if (connue) {
    const defaut = connue.defaultBaseUrl ?? "";
    const inchangee = entree ? !a || memeBase(a, entree.adresse) : false;
    return {
      nom: connue.name,
      baseUrl: !a || inchangee || memeBase(a, defaut) ? undefined : a,
      keyless: connue.keyless,
    };
  }
  const nom = entree?.adresse ? entree.adresse : a;
  return { nom, baseUrl: nom, keyless: false };
}

// ── Les pilotes du navigateur de pilotage ─────────────────────────────────────

const CHAMP_PILOTE: Record<keyof Pilotes, keyof WebchatSettings> = {
  port: "fork.webchat.port",
  plafond: "fork.webchat.timeoutS",
  veilleur: "fork.webchat.idleMin",
  dossier: "fork.webchat.outDir",
  chemin: "fork.webchat.browserPath",
};

/** Les pilotes enregistrés, dans la forme de la fiche — les défauts sont ceux du service. */
function pilotesDe(webchat: WebchatApi): Pilotes {
  const s = webchat.settings;
  return {
    port: String(s["fork.webchat.port"] ?? WEBCHAT_DEFAUT.port),
    plafond: String(s["fork.webchat.timeoutS"] ?? WEBCHAT_DEFAUT.timeoutS),
    veilleur: String(s["fork.webchat.idleMin"] ?? WEBCHAT_DEFAUT.idleMin),
    dossier: String(s["fork.webchat.outDir"] ?? ""),
    chemin: String(s["fork.webchat.browserPath"] ?? ""),
  };
}

/** Le brouillon des pilotes : seuls les champs changés depuis leur valeur enregistrée. */
function brouillonPilotesDe(webchat: WebchatApi): Partial<Pilotes> {
  const enregistres = pilotesDe(webchat);
  const brouillon: Partial<Pilotes> = {};
  (Object.keys(CHAMP_PILOTE) as (keyof Pilotes)[]).forEach((cle) => {
    const brut = webchat.drafts[CHAMP_PILOTE[cle]];
    if (brut === undefined || brut === null) return;
    if (String(brut) !== enregistres[cle]) brouillon[cle] = String(brut);
  });
  return brouillon;
}

/** Ouvre le lien d'autorisation rendu par le moteur — le lien du portail, jamais un secret. */
function ouvrirLien(url: string | null | undefined) {
  if (!url || typeof window === "undefined") return;
  window.open(url, "_blank", "noopener");
}

// ── Le mot d'un ajout de clé (celui de la fiche réelle) ───────────────────────

type AjoutCle = { key?: ProviderKeyView; engine?: EngineHandoff; error?: string };

/** Ce que dit l'ajout d'une clé : le moteur est seul à servir un modèle — le compte-rendu dit
 *  ce qu'il a reçu, jamais « c'est fait » à tort. */
function motDeLAjout(res: AjoutCle, etiquette: string, verbe: "Test" | "Check", remplace: boolean): string {
  if (remplace) return "Key replaced in the engine.";
  const moteur = res.engine;
  if (moteur?.ok && moteur.models > 0) {
    return `Key added — ${pluriel(moteur.models, "model")} available in Hermes.`;
  }
  if (moteur && !moteur.ok) {
    return `Key saved, not yet usable by Hermes — ${moteur.error ?? "the engine didn't accept it"}.`;
  }
  return `Key "${res.key?.label ?? etiquette}" added — remember to ${verbe === "Check" ? "check" : "test"} it.`;
}

// ── La source réelle ──────────────────────────────────────────────────────────

/** La source de la grille de Providers : les hooks du panneau réel dans la forme
 *  `SourceProviders`. Les états des tuiles sont ceux de `providers-objets.ts` — les mêmes mots
 *  que la page réelle ; les gestes appellent `ProvidersApi`, `WebchatApi` et `ComptesApi`. */
export function useSourceProviders(
  api: ProvidersApi,
  webchat: WebchatApi,
  comptes: ComptesApi,
  moteurEteint: boolean
): SourceProviders {
  const [adresses, setAdresses] = useState<Record<string, string>>({});

  return useMemo<SourceProviders>(() => {
    const providerDe = (id: string) => api.providers.find((p) => p.id === id);
    const clesDe = (p: ProviderView): CleFournisseur[] =>
      p.keys.map((cle) => ({
        id: cle.id,
        masquee: cle.masked,
        etiquette: cle.label,
        etat: ETAT_CLE[cle.status],
        mots: motsDeLaCle(cle),
        bref: brefDe(cle),
      }));
    const oublierAdresse = (id: string) =>
      setAdresses((avant) => {
        const suite = { ...avant };
        delete suite[id];
        return suite;
      });
    const siteDe = (objet: ChatDonnees) =>
      webchat.sites.find((site) => `providers:chat:${site.id}` === objet.id);

    return {
      ecran: () => ecranDeProviders(api, moteurEteint),
      objets: (): ObjetVu[] => {
        const fournisseurs: ObjetVu[] = api.providers.map((p) => {
          const catalogue = entreeDuCatalogue(api.catalog, p.name);
          const commun = { id: p.id, nom: p.name, resume: catalogue?.tagline ?? "" };
          const etat = etatProvider(p);
          const cles = clesDe(p);
          if (p.kind === "service") {
            const donnees: ServiceDonnees = { ...commun, sorte: "service", famille: "service", cles, testOk: "" };
            return { donnees, ...etat };
          }
          const donnees: FournisseurDonnees = {
            ...commun,
            sorte: "fournisseur",
            famille: p.keyless ? "local" : "fournisseur",
            cles,
            strategie: p.strategy,
            adresseDefaut: catalogue?.defaultBaseUrl ?? "",
            testOk: "",
            // Le service ne rend que le compte des modèles : pas de liste inventée.
            modeles: [],
            nombreModeles: p.modelCount ?? 0,
            ...(p.origin === "engine" ? { moteur: true } : {}),
            ...(p.keyless ? { sansCle: true } : {}),
          };
          return { donnees, ...etat };
        });
        const statut = webchat.status;
        const chats: ObjetVu[] = statut
          ? [
              {
                donnees: {
                  id: ID_NAVIGATEUR,
                  nom: "Automation browser",
                  resume: "",
                  sorte: "chat",
                  famille: "chat",
                  navigateur: true,
                },
                ...etatNavigateur({
                  browserUp: statut.sites.some((site) => site.browserUp),
                  port: statut.config.port,
                }),
              },
              ...statut.sites.map((site) => ({
                donnees: {
                  id: `providers:chat:${site.id}`,
                  nom: site.label,
                  resume: "",
                  sorte: "chat" as const,
                  famille: "chat" as const,
                  pret: site.verifie,
                },
                ...etatChat(site),
              })),
            ]
          : [];
        const lignes = new Map(comptes.connecteurs.map((ligne) => [ligne.connector, ligne]));
        const connecteurs: ObjetVu[] = (comptes.catalogue ?? []).map((connecteur) => {
          const siens: CompteHote[] = comptes.comptes.filter((compte) => compte.connector === connecteur.slug);
          const donnees: ConnecteurDonnees = {
            id: idCompte(connecteur.slug),
            nom: connecteur.name,
            resume: connecteur.description,
            sorte: "connecteur",
            famille: "compte",
            slug: connecteur.slug,
            categorie: connecteur.category,
          };
          return { donnees, ...etatDuCompte(siens, lignes.get(connecteur.slug)) };
        });
        const rang = (famille: string) => FAMILLES.findIndex((f) => f.cle === famille);
        return [...fournisseurs, ...chats, ...connecteurs].sort(
          (a, b) => rang(a.donnees.famille) - rang(b.donnees.famille)
        );
      },
      comptes: (): Compte[] =>
        comptes.comptes.map((compte) => ({
          slug: compte.connector,
          libelle: compte.label || compte.alias || compte.connector,
          etat: ETAT_COMPTE[compte.status],
          id: compte.connectionId,
        })),
      alarme: () =>
        api.providers.some((p) => !p.keyless && p.keys.some((cle) => cle.status !== "ok")),

      // ── Clés ──
      cles: (objet) => {
        const provider = providerDe(objet.id);
        return provider ? clesDe(provider) : [];
      },
      strategie: (objet) => providerDe(objet.id)?.strategy ?? "fill_first",
      changerStrategie: async (objet, strategie: Strategie) => {
        const res = await api.setStrategy(objet.id, strategie);
        if (res === null) return SILENT_SERVICE;
        if (res.error) return `Setting failed — ${res.error}`;
        return "";
      },
      testerCle: async (objet, cle) => {
        const provider = providerDe(objet.id);
        const res = await api.testKey(cle.id);
        if (res === null) return SILENT_SERVICE;
        if (res.error) return `Test failed — ${res.error}`;
        // z.ai : le test a basculé le fournisseur sur le portefeuille qui accepte la clé.
        if (provider && res.provider?.baseUrl && res.provider.baseUrl !== (provider.baseUrl ?? "")) {
          return `Address switched — ${provider.name} answers on the other wallet: ${res.provider.baseUrl}.`;
        }
        const verdict = res.key
          ? motsDeLaCle(res.key)
          : (res.detail ?? (res.ok ? "key accepted" : "key rejected"));
        return `Key "${cle.etiquette}": ${verdict}.`;
      },
      ajouterCle: async (objet, etiquette, secret) => {
        const res = await api.addKey(objet.id, etiquette, secret);
        if (res === null) return SILENT_SERVICE;
        if (res.error) return res.error;
        return motDeLAjout(res, etiquette, objet.sorte === "service" ? "Check" : "Test", false);
      },
      remplacerCle: async (objet, _cle, secret) => {
        const res = await api.addKey(objet.id, "Key", secret);
        if (res === null) return SILENT_SERVICE;
        if (res.error) return res.error;
        return motDeLAjout(res, "Key", "Test", true);
      },
      retirerCle: async (_objet, cle) => {
        const res = await api.removeKey(cle.id);
        if (res === null) return SILENT_SERVICE;
        if (res.error) return `Delete failed — ${res.error}`;
        return `Key "${cle.etiquette}" deleted.`;
      },

      // ── Adresse ──
      adresse: (objet) => {
        const provider = providerDe(objet.id);
        const enregistree = provider?.baseUrl ?? "";
        return { enregistree, brouillon: adresses[objet.id] ?? (enregistree || objet.adresseDefaut) };
      },
      poserBrouillonAdresse: (objet, texte) =>
        setAdresses((avant) => ({ ...avant, [objet.id]: texte })),
      enregistrerAdresse: async (objet, valeur) => {
        const v = valeur.trim();
        const res = await api.setProviderBase(objet.id, v === objet.adresseDefaut ? "" : v);
        if (res === null) return SILENT_SERVICE;
        if (res.error) return `Address refused — ${res.error}`;
        oublierAdresse(objet.id);
        return `Address saved — ${(res.provider?.baseUrl ?? objet.adresseDefaut) || "the catalog default"}.`;
      },
      remettreAdresse: async (objet) => {
        const res = await api.setProviderBase(objet.id, "");
        if (res === null) return SILENT_SERVICE;
        if (res.error) return `Reset failed — ${res.error}`;
        oublierAdresse(objet.id);
        return `Default address restored — ${(res.provider?.baseUrl ?? objet.adresseDefaut) || "the catalog default"}.`;
      },

      // ── Retrait d'un fournisseur ou d'un service ──
      retirerObjet: async (objet: ObjetDonnees) => {
        if (objet.sorte !== "fournisseur" && objet.sorte !== "service") return "";
        const provider = providerDe(objet.id);
        const nom = provider?.name ?? objet.nom;
        const n = provider?.keys.length ?? 0;
        const res = await api.removeProvider(objet.id);
        if (res === null) return SILENT_SERVICE;
        if (res.error) return `Remove failed — ${res.error}`;
        return `${nom} removed${n > 0 ? ` — its ${pluriel(n, "key")} were deleted with it.` : "."}`;
      },

      // ── Le navigateur de pilotage et les chats du web ──
      navigateur: () => ({
        ouvert: webchat.browserUp,
        port: webchat.cfg?.port != null ? String(webchat.cfg.port) : "?",
      }),
      ouvrirNavigateur: () => webchat.ouvrir(null),
      fermerNavigateur: () => webchat.fermer(),
      pilotes: () => pilotesDe(webchat),
      brouillonPilotes: () => brouillonPilotesDe(webchat),
      poserBrouillonPilotes: (valeurs) =>
        webchat.setDrafts((avant) => {
          const suite: Record<string, unknown> = { ...avant };
          (Object.keys(CHAMP_PILOTE) as (keyof Pilotes)[]).forEach((cle) => {
            const valeur = valeurs[cle];
            if (valeur !== undefined) suite[CHAMP_PILOTE[cle]] = valeur;
          });
          return suite as WebchatSettings;
        }),
      annulerPilotes: () => webchat.annulerBrouillon(),
      enregistrerPilotes: () => webchat.enregistrer(),
      chatPret: (objet) => siteDe(objet)?.verifie === true,
      ouvrirChat: (objet) => {
        const site = siteDe(objet);
        return site ? webchat.ouvrir(site.id) : "";
      },

      // ── Pas de moteur de modèles locaux dans le service : la carte ne se dessine pas ──
      modelesLocaux: () => null,
      installerMoteurLocal: () => "",
      telechargerModele: () => "",
      utiliserModele: () => "",

      // ── Comptes (catalogue des connecteurs) ──
      retirerCompte: async (compte: Compte) => {
        if (!compte.id) return `Remove refused — "${compte.libelle}" has no connection in the engine.`;
        const res = await comptes.retirer(compte.id);
        return "ok" in res ? `Account "${compte.libelle}" removed.` : `Remove refused — ${res.error}`;
      },
      reconnecterCompte: async (compte: Compte) => {
        if (!compte.id) return `Reconnection refused — "${compte.libelle}" has no connection to resume.`;
        const res = await comptes.reconnecter(compte.slug, compte.id);
        if ("error" in res) return `Reconnection refused — ${res.error}`;
        ouvrirLien(res.connexion.targets.find((cible) => cible.name === compte.slug)?.connectUrl);
        return "";
      },
      connecterCompte: async (objet: ConnecteurDonnees) => {
        const res = await comptes.connecter(objet.slug);
        if ("error" in res) return res.error;
        ouvrirLien(res.connexion.targets.find((cible) => cible.name === objet.slug)?.connectUrl);
        return "";
      },
      ouvrirFenetreAutorisation: (objet) => {
        const cible = comptes.operation?.targets.find((cible) => cible.name === objet.slug);
        ouvrirLien(cible?.connectUrl);
        return "";
      },

      // ── Ajouts ──
      ajouterDuParcours: async (entree, cle, adresse): Promise<Ajout> => {
        const forme = formeReelle(api.catalog, entree, adresse);
        const ajoute = await api.addProvider(forme.nom, "llm", forme.baseUrl);
        if (ajoute === null) return { note: SILENT_SERVICE, fiche: null };
        if (ajoute.error || !ajoute.provider) return { note: ajoute.error ?? "Add failed", fiche: null };
        if (forme.keyless) return { note: `${ajoute.provider.name} added — no key needed.`, fiche: null };
        const confie = await api.addKey(ajoute.provider.id, "Key", cle);
        if (confie === null) {
          return { note: `${ajoute.provider.name} added — the service didn't respond to the key; test it on its screen.`, fiche: null };
        }
        if (confie.error || !confie.key) {
          return { note: `${ajoute.provider.name} added — ${confie.error ?? "the key was refused"}`, fiche: null };
        }
        const test = await api.testKey(confie.key.id);
        if (test === null) {
          return { note: `${ajoute.provider.name} added — key saved, the service didn't respond to the test; test it on its screen.`, fiche: null };
        }
        if (test.error) return { note: `${ajoute.provider.name} added — Test failed — ${test.error}`, fiche: null };
        const verdict = test.key ? motsDeLaCle(test.key) : (test.detail ?? (test.ok ? "key accepted" : "key rejected"));
        return { note: `${ajoute.provider.name} added — key tested: ${verdict}.`, fiche: null };
      },
      ajouterFournisseur: async (entree, adresse): Promise<Ajout> => {
        const forme = formeReelle(api.catalog, entree, adresse);
        const res = await api.addProvider(forme.nom, "llm", forme.baseUrl);
        if (res === null) return { note: SILENT_SERVICE, fiche: null };
        if (res.error || !res.provider) return { note: res.error ?? "Add failed", fiche: null };
        return {
          note: forme.keyless
            ? `${res.provider.name} added — no key needed.`
            : `${res.provider.name} added — now add your key.`,
          fiche: res.provider.id,
        };
      },
      ajouterService: async (nom): Promise<Ajout> => {
        const res = await api.installAnything(nom);
        if (res === null) return { note: SILENT_SERVICE, fiche: null };
        if (res.error) return { note: res.error, fiche: null };
        if (res.what === "provider" && res.provider) {
          return { note: `${res.provider.name} added — add its key.`, fiche: res.provider.id };
        }
        if (res.what === "mcp" || res.what === "repo") {
          return { note: "It's not a provider — it's in Tools & extensions.", fiche: null };
        }
        return { note: "The service recognized no provider or service with that name.", fiche: null };
      },

      // ── Relecture ──
      reessayer: () => {
        api.refresh();
        return "List reloaded.";
      },
      reessierComptes: () => {
        void comptes.refresh();
        return "Account catalog reloaded.";
      },
    };
  }, [api, webchat, comptes, moteurEteint, adresses]);
}

// ── La grille montée par le panneau réel ──────────────────────────────────────

/** La grille de Providers réelle : la même bibliothèque que l'aperçu, montée sur la source
 *  ci-dessus et un état qui la porte (SOURCE_PROVIDERS) — le geste du modèle de GrilleSkillsReelle. */
export function GrilleProvidersReelle({ porteVers, confirmer, moteurEteint }: OutilsGrille) {
  const api = useProviders();
  const webchat = useWebchat();
  const comptes = useComptes();
  const source = useSourceProviders(api, webchat, comptes, moteurEteint);
  const etat = useEtatSource(source, SOURCE_PROVIDERS);
  return <GrilleProviders etat={etat} porteVers={porteVers} confirmer={confirmer} />;
}
