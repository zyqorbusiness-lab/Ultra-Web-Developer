# Bundled assets not vendored

Upstream (https://github.com/Leonxlnx/taste-skill, MIT) ships about 38 MB of photos, brand icons, objects and scenes under `assets/`. They carry no per-file licence records, and this repo's rule is that an unclear licence means skip (see `skills/imagery-assets-licensing/`). So only the method, references, library, scripts and CSS/JS are vendored here, as of 4 Dec 2026.

When a build needs those assets, fetch them from upstream and add a `<file>.credit.json` for each one you use after checking its licence.
