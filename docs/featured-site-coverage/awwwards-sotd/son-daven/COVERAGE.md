# Son Daven - coverage

**Awwwards:** https://www.awwwards.com/sites/son-daven - Site of the Day Jun 5, 2026, jury score 7.62/10 (verified 8 Dec 2026 with `award-refs.mjs verify`; award date read from its own Awwwards page on 8 Dec 2026)
**Note:** design notes by observation (screenshots and page reads in a cloud browser, 6 Dec 2026), not measured, except where a number is stated.
**Live site:** https://sondaven.com/ - "Son Daven - Курортний дизайн-готель у Яремче" (resort design hotel in Yaremche, Ukrainian Carpathians; Ukrainian-language site; note: the /en URL from the Awwwards listing serves a designed 404, the root URL works)
**Covered on:** 6 Dec 2026, desktop 1920x993, Chrome (cloud browser)
**Credits:** Site credited to [The First The Last](https://www.awwwards.com/thefirstthelast/) on the Awwwards listing. On-site: development by Y Development by Blago, build dates 2026-2029. Screenshots in `screenshots/` are of the live site, taken for study with credit.

## Views captured (long scroll page, ~40,500 px; 16 WebGL/canvas layers)

1. **Hero** (`screenshots/hero-hotel-render.png`): full-bleed dusk render of the hotel in a pine valley. Giant logotype "SON DAVEN" set in a barcode-stripe font (each letter built from vertical stripes - the site's signature device). Top bar: menu, АЕРОТУР (aero tour), centred wordmark, "ДІЗНАТИСЯ БІЛЬШЕ" pill. Left: "ІНВЕСТИЦІЙНИЙ ПРОЄКТ" (investment project); right: investor stats "до 10% прогнозована дохідність річних" (up to 10% forecast annual yield), "до 30% потенціал капіталізації" (up to 30% capitalization potential). Bottom-left serif headline "КУРОРТНИЙ ДИЗАЙН-ГОТЕЛЬ У ЯРЕМЧІ"; meta row: Яремче, Івано-Франківськ / Y Development by Blago / Терміни будівництва 2026-2029; circular "ІНВЕСТУВАТИ У SON DAVEN" CTA bottom-right.
2. **Barcode nature scene** (`screenshots/barcode-forest-bears.png`): a scroll-driven scene rendered ENTIRELY in the barcode-stripe style - vertical stripes of varying length/density form a pine forest, mountains and two bears, tan on near-black. The stripes appear to grow/shift with scroll (scroll-driven canvas; timings unverified).
3. **Location statement** (`screenshots/location-serif-statement.png`): near-black section, huge tan high-contrast serif "ЛОКАЦІЯ ДЕ ГОРИ ГОВОРЯТЬ" ("Location - where the mountains speak"), dark topographic map with walking-distance POI pins (Парк «Карпати в мініатюрі» 3 км, водоспад Пробій, парк легенд «ГЕДЗЬО», ресторан-музей «Гуцульщина»), intro copy and a tan "КОНСУЛЬТАЦІЯ" pill.
4. **Seasons drag section** (`screenshots/seasons-drag-control.png`): barcode-stripe mountain art top and side, a drag control in the centre - "УТРИМУЙТЕ ТА ПЕРЕМІЩАЙТЕ" (hold and drag) with a sun icon knob on a dotted arc - that appears to scrub between seasons/day states (not dragged in this pass - unverified). Serif statement "УЛІТКУ ЯРЕМЧЕ ВІДКРИВАЄ БЕЗЛІЧ ПРИГОД: ХАЙКІНГ, РАФТИНГ, ФЕСТИВАЛІ ТА ГАСТРОНОМІЧНІ МАНДРІВКИ" (in summer Yaremche opens countless adventures: hiking, rafting, festivals, gastro tours). Tan "СТАТИ ІНВЕСТОРОМ" pill.
5. **Footer** (`screenshots/footer-barcode-building.png`): the hotel building itself rendered as a giant barcode-stripe illustration across the footer, contact row: phone +380 63 510 1101, SALE@SONDAVEN.COM, sales-office addresses, Facebook/YouTube round icons. Same top chrome persists.
6. **Designed 404** (`screenshots/designed-404-page.png`): the /en path (linked from Awwwards) serves a full designed 404: tan panel wrapped by an animated circular barcode-stripe ring, "СТОРІНКУ НЕ ЗНАЙДЕНО" (page not found), "ЗДАЄТЬСЯ, ВИ ЗБИЛИСЯ ЗІ СТЕЖКИ" (seems you lost your way), "ПОВЕРНУТИСЯ ДОДОМУ" pill. Even the error page is on-brand.

## Animation / motion notes

- **Barcode-stripe scroll scenes**: whole illustrations (forest, bears, mountains, the building) are drawn from vertical stripes that animate with scroll position - a single visual device carried through the entire site, including the logo font and the 404 ring. Scroll-driven; per-scene timings/easings not measured.
- **Drag-to-scrub seasons control** ("hold and drag" sun knob on a dotted arc) - interaction present, not exercised (unverified what it changes).
- **Weight warning (honest)**: the page runs 16 canvas layers and ~40,500 px of scroll; the tab's renderer CRASHED once mid-scroll during capture (recovered on reload, deep sections captured after). Heavy even on a server GPU-less Chrome - performance budget notes apply.
- Direct scrollTo jumps rendered sections in settled states; reveal triggers/delays unverified.

## Design / UI / UX notes

- **One device, total commitment**: the barcode stripe is the logo font, the illustration style, the loader ring, the footer art - a whole brand world from one rule (vertical stripes modulated by an image).
- **Two-colour discipline**: tan-on-near-black for story sections; full-colour renders only where the property photo must sell. Tan = the brand's "gold".
- **Type pairing**: a wide futuristic sans for labels/UI (matches the barcode logotype's techy feel) against a high-contrast serif for emotional statements - tech vs. poetry.
- **Investor-first content structure**: the hero sells yield numbers (10% / 30%) before romance; location -> seasons/lifestyle -> investor CTA. Real-estate funnel, top-tier craft.
- **Designed 404**: the error page keeps the stripe ring and tone - no dead ends in the brand.

## Unverified

- All animation timings/easings; what the seasons drag control changes; АЕРОТУР (aero tour) feature - likely a drone/video tour, not opened.
- Whether an English version exists (the /en link 404s); mobile layout; hover states; reduced-motion handling.
- Section coverage between scrollY 14,000-26,000 is thinner than planned because the renderer crashed once on this very heavy page.
