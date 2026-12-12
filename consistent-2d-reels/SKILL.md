---
name: consistent-2d-reels
description: Plan and produce consistent original vertical 2D cartoon educational reels with reusable vector characters, cinematic staging, expressive animation and synchronized captions.
---
# Consistent 2D Reels
Use when asked to create an animated science, history or educational short. Read references/style-guide.md and inspect the reference contact sheet before planning. Use it for visual analysis only, not for copying characters or scenes verbatim.

## Workflow
1. Accept topic, language, target duration and output directory. Default to English, 60–90 seconds, 1080x1920, 30 fps. Ask only for essential missing details. Verify historical claims and distinguish legends from established facts. Write an original script.
2. Produce narration and a timestamped shot list. If narration audio is supplied, use its actual duration and align scenes to it. Otherwise provide a scratch timing track and clearly label it. Never claim to have generated audio unless a real file exists.
3. Create original reusable SVG/vector assets: character model sheets, expressions, poses, backgrounds and props. Maintain stable proportions, line weights, palette and costumes. Prefer authored vector shapes over generated raster artwork. Keep assets separated by layer and use a manifest.
4. Animate with an available renderer (e.g. Blender with orthographic camera and flat materials, or SVG/Canvas with deterministic frame rendering). Choose based on installed software. Use keyframes, easing, anticipation, blinks, pose changes, parallax and restrained camera moves. Avoid static slideshow output. Keep educational depictions non-graphic and avoid actionable harmful mechanisms.
5. Generate captions from narration timestamps. Use short readable chunks, white text with dark outline and yellow emphasis. Keep inside safe margins. Use licensed fonts and audio; document provenance.
6. Render a 5–10 second proof first. Check consistency and motion, then render remaining scenes in batches. Save source, assets, shot list and progress after every batch. Resume from manifest rather than restarting. Never delete previous work without permission.
7. Export MP4 H.264, yuv420p, AAC if audio exists, plus SRT, thumbnail from a clean rendered frame, title, description and source project. Verify actual files with available tools. If renderer or dependencies are missing, report the blocker and deliver editable source instead of pretending a video exists.

## Acceptance checks
- Original story and characters; stable design across all shots.
- Vertical framing, readable captions, no clipping, no unexplained visual discontinuity.
- Motion in each scene; audio/caption synchronization; no missing assets.
- Inspect sampled frames and verify duration, resolution, audio and playback before delivery.
- Do not promise identical results across runs: preserve and reuse approved asset library and render settings.
