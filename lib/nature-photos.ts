import { unsplashImageUrl, unsplashProfileUrl, type PhotoCredit } from "./hyl-photos";

/**
 * The site's nature photos: on the home page the waterfall behind the hero,
 * then the garden, the grove, wildflowers and herbs; on the About page the
 * mountain valley. Free Unsplash photos, hotlinked
 * and credited like the product photos.
 */

export type NaturePhotoKey = "waterfall" | "garden" | "grove" | "flowers" | "herbs" | "valley";

export type NaturePhoto = { src: string; alt: string; credit: PhotoCredit };

const PHOTOS: Record<NaturePhotoKey, { imageId: string; alt: string; photographer: string; username: string }> = {
  waterfall: {
    imageId: "1667337104810-b846d9293ed4",
    alt: "A wide waterfall pouring over rocks in an autumn forest",
    photographer: "Venti Views",
    username: "ventiviews",
  },
  garden: {
    imageId: "1577957408117-53b656bdb93c",
    alt: "A cottage herb garden with a path between green beds",
    photographer: "Tony Fitzpatrick",
    username: "peoplemattertv",
  },
  grove: {
    imageId: "1679522310775-a712a2064e4d",
    alt: "A grove of trees in purple blossom above green grass",
    photographer: "Matt Vahle",
    username: "mattvahlephoto",
  },
  flowers: {
    imageId: "1777421234414-12780b51185c",
    alt: "A field of red poppies and blue wildflowers",
    photographer: "磊 周",
    username: "dwlly",
  },
  herbs: {
    imageId: "1566792720002-d52fdf3d050a",
    alt: "Dried lavender and herbs laid out on a wooden table",
    photographer: "Anne Nygård",
    username: "polarmermaid",
  },
  valley: {
    imageId: "1784870518748-f99ca1ea74f3",
    alt: "A bison grazing among sagebrush and wildflowers in a wide mountain valley with a winding river",
    photographer: "Fabio Sasso",
    username: "abduzeedo",
  },
};

/** One nature photo at the given size (3:2 unless a height is given). */
export function naturePhoto(key: NaturePhotoKey, width = 900, height = Math.round((width * 2) / 3)): NaturePhoto {
  const p = PHOTOS[key];
  return {
    src: unsplashImageUrl(p.imageId, width, height),
    alt: p.alt,
    credit: { name: p.photographer, url: unsplashProfileUrl(p.username) },
  };
}

export const NATURE_PHOTO_KEYS = Object.keys(PHOTOS) as NaturePhotoKey[];
