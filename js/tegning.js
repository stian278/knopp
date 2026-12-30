/* ============================================================
   Alt som tegnes. Bokstavene er laget av strekene barnet sporer,
   så det de ser og det de skriver, er alltid samme form.
   ============================================================ */

const BLEKK = "#17332e", KREM = "#fff6e3", SMOR = "#ffd04f", OR = "#f2673a", ROSA = "#ef6f9b", BLAA = "#3f7fd0", LILLA = "#8c6bd1", GRONN = "#2f9360", RODT = "#dd3f45", LYSROSA = "#ffc4d3";

/* Strekene i skriverekkefølge, i en rute på 100 x 140 */
const RING = "M50 10 C2 10 2 130 50 130 C98 130 98 10 50 10";
const STREK = {
  A: ["M50 10 L15 130", "M50 10 L85 130", "M28 88 H72"],
  B: ["M22 10 V130", "M22 10 H48 C86 10 86 66 48 66 H22", "M22 66 H52 C94 66 94 130 52 130 H22"],
  C: ["M84 34 C70 2 16 0 16 70 C16 140 70 138 84 106"],
  D: ["M22 10 V130", "M22 10 H40 C100 10 100 130 40 130 H22"],
  E: ["M24 10 V130", "M24 10 H80", "M24 70 H70", "M24 130 H80"],
  F: ["M24 10 V130", "M24 10 H80", "M24 70 H70"],
  G: ["M84 34 C70 2 16 0 16 70 C16 142 86 142 84 82 H54"],
  H: ["M20 10 V130", "M80 10 V130", "M20 70 H80"],
  I: ["M50 10 V130"],
  J: ["M66 10 V96 C66 140 22 140 22 100"],
  K: ["M24 10 V130", "M80 10 L26 76", "M42 58 L82 130"],
  L: ["M26 10 V130 H80"],
  M: ["M16 10 V130", "M16 10 L50 84 L84 10 V130"],
  N: ["M20 10 V130", "M20 10 L80 130 V10"],
  O: [RING],
  P: ["M24 10 V130", "M24 10 H50 C92 10 92 74 50 74 H24"],
  Q: [RING, "M60 98 L88 134"],
  R: ["M24 10 V130", "M24 10 H50 C90 10 90 72 50 72 H24", "M48 74 L84 130"],
  S: ["M80 32 C70 2 20 4 20 38 C20 76 82 62 82 100 C82 138 24 138 16 106"],
  T: ["M50 10 V130", "M14 10 H86"],
  U: ["M18 10 V86 C18 144 82 144 82 86 V10"],
  V: ["M14 10 L50 130 L86 10"],
  W: ["M6 10 L28 130 L50 40 L72 130 L94 10"],
  X: ["M18 10 L82 130", "M82 10 L18 130"],
  Y: ["M16 10 L50 70", "M84 10 L50 70 V130"],
  Z: ["M18 10 H82 L18 130 H82"],
  Æ: ["M48 10 L8 130", "M48 10 V130", "M24 88 H48", "M48 10 H92", "M48 70 H84", "M48 130 H92"],
  Ø: [RING, "M84 6 L16 134"],
  Å: ["M50 46 L17 130", "M50 46 L83 130", "M29 102 H71", "M50 0 C27 0 27 34 50 34 C73 34 73 0 50 0"],
  0: ["M50 10 C10 10 10 130 50 130 C90 130 90 10 50 10"],
  1: ["M34 36 L58 10 V130"],
  2: ["M20 38 C22 0 80 2 80 42 C80 74 34 100 18 130 H84"],
  3: ["M20 26 C34 0 80 6 80 38 C80 66 50 68 42 68 C60 68 86 72 86 100 C86 138 28 140 16 110"],
  4: ["M58 10 L14 92 H90", "M66 54 V130"],
  5: ["M30 10 L24 64 C50 48 86 60 86 94 C86 138 30 140 16 114", "M30 10 H80"],
  6: ["M74 14 C30 30 16 70 16 94 C16 142 84 142 84 94 C84 54 22 54 17 90"],
  7: ["M16 10 H84 L40 130"],
  8: ["M74 26 C60 2 22 8 24 38 C26 70 82 66 82 100 C82 138 18 138 18 100 C18 66 74 66 76 38 C76 32 75 28 74 26"],
  9: ["M80 44 C80 0 20 0 20 44 C20 86 80 86 80 44 L70 130"],
  "+": ["M50 30 V110", "M10 70 H90"],
  "?": ["M24 36 C28 0 78 4 78 38 C78 66 50 64 50 92", "M50 128 V129"],
};

/* Tegner en eller flere bokstaver eller sifre midt i (x, y) med høyden h */
function glyf(t, x, y, h, farge = BLEKK, tykk = 17) {
  const s = h / 140, tegn = [...String(t)], steg = 88, bredde = (tegn.length - 1) * steg + 100;
  return `<g transform="translate(${x - bredde * s / 2} ${y - h / 2}) scale(${s})" fill="none" stroke="${farge}" stroke-width="${tykk}" stroke-linecap="round" stroke-linejoin="round">${
    tegn.map((b, i) => `<g transform="translate(${i * steg})">${(STREK[b] || []).map(d => `<path d="${d}"/>`).join("")}</g>`).join("")}</g>`;
}

/* ---------- Blomster: hver bokstav og hvert tall har sin egen ---------- */
const KRONBLAD = [
  { n: 7, d: "M0 -26 C-27 -40 -27 -96 0 -96 C27 -96 27 -40 0 -26Z" },
  { n: 11, d: "M0 -26 C-23 -50 -13 -76 0 -98 C13 -76 23 -50 0 -26Z" },
  { n: 6, d: "M0 -26 C-36 -52 -32 -99 -11 -96 Q-2 -95 0 -85 Q2 -95 11 -96 C32 -99 36 -52 0 -26Z" },
  { n: 5, d: "M-10 -26 C-46 -58 -38 -95 0 -95 C38 -95 46 -58 10 -26Z" },
  { n: 14, d: "M0 -26 C-12 -40 -14 -96 0 -97 C14 -96 12 -40 0 -26Z" },
  { n: 8, d: "M-8 -26 L-23 -80 Q-23 -95 0 -95 Q23 -95 23 -80 L8 -26Z" },
];
const FARGER = [[OR, SMOR, KREM], [BLAA, "#a9d3f5", SMOR], [ROSA, RODT, KREM], [LILLA, LYSROSA, SMOR], [RODT, OR, LYSROSA], ["#fffdf6", SMOR, SMOR], [GRONN, "#b6dd7a", KREM]];

/* innmat = svg i en rute på 200 x 200 med midten i (100, 100), apen = hvor langt ute kronbladene er (0 til 1) */
function blomst(innmat, nr, apen = 1, kl = "") {
  const k = KRONBLAD[nr % KRONBLAD.length], f = FARGER[(nr * 3 + Math.floor(nr / 6)) % FARGER.length], v = 360 / k.n;
  const krans = (farge, prikk, rot, sk) => Array.from({ length: k.n }, (_, i) => `<g transform="rotate(${i * v + rot}) scale(${sk})"><path d="${k.d}" fill="${farge}"/>${prikk ? `<path d="M0 -62 V-80" stroke="${prikk}" stroke-width="5" stroke-linecap="round"/>` : ""}</g>`).join("");
  return `<svg class="blomst ${kl}" viewBox="0 0 200 200" aria-hidden="true"><g transform="translate(100 100)"><g class="kron" style="--apen:${apen}">${krans(f[0], f[1], 0, 1)}${krans(f[1], "", v / 2, .72)}</g><circle r="47" fill="${f[2]}"/></g>${innmat}</svg>`;
}
const TEGN = [...BOKSTAVER, ..."0123456789", "10"];
const APEN = [.6, .7, .8, .9, 1];
const tegnblomst = (t, trinn = 0, kl = "") => blomst(glyf(t, 100, 100, String(t).length > 1 ? 50 : 62), TEGN.indexOf(String(t)), APEN[trinn], kl);

/* En lukket knopp, for det barnet ikke har møtt ennå */
const lukket = t => `<svg class="blomst lukket" viewBox="0 0 200 200" aria-hidden="true"><path d="M100 30 C62 62 56 100 62 126 C68 158 132 158 138 126 C144 100 138 62 100 30Z" fill="#7fbf6a"/><path d="M62 126 C60 92 78 84 100 134 C122 84 140 92 138 126 C132 158 68 158 62 126Z" fill="${GRONN}"/>${glyf(t, 100, 106, 46, KREM, 15)}</svg>`;

/* ---------- Knopp selv: får ett kronblad for hver oppgave ---------- */
function knoppfigur(blad, maks = 6) {
  const b = Array.from({ length: maks }, (_, i) => `<g transform="rotate(${i * 360 / maks})"><path class="blad ${i < blad ? "ute" : ""}" d="M-8 -30 C-54 -56 -42 -100 0 -100 C42 -100 54 -56 8 -30Z" fill="${i % 2 ? OR : ROSA}"/></g>`).join("");
  return `<svg class="knoppfigur" viewBox="0 0 220 300" aria-hidden="true">
    <path d="M110 170 C104 220 116 250 110 300" stroke="${GRONN}" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path class="arm v" d="M108 236 C76 238 48 220 40 188 C78 184 104 204 108 236Z" fill="#58b368"/><path class="arm h" d="M112 236 C144 238 172 220 180 188 C142 184 116 204 112 236Z" fill="#58b368"/>
    <g transform="translate(110 110)">${b}
      <path d="M0 -66 C-16 -56 -20 -44 -20 -36 H20 C20 -44 16 -56 0 -66Z" fill="${ROSA}"/>
      <path d="M0 -46 C-38 -46 -54 -20 -52 8 C-50 40 -26 54 0 54 C26 54 50 40 52 8 C54 -20 38 -46 0 -46Z" fill="#7cc46e"/>
      <path d="M-52 8 C-50 40 -26 54 0 54 C26 54 50 40 52 8 C42 26 28 18 18 32 C10 44 -10 44 -18 32 C-28 18 -42 26 -52 8Z" fill="${GRONN}"/>
      <g class="oyne"><circle cx="-19" cy="-8" r="12" fill="#fff"/><circle cx="19" cy="-8" r="12" fill="#fff"/><circle cx="-16" cy="-6" r="6.5" fill="${BLEKK}"/><circle cx="16" cy="-6" r="6.5" fill="${BLEKK}"/></g>
      <path d="M-11 13 Q0 25 11 13" stroke="${BLEKK}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <circle cx="-34" cy="10" r="6.5" fill="${LYSROSA}"/><circle cx="34" cy="10" r="6.5" fill="${LYSROSA}"/>
    </g></svg>`;
}

/* ---------- Larven: tallet n er en larve med n ledd, og ny farge etter fem ---------- */
function larve(n, kl = "") {
  const steg = 58, w = n * steg + 118, y = i => 78 + (i % 2 ? -7 : 7);
  const ledd = Array.from({ length: n }, (_, i) => { const x = w - 118 - i * steg + 22; return `<g class="ledd" data-i="${i}" style="--i:${i}"><path d="M${x - 10} 104 V118 M${x + 10} 104 V118" stroke="${BLEKK}" stroke-width="7" stroke-linecap="round"/><circle cx="${x}" cy="${y(i)}" r="33" fill="${i < 5 ? OR : BLAA}"/><circle cx="${x}" cy="${y(i)}" r="13" fill="${i < 5 ? SMOR : "#a9d3f5"}"/></g>`; }).reverse().join("");
  const h = w - 50;
  return `<svg class="larve ${kl}" viewBox="0 0 ${w} 128" style="--ledd:${n}" aria-hidden="true">${ledd}
    <path d="M${h - 14} 34 Q${h - 24} 14 ${h - 34} 12 M${h + 12} 32 Q${h + 18} 12 ${h + 30} 10" stroke="${BLEKK}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="${h - 34}" cy="12" r="7" fill="${ROSA}"/><circle cx="${h + 30}" cy="10" r="7" fill="${ROSA}"/>
    <circle cx="${h}" cy="72" r="42" fill="#7cc46e"/><circle cx="${h - 10}" cy="62" r="9" fill="#fff"/><circle cx="${h + 18}" cy="62" r="9" fill="#fff"/><circle cx="${h - 8}" cy="63" r="5" fill="${BLEKK}"/><circle cx="${h + 20}" cy="63" r="5" fill="${BLEKK}"/>
    <path d="M${h - 8} 84 Q${h + 6} 98 ${h + 20} 84" stroke="${BLEKK}" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;
}

/* ---------- Bildene til ordene, i en rute på 120 x 120 ---------- */
const BILDER = (() => {
  const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const e = (x, y, rx, ry, f) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
  const p = (d, f) => `<path d="${d}" fill="${f}"/>`;
  const s = (d, f, w = 5) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const r = (x, y, w, h, f, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
  const oyne = (x1, x2, y, k = 5) => c(x1, y, k, BLEKK) + c(x2, y, k, BLEKK);
  const rundt = (n, fn) => Array.from({ length: n }, (_, i) => fn(i * 2 * Math.PI / n)).join("");
  const BRUN = "#8a5a3c", GRAA = "#a9b4c4", HUD = "#f3cfa4";
  return {
    ape: c(22, 58, 15, BRUN) + c(98, 58, 15, BRUN) + c(22, 58, 8, HUD) + c(98, 58, 8, HUD) + c(60, 58, 40, BRUN) + p("M60 42 C42 22 24 48 38 62 C26 96 94 96 82 62 C96 48 78 22 60 42Z", HUD) + oyne(48, 72, 54) + s("M48 78 Q60 88 72 78", BLEKK) + c(56, 67, 2.5, BLEKK) + c(64, 67, 2.5, BLEKK),
    bil: p("M28 60 L40 34 Q42 30 48 30 H76 Q82 30 85 35 L96 60Z", RODT) + r(8, 56, 104, 32, RODT, 12) + p("M42 56 L50 38 H60 V56Z M66 56 V38 H76 L86 56Z", "#cfeaf5") + c(34, 88, 15, BLEKK) + c(88, 88, 15, BLEKK) + c(34, 88, 6, KREM) + c(88, 88, 6, KREM) + c(106, 66, 5, SMOR),
    dør: r(28, 8, 64, 104, "#17626b", 4) + r(34, 14, 52, 98, "#2ba0a0", 2) + r(42, 22, 36, 34, "#17626b", 3) + r(42, 66, 36, 36, "#17626b", 3) + c(80, 62, 5, SMOR),
    eple: p("M60 36 C40 22 14 34 16 64 C18 92 40 114 60 104 C80 114 102 92 104 64 C106 34 80 22 60 36Z", RODT) + s("M60 38 C58 26 62 18 68 12", BRUN, 6) + p("M68 24 C78 8 94 10 100 16 C92 30 78 32 68 24Z", GRONN) + s("M30 60 Q30 48 40 44", "#ff9a94", 6),
    fisk: p("M84 60 L114 34 V86Z", OR) + p("M8 60 C28 22 76 22 92 60 C76 98 28 98 8 60Z", BLAA) + s("M50 40 Q62 60 50 80 M66 44 Q76 60 66 76", "#a9d3f5", 5) + c(30, 54, 8, "#fff") + c(29, 55, 4.5, BLEKK),
    gris: p("M24 42 L22 14 L52 28Z M96 42 L98 14 L68 28Z", "#e87f9d") + c(60, 64, 44, "#f7a8bd") + e(60, 74, 21, 15, "#e87f9d") + e(53, 74, 4, 6, BLEKK) + e(67, 74, 4, 6, BLEKK) + oyne(40, 80, 54),
    hus: r(22, 52, 76, 58, SMOR) + p("M8 58 L60 14 L112 58 L104 66 L60 30 L16 66Z", RODT) + p("M22 58 L60 26 L98 58Z", SMOR) + r(50, 76, 22, 34, "#17626b", 2) + r(30, 64, 14, 14, "#cfeaf5") + r(78, 64, 14, 14, "#cfeaf5"),
    is: p("M36 62 H84 L60 116Z", "#d99a55") + s("M46 66 L66 102 M74 66 L54 102", "#b87a3a", 3) + c(44, 50, 19, LYSROSA) + c(76, 50, 19, SMOR) + c(60, 28, 20, "#a9d3f5") + c(60, 7, 6, RODT),
    jordbær: p("M60 112 C28 96 10 60 24 38 C40 24 80 24 96 38 C110 60 92 96 60 112Z", RODT) + p("M60 40 L30 44 L38 26 L30 18 L52 20 L60 8 L68 20 L90 18 L82 26 L90 44Z", GRONN) + [[40, 58], [60, 56], [80, 58], [50, 74], [70, 74], [60, 92]].map(([x, y]) => e(x, y, 2.6, 4, SMOR)).join(""),
    katt: p("M20 52 L18 10 L50 28Z M100 52 L102 10 L70 28Z", LILLA) + e(60, 64, 44, 40, LILLA) + p("M54 70 H66 L60 78Z", LYSROSA) + e(42, 58, 7, 9, SMOR) + e(78, 58, 7, 9, SMOR) + e(42, 58, 2.6, 7, BLEKK) + e(78, 58, 2.6, 7, BLEKK) + s("M60 78 Q54 88 46 84 M60 78 Q66 88 74 84", BLEKK, 4) + s("M8 68 L28 72 M8 84 L28 80 M112 68 L92 72 M112 84 L92 80", BLEKK, 3),
    løve: rundt(11, a => c(60 + Math.cos(a) * 38, 60 + Math.sin(a) * 38, 17, OR)) + c(60, 62, 36, SMOR) + oyne(47, 73, 54) + p("M52 66 H68 L60 76Z", BRUN) + s("M60 76 Q54 88 44 82 M60 76 Q66 88 76 82", BLEKK, 4),
    måne: c(60, 60, 54, "#27457c") + p("M72 20 C40 18 24 44 32 72 C40 98 72 106 92 88 C64 90 50 48 72 20Z", SMOR) + c(86, 40, 4, KREM) + c(96, 62, 3, KREM) + c(76, 60, 3, KREM),
    nøkkel: c(34, 60, 26, SMOR) + c(34, 60, 11, KREM) + r(56, 53, 58, 14, SMOR, 5) + r(84, 62, 10, 20, SMOR, 3) + r(102, 62, 10, 25, SMOR, 3),
    ost: p("M8 70 L82 28 Q112 38 112 70Z", "#ffe08a") + r(8, 68, 104, 32, SMOR, 3) + c(34, 84, 8, "#e5a92f") + c(66, 78, 5, "#e5a92f") + c(88, 88, 9, "#e5a92f") + e(80, 52, 9, 6, "#e5b94a"),
    pære: p("M60 22 C46 22 46 46 38 58 C16 82 32 114 60 114 C88 114 104 82 82 58 C74 46 74 22 60 22Z", "#b6cf4d") + s("M60 24 Q60 12 68 6", BRUN, 6) + p("M66 18 C78 6 92 10 96 16 C88 28 74 28 66 18Z", GRONN) + s("M40 84 Q40 72 48 66", "#dcea95", 6),
    rev: p("M12 12 L48 34 H72 L108 12 L106 62 L60 112 L14 62Z", OR) + p("M14 62 L46 66 L60 112Z M106 62 L74 66 L60 112Z", "#ffdcb0") + oyne(42, 78, 56, 6) + c(60, 104, 8, BLEKK) + p("M20 24 L36 36 L22 44Z M100 24 L84 36 L98 44Z", BLEKK),
    sol: rundt(10, a => s(`M${60 + Math.cos(a) * 41} ${60 + Math.sin(a) * 41} L${60 + Math.cos(a) * 54} ${60 + Math.sin(a) * 54}`, OR, 8)) + c(60, 60, 33, SMOR) + oyne(49, 71, 55, 4) + s("M49 68 Q60 78 71 68", BLEKK, 4),
    tog: r(8, 22, 42, 62, BLAA, 4) + r(16, 32, 26, 22, "#cfeaf5", 2) + r(46, 46, 60, 38, RODT, 8) + r(80, 22, 14, 28, BLEKK) + r(76, 16, 22, 10, SMOR, 3) + p("M104 84 L118 96 H100Z", SMOR) + c(26, 94, 14, BLEKK) + c(60, 98, 10, BLEKK) + c(86, 98, 10, BLEKK) + c(26, 94, 5, SMOR),
    ugle: p("M20 20 Q40 26 60 26 Q80 26 100 20 C108 60 106 112 60 112 C14 112 12 60 20 20Z", LILLA) + p("M38 74 Q60 60 82 74 C82 98 74 106 60 106 C46 106 38 98 38 74Z", LYSROSA) + c(41, 50, 18, KREM) + c(79, 50, 18, KREM) + c(43, 51, 8, BLEKK) + c(77, 51, 8, BLEKK) + p("M52 60 H68 L60 76Z", OR),
    vott: p("M36 88 V44 C36 4 88 4 88 44 V88Z", ROSA) + p("M84 76 C104 74 116 58 106 48 C98 40 90 50 84 56Z", ROSA) + r(30, 82, 64, 26, SMOR, 8) + s("M42 88 V102 M54 88 V102 M66 88 V102 M78 88 V102", "#d9a92e", 4) + s("M62 34 V62 M48 48 H76 M52 38 L72 58 M72 38 L52 58", KREM, 4),
    øks: p("M70 28 L36 112 L24 106 L58 22Z", BRUN) + p("M44 18 L82 32 C92 40 104 42 114 38 C112 58 104 74 88 84 C88 70 80 60 70 56 L34 42Z", GRAA) + s("M112 40 C110 58 102 72 89 82", KREM, 5),
    ål: e(60, 64, 56, 46, "#2f7fc0") + s("M20 98 H46 M78 104 H96", "#8cc6ec", 4) + s("M12 40 C32 10 46 40 50 62 C56 96 80 96 84 66 C86 48 96 42 104 46", "#4c6b3f", 19) + s("M10 30 L12 40 L4 46", "#4c6b3f", 9) + s("M18 42 C32 22 42 44 46 64 C52 94 76 92 80 68", "#8fae5c", 5) + c(102, 42, 4.5, "#fff") + c(103, 42, 2.4, BLEKK),
    ku: e(18, 42, 16, 9, BRUN) + e(102, 42, 16, 9, BRUN) + s("M38 24 Q30 14 34 6 M82 24 Q90 14 86 6", "#d8c79c", 8) + p("M30 28 Q60 14 90 28 L86 80 Q60 100 34 80Z", "#fffdf6") + p("M30 28 Q46 20 56 20 Q58 46 36 58Z", BRUN) + e(60, 90, 32, 21, "#f7a8bd") + e(48, 90, 4.5, 6, BLEKK) + e(72, 90, 4.5, 6, BLEKK) + oyne(44, 76, 50),
    mus: c(26, 36, 24, GRAA) + c(94, 36, 24, GRAA) + c(26, 36, 14, LYSROSA) + c(94, 36, 14, LYSROSA) + p("M22 60 C22 24 98 24 98 60 C98 84 74 108 60 108 C46 108 22 84 22 60Z", GRAA) + oyne(46, 74, 62) + c(60, 104, 8, ROSA) + s("M44 92 L22 90 M46 98 L26 104 M76 92 L98 90 M74 98 L94 104", BLEKK, 3),
    stol: s("M34 10 V112 M86 66 V112", "#17626b", 10) + s("M34 18 H34 M34 66 H86", "#17626b", 12) + r(34, 14, 12, 44, "#2ba0a0", 4) + r(28, 58, 66, 14, OR, 6),
    pil: p("M8 48 H66 V24 L114 60 L66 96 V72 H8Z", GRONN),
    hatt: e(60, 88, 54, 16, BLEKK) + p("M30 86 L34 22 Q60 12 86 22 L90 86 Q60 98 30 86Z", BLEKK) + p("M31 68 Q60 80 89 68 L90 84 Q60 98 30 84Z", RODT),
    nål: s("M22 98 L92 28", GRAA, 9) + p("M12 108 L18 94 L26 102Z", GRAA) + s("M84 36 L91 29", KREM, 4) + s("M90 30 C116 8 118 52 96 62 C74 72 86 100 110 96", RODT, 5),
  };
})();
const bilde = (ord, kl = "") => `<svg class="bilde ${kl}" viewBox="0 0 120 120" aria-hidden="true">${BILDER[ord]}</svg>`;

/* ---------- Tegnene i menyen og på knappene, tegnet for midten av en blomst ---------- */
const IKON = {
  finn: glyf("A", 100, 100, 60),
  skriv: `<g transform="translate(100 100) rotate(40)"><path d="M-11 -36 H11 V20 L0 38 L-11 20Z" fill="${OR}"/><path d="M-11 20 H11 L0 38Z" fill="${KREM}" stroke="${BLEKK}" stroke-width="3"/><path d="M-11 -36 H11 V-24 H-11Z" fill="${ROSA}"/><path d="M-4 31 L0 38 L4 31Z" fill="${BLEKK}"/></g>`,
  lytt: `<path d="M80 92 C78 60 122 60 121 92 C120 112 106 110 105 126 C102 142 84 138 85 124" fill="none" stroke="${BLEKK}" stroke-width="9" stroke-linecap="round"/><path d="M92 92 C92 78 108 80 107 92 C106 100 98 100 98 108" fill="none" stroke="${BLEKK}" stroke-width="7" stroke-linecap="round"/>`,
  ord: ["S", "O", "L"].map((b, i) => glyf(b, 74 + i * 26, 100, 32, BLEKK, 19)).join(""),
  tell: `<g transform="translate(62 82) scale(.33)">${[0, 1, 2].map(i => `<circle cx="${34 + i * 56}" cy="${i % 2 ? 46 : 60}" r="36" fill="${OR}"/><circle cx="${34 + i * 56}" cy="${i % 2 ? 46 : 60}" r="14" fill="${SMOR}"/>`).join("")}<circle cx="198" cy="50" r="42" fill="#7cc46e"/><circle cx="188" cy="42" r="7" fill="${BLEKK}"/><circle cx="212" cy="42" r="7" fill="${BLEKK}"/></g>`,
  regn: glyf("+", 100, 100, 74),
  monster: `<circle cx="74" cy="100" r="11" fill="${RODT}"/><path d="M100 87 L113 112 H87Z" fill="${BLAA}"/><circle cx="126" cy="100" r="11" fill="${RODT}"/>`,
  hage: `<path d="M78 92 H112 V126 H78Z" fill="${BLAA}"/><path d="M112 112 L130 88 L137 92 L116 124Z" fill="${BLAA}"/><path d="M78 96 C60 92 60 122 78 120 M84 92 C84 74 106 74 106 92" fill="none" stroke="${BLAA}" stroke-width="6"/><path d="M128 82 L142 92" stroke="${BLEKK}" stroke-width="6" stroke-linecap="round"/>`,
};
const TEGNKNAPP = {
  hus: `<svg viewBox="0 0 48 48"><path d="M7 24 L24 9 L41 24 M12 21 V39 H36 V21" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  igjen: `<svg viewBox="0 0 48 48"><path d="M38 27 A14.2 14.2 0 1 1 33.1 13.1" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M38 7.4 L41 19.7 L28.3 18.9Z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>`,
  hake: `<svg viewBox="0 0 48 48"><path d="M9 25 L20 36 L40 12" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};
