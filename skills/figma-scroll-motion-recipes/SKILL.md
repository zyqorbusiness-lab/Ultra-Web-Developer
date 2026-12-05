---
name: figma-scroll-motion-recipes
description: Three small Figma prototype recipes from Ayaz's YouTube shorts - a staggered rectangle page loader, a letter-by-letter footer wordmark reveal, and an on-scroll mask reveal - with the frame steps, plus how they map to code. Use to design the motion as a prototype video before building.
when_to_use: designing a loader, a big footer wordmark or a scroll mask reveal, making the prototype video a client signs off, briefing a developer or AI on motion
license: MIT (text). Sources credited in CREDITS.md.
version: 1.0.0
---

# Figma scroll and motion recipes

Sources (YouTube transcripts read 5 Dec 2026, auto-generated, steps paraphrased): loader K31LxsNqXfs, footer gVCiAbmQ9DY, mask reveal jtF0aTWXeAI. Long walkthroughs JXlwfKpDwDI (café site) and E_6Z7EUSFu4 (Figma Motion cargo page), both now read in full. Not yet summarised: WDgI7sqHxSY, j9q6bhbIG4g, 6AoYc5kxGIg, teY8lFVwLKY. His shorts say the whole method is: duplicate the frame, change the state, connect the frames in Prototype with an ease.

## 1. Staggered page loader (K31LxsNqXfs)
1. On the hero frame add 4 to 6 rectangles that together cover the frame, in the brand colour, with a 1 px stroke at 40 percent opacity. Put the logo on top.
2. Duplicate the frame, uncheck clip content, move the rectangles up out of the frame. The first rectangle moves furthest and the others less, so they leave one after another. Move the logo out too, then turn clip content back on.
3. Prototype: connect frame 1 to frame 2 with smart animate and an ease.
4. Pro touch: in frame 1 hide the rectangles and shift the hero content slightly so the content settles as the bars leave, which adds depth.

Build note (ours): the loader must really track load, not play a fixed fake timer. The long Claude video (kau9QOV1G8E) shows a loader bug where it filled halfway and then jumped, which he asked to fix so it goes 0 to 100 percent.

## 2. Footer wordmark reveal (gVCiAbmQ9DY)
1. Take a free scenery illustration, split it into foreground and background layers in a vector tool.
2. Put the brand name between the two layers, each letter its own text layer, in a frame with clip content on.
3. Duplicate the frame. In the first, turn clip content off on the name frame and push letters down, the first nearest and later ones farther.
4. Make a component set of the two, connect them in Prototype, paste into the page. He says these footers are a 2026 trend.

## 3. On-scroll mask reveal (jtF0aTWXeAI)
1. Section frame with the product image or video and the info text. Add a rectangle in the background colour on top, with a brand shape or logo SVG subtracted from it, so the shape is a window.
2. Hide the mask, move the text down a little, opacity 0.
3. Make three duplicates, each moving the section up a little and scaling the mask up, the last one so large the whole background shows. In the last frame text goes back to full opacity and original position.
4. Connect frames in order in Prototype.

## Check
- [ ] The prototype was screen-recorded and sent to the client with a walkthrough (see [client-design-process](../client-design-process/)).
- [ ] Each animation says why it exists (what changed, readable without it).
- [ ] Reduced-motion version designed (our rule, see [accessibility-and-reduced-motion](../accessibility-and-reduced-motion/)).


## Design before animating: the café homepage walkthrough (JXlwfKpDwDI)
Order he follows: site map first (a list of sections), then design every fold, then animate.
- Decide what the hero shows before the layout. Build the layout around the product shots like a poster. If the client has no good shots, use a 3D product mockup instead of a stock photo (higher quality), apply the brand colours in the mockup file, then export each product as its own PNG layer so each can animate separately.
- Grid: 12 columns, 72 px margins, 16 px gutters (his numbers for a desktop frame).
- Header: a frame filled with the page colour at about 2 percent opacity plus background blur, and a 0.5 px border in the brand brown.
- Depth: a drop shadow looks fake. Draw a shape shadow under each product following its form, fill it with a darker version of the background colour, blur it hard, lower opacity and add a progressive blur. Add a faint shadow picture in the background for a subtle extra depth.
- Hero content: heading, three social proof numbers (for example flavours, variations, reviews) kept at reduced opacity so they do not compete, one CTA that fits the goal (for a café, "visit us", not "buy"), an icon in the button via an auto-layout button.
- Personality: a custom illustration and hand-made stickers placed loosely. He says this fills empty space and gives a playful feel.
- Fold by fold: one section per screen height (his frame was 1660 px high), so a scroll step reveals the next fold. Second section: the selling point headline, an about line, pictures with a stroke that matches the brand, and a product coming down in front of it.
- Animation, in his words: "a before state and an after state". Figma prototype uses two frames and smart animate; Figma Motion uses one frame with keyframes on position, scale and opacity on a timeline (his example timeline: 100 to 600 ms, then custom bezier easing, hold around 1.6 to 1.8 s, then a 1 to 1.5 s scroll move).
- Scroll in a prototype: move the whole hero up out of the frame, bring the next section in, connect the two frames. Entrances: before state is scaled down or lower and at zero opacity.
- At the end record the prototype cleanly and use it three ways: to brief the developer, to show the client, and as portfolio and social content.

Unverified: his sizes (72 px margins, 16 px gutter, 1660 px folds) are from one example, not a rule he states for all sites.

Also: references/day-series-and-motion-walkthrough.md (30 Days series, full Figma Motion walkthrough, agency process).
More recipes (card ring, category reveal, trim path, lens distortion, text animator, food plates, mask reveal): see references/short-tutorial-recipes.md.
