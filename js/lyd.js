/* ============================================================
   Lyd og stemme. Har en voksen spilt inn en lyd i voksenhjørnet,
   brukes den. Ellers leser nettleserens norske stemme.
   ============================================================ */

/* ---------- Opptakene ligger bare på denne enheten ---------- */
const Lager = {
  apen: null,
  db() { return this.apen ??= new Promise((ok, nei) => { const r = indexedDB.open("knopp", 1); r.onupgradeneeded = () => r.result.createObjectStore("opptak"); r.onsuccess = () => ok(r.result); r.onerror = () => nei(r.error); }); },
  async kjor(modus, fn) { const d = await this.db(); return new Promise((ok, nei) => { const t = d.transaction("opptak", modus), r = fn(t.objectStore("opptak")); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => nei(t.error); }); },
};

const vent = ms => new Promise(ok => setTimeout(ok, ms));

const Lyd = {
  ctx: null, stemme: null, lokal: null, klipp: new Map(), nr: 0, kilde: null, ytring: null,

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
  harStemme() { return !!this.stemme; },

  stopp() {
    this.nr++; window.speechSynthesis?.cancel();
    if (this.kilde) { try { this.kilde.stop(); } catch { } this.kilde = null; }
  },

  /* Sier delene etter hverandre. En del er { k: nøkkelen til opptaket, t: teksten, privat: sant for barnets navn } */
  async si(...deler) {
    this.stopp(); const id = this.nr, biter = [];
    for (const d of deler.flat().filter(Boolean)) {
      const klipp = this.klipp.get(d.k), sist = biter.at(-1);
      if (klipp) biter.push({ klipp });
      else if (sist?.tekst && !sist.privat && !d.privat) sist.tekst += " " + d.t;      // samles, så setningen får riktig melodi. Navnet leses for seg
      else biter.push({ tekst: d.t, privat: d.privat });
    }
    for (const b of biter) {
      if (this.nr !== id) return;
      await (b.klipp ? this.spill(b.klipp) : this.les(b.tekst, b.privat));
    }
  },
  spill(k) {
    if (!this.ctx) return Promise.resolve();
    return new Promise(ok => {
      const b = this.ctx.createBuffer(1, k.data.length, k.rate), s = this.kilde = this.ctx.createBufferSource(), a = this.ctx.createGain();
      b.copyToChannel(k.data, 0); s.buffer = b; a.gain.value = 1.1; s.connect(a); a.connect(this.ut); s.onended = ok; s.start();
      setTimeout(ok, b.duration * 1000 + 400);
    });
  },
  les(t, privat) {
    const v = this.stemme && (this.stemme.localService || (navigator.onLine && !privat)) ? this.stemme : this.lokal;      // navnet sendes aldri til en stemme på nett
    if (!v) return Promise.resolve();
    return new Promise(ok => {
      const u = this.ytring = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = v.lang; u.rate = .88; u.pitch = 1.05;
      u.onend = u.onerror = ok; speechSynthesis.speak(u); setTimeout(ok, 2500 + t.length * 130);
    });
  },

  /* ---------- Små lyder ---------- */
  tone(f, t = 0, lengde = .3, volum = .25, type = "triangle", til = f) {
    if (!this.ctx) return; const c = this.ctx, o = c.createOscillator(), a = c.createGain(), n = c.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(til, n + lengde);
    a.gain.setValueAtTime(0, n); a.gain.linearRampToValueAtTime(volum, n + .012); a.gain.exponentialRampToValueAtTime(.001, n + lengde);
    o.connect(a); a.connect(this.ut); o.start(n); o.stop(n + lengde + .05);
  },
  plopp(i = 0) { this.tone(300 + i * 45, 0, .12, .3, "sine", 620 + i * 60); },
  riktig() { [523, 659, 784].forEach((f, i) => this.tone(f, i * .08, .4)); },
  feil() { this.tone(260, 0, .22, .2, "sine", 190); },
  jubel() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => this.tone(f, i * .12, .5, .22)); },
};

/* ---------- Delene setningene bygges av ---------- */
const D = {
  f: k => ({ k: "frase:" + k, t: FRASER[k] }),
  lyd: b => ({ k: "lyd:" + b, t: b.toLowerCase() + "," }),
  ord: o => ({ k: "ord:" + o, t: o }),
  tall: n => ({ k: "tall:" + n, t: TALLORD[n] }),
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
