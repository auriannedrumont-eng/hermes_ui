// General — les petits services de l'application (report de la maquette,
// DESIGN-EPURE §78, chantier 1 lot 2) : Notifications et Keyboard shortcuts,
// à plat — un nom à gauche, UNE chose à droite, sans phrase sous la ligne.
// Le fichier garde son nom d'origine : l'id de l'entrée est « interface », et
// SettingRow y vit — la ligne de réglage que Modèles, Appearance et
// Conversations importent aussi.
//
// Les deux interrupteurs règlent des effets qui jouaient déjà sans réglage
// (lib/notify.ts, page d'accueil) : son de fin de réponse, clignotement du
// titre de l'onglet — la page en arrière-plan seulement. Les trois raccourcis
// se lisent, ils ne se changent pas : ce sont ceux de gesteClavier (page
// d'accueil) ; « Ctrl » vaut aussi « Cmd ».
"use client";

import { Switch } from "@/components/ui/switch";
import { Kbd } from "@/components/ui/kbd";
import { getSettingDef, readClientSetting } from "@/lib/settings";
import { Section } from "@/components/settings/grille-commun";
import { useReglagesClient } from "@/components/settings/reglages-client";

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

// ── Section General (registres client — effet immédiat) ──────────────

export function GeneralPane() {
  const write = useReglagesClient();
  // Lu à chaque rendu : un geste d'écriture, ici ou ailleurs, redessine.
  const sound = readClientSetting<boolean>("fork.notify.sound") !== false;
  const flash = readClientSetting<boolean>("fork.notify.flash") !== false;

  return (
    <section>
      <h1 className="text-[19px] font-bold tracking-tight">General</h1>

      <Section libelle="Notifications">
        <SettingRow label={getSettingDef("fork.notify.sound")!.label}>
          <Switch
            aria-label="End-of-response sound"
            checked={sound}
            onCheckedChange={(on) => write("fork.notify.sound", on)}
          />
        </SettingRow>
        <SettingRow label={getSettingDef("fork.notify.flash")!.label}>
          <Switch
            aria-label="Flash the tab title when a response ends"
            checked={flash}
            onCheckedChange={(on) => write("fork.notify.flash", on)}
          />
        </SettingRow>
        <p className="pt-3 text-[12.5px] leading-relaxed text-muted-foreground">
          Sound and flash play when Hermes Web is in the background.
        </p>
      </Section>

      <Section libelle="Keyboard shortcuts">
        <SettingRow label="New conversation">
          <Kbd>Ctrl+Shift+O</Kbd>
        </SettingRow>
        <SettingRow label="Open the command palette">
          <Kbd>Ctrl+K</Kbd>
        </SettingRow>
        <SettingRow label="Close the open panel, else stop the response">
          <Kbd>Esc</Kbd>
        </SettingRow>
      </Section>
    </section>
  );
}
