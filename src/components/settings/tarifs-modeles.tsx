// Les prix des jetons (F-21) — tarifs $/M déclarés par l'utilisatrice,
// persistés dans le registre. Nés dans l'entrée « Models » du rail ; au report
// de la maquette (chantier 3 lot 1 — DESIGN-EPURE §81, décision du 26/12 :
// « prix des tokens sous Hermes › Model ») ils vivent dans la ligne « Token
// prices » du bloc Model de l'entrée Hermes. Le code est celui d'origine.
"use client";

import { useState } from "react";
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
import { X } from "lucide-react";
import type { ModelOption } from "@/lib/chat-types";
import { PRICING_KEY, type PricingMap, parseModelLabel } from "@/lib/pricing";
import { useModelPricing, usePricingState } from "@/hooks/use-pricing";
import { emitAck } from "@/lib/emit-ack";

// Tarif $/M affiché sans perdre les petites valeurs (0,0005 s'affichait
// « 0,001 » voire « 0 » avec toLocaleString par défaut — même logique que
// formatUsd, sans le suffixe $).
const formatTarif = (n: number): string => {
  if (n > 0 && n < 0.0001) return "< 0.0001";
  if (n >= 1)
    return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return n.toLocaleString("en-US", { minimumFractionDigits: 4, maximumFractionDigits: 4 });
};

export function TarifsModeles({ models }: { models: ModelOption[] }) {
  const { toast } = useToast();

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

  return (
    <div>
      <p className="max-w-[520px] text-[12.5px] leading-snug text-muted-foreground">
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
        <p className="mt-2 text-[11px] text-muted-foreground">Loading pricing…</p>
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
  );
}
