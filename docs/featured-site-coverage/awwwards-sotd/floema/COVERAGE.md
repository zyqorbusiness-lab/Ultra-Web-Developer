# Floema - coverage

**Awwwards:** https://www.awwwards.com/sites/floema - Site of the Day May 13, 2026, jury score 7.65/10 (verified 8 Dec 2026 with `award-refs.mjs verify`; award date read from its own Awwwards page on 8 Dec 2026)
**Note:** design notes by observation (screenshots and page reads in a cloud browser, 6 Dec 2026), not measured, except where a number is stated.
**Live site:** https://floema.com/en - "Floema - Spaces for people, made for life." (outdoor furniture, signage and equipment brand, Portugal)
**Covered on:** 6 Dec 2026, desktop 1920x993, Chrome (cloud browser)
**Credits:** Site "Made by Büro" ([Bürocratik](https://www.awwwards.com/burocratik/), per the footer credit and the Awwwards listing). Brand: Floema (HQ Condeixa-a-Velha, Portugal; production Sebal; Floema Spain in Asturias). Screenshots in `screenshots/` are of the live site, taken for study with credit. Cookie consent (Cookiebot) was dismissed via its own Deny button before capture.

## Views captured (~15,800 px page; 3 canvas layers)

1. **Hero - floating photo field** (`screenshots/hero-floating-photos.png`): warm off-white field with ~15 product/workshop photos scattered at different scales and depths around the centred grotesque headline "Spaces for people, made for life." The photos drift gently (float/parallax on load; pointer-reactive drift unverified). Pill nav: PRODUCTS / ABOUT / SUSTAINABILITY / JOURNAL / EN.
2. **Category panel 02 Nature** (`screenshots/category-nature.png`): full-bleed landscape photo with a Floema trail-sign post, overlaid white grotesque "Signage and equipment for all facets of the great outdoors", index "02" + "Made to Last" label at the left rule, tan "Nature" tag pill, white "SEE NATURE PRODUCTS" pill with the line-drawn product icon inside the button.
3. **Category panel 04 Golf** (`screenshots/category-golf.png`): same pattern - full-bleed clubhouse photo (Palmares), "Revamp your course with best practices golf equipment and signage", "SEE GOLF PRODUCTS", and a floating "Golf Catalogue / Download Now" card bottom-right (per-category lead magnet).
4. **3D product configurator** (`screenshots/product-3d-configurator.png`): a rendered bench (red frame, wood slats) on the plain brand background with a "Colors" swatch row (+4 more) - an interactive 3D viewer/colour picker for the product line (rotation not exercised - unverified), a tee-sign product beside it. Below: "The Collections" section opening with a soft-focus leaf-shadow background.
5. **Footer** (`screenshots/footer-lime.png`): full lime-yellow footer, giant black "R" logomark, Headquarters / Production / Floema Spain address columns, line-drawn product illustrations, legal row (Complaints Book, Whistleblowing Channel, policies - legal links), socials, "Made by Büro" credit, and the EU/Portugal funding logo strip (PRR, COMPETE 2030, Centro 2030).

## Animation / motion notes

- **Floating hero field**: photos drift slowly at different depths (two captures differ); whether it reacts to pointer movement unverified.
- **Category panels as full-screen slides**: the numbered categories (02 Nature ... 04 Golf) each take the viewport with photo + headline + CTA; the transition between them is scroll-linked (captured mid-sequence); slide mechanics (pin/snap) unverified.
- **3D product viewer**: rendered product with colour swatches - the configurator pattern done with renders; interaction not exercised.
- Scroll-jump captures rendered settled states; reveal triggers/durations unverified.

## Design / UI / UX notes

- **Calm, product-first system**: warm off-white + one lime accent + tan category tags; a single friendly grotesque everywhere; no dark mode, no WebGL spectacle - the opposite of Son Daven, same award level. Good reference that Site of the Day craft is not only shaders.
- **Pill UI language**: nav pills, tag pills, CTA pills with the little line-drawn product icon inside the button - icons as part of the button, not beside it.
- **Numbered category index** ("02", "Made to Last") gives a catalogue/magazine rhythm to a marketing page.
- **Per-category lead magnets** (Golf Catalogue card) instead of one generic newsletter box.
- **The footer is the brand moment**: the whole footer goes lime with the giant logomark - a bold colour flip at the end of a quiet page.
- **Compliance done properly**: Cookiebot with real Deny, Complaints Book + Whistleblowing Channel links - a working-company site, not a concept.

## Unverified

- Pointer-reactivity of the hero field; slide transition mechanics; 3D viewer rotation/zoom; all timings/easings.
- Inner pages (Products, Sustainability, Journal), mobile layout, hover states, reduced-motion handling.
