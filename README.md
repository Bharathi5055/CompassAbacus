# COMPASS ABACUS

**Compass Abacus** is an interactive nautical arithmetic and navigation puzzle game built with vanilla HTML, CSS, and JavaScript. Players command a brass azimuth-needle Soroban abacus rig aboard the *HMS Meridian*, solving 20 progressive math and navigation challenges across 10 charted voyages while managing boiler pressure, ledger timers, and magnetic declination storms.

## Features

- **10 Unlockable Levels & 20 Unique Challenges** covering abacus calibration, addition, subtraction, 4-column balancing, 360° compass wrap arithmetic, high-pressure boiler management, and declination storm navigation.
- **Interactive Soroban Abacus Rig** supporting smooth vertical pointer dragging, click-to-snap toggling, and keyboard navigation on 3-rod (`100s–1s`) and 4-rod (`1000s–1s`) brass frames.
- **Azimuth Compass & Central Pressure Gauge** that respond in real time to bead positions, calculation mistakes, and boiler pressure creep (`0–100 PSI`).
- **Declination Storm Mechanics** (Levels 8–10) featuring East/West magnetic variation offsets, lightning/rain overlays, and periodic squall gusts.
- **Synthesized Web Audio Sound Effects** (bead clacks, brass success chimes, steam pressure hiss, storm rumble, and level fanfare) with persistent mute toggle.
- **Full-Viewport Desktop Layout** with Fullscreen mode, Pre-Level Briefings, Pause/Restart controls, Navigator Hints, and `localStorage` progression.

## Quick Start

Open `index.html` directly in a modern browser, or serve locally:

```bash
python -m http.server 8765
```

Then visit `http://localhost:8765/`.

## Controls

| Action | Input |
| --- | --- |
| Move Heaven (5) / Earth (1) beads | Drag vertically or click/tap any bead |
| Lock Bearing & Submit | Click **Lock Bearing & Submit** or press `Enter` |
| Pause / Resume | Click **Pause** or press `Esc` |
| Toggle Sound / Fullscreen | Top-right HUD icons |

## Project Structure

```text
compass-abacus/
├── index.html       # Game shell, HUD, screens, and modal dialogs
├── css/
│   └── styles.css   # Nautical theme (navy, ocean teal, gold, cream)
└── js/
    ├── audio.js     # Web Audio API sound effects synthesizer
    ├── levels.js    # 10 voyages and 20 puzzle definitions
    ├── abacus.js    # Draggable 3/4-column Soroban abacus component
    └── game.js      # Fixed-timestep game loop, gauges, and state persistence
```
