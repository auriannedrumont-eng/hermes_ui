"use client";

// Le navigateur des skills (DESIGN-EPURE §19) : trois zones, PAS une liste.
// Des centaines de skills ne se parcourent pas ligne à ligne : à gauche les
// filtres (origine, catégorie), au milieu les skills en tuiles, à droite la
// fiche du skill choisi — et son éditeur, car une fiche qu'on ne peut pas
// corriger est un cul-de-sac. L'état d'un skill (activé, désactivé) se règle
// dans la fiche : une seule maison. Données de l'aperçu, aucun appel réel.

import { useMemo, useState } from "react";
import { FolderOpen, Pencil, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORIES_SKILL, SKILLS_INSTALLES, type SkillApercu } from "./donnees-ajouts";

/** Les quatre maisons d'un skill : leur nom À L'ÉCRAN (vocabulaire app friendly, 11/12),
 *  ce que dit la fiche, et leur volume réel — les facettes disent le volume, l'aperçu
 *  montre un échantillon. La clé reste celle des données. */
const ORIGINES = [
  { cle: "À toi", nom: "Mes skills", source: "Mes skills", compte: 162 },
  { cle: "Projets", nom: "Par projet", source: "Par projet", compte: 6 },
  { cle: "Catalogue", nom: "Boutique", source: "Boutique", compte: 4 },
  { cle: "Moteur", nom: "Intégrés", source: "Intégré à Hermes", compte: 64 },
] as const;
const COMPTES_CATEGORIE: Record<string, number> = {
  "software-development": 76,
  productivity: 34,
  creative: 31,
  research: 18,
  mlops: 9,
  meta: 7,
  github: 6,
  media: 5,
  web: 3,
  "Sans catégorie": 10,
};
const TOTAL = 236;

/** Le nom d'un sujet à l'écran ; « Sans catégorie » est la clé des skills qui n'en ont pas. */
const nomSujet = (cle: string) => (cle === "Sans catégorie" ? "Sans sujet" : cle);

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

const ETIQUETTE = "mb-1 text-[12.5px] font-medium uppercase tracking-wide text-muted-foreground";
const LIGNE_FILTRE =
  "flex w-full cursor-pointer items-center gap-3 rounded-md px-2.5 py-2 text-left text-sm transition-colors hover:bg-foreground/5";
const TUILE =
  "cursor-pointer rounded-lg border px-4 py-3 text-left transition-colors hover:border-foreground/25 hover:bg-foreground/[3%]";

/** Une ligne de facette : un nom, son compte ; la facette en cours prend la teinte de la marque. */
function Facette({
  nom,
  compte,
  enCours,
  surChoix,
}: {
  nom: string;
  compte: number | "";
  enCours: boolean;
  surChoix: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        aria-pressed={enCours}
        onClick={surChoix}
        className={`${LIGNE_FILTRE} ${enCours ? "bg-hermes-soft text-foreground" : "text-muted-foreground"}`}
      >
        <span className="min-w-0 flex-1 truncate">{nom}</span>
        <span className="tabular-nums">{compte}</span>
      </button>
    </li>
  );
}

/** Les filtres : l'origine, puis la catégorie — chaque facette dit son volume. */
function FiltresSkills({
  origine,
  categorie,
  categories,
  surOrigine,
  surCategorie,
}: {
  origine: string;
  categorie: string;
  categories: string[];
  surOrigine: (v: string) => void;
  surCategorie: (v: string) => void;
}) {
  return (
    <nav aria-label="Filtres des skills" className="max-h-[calc(100vh-324px)] overflow-y-auto pr-1">
      <p className={ETIQUETTE}>Afficher</p>
      <ul>
        <Facette nom="Tout" compte={TOTAL} enCours={origine === "Toutes"} surChoix={() => surOrigine("Toutes")} />
        {ORIGINES.map((o) => (
          <Facette key={o.cle} nom={o.nom} compte={o.compte} enCours={origine === o.cle} surChoix={() => surOrigine(o.cle)} />
        ))}
      </ul>
      <p className={`${ETIQUETTE} mt-7`}>Sujet</p>
      <ul>
        <Facette nom="Tout" compte="" enCours={categorie === "Toutes"} surChoix={() => surCategorie("Toutes")} />
        {categories.map((c) => (
          <Facette key={c} nom={nomSujet(c)} compte={COMPTES_CATEGORIE[c] ?? 0} enCours={categorie === c} surChoix={() => surCategorie(c)} />
        ))}
      </ul>
    </nav>
  );
}

/** Les skills en tuiles, deux colonnes : un nom, ce qu'il fait, l'exception si désactivé. */
function TuilesSkills({
  visibles,
  selectionne,
  actifs,
  surChoix,
}: {
  visibles: SkillApercu[];
  selectionne: string;
  actifs: Record<string, boolean>;
  surChoix: (nom: string) => void;
}) {
  return (
    <div
      role="listbox"
      aria-label="Skills"
      className="grid max-h-[calc(100vh-324px)] grid-cols-2 content-start gap-3 overflow-y-auto pr-3"
    >
      {visibles.map((s) => {
        const selection = s.nom === selectionne;
        return (
          <button
            key={s.nom}
            type="button"
            role="option"
            aria-selected={selection}
            onClick={() => surChoix(s.nom)}
            className={`${TUILE} ${selection ? "border-hermes-strong/40 bg-hermes-soft" : "border-border"}`}
          >
            <span className="flex min-w-0 items-center gap-1.5">
              <span className="min-w-0 flex-1 truncate text-sm font-medium">{s.nom}</span>
              {!(actifs[s.nom] ?? s.actif) && (
                <span className="shrink-0 text-[12.5px] text-hermes-strong">désactivé</span>
              )}
            </span>
            <span className="mt-1.5 line-clamp-2 text-[12.5px] leading-snug text-muted-foreground">{s.resume}</span>
          </button>
        );
      })}
      {visibles.length === 0 && (
        <p className="col-span-2 text-[12.5px] text-muted-foreground">Aucun skill ne répond.</p>
      )}
    </div>
  );
}

/** La fiche d'un skill : ce qu'il fait, d'où il vient, où il vit, son état, ses gestes. */
function FicheSkill({
  skill,
  actif,
  surActivation,
  surModifier,
  confirmer,
}: {
  skill: SkillApercu;
  actif: boolean;
  surActivation: (actif: boolean) => void;
  surModifier: () => void;
  confirmer: (message: string) => void;
}) {
  const maison = ORIGINES.find((o) => o.cle === skill.origine);
  const lignes = [
    ["Source", skill.projet ? `Par projet — ${skill.projet}` : (maison?.source ?? skill.origine)],
    ["Sujet", nomSujet(skill.categorie)],
    ["Dossier", skill.dossier],
    ["Dernière utilisation", skill.utilise],
  ] as const;
  return (
    <>
      <h2 className="text-[16px] font-semibold tracking-tight">{skill.nom}</h2>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{skill.resume}</p>
      <dl className="mt-5 space-y-3 text-sm">
        {lignes.map(([nom, valeur]) => (
          <div key={nom} className="flex items-baseline justify-between gap-3">
            <dt className="shrink-0 text-muted-foreground">{nom}</dt>
            <dd className="min-w-0 truncate text-right">{valeur}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex items-center justify-between gap-3 text-sm">
        <span>Activé</span>
        <Switch
          checked={actif}
          onCheckedChange={surActivation}
          aria-label={actif ? `Désactiver ${skill.nom}` : `Activer ${skill.nom}`}
        />
      </div>
      <div className="mt-6 flex flex-col items-stretch gap-2.5">
        <Button variant="primary" onClick={surModifier}>
          <Pencil aria-hidden="true" className="size-[13px]" strokeWidth={2} />
          Modifier
        </Button>
        <Button
          variant="outline"
          onClick={() => confirmer(`Dossier de ${skill.nom} ouvert dans l'explorateur.`)}
        >
          <FolderOpen aria-hidden="true" className="size-[13px]" strokeWidth={2} />
          Ouvrir le dossier
        </Button>
        {!skill.moteur && (
          <Button
            variant="outline"
            onClick={() => confirmer(`${skill.nom} désinstallé — son dossier part à la corbeille.`)}
          >
            <Trash2 aria-hidden="true" className="size-[13px]" strokeWidth={2} />
            Désinstaller…
          </Button>
        )}
      </div>
      {skill.moteur && (
        <p className="mt-4 text-[12.5px] leading-relaxed text-muted-foreground">
          Fourni avec Hermes : il se désactive, ne se supprime pas.
        </p>
      )}
    </>
  );
}

/** L'éditeur du skill : son texte (SKILL.md), son compte, enregistrer ou annuler. */
function EditeurSkill({
  skill,
  texte,
  brouillon,
  surBrouillon,
  surAnnuler,
  surEnregistrer,
}: {
  skill: SkillApercu;
  texte: string;
  brouillon: string;
  surBrouillon: (texte: string) => void;
  surAnnuler: () => void;
  surEnregistrer: () => void;
}) {
  return (
    <>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="min-w-0 truncate text-[16px] font-semibold tracking-tight">{skill.nom}</h2>
        <span className="shrink-0 font-mono text-[12px] text-muted-foreground">SKILL.md</span>
      </div>
      <Textarea
        autoFocus
        value={brouillon}
        onChange={(e) => surBrouillon(e.target.value)}
        onKeyDown={(e) => {
          // Échap ne jette pas un brouillon modifié : il ferme l'éditeur seulement
          // quand le texte n'a pas changé, et ne quitte jamais l'écran.
          if (e.key !== "Escape") return;
          e.preventDefault();
          e.stopPropagation();
          if (brouillon === texte) surAnnuler();
        }}
        aria-label={`Texte du skill ${skill.nom}`}
        spellCheck={false}
        className="mt-4 h-[430px] resize-none p-3.5 font-mono text-[12.5px] leading-relaxed"
      />
      <p className="mt-2 text-[12.5px] text-muted-foreground tabular-nums">
        {brouillon.split("\n").length} lignes · {brouillon.length} caractères
      </p>
      <div className="mt-5 flex justify-end gap-2.5">
        <Button variant="outline" onClick={surAnnuler}>
          Annuler
        </Button>
        <Button variant="primary" onClick={surEnregistrer}>
          Enregistrer
        </Button>
      </div>
    </>
  );
}

export function ExplorateurSkills({ confirmer }: { confirmer: (message: string) => void }) {
  const [recherche, setRecherche] = useState("");
  const [origine, setOrigine] = useState("Toutes");
  const [categorie, setCategorie] = useState("Toutes");
  const [choisi, setChoisi] = useState(SKILLS_INSTALLES[0].nom);
  const [actifs, setActifs] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(SKILLS_INSTALLES.map((s) => [s.nom, s.actif]))
  );
  const [textes, setTextes] = useState<Record<string, string>>({});
  const [edition, setEdition] = useState(false);
  const [brouillon, setBrouillon] = useState("");

  const visibles = useMemo(() => {
    const terme = normaliser(recherche);
    return SKILLS_INSTALLES.filter(
      (s) =>
        (origine === "Toutes" || s.origine === origine) &&
        (categorie === "Toutes" || s.categorie === categorie) &&
        (!terme || normaliser(`${s.nom} ${s.resume} ${s.categorie}`).includes(terme))
    );
  }, [recherche, origine, categorie]);

  /** Les catégories de l'échantillon, par volume réel. */
  const categories = useMemo(() => {
    const presences = new Set(SKILLS_INSTALLES.map((s) => s.categorie));
    return CATEGORIES_SKILL.filter((c) => presences.has(c));
  }, []);

  // Le skill montré : celui qu'on a choisi s'il est encore visible, sinon le premier visible.
  const selectionne = visibles.find((s) => s.nom === choisi) ?? visibles[0] ?? SKILLS_INSTALLES[0];
  const texte = textes[selectionne.nom] ?? texteSkill(selectionne);

  function enregistrer() {
    setTextes((t) => ({ ...t, [selectionne.nom]: brouillon }));
    setEdition(false);
    confirmer(`${selectionne.nom} enregistré — pris en compte à la prochaine conversation.`);
  }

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
            placeholder="Nom, sujet ou catégorie d'un skill"
            aria-label="Rechercher un skill"
            className="h-10 border-border bg-background pl-9 text-sm"
          />
        </div>
        <span className="shrink-0 text-[12.5px] text-muted-foreground tabular-nums">
          {visibles.length} affichés · {TOTAL} installés
        </span>
      </div>

      <div className="mt-6 grid grid-cols-[208px_minmax(0,1fr)_368px] gap-7">
        <FiltresSkills
          origine={origine}
          categorie={categorie}
          categories={categories}
          surOrigine={setOrigine}
          surCategorie={setCategorie}
        />
        <TuilesSkills
          visibles={visibles}
          selectionne={selectionne.nom}
          actifs={actifs}
          surChoix={(nom) => {
            setChoisi(nom);
            setEdition(false);
          }}
        />
        <div key={selectionne.nom} className="max-h-[calc(100vh-324px)] overflow-y-auto">
          {edition ? (
            <EditeurSkill
              skill={selectionne}
              texte={texte}
              brouillon={brouillon}
              surBrouillon={setBrouillon}
              surAnnuler={() => setEdition(false)}
              surEnregistrer={enregistrer}
            />
          ) : (
            <FicheSkill
              skill={selectionne}
              actif={actifs[selectionne.nom] ?? selectionne.actif}
              surActivation={(v) => setActifs((a) => ({ ...a, [selectionne.nom]: v }))}
              surModifier={() => {
                setBrouillon(texte);
                setEdition(true);
              }}
              confirmer={confirmer}
            />
          )}
        </div>
      </div>
    </div>
  );
}
