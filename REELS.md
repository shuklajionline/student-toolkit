# Reels for @studenttoolkit (order of the Boss, 30 December 2026)

Not only pictures: engaging reels are the main format. At least two of three posts are reels; a carousel only when the topic needs reading or saving, or when no good reel can be made that day.

## What makes one worth watching
- One student problem, one idea, 12 to 25 seconds, 1080 x 1920, 30 frames a second.
- Second 0 to 2: the hook. A number, a question or a mistake the student knows ("4 bunks left. Or zero?"), already moving, no logo, no greeting, no title card.
- Something new on screen every 1.5 to 2.5 seconds: a number that counts, a bar that fills, the tool being used on a phone screen, a before and after. Moving slides with a slow zoom are not a reel.
- A small open question early, the answer near the end, and an ending that leads back into the first picture, so that it loops.
- Big text, at most 8 words at a time, inside the middle area (keep 250 px free at the top, 350 px at the bottom and 120 px at the right). It must work without sound.
- Last 2 seconds: one next step, for example "Apna attendance check karo: studenttoolkit.online".
- Simple English with a little Hindi. The look of the site: navy to electric blue, white, ice blue, Anybody and Hanken Grotesk.
- Change the type from day to day: quick maths, myth and truth, "do this, not that", tool demo, story of one (clearly made-up) student, countdown to an official date.

## How to make it for free
1. Write hook, beats and ending first, with seconds. Write five hooks, take the strongest, say why in `LOG.md`.
2. Build it as one HTML page whose picture depends only on a time value, `window.seek(t)`. Take each frame with the headless browser and join them with ffmpeg: H.264, yuv420p, 30 fps, `+faststart`, normally under 20 MB. If ffmpeg is missing, get it from the normal package source (apt, or npm `ffmpeg-static`). No other downloads.
3. Sound: only what you make yourself, such as soft clicks and a simple beat made with ffmpeg or code. No music, voices or clips of others. Silence is better than bad sound.
4. Make one contact sheet with a picture for every second and look at it: hook clear, nothing cut off, no typing mistake, no still part longer than 3 seconds. Check length, size and format with ffprobe. Mend and look again.
5. Save `reel.mp4`, `cover.jpg`, source and caption in `content/<date>-<short-name>/`.

## Learn
Compare reels with carousels by views, watch time, saves and shares as far as Buffer shows them. After three reels of one kind far below the others, drop that kind.
