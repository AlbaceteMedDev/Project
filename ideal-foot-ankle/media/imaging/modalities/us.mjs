/* Ultrasound B-mode simulator: a linear-array image cut through the analytic phantom.
 *
 * Probe: linear, 15 MHz centre frequency, 38-50 mm footprint, 20-40 mm depth. The image plane is
 * spanned by the footprint (lateral) and the beam (axial) directions. On a fine grid (0.04 mm
 * axial x 0.08 mm lateral) the phantom gives a tissue per point; each tissue has a scatter
 * strength, an attenuation and an acoustic impedance and a texture:
 *   tendon, ligament, fascia: hyperechoic and fibrillar along the fibre axis
 *   fat: hypoechoic with echogenic septa; heel fat pad: lobules in a septal honeycomb
 *   muscle: hypoechoic with echogenic perimysial lines
 *   bone: bright cortical line (specular reflection) with posterior acoustic shadow
 *   cartilage: thin anechoic band; fluid: anechoic with posterior enhancement
 *   nerve: fascicular; neuroma: hypoechoic ovoid; tendinosis: hypoechoic, fibrils lost
 * Speckle: a complex Gaussian scatterer field weighted by the scatter strength, convolved with
 * an axial-lateral Gaussian point spread function whose lateral width follows the focal zone,
 * envelope-detected. Specular echoes come from impedance steps along the beam. Round-trip
 * attenuation, time-gain compensation, a focal gain and log compression follow. Depth tick marks
 * on the right edge are part of the image format.
 */
import {
  US, MM, L_MM, v3, clamp, mulberry32, gaussian, hashSeed, vnoise3, worley3, smoothstep, resize, blur,
} from './common.mjs';

export const F_MHZ = 15;

/** Atlas probe poses. target: point the image centres on (model units); beam: into the tissue;
 *  lateral: along the footprint (left of the image -> right); fibre: default fibre axis. */
export const PROBES = {
  'plantar-fascia-long': {
    label: 'Plantar fascia, long axis at the calcaneal insertion',
    // (depth: about twice the deepest structure, the calcaneal surface at 14-16 mm; every probe's
    // depth is set so the 4:3 sector fills the 640 x 480 frame at its footprint, as on a scanner)
    widthMm: 40, depthMm: 30, focusMm: 10,
    labels: { depthMm: { 'heel-fat-pad': 7 } },
    pose(P, lm) {
      const t = lm(['plantar-fascia-origin', 'medial-calcaneal-tubercle', 'calcaneus-tuberosity-plantar'], [0.02, 0.035, 0.09]);
      // the central band arises from the medial process 4 mm lateral of its most plantar point
      // (ligaments.mjs): the probe sits over the band, not over the edge of the process
      // the fibres run along the band, distally and toward the plantar skin: their direction is
      // the band's own centreline across the footprint (about 10 degrees)
      const target = [t[0] - 4 * MM, t[1], t[2] + 12 * MM];
      let fibre = [0, -0.18, 1];
      const S = P.soft && P.soft.structs && P.soft.structs.find((x) => x.id === 'plantar-aponeurosis-central-part');
      if (S && S.path && S.path.length > 2) {
        const near = S.path.filter((q) => Math.abs(q.p[2] - target[2]) < 16 * MM);
        if (near.length > 1) { const a = near[0].p, b = near[near.length - 1].p; fibre = v3.norm([0, b[1] - a[1], b[2] - a[2]]); }
      }
      return { target, beam: [0, 1, 0], lateral: [0, 0, 1], fibre };
    },
  },
  'achilles-long': {
    label: 'Achilles tendon, long axis at the midportion',
    widthMm: 45, depthMm: 30, focusMm: 8,
    pose(P, lm) {
      const ins = lm(['achilles-insertion', 'calcanealTuberosityMiddle'], [0.0, 0.075, 0.03]);
      // over the tendon's own midline, 4.5 cm above the insertion, beam straight forward
      const S = P.soft && P.soft.structs && P.soft.structs.find((s) => s.id === 'calcaneal-tendon');
      if (S && S.path) {
        const q = S.path.reduce((m, r) => (Math.abs(r.p[1] - ins[1] - 45 * MM) < Math.abs(m.p[1] - ins[1] - 45 * MM) ? r : m));
        return { target: q.p, beam: [0, 0, 1], lateral: [0, -1, 0], fibre: [0, 1, 0.05] };
      }
      return { target: [ins[0], ins[1] + 45 * MM, ins[2] + 8 * MM], beam: [0, 0, 1], lateral: [0, -1, 0], fibre: [0, 1, 0.05] };
    },
  },
  'atfl-long': {
    label: 'Anterior talofibular ligament, long axis',
    widthMm: 38, depthMm: 28, focusMm: 6,
    pose(P, lm, { isBone }) {
      // the ligament's own centreline in the phantom: the probe lies along it, its beam in the
      // axial plane at right angles to it (medially and backwards, about (0.71, 0, -0.68)), so the
      // ligament is a thin band 4-6 mm under the skin from the fibula to the talar neck
      const S = P.soft && P.soft.structs && P.soft.structs.find((s) => s.id === 'anterior-talofibular-ligament');
      if (S && S.path && S.path.length > 2) {
        const a = S.path[0].p, b = S.path[S.path.length - 1].p;
        const mid = S.path.reduce((m, q) => (Math.abs(q.t - 0.45) < Math.abs(m.t - 0.45) ? q : m)).p;
        const lat = v3.norm([b[0] - a[0], 0, b[2] - a[2]]);
        const b0 = [0.71, 0, -0.68];
        const beam = v3.norm(v3.sub(b0, v3.mul(lat, v3.dot(b0, lat))));
        return { target: mid, beam, lateral: lat, fibre: v3.norm(v3.sub(b, a)) };
      }
      // without soft tissue: the ligament's bony ends, each found by walking out of the bone
      const exit = (p0, dir) => {
        let p = p0.slice();
        for (let i = 0; i < 400 && isBone(p); i++) p = v3.add(p, v3.mul(dir, 0.1 * MM));
        return p;
      };
      const la = lm(['lateralMalleolusAnterior'], [-0.108, 0.285, 0.25]);
      const tn = lm(['talarNeckLateral'], [-0.019, 0.262, 0.323]);
      const f = exit(v3.add(la, [3 * MM, -6 * MM, -4 * MM]), v3.norm([-0.2, 0, 1]));
      const t = exit(v3.add(tn, [3 * MM, -3 * MM, -6 * MM]), v3.norm([-1, 0, 0.3]));
      const lat = v3.norm([t[0] - f[0], 0, t[2] - f[2]]);
      const b0 = [0.71, 0, -0.68];
      return { target: v3.lerp(f, t, 0.5), beam: v3.norm(v3.sub(b0, v3.mul(lat, v3.dot(b0, lat)))), lateral: lat, fibre: v3.norm(v3.sub(t, f)) };
    },
  },
  'interspace3-short': {
    label: 'Third intermetatarsal space, short axis (plantar approach)',
    widthMm: 40, depthMm: 30, focusMm: 11,
    // the structures a reader looks for in this view first; the small collateral ligaments of the
    // metatarsophalangeal joints are left unlabelled
    labels: {
      prefer: [[/^common-plantar-digital-nerve-3$/, 60], [/^deep-transverse-metatarsal-ligament-3-4$/, 45], [/^intermetatarsal-bursa-3$/, 40], [/^lumbrical-3$/, 30]],
      drop: [/collateral/],
      // (the nerve and the ligament just dorsal to it are about 1.5-3 mm apart: both keep their
      // labels)
      minDist: 0.03,
    },
    // the deep transverse metatarsal ligament runs across the forefoot, in the image plane; the
    // flexor tendons, the nerve and the collateral ligaments of the joints run along the
    // metatarsals, through it (cut across: fine dotted ovals, not bright streaks)
    fibreByStructure: { 'deep-transverse-metatarsal-ligament-3-4': [1, 0, 0] },
    pose(P, lm) {
      const h3 = lm(['metatarsalHead3', 'metatarsal-3-head'], [-0.015, 0.045, 0.715]);
      const h4 = lm(['metatarsalHead4', 'metatarsal-4-head'], [-0.075, 0.042, 0.69]);
      const c = v3.lerp(h3, h4, 0.5);
      // through the heads, 1.5 mm distal of their mean centre: the nerve and the bursa between them
      return { target: [c[0], c[1], c[2] + 1.5 * MM], beam: [0, 1, 0], lateral: [1, 0, 0], fibre: [0, -0.1, 1] };
    },
  },
};

/** Build the probe frame: skin contact point, beam, lateral, normal; image-to-model mapping. */
/** Gel layer under the probe face (mm) and the fraction by which the probe compresses the
 * superficial tissue. */
const GEL = 0.5, PRESS = 0.12;

export function probeFrame(phantom, pose, widthMm, depthMm) {
  const beam = v3.norm(pose.beam);
  let lat = v3.norm(v3.sub(pose.lateral, v3.mul(beam, v3.dot(pose.lateral, beam))));
  const skin = skinFn(phantom);
  // walk from the target back along the beam to the skin surface
  let p = pose.target.slice();
  for (let i = 0; i < 2000 && skin(p[0], p[1], p[2]) < 0; i++) p = v3.sub(p, v3.mul(beam, 0.05 * MM));
  const origin = v3.sub(p, v3.mul(beam, GEL * MM)); // probe face half a millimetre above the skin (gel)
  // the probe is pressed onto the skin: where the skin under the footprint falls away from the
  // flat face (or bulges into it), the superficial tissue is compressed (or pushed) so the skin
  // follows the face. gap(a) is the skin distance below a 1 mm gel layer, taken up linearly over
  // the top COMP mm of tissue
  const COMP = Math.min(14, depthMm * 0.6);
  const nG = Math.ceil(widthMm) + 3, gaps = new Float32Array(nG);
  for (let k = 0; k < nG; k++) {
    const a = k - (nG - 1) / 2;
    let d = 0;
    const q0 = v3.add(origin, v3.mul(lat, a * MM));
    while (d < depthMm && skin(...v3.add(q0, v3.mul(beam, d * MM))) >= 0) d += 0.05;
    gaps[k] = clamp(d - GEL, -1.5, 6);
  }
  const gap = (a) => {
    const f = clamp(a + (nG - 1) / 2, 0, nG - 1.001), k = Math.floor(f);
    return gaps[k] + (gaps[k + 1] - gaps[k]) * (f - k);
  };
  const normal = v3.cross(lat, beam);
  return {
    origin, beam, lat, normal, widthMm, depthMm, gap,
    /** model point for image position a (lateral mm, centred) and d (depth mm) */
    at(a, d) {
      // (plus the probe's pressure: the superficial tissue is squeezed by up to PRESS of its depth)
      const dm = d < COMP ? d + (gap(a) + PRESS * d) * (1 - d / COMP) : d;
      return v3.add(origin, v3.add(v3.mul(lat, a * MM), v3.mul(beam, dm * MM)));
    },
    /** image coordinates (mm) of a model point: [lateral, depth, out of plane] */
    toPlane(q) {
      const r = v3.sub(q, origin);
      const a = v3.dot(r, lat) / MM, dm = v3.dot(r, beam) / MM;
      const g = gap(a);
      // invert dm = d + (g + PRESS d)(1 - d / COMP): a quadratic in d
      const A = PRESS / COMP, B = 1 - g / COMP + PRESS, C = dm - g;
      const d = A > 1e-9 ? (B - Math.sqrt(Math.max(0, B * B - 4 * A * C))) / (2 * A) : C / B;
      return [a, d < COMP ? d : dm, v3.dot(r, normal) / MM];
    },
  };
}

function skinFn(phantom) {
  const s = phantom.sdf || {};
  const key = Object.keys(s).find((k) => /^skin$|skin-?outer|^body$|surface/i.test(k)) || Object.keys(s).find((k) => /skin/i.test(k));
  if (key) return s[key];
  return (x, y, z) => (phantom.tissueAt(x, y, z) === 0 ? 1 : -1);
}

/** Echogenicity texture per kind at a 3D point (mm coordinates), fibre axis f, beam b. */
function texture(kind, X, Y, Z, f, seed, b = [0, 1, 0]) {
  switch (kind) {
    case 'fibrillar': {
      // coordinates in a frame aligned with the fibres: fascicle bundles 0.3-0.4 mm across,
      // correlated over about 20 mm along f (the parallel echogenic lines of a tendon)
      const a = X * f[0] + Y * f[1] + Z * f[2];
      const n = vnoise3((X - f[0] * a) / 0.35, (Y - f[1] * a) / 0.35 + 3.1, (Z - f[2] * a) / 0.35 + a / 20, seed);
      const fib = clamp(0.55 + 0.75 * n, 0, 1);
      return 0.15 + 2.5 * fib * fib * fib;
    }
    case 'tendinosis': {
      const a = X * f[0] + Y * f[1] + Z * f[2];
      const n = vnoise3((X - f[0] * a) / 0.25, (Y - f[1] * a) / 0.25, (Z - f[2] * a) / 0.25 + a / 1.2, seed);
      return 0.6 + 0.5 * Math.max(0, n);
    }
    case 'muscle': {
      const a = X * f[0] + Y * f[1] + Z * f[2];
      const n = vnoise3((X - f[0] * a) / 0.35, (Y - f[1] * a) / 0.35 + 7.7, (Z - f[2] * a) / 0.35 + a / 9, seed + 3);
      return 0.55 + 4.5 * Math.max(0, n - 0.42);
    }
    case 'fat': {
      // subcutaneous fat: hypoechoic lobules about 6 mm long and 1.2 mm deep, flattened along the
      // skin (squeezed along the beam), between thin echogenic septa of which about half are
      // interrupted
      const dd = X * b[0] + Y * b[1] + Z * b[2];
      const k = 1 / 1.2 - 1 / 6;
      const [d1, d2] = worley3(X / 6 + b[0] * dd * k, Y / 6 + b[1] * dd * k, Z / 6 + b[2] * dd * k, seed + 7);
      const wall = 1 - smoothstep(0.0, 0.3, d2 - d1);
      const keep = smoothstep(-0.15, 0.2, vnoise3(X / 2.2, Y / 2.2 + 5.3, Z / 2.2, seed + 11));
      return 0.7 + 2.6 * wall * keep;
    }
    case 'fatpad': {
      // heel and forefoot pad: hypoechoic fat lobules between echogenic septa that are soft-edged,
      // of uneven brightness and often interrupted (not a regular cell network)
      const w = 0.6 * vnoise3(X / 1.7, Y / 1.7 + 2.3, Z / 1.7, seed + 17);
      const [d1, d2] = worley3(X / 3.2 + w, Y / 2.6, Z / 3.2 - w, seed + 9);
      const wall = 1 - smoothstep(0.0, 0.2, d2 - d1);
      const keep = smoothstep(-0.2, 0.25, vnoise3(X / 2.4, Y / 2.4 + 9.1, Z / 2.4, seed + 19));
      return 0.75 + 2.6 * wall * (0.35 + 0.65 * keep);
    }
    case 'nerve': {
      // a few dark fascicles (about 0.6 mm) in a bright perineurial mesh: a honeycomb cut across,
      // darker inside than a tendon, which is bright and finely stippled throughout
      const a = X * f[0] + Y * f[1] + Z * f[2];
      const [d1, d2] = worley3((X - f[0] * a) / 0.6, (Y - f[1] * a) / 0.6, (Z - f[2] * a) / 0.6 + a / 6, seed + 13);
      return 0.16 + 2.6 * (1 - smoothstep(0, 0.12, d2 - d1));
    }
    case 'skin': return 1.0;
    default: return 1.0;
  }
}

/**
 * Render a B-mode image. Returns { img (Float32, 640x480 in [0,1]), w, h, frame, layout }.
 * layout maps image pixels to probe-plane millimetres for overlays.
 */
export function renderUS(ctx, probeId, opts = {}) {
  const spec = { ...PROBES[probeId], ...(opts.probe || {}) };
  const { phantom, tissues } = ctx;
  const lmk = (names, fb) => {
    const L = phantom.landmarks || {};
    for (const n of names) if (L[n]) return L[n];
    const keys = Object.keys(L);
    for (const n of names) { const re = new RegExp(n.replace(/[-_ ]/g, '.?'), 'i'); const k = keys.find((kk) => re.test(kk)); if (k) return L[k]; }
    return fb;
  };
  const isBone = (p) => /^(cortical|cancellous|marrow)$/.test(tissues.cls[phantom.tissueAt(p[0], p[1], p[2])] || '');
  const pose = opts.pose || spec.pose(phantom, lmk, { isBone });
  const W = spec.widthMm, D = spec.depthMm;
  const frame = probeFrame(phantom, pose, W, D);
  const draft = !!opts.draft;
  const da = draft ? 0.06 : 0.04, dl = draft ? 0.12 : 0.08; // grid spacing, mm
  const nA = Math.round(D / da), nL = Math.round(W / dl);
  const seed = hashSeed('us:' + probeId + (opts.seedSalt || ''));
  const cls = tissues.cls;
  const fibre = v3.norm(pose.fibre || pose.lateral);
  // structures whose fibres run another way than the probe's own fibre direction
  const fibreOf = Object.entries(spec.fibreByStructure || {}).map(([id, f]) => ({ sdf: phantom.sdf[id], f: v3.norm(f) })).filter((q) => q.sdf);
  // tissue map
  const tis = new Uint8Array(nA * nL);
  const amp = new Float32Array(nA * nL);
  const att = new Float32Array(nA * nL);
  const imp = new Float32Array(nA * nL);
  // fibrillar tissue: the fascicle boundaries along the fibres reflect coherently, as the parallel
  // echogenic lines of a tendon, ligament or fascia seen along its length
  const fibl = new Float32Array(nA * nL);
  const tAt = phantom.tissueAt;
  for (let r = 0; r < nA; r++) {
    const d = (r + 0.5) * da;
    for (let c = 0; c < nL; c++) {
      const a = (c + 0.5) * dl - W / 2;
      const p = frame.at(a, d);
      const t = tAt(p[0], p[1], p[2]);
      const i = r * nL + c;
      tis[i] = t;
      const k = cls[t] || 'muscle';
      const prop = US[k] || US.muscle;
      const X = p[0] * L_MM, Y = p[1] * L_MM, Z = p[2] * L_MM;
      // gel above the skin is anechoic; air beyond the skin would be a total reflector, but the
      // probe sits on gel so above-skin points are gel
      // past the far side of the body (a thin part seen through) the beam meets air: no echoes and
      // no transmission beyond, not low-attenuation gel that the time-gain would brighten
      if (t === 0) {
        // (and no specular echo from that exit: the dorsal skin shows as its own speckle band, not
        // as a saturated line at the bottom of the image)
        const far = r > 0 && (tis[i - nL] > 0 || att[i - nL] >= 10);
        amp[i] = 0; att[i] = far ? 10 : 0.02; imp[i] = far ? imp[i - nL] : 1.5;
        continue;
      }
      let fb = fibre;
      if (prop[3] === 'fibrillar') for (const q of fibreOf) if (q.sdf(p[0], p[1], p[2]) < 0) { fb = q.f; break; }
      const tex = texture(prop[3], X, Y, Z, fb, seed, frame.beam);
      amp[i] = prop[0] * tex;
      if (prop[3] === 'fibrillar') {
        // (the lines show only where the fibres lie in the image plane: a tendon cut across is a
        // bright oval of fine dots, not of streaks)
        const f = fb, aa = X * f[0] + Y * f[1] + Z * f[2];
        const inPlane = 1 - v3.dot(f, frame.normal) ** 2;
        // (fine, closely packed lines: fascicles of about 0.2-0.4 mm, with a weaker coarser
        // modulation, so the band reads as many thin parallel echoes, not a few thick stripes)
        const qx = X - f[0] * aa, qy = Y - f[1] * aa, qz = Z - f[2] * aa;
        const n = 0.7 * vnoise3(qx / 0.2 + 1.7, qy / 0.2, qz / 0.2 + aa / 18, seed + 29) + 0.3 * vnoise3(qx / 0.55, qy / 0.55 + 2.3, qz / 0.55 + aa / 30, seed + 31);
        const w = inPlane * inPlane;
        fibl[i] = smoothstep(-0.05, 0.4, n) * w * 0.8;
        // (seen along its length the band's echo is mostly these coherent lines; the diffuse
        // speckle between them is weaker, so its nulls do not crack the band into cells)
        amp[i] *= 1 - 0.6 * w;
      }
      att[i] = prop[1];
      imp[i] = prop[2];
    }
  }
  // a nerve cut across: hypoechoic fascicles inside an echogenic epineurium, so its outer 0.3 mm
  // scatters as strongly as a ligament
  {
    const rA = Math.max(1, Math.round(0.3 / da)), rL = Math.max(1, Math.round(0.3 / dl));
    const isN = (t) => cls[t] === 'nerve';
    for (let r = 0; r < nA; r++) for (let c = 0; c < nL; c++) {
      const i = r * nL + c;
      if (!isN(tis[i])) continue;
      let edge = false;
      for (let k = -1; k <= 1 && !edge; k += 2) {
        const rr = r + k * rA, cc = c + k * rL;
        if (rr >= 0 && rr < nA && !isN(tis[rr * nL + c])) edge = true;
        if (cc >= 0 && cc < nL && !isN(tis[r * nL + cc])) edge = true;
      }
      if (edge) amp[i] = 3.2;
    }
  }
  // scatterers: complex Gaussian weighted by sqrt(scatter strength)
  const g = gaussian(mulberry32(seed));
  let re = new Float32Array(nA * nL), im = new Float32Array(nA * nL);
  for (let i = 0; i < re.length; i++) { const s = Math.sqrt(amp[i]); re[i] = s * g(); im[i] = s * g(); }
  // specular echoes: impedance steps along the beam (coherent, so added as a real echo). The
  // strength follows the intensity reflection coefficient R^2, so bone and tendon-fat boundaries
  // stand out and soft-soft boundaries stay faint, and falls with the angle between the interface
  // normal and the beam (cos^4, normal from a smoothed impedance field)
  // (the interface normal comes from an impedance field smoothed over 0.35 mm, so a bone surface
  // sampled on the grid reflects as a smooth curve, not in steps)
  const impS = axialBlur(imp, nL, nA, 0.35 / da);
  for (let r = 0; r < nA; r++) lateralBlurRow(impS, r, nL, 0.35 / dl);
  const spec2 = new Float32Array(nA * nL);
  const FIB = new Set(['tendon', 'ligament', 'fascia', 'plate', 'nerve']);
  for (let r = 1; r < nA - 1; r++) for (let c = 1; c < nL - 1; c++) {
    const i = r * nL + c;
    const z1 = imp[i - nL], z2 = imp[i];
    if (z1 === z2) continue;
    const R = (z2 - z1) / (z2 + z1);
    const gx = (impS[i + 1] - impS[i - 1]) / (2 * dl), gz = (impS[i + nL] - impS[i - nL]) / (2 * da);
    const cos = Math.abs(gz) / (Math.hypot(gx, gz) + 1e-9);
    // (a smooth bone surface returns little once it turns more than about 30 degrees from the
    // beam: the sides of a metatarsal head are dark, not outlined)
    const c4 = cos * cos * cos * cos;
    const flat = Math.max(z1, z2) > 4 ? c4 * c4 * c4 : c4;
    // the sheath and fascicle surfaces of a tendon or ligament reflect twice as strongly
    const fib = FIB.has(cls[tis[i]]) || FIB.has(cls[tis[i - nL]]) ? 2 : 1;
    spec2[i] = R * R * flat * fib * (spec.specularGain ?? 140);
  }
  for (let i = 0; i < spec2.length; i++) if (fibl[i] > 0) spec2[i] += fibl[i] * (spec.fibrilGain ?? 2.4);
  // PSF: axial sigma 0.1 mm near the probe, coarsening with depth as attenuation lowers the centre
  // frequency (blended toward 0.2 mm at 20 mm); lateral sigma 0.22 mm at the focus, widening
  // quickly beyond it (the speckle grows coarser in the far field)
  const sa = 0.1 / da;
  const focus = spec.focusMm ?? D * 0.45;
  {
    const reB = axialBlur(re, nL, nA, 0.2 / da), imB = axialBlur(im, nL, nA, 0.2 / da);
    re = axialBlur(re, nL, nA, sa);
    im = axialBlur(im, nL, nA, sa);
    for (let r = 0; r < nA; r++) {
      const w = clamp(((r + 0.5) * da - focus) / 14, 0, 0.85);
      if (w <= 0) continue;
      for (let c = 0; c < nL; c++) { const i = r * nL + c; re[i] += (reB[i] - re[i]) * w; im[i] += (imB[i] - im[i]) * w; }
    }
  }
  const sp = axialBlur(spec2, nL, nA, sa * 1.2);
  const sls = new Float32Array(nA);
  for (let r = 0; r < nA; r++) {
    const d = (r + 0.5) * da;
    const sl = (0.22 * Math.sqrt(1 + ((d - focus) / 4.5) ** 2)) / dl;
    sls[r] = sl;
    lateralBlurRow(re, r, nL, sl);
    lateralBlurRow(im, r, nL, sl);
    lateralBlurRow(sp, r, nL, sl * 0.8);
  }
  // envelope, attenuation (round trip), TGC, focal gain
  const env = new Float32Array(nA * nL);
  const npPerMm = (F_MHZ / 8.686) / 10; // per (dB/cm/MHz) -> Np/mm
  const tgcAlpha = 0.9 * npPerMm; // compensates average soft tissue
  // round-trip transmission per column, then spread across the beam width: the acoustic shadow of a
  // bone has soft edges (and a faint fill from side lobes), not the crisp walls of a ray model
  const trans = new Float32Array(nA * nL);
  for (let c = 0; c < nL; c++) {
    let A = 0;
    for (let r = 0; r < nA; r++) {
      const i = r * nL + c;
      trans[i] = Math.exp(-2 * A);
      A += att[i] * npPerMm * da;
    }
  }
  // (specular echoes follow the narrow beam: the far wall of a bone is not drawn from the
  // neighbouring columns' side lobes)
  const transN = trans.slice();
  for (let r = 0; r < nA; r++) { lateralBlurRow(trans, r, nL, sls[r] * 1.8 + 0.25 / dl); lateralBlurRow(transN, r, nL, sls[r] * 0.7); }
  for (let c = 0; c < nL; c++) {
    for (let r = 0; r < nA; r++) {
      const i = r * nL + c;
      const d = (r + 0.5) * da;
      const g = Math.exp(2 * tgcAlpha * d) * (1 + 0.25 * Math.exp(-(((d - focus) / 5) ** 2)));
      env[i] = (Math.hypot(re[i], im[i]) * trans[i] + sp[i] * transN[i]) * g;
    }
  }
  // mild speckle reduction (as from spatial compounding): fills the deepest speckle nulls
  {
    const sm = axialBlur(env, nL, nA, 0.09 / da);
    for (let r = 0; r < nA; r++) lateralBlurRow(sm, r, nL, 0.14 / dl);
    for (let i = 0; i < env.length; i++) env[i] = 0.45 * env[i] + 0.55 * sm[i];
  }
  // near-field reverberation just under the probe face and the skin entry echo
  const rr = gaussian(mulberry32(seed + 77));
  for (let r = 0; r < Math.min(nA, Math.round(1.2 / da)); r++) for (let c = 0; c < nL; c++) env[r * nL + c] += Math.abs(rr()) * 0.02 * (1 - r * da / 1.2);
  // log compression, dynamic range 55 dB
  // gain: the median soft-tissue echo sits 30 dB below the top of the display range, so strong
  // specular reflectors (bone, fascia) saturate and anechoic regions fall to black
  const tissueEnv = [];
  for (let i = 0; i < env.length; i += 7) if (tis[i] > 0 && imp[i] < 2.5) tissueEnv.push(env[i]);
  const ref = (tissueEnv.length ? percentileOf(Float32Array.from(tissueEnv), 0.5) : percentileOf(env, 0.5)) * Math.pow(10, (spec.gainDb ?? 37) / 20);
  // electronic noise and clutter: a speckled floor 45 dB below the top of the display range, so
  // fluid and shadow are near black but not empty
  {
    const ng = gaussian(mulberry32(seed + 91));
    const floor = ref * Math.pow(10, -38 / 20);
    for (let i = 0; i < env.length; i++) env[i] += floor * Math.abs(ng());
  }
  const DR = 58;
  const bm = new Float32Array(nA * nL);
  for (let i = 0; i < bm.length; i++) {
    const db = 20 * Math.log10(env[i] / ref + 1e-6);
    bm[i] = clamp((db + DR) / DR, 0, 1);
  }
  // gray map: gentle S curve
  for (let i = 0; i < bm.length; i++) { const v = bm[i]; bm[i] = clamp(v * v * (2.2 - 1.2 * v) * 1.02, 0, 1); }
  // layout on a 640 x 480 canvas: image area centred, ticks on the right
  const CW = 640, CH = 480;
  // (the image fills the canvas as far as its aspect allows: margins only for the depth ticks)
  const scale = Math.min((CW - 50) / W, (CH - 28) / D); // px per mm
  const iw = Math.round(W * scale), ih = Math.round(D * scale);
  const x0 = Math.round((CW - 30 - iw) / 2), y0 = 14;
  const small = resize(bm, nL, nA, iw, ih);
  const img = new Float32Array(CW * CH);
  for (let y = 0; y < ih; y++) for (let x = 0; x < iw; x++) img[(y0 + y) * CW + x0 + x] = small[y * iw + x];
  // depth ticks: every 5 mm, longer every 10 mm, right of the image
  const tx = x0 + iw + 10;
  for (let mm = 0; mm <= D + 1e-6; mm += 5) {
    const y = Math.round(y0 + mm * scale);
    const len = mm % 10 === 0 ? 9 : 5;
    for (let k = 0; k < len; k++) for (let t = -1; t <= 0; t++) { const yy = y + t; if (yy >= 0 && yy < CH) img[yy * CW + tx + k] = mm % 10 === 0 ? 0.85 : 0.6; }
  }
  const layout = { x0, y0, scale, iw, ih, widthMm: W, depthMm: D };
  /** model point -> canvas pixel (and out-of-plane distance in mm) */
  const project = (q) => { const [a, d, n] = frame.toPlane(q); return [x0 + (a + W / 2) * scale - 0.5, y0 + d * scale - 0.5, n]; };
  const unproject = (px, py) => frame.at((px + 0.5 - x0) / scale - W / 2, (py + 0.5 - y0) / scale);
  return { img, w: CW, h: CH, frame, layout, project, unproject, pose, spec, grid: { tis, nA, nL, da, dl, bm } };
}

function axialBlur(a, nL, nA, s) {
  const r = Math.max(1, Math.ceil(3 * s));
  const k = [];
  let sum = 0;
  for (let i = -r; i <= r; i++) { const v = Math.exp(-(i * i) / (2 * s * s)); k.push(v); sum += v; }
  const out = new Float32Array(a.length);
  for (let c = 0; c < nL; c++) for (let rr = 0; rr < nA; rr++) {
    let acc = 0;
    for (let i = -r; i <= r; i++) { const q = rr + i; if (q < 0 || q >= nA) continue; acc += a[q * nL + c] * k[i + r]; }
    out[rr * nL + c] = acc / sum;
  }
  return out;
}

function lateralBlurRow(a, r, nL, s) {
  const rad = Math.max(1, Math.ceil(3 * s));
  const k = [];
  let sum = 0;
  for (let i = -rad; i <= rad; i++) { const v = Math.exp(-(i * i) / (2 * s * s)); k.push(v); sum += v; }
  const row = a.slice(r * nL, (r + 1) * nL);
  for (let c = 0; c < nL; c++) {
    let acc = 0;
    for (let i = -rad; i <= rad; i++) { const q = c + i; if (q < 0 || q >= nL) continue; acc += row[q] * k[i + rad]; }
    a[r * nL + c] = acc / sum;
  }
}

function percentileOf(a, p) {
  const step = Math.max(1, Math.floor(a.length / 200000));
  const v = [];
  for (let i = 0; i < a.length; i += step) v.push(a[i]);
  v.sort((x, y) => x - y);
  return v[Math.floor(p * (v.length - 1))] || 1;
}
