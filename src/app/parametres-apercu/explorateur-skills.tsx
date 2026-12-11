"use client";

// Les skills installés, en DEUX TEMPS et pleine largeur (DESIGN-EPURE §20) — plus
// de trois panneaux côte à côte. D'abord la GRILLE : une recherche, des filtres en
// ligne (Afficher, Sujet), les skills en tuiles. Puis la FICHE du skill, un écran,
// où son texte s'édite SUR PLACE et se remet à son origine. Chaque temps remplace le
// précédent ; « ‹ » et Échap reviennent, comme sur tout l'aperçu. Données de l'aperçu.

import { useMemo, useState, type ReactNode } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  CATEGORIES_SKILL,
  ORIGINES,
  SKILLS_INSTALLES,
  cleActif,
  nomSujet,
  type SkillApercu,
} from "./donnees-ajouts";

const TOTAL = 236;
/** L'état partagé de la page : ce qu'une ligne retient sous sa clé. */
type EtatPartage = { lire(cle: string): unknown; changer(cle: string, valeur: string | boolean): void };
type PorteVers = (id: string) => { id: string; porte: () => void };

// L'étiquette, la recherche et le filtre en pastille servent aussi à la grille de
// Providers (explorateur-providers.tsx) : une seule forme pour les deux grilles.
export const normaliser = (texte: string) => texte.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

/** Le texte d'un skill tel que l'éditeur le montre : un SKILL.md. */
function texteSkill(s: SkillApercu): string {
  return [
    "---",
    `name: ${s.nom}`,
    `description: ${s.resume}`,
    "---",
    "",
    `# ${s.nom}`,
    "",
    "## Quand l'utiliser",
    "",
    s.resume,
    "",
    "## Les étapes",
    "",
    "1. Lire ce qui est demandé.",
    "2. …",
  ].join("\n");
}

export const ETIQUETTE = "text-[12.5px] font-medium uppercase tracking-wide text-muted-foreground";

/** Un filtre en pastille : un nom, son volume ; celui en cours prend la teinte de la marque. */
export function Filtre({
  nom,
  compte,
  enCours,
  surChoix,
}: {
  nom: string;
  compte: number;
  enCours: boolean;
  surChoix: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={enCours}
      onClick={surChoix}
      className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
        enCours
          ? "border-hermes-strong/40 bg-hermes-soft text-foreground"
          : "border-border text-muted-foreground hover:bg-foreground/5"
      }`}
    >
      {nom}
      <span className="ml-1.5 tabular-nums text-muted-foreground">{compte}</span>
    </button>
  );
}

/** Le menu du sujet : au-delà de trois choix, un menu qui montre la valeur en cours. */
function MenuSujet({
  valeur,
  sujets,
  surChoix,
}: {
  valeur: string;
  sujets: string[];
  surChoix: (v: string) => void;
}) {
  return (
    <Select value={valeur} onValueChange={surChoix}>
      <SelectTrigger aria-label="Sujet" className="h-8 w-56">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="Toutes">Tout</SelectItem>
        {sujets.map((s) => (
          <SelectItem key={s} value={s}>
            {nomSujet(s)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Une tuile : le nom du skill, ce qu'il fait, « désactivé » en couleur d'exception. */
function Tuile({ skill, actif, surOuverture }: { skill: SkillApercu; actif: boolean; surOuverture: () => void }) {
  return (
    <button
      type="button"
      role="option"
      aria-selected={false}
      onClick={surOuverture}
      className="cursor-pointer rounded-lg border border-border px-4 py-3 text-left transition-colors hover:border-foreground/25 hover:bg-foreground/[3%]"
    >
      <span className="flex min-w-0 items-center gap-2">
        <span className="min-w-0 flex-1 truncate text-sm font-medium">{skill.nom}</span>
        {!actif && <span className="shrink-0 text-[12.5px] text-hermes-strong">désactivé</span>}
      </span>
      <span className="mt-1.5 line-clamp-2 text-[12.5px] leading-snug text-muted-foreground">{skill.resume}</span>
    </button>
  );
}

/** Des tuiles rangées en sections — une par maison quand on montre « Tout » : l'étiquette
 *  de la section, puis ses tuiles en colonnes automatiques. Une seule maison à l'écran
 *  (une pastille) : pas d'étiquette, la pastille la dit déjà. Sert aux skills et aux
 *  providers : une seule forme pour les deux grilles. */
export function SectionsTuiles({
  titres,
  sections,
  vide,
}: {
  titres: boolean;
  sections: { nom: string; tuiles: ReactNode[] }[];
  vide: string;
}) {
  const remplies = sections.filter((section) => section.tuiles.length > 0);
  if (remplies.length === 0) return <p className="text-[12.5px] text-muted-foreground">{vide}</p>;
  return (
    <div className="space-y-6">
      {remplies.map((section) => (
        <section key={section.nom}>
          {titres && <p className={`${ETIQUETTE} mb-3`}>{section.nom}</p>}
          <div
            role="listbox"
            aria-label={section.nom}
            className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(240px,1fr))]"
          >
            {section.tuiles}
          </div>
        </section>
      ))}
    </div>
  );
}

/** La grille des skills : recherche, filtres en ligne, tuiles sur toute la largeur —
 *  en sections par maison sous « Tout ». */
export function GrilleSkills({ etat, porteVers }: { etat: EtatPartage; porteVers: PorteVers }) {
  const [recherche, setRecherche] = useState("");
  const [origine, setOrigine] = useState("Toutes");
  const [sujet, setSujet] = useState("Toutes");

  const visibles = useMemo(() => {
    const terme = normaliser(recherche);
    return SKILLS_INSTALLES.filter(
      (s) =>
        (origine === "Toutes" || s.origine === origine) &&
        (sujet === "Toutes" || s.categorie === sujet) &&
        (!terme || normaliser(`${s.nom} ${s.resume} ${s.categorie}`).includes(terme))
    );
  }, [recherche, origine, sujet]);

  /** Les sujets de l'échantillon, par volume réel. */
  const sujets = useMemo(() => {
    const presences = new Set(SKILLS_INSTALLES.map((s) => s.categorie));
    return CATEGORIES_SKILL.filter((c) => presences.has(c));
  }, []);

  return (
    <div>
      <div className="flex items-center gap-4">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            autoFocus
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Nom ou sujet d'un skill"
            aria-label="Rechercher un skill"
            className="h-10 border-border bg-background pl-9 text-sm"
          />
        </div>
        <span className="shrink-0 text-[12.5px] text-muted-foreground tabular-nums">
          {visibles.length} affichés · {TOTAL} installés
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-7 gap-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`${ETIQUETTE} mr-1`}>Afficher</span>
          <Filtre nom="Tout" compte={TOTAL} enCours={origine === "Toutes"} surChoix={() => setOrigine("Toutes")} />
          {ORIGINES.map((o) => (
            <Filtre
              key={o.cle}
              nom={o.nom}
              compte={o.compte}
              enCours={origine === o.cle}
              surChoix={() => setOrigine(o.cle)}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className={ETIQUETTE}>Sujet</span>
          <MenuSujet valeur={sujet} sujets={sujets} surChoix={setSujet} />
        </div>
      </div>

      <div className="mt-7">
        <SectionsTuiles
          titres={origine === "Toutes"}
          vide="Aucun skill ne répond."
          sections={ORIGINES.map((maison) => ({
            nom: maison.nom,
            tuiles: visibles
              .filter((s) => s.origine === maison.cle)
              .map((s) => (
                <Tuile
                  key={s.nom}
                  skill={s}
                  actif={(etat.lire(cleActif(s.nom)) as boolean | undefined) ?? s.actif}
                  surOuverture={() => porteVers(`skills:fiche:${s.nom}`).porte()}
                />
              )),
          }))}
        />
      </div>
    </div>
  );
}

/** Les clés du texte d'un skill : le texte enregistré, et le brouillon en cours. */
export function clesEditeur(nom: string) {
  return { texte: `skills:texte:${nom}`, brouillon: `skills:brouillon:${nom}` };
}

type OutilsSkill = { etat: EtatPartage; confirmer: (message: string) => void };

/** Le texte d'un skill, éditable SUR PLACE : le brouillon, son compte, et ses gestes —
 *  « Remettre d'origine » quand une origine existe et que le texte en diffère,
 *  « Annuler » et « Enregistrer » quand il y a à enregistrer. */
function TexteSkill({ skill, etat, confirmer }: { skill: SkillApercu } & OutilsSkill) {
  const cles = clesEditeur(skill.nom);
  const originale = texteSkill(skill);
  const enregistre =
    (etat.lire(cles.texte) as string | undefined) ??
    (skill.modifie ? `${originale}\n\n${skill.modifie}` : originale);
  const brouillon = (etat.lire(cles.brouillon) as string | undefined) ?? enregistre;
  const modifie = brouillon !== enregistre;
  const remettrePossible = Boolean(skill.moteur || skill.origine === "Catalogue") && brouillon !== originale;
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
        onChange={(e) => etat.changer(cles.brouillon, e.target.value)}
        spellCheck={false}
        className="mt-3 min-h-[320px] resize-y p-4 font-mono text-[12.5px] leading-relaxed"
      />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <span className="text-[12.5px] text-muted-foreground tabular-nums">
          {brouillon.split("\n").length} lignes · {brouillon.length} caractères
          {modifie ? " · non enregistré" : ""}
        </span>
        <div className="flex flex-wrap gap-2.5">
          {remettrePossible && (
            <Button
              variant="outline"
              onClick={() => {
                etat.changer(cles.texte, originale);
                etat.changer(cles.brouillon, originale);
                confirmer(`Version d'origine de ${skill.nom} restaurée.`);
              }}
            >
              Remettre d&apos;origine
            </Button>
          )}
          {modifie && (
            <Button variant="outline" onClick={() => etat.changer(cles.brouillon, enregistre)}>
              Annuler
            </Button>
          )}
          {modifie && (
            <Button
              variant="primary"
              onClick={() => {
                etat.changer(cles.texte, brouillon);
                confirmer(`${skill.nom} enregistré — pris en compte à la prochaine conversation.`);
              }}
            >
              Enregistrer
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

/** La fiche d'un skill : ce qu'il fait, d'où il vient, où il vit, son état — et son
 *  texte, éditable sur place. « Ouvrir le dossier », « Désinstaller… » (pas pour le
 *  Moteur, qui se désactive seulement). */
export function FicheSkill({ skill, ...outils }: { skill: SkillApercu } & OutilsSkill) {
  const maison = ORIGINES.find((o) => o.cle === skill.origine);
  const lignes = [
    ["Source", skill.projet ? `Par projet — ${skill.projet}` : (maison?.source ?? skill.origine)],
    ["Sujet", nomSujet(skill.categorie)],
    ["Dossier", skill.dossier],
    ["Dernière utilisation", skill.utilise],
  ] as const;
  const actif = (outils.etat.lire(cleActif(skill.nom)) as boolean | undefined) ?? skill.actif;
  return (
    <div>
      <p className="text-sm leading-relaxed text-muted-foreground">{skill.resume}</p>
      <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-sm">
        {lignes.map(([nom, valeur]) => (
          <div key={nom} className="contents">
            <dt className="text-muted-foreground">{nom}</dt>
            <dd className="min-w-0 truncate">{valeur}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4 text-sm">
        <span>Activé</span>
        <Switch
          checked={actif}
          onCheckedChange={(v) => outils.etat.changer(cleActif(skill.nom), v)}
          aria-label={actif ? `Désactiver ${skill.nom}` : `Activer ${skill.nom}`}
        />
      </div>
      <TexteSkill skill={skill} {...outils} />
      <div className="mt-6 flex flex-wrap gap-2.5 border-t border-border pt-6">
        <Button
          variant="outline"
          onClick={() => outils.confirmer(`Dossier de ${skill.nom} ouvert dans l'explorateur.`)}
        >
          Ouvrir le dossier
        </Button>
        {!skill.moteur && (
          <Button
            variant="outline"
            onClick={() => outils.confirmer(`${skill.nom} désinstallé — son dossier part à la corbeille.`)}
          >
            Désinstaller…
          </Button>
        )}
      </div>
      {skill.moteur && (
        <p className="mt-3 text-[12.5px] leading-relaxed text-muted-foreground">
          Fourni avec Hermes : il se désactive, ne se supprime pas.
        </p>
      )}
    </div>
  );
}
