import { daylight, type Daylight } from "./daylight";
import type { Settings } from "./studio";
import { isoSteps, shutterSteps } from "./exposureStudio";

export type Shot = Daylight & {
  scene: "Lake" | "Lens";
  rain: number;
  fog: number;
  speed: number;
  aperture: number;
  iso: number;
  kelvin: number;
  power: number;
  fill: number;
  zoom: number;
  phase: number;
  focus: number;
  sensor: Settings["sensor"];
};
export const speeds = [2, 4, 8, ...shutterSteps];
export const apertures = [2, 2.8, 4, 5.6, 8, 11, 16];
export const sensitivities = isoSteps;
export const base: Shot = {
  scene: "Lake", elevation: 15, direction: -65, clouds: 10, exposure: 0, rain: 0, fog: 0,
  speed: 125, aperture: 4, iso: 200, kelvin: 5200, power: 70, fill: 15, zoom: 35, phase: 0, focus: 4, sensor: "full",
};
export const lens: Shot = { ...base, scene: "Lens", direction: -60, elevation: 30, clouds: 0, zoom: 50, focus: .45 };
export const skies = {
  Morning: { elevation: 15, direction: -65, clouds: 10, rain: 0, fog: 0 },
  Midday: { elevation: 60, direction: 0, clouds: 0, rain: 0, fog: 0 },
  Dusk: { elevation: 7, direction: 65, clouds: 20, rain: 0, fog: 5 },
  Overcast: { elevation: 35, direction: -30, clouds: 100, rain: 0, fog: 0 },
  Mist: { elevation: 18, direction: -50, clouds: 60, rain: 0, fog: 80 },
  Rain: { elevation: 40, direction: 25, clouds: 90, rain: 75, fog: 25 },
};
export const studioLights = {
  Left: { direction: -80, elevation: 15, power: 85, fill: 5 },
  Right: { direction: 80, elevation: 15, power: 85, fill: 5 },
  Overhead: { direction: 0, elevation: 80, power: 90, fill: 5 },
  Soft: { direction: 0, elevation: 42, power: 60, fill: 75 },
};
export const sceneNames = ["Lake", "Lens"] as const;
export const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
export const light = (s: Shot) => s.scene === "Lake"
  ? daylight({ ...s, exposure: 0 }).brightness * (1 - s.rain * .002)
  : .28 + .77 * s.power / 70 + .12 * s.fill / 100;
export const stops = (s: Shot) => Math.log2(125 / s.speed * (4 / s.aperture) ** 2 * s.iso / 200);
export const meter = (s: Shot) => stops(s) + 2.2 * Math.log2(light(s));
export const streak = (s: Shot) => Math.min(160, 3000 / s.speed);
export const short = (s: Shot) => "1/" + s.speed + " s · f/" + s.aperture + " · ISO " + s.iso;
export function balance(s: Shot) {
  // Keep the chosen shutter and aperture. Pick the closest available ISO.
  return sensitivities.reduce((best, iso) =>
    Math.abs(meter({ ...s, iso })) < Math.abs(meter({ ...s, iso: best })) ? iso : best);
}
export function weights(s: Shot) {
  const top = clamp01((s.elevation - 5) / 75);
  const right = clamp01((s.direction + 85) / 170);
  const fill = s.fill / 100;
  return [ (1 - top) * (1 - right), (1 - top) * right, top ].map(n => n * (1 - fill) + fill / 3);
}
export type Readout = { bins: number[]; dark: number; bright: number };
export function develop(data: Uint8ClampedArray, s: Shot, warning: boolean): Readout {
  const gain = 2 ** (meter(s) / 2.2);
  const temp = (s.kelvin - 5200) / 4000;
  const r = gain * (1 + .29 * temp);
  const b = gain * (1 - .30 * temp);
  const bins = Array<number>(64).fill(0);
  let dark = 0, bright = 0;
  const grain = Math.sqrt(s.iso / 100) * 1.12;
  for (let i = 0; i < data.length; i += 4) {
    const noise = (((Math.imul(i + 1, 1597334677) ^ Math.imul(i >>> 9, 3812015801)) >>> 24) / 255 - .5) * grain;
    data[i] = data[i] * r + noise;
    data[i + 1] = data[i + 1] * gain + noise;
    data[i + 2] = data[i + 2] * b + noise;
    const luma = .2126 * data[i] + .7152 * data[i + 1] + .0722 * data[i + 2];
    bins[Math.min(63, Math.floor(luma / 4))]++;
    const black = luma <= 3;
    const white = luma >= 252;
    if (black) dark++;
    if (white) bright++;
    if (warning && (black || white) && ((i / 4 + Math.floor(i / 3072)) % 9 < 4)) {
      data[i] = white ? 255 : 20; data[i + 1] = white ? 85 : 150; data[i + 2] = white ? 55 : 255;
    }
  }
  return { bins, dark: dark * 400 / data.length, bright: bright * 400 / data.length };
}
