"use strict";
/* art.js — the painted workshop. Every surface is layered gradient and
   shape work on the canvas: plank walls, a dusk window, the workbench
   with the big wooden radio, the locked glass cabinet, the biscuit tin
   on the shelf. No image files: the painting IS the code. */

function drawScene(ctx, S) {
  drawWall(ctx);
  // the broadcast is a night broadcast: once the radio is on the air,
  // the window turns to night (moon + stars) instead of the same dusk
  drawWindow(ctx, S.flags.broadcastOn);
  drawShelf(ctx, S);
  drawPegboard(ctx);
  drawCalendarAndClock(ctx);
  drawCabinet(ctx, S);
  drawWorkbench(ctx);
  drawRadio(ctx, S);
  drawAntennaWire(ctx, S);
  drawSideTable(ctx, S);
  drawFloorAndMat(ctx);
  drawLampGlow(ctx, S);
}

function drawWall(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, PALETTE.wallTop);
  g.addColorStop(1, PALETTE.wallBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, GAME_W, SCENE_H);
  // vertical planks with a whisper of grain
  const rng = makeRng(42);
  for (let x = 0; x < GAME_W; x += 64) {
    ctx.fillStyle = (x / 64) % 2 === 0 ? PALETTE.plankDark : PALETTE.plankLight;
    ctx.globalAlpha = 0.16;
    ctx.fillRect(x, 0, 62, SCENE_H);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, SCENE_H); ctx.stroke();
    ctx.strokeStyle = "rgba(0,0,0,0.10)";
    for (let i = 0; i < 5; i++) {
      const gx = x + 6 + rng() * 50;
      ctx.beginPath(); ctx.moveTo(gx, rng() * 60);
      ctx.lineTo(gx + 2, 300 + rng() * 200); ctx.stroke();
    }
  }
}

function drawWindow(ctx, night) {
  // night must be a real boolean: drawScene passes S.flags.broadcastOn,
  // and a mistyped flag must fail loudly instead of painting the wrong sky
  if (typeof night !== "boolean") throw new Error("drawWindow: night must be a boolean");
  const x = 56, y = 84, w = 250, h = 300;
  if (night) {
    // night variant for the broadcast climax: dark sky, moon, stars
    const sky = ctx.createLinearGradient(0, y, 0, y + h);
    sky.addColorStop(0, "#101c3a");
    sky.addColorStop(1, "#274b73");
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);
    // crescent moon
    ctx.fillStyle = "#f5e6b8";
    ctx.beginPath(); ctx.arc(x + 196, y + 58, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#274b73";
    ctx.beginPath(); ctx.arc(x + 208, y + 48, 26, 0, Math.PI * 2); ctx.fill();
    // stars, fixed seed so the pose never flickers
    const srng = makeRng(99);
    ctx.fillStyle = "rgba(255,255,230,0.95)";
    for (let i = 0; i < 22; i++) {
      const sx = x + 14 + srng() * (w - 28);
      const sy = y + 14 + srng() * (h - 120);
      const sr = 1 + srng() * 1.8;
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
    }
    // rooftops and a palm silhouette against the night
    ctx.fillStyle = "rgba(8,12,26,0.9)";
    ctx.beginPath();
    ctx.moveTo(x, y + h - 58); ctx.lineTo(x + 62, y + h - 96); ctx.lineTo(x + 128, y + h - 58);
    ctx.lineTo(x + 178, y + h - 84); ctx.lineTo(x + w, y + h - 52); ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(5,8,18,0.9)"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x + 196, y + h); ctx.quadraticCurveTo(x + 190, y + 130, x + 168, y + 84); ctx.stroke();
    ctx.lineWidth = 3;
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
      ctx.beginPath(); ctx.moveTo(x + 168, y + 84);
      ctx.quadraticCurveTo(x + 168 + Math.sin(a) * 52, y + 84 - 26 - Math.cos(a) * 10,
        x + 168 + Math.sin(a) * 84, y + 84 + Math.abs(a) * 26);
      ctx.stroke();
    }
  } else {
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, PALETTE.duskSkyTop);
  sky.addColorStop(1, PALETTE.duskSkyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // rooftops and a palm silhouette against the dusk
  ctx.fillStyle = "rgba(90,40,20,0.85)";
  ctx.beginPath();
  ctx.moveTo(x, y + h - 58); ctx.lineTo(x + 62, y + h - 96); ctx.lineTo(x + 128, y + h - 58);
  ctx.lineTo(x + 178, y + h - 84); ctx.lineTo(x + w, y + h - 52); ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(70,30,15,0.9)"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 196, y + h); ctx.quadraticCurveTo(x + 190, y + 130, x + 168, y + 84); ctx.stroke();
  ctx.lineWidth = 3;
  for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
    ctx.beginPath(); ctx.moveTo(x + 168, y + 84);
    ctx.quadraticCurveTo(x + 168 + Math.sin(a) * 52, y + 84 - 26 - Math.cos(a) * 10,
      x + 168 + Math.sin(a) * 84, y + 84 + Math.abs(a) * 26);
    ctx.stroke();
  }
  }
  // frame and cross bars
  ctx.strokeStyle = PALETTE.woodBenchDark; ctx.lineWidth = 12;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
  // curtain, half drawn
  ctx.fillStyle = "rgba(150,52,44,0.92)";
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x + 74, y); ctx.quadraticCurveTo(x + 58, y + 150, x + 78, y + h);
  ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
}

function drawShelf(ctx, S) {
  const x = 356, y = 128, w = 300;
  ctx.fillStyle = PALETTE.woodBench;
  ctx.fillRect(x - 8, y + 64, w + 16, 14);
  ctx.fillStyle = PALETTE.woodBenchDark;
  ctx.fillRect(x - 8, y + 78, w + 16, 6);
  // biscuit tin — the red round tin Pak Darma trusts with small things
  ctx.fillStyle = "#a33327";
  roundRect(ctx, x + 18, y + 6, 86, 58, 8); ctx.fill();
  ctx.fillStyle = "#c4453a";
  roundRect(ctx, x + 18, y + 6, 86, 14, 6); ctx.fill();
  ctx.fillStyle = PALETTE.paperCream;
  ctx.font = "bold 15px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("BISKUIT", x + 61, y + 44);
  // jars of screws and spare parts
  for (const [jx, tint] of [[150, "#7a9a5b"], [206, "#5b7a9a"], [258, "#9a7a3a"]]) {
    ctx.fillStyle = "rgba(210,225,230,0.30)";
    roundRect(ctx, x + jx, y + 18, 38, 46, 6); ctx.fill();
    ctx.fillStyle = tint;
    roundRect(ctx, x + jx + 4, y + 40, 30, 20, 4); ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(x + jx + 2, y + 12, 34, 8);
  }
  if (S.flags.tinOpened) {
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    roundRect(ctx, x + 18, y + 6, 86, 58, 8); ctx.fill();
    // the key still sleeps in the open tin until Sari takes it
    if (!S.flags.keyTaken) drawKeyIcon(ctx, x + 61, y + 34);
  }
}

function drawPegboard(ctx) {
  const x = 700, y = 96, w = 210, h = 150;
  ctx.fillStyle = "#54371e";
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "rgba(0,0,0,0.4)"; ctx.lineWidth = 4; ctx.strokeRect(x, y, w, h);
  const rng = makeRng(7);
  ctx.fillStyle = "rgba(0,0,0,0.30)";
  for (let i = 0; i < 40; i++) {
    ctx.beginPath();
    ctx.arc(x + 12 + rng() * (w - 24), y + 12 + rng() * (h - 24), 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // screwdrivers and pliers hanging in a row
  for (const [tx, col] of [[724, "#b03a30"], [764, "#2f6db0"], [804, "#3f9e4d"]]) {
    ctx.fillStyle = col; roundRect(ctx, tx, y + 26, 12, 34, 5); ctx.fill();
    ctx.fillStyle = "#c9c9c9"; ctx.fillRect(tx + 4, y + 60, 4, 34);
  }
  ctx.strokeStyle = "#c9c9c9"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(852, y + 28); ctx.lineTo(866, y + 62); ctx.lineTo(852, y + 96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(880, y + 28); ctx.lineTo(866, y + 62); ctx.lineTo(880, y + 96); ctx.stroke();
}

function drawCalendarAndClock(ctx) {
  // wall calendar, its page curling with age
  ctx.fillStyle = PALETTE.paperCream;
  ctx.fillRect(952, 92, 96, 118);
  ctx.fillStyle = "#a33327"; ctx.fillRect(952, 92, 96, 30);
  ctx.fillStyle = "#fff"; ctx.font = "bold 17px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("DESEMBER", 1000, 114);
  ctx.fillStyle = PALETTE.inkBrown; ctx.font = "bold 52px Georgia, serif";
  ctx.fillText("6", 1000, 176);
  ctx.font = "13px Georgia, serif";
  ctx.fillText("malam wayang", 1000, 198);
  // round clock, ten to seven: broadcast is close
  ctx.fillStyle = "#efe6cf";
  ctx.beginPath(); ctx.arc(1116, 150, 42, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.woodBenchDark; ctx.lineWidth = 6; ctx.stroke();
  ctx.strokeStyle = PALETTE.inkBrown; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(1116, 150); ctx.lineTo(1104, 128); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(1116, 150); ctx.lineTo(1138, 158); ctx.stroke();
}

function drawCabinet(ctx, S) {
  const x = 1086, y = 236, w = 150, h = 268;
  ctx.fillStyle = PALETTE.radioWood;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = PALETTE.radioWoodDark;
  ctx.fillRect(x, y, w, 22);
  ctx.fillStyle = PALETTE.glass;
  ctx.fillRect(x + 14, y + 34, w - 28, h - 88);
  // spare tubes resting on two shelves inside
  for (const sy of [y + 119, y + 199]) {
    ctx.fillStyle = "rgba(60,35,15,0.8)"; ctx.fillRect(x + 12, sy, w - 24, 6);
  }
  drawVacuumTube(ctx, x + 46, y + 66, S.flags.tubeTaken ? 0.25 : 1);
  drawVacuumTube(ctx, x + 96, y + 146, 0.8);
  // glass shine
  ctx.fillStyle = PALETTE.glassShine;
  ctx.beginPath();
  ctx.moveTo(x + 30, y + h - 54); ctx.lineTo(x + 74, y + 34); ctx.lineTo(x + 96, y + 34);
  ctx.lineTo(x + 52, y + h - 54); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark; ctx.lineWidth = 3;
  ctx.strokeRect(x + 14, y + 34, w - 28, h - 88);
  if (!S.flags.cabinetOpen) {
    // padlock on the hasp
    ctx.fillStyle = PALETTE.brass;
    roundRect(ctx, x + w / 2 - 15, y + h - 48, 30, 26, 5); ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x + w / 2, y + h - 48, 10, Math.PI, 0); ctx.stroke();
  }
}

function drawVacuumTube(ctx, cx, topY, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  const glow = ctx.createRadialGradient(cx, topY + 22, 4, cx, topY + 22, 30);
  glow.addColorStop(0, "rgba(255,184,77,0.55)");
  glow.addColorStop(1, "rgba(255,184,77,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(cx - 32, topY - 10, 64, 70);
  ctx.fillStyle = "rgba(215,230,238,0.75)";
  roundRect(ctx, cx - 13, topY, 26, 40, 11); ctx.fill();
  ctx.fillStyle = "#ffb84d";
  ctx.fillRect(cx - 2, topY + 10, 4, 20);
  ctx.fillStyle = "#8a8f94";
  ctx.fillRect(cx - 10, topY + 40, 20, 6);
  for (const px of [-6, 0, 6]) ctx.fillRect(cx + px - 1, topY + 46, 2, 7);
  ctx.restore();
}

function drawWorkbench(ctx) {
  const x = 560, y = 470, w = 520, h = 26;
  ctx.fillStyle = PALETTE.woodBench;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = PALETTE.woodBenchDark;
  ctx.fillRect(x + 18, y + h, 18, 92);
  ctx.fillRect(x + w - 36, y + h, 18, 92);
  ctx.fillRect(x + 18, y + h + 62, w - 36, 12);
  // scattered small tools on the bench
  ctx.strokeStyle = "#c9c9c9"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(596, y - 4); ctx.lineTo(646, y - 10); ctx.stroke();
  ctx.fillStyle = "#b03a30"; roundRect(ctx, 640, y - 16, 26, 9, 4); ctx.fill();
  ctx.fillStyle = "#d9d9d9";
  ctx.beginPath(); ctx.arc(1030, y - 6, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1050, y - 4, 5, 0, Math.PI * 2); ctx.fill();
}

function drawRadio(ctx, S) {
  const x = 700, y = 268, w = 300, h = 202;
  const body = ctx.createLinearGradient(0, y, 0, y + h);
  body.addColorStop(0, PALETTE.radioWood);
  body.addColorStop(1, PALETTE.radioWoodDark);
  ctx.fillStyle = body;
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.45)"; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 14); ctx.stroke();
  // speaker grille — concentric cloth circles on the left
  ctx.fillStyle = "#4a2c12";
  ctx.beginPath(); ctx.arc(x + 82, y + 100, 62, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c8a165"; ctx.lineWidth = 3;
  for (const r of [50, 38, 26, 14]) {
    ctx.beginPath(); ctx.arc(x + 82, y + 100, r, 0, Math.PI * 2); ctx.stroke();
  }
  // dial window, glowing once the tube is in
  const lit = S.flags.tubeInstalled;
  ctx.fillStyle = lit ? PALETTE.dialGlow : "#8a7648";
  roundRect(ctx, x + 168, y + 34, 108, 54, 8); ctx.fill();
  ctx.fillStyle = PALETTE.inkBrown; ctx.font = "bold 15px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("SW  MW  FM", x + 222, y + 58);
  ctx.fillStyle = "#a33327";
  ctx.fillRect(x + 196, y + 66, 3, 16);
  // tube window on top of the dial: the tube itself, once installed
  if (lit) drawVacuumTube(ctx, x + 222, y - 44, 1);
  // knobs
  for (const kx of [x + 182, x + 238]) {
    ctx.fillStyle = "#3a2410";
    ctx.beginPath(); ctx.arc(kx, y + 138, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath(); ctx.arc(kx, y + 138, 7, 0, Math.PI * 2); ctx.fill();
  }
  if (S.flags.broadcastOn) {
    // broadcast waves rolling out of the speaker, wayang on the air —
    // big and unmistakable at dossier scale, so the climax reads
    ctx.strokeStyle = "rgba(255,217,138,0.95)"; ctx.lineWidth = 6;
    for (const r of [82, 104, 126, 148]) {
      ctx.beginPath(); ctx.arc(x + 82, y + 100, r, -0.9, 0.9); ctx.stroke();
    }
    // music drifting out of the speaker — large notes, hard to miss
    ctx.fillStyle = "rgba(255,217,138,0.98)";
    ctx.font = "bold 46px Georgia, serif"; ctx.textAlign = "center";
    const t = S.animTick;
    for (const [nx, ny, ch] of [[x + 28, y + 22, "♪"], [x + 96, y - 22, "♫"], [x + 152, y + 36, "♪"], [x + 176, y - 8, "♫"]]) {
      const bob = Math.sin(t / 18 + nx) * 5;
      ctx.fillText(ch, nx, ny + bob);
    }
  }
}

function drawSideTable(ctx, S) {
  const x = 330, y = 486;
  ctx.fillStyle = PALETTE.woodBench;
  ctx.fillRect(x, y, 130, 14);
  ctx.fillStyle = PALETTE.woodBenchDark;
  ctx.fillRect(x + 10, y + 14, 12, 76);
  ctx.fillRect(x + 108, y + 14, 12, 76);
  // the enamel coffee pot, still warm
  ctx.fillStyle = "#274b73";
  roundRect(ctx, x + 34, y - 44, 56, 44, 7); ctx.fill();
  ctx.fillStyle = "#1b3552";
  roundRect(ctx, x + 30, y - 52, 64, 12, 6); ctx.fill();
  ctx.strokeStyle = "#1b3552"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x + 90, y - 36); ctx.quadraticCurveTo(x + 116, y - 30, x + 108, y - 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 34, y - 34); ctx.quadraticCurveTo(x + 12, y - 26, x + 26, y - 10); ctx.stroke();
  if (!S.flags.coffeeGiven) {
    ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 3;
    const t = S.animTick;
    ctx.beginPath();
    ctx.moveTo(x + 54, y - 62 + Math.sin(t / 14) * 2);
    ctx.quadraticCurveTo(x + 48, y - 76, x + 56, y - 88);
    ctx.stroke();
  }
  // a small glass beside it
  ctx.fillStyle = "rgba(210,225,230,0.35)";
  roundRect(ctx, x + 100, y - 24, 20, 24, 3); ctx.fill();
  ctx.fillStyle = "rgba(90,50,20,0.8)";
  roundRect(ctx, x + 102, y - 14, 16, 14, 3); ctx.fill();
}

function drawAntennaWire(ctx, S) {
  const c = PALETTE;
  // the storm-loose antenna cable: from the radio, along the wall,
  // ending in a plug that dangles free until Sari connects it
  ctx.strokeStyle = "#1c1410"; ctx.lineWidth = 4; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(756, 272);
  ctx.bezierCurveTo(660, 236, 540, 240, 452, 252);
  if (S.flags.antennaFixed) {
    ctx.quadraticCurveTo(420, 258, 402, 264);
    ctx.stroke();
    ctx.fillStyle = "#efe3c2";
    roundRect(ctx, 388, 252, 26, 30, 4); ctx.fill();
    ctx.strokeStyle = c.ink; ctx.lineWidth = 2;
    roundRect(ctx, 388, 252, 26, 30, 4); ctx.stroke();
    ctx.fillStyle = c.ink;
    ctx.beginPath();
    ctx.arc(401, 262, 2.4, 0, Math.PI * 2);
    ctx.arc(401, 272, 2.4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.quadraticCurveTo(428, 256, 420, 292);
    ctx.stroke();
    ctx.save();
    ctx.translate(420, 292);
    ctx.rotate(Math.sin(S.animTick / 22) * 0.12);
    ctx.fillStyle = "#2b2019";
    roundRect(ctx, -5, 0, 10, 20, 3); ctx.fill();
    ctx.fillStyle = "#c9ccd4";
    ctx.fillRect(-4, -6, 3, 7); ctx.fillRect(2, -6, 3, 7);
    ctx.restore();
  }
}

function drawFloorAndMat(ctx) {
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, FLOOR_Y + 22, GAME_W, SCENE_H - FLOOR_Y - 22);
  ctx.strokeStyle = PALETTE.floorLine; ctx.lineWidth = 2;
  for (let x = -100; x < GAME_W; x += 120) {
    ctx.beginPath(); ctx.moveTo(x, SCENE_H); ctx.lineTo(x + 160, FLOOR_Y + 22); ctx.stroke();
  }
  // woven mat under the bench, stripes of faded red
  const mx = 430, my = FLOOR_Y + 30, mw = 620, mh = 52;
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.matA : PALETTE.matB;
    ctx.fillRect(mx, my + i * (mh / 8), mw, mh / 8);
  }
  ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.strokeRect(mx, my, mw, mh);
}

function drawLampGlow(ctx, S) {
  // warmer and stronger once the broadcast is on the air
  const lit = S.flags.broadcastOn ? 0.38 : 0.22;
  const g = ctx.createRadialGradient(640, 40, 60, 640, 40, 620);
  g.addColorStop(0, `rgba(255,196,110,${lit})`);
  g.addColorStop(1, "rgba(255,196,110,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, GAME_W, SCENE_H);
  // a warm halo hugging the radio itself while it broadcasts
  if (S.flags.broadcastOn) {
    const rg = ctx.createRadialGradient(850, 368, 20, 850, 368, 260);
    rg.addColorStop(0, "rgba(255,190,90,0.28)");
    rg.addColorStop(1, "rgba(255,190,90,0)");
    ctx.fillStyle = rg;
    ctx.fillRect(560, 108, 580, 520);
  }
  // hanging lamp
  ctx.strokeStyle = "rgba(0,0,0,0.6)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(640, 0); ctx.lineTo(640, 34); ctx.stroke();
  ctx.fillStyle = "#31435c";
  ctx.beginPath(); ctx.moveTo(606, 62); ctx.lineTo(674, 62); ctx.lineTo(652, 34); ctx.lineTo(628, 34); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd98a";
  ctx.beginPath(); ctx.arc(640, 64, 9, 0, Math.PI * 2); ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
