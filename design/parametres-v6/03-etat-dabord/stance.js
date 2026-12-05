// Maquette 3 — « État d'abord ».
// 1. La tuile « L'application » : la carte du socle au repos ; pendant la mise à jour et à
//    l'arrivée, une chronologie verticale (étapes à gauche, les nouvelles à droite) ; un pied
//    discret quand la chronologie est hors écran.
// 2. Les liens [data-goto] ouvrent l'accordéon cible (phase de capture : le socle croit
//    « un panneau visible à la fois » et cacherait tout le reste).
// 3. La recherche ouvre les accordéons et les plis de modes qui contiennent un résultat,
//    les referme à la fin ; les résumés d'accordéon suivent les réglages.
(function () {
  "use strict";
  document.body.dataset.recherchePage = "1";

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = MajVue.esc;
  const mmss = (s) => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  const heure = () => new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const CHEVRON = '<svg class="ic" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>';
  const pane = $(".pane");

  /* ───────────── Tuile « L'application » : carte, puis chronologie ───────────── */
  const tuileApp = $("[data-tuile='application']");
  const chrono = $("[data-chrono]");
  const pied = $("[data-pied]");
  carteApplication($("[data-app-card]"));

  // Heures de fin et de début d'étape : seulement ce qui a été vécu en direct. Un journal
  // rejoué (saut « Terminer ») porte ses propres heures, on ne les mélange pas. Le début
  // mémorisé compte l'étape depuis sa première ligne (le socle la compte depuis la dernière).
  let prevEtat = null, prevJalon = -1, finEtape = [], debutEtape = [];
  const dansEtape = (s, i) => (debutEtape[i] ? (Date.now() - debutEtape[i]) / 1000 : s.jalonAge);

  function etapesHtml(s, depuis) {
    const fini = s.verdict === "ok";
    const cur = fini ? s.jalons.length : Math.max(0, s.jalon);
    return '<ol class="etapes">' + s.jalons.map((j, i) => {
      const fait = i < cur, enCours = !fini && i === cur, arret = enCours && s.etat === "erreur";
      let note;
      if (fait) note = finEtape[i] ? "fait à " + esc(finEtape[i]) : "fait";
      else if (arret) note = "arrêté ici";
      else if (enCours) note = "depuis " + mmss(depuis) + " · durée habituelle " + esc(j.duree);
      else note = "à venir · " + esc(j.duree);
      const cls = fait ? "done" : arret ? "ko" : enCours ? "now" : "";
      return '<li class="etape ' + cls + '"><i>' + (fait ? MajVue.ico.ok : arret ? MajVue.ico.ko : "") + "</i><div><b>" + esc(j.label) + "</b><small>" + note + "</small></div></li>";
    }).join("") + "</ol>";
  }

  function maintenantHtml(s) {
    let out = "";
    if (s.etat === "encours") out += '<div class="chrono"><i></i>En cours depuis ' + MajVue.duree(s.elapsed) + "</div>";
    out += MajVue.filHtml(s, 4);
    if (s.reco) out += '<p class="note-reco" role="status">La connexion coupe et revient — c\'est prévu pendant le redémarrage.</p>';
    out += MajVue.gardeHtml(s);
    return '<div class="chrono-maint">' + out + "</div>";
  }

  Maj.on((s) => {
    if (s.etat === "encours") {
      if (prevEtat !== "encours") { finEtape = []; debutEtape = []; prevJalon = -1; debutEtape[0] = Date.now(); }
      if (s.jalon > prevJalon) {
        const last = s.lignes[s.lignes.length - 1];
        for (let k = Math.max(prevJalon, 0); k < s.jalon; k++) finEtape[k] = last ? last.h : null;
        debutEtape[s.jalon] = Date.now();
      }
    } else if (s.verdict) {
      if (s.finA !== heure()) { finEtape = []; debutEtape = []; }
      else if (s.verdict === "ok") for (let k = Math.max(prevJalon, 0); k < s.jalons.length; k++) finEtape[k] = s.finA;
    } else { finEtape = []; debutEtape = []; prevJalon = -1; }
    prevJalon = s.jalon; prevEtat = s.etat;

    const cur = Math.max(0, s.jalon);
    const vaste = s.etat === "encours" || !!s.verdict;
    tuileApp.classList.toggle("large", vaste);
    chrono.hidden = !vaste;
    if (vaste) chrono.innerHTML = etapesHtml(s, dansEtape(s, cur)) + maintenantHtml(s);

    // Pied : l'état reste lisible quand la tuile est hors écran ; un clic y ramène.
    const verdict = s.verdict === "ok" ? "ok" : s.etat === "erreur" ? "err" : null;
    pied.hidden = !vaste;
    if (!pied.hidden) {
      const txt = verdict === "ok" ? "Mise à jour installée — rechargez la page"
        : verdict === "err" ? "Mise à jour impossible — rien n'a changé"
        : "Mise à jour en cours · " + esc(s.jalons[cur].label) + " · depuis " + mmss(dansEtape(s, cur));
      pied.innerHTML = '<button class="encours' + (verdict ? " " + verdict : "") + '" data-goto="systeme" type="button">'
        + (verdict ? "" : '<i class="dot busy"></i>') + txt + CHEVRON + "</button>";
    }
  });

  /* ───────────── Navigation : un lien ouvre son accordéon ───────────── */
  const champ = $("[data-recherche]");
  // Accordéons ouverts PAR la recherche ; ceux ouverts à la main restent ouverts.
  const ouvertsParRecherche = [];

  function viderRecherche() {
    if (!document.body.classList.contains("recherche")) return;
    champ.value = "";
    recherche("");
    refermer();
  }

  function refermer() {
    ouvertsParRecherche.forEach((el) => { el.open = false; });
    ouvertsParRecherche.length = 0;
  }

  function aller(id) {
    viderRecherche();
    if (id === "systeme") { pane.scrollTo({ top: 0, behavior: "smooth" }); return; }
    const acc = $('.acc[data-pane="' + id + '"]');
    if (!acc) return;
    acc.open = true;
    acc.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  document.addEventListener("click", (e) => {
    const g = e.target instanceof Element ? e.target.closest("[data-goto]") : null;
    if (!g) return;
    e.preventDefault();
    e.stopPropagation();
    aller(g.dataset.goto);
  }, true);

  /* ───────────── Recherche : ouvrir les plis qui contiennent un résultat ───────────── */
  function syncAccordeons(q) {
    if (q.trim().length < 2) { refermer(); return; }
    $$(".acc").forEach((acc) => {
      // Le socle cache un accordéon sans résultat : ce qui reste visible en contient un.
      if (acc.hidden) return;
      if (!acc.open) { acc.open = true; ouvertsParRecherche.push(acc); }
      $$("details.mode", acc).forEach((d) => {
        if (!d.hidden && !d.open) { d.open = true; ouvertsParRecherche.push(d); }
      });
    });
    // La vue d'ensemble disparaît : si le volet était défilé, le champ remonte hors écran.
    const pr = pane.getBoundingClientRect(), c = champ.getBoundingClientRect();
    if (c.top < pr.top || c.bottom > pr.bottom) pane.scrollTop += c.top - pr.top - 34;
  }

  let minuteur = null;
  champ.addEventListener("input", () => {
    const q = champ.value;
    clearTimeout(minuteur);
    minuteur = setTimeout(() => { recherche(q); syncAccordeons(q); }, 120);
  });

  /* ───────────── Réglages vivants : le résumé suit les valeurs, le Thème suit la lune ───────────── */
  const resInterface = $('[data-res="interface"]');
  const resModeles = $('[data-res="modeles"]');
  const segTheme = $('[data-reglage="theme"] .seg');
  const racine = document.documentElement;
  function resumer() {
    const itf = $('.acc[data-pane="interface"]');
    if (itf && resInterface) {
      const theme = $('[data-reglage="theme"] .seg .on', itf).textContent.trim();
      const largeur = $('[data-reglage="sidebar"] .slider', itf).value + " %";
      const ordre = $('[data-reglage="ordre"] select', itf).value;
      resInterface.textContent = theme + " · sidebar " + largeur + " · " + ordre;
    }
    const mod = $('.acc[data-pane="modeles"]');
    if (mod && resModeles) {
      const modele = $('[data-reglage="modele"] select', mod).value;
      const effort = $('[data-reglage="effort"] .seg .on', mod).textContent.trim();
      resModeles.textContent = modele + " · effort " + effort + " · " + $$("details.mode", mod).length + " modes";
    }
  }
  // En phase de bulle sur document, APRÈS le socle (qui pose .on sur les segments).
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".seg button");
    if (b && segTheme && segTheme.contains(b)) {
      if (b.textContent.trim() === "Clair") racine.classList.remove("dark");
      else if (b.textContent.trim() === "Sombre") racine.classList.add("dark");
      else racine.classList.toggle("dark", window.matchMedia("(prefers-color-scheme: dark)").matches);
    }
    // La lune de l'en-tête change le thème : le segment « Thème » le redit.
    if (e.target.closest("[data-theme-toggle]")) {
      $$("button", segTheme).forEach((x) => x.classList.toggle("on", x.textContent.trim() === (racine.classList.contains("dark") ? "Sombre" : "Clair")));
    }
    resumer();
  });
  pane.addEventListener("input", resumer);
  pane.addEventListener("change", resumer);

  $$(".acc").forEach((acc) => acc.addEventListener("toggle", () => {
    if (acc.open) acc.setAttribute("aria-current", "true"); else acc.removeAttribute("aria-current");
  }));

  /* ───────────── Après l'ouverture du socle ───────────── */
  // Le socle ouvre le premier lien [data-goto] comme un panneau unique et cache le reste :
  // ici tout est visible d'un seul tenant.
  document.addEventListener("DOMContentLoaded", () => {
    $$(".sheet [data-pane]").forEach((p) => { p.hidden = false; });
    $$(".sheet [data-goto]").forEach((b) => { b.classList.remove("on"); b.removeAttribute("aria-current"); });
    resumer();
  });
})();
