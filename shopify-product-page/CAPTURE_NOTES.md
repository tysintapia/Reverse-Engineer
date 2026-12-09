# Capture notes — lymphoria.co product page

**Date:** 2026-12-09  
**Target:** https://lymphoria.co/products/natures-sunrise-lymphatic-drainage-supplement  
**Product handle:** `natures-sunrise-lymphatic-drainage-supplement`

## Tooling

| Approach | Result |
|----------|--------|
| REA MCP (`list_browser_targets` / `inspect_web_page` / AgentEnv) | Not available in this agent environment (no REA MCP namespace registered). |
| `curl` + Mac Chrome UA | Full PDP HTML (~1.1MB) and CSS assets. |
| Origin reference | `tysin-tapia/ayurvia` `theme/` + `docs/lymphoria-structure-notes.md` used as design reference only. |
| Linux headless without Mac UA | Cloaked: `components.js` sets scripts to `text/lazyload` on `Linux x86_64` → empty buy-box. Capture used Mac/iPhone UA + platform spoof. |

**Fallback:** Standard HTML/CSS fetch + Playwright Chromium screenshots (REA not applicable for this public Shopify PDP in this environment).

## Observed PDP section order (Shopify section IDs)

1. Announcement  
2. Header  
3. Style injection  
4. `product_lp` — main buy box / gallery / offers  
5. Product info tabs  
6. Made with care  
7. Natural way  
8. Callouts  
9. Reviews  
10. How to use  
11. Perfect pair  
12–17. Story / trust / offer / flow / reset / reasons  
18. Comparison  
19. FAQ  
20. Guarantee  
21. Popups  
22. **Sticky form** (`updating_sticky_form`)  
23. Footer  

Homepage buy-box (documented in Ayurvia’s structure notes) is similar but is not the PDP. This pack follows the **PDP** capabilities the task listed (sticky ATC, comparison, FAQ, etc.) and maps them to editable OS 2.0 sections/blocks.

## Pack section map (`templates/product.lymphoria.json`)

1. `lymphoria-product-main` — gallery, rating, title, variant bundle cards, subscribe toggle, gifts, ATC, trust, sticky ATC  
2. `lymphoria-benefits`  
3. `lymphoria-ingredients`  
4. `lymphoria-mechanism`  
5. `lymphoria-how-to-use`  
6. `lymphoria-comparison`  
7. `lymphoria-crafted`  
8. `lymphoria-reviews`  
9. `lymphoria-guarantee`  
10. `lymphoria-faq`

## Design tokens (from live CSS / notes)

- Forest `#12412b` / `#154b32`, mint `#4ed79b` / `#47c08e`, cream `#f8f4eb`  
- Body zoom at 1400–1600px viewports (80%) on Lymphoria — **not** replicated (theme-hostile); preview uses 1:1 CSS px.  
- Fonts on live site: Helvetica Now Display + ABC Diatype (proprietary). Pack uses system serif/sans stand-ins via CSS variables.

## Could not / did not replicate 1:1

| Live Lymphoria behavior | Why omitted / approximated |
|-------------------------|----------------------------|
| Site announcement bar + logo header + cart icon | Host theme chrome; not part of a drop-in product template |
| Cyber Week countdown / Intelligems personalization | Promo apps; merchant adds separately |
| Gallery corner benefit stickers (“Everyday Body Balance”, etc.) | Image-baked on live; merchant uploads product media |
| Mobile vertical thumbnail column + “93% Sold” urgency bar | App/section-specific; not universal without metafields |
| Blurred gift icons until subscribe selected | Approximated with gift blocks; no Intelligems |
| Proprietary fonts & photography | Licensing; CSS variables + product images |
| Alia popup, cookie banner, A/B tests | Third-party |
| Cart drawer after add | Uses host theme cart after `/cart/add.js` |
| Exact pixel spacing on every story/reason strip | Condensed into editable content sections |

## Screenshots

Saved under `artifacts/` and `/opt/cursor/artifacts/`:

- `lymphoria-pdp-desktop-1440.png` / `lymphoria-pdp-mobile-390.png`
- `ayurvia-preview-desktop-1440.png` / `ayurvia-preview-mobile-390.png` / `ayurvia-preview-desktop-full.png`
- `compare-desktop-1440.png` / `compare-mobile-390.png`
