import { clamp } from "./studio";

export const shutterSteps = [15, 20, 25, 30, 40, 50, 60, 80, 100, 125, 160, 200, 250, 320, 400, 500, 640, 800, 1000, 1250, 1600, 2000];
export const isoSteps = [100, 200, 400, 800, 1600, 3200, 6400];
export type ExposureSettings = { aperture: number; iso: number; speed: number; light: number; pan: boolean };
export const street: ExposureSettings = { aperture: 4, iso: 200, speed: 125, light: 0, pan: false };
export const exposurePresets = {
  "Slow shutter": { ...street, speed: 30, aperture: 8 },
  "Freeze": { ...street, speed: 500, iso: 800 },
  "Pan": { ...street, speed: 30, aperture: 8, pan: true },
};

export function exposure(s: ExposureSettings) {
  const ev = Math.log2((125 / s.speed) * (4 / s.aperture) ** 2 * s.iso / 200) + s.light;
  // Travel across the original 768-pixel frame: 1,500 source pixels per second.
  const travel = 1500 / s.speed;
  const subject = s.pan ? 0 : travel;
  const background = s.pan ? travel : 0;
  const balanced = Math.abs(ev) <= 0.33;
  const frozen = subject <= 3;
  const brightness = clamp(2 ** (ev / 2.2), 0.18, 3);
  return { ev, subject, background, balanced, frozen, brightness, success: balanced && frozen && !s.pan };
}

export function exposureLabel(ev: number) {
  return (ev > 0.025 ? "+" : "") + (Math.abs(ev) < 0.025 ? 0 : ev).toFixed(1) + " EV";
}
