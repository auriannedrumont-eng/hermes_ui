// Section Interface — extraite de settings-panel.tsx (découpage 2026-11,
// FORK.md §10). Registres client à effet immédiat (thème, conversations
// par défaut, comportements de la sidebar). Contient SettingRow (ligne de
// réglage : libellé, description, contrôle à droite), partagée avec la
// section Modèles.
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import { useTheme } from "next-themes";
import { Segmented } from "@/components/shared/segmented";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getSettingDef,
  onSettingsChanged,
  ouDefaut,
  readClientSetting,
  writeClientSetting,
} from "@/lib/settings";
import { emitAck } from "@/lib/emit-ack";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import type { Project } from "@/lib/chat-types";

// ── Libellés FR des valeurs brutes du registre (présentation seule) ──
const SORT_LABELS: Record<string, string> = {
  updated: "Recent",
  created: "Created",
  title: "Name",
};

// Clé serveur du verrou « première conversation rangée » (2026-11-25) :
// la VRAIE valeur vit dans la table settings du service (settings:get/set) —
// le registre n'en documente que la forme. Chaîne vide = non défini.
const DEFAULT_PROJECT_KEY = "hermes.conversations.defaultProject";

export function SettingRow({
  label,
  description,
  children,
}: {
  label: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-7 gap-y-2 border-b border-border py-3 last:border-b-0">
      {/* Lot audit : min-width de lisibilité — à 375 px le texte se
          comprimait à un mot par ligne au profit du contrôle ; en dessous
          de 200 px disponibles, le contrôle passe À LA LIGNE SUIVANTE
          (flex-wrap) au lieu d'écraser le texte. */}
      <div className="min-w-[200px] flex-1">
        <div className="text-[14px] font-medium">{label}</div>
        {description ? (
          <div className="mt-px max-w-[480px] text-[12.5px] leading-snug text-muted-foreground">
            {description}
          </div>
        ) : null}
      </div>
      {children}
    </div>
  );
}

// ── Section Interface (registres client — effet immédiat) ────────────

/** Réponse de settings:get → id du dossier par défaut (null = service muet). */
function surDossierParDefaut(setter: Dispatch<SetStateAction<string | null>>) {
  return (res: { value?: unknown } | null) => {
    setter(res === null ? null : typeof res.value === "string" ? res.value : "");
  };
}

export function InterfacePane({ projects }: { projects: Project[] }) {
  const { toast } = useToast();
  // Le volet ne s'ouvre que sur interaction (post-hydration) : la valeur
  // du thème est donc toujours résolue lorsque ce composant est rendu.
  const { theme, setTheme } = useTheme();
  const [rev, setRev] = useState(0);
  useEffect(() => onSettingsChanged(() => setRev((r) => r + 1)), []);

  // ── Verrou « dossier des premières conversations » (2026-11-25) ──
  // Réglage SERVEUR (table settings du service) : l'id du dossier où la
  // première conversation doit naître. Tant que la valeur est vide, le
  // service REFUSE conversations:create sans projectId — l'écran montre ici
  // un sélecteur qui dit où définir. Lecture au montage + relecture au
  // retour de chaque écriture (l'ack fait foi).
  const [defaultProjectId, setDefaultProjectId] = useState<string | null>(null);
  useEffect(() => {
    // L'état suit la réponse dans un .then (corps en feuille de module,
    // patron surJournal) : jamais d'écriture synchrone depuis un effet.
    void emitAck<{ value?: unknown }>("settings:get", {
      key: DEFAULT_PROJECT_KEY,
    }).then(surDossierParDefaut(setDefaultProjectId));
  }, []);

  const saveDefaultProject = useCallback(
    async (value: string) => {
      const res = await emitAck<{ ok?: boolean; error?: string }>(
        "settings:set",
        { key: DEFAULT_PROJECT_KEY, value }
      );
      if (res?.ok) {
        setDefaultProjectId(value);
        toast({ title: "Default folder saved" });
      } else {
        toast({
          title: "Setting not saved",
          description: res?.error ?? "The service rejected the value.",
          variant: "destructive",
        });
      }
    },
    [toast]
  );

  // Lot audit : écriture localStorage en échec (quota, navigation privée) =
  // feedback visible — avant, le clic était mort sans message.
  const write = (key: string, value: unknown) => {
    if (!writeClientSetting(key, value)) {
      toast({
        title: "Setting not saved",
        description: "Local storage is unavailable (private browsing, quota reached).",
        variant: "destructive",
      });
    }
  };

  const values = useMemo(() => {
    return {
      width: readClientSetting<number>("fork.ui.sidebar.width"),
      sort: ouDefaut(readClientSetting<string>("fork.projects.sort"), "updated"),
      gauge: readClientSetting<boolean>("fork.context.gauge"),
      showReasoning: readClientSetting<boolean>("fork.ui.showReasoning"),
    };
  }, [rev]);

  return (
    <section>
      <h1 className="text-[19px] font-bold tracking-tight">General</h1>
      <p className="mt-1 mb-5 max-w-[520px] text-[12.5px] leading-relaxed text-muted-foreground">
        How this interface feels — applied as soon as you click.
      </p>

      <SettingRow
        label="Theme"
        description="The look of the interface, light or dark."
      >
        <Segmented
          ariaLabel="Theme"
          options={[
            { value: "system", label: "System" },
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
          ]}
          value={theme ?? "system"}
          onChange={setTheme}
        />
      </SettingRow>

      <SettingRow
        label={getSettingDef("fork.ui.sidebar.width")!.label}
        description="The conversations column, on the left of the screen."
      >
        <div className="flex w-[196px] flex-none items-center gap-2.5">
          <Slider
            aria-label="Column width"
            // Bornes ALIGNÉES sur page.tsx (revue 95) : le curseur s'arrêtait
            // à 30 % pendant que l'application autorisait 34 % — l'étiquette
            // affichait une valeur hors bornes que le curseur ne pouvait
            // plus rattraper. Maquette ligne 448 : min 12, max 30 ; la
            // grille a bougé, le curseur suit.
            value={[Math.min(34, Math.max(12, Math.round(values.width ?? 19)))]}
            min={12}
            max={34}
            step={1}
            onValueChange={([v]) => write("fork.ui.sidebar.width", v)}
            className="flex-1"
          />
          <span className="w-[38px] flex-none text-right text-[11px] font-semibold tabular-nums text-hermes-text">
            {Math.round(Math.min(34, Math.max(12, values.width ?? 19)))}%
          </span>
        </div>
      </SettingRow>

      <SettingRow
        label="Conversation order"
        description="Within each project — most recent first, by creation date or by name."
      >
        <Select
          value={values.sort}
          onValueChange={(v) => write("fork.projects.sort", v)}
        >
          <SelectTrigger
            aria-label="Conversation order within a project"
            className="h-8 w-[150px] max-w-full rounded-md bg-background px-[11px] text-[12.5px] font-medium hover:border-hermes focus-visible:ring-hermes/50"
          >
            <SelectValue placeholder="Recent" />
          </SelectTrigger>
          <SelectContent>
            {(getSettingDef("fork.projects.sort")!.options ?? []).map((v) => (
              <SelectItem key={v} value={v}>
                {SORT_LABELS[v] ?? v}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SettingRow>

      <SettingRow
        label="Folder for first conversations"
        description={
          projects.length === 0
            ? "No folder exists yet — create one in the sidebar (📁↓) to start a first conversation."
            : "The very first conversation starts in this folder; the ones after it stay free. Until a folder is chosen, the first conversation is blocked."
        }
      >
        <Select
          value={defaultProjectId || undefined}
          onValueChange={(v) => void saveDefaultProject(v)}
          disabled={projects.length === 0}
        >
          <SelectTrigger
            aria-label="Folder for first conversations"
            className="h-8 w-[190px] max-w-full rounded-md bg-background px-[11px] text-[12.5px] font-medium hover:border-hermes focus-visible:ring-hermes/50"
          >
            <SelectValue
              placeholder={
                defaultProjectId === null ? "…" : "To set (required)"
              }
            />
          </SelectTrigger>
          <SelectContent>
            {projects.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SettingRow>

      <SettingRow
        label={getSettingDef("fork.context.gauge")!.label}
        description="Shows the remaining space in the conversation around the send button."
      >
        <Switch
          aria-label="Context gauge"
          checked={values.gauge !== false}
          onCheckedChange={(on) => write("fork.context.gauge", on)}
        />
      </SettingRow>

      <SettingRow
        label={getSettingDef("fork.ui.showReasoning")!.label}
        description="Shows the model's reasoning before each response."
      >
        <Switch
          aria-label="Show reasoning"
          checked={values.showReasoning !== false}
          onCheckedChange={(on) => write("fork.ui.showReasoning", on)}
        />
      </SettingRow>
    </section>
  );
}

// ── Section Modèles (catalogue vivant) ───────────────────────────────
