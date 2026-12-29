import { focalLengths, stops, type Settings } from "./studio";

// Optical examples, not a mount compatibility or product catalogue.
export const lenses = {
  free: { title: "Free settings", low: 18, high: 200, wide: 1.4, tip: "Explore the full range without lens limits." },
  wide: { title: "18–35 mm f/2.8", low: 18, high: 35, wide: 2.8, tip: "Wide zoom. Include the landscape around your subject." },
  normal: { title: "24–70 mm f/2.8", low: 24, high: 70, wide: 2.8, tip: "Standard zoom. Compare a street scene at 24 and 70 mm." },
  prime: { title: "50 mm f/1.8", low: 50, high: 50, wide: 1.8, tip: "Prime lens. The focal length is fixed. Change your distance to reframe." },
  portrait: { title: "85 mm f/1.8", low: 85, high: 85, wide: 1.8, tip: "Portrait prime. Try a wide aperture to soften the background." },
  tele: { title: "70–200 mm f/2.8", low: 70, high: 200, wide: 2.8, tip: "Telephoto zoom. A longer focal length narrows the view, not the distance to your subject." },
} as const;
export type Lens = keyof typeof lenses;

export function limitsFor(key: Lens) {
  const { low, high, wide } = lenses[key];
  return { focal: focalLengths.filter(n => n >= low && n <= high), aperture: stops.filter(n => n >= wide) };
}
export function fitLens(s: Settings, key: Lens): Settings {
  const { low, high, wide } = lenses[key];
  return { ...s, focal: Math.min(high, Math.max(low, s.focal)), aperture: Math.max(wide, s.aperture) };
}
