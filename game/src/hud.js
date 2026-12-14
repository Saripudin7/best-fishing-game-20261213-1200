// hud.js — the side panel: day strip, spot buttons, catch log that shows
// what the day was worth, and the tackle shop.

import { GEAR } from "./gear.js";
import { SPOTS, TIMES } from "./species.js";

const el = (id) => document.getElementById(id);

export class Hud {
  constructor(onSpot, onBuy) {
    this.onSpot = onSpot;
    this.onBuy = onBuy;
    this.bannerTimer = 0;
    document.querySelectorAll(".spot-btn").forEach((btn) => {
      btn.addEventListener("click", () => this.onSpot(Number(btn.dataset.spot)));
    });
    el("tab-log").addEventListener("click", () => this.showPane("log"));
    el("tab-shop").addEventListener("click", () => this.showPane("shop"));
  }

  showPane(which) {
    el("log-pane").hidden = which !== "log";
    el("shop-pane").hidden = which !== "shop";
    el("tab-log").classList.toggle("active", which === "log");
    el("tab-shop").classList.toggle("active", which === "shop");
    this.pane = which;
  }

  toggleShop() {
    this.showPane(this.pane === "shop" ? "log" : "shop");
  }

  setHint(html) { el("hint").innerHTML = html; }

  showBanner(text, seconds = 1.6) {
    const banner = el("banner");
    banner.textContent = text;
    banner.hidden = false;
    clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => { banner.hidden = true; }, seconds * 1000);
  }

  showCatchCard(species, kg, value, isBest) {
    const card = el("catch-card");
    card.innerHTML =
      `<div class="card-kicker">${species.rarity} catch${isBest ? " · best of the day" : ""}</div>` +
      `<div class="card-name">${species.name}</div>` +
      `<div class="card-meta">${kg.toFixed(2)} kg &nbsp;·&nbsp; worth ${value} coins</div>` +
      `<div class="card-flavour">${species.flavour}</div>`;
    card.hidden = false;
  }

  hideCatchCard() { el("catch-card").hidden = true; }

  refresh(state) {
    el("stat-day").textContent = String(state.day);
    el("stat-time").textContent = TIMES[state.timeIndex].name;
    el("stat-casts").textContent = String(Math.max(0, state.castsLeft));
    el("stat-coins").textContent = String(state.coins);
    document.querySelectorAll(".spot-btn").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.spot) === state.spotIndex);
    });
    const caught = state.catchLog;
    const worth = caught.reduce((sum, c) => sum + c.value, 0);
    el("log-count").textContent = `${caught.length} fish`;
    el("log-worth").textContent = `${worth} coins`;
    const best = caught.reduce((a, c) => (!a || c.value > a.value ? c : a), null);
    el("log-best").textContent = best ? `${best.species.name} ${best.kg.toFixed(1)}kg` : "—";
    el("log-empty").hidden = caught.length > 0;
    el("log-list").innerHTML = caught.slice(-8).reverse().map((c) =>
      `<li class="${c.species.rarity === "rare" || c.species.rarity === "legendary" ? "rare" : ""}">` +
      `<span class="fish-name">${c.species.name}</span>` +
      `<span class="fish-meta">${c.kg.toFixed(2)} kg · ${c.value}c · ${SPOTS[c.spot].name}</span></li>`,
    ).join("");
    el("shop-list").innerHTML = GEAR.map((g) => {
      const owned = state.owned.has(g.id);
      const replaced = GEAR.some((o) => o.slot === g.slot && o.tier > g.tier && state.owned.has(o.id));
      const afford = state.coins >= g.price;
      const cls = owned || replaced ? "owned" : afford ? "" : "cannot";
      const price = owned ? "OWNED" : replaced ? "REPLACED" : `${g.price} coins`;
      return `<li><button class="shop-item ${cls}" data-gear="${g.id}">` +
        `<span class="item-head"><span>${g.name}</span><span class="item-price">${price}</span></span>` +
        `<span class="item-desc">${g.desc}</span></button></li>`;
    }).join("");
    el("shop-list").querySelectorAll(".shop-item").forEach((btn) => {
      btn.addEventListener("click", () => this.onBuy(btn.dataset.gear));
    });
  }
}

// Canvas-side meters: cast power, line tension with its danger zone,
// and the hooked fish's remaining strength.
export function drawMeters(ctx, view) {
  const x = 300, y = 34, w = 520;
  ctx.save();
  ctx.font = "bold 17px Georgia, serif";
  if (view.phase === "charging") {
    meterShell(ctx, x, y, w, "CAST POWER — release to throw!");
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, "#7fc46a");
    grad.addColorStop(0.65, "#ffd23e");
    grad.addColorStop(1, "#e05a3a");
    ctx.fillStyle = grad;
    roundRect(ctx, x + 3, y + 24, (w - 6) * view.power, 20, 9);
    ctx.fill();
    // sweet-spot marker: far water, rare fish
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x + w * 0.82, y + 20, 3, 28);
    ctx.fillStyle = "#ffe3ae";
    ctx.font = "14px Georgia, serif";
    ctx.fillText("deep water →", x + w * 0.82 - 34, y + 62);
  }
  if (view.phase === "fighting") {
    meterShell(ctx, x, y, w, view.surging ? "IT SURGES — LET GO!" : "LINE TENSION — hold to reel, ease off on surges");
    ctx.fillStyle = "rgba(224,90,58,0.55)";
    roundRect(ctx, x + w * 0.78, y + 24, w * 0.22 - 3, 20, 9);
    ctx.fill();
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, "#7fc46a");
    grad.addColorStop(0.6, "#ffd23e");
    grad.addColorStop(0.85, "#e05a3a");
    ctx.fillStyle = grad;
    roundRect(ctx, x + 3, y + 24, Math.max(0, (w - 6) * Math.min(1, view.tension)), 20, 9);
    ctx.fill();
    // fish strength
    ctx.fillStyle = "rgba(16,24,38,0.72)";
    roundRect(ctx, x, y + 56, w, 34, 10);
    ctx.fill();
    ctx.fillStyle = "#ffe3ae";
    ctx.font = "bold 15px Georgia, serif";
    ctx.fillText(`${view.fishName} — strength`, x + 12, y + 78);
    ctx.fillStyle = "#5eb2d6";
    roundRect(ctx, x + 250, y + 66, (w - 262) * Math.max(0, view.fishStrength), 14, 7);
    ctx.fill();
  }
  if (view.phase === "waiting" || view.phase === "nibble" || view.phase === "bite") {
    const label = view.phase === "bite" ? "BITE! TAP TO HOOK!"
      : view.phase === "nibble" ? "a nibble… wait for the real dip"
      : "watch the bobber…";
    ctx.fillStyle = view.phase === "bite" ? "rgba(160,44,24,0.88)" : "rgba(16,24,38,0.72)";
    roundRect(ctx, x + 90, y, w - 180, 42, 12);
    ctx.fill();
    ctx.fillStyle = view.phase === "bite" ? "#ffffff" : "#ffe3ae";
    ctx.font = "bold 21px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(label, x + w / 2, y + 28);
    ctx.textAlign = "left";
  }
  ctx.restore();
}

function meterShell(ctx, x, y, w, label) {
  ctx.fillStyle = "rgba(16,24,38,0.78)";
  roundRect(ctx, x - 8, y - 8, w + 16, 62, 12);
  ctx.fill();
  ctx.fillStyle = "#ffe3ae";
  ctx.font = "bold 17px Georgia, serif";
  ctx.fillText(label, x + 4, y + 15);
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  roundRect(ctx, x, y + 22, w, 24, 11);
  ctx.fill();
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
