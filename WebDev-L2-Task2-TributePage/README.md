# Sarnath & Emperor Ashoka — Interactive 3D Tribute

An interactive tribute page dedicated to **Sarnath (Isipatana)** and **Emperor Ashoka**, created for the **Oasis Infobyte Web Development & Designing Internship (Level 2, Task 2)**.

Instead of a static single-page layout, the top section uses Three.js to build the Sarnath complex step by step on scroll while rotating smoothly around the monument, followed by the biography, timeline, and edict sections below.

## How the 3D Stage Works

All 3D meshes and textures (wood grain, architectural blueprint scroll, sandstone reliefs, terracotta brickwork, courtyard paving, and particle sprites) are generated directly in `script.js` using Three.js r128 and HTML5 Canvas—no external `.glb` models or audio files are needed.

Scrolling (or holding the **Hold to Orbit / Advance** button) moves a single camera smoothly through 9 stages:

1. **0% – 11%:** Top-down view of the blueprint scroll resting on a wooden desk
2. **11% – 22%:** Blueprint lines rise into wireframe guides and stone plinths
3. **22% – 33%:** Dhamek Stupa base and carved lower drum assemble around the core
4. **33% – 44%:** Upper terracotta brick drum and dome rise into place
5. **44% – 55%:** Polished Chunar sandstone Ashoka Pillar rises with its bell capital, four lions, and Dharmachakra
6. **55% – 66%:** Courtyard paving, `vedika` railings, `torana` gates, Bodhi tree, and deer figures appear
7. **66% – 77%:** Lighting shifts to golden hour, `diyas` light up, and dust particles drift upward
8. **77% – 88%:** Four clickable monument hotspots appear so you can inspect historical notes
9. **88% – 100%:** Wide 360-degree showcase with manual drag, auto-rotate, and camera reset controls

## Editorial Sections & Controls

- **Visual Tribute Card:** Features `ashoka-pillar-.jpg` along with a secondary Dhamek Stupa card.
- **Biography & Timeline:** Four-part historical essay paired with a five-milestone timeline from 261 BCE (Kalinga) to 1950 (adoption of the Lion Capital as India's National Emblem) and a quote from Major Rock Edict XII.
- **Audio Toggle:** Optional Web Audio API singing-bowl drone and soft phase chimes (off by default).
- **Navigation:** Clickable phase rail on the right, progress bar at the top, and smooth anchor links to jump straight to the reading sections.

## Files

- `index.html` — Page structure, 3D stage HUD, hotspots, and tribute sections
- `style.css` — Responsive layout, Cinzel / Playfair Display + Plus Jakarta Sans typography, and dark/parchment themes
- `script.js` — Three.js scene, procedural textures, scroll/hold controls, and Web Audio synth
- `ashoka-pillar-.jpg` — Tribute photograph of the Lion Capital of Ashoka

## Running Locally

You can open `index.html` directly in Chrome, Edge, or Firefox (it loads the global Three.js r128 script so it works without local server CORS issues), or serve the folder locally:

```bash
cd WebDev-L2-Task2-TributePage
python -m http.server 8080
```

Then visit `http://localhost:8080`.

## Author

Anurag Kushwaha
