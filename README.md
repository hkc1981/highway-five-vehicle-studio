# 雪隧傳說｜車型審查室 (Highway Five Vehicle Studio)

An independent vehicle-model review tool for [雪隧傳說](https://github.com/hkc1981/highway-five-legend). Inspect, compare, revise, and approve the geometry before the production game uses it. The production game repository and deployment are deliberately decoupled.

## Quick start

```sh
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000/ in a WebGL2-capable browser. No package install or build step. HTTPS or localhost is needed for SHA-256 via Web Crypto.

```sh
node tests/glb-roundtrip.mjs
node scripts/export-baseline.mjs
```

The first command tests the original procedural models and GLB parser. The second exports all 15 baseline/provisional revisions as actual GLB binaries under `exports/` (gitignored). Neither command approves or integrates them into the game.

## Human review workflow

1. Select the existing vehicle in the Studio and import one or more self-contained `.glb` files as independent candidates.
2. Inspect each version from multiple angles. Compare with an appropriately licensed or user-supplied real-vehicle photo using the local photo picker. Prefer correct dimensions, silhouette and proportions to high triangle count.
3. Use the owner review controls to mark a specific revision pending, rejected, or approved. Do not let an agent substitute its own visual judgment for the owner.
4. Download the exact original approved GLB and export the review JSON; check the SHA-256 and orientation metadata.
5. Commit authorized candidate assets under `models/candidates/<model-id>/<revision>.glb` with provenance and hash. Once the owner approves the exact revision, put the approved file and matching review record in `models/approved/` and `reviews/`. Do not overwrite an approved artifact in place.
6. Obtain separate explicit instruction to integrate into the game. Player and NPCs should use the same approved source geometry and their own appropriate LODs. Keep collision, wheel rig, damage, gameplay and AI logic in the game repository.

The original models are extracted from game Alpha 1.9.7 (14 distinct vehicle geometries, 15 model revisions including C43 R1 and R2). C43 R1 was rejected for resembling Model 3. R2 is a candidate only. No baseline is automatically approved. The taxi shares Corolla Cross geometry. The tank preview is stationary visual geometry only.

## Model exchange contract

- GLB / glTF 2.0 binary, self-contained; metre units; Y-up, +Z forward.
- Four wheels as independent objects when applicable. Name nodes meaningfully (e.g. `body`, `wheel_fl`, `wheel_fr`, `wheel_rl`, `wheel_rr`).
- PBR materials; separate body paint, glass, rubber, metallic trim and lamp materials where possible.
- Target 10k–30k triangles; higher is allowed when justified. 1024 or 2048 px texture maps are typical. Accuracy before triangle count.
- Use embedded PNG/JPEG/WebP and uncompressed mesh buffers, no external dependencies. Avoid Draco, Meshopt or KTX2 compression.
- Preview supports standard static node transforms, indexed/interleaved/sparse attributes, triangle lists/strips/fans, default morph weights, base color, metallic/roughness, normals, emissive, AO, vertex colors, and alpha modes. Lighting is a real-time approximation; advanced optional material effects, animations and skinning are not supported.
- Import limit: 100 MB per GLB, 2 million transformed vertices, 2.5 million triangles. WebGL2 required for external models.

## Architecture

- `dist/index.html`, `style.css`, `studio.mjs`: Studio interaction and revision-specific manual review.
- `dist/models/`, `dist/*-mesh.mjs`: original per-car shape definitions and geometry.
- `dist/vehicle-mesh.mjs`, `vehicle-raster.mjs`, `vehicle-surface.mjs`: shared mesh and procedural renderer.
- `dist/glb-model.mjs`: GLB 2 reader/writer; `dist/glb-viewer.mjs`: GPU material preview.
- `dist/model-storage.mjs`: local IndexedDB original GLB storage. No server sync. Approval notes are browser-local; export JSON explicitly.
- `tests/glb-roundtrip.mjs`: triangle preservation and an independent UV/indexed/embedded-texture transformation fixture.
- `scripts/export-baseline.mjs`: generate exchange GLB files for all included revisions.

## Privacy and deployment

This GitHub edition deliberately omits the private Sites deployment manifest, owner-supplied reference photo, and any browser-local review records/uploads. Use the local reference picker for your own photos. The currently hosted Studio is separate; this repo does not automatically redeploy either the Studio Site or production game.

Read [AGENTS.md](AGENTS.md) before changing models.
