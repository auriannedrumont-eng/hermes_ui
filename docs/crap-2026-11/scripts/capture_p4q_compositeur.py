# Capture du compositeur (P4-q, Composer) — exécuté par browser_exec (helpers pré-importés).
# États : repos, frappe (brouillon), menu slash (« / » puis « /pl »), glisser-déposer (événements
# SYNTHÉTIQUES dragenter/dragleave — dit comme tel), retour au repos (brouillon effacé par
# touches réelles). Frappe RÉELLE (fill_input) ; erreurs console collectées.
import json, time

OUT = globals().get("OUT", r"F:\hermes_web\docs\crap-2026-11\p4q-compositeur-avant.json")
RACINE = 'document.querySelector("textarea").closest("div.relative").parentElement'

def racine(): return js(RACINE + '.outerHTML')
def valeur(): return js('document.querySelector("textarea").value')
def erreur_console(): return js('JSON.stringify(window.__errs || [])')

for t in cdp('Target.getTargets')['targetInfos']:
    if t.get('type') == 'page' and '127.0.0.1:81' in t.get('url', ''):
        cdp('Target.closeTarget', targetId=t['targetId'])
ensure_real_tab(); new_tab("http://127.0.0.1:81/"); wait_for_load()
cdp('Emulation.setDeviceMetricsOverride', width=1440, height=900, deviceScaleFactor=1, mobile=False)
time.sleep(3.5)
if js('document.body.innerText.includes("déjà ouvert")'):
    r = js('(() => { const b = [...document.querySelectorAll("button")].find(b => b.textContent.includes("Garder cette page ouverte")); if (!b) return null; b.scrollIntoView({block:"center"}); const q = b.getBoundingClientRect(); return {x: q.x + q.width/2, y: q.y + q.height/2}; })()')
    if r: click_at_xy(r["x"], r["y"]); time.sleep(1)
js('window.__errs = []; const oe = console.error; console.error = (...a) => { window.__errs.push(a.map(String).join(" ").slice(0, 300)); oe(...a); }; window.addEventListener("error", e => window.__errs.push(String(e.message).slice(0, 300)));')
etat = {"horodatage": time.strftime("%Y-%m-%d %H:%M:%S")}
if valeur() != "":
    print("ABORT — un brouillon est déjà présent :", repr(valeur()[:60])); raise SystemExit(2)
etat["repos"] = racine()
print("repos :", len(etat["repos"]), "car. | valeur:", repr(valeur()))

# 1. Frappe réelle d'un brouillon
fill_input('textarea', "Bonj"); time.sleep(1.2)
etat["frappe"] = racine(); etat["frappe_valeur"] = valeur()
print("frappe :", len(etat["frappe"]), "car. | valeur:", repr(etat["frappe_valeur"]))

# 2. Menu slash : effacer (touches réelles), taper « / » puis « pl »
for _ in range(4):
    cdp('Input.dispatchKeyEvent', type='keyDown', key='Backspace', code='Backspace', windowsVirtualKeyCode=8)
    cdp('Input.dispatchKeyEvent', type='keyUp', key='Backspace', code='Backspace', windowsVirtualKeyCode=8)
time.sleep(0.5)
assert valeur() == "", "effacement non conforme : " + repr(valeur())
fill_input('textarea', "/"); time.sleep(0.9)
etat["slash"] = racine()
etat["slash_items"] = js('(() => { const r = ' + RACINE + '; return [...r.querySelectorAll("button, [role=option]")].map(b => b.textContent.trim().slice(0, 40)).filter(t => t); })()')
fill_input('textarea', "pl"); time.sleep(0.9)
etat["slash_pl"] = racine(); etat["slash_pl_valeur"] = valeur(); etat["slash_pl_items"] = js('(() => { const r = ' + RACINE + '; return [...r.querySelectorAll("button, [role=option]")].map(b => b.textContent.trim().slice(0, 40)).filter(t => t); })()')
print("slash :", len(etat["slash"]), "car. | /pl :", len(etat["slash_pl"]), "car. | éléments /pl :", etat["slash_pl_items"][:4])

# 3. Glisser-déposer : événements SYNTHÉTIQUES (dragenter puis dragleave)
for _ in range(3):
    cdp('Input.dispatchKeyEvent', type='keyDown', key='Backspace', code='Backspace', windowsVirtualKeyCode=8)
    cdp('Input.dispatchKeyEvent', type='keyUp', key='Backspace', code='Backspace', windowsVirtualKeyCode=8)
time.sleep(0.5)
js('(() => { const el = document.querySelector("textarea").closest("div.relative"); const dt = new DataTransfer(); dt.items.add(new File(["x"], "x.txt", { type: "text/plain" })); el.dispatchEvent(new DragEvent("dragenter", { bubbles: true, cancelable: true, dataTransfer: dt })); })()')
time.sleep(0.5)
etat["glisser"] = racine(); etat["glisser_actif"] = js('document.querySelector("textarea").closest("div.relative").className.includes("ring-hermes")')
print("glisser :", len(etat["glisser"]), "car. | actif :", etat["glisser_actif"])
js('(() => { const el = document.querySelector("textarea").closest("div.relative"); const dt = new DataTransfer(); el.dispatchEvent(new DragEvent("dragleave", { bubbles: true, cancelable: true, dataTransfer: dt })); })()')
time.sleep(0.5)
etat["apres_glisser"] = racine(); etat["apres_glisser_actif"] = js('document.querySelector("textarea").closest("div.relative").className.includes("ring-hermes")')
print("après glisser :", len(etat["apres_glisser"]), "car. | actif :", etat["apres_glisser_actif"], "| identique au repos :", etat["apres_glisser"] == etat["repos"])

# 4. Retour au repos : effacer, attendre le debounce, vérifier le brouillon parti
for _ in range(4):
    cdp('Input.dispatchKeyEvent', type='keyDown', key='Backspace', code='Backspace', windowsVirtualKeyCode=8)
    cdp('Input.dispatchKeyEvent', type='keyUp', key='Backspace', code='Backspace', windowsVirtualKeyCode=8)
time.sleep(1.8)
etat["final"] = racine(); etat["final_valeur"] = valeur()
etat["brouillons_localStorage"] = js('JSON.stringify(Object.keys(localStorage).filter(k => /draft/i.test(k)))')
print("final :", len(etat["final"]), "car. | valeur:", repr(etat["final_valeur"]), "| clés brouillon :", etat["brouillons_localStorage"])
etat["erreurs"] = erreur_console()
print("erreurs console :", etat["erreurs"][:200])
with open(OUT, "w", encoding="utf-8") as f:
    json.dump(etat, f, ensure_ascii=False, indent=1)
print("écrit :", OUT)
