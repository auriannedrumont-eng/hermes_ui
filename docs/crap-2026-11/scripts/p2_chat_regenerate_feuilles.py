"""P2 (30/11) — chatRegenerate (CC 36) : les chemins de tour deviennent des
feuilles de module, corps VERBATIM (commentaires déplacés avec eux). Le handler
ne garde que les gardes, la supersession et le choix du chemin.

Usage :
  python p2_chat_regenerate_feuilles.py --dry-run   # essai à blanc, n'écrit rien
  python p2_chat_regenerate_feuilles.py             # écrit, puis compare à l'essai
Refuse de tourner si le fichier a changé hors des formes attendues (ancres
uniques, comptés avant toute écriture).
"""
import argparse
import sys
from pathlib import Path

FICHIER = Path(__file__).resolve().parents[3] / "mini-services/hermes-chat/handlers/conversations.ts"

# Chaque entrée : (ancien texte EXACT et unique, nouveau texte). Le corps des
# feuilles est recopié mot pour mot depuis chatRegenerate ; seule
# l'indentation d'origine est conservée (convention des vagues).
REMPLACEMENTS = [
    # 0. import : ChatMessage rejoint les types existants (../types réexporte
    #    shared/chat-protocol).
    (
        'import type { Attachment, Project, TurnSettings } from "../types";',
        'import type { Attachment, ChatMessage, Project, TurnSettings } from "../types";',
    ),
    # 1. bloc !lastUser → appel de feuille ; le commentaire d'audit et le corps
    #    partent dans restaurerReponsesSansUtilisateur.
    (
        '''    if (!lastUser) {
      // (audit 2026-11-21) supersedeTrailingAssistant a DÉJÀ passé les
      // réponses en version_active = 0 avant de découvrir l'absence de
      // message utilisateur (ex. supprimé via message:delete). Sans
      // restauration, les réponses du fil disparaissaient en base sans
      // messages:refreshed ni chemin de retour — au rechargement, fil vide.
      const touchedGroups = [...new Set(Object.values(groups).filter(Boolean))];
      for (const g of touchedGroups) ctx.store.restoreLatestVersion(conversationId, g as string);
      if (touchedGroups.length) {
        const refreshed = ctx.store.getMessages(conversationId);
        ctx.attachArtifactCards(conversationId, refreshed, true);
        ctx.io.emit("messages:refreshed", { conversationId, messages: refreshed });
      }
      repondre(cb, { error: "Aucun message à régénérer" });
      return;
    }''',
        '''    if (!lastUser) {
      restaurerReponsesSansUtilisateur(conversationId, groups, cb);
      return;
    }''',
    ),
    # 2. duo depuis le mode compare → appel de feuille (le commentaire C-08
    #    reste au if : il décrit le choix du chemin, pas les tours).
    (
        '''      await Promise.all([
        ctx.runAssistantTurn(conversationId, {
          content: lastUser.content,
          attachments: lastUser.attachments,
          modelId: idA,
          settings: turnSettings,
          variant: "a",
          versionGroup: groups.a,
          versionRestore: restoreFor(groups.a),
        }),
        ctx.runAssistantTurn(conversationId, {
          content: lastUser.content,
          attachments: lastUser.attachments,
          modelId: idB,
          settings: turnSettings,
          variant: "b",
          versionGroup: groups.b,
          versionRestore: restoreFor(groups.b),
        }),
      ]);
      return;''',
        '''      await lancerDuoDepuisModeCompare(
        conversationId, lastUser, turnSettings, groups, restoreFor, idA, idB,
      );
      return;''',
    ),
    # 3. duo sur paire explicite → appel de feuille (compareIds passe tel quel,
    #    les expressions compareIds[0]/[1] restent verbatim dans la feuille).
    (
        '''      await Promise.all([
        ctx.runAssistantTurn(conversationId, {
          content: lastUser.content,
          attachments: lastUser.attachments,
          modelId: compareIds[0],
          settings: turnSettings,
          variant: "a",
          versionGroup: groups.a,
          versionRestore: restoreFor(groups.a),
        }),
        ctx.runAssistantTurn(conversationId, {
          content: lastUser.content,
          attachments: lastUser.attachments,
          modelId: compareIds[1],
          settings: turnSettings,
          variant: "b",
          versionGroup: groups.b,
          versionRestore: restoreFor(groups.b),
        }),
      ]);
      return;''',
        '''      await lancerDuoCompareExplicite(
        conversationId, lastUser, turnSettings, groups, restoreFor, compareIds,
      );
      return;''',
    ),
    # 4. tour simple → appel de feuille.
    (
        '''    await ctx.runAssistantTurn(conversationId, {
      content: lastUser.content,
      attachments: lastUser.attachments,
      modelId: payload?.model ?? null,
      settings: turnSettings,
      webSearch: payload?.webSearch === true,
      variant,
      versionGroup: variant === "a" ? groups.a : variant === "b" ? groups.b : groups.plain,
      versionRestore: restoreFor(
        variant === "a" ? groups.a : variant === "b" ? groups.b : groups.plain
      ),
    });
}''',
        '''    await lancerTourRegenere(
      conversationId, lastUser, payload, variant, turnSettings, groups, restoreFor,
    );
}

// ── Feuilles de chat:regenerate (audit CRAP 30/11, P2) : un chemin de tour =
// une fonction de module, corps VERBATIM (commentaires déplacés avec eux,
// arguments identiques) ; le handler ne garde que les gardes, la supersession
// et le choix du chemin.

function restaurerReponsesSansUtilisateur(
    conversationId: string,
    groups: { plain?: string; a?: string; b?: string },
    cb?: (data: unknown) => void
  ) {
      // (audit 2026-11-21) supersedeTrailingAssistant a DÉJÀ passé les
      // réponses en version_active = 0 avant de découvrir l'absence de
      // message utilisateur (ex. supprimé via message:delete). Sans
      // restauration, les réponses du fil disparaissaient en base sans
      // messages:refreshed ni chemin de retour — au rechargement, fil vide.
      const touchedGroups = [...new Set(Object.values(groups).filter(Boolean))];
      for (const g of touchedGroups) ctx.store.restoreLatestVersion(conversationId, g as string);
      if (touchedGroups.length) {
        const refreshed = ctx.store.getMessages(conversationId);
        ctx.attachArtifactCards(conversationId, refreshed, true);
        ctx.io.emit("messages:refreshed", { conversationId, messages: refreshed });
      }
      repondre(cb, { error: "Aucun message à régénérer" });
}

// Duo de tours A/B sur les voix du mode compare (C-08 : le client n'envoie
// plus compare depuis F-30 — le service fait foi).
async function lancerDuoDepuisModeCompare(
    conversationId: string,
    lastUser: ChatMessage,
    turnSettings: TurnSettings,
    groups: { plain?: string; a?: string; b?: string },
    restoreFor: (g?: string) => { group: string; id: string } | null,
    idA: string,
    idB: string
  ) {
      await Promise.all([
        ctx.runAssistantTurn(conversationId, {
          content: lastUser.content,
          attachments: lastUser.attachments,
          modelId: idA,
          settings: turnSettings,
          variant: "a",
          versionGroup: groups.a,
          versionRestore: restoreFor(groups.a),
        }),
        ctx.runAssistantTurn(conversationId, {
          content: lastUser.content,
          attachments: lastUser.attachments,
          modelId: idB,
          settings: turnSettings,
          variant: "b",
          versionGroup: groups.b,
          versionRestore: restoreFor(groups.b),
        }),
      ]);
}

// Duo de tours A/B sur une paire explicite (F-17 : variante ou comparaison).
async function lancerDuoCompareExplicite(
    conversationId: string,
    lastUser: ChatMessage,
    turnSettings: TurnSettings,
    groups: { plain?: string; a?: string; b?: string },
    restoreFor: (g?: string) => { group: string; id: string } | null,
    compareIds: [string, string]
  ) {
      await Promise.all([
        ctx.runAssistantTurn(conversationId, {
          content: lastUser.content,
          attachments: lastUser.attachments,
          modelId: compareIds[0],
          settings: turnSettings,
          variant: "a",
          versionGroup: groups.a,
          versionRestore: restoreFor(groups.a),
        }),
        ctx.runAssistantTurn(conversationId, {
          content: lastUser.content,
          attachments: lastUser.attachments,
          modelId: compareIds[1],
          settings: turnSettings,
          variant: "b",
          versionGroup: groups.b,
          versionRestore: restoreFor(groups.b),
        }),
      ]);
}

// Tour simple (pas de comparaison) : corps VERBATIM du chat:regenerate d'origine.
async function lancerTourRegenere(
    conversationId: string,
    lastUser: ChatMessage,
    payload: { model?: string; webSearch?: boolean },
    variant: "a" | "b" | undefined,
    turnSettings: TurnSettings,
    groups: { plain?: string; a?: string; b?: string },
    restoreFor: (g?: string) => { group: string; id: string } | null
  ) {
    await ctx.runAssistantTurn(conversationId, {
      content: lastUser.content,
      attachments: lastUser.attachments,
      modelId: payload?.model ?? null,
      settings: turnSettings,
      webSearch: payload?.webSearch === true,
      variant,
      versionGroup: variant === "a" ? groups.a : variant === "b" ? groups.b : groups.plain,
      versionRestore: restoreFor(
        variant === "a" ? groups.a : variant === "b" ? groups.b : groups.plain
      ),
    });
}''',
    ),
]


def charger() -> str:
    return FICHIER.read_bytes().decode("utf-8")


def transformer(txt: str) -> str:
    for i, (avant, apres) in enumerate(REMPLACEMENTS):
        n = txt.count(avant)
        if n != 1:
            raise SystemExit(f"ANCRE {i} : {n} occurrence(s), 1 attendu — abort")
        txt = txt.replace(avant, apres)
    return txt


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    original = charger()
    transforme = transformer(original)
    if args.dry_run:
        import difflib
        diff = difflib.unified_diff(
            original.splitlines(), transforme.splitlines(), "avant", "apres", lineterm=""
        )
        for ligne in diff:
            print(ligne)
        return
    FICHIER.write_bytes(transforme.encode("utf-8"))
    if charger() != transforme:
        raise SystemExit("RELECTURE : le fichier écrit diffère — abort")
    print(f"écrit : {FICHIER}")
    print(f"formes remplacées : {len(REMPLACEMENTS)}")


if __name__ == "__main__":
    main()
