import * as React from "react"

const MOBILE_BREAKPOINT = 768

// La largeur de la fenêtre est un store externe : la valeur se LIT au rendu
// (useSyncExternalStore) et le franchissement du seuil prévient par
// matchMedia. Aucune écriture d'état dans un effet ; le serveur rend
// toujours « bureau ».
const estMobile = () => window.innerWidth < MOBILE_BREAKPOINT

function abonner(notifier: () => void) {
  const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
  mql.addEventListener("change", notifier)
  return () => mql.removeEventListener("change", notifier)
}

const pasDeFenetre = () => false

export function useIsMobile() {
  return React.useSyncExternalStore(abonner, estMobile, pasDeFenetre)
}
