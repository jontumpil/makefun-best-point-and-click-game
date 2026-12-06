"use strict";
/* characters.js — the two people of the workshop, drawn as layered
   shapes with silhouettes you can read from across the room:
   Sari, the granddaughter in a teal kebaya and batik skirt, and
   Pak Darma, the old repairman on his stool, peci cap and glasses.
   Both are drawn feet-first from a ground point so the engine can
   stand them anywhere on the workshop floor. */

/* Sari stands with her feet at (x, FLOOR_Y-ish y). facing = 1 right, -1 left.
   opts.carry: "tube" draws her holding the vacuum tube up carefully. */
function drawSari(ctx, x, y, facing, opts) {
  const f = facing || 1;
  const carry = opts && opts.carry;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(f, 1);
  // soft shadow
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath(); ctx.ellipse(0, 2, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
  // batik skirt, trapezoid with a dotted motif
  ctx.fillStyle = PALETTE.sariSkirt;
  ctx.beginPath();
  ctx.moveTo(-13, -86); ctx.lineTo(13, -86); ctx.lineTo(24, -6); ctx.lineTo(-24, -6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.sariSkirtDark;
  const rng = makeRng(11);
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.arc(-16 + rng() * 32, -70 + rng() * 52, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // feet
  ctx.fillStyle = PALETTE.skinSari;
  ctx.fillRect(-16, -6, 12, 6); ctx.fillRect(5, -6, 12, 6);
  // kebaya top
  ctx.fillStyle = PALETTE.sariTop;
  roundRect(ctx, -15, -128, 30, 46, 8); ctx.fill();
  ctx.fillStyle = PALETTE.sariTopDark;
  ctx.fillRect(-15, -92, 30, 5);
  // sash across the shoulder
  ctx.strokeStyle = "#e8b4b8"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-12, -124); ctx.lineTo(12, -88); ctx.stroke();
  // arms: one down, one up when carrying the tube
  ctx.strokeStyle = PALETTE.skinSari; ctx.lineWidth = 8; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-14, -120); ctx.lineTo(-22, -84); ctx.stroke();
  if (carry === "tube") {
    ctx.beginPath(); ctx.moveTo(14, -120); ctx.lineTo(30, -108); ctx.stroke();
    drawVacuumTube(ctx, 38, -140, 1);
  } else {
    ctx.beginPath(); ctx.moveTo(14, -120); ctx.lineTo(22, -86); ctx.stroke();
  }
  // head with a bun and a small flower
  ctx.fillStyle = PALETTE.skinSari;
  ctx.beginPath(); ctx.arc(0, -146, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.hairBlack;
  ctx.beginPath(); ctx.arc(0, -152, 17, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.arc(-13, -160, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e86a92";
  ctx.beginPath(); ctx.arc(-16, -166, 4, 0, Math.PI * 2); ctx.fill();
  // simple face, looking the way she faces
  ctx.fillStyle = PALETTE.inkBrown;
  ctx.beginPath(); ctx.arc(6, -146, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.inkBrown; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(7, -138, 4, 0.15 * Math.PI, 0.6 * Math.PI); ctx.stroke();
  ctx.restore();
}

/* Pak Darma sits on his stool at (x, y = stool base). He is the memory
   of the game: opts.mood "smile" after the broadcast returns, "think"
   while he is trying to remember where things are. */
function drawPakDarma(ctx, x, y, opts) {
  const mood = (opts && opts.mood) || "calm";
  ctx.save();
  ctx.translate(x, y);
  // shadow and stool
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath(); ctx.ellipse(0, 2, 40, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.woodBenchDark;
  ctx.fillRect(-30, -34, 60, 10);
  ctx.fillRect(-24, -24, 8, 24); ctx.fillRect(16, -24, 8, 24);
  // crossed legs in a plaid sarong
  ctx.fillStyle = PALETTE.darmaSarong;
  ctx.beginPath();
  ctx.moveTo(-26, -78); ctx.lineTo(26, -78); ctx.lineTo(34, -30); ctx.lineTo(-34, -30);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = PALETTE.darmaSarongDark; ctx.lineWidth = 3;
  for (const lx of [-16, 0, 16]) {
    ctx.beginPath(); ctx.moveTo(lx, -76); ctx.lineTo(lx + 4, -32); ctx.stroke();
  }
  for (const ly of [-62, -46]) {
    ctx.beginPath(); ctx.moveTo(-28, ly); ctx.lineTo(28, ly); ctx.stroke();
  }
  // sandalled feet
  ctx.fillStyle = PALETTE.skinDarma;
  ctx.fillRect(-30, -8, 16, 7); ctx.fillRect(14, -8, 16, 7);
  // shirt and arms resting on his knees
  ctx.fillStyle = PALETTE.darmaShirt;
  roundRect(ctx, -24, -128, 48, 54, 9); ctx.fill();
  ctx.strokeStyle = PALETTE.skinDarma; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-22, -118); ctx.lineTo(-30, -76); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(22, -118); ctx.lineTo(30, -76); ctx.stroke();
  // head: grey hair at the sides, black peci on top
  ctx.fillStyle = PALETTE.skinDarma;
  ctx.beginPath(); ctx.arc(0, -148, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#cfc8bb";
  ctx.beginPath(); ctx.arc(-17, -146, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(17, -146, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#14100c";
  roundRect(ctx, -17, -172, 34, 16, 5); ctx.fill();
  // glasses and moustache
  ctx.strokeStyle = "#222"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(-8, -148, 6.5, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(9, -148, 6.5, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-1.5, -148); ctx.lineTo(2.5, -148); ctx.stroke();
  ctx.strokeStyle = "#e8e2d4"; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(1, -134, 7, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
  if (mood === "smile") {
    ctx.strokeStyle = PALETTE.inkBrown; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(1, -136, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  if (mood === "think") {
    // one hand up to his chin while he remembers
    ctx.strokeStyle = PALETTE.skinDarma; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(22, -118); ctx.lineTo(10, -138); ctx.stroke();
  }
  ctx.restore();
}
