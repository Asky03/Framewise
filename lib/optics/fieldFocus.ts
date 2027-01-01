import { formats, optics, type Settings } from "./studio";
import type { Shot } from "./field";

export const sensors: Settings["sensor"][] = ["full", "aps", "canon", "nikon", "micro"];
export const targets = {
  Lake: { near: { name: "Hiker", distance: 4, x: 346, y: 254 }, far: { name: "Cabin", distance: 12, x: 682, y: 335 } },
  Lens: { near: { name: "Glass", distance: .45, x: 384, y: 129 }, far: { name: "Barrel", distance: .54, x: 384, y: 326 } },
};
export const focusSteps = {
  Lake: Array.from({ length: 111 }, (_, i) => (i + 10) / 10),
  Lens: Array.from({ length: 31 }, (_, i) => (i + 35) / 100),
};
export const focusText = (s: Shot) => s.focus.toFixed(s.scene === "Lake" ? 1 : 2) + " m";
export function framing(s: Shot) {
  const lake = s.scene === "Lake";
  const scale = s.zoom / (lake ? 35 : 50);
  const width = 768 / scale, height = 512 / scale;
  const x = (768 - width) * (lake ? .45 : .5);
  const y = (512 - height) * (lake ? .58 : .5);
  return { x, y, width, height, scale };
}
export function fieldFocus(s: Shot) {
  const { near, far } = targets[s.scene];
  // Same full-frame-equivalent framing on every body. Change physical focal
  // length with sensor width to isolate the effect on depth of field.
  const focal = s.zoom * formats[s.sensor].width / 36;
  const model = optics({ sensor: s.sensor, aperture: s.aperture, focal, focus: s.focus,
    subject: near.distance, angle: 0, height: 1.4 });
  const blur = (distance: number) => Math.min(12, model.blur(distance) * 768 / model.width * .42);
  return {
    focal, range: model, near, far,
    nearSharp: model.sharp(near.distance), farSharp: model.sharp(far.distance),
    nearBlur: blur(near.distance), farBlur: blur(far.distance),
  };
}
export function focusAt(s: Shot, t: number) {
  const { near, far } = targets[s.scene];
  const goal = s.focus < (near.distance + far.distance) / 2 ? far.distance : near.distance;
  const eased = t * t * (3 - 2 * t);
  const distance = 1 / ((1 - eased) / s.focus + eased / goal);
  const unit = s.scene === "Lake" ? 10 : 100;
  return Math.round(distance * unit) / unit;
}
