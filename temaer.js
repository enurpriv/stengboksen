// TEMAENE: farger ligger i index.html (html[data-tema=…]). Her er tegningene, figurene, lydene og ordene.
"use strict";

// Bakgrunnene fyller hele skjermen bak boksen
const bakgrunn = inn => `<svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${inn}</svg>`;
const gjenta = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
// Fast «tilfeldighet», så bakgrunnen ser lik ut hver gang
const spredt = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };

// Tegner et bilde av firkanter: hver bokstav er en farge, og punktum er tomt
const piksler = (rader, farger) => `<svg viewBox="0 0 ${rader[0].length} ${rader.length}" shape-rendering="crispEdges">${rader.map((r, y) => [...r].map((b, x) => farger[b] ? `<rect x="${x}" y="${y}" width="1.05" height="1.05" fill="${farger[b]}"/>` : "").join("")).join("")}</svg>`;

const TEMAER = {
  treboks: {
    navn: "Treboks", om: "Ren og klassisk",
    bak: "", bakside: "", biter: ["flis"], feirbiter: ["konfetti"], figurer: {},
    lyd: { bolge: "triangle", grunn: 220 },
    ned: ["Klapp!", "Der lå de.", "Godt lagt."], stopp: ["Der stoppet det."], stengt: "Boksen er stengt!"
  },

  pirat: {
    navn: "Pirater", om: "Skattekiste på stranda",
    bak: bakgrunn(`
      <rect width="1200" height="800" fill="#57c4d6"/><circle cx="960" cy="150" r="70" fill="#ffe27a"/>
      <g fill="#fff" opacity=".85"><ellipse cx="210" cy="130" rx="90" ry="26"/><ellipse cx="270" cy="112" rx="60" ry="30"/><ellipse cx="690" cy="90" rx="80" ry="20"/></g>
      <rect y="400" width="1200" height="240" fill="#1d87a6"/>
      <g fill="none" stroke="#7fd6e2" stroke-width="6" stroke-linecap="round">${gjenta(14, i => `<path d="M${spredt(i) * 1150} ${430 + spredt(i + 50) * 120}q18 -12 36 0t36 0"/>`)}</g>
      <g transform="translate(900 300)"><path d="M-20 110h170l-26 50h-116z" fill="#5a2f1a"/><path d="M60 -50v160" stroke="#3c1f12" stroke-width="8"/><path d="M66 -40c60 20 60 80 0 110z" fill="#fff4dc"/><path d="M54 -20c-50 20 -50 70 0 90z" fill="#fff4dc"/><path d="M60 -50l-40 10 40 14z" fill="#1c1c22"/></g>
      <path d="M0 600q300 -70 620 -10t580 -30v240H0z" fill="#f3d18c"/><path d="M0 690q360 -50 700 0t500 -20v130H0z" fill="#e6bb6c"/>
      <g transform="translate(120 620)"><path d="M0 0c10 -110 -6 -190 40 -290" stroke="#8a5a2c" stroke-width="24" fill="none" stroke-linecap="round"/><g fill="#2f9a53"><path d="M40 -290c60 -60 130 -40 150 20c-50 -30 -100 -20 -150 -20z"/><path d="M40 -290c-60 -60 -130 -40 -150 20c50 -30 100 -20 150 -20z"/><path d="M40 -290c90 0 120 60 100 120c-20 -60 -60 -90 -100 -120z"/><path d="M40 -290c-90 0 -120 60 -100 120c20 -60 60 -90 100 -120z"/></g><circle cx="34" cy="-272" r="14" fill="#6b3d1c"/><circle cx="58" cy="-268" r="14" fill="#7d4a24"/></g>`),
    bakside: `<svg viewBox="0 0 40 40"><path d="M9 9l22 22M31 9L9 31" stroke="#b8261c" stroke-width="8" stroke-linecap="round"/></svg>`,
    biter: ["mynt"], feirbiter: ["mynt", "mynt", "stjerne"],
    figurer: {
      flyr: `<svg viewBox="0 0 160 120"><g class="ving"><path d="M78 56C60 10 30 4 8 14c14 4 18 14 22 22c10 18 28 26 48 26z" fill="#2f6fd6"/></g><path d="M58 60c8 -26 40 -34 62 -20c14 10 10 34 -8 42c-24 10 -50 4 -80 24c4 -22 14 -34 26 -46z" fill="#e2382f"/><circle cx="112" cy="50" r="15" fill="#fff"/><circle cx="116" cy="49" r="6" fill="#1c1c22"/><path d="M126 46c18 0 22 14 12 24c-4 -8 -10 -10 -16 -10z" fill="#f7b52c"/><path d="M92 36l38 -10l2 8l-36 12z" fill="#1c1c22"/></svg>`,
      titter: `<svg viewBox="0 0 220 170"><g fill="#8b46b8"><path d="M20 170C0 110 20 70 44 80c18 8 -2 26 6 50l10 40z"/><path d="M200 170c20 -60 0 -100 -24 -90c-18 8 2 26 -6 50l-10 40z"/><path d="M56 170V80c0 -96 108 -96 108 0v90z"/></g><g fill="#c998e6"><circle cx="30" cy="104" r="6"/><circle cx="34" cy="128" r="7"/><circle cx="190" cy="104" r="6"/><circle cx="186" cy="128" r="7"/></g><g class="oye"><circle cx="88" cy="76" r="20" fill="#fff"/><circle cx="132" cy="76" r="20" fill="#fff"/><circle cx="92" cy="80" r="9" fill="#1c1c22"/><circle cx="128" cy="80" r="9" fill="#1c1c22"/></g><path d="M84 116q26 26 52 0z" fill="#3a1450"/></svg>`
    },
    lyd: { bolge: "square", grunn: 196, svak: .5 },
    ned: ["Skatt om bord!", "Ohoi!", "Rett i kista!", "Glitrende!"],
    stopp: ["Blekkspruten tok resten!", "Skuta gikk på grunn!"], stengt: "Skattekista er stengt!"
  },

  rom: {
    navn: "Romferd", om: "Kontrollpanel blant stjernene",
    bak: bakgrunn(`
      <defs><radialGradient id="tk" cx=".3" cy=".3"><stop offset="0" stop-color="#ff9d6c"/><stop offset="1" stop-color="#c2335f"/></radialGradient></defs>
      <rect width="1200" height="800" fill="#1b1147"/><path d="M0 800C300 500 700 620 1200 240v560z" fill="#33206f" opacity=".8"/><path d="M0 800C400 640 800 720 1200 480v320z" fill="#53309a" opacity=".6"/>
      <g fill="#fff">${gjenta(90, i => `<circle cx="${(spredt(i) * 1200).toFixed(0)}" cy="${(spredt(i + 200) * 800).toFixed(0)}" r="${(1 + spredt(i + 400) * 2.6).toFixed(1)}" opacity="${(.4 + spredt(i + 9) * .6).toFixed(2)}"/>`)}</g>
      <circle cx="190" cy="190" r="110" fill="url(#tk)"/><ellipse cx="190" cy="196" rx="190" ry="34" fill="none" stroke="#ffd9a0" stroke-width="14" transform="rotate(-16 190 196)"/><path d="M84 170a110 110 0 0 1 212 -10" fill="url(#tk)"/>
      <circle cx="1030" cy="640" r="150" fill="#3fc7b0"/><g fill="#2a9a8a"><circle cx="980" cy="600" r="30"/><circle cx="1070" cy="560" r="18"/><circle cx="1060" cy="670" r="38"/></g>`),
    bakside: `<svg viewBox="0 0 40 40"><path d="M20 4l4.6 10.6L36 16l-8.600 7.600L30 35l-10 -6l-10 6l2.600 -11.400L4 16l11.400 -1.400z" fill="#6df2ff"/></svg>`,
    biter: ["stjerne"], feirbiter: ["stjerne", "stjerne", "konfetti"],
    figurer: {
      flyr: `<svg viewBox="0 0 160 110"><path d="M52 50c0 -46 56 -46 56 0z" fill="#aef6ff" opacity=".85"/><circle cx="80" cy="40" r="13" fill="#7be04f"/><circle cx="75" cy="38" r="4" fill="#10201a"/><circle cx="86" cy="38" r="4" fill="#10201a"/><ellipse cx="80" cy="60" rx="72" ry="20" fill="#c7ccde"/><ellipse cx="80" cy="54" rx="58" ry="11" fill="#e9ecf7"/><g class="blink"><circle cx="28" cy="62" r="5" fill="#ffd24a"/><circle cx="62" cy="70" r="5" fill="#ff5b8a"/><circle cx="98" cy="70" r="5" fill="#6df2ff"/><circle cx="132" cy="62" r="5" fill="#ffd24a"/></g></svg>`,
      titter: `<svg viewBox="0 0 220 170"><path d="M80 40L62 8M140 40l18 -32" stroke="#4fae2f" stroke-width="7" stroke-linecap="round"/><circle cx="60" cy="8" r="9" fill="#ff5b8a"/><circle cx="160" cy="8" r="9" fill="#ff5b8a"/><path d="M40 170c-10 -190 150 -190 140 0z" fill="#7be04f"/><g class="oye"><circle cx="78" cy="84" r="17" fill="#fff"/><circle cx="142" cy="84" r="17" fill="#fff"/><circle cx="110" cy="66" r="19" fill="#fff"/><circle cx="80" cy="88" r="8" fill="#10201a"/><circle cx="140" cy="88" r="8" fill="#10201a"/><circle cx="110" cy="71" r="9" fill="#10201a"/></g><path d="M74 122q36 30 72 0" stroke="#10201a" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M100 134v12h12v-10z" fill="#fff"/></svg>`
    },
    lyd: { bolge: "sine", grunn: 330, glid: 1.8 },
    ned: ["Pling!", "Systemet er klart.", "Kurs mot stjernene!", "Raketten venter."],
    stopp: ["Tomt for drivstoff!", "Et romvesen fant deg!"], stengt: "Luka er stengt! Klar for avgang!"
  },

  jungel: {
    navn: "Jungel", om: "Steintempel med dyr",
    bak: bakgrunn(`
      <rect width="1200" height="800" fill="#bfe58a"/><circle cx="600" cy="220" r="260" fill="#e9f7b0"/>
      <path d="M0 340q150 -120 300 -20t300 -30t300 10t300 -40v540H0z" fill="#6fbf62"/>
      <path d="M470 560v-90h40v-60h40v-60h100v60h40v60h40v90z" fill="#a8a08a"/><path d="M570 560v-70h60v70z" fill="#5d5747"/>
      <path d="M0 540q200 -90 420 0t400 -10t380 -10v280H0z" fill="#2f8a48"/>
      <g fill="#7a4f2a"><rect x="60" y="0" width="70" height="800"/><rect x="1050" y="0" width="84" height="800"/></g>
      <g fill="#1c6b3a">${gjenta(9, i => `<ellipse cx="${i * 150}" cy="${10 + spredt(i) * 40}" rx="120" ry="62"/>`)}</g>
      <g fill="none" stroke="#2f8a48" stroke-width="10" stroke-linecap="round"><path d="M230 40q30 140 -10 240M930 30q-40 160 10 280"/></g>
      <g fill="#155a30">${gjenta(16, i => `<path d="M${i * 80 - 10} 800q${-30 + spredt(i) * 60} -${90 + spredt(i + 7) * 90} ${20 + spredt(i + 3) * 30} -${150 + spredt(i + 5) * 60}q30 80 20 210z"/>`)}</g>
      <g fill="#ff6fa3"><circle cx="170" cy="700" r="16"/><circle cx="1020" cy="720" r="18"/><circle cx="880" cy="760" r="12"/></g>`),
    bakside: `<svg viewBox="0 0 40 40" fill="#4c5a3a"><ellipse cx="20" cy="27" rx="9" ry="8"/><circle cx="8" cy="18" r="4"/><circle cx="16" cy="11" r="4.500"/><circle cx="25" cy="11" r="4.500"/><circle cx="33" cy="18" r="4"/></svg>`,
    biter: ["blad"], feirbiter: ["blad", "blad", "konfetti"],
    figurer: {
      flyr: `<svg viewBox="0 0 160 120"><g class="ving"><path d="M80 60C70 10 40 0 18 6c12 8 12 20 18 30c8 14 24 26 44 28z" fill="#ffd23c"/></g><path d="M44 72c14 -34 54 -42 74 -20c10 12 2 32 -16 36c-20 4 -40 -2 -78 14c2 -14 10 -24 20 -30z" fill="#1fa7a0"/><circle cx="106" cy="54" r="11" fill="#fff"/><circle cx="109" cy="54" r="5" fill="#1c1c22"/><path d="M116 44c40 -14 48 10 38 26c-10 -8 -26 -8 -38 -6z" fill="#ff7a1f"/></svg>`,
      titter: `<svg viewBox="0 0 220 170"><circle cx="38" cy="84" r="28" fill="#7a4a26"/><circle cx="182" cy="84" r="28" fill="#7a4a26"/><circle cx="38" cy="84" r="16" fill="#e9b98a"/><circle cx="182" cy="84" r="16" fill="#e9b98a"/><path d="M40 170C10 0 210 0 180 170z" fill="#7a4a26"/><path d="M60 96c-6 -50 44 -48 50 -26c6 -22 56 -24 50 26c20 60 -120 60 -100 0z" fill="#e9b98a"/><g class="oye"><circle cx="86" cy="84" r="10" fill="#1c1c22"/><circle cx="134" cy="84" r="10" fill="#1c1c22"/><circle cx="89" cy="80" r="3.500" fill="#fff"/><circle cx="137" cy="80" r="3.500" fill="#fff"/></g><path d="M80 112q30 34 60 0z" fill="#7d1f2b"/><path d="M84 113h52l-6 7H90z" fill="#fff"/></svg>`
    },
    lyd: { bolge: "triangle", grunn: 262, glid: 1.3 },
    ned: ["Dunk!", "Apen klapper!", "Tempelet rister.", "Rett i mosen!"],
    stopp: ["Apen lo og stakk av!", "Stien stopper her!"], stengt: "Tempelet er stengt!"
  },

  monster: {
    navn: "Monstre", om: "Brikker som ser på deg",
    bak: bakgrunn(`
      <rect width="1200" height="800" fill="#ff8a5c"/><circle cx="930" cy="190" r="105" fill="#fff0c2"/><g fill="#f0d79a"><circle cx="900" cy="160" r="18"/><circle cx="965" cy="215" r="24"/></g>
      <path d="M0 470l120 -90 110 80 160 -150 170 160 130 -110 190 130 140 -100 180 90v320H0z" fill="#d4545f"/>
      <g fill="#7c2f63"><path d="M180 620V380l50 -70 50 70v-40h90v60l40 -60 40 60v220z"/><rect x="140" y="600" width="370" height="60"/></g>
      <g fill="#ffd86b"><rect x="215" y="400" width="30" height="46" rx="15"/><rect x="305" y="430" width="30" height="46" rx="15"/><rect x="396" y="440" width="26" height="40" rx="13"/></g>
      <path d="M0 640q200 -70 420 -10t400 -10t380 0v180H0z" fill="#4f2457"/>
      <g fill="#331440">${gjenta(7, i => `<path d="M${40 + i * 180} 800v-${60 + spredt(i) * 40}q30 -50 60 0v${60 + spredt(i) * 40}z"/>`)}</g>
      <g fill="#4f2457">${gjenta(5, i => `<path d="M${520 + i * 90} ${150 + spredt(i) * 160}q12 -18 24 0q12 -18 24 0q-8 0 -12 10h-24q-4 -10 -12 -10z"/>`)}</g>`),
    bakside: `<svg viewBox="0 0 40 40" fill="none" stroke="#2b1338" stroke-width="4" stroke-linecap="round"><path d="M6 15q5 6 10 0M24 15q5 6 10 0"/><path d="M15 29q5 -4 10 0"/></svg>`,
    biter: ["slim"], feirbiter: ["slim", "konfetti", "stjerne"],
    figurer: {
      flyr: `<svg viewBox="0 0 160 110"><g class="ving"><path d="M66 50C50 10 20 14 4 40c12 -4 18 0 22 8c10 -6 18 0 22 8c6 -6 12 -6 18 -6z" fill="#7c2f8f"/></g><g class="ving"><path d="M94 50c16 -40 46 -36 62 -10c-12 -4 -18 0 -22 8c-10 -6 -18 0 -22 8c-6 -6 -12 -6 -18 -6z" fill="#7c2f8f"/></g><path d="M58 32l8 -18 12 12h6l12 -12 6 18c10 40 -54 40 -44 0z" fill="#5b1f6b"/><circle cx="72" cy="42" r="8" fill="#fff"/><circle cx="90" cy="42" r="8" fill="#fff"/><circle cx="73" cy="43" r="4"/><circle cx="89" cy="43" r="4"/><path d="M74 56h14l-3 7l-4 -5l-4 5z" fill="#fff"/></svg>`,
      titter: `<svg viewBox="0 0 220 170"><path d="M46 60L22 14l50 24zM174 60l24 -46 -50 24z" fill="#ffd86b"/><path d="M24 170c-6 -60 4 -90 20 -100l10 -22 18 8 16 -20 22 14 22 -14 16 20 18 -8 10 22c16 10 26 40 20 100z" fill="#35b37e"/><g class="oye"><circle cx="110" cy="78" r="30" fill="#fff"/><circle cx="110" cy="82" r="14" fill="#2b1338"/><circle cx="116" cy="76" r="5" fill="#fff"/></g><path d="M56 118h108q-10 46 -54 46t-54 -46z" fill="#5a1130"/><path d="M62 118l10 16 10 -16 10 16 10 -16 10 16 10 -16 10 16 10 -16 10 16 8 -16z" fill="#fff"/></svg>`
    },
    lyd: { bolge: "sawtooth", grunn: 130, svak: .5, glid: .6 },
    ned: ["Rap!", "Gulp!", "Snork …", "Monsteret sovnet."],
    stopp: ["Monsteret spiste turen din!", "Bø! Der var det stopp."], stengt: "Alle monstrene sover!"
  },

  godteri: {
    navn: "Godteri", om: "Klissete, søtt og rosa",
    bak: bakgrunn(`
      <rect width="1200" height="800" fill="#8fe0ee"/><g fill="#fff0f7"><ellipse cx="220" cy="140" rx="120" ry="40"/><ellipse cx="280" cy="110" rx="70" ry="46"/><ellipse cx="900" cy="110" rx="130" ry="36"/><ellipse cx="850" cy="86" rx="66" ry="42"/></g>
      <path d="M0 460q170 -150 360 -20t330 -40t260 20t250 -40v420H0z" fill="#ffc2dc"/><path d="M0 590q220 -100 460 -10t400 -20t340 0v240H0z" fill="#ff8fbd"/>
      ${[[110, 560, 60, "#ff4f7d"], [1070, 540, 72, "#7a5cff"], [930, 620, 44, "#ffb81f"], [280, 640, 42, "#22b8a5"]].map(([x, y, r, f]) => `<g transform="translate(${x} ${y})"><path d="M0 0v240" stroke="#fff" stroke-width="12"/><circle r="${r}" fill="${f}"/><path d="M0 0c${r * .5} -${r * .4} ${r * .6} ${r * .5} 0 ${r * .5}c-${r * .9} 0 -${r * .8} -${r * 1.200} 0 -${r * 1.200}" stroke="#fff" stroke-width="${r * .16}" fill="none" stroke-linecap="round"/></g>`).join("")}
      <path d="M0 720q60 -40 120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0v80H0z" fill="#7a4128"/>`),
    bakside: `<svg viewBox="0 0 40 40"><path d="M3 12l10 8 -10 8zM37 12l-10 8 10 8z" fill="#fff"/><circle cx="20" cy="20" r="10" fill="#fff"/><path d="M14 24l12 -8" stroke="#ff4f7d" stroke-width="4" stroke-linecap="round"/></svg>`,
    biter: ["stro"], feirbiter: ["stro", "drops", "drops"],
    figurer: {
      flyr: `<svg viewBox="0 0 160 120"><g class="ving"><path d="M60 58L16 26c-10 16 -6 44 0 62zM100 58l44 -32c10 16 6 44 0 62z" fill="#ffb81f"/></g><circle cx="80" cy="60" r="36" fill="#ff4f7d"/><path d="M52 40q30 14 56 -4M46 66q34 16 68 -2" stroke="#ffd1e2" stroke-width="8" fill="none"/><circle cx="70" cy="56" r="8" fill="#fff"/><circle cx="92" cy="56" r="8" fill="#fff"/><circle cx="71" cy="57" r="4"/><circle cx="91" cy="57" r="4"/></svg>`,
      titter: `<svg viewBox="0 0 220 170"><path d="M40 170c0 -30 24 -40 40 -40h60c16 0 40 10 40 40z" fill="#b8692f"/><circle cx="110" cy="76" r="62" fill="#c97b3a"/><path d="M56 60q14 -14 26 -2t28 0t28 0t26 2" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><g class="oye"><circle cx="88" cy="82" r="8" fill="#3a1b0c"/><circle cx="132" cy="82" r="8" fill="#3a1b0c"/></g><path d="M84 104q26 22 52 0" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="72" cy="100" r="8" fill="#ff8fbd"/><circle cx="148" cy="100" r="8" fill="#ff8fbd"/><circle cx="110" cy="154" r="8" fill="#ff4f7d"/></svg>`
    },
    lyd: { bolge: "sine", grunn: 392, glid: 1.2 },
    ned: ["Nam!", "Knask!", "Søtt lagt!", "Klissete bra."],
    stopp: ["Tomt i godteposen!", "Pepperkakemannen sa stopp!"], stengt: "Godteboksen er stengt!"
  },

  troll: {
    navn: "Trollskogen", om: "Never og mose i sommernatta",
    bak: bakgrunn(`
      <defs><linearGradient id="kv" x2="0" y2="1"><stop offset="0" stop-color="#2f5573"/><stop offset=".55" stop-color="#e8a878"/></linearGradient></defs>
      <rect width="1200" height="800" fill="url(#kv)"/><circle cx="860" cy="330" r="60" fill="#ffe3a1"/>
      <path d="M0 430l150 -190 90 90 140 -210 190 260 120 -120 160 170 150 -110 200 130v350H0z" fill="#4c6b86"/><g fill="#eaf1f5"><path d="M380 120l-46 70 30 -8 16 22 20 -24 34 14z"/><path d="M150 240l-30 40 24 -4 14 14 22 -12z"/></g>
      <path d="M0 520h1200v70H0z" fill="#8fb3bf"/><path d="M0 560q300 -50 600 0t600 -10v250H0z" fill="#2c4a3c"/>
      <g fill="#1f3a30">${gjenta(17, i => { const x = i * 78 - 20 + spredt(i) * 30, h = 170 + spredt(i + 20) * 170, y = 640 + spredt(i + 40) * 30; return `<path d="M${x} ${y}l46 -${(h * .45).toFixed(0)}h-20l36 -${(h * .35).toFixed(0)}h-16l24 -${(h * .3).toFixed(0)} 24 ${(h * .3).toFixed(0)}h-16l36 ${(h * .35).toFixed(0)}h-20l46 ${(h * .45).toFixed(0)}z"/>`; })}</g>
      <path d="M0 690q200 -60 420 -10t420 -20t360 10v130H0z" fill="#3f6b3c"/>
      <g>${gjenta(7, i => `<g transform="translate(${90 + i * 170} ${716 + spredt(i) * 40})"><path d="M-8 0h16l4 34h-24z" fill="#f4ead2"/><path d="M-30 4c0 -44 60 -44 60 0z" fill="#c8372d"/><circle cx="-10" cy="-14" r="5" fill="#fff"/><circle cx="12" cy="-10" r="4" fill="#fff"/></g>`)}</g>`),
    bakside: `<svg viewBox="0 0 40 40"><path d="M15 20h10l3 15H12z" fill="#f4ead2"/><path d="M3 22c0 -24 34 -24 34 0z" fill="#c8372d"/><circle cx="14" cy="14" r="3" fill="#fff"/><circle cx="25" cy="12" r="2.5" fill="#fff"/></svg>`,
    biter: ["blad", "flis"], feirbiter: ["sol", "blad", "stjerne"],
    figurer: {
      flyr: `<svg viewBox="0 0 160 120"><g class="ving"><path d="M66 60C40 20 14 24 2 44c14 0 18 10 26 14c12 10 26 12 38 10zM94 60c26 -40 52 -36 64 -16c-14 0 -18 10 -26 14c-12 10 -26 12 -38 10z" fill="#7a5a3c"/></g><path d="M52 34l10 10h36l10 -10v44c0 40 -56 40 -56 0z" fill="#9a764f"/><path d="M62 72h36c0 30 -36 30 -36 0z" fill="#e6cfa4"/><circle cx="68" cy="54" r="13" fill="#fff"/><circle cx="92" cy="54" r="13" fill="#fff"/><circle cx="69" cy="55" r="6" fill="#1c1c22"/><circle cx="91" cy="55" r="6" fill="#1c1c22"/><path d="M75 62h10l-5 10z" fill="#f2a02c"/></svg>`,
      titter: `<svg viewBox="0 0 220 170"><path d="M28 170C10 60 60 20 110 20s100 40 82 150z" fill="#7d8f5a"/><path d="M34 92C4 70 2 104 14 122c8 12 20 6 22 -4zM186 92c30 -22 32 12 20 30c-8 12 -20 6 -22 -4z" fill="#8fa267"/><path d="M48 54C36 20 62 26 68 10c12 12 22 -8 40 -4c14 -10 26 6 40 0c2 18 34 14 24 50c-20 -20 -100 -24 -124 -2z" fill="#3b2a20"/><path d="M58 30l-6 -26 20 16z" fill="#2f8a48"/><g class="oye"><circle cx="82" cy="76" r="14" fill="#fff6c9"/><circle cx="138" cy="76" r="14" fill="#fff6c9"/><circle cx="85" cy="78" r="6" fill="#1c1c22"/><circle cx="135" cy="78" r="6" fill="#1c1c22"/></g><path d="M62 60l34 6M158 60l-34 6" stroke="#3b2a20" stroke-width="8" stroke-linecap="round"/><path d="M98 84c-14 40 -4 46 12 46s26 -6 12 -46z" fill="#96a96d"/><circle cx="122" cy="112" r="5" fill="#6f7f4e"/><path d="M66 138q44 24 88 0" stroke="#3b2a20" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M78 142v-14l12 4v13zM142 142v-14l-12 4v13z" fill="#fff"/></svg>`
    },
    // Når boksen stenges, står sola opp og trollet blir til stein
    lokkfigur: t => `<div class="sol"></div><div class="stein">${t.figurer.titter}</div>`,
    lyd: { bolge: "triangle", grunn: 147, glid: .8, brol: 95 },
    ned: ["Det knaker i skogen.", "Trollet snorker.", "Rett i mosen!", "Ssj, ikke vekk trollet."],
    stopp: ["Trollet våknet!", "Trollet brummer og tar resten."], stengt: "Sola står opp, og trollet ble til stein!"
  },

  dino: {
    navn: "Dinosaurer", om: "Utgravning med egg",
    bak: bakgrunn(`
      <rect width="1200" height="800" fill="#ffe08a"/><circle cx="250" cy="180" r="80" fill="#fff3c4"/>
      <path d="M640 520l170 -330h110l190 330z" fill="#9a5a6b"/><path d="M810 190h110l24 42q-30 26 -56 0q-30 34 -56 4q-24 22 -46 -4z" fill="#e8542f"/><path d="M850 190c-30 -60 30 -70 10 -130c60 20 40 70 30 130z" fill="#c9b3a8" opacity=".8"/>
      <path d="M0 520q180 -120 380 -30t420 -10t400 10v320H0z" fill="#b9b44e"/>
      <g transform="translate(330 330)" fill="#5f8f6a"><path d="M0 170c0 -60 40 -90 100 -90s120 30 180 80c-40 -4 -60 0 -80 10v50h-26v-40h-80v40H68v-50c-20 -10 -30 -30 -24 -70C40 40 60 0 36 -70c-10 -30 20 -50 44 -34c10 8 14 16 -6 20c-10 40 10 90 0 150z"/></g>
      <path d="M0 620q260 -70 560 -10t640 -20v210H0z" fill="#c98a4b"/><path d="M0 710q300 -40 640 0t560 -10v100H0z" fill="#a86a35"/>
      <g fill="none" stroke="#f4ead2" stroke-width="12" stroke-linecap="round"><path d="M160 700h130"/><circle cx="154" cy="690" r="7"/><circle cx="154" cy="710" r="7"/><circle cx="296" cy="690" r="7"/><circle cx="296" cy="710" r="7"/><path d="M900 740c40 -40 120 -40 150 0M925 740v-14M960 740v-26M995 740v-26M1030 740v-14"/></g>
      <g fill="#3f7d44">${gjenta(6, i => `<g transform="translate(${60 + i * 215} ${640 + spredt(i) * 30})"><path d="M0 0c-10 -50 -60 -60 -80 -40c40 0 60 20 80 40zM0 0c10 -50 60 -60 80 -40c-40 0 -60 20 -80 40zM0 0c-20 -60 -10 -90 10 -110c6 40 6 80 -10 110z"/></g>`)}</g>`),
    // Et klekket egg med en unge i
    bakside: `<svg viewBox="0 0 40 40"><circle cx="20" cy="17" r="10" fill="#4f9a57"/><circle cx="16" cy="15" r="2.5" fill="#1c1c22"/><circle cx="24" cy="15" r="2.5" fill="#1c1c22"/><path d="M5 22l5 5 5 -5 5 5 5 -5 5 5 5 -5c1 20 -31 20 -30 0z" fill="#fff6e0"/></svg>`,
    biter: ["stov", "skall"], feirbiter: ["skall", "konfetti", "blad"],
    figurer: {
      flyr: `<svg viewBox="0 0 160 120"><g class="ving"><path d="M74 58C56 10 24 6 0 20c18 6 22 16 30 20c14 14 30 22 48 24zM88 58c10 -40 34 -52 58 -48c-14 10 -14 18 -20 26c-10 16 -22 24 -36 28z" fill="#c9643a"/></g><path d="M40 70c20 -16 50 -18 66 -10l12 -14c2 -14 -16 -16 -30 -26c26 0 40 8 44 20l28 16l-32 4c-10 30 -50 34 -88 10z" fill="#e2814a"/><circle cx="124" cy="44" r="5" fill="#fff"/><circle cx="125" cy="44" r="2.5"/></svg>`,
      titter: `<svg viewBox="0 0 220 170"><path d="M30 170C20 120 24 30 96 18c60 -8 110 14 112 48c0 14 -8 20 -20 22l-66 6c-6 20 0 50 14 76z" fill="#4f9a57"/><path d="M122 96l66 -8c10 0 18 8 14 18c-6 12 -40 20 -72 18z" fill="#3f8048"/><path d="M124 94l8 14 8 -15 8 14 8 -15 8 13 8 -14 8 12 6 -13z" fill="#fff"/><path d="M40 60l-20 -8 14 24 -20 4 18 18 -18 10 20 12z" fill="#e8a02f"/><g class="oye"><circle cx="112" cy="46" r="15" fill="#fff"/><circle cx="117" cy="48" r="7" fill="#1c1c22"/></g><path d="M94 28l36 6" stroke="#2f6338" stroke-width="7" stroke-linecap="round"/><circle cx="192" cy="54" r="4" fill="#2f6338"/><path d="M92 130c18 -4 30 4 36 14l-8 2 2 8 -10 -2 -2 8 -10 -6z" fill="#3f8048"/><g fill="#3f8048"><circle cx="66" cy="60" r="6"/><circle cx="58" cy="90" r="8"/><circle cx="74" cy="118" r="6"/></g></svg>`
    },
    // Når boksen stenges, klekkes eggene
    lokkfigur: () => `<div class="unger">${["#4f9a57", "#e2814a", "#7a6bd6"].map(f => `<svg viewBox="0 0 80 100"><g class="unge"><path d="M16 70V44c0 -34 48 -34 48 0v26z" fill="${f}"/><circle cx="31" cy="42" r="6" fill="#fff"/><circle cx="49" cy="42" r="6" fill="#fff"/><circle cx="32" cy="43" r="3"/><circle cx="48" cy="43" r="3"/><path d="M32 54q8 7 16 0" stroke="#1c1c22" stroke-width="3" fill="none" stroke-linecap="round"/></g><path d="M8 58l8 9 8 -9 8 9 8 -9 8 9 8 -9 8 9 8 -9c4 52 -68 52 -64 0z" fill="#fff6e0"/><circle cx="26" cy="80" r="5" fill="${f}" opacity=".6"/><circle cx="50" cy="84" r="4" fill="${f}" opacity=".6"/></svg>`).join("")}</div>`,
    lyd: { bolge: "triangle", grunn: 175, glid: .7, brol: 80 },
    ned: ["Knekk!", "Et egg klekkes!", "Pip, pip!", "Forsiktig med kosten."],
    stopp: ["T. rex brølte!", "Bakken rister, løp!"], stengt: "Alle eggene er klekket!"
  },

  arkade: {
    navn: "Spillehall", om: "Piksler og pipelyder",
    bak: bakgrunn(`
      <rect width="1200" height="800" fill="#0f5a5c"/>
      <g fill="none" stroke-width="12">${gjenta(16, i => { const x = spredt(i) * 1180, y = spredt(i + 60) * 520, f = ["#ff5b8a", "#ffd23c", "#4fd0c4"][i % 3]; return [`<path d="M${x} ${y}l24 -40 24 40z" stroke="${f}"/>`, `<path d="M${x} ${y}l20 -20 20 20 20 -20 20 20" stroke="${f}"/>`, `<rect x="${x}" y="${y}" width="36" height="36" stroke="${f}"/>`][Math.floor(spredt(i + 90) * 3)]; })}</g>
      <rect y="620" width="1200" height="180" fill="#0a3f44"/>
      ${[[40, "#e2383f"], [215, "#ffd23c"], [845, "#ff5b8a"], [1020, "#3d7fe0"]].map(([x, f]) => `<g transform="translate(${x} 330)"><path d="M0 0h140v110l-14 40v230H14V150L0 110z" fill="${f}"/><rect x="12" y="10" width="116" height="26" fill="#fff6d8"/><rect x="16" y="46" width="108" height="78" fill="#14202e"/><g fill="#8df06a"><rect x="40" y="62" width="12" height="12"/><rect x="64" y="62" width="12" height="12"/><rect x="88" y="62" width="12" height="12"/><rect x="64" y="100" width="12" height="12"/></g><path d="M20 136h100l10 24H10z" fill="#14202e"/><circle cx="46" cy="146" r="8" fill="#fff"/><circle cx="84" cy="148" r="6" fill="#ffd23c"/><circle cx="102" cy="148" r="6" fill="#e2383f"/><rect x="50" y="220" width="40" height="50" fill="#14202e"/></g>`).join("")}`),
    bakside: piksler(["..XXXX..", ".XYYYYX.", "XYYXXYYX", "XYXYYYYX", "XYXYYYYX", "XYYXXYYX", ".XYYYYX.", "..XXXX.."], { X: "#a87608", Y: "#ffd23c" }),
    biter: ["piksel"], feirbiter: ["piksel"],
    figurer: {
      flyr: piksler(["W..........W", "WW.RR..RR.WW", "WWRRRRRRRRWW", ".WRPPRRRRRW.", "..RPRRRRRR..", "...RRRRRR...", "....RRRR....", ".....RR....."], { R: "#ff3f5f", P: "#ffd0da", W: "#ffffff" }),
      titter: piksler(["...Y......Y...", "...YY....YY...", "....GGGGGG....", "..GGGGGGGGGG..", ".GGWWGGGGWWGG.", ".GGWKGGGGKWGG.", ".GGGGGGGGGGGG.", ".GGKKKKKKKKGG.", ".GGKWKWWKWKGG.", "..GGKKKKKKGG..", "..GGGGGGGGGG..", ".GG.GGGGGG.GG."], { G: "#8df06a", Y: "#ffd23c", W: "#ffffff", K: "#14202e" })
    },
    slutttekst: "GAME OVER",
    lyd: { bolge: "square", grunn: 262, svak: .45, glid: 2 },
    ned: ["Blipp!", "Bonuspoeng for stil!", "Neste brett!", "Pling, pling!"],
    stopp: ["Game over for denne gang!", "Tomt for mynter!"], stengt: "Perfekt spill! Alle brikkene er nede!"
  }
};

// Maskinens kallenavn, fra helt vanlige til helt sprø
const MASKINNAVN = ["Kari", "Ola", "Ingrid", "Bjørn", "Solveig", "Nils", "Fatima", "Terje", "Astrid", "Mikkel",
  "Onkel Reidar", "Tante Gerd", "Naboen", "Flinke Frida", "Trygge Trygve", "Rektor Berg", "Bestemor Hansen",
  "Turbo-Torunn", "Lynet fra Lom", "Kaptein Kålrot", "Baron von Brus", "Frøken Fiskekake", "Sjefen i Skapet", "Dronning Dorull",
  "Professor Pannekake", "Sokkemonsteret", "Gurkemannen", "Kong Kladdis", "Snorkefar 3000", "Grevinne Geitost", "Rumpetrollet Roy", "Bæsj-Bertil",
  "Tannlege Tyggis", "Den Forferdelige Vaffel", "Ninja-Nøtta", "Prompe-Pelle", "Zorg fra Planeten Plopp", "Doktor Dobbeltdusj", "En Helt Vanlig Ost", "Kjøleskapet"];

const REPLIKK = {
  bra: ["Fullt etter planen.", "Så du den?", "Jeg har øvd i natt.", "Lett som en plett.", "Klapp til meg selv."],
  darlig: ["Æsj! Terningene er teite.", "Jeg skylder på batteriet.", "Det der telte ikke, vel?", "Hvem dyttet?", "Jeg trenger en vaffel."],
  stengt: ["HA! Null poeng!", "Jeg er en legende!", "Noen må ringe avisen!"]
};
