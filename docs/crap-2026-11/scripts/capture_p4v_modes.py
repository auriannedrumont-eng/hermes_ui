# Capture de la section « Modes de chat » (P4-v, ModesSection) — browser_exec.
# Ouvre Paramètres (⚙), va sur « Modes », relève le DOM de la section entière
# (titre, bandeau, 7 cartes, consignes, pied). Gestes RÉELS (souris CDP).
# Aucune saisie, aucun bouton cliqué dans la section (aucune écriture).
import json, re, time

OUT = globals().get("OUT", r"F:\hermes_web\docs\crap-2026-11\p4v-modes-avant.json")
SECTION = """(() => { const h = [...document.querySelectorAll('h1')].find(e => e.textContent.trim() === 'Modes de chat'); if (!h) return null; const s = h.closest('section'); return s ? s.outerHTML : null; })()"""


def normalise(h):
    s = re.sub(r"radix-_r_[0-9a-z]+_-?", "radix-_r_N_", h)
    s = re.sub(r"radix-\d+", "radix-N", s)
    s = re.sub(r"\d{1,2}:\d{2}", "HH:MM", s)
    return re.sub(r'\sstyle="[^"]*"', "", s)


def rect(expr):
    return js('(() => { const el = ' + expr + '; if (!el) return null; el.scrollIntoView({block:"center"}); const q = el.getBoundingClientRect(); return {x: q.x + q.width / 2, y: q.y + q.height / 2}; })()')


def clic(expr, pause=1.2):
    r = rect(expr)
    if not r:
        raise SystemExit("clic : cible introuvable — " + expr[:90])
    click_at_xy(r["x"], r["y"]); time.sleep(pause)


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

if not js("!!document.querySelector('section h1')"):
    clic("""document.querySelector('button[aria-label^="Ouvrir les paramètres"]')""", 1.6)
if not js("""[...document.querySelectorAll('h1')].some(e => e.textContent.trim() === 'Modes de chat')"""):
    clic("""[...document.querySelectorAll('button, a')].find(b => b.textContent.trim() === 'Modes de chat')""", 1.6)
time.sleep(1.0)

section = js("(" + SECTION + ")")
if not section:
    raise SystemExit("ABORT — section « Modes de chat » introuvable")
releve = {
    "longueur": len(section),
    "section": normalise(section),
    "cartes": js("""(() => [...document.querySelectorAll('section h2, section h3')].map(e => e.textContent.trim()))()"""),
    "zones": js("""(() => document.querySelectorAll('section textarea').length)()"""),
    "erreurs": js("window.__errs"),
}
open(OUT, "w", encoding="utf-8").write(json.dumps(releve, ensure_ascii=False, indent=1))
print("OUT", OUT, "| longueur", releve["longueur"], "| textareas", releve["zones"],
      "| erreurs", releve["erreurs"])
