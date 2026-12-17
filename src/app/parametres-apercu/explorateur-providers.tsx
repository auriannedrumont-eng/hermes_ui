"use client";

// Providers — les clés, les fournisseurs, les services et les chats du web, en DEUX TEMPS
// et pleine largeur, comme les skills (DESIGN-EPURE §20 et §22). L'entrée s'ouvre sur sa
// GRILLE : une recherche, des pastilles « Afficher », les objets en tuiles. Puis la FICHE
// de l'objet, un écran, où tout se fait SUR PLACE : les gestes ne se montrent que quand
// ils ont à faire. « Upload » est la porte des ajouts. Données de l'aperçu ; une clé
// saisie ne quitte pas le champ qui la reçoit — seules les vues masquées s'affichent.
// « Comptes » (§36) : le catalogue RÉEL des 61 services que le moteur branche par un
// compte, replié sous « Tout » ; ses comptes connectés sont fictifs.

import { useState, type ReactNode } from "react";
import { ChevronRight, Search, Upload, X } from "lucide-react";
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
  STRATEGIES,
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
  cleEtatApercu,
  estParcours,
  etatEcran,
  normaliser,
  testsInactifs,
  type EtatEcran,
} from "./explorateur-skills";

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
const ADRESSE_HTTP = /^https?:\/\//i;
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
function Ligne({ nom, children }: { nom: string; children: ReactNode }) {
  return (
    <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
      <span className="min-w-0 flex-1 truncate">{nom}</span>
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
  affichage === "Toutes" && !deplies && terme === "";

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
  if (connectes.length > 0) groupes.push({ nom: "Connectés", tuiles: tuiles(connectes) });
  const categorie = (objet: ConnecteurVu) => CATEGORIES[objet.donnees.categorie] ?? "Autre";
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
    nom: "Comptes",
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
  const affichage = lueChaine(etat, K.afficher, "Toutes");
  return (
    <EnTeteGrille>
      <div className="flex items-center gap-4">
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={recherche}
            onChange={(e) => surRecherche(e.target.value)}
            placeholder="Nom d'un fournisseur, d'un service…"
            aria-label="Rechercher dans Providers"
            className="h-10 border-border bg-background pl-9 text-sm"
          />
        </div>
        {ecran !== "chargement" && (
          <span className="shrink-0 text-[12.5px] text-muted-foreground tabular-nums">
            {affiches} affichés · {objets.length} au total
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
        <span className={`${ETIQUETTE} mr-1`}>Afficher</span>
        <Filtre
          nom="Tout"
          compte={objets.length}
          enCours={affichage === "Toutes"}
          surChoix={() => etat.changer(K.afficher, "Toutes")}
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
  "La liste des fournisseurs n'a pas pu être lue : le service n'a pas répondu. Les clés restent lisibles.";

/** Le catalogue des comptes se lit plus tard que le reste (il vient du portail) et ne
 *  se lit ni sans service ni moteur éteint : ses lignes d'état sont à part. */
const ATTENTE_COMPTES = "Comptes — lecture du catalogue…";
const ERREUR_COMPTES = "Comptes — le catalogue n'a pas pu être lu : le service n'a pas répondu.";
const MOTEUR_ETEINT_COMPTES = "Comptes — moteur éteint : le catalogue ne peut pas être lu.";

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
  const affichage = lueChaine(etat, K.afficher, "Toutes");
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
        titres={affichage === "Toutes"}
        vide="Aucun résultat."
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
            Réessayer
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
    if (affichage !== "Toutes" && objet.donnees.famille !== affichage) return false;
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
  const affichage = lueChaine(etat, K.afficher, "Toutes");
  // Sans service (erreur) ni moteur (éteint), le catalogue des comptes ne se lit pas :
  // ses cartes ne se dessinent pas, sa ligne dit pourquoi.
  const lisible = ecran !== "erreur" && ecran !== "moteur-eteint";
  const objets = objetsProviders(etat).filter((objet) => lisible || !estConnecteur(objet));
  const visibles = filtrerObjets(objets, affichage, normaliser(recherche));
  const plieComptes = blocComptesPlie(affichage, lueVrai(etat, K.comptesDeplies), normaliser(recherche));
  // Les cartes d'un bloc replié ne sont pas des affichées.
  const cachees = plieComptes ? visibles.filter(estConnecteur).length : 0;

  if (estParcours(ecran)) return <ParcoursProviders etat={etat} confirmer={confirmer} />;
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
            confirmer(`Liste relue — ${objets.filter((objet) => !estConnecteur(objet)).length} objets.`);
          }}
          surReessaiComptes={() => {
            etat.changer(cleEtatApercu, "normal");
            confirmer(`Catalogue des comptes relu — ${CATALOGUE_COMPTES.length} services.`);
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
const PAS_PARCOURS = ["Choisir un fournisseur", "Coller la clé", "Tester"] as const;

/** Les titres des trois pas : le pas 2 se nomme « Sur votre machine » quand le fournisseur
 *  choisi n'a pas de clé (Ollama) — « Coller la clé » mentirait. */
const titresParcours = (sansCle: boolean) =>
  PAS_PARCOURS.map((titre, i) => (i === 1 && sansCle ? "Sur votre machine" : titre));

/** Le fournisseur choisi demande-t-il une clé ? Non s'il n'y en a pas encore, ni pour un
 *  fournisseur de la machine. */
const sansCleDe = (entree: EntreeCatalogue | undefined) => entree?.sansCle === true;

function PasParcours({ pas, sansCle }: { pas: number; sansCle: boolean }) {
  return (
    <ol
      aria-label="Parcours du premier fournisseur"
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
    </ul>
  );
}

/** Pas 2 : la clé, masquée dans son champ ; « Tester » s'active à huit caractères. Un
 *  fournisseur de la machine n'a pas de clé à coller — « Continuer » suffit. */
function CleParcours({
  entree,
  cle,
  enCours,
  surCle,
  surRetour,
  surSuite,
}: {
  entree: EntreeCatalogue;
  cle: string;
  enCours: boolean;
  surCle: (valeur: string) => void;
  surRetour: () => void;
  surSuite: () => void;
}) {
  const assezLongue = cle.length >= 8;
  return (
    <div className="mt-4 max-w-[560px]">
      <p className="text-sm">
        {entree.nom} — <span className="text-muted-foreground">{entree.accroche}</span>
      </p>
      {entree.sansCle ? (
        <>
          <p className="mt-3 text-[12.5px] text-muted-foreground">Sur votre machine — aucune clé nécessaire.</p>
          <div className="mt-4 flex justify-end">
            <Button variant="primary" size="sm" onClick={surSuite}>
              Continuer
            </Button>
          </div>
        </>
      ) : (
        <>
          <label htmlFor="cle-premier-fournisseur" className="mt-4 block text-sm font-medium">
            Clé
          </label>
          <Input
            id="cle-premier-fournisseur"
            type="password"
            value={cle}
            autoComplete="off"
            spellCheck={false}
            aria-label="Clé du fournisseur"
            onChange={(e) => surCle(e.target.value)}
            className="mt-1.5 h-9 font-mono text-[12.5px]"
          />
          {!assezLongue && <p className="mt-1.5 text-[12.5px] text-muted-foreground">8 caractères au moins.</p>}
          <div className="mt-4 flex items-center justify-between gap-3">
            <Button variant="ghost" size="sm" onClick={surRetour}>
              ‹ Changer de fournisseur
            </Button>
            <Button variant="primary" size="sm" disabled={!assezLongue || enCours} onClick={surSuite}>
              {enCours ? "Test…" : "Tester"}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

/** Pas 3 : le verdict du test, puis « Terminer » qui referme le parcours. */
function TestParcours({ entree, surTerminer }: { entree: EntreeCatalogue; surTerminer: () => void }) {
  return (
    <div className="mt-4 max-w-[560px]">
      <p className="text-sm">{entree.nom}</p>
      <p className="mt-2 text-[12.5px] text-muted-foreground">
        {entree.sansCle ? "Aucune clé nécessaire — prêt." : `Clé testée — ${entree.testOk}.`}
      </p>
      <div className="mt-4 flex justify-end">
        <Button variant="primary" size="sm" onClick={surTerminer}>
          Terminer
        </Button>
      </div>
    </div>
  );
}

/** Le geste par lequel le parcours s'achève : le fournisseur entre dans la liste avec sa clé
 *  déjà testée (sa vue masquée seule), et l'aperçu revient à la grille. */
function ajouterDuParcours(
  etat: EtatPartage,
  entree: EntreeCatalogue,
  cle: string,
  confirmer: (message: string) => void
) {
  const id = idNeuf();
  // L'échantillon garde ses onze objets derrière l'état « vide » : celui du même nom
  // s'efface, sinon la grille montrerait deux fois le fournisseur qu'on vient de régler.
  for (const existant of objetsProviders(etat)) {
    if (existant.donnees.nom === entree.nom) etat.changer(K.retire(existant.donnees.id), true);
  }
  const cleTestee: CleFournisseur[] = entree.sansCle
    ? []
    : [{ id: `${id}-cle`, masquee: masquer(cle), etiquette: "Clé", etat: "ok", mots: entree.testOk, bref: "Acceptée" }];
  ajouterObjet(etat, {
    id,
    nom: entree.nom,
    resume: entree.accroche,
    sorte: "fournisseur",
    famille: entree.sansCle ? "local" : "fournisseur",
    cles: cleTestee,
    strategie: "fill_first",
    adresseDefaut: entree.adresse,
    testOk: entree.testOk,
    modeles: entree.modeles,
    sansCle: entree.sansCle,
  });
  etat.changer(cleEtatApercu, "normal");
  confirmer(
    entree.sansCle
      ? `${entree.nom} ajouté — aucune clé nécessaire.`
      : `${entree.nom} ajouté — clé testée : ${entree.testOk}.`
  );
}

/** Le parcours, de son premier pas à son dernier : son pas en cours, son fournisseur, et sa
 *  clé (dans le champ seulement). */
function ParcoursProviders({ etat, confirmer }: { etat: EtatPartage; confirmer: (message: string) => void }) {
  const [pas, setPas] = useState(1);
  const [nom, setNom] = useState<string | null>(null);
  const [cle, setCle] = useState("");
  const geste = useGeste();
  const entree = CATALOGUE.find((c) => c.nom === nom);

  function finir() {
    if (entree) ajouterDuParcours(etat, entree, cle, confirmer);
  }

  return (
    <div className="max-w-[760px]">
      <PasParcours pas={pas} sansCle={sansCleDe(entree)} />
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
          cle={cle}
          enCours={geste.enCours}
          surCle={setCle}
          surRetour={() => setPas(1)}
          surSuite={() => (entree.sansCle ? setPas(3) : geste.lancer(() => setPas(3)))}
        />
      )}
      {pas === 3 && entree && <TestParcours entree={entree} surTerminer={finir} />}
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
      {enCours ? (verbe === "Tester" ? "Test…" : "Vérification…") : verbe}
    </Button>
  );
}

/** Une clé : sa vue masquée, son étiquette, son état en mots — puis « Tester » ou
 *  « Vérifier », et son retrait (sauf une clé du moteur : elle ne se retire pas). */
function LigneCle({
  cle,
  enCours,
  verbe,
  desactive,
  surTest,
  surRetrait,
}: {
  cle: CleFournisseur;
  enCours: boolean;
  /** « Tester » pour un fournisseur, « Vérifier » pour un service ; rien pour une clé du moteur. */
  verbe: string | null;
  /** Le moteur ne répond pas : le test attend. */
  desactive?: boolean;
  surTest: () => void;
  surRetrait?: () => void;
}) {
  return (
    <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
      <code className="w-[150px] flex-none truncate font-mono text-[12.5px] text-muted-foreground">
        {cle.masquee}
      </code>
      <span className="w-[150px] flex-none truncate">{cle.etiquette}</span>
      <span className={`min-w-0 flex-1 truncate text-[12.5px] ${COULEUR_CLE[cle.etat]}`}>{cle.mots}</span>
      {verbe && <BoutonTest verbe={verbe} enCours={enCours} desactive={desactive} surTest={surTest} />}
      {surRetrait && (
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Retirer la clé « ${cle.etiquette} »`}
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
function LigneAjoutCle({
  libelle,
  remplace = false,
  surAjout,
}: {
  libelle: string;
  /** Une clé du moteur : la ligne demande la nouvelle clé, son étiquette ne change pas. */
  remplace?: boolean;
  surAjout: (etiquette: string, masquee: string) => void;
}) {
  const [etiquette, setEtiquette] = useState("");
  const [secret, setSecret] = useState("");
  const valide = secret.trim().length >= 8;

  function ajouter() {
    if (!valide) return;
    surAjout(etiquette.trim() || "Clé", masquer(secret.trim()));
    setEtiquette("");
    setSecret("");
  }

  return (
    <>
      <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
        {remplace ? (
          <span className="w-[150px] flex-none text-[12.5px] text-muted-foreground">Nouvelle clé</span>
        ) : (
          <Input
            aria-label="Étiquette de la clé"
            placeholder="Étiquette (ex. Perso)"
            value={etiquette}
            onChange={(e) => setEtiquette(e.target.value)}
            className="h-8 w-[150px] flex-none"
          />
        )}
        <Input
          type="password"
          autoComplete="new-password"
          spellCheck={false}
          aria-label="Valeur de la clé"
          placeholder="Clé (sk-…)"
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") ajouter();
          }}
          className="h-8 min-w-0 flex-1 font-mono text-[12.5px]"
        />
        {secret.trim() !== "" && (
          <Button variant="primary" size="sm" disabled={!valide} onClick={ajouter}>
            {libelle}
          </Button>
        )}
      </li>
      {secret.trim() !== "" && !valide && (
        <li className="-mx-2 px-2 text-[12.5px] text-muted-foreground">8 caractères au moins.</li>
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
  const [enCours, setEnCours] = useState<string | null>(null);
  const [aRetirer, setARetirer] = useState<string | null>(null);

  function tester(cle: CleFournisseur) {
    setEnCours(cle.id);
    window.setTimeout(() => {
      setEnCours(null);
      const acceptee = cle.etat === "a-tester";
      etat.changer(
        K.cle(cle.id),
        JSON.stringify(acceptee ? { ...cle, etat: "ok", mots: objet.testOk, bref: "Acceptée" } : cle)
      );
      confirmer(
        acceptee
          ? `Clé « ${cle.etiquette} » acceptée — ${objet.testOk}.`
          : `Clé « ${cle.etiquette} » : ${cle.mots}.`
      );
    }, DELAI_GESTE);
  }

  function ajouter(etiquette: string, masquee: string) {
    const existante = remplace ? cles[0] : undefined;
    if (existante) {
      etat.changer(K.cle(existante.id), JSON.stringify({ ...existante, masquee }));
      confirmer("Clé remplacée dans le moteur.");
      return;
    }
    const id = idNeuf();
    const cle: CleFournisseur = { id, masquee, etiquette, etat: "a-tester", mots: "à tester", bref: "À tester" };
    etat.changer(K.cle(id), JSON.stringify(cle));
    etat.changer(K.clesAjoutees(objet.id), [...lueListe(etat, K.clesAjoutees(objet.id)), id]);
    confirmer(`Clé « ${etiquette} » ajoutée — pensez à la ${verbe === "Vérifier" ? "vérifier" : "tester"}.`);
  }

  return (
    <ul>
      {cles.map((cle) =>
        aRetirer === cle.id ? (
          <li key={cle.id} className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
            <Confirmation
              message={`Supprimer la clé « ${cle.etiquette} » ? C'est irréversible.`}
              libelle="Supprimer"
              surAnnulation={() => setARetirer(null)}
              surConfirmation={() => {
                etat.changer(K.cleRetiree(cle.id), true);
                setARetirer(null);
                confirmer(`Clé « ${cle.etiquette} » supprimée.`);
              }}
            />
          </li>
        ) : (
          <LigneCle
            key={cle.id}
            cle={cle}
            enCours={enCours === cle.id}
            verbe={verbe}
            desactive={testsInactifs(etat)}
            surTest={() => tester(cle)}
            surRetrait={verbe ? () => setARetirer(cle.id) : undefined}
          />
        )
      )}
      <LigneAjoutCle libelle={remplace ? "Remplacer" : "Ajouter"} remplace={remplace} surAjout={ajouter} />
    </ul>
  );
}

// ── La fiche d'un fournisseur de modèles ────────────────────────────────────────

/** L'adresse, sur place : le champ montre l'adresse en cours ; « Enregistrer » et
 *  « Annuler » paraissent avec une modification, le retour à l'adresse par défaut
 *  avec une adresse enregistrée. */
function AdresseFournisseur({ objet, etat, confirmer }: { objet: FournisseurDonnees } & OutilsFiche) {
  const enregistree = lueChaine(etat, K.adresse(objet.id), "");
  const enCours = enregistree || objet.adresseDefaut;
  const brouillon = lueJson<string>(etat, K.adresseBrouillon(objet.id)) ?? enCours;
  const modifie = brouillon !== enCours;
  const refusee = brouillon.trim() !== "" && !ADRESSE_HTTP.test(brouillon.trim());

  /** L'adresse enregistrée : vide = celle du catalogue. */
  function enregistrer() {
    const valeur = brouillon.trim();
    etat.changer(K.adresse(objet.id), valeur === objet.adresseDefaut ? "" : valeur);
    ecrireJson(etat, K.adresseBrouillon(objet.id), valeur === objet.adresseDefaut ? objet.adresseDefaut : valeur);
    confirmer("Adresse enregistrée.");
  }

  /** Le retour à l'adresse du catalogue. */
  function parDefaut() {
    etat.changer(K.adresse(objet.id), "");
    ecrireJson(etat, K.adresseBrouillon(objet.id), objet.adresseDefaut);
    confirmer("Adresse par défaut rétablie.");
  }

  return (
    <Section libelle="Adresse">
      <div className="flex min-h-9 flex-wrap items-center gap-2.5">
        <Input
          value={brouillon}
          spellCheck={false}
          aria-label="Adresse"
          placeholder={objet.adresseDefaut || "https://…"}
          onChange={(e) => ecrireJson(etat, K.adresseBrouillon(objet.id), e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && modifie && !refusee) enregistrer();
          }}
          className="h-9 w-[400px] max-w-full font-mono text-[12.5px]"
        />
        {modifie ? (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => ecrireJson(etat, K.adresseBrouillon(objet.id), enCours)}
            >
              Annuler
            </Button>
            <Button variant="primary" size="sm" disabled={refusee} onClick={enregistrer}>
              Enregistrer
            </Button>
          </>
        ) : (
          enregistree !== "" && (
            <Button variant="outline" size="sm" onClick={parDefaut}>
              Revenir à l'adresse par défaut
            </Button>
          )
        )}
      </div>
      {refusee && (
        <p className="mt-1.5 text-[12.5px] text-muted-foreground">
          https requis (http sur cette machine seulement).
        </p>
      )}
    </Section>
  );
}

/** Ce que le moteur sert vraiment avec ce fournisseur — zéro modèle se dit, avec sa cause. */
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
      ? "Aucun modèle pour l'instant."
      : refusee
        ? "Aucun modèle — clé refusée."
        : "Aucun modèle pour l'instant — ajoutez une clé, puis testez-la.";
    return (
      <Section libelle="Modèles">
        <p className={`text-[12.5px] leading-relaxed ${refusee ? COULEUR_EXCEPTION.erreur : "text-muted-foreground"}`}>
          {mots}
        </p>
      </Section>
    );
  }
  return (
    <Section libelle="Modèles">
      <p className="text-sm">
        {pluriel(n, "modèle")} proposé{n > 1 ? "s" : ""} par Hermes
      </p>
      <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
        {objet.modeles.slice(0, 5).join(" · ")}
        {n > 5 ? ` · et ${n - 5} autres` : ""}
      </p>
    </Section>
  );
}

/** Retirer un objet de la liste : demandé sur place, jamais une boîte. */
function Retrait({
  nom,
  suite,
  surConfirmation,
}: {
  nom: string;
  /** Ce qui part avec lui : « et ses 3 clés ». */
  suite: string;
  surConfirmation: () => void;
}) {
  const [demande, setDemande] = useState(false);
  return (
    <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-border pt-5">
      {demande ? (
        <Confirmation
          message={`Retirer ${nom}${suite} ? C'est irréversible.`}
          libelle="Retirer"
          surAnnulation={() => setDemande(false)}
          surConfirmation={surConfirmation}
        />
      ) : (
        <Button variant="outline" onClick={() => setDemande(true)}>
          Retirer {nom}…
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
  confirmer(`${objet.nom} retiré${suite}`);
}

/** « Clé » ou « Clés », selon le porte-clés. */
const libelleCles = (n: number) => (n > 1 ? "Clés" : "Clé");
const avecSesCles = (n: number) => (n > 0 ? ` — ses ${pluriel(n, "clé")} ont été supprimées avec lui.` : ".");

/** La fiche d'un fournisseur de modèles : ses clés, son adresse, l'ordre de ses clés,
 *  ses modèles — et son retrait. Une clé du moteur se remplace, elle ne se retire pas. */
function FicheFournisseur({ objet, etat, confirmer, fermer }: { objet: FournisseurDonnees } & OutilsFiche & { fermer: () => void }) {
  const cles = objet.sansCle ? [] : clesDe(objet, etat);
  const servies = cles.some((cle) => cle.etat === "ok");
  const refusee = !servies && cles.some((cle) => cle.etat === "erreur" || cle.etat === "epuisee");

  return (
    <div>
      {!objet.sansCle && (
        <Section libelle={libelleCles(cles.length)}>
          <BlocCles objet={objet} verbe={objet.moteur ? null : "Tester"} remplace={objet.moteur} etat={etat} confirmer={confirmer} />
        </Section>
      )}
      {objet.moteur ? null : <AdresseFournisseur objet={objet} etat={etat} confirmer={confirmer} />}
      {!objet.moteur && !objet.sansCle && cles.length > 1 && (
        <Section libelle="Ordre d'utilisation des clés">
          <ToggleGroup
            type="single"
            size="sm"
            value={lueChaine(etat, K.strategie(objet.id), objet.strategie)}
            onValueChange={(valeur) => valeur && etat.changer(K.strategie(objet.id), valeur)}
            aria-label="Ordre d'utilisation des clés"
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
          Cette clé vit dans le moteur : elle se remplace ici, elle ne se retire pas.
        </p>
      ) : (
        <Retrait
          nom={objet.nom}
          suite={cles.length > 0 ? ` et ses ${pluriel(cles.length, "clé")}` : ""}
          surConfirmation={() => retirer(objet, avecSesCles(cles.length), etat, fermer, confirmer)}
        />
      )}
    </div>
  );
}

/** La fiche d'un service : ce qu'il sert, sa clé — « Vérifier » — et son retrait. */
function FicheService({ objet, etat, confirmer, fermer }: { objet: ServiceDonnees } & OutilsFiche & { fermer: () => void }) {
  const cles = clesDe(objet, etat);
  return (
    <div>
      <Section libelle={libelleCles(cles.length)}>
        <BlocCles objet={objet} verbe="Vérifier" etat={etat} confirmer={confirmer} />
      </Section>
      <Retrait
        nom={objet.nom}
        suite={cles.length > 0 ? ` et ses ${pluriel(cles.length, "clé")}` : ""}
        surConfirmation={() => retirer(objet, avecSesCles(cles.length), etat, fermer, confirmer)}
      />
    </div>
  );
}

// ── Les chats du web ─────────────────────────────────────────────────────────────

const LIGNES_PILOTES = [
  { cle: "port", nom: "Port de débogage", placement: "" },
  { cle: "plafond", nom: "Plafond de génération (s)", placement: "" },
  { cle: "veilleur", nom: "Veilleur (min d'inactivité)", placement: "" },
  { cle: "dossier", nom: "Dossier de sortie du mode Fichiers", placement: "défaut : db/webchat-out du service" },
  { cle: "chemin", nom: "Chemin du navigateur", placement: "défaut : détection automatique" },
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
    <Section libelle="Pilotes du navigateur">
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
            Annuler
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              ecrireJson(etat, K.navigateur, valeurs);
              ecrireJson(etat, K.navigateurBrouillon, {});
              confirmer("Pilotes du navigateur enregistrés.");
            }}
          >
            Enregistrer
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
            <span className="text-[12.5px]">Actif · {lirePilotes(etat).port}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                etat.changer(K.navigateurOuvert, false);
                confirmer("Navigateur de pilotage fermé.");
              }}
            >
              Fermer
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
                confirmer("Navigateur de pilotage ouvert — profil dédié à l'application.");
              })
            }
          >
            {geste.enCours ? "Ouverture…" : "Ouvrir le navigateur"}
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
        <dt className="text-muted-foreground">État</dt>
        <dd className={estPret ? "" : COULEUR_EXCEPTION.action}>{estPret ? "Prêt" : "Connexion à faire"}</dd>
        <dt className="text-muted-foreground">Navigateur de pilotage</dt>
        <dd className="text-muted-foreground">
          {navigateurOuvert(etat) ? `Actif · ${lirePilotes(etat).port}` : "Arrêté"}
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
                  ? `${objet.nom} ouvert dans le navigateur de pilotage.`
                  : `${objet.nom} ouvert dans le navigateur de pilotage — connectez-vous dans sa fenêtre.`
              );
            })
          }
        >
          {geste.enCours ? "Ouverture…" : `Ouvrir ${objet.nom}`}
        </Button>
      </div>
      <p className="mt-6 border-t border-border pt-5 text-[12.5px] leading-relaxed text-muted-foreground">
        Vous vous connectez une fois, à la main — rien n'est saisi ni stocké par l'interface.
      </p>
    </div>
  );
}

// ── Les modèles de cette machine, les comptes ────────────────────────────────────

/** Un modèle du catalogue local : Télécharger, puis Utiliser — un seul en usage. */
function LigneModele({ nom, etat, confirmer }: { nom: string } & OutilsFiche) {
  const geste = useGeste();
  if (lueChaine(etat, K.modeleUtilise, "") === nom) {
    return (
      <Ligne nom={nom}>
        <span className="text-[12.5px]">Utilisé par les nouvelles conversations</span>
      </Ligne>
    );
  }
  if (!lueVrai(etat, K.modeleTelecharge(nom))) {
    return (
      <Ligne nom={nom}>
        <Button
          variant="outline"
          size="sm"
          disabled={geste.enCours}
          onClick={() =>
            geste.lancer(() => {
              etat.changer(K.modeleTelecharge(nom), true);
              confirmer(`${nom} téléchargé.`);
            })
          }
        >
          {geste.enCours ? "Téléchargement…" : "Télécharger"}
        </Button>
      </Ligne>
    );
  }
  return (
    <Ligne nom={nom}>
      <span className="text-[12.5px] text-muted-foreground">Téléchargé</span>
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          etat.changer(K.modeleUtilise, nom);
          confirmer(`${nom} utilisé par les nouvelles conversations.`);
        }}
      >
        Utiliser
      </Button>
    </Ligne>
  );
}

/** « Modèles sur cette machine » : le moteur local de Hermes, ses modèles, et les
 *  serveurs locaux — qui sont des fournisseurs sans clé, chacun sur sa fiche. */
function FicheModelesLocaux({ etat, confirmer, porteVers }: OutilsFiche & { porteVers: PorteVers }) {
  const geste = useGeste();
  const moteur = lueChaine(etat, K.moteurLocal, "absent");
  const [adresse, setAdresse] = useState("");
  const serveurs = objetsProviders(etat).filter((objet) => objet.donnees.sorte === "fournisseur" && objet.donnees.famille === "local");
  const nomServeur = adresse.trim();

  return (
    <div>
      <Section libelle="Moteur de modèles locaux (llama.cpp)">
        <div className="flex min-h-8 flex-wrap items-center gap-2.5">
          {moteur === "installe" ? (
            <span className="text-[12.5px]">Installé</span>
          ) : (
            <Button
              variant="primary"
              size="sm"
              disabled={geste.enCours}
              onClick={() =>
                geste.lancer(() => {
                  etat.changer(K.moteurLocal, "installe");
                  confirmer("Moteur installé — téléchargez un modèle.");
                })
              }
            >
              {geste.enCours ? "Installation…" : "Installer"}
            </Button>
          )}
        </div>
        <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
          Hermes télécharge le moteur officiel pour votre machine — quelques centaines de Mo — le vérifie et le tient à jour.
        </p>
      </Section>

      {moteur === "installe" && (
        <Section libelle="Modèles">
          <ul>
            {MODELES_LOCAUX.map((nom) => (
              <LigneModele key={nom} nom={nom} etat={etat} confirmer={confirmer} />
            ))}
          </ul>
        </Section>
      )}

      <Section libelle="Serveurs locaux">
        <ul>
          {serveurs.map((objet) => (
            <li key={objet.donnees.id} className={FILET_LIGNE}>
              <button
                type="button"
                onClick={() => porteVers(`providers:fiche:${objet.donnees.id}`).porte()}
                className={`${CORPS_LIGNE} w-full cursor-pointer rounded-md text-left transition-colors hover:bg-foreground/5`}
              >
                <span className="min-w-0 flex-1 truncate">{objet.donnees.nom}</span>
                <span
                  className={`min-w-0 max-w-[60%] shrink truncate text-[12.5px] ${objet.exception ? COULEUR_EXCEPTION[objet.exception] : "text-muted-foreground"}`}
                >
                  {objet.mots}
                </span>
                <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
              </button>
            </li>
          ))}
          <Ligne nom="Adresse d'un serveur local">
            <Input
              value={adresse}
              spellCheck={false}
              aria-label="Adresse d'un serveur local"
              placeholder="http://localhost:1234/v1"
              onChange={(e) => setAdresse(e.target.value)}
              className="h-8 w-[340px] font-mono text-[12.5px]"
            />
            {nomServeur !== "" && (
              <Button
                variant="outline"
                size="sm"
                disabled={!ADRESSE_HTTP.test(nomServeur)}
                onClick={() => {
                  const id = idNeuf();
                  ajouterObjet(etat, {
                    id,
                    nom: nomServeur,
                    resume: "Serveur local — aucune clé nécessaire.",
                    sorte: "fournisseur",
                    famille: "local",
                    cles: [],
                    strategie: "fill_first",
                    adresseDefaut: nomServeur,
                    testOk: "",
                    modeles: [],
                    sansCle: true,
                  });
                  setAdresse("");
                  confirmer(`${nomServeur} ajouté aux serveurs locaux.`);
                }}
              >
                Ajouter
              </Button>
            )}
          </Ligne>
        </ul>
      </Section>
    </div>
  );
}

/** Deux lignes de compte pour le même compte : même service, même libellé (la liste
 *  rangée en JSON rend de nouveaux objets à chaque lecture). */
const memeCompte = (a: Compte, b: Compte) => a.slug === b.slug && a.libelle === b.libelle;

/** Une ligne de compte connecté : son libellé, son état, « Reconnecter » et « Retirer » —
 *  le retrait se demande sur la ligne, jamais dans une boîte. */
function LigneCompte({ compte, etat, confirmer }: { compte: Compte } & OutilsFiche) {
  const [demande, setDemande] = useState(false);
  const geste = useGeste();
  const vue = MOTS_ETAT[compte.etat];

  function retirer() {
    ecrireJson(etat, K.comptes, comptesDe(etat).filter((c) => !memeCompte(c, compte)));
    setDemande(false);
    confirmer(`Compte « ${compte.libelle} » retiré.`);
  }

  function reconnecter() {
    geste.lancer(() => {
      ecrireJson(
        etat,
        K.comptes,
        comptesDe(etat).map((c) => (memeCompte(c, compte) ? { ...c, etat: "en-attente" as const } : c))
      );
      confirmer(`Reconnexion de « ${compte.libelle} » ouverte dans le navigateur — validez-la dans sa fenêtre.`);
    });
  }

  // La question se demande SEULE sur sa ligne, comme le retrait d'une clé : à côté du
  // libellé, elle se serrait à un mot par ligne en étroit (375 px).
  if (demande) {
    return (
      <li className={`${CORPS_LIGNE} ${FILET_LIGNE}`}>
        <Confirmation
          message={`Retirer le compte « ${compte.libelle} » ?`}
          libelle="Retirer"
          surAnnulation={() => setDemande(false)}
          surConfirmation={retirer}
        />
      </li>
    );
  }
  return (
    <Ligne nom={compte.libelle}>
      <span
        className={`shrink-0 text-[12.5px] ${vue.exception ? COULEUR_EXCEPTION[vue.exception] : "text-muted-foreground"}`}
      >
        {vue.mots}
      </span>
      <Button variant="outline" size="sm" disabled={geste.enCours} onClick={reconnecter}>
        Reconnecter
      </Button>
      <Button variant="outline" size="sm" disabled={geste.enCours} onClick={() => setDemande(true)}>
        Retirer
      </Button>
    </Ligne>
  );
}

/** La fiche d'un service du catalogue « Comptes » : ce qu'il fait (au-dessus), sa
 *  catégorie, son état, ses comptes, et « Connecter » — la validation se fait dans la
 *  fenêtre du service, jamais ici. */
function FicheConnecteur({ objet, etat, confirmer }: { objet: ConnecteurDonnees } & OutilsFiche) {
  const geste = useGeste();
  const siens = comptesDe(etat).filter((compte) => compte.slug === objet.slug);
  const vue = etatDe(objet, etat);
  const attente = siens.some((compte) => compte.etat === "en-attente");

  function connecter() {
    geste.lancer(() => {
      ecrireJson(etat, K.comptes, [...comptesDe(etat), { slug: objet.slug, libelle: objet.nom, etat: "en-attente" }]);
      confirmer(`Connexion à ${objet.nom} ouverte dans le navigateur — validez-la dans sa fenêtre.`);
    });
  }

  return (
    <>
      <Section libelle="Service">
        <ul>
          <Ligne nom="Catégorie">
            <span className="text-muted-foreground">{CATEGORIES[objet.categorie] ?? "Autre"}</span>
          </Ligne>
          <Ligne nom="État">
            <span className={vue.exception ? COULEUR_EXCEPTION[vue.exception] : "text-muted-foreground"}>
              {vue.mots || "Non connecté"}
            </span>
          </Ligne>
        </ul>
      </Section>
      {siens.length > 0 && (
        <Section libelle={siens.length > 1 ? `Comptes connectés (${siens.length})` : "Compte connecté"}>
          <ul>
            {siens.map((compte) => (
              <LigneCompte key={compte.libelle} compte={compte} etat={etat} confirmer={confirmer} />
            ))}
          </ul>
        </Section>
      )}
      <Section libelle="Connexion">
        {siens.length === 0 ? (
          <>
            <p className="text-sm text-muted-foreground">Ce service n'est pas connecté.</p>
            <Button variant="primary" size="sm" className="mt-3" disabled={geste.enCours} onClick={connecter}>
              {geste.enCours ? "Ouverture…" : "Connecter"}
            </Button>
          </>
        ) : attente ? (
          <>
            <p className="text-sm text-hermes-strong">En attente d'autorisation</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => confirmer(`Fenêtre d'autorisation de ${objet.nom} ouverte.`)}
            >
              Ouvrir l'autorisation
            </Button>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">Connecté.</p>
        )}
      </Section>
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
  porteVers: PorteVers
): { titre: string; corps: ReactNode } | null {
  const objet = objetsProviders(etat).find((o) => o.donnees.id === id)?.donnees;
  if (!objet) return null;
  return {
    titre: objet.nom,
    corps: (
      <div className="max-w-[760px]">
        {objet.resume && <p className="text-sm leading-relaxed text-muted-foreground">{objet.resume}</p>}
        <FicheObjet objet={objet} etat={etat} confirmer={confirmer} fermer={fermer} porteVers={porteVers} />
      </div>
    ),
  };
}

function FicheObjet({
  objet,
  etat,
  confirmer,
  fermer,
  porteVers,
}: { objet: ObjetDonnees } & OutilsFiche & { fermer: () => void; porteVers: PorteVers }) {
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
      return <FicheModelesLocaux etat={etat} confirmer={confirmer} porteVers={porteVers} />;
  }
}

// ── Upload ───────────────────────────────────────────────────────────────────────

type Sorte = "fournisseur" | "service";

/** Le pied d'un formulaire d'ajout : LE geste de l'écran, un seul bouton plein. */
function PiedAjout({ bloque, surAjout }: { bloque: boolean; surAjout: () => void }) {
  return (
    <div className="mt-4 flex justify-end">
      <Button variant="primary" size="sm" disabled={bloque} onClick={surAjout}>
        Ajouter
      </Button>
    </div>
  );
}

/** Ce qu'il faut savoir avant d'ajouter : un doublon, une adresse sans https. */
function avisAjout(etat: EtatPartage, nom: string, adresse: string | null) {
  // Les 61 services du catalogue « Comptes » ne comptent pas : un fournisseur peut
  // porter le même nom qu'un service en ligne.
  const dejaLa =
    nom !== "" &&
    objetsProviders(etat).some(
      (o) => !estConnecteur(o) && o.donnees.nom.toLowerCase() === nom.toLowerCase()
    );
  return { dejaLa, adresseValide: adresse === null || ADRESSE_HTTP.test(adresse.trim()) };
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
    <Ligne nom="Fournisseur">
      <Select value={valeur} onValueChange={surChoix}>
        <SelectTrigger aria-label="Fournisseur" className="h-8 w-[340px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Fournisseurs connus</SelectLabel>
            {CATALOGUE.map((c) => (
              <SelectItem key={c.nom} value={c.nom}>
                {c.nom}
              </SelectItem>
            ))}
          </SelectGroup>
          <SelectSeparator />
          <SelectItem value={AUTRE}>Autre — adresse personnalisée</SelectItem>
        </SelectContent>
      </Select>
    </Ligne>
  );
}

/** Le geste : la fiche du fournisseur naît, son adresse est la sienne — personnelle
 *  seulement si elle diffère de celle du catalogue — et s'ouvre. */
function ajouterFournisseur(
  etat: EtatPartage,
  ouvrir: (id: string) => void,
  confirmer: (message: string) => void,
  entree: EntreeCatalogue | undefined,
  adresse: string
) {
  const id = idNeuf();
  const nom = entree?.nom ?? adresse.trim();
  ajouterObjet(etat, {
    id,
    nom,
    resume: entree?.accroche ?? "Fournisseur ajouté par son adresse.",
    sorte: "fournisseur",
    famille: entree?.sansCle ? "local" : "fournisseur",
    cles: [],
    strategie: "fill_first",
    adresseDefaut: entree?.adresse ?? adresse.trim(),
    testOk: entree?.testOk ?? "Clé acceptée",
    modeles: entree?.modeles ?? MODELES_ADRESSE,
    sansCle: entree?.sansCle,
  });
  if (entree && adresse.trim() !== entree.adresse) etat.changer(K.adresse(id), adresse.trim());
  ouvrir(`providers:fiche:${id}`);
  confirmer(
    entree?.sansCle ? `${nom} ajouté — aucune clé nécessaire.` : `${nom} ajouté — ajoutez maintenant votre clé.`
  );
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
          nom={autre ? "Adresse du fournisseur" : "Adresse"}
          valeur={adresse}
          placement="https://…"
          mono
          refuse={
            !dejaLa && adresse.trim() !== "" && !adresseValide
              ? "https requis (http sur cette machine seulement)."
              : null
          }
          surChangement={setAdresse}
          surValidation={() => {
            if (!dejaLa && adresseValide) ajouterFournisseur(etat, ouvrir, confirmer, entree, adresse);
          }}
        />
        {dejaLa && <Refus texte={`${nom} est déjà dans la liste.`} />}
      </ul>
      <PiedAjout
        bloque={dejaLa || !adresseValide}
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

  function ajouter() {
    const id = idNeuf();
    ajouterObjet(etat, { id, nom, resume: "", sorte: "service", famille: "service", cles: [], testOk: "Clé active" });
    ouvrir(`providers:fiche:${id}`);
    confirmer(`${nom} ajouté — ajoutez sa clé.`);
  }

  return (
    <>
      <ul>
        <ChampAAjouter
          nom="Nom ou adresse"
          valeur={saisie}
          placement="ex. tavily"
          refuse={null}
          surChangement={setSaisie}
          surValidation={() => {
            if (nom !== "" && !dejaLa) ajouter();
          }}
        />
        {dejaLa && <Refus texte={`${nom} est déjà dans la liste.`} />}
      </ul>
      <PiedAjout bloque={nom === "" || dejaLa} surAjout={ajouter} />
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
        aria-label="Qu'ajouter"
      >
        <ToggleGroupItem value="fournisseur">Fournisseur</ToggleGroupItem>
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
