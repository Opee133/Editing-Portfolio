# Ydan Ganosa · Editing Portfolio

Portfolio site for Ydan Ganosa, video editor (travel, sport and short-form).
The whole site is built around an editing timeline: the first scroll zooms from a
whole project down to a single frame, then each section holds still while its key
words are highlighted.

**Live site:** https://opee133.github.io/Editing-Portfolio/
Every push to `main` republishes it (see `.github/workflows/pages.yml`); only the
`site/` folder is published.

## Run it locally

Double-click **`start-site.bat`**, or from a terminal:

```powershell
cd scrollcraft\builds\ydan-timeline
python serve.py
```

Then open http://127.0.0.1:4501/. Keep the window open while you browse.
Use the server rather than opening `index.html` directly: YouTube blocks its
players on pages opened from a file.

## What's where

| Path | What it is |
|---|---|
| `scrollcraft/builds/ydan-timeline/site/` | **The live site**: `index.html`, `css/`, `js/`, `assets/` |
| `scrollcraft/builds/ydan-timeline/serve.py` | Local preview server with caching switched off |
| `scrollcraft/builds/ydan-timeline/BRIEF.md` | The brief and every design decision, in order |
| `scrollcraft/builds/ydan-timeline/prototypes/` | Earlier prototypes (P1–P6, Z1–Z3) kept for reference |
| `scrollcraft/FINGERPRINTS.md` | Design registry used by the scroll-craft skill |
| `start-site.bat` | One-click launcher for Windows |

## Credits

- Ambience: "Windy nature ambience, with birds chirping" by Khanyisile56 on
  [Freesound](https://freesound.org/) (#707499), CC0.
- Videos are Ydan's own, embedded from YouTube.
- Fonts: Cormorant, Inter Tight and Roboto Mono (Google Fonts). Smooth scrolling: Lenis.

## Still to do

- Bio for the About section (currently "Bio coming soon").
- Opening-screen clip and the frame-one still (currently placeholders).
- Two videos are blocked from playing on other sites by copyright claims on their music;
  they show a "Watch on YouTube" fallback until the claims are cleared.
