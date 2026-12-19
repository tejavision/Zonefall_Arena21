# Zonefall: Arena Legends

A top-down 2D survival shooter that runs in one HTML file in the browser, plus a small Windows C++ prototype of the same idea.

## Play it

Open **`Play-Zonefall.html`** in a browser. It is a single self-contained file (about 5 MB, artwork included), so it runs offline with no server and no install.

## The game

You drop into a walled arena, a closing zone shrinks the safe area, and AI bots hunt you. Stay alive until the last one is down.

- 120 campaign missions in 12 chapters of 10. Every 10th mission is an elite opponent.
- 23 arenas, each with its own layout and palette. Training Grounds is free; the other 22 unlock with coins.
- 3 weapons: Vanguard Rifle, Vector SMG, Breach Shotgun (7 pellets a shot). Each keeps its own magazine.
- 8 operators (costumes), unlocked with coins.
- Medkits, grenades, a dash with stamina, armor and ammo pickups, and cover that blocks movement, bullets and line of sight.
- Coins for eliminations, survival time, mission wins and first clears. No real-money purchases.
- Progress saves in the browser's localStorage (`zonefall_v2_progress`, save format version 2), with JSON export and import from Settings.
- You can import your own player or enemy image (PNG, JPEG or WebP, max 2 MB). It stays on the device.
- Controls: WASD and mouse on desktop. On touch screens, two on-screen sticks: left moves, right aims and fires.
- Music and sound effects are generated with WebAudio at runtime. There are no audio files in the repo.

## What works today, and what does not

**Works:** the browser game. `node smoke-test.cjs` runs 36 automated checks against the game logic with a simulated canvas and audio object. On a clean checkout 33 of them pass, covering all 120 levels, all 23 arena layouts, combat, purchases and saving. The run then stops at the check that reads `assets/`, because that folder is not committed (see below).

**Not included or not verified:**

- **No Android build.** This repo has no Gradle or Android Studio project. `BUILD-REPORT.md` records an Android build attempt that did not complete, so no APK exists.
- **The Windows prototype is a prototype**, not the campaign: one arena, 15 bots, the rifle only.
- **Source artwork is missing.** `ARTWORK.md` and `build-web.cjs` refer to an `assets/` folder (16 sprite PNGs, a lobby image, two atlases), but that folder is not committed. `node build-web.cjs` cannot run, and the last three smoke checks cannot pass, until it is there. The artwork itself is embedded in `Play-Zonefall.html`.
- **No real rendering, audio or device testing.** The Node checks simulate canvas and audio, so frame rate, real rendering and real multitouch hardware are untested.
- **Sign-in and ads are placeholders.** Google and Facebook sign-in are not configured. The Android ad hooks in `platform.js` are test placements only.

## Repo layout

| Path | What it is |
| --- | --- |
| `Play-Zonefall.html` | Built, self-contained browser game. This is the file to open. |
| `zonefall.js` | The whole game: arenas, levels, combat, bots, economy, saving. |
| `zonefall.css` | Lobby, HUD and menu styling. |
| `web-template.html` | The template `build-web.cjs` fills in. |
| `platform.js` | Account and privacy modals, plus the optional Android bridge. |
| `build-web.cjs` | Inlines CSS, artwork and scripts into `Play-Zonefall.html`. |
| `smoke-test.cjs` | The 36 Node checks over the game logic. |
| `main.cpp`, `build.bat`, `CMakeLists.txt` | The Windows C++17 prototype. |
| `privacy-policy.html` | Privacy notice for the guest build. |
| `ARTWORK.md` | How the sprite and lobby art was generated. |
| `BUILD-REPORT.md` | Build and test status, including the failed Android attempt. |
| `calculate-ai-pwa/`, `jarvis-all-in-one/`, `consistent-2d-reels/` | Separate small projects, each with its own README. |

## Build and run

### Browser game

Open `Play-Zonefall.html` directly. To rebuild it from source:

```
node build-web.cjs
```

That needs Node and the `assets/` folder described above.

### Tests

```
node smoke-test.cjs
```

Node 18 or newer, no dependencies.

### Windows prototype

Windows only; it uses GDI+ and Win32.

```
build.bat
```

or with CMake 3.20+:

```
cmake -B build
cmake --build build
```

`build.bat` uses MSVC `cl` if it is on the PATH, otherwise MinGW `g++`. The prototype draws the player and enemies as shapes; put `assets/player.png` and `assets/enemy.png` next to the exe to use images instead. Keys: WASD move, Shift sprint, mouse fire, R reload, E heal, Esc pause.

## Stack

Vanilla JavaScript with Canvas 2D, CSS, WebAudio and localStorage. No framework, no bundler, no runtime dependencies. The build script is Node. The prototype is C++17 with GDI+ and Win32. The art is original and was generated with an image model; the prompts are in `ARTWORK.md`.

## Other projects in this repo

Three small projects live here that are not part of the game:

- `calculate-ai-pwa`: an offline calculator PWA with an "Ask AI" tab.
- `jarvis-all-in-one`: a Windows Python/Tkinter desktop assistant.
- `consistent-2d-reels`: a skill prompt for making consistent 2D animation reels.

Each folder has its own README.

## AI assistance

The code and artwork were built with AI assistance. This is a vibe-coded project: I set the goal and ship the result, and AI tools write most of the code. `ARTWORK.md` records the image-generation prompts and `BUILD-REPORT.md` records what was and was not verified.

## License

MIT. See `LICENSE.txt`.
