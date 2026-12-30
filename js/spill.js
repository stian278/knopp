/* ============================================================
   Spillene. Hvert spill i SPILL har
     bunn   bakgrunnsfargen
     lag    lager oppgave nummer i, viser den og svarer når den er løst
            med { n: det som ble øvd på, ok: riktig på første forsøk }
   Ingen spill kan tapes: et feil svar sier hva det var, og barnet prøver igjen.
   ============================================================ */

const $ = s => document.querySelector(s);
const tilf = l => l[Math.floor(Math.random() * l.length)];
const stokk = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const RUNDE = 6;

/* ---------- Det barnet kan. Lagres bare på denne enheten. ---------- */
const T = Object.assign({ navn: "", uke: [], niv: {}, ord: {}, antall: {} }, (() => { try { return JSON.parse(localStorage.getItem("knopp")) || {}; } catch { return {}; } })());
const lagre = () => { try { localStorage.setItem("knopp", JSON.stringify(T)); } catch { } };
const niv = t => T.niv[t] || 0;
const laer = (n, ok) => { if (n == null) return; if (ok) T.niv[n] = Math.min(4, niv(n) + 1); else T.niv[n] ??= 0; lagre(); };
const navnebokstaver = () => [...T.navn.toUpperCase()].filter(b => BOKSTAVER.includes(b));

/* Fem bokstaver om gangen er nye. Når en sitter, slipper den neste til. Ukens bokstaver er alltid med. */
const aktive = () => [...new Set([...T.uke, ...REKKE.filter(b => niv(b) < 3).slice(0, 5), ...REKKE.filter(b => niv(b) >= 3)])];
const nylige = [];
function trekk(liste) {
  const kan = liste.filter(x => !nylige.includes(x)), l = kan.length ? kan : liste;
  const vekt = x => T.uke.includes(x) ? 5 : niv(x) < 3 ? 3 : 1;
  let r = Math.random() * l.reduce((s, x) => s + vekt(x), 0), v = l[0];
  for (const x of l) { r -= vekt(x); if (r <= 0) { v = x; break; } }
  nylige.push(v); if (nylige.length > 3) nylige.shift();
  return v;
}
const talltopp = () => [1, 2, 3, 4, 5].every(n => niv(n) >= 2) ? 10 : 5;
const tallene = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

function andreBokstaver(b, antall) {
  const lik = LIGNER.filter(l => l.includes(b)).join(""), ok = x => x !== b && (niv(b) >= 3 || !lik.includes(x));
  const l = stokk(aktive().filter(ok)), flere = stokk(REKKE.slice(0, 14).filter(x => ok(x) && !l.includes(x)));
  return [...l, ...flere].slice(0, antall);
}

/* ---------- Økten: alt som venter på noe, sjekker at barnet ikke har gått ut imens ---------- */
let okt = 0, gjenta = null, venteklokke;
function sporsmal(...deler) {      // barnet får se oppgaven et øyeblikk før den leses, om det ikke alt har begynt å svare
  const g = gjenta = () => { settKlokke(); return Lyd.si(...deler); }, nr = Lyd.nr;
  settKlokke(); setTimeout(() => { if (gjenta === g && Lyd.nr === nr) g(); }, 700);
}
function settKlokke() {      // sier spørsmålet igjen når det har vært stille lenge, og aldri oppå noe annet
  clearTimeout(venteklokke);
  venteklokke = setTimeout(() => { if (!gjenta) return; if (Lyd.snakker) return settKlokke(); $("#figur").classList.add("vink"); setTimeout(() => $("#figur").classList.remove("vink"), 900); gjenta(); }, 16000);
}
document.addEventListener("pointerdown", () => { if (gjenta) settKlokke(); }, true);
function rolig() { clearTimeout(venteklokke); gjenta = null; }
const taletid = (tale, min = 1100) => Promise.all([tale, vent(min)]);      // går først videre når alt er sagt

/* Svarer med en gang fingeren treffer, og virker også med tastatur */
function trykk(el, fn) { el.addEventListener("pointerdown", e => { e.preventDefault(); Lyd.start(); fn(e); }); el.addEventListener("click", e => { if (e.detail === 0) fn(e); }); }

/* ---------- Velg riktig: brukes av de fleste spillene ----------
   topp: det som vises over, valg: [{ html, navn, ok, si }], ros: det som sies når det er riktig, etter: endrer bildet når det er løst */
function velg({ n, topp, tale, valg, ros, etter, kl = "" }) {
  const scene = $("#scene"); let bom = 0, ferdig = false;
  scene.innerHTML = `<div class="topp">${topp}</div><div class="valg ${kl}" data-antall="${valg.length}">${valg.map((v, i) => `<button class="svar" style="--i:${i}" aria-label="${v.navn}">${v.html}</button>`).join("")}</div>`;
  sporsmal(...tale);
  return new Promise(ok => [...scene.querySelectorAll(".svar")].forEach((el, i) => trykk(el, async () => {
    if (ferdig || el.classList.contains("brukt")) return;
    const v = valg[i];
    if (!v.ok) {
      bom++; el.classList.add("brukt"); Lyd.feil(); if (v.si) Lyd.si(...v.si);
      if (bom >= 2) scene.querySelectorAll(".svar")[valg.findIndex(x => x.ok)].classList.add("hint");
      return;
    }
    ferdig = true; rolig(); el.classList.add("riktig"); scene.classList.add("lost"); el.querySelector(".kron")?.style.setProperty("--apen", 1);
    Lyd.riktig(); etter?.(scene); await taletid(Lyd.si(...ros), 1400); scene.classList.remove("lost"); ok({ n, ok: !bom });
  })));
}
const bokstavvalg = (b, antall) => stokk([b, ...andreBokstaver(b, antall)]).map(x => ({ html: tegnblomst(x, 2), navn: x, ok: x === b, si: [D.lyd(x)] }));
const tallvalg = (n, topp) => stokk([n, ...stokk(tallene(1, topp).filter(x => x !== n).sort((a, b) => Math.abs(a - n) - Math.abs(b - n)).slice(0, 4)).slice(0, 2)]).map(x => ({ html: tegnblomst(x, 2), navn: x, ok: x === n, si: [D.tall(x)] }));

/* ---------- Finn bokstaven du hører ---------- */
function finn() {
  const b = trekk(aktive().filter(x => BOKSTAVORD[x] || Lyd.kanSi(x)));
  return velg({ n: b, topp: BOKSTAVORD[b] ? bilde(BOKSTAVORD[b], "stor") : `<svg class="bilde stor" viewBox="50 60 100 90">${IKON.lytt}</svg>`, tale: [D.f("finn"), ...D.bokstav(b)], valg: bokstavvalg(b, niv(b) >= 2 ? 3 : 2), ros: [D.ros()] });
}

/* ---------- Lytt: annenhver gang første lyd og rim ---------- */
function lytt(i) {
  if (i % 2) {
    const par = stokk(tilf(RIM.filter(p => !p.some(o => nylige.includes(o))))), [a, b] = par; nylige.push(a); if (nylige.length > 3) nylige.shift();
    const andre = stokk(Object.keys(BILDER).filter(o => !RIM.find(p => p.includes(a)).includes(o) && o[0] !== a[0] && o !== "is" && o !== "gris")).slice(0, 2);
    return velg({ topp: bilde(a, "stor"), tale: [D.f("rim"), D.ord(a)], valg: stokk([b, ...andre]).map(o => ({ html: `<span class="kort">${bilde(o)}</span>`, navn: o, ok: o === b, si: [D.ord(o)] })), ros: [D.ord(a), D.ord(b)] });
  }
  const b = trekk(aktive().filter(x => BOKSTAVORD[x])), ord = BOKSTAVORD[b];
  return velg({ n: b, topp: bilde(ord, "stor"), tale: [D.f("hor"), D.ord(ord)], valg: bokstavvalg(b, niv(b) >= 2 ? 3 : 2), ros: [...D.bokstav(b)] });
}

/* ---------- Skriv: følg streken med fingeren ---------- */
function skriv(i) {
  const tall = i % 3 === 2, t = String(tall ? trekk(tallene(1, Math.min(9, talltopp()))) : trekk([...new Set([...aktive(), ...navnebokstaver()])]));
  const scene = $("#scene"), streker = STREK[t];
  scene.innerHTML = `<div class="ark"><svg class="spor" viewBox="-12 -8 124 156" role="img" aria-label="${t}">
    ${streker.map(d => `<path class="vei" d="${d}"/>`).join("")}${streker.map(d => `<path class="prikk" d="${d}"/>`).join("")}${streker.map(d => `<path class="ranke" d="${d}"/>`).join("")}
    <circle class="viser" r="5"/><g class="start"><circle r="8.5"/><circle class="puls" r="8.5"/></g></svg></div>`;
  const svg = scene.querySelector(".spor"), ranker = [...svg.querySelectorAll(".ranke")], start = svg.querySelector(".start"), viser = svg.querySelector(".viser");
  sporsmal(D.f("skriv"), ...(tall ? [D.tall(+t)] : D.bokstav(t)));
  let nr = -1, pkt, pos, lengde, sist = null, bom = 0, ok;
  const flytt = p => start.setAttribute("transform", `translate(${p.x} ${p.y})`);
  ranker.forEach(r => { const l = r.getTotalLength() + 1; r.style.strokeDasharray = l + " " + (l + 40); r.style.strokeDashoffset = l; r.style.opacity = 0; });
  function neste() {
    nr++; pos = 0; sist = null;
    if (nr === streker.length) return slutt();
    const r = ranker[nr]; lengde = r.getTotalLength(); pkt = Array.from({ length: Math.max(2, Math.ceil(lengde / 2) + 1) }, (_, k, n = Math.max(2, Math.ceil(lengde / 2) + 1)) => r.getPointAtLength(lengde * k / (n - 1)));
    flytt(pkt[0]); viser.innerHTML = `<animateMotion dur="${Math.max(1.3, lengde / 90)}s" repeatCount="indefinite" path="${streker[nr]}"/>`; viser.style.display = "";
  }
  async function slutt() {
    start.style.display = viser.style.display = "none"; rolig(); svg.classList.add("ferdig"); Lyd.riktig();
    const ord = !tall && BOKSTAVORD[t]; if (ord) scene.querySelector(".ark").insertAdjacentHTML("beforeend", bilde(ord, "belonning"));
    await taletid(Lyd.si(...(tall ? [D.tall(+t)] : D.bokstav(t))), 1800); ok({ n: tall ? +t : t, ok: bom < 3 });
  }
  const pek = e => { const m = svg.getScreenCTM().inverse(); return new DOMPoint(e.clientX, e.clientY).matrixTransform(m); };
  const avst = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  function folg(q) {      // finner det nærmeste punktet litt lenger fram på streken
    let best = -1, d = 17; for (let j = pos; j < Math.min(pkt.length, pos + 14); j++) { const a = avst(pkt[j], q); if (a < d) { d = a; best = j; } }
    if (best > pos) { if (Math.floor(best / 12) > Math.floor(pos / 12)) Lyd.tone(420 + best * 5, 0, .09, .07, "sine"); pos = best; }
    const r = ranker[nr], l = r.getTotalLength() + 1; r.style.opacity = 1; r.style.strokeDashoffset = l - lengde * pos / (pkt.length - 1); flytt(pkt[pos]);
    if (pos >= pkt.length - 3) { r.style.strokeDashoffset = 0; Lyd.plopp(nr); neste(); return true; }
  }
  svg.addEventListener("pointerdown", e => {
    e.preventDefault(); Lyd.start(); if (nr >= streker.length || sist) return; const q = pek(e);
    if (avst(q, pkt[pos]) > 24) { bom++; start.classList.remove("her"); void svg.getBoundingClientRect(); start.classList.add("her"); return; }
    try { svg.setPointerCapture(e.pointerId); } catch { } viser.style.display = "none"; sist = { id: e.pointerId, p: q }; folg(q);
  });
  svg.addEventListener("pointermove", e => {
    if (!sist || e.pointerId !== sist.id) return; const q = pek(e), fra = sist.p, n = Math.max(1, Math.ceil(avst(q, fra) / 5));
    for (let k = 1; k <= n; k++) if (folg({ x: fra.x + (q.x - fra.x) * k / n, y: fra.y + (q.y - fra.y) * k / n })) return;
    sist.p = q;
  });
  for (const h of ["pointerup", "pointercancel"]) svg.addEventListener(h, e => { if (sist?.id === e.pointerId) sist = null; });
  return new Promise(r => { ok = r; neste(); });
}

/* ---------- Lag ord: dra eller trykk bokstavene på plass ---------- */
function lagOrd(i) {
  const navn = navnebokstaver(), eget = i === 2 && navn.length > 1 && navn.length <= 12;
  const gjort = STAVEORD.filter(o => T.ord[o]).length, ord = eget ? null : (nylige.push(tilf(STAVEORD.slice(0, 6 + gjort).filter(o => !nylige.includes(o)))), nylige.length > 3 && nylige.shift(), nylige.at(-1));
  const b = eget ? navn : [...ord.toUpperCase()], ganger = T.ord[eget ? "*navn" : ord] || 0;
  const kanNavn = Lyd.klipp.has("navn") || Lyd.lokal, si = !eget ? D.ord(ord) : kanNavn ? D.navn() : D.ros();      // navnet sies bare når det finnes et opptak eller en stemme på enheten
  const ekstra = ganger > 1 && b.length < 6 ? andreBokstaver(b[0], 6).filter(x => !b.includes(x)).slice(0, 2) : [];
  const scene = $("#scene"); let bom = 0, ferdig = false;
  scene.innerHTML = `<div class="topp">${eget ? `<div class="meg">${knoppfigur(6)}</div>` : bilde(ord, "stor")}</div>
    <div class="ruter" style="--n:${b.length}">${b.map(x => `<span class="rute">${ganger < 1 ? `<svg viewBox="0 0 100 140">${glyf(x, 50, 70, 112, "currentColor", 15)}</svg>` : ""}</span>`).join("")}</div>
    <div class="brikker" style="--n:${b.length + ekstra.length}">${stokk([...b, ...ekstra]).map((x, k) => `<button class="brikke" data-b="${x}" style="--i:${k}" aria-label="${x}"><svg viewBox="0 0 100 140">${glyf(x, 50, 70, 112)}</svg></button>`).join("")}</div>`;
  const ruter = [...scene.querySelectorAll(".rute")], ledig = k => !ruter[k].dataset.fylt;
  sporsmal(...(!eget ? [D.f("lag"), si] : kanNavn ? [D.f("navnet"), si] : [D.f("navnet")]));
  return new Promise(ok => {
    async function legg(el, k) {
      const x = el.dataset.b; el.style.translate = "";
      if (k < 0 || !ledig(k) || b[k] !== x) { if (k >= 0) { bom++; el.classList.remove("rist"); void el.offsetWidth; el.classList.add("rist"); Lyd.feil(); Lyd.si(D.lyd(x)); if (bom > 2) ruter[b.findIndex((_, j) => ledig(j))]?.classList.add("hint"); } return; }
      ruter[k].dataset.fylt = 1; ruter[k].classList.remove("hint"); ruter[k].innerHTML = el.innerHTML; el.classList.add("brukt"); el.disabled = true; Lyd.plopp(k); const sagt = Lyd.si(D.lyd(x));
      if (ferdig || b.some((_, j) => ledig(j))) return;
      ferdig = true; rolig(); const min = okt; await taletid(sagt, 700); await vent(200);
      for (let j = 0; j < b.length && okt === min; j++) { ruter[j].classList.add("syng"); await taletid(Lyd.si(D.lyd(b[j])), 420); await vent(160); }      // lydene trekkes sammen til ordet
      if (okt !== min) return;
      Lyd.riktig(); scene.querySelector(".ruter").classList.add("samlet"); await taletid(Lyd.si(si), 1500);
      const id = eget ? "*navn" : ord; T.ord[id] = ganger + 1; lagre(); ok({ n: null, ok: !bom });
    }
    scene.querySelectorAll(".brikke").forEach(el => {
      let fra = null; const forste = () => { const f = b.findIndex((x, j) => ledig(j)); return f; };
      el.addEventListener("pointerdown", e => { if (el.disabled || fra) return; e.preventDefault(); Lyd.start(); try { el.setPointerCapture(e.pointerId); } catch { } fra = { x: e.clientX, y: e.clientY, id: e.pointerId, langt: 0 }; el.classList.add("loftet"); });
      el.addEventListener("pointermove", e => { if (fra?.id !== e.pointerId) return; const dx = e.clientX - fra.x, dy = e.clientY - fra.y; fra.langt = Math.max(fra.langt, Math.hypot(dx, dy)); el.style.translate = `${dx}px ${dy}px`; });
      for (const h of ["pointerup", "pointercancel"]) el.addEventListener(h, e => {
        if (fra?.id !== e.pointerId) return; const kort = fra.langt < 14; fra = null; el.classList.remove("loftet");
        if (h === "pointercancel") { el.style.translate = ""; return; }
        if (kort) return legg(el, forste());
        let best = -1, d = 90; ruter.forEach((r, k) => { const q = r.getBoundingClientRect(), a = Math.hypot(e.clientX - q.x - q.width / 2, e.clientY - q.y - q.height / 2); if (ledig(k) && a < d) { d = a; best = k; } });
        legg(el, best);
      });
      el.addEventListener("click", e => { if (e.detail === 0 && !el.disabled) legg(el, forste()); });
    });
  });
}

/* ---------- Tell: gi larven riktig antall jordbær ---------- */
function tell() {
  const topp = talltopp(), n = trekk(tallene(1, topp)), scene = $("#scene"); let har = 0, bom = 0, ferdig = false;
  scene.innerHTML = `<div class="topp tellrad"><span class="mal">${tegnblomst(n, 3)}</span><div class="larvebrett"></div></div>
    <div class="bær">${tallene(1, Math.min(10, topp + 2)).map(k => `<button class="jordbar" style="--i:${k}" aria-label="jordbær">${bilde("jordbær")}</button>`).join("")}</div>
    <button class="ferdigknapp" aria-label="Ferdig">${TEGNKNAPP.hake}</button>`;
  const brett = scene.querySelector(".larvebrett"), bær = [...scene.querySelectorAll(".jordbar")];
  const tegn = ny => { brett.innerHTML = larve(har, ny ? "ny" : ""); brett.querySelectorAll(".ledd").forEach(l => trykk(l, () => { if (ferdig || !har) return; har--; bær.find(b => b.classList.contains("spist")).classList.remove("spist"); Lyd.tone(420, 0, .15, .2, "sine", 260); tegn(); })); };      // trykk på larven for å ta tilbake
  tegn(); sporsmal(D.f("mange"), D.tall(n));
  return new Promise(ok => {
    bær.forEach(el => trykk(el, () => { if (ferdig || el.classList.contains("spist")) return; el.classList.add("spist"); har++; Lyd.plopp(har); tegn(true); Lyd.si(D.tall(har)); }));
    trykk(scene.querySelector(".ferdigknapp"), async () => {
      if (ferdig) return;
      if (har !== n) { bom++; Lyd.feil(); brett.classList.remove("rist"); void brett.offsetWidth; brett.classList.add("rist"); Lyd.si(D.f("ble"), D.tall(har), D.f("mange"), D.tall(n)); return; }
      ferdig = true; rolig(); scene.classList.add("lost"); brett.firstChild.classList.add("dans"); Lyd.riktig(); await taletid(Lyd.si(D.tall(n), D.ros()), 1800); scene.classList.remove("lost"); ok({ n, ok: !bom });
    });
  });
}

/* ---------- Regn: to larver blir én, og hver tredje gang et tall som mangler ---------- */
function regn(i) {
  const topp = (T.antall.regn || 0) < 3 ? 5 : 10;
  if (i % 3 === 2) {
    const fra = 1 + Math.floor(Math.random() * (topp - 3)), rad = tallene(fra, fra + 3), n = tilf(rad.slice(1));
    return velg({ n, topp: `<div class="rekke">${rad.map(x => x === n ? `<span class="mangler">${blomst(glyf("?", 100, 100, 62), 5, .6)}</span>` : `<span>${tegnblomst(x, 2)}</span>`).join("")}</div>`, tale: [D.f("mangler")], valg: tallvalg(n, 10), ros: rad.map(D.tall), etter: s => { s.querySelector(".mangler").innerHTML = tegnblomst(n, 4); } });
  }
  const sum = 2 + Math.floor(Math.random() * (topp - 1)), a = 1 + Math.floor(Math.random() * (sum - 1)), b = sum - a;
  return velg({
    n: sum, topp: `<div class="stykke"><span style="--n:${a}">${larve(a)}</span><svg class="pluss" viewBox="0 0 100 140">${glyf("+", 50, 70, 130, BLEKK, 20)}</svg><span style="--n:${b}">${larve(b)}</span></div>`,
    tale: [D.f("blir"), D.tall(a), D.f("pluss"), D.tall(b)], valg: tallvalg(sum, 10), ros: [D.tall(sum), D.ros()], etter: s => { s.querySelector(".stykke").innerHTML = `<span style="--n:${sum}">${larve(sum, "dans")}</span>`; },
  });
}

/* ---------- Mønster: hva kommer så? ---------- */
function monster() {
  const g = T.antall.monster || 0, m = tilf(g < 2 ? ["AB", "AB", "AAB"] : g < 5 ? ["AAB", "ABB", "ABC"] : ["ABC", "AABB", "ABBC", "ABAC"]);
  const typer = stokk([0, 1, 2, 3, 5, 6]).slice(0, 4), nr = b => typer["ABC".indexOf(b)], fig = x => blomst("", x, 1), n = m.length > 3 ? 7 : m.length * 2 + 1 + (m.length === 2 ? 1 : 0);
  const rad = Array.from({ length: n + 1 }, (_, i) => m[i % m.length]), svar = nr(rad[n]);
  const valg = stokk([...new Set([...m].map(nr))].concat(new Set(m).size < 3 ? [typer[3]] : []));
  return velg({ topp: `<div class="rekke monster">${rad.slice(0, n).map(b => `<span>${fig(nr(b))}</span>`).join("")}<span class="mangler">${blomst(glyf("?", 100, 100, 62), 5, .55)}</span></div>`, tale: [D.f("monster")], valg: valg.map(x => ({ html: fig(x), navn: "blomst " + (typer.indexOf(x) + 1), ok: x === svar })), ros: [D.ros()], etter: s => { s.querySelector(".mangler").innerHTML = fig(svar); } });
}

const SPILL = {
  finn: { navn: "Finn bokstaven", bunn: "#ffb9c9", lag: finn },
  skriv: { navn: "Skriv", bunn: "#ffd98a", lag: skriv },
  lytt: { navn: "Lytt", bunn: "#cdbdf2", lag: lytt },
  ord: { navn: "Lag ord", bunn: "#a5dbea", lag: lagOrd },
  tell: { navn: "Tell", bunn: "#c3e39b", lag: tell },
  regn: { navn: "Regn", bunn: "#ffc39b", lag: regn },
  monster: { navn: "Mønster", bunn: "#9fd9c6", lag: monster },
};
