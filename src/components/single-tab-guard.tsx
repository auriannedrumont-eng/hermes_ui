// Garde « un seul onglet » (2026-11-15) — demande de l'utilisatrice : « que
// le lanceur détecte si un onglet Hermes est déjà ouvert et qu'il ferme ou
// relance sur ce même onglet ». Un lanceur .bat/PowerShell n'a aucun droit
// sur les onglets d'un navigateur (isolation système) : la coordination se
// fait donc DANS la page, déclenchée par le lanceur qui rouvre l'adresse.
//
// Comportement :
//  1) chaque onglet écrit un battement de cœur dans localStorage (2 s) ;
//  2) un nouvel onglet qui trouve un principal vivant lui demande de se
//     rafraîchir (il charge ainsi la toute dernière version — les
//     conversations vivent dans la base, rien ne se perd), puis affiche un
//     bandeau discret et tente de se fermer tout seul ; si le navigateur
//     refuse de fermer une page ouverte par le système (protection normale),
//     le bandeau indique de la fermer à la main ;
//  3) si l'onglet principal disparaît, un onglet en attente prend le relais
//     (immédiatement : le principal écrit un battement mort en partant).
// Fenêtres installées en application (PWA, mode autonome) : volontairement
// hors du dispositif — elles se comportent comme des applications, pas
// comme des onglets. Stockage indisponible (navigation privée) : la garde
// se tait, l'application se comporte comme avant.
"use client";

import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";

const HEARTBEAT_KEY = "hermes.single.tab";
const DUP_SIGNAL_KEY = "hermes.dup.signal";
const CHANNEL_NAME = "hermes.single.tab";
const BEAT_MS = 2000; // battement de cœur de l'onglet principal
const STALE_MS = 7000; // au-delà, le principal est considéré parti
const RELOAD_DEBOUNCE_MS = 2500; // ignore les doubles signaux rapprochés

declare global {
  interface Window {
    __hermesTabRole?: "primary" | "duplicate";
    __hermesReloadCount?: number;
  }
}

type Heartbeat = { id: string; ts: number };

function isStandalone(): boolean {
  try {
    return window.matchMedia("(display-mode: standalone)").matches;
  } catch {
    return false;
  }
}

function tabId(): string {
  try {
    let id = window.sessionStorage.getItem("hermes.tab.id");
    if (!id) {
      id = `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
      window.sessionStorage.setItem("hermes.tab.id", id);
    }
    return id;
  } catch {
    return "t-anonyme";
  }
}

function readHeartbeat(): Heartbeat | null {
  try {
    const raw = window.localStorage.getItem(HEARTBEAT_KEY);
    if (!raw) return null;
    const beat = JSON.parse(raw) as Heartbeat;
    if (!beat || typeof beat.ts !== "number" || !beat.id) return null;
    return beat;
  } catch {
    return null;
  }
}

function writeHeartbeat(id: string, ts: number): void {
  try {
    window.localStorage.setItem(HEARTBEAT_KEY, JSON.stringify({ id, ts }));
  } catch {
    /* stockage indisponible : la garde se tait */
  }
}

function otherIsPrimary(beat: Heartbeat | null, ownId: string): boolean {
  return !!beat && beat.id !== ownId && Date.now() - beat.ts < STALE_MS;
}

// ── Feuilles de SingleTabGuard (audit CRAP 2026-11, P4-u) : corps VERBATIM
// découpés du HEAD (aucun renommage sauf les reprises listées dans le script) —
// les commentaires qui documentent un mécanisme partent AVEC lui.

/** Canal de coordination des onglets ; null = repli par `storage`. */
function creerCanal(): BroadcastChannel | null {
  try {
    return new BroadcastChannel(CHANNEL_NAME);
  } catch {
    return null; // navigateur sans BroadcastChannel : repli « storage »
  }
}

/** Compteur de rechargements volontaires de la session (+ le rechargement lui-même). */
function creerRecharge() {
    let reloadCount = 0;
    let lastReloadAt = 0;
    // C-05 : rechargement volontaire du principal — pendant lui-même, le
    // pagehide ne doit PAS écrire de battement mort (sinon l'onglet en
    // attente prend le relais pendant que le principal recharge, et les
    // deux onglets s'inversent en boucle).
    let isReloading = false;
    try {
      reloadCount = Number(window.sessionStorage.getItem("hermes.reload.count") || 0) || 0;
      lastReloadAt = Number(window.sessionStorage.getItem("hermes.last.reload") || 0) || 0;
    } catch {
      reloadCount = 0;
      lastReloadAt = 0;
    }

  const rechargerPrincipal = () => {
      if (Date.now() - lastReloadAt < RELOAD_DEBOUNCE_MS) return;
      lastReloadAt = Date.now();
      try {
        window.sessionStorage.setItem("hermes.last.reload", String(lastReloadAt));
        window.sessionStorage.setItem("hermes.reload.count", String(reloadCount + 1));
      } catch {
        /* tant pis pour la mémo du compte */
      }
      isReloading = true;
      window.location.reload();
    };

  return { count: reloadCount, rechargerPrincipal, enRechargement: () => isReloading };
}

/** Les deux rôles d'un montage : revendiquer la primeauté, ou se mettre en attente. */
function creerRoles(
  ownId: string,
  setDuplicate: (v: boolean) => void,
  channel: BroadcastChannel | null
) {
  let role: "primary" | "duplicate" = "primary";
    const claim = () => {
      role = "primary";
      window.__hermesTabRole = "primary";
      writeHeartbeat(ownId, Date.now());
      setDuplicate(false);
    };

    const standBy = () => {
      role = "duplicate";
      window.__hermesTabRole = "duplicate";
      setDuplicate(true);
      // demande à l'onglet EXISTANT de se rafraîchir (il charge la dernière
      // version) — par le canal dédié, et par la clé de repli dont
      // l'événement « storage » ne se déclenche que chez les autres onglets.
      try {
        channel?.postMessage({ type: "hermes-dup", from: ownId });
      } catch {
        /* canal absent */
      }
      try {
        window.localStorage.setItem(DUP_SIGNAL_KEY, JSON.stringify({ from: ownId, ts: Date.now() }));
      } catch {
        /* stockage indisponible */
      }
    };

  return { estPrincipal: () => role === "primary", claim, standBy };
}

/** Verrou Web Locks : rendu au démontage, il libère la primeauté au suivant. */
function poserVerrou(claim: () => void, estDemonte: () => boolean): (() => void) | null {
  // Revue 2026-11-19 — Web Locks en primaire : le verrou `navigator.locks`
    // est réputé « tenu » tant que l'onglet vit, sans écrire sur disque.
    // Quand le principal disparaît (fermeture, crash), le DOUBLON acquiert
    // le verrou et prend le relais immédiatement. Le battement localStorage
    // (2 s) reste actif en REPLI : les navigateurs sans Web Locks gardent le
    // comportement d'origine, et l'horloge du battement reste lue par les
    // VIEUX onglets déjà ouverts.
    // Revue P1-P7 (B13) : claim() DANS le callback, AVANT l'attente —
    // l'ancien code le plaçait dans .then() qui ne tournait qu'APRÈS le
    // retour du callback (donc après `await released`, résolu au démontage)
    // : un doublon qui acquérait le verrou (principal parti) restait à vie
    // sur la modale — claim() n'arrivait jamais tant que l'onglet vivait,
    // et le repli par battement est coupé quand locksApi existe.
  const locksApi = (navigator as { locks?: { request: (name: string, cb: () => Promise<void>) => Promise<void> } }).locks;
  if (!locksApi) return null;
      let notifyRelease: () => void = () => {};
      const released = new Promise<void>((resolve) => {
        notifyRelease = resolve;
      });
      locksApi
        .request(CHANNEL_NAME, async () => {
          // Verrou acquis : cet onglet EST le principal — revendication
          // immédiate (principal au premier arrivé, doublon au relais),
          // puis on TIENT le verrou jusqu'au démontage.
    if (!estDemonte()) claim();
          await released;
          // Le return libère le verrou — seulement au démontage de l'onglet.
        })
        .catch(() => {
          /* API indisponible : le repli heartbeat prend le relais */
        });
  return notifyRelease;

}

/** Le battement de 2 s : présence du principal, relais s'il a disparu. */
function battre(
  estPrincipal: () => boolean,
  claim: () => void,
  ownId: string,
  aLocks: boolean
): void {
  if (aLocks) {
        // Mode Web Locks : le verrou porte la primeauté, le battement ne
        // sert que de signal de présence pour les VIEUX onglets (pas de
        // claim/standBy ici — pas d'inversion de rôles).
    if (estPrincipal()) writeHeartbeat(ownId, Date.now());
        return;
      }
    if (estPrincipal()) {
        writeHeartbeat(ownId, Date.now());
        return;
      }
      if (otherIsPrimary(readHeartbeat(), ownId)) return; // principal vivant
      claim(); // le principal a disparu : on prend le relais

}

/** Demande de rafraîchissement venue d'un doublon (BroadcastChannel). */
function surMessageCanal(
  event: MessageEvent,
  estPrincipal: () => boolean,
  recharger: () => void
): void {
      const data = event.data as { type?: string } | null;
  if (data?.type === "hermes-dup" && estPrincipal()) recharger();

}

/** Demande de rafraîchissement venue d'un doublon (repli `storage`). */
function surStorage(event: StorageEvent, estPrincipal: () => boolean, recharger: () => void): void {
  if (event.key === DUP_SIGNAL_KEY && estPrincipal()) recharger();

}

/** Battement mort au départ : le doublon prend le relais immédiatement (sauf C-05). */
function battementMort(
  estPrincipal: () => boolean,
  enRechargement: () => boolean,
  ownId: string
): void {
      // battement mort : un onglet en attente prend le relais immédiatement
      // au lieu d'attendre l'expiration des 7 s — SAUF si le principal se
      // recharge volontairement (C-05) : son battement reste vivant, le
      // doublon ne doit pas usurper le rôle pendant le rechargement.
  if (estPrincipal() && !enRechargement()) writeHeartbeat(ownId, 0);

}

interface BandeauDoublonProps {
  closeRefused: boolean;
  setCloseRefused: Dispatch<SetStateAction<boolean>>;
  setDismissed: Dispatch<SetStateAction<boolean>>;
}

/** Bandeau plein écran du doublon : fermer, ou garder la page. */
function BandeauDoublon({ closeRefused, setCloseRefused, setDismissed }: BandeauDoublonProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-lg border bg-card p-6 text-card-foreground shadow-xl">
        <h2 className="text-lg font-semibold">
          Hermes est déjà ouvert dans un autre onglet
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          L&apos;onglet existant a été actualisé — cette page n&apos;est plus
          utile.
          {closeRefused
            ? " Le navigateur refuse de la fermer tout seul : fermez-la à la main."
            : ""}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button
            onClick={() => {
              try {
                window.close();
              } catch {
                /* refus */
              }
              window.setTimeout(() => setCloseRefused(true), 1200);
            }}
          >
            Fermer cette page
          </Button>
          <Button variant="ghost" onClick={() => setDismissed(true)}>
            Garder cette page ouverte
          </Button>
        </div>
      </div>
    </div>
  );
}

export function SingleTabGuard() {
  const [duplicate, setDuplicate] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [closeRefused, setCloseRefused] = useState(false);
  const pathname = usePathname();

  // Revue 2026-11-19, M-6 (F) : la page de partage publique /shared/<token>
  // ne participe pas à l'exclusivité d'onglet. Elle est sans session ni état :
  // ouvrir son propre lien de partage (vérification avant envoi, parcours
  // normal) faisait de l'onglet de partage un « doublon » — bandeau plein
  // écran, tentative de fermeture, et surtout reloadPrimary() qui relançait
  // l'onglet APPLICATION. La garde s'installe donc seulement hors /shared.
  const guardActive = pathname === null || !pathname.startsWith("/shared");

  // Tentative de fermeture automatique du doublon : si la page est encore
  // là 1,5 s après l'appel, le navigateur a refusé (page ouverte par le
  // système, pas par un script) — le bandeau le dit honnêtement.
  useEffect(() => {
    if (!duplicate) return;
    const attempt = window.setTimeout(() => {
      try {
        window.close();
      } catch {
        /* refus silencieux */
      }
      window.setTimeout(() => setCloseRefused(true), 1500);
    }, 2000);
    return () => window.clearTimeout(attempt);
  }, [duplicate]);

  useEffect(() => {
    if (isStandalone()) return; // fenêtre PWA : pas un onglet, garde éteinte
    if (!guardActive) return; // /shared : page publique, hors dispositif (M-6)

    const ownId = tabId();
    // Revue P1-P7 (B13) : tout claim() après le nettoyage est bloqué — le
    // démontage laisse `unmounted` vrai, et le verrou Web Locks comme le
    // battement le consultent par `estDemonte`.
    let unmounted = false;
    const channel = creerCanal();
    const recharge = creerRecharge();
    window.__hermesReloadCount = recharge.count;
    const roles = creerRoles(ownId, setDuplicate, channel);

    if (otherIsPrimary(readHeartbeat(), ownId)) roles.standBy();
    else roles.claim();

    const releaseWebLock = poserVerrou(roles.claim, () => unmounted);

    const beat = window.setInterval(
      () => battre(roles.estPrincipal, roles.claim, ownId, releaseWebLock !== null),
      BEAT_MS
    );

    const onChannelMessage = (event: MessageEvent) =>
      surMessageCanal(event, roles.estPrincipal, recharge.rechargerPrincipal);
    const onStorage = (event: StorageEvent) =>
      surStorage(event, roles.estPrincipal, recharge.rechargerPrincipal);
    const onPageHide = () =>
      battementMort(roles.estPrincipal, recharge.enRechargement, ownId);
    channel?.addEventListener("message", onChannelMessage);
    window.addEventListener("storage", onStorage);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      unmounted = true;
      window.clearInterval(beat);
      releaseWebLock?.(); // libère le verrou Web Locks : le relais est immédiat
      try {
        channel?.removeEventListener("message", onChannelMessage);
        channel?.close();
      } catch {
        /* déjà fermé */
      }
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pagehide", onPageHide);
      onPageHide();
    };

  }, [guardActive]);

  if (!duplicate || dismissed) return null;

  return (
    <BandeauDoublon
      closeRefused={closeRefused}
      setCloseRefused={setCloseRefused}
      setDismissed={setDismissed}
    />
  );
}
