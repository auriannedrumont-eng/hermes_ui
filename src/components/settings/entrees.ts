// Les entrées des Paramètres — UNE liste pour deux contenances (DESIGN-EPURE §31) :
// le volet de 860 px, et la page entière de Skills et Providers (§30). Chaque
// entrée dit où elle vit ; le rail est le même des deux côtés, et le choisir
// d'un côté comme de l'autre mène à la bonne contenance.
import {
  Archive,
  Cpu,
  FileText,
  MessagesSquare,
  Monitor,
  Server,
  Settings2,
  Sparkle,
  UserRound,
  Wrench,
} from "lucide-react";

export const SECTIONS = [
  { id: "interface", icon: Monitor, label: "Interface" },
  { id: "modeles", icon: Cpu, label: "Modèles" },
  // Lot 5 (audit) : deux entrées ne portent jamais la même icône.
  { id: "modes", icon: MessagesSquare, label: "Modes de chat" },
  // Page entière (DESIGN-EPURE §30) : un navigateur de plusieurs centaines
  // d'objets prend l'écran. « Fournisseurs » et « Clés de services » n'y
  // font qu'une entrée, « Providers », comme dans l'aperçu. Les chats du web
  // y vivent depuis le lot 2 (§32) : l'entrée « Chats web » du volet part —
  // une action, un seul endroit.
  { id: "skills", icon: FileText, label: "Skills", page: true },
  { id: "providers", icon: Server, label: "Providers", page: true },
  { id: "outils", icon: Wrench, label: "Outils & extensions" },
  { id: "hermes", icon: Sparkle, label: "Hermes" },
  { id: "profils", icon: UserRound, label: "Profils" },
  { id: "systeme", icon: Settings2, label: "Système" },
  // v0.3.0 : la gestion de l'espace disque déménage des Paramètres vers
  // une page dédiée « Stockage » — entrée au MÊME niveau que Système
  // (spec §2.1 : une page dédiée appelle une entrée dédiée, pas un sous-onglet).
  { id: "stockage", icon: Archive, label: "Stockage" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];
export type SectionIdPage = Extract<(typeof SECTIONS)[number], { page: true }>["id"];
export type Entree = (typeof SECTIONS)[number];

const PAGES: readonly string[] = SECTIONS.filter((s) => "page" in s).map((s) => s.id);

export const entreeDe = (id: string): Entree | undefined => SECTIONS.find((s) => s.id === id);

export const estSection = (id: string): id is SectionId => entreeDe(id) !== undefined;

/** L'entrée vit en page entière (Skills, Providers) ; les autres, dans le volet. */
export const enPageEntiere = (id: string): id is SectionIdPage => PAGES.includes(id);
