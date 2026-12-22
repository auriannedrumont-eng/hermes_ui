"use client";

// Providers — les clés, les fournisseurs, les services et les chats du web, en DEUX TEMPS
// et pleine largeur, comme les skills (DESIGN-EPURE §20 et §22). L'entrée s'ouvre sur sa
// GRILLE : une recherche, des pastilles « Afficher », les objets en tuiles. Puis la FICHE
// de l'objet, un écran, où tout se fait SUR PLACE : les gestes ne se montrent que quand
// ils ont à faire. « Upload » est la porte des ajouts. Données de l'aperçu ; une clé
// saisie ne quitte pas le champ qui la reçoit — seules les vues masquées s'affichent.
// « Comptes » (§36) : le catalogue RÉEL des 61 services que le moteur branche par un
// compte, replié sous « Tout » ; ses comptes connectés sont fictifs.
// Moteur éteint (§58) : tout ce qui écrit chez le moteur attend — clés, adresse, ordre,
// retrait, ajouts, modèles locaux, comptes — la lecture reste ; le navigateur de pilotage
// et les chats du web sont au service, ils n'attendent pas.

import { useState, type ReactNode } from "react";
import { Search, Upload, X } from "lucide-react";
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
  Refus,
  SectionsTuiles,
  normaliser,
} from "./explorateur-skills";
import { cleEtatApercu, estParcours, etatEcran, testsInactifs, type EtatEcran } from "./donnees-ajouts";

type PorteVers = (id: string) => { id: string; porte: () => void };
/** Ce qu'une fiche reçoit : l'état de la page, la note du bas du volet. */
type OutilsFiche = { etat: EtatPartage; confirmer: (message: string) => void };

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

/** Un geste qui dure : le bouton dit qu'il travaille, puis l'état change. */
function useGeste() {
  const [enCours, setEnCours] = useState(false);
  function lancer(fin: () => void) {
    setEnCours(true);
    window.setTimeout(() => {
      setEnCours(false);
      fin();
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
 *  page vit, et s'ouvre tout seul sous une recherche. Derrière sa pastille, pas de pli. */
const blocComptesPlie = (affichage: string, deplies: boolean, terme: string) =>
  affichage === "All" && !deplies && terme === "";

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
export type OutilsGrilleProviders = { etat: EtatPartage; porteVers: PorteVers; confirmer: (message: string) => void };

/** L'en-tête de la grille de Providers, selon l'état — sans compte pendant l'attente. */
function EnTeteProviders({
  ecran,
  etat,
  porteVers,
  recherche,
  surRecherche,
  objets,
  affiches,
}: {
  ecran: EtatEcran;
  etat: EtatPartage;
  porteVers: PorteVers;
  recherche: string;
  surRecherche: (valeur: string) => void;
  objets: ObjetVu[];
  affiches: number;
}) {
  const affichage = lueChaine(etat, K.afficher, "All");
  return (
    <EnTeteGrille>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="relative min-w-[200px] flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={recherche}
            onChange={(e) => surRecherche(e.target.value)}
            placeholder="Search by name or description"
            aria-label="Search in Providers"
            className="h-10 border-border bg-background pl-9 text-sm"
          />
        </div>
        {ecran !== "chargement" && (
          <span className="shrink-0 text-[12.5px] text-muted-foreground tabular-nums">
            {affiches} shown · {objets.length} in total
          </span>
        )}
        <Button
          id="porte-providers:upload"
          variant="outline"
          size="sm"
          onClick={() => porteVers("providers:upload").porte()}
        >
          <Upload aria-hidden="true" className="size-3.5" />
          Upload
        </Button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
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

/** Les objets que la pastille et la recherche laissent : de quoi peindre la grille.
 *  La recherche d'un service du catalogue porte aussi sur sa catégorie. */
const filtrerObjets = (objets: ObjetVu[], affichage: string, terme: string) =>
  objets.filter((objet) => {
    if (affichage !== "All" && objet.donnees.famille !== affichage) return false;
    if (!terme) return true;
    const categorie = estConnecteur(objet) ? (CATEGORIES[objet.donnees.categorie] ?? "") : "";
    return normaliser(`${objet.donnees.nom} ${objet.donnees.resume} ${categorie}`).includes(terme);
  });

/** La grille de Providers : recherche, pastilles « Afficher », tuiles sur toute la
 *  largeur — et la porte « Upload ». Elle est l'entrée même : les objets n'ont pas
 *  besoin d'un menu devant eux. Sans un seul fournisseur (état vide, premier démarrage),
 *  le parcours guidé prend l'écran. */
export function GrilleProviders({ etat, porteVers, confirmer }: OutilsGrilleProviders) {
  const [recherche, setRecherche] = useState("");
  const ecran = etatEcran(etat);
  const affichage = lueChaine(etat, K.afficher, "All");
  // Sans service (erreur) ni moteur (éteint), le catalogue des comptes ne se lit pas :
  // ses cartes ne se dessinent pas, sa ligne dit pourquoi.
  const lisible = ecran !== "erreur" && ecran !== "moteur-eteint";
  const objets = objetsProviders(etat).filter((objet) => lisible || !estConnecteur(objet));
  const visibles = filtrerObjets(objets, affichage, normaliser(recherche));
  const plieComptes = blocComptesPlie(affichage, lueVrai(etat, K.comptesDeplies), normaliser(recherche));
  // Les cartes d'un bloc replié ne sont pas des affichées.
  const cachees = plieComptes ? visibles.filter(estConnecteur).length : 0;

  if (estParcours(ecran)) return <ParcoursProviders etat={etat} porteVers={porteVers} confirmer={confirmer} />;
  return (
    <div>
      <EnTeteProviders
        ecran={ecran}
        etat={etat}
        porteVers={porteVers}
        recherche={recherche}
        surRecherche={setRecherche}
        objets={objets}
        affiches={visibles.length - cachees}
      />
      <div className="mt-4">
        <CorpsProviders
          ecran={ecran}
          etat={etat}
          porteVers={porteVers}
          visibles={visibles}
          surReessai={() => {
            etat.changer(cleEtatApercu, "normal");
            confirmer(`List reloaded — ${objets.filter((objet) => !estConnecteur(objet)).length} items.`);
          }}
          surReessaiComptes={() => {
            etat.changer(cleEtatApercu, "normal");
            confirmer(`Account catalog reloaded — ${CATALOGUE_COMPTES.length} services.`);
          }}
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
 *  déjà testée (sa vue masquée seule), et l'aperçu revient à la grille. */
function ajouterDuParcours(
  etat: EtatPartage,
  entree: EntreeCatalogue,
  cle: string,
  confirmer: (message: string) => void,
  adresse: string
) {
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
  confirmer(
    forme.sansCle ? `${forme.nom} added — no key needed.` : `${forme.nom} added — key tested: ${entree.testOk}.`
  );
}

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
}: {
  etat: EtatPartage;
  porteVers: PorteVers;
  confirmer: (message: string) => void;
}) {
  const [pas, setPas] = useState(1);
  const [nom, setNom] = useState<string | null>(null);
  const [cle, setCle] = useState("");
  const [adresse, setAdresse] = useState("");
  const geste = useGeste();
  const { entree, autre, sansCle, titre } = parcoursVu(nom, adresse);

  function finir() {
    if (entree) ajouterDuParcours(etat, entree, cle, confirmer, adresse);
  }

  return (
    <div className="max-w-[760px]">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <PasParcours pas={pas} sansCle={sansCle} />
        <Button variant="ghost" size="sm" onClick={() => porteVers("providers:upload").porte()}>
          <Upload aria-hidden="true" className="size-3.5" />
          Upload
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
        <TestParcours entree={entree} titre={titre} sansCle={sansCle} surTerminer={finir} />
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
  surAjout: (etiquette: string, masquee: string) => void;
}) {
  const [etiquette, setEtiquette] = useState("");
  const [secret, setSecret] = useState("");
  const valide = secret.trim().length >= 8;
  const prete = valide && !inerte;

  function ajouter() {
    if (!prete) return;
    surAjout(etiquette.trim() || "Key", masquer(secret.trim()));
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
 *  service, le retrait demandé sur sa ligne, et la ligne d'ajout. */
function BlocCles({
  objet,
  verbe,
  remplace = false,
  etat,
  confirmer,
}: {
  objet: FournisseurDonnees | ServiceDonnees;
  verbe: string | null;
  /** Une clé du moteur : le geste la remplace, il ne l'ajoute pas. */
  remplace?: boolean;
} & OutilsFiche) {
  const cles = clesDe(objet, etat);
  const inerte = testsInactifs(etat);
  const [enCours, setEnCours] = useState<string | null>(null);
  const [aRetirer, setARetirer] = useState<string | null>(null);

  function tester(cle: CleFournisseur) {
    setEnCours(cle.id);
    window.setTimeout(() => {
      setEnCours(null);
      const acceptee = cle.etat === "a-tester";
      etat.changer(
        K.cle(cle.id),
        JSON.stringify(acceptee ? { ...cle, etat: "ok", mots: objet.testOk, bref: "Accepted" } : cle)
      );
      confirmer(
        acceptee
          ? `Key "${cle.etiquette}" accepted — ${objet.testOk}.`
          : `Key "${cle.etiquette}": ${cle.mots}.`
      );
    }, DELAI_GESTE);
  }

  function ajouter(etiquette: string, masquee: string) {
    const existante = remplace ? cles[0] : undefined;
    if (existante) {
      etat.changer(K.cle(existante.id), JSON.stringify({ ...existante, masquee }));
      confirmer("Key replaced in the engine.");
      return;
    }
    const id = idNeuf();
    const cle: CleFournisseur = { id, masquee, etiquette, etat: "a-tester", mots: "untested", bref: "Untested" };
    etat.changer(K.cle(id), JSON.stringify(cle));
    etat.changer(K.clesAjoutees(objet.id), [...lueListe(etat, K.clesAjoutees(objet.id)), id]);
    confirmer(`Key "${etiquette}" added — remember to ${verbe === "Check" ? "check" : "test"} it.`);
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
                etat.changer(K.cleRetiree(cle.id), true);
                setARetirer(null);
                confirmer(`Key "${cle.etiquette}" deleted.`);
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

function AdresseFournisseur({ objet, etat, confirmer }: { objet: FournisseurDonnees } & OutilsFiche) {
  const enregistree = lueChaine(etat, K.adresse(objet.id), "");
  const enCours = enregistree || objet.adresseDefaut;
  const brouillon = lueJson<string>(etat, K.adresseBrouillon(objet.id)) ?? enCours;
  const modifie = brouillon !== enCours;
  const inerte = testsInactifs(etat);
  const refusee = brouillon.trim() !== "" && !adresseValide(brouillon.trim());

  /** L'adresse enregistrée : vide = celle du catalogue. */
  function enregistrer() {
    const valeur = brouillon.trim();
    etat.changer(K.adresse(objet.id), valeur === objet.adresseDefaut ? "" : valeur);
    ecrireJson(etat, K.adresseBrouillon(objet.id), valeur === objet.adresseDefaut ? objet.adresseDefaut : valeur);
    confirmer("Address saved.");
  }

  /** Le retour à l'adresse du catalogue. */
  function parDefaut() {
    etat.changer(K.adresse(objet.id), "");
    ecrireJson(etat, K.adresseBrouillon(objet.id), objet.adresseDefaut);
    confirmer("Default address restored.");
  }

  return (
    <Section libelle="Address">
      <div className="flex min-h-9 flex-wrap items-center gap-2.5">
        <Input
          value={brouillon}
          spellCheck={false}
          aria-label="Address"
          placeholder={objet.adresseDefaut || "https://…"}
          onChange={(e) => ecrireJson(etat, K.adresseBrouillon(objet.id), e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && modifie && !refusee && !inerte) enregistrer();
          }}
          className="h-9 w-[400px] max-w-full font-mono text-[12.5px]"
        />
        <GestesAdresse
          modifie={modifie}
          enregistree={enregistree}
          refusee={refusee}
          inerte={inerte}
          surAnnulation={() => ecrireJson(etat, K.adresseBrouillon(objet.id), enCours)}
          surEnregistrement={enregistrer}
          surParDefaut={parDefaut}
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
  const n = objet.modeles.length;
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
      <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
        {objet.modeles.slice(0, 5).join(" · ")}
        {n > 5 ? ` · and ${n - 5} more` : ""}
      </p>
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

/** L'objet quitte la grille, la fiche se referme sur elle — et la note vient après,
 *  sinon le retour l'efface. */
function retirer(objet: ObjetDonnees, suite: string, etat: EtatPartage, fermer: () => void, confirmer: (message: string) => void) {
  etat.changer(K.retire(objet.id), true);
  fermer();
  confirmer(`${objet.nom} removed${suite}`);
}

/** « Clé » ou « Clés », selon le porte-clés. */
const libelleCles = (n: number) => (n > 1 ? "Keys" : "Key");
const avecSesCles = (n: number) => (n > 0 ? ` — its ${pluriel(n, "key")} were deleted with it.` : ".");

/** La fiche d'un fournisseur de modèles : ses clés, son adresse, l'ordre de ses clés,
 *  ses modèles — et son retrait. Une clé du moteur se remplace, elle ne se retire pas. */
function FicheFournisseur({ objet, etat, confirmer, fermer }: { objet: FournisseurDonnees } & OutilsFiche & { fermer: () => void }) {
  const cles = objet.sansCle ? [] : clesDe(objet, etat);
  const inerte = testsInactifs(etat);
  const servies = sertModeles(objet, cles);
  const refusee = !servies && cles.some((cle) => cle.etat === "erreur" || cle.etat === "epuisee");

  return (
    <div>
      {!objet.sansCle && (
        <Section libelle={libelleCles(cles.length)}>
          <BlocCles objet={objet} verbe={objet.moteur ? null : "Test"} remplace={objet.moteur} etat={etat} confirmer={confirmer} />
        </Section>
      )}
      {objet.moteur ? null : <AdresseFournisseur objet={objet} etat={etat} confirmer={confirmer} />}
      {!objet.moteur && !objet.sansCle && cles.length > 1 && (
        <Section libelle="Key usage order">
          <ToggleGroup
            type="single"
            size="sm"
            disabled={inerte}
            value={lueChaine(etat, K.strategie(objet.id), objet.strategie)}
            onValueChange={(valeur) => valeur && etat.changer(K.strategie(objet.id), valeur)}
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
          surConfirmation={() => retirer(objet, avecSesCles(cles.length), etat, fermer, confirmer)}
        />
      )}
    </div>
  );
}

/** La fiche d'un service : ce qu'il sert, sa clé — « Vérifier » — et son retrait. */
function FicheService({ objet, etat, confirmer, fermer }: { objet: ServiceDonnees } & OutilsFiche & { fermer: () => void }) {
  const cles = clesDe(objet, etat);
  const inerte = testsInactifs(etat);
  return (
    <div>
      <Section libelle={libelleCles(cles.length)}>
        <BlocCles objet={objet} verbe="Check" etat={etat} confirmer={confirmer} />
      </Section>
      <Retrait
        nom={objet.nom}
        suite={cles.length > 0 ? ` and its ${pluriel(cles.length, "key")}` : ""}
        inerte={inerte}
        surConfirmation={() => retirer(objet, avecSesCles(cles.length), etat, fermer, confirmer)}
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
function PilotesDuNavigateur({ etat, confirmer }: OutilsFiche) {
  const enregistres = lirePilotes(etat);
  const brouillon = lueJson<Partial<Pilotes>>(etat, K.navigateurBrouillon) ?? {};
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
              onChange={(e) => ecrireJson(etat, K.navigateurBrouillon, { ...brouillon, [cle]: e.target.value })}
              className={`h-8 w-[340px] ${cle === "dossier" || cle === "chemin" ? "font-mono" : "tabular-nums"} text-[12.5px]`}
            />
          </Ligne>
        ))}
      </ul>
      {modifie && (
        <div className="mt-2 flex justify-end gap-2.5">
          <Button variant="outline" size="sm" onClick={() => ecrireJson(etat, K.navigateurBrouillon, {})}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              ecrireJson(etat, K.navigateur, valeurs);
              ecrireJson(etat, K.navigateurBrouillon, {});
              confirmer("Browser controls saved.");
            }}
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
function FicheNavigateur({ etat, confirmer }: OutilsFiche) {
  const geste = useGeste();
  return (
    <div>
      <div className="mt-5 flex min-h-8 flex-wrap items-center gap-2.5">
        {navigateurOuvert(etat) ? (
          <>
            <span className="text-[12.5px]">Active · {lirePilotes(etat).port}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                etat.changer(K.navigateurOuvert, false);
                confirmer("Automation browser closed.");
              }}
            >
              Close
            </Button>
          </>
        ) : (
          <Button
            variant="primary"
            size="sm"
            disabled={geste.enCours}
            onClick={() =>
              geste.lancer(() => {
                etat.changer(K.navigateurOuvert, true);
                confirmer("Automation browser opened — profile dedicated to the app.");
              })
            }
          >
            {geste.enCours ? "Opening…" : "Open the browser"}
          </Button>
        )}
      </div>
      <PilotesDuNavigateur etat={etat} confirmer={confirmer} />
    </div>
  );
}

/** La fiche d'un chat du web : son état, l'ouvrir dans le navigateur de pilotage — on
 *  s'y connecte une fois, à la main. */
function FicheChat({ objet, etat, confirmer }: { objet: ChatDonnees } & OutilsFiche) {
  const geste = useGeste();
  const estPret = pret(objet, etat);
  return (
    <div>
      <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-sm">
        <dt className="text-muted-foreground">Status</dt>
        <dd className={estPret ? "" : COULEUR_EXCEPTION.action}>{estPret ? "Ready" : "Connection needed"}</dd>
        <dt className="text-muted-foreground">Automation browser</dt>
        <dd className="text-muted-foreground">
          {navigateurOuvert(etat) ? `Active · ${lirePilotes(etat).port}` : "Stopped"}
        </dd>
      </dl>
      <div className="mt-5">
        <Button
          variant={estPret ? "outline" : "primary"}
          size="sm"
          disabled={geste.enCours}
          onClick={() =>
            geste.lancer(() => {
              etat.changer(K.navigateurOuvert, true);
              confirmer(
                estPret
                  ? `${objet.nom} opened in the automation browser.`
                  : `${objet.nom} opened in the automation browser — sign in from its window.`
              );
            })
          }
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

function LigneModele({ nom, etat, confirmer }: { nom: string } & OutilsFiche) {
  const geste = useGeste();
  const inerte = testsInactifs(etat);
  if (lueChaine(etat, K.modeleUtilise, "") === nom) {
    return (
      <Ligne nom={nom}>
        <span className="text-[12.5px]">Used by new conversations</span>
      </Ligne>
    );
  }
  if (!lueVrai(etat, K.modeleTelecharge(nom))) {
    return (
      <LigneModeleATelecharger
        nom={nom}
        bloque={geste.enCours || inerte}
        surTelechargement={() =>
          geste.lancer(() => {
            etat.changer(K.modeleTelecharge(nom), true);
            confirmer(`${nom} downloaded.`);
          })
        }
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
        onClick={() => {
          etat.changer(K.modeleUtilise, nom);
          confirmer(`${nom} used by new conversations.`);
        }}
      >
        Use
      </Button>
    </Ligne>
  );
}

/** « Models on this machine » : le moteur local de Hermes et ses modèles. Les serveurs
 *  locaux (Ollama, LM Studio) sont des fournisseurs sans clé — chacun sa carte dans la
 *  grille, ajouté par « Upload » comme tout fournisseur (§58). */
function FicheModelesLocaux({ etat, confirmer }: OutilsFiche) {
  const geste = useGeste();
  const inerte = testsInactifs(etat);
  const moteur = lueChaine(etat, K.moteurLocal, "absent");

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
              onClick={() =>
                geste.lancer(() => {
                  etat.changer(K.moteurLocal, "installe");
                  confirmer("Engine installed — download a model.");
                })
              }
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
              <LigneModele key={nom} nom={nom} etat={etat} confirmer={confirmer} />
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}

/** Deux lignes de compte pour le même compte : même service, même libellé (la liste
 *  rangée en JSON rend de nouveaux objets à chaque lecture). */
const memeCompte = (a: Compte, b: Compte) => a.slug === b.slug && a.libelle === b.libelle;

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

function LigneCompte({ compte, etat, confirmer }: { compte: Compte } & OutilsFiche) {
  const [demande, setDemande] = useState(false);
  const geste = useGeste();
  const inerte = testsInactifs(etat);
  const vue = MOTS_ETAT[compte.etat];

  function retirer() {
    ecrireJson(etat, K.comptes, comptesDe(etat).filter((c) => !memeCompte(c, compte)));
    setDemande(false);
    confirmer(`Account "${compte.libelle}" removed.`);
  }

  function reconnecter() {
    geste.lancer(() => {
      ecrireJson(
        etat,
        K.comptes,
        comptesDe(etat).map((c) => (memeCompte(c, compte) ? { ...c, etat: "en-attente" as const } : c))
      );
      confirmer(`Reconnection of "${compte.libelle}" opened in the browser — approve it in its window.`);
    });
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

function FicheConnecteur({ objet, etat, confirmer }: { objet: ConnecteurDonnees } & OutilsFiche) {
  const geste = useGeste();
  const inerte = testsInactifs(etat);
  const siens = comptesDe(etat).filter((compte) => compte.slug === objet.slug);
  const vue = etatDe(objet, etat);
  const attente = siens.some((compte) => compte.etat === "en-attente");

  function connecter() {
    geste.lancer(() => {
      ecrireJson(etat, K.comptes, [...comptesDe(etat), { slug: objet.slug, libelle: objet.nom, etat: "en-attente" }]);
      confirmer(`Connection to ${objet.nom} opened in the browser — approve it in its window.`);
    });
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
              <LigneCompte key={compte.libelle} compte={compte} etat={etat} confirmer={confirmer} />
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
        surFenetre={() => confirmer(`Authorization window for ${objet.nom} opened.`)}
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
  fermer: () => void
): { titre: string; corps: ReactNode } | null {
  const objet = objetsProviders(etat).find((o) => o.donnees.id === id)?.donnees;
  if (!objet) return null;
  return {
    titre: objet.nom,
    corps: (
      <div className="max-w-[760px]">
        {objet.resume && <p className="text-sm leading-relaxed text-muted-foreground">{objet.resume}</p>}
        <FicheObjet objet={objet} etat={etat} confirmer={confirmer} fermer={fermer} />
      </div>
    ),
  };
}

function FicheObjet({
  objet,
  etat,
  confirmer,
  fermer,
}: { objet: ObjetDonnees } & OutilsFiche & { fermer: () => void }) {
  switch (objet.sorte) {
    case "fournisseur":
      return <FicheFournisseur objet={objet} etat={etat} confirmer={confirmer} fermer={fermer} />;
    case "service":
      return <FicheService objet={objet} etat={etat} confirmer={confirmer} fermer={fermer} />;
    case "chat":
      return objet.navigateur ? (
        <FicheNavigateur etat={etat} confirmer={confirmer} />
      ) : (
        <FicheChat objet={objet} etat={etat} confirmer={confirmer} />
      );
    case "connecteur":
      return <FicheConnecteur objet={objet} etat={etat} confirmer={confirmer} />;
    default:
      return <FicheModelesLocaux etat={etat} confirmer={confirmer} />;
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

/** Le geste : la fiche du fournisseur naît, son adresse est la sienne — personnelle
 *  seulement si elle diffère de celle du catalogue — et s'ouvre. Une adresse de cette
 *  machine fait un serveur local : sans clé, ses modèles lus dès l'ajout (§58). */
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

function ajouterFournisseur(
  etat: EtatPartage,
  ouvrir: (id: string) => void,
  confirmer: (message: string) => void,
  entree: EntreeCatalogue | undefined,
  adresse: string
) {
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
  ouvrir(`providers:fiche:${id}`);
  confirmer(forme.serveurLocal ? `${forme.nom} added — no key needed.` : `${forme.nom} added — now add your key.`);
}

/** « Ajouter un fournisseur » : un fournisseur connu du catalogue, ou une adresse —
 *  l'adresse est pré-remplie, modifiable (autre surface, proxy, serveur local). */
function AjoutFournisseur({
  etat,
  ouvrir,
  confirmer,
}: {
  etat: EtatPartage;
  ouvrir: (id: string) => void;
  confirmer: (message: string) => void;
}) {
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
            if (!bloque) ajouterFournisseur(etat, ouvrir, confirmer, entree, adresse);
          }}
        />
        {dejaLa && <Refus texte={`${nom} is already in the list.`} />}
      </ul>
      <PiedAjout
        bloque={bloque}
        surAjout={() => ajouterFournisseur(etat, ouvrir, confirmer, entree, adresse)}
      />
    </>
  );
}

/** « Ajouter un service » : le champ unique « nom ou adresse » du vrai panneau — la
 *  clé s'ajoute ensuite sur la fiche du service. */
function AjoutService({
  etat,
  ouvrir,
  confirmer,
}: {
  etat: EtatPartage;
  ouvrir: (id: string) => void;
  confirmer: (message: string) => void;
}) {
  const [saisie, setSaisie] = useState("");
  const nom = saisie.trim();
  const dejaLa = avisAjout(etat, nom, null).dejaLa;
  const bloque = nom === "" || dejaLa || testsInactifs(etat);

  function ajouter() {
    const id = idNeuf();
    retirerHomonyme(etat, nom);
    ajouterObjet(etat, { id, nom, resume: "", sorte: "service", famille: "service", cles: [], testOk: "Key active" });
    sortirDuParcours(etat);
    ouvrir(`providers:fiche:${id}`);
    confirmer(`${nom} added — add its key.`);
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
export function UploadProviders({
  etat,
  ouvrir,
  confirmer,
}: {
  etat: EtatPartage;
  ouvrir: (id: string) => void;
  confirmer: (message: string) => void;
}) {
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
          <AjoutFournisseur etat={etat} ouvrir={ouvrir} confirmer={confirmer} />
        ) : (
          <AjoutService etat={etat} ouvrir={ouvrir} confirmer={confirmer} />
        )}
      </div>
    </div>
  );
}
