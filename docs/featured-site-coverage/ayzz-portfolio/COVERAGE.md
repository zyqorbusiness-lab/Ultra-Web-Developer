# Coverage: ayzzthedesigner.framer.website (Ayaz's personal portfolio)

Captured 2026-12-06, cloud Chrome at 1920x993 (shots 1491x771 after
browser UI crop), signed out. Screenshots in [screenshots/](screenshots/),
top to bottom with overlap, 01.jpg to 06.jpg. Creator credit: Abdul
Mutakabar Ayaz (@ayzz.thedesigner). Page height 4,547 px at this width.
Framer site; earlier measurements in the
[site scroll study](../../../skills/designer-rules-ayzz-mahsa/references/site-scroll-study.md).

## Page structure observed (top to bottom)

- Top bar: name "ABDUL MUTAKABAR AYAZ", "UI/UX Designer", nav (Case
  Studies, Experience, Hire me), theme toggle.
- Hero: photo chip on a lime square, "Hey Ayaz here!", giant headline
  "I'm a UI/UX Designer with a touch of Motion Design in my DNA. Based in
  Germany.", "Hire Me" pill button, then a row of tool icons (After
  Effects, Procreate, Mailchimp, Framer, Figma, Photoshop, Illustrator,
  Notion, Slack and more).
- 01 Case Studies: 2-column grid of large rounded cards, each with title,
  category and an arrow button:
  1. Increasing user engagement Ed Tech App (iOS & Android App Design;
     "Thorignic Cloud" EdTech-FinTech, three phone screens)
  2. Redesigning Dooger - A User-Centric Approach (Website; e-commerce
     fashion on a laptop, orange on grey)
  3. Designing an A.I. Product (Web design; dark 3D scene, red glow)
  4. Digitizing the Pfand System (iOS & Android App Design; Pfandbank
     fintech, blue, two phones)
  5. Tafauta Events Management (iOS App; orange food/events app, two
     phones)
  6. Many Interactive Designs (Collection; glowing gradient text card
     "Design meets animation.")
- 02 Work Experience: UI/UX Designer, OneKode (Nov 2023 - June 2024);
  UI/UX Designer, MikWebSolutions (May 2021 - Sep 2023);
  Multi-Disciplinary Designer, Freelance (Jan 2019 - Feb 2021, agencies
  Socialate, MSVirtuals, TechHub Pakistan).
- Footer: "Let's Work Together" with a big circular HIRE ME button, links
  Instagram / Linkedin / Whatsapp, "AYZZ (c) AyzZTheDesigner 2024",
  "Made in Framer" badge.

## Animation and motion

Measured (Chrome computed styles, 2026-12-06):

- No CSS transitions or CSS animations on any element at capture time.
  All motion on this site is Framer's JS-driven inline-style animation,
  so per-effect durations and easings are not readable from stylesheets:
  unverified.

Observed (comparing the 6 section shots):

- The tool icon row under the hero shows different icons at different
  scroll positions, consistent with a continuous horizontal marquee.
  Speed and direction unverified.
- The circular footer button appears as an outline circle with an arrow
  at one scroll position and as a filled black "HIRE ME" disc lower down.
  The trigger (scroll-linked fill vs two states) is unverified.
- Near-white background rgb(245,248,253) and Framer-only scripts measured
  2026-12-05 and consistent with this pass.

Unverified this pass:

- Hover states (not pointer-tested), on-load intro (first shot taken
  after settle), theme toggle behaviour, case-study subpages (arrow links
  not opened), mobile layout.
