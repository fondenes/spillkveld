/* Felles for alle sidene: listen over leker og lagring av lag og poeng.*/

/* Lekene legges inn her. Forsiden oppdateres av seg selv. Hver lek skrives slik:
   {
     id: "navn-pa-leken",               // kort navn uten mellomrom og æøå
     navn: "Navn på leken",
     beskrivelse: "Kort om hvordan leken spilles.",
     side: "leker/navn-pa-leken.html",
     klar: false                        // sett til true når siden er laget
   }, */
const LEKER = [
  {
    id: "utslagsrunde-musikk",
    navn: "Utslagsrunde musikk",
    beskrivelse: "Still dere på rekke og gjett sang eller artist etter tur. Den som ikke klarer det, er ute.",
    side: "leker/utslagsrunde-musikk.html",
    klar: true
  }, {
    id: "kategoriduell",
    navn: "Kategoriduell",
    beskrivelse: "Hvert lag sender frem en spiller. Nevn noe innenfor kategorien etter tur. Den som står igjen til slutt, vinner.",
    side: "leker/kategoriduell.html",
    klar: true
  },   {
    id: "rygg-mot-rygg",
    navn: "Rygg mot rygg",
    beskrivelse: "To på samme lag sitter rygg mot rygg og svarer med skoene sine. Laget får poeng hver gang de svarer det samme.",
    side: "leker/rygg-mot-rygg.html",
    klar: true
  }
];

function hentSpill(modus) {
  try {
    const spill = JSON.parse(localStorage.getItem("spillkveld-" + modus));
    return spill && { hoppet: [], ko: [], ...spill };
  } catch {
    return null;
  }
}

function lagreSpill(modus, spill) {
  localStorage.setItem("spillkveld-" + modus, JSON.stringify(spill));
}

function finnLek(id) {
  return LEKER.find((lek) => lek.id === id);
}

/* Lekene det kan trekkes blant. Så lenge ingen leker er klare, er det alle. */
function muligeLeker() {
  const klare = LEKER.filter((lek) => lek.klar);
  return klare.length ? klare : LEKER;
}

/* Trekker en tilfeldig lek som ikke er i listen «brukt». */
function trekkLek(brukt) {
  const mulige = muligeLeker().filter((lek) => !brukt.includes(lek.id));
  return mulige[Math.floor(Math.random() * mulige.length)];
}

/* Lager en ny økt med så mange tilfeldige leker som er valgt. */
function nyOkt(lag, antall) {
  const ko = [];
  for (let i = 0; i < antall; i++) {
    const lek = trekkLek(ko);
    if (lek) ko.push(lek.id);
  }
  return { lag, spilt: [], hoppet: [], aktiv: ko.shift() || null, ko };
}

/* Gjør neste lek i køen til den aktive. aktiv blir null når køen er tom. */
function nesteLek(spill) {
  spill.ko = spill.ko.filter(finnLek);
  spill.aktiv = spill.ko.shift() || null;
}

/* Hopper over den aktive leken og fyller på køen med en ny, hvis det er flere. */
function hoppOverAktiv(spill) {
  spill.hoppet.push(spill.aktiv);
  const ny = !spill.egen && trekkLek([...spill.spilt, ...spill.hoppet, ...spill.ko]);
  if (ny) spill.ko.push(ny.id);
  nesteLek(spill);
}

/* Antall leker i økten. Leker som er hoppet over, telles ikke. */
function antallIOkt(spill) {
  return spill.spilt.length + (spill.aktiv ? 1 : 0) + spill.ko.length;
}