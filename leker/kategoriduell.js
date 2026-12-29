/* Kategoriduell */

const TEMAER = {
  "Fest": ["Ølmerker", "Alkoholholdige drinker", "Drikkeleker"],
  "Trening/Idrett": ["Treningsapparater på et treningssenter", "Idretter i sommer-OL", "Idretter i vinter-OL"],
  "Fotball": ["Nåværende fotballag i Premier League", "Norske landslagsspillere fra VM-troppen 2026", "Nåværende fotballag i Eliteserien"],
  "Musikk": ["Musikksjangre", "Instrumenter", "Norske artister"],
  "Geografi": ["Hovedstader i Europa", "Land i Sør-Amerika", "Stater i USA", "Norske fylker"],
  "Mat": ["Frukt", "Ingredienser i taco", "Pizza-toppinger"],
  "Film og TV": ["Filmer med Robert Pattinson", "Superhelter i Marvel-filmer", "Norske Realityserier"],
  "Natur": ["Type fugler", "Ting man tar med seg på telttur", "Naturkatastrofer"]
};

const ANTALL_TEMAER = 4;     // temaer i hver duell
const POENG_FOR_SEIER = 2;   // husk å endre teksten i kategoriduell.html også


function tilfeldig(liste) {
  return liste[Math.floor(Math.random() * liste.length)];
}

/* Trekker temaene som skal være med. Kategorien trekkes først når man trykker på knappen. */
function trekkTemaer() {
  const igjen = Object.keys(TEMAER).filter((tema) => TEMAER[tema].length);
  const runder = [];
  while (igjen.length && runder.length < ANTALL_TEMAER) {
    const tema = tilfeldig(igjen);
    igjen.splice(igjen.indexOf(tema), 1);
    runder.push({ tema, kategori: "", vinner: "" });
  }
  return runder;
}

/* Lager boksen til ett tema. */
function lagRunde(runde, nummer) {
  const boks = document.getElementById("tema-mal").content.cloneNode(true).firstElementChild;
  const knapp = boks.querySelector("button");
  const kategori = boks.querySelector(".kategori");
  const vinner = boks.querySelector("select");

  boks.querySelector("h2").textContent = `${nummer}. ${runde.tema}`;
  knapp.setAttribute("aria-label", `Trekk kategori for ${runde.tema}`);

  vinner.id = `vinner-${nummer}`;
  boks.querySelector("label").htmlFor = vinner.id;
  vinner.add(new Option("Velg lag", ""));
  spill.lag.forEach((lag, nr) => vinner.add(new Option(lag.navn, nr)));
  vinner.add(new Option("Ingen", "ingen"));
  vinner.value = runde.vinner;

  function visKategori() {
    kategori.textContent = runde.kategori;
    knapp.hidden = true;
    boks.querySelector(".trukket").hidden = false;
  }
  if (runde.kategori) visKategori();

  knapp.addEventListener("click", () => {
    runde.kategori = tilfeldig(TEMAER[runde.tema]);
    lagreSpill(modus, spill);
    visKategori();
    kategori.focus();
  });
  vinner.addEventListener("change", () => {
    runde.vinner = vinner.value;
    lagreSpill(modus, spill);
  });
  return boks;
}

if (spill && !spill.spilt.includes(lekId)) {
  // Lagres sammen med spillet, så ingenting forsvinner om siden lastes på nytt
  if (!spill.kategoriduell) {
    spill.kategoriduell = trekkTemaer();
    lagreSpill(modus, spill);
  }
  spill.kategoriduell.forEach((runde, i) => {
    document.getElementById("temaer").append(lagRunde(runde, i + 1));
  });
}

document.getElementById("duell-skjema").addEventListener("submit", (e) => {
  e.preventDefault();
  const mangler = spill.kategoriduell.findIndex((runde) => runde.vinner === "");
  if (mangler !== -1) {
    const runde = spill.kategoriduell[mangler];
    document.getElementById("duell-feil").textContent = runde.kategori
      ? `Velg hvem som vant ${runde.tema}.`
      : `Dere har ikke spilt ${runde.tema} ennå.`;
    document.getElementById("temaer").children[mangler]
      .querySelector(runde.kategori ? "select" : "button").focus();
    return;
  }

  // Ett tall per lag, i samme rekkefølge som spill.lag
  const poeng = spill.lag.map(() => 0);
  spill.kategoriduell.forEach((runde) => {
    if (runde.vinner !== "ingen") poeng[runde.vinner] += POENG_FOR_SEIER;
  });
  delete spill.kategoriduell;
  fullforLek(poeng);
});

document.getElementById("temaer").addEventListener("change", () => {
  document.getElementById("duell-feil").textContent = "";
});
