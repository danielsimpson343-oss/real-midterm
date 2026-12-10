import { describe, expect, it } from "vitest";
import { getShopSections } from "./shop";

const product = (id: number) => ({ id, title: `P${id}`, price: 1, thumbnail: "t.png" });

function fakeFetch(byCategory: Record<string, ReturnType<typeof product>[] | "fail">) {
  const calls: string[] = [];
  const fetchFn = async (url: string) => {
    calls.push(url);
    const slug = url.split("/").pop()!;
    const data = byCategory[slug];
    if (data === "fail" || data === undefined) return new Response("oops", { status: 500 });
    return Response.json({ products: data });
  };
  return { fetchFn, calls };
}

describe("getShopSections", () => {
  it("loads skin care, makeup and fragrances in that order", async () => {
    const { fetchFn, calls } = fakeFetch({
      "skin-care": [product(1)],
      beauty: [product(2), product(3)],
      fragrances: [product(4)],
    });
    const sections = await getShopSections(fetchFn);
    expect(sections.map((s) => [s.label, s.products.length])).toEqual([
      ["Skin care", 1],
      ["Makeup", 2],
      ["Fragrances", 1],
    ]);
    expect(calls).toHaveLength(3);
  });

  it("still shows the other sections when one category fails", async () => {
    const { fetchFn } = fakeFetch({ "skin-care": "fail", beauty: [product(2)], fragrances: [product(4)] });
    const sections = await getShopSections(fetchFn);
    expect(sections.map((s) => s.slug)).toEqual(["beauty", "fragrances"]);
  });

  it("leaves out an empty category", async () => {
    const { fetchFn } = fakeFetch({ "skin-care": [], beauty: [product(2)], fragrances: [] });
    expect((await getShopSections(fetchFn)).map((s) => s.slug)).toEqual(["beauty"]);
  });

  it("throws only when every category fails", async () => {
    const { fetchFn } = fakeFetch({ "skin-care": "fail", beauty: "fail", fragrances: "fail" });
    await expect(getShopSections(fetchFn)).rejects.toThrow("Failed to fetch products");
  });
});
