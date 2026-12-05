# Short tutorial recipes (read in full from spoken transcripts)

Source: Ayaz's YouTube shorts and tutorials, auto-generated transcripts, paraphrased. Video IDs are the ones in the source log. Tool names may be mis-transcribed. Several are sponsored or use his affiliate link (JDT6yCwQdF0, _nzsui8-n64); treat those as his claims, not tested by us.

## The one scroll-animation method (repeated in most of them)
1. Design the whole page tall, leaving a gap in each section where the product will land.
2. Reduce the frame to screen height (hold Ctrl while resizing).
3. Duplicate the frame. In the duplicate, move everything up except the product (and nav), hold Space so items stay inside the frame, then place the product in the next section's gap.
4. Repeat for every section. Clip content back on at the end.
5. Prototype: connect frame 1 to 2, 2 to 3 and so on, using smart animate with the values he shows on screen (the numbers are not spoken, so unverified).
6. Entrance details: before-state elements are scaled to zero or at zero opacity; before the move, change next-section elements slightly in position, scale and opacity inside the previous frame (ryst6V9OWqE, 9ypKYjhxAnk).

## Per recipe
- WDgI7sqHxSY, moO92zqX9aM (coffee hero reveal): mask a photo with a pen-tool shape, subtract the same shape from a second copy of the photo to get two halves; small pieces start at scale zero; duplicate frames, scale pieces up, split the halves, then scale everything until the full hero shows; offset pieces a little for depth.
- j9q6bhbIG4g (card ring): square frames duplicated at 45 degree steps with Ctrl or Cmd D until a full circle; keep a backup copy as a rotation reference; shadow shape with progressive blur under the cards; animate by moving everything up except the cards and rotating them.
- 6AoYc5kxGIg (sequential category reveal): open and closed component states per category inside a component set, number strip that shows one number at a time, circle images with the later ones smaller, arrow navigation. Works in Framer too.
- teY8lFVwLKY (3D product scroll): search stock sites for mockups, not the product (higher quality); brand it in Photoshop; keep cap and body as separate layers; each product frame also changes the background colour.
- ryst6V9OWqE (Nike part 2): product stays, sections change around it; unclip content to set the next section's elements slightly offset.
- 9ypKYjhxAnk (day 27): product image from an AI image site, background removed, progressive blur shadow, repeat the move per section.
- hAJJP8bHOHg (day 25, food plates): AI image of a plate, recolour variants in a free tool, wooden round table mask, plates in a circle; each frame rotates the next plate to the front and changes the background colour.
- cnc9Rp8AipM (day 26, car): AI still, AI video of the door opening, then UI and loader exported as PNGs and composed in After Effects with a time keyframe tied to a slider. Needs After Effects and a video tool, so may not fit the no-paid-tools rule.

## Figma Motion recipes (30 Days 30 Figma Motion series and others)
- g9X9sswC_mU trim path: draw a stroke with the pencil, delete extra points to smooth it, put a copy of the product above the stroke and crop it so the stroke looks like it wraps the product, add a second white stroke, apply path animation about 2000 ms with custom bezier, offset the white stroke on the timeline.
- olWM_zgXj3k text animator: select the headline, open the text animator preset (for example scale in), about 1 second, animate, export.
- 3AR9UDRYv_E product scroll: three sky layers, product between sky and background, position keyframes on everything, rotation and scale keyframes on the product, move everything up around 2000 ms, then set custom bezier curves on all.
- d8bDyv3jXlQ lens distortion: apply the lens distortion shader to the image at max, keyframe distortion to zero around 700 ms and aberration to zero around 1000 ms; header slides in around 400 to 1300 ms; headline uses the text animator; illustrations scale from zero at 1000 to 1600 ms, each offset so they do not land together; body text fades up at about 1500 ms; one custom bezier on everything except the text animator.
- RB9AojGXCdg and E_6Z7EUSFu4: Figma Motion works on one frame with keyframes; every animation is a before state and an after state.

## AI-assisted helpers (his claims, free tiers vary, check before use)
- CB-mx8Yfz1M: brief site, then Relume for sitemap, wireframes, style guide, export to Figma or Webflow. Relume has paid plans.
- JDT6yCwQdF0, _nzsui8-n64: image to 3D model (Tripo, Hyper3D), then Spline for a live 3D hero or hand the model to a developer. Sponsored; paid features likely.

Not verified: the exact numbers on screen in every recipe, and the full rest of the 30 Days series (about 20 further shorts not yet read).
