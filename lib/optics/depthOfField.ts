import type {
  DepthOfFieldResult,
  SensorFormat,
} from "../../types/photography";

const circleOfConfusion: Record<SensorFormat, number> = {
  "full-frame": 0.03,
  "aps-c": 0.02,
  "micro-four-thirds": 0.015,
  "medium-format": 0.045,
};

export function calculateDepthOfField(
  focalLength: number,
  aperture: number,
  focusDistance: number,
  sensor: SensorFormat
): DepthOfFieldResult {
  if (
    !Number.isFinite(focalLength) ||
    !Number.isFinite(aperture) ||
    !Number.isFinite(focusDistance) ||
    focalLength <= 0 ||
    aperture <= 0 ||
    focusDistance * 1000 <= focalLength
  ) {
    throw new RangeError("Invalid optical parameters");
  }

  const f = focalLength;
  const s = focusDistance * 1000;
  const c = circleOfConfusion[sensor];

  const hyperfocal =
    (f * f) / (aperture * c) + f;

  const near =
    ((hyperfocal - f) * s) /
    (hyperfocal + s - 2 * f);

  const far =
    s >= hyperfocal
      ? Infinity
      : ((hyperfocal - f) * s) /
        (hyperfocal - s);

  return {
    hyperfocalDistance: hyperfocal / 1000,
    nearLimit: near / 1000,
    farLimit: far / 1000,
    totalDepthOfField: (far - near) / 1000,
  };
}

export function isWithinFocus(
  distance: number,
  result: DepthOfFieldResult
): boolean {
  return (
    distance >= result.nearLimit &&
    distance <= result.farLimit
  );
}
