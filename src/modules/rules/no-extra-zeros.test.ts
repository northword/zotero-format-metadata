import { describe, expect, it } from "vitest";
import {
  removeLeadingZeros,
  removeLeadingZerosFromPages,
} from "./no-extra-zeros";

describe("removeLeadingZeros", () => {
  it("should remove leading zeros from simple numbers", () => {
    expect(removeLeadingZeros("0012")).toBe("12");
    expect(removeLeadingZeros("0005")).toBe("5");
  });

  it("should not change numbers without leading zeros", () => {
    expect(removeLeadingZeros("123")).toBe("123");
    expect(removeLeadingZeros("9")).toBe("9");
  });

  it("should handle page ranges", () => {
    expect(removeLeadingZeros("0-20")).toBe("1-20");
    expect(removeLeadingZeros("0012-0020")).toBe("12-20");
    expect(removeLeadingZeros("0005-0010")).toBe("5-10");
    expect(removeLeadingZeros("0005,0010")).toBe("5,10");
  });

  it("should handle mixed text and numbers", () => {
    expect(removeLeadingZeros("Vol. 0012")).toBe("Vol. 12");
    expect(removeLeadingZeros("p.0007")).toBe("p.7");
  });

  it("should not treat an inner zero as a leading zero in page ranges", () => {
    expect(removeLeadingZeros("430-441")).toBe("430-441");
    expect(removeLeadingZeros("50-80")).toBe("50-80");
  });
});

describe("removeLeadingZerosFromPages", () => {
  it("should preserve article numbers with leading zeros", () => {
    expect(removeLeadingZerosFromPages("03121004")).toBe("03121004");
    expect(removeLeadingZerosFromPages("04026194")).toBe("04026194");
  });

  it("should preserve alphanumeric article numbers", () => {
    expect(removeLeadingZerosFromPages("S000123")).toBe("S000123");
    expect(removeLeadingZerosFromPages("e0111")).toBe("e0111");
  });

  it("should preserve dotted article numbers", () => {
    expect(removeLeadingZerosFromPages("e25.00174")).toBe("e25.00174");
  });

  it("should remove leading zeros from short page numbers", () => {
    expect(removeLeadingZerosFromPages("012")).toBe("12");
    expect(removeLeadingZerosFromPages("001")).toBe("1");
  });

  it("should remove leading zeros from page ranges", () => {
    expect(removeLeadingZerosFromPages("0-20")).toBe("1-20");
    expect(removeLeadingZerosFromPages("0012-0020")).toBe("12-20");
    expect(removeLeadingZerosFromPages("430-441")).toBe("430-441");
    expect(removeLeadingZerosFromPages("50-80")).toBe("50-80");
  });
});
