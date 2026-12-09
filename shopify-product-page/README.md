# Lymphoria-style Shopify product template (Ayurvia)

Universal Online Store 2.0 **alternate product template** reverse-engineered from [lymphoria.co](https://lymphoria.co/)’s product page (`/products/natures-sunrise-lymphatic-drainage-supplement`) and adapted for Ayurvia (ayurvia.co).

Nothing in the Liquid markup hardcodes Haritaki prices, images, or variant names. Product title, media, prices, variants, and selling plans come from the Shopify `product` object. Ayurvia copy appears only as **section setting / block defaults** so merchants can edit everything in the theme editor.

## What’s included

```
shopify-product-page/
  assets/lymphoria-ported.css
  assets/lymphoria-buybox-extra.css
  assets/lymphoria-product.css
  assets/lymphoria-product.js
  sections/lymphoria-*.liquid
  snippets/lymphoria-stars.liquid
  snippets/lymphoria-buy-commerce.liquid
  templates/product.lymphoria.json
  preview/                 # static HTML mock for visual QA
  config/ + layout/        # minimal stubs so `shopify theme check` can run on this folder
```

### Sections (template order)

1. `lymphoria-product-main` — gallery, title/rating, bundle cards from variants, Subscribe & Save (via `selling_plan_groups`, hidden when absent), gifts panel, ATC (`/cart/add.js`), trust badges, sticky ATC  
2. `lymphoria-benefits`  
3. `lymphoria-ingredients` (flip cards)  
4. `lymphoria-mechanism`  
5. `lymphoria-how-to-use`  
6. `lymphoria-comparison`  
7. `lymphoria-crafted`  
8. `lymphoria-reviews`  
9. `lymphoria-guarantee`  
10. `lymphoria-faq`

## Install into any OS 2.0 theme

1. Copy these into your theme (Dawn, Horizon, custom, etc.):
   - `assets/lymphoria-ported.css`
   - `assets/lymphoria-buybox-extra.css`
   - `assets/lymphoria-product.css`
   - `assets/lymphoria-product.js`
   - `sections/lymphoria-*.liquid`
   - `snippets/lymphoria-stars.liquid`
   - `snippets/lymphoria-buy-commerce.liquid`
   - `templates/product.lymphoria.json`
2. Push / upload the theme (`shopify theme push` or Admin → Online Store → Themes → Edit code / Upload).
3. In **Admin → Products → [your product] → Theme template**, choose **lymphoria**.
4. Open the theme editor on that product to reorder blocks, edit copy, and attach images.

You do **not** need the stub `config/` or `layout/` files in a real host theme; they exist only so this folder can be theme-checked in isolation.

### Suggested product setup (Ayurvia defaults)

Create product **Haritaki / Sweep Capsules** with option values such as:

| Variant   | Price  | Compare-at (optional) |
|-----------|--------|------------------------|
| Buy One   | $39.99 | —                      |
| Buy Two   | $79.99 | —                      |
| Buy Three | $99.99 | —                      |

Attach selling plans if you want Subscribe & Save; otherwise the plan cards and gifts box hide automatically.

## Capture / tooling notes

REA MCP browser tools were **not** registered in this Cloud Agent environment, so capture used:

- HTTP fetch of the live PDP HTML/CSS (`lp_pdp_v2.css`, product JSON)
- Structure notes + existing Lymphoria-style OS 2.0 theme in Origin repo `tysin-tapia/ayurvia` under `theme/` (reference only; this pack is standalone)
- Static `preview/` HTML + side-by-side screenshots vs lymphoria.co

Lymphoria cloaks Linux headless browsers (`components.js` zeroing scripts). Screenshots of the live site need a Mac/iPhone user-agent (see `CAPTURE_NOTES.md`).

## Validate

From this folder (with Shopify CLI available):

```bash
shopify theme check
```

Result in this repo: **15 files inspected, 0 offenses**.

## Assign template

Admin → Products → product → **Theme template** → `lymphoria` → Save.

## Screenshots

Side-by-side captures (Lymphoria live PDP vs static `preview/`):

| Viewport | Artifact |
|----------|----------|
| Desktop 1440 | `artifacts/compare-desktop-1440.png` (also `/opt/cursor/artifacts/`) |
| Mobile 390 | `artifacts/compare-mobile-390.png` |
| Sources | `lymphoria-pdp-*.png`, `ayurvia-preview-*.png` |


## Fidelity

See [FIDELITY_REPORT.md](FIDELITY_REPORT.md) for DOM/CSS capture method, font licenses, third-party apps, and pixelmatch percentages.
