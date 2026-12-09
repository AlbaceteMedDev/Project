import type { XScene } from '../types';

/*
  A slice across a right ankle at the level of the ankle joint, seen from above: front at the top,
  inner side (medial) on the left, outer side on the right. Scale 7 units per millimetre.
  Proportions from standard adult measurements: ankle about 68 mm wide and 84 mm from front to back
  at this level; the top of the ankle bone (talar dome) about 30 mm wide at the front, 25 mm at the
  back and 32 mm long; inner ankle bone (medial malleolus) about 11 by 18 mm, outer ankle bone
  (lateral malleolus) about 14 by 24 mm and set further back, so the line between them turns
  outward; joint gaps about 2 mm; Achilles tendon about 15 by 6 mm.
  Structures in their real order, after Golano et al. (2006): across the front, from inner to outer,
  the great saphenous vein and saphenous nerve, tibialis anterior, extensor hallucis longus, the
  anterior tibial artery with the deep peroneal nerve, extensor digitorum longus, peroneus tertius
  and a branch of the superficial peroneal nerve under the skin. Behind the inner ankle bone:
  tibialis posterior, flexor digitorum longus, the posterior tibial artery and the tibial nerve;
  flexor hallucis longus behind the talus; the peroneal tendons behind the outer ankle bone; the
  sural nerve and small saphenous vein at the back outer corner; the Achilles tendon at the back.
  The two standard front entry points (portals), after van Dijk and van Bergen (2008): anteromedial,
  just inside the tibialis anterior tendon (camera), and anterolateral, just outside peroneus
  tertius (instrument). Each passes skin and a few millimetres of fat, then the joint capsule, which
  lies deep to the tendons and the artery and nerve; past the capsule the scope lies in the
  fluid-filled front pocket of the joint. The problem: scar tissue in the front outer corner
  (anterolateral gutter), often after an earlier sprain (van Dijk and van Bergen 2008), where soft
  tissue is pinched as the ankle bends up (Tol and van Dijk 2004).
*/

type P = [number, number];
const r1 = (n: number) => Math.round(n * 10) / 10;

/** Smooth closed or open path through points (Catmull-Rom as cubic Beziers). */
function smooth(pts: P[], closed = true): string {
  const n = pts.length;
  const at = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${r1(pts[0][0])},${r1(pts[0][1])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    const c1: P = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: P = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${r1(c1[0])},${r1(c1[1])} ${r1(c2[0])},${r1(c2[1])} ${r1(p2[0])},${r1(p2[1])}`;
  }
  return closed ? d + ' Z' : d;
}

/** A straight rod from p to q, half-width h, with a rounded end at q (round) or a flat one. */
function rod(p: P, q: P, h: number, round = true): string {
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const d: P = [(q[0] - p[0]) / len, (q[1] - p[1]) / len];
  const n: P = [-d[1] * h, d[0] * h];
  const a: P = [p[0] + n[0], p[1] + n[1]];
  const b: P = [q[0] + n[0], q[1] + n[1]];
  const c: P = [q[0] - n[0], q[1] - n[1]];
  const e: P = [p[0] - n[0], p[1] - n[1]];
  const end = round ? `A${h},${h} 0 0 0 ${r1(c[0])},${r1(c[1])}` : `L${r1(c[0])},${r1(c[1])}`;
  return `M${r1(a[0])},${r1(a[1])} L${r1(b[0])},${r1(b[1])} ${end} L${r1(e[0])},${r1(e[1])} Z`;
}

const along = (p: P, q: P, t: number): P => {
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  return [p[0] + ((q[0] - p[0]) / len) * t, p[1] + ((q[1] - p[1]) / len) * t];
};

const skin = smooth([
  [500, 128], [572, 132], [640, 150], [696, 186], [738, 244], [760, 320], [764, 400], [750, 476],
  [716, 548], [672, 606], [620, 660], [560, 698], [500, 712], [440, 698], [384, 660], [334, 606],
  [294, 548], [262, 474], [246, 396], [250, 316], [270, 246], [306, 190], [362, 150], [432, 132],
]);
const talus = smooth([
  [402, 270], [418, 254], [500, 246], [584, 250], [604, 264], [609, 300], [603, 362], [592, 424],
  [576, 460], [540, 472], [500, 475], [462, 472], [432, 462], [418, 424], [409, 362], [403, 312],
]);
const medialMalleolus = smooth([
  [384, 262], [387, 300], [386, 340], [381, 376], [364, 392], [336, 392], [312, 376], [300, 344],
  [300, 300], [310, 270], [334, 256], [362, 254],
]);
const lateralMalleolus = smooth([
  [622, 318], [644, 308], [672, 312], [698, 330], [712, 362], [714, 404], [706, 444], [690, 474],
  [664, 490], [638, 486], [624, 466], [618, 426], [617, 378], [617, 342],
]);
// Cartilage on the touching faces of the joint.
const cart = [
  'M403,272 C405,310 407,350 409,392',
  'M386,266 C389,304 389,344 384,380',
  'M606,276 C609,320 606,380 597,446',
  'M620,334 C620,380 620,430 625,470',
];
// The front pocket of the joint, opened up by fluid during surgery. Its front wall (the capsule)
// lies just behind the tendons, the artery and the nerve.
const fluid = smooth([
  [332, 256], [336, 232], [350, 208], [370, 188], [392, 174], [420, 184], [460, 187], [486, 200],
  [504, 208], [524, 208], [548, 202], [568, 200], [586, 206], [606, 218], [628, 219], [652, 212],
  [678, 216], [686, 250], [674, 290], [668, 312], [640, 306], [612, 296], [606, 262], [574, 250],
  [500, 246], [428, 251], [400, 262],
]);
const scar = smooth([[606, 262], [624, 254], [646, 266], [656, 290], [644, 308], [622, 306], [611, 288]]);
const scarLeft = smooth([[616, 288], [628, 284], [638, 292], [638, 303], [626, 307], [617, 300]]);
const achilles = smooth([[446, 664], [474, 654], [500, 652], [528, 654], [556, 664], [552, 684], [524, 692], [500, 690], [476, 692], [450, 684]]);

// Instruments: camera (arthroscope) through the inner front entry point, aimed back and outward
// beneath tibialis anterior; shaver through the outer one. The camera is 2.7 mm across.
const scopeIn: P = [352, 155];
const scopeTip: P = [446, 234];
const scopeOut = along(scopeIn, scopeTip, -140);
const camera = along(scopeIn, scopeTip, -220);
const shaverIn: P = [672, 172];
const shaverTip: P = [632, 266];
const shaverOut = along(shaverIn, shaverTip, -110);
const handle = along(shaverIn, shaverTip, -190);

/** An arc of radius r around c, facing toward `to`: the camera's light. */
function fan(c: P, to: P, r: number, spread = 30): string {
  const a = Math.atan2(to[1] - c[1], to[0] - c[0]);
  const s = (spread * Math.PI) / 180;
  const p = (t: number): P => [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)];
  const [x0, y0] = p(a - s);
  const [x1, y1] = p(a + s);
  return `M${r1(x0)},${r1(y0)} A${r},${r} 0 0 1 ${r1(x1)},${r1(y1)}`;
}

const scene: XScene = {
  slug: 'ankle-arthroscopy',
  kind: 'how',
  view: [0, -20, 1000, 780],
  tile: [444, 118, 330, 220],
  viewName: 'a slice across the right ankle at the joint, seen from above, front at the top',
  states: { a: 'Before', b: 'During arthroscopy' },
  alt: {
    a: 'A slice across the ankle seen from above. The ankle bone sits between the inner and outer ankle bones, tendons, a nerve and an artery cross the front, and a lump of scar tissue glows orange in the front outer corner of the joint.',
    b: 'A thin camera enters through a small cut at the front inner side and a small shaver through one at the front outer side. Both reach the front of the joint, which is filled with fluid, and the shaver trims the scar tissue.',
  },
  labels: [
    { text: 'Tendons', at: [420, 150], to: [380, 40], anchor: 'end' },
    { text: 'Nerve and artery', at: [508, 197], to: [500, 40], anchor: 'middle' },
    { text: 'Small nerve', at: [636, 160], to: [600, 98], anchor: 'middle' },
    { text: 'Ankle bone (talus)', at: [470, 300], to: [226, 246], anchor: 'end' },
    { text: 'Inner ankle bone', at: [330, 330], to: [226, 340], anchor: 'end' },
    { text: 'Cartilage', at: [607, 330], to: [800, 300] },
    { text: 'Outer ankle bone', at: [690, 420], to: [800, 430] },
    { text: 'Achilles tendon', at: [540, 672], to: [800, 700] },
    { text: 'Scar tissue', at: [650, 280], to: [800, 214], state: 'a' },
    { text: 'Camera (arthroscope)', at: [300, 111], to: [236, 118], anchor: 'end', state: 'b' },
    { text: 'Shaver', at: [712, 90], to: [800, 120], state: 'b' },
  ],
  points: [
    { state: 'a', at: [690, 262], text: 'Here, scar tissue in the front outer corner of the joint, often left after repeated sprains, gets pinched each time the ankle bends up. Extra bone (a spur) can do the same.' },
    { state: 'a', at: [560, 420], text: 'Smooth cartilage covers the ends of the bones. A damaged patch of it, or a loose fragment of bone or cartilage, is another problem a scope can reach.' },
    { state: 'a', at: [470, 118], text: 'Tendons, small nerves and blood vessels cross the front of the ankle, so the small incisions are placed in the gaps between them.' },
    { state: 'b', at: [306, 148], text: 'Through one small incision at the front, the surgeon passes in the arthroscope, a thin camera, and watches the inside of the joint on a screen.' },
    { state: 'b', at: [748, 196], text: 'Fine instruments, such as this small shaver, go in through a second small incision to trim scar tissue or bone spurs, or to remove loose fragments.' },
    { state: 'b', at: [560, 224], text: 'Sterile fluid is run through the joint to open it up and keep the view clear.' },
    { state: 'b', at: [596, 140], text: 'Small nerves run close to the incisions, so numbness or tingling on the top of the foot can follow. It often fades with time but can last.' },
  ],
  sources: [
    'van Dijk CN, van Bergen CJA. Advancements in ankle arthroscopy. J Am Acad Orthop Surg. 2008;16(11):635-646.',
    'Golanó P, Vega J, Pérez-Carro L, Götzens V. Ankle anatomy for the arthroscopist. Part I: the portals. Foot Ankle Clin. 2006;11(2):253-273.',
    'Tol JL, van Dijk CN. Etiology of the anterior ankle impingement syndrome: a descriptive anatomical study. Foot Ankle Int. 2004;25(6):382-386.',
  ],
  art: `
<path class="x-skin" d="${skin}"/>
<path class="x-tool only-b" style="stroke-width:1" d="${fluid}"/>
<path class="x-bone" d="${talus}"/>
<path class="x-bone" d="${medialMalleolus}"/>
<path class="x-bone" d="${lateralMalleolus}"/>
${cart.map((d) => `<path class="x-cart" d="${d}"/>`).join('')}
<ellipse class="x-tendon" cx="420" cy="160" rx="28" ry="17"/>
<ellipse class="x-tendon" cx="474" cy="172" rx="15" ry="12"/>
<ellipse class="x-tendon" cx="542" cy="172" rx="16" ry="11"/>
<ellipse class="x-tendon" cx="568" cy="181" rx="13" ry="10"/>
<ellipse class="x-tendon" cx="604" cy="200" rx="12" ry="10"/>
<circle class="x-artery" cx="500" cy="196" r="5"/>
<circle class="x-nerve-fill" cx="518" cy="194" r="6"/>
<circle class="x-vein" cx="310" cy="226" r="6"/>
<circle class="x-nerve-fill" cx="300" cy="210" r="4"/>
<circle class="x-nerve-fill" cx="636" cy="160" r="6"/>
<ellipse class="x-tendon" cx="322" cy="414" rx="18" ry="14"/>
<ellipse class="x-tendon" cx="352" cy="442" rx="12" ry="10"/>
<circle class="x-artery" cx="384" cy="462" r="5"/>
<circle class="x-nerve-fill" cx="406" cy="482" r="10"/>
<ellipse class="x-muscle" cx="456" cy="512" rx="34" ry="24"/>
<ellipse class="x-tendon" cx="458" cy="506" rx="12" ry="9"/>
<ellipse class="x-tendon" cx="674" cy="508" rx="19" ry="11"/>
<ellipse class="x-tendon" cx="690" cy="534" rx="14" ry="12"/>
<circle class="x-vein" cx="650" cy="594" r="6"/>
<circle class="x-nerve-fill" cx="634" cy="608" r="4"/>
<path class="x-tendon" d="${achilles}"/>
<ellipse class="x-heat only-a" cx="632" cy="282" rx="40" ry="36"/>
<path class="x-fault only-a" d="${scar}"/>
<g class="only-b">
  <path class="x-cut" d="${scar}"/>
  <path class="x-fault" d="${scarLeft}"/>
  <path class="x-tool" d="${rod(scopeOut, scopeTip, 9)}"/>
  <path class="x-tool" d="${rod(camera, scopeOut, 20, false)}"/>
  <path class="x-wave" d="${fan(scopeTip, [630, 240], 18, 22)}"/>
  <path class="x-wave" d="${fan(scopeTip, [630, 240], 30, 22)}"/>
  <path class="x-tool" d="${rod(shaverOut, shaverTip, 11)}"/>
  <path class="x-tool" d="${rod(handle, shaverOut, 20, false)}"/>
</g>
`,
};

export default scene;
