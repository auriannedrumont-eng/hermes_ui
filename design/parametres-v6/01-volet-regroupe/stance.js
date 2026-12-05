// Maquette 1 — « Volet regroupé » : la carte « L'application » (rendu par défaut du
// socle) et le trait de progression sous l'entrée « Système & stockage » du rail.
(function () {
  "use strict";
  const carte = document.querySelector("[data-app-card]");
  if (carte) carteApplication(carte);

  const entree = document.querySelector(".rn-systeme");
  const fin = entree?.querySelector("[data-end-systeme]");
  if (entree && fin) {
    const point = fin.innerHTML;
    Maj.on((s) => {
      let barre = entree.querySelector(".progress");
      if (s.etat !== "encours") {
        if (barre) barre.remove();
        if (fin.dataset.vide === "1") { fin.innerHTML = point; delete fin.dataset.vide; }
        return;
      }
      if (!barre) { barre = document.createElement("span"); barre.className = "progress"; barre.innerHTML = "<span></span>"; entree.appendChild(barre); }
      if (fin.dataset.vide !== "1") { fin.dataset.vide = "1"; fin.innerHTML = ""; }
      const pct = Math.min(92, ((s.jalon + (s.lastAge !== null && s.lastAge < 4 ? 0.4 : 0)) / 4) * 100);
      barre.title = "Mise à jour en cours — " + s.jalons[Math.max(0, s.jalon)].label;
      barre.firstChild.style.width = pct.toFixed(0) + "%";
    });
  }
})();
