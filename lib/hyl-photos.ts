/**
 * Stock photos for HYL's own products, keyed by product slug. All are free
 * photos from Unsplash (Unsplash License), hotlinked from images.unsplash.com
 * as Unsplash asks, with the photographer credited on the product page.
 */

export type PhotoCredit = { name: string; url: string };

type HylPhoto = {
  /** The id in the images.unsplash.com/photo-<id> URL. */
  imageId: string;
  photographer: string;
  /** Unsplash username, without the @. */
  username: string;
};

const UTM = "utm_source=hyl_skin_hair&utm_medium=referral";

/** A cropped images.unsplash.com URL for a photo id. */
export function unsplashImageUrl(imageId: string, width: number, height = width): string {
  return `https://images.unsplash.com/photo-${imageId}?w=${width}&h=${height}&fit=crop&auto=format&q=80`;
}

/** A photographer's Unsplash profile, with the referral tags Unsplash asks for. */
export function unsplashProfileUrl(username: string): string {
  return `https://unsplash.com/@${username}?${UTM}`;
}

export const HYL_PHOTOS: Record<string, HylPhoto> = {
  "moisture-rich-shampoo": { imageId: "1747858989102-cca0f4dc4a11", photographer: "Ela De Pure", username: "eladepure" },
  "deep-hydration-conditioner": { imageId: "1749856727296-481414df24e5", photographer: "Ela De Pure", username: "eladepure" },
  "leave-in-detangler": { imageId: "1632243575963-3143700087ed", photographer: "Lucas van Oort", username: "switch_dtp_fotografie" },
  "curl-defining-cream": { imageId: "1693004926638-d2e47d705229", photographer: "Leighann Blackwood", username: "ohleighann" },
  "edge-control-gel": { imageId: "1619451334792-150fd785ee74", photographer: "Nataliya Melnychuk", username: "natinati" },
  "growth-hair-oil": { imageId: "1608571423539-e951b9b3871e", photographer: "Kadarius Seegars", username: "kseegars" },
  "repair-hair-mask": { imageId: "1732861612244-5704d12e9397", photographer: "ZOBHA", username: "zobhalife" },
  "soothing-scalp-serum": { imageId: "1713768704571-6aeb0d0e5105", photographer: "Point Normal", username: "normals" },
  "satin-sleep-bonnet": { imageId: "1745670457825-acdabc30498e", photographer: "Matt Clark", username: "mjclark44" },
  "gentle-foaming-cleanser": { imageId: "1748639320154-6ba118bccc74", photographer: "Ela De Pure", username: "eladepure" },
  "balancing-toner": { imageId: "1597317628840-d3472f7aa7fc", photographer: "Agenlaku Indonesia", username: "agenlaku" },
  "vitamin-c-serum": { imageId: "1723951174326-2a97221d3b7f", photographer: "Ela De Pure", username: "eladepure" },
  "daily-moisturizer": { imageId: "1763503834047-ac85c4105c0b", photographer: "Eveling Salazar", username: "eve__3d" },
  "mineral-sunscreen": { imageId: "1616750819574-7e38aa8046fa", photographer: "Birgith Roosipuu", username: "msbirgith" },
  "shea-lip-balm": { imageId: "1768235146463-328c98e7234d", photographer: "Tiffany Oakley", username: "toakley91" },
  "whipped-shea-body-butter": { imageId: "1762840192336-575fba31d28c", photographer: "The Good Hygenie Co TGHC", username: "tghc" },
  "african-black-soap": { imageId: "1618840313409-66c0d92d6f26", photographer: "Sincerely Media", username: "sincerelymedia" },
  "glow-body-oil": { imageId: "1515377905703-c4788e51af15", photographer: "Christin Hume", username: "christinhumephoto" },
};

function photoFor(slug: string): HylPhoto | null {
  return Object.hasOwn(HYL_PHOTOS, slug) ? HYL_PHOTOS[slug] : null;
}

/** A square, cropped photo URL for a product, or null if it has none. */
export function hylPhotoUrl(slug: string, size = 600): string | null {
  const photo = photoFor(slug);
  if (!photo) return null;
  return unsplashImageUrl(photo.imageId, size);
}

/** "Photo by <name> on Unsplash" credit for a product, or null if it has no photo. */
export function hylPhotoCredit(slug: string): PhotoCredit | null {
  const photo = photoFor(slug);
  if (!photo) return null;
  return { name: photo.photographer, url: unsplashProfileUrl(photo.username) };
}

export const UNSPLASH_URL = `https://unsplash.com/?${UTM}`;
