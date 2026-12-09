"use client";

// Page d'aperçu — l'entrée « Hermes » avec la ligne « nom + valeur »
// (design/parametres-v7/DESIGN-EPURE.md). Aucune donnée réelle : vue de
// conception, hors du panneau Paramètres.
// Au repos les 8 plis sont fermés, un seul s'ouvre à la fois ; un écran ouvert
// remplace la liste, « ‹ Model » ou Échap revient. L'effet d'un réglage
// (au redémarrage…) ne s'écrit pas sur sa ligne : il se dit en bas du volet
// quand un réglage attend.
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  Brain,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cpu,
  FileText,
  Minus,
  Plus,
  Server,
  ShieldCheck,
  UserRound,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const MODELES = ["hermes-4-70b", "hermes-4-405b", "glm-5.4", "glm-4.7"];
const EFFORTS = ["Désactivé", "Léger", "Moyen", "Élevé", "Max"];
const TACHES_AUXILIAIRES = [
  "Titre de la conversation",
  "Résumé automatique",
  "Description des images",
  "Revue",
  "Curateur des skills",
];
const TITRES_PLIS: Record<string, string> = {
  model: "Model",
  instructions: "Instructions",
  memoire: "Memory & context",
  permissions: "Permissions",
  automation: "Automation",
  profiles: "Profiles",
  engine: "Engine",
};
const EFFETS = {
  redemarrage: "au redémarrage du moteur",
  conversation: "à la prochaine conversation",
  session: "à la prochaine session",
} as const;
type Effet = keyof typeof EFFETS;
const ECRANS_A_DESSINER: Record<string, string> = {
  personnalite: "Personnalité et ton",
  regles: "Règles et blocs",
  coffre: "Connexions enregistrées",
  taches: "Tâches planifiées",
  objectifs: "Objectifs et rappels",
  "autres-hermes": "Autres Hermes",
  emporter: "Emporter ou restaurer",
  connexion: "Connexion au moteur",
  etapes: "Étapes du moteur",
  diagnostic: "Partage de diagnostic",
};
const LIBELLE_VERIFICATION = {
  repos: "Vérifier",
  encours: "Vérification…",
  aJour: "À jour",
} as const;
const HERMES = { icon: Cpu, label: "Hermes" };
const AJOUTS = [
  { icon: FileText, label: "Skills" },
  { icon: Wrench, label: "Connectors" },
  { icon: Server, label: "Providers" },
];
const APPLICATION = [
  { icon: Clock, label: "Conversations" },
  { icon: Brain, label: "Modes" },
  { icon: ShieldCheck, label: "Appearance" },
  { icon: UserRound, label: "General" },
  { icon: FileText, label: "Data & Privacy" },
  { icon: Server, label: "System" },
];

const nombre = (n: number) => n.toLocaleString("fr-FR");

/** Étiquette d'un groupe : la même forme dans le rail et dans le volet. */
function Etiquette({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={`mb-1 mt-4 text-[12.5px] font-medium tracking-wide text-muted-foreground uppercase ${className}`}
    >
      {children}
    </p>
  );
}

function EntreeRail({
  icon: Icon,
  label,
  actif = false,
}: {
  icon: LucideIcon;
  label: string;
  actif?: boolean;
}) {
  return (
    <span
      className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[12.5px] ${
        actif
          ? "bg-hermes-soft font-semibold text-hermes-text"
          : "font-medium text-muted-foreground"
      }`}
    >
      <Icon className="size-[14px]" />
      {label}
    </span>
  );
}

/** Un groupe de lignes : 24 px au-dessus, un filet court entre les lignes. */
function Liste({
  libelle,
  children,
}: {
  libelle?: string;
  children: ReactNode;
}) {
  return (
    <div className="mt-6">
      {libelle && <Etiquette>{libelle}</Etiquette>}
      <ul>{children}</ul>
    </div>
  );
}

const FILET_LIGNE =
  "relative -mx-2 px-2 first:before:hidden before:absolute before:top-0 before:left-2 before:right-2 before:h-px before:bg-border";
const CORPS_LIGNE = "flex min-h-11 items-center gap-3 py-1.5 text-sm";

type LigneProps = {
  nom: string;
  valeur?: ReactNode;
  commande?: ReactNode;
  /** La ligne entière ouvre un écran : flèche ›. */
  porte?: () => void;
  /** La ligne mène à une autre section : flèche ↗. */
  renvoi?: () => void;
  id?: string;
};

/** Une ligne de réglage : un nom, et UNE chose à droite — une valeur, une
 *  commande ou une flèche. */
function Ligne({ nom, valeur, commande, porte, renvoi, id }: LigneProps) {
  const corps = (
    <>
      <span className="min-w-0 flex-1 truncate">{nom}</span>
      {valeur !== undefined && (
        <span className="min-w-0 max-w-[60%] shrink truncate text-muted-foreground">
          {valeur}
        </span>
      )}
      {commande}
      {porte && (
        <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      )}
      {renvoi && (
        <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      )}
    </>
  );
  if (porte ?? renvoi) {
    return (
      <li className={FILET_LIGNE}>
        <button
          type="button"
          id={id ? `porte-${id}` : undefined}
          data-reglage={id}
          onClick={porte ?? renvoi}
          className={`${CORPS_LIGNE} w-full cursor-pointer rounded-md text-left transition-colors hover:bg-foreground/5`}
        >
          {corps}
        </button>
      </li>
    );
  }
  return <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>{corps}</li>;
}

/** Comment se marque le pli ouvert (essai à l'écran, 09/12) : teinte pâle de
 *  marque, titre gras, ou bordure colorée. */
type Marquage = "teinte" | "titre" | "bordure";
const MARQUAGE_PLI: Record<Marquage, string> = {
  teinte:
    "data-[state=open]:-mx-3 data-[state=open]:my-1 data-[state=open]:rounded-lg data-[state=open]:bg-hermes-soft data-[state=open]:px-3 data-[state=open]:border-b-transparent",
  titre: "",
  bordure:
    "data-[state=open]:-mx-3 data-[state=open]:my-1 data-[state=open]:rounded-lg data-[state=open]:border data-[state=open]:border-hermes/60 data-[state=open]:px-3",
};

/** Un pli fermé : son titre et UNE valeur en gris, rien d'autre. */
function Pli({
  id,
  titre,
  valeur,
  marquage,
  children,
}: {
  id: string;
  titre: string;
  valeur: string;
  marquage: Marquage;
  children: ReactNode;
}) {
  return (
    <AccordionItem value={id} className={MARQUAGE_PLI[marquage]}>
      <AccordionTrigger
        className={`min-h-11 items-center gap-3 py-1.5 text-sm font-medium hover:no-underline [&>svg]:translate-y-0 ${
          marquage === "titre" ? "data-[state=open]:font-bold" : ""
        }`}
      >
        <span className="min-w-0 flex-1 truncate">{titre}</span>
        <span className="min-w-0 max-w-[60%] shrink truncate font-normal text-muted-foreground">
          {valeur}
        </span>
      </AccordionTrigger>
      <AccordionContent className="pb-3 ps-3 [&>*:first-child]:mt-0">
        {children}
      </AccordionContent>
    </AccordionItem>
  );
}

function Choix({
  valeur,
  surChangement,
  options,
  libelle,
  placement,
}: {
  valeur?: string;
  surChangement: (v: string) => void;
  options: string[];
  libelle: string;
  placement?: string;
}) {
  return (
    <Select value={valeur} onValueChange={surChangement}>
      <SelectTrigger size="sm" className="w-48" aria-label={libelle}>
        <SelectValue placeholder={placement} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Valeur bornée, pas à pas : − la valeur +. */
function Compteur({
  valeur,
  min,
  max,
  pas = 1,
  libelle,
  surChangement,
}: {
  valeur: number;
  min: number;
  max: number;
  pas?: number;
  libelle: string;
  surChangement: (v: number) => void;
}) {
  return (
    <div role="group" aria-label={libelle} className="flex items-center gap-1">
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-label={`Diminuer : ${libelle}`}
        disabled={valeur <= min}
        onClick={() => surChangement(Math.max(min, valeur - pas))}
      >
        <Minus />
      </Button>
      <span className="min-w-10 text-center tabular-nums">{nombre(valeur)}</span>
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-label={`Augmenter : ${libelle}`}
        disabled={valeur >= max}
        onClick={() => surChangement(Math.min(max, valeur + pas))}
      >
        <Plus />
      </Button>
    </div>
  );
}

function ZoneTexte({
  id,
  libelle,
  lignes,
  maximum,
  exemple,
  avecBoutons = false,
  message,
  surEnregistrer,
}: {
  id: string;
  libelle: string;
  lignes: number;
  maximum: number;
  exemple: string;
  avecBoutons?: boolean;
  message?: string | null;
  surEnregistrer?: () => void;
}) {
  const [texte, setTexte] = useState("");
  return (
    <div className="mt-6">
      <label htmlFor={id} className="text-sm">
        {libelle}
      </label>
      <Textarea
        id={id}
        rows={lignes}
        value={texte}
        maxLength={maximum}
        onChange={(e) => setTexte(e.target.value)}
        placeholder={exemple}
        className="mt-2"
      />
      <div className="mt-1.5 flex items-center justify-between gap-3">
        <span className="text-[12.5px] text-muted-foreground tabular-nums">
          {nombre(texte.length)} / {nombre(maximum)}
        </span>
        {avecBoutons && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!texte}
              onClick={() => setTexte("")}
            >
              Effacer
            </Button>
            {/* Plein seulement quand le texte a changé : discret et inactif sinon. */}
            <Button
              variant={texte ? "primary" : "outline"}
              size="sm"
              disabled={!texte}
              onClick={surEnregistrer}
            >
              Enregistrer
            </Button>
          </div>
        )}
      </div>
      {message && (
        <p role="status" className="mt-2 text-[12.5px] text-muted-foreground">
          {message}
        </p>
      )}
    </div>
  );
}

const EXPERTS_PAR_DEFAUT = { temperature: 0.7, plafond: 4096, graine: "" };

export default function ParametresApercu() {
  const [pli, setPli] = useState("");
  const [ecran, setEcran] = useState<string | null>(null);
  const [origine, setOrigine] = useState<{ porte: string; pli: string } | null>(null);
  const boutonRetour = useRef<HTMLButtonElement | null>(null);
  /** Porte qui reçoit le focus au retour d'un écran. */
  const prochainFocus = useRef<string | null>(null);

  const [modele, setModele] = useState(MODELES[0]);
  const [effort, setEffort] = useState("Moyen");
  const [seuil, setSeuil] = useState([80]);
  const [approbation, setApprobation] = useState("demander");
  const [fuseau, setFuseau] = useState("Europe/Paris");
  const [verification, setVerification] =
    useState<keyof typeof LIBELLE_VERIFICATION>("repos");
  const [tarifs, setTarifs] = useState([
    { modele: "hermes-4-70b", entree: "0,30", sortie: "1,20" },
    { modele: "glm-5.4", entree: "0,05", sortie: "0,20" },
  ]);
  const [choixTarif, setChoixTarif] = useState<string | undefined>(undefined);
  const [repli, setRepli] = useState<string[]>([]);
  const [choixRepli, setChoixRepli] = useState<string | undefined>(undefined);
  const [temperature, setTemperature] = useState([EXPERTS_PAR_DEFAUT.temperature]);
  const [plafond, setPlafond] = useState(EXPERTS_PAR_DEFAUT.plafond);
  const [graine, setGraine] = useState(EXPERTS_PAR_DEFAUT.graine);
  const [auxiliaires, setAuxiliaires] = useState<Record<string, string>>({});
  const [modeleAgents, setModeleAgents] = useState(MODELES[0]);
  const [parallele, setParallele] = useState(10);
  const [niveaux, setNiveaux] = useState(1);
  const [delaiAgent, setDelaiAgent] = useState("30 s");
  const [attente, setAttente] = useState<Partial<Record<Effet, string[]>>>({});
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [marquage, setMarquage] = useState<Marquage>("teinte");

  /** Un réglage attend : l'effet se dit en bas du volet, pas sur la ligne. */
  function marquer(effet: Effet, id: string) {
    setAttente((a) => ({
      ...a,
      [effet]: [...new Set([...(a[effet] ?? []), id])],
    }));
  }

  /** Une porte : la ligne ouvre son écran à la place de la liste. */
  function porteVers(id: string) {
    return {
      id,
      porte: () => {
        setOrigine({ porte: id, pli });
        setConfirmation(null);
        setEcran(id);
      },
    };
  }

  /** Un renvoi mène à une autre section : la cible n'est pas dessinée ici. */
  function vers(ligne: string, cible: string) {
    return () =>
      setNote(`« ${ligne} » ouvre ${cible} — entrée non dessinée dans cet aperçu.`);
  }

  function retour() {
    prochainFocus.current = origine?.porte ?? null;
    setEcran(null);
    setConfirmation(null);
  }

  function enregistrer(effet: Effet, id: string) {
    marquer(effet, id);
    setConfirmation(`Enregistré — appliqué ${EFFETS[effet]}.`);
  }

  // Un écran ouvert prend le focus ; en revenant, il le rend à sa porte.
  useEffect(() => {
    if (ecran) boutonRetour.current?.focus();
  }, [ecran]);

  useEffect(() => {
    if (ecran || !prochainFocus.current) return;
    const cible = prochainFocus.current;
    prochainFocus.current = null;
    document.getElementById(`porte-${cible}`)?.focus();
  }, [ecran]);

  // Échap referme l'écran ouvert. Un menu déroulant ouvert le garde pour lui :
  // son événement est déjà pris en charge.
  useEffect(() => {
    if (!ecran) return;
    const surTouche = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      prochainFocus.current = origine?.porte ?? null;
      setEcran(null);
      setConfirmation(null);
    };
    window.addEventListener("keydown", surTouche);
    return () => window.removeEventListener("keydown", surTouche);
  }, [ecran, origine]);

  useEffect(() => {
    if (verification === "repos") return;
    const delai = verification === "encours" ? 1200 : 4000;
    const minuteur = setTimeout(
      () => setVerification(verification === "encours" ? "aJour" : "repos"),
      delai
    );
    return () => clearTimeout(minuteur);
  }, [verification]);

  useEffect(() => {
    if (!note) return;
    const minuteur = setTimeout(() => setNote(null), 6000);
    return () => clearTimeout(minuteur);
  }, [note]);

  function ecranRendu(id: string): { titre: string; corps: ReactNode; pied?: ReactNode } {
    switch (id) {
      case "tarifs": {
        const restants = MODELES.filter((m) => !tarifs.some((t) => t.modele === m));
        return {
          titre: "Tarifs",
          corps: (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-0">Modèle</TableHead>
                    <TableHead className="text-right">Entrée $/M</TableHead>
                    <TableHead className="pr-0 text-right">Sortie $/M</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tarifs.map((t) => (
                    <TableRow key={t.modele}>
                      <TableCell className="pl-0">{t.modele}</TableCell>
                      <TableCell className="text-right tabular-nums">{t.entree}</TableCell>
                      <TableCell className="pr-0 text-right tabular-nums">{t.sortie}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Liste>
                <Ligne
                  nom="Ajouter un modèle"
                  commande={
                    <div className="flex items-center gap-2">
                      <Choix
                        valeur={choixTarif}
                        surChangement={setChoixTarif}
                        options={restants}
                        libelle="Modèle à tarifer"
                        placement={restants.length ? "Choisir un modèle" : "Tous sont tarifés"}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={!choixTarif}
                        onClick={() => {
                          if (choixTarif) {
                            setTarifs((t) => [
                              ...t,
                              { modele: choixTarif, entree: "—", sortie: "—" },
                            ]);
                          }
                          setChoixTarif(undefined);
                        }}
                      >
                        Ajouter
                      </Button>
                    </div>
                  }
                />
              </Liste>
            </>
          ),
        };
      }
      case "experts":
        return {
          titre: "Paramètres experts",
          corps: (
            <Liste>
              <Ligne
                nom="Température"
                commande={
                  <div className="flex w-[220px] items-center gap-3">
                    <Slider
                      value={temperature}
                      onValueChange={setTemperature}
                      min={0}
                      max={2}
                      step={0.1}
                      aria-label="Température"
                    />
                    <span className="w-9 text-right tabular-nums">
                      {temperature[0].toLocaleString("fr-FR", {
                        minimumFractionDigits: 1,
                        maximumFractionDigits: 1,
                      })}
                    </span>
                  </div>
                }
              />
              <Ligne
                nom="Plafond de réponse"
                commande={
                  <Compteur
                    valeur={plafond}
                    min={512}
                    max={32768}
                    pas={512}
                    libelle="Plafond de réponse"
                    surChangement={setPlafond}
                  />
                }
              />
              <Ligne
                nom="Graine"
                commande={
                  <Input
                    aria-label="Graine"
                    placeholder="aucune"
                    value={graine}
                    onChange={(e) => setGraine(e.target.value)}
                    className="h-8 w-40"
                  />
                }
              />
            </Liste>
          ),
          pied: (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setTemperature([EXPERTS_PAR_DEFAUT.temperature]);
                  setPlafond(EXPERTS_PAR_DEFAUT.plafond);
                  setGraine(EXPERTS_PAR_DEFAUT.graine);
                }}
              >
                Réinitialiser
              </Button>
              <Button variant="primary" size="sm" onClick={() => enregistrer("session", "experts")}>
                Enregistrer
              </Button>
            </>
          ),
        };
      case "auxiliaires":
        return {
          titre: "Modèles auxiliaires",
          corps: (
            <Liste>
              {TACHES_AUXILIAIRES.map((tache) => (
                <Ligne
                  key={tache}
                  nom={tache}
                  commande={
                    <Choix
                      valeur={auxiliaires[tache] ?? MODELES[1]}
                      surChangement={(v) =>
                        setAuxiliaires((a) => ({ ...a, [tache]: v }))
                      }
                      options={MODELES}
                      libelle={tache}
                    />
                  }
                />
              ))}
            </Liste>
          ),
          pied: (
            <Button
              variant="primary"
              size="sm"
              onClick={() => enregistrer("redemarrage", "auxiliaires")}
            >
              Enregistrer
            </Button>
          ),
        };
      case "delegues":
        return {
          titre: "Agents délégués",
          corps: (
            <Liste>
              <Ligne
                nom="Modèle des agents"
                commande={
                  <Choix
                    valeur={modeleAgents}
                    surChangement={setModeleAgents}
                    options={MODELES}
                    libelle="Modèle des agents"
                  />
                }
              />
              <Ligne
                nom="Agents en parallèle"
                commande={
                  <Compteur
                    valeur={parallele}
                    min={1}
                    max={10}
                    libelle="Agents en parallèle"
                    surChangement={setParallele}
                  />
                }
              />
              <Ligne
                nom="Niveaux sous Hermes"
                commande={
                  <Compteur
                    valeur={niveaux}
                    min={1}
                    max={3}
                    libelle="Niveaux sous Hermes"
                    surChangement={setNiveaux}
                  />
                }
              />
              <Ligne
                nom="Délai par agent"
                commande={
                  <Choix
                    valeur={delaiAgent}
                    surChangement={setDelaiAgent}
                    options={["30 s", "1 min", "2 min"]}
                    libelle="Délai par agent"
                  />
                }
              />
              <Ligne
                nom="Approbation automatique"
                commande={<Switch defaultChecked aria-label="Approbation automatique" />}
              />
            </Liste>
          ),
          pied: (
            <Button
              variant="primary"
              size="sm"
              onClick={() => enregistrer("redemarrage", "delegues")}
            >
              Enregistrer
            </Button>
          ),
        };
      case "repli": {
        const restants = MODELES.filter((m) => !repli.includes(m));
        return {
          titre: "Modèles de repli",
          corps: (
            <>
              {repli.length === 0 && (
                <p className="text-muted-foreground">
                  Aucun modèle de repli : si le modèle principal échoue, Hermes s'arrête.
                </p>
              )}
              <Liste>
                {repli.map((m, i) => (
                  <Ligne
                    key={m}
                    nom={`Repli ${i + 1}`}
                    valeur={m}
                    commande={
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Retirer ${m}`}
                        onClick={() => setRepli((r) => r.filter((x) => x !== m))}
                      >
                        <X />
                      </Button>
                    }
                  />
                ))}
                <Ligne
                  nom="Ajouter un modèle de repli"
                  commande={
                    <div className="flex items-center gap-2">
                      <Choix
                        valeur={choixRepli}
                        surChangement={setChoixRepli}
                        options={restants}
                        libelle="Modèle de repli à ajouter"
                        placement={restants.length ? "Choisir un modèle" : "Tous sont ajoutés"}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={!choixRepli}
                        onClick={() => {
                          if (choixRepli) setRepli((r) => [...r, choixRepli]);
                          setChoixRepli(undefined);
                        }}
                      >
                        Ajouter
                      </Button>
                    </div>
                  }
                />
              </Liste>
            </>
          ),
        };
      }
      default:
        return {
          titre: ECRANS_A_DESSINER[id] ?? "",
          corps: (
            <p className="text-[12.5px] text-muted-foreground">
              Cet écran n'est pas encore dessiné dans cet aperçu.
            </p>
          ),
        };
    }
  }

  const attenteAffichee = (Object.keys(EFFETS) as Effet[]).filter(
    (e) => (attente[e]?.length ?? 0) > 0
  );
  const ecranOuvert = ecran ? ecranRendu(ecran) : null;

  return (
    <main className="min-h-screen bg-background p-6">
      {/* Essai du 09/12 : à retirer quand le marquage du pli ouvert est choisi. */}
      <div className="mx-auto mb-3 flex w-full max-w-[860px] flex-wrap items-center justify-end gap-3">
        <span className="text-[12.5px] text-muted-foreground">
          Essai — marquage du pli ouvert :
        </span>
        <ToggleGroup
          type="single"
          size="sm"
          variant="outline"
          value={marquage}
          onValueChange={(v) => v && setMarquage(v as Marquage)}
          aria-label="Marquage du pli ouvert (essai)"
        >
          <ToggleGroupItem value="teinte">Teinte</ToggleGroupItem>
          <ToggleGroupItem value="titre">Titre gras</ToggleGroupItem>
          <ToggleGroupItem value="bordure">Bordure</ToggleGroupItem>
        </ToggleGroup>
      </div>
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
          <EntreeRail {...HERMES} actif />
          <Etiquette className="px-2.5">Ajouts</Etiquette>
          {AJOUTS.map((entree) => (
            <EntreeRail key={entree.label} {...entree} />
          ))}
          <Etiquette className="px-2.5">Application</Etiquette>
          {APPLICATION.map((entree) => (
            <EntreeRail key={entree.label} {...entree} />
          ))}
        </nav>

        {/* Entrée Hermes — ou l'écran ouvert, à la place de la liste */}
        <div className="min-w-0 flex-1 px-5 pt-6 pb-10 sm:px-[34px]">
          {ecranOuvert ? (
            <section aria-labelledby="titre-ecran">
              <button
                ref={boutonRetour}
                type="button"
                onClick={retour}
                className="-ml-2 mb-3 inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground dark:hover:bg-muted/60"
              >
                <ChevronLeft aria-hidden="true" className="size-4" />
                {TITRES_PLIS[origine?.pli ?? ""] ?? ""}
              </button>
              <h1 id="titre-ecran" className="text-[19px] font-bold tracking-tight">
                {ecranOuvert.titre}
              </h1>
              <div className="mt-4 [&>*:first-child]:mt-0">{ecranOuvert.corps}</div>
              {ecranOuvert.pied && (
                <div className="mt-6 flex items-center justify-end gap-2">{ecranOuvert.pied}</div>
              )}
              {confirmation && (
                <p role="status" className="mt-3 text-[12.5px] text-muted-foreground">
                  {confirmation}
                </p>
              )}
            </section>
          ) : (
            <>
              <h1 className="text-[19px] font-bold tracking-tight">Hermes</h1>
              <Accordion
                type="single"
                collapsible
                value={pli}
                onValueChange={setPli}
                className="mt-2 w-full"
              >
                {/* ── Model ──────────────────────────────────────────── */}
                <Pli marquage={marquage} id="model" titre="Model" valeur={modele}>
                  <Liste>
                    <Ligne
                      nom="Modèle de conversation"
                      commande={
                        <Choix
                          valeur={modele}
                          surChangement={setModele}
                          options={MODELES}
                          libelle="Modèle de conversation"
                        />
                      }
                    />
                    <Ligne
                      nom="Effort de raisonnement"
                      commande={
                        <Choix
                          valeur={effort}
                          surChangement={setEffort}
                          options={EFFORTS}
                          libelle="Effort de raisonnement"
                        />
                      }
                    />
                    <Ligne
                      nom="Coût affiché sous les réponses"
                      commande={
                        <Switch defaultChecked aria-label="Coût affiché sous les réponses" />
                      }
                    />
                  </Liste>
                  <Liste>
                    <Ligne
                      {...porteVers("tarifs")}
                      nom="Tarifs"
                      valeur={`${tarifs.length} modèles tarifés`}
                    />
                    <Ligne
                      {...porteVers("experts")}
                      nom="Paramètres experts"
                      valeur="Température, plafond, graine"
                    />
                    <Ligne
                      {...porteVers("auxiliaires")}
                      nom="Modèles auxiliaires"
                      valeur="Titre, résumé, vision"
                    />
                    <Ligne
                      {...porteVers("delegues")}
                      nom="Agents délégués"
                      valeur="Jusqu'à 10 en parallèle"
                    />
                    <Ligne
                      {...porteVers("repli")}
                      nom="Modèles de repli"
                      valeur={
                        repli.length === 0
                          ? "Aucun"
                          : `${repli.length} modèle${repli.length > 1 ? "s" : ""}`
                      }
                    />
                  </Liste>
                  <Liste>
                    <Ligne
                      nom="Fournisseurs et clés"
                      valeur="3 fournisseurs"
                      renvoi={vers("Fournisseurs et clés", "Ajouts › Providers")}
                    />
                  </Liste>
                </Pli>

                {/* ── Instructions ───────────────────────────────────── */}
                <Pli marquage={marquage} id="instructions" titre="Instructions" valeur="Par défaut">
                  <ZoneTexte
                    id="instructions-personnalisees"
                    libelle="Instructions personnalisées"
                    lignes={4}
                    maximum={4000}
                    exemple="Ex. : réponds en français, phrases courtes, une idée par phrase"
                    avecBoutons
                    message={confirmation}
                    surEnregistrer={() => enregistrer("session", "instructions")}
                  />
                  <Liste>
                    <Ligne
                      {...porteVers("personnalite")}
                      nom="Personnalité et ton"
                      valeur="D'origine"
                    />
                    <Ligne
                      nom="Règles du dossier"
                      valeur="Aucun dossier de travail"
                      renvoi={vers(
                        "Règles du dossier",
                        "Application › Conversations › Dossier de travail"
                      )}
                    />
                  </Liste>
                </Pli>

                {/* ── Memory & context ───────────────────────────────── */}
                <Pli marquage={marquage} id="memoire" titre="Memory & context" valeur="Mémoire vide">
                  <ZoneTexte
                    id="memoire"
                    libelle="Mémoire"
                    lignes={3}
                    maximum={12000}
                    exemple="Ce que Hermes retient de vous : goûts, projets, habitudes"
                  />
                  <Liste>
                    <Ligne
                      nom="Apprentissage automatique"
                      commande={
                        <Switch defaultChecked aria-label="Apprentissage automatique" />
                      }
                    />
                    <Ligne nom="Fenêtre du modèle" valeur="128 000 jetons (estimation)" />
                    <Ligne
                      nom="Seuil du résumé"
                      commande={
                        <div className="flex w-[220px] items-center gap-3">
                          <Slider
                            value={seuil}
                            onValueChange={(v) => {
                              setSeuil(v);
                              marquer("redemarrage", "seuil");
                            }}
                            aria-label="Seuil du résumé"
                          />
                          <span className="w-10 text-right tabular-nums">{seuil[0]} %</span>
                        </div>
                      }
                    />
                  </Liste>
                </Pli>

                {/* ── Capabilities ───────────────────────────────────── */}
                <Pli marquage={marquage} id="capabilities" titre="Capabilities" valeur="18 outils actifs">
                  <Liste>
                    <Ligne
                      nom="Recherche web"
                      commande={<Switch defaultChecked aria-label="Recherche web" />}
                    />
                    <Ligne
                      nom="Clé Tavily"
                      valeur="Active"
                      renvoi={vers("Clé Tavily", "Ajouts › Providers › Clés des services")}
                    />
                    <Ligne
                      nom="Analyse d'images"
                      commande={<Switch defaultChecked aria-label="Analyse d'images" />}
                    />
                  </Liste>
                  <Liste libelle="Recherche et lecture">
                    <Ligne
                      nom="Recherche web et lecture des pages"
                      commande={
                        <Switch
                          defaultChecked
                          aria-label="Recherche web et lecture des pages"
                          onCheckedChange={() => marquer("conversation", "web-et-lecture")}
                        />
                      }
                    />
                    <Ligne
                      nom="Recherche web seule"
                      commande={
                        <Switch
                          aria-label="Recherche web seule"
                          onCheckedChange={() => marquer("conversation", "web-seule")}
                        />
                      }
                    />
                  </Liste>
                  <Liste libelle="Images, vidéo, son">
                    <Ligne
                      nom="Génération d'images"
                      commande={
                        <Switch
                          aria-label="Génération d'images"
                          onCheckedChange={() => marquer("conversation", "generation-d-images")}
                        />
                      }
                    />
                    <Ligne
                      nom="Lecture à voix haute"
                      commande={
                        <Switch
                          aria-label="Lecture à voix haute"
                          onCheckedChange={() => marquer("conversation", "voix-haute")}
                        />
                      }
                    />
                  </Liste>
                </Pli>

                {/* ── Permissions ────────────────────────────────────── */}
                <Pli marquage={marquage} id="permissions" titre="Permissions" valeur="Demander à chaque fois">
                  <Liste>
                    <Ligne
                      nom="Approbation des commandes"
                      commande={
                        <ToggleGroup
                          type="single"
                          size="sm"
                          value={approbation}
                          onValueChange={(v) => v && setApprobation(v)}
                          aria-label="Approbation des commandes"
                        >
                          <ToggleGroupItem value="demander">Demander</ToggleGroupItem>
                          <ToggleGroupItem value="auto">Auto</ToggleGroupItem>
                        </ToggleGroup>
                      }
                    />
                    <Ligne
                      nom="Demandes du moteur dans le fil"
                      commande={
                        <Switch
                          defaultChecked
                          aria-label="Demandes du moteur dans le fil"
                        />
                      }
                    />
                    <Ligne
                      {...porteVers("regles")}
                      nom="Règles et blocs"
                      valeur="Aucune règle"
                    />
                    <Ligne
                      nom="Points de retour"
                      commande={
                        <Switch
                          aria-label="Points de retour"
                          onCheckedChange={() => marquer("redemarrage", "points-de-retour")}
                        />
                      }
                    />
                    <Ligne
                      {...porteVers("coffre")}
                      nom="Connexions enregistrées"
                      valeur="Aucun identifiant"
                    />
                  </Liste>
                </Pli>

                {/* ── Automation ─────────────────────────────────────── */}
                <Pli marquage={marquage} id="automation" titre="Automation" valeur="Aucune tâche">
                  <Liste>
                    <Ligne
                      {...porteVers("taches")}
                      nom="Tâches planifiées"
                      valeur="Aucune"
                    />
                    <Ligne
                      {...porteVers("objectifs")}
                      nom="Objectifs et rappels"
                      valeur="Aucun"
                    />
                    <Ligne
                      nom="Fuseau horaire"
                      commande={
                        <Choix
                          valeur={fuseau}
                          surChangement={(v) => {
                            setFuseau(v);
                            marquer("redemarrage", "fuseau");
                          }}
                          options={["Europe/Paris", "Europe/Londres"]}
                          libelle="Fuseau horaire"
                        />
                      }
                    />
                  </Liste>
                </Pli>

                {/* ── Profiles ───────────────────────────────────────── */}
                <Pli marquage={marquage} id="profiles" titre="Profiles" valeur="default">
                  <Liste>
                    <Ligne
                      {...porteVers("autres-hermes")}
                      nom="Autres Hermes"
                      valeur="Aucun"
                    />
                    <Ligne {...porteVers("emporter")} nom="Emporter ou restaurer" />
                  </Liste>
                </Pli>

                {/* ── Engine ─────────────────────────────────────────── */}
                <Pli marquage={marquage} id="engine" titre="Engine" valeur="Connecté">
                  <Liste>
                    <Ligne
                      nom="Version du moteur"
                      commande={
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={verification !== "repos"}
                          onClick={() => setVerification("encours")}
                        >
                          {LIBELLE_VERIFICATION[verification]}
                        </Button>
                      }
                    />
                    <Ligne
                      {...porteVers("connexion")}
                      nom="Connexion au moteur"
                      valeur="127.0.0.1:9140"
                    />
                    <Ligne {...porteVers("etapes")} nom="Étapes du moteur" />
                    <Ligne {...porteVers("diagnostic")} nom="Partage de diagnostic" />
                  </Liste>
                  <Liste>
                    <Ligne
                      nom="Mise à jour de l'application"
                      renvoi={vers("Mise à jour de l'application", "Application › System")}
                    />
                  </Liste>
                </Pli>
              </Accordion>
            </>
          )}

          {/* Ce qui attend et les renvois se disent ici, jamais sur une ligne. */}
          <div role="status" aria-live="polite" className="mt-6 space-y-1">
            {attenteAffichee.map((effet) => {
              const n = attente[effet]?.length ?? 0;
              return (
                <p key={effet} className="text-[12.5px] text-muted-foreground">
                  En attente — {n} réglage{n > 1 ? "s" : ""} {n > 1 ? "appliqués" : "appliqué"}{" "}
                  {EFFETS[effet]}
                </p>
              );
            })}
            {note && <p className="text-[12.5px] text-muted-foreground">{note}</p>}
          </div>

          <p className="mt-8 text-[11px] text-muted-foreground">
            Aperçu de conception — page hors panneau, données fictives.
          </p>
        </div>
      </div>
    </main>
  );
}
