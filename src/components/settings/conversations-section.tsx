"use client";

// Conversations — où les conversations naissent et comment elles se lisent
// (report de la maquette, DESIGN-EPURE §78, chantier 1 lot 2 puis chantier 5,
// §86). Quatre groupes, aux places de l'aperçu : Working folder — le dossier
// où naît la première conversation ; New conversations — le mode de départ ;
// History — l'ordre des conversations dans un dossier ; Models & prompts —
// un lien vers Presets, où vivent les favoris et les prompts (un réglage vit
// à un endroit : l'autre endroit porte un lien). Les plis de l'aperçu sans
// source dans l'application (Composer, Voice, During a turn, Documents,
// Usage statistics) ne se dessinent pas.
import { useCallback, useEffect, useState, type Dispatch, type SetStateAction } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { emitAck } from "@/lib/emit-ack";
import { MODES, resolveMode } from "@/lib/modes";
import { useToast } from "@/hooks/use-toast";
import { getSettingDef, ouDefaut, readClientSetting } from "@/lib/settings";
import type { ConversationMode, Project } from "@/lib/chat-types";
import { SettingRow } from "@/components/settings/interface-section";
import { Section } from "@/components/settings/grille-commun";
import { LienRenvoi } from "@/components/settings/plis";
import { useReglagesClient } from "@/components/settings/reglages-client";

// ── Libellés à l'écran des valeurs brutes du registre (présentation seule) ──
const SORT_LABELS: Record<string, string> = {
  updated: "Recent",
  created: "Created",
  title: "Name",
};

// Clé serveur du verrou « première conversation rangée » (2026-11-25) :
// la VRAIE valeur vit dans la table settings du service (settings:get/set) —
// le registre n'en documente que la forme. Chaîne vide = non défini.
const DEFAULT_PROJECT_KEY = "hermes.conversations.defaultProject";

const CLASSE_MENU = "h-8 w-[190px] max-w-full rounded-md bg-background px-[11px] text-[12.5px] font-medium hover:border-hermes focus-visible:ring-hermes/50";

/** Réponse de settings:get → id du dossier par défaut (null = service muet). */
function surDossierParDefaut(setter: Dispatch<SetStateAction<string | null>>) {
  return (res: { value?: unknown } | null) => {
    setter(res === null ? null : typeof res.value === "string" ? res.value : "");
  };
}

/** La note d'ÉTAT sous « Working folder » : elle ne paraît que tant que le
 *  réglage manque — et disparaît dès qu'un dossier est choisi. La liste des
 *  dossiers n'a pas pu être lue (service muet) : la note le dit, au lieu de
 *  dire « aucun dossier ». */
const NOTES_DOSSIER = {
  muet: "The service didn't respond (8 s).",
  aucun: "Create a folder in the sidebar to start a first conversation.",
  vide: "Until a folder is chosen, the first conversation is blocked.",
} as const;

function casDossier(aucunDossier: boolean, choix: string | null): keyof typeof NOTES_DOSSIER | null {
  if (aucunDossier) return choix === null ? "muet" : "aucun";
  return choix === "" ? "vide" : null;
}

function noteDossier(aucunDossier: boolean, choix: string | null) {
  const cas = casDossier(aucunDossier, choix);
  if (!cas) return null;
  return (
    <p className="pt-3 text-[12.5px] leading-relaxed text-muted-foreground">{NOTES_DOSSIER[cas]}</p>
  );
}

/** Les deux liens de « Models & prompts » : les prompts par mode vivent dans
 *  Modes, les presets dans Presets (la loi des trois familles). */
function LiensModelsPrompts({ onNavigate }: { onNavigate?: (id: string) => void }) {
  if (!onNavigate) return null;
  return (
    <>
      <LienRenvoi nom="Mode instructions" place="Modes" surOuvrir={() => onNavigate("modes")} />
      <LienRenvoi nom="Complete presets" place="Presets" surOuvrir={() => onNavigate("profils")} />
    </>
  );
}

export function ConversationsPane({
  projects,
  onNavigate,
}: {
  projects: Project[];
  /** Ouvre une autre entrée (Presets, pour les favoris et les prompts). */
  onNavigate?: (id: string) => void;
}) {
  const { toast } = useToast();
  const write = useReglagesClient();

  // ── Verrou « dossier des premières conversations » (2026-11-25) ──
  // Réglage SERVEUR (table settings du service) : l'id du dossier où la
  // première conversation doit naître. Tant que la valeur est vide, le
  // service REFUSE conversations:create sans projectId — la note sous la
  // ligne le dit. Lecture au montage + relecture au retour de chaque écriture
  // (l'ack fait foi).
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
      const res = await emitAck<{ ok?: boolean; error?: string }>("settings:set", {
        key: DEFAULT_PROJECT_KEY,
        value,
      });
      if (res?.ok) {
        setDefaultProjectId(value);
        toast({ title: "Default folder saved" });
      } else {
        toast({
          title: "Setting not saved",
          // Service muet (null à 8 s) et refus ne disent pas la même chose.
          description: res === null ? "The service didn't respond (8 s)." : (res?.error ?? "The service rejected the value."),
          variant: "destructive",
        });
      }
    },
    [toast]
  );

  // Lu à chaque rendu : un geste d'écriture, ici ou ailleurs, redessine.
  const sort = ouDefaut(readClientSetting<string>("fork.projects.sort"), "updated");
  const aucunDossier = projects.length === 0;
  const mode = resolveMode(readClientSetting<ConversationMode>("hermes.modes.defaultMode"));

  return (
    <section>
      <h1 className="text-[19px] font-bold tracking-tight">Conversations</h1>

      <Section libelle="Working folder">
        <SettingRow label="Working folder">
          <Select
            value={defaultProjectId || undefined}
            onValueChange={(v) => void saveDefaultProject(v)}
            disabled={aucunDossier}
          >
            <SelectTrigger aria-label="Working folder" className={CLASSE_MENU}>
              <SelectValue placeholder={defaultProjectId === null ? "…" : "To set (required)"} />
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
        {noteDossier(aucunDossier, defaultProjectId)}
      </Section>

      <Section libelle="New conversations">
        <SettingRow label="Mode for new conversations">
          <Select value={mode} onValueChange={(v) => write("hermes.modes.defaultMode", v)}>
            <SelectTrigger aria-label="Mode for new conversations" className={CLASSE_MENU}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MODES.map((m) => (
                <SelectItem key={m.id} value={m.id}>
                  {m.label} — {m.desc}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SettingRow>
        <p className="pt-3 text-[12.5px] leading-relaxed text-muted-foreground">
          The starting mode of a new conversation — Chat to simply talk. A conversation can always
          change it from the send box.
        </p>
      </Section>

      <Section libelle="History">
        <SettingRow label="Conversation order">
          <Select value={sort} onValueChange={(v) => write("fork.projects.sort", v)}>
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
      </Section>

      <Section libelle="Models & prompts">
        {/* Un réglage vit à un endroit : les prompts par mode dans Modes, les
            presets dans Presets — ici, deux liens (la loi des trois familles). */}
        <ul aria-label="Models & prompts" className="mt-1">
          <LiensModelsPrompts onNavigate={onNavigate} />
        </ul>
      </Section>
    </section>
  );
}
