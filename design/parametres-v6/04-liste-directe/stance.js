// Maquette 4 — « Liste directe » : chaque réglage devient une ligne repliable (details/summary)
// qui montre sa valeur ; l'activité de mise à jour est épinglée sous l'en-tête (une seule vue).
(function () {
  "use strict";
  document.body.dataset.recherchePage = "1";

  const CHEV = '<svg class="ic pli-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
  const LOURD = ".seg, .select, .slider, .stepper, .champ, input, select, textarea, .btn";
  // Valeur montrée sur la ligne résumé de chaque bloc : texte, ou [texte, alerte, ton] — seule
  // l'alerte prend la couleur (rouge = cassé, orange = à faire), le reste reste neutre.
  const RESUMES = {
    "tarifs": "2 modèles tarifiés",
    "fournisseurs": ["3 fournisseurs · OpenRouter, Z.AI, NVIDIA", "1 clé refusée", "err"],
    "cles": "Tavily branché · Exa sans clé",
    "chatsweb": ["navigateur arrêté · z.ai prêt", "AI Studio à connecter", "warn"],
    "depots": ["2 ajoutés", "1 mise à jour dispo", "warn"],
    "savoir-faire": "web · images · voix · 3 skills",
    "instructions": ["inactives", "", "muted"],
    "memoire": ["vide", "", "muted"],
    "conversations-longues": "128k · résumé automatique",
    "prompts": "2 presets",
    "profils": "3 profils · Défaut actif",
    "hermes-moteur": "à jour · v0.23.1",
    "demarrage": "aujourd'hui à 09:10 · tout est allumé",
    "mode-chat": "hermes-4-70b · sans consigne",
    "mode-plan": "hermes-4-70b · 192 car.",
    "mode-code": "hermes-4-70b · 194 car.",
    "mode-comparer": "2 voix · hermes-4-405b et hermes-4-70b",
    "mode-debat": "3 tours · 2 000 car.",
    "mode-conseil": "3 membres · lecture seule",
    "mode-auto": "4 étapes · 2 reprises",
  };
  // Ornements du bloc que la ligne résumé répète mot pour mot (jamais un contrôle).
  const MASQUER = { "instructions": [".lbl .pastille"], "demarrage": [".app-h > .ficelle"] };

  const span = (cls, txt) => { const e = document.createElement("span"); e.className = cls; if (txt) e.textContent = txt; return e; };
  const resumeVal = (id) => {
    const r = RESUMES[id];
    if (!r) return null;
    const [txt, alerte, ton] = Array.isArray(r) ? r : [r, "", ""];
    const e = span("row-val" + (ton && !alerte ? " " + ton : ""), txt);
    if (alerte) { const a = document.createElement("em"); a.className = ton; a.textContent = " · " + alerte; e.appendChild(a); }
    return e;
  };
  // Texte du titre d'un bloc, sans les pastilles, chips ni boutons qu'il porte.
  const texteTitre = (el) => {
    let out = "";
    const walk = (n) => {
      if (n.nodeType === 3) { out += n.nodeValue; return; }
      if (n.nodeType !== 1 || n.matches("button, .pastille, .chip, .sp, small, .iconbtn")) return;
      n.childNodes.forEach(walk);
    };
    el.childNodes.forEach(walk);
    return out.replace(/\s+/g, " ").trim();
  };
  const suivreOuverture = (d) => {
    const maj = () => d.classList.toggle("ouverte", d.open);
    d.addEventListener("toggle", maj); maj();
  };
  const teteDePli = (titre, resume) => {
    const s = document.createElement("summary"); s.className = "pli-tete";
    if (titre) s.appendChild(titre);
    if (resume) s.appendChild(resume);
    s.insertAdjacentHTML("beforeend", CHEV);
    return s;
  };

  /* ───────── Les lignes de réglage ───────── */

  // Ligne simple : la valeur à droite, le contrôle lourd derrière un clic.
  // Un interrupteur seul reste visible, sans chevron.
  function pliRow(row) {
    const ctl = row.querySelector(":scope > .ctl");
    if (!ctl || !ctl.querySelector(LOURD)) { row.classList.add("directe"); return; }
    const val = ctl.querySelector(":scope > .val");
    const d = document.createElement("details");
    d.className = row.className + " pli";
    if (row.dataset.reglage) d.dataset.reglage = row.dataset.reglage;
    const lbl = span("lbl");
    while (row.firstElementChild && row.firstElementChild !== ctl) lbl.appendChild(row.firstElementChild);
    if (val) val.classList.add("row-val");
    const c = document.createElement("div"); c.className = "pli-corps"; c.appendChild(ctl);
    d.append(teteDePli(lbl, val), c);
    row.replaceWith(d); suivreOuverture(d);
  }

  // Bloc complexe : une ligne résumé (titre du bloc + valeur), le bloc tel quel derrière.
  function pliBloc(bloc) {
    const id = bloc.dataset.reglage;
    const titreEl = bloc.querySelector("h3.bloc-titre, .bloc-titre, h2.groupe, h3");
    if (!titreEl) return;
    const d = document.createElement("details");
    d.className = "pli " + (bloc.classList.contains("card") ? "card" : "bloc");
    d.dataset.reglage = id;
    const c = document.createElement("div"); c.className = "pli-corps";
    const actions = titreEl.querySelectorAll("button");
    if (actions.length) { const barre = document.createElement("div"); barre.className = "pli-actions"; actions.forEach((b) => barre.appendChild(b)); c.appendChild(barre); }
    while (bloc.firstChild) c.appendChild(bloc.firstChild);
    titreEl.classList.add("masque");
    (MASQUER[id] || []).forEach((sel) => bloc.querySelectorAll(sel).forEach((e) => e.classList.add("masque")));
    d.append(teteDePli(span("pli-titre", texteTitre(titreEl)), resumeVal(id)), c);
    bloc.replaceWith(d); suivreOuverture(d);
  }

  // Carte d'un mode de chat : le summary existant porte le résumé et le chevron.
  function pliMode(d) {
    const s = d.querySelector(":scope > summary");
    d.classList.add("pli"); d.removeAttribute("open");
    s.classList.add("pli-tete");
    s.querySelectorAll(".pastille, .chip").forEach((e) => e.classList.add("masque"));
    s.appendChild(resumeVal(d.dataset.reglage));
    s.insertAdjacentHTML("beforeend", CHEV);
    const c = document.createElement("div"); c.className = "pli-corps";
    while (d.children.length > 1) c.appendChild(d.children[1]);
    d.appendChild(c); suivreOuverture(d);
  }

  // « Général » n'est pas un réglage : ses trois lignes vivent à la même hauteur que les autres.
  function deballerGeneral() {
    const g = document.querySelector('.bloc[data-reglage="modes-general"]');
    if (!g) return;
    const h = g.querySelector("h2.bloc-titre, h3.bloc-titre");
    if (h) { h.classList.add("sous-titre"); g.before(h); }
    while (g.firstElementChild) g.before(g.firstElementChild);
    g.remove();
  }

  // Profils : la ligne « Vos profils » et la liste des profils forment un seul pli.
  function pliProfils() {
    const row = document.querySelector('.blocs[data-blocs="profils"] > .row[data-reglage="profils"]');
    if (!row) return;
    const liste = row.nextElementSibling;
    const b = row.querySelector(".lbl > b");
    const d = document.createElement("details"); d.className = "pli bloc"; d.dataset.reglage = "profils";
    const c = document.createElement("div"); c.className = "pli-corps";
    row.before(d);
    row.removeAttribute("data-reglage");
    if (b) b.classList.add("masque");
    c.appendChild(row);
    if (liste) c.appendChild(liste);
    d.append(teteDePli(span("pli-titre", b ? b.textContent : "Profils"), resumeVal("profils")), c);
    suivreOuverture(d);
  }

  // Stockage : la barre de filtres et la liste restent visibles ; le titre porte le résumé.
  function ligneStockage() {
    const h = document.querySelector("h3.sous-titre[data-stockage]");
    if (h) h.appendChild(span("row-val", "38 fichiers · 12 Mo"));
  }

  /* ───────── L'activité de mise à jour, épinglée ───────── */

  const mss = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  const chronoTxt = (s) => s < 60 ? s + " s" : s < 3600 ? Math.floor(s / 60) + " min " + String(s % 60).padStart(2, "0") + " s" : Math.floor(s / 3600) + " h " + String(Math.floor((s % 3600) / 60)).padStart(2, "0") + " min";
  const NOTE_RECO = '<p class="note-reco" role="status">La connexion coupe et revient — c\'est prévu pendant le redémarrage.</p>';

  function activite(zone) {
    if (!zone) return;
    const V = MajVue;
    let deplie = false, cle = null, dernier = null, etatPrec = null;

    const construire = (s) => {
      zone.dataset.etat = s.etat;
      if (s.etat === "verif") { zone.innerHTML = ""; return; }
      if (s.etat === "ajour") {
        zone.innerHTML = '<p class="maj-ligne"><span class="pastille ok"><i></i>Tout est à jour · vérifié ' + V.esc(s.verifieLabel) + "</span></p>";
        return;
      }
      const pliable = s.etat === "encours" || s.etat === "erreur";
      let cls = s.etat === "termine" ? "term" : s.etat === "disponible" ? "disp" : s.etat === "erreur" ? "err" : s.etat;
      if (pliable && deplie) cls += " deplie";
      if (s.etat === "encours" && s.stale && !deplie) cls += " stale";
      let titre, corps, action = "";
      if (s.etat === "disponible") {
        titre = "Mise à jour disponible"; corps = '<span class="maj-sous">1 à 3 minutes, tout seul</span>';
        action = '<button type="button" class="btn btn-primary" data-lancer>Mettre à jour</button>';
      } else if (s.etat === "encours") {
        titre = "Mise à jour en cours"; corps = '<span class="maj-etape"></span><span class="maj-stale"></span>';
      } else if (s.etat === "termine") {
        titre = "Mise à jour installée à " + V.esc(String(s.finA || "").slice(0, 5)); corps = "";
        action = '<button type="button" class="btn btn-primary" data-recharger>Recharger la page</button>';
      } else {
        titre = "Mise à jour impossible — rien n'a changé"; corps = "";
        action = '<button type="button" class="btn btn-outline" data-lancer>Réessayer</button>';
      }
      const droite = pliable
        ? '<span class="maj-age mono"></span><span class="maj-chrono"></span><button type="button" class="iconbtn maj-chev" aria-label="Voir le détail de la mise à jour" aria-expanded="' + deplie + '">' + CHEV + "</button>"
        : "";
      zone.innerHTML = '<div class="maj-carte ' + cls + '"><i class="maj-point"></i><div class="maj-txt"><b class="maj-titre">' + titre + "</b>" + corps + '</div><div class="maj-droite">' + action + droite + '</div><div class="maj-fil"></div></div>';
    };

    const majTextes = (s) => {
      const carte = zone.querySelector(".maj-carte");
      if (!carte) return;
      if (s.etat === "encours") {
        const j = s.jalon >= 0 ? s.jalons[s.jalon] : null;
        const silence = s.stale && !deplie;
        carte.querySelector(".maj-etape").textContent = j ? j.label + " · depuis " + mss(s.jalonAge) + " · durée habituelle " + j.duree : "";
        carte.querySelector(".maj-age").textContent = !silence && s.lastAge !== null ? "il y a " + V.duree(s.lastAge) : "";
        carte.querySelector(".maj-chrono").textContent = "depuis " + chronoTxt(s.elapsed || 0);
        carte.querySelector(".maj-stale").textContent = silence
          ? "Rien de nouveau depuis " + s.lastAge + " s — " + (s.silenceAttendu ? "attendu pendant la reconstruction" : "plus long que d'habitude")
          : "";
      }
      const fil = carte.querySelector(".maj-fil");
      const pliable = s.etat === "encours" || s.etat === "erreur";
      fil.innerHTML = pliable && deplie ? V.jalonsHtml(s) + V.filHtml(s, 6) + (s.reco ? NOTE_RECO : "") + V.gardeHtml(s) : "";
    };

    const rendre = (s) => {
      dernier = s;
      if (s.etat !== etatPrec) { etatPrec = s.etat; deplie = false; } // le fil se replie quand l'état change
      const k = s.etat + "|" + deplie + "|" + (s.etat === "encours" && s.stale && !deplie);
      if (k !== cle) { cle = k; construire(s); }
      majTextes(s);
    };
    Maj.on(rendre);

    // Un clic sur la carte (hors bouton) déplie ou replie le fil.
    zone.addEventListener("click", (e) => {
      if (e.target.closest("[data-lancer], [data-recharger], [data-verifier]")) return;
      const carte = zone.querySelector(".maj-carte");
      if (!carte || (!carte.classList.contains("encours") && !carte.classList.contains("err"))) return;
      deplie = !deplie;
      rendre(dernier);
    });
  }

  /* ───────── Raccourcis « Gérer les clés » / « Ouvrir » : défiler, pas changer de panneau ───────── */

  function aller(id) {
    const champ = document.querySelector("[data-recherche]");
    if (document.body.classList.contains("recherche") && champ) { champ.value = ""; window.recherche(""); postRecherche(); }
    let cible = document.querySelector('.sheet [data-pane="' + id + '"]');
    if (!cible) {
      const cont = document.querySelector('.sheet [data-blocs="' + id + '"]');
      if (cont) {
        const pli = cont.closest("details.pli");
        if (pli) pli.open = true;
        const h = cont.previousElementSibling;
        cible = h && h.matches(".sous-titre") ? h : pli || cont;
      }
    }
    if (!cible) return;
    const pane = document.querySelector(".sheet .pane"), maj = document.querySelector("[data-maj-activite]");
    const top = cible.getBoundingClientRect().top - pane.getBoundingClientRect().top + pane.scrollTop - (maj ? maj.offsetHeight : 0) - 12;
    pane.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    const section = cible.closest("[data-pane]") || cible;
    const tete = section.querySelector(":scope > h2") || section;
    tete.classList.remove("vise"); void tete.offsetWidth; tete.classList.add("vise");
  }
  document.addEventListener("click", (e) => {
    const g = e.target.closest("[data-goto]");
    if (!g) return;
    e.preventDefault(); e.stopPropagation();
    aller(g.dataset.goto);
  }, true);

  /* ───────── Recherche : ouvrir les plis qui cachent une correspondance ───────── */

  function aUneUniteVisible(apres) {
    for (let n = apres; n; n = n.nextElementSibling) {
      if (n.classList.contains("sous-titre") || n.matches("details.mode")) break; // « Général » ne couvre pas les modes
      if (n.hidden) continue;
      if (n.matches(".row, .pli, .bloc, .card")) return true;
      if ([...n.children].some((c) => !c.hidden && c.matches(".row, .pli, .bloc, .card"))) return true;
    }
    return false;
  }

  function postRecherche() {
    const champ = document.querySelector("[data-recherche]");
    const mode = document.body.classList.contains("recherche");
    const q = ((champ && champ.value) || "").trim().toLowerCase();
    document.querySelectorAll(".pane details.pli").forEach((d) => {
      if (!mode || d.hidden) { if (d.classList.contains("ouvert-recherche")) { d.classList.remove("ouvert-recherche"); d.open = false; } return; }
      if (d.open) return;
      const tete = d.querySelector(":scope > summary");
      if (tete && !tete.textContent.toLowerCase().includes(q) && d.textContent.toLowerCase().includes(q)) { d.classList.add("ouvert-recherche"); d.open = true; }
    });
    document.querySelectorAll(".pane .sous-titre:not([data-stockage])").forEach((h) => { h.hidden = mode && !aUneUniteVisible(h.nextElementSibling); });
    // Le stockage est une liste de fichiers, pas des réglages : ses lignes se filtrent toutes seules.
    const st = document.querySelector('[data-blocs="stockage"]');
    const hs = document.querySelector("h3.sous-titre[data-stockage]");
    if (st) {
      const hit = st.textContent.toLowerCase().includes(q);
      st.hidden = mode && !hit;
      if (hs) hs.hidden = mode && !hit;
      if (mode && hit) { const p = st.closest("[data-pane]"); if (p) p.hidden = false; }
      st.querySelectorAll(".data-r").forEach((r) => { r.hidden = mode && !r.textContent.toLowerCase().includes(q); });
      // Un dossier sans fichier visible n'affiche pas son en-tête.
      st.querySelectorAll(".data-h").forEach((h) => {
        let visible = !mode;
        for (let n = h.nextElementSibling; n && !n.classList.contains("data-h"); n = n.nextElementSibling) if (!n.hidden) visible = true;
        h.hidden = !visible;
      });
    }
  }
  let chercheur = null;
  document.addEventListener("input", (e) => {
    if (!e.target.closest("[data-recherche]")) return;
    // Le socle filtre à 120 ms : on passe juste après lui.
    clearTimeout(chercheur); chercheur = setTimeout(postRecherche, 190);
  });

  // Le chiffre à côté du curseur de largeur suit le curseur (le socle ne met que la valeur de ligne).
  document.addEventListener("input", (e) => {
    const sl = e.target.closest(".slider");
    if (!sl) return;
    const v = sl.closest(".ctl")?.querySelector(":scope > .v");
    if (v) v.textContent = sl.value + " %";
  });

  /* ───────── Mise en place ───────── */
  document.addEventListener("DOMContentLoaded", () => {
    // Une seule colonne : le socle a caché les panneaux au chargement (goto du premier raccourci).
    document.querySelectorAll(".sheet [data-pane]").forEach((p) => { p.hidden = false; });
    document.querySelectorAll(".sheet [data-goto]").forEach((b) => { b.classList.remove("on"); b.removeAttribute("aria-current"); });
    const appCard = document.querySelector("[data-app-card]");
    if (appCard) appCard.remove();
    deballerGeneral();
    pliProfils();
    ligneStockage();
    document.querySelectorAll('.pane [data-blocs] > .row:not([data-reglage="stockage-filtres"])').forEach(pliRow);
    document.querySelectorAll(".pane [data-blocs] > .bloc[data-reglage]:not(.pli), .pane [data-blocs] > .card[data-reglage]:not(.pli)").forEach(pliBloc);
    document.querySelectorAll(".pane details.mode").forEach(pliMode);
    activite(document.querySelector("[data-maj-activite]"));
    postRecherche();
  });
})();
