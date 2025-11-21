import {
  pxToInches,
  inchesToPx,
  uid,
  computeCoverScale,
  clampPosition,
  round,
  EXPORT_PRECISION,
} from "../../utils/photoEditorUtils";

describe("PhotoEditor", () => {
  describe("Utility functions", () => {
    it("pxToInches should convert pixels to inches using default scale", () => {
      expect(pxToInches(100)).toBe(10);
    });

    it("inchesToPx should convert inches to pixels using default scale", () => {
      expect(inchesToPx(10)).toBe(100);
    });

    it("pxToInches and inchesToPx should be inverse operations", () => {
      const px = 123;
      const inches = pxToInches(px);
      expect(inchesToPx(inches)).toBe(px);
    });

    it("uid should return a string of length 7", () => {
      const id = uid();
      expect(typeof id).toBe("string");
      expect(id.length).toBe(7);
    });

    it("computeCoverScale should return correct scale", () => {
      expect(computeCoverScale(5, 10, 10, 10)).toBe(2);
      expect(computeCoverScale(10, 5, 10, 10)).toBe(2);
    });

    it("clampPosition should clamp x and y within bounds", () => {
      const pos = clampPosition(-20, -20, 10, 10, 15, 10);
      expect(pos.x).toBe(5); // canvasW - renderedW
      expect(pos.y).toBe(0); // min y is 0
    });

    it("round should round to EXPORT_PRECISION by default", () => {
      expect(round(1.123456)).toBeCloseTo(1.123, EXPORT_PRECISION);
    });

    it("round should round to given precision", () => {
      expect(round(1.98765, 2)).toBeCloseTo(1.99, 2);
    });
  });
});
