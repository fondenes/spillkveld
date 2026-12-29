/* Felles for alle lekesidene: henter lagene, hopper over leken, lagrer poeng
   og viser stillingen. Ta den med etter felles.js og før lekens eget script. */

const lekId = document.body.dataset.lek;
const modus = new URLSearchParams(location.search).get("modus") === "okt" ? "okt" : "enkelt";
const spill = hentSpill(modus);

function fullforLek(poeng) {
  spill.lag.forEach((lag, i) => { lag.poeng += poeng[i]; });
  spill.spilt.push(lekId);
  nesteLek(spill);
  lagreSpill(modus, spill);
  visStilling();
}

function hoppOver() {
  hoppOverAktiv(spill);
  lagreSpill(modus, spill);
  if (spill.aktiv) {
    gaTilNeste();
  } else {
    visStilling();
  }
}

/* Knappen nederst på siden, både under en lek og på stillingen mellom lekene. */
const avsluttKnapp = document.createElement("button");
avsluttKnapp.type = "button";
avsluttKnapp.className = "lenke avslutt";
avsluttKnapp.textContent = "Avslutt økten";
avsluttKnapp.hidden = modus !== "okt" || !spill || !spill.aktiv;
avsluttKnapp.addEventListener("click", avsluttOkt);
document.querySelector(".lekside").append(avsluttKnapp);

function avsluttOkt() {
  if (!confirm("Vil dere avslutte økten og se sluttresultatet?")) return;
  spill.aktiv = null;
  spill.ko = [];
  lagreSpill(modus, spill);
  visStilling();
}

/* Skriver for eksempel «Lek 1/3» øverst på siden. */
function visTeller(nummer) {
  const teller = document.getElementById("lek-teller");
  teller.textContent = `Lek ${nummer}/${antallIOkt(spill)}`;
  teller.hidden = modus !== "okt" || !nummer;
}

function gaTilNeste() {
  location.href = `../${finnLek(spill.aktiv).side}?modus=okt`;
}

function visStilling() {
  const ferdig = modus === "okt" && !spill.aktiv;
  const boks = document.createElement("section");
  boks.className = "lekboks";
  boks.innerHTML = `
    <h2 tabindex="-1"></h2>
    <p>Økten er ferdig.</p>
    <ol class="stilling"></ol>
    <button type="button" class="knapp">Neste lek</button>`;
  boks.querySelector("h2").textContent =
    modus === "enkelt" ? "Resultat" : ferdig ? "Sluttresultat" : "Stilling";
  boks.querySelector("p").hidden = !ferdig;
  boks.querySelector("button").hidden = !spill.aktiv;
  boks.querySelector("button").addEventListener("click", gaTilNeste);

  [...spill.lag].sort((a, b) => b.poeng - a.poeng).forEach((lag) => {
    const rad = document.createElement("li");
    const navn = document.createElement("span");
    const sum = document.createElement("strong");
    navn.textContent = lag.navn;
    sum.textContent = `${lag.poeng} poeng`;
    rad.append(navn, sum);
    boks.querySelector("ol").append(rad);
  });

  document.getElementById("hopp-over").hidden = true;
  avsluttKnapp.hidden = !spill.aktiv;
  document.getElementById("lek-teller").classList.add("til-hoyre");
  visTeller(spill.spilt.length);
  document.getElementById("lek-innhold").replaceChildren(boks);
  boks.querySelector("h2").focus();
}

function visManglerLag() {
  document.getElementById("lek-innhold").innerHTML = `
    <section class="lekboks">
      <h2>Ingen lag ennå</h2>
      <p>Start leken fra forsiden, så får dere skrevet inn lagene først.</p>
    </section>`;
}

document.getElementById("hopp-over").addEventListener("click", hoppOver);

// Venter til lekens eget script har kjørt, siden innholdet kan bli byttet ut
document.addEventListener("DOMContentLoaded", () => {
  if (!spill) {
    visManglerLag();
  } else if (!spill.aktiv || [...spill.spilt, ...spill.hoppet].includes(lekId)) {
    visStilling();   // siden er lastet på nytt etter at leken ble ferdig
  } else {
    document.getElementById("hopp-over").hidden = modus !== "okt";
    visTeller(spill.spilt.length + 1);
  }
});

// Går man tilbake hit i nettleseren, hentes lagret stilling på nytt
window.addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });
