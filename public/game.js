// =====================================================================
//  BRAINIMOX – Mathe-Jump&Run
//  Hier oben stehen alle Einstellungen. Zahlen ändern = Spiel ändern!
// =====================================================================
const EINSTELLUNGEN = {
  sprungKraft: 480,       // wie hoch der kleine Sprung ist (kurz tippen)
  haltenZeit: 0.55,       // so lange (Sekunden) hilft langes Drücken beim Hochfliegen
  haltenSchwerkraft: 0.12,// beim Drücken ist die Schwerkraft schwächer (0.12 = ganz wenig)
  // Damit gilt: je länger du drückst, desto höher – in vielen kleinen Stufen.
  // Ungefähr: antippen 90 · 0,2 s 145 · 0,3 s 180 (reicht für ?-Block) · 0,4 s 220 · 0,6 s 270 (ganz hoch)
  fragezeichenHoehe: 290, // wie hoch die ?-Blöcke in der Luft hängen
  schwerkraft: 1700,      // wie schnell es wieder runterfällt
  saltoKraft: 480,        // Salto: in der Luft nochmal drücken = nochmal hoch und einmal rumdrehen
  saltoZeit: 0.55,        // so lange (Sekunden) dauert die Drehung
  saltoSchwerkraft: 0.55, // während dem Salto fällt man langsamer (fliegt weiter)
  levelSekunden: 100,     // wie lange das Level ungefähr dauert
  aufgaben: 5,            // wie viele Matheaufgaben im Level
  bonusMuenzen: 30,       // Münzen für eine richtige Antwort am ?-Block
  autschMuenzen: 1,       // Münzen weg, wenn man gegen eine Kiste oder ein Monster läuft
  monsterMuenzen: 20,     // Münzen, wenn man ein Monster besiegt (draufspringen oder Schwert)
  hotdogMuenzen: 10,      // Münzen weg, wenn man einen Riesen-Hotdog berührt (Wiese)
  schneemannMuenzen: 3,   // Münzen weg, wenn man einen Schneemann berührt
  drachenTrefferMuenzen: 5, // Münzen weg, wenn dich die Drachen-Kugel trifft
  drachenMuenzen: 5,      // nochmal Münzen weg, wenn man die Drachen-Aufgabe falsch löst
  ruestungPreis: 60,      // so viele Münzen kostet die Rüstung im Laden
  figurPreis: 100,        // so viele Münzen kostet eine neue Figur im Laden
  // Figuren: jede kann etwas Besonderes. farben = andere Farben als der Junge, extra = Zubehör
  // sprung = so viel stärker springen, muenzen = so viele Münzen pro Münze, drachen = mal so viele Münzen pro Drache
  figuren: [
    { id: "junge", name: "Junge", kann: "Dein erster Held" },
    { id: "springer", name: "Springer", kann: "Springt richtig gut", sprung: 1.15, extra: "stirnband", zubehoer: "#1c1c1c",
      farben: { haare: "#1c1c1c", tshirt: "#ffd21f", hose: "#1c1c1c" } },               // schwarz-gelb
    { id: "ritter", name: "Ritter", kann: "Hat gleich ein Schwert", schwert: true, extra: "umhang", zubehoer: "#d62828",
      farben: { haare: "#6b3e1f", tshirt: "#f4f4f4", hose: "#d62828" } },               // weiß-rot
    { id: "panzer", name: "Panzer", kann: "Hat gleich eine Rüstung", ruestung: true, dunkleRuestung: true,
      farben: { haare: "#1c1c1c", tshirt: "#1c1c1c", hose: "#1c1c1c", schuhe: "#000" } }, // ganz schwarz
    { id: "jaeger", name: "Drachen-Jäger", kann: "Doppelte Münzen, stark gegen Drachen", muenzen: 2, drachen: 2,
      extra: "kappe", zubehoer: "#1c1c1c", feder: "#ffd21f",
      farben: { haare: "#ffd21f", tshirt: "#1c1c1c", hose: "#ffd21f" } },               // schwarz-gelb
  ],
  drachenBesiegtMuenzen: 10, // Münzen, wenn du einen Drachen mit dem Schwert besiegst
  drachenFlugzeit: 1.6,   // wie lange die Drachen-Kugel zu dir fliegt (kleiner = schneller)
  // Fliegen mit dem Raketen-Rucksack (nur in Leveln mit fliegen: true)
  raketenKraft: 2700,     // so stark schiebt die Rakete nach oben, solange du drückst
  flugSchwerkraft: 1300,  // so schnell sinkst du, wenn du loslässt
  flugTempoMax: 420,      // schneller geht es nicht hoch oder runter
  gewitterMuenzen: 2,     // Münzen weg, wenn du eine Gewitterwolke berührst
  abgrundBreite: 110,     // so breit sind die Abgründe im Sonnen-Level
  loewenMuenzen: 2,       // Münzen weg, wenn dich ein Löwe fängt (Dschungel)
  pflanzenMuenzen: 20,    // Münzen weg, wenn dich die fleischfressende Pflanze beißt (Herbst)
  pflanzenHoehe: 100,     // so weit kommt die Pflanze aus dem Rohr raus
  pflanzenTakt: 3.2,      // nach so vielen Sekunden kommt die Pflanze wieder raus
  // Endboss oben auf dem Vulkan (Drachen-Level)
  endbossSchlaege: 50,    // so viele Schwerthiebe braucht man, bis der Endboss besiegt ist
  endbossKlotzMuenzen: 1000, // Münzen weg, wenn dich ein Mathe-Klotz trifft (die Rüstung hilft da nicht!)
  endbossWurfTakt: 3.2,   // alle so viele Sekunden wirft der Endboss einen Klotz
  endbossMuenzen: 200,    // Münzen, wenn du den Endboss besiegst
  vulkanHoehe: 150,       // so hoch ist der Vulkan
  // Level 10 (Zombies)
  zombieMuenzen: 20,      // Münzen, wenn du einen Zombie besiegst
  steinklotzMuenzen: 2,   // Münzen weg, wenn du gegen einen Steinklotz läufst (auch mit Rüstung!)
  bruecke: { bretter: 15, breit: 60, da: 2.4, weg: 1.0 }, // Brücke über den Vulkan: Bretter sind 2,4 s da und 1 s weg
  hochSprung: 1.15,       // so viel höher springst du, wenn du dir "Hoch springen" aussuchst
  // Die Level: Jedes ist schneller und hat mehr Monster.
  // tempo = wie schnell du läufst, monsterTempo = wie schnell die Monster laufen,
  // monster = wie viele Monster (0 = keine, 1 = viele, 2 = ganz viele)
  // schneemaenner: true = Schneemänner statt Kisten
  // fliegen: true = Level in der Luft: Raketen-Rucksack, Gewitterwolken statt Kisten
  // sonne: true = helle Sonne am Himmel, abgruende: true = kleine Bäume und Abgründe (reinfallen = Level von vorn, 0 Münzen)
  // schwertLiegt: true = hier steckt irgendwo ein Schwert im Boden: drüberlaufen und man hat es
  // monsterAufgabe: true = wer ein Monster berührt, bekommt danach eine Rechenaufgabe
  // monsterWarten: true = Monster laufen erst los, wenn sie fast im Bild sind
  // dschungel: true = Dschungel mit kleinen Palmen und Löwen (statt Monstern), die auf dich zurennen
  // grosseBlumen: true = riesige Blumen statt Kisten (drüberspringen!)
  // herbst: true = Herbstbäume im Hintergrund, Büsche und Rohre mit fleischfressender Pflanze
  // drachenLevel: true = Burg am Anfang, Drachenstatuen zum Drüberspringen, am Ende ein Vulkan mit dem Endboss
  // zombieLevel: true = Zombies, Steinklötze, fleischfressende Blumen (drauftreten = Level von vorn),
  //   ein Riesendrache (vorbei nur, wenn alle Drachen besiegt sind, sonst große Rechenaufgabe),
  //   eine Brücke über den Vulkan, die immer wieder kaputtgeht, und am Ende darfst du dir etwas aussuchen
  // drachen = wie viele Drachen im Level kommen
  // berge, huegel = Farben der Berge und Hügel im Hintergrund
  level: [
    { name: "Gras", tempo: 230, monsterTempo: 40, monster: 0.9, drachen: 1,
      himmel: "#7ec8ff", boden: "#5bbf4a", erde: "#a8743a", wolken: "rgba(255,255,255,0.85)",
      berge: "#a9d8c0", huegel: "#7cc96a" },
    { name: "Wiese", tempo: 260, monsterTempo: 55, monster: 1.3, drachen: 2, blumen: true, hotdogs: true, schwertLiegt: true,
      himmel: "#9ad3ff", boden: "#7ed957", erde: "#9a6b35", wolken: "rgba(255,255,255,0.9)",
      berge: "#b6dcb0", huegel: "#95dd6c" },
    { name: "Schnee", tempo: 290, monsterTempo: 70, monster: 1.8, drachen: 9, schnee: true, schneemaenner: true,
      himmel: "#c9dcef", boden: "#f7fbff", erde: "#a9bccf", wolken: "rgba(255,255,255,0.95)",
      berge: "#8fa9c8", huegel: "#dce8f4" },
    { name: "Luft", tempo: 300, monsterTempo: 50, monster: 0.6, drachen: 10, fliegen: true,
      himmel: "#6ec3ff", boden: "#ffffff", erde: "#e6f4ff", wolken: "rgba(255,255,255,0.95)",
      berge: "#cfe9ff", huegel: "#f4faff" },
    { name: "Sonne", tempo: 280, monsterTempo: 50, monster: 1.2, drachen: 3, sonne: true, abgruende: true, monsterAufgabe: true, monsterWarten: true,
      himmel: "#4fb3ff", boden: "#8be05a", erde: "#b07a3c", wolken: "rgba(255,255,255,0.75)",
      berge: "#c3e6a8", huegel: "#9fdc6a" },
    { name: "Herbst", tempo: 290, monsterTempo: 55, monster: 1.0, drachen: 4, herbst: true,
      himmel: "#8cc2e6", boden: "#b8b43c", erde: "#8a5a2b", wolken: "rgba(255,255,255,0.8)",
      berge: "#d9ab78", huegel: "#c9963f" },
    { name: "Blumen", tempo: 290, monsterTempo: 60, monster: 1.4, drachen: 3, blumen: true, grosseBlumen: true,
      himmel: "#a3d8ff", boden: "#6fd35a", erde: "#9a6b35", wolken: "rgba(255,255,255,0.9)",
      berge: "#f2c4de", huegel: "#a4e36c" },
    { name: "Dschungel", tempo: 290, monsterTempo: 150, monster: 1.0, drachen: 3, dschungel: true,
      monsterAufgabe: true, monsterWarten: true,
      himmel: "#86cfdc", boden: "#3fae49", erde: "#6b4a2b", wolken: "rgba(255,255,255,0.7)",
      berge: "#2f7d4a", huegel: "#45a052" },
    { name: "Drachen", tempo: 300, monsterTempo: 60, monster: 0.7, drachen: 15, drachenLevel: true,
      himmel: "#7a5a78", boden: "#7d6e66", erde: "#4a3a34", wolken: "rgba(90,70,80,0.7)",
      berge: "#4b3550", huegel: "#6e4a46" },
    { name: "Zombies", tempo: 300, monsterTempo: 70, monster: 1.3, drachen: 8, zombieLevel: true, schwertLiegt: true,
      himmel: "#6f8a7a", boden: "#4f9a3a", erde: "#4a3a2a", wolken: "rgba(200,210,200,0.75)",
      berge: "#3f5446", huegel: "#5a7a4c" },
  ],
  farben: {
    // Spielfigur
    haare: "#ff8c1a",     // orange
    tshirt: "#2f6fdb",    // blau
    hose: "#2e8b3a",      // grün
    haut: "#ffd2a8",
    schuhe: "#333",
    kiste: "#c98b3c",
    monster: "#8e44ad",   // lila
    drache: "#d62828",    // rot
    muenze: "#ffd23f",
  },
};

// ---------------------------------------------------------------------
//  Ab hier kommt die Technik
// ---------------------------------------------------------------------
const canvas = document.getElementById("spiel");
const H = 450;            // Spielwelt ist immer 450 hoch
const BODEN = 370;        // hier ist der Boden
let W = 800;              // Breite hängt vom Bildschirm ab (rechnet grafik.js aus)
let skala = 1;
let obenRand = 0;         // Platz über der Spielwelt (wenn das Gerät hochkant ist)
const MIN_BREITE = 520;   // so viel vom Level sieht man mindestens nebeneinander

const startSchicht = document.getElementById("start");
const aufgabeSchicht = document.getElementById("aufgabe");
const endeSchicht = document.getElementById("ende");

let spiel = null;         // aktueller Spielstand
let klasse = 3;
// Entwicklermodus (siehe entwickler.js): Figur nur für dieses Spiel, ohne Bestenliste
let entwicklerSpiel = false;
let entwicklerFigur = null;

// ---------- Level bauen ----------
function levelBauen(L) {
  const laenge = L.tempo * EINSTELLUNGEN.levelSekunden;
  // Zufallszahl, die bei jedem Spiel gleich ist (damit das Level immer gleich aussieht)
  const zufallFest = (n) => { const v = Math.sin(n * 12.9898 + L.tempo * 78.233) * 43758.5453; return v - Math.floor(v); };
  const kisten = [];
  const muenzen = [];
  const monster = [];
  const fragen = [];

  for (let i = 1; i <= EINSTELLUNGEN.aufgaben; i++) {
    fragen.push({ x: (laenge * i) / (EINSTELLUNGEN.aufgaben + 1), fertig: false });
  }
  const nahAnFrage = (x) => fragen.some((f) => Math.abs(f.x - x) < 300);
  const gewitter = [];
  const abgruende = [];
  const pflanzen = [];
  // Drachen-Level: am Ende ein Vulkan. Man läuft ihn hoch, oben wartet der Endboss.
  const vulkan = L.drachenLevel ? { fuss: laenge - 2400, hang: 800, hoehe: EINSTELLUNGEN.vulkanHoehe } : null;
  // Zombie-Level: hinten der Riesendrache, dann die Brücke über den Vulkan, dann die Belohnung
  const hauptEnde = L.zombieLevel ? laenge - 3600 : null;
  const strecke = vulkan ? vulkan.fuss : hauptEnde || laenge;   // bis hier ist das normale Level
  const ende = strecke - (vulkan || hauptEnde ? 300 : 400);       // bis hier stehen Kisten, Monster usw.
  if (strecke !== laenge) fragen.forEach((f, i) => { f.x = ((strecke - 600) * (i + 1)) / (fragen.length + 1); });

  let x = 700;
  let n = 0;
  if (L.fliegen) {
    // In der Luft: ?-Blöcke in verschiedenen Höhen, Gewitterwolken und Münzen zum Einsammeln
    fragen.forEach((f, i) => { f.y = [150, 260, 190, 300, 170][i % 5]; });
    while (x < laenge - 400) {
      if (!nahAnFrage(x)) {
        const y = 140 + zufallFest(n) * 200;            // Höhe der Gewitterwolke
        gewitter.push({ x, y, b: 96, h: 48 });
        // Münzen ober- oder unterhalb der Wolke
        const my = y > 240 ? y - 90 : y + 90;
        for (let k = 0; k < 5; k++) muenzen.push({ x: x - 40 + k * 34, y: my + Math.sin(k) * 10, weg: false });
        // Fliegendes Monster zwischen den Wolken (es flattert auf und ab)
        if (zufallFest(n + 300) < L.monster) {
          const hoehe = 190 + zufallFest(n + 400) * 140; // Füße des Monsters
          monster.push({ x: x + 190, y: hoehe, basisY: hoehe, flug: true, zeit: n, b: 40, h: 38, lebt: true, umfallen: 0 });
        }
      }
      n++;
      x += 330 + ((n * 137) % 220);
    }
  }
  while ((L.abgruende || L.herbst) && x < ende) {
    // Sonnen-Level: kleine Bäume und Abgründe. Herbst-Level: Büsche und Rohre mit Pflanze.
    // Dazwischen ab und zu ein Monster oder Münzen.
    if (!nahAnFrage(x)) {
      const art = n % 3;
      if (art === 0) {
        if (L.herbst) kisten.push({ x, b: 52, h: 40, rand: 6, busch: true });
        else kisten.push({ x, b: 40, h: 56, rand: 6, baum: true });
        const mitte = x + kisten[kisten.length - 1].b / 2;
        for (let k = -2; k <= 2; k++) muenzen.push({ x: mitte + k * 32, y: BODEN - 130 + Math.abs(k) * 18, weg: false });
      } else if (art === 1 && L.herbst) {
        // Rohr: aus dem kommt immer wieder eine fleischfressende Pflanze raus
        kisten.push({ x, b: 56, h: 60, rand: 4, rohr: true });
        pflanzen.push({ x: x + 28, rohrOben: BODEN - 60, zeit: (n * 1.3) % EINSTELLUNGEN.pflanzenTakt, raus: 0, weg: false });
        for (let k = -1; k <= 1; k++) muenzen.push({ x: x + 28 + k * 32, y: BODEN - 112 + Math.abs(k) * 14, weg: false });
      } else if (art === 1) {
        abgruende.push({ x, b: EINSTELLUNGEN.abgrundBreite });
        // Münzbogen über dem Abgrund: wer drüberspringt, sammelt sie ein
        for (let k = -1; k <= 1; k++) muenzen.push({ x: x + EINSTELLUNGEN.abgrundBreite / 2 + k * 32, y: BODEN - 110 + Math.abs(k) * 14, weg: false });
      } else if (zufallFest(n) < L.monster) {
        monster.push({ x: x + 60, b: 40, h: 38, lebt: true, umfallen: 0 });
      } else {
        for (let k = 0; k < 4; k++) muenzen.push({ x: x + k * 40, y: BODEN - 30, weg: false });
      }
    }
    n++;
    x += 380 + ((n * 137) % 260);
  }
  while (!L.fliegen && !L.abgruende && !L.herbst && x < ende) {
    if (!nahAnFrage(x)) {
      if (n % 2 === 0) {
        // Kiste mit Münzbogen darüber
        if (L.schneemaenner) kisten.push({ x, b: 44, h: 62, rand: 5, schneemann: true });
        else if (L.hotdogs) kisten.push({ x, b: 104, h: 48, rand: 6, hotdog: true }); // Riesen-Hotdog
        else if (L.dschungel) kisten.push({ x, b: 40, h: 50, rand: 8, palme: true }); // kleine Palme
        else if (L.grosseBlumen) kisten.push({ x, b: 57, h: 90, rand: 10, blume: (n / 2) % 4 }); // große Blume
        else if (L.drachenLevel) kisten.push({ x, b: 50, h: 70, rand: 9, statue: true }); // Drachenstatue
        else if (L.zombieLevel && (n / 2) % 2 === 1) kisten.push({ x, b: 50, h: 44, rand: 8, fressblume: true }); // fleischfressende Blume
        else if (L.zombieLevel) kisten.push({ x, b: 50, h: 50, rand: 3, steinklotz: true }); // Steinklotz
        else kisten.push({ x, b: 44, h: 44 });
        // ab "monster" über 1: manchmal noch ein Monster hinter der Kiste
        if (zufallFest(n + 100) < L.monster - 1) monster.push({ x: x + 230, b: 40, h: 38, lebt: true, umfallen: 0 });
        for (let k = -2; k <= 2; k++) {
          muenzen.push({ x: x + kisten[kisten.length - 1].b / 2 + k * 32, y: BODEN - 120 + Math.abs(k) * 18, weg: false });
        }
      } else if (zufallFest(n) < L.monster) {
        // Monster
        monster.push({ x: x + 60, b: 40, h: 38, lebt: true, umfallen: 0 });
      } else {
        // Münzreihe am Boden
        for (let k = 0; k < 4; k++) muenzen.push({ x: x + k * 40, y: BODEN - 30, weg: false });
      }
    }
    n++;
    x += 380 + ((n * 137) % 260); // Abstand wechselt, ist aber jedes Mal gleich
  }
  // Im Dschungel sind alle Monster Löwen (größer und schneller)
  if (L.dschungel) for (const m of monster) Object.assign(m, { loewe: true, b: 56, h: 46 });
  // Im Zombie-Level sind alle Monster Zombies
  if (L.zombieLevel) for (const m of monster) Object.assign(m, { zombie: true, b: 40, h: 60 });
  // Drachen kommen zwischen den ?-Blöcken
  const drachen = [];
  // gleichmäßig verteilt; wenn ein Drache kurz vor einem ?-Block käme, kommt er erst danach
  const D = L.drachen || 0;
  const drachenStrecke = strecke !== laenge ? strecke - 900 : laenge;  // am Vulkan/Riesendrachen kommen keine Drachen mehr
  for (let i = 0; i < D; i++) {
    let start = (drachenStrecke * (i + 1)) / (D + 1);
    for (const f of fragen) if (start > f.x - 1400 && start < f.x + 200) start = f.x + 250;
    drachen.push({ start, zustand: "wartet" });
  }
  // Schwert zum Finden: steckt in einer freien Stelle im Boden (alles drumherum wird weggeräumt)
  let schwertFund = null;
  // (Im Drachen-Level liegt eins vor dem Vulkan – aber nur für den, der noch keins hat.)
  if (L.schwertLiegt || vulkan) {
    let sx = vulkan ? vulkan.fuss - 200 : L.zombieLevel ? 1500 : laenge * 0.3;
    if (nahAnFrage(sx)) sx += 320;
    const frei = (o) => Math.abs((o.x + (o.b || 0) / 2) - sx) > 160;
    kisten.splice(0, kisten.length, ...kisten.filter(frei));
    monster.splice(0, monster.length, ...monster.filter((m) => Math.abs(m.x - sx) > 260));
    muenzen.splice(0, muenzen.length, ...muenzen.filter((m) => Math.abs(m.x - sx) > 60));
    schwertFund = { x: sx, weg: false };
  }
  // Vulkan: Münzen den Hang hoch, oben der Endboss, dahinter das Ziel
  let boss = null, ziel = laenge;
  if (vulkan) {
    const LV = { vulkan };
    for (let mx = vulkan.fuss + 60; mx < vulkan.fuss + vulkan.hang; mx += 70) muenzen.push({ x: mx, y: bodenBei(LV, mx) - 40, weg: false });
    boss = { x: vulkan.fuss + vulkan.hang + 900, halb: 70, leben: EINSTELLUNGEN.endbossSchlaege,
      wurfZeit: 2, wirft: 0, getroffen: 0, klotz: null, besiegt: false, fall: 0 };
    ziel = boss.x + 1800;
    // nach dem Endboss geht es noch ein Stück weiter: Münzbögen oben auf dem Vulkan
    const oben = BODEN - vulkan.hoehe;
    for (let mx = boss.x + 400; mx < ziel - 250; mx += 320) {
      for (let k = -2; k <= 2; k++) muenzen.push({ x: mx + k * 32, y: oben - 70 - (2 - Math.abs(k)) * 22, weg: false });
    }
  }
  // Zombie-Level: Riesendrache, Brücke über den Vulkan, Belohnung, dann das Ziel
  let riese = null, lava = null, wahlX = null;
  if (hauptEnde) {
    riese = { x: hauptEnde, zustand: "wartet", fliegt: 0 };
    const B = EINSTELLUNGEN.bruecke;
    lava = { x: hauptEnde + 500, b: B.bretter * B.breit, bretter: [] };
    for (let i = 0; i < B.bretter; i++) lava.bretter.push({ x: lava.x + i * B.breit, phase: (i * 0.45) % (B.da + B.weg) });
    // Münzbogen über der Brücke
    for (let mx = lava.x + 40; mx < lava.x + lava.b; mx += 90) muenzen.push({ x: mx, y: BODEN - 90, weg: false });
    wahlX = lava.x + lava.b + 150;
    // Belohnungs-Strecke: Münzen ganz oben (mit deiner neuen Kraft kommst du hin) und ein paar Zombies
    for (let mx = wahlX + 350, i = 0; mx < wahlX + 2400; mx += 260, i++) {
      const hoch = [BODEN - 40, BODEN - 160, BODEN - 260, BODEN - 200][i % 4];
      for (let k = 0; k < 4; k++) muenzen.push({ x: mx + k * 34, y: hoch - Math.sin(k) * 8, weg: false });
      if (i % 3 === 2) monster.push({ x: mx + 130, b: 40, h: 60, lebt: true, umfallen: 0, zombie: true });
    }
    ziel = wahlX + 2600;
  }
  return { laenge, kisten, muenzen, monster, fragen, drachen, gewitter, abgruende, pflanzen, schwertFund, vulkan, boss,
    riese, lava, wahlX, zeit: 0, ziel };
}

// Ist das Brett an dieser Stelle gerade da? (Die Brücke über den Vulkan geht immer wieder kaputt)
function brettZustand(b, zeit) {
  const B = EINSTELLUNGEN.bruecke;
  const t = (zeit + b.phase) % (B.da + B.weg);
  return { da: t < B.da, wackelt: t > B.da - 0.6 && t < B.da, weg: t - B.da };
}
function brueckeTraegt(LV, x) {
  const lava = LV.lava;
  if (!lava || x < lava.x + 8 || x > lava.x + lava.b - 8) return true;   // gar nicht über dem Vulkan
  const B = EINSTELLUNGEN.bruecke;
  // steht man auf einem Brett, das da ist? (etwas Spielraum an den Kanten)
  return lava.bretter.some((b) => x > b.x - 10 && x < b.x + B.breit + 10 && brettZustand(b, LV.zeit).da);
}

// Wo der Boden ist (überall gleich hoch, nur am Vulkan geht es bergauf)
function bodenBei(LV, x) {
  const v = LV && LV.vulkan;
  if (!v || x <= v.fuss) return BODEN;
  const t = Math.min(1, (x - v.fuss) / v.hang);
  return BODEN - v.hoehe * (1 - Math.cos(t * Math.PI)) / 2;
}

// ---------- Figuren: welche man hat und welche gerade spielt (merkt sich das Gerät) ----------
const FIGUR_SPEICHER = "brainimoxFiguren";
function figurenLaden() {
  try {
    const d = JSON.parse(localStorage.getItem(FIGUR_SPEICHER)) || {};
    return { besitz: Array.isArray(d.besitz) ? d.besitz : ["junge"], aktiv: d.aktiv || "junge" };
  } catch (e) { return { besitz: ["junge"], aktiv: "junge" }; }
}
const figurenStand = figurenLaden();
function figurenSpeichern() {
  try { localStorage.setItem(FIGUR_SPEICHER, JSON.stringify(figurenStand)); } catch (e) { /* egal */ }
}
function figur() {
  const id = entwicklerFigur || figurenStand.aktiv;
  return EINSTELLUNGEN.figuren.find((f) => f.id === id) || EINSTELLUNGEN.figuren[0];
}
function figurWaehlen(id) {
  entwicklerFigur = null;   // im Laden gewählt: gilt wieder die normale Figur
  figurenStand.aktiv = id;
  if (!figurenStand.besitz.includes(id)) figurenStand.besitz.push(id);
  figurenSpeichern();
  const f = figur();
  if (spiel) { if (f.schwert) spiel.schwert = true; if (f.ruestung) spiel.ruestung = true; }
  if (typeof figurNeuMalen === "function") figurNeuMalen();
}

function neuesSpiel(levelNr = 0, muenzen = 0, schwert = false, ruestung = false) {
  const L = EINSTELLUNGEN.level[levelNr];
  if (figur().schwert) schwert = true;     // Ritter hat sein Schwert immer dabei
  if (figur().ruestung) ruestung = true;   // Panzer hat seine Rüstung immer an
  spiel = {
    levelNr,
    L,
    level: levelBauen(L),
    x: 0,                 // wie weit das Männchen gelaufen ist
    y: BODEN,             // Füße des Männchens
    vy: 0,
    amBoden: true,
    muenzen,              // Münzen aus dem letzten Level nimmt man mit
    schwert,              // Schwert gefunden? (behält man fürs nächste Level)
    ruestung,             // Rüstung gekauft? Dann tut nichts mehr weh (keine Münzen weg)
    hauZeit: 0,           // > 0: der Junge schwingt gerade das Schwert
    autschZeit: 0,
    pause: false,         // Pause wegen Matheaufgabe
    angehalten: false,    // Pause-Knopf gedrückt
    fertig: false,
    texte: [],            // kleine fliegende Texte wie "+1"
  };
}

// ---------- Steuerung ----------
function springen() {
  if (!spiel || spiel.pause || spiel.angehalten || spiel.fertig) return;
  if (fliegtGerade(spiel)) { spiel.halten = true; return; } // Rakete an
  if (spiel.amBoden) {
    spiel.vy = -EINSTELLUNGEN.sprungKraft * (figur().sprung || 1) * (spiel.kraft === "springen" || spiel.tier === "tiger" ? EINSTELLUNGEN.hochSprung : 1);
    spiel.amBoden = false;
    spiel.halten = true;
    spiel.haltZeit = 0;
  } else if (!spiel.saltoGemacht) {
    // Salto! Einmal pro Sprung: nochmal hoch, einmal rumdrehen und ein Stück weiter fliegen
    spiel.vy = -EINSTELLUNGEN.saltoKraft * (figur().sprung || 1);
    spiel.saltoGemacht = true;
    spiel.saltoZeit = EINSTELLUNGEN.saltoZeit;
    spiel.haltZeit = EINSTELLUNGEN.haltenZeit; // Halten hilft beim Salto nicht mehr
  }
}
// Fliegen mit dem Raketen-Rucksack: im Luft-Level oder wenn man es sich am Ende von Level 10 aussucht
function fliegtGerade(s) {
  return s.L.fliegen || s.kraft === "fliegen" || s.tier === "biene";
}
// Solange man gedrückt hält, zieht die Schwerkraft schwächer und der Junge fliegt höher.
// So gilt: kurz drücken = kleiner Sprung, lange drücken = großer Sprung.
function loslassen() {
  if (spiel) spiel.halten = false;
}
// Schwert schwingen (nur wenn man eins hat)
function hauen() {
  if (!spiel || !spiel.schwert || spiel.pause || spiel.angehalten || spiel.fertig) return;
  if (spiel.hauZeit <= 0) { spiel.hauZeit = 0.35; spiel.hauNeu = true; }
}
const schwertKnopf = document.getElementById("schwertknopf");
schwertKnopf.addEventListener("pointerdown", (e) => { e.preventDefault(); hauen(); });
canvas.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  springen();
});
window.addEventListener("pointerup", loslassen);
window.addEventListener("pointercancel", loslassen);
window.addEventListener("keydown", (e) => {
  if (imLaden) { if (["Escape", "KeyL", "Enter"].includes(e.code)) ladenSchliessen(); return; }
  if (e.code === "KeyL") return ladenOeffnen();
  if (["KeyP", "Escape"].includes(e.code)) return pauseUmschalten();
  if (["KeyS", "KeyX", "Enter"].includes(e.code) && spiel && !spiel.pause) { e.preventDefault(); if (!e.repeat) hauen(); return; }
  if (["Space", "ArrowUp", "KeyW"].includes(e.code)) {
    e.preventDefault();
    if (!e.repeat) springen();
  }
});
window.addEventListener("keyup", (e) => {
  if (["Space", "ArrowUp", "KeyW"].includes(e.code)) loslassen();
});

document.querySelectorAll("[data-klasse]").forEach((knopf) => {
  knopf.addEventListener("click", () => {
    klasse = Number(knopf.dataset.klasse);
    entwicklerSpiel = false;
    if (entwicklerFigur) { entwicklerFigur = null; if (typeof figurNeuMalen === "function") figurNeuMalen(); }
    startSchicht.classList.add("versteckt");
    neuesSpiel();
  });
});
// ---------- Pause ----------
const pauseKnopf = document.getElementById("pauseknopf");
const pauseSchicht = document.getElementById("pause");
function pauseUmschalten() {
  if (!spiel || spiel.fertig || imLaden) return;
  spiel.angehalten = !spiel.angehalten;
  pauseSchicht.classList.toggle("versteckt", !spiel.angehalten);
}
pauseKnopf.addEventListener("click", pauseUmschalten);
document.getElementById("weiter").addEventListener("click", pauseUmschalten);
document.getElementById("abbrechen").addEventListener("click", () => {
  pauseSchicht.classList.add("versteckt");
  aufgabeSchicht.classList.add("versteckt");
  document.getElementById("kraftWahl").classList.add("versteckt");
  startSchicht.classList.remove("versteckt");
  spiel = null;
});
// Wenn man die App verlässt (z. B. Home-Taste), automatisch Pause machen
document.addEventListener("visibilitychange", () => {
  if (document.hidden && spiel && !spiel.angehalten && !spiel.fertig) pauseUmschalten();
});

// ---------- Laden: Rüstung und Figuren kaufen (🛒-Knopf oder Taste L, das Spiel wartet solange) ----------
const ladenSchicht = document.getElementById("laden");
const ladenKnopf = document.getElementById("ladenknopf");
const ladenMeldung = document.getElementById("ladenMeldung");
const WAREN = {
  ruestung: { knopf: document.getElementById("ruestungKaufen"), name: "🛡️ Rüstung", preis: () => EINSTELLUNGEN.ruestungPreis,
    gekauft: "Gekauft! Jetzt tut dir nichts mehr weh." },
};
let imLaden = false;
function ladenAnzeigen() {
  document.getElementById("ladenMuenzen").textContent = `Du hast ${spiel.muenzen} Münzen 🪙`;
  for (const [was, w] of Object.entries(WAREN)) {
    w.knopf.disabled = spiel[was];
    w.knopf.textContent = spiel[was] ? `${w.name}\nHast du schon ✓` : `${w.name}\n${w.preis()} 🪙`;
  }
  figurenAnzeigen();
}
function ladenOeffnen() {
  if (!spiel || spiel.fertig || spiel.pause || spiel.angehalten) return;
  imLaden = true;
  spiel.angehalten = true;
  ladenMeldung.textContent = "";
  ladenAnzeigen();
  ladenSchicht.classList.remove("versteckt");
}
function ladenSchliessen() {
  if (!imLaden) return;
  imLaden = false;
  ladenSchicht.classList.add("versteckt");
  if (spiel) spiel.angehalten = false;
}
for (const [was, w] of Object.entries(WAREN)) {
  w.knopf.addEventListener("click", () => {
    if (!spiel || spiel[was]) return;
    const preis = w.preis();
    if (spiel.muenzen < preis) {
      ladenMeldung.textContent = `Du brauchst ${preis} Münzen. Dir fehlen noch ${preis - spiel.muenzen}.`;
      return;
    }
    spiel.muenzen -= preis;
    spiel[was] = true;
    ladenAnzeigen();
    ladenMeldung.textContent = w.gekauft;
  });
}
// Figuren im Laden: kaufen (Preis siehe figurPreis) oder eine gekaufte auswählen
const figurenBox = document.getElementById("ladenFiguren");
function figurenAnzeigen() {
  figurenBox.innerHTML = "";
  for (const f of EINSTELLUNGEN.figuren) {
    const knopf = document.createElement("button");
    knopf.className = "figur";
    const hat = figurenStand.besitz.includes(f.id), aktiv = figur().id === f.id;
    if (aktiv) knopf.classList.add("aktiv");
    if (typeof figurBild === "function") {
      const img = document.createElement("img");
      img.src = figurBild(f);
      img.alt = "";
      knopf.appendChild(img);
    }
    const text = document.createElement("span");
    text.textContent = `${f.name}\n${f.kann}\n${aktiv ? "Spielst du ✓" : hat ? "Nehmen" : EINSTELLUNGEN.figurPreis + " 🪙"}`;
    knopf.appendChild(text);
    knopf.addEventListener("click", () => {
      if (aktiv) return;
      if (!hat) {
        if (spiel.muenzen < EINSTELLUNGEN.figurPreis) {
          ladenMeldung.textContent = `Du brauchst ${EINSTELLUNGEN.figurPreis} Münzen. Dir fehlen noch ${EINSTELLUNGEN.figurPreis - spiel.muenzen}.`;
          return;
        }
        spiel.muenzen -= EINSTELLUNGEN.figurPreis;
      }
      figurWaehlen(f.id);
      ladenAnzeigen();
      ladenMeldung.textContent = `Jetzt spielst du: ${f.name}! ${f.kann}.`;
    });
    figurenBox.appendChild(knopf);
  }
}
ladenKnopf.addEventListener("click", ladenOeffnen);
document.getElementById("ladenZurueck").addEventListener("click", ladenSchliessen);

document.getElementById("nochmal").addEventListener("click", () => {
  endeSchicht.classList.add("versteckt");
  if (spiel && EINSTELLUNGEN.level[spiel.levelNr + 1]) {
    neuesSpiel(spiel.levelNr + 1, spiel.muenzen, spiel.schwert, spiel.ruestung); // nächstes Level
  } else if (spiel) {
    // alle Level geschafft: Name eintippen, dann Bestenliste, dann zum Start
    const muenzen = spiel.muenzen;
    spiel = null;
    if (entwicklerSpiel) return startSchicht.classList.remove("versteckt"); // Entwicklermodus: keine Bestenliste
    nameEingeben(muenzen, klasse, () => startSchicht.classList.remove("versteckt"));
  }
});
document.getElementById("bestenlisteKnopf").addEventListener("click", () => {
  startSchicht.classList.add("versteckt");
  listeZeigen(null, () => startSchicht.classList.remove("versteckt"));
});
document.getElementById("vollbild").addEventListener("click", async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else {
      await document.documentElement.requestFullscreen();
      if (screen.orientation && screen.orientation.lock) await screen.orientation.lock("landscape");
    }
  } catch (e) {
    // manche Geräte (z. B. iPhone) können das nicht – egal
  }
});

// ---------- Matheaufgaben ----------
function zufall(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}
// Große Rechenaufgabe (Riesendrache): drei Zahlen
function aufgabeGross() {
  let text, loesung;
  if (klasse === 3) { const a = zufall(10, 40), b = zufall(10, 40), c = zufall(5, 20); text = `${a} + ${b} + ${c}`; loesung = a + b + c; }
  else { const a = zufall(3, 9), b = zufall(3, 9), c = zufall(10, 50); text = `${a} · ${b} + ${c}`; loesung = a * b + c; }
  return mitAntworten(text, loesung);
}
function aufgabeMachen() {
  let text, loesung;
  const art = zufall(0, klasse === 3 ? 2 : 3);
  if (klasse === 3) {
    if (art === 0) { const a = zufall(10, 60), b = zufall(5, 39); text = `${a} + ${b}`; loesung = a + b; }
    else if (art === 1) { const a = zufall(30, 99), b = zufall(5, a - 10); text = `${a} − ${b}`; loesung = a - b; }
    else { const a = zufall(2, 10), b = zufall(2, 10); text = `${a} · ${b}`; loesung = a * b; }
  } else {
    if (art === 0) { const a = zufall(10, 60) * 10, b = zufall(5, 39) * 10; text = `${a} + ${b}`; loesung = a + b; }
    else if (art === 1) { const a = zufall(30, 99) * 10, b = zufall(5, 25) * 10; text = `${a} − ${b}`; loesung = a - b; }
    else if (art === 2) { const a = zufall(11, 25), b = zufall(2, 6); text = `${a} · ${b}`; loesung = a * b; }
    else { const b = zufall(2, 9), l = zufall(2, 10); text = `${b * l} : ${b}`; loesung = l; }
  }
  return mitAntworten(text, loesung);
}
function mitAntworten(text, loesung) {
  const antworten = new Set([loesung]);
  const schritte = [1, 2, 10, -1, -2, -10, 5, -5];
  while (antworten.size < 3) {
    const v = loesung + schritte[zufall(0, schritte.length - 1)];
    if (v >= 0) antworten.add(v);
  }
  return { text, loesung, antworten: [...antworten].sort(() => Math.random() - 0.5) };
}

// drache = true: Aufgabe kommt vom Drachen (falsch = Münzen weg, richtig = nichts passiert)
// monster kann auch "riese" (Riesendrache) oder "lava" (in den Vulkan gefallen) sein.
// fertig(richtig) wird aufgerufen, sobald man geantwortet hat.
function aufgabeZeigen(drache = false, a = aufgabeMachen(), trefferWeg = 0, monster = false, fertig = null) {
  const dieses = spiel;
  dieses.pause = true;
  // monster: "monster" oder "loewe" (Aufgabe nach dem Berühren), sonst false
  const loewe = monster === "loewe", klotz = monster === "klotz", riese = monster === "riese", lava = monster === "lava";
  document.getElementById("frage").textContent = (drache || riese ? "🐉 " : loewe ? "🦁 " : klotz ? "🪨 " : lava ? "🌋 " : monster ? "👾 " : "") + `${a.text} = ?`;
  const meldung = document.getElementById("meldung");
  const wer = loewe ? "Ein Löwe hat dich gefangen!" : "Autsch, ein Monster!";
  meldung.textContent = drache ? `Getroffen! −${trefferWeg} Münzen 💥`
    : klotz ? `Der Mathe-Klotz hat dich getroffen! −${trefferWeg} Münzen 💥`
    : riese ? "Der Riesendrache lässt dich nur vorbei, wenn du das rechnest!"
    : lava ? "Du bist in den Vulkan gefallen! Rechne, dann darfst du nochmal 🌋"
    : monster ? (trefferWeg ? `${wer} −${trefferWeg} ${trefferWeg === 1 ? "Münze" : "Münzen"}` : `${loewe ? "Ein Löwe" : "Ein Monster"}! Deine Rüstung schützt dich 🛡️`) : "";
  const box = document.getElementById("antworten");
  box.innerHTML = "";
  let beantwortet = false;
  a.antworten.forEach((zahl) => {
    const knopf = document.createElement("button");
    knopf.className = "gross";
    knopf.textContent = zahl;
    knopf.addEventListener("click", () => {
      if (beantwortet) return;
      beantwortet = true;
      if (fertig) fertig(zahl === a.loesung);
      if (zahl === a.loesung && riese) {
        knopf.classList.add("richtig");
        meldung.textContent = "Richtig! Der Riesendrache fliegt weg 🐉";
      } else if (riese) {
        knopf.classList.add("falsch");
        meldung.textContent = `Fast! Richtig ist ${a.loesung}. Nochmal!`;
      } else if (zahl === a.loesung && drache) {
        knopf.classList.add("richtig");
        meldung.textContent = "Richtig! Der Drache fliegt weg 🐉";
      } else if (zahl === a.loesung && (monster || lava)) {
        knopf.classList.add("richtig");
        meldung.textContent = "Richtig! Weiter geht's 👍";
      } else if (zahl === a.loesung) {
        knopf.classList.add("richtig");
        meldung.textContent = `Super! +${EINSTELLUNGEN.bonusMuenzen} Münzen`;
        dieses.muenzen += EINSTELLUNGEN.bonusMuenzen;
      } else if (drache) {
        knopf.classList.add("falsch");
        const weg = Math.min(dieses.muenzen, EINSTELLUNGEN.drachenMuenzen);
        dieses.muenzen -= weg;
        meldung.textContent = `Falsch! −${weg} Münzen. Richtig ist ${a.loesung}`;
      } else {
        knopf.classList.add("falsch");
        meldung.textContent = `Fast! Richtig ist ${a.loesung}`;
      }
      setTimeout(() => {
        if (spiel !== dieses) return; // Spiel wurde inzwischen abgebrochen
        aufgabeSchicht.classList.add("versteckt");
        dieses.pause = false;
      }, 1500);
    });
    box.appendChild(knopf);
  });
  aufgabeSchicht.classList.remove("versteckt");
}

// ---------- Belohnung nach der Vulkan-Brücke: hoch springen, fliegen oder ein Tier werden ----------
// Jedes Tier kann etwas: tempo = so viel schneller, alle rennen (oder stechen) Zombies einfach um
const TIERE = {
  loewe: { name: "ein Löwe", ruf: "Roaar!", emoji: "🦁", tempo: 1.25, kann: "Du rennst Zombies um" },
  gepard: { name: "ein Gepard", ruf: "Zack!", emoji: "🐆", tempo: 1.6, kann: "Du bist super schnell" },
  tiger: { name: "ein Tiger", ruf: "Grrr!", emoji: "🐅", tempo: 1.2, kann: "Du springst super hoch" },
  biene: { name: "eine Biene", ruf: "Bzzz!", emoji: "🐝", tempo: 1, kann: "Du kannst fliegen und stechen" },
};
const kraftSchicht = document.getElementById("kraftWahl");
function kraftWahlZeigen() {
  document.getElementById("kraftKnoepfe").classList.remove("versteckt");
  document.getElementById("tierKnoepfe").classList.add("versteckt");
  kraftSchicht.classList.remove("versteckt");
}
function kraftNehmen(kraft, tier, text) {
  if (!spiel || spiel.kraft) return;
  spiel.kraft = kraft;
  if (tier) spiel.tier = tier;
  kraftSchicht.classList.add("versteckt");
  spiel.texte.push({ text: "+0 " + text, x: spiel.x + 200, y: BODEN - 200, zeit: 2.5 });
  spiel.pause = false;
}
document.querySelectorAll("[data-kraft]").forEach((knopf) => {
  knopf.addEventListener("click", () => {
    const kraft = knopf.dataset.kraft;
    if (kraft === "tier") {
      // erst noch aussuchen, welches Tier
      document.getElementById("kraftKnoepfe").classList.add("versteckt");
      document.getElementById("tierKnoepfe").classList.remove("versteckt");
      return;
    }
    kraftNehmen(kraft, null, { springen: "Jetzt springst du super hoch! 🦘", fliegen: "Jetzt kannst du fliegen! 🚀" }[kraft]);
  });
});
document.querySelectorAll("[data-tier]").forEach((knopf) => {
  knopf.addEventListener("click", () => {
    const T = TIERE[knopf.dataset.tier];
    kraftNehmen("tier", knopf.dataset.tier, `Du bist ${T.name}! ${T.ruf} ${T.emoji}`);
  });
});

// ---------- Spiel-Logik ----------
const MANN_X = 160;       // wo das Männchen auf dem Bildschirm steht
function aktualisieren(dt) {
  pauseKnopf.classList.toggle("versteckt", !spiel || spiel.fertig);
  ladenKnopf.classList.toggle("versteckt", !spiel || spiel.fertig);
  schwertKnopf.classList.toggle("versteckt", !spiel || !spiel.schwert || spiel.fertig || imLaden || spiel.kraft === "tier");
  if (!spiel || spiel.pause || spiel.angehalten || spiel.fertig) return;
  const s = spiel;
  // wer in den Abgrund fällt, läuft nicht mehr weiter; rueck = wird gerade vom Endboss zurückgeschubst
  s.level.zeit += dt;
  if (!s.faellt) s.x += (s.L.tempo * (s.tier ? TIERE[s.tier].tempo : 1) - (s.rueck || 0)) * dt;
  if (s.rueck > 0) s.rueck = Math.max(0, s.rueck - 1500 * dt);
  const boden = bodenBei(s.level, s.x);
  if (fliegtGerade(s)) {
    // Raketen-Rucksack: drücken = hoch, loslassen = langsam runter
    const E = EINSTELLUNGEN;
    s.vy += (s.halten ? -E.raketenKraft * (figur().sprung || 1) + E.flugSchwerkraft : E.flugSchwerkraft) * dt;
    s.vy = Math.max(-E.flugTempoMax, Math.min(E.flugTempoMax, s.vy));
    s.y += s.vy * dt;
    if (s.y < 130) { s.y = 130; s.vy = Math.max(0, s.vy); }  // nicht oben aus dem Bild fliegen
    s.amBoden = s.y >= BODEN;
    if (s.amBoden) { s.y = BODEN; s.vy = Math.min(0, s.vy); }
  } else {
    let schwerkraft = EINSTELLUNGEN.schwerkraft;
    if (s.halten && s.vy < 0 && s.haltZeit < EINSTELLUNGEN.haltenZeit) {
      schwerkraft *= EINSTELLUNGEN.haltenSchwerkraft;
      s.haltZeit += dt;
    }
    if (s.saltoZeit > 0) { schwerkraft *= EINSTELLUNGEN.saltoSchwerkraft; s.saltoZeit -= dt; }
    s.vy += schwerkraft * dt;
    s.y += s.vy * dt;
    // Abgrund: steht man mit dem ganzen Körper drüber, gibt es keinen Boden mehr
    if (s.y >= boden && !s.faellt && s.level.abgruende.some((g) => s.x > g.x + 14 && s.x < g.x + g.b - 14)) {
      s.faellt = true;
      s.amBoden = false;
    }
    // Brücke über den Vulkan: ist das Brett unter dir weg, fällst du in die Lava
    if (s.y >= boden && !s.faellt && !brueckeTraegt(s.level, s.x)) {
      s.faellt = true;
      s.inLava = true;
      s.amBoden = false;
    }
    if (s.faellt && s.inLava) {
      if (s.y > BODEN + 110) {
        // In den Vulkan gefallen: Rechenaufgabe, dann geht es vor der Brücke nochmal los
        Object.assign(s, { x: s.level.lava.x - 160, y: BODEN, vy: 0, faellt: false, inLava: false, amBoden: true, autschZeit: 1 });
        effekt("drache", s.x + 160, BODEN);
        aufgabeZeigen(false, aufgabeMachen(), 0, "lava");
        return;
      }
    } else if (s.faellt) {
      if (s.y > BODEN + 170) {
        // Reingefallen: das Level fängt nochmal von vorn an, mit 0 Münzen
        neuesSpiel(s.levelNr, 0, s.schwert, s.ruestung);
        spiel.texte.push({ text: "Reingefallen! Nochmal von vorn", x: spiel.x + 120, y: BODEN - 150, zeit: 2.5 });
        effekt("level", 0, 0);
        return;
      }
    } else if (s.y >= boden) { s.y = boden; s.vy = 0; s.amBoden = true; s.saltoGemacht = false; s.saltoZeit = 0; }
  }
  if (s.autschZeit > 0) s.autschZeit -= dt;
  if (s.hauZeit > 0) s.hauZeit -= dt;

  // Männchen als Kasten: Breite 30, Höhe 70
  const links = s.x - 15, rechts = s.x + 15, oben = s.y - 70;

  for (const m of s.level.muenzen) {
    if (!m.weg && Math.abs(m.x - s.x) < 28 && m.y > oben - 14 && m.y < s.y + 14) {
      m.weg = true;
      const plus = figur().muenzen || 1;   // Jäger bekommt mehr
      s.muenzen += plus;
      effekt("muenze", m.x, m.y);
      s.texte.push({ text: "+" + plus, x: m.x, y: m.y, zeit: 0.7 });
    }
  }
  const autsch = (anzahl = EINSTELLUNGEN.autschMuenzen, wort = "Autsch!", trotzRuestung = false) => {
    s.autschZeit = 1;
    if (s.ruestung && !trotzRuestung) { s.texte.push({ text: "+0 Pling! 🛡️", x: s.x, y: oben - 10, zeit: 1 }); return; }
    const weg = Math.min(s.muenzen, anzahl);
    s.muenzen -= weg;
    s.texte.push({ text: weg ? `${wort} −${weg}` : wort, x: s.x, y: oben - 10, zeit: 1 });
  };
  for (const k of s.level.kisten) {
    const r = k.rand || 0;
    if (s.autschZeit <= 0 && rechts > k.x + r && links < k.x + k.b - r && s.y > BODEN - k.h + 4) {
      if (k.fressblume) {
        // Fleischfressende Blume: draufgetreten = gefressen. Das Level fängt nochmal von vorn an (auch mit Rüstung)
        k.schnapp = 1;
        neuesSpiel(s.levelNr, 0, s.schwert, s.ruestung);
        spiel.texte.push({ text: "Gefressen! Nochmal von vorn", x: spiel.x + 120, y: BODEN - 150, zeit: 2.5 });
        effekt("level", 0, 0);
        return;
      }
      if (k.steinklotz) { autsch(EINSTELLUNGEN.steinklotzMuenzen, "Bumm!", true); continue; }
      autsch(k.schneemann ? EINSTELLUNGEN.schneemannMuenzen : k.hotdog ? EINSTELLUNGEN.hotdogMuenzen : EINSTELLUNGEN.autschMuenzen);
    }
  }
  // Schwert finden (Wiese): drüberlaufen oder drüberspringen, dann hat man es (man kann es nicht verpassen)
  const fund = s.level.schwertFund;
  if (fund && !fund.weg && !s.schwert && rechts > fund.x - 14 && links < fund.x + 14) { // auch beim Drüberspringen
    fund.weg = true;
    s.schwert = true;
    effekt("monster", fund.x, BODEN - 40);
    s.texte.push({ text: "Schwert gefunden! ⚔️", x: s.x + 260, y: BODEN - 170, zeit: 2.5 }); // etwas vor dir, damit man es lesen kann
  }
  // Fleischfressende Pflanzen (Herbst): kommen immer wieder aus dem Rohr. Wer sie berührt, wird gebissen!
  for (const p of s.level.pflanzen) {
    if (p.weg) continue;
    p.zeit += dt;
    const phase = (p.zeit % EINSTELLUNGEN.pflanzenTakt) / EINSTELLUNGEN.pflanzenTakt;
    // drin – kommt hoch – ist draußen – geht wieder rein
    p.raus = phase < 0.4 ? 0 : phase < 0.5 ? (phase - 0.4) / 0.1 : phase < 0.85 ? 1 : phase < 0.95 ? (0.95 - phase) / 0.1 : 0;
    if (p.beissZeit > 0) p.beissZeit -= dt;
    if (p.raus < 0.25) continue;
    const kopf = p.rohrOben - EINSTELLUNGEN.pflanzenHoehe * p.raus;
    // Schwert: Pflanze wird abgehauen
    if (s.hauZeit > 0 && p.x - 20 < rechts + 55 && p.x + 20 > links && s.y > kopf - 40 && oben < p.rohrOben) {
      p.weg = true;
      effekt("monster", p.x, kopf);
      s.muenzen += EINSTELLUNGEN.monsterMuenzen;
      s.texte.push({ text: `+${EINSTELLUNGEN.monsterMuenzen} Zack!`, x: p.x, y: kopf - 20, zeit: 1 });
      continue;
    }
    if (s.autschZeit <= 0 && rechts > p.x - 18 && links < p.x + 18 && s.y > kopf + 6 && oben < p.rohrOben) {
      p.beissZeit = 0.4;
      autsch(EINSTELLUNGEN.pflanzenMuenzen, "Gebissen!");
    }
  }
  // Gewitterwolken in der Luft: nicht berühren!
  for (const g of s.level.gewitter) {
    if (s.autschZeit <= 0 && Math.abs(g.x - s.x) < g.b / 2 + 10 && oben < g.y + g.h / 2 - 6 && s.y > g.y - g.h / 2 + 6) {
      autsch(EINSTELLUNGEN.gewitterMuenzen);
      effekt("blitz", s.x, s.y - 40);
    }
  }
  // Monster: laufen auf dich zu. Von oben draufspringen = Monster fällt um!
  for (const m of s.level.monster) {
    if (!m.lebt) { m.umfallen += dt; continue; }
    // Sonnen-Level: Monster laufen erst los, wenn sie fast im Bild sind (sonst fallen alle vorher in die Abgründe)
    if (s.L.monsterWarten && !m.los) { if (m.x - s.x > W + 100) continue; m.los = true; }
    m.x -= s.L.monsterTempo * dt;
    // Monster laufen auch in den Abgrund und fallen rein
    if (!m.flug && s.level.abgruende.some((g) => m.x > g.x + 10 && m.x < g.x + g.b - 10)) { m.lebt = false; m.reingefallen = true; continue; }
    if (m.flug) { m.zeit += dt; m.y = m.basisY + Math.sin(m.zeit * 2.5) * 25; } // flattert auf und ab
    const fuss = m.flug ? m.y : BODEN;
    const kopf = fuss - m.h;
    const besiegtMuenzen = m.zombie ? EINSTELLUNGEN.zombieMuenzen : EINSTELLUNGEN.monsterMuenzen;
    // Als Löwe rennst du Monster und Zombies einfach um
    if (s.kraft === "tier" && m.x - m.b / 2 < rechts + 10 && m.x + m.b / 2 > links && s.y > kopf && oben < fuss) {
      m.lebt = false;
      effekt("monster", m.x, kopf);
      s.muenzen += besiegtMuenzen;
      s.texte.push({ text: `+${besiegtMuenzen} ${TIERE[s.tier].ruf}`, x: m.x, y: kopf - 20, zeit: 1 });
      continue;
    }
    // Schwert: Monster direkt vor dir wird umgehauen
    if (s.hauZeit > 0 && m.x - m.b / 2 < rechts + 55 && m.x + m.b / 2 > links && s.y > kopf - 40 && oben < fuss + 30) {
      m.lebt = false;
      effekt("monster", m.x, kopf);
      s.muenzen += besiegtMuenzen;
      s.texte.push({ text: `+${besiegtMuenzen} Zack!`, x: m.x, y: kopf - 20, zeit: 1 });
      continue;
    }
    if (rechts <= m.x - m.b / 2 || links >= m.x + m.b / 2 || s.y <= kopf || oben >= fuss) continue;
    if (s.vy > 0 && s.y < kopf + 24) {
      m.lebt = false;
      effekt("monster", m.x, kopf);
      s.vy = -450;            // kleiner Hüpfer nach dem Draufspringen
      s.amBoden = false;
      s.halten = false;
      s.muenzen += besiegtMuenzen;
      s.texte.push({ text: `+${besiegtMuenzen}`, x: m.x, y: kopf - 20, zeit: 1 });
    } else if (s.autschZeit <= 0) {
      const vorher = s.muenzen;
      if (m.loewe) autsch(EINSTELLUNGEN.loewenMuenzen, "Gefangen!");
      else autsch();
      if (s.L.monsterAufgabe) {
        // Sonne und Dschungel: nach dem Autsch kommt eine Rechenaufgabe
        aufgabeZeigen(false, aufgabeMachen(), vorher - s.muenzen, m.loewe ? "loewe" : "monster");
        return;
      }
    }
  }
  // Drachen: fliegen von rechts rein und schießen eine Kugel mit einer Matheaufgabe auf dich.
  // Springst du drüber, bist du ausgewichen. Trifft sie dich, musst du die Aufgabe lösen.
  // (Drachen und Kugeln leben in Bildschirm-Koordinaten: sie fliegen mit dir mit.)
  for (const d of s.level.drachen) {
    if (d.zustand === "wartet") {
      if (s.x < d.start) continue;
      d.zustand = "kommt"; d.sx = W + 80; d.sy = 120; d.zeit = 0;
    }
    if (d.zustand === "weg") continue;
    d.zeit += dt;
    if (d.zustand === "kommt") {
      d.sx += (W - 110 - d.sx) * Math.min(1, dt * 3);
      if (d.zeit > 1.3) {
        d.zustand = "schiesst";
        const a = aufgabeMachen();
        d.kugel = { aufgabe: a, ax: d.sx - 45, ay: d.sy + 10, t: 0, zielY: fliegtGerade(s) ? s.y - 35 : BODEN - 35 };
        d.kugel.x = d.kugel.ax; d.kugel.y = d.kugel.ay;
      }
    } else if (d.zustand === "schiesst") {
      const k = d.kugel;
      k.t += dt / EINSTELLUNGEN.drachenFlugzeit;
      // fliegt auf Bauchhöhe zu dir und dann weiter nach links
      k.x = k.ax + (MANN_X - k.ax) * k.t;
      k.y = k.ay + (k.zielY - k.ay) * Math.min(1, k.t);
      // Mit dem Schwert: Kugel ist nah genug → zurück zum Drachen hauen!
      const reichweite = figur().drachen ? 160 : 95;  // Jäger trifft die Kugel schon von weiter weg
      if (s.hauZeit > 0 && k.x > MANN_X - 20 && k.x < MANN_X + reichweite && k.y > s.y - 120 && k.y < s.y + 20) {
        d.zustand = "zurueck";
        k.zx = k.x; k.zy = k.y; k.t = 0;
        s.texte.push({ text: "+0 Zack! ⚔️", x: s.x, y: s.y - 100, zeit: 1 });
        continue;
      }
      const getroffen = Math.abs(k.x - MANN_X) < 15 + 20 && k.y > s.y - 70 - 18 && k.y < s.y + 10;
      if (getroffen) {
        d.zustand = "fliegtWeg";
        const weg = s.ruestung ? 0 : Math.min(s.muenzen, EINSTELLUNGEN.drachenTrefferMuenzen);
        s.muenzen -= weg;
        s.texte.push({ text: weg ? `Getroffen! −${weg}` : "Getroffen!", x: s.x, y: s.y - 100, zeit: 1.5 });
        aufgabeZeigen(true, k.aufgabe, weg);
        return;
      }
      if (k.x < MANN_X - 60) {
        d.zustand = "fliegtWeg";
        s.texte.push({ text: "+0 Ausgewichen!", x: s.x, y: s.y - 100, zeit: 1 });
      }
    } else if (d.zustand === "zurueck") {
      // Kugel fliegt zurück zum Drachen
      const k = d.kugel;
      k.t += dt / 0.45;
      k.x = k.zx + (d.sx - k.zx) * Math.min(1, k.t);
      k.y = k.zy + (d.sy - k.zy) * Math.min(1, k.t);
      if (k.t >= 1) {
        d.zustand = "besiegt"; d.fall = 0; d.besiegt = true;
        effekt("drache", s.x - MANN_X + d.sx, d.sy);
        const plus = EINSTELLUNGEN.drachenBesiegtMuenzen * (figur().drachen || 1);
        s.muenzen += plus;
        s.texte.push({ text: `+${plus} Drache besiegt!`, x: s.x - MANN_X + d.sx, y: d.sy - 30, zeit: 1.5 });
      }
    } else if (d.zustand === "besiegt") {
      // Drache trudelt nach unten und verschwindet
      d.fall += dt;
      d.sy += 260 * dt;
      d.sx -= 60 * dt;
      if (d.sy > BODEN + 80) d.zustand = "weg";
    } else if (d.zustand === "fliegtWeg") {
      d.sx += 260 * dt; d.sy -= 140 * dt;
      if (d.sx > W + 120) d.zustand = "weg";
    }
  }
  // Riesendrache (Level 10): lässt dich nur vorbei, wenn du alle Drachen besiegt hast – sonst große Rechenaufgabe
  const R = s.level.riese;
  if (R && R.zustand === "fliegt") R.fliegt += dt;
  else if (R && s.x > R.x - 170) {
    s.x = R.x - 170;
    const besiegt = s.level.drachen.filter((d) => d.besiegt).length, alle = s.level.drachen.length;
    if (besiegt === alle) {
      R.zustand = "fliegt";
      s.texte.push({ text: "+0 Alle Drachen besiegt! Er fliegt weg 🐉", x: s.x + 60, y: BODEN - 200, zeit: 2.5 });
    } else {
      aufgabeZeigen(false, aufgabeGross(), 0, "riese", (richtig) => { if (richtig) R.zustand = "fliegt"; });
      return;
    }
  }
  // Über die Brücke geschafft: jetzt darfst du dir etwas aussuchen
  if (s.level.wahlX && !s.kraftGewaehlt && s.x > s.level.wahlX) {
    s.kraftGewaehlt = true;
    s.pause = true;
    kraftWahlZeigen();
    return;
  }

  // Endboss oben auf dem Vulkan: wirft Mathe-Klötze und lässt dich nicht vorbei.
  // Nur mit 50 Schwerthieben ist er besiegt.
  const B = s.level.boss;
  if (B && !B.besiegt) {
    const bBoden = bodenBei(s.level, B.x);
    if (B.getroffen > 0) B.getroffen -= dt;
    if (B.wirft > 0) B.wirft -= dt;
    const aktiv = B.x - s.x < W - MANN_X + 40;   // erst wenn man ihn sieht
    if (aktiv && !B.klotz) {
      B.wurfZeit -= dt;
      if (B.wurfZeit <= 0.8 && B.wirft <= 0) B.wirft = 1.1;    // Arme hoch: gleich kommt ein Klotz!
      if (B.wurfZeit <= 0) {
        B.wurfZeit = EINSTELLUNGEN.endbossWurfTakt;
        // Klotz fliegt aus den Händen, plumpst vor dem Endboss auf den Boden und rollt auf dich zu
        B.klotz = { aufgabe: aufgabeMachen(), x: B.x - 90, y: bBoden - 230, vy: -150, vx: -320 };
      }
    }
    const k = B.klotz;
    if (k) {
      k.vy += 1400 * dt;
      k.x += k.vx * dt;
      k.y += k.vy * dt;
      const kb = bodenBei(s.level, k.x) - 24;
      if (k.y > kb) { k.y = kb; k.vy = 0; }
      // Trifft der Klotz dich? (Drüberspringen = ausgewichen)
      if (rechts > k.x - 30 && links < k.x + 30 && s.y > k.y - 22 && oben < k.y + 22) {
        B.klotz = null;
        const weg = Math.min(s.muenzen, EINSTELLUNGEN.endbossKlotzMuenzen);
        s.muenzen -= weg;
        s.autschZeit = 1;
        effekt("drache", k.x, k.y);
        s.texte.push({ text: weg ? `Klotz! −${weg}` : "Klotz!", x: s.x, y: s.y - 100, zeit: 1.5 });
        aufgabeZeigen(false, k.aufgabe, weg, "klotz");
        return;
      }
      if (k.x < s.x - W) B.klotz = null;   // weit hinter dir: weg damit
    }
    // Schwerthieb: jeder neue Schlag in seiner Nähe zählt einmal
    const vorne = B.x - B.halb;
    if (s.hauZeit > 0 && s.hauNeu && rechts + 55 > vorne) {
      s.hauNeu = false;
      B.leben--;
      B.getroffen = 0.15;
      s.rueck = 700;
      effekt("monster", vorne + 10, s.y - 50);
      if (B.leben <= 0) {
        B.besiegt = true;
        B.klotz = null;
        effekt("drache", B.x, bBoden - 150);
        s.muenzen += EINSTELLUNGEN.endbossMuenzen;
        s.texte.push({ text: `+${EINSTELLUNGEN.endbossMuenzen} Endboss besiegt! 🏆`, x: B.x - 120, y: bBoden - 200, zeit: 3 });
      } else {
        s.texte.push({ text: `+0 Zack! Noch ${B.leben}`, x: vorne - 10, y: s.y - 110, zeit: 0.8 });
      }
    }
    // Vorbei kommst du nicht: wer reinläuft, wird zurückgeschubst
    if (!B.besiegt && rechts > vorne) {
      s.x = vorne - 15;
      if (!(s.rueck > 0)) {
        s.rueck = 600;
        s.texte.push({ text: s.schwert ? "+0 Hau zu! ⚔️" : "+0 Bumm!", x: s.x, y: s.y - 100, zeit: 0.8 });
      }
    }
  }
  if (B && B.besiegt) B.fall += dt;

  // ?-Blöcke hängen in der Luft: Man muss hochspringen und sie mit dem Kopf berühren
  for (const f of s.level.fragen) {
    if (f.fertig) continue;
    const blockUnten = (f.y || BODEN - EINSTELLUNGEN.fragezeichenHoehe) + 28;
    const blockOben = blockUnten - 56;
    if (rechts > f.x - 28 && links < f.x + 28 && oben < blockUnten && s.y > blockOben) {
      f.fertig = true;
      s.vy = Math.max(s.vy, 0); // Kopf stößt an: nicht weiter nach oben
      aufgabeZeigen();
      return;
    }
    if (links > f.x + 28) {
      f.fertig = true;
      f.verpasst = true;
      s.texte.push({ text: "Verpasst!", x: f.x, y: blockOben - 20, zeit: 1 });
    }
  }
  for (const t of s.texte) { t.zeit -= dt; t.y -= 40 * dt; }
  s.texte = s.texte.filter((t) => t.zeit > 0);

  if (s.x >= s.level.ziel) {
    if (EINSTELLUNGEN.level[s.levelNr + 1]) {
      // Kein "Weiter"-Knopf: einfach in die nächste Welt weiterlaufen
      neuesSpiel(s.levelNr + 1, s.muenzen, s.schwert, s.ruestung);
      Object.assign(spiel, { y: s.y, vy: s.vy, amBoden: s.amBoden, halten: s.halten, haltZeit: s.haltZeit });
      effekt("level", 0, 0);
      return;
    }
    s.fertig = true;
    document.getElementById("endeTitel").textContent = "Alle Level geschafft! 🏆";
    document.getElementById("ergebnis").textContent = `Du hast ${s.muenzen} Münzen gesammelt! 🪙`;
    document.getElementById("nochmal").textContent = entwicklerSpiel ? "Zum Start" : "Name eintragen ✏️";
    if (entwicklerSpiel) document.getElementById("ergebnis").textContent += " (Entwicklermodus: kein Eintrag in die Bestenliste)";
    setTimeout(() => endeSchicht.classList.remove("versteckt"), 600);
  }
}

// Das Malen (Grafik) steht in grafik.js. Dort läuft auch die Spiel-Schleife.
