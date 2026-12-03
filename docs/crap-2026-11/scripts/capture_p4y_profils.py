# Capture de la section « Profils » (P4-y, ProfilesSection) — browser_exec.
# Gestes RÉELS : Paramètres > Profils, puis un profil de SONDE « sonde p4y » est
# créé par le formulaire, la ligne est relevée, le dialogue de suppression est
# ouvert, le profil est SUPPRIMÉ, la liste revient à zéro (vérifié).
# Cinq états : liste vide · formulaire ouvert · ligne créée · dialogue · après
# suppression. Le profil de sonde ne doit JAMAIS rester (contrôle final).
import json, re, time

OUT = globals().get("OUT", r"F:\hermes_web\docs\crap-2026-11\p4y-profils-avant.json")
SONDE = "sonde p4y"
SECTION = """(() => { const h = [...document.querySelectorAll('h1')].find(e => e.textContent.trim() === 'Profils'); if (!h) return null; const s = h.closest('section'); return s ? s.outerHTML : null; })()"""
DIALOGUE = """(() => { const d = document.querySelector('[role="alertdialog"], [role="dialog"]'); return d ? d.outerHTML : null; })()"""


def normalise(h):
    s = re.sub(r"radix-_r_[0-9a-z]+_-?", "radix-_r_N_", h)
    s = re.sub(r"radix-\d+", "radix-N", s)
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

if not js("!!document.querySelector('section h1')"):
    clic("""document.querySelector('button[aria-label^="Ouvrir les paramètres"]')""", 1.6)
if not js("""[...document.querySelectorAll('h1')].some(e => e.textContent.trim() === 'Profils')"""):
    clic("""[...document.querySelectorAll('button, a')].find(b => b.textContent.trim() === 'Profils')""", 1.6)
time.sleep(0.9)

vide = js("(" + SECTION + ")")
profils_avant = js("""(() => document.querySelectorAll('section button[aria-label^="Supprimer "]').length)()""")
if not vide:
    raise SystemExit("ABORT — section « Profils » introuvable")
if profils_avant != 0:
    raise SystemExit(f"ABORT — la liste n'est pas vide ({profils_avant} profil(s)) : pas de sonde")

clic("""[...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Créer un profil')""")
formulaire = js("(" + SECTION + ")")

r = rect("""document.querySelector('input[aria-label="Nom du profil"]')""")
click_at_xy(r["x"], r["y"]); time.sleep(0.3)
for ch in SONDE:
    touche(ch, "Key" + ch.upper() if ch.isalpha() else "Space", ord(ch.upper()), ch)
time.sleep(0.3)
clic("""[...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Créer')""", 1.6)
creee = js("(" + SECTION + ")")
lignes_creees = js("""(() => document.querySelectorAll('section button[aria-label^="Supprimer "]').length)()""")
if lignes_creees != 1:
    raise SystemExit(f"ABORT — création non constatée ({lignes_creees} ligne(s))")

clic("""document.querySelector('button[aria-label^="Supprimer sonde p4y"]')""", 0.8)
dialogue = js("(" + DIALOGUE + ")")
if not dialogue:
    raise SystemExit("ABORT — dialogue de suppression introuvable")

clic("""[...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Supprimer le profil')""", 1.6)
apres = js("(" + SECTION + ")")
profils_apres = js("""(() => document.querySelectorAll('section button[aria-label^="Supprimer "]').length)()""")
if profils_apres != 0:
    raise SystemExit(f"ABORT — le profil de sonde est RESTÉ ({profils_apres}) : nettoyage requis")

releve = {
    "vide_len": len(vide), "formulaire_len": len(formulaire), "creee_len": len(creee),
    "dialogue_len": len(dialogue or ""), "apres_len": len(apres),
    "vide": normalise(vide), "formulaire": normalise(formulaire), "creee": normalise(creee),
    "dialogue": normalise(dialogue or ""), "apres": normalise(apres),
    "profils_avant": profils_avant, "profils_apres": profils_apres,
    "erreurs": js("window.__errs"),
}
open(OUT, "w", encoding="utf-8").write(json.dumps(releve, ensure_ascii=False, indent=1))
print("OUT", OUT, "| vide", releve["vide_len"], "| formulaire", releve["formulaire_len"],
      "| creee", releve["creee_len"], "| dialogue", releve["dialogue_len"],
      "| apres", releve["apres_len"], "| profils", profils_avant, "->", profils_apres,
      "| erreurs", releve["erreurs"])
