# For Every Path: the paper edition

Baseline: `b50de046721e2a62ebcc1c7afbd5591c84d1b46f`. Production home HTML matched this revision at the start; no pull request was open at that check.

## Design decisions
- **One sheet of paper.** A warm base and a fine, low-opacity SVG filter in CSS. No image download, AI background, fixed graphical overlay, or parallax.
- **Photography first.** The hero uses an existing photograph of the physical conversation cards. The homepage adds two publication entries, one genuine photograph and one existing book cover. The catalogue consistently preserves the asset proportions. Existing illustrative previews retain their disclosure; they are not described as real product photographs.
- **Editorial rhythm.** Fraunces and DM Sans are served locally with their OFL notices and Latin/Latin Extended coverage. A measured type scale and single-pixel rules separate material without stacked panels. The founder portrait keeps its natural aspect. Continuous decorative motion is discontinued; the check-in and movable card content still work.
- **Shared components.** The four locales and the order flow use the same sticky header, vector icons, tab stops, cart counter and focus treatment. At narrower widths the navigation becomes a compact second row. Primary, secondary and text actions have separate visual weights.
- **Paper order form.** Contact, billing and delivery remain in the original sequence with grouped fields, legible controls, unbroken prices, breathing room around adding/removing items and a separate total. Selecting GLS does not load it before the deliberate interaction; the official MPL lookup remains a separate link.
- **Microcopy.** Obsolete “pre-order by email” badge and homepage copy replaced with the actual on-site flow. No commercial policy, amount, availability or translated edition inferred.

## Files
- `styles.css`, `catalog.css`, `order-intake.css`, `order-cart.css`: shared tokens, visual components and checkout.
- `basket.js`, `site-menu.js`, `order-intake.js`, `order-cart.js`: consolidate three identical session basket implementations, add CSS hooks and preserve cart operations.
- `analytics-consent.js`: presentation hooks only; consent choices and tag-loading logic unchanged.
- 4 locale home/catalogue/about/order groups plus 40 localized product pages, the linked legacy parser page and shared assets: versioned components, matching controls and hero assets without changing the route contract.
- `scripts/editorial-design-qa.cjs`, `scripts/editorial-integrity-qa.py`, `scripts/checkout-editorial-qa.cjs`, `.github/workflows/editorial-qa.yml`: repeatable verification.

## Evidence at PR preparation
- Read-only source comparison passed: 56 routes, 40 product pages; unchanged canonical, hreflang, schema, robots, sitemap, machine guides, catalogue/prices, endpoint, pickup map and consent decision logic.
- Local Chromium 141: 616 responsive checks across 56 routes × 11 widths (320–3840); no remaining geometry flags. Four locale journeys for keyboard menu, check-in, card, add/retain basket and prefilled checkout; no analytics requests before consent. Axe-core WCAG A/AA tagged checks: zero detected violations on 16 sampled views after contrast correction.
- Separate local Chromium checkout: 44 width/locale views, 4 workflows; verified conditional GLS and MPL UI with no real orders. All integration destinations, server pricing and final submission logic remain unchanged.
- Baseline and revised Chromium screenshots gathered for representative templates. CI attaches the matching browser artifacts. Automated WebKit approximates the browser engine, not physical iOS. No live order, payment or dispatch is triggered. Lighthouse is lab evidence, not field Core Web Vitals. External fulfillment and human screen-reader QA are not claimed.
- Publish only after PR checks and inspect the intended bytes and browser UI on the canonical domain. Rollback: revert the resulting PR commit through normal review.
