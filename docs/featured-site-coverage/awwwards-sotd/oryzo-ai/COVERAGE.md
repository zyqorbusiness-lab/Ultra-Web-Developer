# Oryzo AI - coverage

**Awwwards:** https://www.awwwards.com/sites/oryzo-ai - Site of the Day Apr 13, 2026, jury score 7.86/10 (verified 8 Dec 2026 with `award-refs.mjs verify`; award date read from its own Awwwards page on 8 Dec 2026)
**Note:** design notes by observation (screenshots and page reads in a cloud browser, 6 Dec 2026), not measured, except where a number is stated.
**Live site:** https://oryzo.ai/ - "ORYZO AI", a fictional cork-coaster product site
**Covered on:** 6 Dec 2026, desktop 1920x993, Chrome (cloud browser)
**Credits:** Designed and built by [Lusion](https://www.awwwards.com/Lusion/) (lusion.co). Awwwards lists WebGL / GSAP / Three.js. Palette #100904 + #FF8539. The footer states: "This entire site is a fictional creative project by Lusion. Oryzo doesn't exist. No products are for sale. All claims are satirical and for entertainment purposes only." Screenshots in `screenshots/` are of the live site, taken for study with credit.

## What it is

A satirical product site: Lusion markets an ordinary cork coaster as "the world's first AI-powered non-existent product" - a cinematic WebGL parody of AI-product launch pages, doubling as the studio's own showreel ("If we can sell a coaster, imagine what we can do for your brand"). Every AI-product trope is played straight: "Powered by AI*" (*Adobe Illustrator), "Oryzo-1, an open-weight model", "Now 37.9% More Circular", a founder video, even a fake magazine ("RISE - We Are So Cooked!").

## Views captured (~56,200 px page; multiple WebGL canvases)

1. **Hero - "Made for mugs"** (`screenshots/hero-made-for-mugs.png`): giant translucent "ORYZO" wordmark over a cinematic top-down 3D scene - the cork coaster on a green gridded cutting mat with a dotted Illustrator-style selection outline and measurement labels. Vimeo "Oryzo AI Founder Video" player bottom-right, dotted-leader captions ("The world's most unnecessarily...").
2. **"Isn't just a coaster."** (`screenshots/isnt-just-a-coaster.png`): dark brown section, huge cork-textured 3D coaster centre, big grotesque claim left, deadpan copy right ("the result of unprecedented AI* breakthroughs"), "*Adobe Illustrator" footnote bottom-right.
3. **3D product in a selection frame** (`screenshots/coaster-3d-selection-frame.png`): the coaster rendered inside a dashed Illustrator-style bounding box with anchor-point handles - the design-tool UI as a product viewer.
4. **"Now 37.9% more circular"** (`screenshots/now-37pct-more-circular.png`): split layout - feature copy left ("Our engineers recalibrated its circumference with disturbing levels of attention to detail - just because we could."), 3D desk scene right with the coaster's circle drawn as an editable bezier path with anchor points, plus a real formula footnote: "Circularity (circle = 1.0), RoPE: Roundness Optimization & Perimeter Engineering, C = 4*pi*A / P^2".
5. **"Smart flip encryption"** (`screenshots/smart-flip-encryption.png`): working interactive joke - a text field ("Write a message. Flip. Instantly secure until someone flips it back.") with ENCODE/DECODE buttons over a full 3D scene (coaster, pencil, knife, pegboard, green keyboard).
6. **"Legacy Support" gallery** (`screenshots/legacy-support-gallery.png`): horizontal-scrub gallery strip ("So portable, it's wearable" section earlier scrolls the same way) - cork close-ups with stickers, and museum shots of Ancient Greek (c. 500 BCE) and Roman (1st century CE) cups sitting on coasters: "Supporting backward compatibility since..." Earlier strip frames include the coaster as a bikini, an eyepatch, and the fake RISE magazine cover.
7. **Footer - coffee bean particles** (`screenshots/footer-coffee-beans.png`): black footer with an interactive 3D field of coffee beans swirling around "IF WE CAN SELL A COASTER, IMAGINE WHAT WE CAN DO FOR YOUR BRAND", LUSION.CO pill CTA, "BUILT BY LUSION WITH LOVE", share box with COPY URL, newsletter field, contact emails, and the satire disclaimer.

## Animation / motion notes

- **3D <-> 2D <-> 3D transitions** (listed in the Awwwards highlights): the coaster moves between cinematic 3D scenes and flat Illustrator-style 2D vector views as you scroll; captured states show both modes.
- **Scroll-scrubbed cinematic scenes**: each chapter is a staged 3D render (cutting mat, desk, pegboard) that advances with scroll; exact pinning mechanics unverified.
- **Horizontal image-strip scrub**: the "wearable" gallery slides horizontally on vertical scroll.
- **Interactive particle footer**: coffee beans form a pointer-reactive 3D particle field (Awwwards lists "Footer Interactive Particles"); pointer reactivity not exercised.
- **Working toys**: the flip-encryption text field actually encodes/decodes (not exercised beyond render).

## Design / UI / UX notes

- **Satire as structure**: the whole site is a joke told with a completely straight face - fake spec sheet, fake benchmarks, fake founder video, fake press. The craft is that the parody still obeys real product-page grammar (hero, features, specs, gallery, testimonial-ish press, footer CTA).
- **Design-tool chrome as ornament**: Illustrator selection frames, anchor points, dashed bounding boxes, measurement labels and formula footnotes used as the visual system - a wink at the design audience.
- **Two-tone discipline**: near-black brown #100904 + orange #FF8539 with cork/green-mat scene lighting; cream grotesque type throughout.
- **Cinematic copy**: short deadpan lines with footnotes ("A visualization, not a warranty") - the jokes live in the small print.
- **Honest disclaimer in the footer**: the satire is labelled as satire, with real studio contact routes - the parody funnels to real business (LUSION.CO CTA).

## Unverified

- Transition mechanics (pinning/snapping), footer particle pointer interaction, encode/decode behaviour, founder-video playback, all timings/easings.
- Mobile layout, hover states, reduced-motion handling, performance on low-end devices (page is ~56k px with multiple WebGL canvases).
