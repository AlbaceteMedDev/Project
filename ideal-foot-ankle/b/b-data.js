/* Ideal Foot & Ankle Group — Direction B data that only Direction B uses.
   Shared content (SERVICES, CATS, ZONES, DOCTORS, LOCATIONS, INSURANCE, REVIEWS) stays in ../data.js, which is never edited here.
   Plain top-level consts, no DOM access: tools/build-b/build.js runs this file in the same vm context as data.js.
   After any edit here, run node tools/build-b/build.js (the pages carry this file's fingerprint). */

// Page keys and their paths under /b/
const B_PAGES = { home: '', findCare: 'find-care/', treatments: 'treatments/', doctors: 'doctors/', reviews: 'reviews/',
  insurance: 'insurance/', offices: 'offices/', book: 'book/' };

// img: path under assets/ (base for the 7 sizes x 2 formats). pos: object-position. mentions: treatments named in that
// service's own lead, steps or facts in data.js (written by hand). illustrative_caption: equipment heroes show "Illustrative photo".
const B_TX = {
  epat:          { slug: 'shockwave-therapy',      img: 'photos/tx/epat',         pos: '50% 55%', mentions: [], illustrative_caption: true,
                   alt: "A gloved hand holds a handheld applicator against the inner side of a patient's heel while the other hand steadies the toes." },
  bunion:        { slug: 'bunion-surgery',         img: 'photos/tx/bunion',       pos: '52% 58%', mentions: ['orthotics', 'xray'],
                   alt: "Gloved fingertips rest on the bump at the base of a patient's big toe." },
  hammertoe:     { slug: 'hammertoe-surgery',      img: 'photos/tx/hammertoe',    pos: '49% 75%', mentions: ['orthotics', 'xray'],
                   alt: "Gloved hands examine a patient's bare foot on a folded towel, one holding the bent second toe." },
  arthroscopy:   { slug: 'ankle-arthroscopy',      img: 'photos/tx/arthroscopy',  pos: '55% 48%', mentions: [],
                   alt: "A clinician points to the ankle joint on a model of the foot and ankle bones." },
  pf:            { slug: 'plantar-fasciitis',      img: 'photos/tx/pf',           pos: '48% 57%', mentions: ['orthotics', 'kt', 'laser', 'epat', 'ultrasound', 'xray'],
                   alt: "A gloved hand bends a patient's big toe upward while a thumb presses the arch near the heel." },
  tenex:         { slug: 'tenex-tendon-repair',    img: 'photos/tx/tenex',        pos: '25% 56%', mentions: ['ultrasound'], illustrative_caption: true,
                   alt: "A gloved hand holds a sterile-covered ultrasound probe on the back of a patient's heel, framed by a sterile drape." },
  ingrown:       { slug: 'ingrown-toenail',        img: 'photos/tx/ingrown',      pos: '54% 55%', mentions: [],
                   alt: "A gloved fingertip rests on the tip of a patient's big toe, just below the toenail." },
  'fungus-laser':{ slug: 'nail-fungus-laser',      img: 'photos/tx/fungus-laser', pos: '50% 55%', mentions: ['laser'], illustrative_caption: true,
                   alt: "A gloved hand holds a slim laser handpiece above a patient's big toenail." },
  'plantar-wart':{ slug: 'plantar-warts',          img: 'photos/tx/plantar-wart', pos: '50% 50%', mentions: [],
                   alt: "A gloved thumb rests beside a small spot on the ball of a patient's foot, next to a magnifier lamp." },
  amniotic:      { slug: 'amniotic-injections',    img: 'photos/tx/amniotic',     pos: '49% 50%', mentions: [],
                   alt: "A tray with a capped syringe, a small glass vial and gauze in front of a patient's bare foot resting on a towel." },
  prp:           { slug: 'prp-injections',         img: 'photos/tx/prp',          pos: '50% 52%', mentions: [], illustrative_caption: true,
                   alt: "A gloved hand lifts a tube of plasma from a small centrifuge." },
  b12:           { slug: 'vitamin-b12-injections', img: 'photos/tx/b12',          pos: '47% 55%', mentions: [],
                   alt: "A small amber vial and a capped syringe on a tray beside a seated patient." },
  orthotics:     { slug: 'custom-orthotics',       img: 'photos/tx/orthotics',    pos: '47% 50%', mentions: [],
                   alt: "One gloved hand holds a custom orthotic insole against the sole of a patient's foot while the other rests on top of the foot." },
  kt:            { slug: 'kinesiology-taping',     img: 'photos/tx/kt',           pos: '55% 55%', mentions: [],
                   alt: "Gloved hands smooth strips of beige kinesiology tape fanning from the heel across the outer side of a patient's ankle." },
  laser:         { slug: 'class-iv-laser',         img: 'photos/tx/laser',        pos: '44% 50%', mentions: [], illustrative_caption: true,
                   alt: "A gloved hand holds a laser therapy handpiece with a clear glass tip just above the outer ankle bone of a seated patient, whose bare foot rests on a towel." },
  ultrasound:    { slug: 'diagnostic-ultrasound',  img: 'photos/tx/ultrasound',   pos: '52% 52%', mentions: [], illustrative_caption: true,
                   alt: "A gloved hand holds an ultrasound probe on the front of a patient's ankle." },
  xray:          { slug: 'digital-x-ray',          img: 'photos/tx/xray',         pos: '60% 45%', mentions: [], illustrative_caption: true,
                   alt: "A clinician points to a foot X-ray on a screen beside a seated patient." },
};

// The care-finder drawing (right foot, plantar view: medial side and big toe on the left), moved from b.js.
// VB: svg viewBox. POS: each area's spot in svg units. SOLE: outline of the sole. TOES: [cx, cy, rx, ry, rotate].
const B_FOOT = {
  VB: [20, 40, 210, 450],
  POS: { nails: [88, 70], toes: [150, 104], bunion: [64, 160], ball: [126, 162], arch: [97, 292], heel: [127, 410], achilles: [127, 472], ankle: [196, 372] },
  SOLE: 'M126 465C104 465 86 452 82 428C79 408 82 388 86 366C90 340 95 312 93 288C91 262 80 222 70 196C64 182 61 166 63 150C65 138 70 130 78 127C104 124 134 134 158 148C172 156 184 162 191 170C197 182 196 205 192 228C189 252 190 278 192 296C194 310 190 326 184 344C176 372 172 396 170 418C167 446 150 465 126 465Z',
  TOES: [[88, 94, 22, 34, -6], [124, 100, 12, 30, 3], [150, 116, 11, 30, 8], [171, 130, 10, 24, 14], [189, 148, 9, 18, 22]],
};

// A miniature of the drawing for links: a gold dot with a halo on the area, or the whole sole tinted (class "all") for the
// area with no single spot. Markup with no ids; styled by .fglyph in b.css.
const B_GLYPH = id => {
  const p = B_FOOT.POS[id];
  const toes = B_FOOT.TOES.map(([cx, cy, rx, ry, r]) => `<ellipse class="g-sole" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${cx} ${cy})"/>`).join('');
  return `<svg class="fglyph${p ? '' : ' all'}" viewBox="12 24 236 494" aria-hidden="true" focusable="false">${toes}<path class="g-sole" d="${B_FOOT.SOLE}"/>${p ? `<circle class="g-halo" cx="${p[0]}" cy="${p[1]}" r="46"/><circle class="g-dot" cx="${p[0]}" cy="${p[1]}" r="22"/>` : ''}</svg>`;
};

// Doctor anchors and ?doctor= values: samandarov, yagudayev, babayev, mandil
const B_DOC_SLUG = d => d.name.split(' ').pop().toLowerCase();

// "Off the clock" lines on the doctor cards (moved from b.js, text unchanged)
const OFF_CLOCK = {
  'Jacqueline E. Babayev': 'Volunteers as medical staff at marathons and triathlons, and is a classically trained pianist.',
  'David Mandil': 'Plays basketball in his off-hours.',
};

// One name per office everywhere (interim; the owner names them). "Astoria 35th" fits the phone dock at every text size.
const B_OFF_NAME = { astoria: 'Astoria', astoria2: 'Astoria 35th', floral: 'Floral Park', eastside: 'East Side' };

// A doctor's tags[0] that is an honour, not a role: the role line then reads "Podiatrist"
const B_HONOURS = ['NYCPM · top graduate'];

// How doctor tags read on the page (owner to confirm)
const B_TAG_TEXT = { 'NYCPM · top graduate': 'One of the top graduates, NY College of Podiatric Medicine',
                     'ABFAS · ABPM': 'Board-certified (ABFAS and ABPM)' };

// Extra plan names visitors type (owner to confirm)
const B_INS_ALIASES = { 'emblemhealth': ['Health/HIP', 'GHI'], 'emblem health': ['Health/HIP', 'GHI'],
                        'empire blue cross': 'Blue Cross Blue Shield', 'oxford health plans': 'Oxford',
                        'united healthcare': 'UnitedHealthcare', 'fidelis care': 'Fidelis', '1199 seiu': '1199',
                        'workers compensation': "Workers' Compensation", 'worker comp': "Workers' Compensation" };
