// main.js — boots The Flooded Glasshouse: one canvas, one room, the
// render loop, and the ?shot=1..4 presets the screenshots are taken from.
// Each preset is a real mid-game state rendered by the game's own code.

import { freshState } from "./state.js";
import { drawRoom } from "./room.js";
import { drawInventoryBar } from "./inventory.js";
import { drawPanel } from "./panels.js";
import { attachInput } from "./input.js";

const canvas = document.getElementById("room");
const g = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const shot = params.get("shot");

let state = freshState();
state.startedAt = performance.now();
state.lastProgressAt = performance.now();

function resetGame() {
  const fresh = freshState();
  fresh.startedAt = performance.now();
  fresh.lastProgressAt = performance.now();
  Object.assign(state, fresh);
}

// Screenshot presets: honest states along the solution path, frozen at a
// fixed animation time so every render is identical.
function applyShotPreset(which) {
  const found = ["brassKey", "shears", "torch"];
  if (which === "1") {
    // Cover: cabinet open, tally board in plain sight, shears in hand,
    // the ivy-choked valve highlighted.
    state.cabinetOpen = true;
    state.cabinetTaken = true;
    state.torchTaken = true;
    state.inventory = [...found];
    state.selected = "shears";
    state.hover = "dial";
    state.message = "4 · 7 · 2 opened the cabinet. Now the shears, the ivy, and the brass valve beneath it.";
  } else if (which === "2") {
    // The dial solved: leaf, moon, star — drawer released.
    state.cabinetOpen = true;
    state.cabinetTaken = true;
    state.torchTaken = true;
    state.vinesCut = true;
    state.dial = [0, 1, 2];
    state.drawerOpen = true;
    state.inventory = [...found];
    state.panel = "dial";
    state.message = "Leaf, moon, star — somewhere under the bench a drawer clicks open.";
  } else if (which === "3") {
    // Cabinet close-up, inventory full: key, shears, torch, battery.
    state.cabinetOpen = true;
    state.vinesCut = true;
    state.dial = [0, 1, 2];
    state.drawerOpen = true;
    state.torchTaken = true;
    state.batteryTaken = true;
    state.inventory = ["brassKey", "shears", "torch", "battery"];
    state.panel = "cabinet";
    state.message = "Everything the keeper hid, gathered: key, shears, torch, battery. The plaque is next.";
  } else if (which === "4") {
    // Escaped: keypad green, brass key turned, dawn through the door.
    state.cabinetOpen = true;
    state.cabinetTaken = true;
    state.vinesCut = true;
    state.dial = [0, 1, 2];
    state.drawerOpen = true;
    state.torchTaken = true;
    state.batteryTaken = true;
    state.torchLit = true;
    state.uvSeen = true;
    state.keypadUnlocked = true;
    state.escaped = true;
    state.inventory = ["brassKey", "shears", "torch"];
    state.message = "The brass key turns like it remembers you. Dawn, wet grass, freedom — escaped. Press R to play again.";
  }
  state.lastProgressAt = performance.now();
}

if (shot) applyShotPreset(shot);
attachInput(canvas, state, resetGame);
canvas.focus();

// Exposed for the headless autotest: the live state, nothing more.
window.__glasshouse = { state, resetGame };

function frame(now) {
  const t = shot ? 2.4 : now / 1000;
  if (state.shake > 0) state.shake = Math.max(0, state.shake - 0.045);
  drawRoom(g, state, t);
  drawPanel(g, state);
  drawInventoryBar(g, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
