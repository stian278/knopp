/* ============================================================
   Voksenhjørnet: navn, ukens bokstaver, framgang og egne opptak.
   Åpnes ved å holde knappen inne i to sekunder.
   ============================================================ */

const LYDTIPS = { A: "aaa", B: "b", C: "s eller k", D: "d", E: "eee", F: "fff", G: "g", H: "h", I: "iii", J: "jjj", K: "k", L: "lll", M: "mmm", N: "nnn", O: "ooo", P: "p", Q: "k", R: "rrr", S: "sss", T: "t", U: "uuu", V: "vvv", W: "vvv", X: "ks", Y: "yyy", Z: "sss", Æ: "æææ", Ø: "øøø", Å: "ååå" };

const OPPTAKSLISTER = () => [
  { navn: "Bokstavlydene", tips: "Si lyden, ikke navnet på bokstaven: «sss», ikke «ess». Hold b, d, g, k, p og t helt korte. Disse opptakene betyr mest.", rader: REKKE.map(b => ["lyd:" + b, b, "«" + LYDTIPS[b] + "»" + (BOKSTAVORD[b] ? " som i " + BOKSTAVORD[b] : "")]) },
  { navn: "Ordene", tips: "Si ordet rolig og tydelig.", rader: Object.keys(BILDER).map(o => ["ord:" + o, "", o]) },
  { navn: "Tallene", tips: "", rader: tallene(1, 10).map(n => ["tall:" + n, n, TALLORD[n]]) },
  { navn: "Setningene", tips: "Noen er bare starten på en setning, og appen legger til resten.", rader: [...(T.navn ? [["navn", "", T.navn]] : []), ...Object.entries(FRASER).map(([k, t]) => ["frase:" + k, "", t])] },
];

function tegnVoksen() {
  const uke = b => T.uke.includes(b);
  $("#voksenflate").innerHTML = `
    <header><h1>For voksne</h1><button class="lukk">Ferdig</button></header>
    <section><h2><label for="navn">Barnets navn</label></h2>
      <p>Bokstavene i navnet kommer med i «Skriv», og hele navnet i «Lag ord». Navnet lagres bare på denne enheten.</p>
      <input id="navn" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false"></section>
    <section><h2>Bokstavene</h2>
      <p>Jo mer en blomst har åpnet seg, jo bedre sitter bokstaven. Appen øver på fem nye om gangen. Trykk på en bokstav for å øve ekstra på den, for eksempel ukens bokstav på skolen.</p>
      <div class="bokstavvalg">${BOKSTAVER.map(b => `<button data-b="${b}" aria-pressed="${uke(b)}" aria-label="${b}">${T.niv[b] == null ? lukket(b) : tegnblomst(b, niv(b))}</button>`).join("")}</div></section>
    <section><h2>Din egen stemme</h2>
      <p>Appen har en ferdig stemme som sier navnet på bokstavene («ess»). Skolen begynner med lyden («sss»), så spill gjerne inn bokstavlydene selv. Da brukes opptakene dine i stedet.${T.navn && !Lyd.lokal && !Lyd.klipp.has("navn") ? " Barnets navn blir bare sagt høyt hvis du spiller det inn, under Setningene." : ""} Opptakene lagres bare på denne enheten og kan tas opp på nytt når som helst.</p>
      <p>Den ferdige stemmen er laget med talesyntese fra Nasjonalbiblioteket.</p>
      ${Opptak.kan ? OPPTAKSLISTER().map(l => `<details><summary>${l.navn} <span class="teller"></span></summary>${l.tips ? `<p>${l.tips}</p>` : ""}<ul>${l.rader.map(([k, t, tekst]) => `<li data-k="${k}"><span class="tegn">${t !== "" ? `<svg viewBox="0 0 100 100">${glyf(t, 50, 50, 70)}</svg>` : ""}</span><span class="tekst"></span><button class="ta">Ta opp</button><button class="hor">Hør</button><button class="slett">Slett</button></li>`).join("")}</ul></details>`).join("") : "<p>Nettleseren gir ikke tilgang til mikrofonen her. Åpne appen fra nettadressen, ikke fra en fil.</p>"}
      <p class="melding" role="status"></p></section>
    <section><h2>Begynn på nytt</h2><p>Lukker alle blomstene igjen. Navn og opptak beholdes.</p><button class="nullstill">Nullstill framgangen</button></section>
    <section><h2>Versjon</h2><p class="versjon" role="status"></p><button class="hent">Se etter ny versjon</button></section>`;
  const f = $("#voksenflate"), meld = t => { f.querySelector(".melding").textContent = t; };
  f.querySelector(".lukk").onclick = () => { Opptak.stoppNa?.(); hjem(); };
  const inn = $("#navn"); inn.value = T.navn;
  inn.onchange = () => { const nytt = inn.value.trim(); if (nytt !== T.navn && Lyd.klipp.has("navn")) Opptak.slett("navn"); T.navn = nytt; T.ord["*navn"] = 0; lagre(); };
  f.querySelectorAll(".bokstavvalg button").forEach(el => el.onclick = () => { const b = el.dataset.b; T.uke = uke(b) ? T.uke.filter(x => x !== b) : [...T.uke, b]; el.setAttribute("aria-pressed", uke(b)); lagre(); });
  const alle = new Map(OPPTAKSLISTER().flatMap(l => l.rader.map(r => [r[0], r[2]])));
  const frisk = () => f.querySelectorAll("details").forEach(d => { const r = [...d.querySelectorAll("li")]; r.forEach(li => li.classList.toggle("har", Lyd.klipp.has(li.dataset.k))); d.querySelector(".teller").textContent = `${r.filter(li => li.classList.contains("har")).length} av ${r.length}`; });
  let tar = false;
  f.querySelectorAll("li").forEach(li => {
    const k = li.dataset.k, ta = li.querySelector(".ta"); li.querySelector(".tekst").textContent = alle.get(k);
    ta.onclick = async () => {
      if (tar) { if (li.classList.contains("tar")) Opptak.stoppNa?.(); return; }
      tar = true; meld(""); const r = await Opptak.ta(k, () => { li.classList.add("tar"); ta.textContent = "Stopp"; });
      tar = false; li.classList.remove("tar"); ta.textContent = "Ta opp"; frisk();
      if (r === true) Lyd.si({ k, t: "" }); else meld(r === "stille" ? "Opptaket var helt stille. Prøv igjen litt nærmere mikrofonen." : "Fikk ikke tatt opp. Gi nettleseren lov til å bruke mikrofonen, og prøv igjen.");
    };
    li.querySelector(".hor").onclick = () => { Lyd.start(); Lyd.si({ k, t: "" }); };
    li.querySelector(".slett").onclick = async () => { await Opptak.slett(k); frisk(); };
  });
  const n = f.querySelector(".nullstill"); let sikker = false;
  n.onclick = () => { if (!sikker) { sikker = true; n.textContent = "Trykk en gang til for å nullstille"; setTimeout(() => { sikker = false; n.textContent = "Nullstill framgangen"; }, 4000); return; } T.niv = {}; T.ord = {}; T.antall = {}; lagre(); tegnVoksen(); };
  frisk();
  const versjon = f.querySelector(".versjon"), hent = f.querySelector(".hent"), sw = navigator.serviceWorker?.controller;
  versjon.textContent = `Du har versjon ${VERSJON}.`;
  fetch("js/app.js").then(s => { const d = new Date(s.headers.get("last-modified")); if (d > 0) versjon.textContent = `Du har versjon ${VERSJON}, fra ${d.toLocaleString("nb-NO", { dateStyle: "long", timeStyle: "short" })}.`; }).catch(() => { });
  hent.onclick = () => {
    if (!sw) return location.reload();
    hent.disabled = true; versjon.textContent = "Ser etter ny versjon …";
    navigator.serviceWorker.addEventListener("message", function svar(e) {
      if (!["hentet ny", "har siste", "fikk ikke hentet"].includes(e.data)) return;
      navigator.serviceWorker.removeEventListener("message", svar); hent.disabled = false;
      if (e.data === "hentet ny") return location.reload();
      versjon.textContent = e.data === "har siste" ? `Du har siste versjon, nummer ${VERSJON}.` : "Fikk ikke hentet ny versjon. Sjekk at enheten har nett.";
    });
    sw.postMessage("hent");
  };
}

/* Knappen må holdes inne, så barna ikke havner her */
(() => {
  const k = $("#voksenknapp"); let tid;
  const apne = () => { k.classList.remove("holder"); Lyd.start(); Lyd.finnStemme(); tegnVoksen(); $("#voksen").scrollTop = 0; vis("voksen"); };
  k.addEventListener("pointerdown", () => { k.classList.add("holder"); clearTimeout(tid); tid = setTimeout(apne, 2000); });
  for (const h of ["pointerup", "pointerleave", "pointercancel"]) k.addEventListener(h, () => { k.classList.remove("holder"); clearTimeout(tid); });
  k.addEventListener("click", e => { if (e.detail === 0) apne(); });
})();
