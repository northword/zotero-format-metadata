import { describe, expect, it } from "vitest";
import { isArticleNumber } from "./pages";

describe("isArticleNumber", () => {
  it("should treat long numeric values as article numbers", () => {
    expect(isArticleNumber("03121004")).toBe(true);
    expect(isArticleNumber("04026194")).toBe(true);
  });

  it("should treat alphanumeric values as article numbers", () => {
    expect(isArticleNumber("S000123")).toBe(true);
    expect(isArticleNumber("e0111")).toBe(true);
    expect(isArticleNumber("e01")).toBe(true);
  });

  it("should treat dotted alphanumeric values as article numbers", () => {
    expect(isArticleNumber("e25.00174")).toBe(true);
    expect(isArticleNumber("S000123.001")).toBe(true);
  });

  it("should not treat short page numbers as article numbers", () => {
    expect(isArticleNumber("012")).toBe(false);
    expect(isArticleNumber("123")).toBe(false);
    expect(isArticleNumber("1")).toBe(false);
  });

  it("should not treat page ranges as article numbers", () => {
    expect(isArticleNumber("1-13")).toBe(false);
    expect(isArticleNumber("430-441")).toBe(false);
    expect(isArticleNumber("1,13")).toBe(false);
  });

  it("should not treat non-alphanumeric values as article numbers", () => {
    expect(isArticleNumber("abc")).toBe(false);
    expect(isArticleNumber("p.012")).toBe(false);
  });
});
