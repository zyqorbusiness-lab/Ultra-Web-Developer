# Teardown card: floema.com (worked example)

Run: `node scripts/teardown.mjs https://floema.com/en` on 8 Dec 2026 (headless Chrome, 1440x900 and 390x844, software WebGL). Site: Floema, outdoor furniture and signage, site by Büro. Site of the Day 13 May 2026, jury 7.65 (verified 8 Dec 2026 with `award-refs.mjs verify`), see `docs/featured-site-coverage/awwwards-sotd/floema/COVERAGE.md`. Inspiration only, nothing copied. Screenshots are private study notes and are not in the repo.

## Measured (from the script, 8 Dec 2026)

| | Desktop 1440 | Phone 390 |
|---|---|---|
| Libraries seen | Lenis, three.js | Lenis, three.js |
| Fonts loaded | Zimula | Zimula |
| Largest text | 57 px | 32 px |
| Colours by DOM area | #F2EFEA 63%, #241F21 27%, #FFFFFF 9% | #F2EFEA 52%, #EBE7DF 18%, #FFFFFF 12% |
| Page height | 16 screens, 7 sections | 18.8 screens |
| Animates at rest | yes | yes |
| Reduced-motion CSS present | yes | not recorded |
| Requests / weight | 148 / 18.8 MB | 152 / 18.6 MB |
| LCP / CLS (headless, indicative) | 1572 ms / 0.03 | 472 ms / 0.001 |
| Largest files | four .mp3 files of about 3.5 MB each, a 463 KB texture | |

Weight is browser-dependent (content-length as received in headless Chrome): a measuring aid, not proof. The Cookiebot banner covered the first screens in the script's screenshots, so the judgment below uses the 6 Dec coverage notes for visuals.

## Judgment

- **Idea**: a product catalogue as a calm field of objects, not a spectacle.
- **Structure**: floating photo field hero, then numbered full-screen category panels (Urban, Nature, RePlastic, Golf), product pages with a 3D colour viewer, lime footer. From the coverage notes; transitions are *inference*.
- **Palette**: canvas #F2EFEA, ink #241F21, one lime-yellow accent (consent button, footer); its page share was not measured.
- **Type**: one friendly grotesque (Zimula) throughout, 57 px display on desktop and 32 px on phone.
- **Motion**: photos drift at rest and Lenis smooths scroll; durations and easing not measured (*inference*).
- **3D / media**: three.js is present for product viewing; nothing heavy on the first screen.
- **Phone**: same content recomposed to a taller page (18.8 screens against 16).
- **Sound**: four 3.5 MB audio files are loaded; whether sound is opt-in was not checked.
- **Take**: numbered full-screen category chapters; one accent on a quiet canvas; 3D only where it sells the product.
- **Never take**: logo, photos, illustrations, copy, the Zimula font (licence unchecked), 3D models, code.
- **Against our rules**: 18.8 MB far exceeds the PREMIUM 8 MB own-file budget (audio is the cause); take the calm system, not the weight.
- **Where it goes**: `layout-grid-spacing` (chapter panels), `colour-systems` (one accent), `interactive-product-configurator` (viewer).
- **Credit line**: "Technique studied from floema.com (inspiration only, nothing copied)."
