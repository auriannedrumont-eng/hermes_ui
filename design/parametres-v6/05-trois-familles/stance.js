// Maquette 5 — « Trois familles » : carte « L'application », liens transversaux des blocs
// rangés dans leur maison de l'arbre v4, plis de mode fermés au repos, et la recherche
// ouvre le pli qui contient une correspondance (le socle ne filtre pas dans un pli fermé).
(function () {
  "use strict";
  const carte = document.querySelector("[data-app-card]");
  if (carte) carteApplication(carte);

  document.querySelectorAll("details.mode[open]").forEach((d) => { d.open = false; });

  // Les liens des blocs (« Gérer les clés », « Documents → Ouvrir ») pointent vers la maison de cet arbre.
  window.GOTO_ALIAS = {
    comptes: "providers", cles: "providers", fournisseurs: "providers", chatsweb: "providers",
    outils: "connectors", systeme: "system", maj: "system", stockage: "data",
    interface: "appearance", modeles: "hermes", profils: "conversations", prompts: "conversations",
  };

  const plis = Array.from(document.querySelectorAll(".sheet details.fold"));
  const init = new Map(plis.map((d) => [d, d.open]));
  const champ = document.querySelector("[data-recherche]");
  if (champ) {
    champ.addEventListener("input", () => {
      const q = champ.value.trim().toLowerCase();
      plis.forEach((d) => {
        if (q.length < 2) { d.open = init.get(d); return; }
        d.open = (d.textContent || "").toLowerCase().includes(q);
      });
    });
  }

  // Passe B : un bouton ouvre son écran sur place ; un seul écran ouvert à la fois dans le pli.
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-ecran]");
    if (!b) return;
    const cible = document.getElementById("ecran-" + b.dataset.ecran);
    if (!cible) return;
    const portee = b.closest("details.fold") || document.querySelector(".pane");
    portee.querySelectorAll(".ecran:not([hidden])").forEach((p) => { if (p !== cible) p.hidden = true; });
    portee.querySelectorAll("[data-ecran][aria-expanded='true']").forEach((x) => { if (x !== b) x.setAttribute("aria-expanded", "false"); });
    cible.hidden = !cible.hidden;
    b.setAttribute("aria-expanded", cible.hidden ? "false" : "true");
  });
  // Les boutons « Options » d'un connecteur (bloc produit) ouvrent l'écran des options, sous la liste.
  document.addEventListener("click", (e) => {
    const o = e.target.closest('[data-pane="connectors"] .iconbtn[title="Options"]');
    if (!o) return;
    const panneau = document.getElementById("ecran-connector-options");
    if (panneau) panneau.hidden = !panneau.hidden;
  });
})();
