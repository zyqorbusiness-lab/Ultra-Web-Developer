# attio.com - full-page coverage

**Site:** https://attio.com/ (Attio, CRM platform, Attio Ltd)
**Where it appears:** Instagram reel by Mahsa (@uidesignmahsa), reel ID `DfaGU0fFe86` ("your design looks basic"), shown on screen as an example of good, calm design.
**Covered on:** 6 Dec 2026, desktop 1920x993, Chrome (cloud browser).
**Credits:** Site and product by Attio. Featured in Mahsa's reel as reference material. Screenshots in `screenshots/` are of Attio's own site, taken for study with credit.

## Section-by-section (scroll order)

1. **Announcement bar + nav** (`cloud-browser-20261206-023959.png`): black top bar "The new architecture for agentic revenue is here ->". Sticky white nav: attio wordmark, Platform / Resources / Developers / Customers / Pricing, Sign in, black "Start for free" pill.
2. **Hero**: small pill link "GTM lessons from Elena Verna and more ->", then the headline "Welcome to agentic revenue." in large tight-tracking black sans, grey subline, two buttons ("Talk to sales" outline, "Start for free" solid). Below, the hero visual is a full product mock: the Attio app in a macOS window, showing an AI chat ("How do I win my deal with GreenLeaf?" / "Thinking..."), meeting recap, transcript with speakers, and a pipeline chat with "@Attio". The product UI IS the hero image.
3. **Platform section with sticky tab list** (`cloud-browser-20261206-024002.png`, `...-024004.png`): "The intelligent system that never sleeps." A left rail lists five motions (Build pipeline, Convert leads, Run sales motions, Forecast revenue, Retain and expand); the active item highlights as you scroll while the right side swaps the matching visual: workflow canvas (Trigger "Record created" -> "Web agent" -> "Custom agent" -> If/Else -> "Enroll in sequence"), outreach, forecast chart, retention cards.
4. **Feature card pairs** (`cloud-browser-20261206-024010.png`): two-column cards with short black statement headlines and grey support lines: "Spot the shift early." (signal cards: "+42% seats", "Changed roles", "New funding round $250M") and "The move's ready. You make the call." (AI-drafted email suggestion cards). Stacked bar chart card (Healthy / Watch / At risk by month) above.
5. **Scale section** (`cloud-browser-20261206-024022.png`): dotted-grid canvas with a thin drawn curve rising across it, "Build to scale" blue pill, "Run at any scale. Production-grade for your team and agents.", stat counters (2M MCP tool calls/month visible, more blurred while animating in).
6. **Final CTA + footer** (`cloud-browser-20261206-024029.png`): the page flips to DARK for the close: CTA band ("Talk to sales" / "Start for free") over a fine vertical-line texture, then a full footer: attio wordmark, five link columns (Platform, Import from, Apps, Resources, Company), legal row "(c) 2026 Attio Ltd. All rights reserved." plus Services Agreement / Privacy Policy / LLMs / Cookie settings / Your Privacy Choices.

## Animation / motion notes (observed live)

- **Standard document scroll** (no Lenis/hijack: body overflow visible, window scrolls normally, page height ~17784px). Contrast with two26.studio, which is a full Lenis setup.
- **Scroll-linked section swapping**: the Platform section pins its left tab list and cross-fades the right-hand product visual as each motion becomes active. Trigger: scroll position; per-item timing not measured.
- **Fade/translate reveals**: section headlines and cards rise and fade in on entering the viewport (single-shot reveals, no replay on scroll-back observed). Durations/easing not measured.
- **Stat counters** in the scale section animate up as they enter view (the blurred "0.0B" in the screenshot is mid-animation).
- **Live-typing hero mock**: the hero product window plays a looping scripted sequence (chat question, "Thinking..." state, transcript, pipeline answer) - the demo itself is motion content. Loop timing not measured.
- **Light-to-dark page flip**: the final CTA + footer switch the whole page to a dark theme, a hard section boundary rather than a transition.

## Design / UI / UX notes

- **The calm Mahsa points at**: near-white background, one black, one blue accent, grey support text, generous white space, no gradients, no glass, no decorative illustration. The restraint is the style.
- **Product-as-hero**: instead of an abstract visual, the hero is the actual app UI running a scripted scenario. The site sells by showing the product working.
- **Statement headlines**: every feature headline is a short declarative sentence ("Spot the shift early.", "The move's ready. You make the call."), never a feature name. Support copy is one line, grey.
- **Consistent radius and 1px borders**: every card, pill and mock window uses the same corner radius language and hairline borders - the system feel Mahsa teaches (spacing and radius tokens, not one-offs).
- **Typography**: one geometric sans across the whole site; hierarchy by size and weight only, black for statements, grey for support.
- **Trust order**: announcement -> pitch -> product -> motions -> proof features -> scale -> CTA -> full footer sitemap.

## Unverified

- Exact trigger offsets, delays, durations and easing curves of the reveals and section swaps (not frame-measured).
- Hover states on nav, buttons and cards (not pointer-tested).
- The cookie banner was left up (bottom-left in every shot); the page behind it is unaffected.
- Subpages (Platform, Customers, Pricing, etc.) not opened; homepage only.
- Mobile layout not checked.
- Whether Mahsa endorses or merely shows the site: the reel presents it as a good-design example; no affiliation.
