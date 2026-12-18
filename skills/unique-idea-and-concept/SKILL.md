---
name: unique-idea-and-concept
description: Find the ONE big idea a website is built around, then turn it into a story, a metaphor, a camera grammar and a chapter storyboard before any design starts. The "[product] as [thing or place]" sentence test, idea sources that are not templates, story arcs, what stays on screen, copy choreography, naming the style, analysing references without copying, and the questions to ask a client. Includes scripts/storyboard.mjs (idea check + storyboard skeleton).
when_to_use: "make it unique", "every site looks the same", "give me a concept for a [business]", "what's the big idea", start of every new website, pitch or concept, before the brief is written, when a draft looks like a template
license: MIT (text and code). Sources in CREDITS.md.
version: 1.0.0
---

Boundary: this skill owns the concept (idea, story, storyboard direction). The buildable spec with numbers belongs to build-spec-and-storyboard.

# The one big idea

> **Scope:** this skill finds the ONE idea a single site is built around and storyboards it. For pitch options, write 5 sentences with the sentence test (section 1) and keep the best.

The question every client asks, "what makes a site unique and premium?", has one answer: strong sites do not start from a layout. They start from **one
idea that belongs to the client**, and every colour, chapter, motion and interaction serves that idea.

This skill sits inside the strategy step of [START-HERE.md](https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/blob/main/START-HERE.md) - after the brief, before references and structure. It is **how to choose,
shape and stage one idea into a site**.

```
ask (section 6) -> 10+ raw sentences -> the sentence test (section 1) -> pick 1
   -> metaphor + what stays on screen (2) -> story arc + chapters (3) -> camera grammar (4) -> named style (5)
   -> storyboard.mjs -> brief (section 8) -> build with the other skills
```

```bash
node scripts/storyboard.mjs --check "modern website for a bakery"                         # FAIL, with why
node scripts/storyboard.mjs --idea "a hi-fi shop as a tape deck that flips to side B" --category music --chapters 5
```

---

## 0. Desktop quality bar

An idea is judged at its biggest:

1. **Stage the idea for a 1440 x 900 screen first**: what fills that frame in the first second? If the answer is
   "a headline and a button", the idea has not been staged yet.
2. **The desktop gets the full version of the signature moment** (the 3D object at full detail, the sound, the
   pointer interaction, the long pinned chapter). Never design the idea around what a phone can do and then
   leave the desktop half empty.
3. **Big ideas need room**: oversized object or type, generous empty space around it.

### Phone parity

- The **same idea, same object, same chapters** on the phone. If the idea cannot work on a 390px screen with a
  thumb, it is the wrong idea (or needs a touch version of the interaction, decided now).
- Write the touch equivalent of every pointer interaction in the storyboard's "Phone" column before building.

---

## 1. The sentence test

Write the idea as one sentence of the form:

> **"[the product or business] as [a physical thing or a place]"**, plus what the visitor does there.

| Passes | Why |
|---|---|
| "A messaging app as a tiny planet where you walk around delivering the letters." | Example idea: the metaphor is the navigation |
| "A pet-sitting company whose site opens with: bounce a ball to get in." | Example idea: the gate is the brand promise (a tired dog is a happy dog) |
| "A film library as a shelf of physical DVDs that spin in your hand." | Example idea: the shelf is the menu, so browsing is the point |
| "A music school as a ukulele whose strings are the menu." | Example idea: the instrument is the navigation |
| "A hi-fi shop as a tape deck that plays and flips to side B." | Example idea: the product category is the interface |
| "A bakery whose site is a single loaf you slice to read the next section." | Example idea: one object, each action reveals content |

| Fails | Why |
|---|---|
| "A modern, clean website for a bakery." | no metaphor, only adjectives |
| "Premium landing page with 3D and animations." | describes effects, not an idea |
| "A dentist site with a hero, services and testimonials." | a wireframe, not an idea (and fake-proof bait) |

Rule from the existing skill, still the best test: **a concept is unique when someone can describe it in one
sentence without naming its colours or fonts.** If two of your ideas differ only by palette, you have one idea twice.

`storyboard.mjs --check "<sentence>"` catches the mechanical failures (no metaphor, vague words, too long/short).
Taste is still yours.

---

## 2. The metaphor and what stays on screen

The "thing or place" after **as** becomes three decisions:

| Decision | Question | Example (tape deck) |
|---|---|---|
| The object | What is on screen from the first chapter to the last? | the deck itself, in 3D |
| The verb | What does the visitor do to it? | press play, flip the tape to side B |
| The world | Where does it live? (material, light, sound) | a warm wooden shelf, amber light, tape hiss on opt-in |

The object staying on screen is the device top designers use most (`product-hero-system` pattern C,
"travelling hero object": one product stays while the layout rearranges around it). It is also what makes
scroll storytelling feel like one piece instead of stacked sections.

### Where good metaphors come from (in order of strength)

1. **The product's own physical form or tool** (the instrument, the deck, the knife, the chair, the jar).
2. **The place the service happens** (the kitchen, the workshop, the clinic waiting room seen differently).
3. **A ritual of the customer** (unboxing, the first sip, the fitting, the before-and-after).
4. **An inversion of the category** (a law firm as a quiet library; a gym as a slow-motion gallery):
   say what the category always does, then do the opposite.
5. **A material** (paper, brass, cloth, wax) that the whole site is made of.

Avoid metaphors that need explaining, need a fake object (code-made placeholder geometry reads as a stand-in), or need a real brand's logo.

---

## 3. Story: chapters, not sections

Do not build a collection of sections. Build a flow: Problem, Product, How it works, Proof, Details, CTA; each section continues the last.

### 3.1 The arcs

| Arc | Chapters | Use for |
|---|---|---|
| **Six-step flow** (house rule) | Problem -> Product -> How it works -> Proof -> Details -> CTA | most client sites |
| **Five-chapter product arc** | silhouette reveal with rim light -> 90° orbit with a material macro and a glass HUD -> exploded view with 1px leader lines -> finish studio (swatches change material and light) -> spec sheet with a sticky reservation bar | physical products, PREMIUM |
| **Journey / flight** (scroll-world) | arrive -> travel through scenes -> arrive at the destination (CTA) | places, worlds, hospitality, real estate |
| **Manifesto** | one statement lit word by word -> evidence -> invitation | studios, agencies, causes |
| **Before / after** | the problem state -> the change, dragged by the visitor -> the result | services, renovation, beauty |

"Proof" always means **real** proof: the product itself up close, real specs, materials, a working demo, real
photos. Never invented testimonials, ratings or logos (house rule).

### 3.2 Each chapter, one line and one picture

For each chapter write: a 3-6 word title, one plain sentence, one picture (what the object is doing), and whether
it has an interaction. These copy limits come from scroll-world's prompt rules (eyebrow 2-4 words, title 3-6 words,
one plain sentence of body, 0-3 proof tags) and keep the idea, not the text, in charge.

### 3.3 Copy choreography (scroll-world T15)

- The first chapter's copy greets on landing and fades by about 62% of its segment.
- Middle chapters' copy peaks at the centre of their segment.
- The last chapter's copy fades in by 40% and holds the CTA.
- Copy drifts about 4vh as it fades; it only takes pointer events when more than half visible.
- Pacing: give each chapter its own scroll length (more scroll = longer stay) and slow the motion where the copy
  peaks (scroll-world's "linger" remap, motion skill).

---

## 4. Camera grammar by concept (scroll-world T7)

Every scroll concept picks **one** grammar, so a library of sites does not all move alike.

| Concept type | Camera grammar |
|---|---|
| Product, luxury | slow half-orbit around the object, then carry on; macro on the material |
| Real estate, interiors | steadicam through doorways, crane up in tall rooms, end on the window view |
| Industrial, engineering | low lateral track with foreground parallax, then a reveal of scale |
| Travel, places | rise and reveal over the landscape, then swoop to the arrival |
| Food, craft | push in close on the hands or the dish, ease back to the room |
| Calm brands | locked isometric view; each chapter adds one object (scroll-world's "locked-isometric" variant) |

Seams between chapters follow scroll-world's laws (motion skill): the camera never reverses across a seam, and each
leg ends in about one second of slow forward drift that the next leg continues.

**One shared look per concept** (scroll-world T17, translated without AI): the same HDRI, light rig, tone mapping,
material palette, lens and colour grade in every scene. That is what makes separate scenes read as one world.

---

## 5. Name the style, analyse references, copy nothing

Pick the emotion in one word before touching type or colour, then name the style in the brief ("nice and modern" is not a style). When you restyle one image or hero, change at most five things: contrast, scale, colour count, type pairing, text position. More than that stops reading as one style.

**Name the style**: never "modern" or "beautiful". Name it: Minimalism, Liquid Glass, Neo-Brutalism,
Editorial, Skeuomorphic, Spatial UI, Swiss, Maximalism, Bento (only if chosen). One named style per project, not
one style for everything.

**Analyse each reference before using it**, in writing: style and why; palette (approximate hex);
typography; layout (grid, order, density, whitespace); shape (radius, borders, icons); components; motion (mark
anything you guess from a still image as *inference*); what to take (structure, rhythm, hierarchy, choreography)
and what never to take (logo, brand, illustration, text, photos).

**Copy the choreography, never the content**: *"Take the grammar, never the content or logos."*
Every reference used gets a credit line as inspiration.

### Idea seeds (product-hero patterns)

| | Pattern | As an idea seed |
|---|---|---|
| A | Colourway morph | the variant switch floods the whole page with the product's colour |
| B | Giant type behind the product | the product name, viewport-wide, behind the object (one option; skip for long names) |
| C | Travelling hero object | one object crosses every chapter while the layout rearranges |
| D | Orbit fan | items on a ring; the active one turns to the front |
| E | Callouts and exploded view | leader lines and labels on separated parts |

Combine at most two per site, and only when they serve the sentence.

---

## 6. Asking the client (scroll-world T22, adapted)

Ask the subject openly first, then only what cannot be defaulted:

1. "What should this site make people feel or do?" (open)
2. "What is the one thing only you have?" (the object, the place, the ritual)
3. "Who visits, and on what device?" (always ask about the phone)
4. "What must be on the page?" (prices, booking, menu, legal)
5. "What do you already have?" (photos, a product to scan, a logo, brand colours)
6. "Which tier?" (premium-tiers skill)

Everything else (palette, fonts, structure, motion) is your job and is defaulted by the other skills.

---

## 7. The filter (keep one)

The filter:
- [ ] Passes the sentence test.
- [ ] A real, licensable asset exists for the object (or the client has one).
- [ ] The signature interaction works with a thumb.
- [ ] It fits the tier's budget and time.
- [ ] Three hand-made signature details can be named now.
- [ ] Nobody in the last 20 sites you made used the same object + verb pair.
- [ ] It needs no fake proof to persuade.

---

## 8. The brief (write before any code)

```
Idea sentence:            [product] as [thing/place], and the visitor [verb]
Stays on screen:          [object]
Named style:              [Editorial / Liquid Glass / ...]
Structure (layout §2):    [01-14]
Arc + chapters:           [6-step / 5-chapter / journey / manifesto / before-after], storyboard attached
Camera grammar:           [from section 4]
Palette sentence:         [colour-systems §3 step 1] + palette.mjs output
Fonts:                    [display / body / mono], licences
Signature interaction:    [pointer version] / [touch version]
Three signature details:  1. 2. 3.
Tier + budget:            [NORMAL / ADVANCED / PREMIUM], own files <= [1.5 / 3 / 8] MB
Assets + licences:        [model / photos / footage / sound], source URLs
States:                   loading, empty, error, success, reduced motion, no WebGL
Real proof:               [what proves it, honestly]
```

---

## 9. Do and don't

| Do | Because |
|---|---|
| Write the sentence before opening any design tool | the idea leads, the layout follows |
| Keep one object on screen across chapters | continuity reads as one designed piece |
| Pick the camera grammar from the concept | a library where every site moves alike is a template |
| Ask about the phone in the first conversation | the idea must survive a thumb |
| Credit every reference as inspiration | honest, and the house credit rule (`docs/owner-rules.md`) |

| Don't | Because |
|---|---|
| Start from "hero + features + about" | it is a wireframe, not an idea |
| Pick an idea for its effect ("let's do particles") | effects without meaning read as AI |
| Use a metaphor that needs a paragraph to explain | the 3-second test fails |
| Clone a reference's look or text | house rule: original design, not a brand clone |
| Invent proof to make the story work | dishonest; the idea should persuade on its own |

---

## 10. Tiers

| | NORMAL | ADVANCED | PREMIUM |
|---|---|---|---|
| Idea scope | one metaphor carried by one interaction on one page | the metaphor becomes a scroll journey (3-5 chapters) | a world: multiple scenes or a configurator, sound if it is the idea |
| Object | a photo, an SVG drawing or one light model | a real model or real footage moving with scroll | a detailed real model that holds a close-up, every chapter |
| Story | 1-3 beats | 4-5 chapters with copy choreography | 5-6 chapters, page transitions, camera grammar with seams checked |
| Proof | the interaction itself | + real specs or demo | + photography, materials macro, finish studio |

---

## 11. Pre-build checklist

- [ ] `storyboard.mjs --check` passes the idea sentence; a human agrees it is the brand's own idea.
- [ ] Object, verb and world written (section 2).
- [ ] Arc chosen; each chapter has a title, a sentence, a picture, a phone note.
- [ ] Camera grammar chosen (scroll sites).
- [ ] Style named; references analysed in writing; credits listed.
- [ ] Touch version of every interaction decided.
- [ ] Brief (section 8) complete, including tier, budget, assets and licences.
- [ ] Filter (section 7) passed.

## 12. Files

| File | What |
|---|---|
| `scripts/storyboard.mjs` | idea sentence check + chapter storyboard skeleton (markdown or JSON) |
| `examples/storyboards.md` | three worked storyboards (NORMAL, ADVANCED, PREMIUM) |

## Sources

- scroll-world by cyw (MIT), https://github.com/oso95/scroll-world (`SKILL.md`, `references/prompts.md`, `references/scrub-engine.js`): camera grammar by concept and the locked-isometric variant, pacing and linger, copy choreography and limits, one shared style preamble, asking the subject openly, asking about mobile.
