# Fonts for the Blender templates

**No font binaries live in this repo.** Scripts resolve fonts at runtime via
`mk3d.resolve_font()` (in `../mk3d.py`), in this order:

1. An explicit path passed as `--font /path/to/Font.ttf`.
2. A file you drop into this folder (`scripts/fonts/<name>.ttf`) — see "Adding your own" below.
3. Licence-clear **system fonts**, via a known-name map (table below).
4. fontconfig (`fc-match`) if available.
5. A generic OFL-first fallback chain.

Every resolution prints `[mk3d] font '<requested>' -> <path> (<how>)` so render logs
show exactly which font was used. Extra search directories can be added with the
`MK3D_FONT_DIRS` environment variable (path-separator separated).

## Requested names → system fonts (licences verified 2026-12-04)

Licence evidence is the Debian copyright file on the build VM — not assumed:

| Requested (`--font`) | System font used first | Licence | Verified from |
|---|---|---|---|
| `ArchivoBlack-400.ttf` | Noto Sans Display Black (`NotoSansDisplay-Black.ttf`) | SIL OFL 1.1 | `/usr/share/doc/fonts-noto-core/copyright` (Google Inc./LLC) |
| `BricolageGrotesque-800.ttf` | Noto Sans Display Bold | SIL OFL 1.1 | same |
| `Inter-700.ttf` | Noto Sans Bold (`NotoSans-Bold.ttf`) | SIL OFL 1.1 | same |
| `SpaceGrotesk-700.ttf` | Noto Sans Display Bold | SIL OFL 1.1 | same |
| `InstrumentSerif-400-italic.ttf` | Noto Serif Display Italic | SIL OFL 1.1 | same |

Fallbacks after Noto: Liberation Sans/Serif Bold/Italic (SIL OFL 1.1, Red Hat —
`/usr/share/doc/fonts-liberation/copyright`), then DejaVu Sans Bold as a **use-only**
last resort (Bitstream Vera licence — `/usr/share/doc/fonts-dejavu-core/copyright`).
Provenance records for the OFL system fonts sit next to this file as
`<FontFile>.ttf.credit.json`; they document the runtime-resolved fonts and become the
gate-valid credit if the TTF is ever copied in.

Install the system fonts with: `sudo apt install fonts-noto-core fonts-liberation`
(or your distro's equivalents). Without them and without local files, scripts stop
with a clear `mk3d: cannot resolve font …` error listing everything tried.

## Adding your own fonts (optional, for exact brand type)

The original template fonts — Archivo Black, Bricolage Grotesque 800, Inter 700,
Instrument Serif Italic, Space Grotesk 700 — are SIL OFL on Google Fonts. To use the
exact faces instead of system substitutes:

1. Download the TTFs from Google Fonts (read the OFL on the font's page first —
   unclear licence means skip, per `skills/imagery-assets-licensing/`).
2. Save them here with the expected names: `ArchivoBlack-400.ttf`,
   `BricolageGrotesque-800.ttf`, `Inter-700.ttf`, `InstrumentSerif-400-italic.ttf`,
   `SpaceGrotesk-700.ttf`.
3. Add a `<name>.ttf.credit.json` beside each (all gate keys, licence `SIL OFL 1.1`) —
   `tools/credits-check.mjs` fails any `.ttf` without one. Keep the OFL text with the font.

**Do not copy DejaVu font files into this repo**: the Bitstream Vera licence is not on
the repo credit allow-list, so the gate would fail them. Runtime use via system fonts
(as above) is fine; redistribution in-repo is not.
