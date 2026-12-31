---
name: kino-3d
description: "Кодпен жасалған 3D көріністі (Three.js/WebGL) киноға айналдырады: instancing, PBR текстура, су шағылысуы, bloom, көлемді жарық, көлемді түтін, боран, мұздың/заттың жарылуы, color grading. Turns a plain code-made 3D scene into a cinematic one, as a web page or an mp4 (9:16 or 16:9). Use for «3D көрініс жаса», «кино сияқты 3D», «әдемі 3D видео», «пойыз/кеме/көлік/қала/табиғат 3D», «түтін, қар, боран, жарылыс қос», «3D-ні әдемі қыл», cinematic Three.js, or whenever a Three.js scene looks flat, plastic or toy-like, even if the user names none of the techniques. Not for AI-generated video prompts (Veo, Gemini) or CAD/3D printing."
---

# Кино 3D

Fourteen layers separate a toy-looking scene from a film-looking one. "Make it beautiful" gives no direction; each layer below names a concrete technique. Use the ones the scene needs, not all of them every time. Reply in the user's language (usually Kazakh), in plain words.

| # | Layer | The short prompt | What it fixes |
|---|---|---|---|
| 1 | Instancing | «7600 шыршаны InstancedMesh-пен көбейт» | empty world |
| 2 | PBR textures | «темір, тас, қарға PBR текстура бер» | everything looks like plastic |
| 3 | Reflections | «суға planar reflection қос» | dead water or floor |
| 4 | Bloom | «терезе мен шамға emissive + bloom» | lights that do not shine |
| 5 | Volumetric light | «прожекторға volumetric light пен тұман» | no air, no depth |
| 6 | Color grading | «кино түсін бер: ACES + жылы күн батуы» | looks like a game, not a film |
| 7 | Procedural modeling | «кемені бөлшектеп құрастыр: корпус, терезе, таяныш, діңгек» | subject is a few boxes |
| 8 | Displacement | «тегіс жерден displacement-пен тау тұрғыз» | cone mountains, flat ground |
| 9 | Shadow mapping | «shadow map қос» | objects float, no weight |
| 10 | Image-based lighting | «аспанның өзімен жарықтандыр (PMREM)» | flat light, black metal |
| 11 | Slope masking | «қарды тек жататын жеріне сал» | snow, moss or dust painted everywhere |
| 12 | Raymarching | «түтінді raymarching-пен жаса» | smoke made of balls |
| 13 | GPU particles | «GPU particles-пен боран соқтыр» | still, empty air |
| 14 | Procedural destruction | «мұзды Voronoi-мен қақ жар» | nothing reacts to the subject |

## More words to ask with

These have no ready code in `assets/`: build them when a scene needs them, and check them in stills.

| Word | The short prompt | What it gives |
|---|---|---|
| Procedural rocks | «текшені procedural жартасқа айналдыр» | cliffs, arches and pillars instead of boxes |
| Triplanar texture | «тасқа triplanar текстура: жарықшақ, мүк» | texture that does not stretch on steep sides |
| Gerstner waves | «суға Gerstner waves бер» | water with real rolling crests |
| Fresnel reflection | «суға Fresnel reflection қос» | clear water close by, mirror far away (the lake in `scene.html` uses it) |
| Spray particles | «артынан spray particles, ақ көбік шашырат» | foam and drops behind a boat or wheels |
| Atmospheric scattering | «atmospheric scattering: алтын сағат» | distance fades into the colour of the sun |
| Physics | «арқан керілсін, шапан желпілдесін» | weight: taut rope, cloth in the wind, a leaning body |
| Signature detail | «бір ерекше деталь қос» | one thing people remember, made with far more care than the rest |
| Scale | «масштаб: алып нәрсенің қасына кішкентай адам қой» | huge things look huge |
| Motion | «іс-қимыл: артта жүрген адам, көлік, құс» | a world that lives without the subject |

For physics in rendered video, simulate once at load with fixed steps and store the result, then read it by `t`; a live simulation breaks rendering in parts.

## Start from a working scene

Two tested single-file scenes. Copy the closer one into the user's project and change it; do not rewrite the pipeline from memory, because pass order and colour space are easy to get subtly wrong. Read the file before editing.

| File | What it shows | Layers (table numbers) | `?level=` |
|---|---|---|---|
| `assets/scene.html` | train by a mountain lake at sunset | 1-6; also 8-11 in simpler form | 0..6, same order as the table |
| `assets/ice-ship.html` | icebreaker splitting ice in a blizzard | all except 3 | 0..11, in the order below |

`[n]` marks in each file follow that file's own `level` order. For the ship: 1 modeling, 2 displacement, 3 instancing, 4 PBR, 5 shadows, 6 image-based light (bloom and grading come on with it), 7 slope snow, 8 volumetric light, 9 raymarched smoke, 10 particles, 11 destruction.

To add one effect to another scene, copy its function from `ice-ship.html`: `snowOn(material)`, `makeSmoke({...})`, `makeSnow({...})` and the block marked `[11]`. The first three also need `GL_NOISE`, `ON`, `rnd` and the time uniforms set in `renderAt`. `&name=` sets the name on the hull.

- `buildSubject()` is the hero object. Replace it with what the user asked for: car, yurt, ship, city block. The train is only an example, so do not hand it back when they asked for something else. A changed subject usually needs a changed world too: `heightAt` (terrain), the track and sleepers, poles, camera and speed in `renderAt`.
- `LOOKS` holds all light and colour: sky, sun, fog, exposure. Change the mood there.
- `?level=` shows how many layers are on. Good for a before/after video.
- All motion is computed from `t` in `renderAt(t)`. Keep it so: no `Math.random()`, clock or accumulated state per frame, or the video will flicker and parts will not join.

If the user already has a scene, keep it and bring the layers into it in the order above.

## What makes each layer work

1. **Instancing.** One geometry, thousands of matrices. Vary scale, turn, tilt and colour per instance, thin out with noise so there are clearings, and split into chunks so off-screen ones are culled. A repeated perfect cone still looks like a toy: jitter its vertices.
2. **PBR.** Build colour, normal and roughness from one height field so they agree. Only colour maps are sRGB. Metal without `scene.environment` renders black: make one from the sky with PMREM. High `metalness` takes on the sky's colour, so keep painted metal around .3.
3. **Reflections.** `Reflector` draws the scene a second time, so it doubles the cost. Break the mirror with small ripples, stretched more vertically. Keep a floor under the Fresnel term or the reflection vanishes near the camera. Works for wet asphalt or a polished floor too.
4. **Bloom.** Emissive intensity well above 1, a half-float target, threshold 1, so only lamps glow. If the subject looks washed out, lower strength and radius first. Add real point lights near glowing windows, or they will not light anything.
5. **Volumetric light.** Additive cones with soft edges, falloff and drifting noise, plus exponential fog. A beam shows against something dark; seen against a bright sky it disappears.
6. **Grading.** Order: render → bloom → `OutputPass` (ACES) → grade. Cool shadows, warm highlights, slight vignette and grain. Put the low sun behind the subject for silhouettes and rim light. Go easy on saturation: ACES already pushes sunset colours.
7. **Procedural modeling.** Describe a curved body with a few small functions (deck line, stem, half-width) and build the surface from them; then everything attached to it (portholes, rails, name) can ask the same functions where to sit. Repeated small parts (windows, posts) are instanced.
8. **Displacement.** Ridged noise makes peaks, ordinary noise makes hills. Recompute normals after moving vertices, and place trees with the same height function.
9. **Shadows.** One sun with a tight shadow box that follows the subject; a huge box gives blurry steps. Shadows need contrast between sun and ambient, so lower the ambient if they do not show.
10. **Image-based lighting.** Turn the scene's own sky into an environment map with PMREM, so light and reflections match the backdrop.
11. **Slope masking.** Mix snow in by the world normal's upward part plus noise, after the normal map, so ledges catch snow and cliffs stay bare. Works for moss, sand and dust.
12. **Raymarching.** Smoke density is a curved plume minus noise, sampled along the view ray inside a box. Darker smoke needs light samples toward the sun; grain or stripes mean the step is too long, so raise `steps`. It is the slowest layer: shrink the box first.
13. **GPU particles.** The vertex shader places each flake from its seed and `t` and wraps it around the camera. Stretch flakes along the wind for speed; fade those near the lens.
14. **Procedural destruction.** Cut the sheet into Voronoi cells ahead of time. Each piece's position depends only on its place, the subject's position and `t`, never on the previous frame, so video can be rendered in parts. The shadow needs the same vertex code (`customDepthMaterial`). Add flying splinters to hide the regular pattern.

Composition matters as much as the layers: camera low, a three-quarter view so the subject recedes into depth, sky visible, something dark in the foreground.

## Render and check

Needs Node, Playwright with Chromium, and ffmpeg for mp4.

```bash
npm i three@0.188.0        # in the project folder; the script serves it instead of the CDN
node <skill>/scripts/render.cjs scene.html still.png --t 2                       # one frame
node <skill>/scripts/render.cjs scene.html video.mp4 --dur 6 --fps 30 --w 1080 --h 1920
node <skill>/scripts/render.cjs scene.html part.mp4 --level 3 --start 3 --dur 1    # one piece of a before/after (ship: up to --level 11)
```

Render stills at the start, middle and end and look at them before rendering video: check that the subject is in frame, nothing pokes through the ground, water reflects, and no area is pure black or white. Fix, then render. The script stops with an error if a shader fails to compile.

Without a GPU a 720×1280 frame takes about 2 seconds, and 1080×1920 clearly longer, so 6 seconds of video is several minutes. Run it in the background, tell the user, and test with a short clip first. For speed, lower `--trees`, the terrain segments or the size.

## Hand over

- Video: send the mp4. The renderer makes no sound; add music, voice or captions with a video skill if the user wants them.
- Web page: send the HTML. It loads three.js from a CDN, so it needs internet, and a weak phone may stutter: offer fewer trees.
- Say in one or two lines what was made and offer one next step, such as another time of day.
