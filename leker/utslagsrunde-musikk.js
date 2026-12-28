/* Utslagsrunde musikk */

// Lim inn lenken til spillelisten mellom anførselstegnene. Er den tom, vises ingen lenke.
const SPILLELISTE = "https://open.spotify.com/playlist/3nzv9oSQcy8CrPRmf6Ci0v?si=wIOSQcmwQ0So6si9CdMYng";

if (SPILLELISTE) {
  document.getElementById("spilleliste").href = SPILLELISTE;
  document.getElementById("spilleliste").hidden = false;
}

const plasser = [...document.querySelectorAll("#poeng-skjema select")];

if (spill) {
  plasser.forEach((liste, i) => {
    liste.add(new Option("Velg lag", ""));
    spill.lag.forEach((lag, nr) => liste.add(new Option(lag.navn, nr)));
    if (i > 0) liste.add(new Option("Ingen", "ingen"));   // for når det er færre enn tre deltakere
  });
}

document.getElementById("poeng-skjema").addEventListener("submit", (e) => {
  e.preventDefault();
  const mangler = plasser.find((liste) => liste.value === "");
  if (mangler) {
    document.getElementById("poeng-feil").textContent = "Velg et lag for hver plass.";
    mangler.focus();
    return;
  }

  // Ett tall per lag, i samme rekkefølge som spill.lag
  const poeng = spill.lag.map(() => 0);
  plasser.forEach((liste) => {
    if (liste.value !== "ingen") poeng[liste.value] += Number(liste.dataset.poeng);
  });
  fullforLek(poeng);
});

document.getElementById("poeng-skjema").addEventListener("change", () => {
  document.getElementById("poeng-feil").textContent = "";
});
