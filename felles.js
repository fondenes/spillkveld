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
  },
];

/* Et spill lagres i nettleseren slik, under "okt" eller "enkelt":
   {
     lag:   [{ navn: "Rødt lag", poeng: 0 }, ...],
     spilt: ["lek-1", ...],  // leker som er ferdigspilt
     aktiv: "lek-2"          // leken som spilles nå
   }
   Lekesidene får vite hvilket av dem som gjelder fra adressen:
   leker/lek-1.html?modus=okt  eller  leker/lek-1.html?modus=enkelt */

function hentSpill(modus) {
  try {
    return JSON.parse(localStorage.getItem("spillkveld-" + modus));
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

/* Trekker en tilfeldig lek som ikke er spilt. Gir undefined når alle er spilt.
   Så lenge ingen leker er klare, trekkes det blant alle, så forsiden kan prøves. */
function trekkLek(spilt) {
  const klare = LEKER.filter((lek) => lek.klar);
  const mulige = (klare.length ? klare : LEKER).filter((lek) => !spilt.includes(lek.id));
  return mulige[Math.floor(Math.random() * mulige.length)];
}
