# Agent handoff — vehicle studio

## Objective
Model realism for Xueshan Tunnel Legend. Build one identifiable real-world vehicle at a time, not generic meshes with different badges. This is a review repository, **not the production game**.

## Mandatory review gate
- Never modify or push to the game repository as part of candidate work.
- Before editing, identify the exact brand, model, generation, trim, reference images, and manufacturer dimensions. Use authorized, properly licensed references; do not commit private photos or unlicensed downloaded meshes.
- Preserve the existing revision. New variants must receive distinct immutable revision IDs. No overwriting approved geometry.
- Match outline first: wheelbase, roofline, glasshouse, hood, overhangs, pillars, wheel arches, trunk. Only then model lamps, grille, details, materials. Do not assume triangle count indicates likeness.
- For generative/external models use the GLB contract in README. Store candidate files in models/candidates/<model-id>/ with distinct version names. Provide reference provenance and SHA-256. Use tools to check structure, dimensions, orientation, triangle count and loadability; visual approval belongs to the owner.
- Review Studio imports are local; candidates added by another agent can be downloaded/cloned and imported manually. No cloud sync or automatic repo ingestion at present.
- An approved version must be accompanied by human review JSON identifying the exact model ID, revision ID, file hash and orientation. Approval is not automatic authorization for game deployment.
- Integrate only after separate explicit customer instruction, using approved GLB bytes, orientation and consistent dimensions for both player/NPC. Do not reconstruct approved geometry or silently substitute a different output.

## Development
The source is buildless HTML/CSS/ES modules inside dist/. Start `python3 -m http.server 8000 --directory dist` and open localhost. Run `node tests/glb-roundtrip.mjs` after changes. Run `node scripts/export-baseline.mjs` to produce exchange GLBs if needed. No generated exports or user-private data in Git by default.

## Current state
Original game Alpha 1.9.7 geometry: Toyota Corolla Cross, Honda CR-V, Mercedes-AMG C43, BMW 3 Series, Tesla Model 3, Mazda3 5D, Suzuki Swift, Suzuki Carry, Daihatsu Delta, Toyota Town Ace Van, light delivery truck, heavy truck, coach, tank. R1/R2 C43 models are separate; R1 rejected, R2 unapproved. Existing baseline geometry is available for comparison, not acceptance.
