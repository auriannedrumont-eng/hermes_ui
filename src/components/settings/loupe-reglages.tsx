"use client";

// La loupe des Paramètres (DESIGN-EPURE §39, report §87, corrections §88) : un
// champ sous la marque du rail, dans la colonne (à partir de 1100 px ; le rail
// du téléphone est une rangée d'onglets, sans champ). Elle cherche parmi ce
// qui a un nom dans une table — les entrées du rail, les blocs de Hermes, les
// clés du moteur (cles-hermes.ts) et les réglages du registre (lib/settings.ts).
// Un résultat mène à l'entrée qui PORTE la ligne (un réglage déménagé suit son
// écran : le mode de départ vit dans Conversations, l'affichage des étapes
// dans Appearance) ; une ligne de Hermes ouvre son bloc ; une clé de Tools &
// extensions ouvre cette entrée. Ce que la loupe ne connaît pas (une ligne
// sans nom dans une table, un réglage sans écran) ne se trouve pas : il se
// trouve à l'œil. Les anciens noms restent cherchables, jamais montrés.
import { useMemo, useState, type KeyboardEvent } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { SECTIONS, entreeDe, type SectionId } from "@/components/settings/entrees";
import {
  CLE_HERMES,
  CLES_AUTOMATION,
  CLES_HERMES,
  CLES_LIMITES,
  CLES_OUTILS,
  CLES_PERMISSIONS,
  CLES_VIE_PRIVEE,
} from "@/lib/chat-types";
import { FORK_SETTINGS, HERMES_SETTINGS } from "@/lib/settings";

interface Resultat {
  /** Ce qui rend deux lignes de même nom distinctes (la clé, l'id). */
  id: string;
  nom: string;
  place: string;
  ouvrir: () => void;
  mots: string;
}

/** Les titres des blocs de Hermes, comme sur leurs plis (hermes-section). */
const TITRES_BLOCS: Record<string, string> = {
  model: "Model",
  instructions: "Instructions",
  memoire: "Memory & context",
  capacites: "Capabilities",
  permissions: "Permissions",
  "vie-privee": "Privacy",
  limites: "Limits",
  automation: "Automation",
  profils: "Profiles",
  moteur: "Engine",
};

/** Les listes de clés qui ont un bloc nommé ; les autres clés mènent à Hermes. */
const BLOC_DES_LISTES: [readonly string[], string][] = [
  [CLES_PERMISSIONS, "permissions"],
  [CLES_VIE_PRIVEE, "vie-privee"],
  [CLES_LIMITES, "limites"],
  [CLES_AUTOMATION, "automation"],
];

/** Les anciens noms, cherchables et jamais montrés. */
const ALIAS: Record<string, string> = {
  stockage: "storage stockage donnees data privacy",
  modes: "chat modes modes",
  interface: "general interface",
  profils: "profiles presets",
};

const MAX_RESULTATS = 8;

function normaliser(texte: string): string {
  return texte
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/** Les réglages déménagés : leur écran, par leur clé (un réglage vit à un
 *  endroit ; le mode de départ vit dans Conversations, l'affichage des étapes
 *  dans Appearance). */
const ENTREE_EXPLICITE: Record<string, SectionId> = {
  "hermes.modes.defaultMode": "conversations",
  "hermes.modes.showFlow": "appearance",
  "hermes.modes.showModels": "appearance",
};

/** Les clés sans écran dans les Paramètres (les favoris vivent dans le
 *  sélecteur de modèle du chat ; agent.update n'est plus lu nulle part). */
const SANS_ECRAN = /^(hermes\.models\.|fork\.agent\.)/;

/** Le reste du registre : par morceau de clé. */
const ENTREE_PAR_MORCEAU: [RegExp, SectionId][] = [
  [/^hermes\.modes\./, "modes"],
  [/sidebar|context|showReasoning/, "appearance"],
  [/projects/, "conversations"],
];

/** L'entrée d'un réglage du registre : par sa clé. Un réglage sans écran
 *  dans les Paramètres n'est pas indexé. */
function entreeDuRegistre(cle: string): SectionId | null {
  if (ENTREE_EXPLICITE[cle]) return ENTREE_EXPLICITE[cle];
  if (SANS_ECRAN.test(cle) || !cle.startsWith("fork.")) return null;
  return ENTREE_PAR_MORCEAU.find(([motif]) => motif.test(cle))?.[1] ?? "interface";
}

/** Les clés de Tools & extensions : leur pli par leur préfixe. */
function pliDesClesOutils(cle: string): string {
  if (cle.startsWith("mcp")) return "Tools & extensions › MCP servers";
  if (cle.startsWith("plugins")) return "Tools & extensions › Plugins";
  return "Tools & extensions › Hooks";
}

/** Où mène une clé du moteur : son bloc nommé, l'entrée Tools & extensions,
 *  ou Hermes. */
function destinationDeCle(
  cle: string,
  bloc: string | undefined,
  choisir: (id: SectionId) => void,
  ouvrirBloc: (bloc: string) => void,
): { place: string; ouvrir: () => void } {
  if (bloc) return { place: `Hermes › ${TITRES_BLOCS[bloc]}`, ouvrir: () => ouvrirBloc(bloc) };
  if ((CLES_OUTILS as readonly string[]).includes(cle)) return { place: pliDesClesOutils(cle), ouvrir: () => choisir("outils") };
  return { place: "Hermes", ouvrir: () => choisir("hermes") };
}

/** Les entrées du rail ; les anciens noms restent cherchables. */
function indexDesEntrees(choisir: (id: SectionId) => void): Resultat[] {
  return SECTIONS.map((s) => ({
    id: `entree:${s.id}`,
    nom: s.label,
    place: "entry",
    ouvrir: () => choisir(s.id),
    mots: normaliser(`${s.label} entry ${ALIAS[s.id] ?? ""}`),
  }));
}

/** Les blocs de Hermes, ouverts par leur pli. */
function indexDesBlocs(ouvrirBloc: (bloc: string) => void): Resultat[] {
  return Object.entries(TITRES_BLOCS).map(([bloc, titre]) => ({
    id: `bloc:${bloc}`,
    nom: titre,
    place: "Hermes",
    ouvrir: () => ouvrirBloc(bloc),
    mots: normaliser(`${titre} hermes`),
  }));
}

/** Les clés du moteur : leur bloc quand une liste le nomme, l'entrée Tools &
 *  extensions pour les siennes, Hermes sinon. */
function indexDesCles(choisir: (id: SectionId) => void, ouvrirBloc: (bloc: string) => void): Resultat[] {
  const blocDe = (cle: string) => BLOC_DES_LISTES.find(([cles]) => cles.includes(cle))?.[1];
  return CLES_HERMES.flatMap((cle) => {
    const libelle = CLE_HERMES[cle]?.libelle;
    if (!libelle) return [];
    const { place, ouvrir } = destinationDeCle(cle, blocDe(cle), choisir, ouvrirBloc);
    return [{ id: `cle:${cle}`, nom: libelle, place, ouvrir, mots: normaliser(`${libelle} ${place}`) }];
  });
}

/** Les réglages du registre qui ont un écran (les internes n'en ont pas). */
function indexDuRegistre(choisir: (id: SectionId) => void): Resultat[] {
  return [...HERMES_SETTINGS, ...FORK_SETTINGS].flatMap((def) => {
    const visible = def.label && !/\binternal\b/.test(def.description ?? "");
    const entree = visible ? entreeDuRegistre(def.key) : null;
    if (!entree) return [];
    const place = entreeDe(entree)?.label ?? entree;
    return [{
      id: `registre:${def.key}`,
      nom: def.label,
      place,
      ouvrir: () => choisir(entree),
      mots: normaliser(`${def.label} ${place}`),
    }];
  });
}

/** L'index plat : construit une fois par montage du champ. */
function indexDesReglages(choisir: (id: SectionId) => void, ouvrirBloc: (bloc: string) => void): Resultat[] {
  return [
    ...indexDesEntrees(choisir),
    ...indexDesBlocs(ouvrirBloc),
    ...indexDesCles(choisir, ouvrirBloc),
    ...indexDuRegistre(choisir),
  ];
}

function chercher(index: Resultat[], texte: string): Resultat[] {
  const mots = normaliser(texte).split(/\s+/).filter(Boolean);
  if (mots.length === 0) return [];
  return index.filter((r) => mots.every((m) => r.mots.includes(m))).slice(0, MAX_RESULTATS);
}

export function LoupeReglages({
  choisir,
  ouvrirBloc,
}: {
  choisir: (id: SectionId) => void;
  ouvrirBloc: (bloc: string) => void;
}) {
  const [texte, setTexte] = useState("");
  const [actif, setActif] = useState(0);
  const index = useMemo(() => indexDesReglages(choisir, ouvrirBloc), [choisir, ouvrirBloc]);
  const resultats = useMemo(() => chercher(index, texte), [index, texte]);

  const ouvrir = (r: Resultat) => {
    setTexte("");
    r.ouvrir();
  };
  const surTouche = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") return setTexte("");
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActif((a) => Math.max(0, Math.min(a + 1, resultats.length - 1)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActif((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter" && resultats[actif]) {
      e.preventDefault();
      ouvrir(resultats[actif]);
    }
  };

  const ouvert = texte.trim().length >= 2 && resultats.length > 0;
  return (
    <div className="relative px-1 pb-1 max-[1100px]:hidden">
      <Search aria-hidden="true" className="pointer-events-none absolute top-1.5 left-3 size-3.5 text-muted-foreground" />
      <Input
        type="search"
        role="combobox"
        aria-expanded={ouvert}
        aria-controls="loupe-reglages"
        aria-autocomplete="list"
        aria-label="Search settings"
        aria-activedescendant={ouvert ? `loupe-${actif}` : undefined}
        placeholder="Search settings"
        value={texte}
        onChange={(e) => {
          setTexte(e.target.value);
          setActif(0);
        }}
        onKeyDown={surTouche}
        className="h-8 rounded-md bg-background pl-8 text-[12.5px]"
        autoComplete="off"
      />
      {ouvert && (
        <ul
          id="loupe-reglages"
          role="listbox"
          className="absolute top-full right-1 left-1 z-30 mt-1 max-h-72 overflow-y-auto rounded-md border border-border bg-popover p-1 shadow-md"
        >
          {resultats.map((r, i) => (
            <li key={r.id} role="presentation">
              <button
                type="button"
                role="option"
                id={`loupe-${i}`}
                aria-selected={i === actif}
                onMouseEnter={() => setActif(i)}
                onClick={() => ouvrir(r)}
                className={
                  "flex w-full cursor-pointer items-baseline justify-between gap-2 rounded-sm px-2 py-1.5 text-left text-[12.5px] " +
                  (i === actif ? "bg-hermes-soft text-hermes-text" : "hover:bg-muted")
                }
              >
                <span className="truncate">{r.nom}</span>
                <span className="flex-none text-[11px] text-muted-foreground">{r.place}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
