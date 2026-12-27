"use client";

// Providers — les clés, les fournisseurs, les services et les chats du web, en DEUX TEMPS
// et pleine largeur, comme les skills (DESIGN-EPURE §20 et §22). L'entrée s'ouvre sur sa
// GRILLE : des pastilles « Afficher », les objets en tuiles — la recherche est celle du rail
// (§39), elle voit les tuiles (recherche-tuiles.ts). Puis la FICHE
// de l'objet, un écran, où tout se fait SUR PLACE : les gestes ne se montrent que quand
// ils ont à faire. « Upload » est la porte des ajouts. Données de l'aperçu ; une clé
// saisie ne quitte pas le champ qui la reçoit — seules les vues masquées s'affichent.
// « Comptes » (§36) : le catalogue RÉEL des 61 services que le moteur branche par un
// compte, replié sous « Tout » ; ses comptes connectés sont fictifs.
// Moteur éteint (§58) : tout ce qui écrit chez le moteur attend — clés, adresse, ordre,
// retrait, ajouts, modèles locaux, comptes — la lecture reste ; le navigateur de pilotage
// et les chats du web sont au service, ils n'attendent pas.

import { useState, type ReactNode } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { Exception } from "./donnees-types";
import {
  AUTRE,
  CATALOGUE,
  FAMILLES,
  K,
  MODELES_ADRESSE,
  MODELES_LOCAUX,
  MODELES_SERVEUR_LOCAL,
  STRATEGIES,
  TEST_ADRESSE,
  ajouterObjet,
  clesDe,
  comptesDe,
  ecrireJson,
  etatDe,
  idNeuf,
  lirePilotes,
  lueChaine,
  lueJson,
  lueListe,
  lueVrai,
  masquer,
  navigateurOuvert,
  objetsProviders,
  pluriel,
  pret,
  alarmeProviders,
  nombreModelesDe,
  sourceProvidersDe as sourcePortePar,
  type ChatDonnees,
  type CleFournisseur,
  type ConnecteurDonnees,
  type EntreeCatalogue,
  type EtatCle,
  type EtatPartage,
  type FournisseurDonnees,
  type ObjetDonnees,
  type ObjetVu,
  type Pilotes,
  type ServiceDonnees,
  type SourceProvidersLecture,
  type Strategie,
} from "./donnees-providers";
import { CATEGORIES, CATALOGUE_COMPTES, MOTS_ETAT, type Compte } from "./donnees-comptes";
import {
  BANDEAU_MOTEUR,
  BandeauEtat,
  Confirmation,
  ErreurListe,
  ETIQUETTE,
  EnTeteGrille,
  Filtre,
  GrilleSquelette,
  MenuEtroit,
  Refus,
  SectionsTuiles,
} from "./explorateur-skills";
import { cleEtatApercu, estParcours, etatEcran, testsInactifs, type EtatEcran } from "./donnees-ajouts";

type PorteVers = (id: string) => { id: string; porte: () => void };
/** Ce qu'une fiche reçoit : l'état de la page, la note du bas du volet — et la source des
 *  listes et des gestes, sans laquelle viennent celle que l'état porte, sinon la démonstration. */
type OutilsFiche = { etat: EtatPartage; confirmer: (message: string) => void; source?: SourceProviders };

/** Ce qu'une SOURCE de providers fournit à la grille, aux fiches et à « Upload » (07, §1) : la
 *  démonstration lit ses tables et écrit dans l'état de la page ; l'application passe la
 *  sienne — les listes du moteur et ses gestes, même signature. Un geste qui parle rend la
 *  note du bas du volet, tout de suite ou quand le moteur a répondu ; l'écran ne connaît pas
 *  le moteur. */
export type SourceProviders = SourceProvidersLecture & {
  /** Les clés d'un objet, telles que la source les tient. */
  cles(objet: FournisseurDonnees | ServiceDonnees): CleFournisseur[];
  strategie(objet: FournisseurDonnees): Strategie;
  /** Rend la note quand la source en a une (le refus du service), sinon rien. */
  changerStrategie(objet: FournisseurDonnees, strategie: Strategie): string | Promise<string> | void;
  /** L'adresse personnelle enregistrée (vide = celle du catalogue) et son brouillon. */
  adresse(objet: FournisseurDonnees): { enregistree: string; brouillon: string };
  poserBrouillonAdresse(objet: FournisseurDonnees, texte: string): void;
  /** « Save » et « Restore default address » : rendent la note. */
  enregistrerAdresse(objet: FournisseurDonnees, valeur: string): string | Promise<string>;
  remettreAdresse(objet: FournisseurDonnees): string | Promise<string>;
  /** « Test » / « Check » d'une clé : la source écrit l'état de la clé ; rend la note. */
  testerCle(objet: FournisseurDonnees | ServiceDonnees, cle: CleFournisseur): string | Promise<string>;
  /** « Add » : l'étiquette et la clé saisie — la source la confie au moteur et n'en garde
   *  que la vue masquée ; rend la note. */
  ajouterCle(objet: FournisseurDonnees | ServiceDonnees, etiquette: string, secret: string): string | Promise<string>;
  /** « Replace » d'une clé du moteur. */
  remplacerCle(objet: FournisseurDonnees | ServiceDonnees, cle: CleFournisseur, secret: string): string | Promise<string>;
  retirerCle(objet: FournisseurDonnees | ServiceDonnees, cle: CleFournisseur): string | Promise<string>;
  /** « Remove X… » confirmé : rend la note. */
  retirerObjet(objet: ObjetDonnees): string | Promise<string>;
  /** Le navigateur de pilotage, partagé par les chats du web. */
  navigateur(): { ouvert: boolean; port: string };
  ouvrirNavigateur(): string | Promise<string>;
  fermerNavigateur(): string | Promise<string>;
  pilotes(): Pilotes;
  brouillonPilotes(): Partial<Pilotes>;
  poserBrouillonPilotes(valeurs: Partial<Pilotes>): void;
  annulerPilotes(): void;
  enregistrerPilotes(valeurs: Pilotes): string | Promise<string>;
  chatPret(objet: ChatDonnees): boolean;
  ouvrirChat(objet: ChatDonnees): string | Promise<string>;
  /** Les modèles de cette machine (moteur llama.cpp) ; null quand la source n'en a pas —
   *  la carte ne se dessine pas. */
  modelesLocaux(): { moteur: "absent" | "installe"; telecharges: string[]; utilise: string } | null;
  installerMoteurLocal(): string | Promise<string>;
  telechargerModele(nom: string): string | Promise<string>;
  utiliserModele(nom: string): string | Promise<string>;
  retirerCompte(compte: Compte): string | Promise<string>;
  reconnecterCompte(compte: Compte): string | Promise<string>;
  connecterCompte(objet: ConnecteurDonnees): string | Promise<string>;
  ouvrirFenetreAutorisation(objet: ConnecteurDonnees): string | Promise<string>;
  /** Ce que rend un ajout : la note, et la fiche à ouvrir (null : rester où l'on est). */
  ajouterDuParcours(entree: EntreeCatalogue, cle: string, adresse: string): Ajout | Promise<Ajout>;
  ajouterFournisseur(entree: EntreeCatalogue | undefined, adresse: string): Ajout | Promise<Ajout>;
  ajouterService(nom: string): Ajout | Promise<Ajout>;
  /** « Réessayer » : rend la note. */
  reessayer(): string | Promise<string>;
  reessierComptes(): string | Promise<string>;
};
export type Ajout = { note: string; fiche: string | null };

/** La source d'une grille, d'une fiche ou d'« Upload » : celle qu'on lui passe, sinon celle que
 *  l'état porte (SOURCE_PROVIDERS, donnees-providers.ts — l'application réelle), sinon la démonstration. */
export const sourceProvidersDe = (etat: EtatPartage, source?: SourceProviders): SourceProviders =>
  source ?? (sourcePortePar(etat) as SourceProviders | undefined) ?? sourceProvidersDApercu(etat);

/** La note d'un geste, tout de suite ou quand le moteur a répondu. */
function dire(confirmer: (message: string) => void, suite: string | Promise<string>) {
  if (suite instanceof Promise) suite.then(confirmer);
  else confirmer(suite);
}

/** L'exception, et elle seule, a une couleur (DESIGN-EPURE E5). */
const COULEUR_EXCEPTION: Record<Exception, string> = {
  erreur: "text-destructive",
  action: "text-hermes-strong",
};
/** L'état d'une clé : acceptée en gris, à tester en couleur d'action, refusée ou épuisée en couleur d'erreur. */
const COULEUR_CLE: Record<EtatCle, string> = {
  ok: "text-muted-foreground",
  "a-tester": COULEUR_EXCEPTION.action,
  erreur: COULEUR_EXCEPTION.erreur,
  epuisee: COULEUR_EXCEPTION.erreur,
};

const FILET_LIGNE = "relative -mx-2 px-2 first:before:hidden before:absolute before:top-0 before:left-2 before:right-2 before:h-px before:bg-border";
const CORPS_LIGNE = "flex min-h-11 items-center gap-3 py-1.5 text-sm";
/** La règle du service : https, ou http sur cette machine seulement. */
const ADRESSE_HTTPS = /^https:\/\/\S/i;
/** Cette machine : localhost, 127.0.0.1, ::1 — un serveur local, avec ou sans https. */
const HOTE_LOCAL = /^(https?:\/\/)(localhost|127\.0\.0\.1|\[::1\])(:\d+)?(\/\S*)?$/i;
const adresseValide = (valeur: string) => ADRESSE_HTTPS.test(valeur) || HOTE_LOCAL.test(valeur);
const estServeurLocal = (valeur: string) => HOTE_LOCAL.test(valeur);
const DELAI_GESTE = 900;

/** Un geste qui dure : le bouton dit qu'il travaille, puis l'état change — et quand le geste
 *  attend le moteur, le bouton travaille jusqu'à sa réponse. */
function useGeste() {
  const [enCours, setEnCours] = useState(false);
  function lancer(fin: () => unknown) {
    setEnCours(true);
    window.setTimeout(async () => {
      await fin();
      setEnCours(false);
    }, DELAI_GESTE);
  }
  return { enCours, lancer };
}

/** Une ligne : un nom à gauche, UNE chose à droite — la ligne de réglage de l'aperçu. */
const ENROULEE: readonly [string, string] = ["", " flex-wrap"];
const NOM_LIGNE: readonly [string, string] = ["min-w-0 flex-1 truncate", "min-w-[120px] flex-1 truncate"];

/** Une ligne : un nom à gauche, UNE chose à droite — la ligne de réglage de l'aperçu.
 *  « enroule » : en étroit, ses gestes passent dessous au lieu de sortir de l'écran. */
function Ligne({ nom, enroule = false, children }: { nom: string; enroule?: boolean; children: ReactNode }) {
  const e = Number(enroule);
  return (
    <li className={`${CORPS_LIGNE} ${FILET_LIGNE}${ENROULEE[e]}`}>
      <span className={NOM_LIGNE[e]}>{nom}</span>
      {children}
    </li>
  );
}

/** Une section d'une fiche : son étiquette, un filet au-dessus. */
function Section({ libelle, children }: { libelle: string; children: ReactNode }) {
  return (
    <div className="mt-6 border-t border-border pt-5">
      <p className={ETIQUETTE}>{libelle}</p>
      {children}
    </div>
  );
}

// ── La grille ────────────────────────────────────────────────────────────────────

/** Une tuile : le nom, puis son état en mots — l'exception en couleur (DESIGN-EPURE §24 :
 *  « nom et état » ; ce que c'est se lit sur la fiche). Une tuile non connectée prend une
 *  autre teinte (285), comme dans l'application. C'est un BOUTON, pas une « option » (lot 4),
 *  qui porte l'id de sa porte : le « ‹ Retour » lui rend le focus. */
function Tuile({ id, objet, surOuverture }: { id: string; objet: ObjetVu; surOuverture: () => void }) {
  const attenuee = !objet.connecte;
  return (
    <button
      type="button"
      id={id}
      data-tuile={objet.donnees.id}
      data-connecte={objet.connecte ? "oui" : "non"}
      onClick={surOuverture}
      className={`cursor-pointer rounded-lg border px-4 py-3 text-left transition-colors hover:border-foreground/25 ${
        attenuee ? "border-border/70 bg-muted/40 hover:bg-muted/60" : "border-border hover:bg-foreground/[3%]"
      }`}
    >
      <span className={`block truncate text-sm font-medium ${attenuee ? "text-muted-foreground" : ""}`}>
        {objet.donnees.nom}
      </span>
      <span
        className={`mt-1.5 block text-[12.5px] ${objet.exception ? COULEUR_EXCEPTION[objet.exception] : attenuee ? "text-muted-foreground" : ""}`}
      >
        {objet.mots}
      </span>
    </button>
  );
}

/** Une carte de service du catalogue « Comptes » : le nom, son état en mots quand un
 *  compte s'y rattache, et ce qu'il fait (deux lignes au plus). Sans compte : teinte
 *  atténuée (285). Un BOUTON qui porte l'id de sa porte. */
function TuileConnecteur({ id, objet, surOuverture }: { id: string; objet: ObjetVu; surOuverture: () => void }) {
  const attenuee = !objet.connecte;
  return (
    <button
      type="button"
      id={id}
      data-tuile={objet.donnees.id}
      data-connecte={objet.connecte ? "oui" : "non"}
      onClick={surOuverture}
      className={`cursor-pointer rounded-lg border px-4 py-3 text-left transition-colors hover:border-foreground/25 ${
        attenuee ? "border-border/70 bg-muted/40 hover:bg-muted/60" : "border-border hover:bg-foreground/[3%]"
      }`}
    >
      <span className="flex min-w-0 items-baseline gap-2">
        <span className={`min-w-0 flex-1 truncate text-sm font-medium ${attenuee ? "text-muted-foreground" : ""}`}>
          {objet.donnees.nom}
        </span>
        {objet.mots && (
          <span
            className={`shrink-0 text-[12.5px] ${objet.exception ? COULEUR_EXCEPTION[objet.exception] : attenuee ? "text-muted-foreground" : ""}`}
          >
            {objet.mots}
          </span>
        )}
      </span>
      <span className="mt-1.5 line-clamp-2 text-[12.5px] leading-snug text-muted-foreground">
        {objet.donnees.resume}
      </span>
    </button>
  );
}

type ConnecteurVu = ObjetVu & { donnees: ConnecteurDonnees };
const estConnecteur = (objet: ObjetVu): objet is ConnecteurVu => objet.donnees.sorte === "connecteur";

/** Sous « Tout », le bloc « Comptes » arrive replié sur son étiquette (293) : 61
 *  cartes ne noient pas la grille. Il s'ouvre d'un clic, reste ouvert tant que la
 *  page vit, et la loupe du rail l'ouvre quand elle y mène (recherche-tuiles.ts).
 *  Derrière sa pastille, pas de pli. */
const blocComptesPlie = (affichage: string, deplies: boolean) => affichage === "All" && !deplies;

/** Le bloc « Comptes » : les services qui ont un compte en tête (« Connectés »), puis
 *  le catalogue par catégorie, en français. */
function sectionComptes(visibles: ObjetVu[], porteVers: PorteVers, pli: { plie: boolean; surPliage: () => void }) {
  const services = visibles.filter(estConnecteur);
  const tuiles = (liste: ConnecteurVu[]) =>
    liste.map((objet) => (
      <TuileConnecteur
        key={objet.donnees.id}
        id={`porte-providers:fiche:${objet.donnees.id}`}
        objet={objet}
        surOuverture={() => porteVers(`providers:fiche:${objet.donnees.id}`).porte()}
      />
    ));
  const groupes: { nom: string; tuiles: ReactNode[] }[] = [];
  const connectes = services.filter((objet) => objet.mots !== "");
  if (connectes.length > 0) groupes.push({ nom: "Connected", tuiles: tuiles(connectes) });
  const categorie = (objet: ConnecteurVu) => CATEGORIES[objet.donnees.categorie] ?? "Other";
  const noms = [...new Set(services.filter((objet) => objet.mots === "").map(categorie))].sort((a, b) =>
    a.localeCompare(b, "fr")
  );
  for (const nom of noms) {
    groupes.push({
      nom,
      tuiles: tuiles(services.filter((objet) => objet.mots === "" && categorie(objet) === nom)),
    });
  }
  return {
    nom: "Accounts",
    tuiles: [] as ReactNode[],
    groupes,
    compte: services.length,
    plie: pli.plie,
    surPliage: pli.surPliage,
  };
}

/** Ce que la grille de Providers reçoit : l'état de la page, les portes, la note du bas. */
export type OutilsGrilleProviders = {
  etat: EtatPartage;
  porteVers: PorteVers;
  confirmer: (message: string) => void;
};

/** L'en-tête de la grille de Providers, selon l'état — sans compte pendant l'attente. */
function EnTeteProviders({
  ecran,
  etat,
  porteVers,
  objets,
  affiches,
}: {
  ecran: EtatEcran;
  etat: EtatPartage;
  porteVers: PorteVers;
  objets: ObjetVu[];
  affiches: number;
}) {
  const affichage = lueChaine(etat, K.afficher, "All");
  return (
    <EnTeteGrille>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="min-w-0 flex-1 text-[12.5px] text-muted-foreground tabular-nums">
          {ecran !== "chargement" && `${affiches} shown · ${objets.length} in total`}
        </span>
        <Button
          id="porte-providers:upload"
          variant="outline"
          size="sm"
          onClick={() => porteVers("providers:upload").porte()}
        >
          <Plus aria-hidden="true" className="size-3.5" />
          Add provider or service
        </Button>
      </div>

      {/* Écran étroit : le menu « Show » sur une ligne (chantier 7, 411) ; les pastilles au large. */}
      <div className="mt-4 flex items-center sm:hidden">
        <MenuEtroit
          etiquette="Show"
          valeur={affichage}
          options={[
            { valeur: "All", nom: `All (${objets.length})` },
            ...FAMILLES.map((famille) => ({
              valeur: famille.cle,
              nom: `${famille.nom} (${objets.filter((objet) => objet.donnees.famille === famille.cle).length})`,
            })),
          ]}
          surChoix={(valeur) => etat.changer(K.afficher, valeur)}
        />
      </div>

      <div className="mt-4 hidden flex-wrap items-center gap-2 sm:flex">
        <span className={`${ETIQUETTE} mr-1`}>Show</span>
        <Filtre
          nom="All"
          compte={objets.length}
          enCours={affichage === "All"}
          surChoix={() => etat.changer(K.afficher, "All")}
        />
        {FAMILLES.map((famille) => (
          <Filtre
            key={famille.cle}
            nom={famille.nom}
            compte={objets.filter((objet) => objet.donnees.famille === famille.cle).length}
            enCours={affichage === famille.cle}
            surChoix={() => etat.changer(K.afficher, famille.cle)}
          />
        ))}
      </div>
    </EnTeteGrille>
  );
}

/** L'erreur de la liste des fournisseurs : le service n'a pas répondu ; les clés restent
 *  lisibles. */
const ERREUR_PROVIDERS =
  "The provider list couldn't be read: the service didn't respond. Keys are still readable.";

/** Le catalogue des comptes se lit plus tard que le reste (il vient du portail) et ne
 *  se lit ni sans service ni moteur éteint : ses lignes d'état sont à part. */
const ATTENTE_COMPTES = "Accounts — reading the catalog…";
const ERREUR_COMPTES = "Accounts — the catalog couldn't be read: the service didn't respond.";
const MOTEUR_ETEINT_COMPTES = "Accounts — engine off: the catalog can't be read.";

/** Le corps de la grille de Providers selon l'état : tuiles grises en attente, l'erreur ou
 *  le bandeau du moteur éteint au-dessus de la liste qui reste — sinon les sections. Le
 *  bloc « Comptes » dit son propre état en dessous. */
function CorpsProviders({
  ecran,
  etat,
  porteVers,
  visibles,
  surReessai,
  surReessaiComptes,
  plieComptes,
  surPliComptes,
}: {
  ecran: EtatEcran;
  etat: EtatPartage;
  porteVers: PorteVers;
  visibles: ObjetVu[];
  surReessai: () => void;
  surReessaiComptes: () => void;
  plieComptes: boolean;
  surPliComptes: () => void;
}) {
  const affichage = lueChaine(etat, K.afficher, "All");
  if (ecran === "chargement") {
    return (
      <>
        <GrilleSquelette />
        <p className="mt-4 text-[12.5px] text-muted-foreground">{ATTENTE_COMPTES}</p>
      </>
    );
  }
  return (
    <>
      {ecran === "erreur" && <ErreurListe message={ERREUR_PROVIDERS} surReessai={surReessai} />}
      {ecran === "moteur-eteint" && <BandeauEtat>{BANDEAU_MOTEUR}</BandeauEtat>}
      <SectionsTuiles
        titres={affichage === "All"}
        vide="No results."
        sections={FAMILLES.map((famille) => {
          if (famille.cle === "compte") {
            return sectionComptes(visibles, porteVers, { plie: plieComptes, surPliage: surPliComptes });
          }
          return {
            nom: famille.nom,
            tuiles: visibles
              .filter((objet) => objet.donnees.famille === famille.cle)
              .map((objet) => (
                <Tuile
                  key={objet.donnees.id}
                  id={`porte-providers:fiche:${objet.donnees.id}`}
                  objet={objet}
                  surOuverture={() => porteVers(`providers:fiche:${objet.donnees.id}`).porte()}
                />
              )),
          };
        })}
      />
      {ecran === "erreur" && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-[12.5px] text-destructive">
          <span>{ERREUR_COMPTES}</span>
          <Button variant="outline" size="sm" onClick={surReessaiComptes}>
            Try again
          </Button>
        </div>
      )}
      {ecran === "moteur-eteint" && (
        <p className="mt-4 text-[12.5px] text-muted-foreground">{MOTEUR_ETEINT_COMPTES}</p>
      )}
    </>
  );
}

/** Les objets que la pastille laisse : de quoi peindre la grille. */
const filtrerObjets = (objets: ObjetVu[], affichage: string) =>
  objets.filter((objet) => affichage === "All" || objet.donnees.famille === affichage);

/** La grille de Providers : pastilles « Afficher », tuiles sur toute la largeur — et la
 *  porte « Upload ». Elle est l'entrée même : les objets n'ont pas besoin d'un menu devant
 *  eux ; la loupe du rail voit ses tuiles (recherche-tuiles.ts). Sans un seul fournisseur
 *  (état vide, premier démarrage), le parcours guidé prend l'écran. */
export function GrilleProviders({ etat, porteVers, confirmer }: OutilsGrilleProviders) {
  // La grille de Providers partage le contrat des grilles (source.ts, OutilsGrille) : sa source
  // est celle que l'état porte (SOURCE_PROVIDERS) — le panneau réel enveloppe son état.
  const source = sourceProvidersDe(etat);
  const ecran = source.ecran();
  const affichage = lueChaine(etat, K.afficher, "All");
  // Sans service (erreur) ni moteur (éteint), le catalogue des comptes ne se lit pas :
  // ses cartes ne se dessinent pas, sa ligne dit pourquoi.
  const lisible = ecran !== "erreur" && ecran !== "moteur-eteint";
  const objets = objetsProviders(etat).filter((objet) => lisible || !estConnecteur(objet));
  const visibles = filtrerObjets(objets, affichage);
  const plieComptes = blocComptesPlie(affichage, lueVrai(etat, K.comptesDeplies));
  // Les cartes d'un bloc replié ne sont pas des affichées.
  const cachees = plieComptes ? visibles.filter(estConnecteur).length : 0;

  if (estParcours(ecran)) return <ParcoursProviders etat={etat} porteVers={porteVers} confirmer={confirmer} source={source} />;
  return (
    <div>
      <EnTeteProviders
        ecran={ecran}
        etat={etat}
        porteVers={porteVers}
        objets={objets}
        affiches={visibles.length - cachees}
      />
      <div className="mt-4">
        <CorpsProviders
          ecran={ecran}
          etat={etat}
          porteVers={porteVers}
          visibles={visibles}
          surReessai={() => dire(confirmer, source.reessayer())}
          surReessaiComptes={() => dire(confirmer, source.reessierComptes())}
          plieComptes={plieComptes}
          surPliComptes={() => etat.changer(K.comptesDeplies, plieComptes)}
        />
      </div>
    </div>
  );
}

// ── Le parcours guidé (premier démarrage, liste vide) ──────────────────────────

/** Le parcours guidé de Providers — premier démarrage, ou liste vide (DESIGN-SECTIONS-v2,
 *  matrice des états) : trois pas, choisir un fournisseur, coller sa clé, voir le test.
 *  À la fin le fournisseur rejoint la liste et l'aperçu revient à la grille. La clé saisie
 *  ne quitte pas son champ : seule sa vue masquée entre dans l'objet ajouté. */
const PAS_PARCOURS = ["Choose a provider", "Paste the key", "Test"] as const;

/** Les titres des trois pas : le pas 2 se nomme « Sur votre machine » quand le fournisseur
 *  choisi n'a pas de clé (Ollama) — « Coller la clé » mentirait. */
const titresParcours = (sansCle: boolean) =>
  PAS_PARCOURS.map((titre, i) => (i === 1 && sansCle ? "On your machine" : titre));

/** Le fournisseur choisi demande-t-il une clé ? Non s'il n'y en a pas encore, ni pour un
 *  fournisseur de la machine. */
const sansCleDe = (entree: EntreeCatalogue | undefined) => entree?.sansCle === true;

function PasParcours({ pas, sansCle }: { pas: number; sansCle: boolean }) {
  return (
    <ol
      aria-label="First provider setup"
      className="flex flex-wrap items-center gap-x-2 text-[12.5px] text-muted-foreground"
    >
      {titresParcours(sansCle).map((titre, i) => (
        <li
          key={titre}
          aria-current={pas === i + 1 ? "step" : undefined}
          className={`flex items-center gap-1.5 ${pas === i + 1 ? "text-foreground" : ""}`}
        >
          {i > 0 && <span aria-hidden="true">·</span>}
          <span className="tabular-nums">{i + 1}</span>
          {titre}
        </li>
      ))}
    </ol>
  );
}

/** Pas 1 : les fournisseurs connus, une ligne chacun. */
function ChoixParcours({ surChoix }: { surChoix: (nom: string) => void }) {
  return (
    <ul className="mt-4">
      {CATALOGUE.map((entree) => (
        <li key={entree.nom}>
          <button
            type="button"
            onClick={() => surChoix(entree.nom)}
            className={`${CORPS_LIGNE} ${FILET_LIGNE} w-full cursor-pointer text-left transition-colors hover:bg-foreground/5`}
          >
            <span className="min-w-0 flex-1 truncate">{entree.nom}</span>
            <span className="min-w-0 max-w-[60%] truncate text-[12.5px] text-muted-foreground">{entree.accroche}</span>
          </button>
        </li>
      ))}
      <li key={AUTRE}>
        <button
          type="button"
          onClick={() => surChoix(AUTRE)}
          className={`${CORPS_LIGNE} ${FILET_LIGNE} w-full cursor-pointer text-left transition-colors hover:bg-foreground/5`}
        >
          <span className="min-w-0 flex-1 truncate">Other — custom address</span>
          <span className="min-w-0 max-w-[60%] truncate text-[12.5px] text-muted-foreground">
            A provider not in this list.
          </span>
        </button>
      </li>
    </ul>
  );
}

/** L'en-tête du pas 2 : le fournisseur choisi et son accroche, ou — apporté par son
 *  adresse — son champ d'adresse, avec le refus de la règle du service. */
function EnteteCleParcours({
  entree,
  autre,
  adresse,
  surAdresse,
}: {
  entree: EntreeCatalogue;
  autre: boolean;
  adresse: string;
  surAdresse: (valeur: string) => void;
}) {
  if (!autre) {
    return (
      <p className="text-sm">
        {entree.nom} — <span className="text-muted-foreground">{entree.accroche}</span>
      </p>
    );
  }
  return (
    <>
      <label htmlFor="adresse-premier-fournisseur" className="mt-4 block text-sm font-medium">
        Provider address
      </label>
      <Input
        id="adresse-premier-fournisseur"
        value={adresse}
        autoComplete="off"
        spellCheck={false}
        aria-label="Provider address"
        placeholder="https://…"
        onChange={(e) => surAdresse(e.target.value)}
        className="mt-1.5 h-9 font-mono text-[12.5px]"
      />
      {adresse.trim() !== "" && !adresseValide(adresse.trim()) && (
        <p className="mt-1.5 text-[12.5px] text-muted-foreground">https required (http on this machine only).</p>
      )}
    </>
  );
}

/** Le pas 2 est prêt quand aucun test ne tourne, que l'adresse apportée valide, et que la clé
 *  a huit caractères — sauf sans clé : l'adresse suffit alors. */
function suitePrete(a: { cle: string; autre: boolean; adresse: string; sansCle: boolean; enCours: boolean }) {
  if (a.enCours) return false;
  if (a.autre && !adresseValide(a.adresse.trim())) return false;
  return a.sansCle || a.cle.length >= 8;
}

/** Le geste du pas 2 : « Test », qui attend une clé prête. */
function PiedTestParcours({ prete, enCours, surSuite }: { prete: boolean; enCours: boolean; surSuite: () => void }) {
  return (
    <Button variant="primary" size="sm" disabled={!prete} onClick={surSuite}>
      {enCours ? "Test…" : "Test"}
    </Button>
  );
}

/** Pas 2 : la clé, masquée dans son champ ; « Test » s'active à huit caractères. Un
 *  fournisseur de la machine n'a pas de clé à coller — « Continue » suffit. Un fournisseur
 *  apporté par son adresse (hors catalogue) donne d'abord l'adresse ; si elle est celle
 *  d'un serveur de cette machine, pas de clé non plus. */
function CleParcours({
  entree,
  autre,
  cle,
  adresse,
  sansCle,
  enCours,
  surCle,
  surAdresse,
  surRetour,
  surSuite,
}: {
  entree: EntreeCatalogue;
  autre: boolean;
  cle: string;
  adresse: string;
  sansCle: boolean;
  enCours: boolean;
  surCle: (valeur: string) => void;
  surAdresse: (valeur: string) => void;
  surRetour: () => void;
  surSuite: () => void;
}) {
  const prete = suitePrete({ cle, autre, adresse, sansCle, enCours });
  return (
    <div className="mt-4 max-w-[560px]">
      <EnteteCleParcours entree={entree} autre={autre} adresse={adresse} surAdresse={surAdresse} />
      {sansCle ? (
        <>
          <p className="mt-3 text-[12.5px] text-muted-foreground">On your machine — no key needed.</p>
          <div className="mt-4 flex justify-end">
            <Button variant="primary" size="sm" disabled={!prete} onClick={surSuite}>
              Continue
            </Button>
          </div>
        </>
      ) : (
        <>
          <label htmlFor="cle-premier-fournisseur" className="mt-4 block text-sm font-medium">
            Key
          </label>
          <Input
            id="cle-premier-fournisseur"
            type="password"
            value={cle}
            autoComplete="off"
            spellCheck={false}
            aria-label="Provider key"
            onChange={(e) => surCle(e.target.value)}
            className="mt-1.5 h-9 font-mono text-[12.5px]"
          />
          {cle.length < 8 && <p className="mt-1.5 text-[12.5px] text-muted-foreground">At least 8 characters.</p>}
          <div className="mt-4 flex items-center justify-between gap-3">
            <Button variant="ghost" size="sm" onClick={surRetour}>
              ‹ Change provider
            </Button>
            <PiedTestParcours prete={prete} enCours={enCours} surSuite={surSuite} />
          </div>
        </>
      )}
    </div>
  );
}

/** Pas 3 : le verdict du test, puis « Terminer » qui referme le parcours. */
function TestParcours({
  entree,
  titre,
  sansCle,
  surTerminer,
}: {
  entree: EntreeCatalogue;
  titre: string;
  sansCle: boolean;
  surTerminer: () => void;
}) {
  return (
    <div className="mt-4 max-w-[560px]">
      <p className="break-all text-sm">{titre}</p>
      <p className="mt-2 text-[12.5px] text-muted-foreground">
        {sansCle ? "No key needed — ready." : `Key tested — ${entree.testOk}.`}
      </p>
      <div className="mt-4 flex justify-end">
        <Button variant="primary" size="sm" onClick={surTerminer}>
          Finish
        </Button>
      </div>
    </div>
  );
}

/** L'échantillon garde ses onze objets derrière l'état « vide » : celui du même nom
 *  s'efface à l'ajout, sinon la grille montrerait deux fois le fournisseur qu'on vient de régler. */
function retirerHomonyme(etat: EtatPartage, nom: string) {
  for (const existant of objetsProviders(etat)) {
    if (!estConnecteur(existant) && existant.donnees.nom === nom) etat.changer(K.retire(existant.donnees.id), true);
  }
}

/** Un ajout pendant le parcours de premier démarrage : le parcours n'a plus de raison d'être. */
function sortirDuParcours(etat: EtatPartage) {
  if (estParcours(etatEcran(etat))) etat.changer(cleEtatApercu, "normal");
}

/** Le fournisseur apporté par son adresse : sa fiche dit l'adresse, pas « Other ». */
const AUTRE_ENTREE: EntreeCatalogue = {
  nom: "Other",
  accroche: "A provider not in this list.",
  adresse: "",
  sansCle: false,
  testOk: TEST_ADRESSE,
  modeles: MODELES_ADRESSE,
};

/** La forme du fournisseur qu'ajoute le parcours : celle du catalogue, ou — apporté par son
 *  adresse — l'adresse pour nom (comme dans « Upload »). Une adresse de cette machine fait
 *  un serveur local : sans clé, ses modèles lus dès l'ajout. */
function formeDuParcours(entree: EntreeCatalogue, adresse: string) {
  const apportee = entree === AUTRE_ENTREE;
  const sansCle = entree.sansCle === true || (apportee && estServeurLocal(adresse.trim()));
  return {
    sansCle,
    nom: apportee ? adresse.trim() : entree.nom,
    resume: apportee ? "Provider added by its address." : entree.accroche,
    adresseDefaut: apportee ? adresse.trim() : entree.adresse,
    modeles: apportee && sansCle ? MODELES_SERVEUR_LOCAL : entree.modeles,
  };
}

/** Le geste par lequel le parcours s'achève : le fournisseur entre dans la liste avec sa clé
 *  déjà testée (sa vue masquée seule), et l'aperçu revient à la grille — le geste de la source. */

/** Le parcours, de son premier pas à son dernier : son pas en cours, son fournisseur, et sa
 *  clé (dans le champ seulement). */
/** Ce que montre le parcours à son pas : la ligne choisie (ou « Other », apportée par son
 *  adresse), si elle est sans clé, et le nom que le pas 3 affiche. */
function parcoursVu(nom: string | null, adresse: string) {
  const autre = nom === AUTRE;
  const entree = nom === null ? undefined : autre ? AUTRE_ENTREE : CATALOGUE.find((c) => c.nom === nom);
  const sansCle = sansCleDe(entree) || (autre && estServeurLocal(adresse.trim()));
  return { entree, autre, sansCle, titre: autre ? adresse.trim() : (entree?.nom ?? "") };
}

function ParcoursProviders({
  etat,
  porteVers,
  confirmer,
  source: sourceDonnee,
}: {
  etat: EtatPartage;
  porteVers: PorteVers;
  confirmer: (message: string) => void;
  source?: SourceProviders;
}) {
  const source = sourceProvidersDe(etat, sourceDonnee);
  const [pas, setPas] = useState(1);
  const [nom, setNom] = useState<string | null>(null);
  const [cle, setCle] = useState("");
  const [adresse, setAdresse] = useState("");
  const geste = useGeste();
  const { entree, autre, sansCle, titre } = parcoursVu(nom, adresse);
  async function finir() {
    if (!entree) return;
    const ajout = await source.ajouterDuParcours(entree, cle, adresse);
    confirmer(ajout.note);
  }

  return (
    <div className="max-w-[760px]">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <PasParcours pas={pas} sansCle={sansCle} />
        <Button variant="ghost" size="sm" onClick={() => porteVers("providers:upload").porte()}>
          <Plus aria-hidden="true" className="size-3.5" />
          Add provider or service
        </Button>
      </div>
      {pas === 1 && (
        <ChoixParcours
          surChoix={(valeur) => {
            setNom(valeur);
            setCle("");
            setPas(2);
          }}
        />
      )}
      {pas === 2 && entree && (
        <CleParcours
          entree={entree}
          autre={autre}
          cle={cle}
          adresse={adresse}
          sansCle={sansCle}
          enCours={geste.enCours}
          surCle={setCle}
          surAdresse={setAdresse}
          surRetour={() => setPas(1)}
          surSuite={() => (sansCle ? setPas(3) : geste.lancer(() => setPas(3)))}
        />
      )}
      {pas === 3 && entree && (
        <TestParcours entree={entree} titre={titre} sansCle={sansCle} surTerminer={() => geste.lancer(finir)} />
      )}
    </div>
  );
}

// ── Les clés ─────────────────────────────────────────────────────────────────────

/** Le geste d'une clé : « Tester » ou « Vérifier » — inactif quand le moteur ne répond pas
 *  (la clé reste lisible, son test attend le moteur). */
function BoutonTest({
  verbe,
  enCours,
  desactive,
  surTest,
}: {
  verbe: string;
  enCours: boolean;
  desactive?: boolean;
  surTest: () => void;
}) {
  return (
    <Button variant="outline" size="sm" disabled={enCours || desactive === true} onClick={surTest}>
      {enCours ? (verbe === "Test" ? "Test…" : "Checking…") : verbe}
    </Button>
  );
}

/** Une clé : sa vue masquée, son étiquette, son état en mots — puis « Tester » ou
 *  « Vérifier », et son retrait (sauf une clé du moteur : elle ne se retire pas). */
function LigneCle({
  cle,
  enCours,
  verbe,
  inerte,
  surTest,
  surRetrait,
}: {
  cle: CleFournisseur;
  enCours: boolean;
  /** « Tester » pour un fournisseur, « Vérifier » pour un service ; rien pour une clé du moteur. */
  verbe: string | null;
  /** Le moteur ne répond pas : le test et le retrait attendent. */
  inerte: boolean;
  surTest: () => void;
  surRetrait?: () => void;
}) {
  // En étroit, l'état passe dessous AVEC ses gestes (la ligne s'enroule) : rien ne sort de l'écran.
  return (
    <li className={`${CORPS_LIGNE} ${FILET_LIGNE} flex-wrap`}>
      {/* La vue masquée et l'étiquette forment un bloc qui se resserre avant de s'enrouler. */}
      <span className="flex min-w-0 basis-[312px] gap-3">
        <code className="w-[150px] flex-none truncate font-mono text-[12.5px] text-muted-foreground">
          {cle.masquee}
        </code>
        <span className="min-w-0 truncate">{cle.etiquette}</span>
      </span>
      <span className={`min-w-[120px] flex-1 truncate text-[12.5px] ${COULEUR_CLE[cle.etat]}`}>{cle.mots}</span>
      {verbe && <BoutonTest verbe={verbe} enCours={enCours} desactive={inerte} surTest={surTest} />}
      {surRetrait && (
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Remove key "${cle.etiquette}"`}
          disabled={inerte}
          onClick={surRetrait}
        >
          <X />
        </Button>
      )}
    </li>
  );
}

/** La ligne d'ajout, toujours visible : le geste ne paraît qu'avec une clé saisie, et
 *  reste sans effet en dessous de huit caractères (le refus du service). La clé saisie
 *  ne vit que dans ce champ : il ne garde que la vue masquée. */
/** L'étiquette d'une nouvelle clé : son champ — « Replace » (une clé du moteur) n'y touche pas. */
function EtiquetteNouvelleCle({
  remplace,
  etiquette,
  surEtiquette,
}: {
  remplace: boolean;
  etiquette: string;
  surEtiquette: (valeur: string) => void;
}) {
  if (remplace) return <span className="w-[150px] flex-none text-[12.5px] text-muted-foreground">New key</span>;
  return (
    <Input
      aria-label="Key label"
      placeholder="Label (e.g. Personal)"
      value={etiquette}
      onChange={(e) => surEtiquette(e.target.value)}
      className="h-8 w-[150px] flex-none"
    />
  );
}

function LigneAjoutCle({
  libelle,
  remplace = false,
  inerte,
  surAjout,
}: {
  libelle: string;
  /** Une clé du moteur : la ligne demande la nouvelle clé, son étiquette ne change pas. */
  remplace?: boolean;
  /** Le moteur ne répond pas : l'ajout attend. */
  inerte: boolean;
  /** Reçoit l'étiquette et la clé saisie : la source décide ce qu'elle en garde — la démonstration,
   *  sa vue masquée seule ; l'application la confie au moteur. */
  surAjout: (etiquette: string, secret: string) => void;
}) {
  const [etiquette, setEtiquette] = useState("");
  const [secret, setSecret] = useState("");
  const valide = secret.trim().length >= 8;
  const prete = valide && !inerte;

  function ajouter() {
    if (!prete) return;
    surAjout(etiquette.trim() || "Key", secret.trim());
    setEtiquette("");
    setSecret("");
  }

  return (
    <>
      <li className={`${CORPS_LIGNE} ${FILET_LIGNE} flex-wrap`}>
        <EtiquetteNouvelleCle remplace={remplace} etiquette={etiquette} surEtiquette={setEtiquette} />
        <Input
          type="password"
          autoComplete="new-password"
          spellCheck={false}
          aria-label="Key value"
          placeholder="Key (sk-…)"
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") ajouter();
          }}
          className="h-8 min-w-[140px] flex-1 font-mono text-[12.5px]"
        />
        {secret.trim() !== "" && (
          <Button variant="primary" size="sm" disabled={!prete} onClick={ajouter}>
            {libelle}
          </Button>
        )}
      </li>
      {secret.trim() !== "" && !valide && (
        <li className="-mx-2 px-2 text-[12.5px] text-muted-foreground">At least 8 characters.</li>
      )}
    </>
  );
}

/** Le porte-clés d'un objet, sur place : une ligne par clé, le test exécuté par le
 *  service, le retrait demandé sur sa ligne, et la ligne d'ajout — les gestes de la source. */
function BlocCles({
  objet,
  verbe,
  remplace = false,
  etat,
  confirmer,
  source: sourceDonnee,
}: {
  objet: FournisseurDonnees | ServiceDonnees;
  verbe: string | null;
  /** Une clé du moteur : le geste la remplace, il ne l'ajoute pas. */
  remplace?: boolean;
} & OutilsFiche) {
  const source = sourceProvidersDe(etat, sourceDonnee);
  const cles = source.cles(objet);
  const inerte = testsInactifs(etat);
  const [enCours, setEnCours] = useState<string | null>(null);
  const [aRetirer, setARetirer] = useState<string | null>(null);

  function tester(cle: CleFournisseur) {
    setEnCours(cle.id);
    window.setTimeout(async () => {
      dire(confirmer, await source.testerCle(objet, cle));
      setEnCours(null);
    }, DELAI_GESTE);
  }

  function ajouter(etiquette: string, secret: string) {
    const existante = remplace ? cles[0] : undefined;
    if (existante) {
      dire(confirmer, source.remplacerCle(objet, existante, secret));
      return;
    }
    dire(confirmer, source.ajouterCle(objet, etiquette, secret));
  }

  return (
    <ul>
      {cles.map((cle) =>
        aRetirer === cle.id ? (
          <li key={cle.id} className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
            <Confirmation
              message={`Delete key "${cle.etiquette}"? This can't be undone.`}
              libelle="Delete"
              surAnnulation={() => setARetirer(null)}
              surConfirmation={() => {
                setARetirer(null);
                dire(confirmer, source.retirerCle(objet, cle));
              }}
            />
          </li>
        ) : (
          <LigneCle
            key={cle.id}
            cle={cle}
            enCours={enCours === cle.id}
            verbe={verbe}
            inerte={inerte}
            surTest={() => tester(cle)}
            surRetrait={verbe ? () => setARetirer(cle.id) : undefined}
          />
        )
      )}
      <LigneAjoutCle libelle={remplace ? "Replace" : "Add"} remplace={remplace} inerte={inerte} surAjout={ajouter} />
    </ul>
  );
}

// ── La fiche d'un fournisseur de modèles ────────────────────────────────────────

/** L'adresse, sur place : le champ montre l'adresse en cours ; « Enregistrer » et
 *  « Annuler » paraissent avec une modification, le retour à l'adresse par défaut
 *  avec une adresse enregistrée. */
/** Les gestes de l'adresse : « Cancel » et « Save » pendant la saisie, « Restore default
 *  address » au repos quand une adresse personnelle est enregistrée. */
function GestesAdresse({
  modifie,
  enregistree,
  refusee,
  inerte,
  surAnnulation,
  surEnregistrement,
  surParDefaut,
}: {
  modifie: boolean;
  enregistree: string;
  refusee: boolean;
  inerte: boolean;
  surAnnulation: () => void;
  surEnregistrement: () => void;
  surParDefaut: () => void;
}) {
  if (modifie) {
    return (
      <>
        <Button variant="outline" size="sm" onClick={surAnnulation}>
          Cancel
        </Button>
        <Button variant="primary" size="sm" disabled={refusee || inerte} onClick={surEnregistrement}>
          Save
        </Button>
      </>
    );
  }
  if (enregistree === "") return null;
  return (
    <Button variant="outline" size="sm" disabled={inerte} onClick={surParDefaut}>
      Restore default address
    </Button>
  );
}

function AdresseFournisseur({ objet, ...outils }: { objet: FournisseurDonnees } & OutilsFiche) {
  const { etat, confirmer } = outils;
  const source = sourceProvidersDe(etat, outils.source);
  const { enregistree, brouillon } = source.adresse(objet);
  const enCours = enregistree || objet.adresseDefaut;
  const modifie = brouillon !== enCours;
  const inerte = testsInactifs(etat);
  const refusee = brouillon.trim() !== "" && !adresseValide(brouillon.trim());

  return (
    <Section libelle="Address">
      <div className="flex min-h-9 flex-wrap items-center gap-2.5">
        <Input
          value={brouillon}
          spellCheck={false}
          aria-label="Address"
          placeholder={objet.adresseDefaut || "https://…"}
          onChange={(e) => source.poserBrouillonAdresse(objet, e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && modifie && !refusee && !inerte) dire(confirmer, source.enregistrerAdresse(objet, brouillon.trim()));
          }}
          className="h-9 w-[400px] max-w-full font-mono text-[12.5px]"
        />
        <GestesAdresse
          modifie={modifie}
          enregistree={enregistree}
          refusee={refusee}
          inerte={inerte}
          surAnnulation={() => source.poserBrouillonAdresse(objet, enCours)}
          surEnregistrement={() => dire(confirmer, source.enregistrerAdresse(objet, brouillon.trim()))}
          surParDefaut={() => dire(confirmer, source.remettreAdresse(objet))}
        />
      </div>
      {refusee && (
        <p className="mt-1.5 text-[12.5px] text-muted-foreground">
          https required (http on this machine only).
        </p>
      )}
    </Section>
  );
}

/** Ce que le moteur sert vraiment avec ce fournisseur — zéro modèle se dit, avec sa cause.
 *  Un serveur local n'a pas de clé : ses modèles servis se lisent tels quels. */
function sertModeles(objet: FournisseurDonnees, cles: CleFournisseur[]): boolean {
  return objet.sansCle === true || cles.some((cle) => cle.etat === "ok");
}

function Modeles({
  objet,
  servies,
  refusee,
}: {
  objet: FournisseurDonnees;
  servies: boolean;
  refusee: boolean;
}) {
  const n = nombreModelesDe(objet);
  if (!servies || n === 0) {
    const mots = objet.sansCle
      ? "No models yet."
      : refusee
        ? "No models — key rejected."
        : "No models yet — add a key, then test it.";
    return (
      <Section libelle="Models">
        <p className={`text-[12.5px] leading-relaxed ${refusee ? COULEUR_EXCEPTION.erreur : "text-muted-foreground"}`}>
          {mots}
        </p>
      </Section>
    );
  }
  return (
    <Section libelle="Models">
      <p className="text-sm">
        {pluriel(n, "model")} served by Hermes
      </p>
      {objet.modeles.length > 0 && (
        <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
          {objet.modeles.slice(0, 5).join(" · ")}
          {n > 5 ? ` · and ${n - 5} more` : ""}
        </p>
      )}
    </Section>
  );
}

/** Retirer un objet de la liste : demandé sur place, jamais une boîte. */
function Retrait({
  nom,
  suite,
  inerte,
  surConfirmation,
}: {
  nom: string;
  /** Ce qui part avec lui : « et ses 3 clés ». */
  suite: string;
  /** Le moteur ne répond pas : le retrait attend. */
  inerte: boolean;
  surConfirmation: () => void;
}) {
  const [demande, setDemande] = useState(false);
  return (
    <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-border pt-5">
      {demande ? (
        <Confirmation
          message={`Remove ${nom}${suite}? This can't be undone.`}
          libelle="Remove"
          surAnnulation={() => setDemande(false)}
          surConfirmation={surConfirmation}
        />
      ) : (
        <Button variant="outline" disabled={inerte} onClick={() => setDemande(true)}>
          Remove {nom}…
        </Button>
      )}
    </div>
  );
}

/** « Clé » ou « Clés », selon le porte-clés. */
const libelleCles = (n: number) => (n > 1 ? "Keys" : "Key");

/** L'objet quitte la grille, la fiche se referme sur elle — et la note vient après,
 *  sinon le retour l'efface. Le geste est celui de la source. */
function retirer(source: SourceProviders, objet: ObjetDonnees, fermer: () => void, confirmer: (message: string) => void) {
  fermer();
  dire(confirmer, source.retirerObjet(objet));
}

/** La fiche d'un fournisseur de modèles : ses clés, son adresse, l'ordre de ses clés,
 *  ses modèles — et son retrait. Une clé du moteur se remplace, elle ne se retire pas. */
function FicheFournisseur({ objet, etat, confirmer, fermer, source: sourceDonnee }: { objet: FournisseurDonnees } & OutilsFiche & { fermer: () => void }) {
  const source = sourceProvidersDe(etat, sourceDonnee);
  const cles = objet.sansCle ? [] : source.cles(objet);
  const inerte = testsInactifs(etat);
  const servies = sertModeles(objet, cles);
  const refusee = !servies && cles.some((cle) => cle.etat === "erreur" || cle.etat === "epuisee");

  return (
    <div>
      {!objet.sansCle && (
        <Section libelle={libelleCles(cles.length)}>
          <BlocCles objet={objet} verbe={objet.moteur ? null : "Test"} remplace={objet.moteur} etat={etat} confirmer={confirmer} source={source} />
        </Section>
      )}
      {objet.moteur ? null : <AdresseFournisseur objet={objet} etat={etat} confirmer={confirmer} source={source} />}
      {!objet.moteur && !objet.sansCle && cles.length > 1 && (
        <Section libelle="Key usage order">
          <ToggleGroup
            type="single"
            size="sm"
            disabled={inerte}
            value={source.strategie(objet)}
            onValueChange={(valeur) => {
              if (!valeur) return;
              const note = source.changerStrategie(objet, valeur as Strategie);
              if (note !== undefined) dire(confirmer, note);
            }}
            aria-label="Key usage order"
          >
            {STRATEGIES.map((strategie) => (
              <ToggleGroupItem key={strategie.cle} value={strategie.cle}>
                {strategie.nom}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </Section>
      )}
      <Modeles objet={objet} servies={servies} refusee={refusee} />
      {objet.moteur ? (
        <p className="mt-6 border-t border-border pt-5 text-[12.5px] leading-relaxed text-muted-foreground">
          This key lives in the engine: it can be replaced here, but not removed.
        </p>
      ) : (
        <Retrait
          nom={objet.nom}
          suite={cles.length > 0 ? ` and its ${pluriel(cles.length, "key")}` : ""}
          inerte={inerte}
          surConfirmation={() => retirer(source, objet, fermer, confirmer)}
        />
      )}
    </div>
  );
}

/** La fiche d'un service : ce qu'il sert, sa clé — « Vérifier » — et son retrait. */
function FicheService({ objet, etat, confirmer, fermer, source: sourceDonnee }: { objet: ServiceDonnees } & OutilsFiche & { fermer: () => void }) {
  const source = sourceProvidersDe(etat, sourceDonnee);
  const cles = source.cles(objet);
  const inerte = testsInactifs(etat);
  return (
    <div>
      <Section libelle={libelleCles(cles.length)}>
        <BlocCles objet={objet} verbe="Check" etat={etat} confirmer={confirmer} source={source} />
      </Section>
      <Retrait
        nom={objet.nom}
        suite={cles.length > 0 ? ` and its ${pluriel(cles.length, "key")}` : ""}
        inerte={inerte}
        surConfirmation={() => retirer(source, objet, fermer, confirmer)}
      />
    </div>
  );
}

// ── Les chats du web ─────────────────────────────────────────────────────────────

const LIGNES_PILOTES = [
  { cle: "port", nom: "Debug port", placement: "" },
  { cle: "plafond", nom: "Generation cap (s)", placement: "" },
  { cle: "veilleur", nom: "Watchdog (minutes of inactivity)", placement: "" },
  { cle: "dossier", nom: "Files mode output folder", placement: "default: the service's db/webchat-out" },
  { cle: "chemin", nom: "Browser path", placement: "default: auto-detected" },
] as const;

/** Les pilotes du navigateur, sur place : « Enregistrer » et « Annuler » ne paraissent
 *  qu'avec une modification ; le brouillon vit dans l'état de la page. */
function PilotesDuNavigateur({ ...outils }: OutilsFiche) {
  const { etat, confirmer } = outils;
  const source = sourceProvidersDe(etat, outils.source);
  const enregistres = source.pilotes();
  const brouillon = source.brouillonPilotes();
  const valeurs = { ...enregistres, ...brouillon };
  const modifie = (Object.keys(brouillon) as (keyof Pilotes)[]).some(
    (cle) => brouillon[cle] !== enregistres[cle]
  );
  return (
    <Section libelle="Browser controls">
      <ul>
        {LIGNES_PILOTES.map(({ cle, nom, placement }) => (
          <Ligne key={cle} nom={nom}>
            <Input
              value={valeurs[cle]}
              placeholder={placement}
              aria-label={nom}
              spellCheck={false}
              onChange={(e) => source.poserBrouillonPilotes({ ...brouillon, [cle]: e.target.value })}
              className={`h-8 w-[340px] ${cle === "dossier" || cle === "chemin" ? "font-mono" : "tabular-nums"} text-[12.5px]`}
            />
          </Ligne>
        ))}
      </ul>
      {modifie && (
        <div className="mt-2 flex justify-end gap-2.5">
          <Button variant="outline" size="sm" onClick={() => source.annulerPilotes()}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={testsInactifs(etat)}
            onClick={() => dire(confirmer, source.enregistrerPilotes(valeurs as Pilotes))}
          >
            Save
          </Button>
        </div>
      )}
    </Section>
  );
}

/** La fiche du navigateur de pilotage : son état, l'ouvrir ou le fermer, ses pilotes.
 *  Tous les chats du web le partagent : c'est sa seule maison. */
function FicheNavigateur({ ...outils }: OutilsFiche) {
  const { etat, confirmer } = outils;
  const source = sourceProvidersDe(etat, outils.source);
  const geste = useGeste();
  const navigateur = source.navigateur();
  return (
    <div>
      <div className="mt-5 flex min-h-8 flex-wrap items-center gap-2.5">
        {navigateur.ouvert ? (
          <>
            <span className="text-[12.5px]">Active · {navigateur.port}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => dire(confirmer, source.fermerNavigateur())}
            >
              Close
            </Button>
          </>
        ) : (
          <Button
            variant="primary"
            size="sm"
            disabled={geste.enCours}
            onClick={() => geste.lancer(() => dire(confirmer, source.ouvrirNavigateur()))}
          >
            {geste.enCours ? "Opening…" : "Open the browser"}
          </Button>
        )}
      </div>
      <PilotesDuNavigateur {...outils} />
    </div>
  );
}

/** La fiche d'un chat du web : son état, l'ouvrir dans le navigateur de pilotage — on
 *  s'y connecte une fois, à la main. */
function FicheChat({ objet, ...outils }: { objet: ChatDonnees } & OutilsFiche) {
  const { etat, confirmer } = outils;
  const source = sourceProvidersDe(etat, outils.source);
  const geste = useGeste();
  const estPret = source.chatPret(objet);
  const navigateur = source.navigateur();
  return (
    <div>
      <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-sm">
        <dt className="text-muted-foreground">Status</dt>
        <dd className={estPret ? "" : COULEUR_EXCEPTION.action}>{estPret ? "Ready" : "Connection needed"}</dd>
        <dt className="text-muted-foreground">Automation browser</dt>
        <dd className="text-muted-foreground">
          {navigateur.ouvert ? `Active · ${navigateur.port}` : "Stopped"}
        </dd>
      </dl>
      <div className="mt-5">
        <Button
          variant={estPret ? "outline" : "primary"}
          size="sm"
          disabled={geste.enCours}
          onClick={() => geste.lancer(() => dire(confirmer, source.ouvrirChat(objet)))}
        >
          {geste.enCours ? "Opening…" : `Open ${objet.nom}`}
        </Button>
      </div>
      <p className="mt-6 border-t border-border pt-5 text-[12.5px] leading-relaxed text-muted-foreground">
        You sign in once, by hand — nothing is typed or stored by the interface.
      </p>
    </div>
  );
}

// ── Les modèles de cette machine, les comptes ────────────────────────────────────

/** Un modèle du catalogue local : Télécharger, puis Utiliser — un seul en usage. */
/** Un modèle du catalogue local, pas encore téléchargé : « Download » attend le moteur. */
function LigneModeleATelecharger({ nom, bloque, surTelechargement }: { nom: string; bloque: boolean; surTelechargement: () => void }) {
  return (
    <Ligne nom={nom}>
      <Button variant="outline" size="sm" disabled={bloque} onClick={surTelechargement}>
        {bloque ? "Downloading…" : "Download"}
      </Button>
    </Ligne>
  );
}

function LigneModele({ nom, ...outils }: { nom: string } & OutilsFiche) {
  const { etat, confirmer } = outils;
  const source = sourceProvidersDe(etat, outils.source);
  const geste = useGeste();
  const inerte = testsInactifs(etat);
  const locaux = source.modelesLocaux();
  if (!locaux) return null;
  if (locaux.utilise === nom) {
    return (
      <Ligne nom={nom}>
        <span className="text-[12.5px]">Used by new conversations</span>
      </Ligne>
    );
  }
  if (!locaux.telecharges.includes(nom)) {
    return (
      <LigneModeleATelecharger
        nom={nom}
        bloque={geste.enCours || inerte}
        surTelechargement={() => geste.lancer(() => dire(confirmer, source.telechargerModele(nom)))}
      />
    );
  }
  return (
    <Ligne nom={nom}>
      <span className="text-[12.5px] text-muted-foreground">Downloaded</span>
      <Button
        variant="outline"
        size="sm"
        disabled={inerte}
        onClick={() => dire(confirmer, source.utiliserModele(nom))}
      >
        Use
      </Button>
    </Ligne>
  );
}

/** « Models on this machine » : le moteur local de Hermes et ses modèles. Les serveurs
 *  locaux (Ollama, LM Studio) sont des fournisseurs sans clé — chacun sa carte dans la
 *  grille, ajouté par « Upload » comme tout fournisseur (§58). */
function FicheModelesLocaux({ ...outils }: OutilsFiche) {
  const { etat, confirmer } = outils;
  const source = sourceProvidersDe(etat, outils.source);
  const geste = useGeste();
  const inerte = testsInactifs(etat);
  const locaux = source.modelesLocaux();
  if (!locaux) return null;
  const moteur = locaux.moteur;

  return (
    <div>
      <Section libelle="Local model engine (llama.cpp)">
        <div className="flex min-h-8 flex-wrap items-center gap-2.5">
          {moteur === "installe" ? (
            <span className="text-[12.5px]">Installed</span>
          ) : (
            <Button
              variant="primary"
              size="sm"
              disabled={geste.enCours || inerte}
              onClick={() => geste.lancer(() => dire(confirmer, source.installerMoteurLocal()))}
            >
              {geste.enCours ? "Installing…" : "Install"}
            </Button>
          )}
        </div>
        <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
          Hermes downloads the official engine for your machine — a few hundred MB — checks it and keeps it up to date.
        </p>
      </Section>

      {moteur === "installe" && (
        <Section libelle="Models">
          <ul>
            {MODELES_LOCAUX.map((nom) => (
              <LigneModele key={nom} nom={nom} {...outils} />
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}


/** Une ligne de compte connecté : son libellé, son état, « Reconnecter » et « Retirer » —
 *  le retrait se demande sur la ligne, jamais dans une boîte. */
/** Les gestes d'un compte : « Remove » toujours, « Reconnect » sauf en attente — la fiche la
 *  relance par la fenêtre d'autorisation. Un geste, une place. */
function GestesCompte({
  compte,
  enCours,
  inerte,
  surReconnexion,
  surRetrait,
}: {
  compte: Compte;
  enCours: boolean;
  inerte: boolean;
  surReconnexion: () => void;
  surRetrait: () => void;
}) {
  const bloque = enCours || inerte;
  return (
    <>
      {compte.etat !== "en-attente" && (
        <Button variant="outline" size="sm" disabled={bloque} onClick={surReconnexion}>
          Reconnect
        </Button>
      )}
      <Button variant="outline" size="sm" disabled={bloque} onClick={surRetrait}>
        Remove
      </Button>
    </>
  );
}

function LigneCompte({ compte, ...outils }: { compte: Compte } & OutilsFiche) {
  const { etat, confirmer } = outils;
  const source = sourceProvidersDe(etat, outils.source);
  const [demande, setDemande] = useState(false);
  const geste = useGeste();
  const inerte = testsInactifs(etat);
  const vue = MOTS_ETAT[compte.etat];

  function retirer() {
    setDemande(false);
    dire(confirmer, source.retirerCompte(compte));
  }

  function reconnecter() {
    geste.lancer(() => dire(confirmer, source.reconnecterCompte(compte)));
  }

  // La question se demande SEULE sur sa ligne, comme le retrait d'une clé : à côté du
  // libellé, elle se serrait à un mot par ligne en étroit (375 px).
  if (demande) {
    return (
      <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
        <Confirmation
          message={`Remove account "${compte.libelle}"?`}
          libelle="Remove"
          surAnnulation={() => setDemande(false)}
          surConfirmation={retirer}
        />
      </li>
    );
  }
  return (
    <Ligne nom={compte.libelle} enroule>
      <span
        className={`shrink-0 text-[12.5px] ${vue.exception ? COULEUR_EXCEPTION[vue.exception] : "text-muted-foreground"}`}
      >
        {vue.mots}
      </span>
      <GestesCompte
        compte={compte}
        enCours={geste.enCours}
        inerte={inerte}
        surReconnexion={reconnecter}
        surRetrait={() => setDemande(true)}
      />
    </Ligne>
  );
}

/** La fiche d'un service du catalogue « Comptes » : ce qu'il fait (au-dessus), sa
 *  catégorie, son état, ses comptes — et « Connect » tant qu'il n'a aucun compte. La
 *  validation se fait dans la fenêtre du service, jamais ici : un compte en attente y
 *  retourne par « Open the authorization window » (§58). */
/** La section « Connection » : tant que le service n'a aucun compte, « Connect » ; quand un
 *  compte attend, la fenêtre d'autorisation qui le fait approuver. Au repos (compte actif ou
 *  à reconnecter), elle ne se montre pas : le geste vit sur la ligne du compte (§58). */
function SectionConnexion({
  sansCompte,
  attente,
  enCours,
  inerte,
  surConnexion,
  surFenetre,
}: {
  sansCompte: boolean;
  attente: boolean;
  enCours: boolean;
  inerte: boolean;
  surConnexion: () => void;
  surFenetre: () => void;
}) {
  if (!sansCompte && !attente) return null;
  return (
    <Section libelle="Connection">
      {sansCompte ? (
        <>
          <p className="text-sm text-muted-foreground">This service isn't connected.</p>
          <Button variant="primary" size="sm" className="mt-3" disabled={enCours || inerte} onClick={surConnexion}>
            {enCours ? "Opening…" : "Connect"}
          </Button>
        </>
      ) : (
        <>
          <p className="text-sm text-hermes-strong">Approve the access in the service's window.</p>
          <Button variant="outline" size="sm" className="mt-3" disabled={inerte} onClick={surFenetre}>
            Open the authorization window
          </Button>
        </>
      )}
    </Section>
  );
}

function FicheConnecteur({ objet, ...outils }: { objet: ConnecteurDonnees } & OutilsFiche) {
  const { etat, confirmer } = outils;
  const source = sourceProvidersDe(etat, outils.source);
  const geste = useGeste();
  const inerte = testsInactifs(etat);
  const siens = source.comptes().filter((compte) => compte.slug === objet.slug);
  const vue = etatDe(objet, etat);
  const attente = siens.some((compte) => compte.etat === "en-attente");

  function connecter() {
    geste.lancer(() => dire(confirmer, source.connecterCompte(objet)));
  }

  return (
    <>
      <Section libelle="Service">
        <ul>
          <Ligne nom="Category">
            <span className="text-muted-foreground">{CATEGORIES[objet.categorie] ?? "Other"}</span>
          </Ligne>
          <Ligne nom="Status">
            <span className={vue.exception ? COULEUR_EXCEPTION[vue.exception] : "text-muted-foreground"}>
              {vue.mots || "Not connected"}
            </span>
          </Ligne>
        </ul>
      </Section>
      {siens.length > 0 && (
        <Section libelle={siens.length > 1 ? `Accounts (${siens.length})` : "Account"}>
          <ul>
            {siens.map((compte) => (
              <LigneCompte key={compte.id ?? compte.libelle} compte={compte} {...outils} />
            ))}
          </ul>
        </Section>
      )}
      <SectionConnexion
        sansCompte={siens.length === 0}
        attente={attente}
        enCours={geste.enCours}
        inerte={inerte}
        surConnexion={connecter}
        surFenetre={() => dire(confirmer, source.ouvrirFenetreAutorisation(objet))}
      />
    </>
  );
}

/** La fiche d'un objet de Providers : son titre est son nom ; son contenu se dessine
 *  depuis sa sorte — et depuis ce que l'état de la page retient de ses gestes. */
export function ficheProviders(
  id: string,
  etat: EtatPartage,
  confirmer: (message: string) => void,
  fermer: () => void,
  source?: SourceProviders
): { titre: string; corps: ReactNode } | null {
  const objet = objetsProviders(etat).find((o) => o.donnees.id === id)?.donnees;
  if (!objet) return null;
  return {
    titre: objet.nom,
    corps: (
      <div className="max-w-[760px]">
        {objet.resume && <p className="text-sm leading-relaxed text-muted-foreground">{objet.resume}</p>}
        <FicheObjet objet={objet} etat={etat} confirmer={confirmer} fermer={fermer} source={source} />
      </div>
    ),
  };
}
function FicheObjet({ objet, ...outils }: { objet: ObjetDonnees } & OutilsFiche & { fermer: () => void }) {
  const { etat, confirmer, fermer } = outils;
  switch (objet.sorte) {
    case "fournisseur":
      return <FicheFournisseur objet={objet} etat={etat} confirmer={confirmer} fermer={fermer} source={outils.source} />;
    case "service":
      return <FicheService objet={objet} etat={etat} confirmer={confirmer} fermer={fermer} source={outils.source} />;
    case "chat":
      return objet.navigateur ? (
        <FicheNavigateur etat={etat} confirmer={confirmer} source={outils.source} />
      ) : (
        <FicheChat objet={objet} etat={etat} confirmer={confirmer} source={outils.source} />
      );
    case "connecteur":
      return <FicheConnecteur objet={objet} etat={etat} confirmer={confirmer} source={outils.source} />;
    default:
      return <FicheModelesLocaux etat={etat} confirmer={confirmer} source={outils.source} />;
  }
}

// ── Upload ───────────────────────────────────────────────────────────────────────

type Sorte = "fournisseur" | "service";

/** Le pied d'un formulaire d'ajout : LE geste de l'écran, un seul bouton plein. */
function PiedAjout({ bloque, surAjout }: { bloque: boolean; surAjout: () => void }) {
  return (
    <div className="mt-4 flex justify-end">
      <Button variant="primary" size="sm" disabled={bloque} onClick={surAjout}>
        Add
      </Button>
    </div>
  );
}

/** Ce qu'il faut savoir avant d'ajouter : un doublon, une adresse sans https. */
/** Le nom est-il déjà celui d'un fournisseur ou d'un service de la liste ? Les 61 services du
 *  catalogue « Comptes » ne comptent pas : un fournisseur peut porter le même nom qu'un service
 *  en ligne. Pendant le parcours de premier démarrage, l'échantillon reste derrière l'état
 *  « vide » : seuls les objets ajoutés comptent. */
function dejaListe(etat: EtatPartage, nom: string): boolean {
  const ajoutes = lueListe(etat, K.ajouts);
  const parcours = estParcours(etatEcran(etat));
  return objetsProviders(etat).some(
    (o) =>
      !estConnecteur(o) &&
      (!parcours || ajoutes.includes(o.donnees.id)) &&
      o.donnees.nom.toLowerCase() === nom.toLowerCase()
  );
}

function avisAjout(etat: EtatPartage, nom: string, adresse: string | null) {
  return {
    dejaLa: nom !== "" && dejaListe(etat, nom),
    adresseValide: adresse === null || adresseValide(adresse.trim()),
  };
}

/** Le choix par défaut de « Upload » : le premier fournisseur du catalogue qui n'est pas
 *  déjà dans la liste — sinon « Autre ». Un formulaire s'ouvre sur un état valide : le refus
 *  (« … est déjà dans la liste. ») ne paraît qu'après un choix de l'utilisatrice. */
function premierAbsent(etat: EtatPartage): { nom: string; adresse: string } {
  const absent = CATALOGUE.find((c) => !avisAjout(etat, c.nom, null).dejaLa);
  return absent ?? { nom: AUTRE, adresse: "" };
}

/** Un champ d'ajout sous son nom de ligne ; son refus se dit dessous. */
function ChampAAjouter({
  nom,
  valeur,
  placement,
  mono = false,
  refuse,
  surChangement,
  surValidation,
}: {
  nom: string;
  valeur: string;
  placement: string;
  mono?: boolean;
  /** Le refus en mots, quand il y en a un. */
  refuse: string | null;
  surChangement: (valeur: string) => void;
  /** Entrée valide. */
  surValidation: () => void;
}) {
  return (
    <>
      <Ligne nom={nom}>
        <Input
          value={valeur}
          spellCheck={false}
          aria-label={nom}
          placeholder={placement}
          onChange={(e) => surChangement(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") surValidation();
          }}
          className={`h-8 w-[340px] text-[12.5px] ${mono ? "font-mono" : ""}`}
        />
      </Ligne>
      {refuse && <li className="-mx-2 px-2 text-[12.5px] text-muted-foreground">{refuse}</li>}
    </>
  );
}

/** Le fournisseur : ceux du catalogue, ou « Autre — adresse personnalisée ». */
function ChoixFournisseur({ valeur, surChoix }: { valeur: string; surChoix: (valeur: string) => void }) {
  return (
    <Ligne nom="Provider">
      <Select value={valeur} onValueChange={surChoix}>
        <SelectTrigger aria-label="Provider" className="h-8 w-[340px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Known providers</SelectLabel>
            {CATALOGUE.map((c) => (
              <SelectItem key={c.nom} value={c.nom}>
                {c.nom}
              </SelectItem>
            ))}
          </SelectGroup>
          <SelectSeparator />
          <SelectItem value={AUTRE}>Other — custom address</SelectItem>
        </SelectContent>
      </Select>
    </Ligne>
  );
}

/** La forme d'un fournisseur ajouté par « Upload » : celle du catalogue, ou — apporté par son
 *  adresse — la sienne. Une adresse de cette machine fait un serveur local : sans clé, ses
 *  modèles lus dès l'ajout (§58). */
function formeAjoutee(entree: EntreeCatalogue | undefined, adresse: string) {
  const serveurLocal = entree?.sansCle === true || (!entree && estServeurLocal(adresse.trim()));
  return {
    nom: entree?.nom ?? adresse.trim(),
    serveurLocal,
    resume: entree?.accroche ?? (serveurLocal ? "Local server — no key needed." : "Provider added by its address."),
    adresseDefaut: entree?.adresse ?? adresse.trim(),
    testOk: entree?.testOk ?? TEST_ADRESSE,
    modeles: entree?.modeles ?? (serveurLocal ? MODELES_SERVEUR_LOCAL : MODELES_ADRESSE),
    sansCle: serveurLocal || undefined,
  };
}

/** Le geste : la fiche du fournisseur naît et s'ouvre — le geste de la source dit laquelle. */
async function ajouterEtOuvrir(
  source: SourceProviders,
  geste: () => Promise<Ajout> | Ajout,
  ouvrir: (id: string) => void,
  confirmer: (message: string) => void
) {
  const ajout = await geste();
  confirmer(ajout.note);
  if (ajout.fiche) ouvrir(`providers:fiche:${ajout.fiche}`);
}

/** « Ajouter un fournisseur » : un fournisseur connu du catalogue, ou une adresse —
 *  l'adresse est pré-remplie, modifiable (autre surface, proxy, serveur local). */
function AjoutFournisseur({ etat, ouvrir, confirmer, source }: OutilsUpload) {
  const premier = premierAbsent(etat);
  const [choix, setChoix] = useState(premier.nom);
  const [adresse, setAdresse] = useState(premier.adresse);
  const entree = CATALOGUE.find((c) => c.nom === choix);
  const autre = !entree;
  const nom = entree?.nom ?? adresse.trim();
  const { dejaLa, adresseValide } = avisAjout(etat, nom, adresse);
  const bloque = dejaLa || !adresseValide || testsInactifs(etat);

  function choisir(valeur: string) {
    setChoix(valeur);
    setAdresse(CATALOGUE.find((c) => c.nom === valeur)?.adresse ?? "");
  }

  return (
    <>
      <ul>
        <ChoixFournisseur valeur={choix} surChoix={choisir} />
        {entree && (
          <li className="-mx-2 px-2 text-[12.5px] leading-relaxed text-muted-foreground">{entree.accroche}</li>
        )}
        <ChampAAjouter
          nom={autre ? "Provider address" : "Address"}
          valeur={adresse}
          placement="https://…"
          mono
          refuse={
            !dejaLa && adresse.trim() !== "" && !adresseValide
              ? "https required (http on this machine only)."
              : null
          }
          surChangement={setAdresse}
          surValidation={() => {
            if (!bloque) void ajouterEtOuvrir(source, () => source.ajouterFournisseur(entree, adresse), ouvrir, confirmer);
          }}
        />
        {dejaLa && <Refus texte={`${nom} is already in the list.`} />}
      </ul>
      <PiedAjout
        bloque={bloque}
        surAjout={() => void ajouterEtOuvrir(source, () => source.ajouterFournisseur(entree, adresse), ouvrir, confirmer)}
      />
    </>
  );
}

/** « Ajouter un service » : le champ unique « nom ou adresse » du vrai panneau — la
 *  clé s'ajoute ensuite sur la fiche du service. */
function AjoutService({ etat, ouvrir, confirmer, source }: OutilsUpload) {
  const [saisie, setSaisie] = useState("");
  const nom = saisie.trim();
  const dejaLa = avisAjout(etat, nom, null).dejaLa;
  const bloque = nom === "" || dejaLa || testsInactifs(etat);

  function ajouter() {
    void ajouterEtOuvrir(source, () => source.ajouterService(nom), ouvrir, confirmer);
  }

  return (
    <>
      <ul>
        <ChampAAjouter
          nom="Name or address"
          valeur={saisie}
          placement="e.g. tavily"
          refuse={null}
          surChangement={setSaisie}
          surValidation={() => {
            if (!bloque) ajouter();
          }}
        />
        {dejaLa && <Refus texte={`${nom} is already in the list.`} />}
      </ul>
      <PiedAjout bloque={bloque} surAjout={ajouter} />
    </>
  );
}

/** « Upload » : ajouter un fournisseur, ajouter un service — un choix, un formulaire,
 *  un seul « Ajouter ». Le choix suit la pastille de la grille ; après le geste, la
 *  fiche de l'objet ajouté s'ouvre : sa clé se met en place. */
type OutilsUpload = {
  etat: EtatPartage;
  ouvrir: (id: string) => void;
  confirmer: (message: string) => void;
  source: SourceProviders;
};

/** « Upload » : ajouter un fournisseur, ajouter un service — un choix, un formulaire,
 *  un seul « Ajouter ». Le choix suit la pastille de la grille ; après le geste, la
 *  fiche de l'objet ajouté s'ouvre : sa clé se met en place. La source dit la liste et les gestes. */
export function UploadProviders({
  etat,
  ouvrir,
  confirmer,
  source: sourceDonnee,
}: {
  etat: EtatPartage;
  ouvrir: (id: string) => void;
  confirmer: (message: string) => void;
  source?: SourceProviders;
}) {
  const source = sourceProvidersDe(etat, sourceDonnee);
  const [sorte, setSorte] = useState<Sorte>(
    lueChaine(etat, K.afficher, "") === "service" ? "service" : "fournisseur"
  );
  return (
    <div className="max-w-[760px]">
      <ToggleGroup
        type="single"
        size="sm"
        value={sorte}
        onValueChange={(valeur) => valeur && setSorte(valeur as Sorte)}
        aria-label="What to add"
      >
        <ToggleGroupItem value="fournisseur">Provider</ToggleGroupItem>
        <ToggleGroupItem value="service">Service</ToggleGroupItem>
      </ToggleGroup>
      <div className="mt-6">
        {sorte === "fournisseur" ? (
          <AjoutFournisseur etat={etat} ouvrir={ouvrir} confirmer={confirmer} source={source} />
        ) : (
          <AjoutService etat={etat} ouvrir={ouvrir} confirmer={confirmer} source={source} />
        )}
      </div>
    </div>
  );
}

/** La source de la démonstration : les tables de l'aperçu, les gestes écrits dans l'état de la
 *  page — rien ne sort, et la clé saisie n'y laisse que sa vue masquée. */
export function sourceProvidersDApercu(etat: EtatPartage): SourceProviders {
  const pilotes = () => lirePilotes(etat);
  const modelesLocaux = () => ({
    moteur: lueChaine(etat, K.moteurLocal, "absent") as "absent" | "installe",
    telecharges: MODELES_LOCAUX.filter((nom) => lueVrai(etat, K.modeleTelecharge(nom))),
    utilise: lueChaine(etat, K.modeleUtilise, ""),
  });
  return {
    ecran: () => etatEcran(etat),
    objets: () => objetsProviders(etat),
    comptes: () => comptesDe(etat),
    alarme: () => alarmeProviders(etat),
    cles: (objet) => clesDe(objet, etat),
    strategie: (objet) => lueChaine(etat, K.strategie(objet.id), objet.strategie) as Strategie,
    changerStrategie: (objet, strategie) => etat.changer(K.strategie(objet.id), strategie),
    adresse: (objet) => {
      const enregistree = lueChaine(etat, K.adresse(objet.id), "");
      const enCours = enregistree || objet.adresseDefaut;
      return { enregistree, brouillon: lueJson<string>(etat, K.adresseBrouillon(objet.id)) ?? enCours };
    },
    poserBrouillonAdresse: (objet, texte) => ecrireJson(etat, K.adresseBrouillon(objet.id), texte),
    enregistrerAdresse: (objet, valeur) => {
      etat.changer(K.adresse(objet.id), valeur === objet.adresseDefaut ? "" : valeur);
      ecrireJson(etat, K.adresseBrouillon(objet.id), valeur === objet.adresseDefaut ? objet.adresseDefaut : valeur);
      return "Address saved.";
    },
    remettreAdresse: (objet) => {
      etat.changer(K.adresse(objet.id), "");
      ecrireJson(etat, K.adresseBrouillon(objet.id), objet.adresseDefaut);
      return "Default address restored.";
    },
    testerCle: (objet, cle) => {
      const acceptee = cle.etat === "a-tester";
      etat.changer(K.cle(cle.id), JSON.stringify(acceptee ? { ...cle, etat: "ok", mots: objet.testOk, bref: "Accepted" } : cle));
      return acceptee ? `Key "${cle.etiquette}" accepted — ${objet.testOk}.` : `Key "${cle.etiquette}": ${cle.mots}.`;
    },
    ajouterCle: (objet, etiquette, secret) => {
      const id = idNeuf();
      const cle: CleFournisseur = { id, masquee: masquer(secret), etiquette, etat: "a-tester", mots: "untested", bref: "Untested" };
      etat.changer(K.cle(id), JSON.stringify(cle));
      etat.changer(K.clesAjoutees(objet.id), [...lueListe(etat, K.clesAjoutees(objet.id)), id]);
      return `Key "${etiquette}" added — remember to ${objet.sorte === "service" ? "check" : "test"} it.`;
    },
    remplacerCle: (objet, cle, secret) => {
      etat.changer(K.cle(cle.id), JSON.stringify({ ...cle, masquee: masquer(secret) }));
      return "Key replaced in the engine.";
    },
    retirerCle: (_objet, cle) => {
      etat.changer(K.cleRetiree(cle.id), true);
      return `Key "${cle.etiquette}" deleted.`;
    },
    retirerObjet: (objet) => {
      etat.changer(K.retire(objet.id), true);
      const n = clesDe(objet as FournisseurDonnees | ServiceDonnees, etat).length;
      return `${objet.nom} removed${objet.sorte === "connecteur" || objet.sorte === "hub" ? "." : n > 0 ? ` — its ${pluriel(n, "key")} were deleted with it.` : "."}`;
    },
    navigateur: () => ({ ouvert: navigateurOuvert(etat), port: lirePilotes(etat).port }),
    ouvrirNavigateur: () => {
      etat.changer(K.navigateurOuvert, true);
      return "Automation browser opened — profile dedicated to the app.";
    },
    fermerNavigateur: () => {
      etat.changer(K.navigateurOuvert, false);
      return "Automation browser closed.";
    },
    pilotes,
    brouillonPilotes: () => lueJson<Partial<Pilotes>>(etat, K.navigateurBrouillon) ?? {},
    poserBrouillonPilotes: (valeurs) => ecrireJson(etat, K.navigateurBrouillon, valeurs),
    annulerPilotes: () => ecrireJson(etat, K.navigateurBrouillon, {}),
    enregistrerPilotes: (valeurs) => {
      ecrireJson(etat, K.navigateur, valeurs);
      ecrireJson(etat, K.navigateurBrouillon, {});
      return "Browser controls saved.";
    },
    chatPret: (objet) => pret(objet, etat),
    ouvrirChat: (objet) => {
      etat.changer(K.navigateurOuvert, true);
      return pret(objet, etat)
        ? `${objet.nom} opened in the automation browser.`
        : `${objet.nom} opened in the automation browser — sign in from its window.`;
    },
    modelesLocaux,
    installerMoteurLocal: () => {
      etat.changer(K.moteurLocal, "installe");
      return "Engine installed — download a model.";
    },
    telechargerModele: (nom) => {
      etat.changer(K.modeleTelecharge(nom), true);
      return `${nom} downloaded.`;
    },
    utiliserModele: (nom) => {
      etat.changer(K.modeleUtilise, nom);
      return `${nom} used by new conversations.`;
    },
    retirerCompte: (compte) => {
      ecrireJson(etat, K.comptes, comptesDe(etat).filter((c) => !memeCompte(c, compte)));
      return `Account "${compte.libelle}" removed.`;
    },
    reconnecterCompte: (compte) => {
      ecrireJson(
        etat,
        K.comptes,
        comptesDe(etat).map((c) => (memeCompte(c, compte) ? { ...c, etat: "en-attente" as const } : c))
      );
      return `Reconnection of "${compte.libelle}" opened in the browser — approve it in its window.`;
    },
    connecterCompte: (objet) => {
      ecrireJson(etat, K.comptes, [...comptesDe(etat), { slug: objet.slug, libelle: objet.nom, etat: "en-attente" }]);
      return `Connection to ${objet.nom} opened in the browser — approve it in its window.`;
    },
    ouvrirFenetreAutorisation: (objet) => `Authorization window for ${objet.nom} opened.`,
    ajouterDuParcours: (entree, cle, adresse) => {
      const id = idNeuf();
      const forme = formeDuParcours(entree, adresse);
      retirerHomonyme(etat, forme.nom);
      const cleTestee: CleFournisseur[] = forme.sansCle
        ? []
        : [{ id: `${id}-cle`, masquee: masquer(cle), etiquette: "Key", etat: "ok", mots: entree.testOk, bref: "Accepted" }];
      ajouterObjet(etat, {
        id,
        nom: forme.nom,
        resume: forme.resume,
        sorte: "fournisseur",
        famille: forme.sansCle ? "local" : "fournisseur",
        cles: cleTestee,
        strategie: "fill_first",
        adresseDefaut: forme.adresseDefaut,
        testOk: entree.testOk,
        modeles: forme.modeles,
        sansCle: forme.sansCle,
      });
      etat.changer(cleEtatApercu, "normal");
      return {
        fiche: null,
        note: forme.sansCle ? `${forme.nom} added — no key needed.` : `${forme.nom} added — key tested: ${entree.testOk}.`,
      };
    },
    ajouterFournisseur: (entree, adresse) => {
      const id = idNeuf();
      const forme = formeAjoutee(entree, adresse);
      retirerHomonyme(etat, forme.nom);
      ajouterObjet(etat, {
        id,
        nom: forme.nom,
        resume: forme.resume,
        sorte: "fournisseur",
        famille: forme.serveurLocal ? "local" : "fournisseur",
        cles: [],
        strategie: "fill_first",
        adresseDefaut: forme.adresseDefaut,
        testOk: forme.testOk,
        modeles: forme.modeles,
        sansCle: forme.sansCle,
      });
      if (entree && adresse.trim() !== entree.adresse) etat.changer(K.adresse(id), adresse.trim());
      sortirDuParcours(etat);
      return { fiche: id, note: forme.serveurLocal ? `${forme.nom} added — no key needed.` : `${forme.nom} added — now add your key.` };
    },
    ajouterService: (nom) => {
      const id = idNeuf();
      retirerHomonyme(etat, nom);
      ajouterObjet(etat, { id, nom, resume: "", sorte: "service", famille: "service", cles: [], testOk: "Key active" });
      sortirDuParcours(etat);
      return { fiche: id, note: `${nom} added — add its key.` };
    },
    reessayer: () => {
      etat.changer(cleEtatApercu, "normal");
      return `List reloaded — ${objetsProviders(etat).filter((objet) => !estConnecteur(objet)).length} items.`;
    },
    reessierComptes: () => {
      etat.changer(cleEtatApercu, "normal");
      return `Account catalog reloaded — ${CATALOGUE_COMPTES.length} services.`;
    },
  };
}

/** Deux lignes de compte pour le même compte : même service, même libellé (la liste
 *  rangée en JSON rend de nouveaux objets à chaque lecture). */
const memeCompte = (a: Compte, b: Compte) => a.slug === b.slug && a.libelle === b.libelle;
