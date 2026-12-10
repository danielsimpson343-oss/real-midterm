import { describe, expect, it } from "vitest";
import { addToShelfHref, shelfCategoryFor } from "./shop-category";

describe("shelfCategoryFor", () => {
  it("maps the shop's categories", () => {
    expect(shelfCategoryFor("skin-care")).toBe("skin");
    expect(shelfCategoryFor("beauty")).toBe("makeup");
    expect(shelfCategoryFor("fragrances")).toBe("fragrance");
  });

  it("falls back to other", () => {
    expect(shelfCategoryFor("groceries")).toBe("other");
    expect(shelfCategoryFor(undefined)).toBe("other");
  });
});

describe("addToShelfHref", () => {
  it("pre-fills the add form and encodes the name", () => {
    const href = addToShelfHref({ id: 7, title: "Red Lipstick & Gloss", brand: "Chic", category: "beauty" });
    const url = new URL(href, "http://x");
    expect(url.pathname).toBe("/shelf/new");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      productId: "7",
      name: "Red Lipstick & Gloss",
      category: "makeup",
      brand: "Chic",
    });
  });

  it("leaves brand out when the product has none", () => {
    expect(addToShelfHref({ id: 1, title: "Soap" })).not.toContain("brand=");
  });
});
