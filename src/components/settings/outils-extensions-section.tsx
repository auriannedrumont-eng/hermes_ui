// L'entrée « Tools & extensions » (report de la maquette des Paramètres,
// chantier 4 lot 1 — DESIGN-EPURE §84). À plat, comme la maquette :
//   • le titre seul — la phrase sous le titre part ;
//   • « What Hermes can do — 3 links » : des LIENS vers l'entrée où vit chaque
//     réglage (Hermes › Capabilities, Skills) — aucun interrupteur, aucune
//     pastille, plus de bouton « Manage keys » ni de carte « Skills · Open »
//     (DESIGN-EPURE §14 : un réglage vit à un endroit, l'autre porte un lien) ;
//   • « Add a repository or server » : le titre a la classe d'un bloc fermé ;
//     fermé, rien ; après un ajout, « N tools added » ; ouvert, le champ
//     d'ajout et la liste RÉELLE avec ses gestes (ExtensionRow) ;
//   • trois blocs fermés, leurs clés lues chez le moteur : « MCP servers ·
//     2 settings », « Plugins · 6 settings », « Hooks · 1 setting ».
// Le 4e lien de la maquette (« Voice ») attend son bloc « Voice » de
// Conversations (chantier 5) : aujourd'hui il mènerait à une ligne qui
// n'existe pas. Moteur éteint : ce qui parle au moteur attend (champ d'ajout,
// réglages, hooks) ; les liens restent actifs — ils mènent à l'entrée, qui dit
// son état. Décision du 25/12 : « MCP servers », « Plugins » et « Hooks »
// restent dans cette entrée.
"use client";

import { useEffect, useState } from "react";
import { Accordion } from "@/components/ui/accordion";
import { ExtensionRow } from "@/components/settings/extensions-section";
import { AddAnything } from "@/components/settings/add-anything";
import { LigneCle, Note, NoteHorsLigne } from "@/components/settings/champs";
import { Liste, LienRenvoi, Pli, TitreListe } from "@/components/settings/plis";
import { BlocHooks } from "@/components/settings/outils-hooks";
import { COMPTE_HOOKS, COMPTE_MCP, COMPTE_PLUGINS, annonceDepots } from "@/components/settings/outils-annonces";
import { useReglagesCles } from "@/hooks/use-reglages-cles";
import { useHooksMoteur } from "@/hooks/use-hooks-moteur";
import type { ExtensionCommit } from "@/lib/chat-types";
import type { ProvidersApi } from "@/hooks/use-providers";

interface ToolsExtensionsSectionProps {
  /** Navigation du volet : l'entrée visée, et le bloc à y déplier s'il y a lieu. */
  onNavigate: (section: string, bloc?: string) => void;
  api: ProvidersApi;
  /** La passerelle répond : seuls ses gestes attendent quand elle ne répond pas. */
  engineOn: boolean;
}

/** La liste des ajouts réels (dépôts et serveurs) et le champ qui en ajoute. */
function ListeDepots({ api, desactive }: { api: ProvidersApi; desactive: boolean }) {
  const [commitsByExt, setCommitsByExt] = useState<Record<string, ExtensionCommit[]>>({});
  const setCommits = (id: string, commits: ExtensionCommit[] | null) => {
    setCommitsByExt((m) => {
      const next = { ...m };
      if (commits) next[id] = commits;
      else delete next[id];
      return next;
    });
  };
  // Purge des commits d'une extension retirée (entrées orphelines).
  // queueMicrotask : pas de setState synchrone dans le corps d'un effet
  // (règle react-hooks/set-state-in-effect, motif du repo).
  useEffect(() => {
    queueMicrotask(() => {
      setCommitsByExt((m) => {
        const ids = new Set(api.extensions.map((e) => e.id));
        const next: Record<string, ExtensionCommit[]> = {};
        let changed = false;
        for (const k of Object.keys(m)) {
          if (ids.has(k)) next[k] = m[k];
          else changed = true;
        }
        return changed ? next : m;
      });
    });
  }, [api.extensions]);

  return (
    <>
      {/* Moteur éteint : le champ et son bouton attendent (un fieldset natif
          le fait d'un geste) — l'installation passe par lui. */}
      <fieldset disabled={desactive} className="min-w-0 disabled:opacity-60">
        <AddAnything
          api={api}
          hint="A name (tavily…) or an address (GitHub repository, https): Hermes finds and installs it. The key, if the service asks for one, is set on its page in &quot;Providers&quot;."
        />
      </fieldset>
      <div className="mt-3">
        {api.extensions.map((e) => (
          <ExtensionRow key={e.id} ext={e} api={api} commits={commitsByExt[e.id] ?? null} onCommits={setCommits} />
        ))}
        {api.extensions.length === 0 && api.providersLoaded ? (
          <p className="rounded-xl border border-dashed border-border px-4 py-4 text-center text-[12.5px] text-muted-foreground">
            No repository or server yet — paste an address in the field above.
          </p>
        ) : null}
        {api.extensions.length === 0 && !api.providersLoaded ? (
          <p className="rounded-xl border border-dashed border-border px-4 py-4 text-center text-[12.5px] text-muted-foreground">
            Loading…
          </p>
        ) : null}
      </div>
    </>
  );
}

export function ToolsExtensionsSection({ onNavigate, api, engineOn }: ToolsExtensionsSectionProps) {
  const reglages = useReglagesCles();
  const hooks = useHooksMoteur();
  const valeurs = reglages.valeurs;
  const desactive = !engineOn || reglages.enCours;
  const versCapacites = () => onNavigate("hermes", "capacites");

  return (
    <section>
      <h1 className="text-[19px] font-bold tracking-tight">Tools &amp; extensions</h1>

      {/* ── Ce que Hermes sait faire : des liens, rien à régler ici ──────── */}
      <div className="mt-6 w-full border-t">
        <TitreListe titre="What Hermes can do" valeur="3 links" />
        <ul aria-label="What Hermes can do" className="mt-1">
          <LienRenvoi nom="Web search" place="Hermes › Capabilities" surOuvrir={versCapacites} />
          <LienRenvoi nom="Image analysis" place="Hermes › Capabilities" surOuvrir={versCapacites} />
          <LienRenvoi nom="Skills" place="Skills" surOuvrir={() => onNavigate("skills")} />
        </ul>
      </div>

      <Accordion type="single" collapsible className="mt-4 w-full border-t">
        {/* ── Ajouts : dépôts et serveurs ─────────────────────────────── */}
        <Pli id="depots" titre="Add a repository or server" valeur={annonceDepots(api.extensions)}>
          <ListeDepots api={api} desactive={desactive} />
        </Pli>

        {/* ── MCP servers : deux clés du moteur, lues à l'ouverture d'une conversation ── */}
        <Pli id="mcp" titre="MCP servers" valeur={COMPTE_MCP}>
          <NoteHorsLigne erreur={valeurs["mcp_discovery_timeout"] === undefined ? reglages.erreurLecture : null} />
          <Note>
            When a conversation opens, Hermes looks for the servers added above: how long it waits for them on
            the first turn, and how many it connects at once (0 = unlimited). Applies to new conversations.
          </Note>
          <Liste libelle="MCP servers">
            <LigneCle cle="mcp_discovery_timeout" reglages={reglages} desactive={desactive} />
            <LigneCle cle="mcp.discovery_concurrency" reglages={reglages} desactive={desactive} />
          </Liste>
        </Pli>

        {/* ── Plugins : six clés du moteur, lues au démarrage ──────────── */}
        <Pli id="plugins" titre="Plugins" valeur={COMPTE_PLUGINS}>
          <NoteHorsLigne erreur={valeurs["plugins.auto_apply"] === undefined ? reglages.erreurLecture : null} />
          <Note>
            Plugins extend Hermes with tools of their own. These lines are read when Hermes starts: they take
            effect after it restarts. The two timeouts apply at once.
          </Note>
          <Liste libelle="Plugins">
            <LigneCle cle="plugins.auto_update_check_hours" reglages={reglages} desactive={desactive} />
            <LigneCle cle="plugins.auto_apply" reglages={reglages} desactive={desactive} />
            <LigneCle cle="plugins.isolation" reglages={reglages} desactive={desactive} />
            <LigneCle cle="plugins.clone_timeout_seconds" reglages={reglages} desactive={desactive} />
            <LigneCle cle="plugins.load_timeout_seconds" reglages={reglages} desactive={desactive} />
            <LigneCle cle="plugins.hook_callback_timeout" reglages={reglages} desactive={desactive} />
          </Liste>
        </Pli>

        {/* ── Hooks : un interrupteur et la ligne « Event hooks » ──────── */}
        <Pli id="hooks" titre="Hooks" valeur={COMPTE_HOOKS}>
          <BlocHooks reglages={reglages} hooks={hooks} desactive={desactive} />
        </Pli>
      </Accordion>
    </section>
  );
}
