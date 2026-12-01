const offlinePage = new Response(
  '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>لمعي</title><main style="font:18px system-ui;padding:2rem"><h1>لمعي</h1><p>أنت غير متصل بالإنترنت. اتصل بالشبكة لعرض الحجوزات والمغاسل.</p><button onclick="location.reload()">إعادة المحاولة</button></main></html>',
  {headers: {"Content-Type": "text/html; charset=utf-8"}}
);
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", event => {
  if (event.request.mode === "navigate" && new URL(event.request.url).origin === self.location.origin) {
    event.respondWith(fetch(event.request).catch(() => offlinePage.clone()));
  }
});
