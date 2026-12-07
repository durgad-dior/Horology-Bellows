# G1505: Horology Bellows

A browser-based 2D steampunk mechanical puzzle game set inside the intricate clockwork interior of an antique pocket watch. Compress air bladders to drive escapement-pallet bellows, transfer rotational momentum across coupled gear rings, route shared pressure with diverter valves, evade slipping mainspring coils, and sustain forge hearth temperatures across four progressive chambers.

## Game Objectives

- **Manage Air Pressure:** Compress pressurized bladders without exhausting reserves prematurely.
- **Sustain Forge Hearths:** Keep every hearth within its **Yellow Target Temperature** zone for the required stability duration while avoiding **Red Critical Overheat**.
- **Synchronize Coupled Gears:** Spin upstream gear rings to transfer momentum and unlock downstream mechanical clutches.
- **Avoid Slipping Mainspring Coils:** Anticipate red warning tracks and time pneumatic pulses when conduits are clear.

## Technologies Used

- **HTML5** & **HTML5 Canvas** (procedural steampunk visuals, gears, flames, pressure pulses, and particles)
- **CSS3** (responsive brass-and-slate HUD, modal screens, mobile-friendly layout)
- **Vanilla JavaScript** (modular component architecture, `requestAnimationFrame` delta-time loop, `localStorage` persistence, and procedural Web Audio API sound synthesis with zero external dependencies)

## Installation & How to Run

1. Clone or download this repository:
   ```bash
   git clone <YOUR_GITHUB_REPOSITORY_URL>
   cd horology-bellows
   ```
2. **Option A (Direct Open):** Double-click `index.html` to open it directly in any modern browser (Chrome, Edge, Firefox, Safari).
3. **Option B (Local Web Server):** Serve the folder with any static server, for example:
   ```bash
   npx serve .
   # or
   python -m http.server 8080
   ```
   Then visit `http://localhost:8080`.

## Controls

| Input | Action |
| :--- | :--- |
| **Mouse / Touch** | Click or tap Air Bladders to compress; click Diverter Valves to switch pipe routes; navigate menus |
| **1 – 4** | Compress Air Bladder 1–4 directly |
| **Space** | Compress currently selected Air Bladder |
| **Tab / Left / Right Arrows** | Cycle selected Air Bladder |
| **R** | Restart current chamber |
| **H** | Show / cycle chamber hint |
| **M** | Mute / unmute audio |
| **Esc** | Pause / Resume (or return from sub-menus) |
| **Enter** | Confirm / Start / Advance screen |

## Four-Level Progression

1. **Level 1 — First Ignition (Easy):** Introduces two air bladders, two escapement-pallet bellows, coupled gears, and two linked hearths (`70°–105°` for `5.0s`).
2. **Level 2 — Slipping Mainspring (Medium):** Adds moving slipping mainspring coils patrolling outer conduits on predictable cycles, plus a third center auxiliary bladder (`75°–105°` for `6.0s`).
3. **Level 3 — Interconnected Gear Chamber (Hard):** Introduces three hearths with distinct temperature targets, sequential gear synchronization locks (`Ring 1 → Ring 2 → Ring 3`), and clickable pressure diverter valves (`7.0s` stability).
4. **Level 4 — Master Horology Engine (Expert):** A four-quadrant grand chronometer combining four hearths, four bladders, a closed four-ring synchronization loop, dual diverter manifolds, and dual alternating mainspring coils (`8.0s` stability) culminating in the **Master of Horology** victory sequence.

## Project Structure

```text
horology-bellows/
├── index.html              # Game shell, Canvas, HUD, and menu screens
├── style.css               # Responsive dark-metal, bronze, and gold styling
├── script.js               # Module entry note
├── README.md               # Project documentation
├── .gitignore              # Git ignore rules
└── js/
    ├── main.js             # Application bootstrap
    ├── Game.js             # Top-level coordinator and game loop
    ├── GameEngine.js       # Simulation, pressure pulses, win/loss evaluation
    ├── GameState.js        # State machine and localStorage persistence
    ├── Renderer.js         # Responsive HTML5 Canvas pocket-watch renderer
    ├── InputHandler.js     # Mouse, touch, and keyboard input mapping
    ├── AudioManager.js     # Web Audio API procedural sound effects & ambience
    ├── LevelManager.js     # Level registry and entity instantiation
    ├── UIManager.js        # HUD, menus, level cards, hints, and victory UI
    ├── Physics.js          # Geometry, polyline interpolation, and collision helpers
    ├── components/
    │   ├── AirBladder.js   # Pressurized air reservoir & compression animation
    │   ├── Bellows.js      # Escapement-pallet bellows & sync lock logic
    │   ├── Gear.js         # Procedural toothed gears & momentum transfer
    │   ├── Hearth.js       # Forge temperature, target zones, and flame visuals
    │   └── Mainspring.js   # Deterministic moving coils & warning detection
    └── levels/
        ├── level1.js       # Level 1: First Ignition
        ├── level2.js       # Level 2: Slipping Mainspring
        ├── level3.js       # Level 3: Interconnected Gear Chamber
        └── level4.js       # Level 4: Master Horology Engine
```
