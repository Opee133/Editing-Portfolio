# BRIEF: Ydan Ganosa, video editor portfolio

Interviewed 2026-12-04. The user's own words are quoted; anything I decided is
marked **Authored**.

## Who and what

- **Person:** Ydan Ganosa, video editor.
- **Focus:** short-form and reels (TikTok, Instagram Reels, YouTube Shorts).
- **What the page is:** "my introduction up to my footer which should be my contacts."

## The eight topics

1. **Vibe:** "a timeline in DaVinci Resolve." Premium and minimal, "around 70%
   minimal." No outside references given.
   **Authored:** I read this as dark, precise and quiet in its chrome, with the
   energy coming from cuts, timing and scale, not from decoration.
2. **Scroll journey (their words):** "it should be my introduction up to my
   footer which should be my contacts." Scrolling "should feel like moving
   through the timeline."
   **Authored beats:** Hook (who I am, with impact) > Craft (what I do to a
   reel) > Work (reels, to be supplied) > Process or proof > Contacts.
3. **Energy curve:** "the page should feel intense around 80%." Clarified:
   **80% intense overall**, so high energy for most of the page with only brief
   breathing room.
4. **Feeling, and the one moment:** "the front page should have an oomph
   feeling." The hero has to land like a hard cut on a beat drop.
5. **The thing no other site does:** the page *is* the editing timeline. The
   visitor scrolls, and scrolling is the playhead.
6. **Range:** premium-minimal, about 70%. The other 30% is energy.
7. **One world or distinct scenes:** "the scrolling should feel like moving
   through the timeline." That is one continuous surface, with the clips on it
   as the scenes.
8. **Assets:** none yet. YouTube videos will be sent after upload. Contacts
   will be sent later. Prototypes use **code-built placeholders** that are
   clearly labelled, so nothing is fake.

## Decisions

- **Round 1 (six prototypes), user feedback:** liked **Zoom (P4)**, but it
  "lacks the intensity since you have to scroll through to get to the next
  action", so it needs a button that drives it. Liked Razor's (P3) asset
  placement ("very easy to track using the eye"): **alternating sides,
  hard-cut colours, staggered reels**. Liked Workflow's (P6) interactions:
  **grade wheel, audio meters, render ending, clip assembly**.
- **End action:** **Email and socials**, shown together.
- **Round 2 (three prototypes):** Zoom combined with the above. The button
  differs per prototype: Z1 Play/Pause plays the page, Z2 Next cut jumps
  between stops, Z3 autoplays the zoom on load and then hands control back.
- **Picked: Z2 (Next cut).** Changes requested and made in v2: motion blur
  on every transition; between sections, a scroll up or down movement
  instead of a flash; sound effects; background music. v1 is kept as
  `z2-next-cut-v1.html`.
- **Sound rules:** off until the visitor turns it on (browsers block
  autoplay, and uninvited audio drives people away). The SFX are
  synthesized. The music is a generated placeholder loop, to be swapped for
  a track Ydan has the rights to via `Sound.useTrack(url)`.
- **Materials received 2026-12-04:** three YouTube links. Two are public and
  landscape: "Bataan Jetski" (XTnQznHOBnI) and "The Philippines vs Malaysia"
  (RiT8Mv5l1no). The first link (2haH5XZoxlo) is unavailable to embeds,
  probably private. The site hides it automatically and shows it once it
  becomes available. Contacts: ydanganosa28@gmail.com, Instagram @y.ganosa,
  TikTok @opeee13, YouTube @Opeee13.
- **Built:** `site/` from Z2 v2. The work is landscape, so the frames are
  16:9 and the hero line reads "Travel, sport and short-form" (inferred from
  the two videos, to be confirmed).
- **2026-12-04, update:** the first video is now unlisted and live as
  "Walking Through Manila", placed first in Ydan's order. The landing shake
  after zoom/section transitions is removed; the hit sound stays.
- **Music:** "Doggy Style" by Amphion (`site/assets/music.mp3`), credited in
  the footer as "(Prod. Amphion)". **Licence issue:** the producer's terms
  say the beat is free "only for youtube and soundcloud". A website is not
  covered. Before publishing, get the producer's permission
  (bappluglabel@gmail.com) or buy a lease from the beat store, or swap in a
  YouTube Audio Library track. Also, the local file was taken from the
  YouTube video, not the producer's download link.
- **2026-12-04, video block:** one video per screen with wide spacing, each
  a Next-cut stop. A video autoplays on arrival (with sound after any click
  or key press, otherwise muted with "Tap for sound") and pauses and mutes
  when it leaves the screen. The music pauses for the whole block and
  resumes where it left off. The impact and render-chime SFX are removed;
  only the whooshes, zoom sweep and button tick remain.
- **Embed restriction:** Manila and Jetski return "This video is
  unavailable" in any embed, while oEmbed works (so embedding is on).
  Likely cause: a copyright claim, usually on the music, blocking off-site
  playback. The site falls back to the still plus "Watch on YouTube", and
  plays them automatically once fixed in YouTube Studio.
- **Grade wheel rescoped:** it now grades only the GRADE heading and the
  footage in that section. The centre of the wheel is ungraded. The page
  accent stays red.
- **Accent locked to orange** (#FF6B1A). The red alternative is noted in
  index.html.
- **Music removed** at Ydan's request: no background track, no generated
  loop, no credit line, and the MP3 copy is deleted from `site/assets`. The
  Sound toggle now controls only the SFX (whooshes, zoom sweep, button
  tick). The music licence question is therefore closed.
- **Loop section removed.** About moved to the bone ground so
  Grade (dark) → About (bone) → Contact (accent) keeps the hard-cut
  alternation.
- **Smoothness pass (reference: aristo-group.co.il).** Ydan asked for a
  "99% copy". I declined copying their design and took the technique
  instead. Their smoothness comes from Lenis inertial scroll (duration 1,
  expo-out easing, wheel only) and GSAP SplitText line reveals
  (yPercent 100→0, power4/expo-out, small stagger). Implemented with our own
  code: Lenis 1.1.13 (duration 1.1, expo-out, native touch); Next-cut whips
  routed through Lenis; headings split into lines that rise out of masks
  (1.05s expo-out, 85ms stagger); copy fades up; the hero name rises line by
  line on load. Lenis's iframe pointer-events rule is deliberately omitted
  so the YouTube players stay clickable.
- **Scroll first, then zoom (mechanic from the reference's homepage):** the
  name now has its own first screen. Scrolling drifts it up 10%, grows it to
  1.2× and fades it, while the timeline rises in from below and settles
  from 1.3× to 1×. Only then does the stage pin and the zoom begin. Next cut
  gains a first stop, "The timeline", before the zoom stops. With the
  timeline off the first screen, the name is larger: min(19vw, 38vh).
- **Scroll word highlight:** the body paragraphs (`data-hl`) start at 20%
  opacity, and their words brighten in reading order, scrubbed by scroll.
  This starts when a paragraph's top crosses 86% of the screen and finishes
  when its bottom reaches 42%; scrolling back dims them. It's off for
  reduced motion. The reference site doesn't use this effect; it's the
  common scroll-highlight pattern, built for this site.
- **Built 2026-12-04: emphasis pass (markers and one underline).** Approved with "go".
  Ydan's reference is a solid orange block behind key words with dark text,
  like a text selection.
  - Marker: draws left to right behind the phrase, line by line, scrubbed
    by scroll (un-draws on the way back). On the orange sections it flips
    to a near-black marker with light text. Reduced motion shows it static.
  - Zoom 1 "This is an edit." gets an **underline** instead: a thick orange
    stroke that draws left to right under the heading as the zoom
    progresses. It replaces the planned marker on "900 frames".
  - Phrases: hero "cut one frame at a time"; zoom 1 **underline** on "This
    is an edit."; zoom 2 "I edit every one."; One second "one second.";
    Hook "goes first" (dark); Pace "comes out"; Captions "with the sound
    off"; Sound "placed like cuts" (dark); About "slow on the details";
    Contact "the footage." (dark). Skipped: video titles, Grade.
  - Recommended: scroll-tied sweep; keep the word brightening underneath.
  - **Pinned text sections** (Ydan: "keep the page still when they scroll so they
    can focus on the text"): One second, Hook, Pace, Captions, Sound and About
    hold centred for an extra 75vh of scroll. That scroll drives the heading
    marker, then the word brightening, then each paragraph marker as the
    reading reaches it. Next cut lands at the end of each pin (centred, fully
    highlighted). Motion blur is measured per element, so pinned content
    stays sharp. Hero tagline marker: a one-shot sweep after the name rises.
    Zoom underline and marker: scrubbed by the zoom. Contact heading marker:
    by its position on screen. Fix: `align-content: normal` on pinned
    sections (Chrome applies align-content to block boxes).
- **Stoppers on every beat** (Ydan: "it makes it hard to follow especially
  on the zoom… gives the user time to breathe"):
  - The zoom halts at each caption. Scroll progress is mapped to the zoom
    with flat holds ([r, q]: 0–.08 → 0, .24–.38 → .29, .54–.68 → .58,
    .88–1 → 1), and the stage is now 640vh. The underline and the "I edit
    every one." marker draw during their holds.
  - The videos (55vh) and Grade (45vh) are now pinned like the text
    sections, so every section holds.
  - Settle: when scrolling comes to rest outside a hold, the page glides
    onto the next hold in the direction of travel. Inside a hold nothing
    moves you. Off for reduced motion. Verified: every wheel rest lands on
    a beat, both down and up. Next cut lands on all 15 stops. Videos still
    autoplay and pause.
- **2026-12-05 restyle, monochrome** (reference: googlefonts.github.io/korean).
  Ydan asked for a "99% copy". I took its visual language, not its page or
  branding:
  - Black/white plus #7F7F7F; Roboto and Roboto Mono.
  - Solid and outlined display type: "Ydan" solid, "Ganosa" outlined; the
    former orange grounds are now black with outlined headlines.
  - Square corners, hairlines, a fixed name bar (mix-blend difference),
    and two-line section labels top-left.
  - Markers are white on black and black on white. The canvas timeline is
    grey clips with a white target clip and playhead.
  - Colour only from the footage and the grade wheel.
  - Outlines use a 3px stroke with `paint-order: stroke fill` and a fill in
    the ground colour, so variable-font overlap contours don't show.
  - Fixed: pinned layers in trail sections were shrinking to half width.
- **2026-12-05 audit and fixes.** genjutsu design-audit plus an
  Awwwards-criteria estimate, about 7.0/10 overall; content is the weakest
  area, and Ydan is handling it. Fixed:
  - Shorter holds: pins 50vh, videos 40vh, Grade 35vh, zoom stage 540vh.
    The page is now 21.9 screens.
  - The sound bars move only while an effect plays (`sfx` event).
  - Monospace limited to data (timecodes, clip names, render card).
  - Hover transitions include colour and ring; dead orange-theme hover
    rules removed; no permanent `will-change`.
  - Re-verified: stoppers, Next cut (15 stops), markers, no errors.
- **Tools installed for Ydan (user scope):** Node.js 26.14 LTS, the
  genjutsu plugin, and the Awwwards MCP server (`cmd /c npx -y
  awwwards-mcp`, connected).
- **2026-12-05 restyle, olive and cream** (reference: casamomo.at, a Framer
  and Lenis site). This replaces the monochrome theme. Ydan asked for a
  "99% copy". I took the visual language, not their brand, photos or copy:
  - Olive-black #0E1103, cream #FFF4D8, olive greys; cream sections
    #F2E9D0.
  - Cormorant serif for the name, split YDAN top-left and GANOSA
    bottom-right over a full-bleed frame of the jetski footage. Inter Tight
    regular weight, very large, for headlines; sentence case; no outlines.
  - Pill navigation (Work, About, Contact, Sound) plus a cream "Email me ↗"
    button. The small serif logo appears after the hero and turns dark over
    cream sections.
  - Chip labels sit bottom-left; buttons use the ↗ arrow.
  - Skipped their custom cursor dot (usability).
  - **The Next cut button was removed** at Ydan's request. Scroll stoppers
    and arrow keys still step through the beats, and nav links glide to
    their section. The timecode and zoom readouts went with the bar.
- **Darker palette and placeholders:**
  - Olive grounds deepened to #070802 (surfaces #0D0F06 / #14170B, lines
    #1F2312). Cream text #F4EAD0 at 16.8:1 and grey #8C8770 at 5.6:1. Cream
    sections kept, per Ydan.
  - The jetski still was removed from the hero and from the zoom's frame
    one. Both are now labelled placeholders ("Showreel clip · placeholder",
    "FRAME 001 · placeholder"), waiting for Ydan's own footage.
  - The jetski still remains on the Bataan Jetski video and in Grade.
- **Ambience added (2026-12-05):** "Windy nature ambience, with birds
  chirping" by Khanyisile56 on Freesound (#707499), **CC0**. Commercial use
  is allowed and no credit is required; a courtesy credit sits in the
  footer anyway. The 34 MB WAV became `assets/ambience.mp3` (128 kbps,
  2.0 MB, loudness-normalised to −24 LUFS, 2 s fades so the loop doesn't
  click). It plays only after the visitor turns Sound on, pauses through
  the video section, resumes where it left off, and runs under the SFX.
  Ydan earlier asked about the BBC Sound Effects archive: free for
  personal/educational use only, so commercial use needs a licence via Pro
  Sound Effects.
- **Scroll sound effects (2026-12-05):** two additions, both behind the
  Sound toggle:
  - **Scrub: removed at Ydan's request (2026-12-05).** The `hlmove` listener
    is gone; `Sound.scrub` stays in sound.js unused. The notes below
    describe it as it was.
  - (Was) **Scrub:** a filtered-noise "film running" texture. **It plays only
    while text is being highlighted** (Ydan's request): word brightening,
    marker sweeps and the zoom underline report their motion each frame as
    an `hlmove` event, and the scrub's level and brightness follow that
    speed. Silent for plain scrolling. It fades out about 90 ms after the
    highlight stops.
  - **Settle sound:** when the page glides onto the next beat, it plays the
    zoom sweep inside the zoom stage and a directional whoosh elsewhere.
  - Verified: silent at rest, scrub during a flick, settle sound on
    landing, no stuck audio.
- **Hero overlap fixed:** the name is capped at min(17.5vw, 26vh), so it
  clears the timeline on wide, short screens. Verified from 1280×620 to
  2560×1080.
- **Still open:** the bio (marked "Bio coming soon" on the page), and the
  embed restriction on two videos (A$AP Rocky claim on Manila: replace the
  song or upload a clean cut).

## Feeling curve (intended, shared by every prototype)

| Act | Feeling | What on screen causes it |
|---|---|---|
| Hook | Impact, "oomph" | The name cuts in on a hard frame, the playhead slams, the timeline snaps into place |
| Craft | Momentum | Clips assemble and cut at speed while the timecode runs |
| Work | Appetite | The reels, playable and labelled like real clips |
| Breath | Trust | One quiet beat: who Ydan is, in plain words (the 20% that is not intense) |
| Contacts | Resolve | The playhead reaches the end of the timeline, where the CTA sits |

**Peak:** the hero. "The site opens like a beat drop: his name cuts in on the
frame and the whole timeline snaps in under it." It lives in act 1, so the hero
gets the biggest motion budget.

**Tell-someone sentence:** "It's the site where scrolling scrubs his edit
timeline, and his contacts are the last clip."

**Authored silence:** the Breath act is quiet on purpose, so don't flag it as
dead scroll.

## Constraints

- No Blackmagic or DaVinci logo, wordmark, icons or exact page names. The
  interface is a generic editing (NLE) timeline: tracks, playhead, timecode,
  clips, viewer. It is inspired by that workflow, not a recreation of it.
- No invented numbers: no client counts, view counts or retention percentages
  until Ydan supplies real ones.
- No em dashes in visible copy. No scroll cues. No section counters.
- Copy is placeholder voice for Ydan to approve.
