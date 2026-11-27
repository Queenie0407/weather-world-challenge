# Boss portrait atlas

- Runtime asset: `dist/assets/boss-atlas.png`
- Art source: `host_image`
- Route: Codex `image_gen`
- Generated size: 1536 × 1024
- Layout: 3 columns × 2 rows, 512 × 512 source cell
- Reference: `dist/assets/puffi.png` for Weather Guardian Puffi identity and overall game style

## Cell order

1. Grumble
2. Thermo Twins — Blazer and Frosty
3. Thunderfang
4. Gear Gobbler
5. Forecast Phantom
6. Weather Guardian Puffi

## Art direction

Premium rounded HD 2D children's mobile-game portraits with crisp dark-blue outlines, controlled saturated colours, cel shading and expressive friendly faces. Each character is isolated in one equal atlas cell with safe margins. No text, UI, logos or borders. Weather Guardian Puffi preserves Puffi's white cloud face, teal neckerchief and yellow rain boots, adding a rainbow-edged cape, star badge, cloud helmet, weather shield and voice-magic wand.

## Runtime use

CSS displays the atlas at `background-size: 300% 200%` and selects each cell with background position. Locked bosses are shown as dark desaturated silhouettes and reveal their colour on hover or keyboard focus.
