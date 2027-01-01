// autocorrect-disable -- preserve exact input strings in test data
import { describe, expect, it } from "vitest";
import { isIndexingLabel } from "./no-field-misuse";

describe("isIndexingLabel", () => {
  it("should match standalone indexing labels", () => {
    expect(isIndexingLabel("SCI")).toBe(true);
    expect(isIndexingLabel("EI")).toBe(true);
    expect(isIndexingLabel("sci")).toBe(true);
  });

  it("should match SCI partition labels", () => {
    expect(isIndexingLabel("SCI一区")).toBe(true);
    expect(isIndexingLabel("SCI 2区")).toBe(true);
    expect(isIndexingLabel("SCI Q1")).toBe(true);
  });

  it("should not match valid series names containing SCI or EI", () => {
    expect(isIndexingLabel("Lecture Notes in Computer Science")).toBe(false);
    expect(isIndexingLabel("Discipline and Practice")).toBe(false);
    expect(isIndexingLabel("Springer Series in Statistics")).toBe(false);
    expect(isIndexingLabel("Science")).toBe(false);
  });
});
