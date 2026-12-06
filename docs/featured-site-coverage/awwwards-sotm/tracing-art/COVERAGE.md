# Tracing Art (Getty) — Awwwards SOTM coverage

- Awwwards page: https://www.awwwards.com/sites/tracing-art
- Live URL: https://www.getty.edu/tracingart/
- Site of the Day: July 22, 2025 — score 7.68/10 (from the Awwwards page)
- Studio: Resn (Awwwards PRO) with Getty (from the Awwwards page credits)
- Category tags: Art & Illustration, Culture & Education
- Type: editorial scrollytelling + data visualisation for the Getty Provenance Index (GPI) research database
- Captured: December 6, 2026, cloud browser (own screenshots)
- Tech claim on the Awwwards page: not listed. Not verified beyond that.

## Verified on the live site (own captures)

The site is a single ~90,000 px scroll story in chapters ("Tracing a Painting Through Time", "Artists as Collectors", "Collectors, Museums and the Market"), on a white / ice-gray (`#DAE2E8`) base, that visualizes the Getty Provenance Index — centuries of records of who owned which artwork, and when:

1. `hero-floating-artworks.png` — the opening: a white field scattered with slowly-fading-in artwork images around a centered serif headline "Here's how the Getty Provenance Index is transforming research on the social life of art."; eyebrow "Millions of Resources, Spanning Five Centuries"; Getty wordmark top center, black hamburger top right; "Scroll down" pill; thin right-edge progress rail.
2. `story-text-floating-field.png` — the recurring body pattern: centered serif story text ("Through it, we can see that painters acquired works from fellow artists, and often how much they paid for them.") floating inside the drifting artwork field; pieces drift at different depths/speeds as you scroll.
3. `giant-owner-name-painting.png` — the signature provenance moment: a giant viewport-wide gray serif owner name ("Adolph Schloss") set behind the centered artwork ("The 'Piebald' Horse, Paulus Potter", with J. Paul Getty Museum credit line), while the next owner in the chain ("Charles Sedelmeyer") appears in serif at the side — the painting literally passes through its chain of owners as you scroll.
4. `mosaic-sphere-data-viz.png` — the data visualisation: a rotating sphere mosaicked from hundreds of tiny artwork thumbnails beside serif copy ("GPI data reveals the scale and complexity of their collective influence.") — the whole index rendered as one sculptural object.
5. `closing-field-artwork-toast.png` — the closing field with the summary text ("As more data becomes available, provenance researchers continue to uncover fascinating stories...") and a hint toast "Click on an artwork to learn more." — individual artworks are interactive cards with titles (Caravaggio, Kalf, Morisot, Vigée Le Brun...).

## Patterns worth borrowing (editorial + data-story sites)

- Giant contextual typography behind the artifact: set the museum-wall-scale name/label behind the object image, transitioning with scroll. Works for any catalog/case-study narrative.
- Floating artifact field around centered story text: scattered images drifting at different scroll speeds give an archive-feel with zero chrome.
- Dataset-as-object hero visual: render the whole dataset (thumbnails, nodes) as one sculptural form (sphere/cloud) with one sentence of copy beside it.
- Right-edge progress rail with chapter "i" markers for very long scroll stories.
- Hint toast for hidden interactivity ("Click on an artwork to learn more.") when affordances are invisible.
- White + one ice-gray (`#DAE2E8`) palette; serif (Canela-like) + small sans captions; near-zero chrome (wordmark + hamburger only).

## Unverified / not covered

- Hover effects on the floating artworks (an Awwwards highlight) and the artwork detail cards opened by the "Click on an artwork" toast.
- The hamburger overlay menu content and the chapter navigation.
- Whether the mosaic sphere is WebGL or canvas; it did not crash the renderer, unlike heavier WebGL sites.
- Mobile layout.
- Footer/credits section content (page continues below the last capture).
