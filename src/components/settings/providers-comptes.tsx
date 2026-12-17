"use client";

// La maison « Comptes » de Providers (lot 5 : DESIGN-EPURE §36) : ses tuiles
// et la fiche d'un connecteur. Le catalogue (61 connecteurs au 17/12) vient
// du portail Nous par le moteur (`connectors.catalog`) ; une carte non
// connectée prend la teinte atténuée (285). « Connecter » ouvre l'opération
// chez le moteur, qui crée l'identité invitée au besoin et rend le lien
// d'autorisation à ouvrir dans le navigateur ; l'opération se suit jusqu'à
// son règlement. Un compte existant se reconnecte ou se retire (confirmation
// sur sa ligne). L'écran ne montre que ce que le moteur dit : jamais de jeton.

import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Confirmation, Ligne, Section } from "@/components/settings/grille-commun";
import {
  COULEUR_EXCEPTION,
  MOTS_COMPTE,
  porteDe,
  type ObjetGrille,
} from "@/components/settings/providers-objets";
import type { CompteCible, CompteHote } from "@/lib/chat-types";
import type { ComptesApi } from "@/hooks/use-comptes";

export type ObjetCompte = Extract<ObjetGrille, { sorte: "compte" }>;

/** L'état d'une cible d'opération en mots (le vocabulaire du moteur). */
const MOTS_CIBLE: Record<string, string> = {
  pending: "En préparation",
  initiated: "En attente d'autorisation",
  connected: "Connecté",
  skipped: "Ignoré",
  failed: "Échec",
  expired: "Autorisation expirée",
  not_connected: "Non connecté",
};

const motsCible = (cible: CompteCible) =>
  cible.resolved ? "Connecté" : (MOTS_CIBLE[cible.state] ?? (cible.state || "…"));

/** Ouvre le lien d'autorisation rendu par le moteur (lien du portail, jamais
 *  un secret) dans un onglet ; sans lien, ne fait rien. */
function ouvrirLien(url: string | null | undefined) {
  if (!url || typeof window === "undefined") return;
  window.open(url, "_blank", "noopener");
}

/** La tuile d'un connecteur : son nom, son état s'il est connecté (ou en
 *  attente, ou à reconnecter), sa description sur deux lignes. Non connectée,
 *  elle prend la teinte atténuée (285). Un BOUTON qui porte l'id de sa porte :
 *  le « ‹ » lui rend le focus. */
export function TuileCompte({
  objet,
  surOuverture,
}: {
  objet: ObjetCompte;
  surOuverture: () => void;
}) {
  const attenuee = !objet.connecte;
  return (
    <button
      type="button"
      id={porteDe(objet.id)}
      data-tuile={objet.connecteur.slug}
      data-connecte={objet.connecte ? "oui" : "non"}
      onClick={surOuverture}
      className={`cursor-pointer rounded-lg border px-4 py-3 text-left transition-colors hover:border-foreground/25 ${
        attenuee ? "border-border/70 bg-muted/40 hover:bg-muted/60" : "border-border hover:bg-foreground/[3%]"
      }`}
    >
      <span className="flex min-w-0 items-baseline gap-2">
        <span className={`min-w-0 flex-1 truncate text-sm font-medium ${attenuee ? "text-muted-foreground" : ""}`}>
          {objet.nom}
        </span>
        {objet.mots && (
          <span
            className={`shrink-0 text-[12.5px] ${objet.exception ? COULEUR_EXCEPTION[objet.exception] : "text-muted-foreground"}`}
          >
            {objet.mots}
          </span>
        )}
      </span>
      <span className="mt-1.5 line-clamp-2 text-[12.5px] leading-snug text-muted-foreground">
        {objet.connecteur.description}
      </span>
    </button>
  );
}

/** Le lien d'autorisation d'une opération en cours (absent une fois réglée). */
function LienAutorisation({ cible }: { cible: CompteCible | null }) {
  if (!cible?.connectUrl || cible.resolved) return null;
  return (
    <a
      href={cible.connectUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
    >
      Ouvrir l'autorisation
      <ExternalLink aria-hidden="true" className="size-3.5" />
    </a>
  );
}

/** La couleur de l'état d'un compte : actif = neutre, en attente = l'action,
 *  le reste = l'erreur (le moteur n'a pas abouti). */
function teinteEtat(compte: CompteHote): string {
  if (compte.status === "active") return "text-muted-foreground";
  return compte.status === "pending" ? COULEUR_EXCEPTION.action : COULEUR_EXCEPTION.erreur;
}

/** Une ligne de compte connecté : son nom, son état, « Reconnecter » et
 *  « Retirer » (la confirmation se demande sur la ligne, jamais en boîte). */
function LigneCompte({
  compte,
  api,
  dire,
}: {
  compte: CompteHote;
  api: ComptesApi;
  dire: (message: string) => void;
}) {
  const [demande, setDemande] = useState(false);
  const [enCours, setEnCours] = useState(false);
  const nom = compte.label || compte.alias || compte.connector;
  const etat = MOTS_COMPTE[compte.status] ?? compte.status;

  async function reconnecter() {
    setEnCours(true);
    const res = await api.reconnecter(compte.connector, compte.connectionId);
    setEnCours(false);
    if ("error" in res) {
      dire(`Reconnexion refusée — ${res.error}`);
      return;
    }
    ouvrirLien(res.connexion.targets.find((cible) => cible.name === compte.connector)?.connectUrl);
  }

  async function retirer() {
    setEnCours(true);
    const res = await api.retirer(compte.connectionId);
    setEnCours(false);
    setDemande(false);
    dire("ok" in res ? `Compte « ${nom} » retiré.` : `Retrait refusé — ${res.error}`);
  }

  return (
    <Ligne nom={nom}>
      <span className={`shrink-0 text-[12.5px] ${teinteEtat(compte)}`}>{etat}</span>
      {demande ? (
        <Confirmation
          message={`Retirer le compte « ${nom} » ?`}
          libelle="Retirer"
          surAnnulation={() => setDemande(false)}
          surConfirmation={() => void retirer()}
        />
      ) : (
        <>
          <Button variant="outline" size="sm" disabled={enCours} onClick={() => void reconnecter()}>
            Reconnecter
          </Button>
          <Button variant="outline" size="sm" disabled={enCours} onClick={() => setDemande(true)}>
            Retirer
          </Button>
        </>
      )}
    </Ligne>
  );
}

/** Le geste de connexion : sans opération, le bouton « Connecter » ; avec une
 *  opération, son état en mots, son lien d'autorisation, et « Réessayer » une
 *  fois réglée sans succès. */
function BlocConnexion({
  cible,
  regle,
  enCours,
  refus,
  surConnecter,
}: {
  cible: CompteCible | null;
  /** L'opération qui porte cette cible est réglée (le moteur a fini d'attendre). */
  regle: boolean;
  enCours: boolean;
  refus: string | null;
  surConnecter: () => void;
}) {
  if (cible?.resolved) {
    return <p className="text-sm text-muted-foreground">Connecté — le moteur voit ce compte.</p>;
  }
  if (cible) {
    const echec = cible.state === "failed" || cible.state === "expired";
    return (
      <div className="space-y-2.5">
        <p className={`text-sm ${echec ? "text-destructive" : "text-hermes-strong"}`}>{motsCible(cible)}</p>
        {cible.detail && (
          <p className="text-[12.5px] leading-relaxed text-muted-foreground">{cible.detail}</p>
        )}
        {cible.instructions && (
          <p className="text-[12.5px] leading-relaxed text-muted-foreground">{cible.instructions}</p>
        )}
        <LienAutorisation cible={cible} />
        {(regle || echec) && (
          <div>
            <Button variant="outline" size="sm" disabled={enCours} onClick={surConnecter}>
              Réessayer
            </Button>
          </div>
        )}
        {refus && <p className="text-[12.5px] text-destructive">{refus}</p>}
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">Ce connecteur n'est pas connecté.</p>
      <Button variant="default" size="sm" disabled={enCours} onClick={surConnecter}>
        {enCours ? "Ouverture…" : "Connecter"}
      </Button>
      {refus && <p className="text-[12.5px] text-destructive">{refus}</p>}
    </div>
  );
}

/** La fiche d'un connecteur : ce qu'il fait, sa catégorie, son état, ses
 *  comptes connectés (reconnexion, retrait), puis « Connecter ». */
export function FicheCompte({
  objet,
  api,
  dire,
}: {
  objet: ObjetCompte;
  api: ComptesApi;
  dire: (message: string) => void;
}) {
  const slug = objet.connecteur.slug;
  const [refus, setRefus] = useState<string | null>(null);
  const cible = api.operation?.targets.find((t) => t.name === slug) ?? null;
  const regle = api.operation?.settled === true;
  const enCours = api.enCours === slug;

  async function connecter() {
    setRefus(null);
    const res = await api.connecter(slug);
    if ("error" in res) {
      setRefus(res.error);
      return;
    }
    ouvrirLien(res.connexion.targets.find((t) => t.name === slug)?.connectUrl);
  }

  return (
    <div className="max-w-[760px]">
      <p className="text-sm leading-relaxed text-muted-foreground">
        {objet.connecteur.description || "Aucune description au catalogue."}
      </p>
      <Section libelle="Connecteur">
        <ul>
          <Ligne nom="Catégorie">
            <span className="text-muted-foreground">{objet.connecteur.category || "Sans catégorie"}</span>
          </Ligne>
          <Ligne nom="État">
            <span className={objet.exception ? COULEUR_EXCEPTION[objet.exception] : "text-muted-foreground"}>
              {objet.mots || "Non connecté"}
            </span>
          </Ligne>
        </ul>
      </Section>
      {objet.comptes.length > 0 && (
        <Section libelle={`Comptes connectés (${objet.comptes.length})`}>
          <ul>
            {objet.comptes.map((compte) => (
              <LigneCompte key={compte.connectionId} compte={compte} api={api} dire={dire} />
            ))}
          </ul>
        </Section>
      )}
      <Section libelle="Connexion">
        <BlocConnexion cible={cible} regle={regle} enCours={enCours} refus={refus} surConnecter={() => void connecter()} />
      </Section>
    </div>
  );
}
