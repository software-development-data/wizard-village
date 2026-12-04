# Rồng Thần Tiểu Ly: rendering and animation study

Reference: https://github.com/bearbbi08/rongthantieuly (inspected 2026-12-04).

## Verified observations

- The complete recursive Git tree contained 17,572 entries and 16,653 PNG files. Of these, 16,642 are under `server/resources/icon`; another 11 are website assets.
- `server/resources/json/Frame.json` contains 469 frame definitions. Definition `0` references image IDs `13040` and `13041` for standing, `13042`–`13047` for running, and additional IDs for jump/fly/fall, injury and actions. Its logical size is 66 by 90 with `dx`/`dy` offsets.
- Inspecting `server/resources/icon/13040.png` confirms that this is raster character artwork, not JavaScript commands drawing each pixel.
- `server/resources/json/SkillPaint.json` separates action frames, effect-loop counts, timeout fields and dart IDs. `SkillEffect.json` supplies icon sequences and offsets.
- `server/src/main/java/com/beemobi/rongthanonline/effect/EffectImage.java` loads effect image IDs, offsets and delay. This is data handling on the Java side, not a Canvas character painter.
- The README describes a compatible Unity client supplied separately. The inspected repository contains server resources and integrations; it does not provide a complete HTML5 player renderer to drop into this game.
- The root `LICENSE` is Apache-2.0. The README separately refers third-party resources to their applicable terms.

## Applied to Wizard Village

The useful architectural principle is to separate appearance, animation timing and effect release. `js/skillChoreography.js` implements independently authored pose timelines for the existing seven spells, with explicit windup, release and recovery phases. The Canvas fighter interpolates the hands and elbows; native hand lights follow the same pose. Combat queues the gameplay effect until the release phase, and projectile origins mirror and move with the casting hand, including mounted characters.

Spell queues are cancelled by a new action, travel or death. Newly emitted projectiles and effects advance only by the part of the frame after release, preventing frame-rate-dependent projectile travel. Aerial casting preserves bent knees.

No PNGs, original character sprites, JSON tables or source code from this reference were copied into the playable game. Existing human mage artwork and PixelFX effects remain active. This is an animation-system improvement; it does not claim to reproduce the reference's sprite-art quality.

## Verification

`tests/skillChoreography.test.mjs` checks distinct release poses, recovery, cast-speed scaling, 30/60/120 Hz projectile timing, cancellation, mirrored/mounted emission and aerial casting. Existing gameplay, human-rank and save compatibility checks still apply.
