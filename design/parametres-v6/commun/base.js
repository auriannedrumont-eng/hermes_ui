/* ═══ Socle commun des 4 maquettes « Paramètres » (v6) ═══════════════════════
   1. Moteur de la mise à jour (Maj) — UNE seule vérité d'état, partagée par
      toutes les vues d'une maquette (carte, bandeau, activité épinglée…).
      Les phrases sont celles du produit (fil-live.tsx : traduireLigneApp),
      jamais inventées ; les durées du scénario sont réelles à l'écran
      (1 s de maquette = 1 s affichée) pour que « il y a N s » soit vrai.
   2. Petits comportements de la coquille : thème, navigation, interrupteurs,
      segments, compteurs, toast, pilule « Démo ».                              */
(function () {
  "use strict";

  /* ───────────────────────── Moteur de la mise à jour ───────────────────────── */
  const JALONS = [
    { label: "Demande envoyée", duree: "~10 s" },
    { label: "Téléchargement", duree: "~30 s" },
    { label: "Installation", duree: "1 à 3 min" },
    { label: "Vérification", duree: "~15 s" },
  ];
  // Scénario nominal, en secondes réelles depuis le clic. Les silences sont
  // ceux du vrai lanceur : la reconstruction n'écrit rien pendant des minutes.
  const NOMINAL = [
    { t: 0, j: 0, txt: "Demande envoyée — arrêt en douceur de l'application (une dizaine de secondes)…" },
    { t: 6, j: 1, txt: "Recherche de la nouvelle version…" },
    { t: 9, j: 1, txt: "Nouvelle version récupérée." },
    { t: 10, j: 2, txt: "Le code de l'application a changé — reconstruction (1 à 3 minutes, c'est le plus long)…" },
    { t: 52, j: 2, txt: "Redémarrage de l'application (la connexion coupe une dizaine de secondes, c'est normal)…", reco: true },
    { t: 58, j: 2, txt: "La connexion est revenue — dernier contrôle en cours…", reco: false },
    { t: 60, j: 3, txt: "C'est terminé — la nouvelle version est installée. Rechargez la page pour la découvrir.", verdict: "ok" },
  ];
  const ECHEC = [
    { t: 0, j: 0, txt: "Demande envoyée — arrêt en douceur de l'application (une dizaine de secondes)…" },
    { t: 5, j: 1, txt: "Recherche de la nouvelle version…" },
    { t: 9, j: -1, txt: "GitHub est injoignable (connexion ?). La version actuelle est conservée — vous pourrez réessayer.", verdict: "erreur" },
  ];
  const SILENCE = NOMINAL.slice(0, 4); // tout, puis plus rien : la reconstruction se prolonge
  const GARDE_APRES = 30; // secondes sans nouvelle avant que le garde-fou parle (produit : 30 s / 45 s phase GitHub)
  const DERNIERE_VERIF = "aujourd'hui à 09:12";

  const hhmmss = (d) => d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const duree = (s) => {
    s = Math.max(0, Math.floor(s));
    if (s < 60) return s + " s";
    const m = Math.floor(s / 60), r = s % 60;
    if (m < 60) return m + " min " + (r ? r + " s" : "");
    return Math.floor(m / 60) + " h " + (m % 60) + " min";
  };

  const Maj = {
    etat: "verif", // verif | ajour | disponible | encours | termine | erreur
    lignes: [],    // { at: Date, txt, jalon, classe }
    jalon: -1,
    startAt: null,
    reco: false,
    verdict: null,
    finA: null,
    motif: null,
    _subs: [], _timers: [], _tick: null,
    on(fn) { this._subs.push(fn); fn(this.snapshot()); return () => { this._subs = this._subs.filter((f) => f !== fn); }; },
    _emit() { const s = this.snapshot(); this._subs.forEach((f) => f(s)); },
    _clear() { this._timers.forEach(clearTimeout); this._timers = []; if (this._tick) clearInterval(this._tick); this._tick = null; },
    set(etat, opts) {
      this._clear();
      this.etat = etat; this.verdict = null; this.finA = null; this.motif = (opts && opts.motif) || null; this.reco = false;
      if (etat === "termine" || etat === "erreur") {
        // Journal déjà joué : lignes horodatées en arrière, verdict à l'heure du verdict.
        const scen = etat === "termine" ? NOMINAL : ECHEC;
        const fin = new Date();
        this.startAt = new Date(fin.getTime() - scen[scen.length - 1].t * 1000);
        this.lignes = scen.map((l) => ({ at: new Date(this.startAt.getTime() + l.t * 1000), txt: l.txt, jalon: l.j, classe: l.verdict === "ok" ? "ok" : l.verdict === "erreur" ? "ko" : "" }));
        this.verdict = etat === "termine" ? "ok" : "erreur";
        this.finA = hhmmss(fin);
        this.jalon = etat === "termine" ? -1 : Math.max(...this.lignes.filter((l) => l.jalon >= 0).map((l) => l.jalon));
      } else {
        this.lignes = []; this.jalon = -1; this.startAt = null;
      }
      this._emit();
    },
    lancer(scenario) {
      this._clear();
      const scen = scenario || NOMINAL;
      this.etat = "encours"; this.lignes = []; this.jalon = -1; this.verdict = null; this.finA = null; this.reco = false; this.startAt = new Date();
      scen.forEach((l) => {
        this._timers.push(setTimeout(() => {
          if (l.reco !== undefined) this.reco = l.reco;
          if (!l.txt) { this._emit(); return; }
          this.lignes.push({ at: new Date(), txt: l.txt, jalon: l.j, classe: l.verdict === "ok" ? "ok" : l.verdict === "erreur" ? "ko" : "" });
          if (l.j >= 0 && l.j > this.jalon) this.jalon = l.j;
          if (l.verdict) { this.verdict = l.verdict; this.finA = hhmmss(new Date()); this.etat = l.verdict === "ok" ? "termine" : "erreur"; this._clear(); }
          this._emit();
        }, l.t * 1000));
      });
      this._tick = setInterval(() => this._emit(), 1000);
      this._emit();
    },
    finir() { if (this.etat === "encours") this.set("termine"); },
    echouer() { this.lancer(ECHEC); },
    silence() { this.lancer(SILENCE); },
    snapshot() {
      const now = Date.now();
      const last = this.lignes[this.lignes.length - 1] || null;
      const lastAge = last ? Math.floor((now - last.at.getTime()) / 1000) : null;
      const elapsed = this.startAt ? Math.floor((now - this.startAt.getTime()) / 1000) : null;
      // Jalon courant : temps passé dans l'étape = depuis la PREMIÈRE ligne de l'étape
      // (une étape peut écrire plusieurs lignes ; le « depuis » ne repart pas à zéro).
      let curAt = null;
      for (let i = 0; i < this.lignes.length; i++) { if (this.lignes[i].jalon === this.jalon) { curAt = this.lignes[i].at; break; } }
      const jalonAge = curAt ? Math.floor((now - curAt.getTime()) / 1000) : 0;
      const enCours = this.etat === "encours";
      return {
        etat: this.etat, verdict: this.verdict, finA: this.finA, motif: this.motif,
        lignes: this.lignes.slice(-6).map((l, i, arr) => ({ h: hhmmss(l.at), txt: l.txt, classe: l.classe || (enCours && i === arr.length - 1 ? "cur" : ""), age: enCours && i === arr.length - 1 ? lastAge : null })),
        jalon: this.jalon, jalonAge, elapsed, lastAge,
        stale: enCours && lastAge !== null && lastAge >= GARDE_APRES,
        reco: enCours && this.reco,
        verifieLabel: DERNIERE_VERIF, jalons: JALONS,
        // Ce que le produit sait vraiment : le jalon « Installation » se tait longtemps.
        silenceAttendu: enCours && this.jalon === 2 && this.lignes.length && !/Redémarrage/.test(last.txt),
      };
    },
  };
  window.Maj = Maj;

  /* ─────────────── Rendu par défaut de la carte « L'application » ─────────────── */
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // Icônes dessinées (mêmes traits que Lucide) : jamais un caractère typographique comme icône.
  const ICO = { ok: '<svg class="ic" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>', ko: '<svg class="ic" viewBox="0 0 24 24"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>', chev: '<svg class="ic" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>' };
  function pastille(tone, label) { return '<span class="pastille ' + tone + '"><i></i>' + esc(label) + "</span>"; }
  function jalonsHtml(s) {
    const cur = s.verdict === "ok" ? -1 : s.jalon;
    let out = "";
    s.jalons.forEach((j, i) => {
      const done = cur === -1 || i < cur, now = i === cur, echec = now && s.etat === "erreur";
      if (i > 0) out += '<span class="sep' + (done ? " done" : "") + '"></span>';
      out += '<span class="j ' + (done ? "done" : echec ? "ko" : now ? "now" : "") + '"><i>' + (done ? ICO.ok : echec ? ICO.ko : "") + "</i>" + esc(j.label);
      if (now && s.etat === "encours") out += " <small>depuis " + duree(s.jalonAge) + " · durée habituelle " + esc(j.duree) + "</small>";
      out += "</span>";
    });
    return '<div class="jalons">' + out + "</div>";
  }
  function filHtml(s, max) {
    const lignes = s.lignes.slice(-(max || 6));
    return '<div class="fil">' + lignes.map((l) =>
      '<p class="' + l.classe + '">' + (l.classe === "ok" ? '<span class="mark">' + ICO.ok + "</span>" : l.classe === "ko" ? '<span class="mark">' + ICO.ko + "</span>" : "") +
      '<span class="h mono">' + l.h + '</span><span class="txt">' + esc(l.txt) + "</span>" +
      (l.age !== null && l.age !== undefined ? '<span class="age">il y a ' + duree(l.age) + "</span>" : "") + "</p>").join("") + "</div>";
  }
  function gardeHtml(s) {
    if (!s.stale) return "";
    const attendu = s.silenceAttendu;
    return '<div class="garde" role="alert"><b>Rien de nouveau depuis ' + s.lastAge + " s.</b> " +
      (attendu
        ? "C'est attendu pendant la reconstruction (1 à 3 minutes, sans nouvelle). Étape suivante : le redémarrage. Si rien ne bouge toujours après 4 minutes, regardez si la fenêtre « Hermes Web » attend une réponse de votre part."
        : "Certaines étapes sont longues. Si rien ne bouge d'ici une minute, regardez si la fenêtre « Hermes Web » attend une réponse de votre part.") +
      "</div>";
  }
  function chronoHtml(s) {
    if (s.etat !== "encours") return "";
    return '<div class="chrono"><i></i>En cours depuis ' + duree(s.elapsed) + " · dernière nouvelle " + (s.lastAge === null ? "imminente" : "il y a " + duree(s.lastAge)) + "</div>";
  }
  function carteApplication(el) {
    return Maj.on((s) => {
      const tone = s.verdict === "ok" || s.etat === "ajour" ? "ok" : s.etat === "encours" ? "busy" : s.etat === "disponible" ? "warn" : s.etat === "erreur" ? "err" : "busy";
      const label = s.verdict === "ok" ? "Mise à jour installée" : s.etat === "encours" ? "Mise à jour en cours…" : s.etat === "disponible" ? "Mise à jour disponible" : s.etat === "erreur" ? "Mise à jour impossible" : s.etat === "ajour" ? "À jour" : "Vérification…";
      let phrase, action = "";
      if (s.verdict === "ok") {
        phrase = "Terminé à <b>" + s.finA + "</b> — rechargez la page pour découvrir la nouvelle version. Vos conversations et réglages sont intacts.";
        action = '<button class="btn btn-primary" data-recharger>Recharger la page</button>';
      } else if (s.etat === "encours") {
        phrase = "Pas besoin d'attendre ici : tout se fait tout seul.";
      } else if (s.etat === "disponible") {
        phrase = "Une nouvelle version est prête. Un clic, et tout se fait tout seul (1 à 3 minutes).";
        action = '<button class="btn btn-primary" data-lancer>Mettre à jour</button>';
      } else if (s.etat === "erreur") {
        phrase = "La mise à jour n'a pas abouti. Rien n'a changé — l'application actuelle continue de fonctionner.";
        action = '<button class="btn btn-outline" data-lancer>Réessayer</button>';
      } else if (s.etat === "ajour") {
        phrase = "Dernière vérification : " + s.verifieLabel + ". Votre version est la plus récente.";
        action = '<button class="btn btn-outline" data-verifier>Vérifier maintenant</button>';
      } else {
        phrase = "Vérification de la disponibilité d'une nouvelle version…";
        action = '<button class="btn btn-primary" disabled>Vérification…</button>';
      }
      const fil = (s.etat === "encours" || s.verdict) ?
        '<div class="app-fil">' + jalonsHtml(s) + chronoHtml(s) + filHtml(s, 4) + (s.reco ? '<p class="note-reco" role="status">La connexion coupe et revient — c\'est prévu pendant le redémarrage.</p>' : "") + gardeHtml(s) + "</div>" : "";
      el.innerHTML =
        '<div class="app-h"><div class="app-h-l"><h2 id="t-app" class="groupe">L\'application ' + pastille(tone, label) + '</h2><p class="sous">' + phrase + "</p></div>" +
        '<div class="app-actions">' + action + "</div></div>" + fil;
      el.dataset.etat = s.etat;
    });
  }
  window.carteApplication = carteApplication;
  window.MajVue = { esc, pastille, jalonsHtml, filHtml, gardeHtml, chronoHtml, duree, ico: ICO };

  document.addEventListener("click", (e) => {
    const l = e.target.closest("[data-lancer]"); if (l) { Maj.lancer(); return; }
    const v = e.target.closest("[data-verifier]"); if (v) { Maj.set("verif"); setTimeout(() => Maj.set("ajour"), 1200); return; }
    const r = e.target.closest("[data-recharger]"); if (r) { toast("Page rechargée — nouvelle version en service"); Maj.set("ajour"); return; }
    const mv = e.target.closest("[data-moteur-verifier]"); if (mv) { const old = mv.textContent; mv.textContent = "Vérification…"; mv.disabled = true; setTimeout(() => { mv.textContent = old; mv.disabled = false; toast("Hermes est à jour (v0.23.1)"); }, 1400); return; }
  });

  /* ───────────────────────── Comportements de la coquille ───────────────────────── */
  function toast(msg) {
    let t = document.querySelector(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.querySelector(".sheet")?.appendChild(t); }
    t.innerHTML = "<i></i>" + esc(msg); t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2200);
  }
  window.toast = toast;

  var courantId = null;
  function goto(id) {
    if (window.GOTO_ALIAS && window.GOTO_ALIAS[id]) id = window.GOTO_ALIAS[id]; // un lien transversal peut changer de maison selon l'arbre
    var cible = document.querySelector(".sheet [data-pane='" + id + "']");
    if (!cible) {
      // Pas de panneau à ce nom : le sujet vit dans un panneau (ancre interne).
      var ancre = document.querySelector(".sheet [data-blocs='" + id + "']");
      if (ancre) { var pan = ancre.closest("[data-pane]"); if (pan) { goto(pan.dataset.pane); } ancre.scrollIntoView({ behavior: "smooth", block: "start" }); }
      return;
    }
    courantId = id;
    document.querySelectorAll(".sheet [data-pane]").forEach(function (p) { p.hidden = p !== cible; });
    document.querySelectorAll(".sheet [data-goto]").forEach(function (b) { b.classList.toggle("on", b.dataset.goto === id); });
    document.querySelectorAll(".sheet [data-goto]").forEach(function (b) { if (b.dataset.goto === id) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    var wrap = cible.closest(".pane") || document.querySelector(".sheet .pane"); if (wrap) wrap.scrollTop = 0;
    window.dispatchEvent(new CustomEvent("goto", { detail: id }));
  }
  window.goto = goto;
  var searchTimer = null;
  function recherche(q) {
    var q_ = (q || "").trim();
    q = q_.toLowerCase();
    var mode = q.length >= 2;
    document.body.classList.toggle("recherche", mode);
    document.querySelectorAll(".sheet [data-pane]").forEach(function (p) {
      if (!mode) { p.hidden = document.body.dataset.recherchePage === "1" ? false : p.dataset.pane !== courantId; p.querySelectorAll("[hidden]").forEach(function (el) { el.hidden = false; }); return; }
      var n = 0;
      p.querySelectorAll(".row, details.mode, .card[data-reglage], .bloc[data-reglage]").forEach(function (el) {
        if (el.parentElement.closest("[data-reglage]")) return; // unité imbriquée : son parent décide
        var hit = el.textContent.toLowerCase().indexOf(q) !== -1;
        el.hidden = !hit; if (hit) n++;
      });
      p.hidden = n === 0;
    });
    // Un pli qui contient une correspondance s'ouvre le temps de la recherche,
    // et se referme quand la correspondance disparaît ou que la recherche se vide.
    document.querySelectorAll(".sheet details.fold, .sheet details.mode").forEach(function (d) {
      var parRecherche = d.dataset.ouvertParRecherche === "1";
      if (!mode) { if (parRecherche) { d.open = false; delete d.dataset.ouvertParRecherche; } return; }
      var pan = d.closest("[data-pane]");
      var visible = !d.hidden && pan && !pan.hidden;
      var contient = visible && d.querySelector(".row:not([hidden]), .bloc:not([hidden]), .card:not([hidden])");
      if (contient && !d.open) { d.open = true; d.dataset.ouvertParRecherche = "1"; }
      else if (parRecherche && !contient) { d.open = false; delete d.dataset.ouvertParRecherche; }
    });
    // État vide de la recherche : une ligne qui nomme la recherche et propose la sortie.
    var quelconque = Array.prototype.some.call(document.querySelectorAll(".sheet [data-pane]"), function (p) { return !p.hidden; });
    var vide = document.querySelector(".sheet [data-vide]");
    if (mode && !quelconque) {
      if (!vide) {
        vide = document.createElement("p"); vide.className = "vide-recherche"; vide.setAttribute("data-vide", ""); vide.setAttribute("role", "status");
        vide.innerHTML = 'Rien ne correspond à « <b data-vide-q></b> » <button type="button" class="btn btn-quiet" data-effacer-recherche>Effacer la recherche</button>';
        (document.querySelector(".sheet .pane") || document.querySelector(".sheet")).appendChild(vide);
      }
      var q = vide.querySelector("[data-vide-q]"); if (q) q.textContent = q_;
      vide.classList.add("show"); vide.hidden = false;
    } else if (vide) { vide.classList.remove("show"); }
  }
  window.recherche = recherche;

  function majValeur(row, val) { if (!row) return; row.querySelectorAll(".val, .row-val").forEach((v) => { v.textContent = val; }); }
  document.addEventListener("click", (e) => {
    const g = e.target.closest("[data-goto]"); if (g) { e.preventDefault(); goto(g.dataset.goto); return; }
    const ef = e.target.closest("[data-effacer-recherche]"); if (ef) { var champ = document.querySelector("[data-recherche]"); if (champ) { champ.value = ""; recherche(""); champ.focus(); } return; }
    const sw = e.target.closest(".switch"); if (sw) { sw.setAttribute("aria-checked", sw.getAttribute("aria-checked") === "true" ? "false" : "true"); return; }
    const seg = e.target.closest(".seg button"); if (seg) { seg.parentElement.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === seg)); majValeur(seg.closest(".row"), seg.textContent.trim()); return; }
    const st = e.target.closest(".stepper button"); if (st) { const box = st.parentElement, v = box.querySelector(".v"), min = +box.dataset.min || 0, max = +box.dataset.max || 99; let n = +v.textContent + (st.dataset.sens === "+" ? 1 : -1); n = Math.min(max, Math.max(min, n)); v.textContent = n; majValeur(box.closest(".row"), n + (box.dataset.unite || "")); return; }
    const th = e.target.closest("[data-theme-toggle]"); if (th) { document.documentElement.classList.toggle("dark"); return; }
    const save = e.target.closest("[data-sauver]"); if (save) { const old = save.textContent; save.innerHTML = "Enregistré " + ICO.ok; toast("Enregistré — pris en compte au prochain tour"); setTimeout(() => { save.textContent = old; }, 2000); return; }
    const d = e.target.closest("[data-demo]"); if (d) {
      const a = d.dataset.demo;
      document.querySelectorAll("[data-demo]").forEach((b) => b.classList.toggle("on", b === d));
      if (a === "ajour") Maj.set("ajour"); else if (a === "disponible") Maj.set("disponible"); else if (a === "lancer") Maj.lancer();
      else if (a === "silence") Maj.silence(); else if (a === "finir") Maj.finir(); else if (a === "echec") Maj.echouer();
      return;
    }
  });
  document.addEventListener("input", (e) => {
    const rc = e.target.closest("[data-recherche]"); if (rc) { clearTimeout(searchTimer); searchTimer = setTimeout(() => recherche(rc.value), 120); return; }
    const sl = e.target.closest(".slider"); if (sl) { sl.style.setProperty("--p", ((sl.value - sl.min) / (sl.max - sl.min)) * 100 + "%"); majValeur(sl.closest(".row"), sl.value + " %"); const chiffre = sl.closest(".row")?.querySelector(".mono.v"); if (chiffre) chiffre.textContent = sl.value + " %"; return; }
    const z = e.target.closest("textarea.zone"); if (z) { const c = z.parentElement.querySelector(".compteur"); if (c) c.textContent = z.value.length + " / " + z.maxLength; }
  });
  document.addEventListener("change", (e) => {
    const se = e.target.closest(".select select"); if (se) majValeur(se.closest(".row"), se.options[se.selectedIndex].textContent.trim());
  });

  // Pastille « système » du rail / de l'engrenage : suit l'état de la mise à jour.
  function wireDots() {
    const dots = document.querySelectorAll("[data-dot-systeme]");
    const gear = document.querySelector("[data-gear]");
    if (!dots.length && !gear) return;
    Maj.on((s) => {
      const cls = s.etat === "encours" || s.etat === "verif" ? "dot busy" : s.etat === "disponible" ? "dot" : s.etat === "erreur" ? "dot err" : s.etat === "ajour" || s.verdict === "ok" ? "dot ok" : "dot";
      dots.forEach((d) => { d.className = d.className.replace(/dot\S*( \S+)?/g, "").trim() + " " + cls; d.hidden = s.etat === "ajour"; });
      if (gear) gear.hidden = !(s.etat === "disponible" || s.etat === "encours" || s.etat === "erreur");
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".slider").forEach((sl) => sl.dispatchEvent(new Event("input", { bubbles: true })));
    wireDots();
    // Ouverture réaliste : la vérification se termine à l'ouverture du volet.
    Maj.set("verif"); setTimeout(() => { if (Maj.etat === "verif") Maj.set("disponible"); }, 1300);
    const first = document.querySelector(".sheet [data-goto]");
    // Modèle « un panneau visible à la fois » seulement : une page qui montre tout
    // (data-recherche-page="1" sur le corps) garde toutes ses sections visibles.
    if (first && document.body.dataset.recherchePage !== "1") goto(first.dataset.goto);
  });
})();
