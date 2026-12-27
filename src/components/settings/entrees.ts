// Les entrées des Paramètres — UNE liste (DESIGN-EPURE §31) : le menu de la coquille de l'aperçu
// (reel/menu-reel.ts : Hermes en tête, puis les ajouts, puis l'application) et le nom des grilles
// Skills et Providers. Chaque entrée dit dans quelle famille elle se range (§78 — report de la
// maquette) ; Skills et Providers prennent la page entière (§30) : la source réelle les dit à la
// bibliothèque par `grilles` (reel/ajouts), et la loupe les trouve par leur id.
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
  Wrench,
} from "lucide-react";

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
  { id: "skills", icon: FileText, label: "Skills", famille: "addons" },
  { id: "providers", icon: Server, label: "Providers", famille: "addons" },
  { id: "outils", icon: Wrench, label: "Tools & extensions", famille: "addons" },
  // Application. « Storage » précède « System » : il devient Data & Privacy au
  // report (chantier 5), juste avant System, comme sur la maquette.
  // Lot 5 (audit) : deux entrées ne portent jamais la même icône.
  // Report de la maquette (§78, chantier 1 lot 2 ; §86, chantier 5) : la famille
  // Application suit l'ordre et les noms de l'aperçu — Conversations, Modes,
  // Appearance, General, Data & Privacy, System. Les identifiants de General et
  // de Data & Privacy sont ceux de l'aperçu (« general », « donnees »), comme
  // ceux que la bibliothèque range dans `source.entrees`. Presets n'est plus
  // une entrée depuis le chantier 7 : c'est l'écran « Presets » de
  // Conversations › Models & prompts.
  { id: "conversations", icon: Clock, label: "Conversations", famille: "application" },
  { id: "modes", icon: MessagesSquare, label: "Modes", famille: "application" },
  { id: "appearance", icon: Palette, label: "Appearance", famille: "application" },
  { id: "general", icon: Monitor, label: "General", famille: "application" },
  // v0.3.0 : la gestion de l'espace disque vit dans les Paramètres ; depuis le
  // chantier 5, l'entrée dit ce qu'elle porte : les données et leur sort.
  { id: "donnees", icon: Archive, label: "Data & Privacy", famille: "application" },
  { id: "systeme", icon: Settings2, label: "System", famille: "application" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];
export type Entree = (typeof SECTIONS)[number];
/** Les trois familles du rail, dans l'ordre de la maquette : ce qui règle l'agent, ce qu'on lui
 *  ajoute, l'application elle-même. */
export type Famille = Entree["famille"];

export const entreeDe = (id: string): Entree | undefined => SECTIONS.find((s) => s.id === id);
