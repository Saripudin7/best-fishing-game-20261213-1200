// main.js — Dusk Pier: the day loop and the fishing itself.
// Cast with a charged throw, read the bobber (nibbles lie, the dip is
// true), then fight the fish on line tension: reel in the calm, give
// line on the surge, land it in the basket and watch the log grow.

import { SPECIES, SPOTS, TIMES, pickSpecies, rollWeight, fishValue } from "./species.js";
import { GEAR, gearStats } from "./gear.js";
import { drawFish, fishLengthPx } from "./fish-art.js";
import { W, H, WATER_Y, drawScene, drawAngler, drawBobber, drawLine, drawRipple } from "./scene.js";
import { Hud, drawMeters, roundRect } from "./hud.js";
import { PondAudio } from "./audio.js";

const canvas = document.getElementById("pond");
const ctx = canvas.getContext("2d");
const audio = new PondAudio();

function mulberry32(seed) {
  return function next() {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const params = new URLSearchParams(location.search);
const demoScene = params.get("scene");
const rng = demoScene ? mulberry32(20261214) : Math.random;

const state = {
  day: 1,
  timeIndex: 0,
  spotIndex: 0,
  castsLeft: 12,
  castsMade: 0,
  coins: 0,
  owned: new Set(),
  catchLog: [],
  totalCaught: 0,
  phase: "idle",
  phaseTime: 0,
  rodAngle: -0.72,
  aimAngle: -0.72,
  power: 0,
  holding: false,
  bobber: { x: 0, y: WATER_Y, dip: 0 },
  flight: null,
  visitor: null, // the fish coming to inspect the bait
  hooked: null, // { species, kg, value, distance, depth, strength, tension }
  nibblesLeft: 0,
  biteWindow: 0,
  surge: { active: false, timer: 2.4, warn: 0 },
  slackTime: 0,
  overTensionTime: 0,
  landedFish: null,
  ripples: [],
  particles: [],
  ambient: [],
  message: "",
};

const hud = new Hud(
  (spot) => setSpot(spot),
  (gearId) => buyGear(gearId),
);

function stats() { return gearStats(state.owned); }

function setSpot(spot) {
  if (state.phase !== "idle" && state.phase !== "dayend") return;
  state.spotIndex = spot;
  seedAmbient();
  hud.setHint(`<b>${SPOTS[spot].name}</b> — ${SPOTS[spot].blurb} Hold <b>SPACE</b> to cast.`);
  hud.refresh(state);
}

function buyGear(gearId) {
  const item = GEAR.find((g) => g.id === gearId);
  if (!item || state.owned.has(gearId)) return;
  if (state.coins < item.price) {
    audio.denied();
    hud.showBanner(`Need ${item.price - state.coins} more coins`, 1.4);
    return;
  }
  state.coins -= item.price;
  state.owned.add(gearId);
  if (gearId === "basket2") state.castsLeft += 4;
  audio.coin();
  hud.showBanner(`${item.name} — yours!`, 1.8);
  hud.refresh(state);
}

function seedAmbient() {
  state.ambient = [];
  const pool = SPECIES.filter((s) => s.spots[state.spotIndex] > 0 && s.times[state.timeIndex] > 0);
  for (let i = 0; i < 7; i++) {
    const species = pool[Math.floor(rng() * pool.length)] || SPECIES[0];
    state.ambient.push({
      species,
      x: 320 + rng() * 560,
      y: WATER_Y + 70 + rng() * 250,
      dir: rng() < 0.5 ? 1 : -1,
      speed: 14 + rng() * 30,
      kg: species.minKg + rng() * (species.maxKg - species.minKg) * 0.5,
      phase: rng() * 10,
    });
  }
}

function addRipple(x, y, big = false) {
  state.ripples.push({ x, y, r: big ? 12 : 6, alpha: 0.85, speed: big ? 90 : 52 });
}

function splash(x, y, count, spread = 1) {
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x, y,
      vx: (rng() - 0.5) * 190 * spread,
      vy: -(60 + rng() * 190) * spread,
      life: 0.55 + rng() * 0.4,
      size: 1.8 + rng() * 3.2,
    });
  }
}

function setPhase(phase) {
  state.phase = phase;
  state.phaseTime = 0;
}

function beginCharge() {
  if (state.phase !== "idle") return;
  if (state.castsLeft <= 0) { endDay(); return; }
  audio.ensure();
  state.power = 0;
  setPhase("charging");
  hud.setHint("Charging… release at the deep-water mark for rarer fish.");
}

function releaseCast() {
  if (state.phase !== "charging") return;
  const reach = stats().castReach;
  const targetX = Math.min(892, 350 + state.power * 430 * reach);
  state.castsLeft -= 1;
  state.castsMade += 1;
  state.flight = {
    t: 0,
    dur: 0.65 + state.power * 0.45,
    fromX: 392, fromY: 150,
    toX: targetX, toY: WATER_Y,
    peak: 130 + state.power * 150,
  };
  state.castReach = Math.min(1, (targetX - 350) / 520);
  audio.castWhoosh(state.power);
  setPhase("flying");
  hud.setHint("Away it goes…");
  hud.refresh(state);
}

function landBobber() {
  state.bobber.x = state.flight.toX;
  state.bobber.y = WATER_Y;
  state.bobber.dip = 0;
  addRipple(state.bobber.x, WATER_Y + 4, true);
  splash(state.bobber.x, WATER_Y, 16, 0.7);
  audio.plip();
  // who lives out there today?
  const species = pickSpecies(rng, state.spotIndex, state.timeIndex, stats().baitTier, state.castReach || 0);
  const kg = rollWeight(rng, species);
  state.visitor = {
    species, kg,
    x: Math.min(900, state.bobber.x + 190 + rng() * 120),
    y: WATER_Y + 150 + SPOTS[state.spotIndex].depth * 130 + rng() * 60,
    dir: -1,
    arriveIn: 1.1 + rng() * 2.2,
  };
  state.nibblesLeft = Math.floor(rng() * 3); // 0..2 lying nibbles
  setPhase("waiting");
  hud.setHint("Watch the bobber. Small dips are lies — hook only the deep dip!");
}

function startNibble() {
  setPhase("nibble");
  state.bobber.dip = 7;
  addRipple(state.bobber.x, WATER_Y + 3);
  audio.nibble();
}

function startBite() {
  setPhase("bite");
  state.biteWindow = 0.95;
  state.bobber.dip = 26;
  addRipple(state.bobber.x, WATER_Y + 4, true);
  splash(state.bobber.x, WATER_Y, 22, 0.9);
  audio.biteSplash();
  hud.showBanner("BITE!", 0.9);
}

function hookAttempt() {
  if (state.phase === "nibble" || state.phase === "waiting") {
    // struck at a lie: the visitor bolts and the bait is gone
    audio.fishEscaped();
    splash(state.bobber.x, WATER_Y, 12, 0.8);
    hud.showBanner("Too soon — it bolted!", 1.7);
    hud.setHint("That was only a nibble. Wait for the bobber to plunge, <i>then</i> tap.");
    state.visitor = null;
    afterCast();
    return;
  }
  if (state.phase !== "bite") return;
  const { species, kg } = state.visitor;
  state.hooked = {
    species, kg,
    value: fishValue(species, kg),
    distance: Math.max(150, state.bobber.x - 252),
    depth: WATER_Y + 120 + SPOTS[state.spotIndex].depth * 150,
    strength: 1,
    tension: 0.3,
    x: state.bobber.x, y: WATER_Y + 90,
  };
  state.visitor = null;
  state.surge = { active: false, timer: 1.6 + rng() * 1.6, warn: 0 };
  state.slackTime = 0;
  state.overTensionTime = 0;
  audio.hookSet();
  hud.showBanner(`Hooked — ${species.name}!`, 1.5);
  hud.setHint("Hold to reel. When it <b>surges</b>, let go or the line snaps. Never let it go slack for long.");
  setPhase("fighting");
}

function loseFish(reason) {
  if (reason === "snap") {
    audio.lineSnap();
    hud.showBanner("The line snapped!", 1.9);
    hud.setHint("Too much tension on the surge. Ease off when it runs — braided line helps too.");
  } else {
    audio.fishEscaped();
    hud.showBanner("It shook the hook…", 1.9);
    hud.setHint("Slack line lets them spit the hook. Keep gentle pressure on.");
  }
  splash(state.hooked ? state.hooked.x : state.bobber.x, WATER_Y, 26, 1.1);
  state.hooked = null;
  afterCast();
}

function landFish() {
  const fish = state.hooked;
  state.hooked = null;
  state.landedFish = { ...fish, t: 0 };
  state.catchLog.push({ species: fish.species, kg: fish.kg, value: fish.value, spot: state.spotIndex });
  state.totalCaught += 1;
  state.coins += fish.value;
  const best = state.catchLog.reduce((a, c) => Math.max(a, c.value), 0);
  const rare = fish.species.rarity === "rare" || fish.species.rarity === "legendary";
  audio.catchChime(rare);
  splash(300, WATER_Y, 34, 1.25);
  hud.showBanner(`Caught! ${fish.species.name} · ${fish.kg.toFixed(2)} kg`, 2.4);
  hud.showCatchCard(fish.species, fish.kg, fish.value, fish.value >= best);
  hud.setHint(`Into the basket — <b>${state.catchLog.length} fish</b> today, worth <b>${state.catchLog.reduce((s, c) => s + c.value, 0)} coins</b>.`);
  setPhase("landed");
  hud.refresh(state);
}

function afterCast() {
  // the light moves on every three casts
  if (state.castsMade > 0 && state.castsMade % 3 === 0) {
    const next = Math.min(TIMES.length - 1, Math.floor(state.castsMade / 3));
    if (next !== state.timeIndex) {
      state.timeIndex = next;
      seedAmbient();
      hud.showBanner(`${TIMES[next].name} settles over the water`, 2);
    }
  }
  if (state.castsLeft <= 0) { endDay(); return; }
  setPhase("idle");
  hud.refresh(state);
}

function endDay() {
  setPhase("dayend");
  hud.hideCatchCard();
  hud.setHint("The light is gone. Press <b>SPACE</b> to sleep and start a new day — gear and coins stay yours.");
  hud.refresh(state);
}

function newDay() {
  state.day += 1;
  state.timeIndex = 0;
  state.castsMade = 0;
  state.castsLeft = stats().castsPerDay;
  state.catchLog = [];
  seedAmbient();
  setPhase("idle");
  hud.showBanner(`Day ${state.day} — morning on the pier`, 2.2);
  hud.setHint("A new day. Pick a spot (1–3), hold <b>SPACE</b> to cast.");
  hud.refresh(state);
}

// ---- per-phase updates -------------------------------------------------

function update(dt, t) {
  state.phaseTime += dt;
  for (const r of state.ripples) { r.r += r.speed * dt; r.alpha -= dt * 0.75; }
  state.ripples = state.ripples.filter((r) => r.alpha > 0);
  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt; p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const a of state.ambient) {
    a.x += a.dir * a.speed * dt;
    a.y += Math.sin(t * 1.4 + a.phase) * 7 * dt;
    if (a.x > 905) a.dir = -1;
    if (a.x < 300) a.dir = 1;
  }
  if (demoScene) return; // staged scenes hold their moment for the camera

  switch (state.phase) {
    case "charging":
      state.power = Math.min(1, state.power + dt / 1.05);
      state.rodAngle = state.aimAngle - state.power * 0.5;
      break;
    case "flying": {
      const f = state.flight;
      f.t += dt / f.dur;
      if (f.t >= 1) landBobber();
      break;
    }
    case "waiting": {
      const v = state.visitor;
      state.bobber.dip *= Math.pow(0.02, dt);
      if (v) {
        const targetX = state.bobber.x + 34;
        const targetY = WATER_Y + 64;
        const k = Math.min(1, dt * (v.arriveIn > 0 ? 0.55 : 2.4));
        v.x += (targetX - v.x) * k;
        v.y += (targetY - v.y) * k;
        v.dir = v.x > state.bobber.x ? -1 : 1;
        v.arriveIn -= dt;
        if (v.arriveIn <= 0 && Math.abs(v.x - targetX) < 46) {
          if (state.nibblesLeft > 0) { state.nibblesLeft -= 1; startNibble(); }
          else startBite();
        }
      }
      break;
    }
    case "nibble":
      state.bobber.dip = 7 * Math.max(0, 1 - state.phaseTime * 2.4);
      if (state.phaseTime > 0.55) {
        state.visitor.arriveIn = 0.7 + rng() * 1.5;
        state.visitor.x += 70;
        setPhase("waiting");
      }
      break;
    case "bite":
      state.biteWindow -= dt;
      state.bobber.dip = 26 + Math.sin(t * 30) * 4;
      if (state.biteWindow <= 0) {
        audio.fishEscaped();
        hud.showBanner("It stole the bait…", 1.7);
        hud.setHint("Too slow that time. The deep dip is your moment — tap fast.");
        state.visitor = null;
        afterCast();
      }
      break;
    case "fighting": updateFight(dt, t); break;
    case "landed":
      state.landedFish.t += dt;
      if (state.phaseTime > 2.7) {
        hud.hideCatchCard();
        state.landedFish = null;
        afterCast();
        if (state.phase === "idle") {
          hud.setHint("Hold <b>SPACE</b> to cast again, or press <b>B</b> for the tackle shop.");
        }
      }
      break;
    default:
      state.rodAngle += (state.aimAngle - state.rodAngle) * Math.min(1, dt * 7);
  }
}

function updateFight(dt, t) {
  const fish = state.hooked;
  const s = stats();
  // surge cycle: calm, a warning shudder, then the run
  state.surge.timer -= dt;
  if (!state.surge.active && state.surge.timer <= 0.45 && state.surge.timer > 0) {
    state.surge.warn = 1;
  }
  if (state.surge.timer <= 0) {
    state.surge.active = !state.surge.active;
    state.surge.warn = 0;
    state.surge.timer = state.surge.active
      ? 0.85 + rng() * 0.8
      : 1.5 + rng() * 1.7 - fish.species.fight * 0.5;
    if (state.surge.active) splash(fish.x, WATER_Y, 14, 0.9);
  }
  const pull = fish.species.fight * (0.55 + fish.kg * 0.09);
  if (state.holding) {
    fish.tension += dt * (0.62 + pull * 0.5 + (state.surge.active ? 0.85 : 0));
    fish.distance -= dt * 88 * s.reelSpeed * (state.surge.active ? 0.25 : 1);
    if (Math.random() < dt * 9) audio.reelClick();
  } else {
    fish.tension -= dt * 1.15;
    fish.distance += dt * (state.surge.active ? 62 * pull + 26 : 9);
  }
  fish.tension = Math.max(0, Math.min(1.35, fish.tension));
  // the sweet zone tires it; slack and over-tension both end the story
  if (fish.tension > 0.32 && fish.tension < 0.85) {
    fish.strength -= dt * (0.1 + fish.tension * 0.13) * s.reelSpeed;
  }
  if (fish.tension < 0.07) state.slackTime += dt; else state.slackTime = 0;
  if (fish.tension > s.tensionLimit) state.overTensionTime += dt; else state.overTensionTime = 0;
  fish.x = 252 + fish.distance;
  fish.y = fish.depth + Math.sin(t * (3 + fish.species.fight * 4)) * 22
    - Math.max(0, 1 - fish.distance / 320) * 130;
  fish.y = Math.min(WATER_Y + 190, Math.max(WATER_Y + 26, fish.y));
  if (Math.random() < dt * 5) addRipple(fish.x, WATER_Y + 3);
  if (state.overTensionTime > 0.45) { loseFish("snap"); return; }
  if (state.slackTime > 2.1 * s.slackGrace) { loseFish("slack"); return; }
  if (fish.distance <= 62 || fish.strength <= 0) landFish();
}

// ---- drawing -----------------------------------------------------------

function draw(t) {
  const time = drawScene(ctx, state.timeIndex, state.spotIndex, t);
  // ambient fish under the surface, dimmer with depth
  for (const a of state.ambient) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    drawFish(ctx, a.species, a.x, a.y, fishLengthPx(a.kg) * 0.82, a.dir, t + a.phase, 0);
    ctx.restore();
  }
  const bend = state.phase === "fighting" ? Math.min(1, state.hooked.tension)
    : state.phase === "charging" ? state.power * 0.55 : 0.06;
  const rodAngle = state.phase === "fighting" ? -0.95 + bend * 0.3 : state.rodAngle;
  const tip = drawAngler(ctx, time, rodAngle, bend, t, state.holding);

  if (state.phase === "flying") {
    const f = state.flight;
    const x = f.fromX + (f.toX - f.fromX) * f.t;
    const y = f.fromY + (f.toY - f.fromY) * f.t - Math.sin(f.t * Math.PI) * f.peak;
    drawLine(ctx, tip, { x, y }, 26 * (1 - f.t), 0);
    drawBobber(ctx, x, y, 0, t);
  }
  if (["waiting", "nibble", "bite"].includes(state.phase)) {
    const v = state.visitor;
    if (v) {
      drawFish(ctx, v.species, v.x, v.y, fishLengthPx(v.kg), v.dir, t, state.phase === "bite" ? 0.7 : 0.15);
      // bait worm dangling under the bobber
      ctx.strokeStyle = "#e08a9a";
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(state.bobber.x, WATER_Y + 8);
      ctx.quadraticCurveTo(state.bobber.x + Math.sin(t * 5) * 5, WATER_Y + 30, state.bobber.x, WATER_Y + 46);
      ctx.stroke();
    }
    drawLine(ctx, tip, { x: state.bobber.x, y: WATER_Y - 14 + state.bobber.dip }, 42, 0);
    drawBobber(ctx, state.bobber.x, WATER_Y, state.bobber.dip, t);
    if (state.phase === "bite") {
      ctx.save();
      ctx.font = "bold 54px Georgia, serif";
      ctx.fillStyle = "#ffd23e";
      ctx.strokeStyle = "#7c2d12";
      ctx.lineWidth = 6;
      const bx = state.bobber.x + 26, by = WATER_Y - 64 + Math.sin(t * 14) * 5;
      ctx.strokeText("!", bx, by);
      ctx.fillText("!", bx, by);
      ctx.restore();
    }
  }
  if (state.phase === "fighting") {
    const fish = state.hooked;
    const dir = fish.x > 300 ? -1 : 1;
    drawFish(ctx, fish.species, fish.x, fish.y, fishLengthPx(fish.kg), dir, t,
      state.surge.active ? 1 : 0.55);
    const mouth = { x: fish.x + dir * fishLengthPx(fish.kg) * 0.48, y: fish.y - 4 };
    drawLine(ctx, tip, mouth, Math.max(2, 46 * (1 - fish.tension)), fish.tension);
    if (state.surge.warn) {
      ctx.save();
      ctx.font = "bold 24px Georgia, serif";
      ctx.fillStyle = "#ffb35e";
      ctx.fillText("it shudders…", fish.x - 62, fish.y - fishLengthPx(fish.kg) * 0.5 - 16);
      ctx.restore();
    }
  }
  if (state.phase === "landed" && state.landedFish) {
    const fish = state.landedFish;
    const k = Math.min(1, fish.t / 0.85);
    const x = 330 + (143 - 330) * k;
    const y = WATER_Y - 30 - Math.sin(k * Math.PI) * 190 + k * 40;
    drawFish(ctx, fish.species, x, y, fishLengthPx(fish.kg), -1, t, 0.9);
    drawLine(ctx, tip, { x: x - fishLengthPx(fish.kg) * 0.48, y }, 8, 0.4);
  }
  // fireflies gather over the reeds once the light goes
  if (state.timeIndex >= 2) {
    ctx.save();
    for (let i = 0; i < 16; i++) {
      const fx = 250 + ((i * 173) % 620) + Math.sin(t * 0.7 + i * 2.3) * 26;
      const fy = WATER_Y - 26 - ((i * 47) % 90) + Math.cos(t * 0.9 + i * 1.7) * 13;
      const pulse = 0.35 + 0.65 * Math.max(0, Math.sin(t * 1.8 + i * 2.9));
      const glow = ctx.createRadialGradient(fx, fy, 0, fx, fy, 13);
      glow.addColorStop(0, `rgba(255,240,160,${0.85 * pulse})`);
      glow.addColorStop(1, "rgba(255,240,160,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(fx, fy, 13, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  for (const r of state.ripples) drawRipple(ctx, r.x, r.y, r.r, Math.max(0, r.alpha));
  ctx.fillStyle = "rgba(235,250,255,0.9)";
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.8));
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // spot + gear readout, top-left over the sky
  ctx.save();
  ctx.fillStyle = "rgba(16,24,38,0.66)";
  roundRect(ctx, 18, 18, 252, 58, 11);
  ctx.fill();
  ctx.fillStyle = "#ffe3ae";
  ctx.font = "bold 20px Georgia, serif";
  ctx.fillText(`${SPOTS[state.spotIndex].name} · ${TIMES[state.timeIndex].name}`, 32, 44);
  ctx.font = "15px Georgia, serif";
  ctx.fillStyle = "#c9d8f0";
  const gearBits = [state.owned.size ? `${state.owned.size} gear upgrades` : "starter rod & line",
    `${state.catchLog.length} in the basket`];
  ctx.fillText(gearBits.join(" · "), 32, 66);
  ctx.restore();

  drawMeters(ctx, {
    phase: state.phase,
    power: state.power,
    tension: state.hooked ? state.hooked.tension / stats().tensionLimit : 0,
    surging: state.surge.active,
    fishName: state.hooked ? state.hooked.species.name : "",
    fishStrength: state.hooked ? state.hooked.strength : 0,
  });

  if (state.phase === "dayend") drawDaySummary();
  if (state.phase === "idle" && state.day === 1 && state.totalCaught === 0 && !demoScene) {
    ctx.save();
    ctx.fillStyle = "rgba(16,24,38,0.72)";
    roundRect(ctx, 330, 120, 520, 96, 14);
    ctx.fill();
    ctx.fillStyle = "#ffe3ae";
    ctx.font = "bold 27px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("Twelve casts before dark.", 590, 158);
    ctx.font = "19px Georgia, serif";
    ctx.fillStyle = "#e8ddc2";
    ctx.fillText("Hold SPACE to charge, release to cast into deep water.", 590, 188);
    ctx.textAlign = "left";
    ctx.restore();
  }
}

function drawDaySummary() {
  const worth = state.catchLog.reduce((s, c) => s + c.value, 0);
  const best = state.catchLog.reduce((a, c) => (!a || c.value > a.value ? c : a), null);
  ctx.save();
  ctx.fillStyle = "rgba(10,16,28,0.62)";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#f6ecd2";
  roundRect(ctx, 270, 168, 470, 330, 18);
  ctx.fill();
  ctx.strokeStyle = "#b98a3e";
  ctx.lineWidth = 3;
  roundRect(ctx, 270, 168, 470, 330, 18);
  ctx.stroke();
  ctx.fillStyle = "#3a2a16";
  ctx.textAlign = "center";
  ctx.font = "bold 38px Georgia, serif";
  ctx.fillText(`Day ${state.day} — what it was worth`, 505, 228);
  ctx.font = "23px Georgia, serif";
  ctx.fillText(`${state.catchLog.length} fish in the basket`, 505, 278);
  ctx.font = "bold 34px Georgia, serif";
  ctx.fillStyle = "#96681f";
  ctx.fillText(`${worth} coins`, 505, 326);
  ctx.font = "20px Georgia, serif";
  ctx.fillStyle = "#3a2a16";
  ctx.fillText(best ? `Best: ${best.species.name}, ${best.kg.toFixed(2)} kg (${best.value} coins)` : "The fish kept their secrets today.", 505, 368);
  ctx.fillText(`Purse: ${state.coins} coins · ${state.totalCaught} fish all-time`, 505, 404);
  ctx.font = "italic 19px Georgia, serif";
  ctx.fillText("Press SPACE to sleep. Tomorrow the water forgets.", 505, 456);
  ctx.textAlign = "left";
  ctx.restore();
}

// ---- input -------------------------------------------------------------

function press() {
  audio.ensure();
  state.holding = true;
  if (state.phase === "idle") beginCharge();
  else if (state.phase === "waiting" || state.phase === "nibble" || state.phase === "bite") hookAttempt();
  else if (state.phase === "dayend") newDay();
}

function release() {
  state.holding = false;
  if (state.phase === "charging") releaseCast();
}

canvas.addEventListener("pointerdown", (e) => { e.preventDefault(); press(); });
window.addEventListener("pointerup", release);
canvas.addEventListener("pointermove", (e) => {
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left) * (W / rect.width);
  if (state.phase === "idle") state.aimAngle = -0.95 + Math.min(1, Math.max(0, (mx - 300) / 560)) * 0.45;
});

window.addEventListener("keydown", (e) => {
  if (e.repeat) return;
  if (e.code === "Space") { e.preventDefault(); press(); }
  else if (e.key >= "1" && e.key <= "3") setSpot(Number(e.key) - 1);
  else if (e.key === "b" || e.key === "B") hud.toggleShop();
  else if (e.key === "m" || e.key === "M") {
    const muted = audio.toggleMute();
    hud.showBanner(muted ? "Sound off" : "Sound on", 1.1);
  } else if (e.key === "r" || e.key === "R") {
    if (state.phase === "idle" || state.phase === "dayend") endDay();
  } else if (e.key === "ArrowLeft") state.aimAngle = Math.max(-1.05, state.aimAngle - 0.09);
  else if (e.key === "ArrowRight") state.aimAngle = Math.min(-0.42, state.aimAngle + 0.09);
});
window.addEventListener("keyup", (e) => {
  if (e.code === "Space") release();
});

// ---- staged scenes for screenshots (real game state, held still) -------

function stageDemo(scene) {
  const byId = (id) => SPECIES.find((s) => s.id === id);
  const seedLog = (entries) => {
    state.catchLog = entries.map(([id, kg, spot]) => {
      const species = byId(id);
      return { species, kg, value: fishValue(species, kg), spot };
    });
    state.totalCaught = state.catchLog.length;
    state.coins = state.catchLog.reduce((s, c) => s + c.value, 0);
  };
  if (scene === "hook") {
    state.timeIndex = 2; state.spotIndex = 2; state.castsLeft = 7; state.castsMade = 5;
    seedLog([["perch", 1.1, 0], ["mackerel", 1.4, 1], ["snapper", 2.2, 2], ["puffer", 1.3, 2], ["koi", 2.4, 0]]);
    const species = byId("sturgeon");
    state.hooked = { species, kg: 9.6, value: fishValue(species, 9.6), distance: 330,
      depth: WATER_Y + 210, strength: 0.58, tension: 0.66, x: 582, y: WATER_Y + 128 };
    state.surge.active = true;
    setPhase("fighting");
    hud.setHint("Hold to reel. When it <b>surges</b>, let go or the line snaps. Never let it go slack for long.");
  } else if (scene === "bite") {
    state.timeIndex = 0; state.spotIndex = 0; state.castsLeft = 10; state.castsMade = 2;
    seedLog([["perch", 0.9, 0], ["minnow", 0.3, 0]]);
    state.bobber.x = 640; state.bobber.dip = 26;
    const species = byId("koi");
    state.visitor = { species, kg: 2.6, x: 686, y: WATER_Y + 66, dir: -1, arriveIn: 0 };
    setPhase("bite");
    hud.setHint("Watch the bobber. Small dips are lies — hook only the deep dip!");
  } else if (scene === "catch") {
    state.timeIndex = 2; state.spotIndex = 1; state.castsLeft = 5; state.castsMade = 7;
    seedLog([["perch", 1.1, 0], ["mackerel", 1.6, 1], ["catfish", 2.8, 1], ["snapper", 3.1, 2], ["eel", 1.9, 1], ["ray", 4.6, 2]]);
    const species = byId("snapper");
    state.landedFish = { species, kg: 3.1, value: fishValue(species, 3.1), t: 0.4 };
    setPhase("landed");
    hud.showCatchCard(species, 3.1, fishValue(species, 3.1), false);
    hud.setHint(`Into the basket — <b>${state.catchLog.length} fish</b> today, worth <b>${state.catchLog.reduce((s, c) => s + c.value, 0)} coins</b>.`);
  } else if (scene === "shop") {
    state.timeIndex = 2; state.spotIndex = 2; state.castsLeft = 4; state.castsMade = 8;
    seedLog([["perch", 1.1, 0], ["mackerel", 1.4, 1], ["snapper", 2.6, 2], ["grouper", 3.8, 2], ["koi", 2.4, 0], ["ray", 4.6, 2]]);
    state.coins += 90;
    state.owned.add("rod2");
    state.owned.add("bait2");
    setPhase("idle");
    hud.showPane("shop");
    hud.setHint("Sell the day, better the gear: farther casts, stronger line, rarer visitors.");
  }
  seedAmbient();
  hud.refresh(state);
}

// ---- boot + loop --------------------------------------------------------

seedAmbient();
if (demoScene) stageDemo(demoScene);
else {
  hud.setHint("Hold <b>SPACE</b> or mouse to charge the cast, release to throw. Aim with mouse or ← →.");
  hud.refresh(state);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt, now / 1000);
  draw(now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
