"use client";

// « Upload » des skills (DESIGN-EPURE §20, §24, §25 ; panneau réel lot 4 :
// §34) : la recherche dans le catalogue du moteur, les skills à la une (le
// catalogue est lu à l'ouverture), et la fiche d'un skill du catalogue avant de
// l'installer. « Installer » passe par la commande du moteur (`skills:install`) :
// elle rend la main tout de suite, l'issue arrive par la note. Ce que le
// catalogue ne donne pas ne s'écrit pas : la source d'un skill à la une peut
// être injoignable ou bornée par le quota GitHub — la cause du moteur est dite.

import { useEffect, useState } from "react";
import { ChevronRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Section, Ligne, Refus } from "@/components/settings/grille-commun";
import { SILENT_SERVICE, pluriel } from "@/components/settings/providers-objets";
import { idFicheCatalogue, nomSujet, provenanceDe } from "@/components/settings/skills-objets";
import type { NavigationPage } from "@/components/settings/page-entiere";
import { nomCourt, type ReponseAck, type SkillsApi } from "@/hooks/use-skills";
import type { SkillHubEntry, SkillHubPreview, SkillSearchResult } from "@/lib/chat-types";

/** Une ligne du catalogue : le nom (ouvre la fiche), la source, « Installé »
 *  pour un skill déjà là. C'est un bouton : le retour lui rend le focus. */
function LigneCatalogue({
  entree,
  installe,
  surOuverture,
}: {
  entree: SkillHubEntry;
  installe: boolean;
  surOuverture: () => void;
}) {
  return (
    <li className="border-b border-border last:border-b-0">
      <button
        type="button"
        id={`porte-${idFicheCatalogue(entree.identifier)}`}
        data-ligne={entree.name}
        onClick={surOuverture}
        className="flex min-h-11 w-full cursor-pointer items-center gap-3 py-1.5 text-left text-sm transition-colors hover:text-foreground"
      >
        <span className="min-w-0 flex-1 truncate">
          {entree.name}
          <span className="ml-2 text-[12.5px] text-muted-foreground">{entree.source}</span>
        </span>
        {installe ? (
          <span className="shrink-0 text-[12.5px] text-muted-foreground">Installé</span>
        ) : null}
        <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      </button>
    </li>
  );
}

const identifiantsInstalles = (api: SkillsApi, resultat: SkillSearchResult | null): Set<string> =>
  new Set([...(api.catalogue?.installed ?? []), ...(resultat?.installed ?? [])].map((i) => i.identifier));

function ListeCatalogue({
  entrees,
  installes,
  nav,
}: {
  entrees: SkillHubEntry[];
  installes: Set<string>;
  nav: NavigationPage;
}) {
  return (
    <ul className="mt-1">
      {entrees.map((entree) => (
        <LigneCatalogue
          key={entree.identifier}
          entree={entree}
          installe={installes.has(entree.identifier)}
          surOuverture={() => nav.ouvrir(idFicheCatalogue(entree.identifier))}
        />
      ))}
    </ul>
  );
}

/** Le champ de recherche du catalogue : Entrée ou « Chercher » lancent la
 *  requête chez le moteur (le réseau : quelques secondes). */
function ChampRecherche({
  q,
  surQ,
  surRecherche,
  enCours,
}: {
  q: string;
  surQ: (valeur: string) => void;
  surRecherche: () => void;
  enCours: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="relative min-w-0 flex-1">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          value={q}
          onChange={(e) => surQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") surRecherche();
          }}
          placeholder="Nom dans le catalogue"
          aria-label="Nom dans le catalogue"
          className="h-9 border-border bg-background pl-9 text-sm"
        />
      </div>
      <Button variant="outline" size="sm" disabled={q.trim() === "" || enCours} onClick={surRecherche}>
        {enCours ? "Recherche…" : "Chercher"}
      </Button>
    </div>
  );
}

/** Le corps du catalogue : les résultats d'une recherche, sinon les skills à
 *  la une, sinon la phrase d'attente. */
function CorpsCatalogue({
  api,
  resultat,
  installes,
  nav,
}: {
  api: SkillsApi;
  resultat: SkillSearchResult | null;
  installes: Set<string>;
  nav: NavigationPage;
}) {
  const aLaUne = api.catalogue?.featured ?? [];
  if (resultat) {
    const muettes =
      resultat.timedOut.length > 0 ? ` · sources muettes : ${resultat.timedOut.join(", ")}` : "";
    return (
      <>
        <p className="mt-4 text-[12.5px] text-muted-foreground tabular-nums">
          {pluriel(resultat.results.length, "résultat")}
          {muettes}
        </p>
        {resultat.results.length === 0 ? (
          <p className="mt-1 text-[12.5px] text-muted-foreground">Aucun résultat.</p>
        ) : (
          <ListeCatalogue entrees={resultat.results} installes={installes} nav={nav} />
        )}
      </>
    );
  }
  if (aLaUne.length > 0) {
    return (
      <>
        <p className="mt-4 text-[12.5px] text-muted-foreground">À la une</p>
        <ListeCatalogue entrees={aLaUne} installes={installes} nav={nav} />
      </>
    );
  }
  return (
    <p className="mt-4 text-[12.5px] text-muted-foreground">
      {api.catalogue ? "Le catalogue ne propose rien à la une." : "Lecture du catalogue…"}
    </p>
  );
}

/** « Chercher » : le catalogue du moteur, quand il répond. */
async function chercherAuCatalogue(
  terme: string,
  api: SkillsApi,
  deps: {
    setEnCours: (valeur: boolean) => void;
    setErreur: (erreur: string | null) => void;
    setResultat: (resultat: SkillSearchResult) => void;
  }
) {
  if (terme === "") return;
  deps.setEnCours(true);
  deps.setErreur(null);
  const res: ReponseAck<{ recherche?: SkillSearchResult }> = await api.rechercher(terme);
  deps.setEnCours(false);
  if (res === null) return deps.setErreur(SILENT_SERVICE);
  if (res.error) return deps.setErreur(res.error);
  if (res.recherche) deps.setResultat(res.recherche);
}

/** Le catalogue : à la une tant que rien n'est cherché, les résultats ensuite. */
export function UploadSkills({ api, nav }: { api: SkillsApi; nav: NavigationPage }) {
  const [q, setQ] = useState("");
  const [resultat, setResultat] = useState<SkillSearchResult | null>(null);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const { lireCatalogue } = api;

  // Le catalogue (sources, à la une, importés) se lit quand il manque : la page
  // l'a déjà demandé à son ouverture, il arrive peut-être tout juste.
  useEffect(() => {
    if (api.catalogue) return;
    void lireCatalogue().then((res) => {
      if (res === null) setErreur(SILENT_SERVICE);
      else if (res.error) setErreur(res.error);
    });
  }, [api.catalogue, lireCatalogue]);

  const sources = api.catalogue?.sources ?? [];
  return (
    <div className="max-w-[760px]">
      <ChampRecherche
        q={q}
        surQ={setQ}
        surRecherche={() =>
          void chercherAuCatalogue(q.trim(), api, { setEnCours, setErreur, setResultat })
        }
        enCours={enCours}
      />
      {erreur && <p className="mt-2 text-[12.5px] text-destructive">{erreur}</p>}
      {sources.length > 0 && (
        <p className="mt-2 text-[12.5px] text-muted-foreground">
          {pluriel(sources.length, "source")} au catalogue
        </p>
      )}
      <CorpsCatalogue
        api={api}
        resultat={resultat}
        installes={identifiantsInstalles(api, resultat)}
        nav={nav}
      />
    </div>
  );
}

/** Le sujet d'un skill du catalogue : le moteur le nomme DANS l'identifiant
 *  officiel (« official/<sujet>/<nom> ») ; ailleurs, il n'y a pas de source. */
function sujetCatalogue(identifiant: string): string | null {
  if (!identifiant.startsWith("official/")) return null;
  const morceaux = identifiant.split("/");
  return morceaux.length >= 3 && morceaux[1] ? nomSujet(morceaux[1]) : null;
}

async function installerSkill(
  identifiant: string,
  api: SkillsApi,
  nav: NavigationPage,
  dire: (message: string) => void,
  setEnCours: (valeur: boolean) => void
) {
  setEnCours(true);
  const res = await api.installer(identifiant);
  setEnCours(false);
  if (res === null) return dire(SILENT_SERVICE);
  if (res.error) return dire(`Installation impossible — ${res.error}`);
  nav.retour();
  dire(`Installation de « ${nomCourt(identifiant)} » en cours…`);
}

/** La fiche d'un skill du catalogue (avant installation) : ce que le moteur en
 *  dit — résumé, source, provenance, sujet, fichiers, texte — puis « Installer ». */
export function FicheCatalogue({
  identifiant,
  api,
  nav,
  dire,
}: {
  identifiant: string;
  api: SkillsApi;
  nav: NavigationPage;
  dire: (message: string) => void;
}) {
  const fiche: SkillHubPreview | undefined = api.apercus[identifiant];
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);
  const { apercu } = api;

  useEffect(() => {
    if (fiche) return;
    void apercu(identifiant).then((res) => {
      if (res === null) setErreur(SILENT_SERVICE);
      else if (res.error) setErreur(res.error);
    });
  }, [fiche, identifiant, apercu]);

  if (!fiche) {
    return (
      <div className="max-w-[760px]">
        <p className="text-[12.5px] text-muted-foreground">
          {erreur ? <span className="text-destructive">{erreur}</span> : "Lecture de la fiche du catalogue…"}
        </p>
      </div>
    );
  }
  const installe = identifiantsInstalles(api, null).has(fiche.identifier);
  const sujet = sujetCatalogue(fiche.identifier);
  const source = api.catalogue?.sources.find((s) => s.id === fiche.source)?.label ?? fiche.source;
  const lignes: [string, string][] = [
    ["Source", source || "inconnue"],
    ["Provenance", provenanceDe(fiche.identifier)],
    ["Fichiers", pluriel(fiche.files.length, "fichier")],
  ];
  if (sujet) lignes.splice(2, 0, ["Sujet", sujet]);
  return (
    <div className="max-w-[760px]">
      <p className="text-sm leading-relaxed text-muted-foreground">
        {fiche.description || "Aucune description."}
      </p>
      <ul className="mt-5">
        {lignes.map(([nom, valeur]) => (
          <Ligne key={nom} nom={nom}>
            <span className="text-[12.5px] text-muted-foreground">{valeur}</span>
          </Ligne>
        ))}
      </ul>
      {fiche.skillMd && (
        <Section libelle="Texte du skill">
          <pre className="max-h-[320px] overflow-auto rounded-md border border-border bg-background p-4 font-mono text-[12.5px] leading-relaxed whitespace-pre-wrap">
            {fiche.skillMd}
          </pre>
        </Section>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        {installe ? (
          <span className="text-[12.5px] text-muted-foreground">Déjà installé — il est dans « Importé ».</span>
        ) : (
          <Button
            variant="primary"
            disabled={enCours}
            onClick={() => void installerSkill(fiche.identifier, api, nav, dire, setEnCours)}
          >
            {enCours ? "Envoi…" : "Installer"}
          </Button>
        )}
      </div>
      {erreur && <Refus texte={erreur} />}
    </div>
  );
}
