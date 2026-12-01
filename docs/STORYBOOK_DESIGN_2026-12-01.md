# For Every Path: storybook refinements

All four language editions share a warm sage-tinted header, a vertically centred navigation group and thin book-like frames. On small screens the menu remains scrollable, including the expanded catalogue links and the optional editorial card. The close button and keyboard focus behaviour are unchanged.

The former SVG motifs are again visible on the homepage, in the catalogue, on product stories and on the author page. The original floating quote cards, moving SVG details, story artwork and menu entrance are back. Artwork and cover hover also use small movements without changing layout. The menu includes a per-tab Pause animations toggle that also switches autonomous SVGs to static art; the operating system’s reduced-motion choice is always respected. The current storefront, text, navigation links and recent studio photo remain.

The generated walnut-tree vignette is a decorative, non-product watercolor. It uses responsive, self-hosted WebP files and is rendered in a separate layout cell alongside or below action buttons: never under a heading, body copy, form label or control. It appears on home, catalogue, about, product and order layouts. No external trackers or fonts were added.

No change to prices, order payloads, consent, analytics, URLs, canonical, hreflang, schema or other metadata. WebKit at 320 px reproduced an existing long native option overflow on quote-only orders; the format label now names only the format if the price is unknown, with quote terms still present in the visible price summary. The ordering test never submits a live order.

Verification: 56 routes / 40 product pages passed integrity comparison; 616 responsive checks and WCAG-tagged axe scans were clean in local Chromium. Targeted coverage adds 100 scenarios for artwork, header and frames and 12 for navigation and motion (EN/HU/DE/FR).
