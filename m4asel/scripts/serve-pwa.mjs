import express from "express";
import http from "node:http";
import https from "node:https";
import { fileURLToPath } from "node:url";
import path from "node:path";

const app = express();
const apiOrigin = new URL(process.env.PWA_API_ORIGIN || "https://lam3i.tech");
const transport = apiOrigin.protocol === "http:" ? http : https;
const dist = process.env.PWA_DIST_DIR
  ? path.resolve(process.env.PWA_DIST_DIR)
  : fileURLToPath(new URL("../dist/", import.meta.url));
app.disable("x-powered-by");
app.use("/api", (req, res) => {
  const headers = {};
  for (const name of ["authorization", "content-type", "accept", "content-length"]) {
    if (req.headers[name]) headers[name] = req.headers[name];
  }
  const upstream = transport.request(apiOrigin, {
    method: req.method, path: req.url, headers
  }, response => {
    res.writeHead(response.statusCode, response.headers);
    response.pipe(res);
  });
  upstream.on("error", () => {
    if (!res.headersSent) res.status(502).end();
    else res.destroy();
  });
  res.on("close", () => upstream.destroy());
  req.pipe(upstream);
});
app.use(express.static(dist));
app.get("/{*route}", (req, res) => {
  if (path.extname(req.path) || !req.accepts("html")) return res.sendStatus(404);
  res.sendFile(path.join(dist, "index.html"));
});
const port = Number(process.env.PORT || 4174);
app.listen(port, process.env.HOST || "127.0.0.1", () => console.log("Lam3i PWA listening on port", port));
