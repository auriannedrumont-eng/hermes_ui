"""P4-y (03/12) — ProfilesSection (settings/profiles-section.tsx, CC 36) :
11 feuilles (5 fonctions de module, 6 composants), corps VERBATIM découpés du
HEAD f8c0b6a (aucun renommage de corps ; 6 reprises comptées).

ProfilesSection garde ses états, le bus « profil appliqué », les wrappers des
quatre gestes, la garde destructive et sa coquille (titre, chapeau, 5 appels) :
  persisterProfils  — l'écriture de la liste (ack vérifié, toasts) ;
  creerProfil       — création depuis les réglages courants ;
  dupliquerProfil   — copie « (copie) » ;
  supprimerProfil   — retrait (mémorisé : profil appliqué) ;
  appliquerProfil   — application immédiate par le bus client ;
  EnTeteListe       — titre + bouton « Créer un profil » ;
  BandeauFlash      — bandeau de confirmation (role=status) ;
  AlerteService     — bandeau « service muet » (role=alert) ;
  FormulaireCreation— le champ de nom et ses deux boutons ;
  ListeProfils      — chargement, liste vide, lignes ;
  LigneProfil       — une ligne : nom, pastille, résumé, appliquer/dupliquer/supprimer.

Usage : python p4y_profiles_feuilles.py --dry-run
"""
import argparse
import difflib
from pathlib import Path

RACINE = Path(__file__).resolve().parents[3]
FICHIER = RACINE / "src/components/settings/profiles-section.tsx"
SORTIE_DIFF = Path("F:/hermes/data/cache/scratch/p4y-dry-run.diff")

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


FEUILLES = '''// ── Feuilles de ProfilesSection (audit CRAP 2026-11, P4-y) : corps VERBATIM
// découpés du HEAD ; les dépendances arrivent par un objet `deps` déstructuré
// sous le MÊME nom, les composants reçoivent les setters en props.

type ProfilToast = ReturnType<typeof useToast>["toast"];

/** Persiste la nouvelle liste (ack vérifié + broadcast settings:changed).
 *  Retourne false en cas d'échec — l'appelant n'affiche PAS de succès. */
async function persisterProfils(list: ChatProfile[], deps: { toast: ProfilToast }): Promise<boolean> {
  const { toast } = deps;
@@persist@@}

interface CreationDeps {
  name: string;
  setName: Dispatch<SetStateAction<string>>;
  setCreating: Dispatch<SetStateAction<boolean>>;
  loaded: boolean;
  saving: boolean;
  profiles: ChatProfile[];
  persist: (list: ChatProfile[]) => Promise<boolean>;
  setSaving: Dispatch<SetStateAction<boolean>>;
  setFlash: Dispatch<SetStateAction<string | null>>;
}

/** Crée un profil à partir des réglages courants (garde : liste lue, pas en vol). */
async function creerProfil(deps: CreationDeps): Promise<void> {
  const { name, setName, setCreating, loaded, saving, profiles, persist, setSaving, setFlash } = deps;
@@create@@}

interface DuplicationDeps {
  p: ChatProfile;
  loaded: boolean;
  saving: boolean;
  profiles: ChatProfile[];
  persist: (list: ChatProfile[]) => Promise<boolean>;
  setSaving: Dispatch<SetStateAction<boolean>>;
  setFlash: Dispatch<SetStateAction<string | null>>;
}

/** Duplique un profil (la copie porte le suffixe « (copie) »). */
async function dupliquerProfil(deps: DuplicationDeps): Promise<void> {
  const { p, loaded, saving, profiles, persist, setSaving, setFlash } = deps;
@@duplicate@@}

interface SuppressionDeps {
  p: ChatProfile;
  loaded: boolean;
  saving: boolean;
  appliedId: string | null;
  profiles: ChatProfile[];
  persist: (list: ChatProfile[]) => Promise<boolean>;
  setSaving: Dispatch<SetStateAction<boolean>>;
  setFlash: Dispatch<SetStateAction<string | null>>;
}

/** Supprime un profil (la mémorisation du profil appliqué tombe avec lui). */
async function supprimerProfil(deps: SuppressionDeps): Promise<void> {
  const { p, loaded, saving, appliedId, profiles, persist, setSaving, setFlash } = deps;
@@remove@@}

/** Applique un profil : le bus de réglages client fait l'effet, sans le moteur. */
function appliquerProfil(p: ChatProfile, deps: { setFlash: Dispatch<SetStateAction<string | null>> }): void {
  const { setFlash } = deps;
@@apply@@}

/** En-tête de la liste : titre, rappel et bouton « Créer un profil ». */
function EnTeteListe({ onCreer }: { onCreer: () => void }) {
  return (
@@entete@@  );
}

/** Bandeau de confirmation (role=status, annoncé aux lecteurs d'écran). */
function BandeauFlash({ flash }: { flash: string | null }) {
  return (
    <>
@@flash@@    </>
  );
}

/** Bandeau « service muet » : les modifications restent bloquées, dit. */
function AlerteService({ error }: { error: unknown }) {
  return (
    <>
@@erreur@@    </>
  );
}

interface FormulaireCreationProps {
  creating: boolean;
  name: string;
  setName: Dispatch<SetStateAction<string>>;
  setCreating: Dispatch<SetStateAction<boolean>>;
  saving: boolean;
  loaded: boolean;
  onCreate: () => void;
}

/** Champ de nom + Annuler / Créer (Entrée crée, Échap annule). */
function FormulaireCreation({
  creating,
  name,
  setName,
  setCreating,
  saving,
  loaded,
  onCreate,
}: FormulaireCreationProps) {
  return (
    <>
@@formulaire@@    </>
  );
}

interface ListeProfilsProps {
  profiles: ChatProfile[];
  loaded: boolean;
  error: unknown;
  creating: boolean;
  appliedId: string | null;
  saving: boolean;
  onApply: (p: ChatProfile) => void;
  onDuplicate: (p: ChatProfile) => void;
  onSupprimer: (p: ChatProfile) => void;
}

/** Cadre de la liste : chargement, liste vide, lignes. */
function ListeProfils({
  profiles,
  loaded,
  error,
  creating,
  appliedId,
  saving,
  onApply,
  onDuplicate,
  onSupprimer,
}: ListeProfilsProps) {
  return (
@@liste@@  );
}

interface LigneProfilProps {
  p: ChatProfile;
  applied: boolean;
  premier: boolean;
  saving: boolean;
  onApply: () => void;
  onDuplicate: () => void;
  onSupprimer: () => void;
}

/** Une ligne : nom, pastille « appliqué », résumé, trois boutons. */
function LigneProfil({ p, applied, premier, saving, onApply, onDuplicate, onSupprimer }: LigneProfilProps) {
  return (
@@ligne@@  );
}

'''

# (nom, a, b, première ligne attendue, dernière ligne attendue) — 1-based inclus.
TRANCHES = [
    ("persist", 62, 78, "    const res = await emitAck<{ ok?: boolean; error?: string }>(\"settings:set\", {", "    return true;"),
    ("create", 82, 96, "    const trimmed = name.trim();", "    setFlash(`Profil « ${profile.name} » créé à partir des réglages actuels.`);"),
    ("duplicate", 100, 110, "    if (!loaded || saving) return;", "    if (ok) setFlash(`Profil dupliqué : « ${copy.name} ».`);"),
    ("remove", 114, 120, "    if (!loaded || saving) return;", "    setFlash(`Profil « ${p.name} » supprimé.`);"),
    ("apply", 124, 126, "    applyProfile(p);", "    setFlash(`Profil « ${p.name} » appliqué — effet au prochain tour.`);"),
    ("entete", 137, 154, '      <div className="flex items-center justify-between">', "      </div>"),
    ("flash", 156, 164, "      {flash ? (", "      ) : null}"),
    ("erreur", 166, 175, "      {error ? (", "      ) : null}"),
    ("formulaire", 177, 232, "      {creating ? (", "      ) : null}"),
    ("liste", 234, 305, '      <div className="mt-2.5 rounded-xl border border-border px-4 py-1">', "      </div>"),
    ("ligne", 249, 302, "            <div", "            </div>"),
]

REPRISES = {
    "entete": [("onClick={() => {\n            setCreating((v) => !v);\n            setName(\"\");\n          }}",
                "onClick={onCreer}")],
    "formulaire": [("void create();", "void onCreate();"),
                   ("onClick={() => void create()}", "onClick={() => void onCreate()}")],
    "ligne": [('                i > 0 && "border-t",', '                premier && "border-t",'),
              ("onClick={() => apply(p)}", "onClick={onApply}"),
              ("onClick={() => void duplicate(p)}", "onClick={onDuplicate}"),
              ("onClick={() => setPendingRemove(p)}", "onClick={onSupprimer}")],
}

REMPLACEMENTS = [
    (61, 127, """  const persist = (list: ChatProfile[]): Promise<boolean> => persisterProfils(list, { toast });
  const create = () =>
    creerProfil({ name, setName, setCreating, loaded, saving, profiles, persist, setSaving, setFlash });
  const duplicate = (p: ChatProfile) =>
    dupliquerProfil({ p, loaded, saving, profiles, persist, setSaving, setFlash });
  const remove = (p: ChatProfile) =>
    supprimerProfil({ p, loaded, saving, appliedId, profiles, persist, setSaving, setFlash });
  const apply = (p: ChatProfile) => appliquerProfil(p, { setFlash });
"""),
    (234, 305, """      <ListeProfils
        profiles={profiles}
        loaded={loaded}
        error={error}
        creating={creating}
        appliedId={appliedId}
        saving={saving}
        onApply={apply}
        onDuplicate={duplicate}
        onSupprimer={setPendingRemove}
      />
"""),
    (177, 232, """      <FormulaireCreation
        creating={creating}
        name={name}
        setName={setName}
        setCreating={setCreating}
        saving={saving}
        loaded={loaded}
        onCreate={create}
      />
"""),
    (156, 175, """      <BandeauFlash flash={flash} />
      <AlerteService error={error} />
"""),
    (137, 154, """      <EnTeteListe
        onCreer={() => {
          setCreating((v) => !v);
          setName("");
        }}
      />
"""),
]


def tranche(lignes, nom, a, b, debut, fin):
    bloc = lignes[a - 1:b]
    if not bloc or not bloc[0].startswith(debut):
        _echec(f"{nom} : ligne {a} « {(bloc[0] if bloc else '')[:70]} » au lieu de « {debut[:70]} »")
    if bloc[-1].rstrip() != fin.rstrip():
        _echec(f"{nom} : ligne {b} « {bloc[-1][:70]} » au lieu de « {fin[:70]} »")
    return list(bloc)


def appliquer(nom, bloc):
    txt = "\n".join(bloc)
    for avant, apres in REPRISES.get(nom, []):
        if txt.count(avant) != 1:
            _echec(f"{nom} : reprise {avant[:40]!r} en {txt.count(avant)} exemplaire(s)")
        txt = txt.replace(avant, apres)
    return txt.split("\n")


def transformer(txt: str) -> str:
    if "***" in FEUILLES:
        _echec("FEUILLES : gabarit corrompu (« *** »)")
    if "..." in FEUILLES:
        _echec("FEUILLES : gabarit corrompu (« ... »)")
    lignes = txt.split("\n")
    if len(lignes) != 325 or lignes[-1] != "":
        _echec(f"fichier : {len(lignes) - 1} lignes, 324 attendues (HEAD f8c0b6a)")

    corps = {}
    for nom, a, b, debut, fin in TRANCHES:
        corps[nom] = appliquer(nom, tranche(lignes, nom, a, b, debut, fin))
    # La liste garde sa structure : 234-245 (cadre, chargement, liste vide), la
    # boucle RÉÉCRITE (appel de LigneProfil), 305 (fermeture du cadre).
    if not lignes[245].startswith("        {profiles.map(") or lignes[303].strip() != "})}" \
            or lignes[304].strip() != "</div>":
        _echec("liste : bornes du map inattendues")
    corps["liste"] = lignes[233:245] + ["__MAP__PLACEHOLDER__"] + [lignes[304]]
    map_txt = """        {profiles.map((p, i) => {
          const applied = appliedId === p.id;
          return (
            <LigneProfil
              key={p.id}
              p={p}
              applied={applied}
              premier={i > 0}
              saving={saving}
              onApply={() => onApply(p)}
              onDuplicate={() => onDuplicate(p)}
              onSupprimer={() => onSupprimer(p)}
            />
          );
        })}"""
    if corps["liste"].count("__MAP__PLACEHOLDER__") != 1:
        _echec("liste : marque absente ou multiple")
    i_map = corps["liste"].index("__MAP__PLACEHOLDER__")
    corps["liste"][i_map:i_map + 1] = map_txt.split("\n")

    for a, b, texte in sorted(REMPLACEMENTS, reverse=True):
        lignes[a - 1:b] = texte.split("\n")[:-1]

    sortie = "\n".join(lignes)
    for garde in ("const res = await emitAck", "const trimmed = name.trim()",
                  "applyProfile(p);", "<AddLine"):
        if garde in sortie:
            _echec(f"orchestrateur : « {garde} » encore présent")

    feuilles = FEUILLES
    marques = {m for m in feuilles.split("@@")[1::2] if m}
    if marques != set(corps):
        _echec(f"marques {sorted(marques)} != corps {sorted(corps)}")
    for nom in sorted(corps):
        marque = f"@@{nom}@@"
        if feuilles.count(marque) != 1:
            _echec(f"marque {marque} : {feuilles.count(marque)} occurrence(s)")
        feuilles = feuilles.replace(marque, "".join(l + "\n" for l in corps[nom]))
    if "@@" in feuilles:
        _echec("marque non substituée")

    impot = 'import { useEffect, useState } from "react";'
    if sortie.count(impot) != 1:
        _echec(f"import react : {sortie.count(impot)} occurrence(s)")
    sortie = sortie.replace(
        impot, 'import { useEffect, useState, type Dispatch, type SetStateAction } from "react";'
    )

    ancre = "export function ProfilesSection()"
    if sortie.count(ancre) != 1:
        _echec("signature ProfilesSection : introuvable ou multiple")
    return sortie.replace(ancre, feuilles + ancre)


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
