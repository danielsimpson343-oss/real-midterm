-- =============================================================================
-- 002_hyl_catalog.sql — HYL's own product catalog
-- =============================================================================
--
-- Run by hand after 001, in the Neon SQL Editor. Safe to re-run: the table is
-- CREATE ... IF NOT EXISTS and each product is inserted only if its slug isn't
-- there yet, so a second run changes nothing. Mirrored in drizzle/schema.ts.
--
-- These are the store's own products, shown in the shop next to the DummyJSON
-- ones. Read-only to visitors (GET /api/products); nobody edits them in the app.
-- =============================================================================

BEGIN;

CREATE TABLE IF NOT EXISTS products (
  id          serial      PRIMARY KEY,
  slug        text        NOT NULL CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name        text        NOT NULL,
  brand       text        NOT NULL DEFAULT 'HYL',
  category    text        NOT NULL CHECK (category IN ('skin', 'hair', 'body', 'makeup', 'fragrance', 'other')),
  price_cents integer     NOT NULL CHECK (price_cents > 0),
  description text        NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS products_slug_key ON products (slug);

INSERT INTO products (slug, name, category, price_cents, description) VALUES
  -- Hair care
  ('moisture-rich-shampoo', 'Moisture Rich Shampoo', 'hair', 1499, 'A sulfate-free shampoo with aloe and coconut that cleans without stripping. Made for dry, curly and coily hair.'),
  ('deep-hydration-conditioner', 'Deep Hydration Conditioner', 'hair', 1599, 'Rich conditioner with shea butter and marshmallow root for easy detangling and lasting softness.'),
  ('leave-in-detangler', 'Leave-In Detangling Spray', 'hair', 1299, 'A light leave-in spray that softens knots and adds slip on wash day. Use on damp or dry hair.'),
  ('curl-defining-cream', 'Curl Defining Cream', 'hair', 1799, 'Defines curls and coils with soft hold and no crunch. Smooths frizz and keeps shape for days.'),
  ('edge-control-gel', 'Edge Control Gel', 'hair', 999, 'Strong-hold, non-flaking gel that lays edges smooth and stays put all day.'),
  ('growth-hair-oil', 'Rosemary Growth Hair Oil', 'hair', 1899, 'Rosemary, castor and jojoba oils to nourish the scalp and seal moisture into the ends.'),
  ('repair-hair-mask', 'Protein Repair Hair Mask', 'hair', 2299, 'A weekly treatment with hydrolyzed protein and avocado oil to strengthen damaged or color-treated hair.'),
  ('soothing-scalp-serum', 'Soothing Scalp Serum', 'hair', 1999, 'Tea tree and peppermint serum that calms itchy, flaky scalp between washes.'),
  ('satin-sleep-bonnet', 'Satin Sleep Bonnet', 'hair', 1199, 'Adjustable, double-layer satin bonnet that protects styles and cuts down on frizz and breakage overnight.'),
  -- Skin care
  ('gentle-foaming-cleanser', 'Gentle Foaming Cleanser', 'skin', 1399, 'A soft, low-foam face wash that removes dirt and makeup without leaving skin tight.'),
  ('balancing-toner', 'Balancing Rose Toner', 'skin', 1299, 'Alcohol-free rose water toner that refreshes skin and preps it for serum and moisturizer.'),
  ('vitamin-c-serum', 'Vitamin C Brightening Serum', 'skin', 2499, 'A daily serum that evens out dark spots and dullness for a brighter-looking complexion.'),
  ('daily-moisturizer', 'Daily Moisture Cream', 'skin', 1899, 'A lightweight cream with hyaluronic acid that hydrates all day without feeling greasy.'),
  ('mineral-sunscreen', 'Mineral Sunscreen SPF 30', 'skin', 1699, 'Zinc-based sunscreen with a sheer finish and no white cast, for daily wear.'),
  ('shea-lip-balm', 'Shea Butter Lip Balm', 'skin', 599, 'A rich balm with shea and vitamin E that soothes dry, cracked lips.'),
  -- Body care
  ('whipped-shea-body-butter', 'Whipped Shea Body Butter', 'body', 1999, 'Whipped raw shea and cocoa butter that melts into skin and locks in moisture for hours.'),
  ('african-black-soap', 'African Black Soap Bar', 'body', 899, 'A traditional plantain and cocoa pod ash soap that gently cleanses face and body.'),
  ('glow-body-oil', 'Glow Body Oil', 'body', 1799, 'A quick-absorbing blend of jojoba, sweet almond and vitamin E oils for a soft, healthy glow.')
ON CONFLICT (slug) DO NOTHING;

COMMIT;
