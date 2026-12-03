"""P4-u (03/12) — SingleTabGuard (components/single-tab-guard.tsx, CC 40) :
9 feuilles (1 composant, 8 fonctions de module), corps VERBATIM découpés du
HEAD e1ceaf1 (aucun renommage sauf les 5 reprises listées). Fichier LF.

SingleTabGuard garde ses trois états, son pathname, guardActive, l'effet de
fermeture automatique et la coquille « if (!duplicate || dismissed) return null »
+ un appel. Tout le reste descend :
  creerCanal      — BroadcastChannel, repli null (navigateur sans canal) ;
  creerRecharge   — compteurs de session (reloadCount / lastReloadAt /
                    isReloading) + rechargerPrincipal (C-05), corps VERBATIM ;
  creerRoles      — claim / standBy VERBATIM (le `role` local vit ici) ;
  poserVerrou     — le bloc Web Locks VERBATIM (commentaire d'origine avec) ;
  battre          — le battement de 2 s (aLocks remplace locksApi,
                    estPrincipal() remplace role === "primary") ;
  surMessageCanal / surStorage / battementMort — les trois écouteurs ;
  BandeauDoublon  — le bandeau, JSX VERBATIM (setters reçus en props).

Usage : python p4u_single_tab_guard_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/single-tab-guard.tsx"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4u-dry-run.diff")

BRUT = FICHIER.read_bytes()
CRLF = b"\r\n" in BRUT


def charger() -> str:
    return FICHIER.read_bytes().decode("utf-8").replace("\r\n", "\n")


def ecrire(txt: str) -> None:
    FICHIER.write_bytes((txt.replace("\n", "\r\n") if CRLF else txt).encode("utf-8"))
    if charger() != txt:
        raise SystemExit("RELECTURE : differe — abort")


def _echec(msg):
    raise SystemExit(f"ANCRE : {msg} — abort")


FEUILLES = '''// ── Feuilles de SingleTabGuard (audit CRAP 2026-11, P4-u) : corps VERBATIM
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
@@reload@@
@@recharger@@
  return { count: reloadCount, rechargerPrincipal, enRechargement: () => isReloading };
}

/** Les deux rôles d'un montage : revendiquer la primeauté, ou se mettre en attente. */
function creerRoles(
  ownId: string,
  setDuplicate: (v: boolean) => void,
  channel: BroadcastChannel | null
) {
  let role: "primary" | "duplicate" = "primary";
@@claim@@
@@standby@@
  return { estPrincipal: () => role === "primary", claim, standBy };
}

/** Verrou Web Locks : rendu au démontage, il libère la primeauté au suivant. */
function poserVerrou(claim: () => void, estDemonte: () => boolean): (() => void) | null {
@@locks@@
}

/** Le battement de 2 s : présence du principal, relais s'il a disparu. */
function battre(
  estPrincipal: () => boolean,
  claim: () => void,
  ownId: string,
  aLocks: boolean
): void {
@@beat@@
}

/** Demande de rafraîchissement venue d'un doublon (BroadcastChannel). */
function surMessageCanal(
  event: MessageEvent,
  estPrincipal: () => boolean,
  recharger: () => void
): void {
@@onmsg@@
}

/** Demande de rafraîchissement venue d'un doublon (repli `storage`). */
function surStorage(event: StorageEvent, estPrincipal: () => boolean, recharger: () => void): void {
@@onstorage@@
}

/** Battement mort au départ : le doublon prend le relais immédiatement (sauf C-05). */
function battementMort(
  estPrincipal: () => boolean,
  enRechargement: () => boolean,
  ownId: string
): void {
@@onpagehide@@
}

interface BandeauDoublonProps {
  closeRefused: boolean;
  setCloseRefused: Dispatch<SetStateAction<boolean>>;
  setDismissed: Dispatch<SetStateAction<boolean>>;
}

/** Bandeau plein écran du doublon : fermer, ou garder la page. */
function BandeauDoublon({ closeRefused, setCloseRefused, setDismissed }: BandeauDoublonProps) {
  return (
@@jsx@@  );
}

'''

# (nom, a, b, première ligne attendue, dernière ligne attendue) — 1-based inclus.
TRANCHES = [
    ("reload", 135, 148, "    let reloadCount = 0;", "    }"),
    ("claim", 151, 156, "    const claim = () => {", "    };"),
    ("standby", 157, 174, "    const standBy = () => {", "    };"),
    ("locks", 179, 212, "    // Revue 2026-11-19 — Web Locks en primaire : le verrou", "    }"),
    ("beat", 214, 228, "    const beat = window.setInterval(() => {", "    }, BEAT_MS);"),
    ("recharger", 230, 241, "    const reloadPrimary = () => {", "    };"),
    ("onmsg", 242, 245, "    const onChannelMessage = (event: MessageEvent) => {", "    };"),
    ("onstorage", 246, 248, "    const onStorage = (event: StorageEvent) => {", "    };"),
    ("onpagehide", 249, 255, "    const onPageHide = () => {", "    };"),
    ("cleanup", 260, 273, "    return () => {", "    };"),
    ("jsx", 279, 309, '    <div className="fixed inset-0 z-[100]', "    </div>"),
]

# Reprises de nom, comptées (verbatim au-delà).
REPRISES = {
    "claim": [],
    "standby": [],
    "reload": [],
    "recharger": [("    const reloadPrimary = () => {", "  const rechargerPrincipal = () => {")],
    "locks": [
        ("    // Revue 2026-11-19 — Web Locks en primaire : le verrou", "  // Revue 2026-11-19 — Web Locks en primaire : le verrou"),
        ("    const locksApi = (navigator as", "  const locksApi = (navigator as"),
        ("    let releaseWebLock: (() => void) | null = null;\n", ""),
        ("    if (locksApi) {", "  if (!locksApi) return null;"),
        ("      releaseWebLock = notifyRelease;\n", ""),
        ("          if (!unmounted) claim();", "    if (!estDemonte()) claim();"),
        ("\n    }", "\n  return notifyRelease;"),
    ],
    "beat": [
        ("      if (locksApi) {", "  if (aLocks) {"),
        ("        if (role === \"primary\")", "    if (estPrincipal())"),
        ("      if (role === \"primary\") {", "    if (estPrincipal()) {"),
    ],
    "onmsg": [
        ('      if (data?.type === "hermes-dup" && role === "primary") reloadPrimary();',
         '  if (data?.type === "hermes-dup" && estPrincipal()) recharger();'),
    ],
    "onstorage": [
        ('      if (event.key === DUP_SIGNAL_KEY && role === "primary") reloadPrimary();',
         '  if (event.key === DUP_SIGNAL_KEY && estPrincipal()) recharger();'),
    ],
    "onpagehide": [
        ("      if (role === \"primary\" && !isReloading) writeHeartbeat(ownId, 0);",
         "  if (estPrincipal() && !enRechargement()) writeHeartbeat(ownId, 0);"),
    ],
}

REMPLACEMENTS = [
    (118, 274, """  useEffect(() => {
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

@@cleanup@@
  }, [guardActive]);
"""),
    (276, 311, """  if (!duplicate || dismissed) return null;

  return (
    <BandeauDoublon
      closeRefused={closeRefused}
      setCloseRefused={setCloseRefused}
      setDismissed={setDismissed}
    />
  );
}
"""),
]


def tranche(lignes, nom, a, b, debut, fin):
    bloc = lignes[a - 1:b]
    if not bloc or not bloc[0].startswith(debut):
        _echec(f"{nom} : ligne {a} « {(bloc[0] if bloc else '')[:70]} » au lieu de « {debut[:70]} »")
    if bloc[-1].rstrip() != fin.rstrip():
        _echec(f"{nom} : ligne {b} « {bloc[-1][:70]} » au lieu de « {fin[:70]} »")
    return list(bloc)


SANS_ENVELOPPE = {"beat", "onmsg", "onstorage", "onpagehide"}


def appliquer(nom, bloc):
    if nom in SANS_ENVELOPPE:
        bloc = bloc[1:-1]
    txt = "\n".join(bloc)
    for avant, apres in REPRISES.get(nom, []):
        if txt.count(avant) != 1:
            _echec(f"{nom} : reprise {avant[:60]!r} en {txt.count(avant)} exemplaire(s)")
        txt = txt.replace(avant, apres)
    return txt.split("\n")


def transformer(txt: str) -> str:
    for nom_gab, gabarit in (("FEUILLES", FEUILLES),):
        if "***" in gabarit:
            _echec(f"{nom_gab} : gabarit corrompu (« *** »)")
        if "..." in gabarit:
            _echec(f"{nom_gab} : gabarit corrompu (« ... »)")
    lignes = txt.split("\n")
    if len(lignes) != 312 or lignes[-1] != "":
        _echec(f"fichier : {len(lignes) - 1} lignes, 311 attendues (HEAD e1ceaf1)")
    if txt.count("export function SingleTabGuard(") != 1:
        _echec("signature SingleTabGuard : introuvable ou multiple")

    corps = {}
    for nom, a, b, debut, fin in TRANCHES:
        corps[nom] = appliquer(nom, tranche(lignes, nom, a, b, debut, fin))

    # Remplacements dans l'orchestrateur, du bas vers le haut.
    for a, b, texte in sorted(REMPLACEMENTS, reverse=True):
        if "@@cleanup@@" in texte:
            pieces = texte.split("@@cleanup@@")
            blocs = ["".join(l + "\n" for l in corps["cleanup"])]
            texte = pieces[0] + blocs[0] + pieces[1]
        lignes[a - 1:b] = texte.split("\n")[:-1]

    # Les tranches sorties de l'orchestrateur ne doivent plus y figurer.
    restant = "\n".join(lignes)
    for garde in ("const standBy = () => {", "const reloadPrimary = () => {",
                  "window.setInterval(() => {", "const claim = () => {"):
        if garde in restant:
            _echec(f"orchestrateur : « {garde} » encore présent")
    if restant.count("<BandeauDoublon") != 1:
        _echec("appel BandeauDoublon manquant")

    feuilles = FEUILLES
    marques = {m for m in feuilles.split("@@")[1::2] if m}
    attendues = {n for n in corps if n != "cleanup"}
    if marques != attendues:
        _echec(f"marques {sorted(marques)} != corps {sorted(attendues)}")
    for nom, bloc in corps.items():
        if nom == "cleanup":
            continue
        marque = f"@@{nom}@@"
        if feuilles.count(marque) != 1:
            _echec(f"marque {marque} : {feuilles.count(marque)} occurrence(s)")
        feuilles = feuilles.replace(marque, "".join(l + "\n" for l in bloc))
    if "@@" in feuilles:
        _echec("marque non substituée")
    # Import des types de setter (le bandeau les reçoit en props).
    ancien_import = 'import { useEffect, useState } from "react";'
    if feuilles and txt.count(ancien_import) != 1:
        _echec("import react : introuvable")
    return (restant.replace(ancien_import, 'import { useEffect, useState, type Dispatch, type SetStateAction } from "react";')
            .replace("export function SingleTabGuard(", feuilles + "export function SingleTabGuard("))


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()
    avant = charger()
    apres = transformer(avant)
    diff = list(difflib.unified_diff(avant.split("\n"), apres.split("\n"),
                                     "avant", "apres", lineterm="", n=2))
    SORTIE_DIFF.write_text("\n".join(diff), encoding="utf-8")
    print(f"diff : {len(diff)} lignes -> {SORTIE_DIFF}")
    print(f"ajoutees : {sum(1 for l in diff if l.startswith('+') and not l.startswith('+++'))}")
    if args.dry_run:
        print("DRY-RUN : rien écrit")
        return
    ecrire(apres)
    print("ECRIT", FICHIER)


if __name__ == "__main__":
    main()
