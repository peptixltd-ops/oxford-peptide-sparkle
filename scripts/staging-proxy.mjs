// Staging-only front door for the single ngrok tunnel.
// /app, /admin, /auth -> Medusa backend (admin dashboard + admin API); everything else -> Next storefront.
// Run: node scripts/staging-proxy.mjs  (PORT=8080 BACKEND=127.0.0.1:9000 STOREFRONT=127.0.0.1:3000), then `ngrok http 8080`.
import http from "node:http";
import net from "node:net";

const PORT = Number(process.env.PORT || 8080);
const split = (s) => { const [h, p] = s.split(":"); return { host: h, port: Number(p) }; };
const BACKEND = split(process.env.BACKEND || "127.0.0.1:9000");
const STOREFRONT = split(process.env.STOREFRONT || "127.0.0.1:3000");
const toBackend = (url = "/") => /^\/(app|admin|auth)(\/|\?|$)/.test(url);

const server = http.createServer((req, res) => {
  const t = toBackend(req.url) ? BACKEND : STOREFRONT;
  const be = t === BACKEND;
  // Vite (admin dev server) rejects unknown Host headers, so present the backend's own host; keep the public one in x-forwarded-host.
  const up = http.request({ ...t, method: req.method, path: req.url, headers: { ...req.headers, ...(be ? { host: `${t.host}:${t.port}`, "x-forwarded-host": req.headers.host } : {}), "x-forwarded-proto": req.headers["x-forwarded-proto"] || "https" } }, (r) => {
    res.writeHead(r.statusCode || 502, r.headers);
    r.pipe(res);
  });
  up.on("error", () => { if (!res.headersSent) res.writeHead(502); res.end("upstream unavailable"); });
  req.pipe(up);
});

// WebSocket passthrough (Vite HMR for the admin in dev mode, Next dev).
server.on("upgrade", (req, socket, head) => {
  const t = toBackend(req.url) ? BACKEND : STOREFRONT;
  const up = net.connect(t.port, t.host, () => {
    const h = t === BACKEND ? { ...req.headers, host: `${t.host}:${t.port}` } : req.headers;
    up.write(`${req.method} ${req.url} HTTP/1.1\r\n` + Object.entries(h).map(([k, v]) => `${k}: ${v}`).join("\r\n") + "\r\n\r\n");
    up.write(head); socket.pipe(up).pipe(socket);
  });
  up.on("error", () => socket.destroy()); socket.on("error", () => up.destroy());
});

server.listen(PORT, "127.0.0.1", () => console.log(`staging proxy on :${PORT}`));
