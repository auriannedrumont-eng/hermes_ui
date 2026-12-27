"use client";

// La grille de Skills réelle (lot 4) : celle de l'aperçu (explorateur-skills.tsx), alimentée par
// les listes et les gestes du service (`skills:list`, `skills:toggle`, `skills:content`,
// `skills:set-content`, `skills:uninstall`, `skills:update`). L'écran ne change pas ; seule la
// source change (07 §1.5). Les messages du service arrivent en bas du volet par `dire` (confirmer).
import { useEffect, useMemo, useRef, useState } from "react";
import { useSkills, type SkillsApi } from "@/hooks/use-skills";
import {
  CATEGORIES_SKILL,
  ORIGINES,
  SOURCE_SKILLS,
  type EtatEcran,
  type SkillApercu,
} from "@/app/parametres-apercu/donnees-ajouts";
import { GrilleSkills, type OutilsGrille, type SourceSkills } from "@/app/parametres-apercu/explorateur-skills";
import type { SkillProvenance } from "@/lib/chat-types";
import type { SkillView } from "@/lib/chat-types";
import { useEtatSource } from "./etat-source";

/** L'origine que la grille de l'aperçu connaît : « À toi », « Catalogue », « Moteur ». */
const ORIGINE_DE: Record<SkillProvenance, string> = {
  agent: "À toi",
  external: "À toi",
  hub: "Catalogue",
  bundled: "Moteur",
};

/** Un skill du moteur, dans la forme de la tuile de l'aperçu. */
export function versApercu(vue: SkillView): SkillApercu {
  return {
    nom: vue.name,
    resume: vue.description,
    origine: ORIGINE_DE[vue.provenance],
    categorie: vue.category || "Sans catégorie",
    dossier: vue.category ? `${vue.category}/${vue.name}` : vue.name,
    utilisations: vue.usage,
    actif: vue.enabled,
    moteur: vue.provenance === "bundled",
  };
}

/** Ce que la source réelle retient : la liste lue, le texte des skills ouverts, les brouillons. */
function etatDeLecran(api: SkillsApi, moteurEteint: boolean): EtatEcran {
  if (api.error) return "erreur";
  if (moteurEteint) return "moteur-eteint";
  if (!api.loaded) return "chargement";
  return api.skills.length === 0 ? "vide" : "normal";
}

/** La source de Skills : les listes du moteur et ses gestes ; un geste qui parle rend sa note. */
export function useSourceSkills(api: SkillsApi, moteurEteint: boolean): SourceSkills {
  const [contenus, setContenus] = useState<Record<string, string>>({});
  const demandes = useRef<Record<string, true>>({});

  // Les skills modifiés par l'utilisatrice : le compte de l'en-tête et le drapeau de la fiche.
  useEffect(() => {
    if (api.modifies === null) void api.lireModifies();
  }, [api]);

  const liste = useMemo(() => api.skills.map(versApercu), [api.skills]);
  const ecran = etatDeLecran(api, moteurEteint);

  const source = useMemo<SourceSkills>(() => {
    const charger = (nom: string) => {
      if (contenus[nom] !== undefined || demandes.current[nom]) return;
      demandes.current[nom] = true;
      void api.contenu(nom).then((res) => {
        const texte = res && res.contenu ? res.contenu.content : null;
        if (typeof texte === "string") setContenus((m) => ({ ...m, [nom]: texte }));
      });
    };
    const compte = (origine: string) => liste.filter((s) => s.origine === origine).length;
    return {
      liste: () => liste,
      ecran: () => ecran,
      modifies: () => (api.modifies === null ? null : api.modifies.length),
      annonceUpdates: () => ({}),
      installes: () => liste.length,
      tous: () => liste.length,
      sujets: () => {
        const presents = new Set(liste.map((s) => s.categorie));
        return CATEGORIES_SKILL.filter((c) => presents.has(c));
      },
      volume: (maison) => (ORIGINES.some((o) => o.cle === maison.cle) ? compte(maison.cle) : maison.compte),
      retire: () => false,
      actif: (skill) => skill.actif,
      basculer: (skill, actif) => void api.basculer(skill.nom, actif),
      desinstaller: (skill) => {
        void api.desinstaller(skill.nom);
        return "";
      },
      // Aucun geste réel n'ouvre un dossier : la ligne reste, la note le dit (07 §5).
      ouvrirDossier: () => "This app can't open a folder yet.",
      texte: (skill) => {
        charger(skill.nom);
        const enregistre = contenus[skill.nom] ?? "";
        return {
          originale: null,
          enregistre,
          brouillon: api.brouillons[skill.nom] ?? enregistre,
          modifieParVous: api.modifies?.includes(skill.nom) ?? false,
        };
      },
      poserBrouillon: (skill, texte) => api.setBrouillon(skill.nom, texte),
      annuler: (skill) => api.setBrouillon(skill.nom, null),
      enregistrer: (skill, texte) => {
        void api.enregistrerTexte(skill.nom, texte);
        return "Saving…";
      },
      remettre: (skill) => {
        void api.remettre(skill.nom);
        return "Restoring…";
      },
      reessayer: () => {
        api.refresh();
        return "";
      },
    };
  }, [api, liste, ecran, contenus]);

  return source;
}

/** La grille pleine largeur de Skills, dans le contrat des grilles de la bibliothèque. */
export function GrilleSkillsReelle({ porteVers, confirmer, moteurEteint }: OutilsGrille) {
  const api = useSkills(true, confirmer);
  const source = useSourceSkills(api, moteurEteint);
  const etat = useEtatSource(source, SOURCE_SKILLS);
  return <GrilleSkills etat={etat} porteVers={porteVers} confirmer={confirmer} moteurEteint={moteurEteint} source={source} />;
}
