// Barre de saisie façon ChatGPT : textarea auto-redimensionnable,
// envoi/stop, pièces jointes (trombone, glisser-déposer, coller),
// sélecteur de modèle, dictée vocale, commandes slash et brouillons.
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent as ReactClipboardEvent,
  type Dispatch,
  type DragEvent as ReactDragEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
  type SetStateAction,
} from "react";
import {
  ArrowUp,
  Globe,
  Loader2,
  Mic,
  Paperclip,
  ShieldCheck,
  Square,
} from "lucide-react";
import { DRAFT_SAVE_DEBOUNCE_MS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { PendingAttachmentChip } from "@/components/chat/attachments";
import { SlashMenu } from "@/components/chat/slash-menu";
import { useComposerAttachments, MAX_ATTACHMENTS, type PendingAttachment } from "@/hooks/use-composer-attachments";
import { ContextGauge } from "@/components/chat/context-gauge";
import { ModelPicker } from "@/components/chat/model-picker";
import { ModePicker } from "@/components/chat/mode-picker";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useDictation } from "@/hooks/use-dictation";
import { filterPromptLibrary, type PromptTemplate } from "@/lib/prompt-library";
import { texteCommande } from "@/lib/chat-types";
import { onSettingsChanged, readClientSetting } from "@/lib/settings";
import { useFirstStreamId, useStreamBrowse } from "@/lib/stream-store";
import {
  attachmentsSub,
  buildUsage,
  estimateAttachmentTokens,
  estimateTokens,
  type ContextRow,
  type ContextUsage,
} from "@/lib/tokens";
import type {
  Attachment,
  ExpertSettings,
  GatewayMode,
  ModelOption,
  PermissionsMode,
} from "@/lib/chat-types";
import type { ConversationMode, ModeConfig } from "@/lib/modes";

interface ComposerProps {
  disabled: boolean;
  isBusy: boolean;
  /** Clé du brouillon (id de conversation ou "new"). */
  draftKey: string;
  models: ModelOption[];
  modelsSource: "gateway" | "catalogue" | "providers" | null;
  /** F-30 — mode de la conversation (service fait foi) + sa config par voix.
   *  La pastille est le SEUL décideur du traitement du prochain message. */
  conversationMode: ConversationMode;
  conversationModeConfig: ModeConfig | null;
  onSetConversationMode: (mode: ConversationMode, config: ModeConfig) => void;
  mode: GatewayMode | null;
  /** F-09/F-12 — recherche web du tour (Tavily/Exa). */
  webSearch: boolean;
  onToggleWebSearch: () => void;
  /** Une clé Tavily/Exa active existe côté service. */
  webSearchAvailable: boolean;
  selectedModel: string | null;
  /** Fournisseur de la LIGNE choisie (slug moteur) — null = inconnu, le
   *  moteur décide. Deux surfaces peuvent servir le même id (z.ai / coding). */
  selectedModelProvider: string | null;
  /** `provider` accompagne toujours l'id choisi : c'est la ligne cliquée. */
  onSelectModel: (id: string, provider?: string) => void;
  /** Effort de raisonnement courant (valeur brute du fournisseur). */
  effort: string | null;
  onEffortChange: (effort: string) => void;
  /** Réglages expert (F-22) — absents = valeurs par défaut du fournisseur. */
  expert?: ExpertSettings;
  onExpertChange?: (patch: Partial<ExpertSettings>) => void;
  /** Mode d'autorisations (ask | auto) — reset sur « ask » à chaque session. */
  permissionsMode: PermissionsMode;
  onPermissionsChange: (mode: PermissionsMode) => void;
  /** Base du contexte du tour (système + historique + fenêtre) — le brouillon
   *  et les pièces jointes en attente sont ajoutés ici, en direct. */
  contextBase: {
    rows: ContextRow[];
    historyCount: number;
    historyCompacted: boolean;
    windowTokens: number;
    windowEstimated: boolean;
  } | null;
  /** Compaction possible (conversation ouverte, ≥ 2 messages, tour au repos). */
  canCompact: boolean;
  /** Compaction en cours (synthèse LLM). */
  compactRunning: boolean;
  onCompact: () => void;
  onNewSession: () => void;
  onSend: (text: string, attachments: Attachment[]) => void | boolean | Promise<boolean>;
  onStop: () => void;
  onUploadFile: (file: File) => Promise<Attachment | null>;
  onTranscribe: (dataBase64: string, mime?: string) => Promise<string>;
}

function draftStorageKey(draftKey: string): string {
  return `hermes.draft.${draftKey}`;
}

// ── Découpage en feuilles (chantier CRAP vague 6 UI, 2026-11-25) ────────
// Le composant Composer (CC 110 au crapper) est démonté : sept feuilles
// appelées dans l'ordre du rendu, corps déplacés VERBATIM (aucune ligne de
// JSX ni de handler modifiée — les closures deviennent des props typées du
// même nom), par chirurgie ancrée (ce script, versionné) :
//   ComposerRecouvrement — l'indicateur de dépôt du glisser-déposer ;
//   ComposerSlash        — le menu des commandes slash ;
//   ComposerPuces        — les puces des pièces jointes en attente ;
//   ComposerSaisie       — la rangée de saisie : trombone, textarea (raccourcis
//                          clavier, coller), dictée, boutons stop / envoi
//                          bloqué / envoi ;
//   ComposerBarre        — la barre inférieure : mode, modèle, recherche web,
//                          bouclier des autorisations, jauge de contexte ;
//   ComposerAlertes      — le bandeau « toutes permissions » et l'AlertDialog
//                          de confirmation ;
//   ComposerPied         — l'erreur de dictée et la ligne de pied de page.
// Tout l'état reste dans l'orchestrateur (Composer) : brouillons persistants,
// dictée, slash, jauge de contexte, submit. Les refs (textarea, file input)
// restent à l'orchestrateur et descendent en props (convention RefObject du
// repo, cf. use-conversations.ts). Structure DOM inchangée (mêmes nœuds dans
// le même ordre) ; props publiques de Composer inchangées. Les feuilles à
// plusieurs enfants racine (un commentaire JSX compte comme un enfant) sont
// enveloppées dans un fragment — aucun nœud DOM ajouté.

/** Feuille 1 — l'indicateur de dépôt du glisser-déposer. Corps déplacé
 *  VERBATIM de l'orchestrateur (chantier CRAP vague 6 UI, 2026-11-25). */
interface ComposerRecouvrementProps {
  dragOver: boolean;
}

function ComposerRecouvrement({ dragOver }: ComposerRecouvrementProps) {
  return (
    <>
        {/* Indicateur de dépôt */}
        {dragOver ? (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-hermes/5">
            <p className="rounded-full bg-background/90 px-3.5 py-1.5 text-[12.5px] font-medium text-hermes-text shadow-sm">
              Déposez vos fichiers pour les joindre
            </p>
          </div>
        ) : null}
    </>
  );
}

/** Feuille 2 — le menu des commandes slash. Corps déplacé VERBATIM de
 *  l'orchestrateur (chantier CRAP vague 6 UI, 2026-11-25) ; les matches et
 *  la sélection clavier restent calculés côté parent. */
interface ComposerSlashProps {
  showSlash: boolean;
  slashMatches: PromptTemplate[];
  slashIndex: number;
  applyPrompt: (tpl: PromptTemplate) => void;
}

function ComposerSlash({
  showSlash,
  slashMatches,
  slashIndex,
  applyPrompt,
}: ComposerSlashProps) {
  return (
    <>
        {/* Suggestions de commandes slash */}
        {showSlash ? (
          <SlashMenu matches={slashMatches} slashIndex={slashIndex} onPick={applyPrompt} />
        ) : null}
    </>
  );
}

/** Feuille 3 — les puces des pièces jointes en attente. Corps déplacé
 *  VERBATIM de l'orchestrateur (chantier CRAP vague 6 UI, 2026-11-25) ;
 *  l'état des pièces jointes reste au hook useComposerAttachments (parent). */
interface ComposerPucesProps {
  pending: PendingAttachment[];
  removePending: (localId: string) => void;
}

function ComposerPuces({ pending, removePending }: ComposerPucesProps) {
  return (
    <>
        {/* Puces des pièces jointes en attente */}
        {pending.length > 0 ? (
          <div className="flex flex-wrap gap-2 px-3.5 pt-3 sm:px-4">
            {pending.map((p) => (
              <PendingAttachmentChip
                key={p.localId}
                name={p.file.name}
                size={p.file.size}
                kind={p.kind}
                previewUrl={p.previewUrl}
                uploading={p.uploading}
                error={p.error}
                onRemove={() => removePending(p.localId)}
              />
            ))}
          </div>
        ) : null}
    </>
  );
}

/** Feuille 4 — la rangée de saisie : trombone, textarea (raccourcis clavier
 *  du menu slash, Entrée = envoi, coller), dictée vocale, boutons stop /
 *  envoi bloqué / envoi. Corps déplacé VERBATIM de l'orchestrateur (chantier
 *  CRAP vague 6 UI, 2026-11-25) ; les refs restent au parent et descendent
 *  en props (convention RefObject du repo). */
interface ComposerSaisieProps {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  fileInputRef: RefObject<HTMLInputElement | null>;
  addFiles: ReturnType<typeof useComposerAttachments>["addFiles"];
  disabled: boolean;
  pending: PendingAttachment[];
  value: string;
  setSlashDismissed: Dispatch<SetStateAction<boolean>>;
  setValue: Dispatch<SetStateAction<string>>;
  showSlash: boolean;
  slashMatches: PromptTemplate[];
  slashIndex: number;
  setSlashIndex: Dispatch<SetStateAction<number>>;
  applyPrompt: (tpl: PromptTemplate) => void;
  dictation: ReturnType<typeof useDictation>;
  isBusy: boolean;
  onStop: () => void;
  uploading: boolean;
  hasBlocking: boolean;
  submit: () => void;
  canSend: boolean;
}

// ── Sous-feuilles de ComposerSaisie (audit CRAP 2026-11, P4-x) : corps VERBATIM
// découpés du HEAD ; les trois gestionnaires du textarea deviennent des appels,
// les événements sont typés explicitement (convention ReactDragEvent du fichier).

/** Libellé du champ selon l'état de la dictée. */
function texteInvite(dictation: ReturnType<typeof useDictation>): string {
  return (
              dictation.recording
                ? `J'écoute… ${secondsLabel(dictation.seconds)} (clic sur le micro pour arrêter)`
                : dictation.processing
                  ? "Transcription de la dictée…"
                  : "Envoyer un message à Hermes… (/ pour les commandes)"
  );
}

interface ToucheSaisieDeps {
  showSlash: boolean;
  slashMatches: PromptTemplate[];
  slashIndex: number;
  setSlashIndex: Dispatch<SetStateAction<number>>;
  applyPrompt: (tpl: PromptTemplate) => void;
  setSlashDismissed: Dispatch<SetStateAction<boolean>>;
  submit: () => void;
}

/** Clavier du textarea : navigation du menu slash, Entrée = envoi (sauf composition). */
function toucheSaisie(
  e: ReactKeyboardEvent<HTMLTextAreaElement>,
  deps: ToucheSaisieDeps
): void {
  const { showSlash, slashMatches, slashIndex, setSlashIndex, applyPrompt, setSlashDismissed, submit } = deps;
              if (showSlash && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
                e.preventDefault();
                setSlashIndex((i) => {
                  const n = slashMatches.length;
                  return e.key === "ArrowDown" ? (i + 1) % n : (i - 1 + n) % n;
                });
                return;
              }
              if (showSlash && (e.key === "Tab" || (e.key === "Enter" && !e.shiftKey))) {
                e.preventDefault();
                applyPrompt(slashMatches[slashIndex] ?? slashMatches[0]);
                return;
              }
              if (e.key === "Escape" && showSlash) {
                setSlashDismissed(true); // ferme le menu, le texte reste intact
                return;
              }
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                submit();
              }
}

/** Collage : des fichiers dans le presse-papiers rejoignent les pièces jointes. */
function collerFichiers(
  e: ReactClipboardEvent<HTMLTextAreaElement>,
  addFiles: ReturnType<typeof useComposerAttachments>["addFiles"]
): void {
              const files = Array.from(e.clipboardData?.files ?? []);
              if (files.length > 0) {
                e.preventDefault();
                addFiles(files);
              }
}

interface ChampFichierProps {
  fileInputRef: RefObject<HTMLInputElement | null>;
  addFiles: ReturnType<typeof useComposerAttachments>["addFiles"];
}

/** Input fichier caché (le trombone l'ouvre). */
function ChampFichier({ fileInputRef, addFiles }: ChampFichierProps) {
  return (
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/gif,image/webp,image/bmp,image/avif,audio/*,video/*,application/pdf,text/plain,text/markdown,text/csv,application/json,application/zip"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.length) addFiles(e.target.files);
              e.target.value = "";
            }}
            aria-label="Joindre des fichiers"
          />
  );
}

interface BoutonJoindreProps {
  fileInputRef: RefObject<HTMLInputElement | null>;
  disabled: boolean;
  pending: PendingAttachment[];
}

/** Trombone : ouvre le sélecteur de fichiers, désactivé au plafond. */
function BoutonJoindre({ fileInputRef, disabled, pending }: BoutonJoindreProps) {
  return (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled || pending.length >= MAX_ATTACHMENTS}
            aria-label="Joindre des fichiers (images, audio, vidéo, PDF)"
            className="h-9 w-9 shrink-0 rounded-full text-muted-foreground hover:bg-muted/60 hover:text-foreground disabled:opacity-40"
          >
            <Paperclip className="h-4.5 w-4.5" />
          </Button>
  );
}

interface ChampTexteProps {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  addFiles: ReturnType<typeof useComposerAttachments>["addFiles"];
  disabled: boolean;
  value: string;
  setSlashDismissed: Dispatch<SetStateAction<boolean>>;
  setValue: Dispatch<SetStateAction<string>>;
  showSlash: boolean;
  slashMatches: PromptTemplate[];
  slashIndex: number;
  setSlashIndex: Dispatch<SetStateAction<number>>;
  applyPrompt: (tpl: PromptTemplate) => void;
  dictation: ReturnType<typeof useDictation>;
  submit: () => void;
}

/** Le champ de saisie lui-même (une ligne, hauteur libre jusqu'à 200 px). */
function ChampTexte({
  textareaRef,
  addFiles,
  disabled,
  value,
  setSlashDismissed,
  setValue,
  showSlash,
  slashMatches,
  slashIndex,
  setSlashIndex,
  applyPrompt,
  dictation,
  submit,
}: ChampTexteProps) {
  return (
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => {
              setSlashDismissed(false);
              setValue(e.target.value);
            }}
            onKeyDown={(e) => toucheSaisie(e, { showSlash, slashMatches, slashIndex, setSlashIndex, applyPrompt, setSlashDismissed, submit })}
            onPaste={(e) => collerFichiers(e, addFiles)}
            placeholder={texteInvite(dictation)}
            aria-label="Message pour Hermes"
            rows={1}
            disabled={disabled}
            className="max-h-[200px] min-h-7 flex-1 resize-none bg-transparent py-1 text-base leading-relaxed placeholder:text-muted-foreground focus:outline-none disabled:opacity-40"
          />
  );
}

interface BoutonDicteeProps {
  dictation: ReturnType<typeof useDictation>;
  disabled: boolean;
}

/** Micro : repos, écoute (pastille), transcription en cours. */
function BoutonDictee({ dictation, disabled }: BoutonDicteeProps) {
  return (
    <>
          {dictation.supported ? (
            <Button
              type="button"
              variant={dictation.recording ? "default" : "ghost"}
              size="icon"
              onClick={dictation.recording || dictation.processing ? dictation.stop : dictation.start}
              disabled={disabled && !dictation.recording}
              aria-label={
                dictation.recording ? "Arrêter la dictée et transcrire" : "Dicter un message"
              }
              title={dictation.error ?? undefined}
              className={`h-9 w-9 shrink-0 rounded-full ${
                dictation.recording
                  ? "bg-destructive text-hermes-foreground hover:bg-destructive/90"
                  : dictation.processing
                    ? "bg-muted text-muted-foreground"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground disabled:opacity-40"
              }`}
            >
              {dictation.recording ? (
                <span className="relative flex h-4 w-4 items-center justify-center">
                  <span className="absolute inline-flex h-4 w-4 animate-ping rounded-full bg-white/60" />
                  <Square className="relative h-3 w-3 fill-current" />
                </span>
              ) : dictation.processing ? (
                <Loader2 className="h-4.5 w-4.5 animate-spin" />
              ) : (
                <Mic className="h-4.5 w-4.5" />
              )}
            </Button>
          ) : null}
    </>
  );
}

interface BoutonEnvoiProps {
  isBusy: boolean;
  uploading: boolean;
  hasBlocking: boolean;
  onStop: () => void;
  submit: () => void;
  canSend: boolean;
}

/** À droite : arrêter la génération, pièces jointes en cours, ou envoyer. */
function BoutonEnvoi({ isBusy, uploading, hasBlocking, onStop, submit, canSend }: BoutonEnvoiProps) {
  return (
    <>
          {isBusy ? (
            <Button
              type="button"
              onClick={onStop}
              size="icon"
              aria-label="Arrêter la génération"
              className="h-9 w-9 shrink-0 rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
            </Button>
          ) : uploading || hasBlocking ? (
            <Button
              type="button"
              size="icon"
              disabled
              aria-label="Envoi des pièces jointes en cours"
              className="h-9 w-9 shrink-0 rounded-full bg-hermes-strong text-hermes-foreground"
            >
              <Loader2 className="h-4 w-4 animate-spin" />
            </Button>
          ) : (
            <Button
              type="button"
              onClick={submit}
              disabled={!canSend}
              size="icon"
              aria-label="Envoyer le message"
              className="h-9 w-9 shrink-0 rounded-full bg-hermes-strong text-hermes-foreground transition-opacity hover:bg-hermes-strong/90 disabled:opacity-40"
            >
              <ArrowUp className="h-4.5 w-4.5" />
            </Button>
          )}
    </>
  );
}

function ComposerSaisie({
  textareaRef,
  fileInputRef,
  addFiles,
  disabled,
  pending,
  value,
  setSlashDismissed,
  setValue,
  showSlash,
  slashMatches,
  slashIndex,
  setSlashIndex,
  applyPrompt,
  dictation,
  isBusy,
  onStop,
  uploading,
  hasBlocking,
  submit,
  canSend,
}: ComposerSaisieProps) {
  return (
        <div className="flex items-end gap-1.5 px-3 py-2.5 sm:px-4">
          <ChampFichier fileInputRef={fileInputRef} addFiles={addFiles} />
          <BoutonJoindre fileInputRef={fileInputRef} disabled={disabled} pending={pending} />
          <ChampTexte
            textareaRef={textareaRef}
            addFiles={addFiles}
            disabled={disabled}
            value={value}
            setSlashDismissed={setSlashDismissed}
            setValue={setValue}
            showSlash={showSlash}
            slashMatches={slashMatches}
            slashIndex={slashIndex}
            setSlashIndex={setSlashIndex}
            applyPrompt={applyPrompt}
            dictation={dictation}
            submit={submit}
          />
          <BoutonDictee dictation={dictation} disabled={disabled} />
          <BoutonEnvoi
            isBusy={isBusy}
            uploading={uploading}
            hasBlocking={hasBlocking}
            onStop={onStop}
            submit={submit}
            canSend={canSend}
          />
        </div>
  );
}

/** Feuille 5 — la barre inférieure : sélecteurs de mode et de modèle,
 *  recherche web (F-09/F-12), bouclier des autorisations, jauge de contexte.
 *  Ordre immuable du groupe de droite — la jauge reste l'élément le plus à
 *  droite. Corps déplacé VERBATIM de l'orchestrateur (chantier CRAP vague 6
 *  UI, 2026-11-25). */
interface ComposerBarreProps {
  conversationMode: ConversationMode;
  conversationModeConfig: ModeConfig | null;
  onSetConversationMode: (mode: ConversationMode, config: ModeConfig) => void;
  models: ModelOption[];
  disabled: boolean;
  isBusy: boolean;
  selectedModel: string | null;
  selectedModelProvider: string | null;
  modelsSource: ComposerProps["modelsSource"];
  mode: GatewayMode | null;
  onSelectModel: (id: string, provider?: string) => void;
  effort: string | null;
  onEffortChange: (effort: string) => void;
  expert?: ExpertSettings;
  onExpertChange?: (patch: Partial<ExpertSettings>) => void;
  webSearch: boolean;
  onToggleWebSearch: () => void;
  webSearchAvailable: boolean;
  permissionsMode: PermissionsMode;
  onPermissionsChange: (mode: PermissionsMode) => void;
  setPermDialogOpen: Dispatch<SetStateAction<boolean>>;
  gaugeVisible: boolean;
  contextUsage: ContextUsage | null;
  contextBase: ComposerProps["contextBase"];
  canCompact: boolean;
  compactRunning: boolean;
  onCompact: () => void;
  onNewSession: () => void;
}

/** Hôte lisible d'une URL (repli de libellé — l'hôte est un fait, pas une
 *  invention). */
function hoteDe(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** Browsing agent (§7.8) — pastille de consultation : OÙ l'agent lit, en
 *  direct, sans panneau dédié (vision « jamais de panneau »). Rien n'est
 *  consulté → rien à l'écran ; le tour fini → la pastille s'efface (le
 *  registre des streams n'a plus d'entrée). Favicon : AUCUN appel tiers —
 *  globe local + titre ou hôte. */
function PastilleConsultation() {
  const premier = useFirstStreamId();
  const pages = useStreamBrowse(premier?.messageId);
  const [ouvert, setOuvert] = useState(false);
  if (pages.length === 0) return null;
  const derniere = pages[pages.length - 1];
  return (
    <div className="relative hidden items-center sm:flex">
      <button
        type="button"
        onClick={() => setOuvert((v) => !v)}
        aria-expanded={ouvert}
        title={derniere.title ?? derniere.url}
        className="flex max-w-[240px] items-center gap-1 rounded-full border border-border/60 bg-muted/40 px-2 py-0.5 text-[11px] text-muted-foreground transition-colors hover:border-hermes/60 hover:text-foreground"
      >
        <Globe className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span className="truncate">{derniere.title ?? hoteDe(derniere.url)}</span>
        <span className="shrink-0 text-muted-foreground/70">
          {pages.length} page{pages.length > 1 ? "s" : ""}
        </span>
      </button>
      {ouvert ? (
        <div className="absolute bottom-8 left-0 z-30 w-[320px] rounded-lg border border-border/70 bg-popover p-2 shadow-lg">
          <p className="px-1 pb-1 text-[11px] font-medium text-muted-foreground">
            Pages consultées ({pages.length})
          </p>
          <ul className="max-h-56 space-y-0.5 overflow-auto">
            {pages.map((p) => (
              <li key={p.url}>
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={p.title ?? p.url}
                  className="block truncate rounded px-1 py-0.5 text-[12px] hover:bg-muted/60"
                >
                  {p.title ?? hoteDe(p.url)}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function ComposerBarre({
  conversationMode,
  conversationModeConfig,
  onSetConversationMode,
  models,
  disabled,
  isBusy,
  selectedModel,
  selectedModelProvider,
  modelsSource,
  mode,
  onSelectModel,
  effort,
  onEffortChange,
  expert,
  onExpertChange,
  webSearch,
  onToggleWebSearch,
  webSearchAvailable,
  permissionsMode,
  onPermissionsChange,
  setPermDialogOpen,
  gaugeVisible,
  contextUsage,
  contextBase,
  canCompact,
  compactRunning,
  onCompact,
  onNewSession,
}: ComposerBarreProps) {
  return (
    <>
        {/* Barre inférieure : modèle · aide clavier · bouclier · jauge.
            Ordre immuable du groupe de droite — la jauge reste l'élément
            le plus à droite. */}
        <div className="flex items-center justify-between gap-2 border-t border-border/60 px-3 py-1.5 sm:px-4">
          <div className="flex min-w-0 items-center gap-1">
            {/* F-30 — le sélecteur de mode arrive en tête : un seul endroit
                décide du traitement du prochain message. « Comparer » en est
                la 4e entrée — l'ancienne bascule quitte la barre (F-17). */}
            <ModePicker
              mode={conversationMode}
              config={conversationModeConfig}
              models={models}
              onSetMode={onSetConversationMode}
              // Lot audit passe 2 : verrouillé pendant un tour (isBusy) — le
              // service refuse désormais conversations:setMode en cours de
              // déroulé ; l'UI suit pour ne pas proposer un choix refusé.
              disabled={disabled || isBusy}
            />
            <ModelPicker
              models={models}
              selectedModel={selectedModel}
              selectedProvider={selectedModelProvider}
              source={modelsSource}
              mode={mode}
              onSelect={onSelectModel}
              effort={effort}
              onEffortChange={onEffortChange}
              expert={expert}
              onExpertChange={onExpertChange}
              // Lot audit passe 2 : même verrou que le sélecteur de mode.
              disabled={disabled || isBusy}
            />

            {/* F-09 — capacités du tour : recherche web actionnable via les
                clés de services ; agent et images attendent la gateway. */}
            <span
              className="mx-0.5 hidden h-5 w-px bg-border/60 sm:block"
              aria-hidden="true"
            />
            {/* Browsing agent (§7.8) : pastille « il consulte… » — le tour
                n'en affiche pas si l'agent n'a ouvert aucune page. */}
            <PastilleConsultation />
            <TooltipProvider delayDuration={300}>
              <Tooltip>
                <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                // Revue P1-P7 (B2) : la bascule suit l'état RÉEL de la
                // gateway — branchée, la recherche est gérée par l'agent
                // Hermes (le service l'annonce dans le fil) ; hors ligne
                // avec une clé Tavily/Exa, la recherche locale tourne.
                if (mode === "gateway" || (webSearchAvailable && mode === "local"))
                  onToggleWebSearch();
              }}
              aria-disabled={mode !== "gateway" && !(webSearchAvailable && mode === "local")}
              aria-pressed={webSearch}
              aria-label="Recherche web"
              className={
                webSearch
                  ? "h-8 w-8 justify-center rounded-full bg-hermes/15 p-0 text-hermes-text hover:bg-hermes/25 disabled:opacity-40"
                  : "h-8 w-8 justify-center rounded-full p-0 text-muted-foreground hover:bg-muted/60 hover:text-foreground disabled:opacity-40"
              }
            >
              <Globe className="h-3.5 w-3.5 shrink-0" />
            </Button>
                </TooltipTrigger>
                <TooltipContent className="max-w-[260px]">
                  {mode !== "local"
                    ? "Recherche web : gérée par le moteur Hermes quand la gateway est branchée"
                    : webSearchAvailable
                      ? webSearch
                        ? "Couper la recherche web (Tavily/Exa)"
                        : "Recherche web (Tavily/Exa) : les résultats sont injectés dans le contexte du tour, sources citées sous la réponse"
                      : "Recherche web : ajoutez une clé Tavily ou Exa dans Settings → Providers"}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

          </div>
          <div className="flex items-center gap-1.5">
            {/* Bouclier des autorisations — sans objet en moteur local (pas
                d'outils) : même idiome que la recherche web — le bouton reste
                survolable et le tooltip explique pourquoi il est inactif,
                au lieu d'un bouton désactivé sans explication visible. */}
            <TooltipProvider delayDuration={300}>
              <Tooltip>
                <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => {
                if (mode !== "gateway") return;
                if (permissionsMode === "auto") onPermissionsChange("ask");
                else setPermDialogOpen(true);
              }}
              aria-disabled={mode !== "gateway"}
              aria-label="Autorisations de l'agent"
              className={`h-9 w-[34px] shrink-0 rounded-full transition-colors ${
                permissionsMode === "auto"
                  ? "bg-warning/15 text-warning hover:bg-warning/25 dark:text-warning"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              } ${mode !== "gateway" ? "opacity-45" : ""}`}
            >
              <ShieldCheck className="h-4 w-4" />
            </Button>
                </TooltipTrigger>
                <TooltipContent className="max-w-[260px]">
                  {mode !== "gateway"
                    ? "Autorisations de l'agent : actives quand le moteur Hermes est lancé (connexion automatique). Lancez le moteur puis revenez ici."
                    : permissionsMode === "auto"
                      ? "Toutes permissions : préférence enregistrée — la politique d'exécution RÉELLE reste celle configurée dans l'agent Hermes (aucun réglage de permissions dans le contrat gateway)."
                      : "Autorisations : préférence enregistrée — l'exécution réelle suit la configuration de l'agent Hermes (aucun réglage de permissions dans le contrat gateway)."}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            {/* Jauge de contexte — visible selon fork.context.gauge */}
            {gaugeVisible ? (
              <ContextGauge
                usage={contextUsage}
                historyCount={contextBase?.historyCount ?? 0}
                historyCompacted={contextBase?.historyCompacted ?? false}
                canCompact={canCompact}
                compactRunning={compactRunning}
                onCompact={onCompact}
                onNewSession={onNewSession}
              />
            ) : null}
          </div>
        </div>
    </>
  );
}

/** Feuille 6 — le bandeau « toutes permissions » (le signal survit au
 *  scroll et à l'oubli) et l'AlertDialog de confirmation. Corps déplacé
 *  VERBATIM de l'orchestrateur (chantier CRAP vague 6 UI, 2026-11-25). */
interface ComposerAlertesProps {
  mode: GatewayMode | null;
  permissionsMode: PermissionsMode;
  onPermissionsChange: (mode: PermissionsMode) => void;
  permDialogOpen: boolean;
  setPermDialogOpen: Dispatch<SetStateAction<boolean>>;
}

function ComposerAlertes({
  mode,
  permissionsMode,
  onPermissionsChange,
  permDialogOpen,
  setPermDialogOpen,
}: ComposerAlertesProps) {
  return (
    <>
      {/* Bandeau « toutes permissions » : le signal survit au scroll et à l'oubli */}
      {mode === "gateway" && permissionsMode === "auto" ? (
        <div
          className="mx-auto mt-2.5 flex w-full max-w-3xl items-center gap-2 rounded-xl bg-warning/12 px-3.5 py-2 text-[12.5px] font-medium"
          role="status"
        >
          <ShieldCheck className="h-[15px] w-[15px] shrink-0 text-warning" />
          Mode toutes permissions actif — préférence enregistrée ; l&apos;exécution
          réelle reste pilotée par la configuration de l&apos;agent Hermes
          <button
            type="button"
            onClick={() => onPermissionsChange("ask")}
            className="ml-auto shrink-0 cursor-pointer border-0 bg-transparent p-0 text-[11px] font-semibold text-warning underline underline-offset-2 dark:text-warning"
          >
            Désactiver
          </button>
        </div>
      ) : null}

      {/* Armement explicite, jamais silencieux */}
      <AlertDialog open={permDialogOpen} onOpenChange={setPermDialogOpen}>
        <AlertDialogContent className="max-w-[340px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-[15px]">
              <ShieldCheck className="h-[18px] w-[18px] text-warning" />
              Autoriser toutes les actions ?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Préférence enregistrée pour la session : plus de rappel visuel.
              La politique d&apos;exécution <strong>réelle</strong> (terminal,
              fichiers, web) reste celle configurée dans l&apos;agent Hermes —
              le contrat gateway ne porte pas de réglage de permissions.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => onPermissionsChange("auto")}
              className="bg-warning text-hermes-foreground hover:bg-warning/90"
            >
              Autoriser
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

/** (26/12, commandes) Le brouillon part-il au moteur comme une commande ?
 *  Oui dès que le texte commence par « / » (règle partagée avec le service,
 *  `texteCommande`) et que le menu des gabarits n'est pas ouvert. */
function estCommandeALancer(value: string, showSlash: boolean): boolean {
  return !showSlash && texteCommande(value) !== null;
}

/** Feuille 7 — l'erreur de dictée (role="alert") et la ligne de pied de
 *  page. Corps déplacé VERBATIM de l'orchestrateur (chantier CRAP vague 6
 *  UI, 2026-11-25). */
interface ComposerPiedProps {
  dictation: ReturnType<typeof useDictation>;
  /** (26/12, commandes) Le brouillon est une commande « /… » et le menu des
   *  gabarits est fermé : la ligne de pied dit ce que devient l'envoi, à la
   *  place de la ligne habituelle (aucune ligne de plus à l'écran). */
  commande: boolean;
}

/** Ligne de pied : la phrase habituelle, ou — brouillon « /… » (26/12,
 *  commandes) — ce que devient l'envoi. Même ligne, aucun bloc de plus. */
function LignePied({ commande }: { commande: boolean }) {
  return (
    <p className="mt-2 text-center text-[11px] text-muted-foreground">
      {commande
        ? "Commande : exécutée par le moteur, sans passer par le modèle. /help liste les commandes."
        : "Hermes Web · images, audio, vidéo et PDF acceptés · les réponses sont générées par l'agent — vérifiez les informations importantes."}
    </p>
  );
}

function ComposerPied({ dictation, commande }: ComposerPiedProps) {
  return (
    <>
      {dictation.error ? (
        <p className="mt-1.5 text-center text-[11px] text-destructive" role="alert">
          {dictation.error}
        </p>
      ) : null}
      <LignePied commande={commande} />
    </>
  );
}

// ── Feuilles de Composer (audit CRAP 2026-11, P4-q) : corps VERBATIM découpés du HEAD
// (aucun renommage) ; les commentaires qui PRÉCÈDENT un bloc restent au site
// d'appel, ceux qui sont DANS un bloc partent avec leur corps. Les valeurs passent
// par un objet `deps` déstructuré sous le MÊME NOM ; les refs restent créés DANS
// leur hook (un hook externe les recevant ferait crier exhaustive-deps — P4-o).

/** Saisie et brouillon persistant : valeur, textarea, effets de brouillon, insertion de texte (dictée) et application d'un gabarit. */
function useSaisie(draftKey: string) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // ── Brouillons persistants (localStorage, par conversation) ──────────
  // Chargé à la MONTÉE de chaque conversation : la valeur initiale vient
  // du registre (lecture directe, pas d'état dans l'effet) ; le focus suit.
  const [draftLoaded, setDraftLoaded] = useState<string | null>(null);
  // Brouillon SORTANT : flush du localStorage DÉPLACÉ dans le cleanup
  // d'effet (revue 95) — l'écriture pendant le rendu, sous React 19
  // strict (rendu doublé), rejouait le flush APRÈS que le second rendu
  // a déjà réinitialisé `value` : le brouillon sortant était écrasé
  // par une chaîne vide. Le changement de conversation reset `value`
  // AVANT que le debounce (plus bas) n'ait eu le temps d'écrire : le
  // cleanup ci-dessous restitue la DERNIÈRE valeur commitée sous
  // l'ANCIENNE clé (fermeture de ce créneau de frappe en vol).
  const outgoingValueRef = useRef("");
  if (draftLoaded !== draftKey) {
    // re-render immédiat : motif React officiel « adjust state on prop
    // change » — plus AUCUNE écriture disque ni de ref dans le corps du
    // rendu (react-hooks/refs) ; la valeur sortante est capturée par la
    // ref ci-dessus (dernier commit) et le cleanup du flush la restitue.
    setDraftLoaded(draftKey);
    try {
      // chargement du brouillon de la conversation entrante — sous la
      // même garde : un setValue inconditionnel dans le corps du rendu
      // boucle à l'infini (React relance le rendu à chaque écriture).
      setValue(window.localStorage.getItem(draftStorageKey(draftKey)) ?? "");
    } catch {
      setValue("");
    }
  }
  useEffect(() => {
    return () => {
      const out = outgoingValueRef.current;
      try {
        if (out.trim()) {
          window.localStorage.setItem(draftStorageKey(draftKey), out);
        } else {
          window.localStorage.removeItem(draftStorageKey(draftKey));
        }
      } catch {
        /* stockage indisponible */
      }
    };
    // Déclaré AVANT l'effet de synchronisation : React exécute les effets
    // dans l'ordre de déclaration, ce cleanup lit donc la ref AVANT que
    // l'effet suivant n'y ait écrit la valeur de la conversation entrante.
  }, [draftKey]);
  useEffect(() => {
    // Synchronise APRÈS chaque commit — jamais pendant le rendu
    // (react-hooks/refs) : la valeur est toujours la dernière commitée.
    outgoingValueRef.current = value;
  });
  useEffect(() => {
    if (textareaRef.current) textareaRef.current.focus();
  }, [draftKey]);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        if (value.trim()) {
          window.localStorage.setItem(draftStorageKey(draftKey), value);
        } else {
          window.localStorage.removeItem(draftStorageKey(draftKey));
        }
      } catch {
        /* stockage indisponible */
      }
    }, DRAFT_SAVE_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [value, draftKey]);

  // ── Auto-redimensionnement ───────────────────────────────────────────
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [value]);

  // ── Dictée vocale ────────────────────────────────────────────────────
  const insertText = useCallback((text: string) => {
    setValue((prev) => {
      const needsSpace = prev.length > 0 && !/\s$/.test(prev);
      return prev + (needsSpace ? " " : "") + text;
    });
    textareaRef.current?.focus();
  }, []);

  const applyPrompt = useCallback((tpl: PromptTemplate) => {
    setValue(tpl.prompt);
    textareaRef.current?.focus();
    // Place le curseur à la fin
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (el) el.selectionStart = el.selectionEnd = el.value.length;
    });
  }, []);
  return { value, setValue, textareaRef, insertText, applyPrompt };
}

/** Glisser-déposer de fichiers : profondeur de drag, état « déposer ici », 4 handlers. */
function useDepotGlisser(deps: { addFiles: ReturnType<typeof useComposerAttachments>["addFiles"] }) {
  const { addFiles } = deps;
  const [dragOver, setDragOver] = useState(false);
  const dragDepthRef = useRef(0);

  const onDragEnter = (e: ReactDragEvent<HTMLDivElement>) => {
          e.preventDefault();
          dragDepthRef.current += 1;
          if (e.dataTransfer?.types?.includes("Files")) setDragOver(true);
  };
  const onDragOver = (e: ReactDragEvent<HTMLDivElement>) => {
          e.preventDefault();
          if (e.dataTransfer?.types?.includes("Files")) setDragOver(true);
  };
  const onDragLeave = (e: ReactDragEvent<HTMLDivElement>) => {
          e.preventDefault();
          dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
          if (dragDepthRef.current === 0) setDragOver(false);
  };
  const onDrop = (e: ReactDragEvent<HTMLDivElement>) => {
          e.preventDefault();
          dragDepthRef.current = 0;
          setDragOver(false);
          if (e.dataTransfer?.files?.length) addFiles(e.dataTransfer.files);
  };
  return { dragOver, onDragEnter, onDragOver, onDragLeave, onDrop };
}

/** Commandes slash : jeton courant, correspondances, état « fermé par Échap », index clavier. */
function useSlash(value: string) {
  const [slashIndex, setSlashIndex] = useState(0);

  // ── Commandes slash ──────────────────────────────────────────────────
  const slashToken = /^\/(\S*)$/.exec(value.trim())?.[0] ?? null;
  const slashMatches: PromptTemplate[] = useMemo(
    () => (slashToken ? filterPromptLibrary(slashToken) : []),
    [slashToken]
  );
  // Lot 5 (audit) : Échap FERME le menu slash sans modifier le texte —
  // l'ancien comportement injectait un espace traînant dans la saisie.
  const [slashDismissed, setSlashDismissed] = useState(false);
  const showSlash = slashMatches.length > 0 && !slashDismissed;

  // Reset de la sélection clavier au changement de commande saisie —
  // ajustement pendant le rendu (motif React officiel), pas dans un effet.
  const [lastSlashToken, setLastSlashToken] = useState<string | null>(null);
  if (lastSlashToken !== slashToken) {
    setLastSlashToken(slashToken);
    setSlashIndex(0);
  }
  return { slashMatches, showSlash, slashIndex, setSlashIndex, setSlashDismissed };
}

/** Pièces jointes prêtes / en cours / bloquantes et verdict « envoi possible ». */
function etatEnvoi(deps: { pending: PendingAttachment[]; disabled: boolean; isBusy: boolean; value: string }) {
  const { pending, disabled, isBusy, value } = deps;
  const ready = pending.filter((p) => p.uploaded);
  const uploading = pending.some((p) => p.uploading);
  const hasBlocking = pending.some((p) => !p.uploaded && !p.error);
  const canSend =
    !disabled && !isBusy && !uploading && !hasBlocking && (value.trim().length > 0 || ready.length > 0);
  return { ready, uploading, hasBlocking, canSend };
}

/** Jauge de contexte : base du fil + brouillon en direct + pièces jointes prêtes. */
function useJaugeContexte(deps: {
  contextBase: ComposerProps["contextBase"];
  ready: PendingAttachment[];
  value: string;
}) {
  const { contextBase, ready, value } = deps;
  // ── Jauge de contexte : base du fil + brouillon en direct ─────────────
  // Le brouillon se compte pendant la frappe : la jauge grossit avant
  // même l'envoi. Les pièces jointes prêtes partent aussi dans le tour.
  const contextUsage = useMemo(() => {
    if (!contextBase) return null;
    const rows = [...contextBase.rows];
    const readyAtts = ready.map((p) => p.uploaded!);
    if (readyAtts.length > 0) {
      rows.push({
        key: "attachments",
        label: "Pièces jointes",
        sub: attachmentsSub(readyAtts),
        tokens: readyAtts.reduce((acc, a) => acc + estimateAttachmentTokens(a), 0),
      });
    }
    const draftTokens = estimateTokens(value);
    if (draftTokens > 0) {
      rows.push({
        key: "draft",
        label: "Brouillon",
        sub: "comptage en direct",
        tokens: draftTokens,
      });
    }
    return buildUsage(rows, contextBase.windowTokens, contextBase.windowEstimated);
  }, [contextBase, ready, value]);
  return contextUsage;
}

/** Corps de submit : le brouillon n'est vidé QU'APRÈS acceptation de l'envoi. */
function envoyer(deps: {
  canSend: boolean;
  value: string;
  ready: PendingAttachment[];
  onSend: ComposerProps["onSend"];
  setValue: Dispatch<SetStateAction<string>>;
  draftKey: string;
  clearAll: () => void;
  fileInputRef: RefObject<HTMLInputElement | null>;
}) {
  const { canSend, value, ready, onSend, setValue, draftKey, clearAll, fileInputRef } = deps;
    if (!canSend) return;
    const texte = value;
    const pieces = ready.map((p) => p.uploaded!);
    // Revue P1-P7 : le brouillon n'est vidé QU'APRÈS acceptation — l'ancien
    // code détruisait textarea, localStorage et pièces jointes AVANT de
    // savoir si l'envoi était accepté (résumé en cours, réponse en vol,
    // échec de création de conversation) : le texte de l'utilisateur
    // disparaissait sans retour.
    void Promise.resolve(onSend(texte, pieces)).then((accepte) => {
      if (accepte === false) return;
      setValue("");
      try {
        window.localStorage.removeItem(draftStorageKey(draftKey));
      } catch {
        /* stockage indisponible */
      }
      clearAll();
      if (fileInputRef.current) fileInputRef.current.value = "";
    });
}

export function Composer({
  disabled,
  isBusy,
  draftKey,
  models,
  modelsSource,
  conversationMode,
  conversationModeConfig,
  onSetConversationMode,
  webSearch,
  onToggleWebSearch,
  webSearchAvailable,
  mode,
  selectedModel,
  selectedModelProvider,
  onSelectModel,
  effort,
  onEffortChange,
  expert,
  onExpertChange,
  permissionsMode,
  onPermissionsChange,
  contextBase,
  canCompact,
  compactRunning,
  onCompact,
  onNewSession,
  onSend,
  onStop,
  onUploadFile,
  onTranscribe,
}: ComposerProps) {
  const { value, setValue, textareaRef, insertText, applyPrompt } = useSaisie(draftKey);
  // Pièces jointes en attente : hook dédié (F-03 — purge au changement de
  // conversation + révocation des aperçus blob).
  const {
    pending,
    setPending,
    addFiles,
    removePending,
    clearAll,
  } = useComposerAttachments({ draftKey, onUploadFile });
  const { dragOver, onDragEnter, onDragOver, onDragLeave, onDrop } = useDepotGlisser({ addFiles });
  const { slashMatches, showSlash, slashIndex, setSlashIndex, setSlashDismissed } = useSlash(value);
  // (26/12, commandes) : un brouillon « /… » part au moteur comme commande.
  // La ligne de pied le dit — sauf quand le menu des gabarits est ouvert
  // (Entrée y insère le gabarit, l'envoi ne part pas).
  const estUneCommande = estCommandeALancer(value, showSlash);
  const [permDialogOpen, setPermDialogOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Visibilité de la jauge : réglage fork.context.gauge (registre, défaut :
  // affichée) — relû paresseusement à l'initialisation ; le bus du sheet
  // Paramètres (FORK.md §7.4) met à jour en direct (callback externe).
  const [gaugeVisible, setGaugeVisible] = useState(
    () => readClientSetting<boolean>("fork.context.gauge") !== false
  );
  useEffect(
    () =>
      onSettingsChanged(({ key, value }) => {
        if (key === "fork.context.gauge") setGaugeVisible(value !== false);
      }),
    []
  );

  const dictation = useDictation({
    onTranscript: insertText,
    transcribe: (b64) => onTranscribe(b64, "audio/webm"),
  });

  // (Pièces jointes : useComposerAttachments — découpage 2026-11, F-03 inclus.)

  const { ready, uploading, hasBlocking, canSend } = etatEnvoi({ pending, disabled, isBusy, value });

  const contextUsage = useJaugeContexte({ contextBase, ready, value });

  const submit = () => {
    envoyer({ canSend, value, ready, onSend, setValue, draftKey, clearAll, fileInputRef });
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-4">
      <div
        onDragEnter={onDragEnter}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={`relative rounded-2xl border bg-card shadow-sm transition-all focus-within:shadow-md ${
          dragOver
            ? "border-hermes ring-2 ring-hermes/30"
            : "border-border"
        }`}
      >
        <ComposerRecouvrement dragOver={dragOver} />

        <ComposerSlash
          showSlash={showSlash}
          slashMatches={slashMatches}
          slashIndex={slashIndex}
          applyPrompt={applyPrompt}
        />

        <ComposerPuces pending={pending} removePending={removePending} />

        <ComposerSaisie
          textareaRef={textareaRef}
          fileInputRef={fileInputRef}
          addFiles={addFiles}
          disabled={disabled}
          pending={pending}
          value={value}
          setSlashDismissed={setSlashDismissed}
          setValue={setValue}
          showSlash={showSlash}
          slashMatches={slashMatches}
          slashIndex={slashIndex}
          setSlashIndex={setSlashIndex}
          applyPrompt={applyPrompt}
          dictation={dictation}
          isBusy={isBusy}
          onStop={onStop}
          uploading={uploading}
          hasBlocking={hasBlocking}
          submit={submit}
          canSend={canSend}
        />

        <ComposerBarre
          conversationMode={conversationMode}
          conversationModeConfig={conversationModeConfig}
          onSetConversationMode={onSetConversationMode}
          models={models}
          disabled={disabled}
          isBusy={isBusy}
          selectedModel={selectedModel}
          selectedModelProvider={selectedModelProvider}
          modelsSource={modelsSource}
          mode={mode}
          onSelectModel={onSelectModel}
          effort={effort}
          onEffortChange={onEffortChange}
          expert={expert}
          onExpertChange={onExpertChange}
          webSearch={webSearch}
          onToggleWebSearch={onToggleWebSearch}
          webSearchAvailable={webSearchAvailable}
          permissionsMode={permissionsMode}
          onPermissionsChange={onPermissionsChange}
          setPermDialogOpen={setPermDialogOpen}
          gaugeVisible={gaugeVisible}
          contextUsage={contextUsage}
          contextBase={contextBase}
          canCompact={canCompact}
          compactRunning={compactRunning}
          onCompact={onCompact}
          onNewSession={onNewSession}
        />
      </div>

      <ComposerAlertes
        mode={mode}
        permissionsMode={permissionsMode}
        onPermissionsChange={onPermissionsChange}
        permDialogOpen={permDialogOpen}
        setPermDialogOpen={setPermDialogOpen}
      />

      <ComposerPied dictation={dictation} commande={estUneCommande} />
    </div>
  );
}

function secondsLabel(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${String(sec).padStart(2, "0")}`;
}
