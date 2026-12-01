# Passing Summer

A small top-down pixel-art narrative game about one last summer before everyone leaves town.

Noah has two months left in the town that raised him, and none of his friends know yet. You spend the summer with him — walking the street, shooting hoops, sitting by the lake, watching the light change — and the story ends the same way for everyone.

Everything is drawn from code: the tiles, houses, props, characters and the little sun-lit palette are all painted procedurally onto a canvas. There are no image files and no build step.

## Play

Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000
```

then go to `http://localhost:8000`.

## Controls

| Key | Action |
| --- | --- |
| `W A S D` or arrow keys | Walk |
| `Shift` | Run |
| `E` or `Space` / `Enter` | Talk, examine, advance dialogue |

Touch devices also get an on-screen joystick and an **E** button. The touch controls only appear on devices with a coarse pointer (phones and tablets), so laptops stay keyboard-only.

## Structure

```
index.html      page shell, overlays, canvas
style.css       layout, dialogue, phone, chapter cards, touch controls
js/art.js       procedural tile, prop and character art
js/maps.js      the eight maps, written with a small grid DSL
js/game.js      engine: input, camera, movement, rendering, scene runner
js/story.js     all five chapters plus the final scene, as beat-scripts
```

## A note on the story

Five chapters, one fixed ending. The phone messages, the chapter cards, the rain, the drive out of town — it is meant to be played once, in one sitting, with the sound on.
