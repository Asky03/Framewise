export const stops = [1.4, 1.6, 1.8, 2, 2.2, 2.5, 2.8, 3.2, 3.5, 4, 4.5, 5, 5.6, 6.3, 7.1, 8, 9, 10, 11, 13, 14, 16, 18, 20, 22];
export const focalLengths = [18, 20, 24, 28, 35, 40, 45, 50, 55, 60, 70, 85, 100, 120, 135, 150, 180, 200];
export const formats = {
  aps: { label: "Sony α6700 · APS-C", width: 23.3, coc: 0.02 },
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
export const cabin = 12;
export const initial: Settings = {
  sensor: "aps", aperture: 2.8, focal: 35, focus: 4, subject: 4, height: 1.4, angle: 0,
};
export const presets = {
  Portrait: initial,
  Landscape: { ...initial, aperture: 11, focal: 18, focus: 5, subject: 7 },
  Street: { ...initial, aperture: 5.6, focal: 24, focus: 3, subject: 3 },
  Detail: { ...initial, aperture: 2, focal: 85, focus: 2.5, subject: 2.5 },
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
