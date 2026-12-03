# Capture du fil de conversation (P4-p, MessageList) — exécuté par browser_exec (helpers pré-importés).
# États : accueil (vide), conversation existante (lecture seule), tour réel « pong » (relevés en vol
# + fin, erreurs console), puis suppression de la conversation de sonde par le menu ⋯. Gestes RÉELS.
import json, re, time

OUT = globals().get("OUT", r"F:\hermes_web\docs\crap-2026-11\p4p-fil-avant.json")
MESSAGE = "Reponds uniquement par le mot pong, sans point, rien d autre."
RACINE = 'document.querySelector(\'[aria-label="Fil de conversation"]\').parentElement'
SEL_BULLES = '[aria-label=\\"Fil de conversation\\"] .group\\\\/msg'

def rect_js(expr):
    return js('(() => { const el = ' + expr + '; if (!el) return null; el.scrollIntoView({block:"center"}); const r = el.getBoundingClientRect(); return {x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height, left: r.x}; })()')

def click_expr(expr, pause=1.2, dx=0):
    r = rect_js(expr)
    if not r or r["w"] == 0:
        print("  ABSENT :", expr[:90]); return False
    click_at_xy(r["x"] + dx, r["y"]); time.sleep(pause); return True

def fil(): return js(RACINE + '.outerHTML')
def fil_texte(): return js(RACINE + '.innerText')
def nb_lignes(): return js('document.querySelectorAll(\'button[aria-label^="Options pour"]\').length')
def bulles(): return js('document.querySelectorAll("' + SEL_BULLES + '").length')
def attente(): return js('!![...document.querySelectorAll("button")].find(b => /arr[iê]ter/i.test((b.textContent || "") + (b.getAttribute("aria-label") || "") + (b.getAttribute("title") || "")))')
def flux(): return js('(() => { const b = [...document.querySelectorAll("' + SEL_BULLES + '")]; const d = b[b.length - 1]; return d ? d.innerText.length : 0; })()')
def squelette(html):
    s = re.sub(r">[^<]+<", "><", html)
    s = re.sub(r'\s(id|style)="[^"]*"', "", s)
    s = re.sub(r'\s[a-zA-Z:-]+="[^"]*radix-[^"]*"', "", s)
    return s

for t in cdp('Target.getTargets')['targetInfos']:
    if t.get('type') == 'page' and '127.0.0.1:81' in t.get('url', ''):
        cdp('Target.closeTarget', targetId=t['targetId'])
ensure_real_tab(); new_tab("http://127.0.0.1:81/"); wait_for_load()
cdp('Emulation.setDeviceMetricsOverride', width=1440, height=900, deviceScaleFactor=1, mobile=False)
time.sleep(3.5)
if js('document.body.innerText.includes("déjà ouvert")'):
    click_expr('[...document.querySelectorAll("button")].find(b => b.textContent.includes("Garder cette page ouverte"))')
js('window.__errs = []; const oe = console.error; console.error = (...a) => { window.__errs.push(a.map(String).join(" ").slice(0, 300)); oe(...a); }; window.addEventListener("error", e => window.__errs.push(String(e.message).slice(0, 300)));')
etat = {"horodatage": time.strftime("%Y-%m-%d %H:%M:%S"), "lignes_avant": nb_lignes()}

# 1. Accueil vide
if "Bonjour" not in fil_texte():
    print("ABORT — l'accueil n'est pas affiché :", fil_texte()[:80]); raise SystemExit(2)
etat["accueil"] = fil()
print("accueil :", len(etat["accueil"]), "car. | lignes sidebar :", etat["lignes_avant"])

# 2. Conversation existante (lecture seule) : rangée ciblée par TITRE (la 1re rangée « Options pour »
#    est le DOSSIER du projet : la cliquer replie/déplie, elle n'ouvre rien)
TITRE_CONV = 'cree un petit jeu'
titre = js('document.querySelector(\'button[aria-label^="Options pour ' + TITRE_CONV + '"]\').getAttribute("aria-label").replace("Options pour ", "")')
r = rect_js('document.querySelector(\'button[aria-label^="Options pour ' + TITRE_CONV + '"]\').closest(\'[role="button"]\')')
click_at_xy(r["left"] + 80, r["y"]); time.sleep(2.2)
etat["conversation"] = fil(); etat["conversation_titre"] = titre; etat["conversation_bulles"] = bulles()
print("conversation :", len(etat["conversation"]), "car. |", titre[:50], "| bulles :", etat["conversation_bulles"])
if etat["conversation_bulles"] == 0:
    print("ABORT — la conversation existante ne s'est pas ouverte :", fil_texte()[:80]); raise SystemExit(2)

# Retour à l'accueil : + → modale → Créer la conversation
click_expr('document.querySelector(\'button[aria-label="Nouvelle conversation"]\')', pause=1.3)
click_expr('[...document.querySelectorAll("button")].find(b => b.textContent.trim() === "Créer la conversation")', pause=1.8)
etat["lignes_apres_creation"] = nb_lignes()
if "Bonjour" not in fil_texte():
    print("ABORT — pas d'accueil après création :", fil_texte()[:80]); raise SystemExit(2)

# 3. Tour réel : frappe + Entrée
fill_input('textarea', MESSAGE); time.sleep(0.4)
assert js('document.querySelector("textarea").value') == MESSAGE, "frappe non conforme"
t0 = time.time()
cdp('Input.dispatchKeyEvent', type='keyDown', key='Enter', code='Enter', windowsVirtualKeyCode=13)
cdp('Input.dispatchKeyEvent', type='keyUp', key='Enter', code='Enter', windowsVirtualKeyCode=13)
frames, squelettes = [], {}
for cible in (0.3, 1.0, 2.5, 5.0):
    d = cible - (time.time() - t0)
    if d > 0: time.sleep(d)
    ms = int((time.time() - t0) * 1000)
    a = attente()
    frames.append({"t": ms, "attente": a, "flux": flux(), "arret": a, "bulles": bulles()})
    squelettes["vol-%d" % ms] = squelette(fil())
fin = None
dernier, stable_depuis = None, time.time()
while time.time() - t0 < 60:
    d = flux()
    if d != dernier:
        dernier, stable_depuis = d, time.time()
    # fin = texte de la dernière bulle stable depuis 2,5 s, après 5 s, sans contrôle d'arrêt
    if (time.time() - stable_depuis) >= 2.5 and (time.time() - t0) > 5 and not attente():
        fin = True; break
    time.sleep(0.3)
time.sleep(1.2)
frames.append({"t": int((time.time() - t0) * 1000), "attente": attente(), "flux": flux(), "arret": attente(), "bulles": bulles(), "fin": True})
squelettes["fin"] = squelette(fil())
time.sleep(1.5)  # le titre de la rangée suit la fin du tour
etat["tour"] = {"duree_ms": int((time.time() - t0) * 1000), "frames": frames, "squelettes": squelettes,
                "bulle_utilisateur": js('(() => { const b = [...document.querySelectorAll("' + SEL_BULLES + '")].find(e => e.innerText.startsWith("Reponds uniquement")); return b ? b.outerHTML : ""; })()'),
                "bulle_assistant": js('(() => { const b = [...document.querySelectorAll("' + SEL_BULLES + '")]; const d = b[b.length - 1]; return d ? d.outerHTML : ""; })()'),
                "reponse": js('(() => { const b = [...document.querySelectorAll("' + SEL_BULLES + '")]; const d = b[b.length - 1]; return d ? d.innerText.slice(0, 120) : ""; })()'),
                "erreurs": js('JSON.stringify(window.__errs || [])')}
print("tour :", etat["tour"]["duree_ms"], "ms | phases :", " | ".join(f"{f['t']}ms attente={f['attente']} flux={f['flux']} bulles={f['bulles']}" for f in frames))
print("réponse :", repr(etat["tour"]["reponse"][:60]), "| erreurs console :", etat["tour"]["erreurs"][:200])

# 4. Suppression de la conversation de sonde (menu ⋯ de SA rangée, ciblée par titre)
etat["lignes_avant_suppression"] = nb_lignes()
ok1 = click_expr('document.querySelector(\'button[aria-label^="Options pour Reponds uniquement"]\')', pause=1.0)
ok2 = click_expr('[...document.querySelectorAll("[role=menuitem]")].find(b => /^Supprimer/.test(b.textContent.trim()))', pause=1.0)
ok3 = click_expr('[...document.querySelectorAll("[role=dialog] button, [role=alertdialog] button")].find(b => b.textContent.trim() === "Supprimer la conversation")', pause=1.8)
etat["suppression"] = {"menu": ok1, "item": ok2, "dialogue": ok3, "lignes_apres": nb_lignes()}
print("suppression :", etat["suppression"], "| lignes :", etat["lignes_avant"], "->", etat["lignes_apres_creation"], "->", etat["suppression"]["lignes_apres"])
with open(OUT, "w", encoding="utf-8") as f:
    json.dump(etat, f, ensure_ascii=False, indent=1)
print("écrit :", OUT)
