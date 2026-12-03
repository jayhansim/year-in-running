# 2026 · Year in Running

A slideshow recapping a year of running, styled like a Spotify Wrapped recap. You can click through it on the web, record it as an Instagram Reel video, or export each slide as an Instagram post image.

## Run it

```sh
python3 -m http.server 8765
# open http://localhost:8765
```

Serve it from a local server rather than opening the file directly. PNG and video export need the fonts and images to come from the same origin.

## Edit content

Every bit of text, every number and every photo path lives in **`data.js`**. The values in it now are placeholders.

- Highlight photos go in `photos/highlights/`. Medal photos go in `photos/medals/`. Point the `photo` field at the file, for example `"photos/medals/marathon.jpg"`. An empty `photo` shows a striped placeholder.
- Add or remove entries in `highlights` to get one highlight slide per entry.

## Formats

| Toolbar | Stage size | Use |
|---|---|---|
| Web 16:9 | 1920×1080 | presenting / sharing a link |
| Reel 9:16 | 1080×1920 | Instagram Reel (content kept clear of the IG UI zones) |
| Post 4:5 | 1080×1350 | Instagram carousel post |

URL: `?format=web|reel|post#<slide>`. Add `&clean=1` to hide the toolbar, or `&still=1` to turn off animations.

## Export

- **PNG**: saves the current slide at the full stage size.
- **All PNGs**: saves a zip with every slide. Use this in Post format for an IG carousel.
- **● Record video**: renders every slide and plays them back with an orange wipe and a slow zoom. It records in real time to `.mp4`, falling back to `.webm`, and takes about 40s. Keep the tab in front while it runs. Use this in Reel format.
- **Play** (or `P`) autoplays the deck with story progress bars, so you can screen-record the live animations instead.

## Keys

`←/→` or `Space` to navigate · `P` to play or pause · `H` to hide the chrome · `1/2/3` to switch format

## Files

- `data.js`: the slide content
- `slides.js`: the slide templates
- `styles.css`: design tokens and per-format layouts
- `decor.js`: the seeded splatter, speed lines and chart
- `app.js`: the player and exports
