"use client";

// La fiche d'un skill (DESIGN-EPURE §21 et §24 ; panneau réel lot 4 : §34) :
// un écran de 760 px où tout se fait SUR PLACE. Ce qu'il fait, sa source, son
// sujet, son dossier (lu avec son texte), ses utilisations, l'interrupteur,
// puis le texte du skill (SKILL.md) éditable sur place — « Enregistrer » et
// « Annuler » quand un brouillon diffère, « Remettre d'origine » au repos
// pour un skill fourni dont la copie diffère de l'origine. « Désinstaller… »
// n'est offert qu'aux skills IMPORTÉS : le moteur ne retire que ceux-là (les
// autres se désactivent). Aucune date d'utilisation n'existe : la fiche dit
// le compte. Un geste qui efface se demande sur place, jamais dans une boîte.

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Confirmation } from "@/components/settings/grille-commun";
import { SILENT_SERVICE, pluriel } from "@/components/settings/providers-objets";
import { dossierDe, nomSujet, sourceDe } from "@/components/settings/skills-objets";
import type { SkillContent, SkillHubInstalled, SkillView } from "@/lib/chat-types";
import type { SkillsApi } from "@/hooks/use-skills";

type OutilsFiche = { api: SkillsApi; dire: (message: string) => void };

/** Les lignes de la fiche : source, sujet, dossier (quand le texte est lu),
 *  utilisations — et le verrou, quand il est posé. */
function lignesDe(
  skill: SkillView,
  contenu: SkillContent | null,
  importes: SkillHubInstalled[] | null
): [string, string][] {
  const lignes: [string, string][] = [
    ["Source", sourceDe(skill, importes)],
    ["Sujet", nomSujet(skill.category)],
    ["Utilisations", skill.usage === 0 ? "jamais" : pluriel(skill.usage, "utilisation")],
  ];
  if (contenu?.path) lignes.splice(2, 0, ["Dossier", dossierDe(contenu.path)]);
  if (skill.locked) lignes.push(["Modifiable par Hermes", "non — verrouillé"]);
  return lignes;
}

/** Le brouillon en cours diffère-t-il du texte enregistré ? (Sans texte lu, non.) */
const texteModifie = (skill: SkillView, contenu: SkillContent | null, brouillons: Record<string, string>) =>
  contenu !== null && (brouillons[skill.name] ?? contenu.content) !== contenu.content;

/** « Remettre d'origine » : au repos, pour un skill FOURNI dont la copie diffère
 *  de l'origine — la liste des fournis modifiés vient de la commande du moteur. */
const peutRemettre = (
  skill: SkillView,
  modifies: string[] | null,
  modifie: boolean
): boolean => skill.provenance === "bundled" && !modifie && (modifies ?? []).includes(skill.name);

/** Le geste d'un brouillon : le texte part chez le moteur ; la note tombe sous
 *  la zone, la liste relue revient par `skills:changed`. */
async function enregistrerLeTexte(
  nom: string,
  brouillon: string,
  outils: OutilsFiche & { setEnCours: (v: boolean) => void; surNote: (note: string | null) => void }
) {
  const { api, setEnCours, surNote } = outils;
  setEnCours(true);
  const res = await api.enregistrerTexte(nom, brouillon);
  setEnCours(false);
  if (res === null) return surNote(SILENT_SERVICE);
  if (res.error) return surNote(`Refus du moteur — ${res.error}`);
  surNote("Enregistré — pris en compte à la prochaine conversation.");
}

async function basculerSkill(nom: string, actif: boolean, outils: OutilsFiche) {
  const res = await outils.api.basculer(nom, actif);
  if (res === null) return outils.dire(SILENT_SERVICE);
  if (res.error) outils.dire(`Refus du moteur — ${res.error}`);
}

async function remettreLeTexte(
  nom: string,
  outils: OutilsFiche & { surNote: (note: string | null) => void }
) {
  outils.surNote("Remise en cours…");
  outils.api.setBrouillon(nom, null);
  const res = await outils.api.remettre(nom);
  if (res === null) return outils.surNote(SILENT_SERVICE);
  if (res.error) outils.surNote(`Refus du moteur — ${res.error}`);
}

async function desinstallerSkill(
  nom: string,
  outils: OutilsFiche & { retour: () => void; setEnCours: (v: boolean) => void }
) {
  outils.setEnCours(true);
  const res = await outils.api.desinstaller(nom);
  outils.setEnCours(false);
  if (res === null) return outils.dire(SILENT_SERVICE);
  if (res.error) return outils.dire(`Désinstallation impossible — ${res.error}`);
  outils.retour();
  outils.dire(`Désinstallation de « ${nom} » en cours…`);
}

/** Les gestes du texte, sous la zone : le compte, la note du dernier geste, et
 *  — seulement quand ils ont à faire — « Annuler » et « Enregistrer » (un
 *  brouillon à enregistrer), « Remettre d'origine » (au repos). */
function GestesTexte({
  nom,
  brouillon,
  modifie,
  remettrePossible,
  enCours,
  note,
  surEnregistrer,
  surAnnuler,
  surRemettre,
}: {
  nom: string;
  brouillon: string;
  modifie: boolean;
  remettrePossible: boolean;
  enCours: boolean;
  note: string | null;
  surEnregistrer: () => void;
  surAnnuler: () => void;
  surRemettre: () => void;
}) {
  const [demande, setDemande] = useState(false);
  if (demande) {
    return (
      <div className="mt-2 flex flex-wrap items-center gap-2.5">
        <Confirmation
          message={`Remettre ${nom} à son texte d'origine ?`}
          libelle="Remettre"
          surAnnulation={() => setDemande(false)}
          surConfirmation={() => {
            setDemande(false);
            surRemettre();
          }}
        />
      </div>
    );
  }
  const compte = `${brouillon.split("\n").length} lignes · ${brouillon.length} caractères`;
  return (
    <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
      <span className="text-[12.5px] text-muted-foreground tabular-nums">
        {note ?? `${compte}${modifie ? " · non enregistré" : ""}`}
      </span>
      <div className="flex flex-wrap gap-2.5">
        {!modifie && remettrePossible && (
          <Button variant="outline" disabled={enCours} onClick={() => setDemande(true)}>
            Remettre d&apos;origine
          </Button>
        )}
        {modifie && (
          <Button variant="outline" disabled={enCours} onClick={surAnnuler}>
            Annuler
          </Button>
        )}
        {modifie && (
          <Button variant="primary" disabled={enCours} onClick={surEnregistrer}>
            {enCours ? "Enregistrement…" : "Enregistrer"}
          </Button>
        )}
      </div>
    </div>
  );
}

/** Le texte du skill, éditable sur place. Le brouillon vit dans le hook : il ne
 *  se perd pas quand la fiche se referme. */
function TexteSkill({
  skill,
  contenu,
  erreur,
  api,
  note,
  surNote,
  enCours,
  surEnCours,
  remettrePossible,
}: {
  skill: SkillView;
  contenu: SkillContent | null;
  erreur: string | null;
  api: SkillsApi;
  note: string | null;
  surNote: (note: string | null) => void;
  enCours: boolean;
  surEnCours: (valeur: boolean) => void;
  remettrePossible: boolean;
}) {
  const enregistre = contenu?.content ?? "";
  const brouillon = api.brouillons[skill.name] ?? enregistre;
  const modifie = texteModifie(skill, contenu, api.brouillons);
  if (erreur && contenu === null) {
    return (
      <div className="mt-6 border-t border-border pt-6">
        <p className="text-[12.5px] text-destructive">{erreur}</p>
      </div>
    );
  }
  return (
    <div className="mt-6 border-t border-border pt-6">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor="texte-du-skill" className="text-sm font-medium">
          Texte du skill
        </label>
        <span className="font-mono text-[12px] text-muted-foreground">SKILL.md</span>
      </div>
      <Textarea
        id="texte-du-skill"
        value={brouillon}
        disabled={contenu === null}
        onChange={(e) => {
          api.setBrouillon(skill.name, e.target.value);
          surNote(null);
        }}
        spellCheck={false}
        className="mt-3 min-h-[320px] resize-y p-4 font-mono text-[12.5px] leading-relaxed"
      />
      {contenu === null ? (
        <p className="mt-2 text-[12.5px] text-muted-foreground">Lecture du texte du skill…</p>
      ) : (
        <GestesTexte
          nom={skill.name}
          brouillon={brouillon}
          modifie={modifie}
          remettrePossible={remettrePossible}
          enCours={enCours}
          note={note}
          surEnregistrer={() => {
            if (modifie) void enregistrerLeTexte(skill.name, brouillon, { api, dire: surNote, setEnCours: surEnCours, surNote });
          }}
          surAnnuler={() => {
            api.setBrouillon(skill.name, null);
            surNote(null);
          }}
          surRemettre={() => void remettreLeTexte(skill.name, { api, dire: surNote, surNote })}
        />
      )}
    </div>
  );
}

/** Le bas de la fiche : « Désinstaller… » pour un skill IMPORTÉ seulement ;
 *  pour les autres, ce que le moteur sait faire (le désactiver). */
function GestesSkill({
  skill,
  api,
  dire,
  retour,
  enCours,
  surEnCours,
}: {
  skill: SkillView;
  api: SkillsApi;
  dire: (message: string) => void;
  retour: () => void;
  enCours: boolean;
  surEnCours: (valeur: boolean) => void;
}) {
  const [demande, setDemande] = useState(false);
  if (skill.provenance !== "hub") {
    const mots =
      skill.provenance === "bundled"
        ? "Fourni avec Hermes : il se désactive, ne se supprime pas."
        : "Créé ici : il se désactive — le moteur n'offre pas à le supprimer.";
    return (
      <p className="mt-6 border-t border-border pt-5 text-[12.5px] leading-relaxed text-muted-foreground">
        {mots}
      </p>
    );
  }
  return (
    <div className="mt-6 flex flex-wrap gap-2.5 border-t border-border pt-6">
      {demande ? (
        <Confirmation
          message={`Désinstaller ${skill.name} ? Son dossier part à la corbeille.`}
          libelle="Désinstaller"
          surAnnulation={() => setDemande(false)}
          surConfirmation={() => void desinstallerSkill(skill.name, { api, dire, retour, setEnCours: surEnCours })}
        />
      ) : (
        <Button variant="outline" disabled={enCours} onClick={() => setDemande(true)}>
          Désinstaller…
        </Button>
      )}
    </div>
  );
}

export function FicheSkill({
  skill,
  api,
  engineOn,
  dire,
  retour,
}: {
  skill: SkillView;
  api: SkillsApi;
  engineOn: boolean;
  dire: (message: string) => void;
  retour: () => void;
}) {
  const [contenu, setContenu] = useState<SkillContent | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);
  const { contenu: lireContenu } = api;

  // Le texte et son chemin se relisent à l'ouverture et après chaque liste
  // relue (une remise à l'origine change le texte).
  useEffect(() => {
    let vivant = true;
    void lireContenu(skill.name).then((res) => {
      if (!vivant) return;
      if (res?.contenu) {
        setContenu(res.contenu);
        setErreur(null);
      } else {
        setErreur(res?.error ?? "Le texte du skill n'a pas pu être lu.");
      }
    });
    return () => {
      vivant = false;
    };
  }, [skill.name, api.version, lireContenu]);

  const modifie = texteModifie(skill, contenu, api.brouillons);
  const lignes = lignesDe(skill, contenu, api.importes);
  return (
    <div className="max-w-[760px]">
      <p className="text-sm leading-relaxed text-muted-foreground">
        {skill.description || "Aucune description."}
      </p>
      <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-sm">
        {lignes.map(([nom, valeur]) => (
          <div key={nom} className="contents">
            <dt className="text-muted-foreground">{nom}</dt>
            <dd className="min-w-0 truncate" title={valeur}>
              {valeur}
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4 text-sm">
        <span>Activé</span>
        <Switch
          checked={skill.enabled}
          disabled={!engineOn || enCours}
          onCheckedChange={(valeur) => {
            setEnCours(true);
            void basculerSkill(skill.name, valeur, { api, dire }).finally(() => setEnCours(false));
          }}
          aria-label={skill.enabled ? `Désactiver ${skill.name}` : `Activer ${skill.name}`}
        />
      </div>
      <TexteSkill
        skill={skill}
        contenu={contenu}
        erreur={erreur}
        api={api}
        note={note}
        surNote={setNote}
        enCours={enCours}
        surEnCours={setEnCours}
        remettrePossible={peutRemettre(skill, api.modifies, modifie)}
      />
      <GestesSkill
        skill={skill}
        api={api}
        dire={dire}
        retour={retour}
        enCours={enCours}
        surEnCours={setEnCours}
      />
    </div>
  );
}
