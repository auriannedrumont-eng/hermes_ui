# Capture P4-z : panneau « Prompt de la conversation » et modale « Ajouter un
# dossier » — browser_exec. Gestes RÉELS (souris), aucune écriture en base ni
# sur le disque : la frappe reste locale (jamais « Enregistrer »), la modale ne
# coche AUCUN dossier et n'ouvre que le champ « Nouveau dossier ».
# Le sélecteur natif est neutralisé AVANT le clic (l'app ne garde alors que le
# repli maison, qui est justement l'écran testé) — déclaré dans le rapport.
import json, re, time

OUT = globals().get("OUT", r"F:\hermes_web\docs\crap-2026-11\p4z-ecrans-avant.json")
PANNEAU = """(() => { const d = [...document.querySelectorAll('[role="dialog"]')].find(e => e.textContent.includes('Prompt de la conversation')); return d ? d.outerHTML : null; })()"""
MODALE = """(() => { const d = [...document.querySelectorAll('[role="dialog"]')].find(e => e.textContent.includes('Ajouter un dossier')); return d ? d.outerHTML : null; })()"""


def normalise(h):
    s = re.sub(r"radix-_r_[0-9a-z]+_-?", "radix-_r_N_", h)
    s = re.sub(r"radix-\d+", "radix-N", s)
    s = re.sub(r'id="[^"]*"', 'id="I"', s)
    return re.sub(r'\sstyle="[^"]*"', "", s)


def rect(expr):
    return js('(() => { const el = ' + expr + '; if (!el) return null; el.scrollIntoView({block:"center"}); const q = el.getBoundingClientRect(); return {x: q.x + q.width / 2, y: q.y + q.height / 2}; })()')


def clic(expr, pause=1.1):
    r = rect(expr)
    if not r:
        raise SystemExit("clic : cible introuvable — " + expr[:90])
    click_at_xy(r["x"], r["y"]); time.sleep(pause)


def touche(key, code, vk, texte=None):
    cdp("Input.dispatchKeyEvent", type="keyDown", key=key, code=code, windowsVirtualKeyCode=vk, text=texte or "")
    cdp("Input.dispatchKeyEvent", type="keyUp", key=key, code=code, windowsVirtualKeyCode=vk)


def echap():
    touche("Escape", "Escape", 27)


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
js('window.__errs = []; const oe = console.error; console.error = (...a) => { window.__errs.push(a.map(String).join(" ").slice(0, 300)); oe(...a); }; window.addEventListener("error", e => window.__errs.push(String(e.message).slice(0, 300)));')

if not js('document.body.innerHTML.length > 0'):
    raise SystemExit("ABORT — page vide")

# ── A. Panneau « Prompt de la conversation » ──────────────────────────────
declencheur = js("""(() => { const b = document.querySelector('button[aria-label="Définir le prompt système"]'); if (b) return 'defaut'; const a = document.querySelector('button[aria-label="Prompt système actif — éditer"]'); return a ? 'actif' : null; })()""")
if not declencheur:
    raise SystemExit("ABORT — pastille du prompt introuvable")
clic("""document.querySelector('button[aria-label="Définir le prompt système"], button[aria-label="Prompt système actif — éditer"]')""", 1.8)
panneau = js("(" + PANNEAU + ")")
if not panneau:
    raise SystemExit("ABORT — panneau du prompt introuvable")

# frappe locale (aucune sauvegarde) : marque le brouillon « Non enregistré »
r = rect("""document.querySelector('textarea[aria-label="Prompt système de la conversation"]')""")
click_at_xy(r["x"], r["y"]); time.sleep(0.3)
for ch in "sonde p4z":
    touche(ch, "Key" + ch.upper() if ch.isalpha() else "Space", ord(ch.upper()), ch)
time.sleep(0.6)
panneau_frappe = js("(" + PANNEAU + ")")
reste = js("""(() => { const t = document.querySelector('textarea[aria-label="Prompt système de la conversation"]'); return t ? t.value : null; })()""")

# bloc « Enregistrer dans la bibliothèque… » (aucune création confirmée)
bloc = js("""(() => [...document.querySelectorAll('[role="dialog"] button')].some(b => b.textContent.trim() === 'Enregistrer dans la bibliothèque…'))()""")
if bloc:
    clic("""[...document.querySelectorAll('[role="dialog"] button')].find(b => b.textContent.trim() === 'Enregistrer dans la bibliothèque…')""", 1.0)
panneau_preset = js("(" + PANNEAU + ")")
# Échap ferme le champ de nom (Radix écoute le document), le second ferme le sheet.
echap(); time.sleep(0.7); echap(); time.sleep(0.9)
panneau_ferme = js("(" + PANNEAU + ")")

# ── B. Modale « Ajouter un dossier » (repli maison, sélecteur natif retiré) ─
js('(() => { delete window.showDirectoryPicker; return true; })()')
clic("""document.querySelector('button[aria-label="Lier un dossier du disque"]')""", 2.0)
modale = js("(" + MODALE + ")")
if not modale:
    raise SystemExit("ABORT — modale d'ajout introuvable")

# navigation : premier lecteur proposé, puis retour à « Ce PC »
premier = js("""(() => { const d = [...document.querySelectorAll('[role="dialog"] button')].find(b => /^[A-Z]:/.test((b.textContent || '').trim())); return d ? d.textContent.trim().slice(0, 3) : null; })()""")
if premier:
    clic("""(() => { const d = [...document.querySelectorAll('[role="dialog"] button')].find(b => /^[A-Z]:/.test((b.textContent || '').trim())); return d; })()""", 1.8)
modale_dossier = js("(" + MODALE + ")")
clic("""[...document.querySelectorAll('[role="dialog"] button')].find(b => (b.getAttribute('aria-label') || '').match(/retour|parent/i))""", 1.6)
modale_retour = js("(" + MODALE + ")")

# champ « nouveau dossier » : ouvert, JAMAIS validé (aucune écriture disque)
if premier:
    clic("""(() => { const d = [...document.querySelectorAll('[role="dialog"] button')].find(b => /^[A-Z]:/.test((b.textContent || '').trim())); return d; })()""", 1.8)
clic("""document.querySelector('[role="dialog"] button[aria-label="Nouveau dossier"]')""", 1.0)
modale_champ = js("(" + MODALE + ")")

echap(); time.sleep(0.6); echap(); time.sleep(0.6)
modale_ferme = js("(" + MODALE + ")")
reste_panneau = js("""(() => !!document.querySelector('textarea[aria-label="Prompt système de la conversation"]'))()""")

releve = {
    "declencheur": declencheur,
    "premier_lecteur": premier,
    "reste_textarea": reste,
    "panneau_len": len(panneau), "panneau_frappe_len": len(panneau_frappe or ""),
    "panneau_preset_len": len(panneau_preset or ""), "panneau_ferme": panneau_ferme,
    "modale_len": len(modale), "modale_dossier_len": len(modale_dossier or ""),
    "modale_retour_len": len(modale_retour or ""), "modale_champ_len": len(modale_champ or ""),
    "modale_ferme": modale_ferme, "panneau_rouvert": reste_panneau,
    "panneau": normalise(panneau), "panneau_frappe": normalise(panneau_frappe or ""),
    "panneau_preset": normalise(panneau_preset or ""),
    "modale": normalise(modale), "modale_dossier": normalise(modale_dossier or ""),
    "modale_retour": normalise(modale_retour or ""), "modale_champ": normalise(modale_champ or ""),
    "erreurs": js("window.__errs"),
}
open(OUT, "w", encoding="utf-8").write(json.dumps(releve, ensure_ascii=False, indent=1))
print("OUT", OUT,
      "| panneau", releve["panneau_len"], "| frappe", releve["panneau_frappe_len"],
      "| preset", releve["panneau_preset_len"], "| ferme", releve["panneau_ferme"],
      "| modale", releve["modale_len"], "| dossier", releve["modale_dossier_len"],
      "| retour", releve["modale_retour_len"], "| champ", releve["modale_champ_len"],
      "| ferme", releve["modale_ferme"], "| erreurs", releve["erreurs"])
