// Notifications de fin de génération : bip discret (WebAudio) et
// clignotement du titre de l'onglet quand la page est en arrière-plan.

import { readClientSetting } from "@/lib/settings";

let audioCtx: AudioContext | null = null;

/** Bip double discret (aucun fichier audio requis). */
export function playCompletionBeep(): void {
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    audioCtx = audioCtx ?? new Ctor();
    if (audioCtx.state === "suspended") void audioCtx.resume();
    const now = audioCtx.currentTime;
    for (const [freq, at] of [
      [660, 0],
      [880, 0.14],
    ] as const) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, now + at);
      gain.gain.exponentialRampToValueAtTime(0.06, now + at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + at + 0.18);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(now + at);
      osc.stop(now + at + 0.2);
    }
  } catch {
    /* audio indisponible */
  }
}

let flashTimer: ReturnType<typeof setInterval> | null = null;
// Revue P1-P7 : la base de titre mémorisée — un second flashTitle pendant
// la phase active recapturait document.title (le MESSAGE du flash en cours)
// comme titre permanent ; la base ne change que quand aucun flash ne vit.
let flashBase: string | null = null;

/** Fait clignoter le titre de l'onglet (limité en durée). */
export function flashTitle(message: string, times = 6): void {
  if (flashTimer) clearInterval(flashTimer);
  if (flashBase === null) flashBase = document.title;
  const base = flashBase;
  let on = false;
  let count = 0;
  flashTimer = setInterval(() => {
    count += 1;
    on = !on;
    document.title = on ? message : base;
    if (count >= times * 2) {
      if (flashTimer) clearInterval(flashTimer);
      flashTimer = null;
      flashBase = null;
      document.title = base;
    }
  }, 700);
}

/** Met en évidence le titre pendant la génération (onglet en arrière-plan). */
export function setGeneratingTitle(active: boolean): void {
  if (flashTimer) {
    clearInterval(flashTimer);
    flashTimer = null;
    document.title = document.title.replace(/^Hermes génère… · /, "");
  }
  if (active) {
    document.title = `Hermes génère… · ${document.title.replace(/^Hermes génère… · /, "")}`;
  } else {
    document.title = document.title.replace(/^Hermes génère… · /, "");
  }
}

/** La fin d'une réponse prévenue : son et clignotement, chacun son
 *  interrupteur (Paramètres › General). L'appelant ne joue que la page en
 *  arrière-plan ; un réglage absent vaut « allumé », comme avant. */
export function avertirFinDeReponse(): void {
  if (readClientSetting<boolean>("fork.notify.sound") !== false) playCompletionBeep();
  if (readClientSetting<boolean>("fork.notify.flash") !== false) {
    flashTitle("Réponse prête — Hermes Web");
  }
}
