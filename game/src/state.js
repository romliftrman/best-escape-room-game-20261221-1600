// state.js — the whole game state of The Flooded Glasshouse, the puzzle
// constants every lock checks against, and the staged hints. No drawing here.

// Lock 1: the glass cabinet. The chalk tally board counts the glowing
// blooms in plain sight: 4 moonflowers, 7 fern fronds, 2 orchids.
export const CABINET_CODE = "472";
// Lock 2: the brass valve dial. The carved mural over the pool reads
// leaf, then moon, then star — the order the glasshouse breathes in.
export const DIAL_SYMBOLS = ["leaf", "moon", "star", "drop", "sun"];
export const DIAL_SOLUTION = ["leaf", "moon", "star"];
// Lock 3: the door keypad. The lintel plaque says EST. 189 and moss eats
// the last digit; a UV torch shows the keeper painted a 7 there long ago.
export const DOOR_CODE = "1897";

export const ITEMS = {
  shears: { name: "Pruning shears", blurb: "Sharp enough for the ivy choking the valve." },
  brassKey: { name: "Brass key", blurb: "Heavy, warm, cut for the iron door." },
  torch: { name: "UV torch", blurb: "Dead. It wants a battery." },
  battery: { name: "Battery", blurb: "Still holds a charge. The torch will drink it." },
};

export function freshState() {
  return {
    // inventory: item ids in the order found; selected is the held item
    inventory: [],
    selected: null,
    // lock progress
    cabinetOpen: false,
    cabinetTaken: false,
    vinesCut: false,
    dial: [3, 4, 0], // ring positions into DIAL_SYMBOLS: drop, sun, leaf — wrong
    drawerOpen: false,
    batteryTaken: false,
    torchTaken: false,
    torchLit: false,
    uvSeen: false,
    keypadUnlocked: false,
    escaped: false,
    // interface
    panel: null, // null | "cabinet" | "dial" | "keypad"
    cabinetEntry: "",
    keypadEntry: "",
    message: "Rain on glass. The iron door is locked, the pool is rising, and the keeper left no note — only tallies.",
    hover: null,
    shake: 0,
    startedAt: 0,
    moves: 0,
    hintLevel: 0,
    lastProgressAt: 0,
  };
}

// The hint ladder: each rung names the next lock in the chain, never the
// answer outright until the last rung for that lock.
export function hintFor(state) {
  if (state.escaped) return "You are out. The rain smells of fern and iron.";
  if (!state.cabinetOpen) {
    return [
      "The glass cabinet wants three digits. The keeper counted his blooms somewhere in plain sight.",
      "Read the chalk tally board: moonflowers, fern fronds, orchids — in that order.",
      "Four moonflowers, seven fronds, two orchids. The cabinet code is 472.",
    ][Math.min(state.hintLevel, 2)];
  }
  if (!state.vinesCut) {
    return "Something in the cabinet cuts. Select the shears, then click the ivy strangling the brass valve wheel.";
  }
  if (!state.drawerOpen) {
    return [
      "Three rings on the valve, three symbols carved over the pool. The mural is the order.",
      "Turn the rings to leaf, moon, star — the order carved in the mural.",
    ][Math.min(state.hintLevel, 1)];
  }
  if (!state.torchLit) {
    return "The drawer held a battery and the bench holds a UV torch. Take both, select the battery, click the torch.";
  }
  if (!state.uvSeen) {
    return "Shine the lit UV torch on the mossy plaque over the door. Something was painted there.";
  }
  if (!state.keypadUnlocked) {
    return "EST. 189, and the UV light showed a painted 7. The keypad wants 1897.";
  }
  return "The bolt is back. Select the brass key and turn it in the iron door.";
}

// Progress marker used to reset the stall timer and the hint ladder.
export function progressRank(state) {
  return [
    state.cabinetOpen, state.vinesCut, state.drawerOpen,
    state.torchLit, state.uvSeen, state.keypadUnlocked, state.escaped,
  ].filter(Boolean).length;
}
