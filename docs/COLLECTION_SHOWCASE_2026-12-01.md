# Full-bleed collection showcase

Four homepages only. A 1800×732 desktop image and a separately composed 810×980 mobile image show all ten existing products without cropping any product off the canvas. Visuals are drawn from the actual catalogue assets, including original covers, an actual product photograph and existing documented concept artwork. The composite is identified as such next to the image in each language; it is not misrepresented as a studio photograph of ten already manufactured products.

The baseline photographs and covers remain intact. The art recipe is in scripts/build-collection-showcase.cjs. It lays out the source product imagery, adding a shared paper tabletop and physically consistent shadows without regenerating product titles. The final asset is served with one request per viewport, about 80 KiB desktop or 55 KiB mobile. A lightweight SVG wave transitions to the existing paper background. Caption, H1, introduction and CTAs remain live text, with no text overlay and no change to schema, metadata, product routes, cart, checkout, privacy settings or prices.

Design and deployment are verified via PR cross-engine workflow. No purchases are executed.
