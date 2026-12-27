"use client";

// Appearance — ce que l'écran montre (report de la maquette, DESIGN-EPURE
// §78, chantier 1 lot 2) : Theme, puis deux groupes à plat — In the
// conversation, Columns. Un nom à gauche, UNE chose à droite, sans phrase sous
// la ligne. Tout est registre client à effet immédiat : rien ne s'écrit chez
// le moteur. « Steps in the conversation » et « Models in the steps » vivent
// ici depuis le chantier 5 (mêmes clés hermes.modes.*, quittées de la carte
// General des modes). Le registre dit « Sidebar width » et « Sidebar hidden
// (desktop) » ; l'écran dit la
// colonne, comme l'aperçu. Largeur, masquage : la même clé que le panneau de
// la page d'accueil et que son bouton d'en-tête — l'effet est immédiat.
import { useTheme } from "next-themes";
import { Segmented } from "@/components/shared/segmented";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { getSettingDef, readClientSetting } from "@/lib/settings";
import { SettingRow } from "@/components/settings/interface-section";
import { Section } from "@/components/settings/grille-commun";
import { useReglagesClient } from "@/components/settings/reglages-client";

export function AppearancePane() {
  // Le volet ne s'ouvre que sur interaction (post-hydration) : la valeur
  // du thème est donc toujours résolue lorsque ce composant est rendu.
  const { theme, setTheme } = useTheme();
  const write = useReglagesClient();

  // Lu à chaque rendu : un geste d'écriture, ici ou ailleurs, redessine.
  // Bornes ALIGNÉES sur page.tsx (revue 95) : le curseur s'arrêtait à 30 %
  // pendant que l'application autorisait 34 % — l'étiquette affichait une
  // valeur hors bornes que le curseur ne pouvait plus rattraper. La grille
  // a bougé, le curseur suit.
  const largeur = readClientSetting<number>("fork.ui.sidebar.width") ?? 19;
  const values = {
    width: Math.min(34, Math.max(12, Math.round(largeur))),
    hidden: readClientSetting<boolean>("fork.sidebar.hidden") ?? false,
    gauge: readClientSetting<boolean>("fork.context.gauge") !== false,
    showReasoning: readClientSetting<boolean>("fork.ui.showReasoning") !== false,
    showFlow: readClientSetting<boolean>("hermes.modes.showFlow") !== false,
    showModels: readClientSetting<boolean>("hermes.modes.showModels") !== false,
  };

  return (
    <section>
      <h1 className="text-[19px] font-bold tracking-tight">Appearance</h1>

      <div className="mt-3">
        <SettingRow label="Theme">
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
      </div>

      <Section libelle="In the conversation">
        {/* Les deux réglages d'affichage des modes vivent ici depuis le
            chantier 5 (DESIGN-EPURE §59, §86) : ce que l'écran montre. */}
        <SettingRow label="Steps in the conversation">
          <Switch
            aria-label="Steps in the conversation"
            checked={values.showFlow}
            onCheckedChange={(on) => write("hermes.modes.showFlow", on)}
          />
        </SettingRow>
        <SettingRow label="Models in the steps">
          <Switch
            aria-label="Models in the steps"
            checked={values.showModels}
            onCheckedChange={(on) => write("hermes.modes.showModels", on)}
          />
        </SettingRow>
        <SettingRow label={getSettingDef("fork.ui.showReasoning")!.label}>
          <Switch
            aria-label="Show reasoning"
            checked={values.showReasoning}
            onCheckedChange={(on) => write("fork.ui.showReasoning", on)}
          />
        </SettingRow>
        <SettingRow label={getSettingDef("fork.context.gauge")!.label}>
          <Switch
            aria-label="Context gauge"
            checked={values.gauge}
            onCheckedChange={(on) => write("fork.context.gauge", on)}
          />
        </SettingRow>
      </Section>

      <Section libelle="Columns">
        <SettingRow label="Conversations column width">
          <div className="flex w-[196px] flex-none items-center gap-2.5">
            <Slider
              aria-label="Column width"
              value={[values.width]}
              min={12}
              max={34}
              step={1}
              onValueChange={([v]) => write("fork.ui.sidebar.width", v)}
              className="flex-1"
            />
            <span className="w-[38px] flex-none text-right text-[11px] font-semibold tabular-nums text-hermes-text">
              {values.width}%
            </span>
          </div>
        </SettingRow>
        <SettingRow label="Conversations column hidden">
          <Switch
            aria-label="Conversations column hidden"
            checked={values.hidden}
            onCheckedChange={(on) => write("fork.sidebar.hidden", on)}
          />
        </SettingRow>
      </Section>
    </section>
  );
}
