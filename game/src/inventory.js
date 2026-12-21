// inventory.js — the bar that never leaves the frame: what you have
// found, the keeper's-room narration, and the hint and reset buttons.

import { ITEMS } from "./state.js";
import {
  INVENTORY_Y, W, roundRect,
  drawKeyIcon, drawShearsIcon, drawTorchIcon, drawBatteryIcon,
} from "./room.js";

export const SLOT_COUNT = 5;
export const SLOT_SIZE = 58;
export const SLOT_X = 676;
export const HINT_BUTTON = { x: 1052, y: INVENTORY_Y + 12, w: 96, h: 48 };
export const RESET_BUTTON = { x: 1158, y: INVENTORY_Y + 12, w: 96, h: 48 };

export function slotRect(i) {
  return { x: SLOT_X + i * (SLOT_SIZE + 10), y: INVENTORY_Y + 8, w: SLOT_SIZE, h: SLOT_SIZE };
}

const ICONS = {
  shears: (g, x, y) => drawShearsIcon(g, x, y, 21, "#dfe9e4"),
  brassKey: (g, x, y) => drawKeyIcon(g, x, y, 22, "#e8c476"),
  torch: (g, x, y) => drawTorchIcon(g, x, y, 20, "#c9d6e8"),
  battery: (g, x, y) => drawBatteryIcon(g, x, y, 17),
};

function wrapText(g, text, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (g.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

export function drawInventoryBar(g, state) {
  // the bar itself: dark brass-bound wood under the flooded floor
  const grad = g.createLinearGradient(0, INVENTORY_Y, 0, 720);
  grad.addColorStop(0, "#0c2b28");
  grad.addColorStop(1, "#051816");
  g.fillStyle = grad;
  g.fillRect(0, INVENTORY_Y, W, 720 - INVENTORY_Y);
  g.fillStyle = "#b08d57";
  g.fillRect(0, INVENTORY_Y, W, 3);

  // narration, left: what the room just told you
  g.textAlign = "left";
  g.fillStyle = "#e9f2e4";
  g.font = "italic 17px Georgia, serif";
  wrapText(g, state.message, 632).forEach((line, i) => {
    g.fillText(line, 22, INVENTORY_Y + 28 + i * 21);
  });

  // inventory slots, centre: click an item to hold it, click again to put it back
  g.save();
  g.translate(SLOT_X - 12, INVENTORY_Y + 37);
  g.rotate(-Math.PI / 2);
  g.fillStyle = "rgba(190,220,205,0.85)";
  g.font = "bold 10px Georgia, serif";
  g.textAlign = "center";
  g.fillText("INVENTORY", 0, 0);
  g.restore();
  g.textAlign = "left";
  for (let i = 0; i < SLOT_COUNT; i++) {
    const r = slotRect(i);
    const id = state.inventory[i];
    const held = id && state.selected === id;
    g.fillStyle = held ? "rgba(232,196,118,0.28)" : "rgba(10,36,34,0.9)";
    roundRect(g, r.x, r.y, r.w, r.h, 9); g.fill();
    g.strokeStyle = held ? "#f0d492" : "rgba(176,141,87,0.75)";
    g.lineWidth = held ? 3.5 : 2;
    g.stroke();
    if (id) {
      ICONS[id](g, r.x + r.w / 2, r.y + 24);
      g.fillStyle = held ? "#ffe9b0" : "#dfe9dc";
      g.font = "bold 10.5px Georgia, serif";
      g.textAlign = "center";
      g.fillText(ITEMS[id].name.replace("Pruning ", "").replace("Brass ", "Brass "), r.x + r.w / 2, r.y + r.h - 6);
      g.textAlign = "left";
    } else {
      g.strokeStyle = "rgba(140,180,170,0.25)";
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(r.x + r.w / 2, r.y + r.h / 2, 13, 0, Math.PI * 2);
      g.stroke();
    }
  }
  // the held item glows in its slot; the narration names it

  // hint only once the room has stalled — the button glows when it has
  const stalled = performance.now() - state.lastProgressAt > 45000 && !state.escaped;
  drawButton(g, HINT_BUTTON, "Hint  H", stalled);
  drawButton(g, RESET_BUTTON, "Reset  R", false);
}

function drawButton(g, r, label, glowing) {
  g.fillStyle = glowing ? "rgba(232,196,118,0.32)" : "rgba(16,48,44,0.95)";
  roundRect(g, r.x, r.y, r.w, r.h, 9); g.fill();
  g.strokeStyle = glowing ? "#f0d492" : "#b08d57";
  g.lineWidth = glowing ? 3.5 : 2.5;
  g.stroke();
  g.fillStyle = glowing ? "#ffe9b0" : "#e9f2e4";
  g.font = "bold 17px Georgia, serif";
  g.textAlign = "center";
  g.fillText(label, r.x + r.w / 2, r.y + 31);
  g.textAlign = "left";
}
