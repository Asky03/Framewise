export function calculateExposureValue(
  aperture: number,
  shutterSpeed: number,
  iso: number = 100
): number {
  if (
    !Number.isFinite(aperture) ||
    !Number.isFinite(shutterSpeed) ||
    !Number.isFinite(iso) ||
    aperture <= 0 ||
    shutterSpeed <= 0 ||
    iso <= 0
  ) {
    throw new RangeError("Invalid exposure settings");
  }

  return (
    Math.log2((aperture * aperture) / shutterSpeed) -
    Math.log2(iso / 100)
  );
}

export function calculateExposureDifference(
  currentEV: number,
  referenceEV: number
): number {
  return referenceEV - currentEV;
}

export function calculateRelativeBrightness(
  exposureDifference: number
): number {
  return Math.pow(2, exposureDifference);
}
