/* Rygg mot rygg */

const SPORSMAL = [
  "Hvem har dårligst impulskontroll?",
  "Hvem bruker mest penger på unødvendige ting?",
  "Hvem er det største \"røde flagget\"?",
  "Hvem er den dårligste taperen?",
  "Hvem har best musikksmak?",
  "Hvem er mest mobilavhengig?",
  "Hvem er mest oppmerksomhetssyk?",
  "Hvem blir mest sannsynlig kjendis?",
  "Hvem er best til å danse?",
  "Hvem er mest sannsynlig til å starte en OnlyFans?",
  "Hvem får mest fylleangst?",
  "Hvem er mest sannsynlig til å starte en sekt?",
  "Hvem hadde klart seg best på et realityprogram?",
  "Hvem er smartest?",
  "Hvem er mest ydmyk?",
  "Hvem er den største alkoholikeren?",
  "Hvem kommer alltid for sent?",
  "Hvem er mest sannsynlig til å bli president?",
  "Hvem er mest sannsynlig til å bli millionær?",
  "Hvem er dårligst til å holde på en hemmelighet?",
  "Hvem er dårligst til å lyve?",
  "Hvem hadde dødd først i en zombieapokalypse?",
  "Hvem hadde klart seg best på en øde øy?",
  "Hvem tåler minst alkohol?",
  "Hvem er mest sannsynlig til å miste mobilen sin på byen?",
  "Hvem er mest sannsynlig til å ta en tatovering på impuls?",
  "Hvem hadde vunnet i en slåsskamp av deg og den andre?",
  "Hvem har størst konkurranseinstinkt?",
  "Hvem har best klesstil?",
  "Hvem har tørrest humor?",
  "Hvem har dårligst pokerfjes?",
];

const ANTALL_SPORSMAL = 8;   // spørsmål til hvert lag


const el = (id) => document.getElementById(id);

// Er det færre spørsmål i listen enn ett lag skal ha, blir runden kortere.
const antall = Math.min(ANTALL_SPORSMAL, new Set(SPORSMAL).size);

/* Lagres sammen med spillet, så ingenting forsvinner om siden lastes på nytt:
   {
     tur: 0,                // laget som spiller nå
     svar: [[{ sporsmal: "Hvem ...?", likt: true }, ...], ...]   // én liste per lag
   }
   likt er null til laget har svart. */
let runde = null;

/* Trekker et tilfeldig spørsmål laget ikke har fått. De som er brukt færrest
   ganger, går først, så ingen gjentas før alle i listen er brukt. */
function trekkSporsmal() {
  const egne = runde.svar[runde.tur].map((svar) => svar.sporsmal);
  const alle = runde.svar.flat().map((svar) => svar.sporsmal);
  const gangerBrukt = (sporsmal) => alle.filter((brukt) => brukt === sporsmal).length;

  const mulige = [...new Set(SPORSMAL)].filter((sporsmal) => !egne.includes(sporsmal));
  const minst = Math.min(...mulige.map(gangerBrukt));
  const beste = mulige.filter((sporsmal) => gangerBrukt(sporsmal) === minst);
  return beste[Math.floor(Math.random() * beste.length)];
}

function nyttSporsmal() {
  runde.svar[runde.tur].push({ sporsmal: trekkSporsmal(), likt: null });
}

function tellPoeng(svar) {
  return svar.filter((ett) => ett.likt).length;
}

/* Viser riktig boks ut fra hvor langt laget har kommet. */
function vis(flyttFokus = true) {
  const svar = runde.svar[runde.tur];
  const lag = spill.lag[runde.tur].navn;
  const siste = svar.at(-1);
  const spor = Boolean(siste) && siste.likt === null;
  const ferdig = !spor && svar.length >= antall;

  el("regler").hidden = spor || ferdig;
  el("klar").hidden = spor || ferdig;
  el("runde").hidden = !spor;
  el("ferdig").hidden = !ferdig;

  let fokus;
  if (spor) {
    el("runde-lag").textContent = lag;
    el("runde-nummer").textContent = `Spørsmål ${svar.length}/${antall}`;
    el("sporsmal").textContent = siste.sporsmal;
    el("runde").querySelector("[data-angre]").hidden = svar.length < 2;
    fokus = el("sporsmal");
  } else if (ferdig) {
    const neste = spill.lag[runde.tur + 1];
    el("ferdig-tekst").textContent = `${lag} fikk ${tellPoeng(svar)} poeng`;
    el("videre").textContent = neste ? "Neste lag" : "Lagre poengene";
    fokus = el("ferdig-tekst");
  } else {
    el("klar-lag").textContent = `${lag} sin tur`;
    fokus = el("klar-lag");
  }
  if (flyttFokus) fokus.focus();
}

function lagreOgVis() {
  lagreSpill(modus, spill);
  vis();
}

function svarPa(likt) {
  const svar = runde.svar[runde.tur];
  svar.at(-1).likt = likt;
  if (svar.length < antall) nyttSporsmal();
  lagreOgVis();
}

/* Går tilbake til forrige spørsmål, i tilfelle noen trykket feil. */
function angre() {
  const svar = runde.svar[runde.tur];
  if (svar.at(-1).likt === null) svar.pop();
  svar.at(-1).likt = null;
  lagreOgVis();
}

el("regel-antall").textContent = antall;

el("start-runde").addEventListener("click", () => {
  nyttSporsmal();
  lagreOgVis();
});
el("samme").addEventListener("click", () => svarPa(true));
el("ulik").addEventListener("click", () => svarPa(false));
document.querySelectorAll("[data-angre]").forEach((knapp) => knapp.addEventListener("click", angre));

el("videre").addEventListener("click", () => {
  if (runde.tur + 1 < spill.lag.length) {
    runde.tur++;
    lagreOgVis();
    return;
  }
  // Ett tall per lag, i samme rekkefølge som spill.lag
  const poeng = runde.svar.map(tellPoeng);
  delete spill.ryggMotRygg;
  fullforLek(poeng);
});

if (spill && !spill.spilt.includes(lekId)) {
  if (!spill.ryggMotRygg) {
    spill.ryggMotRygg = { tur: 0, svar: spill.lag.map(() => []) };
  }
  runde = spill.ryggMotRygg;
  vis(false);
}
