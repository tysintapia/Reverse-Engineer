# Fidelity pass — buy-box below-fold + sticky fix

**Date:** 2026-12-09  
**Source:** https://lymphoria.co/products/natures-sunrise-lymphatic-drainage-supplement  
**Method:** Ported Lymphoria DOM/CSS under `.lym-pdp`, static `preview/index.html`, Playwright screenshots, `pixelmatch` (raw + photo-masked).

## This pass

1. **Sticky ATC** — observes main ATC (`[data-lym-main-atc]`) via scroll position; shows only after ATC scrolls fully above the viewport (no mid-bundle overlay). Verified: top/mid hidden, bottom visible.
2. **Bundle cards** — variant image, title, You save, selected-card gift rows, Most Popular / Best Deal badges, compare-at strike, Free Shipping tag (settings + `card_gift` blocks).
3. **Buy-box stack** — Good Choice nudges, GIFTS UNLOCKED tiers, Made in USA, delivery-by date (offset setting), ATC with price + strike + guarantee, countdown under ATC, Refills|Cancel, payment icons / placeholders, guarantee card, review carousel, tabbed FAQ / What To Expect / Reviews.
4. **One-time / subscribe** — ninja `purchase-opt` grid after Made in USA (Lymphoria `subscription_landing` slot); JS syncs `data-mode` + plan prices.
5. **Below-fold** — existing why / ingredients / how-to / comparison / reviews / guarantee / FAQ sections retained; full-page side-by-sides regenerated at 390 and 1440.

## Theme check

`shopify theme check` — **no offenses**.

## Pixelmatch

| Viewport | Region | Diff % | Artifact |
|----------|--------|--------|----------|
| Mobile 390 | Buy box | **34.64%** | `artifacts/diff-mobile390-buy.png` |
| Mobile 390 | Above-fold ~1800px | **30.38%** | `artifacts/diff-mobile390-abovefold.png` |
| Desktop 1440 | Buy box | **23.12%** | `artifacts/diff-desktop1440-buy.png` |
| Desktop 1440 | Above-fold ~1400px | **26.51%** | `artifacts/diff-desktop1440-abovefold.png` |
| Mobile 390 | Buy box, photo-masked | **31.79%** | `artifacts/diff-mobile390-buy-masked.png` |
| Desktop 1440 | Buy box, photo-masked | **21.29%** | `artifacts/diff-desktop1440-buy-masked.png` |

Side-by-sides: `artifacts/compare-mobile-buy.png`, `compare-desktop-buy.png`, `compare-mobile-390.png`, `compare-desktop-1440.png` (also under `/opt/cursor/artifacts/`).

### Reading the numbers

- Raw diffs still include **photos → placeholders**, **Lymphoria copy/prices/Cyber Week chrome**, **paid fonts → Playfair Display / Assistant stand-ins**, and desktop **Intelligems `ninja_compliant_pdp` ≠ mobile `product_lp`** structure.
- Mobile buy % rose vs the prior incomplete buy-box crop because this pass adds the full below-ATC stack (toggle, gifts, tabs) while Lymphoria gift/review imagery still differs; desktop buy improved (**31.56% → 23.12%**).
- Sticky regression check is behavioral (not in pixel %): mid-bundle overlay fixed.

## Sticky verification

| Viewport | At top | ATC centered | Past ATC (page bottom) |
|----------|--------|--------------|------------------------|
| Mobile | hidden | hidden | visible |
| Desktop | hidden | hidden | visible |

## Fonts / apps

Shopify `font_picker` defaults: `playfair_display_n4` (display), `assistant_n4` (body + UI). Preview may still load Google stand-ins for static QA.
