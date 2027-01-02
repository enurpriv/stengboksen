// SPILLET: oppsett, turer, tegning, lyd og statistikk. Reglene ligger i logikk.js og temaene i temaer.js.
"use strict";
const VERSJON = "2.0";
const $ = i => document.getElementById(i);
const e = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- LAGRING (bare på denne enheten) ---------- */
const NOKKEL = "stengboksen-v1";
const rolig = matchMedia("(prefers-reduced-motion: reduce)").matches;
const L = { antall: 2, runder: 3, niva: 1, boks: "overrask", tema: "", anim: !rolig, lyd: true, plasser: [], profiler: [], funnet: [], igjen: 3 }; // funnet: historiene som er lest, igjen: spill til neste historie
try { Object.assign(L, JSON.parse(localStorage.getItem(NOKKEL)) || {}); } catch { }
// boks = det som er valgt («overrask» eller et tema). tema = det som vises nå.
const trekkTema = () => tilf(Object.keys(TEMAER).filter(k => k !== "treboks" && k !== L.tema)); // aldri det samme to ganger på rad
if (!TEMAER[L.boks]) L.boks = "overrask"; else L.tema = L.boks;
if (!TEMAER[L.tema]) L.tema = trekkTema();
const lagre = () => { try { localStorage.setItem(NOKKEL, JSON.stringify(L)); } catch { } };
const likt = (a, b) => a.trim().toLocaleLowerCase("no") === b.trim().toLocaleLowerCase("no");
// Maskinens navn er lagret på norsk og følger språket øverst. Navn som folk har skrevet, røres ikke.
const navnet = p => p.maskin ? t(p.navn) : p.navn || paaSprak(p.sprak || SPRAK, () => t("Spiller {0}", p.i + 1));
const finnProfil = navn => L.profiler.find(p => likt(p.navn, navn));

const SPRAKENE = [["no", "Norsk"], ["sv", "Svenska"]];
const flagg = l => `<svg viewBox="0 0 22 16" aria-hidden="true">${FLAGG[l]}</svg>`;

/* ---------- FJES ---------- */
const FARGER = ["#e2483d", "#2f7fd6", "#e0a100", "#2f9a5f"];
function fjes(i, maskin) {
  const f = FARGER[i];
  return `<svg class="fjes" viewBox="0 0 44 44" aria-hidden="true">` + (maskin
    ? `<path d="M22 8V3" stroke="${f}" stroke-width="3"/><circle cx="22" cy="4" r="3.5" fill="${f}"/><rect x="4" y="9" width="36" height="31" rx="9" fill="${f}"/><rect x="9" y="15" width="26" height="13" rx="6.5" fill="#1c1c22"/><circle cx="16" cy="21.5" r="3.5" fill="#8df6ff"/><circle cx="28" cy="21.5" r="3.5" fill="#8df6ff"/><path d="M15 34h14" stroke="#1c1c22" stroke-width="3" stroke-linecap="round"/>`
    : `<circle cx="22" cy="22" r="20" fill="${f}"/><circle cx="15" cy="19" r="3.5" fill="#1c1c22"/><circle cx="29" cy="19" r="3.5" fill="#1c1c22"/><path d="M12 27q10 11 20 0" stroke="#1c1c22" stroke-width="3.5" fill="none" stroke-linecap="round"/>`) + `</svg>`;
}

/* ---------- LYD (lages i nettleseren, ingen lydfiler) ---------- */
let ac;
const lyd = (() => {
  const klar = () => { if (!L.lyd) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); return ac; } catch { return null; } };
  function tone(f, t, varighet, styrke = .16, til) {
    const a = klar(); if (!a) return; const l = TEMAER[L.tema].lyd, o = a.createOscillator(), g = a.createGain(), s = a.currentTime + t;
    o.type = l.bolge; o.frequency.setValueAtTime(f, s); if (til) o.frequency.exponentialRampToValueAtTime(til, s + varighet);
    g.gain.setValueAtTime(styrke * (l.svak || 1), s); g.gain.exponentialRampToValueAtTime(.001, s + varighet);
    o.connect(g).connect(a.destination); o.start(s); o.stop(s + varighet);
  }
  function smell(t, varighet, f, styrke = .3) {
    const a = klar(); if (!a) return; const n = Math.floor(a.sampleRate * varighet), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
    const k = a.createBufferSource(), q = a.createBiquadFilter(), g = a.createGain(); k.buffer = b; q.type = "bandpass"; q.frequency.value = f; g.gain.value = styrke;
    k.connect(q).connect(g).connect(a.destination); k.start(a.currentTime + t);
  }
  const g = () => TEMAER[L.tema].lyd.grunn, glid = () => TEMAER[L.tema].lyd.glid || 1;
  return {
    pip() { tone(g() * 2, 0, .08, .08); },
    velg(n) { tone(g() * 2 ** (n / 12), 0, .12, .11); },
    rull() { [0, .13, .24, .4, .52, .66, .78].forEach((t, i) => smell(t, .07, 1500 - i * 90, .55 - i * .04)); },
    klapp(i) { smell(i * .1 + .3, .09, 520, 1); tone(g() * (1 + i * .25), i * .1 + .3, .2, .12, g() * (1 + i * .25) * glid()); },
    bytt() { smell(0, .4, 700, .35); },
    nei() { tone(150, 0, .16, .12, 110); },
    stopp() { const brol = TEMAER[L.tema].lyd.brol; if (brol) { smell(0, .9, brol * 3, 1.6); tone(brol * 1.5, 0, .9, .3, brol * .7); return; } [1, .84, .7, .5].forEach((x, i) => tone(g() * x * 1.5, i * .17, .22, .14)); },
    stengt() { smell(.55, .25, 200, 1.4); [1, 1.25, 1.5, 2, 1.5, 2, 2.5].forEach((x, i) => tone(g() * x * 1.3, .75 + i * .13, .28, .15)); },
    seier() { [1, 1.25, 1.5, 2].forEach((x, i) => tone(g() * x, i * .13, .4, .13)); }
  };
})();

/* ---------- BITER SOM FLYR (mynter, blader, slim, strøssel …) ---------- */
const FX = (() => {
  const c = $("fx"), x = c.getContext("2d"); let biter = [], gaar = false;
  const mal = () => { const d = Math.min(devicePixelRatio || 1, 2); c.width = innerWidth * d; c.height = innerHeight * d; x.setTransform(d, 0, 0, d, 0, 0); };
  addEventListener("resize", mal); mal();
  const FARGE = { flis: ["#d9a45f", "#a8662f", "#f3d9ac"], mynt: ["#ffd24a", "#f0b429"], stjerne: ["#ffe45a", "#fff", "#8df6ff"], blad: ["#2f8a48", "#6fbf62", "#b7d94a"], slim: ["#7fc241", "#b6ef6a", "#e0467c"], sol: ["#ffd23c", "#ffe89a", "#ffb14a"], stov: ["#c98a4b", "#e8c08a", "#a86a35"], skall: ["#fff6e0", "#f0dfb8"], piksel: ["#ff3f5f", "#ffd23c", "#8df06a", "#4fd0c4", "#fff"], stro: ["#ff4f7d", "#7a5cff", "#22b8a5", "#ffb81f", "#fff"], drops: ["#ff4f7d", "#7a5cff", "#22b8a5", "#ffb81f"], konfetti: ["#e2483d", "#2f7fd6", "#ffd24a", "#2f9a5f", "#fff"] };
  const TEGN = {
    flis: s => x.fillRect(-s, -s * .3, s * 2, s * .6), konfetti: s => x.fillRect(-s * .7, -s * .45, s * 1.4, s * .9), stro: s => { x.beginPath(); x.roundRect(-s, -s * .3, s * 2, s * .6, s * .3); x.fill(); },
    mynt(s, b) { x.scale(Math.abs(Math.cos(b.r * 2)) * .8 + .2, 1); x.beginPath(); x.arc(0, 0, s, 0, 7); x.fill(); x.lineWidth = s * .25; x.strokeStyle = "#b07a10"; x.beginPath(); x.arc(0, 0, s * .68, 0, 7); x.stroke(); },
    stjerne(s) { x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? s * .45 : s * 1.1, v = i * Math.PI / 5; x.lineTo(Math.sin(v) * r, -Math.cos(v) * r); } x.fill(); },
    blad(s) { x.beginPath(); x.moveTo(-s * 1.2, 0); x.quadraticCurveTo(0, -s, s * 1.2, 0); x.quadraticCurveTo(0, s, -s * 1.2, 0); x.fill(); },
    piksel: s => x.fillRect(-s * .7, -s * .7, s * 1.4, s * 1.4), stov: s => { x.globalAlpha *= .7; x.beginPath(); x.arc(0, 0, s * .7, 0, 7); x.fill(); }, sol: s => { x.beginPath(); x.arc(0, 0, s * .7, 0, 7); x.fill(); },
    skall(s) { x.beginPath(); x.moveTo(-s, 0); x.lineTo(-s * .4, -s * .7); x.lineTo(0, -s * .1); x.lineTo(s * .5, -s * .8); x.lineTo(s, 0); x.quadraticCurveTo(0, s * 1.3, -s, 0); x.fill(); },
    slim(s) { x.beginPath(); x.arc(0, 0, s * .8, 0, 7); x.fill(); x.globalAlpha *= .6; x.fillStyle = "#fff"; x.beginPath(); x.arc(-s * .25, -s * .25, s * .2, 0, 7); x.fill(); },
    drops(s) { x.beginPath(); x.moveTo(-s * 1.7, -s * .7); x.lineTo(-s * .6, 0); x.lineTo(-s * 1.7, s * .7); x.moveTo(s * 1.7, -s * .7); x.lineTo(s * .6, 0); x.lineTo(s * 1.7, s * .7); x.fill(); x.beginPath(); x.arc(0, 0, s, 0, 7); x.fill(); }
  };
  let forrige = 0;
  function steg(naa) {
    const dt = Math.min((naa - forrige) / 16.7, 3); forrige = naa; x.clearRect(0, 0, innerWidth, innerHeight);
    biter = biter.filter(b => (b.liv -= dt) > 0 && b.y < innerHeight + 40);
    for (const b of biter) { b.vy += .22 * b.g * dt; b.vx *= .99; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; x.save(); x.translate(b.x, b.y); x.rotate(b.r); x.globalAlpha = Math.min(1, b.liv / 20); x.fillStyle = b.f; TEGN[b.t](b.s, b); x.restore(); }
    if (biter.length) requestAnimationFrame(steg); else { gaar = false; x.clearRect(0, 0, innerWidth, innerHeight); }
  }
  const legg = b => { if (biter.length < 260) biter.push(b); if (!gaar) { gaar = true; forrige = performance.now(); requestAnimationFrame(steg); } };
  const r = (a, b) => a + Math.random() * (b - a);
  return {
    sprut(t, px, py, n) { for (let i = 0; i < n; i++) legg({ t, x: px, y: py, vx: r(-4.5, 4.5), vy: r(-8, -2), g: 1, r: r(0, 6), vr: r(-.2, .2), s: r(4, 8), f: tilf(FARGE[t]), liv: r(45, 80) }); },
    regn(typer, n) { for (let i = 0; i < n; i++) { const t = tilf(typer); legg({ t, x: r(0, innerWidth), y: r(-innerHeight * .9, -10), vx: r(-.8, .8), vy: r(1, 3), g: .25, r: r(0, 6), vr: r(-.12, .12), s: r(5, 11), f: tilf(FARGE[t]), liv: 260 }); } },
    stopp() { biter = []; }
  };
})();
function flyr() {
  const f = TEMAER[L.tema].figurer.flyr; if (!L.anim || !f || document.querySelector(".flyr")) return;
  const d = document.createElement("div"); d.className = "flyr"; d.innerHTML = f; d.style.top = 8 + Math.random() * 40 + "vh"; document.body.append(d); d.onanimationend = ev => ev.target === d && d.remove();
}
function titter() {
  const f = TEMAER[L.tema].figurer.titter; if (!L.anim || !f) return;
  $("bunn").querySelector(".titter")?.remove();
  const d = document.createElement("div"); d.className = "titter"; d.innerHTML = f + (TEMAER[L.tema].slutttekst ? `<strong class="slutttekst">${TEMAER[L.tema].slutttekst}</strong>` : ""); $("bunn").append(d); d.onanimationend = ev => ev.target === d && d.remove();
}

/* ---------- TEMA ---------- */
function settTema() {
  const r = document.documentElement; r.dataset.tema = L.tema; r.classList.toggle("levende", L.anim);
  $("bak").innerHTML = TEMAER[L.tema].bak; 
  document.querySelector("meta[name=theme-color]").content = getComputedStyle(r).getPropertyValue("--bak").trim();
}
addEventListener("pointermove", ev => { // monstrene ser etter fingeren
  if (L.tema !== "monster" || !L.anim) return; const b = $("boks").getBoundingClientRect(), s = document.documentElement.style;
  s.setProperty("--gx", Math.max(-3, Math.min(3, (ev.clientX - b.left - b.width / 2) / 60)) + "px"); s.setProperty("--gy", Math.max(-3, Math.min(3, (ev.clientY - b.top - 60) / 50)) + "px");
}, { passive: true });

/* ---------- OPPSETT ---------- */
const HJELP = { mye: "Mye", litt: "Litt", ingen: "Ingen" };
const brukteNavn = () => L.plasser.slice(0, L.antall).map(p => p.maskin ? p.mnavn : p.navn);
function nyttMaskinnavn() { const opptatt = [...L.plasser.map(p => p.mnavn), ...L.plasser.map(p => p.navn)].filter(Boolean); return tilf(MASKINNAVN.filter(n => !opptatt.some(o => likt(o, n) || likt(o, SV[n])))); }
for (let i = 0; i < 4; i++) if (!L.plasser[i]) L.plasser[i] = { maskin: i > 0, navn: "", hjelp: "litt", mnavn: "" };
L.plasser.forEach(p => { p.mnavn = ""; }); L.plasser.forEach(p => { p.mnavn = nyttMaskinnavn(); });
L.plasser[0].maskin = false;

const knapper = (liste, valgt, navn) => liste.map(([v, ord]) => `<button data-${navn}="${v}" aria-pressed="${v === valgt}">${ord}</button>`).join("");
const antallFolk = () => L.plasser.slice(0, L.antall).filter(p => !p.maskin).length;
function visOppsett() {
  $("antall").innerHTML = knapper([1, 2, 3, 4].map(n => [n, n]), L.antall, "antall");
  $("runder").innerHTML = knapper([[1, t("1 runde")], [3, t("3 runder")], [5, t("5 runder")]], L.runder, "runder");
  $("niva").innerHTML = knapper(NIVA.map((n, i) => [i, t(n)]), L.niva, "niva");
  $("anim").checked = L.anim; $("lydBryter").checked = L.lyd;
  $("nivaPanel").hidden = !L.plasser.slice(0, L.antall).some(p => p.maskin);
  const flere = antallFolk() > 1;
  $("spillere").innerHTML = L.plasser.slice(0, L.antall).map((p, i) => {
    const type = i ? `<div class="brikkevalg">${knapper([["m", t("Menneske")], ["r", t("Maskin")]], p.maskin ? "r" : "m", "type")}</div>` : "";
    if (p.maskin) return `<div class="spiller" data-i="${i}"><div class="srad">${fjes(i, true)}<span class="navn">${e(t(p.mnavn))}</span><button class="lett" data-nytt style="background:var(--linje)">${t("Nytt navn")}</button></div>${type}</div>`;
    const ledige = L.profiler.filter(q => !brukteNavn().some(n => n && likt(n, q.navn))).slice(0, 12);
    return `<div class="spiller" data-i="${i}"><div class="srad">${fjes(i, false)}<input id="navn${i}" maxlength="14" placeholder="${t("Navn eller kallenavn")}" aria-label="${t("Navn på spiller {0}", i + 1)}" autocomplete="off" value="${e(p.navn)}"></div>
      ${ledige.length ? `<div class="brikkevalg">${ledige.map(q => `<button data-profil="${e(q.navn)}">${e(q.navn)}</button>`).join("")}</div>` : ""}${type}
      <div class="brikkevalg" role="group" aria-label="${t("Hjelp")}"><p class="merkelapp" style="align-self:center">${t("Hjelp:")}</p>${knapper(Object.entries(HJELP).map(([k, ord]) => [k, t(ord)]), p.hjelp, "hjelp")}</div>
      ${flere ? `<div class="brikkevalg" role="group" aria-label="${t("Språk")}"><p class="merkelapp" style="align-self:center">${t("Språk:")}</p>${SPRAKENE.map(([l, ord]) => `<button class="flagg" data-psprak="${l}" lang="${l}" aria-pressed="${(p.sprak || SPRAK) === l}">${flagg(l)}${ord}</button>`).join("")}</div>` : ""}</div>`;
  }).join("");
  $("temaer").innerHTML = `<button class="tema overrask" data-velgtema="overrask" aria-pressed="${L.boks === "overrask"}"><span class="bilde">${Object.entries(TEMAER).slice(1).map(([k, x]) => `<span data-t="${k}">${x.bak}</span>`).join("")}<span class="prove"><i>?</i><i>?</i><i>?</i></span></span><b>${t("Overrask meg")}<small>${t("Nytt tema for hvert spill")}</small></b></button>` + Object.entries(TEMAER).map(([k, x]) => `<button class="tema" data-velgtema="${k}" aria-pressed="${k === L.boks}" title="${e(t(x.om))}"><span class="bilde" data-t="${k}">${x.bak}<span class="prove"><i>1</i><i>2</i><i>3</i></span></span><b>${t(x.navn)}</b></button>`).join("");
  visLyd();
}
$("oppsett").addEventListener("click", ev => {
  const b = ev.target.closest("button"); if (!b || b.id === "start") return; const d = b.dataset, i = +(b.closest(".spiller")?.dataset.i ?? 0), p = L.plasser[i];
  if (d.antall) L.antall = +d.antall; else if (d.runder) L.runder = +d.runder; else if (d.niva) L.niva = +d.niva;
  else if (d.velgtema) { L.boks = d.velgtema; if (TEMAER[L.boks]) L.tema = L.boks; settTema(); flyr(); } else if (d.type) p.maskin = d.type === "r"; else if (d.hjelp) p.hjelp = d.hjelp; else if (d.psprak) p.sprak = d.psprak;
  else if ("nytt" in d) p.mnavn = nyttMaskinnavn(); else if (d.profil) { const q = finnProfil(d.profil); p.navn = d.profil; p.hjelp = q?.hjelp || p.hjelp; p.sprak = q?.sprak || ""; }
  $("oppFeil").textContent = ""; lagre(); lyd.pip();
  const sted = Object.entries(d)[0]; visOppsett(); // fokus tilbake til samme knapp etter ny tegning
  const rot = b.closest ? (document.querySelector(`.spiller[data-i="${i}"]`) || document) : document;
  if (sted) [...(d.type || d.hjelp || d.psprak || "nytt" in d ? rot : $("oppsett")).querySelectorAll(`[data-${sted[0]}]`)].find(x => x.dataset[sted[0]] === sted[1])?.focus({ preventScroll: true });
});
$("spillere").addEventListener("input", ev => { const i = +ev.target.closest(".spiller").dataset.i; L.plasser[i].navn = ev.target.value; $("oppFeil").textContent = ""; lagre(); });
$("spillere").addEventListener("change", ev => { // skriver man et navn som er lagret, kommer hjelpen og språket med
  const p = L.plasser[+ev.target.closest(".spiller").dataset.i], q = finnProfil(p.navn); if (q) { p.hjelp = q.hjelp; if (q.sprak) p.sprak = q.sprak; lagre(); ev.target.closest(".spiller").querySelectorAll("[data-psprak]").forEach(b => b.setAttribute("aria-pressed", b.dataset.psprak === (p.sprak || SPRAK))); ev.target.closest(".spiller").querySelectorAll("[data-hjelp]").forEach(b => b.setAttribute("aria-pressed", b.dataset.hjelp === p.hjelp)); }
});
$("anim").onchange = ev => { L.anim = ev.target.checked; lagre(); settTema(); };
$("lydBryter").onchange = ev => { L.lyd = ev.target.checked; lagre(); visLyd(); lyd.pip(); };
function visLyd() {
  $("lydKnapp").innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l6 5V4L7 9z"/><path d="${L.lyd ? "M16 8q4 4 0 8M18.5 5q7 7 0 14" : "M16 9l6 6M22 9l-6 6"}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`;
  $("lydKnapp").setAttribute("aria-pressed", L.lyd); $("lydBryter").checked = L.lyd;
}
$("lydKnapp").onclick = () => { L.lyd = !L.lyd; lagre(); visLyd(); lyd.pip(); };

/* ---------- SPILLETS GANG ---------- */
// S er spillet som pågår. fase: kast → ruller → velg → kast … → stopp → (neste spiller) … → ferdig
let S = null, okt = 0, hopp = false, ventere = [];
const vent = ms => hopp ? Promise.resolve() : new Promise(ok => { const t = setTimeout(ferdig, ms); function ferdig() { clearTimeout(t); ventere = ventere.filter(f => f !== ferdig); ok(); } ventere.push(ferdig); });
const naa = () => S.spillere[S.rekke[S.pos]];
// Ved bordet står alt på språket til den som har turen: tt(…) i stedet for t(…). Maskinen følger språket øverst.
const turSprak = () => S && naa()?.sprak || SPRAK;
const tt = (...a) => paaSprak(turSprak(), () => t(...a));
const sumPoeng = p => p.poeng.reduce((a, b) => a + b, 0);

$("start").onclick = () => {
  const plasser = L.plasser.slice(0, L.antall), folk = plasser.filter(p => !p.maskin).map(p => p.navn.trim()).filter(Boolean);
  if (folk.some((n, i) => folk.findIndex(m => likt(m, n)) !== i)) { $("oppFeil").textContent = t("To spillere har samme navn. Gi en av dem et annet navn."); $("oppFeil").scrollIntoView({ block: "center" }); return; }
  nyttSpill(plasser.map((p, i) => {
    let navn = p.maskin ? p.mnavn : p.navn.trim(); if (p.maskin && folk.some(n => likt(n, navn) || likt(n, t(navn)))) navn = p.mnavn = nyttMaskinnavn();
    return { i, maskin: p.maskin, navn, lagres: !p.maskin && !!navn, sprak: !p.maskin && antallFolk() > 1 && p.sprak || "", hjelp: p.maskin ? "ingen" : p.hjelp };
  }));
};
function nyttSpill(spillere) {
  okt++; hopp = false; FX.stopp(); if (L.boks === "overrask") L.tema = trekkTema(); settTema(); lagre();
  S = { spillere: spillere.map(p => ({ ...p, poeng: [], ekstra: [], stengt: 0, oppe: ALLE })), runder: L.runder, niva: L.niva, runde: 0, ekstra: 0, rekke: spillere.map((_, i) => i), pos: 0, midten: null }; bordet = ""; $("tavle").innerHTML = "";
  $("oppsett").hidden = $("slutt").hidden = true; $("spill").hidden = false; scrollTo(0, 0); nyTur();
}
function nyTur() {
  const fra = bordplasser(); hopp = false; S.tur = (S.tur || 0) + 1; Object.assign(S, { oppe: ALLE, valgt: 0, kast: [], sum: 0, fase: "kast", replikk: "", tips: 0 });
  $("boks").querySelector(".lokk")?.remove(); $("bunn").querySelector(".titter")?.remove();
  tegnBrikker(); tegnBord(); const p = naa(), forst = S.tur === 1 && L.boks === "overrask", navn = TEMAER[L.tema].navn;
  oppdater(() => (forst ? tt("Temaet ble {0}!", tt(navn)) + " " : "") + tt("{0} kaster.", navnet(p))); dreiBordet(fra);
  if (naa().maskin) maskintur();
}
async function kast(n) {
  const min = okt; S.fase = "ruller"; S.valgt = 0; S.tips = 0; S.kast = Array.from({ length: n }, terning); S.sum = S.kast.reduce((a, b) => a + b, 0);
  oppdater(() => tt("Terningene ruller …")); lyd.rull(); tegnBord(true); await vent(L.anim ? 1050 : 150); if (min !== okt) return false;
  const p = naa(), k = S.kast, sum = S.sum, vis = () => n > 1 && p.hjelp !== "ingen" ? `${k.join(" + ")} = ${sum}` : n > 1 ? k.join(tt(" og ")) : `${sum}`;
  if (!trekk(S.oppe, S.sum).length) { stopp(vis); return false; }
  S.fase = "velg"; oppdater(() => vis() + ". " + (p.maskin ? tt("{0} tenker …", navnet(p)) : p.hjelp === "ingen" ? tt("Hvilke brikker legger du ned?") : tt("Legg ned brikker som til sammen blir {0}.", sum)));
  return true;
}
function leggNed(m) {
  const liste = brikker(m), tema = TEMAER[L.tema], snurr = Math.random() < .3;
  S.oppe &= ~m; S.valgt = 0; S.tips = 0;
  liste.forEach((n, i) => {
    const b = $("rekke").children[n - 1]; b.classList.toggle("snurr", snurr); b.firstElementChild.style.transitionDelay = L.anim && !hopp ? i * 90 + "ms" : "0ms"; lyd.klapp(i);
    if (L.anim && !hopp) { const r = b.getBoundingClientRect(); setTimeout(() => FX.sprut(tilf(tema.biter), r.left + r.width / 2, r.top + r.height * .66, 7), 320 + i * 90); }
  });
  if (L.anim && !hopp && Math.random() < .22) flyr();
  if (!S.oppe) return stengt();
  S.fase = "kast"; const p = naa();
  const rop = L.tema === "treboks" ? "" : tilf(tema.ned), igjen = sumAv(S.oppe);
  oppdater(() => (rop ? tt(rop) + " " : "") + tt("{0} har {1} poeng igjen.", navnet(p), igjen));
}
function forPoeng(poeng) { naa().oppe = S.oppe; (S.ekstra ? naa().ekstra : naa().poeng).push(poeng); }
function stopp(vis) {
  const poeng = sumAv(S.oppe), p = naa(); S.fase = "stopp"; forPoeng(poeng);
  if (p.maskin) S.replikk = tilf(poeng <= 12 ? REPLIKK.bra : REPLIKK.darlig);
  lyd.stopp(); if (L.anim && !hopp) { titter(); $("boks").classList.remove("rist"); void $("boks").offsetWidth; $("boks").classList.add("rist"); }
  const rop = tilf(TEMAER[L.tema].stopp); oppdater(() => `${tt("{0} går ikke med brikkene som er igjen.", vis())} ${tt(rop)} ${tt("{0} får {1} poeng.", navnet(p), poeng)}`); selvVidere();
}
function stengt() {
  const p = naa(), tema = TEMAER[L.tema]; S.fase = "stopp"; p.stengt++; forPoeng(0); if (p.maskin) S.replikk = tilf(REPLIKK.stengt);
  lyd.stengt(); oppdater(() => `${tt(tema.stengt)} ${tt("{0} får {1} poeng.", navnet(p), 0)}`);
  const min = okt; setTimeout(() => {
    if (min !== okt || S.fase !== "stopp" || S.oppe) return;
    const l = document.createElement("div"); l.className = "lokk"; l.innerHTML = (tema.lokkfigur ? tema.lokkfigur(tema) : tema.figurer.titter ? `<div class="figur">${tema.figurer.titter}</div>` : "") + `<b>${tt("Stengt!")}</b>`; $("boks").append(l);
    if (L.anim) { FX.regn(tema.feirbiter, 130); flyr(); }
  }, L.anim && !hopp ? 650 : 0);
  selvVidere();
}
// Etter maskinens tur går spillet videre av seg selv
async function selvVidere() { if (!naa().maskin) return; const min = okt, tur = S.tur; hopp = false; await vent(S.oppe ? 3200 : 4600); if (min === okt && tur === S.tur) neste(); }

async function maskintur() {
  const min = okt, tur = S.tur, slutt = () => min !== okt || tur !== S.tur; // ferdig så snart turen er gått videre til en annen
  await vent(1000);
  while (!slutt() && S.fase === "kast") {
    if (!await kast(velgAntall(S.oppe, S.niva))) return;
    await vent(900); if (slutt()) return;
    const m = velgTrekk(S.oppe, S.sum, S.niva); S.valgt = m; const p = naa(), sum = S.sum; oppdater(() => tt("{0}: {1} tar {2}.", sum, navnet(p), brikker(m).join(tt(" og "))));
    await vent(800); if (slutt()) return;
    leggNed(m); await vent(1250);
  }
}
function neste() {
  if (S.fase !== "stopp") return; ventere.slice().forEach(f => f()); S.pos++;
  if (S.pos < S.rekke.length) return nyTur();
  S.pos = 0; const vises = S.spillere.map(p => p.oppe); S.spillere.forEach(p => { p.oppe = ALLE; }); // ny runde: alle brikker opp igjen
  if (!S.ekstra && ++S.runde < S.runder) return nyTur(); // samme rekkefølge i alle runder, som rundt et bord
  const v = vinnere();
  if (v.length > 1 && S.ekstra < 3) { S.ekstra++; S.rekke = v.map(p => p.i); S.spillere.forEach((p, i) => { if (!v.includes(p)) p.oppe = vises[i]; }); return nyTur(); }
  ferdig(v);
}
// Lavest sum vinner. Ved likt avgjør ekstrarundene, i rekkefølge.
function vinnere() {
  let v = S.spillere, lav = Math.min(...v.map(sumPoeng)); v = v.filter(p => sumPoeng(p) === lav);
  for (let r = 0; r < S.ekstra; r++) { lav = Math.min(...v.map(p => p.ekstra[r])); v = v.filter(p => p.ekstra[r] === lav); }
  return v;
}

/* ---------- BORDET: de andre spillernes små bokser ---------- */
// De andre i den rekkefølgen de skal spille, så den som er neste, alltid sitter først (til venstre)
function deAndre() {
  const ko = [...S.rekke.slice(S.pos + 1), ...S.rekke, ...S.spillere.map(p => p.i)];
  return [...new Set(ko)].filter(i => i !== naa().i).map(i => S.spillere[i]);
}
// Poengene slik de står akkurat nå. For den som spiller, er det brikkene som fortsatt er oppe, så tallet synker etter hvert kast.
const paaTur = q => q === naa();
const harSpilt = q => S.rekke.slice(0, S.pos).includes(q.i);
const rundePoeng = q => paaTur(q) ? sumAv(S.oppe) : harSpilt(q) ? sumAv(q.oppe) : null;
const totalPoeng = q => sumPoeng(q) + (paaTur(q) && !S.ekstra && S.fase !== "stopp" ? sumAv(S.oppe) : 0); // ekstrarunder teller ikke i summen
const poengfelt = q => { const r = rundePoeng(q); return S.runder > 1 || S.ekstra ? `<span class="pf"><b>${r ?? "–"}</b><small>${S.ekstra ? tt("ekstra") : tt("runden")}</small></span><span class="pf"><b>${totalPoeng(q)}</b><small>${tt("totalt")}</small></span>` : `<span class="pf"><b>${r ?? "–"}</b><small>${tt("poeng")}</small></span>`; };
// En prikk per runde, fylt når spilleren har hatt turen sin
const turer = q => S.runder < 2 ? "" : `<small class="turer" role="img" aria-label="${tt("{0} av {1} turer spilt", q.poeng.length, S.runder)}">${Array.from({ length: S.runder }, (_, i) => `<i class="${i < q.poeng.length ? "spilt" : ""}"></i>`).join("")}</small>`;
let bordet = "";
function tegnBordet() {
  const p = naa(), andre = deAndre();
  $("hvem").innerHTML = `${fjes(p.i, p.maskin)}<span>${e(navnet(p))}</span>${turer(p)}${S.replikk ? `<div class="boble">${e(tt(S.replikk))}</div>` : ""}`;
  $("poeng").innerHTML = poengfelt(p);
  $("skilt").textContent = S.ekstra ? tt("Ekstrarunde {0}", S.ekstra) : S.runder > 1 ? tt("Runde {0} av {1}", S.runde + 1, S.runder) : tt("1 runde");
  $("spill").dataset.n = S.spillere.length;
  const html = andre.map((q, i) => {
    const igjen = brikker(q.oppe), ute = S.ekstra && !S.rekke.includes(q.i), neste = !i && (S.pos < S.rekke.length - 1 || !S.ekstra && S.runde < S.runder - 1);
    return `<div class="mini plass${i}${ute ? " ute" : ""}" data-i="${q.i}" role="group" aria-label="${e(tt("{0}, totalt {1} poeng.", navnet(q), totalPoeng(q)))} ${igjen.length ? tt("Står oppe: {0}", igjen.join(", ")) : tt("Boksen er stengt")}">
      <div class="mnavn">${fjes(q.i, q.maskin)}<span class="n">${e(navnet(q))}</span><div class="mpoeng">${poengfelt(q)}</div>${turer(q)}</div>
      <div class="mbrett">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<i class="${q.oppe & bit(n) ? "" : "brukt"}">${n}</i>`).join("")}${q.oppe ? "" : `<em>${tt("Stengt!")}</em>`}</div>${neste ? `<div class="nestelapp">${tt("Neste")}</div>` : ""}</div>`;
  }).join("");
  if (html !== bordet) $("tavle").innerHTML = bordet = html; // tegnes bare når noe er endret, så dreiingen ikke avbrytes
  const m = maal(); $("maal").textContent = m; $("maal").hidden = !m;
}
// Siste runde: hva må til for å gå forbi den beste av dem som er ferdige?
function maal() {
  const p = naa(), ferdige = S.rekke.slice(0, S.pos).map(i => S.spillere[i]);
  if (!ferdige.length || S.fase === "stopp" || (!S.ekstra && S.runde < S.runder - 1)) return "";
  const x = S.ekstra ? Math.min(...ferdige.map(q => q.ekstra[S.ekstra - 1])) : Math.min(...ferdige.map(sumPoeng)) - sumPoeng(p);
  const vinne = S.pos === S.rekke.length - 1, n = navnet(p);
  if (x > 45) return ""; // leder uansett hvordan det går
  if (x > 1) return vinne ? tt("{0} må ha under {1} poeng for å vinne", n, x) : tt("{0} må ha under {1} poeng for å lede", n, x);
  if (x === 1) return vinne ? tt("{0} må stenge boksen for å vinne", n) : tt("{0} må stenge boksen for å lede", n);
  return x === 0 ? tt("{0} må stenge boksen for å stå likt", n) : tt("Ledelsen er for langt unna, men prøv!");
}
// Dreiingen: husk hvor hver spiller satt, tegn på nytt, og la alle gli fra den gamle plassen til den nye
function bordplasser() {
  const ut = {}; if (!$("tavle").children.length || S.midten == null) return ut;
  for (const m of $("tavle").children) ut[m.dataset.i] = m.getBoundingClientRect();
  ut[S.midten] = $("boks").getBoundingClientRect(); return ut;
}
let dreier = [];
function dreiBordet(fra) {
  const p = naa(), skifte = S.midten != null && S.midten !== p.i; S.midten = p.i;
  dreier.forEach(a => a.cancel()); dreier = []; // en dreiing som ikke er ferdig, må ikke forstyrre målingen
  if (!skifte || !L.anim) return; lyd.bytt();
  for (const el of [$("boks"), ...$("tavle").children]) {
    const f = fra[el.id === "boks" ? p.i : el.dataset.i], t = el.getBoundingClientRect(); if (!f) continue;
    const dx = f.left + f.width / 2 - t.left - t.width / 2, dy = f.top + f.height / 2 - t.top - t.height / 2; if (Math.abs(dx) + Math.abs(dy) < 2) continue;
    dreier.push(el.animate([{ transform: `translate(${dx}px,${dy}px) scale(${Math.sqrt(f.width * f.height / t.width / t.height)})`, zIndex: el.id === "boks" ? 7 : 6 }, { transform: "none", zIndex: el.id === "boks" ? 7 : 6 }], { duration: 750, easing: "cubic-bezier(.45,.05,.25,1)" }));
  }
}

/* ---------- TEGNING ---------- */
function tegnBrikker() {
  const tema = TEMAER[L.tema];
  $("rekke").innerHTML = Array.from({ length: 9 }, (_, i) => `<button class="bk" data-n="${i + 1}" style="--i:${i}"><span><span class="for"><span class="oyne"><i></i><i></i></span><b>${i + 1}</b><span class="prikker">${"<i></i>".repeat(i + 1)}</span></span><span class="bakpaa">${tema.bakside}</span></span></button>`).join("");
}
const PRIKK = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
const SIDE = { 1: "", 6: "rotateY(180deg)", 3: "rotateY(90deg)", 4: "rotateY(-90deg)", 5: "rotateX(90deg)", 2: "rotateX(-90deg)" };
const VEND = { 1: [0, 0], 6: [0, 180], 3: [0, -90], 4: [0, 90], 5: [-90, 0], 2: [90, 0] };
function tegnBord(ruller) {
  const b = $("bord");
  if (!S.kast.length) { b.innerHTML = `<div class="tomt">${e(tt("{0} sin tur", navnet(naa())))}</div>`; return; }
  b.innerHTML = S.kast.map((v, i) => `<div class="kast" aria-label="${tt("Terning: {0}", v)}"><div class="kube">${Object.values(SIDE).map(v => `<div class="kjerne" style="transform:${v} translateZ(calc(var(--s)/2 - 2px))"></div>`).join("")}${[1, 2, 3, 4, 5, 6].map(n => `<div class="side" data-n="${n}" style="transform:${SIDE[n]} translateZ(calc(var(--s)/2))">${PRIKK[n].map(p => `<i style="grid-area:${Math.ceil(p / 3)}/${(p - 1) % 3 + 1}"></i>`).join("")}</div>`).join("")}</div></div>`).join("");
  [...b.children].forEach((k, i) => {
    const kube = k.firstElementChild, [rx, ry] = VEND[S.kast[i]], til = `rotateX(-14deg) rotateY(${i ? -12 : 12}deg) rotateX(${rx}deg) rotateY(${ry}deg)`;
    if (!ruller || !L.anim || hopp) { kube.style.transform = til; return; }
    kube.style.transform = `rotateX(${500 + Math.random() * 300}deg) rotateY(${i ? -640 : 560}deg) rotateX(${rx}deg) rotateY(${ry}deg)`; void kube.offsetWidth; kube.style.transform = til;
    const fra = i ? 1 : -1, sk = Math.random() * 26 - 13;
    k.animate([{ transform: `translate(${fra * 160}px,190px) scale(1.7)` }, { transform: `translate(${fra * -14}px,-26px) scale(1.12)`, offset: .45 }, { transform: `translate(${sk}px,10px) scale(1)`, offset: .68 }, { transform: `translate(${sk}px,-9px) scale(1.03)`, offset: .82 }, { transform: `translate(${sk}px,0) scale(1)` }], { duration: 950, easing: "ease-out", fill: "forwards" });
  });
}
// Meldingen gis som en funksjon, så den kan skrives om igjen når språket byttes
function si(f) { S.melding = f; $("melding").textContent = f(); }
function oppdater(f) {
  $("spill").lang = turSprak(); if (f) si(f); visAvbryt(); $("tips").textContent = tt("Tips");
  const p = naa(), du = !p.maskin, velg = S.fase === "velg" && du, mye = p.hjelp === "mye";
  $("rekke").classList.toggle("mye", mye && du);
  const mulig = velg ? trekk(S.oppe, S.sum).filter(m => (m & S.valgt) === S.valgt).reduce((a, m) => a | m, 0) : 0;
  [...$("rekke").children].forEach((b, i) => {
    const n = bit(i + 1), oppe = !!(S.oppe & n), valgt = !!(S.valgt & n);
    b.classList.toggle("nede", !oppe); b.classList.toggle("valgt", valgt); b.classList.toggle("kan", velg && mye && !!(mulig & n)); b.classList.toggle("kanikke", velg && mye && !(mulig & n)); b.classList.toggle("tips", !!(S.tips & n) && !valgt);
    b.setAttribute("aria-label", tt(oppe ? "Brikke {0}" : "Brikke {0}, ligger nede", i + 1)); b.setAttribute("aria-pressed", valgt); b.setAttribute("aria-disabled", !velg || !oppe);
  });
  tegnBordet();
  // Den store knappen
  const vs = sumAv(S.valgt); let k = "";
  if (S.fase === "stopp") k = `<button class="stor" data-gjor="neste">${sisteTur() ? tt("Se resultatet") : tt("Neste")}</button>`;
  else if (!du) k = `<button class="stor" data-gjor="hopp">${tt("Hopp over")}</button>`;
  else if (S.fase === "ruller") k = `<button class="stor" disabled>${tt("Kast")}</button>`;
  else if (S.fase === "kast") k = kanEnTerning(S.oppe) ? `<button class="stor" data-gjor="kast1">${tt("Kast 1 terning")}</button><button class="stor" data-gjor="kast2">${tt("Kast 2 terninger")}</button>` : `<button class="stor" data-gjor="kast2">${tt("Kast terningene")}</button>`;
  else k = `<button class="stor" data-gjor="legg"${S.valgt && (p.hjelp === "ingen" || vs === S.sum) ? "" : " disabled"}>${p.hjelp === "ingen" || !S.valgt ? tt("Legg ned") : vs === S.sum ? tt("Legg ned {0}", brikker(S.valgt).join(" + ")) : S.valgt & (S.valgt - 1) ? `${brikker(S.valgt).join(" + ")} = ${vs}` : vs}</button>`;
  if ($("handling").innerHTML !== k) { const hadde = $("handling").contains(document.activeElement); $("handling").innerHTML = k; if (hadde) $("handling").querySelector("button:not(:disabled)")?.focus({ preventScroll: true }); }
  $("tips").hidden = !(velg && mye);
}
// Er dette siste tur i spillet? (Ved likt på topp kommer det en ekstrarunde til.)
function sisteTur() { return S.pos === S.rekke.length - 1 && (S.ekstra || S.runde === S.runder - 1) && (vinnere().length === 1 || S.ekstra === 3); }

function velgBrikke(n) {
  if (!S || S.fase !== "velg" || naa().maskin || $("spill").hidden) return; const b = $("rekke").children[n - 1], m = bit(n), p = naa();
  const nei = f => { lyd.nei(); b.classList.remove("nei"); void b.offsetWidth; b.classList.add("nei"); if (f) si(f); };
  if (!(S.oppe & m)) return nei();
  if (!(S.valgt & m)) {
    if (p.hjelp === "mye" && !trekk(S.oppe, S.sum).some(x => (x & (S.valgt | m)) === (S.valgt | m))) return nei(() => tt("{0} passer ikke nå. Prøv en brikke som lyser.", n));
    if (p.hjelp === "litt" && sumAv(S.valgt | m) > S.sum) { const blir = sumAv(S.valgt | m), sum = S.sum; return nei(() => tt("Det blir {0}. Du skal ha {1}.", blir, sum)); }
  }
  S.valgt ^= m; lyd.velg(n);
  const vs = sumAv(S.valgt), valgt = S.valgt, sum = S.sum;
  oppdater(p.hjelp === "ingen" ? null : () => !valgt ? tt("Legg ned brikker som til sammen blir {0}.", sum) : vs === sum ? tt("{0}. Det stemmer!", (valgt & (valgt - 1) ? brikker(valgt).join(" + ") + " = " : "") + sum) : tt("Du har {0} og mangler {1}.", vs, sum - vs));
}
$("rekke").addEventListener("click", ev => { const b = ev.target.closest(".bk"); if (b) velgBrikke(+b.dataset.n); });
$("handling").addEventListener("click", ev => {
  const g = ev.target.closest("[data-gjor]")?.dataset.gjor; if (!g) return;
  if (g === "neste") neste();
  else if (g === "hopp") { hopp = true; ventere.slice().forEach(f => f()); }
  else if (g === "legg" && S.fase === "velg") { if (sumAv(S.valgt) === S.sum) leggNed(S.valgt); else { lyd.nei(); S.valgt = 0; oppdater(() => tt("Det stemmer ikke. Prøv igjen.")); } }
  else if (S.fase === "kast" && !naa().maskin) kast(g === "kast1" ? 1 : 2);
});
$("tips").onclick = () => { if (S.fase !== "velg") return; S.valgt = 0; S.tips = velgTrekk(S.oppe, S.sum, 2); const m = S.tips; oppdater(() => tt("Tips: ta {0}.", brikker(m).join(tt(" og ")))); };
addEventListener("keydown", ev => {
  if ($("spill").hidden || document.querySelector("dialog[open]") || ev.ctrlKey || ev.metaKey || ev.altKey) return;
  if (/^[1-9]$/.test(ev.key)) velgBrikke(+ev.key);
  else if (ev.key === "Enter" && !(document.activeElement?.closest?.("button:not(.bk)"))) { ev.preventDefault(); $("handling").querySelector("button:not(:disabled)")?.click(); }
});
let avbrytT;
$("avbryt").onclick = () => { const b = $("avbryt"); if (b.dataset.sikker) { slaAvBekreft(); tilOppsett(); return; } b.dataset.sikker = 1; visAvbryt(); avbrytT = setTimeout(slaAvBekreft, 3500); };
function slaAvBekreft() { clearTimeout(avbrytT); delete $("avbryt").dataset.sikker; visAvbryt(); }
function visAvbryt() { $("avbryt").textContent = $("avbryt").dataset.sikker ? tt("Trykk igjen for å avslutte") : tt("Avslutt spillet"); }
function tilOppsett() { okt++; FX.stopp(); $("spill").hidden = $("slutt").hidden = true; $("oppsett").hidden = false; visOppsett(); scrollTo(0, 0); }

/* ---------- HISTORIER ---------- */
// Den første historien kommer etter tre ferdige spill. Siden trekkes det 4 til 8 spill mellom hver, nytt tall hver gang.
// Stenger et menneske hele boksen, kommer det alltid en historie, og helst en ny.
const historier = () => SPRAK === "sv" ? HISTORIER_SV : HISTORIER; // samme id-er på begge språk
const funnet = () => historier().filter(h => L.funnet.includes(h.id));
function trekkHistorie(stengte) {
  L.igjen--; if (!stengte && L.igjen > 0) return null;
  L.igjen = 4 + Math.floor(Math.random() * 5);
  const nye = HISTORIER.filter(h => !L.funnet.includes(h.id)), h = tilf(nye.length ? nye : HISTORIER.filter(x => x.id !== L.funnet.at(-1)));
  L.funnet = [...L.funnet.filter(id => id !== h.id), h.id]; return h.id; // den siste står sist, så den ikke kommer to ganger på rad
}
const ut = (tekst, adresse) => adresse ? `<a href="${adresse}" target="_blank" rel="noopener">${tekst}</a>` : tekst;
function visBilde(b) {
  const av = /^Illustra/.test(b.av) ? b.av : t("Bilde: ") + ut(b.av, b.kilde);
  return `<figure class="foto"><img src="bilder/${b.fil}" width="${b.b}" height="${b.h}" alt="${b.alt}" loading="lazy" onerror="this.parentNode.hidden=true"><figcaption>${b.alt}. ${av}${b.lisens ? ", " + ut(b.lisens, b.lisenslenke) : ""}.</figcaption></figure>`;
}
function visHistorie(h) {
  const kilder = [{ navn: h.k, lenke: h.u }, ...(h.kilder || [])].map(k => ut(k.navn, k.lenke));
  return `<span class="merke">${h.slag}</span><h3>${h.t}</h3>${h.bilde ? visBilde(h.bilde) : ""}<p>${h.x}</p>` +
    (h.lang ? `<details class="mer"><summary><span class="aapne">${t("Les mer")}</span><span class="lukke">${t("Vis mindre")}</span></summary>${h.lang.map(a => `<p>${a}</p>`).join("")}</details>` : "") +
    `<p class="kilde">${kilder.length > 1 ? t("Kilder") : t("Kilde")}: ${kilder.join(", ")}</p>`;
}
function visSamling() {
  const f = funnet().sort((a, b) => L.funnet.indexOf(b.id) - L.funnet.indexOf(a.id)); // den nyeste øverst
  $("samling").innerHTML = `<p><b>${t("{0} av {1} historier funnet", f.length, HISTORIER.length)}</b></p>` + f.map(h => `<article class="hist">${visHistorie(h)}</article>`).join("");
}

/* ---------- RESULTAT OG STATISTIKK ---------- */
const liste = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + t(" og ") + a.at(-1);
function ferdig(v) {
  S.fase = "ferdig"; okt++; hopp = false; const alene = S.spillere.length === 1; let nytt = null;
  for (const p of S.spillere.filter(q => q.lagres)) {
    let q = finnProfil(p.navn); if (!q) L.profiler.push(q = { navn: p.navn, spill: 0, seire: 0, runder: 0, sum: 0, stengt: 0, beste: null, alene: {} });
    L.profiler.splice(L.profiler.indexOf(q), 1); L.profiler.unshift(q); // sist brukte navn først
    const alle = [...p.poeng, ...p.ekstra], s = sumPoeng(p); q.hjelp = p.hjelp; if (p.sprak) q.sprak = p.sprak; q.spill++; q.runder += alle.length; q.sum += alle.reduce((a, b) => a + b, 0); q.stengt += p.stengt; q.beste = Math.min(q.beste ?? 99, ...alle);
    if (!alene && v.includes(p)) q.seire++;
    if (alene) { const r = q.alene[S.runder]; if (r == null || s < r) { if (r != null) nytt = () => t("Ny rekord! Den gamle var {0}.", r); else nytt = () => t("Din første rekord med så mange runder."); q.alene[S.runder] = s; } else nytt = () => t("Rekorden din er {0}.", r); }
  }
  const historie = trekkHistorie(S.spillere.some(p => !p.maskin && p.stengt)); lagre();
  S.slutt = { v, alene, nytt, historie };
  visSlutt(); $("spill").hidden = true; $("slutt").hidden = false; scrollTo(0, 0); $("igjen").focus({ preventScroll: true }); lyd.seier(); if (L.anim) { FX.regn(TEMAER[L.tema].feirbiter, 150); flyr(); }
}
// Resultatet tegnes for seg, så det kan skrives om igjen når språket byttes
function visSlutt() {
  const { v, alene, nytt, historie } = S.slutt;
  const rang = S.spillere.slice().sort((a, b) => sumPoeng(a) - sumPoeng(b) || v.includes(b) - v.includes(a)), kol = Array.from({ length: S.runder }, (_, i) => i), eks = Array.from({ length: S.ekstra }, (_, i) => i);
  $("slutt").innerHTML = `<div class="panel vinner">${v.map(p => fjes(p.i, p.maskin)).join("")}<h2>${alene ? t("{0} poeng", sumPoeng(v[0])) : t("{0} vant!", e(liste(v.map(navnet))))}</h2><p>${alene ? e(nytt ? nytt() : t("Skriv navn neste gang, så husker spillet rekorden din.")) : v.length > 1 ? t("Helt likt. Dere deler seieren!") : S.ekstra ? t("Avgjort i ekstrarunde.") : t("{0} poeng. Lavest vinner.", sumPoeng(v[0]))}</p>${historie ? `<button class="tilhist" id="tilHist">${t("📖 En historie til deg")}</button>` : ""}</div>
    <div class="panel"><div class="rull"><table><thead><tr><th>${t("Spiller")}</th>${S.runder > 1 ? kol.map(i => `<th>R${i + 1}</th>`).join("") : ""}<th>${t("Sum")}</th>${eks.map(i => `<th>${t("Ekstra {0}", i + 1)}</th>`).join("")}</tr></thead><tbody>${rang.map(p => `<tr><td>${e(navnet(p))}</td>${S.runder > 1 ? kol.map(i => `<td>${p.poeng[i]}</td>`).join("") : ""}<td class="sum">${sumPoeng(p)}</td>${eks.map(i => `<td>${p.ekstra[i] ?? ""}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div>
    <div class="toknapper"><button class="stor" id="igjen">${t("Spill igjen")}<small>${alene ? t("Samme spiller") : t("Samme spillere")}, ${L.boks === "overrask" ? t("nytt tema") : t("samme boks")}</small></button><button class="stor to" id="endre">${t("Endre innstillinger")}<small>${t("Spillere, boks og runder")}</small></button></div>${historie ? `<article class="panel hist" id="historien" tabindex="-1">${visHistorie(historier().find(h => h.id === historie))}<p class="kilde">${t("Du finner den igjen under «?», i fanen «Historier».")}</p></article>` : ""}`;
  $("igjen").onclick = () => { $("igjen").blur(); nyttSpill(S.spillere); }; $("endre").onclick = tilOppsett;
  if (historie) $("tilHist").onclick = () => { $("historien").scrollIntoView({ behavior: L.anim ? "smooth" : "auto" }); $("historien").focus({ preventScroll: true }); };
}
function visStat() {
  const n = x => x == null ? "–" : x;
  $("statInnhold").innerHTML = L.profiler.length ? `<div class="rull"><table><thead><tr><th>${t("Navn")}</th><th>${t("Spill")}</th><th>${t("Seire")}</th><th>${t("Snitt")}</th><th>${t("Beste runde")}</th><th>${t("Stengt")}</th></tr></thead><tbody>${L.profiler.map(q => `<tr><td>${e(q.navn)}</td><td>${q.spill}</td><td>${q.seire}</td><td>${(q.sum / q.runder).toFixed(1).replace(".", ",")}</td><td>${n(q.beste)}</td><td>${q.stengt}</td></tr>`).join("")}</tbody></table></div>
    <h3 style="margin:18px 0 4px">${t("Rekord alene")}</h3><div class="rull"><table><thead><tr><th>${t("Navn")}</th><th>${t("1 runde")}</th><th>${t("3 runder")}</th><th>${t("5 runder")}</th><th></th></tr></thead><tbody>${L.profiler.map((q, i) => `<tr><td>${e(q.navn)}</td>${[1, 3, 5].map(r => `<td>${n(q.alene[r])}</td>`).join("")}<td><button class="slett" data-slett="${i}" aria-label="${t("Slett")} ${e(q.navn)}">${t("Slett")}</button></td></tr>`).join("")}</tbody></table></div><p class="liten">${t("Snitt er poeng per runde, og lavere er bedre. Alt ligger bare på denne enheten.")}</p>`
    : `<p>${t("Ingen har spilt ferdig ennå. Skriv et navn før dere starter, så dukker statistikken opp her.")}</p>`;
}
$("statInnhold").addEventListener("click", ev => {
  const b = ev.target.closest("[data-slett]"); if (!b) return;
  if (!b.classList.contains("sikker")) { b.classList.add("sikker"); b.textContent = t("Sikker?"); setTimeout(() => { b.classList.remove("sikker"); b.textContent = t("Slett"); }, 3500); return; }
  const [q] = L.profiler.splice(+b.dataset.slett, 1); L.plasser.forEach(p => { if (likt(p.navn, q.navn)) p.navn = ""; }); lagre(); visStat(); if (!$("oppsett").hidden) visOppsett();
});
$("statKnapp").onclick = () => { visStat(); $("stat").showModal(); };

/* ---------- HJELP ---------- */
document.querySelector(".faner").addEventListener("click", ev => {
  const b = ev.target.closest("[data-f]"); if (!b) return;
  document.querySelectorAll(".faner button").forEach(k => k.setAttribute("aria-selected", k === b)); document.querySelectorAll(".fane").forEach(p => { p.hidden = p.dataset.p !== b.dataset.f; p.scrollTop = 0; });
});
$("hjelpKnapp").onclick = () => { visSamling(); $("hjelp").showModal(); };
document.querySelectorAll("[data-lukk]").forEach(b => { b.onclick = () => b.closest("dialog").close(); });
["hjelp", "stat"].forEach(i => $(i).addEventListener("click", ev => { if (ev.target === $(i)) $(i).close(); }));

// ---------- TILBAKEMELDING ----------
// ---------- Tommel opp ----------
// Bare programnavnet sendes. Nettleseren husker at tommelen er gitt, og et nytt trykk tar den tilbake.
const TOMMEL_ADRESSE = "https://tilbakemelding.enurr.workers.dev/tommel", TOMMEL_NOKKEL = "stengboksen-tommel";
let tommelGitt = false, tommelSender = false;
try { tommelGitt = localStorage.getItem(TOMMEL_NOKKEL) === "1"; } catch (e) {}
function visTommel(tekst) {
  const knapp = document.getElementById("tommel"), felt = document.getElementById("tommelSvar");
  if (knapp) knapp.setAttribute("aria-pressed", tommelGitt);
  if (felt) felt.textContent = tekst;
}
async function giTommel() {
  if (tommelSender) return;
  tommelSender = true;
  try {
    const svar = await fetch(TOMMEL_ADRESSE, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ program: "stengboksen", angre: tommelGitt }) });
    const d = await svar.json().catch(() => ({}));
    if (!svar.ok || !d.ok) throw new Error(SPRAK === "no" && d.feil || t("Tommelen kom ikke fram."));
    tommelGitt = !tommelGitt;
    try { if (tommelGitt) localStorage.setItem(TOMMEL_NOKKEL, "1"); else localStorage.removeItem(TOMMEL_NOKKEL); } catch (e) {}
    visTommel(t(tommelGitt ? "Takk for tommelen!" : "Tommelen er tatt tilbake."));
  } catch (e) {
    visTommel(e instanceof TypeError ? t("Fikk ikke kontakt. Sjekk nettet og prøv igjen.") : e.message);
  } finally { tommelSender = false; }
}
document.addEventListener("click", e => { if (e.target.closest("#tommel")) giTommel(); });
visTommel("");

const TB_ADRESSE = "https://tilbakemelding.enurr.workers.dev/send";
function aapneTilbake() {
  $("tbSkjema").hidden = false; $("tbTakk").hidden = true; $("tbSend").hidden = false;
  $("tbAvbryt").textContent = t("Avbryt"); $("tbStatus").textContent = ""; $("tbStatus").className = "";
  $("tbSend").disabled = false; $("tbVindu").showModal(); $("tbTekst").focus();
}
$("tbKnapp").onclick = () => { $("hjelp").close(); aapneTilbake(); };
$("tbLukk").onclick = $("tbAvbryt").onclick = () => $("tbVindu").close();
$("tbTekst").oninput = () => { $("tbTeller").textContent = t("{0} av 4000 tegn", $("tbTekst").value.length); };
$("tbSend").onclick = async () => {
  const st = $("tbStatus"), tekst = $("tbTekst").value.trim(), epost = $("tbEpost").value.trim();
  st.className = "feil";
  if (tekst.length < 5) { st.textContent = t("Skriv litt mer før du sender."); $("tbTekst").focus(); return; }
  if (epost && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(epost)) { st.textContent = t("E-postadressen ser ikke riktig ut. Rett den, eller la feltet stå tomt."); return; }
  st.className = ""; st.textContent = t("Sender …"); $("tbSend").disabled = true;
  const type = (document.querySelector('input[name="tbType"]:checked') || {}).value || "annet";
  try {
    const svar = await fetch(TB_ADRESSE, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ program: "Steng boksen", versjon: VERSJON, type, tekst: tekst + (SPRAK === "sv" ? "\n\n(Skrevet i den svenske utgaven)" : ""), epost,
                             nettleser: navigator.userAgent.slice(0, 200), nettside: $("tbFelle").value }) });
    const d = await svar.json().catch(() => ({}));
    if (!svar.ok || !d.ok) throw new Error(SPRAK === "no" && d.feil || t("Meldingen kom ikke fram."));
    $("tbTekst").value = ""; $("tbEpost").value = ""; $("tbTekst").oninput();
    $("tbSkjema").hidden = true; $("tbTakk").hidden = false; $("tbSend").hidden = true; $("tbAvbryt").textContent = t("Lukk");
  } catch (e) {
    st.className = "feil";
    st.textContent = (e instanceof TypeError ? t("Fikk ikke kontakt. Sjekk nettet og prøv igjen.") : e.message) + t(" Teksten din er tatt vare på.");
  } finally { $("tbSend").disabled = false; }
};
$("tbVindu").addEventListener("click", e => { if (e.target === $("tbVindu")) $("tbVindu").close(); });

/* ---------- SPRÅK: flaggene øverst ---------- */
function visAlt() {
  fastTekst(); $("sig").textContent = t("Et Enur-spill · versjon {0}", VERSJON);
  document.querySelector("a.flere").href = "https://verksted.enurr.workers.dev/" + (SPRAK === "sv" ? "#sv" : "");
  $("sprakvalg").innerHTML = SPRAKENE.map(([l, ord]) => `<button data-sprak="${l}" lang="${l}" aria-pressed="${SPRAK === l}" aria-label="${ord}" title="${ord}">${flagg(l)}<span>${ord}</span></button>`).join("");
  $("tbTekst").oninput(); visTommel(""); visOppsett(); visSamling();
  if ($("stat").open) visStat();
  if (!$("slutt").hidden) visSlutt();
  if (!$("spill").hidden) {
    if (!S.kast.length) tegnBord(); else [...$("bord").children].forEach((k, i) => k.setAttribute("aria-label", tt("Terning: {0}", S.kast[i])));
    const lokk = $("boks").querySelector(".lokk b"); if (lokk) lokk.textContent = tt("Stengt!");
    oppdater(S.melding);
  }
}
$("sprakvalg").onclick = ev => {
  const b = ev.target.closest("button"); if (!b) return;
  settSprak(b.dataset.sprak); visAlt(); $("sprakvalg").querySelector(`[data-sprak="${SPRAK}"]`).focus();
};
addEventListener("hashchange", () => { if (sprakFraAdressen()) visAlt(); });

settTema(); visAlt();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => { });
