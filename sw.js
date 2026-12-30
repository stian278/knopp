/* Lagrer appen på enheten, så den virker uten nett. Den åpnes alltid fra lageret.
   Er det nett, ser den etter en ny versjon i bakgrunnen og sier fra til appen, som laster seg på nytt fra startsiden.
   Nye filer appen trenger, må inn i FILER. */
const LAGER = "knopp-1";
const FILER = ["./", "stil.css", "js/data.js", "js/tegning.js", "js/lyd.js", "js/spill.js", "js/app.js", "js/voksen.js", "stemme/stemme.json", "stemme/stemme.bin", "manifest.webmanifest", "ikoner/ikon-180.png", "ikoner/ikon-192.png", "ikoner/ikon-512.png"];

/* Alle filene byttes samlet, ellers kunne gamle og nye blitt blandet */
async function hentAlt() {
  const svar = await Promise.all(FILER.map(f => fetch(new Request(f, { cache: "no-cache" }))));
  if (svar.some(s => !s.ok || s.redirected)) throw new Error("Fikk ikke hentet alle filene");
  const lager = await caches.open(LAGER), merke = s => s && (s.headers.get("etag") || s.headers.get("last-modified"));
  const ny = (await Promise.all(FILER.map(async (f, i) => merke(await lager.match(f)) !== merke(svar[i])))).some(Boolean);
  if (ny) await Promise.all(FILER.map(async (f, i) => {
    const h = new Headers({ "cache-control": "no-cache" });      // ellers kan nettleseren bruke en gammel fil fra sitt eget minne
    for (const k of ["content-type", "etag", "last-modified"]) if (svar[i].headers.has(k)) h.set(k, svar[i].headers.get(k));
    await lager.put(f, new Response(await svar[i].blob(), { headers: h }));
  }));
  return ny;
}
async function seEtterNy() { if (await hentAlt()) for (const c of await self.clients.matchAll()) c.postMessage("ny versjon"); }

/* «se» kommer når appen hentes fram igjen, «hent» fra knappen i voksenhjørnet */
self.addEventListener("message", e => {
  if (e.data === "se") e.waitUntil(seEtterNy().catch(() => { }));
  if (e.data === "hent") e.waitUntil(hentAlt().then(ny => e.source.postMessage(ny ? "hentet ny" : "har siste"), () => e.source.postMessage("fikk ikke hentet")));
});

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
  if (forside) e.waitUntil(new Promise(ok => setTimeout(ok, 1500)).then(seEtterNy).catch(() => { }));      // venter til siden er ferdig lastet
});
