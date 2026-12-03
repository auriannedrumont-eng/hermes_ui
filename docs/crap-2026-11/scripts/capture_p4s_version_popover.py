# Capture du popover des versions (P4-s, VersionPopover) — browser_exec, helpers pré-importés.
# La carte « compteur-clics.html » porte une v2 TEMPORAIRE (sonde, ↩ de v1, étiquette
# « essai sonde ») pour que le badge v2 existe : badge → popover, liste, sélection d'une
# version NON courante (bouton « Restaurer v1 » actif), double-clic d'étiquette (champ,
# Échap = annule SANS fermer le popover — le contenu avale le clavier, C-04), clic extérieur
# (fermeture Radix). Gestes RÉELS (souris, clavier CDP). Aucune mutation : la restauration,
# l'épinglage, l'étiquette validée et le téléchargement ne sont PAS cliqués.
import json, re, time

OUT = globals().get("OUT", r"F:\hermes_web\docs\crap-2026-11\p4s-popover-avant.json")
POP = """document.querySelector('[data-radix-popper-content-wrapper]')"""
BADGE = """document.querySelector('[title="Historique des versions"]')"""
CARTE = """(() => { const b = document.querySelector('button[aria-label^="Artefact compteur-clics"]'); return b ? b.parentElement.outerHTML : null; })()"""
LIGNES = """[...document.querySelectorAll('[data-radix-popper-content-wrapper] [role="option"]')]"""
BOUTON_RESTAURER = """[...document.querySelectorAll('[data-radix-popper-content-wrapper] button')].find(b => /^Restaurer/.test(b.innerText.trim()))"""
CHAMP = """document.querySelector('[data-radix-popper-content-wrapper] input[aria-label^="Étiquette de v"]')"""


def normalise(h):
    s = re.sub(r"radix-_r_[0-9a-z]+_-?", "radix-_r_N_", h)
    s = re.sub(r"radix-\d+", "radix-N", s)
    s = re.sub(r"(Dnd[A-Za-z]+)-\d+", r"\1-N", s)
    return re.sub(r'\sstyle="[^"]*"', "", s)


def identique(a, b):
    return normalise(a or "") == normalise(b or "")


def pop(): return js('(' + POP + ' || {outerHTML: null}).outerHTML')
def rect(expr):
    return js('(() => { const el = ' + expr + '; if (!el) return null; el.scrollIntoView({block:"nearest"}); const q = el.getBoundingClientRect(); return {x: q.x + q.width / 2, y: q.y + q.height / 2}; })()')


def clic(expr, pause=0.7):
    r = rect(expr)
    if not r:
        raise SystemExit("clic : cible introuvable — " + expr[:90])
    click_at_xy(r["x"], r["y"]); time.sleep(pause)
    return r


def double_clic(expr):
    r = rect(expr)
    if not r:
        raise SystemExit("double-clic : cible introuvable — " + expr[:90])
    for count in (1, 2):
        cdp('Input.dispatchMouseEvent', type='mousePressed', x=r["x"], y=r["y"], button='left', clickCount=count)
        cdp('Input.dispatchMouseEvent', type='mouseReleased', x=r["x"], y=r["y"], button='left', clickCount=count)
        time.sleep(0.08)
    time.sleep(0.6)


def touche(key, code, vk):
    cdp('Input.dispatchKeyEvent', type='keyDown', key=key, code=code, windowsVirtualKeyCode=vk)
    cdp('Input.dispatchKeyEvent', type='keyUp', key=key, code=code, windowsVirtualKeyCode=vk)


for t in cdp('Target.getTargets')['targetInfos']:
    if t.get('type') == 'page' and '127.0.0.1:81' in t.get('url', ''):
        cdp('Target.closeTarget', targetId=t['targetId'])
ensure_real_tab(); new_tab("http://127.0.0.1:81/"); wait_for_load()
cdp('Emulation.setDeviceMetricsOverride', width=1440, height=900, deviceScaleFactor=1, mobile=False)
time.sleep(3.5)
if js('document.body.innerText.includes("déjà ouvert")'):
    r = js('(() => { const b = [...document.querySelectorAll("button")].find(b => b.textContent.includes("Garder cette page ouverte")); if (!b) return null; b.scrollIntoView({block:"center"}); const q = b.getBoundingClientRect(); return {x: q.x + q.width/2, y: q.y + q.height/2}; })()')
    if r: click_at_xy(r["x"], r["y"]); time.sleep(1)
if not js('document.body.innerHTML.length'):
    raise SystemExit("ABORT — page vide")
js('window.__errs = []; const oe = console.error; console.error = (...a) => { window.__errs.push(a.map(String).join(" ").slice(0, 300)); oe(...a); }; window.addEventListener("error", e => window.__errs.push(String(e.message).slice(0, 300)));')
etat = {"horodatage": time.strftime("%Y-%m-%d %H:%M:%S"), "notes": []}
try:
    # Conversation « compteur-clics » (titre unique) par sa ligne de sidebar
    clic("""(() => { const li = [...document.querySelectorAll('div.bg-sidebar li')].find(l => l.textContent.includes('bouton qui')); return li ? li.firstElementChild : null; })()""", pause=2.5)
    etat["carte"] = js(CARTE)
    etat["badge"] = js('(' + BADGE + ' || {textContent: null}).textContent.trim()')
    print("carte :", len(etat["carte"] or ""), "car. | badge :", repr(etat["badge"]))
    if not etat["badge"]:
        raise SystemExit("ABORT — badge absent (v2 temporaire non servie)")

    # 1. Ouverture : contenu du popover (liste v2 ↩ « essai sonde », v1)
    clic(BADGE, pause=1.4)
    etat["ouvert"] = pop()
    etat["lignes"] = js("""[...document.querySelectorAll('[data-radix-popper-content-wrapper] [role="option"]')].map(l => l.innerText.replace(/\\n/g, ' | '))""")
    etat["en_tete"] = js("""(() => { const p = document.querySelector('[data-radix-popper-content-wrapper]'); return p ? p.innerText.split('\\n').slice(0, 2).join(' | ') : null; })()""")
    print("ouvert :", len(etat["ouvert"] or ""), "car. | lignes :", etat["lignes"], "| en-tête :", repr(etat["en_tete"]))

    # 2. Sélection de la version NON courante (v1, en bas de liste) → « Restaurer v1 » actif
    clic(LIGNES + "[1]", pause=0.6)
    etat["selection"] = pop()
    etat["restaurer"] = js("(() => { const b = " + BOUTON_RESTAURER + "; return b ? { texte: b.innerText.trim(), desactive: b.disabled } : null; })()")
    etat["selectionnes"] = js("""[...document.querySelectorAll('[data-radix-popper-content-wrapper] [role="option"][aria-selected="true"]')].map(l => l.innerText.replace(/\\n/g, ' | '))""")
    print("selection :", etat["restaurer"], "| sélectionnées :", etat["selectionnes"])

    # 3. Double-clic sur la ligne v2 → champ d'étiquette (valeur « essai sonde »)
    double_clic(LIGNES + "[0]")
    etat["edition"] = pop()
    etat["edition_valeur"] = js('(' + CHAMP + ' || {value: null}).value')
    etat["edition_aria"] = js('(' + CHAMP + ' || {getAttribute: () => null}).getAttribute("aria-label")')
    print("edition :", len(etat["edition"] or ""), "car. | valeur :", repr(etat["edition_valeur"]), "| aria :", repr(etat["edition_aria"]))

    # 4. Échap dans le champ : l'édition s'annule ; Radix ferme AUSSI le popover (écoute
    #    native du document — le stopPropagation C-04 n'y change rien, mesuré)
    touche("Escape", "Escape", 27); time.sleep(0.7)
    etat["apres_echap_popover_absent"] = not js('!!' + POP)
    etat["apres_echap_champ_absent"] = not js('!!' + CHAMP)
    print("après Échap : popover absent =", etat["apres_echap_popover_absent"], "| champ absent =", etat["apres_echap_champ_absent"])

    # 5. Réouverture puis clic extérieur (en-tête du chat) → fermeture Radix
    clic(BADGE, pause=1.2)
    etat["rouvert"] = pop()
    clic("document.querySelector('header')", pause=0.8)
    etat["ferme_absent"] = not js('!!' + POP)
    print("rouvert :", len(etat["rouvert"] or ""), "car. | fermé par clic extérieur :", etat["ferme_absent"])
    etat["erreurs"] = js('JSON.stringify(window.__errs || [])')
    print("erreurs console :", etat["erreurs"][:300])
finally:
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(etat, f, ensure_ascii=False, indent=1)
    print("écrit :", OUT)
