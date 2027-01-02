// Tester språkvalget i en nettleser, på PC og mobil: node verktoy/sprak-test.js [mappe for skjermbilder]   (trenger Playwright)
const http = require("http"), fs = require("fs"), path = require("path"), assert = require("assert"), { chromium } = require("playwright");
const rot = path.join(__dirname, ".."), bilder = process.argv[2];
const type = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2" };
// Setter inn avsnittet om besøkstelling slik det blir når spillet legges ut
const telling = fs.readFileSync(rot + "/.github/workflows/del-cloudflare.yml", "utf8").match(/hjelp='(.*)'/)[1];
const tjener = http.createServer((q, s) => {
  const f = path.join(rot, q.url.split("?")[0] === "/" ? "index.html" : q.url.split("?")[0]);
  if (!f.startsWith(rot) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); }
  let d = fs.readFileSync(f); if (f.endsWith("index.html")) d = d.toString().replace("<!-- telling-hjelp -->", telling);
  s.writeHead(200, { "Content-Type": type[path.extname(f)] || "text/plain" }); s.end(d);
});
let n = 0; const ok = (b, t) => { assert(b, t); n++; console.log("ok  " + t); };
const NORSK = /[æøÆØ]|\b(ikke|og|jeg|spillet|brikker|brikkene|maskinen|historiene|hvor|hvem|deg|boksen|terning|terningene|runder|runde|poeng|noen|legg|stengt|lukk)\b/i;
(async () => {
  await new Promise(r => tjener.listen(0, r)); const adr = `http://localhost:${tjener.address().port}/`, nett = await chromium.launch();
  await Promise.all([["pc", 1280, 800], ["mobil", 390, 780], ["liten", 320, 568], ["liggende", 800, 390]].map(async ([navn, b, h]) => {   // alle størrelsene samtidig
    const k = await nett.newContext({ viewport: { width: b, height: h }, reducedMotion: "reduce", serviceWorkers: "block" }), s = await k.newPage(), feil = []; s.setDefaultTimeout(15000);
    s.on("pageerror", e => feil.push(e.message));
    const ta = async t => { if (bilder) await s.screenshot({ path: `${bilder}/${navn}-${t}.png` }); };
    // Bare det som er synlig. Selve historiene kontrolleres for seg, for «maskinen» og «har du» er også svensk. Programnavnet og en valgt boks sitt ✓-merke er med.
    const tekst = sted => s.evaluate(v => { const r = document.querySelector(v); return [...r.querySelectorAll(".hist")].reduce((x, h) => x.replace(h.innerText, [...h.querySelectorAll(".kilde,.mer summary,figcaption")].map(e => e.innerText).join(" ")), r.innerText) + " " + [...r.querySelectorAll("*")].filter(e => e.checkVisibility()).map(e => ["aria-label", "title", "placeholder", "alt"].map(a => e.getAttribute(a) || "").join(" ") + getComputedStyle(e, "::after").content).join(" "); }, sted);
    const sjekk = async (hva, sted = "body") => { const x = (await tekst(sted)).replace(/Steng boksen|Encyclopædia|Hising\S*/g, "").match(NORSK); assert(!x, `${navn}, ${hva}: norsk tekst på svensk side, «${x && x.input.slice(Math.max(0, x.index - 40), x.index + 40)}»`); };
    const bredde = async hva => { const ut = await s.evaluate(() => [...document.querySelectorAll(".topp>*,#oppsett button,#handling button,#spill .mini,#avbryt,#slutt button,dialog[open] button")].filter(e => e.checkVisibility() && !e.closest(".faner") && (e.getBoundingClientRect().right > innerWidth + 1 || e.getBoundingClientRect().left < -1 || e.scrollWidth > e.clientWidth + 2)).map(e => e.id || e.textContent.trim().slice(0, 30))); assert(!ut.length, `${navn}, ${hva}: for lite plass til ${ut}`); assert(await s.evaluate(() => document.documentElement.scrollWidth <= innerWidth), navn + ", " + hva + ": siden kan dras sidelengs"); };
    const topp = l => s.click(`#sprakvalg [data-sprak=${l}]`), melding = () => s.innerText("#melding");
    await s.goto(adr); ok(await s.evaluate(() => document.documentElement.lang) === "no" && /Hvem spiller/.test(await tekst("body")), navn + ": norsk er standard");
    await bredde("norsk"); await ta("start-no"); await topp("sv"); await sjekk("startsiden"); await bredde("svensk"); await ta("start-sv");
    ok(await s.evaluate(() => { const r = [...document.querySelectorAll(".topp>.rund,.topp>.spr")].map(e => Math.round(e.getBoundingClientRect().top / 12)); return Math.max(...r) - Math.min(...r) <= 1; }), navn + ": knappene øverst står på én linje");
    // Eget språk per spiller vises bare når det er minst to mennesker
    await s.click("[data-antall='3']"); assert(await s.locator("[data-psprak]").count() === 0, "språkvalg uten grunn"); await s.click(".spiller[data-i='1'] [data-type=m]"); assert(await s.locator("[data-psprak]").count() === 4);
    await s.fill("#navn0", "Anna"); await s.fill("#navn1", "Erik"); await topp("no"); await s.click(".spiller[data-i='1'] [data-psprak=sv]"); await bredde("språk per spiller"); await s.locator("#spillere").scrollIntoViewIfNeeded(); await ta("spillere");
    ok(await s.evaluate(() => L.plasser[0].sprak || "") === "" && await s.evaluate(() => L.plasser[1].sprak) === "sv", navn + ": hver spiller kan velge språk");
    // Blandet spill: Anna på norsk, Erik på svensk, maskinen på språket øverst
    await s.evaluate(() => { L.anim = false; L.lyd = false; L.runder = 1; L.boks = "overrask"; L.plasser[0].hjelp = L.plasser[1].hjelp = "mye"; L.plasser[2].mnavn = "Fatima"; lagre(); visOppsett(); }); await s.click("#start");
    ok(/^Temaet ble .*Anna kaster\.$/.test(await melding()) && /Anna sin tur/.test(await s.innerText("#bord")) && await s.innerText("#handling") === "Kast terningene", navn + ": den norske spilleren får norsk"); await bredde("bordet"); await ta("bord-no");
    await topp("sv"); ok(/^Temat blev .*Anna kastar\.$/.test(await melding()), navn + ": uten eget valg følger spilleren språket øverst"); await sjekk("bordet, Anna på svensk"); await topp("no");
    const tur = () => s.evaluate(async () => { const ut = []; while (S.fase !== "stopp") { await kast(2); ut.push($("melding").textContent); if (S.fase === "velg") { const m = velgTrekk(S.oppe, S.sum, 2); brikker(m).forEach(velgBrikke); ut.push($("melding").textContent, $("handling").innerText); leggNed(m); ut.push($("melding").textContent); } } return ut.join("\n"); });
    assert(/Anna får \d+ poeng/.test(await tur())); await s.click("[data-gjor=neste]");
    await sjekk("Eriks tur", "#spill"); ok(await melding() === "Erik kastar." && await s.getAttribute("#spill", "lang") === "sv" && await s.innerText("#avbryt") === "Avsluta spelet" && /Hvem står bak/.test(await s.evaluate(() => $("hjelp").textContent)), navn + ": den svenske spilleren får svensk, resten er norsk"); await ta("bord-sv");
    await s.evaluate(() => kast(2)); await sjekk("Erik velger", "#spill"); await ta("velger-sv"); await s.evaluate(() => $("tips").click()); await sjekk("tips", "#spill"); assert(/^Tips: ta /.test(await melding()));
    await s.evaluate(() => [1, 2, 3, 4, 5, 6, 7, 8, 9].forEach(velgBrikke)); await sjekk("passer ikke", "#spill"); await s.click("#avbryt"); assert(await s.innerText("#avbryt") === "Tryck igen för att avsluta"); await s.evaluate("slaAvBekreft()");
    // Språket øverst byttes midt i turen, uten at stillingen endrer seg
    const stilling = () => s.evaluate(() => JSON.stringify([S.kast, S.sum, S.oppe, S.valgt, S.fase, S.pos])), foer = await stilling(), sa = await melding(); await topp("sv"); await topp("no"); ok(await stilling() === foer && await melding() === sa, navn + ": språket kan byttes midt i en tur");
    await s.evaluate(() => { S.valgt = 0; }); const sv = await tur(); assert(/Erik får \d+ poäng/.test(sv) && !NORSK.test(sv), sv);
    await s.click("[data-gjor=neste]"); ok(/kaster\.$/.test(await melding()) && await s.innerText("#handling") === "Hopp over", navn + ": maskinens tur følger språket øverst"); await topp("sv"); await sjekk("maskinens tur"); await ta("maskin-sv");
    await s.waitForFunction(() => S.fase === "ruller" || S.fase === "velg"); await s.click("[data-gjor=hopp]"); await s.waitForFunction(() => S.fase === "stopp"); await sjekk("maskinen er ferdig"); await s.click("[data-gjor=neste]");
    if (await s.isVisible("#spill")) await s.evaluate(() => { S.pos = 0; ferdig([S.spillere[0]]); }); await sjekk("resultatet"); await bredde("resultatet"); await ta("slutt-sv");
    const tall = () => s.evaluate(() => $("slutt").innerText.match(/\d+/g).join()), t1 = await tall(); await topp("no"); ok(/vant!/.test(await s.innerText("#slutt")) && await tall() === t1, navn + ": resultatet kan byttes til norsk"); await topp("sv");
    ok(await s.evaluate(() => finnProfil("Erik").sprak) === "sv" && !await s.evaluate(() => finnProfil("Anna").sprak), navn + ": språket huskes med navnet");
    await s.click("#endre"); await s.click(".spiller[data-i='1'] [data-psprak=no]"); await s.fill("#navn1", ""); await s.evaluate("visOppsett()"); await s.click(".spiller[data-i='1'] [data-profil=Erik]"); assert(await s.evaluate(() => L.plasser[1].sprak) === "sv"); ok(true, navn + ": valget kommer tilbake med navnet");
    // Alle boksene, alle utrop, alle måtene en tur og et spill kan ende på
    for (const boks of await s.evaluate(() => Object.keys(TEMAER))) {
      await s.evaluate(b => { L.boks = b; L.tema = b; lagre(); settTema(); tilOppsett(); }, boks); await sjekk("startsiden, " + boks); assert(/Vald/.test(await tekst("#temaer")));
      await s.evaluate(() => { nyttSpill([{ i: 0, navn: "", maskin: false, lagres: false, sprak: "", hjelp: "mye" }, { i: 1, navn: "Kari", maskin: true, hjelp: "ingen", sprak: "" }]); S.oppe = 1; S.fase = "velg"; S.kast = [1]; S.sum = 1; leggNed(1); });
      await s.waitForSelector(".lokk"); await sjekk("stengt, " + boks); assert(/Spelare 1 får 0 poäng/.test(await melding())); if (boks === "pirat" || boks === "treboks") await ta("stengt-" + boks);
      await s.evaluate(() => { S.replikk = tilf(REPLIKK.bra); oppdater(); }); await sjekk("replikk");
    }
    for (const [antall, uavgjort, ekstra, stengt] of [[1, 0, 0, 0], [1, 0, 0, 1], [2, 1, 3, 0], [3, 0, 2, 1], [4, 0, 0, 0]]) {
      await s.evaluate(([n, u, x, st]) => { L.runder = 3; nyttSpill(Array.from({ length: n }, (_, i) => ({ i, navn: i ? MASKINNAVN[i] : "Anna", maskin: i > 0, lagres: !i, sprak: "", hjelp: "litt" }))); S.ekstra = x; S.spillere.forEach((p, i) => { p.poeng = [9, 8, u ? 7 : 7 + i]; p.ekstra = Array(x).fill(5); p.stengt = st; }); ferdig(u ? S.spillere : [S.spillere[0]]); }, [antall, uavgjort, ekstra, stengt]);
      await sjekk("resultat " + antall); await bredde("resultat " + antall); if (antall === 4) await ta("slutt4-sv");
    }
    ok(true, navn + ": alle bokser og alle slutter er svenske");
    await s.evaluate(() => { nyttSpill([{ i: 0, navn: "Anna", maskin: false, lagres: false, sprak: "", hjelp: "litt" }]); S.fase = "velg"; S.kast = [1, 2]; S.sum = 3; oppdater(); velgBrikke(9); }); await sjekk("for mye"); await s.evaluate(() => velgBrikke(1)); await sjekk("mangler"); await s.evaluate(() => { S.oppe = 63; S.fase = "kast"; S.kast = []; tegnBord(); oppdater(); }); await sjekk("én eller to terninger"); await bredde("én eller to terninger"); await ta("toknapper-sv");
    await s.evaluate(() => { naa().hjelp = "ingen"; S.fase = "velg"; S.sum = 3; S.valgt = 1; oppdater(); document.querySelector("[data-gjor=legg]").click(); }); await sjekk("stemmer ikke"); await s.evaluate("tilOppsett()");
    await s.evaluate(() => { const [a, b] = L.plasser; L.antall = 2; a.navn = b.navn = "Anna"; b.maskin = false; visOppsett(); $("start").click(); }); await sjekk("samme navn"); assert(/samma namn/.test(await s.innerText("#oppFeil")));
    // Historiene, statistikken og hjelpen
    for (const id of await s.evaluate(() => HISTORIER.map(x => x.id))) { const [a, b] = await s.evaluate(i => [HISTORIER, HISTORIER_SV].map(l => visHistorie(l.find(h => h.id === i))), id); assert(a !== b && !/\b(ikke|og|jeg|Kilde|Kilder|Bilde):?\b/.test(b.replace(/<[^>]*>/g, " ")), "historie " + id); }
    await s.click("#statKnapp"); await sjekk("statistikk"); await bredde("statistikk"); await ta("stat-sv"); await s.locator(".slett").first().click(); await sjekk("sikker?"); await s.evaluate(() => { L.profiler = []; visStat(); }); await sjekk("tom statistikk"); await s.click("#stat [data-lukk]");
    await s.evaluate(() => { L.funnet = HISTORIER.slice(0, 3).map(h => h.id); }); await s.click("#hjelpKnapp");
    for (const f of await s.evaluate(() => [...document.querySelectorAll(".faner [data-f]")].map(b => b.dataset.f))) { await s.click(`.faner [data-f=${f}]`); await sjekk("hjelpen, " + f); if (navn === "mobil") await ta("fane-" + f); }
    ok(await s.evaluate(() => document.querySelector("a.flere").href.endsWith("#sv") && /version \d+\.\d+/.test($("sig").textContent)), navn + ": hjelpen er svensk");
    const svar = (status, body) => r => r.fulfill({ status: r.request().method() === "POST" ? status : 200, contentType: "application/json", headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, body }), sendt = [];
    await s.route("**/tommel", svar(200, '{"ok":true}')); await s.click("#tommel"); await s.waitForFunction(() => $("tommelSvar").textContent); await sjekk("tommel opp");
    await s.click("#tbKnapp"); await sjekk("tilbakemelding"); await s.fill("#tbTekst", "a"); await s.click("#tbSend"); await sjekk("tilbakemelding, feil"); await ta("tb-sv");
    await s.route("**/send", r => { if (r.request().method() === "POST") sendt.push(r.request().postDataJSON()); svar(500, '{"feil":"Ikke nå"}')(r); });
    await s.fill("#tbTekst", "Hej, det här är ett prov."); await s.click("#tbSend"); await s.waitForSelector("#tbStatus.feil"); await sjekk("tilbakemelding, svar"); await s.click("#tbLukk");
    ok(sendt.length && sendt[0].program === "Steng boksen" && /svenske utgaven/.test(sendt[0].tekst), navn + ": meldingen sier at den kommer fra den svenske utgaven");
    await s.goto(adr + "?igjen"); ok(await s.evaluate(() => SPRAK) === "sv", navn + ": språket huskes"); await s.goto(adr + "?x#no"); ok(await s.evaluate(() => SPRAK + location.hash) === "no", navn + ": #no i adressen gir norsk"); await s.goto(adr + "?y#sv"); await sjekk("åpnet med #sv");
    // Alt som kan vises tilfeldig, og om ordlisten har tekst som ikke finnes i spillet lenger
    await s.evaluate(() => { for (const x of [...Object.values(REPLIKK).flat(), ...MASKINNAVN, ...Object.values(TEMAER).flatMap(x => [x.navn, x.om, x.stengt, ...x.ned, ...x.stopp])]) t(x); });
    const uten = await s.evaluate(() => [...mangler]); assert(!uten.length, "mangler svensk: " + uten.join(" / ")); ok(true, navn + ": ingen tekst mangler svensk");
    const kilde = ["index.html", "spill.js", "temaer.js", "logikk.js"].map(f => fs.readFileSync(rot + "/" + f, "utf8")).join("") + telling;
    const ubrukt = (await s.evaluate(() => Object.keys(SV))).filter(x => !kilde.includes(x)); assert.deepEqual(ubrukt, [], "svensk uten norsk i spillet");
    assert.deepEqual(feil, []); ok(true, navn + ": ingen feil på siden"); await k.close();
  }));
  await nett.close(); tjener.close(); console.log(n + " kontroller. Alt i orden.");
})().catch(e => { console.error("FEIL: " + e.message); process.exit(1); });
