# Capture de la rangée de saisie (P4-x, ComposerSaisie) — browser_exec.
# Gestes RÉELS : clic dans le textarea, frappe « / » puis « c » (menu slash),
# Flèche bas (sélection suivante), Échap (fermeture, texte intact), puis
# effacement par 2 Retours arrière et attente du brouillon (1,8 s).
# Relevés : la rangée (textarea + boutons) et le menu slash, à chaque étape.
import json, re, time

OUT = globals().get("OUT", r"F:\hermes_web\docs\crap-2026-11\p4x-saisie-avant.json")
RANGEE = """(() => { const ta = document.querySelector('textarea'); if (!ta) return null; return ta.parentElement.outerHTML; })()"""
MENU = """(() => { const ul = [...document.querySelectorAll('ul')].find(u => (u.parentElement?.className || '').includes('bottom-full')); return ul ? ul.parentElement.outerHTML : null; })()"""


def normalise(h):
    s = re.sub(r"radix-_r_[0-9a-z]+_-?", "radix-_r_N_", h)
    s = re.sub(r"radix-\d+", "radix-N", s)
    s = re.sub(r"(\d+)\s*%", "N %", s)
    return re.sub(r'\sstyle="[^"]*"', "", s)


def rect(expr):
    return js('(() => { const el = ' + expr + '; if (!el) return null; el.scrollIntoView({block:"center"}); const q = el.getBoundingClientRect(); return {x: q.x + q.width / 2, y: q.y + q.height / 2}; })()')


def touche(key, code, vk, texte=None):
    # un seul événement keyDown PORTANT text : le `char` séparé doublait le caractère
    cdp("Input.dispatchKeyEvent", type="keyDown", key=key, code=code, windowsVirtualKeyCode=vk, text=texte or "")
    cdp("Input.dispatchKeyEvent", type="keyUp", key=key, code=code, windowsVirtualKeyCode=vk)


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

# 0) champ vide (un brouillon d'une passe precedente peut rester)
r = rect("document.querySelector('textarea')")
click_at_xy(r["x"], r["y"]); time.sleep(0.4)
for _ in range(len(js("document.querySelector('textarea').value") or "")):
    touche("Backspace", "Backspace", 8)
time.sleep(2.0)

# 1) au repos
repos = js("(" + RANGEE + ")")

# 2) saisie « / » : le menu slash doit s'ouvrir
touche("/", "Slash", 191, "/")
time.sleep(0.5)
menu_ouvert = js("(" + MENU + ")")
rang_saisi = js("(" + RANGEE + ")")

# 3) Flèche bas : la sélection suivante
touche("ArrowDown", "ArrowDown", 40)
time.sleep(0.4)
menu_bas = js("(" + MENU + ")")

# 4) Échap : menu fermé, texte intact
touche("Escape", "Escape", 27)
time.sleep(0.4)
menu_ferme = js("(" + MENU + ")")
valeur_apres_echap = js("document.querySelector('textarea').value")

# 5) effacement réel + attente du brouillon
for _ in range(len(js("document.querySelector('textarea').value") or "")):
    touche("Backspace", "Backspace", 8)
time.sleep(2.0)
valeur_finale = js("document.querySelector('textarea').value")

if not repos or not rang_saisi or not menu_ouvert:
    raise SystemExit("ABORT — rangée ou menu non rendu")
releve = {
    "repos_len": len(repos),
    "saisi_len": len(rang_saisi),
    "menu_len": len(menu_ouvert),
    "menu_bas_len": len(menu_bas or ""),
    "repos": normalise(repos),
    "saisi": normalise(rang_saisi),
    "menu": normalise(menu_ouvert),
    "menu_bas": normalise(menu_bas or ""),
    "menu_ferme": menu_ferme is None,
    "valeur_apres_echap": valeur_apres_echap,
    "valeur_finale": valeur_finale,
    "erreurs": js("window.__errs"),
}
open(OUT, "w", encoding="utf-8").write(json.dumps(releve, ensure_ascii=False, indent=1))
print("OUT", OUT, "| rangée", releve["repos_len"], releve["saisi_len"], "| menu", releve["menu_len"],
      releve["menu_bas_len"], "| fermé", releve["menu_ferme"], "| après Échap",
      repr(valeur_apres_echap), "| final", repr(valeur_finale), "| erreurs", releve["erreurs"])
