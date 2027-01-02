# Steng boksen

**Adresse:** https://enurpriv.github.io/stengboksen/
**Delekopi (uten spor av GitHub):** https://stengboksen.enurr.workers.dev (oppdateres av seg selv når en ny versjon flettes)
**Versjon:** 2.0

## Hva programmet gjør
Terningspillet «Shut the box» på norsk. Kast to terninger og legg ned brikker fra 1 til 9 som til sammen blir summen. Når ingen brikker passer, er de som står igjen, poengene dine. Lavest sum vinner.

- **1 til 4 spillere** på samme skjerm, i en valgfri blanding av mennesker og maskiner. Alene spiller du mot din egen rekord.
- **Navn og kallenavn** huskes, kan brukes igjen og får egen statistikk. Maskinen finner på sine egne navn.
- **Hjelp per spiller:** mye (prikker, brikker som lyser, tips), litt eller ingen, så små og store kan spille sammen.
- **Maskinen har tre nivåer:** Lett, Middels og Vrien. Vrien har regnet ut alle stillinger og velger det som er best i snitt. Terningene er like tilfeldige for alle.
- **1, 3 eller 5 runder.** Alle får like mange turer. Ekstrarunde ved likt på topp.
- **Som rundt et bord:** de andre spillerne har hver sin lille boks med brukte brikker i grått. Neste spiller glir inn i midten når turen skifter.
- **Ni bokser:** ren treboks, pirater, romferd, jungel, monstre, godteri, trollskogen, dinosaurer og spillehall. «Overrask meg» er valgt fra start og trekker nytt tema for hvert spill. Animasjoner og lyd kan slås av.
- **Historier:** 20 korte, sanne historier om terninger og tilfeldigheter, alle med bilde, kilder og «Les mer». De kommer som en overraskelse etter et spill: først etter tre spill, så med 4 til 8 tilfeldige spill mellom, og alltid når en spiller stenger hele boksen. De samles under «?».
- **Norsk og svensk:** flaggene øverst bytter språk, også midt i et spill, og valget huskes. Er det minst to mennesker med, kan hver av dem ha sitt eget språk, og da står alt ved bordet på språket til den som har turen. Adressen med `#sv` eller `#no` bakerst åpner rett på språket.
- **Hjelp:** gul «?» øverst til høyre, med statistikk, tips, personvern og 💬 Gi tilbakemelding.

## Filer
| Fil | Hva den er |
| --- | --- |
| `index.html` | Siden, hjelpen, fargene og utseendet |
| `logikk.js` | Reglene, terningene og maskinens hjerne |
| `temaer.js` | Tegningene, figurene, ordene og lydvalgene i hvert tema, og maskinens navn |
| `spill.js` | Spillets gang, tegning, lyd, statistikk og tilbakemelding |
| `sprak.js` | Den svenske teksten og språkvalget. Ny norsk tekst må også inn her |
| `verktoy/sprak-test.js`, `verktoy/enfil.py` | Prøver begge språk i en nettleser, og samler spillet i én fil til den private prøvesiden |
| `historier.js`, `historier-sv.js`, `bilder/` | Historiene. Lages i historiebanken (repoet `historier`), rettes ikke her |
| `tall.woff2`, `tekst.woff2` | Skrifttypene Lilita One og Nunito, se `skrifttyper-lisens.txt` |
| `manifest.json`, `sw.js`, ikonene | Gjør at spillet kan installeres som app og virker uten nett |
| `.github/workflows/del-cloudflare.yml` | Lager en ren delekopi og legger den ut på Cloudflare når spillet endres |

## Lagring og besøkstelling
Navn, statistikk, valg og funne historier ligger bare i nettleseren på enheten. Bare delekopien teller besøk (Cloudflare Web Analytics), og hjelpen der sier fra om det.

## Status
Versjon 2.0 (2.1.2027): hele spillet på norsk og svensk, også historiene, og eget språk for hver spiller.

Versjon 1.6 (2.1.2027): 20 historier med bilder som overraskelse etter et spill, og ny hjelpefane «Historier».

Versjon 1.5 (1.1.2027): ny hjelpefane «Vis på TV», som forklarer hvordan skjermen vises på TV fra telefon og nettbrett.

Versjon 1.4 (30.12.2026): ny hjelpefane «Hvem står bak?», med lenke til Enurs verksted.

Versjon 1.3 (30.12.2026): «Hvem har laget dette?» nederst i hjelpefanen «Personvern».

Versjon 1.2 (29.12.2026): 👍 tommel opp ved siden av tilbakemeldingsknappen under «?». Bare programnavnet sendes, og nettleseren husker at den er gitt.

Versjon 1.1 (27.12.2026): signaturen og versjonen står bare under «?», likt med de andre programmene.

Versjon 1.0 (27.12.2026): første versjon som deles. Samme innhold som 0.7.

Mulig senere: temaene Havbunnen og Ridderborg, og sesongtemaer.

Versjon 0.7 (27.12.2026): tre nye temaer, Trollskogen, Dinosaurer og Spillehall.

Versjon 0.6 (27.12.2026): to like tydelige knapper etter spillet, «Spill igjen» og «Endre innstillinger».

Versjon 0.5 (27.12.2026): poeng for runden og totalt vises for alle og oppdateres etter hvert kast, og den valgte boksen er tydelig merket.

Versjon 0.4 (27.12.2026): «Overrask meg» som standardvalg, og temakortene viser brikkene riktig.

Versjon 0.3 (27.12.2026): fast rekkefølge i alle runder, prikker som viser spilte turer, og rettet at maskinen kunne begynne på nestemanns tur når den nettopp hadde stengt boksen.

Versjon 0.2 (27.12.2026): de andre spillernes små bokser rundt den store, bordet dreier når turen skifter, og siste runde viser hva som må til for å lede.

Versjon 0.1 (27.12.2026): første spillbare versjon, til utprøving.

Del av Runes programsamling, se startsiden https://enurpriv.github.io
