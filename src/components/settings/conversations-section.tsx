"use client";

// Conversations — où les conversations naissent et comment elles se lisent
// (report de la maquette, DESIGN-EPURE §78, chantier 1 lot 2). Deux groupes
// aujourd'hui, aux places de l'aperçu : History — l'ordre des conversations
// dans un dossier ; New conversations — le dossier des premières
// conversations. Les autres plis de l'aperçu (dossier de travail, barre
// d'envoi, documents, voix) arrivent avec le chantier 5.
import { useCallback, useEffect, useState, type Dispatch, type SetStateAction } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { emitAck } from "@/lib/emit-ack";
import { useToast } from "@/hooks/use-toast";
import { getSettingDef, ouDefaut, readClientSetting } from "@/lib/settings";
import type { Project } from "@/lib/chat-types";
import { SettingRow } from "@/components/settings/interface-section";
import { Section } from "@/components/settings/grille-commun";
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

/** Réponse de settings:get → id du dossier par défaut (null = service muet). */
function surDossierParDefaut(setter: Dispatch<SetStateAction<string | null>>) {
  return (res: { value?: unknown } | null) => {
    setter(res === null ? null : typeof res.value === "string" ? res.value : "");
  };
}

export function ConversationsPane({ projects }: { projects: Project[] }) {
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
          description: res?.error ?? "The service rejected the value.",
          variant: "destructive",
        });
      }
    },
    [toast]
  );

  // Lu à chaque rendu : un geste d'écriture, ici ou ailleurs, redessine.
  const sort = ouDefaut(readClientSetting<string>("fork.projects.sort"), "updated");
  const aucunDossier = projects.length === 0;

  return (
    <section>
      <h1 className="text-[19px] font-bold tracking-tight">Conversations</h1>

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

      <Section libelle="New conversations">
        <SettingRow label="Folder for first conversations">
          <Select
            value={defaultProjectId || undefined}
            onValueChange={(v) => void saveDefaultProject(v)}
            disabled={aucunDossier}
          >
            <SelectTrigger
              aria-label="Folder for first conversations"
              className="h-8 w-[190px] max-w-full rounded-md bg-background px-[11px] text-[12.5px] font-medium hover:border-hermes focus-visible:ring-hermes/50"
            >
              <SelectValue
                placeholder={defaultProjectId === null ? "…" : "To set (required)"}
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
        {/* Une note d'ÉTAT, pas une explication : elle ne paraît que tant que
            le réglage manque — et disparaît dès qu'un dossier est choisi. */}
        {aucunDossier ? (
          <p className="pt-3 text-[12.5px] leading-relaxed text-muted-foreground">
            Create a folder in the sidebar to start a first conversation.
          </p>
        ) : defaultProjectId === "" ? (
          <p className="pt-3 text-[12.5px] leading-relaxed text-muted-foreground">
            Until a folder is chosen, the first conversation is blocked.
          </p>
        ) : null}
      </Section>
    </section>
  );
}
