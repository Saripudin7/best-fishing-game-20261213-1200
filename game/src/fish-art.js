// fish-art.js — every species drawn from its own body plan on canvas:
// slim, perch, bulky, catfish, puffer, eel, ray, koi, sturgeon, lantern.

function bodyPath(ctx, len, h, shape) {
  ctx.beginPath();
  if (shape === "puffer") {
    ctx.ellipse(0, 0, len * 0.42, h * 0.62, 0, 0, Math.PI * 2);
  } else if (shape === "ray") {
    ctx.moveTo(len * 0.5, 0);
    ctx.quadraticCurveTo(len * 0.1, -h * 0.95, -len * 0.42, -h * 0.18);
    ctx.quadraticCurveTo(-len * 0.2, 0, -len * 0.42, h * 0.18);
    ctx.quadraticCurveTo(len * 0.1, h * 0.95, len * 0.5, 0);
  } else if (shape === "eel") {
    ctx.moveTo(len * 0.5, 0);
    ctx.quadraticCurveTo(len * 0.1, -h * 0.42, -len * 0.5, -h * 0.1);
    ctx.quadraticCurveTo(-len * 0.1, h * 0.3, len * 0.5, h * 0.22);
    ctx.closePath();
  } else {
    const nose = shape === "sturgeon" ? len * 0.56 : len * 0.5;
    const deep = shape === "bulky" || shape === "perch" ? 0.62 : 0.46;
    ctx.moveTo(nose, 0);
    ctx.quadraticCurveTo(len * 0.18, -h * deep, -len * 0.34, -h * 0.16);
    ctx.quadraticCurveTo(-len * 0.42, 0, -len * 0.34, h * 0.16);
    ctx.quadraticCurveTo(len * 0.18, h * deep * 0.92, nose, 0);
  }
}

function tailFin(ctx, len, h, species, wag) {
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  if (species.shape === "ray") {
    ctx.moveTo(-len * 0.38, 0);
    ctx.quadraticCurveTo(-len * 0.75, h * 0.28 + wag, -len * 0.98, h * 0.55 + wag * 1.6);
    ctx.lineWidth = Math.max(2, len * 0.03);
    ctx.strokeStyle = species.fin;
    ctx.stroke();
    return;
  }
  if (species.shape === "eel") {
    ctx.moveTo(-len * 0.46, -h * 0.12);
    ctx.quadraticCurveTo(-len * 0.72, wag, -len * 0.46, h * 0.2);
    ctx.closePath();
    ctx.fill();
    return;
  }
  const spread = species.shape === "koi" ? 0.72 : 0.55;
  ctx.moveTo(-len * 0.34, 0);
  ctx.lineTo(-len * 0.62, -h * spread + wag);
  ctx.quadraticCurveTo(-len * 0.5, wag * 0.4, -len * 0.62, h * spread + wag);
  ctx.closePath();
  ctx.globalAlpha = species.shape === "koi" ? 0.75 : 0.95;
  ctx.fill();
  ctx.globalAlpha = 1;
}

function paintPattern(ctx, len, h, species) {
  ctx.save();
  bodyPath(ctx, len, h, species.shape);
  ctx.clip();
  // pale belly
  ctx.fillStyle = species.belly;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.ellipse(len * 0.05, h * 0.52, len * 0.5, h * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = species.accent;
  ctx.strokeStyle = species.accent;
  const p = species.pattern;
  if (p === "bars") {
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 5; i++) ctx.fillRect(len * (0.28 - i * 0.15), -h * 0.7, len * 0.055, h * 1.4);
  } else if (p === "stripe" || p === "band") {
    ctx.globalAlpha = 0.8;
    ctx.fillRect(-len * 0.5, -h * 0.09, len, h * 0.18);
  } else if (p === "zigzag") {
    ctx.lineWidth = Math.max(2, h * 0.09);
    ctx.beginPath();
    for (let i = 0; i <= 8; i++) {
      const x = len * 0.42 - i * len * 0.11;
      const y = (i % 2 === 0 ? -1 : 1) * h * 0.2;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  } else if (p === "spots" || p === "dots" || p === "stars") {
    const seed = species.id.length * 37;
    for (let i = 0; i < 26; i++) {
      const x = -len * 0.36 + ((i * 53 + seed) % 100) / 100 * len * 0.8;
      const y = -h * 0.42 + ((i * 31 + seed) % 100) / 100 * h * 0.8;
      ctx.globalAlpha = 0.5 + (i % 3) * 0.16;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1.6, h * (p === "dots" ? 0.05 : 0.075)), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (p === "patches") {
    const blobs = [[0.24, -0.18, 0.2], [-0.02, 0.16, 0.16], [-0.26, -0.12, 0.13], [0.4, 0.14, 0.1]];
    for (const [bx, by, br] of blobs) {
      ctx.beginPath();
      ctx.ellipse(len * bx, h * by, len * br, h * br * 1.15, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (p === "plates") {
    ctx.globalAlpha = 0.75;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(len * (0.34 - i * 0.13), -h * 0.34);
      ctx.lineTo(len * (0.4 - i * 0.13), -h * 0.05);
      ctx.lineTo(len * (0.28 - i * 0.13), -h * 0.05);
      ctx.closePath();
      ctx.fill();
    }
  } else if (p === "scale") {
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = 1.6;
    for (let r = 0; r < 3; r++) {
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(len * (0.3 - i * 0.13), -h * 0.22 + r * h * 0.24, h * 0.16, 0.2, Math.PI - 0.2);
        ctx.stroke();
      }
    }
  } else if (p === "glow") {
    for (let i = 0; i < 7; i++) {
      const x = len * (0.3 - i * 0.12);
      const g = ctx.createRadialGradient(x, h * 0.18, 0, x, h * 0.18, h * 0.3);
      g.addColorStop(0, "rgba(255,233,138,0.95)");
      g.addColorStop(1, "rgba(255,233,138,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, h * 0.18, h * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// Draw one fish centred at (x, y), head toward dir (+1 right, -1 left).
// t is seconds for tail wag; struggle 0..1 makes the wag frantic.
export function drawFish(ctx, species, x, y, len, dir, t, struggle = 0) {
  const h = len * (species.shape === "puffer" ? 0.72 : species.shape === "ray" ? 0.62
    : species.shape === "eel" ? 0.3 : species.shape === "bulky" ? 0.52 : 0.42);
  const wag = Math.sin(t * (5 + struggle * 13) + x * 0.02) * h * (0.14 + struggle * 0.3);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate(Math.sin(t * 2.2 + y * 0.01) * 0.05 - struggle * 0.12);
  tailFin(ctx, len, h, species, wag);
  // dorsal + pectoral fins
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.16, -h * 0.42);
  ctx.quadraticCurveTo(-len * 0.05, -h * 0.85, -len * 0.24, -h * 0.36);
  ctx.quadraticCurveTo(-len * 0.02, -h * 0.3, len * 0.16, -h * 0.42);
  ctx.fill();
  bodyPath(ctx, len, h, species.shape);
  const grad = ctx.createLinearGradient(0, -h * 0.6, 0, h * 0.6);
  grad.addColorStop(0, species.body);
  grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.fill();
  paintPattern(ctx, len, h, species);
  ctx.beginPath();
  ctx.ellipse(len * 0.1, h * 0.3, len * 0.13, h * 0.2, -0.7 + wag * 0.01, 0, Math.PI * 2);
  ctx.fillStyle = species.fin;
  ctx.globalAlpha = 0.85;
  ctx.fill();
  ctx.globalAlpha = 1;
  // gill curve, eye, mouth
  ctx.strokeStyle = "rgba(20,30,40,0.35)";
  ctx.lineWidth = Math.max(1.4, len * 0.016);
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, h * 0.34, -1.1, 1.1);
  ctx.stroke();
  const eyeX = len * 0.38, eyeY = -h * 0.14, eyeR = Math.max(2.4, len * 0.038);
  ctx.fillStyle = "#fdfdf8";
  ctx.beginPath(); ctx.arc(eyeX, eyeY, eyeR * 1.25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#14202c";
  ctx.beginPath(); ctx.arc(eyeX + eyeR * 0.3, eyeY, eyeR * 0.72, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(eyeX + eyeR * 0.55, eyeY - eyeR * 0.3, eyeR * 0.26, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(20,30,40,0.55)";
  ctx.beginPath();
  ctx.arc(len * 0.47, h * 0.1, len * 0.045, 0.4, 2.4);
  ctx.stroke();
  if (species.shape === "catfish") {
    ctx.lineWidth = Math.max(1.6, len * 0.02);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.46, h * 0.08);
      ctx.quadraticCurveTo(len * 0.66, h * (0.08 + s * 0.3), len * 0.6, h * (0.1 + s * 0.55));
      ctx.stroke();
    }
  }
  if (species.shape === "lantern") {
    // the lamp on its stalk, lit
    ctx.strokeStyle = species.fin;
    ctx.lineWidth = Math.max(2, len * 0.03);
    ctx.beginPath();
    ctx.moveTo(len * 0.3, -h * 0.4);
    ctx.quadraticCurveTo(len * 0.52, -h * 0.95, len * 0.62, -h * 0.72);
    ctx.stroke();
    const lamp = ctx.createRadialGradient(len * 0.62, -h * 0.72, 0, len * 0.62, -h * 0.72, len * 0.34);
    lamp.addColorStop(0, "rgba(255,244,170,0.95)");
    lamp.addColorStop(0.35, "rgba(255,220,110,0.45)");
    lamp.addColorStop(1, "rgba(255,220,110,0)");
    ctx.fillStyle = lamp;
    ctx.beginPath(); ctx.arc(len * 0.62, -h * 0.72, len * 0.34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff3b0";
    ctx.beginPath(); ctx.arc(len * 0.62, -h * 0.72, len * 0.055, 0, Math.PI * 2); ctx.fill();
  }
  if (species.shape === "puffer") {
    ctx.strokeStyle = species.accent;
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * len * 0.4, Math.sin(a) * h * 0.58);
      ctx.lineTo(Math.cos(a) * len * 0.47, Math.sin(a) * h * 0.7);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function fishLengthPx(kg) {
  return 46 + Math.sqrt(kg) * 44;
}
