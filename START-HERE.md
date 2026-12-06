# START HERE

For an AI agent working in this repo. Read this page first, then follow the steps in order. Every link below is a real file in this repo. Each line says what the part does and when to use it.

The owner's rules outrank everything here: [docs/owner-rules.md](docs/owner-rules.md). Short version: structure, colour theory, UI/UX and animation come first; the result must not look AI-made; nothing is "done" until the quality gate passes and the owner has seen screenshots or video.

The website-building steps below run in real process order: **strategy -> references -> structure -> colour theory -> typography -> layout -> motion -> build -> quality gate -> delivery**. Do not start colour or layout before the strategy and structure are written down.

## Repo map: kya hai / kab use kare (every top-level folder and root file)

### Folders

- [skills/](skills/README.md): saare 59 design/build skills yahan hain, har ek ka apna SKILL.md. Kab use kare: jab bhi koi page, hero, colour, motion ya client kaam ho, pehle yahan ka matching skill kholo.
- [components/](components/README.md): 37 ready-made animated components (plain HTML/CSS/JS). Kab use kare: koi naya UI piece banana ho to pehle yahan se uthao, phir customise karo; scratch se mat likho.
- [docs/](docs/README.md): saari studies, references, QA checklists aur notes. Kab use kare: reference dhundhna ho, taste dekhna ho, ya quality gate pass karna ho.
- [docs/featured-site-coverage/](docs/featured-site-coverage/INDEX.md): un websites ka full study jo do reference accounts ke reels mein dikhi hain, plus Awwwards Sites of the Month ki ongoing study (owner ne scope top-100 best rakha hai; 48 of the top-100 covered (+24 out-of-set studies kept) - poori list neeche "Covered award sites" section mein). Kab use kare: award-level site ka structure aur motion dekhna ho.
- [docs/taste-profile/](docs/taste-profile/TASTE-PROFILE.md): owner ki taste profile, 148 matched sites, aur 14 reference photos. Kab use kare: naye project ke liye 3-5 references chunne hon.
- [assets/](assets/): ready design assets - colour palettes, fonts, glass styles, HDRI lighting. Kab use kare: build mein real colour/font/lighting asset chahiye ho, koi paid source ke bina.
- [library/](library/README.md): owner ka personal component library system (apne saved UI pieces, template ke saath). Kab use kare: apna banaya hua component save karna ho ya reuse karna ho.
- [showcase/](showcase/README.md): 5 full example builds (portfolio, redesigns) jo dikhate hain skills ko action mein. Kab use kare: dekhna ho ki ek finished premium build kaise lagti hai, ya naye build ka starting point chahiye ho.
- [examples/](examples/react-framer-motion/README.md): React + Framer Motion starter. Kab use kare: project React mein ho to vanilla ke bajaye yahan se shuru karo.
- [guidance/](guidance/README.md): vendored platform guidance (third-party, search/scan scripts ke saath). Kab use kare: `npm run guidance -- search "<pattern>"` se UI pattern ka guidance chahiye ho.
- [tests/](tests/): saare test files (smoke, regression, components, fixtures). Kab use kare: `npm test` chalane se pehle ya koi naya feature add karne par test yahan daalo. Tests sirf local chalte hain.
- [tools/](tools/): repo ke utility scripts - validate.mjs (repo health check), link checker, credits builder. Kab use kare: commit karne se pehle `node tools/validate.mjs` zaroor chalao.
- [vendor/](vendor/): vendored JS libraries - GSAP, ScrollTrigger, Lenis, three.js, Matter.js. Kab use kare: animation/3D ke liye inhi local copies se link karo; CDN se mat lao, offline kaam karna ho to bhi.
- [.github/disabled/](.github/disabled/ci.yml.disabled): parked CI workflow (ci.yml.disabled). Kab use kare: abhi nahi - CI band hai, checks local hain. Wapas chalu karna ho to file ko .github/workflows/ mein move karo.

### Root files

- [README.md](README.md): repo ka public face - kya hai, kaise use kare. Kab use kare: GitHub par pehli baar aane wala yehi dekhta hai.
- [AGENTS.md](AGENTS.md): AI agent ke kaam karne ke rules. Kab use kare: koi bhi agent is repo mein kaam shuru kare.
- [WORKFLOW.md](WORKFLOW.md): build loop - brief, design, build, measured QA, ship. Kab use kare: har build ke process ke liye.
- [SKILL.md](SKILL.md) + [skill.yaml](skill.yaml): is repo ko khud ek skill ki tarah describe karte hain. Kab use kare: repo ko skill system mein load karna ho.
- [CHANGELOG.md](CHANGELOG.md): kya badla, kab badla. Kab use kare: naya version ya update note karna ho.
- [CREDITS.md](CREDITS.md) + [NOTICE](NOTICE) + [LICENSE](LICENSE): credits, third-party notices, licence. Kab use kare: koi bhi vendored/reused material add ho to credit yahan update karo.
- [package.json](package.json): npm scripts (test, guidance). Kab use kare: `npm test` ya `npm run guidance` chalana ho.
- [favicon.svg](favicon.svg): repo ka favicon. Kab use kare: showcase/library pages ka icon.

## Covered award sites: SOTM study (48 of the top-100 set covered; 24 more out-of-set studies kept)

Sites of the Month study. The owner set the scope to the top 100 of the 206 sites: the overall best 100 in one ranking by Awwwards SOTD score (ties by archive row), not "already covered + best uncovered". Progress: 48 of the 100 covered, 52 to go; 24 earlier studies fall below the cut, are kept as files but marked "out of the top-100 set" below and not counted. Selection criteria and the ranked list: INDEX. Every covered site gets a folder under [docs/featured-site-coverage/awwwards-sotm/](docs/featured-site-coverage/awwwards-sotm/INDEX.md) with its own screenshots (credited), animation notes and an unverified list. Quality filter: only genuinely good patterns are borrowable; weak findings stay in the coverage docs as observations. Every new covered site is added here in the same batch. Full queue and per-site status: [INDEX.md](docs/featured-site-coverage/awwwards-sotm/INDEX.md).

- #1 [santioni-spirits](docs/featured-site-coverage/awwwards-sotm/santioni-spirits/COVERAGE.md) — SOTD Oct 5, 2026. Key notes: Two-mood brand system; Product-over-giant-type; Typography.
- #2 [why-zero](docs/featured-site-coverage/awwwards-sotm/why-zero/COVERAGE.md) — SOTD Sep 7, 2026. Key notes: Concept first; Palette; Typography. (Out of the top-100 set: file kept, not counted.)
- #3 [era-residence](docs/featured-site-coverage/awwwards-sotm/era-residence/COVERAGE.md) — SOTD Aug 31, 2026. Key notes: Palette as brand; Type system; Composition devices. (Out of the top-100 set: file kept, not counted.)
- #4 [lama-lama-2](docs/featured-site-coverage/awwwards-sotm/lama-lama/COVERAGE.md) — SOTD Jul 20, 2026. Key notes: One-font bravado; Dark world, one spectacle; Floating pill navigation instead of a top bar; the motto text inside it swaps per page. (Out of the top-100 set: file kept, not counted.)
- #5 [son-daven](docs/featured-site-coverage/awwwards-sotm/son-daven/COVERAGE.md) — SOTD Jun 5, 2026. Key notes: One device, total commitment; Two-colour discipline; Type pairing. (Out of the top-100 set: file kept, not counted.)
- #6 [floema](docs/featured-site-coverage/awwwards-sotm/floema/COVERAGE.md) — SOTM May 2026 / SOTD May 13, 2026. Key notes: Calm, product-first system; Pill UI language; Numbered category index. (Out of the top-100 set: file kept, not counted.)
- #7 [oryzo-ai](docs/featured-site-coverage/awwwards-sotm/oryzo-ai/COVERAGE.md) — SOTD Apr 13, 2026. Key notes: Satire as structure; Design-tool chrome as ornament; Two-tone discipline. (Out of the top-100 set: file kept, not counted.)
- #8 [gq-ap-the-extraordinary-lab](docs/featured-site-coverage/awwwards-sotm/gq-ap-the-extraordinary-lab/COVERAGE.md) — SOTD Mar 26, 2026. Key notes: Sponsored content as cinema; Heritage -> product arc; Restraint in chrome. (Out of the top-100 set: file kept, not counted.)
- #9 [the-renaissance-edition](docs/featured-site-coverage/awwwards-sotm/the-renaissance-edition/COVERAGE.md) — SOTD Feb 9, 2026. Key notes: One metaphor, total commitment; Chapter index as navigation; Drop caps and manuscript texture.
- #10 [brunos-portfolio](docs/featured-site-coverage/awwwards-sotm/brunos-portfolio/COVERAGE.md) — SOTM Jan 2026; SOTD Jan 21, 2026. Key notes: The portfolio IS the game; Click-to-start gate; Hand-written UI on a 3D canvas.
- #11 [mindmarket](docs/featured-site-coverage/awwwards-sotm/mindmarket/COVERAGE.md) — SOTD Dec 29, 2025. Key notes: Corporate B2B content in consumer-brand clothes; Floating pill navigation; Two illustration registers. (Out of the top-100 set: file kept, not counted.)
- #12 [lando-norris](docs/featured-site-coverage/awwwards-sotm/lando-norris/COVERAGE.md) — SOTD Nov 17, 2025. Key notes: Two-color discipline; Content taxonomy as the headline; Signature as brand mark.
- #13 [ponpon-mania](docs/featured-site-coverage/awwwards-sotm/ponpon-mania/COVERAGE.md) — SOTD Oct 22, 2025. Key notes: Radical restraint on home; Metaphor consistency; Lowercase blobby wordmark + giant lowercase grotesque. (Out of the top-100 set: file kept, not counted.)
- #14 [terminal-industries](docs/featured-site-coverage/awwwards-sotm/terminal-industries/COVERAGE.md) — SOTD Sep 3, 2025. Key notes: Two visual registers, one story; Self-selection cards; Restrained CTA grammar. (Out of the top-100 set: file kept, not counted.)
- #15 [cartier-watches-wonders-2025](docs/featured-site-coverage/awwwards-sotm/cartier-watches-wonders-2025/COVERAGE.md) — SOTD Aug 18, 2025. Key notes: The boutique IS the site; Near-zero chrome; Sound as a first-class layer. (Out of the top-100 set: file kept, not counted.)
- #16 [tracing-art](docs/featured-site-coverage/awwwards-sotm/tracing-art/COVERAGE.md) — SOTD Jul 22, 2025. Key patterns: Giant contextual typography behind the artifact; Floating artifact field around centered story text; Dataset-as-object hero visual. (Out of the top-100 set: file kept, not counted.)
- #17 [montfort](docs/featured-site-coverage/awwwards-sotm/montfort/COVERAGE.md) — SOTD Jun 23, 2025. Key notes: see coverage notes. (Out of the top-100 set: file kept, not counted.)
- #18 [anime-js](docs/featured-site-coverage/awwwards-sotm/anime-js/COVERAGE.md) — SOTM May 2025; SOTD May 6, 2025. Key patterns: Dogfood hero; Product-as-content; Make the technical claim physical. (Out of the top-100 set: file kept, not counted.)
- #19 [navigate](docs/featured-site-coverage/awwwards-sotm/navigate/COVERAGE.md) — SOTD Apr 16, 2025. Key patterns: Custom icons set inline inside giant headline type, replacing the nouns they depict; Two-color brand system; Footer as a bento grid.
- #20 [siena-film-foundation](docs/featured-site-coverage/awwwards-sotm/siena-film-foundation/COVERAGE.md) — SOTD Mar 18, 2025. Key patterns: Cinema metaphor carried through chrome; One strong accent page; Arched.
- #21 [dropbox-brand](docs/featured-site-coverage/awwwards-sotm/dropbox-brand/COVERAGE.md) — SOTD Feb 12, 2025. Key patterns: The guidelines ARE the design; Blueprint-grid canvas as the unifying background across pages; Editor artifacts as decoration. (Out of the top-100 set: file kept, not counted.)
- #22 [immersive-garden-website](docs/featured-site-coverage/awwwards-sotm/immersive-garden-website/COVERAGE.md) — SOTM Jan 2025; SOTD Jan 7, 2025. Key patterns: Signature material; Menu as a cinematic transition; Preloader as brand moment.
- #23 [david-whyte-experience](docs/featured-site-coverage/awwwards-sotm/david-whyte-experience/COVERAGE.md) — SOTD Dec 31, 2024. Key patterns: Watercolor as the whole visual system; Poetry delivered as scroll chapters; Restrained palette. (Out of the top-100 set: file kept, not counted.)
- #24 [thelinestudio-com](docs/featured-site-coverage/awwwards-sotm/thelinestudio-com/COVERAGE.md) — SOTD Nov 5, 2024. Key patterns: The studio's own animation IS the imagery; Giant slab wordmark as structural element; Broadcast-style top bar. (Out of the top-100 set: file kept, not counted.)
- #25 [kriss-ai](docs/featured-site-coverage/awwwards-sotm/kriss-ai/COVERAGE.md) — SOTD Oct 24, 2024. Key patterns: Product metaphor as 3D diorama; One atmosphere everywhere; Rotating audience word. (Out of the top-100 set: file kept, not counted.)
- #26 [watson](docs/featured-site-coverage/awwwards-sotm/watson/COVERAGE.md) — SOTD Sep 12, 2024. Key patterns: Superscript numbering as information architecture; Inline image chips inside display type; Mixed type voices. (Out of the top-100 set: file kept, not counted.)
- #27 [zentry](docs/featured-site-coverage/awwwards-sotm/zentry/COVERAGE.md) — SOTM Aug 2024; SOTD Aug 28, 2024. Key patterns: A named cosmology of products; Product cards as oversized rounded panels with custom blocky logotypes and monospace descriptions; Manifesto-first hero. (Out of the top-100 set: file kept, not counted.)
- #28 [igloo-inc](docs/featured-site-coverage/awwwards-sotm/igloo-inc/COVERAGE.md) — SOTD Jul 23, 2024. Key patterns: Connect-the-dots loader that becomes the hero; Single-scene storytelling on a fixed canvas; HUD framing.
- #29 [slosh-seltzer](docs/featured-site-coverage/awwwards-sotm/slosh-seltzer/COVERAGE.md) — SOTM Jun 2024; SOTD Jun 5, 2024. Key patterns: Age gate as brand theater; Circular stamp loader with a percent counter; Maximalist single-color commitment. (Out of the top-100 set: file kept, not counted.)
- #30 [inkfish](docs/featured-site-coverage/awwwards-sotm/inkfish/COVERAGE.md) — SOTM May 2024; SOTD May 23, 2024. Key patterns: Portfolio as instrument panel; Work Hover as instant preview; Numbered index. (Out of the top-100 set: file kept, not counted.)
- #31 [akaru-2](docs/featured-site-coverage/awwwards-sotm/akaru-2/COVERAGE.md) — SOTM Apr 2024; SOTD Apr 1, 2024. Key patterns: One color per category; Page tints to the project; Oversized condensed wordmark as hero with a one-line intro, not a headline claim.
- #32 [bennett-clive](docs/featured-site-coverage/awwwards-sotm/bennett-clive/COVERAGE.md) — SOTD Mar 12, 2024. Key patterns: Client names as the hero; A fixed three-part label row; Two colors only. (Out of the top-100 set: file kept, not counted.)
- #33 [active-theory-v6](docs/featured-site-coverage/awwwards-sotm/active-theory-v6/COVERAGE.md) — SOTD Feb 6, 2024. Key patterns: Loader that starts as a quiet abstract symmetric figure and resolves into the hero scene, so the logo mark is the destination of loading; A hero with one 3D mark; Nav as one compact pill with a glow and tiny pixel-type labels, with an audio control built into the nav.
- #34 [aim-ai-modernism-of-kharkiv](docs/featured-site-coverage/awwwards-sotm/aim-ai-modernism-of-kharkiv/COVERAGE.md) — SOTM Feb 2024; SOTD Jan 29, 2024. Key patterns: Letterforms as the hero; Palette inversion per zone; Index list with one active item. (Out of the top-100 set: file kept, not counted.)
- #37 [lusion-v3](docs/featured-site-coverage/awwwards-sotm/lusion-v3/COVERAGE.md) — SOTM Nov 2023; SOTD Oct 2, 2023. Key patterns: 3D scene as the page frame; Loader with identity; Custom logotypes per project.
- #66 [prometheus-fuels](docs/featured-site-coverage/awwwards-sotm/prometheus-fuels/COVERAGE.md) — SOTM May 2021; SOTD May 4, 2021. Key patterns: Status pill as a section marker; Hero as a rounded-corner photo panel; Two-tone statement copy. Note: live site is a later redesign, not the awarded 2021 WebGL build.
- #69 [umami-land](docs/featured-site-coverage/awwwards-sotm/umami-land/COVERAGE.md) — SOTM Feb 2021; SOTD Feb 1, 2021. Key patterns: Search bar as the launch button; Theme-park IA for educational content; Every fact ends in an action. Note: site retired, live URL redirects to google.com; evidence from the Wayback-archived build.
- #72 [kode](docs/featured-site-coverage/awwwards-sotm/kode/COVERAGE.md) — SOTM Nov 2020; SOTD Nov 26, 2020. Key patterns: The club as a game map; Quest framing for a tour; Avatar personalization as the onboarding payoff.
- #83 [canals](docs/featured-site-coverage/awwwards-sotm/canals/COVERAGE.md) — SOTM Dec 2019; SOTD Dec 23, 2019. Key patterns: Editorial scroll as the structure; One loud color pairing; The menu as a full-bleed chapter list. Note: site dead (no DNS record); evidence from Awwwards-hosted assets.
- #93 [nomadic-tribe](docs/featured-site-coverage/awwwards-sotm/nomadic-tribe/COVERAGE.md) — SOTM Feb 2019; SOTD Feb 19, 2019. Key patterns: Comic-book chapter plates; Loading as drawing; Gesture variety per chapter.
- #113 [ouigo-let-s-play](docs/featured-site-coverage/awwwards-sotm/ouigo-let-s-play/COVERAGE.md) — SOTM Jun 2017; SOTD Jun 12, 2017. Key patterns: Product benefit as the toy box; One table, one scene; Score chase as the loop; Brand colors as lighting. (Live site dead; evidence via 2017 Wayback capture, credited.)
- #123 [converse-diamonds](docs/featured-site-coverage/awwwards-sotm/converse-diamonds/COVERAGE.md) — SOTM Aug 2016; SOTD Aug 25, 2016. Key patterns: Product claim as the visual effect; A song as the site structure; GIF rain as the takeaway; Restrained UI chrome on maximal visuals. (Live site dead; evidence via Awwwards-hosted SOTD stills, credited.)
- #125 [resn-co-nz](docs/featured-site-coverage/awwwards-sotm/resn-co-nz/COVERAGE.md) — SOTM Jun 2016; SOTD Jun 14, 2016. Key patterns: The agency claim as the medium; Surrealism as the brand filter; Neighbors always peeking; Chromatic aberration as the accent. (Live site is a later redesign; 2016 Wayback shell verified, scenes via Awwwards-hosted stills, credited.)
- #127 [falter-inferno](docs/featured-site-coverage/awwwards-sotm/falter-inferno/COVERAGE.md) — SOTM Apr 2016; SOTD Apr 19, 2016. Key patterns: Dante as the structure; One painting per sin; Drag as the ride; Editorial chrome that stays out of the painting. (Live site down; evidence via Awwwards-hosted SOTD stills, credited.)
- #131 [because-recollection](docs/featured-site-coverage/awwwards-sotm/because-recollection/COVERAGE.md) — SOTD Dec 17, 2015 (SOTM not verified). Key patterns: Hold-to-launch entry; Hand-cut lettering on black; Mascot as a stamp; Anniversary as the structure. (Live site dead; evidence via 2015 Wayback capture, credited.)
- #154 [a-journey-through-middle-earth](docs/featured-site-coverage/awwwards-sotm/a-journey-through-middle-earth/COVERAGE.md) — SOTM Jan 2014; SOTD Jan 16, 2014. Key patterns: Real photography as the hero; One sentence, one verb; Carved-stone logotype; Language list as a footer ritual. (Live site dead; evidence via 2014 Wayback capture, credited.)
- #155 [pharrell-williams-24-hours-of-happy](docs/featured-site-coverage/awwwards-sotm/pharrell-williams-24-hours-of-happy/COVERAGE.md) — SOTM Dec 2013; SOTD Dec 5, 2013. Key patterns: One flat colour, one type style; Time as the navigation; A share action per moment; Minimal player chrome. (Live site loads but stalled on its splash in my session; one capture only.)
- #158 [just-a-reflektor](docs/featured-site-coverage/awwwards-sotm/just-a-reflektor/COVERAGE.md) — SOTM Sep 2013; SOTD Sep 30, 2013. No borrowable patterns recorded (site dead, archive blank, nothing seen); facts and evidence trail only.
- #165 [find-your-way-to-oz-1](docs/featured-site-coverage/awwwards-sotm/find-your-way-to-oz-1/COVERAGE.md) — SOTM Feb 2013; SOTD Feb 26, 2013. No borrowable patterns recorded (awarded www host does not resolve, one blurred archived frame); facts and evidence trail only.
- #183 [soulwire](docs/featured-site-coverage/awwwards-sotm/soulwire/COVERAGE.md) — SOTD Aug 24, 2011 (SOTM not verified). No borrowable patterns recorded (awarded design replaced by a later redesign, 2011 archive rendered only the nav); facts and evidence trail only.
- #44 [locomotive-r](docs/featured-site-coverage/awwwards-sotm/locomotive-r/COVERAGE.md) — SOTD Mar 30, 2023 (SOTM not verified). Borrowable: full-bleed tinted photo hero with one oversized serif/sans lockup; pixel-block glitch accent (still only).
- #45 [unseen-studio](docs/featured-site-coverage/awwwards-sotm/unseen-studio/COVERAGE.md) — SOTM Feb 2023; SOTD Feb 6, 2023. Borrowable: enter gate with an audio opt-out; one single-hue 3D world hero with italic-serif/bold-sans headline; pill buttons as the only chrome.
- #47 [kpr](docs/featured-site-coverage/awwwards-sotm/kpr/COVERAGE.md) — SOTM Dec 2022; SOTD Dec 26, 2022. Borrowable: giant stacked headline over full-bleed painted art with tiny monospace index markers; thin frame/HUD marks; wordmark loader split by one line.
- #36 [sculpting-harmony](docs/featured-site-coverage/awwwards-sotm/sculpting-harmony/COVERAGE.md) — SOTM Nov 2023; SOTD Nov 17, 2023. Borrowable: sound-consent screen as the title card (flat color, architect's sketch, one honest line); minimal orange top strip over full-bleed footage; accessible-version and language switch in the first-screen bar.
- #40 [aten7](docs/featured-site-coverage/awwwards-sotm/aten7/COVERAGE.md) — SOTM Jul 2023; SOTD Jul 3, 2023. Borrowable: two-beat intro on near-black (faint arc field around a tiny mark, then a glitch-sliced outlined logotype with one acid accent and a quiet click-to-enter line).
- #43 [silencio-digital-products](docs/featured-site-coverage/awwwards-sotm/silencio-digital-products/COVERAGE.md) — SOTM Apr 2023; SOTD Apr 17, 2023. Borrowable: services sold as blank packaged products (can, pouch, box) with shop language; one thin uppercase grotesque at huge and tiny sizes on near-white, then a switch to black; blurred floating objects with a small corner entry badge.
- #46 [the-hall-of-zero-limits](docs/featured-site-coverage/awwwards-sotm/the-hall-of-zero-limits/COVERAGE.md) — SOTM Jan 2023; SOTD Jan 3, 2023. Borrowable: one 3D environment as the whole site, entered through a door; one neon green accent over bronze and dark stone; green glass cards and hotspot chips instead of a nav bar; branded loader; an "Accessible version" switch at the entry. (Live dev-host build stuck on its loader in this session; evidence mostly Awwwards stills.)
- #48 [adobe-x-bowie](docs/featured-site-coverage/awwwards-sotm/adobe-x-bowie/COVERAGE.md) — SOTD Nov 28, 2022 (SOTM not verified). Borrowable: one hot red as the whole type and UI language over warm photoreal scans; huge bold grotesque bottom-left with a tiny kicker; cursor-following round ENTER ring; one-line dark intermission cards; treasure-counter collection UI. (Live site unreachable; evidence from Awwwards stills and one Wayback loader capture.)
- #53 [persepolis-reimagined](docs/featured-site-coverage/awwwards-sotm/persepolis-reimagined/COVERAGE.md) — SOTM Jun 2022; SOTD Jun 1, 2022. Borrowable: one tall display serif at two scales on a cinematic render with thin round cream outline buttons; a pulsing ring as the only call to action; a scalloped lens that reveals the present-day photo; numbered map pins with a Current/Visited/To visit legend. (Live site: first screen only; the rest from Awwwards stills.)
- #54 [exo-ape](docs/featured-site-coverage/awwwards-sotm/exo-ape/COVERAGE.md) — SOTM May 2022; SOTD May 23, 2022. Borrowable: full-bleed editorial photo hero with a giant plain sans headline cropping off the bottom edge; round cursor bubble labeled "Scroll"; one enormous black word on a white page with asymmetric portrait columns. (Live site is a newer design than the awarded one; first screen only.)
- #59 [20-years-of-xbox-museum](docs/featured-site-coverage/awwwards-sotm/20-years-of-xbox-museum/COVERAGE.md) — SOTM Dec 2021 (official title only); SOTD Dec 28, 2021. Live site is gone (Firebase "Site Not Found"), archive showed no page. Borrowable (from stills only): tabletop diorama home with a bottom timeline bar; each era as its own colored 3D scene; corner collectible counter.
- #60 [miranda-paper-portfolio](docs/featured-site-coverage/awwwards-sotm/miranda-paper-portfolio/COVERAGE.md) — SOTM Nov 2021 (official title only); SOTD Nov 18, 2021. Borrowable: one paper texture with a giant cropped display serif and tight-framed illustrations; torn-paper edge opening a project page; sideways work strip with an on-screen drag hint.
- #64 [the-harmonic-state](docs/featured-site-coverage/awwwards-sotm/the-harmonic-state/COVERAGE.md) — SOTM Jul 2021 (official title only); SOTD Jul 9, 2021. Live link now lands on the IBM home page; archive showed a loader only. Borrowable (from stills only): thin giant sans title over a particle field; one color per chapter on numbered story cards; single solid blue button.
- #65 [aristide-portfolio-2021](docs/featured-site-coverage/awwwards-sotm/aristide-portfolio-2021/COVERAGE.md) — SOTM Jun 2021; SOTD Jun 24, 2021. Live site is a later version. Borrowable: portfolio index as one row of narrow dimmed photo slices; thin tick-mark position indicator; project view with a huge condensed corner title, one framed hero and a thumbnail column.
- #68 [into-the-storm](docs/featured-site-coverage/awwwards-sotm/into-the-storm/COVERAGE.md) — SOTM Mar 2021 (official title only); SOTD Mar 23, 2021. Live: only the sound gate seen. Borrowable: sound gate before the experience; double-exposure hero with one yellow button; viewfinder frame with day/hour counter and one prompt.
- #70 [sea-shepherd-no-fishing-net](docs/featured-site-coverage/awwwards-sotm/sea-shepherd-no-fishing-net/COVERAGE.md) — SOTM Jan 2021 (official title only); SOTD Jan 5, 2021. Live first screen matches. Borrowable: one 3D globe as the whole site beside a flat black text panel; big statistic counter with hairline; white drag handle on a dashed orbit ring.
- #73 [chile20](docs/featured-site-coverage/awwwards-sotm/chile20/COVERAGE.md) — SOTM Oct 2020; SOTD Oct 22, 2020. Live page up but its 3D scene did not render in my frame. Borrowable (from stills only): products as 3D objects on one dark stage with a "select a product to begin" prompt; one bold red claim over the object with a drag/arrows thumbnail switcher; red as the single accent.
- #74 [2degc-earth](docs/featured-site-coverage/awwwards-sotm/2degc-earth/COVERAGE.md) — SOTM Sep 2020 (official title only); SOTD Sep 23, 2020. Live: only the click-to-enter gate seen. Borrowable (from stills): bold condensed caps place name plus serif country on one line; multilingual welcome marquee along the bottom edge; round arrows step button.
- #76 [pioneer-corn-revolutionized](docs/featured-site-coverage/awwwards-sotm/pioneer-corn-revolutionized/COVERAGE.md) — SOTM Jul 2020 (official title only); SOTD Jul 8, 2020. Live: hero only. Borrowable: headline letters dissolving into an outline plus connected dots; one 3D subject on a dark gradient with a headline and one line; left-column chapter with a single round outlined call to action and a dot progress marker.
- #78 [alan-menken](docs/featured-site-coverage/awwwards-sotm/alan-menken/COVERAGE.md) — SOTM May 2020 (official title and listed date); SOTD May 13, 2020. Live: sound gate only. Borrowable: a row of tall vertical image slices at offset heights with only the active one in colour; script-plus-serif mixed titles on cream; a side panel of captioned photos over a full-bleed frame.
- #79 [powerhouse-company](docs/featured-site-coverage/awwwards-sotm/powerhouse-company/COVERAGE.md) — SOTM Apr 2020 (official title and listed date); SOTD Apr 15, 2020. Live: one frame. Borrowable: a white canvas of mixed-size photos with a serif wordmark behind them; one small white pill as the whole nav; full-bleed project view with a light serif headline and one round close button.
- #80 [madeleine-dalla](docs/featured-site-coverage/awwwards-sotm/madeleine-dalla/COVERAGE.md) — SOTM Mar 2020 (official title and listed date); SOTD Mar 24, 2020. Live: blocked for my session, not seen. Borrowable (from stills): light sans mixed with italic serif letters inside one headline; project index as a centered italic serif list over a full-bleed photo; tiny corner credits on a full-bleed image.

## Step 0. Read the rules and the discipline (always)

1. [docs/owner-rules.md](docs/owner-rules.md): the owner's standing rules from chat. Use: before any build or review.
2. [AGENTS.md](AGENTS.md) and [WORKFLOW.md](WORKFLOW.md): how to work in this repo and the build loop (brief, design, build, measured QA, ship).
3. [skills/gravitas-thinking/SKILL.md](skills/gravitas-thinking/SKILL.md): ground before changing anything, say what you could not verify.
4. [docs/quality-gate.md](docs/quality-gate.md): the checklist a build must pass. Read it now so the target is known; run it at Step 9.

## Step 1. Strategy first: route, idea, words, business frame

Decide WHY and FOR WHOM the site exists before touching layout or colour. Output of this step: the tier, the one big idea, the voice brief, and the business frame.

- [skills/premium-website-playbook/SKILL.md](skills/premium-website-playbook/SKILL.md): the master route from brief to ship, step by step. Run `node skills/premium-website-playbook/scripts/route.mjs --tier <normal|advanced|premium>` and open only the skill for the current step.
- [skills/premium-tiers-normal-advanced-premium/SKILL.md](skills/premium-tiers-normal-advanced-premium/SKILL.md): what separates the three tiers. Use: to choose a tier with the owner's budget in mind.
- [skills/unique-idea-and-concept/SKILL.md](skills/unique-idea-and-concept/SKILL.md): find the ONE big idea the site is built around, then turn it into a story, a metaphor and a chapter storyboard. Use: before any layout.
- [skills/unique-concepts/SKILL.md](skills/unique-concepts/SKILL.md): generate genuinely different concepts instead of "hero plus three cards" with a new colour.
- [skills/designer-rules-ayzz-mahsa/SKILL.md](skills/designer-rules-ayzz-mahsa/SKILL.md): hub of 14 rules taught by Ayaz (@ayzz.thedesigner) and Mahsa (@uidesignmahsa), with a ship checklist - strategy rules first (structure before style, price by value), then colour, layout and motion rules. Its `references/` folder holds the per-reel notes, [frame-by-frame notes](skills/designer-rules-ayzz-mahsa/references/ayaz-frame-by-frame.md), [site scroll study](skills/designer-rules-ayzz-mahsa/references/site-scroll-study.md), the [coverage report](skills/designer-rules-ayzz-mahsa/references/coverage-report.md) and the [source log](skills/designer-rules-ayzz-mahsa/references/source-log.md). Use: to see exactly what was watched, read, or not accessed.
- [skills/copywriting-for-premium-sites/SKILL.md](skills/copywriting-for-premium-sites/SKILL.md): the words are strategy, not decoration - facts-sheet interview, voice brief, headline formulas. Write the hero sentence here; it drives the structure in Step 3.
- [skills/site-audit-rate-and-redesign/SKILL.md](skills/site-audit-rate-and-redesign/SKILL.md): how to audit and redesign an existing site. Use: when the owner asks to improve a site that already exists - the audit IS the strategy for a redesign.
- [skills/client-design-process/SKILL.md](skills/client-design-process/SKILL.md), [skills/designer-business-rules/SKILL.md](skills/designer-business-rules/SKILL.md), [skills/client-delivery-kit/SKILL.md](skills/client-delivery-kit/SKILL.md): client-facing process and pricing rules (price by project and value, never by the hour).
- [skills/inspiration-and-practice-method/SKILL.md](skills/inspiration-and-practice-method/SKILL.md): how Ayaz says to find inspiration and practise (agency sites and live-site galleries, not Dribbble shots).

## Step 2. Find references (research before designing)

Strategy names the idea; references show how the best already solved it. Pick 3-5 per project before designing anything.

- [skills/thinkui-references/SKILL.md](skills/thinkui-references/SKILL.md): free way to find, log and use design references. Use: before any page, hero or app screen. Note: the paid ThinkUI service was NOT used, only free sources.
- [docs/taste-profile/TASTE-PROFILE.md](docs/taste-profile/TASTE-PROFILE.md) and [matched references](docs/taste-profile/MATCHED-REFERENCES.md): the owner's taste and 148 sites that match it. Use: to choose 3 to 5 references per project.
- [docs/taste-profile/taste-board-2.md](docs/taste-profile/taste-board-2.md): 14 reference images the owner sent on 4 Dec, as text notes.
- Reference images the owner sent on 5 Dec (14 website designs), written as notes in our own words, with creator credit where visible, no images stored: [part 1](skills/landing-page-structure/references/user-reference-images-2026-12-05.md) and [part 2](skills/landing-page-structure/references/user-reference-images-part2-2026-12-05.md). Use: for layout and hero ideas.
- [skills/award-winning-reference-research/SKILL.md](skills/award-winning-reference-research/SKILL.md) and [skills/award-site-teardown-method/SKILL.md](skills/award-site-teardown-method/SKILL.md): how to collect award references and break them down (technique, never copied assets).
- [skills/pinterest-reference-research/SKILL.md](skills/pinterest-reference-research/SKILL.md): Pinterest-first research for references and real asset files. Use: for edits and reels, and when a build needs real material.
- [docs/research-playbook.md](docs/research-playbook.md): how the reference research rounds in this repo were run. Use: to add more references without lowering the bar.

## Step 3. Structure: section order, spec and storyboard

Structure comes before style (designer rule 1). Output of this step: the section order, the build spec, and a finished layout in Figma or a written wireframe - no code yet.

- [skills/landing-page-structure/SKILL.md](skills/landing-page-structure/SKILL.md): section order that builds trust fast (hero, proof, problem, solution, features, how it works, FAQ, final CTA, footer).
- [skills/build-spec-and-storyboard/SKILL.md](skills/build-spec-and-storyboard/SKILL.md): write the full build spec and storyboard before any code. Use: after the idea, before the build.
- [skills/ai-design-first-build/SKILL.md](skills/ai-design-first-build/SKILL.md) and [skills/ai-assisted-asset-pipeline/SKILL.md](skills/ai-assisted-asset-pipeline/SKILL.md): design and motion finished in Figma first, AI for assets and a first draft. Ayaz says he uses AI daily; do not claim "no AI".
- [skills/app-redesign-system/SKILL.md](skills/app-redesign-system/SKILL.md): Mahsa's hierarchy-first app redesign method; [carousel post notes](skills/app-redesign-system/references/mahsa-carousel-posts.md). Use: for app screens and redesigns, where hierarchy is the structure.

## Step 4. Colour theory

Colour comes after the structure is fixed, and it is numbers, not guesses. Output: the palette sentence and tokens - one saturated colour set by the product, everything else neutral.

- [skills/colour-systems/SKILL.md](skills/colour-systems/SKILL.md): colour theory as numbers - harmony formulas, the one-saturated-colour rule, WCAG contrast checks (`palette.mjs`).
- [skills/style-and-light-recipes/SKILL.md](skills/style-and-light-recipes/SKILL.md): Ayaz's two small recipes: five styles from one picture, and gradients that imitate light.

## Step 5. Typography

Type is set after colour, on the same adjectives as the voice brief. Output: the type scale and pairing.

- [skills/typography-premium/SKILL.md](skills/typography-premium/SKILL.md): type as numbers - scale, pairing, leading, tracking - so choices are not guesses.

## Step 6. Layout and UI polish (with the anti-slop check)

Layout assembles structure + colour + type on a grid. Then polish until nothing reads as AI-default. The owner calls AI-default design "ant design slope" in chat; alias names: ant design slope, anti AI slop, anti-slop. Output of this step: every screen laid out on the grid with real spacing numbers, polished, and passing the anti-slop checklist.

- [skills/layout-grid-spacing/SKILL.md](skills/layout-grid-spacing/SKILL.md): layout and spacing as numbers, so choices are not guesses.
- [skills/product-hero-system/SKILL.md](skills/product-hero-system/SKILL.md): product hero the Ayaz way: one saturated colour set by the product, giant heavy type behind the object.
- [skills/liquid-glass-ui/SKILL.md](skills/liquid-glass-ui/SKILL.md): a drop-in liquid-glass UI kit (nav pill, cards, buttons, controls) for when the brief calls for glass.
- [skills/ui-polish-eight-mistakes/SKILL.md](skills/ui-polish-eight-mistakes/SKILL.md): eight beginner mistakes and their pro fixes.
- [skills/emil-design-engineering/SKILL.md](skills/emil-design-engineering/SKILL.md): 21 sub-skills for UI polish, animation decisions and the details that make an interface feel made. Use: last polish pass.
- [skills/taste-skill/SKILL.md](skills/taste-skill/SKILL.md): the "taste" skill, a vendored anti-slop frontend rule set (MIT). Use: when starting a professional site build.
- [skills/anti-ui-slop-uizze/SKILL.md](skills/anti-ui-slop-uizze/SKILL.md): countable checklist that catches AI-default design (purple gradients, glass on everything, template heroes, filler copy). Use: before and after every UI pass, and again at the quality gate (Step 9).
- Where the anti-slop skills came from: the owner asked for them on 4 Dec. The paid hosted services behind two of them (Uizze, ThinkUI) were not bought; only pointer notes and free content are here.

## Step 7. Motion

Motion is designed after the static layout reads well, and prototyped before it is coded. Output of this step: the motion plan - which single layer carries the motion, the tokens (durations, easings), a Figma prototype of the key moves, and a reduced-motion path for every animation.

- [skills/motion-and-scroll-storytelling/SKILL.md](skills/motion-and-scroll-storytelling/SKILL.md): motion tokens, three easing curves, scroll stories (GSAP ScrollTrigger and Lenis), the motion-budget rule (one loud layer only). Use: for any scroll or reveal animation.
- [skills/micro-interactions-and-cursor/SKILL.md](skills/micro-interactions-and-cursor/SKILL.md): hover, press, focus and cursor details for every control.
- [skills/figma-prototype-animation/SKILL.md](skills/figma-prototype-animation/SKILL.md) and [skills/figma-scroll-motion-recipes/SKILL.md](skills/figma-scroll-motion-recipes/SKILL.md): prototype the motion in Figma before coding it.
- [skills/accessibility-and-reduced-motion/SKILL.md](skills/accessibility-and-reduced-motion/SKILL.md): every animation needs a reduced-motion path. Do not skip.
- [skills/scroll-video-hero/SKILL.md](skills/scroll-video-hero/SKILL.md) and [skills/threejs-3d-premium/SKILL.md](skills/threejs-3d-premium/SKILL.md): scroll-scrubbed video and 3D.
- [docs/motion-references/README.md](docs/motion-references/README.md): motion references broken down frame by frame.
- Measured animation stack of the creators' own sites (all Framer, none using GSAP or three.js, one using Lenis): [site-scroll-study.md](skills/designer-rules-ayzz-mahsa/references/site-scroll-study.md).

### Motion in React (Framer Motion)

- [examples/react-framer-motion/README.md](examples/react-framer-motion/README.md): a React starter with Framer Motion that mirrors three of the vanilla components (colourway morph, travelling product, orbit fan). Use: when the project is React. Run: `cd examples/react-framer-motion && npm install && npm run dev`. This starter was not part of the latest test run (see "Unverified").
- Framer Motion guidance inside the Emil pack: [animation-performance](skills/emil-design-engineering/skills/animation-performance/SKILL.md), [improve-animations](skills/emil-design-engineering/skills/improve-animations/SKILL.md), [pick-ui-library](skills/emil-design-engineering/skills/pick-ui-library/SKILL.md). Use: to decide what to animate, how fast, and which library.
- Rule: vanilla first for static sites; use Framer Motion only for React projects. Keep animation on transform and opacity, and follow the motion tokens in the motion skill above.

## Step 8. Build: turn the spec into code with real assets

Design is finished; now implement it. Output of this step: every page built from the Step 3 spec, with licensed real assets, matching the Figma prototype.

- [skills/figma-to-code-workflow/SKILL.md](skills/figma-to-code-workflow/SKILL.md): carry the design and motion from Figma into code and compare.
- [components/README.md](components/README.md): 37 ready animated components (plain HTML, CSS, JS). Start from one before writing from scratch.
- [skills/asset-sources-and-licence-check/SKILL.md](skills/asset-sources-and-licence-check/SKILL.md) and [skills/imagery-assets-licensing/SKILL.md](skills/imagery-assets-licensing/SKILL.md): free, real asset sources (photos, textures, HDRIs, 3D, fonts) and the licence check before anything ships.
- [skills/interactive-product-configurator/SKILL.md](skills/interactive-product-configurator/SKILL.md): drag-to-build and customise-your-product experiences (builders, colourways, finishes), for builds whose strategy calls for one.
- `npm run guidance -- search "<pattern>"` and `npm run guidance -- legacy-scan <dir>`: vendored platform guidance, see [docs/INTEGRATION.md](docs/INTEGRATION.md).

## Step 9. Quality gate: measure, then secure

The build is not done when it works; it is done when it measures clean. Output of this step: a passed quality gate - QA harness clean at all sizes, performance budgets met, security scanned, and the checklist filled with evidence.

- [skills/qa-harness/SKILL.md](skills/qa-harness/SKILL.md): one command that opens every page at desktop and phone sizes, plus a reduced-motion pass, and reports console errors and overflow.
- [skills/performance-desktop-max-and-mobile/SKILL.md](skills/performance-desktop-max-and-mobile/SKILL.md) and [skills/responsive-phone-pc-parity/SKILL.md](skills/responsive-phone-pc-parity/SKILL.md): speed and phone layout without lowering quality.
- [skills/model-optimisation-phone/SKILL.md](skills/model-optimisation-phone/SKILL.md): turn one glTF/GLB into one optimised GLB that looks identical on desktop and phone, with a pixel-measured proof.
- [skills/vercel-web-design-guidelines/SKILL.md](skills/vercel-web-design-guidelines/SKILL.md): interface guidelines for reviewing UI code (accessibility, forms, motion, performance). Use: to review a finished build.
- [docs/QA_CHECKLIST.md](docs/QA_CHECKLIST.md): the QA checklist that goes with the quality gate.
- Repo checks: `node tools/validate.mjs` and `npm test`. Latest evidence and its limits: [docs/verification/README.md](docs/verification/README.md).

### Security (for any app with logins, an API or user data)

- [skills/web-security/SKILL.md](skills/web-security/SKILL.md): headers, secrets, CSP, forms, with a scanner. Use: for every site, before deploy.
- [skills/backend-security-gate/SKILL.md](skills/backend-security-gate/SKILL.md): the backend gate. Rule zero: do not trust any tool fully; the server must check on every request that this user may access that data. It sets scope (the owner's own local or staging app only, never third parties, free tools only), an audit order, an attack plan (about 100 cases in parallel lanes: account takeover, privilege escalation to admin, access to other users' data, and more), a verifier pass, and a fix-and-retest loop that repeats until the attacks fail.
  - [server-side authorisation checklist](skills/backend-security-gate/references/server-side-authz-checklist.md), [attack plan](skills/backend-security-gate/references/attack-plan-own-app.md), [fix-and-retest loop](skills/backend-security-gate/references/fix-and-retest-loop.md), [source study of the three open-source security repos](skills/backend-security-gate/references/source-study.md).
  - `node skills/backend-security-gate/scripts/authz-matrix.mjs matrix.json`: free access-control check, refuses non-local hosts.

## Step 10. Delivery

Output of this step: the site shipped, search set up, and the hand-off kit in the client's hands.

- [skills/client-site-delivery-workflow/SKILL.md](skills/client-site-delivery-workflow/SKILL.md), [skills/seo-and-meta/SKILL.md](skills/seo-and-meta/SKILL.md), [skills/kit-packaging-and-handoff/SKILL.md](skills/kit-packaging-and-handoff/SKILL.md): ship, search setup, hand-off.
- Full skills index: [skills/README.md](skills/README.md). Full docs index: [docs/README.md](docs/README.md).

## Reels and promo videos (a separate arm of this repo)

For the owner's reel and short-promo work, not website builds.

- [skills/reference-to-video/SKILL.md](skills/reference-to-video/SKILL.md): the Zyqor Motion Kit, making a vertical reel from any reference or topic.
- [skills/video-editing-reels/SKILL.md](skills/video-editing-reels/SKILL.md): the reference-first editing workflow and beat plans.
- [skills/reference-frame-breakdown/SKILL.md](skills/reference-frame-breakdown/SKILL.md): break a reference video into frames and study them.
- [skills/motion-graphics-blender/SKILL.md](skills/motion-graphics-blender/SKILL.md) and [skills/effectcraft-compositing/SKILL.md](skills/effectcraft-compositing/SKILL.md): real 3D objects in Blender, AE-style compositing in the free EffectCraft.
- [skills/sound-design/SKILL.md](skills/sound-design/SKILL.md): which sound on which visual event, and a scripted mix.
- [skills/artcraft-tools/SKILL.md](skills/artcraft-tools/SKILL.md): the free, open-source ArtCraft desktop suite that mirrors the Adobe/Office stack.
- [docs/motion-references/README.md](docs/motion-references/README.md): reel references broken down frame by frame (linked from Step 7 too).

## Limits that always apply

- Public repo: images of other people's work only where the owner has explicitly allowed them (the 14 reference photos in docs/taste-profile/reference-photos/, and screenshots of sites featured by the two reference accounts, with creator credits). Everything else stays as text notes in our own words, with credit and a label for impression versus measured.
- Do not change the repo's visibility.
- Attack testing only against the owner's own apps and test data. Free tools only.
- Say what you could not verify. Never count unread as read.

## Unverified (honest list)

- The owner's 4 Dec screenshot, which is the likely source for the five skills added that day (Taste, Emil, Vercel guidelines, Uizze, ThinkUI), is not stored anywhere I could open, so that link is an inference from the chat timing and the agent's reply. Which expert talk it showed is unknown.
- The React and Framer Motion starter was not run in the latest test pass.
- The backend security gate has only been run against a small test server, never a real app. The three open-source repos behind it were read in part and not run.
- Tests run locally only. CI is parked.
- Audit note (6 Dec 2026): the 14 JPG reference photos sent on 4 Dec were found pushed to GitHub even though the owner had decided on 4 Dec that they stay off GitHub. They were removed from HEAD and then restored the same day from git history (byte-identical) when the owner decided they should stay in the repo after all.
