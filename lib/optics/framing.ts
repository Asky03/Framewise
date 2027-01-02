import { formats, type Settings } from "./studio";

export type Frame = { sensor: Settings["sensor"]; focal: number; distance: number };
export function project({ sensor, focal, distance }: Frame) {
  const width = formats[sensor].width;
  const equivalent = focal * 36 / width;
  // A rectilinear lens, 3:2 preview, 1.72 m subject and a distant reference plane.
  const angle = 2 * Math.atan(width / (2 * focal)) * 180 / Math.PI;
  const person = 100 * 1.72 * focal / (distance * width * (2 / 3));
  const background = equivalent / 18 * 1005 / (1000 + distance);
  return { angle, equivalent, person, background };
}
export function matchedDistance(focal: number) {
  return 5 * focal / 35;
}
