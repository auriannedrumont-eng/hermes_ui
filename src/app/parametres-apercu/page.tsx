"use client";

// Page d'aperçu — l'entrée « Hermes » telle que la pile shadcn la dessine.
// Aucune donnée réelle : c'est une vue de conception, hors du panneau Paramètres.
// Les 8 plis sont fermés au repos, un seul s'ouvre à la fois.
import { useState } from "react";
import {
  ArrowUpRight,
  ChevronRight,
  Cpu,
  FileText,
  Brain,
  Wrench,
  ShieldCheck,
  Clock,
  UserRound,
  Server,
  Plus,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const ENTREES = [
  { icon: Cpu, label: "Hermes", actif: true },
  { icon: FileText, label: "Skills" },
  { icon: Wrench, label: "Connectors" },
  { icon: Server, label: "Providers" },
  { icon: Clock, label: "Conversations" },
  { icon: Brain, label: "Modes" },
  { icon: ShieldCheck, label: "Appearance" },
  { icon: UserRound, label: "General" },
  { icon: FileText, label: "Data & Privacy" },
  { icon: Server, label: "System" },
];

function Pastille({
  ton = "neutre",
  children,
}: {
  ton?: "ok" | "warn" | "neutre";
  children: React.ReactNode;
}) {
  const point =
    ton === "ok" ? "bg-success" : ton === "warn" ? "bg-warning" : "bg-muted-foreground/40";
  return (
    <Badge variant="outline" className="gap-1.5 font-normal text-muted-foreground">
      <span className={`size-[6px] rounded-full ${point}`} />
      {children}
    </Badge>
  );
}

function Renvoi({ children }: { children: React.ReactNode }) {
  return (
    <Button variant="link" size="sm" className="h-auto gap-1 px-0 text-[12.5px]">
      {children}
      <ArrowUpRight className="size-3.5" />
    </Button>
  );
}

function Porte({ children }: { children: React.ReactNode }) {
  return (
    <Button variant="link" size="sm" className="h-auto gap-1 px-0 text-[12.5px]">
      {children}
      <ChevronRight className="size-3.5" />
    </Button>
  );
}

function Resume({ children }: { children: React.ReactNode }) {
  return (
    <span className="ml-auto hidden text-[12px] font-normal text-muted-foreground sm:inline">
      {children}
    </span>
  );
}

function Famille({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-4 mb-1 flex items-center gap-3">
      <h4 className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
        {children}
      </h4>
      <Separator className="flex-1" />
    </div>
  );
}

export default function ParametresApercu() {
  const [effort, setEffort] = useState("moyen");
  const [approbation, setApprobation] = useState("demander");
  const [seuil, setSeuil] = useState([80]);

  return (
    <main className="min-h-screen bg-background p-6">
      <div className="mx-auto flex min-h-[820px] w-full max-w-[860px] overflow-hidden rounded-r-[22px] border border-border bg-card shadow-2xl">
        {/* Rail */}
        <nav
          aria-label="Sections des paramètres"
          className="hidden w-[208px] flex-none flex-col gap-0.5 border-r border-border bg-background p-3 sm:flex"
        >
          <div className="flex items-center gap-2 px-1 pb-2">
            <span className="flex size-[26px] items-center justify-center rounded-sm bg-hermes text-hermes-foreground">
              <Cpu className="size-[14px]" />
            </span>
            <b className="text-[14px] font-bold tracking-tight">Paramètres</b>
          </div>
          {ENTREES.map(({ icon: Icon, label, actif }) => (
            <span
              key={label}
              className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[12.5px] ${
                actif
                  ? "bg-hermes-soft font-semibold text-hermes-text"
                  : "font-medium text-muted-foreground"
              }`}
            >
              <Icon className="size-[14px]" />
              {label}
            </span>
          ))}
        </nav>

        {/* Entrée Hermes */}
        <div className="min-w-0 flex-1 px-5 pt-6 pb-10 sm:px-[34px]">
          <header className="mb-4">
            <h1 className="text-[19px] font-bold tracking-tight">Hermes</h1>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              Ce qui est propre au moteur, tel qu&apos;il est livré. Les clés, les skills et les
              raccordements vivent dans « Ajouts ».
            </p>
          </header>

          <Accordion type="single" collapsible className="w-full">
            {/* ── Model ─────────────────────────────────────────────── */}
            <AccordionItem value="model">
              <AccordionTrigger className="text-[14px] font-semibold hover:no-underline">
                Model
                <Resume>hermes-4-70b · effort moyen · coût affiché</Resume>
              </AccordionTrigger>
              <AccordionContent>
                <ItemGroup>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Modèle de conversation</ItemTitle>
                      <ItemDescription>Le modèle des nouvelles conversations.</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Select defaultValue="hermes-4-70b">
                        <SelectTrigger className="w-[200px]" aria-label="Modèle de conversation">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="hermes-4-70b">hermes-4-70b</SelectItem>
                          <SelectItem value="glm-5.4">glm-5.4</SelectItem>
                          <SelectItem value="glm-4.7">glm-4.7</SelectItem>
                        </SelectContent>
                      </Select>
                    </ItemActions>
                  </Item>
                  <ItemSeparator />
                  <Item>
                    <ItemContent>
                      <ItemTitle>Effort de raisonnement</ItemTitle>
                      <ItemDescription>La profondeur de réflexion avant de répondre.</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <ToggleGroup
                        type="single"
                        value={effort}
                        onValueChange={(v) => v && setEffort(v)}
                        aria-label="Effort de raisonnement"
                      >
                        <ToggleGroupItem value="desactive">Désactivé</ToggleGroupItem>
                        <ToggleGroupItem value="leger">Léger</ToggleGroupItem>
                        <ToggleGroupItem value="moyen">Moyen</ToggleGroupItem>
                        <ToggleGroupItem value="eleve">Élevé</ToggleGroupItem>
                        <ToggleGroupItem value="max">Max</ToggleGroupItem>
                      </ToggleGroup>
                    </ItemActions>
                  </Item>
                  <ItemSeparator />
                  <Item>
                    <ItemContent>
                      <ItemTitle>Coût des réponses</ItemTitle>
                      <ItemDescription>Le tarif de chaque modèle, d&apos;après vos déclarations.</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Pastille ton="ok">2 modèles tarifés</Pastille>
                      <Switch defaultChecked aria-label="Afficher le coût sous chaque réponse" />
                    </ItemActions>
                  </Item>
                </ItemGroup>

                <div className="my-4 rounded-md border border-border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Modèle</TableHead>
                        <TableHead className="text-right">Entrée $/M</TableHead>
                        <TableHead className="text-right">Sortie $/M</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell className="font-mono text-[12px]">hermes-4-70b</TableCell>
                        <TableCell className="text-right">0,30</TableCell>
                        <TableCell className="text-right">1,20</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-mono text-[12px]">glm-5.4</TableCell>
                        <TableCell className="text-right">0,05</TableCell>
                        <TableCell className="text-right">0,20</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>

                <ItemGroup>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Paramètres experts</ItemTitle>
                      <ItemDescription>
                        Température, plafond de réponse, graine — transmis à la nouvelle conversation.
                      </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Pastille>prochaine session</Pastille>
                      <Porte>Réglages</Porte>
                    </ItemActions>
                  </Item>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Petits modèles auxiliaires</ItemTitle>
                      <ItemDescription>
                        Titres, résumés, descriptions : un modèle plus léger et moins cher.
                      </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Pastille ton="warn">au redémarrage</Pastille>
                      <Porte>Choisir</Porte>
                    </ItemActions>
                  </Item>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Agents délégués</ItemTitle>
                      <ItemDescription>Combien de sous-agents travaillent en même temps.</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Pastille ton="warn">au redémarrage</Pastille>
                      <Porte>Réglages</Porte>
                    </ItemActions>
                  </Item>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Aucun modèle de repli</ItemTitle>
                      <ItemDescription>Ce qui prend le relais quand le modèle principal échoue.</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Pastille>aucun</Pastille>
                      <Porte>Choisir</Porte>
                    </ItemActions>
                  </Item>
                </ItemGroup>

                <div className="mt-3">
                  <Renvoi>Fournisseurs et clés</Renvoi>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* ── Instructions ──────────────────────────────────────── */}
            <AccordionItem value="instructions">
              <AccordionTrigger className="text-[14px] font-semibold hover:no-underline">
                Instructions
                <Resume>personnalisées · inactives · ton d&apos;origine</Resume>
              </AccordionTrigger>
              <AccordionContent>
                <Field>
                  <FieldLabel htmlFor="consignes">Instructions personnalisées</FieldLabel>
                  <FieldDescription>Vos préférences durables, appliquées à toutes les conversations.</FieldDescription>
                  <Textarea
                    id="consignes"
                    rows={4}
                    placeholder="Ex. : réponds en français, phrases courtes, une idée par phrase"
                  />
                  <FieldDescription className="flex justify-between">
                    <span>0 / 4 000</span>
                    <Pastille>inactives</Pastille>
                  </FieldDescription>
                </Field>
                <div className="mt-2 flex gap-2">
                  <Button variant="outline" size="sm">Effacer</Button>
                  <Button size="sm" disabled>Enregistrer · prochaine session</Button>
                </div>

                <ItemGroup className="mt-4">
                  <Item>
                    <ItemContent>
                      <ItemTitle>Personnalité et ton</ItemTitle>
                      <ItemDescription>Le fichier qui décrit comment Hermes parle — le sien, dans votre dossier.</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Pastille>d&apos;origine</Pastille>
                      <Porte>Modifier</Porte>
                    </ItemActions>
                  </Item>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Règles du dossier</ItemTitle>
                      <ItemDescription>Un fichier AGENTS.md dans le dossier de travail : les règles de ce projet.</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Pastille>aucun dossier</Pastille>
                      <Renvoi>Dossier de travail</Renvoi>
                    </ItemActions>
                  </Item>
                </ItemGroup>
              </AccordionContent>
            </AccordionItem>

            {/* ── Memory & context ──────────────────────────────────── */}
            <AccordionItem value="memoire">
              <AccordionTrigger className="text-[14px] font-semibold hover:no-underline">
                Memory &amp; context
                <Resume>mémoire vide · résumé à 80 %</Resume>
              </AccordionTrigger>
              <AccordionContent>
                <Field>
                  <FieldLabel htmlFor="memoire">Mémoire</FieldLabel>
                  <FieldDescription>Ce que Hermes retient de vous, d&apos;une conversation à l&apos;autre.</FieldDescription>
                  <Textarea id="memoire" rows={3} placeholder="Ce que Hermes retient de vous : goûts, projets, habitudes" />
                  <FieldDescription>0 / 12 000</FieldDescription>
                </Field>
                <ItemGroup className="mt-2">
                  <Item>
                    <ItemContent>
                      <ItemTitle>Apprentissage automatique</ItemTitle>
                      <ItemDescription>Hermes retient lui-même ce qui compte d&apos;une conversation à l&apos;autre.</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Pastille ton="ok">activé</Pastille>
                      <Switch defaultChecked aria-label="Apprentissage automatique" />
                    </ItemActions>
                  </Item>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Fenêtre du modèle</ItemTitle>
                      <ItemDescription>La place disponible dans une conversation.</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <span className="font-mono text-[12px] text-muted-foreground">128 000 jetons (estimation)</span>
                    </ItemActions>
                  </Item>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Seuil du résumé</ItemTitle>
                      <ItemDescription>Quand Hermes résume pour continuer, sans rien couper.</ItemDescription>
                    </ItemContent>
                    <ItemActions className="w-[220px]">
                      <Slider value={seuil} onValueChange={setSeuil} aria-label="Seuil du résumé" />
                      <span className="w-9 text-right font-mono text-[12px]">{seuil[0]} %</span>
                    </ItemActions>
                  </Item>
                </ItemGroup>
              </AccordionContent>
            </AccordionItem>

            {/* ── Capabilities ──────────────────────────────────────── */}
            <AccordionItem value="capabilities">
              <AccordionTrigger className="text-[14px] font-semibold hover:no-underline">
                Capabilities
                <Resume>18 groupes d&apos;outils activés sur 30</Resume>
              </AccordionTrigger>
              <AccordionContent>
                <ItemGroup>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Recherche web</ItemTitle>
                      <ItemDescription>Cherche sur le web et cite ses sources.</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Pastille ton="ok">Tavily branché</Pastille>
                      <Renvoi>Clé Tavily</Renvoi>
                    </ItemActions>
                  </Item>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Analyse d&apos;images</ItemTitle>
                      <ItemDescription>Les modèles vision analysent les images jointes.</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Pastille>selon le modèle</Pastille>
                      <Switch defaultChecked aria-label="Analyse d'images" />
                    </ItemActions>
                  </Item>
                </ItemGroup>

                <p className="mt-4 text-[12px] text-muted-foreground">
                  Tous les outils du moteur — appliqués à la prochaine conversation.
                </p>

                <Famille>Recherche et lecture</Famille>
                <ItemGroup>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Recherche web et lecture des pages</ItemTitle>
                      <ItemDescription>2 outils — chercher sur le web et lire une page.</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Switch defaultChecked aria-label="Recherche web et lecture des pages" />
                    </ItemActions>
                  </Item>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Recherche web seule</ItemTitle>
                      <ItemDescription>1 outil — chercher sur le web, sans lire les pages.</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Switch aria-label="Recherche web seule" />
                    </ItemActions>
                  </Item>
                </ItemGroup>

                <Famille>Images, vidéo, son</Famille>
                <ItemGroup>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Génération d&apos;images</ItemTitle>
                      <ItemDescription>1 outil — produire une image à partir d&apos;une consigne.</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Switch aria-label="Génération d'images" />
                    </ItemActions>
                  </Item>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Lecture à voix haute</ItemTitle>
                      <ItemDescription>1 outil — lire une réponse avec une voix.</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Switch aria-label="Lecture à voix haute" />
                    </ItemActions>
                  </Item>
                </ItemGroup>
              </AccordionContent>
            </AccordionItem>

            {/* ── Permissions ───────────────────────────────────────── */}
            <AccordionItem value="permissions">
              <AccordionTrigger className="text-[14px] font-semibold hover:no-underline">
                Permissions
                <Resume>demander à chaque fois · 4 formes de demandes</Resume>
              </AccordionTrigger>
              <AccordionContent>
                <ItemGroup>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Approbation des commandes</ItemTitle>
                      <ItemDescription>
                        Demander : chaque commande sensible attend votre accord. Auto : elle passe, et
                        revient à « Demander » à chaque session.
                      </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <ToggleGroup
                        type="single"
                        value={approbation}
                        onValueChange={(v) => v && setApprobation(v)}
                        aria-label="Approbation des commandes"
                      >
                        <ToggleGroupItem value="demander">Demander</ToggleGroupItem>
                        <ToggleGroupItem value="auto">Auto</ToggleGroupItem>
                      </ToggleGroup>
                      <Pastille>immédiat</Pastille>
                    </ItemActions>
                  </Item>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Demandes du moteur dans le fil</ItemTitle>
                      <ItemDescription>
                        Approuver une commande, répondre à une question, donner un mot de passe.
                      </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Pastille>4 formes</Pastille>
                      <Switch defaultChecked aria-label="Demandes du moteur dans le fil" />
                    </ItemActions>
                  </Item>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Règles et blocs</ItemTitle>
                      <ItemDescription>
                        Commandes toujours autorisées ou refusées, sites bloqués, secrets masqués.
                      </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Porte>Modifier les règles</Porte>
                    </ItemActions>
                  </Item>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Points de retour</ItemTitle>
                      <ItemDescription>
                        Une sauvegarde du dossier avant une opération risquée, et le retour en arrière.
                      </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Pastille ton="warn">au redémarrage</Pastille>
                      <Switch aria-label="Points de retour" />
                    </ItemActions>
                  </Item>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Connexions enregistrées</ItemTitle>
                      <ItemDescription>
                        Le coffre où Hermes range vos identifiants. Aucun mot de passe ne s&apos;affiche.
                      </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Pastille>0 identifiant</Pastille>
                      <Porte>Ouvrir le coffre</Porte>
                    </ItemActions>
                  </Item>
                </ItemGroup>
              </AccordionContent>
            </AccordionItem>

            {/* ── Automation ────────────────────────────────────────── */}
            <AccordionItem value="automation">
              <AccordionTrigger className="text-[14px] font-semibold hover:no-underline">
                Automation
                <Resume>0 tâche · aucun objectif · Europe/Paris</Resume>
              </AccordionTrigger>
              <AccordionContent>
                <ItemGroup>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Tâches planifiées</ItemTitle>
                      <ItemDescription>Ce que Hermes refait tout seul, à heure fixe.</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Pastille>0 tâche</Pastille>
                      <Porte>Gérer les tâches planifiées</Porte>
                    </ItemActions>
                  </Item>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Objectifs et rappels</ItemTitle>
                      <ItemDescription>
                        Un objectif qu&apos;Hermes poursuit d&apos;un tour à l&apos;autre ; un rappel
                        quand la conversation se tait.
                      </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Pastille>aucun</Pastille>
                      <Porte>Nouvel objectif</Porte>
                    </ItemActions>
                  </Item>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Fuseau horaire</ItemTitle>
                      <ItemDescription>L&apos;heure des tâches planifiées et des journaux.</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Select defaultValue="paris">
                        <SelectTrigger className="w-[170px]" aria-label="Fuseau horaire">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="paris">Europe/Paris</SelectItem>
                          <SelectItem value="londres">Europe/Londres</SelectItem>
                        </SelectContent>
                      </Select>
                      <Pastille ton="warn">au redémarrage</Pastille>
                    </ItemActions>
                  </Item>
                </ItemGroup>
              </AccordionContent>
            </AccordionItem>

            {/* ── Profiles ──────────────────────────────────────────── */}
            <AccordionItem value="profiles">
              <AccordionTrigger className="text-[14px] font-semibold hover:no-underline">
                Profiles
                <Resume>1 seul autre Hermes · glm-5.3-flash</Resume>
              </AccordionTrigger>
              <AccordionContent>
                <ItemGroup>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Autres Hermes</ItemTitle>
                      <ItemDescription>
                        Des instances isolées : leurs réglages, leurs skills, leur mémoire.
                      </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Pastille>1 profil</Pastille>
                      <Porte>Gérer les profils</Porte>
                    </ItemActions>
                  </Item>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Emporter ou restaurer</ItemTitle>
                      <ItemDescription>
                        Une archive du profil ; ou des sessions de Claude Code et Codex à reprendre ici.
                      </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Button variant="outline" size="sm">Importer</Button>
                      <Button variant="link" size="sm" className="px-0 text-[12.5px]">Exporter</Button>
                    </ItemActions>
                  </Item>
                </ItemGroup>
              </AccordionContent>
            </AccordionItem>

            {/* ── Engine ────────────────────────────────────────────── */}
            <AccordionItem value="engine">
              <AccordionTrigger className="text-[14px] font-semibold hover:no-underline">
                Engine
                <Resume>à jour · connecté</Resume>
              </AccordionTrigger>
              <AccordionContent>
                <ItemGroup>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Version du moteur</ItemTitle>
                      <ItemDescription>La version installée, la mise à jour, le retour à la version d&apos;avant.</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Pastille ton="ok">à jour</Pastille>
                      <Button variant="outline" size="sm">Vérifier</Button>
                    </ItemActions>
                  </Item>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Connexion au moteur</ItemTitle>
                      <ItemDescription>L&apos;adresse où l&apos;application trouve Hermes.</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Pastille ton="ok">connecté</Pastille>
                      <span className="font-mono text-[12px] text-muted-foreground">127.0.0.1:9140</span>
                      <Porte>Modifier</Porte>
                    </ItemActions>
                  </Item>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Étapes du moteur</ItemTitle>
                      <ItemDescription>Ce que le moteur a fait, dans l&apos;ordre, avec ses heures.</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Porte>Ouvrir le journal</Porte>
                    </ItemActions>
                  </Item>
                  <Item>
                    <ItemContent>
                      <ItemTitle>Partage de diagnostic</ItemTitle>
                      <ItemDescription>
                        Envoyer les étapes du moteur pour diagnostic — seulement sur votre geste.
                      </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Pastille>autorisé</Pastille>
                      <Button variant="outline" size="sm">Envoyer…</Button>
                    </ItemActions>
                  </Item>
                </ItemGroup>
                <div className="mt-3">
                  <Renvoi>L&apos;application se met à jour dans System</Renvoi>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <p className="mt-8 flex items-center gap-2 text-[11px] text-muted-foreground">
            <Plus className="size-3" />
            Aperçu de conception — page hors panneau, données fictives.
          </p>
        </div>
      </div>
    </main>
  );
}
