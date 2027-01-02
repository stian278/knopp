/* ============================================================
   Startsiden, rundene og hagen
   ============================================================ */

const VERSJON = 10;      // økes med én i hver commit, og vises i «For voksne»

const vis = side => { document.body.dataset.side = side; for (const s of document.querySelectorAll(".side")) s.inert = s.id !== side; };

/* ---------- Startsiden ---------- */
function tegnHjem() {
  const l = [...Object.entries(SPILL).map(([k, s]) => [k, s.navn]), ["hage", "Hagen min"]];
  $("#bed").innerHTML = l.map(([k, navn], i) => `<button class="spillblomst" data-spill="${k}" style="--i:${i}" aria-label="${navn}">${blomst(IKON[k], [0, 5, 3, 1, 4, 14, 9, 8][i], 1)}</button>`).join("");
  $("#bed").querySelectorAll("button").forEach(el => el.addEventListener("click", () => {
    Lyd.start(); Lyd.plopp(3); const r = el.getBoundingClientRect(), st = document.documentElement.style;
    st.setProperty("--x", r.x + r.width / 2 + "px"); st.setProperty("--y", r.y + r.height / 2 + "px");
    el.dataset.spill === "hage" ? apneHage() : runde(el.dataset.spill);
  }));
  $("#vert").innerHTML = knoppfigur(6);
}
let nyVersjon = false;
function hjem() { if (nyVersjon) return location.reload(); okt++; rolig(); Lyd.stopp(); document.querySelector(".regn")?.remove(); vis("hjem"); }

/* ---------- En runde er seks oppgaver, og Knopp får ett kronblad for hver ---------- */
async function runde(k) {
  const min = ++okt, s = SPILL[k], ovd = new Map(); nylige.length = 0;
  $("#spill").style.setProperty("--bunn", s.bunn); $("#spill").dataset.spill = k; $("#ferdig").hidden = true; $("#figur").innerHTML = knoppfigur(0); $("#scene").className = ""; $("#scene").innerHTML = ""; vis("spill");
  for (let i = 0; i < RUNDE; i++) {
    const svar = await s.lag(i); if (okt !== min) return;
    laer(svar.n, svar.ok); if (svar.n != null) ovd.set(svar.n, niv(svar.n));
    $("#figur").querySelectorAll(".blad")[i].classList.add("ute"); Lyd.plopp(i); $("#figur").classList.add("hopp");
    $("#scene").classList.add("ut"); await vent(420); if (okt !== min) return; $("#scene").classList.remove("ut"); $("#figur").classList.remove("hopp");
  }
  T.antall[k] = (T.antall[k] || 0) + 1; lagre(); rolig();
  $("#scene").innerHTML = ""; $("#ferdig").hidden = false; $("#stor").innerHTML = knoppfigur(6);
  $("#ovd").innerHTML = [...ovd].map(([t, n], i) => `<span style="--i:${i}">${tegnblomst(t, n)}</span>`).join("");
  $("#igjen").onclick = () => runde(k);
  konfetti(); Lyd.jubel(); Lyd.si(D.f("ferdig"));
}
function konfetti() {
  document.querySelector(".regn")?.remove(); const r = document.createElement("div"); r.className = "regn"; r.setAttribute("aria-hidden", "true");
  r.innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${tilf([OR, ROSA, SMOR, BLAA, LILLA, KREM])};--d:${Math.random() * 1.6}s;--t:${2.6 + Math.random() * 2}s;--v:${Math.random() * 160 - 80}px"></i>`).join("");
  $("#spill").append(r); setTimeout(() => r.remove(), 6500);
}

/* ---------- Hagen: alt barnet har møtt, så langt det har blomstret ---------- */
function apneHage() {
  okt++; const f = t => T.niv[t] == null ? lukket(t) : tegnblomst(t, niv(t));
  $("#hagebed").innerHTML = [REKKE, tallene(1, 10)].map(l => `<div class="rad">${l.map((t, i) => `<button data-t="${t}" style="--i:${i}" aria-label="${t}">${f(t)}</button>`).join("")}</div>`).join("");
  $("#hagebed").querySelectorAll("button").forEach(el => el.addEventListener("click", () => {
    const t = el.dataset.t; el.classList.remove("dans"); void el.offsetWidth; el.classList.add("dans"); Lyd.start(); Lyd.plopp(2); Lyd.si(...(isNaN(t) ? D.bokstav(t) : [D.tall(+t)]));
  }));
  $("#hage").scrollTop = 0; vis("hage"); Lyd.si(D.f("hage"));
}

/* ---------- I gang ---------- */
for (const el of document.querySelectorAll(".hjemknapp")) { el.innerHTML = TEGNKNAPP.hus; el.addEventListener("click", hjem); }
$("#tilhylla").innerHTML = TEGNKNAPP.hus; $("#tilhylla").hidden = !new URLSearchParams(location.search).has("hylle");      // åpnet fra den felles startsiden
$("#igjen").innerHTML = TEGNKNAPP.igjen;
trykk($("#figur"), () => { $("#figur").classList.remove("hopp"); void $("#figur").offsetWidth; $("#figur").classList.add("hopp"); gjenta?.(); });
$("#vert").addEventListener("click", () => { Lyd.start(); Lyd.plopp(Math.floor(Math.random() * 6)); $("#vert").classList.remove("hopp"); void $("#vert").offsetWidth; $("#vert").classList.add("hopp"); });
document.addEventListener("contextmenu", e => { if (!e.target.closest("#voksen")) e.preventDefault(); });
document.addEventListener("gesturestart", e => e.preventDefault());
document.addEventListener("visibilitychange", () => { if (document.hidden) { Lyd.stopp(); clearTimeout(venteklokke); Lyd.ctx?.suspend(); } else { Lyd.ctx?.resume(); if (gjenta) settKlokke(); } });
Lyd.finnStemme(); if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => Lyd.finnStemme();
Lyd.hentKlipp(); Pakke.hent(); tegnHjem(); vis("hjem");
if ("serviceWorker" in navigator && location.protocol === "https:") {
  const sw = navigator.serviceWorker, forst = !sw.controller, ny = () => { nyVersjon = true; if (document.body.dataset.side === "hjem") location.reload(); };      // tas i bruk med en gang på startsiden, ellers når barnet går tilbake dit
  sw.register("sw.js");
  sw.addEventListener("message", e => { if (e.data === "ny versjon") ny(); });
  sw.addEventListener("controllerchange", () => { if (!forst) ny(); });
  /* iPaden lar appen ligge åpen i bakgrunnen, så den ser også etter ny versjon når den hentes fram, og hvert kvarter mens den er framme */
  let sist = Date.now();
  const se = minst => { if (document.hidden || nyVersjon || Date.now() - sist < minst) return; sist = Date.now(); sw.controller?.postMessage("se"); sw.ready.then(r => r.update()).catch(() => { }); };
  document.addEventListener("visibilitychange", () => se(3e4)); setInterval(() => se(9e5), 6e4);
}
