// Maquette 2 — « Une seule page » : tout est visible, l'en-tête reste collant, le bandeau
// suit Maj (une seule vérité d'état, partagée avec la carte « L'application »).
(function () {
  "use strict";
  // La fin de recherche ne doit rien cacher : cette page montre les 7 sujets à la fois.
  document.body.dataset.recherchePage = "1";

  const fixe = document.querySelector(".fixe");
  const bandeau = fixe.querySelector("[data-bandeau]");
  const pane = document.querySelector(".pane");
  const sections = Array.from(document.querySelectorAll(".sheet [data-pane]"));
  const chips = Array.from(document.querySelectorAll(".puces [data-goto]"));
  const carte = document.querySelector("[data-app-card]");
  if (carte) carteApplication(carte);

  /* ── Navigation par défilement ─────────────────────────────────────── */
  function cible(id) {
    if (id === "stockage") return document.querySelector("#t-stockage") || document.querySelector('[data-blocs="stockage"]');
    return document.querySelector(".sheet [data-pane='" + id + "']");
  }
  function activer(id) {
    chips.forEach((b) => { const on = b.dataset.goto === id; b.classList.toggle("on", on); if (on) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
  }
  let espionBloque = 0;
  function aller(id) {
    const c = cible(id); if (!c) return;
    const pan = c.closest("[data-pane]"); // « stockage » vit dans la section systeme
    activer(pan ? pan.dataset.pane : id);
    espionBloque = Date.now() + 800;
    c.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  // Puces et liens transversaux des blocs (Gérer les clés, Ouvrir) : on défile, le socle ne cache rien.
  document.addEventListener("click", (e) => {
    const g = e.target.closest("[data-goto]");
    if (!g) return;
    if (e.target.closest("button:not([data-goto]), a, input, select, textarea, summary, label")) return; // action réelle : le socle la gère
    e.stopPropagation(); e.preventDefault();
    aller(g.dataset.goto);
  }, true);
  bandeau.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); aller("systeme"); } });
  // Au chargement, le socle appelle goto() sur le premier [data-goto] : on remonte tout, le fil
  // d'actualité décide ensuite de la puce active.
  window.addEventListener("goto", () => {
    sections.forEach((s) => { s.hidden = false; });
    document.querySelectorAll(".sheet [data-goto]").forEach((b) => { if (!b.classList.contains("chip")) { b.classList.remove("on"); b.removeAttribute("aria-current"); } });
    espionBloque = 0; espion();
  });

  // Puce active = sujet en train d'être lu.
  function espion() {
    if (Date.now() < espionBloque) return;
    const ref = fixe.getBoundingClientRect().bottom;
    const visibles = sections.filter((s) => !s.hidden);
    let courant = visibles[0] ? visibles[0].dataset.pane : null;
    visibles.forEach((s) => { if (s.getBoundingClientRect().top - ref <= 48) courant = s.dataset.pane; });
    if (visibles.length && pane.scrollTop + pane.clientHeight >= pane.scrollHeight - 2) courant = visibles[visibles.length - 1].dataset.pane;
    activer(courant); // null (recherche sans résultat) : aucune puce active
  }
  let raf = 0, finTimer = 0;
  pane.addEventListener("scroll", () => {
    clearTimeout(finTimer); finTimer = setTimeout(() => { espionBloque = 0; espion(); }, 140); // à l'arrêt du défilement, la puce suit la position réelle
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; espion(); });
  }, { passive: true });
  // La marge d'ancrage suit la hauteur réelle du bloc collant (avec ou sans bandeau).
  const poserHauteur = () => document.documentElement.style.setProperty("--h-fixe", fixe.getBoundingClientRect().height + "px");
  new ResizeObserver(poserHauteur).observe(fixe);
  poserHauteur();

  /* ── Recherche : ouvrir les plis qui contiennent une correspondance, éteindre les puces vides ── */
  const plis = Array.from(document.querySelectorAll("details.mode"));
  const plisOuverts = plis.map((d) => d.open);
  const vide = document.querySelector("[data-vide]");
  let rechTimer = null;
  document.querySelector("[data-recherche]")?.addEventListener("input", (e) => {
    clearTimeout(rechTimer);
    rechTimer = setTimeout(() => { // après le filtre du socle (120 ms)
      const actif = document.body.classList.contains("recherche");
      plis.forEach((d, i) => { d.open = actif ? !d.hidden : plisOuverts[i]; });
      const aucune = actif && sections.every((s) => s.hidden);
      chips.forEach((b) => { const s = cible(b.dataset.goto); b.classList.toggle("off", actif && !!s && s.hidden); b.disabled = actif && !!s && s.hidden; });
      vide.classList.toggle("show", aucune);
      vide.querySelector("[data-vide-q]").textContent = e.target.value.trim();
      espionBloque = 0; espion();
    }, 170);
  });

  /* ── Bandeau de mise à jour ─────────────────────────────────────────── */
  const esc = MajVue.esc;
  const mss = (s) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
  const age = (s) => {
    if (s === null || s === undefined) return "—";
    s = Math.max(0, Math.floor(s));
    const m = Math.floor(s / 60), r = s % 60;
    return m ? m + " min " + String(r).padStart(2, "0") + " s" : r + " s";
  };
  function squelette(s) {
    if (s.etat === "disponible") {
      return '<i class="dot"></i><b>Mise à jour disponible</b><span class="meta" style="font-size:12.5px">1 à 3 minutes, tout seul</span><span class="sp"></span>' +
        '<button type="button" class="btn btn-primary" data-lancer>Mettre à jour</button>' +
        '<button type="button" class="btn btn-quiet lien" data-goto="systeme">voir le détail ' + MajVue.ico.chev + '</button>';
    }
    if (s.etat === "encours") {
      let mini = "";
      s.jalons.forEach((j, i) => {
        if (i > 0) mini += '<span class="trait" data-trait="' + i + '"></span>';
        mini += '<span class="pt" data-pt="' + i + '"></span>';
      });
      return '<span class="mini" aria-hidden="true">' + mini + '</span>' +
        '<b data-etape></b><span class="meta" data-depuis></span><span class="meta" data-duree></span>' +
        '<span class="nouvelle" data-nouvelle></span>' +
        '<span class="droite"><span class="meta" data-age></span><span class="chrono"><i></i><span data-total></span></span></span>' +
        ((s.stale || s.reco) ? '<div class="bandeau-l2" data-l2></div>' : "");
    }
    if (s.etat === "termine") {
      return '<span class="okmark">' + MajVue.ico.ok + '</span><b>Mise à jour installée à <span data-fin></span></b><span class="sp"></span>' +
        '<button type="button" class="btn btn-outline" data-recharger>Recharger la page</button>';
    }
    if (s.etat === "erreur") {
      return '<i class="dot err"></i><b>Mise à jour impossible</b><span class="meta" style="font-size:12.5px;color:var(--foreground)">— rien n\'a changé</span><span class="sp"></span>' +
        '<button type="button" class="btn btn-outline" data-lancer>Réessayer</button>';
    }
    return "";
  }
  function texte(s) {
    if (s.etat === "termine") { bandeau.querySelector("[data-fin]").textContent = s.finA.slice(0, 5); return; }
    if (s.etat !== "encours") return;
    const j = s.jalon, derniere = s.lignes[s.lignes.length - 1];
    s.jalons.forEach((x, i) => {
      const pt = bandeau.querySelector('[data-pt="' + i + '"]');
      pt.className = "pt" + (i < j ? " done" : i === j ? " now" : "");
      pt.innerHTML = i < j ? MajVue.ico.ok : "";
      if (i > 0) bandeau.querySelector('[data-trait="' + i + '"]').className = "trait" + (i <= j ? " done" : "");
    });
    bandeau.querySelector("[data-etape]").textContent = j >= 0 ? s.jalons[j].label : "Démarrage…";
    bandeau.querySelector("[data-depuis]").textContent = j >= 0 ? "· depuis " + mss(s.jalonAge) : "";
    bandeau.querySelector("[data-duree]").textContent = j >= 0 ? "· durée habituelle " + s.jalons[j].duree : "";
    const n = bandeau.querySelector("[data-nouvelle]");
    n.textContent = derniere ? derniere.txt : "";
    n.title = derniere ? derniere.txt : "";
    bandeau.querySelector("[data-age]").textContent = derniere ? "il y a " + age(s.lastAge) : "";
    bandeau.querySelector("[data-total]").textContent = "depuis " + age(s.elapsed);
    const l2 = bandeau.querySelector("[data-l2]");
    if (l2) l2.textContent = s.stale
      ? (s.silenceAttendu
        ? "Rien de nouveau depuis " + s.lastAge + " s — attendu pendant la reconstruction · étape suivante : redémarrage"
        : "Certaines étapes sont longues · si rien ne bouge d'ici une minute, regardez la fenêtre « Hermes Web »")
      : (s.reco ? "Connexion en cours de retour — prévu pendant le redémarrage" : "");
  }
  let cle = "";
  Maj.on((s) => {
    fixe.dataset.etat = s.etat;
    const ajour = fixe.querySelector("[data-ajour-texte]");
    if (ajour) ajour.textContent = "Tout est à jour · vérifié " + s.verifieLabel.replace(/^aujourd'hui\s+/, "");
    const k = [s.etat, s.jalon, s.stale ? 1 : 0, s.reco ? 1 : 0].join("|");
    if (k !== cle) {
      cle = k;
      bandeau.innerHTML = squelette(s);
      bandeau.classList.toggle("stale", !!s.stale);
      bandeau.tabIndex = s.etat === "encours" ? 0 : -1;
    }
    texte(s);
  });
})();
