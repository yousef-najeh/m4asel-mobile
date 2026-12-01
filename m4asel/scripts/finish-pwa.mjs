import { readFile, writeFile } from "node:fs/promises";

const file = new URL("../dist/index.html", import.meta.url);
const html = (await readFile(file, "utf8"))
  .replace(/<html[^>]*>/i, '<html lang="ar" dir="rtl">')
  .replace(/<title>.*?<\/title>/is, "<title>لمعي | Lam3i</title>")
  .replace("</head>", `<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/icon-180.png">
<meta name="theme-color" content="#101828">
<script defer src="/register-sw.js"></script></head>`);
await writeFile(file, html);
