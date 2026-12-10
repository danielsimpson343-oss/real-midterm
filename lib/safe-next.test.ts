import { describe, expect, it } from "vitest";
import { safeNext } from "./safe-next";

describe("safeNext", () => {
  it("keeps a path on this site", () => {
    expect(safeNext("/shelf/3")).toBe("/shelf/3");
    expect(safeNext("/shelf/new?productId=5")).toBe("/shelf/new?productId=5");
  });

  it("falls back when there's nothing to go back to", () => {
    expect(safeNext(null)).toBe("/shelf");
    expect(safeNext(undefined)).toBe("/shelf");
    expect(safeNext("")).toBe("/shelf");
  });

  it("refuses other sites", () => {
    expect(safeNext("https://evil.example")).toBe("/shelf");
    expect(safeNext("//evil.example")).toBe("/shelf");
    expect(safeNext("/\\evil.example")).toBe("/shelf");
    expect(safeNext("javascript:alert(1)")).toBe("/shelf");
  });

  it("doesn't loop back to the sign-in or sign-up page", () => {
    expect(safeNext("/sign-in")).toBe("/shelf");
    expect(safeNext("/sign-up?next=/shelf")).toBe("/shelf");
  });
});
