import { describe, expect, it } from "vitest";
import { addLine, itemCount, parseStoredCart, removeLine, setQuantity } from "./cart";

describe("cart helpers", () => {
  it("adds a new product as its own line", () => {
    expect(addLine([], "shea-lip-balm")).toEqual([{ slug: "shea-lip-balm", quantity: 1 }]);
  });

  it("adds to the existing line for a product already in the cart", () => {
    const cart = addLine(addLine([], "shea-lip-balm"), "shea-lip-balm", 2);
    expect(cart).toEqual([{ slug: "shea-lip-balm", quantity: 3 }]);
  });

  it("never goes over 20 of one product", () => {
    expect(addLine([{ slug: "a", quantity: 19 }], "a", 5)).toEqual([{ slug: "a", quantity: 20 }]);
    expect(setQuantity([{ slug: "a", quantity: 1 }], "a", 50)).toEqual([{ slug: "a", quantity: 20 }]);
  });

  it("removes a line when its quantity is set to 0", () => {
    const cart = [
      { slug: "a", quantity: 2 },
      { slug: "b", quantity: 1 },
    ];
    expect(setQuantity(cart, "a", 0)).toEqual([{ slug: "b", quantity: 1 }]);
    expect(removeLine(cart, "b")).toEqual([{ slug: "a", quantity: 2 }]);
  });

  it("counts items across lines", () => {
    expect(itemCount([])).toBe(0);
    expect(
      itemCount([
        { slug: "a", quantity: 2 },
        { slug: "b", quantity: 3 },
      ]),
    ).toBe(5);
  });
});

describe("parseStoredCart", () => {
  it("reads a saved cart", () => {
    expect(parseStoredCart('[{"slug":"a","quantity":2}]')).toEqual([{ slug: "a", quantity: 2 }]);
  });

  it("treats missing, broken or tampered storage as an empty or cleaned cart", () => {
    expect(parseStoredCart(null)).toEqual([]);
    expect(parseStoredCart("not json")).toEqual([]);
    expect(parseStoredCart('{"slug":"a"}')).toEqual([]);
    expect(parseStoredCart('[{"slug":"a","quantity":-3},{"slug":5,"quantity":1},{"slug":"b","quantity":1.5}]')).toEqual(
      [],
    );
    expect(parseStoredCart('[{"slug":"a","quantity":500}]')).toEqual([{ slug: "a", quantity: 20 }]);
  });
});
