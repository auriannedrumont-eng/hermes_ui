# Capture de la sidebar (P4-r, Sidebar) — exécuté par browser_exec (helpers pré-importés).
# États (outerHTML de la racine div.bg-sidebar, sauf le dialogue de liaison) : repos,
# recherche (un mot du nom du premier dossier : dossiers trouvés), recherche vide
# (« Aucun résultat. »), retour au repos, dossier replié par chevron S'IL EXISTE (sinon
# noté SANS OBJET), renommage ouvert (menu ⋯ réel → Renommer → champ) puis annulé (Échap
# réel), sous-dossier ouvert puis annulé, dossier ouvert depuis les résultats (requête
# effacée, arbre de retour), deux glisser-déposer SANS mutation (une conversation « Sans
# dossier » relâchée sur le libellé de sa propre zone : gererDragEnd tourne,
# onMoveConversation n'est pas appelé — même dossier ; la rangée du dossier relâchée sur
# elle-même : reorderRacines rend null), liaison disque (sélecteur natif désactivé DANS LA
# PAGE → modale maison, fermée par Échap). Gestes RÉELS (souris CDP, clavier CDP,
# fill_input) ; erreurs console collectées. Les « identique au repos » comparent APRÈS
# neutralisation des identifiants auto-générés (Radix, dnd-kit) ; le JSON garde le brut.
import json, re, time

OUT = globals().get("OUT", r"F:\hermes_web\docs\crap-2026-11\p4r-sidebar-avant.json")
RACINE = 'document.querySelector("div.bg-sidebar")'
CHAMP = 'input[aria-label^="Rechercher dans les dossiers"]'
CHAMP_JS = """document.querySelector('input[aria-label^="Rechercher dans les dossiers"]')"""
PREMIER_DOSSIER = """document.querySelector('[id^="dossier-"]')"""
CHEVRON_OUVERT = """document.querySelector('[id^="dossier-"] button[aria-label^="Replier "]')"""
CHEVRON_FERME = """document.querySelector('[id^="dossier-"] button[aria-label^="Déplier "]')"""
OPTIONS = """document.querySelector('[id^="dossier-"] button[aria-label^="Options pour "]')"""
RESULTAT_DOSSIER = """document.querySelector('div.overflow-y-auto > div.pb-2 > button')"""
LIBELLE_SANS_DOSSIER = """[...document.querySelectorAll('div.bg-sidebar p')].find(p => p.textContent.trim() === 'Sans dossier')"""
ZONE_SANS_DOSSIER = LIBELLE_SANS_DOSSIER + ".parentElement"
LIGNE_SANS_DOSSIER = """document.querySelector('div.bg-sidebar ul.space-y-px li > div')"""
ICONE_DOSSIER = """(document.querySelector('[id^="dossier-"]') || { querySelector: () => null }).querySelector('svg.lucide-folder')"""
DIALOGUE = """document.querySelector('[role="dialog"]')"""
BOUTON_LIER = """document.querySelector('button[aria-label="Lier un dossier du disque"]')"""


def menuitem(texte):
    return """[...document.querySelectorAll('[role="menuitem"]')].find(e => e.textContent.trim().startsWith('""" + texte + """'))"""


def normalise(h):
    s = re.sub(r"radix-_r_[0-9a-z]+_-?", "radix-_r_N_", h)
    s = re.sub(r"(Dnd[A-Za-z]+)-\d+", r"\1-N", s)
    # dnd-kit laisse un attribut style vide sur l'élément glissé après relâche
    return re.sub(r'\sstyle="[^"]*"', "", s)


def identique(a, b):
    return normalise(a) == normalise(b)


def racine(): return js(RACINE + '.outerHTML')
def valeur(): return js('(' + CHAMP_JS + ' || {}).value ?? null')
def erreurs(): return js('JSON.stringify(window.__errs || [])')


def rect(expr):
    return js('(() => { const el = ' + expr + '; if (!el) return null; el.scrollIntoView({block:"nearest"}); const q = el.getBoundingClientRect(); return {x: q.x + q.width / 2, y: q.y + q.height / 2, w: q.width, h: q.height}; })()')


def clic(expr):
    r = rect(expr)
    if not r:
        raise SystemExit("clic : cible introuvable — " + expr[:90])
    click_at_xy(r["x"], r["y"]); time.sleep(0.7)
    return r


def touche(key, code, vk):
    cdp('Input.dispatchKeyEvent', type='keyDown', key=key, code=code, windowsVirtualKeyCode=vk)
    cdp('Input.dispatchKeyEvent', type='keyUp', key=key, code=code, windowsVirtualKeyCode=vk)


def echap(): touche("Escape", "Escape", 27); time.sleep(0.7)


def souris(type_, x, y, bouton=None, boutons=None):
    kw = dict(type=type_, x=x, y=y)
    if bouton: kw.update(button=bouton, clickCount=1)
    if boutons is not None: kw.update(buttons=boutons)
    cdp('Input.dispatchMouseEvent', **kw)


def glisser_xy(x1, y1, x2, y2, zone):
    """Presser au point de départ, activer (> 6 px), survoler l'arrivée, relâcher."""
    souris('mouseMoved', x1, y1); souris('mousePressed', x1, y1, 'left'); time.sleep(0.2)
    souris('mouseMoved', x1 + 4, y1 + 4, 'left', 1)
    souris('mouseMoved', x1 + 14, y1 + 14, 'left', 1); time.sleep(0.3)
    souris('mouseMoved', (x1 + x2) / 2, (y1 + y2) / 2, 'left', 1); time.sleep(0.2)
    souris('mouseMoved', x2, y2, 'left', 1); time.sleep(0.5)
    survol = js('(' + zone + ').className')
    pendant = racine()
    souris('mouseReleased', x2, y2, 'left'); time.sleep(0.8)
    return {"survol": survol, "pendant": pendant}


# ── Ouverture de la page (1440x900), garde mon-onglet, collecte d'erreurs ──
for t in cdp('Target.getTargets')['targetInfos']:
    if t.get('type') == 'page' and '127.0.0.1:81' in t.get('url', ''):
        cdp('Target.closeTarget', targetId=t['targetId'])
ensure_real_tab(); new_tab("http://127.0.0.1:81/"); wait_for_load()
cdp('Emulation.setDeviceMetricsOverride', width=1440, height=900, deviceScaleFactor=1, mobile=False)
time.sleep(3.5)
if js('document.body.innerText.includes("déjà ouvert")'):
    r = js('(() => { const b = [...document.querySelectorAll("button")].find(b => b.textContent.includes("Garder cette page ouverte")); if (!b) return null; b.scrollIntoView({block:"center"}); const q = b.getBoundingClientRect(); return {x: q.x + q.width/2, y: q.y + q.height/2}; })()')
    if r: click_at_xy(r["x"], r["y"]); time.sleep(1)
n_body = js('document.body.innerHTML.length')
if not n_body:
    raise SystemExit("ABORT — corps de page vide (coquille) : re-naviguer")
js('window.__errs = []; const oe = console.error; console.error = (...a) => { window.__errs.push(a.map(String).join(" ").slice(0, 300)); oe(...a); }; window.addEventListener("error", e => window.__errs.push(String(e.message).slice(0, 300)));')
etat = {"horodatage": time.strftime("%Y-%m-%d %H:%M:%S"), "body": n_body, "notes": []}
try:
    if valeur() != "":
        raise SystemExit("ABORT — une recherche est déjà saisie : " + repr(valeur()[:60]))
    etat["repos"] = racine()
    nom = js('(' + PREMIER_DOSSIER + ' ? ' + PREMIER_DOSSIER + '.querySelector("[title]").getAttribute("title") : null)')
    etat["nom_dossier"] = nom
    mot = js("""(() => { const n = """ + json.dumps(nom or "") + """; const w = n.split(/\\s+/).find(w => /^[A-Za-z\\u00C0-\\u017F]{4,}$/.test(w)); return w || n.slice(0, 2); })()""")
    etat["mot"] = mot
    print("repos :", len(etat["repos"]), "car. | body", n_body, "| dossier:", repr(nom), "| mot:", repr(mot))

    # 1. Recherche fructueuse (dossiers, après le debounce) puis vide, retour au repos
    fill_input(CHAMP, mot); time.sleep(1.8)
    etat["recherche"] = racine(); etat["recherche_valeur"] = valeur()
    etat["recherche_sections"] = js("""[...document.querySelectorAll('div.bg-sidebar p')].map(p => p.textContent.trim()).filter(t => ['Dossiers','Conversations','Dans les messages','Aucun résultat.'].includes(t))""")
    print("recherche :", len(etat["recherche"]), "car. | sections :", etat["recherche_sections"])
    fill_input(CHAMP, "zzqkxjw"); time.sleep(1.8)
    etat["recherche_vide"] = racine(); etat["recherche_vide_valeur"] = valeur()
    print("recherche vide :", len(etat["recherche_vide"]), "car. | « Aucun résultat » :", "Aucun résultat." in etat["recherche_vide"])
    echap(); time.sleep(0.6)
    etat["apres_recherche"] = racine(); etat["apres_recherche_valeur"] = valeur()
    print("après recherche : valeur", repr(etat["apres_recherche_valeur"]), "| identique au repos (neutralisé) :", identique(etat["apres_recherche"], etat["repos"]))

    # 2. Repli du dossier par chevron — SANS OBJET si le dossier n'a ni sous-dossier ni conversation directe
    if js('!!' + CHEVRON_OUVERT):
        etat["chevron_avant"] = js('(' + CHEVRON_OUVERT + ').getAttribute("aria-label")')
        clic(CHEVRON_OUVERT)
        etat["replie"] = racine()
        etat["chevron_apres"] = js('(' + CHEVRON_FERME + ' ? ' + CHEVRON_FERME + '.getAttribute("aria-label") : null')
        print("replié :", len(etat["replie"]), "car. | chevron", repr(etat["chevron_avant"]), "->", repr(etat["chevron_apres"]))
        clic(CHEVRON_FERME)
        etat["replie_retour"] = racine()
        print("rouvert : identique au repos (neutralisé) :", identique(etat["replie_retour"], etat["repos"]))
    else:
        etat["notes"].append("repli par chevron SANS OBJET : le dossier n'a ni sous-dossier ni conversation directe (pas de chevron) — basculer / estOuvert non exercés à l'écran, corps verbatim + rejeu")
        print("repli : SANS OBJET (pas de chevron sur ce dossier)")

    # 3. Renommage : menu ⋯ réel → Renommer → champ ; Échap réel → fermé
    clic(OPTIONS); clic(menuitem("Renommer")); time.sleep(0.4)
    etat["renommer"] = racine()
    etat["renommer_champ"] = js("""(() => { const i = document.querySelector('input[aria-label="Nouveau nom du dossier"]'); return i ? i.value : null; })()""")
    print("renommer :", len(etat["renommer"]), "car. | champ :", repr(etat["renommer_champ"]))
    etat["focus_apres_menu"] = js('(() => { const a = document.activeElement; return a ? a.tagName + " " + (a.getAttribute("aria-label") || "").slice(0, 40) : null; })()')
    print("   focus après le menu :", repr(etat["focus_apres_menu"]), "→ clic réel dans le champ, puis Échap réel")
    clic("""document.querySelector('input[aria-label="Nouveau nom du dossier"]')""")
    echap()
    etat["renommer_ferme"] = racine()
    print("renommer fermé : champ absent :", not js('!!document.querySelector(\'input[aria-label="Nouveau nom du dossier"]\')'), "| identique au repos (neutralisé) :", identique(etat["renommer_ferme"], etat["repos"]))

    # 4. Sous-dossier : menu ⋯ réel → Nouveau sous-dossier → champ ; Échap réel → fermé
    clic(OPTIONS); clic(menuitem("Nouveau sous-dossier")); time.sleep(0.4)
    etat["sous_dossier"] = racine()
    etat["sous_dossier_placeholder"] = js("""(() => { const i = document.querySelector('input[aria-label="Nom du nouveau sous-dossier"]'); return i ? i.placeholder : null; })()""")
    print("sous-dossier :", len(etat["sous_dossier"]), "car. | placeholder :", repr(etat["sous_dossier_placeholder"]))
    clic("""document.querySelector('input[aria-label="Nom du nouveau sous-dossier"]')""")
    echap()
    etat["sous_dossier_ferme"] = racine()
    print("sous-dossier fermé : identique au repos (neutralisé) :", identique(etat["sous_dossier_ferme"], etat["repos"]))

    # 5. Dossier ouvert depuis les résultats de recherche (ouvrirDossier : requête effacée)
    fill_input(CHAMP, mot); time.sleep(1.8)
    clic(RESULTAT_DOSSIER)
    etat["ouvert_trouve"] = racine(); etat["ouvert_trouve_valeur"] = valeur()
    print("ouvert depuis recherche : valeur", repr(etat["ouvert_trouve_valeur"]), "| identique au repos (neutralisé) :", identique(etat["ouvert_trouve"], etat["repos"]))

    # 6. Glisser-déposer SANS mutation : (a) conversation « Sans dossier » → libellé de sa zone ;
    #    (b) rangée du dossier (icône) → 10 px à droite (sa propre zone)
    a = rect(LIGNE_SANS_DOSSIER); b = rect(LIBELLE_SANS_DOSSIER)
    if a and b:
        g = glisser_xy(a["x"], a["y"], b["x"], b["y"], ZONE_SANS_DOSSIER)
        etat["glisser_conv"] = g
        print("glisser conversation : zone en surbrillance au relâcher =", "ring-hermes" in g["survol"], "| pendant", len(g["pendant"]), "car.")
        etat["glisser_conv_apres"] = racine()
        print("   après relâche : identique au repos (neutralisé) :", identique(etat["glisser_conv_apres"], etat["repos"]))
    else:
        etat["glisser_conv"] = None; etat["notes"].append("glisser conversation SANS OBJET")
        print("glisser conversation : SANS OBJET (pas de ligne Sans dossier ni de libellé)")
    a = rect(ICONE_DOSSIER)
    if a:
        g = glisser_xy(a["x"], a["y"], a["x"] + 10, a["y"], PREMIER_DOSSIER)
        etat["glisser_dossier"] = g
        print("glisser dossier : zone en surbrillance au relâcher =", "ring-hermes" in g["survol"], "| pendant", len(g["pendant"]), "car.")
        etat["glisser_dossier_apres"] = racine()
        print("   après relâche : identique au repos (neutralisé) :", identique(etat["glisser_dossier_apres"], etat["repos"]))
    else:
        etat["glisser_dossier"] = None; etat["notes"].append("glisser dossier SANS OBJET")
        print("glisser dossier : SANS OBJET (pas d'icône de dossier)")

    # 7. Liaison disque : sélecteur natif désactivé DANS LA PAGE → modale maison ; Échap réel
    if js('!!' + BOUTON_LIER):
        js('(() => { Object.defineProperty(window, "showDirectoryPicker", { value: undefined, configurable: true }); return true; })()')
        etat["picker_desactive"] = js('typeof window.showDirectoryPicker')
        clic(BOUTON_LIER); time.sleep(0.5)
        etat["liaison_dialogue"] = js('(' + DIALOGUE + ' || {outerHTML: null}).outerHTML')
        print("liaison : dialogue ouvert :", bool(etat["liaison_dialogue"]), "|", len(etat["liaison_dialogue"] or ""), "car.")
        echap(); time.sleep(0.5)
        etat["liaison_ferme"] = racine(); etat["liaison_dialogue_ferme"] = js('!!' + DIALOGUE)
        print("liaison fermée : dialogue absent :", not etat["liaison_dialogue_ferme"], "| identique au repos (neutralisé) :", identique(etat["liaison_ferme"], etat["repos"]))
    else:
        etat["liaison_dialogue"] = None; etat["notes"].append("liaison SANS OBJET (base vide, pas de bouton)")
        print("liaison : SANS OBJET (base vide, pas de bouton 📁)")
except SystemExit as e:
    etat["notes"].append("ARRÊT : " + str(e))
    print("ARRÊT :", e)
finally:
    etat["erreurs"] = erreurs()
    print("erreurs console :", etat["erreurs"][:300])
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(etat, f, ensure_ascii=False, indent=1)
    print("écrit :", OUT)
