# Emberwick Light

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/qingwaUU/emberwick-light/rank.svg)](https://make.fun/leaderboard/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/qingwaUU/emberwick-light/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete original point-and-click adventure game, made for the
[best-point-and-click-game-20261206-2000](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
bounty on make.fun. Pure static files, canvas 2D, zero network requests,
no external assets — every pixel is drawn in code and every sound is
synthesised with WebAudio.

## The story

Mara is the keeper of Emberwick Light, and tonight is her last night
before the lighthouse is automated. One lamp, one long dusk, one cat
with opinions — light the tower lamp before dawn, or the ships will
have no light to follow home.

## How to play

- **Click** a hotspot to walk over and interact with it. Hovering shows
  the hotspot's name and turns the cursor into a pointer.
- **Click an inventory item** to select it, then click a hotspot to use
  it on that hotspot.
- **Click the dialogue box** (or press Space / Enter) to advance the
  conversation. Press **Esc** to put an item away, **M** to mute.
- The inventory strip is always visible at the bottom of the screen.

## The puzzle

1. Read the **logbook** on the table — the old keeper left notes.
2. Use the **brass key** on the **rusted fuse box** to restore power.
3. Use the **oil can** on the **brass tower lamp**.
4. Find the **matches** on the high shelf — too high for Mara, but Pip
   the cat can reach them, if he likes you. (There is a dried fish on
   the table. Cats remember kindness.)
5. Use the **matches** on the lamp. Light it before dawn breaks.

## Win condition

Light the lamp before the dawn timer runs out. The lamp lit is a win:
dawn breaks over the sea and the win banner appears. If dawn arrives
first, the lamp stays dark — click anywhere to try the night again.

## Determinism and screenshots

- `?seed=N` fixes the randomness (dust motes, wave drift), so the same
  seed always paints the same scene.
- `?shot=start|play|end|cat` jumps to a staged scene state for
  screenshots: `start` is the title and full scene, `play` is the fuse
  box open with the lamp oiled, `end` is the lamp lit at dawn, and `cat`
  is Pip carrying the brass key. Each shot sets
  `window.__shotReady = true` once the frame is painted.

## Run it locally

```sh
node serve.ts
```

Then open <http://localhost:8080> in a desktop browser.

## Originality statement

All art, names, story, dialogue and sound in Emberwick Light are
original, created for this entry. The lighthouse, the keeper Mara, the
cat Pip, and every line of dialogue were written for this game. The
scenery is drawn procedurally on canvas, the music and effects are
synthesised in code, and no third-party images, audio, fonts or text
are used anywhere.
