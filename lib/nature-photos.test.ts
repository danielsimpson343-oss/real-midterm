import { describe, expect, it } from "vitest";
import { unsplashImageUrl, unsplashProfileUrl } from "./hyl-photos";
import { NATURE_PHOTO_KEYS, naturePhoto } from "./nature-photos";

describe("nature photos", () => {
  it("has the home page's waterfall, garden, grove, flowers and herbs, and the About page's valley", () => {
    expect([...NATURE_PHOTO_KEYS].sort()).toEqual(["flowers", "garden", "grove", "herbs", "valley", "waterfall"]);
  });

  it("gives every photo an images.unsplash.com URL, alt text and a photographer credit", () => {
    for (const key of NATURE_PHOTO_KEYS) {
      const photo = naturePhoto(key);
      expect(new URL(photo.src).hostname).toBe("images.unsplash.com");
      expect(photo.alt.length).toBeGreaterThan(10);
      expect(photo.credit.name).toBeTruthy();
      expect(photo.credit.url).toMatch(/^https:\/\/unsplash\.com\/@[\w.]+\?utm_source=/);
    }
  });

  it("crops to 3:2 by default and honours an explicit size", () => {
    const garden = new URL(naturePhoto("garden", 900).src);
    expect([garden.searchParams.get("w"), garden.searchParams.get("h")]).toEqual(["900", "600"]);
    const hero = new URL(naturePhoto("waterfall", 1800, 1100).src);
    expect([hero.searchParams.get("w"), hero.searchParams.get("h")]).toEqual(["1800", "1100"]);
  });

  it("uses no characters that could break out of the hero's CSS url()", () => {
    for (const key of NATURE_PHOTO_KEYS) expect(naturePhoto(key, 1800, 1100).src).not.toMatch(/["'()\\\s]/);
  });
});

describe("Unsplash helpers", () => {
  it("builds a square crop when only a width is given", () => {
    const url = new URL(unsplashImageUrl("123-abc", 400));
    expect(url.pathname).toBe("/photo-123-abc");
    expect([url.searchParams.get("w"), url.searchParams.get("h"), url.searchParams.get("fit")]).toEqual([
      "400",
      "400",
      "crop",
    ]);
  });

  it("tags profile links with the referral Unsplash asks for", () => {
    const url = new URL(unsplashProfileUrl("someone"));
    expect(url.pathname).toBe("/@someone");
    expect(url.searchParams.get("utm_medium")).toBe("referral");
  });
});
