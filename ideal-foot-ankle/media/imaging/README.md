# Synthetic imaging engine

Computer-generated radiographs, CT, MRI, ultrasound and illustrated anatomical sections of one
synthetic right foot and ankle. Nothing here comes from a patient: every image is computed from
the phantom in `phantom/` (signed distance functions for each structure plus a tissue map).
Every published image carries the notice

> Illustration: computer-generated anatomy, not a patient's scan.

## How it works

```
phantom/ (SDF structures, tissues, landmarks, pose/state)
   │
   ├─ volume.mjs ── label volume (0.5 mm), partial-volume fractions, cached in .cache/
   │      │
   │      ├─ modalities/xray.mjs   digitally reconstructed radiographs
   │      ├─ modalities/ct.mjs     HU slices, windows, metal artefact
   │      └─ modalities/mri.mjs    spin-echo signal per sequence, coil, noise
   │
   ├─ modalities/us.mjs       B-mode from the analytic tissue map (finer than any voxel grid)
   ├─ modalities/section.mjs  RGB illustration from the analytic tissue map
   │
   ├─ overlays.mjs  labels, pain/treated masks and measurements in image pixel coordinates
   ├─ export.mjs    WebP/AVIF at the spec sizes, byte budgets
   └─ build.mjs     CLI: renders a case (atlas for now), writes masters, series.json, sheets
```

Coordinates follow the phantom: foot length L = 1 = 260 mm, x medial (+) / lateral (-), y up
from the floor, z from the back of the heel (0) to the hallux tip (1).

### Volume baker (`volume.mjs`)

- Grid at `voxelMm` (default 0.5 mm) over the phantom bounds. Work is split over worker threads
  (at most 3 by default) sharing one `SharedArrayBuffer`.
- Phase 1 tests 8³ blocks against every structure's bounding box and signed distance: blocks far
  outside the skin are skipped as air (about 75 % of the grid).
- Phase 2 queries the phantom at every remaining voxel centre (tissue id plus the phantom's own
  trabecular density channel).
- Phase 3 finds boundary voxels (any 6-neighbour with a different tissue) and supersamples them
  2×2×2; the two most frequent tissues and the fraction of the second are stored, so simulators
  mix properties at interfaces (partial volume) instead of showing staircase edges.
- Layout per voxel: `labels | labels2 | frac (0-255) | tex`, 4 bytes.
- Cache: `.cache/vol-<key>.bin/.json`, key = hash of state, voxel size, supersampling, bounds,
  layout and the source of `volume.mjs` plus every file in `phantom/`. Editing the phantom
  invalidates the cache automatically. Volumes beyond the newest four are pruned once they are ten minutes old.
- `node media/imaging/volume.mjs [--voxel 0.5] [--ss 2] [--threads 3] [--force]` bakes alone.

### Radiographs (`modalities/xray.mjs`)

- Point source at 100 cm SID, detector on the floor (DP, Harris), on a wall (laterals, AP ankle)
  or perpendicular to the central ray (oblique, mortise, sesamoid). The collimated field is moved
  so the landmarks of each view (`fit`) are centred.
- Each detector pixel integrates linear attenuation along its ray (trilinear ray marching at 0.6
  voxel steps with per-pixel jitter) through an attenuation volume built from the labels with
  partial-volume mixing; cancellous bone is a marrow/trabecula mix following the trabecular
  texture. The sesamoid view integrates only a slab around the metatarsal heads.
- The leg continues above the phantom top as a mirror-repeat of its top 24 mm (below the bone end
  caps) up to 0.75 L, so the tibia and fibula run out of the field as they do on a real film.
- Detector: scatter halo (10 %, 12 mm), quantum noise in the log domain (σ = 1/√(N·E)),
  logarithmic compression of thick overlaps, range compression (the 20 mm background is replaced
  by a saturating level and the local detail is boosted 1.3×), unsharp masking at 1.2 mm and a
  sigmoid characteristic curve (air black, cortical bone near white).
- Views: foot DP (15° cranial), foot lateral, foot medial oblique 35°, ankle AP, mortise
  (15-20° internal rotation from the malleoli), ankle lateral, sesamoid axial, calcaneal axial
  (Harris, 45°).
- Display: as seen from the tube, as on a standard film. Right foot: DP, oblique and calcaneal axial
  with the toes up and the hallux on the viewer's left; ankle AP and mortise as if facing the patient
  (medial malleolus on the viewer's right); laterals mediolateral with anterior to the viewer's left;
  sesamoid axial seen from the toes, dorsal up.

### CT (`modalities/ct.mjs`)

- HU per tissue (`common.mjs` `CT_HU`), cancellous bone 0.07-0.37 bone volume fraction from the
  trabecular texture, fatty marrow at -70 HU.
- Slice = average over 1 mm thickness (3 sub-planes), 2× in-plane supersampling, Gaussian PSF,
  band-limited noise (15 HU), bone window sharpened (edge kernel), soft window smooth.
- Windows: bone W2000/L400, soft tissue W400/L50.
- Metal: the metal mask is forward projected to a small sinogram, given a nonlinear
  (beam-hardening-like) error, ramp filtered and back projected to give streaks and dark bands,
  added to the slice.
- Series: sagittal (3 mm), axial (4 mm), coronal (7 mm), each with both windows.

### MRI (`modalities/mri.mjs`)

- Per tissue: water proton density, T1, T2 and fat fraction (`MR` table, 1.5 T values); fat uses
  T1 290 ms / T2 120 ms. Signal = water·(1 - e^(-TR/T1))·e^(-TE/T2) + fat term, STIR uses the
  inversion recovery magnitude; fat saturation removes 95 % of the fat term.
- Sequences: T1 (TR 550 / TE 12), PD fat-sat (TR 3000 / TE 35), T2 fat-sat (TR 4000 / TE 75),
  STIR (TI 190). Atlas series use T1 and PD fat-sat.
- 3 mm slice thickness, k-space style blur and mild ringing, surface-coil falloff with depth from
  the skin (chamfer distance), Rician noise, metal void with a bright pile-up rim, feathery fat
  streaks in muscle. Each sequence is scaled to its reference tissue (fat for T1, fluid for the
  fluid-sensitive sequences).

### Ultrasound (`modalities/us.mjs`)

- Linear probe, 15 MHz, a 0.04 mm (axial) × 0.08 mm (lateral) grid sampled directly from the
  phantom's analytic `tissueAt` (no voxels), so fascia and tendon edges stay sharp.
- Per tissue: scatter strength, attenuation, acoustic impedance and a texture (fibrillar tendon,
  lobulated fat with septa, fat pad, pennate muscle, fascicular nerve).
- Complex Gaussian scatterers convolved with a Gaussian PSF (lateral width grows away from the
  focus), specular echoes at impedance steps weighted by how flat the interface is to the beam,
  round-trip attenuation, TGC, focal gain, mild compounding, 58 dB log compression.
- 640 × 480 canvas, image centred, depth ticks every 5 mm on the right (the only marks in the
  pixels). Gain is set from the median echo of the soft tissue in view, so every probe position
  has the same overall brightness. Probes: plantar fascia long axis, Achilles long axis, ATFL long axis, third interspace
  short axis.

### Sections (`modalities/section.mjs`)

- RGB illustration in the site's palette (deep stage, cool whites, azures, greys; no red or
  green), 3×3 supersampled from the analytic tissue map, skin split by depth into stratum
  corneum, epidermis (with rete ridges) and dermis, fat lobules with septa, trabecular bone,
  boundary outlines. Label anchors for layers come with the image.
- Sections: nail unit transverse and sagittal (placed from the distal phalanx of the hallux),
  plantar heel skin layers.

### Overlays (`overlays.mjs`)

All overlay JSON is in the image's own pixel coordinates (top-left origin), computed from the
posed phantom geometry, never from image processing:

- Labels: structure survey (bounding box, interior points, centroid, principal axis, deepest
  point) cached in `.cache/survey-<key>.json`. Radiographs project a deep interior point;
  slices use the in-plane cross-section's deepest point (labels only where the cross-section is
  big enough). The review drawing places each label text in the first free spot around its
  anchor (with a leader line when moved) and drops what does not fit; measurement values go in
  a numbered legend.
- Pain and treated areas: a region description (sphere or capsule around a centre or landmark,
  optionally restricted to a structure) is rasterised in the image, traced (Moore neighbourhood)
  and simplified (Douglas-Peucker) to polygons with a feather width.
- Measurements, each `{ id, label, kind, value, unit, lines }`: hallux valgus angle and
  intermetatarsal angle (the phantom's bone axis landmarks), talonavicular coverage, calcaneal
  pitch (plantar tangent vs floor), Meary's angle (talar neck-head axis vs first metatarsal),
  thickness across a structure along an image line (plantar fascia, Achilles AP), and the
  in-image extent of a lesion (neuroma size, fracture gap): the lesion's pixels in the image
  (projected and corrected for magnification on radiographs, cut in-plane on slices and
  ultrasound) give major and minor axes by principal components, in mm.

### Export (`export.mjs`)

WebP (default) or AVIF: CT and MRI 448 × 448, ultrasound 640 × 480, radiographs and sections at
most 1200 px on the long edge. Budgets: first image of a series ≤ 70 KB, a series stage ≤ 700 KB,
library ≤ 60 MB; quality steps down per series until it fits. The report lists bytes per image
and per series (`export-report-<format>.json`).

## Running

```
node media/imaging/build.mjs                       # full atlas, 0.5 mm volume
node media/imaging/build.mjs --draft               # 1 mm volume, coarser grids, fast preview
node media/imaging/build.mjs --series xray,us-     # only series whose id starts with these
node media/imaging/build.mjs --no-export --no-sheets
node media/imaging/build.mjs --out <dir> --format avif --threads 3
```

Output goes to `--out`, else `$IMAGING_OUT`, else `media/imaging/.cache/out` (ignored by git):
`<out>/<case>/<series>/000.png …` (grayscale masters; sections RGB), `series.json` per
series, `manifest.json`, `web/` with the exported images, `export-report-webp.json`,
`sheet-xray.jpg`, `sheet-ct.jpg`, `sheet-mri.jpg`, `sheet-us.jpg`, `sheet-section.jpg` (review
contact sheets, captions allowed), `overlay-check.jpg` (labels, masks and measurements drawn on
the images to prove alignment) and `timings.json`.

Requirements: Node 22 and `sharp` from the project's dependencies. Everything runs on the CPU;
no browser is needed. Output is deterministic: noise and textures are seeded from the series id.

## Timings

Measured on the build machine (3 worker threads), full atlas, while other jobs shared the
machine. On an idle machine the same bake took 17.8 s; with the volume cached (`.cache/`) the
bake is a 0.7 s read. Slice series are rendered in pairs (both windows or both sequences from one
pass), so a pair's time is listed once.

| Stage | Time |
| --- | ---: |
| Structure survey (cached afterwards) | 5.0 s |
| Volume bake at 0.5 mm, 3 threads: 271 × 305 × 583 = 48.2 M voxels, 74 % skipped as air, 12.7 M evaluated, 1.88 M boundary voxels supersampled 2×2×2 (blocks 2.0 s, voxels 8.3 s, supersampling 18.5 s) | 28.8 s |
| xray-foot-dp (1 image) | 12.6 s |
| xray-foot-lat (1 image) | 9.9 s |
| xray-foot-obl (1 image) | 5.6 s |
| xray-ankle-ap (1 image) | 14.3 s |
| xray-ankle-mortise (1 image) | 14.1 s |
| xray-ankle-lat (1 image) | 9.9 s |
| xray-sesamoid-axial (1 image) | 4.5 s |
| xray-calcaneal-axial (1 image) | 14.2 s |
| ct-sag (2 series, 58 images) | 12.6 s |
| ct-ax (2 series, 68 images) | 12.0 s |
| ct-cor (2 series, 72 images) | 6.9 s |
| mri-sag (2 series, 42 images) | 13.6 s |
| mri-ax (2 series, 82 images) | 21.8 s |
| mri-cor (2 series, 66 images) | 21.0 s |
| mri-fore (2 series, 60 images) | 16.4 s |
| us-plantar-fascia-long (1 image) | 1.3 s |
| us-achilles-long (1 image) | 1.3 s |
| us-atfl-long (1 image) | 0.7 s |
| us-interspace3-short (1 image) | 1.3 s |
| section-nail-transverse (1 image) | 23.1 s |
| section-nail-sagittal (1 image) | 29.0 s |
| section-skin-layers (1 image) | 20.1 s |
| Export (WebP, all series) | 33.1 s |
| Contact sheets and overlay check | 7.8 s |
| **Total** | **341.8 s** |

## What is simulated and what is simplified

Simulated: projection geometry and magnification, attenuation and overlap, scatter, quantum noise,
radiographic processing; HU, slice thickness, PSF, noise and windows in CT; T1/T2/PD/fat
contrast, fat suppression, inversion recovery, coil falloff, Rician noise, metal susceptibility
in MRI; speckle, specular reflection, acoustic shadowing, attenuation, TGC and focus in
ultrasound; partial volume everywhere.

Simplified:

- Radiographs use one effective energy (no spectrum, so no beam hardening), a fixed scatter
  fraction and a generic processing curve. The leg above the phantom is a mirrored extrusion.
- CT metal artefact is a small 2D sinogram model, not a full reconstruction; no cone-beam or
  helical artefacts.
- MRI signal is a closed-form spin-echo equation; no chemical shift, flow, partial-Fourier or
  B1 effects; the slice profile is a box.
- Ultrasound has no beam steering, no reverberation beyond the near field, no Doppler, and no
  refraction; anisotropy is approximated by the interface slope.
- Sections are stylised illustrations, not histology.
- Image quality is bounded by the phantom: structures the phantom does not model yet (most soft
  tissues) cannot appear, and the simulators show exactly what the phantom contains.
