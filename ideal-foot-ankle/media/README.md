# Media: the scan and the pressure relief

Every picture of a foot on the site, and the three hero loops, are drawn by the two programs in
this folder. Nothing here runs on the site: the site ships the files these programs write.

- `scan/` draws the **volumetric scan**: a foot as a smooth implicit surface, shown as glowing
  contour slices on a dark reflective stage. It also draws the stage scenes without a foot (light
  columns, ring fields, a contour field).
- `relief/` draws the **pressure relief**: the pressure field of a footprint as a terrain of
  contour lines and fine points.
- `shoot.mjs` re-shoots everything. `shots.mjs` is the shot list; cameras and gains live in
  `scan/shots.mjs` and `relief/shots.mjs`.
- `sheet.mjs` makes contact sheets for review.

The pictures are illustrations. They are not patient data, and every page that shows one says so
(`illustrationNote` in `src/data/media.ts`).

## Run

From the project root:

```sh
node media/shoot.mjs                      # everything: stills, finder bases, loops, posters
node media/shoot.mjs --stills-only        # stills and finder bases, no loops
node media/shoot.mjs --loops-only         # the three hero loops and their posters
node media/shoot.mjs --medium scan        # one medium: scan | relief | abstract
node media/shoot.mjs --shot scan-sole     # one shot by id; repeat the flag, or use a wildcard: --shot 'finder-*'
node media/shoot.mjs --list               # print the shot list
node media/shoot.mjs --draft              # small quick previews in media/.cache/draft/, nothing shipped
node media/shoot.mjs --jobs 3             # renderer pages working at once (default 2)
node media/shoot.mjs --keep-frames        # reuse loop frames already in media/.cache/frames/
```

Needs Node 22, `playwright` with its Chromium and `sharp` (both resolve from the site's
`node_modules`; this folder adds no dependency), and `ffmpeg` with `libx264` and `libvpx-vp9` for the
loops. The renderers use WebGL2 in headless Chromium. Software WebGL is slow and correct: a
2400 x 1600 scan still takes one to two minutes, a hero loop twenty to forty.

Output:

| What | Where | Format |
|---|---|---|
| Stills and finder bases | `src/assets/media/<id>.webp` | lossless WebP, a source for the picture pipeline |
| Hero posters, hero stills for phones | `src/assets/media/hero-*-poster.webp`, `hero-*-portrait.webp` | WebP quality 86 |
| Hero loops | `public/media/hero-*.mp4`, `hero-*.webm` | H.264 (yuv420p, faststart, no audio) at most 2.5 MB; VP9, smaller |

`media/.cache/` holds the baked foot volume, loop frames and drafts. It is not committed and is
rebuilt when needed: the volume is baked again whenever `scan/foot-sdf.mjs` changes.

A render is a pure function of its shot description, so shooting one id again reproduces its file.

## Shot list

Ids are file names without the extension. Pages use them through `getMedia(id)` in
`src/data/media.ts`, which also holds the alt text.

### Volumetric scan (3:2, 2400 x 1600 unless noted)

| Id | Subject | Camera |
|---|---|---|
| `scan-three-quarter` | whole foot and ankle, the scan sheet crossing the midfoot | front three-quarter, wide |
| `scan-three-quarter-portrait` | the same subject, 4:5, 1920 x 2400 | front three-quarter, wide |
| `scan-inner-side` | the arch | level profile from the inner side, mid |
| `scan-heel-back` | back of the heel and the Achilles tendon | from behind, mid |
| `scan-top` | top of the foot | from above and in front, mid |
| `scan-forefoot` | forefoot and toes | low from the front, close |
| `scan-ankle` | the ankle | from the outer side, close |
| `scan-sole` | the sole, contact areas lit | from below, no floor, mid |
| `scan-big-toe-joint` | the joint at the base of the big toe | from the inner side, close |
| `scan-nails` | the toe tips and nails | from above, close |

### Pressure relief (3:2, 2400 x 1600 unless noted)

| Id | Subject | Camera |
|---|---|---|
| `relief-three-quarter` | whole footprint, toes nearest | front three-quarter, wide |
| `relief-three-quarter-portrait` | the same subject, 4:5, 1920 x 2400 | front three-quarter, wide |
| `relief-heel-peak` | the heel dome with the bar of light on it | low, close |
| `relief-forefoot-peaks` | the ridge under the ball of the foot and the five toe pads | low from the front, close |
| `relief-arch-valley` | the arch between the heel dome and the forefoot ridge | from the inner side and behind, mid |
| `relief-plan` | the whole footprint as contour lines, toes to the right | straight down, flat |
| `relief-raking-side` | the peaks in profile | low from the outer side, wide |
| `relief-stride` | two footprints mid-stride, the near one sharp | from behind, wide |
| `closing` | one footprint at the right of a wide stage, 2000 x 900 | low from the front |

### Stage scenes, no foot

| Id | Subject | Renderer |
|---|---|---|
| `abstract-office-1` | a column of light on rings, two more out of focus | scan |
| `abstract-office-2` | three overlapping ring systems, seen from above | scan |
| `abstract-office-3` | a contour field, like the map of three low hills | scan |
| `abstract-band` | the lattice floor running to the horizon with one bar of light, 2400 x 900 | relief |

### Finder bases (1:1, 2000 x 2000)

`finder-sole` (relief, plan), `finder-inner` (scan, inner side), `finder-back` (scan, from behind),
`finder-top` (scan, from above). See the next section.

### Home hero

| Id | Files |
|---|---|
| `hero-scan` | `public/media/hero-scan.mp4`, `.webm`; `hero-scan-poster.webp`; `hero-scan-portrait.webp` |
| `hero-relief` | `public/media/hero-relief.mp4`, `.webm`; `hero-relief-poster.webp`; `hero-relief-portrait.webp` |
| `hero-forefoot` | `public/media/hero-forefoot.mp4`, `.webm`; `hero-forefoot-poster.webp`; `hero-forefoot-portrait.webp` |

Loops are 1600 x 900, 10 to 12 seconds, seamless: every moving value is a sine or cosine of a
whole multiple of the loop phase. The subject sits on the right two thirds; the left 45 percent
stays dark for text.

## Framing of the finder bases

All four bases are drawn with **parallel rays** (no perspective), square, at the **same scale**:
2000 x 2000 px, 1400 px per model unit. One model unit is the length of the foot, from the back of
the heel to the tip of the big toe. The foot is a right foot. The background is the plain stage
colour `#05070b`: no ring, no room lights, no floor, no reflection, no vignette, no grain, so the
base can sit on a stage of that colour without a visible edge and zone outlines can be drawn over
it.

Because the rays are parallel, a model point lands on the same pixel whatever its depth:

```
px = 1000 + right.sign * 1400 * (model[right.axis] - right.centre)
py = 1000 - up.sign    * 1400 * (model[up.axis]    - up.centre)
```

| Base | Model | Runs to the right | Runs up | Model point at the centre | What you see |
|---|---|---|---|---|---|
| `finder-sole` | relief | +x (little-toe side) | +y (toward the toes) | x = 0, y = 0.5 | sole from above, toes up, big toe at the left |
| `finder-inner` | scan | -z (toward the heel) | +y (up the leg) | z = 0.5, y = 0.33 | inner side, toes at the left, heel at the right |
| `finder-back` | scan | -x (outer side) | +y (up the leg) | x = 0, y = 0.33 | from behind, inner side at the left |
| `finder-top` | scan | -x (outer side) | +z (toward the toes) | x = 0, z = 0.5 | from above, toes up, big toe at the left; the leg is cut at y = 0.42 |

Model axes:

- **scan** (`scan/foot-sdf.mjs`): x across the foot, big toe at +x; y up from the floor (the floor
  is y = 0); z from the back of the heel (0) to the tip of the big toe (1).
- **relief** (`relief/foot.js`): a sole seen from above. x across the foot, big toe at -x; y from
  the back of the heel (0) to the tip of the big toe (1).

So the sole view and the top view share one outline: both look down on a right foot with the toes
up and the big toe at the left, at the same scale, and a point at relief (x, y) sits over scan
(-x, z = y).

Useful landmarks, in model units:

| Landmark | scan (x, y, z) | relief (x, y) |
|---|---|---|
| back of the heel | (0, 0.1, 0.0) | (0.0, 0.0) |
| centre of the heel pad | (0, 0, 0.13) | (0.006, 0.15) |
| arch | (0.07, 0.05, 0.45) | (-0.06, 0.445) |
| big-toe joint | (0.135, 0.075, 0.715) | (-0.122, 0.742) |
| ball of the foot | (-0.01, 0.02, 0.7) | (0.052, 0.706) |
| tip of the big toe | (0.12, 0.05, 0.99) | (-0.128, 0.99) |
| inner ankle bone | (0.095, 0.31, 0.262) | not on the sole |
| outer ankle bone | (-0.098, 0.27, 0.228) | not on the sole |
| Achilles tendon | (0, 0.3, 0.07) | not on the sole |
| top of the foot | (0.02, 0.2, 0.52) | not on the sole |

`src/data/media.ts` carries the same numbers per base (`framing`) and a helper, `finderPixel()`.
`relief/foot.js` exports `ZONES` (the sole zones as ellipses in relief space) and `zoneAt(x, y)`;
`scan/foot-sdf.mjs` exports `zoneOf(x, y, z, normal)`.

## The look

Both renderers are deterministic and work in linear light, with bloom and a filmic curve at the
end. Each shot is a plain object; the parameters that set the look of a shot are:

| Parameter | Scan (`scan/shots.mjs`) | Relief (`relief/shots.mjs`) |
|---|---|---|
| Stage colour | `stage` (sRGB, the colour black lands on), `sky`, `haze` | `stage`, `ambient`, `glow`, `glowRadius` |
| Line weight | `lineW` (model units), `spacing` between slices | point sizes in the shader, `gain.contour`, `gain.major` |
| Light on a zone | `hi`, `hiScale`, `hiGain`; `sweep`, `sweepOn` for the scan sheet | `spot`; `scan` for the bar of light |
| Bloom | `bloom`, `bloomThresh` | `bloom` |
| Room lights (bokeh) | `bokeh`, `bokehClusters`, `bokehGain`, `bokehAz` | `lights`, `gain.lights` |
| Floor | `floor`, `ring`, reflection in the shader | `gain.floor`, `gain.floorRadius`, `mirror` |
| Lens | `fov`, `aperture`, `focus`, `shift`, `ortho` | `fov`, `aperture`, `focusAt`, `shift`, `ortho` |
| Finish | `exposure`, `vignette`, `grain` | `exposure`, `vignette`, `grain` |
