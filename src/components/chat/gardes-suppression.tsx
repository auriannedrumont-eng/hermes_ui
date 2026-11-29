// Gardes de destruction de la sidebar ((116), vérification CRAP) : les deux
// dialogues de confirmation vivaient dans l'orchestrateur Sidebar, avec leur
// texte composé sur place (trois conditions imbriquées). Ils sortent ici en
// feuille, et le texte devient une FONCTION PURE — vérifiable sans rendu.
"use client";

import { ConfirmDestructiveDialog } from "@/components/shared/confirm-destructive-dialog";
import { subtreeIds } from "@/lib/project-tree";
import type { ConversationMeta, Project } from "@/lib/chat-types";

/** Ce que la suppression d'un dossier emporte : conversations et sous-dossiers. */
export function descriptionSuppressionDossier(
  projet: Project,
  projets: Project[],
  conversations: ConversationMeta[]
): string {
  const ids = subtreeIds(projet.id, projets);
  const nbConv = conversations.filter((c) => c.projectId && ids.has(c.projectId)).length;
  const nbSous = projets.filter((p) => ids.has(p.id) && p.id !== projet.id).length;

  const convTxt =
    nbConv > 0
      ? `Ses ${nbConv} conversation${nbConv > 1 ? "s" : ""} (dossier et sous-dossiers) seront supprimées : côté interface ET côté mémoire du moteur Hermes. `
      : "Aucune conversation dans ce dossier et ses sous-dossiers. ";
  const sousTxt =
    nbSous > 0
      ? `${nbSous} sous-dossier${nbSous > 1 ? "s" : ""} ser${nbSous > 1 ? "ont" : "a"} supprimé${nbSous > 1 ? "s" : ""} avec lui.`
      : "";
  return `${convTxt}${sousTxt}`;
}

export function GardesSuppression({
  conversation,
  dossier,
  projects,
  conversations,
  onFermerConversation,
  onFermerDossier,
  onSupprimerConversation,
  onSupprimerDossier,
}: {
  /** Conversation en attente de confirmation, null = dialogue fermé. */
  conversation: ConversationMeta | null;
  /** Dossier en attente de confirmation, null = dialogue fermé. */
  dossier: Project | null;
  projects: Project[];
  conversations: ConversationMeta[];
  onFermerConversation: () => void;
  onFermerDossier: () => void;
  onSupprimerConversation: (id: string) => void;
  onSupprimerDossier: (id: string) => void;
}) {
  return (
    <>
      <ConfirmDestructiveDialog
        open={!!conversation}
        onOpenChange={(v) => {
          if (!v) onFermerConversation();
        }}
        title={conversation ? `Supprimer « ${conversation.title} » ?` : ""}
        description="La conversation, son historique et le journal de versions de ses fichiers seront supprimés définitivement."
        confirmLabel="Supprimer la conversation"
        onConfirm={() => {
          if (conversation) onSupprimerConversation(conversation.id);
          onFermerConversation();
        }}
      />
      <ConfirmDestructiveDialog
        open={!!dossier}
        onOpenChange={(v) => {
          if (!v) onFermerDossier();
        }}
        title={dossier ? `Supprimer le dossier « ${dossier.name} » ?` : ""}
        description={dossier ? descriptionSuppressionDossier(dossier, projects, conversations) : undefined}
        confirmLabel="Supprimer le dossier"
        onConfirm={() => {
          if (dossier) onSupprimerDossier(dossier.id);
          onFermerDossier();
        }}
      />
    </>
  );
}
