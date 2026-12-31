import { streak, type Shot } from "../../lib/optics/field";

type Context = CanvasRenderingContext2D;
const fraction = (x: number) => x - Math.floor(x);
const random = (n: number) => fraction(Math.sin(92.7 * n + 1.8) * 17023.8);

export function mist(ctx: Context, shot: Shot) {
  if (!shot.fog) return;
  const fog = shot.fog / 100;
  ctx.save();
  const veil = ctx.createLinearGradient(0, 0, 0, 512);
  veil.addColorStop(0, "rgba(173,196,210," + fog * .4 + ")");
  veil.addColorStop(.30, "rgba(206,218,222," + fog * .76 + ")");
  veil.addColorStop(.58, "rgba(216,225,228," + fog * .87 + ")");
  veil.addColorStop(.76, "rgba(219,227,222," + fog * .45 + ")");
  veil.addColorStop(1, "rgba(214,220,219," + fog * .07 + ")");
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, 768, 512);
  ctx.scale(1, .22);
  for (let i = 0; i < 16; i++) {
    const x = (random(i) * 1100 + shot.phase * 15) % 1100 - 166;
    const y = (200 + random(i + 44) * 180) / .22;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 220);
    g.addColorStop(0, "rgba(241,247,249," + fog * .24 + ")");
    g.addColorStop(1, "rgba(241,247,249,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - 220, y - 220, 440, 440);
  }
  ctx.restore();
}

export function rain(ctx: Context, shot: Shot) {
  if (!shot.rain) return;
  const amount = shot.rain / 100;
  const distance = streak(shot);
  ctx.save();
  ctx.strokeStyle = "#edf5ff";
  ctx.lineCap = "round";
  for (let group = 0; group < 3; group++) {
    const scale = .45 + .32 * group;
    ctx.globalAlpha = (.15 + group * .045) * Math.min(1, Math.sqrt(distance / 6));
    ctx.lineWidth = scale * 1.35;
    ctx.beginPath();
    for (let i = 0; i < Math.round(210 * amount); i++) {
      const n = group * 230 + i;
      const length = distance * scale * (.75 + random(n + 1200) * .5);
      const x = fraction(random(n + 50) + shot.phase * .13 * scale) * 850 - 40;
      const y = fraction(random(n + 410) + shot.phase * 1.3 * scale) * 700 - 170;
      ctx.moveTo(x, y);
      ctx.lineTo(x + length * .18, y + length);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = .32 * amount;
  ctx.lineWidth = .8;
  ctx.beginPath();
  for (let i = 0; i < 60; i++) {
    const x = random(i + 900) * 610;
    const y = 335 + random(i + 760) * (42 + 60 * (1 - x / 610));
    const r = 1 + 9 * fraction(random(i + 120) + shot.phase * .8);
    ctx.moveTo(x + r, y);
    ctx.ellipse(x, y, r, r * .25, 0, 0, 2 * Math.PI);
  }
  ctx.stroke();
  ctx.restore();
}
