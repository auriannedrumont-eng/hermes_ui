// Section « Fournisseurs » (LLM) et « Clés de services » du volet
// Paramètres v4 — porte-clés multi-clés, test réel exécuté par le service,
// stratégie d'ordre d'utilisation. Maquette de référence :
// design/maquette-parametres-v4.html (panes p-fournisseurs / p-cles).
//
// v2.5 — ajout par SÉLECTEUR (catalogue servi par le service : z.ai y
// compte deux portefeuilles étanches, API standard et GLM Coding Plan)
// et champ « endpoint » éditable, visible dès l'ajout d'une clé et dans
// les réglages avancés de chaque carte.
// v2.6 — « Clés de services » : plus de catalogue à parcourir, ajout par
// le champ unifié « nom ou adresse » (AddAnything) ; libellés « adresse »
// (le jargon « endpoint » ne sort plus dans l'interface). Le catalogue du
// sélecteur reste pour les fournisseurs de modèles (Fournisseurs).
//
// Sécurité : le secret est saisi une fois, envoyé au service, puis oublié
// côté client — l'UI ne rend que la vue masquée (sk-••••7f3a).
"use client";

import { useEffect, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import {
  ChevronDown,
  Globe,
  Layers,
  Loader2,
  Lock,
  RotateCcw,
  Trash2,
} from "lucide-react";
import {
  keyStatusLabel,
  providerCardStatus,
  type ProvidersApi,
} from "@/hooks/use-providers";
import type {
  ProviderCatalogEntry,
  ProviderKind,
  ProviderStrategy,
  ProviderView,
} from "@/lib/chat-types";
import { AddLine, Pastille } from "@/components/settings/bits";
import { AddAnything } from "@/components/settings/add-anything";
import { ConfirmDestructiveDialog } from "@/components/shared/confirm-destructive-dialog";
import { Segmented } from "@/components/shared/segmented";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

/** Message commun quand le service n'acquitte pas (chien de garde 8 s). */
const SILENT_SERVICE =
  "Le service n'a pas répondu (8 s) — réessayez une fois la connexion rétablie.";

const STRATEGY_LABELS: Record<ProviderStrategy, { label: string; sub?: string }> = {
  fill_first: { label: "Première disponible" },
  round_robin: { label: "Tournante", sub: "changement à chaque tour" },
  least_used: { label: "La moins utilisée" },
};

const TEXTS: Record<
  ProviderKind,
  {
    title: string;
    sub: string;
    addLabel: string;
    note?: string;
  }
> = {
  llm: {
    title: "Fournisseurs",
    sub: "Vos comptes d'accès aux modèles de langage. Plusieurs clés par fournisseur : quand l'une atteint sa limite, la suivante prend le relais.",
    addLabel: "Ajouter un fournisseur",
  },
  service: {
    title: "Clés de services",
    sub: "Recherche web, images, vidéo — chaque service demande sa propre clé. Plusieurs clés possibles par service.",
    addLabel: "Ajouter un service",
    note: "Les clés restent sur votre machine, dans Hermes — jamais dans le navigateur.",
  },
};

/** Valeur du sélecteur pour « Adresse personnalisée ». */
const CUSTOM_VALUE = "__custom__";

/** Endpoint effectif d'un fournisseur : adresse enregistrée, sinon adresse
 *  par défaut du catalogue — c'est ce que le moteur appellera vraiment. */
function effectiveBaseUrl(provider: ProviderView, api: ProvidersApi): string {
  return (
    provider.baseUrl ??
    api.catalog.find((c) => c.name === provider.name)?.defaultBaseUrl ??
    ""
  );
}

// ── Feuilles de ProviderCard (audit CRAP 2026-11, P4-c) : corps VERBATIM
// découpés du HEAD (aucun renommage) ; les commentaires internes
// accompagnent leurs corps. api, toast et setters React passés en deps
// explicites sous le même nom.

type ToastFn = ReturnType<typeof useToast>["toast"];

async function ajouterCle(deps: {
  keySecret: string;
  addingKey: boolean;
  setAddingKey: Dispatch<SetStateAction<boolean>>;
  keyEndpoint: string;
  endpoint: string;
  api: ProvidersApi;
  provider: ProviderView;
  toast: ToastFn;
  keyLabel: string;
  setKeyLabel: Dispatch<SetStateAction<string>>;
  setKeySecret: Dispatch<SetStateAction<string>>;
  setShowAddKey: Dispatch<SetStateAction<boolean>>;
}): Promise<void> {
  const {
    keySecret,
    addingKey,
    setAddingKey,
    keyEndpoint,
    endpoint,
    api,
    provider,
    toast,
    keyLabel,
    setKeyLabel,
    setKeySecret,
    setShowAddKey,
  } = deps;
    if (!keySecret.trim() || addingKey) return;
    setAddingKey(true);
    try {
      // Endpoint modifié dans le formulaire de clé : enregistré AVANT la
      // clé — le test et les tours partiront sur la bonne adresse.
      const nextBase = keyEndpoint.trim();
      if (nextBase && nextBase !== endpoint) {
        const base = await api.setProviderBase(provider.id, nextBase);
        if (base === null) {
          toast({ title: "Adresse non enregistrée", description: SILENT_SERVICE, variant: "destructive" });
          return;
        }
        if (base.error) {
          toast({ title: "Adresse refusée", description: base.error, variant: "destructive" });
          return;
        }
      }
      const res = await api.addKey(provider.id, keyLabel.trim(), keySecret.trim());
      if (res === null) {
        toast({ title: "Clé non ajoutée", description: SILENT_SERVICE, variant: "destructive" });
        return;
      }
      if (res.error) {
        toast({ title: "Clé refusée", description: res.error, variant: "destructive" });
        return;
      }
      setKeyLabel("");
      setKeySecret("");
      setShowAddKey(false);
      // Le moteur est seul à pouvoir servir un modèle : le compte-rendu dit
      // ce qu'il a réellement reçu, jamais « c'est fait » à tort.
      const moteur = res.engine;
      if (moteur && moteur.ok && moteur.models > 0) {
        toast({
          title: `Clé ajoutée — ${moteur.models} modèle${moteur.models > 1 ? "s" : ""} disponible${moteur.models > 1 ? "s" : ""}`,
          description:
            moteur.via === "endpoint"
              ? "Hermes connaît maintenant ce fournisseur : ses modèles sont dans le sélecteur."
              : `Hermes a reçu la clé${moteur.envVar ? ` (${moteur.envVar})` : ""} : ses modèles sont dans le sélecteur.`,
        });
      } else if (moteur && !moteur.ok) {
        toast({
          title: "Clé enregistrée, pas encore utilisable par Hermes",
          description: moteur.error ?? "Le moteur n'a pas accepté la clé.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Clé ajoutée",
          description: `« ${res.key?.label ?? keyLabel} » — pensez à la tester.`,
        });
      }
    } finally {
      setAddingKey(false);
    }
}

async function testerCle(
  keyId: string,
  deps: {
    testing: Set<string>;
    setTesting: Dispatch<SetStateAction<Set<string>>>;
    api: ProvidersApi;
    toast: ToastFn;
    provider: ProviderView;
  }
): Promise<void> {
  const { testing, setTesting, api, toast, provider } = deps;
    if (testing.has(keyId)) return;
    setTesting((s) => new Set(s).add(keyId));
    const res = await api.testKey(keyId);
    setTesting((s) => {
      const next = new Set(s);
      next.delete(keyId);
      return next;
    });
    if (res === null) {
      toast({ title: "Test impossible", description: SILENT_SERVICE, variant: "destructive" });
      return;
    }
    if (res.error) {
      toast({ title: "Test impossible", description: res.error, variant: "destructive" });
      return;
    }
    // z.ai : le test a basculé le fournisseur sur le portefeuille qui
    // accepte la clé (clé Coding Plan ajoutée côté API standard, p. ex.).
    if (res.provider?.baseUrl && res.provider.baseUrl !== (provider.baseUrl ?? "")) {
      toast({
        title: "Adresse basculée automatiquement",
        description: `Votre clé répond sur l'autre portefeuille z.ai — ${provider.name} utilise maintenant ${res.provider.baseUrl}.`,
      });
    }
}

async function retirerCle(
  keyId: string,
  label: string,
  deps: { api: ProvidersApi; toast: ToastFn }
): Promise<void> {
  const { api, toast } = deps;
    const res = await api.removeKey(keyId);
    if (res === null) {
      toast({ title: "Suppression impossible", description: SILENT_SERVICE, variant: "destructive" });
      return;
    }
    if (res.error) {
      toast({ title: "Suppression impossible", description: res.error, variant: "destructive" });
      return;
    }
    toast({ title: "Clé supprimée", description: `« ${label} » a été retirée du porte-clés.` });
}

async function retirerFournisseur(deps: {
  api: ProvidersApi;
  provider: ProviderView;
  toast: ToastFn;
}): Promise<void> {
  const { api, provider, toast } = deps;
    const res = await api.removeProvider(provider.id);
    if (res === null) {
      toast({ title: "Suppression impossible", description: SILENT_SERVICE, variant: "destructive" });
      return;
    }
    if (res.error) {
      toast({ title: "Suppression impossible", description: res.error, variant: "destructive" });
      return;
    }
    toast({ title: `${provider.name} retiré`, description: "Ses clés ont été supprimées avec lui." });
}

async function appliquerStrategie(
  strategy: ProviderStrategy,
  deps: { api: ProvidersApi; provider: ProviderView; toast: ToastFn }
): Promise<void> {
  const { api, provider, toast } = deps;
    const res = await api.setStrategy(provider.id, strategy);
    if (res === null) {
      toast({ title: "Réglage non enregistré", description: SILENT_SERVICE, variant: "destructive" });
      return;
    }
    if (res.error) {
      toast({ title: "Réglage impossible", description: res.error, variant: "destructive" });
    }
}

async function enregistrerAdresseAvancee(deps: {
  savingBase: boolean;
  advEndpoint: string;
  endpoint: string;
  setSavingBase: Dispatch<SetStateAction<boolean>>;
  api: ProvidersApi;
  provider: ProviderView;
  toast: ToastFn;
}): Promise<void> {
  const { savingBase, advEndpoint, endpoint, setSavingBase, api, provider, toast } = deps;
    if (savingBase) return;
    const next = advEndpoint.trim();
    if (!next || next === endpoint) return;
    setSavingBase(true);
    const res = await api.setProviderBase(provider.id, next);
    setSavingBase(false);
    if (res === null) {
      toast({ title: "Adresse non enregistrée", description: SILENT_SERVICE, variant: "destructive" });
      return;
    }
    if (res.error) {
      toast({ title: "Adresse refusée", description: res.error, variant: "destructive" });
      return;
    }
    toast({
      title: "Adresse enregistrée",
      description: res.provider?.baseUrl ?? `${provider.name} revient à son adresse par défaut.`,
    });
}

async function reinitialiserAdresse(deps: {
  savingBase: boolean;
  setSavingBase: Dispatch<SetStateAction<boolean>>;
  api: ProvidersApi;
  provider: ProviderView;
  toast: ToastFn;
}): Promise<void> {
  const { savingBase, setSavingBase, api, provider, toast } = deps;
    if (savingBase) return;
    setSavingBase(true);
    const res = await api.setProviderBase(provider.id, "");
    setSavingBase(false);
    if (res === null) {
      toast({ title: "Réinitialisation impossible", description: SILENT_SERVICE, variant: "destructive" });
      return;
    }
    if (res.error) {
      toast({ title: "Réinitialisation impossible", description: res.error, variant: "destructive" });
      return;
    }
    toast({
      title: "Adresse par défaut rétablie",
      description: `${provider.name} revient à son adresse d'origine.`,
    });
}

// ── Blocs JSX de ProviderCard en composants feuille (P4-c) : props du même
// nom que les variables de la carte, corps VERBATIM — les fragments n'ajoutent
// aucun nœud, le DOM rendu est identique.

/** En-tête : icône + nom + pastille + endpoint. */
function EnTeteCarte(props: {
  isLlm: boolean;
  provider: ProviderView;
  status: ReturnType<typeof providerCardStatus>;
  endpoint: string;
  keyCount: number;
  retirable: boolean;
  setPendingRemoveProvider: Dispatch<SetStateAction<boolean>>;
}) {
  const { isLlm, provider, status, endpoint, keyCount, retirable, setPendingRemoveProvider } = props;
  const modeles = provider.modelCount ?? 0;
  return (
      <div className="flex items-center gap-2.5">
        <span className="flex size-[30px] flex-none items-center justify-center rounded-md bg-muted">
          {isLlm ? (
            <Layers className="size-[15px]" strokeWidth={2} />
          ) : (
            <Globe className="size-[15px]" strokeWidth={2} />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <b className="text-[14px] font-semibold tracking-tight">{provider.name}</b>
            <Pastille tone={status.tone} label={status.label} />
          </div>
          <span className="block truncate text-[12.5px] text-muted-foreground" title={endpoint || undefined}>
            {provider.keyless
              ? "sur votre machine — aucune clé nécessaire"
              : endpoint
                ? `${endpoint} · ${keyCount} clé${keyCount > 1 ? "s" : ""}`
                : `${keyCount} clé${keyCount > 1 ? "s" : ""}`}
          </span>
          {/* Ce que Hermes sert VRAIMENT avec ce fournisseur : le chiffre qui
              manquait — un fournisseur sans modèle accepté restait affiché
              comme s'il fonctionnait. */}
          {isLlm ? (
            <span
              className={cn(
                "mt-0.5 block text-[11.5px]",
                modeles > 0 ? "text-muted-foreground" : "text-warning"
              )}
            >
              {modeles > 0
                ? `${modeles} modèle${modeles > 1 ? "s" : ""} proposé${modeles > 1 ? "s" : ""} par Hermes`
                : provider.origin === "engine"
                  ? "aucun modèle — clé du moteur non reconnue"
                  : "aucun modèle pour l'instant — ajoutez une clé, puis testez-la"}
            </span>
          ) : null}
        </div>
        {retirable ? (
          <Button
            type="button"
            variant="ghost"
            title={`Retirer ${provider.name}`}
            aria-label={`Retirer ${provider.name}`}
            onClick={() => setPendingRemoveProvider(true)}
            className="flex size-[26px] flex-none cursor-pointer items-center justify-center rounded-sm text-muted-foreground/70 transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-2 focus-visible:outline-destructive"
          >
            <Trash2 className="size-[13px]" strokeWidth={2} />
          </Button>
        ) : null}
      </div>
  );
}

/** Gardes destructives : retirer le fournisseur (et ses clés), supprimer une clé. */
function GardesDestructives(props: {
  pendingRemoveProvider: boolean;
  setPendingRemoveProvider: Dispatch<SetStateAction<boolean>>;
  provider: ProviderView;
  keyCount: number;
  handleRemoveProvider: () => Promise<void>;
  pendingRemoveKey: { id: string; label: string } | null;
  setPendingRemoveKey: Dispatch<SetStateAction<{ id: string; label: string } | null>>;
  handleRemoveKey: (keyId: string, label: string) => Promise<void>;
}) {
  const {
    pendingRemoveProvider,
    setPendingRemoveProvider,
    provider,
    keyCount,
    handleRemoveProvider,
    pendingRemoveKey,
    setPendingRemoveKey,
    handleRemoveKey,
  } = props;
  return (
    <>
      <ConfirmDestructiveDialog
        open={pendingRemoveProvider}
        onOpenChange={setPendingRemoveProvider}
        title={`Retirer ${provider.name} ?`}
        description={`Le fournisseur et ses ${keyCount} clé(s) sont supprimés du porte-clés. Cette action est irréversible — pensez à sauvegarder les clés avant de les retirer.`}
        confirmLabel={`Retirer ${provider.name}`}
        onConfirm={() => {
          setPendingRemoveProvider(false);
          void handleRemoveProvider();
        }}
      />
      {/* Garde destructive — suppression d'une clé. */}
      <ConfirmDestructiveDialog
        open={pendingRemoveKey !== null}
        onOpenChange={(open) => {
          if (!open) setPendingRemoveKey(null);
        }}
        title={`Supprimer la clé « ${pendingRemoveKey?.label ?? ""} » ?`}
        description="La clé est retirée du porte-clés. Cette action est irréversible — le moteur ne pourra plus l'utiliser."
        confirmLabel="Supprimer la clé"
        onConfirm={() => {
          const k = pendingRemoveKey;
          setPendingRemoveKey(null);
          if (k) void handleRemoveKey(k.id, k.label);
        }}
      />
    </>
  );
}

/** Porte-clés : une ligne par clé (tester, supprimer). */
function ListeCles(props: {
  provider: ProviderView;
  testable: boolean;
  testing: Set<string>;
  handleTest: (keyId: string) => Promise<void>;
  setPendingRemoveKey: Dispatch<SetStateAction<{ id: string; label: string } | null>>;
}) {
  const { provider, testable, testing, handleTest, setPendingRemoveKey } = props;
  return (
    <>
      {provider.keys.length > 0 ? (
        <div className="mt-2.5">
          {provider.keys.map((k, i) => {
            const tone =
              k.status === "ok" ? "ok" : k.status === "untested" ? "warn" : "err";
            const label = keyStatusLabel(k.status, k.statusLabel);
            return (
              <div
                key={k.id}
                className={cn(
                  "flex items-center gap-2.5 py-[7px]",
                  i > 0 && "border-t border-border"
                )}
              >
                <span className="w-[86px] flex-none truncate text-[12.5px] font-medium">
                  {k.label}
                </span>
                <code className="min-w-0 flex-1 truncate font-mono text-[12.5px] text-muted-foreground">
                  {k.masked}
                </code>
                <Pastille tone={tone} label={label ?? undefined} />
                {testable ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleTest(k.id)}
                    disabled={testing.has(k.id)}
                    className="flex h-6 flex-none cursor-pointer items-center gap-1.5 rounded-sm border border-border px-2.5 text-[11px] font-semibold text-foreground transition-colors hover:border-hermes hover:text-hermes-text focus-visible:outline-2 focus-visible:outline-hermes disabled:cursor-wait disabled:opacity-40"
                  >
                    {testing.has(k.id) ? (
                      <Loader2 className="size-[12px] animate-spin" strokeWidth={2} />
                    ) : null}
                    {testing.has(k.id) ? "Test…" : "Tester"}
                  </Button>
                ) : null}
                <Button
                  type="button"
                  variant="ghost"
                  title={`Supprimer la clé « ${k.label} »`}
                  aria-label={`Supprimer la clé « ${k.label} »`}
                  onClick={() => setPendingRemoveKey({ id: k.id, label: k.label })}
                  className="flex size-[24px] flex-none cursor-pointer items-center justify-center rounded-sm text-muted-foreground/60 transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-2 focus-visible:outline-destructive"
                >
                  <Trash2 className="size-[12px]" strokeWidth={2} />
                </Button>
              </div>
            );
          })}
        </div>
      ) : null}
    </>
  );
}

/** + Ajouter une clé — avec le détail éditable de l'adresse. */
function FormulaireAjoutCle(props: {
  provider: ProviderView;
  showAddKey: boolean;
  setShowAddKey: Dispatch<SetStateAction<boolean>>;
  keyLabel: string;
  setKeyLabel: Dispatch<SetStateAction<string>>;
  keySecret: string;
  setKeySecret: Dispatch<SetStateAction<string>>;
  handleAddKey: () => Promise<void>;
  addingKey: boolean;
  keyEndpoint: string;
  setKeyEndpoint: Dispatch<SetStateAction<string>>;
}) {
  const {
    provider,
    showAddKey,
    setShowAddKey,
    keyLabel,
    setKeyLabel,
    keySecret,
    setKeySecret,
    handleAddKey,
    addingKey,
    keyEndpoint,
    setKeyEndpoint,
  } = props;
  return (
    <>
      {!provider.keyless ? (
        <>
          <div className="mt-2">
            <AddLine
              onClick={() => setShowAddKey((v) => !v)}
              aria-expanded={showAddKey}
            >
              Ajouter une clé
            </AddLine>
          </div>
          {showAddKey ? (
            <div className="mt-2">
              <div className="flex flex-wrap items-center gap-2">
                <Input
                  value={keyLabel}
                  onChange={(e) => setKeyLabel(e.target.value)}
                  placeholder="Étiquette (ex. Perso)"
                  aria-label="Étiquette de la clé"
                  className="h-8 w-[150px] rounded-md border border-border bg-background px-2.5 text-[12.5px] outline-none placeholder:text-muted-foreground/60 focus-visible:border-hermes"
                />
                <Input
                  type="password"
                  autoComplete="new-password"
                  value={keySecret}
                  onChange={(e) => setKeySecret(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void handleAddKey();
                  }}
                  placeholder="Clé (sk-…)"
                  aria-label="Valeur de la clé"
                  className="h-8 min-w-[160px] flex-1 rounded-md border border-border bg-background px-2.5 font-mono text-[12.5px] outline-none placeholder:font-sans placeholder:text-muted-foreground/60 focus-visible:border-hermes"
                />
                <Button
                  type="button"
                  variant="primary"
                  onClick={handleAddKey}
                  disabled={!keySecret.trim() || addingKey}
                  className="h-8 cursor-pointer rounded-md bg-hermes-strong px-3 text-[12.5px] font-semibold text-hermes-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-hermes disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {addingKey ? "Ajout…" : "Ajouter"}
                </Button>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="flex-none text-[11px] font-semibold text-muted-foreground">
                  Adresse
                </span>
                <Input
                  value={keyEndpoint}
                  onChange={(e) => setKeyEndpoint(e.target.value)}
                  placeholder="https://…"
                  aria-label="Adresse utilisée pour ce fournisseur"
                  spellCheck={false}
                  className="h-8 min-w-[200px] flex-1 rounded-md border border-border bg-background px-2.5 font-mono text-[11px] outline-none placeholder:font-sans placeholder:text-muted-foreground/60 focus-visible:border-hermes"
                />
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
                Adresse où Hermes appelle {provider.name} — modifiable, enregistrée avec la clé.
              </p>
            </div>
          ) : null}
        </>
      ) : null}
    </>
  );
}

/** Réglages avancés : adresse + ordre d'utilisation des clés. */
function ReglagesAvancesFournisseur(props: {
  showAdv: boolean;
  setShowAdv: Dispatch<SetStateAction<boolean>>;
  advEndpoint: string;
  setAdvEndpoint: Dispatch<SetStateAction<string>>;
  handleSaveAdvEndpoint: () => Promise<void>;
  savingBase: boolean;
  endpoint: string;
  hasDefault: boolean;
  provider: ProviderView;
  handleResetEndpoint: () => Promise<void>;
  isLlm: boolean;
  handleStrategy: (strategy: ProviderStrategy) => Promise<void>;
}) {
  const {
    showAdv,
    setShowAdv,
    advEndpoint,
    setAdvEndpoint,
    handleSaveAdvEndpoint,
    savingBase,
    endpoint,
    hasDefault,
    provider,
    handleResetEndpoint,
    isLlm,
    handleStrategy,
  } = props;
  return (
    <>
      <Button
        type="button"
        variant="ghost"
        onClick={() => setShowAdv((v) => !v)}
        aria-expanded={showAdv}
        className="mt-2.5 inline-flex h-auto cursor-pointer items-center gap-1 px-0 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-transparent hover:text-foreground focus-visible:outline-2 focus-visible:outline-hermes"
      >
        <ChevronDown
          className={cn("size-[12px] transition-transform", showAdv && "rotate-180")}
          strokeWidth={2}
        />
        Réglages avancés
      </Button>
      {showAdv ? (
        <div className="mt-2 rounded-md bg-muted/60 px-3 py-2.5">
          {/* Endpoint éditable */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[12.5px] font-medium">
              Adresse
              <span className="block text-[11px] font-normal text-muted-foreground">
                où Hermes appelle ce fournisseur
              </span>
            </span>
            <div className="flex items-center gap-1.5">
              <Input
                value={advEndpoint}
                onChange={(e) => setAdvEndpoint(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void handleSaveAdvEndpoint();
                }}
                placeholder="https://…"
                aria-label="Adresse du fournisseur"
                spellCheck={false}
                className="h-8 w-[min(300px,100%)] rounded-md border border-border bg-background px-2.5 font-mono text-[11px] outline-none placeholder:font-sans placeholder:text-muted-foreground/60 focus-visible:border-hermes"
              />
              <Button
                type="button"
                variant="primary"
                onClick={handleSaveAdvEndpoint}
                disabled={savingBase || !advEndpoint.trim() || advEndpoint.trim() === endpoint}
                className="h-8 cursor-pointer rounded-md bg-hermes-strong px-2.5 text-[11px] font-semibold text-hermes-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-hermes disabled:cursor-not-allowed disabled:opacity-40"
              >
                {savingBase ? "…" : "Enregistrer"}
              </Button>
              {hasDefault && provider.baseUrl ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleResetEndpoint}
                  disabled={savingBase}
                  title="Revenir à l'adresse par défaut"
                  aria-label="Revenir à l'adresse par défaut"
                  className="flex size-[30px] cursor-pointer items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:border-hermes hover:text-hermes-text focus-visible:outline-2 focus-visible:outline-hermes disabled:cursor-wait disabled:opacity-40"
                >
                  <RotateCcw className="size-[13px]" strokeWidth={2} />
                </Button>
              ) : null}
            </div>
          </div>

          {/* Ordre d'utilisation des clés (LLM) */}
          {isLlm && !provider.keyless ? (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5">
              <span className="text-[12.5px] font-medium">
                Ordre d&apos;utilisation des clés
                <span className="block text-[11px] font-normal text-muted-foreground">
                  comment choisir la prochaine clé quand il faut changer
                </span>
              </span>
              {/* Le segmenté partagé du repo (audit C1.3) : radiogroup
                  accessible — flèches pour naviguer, tabindex roving. */}
              <Segmented
                ariaLabel="Ordre d'utilisation des clés"
                options={(Object.keys(STRATEGY_LABELS) as ProviderStrategy[]).map((s) => ({
                  value: s,
                  label: STRATEGY_LABELS[s].label,
                }))}
                value={provider.strategy}
                onChange={(v) => void handleStrategy(v as ProviderStrategy)}
              />
            </div>
          ) : null}
        </div>
      ) : null}
    </>
  );
}

// ── Une carte fournisseur (porte-clés) ───────────────────────────────

function ProviderCard({ provider, api }: { provider: ProviderView; api: ProvidersApi }) {
  const { toast } = useToast();
  const [showAddKey, setShowAddKey] = useState(false);
  const [keyLabel, setKeyLabel] = useState("");
  const [keySecret, setKeySecret] = useState("");
  const [keyEndpoint, setKeyEndpoint] = useState("");
  const [addingKey, setAddingKey] = useState(false);
  const [showAdv, setShowAdv] = useState(false);
  const [advEndpoint, setAdvEndpoint] = useState("");
  const [savingBase, setSavingBase] = useState(false);
  const [testing, setTesting] = useState<Set<string>>(new Set());
  // Lot audit 2026-11-21 : suppressions gardées par ConfirmDestructiveDialog.
  const [pendingRemoveKey, setPendingRemoveKey] = useState<{ id: string; label: string } | null>(null);
  const [pendingRemoveProvider, setPendingRemoveProvider] = useState(false);
  const status = providerCardStatus(provider);
  const isLlm = provider.kind === "llm";
  const isEngine = provider.origin === "engine";
  const endpoint = effectiveBaseUrl(provider, api);
  const hasDefault = api.catalog.some((c) => c.name === provider.name);

  // Les champs endpoint suivent le fournisseur (bascule automatique z.ai
  // au test, édition depuis un autre champ) : ajustement d'état pendant le
  // rendu (motif React officiel) — un effet appelant setState synchronement
  // est interdit par la règle react-hooks/set-state-in-effect.
  // Lot audit : un champ EN COURS D'ÉDITION (≠ ancienne valeur suivie) n'est
  // plus écrasé par un broadcast arrivant pendant la saisie.
  const [prevEndpoint, setPrevEndpoint] = useState(endpoint);
  if (endpoint !== prevEndpoint) {
    setPrevEndpoint(endpoint);
    setKeyEndpoint((v) => (v === prevEndpoint ? endpoint : v));
    setAdvEndpoint((v) => (v === prevEndpoint ? endpoint : v));
  }

  const handleAddKey = async () =>
    ajouterCle({
      keySecret,
      addingKey,
      setAddingKey,
      keyEndpoint,
      endpoint,
      api,
      provider,
      toast,
      keyLabel,
      setKeyLabel,
      setKeySecret,
      setShowAddKey,
    });

  const handleTest = async (keyId: string) =>
    testerCle(keyId, { testing, setTesting, api, toast, provider });

  const handleRemoveKey = async (keyId: string, label: string) =>
    retirerCle(keyId, label, { api, toast });

  const handleRemoveProvider = async () =>
    retirerFournisseur({ api, provider, toast });

  const handleStrategy = async (strategy: ProviderStrategy) =>
    appliquerStrategie(strategy, { api, provider, toast });

  const handleSaveAdvEndpoint = async () =>
    enregistrerAdresseAvancee({ savingBase, advEndpoint, endpoint, setSavingBase, api, provider, toast });

  const handleResetEndpoint = async () =>
    reinitialiserAdresse({ savingBase, setSavingBase, api, provider, toast });

  const keyCount = provider.keys.length;

  return (
    <div className="mb-2.5 rounded-xl border border-border bg-card px-4 py-3.5">
      {/* En-tête : icône + nom + pastille + endpoint */}
      <EnTeteCarte
        isLlm={isLlm}
        provider={provider}
        status={status}
        endpoint={endpoint}
        keyCount={keyCount}
        retirable={!isEngine}
        setPendingRemoveProvider={setPendingRemoveProvider}
      />
      {/* Garde destructive — retire le fournisseur ET toutes ses clés. */}
      <GardesDestructives
        pendingRemoveProvider={pendingRemoveProvider}
        setPendingRemoveProvider={setPendingRemoveProvider}
        provider={provider}
        keyCount={keyCount}
        handleRemoveProvider={handleRemoveProvider}
        pendingRemoveKey={pendingRemoveKey}
        setPendingRemoveKey={setPendingRemoveKey}
        handleRemoveKey={handleRemoveKey}
      />

      {/* Porte-clés */}
      <ListeCles
        provider={provider}
        testable={!isEngine}
        testing={testing}
        handleTest={handleTest}
        setPendingRemoveKey={setPendingRemoveKey}
      />

      {/* + Ajouter une clé — avec le détail éditable de l'endpoint */}
      <FormulaireAjoutCle
        provider={provider}
        showAddKey={showAddKey}
        setShowAddKey={setShowAddKey}
        keyLabel={keyLabel}
        setKeyLabel={setKeyLabel}
        keySecret={keySecret}
        setKeySecret={setKeySecret}
        handleAddKey={handleAddKey}
        addingKey={addingKey}
        keyEndpoint={keyEndpoint}
        setKeyEndpoint={setKeyEndpoint}
      />

      {/* Réglages avancés : adresse + ordre d'utilisation des clés. Un
          fournisseur intégré au moteur n'a ni l'un ni l'autre côté interface
          (son adresse et sa clé vivent dans le .env du moteur). */}
      {isEngine ? null : (
      <ReglagesAvancesFournisseur
        showAdv={showAdv}
        setShowAdv={setShowAdv}
        advEndpoint={advEndpoint}
        setAdvEndpoint={setAdvEndpoint}
        handleSaveAdvEndpoint={handleSaveAdvEndpoint}
        savingBase={savingBase}
        endpoint={endpoint}
        hasDefault={hasDefault}
        provider={provider}
        handleResetEndpoint={handleResetEndpoint}
        isLlm={isLlm}
        handleStrategy={handleStrategy}
      />
      )}
    </div>
  );
}

// ── Feuilles de AddProviderPanel (audit CRAP 2026-11, P4-f) : corps VERBATIM
// découpés du HEAD (aucun renommage) ; les commentaires internes partent avec
// leurs corps. setters React, api, toast et valeurs lues passés en deps
// explicites sous le même nom.

function choisirPreset(
  value: string,
  deps: {
    entries: ProviderCatalogEntry[];
    setPreset: Dispatch<SetStateAction<string>>;
    setEndpoint: Dispatch<SetStateAction<string>>;
  }
) {
  const { entries, setPreset, setEndpoint } = deps;
    setPreset(value);
    const e = entries.find((x) => x.name === value) ?? null;
    setEndpoint(e?.defaultBaseUrl ?? "");
}

async function ajouterFournisseur(deps: {
  adding: boolean;
  endpoint: string;
  isCustom: boolean;
  presetValue: string;
  selected: ProviderCatalogEntry | null;
  api: ProvidersApi;
  kind: ProviderKind;
  setAdding: Dispatch<SetStateAction<boolean>>;
  toast: ToastFn;
  onClose: () => void;
}): Promise<void> {
  const { adding, endpoint, isCustom, presetValue, selected, api, kind, setAdding, toast, onClose } = deps;
    if (adding) return;
    const address = endpoint.trim();
    if (isCustom && !/^https?:\/\//i.test(address)) {
      toast({
        title: "Adresse requise",
        description: "Collez l'adresse complète du fournisseur (https://…).",
        variant: "destructive",
      });
      return;
    }
    setAdding(true);
    // Nom : valeur canonique du sélecteur, ou l'adresse collée (custom).
    // L'endpoint n'est envoyé que s'il diffère du défaut du fournisseur —
    // non modifié, le canon reste la référence.
    const name = isCustom ? address : presetValue;
    const sendBase =
      isCustom || (selected !== null && address !== (selected.defaultBaseUrl ?? ""))
        ? address
        : undefined;
    const res = await api.addProvider(name, kind, sendBase);
    setAdding(false);
    if (res === null) {
      toast({ title: "Ajout impossible", description: SILENT_SERVICE, variant: "destructive" });
      return;
    }
    if (res.error) {
      toast({ title: "Ajout impossible", description: res.error, variant: "destructive" });
      return;
    }
    toast({
      title: `${res.provider?.name ?? name} ajouté`,
      description: kind === "llm" ? "Ajoutez maintenant votre clé." : "Ajoutez sa clé.",
    });
    onClose();
}

// ── Blocs JSX de AddProviderPanel en composants feuille (P4-f) : props du même
// nom que les variables du panneau, corps VERBATIM — les fragments n'ajoutent
// aucun nœud, le DOM rendu est identique.

/** Sélecteur : fournisseur connu (catalogue) ou adresse personnalisée. */
function SelecteurFournisseur(props: {
  kind: ProviderKind;
  preset: string;
  presetValue: string;
  entries: ProviderCatalogEntry[];
  pick: (value: string) => void;
}) {
  const { kind, preset, presetValue, entries, pick } = props;
  return (
    <>
      <Label
        htmlFor="add-provider-select"
        className="block text-[11px] font-semibold text-muted-foreground"
      >
        {kind === "llm" ? "Fournisseur" : "Service"}
      </Label>
      <select
        id="add-provider-select"
        value={presetValue}
        onChange={(e) => pick(e.target.value)}
        className="mt-1 h-9 w-full cursor-pointer rounded-md border border-border bg-background px-2.5 text-[12.5px] outline-none focus-visible:border-hermes"
      >
        {preset === "__pending__" ? <option value="">Chargement…</option> : null}
        <optgroup label={kind === "llm" ? "Fournisseurs connus" : "Services connus"}>
          {entries.map((e) => (
            <option key={e.name} value={e.name}>
              {e.label}
            </option>
          ))}
        </optgroup>
        <optgroup label="Autre">
          <option value={CUSTOM_VALUE}>Adresse personnalisée (https://…)</option>
        </optgroup>
      </select>
    </>
  );
}

/** Accroche du fournisseur choisi : son slogan, et la note des deux portefeuilles z.ai. */
function AccrocheFournisseur(props: { selected: ProviderCatalogEntry | null }) {
  const { selected } = props;
  const zaiSelected = selected?.name === "z.ai" || selected?.name === "z.ai Coding Plan";

  return (
    <>
      {selected ? (
        <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
          {selected.tagline}
        </p>
      ) : null}
      {zaiSelected ? (
        <p className="mt-1.5 rounded-md bg-muted/70 px-2.5 py-2 text-[11px] leading-relaxed text-muted-foreground">
          z.ai sépare l&apos;argent en deux portefeuilles étanches : l&apos;API standard se
          paie au jeton (solde rechargeable), le GLM Coding Plan est un abonnement avec ses
          propres clés. Une clé ne fonctionne que sur la surface où elle a été créée — en cas
          de doute, testez la clé : Hermes basculera automatiquement sur le bon portefeuille.
        </p>
      ) : null}
    </>
  );
}

/** Champ de l'adresse (pré-remplie, modifiable) — Entrée valide l'ajout. */
function ChampAdresseFournisseur(props: {
  isCustom: boolean;
  endpoint: string;
  setEndpoint: Dispatch<SetStateAction<string>>;
  handleAdd: () => Promise<void>;
}) {
  const { isCustom, endpoint, setEndpoint, handleAdd } = props;
  return (
    <>
      <Label
        htmlFor="add-provider-endpoint"
        className="mt-2.5 block text-[11px] font-semibold text-muted-foreground"
      >
        {isCustom ? "Adresse du fournisseur" : "Adresse"}
      </Label>
      <Input
        id="add-provider-endpoint"
        value={endpoint}
        onChange={(e) => setEndpoint(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") void handleAdd();
        }}
        placeholder="https://…"
        aria-label="Adresse du fournisseur"
        spellCheck={false}
        className="mt-1 h-8 w-full rounded-md border border-border bg-background px-2.5 font-mono text-[12.5px] outline-none placeholder:font-sans placeholder:text-muted-foreground/60 focus-visible:border-hermes"
      />
      {!isCustom ? (
        <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
          Pré-remplie — modifiable (autre surface, proxy, serveur local).
        </p>
      ) : null}
    </>
  );
}

/** Pied : Annuler / Ajouter — désactivé tant que l'adresse personnalisée est invalide. */
function BoutonsAjoutFournisseur(props: {
  adding: boolean;
  isCustom: boolean;
  endpoint: string;
  onClose: () => void;
  handleAdd: () => Promise<void>;
}) {
  const { adding, isCustom, endpoint, onClose, handleAdd } = props;
  return (
      <div className="mt-2.5 flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="h-8 cursor-pointer rounded-md border border-border px-3 text-[12.5px] font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-hermes"
        >
          Annuler
        </Button>
        <Button
          type="button"
          variant="primary"
          onClick={handleAdd}
          disabled={adding || (isCustom && !/^https?:\/\//i.test(endpoint.trim()))}
          className="h-8 cursor-pointer rounded-md bg-hermes-strong px-3.5 text-[12.5px] font-semibold text-hermes-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-hermes disabled:cursor-not-allowed disabled:opacity-40"
        >
          {adding ? "Ajout…" : "Ajouter"}
        </Button>
      </div>
  );
}

// ── Panneau d'ajout : liste à sélectionner (v2.5) ────────────────────

function AddProviderPanel({
  kind,
  api,
  onClose,
}: {
  kind: ProviderKind;
  api: ProvidersApi;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const entries = api.catalog.filter((c) => c.kind === kind);
  // « __pending__ » le temps que le catalogue arrive du service (socket).
  const [preset, setPreset] = useState<string>("__pending__");
  const [endpoint, setEndpoint] = useState<string>("");

  // Ajustement d'état pendant le rendu (motif React officiel) : à l'arrivée
  // du catalogue (prop), on sème la première entrée — un effet appelant
  // setState synchronement est interdit par la règle react-hooks.
  if (preset === "__pending__" && entries.length > 0) {
    setPreset(entries[0].name);
    setEndpoint(entries[0].defaultBaseUrl ?? "");
  }

  const presetValue =
    preset === "__pending__" ? (entries.length > 0 ? entries[0].name : CUSTOM_VALUE) : preset;
  const selected = entries.find((e) => e.name === presetValue) ?? null;
  const isCustom = presetValue === CUSTOM_VALUE;
  const [adding, setAdding] = useState(false);

  const pick = (value: string) =>
    choisirPreset(value, { entries, setPreset, setEndpoint });

  const handleAdd = async () =>
    ajouterFournisseur({
      adding,
      endpoint,
      isCustom,
      presetValue,
      selected,
      api,
      kind,
      setAdding,
      toast,
      onClose,
    });


  return (
    <div className="mt-2.5 rounded-xl border border-border bg-card px-4 py-3.5">
      <SelecteurFournisseur
        kind={kind}
        preset={preset}
        presetValue={presetValue}
        entries={entries}
        pick={pick}
      />

      <AccrocheFournisseur
        selected={selected}
      />

      <ChampAdresseFournisseur
        isCustom={isCustom}
        endpoint={endpoint}
        setEndpoint={setEndpoint}
        handleAdd={handleAdd}
      />

      <BoutonsAjoutFournisseur
        adding={adding}
        isCustom={isCustom}
        endpoint={endpoint}
        onClose={onClose}
        handleAdd={handleAdd}
      />
    </div>
  );
}

// ── Le panneau (Fournisseurs ou Clés de services) ────────────────────

export function ProvidersSection({
  kind,
  api,
}: {
  kind: ProviderKind;
  api: ProvidersApi;
}) {
  const texts = TEXTS[kind];
  const [showAdd, setShowAdd] = useState(false);
  const list = api.providers.filter((p) => p.kind === kind);

  return (
    <section>
      <h1 className="text-[19px] font-bold tracking-tight">{texts.title}</h1>
      <p className="mt-1 mb-5 max-w-[520px] text-[12.5px] leading-relaxed text-muted-foreground">
        {texts.sub}
      </p>

      {list.map((p) => (
        <ProviderCard key={p.id} provider={p} api={api} />
      ))}
      {/* Lot audit : « aucun… configuré » ne s'affiche plus PENDANT le
          chargement (flash trompeur à chaque ouverture lente). */}
      {list.length === 0 && api.providersLoaded ? (
        <p className="mb-4 rounded-xl border border-dashed border-border px-4 py-5 text-center text-[12.5px] text-muted-foreground">
          Aucun {kind === "llm" ? "fournisseur" : "service"} configuré pour l&apos;instant.
        </p>
      ) : null}
      {list.length === 0 && !api.providersLoaded ? (
        <p className="mb-4 rounded-xl border border-dashed border-border px-4 py-5 text-center text-[12.5px] text-muted-foreground">
          Chargement…
        </p>
      ) : null}

      <div className="mt-1">
        <AddLine onClick={() => setShowAdd((v) => !v)} aria-expanded={showAdd}>
          {texts.addLabel}
        </AddLine>
      </div>
      {showAdd ? (
        kind === "service" ? (
          // v2.6 — plus de catalogue à parcourir : le même champ unifié
          // « nom ou adresse » (un nom connu crée la fiche ici ; la clé
          // s'ajoute ensuite dessus).
          <div className="mt-2.5">
            <AddAnything
              api={api}
              autoFocus
              hint="Tapez un nom connu (ex. tavily) — la fiche apparaît ici, sa clé s'ajoute dessus."
            />
          </div>
        ) : (
          <AddProviderPanel kind={kind} api={api} onClose={() => setShowAdd(false)} />
        )
      ) : null}

      {texts.note ? (
        <p className="mt-5 flex items-start gap-2 text-[12.5px] leading-relaxed text-muted-foreground">
          <Lock className="mt-[1px] size-[13px] flex-none" strokeWidth={2} />
          {texts.note}
        </p>
      ) : null}
    </section>
  );
}
