/* ============================================================
   Lyd og stemme. Har en voksen spilt inn en lyd i voksenhjørnet,
   brukes den. Ellers brukes den ferdige stemmen i stemme/, den
   mannlige Oslo-stemmen fra Nasjonalbiblioteket. Nettleserens stemme
   leser bare det de to andre mangler, som barnets navn.
   ============================================================ */

/* ---------- Opptakene ligger bare på denne enheten ---------- */
const Lager = {
  apen: null,
  db() { return this.apen ??= new Promise((ok, nei) => { const r = indexedDB.open("knopp", 1); r.onupgradeneeded = () => r.result.createObjectStore("opptak"); r.onsuccess = () => ok(r.result); r.onerror = () => nei(r.error); }); },
  async kjor(modus, fn) { const d = await this.db(); return new Promise((ok, nei) => { const t = d.transaction("opptak", modus), r = fn(t.objectStore("opptak")); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => nei(t.error); }); },
};

/* ---------- Den ferdige stemmen: hele setninger, pakket som IMA ADPCM i én fil ---------- */
const Pakke = {
  klipp: {}, rate: 22050, data: null, apnet: new Map(), klar: null,
  hent() { return this.klar ??= this.last(); },
  async last() {
    try {
      const [i, b] = await Promise.all(["stemme/stemme.json", "stemme/stemme.bin"].map(f => fetch(f).then(s => { if (!s.ok) throw new Error(f); return s; })));
      const { rate, klipp } = await i.json(); this.data = new Uint8Array(await b.arrayBuffer()); this.rate = rate; this.klipp = klipp;
    } catch { }      // uten filene leser nettleserens stemme alt
  },
  har(k) { return Object.hasOwn(this.klipp, k); },
  gi(k) {
    if (!this.apnet.has(k)) { if (this.apnet.size > 60) this.apnet.delete(this.apnet.keys().next().value); this.apnet.set(k, { rate: this.rate, data: this.pakkUt(...this.klipp[k]) }); }
    return this.apnet.get(k);
  },
  steg: [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767],
  pakkUt(fra, antall) {
    const ut = new Float32Array(antall); let p = 0, i = 0;
    for (let n = 0; n < antall; n++) {
      const k = this.data[fra + (n >> 1)] >> (4 * (n & 1)) & 15, s = this.steg[i];
      const e = (s >> 3) + (k & 4 ? s : 0) + (k & 2 ? s >> 1 : 0) + (k & 1 ? s >> 2 : 0);
      p = Math.max(-32768, Math.min(32767, k & 8 ? p - e : p + e)); i = Math.max(0, Math.min(88, i + (k & 4 ? 2 * (k & 3) + 2 : -1))); ut[n] = p / 32768;
    }
    return ut;
  },
};

const vent = ms => new Promise(ok => setTimeout(ok, ms));

const Lyd = {
  ctx: null, stemme: null, lokal: null, klipp: new Map(), nr: 0, kilde: null, ytring: null, ledig: 0, snakker: false,

  /* Må kalles fra et trykk, ellers får ikke iPad lov til å lage lyd */
  start() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch { }      // lyd selv om iPaden står på lydløs
      this.ctx = new AC();
      const k = this.ctx.createDynamicsCompressor(); this.ut = this.ctx.createGain(); this.ut.gain.value = .8; this.ut.connect(k); k.connect(this.ctx.destination);
      if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); }
    }
    if (this.ctx.state !== "running") this.ctx.resume();
  },

  async hentKlipp() {
    try {
      const [n, v] = await Promise.all([Lager.kjor("readonly", s => s.getAllKeys()), Lager.kjor("readonly", s => s.getAll())]);
      n.forEach((k, i) => this.klipp.set(k, v[i]));
    } catch { }      // uten lager leser nettleserens stemme alt
  },

  finnStemme() {
    if (!window.speechSynthesis) return;
    const p = v => { const n = v.name + " " + v.voiceURI; return (/natural|neural/i.test(n) ? 8 : /premium/i.test(n) ? 6 : /enhanced/i.test(n) ? 5 : /compact|espeak/i.test(n) ? -2 : 0) + (/^n[bo]/i.test(v.lang) ? 1 : 0); };
    const norske = speechSynthesis.getVoices().filter(v => /^(nb|no|nn)([-_]|$)/i.test(v.lang)).sort((a, b) => p(b) - p(a));
    this.stemme = norske[0] || null; this.lokal = norske.find(v => v.localService) || null;
  },
  kanSi(b) { return this.klipp.has("lyd:" + b) || Pakke.har("lyd:" + b) || !!this.stemme; },

  /* Bare én stemme om gangen: alt som sies, går gjennom si(), og det nyeste avbryter det forrige. Gir nummeret til den nye ytringen. */
  stopp() {
    this.nr++; this.snakker = false; window.speechSynthesis?.cancel();
    if (this.kilde) { const { s, a } = this.kilde, n = this.ctx.currentTime; this.kilde = null; a.gain.setTargetAtTime(0, n, .012); try { s.stop(n + .06); } catch { } this.opptatt(.06); }
    return this.nr;
  },
  opptatt(sek) { if (this.ctx) this.ledig = Math.max(this.ledig, this.ctx.currentTime + sek); },      // en lyd som skal klinge ferdig før noen snakker

  /* Venter til forrige stemme og lydeffekten faktisk har stilnet. cancel() bruker litt tid på iPad og med stemmer på nett. */
  async stille(id) {
    const t0 = Date.now(), snakker = () => { const s = window.speechSynthesis; return !!s && (s.speaking || s.pending); };
    while (this.nr === id && ((this.ctx?.state === "running" && this.ctx.currentTime < this.ledig && Date.now() - t0 < 5000) || (snakker() && Date.now() - t0 < 700))) await vent(25);
  },

  /* Sier delene etter hverandre, og er ferdig når alt er sagt eller noe annet har tatt over.
     En del er { k: nøkkelen til opptaket, t: teksten, privat: sant for barnets navn } */
  async si(...deler) {
    const id = this.stopp(), biter = []; this.snakker = true;
    await Promise.race([Pakke.hent(), vent(4000)]); if (this.nr !== id) return;      // trykkes det før stemmen er lastet, venter vi litt på den
    const alt = deler.flat().filter(Boolean);
    for (let i = 0; i < alt.length; i++) {
      const d = alt[i], egen = this.klipp.get(d.k), sist = biter.at(-1);
      if (egen) { biter.push({ klipp: egen }); continue; }
      let j = alt.length; const nokkel = () => alt.slice(i, j).map(x => x.k).join("+");      // den lengste ferdige setningen herfra, uten å hoppe over egne opptak
      while (j > i && (alt.slice(i, j).some(x => this.klipp.has(x.k)) || !Pakke.har(nokkel()))) j--;
      if (j > i) { biter.push({ klipp: Pakke.gi(nokkel()) }); i = j - 1; }
      else if (sist?.tekst && !sist.privat && !d.privat) sist.tekst += " " + d.t;      // samles, så setningen får riktig melodi. Navnet leses for seg
      else biter.push({ tekst: d.t, privat: d.privat });
    }
    await this.stille(id);
    for (const b of biter) {
      if (b !== biter[0]) await vent(240);      // en liten pause mellom leddene, så «Skriv» og bokstaven ikke glir sammen
      if (this.nr !== id) return;
      await (b.klipp ? this.spill(b.klipp, id) : this.les(b.tekst, b.privat, id));
    }
    if (this.nr === id) this.snakker = false;
  },
  spill(k, id) {
    if (!this.ctx) return Promise.resolve();
    return new Promise(ok => {
      const b = this.ctx.createBuffer(1, k.data.length, k.rate), s = this.ctx.createBufferSource(), a = this.ctx.createGain();
      b.copyToChannel(k.data, 0); s.buffer = b; a.gain.value = 1.1; s.connect(a); a.connect(this.ut); this.kilde = { s, a };
      const slutt = this.ctx.currentTime + b.duration + .3, t0 = Date.now(), ferdig = () => { clearInterval(vakt); if (this.kilde?.s === s) this.kilde = null; ok(); };
      const vakt = setInterval(() => {      // følger lydklokken, for lyden kan bruke tid på å våkne. Står den helt, stoppes klippet
        if (this.ctx.currentTime > slutt) ferdig(); else if (Date.now() - t0 > b.duration * 1000 + 5000) { s.stop(); ferdig(); }
      }, 100);
      s.onended = ferdig; s.start();
    });
  },
  les(t, privat, id) {
    const v = this.stemme && (this.stemme.localService || (navigator.onLine && !privat)) ? this.stemme : this.lokal;      // navnet sendes aldri til en stemme på nett
    if (!v) return Promise.resolve();
    return new Promise(ok => {
      const u = this.ytring = new SpeechSynthesisUtterance(t), t0 = Date.now(); let stille = 0, startet = false;
      const ferdig = () => { clearInterval(vakt); ok(); };
      const vakt = setInterval(() => {      // noen nettlesere glemmer å si fra at de er ferdige, så vi ser etter selv
        const s = speechSynthesis; stille = s.speaking || s.pending ? 0 : stille + 1;
        if (this.nr !== id || (stille > 2 && (startet || Date.now() - t0 > 2500))) return ferdig();
        if (Date.now() - t0 > 15000) { s.cancel(); ferdig(); }
      }, 150);
      u.voice = v; u.lang = v.lang; u.rate = .88; u.pitch = 1.05; u.onstart = () => { startet = true; }; u.onend = u.onerror = ferdig; speechSynthesis.speak(u);
    });
  },

  /* ---------- Små lyder ---------- */
  tone(f, t = 0, lengde = .3, volum = .25, type = "triangle", til = f) {
    if (!this.ctx) return; const c = this.ctx, o = c.createOscillator(), a = c.createGain(), n = c.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(til, n + lengde);
    a.gain.setValueAtTime(0, n); a.gain.linearRampToValueAtTime(volum, n + .012); a.gain.exponentialRampToValueAtTime(.001, n + lengde);
    o.connect(a); a.connect(this.ut); o.start(n); o.stop(n + lengde + .05);
  },
  plopp(i = 0) { this.tone(300 + i * 45, 0, .12, .3, "sine", 620 + i * 60); this.opptatt(.1); },
  riktig() { this.stopp(); [523, 659, 784].forEach((f, i) => this.tone(f, i * .08, .4)); this.opptatt(.42); },
  feil() { this.stopp(); this.tone(260, 0, .22, .2, "sine", 190); this.opptatt(.2); },
  jubel() { this.stopp(); [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => this.tone(f, i * .12, .5, .22)); this.opptatt(1.2); },
};

/* ---------- Delene setningene bygges av ---------- */
const D = {
  f: k => ({ k: "frase:" + k, t: FRASER[k] }),
  lyd: b => ({ k: "lyd:" + b, t: b.toLowerCase() + "," }),
  ord: o => ({ k: "ord:" + o, t: o }),
  tall: n => ({ k: "tall:" + n, t: TALLORD[n] }),
  bær: n => [D.f("vil"), n === 1 ? { ...D.tall(1), t: "ett" } : D.tall(n), D.ord("jordbær")],
  navn: () => ({ k: "navn", t: T.navn, privat: true }),
  bokstav: b => BOKSTAVORD[b] ? [D.lyd(b), D.f("somi"), D.ord(BOKSTAVORD[b])] : [D.lyd(b)],
  ros: () => D.f("ros" + (1 + Math.floor(Math.random() * 3))),
};

/* ---------- Opptak ---------- */
const Opptak = {
  kan: !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder), stoppNa: null,

  /* Fjerner stillhet i endene og gjør opptaket passe høyt. Null hvis det ikke er noe der. */
  puss(buf) {
    const inn = buf.getChannelData(0), n = Math.round(buf.sampleRate * .03); let maks = 0, a = -1, b = 0;
    for (const v of inn) maks = Math.max(maks, Math.abs(v));
    if (maks < .01) return null;
    for (let i = 0; i < inn.length; i++) if (Math.abs(inn[i]) > maks * .07) { if (a < 0) a = i; b = i; }
    a = Math.max(0, a - n); b = Math.min(inn.length, b + n * 3);
    const ut = inn.slice(a, b), l = Math.min(n >> 1, ut.length >> 1);
    for (let i = 0; i < ut.length; i++) ut[i] *= .85 / maks;
    for (let i = 0; i < l; i++) { ut[i] *= i / l; ut[ut.length - 1 - i] *= i / l; }
    return { rate: buf.sampleRate, data: ut };
  },

  /* Tar opp til stoppNa() kalles eller tiden er ute. Gir true, "stille" eller "nektet". */
  async ta(nokkel, naarKlar) {
    const as = navigator.audioSession; let strom, tid; Lyd.start(); Lyd.stopp();
    try {
      if (as) as.type = "play-and-record";      // iPad gir ikke mikrofon i vanlig avspilling
      strom = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } });
      const biter = [], r = new MediaRecorder(strom), ferdig = new Promise((ok, nei) => { r.onstop = ok; r.onerror = nei; });
      r.ondataavailable = e => { if (e.data.size) biter.push(e.data); };
      this.stoppNa = () => { if (r.state !== "inactive") r.stop(); };
      r.start(); naarKlar(); tid = setTimeout(this.stoppNa, 4000);
      await ferdig;
      const klipp = this.puss(await Lyd.ctx.decodeAudioData(await new Blob(biter, { type: r.mimeType }).arrayBuffer()));
      if (!klipp) return "stille";
      await Lager.kjor("readwrite", s => s.put(klipp, nokkel)); Lyd.klipp.set(nokkel, klipp); return true;
    } catch { return "nektet"; }
    finally { clearTimeout(tid); strom?.getTracks().forEach(t => t.stop()); this.stoppNa = null; if (as) as.type = "playback"; Lyd.ctx?.resume(); }
  },
  async slett(nokkel) { await Lager.kjor("readwrite", s => s.delete(nokkel)); Lyd.klipp.delete(nokkel); },
};
