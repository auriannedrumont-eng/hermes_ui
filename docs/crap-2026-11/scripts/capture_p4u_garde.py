# Capture du bandeau « un seul onglet » (P4-u, SingleTabGuard) — browser_exec.
# Deux onglets RÉELS sur :81 : le premier revendique, le second devient doublon et
# affiche le bandeau. Relevés : bandeau à l'apparition, puis après le refus de
# fermeture (~3,5 s), + rôle de l'onglet et état du battement. Aucun bouton cliqué
# (aucune mutation, aucun rechargement volontaire).
import json, re, time

OUT = globals().get("OUT", r"F:\hermes_web\docs\crap-2026-11\p4u-garde-avant.json")
BANDEAU = """(() => { const h = [...document.querySelectorAll('h2')].find(e => e.textContent.includes('déjà ouvert dans un autre onglet')); if (!h) return null; const c = h.closest('div.fixed'); return c ? c.outerHTML : null; })()"""


def normalise(h):
    s = re.sub(r"radix-_r_[0-9a-z]+_-?", "radix-_r_N_", h)
    s = re.sub(r"\d{1,2}:\d{2}", "HH:MM", s)
    return re.sub(r'\sstyle="[^"]*"', "", s)


def fermer_onglets():
    for t in cdp("Target.getTargets")["targetInfos"]:
        if t.get("type") == "page" and "127.0.0.1:81" in t.get("url", ""):
            cdp("Target.closeTarget", targetId=t["targetId"])


# 1) onglet PRINCIPAL
ensure_real_tab()
new_tab("http://127.0.0.1:81/"); wait_for_load()
cdp("Emulation.setDeviceMetricsOverride", width=1440, height=900, deviceScaleFactor=1, mobile=False)
time.sleep(3.0)
if not js("document.body.innerHTML.length"):
    raise SystemExit("ABORT — page principale vide")
role_principal = js("window.__hermesTabRole || null")

# 2) onglet DOUBLON (nouvelle cible) : la garde doit s'y manifester
new_tab("http://127.0.0.1:81/"); wait_for_load()
cdp("Emulation.setDeviceMetricsOverride", width=1440, height=900, deviceScaleFactor=1, mobile=False)
time.sleep(1.4)
premier = js("(" + BANDEAU + ")")
role_doublon = js("window.__hermesTabRole || null")
time.sleep(2.8)                      # tentative de fermeture (~2 s) + refus (1,5 s)
second = js("(" + BANDEAU + ")")
boutons = js("""(() => [...document.querySelectorAll('div.fixed button')].map(b => b.textContent.trim()))()""")
battement = js("""(() => { try { return localStorage.getItem('hermes.single.tab'); } catch { return null; } })()""")
erreurs = js("window.__errs || []")

if not premier and not second:
    raise SystemExit("ABORT — bandeau jamais rendu (rôle doublon : %r)" % (role_doublon,))

releve = {
    "role_principal": role_principal,
    "role_doublon": role_doublon,
    "premier_len": len(premier or ""),
    "second_len": len(second or ""),
    "premier": normalise(premier or ""),
    "second": normalise(second or ""),
    "boutons": boutons,
    "battement": battement,
    "refus_affiche": "refuse de la fermer" in (second or ""),
    "erreurs": erreurs,
}
open(OUT, "w", encoding="utf-8").write(json.dumps(releve, ensure_ascii=False, indent=1))
print("OUT", OUT)
print("roles", role_principal, role_doublon, "| bandeau", releve["premier_len"], releve["second_len"],
      "| boutons", boutons, "| refus", releve["refus_affiche"], "| erreurs", erreurs)
