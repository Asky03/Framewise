export function calculateFieldOfView(
  sensorDimension: number,
  focalLength: number
): number {
  if (
    !Number.isFinite(sensorDimension) ||
    !Number.isFinite(focalLength) ||
    sensorDimension <= 0 ||
    focalLength <= 0
  ) {
    throw new RangeError("Invalid field of view parameters");
  }

  return (
    2 *
    Math.atan(sensorDimension / (2 * focalLength)) *
    (180 / Math.PI)
  );
}

export function calculateEquivalentFocalLength(
  focalLength: number,
  cropFactor: number
): number {
  return focalLength * cropFactor;
}
