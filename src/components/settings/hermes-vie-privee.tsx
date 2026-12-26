// Le bloc « Privacy » de l'entrée Hermes (report de la maquette, chantier 3
// lot 2 — DESIGN-EPURE §82) : ce que Hermes cache au modèle, ce qu'il compte,
// ce qu'il envoie, ce qu'il peut ouvrir sur le réseau local. Quatre lignes qui
// s'ouvrent sur place, une à la fois. Les noms et les phrases sont ceux de
// l'aperçu ; chaque effet annoncé a été relu dans le code du moteur :
//   • privacy.redact_pii est relu À CHAQUE message (gateway/run_turn_prepare.py) ;
//   • les deux interrupteurs des métriques passent par la porte officielle
//     (PUT /api/shared-metrics/consent), qui tient la fenêtre de consentement —
//     un paquet ne part que si toute sa période y tombe ;
//   • monitoring est lu au démarrage de la passerelle (gateway/run_startup.py).
"use client";

import { useState } from "react";
import { Ligne, Liste } from "@/components/settings/plis";
import { Interrupteur, LigneCle, Note, NoteHorsLigne, booleenDe } from "@/components/settings/champs";
import type { ReglagesCles } from "@/hooks/use-reglages-cles";
import type { ValeurCle } from "@/lib/chat-types";

/** Ce que le bloc fermé annonce : ce qui part de cette machine. */
export function annonceViePrivee(valeurs: Record<string, ValeurCle>): string {
  if (valeurs["privacy.redact_pii"] === undefined) return "…";
  const sorties: string[] = [];
  if (booleenDe(valeurs["telemetry.shared_metrics.enabled"]) && booleenDe(valeurs["telemetry.shared_metrics.send"])) {
    sorties.push("Usage metrics sent to Nous");
  }
  if (booleenDe(valeurs["monitoring.gateway_health_export.enabled"])) sorties.push("Health export on");
  if (booleenDe(valeurs["monitoring.export.otlp.enabled"])) sorties.push("OTLP export on");
  return sorties.length ? sorties.join(" · ") : "None shared";
}

export function HermesViePrivee({ reglages }: { reglages: ReglagesCles }) {
  const [ouvert, setOuvert] = useState<"perso" | "metriques" | "supervision" | "reseau" | null>(null);
  const basculer = (id: "perso" | "metriques" | "supervision" | "reseau") => setOuvert((o) => (o === id ? null : id));
  const valeurs = reglages.valeurs;
  const attente = reglages.enCours;
  const collecte = booleenDe(valeurs["telemetry.shared_metrics.enabled"]);
  const envoie = booleenDe(valeurs["telemetry.shared_metrics.send"]);

  return (
    <>
      <NoteHorsLigne erreur={valeurs["privacy.redact_pii"] === undefined ? reglages.erreurLecture : null} />
      <Liste libelle="Privacy">
        <Ligne nom="Personal data" ouvert={ouvert === "perso"} onBasculer={() => basculer("perso")}>
          <Note>
            Hide IDs hashes user and chat IDs and strips phone numbers from the context sent to the model. Messaging platforms
            only (WhatsApp, Telegram, Signal); this app&apos;s conversations are not concerned. Mask phone numbers keeps numbers
            out of replies and out of messages sent to chat platforms; keys and tokens stay masked either way.
          </Note>
          <Liste libelle="Personal data">
            <LigneCle cle="privacy.redact_pii" reglages={reglages} />
            <LigneCle cle="security.redact_phone_numbers" reglages={reglages} />
          </Liste>
        </Ligne>
        <Ligne nom="Usage metrics" ouvert={ouvert === "metriques"} onBasculer={() => basculer("metriques")}>
          <Note>
            Bounded counters kept on this machine: feature use, token totals, model routes, error classes. Never prompts, files,
            paths or setting values. Send to Nous uploads the counters once a day; both off by default, nothing leaves this
            machine without both.
          </Note>
          <Liste libelle="Usage metrics">
            <Interrupteur
              nom="Collect usage metrics"
              actif={collecte}
              desactive={attente}
              surActivation={(actif) => void reglages.ecrireMetriques(actif, actif && envoie)}
            />
            <Interrupteur
              nom="Send to Nous"
              actif={envoie}
              sous="Turning it on also turns collection on: nothing is sent without it."
              desactive={attente}
              surActivation={(actif) => void reglages.ecrireMetriques(collecte || actif, actif)}
            />
          </Liste>
        </Ligne>
        <Ligne nom="Monitoring" ouvert={ouvert === "supervision"} onBasculer={() => basculer("supervision")}>
          <Note>
            Service health and redacted diagnostics for your own collector; no prompts, messages, tool output or session
            history. Nothing is collected or sent until an endpoint is set and OTLP export is on. Hermes must be restarted for
            these lines to take effect.
          </Note>
          <Liste libelle="Monitoring">
            <LigneCle cle="monitoring.gateway_health_export.enabled" reglages={reglages} />
            <LigneCle cle="monitoring.export.otlp.endpoint" reglages={reglages} />
            <LigneCle cle="monitoring.export.otlp.enabled" reglages={reglages} />
            <LigneCle cle="monitoring.install_id" reglages={reglages} sous="A label for this install on exported signals; it tells two installs apart and carries no account." />
          </Liste>
        </Ligne>
        <Ligne nom="Local network" ouvert={ouvert === "reseau"} onBasculer={() => basculer("reseau")}>
          <Note>
            Lets web and vision tools, and cloud browsers, open private addresses (192.168.x, 10.x, localhost). The local browser
            on this machine is not concerned.
          </Note>
          <Liste libelle="Local network">
            <LigneCle cle="security.allow_private_urls" reglages={reglages} />
          </Liste>
        </Ligne>
      </Liste>
    </>
  );
}
