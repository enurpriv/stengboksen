// REGLENE OG MASKINENS HJERNE. Ingen tegning her, bare tall.
// Brikkene som står oppe, lagres som ett tall der hver brikke er én bryter (bit): brikke 1 = 1, brikke 2 = 2, brikke 3 = 4 osv.
"use strict";
const ALLE = 511; // alle ni brikkene oppe

const bit = n => 1 << (n - 1);
const brikker = m => { const ut = []; for (let n = 1; n <= 9; n++) if (m & bit(n)) ut.push(n); return ut; };
const sumAv = m => brikker(m).reduce((a, b) => a + b, 0);

// KOMBI[8] = alle måter å få 8 på: 8, 1+7, 2+6, 3+5, 1+2+5, 1+3+4
const KOMBI = Array.from({ length: 13 }, () => []);
for (let m = 1; m <= ALLE; m++) { const s = sumAv(m); if (s <= 12) KOMBI[s].push(m); }

const trekk = (oppe, sum) => KOMBI[sum].filter(m => (m & ~oppe) === 0);
// Én terning er lov når 7, 8 og 9 ligger nede
const kanEnTerning = oppe => (oppe & (bit(7) | bit(8) | bit(9))) === 0;

// Helt tilfeldig terning fra nettleserens egen tilfeldighetskilde. 252 er delelig på 6, så alle sider er like sannsynlige.
function terning() {
  const a = new Uint8Array(1);
  do crypto.getRandomValues(a); while (a[0] >= 252);
  return a[0] % 6 + 1;
}

// VENT[oppe] = poengene man i snitt ender med fra denne stillingen når man alltid velger best.
// Regnes fra færrest til flest brikker, så svarene lenger framme alltid er klare.
const VENT = new Float64Array(ALLE + 1), VENT1 = new Float64Array(ALLE + 1), VENT2 = new Float64Array(ALLE + 1);
const etter = (oppe, sum) => { // beste resultat etter at terningene viser «sum»
  let best = Infinity;
  for (const m of trekk(oppe, sum)) best = Math.min(best, VENT[oppe & ~m]);
  return best === Infinity ? sumAv(oppe) : best;
};
for (let oppe = 1; oppe <= ALLE; oppe++) {
  let to = 0, en = 0;
  for (let s = 2; s <= 12; s++) to += (6 - Math.abs(7 - s)) / 36 * etter(oppe, s);
  for (let s = 1; s <= 6; s++) en += etter(oppe, s) / 6;
  VENT2[oppe] = to; VENT1[oppe] = kanEnTerning(oppe) ? en : Infinity;
  VENT[oppe] = Math.min(to, VENT1[oppe]);
}

const NIVA = ["Lett", "Middels", "Vrien"];
const tilf = a => a[Math.floor(Math.random() * a.length)];

// Hvor mange terninger maskinen kaster
function velgAntall(oppe, niva) {
  if (!kanEnTerning(oppe)) return 2;
  if (niva === 0) return tilf([1, 2]);
  if (niva === 1) return sumAv(oppe) <= 6 ? 1 : 2;
  return VENT1[oppe] <= VENT2[oppe] ? 1 : 2;
}
// Hvilke brikker maskinen legger ned. Lett: hva som helst. Middels: annenhver gang
// omtrent færrest og høyest mulig, ellers hva som helst. Vrien: det som er best i snitt.
function velgTrekk(oppe, sum, niva) {
  const t = trekk(oppe, sum);
  if (!t.length) return 0;
  if (niva === 0 || (niva === 1 && Math.random() < .5)) return tilf(t);
  if (niva === 1) return t.slice().sort((a, b) => brikker(a).length - brikker(b).length || b - a)[0];
  return t.reduce((a, b) => VENT[oppe & ~b] < VENT[oppe & ~a] ? b : a);
}
