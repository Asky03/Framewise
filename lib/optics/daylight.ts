export type Daylight = {
  elevation: number;
  direction: number;
  clouds: number;
  exposure: number;
};

export const presets = {
  Morning: { elevation: 15, direction: -65, clouds: 10, exposure: 0 },
  Midday: { elevation: 60, direction: 0, clouds: 0, exposure: 0 },
  Dusk: { elevation: 7, direction: 65, clouds: 20, exposure: 0 },
  Overcast: { elevation: 35, direction: -30, clouds: 100, exposure: 0 },
} satisfies Record<string, Daylight>;

export const radians = (angle: number) => angle * Math.PI / 180;
export const height = 1.72;
export function daylight(s: Daylight) {
  const a = radians(s.elevation);
  const direction = radians(s.direction);
  const cover = s.clouds / 100;
  const direct = (1 - cover) ** 1.7;
  const warmth = Math.max(0, (35 - s.elevation) / 30) * direct;
  const ambient = 0.32 + 0.46 * Math.sqrt(Math.sin(a));
  const brightness = (ambient + 0.32 * direct * Math.sin(a)) * 2 ** (s.exposure / 2.2);
  return {
    shadow: height / Math.tan(a),
    direction, cover, direct, warmth, brightness,
    side: Math.sin(direction), front: Math.cos(direction),
  };
}
export function bearing(value: number) {
  return value === 0 ? "Front" : Math.abs(value) + "° " + (value < 0 ? "left" : "right");
}
export const ev = (n: number) => (n > 0 ? "+" : "") + n.toFixed(1) + " EV";
