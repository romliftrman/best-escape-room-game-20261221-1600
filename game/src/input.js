// input.js — mouse and keyboard for the glasshouse: hover labels,
// hotspot clicks, item use, panel keys, H for a hint, R to reset,
// Esc to step back from a close-up. All rules live in puzzles.js.

import { HOTSPOTS } from "./room.js";
import { HINT_BUTTON, RESET_BUTTON, slotRect, SLOT_COUNT } from "./inventory.js";
import { PANEL, CLOSE_BUTTON, digitButtons, dialRingCenters } from "./panels.js";
import { ITEMS, hintFor } from "./state.js";
import {
  pressCabinetDigit, takeCabinetContents, cutVines, turnDialRing,
  clickBench, combineItems, pressKeypadDigit, turnBrassKey, inspectRoomSpot,
} from "./puzzles.js";
import { ensureAudio, sfx } from "./audio.js";

const inside = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

export function attachInput(canvas, state, resetGame) {
  const toRoom = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  canvas.addEventListener("pointermove", (event) => {
    const { x, y } = toRoom(event);
    const spot = HOTSPOTS.find((s) => inside(x, y, s));
    state.hover = spot ? spot.id : null;
    canvas.style.cursor = spot || y > 648 ? "pointer" : "default";
  });

  canvas.addEventListener("pointerdown", (event) => {
    ensureAudio();
    canvas.focus();
    const { x, y } = toRoom(event);
    handleClick(state, x, y, resetGame);
  });

  canvas.addEventListener("keydown", (event) => {
    ensureAudio();
    const key = event.key;
    if (key === "Escape") {
      state.panel = null;
      state.selected = null;
    } else if (key === "h" || key === "H") {
      askHint(state);
    } else if (key === "r" || key === "R") {
      resetGame();
    } else if (/^[0-9]$/.test(key) && state.panel === "cabinet") {
      pressCabinetDigit(state, key);
    } else if (/^[0-9]$/.test(key) && state.panel === "keypad") {
      pressKeypadDigit(state, key);
    } else if (key === "Backspace" && state.panel === "cabinet") {
      pressCabinetDigit(state, "⌫");
    } else if (key === "Backspace" && state.panel === "keypad") {
      pressKeypadDigit(state, "⌫");
    } else if (key === "Tab") {
      event.preventDefault();
      cycleHeldItem(state);
    }
  });
}

export function askHint(state) {
  state.message = `Hint: ${hintFor(state)}`;
  state.hintLevel = Math.min(state.hintLevel + 1, 2);
  sfx.click();
}

function cycleHeldItem(state) {
  if (state.inventory.length === 0) return;
  const at = state.inventory.indexOf(state.selected);
  state.selected = state.inventory[(at + 1) % state.inventory.length];
  state.message = `Holding: ${ITEMS[state.selected].name}. ${ITEMS[state.selected].blurb}`;
  sfx.click();
}

function clickInventory(state, x, y) {
  for (let i = 0; i < SLOT_COUNT; i++) {
    if (!inside(x, y, slotRect(i))) continue;
    const id = state.inventory[i];
    if (!id) return true;
    if (state.selected && state.selected !== id) {
      combineItems(state, state.selected, id);
    } else if (state.selected === id) {
      state.selected = null;
      state.message = `${ITEMS[id].name} put back. ${ITEMS[id].blurb}`;
      sfx.click();
    } else {
      state.selected = id;
      state.message = `Holding: ${ITEMS[id].name}. ${ITEMS[id].blurb}`;
      sfx.click();
    }
    return true;
  }
  return false;
}

function clickPanel(state, x, y) {
  if (inside(x, y, CLOSE_BUTTON)) {
    state.panel = null;
    sfx.click();
    return;
  }
  if (state.panel === "cabinet") {
    if (state.cabinetOpen && !state.cabinetTaken) {
      takeCabinetContents(state);
      return;
    }
    const button = digitButtons().find((b) => inside(x, y, b));
    if (button) pressCabinetDigit(state, button.label);
    return;
  }
  if (state.panel === "keypad") {
    const button = digitButtons().find((b) => inside(x, y, b));
    if (button) pressKeypadDigit(state, button.label);
    return;
  }
  if (state.panel === "dial") {
    const ring = dialRingCenters().findIndex(
      (c) => Math.hypot(x - c.x, y - c.y) <= c.r + 22,
    );
    if (ring >= 0) turnDialRing(state, ring);
  }
}

function handleClick(state, x, y, resetGame) {
  if (inside(x, y, HINT_BUTTON)) return askHint(state);
  if (inside(x, y, RESET_BUTTON)) return resetGame();
  if (clickInventory(state, x, y)) return;
  if (state.panel) {
    if (inside(x, y, PANEL)) clickPanel(state, x, y);
    else state.panel = null; // clicking the room steps back
    return;
  }
  if (state.escaped) {
    state.message = "Dawn on wet grass. The glasshouse keeps its rain. Press R to be locked in again.";
    return;
  }
  const spot = HOTSPOTS.find((s) => inside(x, y, s));
  if (!spot) return;
  state.moves++;
  switch (spot.id) {
    case "cabinet":
      state.panel = "cabinet";
      sfx.click();
      break;
    case "keypad":
      state.panel = "keypad";
      sfx.click();
      break;
    case "dial":
      if (!state.vinesCut && state.selected === "shears") cutVines(state);
      else if (!state.vinesCut) {
        state.message = "Ivy strangles the brass valve. The rings won't turn until something sharp frees them.";
        sfx.denied();
      } else {
        state.panel = "dial";
        sfx.click();
      }
      break;
    case "bench":
      clickBench(state);
      break;
    case "door":
      if (state.keypadUnlocked && state.selected === "brassKey") turnBrassKey(state);
      else if (state.keypadUnlocked) {
        state.message = "The bolt is back and the keyhole waits. Select the brass key, then turn it here.";
        sfx.click();
      } else if (state.selected === "brassKey") {
        state.message = "The key fits but the bolt won't move — the keypad still guards the door. Four digits first.";
        sfx.denied();
      } else {
        state.message = "Iron, rivets, a wheel, a keyhole. Bolted by the keypad beside it — and it wants a brass key after that.";
        sfx.click();
      }
      break;
    default:
      inspectRoomSpot(state, spot.id);
      break;
  }
}
