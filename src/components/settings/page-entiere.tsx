"use client";

// La page entière des Paramètres (DESIGN-EPURE §30–§31) : le contenu d'une
// entrée en page entière — « ‹ Retour » ramène au chat, puis le titre de
// l'entrée et son corps. Lot 1 du panneau réel : la coquille. « Providers »
// héberge les deux panneaux actuels (Fournisseurs, Clés de services) jusqu'à
// sa grille (lot 2) ; « Skills » n'a pas encore de source (lot 3) et le dit
// par sa pastille — rien de faux à l'écran.
import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";
import { Pastille } from "@/components/settings/bits";
import { entreeDe, type SectionIdPage } from "@/components/settings/entrees";
import { ProvidersSection } from "@/components/settings/providers-section";
import type { ProvidersApi } from "@/hooks/use-providers";

type OutilsPage = { api: ProvidersApi };

/** Ce qu'une entrée en page entière dessine : à côté du titre, puis son corps. */
type EcranPage = { aCoteDuTitre?: ReactNode; corps: ReactNode };

function SkillsAVenir(): EcranPage {
  return { aCoteDuTitre: <Pastille tone="off" label="à venir" />, corps: null };
}

/** Les panneaux actuels tiennent en 760 px, comme une fiche. */
function ProvidersActuels({ api }: OutilsPage): EcranPage {
  return {
    corps: (
      <div className="mt-4 max-w-[760px] space-y-8 [&>*:first-child]:mt-0">
        <ProvidersSection kind="llm" api={api} />
        <ProvidersSection kind="service" api={api} />
      </div>
    ),
  };
}

const CONTENUS: Record<SectionIdPage, (outils: OutilsPage) => EcranPage> = {
  skills: SkillsAVenir,
  providers: ProvidersActuels,
};

export function PageEntiere({
  section,
  api,
  onRetour,
}: OutilsPage & {
  section: SectionIdPage;
  /** Ramène au chat : la page se referme. */
  onRetour: () => void;
}) {
  const ecran = CONTENUS[section]({ api });
  return (
    <>
      <button
        type="button"
        onClick={onRetour}
        className="-ml-2 mb-3 inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground dark:hover:bg-muted/60"
      >
        <ChevronLeft aria-hidden="true" className="size-4" />
        Retour
      </button>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1.5">
        <h1 className="text-[19px] font-bold tracking-tight">{entreeDe(section)?.label}</h1>
        {ecran.aCoteDuTitre}
      </div>
      {ecran.corps}
    </>
  );
}
