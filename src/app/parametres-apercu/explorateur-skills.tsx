"use client";

// Les skills installés, en DEUX TEMPS et pleine largeur (DESIGN-EPURE §20) — plus
// de trois panneaux côte à côte. D'abord la GRILLE : une recherche, des filtres en
// ligne (Afficher, Sujet), les skills en tuiles. Puis la FICHE du skill, un écran,
// puis son ÉDITEUR, un écran. Chaque temps remplace le précédent ; « ‹ » et Échap
// reviennent, comme sur tout l'aperçu. Données de l'aperçu, aucun appel réel.

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
type EtatPartage = { lire(cle: string): unknown; changer(cle: string, valeur: string): void };
type PorteVers = (id: string) => { id: string; porte: () => void };

const normaliser = (texte: string) => texte.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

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

const ETIQUETTE = "text-[12.5px] font-medium uppercase tracking-wide text-muted-foreground";

/** Un filtre en pastille : un nom, son volume ; celui en cours prend la teinte de la marque. */
function Filtre({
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

/** La grille des skills : recherche, filtres en ligne, tuiles sur toute la largeur. */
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

      <div
        role="listbox"
        aria-label="Skills"
        className="mt-7 grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(240px,1fr))]"
      >
        {visibles.map((s) => (
          <Tuile
            key={s.nom}
            skill={s}
            actif={(etat.lire(cleActif(s.nom)) as boolean | undefined) ?? s.actif}
            surOuverture={() => porteVers(`skills:fiche:${s.nom}`).porte()}
          />
        ))}
        {visibles.length === 0 && (
          <p className="col-span-full text-[12.5px] text-muted-foreground">Aucun skill ne répond.</p>
        )}
      </div>
    </div>
  );
}

/** Les clés de l'éditeur d'un skill : le texte enregistré, et le brouillon en cours.
 *  La page s'en sert pour « Enregistrer », l'éditeur pour s'ouvrir sur le bon texte. */
export function clesEditeur(nom: string) {
  return { texte: `skills:texte:${nom}`, brouillon: `skills:brouillon:${nom}` };
}

/** L'éditeur d'un skill : son texte (SKILL.md) et son compte. Les gestes — Annuler,
 *  Enregistrer — sont rendus par la page, comme le « ‹ Retour ». Échap ne jette pas un
 *  brouillon modifié ; sans modification, il referme l'écran. */
export function EditeurSkill({ skill, etat }: { skill: SkillApercu; etat: EtatPartage }) {
  const cles = clesEditeur(skill.nom);
  const enregistre = (etat.lire(cles.texte) as string | undefined) ?? texteSkill(skill);
  const brouillon = (etat.lire(cles.brouillon) as string | undefined) ?? enregistre;
  return (
    <div className="max-w-[920px]">
      <span className="font-mono text-[12px] text-muted-foreground">SKILL.md</span>
      <Textarea
        autoFocus
        value={brouillon}
        onChange={(e) => etat.changer(cles.brouillon, e.target.value)}
        onKeyDown={(e) => {
          // Un brouillon modifié ne se ferme pas par Échap.
          if (e.key !== "Escape" || brouillon === enregistre) return;
          e.preventDefault();
          e.stopPropagation();
        }}
        aria-label={`Texte du skill ${skill.nom}`}
        spellCheck={false}
        className="mt-3 h-[56vh] min-h-[380px] resize-none p-4 font-mono text-[12.5px] leading-relaxed"
      />
      <p className="mt-2 text-[12.5px] text-muted-foreground tabular-nums">
        {brouillon.split("\n").length} lignes · {brouillon.length} caractères
      </p>
    </div>
  );
}
