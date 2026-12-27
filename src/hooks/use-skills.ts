// Skills — la liste telle que le moteur la rend (panneau réel, lot 3 :
// DESIGN-EPURE §33 ; lot 4, l'écran : §34). Le service ne garde aucune copie :
// chaque lecture va chez le moteur, et un geste fait diffuse la liste relue
// (`skills:changed`, avec sa note). Ce hook porte aussi les lectures des
// écrans (contenu d'un skill, catalogue, mises à jour, maintenance, réglages)
// et les gestes : activer, écrire, créer, installer, désinstaller, mettre à
// jour, remettre à son texte d'origine, suspendre ou lancer la maintenance,
// écrire un réglage. Les branches vivent dans des feuilles de module : le
// hook lui-même reste une table de rappels (cliquet crapper).
"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { emitAck } from "@/lib/emit-ack";
import { getSocket } from "@/lib/socket";
import { SILENT_SERVICE } from "@/components/settings/providers-objets";
import type {
  CuratorState,
  SkillCatalogResult,
  SkillChange,
  SkillContent,
  SkillHubInstalled,
  SkillHubPreview,
  SkillSearchResult,
  SkillSettingsView,
  SkillUpdateRow,
  SkillView,
} from "@/lib/chat-types";

/** Un délai plus long pour les routes qui vont chercher un paquet sur le réseau
 *  (catalogue, recherche, fiche, mises à jour : 3 à 15 s mesurées, DESIGN-EPURE
 *  §33) — le chien de garde de 8 s rendrait `null` (faux « service muet »). */
const LENT = 40_000;
/** L'acquittement de `skills:list` : le service plafonne la lecture chez le
 *  moteur à 15 s (LISTE_MS, engine-skills.ts), plus une marge pour l'aller-
 *  retour. Le chien de garde par défaut (8 s, emit-ack) rendait `null` avant
 *  la réponse et laissait l'écran en erreur (07 §7.2). */
const LISTE = 20_000;
/** Les commandes du moteur (list-modified : 3 à 4 s de démarrage). */
const COMMANDE = 25_000;

/** Un appel au service : sa réponse ou son refus, `null` si le service se tait. */
export type ReponseAck<T> = (T & { error?: string }) | null;

const appel = <T,>(event: string, payload?: unknown, timeoutMs?: number): Promise<ReponseAck<T>> =>
  emitAck<T & { error?: string }>(event, payload, timeoutMs);

/** Le nom court d'un identifiant du catalogue : son dernier segment. */
export const nomCourt = (identifiant: string) => identifiant.split("/").pop() || identifiant;

/** Un geste qui passe par une commande du moteur : il rend la main tout de
 *  suite (`enCours`) et son issue arrive par la note de `skills:changed` ;
 *  l'action en cours s'affiche jusqu'à cette note. Un refus ou un ack perdu
 *  relâche l'action tout de suite. */
async function lancerAction<T extends { error?: string; enCours?: boolean }>(
  verbe: string,
  setAction: (valeur: string | null) => void,
  envoi: Promise<ReponseAck<T>>
): Promise<T | { error: string; enCours?: boolean }> {
  setAction(verbe);
  const res = await envoi;
  if (res && !res.error && res.enCours) return res;
  setAction(null);
  return res ?? { error: SILENT_SERVICE };
}

type EtatListe = {
  setError: (valeur: boolean) => void;
  setIfChanged: (next: SkillView[]) => void;
  setLoaded: (valeur: boolean) => void;
};

/** Ce qu'une liste relue pose : la liste (si son contenu a changé), ou le refus
 *  — l'état « chargé » ne suit pas un refus, une liste déjà lue reste affichée. */
function appliquerListe(res: { skills?: SkillView[] } | null, deps: EtatListe) {
  if (!Array.isArray(res?.skills)) {
    deps.setError(true);
    return;
  }
  deps.setError(false);
  deps.setIfChanged(res.skills);
  deps.setLoaded(true);
}

type EtatCatalogue = {
  setCatalogue: (catalogue: SkillCatalogResult) => void;
  setImportes: (importes: SkillHubInstalled[]) => void;
};

function poserCatalogue(res: { catalogue?: SkillCatalogResult } | null, deps: EtatCatalogue) {
  if (!res?.catalogue) return;
  deps.setCatalogue(res.catalogue);
  deps.setImportes(res.catalogue.installed);
}

function poserModifies(res: { modifies?: string[] } | null, setModifies: (modifies: string[]) => void) {
  if (Array.isArray(res?.modifies)) setModifies(res.modifies);
}

function poserApercu(
  res: { fiche?: SkillHubPreview } | null,
  identifiant: string,
  setApercus: (maj: (m: Record<string, SkillHubPreview>) => Record<string, SkillHubPreview>) => void
) {
  if (!res?.fiche) return;
  const fiche = res.fiche;
  setApercus((m) => ({ ...m, [identifiant]: fiche }));
}

type DepsChangement = EtatListe & {
  setVersion: (maj: (v: number) => number) => void;
  setAction: (valeur: string | null) => void;
  refreshModifies: () => void;
  direRef: RefObject<((message: string) => void) | null>;
};

/** `skills:changed` : la liste relue (et sa version), et la note d'un geste —
 *  qui relâche l'action en cours et se lit au pied de la page. */
function surChangementSkills(res: SkillChange, deps: DepsChangement) {
  if (Array.isArray(res.skills)) {
    deps.setIfChanged(res.skills);
    deps.setLoaded(true);
    deps.setVersion((v) => v + 1);
  }
  if (res.note) {
    deps.setAction(null);
    deps.refreshModifies();
    deps.direRef.current?.(res.note);
  }
}

/** Le corps d'un `skills:create` : la catégorie n'est envoyée que si elle existe. */
const corpsCreation = (nom: string, content: string, category: string | null) => ({
  name: nom,
  content,
  ...(category ? { category } : {}),
});

/** Un brouillon de texte posé ou effacé (null = retour au texte enregistré). */
function majBrouillons(m: Record<string, string>, nom: string, texte: string | null) {
  const suivant = { ...m };
  if (texte === null) delete suivant[nom];
  else suivant[nom] = texte;
  return suivant;
}

function lancerMiseAJour(nom: string | undefined, setAction: (valeur: string | null) => void) {
  return nom
    ? lancerAction(`Updating "${nom}"…`, setAction, appel("skills:update-one", { name: nom }))
    : lancerAction("Updating skills…", setAction, appel("skills:update"));
}

export function useSkills(visible: boolean, dire: (message: string) => void) {
  const [skills, setSkills] = useState<SkillView[]>([]);
  const [loaded, setLoaded] = useState(false);
  // La liste a-t-elle été REFUSÉE — le service n'a pas acquitté dans le délai
  // (`LISTE`, 20 s), ou le moteur ne répond pas. Sans cet état, un écran muet
  // restait sur « chargement » sans jamais le dire (même règle que use-providers).
  const [error, setError] = useState(false);
  // Incrémenté à chaque liste relue : la fiche relit le texte d'un skill quand
  // un geste a pu le changer (remettre à son texte d'origine, par exemple).
  const [version, setVersion] = useState(0);
  // Les importés du catalogue (provenance « Importé — Officiel »), le
  // catalogue de l'écran « Sources », les fournis modifiés, les fiches du
  // catalogue déjà lues, les brouillons du texte des skills (un brouillon ne
  // se perd pas quand la fiche se referme), et l'action en cours.
  const [importes, setImportes] = useState<SkillHubInstalled[] | null>(null);
  const [catalogue, setCatalogue] = useState<SkillCatalogResult | null>(null);
  const [modifies, setModifies] = useState<string[] | null>(null);
  const [apercus, setApercus] = useState<Record<string, SkillHubPreview>>({});
  const [brouillons, setBrouillons] = useState<Record<string, string>>({});
  const [action, setAction] = useState<string | null>(null);
  // Même garde que use-providers : le service reconstruit ses listes à chaque
  // réponse ; n'engager l'état QUE si le contenu a changé (signature), sinon
  // l'objet `api` change à chaque lecture et re-rend la page.
  const derniereSignature = useRef("");
  const direRef = useRef(dire);

  useEffect(() => {
    direRef.current = dire;
  }, [dire]);

  const setIfChanged = useCallback((next: SkillView[]) => {
    const signature = JSON.stringify(next);
    if (signature === derniereSignature.current) return;
    derniereSignature.current = signature;
    setSkills(next);
  }, []);

  const refresh = useCallback(
    () =>
      appel<{ skills?: SkillView[] }>("skills:list", undefined, LISTE).then((res) =>
        appliquerListe(res, { setError, setIfChanged, setLoaded })
      ),
    [setIfChanged]
  );

  const refreshCatalogue = useCallback(() => {
    void appel<{ catalogue?: SkillCatalogResult }>("skills:catalogue", undefined, LENT).then((res) =>
      poserCatalogue(res, { setCatalogue, setImportes })
    );
  }, []);

  const lireModifies = useCallback(
    () => appel<{ modifies?: string[] }>("skills:modifies", undefined, COMMANDE),
    []
  );

  const refreshModifies = useCallback(() => {
    void lireModifies().then((res) => poserModifies(res, setModifies));
  }, [lireModifies]);

  useEffect(() => {
    const socket = getSocket();
    const surChangement = (res: SkillChange = {}) =>
      surChangementSkills(res, {
        setError,
        setIfChanged,
        setLoaded,
        setVersion,
        setAction,
        refreshModifies,
        direRef,
      });
    if (socket.connected) refresh();
    socket.on("connect", refresh);
    socket.on("skills:changed", surChangement);
    return () => {
      socket.off("connect", refresh);
      socket.off("skills:changed", surChangement);
    };
  }, [refresh, setIfChanged, refreshModifies]);

  // La page qui montre la liste se rouvre : la liste se relit — un skill peut
  // naître pendant une conversation (Hermes en crée), et le service n'en
  // garde aucune copie. Le catalogue et les fournis modifiés suivent UNE FOIS
  // la liste acquittée : partis en même temps qu'elle, leur lecture chez le
  // moteur retardait `skills:list` (07 §7.2) ; ils arrivent après, sans
  // bloquer la grille.
  useEffect(() => {
    if (!visible) return;
    void refresh().then(() => {
      refreshCatalogue();
      refreshModifies();
    });
  }, [visible, refresh, refreshCatalogue, refreshModifies]);

  const basculer = useCallback(
    (nom: string, enabled: boolean) => appel<{ ok?: boolean }>("skills:toggle", { name: nom, enabled }),
    []
  );
  const enregistrerTexte = useCallback(
    (nom: string, content: string) => appel<{ ok?: boolean }>("skills:set-content", { name: nom, content }),
    []
  );
  const creer = useCallback(
    (nom: string, content: string, category: string | null) =>
      appel<{ ok?: boolean; name?: string }>("skills:create", corpsCreation(nom, content, category)),
    []
  );
  const installer = useCallback(
    (identifier: string) =>
      lancerAction(
        `Installing "${nomCourt(identifier)}"…`,
        setAction,
        appel("skills:install", { identifier })
      ),
    []
  );
  const desinstaller = useCallback(
    (nom: string) =>
      lancerAction(`Uninstalling "${nom}"…`, setAction, appel("skills:uninstall", { name: nom })),
    []
  );
  const mettreAJour = useCallback(
    (nom?: string) => lancerMiseAJour(nom, setAction),
    []
  );
  const remettre = useCallback(
    (nom: string) =>
      lancerAction(
        `Restoring "${nom}" to its original text…`,
        setAction,
        appel("skills:reset", { name: nom })
      ),
    []
  );
  const lancerMaintenance = useCallback(
    () => lancerAction("Running maintenance…", setAction, appel("skills:maintenance-run")),
    []
  );
  const pauserMaintenance = useCallback(
    (paused: boolean) => appel<{ ok?: boolean; paused?: boolean }>("skills:curateur-pause", { paused }),
    []
  );
  const ecrireReglages = useCallback(
    (section: "skills" | "curator", valeurs: Record<string, unknown>) =>
      appel<{ ok?: boolean }>("skills:reglages-set", { section, valeurs }),
    []
  );

  const contenu = useCallback(
    (nom: string) => appel<{ contenu?: SkillContent }>("skills:content", { name: nom }),
    []
  );
  const rechercher = useCallback(
    (q: string) => appel<{ recherche?: SkillSearchResult }>("skills:recherche", { q }, LENT),
    []
  );
  const apercu = useCallback((identifier: string) => {
    const envoi = appel<{ fiche?: SkillHubPreview }>("skills:preview", { identifier }, LENT);
    void envoi.then((res) => poserApercu(res, identifier, setApercus));
    return envoi;
  }, []);
  const lireMisesAJour = useCallback(
    () => appel<{ misesAJour?: SkillUpdateRow[] }>("skills:updates", undefined, LENT),
    []
  );
  const lireCatalogue = useCallback(() => {
    const envoi = appel<{ catalogue?: SkillCatalogResult }>("skills:catalogue", undefined, LENT);
    void envoi.then((res) => poserCatalogue(res, { setCatalogue, setImportes }));
    return envoi;
  }, []);
  const lireCurateur = useCallback(() => appel<{ curateur?: CuratorState }>("skills:curateur"), []);
  const lireReglages = useCallback(() => appel<{ reglages?: SkillSettingsView }>("skills:reglages"), []);
  const setBrouillon = useCallback((nom: string, texte: string | null) => {
    setBrouillons((m) => majBrouillons(m, nom, texte));
  }, []);

  return useMemo(
    () => ({
      skills,
      loaded,
      error,
      refresh,
      version,
      importes,
      catalogue,
      modifies,
      apercus,
      brouillons,
      action,
      setBrouillon,
      basculer,
      enregistrerTexte,
      creer,
      installer,
      desinstaller,
      mettreAJour,
      remettre,
      lancerMaintenance,
      pauserMaintenance,
      ecrireReglages,
      contenu,
      rechercher,
      apercu,
      lireMisesAJour,
      lireCatalogue,
      lireModifies,
      lireCurateur,
      lireReglages,
    }),
    [
      skills,
      loaded,
      error,
      refresh,
      version,
      importes,
      catalogue,
      modifies,
      apercus,
      brouillons,
      action,
      setBrouillon,
      basculer,
      enregistrerTexte,
      creer,
      installer,
      desinstaller,
      mettreAJour,
      remettre,
      lancerMaintenance,
      pauserMaintenance,
      ecrireReglages,
      contenu,
      rechercher,
      apercu,
      lireMisesAJour,
      lireCatalogue,
      lireModifies,
      lireCurateur,
      lireReglages,
    ]
  );
}

export type SkillsApi = ReturnType<typeof useSkills>;
