// panels.js — close-ups that float over the same room: the cabinet's
// three-digit lock, the valve's three symbol rings, the door keypad.
// The room stays visible behind every panel; Esc or ✕ steps back.

import { DIAL_SYMBOLS } from "./state.js";
import {
  W, roundRect, drawSymbol,
  drawKeyIcon, drawShearsIcon,
} from "./room.js";

export const PANEL = { x: 360, y: 84, w: 560, h: 472 };
export const CLOSE_BUTTON = { x: PANEL.x + PANEL.w - 52, y: PANEL.y + 14, w: 38, h: 38 };

// Digit keys shared by the cabinet lock (3) and the door keypad (4).
export function digitButtons() {
  const buttons = [];
  const labels = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"];
  labels.forEach((label, i) => {
    buttons.push({
      label,
      x: PANEL.x + 196 + (i % 3) * 62,
      y: PANEL.y + 252 + Math.floor(i / 3) * 52,
      w: 54, h: 44,
    });
  });
  return buttons;
}

// The three rings of the valve dial, left to right.
export function dialRingCenters() {
  return [0, 1, 2].map((i) => ({ x: PANEL.x + 140 + i * 140, y: PANEL.y + 238, r: 62 }));
}

function panelShell(g, title, subtitle) {
  // dim the room, never hide it
  g.fillStyle = "rgba(2,12,12,0.55)";
  g.fillRect(0, 0, W, 648);
  const grad = g.createLinearGradient(PANEL.x, PANEL.y, PANEL.x, PANEL.y + PANEL.h);
  grad.addColorStop(0, "#10322e");
  grad.addColorStop(1, "#081f1d");
  g.fillStyle = grad;
  roundRect(g, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 16); g.fill();
  g.strokeStyle = "#b08d57"; g.lineWidth = 3.5; g.stroke();
  g.strokeStyle = "rgba(240,212,146,0.35)"; g.lineWidth = 1.5;
  roundRect(g, PANEL.x + 8, PANEL.y + 8, PANEL.w - 16, PANEL.h - 16, 12); g.stroke();

  g.textAlign = "center";
  g.fillStyle = "#f0d492";
  g.font = "bold 27px Georgia, serif";
  g.fillText(title, PANEL.x + PANEL.w / 2, PANEL.y + 48);
  g.fillStyle = "rgba(220,238,230,0.88)";
  g.font = "italic 16.5px Georgia, serif";
  g.fillText(subtitle, PANEL.x + PANEL.w / 2, PANEL.y + 76);

  // close button
  const c = CLOSE_BUTTON;
  g.fillStyle = "rgba(16,48,44,0.95)";
  roundRect(g, c.x, c.y, c.w, c.h, 9); g.fill();
  g.strokeStyle = "#b08d57"; g.lineWidth = 2.5; g.stroke();
  g.fillStyle = "#e9f2e4";
  g.font = "bold 19px Georgia, serif";
  g.fillText("✕", c.x + c.w / 2, c.y + 27);
}

function digitDisplay(g, entry, slots, solved, top = PANEL.y + 104) {
  const totalW = slots * 62 - 14;
  const startX = PANEL.x + PANEL.w / 2 - totalW / 2;
  for (let i = 0; i < slots; i++) {
    const x = startX + i * 62;
    g.fillStyle = solved ? "rgba(70,160,90,0.35)" : "rgba(4,20,20,0.9)";
    roundRect(g, x, top, 48, 62, 9); g.fill();
    g.strokeStyle = solved ? "#8fd694" : "#b08d57";
    g.lineWidth = 3; g.stroke();
    g.fillStyle = solved ? "#b9f0bc" : "#f6f9dc";
    g.font = "bold 40px Georgia, serif";
    g.textAlign = "center";
    g.fillText(entry[i] ?? "·", x + 24, top + 46);
  }
}

function drawDigitPad(g, shake) {
  const dx = shake > 0 ? Math.sin(shake * 40) * 5 * shake : 0;
  digitButtons().forEach((b) => {
    g.fillStyle = "rgba(18,56,50,0.97)";
    roundRect(g, b.x + dx, b.y, b.w, b.h, 9); g.fill();
    g.strokeStyle = "rgba(176,141,87,0.9)"; g.lineWidth = 2.5; g.stroke();
    g.fillStyle = "#e9f2e4";
    g.font = "bold 22px Georgia, serif";
    g.textAlign = "center";
    g.fillText(b.label, b.x + dx + b.w / 2, b.y + 30);
  });
}

export function drawCabinetPanel(g, state) {
  if (state.cabinetOpen) {
    panelShell(g, "The glass cabinet", state.cabinetTaken ? "Open. Cedar and seed jars." : "Open — click to take the brass key and the shears.");
    // warm interior with the two prizes, or the empty shelf
    g.fillStyle = "rgba(255,214,140,0.16)";
    roundRect(g, PANEL.x + 60, PANEL.y + 104, PANEL.w - 120, 230, 12); g.fill();
    g.strokeStyle = "rgba(176,141,87,0.8)"; g.lineWidth = 3; g.stroke();
    g.beginPath();
    g.moveTo(PANEL.x + 60, PANEL.y + 222);
    g.lineTo(PANEL.x + PANEL.w - 60, PANEL.y + 222);
    g.stroke();
    if (!state.cabinetTaken) {
      drawKeyIcon(g, PANEL.x + 180, PANEL.y + 168, 52, "#e8c476");
      drawShearsIcon(g, PANEL.x + 380, PANEL.y + 168, 52, "#dfe9e4");
      g.fillStyle = "#ffe9b0";
      g.font = "bold 19px Georgia, serif";
      g.textAlign = "center";
      g.fillText("brass key", PANEL.x + 180, PANEL.y + 240);
      g.fillText("pruning shears", PANEL.x + 380, PANEL.y + 240);
    } else {
      g.fillStyle = "rgba(220,238,230,0.85)";
      g.font = "italic 19px Georgia, serif";
      g.textAlign = "center";
      g.fillText("Empty shelves. The key and shears are yours.", PANEL.x + PANEL.w / 2, PANEL.y + 200);
    }
    // seed jars along the bottom shelf
    [0, 1, 2, 3].forEach((i) => {
      const jx = PANEL.x + 110 + i * 92;
      g.fillStyle = "rgba(150,210,200,0.30)";
      roundRect(g, jx, PANEL.y + 252, 52, 70, 8); g.fill();
      g.fillStyle = ["#7fb069", "#e8c476", "#c97b8a", "#7fb8c9"][i];
      g.beginPath(); g.ellipse(jx + 26, PANEL.y + 300, 18, 13, 0, 0, Math.PI * 2); g.fill();
    });
    digitDisplay(g, "472", 3, true, PANEL.y + 356);
    g.fillStyle = "#b9f0bc";
    g.font = "italic 15px Georgia, serif";
    g.textAlign = "center";
    g.fillText("the tally board's count — 4 · 7 · 2", PANEL.x + PANEL.w / 2, PANEL.y + 442);
    return;
  }
  panelShell(g, "The glass cabinet", "Three digits. Behind the glass: something brass, something sharp.");
  // ghost of the prizes behind frosted glass, flanking the lock
  g.fillStyle = "rgba(170,225,215,0.13)";
  roundRect(g, PANEL.x + 44, PANEL.y + 96, 118, 128, 12); g.fill();
  roundRect(g, PANEL.x + PANEL.w - 162, PANEL.y + 96, 118, 128, 12); g.fill();
  drawKeyIcon(g, PANEL.x + 103, PANEL.y + 160, 40, "rgba(232,196,118,0.8)");
  drawShearsIcon(g, PANEL.x + PANEL.w - 103, PANEL.y + 160, 40, "rgba(223,233,228,0.8)");
  digitDisplay(g, state.cabinetEntry, 3, false, PANEL.y + 128);
  drawDigitPad(g, state.shake);
  g.fillStyle = "rgba(190,220,205,0.85)";
  g.font = "italic 15px Georgia, serif";
  g.textAlign = "center";
  g.fillText("Count what the keeper counted. Keys 0–9 work too.", PANEL.x + PANEL.w / 2, PANEL.y + PANEL.h - 16);
}

export function drawDialPanel(g, state) {
  panelShell(
    g,
    "The brass valve dial",
    state.drawerOpen
      ? "Leaf, moon, star — the wheel turns, the bench drawer sighs open."
      : "Three rings, five symbols each. Click a ring to turn it.",
  );
  // the mural's order, echoed small at the top of the panel
  ["leaf", "moon", "star"].forEach((name, i) => {
    drawSymbol(g, name, PANEL.x + PANEL.w / 2 - 56 + i * 56, PANEL.y + 104, 15, "rgba(232,196,118,0.85)");
  });
  g.fillStyle = "rgba(190,220,205,0.8)";
  g.font = "italic 14px Georgia, serif";
  g.textAlign = "center";
  g.fillText("the mural's order", PANEL.x + PANEL.w / 2, PANEL.y + 128);

  dialRingCenters().forEach((ring, i) => {
    const current = DIAL_SYMBOLS[state.dial[i]];
    const correct = state.drawerOpen;
    // outer toothed ring
    g.fillStyle = "#8a6c3c";
    g.beginPath(); g.arc(ring.x, ring.y, ring.r + 14, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#b08d57";
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6 + state.dial[i] * 0.22;
      g.beginPath();
      g.arc(ring.x + Math.cos(a) * (ring.r + 12), ring.y + Math.sin(a) * (ring.r + 12), 7, 0, Math.PI * 2);
      g.fill();
    }
    const face = g.createRadialGradient(ring.x - 18, ring.y - 20, 8, ring.x, ring.y, ring.r);
    face.addColorStop(0, correct ? "#1d4d33" : "#14403a");
    face.addColorStop(1, "#081f1d");
    g.fillStyle = face;
    g.beginPath(); g.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2); g.fill();
    g.strokeStyle = correct ? "#8fd694" : "#e8c476";
    g.lineWidth = 3.5; g.stroke();
    drawSymbol(g, current, ring.x, ring.y - 6, 34, correct ? "#b9f0bc" : "#f0d492");
    g.fillStyle = "rgba(220,238,230,0.92)";
    g.font = "bold 16px Georgia, serif";
    g.fillText(current.toUpperCase(), ring.x, ring.y + 44);
    // neighbours peeking above and below, so the ring reads as a dial
    const prev = DIAL_SYMBOLS[(state.dial[i] + DIAL_SYMBOLS.length - 1) % DIAL_SYMBOLS.length];
    const next = DIAL_SYMBOLS[(state.dial[i] + 1) % DIAL_SYMBOLS.length];
    drawSymbol(g, prev, ring.x, ring.y - ring.r - 30, 11, "rgba(190,220,205,0.55)");
    drawSymbol(g, next, ring.x, ring.y + ring.r + 32, 11, "rgba(190,220,205,0.55)");
  });

  g.fillStyle = state.drawerOpen ? "#b9f0bc" : "rgba(190,220,205,0.85)";
  g.font = "italic 16.5px Georgia, serif";
  g.textAlign = "center";
  g.fillText(
    state.drawerOpen ? "✓ The drawer on the potting bench is open." : "Turn each ring until the mural looks back at you.",
    PANEL.x + PANEL.w / 2, PANEL.y + PANEL.h - 22,
  );
}

export function drawKeypadPanel(g, state) {
  panelShell(
    g,
    "The door keypad",
    state.keypadUnlocked
      ? "1897. The bolt slides back with a sound like a held breath let go."
      : "Four digits, then the brass key. The plaque over the door knows.",
  );
  digitDisplay(g, state.keypadUnlocked ? "1897" : state.keypadEntry, 4, state.keypadUnlocked);
  drawDigitPad(g, state.shake);
  g.fillStyle = "rgba(190,220,205,0.85)";
  g.font = "italic 15px Georgia, serif";
  g.textAlign = "center";
  g.fillText(
    state.keypadUnlocked ? "Step back and turn the brass key in the door." : "EST. 189… and one digit the moss is hiding.",
    PANEL.x + PANEL.w / 2, PANEL.y + PANEL.h - 16,
  );
}

export function drawPanel(g, state) {
  if (state.panel === "cabinet") drawCabinetPanel(g, state);
  else if (state.panel === "dial") drawDialPanel(g, state);
  else if (state.panel === "keypad") drawKeypadPanel(g, state);
}
