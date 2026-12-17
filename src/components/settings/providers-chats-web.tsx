"use client";

// Les fiches des chats du web (DESIGN-EPURE §22, panneau réel lot 2 : §32) :
// le navigateur de pilotage — l'ouvrir, le fermer, ses cinq réglages, la
// seule maison de ceux-ci — et un chat du web : son état réel (les sélecteurs
// du site ont été constatés sur la page vivante, ou non), l'état du
// navigateur, « Ouvrir {site} » — on s'y connecte une fois, à la main.

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Ligne, Section } from "@/components/settings/grille-commun";
import { WEBCHAT_DEFAUT, type SiteStatus, type WebchatApi, type WebchatSettings } from "@/hooks/use-webchat";

const LIGNES_PILOTES = [
  { cle: "port", nom: "Port de débogage", placement: "" },
  { cle: "plafond", nom: "Plafond de génération (s)", placement: "" },
  { cle: "veilleur", nom: "Veilleur (min d'inactivité)", placement: "" },
  { cle: "dossier", nom: "Dossier de sortie du mode Fichiers", placement: "défaut : db/webchat-out du service" },
  { cle: "chemin", nom: "Chemin du navigateur", placement: "défaut : détection automatique" },
] as const;
type ClePilote = (typeof LIGNES_PILOTES)[number]["cle"];

/** Les clés serveur des cinq réglages, dans l'ordre des lignes. */
const CLES_PILOTES: Record<ClePilote, keyof WebchatSettings> = {
  port: "fork.webchat.port",
  plafond: "fork.webchat.timeoutS",
  veilleur: "fork.webchat.idleMin",
  dossier: "fork.webchat.outDir",
  chemin: "fork.webchat.browserPath",
};

/** Ce qu'un champ vide montre quand rien n'est enregistré : le défaut connu. */
const DEFAUT_LIGNE: Record<ClePilote, string> = {
  port: String(WEBCHAT_DEFAUT.port),
  plafond: String(WEBCHAT_DEFAUT.timeoutS),
  veilleur: String(WEBCHAT_DEFAUT.idleMin),
  dossier: "",
  chemin: "",
};

/** La valeur d'un réglage telle que le champ la montre : la frappe en cours
 *  (un champ vidé reste vide), sinon la valeur enregistrée, sinon le défaut. */
function valeurPilote(webchat: WebchatApi, cle: ClePilote): string {
  const cleServeur = CLES_PILOTES[cle];
  const frappe = webchat.drafts[cleServeur];
  if (frappe !== undefined && frappe !== null) return String(frappe);
  const enregistre = webchat.settings[cleServeur];
  return enregistre === undefined || enregistre === null || enregistre === ""
    ? DEFAUT_LIGNE[cle]
    : String(enregistre);
}

/** Les pilotes du navigateur, sur place : « Enregistrer » et « Annuler » ne
 *  paraissent qu'avec une modification ; les nombres sont bornés à
 *  l'enregistrement, par le service. */
function PilotesDuNavigateur({ webchat, dire }: { webchat: WebchatApi; dire: (m: string) => void }) {
  return (
    <Section libelle="Pilotes du navigateur">
      <ul>
        {LIGNES_PILOTES.map(({ cle, nom, placement }) => (
          <Ligne key={cle} nom={nom}>
            <Input
              value={valeurPilote(webchat, cle)}
              placeholder={placement}
              aria-label={nom}
              spellCheck={false}
              inputMode={cle === "dossier" || cle === "chemin" ? undefined : "numeric"}
              disabled={!webchat.settingsLoaded}
              onChange={(e) =>
                webchat.setDrafts((d) => ({ ...d, [CLES_PILOTES[cle]]: e.target.value }))
              }
              className={`h-8 w-[340px] max-w-full ${cle === "dossier" || cle === "chemin" ? "font-mono" : "tabular-nums"} text-[12.5px]`}
            />
          </Ligne>
        ))}
      </ul>
      {!webchat.settingsLoaded && (
        <p className="mt-2 text-[12.5px] text-muted-foreground" role="alert">
          {webchat.loadError
            ? "Le service n'a pas répondu — la configuration enregistrée n'est pas chargée ; l'enregistrement est bloqué pour ne pas écraser les vraies valeurs par des défauts."
            : "Lecture de la configuration en cours…"}
        </p>
      )}
      {webchat.valeurs.modifie && webchat.settingsLoaded && (
        <div className="mt-2 flex justify-end gap-2.5">
          <Button variant="outline" size="sm" onClick={webchat.annulerBrouillon}>
            Annuler
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={webchat.saving}
            onClick={() => void webchat.enregistrer().then(dire)}
          >
            {webchat.saving ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </div>
      )}
    </Section>
  );
}

/** La fiche du navigateur de pilotage : son état, l'ouvrir ou le fermer, ses
 *  pilotes. Tous les chats du web le partagent : c'est sa seule maison. */
export function FicheNavigateur({
  webchat,
  dire,
}: {
  webchat: WebchatApi;
  dire: (message: string) => void;
}) {
  const [geste, setGeste] = useState(false);
  async function ouvrir() {
    setGeste(true);
    dire(await webchat.ouvrir(null));
    setGeste(false);
  }
  async function fermer() {
    setGeste(true);
    dire(await webchat.fermer());
    setGeste(false);
  }
  return (
    <div className="max-w-[760px]">
      <div className="mt-5 flex min-h-8 flex-wrap items-center gap-2.5">
        {webchat.browserUp ? (
          <>
            <span className="text-[12.5px]">Actif · {webchat.cfg?.port ?? "?"}</span>
            <Button variant="outline" size="sm" disabled={geste} onClick={() => void fermer()}>
              Fermer
            </Button>
          </>
        ) : (
          <Button variant="primary" size="sm" disabled={geste} onClick={() => void ouvrir()}>
            {geste ? "Ouverture…" : "Ouvrir le navigateur"}
          </Button>
        )}
      </div>
      <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
        Profil dédié à l&apos;application — votre navigateur personnel n&apos;est jamais touché.
        {webchat.cfg && !webchat.cfg.browserFound
          ? " Navigateur introuvable : installez Chromium ou Brave, ou renseignez son chemin ci-dessous."
          : ""}
      </p>
      <PilotesDuNavigateur webchat={webchat} dire={dire} />
    </div>
  );
}

/** La fiche d'un chat du web : son état, l'ouvrir dans le navigateur de
 *  pilotage — on s'y connecte une fois, à la main. Un site non vérifié est
 *  INDISPONIBLE, pas cassé : il n'a pas de geste. */
export function FicheChat({
  site,
  webchat,
  dire,
}: {
  site: SiteStatus;
  webchat: WebchatApi;
  dire: (message: string) => void;
}) {
  const [geste, setGeste] = useState(false);
  async function ouvrir() {
    setGeste(true);
    dire(await webchat.ouvrir(site.id));
    setGeste(false);
  }
  return (
    <div className="max-w-[760px]">
      <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-sm">
        <dt className="text-muted-foreground">État</dt>
        <dd className={site.verifie ? "" : "text-hermes-strong"}>
          {site.verifie ? "Prêt" : "Indisponible"}
        </dd>
        <dt className="text-muted-foreground">Navigateur de pilotage</dt>
        <dd className="text-muted-foreground">
          {webchat.browserUp ? `Actif · ${webchat.cfg?.port ?? "?"}` : "Arrêté"}
        </dd>
      </dl>
      {site.verifie ? (
        <div className="mt-5">
          <Button variant="outline" size="sm" disabled={geste || webchat.opening !== null} onClick={() => void ouvrir()}>
            {geste ? "Ouverture…" : `Ouvrir ${site.label}`}
          </Button>
        </div>
      ) : null}
      <p className="mt-6 border-t border-border pt-5 text-[12.5px] leading-relaxed text-muted-foreground">
        Vous vous connectez une fois, à la main — rien n&apos;est saisi ni stocké par l&apos;interface.
      </p>
    </div>
  );
}
