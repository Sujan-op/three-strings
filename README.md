# Three Strings

A vertical (1080x1920, 30 fps, about 1 min 42 s) "In this town..." short, built with Remotion and three.js.

## Render it on GitHub

1. Make a new repository and put everything in this folder at its top level.
   The hidden `.github` folder must go too. Dragging files into the GitHub website can skip it,
   so check that `.github/workflows/render.yml` is there. `git push` or GitHub Desktop keeps it.
2. Open the **Actions** tab, choose **Render video**, press **Run workflow**.
   Pick scale `0.5` for a quicker test or `1` for the final.
3. When it finishes, download **three-strings-video** from the bottom of the run page.

The job renders 12 parts side by side, then joins them and adds the sound.
My estimate is 10 to 30 minutes of waiting at full size. The parts use a few hours of runner time in total,
which counts against the free minutes of a private repository. Public repositories are not charged.

If one part fails, use **Re-run failed jobs**. The finished parts are kept.

## Render on your own computer

    npm ci
    npx remotion render src/index.ts ThreeStrings out/video.mp4 --gl=angle

## Where to change things

| What | File |
|---|---|
| Shots and camera moves | `src/story/shots.tsx` |
| Captions | `src/story/Film.tsx` |
| Sets and props | `src/story/sets.tsx`, `src/story/props.tsx` |
| Final sound mix | `public/audio.wav` (rebuild with `python3 tools/mix.py`, needs numpy and ffmpeg) |

A few still frames: `node tools/check.mjs 0.35 100,900,2000` (saved in `out/check`).
