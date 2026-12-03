# Capture des réglages du compositeur (P4-w, useChatSettings) — browser_exec.
# Relève : (1) la zone du compositeur (mode, modèle, recherche web, permissions,
# jauge de contexte), (2) le popover du sélecteur de modèle ouvert par un clic
# réel (liste des modèles + bloc « effort » = le cran RÉSOLU par le hook).
# Aucune écriture : le popover est refermé par Échap, aucun réglage changé.
import json, re, time

OUT = globals().get("OUT", r"F:\hermes_web\docs\crap-2026-11\p4w-reglages-avant.json")
COMPOSITEUR = """(() => { const ta = document.querySelector('textarea'); if (!ta) return null; const z = ta.closest('div.relative')?.parentElement ?? ta.parentElement; return z ? z.outerHTML : null; })()"""
POPOVER = """(() => { const p = document.querySelector('[data-radix-popper-content-wrapper]'); return p ? p.outerHTML : null; })()"""
DECLENCHEUR = """(() => { const b = [...document.querySelectorAll('button')].find(b => (b.getAttribute('aria-label')||'').startsWith('Modèle sélectionné')); return b || null; })()"""


def normalise(h):
    s = re.sub(r"radix-_r_[0-9a-z]+_-?", "radix-_r_N_", h)
    s = re.sub(r"radix-\d+", "radix-N", s)
    s = re.sub(r"(\d+)\s*%", "N %", s)
    s = re.sub(r"≈?\s*[\d\u202f\s,.]+/\s*[\d,.]+k?\s*jetons?", "JAUGE", s)
    return re.sub(r'\sstyle="[^"]*"', "", s)


def rect(expr):
    return js('(() => { const el = ' + expr + '; if (!el) return null; el.scrollIntoView({block:"center"}); const q = el.getBoundingClientRect(); return {x: q.x + q.width / 2, y: q.y + q.height / 2}; })()')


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
if not js("!!document.querySelector('textarea')"):
    raise SystemExit("ABORT — compositeur introuvable")
js('window.__errs = []; const oe = console.error; console.error = (...a) => { window.__errs.push(a.map(String).join(" ").slice(0, 300)); oe(...a); }; window.addEventListener("error", e => window.__errs.push(String(e.message).slice(0, 300)));')

comp = js("(" + COMPOSITEUR + ")")
if not comp:
    raise SystemExit("ABORT — zone du compositeur introuvable")

r = rect("(" + DECLENCHEUR + ")")
if not r:
    raise SystemExit("ABORT — déclencheur du modèle introuvable")
click_at_xy(r["x"], r["y"]); time.sleep(1.2)
pop = js("(" + POPOVER + ")")
modeles = js("""(() => [...document.querySelectorAll('[data-radix-popper-content-wrapper] [role="option"], [data-radix-popper-content-wrapper] button')].slice(0, 14).map(e => (e.textContent||'').trim().slice(0, 40)).filter(Boolean))()""")
effort = js("""(() => [...document.querySelectorAll('[data-radix-popper-content-wrapper] [aria-pressed], [data-radix-popper-content-wrapper] [aria-checked]')].map(e => ((e.getAttribute('aria-label')||e.textContent||'').trim().slice(0, 40)) + '=' + (e.getAttribute('aria-pressed') ?? e.getAttribute('aria-checked'))))()""")
# referme le popover (aucun choix)
cdp("Input.dispatchKeyEvent", type="keyDown", key="Escape", code="Escape", windowsVirtualKeyCode=27)
cdp("Input.dispatchKeyEvent", type="keyUp", key="Escape", code="Escape", windowsVirtualKeyCode=27)
time.sleep(0.6)

if not pop:
    raise SystemExit("ABORT — popover du modèle non rendu")
releve = {
    "compositeur_len": len(comp),
    "popover_len": len(pop),
    "compositeur": normalise(comp),
    "popover": normalise(pop),
    "modeles": modeles,
    "effort": effort,
    "erreurs": js("window.__errs"),
}
open(OUT, "w", encoding="utf-8").write(json.dumps(releve, ensure_ascii=False, indent=1))
print("OUT", OUT, "| compositeur", releve["compositeur_len"], "| popover", releve["popover_len"],
      "| modèles", len(modeles), "| effort", effort, "| erreurs", releve["erreurs"])
