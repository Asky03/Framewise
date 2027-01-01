import { daylight } from "../../lib/optics/daylight";
import { develop, weights, type Shot } from "../../lib/optics/field";
import { fieldFocus, framing } from "../../lib/optics/fieldFocus";
import { rain, mist } from "./weather";

const W = 768;
const H = 512;
const feet = 455;
const personHeight = 236;
const personWidth = 158;
const center = 346;
const left = center - personWidth / 2;
const top = feet - personHeight;

type Context = CanvasRenderingContext2D;
function surface(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas is not supported.");
  return ctx;
}

function load(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Cannot load " + url));
    img.src = url;
  });
}

const byte = (n: number) => Math.min(255, Math.max(0, n));
const sq = (x: number) => x * x;
function glow(ctx: Context, x: number, y: number, radius: number, color: string, opacity: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, "transparent");
  ctx.globalAlpha = opacity;
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
  ctx.globalAlpha = 1;
}

async function lake(valley: string, hiker: string) {
  const [land, model] = await Promise.all([load(valley), load(hiker)]);
  const person = surface(personWidth, personHeight);
  person.drawImage(model, 0, 0, personWidth, personHeight);
  const source = person.getImageData(0, 0, personWidth, personHeight);
  const shaded = person.createImageData(personWidth, personHeight);
  const silhouette = surface(personWidth, personHeight);
  silhouette.drawImage(person.canvas, 0, 0);
  silhouette.globalCompositeOperation = "source-in";
  silhouette.fillStyle = "#181718";
  silhouette.fillRect(0, 0, personWidth, personHeight);
  const scene = surface(W, H);
  const shadow = surface(W, H);

  // Approximate local surface directions for the face, shoulders and jacket.
  // These are hand-shaped masks for this specific photograph, not a depth scan.
  const normals = new Float32Array(personWidth * personHeight);
  for (let i = 0; i < normals.length; i++) {
    const x = (i % personWidth) / personWidth;
    const y = Math.floor(i / personWidth) / personHeight;
    const radius = y < .16 ? .115 : y < .49 ? .24 : .18;
    normals[i] = Math.max(-1, Math.min(1, (x - .48) / radius));
  }

  return (settings: Shot) => {
    const { nearBlur, farBlur } = fieldFocus(settings);
    const sun = daylight(settings);
    const { side, front, cover, direct, warmth } = sun;
    scene.clearRect(0, 0, W, H);
    scene.save();
    // Extend the image past the crop to avoid a dark border from the blur.
    const bleed = Math.ceil(farBlur * 3);
    scene.filter = farBlur > .25 ? "blur(" + farBlur + "px)" : "none";
    scene.drawImage(land, -bleed, -bleed, W + 2 * bleed, H + 2 * bleed);
    scene.restore();
    scene.save();
    const sky = scene.createLinearGradient(0, 0, 0, 325);
    sky.addColorStop(0, "rgba(178,190,203," + cover * .76 + ")");
    sky.addColorStop(.55, "rgba(208,214,218," + cover * .35 + ")");
    sky.addColorStop(1, "rgba(170,180,190,0)");
    scene.fillStyle = sky;
    scene.fillRect(0, 0, W, 325);
    const location = W * (.5 + side * .48);
    scene.globalCompositeOperation = "screen";
    glow(scene, location, 105 - settings.elevation * 2.5, 330, "#ffb769", warmth * .55);
    glow(scene, location, 100, 230, "#fff3d1", direct * .16);
    scene.restore();

    // A reflected light path across the water, with a deterministic ripple pattern.
    // The foreground shoreline limits it to the visible lake.
    scene.save();
    scene.beginPath();
    scene.moveTo(0, 334);
    scene.lineTo(630, 334);
    scene.lineTo(630, 377);
    scene.lineTo(440, 388);
    scene.lineTo(225, 417);
    scene.lineTo(0, 443);
    scene.closePath();
    scene.clip();
    scene.globalCompositeOperation = "screen";
    const highlight = Math.min(609, Math.max(30, location));
    glow(scene, highlight, 377, 105, "#ffc88d", direct * .23);
    scene.fillStyle = warmth > .45 ? "#ffdc9d" : "#fef7e7";
    for (let n = 0; n < 275; n++) {
      const y = 335 + (n * 37 % 108);
      const x = highlight + (Math.sin(n * 24.8) + Math.sin(n * 11.6)) * (13 + (y - 330) * .31);
      scene.globalAlpha = direct * (.11 + .56 * sq(Math.sin(n * 18)));
      scene.fillRect(x, y, 1 + 8 * sq(Math.cos(n * 23)), 1);
    }
    scene.restore();

    // A projected silhouette on the meadow. Foreshorten the part receding
    // away from the camera, but keep the physical length for the readout.
    const metres = sun.shadow;
    const horizontal = -side * metres * 65 / (1 + metres * front * .12);
    const away = (front * metres * 23 + Math.abs(side) * metres * 3) / (1 + metres * front * .2);
    shadow.clearRect(0, 0, W, H);
    shadow.save();
    shadow.transform(1, 0, -horizontal / personHeight, away / personHeight, left + horizontal, feet - away);
    shadow.drawImage(silhouette.canvas, 0, 0, personWidth, personHeight);
    shadow.restore();
    scene.save();
    scene.beginPath();
    scene.moveTo(0, 442);
    scene.lineTo(225, 416);
    scene.lineTo(440, 388);
    scene.lineTo(630, 377);
    scene.lineTo(W, 377);
    scene.lineTo(W, H);
    scene.lineTo(0, H);
    scene.closePath();
    scene.clip();
    scene.filter = "blur(" + (1.9 + cover * 9) + "px)";
    scene.globalAlpha = .6 * direct;
    scene.drawImage(shadow.canvas, 0, 0);
    scene.restore();
    scene.save();
    scene.scale(1, .28);
    glow(scene, center - 12, feet / .28, 25, "#130f09", .69);
    glow(scene, center + 11, feet / .28, 26, "#130f09", .68);
    scene.restore();

    mist(scene, settings);
    const original = source.data;
    const out = shaded.data;
    const lift = Math.cos(settings.elevation * Math.PI / 180);
    for (let i = 0; i < normals.length; i++) {
      const p = i * 4;
      const alpha = original[p + 3];
      if (!alpha) continue;
      const nx = normals[i];
      const nz = Math.sqrt(1 - nx * nx);
      const light = Math.max(0, (nx * side + nz * front) * lift);
      const rim = Math.max(0, nx * side) ** 4;
      // Reduce the original left-side highlight before adding the new one.
      const base = 1 - .29 * Math.max(-nx, 0) ** 3;
      const gain = base * (1 - direct * .28 + direct * (.4 * light + .25 * rim));
      const edge = direct * rim * 42;
      out[p] = byte(original[p] * gain * (1 + .13 * warmth) + edge);
      out[p + 1] = byte(original[p + 1] * gain + edge * .84);
      out[p + 2] = byte(original[p + 2] * gain * (1 - .15 * warmth) + edge * .56);
      out[p + 3] = alpha;
    }
    person.putImageData(shaded, 0, 0);
    scene.save();
    scene.filter = nearBlur > .25 ? "blur(" + nearBlur + "px)" : "none";
    scene.drawImage(person.canvas, left, top, personWidth, personHeight);
    scene.restore();

    rain(scene, settings);
    return scene.canvas;
  };
}

async function product() {
  const lights = await Promise.all(["left", "right", "top"].map(name => load("/field/" + name + ".webp")));
  const studio = surface(W, H);
  const result = surface(W, H);
  const layer = surface(W, H);
  const mask = layer.createLinearGradient(0, 0, 0, H);
  mask.addColorStop(.38, "rgba(0,0,0,0)");
  mask.addColorStop(.58, "rgba(0,0,0,1)");
  return (s: Shot) => {
    // A weighted blend of offline light passes. Keep the camera stationary.
    const mix = weights(s);
    studio.clearRect(0, 0, W, H);
    studio.save();
    studio.globalCompositeOperation = "lighter";
    lights.forEach((image, index) => {
      studio.globalAlpha = mix[index];
      studio.drawImage(image, 0, 0);
    });
    studio.restore();
    // Blend optical blur across the front element and barrel of the fixed render.
    const { nearBlur, farBlur } = fieldFocus(s);
    result.clearRect(0, 0, W, H);
    result.save();
    result.filter = "blur(" + nearBlur + "px)";
    result.drawImage(studio.canvas, 0, 0);
    result.restore();
    layer.clearRect(0, 0, W, H);
    layer.save();
    layer.filter = "blur(" + farBlur + "px)";
    layer.drawImage(studio.canvas, 0, 0);
    layer.filter = "none";
    layer.globalCompositeOperation = "destination-in";
    layer.fillStyle = mask;
    layer.fillRect(0, 0, W, H);
    layer.restore();
    result.drawImage(layer.canvas, 0, 0);
    return result.canvas;
  };
}

export async function makePainter(scene: Shot["scene"], valley: string, hiker: string) {
  const draw = scene === "Lake" ? await lake(valley, hiker) : await product();
  const frame = surface(W, H);
  return (canvas: HTMLCanvasElement, settings: Shot, warning: boolean) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    const source = draw(settings);
    const { width, height, x, y } = framing(settings);
    frame.clearRect(0, 0, W, H);
    frame.fillStyle = "#111";
    frame.fillRect(0, 0, W, H);
    frame.save();
    if (scene === "Lake") frame.filter = "saturate(" + (1 - settings.clouds * .0038) + ")";
    frame.drawImage(source, x, y, width, height, 0, 0, W, H);
    frame.restore();
    const pixels = frame.getImageData(0, 0, W, H);
    const result = develop(pixels.data, settings, warning);
    ctx.putImageData(pixels, 0, 0);
    return result;
  };
}
