"use strict";
/* config.js — canvas geometry, the dusk palette and shared helpers.
   Everything in the game is drawn from these numbers so the painted
   scene, the characters and the UI all agree on one warm evening look.
   The scene area is 1280x656; the bottom 64 px belong to the inventory
   strip, and FLOOR_Y is the line both characters stand on. */

const GAME_W = 1280;
const GAME_H = 720;
const STRIP_H = 64;                    // inventory strip along the bottom
const SCENE_H = GAME_H - STRIP_H;      // painted scene lives above it
const FLOOR_Y = 596;                   // where feet stand in the scene

const PALETTE = {
  wallTop: "#5a3d27",
  wallBottom: "#3c2716",
  plankDark: "#4a3018",
  plankLight: "#6b4a2c",
  floor: "#2e1d10",
  floorLine: "#1f130a",
  matA: "#7a4a3a",
  matB: "#96604a",
  duskSkyTop: "#e8903f",
  duskSkyBottom: "#f7c873",
  woodBench: "#8a5a33",
  woodBenchDark: "#6e4525",
  brass: "#d9a441",
  brassDark: "#a87b28",
  glass: "rgba(190,220,235,0.20)",
  glassShine: "rgba(255,255,255,0.35)",
  radioWood: "#7c4a24",
  radioWoodDark: "#5d3617",
  dialGlow: "#ffd98a",
  tubeGlow: "#ffb84d",
  paperCream: "#f3e5c3",
  inkBrown: "#2b1a0e",
  sariTop: "#1f7a72",
  sariTopDark: "#155e57",
  sariSkirt: "#8a4b6e",
  sariSkirtDark: "#6d3a56",
  skinSari: "#c98a5e",
  hairBlack: "#1c1410",
  darmaShirt: "#b8b0a0",
  darmaSarong: "#4a5d7a",
  darmaSarongDark: "#374863",
  skinDarma: "#a06a42",
  dialogBg: "rgba(24,14,8,0.92)",
  dialogEdge: "#d9a441",
  stripBg: "#241407",
  stripSlot: "#3a2412",
  labelBg: "rgba(20,11,5,0.85)",
};

/* Small deterministic RNG (mulberry32) so the painted grain, the mat
   weave and the dust motes land in the same place on every render —
   screenshots stay stable and the scene never flickers. */
function makeRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* The shot poses (?shot=start|play|talk|end) freeze the game in a real,
   reachable state so the kit's screenshot step can pose the scene. */
function readShotPose() {
  const q = new URLSearchParams(window.location.search);
  return { shot: q.get("shot") || "", seed: Number(q.get("seed") || "1") };
}
