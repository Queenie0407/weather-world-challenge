# Nubi's Weather World Challenge

A dependency-free voice adventure for PC and iPad. Players help Nubi travel through six weather worlds using English words and sentence patterns.

## Game flow

- Nubi introduces the story in a playful English voice; Chinese is a smaller support layer and can be hidden.
- Four weather words each transform a different obstacle: vine bridge, sunlight path, windmill gate, and cloud bridge.
- Three hearts, a pursuing Grumble, Combo scoring, and Voice Fever create visible pressure and reward.
- A final boss spell asks the learner to repeat all four words before the level result.
- If speech recognition is unavailable or microphone access is denied, the game automatically exposes typed practice controls.

## Run locally

Serve the `dist` directory over HTTP. Microphone access does not work reliably from a `file://` URL.

```powershell
python -m http.server 4173 --directory dist
```

Then open `http://localhost:4173`.

## GitHub Pages

Publish the contents of `dist/` as the Pages artifact, or configure Pages to deploy this folder in a GitHub Actions workflow. The game uses only relative paths and needs no build step.

Speech recognition requires HTTPS outside localhost. GitHub Pages provides HTTPS. Browser support varies; current Chrome and Safari are recommended. A typed practice mode is included when speech recognition or microphone access is unavailable.

## Structure

- `dist/index.html` — game screens and accessible controls
- `dist/styles.css` — responsive layout and weather effects
- `dist/game.js` — speech recognition, scoring, progression, and fallback mode
- `dist/assets/` — generated game artwork
- `dist/fonts/` — locally bundled Fredoka rounded font and SIL OFL license
- `dist/sound/` — locally bundled gameplay and weather sound effects
- `design/world-map.json` — five-island level-select route and progression data
- `design/runner-layout.json` — authored side-scrolling route, obstacle spans, bridges, spawn, and boss exit
- `design/level-1-spec.json` — scene, actor, and interaction specification
- `design/art-provenance.md` — prompts and asset provenance
- `design/boss-atlas-provenance.md` — five boss portraits, Weather Guardian Nubi, generation route, and atlas cell contract

For keyboard-only QA, open `http://localhost:4173/?practice=1` to force the typed practice path.

## Sound effects

Sound effects are from [Sound Effect Lab](https://soundeffect-lab.info/) and are bundled locally for offline-safe gameplay. See `dist/sound/CREDITS.md` for the exact source files and event mapping.
