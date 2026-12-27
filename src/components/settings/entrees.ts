// Les entrées des Paramètres — UNE liste pour deux contenances (DESIGN-EPURE §31) :
// le volet de 860 px, et la page entière de Skills et Providers (§30). Chaque
// entrée dit où elle vit et dans quelle famille elle se range (§78 — report de
// la maquette) ; le rail est le même des deux côtés, et le choisir d'un côté
// comme de l'autre mène à la bonne contenance.
import {
  Archive,
  Clock,
  FileText,
  MessagesSquare,
  Monitor,
  Palette,
  Server,
  Settings2,
  Sparkle,
  UserRound,
  Wrench,
} from "lucide-react";

/** Les trois familles du rail, dans l'ordre de la maquette : ce qui règle
 *  l'agent, ce qu'on lui ajoute, l'application elle-même. */
export const FAMILLES = ["hermes", "addons", "application"] as const;
export type Famille = (typeof FAMILLES)[number];

export const SECTIONS = [
  // Hermes. « Models » est parti au lot 1 : son contenu vit dans le bloc
  // « Model » de l'entrée Hermes. « Profiles » est parti au lot 3 (DESIGN-
  // EPURE §83) : les profils du moteur vivent dans le bloc « Profiles » de
  // Hermes ; les presets de l'app (ses lots de réglages de conversation) ne
  // sont pas des profils — ils gardent leur entrée, sous leur nom d'aperçu,
  // dans l'application, où le chantier 5 les rangera sous Conversations.
  { id: "hermes", icon: Sparkle, label: "Hermes", famille: "hermes" },
  // Add-ons.
  // Page entière (DESIGN-EPURE §30) : un navigateur de plusieurs centaines
  // d'objets prend l'écran. « Fournisseurs » et « Clés de services » n'y
  // font qu'une entrée, « Providers », comme dans l'aperçu. Les chats du web
  // y vivent depuis le lot 2 (§32) : l'entrée « Chats web » du volet part —
  // une action, un seul endroit.
  { id: "skills", icon: FileText, label: "Skills", page: true, famille: "addons" },
  { id: "providers", icon: Server, label: "Providers", page: true, famille: "addons" },
  { id: "outils", icon: Wrench, label: "Tools & extensions", famille: "addons" },
  // Application. « Storage » précède « System » : il devient Data & Privacy au
  // report (chantier 5), juste avant System, comme sur la maquette.
  // Lot 5 (audit) : deux entrées ne portent jamais la même icône.
  // Report de la maquette (§78, chantier 1 lot 2) : « General » se partage en
  // trois — Appearance (ce que l'écran montre), Conversations (où elles
  // naissent, comment elles se lisent), General (notifications, raccourcis).
  { id: "interface", icon: Monitor, label: "General", famille: "application" },
  { id: "appearance", icon: Palette, label: "Appearance", famille: "application" },
  { id: "conversations", icon: Clock, label: "Conversations", famille: "application" },
  { id: "profils", icon: UserRound, label: "Presets", famille: "application" },
  { id: "modes", icon: MessagesSquare, label: "Chat modes", famille: "application" },
  // v0.3.0 : la gestion de l'espace disque déménage des Paramètres vers
  // une page dédiée « Stockage » — entrée au MÊME niveau que Système
  // (spec §2.1 : une page dédiée appelle une entrée dédiée, pas un sous-onglet).
  { id: "stockage", icon: Archive, label: "Storage", famille: "application" },
  { id: "systeme", icon: Settings2, label: "System", famille: "application" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];
export type SectionIdPage = Extract<(typeof SECTIONS)[number], { page: true }>["id"];
/** Les entrées du VOLET : toutes, moins les pages entières. */
export type SectionIdVolet = Exclude<SectionId, SectionIdPage>;
export type Entree = (typeof SECTIONS)[number];

const PAGES: readonly string[] = SECTIONS.filter((s) => "page" in s).map((s) => s.id);

export const entreeDe = (id: string): Entree | undefined => SECTIONS.find((s) => s.id === id);

export const estSection = (id: string): id is SectionId => entreeDe(id) !== undefined;

/** L'entrée vit en page entière (Skills, Providers) ; les autres, dans le volet. */
export const enPageEntiere = (id: string): id is SectionIdPage => PAGES.includes(id);
