// Service worker: يخزّن الملفات للعمل بدون إنترنت
// غيّر رقم النسخة عند كل تحديث للمحتوى عشان الأجهزة تجيب الجديد
const VERSION = "9.1";
const CACHE = "it-academy-" + VERSION;
const FILES = [
  "./", "./index.html", "./app.css", "./bank.js", "./study.html", "./test.html", "./interview.html", "./login.html", "./practice.html", "./content2.js", "./content3.js", "./content4.js", "./tickets.html", "./admin.html", "./network-lesson.html",
  "./manifest.webmanifest", "./icon-192.png", "./logo.svg", "./logo-name.png", "./icon-512.png", "./icon-maskable-512.png",
  "./motherboard.html", "./beep.html", "./build.html", "./peripherals.html", "./windows-install.html", "./system-admin.html"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("it-academy-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).catch(() => caches.match("./index.html")))
  );
});
