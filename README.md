# Zonefall: Arena Legends

**A top-down 2D survival shooter in one HTML file.** 120 campaign missions, 23 arenas, AI bots that hunt you, three weapons, touch controls on a phone and WASD plus mouse on a desktop. No install, no account, no network calls: it runs offline in a browser tab.

[**▶ Play Zonefall in your browser**](https://tejavision.github.io/Zonefall_Arena21/) - one click, nothing to install. About 640 KB, drawn in code, loads in a second.

![Zonefall, mission 1](docs/zonefall-mission-1.png)

*Mission 1, Training Grounds: ten bots, a closing zone and the Vanguard rifle. Captured from the hosted build.*

## Play it

**[Play Zonefall in your browser](https://tejavision.github.io/Zonefall_Arena21/)** - nothing to install. It is a single self-contained HTML file of about 640 KB. Every arena, character and monster in it is drawn in code, so it loads fast and runs offline.

You can also open **`Play-Zonefall.html`** straight from this repo or from a download: it needs no server and no install.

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

**Works:** the browser game. `node smoke-test.cjs` runs 36 automated checks against the game logic with a simulated canvas and audio object, and on a clean checkout all 36 pass. They cover all 120 levels, all 23 arena layouts, combat, purchases, saving and the self-contained build.

**Not included or not verified:**

- **No Android build.** This repo has no Gradle or Android Studio project. `BUILD-REPORT.md` records an Android build attempt that did not complete, so no APK exists.
- **The Windows prototype is a prototype**, not the campaign: one arena, 15 bots, the rifle only.
- **The in-game art is drawn in code.** `zonefall-art.js` paints each arena's ground, paths, props and cover from seeded noise and gradients, and draws the fighters as rigged figures whose legs, arms, hands and rifle move with walking, aiming and firing. There are no character or prop sprite sheets left in the game. The only image is the lobby background `assets/lobby.jpg`, embedded as base64 in the built file; `node extract-assets.cjs` writes it back out if a clean clone needs to rebuild.
- **No real rendering, audio or device testing.** The Node checks simulate canvas and audio, so frame rate, real rendering and real multitouch hardware are untested.
- **Sign-in and ads are placeholders.** Google and Facebook sign-in are not configured. The Android ad hooks in `platform.js` are test placements only.

## Repo layout

| Path | What it is |
| --- | --- |
| `Play-Zonefall.html` | Built, self-contained browser game. This is the file to open. |
| `index.html` | Sends the GitHub Pages link to `Play-Zonefall.html`. |
| `extract-assets.cjs` | Rebuilds `assets/` from the artwork embedded in `Play-Zonefall.html`. |
| `zonefall.js` | The whole game: arenas, levels, combat, bots, economy, saving. |
| `zonefall-art.js` | The procedural art layer: terrain, props, cover and the animated fighters. |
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

Open `Play-Zonefall.html` directly, or play the hosted copy at https://tejavision.github.io/Zonefall_Arena21/.

To rebuild it from source on a fresh clone, recover the artwork first, then build:

```
node extract-assets.cjs
node build-web.cjs
```

`extract-assets.cjs` needs only Node. It reads the artwork out of `Play-Zonefall.html` and writes `assets/characters/0-7.png`, `assets/props/0-7.png` and `assets/lobby.jpg`, which is what `build-web.cjs` and the tests read.

### Tests

```
node extract-assets.cjs   # once, on a fresh clone
node smoke-test.cjs
```

Node 18 or newer, no dependencies. All 36 checks pass on a clean clone after `extract-assets.cjs`.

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

- `calculate-ai-pwa`: an offline calculator PWA. Its "Ask AI" tab needs a server-side proxy to hold the API key, so it does not answer as shipped; its own README says why and what it would take.
- `jarvis-all-in-one`: a Windows Python/Tkinter desktop assistant.
- `consistent-2d-reels`: a skill prompt for making consistent 2D animation reels.

Each folder has its own README.

## Feedback

Found a bug, or a mission that cannot be finished? [Open an issue](https://github.com/tejavision/Zonefall_Arena21/issues/new) with the mission number and what happened. Balance notes are welcome too: which arena is too hard, which weapon feels wrong.

## AI assistance

The code and artwork were built with AI assistance. This is a vibe-coded project: I set the goal and ship the result, and AI tools write most of the code. `ARTWORK.md` records the image-generation prompts and `BUILD-REPORT.md` records what was and was not verified.

## License

MIT. See `LICENSE.txt`.
