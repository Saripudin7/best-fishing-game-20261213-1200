// scene.js — painting the place: sky and sun for the hour, hills, the pier
// and angler, the water's skin and the lit world underneath it.

import { TIMES } from "./species.js";

export const W = 920;
export const H = 720;
export const WATER_Y = 336;
export const PIER_X = 218;
export const PIER_Y = 300;
export const ANGLER = { x: 196, y: PIER_Y };

function lerp(a, b, t) { return a + (b - a) * t; }

function drawSky(ctx, time, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, time.sky[0]);
  grad.addColorStop(0.55, time.sky[1]);
  grad.addColorStop(1, time.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, WATER_Y + 2);
  // sun or moon with a soft halo
  const [sx, sy] = time.sun;
  const halo = ctx.createRadialGradient(sx, sy, 4, sx, sy, 150);
  halo.addColorStop(0, time.id === "night" ? "rgba(220,232,255,0.5)" : "rgba(255,214,140,0.75)");
  halo.addColorStop(1, "rgba(255,214,140,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(sx - 160, sy - 160, 320, 320);
  ctx.fillStyle = time.sunColor;
  ctx.beginPath();
  ctx.arc(sx, sy, time.id === "night" ? 30 : 40, 0, Math.PI * 2);
  ctx.fill();
  if (time.id === "night") {
    ctx.fillStyle = time.sky[0];
    ctx.beginPath();
    ctx.arc(sx + 14, sy - 8, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (let i = 0; i < 70; i++) {
      const x = (i * 137 + 41) % W;
      const y = (i * 61 + 17) % 230;
      const tw = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7);
      ctx.globalAlpha = 0.35 + tw * 0.6;
      ctx.fillRect(x, y, 2.2, 2.2);
    }
    ctx.globalAlpha = 1;
  }
  // drifting clouds
  ctx.fillStyle = time.id === "night" ? "rgba(40,58,92,0.75)" : "rgba(255,250,238,0.78)";
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 260 + t * (4 + i)) % (W + 260)) - 130;
    const cy = 52 + i * 34;
    const s = 0.8 + (i % 3) * 0.35;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74 * s, 17 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 42 * s, cy + 6, 46 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 48 * s, cy + 5, 52 * s, 14 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // birds at first and last light
  if (time.id === "morning" || time.id === "dusk") {
    ctx.strokeStyle = "rgba(40,36,60,0.75)";
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 4; i++) {
      const bx = 420 + i * 64 + Math.sin(t * 0.4 + i) * 12;
      const by = 92 + (i % 2) * 26 + Math.cos(t * 0.7 + i * 2) * 5;
      const flap = Math.sin(t * 6 + i * 1.9) * 6;
      ctx.beginPath();
      ctx.moveTo(bx - 13, by + flap);
      ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
      ctx.stroke();
    }
  }
}

function drawHills(ctx, time) {
  const layers = [
    { base: WATER_Y - 66, amp: 74, color: time.id === "night" ? "#22355a" : "#7d94b4", seed: 3 },
    { base: WATER_Y - 30, amp: 52, color: time.id === "night" ? "#182a49" : "#55708f", seed: 11 },
    { base: WATER_Y - 6, amp: 30, color: time.id === "night" ? "#101f3a" : "#3c5a78", seed: 23 },
  ];
  for (const layer of layers) {
    ctx.fillStyle = layer.color;
    ctx.beginPath();
    ctx.moveTo(0, WATER_Y + 2);
    for (let x = 0; x <= W; x += 23) {
      const y = layer.base
        - Math.abs(Math.sin(x * 0.006 + layer.seed)) * layer.amp
        - Math.sin(x * 0.021 + layer.seed * 2) * 9;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, WATER_Y + 2);
    ctx.closePath();
    ctx.fill();
  }
}

function drawUnderwater(ctx, time, spotIndex, t) {
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, H);
  grad.addColorStop(0, time.water[0]);
  grad.addColorStop(1, time.water[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // god rays slanting from the sun side
  ctx.save();
  ctx.globalAlpha = time.id === "night" ? 0.06 : 0.14;
  ctx.fillStyle = "#fff3cf";
  for (let i = 0; i < 5; i++) {
    const x = 330 + i * 128 + Math.sin(t * 0.35 + i * 1.4) * 16;
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y);
    ctx.lineTo(x + 44, WATER_Y);
    ctx.lineTo(x + 130, H);
    ctx.lineTo(x + 30, H);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  // sandy floor with dunes
  ctx.fillStyle = time.id === "night" ? "#2c3d4a" : "#8a7a56";
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 29) {
    ctx.lineTo(x, H - 26 - Math.sin(x * 0.012 + spotIndex * 2) * 13 - (x > 620 ? (x - 620) * 0.05 : 0));
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
  // rocks: reef spot gets a proper reef, the mouth a gravel bar
  const rocks = spotIndex === 2
    ? [[640, 668, 120, 66], [770, 684, 150, 84], [520, 692, 92, 44], [866, 640, 90, 70]]
    : spotIndex === 1
      ? [[560, 696, 130, 34], [760, 700, 110, 28]]
      : [[300, 700, 90, 24], [820, 702, 120, 22]];
  for (const [x, y, w, h] of rocks) {
    ctx.fillStyle = time.id === "night" ? "#33424f" : "#5d6a72";
    ctx.beginPath();
    ctx.ellipse(x, y, w / 2, h / 2, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.13)";
    ctx.beginPath();
    ctx.ellipse(x - w * 0.14, y - h * 0.3, w * 0.28, h * 0.18, -0.3, 0, Math.PI * 2);
    ctx.fill();
    if (spotIndex === 2) {
      // branching coral fingers on the reef rocks
      ctx.strokeStyle = "#e2795b";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      for (let i = 0; i < 4; i++) {
        const cx = x - w * 0.3 + i * w * 0.2;
        const top = y - h * 0.34;
        ctx.beginPath();
        ctx.moveTo(cx, top);
        ctx.quadraticCurveTo(cx - 3, top - 16, cx - 9, top - 27);
        ctx.moveTo(cx, top);
        ctx.quadraticCurveTo(cx + 2, top - 19, cx + 1, top - 34);
        ctx.moveTo(cx, top);
        ctx.quadraticCurveTo(cx + 7, top - 13, cx + 12, top - 23);
        ctx.stroke();
        ctx.fillStyle = "#f2a65e";
        for (const [tx, ty] of [[-9, -27], [1, -34], [12, -23]]) {
          ctx.beginPath();
          ctx.arc(cx + tx, top + ty, 3.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.lineCap = "butt";
    }
  }
  // swaying weed beds
  ctx.lineWidth = 4;
  for (let i = 0; i < 26; i++) {
    const x = 250 + ((i * 173 + spotIndex * 97) % 650);
    const tall = 44 + ((i * 41) % 66);
    const sway = Math.sin(t * 1.3 + i * 1.1) * 9;
    ctx.strokeStyle = i % 3 === 0 ? "rgba(72,160,110,0.8)" : "rgba(38,120,92,0.8)";
    ctx.beginPath();
    ctx.moveTo(x, H - 18);
    ctx.quadraticCurveTo(x + sway * 0.4, H - 18 - tall * 0.55, x + sway, H - 18 - tall);
    ctx.stroke();
  }
  // rising bubbles
  ctx.fillStyle = "rgba(230,248,255,0.5)";
  for (let i = 0; i < 18; i++) {
    const x = 280 + ((i * 211) % 610) + Math.sin(t * 2 + i) * 4;
    const y = H - 30 - ((t * (16 + (i % 5) * 6) + i * 67) % 330);
    ctx.beginPath();
    ctx.arc(x, y, 1.6 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWaterSkin(ctx, time, t) {
  // sun glitter path
  const [sx] = time.sun;
  ctx.save();
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 6 + i * 7.4;
    const spread = 26 + i * 3.4;
    const x = sx + Math.sin(i * 12.9898) * spread + Math.sin(t * 1.7 + i) * 7;
    const w = 12 + (i % 5) * 7;
    ctx.globalAlpha = Math.max(0, 0.5 - i * 0.009) * (0.55 + time.glow * 0.6);
    ctx.fillStyle = time.id === "night" ? "#cfe0ff" : "#ffd98f";
    ctx.fillRect(x - w / 2, y, w, 2.6);
  }
  ctx.restore();
  // surface line with travelling wavelets
  ctx.strokeStyle = "rgba(240,252,255,0.85)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 8) {
    const y = WATER_Y + Math.sin(x * 0.045 + t * 2.4) * 2.2 + Math.sin(x * 0.013 - t * 1.3) * 1.6;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = "rgba(220,244,255,0.35)";
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    ctx.beginPath();
    for (let x = 240; x <= W; x += 14) {
      const y = WATER_Y + 16 + row * 17 + Math.sin(x * 0.03 + t * (1.6 + row * 0.3) + row * 2) * 2;
      if (x === 240) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

function drawPier(ctx, time) {
  const dark = time.id === "night" ? "#2a2118" : "#5a4230";
  const light = time.id === "night" ? "#3d2f20" : "#7d5c3e";
  // posts into the water
  ctx.fillStyle = dark;
  for (const x of [36, 108, 182, 238]) ctx.fillRect(x, PIER_Y + 6, 13, 128);
  // deck planks
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? light : dark;
    ctx.fillRect(8 + i * 29, PIER_Y - 6, 27, 13);
  }
  ctx.fillStyle = dark;
  ctx.fillRect(4, PIER_Y + 6, 262, 7);
  // lantern post, lit at dusk and night
  ctx.fillRect(52, PIER_Y - 96, 7, 92);
  ctx.fillRect(52, PIER_Y - 96, 34, 6);
  const lit = time.id === "dusk" || time.id === "night";
  if (lit) {
    const glow = ctx.createRadialGradient(84, PIER_Y - 74, 2, 84, PIER_Y - 74, 74);
    glow.addColorStop(0, "rgba(255,196,96,0.75)");
    glow.addColorStop(1, "rgba(255,196,96,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(4, PIER_Y - 152, 160, 160);
  }
  ctx.fillStyle = lit ? "#ffca7a" : "#b9c4c9";
  ctx.fillRect(75, PIER_Y - 87, 18, 24);
  ctx.strokeStyle = "#2c2114";
  ctx.lineWidth = 2.4;
  ctx.strokeRect(75, PIER_Y - 87, 18, 24);
  ctx.beginPath();
  ctx.moveTo(84, PIER_Y - 87);
  ctx.lineTo(84, PIER_Y - 63);
  ctx.stroke();
  // basket waiting for the catch
  ctx.fillStyle = "#9a7434";
  ctx.beginPath();
  ctx.moveTo(118, PIER_Y - 6);
  ctx.lineTo(126, PIER_Y - 34);
  ctx.lineTo(160, PIER_Y - 34);
  ctx.lineTo(168, PIER_Y - 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#6e5222";
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(121 + i * 2, PIER_Y - 13 - i * 8);
    ctx.lineTo(165 - i * 2, PIER_Y - 13 - i * 8);
    ctx.stroke();
  }
  // reeds at the pier foot
  ctx.strokeStyle = time.id === "night" ? "#1e4034" : "#3d7a52";
  ctx.lineWidth = 3.4;
  for (let i = 0; i < 9; i++) {
    const x = 252 + i * 9;
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y + 26);
    ctx.quadraticCurveTo(x + 4, WATER_Y - 22, x + (i % 3 - 1) * 12, WATER_Y - 52 - (i % 4) * 9);
    ctx.stroke();
  }
}

// The angler: hat, coat, seated on the pier edge, rod bending with tension.
// Returns the rod tip position so the line can be drawn from it.
export function drawAngler(ctx, time, rodAngle, bend, t, holding) {
  const x = ANGLER.x, y = ANGLER.y;
  const coat = time.id === "night" ? "#31435f" : "#b3543e";
  const skin = "#e0aa7e";
  ctx.save();
  // legs dangling off the pier
  ctx.strokeStyle = "#37455c";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  const swing = Math.sin(t * 1.6) * 5;
  ctx.beginPath(); ctx.moveTo(x + 4, y - 26); ctx.lineTo(x + 22, y - 8); ctx.lineTo(x + 24 + swing, y + 30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 6, y - 26); ctx.lineTo(x + 8, y - 6); ctx.lineTo(x + 6 - swing, y + 28); ctx.stroke();
  // boots
  ctx.fillStyle = "#2c2114";
  ctx.fillRect(x + 16 + swing, y + 28, 20, 8);
  ctx.fillRect(x - 2 - swing, y + 26, 20, 8);
  // torso leaning into the rod
  const lean = bend * 0.16 + (holding ? 0.05 : 0);
  ctx.translate(x, y - 26);
  ctx.rotate(lean);
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-15, 4);
  ctx.quadraticCurveTo(-17, -44, -6, -58);
  ctx.lineTo(13, -56);
  ctx.quadraticCurveTo(19, -30, 15, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.fillRect(-3, -56, 5, 58);
  // head + wide hat
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(4, -70, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#8a6d35";
  ctx.beginPath(); ctx.ellipse(4, -79, 25, 6, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(2, -85, 13, 9, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#5e4a20";
  ctx.fillRect(-11, -83, 26, 4);
  // arms to the rod grip
  const gripX = 34, gripY = -38;
  ctx.strokeStyle = coat;
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(10, -48); ctx.lineTo(gripX - 6, gripY + 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -40); ctx.lineTo(gripX + 12, gripY - 4); ctx.stroke();
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(gripX - 4, gripY + 5, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(gripX + 13, gripY - 5, 6, 0, Math.PI * 2); ctx.fill();
  // rod: a bending quadratic from grip to tip
  const rodLen = 196;
  const tipX = gripX + Math.cos(rodAngle) * rodLen;
  const tipY = gripY + Math.sin(rodAngle) * rodLen + bend * 46;
  const midX = gripX + Math.cos(rodAngle) * rodLen * 0.55;
  const midY = gripY + Math.sin(rodAngle) * rodLen * 0.55 + bend * 12;
  ctx.strokeStyle = "#4a3520";
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(gripX - Math.cos(rodAngle) * 22, gripY - Math.sin(rodAngle) * 22);
  ctx.quadraticCurveTo(midX, midY, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = "#7d5c3e";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(gripX, gripY);
  ctx.quadraticCurveTo(midX, midY, tipX, tipY);
  ctx.stroke();
  // reel
  ctx.fillStyle = "#c8cdd4";
  ctx.beginPath(); ctx.arc(gripX + 4, gripY + 13, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#5a6470";
  ctx.beginPath(); ctx.arc(gripX + 4, gripY + 13, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // tip in world space (undo the lean approximately for the line anchor)
  const cos = Math.cos(lean), sin = Math.sin(lean);
  const localX = 34 + Math.cos(rodAngle) * 196;
  const localY = -38 + Math.sin(rodAngle) * 196 + bend * 46;
  return {
    x: x + localX * cos - (localY + 26) * sin,
    y: y - 26 + localX * sin + (localY + 26) * cos,
  };
}

export function drawScene(ctx, timeIndex, spotIndex, t) {
  const time = TIMES[timeIndex];
  drawSky(ctx, time, t);
  drawHills(ctx, time);
  drawUnderwater(ctx, time, spotIndex, t);
  drawWaterSkin(ctx, time, t);
  drawPier(ctx, time);
  return time;
}

export function drawRipple(ctx, x, y, radius, alpha) {
  ctx.save();
  ctx.strokeStyle = `rgba(235,250,255,${alpha})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y, radius, radius * 0.3, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawBobber(ctx, x, y, dip, t) {
  const bobY = y + Math.sin(t * 2.6 + x * 0.05) * 2.4 + dip;
  ctx.save();
  ctx.translate(x, bobY);
  ctx.rotate(Math.sin(t * 2.2) * 0.14 + dip * 0.02);
  ctx.fillStyle = "#d94f30";
  ctx.beginPath(); ctx.arc(0, 0, 9, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fdf6e8";
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = "rgba(30,40,50,0.4)";
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "#8a6d35";
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, -20); ctx.stroke();
  ctx.fillStyle = "#ffd23e";
  ctx.beginPath(); ctx.arc(0, -22, 4.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  return bobY;
}

export function drawLine(ctx, from, to, sag, tension) {
  ctx.save();
  ctx.strokeStyle = tension > 0.78 ? "rgba(255,120,90,0.95)" : "rgba(245,248,250,0.88)";
  ctx.lineWidth = tension > 0.5 ? 2.2 : 1.6;
  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2 + sag;
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.quadraticCurveTo(midX, midY, to.x, to.y);
  ctx.stroke();
  ctx.restore();
}

export { lerp };
