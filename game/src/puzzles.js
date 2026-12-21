// puzzles.js — the three chained locks and everything that answers a
// click: cabinet code, ivy and valve dial, battery and UV torch,
// door keypad, brass key. Each function mutates state and says what
// happened, so input.js stays a thin translator.

import {
  CABINET_CODE, DIAL_SYMBOLS, DIAL_SOLUTION, DOOR_CODE, ITEMS, progressRank,
} from "./state.js";
import { sfx } from "./audio.js";

function say(state, message) {
  state.message = message;
}

function progressed(state, before) {
  if (progressRank(state) > before) {
    state.lastProgressAt = performance.now();
    state.hintLevel = 0;
  }
}

function take(state, id, message) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
  say(state, message);
  sfx.pickup();
}

// --- Lock 1: the glass cabinet -------------------------------------------
export function pressCabinetDigit(state, label) {
  if (state.cabinetOpen) return;
  if (label === "C") state.cabinetEntry = "";
  else if (label === "⌫") state.cabinetEntry = state.cabinetEntry.slice(0, -1);
  else if (state.cabinetEntry.length < 3) {
    state.cabinetEntry += label;
    sfx.keyBeep();
  }
  if (state.cabinetEntry.length === 3) {
    if (state.cabinetEntry === CABINET_CODE) {
      const before = progressRank(state);
      state.cabinetOpen = true;
      say(state, "4 · 7 · 2 — the tally board never lied. The cabinet sighs open: a brass key and pruning shears.");
      sfx.unlock();
      progressed(state, before);
    } else {
      state.shake = 1;
      state.cabinetEntry = "";
      say(state, "The lock clicks, unconvinced. Count the chalk rows again — moonflowers, fronds, orchids.");
      sfx.denied();
    }
  }
}

export function takeCabinetContents(state) {
  if (!state.cabinetOpen || state.cabinetTaken) return;
  state.cabinetTaken = true;
  take(state, "brassKey", "Taken: the brass key. Heavy, warm, cut for the iron door.");
  state.inventory.push("shears");
  state.message += " And the pruning shears — the ivy on the valve looks nervous.";
}

// --- Lock 2: ivy, then the three-ring valve dial --------------------------
export function cutVines(state) {
  const before = progressRank(state);
  state.vinesCut = true;
  state.selected = null;
  say(state, "Snip, snip — the ivy falls in wet ribbons. Three brass rings turn freely now: leaf, moon, star, says the mural.");
  sfx.snip();
  progressed(state, before);
}

export function turnDialRing(state, ring) {
  if (state.drawerOpen) return;
  state.dial[ring] = (state.dial[ring] + 1) % DIAL_SYMBOLS.length;
  sfx.dialTurn();
  const shown = state.dial.map((i) => DIAL_SYMBOLS[i]);
  if (shown.every((name, i) => name === DIAL_SOLUTION[i])) {
    const before = progressRank(state);
    state.drawerOpen = true;
    say(state, "Leaf, moon, star — somewhere under the bench a drawer clicks open. A battery glints inside.");
    sfx.unlock();
    progressed(state, before);
  } else {
    say(state, `The rings read ${shown.join(", ")}. The mural carved a different order.`);
  }
}

// --- The bench: torch, drawer, battery ------------------------------------
export function clickBench(state) {
  if (state.drawerOpen && !state.batteryTaken) {
    state.batteryTaken = true;
    take(state, "battery", "Taken: the battery from the drawer. The UV torch on the bench is thirsty.");
    return;
  }
  if (!state.torchTaken) {
    state.torchTaken = true;
    take(state, "torch", "Taken: the UV torch. Dead — it wants a battery before it shows anything.");
    return;
  }
  say(state, state.drawerOpen
    ? "Potting bench: terracotta, wet soil, an empty drawer. Nothing else hides here."
    : "Potting bench. The drawer is locked by something mechanical — pipes run from it to the brass valve.");
}

// --- Battery into torch, torch onto the plaque ----------------------------
export function combineItems(state, heldId, targetId) {
  const pair = [heldId, targetId].sort().join("+");
  if (pair === "battery+torch" && !state.torchLit) {
    const before = progressRank(state);
    state.torchLit = true;
    state.inventory = state.inventory.filter((id) => id !== "battery");
    state.selected = "torch";
    say(state, "The battery seats with a click and the torch wakes violet. Old paint answers to UV — like a plaque, say.");
    sfx.unlock();
    progressed(state, before);
    return true;
  }
  say(state, `The ${ITEMS[heldId].name.toLowerCase()} and the ${ITEMS[targetId].name.toLowerCase()} refuse to become one thing.`);
  sfx.denied();
  return false;
}

export function shineTorchOnPlaque(state) {
  const before = progressRank(state);
  state.uvSeen = true;
  say(state, "Violet light crawls over the moss — and there it is: a keeper's painted 7. EST. 1897. The keypad is waiting.");
  sfx.unlock();
  progressed(state, before);
}

// --- Lock 3: door keypad, then the brass key ------------------------------
export function pressKeypadDigit(state, label) {
  if (state.keypadUnlocked) return;
  if (label === "C") state.keypadEntry = "";
  else if (label === "⌫") state.keypadEntry = state.keypadEntry.slice(0, -1);
  else if (state.keypadEntry.length < 4) {
    state.keypadEntry += label;
    sfx.keyBeep();
  }
  if (state.keypadEntry.length === 4) {
    if (state.keypadEntry === DOOR_CODE) {
      const before = progressRank(state);
      state.keypadUnlocked = true;
      say(state, "1 · 8 · 9 · 7 — green light, and the great bolt slides back. Only the brass key remains.");
      sfx.unlock();
      progressed(state, before);
    } else {
      state.shake = 1;
      state.keypadEntry = "";
      say(state, "Red light. The year on the plaque, all four digits — the last one hides under moss and old paint.");
      sfx.denied();
    }
  }
}

export function turnBrassKey(state) {
  const before = progressRank(state);
  state.escaped = true;
  state.selected = null;
  state.panel = null;
  const seconds = Math.max(1, Math.round((performance.now() - state.startedAt) / 1000));
  say(state, `The brass key turns like it remembers you. Dawn, wet grass, freedom — escaped in ${seconds}s and ${state.moves} moves. Press R to play again.`);
  sfx.doorOpen();
  progressed(state, before);
}

// --- Room clicks that are mostly looking ----------------------------------
export function inspectRoomSpot(state, id) {
  state.moves++;
  switch (id) {
    case "board":
      say(state, "Chalk tally, in the keeper's hand: moonflowers, fern fronds, orchids. Count the marks — the cabinet lock has three digits.");
      break;
    case "mural":
      say(state, "Carved over the pool: “first the leaf, then the moon, then the star.” A valve somewhere breathes in that order.");
      break;
    case "pool":
      say(state, "Black water, a broken moon, two orchids afloat. The pool is patient. You should not be.");
      sfx.drip();
      break;
    case "plaque":
      if (state.uvSeen) say(state, "EST. 1897 — the painted 7 still glows faintly violet. Four digits for the keypad.");
      else if (state.selected === "torch" && state.torchLit) shineTorchOnPlaque(state);
      else say(state, "EST. 189… and moss eats the last digit. Something was painted there once; ordinary light won't show it.");
      break;
    default:
      break;
  }
}
