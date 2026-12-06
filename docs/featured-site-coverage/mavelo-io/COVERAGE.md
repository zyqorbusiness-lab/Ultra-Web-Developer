# Coverage: mavelo.io (Mahsa's design subscription, Mavelo)

Captured 2026-12-06, cloud Chrome at 1920x993 (shots 1491x771 after
browser UI crop), signed out. Screenshots in [screenshots/](screenshots/),
top to bottom with overlap, 01.jpg to 12.jpg. Creator credit: Mahsa
Nasiri (@uidesignmahsa). Page height 10,744 px at this width. Framer
site with Lenis smooth scroll; earlier measurements in the
[site scroll study](../../../skills/designer-rules-ayzz-mahsa/references/site-scroll-study.md).
Claims on the page (client counts, ratings, awards) are Mavelo's own and
were not verified.

## Page structure observed (top to bottom)

- Nav: Mavelo logo, Home / Services / Projects / Pricing / Reviews, black
  "Get started" pill.
- Hero: dashed "2 SLOTS AVAILABLE THIS MONTH" pill, headline "All The
  Design You Need. One Monthly Rate." (second half in grey), sub-line,
  black "Book an intro call" + "View Pricing" pills, avatar cluster with
  "Trusted by 100+ businesses". Right: two stacked project mockup cards
  (laptop on red box, banking app on laptop).
- Logo strip: admoji, BLUEBANC, tinder, ZARA, StackTrading, Instantly,
  RedBull, admoji again (cut at both edges: a continuous marquee).
- /002 ABOUT: one big statement paragraph ("Hiring designers takes
  months... no surprises." with the last word in grey), "See how it
  works" pill.
- /003 SERVICES "One Subscription, Every Discipline.": alternating
  text/image cards - 001 BRAND IDENTITY "Identities That Get Remembered",
  002 WEB DESIGN "Design That Moves Users", 003 DEVELOPMENT "Builds That
  Ship In Days" with a "What's included" chip row (FRAMER DEV, CMS
  INTEGRATION, ANIMATIONS, INTEGRATIONS repeating - marquee).
- /004 PROCESS "Getting Design Done, Better.": three cards - 01 Subscribe,
  02 Request, 03 Receive. Then a stats marquee row (Projects Delivered,
  4.9/5 Client Rating, 100+ Brands Launched, 7+ Awards Won At CSS Design
  Awards, 10+ Features - cut at both edges).
- /005 OUR WORK "Selected Work.": 2-column project cards - Fieldnote
  (AI & SaaS), Stackwise (AI & SaaS), a skincare product page (Folio),
  an AI helpdesk page, Genesy (Technology & SaaS), Etery (E-commerce) -
  then a "View all projects" pill.
- /006 BENEFITS "More Design, Fewer Headaches.": 6 cards - Predictable
  Pricing, Fast Turnarounds, Unlimited Requests, Design Portal, Top-Tier
  Quality, Problem Solving.
- /007 REVIEWS "Success Stories.": 6 review cards with photos, names and
  roles (Jared Kim, Maya Collins, Jesse Leigh, Benjamin Daul, Michael
  Joseph, Amy Louise), then a stats row: 10+ Years, 99% Client
  satisfaction, 95+ Happy clients, 200+ Projects Delivered.
- /008 PRICING "Flexible Plans For Every Stage.": Standard $2,995/mo
  (light card, "Start your project") and Pro $4,495 (dark card, "Join
  the subscription"), footnote row: AVG. 48 HOUR DELIVERY, PAUSE ANYTIME,
  ASYNC COMMUNICATION.
- /009 FAQS "Questions? Answers.": 8 accordion items (subscription model,
  task kinds, speed, tools, request count, cancel/pause, unhappy with a
  design, ownership).
- A giant "Book An Intro Call" text strip, cut at both edges (marquee).
- Footer: navigation, resources (Privacy Policy, Terms of Service),
  LinkedIn, a viewport-wide MAVELO wordmark, "(c)2026 MAVELO".
- A floating black "Book a Call" pill sits bottom-right on every shot
  after the hero.

## Animation and motion

Measured (Chrome computed styles, 2026-12-06):

| Element | Trigger | Delay | Duration | Movement / easing |
|---|---|---|---|---|
| Content wrapper DIV | scroll into view | 0s | 0.9s | transform, cubic-bezier(0.22, 1, 0.36, 1) - a long smooth ease-out rise |
| Nav/text links | hover (declared; not pointer-tested) | 0s | 0.4s | color, cubic-bezier(0.44, 0, 0.56, 1) |
| html element | - | - | 0.001s overflow transition | Lenis smooth-scroll plumbing, not a visible effect |

Observed (comparing the 12 section shots):

- Three continuous marquees: the hero logo strip, the "What's included"
  chip row, and the stats row - all cut mid-item at both edges at every
  scroll position. Speed/direction unverified.
- The giant "Book An Intro Call" strip near the footer is also cut at
  both edges (marquee).
- Lenis smooth scrolling is active (`.lenis` class, measured
  2026-12-05 and consistent with this pass). No GSAP/THREE/canvas/video.
- The floating "Book a Call" pill is absent on the first (hero) shot and
  present on all later shots: it appears after scrolling starts. Exact
  trigger threshold and entry animation unverified.

Unverified this pass:

- Hover visuals (declared transitions only, no pointer test), on-load
  intro, FAQ accordion open animation, "View all projects" and subpages,
  mobile layout, whether the headline grey-half or any text has a
  scroll-linked colour effect.
