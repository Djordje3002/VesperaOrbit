<h1 align="center">Vespera · A planetary atlas</h1>

<p align="center">Tilt a ringed planet until its rings almost disappear. The shadow on the clouds gives away their shape.</p>

<p align="center"><a href="https://djordje3002.github.io/VesperaOrbit/"><strong>Explore the atlas ↗</strong></a> &nbsp; · &nbsp; Three.js · WebGL 2 · GLSL</p>

[![Aurelia with a luminous ring plane and the moon Elara](https://github.com/user-attachments/assets/ba33a6ca-3125-47d9-858c-2799d4ad84d3)](https://djordje3002.github.io/VesperaOrbit/)

## Compare two ring systems

On **Aurelia**, drag vertically until the rings turn edge-on. Press **F** to hide the controls and follow the shadow across the surface. Return to the atlas and switch to **Niveus** to compare its steeply tilted rings.

All four planets, their satellites and their measurements are fictional.

## A short tour

| World | Satellite | What to look for |
| --- | --- | --- |
| Aurelia | Elara | Gaps in the amber ring system and its shadow on the cloud deck |
| Oryn | Thale | Bands of cobalt and a cold blue rim along the night side |
| Pyra | Ida | Bright fissures in a dark volcanic surface |
| Niveus | Mira | A steeply inclined ring plane and a violet atmosphere |

![The violet atmosphere and inclined rings of Niveus](https://github.com/user-attachments/assets/e1dfdc2b-ed15-470f-86a1-5ac1e9fa0e64)

## Controls

| Input | Result |
| --- | --- |
| Drag horizontally or vertically | Rotate the surface or tilt its orbital plane |
| Planet thumbnails, arrow buttons, ← / → or wheel | Move between planets |
| Planet profile | Read field notes and measurements |
| F or Focus mode | Hide the interface and center the planet |
| Escape | Close the dialog or leave focus mode |
| Pause button, or Space when the page has focus | Freeze ambient motion |
| Atlas or the Vespera mark | Return to Aurelia and reset the viewing angle |

Touch devices use the same drag gesture. Reduced-motion preferences disable automatic orbiting and the travel animation on initial load. The profile and about panels use native dialogs.

## How it works

- **Surfaces.** A seeded noise table drives layered color bands, small disturbances and narrow cracks. Low-resolution maps appear in the navigation. The detailed maps are generated on first use and cached.
- **Light and shadow.** A shared GLSL function describes the translucent rings. One shader tests a ray from the planet against the ring plane. The other checks whether the planet blocks the light reaching the rings.
- **Flight.** A transition scales the current system down as the star field expands. At the midpoint the renderer swaps materials and starts the next approach.
- **Composition.** An orthographic camera keeps the planet in proportion as the viewport changes. On a phone, the text moves below the model. Without WebGL 2 a flat texture preview keeps the atlas readable.

## Run locally

```sh
git clone https://github.com/Djordje3002/VesperaOrbit.git
cd VesperaOrbit
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000). No package installation, cloud account, asset fetch or build step is required. The deployed site uses GitHub Pages from the root of `main`.

## Files and customization

| File | Purpose |
| --- | --- |
| `index.html` | Semantic controls, atlas structure and profile dialog |
| `atlas.js` | World data, procedural texture generation, shaders, rendering and input |
| `style.css` | Layout, interaction states and responsive rules |
| `mark.svg` | Orbital brand mark and favicon |
| `three.min.js`, `manrope.woff2` | Local renderer and typeface |

Change the palettes, tilt, pitch or ring radius in `worlds` to customize a planet. A ring radius of zero hides the rings. To check a change, visit each planet, drag across the terminator, open and dismiss the profile, then try the same actions on a narrow screen.

## Credits

Created for [Djordje3002](https://github.com/Djordje3002). Built with [Three.js](https://threejs.org/) r188 and Manrope. See [third-party notices](THIRD-PARTY.txt) for the MIT and SIL Open Font licenses. Both screenshots show the running site.

[Explore the atlas ↗](https://djordje3002.github.io/VesperaOrbit/) · [More interactive projects](https://github.com/Djordje3002#03--creative-development--3d)
