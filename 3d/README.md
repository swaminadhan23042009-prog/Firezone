# FireZone 3D rebuild

## Direction
Balanced-quality, browser-based, third-person battle royale. The existing 2D game remains untouched on `main`; all 3D work is isolated on `3d-rebuild`.

## Architecture
- Three.js for rendering and scene management.
- Rapier (Phase 2/3) for character/world physics and collision.
- GLB/GLTF assets with animation clips for the player, weapons, props and environment.
- JavaScript modules split by world, player, combat, UI and game state.
- Supabase is a later option for accounts, matchmaking and persistence; real-time multiplayer needs an authoritative game server, not just a browser client.

## Quality/performance target
- Balanced visual detail, baked/simple materials where possible, capped device pixel ratio, shadow-map limits, fog and distance culling.
- Mobile landscape support and touch controls.
- Target stable 30–60 FPS depending on device; no guarantee until profiling on target phones.

## Milestones
1. **Phase 1 — 3D foundation:** renderer, island blockout, lighting/fog, third-person follow camera, keyboard and mobile movement prototype.
2. Phase 2 — replace placeholder soldier with animated GLB, add camera collision and Rapier character controller.
3. Phase 3 — weapons, aiming, hit detection, health, effects and sound.
4. Phase 4 — loot, safe zone, match flow and AI opponents.
5. Phase 5 — mobile optimisation, device testing and PWA integration.
6. Phase 6 — authoritative online multiplayer and matchmaking.

## Phase 1 prototype
Open `3d/index.html` through a local static server or preview deployment. The prototype uses a CDN import for Three.js, so an internet connection is needed to load the library. The soldier is currently a placeholder mesh; this is not the final character art.
