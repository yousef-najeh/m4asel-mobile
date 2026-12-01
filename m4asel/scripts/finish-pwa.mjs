import { readFile, writeFile } from "node:fs/promises";

const file = new URL("../dist/index.html", import.meta.url);
const logo = async name => {
  const bytes = await readFile(new URL(`../assets/images/splash-${name}.png`, import.meta.url));
  return `data:image/png;base64,${bytes.toString("base64")}`;
};
const [ink, white] = await Promise.all([logo("ink"), logo("white")]);
const html = (await readFile(file, "utf8"))
  .replace(/<html[^>]*>/i, '<html lang="ar" dir="rtl">')
  .replace(/<title>.*?<\/title>/is, "<title>لمعي | Lam3i</title>")
  .replace("</head>", `<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/icon-180.png">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#2b67e6" media="(prefers-color-scheme: dark)">
<style>
  #launch {position:fixed;inset:0;display:grid;place-items:center;background:white}
  #launch img {display:block;width:min(38vw,148px);height:auto}
  @media(prefers-color-scheme:dark){#launch{background:#2b67e6}}
</style>
<script defer src="/register-sw.js"></script></head>`)
  .replace('<div id="root"></div>', `<div id="root"><div id="launch"><picture>
    <source media="(prefers-color-scheme: dark)" srcset="${white}">
    <img src="${ink}" alt="لمعي" width="336" height="369">
  </picture></div></div>`);
await writeFile(file, html);
