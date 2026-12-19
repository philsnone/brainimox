// =====================================================================
//  BRAINIMOX – Grafik mit der Spiel-Engine Phaser
//  Hier wird alles gemalt. Die Spielregeln stehen in game.js.
//
//  Trick für flüssiges Spielen: Alle Figuren (Junge, Monster, Drachen,
//  Münzen ...) werden beim Start EINMAL als Bilder gemalt. Danach schiebt
//  die Grafikkarte (WebGL) nur noch fertige Bilder herum. Das ist schnell,
//  auch wenn noch viele neue Sachen dazukommen.
// =====================================================================

let ctx = null;            // Malstift, nur beim Bilder-Malen am Anfang
let TS = 3;                // so viel feiner werden die Bilder gemalt (für scharfe Bilder)
const ANKER = {};          // wo bei jedem Bild der "Griff" ist (z. B. die Füße)
const LAUF_BILDER = 24;    // so viele Bilder hat das Laufen vom Jungen
const MONSTER_BILDER = 16; // so viele Bilder hat das Laufen der Monster
const DRACHE_BILDER = 16;  // so viele Bilder hat der Flügelschlag
const SCHRIFT = '"Fredoka", "Trebuchet MS", system-ui, sans-serif';
let spielEngine = null;
let pixelDichte = 1;

// ---------- Hilfen ----------
function farbeZahl(farbe) {
  // "#ff8800" oder "rgba(...)" → Zahl für Phaser
  return Phaser.Display.Color.ValueToColor(farbe).color;
}
function farbeAlpha(farbe) {
  const m = /rgba\([^)]*,\s*([\d.]+)\)/.exec(farbe);
  return m ? Number(m[1]) : 1;
}
// Farbe heller (menge > 0) oder dunkler (menge < 0) machen
function mischen(farbe, menge) {
  const c = Phaser.Display.Color.ValueToColor(farbe);
  const ziel = menge > 0 ? 255 : 0, m = Math.abs(menge);
  const t = (v) => Math.round(v + (ziel - v) * m);
  return `rgb(${t(c.red)},${t(c.green)},${t(c.blue)})`;
}
function verlauf(y1, y2, farben) {
  const g = ctx.createLinearGradient(0, y1, 0, y2);
  farben.forEach((f, i) => g.addColorStop(i / (farben.length - 1), f));
  return g;
}

// Ein Bild malen und in Phaser speichern.
// w, h = Größe; ax, ay = Griff-Punkt (dort ist 0,0 beim Malen)
function textur(szene, key, w, h, ax, ay, mal, ts = TS) {
  const c = document.createElement("canvas");
  c.width = Math.ceil(w * ts);
  c.height = Math.ceil(h * ts);
  ctx = c.getContext("2d");
  ctx.scale(ts, ts);
  ctx.translate(ax, ay);
  mal();
  // Altes Bild merken: Wer es noch benutzt, bekommt gleich das neue.
  // (Sonst zeigt ein Bild ins Leere und das Spiel stürzt ab – schwarzer Bildschirm.)
  const alt = szene.textures.exists(key) ? szene.textures.get(key) : null;
  if (alt) szene.textures.remove(key);
  szene.textures.addCanvas(key, c);
  ANKER[key] = { x: ax / w, y: ay / h, ts };
  if (alt && szene.children) {
    for (const o of szene.children.list) {
      if (o.texture === alt && o.setTexture) o.setTexture(key);
    }
  }
}
function bild(szene, key, x = 0, y = 0) {
  const a = ANKER[key];
  return szene.add.image(x, y, key).setOrigin(a.x, a.y).setScale(1 / a.ts);
}

// =====================================================================
//  Die Figuren malen (passiert nur einmal beim Start)
// =====================================================================
function glied(ax, ay, bx, by, cx, cy, farbe1, farbe2, dicke) {
  // Arm oder Bein: zwei Stücke (oben + unten), z. B. Ärmel und Hand
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = dicke;
  ctx.strokeStyle = farbe1;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  ctx.strokeStyle = farbe2;
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(cx, cy); ctx.stroke();
}

// Der Junge: orange Haare, blaues T-Shirt, grüne Hose. Füße sind bei 0,0.
// fig = welche Figur (andere Farben und Zubehör wie Stirnband, Umhang, Kappe)
function zeichneJunge(lauf, inLuft, fig = figur(), mitSchwert = false) {
  const F = Object.assign({}, EINSTELLUNGEN.farben, fig.farben || {});
  const x = 0, y = 0;
  const s = inLuft ? 0.9 : Math.sin(lauf);        // Schwung von Armen und Beinen
  const huefte = y - 28, schulter = y - 50;
  const flattern = inLuft ? 3 : Math.sin(lauf * 2) * 2;
  const Z = fig.zubehoer || "#e23b3b";            // Farbe vom Zubehör

  if (fig.extra === "umhang") {
    // Umhang hinten, weht nach links
    ctx.fillStyle = verlauf(schulter, huefte + 6, [Z, mischen(Z, -0.35)]);
    ctx.beginPath();
    ctx.moveTo(x - 6, schulter - 2);
    ctx.quadraticCurveTo(x - 22, schulter + 10, x - 24 + flattern, huefte + 8);
    ctx.lineTo(x - 8, huefte + 2);
    ctx.lineTo(x + 4, schulter);
    ctx.closePath();
    ctx.fill();
  }

  const bein = (w, hinten) => {
    const hose = hinten ? mischen(F.hose, -0.2) : F.hose;
    const knieX = x + Math.sin(w) * 11, knieY = huefte + 12;
    const fussX = knieX + Math.sin(w - 0.6) * 9, fussY = Math.min(y - 3, knieY + 13);
    glied(x, huefte, knieX, knieY, fussX, fussY, hose, hose, 8);
    ctx.fillStyle = hinten ? mischen(F.schuhe, -0.2) : F.schuhe;
    ctx.beginPath(); ctx.ellipse(fussX + 3, fussY + 1, 6, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  };
  const arm = (w, hinten) => {
    const tshirt = hinten ? mischen(F.tshirt, -0.2) : F.tshirt;
    const haut = hinten ? mischen(F.haut, -0.2) : F.haut;
    const ellX = x + Math.sin(w) * 9, ellY = schulter + 11;
    const handX = ellX + 5 + Math.sin(w) * 3, handY = ellY + 9;
    glied(x, schulter + 2, ellX, ellY, handX, handY, tshirt, haut, 6);
    ctx.fillStyle = haut;
    ctx.beginPath(); ctx.arc(handX, handY, 3.5, 0, Math.PI * 2); ctx.fill();
  };

  // hinterer Arm und hinteres Bein (etwas dunkler, weil sie hinten sind)
  arm(-s * 0.9, true);
  bein(-s * 0.8, true);

  // T-Shirt (Körper) mit leichtem Licht von oben
  ctx.fillStyle = verlauf(schulter - 3, huefte + 3, [mischen(F.tshirt, 0.18), F.tshirt]);
  ctx.beginPath();
  ctx.roundRect(x - 9, schulter - 3, 18, huefte - schulter + 6, 6);
  ctx.fill();

  bein(s * 0.8, false);

  // Kopf
  const kopfY = y - 61;
  ctx.fillStyle = F.haut;
  ctx.beginPath(); ctx.arc(x + 1, kopfY, 10, 0, Math.PI * 2); ctx.fill();
  // rote Bäckchen
  ctx.fillStyle = "rgba(255,120,120,0.35)";
  ctx.beginPath(); ctx.arc(x + 6, kopfY + 4, 2.6, 0, Math.PI * 2); ctx.fill();
  // Haare (oben und hinten am Kopf, ein bisschen strubbelig)
  ctx.fillStyle = F.haare;
  ctx.beginPath();
  ctx.arc(x, kopfY - 1, 10.5, Math.PI * 0.95, Math.PI * 2.05);
  ctx.lineTo(x + 9, kopfY - 4);
  ctx.lineTo(x + 2, kopfY - 6);
  ctx.lineTo(x - 4, kopfY - 3);
  ctx.lineTo(x - 9, kopfY + 5);
  ctx.closePath();
  ctx.fill();
  for (const [dx, dy] of [[-7, -9], [-2, -12], [4, -11]]) {
    ctx.beginPath();
    ctx.moveTo(x + dx - 3, kopfY - 7);
    ctx.lineTo(x + dx, kopfY + dy - 4);
    ctx.lineTo(x + dx + 4, kopfY - 7);
    ctx.fill();
  }
  // Glanz in den Haaren
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x, kopfY - 1, 7.5, Math.PI * 1.15, Math.PI * 1.45); ctx.stroke();
  // Auge und Mund
  ctx.fillStyle = "#222";
  ctx.beginPath(); ctx.arc(x + 5, kopfY + 1, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#222";
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x + 5, kopfY + 4, 3, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();

  if (fig.extra === "stirnband") {
    // Stirnband mit zwei Bändern, die nach hinten wehen
    ctx.fillStyle = Z;
    ctx.beginPath(); ctx.roundRect(x - 10, kopfY - 6, 21, 4.5, 2); ctx.fill();
    ctx.strokeStyle = Z; ctx.lineWidth = 2.5; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 9, kopfY - 4); ctx.quadraticCurveTo(x - 16, kopfY - 6 + flattern, x - 21, kopfY - 2 + flattern);
    ctx.moveTo(x - 9, kopfY - 3); ctx.quadraticCurveTo(x - 15, kopfY + flattern, x - 19, kopfY + 4 + flattern);
    ctx.stroke();
  }
  if (fig.extra === "kappe") {
    // Jäger-Kappe mit Schirm nach vorne und Feder
    ctx.fillStyle = Z;
    ctx.beginPath(); ctx.arc(x, kopfY - 3, 10.5, Math.PI, 0); ctx.fill();
    ctx.fillStyle = mischen(Z, -0.25);
    ctx.beginPath(); ctx.roundRect(x - 2, kopfY - 5, 17, 4, 2); ctx.fill();
    ctx.strokeStyle = fig.feder || "#ffd23f"; ctx.lineWidth = 2.2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x - 6, kopfY - 9); ctx.quadraticCurveTo(x - 12, kopfY - 20, x - 4, kopfY - 22); ctx.stroke();
  }

  // vorderer Arm: mit Schwert hält er still nach vorn (Hand genau am Schwertgriff), sonst schwingt er mit
  arm(mitSchwert ? SCHWERT_ARM : s * 0.9, false);
}

// Wenn man ein Schwert hat, steht der vordere Arm so (Hand bei x 9, y -30 = am Schwertgriff)
const SCHWERT_ARM = Math.asin(1 / 3);
// Alle Bilder vom Jungen (für die gerade gewählte Figur) malen.
// Die Bilder mit Schwert in der Hand kommen erst dazu, wenn man ein Schwert hat (spart Speicher).
let jungeSDa = false;
function jungeBilder(szene, vorne, mitSchwert) {
  for (let i = 0; i < LAUF_BILDER; i++) {
    textur(szene, vorne + i, 70, 92, 35, 84, () => zeichneJunge((i / LAUF_BILDER) * Math.PI * 2, false, figur(), mitSchwert));
  }
  textur(szene, vorne + "Luft", 70, 92, 35, 84, () => zeichneJunge(0, true, figur(), mitSchwert));
}
function jungeSMalen(szene) {
  jungeBilder(szene, "jungeS", true);
  jungeSDa = true;
}
function jungeMalen(szene) {
  jungeBilder(szene, "junge", false);
  // alte Schwert-Bilder (von der vorigen Figur) weg; sie werden bei Bedarf neu gemalt
  if (jungeSDa) {
    if (G.junge && G.junge.texture.key.startsWith("jungeS")) G.junge.setTexture("jungeLuft");
    for (let i = 0; i < LAUF_BILDER; i++) szene.textures.remove("jungeS" + i);
    szene.textures.remove("jungeSLuft");
    jungeSDa = false;
  }
  // Faust, die über dem Schwertgriff liegt (sieht aus, als ob er ihn festhält)
  const haut = Object.assign({}, EINSTELLUNGEN.farben, figur().farben || {}).haut;
  textur(szene, "faust", 10, 10, 5, 5, () => {
    ctx.fillStyle = haut; ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = mischen(haut, -0.25); ctx.lineWidth = 0.8; ctx.stroke();
  });
}
// Wird aufgerufen, wenn man im Laden eine andere Figur nimmt
function figurNeuMalen() {
  if (!G.szene) return;
  jungeMalen(G.szene);
  if (G.junge) G.junge.setTexture("jungeLuft");
}
// Kleines Bild einer Figur für den Laden (wird einmal gemalt und gemerkt)
const figurBilder = {};
function figurBild(fig) {
  if (figurBilder[fig.id]) return figurBilder[fig.id];
  const alt = ctx;
  const c = document.createElement("canvas");
  c.width = 140; c.height = 184;
  ctx = c.getContext("2d");
  ctx.scale(2, 2); ctx.translate(35, 86);
  zeichneJunge(0.7, false, fig);
  if (fig.ruestung) {
    // Rüstung auf eigenes Bild malen (bei dunkler Rüstung abdunkeln), dann drauflegen
    const r = document.createElement("canvas");
    r.width = 140; r.height = 184;
    const haupt = ctx;
    ctx = r.getContext("2d");
    ctx.scale(2, 2); ctx.translate(35, 86);
    zeichneRuestung();
    if (fig.dunkleRuestung) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = "rgba(20,20,24,0.72)";
      ctx.fillRect(0, 0, 140, 184);
    }
    ctx = haupt;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(r, 0, 0);
  }
  if (fig.schwert) { ctx.setTransform(2, 0, 0, 2, 70 + 18, 172 - 64); ctx.rotate(-0.5); zeichneSchwert(); }
  ctx = alt;
  return (figurBilder[fig.id] = c.toDataURL());
}

// Flügel für fliegende Monster (linker Flügel, Gelenk bei 0,0; der rechte ist gespiegelt)
function zeichneFluegel() {
  const F = EINSTELLUNGEN.farben;
  ctx.fillStyle = verlauf(-20, 8, [mischen(F.monster, 0.35), mischen(F.monster, -0.2)]);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-14, -26, -34, -18);
  ctx.quadraticCurveTo(-28, -10, -32, -4);
  ctx.quadraticCurveTo(-22, -4, -24, 4);
  ctx.quadraticCurveTo(-12, 0, 0, 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = mischen(F.monster, -0.4);
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(-30, -16); ctx.moveTo(0, 3); ctx.lineTo(-28, -3); ctx.stroke();
}

// Monster: lila, mit Hörnchen und Zähnen. Füße bei 0,0 (auf dem Boden).
function zeichneMonster(wackeln, lebt) {
  const F = EINSTELLUNGEN.farben;
  const b = 40, h = 38;
  // Füße (wackeln beim Laufen)
  ctx.fillStyle = mischen(F.monster, -0.45);
  ctx.beginPath(); ctx.ellipse(-9 + wackeln, -3, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(9 - wackeln, -3, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
  // Körper mit Licht von oben
  ctx.fillStyle = verlauf(-h, 0, [mischen(F.monster, 0.25), F.monster, mischen(F.monster, -0.15)]);
  ctx.beginPath();
  ctx.moveTo(-b / 2, -4);
  ctx.lineTo(-b / 2, -h + b / 2);
  ctx.arc(0, -h + b / 2, b / 2, Math.PI, 0);
  ctx.lineTo(b / 2, -4);
  ctx.closePath();
  ctx.fill();
  // Hörnchen
  ctx.fillStyle = mischen(F.monster, 0.1);
  ctx.beginPath();
  ctx.moveTo(-12, -h + 4); ctx.lineTo(-15, -h - 8); ctx.lineTo(-5, -h + 1);
  ctx.moveTo(12, -h + 4); ctx.lineTo(15, -h - 8); ctx.lineTo(5, -h + 1);
  ctx.fill();
  // Glanzpunkt
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  ctx.beginPath(); ctx.ellipse(-10, -h + 8, 5, 3, -0.5, 0, Math.PI * 2); ctx.fill();
  // Augen (schauen nach links, zum Spieler)
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(-8, -h + 17, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(6, -h + 17, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#222";
  if (lebt) {
    ctx.beginPath(); ctx.arc(-10, -h + 18, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(4, -h + 18, 2.5, 0, Math.PI * 2); ctx.fill();
  } else {
    // X-Augen
    ctx.strokeStyle = "#222"; ctx.lineWidth = 2;
    for (const ax of [-8, 6]) {
      ctx.beginPath();
      ctx.moveTo(ax - 3, -h + 14); ctx.lineTo(ax + 3, -h + 20);
      ctx.moveTo(ax + 3, -h + 14); ctx.lineTo(ax - 3, -h + 20);
      ctx.stroke();
    }
  }
  // Mund mit Zähnen
  ctx.fillStyle = "#2c0f3a";
  ctx.beginPath(); ctx.roundRect(-11, -h + 27, 20, 6, 2); ctx.fill();
  ctx.fillStyle = "#fff";
  for (const zx of [-9, -3, 3]) {
    ctx.beginPath(); ctx.moveTo(zx, -h + 27); ctx.lineTo(zx + 4, -h + 27); ctx.lineTo(zx + 2, -h + 31); ctx.fill();
  }
}

// Drache: fliegt, schlägt mit den Flügeln, schaut nach links zu dir
function zeichneDrache(schlag) {
  const F = EINSTELLUNGEN.farben;
  const rot = F.drache, dunkel = mischen(F.drache, -0.45);
  ctx.strokeStyle = dunkel;
  ctx.lineWidth = 2;
  ctx.lineJoin = "round";
  // Flügel hinten
  ctx.fillStyle = mischen(rot, -0.15);
  ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(25, -30 - schlag * 22); ctx.lineTo(40, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
  // Schwanz
  ctx.fillStyle = rot;
  ctx.beginPath(); ctx.moveTo(25, 4); ctx.quadraticCurveTo(55, 0, 62, -14); ctx.lineTo(56, 2); ctx.quadraticCurveTo(50, 14, 22, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffd23f";
  ctx.beginPath(); ctx.moveTo(62, -14); ctx.lineTo(70, -16); ctx.lineTo(64, -6); ctx.fill();
  // Körper
  ctx.fillStyle = verlauf(-13, 17, [mischen(rot, 0.2), rot, mischen(rot, -0.2)]);
  ctx.beginPath(); ctx.ellipse(8, 2, 28, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Bauch
  ctx.fillStyle = "#ffcf70";
  ctx.beginPath(); ctx.ellipse(6, 8, 18, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Hals und Kopf
  ctx.fillStyle = rot;
  ctx.beginPath(); ctx.ellipse(-24, -12, 16, 12, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-34, -14); ctx.lineTo(-52, -8); ctx.lineTo(-50, 0); ctx.lineTo(-30, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
  // Nasenloch
  ctx.fillStyle = dunkel;
  ctx.beginPath(); ctx.arc(-47, -6, 1.3, 0, Math.PI * 2); ctx.fill();
  // Hörner
  ctx.fillStyle = "#ffd23f";
  ctx.beginPath(); ctx.moveTo(-20, -22); ctx.lineTo(-14, -36); ctx.lineTo(-12, -20); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-28, -22); ctx.lineTo(-26, -34); ctx.lineTo(-20, -22); ctx.fill();
  // Auge
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(-28, -15, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#222";
  ctx.beginPath(); ctx.arc(-29.5, -15, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(-30.2, -16, 0.8, 0, Math.PI * 2); ctx.fill();
  // Flügel vorne
  ctx.fillStyle = mischen(rot, -0.08);
  ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(14, -38 - schlag * 26); ctx.lineTo(30, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
}

// Endboss: halb Drache, halb Monster, rot und lila, ohne Schnauze, böse (Füße unten Mitte bei 0,0), schaut nach links.
// arme = wie hoch die Arme sind (0 = unten, 1 = hoch zum Werfen). Gemalt in Größe 1, im Spiel groß.
function zeichneEndboss(arme) {
  const lila = "#7d3c98", lilaHell = "#a55bc9", lilaDunkel = "#4a1a63";
  const rot = "#d62828", rotDunkel = "#7a0e0e";
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  // Flügel hinten (rot, wie bei einer Fledermaus)
  const fluegel = (sx, hoch) => {
    ctx.fillStyle = verlauf(-230, -90, [rot, rotDunkel]);
    ctx.strokeStyle = rotDunkel; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(20, -125);
    ctx.lineTo(20 + sx * 45, -215 - hoch);
    ctx.lineTo(20 + sx * 110, -190 - hoch);
    ctx.quadraticCurveTo(20 + sx * 90, -160, 20 + sx * 110, -140);
    ctx.quadraticCurveTo(20 + sx * 78, -132, 20 + sx * 85, -108);
    ctx.quadraticCurveTo(20 + sx * 50, -115, 30, -95);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(50,0,0,0.55)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(20, -125); ctx.lineTo(20 + sx * 110, -190 - hoch); ctx.moveTo(20, -125); ctx.lineTo(20 + sx * 110, -140); ctx.stroke();
    // Kralle oben am Flügel
    ctx.fillStyle = "#fff3c4";
    ctx.beginPath(); ctx.moveTo(20 + sx * 45, -215 - hoch); ctx.lineTo(20 + sx * 40, -228 - hoch); ctx.lineTo(20 + sx * 52, -214 - hoch); ctx.fill();
  };
  fluegel(1, 0); fluegel(-0.55, 10);
  // Schwanz mit Stacheln und Spitze
  ctx.fillStyle = rot; ctx.strokeStyle = rotDunkel; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(45, -55); ctx.quadraticCurveTo(105, -40, 122, -72); ctx.lineTo(114, -45); ctx.quadraticCurveTo(95, -12, 45, -25); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#2a0d0d";
  ctx.beginPath(); ctx.moveTo(122, -72); ctx.lineTo(138, -82); ctx.lineTo(128, -58); ctx.closePath(); ctx.fill();
  for (const [x, y] of [[70, -46], [88, -48], [104, -56]]) { ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x, y - 11); ctx.lineTo(x + 5, y); ctx.fill(); }
  // Beine mit schwarzen Krallen
  for (const bx of [-22, 30]) {
    ctx.fillStyle = lilaDunkel;
    ctx.beginPath(); ctx.roundRect(bx - 15, -34, 30, 32, 8); ctx.fill();
    ctx.fillStyle = "#1a0a1f";
    for (const k of [-11, 0, 11]) { ctx.beginPath(); ctx.moveTo(bx + k - 4, -3); ctx.lineTo(bx + k - 9, 3); ctx.lineTo(bx + k + 2, -1); ctx.fill(); }
  }
  // Körper: großes lila Monster
  ctx.fillStyle = verlauf(-175, -20, [lilaHell, lila, lilaDunkel]);
  ctx.beginPath(); ctx.moveTo(-58, -25); ctx.lineTo(-58, -115); ctx.arc(5, -115, 63, Math.PI, 0); ctx.lineTo(68, -25); ctx.quadraticCurveTo(5, -10, -58, -25); ctx.fill();
  ctx.strokeStyle = lilaDunkel; ctx.lineWidth = 3; ctx.stroke();
  // roter Bauch mit Drachen-Streifen
  ctx.fillStyle = verlauf(-90, -25, ["#e05252", rot]);
  ctx.beginPath(); ctx.ellipse(2, -55, 34, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = rotDunkel; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-26 + i * 3, -70 + i * 14); ctx.quadraticCurveTo(2, -64 + i * 14, 30 - i * 3, -70 + i * 14); ctx.stroke(); }
  // rote Zacken auf Rücken und Kopf
  ctx.fillStyle = rot; ctx.strokeStyle = rotDunkel; ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const w = Math.PI * (1.12 + i * 0.12), x = 5 + Math.cos(w) * 63, y = -115 + Math.sin(w) * 63;
    ctx.beginPath(); ctx.moveTo(x - 8, y + 3); ctx.lineTo(x + Math.cos(w) * 20, y + Math.sin(w) * 20); ctx.lineTo(x + 8, y + 3); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // große schwarze Hörner
  ctx.fillStyle = verlauf(-225, -160, ["#555", "#111"]); ctx.strokeStyle = "#000"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-36, -160); ctx.quadraticCurveTo(-70, -185, -58, -222); ctx.quadraticCurveTo(-46, -190, -18, -172); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(22, -172); ctx.quadraticCurveTo(26, -205, 50, -222); ctx.quadraticCurveTo(38, -195, 40, -166); ctx.fill(); ctx.stroke();
  // dunkler Schatten über den Augen
  ctx.fillStyle = "rgba(40,0,50,0.45)";
  ctx.beginPath(); ctx.ellipse(-16, -150, 40, 18, 0, 0, Math.PI * 2); ctx.fill();
  // böse leuchtende Augen (gelb-rot, schmale Pupille)
  for (const [ax, ay] of [[-32, -148], [2, -150]]) {
    ctx.fillStyle = "rgba(255,60,0,0.35)"; ctx.beginPath(); ctx.arc(ax, ay, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = verlauf(ay - 10, ay + 10, ["#fff36b", "#ff7b00"]);
    ctx.beginPath(); ctx.moveTo(ax - 13, ay - 4); ctx.quadraticCurveTo(ax, ay - 12, ax + 13, ay - 2); ctx.quadraticCurveTo(ax, ay + 12, ax - 13, ay - 4); ctx.fill();
    ctx.fillStyle = "#111"; ctx.beginPath(); ctx.ellipse(ax - 3, ay, 2.2, 7, 0, 0, Math.PI * 2); ctx.fill();
  }
  // dicke böse Augenbrauen (V-Form)
  ctx.strokeStyle = "#1a0a1f"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-50, -168); ctx.lineTo(-18, -155); ctx.moveTo(-12, -156); ctx.lineTo(20, -170); ctx.stroke();
  // großes Maul mit spitzen Zähnen (keine Schnauze)
  ctx.fillStyle = "#2a0505"; ctx.strokeStyle = rotDunkel; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-50, -126); ctx.quadraticCurveTo(-16, -116, 20, -128); ctx.quadraticCurveTo(14, -96, -16, -94); ctx.quadraticCurveTo(-44, -96, -50, -126); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#e0303a"; // Zunge
  ctx.beginPath(); ctx.ellipse(-16, -101, 14, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff";
  for (let i = 0; i < 6; i++) { // obere Zähne
    const x = -44 + i * 11, y = -124 + Math.abs(i - 2.5) * 1.2;
    ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x, y + (i === 0 || i === 5 ? 15 : 9)); ctx.lineTo(x + 4, y); ctx.fill();
  }
  for (let i = 0; i < 5; i++) { // untere Zähne
    const x = -38 + i * 11, y = -97;
    ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x, y - 8); ctx.lineTo(x + 4, y); ctx.fill();
  }
  // Arme mit Krallen (hoch zum Werfen oder unten)
  for (const [sx, sy] of [[-52, -90], [56, -90]]) {
    const r = sx < 0 ? -1 : 1, ex = sx + r * 16, ey = sy - 18 - arme * 72;
    ctx.strokeStyle = lilaDunkel; ctx.lineWidth = 18;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.fillStyle = lila; ctx.beginPath(); ctx.arc(ex, ey, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1a0a1f";
    for (const k of [-1, 0, 1]) {
      const w = -Math.PI / 2 + k * 0.6 + (arme > 0.5 ? 0 : Math.PI);
      const kx = ex + Math.cos(w) * 10, ky = ey + Math.sin(w) * 10;
      ctx.beginPath(); ctx.moveTo(kx - 3, ky); ctx.lineTo(ex + Math.cos(w) * 22, ey + Math.sin(w) * 22); ctx.lineTo(kx + 3, ky); ctx.fill();
    }
  }
}
// Großer Steinklotz, den der Endboss wirft (Mitte bei 0,0; die Aufgabe steht als Text darauf)
function zeichneKlotz() {
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.beginPath(); ctx.roundRect(-44, -30, 92, 66, 10); ctx.fill();
  ctx.fillStyle = verlauf(-34, 34, ["#b9b2a8", "#8d857a", "#6b645b"]);
  ctx.beginPath(); ctx.roundRect(-46, -34, 92, 66, 10); ctx.fill();
  ctx.strokeStyle = "#4e4740"; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = "rgba(60,50,40,0.5)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-40, -10); ctx.lineTo(-30, -4); ctx.lineTo(-34, 8); ctx.moveTo(30, 20); ctx.lineTo(38, 10); ctx.lineTo(44, 14); ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  ctx.beginPath(); ctx.roundRect(-40, -30, 40, 8, 4); ctx.fill();
}

// Drachenstatue aus Stein (links unten bei 0,0): Sockel und ein sitzender Drache, schaut nach links
function zeichneStatue() {
  const stein = "#9a948e", hell = "#c4beb6", dunkel = "#5e5954";
  // Sockel
  ctx.fillStyle = verlauf(-18, 0, [hell, dunkel]);
  ctx.beginPath(); ctx.roundRect(2, -18, 50, 18, 3); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.fillRect(2, -6, 50, 6);
  ctx.strokeStyle = dunkel; ctx.lineWidth = 1.5; ctx.strokeRect(5, -15, 44, 10);
  ctx.save(); ctx.translate(27, -18);
  ctx.fillStyle = verlauf(-56, 0, [hell, stein, dunkel]);
  ctx.strokeStyle = dunkel; ctx.lineWidth = 2;
  // Schwanz um den Sockel
  ctx.beginPath(); ctx.moveTo(10, -4); ctx.quadraticCurveTo(26, -2, 22, -16); ctx.lineTo(18, -14); ctx.quadraticCurveTo(20, -6, 6, -8); ctx.fill();
  // Flügel (zusammengefaltet, nach oben)
  ctx.beginPath(); ctx.moveTo(2, -30); ctx.lineTo(16, -58); ctx.lineTo(20, -40); ctx.lineTo(14, -24); ctx.closePath(); ctx.fill(); ctx.stroke();
  // Körper (sitzt)
  ctx.beginPath(); ctx.ellipse(2, -16, 14, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Hals und Kopf
  ctx.beginPath(); ctx.moveTo(-6, -26); ctx.quadraticCurveTo(-10, -40, -6, -46); ctx.lineTo(4, -44); ctx.quadraticCurveTo(2, -34, 6, -26); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-2, -52); ctx.lineTo(-20, -48); ctx.quadraticCurveTo(-24, -44, -19, -41); ctx.lineTo(-2, -40); ctx.quadraticCurveTo(6, -46, -2, -52); ctx.fill(); ctx.stroke();
  // Hörner, Auge
  ctx.fillStyle = dunkel;
  ctx.beginPath(); ctx.moveTo(0, -51); ctx.lineTo(6, -60); ctx.lineTo(4, -49); ctx.fill();
  ctx.beginPath(); ctx.arc(-8, -47, 1.8, 0, Math.PI * 2); ctx.fill();
  // Vorderbeine
  ctx.fillStyle = stein;
  ctx.beginPath(); ctx.roundRect(-10, -12, 7, 12, 2); ctx.fill(); ctx.stroke();
  // Licht oben
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  ctx.beginPath(); ctx.ellipse(-2, -24, 5, 8, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Die Drachenburg (links unten bei 0,0): Türme, Mauer, Tor und rote Fahnen
function zeichneBurg() {
  const stein = "#77707c", hell = "#9a93a0", dunkel = "#4a4450", dach = "#a3202a";
  const mauer = (x, y, b, h) => {
    ctx.fillStyle = verlauf(y, y + h, [hell, stein, dunkel]);
    ctx.fillRect(x, y, b, h);
    // Steinreihen
    ctx.strokeStyle = "rgba(40,30,50,0.35)"; ctx.lineWidth = 1.5;
    for (let yy = y + 14, r = 0; yy < y + h; yy += 14, r++) {
      ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + b, yy); ctx.stroke();
      for (let xx = x + (r % 2 ? 10 : 22); xx < x + b; xx += 24) { ctx.beginPath(); ctx.moveTo(xx, yy - 14); ctx.lineTo(xx, yy); ctx.stroke(); }
    }
    // Zinnen
    ctx.fillStyle = hell;
    for (let xx = x; xx < x + b - 4; xx += 16) ctx.fillRect(xx, y - 10, 10, 10);
  };
  const fenster = (x, y) => {
    ctx.fillStyle = "#2a1c22"; ctx.beginPath(); ctx.moveTo(x - 6, y + 14); ctx.lineTo(x - 6, y); ctx.arc(x, y, 6, Math.PI, 0); ctx.lineTo(x + 6, y + 14); ctx.fill();
    ctx.fillStyle = "rgba(255,150,40,0.85)"; ctx.fillRect(x - 3, y + 2, 6, 10);
  };
  const turm = (x, b, h) => {
    mauer(x, -h, b, h);
    ctx.fillStyle = verlauf(-h - 70, -h, ["#d33a44", dach]);
    ctx.beginPath(); ctx.moveTo(x - 8, -h - 10); ctx.lineTo(x + b / 2, -h - 80); ctx.lineTo(x + b + 8, -h - 10); ctx.closePath(); ctx.fill();
    // Fahne oben
    ctx.strokeStyle = "#333"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + b / 2, -h - 80); ctx.lineTo(x + b / 2, -h - 108); ctx.stroke();
    ctx.fillStyle = "#d62828";
    ctx.beginPath(); ctx.moveTo(x + b / 2, -h - 108); ctx.quadraticCurveTo(x + b / 2 - 14, -h - 104, x + b / 2 - 26, -h - 100); ctx.lineTo(x + b / 2, -h - 92); ctx.fill();
    fenster(x + b / 2, -h + 40);
    fenster(x + b / 2, -h + 100);
  };
  mauer(70, -150, 320, 150);
  turm(10, 90, 220);
  turm(370, 90, 220);
  turm(185, 90, 270);
  // Tor
  ctx.fillStyle = "#1e1418";
  ctx.beginPath(); ctx.moveTo(195, 0); ctx.lineTo(195, -70); ctx.arc(230, -70, 35, Math.PI, 0); ctx.lineTo(265, 0); ctx.fill();
  ctx.strokeStyle = "#5a5058"; ctx.lineWidth = 3;
  for (let xx = 203; xx < 265; xx += 12) { ctx.beginPath(); ctx.moveTo(xx, -95); ctx.lineTo(xx, -30); ctx.stroke(); }
  for (let yy = -88; yy < -30; yy += 14) { ctx.beginPath(); ctx.moveTo(197, yy); ctx.lineTo(263, yy); ctx.stroke(); }
  // große rote Banner mit gelbem Drachen-Auge
  for (const bx of [110, 320]) {
    ctx.fillStyle = "#b0182a";
    ctx.beginPath(); ctx.moveTo(bx - 16, -130); ctx.lineTo(bx + 16, -130); ctx.lineTo(bx + 16, -60); ctx.lineTo(bx, -70); ctx.lineTo(bx - 16, -60); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd23f";
    ctx.beginPath(); ctx.ellipse(bx, -102, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#111"; ctx.beginPath(); ctx.ellipse(bx, -102, 2, 6, 0, 0, Math.PI * 2); ctx.fill();
  }
}

// Vulkan-Gestein (Füllung von oben y nach unten)
function vulkanStein(punkte, unten) {
  ctx.fillStyle = verlauf(-160, unten, ["#5e4a44", "#3e302c", "#241a18"]);
  ctx.beginPath(); ctx.moveTo(punkte[0][0], unten);
  for (const [x, y] of punkte) ctx.lineTo(x, y);
  ctx.lineTo(punkte[punkte.length - 1][0], unten); ctx.closePath(); ctx.fill();
  // heller Rand oben
  ctx.strokeStyle = "#7d6a62"; ctx.lineWidth = 5;
  ctx.beginPath(); punkte.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + 2) : ctx.moveTo(x, y + 2))); ctx.stroke();
}
// Der Hang vom Vulkan (Boden bei 0, oben bei -hoehe; links unten bei 0,0)
function zeichneVulkanHang(B, hoehe) {
  const punkte = [];
  for (let x = 0; x <= B; x += 8) punkte.push([x, -hoehe * (1 - Math.cos((x / B) * Math.PI)) / 2]);
  vulkanStein(punkte, 200);
  // Lava fließt den Hang runter
  for (const [start, breite] of [[B * 0.9, 9], [B * 0.62, 6]]) {
    ctx.strokeStyle = "rgba(255,90,0,0.5)"; ctx.lineWidth = breite + 6; ctx.lineCap = "round";
    const lava = () => {
      ctx.beginPath();
      for (let x = start, i = 0; x > start - 260; x -= 10, i++) {
        const y = -hoehe * (1 - Math.cos((x / B) * Math.PI)) / 2 + 8 + i * 1.6 + Math.sin(i * 0.8) * 3;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    };
    lava();
    ctx.strokeStyle = "#ffb000"; ctx.lineWidth = breite; lava();
  }
  // Steine
  ctx.fillStyle = "rgba(20,10,10,0.35)";
  for (let i = 0; i < 18; i++) {
    const x = 30 + ((i * 97) % (B - 60)), y = -hoehe * (1 - Math.cos((x / B) * Math.PI)) / 2 + 30 + ((i * 53) % 140);
    ctx.beginPath(); ctx.ellipse(x, y, 6 + (i % 3) * 3, 4 + (i % 2) * 2, 0, 0, Math.PI * 2); ctx.fill();
  }
}
// Oben auf dem Vulkan (ein Stück, das sich wiederholt): flach, mit glühenden Rissen
function zeichneVulkanOben(B) {
  vulkanStein([[0, 0], [B, 0]], 350);
  ctx.strokeStyle = "rgba(255,90,0,0.45)"; ctx.lineWidth = 7; ctx.lineCap = "round";
  const risse = [[40, 20, 90, 60, 70, 110], [230, 30, 270, 80, 250, 140], [330, 15, 300, 50, 340, 90]];
  for (const glut of [false, true]) {
    if (glut) { ctx.strokeStyle = "#ffb000"; ctx.lineWidth = 3; }
    for (const [a, b, c, d, e, f] of risse) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.lineTo(e, f); ctx.stroke(); }
  }
}
// Leuchten aus dem Krater hinter dem Endboss
function zeichneLavaGlut() {
  const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 200);
  g.addColorStop(0, "rgba(255,200,60,0.9)"); g.addColorStop(0.35, "rgba(255,90,0,0.55)"); g.addColorStop(1, "rgba(255,40,0,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 200, 200, 0, 0, Math.PI * 2); ctx.fill();
}
// Großer Vulkan ganz hinten am Himmel (unten Mitte bei 0,0), mit Rauch
function zeichneFernerVulkan() {
  ctx.fillStyle = verlauf(-220, 0, ["#4a3040", "#3a2632"]);
  ctx.beginPath(); ctx.moveTo(-260, 0); ctx.lineTo(-50, -210); ctx.lineTo(50, -210); ctx.lineTo(260, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,120,20,0.9)";
  ctx.beginPath(); ctx.ellipse(0, -210, 50, 8, 0, 0, Math.PI * 2); ctx.fill();
  const glut = ctx.createRadialGradient(0, -212, 5, 0, -212, 90);
  glut.addColorStop(0, "rgba(255,150,40,0.7)"); glut.addColorStop(1, "rgba(255,80,0,0)");
  ctx.fillStyle = glut; ctx.beginPath(); ctx.arc(0, -212, 90, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(70,55,65,0.6)";
  for (const [x, y, r] of [[0, -240, 30], [-20, -275, 38], [15, -315, 46], [-10, -360, 52]]) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
}

// Zombie (Füße unten Mitte bei 0,0), grün, zerrissene Kleider, Arme nach vorn (schaut nach links)
function zeichneZombie(wackeln, lebt) {
  const haut = "#8fbf6a", hautDunkel = "#5e8a45", hemd = "#4a6fa5", hose = "#5a4a3a";
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  // Beine
  ctx.strokeStyle = hose; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-5, -24); ctx.lineTo(-7 + wackeln * 1.5, -3); ctx.moveTo(5, -24); ctx.lineTo(7 - wackeln * 1.5, -3); ctx.stroke();
  ctx.fillStyle = "#2f2a26";
  ctx.beginPath(); ctx.ellipse(-9 + wackeln * 1.5, -2, 6, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(5 - wackeln * 1.5, -2, 6, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  // hinterer Arm
  ctx.strokeStyle = hautDunkel; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(6, -44); ctx.lineTo(-18, -42 + wackeln); ctx.stroke();
  // Körper: zerrissenes Hemd
  ctx.fillStyle = verlauf(-48, -22, [mischen(hemd, 0.2), hemd]);
  ctx.beginPath(); ctx.moveTo(-10, -48); ctx.lineTo(10, -48); ctx.lineTo(11, -26); ctx.lineTo(6, -22); ctx.lineTo(2, -27); ctx.lineTo(-3, -21); ctx.lineTo(-7, -26); ctx.lineTo(-11, -23); ctx.closePath(); ctx.fill();
  ctx.fillStyle = haut;   // Loch im Hemd
  ctx.beginPath(); ctx.ellipse(4, -36, 3, 4, 0.3, 0, Math.PI * 2); ctx.fill();
  // Kopf
  ctx.fillStyle = verlauf(-66, -46, [mischen(haut, 0.2), haut]);
  ctx.beginPath(); ctx.roundRect(-12, -66, 22, 20, 7); ctx.fill();
  ctx.fillStyle = "#3a3a2a";   // Haare
  ctx.beginPath(); ctx.moveTo(-12, -60); ctx.lineTo(-8, -68); ctx.lineTo(-3, -63); ctx.lineTo(2, -69); ctx.lineTo(6, -63); ctx.lineTo(10, -66); ctx.lineTo(10, -60); ctx.closePath(); ctx.fill();
  // Augen
  if (lebt) {
    ctx.fillStyle = "#fff8c0";
    ctx.beginPath(); ctx.arc(-7, -56, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(2, -56, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c0392b";
    ctx.beginPath(); ctx.arc(-8, -56, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1, -56, 1.6, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = "#222"; ctx.lineWidth = 1.8;
    for (const ax of [-7, 2]) { ctx.beginPath(); ctx.moveTo(ax - 2.5, -58.5); ctx.lineTo(ax + 2.5, -53.5); ctx.moveTo(ax + 2.5, -58.5); ctx.lineTo(ax - 2.5, -53.5); ctx.stroke(); }
  }
  // Mund mit Naht
  ctx.strokeStyle = "#2a3a1a"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-9, -50); ctx.lineTo(2, -50); ctx.stroke();
  for (const nx of [-7, -4, -1]) { ctx.beginPath(); ctx.moveTo(nx, -52); ctx.lineTo(nx, -48); ctx.stroke(); }
  // vorderer Arm
  ctx.strokeStyle = haut; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-4, -44); ctx.lineTo(-22, -45 - wackeln); ctx.stroke();
}

// Fleischfressende Blume am Boden (links unten bei 0,0): Blätter, Stiel, großer Kopf mit Zähnen
function zeichneFressblume(zu) {
  // Blätter
  ctx.fillStyle = "#2f8f3a";
  ctx.beginPath(); ctx.ellipse(12, -6, 13, 5, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(38, -6, 13, 5, 0.4, 0, Math.PI * 2); ctx.fill();
  // Stiel
  ctx.strokeStyle = "#3aa047"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(25, 0); ctx.quadraticCurveTo(20, -14, 25, -24); ctx.stroke();
  // Kopf: lila mit weißen Punkten, Maul nach oben (wer drauftritt, wird gefressen)
  const off = zu ? 3 : 12;
  ctx.fillStyle = verlauf(-48, -20, ["#c07ae0", "#7d3c98"]);
  ctx.beginPath(); ctx.ellipse(25, -26 - off / 2, 20, 9, -0.15, Math.PI, 0); ctx.fill();   // Oberkiefer
  ctx.beginPath(); ctx.ellipse(25, -26 + off / 2, 20, 9, 0.15, 0, Math.PI); ctx.fill();     // Unterkiefer
  ctx.fillStyle = "#3a0a2a";
  ctx.beginPath(); ctx.ellipse(25, -26, 17, off / 2 + 0.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff";
  for (let i = 0; i < 6; i++) {
    const x = 11 + i * 5.5;
    ctx.beginPath(); ctx.moveTo(x - 2, -26 - off / 2); ctx.lineTo(x, -26 - off / 2 + 5); ctx.lineTo(x + 2, -26 - off / 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 1, -26 + off / 2); ctx.lineTo(x + 3, -26 + off / 2 - 5); ctx.lineTo(x + 5, -26 + off / 2); ctx.fill();
  }
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  for (const [x, y] of [[16, -34], [26, -37], [34, -33], [20, -18], [31, -17]]) {
    const yy = y < -26 ? y - off / 2 : y + off / 2;
    ctx.beginPath(); ctx.arc(x, yy, 1.6, 0, Math.PI * 2); ctx.fill();
  }
}

// Lava-Loch im Vulkan unter der Brücke (links oben bei 0,0 = Bodenkante)
function zeichneLavaLoch(b) {
  ctx.fillStyle = verlauf(0, 200, ["#3a2420", "#1a0d0a"]);
  ctx.fillRect(0, -2, b, 240);
  // Lava unten
  ctx.fillStyle = verlauf(70, 240, ["#ffb000", "#ff5a00", "#b01e00"]);
  ctx.beginPath(); ctx.moveTo(0, 90);
  for (let x = 0; x <= b; x += 20) ctx.lineTo(x, 84 + Math.sin(x * 0.07) * 6);
  ctx.lineTo(b, 240); ctx.lineTo(0, 240); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,240,150,0.7)";
  for (let x = 30; x < b; x += 85) { ctx.beginPath(); ctx.ellipse(x, 100 + (x % 3) * 8, 10, 3, 0, 0, Math.PI * 2); ctx.fill(); }
  // Felswände links und rechts
  ctx.fillStyle = "#4a3630";
  ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(14, 20); ctx.lineTo(8, 240); ctx.lineTo(0, 240); ctx.fill();
  ctx.beginPath(); ctx.moveTo(b, -2); ctx.lineTo(b - 14, 20); ctx.lineTo(b - 8, 240); ctx.lineTo(b, 240); ctx.fill();
  // Glut von unten
  const g = ctx.createLinearGradient(0, 0, 0, 90);
  g.addColorStop(0, "rgba(255,90,0,0)"); g.addColorStop(1, "rgba(255,90,0,0.35)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, b, 90);
}
// Ein Brett der Brücke (links oben bei 0,0), mit Seil
function zeichneBrett(b) {
  ctx.fillStyle = verlauf(0, 14, ["#b07a44", "#7a4f26"]);
  ctx.beginPath(); ctx.roundRect(1, 0, b - 2, 14, 3); ctx.fill();
  ctx.strokeStyle = "#5a3a1a"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(4, 7); ctx.lineTo(b - 4, 7); ctx.stroke();
  ctx.fillStyle = "#3a2a1a";
  for (const x of [6, b - 6]) { ctx.beginPath(); ctx.arc(x, 4, 1.5, 0, Math.PI * 2); ctx.fill(); }
  // Seil
  ctx.strokeStyle = "#d8c08a"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(b, 2); ctx.stroke();
}

// Feuerkugel (die Aufgabe steht als Text darüber)
function zeichneKugel() {
  // Feuerschweif
  for (let i = 3; i >= 1; i--) {
    ctx.fillStyle = `rgba(255,${120 + i * 25},0,${0.55 - i * 0.12})`;
    ctx.beginPath(); ctx.arc(i * 14, -i * 2, 16 - i * 3, 0, Math.PI * 2); ctx.fill();
  }
  // Leuchten
  const glow = ctx.createRadialGradient(0, 0, 10, 0, 0, 28);
  glow.addColorStop(0, "rgba(255,170,0,0.6)");
  glow.addColorStop(1, "rgba(255,120,0,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill();
  // Kugel
  const g = ctx.createRadialGradient(-6, -6, 2, 0, 0, 18);
  g.addColorStop(0, "#fff2a8");
  g.addColorStop(0.45, "#ffa21a");
  g.addColorStop(1, "#e04a00");
  ctx.fillStyle = g;
  ctx.strokeStyle = "#c23b00";
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}

// Schwert (Griff bei 0,0, Klinge zeigt nach oben)
function zeichneSchwert() {
  ctx.fillStyle = verlauf(-47, -6, ["#ffffff", "#cfd9e3"]);
  ctx.strokeStyle = "#7d8b99";
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-3, -6); ctx.lineTo(-3, -40); ctx.lineTo(0, -47); ctx.lineTo(3, -40); ctx.lineTo(3, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffd23f";
  ctx.beginPath(); ctx.roundRect(-9, -7, 18, 4, 1.5); ctx.fill();
  ctx.fillStyle = "#7a4e1a";
  ctx.beginPath(); ctx.roundRect(-2.5, -3, 5, 10, 1.5); ctx.fill();
}

// Gewitterwolke: dunkelgrau mit Blitz (Mitte bei 0,0)
function zeichneGewitter() {
  const teile = [[-30, 6, 20], [-8, -6, 26], [20, -2, 22], [36, 8, 16], [0, 10, 22]];
  ctx.fillStyle = "rgba(40,50,70,0.35)";
  ctx.beginPath();
  for (const [x, y, r] of teile) { ctx.moveTo(x + r, y + 5); ctx.arc(x, y + 5, r, 0, Math.PI * 2); }
  ctx.fill();
  ctx.fillStyle = verlauf(-32, 30, ["#8a94a6", "#5b6577", "#454e5e"]);
  ctx.beginPath();
  for (const [x, y, r] of teile) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2); }
  ctx.fill();
  // Blitz
  ctx.fillStyle = "#ffd23f";
  ctx.strokeStyle = "#e0a800";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(2, 18); ctx.lineTo(-8, 36); ctx.lineTo(0, 36); ctx.lineTo(-6, 52); ctx.lineTo(12, 30); ctx.lineTo(4, 30); ctx.lineTo(10, 18);
  ctx.closePath(); ctx.fill(); ctx.stroke();
}

// Raketen-Rucksack (Füße vom Jungen bei 0,0, Rucksack hinten auf dem Rücken)
function zeichneRakete() {
  const rohr = (x) => {
    ctx.fillStyle = verlauf(-58, -28, ["#ff8a8a", "#e63946", "#a4161a"]);
    ctx.beginPath(); ctx.roundRect(x - 4, -56, 8, 26, 4); ctx.fill();
    ctx.fillStyle = "#c9d3dd";
    ctx.beginPath(); ctx.moveTo(x - 4, -31); ctx.lineTo(x + 4, -31); ctx.lineTo(x + 5, -26); ctx.lineTo(x - 5, -26); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd23f";
    ctx.beginPath(); ctx.arc(x, -56, 4, Math.PI, 0); ctx.fill();
  };
  ctx.fillStyle = "#5b6577";
  ctx.beginPath(); ctx.roundRect(-16, -52, 10, 18, 3); ctx.fill();
  rohr(-17);
  rohr(-9);
}

// Flamme aus der Rakete (oben bei 0,0, zeigt nach unten)
function zeichneFlamme() {
  ctx.fillStyle = verlauf(0, 30, ["#fff6c2", "#ffd23f", "#ff7b00", "rgba(214,40,40,0)"]);
  ctx.beginPath(); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(-5, 18, 0, 30); ctx.quadraticCurveTo(5, 18, 6, 0); ctx.closePath(); ctx.fill();
}

// Rüstung: silberner Brustpanzer und Helm, passt genau über den Jungen (Füße bei 0,0)
function zeichneRuestung() {
  const silber = (y1, y2) => verlauf(y1, y2, ["#ffffff", "#c9d3dd", "#8e9aa6"]);
  ctx.strokeStyle = "#5f6b77";
  ctx.lineWidth = 1.2;
  // Brustpanzer
  ctx.fillStyle = silber(-53, -23);
  ctx.beginPath(); ctx.roundRect(-10.5, -53, 21, 29, 6); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -50); ctx.lineTo(0, -27); ctx.stroke();
  // Gürtel
  ctx.fillStyle = "#7a4e1a";
  ctx.fillRect(-10.5, -29, 21, 4);
  ctx.fillStyle = "#ffd23f";
  ctx.fillRect(-2.5, -29.5, 5, 5);
  // Schulterstück
  ctx.fillStyle = silber(-53, -45);
  ctx.beginPath(); ctx.ellipse(1, -49, 6.5, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Nieten
  ctx.fillStyle = "#5f6b77";
  for (const [nx, ny] of [[-6, -48], [6, -48], [-6, -35], [6, -35]]) { ctx.beginPath(); ctx.arc(nx, ny, 1, 0, Math.PI * 2); ctx.fill(); }
  // Helm (Gesicht bleibt frei)
  ctx.fillStyle = silber(-79, -64);
  ctx.beginPath(); ctx.arc(1, -66, 11.5, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-11.5, -67, 25, 3.5, 1.75); ctx.fill(); ctx.stroke();
  // roter Busch oben
  ctx.fillStyle = "#e63946";
  ctx.beginPath(); ctx.ellipse(-1, -79, 7, 3.5, -0.2, 0, Math.PI * 2); ctx.fill();
}

// Schneemann (Mitte unten bei 0,0)
function zeichneSchneemann() {
  const kugel = (y, r) => {
    const g = ctx.createRadialGradient(-r * 0.35, y - r * 0.35, r * 0.2, 0, y, r);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(1, "#dbe7f3");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  };
  ctx.strokeStyle = "#9fb4c8";
  ctx.lineWidth = 2;
  kugel(-16, 17);          // Bauch
  kugel(-42, 12);          // Kopf
  ctx.fillStyle = "#333";
  for (const y of [-22, -12]) { ctx.beginPath(); ctx.arc(0, y, 2.2, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.arc(-4, -45, 1.8, 0, Math.PI * 2); ctx.arc(4, -45, 1.8, 0, Math.PI * 2); ctx.fill();
  // Karottennase (zeigt nach links, zum Jungen)
  ctx.fillStyle = "#ff8c1a";
  ctx.beginPath(); ctx.moveTo(0, -42); ctx.lineTo(-12, -40); ctx.lineTo(0, -38); ctx.fill();
  // Hut
  ctx.fillStyle = "#333";
  ctx.beginPath(); ctx.roundRect(-11, -54, 22, 3, 1); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-7, -66, 14, 12, 1.5); ctx.fill();
  ctx.fillStyle = "#d33";
  ctx.fillRect(-7, -57, 14, 3);
  // Schal
  ctx.fillStyle = "#d33";
  ctx.beginPath(); ctx.roundRect(-10, -32, 20, 4, 2); ctx.fill();
  ctx.beginPath(); ctx.roundRect(4, -32, 4, 11, 2); ctx.fill();
}

// Kiste aus Holz (links unten bei 0,0)
function zeichneKiste() {
  const F = EINSTELLUNGEN.farben;
  const b = 44, h = 44, dunkel = mischen(F.kiste, -0.4);
  ctx.fillStyle = verlauf(-h, 0, [mischen(F.kiste, 0.15), F.kiste, mischen(F.kiste, -0.1)]);
  ctx.beginPath(); ctx.roundRect(0, -h, b, h, 4); ctx.fill();
  // Bretter
  ctx.strokeStyle = mischen(F.kiste, -0.2);
  ctx.lineWidth = 1;
  for (const y of [-33, -22, -11]) { ctx.beginPath(); ctx.moveTo(3, y); ctx.lineTo(b - 3, y); ctx.stroke(); }
  // Rahmen und Kreuz
  ctx.strokeStyle = dunkel;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(1.5, -h + 1.5, b - 3, h - 3, 3.5); ctx.stroke();
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(3, -h + 3); ctx.lineTo(b - 3, -3);
  ctx.moveTo(b - 3, -h + 3); ctx.lineTo(3, -3);
  ctx.stroke();
}

// Kleiner Baum für das Sonnen-Level (links unten bei 0,0): Stamm und runde Krone
function zeichneBaum() {
  ctx.fillStyle = verlauf(-26, 0, ["#9a6a3a", "#6e4520"]);
  ctx.beginPath(); ctx.roundRect(15, -26, 10, 26, 3); ctx.fill();
  const krone = [[20, -40, 17], [9, -32, 11], [31, -32, 11], [20, -50, 10]];
  ctx.fillStyle = "#2f8f3a";
  ctx.beginPath(); for (const [x, y, r] of krone) { ctx.moveTo(x + r, y + 2); ctx.arc(x, y + 2, r, 0, Math.PI * 2); } ctx.fill();
  ctx.fillStyle = verlauf(-60, -22, ["#7fd95a", "#43b04a"]);
  ctx.beginPath(); for (const [x, y, r] of krone) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2); } ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.3)";
  ctx.beginPath(); ctx.ellipse(14, -50, 5, 3, -0.5, 0, Math.PI * 2); ctx.fill();
}

// Abgrund (links oben bei 0,0 = Grasoberkante): dunkles Loch mit Erdwänden und Graskanten
function zeichneAbgrund() {
  const b = EINSTELLUNGEN.abgrundBreite, tief = 420;
  ctx.fillStyle = verlauf(0, 160, ["#4a2f18", "#1b120a", "#050302"]);
  ctx.fillRect(0, -2, b, tief);
  // Erdwände links und rechts
  ctx.fillStyle = verlauf(0, 120, ["#8a5a2b", "#3a2412"]);
  ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(10, 10); ctx.lineTo(7, tief); ctx.lineTo(0, tief); ctx.fill();
  ctx.beginPath(); ctx.moveTo(b, -2); ctx.lineTo(b - 10, 10); ctx.lineTo(b - 7, tief); ctx.lineTo(b, tief); ctx.fill();
  // Gras hängt über die Kante
  ctx.fillStyle = "#6fcf4a";
  ctx.beginPath(); ctx.ellipse(2, 0, 9, 6, 0, 0, Math.PI * 2); ctx.ellipse(b - 2, 0, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
}

// Helle Sonne mit Strahlen (Mitte bei 0,0)
function zeichneSonne() {
  const glanz = ctx.createRadialGradient(0, 0, 20, 0, 0, 95);
  glanz.addColorStop(0, "rgba(255,250,200,0.9)");
  glanz.addColorStop(1, "rgba(255,240,150,0)");
  ctx.fillStyle = glanz;
  ctx.beginPath(); ctx.arc(0, 0, 95, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffd84a";
  for (let i = 0; i < 12; i++) {
    const w = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(w - 0.12) * 44, Math.sin(w - 0.12) * 44);
    ctx.lineTo(Math.cos(w) * 78, Math.sin(w) * 78);
    ctx.lineTo(Math.cos(w + 0.12) * 44, Math.sin(w + 0.12) * 44);
    ctx.fill();
  }
  const kern = ctx.createRadialGradient(-10, -10, 5, 0, 0, 42);
  kern.addColorStop(0, "#fffbe0"); kern.addColorStop(0.6, "#ffe14d"); kern.addColorStop(1, "#ffb81a");
  ctx.fillStyle = kern;
  ctx.beginPath(); ctx.arc(0, 0, 40, 0, Math.PI * 2); ctx.fill();
}

// Große Blume (links unten bei 0,0): Stängel mit Blättern, Blütenblätter in einer Farbe, Mitte gelb-braun
const BLUMEN_FARBEN = [["#ff6fae", "#e23d86"], ["#ff5a4e", "#c9302c"], ["#ffd23f", "#e0a800"], ["#b48cff", "#7d4fd6"]];
function zeichneGrosseBlume(n) {
  const [hell, dunkel] = BLUMEN_FARBEN[n];
  ctx.scale(1.3, 1.3);   // richtig groß: größer als der Junge
  const mx = 22, my = -50;
  // Stängel und Blätter
  ctx.strokeStyle = "#2f8a2f"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(mx, 0); ctx.quadraticCurveTo(mx - 4, -25, mx, my); ctx.stroke();
  ctx.fillStyle = verlauf(-30, 0, ["#5cc94a", "#2f8a2f"]);
  ctx.beginPath(); ctx.ellipse(mx - 10, -16, 11, 5, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(mx + 10, -26, 11, 5, -0.5, 0, Math.PI * 2); ctx.fill();
  // Blütenblätter
  for (let i = 0; i < 8; i++) {
    const w = (i / 8) * Math.PI * 2;
    ctx.save();
    ctx.translate(mx + Math.cos(w) * 12, my + Math.sin(w) * 12);
    ctx.rotate(w);
    ctx.fillStyle = verlauf(-8, 8, [hell, dunkel]);
    ctx.beginPath(); ctx.ellipse(0, 0, 11, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Mitte
  const mitte = ctx.createRadialGradient(mx - 3, my - 3, 1, mx, my, 10);
  mitte.addColorStop(0, "#ffe680"); mitte.addColorStop(1, "#b5651d");
  ctx.fillStyle = mitte;
  ctx.beginPath(); ctx.arc(mx, my, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(90,45,10,0.6)";
  for (const [px, py] of [[-3, -2], [3, -3], [0, 3], [4, 2], [-4, 3]]) { ctx.beginPath(); ctx.arc(mx + px, my + py, 1.2, 0, Math.PI * 2); ctx.fill(); }
}

// Löwe (Füße unten Mitte bei 0,0), schaut nach links zum Spieler. lauf = Beinschwung (-1 bis 1)
// art: "loewe", "tiger" (orange mit schwarzen Streifen) oder "gepard" (gelb mit schwarzen Punkten)
const KATZEN = {
  loewe: { fell: "#e9a83c", fellDunkel: "#c7852a", maehne: "#a0521b", gesicht: "#f7cf7a" },
  tiger: { fell: "#f08a24", fellDunkel: "#c86a14", maehne: "#1c1c1c", gesicht: "#ffb45e" },
  gepard: { fell: "#f2c55c", fellDunkel: "#d6a33e", maehne: "#2a2a2a", gesicht: "#f8dc8e" },
};
function zeichneLoewe(lauf, lebt, art = "loewe") {
  const { fell, fellDunkel, maehne, gesicht } = KATZEN[art];
  // Schwanz mit Quaste
  ctx.strokeStyle = fellDunkel; ctx.lineWidth = 4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(24, -28); ctx.quadraticCurveTo(38, -30 - lauf * 4, 36, -44); ctx.stroke();
  ctx.fillStyle = maehne; ctx.beginPath(); ctx.ellipse(36, -46, 4, 6, 0.3, 0, Math.PI * 2); ctx.fill();
  // Beine (hinten dunkler)
  const bein = (x, w, farbe) => {
    ctx.strokeStyle = farbe; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(x, -18); ctx.lineTo(x + w * 7, -3); ctx.stroke();
    ctx.fillStyle = farbe; ctx.beginPath(); ctx.ellipse(x + w * 7 - 1, -3, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
  };
  bein(-12, -lauf, fellDunkel); bein(18, lauf, fellDunkel);
  // Körper
  ctx.fillStyle = verlauf(-38, -10, [mischen(fell, 0.2), fell, fellDunkel]);
  ctx.beginPath(); ctx.ellipse(4, -25, 24, 13, 0, 0, Math.PI * 2); ctx.fill();
  if (art !== "loewe") {
    // Fell-Muster: Streifen (Tiger) oder Punkte (Gepard)
    ctx.save();
    ctx.beginPath(); ctx.ellipse(4, -25, 24, 13, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = maehne; ctx.strokeStyle = maehne; ctx.lineWidth = 3; ctx.lineCap = "round";
    if (art === "tiger") {
      for (const x of [-12, -4, 4, 12, 20]) { ctx.beginPath(); ctx.moveTo(x, -39); ctx.quadraticCurveTo(x + 4, -30, x, -22); ctx.stroke(); }
    } else {
      for (const [x, y] of [[-12, -30], [-4, -34], [4, -28], [12, -33], [20, -27], [-8, -22], [8, -20], [16, -21], [0, -24]]) {
        ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }
  bein(-8, lauf, fell); bein(22, -lauf, fell);
  if (art === "loewe") {
    // Mähne (zackiger Kreis)
    ctx.fillStyle = maehne;
    ctx.beginPath();
    for (let i = 0; i <= 16; i++) {
      const w = (i / 16) * Math.PI * 2, r = i % 2 ? 13 : 18;
      ctx.lineTo(-18 + Math.cos(w) * r, -34 + Math.sin(w) * r);
    }
    ctx.fill();
  }
  // Ohren und Gesicht
  ctx.fillStyle = fell;
  ctx.beginPath(); ctx.arc(-26, -45, 4, 0, Math.PI * 2); ctx.arc(-12, -46, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = verlauf(-44, -22, [gesicht, fell]);
  ctx.beginPath(); ctx.arc(-20, -33, 10.5, 0, Math.PI * 2); ctx.fill();
  if (art === "tiger") {
    ctx.strokeStyle = maehne; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-21, -43); ctx.lineTo(-20, -39); ctx.moveTo(-12, -36); ctx.lineTo(-15, -34); ctx.moveTo(-11, -31); ctx.lineTo(-14, -30); ctx.stroke();
  } else if (art === "gepard") {
    // schwarze Tränen-Streifen unter den Augen
    ctx.strokeStyle = maehne; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-26, -35); ctx.lineTo(-28, -29); ctx.moveTo(-18, -35); ctx.lineTo(-20, -30); ctx.stroke();
  }
  // Schnauze
  ctx.fillStyle = "#fbe3b0";
  ctx.beginPath(); ctx.ellipse(-24, -28, 6, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#4a2410";
  ctx.beginPath(); ctx.moveTo(-28, -31); ctx.lineTo(-23, -31); ctx.lineTo(-25.5, -28); ctx.fill();
  ctx.strokeStyle = "#4a2410"; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(-25.5, -28); ctx.lineTo(-25.5, -26); ctx.moveTo(-29, -25); ctx.quadraticCurveTo(-25.5, -23, -22, -25); ctx.stroke();
  // Augen (böse, schauen nach links)
  if (lebt) {
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(-25, -37, 3, 0, Math.PI * 2); ctx.arc(-17, -37, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#222";
    ctx.beginPath(); ctx.arc(-26, -37, 1.6, 0, Math.PI * 2); ctx.arc(-18, -37, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#4a2410"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-29, -42); ctx.lineTo(-23, -40); ctx.moveTo(-13, -42); ctx.lineTo(-19, -40); ctx.stroke();
  } else {
    ctx.strokeStyle = "#222"; ctx.lineWidth = 1.6;
    for (const ax of [-25, -17]) {
      ctx.beginPath(); ctx.moveTo(ax - 2.5, -39.5); ctx.lineTo(ax + 2.5, -34.5); ctx.moveTo(ax + 2.5, -39.5); ctx.lineTo(ax - 2.5, -34.5); ctx.stroke();
    }
  }
}

// Kleine Palme (links unten bei 0,0): gebogener Stamm, grüne Wedel, Kokosnüsse
// Biene (Füße unten Mitte bei 0,0, schaut nach links): gelb-schwarz gestreift, Flügel schlagen
function zeichneBiene(fluegel) {
  // Flügel hinten
  ctx.fillStyle = "rgba(220,240,255,0.8)"; ctx.strokeStyle = "rgba(120,160,200,0.9)"; ctx.lineWidth = 1.5;
  const fl = fluegel ? -0.5 : 0.3;
  for (const [x, w] of [[4, fl], [12, fl - 0.3]]) {
    ctx.save(); ctx.translate(x, -34); ctx.rotate(w);
    ctx.beginPath(); ctx.ellipse(0, -12, 7, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  // Stachel
  ctx.fillStyle = "#222";
  ctx.beginPath(); ctx.moveTo(26, -22); ctx.lineTo(36, -20); ctx.lineTo(26, -17); ctx.fill();
  // Körper mit Streifen
  ctx.save();
  ctx.beginPath(); ctx.ellipse(8, -20, 19, 13, 0, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = verlauf(-33, -7, ["#ffe066", "#f5b800"]); ctx.fillRect(-12, -34, 40, 28);
  ctx.fillStyle = "#222";
  for (const x of [2, 12, 22]) ctx.fillRect(x, -34, 5, 28);
  ctx.restore();
  // Kopf
  ctx.fillStyle = "#222";
  ctx.beginPath(); ctx.arc(-12, -22, 10, 0, Math.PI * 2); ctx.fill();
  // Fühler
  ctx.strokeStyle = "#222"; ctx.lineWidth = 1.8; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-15, -30); ctx.quadraticCurveTo(-20, -40, -24, -40); ctx.moveTo(-9, -31); ctx.quadraticCurveTo(-10, -42, -14, -43); ctx.stroke();
  ctx.fillStyle = "#222";
  ctx.beginPath(); ctx.arc(-24, -40, 2, 0, Math.PI * 2); ctx.arc(-14, -43, 2, 0, Math.PI * 2); ctx.fill();
  // Augen
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(-16, -24, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#222";
  ctx.beginPath(); ctx.arc(-17, -24, 1.6, 0, Math.PI * 2); ctx.fill();
  // Beinchen
  ctx.strokeStyle = "#222"; ctx.lineWidth = 2;
  ctx.beginPath(); for (const x of [0, 8, 16]) { ctx.moveTo(x, -9); ctx.lineTo(x - 3, -2); } ctx.stroke();
  // Flügel vorne
  ctx.fillStyle = "rgba(235,248,255,0.85)"; ctx.strokeStyle = "rgba(120,160,200,0.9)"; ctx.lineWidth = 1.5;
  ctx.save(); ctx.translate(8, -32); ctx.rotate(fl + 0.2);
  ctx.beginPath(); ctx.ellipse(0, -13, 8, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function zeichnePalme() {
  // Stamm aus Ringen
  for (let i = 0; i < 6; i++) {
    const y = -6 - i * 6.5, x = 20 + Math.sin(i * 0.35) * 3;
    ctx.fillStyle = i % 2 ? "#a8743a" : "#8a5a2b";
    ctx.beginPath(); ctx.ellipse(x, y, 5.5 - i * 0.3, 4, 0, 0, Math.PI * 2); ctx.fill();
  }
  const kx = 22, ky = -42;
  // Wedel
  const wedel = [[-1, -0.35], [-1, 0.25], [1, -0.35], [1, 0.25], [0.1, -1]];
  for (const [dx, dy] of wedel) {
    ctx.save(); ctx.translate(kx, ky); ctx.rotate(Math.atan2(dy, dx));
    ctx.fillStyle = verlauf(-6, 6, ["#5fd16a", "#23823a"]);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(12, -8, 24, 4); ctx.quadraticCurveTo(12, 2, 0, 0); ctx.fill();
    ctx.restore();
  }
  // Kokosnüsse
  ctx.fillStyle = "#5a3416";
  for (const [x, y] of [[19, -39], [25, -38], [22, -35]]) { ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill(); }
}

// Dschungel-Hintergrund (Streifen): hohe Bäume mit dicken Blättern und Lianen
function zeichneDschungel(B) {
  for (let i = 0; i < 7; i++) {
    // nicht zu nah am Rand, sonst werden die Kronen am Streifenende abgeschnitten
    const x = 80 + i * (B / 8) + ((i * 41) % 30), gross = 0.8 + ((i * 37) % 10) / 20;
    ctx.save(); ctx.translate(x, 0); ctx.scale(gross, gross);
    ctx.fillStyle = "#5b3d22";
    ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(-4, -120); ctx.lineTo(4, -120); ctx.lineTo(7, 0); ctx.fill();
    const krone = [[0, -130, 30], [-30, -118, 22], [30, -120, 24], [-14, -150, 22], [16, -148, 22]];
    ctx.fillStyle = "#1d5e2e";
    ctx.beginPath(); for (const [kx, ky, r] of krone) { ctx.moveTo(kx + r, ky + 4); ctx.arc(kx, ky + 4, r, 0, Math.PI * 2); } ctx.fill();
    ctx.fillStyle = verlauf(-175, -95, ["#3fa34d", "#24713a"]);
    ctx.beginPath(); for (const [kx, ky, r] of krone) { ctx.moveTo(kx + r, ky); ctx.arc(kx, ky, r, 0, Math.PI * 2); } ctx.fill();
    // Lianen
    ctx.strokeStyle = "#2f7a32"; ctx.lineWidth = 2;
    for (const lx of [-24, 8, 28]) {
      ctx.beginPath(); ctx.moveTo(lx, -112); ctx.quadraticCurveTo(lx + 6, -80, lx - 2, -50 - (i % 3) * 10); ctx.stroke();
    }
    ctx.restore();
  }
}

// Herbst-Busch (links unten bei 0,0): rund, rot-orange Blätter, ein paar Beeren
function zeichneBusch() {
  const teile = [[12, -16, 13], [27, -24, 16], [42, -15, 12], [26, -12, 15]];
  ctx.fillStyle = "#8a2b0e";
  ctx.beginPath(); for (const [x, y, r] of teile) { ctx.moveTo(x + r, y + 3); ctx.arc(x, y + 3, r, 0, Math.PI * 2); } ctx.fill();
  ctx.fillStyle = verlauf(-40, 0, ["#ff9a3c", "#d9480f", "#a8320c"]);
  ctx.beginPath(); for (const [x, y, r] of teile) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2); } ctx.fill();
  // kleine Blätter-Lichter
  ctx.fillStyle = "rgba(255,214,120,0.75)";
  for (const [x, y] of [[20, -30], [33, -33], [10, -22], [44, -22], [28, -20]]) {
    ctx.beginPath(); ctx.ellipse(x, y, 3.2, 1.8, -0.6, 0, Math.PI * 2); ctx.fill();
  }
  // Beeren
  ctx.fillStyle = "#5b1a8f";
  for (const [x, y] of [[16, -10], [36, -8], [24, -26]]) { ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill(); }
}

// Rohr aus Kupfer (links unten bei 0,0): 56 breit, 60 hoch, oben ein dicker Rand
function zeichneRohr() {
  const kupfer = (x1, x2) => {
    const g = ctx.createLinearGradient(x1, 0, x2, 0);
    g.addColorStop(0, "#5e3620"); g.addColorStop(0.25, "#b8743f"); g.addColorStop(0.45, "#f0c08c");
    g.addColorStop(0.7, "#a8653a"); g.addColorStop(1, "#4a2a16");
    return g;
  };
  ctx.fillStyle = kupfer(4, 52);
  ctx.fillRect(4, -48, 48, 48);
  // Ringe mit Nieten
  ctx.fillStyle = "rgba(60,30,15,0.45)";
  ctx.fillRect(4, -26, 48, 4);
  ctx.fillStyle = "#3b2414";
  for (const x of [10, 22, 34, 46]) { ctx.beginPath(); ctx.arc(x, -24, 1.8, 0, Math.PI * 2); ctx.fill(); }
  // dicker Rand oben
  ctx.fillStyle = kupfer(-2, 58);
  ctx.beginPath(); ctx.roundRect(-2, -60, 60, 14, 4); ctx.fill();
  ctx.fillStyle = "#2a160b";
  ctx.beginPath(); ctx.ellipse(28, -59, 25, 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#3b2414";
  for (const x of [4, 52]) { ctx.beginPath(); ctx.arc(x, -53, 2, 0, Math.PI * 2); ctx.fill(); }
}

// Fleischfressende Pflanze (Mitte oben bei 0,0): lila Fangmaul mit Stacheln, Stängel mit Herbstblättern
function zeichnePflanze(zu) {
  // Stängel
  ctx.strokeStyle = "#5d6b22"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, 40); ctx.bezierCurveTo(-6, 70, 6, 95, 0, 130); ctx.stroke();
  ctx.fillStyle = "#d9731a";
  ctx.beginPath(); ctx.ellipse(-12, 72, 12, 5, 0.5, 0, Math.PI * 2); ctx.ellipse(12, 92, 12, 5, -0.5, 0, Math.PI * 2); ctx.fill();
  // zwei Fanglappen, unten am Stängel festgewachsen
  const lappen = (seite) => {
    ctx.save();
    ctx.translate(0, 44);
    ctx.rotate(seite * (zu ? 0.06 : 0.5));
    // Stacheln am Rand
    ctx.fillStyle = "#fff3c4";
    for (let i = 0; i < 6; i++) {
      const y = -40 + i * 6;
      ctx.beginPath(); ctx.moveTo(seite * 3, y); ctx.lineTo(-seite * 7, y - 4); ctx.lineTo(seite * 3, y + 3); ctx.fill();
    }
    // außen lila
    ctx.fillStyle = verlauf(-44, 0, ["#9b4dca", "#5a1f7a"]);
    ctx.beginPath(); ctx.ellipse(seite * 13, -22, 14, 23, 0, 0, Math.PI * 2); ctx.fill();
    // innen rosa Maul
    ctx.fillStyle = "#ff5c8a";
    ctx.beginPath(); ctx.ellipse(seite * 5, -22, 5, 19, 0, 0, Math.PI * 2); ctx.fill();
    // Punkte
    ctx.fillStyle = "rgba(255,230,120,0.8)";
    for (const [px, py] of [[17, -30], [20, -16], [11, -10]]) { ctx.beginPath(); ctx.arc(seite * px, py, 2, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  };
  lappen(-1);
  lappen(1);
  // böse Augen
  for (const sx of [-1, 1]) {
    const ax = sx * (zu ? 13 : 24), ay = zu ? 14 : 18;
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ax, ay, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(ax - sx * 1.5, ay + 1, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#2a0d3a"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(ax - 6 * sx, ay - 4); ctx.lineTo(ax + 5 * sx, ay - 9); ctx.stroke(); // böse Augenbraue
  }
}

// Herbstbäume für den Hintergrund (Streifen, wiederholt sich nahtlos)
function zeichneHerbstBaeume(B) {
  const farben = [["#ffb703", "#e85d04"], ["#d00000", "#9d0208"], ["#f48c06", "#dc2f02"], ["#ffd166", "#f4a261"], ["#e76f51", "#b23a1a"]];
  for (let i = 0; i < 7; i++) {
    const x = 50 + i * (B / 7) + ((i * 37) % 40), gross = 0.75 + ((i * 53) % 10) / 22;
    const [hell, dunkel] = farben[i % farben.length];
    ctx.save();
    ctx.translate(x, 0); ctx.scale(gross, gross);
    ctx.fillStyle = "#6b4226";
    ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-4, -70); ctx.lineTo(4, -70); ctx.lineTo(6, 0); ctx.fill();
    ctx.strokeStyle = "#6b4226"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -55); ctx.lineTo(-18, -78); ctx.moveTo(0, -60); ctx.lineTo(16, -84); ctx.stroke();
    const krone = [[0, -100, 32], [-26, -84, 22], [26, -86, 22], [-12, -122, 20], [14, -118, 22]];
    ctx.fillStyle = dunkel;
    ctx.beginPath(); for (const [kx, ky, r] of krone) { ctx.moveTo(kx + r, ky + 4); ctx.arc(kx, ky + 4, r, 0, Math.PI * 2); } ctx.fill();
    ctx.fillStyle = verlauf(-145, -60, [hell, dunkel]);
    ctx.beginPath(); for (const [kx, ky, r] of krone) { ctx.moveTo(kx + r, ky); ctx.arc(kx, ky, r, 0, Math.PI * 2); } ctx.fill();
    ctx.restore();
  }
}

// Riesen-Hotdog für die Wiese (links unten bei 0,0): Brötchen, Würstchen, Senf
function zeichneHotdog() {
  const b = 104, h = 48;
  // Würstchen schaut an beiden Seiten raus
  ctx.fillStyle = verlauf(-36, -14, ["#e2725b", "#b8442f", "#8f2f1f"]);
  ctx.beginPath(); ctx.roundRect(-2, -38, b + 4, 22, 11); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.beginPath(); ctx.roundRect(4, -35, b - 8, 4, 2); ctx.fill();
  // untere Brötchenhälfte
  ctx.fillStyle = verlauf(-26, 0, ["#f6c77a", "#e09a45", "#b8742c"]);
  ctx.beginPath(); ctx.roundRect(4, -26, b - 8, 26, 13); ctx.fill();
  // obere Brötchenhälfte (hinten)
  ctx.fillStyle = verlauf(-h, -30, ["#f9d58e", "#e7a64f"]);
  ctx.beginPath(); ctx.roundRect(8, -h, b - 16, 16, 8); ctx.fill();
  // Würstchen vorne nochmal, damit es im Brötchen liegt
  ctx.fillStyle = verlauf(-36, -18, ["#d9654d", "#a43a26"]);
  ctx.beginPath(); ctx.roundRect(6, -36, b - 12, 16, 8); ctx.fill();
  // Senf im Zickzack
  ctx.strokeStyle = "#ffd21f";
  ctx.lineWidth = 3.5;
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  ctx.beginPath();
  for (let i = 0; i <= 10; i++) { const x = 12 + i * ((b - 24) / 10); const y = i % 2 ? -32 : -24; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.stroke();
  // Glanz auf dem Brötchen
  ctx.fillStyle = "rgba(255,255,255,0.3)";
  ctx.beginPath(); ctx.ellipse(28, -9, 12, 3, 0, 0, Math.PI * 2); ctx.fill();
}

function zeichneMuenze() {
  const F = EINSTELLUNGEN.farben;
  const g = ctx.createRadialGradient(-4, -4, 1, 0, 0, 12);
  g.addColorStop(0, "#fff6c2");
  g.addColorStop(0.5, F.muenze);
  g.addColorStop(1, "#e0a800");
  ctx.fillStyle = g;
  ctx.strokeStyle = "#c79a00";
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "rgba(199,154,0,0.6)";
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, 0, 6.5, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.beginPath(); ctx.ellipse(-4, -5, 2.5, 1.5, -0.6, 0, Math.PI * 2); ctx.fill();
}

function zeichneFrageBlock(benutzt) {
  const g = benutzt ? ["#cfcfcf", "#a9a9a9"] : ["#ffc04d", "#ff9f1c", "#f08400"];
  ctx.fillStyle = verlauf(-28, 28, g);
  ctx.beginPath(); ctx.roundRect(-28, -28, 56, 56, 9); ctx.fill();
  ctx.strokeStyle = benutzt ? "#8f8f8f" : "#c46d00";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-26.5, -26.5, 53, 53, 8); ctx.stroke();
  // Nieten in den Ecken
  ctx.fillStyle = benutzt ? "#8f8f8f" : "#c46d00";
  for (const [nx, ny] of [[-20, -20], [20, -20], [-20, 20], [20, 20]]) {
    ctx.beginPath(); ctx.arc(nx, ny, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  if (benutzt) return;
  ctx.font = `700 40px ${SCHRIFT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#c46d00";
  ctx.fillText("?", 0, 5);
  ctx.fillStyle = "#fff";
  ctx.fillText("?", 0, 2);
}

function zeichneFahne() {
  ctx.fillStyle = verlauf(-160, 0, ["#888", "#555"]);
  ctx.beginPath(); ctx.roundRect(-3, -160, 6, 160, 3); ctx.fill();
  ctx.fillStyle = "#ffd23f";
  ctx.beginPath(); ctx.arc(0, -162, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e63946";
  ctx.beginPath();
  ctx.moveTo(3, -156);
  ctx.quadraticCurveTo(32, -150, 60, -140);
  ctx.quadraticCurveTo(32, -128, 3, -122);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = `700 16px ${SCHRIFT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("★", 24, -139);
}

function zeichneWolke(n) {
  const teile = [
    [[0, 0, 26], [30, -10, 32], [62, 0, 24]],
    [[0, 0, 22], [24, -12, 28], [52, -6, 26], [76, 2, 18]],
    [[0, 0, 24], [28, -14, 30], [58, -2, 24]],
  ][n];
  // leichter Schatten unten
  ctx.fillStyle = "rgba(160,190,220,0.45)";
  ctx.beginPath();
  for (const [x, y, r] of teile) { ctx.moveTo(x + r, y + 4); ctx.arc(x, y + 4, r, 0, Math.PI * 2); }
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  for (const [x, y, r] of teile) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2); }
  ctx.fill();
}

// Wolkenbank für die Luft-Welt: runde Wolkenberge statt Hügel (wiederholt sich nahtlos)
function zeichneWolkenBank(B, hoehe, farbe, saat, schritt) {
  const kreise = [];
  for (let x = 0; x < B; x += schritt) {
    const t = (x / B) * Math.PI * 2;
    const r = schritt * (0.8 + 0.35 * Math.sin(t * 3 + saat));
    const y = -hoehe * (0.45 + 0.3 * Math.sin(t * 2 + saat * 2));
    for (const d of [-B, 0, B]) kreise.push([x + d, y, r]);
  }
  const malKreise = (dy) => {
    ctx.beginPath();
    for (const [x, y, r] of kreise) { ctx.moveTo(x + r, y + dy); ctx.arc(x, y + dy, r, 0, Math.PI * 2); }
    ctx.rect(0, -hoehe * 0.45 + dy, B, hoehe + 10);
    ctx.fill();
  };
  ctx.save();
  ctx.beginPath(); ctx.rect(0, -hoehe * 1.3, B, hoehe * 1.3 + 10); ctx.clip();
  ctx.fillStyle = mischen(farbe, -0.08);
  malKreise(5);
  ctx.fillStyle = verlauf(-hoehe, 0, [mischen(farbe, 0.4), farbe]);
  malKreise(0);
  ctx.restore();
}

// Hügel/Berge: ein Streifen, der sich nahtlos wiederholt (Breite B)
function zeichneHuegel(B, hoehe, farbe, spitz, schneeKappen, saat) {
  const punkte = [];
  for (let x = 0; x <= B; x += 4) {
    const t = (x / B) * Math.PI * 2;
    let v = Math.sin(t * 2 + saat) * 0.5 + Math.sin(t * 3 + saat * 2) * 0.3 + Math.sin(t * 5 + saat * 3) * 0.2;
    if (spitz) v = 1 - Math.abs(Math.sin(t * 3 + saat)) * 1.4 + Math.sin(t * 7 + saat) * 0.15;
    punkte.push([x, -hoehe * (0.55 + v * 0.35)]);
  }
  ctx.fillStyle = verlauf(-hoehe, 0, [mischen(farbe, 0.15), farbe]);
  ctx.beginPath();
  ctx.moveTo(0, 10);
  for (const [x, y] of punkte) ctx.lineTo(x, y);
  ctx.lineTo(B, 10);
  ctx.closePath();
  ctx.fill();
  if (schneeKappen) {
    // weiße Schneekappen oben auf den Bergen
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.fillRect(0, -hoehe * 1.2, B, hoehe * 0.55);
    ctx.restore();
  }
}

// Gras-Kante oben am Boden
function zeichneGras(B, L) {
  const boden = L.boden;
  ctx.fillStyle = mischen(boden, -0.18);
  ctx.fillRect(0, 10, B, 8);
  ctx.fillStyle = boden;
  ctx.fillRect(0, 0, B, 14);
  // runde Büschel nach oben
  ctx.beginPath();
  for (let x = 10; x < B; x += 20) { ctx.moveTo(x + 7, 2); ctx.arc(x, 2, 7, Math.PI, 0); }
  ctx.fill();
  // Licht oben
  ctx.strokeStyle = mischen(boden, 0.3);
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 10; x < B; x += 20) { ctx.moveTo(x - 4, -1.5); ctx.arc(x, 2, 5, Math.PI * 1.15, Math.PI * 1.6); }
  ctx.stroke();
  // Schatten unter der Grasdecke
  ctx.fillStyle = verlauf(16, 26, ["rgba(0,0,0,0.18)", "rgba(0,0,0,0)"]);
  ctx.fillRect(0, 16, B, 10);
}

// Steinchen in der Erde
function zeichneErde(B, L) {
  const zufallFest = (n) => { const v = Math.sin(n * 91.7) * 4375.85; return v - Math.floor(v); };
  for (let i = 0; i < 26; i++) {
    const x = 8 + zufallFest(i) * (B - 16), y = 8 + zufallFest(i + 50) * 56, r = 2 + zufallFest(i + 99) * 3.5;
    ctx.fillStyle = zufallFest(i + 7) < 0.6 ? mischen(L.erde, -0.15) : mischen(L.erde, 0.15);
    if (L.fliegen) {
      // Wolken-Kugeln: ganz im Bild lassen, damit nichts abgeschnitten aussieht
      const R = r * 2.2, wx = R + zufallFest(i) * (B - 2 * R), wy = R + zufallFest(i + 50) * (64 - 2 * R);
      ctx.fillStyle = "rgba(255,255,255,0.8)"; ctx.beginPath(); ctx.arc(wx, wy, R, 0, Math.PI * 2); ctx.fill(); continue;
    }
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.4, r, 0, 0, Math.PI * 2); ctx.fill();
  }
}

// Blumen für die Wiese (10 Stück, alle 97 Punkte eine)
function zeichneBlumen() {
  const farbenBlumen = ["#ff5d8f", "#ffd23f", "#ffffff", "#b48cff"];
  for (let i = 0; i < 10; i++) {
    const bx = i * 97 + 48;
    ctx.fillStyle = "#2f8a2f";
    ctx.fillRect(bx - 1, -8, 2, 8);
    ctx.beginPath(); ctx.ellipse(bx + 4, -4, 3, 1.5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = farbenBlumen[i % farbenBlumen.length];
    for (let k = 0; k < 5; k++) {
      const w = (k / 5) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(bx + Math.cos(w) * 3, -10 + Math.sin(w) * 3, 2.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#ffb000";
    ctx.beginPath(); ctx.arc(bx, -10, 1.8, 0, Math.PI * 2); ctx.fill();
  }
}

function alleBilderMalen(szene) {
  // Der Junge: Laufbilder und ein Sprungbild
  jungeMalen(szene);
  textur(szene, "schwert", 22, 58, 11, 50, zeichneSchwert);
  textur(szene, "ruestung", 70, 92, 35, 84, zeichneRuestung);
  textur(szene, "rakete", 70, 92, 35, 84, zeichneRakete);
  textur(szene, "flamme", 16, 34, 8, 2, zeichneFlamme);
  textur(szene, "gewitter", 120, 112, 56, 34, zeichneGewitter);
  // Monster
  for (let i = 0; i < MONSTER_BILDER; i++) {
    textur(szene, "monster" + i, 60, 62, 30, 54, () => zeichneMonster(Math.sin((i / MONSTER_BILDER) * Math.PI * 2) * 4, true));
  }
  textur(szene, "monsterUm", 60, 62, 30, 54, () => zeichneMonster(0, false));
  textur(szene, "fluegel", 40, 36, 36, 26, zeichneFluegel);
  // Drachen
  for (let i = 0; i < DRACHE_BILDER; i++) {
    textur(szene, "drache" + i, 130, 96, 56, 70, () => zeichneDrache(Math.sin((i / DRACHE_BILDER) * Math.PI * 2)));
  }
  textur(szene, "kugel", 104, 60, 30, 30, zeichneKugel);
  textur(szene, "kiste", 50, 50, 3, 47, zeichneKiste);
  textur(szene, "schneemann", 48, 74, 24, 70, zeichneSchneemann);
  textur(szene, "hotdog", 114, 56, 5, 52, zeichneHotdog);
  textur(szene, "baum", 46, 66, 3, 62, zeichneBaum);
  textur(szene, "abgrund", EINSTELLUNGEN.abgrundBreite + 20, 432, 10, 12, zeichneAbgrund, 1.5);
  textur(szene, "sonne", 200, 200, 100, 100, zeichneSonne, 1.5);
  textur(szene, "busch", 60, 46, 2, 42, zeichneBusch);
  textur(szene, "palme", 54, 64, 4, 60, zeichnePalme);
  for (let i = 0; i < MONSTER_BILDER; i++) {
    textur(szene, "loewe" + i, 84, 70, 42, 62, () => zeichneLoewe(Math.sin((i / MONSTER_BILDER) * Math.PI * 2), true));
  }
  textur(szene, "loeweUm", 84, 70, 42, 62, () => zeichneLoewe(0, false));
  textur(szene, "dschungelbaeume", 960, 260, 0, 252, () => zeichneDschungel(960), 1.5);
  for (let n = 0; n < 4; n++) textur(szene, "blume" + n, 68, 104, 4, 100, () => zeichneGrosseBlume(n));
  textur(szene, "schwertGlanz", 110, 110, 55, 55, () => {
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 52);
    g.addColorStop(0, "rgba(255,250,200,0.95)"); g.addColorStop(0.4, "rgba(255,220,90,0.5)"); g.addColorStop(1, "rgba(255,210,60,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.fill();
  }, 1.5);
  textur(szene, "rohr", 68, 66, 6, 62, zeichneRohr);
  textur(szene, "pflanze", 64, 132, 32, 0, () => zeichnePflanze(false));
  textur(szene, "pflanzeZu", 64, 132, 32, 0, () => zeichnePflanze(true));
  textur(szene, "herbstbaeume", 900, 180, 0, 172, () => zeichneHerbstBaeume(900), 1.5);
  textur(szene, "blatt", 14, 10, 7, 5, () => {
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.ellipse(0, 0, 6, 3.5, 0.4, 0, Math.PI * 2); ctx.fill();
  }, 2);
  textur(szene, "muenze", 28, 28, 14, 14, zeichneMuenze);
  textur(szene, "frage", 62, 62, 31, 31, () => zeichneFrageBlock(false));
  textur(szene, "frageLeer", 62, 62, 31, 31, () => zeichneFrageBlock(true));
  textur(szene, "fahne", 70, 172, 6, 168, zeichneFahne);
  for (let n = 0; n < 3; n++) textur(szene, "wolke" + n, 130, 80, 30, 46, () => zeichneWolke(n), 2);
  textur(szene, "schatten", 48, 12, 24, 6, () => {
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
    g.addColorStop(0, "rgba(0,0,0,0.35)"); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.scale(1, 0.25); ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
  });
  textur(szene, "flocke", 10, 10, 5, 5, () => {
    const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 4.5);
    g.addColorStop(0, "#fff"); g.addColorStop(0.6, "rgba(255,255,255,0.9)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill();
  });
  textur(szene, "funke", 16, 16, 8, 8, () => {
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 2.5 : 7, w = (i / 10) * Math.PI * 2 - Math.PI / 2;
      ctx.lineTo(Math.cos(w) * r, Math.sin(w) * r);
    }
    ctx.fill();
  });
  textur(szene, "staub", 16, 16, 8, 8, () => {
    const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 7);
    g.addColorStop(0, "rgba(255,255,255,0.9)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
  });
  textur(szene, "muenzeHud", 32, 32, 16, 16, () => { ctx.scale(1.25, 1.25); zeichneMuenze(); });

  // Für jedes Level: Himmel, Berge, Hügel, Gras, Erde (in den Farben vom Level)
  levelBilderMalen(szene, 0);
  textur(szene, "blumen", 970, 24, 0, 16, zeichneBlumen, 2);
}

// Bilder fürs Drachen-Level (Burg, Statuen, Vulkan, Endboss) – erst malen, wenn man dort ankommt
let drachenBilderDa = false;
function drachenBilderMalen(szene) {
  if (drachenBilderDa) return;
  drachenBilderDa = true;
  const v = EINSTELLUNGEN.vulkanHoehe;
  textur(szene, "statue", 58, 82, 2, 78, zeichneStatue);
  textur(szene, "burg", 470, 400, 5, 392, zeichneBurg, 2);
  textur(szene, "vulkanHang", 800, v + 210, 0, v + 6, () => zeichneVulkanHang(800, v), 1.5);
  textur(szene, "vulkanOben", 400, 356, 0, 6, () => zeichneVulkanOben(400), 1.5);
  textur(szene, "lavaGlut", 400, 400, 200, 200, zeichneLavaGlut, 1);
  textur(szene, "fernerVulkan", 540, 420, 270, 412, zeichneFernerVulkan, 1.5);
  textur(szene, "endboss", 250, 248, 105, 238, () => zeichneEndboss(0));
  textur(szene, "endbossWurf", 250, 248, 105, 238, () => zeichneEndboss(1));
  textur(szene, "klotz", 100, 76, 50, 40, zeichneKlotz);
}

// Bilder fürs Zombie-Level – erst malen, wenn man dort ankommt
let zombieBilderDa = false;
function zombieBilderMalen(szene) {
  drachenBilderMalen(szene);   // Vulkan-Glut und Klotz kommen von dort
  if (zombieBilderDa) return;
  zombieBilderDa = true;
  for (let i = 0; i < MONSTER_BILDER; i++) {
    textur(szene, "zombie" + i, 56, 78, 28, 72, () => zeichneZombie(Math.sin((i / MONSTER_BILDER) * Math.PI * 2) * 3, true));
  }
  textur(szene, "zombieUm", 56, 78, 28, 72, () => zeichneZombie(0, false));
  textur(szene, "fressblume", 56, 56, 3, 52, () => zeichneFressblume(false));
  textur(szene, "fressblumeZu", 56, 56, 3, 52, () => zeichneFressblume(true));
  textur(szene, "steinklotz", 58, 58, 4, 54, () => { ctx.translate(25, -25); ctx.scale(0.55, 0.76); zeichneKlotz(); });
  for (let i = 0; i < 4; i++) {
    textur(szene, "riese" + i, 330, 250, 145, 180, () => { ctx.scale(2.5, 2.5); zeichneDrache(Math.sin((i / 4) * Math.PI * 2)); }, 1.5);
  }
  const B = EINSTELLUNGEN.bruecke;
  textur(szene, "lavaLoch", B.bretter * B.breit + 20, 250, 10, 6, () => zeichneLavaLoch(B.bretter * B.breit), 1.5);
  textur(szene, "brett", B.breit, 16, 0, 0, () => zeichneBrett(B.breit));
}
// Tiere zum Verwandeln (Level 10): Gepard, Tiger und Biene – erst malen, wenn man eins aussucht
function tierBilderMalen(szene, tier) {
  if (tier === "loewe" || szene.textures.exists(tier + "0")) return;
  if (tier === "biene") {
    for (let i = 0; i < 2; i++) textur(szene, "biene" + i, 84, 70, 42, 62, () => zeichneBiene(i === 1));
    return;
  }
  for (let i = 0; i < MONSTER_BILDER; i++) {
    textur(szene, tier + i, 84, 70, 42, 62, () => zeichneLoewe(Math.sin((i / MONSTER_BILDER) * Math.PI * 2), true, tier));
  }
}

// Himmel, Berge, Hügel, Gras und Erde gibt es nur für das Level, das gerade dran ist.
// Die vom vorigen Level werden weggeworfen (sonst wird es auf dem Tablet zu viel Speicher).
const LEVEL_TEILE = ["himmel", "berge", "huegel", "gras", "erde"];
let levelBilderNr = -1;
let altesLevelBilderNr = -1;
function levelBilderMalen(szene, n) {
  if (levelBilderNr === n) return;
  if (levelBilderNr >= 0) altesLevelBilderNr = levelBilderNr;
  levelBilderNr = n;
  const L = EINSTELLUNGEN.level[n];
  {
    textur(szene, "himmel" + n, 4, 256, 0, 0, () => {
      ctx.fillStyle = verlauf(0, 256, [mischen(L.himmel, -0.18), L.himmel, mischen(L.himmel, 0.45)]);
      ctx.fillRect(0, 0, 4, 256);
    }, 1);
    const berge = L.berge || mischen(L.himmel, -0.2), huegel = L.huegel || mischen(L.boden, 0.1);
    if (L.fliegen) {
      // In der Luft: Wolkenberge statt Hügel
      textur(szene, "berge" + n, 800, 190, 0, 180, () => zeichneWolkenBank(800, 150, berge, 1.3 + n, 50), 1.5);
      textur(szene, "huegel" + n, 640, 110, 0, 100, () => zeichneWolkenBank(640, 70, huegel, 0.4 + n * 2, 32), 1.5);
    } else {
      textur(szene, "berge" + n, 800, 190, 0, 180, () => zeichneHuegel(800, 170, berge, !!L.schnee, !!L.schnee, 1.3 + n), 1.5);
      textur(szene, "huegel" + n, 640, 110, 0, 100, () => zeichneHuegel(640, 85, huegel, false, false, 0.4 + n * 2), 1.5);
    }
    textur(szene, "gras" + n, 240, 36, 0, 10, () => zeichneGras(240, L), 2);
    textur(szene, "erde" + n, 300, 72, 0, 0, () => zeichneErde(300, L), 2);
  }
}
// Wird am Ende von malen() aufgerufen: dann zeigt kein Bild mehr die alten Level-Bilder
function alteLevelBilderWeg(szene) {
  if (altesLevelBilderNr < 0 || altesLevelBilderNr === levelBilderNr) return;
  for (const teil of LEVEL_TEILE) szene.textures.remove(teil + altesLevelBilderNr);
  altesLevelBilderNr = -1;
}

// =====================================================================
//  Die Szene: hier steht, was wo auf dem Bildschirm ist
// =====================================================================
const G = {};             // alle Grafik-Teile, die wir jedes Bild bewegen
let gebautesLevel = null; // für welches Level die Sachen schon da sind
let gebauterLevelNr = -1;

// Ein Streifen, der sich wiederholt (Berge, Hügel, Gras ...). faktor = wie schnell er mitläuft.
function streifen(szene, key, breite, y, tiefe, faktor) {
  return { szene, key, breite, y, tiefe, faktor, bilder: [] };
}
function streifenMalen(st, kamera, key) {
  const anzahl = Math.ceil(W / st.breite) + 2;
  while (st.bilder.length < anzahl) {
    st.bilder.push(bild(st.szene, key).setScrollFactor(0, 1).setDepth(st.tiefe));
  }
  const versatz = ((kamera * st.faktor) % st.breite + st.breite) % st.breite;
  st.bilder.forEach((b, i) => {
    if (b.texture.key !== key) { b.setTexture(key); const a = ANKER[key]; b.setOrigin(a.x, a.y).setScale(1 / a.ts); }
    b.setVisible(i < anzahl);
    b.setPosition(i * st.breite - versatz, st.y);
  });
}

function textStil(groesse, farbe = "#fff", rand = 5) {
  return {
    fontFamily: SCHRIFT, fontSize: groesse + "px", fontStyle: "700",
    color: farbe, stroke: "#1d3557", strokeThickness: rand,
    resolution: Math.min(4, Math.max(2, Math.ceil(skala))),
  };
}

function szeneBauen(szene) {
  alleBilderMalen(szene);
  const kam = szene.cameras.main;
  kam.setOrigin(0, 0);
  kam.setRoundPixels(false);

  // Hintergrund (bleibt am Bildschirm stehen)
  G.himmel = bild(szene, "himmel0").setScrollFactor(0, 0).setDepth(0);
  G.berge = streifen(szene, "berge0", 800, BODEN + 2, 1, 0.12);
  G.wolken = [];
  for (let i = 0; i < 12; i++) G.wolken.push(bild(szene, "wolke" + (i % 3)).setScrollFactor(0, 1).setDepth(2));
  G.huegel = streifen(szene, "huegel0", 640, BODEN + 2, 3, 0.4);
  // Boden
  G.erdeFlaeche = szene.add.rectangle(0, BODEN + 14, 10, 10, 0x000000).setOrigin(0, 0).setScrollFactor(0, 1).setDepth(4);
  G.erde = streifen(szene, "erde0", 300, BODEN + 22, 5, 1);
  G.gras = streifen(szene, "gras0", 240, BODEN, 6, 1);
  G.blumen = streifen(szene, "blumen", 970, BODEN, 7, 1);
  G.sonne = bild(szene, "sonne").setScrollFactor(0, 0).setDepth(0.5).setVisible(false);
  G.fernerVulkan = null;   // kommt erst im Drachen-Level dazu
  G.kamY = 0;              // so weit schaut die Kamera nach oben (am Vulkan)
  G.herbstbaeume = streifen(szene, "herbstbaeume", 900, BODEN + 2, 3.5, 0.6);
  G.dschungelbaeume = streifen(szene, "dschungelbaeume", 960, BODEN + 2, 3.5, 0.6);
  G.blaetter = [];
  const blattFarben = [0xe85d04, 0xffb703, 0xd00000, 0xf4a261];
  for (let i = 0; i < 26; i++) G.blaetter.push(bild(szene, "blatt").setScrollFactor(0, 1).setDepth(8).setTint(blattFarben[i % 4]).setVisible(false));
  G.flocken = [];
  for (let i = 0; i < 70; i++) G.flocken.push(bild(szene, "flocke").setScrollFactor(0, 1).setDepth(8).setVisible(false));

  // Spieler
  G.schatten = bild(szene, "schatten").setDepth(29);
  G.junge = bild(szene, "junge0").setDepth(30);
  G.szene = szene;
  G.rueckenSchwerter = [bild(szene, "schwert").setDepth(29.5), bild(szene, "schwert").setDepth(29.5)];
  G.ruestung = bild(szene, "ruestung").setDepth(30.5);
  G.rakete = bild(szene, "rakete").setDepth(29.4);
  G.flammen = [bild(szene, "flamme").setDepth(29.3), bild(szene, "flamme").setDepth(29.3)];
  G.schwert = bild(szene, "schwert").setDepth(31);
  G.faust = bild(szene, "faust").setDepth(31.5).setVisible(false);
  G.tier = bild(szene, "loewe0").setDepth(30).setFlipX(true).setVisible(false);   // Löwe (Level 10, wenn man ihn sich aussucht)
  G.schwung = szene.add.graphics().setDepth(32);

  // Funken und Staub
  const funkenStil = (farben, menge) => ({
    lifespan: { min: 350, max: 650 }, speed: { min: 60, max: 170 }, gravityY: 260,
    scale: { start: (1 / TS) * menge, end: 0 }, alpha: { start: 1, end: 0.2 },
    rotate: { min: 0, max: 360 }, tint: farben, emitting: false,
  });
  G.funken = szene.add.particles(0, 0, "funke", funkenStil([0xffd23f, 0xffffff, 0xffb000], 0.9)).setDepth(45);
  G.sterne = szene.add.particles(0, 0, "funke", funkenStil([0xffffff, 0xffd23f, 0xb48cff], 1.3)).setDepth(45);
  G.feuer = szene.add.particles(0, 0, "funke", funkenStil([0xff7b00, 0xffd23f, 0xd62828], 1.6)).setDepth(45);
  G.staub = szene.add.particles(0, 0, "staub", {
    lifespan: 400, speedX: { min: -70, max: 70 }, speedY: { min: -40, max: -5 },
    scale: { start: 1 / TS, end: 2 / TS }, alpha: { start: 0.7, end: 0 }, emitting: false,
  }).setDepth(28);

  // Drachen und Feuerkugeln (höchstens so viele wie in einem Level vorkommen)
  G.drachen = [];
  G.kugeln = [];

  // Fliegende Texte wie "+1"
  G.texte = [];

  // Anzeige oben (bleibt am Bildschirm stehen)
  G.hudBox = szene.add.graphics().setScrollFactor(0, 0).setDepth(100);
  G.hudMuenze = bild(szene, "muenzeHud", 34, 34).setScrollFactor(0, 0).setDepth(101);
  G.hudZahl = szene.add.text(56, 34, "0", textStil(28)).setOrigin(0, 0.5).setScrollFactor(0, 0).setDepth(101);
  G.balken = szene.add.graphics().setScrollFactor(0, 0).setDepth(100);
  G.levelText = szene.add.text(0, 62, "", textStil(18, "#fff", 4)).setOrigin(0.5).setScrollFactor(0, 0).setDepth(101);
  G.grossText = szene.add.text(0, 0, "", textStil(48, "#fff", 8)).setOrigin(0.5).setScrollFactor(0, 0).setDepth(101);
  G.hud = [G.hudBox, G.hudMuenze, G.hudZahl, G.balken, G.levelText, G.grossText];
  G.letzteZahl = null;
  G.letzterLevelText = null;
}

// Alles, was im Level steht, als Bilder hinstellen (passiert einmal pro Level)
function levelAufbauen(szene, LV, L) {
  if (G.welt) G.welt.forEach((o) => o.destroy());
  G.welt = [];
  const neu = (o) => { G.welt.push(o); return o; };
  if (L.drachenLevel) {
    drachenBilderMalen(szene);
    if (!G.fernerVulkan) G.fernerVulkan = bild(szene, "fernerVulkan").setScrollFactor(0, 1).setDepth(0.6);
    // Die Burg: du läufst aus ihrem Tor heraus
    G.burg = neu(bild(szene, "burg", -235, BODEN).setDepth(8));
  } else G.burg = null;
  if (L.zombieLevel) {
    zombieBilderMalen(szene);
    if (!G.fernerVulkan) G.fernerVulkan = bild(szene, "fernerVulkan").setScrollFactor(0, 1).setDepth(0.6);
  }
  G.riese = null; G.bretter = [];
  if (LV.lava) {
    const lava = LV.lava;
    // unten das Lava-Loch, darüber die Bretter
    lava._bild = neu(bild(szene, "lavaLoch", lava.x, BODEN - 4).setDepth(7.5));
    for (const b of lava.bretter) G.bretter.push({ b, o: neu(bild(szene, "brett", b.x, BODEN - 3).setDepth(7.7)) });
  }
  if (LV.riese) G.riese = neu(bild(szene, "riese0", LV.riese.x + 30, BODEN - 100).setDepth(26));
  G.vulkan = [];
  if (LV.vulkan) {
    const v = LV.vulkan;
    G.vulkan.push({ x: v.fuss, b: v.hang, o: neu(bild(szene, "vulkanHang", v.fuss, BODEN).setDepth(7.6)) });
    for (let x = v.fuss + v.hang, i = 0; x < LV.ziel + 1600; x += 400, i++) {
      G.vulkan.push({ x, b: 400, o: neu(bild(szene, "vulkanOben", x - 1, BODEN - v.hoehe).setDepth(7.6).setFlipX(i % 2 === 1).setScale(401 / 400 / ANKER.vulkanOben.ts, 1 / ANKER.vulkanOben.ts)) });
    }
  }
  if (LV.boss) {
    const B = LV.boss, by = bodenBei(LV, B.x);
    G.lavaGlut = neu(bild(szene, "lavaGlut", B.x + 40, by - 20).setDepth(7.4));
    G.boss = neu(bild(szene, "endboss", B.x, by).setDepth(25).setScale(1.3 / ANKER.endboss.ts));
    G.bossSchatten = neu(bild(szene, "schatten", B.x + 10, by + 1).setDepth(19).setScale(5 / TS, 2 / TS));
    G.klotz = neu(bild(szene, "klotz").setDepth(41).setScale(0.7 / ANKER.klotz.ts));
    G.klotzText = neu(szene.add.text(0, 0, "", textStil(20, "#fff", 5)).setOrigin(0.5).setDepth(42));
  } else G.boss = null;
  for (const k of LV.kisten) {
    k._bild = neu(L.schneemaenner
      ? bild(szene, "schneemann", k.x + k.b / 2, BODEN).setDepth(20)
      : k.hotdog ? bild(szene, "hotdog", k.x, BODEN).setDepth(20)
      : k.baum ? bild(szene, "baum", k.x, BODEN).setDepth(20)
      : k.busch ? bild(szene, "busch", k.x, BODEN).setDepth(20)
      : k.palme ? bild(szene, "palme", k.x, BODEN).setDepth(20)
      : k.blume !== undefined ? bild(szene, "blume" + k.blume, k.x, BODEN).setDepth(20)
      : k.rohr ? bild(szene, "rohr", k.x, BODEN).setDepth(20)
      : k.statue ? bild(szene, "statue", k.x, BODEN).setDepth(20)
      : k.fressblume ? bild(szene, "fressblume", k.x, BODEN).setDepth(20)
      : k.steinklotz ? bild(szene, "steinklotz", k.x, BODEN).setDepth(20)
      : bild(szene, "kiste", k.x, BODEN).setDepth(20));
    k._schatten = neu(bild(szene, "schatten", k.x + k.b / 2, BODEN + 1).setDepth(19).setScale((1.1 * k.b) / 44 / TS, 1 / TS));
  }
  for (const m of LV.monster) {
    m._bild = neu(bild(szene, m.loewe ? "loewe0" : m.zombie ? "zombie0" : "monster0", m.x, m.flug ? m.y : BODEN).setDepth(21));
    m._schatten = neu(bild(szene, "schatten", m.x, BODEN + 1).setDepth(19));
    if (m.flug) m._fluegel = [neu(bild(szene, "fluegel").setDepth(20.9)), neu(bild(szene, "fluegel").setDepth(20.9).setFlipX(true).setOrigin(1 - ANKER.fluegel.x, ANKER.fluegel.y))];
  }
  for (const m of LV.muenzen) m._bild = neu(bild(szene, "muenze", m.x, m.y).setDepth(22));
  const fy = BODEN - EINSTELLUNGEN.fragezeichenHoehe;
  for (const f of LV.fragen) f._bild = neu(bild(szene, "frage", f.x, f.y || fy).setDepth(23));
  for (const g of LV.gewitter) g._bild = neu(bild(szene, "gewitter", g.x, g.y).setDepth(24));
  for (const g of LV.abgruende) g._bild = neu(bild(szene, "abgrund", g.x, BODEN - 4).setDepth(7.5));
  for (const p of LV.pflanzen) p._bild = neu(bild(szene, "pflanze", p.x, p.rohrOben).setDepth(19.5));
  if (LV.schwertFund) {
    // Schwert steckt mit der Spitze im Boden und leuchtet
    LV.schwertFund._glanz = neu(bild(szene, "schwertGlanz", LV.schwertFund.x, BODEN - 30).setDepth(21.5));
    LV.schwertFund._bild = neu(bild(szene, "schwert", LV.schwertFund.x, BODEN - 40).setDepth(21.6).setRotation(Math.PI));
  }
  G.fahne = neu(bild(szene, "fahne", LV.ziel, bodenBei(LV, LV.ziel)).setDepth(18));
  G.drachen.forEach((d) => d.destroy());
  G.kugeln.forEach((k) => { k.bild.destroy(); k.text.destroy(); });
  G.drachen = LV.drachen.map(() => bild(szene, "drache0").setDepth(40).setVisible(false));
  G.kugeln = LV.drachen.map(() => ({
    bild: bild(szene, "kugel").setDepth(41).setVisible(false),
    text: szene.add.text(0, 0, "", textStil(19, "#fff", 5)).setOrigin(0.5).setDepth(42).setVisible(false),
  }));
  G.texte.forEach((t) => t.destroy());
  G.texte = [];
}

function hintergrundFarben(n, L) {
  levelBilderMalen(G.szene, n);
  G.himmel.setTexture("himmel" + n);
  G.erdeFlaeche.setFillStyle(farbeZahl(L.erde));
  const a = farbeAlpha(L.wolken);
  G.wolken.forEach((w) => w.setAlpha(a).setTint(L.drachenLevel ? 0x8a7a88 : 0xffffff));
}

// ---------- Effekte (werden von game.js aufgerufen) ----------
function effekt(art, x, y) {
  if (!G.funken) return;
  if (art === "muenze") G.funken.explode(6, x, y);
  else if (art === "monster") G.sterne.explode(12, x, y);
  else if (art === "drache") G.feuer.explode(22, x, y);
  else if (art === "blitz") G.funken.explode(14, x, y);
  else if (art === "level" && G.szene) G.szene.cameras.main.flash(500, 255, 255, 255); // neue Welt: kurz hell aufblitzen
}

// ---------- Jedes Bild: alles an die richtige Stelle schieben ----------
let warAmBoden = true;
function malen(szene) {
  const L = spiel ? spiel.L : EINSTELLUNGEN.level[0];
  const n = Math.max(0, EINSTELLUNGEN.level.indexOf(L));
  if (n !== gebauterLevelNr) { gebauterLevelNr = n; hintergrundFarben(n, L); }
  const kamera = spiel ? spiel.x - MANN_X : (performance.now() / 1000) * 60;
  const kam = szene.cameras.main;
  // Am Vulkan geht es bergauf: die Kamera schaut mit nach oben
  const kamZiel = spiel ? (BODEN - bodenBei(spiel.level, spiel.x)) * 1.12 : 0;
  G.kamY = Math.abs(kamZiel - G.kamY) > 200 ? kamZiel : G.kamY + (kamZiel - G.kamY) * 0.12;
  kam.setScroll(kamera, -obenRand - G.kamY);
  const sx = (welt) => welt - kamera;
  const sichtbar = (x) => sx(x) > -90 && sx(x) < W + 90;
  const hoehe = canvas.height / skala;

  // Himmel und Boden
  G.himmel.setPosition(0, 0).setDisplaySize(W, hoehe);
  streifenMalen(G.berge, kamera, "berge" + n);
  streifenMalen(G.huegel, kamera, "huegel" + n);
  streifenMalen(G.erde, kamera, "erde" + n);
  streifenMalen(G.gras, kamera, "gras" + n);
  alteLevelBilderWeg(szene);   // jetzt benutzt kein Bild mehr die Bilder vom vorigen Level
  G.erdeFlaeche.setSize(W, hoehe);
  if (L.blumen) streifenMalen(G.blumen, kamera, "blumen");
  else G.blumen.bilder.forEach((b) => b.setVisible(false));
  if (L.herbst) streifenMalen(G.herbstbaeume, kamera, "herbstbaeume");
  else G.herbstbaeume.bilder.forEach((b) => b.setVisible(false));
  if (L.dschungel) streifenMalen(G.dschungelbaeume, kamera, "dschungelbaeume");
  else G.dschungelbaeume.bilder.forEach((b) => b.setVisible(false));

  // Wolken (bewegen sich langsamer = sieht weit weg aus)
  G.wolken.forEach((w, i) => {
    const wx = ((i * 420 - kamera * 0.3) % (W + 400) + W + 400) % (W + 400) - 200;
    w.setPosition(wx, 60 + ((i * 53) % 120));
  });
  // Schnee: Schneeflocken fallen vom Himmel
  const t = performance.now() / 1000;
  G.flocken.forEach((f, i) => {
    f.setVisible(!!L.schnee);
    if (!L.schnee) return;
    const fx = ((i * 131 - kamera * 0.6 + Math.sin(t + i) * 10) % W + W) % W;
    const fy = ((i * 53 + t * (30 + (i % 5) * 8)) % (BODEN + obenRand)) - obenRand;
    f.setPosition(fx, fy).setScale((2 + (i % 3)) / 4.5 / ANKER.flocke.ts);
  });

  // Herbst: bunte Blätter fallen und schaukeln
  G.blaetter.forEach((b, i) => {
    b.setVisible(!!L.herbst);
    if (!L.herbst) return;
    const bx = ((i * 157 - kamera * 0.8 + Math.sin(t * 1.3 + i) * 25) % W + W) % W;
    const by = ((i * 61 + t * (35 + (i % 4) * 9)) % (BODEN + obenRand)) - obenRand;
    b.setPosition(bx, by).setRotation(Math.sin(t * 2 + i) * 1.2).setScale((1 + (i % 3) * 0.25) / ANKER.blatt.ts);
  });

  if (G.fernerVulkan) G.fernerVulkan.setVisible(!!spiel && !!(L.drachenLevel || L.zombieLevel)).setPosition(W * 0.72, BODEN - 40);
  const nichtsZeigen = !spiel;
  G.hud.forEach((o) => o.setVisible(!nichtsZeigen));
  G.junge.setVisible(!nichtsZeigen);
  G.schatten.setVisible(!nichtsZeigen);
  G.schwert.setVisible(false);
  G.faust.setVisible(false);
  G.ruestung.setVisible(false);
  G.rakete.setVisible(false);
  G.flammen.forEach((f) => f.setVisible(false));
  G.rueckenSchwerter.forEach((r) => r.setVisible(false));
  G.schwung.clear();
  if (G.welt) G.welt.forEach((o) => o.setVisible(false));
  G.drachen.forEach((d) => d.setVisible(false));
  G.kugeln.forEach((k) => { k.bild.setVisible(false); k.text.setVisible(false); });
  G.texte.forEach((tx) => tx.setVisible(false));
  if (nichtsZeigen) { gebautesLevel = null; return; }

  const LV = spiel.level;
  if (LV !== gebautesLevel) { gebautesLevel = LV; levelAufbauen(szene, LV, L); }

  // Kisten (oder Schneemänner)
  for (const k of LV.kisten) {
    const v = sichtbar(k.x);
    k._bild.setVisible(v); k._schatten.setVisible(v);
    if (v && k.fressblume) {
      const key = Math.sin(t * 5 + k.x) > 0.3 ? "fressblumeZu" : "fressblume";   // schnappt immer wieder zu
      if (k._bild.texture.key !== key) k._bild.setTexture(key);
    }
  }
  // Monster
  const lauf = Math.floor((((spiel.x / 12) % (Math.PI * 2)) / (Math.PI * 2)) * MONSTER_BILDER);
  for (const m of LV.monster) {
    const v = sichtbar(m.x) && m.umfallen <= 1.2;
    m._bild.setVisible(v);
    m._schatten.setVisible(v && m.lebt && !m.flug);
    if (m._fluegel) m._fluegel.forEach((f) => f.setVisible(v && m.lebt));
    if (!v) continue;
    m._bild.x = m.x; m._schatten.x = m.x;
    if (m.flug) {
      // fliegt: Flügel schlagen; besiegt = fällt nach unten
      m._bild.y = m.lebt ? m.y : m.y + m.umfallen * m.umfallen * 400;
      const schlag = Math.sin(t * 16 + m.x) * 0.45;
      m._fluegel[0].setPosition(m.x - 12, m.y - 24).setRotation(schlag);
      m._fluegel[1].setPosition(m.x + 12, m.y - 24).setRotation(-schlag);
    }
    if (m.reingefallen) m._bild.y = BODEN + m.umfallen * m.umfallen * 500; // fällt in den Abgrund
    if (m.lebt) {
      m._bild.setTexture((m.loewe ? "loewe" : m.zombie ? "zombie" : "monster") + (m.loewe ? (lauf * 2) % MONSTER_BILDER : lauf)); // Löwen rennen schneller
    } else {
      // umfallen: nach hinten kippen und verschwinden
      m._bild.setTexture(m.loewe ? "loeweUm" : m.zombie ? "zombieUm" : "monsterUm");
      m._bild.setAlpha(Math.max(0, 1 - m.umfallen / 1.2));
      m._bild.setRotation(Math.min(1, m.umfallen * 3) * Math.PI / 2);
    }
  }
  // Schwert zum Finden: leuchtet und funkelt, bis man es hat
  const fund = LV.schwertFund;
  if (fund) {
    const v = !fund.weg && !spiel.schwert && sichtbar(fund.x);
    fund._bild.setVisible(v); fund._glanz.setVisible(v);
    if (v) {
      fund._bild.setScale(1.35 / ANKER.schwert.ts);
      fund._glanz.setScale((1 + Math.sin(t * 4) * 0.15) / ANKER.schwertGlanz.ts).setAlpha(0.75 + Math.sin(t * 4) * 0.25);
    }
  }
  // Fleischfressende Pflanzen: kommen aus dem Rohr hoch und schnappen
  for (const p of LV.pflanzen) {
    const v = !p.weg && p.raus > 0.01 && sichtbar(p.x);
    p._bild.setVisible(v);
    if (!v) continue;
    const hoch = EINSTELLUNGEN.pflanzenHoehe * p.raus;
    const key = p.beissZeit > 0 || Math.sin(t * 7 + p.x) > 0.55 ? "pflanzeZu" : "pflanze";
    if (p._bild.texture.key !== key) p._bild.setTexture(key);
    const ts = ANKER[key].ts;
    // nur das Stück zeigen, das aus dem Rohr guckt (Rest steckt im Rohr)
    p._bild.setPosition(p.x, p.rohrOben - hoch).setCrop(0, 0, 64 * ts, (hoch + 6) * ts);
  }
  // Münzen (drehen sich ein bisschen)
  for (const m of LV.muenzen) {
    const v = !m.weg && sichtbar(m.x);
    m._bild.setVisible(v);
    if (v) m._bild.scaleX = (0.35 + 0.65 * Math.abs(Math.cos(t * 3 + m.x * 0.01))) / ANKER.muenze.ts;
  }
  // Fragezeichen-Blöcke (leuchten ein bisschen, solange sie noch nicht benutzt sind)
  for (const f of LV.fragen) {
    const v = sichtbar(f.x);
    f._bild.setVisible(v);
    if (!v) continue;
    if (f.fertig && f._bild.texture.key !== "frageLeer") f._bild.setTexture("frageLeer").setScale(1 / ANKER.frageLeer.ts);
    else if (!f.fertig) f._bild.setScale((1 + Math.sin(t * 5) * 0.04) / ANKER.frage.ts);
  }
  for (const g of LV.abgruende) g._bild.setVisible(sichtbar(g.x) || sichtbar(g.x + g.b));
  // Brücke über den Vulkan: Bretter wackeln, fallen runter und kommen wieder
  for (const { b, o } of G.bretter) {
    const z = brettZustand(b, LV.zeit);
    const v = sichtbar(b.x) && (z.da || z.weg < 0.7);
    o.setVisible(v);
    if (!v) continue;
    if (z.da) o.setPosition(b.x + (z.wackelt ? Math.sin(t * 60 + b.x) * 2 : 0), BODEN - 3).setAlpha(1).setRotation(0);
    else o.setPosition(b.x, BODEN - 3 + z.weg * z.weg * 500).setAlpha(1 - z.weg / 0.7).setRotation(z.weg * 0.8);
  }
  if (LV.lava) LV.lava._bild.setVisible(sichtbar(LV.lava.x) || sichtbar(LV.lava.x + LV.lava.b) || (LV.lava.x < kamera && LV.lava.x + LV.lava.b > kamera + W));
  // Riesendrache: schwebt vor dir und fliegt weg, wenn er dich durchlässt
  const R = LV.riese;
  if (R && G.riese) {
    const f = R.zustand === "fliegt" ? R.fliegt : 0;
    const v = sichtbar(R.x) && f < 3;
    G.riese.setVisible(v);
    if (v) {
      const phase = Math.floor(((t * 3) % 1) * 4);
      G.riese.setTexture("riese" + phase).setPosition(R.x + 30 + f * 260, BODEN - 100 + Math.sin(t * 2) * 8 - f * f * 90).setAlpha(Math.max(0, 1 - f / 3));
    }
  }
  // Sonne oben rechts am Himmel, die Strahlen drehen sich langsam
  G.sonne.setVisible(!!L.sonne);
  if (L.sonne) G.sonne.setPosition(W - 150, 95).setRotation(t * 0.15);
  if (G.burg) G.burg.setVisible(sichtbar(-235) || sichtbar(235));
  // Vulkan und Endboss
  if (G.vulkan) for (const st of G.vulkan) st.o.setVisible(st.x + st.b > kamera - 20 && st.x < kamera + W + 20);
  const B = LV.boss;
  if (B && G.boss) {
    const by = bodenBei(LV, B.x);
    const v = B.x - kamera < W + 220 && B.fall < 2;
    G.boss.setVisible(v); G.bossSchatten.setVisible(v && !B.besiegt); G.lavaGlut.setVisible(B.x - kamera < W + 260);
    G.lavaGlut.setAlpha(0.65 + Math.sin(t * 3) * 0.25);
    if (v) {
      const key = B.wirft > 0 ? "endbossWurf" : "endboss";
      if (G.boss.texture.key !== key) G.boss.setTexture(key);
      if (B.getroffen > 0) G.boss.setTintFill(0xffffff); else G.boss.clearTint();
      if (B.besiegt) {
        // fällt um und verschwindet
        G.boss.setRotation(Math.min(1, B.fall) * 1.4).setAlpha(Math.max(0, 1 - B.fall / 2)).setPosition(B.x + B.fall * 60, by);
      } else {
        G.boss.setRotation(0).setAlpha(1).setPosition(B.x + (B.getroffen > 0 ? 6 : 0), by + Math.sin(t * 2.2) * 3);
      }
    }
    const k = B.klotz;
    G.klotz.setVisible(!!k); G.klotzText.setVisible(!!k);
    if (k) {
      G.klotz.setPosition(k.x, k.y).setRotation(k.vy === 0 ? (k.x / 30) % (Math.PI * 2) : 0);
      if (G.klotzText.text !== k.aufgabe.text) G.klotzText.setText(k.aufgabe.text);
      G.klotzText.setPosition(k.x, k.y - 44);
    }
  }
  for (const g of LV.gewitter) {
    const v = sichtbar(g.x);
    g._bild.setVisible(v);
    if (v) g._bild.y = g.y + Math.sin(t * 2 + g.x) * 3; // schwebt ein bisschen
  }
  G.fahne.setVisible(sichtbar(LV.ziel));

  // Der Junge
  const blinkt = spiel.autschZeit > 0 && Math.floor(spiel.autschZeit * 10) % 2 === 0;
  const jx = spiel.x;
  // Salto: der Junge dreht sich einmal ganz rum (um die Mitte vom Körper)
  const dreh = spiel.saltoZeit > 0 ? (1 - spiel.saltoZeit / EINSTELLUNGEN.saltoZeit) * Math.PI * 2 : 0;
  const drehen = (b) => dreh
    ? b.setOrigin(0.5, 0.5).setPosition(jx, spiel.y - 38).setRotation(dreh)
    : b.setOrigin(ANKER.jungeLuft.x, ANKER.jungeLuft.y).setPosition(jx, spiel.y).setRotation(0);
  const tier = spiel.kraft === "tier";
  drehen(G.junge.setVisible(!blinkt && !tier));
  G.tier.setVisible(tier && !blinkt);
  if (tier) {
    const art = spiel.tier || "loewe";
    tierBilderMalen(szene, art);
    let key;
    if (art === "biene") key = "biene" + (Math.floor(t * 20) % 2);   // Flügel schwirren
    else {
      const tp = Math.floor((((spiel.x / 10) % (Math.PI * 2)) / (Math.PI * 2)) * MONSTER_BILDER) % MONSTER_BILDER;
      key = art + (spiel.amBoden ? tp : 0);
    }
    G.tier.setTexture(key).setPosition(jx, spiel.y);
  }
  if (spiel.schwert && !jungeSDa) jungeSMalen(szene);      // Schwert-Bilder erst jetzt malen
  const jungeBild = spiel.schwert ? "jungeS" : "junge";   // mit Schwert: Arm hält still
  if (!spiel.amBoden) G.junge.setTexture(jungeBild + "Luft");
  else {
    const phase = ((spiel.x / 18) % (Math.PI * 2)) / (Math.PI * 2);
    G.junge.setTexture(jungeBild + (Math.floor(phase * LAUF_BILDER) % LAUF_BILDER));
  }
  const jBoden = bodenBei(LV, jx);
  const hochOben = Math.min(1, (jBoden - spiel.y) / 250);
  G.schatten.setPosition(jx, jBoden + 1).setScale((1 - hochOben * 0.6) / TS).setAlpha(1 - hochOben * 0.5);
  if (spiel.amBoden && !warAmBoden && !spiel.pause) G.staub.explode(7, jx, jBoden);
  warAmBoden = spiel.amBoden;

  if ((L.fliegen || spiel.kraft === "fliegen") && !blinkt) {
    // Raketen-Rucksack, Flammen wenn man drückt (oder klein beim Schweben)
    G.rakete.setVisible(true).setPosition(jx, spiel.y);
    const an = spiel.halten;
    G.flammen.forEach((f, i) => {
      const flackern = 0.75 + Math.sin(t * 40 + i * 2) * 0.25;
      f.setVisible(an || !spiel.amBoden).setPosition(jx - 17 + i * 8, spiel.y - 26)
        .setScale(0.8 / TS, ((an ? 1.1 : 0.35) * flackern) / TS);
    });
  }
  if (spiel.ruestung && !blinkt && !tier) {
    drehen(G.ruestung.setVisible(true).setTint(figur().dunkleRuestung ? 0x3a3a44 : 0xffffff));
  }
  if (spiel.schwert && !blinkt && !dreh && !tier) {
    // zwei Schwerter über Kreuz auf dem Rücken
    G.rueckenSchwerter[0].setVisible(true).setPosition(jx - 12, spiel.y - 74).setRotation(Math.PI - 0.6);
    G.rueckenSchwerter[1].setVisible(true).setPosition(jx - 2, spiel.y - 77).setRotation(Math.PI - 0.15);
    const hz = spiel.hauZeit;
    const winkel = hz > 0 ? -1.6 + (1 - hz / 0.35) * 2.6 : -0.5;
    G.schwert.setVisible(true).setPosition(jx + 9, spiel.y - 32).setRotation(winkel);
    G.faust.setVisible(true).setPosition(jx + 9, spiel.y - 30);
    if (hz > 0) {
      // Schwung-Streifen
      G.schwung.lineStyle(4, 0xffffff, 0.7);
      G.schwung.beginPath();
      G.schwung.arc(jx + 9, spiel.y - 32, 50, -1.6 - Math.PI / 2 + 0.2, winkel - Math.PI / 2, false);
      G.schwung.strokePath();
    }
  }

  // Drachen und ihre Aufgaben-Kugeln (sie fliegen mit dem Bildschirm mit)
  LV.drachen.forEach((d, i) => {
    if (d.zustand === "wartet" || d.zustand === "weg") return;
    const db = G.drachen[i];
    db.setVisible(true);
    if (d.zustand === "besiegt") {
      db.setTexture("drache0").setPosition(kamera + d.sx, d.sy).setRotation(d.fall * 4).setAlpha(Math.max(0.2, 1 - d.fall / 2));
    } else {
      const phase = (((d.zeit * 9) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / (Math.PI * 2);
      db.setTexture("drache" + (Math.floor(phase * DRACHE_BILDER) % DRACHE_BILDER));
      db.setPosition(kamera + d.sx, d.sy + Math.sin(d.zeit * 3) * 6).setRotation(0).setAlpha(1);
    }
    if (d.zustand === "schiesst" || d.zustand === "zurueck") {
      const k = d.kugel, kb = G.kugeln[i];
      kb.bild.setVisible(true).setPosition(kamera + k.x, k.y).setRotation(d.zustand === "zurueck" ? Math.PI : 0);
      if (kb.text.text !== k.aufgabe.text) kb.text.setText(k.aufgabe.text);
      kb.text.setVisible(true).setPosition(kamera + k.x, k.y - 30);
    }
  });

  // Fliegende Texte
  let frei = 0;
  for (const tx of spiel.texte) {
    let o = G.texte[frei++];
    if (!o) { o = szene.add.text(0, 0, "", textStil(24, "#fff", 5)).setOrigin(0.5).setDepth(50); G.texte.push(o); }
    const inhalt = tx.text.replace("+0 ", "");
    if (o.text !== inhalt) {
      o.setText(inhalt);
      o.setColor(tx.text.startsWith("+") ? "#ffffff" : "#ff6b6b");
    }
    o.setVisible(true).setPosition(tx.x, tx.y).setAlpha(Math.min(1, tx.zeit * 3));
  }

  // Anzeige oben: Münzen und Weg bis zum Ziel
  if (G.letzteZahl !== spiel.muenzen) {
    G.letzteZahl = spiel.muenzen;
    G.hudZahl.setText(String(spiel.muenzen));
    G.hudBoxBreite = null;
  }
  const boxB = 58 + G.hudZahl.width + 2;
  if (G.hudBoxBreite !== boxB) {
    G.hudBoxBreite = boxB;
    G.hudBox.clear();
    G.hudBox.fillStyle(0x1d3557, 0.45);
    G.hudBox.fillRoundedRect(12, 12, boxB, 44, 22);
  }
  const balkenB = Math.min(300, W - 300), balkenX = (W - balkenB) / 2;
  // Beim Endboss zeigt der Balken oben, wie viele Schläge er noch aushält
  const boss = spiel.level.boss;
  const bossKampf = boss && !boss.besiegt && boss.x - spiel.x < W;
  const anteil = bossKampf ? boss.leben / EINSTELLUNGEN.endbossSchlaege : Math.min(1, spiel.x / spiel.level.ziel);
  G.balken.clear();
  G.balken.fillStyle(0x1d3557, 0.4);
  G.balken.fillRoundedRect(balkenX - 3, 19, balkenB + 6, 22, 11);
  G.balken.fillStyle(0xffffff, 0.6);
  G.balken.fillRoundedRect(balkenX, 22, balkenB, 16, 8);
  if (anteil > 0.02 || bossKampf) {
    G.balken.fillStyle(bossKampf ? 0x8e44ad : 0xe63946, 1);
    G.balken.fillRoundedRect(balkenX, 22, Math.max(16, balkenB * anteil), 16, 8);
    G.balken.fillStyle(0xffffff, 0.3);
    G.balken.fillRoundedRect(balkenX + 4, 24, Math.max(8, balkenB * anteil - 8), 5, 2.5);
  }
  const levelText = `Level ${spiel.levelNr + 1}: ${L.name}`;
  const riese = spiel.level.riese;
  const drachenText = riese && riese.zustand !== "fliegt"
    ? ` · 🐉 ${spiel.level.drachen.filter((d) => d.besiegt).length}/${spiel.level.drachen.length}` : "";
  const obenText = bossKampf ? `Endboss: noch ${boss.leben} Schläge` : levelText + drachenText;
  if (G.letzterLevelText !== obenText) {
    G.letzterLevelText = obenText;
    G.levelText.setText(obenText);
    G.grossText.setText(levelText);
  }
  G.levelText.setPosition(W / 2, 60);
  // Am Anfang vom Level groß in der Mitte
  const gross = spiel.x < L.tempo * 2;
  G.grossText.setVisible(gross).setPosition(W / 2, 150 + obenRand);
  if (gross) G.grossText.setScale(1 + Math.max(0, 0.25 - spiel.x / L.tempo) * 0.6);
}

// =====================================================================
//  Bildschirmgröße und Start
// =====================================================================
function groesseAnpassen() {
  // Mehr als 2-fache Pixeldichte sieht man nicht, kostet aber viel Rechenzeit
  pixelDichte = Math.min(window.devicePixelRatio || 1, 2);
  const cw = Math.round(window.innerWidth * pixelDichte);
  const ch = Math.round(window.innerHeight * pixelDichte);
  // Quer: Höhe füllt den Bildschirm. Hochkant: Breite füllt den Bildschirm,
  // damit man trotzdem genug vom Weg vor sich sieht.
  skala = Math.min(ch / H, cw / MIN_BREITE);
  W = cw / skala;
  obenRand = (ch / skala - H) * 0.6;
  if (spielEngine) {
    spielEngine.scale.resize(cw, ch);
    canvas.style.width = "100vw";
    canvas.style.height = "100vh";
    const kam = spielEngine.scene.scenes[0] && spielEngine.scene.scenes[0].cameras.main;
    if (kam) { kam.setSize(cw, ch); kam.setZoom(skala); }
  }
}

class SpielSzene extends Phaser.Scene {
  constructor() { super("spiel"); }
  create() {
    szeneBauen(this);
    groesseAnpassen();
  }
  update(zeit, delta) {
    const dt = Math.min(delta / 1000, 1 / 30);
    aktualisieren(dt);
    malen(this);
  }
}

async function grafikStarten() {
  // Erst die Schrift laden, damit "?" und Texte gleich richtig aussehen
  try {
    await Promise.race([
      Promise.all([document.fonts.load(`700 40px ${SCHRIFT}`), document.fonts.load(`600 20px ${SCHRIFT}`)]),
      new Promise((r) => setTimeout(r, 2500)),
    ]);
  } catch (e) { /* egal, dann eben Ersatzschrift */ }
  groesseAnpassen();
  // Bilder so fein malen, wie es der Bildschirm braucht (2 bis 4)
  // (höchstens 3: feiner sieht man kaum, braucht aber fast doppelt so viel Speicher)
  TS = Math.min(3, Math.max(2, Math.ceil(skala)));
  // WebGL = Grafikkarte (schnell). Nur wenn das Gerät das nicht kann, ohne.
  let webgl = false;
  try { webgl = !!document.createElement("canvas").getContext("webgl"); } catch (e) { webgl = false; }
  spielEngine = new Phaser.Game({
    type: webgl ? Phaser.WEBGL : Phaser.CANVAS,
    canvas,
    width: Math.round(W * skala),
    height: Math.round(canvas.clientHeight * pixelDichte) || Math.round(window.innerHeight * pixelDichte),
    backgroundColor: "#7ec8ff",
    scale: { mode: Phaser.Scale.NONE },
    render: { antialias: true, powerPreference: "high-performance" },
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
    audio: { noAudio: true },
    banner: false,
    scene: SpielSzene,
  });
  window.addEventListener("resize", groesseAnpassen);
  // Wenn dem Gerät der Grafikspeicher ausgeht, wird das Bild schwarz ("WebGL verloren").
  // Dann zeigen wir einen Hinweis: Antippen lädt das Spiel neu.
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    if (spiel && !spiel.fertig) spiel.angehalten = true;
    document.getElementById("grafikWeg").classList.remove("versteckt");
  });
}
grafikStarten();
