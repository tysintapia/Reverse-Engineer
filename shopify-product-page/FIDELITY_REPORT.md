# Fidelity pass — DOM/CSS capture + pixelmatch

**Date:** 2026-12-09  
**Source:** https://lymphoria.co/products/natures-sunrise-lymphatic-drainage-supplement  
**Method:** Playwright (Mac UA desktop 1440 / iPhone UA mobile 390), wait for JS, hide Alia/OneTrust overlays, dump DOM + stylesheets + computed styles, then port class structure under `.lym-pdp`.

## Fonts

| Role on Lymphoria | Font | License |
|-------------------|------|---------|
| Body | **ABC Diatype** | Dinamo — **paid** |
| Desktop headings | **Helvetica Now Display** | Monotype — **paid** |
| Mobile product title | **Castoro** | Google Fonts — **free** |
| Offer / UI (mobile ninja-offer) | **Instrument Sans** | Google Fonts — **free** |
| Also seen | Clash Grotesk; Inter/Cabin on some Intelligems variants | Clash paid (Fontshare free variant exists) |

**Pack stand-ins (font_picker):** `castoro_n4` (display), `assistant_n4` (body + UI). Preview also loads Google **Castoro** + **Instrument Sans**.

## Third-party apps detected

Alia (discount popup), **Intelligems** (A/B / price testing — desktop served `ninja_compliant_pdp`, mobile served classic `product_lp` + ninja-offer), Yotpo, Judge.me, Okendo, Klaviyo, Microsoft Clarity, Google Analytics/GTM, Meta Pixel, Ninja offer widget.

## Pixelmatch (raw, includes photos/copy/fonts)

| Viewport | Region | Diff % | Artifact |
|----------|--------|--------|----------|
| Mobile 390 | Buy box | **26.86%** | `artifacts/diff-mobile390-buy.png` |
| Mobile 390 | Above-fold ~1800px | **31.95%** | `artifacts/diff-mobile390-abovefold.png` |
| Desktop 1440 | Buy box | **31.56%** | `artifacts/diff-desktop1440-buy.png` |
| Desktop 1440 | Above-fold ~1400px | **38.08%** | `artifacts/diff-desktop1440-abovefold.png` |
| Mobile 390 | Buy box, photo zones masked | **14.72%** | `artifacts/diff-mobile390-buy-masked.png` |
| Desktop 1440 | Buy box, photo zones masked | **7.81%** | `artifacts/diff-desktop1440-buy-masked.png` |

Side-by-sides: `artifacts/compare-mobile-390.png`, `compare-desktop-1440.png`, `compare-mobile-buy.png`, `compare-desktop-buy.png` (also under `/opt/cursor/artifacts/`).

## What still differs (expected vs gaps)

**Expected / intentional**

- Photos → placeholders; Lymphoria copy/prices/review counts → Ayurvia settings defaults  
- Paid fonts → Castoro / Instrument Sans / Assistant  
- Site header, logo, cart icon, Cyber Week theme chrome  
- Alia toast, delivery-estimate apps, review-widget chrome  

**Structural / interactive remaining**

- Desktop Intelligems variant is a different section (`ninja_compliant_pdp`) than the mobile `product_lp` we primarily ported; desktop 1:1 to *that* A/B would need a second alternate template or runtime switch  
- Some Lymphoria gift-row / subscribe-mode price dual display (`ninja-sub` vs `ninja-one`) is only partially mirrored  
- Icon benefit SVGs are generic stand-ins (merchant should upload icons)  
- Sticky ATC + accordion + gallery thumbs + bundle cards + sold bar + countdown are implemented; exact pixel spacing still drifts where ported CSS fights host theme resets  

## Capture files

`capture/mobile390-meta.json`, `desktop1440-meta.json`, `*-computed.json`, plus `/tmp/lymphoria-dom-capture/*` (DOM HTML, focused CSS, full CSS dumps).
