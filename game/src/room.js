// room.js — paints the one room of The Flooded Glasshouse in a single
// frame: glass dome and moon, the locked cabinet, the chalk tally board
// (the clue in plain sight), the carved mural, the potting bench, the
// ivy-choked brass valve, the flooded pool and the iron door.

export const W = 1280;
export const H = 720;
export const INVENTORY_Y = 648;

// Clickable regions of the room, shared with input.js.
export const HOTSPOTS = [
  { id: "cabinet", label: "Glass cabinet — 3-digit lock", x: 66, y: 196, w: 196, h: 372 },
  { id: "board", label: "Chalk tally board", x: 304, y: 168, w: 196, h: 168 },
  { id: "mural", label: "Carved mural over the pool", x: 522, y: 140, w: 252, h: 118 },
  { id: "bench", label: "Potting bench", x: 452, y: 428, w: 268, h: 140 },
  { id: "dial", label: "Brass valve dial", x: 756, y: 322, w: 168, h: 196 },
  { id: "plaque", label: "Mossy plaque over the door", x: 1004, y: 104, w: 168, h: 46 },
  { id: "keypad", label: "Door keypad", x: 932, y: 330, w: 58, h: 96 },
  { id: "door", label: "Iron door", x: 1002, y: 160, w: 188, h: 440 },
  { id: "pool", label: "Flooded pool", x: 420, y: 548, w: 440, h: 92 },
];

// Small deterministic generator so the room is identical every frame.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

// One glyph vocabulary for mural, dial rings and inventory icons.
export function drawSymbol(g, name, x, y, r, color) {
  g.save();
  g.translate(x, y);
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = Math.max(2, r * 0.14);
  g.lineCap = "round";
  if (name === "moon") {
    g.beginPath();
    g.arc(0, 0, r * 0.82, Math.PI * 0.32, Math.PI * 1.68);
    g.arc(r * 0.42, 0, r * 0.66, Math.PI * 1.55, Math.PI * 0.45, true);
    g.closePath();
    g.fill();
  } else if (name === "star") {
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? r : r * 0.45;
      const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
      i === 0 ? g.moveTo(px, py) : g.lineTo(px, py);
    }
    g.closePath();
    g.fill();
  } else if (name === "leaf") {
    g.beginPath();
    g.moveTo(-r * 0.7, r * 0.75);
    g.quadraticCurveTo(-r * 0.75, -r * 0.55, r * 0.75, -r * 0.8);
    g.quadraticCurveTo(r * 0.7, r * 0.6, -r * 0.7, r * 0.75);
    g.fill();
    g.strokeStyle = "rgba(4,20,18,0.55)";
    g.beginPath();
    g.moveTo(-r * 0.62, r * 0.68);
    g.quadraticCurveTo(0, 0, r * 0.66, -r * 0.7);
    g.stroke();
  } else if (name === "drop") {
    g.beginPath();
    g.moveTo(0, -r);
    g.quadraticCurveTo(r * 0.85, r * 0.25, r * 0.55, r * 0.62);
    g.quadraticCurveTo(0, r * 1.02, -r * 0.55, r * 0.62);
    g.quadraticCurveTo(-r * 0.85, r * 0.25, 0, -r);
    g.fill();
  } else if (name === "sun") {
    g.beginPath();
    g.arc(0, 0, r * 0.48, 0, Math.PI * 2);
    g.fill();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      g.beginPath();
      g.moveTo(Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66);
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      g.stroke();
    }
  }
  g.restore();
}

function drawSkyAndDome(g, t) {
  const sky = g.createLinearGradient(0, 0, 0, 560);
  sky.addColorStop(0, "#06181f");
  sky.addColorStop(0.55, "#0a2a2c");
  sky.addColorStop(1, "#0d3532");
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);

  // stars through the glass
  const rand = rng(1897);
  g.fillStyle = "rgba(220,240,235,0.7)";
  for (let i = 0; i < 90; i++) {
    const x = rand() * W, y = rand() * 300, r = rand() * 1.4 + 0.4;
    g.globalAlpha = 0.25 + rand() * 0.6;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;

  // the moon, high over the dome, with its halo
  const halo = g.createRadialGradient(648, 96, 10, 648, 96, 190);
  halo.addColorStop(0, "rgba(214,238,226,0.5)");
  halo.addColorStop(1, "rgba(214,238,226,0)");
  g.fillStyle = halo;
  g.fillRect(440, -90, 420, 380);
  g.fillStyle = "#e8f3e4";
  g.beginPath(); g.arc(648, 96, 44, 0, Math.PI * 2); g.fill();
  g.fillStyle = "rgba(160,190,175,0.5)";
  [[632, 82, 9], [664, 112, 7], [646, 122, 5]].forEach(([x, y, r]) => {
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  });

  // dome ribs: great arcs of iron and glass
  g.strokeStyle = "rgba(140,200,190,0.28)";
  g.lineWidth = 3;
  for (let i = -3; i <= 3; i++) {
    g.beginPath();
    g.ellipse(640, 620, 300 + Math.abs(i) * 150, 560, 0, Math.PI, Math.PI * 2);
    g.stroke();
  }
  g.strokeStyle = "rgba(140,200,190,0.16)";
  g.lineWidth = 2;
  [150, 260, 380].forEach((y) => {
    g.beginPath();
    g.ellipse(640, 620, 760, 560 - (y - 60), 0, Math.PI * 1.08, Math.PI * 1.92);
    g.stroke();
  });

  // rain streaks sliding on the glass
  g.strokeStyle = "rgba(190,230,225,0.20)";
  g.lineWidth = 1.5;
  const rain = rng(472);
  for (let i = 0; i < 46; i++) {
    const x = rain() * W;
    const y = ((rain() * 520 + t * (26 + rain() * 30)) % 540);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y + 22); g.stroke();
  }
}

function drawFloorAndPool(g, t, state) {
  // flooded stone floor
  const floor = g.createLinearGradient(0, 540, 0, INVENTORY_Y);
  floor.addColorStop(0, "#0e3a36");
  floor.addColorStop(1, "#06201e");
  g.fillStyle = floor;
  g.fillRect(0, 540, W, INVENTORY_Y - 540);
  g.strokeStyle = "rgba(120,190,180,0.14)";
  g.lineWidth = 2;
  for (let x = 0; x <= W; x += 160) {
    g.beginPath(); g.moveTo(x, 540); g.lineTo(x - 60, INVENTORY_Y); g.stroke();
  }
  g.beginPath(); g.moveTo(0, 592); g.lineTo(W, 592); g.stroke();

  // the pool: an ellipse of black water holding the moon
  g.save();
  g.beginPath();
  g.ellipse(640, 594, 224, 46, 0, 0, Math.PI * 2);
  g.clip();
  const water = g.createLinearGradient(0, 548, 0, 640);
  water.addColorStop(0, "#12443f");
  water.addColorStop(1, "#051b1a");
  g.fillStyle = water;
  g.fillRect(410, 544, 460, 100);
  // moon reflection, broken by ripples
  for (let i = 0; i < 9; i++) {
    const y = 560 + i * 9;
    const wob = Math.sin(t * 1.7 + i * 1.3) * 7;
    g.fillStyle = `rgba(232,243,228,${0.34 - i * 0.03})`;
    g.beginPath();
    g.ellipse(648 + wob, y, 34 - i * 2.4, 2.6, 0, 0, Math.PI * 2);
    g.fill();
  }
  // lily pads with two pale orchids afloat
  [[520, 586], [742, 604], [588, 618]].forEach(([x, y], i) => {
    g.fillStyle = "#14532f";
    g.beginPath(); g.ellipse(x, y, 30, 9, 0, 0, Math.PI * 2); g.fill();
    if (i < 2) drawSymbol(g, "star", x + 6, y - 6, 7, "#f3c6d8");
  });
  g.restore();
  g.strokeStyle = "rgba(176,141,87,0.65)";
  g.lineWidth = 4;
  g.beginPath(); g.ellipse(640, 594, 224, 46, 0, 0, Math.PI * 2); g.stroke();
}

function drawPlants(g, t) {
  // foreground fern silhouettes framing the room, swaying a breath
  const rand = rng(77);
  const frond = (x, y, len, lean, color) => {
    g.strokeStyle = color;
    g.lineWidth = 4;
    g.lineCap = "round";
    const sway = Math.sin(t * 0.9 + x * 0.01) * 5;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + lean * 0.4, y - len * 0.6, x + lean + sway, y - len);
    g.stroke();
    g.lineWidth = 2.4;
    for (let i = 1; i <= 7; i++) {
      const p = i / 8;
      const px = x + lean * p * p + sway * p;
      const py = y - len * p;
      const s = 26 * (1 - p * 0.65);
      g.beginPath(); g.moveTo(px, py); g.lineTo(px - s, py - s * 0.45); g.stroke();
      g.beginPath(); g.moveTo(px, py); g.lineTo(px + s, py - s * 0.45); g.stroke();
    }
  };
  for (let i = 0; i < 7; i++) frond(18 + i * 26, 660, 190 + rand() * 130, 40 + rand() * 60, "rgba(10,54,38,0.92)");
  for (let i = 0; i < 6; i++) frond(1252 - i * 24, 660, 160 + rand() * 120, -50 - rand() * 50, "rgba(8,46,34,0.92)");
  for (let i = 0; i < 5; i++) frond(330 + i * 30, 560, 90 + rand() * 60, 24, "rgba(14,70,48,0.75)");

  // hanging vines from the dome ribs
  g.strokeStyle = "rgba(20,84,54,0.8)";
  g.lineWidth = 3;
  [150, 430, 880, 1120].forEach((x, i) => {
    const len = 120 + i * 26;
    g.beginPath();
    g.moveTo(x, 0);
    g.quadraticCurveTo(x + 22, len * 0.55, x + 6, len);
    g.stroke();
    for (let j = 1; j <= 5; j++) {
      drawSymbol(g, "leaf", x + 10 * Math.sin(j), (len / 6) * j, 10, "rgba(28,110,66,0.9)");
    }
  });

  // glowing moonflowers dotted through the dark — four of them, counted
  [[318, 420], [392, 470], [872, 250], [262, 512]].forEach(([x, y]) => {
    const glow = g.createRadialGradient(x, y, 2, x, y, 34);
    glow.addColorStop(0, "rgba(240,248,210,0.85)");
    glow.addColorStop(1, "rgba(240,248,210,0)");
    g.fillStyle = glow;
    g.beginPath(); g.arc(x, y, 34, 0, Math.PI * 2); g.fill();
    drawSymbol(g, "star", x, y, 11, "#f6f9dc");
  });
}

function drawCabinet(g, state) {
  const { x, y, w, h } = HOTSPOTS[0];
  // carcass
  g.fillStyle = "#123b34";
  roundRect(g, x, y, w, h, 8); g.fill();
  g.strokeStyle = "#b08d57"; g.lineWidth = 4; g.stroke();
  // glass panes with the prize inside
  const glass = g.createLinearGradient(x, y, x + w, y + h);
  glass.addColorStop(0, "rgba(170,225,215,0.30)");
  glass.addColorStop(0.5, "rgba(90,160,155,0.13)");
  glass.addColorStop(1, "rgba(170,225,215,0.24)");
  g.fillStyle = state.cabinetOpen ? "rgba(255,214,140,0.20)" : glass;
  roundRect(g, x + 14, y + 16, w - 28, h - 84, 6); g.fill();
  g.strokeStyle = "rgba(176,141,87,0.8)"; g.lineWidth = 3; g.stroke();
  g.beginPath();
  g.moveTo(x + w / 2, y + 16); g.lineTo(x + w / 2, y + h - 68);
  g.moveTo(x + 14, y + 160); g.lineTo(x + w - 14, y + 160);
  g.stroke();
  if (!state.cabinetTaken) {
    // the brass key and shears wait behind the glass, catching moonlight
    drawKeyIcon(g, x + 56, y + 96, 30, "#e8c476");
    drawShearsIcon(g, x + 140, y + 96, 30, "#dfe9e4");
    g.fillStyle = "rgba(240,248,220,0.9)";
    g.font = "italic 15px Georgia, serif";
    g.textAlign = "center";
    g.fillText("something brass…", x + w / 2, y + 148);
  } else {
    g.fillStyle = "rgba(220,238,230,0.75)";
    g.font = "italic 16px Georgia, serif";
    g.textAlign = "center";
    g.fillText("empty, still smelling of cedar", x + w / 2, y + 120);
  }
  // seed jars on the lower shelf
  [0, 1, 2].forEach((i) => {
    const jx = x + 38 + i * 56;
    g.fillStyle = "rgba(150,210,200,0.35)";
    roundRect(g, jx, y + 210, 36, 52, 6); g.fill();
    g.fillStyle = ["#7fb069", "#e8c476", "#c97b8a"][i];
    g.beginPath(); g.ellipse(jx + 18, y + 246, 13, 9, 0, 0, Math.PI * 2); g.fill();
  });
  // the 3-digit lock plate
  g.fillStyle = "#0a2422";
  roundRect(g, x + 38, y + h - 58, w - 76, 42, 8); g.fill();
  g.strokeStyle = state.cabinetOpen ? "#8fd694" : "#b08d57";
  g.lineWidth = 3; g.stroke();
  g.fillStyle = state.cabinetOpen ? "#b9f0bc" : "#e8c476";
  g.font = "bold 24px Georgia, serif";
  g.textAlign = "center";
  g.fillText(state.cabinetOpen ? "4 7 2 ✓" : "• • •", x + w / 2, y + h - 28);
  if (state.cabinetOpen) {
    // door swung open toward the viewer
    g.fillStyle = "rgba(170,225,215,0.18)";
    g.beginPath();
    g.moveTo(x + w, y + 10); g.lineTo(x + w + 24, y + 40);
    g.lineTo(x + w + 24, y + h - 56); g.lineTo(x + w, y + h - 40);
    g.closePath(); g.fill();
    g.strokeStyle = "#b08d57"; g.lineWidth = 3; g.stroke();
  }
}

function drawTallyBoard(g) {
  const { x, y, w, h } = HOTSPOTS[1];
  g.fillStyle = "#10231f";
  roundRect(g, x, y, w, h, 6); g.fill();
  g.strokeStyle = "#6d5636"; g.lineWidth = 6; g.stroke();
  g.fillStyle = "#e9f2e4";
  g.font = "bold 17px Georgia, serif";
  g.textAlign = "left";
  g.fillText("TONIGHT'S BLOOMS", x + 16, y + 30);
  g.strokeStyle = "rgba(233,242,228,0.5)"; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(x + 16, y + 40); g.lineTo(x + w - 16, y + 40); g.stroke();
  // the clue in plain sight: chalk rows to count, in cabinet order
  const rows = [
    { label: "moonflowers", count: 4, glyph: "star", color: "#f6f9dc" },
    { label: "fern fronds", count: 7, glyph: "leaf", color: "#9fd8a8" },
    { label: "orchids", count: 2, glyph: "star", color: "#f3c6d8" },
  ];
  rows.forEach((row, i) => {
    const ry = y + 72 + i * 36;
    g.fillStyle = "#dfe9dc";
    g.font = "15px Georgia, serif";
    g.fillText(row.label, x + 16, ry + 5);
    for (let k = 0; k < row.count; k++) {
      drawSymbol(g, row.glyph, x + 118 + k * 11, ry, 6, row.color);
    }
  });
}

function drawMural(g) {
  const { x, y, w, h } = HOTSPOTS[2];
  g.fillStyle = "rgba(16,44,42,0.88)";
  roundRect(g, x, y, w, h, 10); g.fill();
  g.strokeStyle = "rgba(176,141,87,0.75)"; g.lineWidth = 3; g.stroke();
  g.fillStyle = "#cfe3d2";
  g.font = "italic 16px Georgia, serif";
  g.textAlign = "center";
  g.fillText("“first the leaf, then the moon, then the star”", x + w / 2, y + 30);
  ["leaf", "moon", "star"].forEach((name, i) => {
    const cx = x + 52 + i * 74;
    g.strokeStyle = "rgba(176,141,87,0.6)"; g.lineWidth = 2;
    g.beginPath(); g.arc(cx, y + 74, 30, 0, Math.PI * 2); g.stroke();
    drawSymbol(g, name, cx, y + 74, 19, "#e8c476");
    if (i < 2) {
      g.fillStyle = "#b08d57";
      g.font = "bold 22px Georgia, serif";
      g.fillText("›", cx + 37, y + 82);
    }
  });
}

function drawBench(g, state) {
  const { x, y, w, h } = HOTSPOTS[3];
  // bench top and legs
  g.fillStyle = "#4a3520";
  roundRect(g, x, y + 52, w, 18, 4); g.fill();
  g.fillRect(x + 14, y + 70, 14, h - 70);
  g.fillRect(x + w - 28, y + 70, 14, h - 70);
  g.strokeStyle = "rgba(232,196,118,0.35)"; g.lineWidth = 2;
  g.beginPath(); g.moveTo(x, y + 52); g.lineTo(x + w, y + 52); g.stroke();
  // terracotta pots
  [[x + 44, 30], [x + 104, 22]].forEach(([px, r]) => {
    g.fillStyle = "#9a5638";
    g.beginPath();
    g.moveTo(px - r, y + 52); g.lineTo(px + r, y + 52);
    g.lineTo(px + r * 0.7, y + 52 - r * 1.1); g.lineTo(px - r * 0.7, y + 52 - r * 1.1);
    g.closePath(); g.fill();
    drawSymbol(g, "leaf", px, y + 52 - r * 1.1 - 14, 15, "#2e7d4f");
  });
  // the UV torch waiting on the bench
  if (!state.torchTaken) {
    drawTorchIcon(g, x + 196, y + 34, 26, "#c9d6e8");
    g.fillStyle = "rgba(220,238,230,0.85)";
    g.font = "italic 14px Georgia, serif";
    g.textAlign = "center";
    g.fillText("UV torch", x + 196, y + 16);
  }
  // the drawer the valve releases
  const dy = y + 78;
  g.fillStyle = "#3a2a18";
  roundRect(g, x + 60, dy, 150, 44, 5); g.fill();
  g.strokeStyle = state.drawerOpen ? "#8fd694" : "#b08d57";
  g.lineWidth = 3; g.stroke();
  if (state.drawerOpen) {
    g.fillStyle = "rgba(255,214,140,0.28)";
    roundRect(g, x + 66, dy + 6, 138, 32, 4); g.fill();
    if (!state.batteryTaken) drawBatteryIcon(g, x + 135, dy + 22, 20);
    g.fillStyle = "#ffe9b0";
    g.font = "italic 14px Georgia, serif";
    g.textAlign = "center";
    g.fillText(state.batteryTaken ? "drawer — empty" : "a battery!", x + 135, dy - 6);
  } else {
    g.fillStyle = "#e8c476";
    g.beginPath(); g.arc(x + 135, dy + 22, 6, 0, Math.PI * 2); g.fill();
    g.font = "italic 14px Georgia, serif";
    g.textAlign = "center";
    g.fillText("locked drawer", x + 135, dy - 6);
  }
}

function drawValveDial(g, state, t) {
  const cx = 840, cy = 420;
  // pipe rising from the pool plumbing
  g.strokeStyle = "#5c4a2a"; g.lineWidth = 20;
  g.beginPath(); g.moveTo(cx, 560); g.lineTo(cx, cy + 40); g.stroke();
  g.strokeStyle = "rgba(232,196,118,0.4)"; g.lineWidth = 4;
  g.beginPath(); g.moveTo(cx - 6, 560); g.lineTo(cx - 6, cy + 40); g.stroke();
  // the great brass wheel
  const spin = state.drawerOpen ? 0.6 : 0;
  g.strokeStyle = "#b08d57"; g.lineWidth = 13;
  g.beginPath(); g.arc(cx, cy, 66, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = "rgba(255,226,160,0.55)"; g.lineWidth = 4;
  g.beginPath(); g.arc(cx, cy, 72, Math.PI * 1.05, Math.PI * 1.6); g.stroke();
  g.strokeStyle = "#8a6c3c"; g.lineWidth = 9;
  for (let i = 0; i < 5; i++) {
    const a = spin + (i * Math.PI * 2) / 5 + Math.sin(t * 0.4) * 0.01;
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + Math.cos(a) * 62, cy + Math.sin(a) * 62);
    g.stroke();
    g.fillStyle = "#c9a45c";
    g.beginPath(); g.arc(cx + Math.cos(a) * 66, cy + Math.sin(a) * 66, 9, 0, Math.PI * 2); g.fill();
  }
  // three symbol rings at the hub — the dial itself
  const ringNames = ["leaf", "moon", "star"];
  ringNames.forEach((_, i) => {
    const rx = cx - 44 + i * 44;
    g.fillStyle = "#0a2422";
    g.beginPath(); g.arc(rx, cy, 20, 0, Math.PI * 2); g.fill();
    g.strokeStyle = state.drawerOpen ? "#8fd694" : "#e8c476";
    g.lineWidth = 3; g.stroke();
    const shown = ["leaf", "moon", "star", "drop", "sun"][state.dial[i]];
    drawSymbol(g, shown, rx, cy, 12, state.drawerOpen ? "#b9f0bc" : "#f0d492");
  });
  g.fillStyle = "rgba(240,248,220,0.9)";
  g.font = "italic 15px Georgia, serif";
  g.textAlign = "center";
  g.fillText(state.drawerOpen ? "valve open — drawer released" : "three-ring valve dial", cx, cy - 92);

  if (!state.vinesCut) {
    // ivy strangling the wheel: cut it with the shears
    const rand = rng(31);
    g.strokeStyle = "rgba(24,96,54,0.95)";
    g.lineWidth = 5;
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.arc(cx, cy, 52 + rand() * 26, rand() * Math.PI * 2, rand() * Math.PI * 2 + 2.4);
      g.stroke();
    }
    for (let i = 0; i < 16; i++) {
      const a = rand() * Math.PI * 2;
      drawSymbol(g, "leaf", cx + Math.cos(a) * (56 + rand() * 24), cy + Math.sin(a) * (56 + rand() * 24), 12, "#2e8b57");
    }
  }
}

function drawDoor(g, state, t) {
  const { x, y, w, h } = HOTSPOTS[7];
  // stone arch
  g.fillStyle = "#173f3a";
  roundRect(g, x - 16, y - 18, w + 32, h + 26, 14); g.fill();
  g.strokeStyle = "rgba(176,141,87,0.6)"; g.lineWidth = 3; g.stroke();

  if (state.escaped) {
    // dawn spilling through the open door
    const dawn = g.createLinearGradient(x, y, x, y + h);
    dawn.addColorStop(0, "#f7e3ac");
    dawn.addColorStop(0.6, "#e9b978");
    dawn.addColorStop(1, "#b97e4a");
    g.fillStyle = dawn;
    roundRect(g, x, y, w, h, 8); g.fill();
    g.fillStyle = "#fff6da";
    g.beginPath(); g.arc(x + w / 2, y + 130, 40, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(90,60,30,0.8)";
    g.beginPath();
    g.moveTo(x, y + h); g.lineTo(x + 60, y + 300); g.lineTo(x + 120, y + h);
    g.closePath(); g.fill();
    // the iron door itself, swung wide
    g.fillStyle = "#1d2b2e";
    g.beginPath();
    g.moveTo(x + w, y); g.lineTo(x + w + 58, y + 40);
    g.lineTo(x + w + 58, y + h - 30); g.lineTo(x + w, y + h);
    g.closePath(); g.fill();
    g.strokeStyle = "#b08d57"; g.lineWidth = 3; g.stroke();
    // light pool on the wet floor
    g.fillStyle = "rgba(247,227,172,0.30)";
    g.beginPath(); g.ellipse(x + w / 2 - 60, 618, 190, 26, 0, 0, Math.PI * 2); g.fill();
  } else {
    // riveted iron door, bars, porthole of night
    const iron = g.createLinearGradient(x, y, x + w, y);
    iron.addColorStop(0, "#22383c");
    iron.addColorStop(0.5, "#2e4a4c");
    iron.addColorStop(1, "#1a2c2f");
    g.fillStyle = iron;
    roundRect(g, x, y, w, h, 8); g.fill();
    g.strokeStyle = "#0c1a1c"; g.lineWidth = 4; g.stroke();
    g.strokeStyle = "rgba(176,141,87,0.5)"; g.lineWidth = 3;
    [y + 110, y + 250, y + 390].forEach((by) => {
      g.beginPath(); g.moveTo(x + 8, by); g.lineTo(x + w - 8, by); g.stroke();
    });
    g.fillStyle = "#c9a45c";
    for (let i = 0; i < 8; i++) {
      [x + 18, x + w - 18].forEach((rx) => {
        g.beginPath(); g.arc(rx, y + 34 + i * 54, 5, 0, Math.PI * 2); g.fill();
      });
    }
    // round window with the moon in it
    g.fillStyle = "#0a2027";
    g.beginPath(); g.arc(x + w / 2, y + 74, 42, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#b08d57"; g.lineWidth = 5; g.stroke();
    g.fillStyle = "#e8f3e4";
    g.beginPath(); g.arc(x + w / 2 + 12, y + 60, 15, 0, Math.PI * 2); g.fill();
    // great wheel handle and the keyhole beneath it
    g.strokeStyle = state.keypadUnlocked ? "#8fd694" : "#b08d57";
    g.lineWidth = 9;
    g.beginPath(); g.arc(x + w / 2, y + 268, 44, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + 0.4;
      g.beginPath();
      g.moveTo(x + w / 2, y + 268);
      g.lineTo(x + w / 2 + Math.cos(a) * 42, y + 268 + Math.sin(a) * 42);
      g.stroke();
    }
    g.fillStyle = "#0a1a1c";
    g.beginPath(); g.arc(x + w / 2, y + 352, 13, 0, Math.PI * 2); g.fill();
    g.fillRect(x + w / 2 - 5, y + 352, 10, 26);
    g.strokeStyle = "#e8c476"; g.lineWidth = 3;
    g.beginPath(); g.arc(x + w / 2, y + 352, 17, 0, Math.PI * 2); g.stroke();
    g.fillStyle = state.keypadUnlocked ? "#b9f0bc" : "rgba(240,248,220,0.85)";
    g.font = "italic 15px Georgia, serif";
    g.textAlign = "center";
    g.fillText(state.keypadUnlocked ? "bolt back — turn the brass key" : "bolted — keypad guards it", x + w / 2, y + h - 18);
  }

  // keypad beside the door
  const kp = HOTSPOTS[6];
  g.fillStyle = "#0d2624";
  roundRect(g, kp.x, kp.y, kp.w, kp.h, 8); g.fill();
  g.strokeStyle = state.keypadUnlocked ? "#8fd694" : "#b08d57";
  g.lineWidth = 3; g.stroke();
  g.fillStyle = state.keypadUnlocked ? "#123d22" : "#07191c";
  roundRect(g, kp.x + 8, kp.y + 8, kp.w - 16, 22, 4); g.fill();
  g.fillStyle = state.keypadUnlocked ? "#b9f0bc" : "#7fd4c9";
  g.font = "bold 15px monospace";
  g.textAlign = "center";
  g.fillText(state.keypadUnlocked ? "1897✓" : "····", kp.x + kp.w / 2, kp.y + 24);
  g.fillStyle = "#d8e6da";
  g.font = "bold 13px monospace";
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const bx = kp.x + 10 + c * 15, by = kp.y + 42 + r * 13;
      g.fillStyle = "rgba(216,230,218,0.85)";
      g.beginPath(); g.arc(bx + 4, by, 4.5, 0, Math.PI * 2); g.fill();
    }
  }

  // the mossy plaque: EST. 189 and a digit the moss ate
  const pl = HOTSPOTS[5];
  g.fillStyle = "#274d43";
  roundRect(g, pl.x, pl.y, pl.w, pl.h, 7); g.fill();
  g.strokeStyle = "#b08d57"; g.lineWidth = 3; g.stroke();
  g.fillStyle = "#e9f2e4";
  g.font = "bold 24px Georgia, serif";
  g.textAlign = "center";
  g.fillText("EST. 189", pl.x + pl.w / 2 - 12, pl.y + 32);
  if (state.uvSeen) {
    // the keeper's painted 7, glowing under UV
    g.save();
    g.shadowColor = "#b78cff";
    g.shadowBlur = 16;
    g.fillStyle = "#d9bcff";
    g.fillText("7", pl.x + pl.w / 2 + 58, pl.y + 32);
    g.restore();
  } else {
    g.fillStyle = "rgba(46,125,79,0.95)";
    [[pl.x + pl.w / 2 + 44, pl.y + 16], [pl.x + pl.w / 2 + 62, pl.y + 28], [pl.x + pl.w / 2 + 52, pl.y + 10]]
      .forEach(([mx, my]) => { g.beginPath(); g.arc(mx, my, 11, 0, Math.PI * 2); g.fill(); });
  }
  if (state.torchLit && state.uvSeen) {
    // a violet wash where the torch found the paint
    const uv = g.createRadialGradient(pl.x + pl.w / 2, pl.y + 20, 4, pl.x + pl.w / 2, pl.y + 20, 130);
    uv.addColorStop(0, "rgba(160,110,255,0.30)");
    uv.addColorStop(1, "rgba(160,110,255,0)");
    g.fillStyle = uv;
    g.beginPath();
    g.arc(pl.x + pl.w / 2, pl.y + 20, 130, 0, Math.PI * 2);
    g.fill();
  }
}

// Item icons, shared by the room, the panels and the inventory bar.
export function drawKeyIcon(g, x, y, r, color) {
  g.save();
  g.translate(x, y);
  g.rotate(-0.5);
  g.strokeStyle = color;
  g.lineWidth = r * 0.18;
  g.beginPath(); g.arc(-r * 0.45, 0, r * 0.42, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(-r * 0.05, 0); g.lineTo(r * 0.95, 0); g.stroke();
  g.beginPath();
  g.moveTo(r * 0.62, 0); g.lineTo(r * 0.62, r * 0.38);
  g.moveTo(r * 0.95, 0); g.lineTo(r * 0.95, r * 0.5);
  g.stroke();
  g.restore();
}

export function drawShearsIcon(g, x, y, r, color) {
  g.save();
  g.translate(x, y);
  g.strokeStyle = color;
  g.lineWidth = r * 0.13;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(-r * 0.55, r * 0.6); g.lineTo(r * 0.75, -r * 0.8);
  g.moveTo(r * 0.55, r * 0.6); g.lineTo(-r * 0.75, -r * 0.8);
  g.stroke();
  g.beginPath(); g.arc(-r * 0.6, r * 0.78, r * 0.3, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(r * 0.6, r * 0.78, r * 0.3, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#b08d57";
  g.beginPath(); g.arc(0, -r * 0.05, r * 0.14, 0, Math.PI * 2); g.fill();
  g.restore();
}

export function drawTorchIcon(g, x, y, r, color) {
  g.save();
  g.translate(x, y);
  g.rotate(0.6);
  g.fillStyle = color;
  roundRect(g, -r * 0.28, -r * 0.1, r * 0.56, r * 1.05, r * 0.14); g.fill();
  g.fillStyle = "#8a6c3c";
  g.beginPath();
  g.moveTo(-r * 0.5, -r * 0.1); g.lineTo(r * 0.5, -r * 0.1);
  g.lineTo(r * 0.32, -r * 0.62); g.lineTo(-r * 0.32, -r * 0.62);
  g.closePath(); g.fill();
  g.fillStyle = "#c9a4ff";
  g.beginPath(); g.arc(0, -r * 0.36, r * 0.2, 0, Math.PI * 2); g.fill();
  g.restore();
}

export function drawBatteryIcon(g, x, y, r) {
  g.save();
  g.translate(x, y);
  g.rotate(-0.25);
  g.fillStyle = "#2e7d4f";
  roundRect(g, -r * 0.42, -r * 0.85, r * 0.84, r * 1.7, r * 0.16); g.fill();
  g.fillStyle = "#d8e6da";
  g.fillRect(-r * 0.2, -r * 1.05, r * 0.4, r * 0.22);
  g.fillStyle = "#f6f9dc";
  g.font = `bold ${Math.round(r * 0.95)}px Georgia, serif`;
  g.textAlign = "center";
  g.fillText("⚡", 0, r * 0.4);
  g.restore();
}

export function drawRoom(g, state, t) {
  drawSkyAndDome(g, t);
  drawFloorAndPool(g, t, state);
  drawMural(g);
  drawTallyBoard(g);
  drawCabinet(g, state);
  drawBench(g, state);
  drawValveDial(g, state, t);
  drawDoor(g, state, t);
  drawPlants(g, t);

  // vignette: the room breathes unease at the edges
  const vig = g.createRadialGradient(640, 350, 380, 640, 360, 860);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(0,0,0,0.52)");
  g.fillStyle = vig;
  g.fillRect(0, 0, W, INVENTORY_Y);

  // hover highlight with its label, so what matters answers the mouse
  if (state.hover && !state.panel) {
    const spot = HOTSPOTS.find((s) => s.id === state.hover);
    if (spot) {
      g.strokeStyle = "rgba(240,212,146,0.95)";
      g.lineWidth = 3;
      g.setLineDash([8, 6]);
      roundRect(g, spot.x - 5, spot.y - 5, spot.w + 10, spot.h + 10, 12);
      g.stroke();
      g.setLineDash([]);
      g.font = "bold 17px Georgia, serif";
      const tw = g.measureText(spot.label).width + 26;
      const lx = Math.min(Math.max(spot.x + spot.w / 2 - tw / 2, 10), W - tw - 10);
      const ly = Math.max(spot.y - 44, 64);
      g.fillStyle = "rgba(6,26,24,0.92)";
      roundRect(g, lx, ly, tw, 32, 8); g.fill();
      g.strokeStyle = "#b08d57"; g.lineWidth = 2; g.stroke();
      g.fillStyle = "#f0d492";
      g.textAlign = "center";
      g.fillText(spot.label, lx + tw / 2, ly + 22);
    }
  }

  // title, small in the corner — the room is the picture
  g.textAlign = "left";
  g.fillStyle = "rgba(233,242,228,0.92)";
  g.font = "bold 26px Georgia, serif";
  g.fillText("THE FLOODED GLASSHOUSE", 26, 42);
  g.fillStyle = "rgba(190,220,205,0.8)";
  g.font = "italic 15px Georgia, serif";
  g.fillText("one room · three locks · the water is rising", 27, 66);
}
