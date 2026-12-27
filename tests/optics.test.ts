import { describe, expect, it } from "vitest";

import {
  calculateDepthOfField,
  isWithinFocus,
} from "../lib/optics/depthOfField";

import {
  calculateExposureValue,
  calculateRelativeBrightness,
} from "../lib/optics/exposure";

import {
  calculateFieldOfView,
  calculateEquivalentFocalLength,
} from "../lib/optics/fieldOfView";

describe("Depth of field", () => {
  it("includes the focus distance", () => {
    const result = calculateDepthOfField(
      50, 2.8, 4, "aps-c"
    );

    expect(isWithinFocus(4, result)).toBe(true);
  });

  it("increases depth of field with smaller aperture", () => {
    const wide = calculateDepthOfField(
      50, 2.8, 4, "aps-c"
    );

    const narrow = calculateDepthOfField(
      50, 11, 4, "aps-c"
    );

    expect(narrow.totalDepthOfField)
      .toBeGreaterThan(wide.totalDepthOfField);
  });

  it("supports infinite far focus", () => {
    const result = calculateDepthOfField(
      24, 16, 10, "full-frame"
    );

    expect(result.farLimit).toBe(Infinity);
  });

  it("rejects invalid settings", () => {
    expect(() =>
      calculateDepthOfField(50, 0, 4, "aps-c")
    ).toThrow();
  });
});

describe("Exposure", () => {
  it("calculates EV at ISO 100", () => {
    expect(
      calculateExposureValue(8, 1 / 125, 100)
    ).toBeCloseTo(13, 0);
  });

  it("doubles relative brightness for one stop", () => {
    expect(calculateRelativeBrightness(1)).toBe(2);
  });

  it("rejects invalid shutter speed", () => {
    expect(() =>
      calculateExposureValue(8, 0, 100)
    ).toThrow();
  });
});

describe("Field of view", () => {
  it("calculates full-frame horizontal field of view", () => {
    expect(
      calculateFieldOfView(36, 50)
    ).toBeCloseTo(39.6, 1);
  });

  it("reduces field of view at longer focal lengths", () => {
    expect(
      calculateFieldOfView(36, 100)
    ).toBeLessThan(
      calculateFieldOfView(36, 24)
    );
  });

  it("calculates equivalent focal length", () => {
    expect(
      calculateEquivalentFocalLength(50, 1.5)
    ).toBe(75);
  });
});
