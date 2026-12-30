/* ============================================================
   Innholdet i Knopp: bokstaver, ord, rim og setninger.
   Her kan du legge til ord uten å røre resten av koden.
   ============================================================ */

const BOKSTAVER = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ"];

/* Rekkefølgen bokstavene dukker opp i. De som er lette å høre og kjenne igjen, kommer først,
   og de som ligner på hverandre, er holdt fra hverandre. */
const REKKE = [..."SOLIERAMVUNBFTKHGDPÅJØÆYCWZXQ"];

/* Bokstaver som er lette å blande. De brukes ikke mot hverandre før barnet er trygg på bokstaven. */
const LIGNER = ["MNW", "BDPR", "EF", "OQØCG", "VWUY", "IL", "AÅÆ", "KXY", "SZ"];

/* Ordet som hører til hver bokstav. Hvert ord har en tegning i BILDER (tegning.js).
   Y, Æ, C, Q, W, X og Z mangler et enkelt ord barnet kjenner, og øves derfor uten bilde. */
const BOKSTAVORD = {
  A: "ape", B: "bil", D: "dør", E: "eple", F: "fisk", G: "gris", H: "hus", I: "is", J: "jordbær", K: "katt", L: "løve",
  M: "måne", N: "nøkkel", O: "ost", P: "pære", R: "rev", S: "sol", T: "tog", U: "ugle", V: "vott", Ø: "øks", Å: "ål",
};

/* Ord barnet kan bygge, fra korte til lengre. Bare ord som skrives slik de høres ut. */
const STAVEORD = ["is", "ål", "ku", "sol", "bil", "hus", "rev", "mus", "ost", "øks", "ape", "tog", "dør", "fisk", "gris", "måne", "løve", "pære", "ugle", "eple"];

const RIM = [["sol", "stol"], ["bil", "pil"], ["hus", "mus"], ["katt", "hatt"], ["is", "gris"], ["ål", "nål"]];

const TALLORD = ["null", "én", "to", "tre", "fire", "fem", "seks", "sju", "åtte", "ni", "ti"];

const FRASER = {
  finn: "Finn", somi: "som i", hor: "Hvilken lyd hører du først i", rim: "Hva rimer på", lag: "Lag ordet", navnet: "Lag navnet ditt!", skriv: "Skriv",
  mange: "Så mange jordbær vil larven ha:", ble: "Nå har den fått", blir: "Hvor mange blir", pluss: "pluss",
  mangler: "Hvilket tall mangler?", monster: "Hva kommer så?", hage: "Her er hagen din!",
  ros1: "Ja!", ros2: "Så bra!", ros3: "Du fikk det til!", ferdig: "Nå blomstrer Knopp!",
};
