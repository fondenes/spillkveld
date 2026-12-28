/* Felles for alle lekesidene: henter lagene, hopper over leken, lagrer poeng
   og viser stillingen. Ta den med etter felles.js og før lekens eget script. */

const lekId = document.body.dataset.lek;
const modus = new URLSearchParams(location.search).get("modus") === "okt" ? "okt" : "enkelt";
const spill = hentSpill(modus);

function fullforLek(poeng) {
  spill.lag.forEach((lag, i) => { lag.poeng += poeng[i]; });
  avsluttLek();
  visStilling();
}

function hoppOver() {
  avsluttLek();
  if (spill.aktiv) {
    gaTilNeste();
  } else {
    visStilling();
  }
}

/* Merker leken som spilt og trekker den neste med en gang,
   så «Fortsett økten» på forsiden også havner på riktig lek. */
function avsluttLek() {
  spill.spilt.push(lekId);
  const neste = modus === "okt" ? trekkLek(spill.spilt) : null;
  spill.aktiv = neste ? neste.id : null;
  lagreSpill(modus, spill);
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
    <p>Alle lekene er spilt.</p>
    <ol class="stilling"></ol>
    <button type="button" class="knapp">Neste lek</button>`;
  boks.querySelector("h2").textContent =
    modus === "enkelt" ? "Resultat" : ferdig ? "Sluttstilling" : "Stillingen så langt";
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
  document.getElementById("lek-innhold").replaceChildren(boks);
  boks.querySelector("h2").focus();
}

function visManglerLag() {
  document.getElementById("lek-innhold").innerHTML = `
    <section class="lekboks">
      <h2>Ingen lag ennå</h2>
      <p>Start leken fra forsiden, så får dere skrive inn lagene først.</p>
    </section>`;
}

document.getElementById("hopp-over").addEventListener("click", hoppOver);

// Venter til lekens eget script har kjørt, siden innholdet kan bli byttet ut
document.addEventListener("DOMContentLoaded", () => {
  if (!spill) {
    visManglerLag();
  } else if (spill.spilt.includes(lekId)) {
    visStilling();   // siden er lastet på nytt etter at leken ble ferdig
  } else {
    document.getElementById("hopp-over").hidden = modus !== "okt";
  }
});

// Går man tilbake hit i nettleseren, hentes lagret stilling på nytt
window.addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });
