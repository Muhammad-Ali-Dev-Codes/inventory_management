import { describe, it, expect } from "vitest";
import { sanitizeSearch } from "../sanitize-search";

describe("sanitizeSearch", () => {
  it("passes through plain alphanumeric text", () => {
    expect(sanitizeSearch("hello123")).toBe("hello123");
  });

  it("preserves spaces", () => {
    expect(sanitizeSearch("hello world")).toBe("hello world");
  });

  it("preserves hyphens and underscores", () => {
    expect(sanitizeSearch("my-product_name")).toBe("my-product_name");
  });

  it("strips percent signs", () => {
    expect(sanitizeSearch("100%")).toBe("100");
  });

  it("strips dots", () => {
    expect(sanitizeSearch("file.txt")).toBe("filetxt");
  });

  it("strips parentheses", () => {
    expect(sanitizeSearch("item (qty 5)")).toBe("item qty 5");
  });

  it("strips asterisks", () => {
    expect(sanitizeSearch("*wildcard*")).toBe("wildcard");
  });

  it("strips commas", () => {
    expect(sanitizeSearch("a,b,c")).toBe("abc");
  });

  it("strips multiple special characters in one string", () => {
    expect(sanitizeSearch("test(.%)")).toBe("test");
  });

  it("returns empty string when only special characters", () => {
    expect(sanitizeSearch("%.,()*")).toBe("");
  });

  it("returns empty string for empty input", () => {
    expect(sanitizeSearch("")).toBe("");
  });
});
