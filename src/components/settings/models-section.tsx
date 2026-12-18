// Section Modèles — extraite de settings-panel.tsx (découpage 2026-11,
// FORK.md §10). Catalogue vivant du service + tarifs F-21 (jetons &
// coût par modèle, persistés dans le registre).
"use client";

import { useEffect, useMemo, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Segmented } from "@/components/shared/segmented";
import { X } from "lucide-react";
import { SettingRow } from "@/components/settings/interface-section";
import { onSettingsChanged, readClientSetting, writeClientSetting } from "@/lib/settings";
import { GENERIC_EFFORTS, type ModelOption } from "@/lib/chat-types";
import { PRICING_KEY, type PricingMap, parseModelLabel } from "@/lib/pricing";
import { useModelPricing, usePricingState } from "@/hooks/use-pricing";
import { emitAck } from "@/lib/emit-ack";

// ── Libellés FR des valeurs brutes du registre (présentation seule) ──
const EFFORT_LABELS: Record<string, string> = {
  off: "Off",
  low: "Low",
  medium: "Medium",
  high: "High",
  max: "Max",
  standard: "Standard",
  minimal: "Minimal",
};

// Tarif $/M affiché sans perdre les petites valeurs (0,0005 s'affichait
// « 0,001 » voire « 0 » avec toLocaleString par défaut — même logique que
// formatUsd, sans le suffixe $).
const formatTarif = (n: number): string => {
  if (n > 0 && n < 0.0001) return "< 0.0001";
  if (n >= 1)
    return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return n.toLocaleString("en-US", { minimumFractionDigits: 4, maximumFractionDigits: 4 });
};

export function ModelesPane({
  models,
  selectedModel,
}: {
  models: ModelOption[];
  selectedModel: string | null;
}) {
  const [rev, setRev] = useState(0);
  const { toast } = useToast();
  useEffect(() => onSettingsChanged(() => setRev((r) => r + 1)), []);

  const effort = useMemo(() => readClientSetting<string>("hermes.reasoning.effort"), [rev]);
  const effortOptions = useMemo(() => {
    const m = models.find((x) => x.id === selectedModel);
    const scale = m?.efforts?.length ? m.efforts : GENERIC_EFFORTS;
    return scale.map((v) => ({ value: v, label: EFFORT_LABELS[v] ?? v }));
  }, [models, selectedModel]);
  const activeEffort =
    effort && effortOptions.some((o) => o.value === effort) ? effort : null;

  // Tarifs (F-21) : déclarés ici, appliqués au coût des réponses.
  // Lot audit 2026-11-21 : `pricingLoaded` garde TOUTE écriture tant que la
  // map serveur n'a pas été lue — ajouter/retirer un tarif pendant le
  // chargement écrivait une map neuve et effaçait tous les tarifs existants.
  const pricing = useModelPricing();
  const { loaded: pricingLoaded, error: pricingError } = usePricingState();
  const [tarifModel, setTarifModel] = useState<string>("");
  const [tarifInput, setTarifInput] = useState("");
  const [tarifOutput, setTarifOutput] = useState("");

  const savePricing = async (next: PricingMap) => {
    if (!pricingLoaded) return;
    // Lot 5 + lot 2026-11-21 : ack vérifié ET chien de garde — un service
    // muet (socket coupée) ne laisse plus croire à une sauvegarde réussie.
    const res = await emitAck<{ ok?: boolean; error?: string }>("settings:set", {
      key: PRICING_KEY,
      value: JSON.stringify(next),
    });
    if (res === null) {
      toast({
        title: "Pricing not saved",
        description: "The service didn't respond (8 s). Try again once the connection is back.",
        variant: "destructive",
      });
      return;
    }
    if (res.error) {
      toast({ title: "Pricing not saved", description: res.error, variant: "destructive" });
    }
  };
  const parseFloatFr = (raw: string): number | null => {
    const n = Number(raw.trim().replace(",", "."));
    return raw.trim() !== "" && Number.isFinite(n) && n >= 0 ? n : null;
  };
  const tarifIn = parseFloatFr(tarifInput);
  const tarifOut = parseFloatFr(tarifOutput);
  const canAdd = !!tarifModel && tarifIn !== null && tarifOut !== null && pricingLoaded;
  const addTarif = () => {
    if (!canAdd) return;
    void savePricing({ ...pricing, [tarifModel]: { input: tarifIn!, output: tarifOut! } });
    setTarifModel("");
    setTarifInput("");
    setTarifOutput("");
  };
  const labelOf = (id: string) =>
    models.find((m) => m.id === id)?.label ?? parseModelLabel(id)?.id ?? id;

  const windowLabel = (m: ModelOption) => {
    if (!m.contextWindow) return m.provider;
    const cw = m.contextWindow;
    // 1 500 000 jetons s'affichait « 2M » (Math.round) — décimale si besoin.
    const w =
      cw >= 1e6
        ? `${(cw / 1e6).toLocaleString("en-US", { maximumFractionDigits: 1 })}M`
        : `${Math.round(cw / 1000)}k`;
    return `${m.provider} · context window ${w}`;
  };

  return (
    <section>
      <h1 className="text-[19px] font-bold tracking-tight">Models</h1>
      <p className="mt-1 mb-5 max-w-[520px] text-[12.5px] leading-relaxed text-muted-foreground">
        Who answers, who works in the background, and with how much effort.
      </p>

      <SettingRow
        label="Main model"
        description="The model for new conversations — the one in the composer stays the one of the current conversation."
      >
        <Select
          value={selectedModel ?? undefined}
          onValueChange={(id) => writeClientSetting("hermes.model", id)}
        >
          <SelectTrigger
            aria-label="Main model"
            className="h-8 w-[230px] max-w-full rounded-md bg-background px-[11px] text-[12.5px] font-medium hover:border-hermes focus-visible:ring-hermes/50"
          >
            <SelectValue placeholder="Service model" />
          </SelectTrigger>
          <SelectContent className="max-h-[280px]">
            {models.map((m) => (
              <SelectItem key={m.id} value={m.id} className="py-2">
                <span className="flex flex-col items-start gap-0.5">
                  <span className="text-[12.5px] font-medium">{m.label}</span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {windowLabel(m)}
                  </span>
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SettingRow>

      <SettingRow
        label="Reasoning effort"
        description="How deeply the model thinks before answering — the levels offered depend on the chosen model."
      >
        <Segmented
          ariaLabel="Reasoning effort"
          options={effortOptions}
          value={activeEffort}
          onChange={(v) => writeClientSetting("hermes.reasoning.effort", v)}
        />
      </SettingRow>

      {/* F-21 — tarifs déclarés par l'utilisatrice : le coût des réponses
          est calculé à partir d'EUX (jamais deviné) et affiché par bulle. */}
      <div className="border-b border-border py-3">
        <div className="text-[14px] font-medium">Model pricing</div>
        <p className="mt-px max-w-[520px] text-[12.5px] leading-snug text-muted-foreground">
          Prices in $ per million tokens (input, output) — the cost of each
          response shows under its bubble.
        </p>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <Select value={tarifModel || undefined} onValueChange={setTarifModel}>
            <SelectTrigger
              aria-label="Model to price"
              className="h-8 w-[210px] max-w-full rounded-md bg-background px-[11px] text-[12.5px] font-medium hover:border-hermes focus-visible:ring-hermes/50"
            >
              <SelectValue placeholder="Model to price" />
            </SelectTrigger>
            <SelectContent className="max-h-[240px]">
              {models.map((m) => (
                <SelectItem key={m.id} value={m.id} className="py-2">
                  {m.label} · {m.provider}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Label className="sr-only" htmlFor="tarif-input">Input price ($/M tokens)</Label>
          <Input
            id="tarif-input"
            inputMode="decimal"
            placeholder="input $/M"
            value={tarifInput}
            onChange={(e) => setTarifInput(e.target.value)}
            className="h-8 w-[110px] rounded-md border border-border bg-background px-2.5 text-right text-[12.5px] tabular-nums outline-none focus-visible:border-hermes"
          />
          <Label className="sr-only" htmlFor="tarif-output">Output price ($/M tokens)</Label>
          <Input
            id="tarif-output"
            inputMode="decimal"
            placeholder="output $/M"
            value={tarifOutput}
            onChange={(e) => setTarifOutput(e.target.value)}
            className="h-8 w-[110px] rounded-md border border-border bg-background px-2.5 text-right text-[12.5px] tabular-nums outline-none focus-visible:border-hermes"
          />
          <Button
            type="button"
            variant="primary"
            onClick={addTarif}
            disabled={!canAdd}
            className="h-8 cursor-pointer rounded-md bg-hermes-strong px-3 text-[12.5px] font-medium text-hermes-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            Add
          </Button>
        </div>
        {pricingError ? (
          <p className="mt-2 text-[11px] font-medium text-warning" role="alert">
            The service didn't respond — saved pricing isn't loaded. Setting
            prices is blocked so nothing gets overwritten.
          </p>
        ) : !pricingLoaded ? (
          <p className="mt-2 text-[11px] text-muted-foreground">
            Loading pricing…
          </p>
        ) : Object.keys(pricing).length > 0 ? (
          <ul className="mt-2.5 grid gap-1">
            {Object.entries(pricing).map(([id, p]) => (
              <li
                key={id}
                className="flex items-center justify-between gap-3 rounded-lg border border-border/70 bg-muted/40 px-2.5 py-1.5 text-[12.5px]"
              >
                <span className="min-w-0 flex-1 truncate font-medium">{labelOf(id)}</span>
                <span className="flex-none tabular-nums text-muted-foreground">
                  input {formatTarif(p.input)} · output {formatTarif(p.output)} $/M
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  aria-label={`Remove the price for ${labelOf(id)}`}
                  onClick={() => {
                    const next = { ...pricing };
                    delete next[id];
                    void savePricing(next);
                  }}
                  className="flex h-6 w-6 flex-none cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-[11px] text-muted-foreground">
            No pricing set — a response's cost shows as soon as its model has one.
          </p>
        )}
      </div>
    </section>
  );
}

