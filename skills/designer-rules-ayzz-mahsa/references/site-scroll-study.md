# Site scroll study (measured 5 Dec 2026)

Method: opened each site in Google Chrome 157 (headless, via playwright-core) at 1440x900,
read the DOM and computed styles with a script, then took 12 screenshots at even scroll
steps and viewed them. No images are committed to this repo; these are our own text notes.
"Measured" lines come from the live page that day. "Our reading" lines are our
interpretation, not the creators' words. Sites change; re-measure before quoting numbers.

## zzstudio.design (Ayaz's agency, ZzStudio)

Measured:
- Framer site (framerusercontent main script, `data-framer` attributes). Page height 5,989 px.
- Background pure black `rgb(0,0,0)`. Fonts: Geist and Geist Mono.
- No GSAP, ScrollTrigger, Lenis or THREE globals. Exactly one `<canvas>` element, no `<video>`.
- Only one `h1` in the whole document: the hero sentence. Everything else is styled divs.
- Third-party scripts: Google Tag Manager, Google Analytics, Framer events.

Seen while scrolling:
- The left column (about 30 percent of the width) never moves: logo, Home/Contact links,
  the hero sentence "Immersive design + development for future-proof brands.", one lime
  button "Book a 30-min call", a "trusted by" logo row, and a numbered services list
  (01 Websites design, 02 Web development, 03 Brand identity, 04 UI/UX design, 05 Pitch decks).
- The right column scrolls through project mockups: each project is a website shown on a
  device frame (monitor, laptop, phone) placed on a dramatic material background
  (black rock, sky with clouds, orange and blue stripes, red glow).
- Every project card carries a small uppercase mono corner tag with the brand name and
  category, like "REYVA SOCIAL - MEDIA AGENCY" or "MOOL LABS - LUXURY SKINCARE".
- Near the end: a stats row (50+ marketing campaigns completed, 98% client satisfaction,
  75% average increase in search visibility) and a team strip with avatars.
  These numbers are ZzStudio's own claims; we cannot verify them.

Our reading:
- The fixed left column means the pitch and the booking button stay on screen the whole
  time while proof scrolls past. Structure does the selling.
- Device mockups on photographed or 3D-textured stages make each project read like a
  product shot, not a flat screenshot.
- The whole animated feel comes from Framer scroll effects, not from a hand-written
  animation library.

## ayzzthedesigner.framer.website (Ayaz's personal portfolio)

Measured:
- Framer site. Page height 4,547 px. Background `rgb(245,248,253)` (near-white with a
  blue tint), text black.
- Fonts: Inter Tight, Overused Grotesk (Medium and Regular), Inter Light.
- Headings in DOM order: "I'm a UI/UX Designer with a touch of Motion Design in my DNA.
  Based in Germany.", "Case Studies", "Work Experience", "Let's Work Together".
- No GSAP, ScrollTrigger, Lenis or THREE. No canvas, no video. Scripts are only Framer's own.

Seen while scrolling:
- Top bar: full name "Abdul Mutakabbar Ayaz", role "UI/UX Designer", links Case Studies,
  Experience, Hire me.
- Hero: avatar photo, "Hey, Ayaz here!", the DNA sentence above, one "Hire Me" button,
  then a row of tool icons (Notion, Slack, After Effects, Framer, Figma, Photoshop and
  similar).
- Case Studies: a two-column card grid. Each card is a large mockup image (phones, laptop)
  with the project title and a category tag under it, plus an arrow button. Projects shown:
  an EdTech app, the Dooger e-commerce redesign, an AI product, the Pfand deposit system
  app, the Tafauta events app, and a collection card that is only the line "Design meets
  animation." in glowing type on black.
- Work Experience: a dated list (UI/UX Designer at OneKode Nov 2023 - Jun 2024, UI/UX
  Designer at MikWebSolutions May 2021 - Sep 2023, Multi-Disciplinary Freelance Designer
  Jan 2019 - Feb 2021), each with a short responsibility paragraph.
- Footer: "Let's Work Together" with a large circular arrow button, then Instagram,
  LinkedIn and WhatsApp links, and a "Made in Framer" badge.
- His page has typos ("engagment", "Managment"). We quote them as-is and do not copy them.

Our reading:
- The portfolio is deliberately plain: one static page, work first, no scroll tricks at
  all. The only motion-themed element is the "Design meets animation." card.
- Contrast with the agency site is the lesson: the agency page sells with immersion, the
  personal page sells with clarity and speed.

## mavelo.io (Mahsa's design subscription, Mavelo)

Measured:
- Framer site. Page height 10,736 px, the longest of the three. Background
  `rgb(240,240,240)`, text black. Font: Inter only.
- Lenis smooth scrolling is active (`.lenis` class on the page). No GSAP, ScrollTrigger
  or THREE. No canvas, no video.
- Third-party scripts: Cal.com embed (booking), Cloudflare insights, Framer events.
- All eight section headings captured: "All The Design You Need. One Monthly Rate." /
  "One Subscription, Every Discipline." / "Getting Design Done, Better." / "Selected
  Work." / "More Design, Fewer Headaches." / "Success Stories." / "Flexible Plans For
  Every Stage." / "Questions? Answers."

Seen while scrolling:
- Sticky top nav (Home, Services, Projects, Pricing, Reviews, plus a dark "Get started"
  button) stays on screen for the whole page.
- Hero: green "2 slots available this month" pill, the headline with its second half in
  mid grey, subline, two buttons (Book an intro call, View Pricing), a "Trusted by 100+
  businesses" avatar and stars row, then a client logo strip. These are Mavelo's claims.
- An about sentence where some words are full black and the rest mid grey, so the eye
  reads the bold spine first: "No calls, no scoping, no surprises."
- Services as numbered cards 001/002/003 (Brand Identity, Web Design, Development), each
  with a "What's included" block and a mockup image.
- Process "Getting Design Done, Better.": three steps (Subscribe, Request, Receive), then
  a stats strip (projects delivered, 4.9/5 client rating, 100+ brands launched, 7+
  awards). Claims, unverified.
- Selected Work: two-column cards with full-page mockups (Fleknote, Stackwise, Genesy,
  Etery) each with name and category under the image.
- Benefits: a six-card grid (Predictable Pricing, Fast Turnarounds, Unlimited Requests,
  Design Portal, Top-Tier Quality, Problem Solving).
- Reviews: testimonial cards with star ratings and named quotes. Claims, unverified.
  Then a stats row (8+ years, 81% client satisfaction, 78+ happy clients, 164+ projects).
- Pricing: two cards, Standard at $2,995/mo (light) and Pro at $4,495 (dark, visually
  louder), each with a feature list and a full-width button.
- FAQ: an accordion of eight questions.
- Footer: a repeating "Book An Intro Call" marquee line, then a giant "MAVELO" wordmark
  filling the width.

Our reading:
- The page is a sales funnel in a fixed order: problem, offer, services, process, proof,
  benefits, reviews, pricing, FAQ, call to action. Nothing is out of order.
- Lenis smooth scroll is what makes a 10,736 px page feel gliding instead of heavy. One
  small library, big perceived difference.
- The dark Pro card against light siblings shows how to mark the recommended tier with
  contrast alone.

## What the three sites share (measured)

- All three are Framer sites. None of them loads GSAP, ScrollTrigger or THREE. The
  "award site" feel comes from Framer's built-in scroll effects, plus Lenis on Mavelo.
- One accent colour per site (lime on black at ZzStudio, near-black pills on grey at
  Mavelo, black on blue-tinted white at the portfolio), everything else neutral.
- One scarcity or trust signal above the fold (slots pill, trusted-by row) and one
  booking action.
- Mockups always sit inside device frames or staged scenes, never as bare screenshots.

## Still not checked

Hover states, page speed, mobile layout, subpages, accessibility. Screenshots were viewed
but are not committed (repo policy: text notes only).
