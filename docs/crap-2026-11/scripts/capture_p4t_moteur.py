# Capture de la carte moteur « Hermes » (P4-t, AgentMotorEnTete) — browser_exec.
# Ouvre Paramètres (⚙ de l'en-tête), va sur Système, relève le DOM de la SECTION
# de la carte (#t-motor) et de son en-tête (premier div : pastille + fil + cause +
# boutons — exactement le bloc découpé). Gestes RÉELS (souris CDP). Aucune action
# mutante (aucun bouton cliqué dans la carte).
import json, re, time

OUT = globals().get("OUT", r"F:\hermes_web\docs\crap-2026-11\p4t-moteur-avant.json")
SECTION = """(() => { const h = document.querySelector('#t-motor'); if (!h) return null; let s = h; while (s && s.tagName !== 'SECTION') s = s.parentElement; return s ? s.outerHTML : null; })()"""
ENTETE = """(() => { const h = document.querySelector('#t-motor'); if (!h) return null; let s = h; while (s && s.tagName !== 'SECTION') s = s.parentElement; const d = s && s.querySelector(':scope > div'); return d ? d.outerHTML : null; })()"""


def normalise(h):
    s = re.sub(r"radix-_r_[0-9a-z]+_-?", "radix-_r_N_", h)
    s = re.sub(r"radix-\d+", "radix-N", s)
    s = re.sub(r"(Dnd[A-Za-z]+)-\d+", r"\1-N", s)
    s = re.sub(r"\d{1,2}:\d{2}", "HH:MM", s)          # « vérifiée aujourd'hui à 22:51 », horodatages
    s = re.sub(r"\d{2}/\d{2} \d{2}:\d{2}", "JJ/MM HH:MM", s)
    s = re.sub(r"il y a \d+ (s|min)", "il y a N", s)
    return re.sub(r'\sstyle="[^"]*"', "", s)


def rect(expr):
    return js('(() => { const el = ' + expr + '; if (!el) return null; el.scrollIntoView({block:"nearest"}); const q = el.getBoundingClientRect(); return {x: q.x + q.width / 2, y: q.y + q.height / 2}; })()')


def clic(expr, pause=0.9):
    r = rect(expr)
    if not r:
        raise SystemExit("clic : cible introuvable — " + expr[:90])
    click_at_xy(r["x"], r["y"]); time.sleep(pause)
    return r


for t in cdp("Target.getTargets")["targetInfos"]:
    if t.get("type") == "page" and "127.0.0.1:81" in t.get("url", ""):
        cdp("Target.closeTarget", targetId=t["targetId"])
ensure_real_tab(); new_tab("http://127.0.0.1:81/"); wait_for_load()
cdp("Emulation.setDeviceMetricsOverride", width=1440, height=900, deviceScaleFactor=1, mobile=False)
time.sleep(3.5)
if js('document.body.innerText.includes("déjà ouvert")'):
    r = js('(() => { const b = [...document.querySelectorAll("button")].find(b => b.textContent.includes("Garder cette page ouverte")); if (!b) return null; b.scrollIntoView({block:"center"}); const q = b.getBoundingClientRect(); return {x: q.x + q.width/2, y: q.y + q.height/2}; })()')
    if r:
        click_at_xy(r["x"], r["y"]); time.sleep(1)
if not js("document.body.innerHTML.length"):
    raise SystemExit("ABORT — page vide")
js('window.__errs = []; const oe = console.error; console.error = (...a) => { window.__errs.push(a.map(String).join(" ").slice(0, 300)); oe(...a); }; window.addEventListener("error", e => window.__errs.push(String(e.message).slice(0, 300)));')

# Paramètres (⚙), puis la section Système si la carte n'est pas déjà rendue.
if not js("!!document.querySelector('#t-motor')"):
    clic("""document.querySelector('button[aria-label^="Ouvrir les paramètres"]')""", 1.6)
if not js("!!document.querySelector('#t-motor')"):
    clic("""[...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Système')""", 1.6)
time.sleep(0.8)

section = js("(" + SECTION + ")")
entete = js("(" + ENTETE + ")")
if not section:
    raise SystemExit("ABORT — carte moteur introuvable à l'écran")
releve = {
    "section_len": len(section),
    "entete_len": len(entete or ""),
    "section": normalise(section),
    "entete": normalise(entete or ""),
    "hermes_offline": bool(js('document.body.innerText.includes("[HERMES_OFFLINE]")')),
    "erreurs": js("window.__errs"),
    "titre": js("document.title"),
}
open(OUT, "w", encoding="utf-8").write(json.dumps(releve, ensure_ascii=False, indent=1))
print("OUT", OUT)
print("section", releve["section_len"], "entete", releve["entete_len"],
      "offline", releve["hermes_offline"], "erreurs", releve["erreurs"])
