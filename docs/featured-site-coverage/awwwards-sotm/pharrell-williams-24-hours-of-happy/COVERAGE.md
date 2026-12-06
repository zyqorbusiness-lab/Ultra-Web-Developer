# Pharrell Williams - 24 Hours of Happy — Awwwards SOTM coverage

- Awwwards page: https://www.awwwards.com/sites/pharrell-williams-24-hours-of-happy
- Live URL: https://24hoursofhappy.com/ — loads on December 6, 2026 (title "Pharrell Williams - Happy"), but in this browser it **never got past the loading splash**: after about 60 seconds across two loads, no video element appeared and the clock read "00 : 00 PM 00". Whether this is the awarded 2013 build is not established (the markup still carries the awarded UI labels, below, but nothing was played).
- Site of the Month: December 2013 (official Awwwards article: https://www.awwwards.com/24-hours-of-happy-wins-site-of-the-month-for-december.html — "24 HOURS OF HAPPY wins Site of the Month for DECEMBER"; the year is taken from the SOTD date on the Awwwards page, Dec 5, 2013, not from the article text)
- Site of the Day: December 5, 2013 — score 8.28/10 (Awwwards page; sub-scores 8.03 / 8.04 / 9.06 / 8.46)
- Studios: Anonymous (credited on Awwwards) and Leo Cheron; the live page links to iconoclastinteractive.tv and nomaal.com
- Category tags: Film & TV, Music & Sound, Web & Interactive, Unusual Navigation, Video; tech listed: CSS, HTML5
- Awwwards color palette: `#000` / `#ECD06F`
- Awwwards description: "The World's first 24 hour music video. The interactive video for 'Happy' allows you to watch Pharrell and other people dancing to the song at any hour of the day!"
- Captured: December 6, 2026, cloud browser (own screenshot; own-session observation only). The file is a genuine PNG (verified with `file`).

## Verified from the live page (own capture)

1. `live-loading-splash-happy.png` — the loading splash: a flat saturated yellow field, "PHARRELL WILLIAMS" in small caps, a huge black condensed-caps "HAPPY", and "| THE WORLD'S FIRST 24 HOUR MUSIC VIDEO |" below; a thick black bar along the bottom edge (loading progress). Nothing else is on screen.

## Verified from the live DOM (text layer)

- Time-of-day selector labels: NOON, SUNSET, MIDNIGHT, SUNRISE; a clock readout ("00 : 00 PM 00"); "SHARE THIS MOMENT"; a "LOADING" label; controls PLAY / PAUSE, MUTE, QUALITY, FULLSCREEN, CREDITS; one `video`/`iframe` element is counted in the first read but no `<video>` was present later.

## Patterns worth borrowing

- One flat colour, one type style: yellow with black condensed caps carries the whole identity while the heavy video loads, so waiting looks designed.
- Time as the navigation: the structure (noon, sunset, midnight, sunrise) lets a viewer pick an hour instead of scrubbing a timeline — the site's own concept is its menu.
- A share action per moment: "Share this moment" is a first-class control, since each minute of a 24-hour video is a different clip.
- Minimal player chrome: play/pause, mute, quality, fullscreen, credits only.

## Unverified / not covered

- The video itself, the dancing clips, how the hour selection and the clock behave, audio, and the playback controls in use — none could be exercised (loading never finished).
- Whether the live site is still the awarded build, and why it stalls here (video hosting, browser constraints, or a retired asset were not checked).
- Awwwards-hosted gallery stills: none were found on the page this session, so there is only one capture.
- Mobile layout; Awwwards highlights (none read).
- Independent verification of the finished experience: not possible this session.
