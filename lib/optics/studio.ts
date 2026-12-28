export const stops = [1.4, 1.6, 1.8, 2, 2.2, 2.5, 2.8, 3.2, 3.5, 4, 4.5, 5, 5.6, 6.3, 7.1, 8, 9, 10, 11, 13, 14, 16, 18, 20, 22];
export const focalLengths = [18, 20, 24, 28, 35, 40, 45, 50, 55, 60, 70, 85, 100, 120, 135, 150, 180, 200];
export const formats = {
  aps: { label: "Sony α6700 · APS-C", width: 23.3, coc: 0.02 },
  canon: { label: "Canon EOS R50 · APS-C", width: 22.3, coc: 0.019 },
  nikon: { label: "Nikon Z6 II · Full frame", width: 35.9, coc: 0.03 },
  full: { label: "Full frame", width: 36, coc: 0.03 },
  micro: { label: "Micro Four Thirds", width: 17.3, coc: 0.015 },
};
export type Settings = {
  sensor: keyof typeof formats;
  aperture: number;
  focal: number;
  focus: number;
  subject: number;
  height: number;
  angle: number;
};
export const scenes = {
  Portrait: { subject: "Hiker", back: "Cabin", distance: 12, image: "valley", focal: 35, x: 43, y: 41, bx: 89, by: 65,
    task: "Save a frame at f/2.8. Change only the aperture to f/11. Look at the cabin roof." },
  Landscape: { subject: "Meadow", back: "Cabin", distance: 12, image: "valley", focal: 18, x: 34, y: 86, bx: 89, by: 65,
    task: "Focus on the meadow at f/2.8, then try f/11. Watch the sharp range reach the cabin." },
  Street: { subject: "Rider", back: "Wall", distance: 8, image: "cyclist", focal: 24, x: 28, y: 57, bx: 67, by: 38,
    task: "Focus on the rider, then on the wall. Try f/2.8 to make the difference easier to see." },
  Detail: { subject: "Glass", back: "Barrel", distance: 2.6, image: "prime", focal: 85, x: 44, y: 52, bx: 68, by: 28,
    task: "Focus on the front glass. Compare the barrel at f/1.8 and f/11, then move focus to the barrel itself." },
} as const;
export type SceneName = keyof typeof scenes;
export const cabin = scenes.Portrait.distance;
export const initial: Settings = {
  sensor: "aps", aperture: 2.8, focal: 35, focus: 4, subject: 4, height: 1.4, angle: 0,
};
export const presets = {
  Portrait: initial,
  Landscape: { ...initial, aperture: 11, focal: 18, focus: 3, subject: 3 },
  Street: { ...initial, aperture: 5.6, focal: 24, focus: 3, subject: 3 },
  Detail: { ...initial, aperture: 1.8, focal: 85, focus: 2, subject: 2 },
};
export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
export const metres = (value: number) => Number.isFinite(value) ? value.toFixed(2) + " m" : "∞";

export function optics(s: Settings) {
  const { width, coc } = formats[s.sensor];
  const f = s.focal;
  const d = s.focus * 1000;
  const h = f * f / (s.aperture * coc);
  const near = (h * d) / (h + d - f) / 1000;
  const far = d >= h + f ? Infinity : (h * d) / (h - d + f) / 1000;
  const sharp = (z: number) => z >= near && z <= far;
  const blur = (z: number) => f * f * Math.abs(1 - s.focus / z) / (s.aperture * (d - f));
  const fov = 2 * Math.atan(width / (2 * f)) * 180 / Math.PI;
  return { near, far, sharp, blur, fov, width, hyperfocal: (h + f) / 1000 };
}
