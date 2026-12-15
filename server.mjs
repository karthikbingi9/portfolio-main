import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { pathToFileURL } from "node:url";
const types = {
  ".js": "text/javascript",
  ".css": "text/css",
  ".html": "text/html",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".xml": "application/xml",
  ".txt": "text/plain",
  ".pdf": "application/pdf",
};
export function makeServer(config = process.env, send = fetch) {
  const attempts = new Map();
  function limit(ip) {
    const now = Date.now();
    for (const [key, val] of attempts) if (val.until <= now) attempts.delete(key);
    if (!attempts.has(ip)) {
      if (attempts.size >= 5000) return true;
      attempts.set(ip, { until: now + 900000, count: 0 });
    }
    return ++attempts.get(ip).count > 5;
  }
  return createServer({ requestTimeout: 15000, headersTimeout: 10000 }, async (req, res) => {
    res.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' https://api.github.com; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
    );
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    const json = (status, data = { accepted: false }) => {
      res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" });
      res.end(JSON.stringify(data));
    };
    let path = req.url.split("?")[0];
    if (path === "/api/contact") {
      if (req.method !== "POST") return json(405);
      const { SITE_ORIGIN, RESEND_API_KEY, CONTACT_FROM, CONTACT_TO } = config;
      if (SITE_ORIGIN && req.headers.origin !== SITE_ORIGIN) return json(403);
      if (req.headers["content-type"]?.split(";")[0] !== "application/json") return json(415);
      if (limit((config.TRUST_PROXY === "1" && req.headers["x-real-ip"]) || req.socket.remoteAddress))
        return json(429);
      let fields;
      try {
        const chunks = [];
        let size = 0;
        for await (const chunk of req) {
          size += chunk.length;
          if (size > 16384) return json(413);
          chunks.push(chunk);
        }
        fields = JSON.parse(Buffer.concat(chunks).toString());
      } catch {
        return json(400);
      }
      if (
        !fields ||
        fields.website ||
        Object.entries({ name: 80, email: 254, subject: 120, message: 3000 }).some(
          ([k, n]) => typeof fields[k] !== "string" || !fields[k].trim() || fields[k].length > n,
        )
      )
        return json(400);
      const { name, email, subject, message } = fields;
      if (
        /[\r\n]/.test(name + subject + email) ||
        !/^[-a-z0-9._+]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)
      )
        return json(400);
      if (!RESEND_API_KEY || !CONTACT_TO || !CONTACT_FROM || !SITE_ORIGIN) return json(503);
      try {
        const response = await send("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            from: CONTACT_FROM,
            to: [CONTACT_TO],
            reply_to: email,
            subject: `Portfolio · ${subject}`,
            text: [name, email, message].join("\n\n"),
          }),
          signal: AbortSignal.timeout(8000),
        });
        if (response.ok && (await response.json()).id) return json(202, { accepted: true });
      } catch {}
      return json(502);
    }
    if (!["GET", "HEAD"].includes(req.method)) return json(405);
    if (path === "/health")
      return json(200, {
        status: "ok",
        contact: Boolean(
          config.SITE_ORIGIN && config.CONTACT_FROM && config.CONTACT_TO && config.RESEND_API_KEY,
        ),
      });
    if (path === "/resume") {
      res.writeHead(308, { location: "/resume/" });
      return res.end();
    }
    if (path.endsWith("/")) path += "index.html";
    const type = types[extname(path)];
    if (!type || !/^\/(?:assets\/|resume\/)?[\w.-]+$/.test(path)) return json(404);
    try {
      const data = await readFile(new URL(`./dist${path}`, import.meta.url));
      res.writeHead(200, {
        "Content-Type": type,
        "Cache-Control": path.startsWith("/assets/") ? "public,max-age=31536000,immutable" : "no-cache",
      });
      res.end(data);
    } catch {
      return json(404);
    }
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  makeServer().listen(Number(process.env.PORT || 3000), process.env.HOST || "127.0.0.1");
