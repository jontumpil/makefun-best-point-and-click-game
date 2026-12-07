"use strict";
/* engine.js — the loop that holds the painting together: Sari walks
   to what you clicked, conversations play line by line, the cursor
   tells you what will answer, and the shot poses freeze real states
   of the game for the kit's screenshots. */

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const S = freshStoryState();
S.inventory = [];
S.selectedItem = null;
S.dialog = null;          // current line {who, text}
S.dialogQueue = [];
S.walkTarget = null;      // x she is walking to
S.pendingHotspot = null;  // hotspot to use when she arrives
S.hover = null;           // hotspot under the mouse
S.mouseX = 0; S.mouseY = 0;
S.started = false;        // title card until the first click

const pose = readShotPose();
const IN_SHOT = pose.shot !== "";

function say(lines) {
  for (const line of lines) S.dialogQueue.push(line);
  if (!S.dialog) advanceDialog();
}

function advanceDialog() {
  S.dialog = S.dialogQueue.shift() || null;
}

function applyShotPose() {
  if (!IN_SHOT) return;
  // unknown poses fail soft with a warning, never a half-painted scene:
  // the kit only ever asks for start, talk, tin, coffee, play or end
  const KNOWN_SHOTS = ["start", "talk", "tin", "coffee", "play", "end"];
  if (!KNOWN_SHOTS.includes(pose.shot)) {
    console.warn("applyShotPose: unknown shot pose", pose.shot);
    return;
  }
  S.started = true;
  if (pose.shot === "start") {
    S.dialog = LINES.opening[1];
  } else if (pose.shot === "talk") {
    S.flags.coffeeGiven = true;
    S.flags.tinHintKnown = true;
    S.flags.metDarma = true;
    S.flags.tinOpened = true;
    S.flags.keyTaken = true;
    addToInventory(S, "key");
    S.sariX = 330; S.sariFacing = -1;
    S.darmaMood = "think";
    S.dialog = LINES.darmaCoffee[2];
  } else if (pose.shot === "tin") {
    // the discovery moment: the biscuit tin stands open on its shelf,
    // the key still lying inside it, Sari below reaching for it
    S.flags.coffeeGiven = true;
    S.flags.tinHintKnown = true;
    S.flags.metDarma = true;
    S.flags.tinOpened = true;
    S.flags.keyTaken = false;
    S.sariX = 430; S.sariFacing = -1;
    S.darmaMood = "think";
    S.dialog = LINES.darmaCoffee[2];
  } else if (pose.shot === "coffee") {
    S.flags.metDarma = true;
    S.sariX = 408; S.sariFacing = -1;
    S.darmaMood = "think";
    S.dialog = LINES.darmaCoffee[0];
    S.hover = HOTSPOTS.find((h) => h.id === "coffeepot");
  } else if (pose.shot === "play") {
    S.flags.coffeeGiven = true;
    S.flags.tinHintKnown = true;
    S.flags.metDarma = true;
    S.flags.tinOpened = true;
    S.flags.keyTaken = true;
    S.flags.cabinetOpen = true;
    S.flags.tubeTaken = true;
    addToInventory(S, "key");
    addToInventory(S, "tube");
    S.selectedItem = "tube";
    S.sariX = 636; S.sariFacing = 1;
    S.dialog = LINES.darmaAfterTube[0];
    S.hover = HOTSPOTS.find((h) => h.id === "radio");
  } else if (pose.shot === "end") {
    S.flags.coffeeGiven = true;
    S.flags.tinHintKnown = true;
    S.flags.metDarma = true;
    S.flags.tinOpened = true;
    S.flags.keyTaken = true;
    S.flags.cabinetOpen = true;
    S.flags.tubeTaken = true;
    S.flags.tubeInstalled = true;
    S.flags.antennaFixed = true;
    S.flags.broadcastOn = true;
    addToInventory(S, "key");
    S.sariX = 620; S.sariFacing = 1;
    S.darmaMood = "smile";
    S.dialog = LINES.ending[1];
  }
}

/* ---------- tiny procedural sounds (WebAudio, only after a gesture) ---------- */
let audioCtx = null;
function blip(freq, dur, type) {
  try {
    if (IN_SHOT) return;
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type || "sine";
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.06, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + dur);
  } catch (e) { /* silence is fine */ }
}
const sfx = {
  click: () => blip(660, 0.07, "triangle"),
  pickup: () => { blip(523, 0.09, "sine"); setTimeout(() => blip(784, 0.12, "sine"), 70); },
  unlock: () => { blip(392, 0.08, "square"); setTimeout(() => blip(587, 0.1, "sine"), 80); },
  tune: () => { blip(440, 0.15, "sine"); setTimeout(() => blip(554, 0.15, "sine"), 120); setTimeout(() => blip(659, 0.3, "sine"), 240); },
};

/* ---------- interaction ---------- */
canvas.addEventListener("mousemove", (ev) => {
  const r = canvas.getBoundingClientRect();
  S.mouseX = (ev.clientX - r.left) * (GAME_W / r.width);
  S.mouseY = (ev.clientY - r.top) * (GAME_H / r.height);
  S.hover = S.dialog ? null : hotspotAt(S.mouseX, S.mouseY);
  canvas.style.cursor = S.hover || inventorySlotAt(S, S.mouseX, S.mouseY) ? "pointer" : "default";
});

canvas.addEventListener("click", () => {
  if (!S.started) {
    S.started = true;
    say(LINES.opening);
    return;
  }
  if (S.dialog) {
    sfx.click();
    advanceDialog();
    return;
  }
  const slot = inventorySlotAt(S, S.mouseX, S.mouseY);
  if (slot) {
    S.selectedItem = S.selectedItem === slot ? null : slot;
    sfx.click();
    return;
  }
  const h = hotspotAt(S.mouseX, S.mouseY);
  if (h) {
    S.walkTarget = h.standX;
    S.pendingHotspot = h;
  } else if (S.mouseY < SCENE_H) {
    S.walkTarget = Math.max(60, Math.min(1220, S.mouseX));
    S.pendingHotspot = null;
  }
});

function stepWorld(dt) {
  S.animTick += 1;
  if (S.walkTarget !== null && !S.dialog) {
    const dx = S.walkTarget - S.sariX;
    if (Math.abs(dx) < 6) {
      S.sariX = S.walkTarget;
      S.walkTarget = null;
      if (S.pendingHotspot) {
        const h = S.pendingHotspot;
        S.pendingHotspot = null;
        S.sariFacing = (h.x + h.w / 2) >= S.sariX ? 1 : -1;
        h.use(S, say);
        if (S.flags.broadcastOn) sfx.tune();
        else if (h.id === "cabinet" && S.flags.cabinetOpen) sfx.unlock();
        else if (h.id === "tin" || h.id === "cabinet") sfx.pickup();
        else sfx.click();
      }
    } else {
      S.sariFacing = dx > 0 ? 1 : -1;
      S.sariX += Math.sign(dx) * Math.min(Math.abs(dx), 300 * dt);
    }
  }
}

/* ---------- drawing the frame ---------- */
function drawHotspotMarkers() {
  for (const h of HOTSPOTS) {
    const [mx, my] = h.marker;
    const pulse = 3 + Math.sin(S.animTick / 16 + mx) * 1.4;
    ctx.strokeStyle = "rgba(217,164,65,0.9)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(mx, my, 8 + pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#ffd98a";
    ctx.beginPath(); ctx.arc(mx, my, 3, 0, Math.PI * 2); ctx.fill();
  }
  if (S.hover) {
    ctx.strokeStyle = "rgba(255,217,138,0.55)";
    ctx.lineWidth = 2.5;
    roundRect(ctx, S.hover.x, S.hover.y, S.hover.w, S.hover.h, 10); ctx.stroke();
  }
}

function drawHoverLabel() {
  if (!S.hover) return;
  if (S.dialog && !IN_SHOT) return;
  const text = hotspotLabel(S, S.hover);
  ctx.font = "bold 19px Georgia, serif";
  const w = ctx.measureText(text).width + 36;
  ctx.fillStyle = PALETTE.labelBg;
  roundRect(ctx, (GAME_W - w) / 2, 14, w, 36, 9); ctx.fill();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 1.5;
  roundRect(ctx, (GAME_W - w) / 2, 14, w, 36, 9); ctx.stroke();
  ctx.fillStyle = "#ffe9bb"; ctx.textAlign = "center";
  ctx.fillText(text, GAME_W / 2, 39);
}

function wrapText(text, maxChars) {
  const words = text.split(" ");
  const lines = [];
  let cur = "";
  for (const word of words) {
    if ((cur + " " + word).trim().length > maxChars && cur) {
      lines.push(cur); cur = word;
    } else {
      cur = (cur + " " + word).trim();
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function drawDialog() {
  if (!S.dialog) return;
  const x = 120, y = SCENE_H - 128, w = GAME_W - 240, h = 112;
  ctx.fillStyle = PALETTE.dialogBg;
  roundRect(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = PALETTE.dialogEdge; ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 12); ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.font = "bold 17px Georgia, serif"; ctx.textAlign = "left";
  ctx.fillText(S.dialog.who, x + 22, y + 30);
  ctx.fillStyle = "#f7ecd2";
  ctx.font = "19px Georgia, serif";
  wrapText(S.dialog.text, 92).slice(0, 3).forEach((line, i) => {
    ctx.fillText(line, x + 22, y + 58 + i * 24);
  });
  ctx.fillStyle = "rgba(247,236,210,0.55)";
  ctx.font = "italic 13px Georgia, serif"; ctx.textAlign = "right";
  ctx.fillText(S.dialogQueue.length ? "klik untuk lanjut ▾" : "klik ▾", x + w - 16, y + h - 10);
}

function drawTitleCard() {
  ctx.fillStyle = "rgba(16,8,3,0.55)";
  ctx.fillRect(0, 0, GAME_W, SCENE_H);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd98a";
  ctx.font = "bold 64px Georgia, serif";
  ctx.fillText("Bengkel Radio Pak Darma", GAME_W / 2, 268);
  ctx.fillStyle = "#f7ecd2";
  ctx.font = "italic 24px Georgia, serif";
  ctx.fillText("sebuah cerita point-and-click tentang radio tua, kaleng biskuit, dan siaran wayang", GAME_W / 2, 312);
  ctx.font = "19px Georgia, serif";
  ctx.fillStyle = "rgba(247,236,210,0.85)";
  ctx.fillText("Klik benda-benda di bengkel untuk melihat, mengambil, dan memakai. Klik untuk mulai.", GAME_W / 2, 380);
}

function drawEndCard() {
  if (!S.flags.broadcastOn || S.dialog) return;
  ctx.fillStyle = "rgba(16,8,3,0.45)";
  roundRect(ctx, GAME_W / 2 - 210, 84, 420, 74, 12); ctx.fill();
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 1.5;
  roundRect(ctx, GAME_W / 2 - 210, 84, 420, 74, 12); ctx.stroke();
  ctx.fillStyle = "#ffd98a"; ctx.textAlign = "center";
  ctx.font = "bold 30px Georgia, serif";
  ctx.fillText("— TAMAT —", GAME_W / 2, 118);
  ctx.fillStyle = "#f7ecd2"; ctx.font = "italic 16px Georgia, serif";
  ctx.fillText("Terima kasih sudah membantu Pak Darma.", GAME_W / 2, 144);
}

function drawShotCursor() {
  // a visible mouse cursor in the frozen poses, so the genre reads at a glance
  if (!IN_SHOT) return;
  const cx = pose.shot === "coffee" ? 392 : 872;
  const cy = pose.shot === "coffee" ? 452 : 372;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#1c1410"; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(0, 26); ctx.lineTo(7, 20); ctx.lineTo(11, 30);
  ctx.lineTo(15, 28); ctx.lineTo(11, 18); ctx.lineTo(19, 18); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.restore();
}

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  stepWorld(dt);
  ctx.clearRect(0, 0, GAME_W, GAME_H);
  drawScene(ctx, S);
  drawPakDarma(ctx, 215, 618, { mood: S.darmaMood });
  drawSari(ctx, S.sariX, 618, S.sariFacing, { carry: S.selectedItem === "tube" ? "tube" : null });
  if (!S.dialog || IN_SHOT) drawHotspotMarkers();
  drawHoverLabel();
  drawShotCursor();
  drawDialog();
  drawInventoryStrip(ctx, S);
  if (!S.started && !IN_SHOT) drawTitleCard();
  if (pose.shot === "start") drawTitleCard();
  drawEndCard();
  requestAnimationFrame(frame);
}

applyShotPose();
if (!IN_SHOT) {
  // in live play the opening conversation waits behind the title card
  S.dialog = null;
  S.dialogQueue = [];
}
requestAnimationFrame(frame);
