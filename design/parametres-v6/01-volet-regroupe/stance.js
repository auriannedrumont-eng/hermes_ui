// Maquette 1 — « Volet regroupé » (v2) : carte « L'application », trait de progression
// sous l'entrée « Mise à jour », plis de mode fermés au repos, liens transversaux.
(function () {
  "use strict";
  const carte = document.querySelector("[data-app-card]");
  if (carte) carteApplication(carte);

  // Au repos, aucun mode de chat n'est ouvert : la liste se lit d'un coup d'œil.
  document.querySelectorAll("details.mode[open]").forEach((d) => { d.open = false; });

  // Les liens transversaux des blocs (« Gérer les clés », « Documents → Ouvrir »)
  // pointent vers la maison de ce nouvel arbre.
  window.GOTO_ALIAS = { comptes: "cles", systeme: "maj" };

  const entree = document.querySelector(".rn-maj");
  const fin = entree?.querySelector("[data-end-maj]");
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
