/* Forsiden */

const $ = (id) => document.getElementById(id);

let modus = "okt";      // "okt" eller "enkelt"
let valgtLek = null;    // leken som er valgt eller trukket
let egenOkt = false;    // true når man velger lekene i økten selv
let valgteLeker = [];   // id-ene til lekene i egen økt, i rekkefølge


/* ---------- Oversikten over leker ---------- */

LEKER.forEach((lek) => {
  const boks = document.createElement("details");
  boks.name = "lek";   // bare én boks er åpen om gangen
  boks.innerHTML = `
    <summary></summary>
    <p></p>
    <button type="button" class="knapp">Start leken</button>`;
  boks.querySelector("summary").textContent = lek.navn;
  boks.querySelector("p").textContent = lek.beskrivelse;
  boks.querySelector("button").addEventListener("click", () => {
    valgtLek = lek;
    sporOmLag("enkelt");
  });
  $("lekliste").append(boks);
});
$("ingen-leker").hidden = LEKER.length > 0;


/* ---------- Dialoger ---------- */

function byttDialog(id) {
  document.querySelectorAll("dialog[open]").forEach((dialog) => dialog.close());
  $(id).showModal();
}

document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.querySelector("[data-lukk]").addEventListener("click", () => dialog.close());
  // Trykk på bakgrunnen lukker, men ikke for lagene, så ingen mister det de har skrevet.
  dialog.addEventListener("mousedown", (e) => {
    if (e.target === dialog && dialog.id !== "dialog-lag") dialog.close();
  });
});

function visTrekk(lek) {
  valgtLek = lek;
  $("trekk-navn").textContent = lek.navn;
  $("trekk-beskrivelse").textContent = lek.beskrivelse;
  $("trekk-feil").textContent = "";
  $("trekk-start").hidden = false;
  $("trekk-hopp").hidden = modus !== "okt";
  byttDialog("dialog-trekk");
  $("trekk-start").focus();
}


/* ---------- Lagnavn ---------- */

function leggTilLag() {
  const punkt = document.createElement("li");
  punkt.innerHTML = `
    <input type="text" maxlength="30" autocomplete="off">
    <button type="button" class="fjern">×</button>`;
  punkt.querySelector(".fjern").addEventListener("click", () => {
    punkt.remove();
    nummererLag();
    $("legg-til-lag").focus();
  });
  $("lagliste").append(punkt);
  nummererLag();
  return punkt.querySelector("input");
}

function nummererLag() {
  const punkter = [...$("lagliste").children];
  punkter.forEach((punkt, i) => {
    punkt.querySelector("input").placeholder = `Lag ${i + 1}`;
    punkt.querySelector("input").setAttribute("aria-label", `Navn på lag ${i + 1}`);
    punkt.querySelector(".fjern").setAttribute("aria-label", `Fjern lag ${i + 1}`);
    punkt.querySelector(".fjern").hidden = punkter.length === 1;
  });
}

function sporOmLag(nyModus, egen = false) {
  modus = nyModus;
  egenOkt = egen;
  valgteLeker = [];
  $("lekvalg").hidden = !egenOkt;
  if (egenOkt) visLekvalg();
  $("lagliste").replaceChildren();
  $("lag-feil").textContent = "";
  leggTilLag();
  leggTilLag();

  const maks = muligeLeker().length;
  $("antall-felt").hidden = modus !== "okt" || egenOkt || !maks;
  $("antall-leker").replaceChildren();
  for (let i = 1; i <= maks; i++) $("antall-leker").add(new Option(i, i));
  $("antall-leker").value = maks;   // alle er valgt fra start

  if (modus === "okt") {
    $("lag-info").textContent = hentSpill("okt")
      ? "Når dere starter, erstattes økten som er i gang, og poengene i den slettes."
      : "Lagene er med gjennom hele økten.";
    $("lag-send").textContent = egenOkt ? "Start økten" : "Trekk første lek";
  } else {
    $("lag-info").textContent = `Dere spiller bare ${valgtLek.navn}.`;
    $("lag-send").textContent = "Start leken";
  }
  byttDialog("dialog-lag");
  $("lagliste").querySelector("input").focus();
}

$("legg-til-lag").addEventListener("click", () => leggTilLag().focus());

$("lagliste").addEventListener("input", () => { $("lag-feil").textContent = ""; });

$("lag-skjema").addEventListener("submit", (e) => {
  e.preventDefault();
  const navn = [...$("lagliste").querySelectorAll("input")]
    .map((felt) => felt.value.trim())
    .filter(Boolean);   // tomme felt hoppes over

  if (!navn.length) {
    $("lag-feil").textContent = "Skriv inn minst ett lagnavn.";
    return;
  }
  if (new Set(navn.map((n) => n.toLowerCase())).size < navn.length) {
    $("lag-feil").textContent = "To lag har samme navn. Gi dem hvert sitt.";
    return;
  }

  if (egenOkt && !valgteLeker.length) {
    $("lag-feil").textContent = "Velg minst én lek.";
    return;
  }

  const lag = navn.map((n) => ({ navn: n, poeng: 0 }));
  let spill;
  if (egenOkt) {
    const [aktiv, ...ko] = valgteLeker;
    spill = { lag, spilt: [], hoppet: [], aktiv, ko, egen: true };
  } else if (modus === "okt") {
    spill = nyOkt(lag, Number($("antall-leker").value));
  } else {
    spill = { lag, spilt: [], aktiv: valgtLek.id };
  }
  const lek = finnLek(spill.aktiv);

  if (!lek) {
    $("lag-feil").textContent = "Det er ingen leker å trekke ennå. Legg dem inn i felles.js først.";
    return;
  }
  try {
    lagreSpill(modus, spill);
  } catch {
    $("lag-feil").textContent = "Nettleseren lar ikke siden lagre lagene. Prøv et vanlig vindu i stedet for et privat.";
    return;
  }

  visPagaendeOkt();
  if (modus === "enkelt" && lek.klar) {
    gaTilLek(lek);
  } else {
    visTrekk(lek);
    if (modus === "enkelt") visManglerSide(lek);
  }
});

/* ---------- Velg leker selv ---------- */

function visLekvalg() {
  $("valgte-leker").replaceChildren(...valgteLeker.map((id, i) => {
    const { navn } = finnLek(id);
    const punkt = document.createElement("li");
    const tekst = document.createElement("span");
    tekst.textContent = `${i + 1}. ${navn}`;
    punkt.append(
      tekst,
      lagValgknapp("↑", `Flytt ${navn} opp`, i === 0, () => flyttLek(i, -1)),
      lagValgknapp("↓", `Flytt ${navn} ned`, i === valgteLeker.length - 1, () => flyttLek(i, 1)),
      lagValgknapp("×", `Fjern ${navn}`, false, () => {
        valgteLeker.splice(i, 1);
        visLekvalg();
        $("ledige-leker").querySelector("button").focus();
      }),
    );
    return punkt;
  }));

  const ledige = muligeLeker().filter((lek) => !valgteLeker.includes(lek.id));
  $("ledige-tekst").hidden = !ledige.length;
  $("ledige-leker").replaceChildren(...ledige.map((lek) =>
    lagValgknapp(`+ ${lek.navn}`, `Legg til ${lek.navn}`, false, () => {
      valgteLeker.push(lek.id);
      $("lag-feil").textContent = "";
      visLekvalg();
      ($("ledige-leker").querySelector("button") || $("lag-send")).focus();
    })));
}

function lagValgknapp(tekst, forklaring, sperret, vedTrykk) {
  const knapp = document.createElement("button");
  knapp.type = "button";
  knapp.textContent = tekst;
  knapp.setAttribute("aria-label", forklaring);
  knapp.disabled = sperret;
  knapp.addEventListener("click", vedTrykk);
  return knapp;
}

function flyttLek(fra, steg) {
  const til = fra + steg;
  [valgteLeker[fra], valgteLeker[til]] = [valgteLeker[til], valgteLeker[fra]];
  visLekvalg();
  // Behold markøren på leken som ble flyttet, også når den havner øverst eller nederst
  const [opp, ned] = $("valgte-leker").children[til].querySelectorAll("button");
  const samme = steg < 0 ? opp : ned;
  (samme.disabled ? (steg < 0 ? ned : opp) : samme).focus();
}

/* ---------- Start og fortsett ---------- */

function gaTilLek(lek) {
  if (lek.klar) {
    location.href = `${lek.side}?modus=${modus}`;
  } else {
    visManglerSide(lek);
  }
}

function visManglerSide(lek) {
  $("trekk-feil").textContent = `Siden til ${lek.navn} er ikke laget ennå. Lagene er lagret.`;
}

function visPagaendeOkt() {
  const lagret = hentSpill("okt");
  const okt = lagret && lagret.aktiv ? lagret : null;
  $("pagaende").hidden = !okt;
  if (okt) {
    $("pagaende-info").textContent =
      `${okt.lag.map((lag) => lag.navn).join(", ")}. ${okt.spilt.length} av ${antallIOkt(okt)} leker spilt.`;
  }
}

$("start-okt").addEventListener("click", () => sporOmLag("okt", true));
$("start-tilfeldig").addEventListener("click", () => sporOmLag("okt"));
$("trekk-start").addEventListener("click", () => gaTilLek(valgtLek));
$("fortsett-okt").addEventListener("click", () => {
  const okt = hentSpill("okt");
  modus = "okt";
  // Er leken fjernet fra listen siden sist, trekkes en ny.
  if (!finnLek(okt.aktiv)) hoppOverAktiv(okt);
  if (!okt.aktiv) return sporOmLag("okt");
  lagreSpill("okt", okt);
  visTrekk(finnLek(okt.aktiv));
});

$("trekk-hopp").addEventListener("click", () => {
  const okt = hentSpill("okt");
  hoppOverAktiv(okt);
  lagreSpill("okt", okt);
  visPagaendeOkt();

  const sistSpilt = finnLek(okt.spilt.at(-1));
  if (okt.aktiv) {
    visTrekk(finnLek(okt.aktiv));
  } else if (sistSpilt) {
    gaTilLek(sistSpilt);   // økten er ferdig, så sluttstillingen vises
  } else {
    $("trekk-feil").textContent = "Det er ingen flere leker å trekke. Lukk vinduet og start en ny økt.";
    $("trekk-start").hidden = true;
    $("trekk-hopp").hidden = true;
  }
});

// Kjører også når man går tilbake hit fra en lek
window.addEventListener("pageshow", visPagaendeOkt);
