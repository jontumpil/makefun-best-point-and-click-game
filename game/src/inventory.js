"use strict";
/* inventory.js — the strip along the bottom of the screen and the two
   things Sari can carry: the brass cabinet key and the spare vacuum
   tube. Items are drawn, not pictured from files, so the strip looks
   like part of the painting. */

const ITEM_DEFS = {
  key: { name: "Kunci Lemari", draw: drawKeyIcon },
  tube: { name: "Tabung Radio", draw: drawTubeIcon },
};

function drawKeyIcon(ctx, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.5);
  ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(-10, -6, 8, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(16, 14); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(10, 8); ctx.lineTo(16, 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14, 12); ctx.lineTo(20, 8); ctx.stroke();
  ctx.restore();
}

function drawTubeIcon(ctx, cx, cy) {
  ctx.save();
  ctx.translate(cx - 13, cy - 26);
  drawVacuumTube(ctx, 13, 0, 1);
  ctx.restore();
}

/* The strip: a dark wooden bar, one slot per carried thing, the
   selected item lifted with a brass frame. Clicking a slot selects
   the item; clicking it again puts it down. */
function drawInventoryStrip(ctx, S) {
  ctx.fillStyle = PALETTE.stripBg;
  ctx.fillRect(0, SCENE_H, GAME_W, STRIP_H);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(0, SCENE_H, GAME_W, 3);
  ctx.fillStyle = "#caa06a";
  ctx.font = "15px Georgia, serif"; ctx.textAlign = "left";
  ctx.fillText("Bawaan Sari:", 18, SCENE_H + 40);
  S.inventory.forEach((id, i) => {
    const x = 128 + i * 74, y = SCENE_H + 7;
    ctx.fillStyle = PALETTE.stripSlot;
    roundRect(ctx, x, y, 58, 50, 8); ctx.fill();
    if (S.selectedItem === id) {
      ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 3;
      roundRect(ctx, x, y, 58, 50, 8); ctx.stroke();
    }
    ITEM_DEFS[id].draw(ctx, x + 29, SCENE_H + 32);
  });
  if (S.selectedItem) {
    ctx.fillStyle = "#e8cf9f";
    ctx.font = "italic 15px Georgia, serif"; ctx.textAlign = "right";
    ctx.fillText("Dipakai: " + ITEM_DEFS[S.selectedItem].name + " — klik benda tujuannya", GAME_W - 18, SCENE_H + 40);
  } else if (S.inventory.length === 0) {
    ctx.fillStyle = "rgba(232,207,159,0.6)";
    ctx.font = "italic 15px Georgia, serif"; ctx.textAlign = "right";
    ctx.fillText("Klik benda-benda di bengkel untuk melihat, mengambil, dan memakai", GAME_W - 18, SCENE_H + 40);
  }
}

function inventorySlotAt(S, mx, my) {
  if (my < SCENE_H + 7 || my > SCENE_H + 57) return null;
  for (let i = 0; i < S.inventory.length; i++) {
    const x = 128 + i * 74;
    if (mx >= x && mx <= x + 58) return S.inventory[i];
  }
  return null;
}

function addToInventory(S, id) {
  if (!S.inventory.includes(id)) S.inventory.push(id);
}

function removeFromInventory(S, id) {
  S.inventory = S.inventory.filter((x) => x !== id);
  if (S.selectedItem === id) S.selectedItem = null;
}
