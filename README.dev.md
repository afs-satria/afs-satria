# README.dev.md — how this profile is built

Everything on the profile page is a **hand-generated SVG**. No image hosting,
no external avatar services, no gradient soup. Flat colours, thick black
borders, hard offset shadows — neo-brutalism.

## Layout

```
README.md                      the profile itself
assets/
  banner.svg                   hero banner (name + tagline)
  section-*.svg                neubrutalist section headers
  cat-contribution.svg         GENERATED — cat eats the contribution graph
tools/
  brand/make-assets.mjs        builds banner.svg + section-*.svg
  cat/generate.mjs             fetches contributions -> SVG
  cat/svg.mjs                  the renderer (grid, cat sprite, route solver)
  cat/validate.mjs             structural checks, exits non-zero on failure
  cat/frames.mjs               static frame export, for eyeballing motion
.github/workflows/cat.yml      daily regeneration + commit
```

## Rebuilding the brand assets

```bash
node tools/brand/make-assets.mjs
```

## How the banner animation works

`banner.svg` is hand-generated but stays still on the page only if you look at
one frame — it carries five SMIL loops, all CSS/JS-free, so they run inside
GitHub's `<img>` sandbox just like the cat.

| Loop | Element | Effect |
| --- | --- | --- |
| shadow breathe | hard-shadow rect | offset eases 9 → 13 px and back (7 s) |
| marching border | name-plate inner dashed rect | `stroke-dashoffset` 0 → −18 (1.6 s) |
| plate float | name-plate group | `animateTransform` translate 0 → −3 px (4.5 s) |
| terminal caret | rect after `@afs-satria` | discrete opacity blink (1.1 s) |
| live pulse | ring behind the status dot | `r` 5 → 12 px + opacity fade (1.9 s) |
| tile colour cycle | decorative colour tiles | `fill` eases through the palette, staggered (16 s) |
| hazard tape | diagonal lines over the tiles | 45° lines slide one spacing, seamless (1.8 s) |

Both tile effects only animate colour / a clipped overlay, never geometry, so
the black grid around the tiles stays perfectly still and no fill can bleed
past a border.

The smooth loops use shared spline easing (`0.42 0 0.58 1`); the caret blinks
with `calcMode="discrete"` so it snaps on/off instead of fading.

## Rebuilding the cat graph

```bash
# real data (needs a token with read:user)
GITHUB_TOKEN=ghp_xxx node tools/cat/generate.mjs --user afs-satria

# offline preview with a synthetic year
node tools/cat/generate.mjs --demo
```

The workflow runs this daily and commits `assets/cat-contribution.svg` only
when the graph actually changed.

## How the cat animation works

1. The GitHub GraphQL API returns a `contributionCalendar` of weeks → days.
2. Days are bucketed into 5 levels by **quartile of non-zero counts**, so the
   palette adapts to any activity level instead of using fixed thresholds.
3. A route is solved over the 53 × 7 grid:
   - a serpentine seed guarantees a valid Hamiltonian path;
   - a **backbite** shuffle rewires the ends a few thousand times, which turns
     the boring boustrophedon into an organic walk.
4. The cat follows that route with `<animateMotion calcMode="paced" rotate="auto">`,
   and each cell fades out on the exact tick the cat reaches it — the fade
   timing is derived from the cat's visit index, not from grid order.
5. The cat itself is pure SVG: `animateTransform` for the walk bob, a second one
   for tail swish, and `animate` on the eye `ry` for blinking.

Everything is SMIL, so it animates inside GitHub's `<img>` sandbox with no
JavaScript.

## Why the route is deterministic

The PRNG is seeded from the week count, so a given contribution set always
produces the same route. That keeps the daily commit diff meaningful: the file
changes when *your contributions* change, not because the cat picked a new path.

## Checking the output

```bash
node tools/cat/validate.mjs assets/cat-contribution.svg
```

It checks tag balance, `keyTimes` monotonicity and range, `values`/`keyTimes`
length agreement, and that no rect overflows the canvas.

To eyeball the motion without waiting 40 seconds, `tools/cat/frames.mjs` pins
the cat at fixed fractions along the route and writes `assets/_frame_*.svg`
plus an HTML contact sheet.

## Neubrutalism palette

| Token | Hex | Used for |
| --- | --- | --- |
| ink | `#111111` | borders, shadow, type |
| paper | `#FFFDF5` | card background |
| yellow | `#FFD93D` | level 1, name plate |
| blue | `#4DABF7` | accent |
| pink | `#E64980` | level 4, accent |
| orange | `#FF922B` | level 3, cat |
| green | `#51CF66` | accent |
| empty | `#E7E3D8` | level 0 cells |
