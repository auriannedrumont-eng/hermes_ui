"""Sonde passe A, lecture seule : listes réelles pour la maquette."""
import asyncio, json, os, subprocess, sys
PY = "F:/hermes_web/desktop/runtime/python-portable/python.exe"
env = {**os.environ, "HERMES_HOME": "F:/hermes_web/data"}
out = subprocess.run([PY, "-m", "hermes_cli.main", "gateway", "attach", "--json"],
                     capture_output=True, text=True, env=env, cwd="F:/hermes_web/hermes-agent", timeout=90)
info = json.loads(out.stdout)
if "ticket" not in info:
    print("ATTACH ÉCHEC:", out.stdout[:300]); sys.exit(0)
ws_url = (info.get("endpoint") or {}).get("api_origin").replace("http://", "ws://") + "/api/ws"
calls = [("skills.manage", {"action": "list"}), ("toolsets.list", {}), ("tools.list", {}),
         ("profiles.list", {}), ("cron.manage", {"action": "list"}), ("vault.sources", {}),
         ("connectors.accounts", {}), ("model.options", {}), ("config.show", {}),
         ("plugins.list", {}), ("mcp.servers.list", {}), ("delegation.status", {})]
async def main():
    import websockets
    async with websockets.connect(ws_url, max_size=None,
            subprotocols=["hermes-gateway-v1", "hermes-gateway-ticket." + info["ticket"]]) as ws:
        res = {}
        i = 0
        for name, params in calls:
            i += 1
            await ws.send(json.dumps({"jsonrpc": "2.0", "id": i, "method": name, "params": params}))
            while True:
                m = json.loads(await asyncio.wait_for(ws.recv(), timeout=40))
                if m.get("id") == i:
                    break
            res[f"{name}"] = m.get("result") if "result" in m else {"error": m.get("error")}
        json.dump(res, open(r"F:/hermes_web/design/parametres-v6/05-trois-familles/sonde-donnees.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        sk = res["skills.manage"].get("skills", {})
        print("SKILLS:", sum(len(v) for v in sk.values()), "dans", len(sk), "catégories")
        for k, v in sk.items(): print(f"  {k}: {len(v)} -> {', '.join(v[:4])}{'…' if len(v) > 4 else ''}")
        ts = res["toolsets.list"].get("toolsets", [])
        print("TOOLSETS:", len(ts))
        for t in ts: print(f"  {t.get('name')} | {t.get('tool_count')} outils | {'ON' if t.get('enabled') else 'off'} | {(t.get('description') or '')[:60]}")
        print("PROFILES:", [(p.get("name"), p.get("model"), p.get("provider"), p.get("skill_count")) for p in res["profiles.list"].get("profiles", [])])
        print("CRON:", res["cron.manage"]); print("VAULT:", [(s.get("name"), s.get("installed"), s.get("unlocked")) for s in res["vault.sources"].get("sources", [])])
        print("ACCOUNTS:", res["connectors.accounts"]); print("PLUGINS:", json.dumps(res["plugins.list"], ensure_ascii=False)[:300])
        print("MCP:", json.dumps(res["mcp.servers.list"], ensure_ascii=False)[:300])
        mo = res["model.options"]
        if isinstance(mo, dict):
            print("MODEL.OPTIONS keys:", list(mo.keys())[:8]); 
            for k in ("providers", "models"):
                if k in mo: print(f"  {k}:", json.dumps(mo[k], ensure_ascii=False)[:400])
        else: print("MODEL.OPTIONS:", json.dumps(mo, ensure_ascii=False)[:300])
asyncio.run(main())
