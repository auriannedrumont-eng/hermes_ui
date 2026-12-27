"use client";
// Le rendu des entrées dessinées depuis leurs données : la ligne de réglage et ses sept formes, les
// groupes et les écrans, les renvois, les commandes du bas. L'état est lu par `outils.etat`, une clé
// par ligne (etat-reglages.ts) ; la source fournit les entrées, les gestes et les grilles (source.ts).
import { Fragment, useState, type ComponentType } from "react";
import { Accordion } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { nombre, Etiquette, Liste, CORPS_LIGNE, Ligne, LigneObjet, COULEUR_EXCEPTION, valeurDe, PliPorte, Pli, Choix, Compteur } from "./primitives";
import { lue, cleDe, cleDeLigne, normaliser, type EtatReglages } from "./etat-reglages";
import type { OutilsEntree, OutilsLigne } from "./source";
import { BoutonSave } from "./ecrans-hermes";
import { estReglee, estModifiee } from "./ecarts-origine";
import { ancrePli, ancreLigne, ANCRE_TITRE_ENTREE } from "./recherche-reglages";
import type { Exception, Valeur, EtatLecture, CibleRenvoi, ElementListe, LigneAjout, LigneEcran, GroupeDonnee, GroupeEcran, PliDonnee, BoutonPied, EcranDonnee, LienEcran, EntreeDonnees, OptionChoix } from "./donnees-types";
import type { OutilsGrille } from "./explorateur-skills";

/** Les options d'un menu : une liste, ou ce que l'état en laisse (une voix sans le modèle de l'autre). */
export function optionsDe(ligne: Extract<LigneEcran, { kind: "choix" }>, etat: EtatLecture): OptionChoix[] {
  return typeof ligne.options === "function" ? ligne.options(etat) : ligne.options;
}

// ── Les neuf autres entrées, dessinées depuis leurs données ──────────────
// Mêmes composants que l'entrée « Hermes » — Pli, Liste, Ligne, Choix,
// Compteur et les composants shadcn déjà utilisés dans la page. La ligne garde
// sa règle ; les valeurs sont interactives : l'état est local à la page, une
// clé par ligne.

/** Un réglage qui attend le dit en bas du volet ; la valeur se retient à sa clé. Dans un écran,
 *  un réglage changé allume son « Save » (§55) — un champ de formulaire n'est pas un réglage. */
export function surChangement(outils: OutilsLigne, ligne: LigneEcran, valeur: Valeur) {
  const attente = attenteDe(outils, ligne);
  if (attente) outils.marquer(attente, outils.cle);
  outils.etat.changer(outils.cle, valeur);
  salirSiRegle(outils, ligne);
}

/** L'écran a un « Save » qui n'allume qu'à l'écart : ses réglages n'attendent pas seuls,
 *  c'est lui qui les applique — et l'attente dit un réglage, l'écran. */
export const aUnSave = (ecran: string | undefined, ecrans: Record<string, EcranDonnee>) =>
  Boolean(ecran && (ecrans[ecran]?.pied ?? []).some((bouton) => bouton.queSiEcart));

/** Ce qu'un réglage attend, dit en bas du volet — sauf dans un écran à « Save ». */
export const attenteDe = (outils: OutilsLigne, ligne: LigneEcran) =>
  ligne.attend && !aUnSave(outils.ecran, outils.ecrans) ? ligne.attend : undefined;

/** Un réglage d'écran change : son « Save » ne s'allume qu'à l'écart (§55). */
export const salirSiRegle = (outils: OutilsLigne, ligne: LigneEcran) => {
  if (outils.ecran && estReglee(ligne)) outils.salir(outils.ecran);
};

/** La commande d'une ligne : après le geste, la ligne dit `apres`, le volet dit `confirme` ;
 *  le geste peut poser la clé qu'une autre annonce lit (la mise à jour faite). */
export function surBouton(outils: OutilsLigne, ligne: Extract<LigneEcran, { kind: "bouton" }>) {
  if (ligne.apres) outils.etat.changer(`${outils.cle}:fait`, true);
  if (ligne.marque) outils.etat.changer(ligne.marque, true);
  ligne.action?.(outils.etat, outils);
  if (ligne.confirme) outils.confirmer(ligne.confirme);
}

/** Une commande de ligne : inerte par `selon`, ou parce que le moteur est éteint. */
export const commandeInerte = (inerte: boolean, outils: OutilsLigne) => inerte || outils.moteurEteint;
/** Une ligne qui écrit (`ecrit`) attend quand l'aperçu dit le moteur éteint, hors d'une entrée à lui. */
export const attendLeMoteur = (ligne: { ecrit?: boolean }, outils: { moteurArrete: boolean }) => ligne.ecrit === true && outils.moteurArrete;
/** Le nom d'une commande faite : celui d'après (« 2.4 »), sinon le sien. */
export const nomDeCommande = (ligne: Extract<LigneEcran, { kind: "bouton" }>) => ligne.nomApres ?? ligne.nom;
/** Une liste dont l'ajout est bloqué : champ vide, ou moteur éteint. */
export const ajoutBloque = (rempli: string, moteurEteint: boolean) => !rempli || moteurEteint;

/** La valeur d'une ligne : grise, sauf l'exception — qui a une couleur et toujours un mot. */
export function valeurTeintee(ligne: { valeur?: string; exception?: Exception }) {
  if (!ligne.exception || !ligne.valeur) return ligne.valeur;
  return <span className={COULEUR_EXCEPTION[ligne.exception]}>{ligne.valeur}</span>;
}

/** Une ligne de réglage dessinée depuis sa donnée : un nom, UNE chose à droite. */
/** La cible d'un lien : celle que l'état en déduit quand la ligne en a une — « Open its page »
 *  mène à la fiche du fournisseur ouvert —, sinon la sienne. */
export function cibleDuLien(
  ligne: { entree: string; ancre?: string; selonEtat?: (etat: EtatLecture) => CibleRenvoi },
  etat: EtatLecture
): CibleRenvoi {
  return ligne.selonEtat?.(etat) ?? { entree: ligne.entree, ancre: ligne.ancre };
}

export function LigneReglage({
  ligne,
  inerte = false,
  ...outils
}: { ligne: LigneEcran; inerte?: boolean } & OutilsLigne) {
  const { cle, etat } = outils;
  const ancre = ancreLigne(cle);
  const modifie = estModifiee(ligne, etat.lire(cle));
  // Ce qui écrit chez le moteur attend, moteur éteint : gris et sourd, sa place gardée (DESIGN-EPURE §59).
  const sourd = commandeInerte(inerte, outils);
  switch (ligne.kind) {
    case "valeur":
      return (
        <Ligne ancre={ancre} nom={ligne.nom} valeur={valeurTeintee({ ...ligne, valeur: valeurDe(ligne, etat) })} inerte={sourd} entier={ligne.entier} />
      );
    case "interrupteur":
      return (
        <Ligne
          ancre={ancre}
          nom={ligne.nom}
          inerte={sourd}
          modifie={modifie}
          sous={ligne.note}
          commande={
            <Switch
              checked={lue(etat, cle, ligne.valeur)}
              aria-label={ligne.nom}
              disabled={sourd}
              onCheckedChange={(v) => surChangement(outils, ligne, v)}
            />
          }
        />
      );
    case "choix":
      return (
        <Ligne
          ancre={ancre}
          nom={ligne.nom}
          inerte={sourd}
          modifie={modifie}
          sous={ligne.note}
          commande={
            <Choix
              valeur={lue(etat, cle, ligne.valeur)}
              surChangement={(v) => surChangement(outils, ligne, v)}
              options={optionsDe(ligne, outils.etat)}
              libelle={ligne.nom}
              placement={ligne.placement}
              desactive={sourd}
            />
          }
        />
      );
    case "segmente":
      return (
        <Ligne
          ancre={ancre}
          nom={ligne.nom}
          inerte={sourd}
          modifie={modifie}
          sous={ligne.note}
          commande={
            <ToggleGroup
              type="single"
              size="sm"
              disabled={sourd}
              className="flex-wrap max-sm:basis-full"
              value={lue(etat, cle, ligne.valeur)}
              onValueChange={(v) => v && surChangement(outils, ligne, v)}
              aria-label={ligne.nom}
            >
              {ligne.options.map((option) => (
                <ToggleGroupItem key={option} value={option}>
                  {option}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          }
        />
      );
    case "compteur":
      return (
        <Ligne
          ancre={ancre}
          nom={ligne.nom}
          inerte={sourd}
          modifie={modifie}
          sous={ligne.note}
          commande={
            <Compteur
              valeur={lue(etat, cle, ligne.valeur)}
              min={ligne.min}
              max={ligne.max}
              pas={ligne.pas}
              libelle={ligne.nom}
              surChangement={(v) => surChangement(outils, ligne, v)}
              desactive={sourd}
            />
          }
        />
      );
    case "curseur": {
      const n = lue(etat, cle, ligne.valeur);
      return (
        <Ligne
          ancre={ancre}
          nom={ligne.nom}
          inerte={sourd}
          modifie={modifie}
          sous={ligne.note}
          commande={
            <div className="flex w-[220px] items-center gap-3 max-sm:basis-full max-sm:w-full">
              <Slider
                value={[n]}
                onValueChange={(v) => surChangement(outils, ligne, v[0])}
                min={ligne.min}
                max={ligne.max}
                step={ligne.pas}
                aria-label={ligne.nom}
                disabled={sourd}
              />
              <span className="w-10 text-right tabular-nums">
                {n} {ligne.unite}
              </span>
            </div>
          }
        />
      );
    }
    case "texte":
      // Plusieurs lignes : une zone de texte, qui reste la seule chose à droite de sa ligne.
      if ((ligne.lignes ?? 1) > 1) {
        const texte = lue(etat, cle, ligne.valeur);
        if (ligne.max === undefined && !ligne.reset) {
          return (
            <Ligne
              ancre={ancre}
              nom={ligne.nom}
              inerte={sourd}
              modifie={modifie}
              sous={ligne.note}
              commande={
                <Textarea
                  rows={ligne.lignes}
                  value={texte}
                  onChange={(e) => surChangement(outils, ligne, e.target.value)}
                  placeholder={ligne.placement}
                  aria-label={ligne.nom}
                  disabled={sourd}
                  className="w-[420px] max-sm:basis-full max-sm:w-full"
                />
              }
            />
          );
        }
        // Bornée : la saisie s'arrête à `max`, le compte se lit sous la zone, et « Reset » rend
        // l'origine — par le chemin d'un changement, attendant et sale comme lui.
        return (
          <Ligne
            ancre={ancre}
            nom={ligne.nom}
            inerte={sourd}
            modifie={modifie}
            sous={ligne.note}
            commande={
              <div className="w-[420px] max-sm:basis-full max-sm:w-full">
                <Textarea
                  rows={ligne.lignes}
                  value={texte}
                  maxLength={ligne.max}
                  onChange={(e) => surChangement(outils, ligne, e.target.value)}
                  placeholder={ligne.placement}
                  aria-label={ligne.nom}
                  disabled={sourd}
                  className="w-full"
                />
                <div className="mt-1 flex items-center justify-end gap-4 text-[11px] text-muted-foreground">
                  {ligne.max !== undefined && (
                    <span className="tabular-nums">
                      {nombre(texte.length)} / {nombre(ligne.max)}
                    </span>
                  )}
                  {ligne.reset && (
                    <Button
                      type="button"
                      variant="link"
                      disabled={sourd || !modifie}
                      onClick={() => surChangement(outils, ligne, ligne.origine ?? ligne.valeur)}
                      className="h-auto px-0 py-0 text-[11px] font-semibold"
                    >
                      Reset
                    </Button>
                  )}
                </div>
              </div>
            }
          />
        );
      }
      return (
        <Ligne
          ancre={ancre}
          nom={ligne.nom}
          inerte={sourd}
          modifie={modifie}
          sous={ligne.note}
          commande={
            <Input
              type={ligne.masque ? "password" : "text"}
              aria-label={ligne.nom}
              placeholder={ligne.placement}
              value={lue(etat, cle, ligne.valeur)}
              maxLength={ligne.max}
              disabled={sourd}
              onChange={(e) => surChangement(outils, ligne, e.target.value)}
              className={ligne.court ? "h-8 w-24 text-right tabular-nums" : "h-8 w-72 max-sm:basis-full max-sm:w-full"}
            />
          }
        />
      );
    case "bouton":
      if (etat.lire(`${cle}:fait`)) return <Ligne ancre={ancre} nom={nomDeCommande(ligne)} valeur={ligne.apres} inerte={sourd} />;
      return (
        <Ligne
          ancre={ancre}
          nom={ligne.nom}
          sous={ligne.note}
          inerte={commandeInerte(inerte, outils)}
          commande={
            <Button variant="outline" size="sm" disabled={commandeInerte(inerte, outils)} onClick={() => surBouton(outils, ligne)}>
              {ligne.libelle}
            </Button>
          }
        />
      );
    case "porte":
      if (ligne.actif !== undefined) {
        const actif = lue(etat, cle, ligne.actif);
        return (
          <LigneObjet
            {...outils.porteVers(ligne.ecran)}
            ancre={ancre}
            nom={ligne.nom}
            valeur={actif ? undefined : <span className={COULEUR_EXCEPTION.action}>Disabled</span>}
            actif={actif}
            surActivation={(v) => surChangement(outils, ligne, v)}
          />
        );
      }
      return (
        <Ligne
          ancre={ancre}
          {...outils.porteVers(ligne.ecran)}
          nom={ligne.nom}
          valeur={valeurTeintee({ ...ligne, valeur: valeurDe(ligne, etat) })}
          inerte={sourd}
          entier={ligne.entier}
        />
      );
    case "renvoi":
      // Un lien n'écrit rien : il n'attend pas le moteur.
      return (
        <Ligne
          ancre={ancre}
          nom={ligne.nom}
          valeur={valeurTeintee({ ...ligne, valeur: ligne.valeur ?? ligne.cible })}
          renvoi={outils.vers(ligne.nom, cibleDuLien(ligne, etat))}
        />
      );
    case "ajout":
      return <LigneAjout ligne={ligne} ancre={ancre} {...outils} />;
  }
}

/** Un élément d'une liste simple : un nom, un état ; une porte quand il a son écran. */
export function LigneElement({ element, porteVers }: { element: ElementListe; porteVers: OutilsEntree["porteVers"] }) {
  if (element.ecran) return <Ligne {...porteVers(element.ecran)} nom={element.nom} valeur={element.etat} />;
  return <Ligne nom={element.nom} valeur={element.etat} />;
}

/** Un élément ajouté par le geste : un nom, son état — et sa fiche quand la liste en a une.
 *  La clé d'état retient lequel est ouvert : la fiche la lit. */
export function ElementAjoute({ nom, ligne, outils }: { nom: string; ligne: LigneAjout; outils: OutilsLigne }) {
  const ficheDe = ligne.fiche;
  if (!ficheDe) return <Ligne nom={nom} valeur={ligne.etat} />;
  const fiche = outils.porteVers(ficheDe.ecran(nom));
  return (
    <Ligne
      {...fiche}
      porte={() => {
        outils.etat.changer(ficheDe.cle, nom);
        fiche.porte();
      }}
      nom={nom}
      valeur={ligne.etat}
    />
  );
}

/** Une liste simple : un nom, un état, et UNE action « Ajouter ». */
export function LigneAjout({ ligne, ancre, ...outils }: { ligne: LigneAjout; ancre?: string } & OutilsLigne) {
  const ajoutes = outils.etat.lire(`${outils.cle}:ajouts`);
  const noms = Array.isArray(ajoutes) ? ajoutes : [];
  const vide = noms.length === 0 && (ligne.elements ?? []).length === 0 ? ligne.vide : undefined;
  const [saisie, setSaisie] = useState("");
  return (
    <>
      {(ligne.elements ?? []).map((element) => (
        <LigneElement key={element.nom} element={element} porteVers={outils.porteVers} />
      ))}
      {noms.map((nom) => (
        <ElementAjoute key={nom} nom={nom} ligne={ligne} outils={outils} />
      ))}
      {vide && (
        <li className={CORPS_LIGNE}>
          <span className="text-muted-foreground">{vide}</span>
        </li>
      )}
      <Ligne
        ancre={ancre}
        nom={ligne.nom}
        inerte={outils.moteurEteint}
        commande={
          <div className="flex items-center gap-2 max-sm:basis-full">
            <Input
              aria-label={ligne.nom}
              placeholder={ligne.placement}
              value={saisie}
              disabled={outils.moteurEteint}
              onChange={(e) => setSaisie(e.target.value)}
              className="h-8 w-64 max-sm:w-auto max-sm:flex-1"
            />
            <Button
              variant="primary"
              size="sm"
              disabled={ajoutBloque(saisie, outils.moteurEteint)}
              onClick={() => {
                outils.etat.changer(`${outils.cle}:ajouts`, [...noms, saisie]);
                if (ligne.attend) outils.marquer(ligne.attend, outils.cle);
                setSaisie("");
              }}
            >
              {ligne.libelle}
            </Button>
          </div>
        }
      />
    </>
  );
}

/** Une recherche filtre les lignes sur leur nom, une catégorie sur leur sujet ;
 *  l'ajout d'une liste reste toujours ; une ligne conditionnelle (`si`) ne se montre que si sa
 *  condition tient — cachée, elle garde son rang et sa clé. */
export function lignesFiltrees(lignes: LigneEcran[], terme: string, categorie: string, etat: EtatLecture) {
  return lignes
    .map((ligne, indice) => ({ ligne, indice }))
    .filter(({ ligne }) => montree(ligne, etat))
    .filter(
      ({ ligne }) =>
        ligne.kind === "ajout" ||
        ((!terme || normaliser(ligne.nom).includes(terme)) &&
          (!categorie || ligne.categorie === categorie))
    );
}

/** Une ligne conditionnelle ne se montre que si sa condition tient. */
export const montree = (ligne: LigneEcran, etat: EtatLecture) => !ligne.si || ligne.si(etat);

/** Un groupe d'un écran, après la recherche et le filtre. */
export type GroupeVisible = {
  indice: number;
  libelle?: string;
  ferme?: boolean;
  valeur?: string;
  complement?: GroupeEcran["complement"];
  lignes: { ligne: LigneEcran; indice: number }[];
  sousGroupes: { libelle: string; lignes: { ligne: LigneEcran; indice: number }[] }[];
};

/** Un groupe reste à l'écran quand une de ses lignes passe le filtre, ou qu'il porte un bloc dessiné à la main. */
export const aDuContenu = (groupe: GroupeVisible) =>
  Boolean(groupe.complement) || groupe.lignes.length > 0 || groupe.sousGroupes.some((sous) => sous.lignes.length > 0);

/** Le bloc dessiné à la main d'un groupe d'écran (la liste des documents générés), sous ses lignes. */
export function ComplementDe({ groupe, etat }: { groupe: GroupeVisible; etat: EtatReglages }) {
  const Bloc = groupe.complement;
  if (!Bloc) return null;
  return <Bloc etat={etat} />;
}

/** Les groupes encore visibles après la recherche et le filtre, et s'il reste un résultat. */
export function groupesFiltres(groupes: GroupeEcran[], terme: string, categorie: string, etat: EtatLecture) {
  const visibles: GroupeVisible[] = groupes.map((groupe, indice) => ({
    indice,
    libelle: groupe.libelle,
    ferme: groupe.ferme,
    valeur: groupe.valeur,
    complement: groupe.complement,
    lignes: lignesFiltrees(groupe.lignes, terme, categorie, etat),
    sousGroupes: (groupe.sousGroupes ?? []).map((sous) => ({
      libelle: sous.libelle,
      lignes: lignesFiltrees(sous.lignes, terme, categorie, etat),
    })),
  }));
  const restants = visibles.filter(aDuContenu);
  const resultat = restants.some((groupe) =>
    [...groupe.lignes, ...groupe.sousGroupes.flatMap((sous) => sous.lignes)].some(
      ({ ligne }) => ligne.kind !== "ajout"
    )
  );
  return { groupes: restants, vide: (terme !== "" || categorie !== "") && !resultat };
}

/** Les lignes d'un groupe d'écran, chacune gardant son état par sa clé. */
export function LignesGroupe({
  lignes,
  prefixe,
  ecran,
  ...outils
}: {
  lignes: { ligne: LigneEcran; indice: number }[];
  prefixe: string;
  ecran?: string;
} & OutilsEntree) {
  return (
    <>
      {lignes.map(({ ligne, indice }) => (
        <LigneReglage
          key={indice}
          ligne={ligne}
          cle={cleDeLigne(ligne, prefixe, indice)}
          ecran={ecran}
          inerte={estInerte(lignes.map(({ ligne: l }) => l), ligne, prefixe, outils.etat, indice) || attendLeMoteur(ligne, outils)}
          {...outils}
        />
      ))}
    </>
  );
}

/** Un groupe d'un écran : ses lignes, ou un sous-groupe par projet (les skills créés
 *  pour un projet se lisent par projet, DESIGN-EPURE §16). */
export function GroupeEcranVisible({
  groupe,
  ecran,
  ...outils
}: {
  groupe: GroupeVisible;
  ecran: string;
} & OutilsEntree) {
  const cle = cleDe(ecran, groupe.indice);
  if (groupe.sousGroupes.length === 0) {
    return (
      <Liste libelle={groupe.libelle}>
        <LignesGroupe lignes={groupe.lignes} prefixe={cle} ecran={ecran} {...outils} />
      </Liste>
    );
  }
  return (
    <>
      <div className="mt-6">
        {groupe.libelle && <Etiquette>{groupe.libelle}</Etiquette>}
        {groupe.lignes.length > 0 && (
          <ul>
            <LignesGroupe lignes={groupe.lignes} prefixe={cle} ecran={ecran} {...outils} />
          </ul>
        )}
      </div>
      {groupe.sousGroupes.map((sous, indice) => (
        <Liste key={sous.libelle} libelle={sous.libelle}>
          <LignesGroupe lignes={sous.lignes} prefixe={cleDe(cle, "sous", indice)} ecran={ecran} {...outils} />
        </Liste>
      ))}
    </>
  );
}

/** La note du bas d'un écran : la taille de la liste quand l'écran en donne une
 *  (« 18 sur 230 »), puis ce que la note dit. Un skill d'un pli fermé compte :
 *  il fait partie de ce que le filtre laisse. */
export function NoteEcran({ ecran, affiches }: { ecran: EcranDonnee; affiches: number }) {
  if (!ecran.note) return null;
  return (
    <p className="mt-4 text-[12.5px] text-muted-foreground">
      {ecran.total !== undefined && `${nombre(affiches)} of ${nombre(ecran.total)} · `}
      {ecran.note}
    </p>
  );
}

/** Le corps d'un écran dessiné depuis ses données : les mêmes lignes que dans un pli.
 *  Un filtre restreint la liste à une catégorie ; un groupe « ferme » (le Moteur)
 *  reste un pli fermé au repos. */
export function EcranCorps({ ecran, ...outils }: { ecran: EcranDonnee } & OutilsEntree) {
  const cleTerme = `${ecran.id}:recherche`;
  const terme = normaliser(lue(outils.etat, cleTerme, ""));
  const filtre = ecran.filtre;
  const choixFiltre = filtre ? lue(outils.etat, `${ecran.id}:categorie`, filtre.defaut) : "";
  const categorie = filtre && choixFiltre !== filtre.defaut ? choixFiltre : "";
  const { groupes, vide } = groupesFiltres(ecran.groupes, terme, categorie, outils.etat);
  const affiches = groupes.reduce(
    (n, groupe) =>
      n +
      groupe.lignes.filter(({ ligne }) => ligne.kind !== "ajout").length +
      groupe.sousGroupes.reduce(
        (m, sous) => m + sous.lignes.filter(({ ligne }) => ligne.kind !== "ajout").length,
        0
      ),
    0
  );
  const [pliFerme, setPliFerme] = useState("");
  const ouverts = groupes.filter((groupe) => !groupe.ferme);
  const fermes = groupes.filter((groupe) => groupe.ferme);
  return (
    <>
      {ecran.resume && <p className="mt-3 text-sm text-muted-foreground">{ecran.resume}</p>}
      {ecran.recherche && (
        <Liste>
          <Ligne
            nom="Search"
            commande={
              <Input
                aria-label="Search"
                placeholder={ecran.recherche}
                value={lue(outils.etat, cleTerme, "")}
                onChange={(e) => outils.etat.changer(cleTerme, e.target.value)}
                className="h-8 w-56 max-sm:basis-full"
              />
            }
          />
        </Liste>
      )}
      {filtre && (
        <Liste>
          <Ligne
            nom={filtre.nom}
            commande={
              <Choix
                valeur={choixFiltre}
                surChangement={(v) => outils.etat.changer(`${ecran.id}:categorie`, v)}
                options={filtre.options}
                libelle={filtre.nom}
              />
            }
          />
        </Liste>
      )}
      {vide && <p className="mt-6 text-[12.5px] text-muted-foreground">No results.</p>}
      {ouverts.map((groupe) => (
        <Fragment key={groupe.indice}>
          <GroupeEcranVisible groupe={groupe} ecran={ecran.id} {...outils} />
          <ComplementDe groupe={groupe} etat={outils.etat} />
        </Fragment>
      ))}
      {fermes.length > 0 && (
        <div className="mt-6">
          <Accordion type="single" collapsible value={pliFerme} onValueChange={setPliFerme} className="w-full">
            {fermes.map((groupe) => (
              <Pli
                key={groupe.indice}
                id={`${ecran.id}:ferme-${groupe.indice}`}
                titre={groupe.libelle ?? ""}
                valeur={groupe.valeur ?? ""}
              >
                <ul>
                  <LignesGroupe lignes={groupe.lignes} prefixe={cleDe(ecran.id, groupe.indice)} ecran={ecran.id} {...outils} />
                </ul>
              </Pli>
            ))}
          </Accordion>
        </div>
      )}
      {ecran.note && <NoteEcran ecran={ecran} affiches={affiches} />}
    </>
  );
}

/** « Update all » (ou « Roll back ») : chaque commande de l'écran est faite — ou revient — avec
 *  la clé qu'elle pose. */
export function marquerFait(ecran: EcranDonnee, etat: EtatReglages, fait = true) {
  ecran.groupes.forEach((groupe, gi) => {
    groupe.lignes.forEach((ligne, li) => {
      if (ligne.kind !== "bouton" || !ligne.apres) return;
      etat.changer(`${cleDeLigne(ligne, ecran.id, gi, li)}:fait`, fait);
      if (ligne.marque) etat.changer(ligne.marque, fait);
    });
  });
}

/** Ce que dit une commande après son geste : ses mots, ou ce que l'état en déduit (le nom
 *  du skill créé — lu AVANT que le geste n'efface le champ). */
export const noteDe = (bouton: BoutonPied, etat: EtatLecture) =>
  typeof bouton.apres === "function" ? bouton.apres(etat) : bouton.apres;

/** Le geste d'une commande d'écran : tout l'écran, la clé qu'elle pose, ce qu'elle fait dans la
 *  page, et l'effet qu'elle attend. */
export function fairePied(bouton: BoutonPied, ecran: EcranDonnee, outils: OutilsEntree) {
  if (bouton.tout) marquerFait(ecran, outils.etat);
  if (bouton.marque) outils.etat.changer(bouton.marque, true);
  bouton.action?.(outils.etat, ecran, outils);
  if (bouton.ouvre) outils.ouvrir(bouton.ouvre);
  if (bouton.attend) outils.enregistrer(bouton.attend, ecran.id);
}

/** Une commande d'écran : ce qu'elle refuse (le mot du refus, rien si elle passe), son geste,
 *  puis sa note. */
export function surPied(bouton: BoutonPied, ecran: EcranDonnee, outils: OutilsEntree): string | null {
  const refus = bouton.refus?.(outils.etat);
  if (refus) return refus;
  const apres = noteDe(bouton, outils.etat);
  fairePied(bouton, ecran, outils);
  if (apres) outils.confirmer(apres);
  return null;
}

/** Ce que l'écran retient de ses lignes : dès que ça change, un refus s'efface. */
export function empreinteDe(ecran: EcranDonnee, etat: EtatReglages): string {
  return JSON.stringify(
    ecran.groupes.flatMap((groupe, gi) =>
      groupe.lignes.map((ligne, li) => etat.lire(cleDeLigne(ligne, ecran.id, gi, li)))
    )
  );
}

/** Les commandes d'un écran que leur condition laisse voir. */
export const boutonsVisibles = (ecran: EcranDonnee, etat: EtatLecture) =>
  (ecran.pied ?? []).filter((bouton) => !bouton.si || bouton.si(etat));

/** Le refus d'une commande : dit sous les lignes, effacé dès que l'écran retient autre chose. */
export function useRefus(empreinte: string) {
  const [vue, setVue] = useState(empreinte);
  const [refus, setRefus] = useState<string | null>(null);
  // « adjust state on prop change » : le refus appartient à l'état d'avant.
  if (vue !== empreinte) {
    setVue(empreinte);
    setRefus(null);
  }
  return [refus, setRefus] as const;
}

/** Une commande d'écran : « Save » ne s'allume qu'à l'écart (§55) ; moteur éteint, elle attend. */
export function CommandeEcran({
  bouton,
  ecran,
  surRefus,
  ...outils
}: { bouton: BoutonPied; ecran: EcranDonnee; surRefus: (refus: string | null) => void } & OutilsEntree) {
  if (bouton.queSiEcart) {
    return (
      <BoutonSave
        enAttente={outils.enAttente(ecran.id) && !outils.moteurEteint}
        surEnregistrement={() => surPied(bouton, ecran, outils)}
      />
    );
  }
  return (
    <Button
      variant={bouton.variante === "plein" ? "primary" : "outline"}
      size="sm"
      disabled={outils.moteurEteint || attendLeMoteur(bouton, outils)}
      onClick={() => surRefus(surPied(bouton, ecran, outils))}
    >
      {bouton.libelle}
    </Button>
  );
}

/** Les commandes d'un écran : un seul bouton plein par écran ; un refus se dit sous les lignes,
 *  à la couleur d'erreur. */
export function PiedEcran({ ecran, ...outils }: { ecran: EcranDonnee } & OutilsEntree) {
  const boutons = boutonsVisibles(ecran, outils.etat);
  const [refus, setRefus] = useRefus(empreinteDe(ecran, outils.etat));
  if (boutons.length === 0) return null;
  return (
    <div className="mt-6 space-y-2">
      {refus && <p className="text-[12.5px] text-destructive">{refus}</p>}
      <div className="flex items-center justify-end gap-2">
        {boutons.map((bouton) => (
          <CommandeEcran key={bouton.libelle} bouton={bouton} ecran={ecran} surRefus={setRefus} {...outils} />
        ))}
      </div>
    </div>
  );
}

export type PropsEntree = { entree: EntreeDonnees; pli: string; surPli: (valeur: string) => void } & OutilsEntree;

/** Une ligne est inerte quand l'interrupteur qu'elle nomme (`selon`) est éteint :
 *  celui du même groupe, dont l'état vit à sa propre clé. */
export function estInerte(
  lignes: LigneEcran[],
  ligne: LigneEcran,
  prefixe: string,
  etat: EtatReglages,
  rang: number
): boolean {
  if (!ligne.selon) return false;
  const rangGouverneur = lignes.findIndex((l) => l.nom === ligne.selon && l.kind === "interrupteur");
  const gouverneur = rangGouverneur >= 0 ? lignes[rangGouverneur] : undefined;
  if (!gouverneur || gouverneur.kind !== "interrupteur" || rangGouverneur === rang) return false;
  return !lue(etat, cleDeLigne(gouverneur, prefixe, rangGouverneur), gouverneur.valeur);
}

/** Toutes les lignes d'un pli avec leur clé, groupes compris : l'interrupteur qui règne sur une ligne
 *  peut vivre dans un autre groupe (« Debate », étape d'Auto, sans « Preliminary debate »). */
export function freresDuPli(pli: PliDonnee) {
  return pli.groupes.flatMap((groupe, gi) =>
    groupe.lignes.map((ligne, rang) => ({ ligne, cle: cleDeLigne(ligne, pli.id, gi, rang) }))
  );
}

/** Les lignes d'un groupe visibles dans l'état : une ligne conditionnelle (`si`) cachée garde son rang et sa clé. */
export function lignesVisibles(lignes: GroupeDonnee["lignes"], prefixe: string, etat: EtatLecture) {
  return lignes.map((ligne, rang) => ({ ligne, cle: cleDeLigne(ligne, prefixe, rang) })).filter(({ ligne }) => montree(ligne, etat));
}

/** L'interrupteur nommé, s'il vit dans le pli : sa clé et sa valeur d'origine. */
export function gouverneurDe(freres: { ligne: LigneEcran; cle: string }[], nom: string) {
  const trouve = freres.find((f) => f.ligne.nom === nom && f.ligne.kind === "interrupteur");
  return trouve && trouve.ligne.kind === "interrupteur" ? { cle: trouve.cle, defaut: trouve.ligne.valeur } : null;
}

/** Une ligne de pli est inerte quand l'interrupteur qu'elle nomme (`selon`) est éteint, dans tout le pli. */
export function inerteDansLePli(freres: { ligne: LigneEcran; cle: string }[], ligne: LigneEcran, etat: EtatReglages): boolean {
  const gouverneur = ligne.selon ? gouverneurDe(freres, ligne.selon) : null;
  return Boolean(gouverneur && !lue(etat, gouverneur.cle, gouverneur.defaut));
}

/** Les lignes d'un pli : chacune à sa clé, avec l'inertie que lui donne `selon`. */
export function LignesPli({
  lignes,
  prefixe,
  freres,
  ...outils
}: {
  lignes: GroupeDonnee["lignes"];
  prefixe: string;
  freres: { ligne: LigneEcran; cle: string }[];
} & OutilsEntree) {
  return (
    <>
      {lignesVisibles(lignes, prefixe, outils.etat).map(({ ligne, cle }) => (
        <LigneReglage key={cle} ligne={ligne} cle={cle} inerte={inerteDansLePli(freres, ligne, outils.etat) || attendLeMoteur(ligne, outils)} {...outils} />
      ))}
    </>
  );
}

/** Les groupes d'un pli, dans l'ordre des données. */
export function GroupesDuPli({ pli, ...outils }: { pli: PliDonnee } & OutilsEntree) {
  const freres = freresDuPli(pli);
  return (
    <>
      {pli.groupes.map((groupe, gi) => (
        <Liste key={gi} libelle={groupe.libelle} note={groupe.note}>
          <LignesPli lignes={groupe.lignes} prefixe={cleDe(pli.id, gi)} freres={freres} {...outils} />
          {groupe.complement ? <groupe.complement etat={outils.etat} /> : null}
        </Liste>
      ))}
    </>
  );
}

/** Le titre d'un pli à plat qui se pose en tête de sa liste, avec sa valeur — sinon rien. */
export function enTeteDe(pliDonnee: PliDonnee) {
  if (!pliDonnee.entete) return undefined;
  return { texte: pliDonnee.titre, valeur: typeof pliDonnee.valeur === "string" ? pliDonnee.valeur : undefined };
}

/** Une entrée en liste à plat (DESIGN-EPURE §6) : ses réglages visibles sans
 *  clic, en groupes — le titre d'un pli sert d'étiquette à son premier groupe,
 *  24 px entre groupes ; en bas, du même rang, les titres qui ouvrent un écran
 *  et les plis « Avancé », fermés. */
export function EntreePlat({ entree, pli, surPli, ...outils }: PropsEntree) {
  const ferme = (pliDonnee: PliDonnee) => Boolean(pliDonnee.avance || pliDonnee.ecran);
  const avances = entree.plis.filter(ferme);
  return (
    <>
      {entree.plis
        .filter((pliDonnee) => !ferme(pliDonnee))
        .map((pliDonnee) => (
          <Fragment key={pliDonnee.id}>
            {pliDonnee.groupes.map((groupe, gi) => (
              <Liste
                key={gi}
                libelle={gi === 0 && !pliDonnee.entete ? pliDonnee.titre : groupe.libelle}
                note={groupe.note}
                entete={gi === 0 ? enTeteDe(pliDonnee) : undefined}
              >
                <LignesPli lignes={groupe.lignes} prefixe={cleDe(pliDonnee.id, gi)} freres={freresDuPli(pliDonnee)} {...outils} />
              </Liste>
            ))}
          </Fragment>
        ))}
      {avances.length > 0 && (
        <div className="mt-6">
          <Accordion type="single" collapsible value={pli} onValueChange={surPli} className="w-full">
            {avances.map((pliDonnee) =>
              pliDonnee.ecran ? (
                <PliPorte
                  key={pliDonnee.id}
                  ancre={ancrePli(entree.id, pliDonnee.id)}
                  titre={pliDonnee.titre}
                  valeur={pliDonnee.valeur}
                  etat={outils.etat}
                  inerte={outils.moteurEteint}
                  {...outils.porteVers(pliDonnee.ecran)}
                />
              ) : (
                <Pli
                  key={pliDonnee.id}
                  id={pliDonnee.id}
                  ancre={ancrePli(entree.id, pliDonnee.id)}
                  titre={pliDonnee.titre}
                  valeur={pliDonnee.valeur}
                  exception={pliDonnee.exception}
                  etat={outils.etat}
                >
                  <GroupesDuPli pli={pliDonnee} {...outils} />
                </Pli>
              ),
            )}
          </Accordion>
        </div>
      )}
    </>
  );
}

/** Une entrée du rail dessinée depuis ses données : ses plis, fermés au
 *  repos — ou une liste à plat quand elle le demande. */
export function EntreeGenerique({ entree, pli, surPli, ...outils }: PropsEntree) {
  if (entree.plat) return <EntreePlat entree={entree} pli={pli} surPli={surPli} {...outils} />;
  return (
    <Accordion type="single" collapsible value={pli} onValueChange={surPli} className="mt-2 w-full">
      {entree.plis.map((pliDonnee) => (
        <Pli
          key={pliDonnee.id}
          id={pliDonnee.id}
          ancre={ancrePli(entree.id, pliDonnee.id)}
          titre={pliDonnee.titre}
          valeur={pliDonnee.valeur}
          exception={pliDonnee.exception}
          etat={outils.etat}
        >
          <GroupesDuPli pli={pliDonnee} {...outils} />
        </Pli>
      ))}
    </Accordion>
  );
}

/** Le titre d'une entrée, et — quand sa grille est l'entrée — ses autres écrans sur une
 *  ligne de liens, à droite (DESIGN-EPURE §24) : plus de liste devant la grille. */
export function EntreeTitre({
  entree,
  etat,
  porteVers,
}: {
  entree: EntreeDonnees;
  etat: OutilsEntree["etat"];
  porteVers: OutilsEntree["porteVers"];
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1.5">
      <h1 id={ANCRE_TITRE_ENTREE} className="text-[19px] font-bold tracking-tight">
        {entree.titre}
      </h1>
      {entree.liens && <LiensEcrans liens={entree.liens} titre={entree.titre} etat={etat} porteVers={porteVers} />}
    </div>
  );
}

/** La valeur et la couleur d'un lien : celles de sa donnée, ou ce que l'état en déduit. */
export function annonceDuLien(lien: LienEcran, etat: EtatLecture): { valeur?: string; exception?: Exception } {
  return lien.annonce ? lien.annonce(etat) : { valeur: lien.valeur, exception: lien.exception };
}

/** Une ligne de liens : le nom de chaque écran, l'exception seule en couleur. Un lien est
 *  une porte : le « ‹ Retour » lui rend le focus. */
export function LiensEcrans({
  liens,
  titre,
  etat,
  porteVers,
}: {
  liens: LienEcran[];
  titre: string;
  etat: OutilsEntree["etat"];
  porteVers: OutilsEntree["porteVers"];
}) {
  return (
    <nav aria-label={`Other screens for ${titre}`} className="flex flex-wrap items-baseline gap-x-1 gap-y-1">
      {liens.map((lien, i) => {
        const { valeur, exception } = annonceDuLien(lien, etat);
        return (
        <Fragment key={lien.ecran}>
          {i > 0 && (
            <span aria-hidden="true" className="text-[12.5px] text-muted-foreground/50">
              ·
            </span>
          )}
          <button
            type="button"
            id={`porte-${lien.ecran}`}
            onClick={() => porteVers(lien.ecran).porte()}
            className="cursor-pointer rounded-md px-1.5 py-0.5 text-[12.5px] text-muted-foreground outline-none transition-colors hover:text-foreground hover:underline hover:underline-offset-4 focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {lien.nom}
            {valeur && (
              <span className={`ml-1.5 ${exception ? COULEUR_EXCEPTION[exception] : ""}`}>
                {valeur}
              </span>
            )}
          </button>
        </Fragment>
        );
      })}
    </nav>
  );
}

/** L'entrée ouverte, hors Hermes : sa grille quand elle en a une, en pleine largeur
 *  (source.grilles) ; sinon ses plis, ou sa liste à plat. */
export function EntreeOuverte({ grille, ...props }: PropsEntree & { grille?: ComponentType<OutilsGrille> }) {
  const Grille = grille;
  if (Grille) {
    return (
      <div className="mt-4">
        <Grille etat={props.etat} porteVers={props.porteVers} confirmer={props.confirmer} moteurEteint={props.moteurEteint} />
      </div>
    );
  }
  return <EntreeGenerique {...props} />;
}
