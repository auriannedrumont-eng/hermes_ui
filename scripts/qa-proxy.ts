// Proxy QA : remplace Caddy pendant les tests navigateur du bac à sable.
// Même contrat que le Caddyfile (Lot 1.4, §9 (197)) : le CHEMIN choisit le
// service — /socket.io/* → QA_PROXY_SOCKET (3003) ; /diagnostics, /uploads,
// /artifacts, /share, /disk → QA_PROXY_FILES (3004) ; le reste → QA_PROXY_NEXT
// (3000). Aucun port ne vient de la requête. WebSockets (socket.io) : tunnel
// TCP brut après l'handshake.
import http from "node:http";
import net from "node:net";

const LISTEN = Number(process.env.QA_PROXY_PORT ?? 8181);
const NEXT = Number(process.env.QA_PROXY_NEXT ?? 3000);
const SOCKET = Number(process.env.QA_PROXY_SOCKET ?? 3003);
const FILES = Number(process.env.QA_PROXY_FILES ?? 3004);

/** Port amont d'une URL de requête : la table de routage du Caddyfile. */
function targetPort(url: string): number {
  const pathname = url.split("?", 1)[0] ?? "/";
  if (pathname === "/socket.io" || pathname.startsWith("/socket.io/")) return SOCKET;
  if (/^\/(diagnostics|uploads|artifacts|share|disk)(\/|$)/.test(pathname)) return FILES;
  return NEXT;
}

const server = http.createServer((req, res) => {
  const port = targetPort(req.url ?? "/");
  const fwd = http.request(
    {
      host: "127.0.0.1",
      port,
      path: req.url ?? "/",
      method: req.method,
      headers: { ...req.headers, host: `127.0.0.1:${port}` },
    },
    (up) => {
      res.writeHead(up.statusCode ?? 502, up.headers);
      up.pipe(res);
    }
  );
  fwd.on("error", () => {
    res.writeHead(502);
    res.end("proxy: service injoignable");
  });
  req.pipe(fwd);
});

// WebSockets : tunnel TCP brut — on écrit l'handshake tel quel vers la cible.
server.on("upgrade", (req, socket, head) => {
  const port = targetPort(req.url ?? "/");
  console.log(`[qa-proxy] upgrade ${req.url} → :${port}`);
  const upstream = net.connect(port, "127.0.0.1", () => {
    const lines = [
      `${req.method} ${req.url ?? "/"} HTTP/1.1`,
      ...Object.entries(req.headers).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`),
    ];
    upstream.write(lines.join("\r\n") + "\r\n\r\n");
    if (head?.length) upstream.write(head);
    upstream.pipe(socket);
    socket.pipe(upstream);
    socket.on("data", () => {}); // garde le flux vivant (pas de pause implicite)
  });
  upstream.on("error", (e) => {
    console.log(`[qa-proxy] upstream erreur :${port}`, e.message);
    socket.destroy();
  });
  socket.on("error", () => upstream.destroy());
});

server.listen(LISTEN, () => {
  console.log(`[qa-proxy] écoute sur :${LISTEN} → socket :${SOCKET}, fichiers :${FILES}, reste :${NEXT}`);
});
