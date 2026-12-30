/* Lagrer appen på enheten, så den virker uten nett. Den åpnes alltid fra lageret.
   Er det nett, hentes alle filene på nytt i bakgrunnen og brukes neste gang appen åpnes.
   Nye filer appen trenger, må inn i FILER. */
const LAGER = "knopp-1";
const FILER = ["./", "stil.css", "js/data.js", "js/tegning.js", "js/lyd.js", "js/spill.js", "js/app.js", "js/voksen.js", "stemme/stemme.json", "stemme/stemme.bin", "manifest.webmanifest", "ikoner/ikon-180.png", "ikoner/ikon-192.png", "ikoner/ikon-512.png"];

/* Alle filene byttes samlet, ellers kunne gamle og nye blitt blandet */
async function hentAlt() {
  const svar = await Promise.all(FILER.map(f => fetch(new Request(f, { cache: "no-cache" }))));
  if (svar.some(s => !s.ok || s.redirected)) throw new Error("Fikk ikke hentet alle filene");
  const lager = await caches.open(LAGER); await Promise.all(FILER.map((f, i) => lager.put(f, svar[i])));
}

self.addEventListener("install", e => e.waitUntil(hentAlt().then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith("knopp-") && n !== LAGER) await caches.delete(n);
  await self.clients.claim();
})()));

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url), rot = new URL("./", self.registration.scope);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const forside = e.request.mode === "navigate" && [rot.pathname, rot.pathname + "index.html"].includes(url.pathname);
  const nokkel = forside ? rot.href : url.origin + url.pathname;
  if (!forside && !FILER.some(f => new URL(f, rot).href === nokkel)) return;
  e.respondWith(caches.open(LAGER).then(l => l.match(nokkel)).then(l => l || fetch(e.request)));
  if (forside) e.waitUntil(new Promise(ok => setTimeout(ok, 5000)).then(hentAlt).catch(() => { }));      // venter til siden er ferdig lastet
});
