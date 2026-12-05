# 30 Days 30 UI Tutorials, Figma Motion full walkthrough, agency process shorts

Source: Ayaz's YouTube transcripts (auto-generated, paraphrased). Numbers shown on screen are not spoken, so exact prototype values are unverified. Day numbers in titles and speech disagree in places (for example "day 14" in the title, "day 15" spoken for 1dICTJCIwFU).

## The two rules he repeats
1. "First complete the design, then animate it backwards": design the final state, duplicate the frame, and make each earlier frame the before state (4Kx8LSihtQk, vBgnJgyS1pY, JXlwfKpDwDI).
2. Every animation is a before state and an after state. Speed of one element is set by the length of its keyframe span (a shorter span is faster); stagger elements by giving each a different end time (E_6Z7EUSFu4: 400, 500, 600 up to 900 ms for rectangles in a loader).

## Figma Motion full walkthrough (E_6Z7EUSFu4, cargo landing page, read in full)
- Plan the animation in your head first. Duplicate the file as backup. Set the frame to screen size (his: 2564 x 1660).
- Loader: rectangles plus logo and text start covering the screen, then move up one by one (staggered end times) to reveal the hero.
- Header drops in during the reveal (before state above the frame at about 200 ms).
- Each element gets a before state: scale down and offset, plus opacity 0. He also keyframes auto-layout gap (bigger gap before) so grouped items converge, and rotation (for example 90 degrees to 0) on an icon.
- Text: use the Figma Motion text animator plug-in (typewriter, spring, pop, fade, scale presets). Known issues he fixed by hand: the plug-in puts the text frame on top in the layer order, and it can change letter spacing, so reset it (his headline used minus 5 percent).
- Scroll to the next section inside the timeline: hold a section about 1 to 1.5 s, then add Y position keyframes on everything that should leave, uncheck clip content so the next section is visible, keyframe the next section up, clip again at the end. Anything that should scroll down is simply not moved up.
- Add a "before keyframe" before moving things, or they drift before the animation starts.
- Colour change on scroll: opacity keyframe on an orange layer so a product box turns orange as the section passes.
- Text: blur, opacity and scale keyframes together (blurred, low opacity, then crisp).
- Hover-like states can be done in the timeline: default 40 percent opacity or scale zero, then 100 percent and scale up in sequence (card one, then card two).
- Parallax feel: separate background and container layers and give each a slightly different position keyframe.
- Last step: select all keyframes, easing, custom bezier (one curve reused). Export MP4 or WebM or static, no screen recording needed.

## Café site, rest of video (JXlwfKpDwDI)
- Order of reveal: product cups first, then UI, then stickers, then text. Move each element from its own before state; remove a frame connection to compress the sequence.
- Showcase: screen record the prototype (OBS, or Overwolf on a weak PC), then in After Effects: composition at 1080 x 1920 and about 20 s for Instagram, trim the recording, put a rounded rectangle above it and use alpha track matte, add a solid or picture background, a blurred ellipse as shadow under it at lowered opacity, trim comp to work area, render. Use it to win client approval and as social content.

## Short recipes (day series)
- IRy3WLM6wm0 day 1 character slider: images and names in auto-layout positions per frame; smart animate with custom spring; change the background colour per frame.
- 1sicwhBzni0 day 2 shakes: text layers behind PNGs; selected product large, others small, per frame; background colour changes.
- J9Rb-m3Lpjw day 4 infinite cards: two copies of a vertical auto-layout strip, one shifted; component set looping A to B and B to A; clip content.
- DsxKf9VD2Ig day 5 gift order: box and lid move out to opposite edges, circle with icon scales in, text moves up in the last step.
- akuTsNnI-8M day 6 donuts: layer blur on the non-selected items, remove blur on the active one, rotate slightly, background colour matches the product.
- CmmdOtLbn7E day 7 desserts: items rotated 180 degrees except the centre one; rotate back on select; text strip moved up per frame.
- 9VMsCxXNq1Q day 8: button-selected image enlarges; auto-layout text stack clipped so one line shows, moved up per step.
- VC_7PyuZM50 day 9 anime scene (part 1, design only): background scenery, character, header with gradient text, picture buttons on the right and navigation on the left. Inspired by an artist whose name is garbled in the transcript. Part two not found.
- WSO1OGeth54 day 10 food cards: component set of card variants, images small at 0 percent opacity until selected, rotate and enlarge.
- PSU1EC5twOU day 12 shoes: remove the background with a free background remover, black blurred ellipse under each shoe for realism, shoe line framed and rotated, inactive group opacity 0.
- juB8i5I49O4 day 13: products around a big circle with the fill removed, rotating the frame brings the next product in.
- 1dICTJCIwFU parallax hero: three layers (subject, background, object), headline with Overlay blend mode and a soft shadow, subject and background scale at different amounts, nav and logo move out.
- n7TdLxWeVwk day 15 burgers: black background, huge glowing type, a light behind the product to unify the composition, carousel positions shift per burger.
- _4iSnm7MAIA day 16 bikes: AI-generated bike images (Recraft), transparent copy of each bike above the text and original below so the text sits between; autolayout slide left; text size and opacity restored on the active one; button colour matches the bike.
- N15_-uKrIBk day 17 energy drink: mask a cover over the can with colour burn and move the cover to fake rotation (a trick for 3D feel).
- 4Kx8LSihtQk day 18: simple design first, then a staged zoom, grey block that turns primary colour and shrinks, delays between frames.
- bf6RibX7ifE day 19 juices: variants of the title in auto-layout; products below the frame rotated slightly; shape colour changes per frame.
- rJOsa3vE540 day 20 ice cream: scale current down and next up; text list in auto-layout moved up; background colour changes.
- vBgnJgyS1pY day 21 bento: use a bento-grid plug-in, mix text, images and mockups, mockups start outside the frame, text at 0 percent opacity, then scale everything down in the before state.
- ScmtjrN3aoY day 22 Nike redesign (he says 2 million views in 2 days): gradient ellipse behind, products at scale zero except the first, background colour per product, logo fades up.
- 6WssFOCUqNQ day 23 ripple: half-ellipse strokes masked over the photo, a white blurred one and two dark ones, groups set to Overlay, moved and scaled between frames.
- Days 24 to 30: day 25 hAJJP8bHOHg, day 26 cnc9Rp8AipM, day 27 9ypKYjhxAnk are covered in short-tutorial-recipes.md. Days 3 (BWjY... not a day video), 11 (oeQm-7J8Qbs, empty transcript), 24, 28, 29, 30 were not found as spoken transcripts.

## Small rules
- Copy a well-designed screen pixel for pixel in Figma (font, spacing, colour, shadow) as practice, ten a day, never in a portfolio or client work (Ks9CEM2gQCE).
- Footer reveal (gVCiAbmQ9DY): scenery split into foreground and background, brand name with one text layer per letter placed between them, letters start below the frame and rise (component set, clip content). He calls footer type reveals a 2026 trend.
- Mask reveal (jtF0aTWXeAI): background-coloured rectangle with an SVG subtracted, scale the hole up across frames until the section shows, info fades in and moves up.
- Framer shaders (Zr8ezBhhBiA): drop in a shader, set gradient or image, publish. Free to try, plan limits unverified.
- Phase (free web tool): upload SVG, image or a Figma file, animate in a timeline, export MP4 or GIF (FEfd3-26Cao, only a Hinglish-script transcript).
- Resource lists (oqrQEsYL_y0, yK6TWWkfPVs): Spline for 3D, Rive and Lottie for 2D, shader gradient sites, Icons8 animated icons, award sites for inspiration. The list was spoken as short fragments, so the exact site names are partly unverified.

## Agency process (ccZzxe1LuQA Taurus Arena, tHks643CFMU Jaffa Group, Ni5DEqVo5zQ, j5-kXO-0xDI)
- Order: discovery questions (what do you do, what makes you different, what should a visitor feel in the first seconds), site map, three distinct moodboards (clients react better to visuals than to words like "premium"), homepage first with the most impressive proof in the hero, social proof or testimonials early, custom tools where useful (a pricing calculator), then development in Webflow or Wix Studio with custom code for the animation.
- Animated-site workflow: inspiration, site map, Figma design, Figma or Figma Motion prototype, recorded, then sent to the client and developer for approval. Figma covers about 70 to 80 percent; for shaders or code-only effects, send a screen recording of the reference site. New: use motion libraries (for example Animaster-like sites, name garbled) only as animation direction, then redesign in your own system; he says his developers write better code than the libraries.
- j5-kXO-0xDI (Figma to site with Claude Code): he says prompt-only AI sites look "vibe" and bought-component sites are not right for a real brand; the design engineer is the role in demand. Only the intro is in the transcript, the rest is in kau9QOV1G8E and cMeq99fUCao.

## Not usable
Transcripts that contain only song lyrics (no speech): 8AnUlEe21mw, Da6IzmtMMPs, c9BLx7dmLfI, qx8uyR0aKOM, gK3FEjKL5aA, 13pooxkOtXc, KtS41ZA7XnY, oYls5XiKrg0, xFU_mNPSQXQ, s5hXUB3bbWI, Ett-TyTYsj4. These titles promise content (animation principles, premium technique, inspiration sites) that I could not extract. Marked unverified.
