import type { Journey } from './types';

/**
 * Hammertoe of the second toe. One case, three paths: left alone, the non-surgical plan
 * followed, and fusion of the middle toe joint with a pin. No angle measures: the sources
 * used here give no graded range for the toe joint angle, so shape changes are described
 * in words and shown in the pictures.
 */
export default {
  id: 'hammertoe',
  title: 'Hammertoe: what can change over time, and what care changes',
  services: ['hammertoes', 'hammertoe-surgery', 'kinesiology-taping', 'custom-orthotics', 'digital-x-ray'],

  problemArea: {
    zone: 'lesser-toes',
    structures: [
      'proximal interphalangeal joint of the second toe (the middle toe joint)',
      'metatarsophalangeal joint of the second toe (the joint at the base of the toe)',
      'flexor and extensor tendons of the toe',
      'skin over the top of the middle joint',
    ],
    description:
      'A hammertoe bends down at its middle joint, so the top of that joint pokes up and rubs on the shoe. It most often affects the second toe. The bend comes from an imbalance between the small muscles in the foot and the longer tendons that pull on the toe.',
  },

  plan: {
    title: 'A typical hammertoe plan',
    intro:
      'If a hammertoe does not hurt, it usually needs no treatment. When it does hurt, care starts with roomier shoes and padding to take pressure off the toe. These steps ease pain. They do not straighten the toe for good. Surgery is an option when pain continues despite them. The surgery tasks apply only if you and your podiatrist choose an operation.',
    tasks: [
      {
        id: 'xray',
        who: 'podiatrist',
        what: 'Examine the toe to see whether it can still be pushed straight, and take standing X-rays of the foot: a top view (DP) and a side or oblique view of the toes.',
        when: 'At your first visit, and again before any surgery.',
        why: 'Whether the toe is flexible or stiff guides the plan, and X-rays show how the toe joints sit.',
        sourceIds: ['orthoinfoHammer', 'nnuhLeaflet'],
      },
      {
        id: 'shoes',
        who: 'you',
        what: 'Wear shoes with a deep, wide toe box and a low heel. Avoid tight, narrow or high-heeled shoes.',
        when: 'Every day.',
        why: 'More room over the toes means less rubbing on the top of the bent joint.',
        sourceIds: ['orthoinfoHammer', 'nnuhLeaflet', 'colo2024'],
      },
      {
        id: 'pads',
        who: 'you',
        what: 'Use a soft pad, cushion or non-medicated corn pad over the top of the bent joint, or a toe strap if your podiatrist shows you how.',
        when: 'In your shoes, on days the toe is sore.',
        why: 'Pads and straps take pressure off the corn and can ease pain.',
        sourceIds: ['orthoinfoHammer', 'nnuhLeaflet'],
      },
      {
        id: 'corn',
        who: 'podiatrist',
        what: 'Trim the corn or callus (thick, hard skin) on the toe.',
        when: 'At visits, when the corn builds up.',
        why: 'Thinner hard skin presses less and hurts less.',
        sourceIds: ['nnuhLeaflet'],
      },
      {
        id: 'taping',
        who: 'podiatrist',
        what: 'Tape or strap the toe toward a straighter position, if it is still flexible and you want to try it.',
        when: 'At visits, or at home once you are shown how.',
        why: 'Straps can ease pain while they are worn. They do not hold the toe straight once removed.',
        sourceIds: ['orthoinfoHammer', 'colo2024'],
      },
      {
        id: 'orthotics',
        who: 'together',
        what: 'If your arch has dropped or the ball of your foot is sore, your podiatrist may fit custom orthotics. You wear them in your everyday shoes.',
        when: 'From the fitting visit onward.',
        why: 'Insoles can help when a toe deformity comes with a collapsed arch, and they spread pressure under the ball of the foot.',
        sourceIds: ['nnuhLeaflet', 'colo2024'],
      },
      {
        id: 'exercise',
        who: 'you',
        what: 'Stretch the toe straight gently with your hand, and practice picking up small objects or scrunching a towel with your toes.',
        when: 'Most days, as shown.',
        why: 'Stretching and toe exercises help keep a flexible toe moving.',
        sourceIds: ['orthoinfoHammer'],
      },
      {
        id: 'review',
        who: 'together',
        what: 'Review how the toe feels. If pain continues despite these steps, talk through whether surgery makes sense for you.',
        when: 'At follow-up visits, or sooner if things get worse.',
        why: 'Surgery is an option when non-surgical care does not help.',
        sourceIds: ['nnuhLeaflet', 'shirzad2011'],
      },
      {
        id: 'warning',
        who: 'you',
        what: 'Call sooner than your next visit if the skin over the toe breaks open, drains, or turns red or warm.',
        when: 'Any time.',
        why: 'An open sore over a toe can become infected. Smoking and diabetes raise the risk of infection.',
        sourceIds: ['nnuhLeaflet', 'medlineHammerDischarge'],
      },
      {
        id: 'surgery-shoe',
        who: 'you',
        what: 'If you have surgery: walk only in the special stiff-soled shoe, and only as much as your surgeon allows.',
        when: 'From the day of surgery, often for about 4 to 6 weeks, then a wide, deep, soft shoe or sandal as swelling allows.',
        why: 'The stiff sole protects the toe while the bones grow together.',
        sourceIds: ['medlineHammerDischarge', 'nnuhLeaflet'],
      },
      {
        id: 'surgery-elevate',
        who: 'you',
        what: 'If you have surgery: keep your foot raised whenever you sit or lie down.',
        when: 'As much as you can for the first 2 to 3 days, then whenever you rest while the toe is swollen.',
        why: 'Raising the foot reduces swelling and pain and helps healing.',
        sourceIds: ['medlineHammerDischarge', 'orthoinfoHammer'],
      },
      {
        id: 'surgery-pin',
        who: 'you',
        what: 'If you have surgery: keep the bandage and the pin that sticks out of the toe clean and dry. Do not try to move the pinned toe; move your other toes gently.',
        when: 'Until the pin is removed.',
        why: 'A clean, dry pin site lowers the chance of infection.',
        sourceIds: ['nnuhLeaflet', 'medlineHammerDischarge'],
      },
      {
        id: 'surgery-check',
        who: 'podiatrist',
        what: 'Check the wound.',
        when: 'About 2 weeks after surgery.',
        why: 'An early check catches wound problems while they are small.',
        sourceIds: ['nnuhLeaflet'],
      },
      {
        id: 'surgery-pinout',
        who: 'podiatrist',
        what: 'Pull out the pin in the office and take an X-ray to check healing.',
        when: 'The pin usually comes out between 4 and 6 weeks; the X-ray is at about 6 weeks.',
        why: 'By then the bones are held well enough to heal without the pin, and the X-ray shows how the fusion is progressing.',
        sourceIds: ['nnuhLeaflet', 'medlineHammerDischarge'],
      },
      {
        id: 'surgery-warning',
        who: 'you',
        what: 'Call the office the same day for bleeding, a bad smell or pus from the wound or pin, more redness, a change in feeling in the toe, or a fever.',
        when: 'Any time during recovery.',
        why: 'These can be signs of infection or a problem with the toe that needs prompt care.',
        sourceIds: ['medlineHammerDischarge', 'nnuhLeaflet'],
      },
    ],
  },

  paths: [
    {
      id: 'left-alone',
      label: 'Left alone',
      kind: 'natural-history',
      services: [],
      summary:
        'A flexible hammertoe that does not hurt needs no treatment. If it does hurt, the pain depends mostly on your shoes. Without treatment, a flexible hammertoe can become fixed over time, but not everyone’s does.',
      stages: [
        {
          id: 'w0',
          label: 'First visit',
          at: { value: 0, unit: 'week' },
          title: 'A flexible hammertoe in the second toe',
          seeing:
            'A side X-ray of the second toe shows the middle joint, the proximal interphalangeal joint (PIPJ), bent downward. The joint at the base of the toe, the metatarsophalangeal joint (MTPJ), is tipped slightly up. The joint surfaces look normal. In the exam, the toe can still be pushed straight, so the bend is flexible.',
          means:
            'The second toe is the one most often affected. While the toe is still flexible, simple measures can take pressure off it.',
          feels: 'The top of the bent joint rubs in shoes. A corn, a patch of thick, hard skin, may form there.',
          likelihood: 'typical',
          imaging: [
            {
              modality: 'xray',
              view: 'lateral weight-bearing, second toe isolated (oblique if overlapping)',
              findings: [
                'second toe PIPJ in flexion',
                'second toe MTPJ in mild extension',
                'joint spaces preserved; no erosion or subluxation',
                'soft-tissue thickening over the dorsal PIPJ',
              ],
            },
            {
              modality: 'xray',
              view: 'DP weight-bearing',
              findings: ['second toe looks shortened because of the flexed PIPJ (phalanges overlap)', 'second MTPJ aligned'],
            },
            { modality: 'surface', view: 'dorsal second toe', findings: ['corn (hyperkeratosis) over the dorsal PIPJ'] },
          ],
          anatomy: [
            { structure: 'second toe PIPJ', change: 'flexed; passively correctable' },
            { structure: 'second toe MTPJ', change: 'mildly extended' },
            { structure: 'flexor and extensor tendons', change: 'imbalanced pull on the toe' },
            { structure: 'dorsal skin over the PIPJ', change: 'corn from shoe pressure' },
          ],
          sourceIds: ['nnuhLeaflet', 'orthoinfoHammer', 'shirzad2011'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'The corn may thicken where the toe rubs',
          seeing: 'The X-ray looks the same. On the skin, the corn over the middle joint is thicker.',
          means:
            'Without changes to your shoes, the top of the bent joint keeps rubbing, and corns and calluses build up where it rubs.',
          feels: 'The corn can feel like a pebble in the shoe.',
          likelihood: 'possible',
          imaging: [
            { modality: 'xray', view: 'lateral weight-bearing, second toe', findings: ['unchanged from the first visit'] },
            { modality: 'surface', view: 'dorsal second toe', findings: ['thicker corn over the dorsal PIPJ', 'no break in the skin'] },
          ],
          anatomy: [{ structure: 'dorsal skin over the PIPJ', change: 'thicker corn' }],
          sourceIds: ['orthoinfoHammer', 'nnuhLeaflet'],
        },
        {
          id: 'm6',
          label: 'Month 6',
          at: { value: 6, unit: 'month' },
          title: 'Shape much the same, rubbing continues',
          seeing: 'The X-ray is drawn the same as at the first visit, and the toe can still be pushed straight in the exam.',
          means:
            'The sources used here give no typical time for a flexible hammertoe to become fixed, so this path does not show one. The pain comes mostly from shoe pressure on the bent joint.',
          likelihood: 'possible',
          imaging: [
            { modality: 'xray', view: 'lateral weight-bearing, second toe', findings: ['unchanged PIPJ flexion', 'joint spaces preserved'] },
            { modality: 'surface', view: 'dorsal second toe', findings: ['corn over the dorsal PIPJ'] },
          ],
          anatomy: [{ structure: 'second toe PIPJ', change: 'flexed; still passively correctable' }],
          sourceIds: ['orthoinfoHammer', 'nnuhLeaflet'],
        },
        {
          id: 'later',
          label: 'Later on, for some people',
          at: null,
          title: 'The toe can become fixed',
          seeing:
            'The middle joint stays bent and can no longer be pushed straight in the exam. The X-ray may show the base of the toe tipped further up at the MTPJ.',
          means:
            'If left untreated, a flexible hammertoe can become fixed. A fixed toe no longer responds to straps, and surgery becomes the main way to straighten it. The joint at the base of the toe can also become sore, which is felt as pain in the ball of the foot.',
          feels: 'Shoes press on the top of the toe and sometimes under the ball of the foot.',
          likelihood: 'possible',
          imaging: [
            {
              modality: 'xray',
              view: 'lateral weight-bearing, second toe',
              findings: ['fixed PIPJ flexion', 'increased MTPJ extension', 'early dorsal subluxation of the proximal phalanx base possible'],
            },
            { modality: 'surface', view: 'dorsal and plantar second ray', findings: ['corn over the dorsal PIPJ', 'callus under the second metatarsal head possible'] },
          ],
          anatomy: [
            { structure: 'second toe PIPJ', change: 'flexed and stiff; not passively correctable' },
            { structure: 'second toe MTPJ', change: 'more extended; capsule may be strained' },
          ],
          sourceIds: ['orthoinfoHammer', 'nnuhLeaflet'],
        },
      ],
    },
    {
      id: 'plan-followed',
      label: 'Plan followed: shoes, pads and straps',
      kind: 'treatment',
      adherence: 'full',
      services: ['hammertoes', 'kinesiology-taping', 'custom-orthotics', 'digital-x-ray'],
      summary:
        'You follow the shoe, padding and exercise plan, and your podiatrist trims the corn. Rubbing and pain often ease. The toe keeps its shape on X-ray, because these steps relieve pressure rather than straighten the bones.',
      stages: [
        {
          id: 'w0',
          label: 'First visit',
          at: { value: 0, unit: 'week' },
          title: 'Exam, X-rays and a plan',
          seeing: 'The same flexible hammertoe of the second toe, with a corn over the middle joint.',
          means:
            'Your podiatrist checks that the toe is still flexible and sets a plan to take pressure off it.',
          tasks: ['xray', 'shoes', 'pads', 'corn', 'taping', 'exercise', 'warning'],
          imaging: [
            { modality: 'xray', view: 'lateral weight-bearing, second toe', findings: ['second toe PIPJ in flexion', 'MTPJ mild extension', 'joint spaces preserved'] },
            { modality: 'xray', view: 'DP weight-bearing', findings: ['second MTPJ aligned'] },
            { modality: 'surface', view: 'dorsal second toe', findings: ['corn over the dorsal PIPJ'] },
          ],
          anatomy: [
            { structure: 'second toe PIPJ', change: 'flexed; passively correctable' },
            { structure: 'dorsal skin over the PIPJ', change: 'corn' },
          ],
          sourceIds: ['nnuhLeaflet', 'orthoinfoHammer'],
        },
        {
          id: 'w6',
          label: 'Week 6',
          at: { value: 6, unit: 'week' },
          title: 'Less rubbing, same toe shape',
          seeing: 'The corn has been trimmed and is padded. The X-ray of the toe is unchanged.',
          means:
            'Roomier shoes, pads and straps can ease the pain. A review of these measures found that none of them permanently corrects the toe.',
          feels: 'Shoes often feel easier once the corn is trimmed and padded.',
          tasks: ['shoes', 'pads', 'taping', 'exercise'],
          imaging: [
            { modality: 'xray', view: 'lateral weight-bearing, second toe', findings: ['unchanged PIPJ flexion', 'caption: shoes, pads and straps do not move bone'] },
            { modality: 'surface', view: 'dorsal second toe', findings: ['corn pared down', 'pad outline over the PIPJ'] },
          ],
          anatomy: [
            { structure: 'second toe PIPJ', change: 'unchanged shape' },
            { structure: 'dorsal skin over the PIPJ', change: 'thinner corn after trimming' },
          ],
          sourceIds: ['colo2024', 'orthoinfoHammer', 'nnuhLeaflet'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'Pressure kept off the toe',
          seeing: 'The X-ray is unchanged. The skin over the joint is thinner than at the first visit.',
          means:
            'With less pressure on the joint, the corn causes less pain. Your podiatrist trims it when needed and checks whether an orthotic would help the ball of your foot.',
          tasks: ['shoes', 'pads', 'corn', 'orthotics', 'exercise'],
          imaging: [
            { modality: 'xray', view: 'lateral weight-bearing, second toe', findings: ['unchanged PIPJ flexion'] },
            { modality: 'surface', view: 'dorsal second toe', findings: ['small corn, no skin break'] },
          ],
          anatomy: [{ structure: 'dorsal skin over the PIPJ', change: 'less hard skin' }],
          sourceIds: ['nnuhLeaflet', 'colo2024'],
        },
        {
          id: 'm6',
          label: 'Month 6',
          at: { value: 6, unit: 'month' },
          title: 'Review: comfortable, or time to talk about surgery',
          seeing: 'The X-ray is unchanged. The toe shape is the same as at the first visit.',
          means:
            'Some people stay comfortable with these steps. If pain continues despite them, surgery is an option. For a toe that is still flexible, a tendon release may be enough. For a stiff toe, the middle joint is usually fused.',
          tasks: ['review'],
          imaging: [{ modality: 'xray', view: 'lateral weight-bearing, second toe', findings: ['unchanged PIPJ flexion'] }],
          anatomy: [{ structure: 'second toe PIPJ', change: 'unchanged shape' }],
          sourceIds: ['nnuhLeaflet', 'shirzad2011', 'colo2024'],
        },
      ],
    },
    {
      id: 'plan-followed-surgery',
      label: 'Plan followed: fusion of the middle toe joint',
      kind: 'treatment',
      adherence: 'full',
      services: ['hammertoe-surgery', 'digital-x-ray'],
      summary:
        'If pain continues and the toe has become stiff, your podiatrist may suggest fusing the middle joint. The joint surfaces are removed, the toe is set straight, and a thin pin holds it while the bones grow together into one bone. The pin comes out in the office after a few weeks. A fused joint no longer bends. That is intended and permanent.',
      stages: [
        {
          id: 'd0',
          label: 'Day of surgery',
          at: { value: 0, unit: 'day' },
          title: 'Joint set straight and held with a pin',
          seeing:
            'The X-ray shows the ends of the two bones at the middle joint shaped flat and pressed together, with the toe straight. A thin wire, called a Kirschner wire or K-wire, runs down the center of the toe across the joint. Its end sticks out of the tip of the toe.',
          means:
            'The wire holds the bones still so they can grow together. This is called fusion, or arthrodesis. You can usually put weight on the foot in the special shoe.',
          feels: 'The toe is bandaged and sore. Your foot is numb at first from the anesthetic.',
          tasks: ['surgery-shoe', 'surgery-elevate', 'surgery-pin', 'surgery-warning'],
          imaging: [
            {
              modality: 'xray',
              view: 'DP and lateral intraoperative fluoroscopy, second toe',
              findings: [
                'PIPJ articular surfaces resected (head of the proximal phalanx, base of the middle phalanx) and apposed in a straight position',
                'longitudinal K-wire from the toe tip across the DIPJ and PIPJ into the proximal phalanx',
                'wire end protruding beyond the toe tip, capped',
                'MTPJ in neutral',
              ],
            },
          ],
          anatomy: [
            { structure: 'second toe PIPJ', change: 'joint surfaces removed; bones apposed straight for fusion' },
            { structure: 'K-wire', change: 'temporary pin along the toe' },
            { structure: 'dorsal skin', change: 'small closed incision over the PIPJ' },
          ],
          sourceIds: ['orthoinfoHammer', 'nnuhLeaflet', 'medlineHammerDischarge'],
        },
        {
          id: 'w2',
          label: 'Week 2',
          at: { value: 2, unit: 'week' },
          title: 'Wound check',
          seeing: 'The cut on top of the toe has closed. The pin is still in place with a cap on the end. The toe is swollen.',
          means:
            'Your podiatrist checks the wound at about 2 weeks. Some stiffness, swelling and redness in the toe can last up to 4 to 6 weeks. Redness that spreads or gets worse is a reason to call.',
          feels: 'Swelling is worst at the end of the day and when your foot hangs down.',
          tasks: ['surgery-check', 'surgery-shoe', 'surgery-pin', 'surgery-elevate', 'surgery-warning'],
          imaging: [
            {
              modality: 'surface',
              view: 'dorsal second toe',
              findings: ['healed dorsal incision over the PIPJ', 'pin protruding from the toe tip with a protective cap', 'moderate swelling of the toe', 'no spreading redness, no drainage'],
            },
          ],
          anatomy: [
            { structure: 'dorsal skin', change: 'incision closed' },
            { structure: 'second toe soft tissue', change: 'post-operative swelling' },
          ],
          sourceIds: ['nnuhLeaflet', 'orthoinfoHammer'],
        },
        {
          id: 'w6',
          label: 'Week 6',
          at: { value: 6, unit: 'week' },
          title: 'Pin out, X-ray checks healing',
          seeing:
            'The pin has been pulled out in the office. The X-ray shows the bone ends lined up with early new bone forming across the joint line, which is still faintly visible.',
          means:
            'The pin usually comes out between 4 and 6 weeks. After the X-ray at about 6 weeks, you can usually move to a wide shoe or sandal as the swelling allows.',
          tasks: ['surgery-pinout', 'surgery-shoe', 'surgery-warning'],
          imaging: [
            {
              modality: 'xray',
              view: 'lateral and DP weight-bearing, second toe',
              findings: ['K-wire removed; faint pin tract', 'PIPJ arthrodesis aligned straight', 'early bridging bone, fusion line still visible'],
            },
          ],
          anatomy: [{ structure: 'second toe PIPJ', change: 'early bony bridging' }],
          sourceIds: ['nnuhLeaflet', 'medlineHammerDischarge'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'Bones joined in most toes',
          seeing: 'Bone now bridges the old joint. The two bones have joined into one, and the toe is straight.',
          means:
            'In a study that X-rayed toes 90 days after this surgery, the bones had joined in about 82 in 100 toes. Across many pin-fixation studies the average was about 73 in 100. Most toes where the bone did not fully join caused no symptoms.',
          tasks: ['surgery-warning'],
          imaging: [
            {
              modality: 'xray',
              view: 'lateral and DP weight-bearing, second toe',
              findings: ['trabecular bone continuous across the PIPJ arthrodesis', 'toe straight', 'second toe slightly shorter than before surgery'],
            },
          ],
          anatomy: [{ structure: 'second toe PIPJ', change: 'fused; no motion' }],
          sourceIds: ['scholl2013', 'hendrick2020', 'orthoinfoHammer'],
        },
        {
          id: 'm6',
          label: 'Month 6',
          at: { value: 6, unit: 'month' },
          title: 'Recovery continues',
          seeing: 'The toe is straight. Swelling has mostly gone down, and there is no corn over the joint.',
          means:
            'Recovery often takes more than 6 months, and occasionally a year. Some swelling can last. The toe may end up slightly longer or shorter, and it no longer bends at the fused joint.',
          imaging: [
            { modality: 'surface', view: 'dorsal second toe', findings: ['straight toe', 'mild residual swelling', 'no dorsal corn'] },
            { modality: 'xray', view: 'lateral weight-bearing, second toe', findings: ['solid PIPJ fusion'] },
          ],
          anatomy: [
            { structure: 'second toe PIPJ', change: 'fused straight' },
            { structure: 'dorsal skin over the PIPJ', change: 'no pressure, corn gone' },
          ],
          sourceIds: ['nnuhLeaflet', 'orthoinfoHammer'],
        },
      ],
    },
  ],

  caveat:
    'This is a typical course drawn from published sources, not a forecast for your toe. Your podiatrist will examine you and set your own plan and timeline.',

  sources: [
    {
      id: 'orthoinfoHammer',
      label: 'AAOS OrthoInfo: Hammer toe',
      url: 'https://www.orthoinfo.org/en/diseases--conditions/hammer-toe/',
      supports:
        'Hammer toes are flexible early on; if left untreated they can become fixed and require surgery. Corns and calluses form. Straps, cushions and non-medicated corn pads relieve pain; avoid tight, narrow, high-heeled shoes; stretch toes and pick things up with them. Fusion uses a wire or pin; stiffness, swelling and redness for up to 4 to 6 weeks; elevate the foot; the toe may be slightly longer or shorter and will not bend at the fused joint. An X-ray may be ordered.',
    },
    {
      id: 'nnuhLeaflet',
      label: 'Norfolk and Norwich University Hospitals NHS: Claw, hammer and mallet toe deformities (v6, 2023)',
      url: 'https://www.nnuh.nhs.uk/publication/download/lesser-toe-deformities-v6',
      supports:
        'Second toe most commonly affected; if the foot is not painful, treatment is not recommended; wider toe box, pads, trimming calluses, insoles if the arch has collapsed; tendon release for flexible and fusion for stiff deformity; weight bearing in a special shoe; elevate and keep dry; wound review at about 2 weeks; wire kept clean and dry until removed at 4 to 6 weeks; X-ray at about 6 weeks; often over 6 months to recover, occasionally a year; risks include infection, non-union, persistent swelling and recurrence.',
    },
    {
      id: 'medlineHammerDischarge',
      label: 'MedlinePlus (US National Library of Medicine): Hammer toe repair - discharge',
      url: 'https://medlineplus.gov/ency/patientinstructions/000575.htm',
      supports:
        'Stiff wooden-soled shoe for about 4 weeks, then a wide, deep, soft shoe; leg propped up for the first 2 to 3 days; keep the bandage clean and dry; pins removed in the office; call for bleeding, a bad smell or pus, more redness, a change in sensation, or fever.',
    },
    {
      id: 'hendrick2020',
      label: 'Hendrick SE, Kannegieter E. Percutaneous K-wire fixation for lesser toe arthrodesis: review. The Foot, 2020',
      pmid: '33181397',
      doi: '10.1016/j.foot.2020.101692',
      supports: 'Across 3,255 reported outcomes of percutaneous K-wire fixation, mean osseous union was 73%.',
    },
    {
      id: 'scholl2013',
      label: 'Scholl A et al. Proximal interphalangeal joint arthrodesis with a buried K-wire. Journal of Foot and Ankle Surgery, 2013',
      pmid: '23770189',
      doi: '10.1053/j.jfas.2013.02.007',
      supports: 'At 90-day radiographic follow-up, osseous union was 82.1%; most nonunions were asymptomatic.',
    },
    {
      id: 'colo2024',
      label: 'Colò G et al. Shoe modifications and orthoses for lesser toe deformities: review. Musculoskeletal Surgery, 2024',
      pmid: '39500821',
      doi: '10.1007/s12306-024-00871-9',
      supports: 'Wide toe box shoes, rocker and cushioned soles, orthoses and felt pads may ease symptoms of lesser toe deformities; none of them are permanent solutions to the deformity.',
    },
    {
      id: 'shirzad2011',
      label: 'Shirzad K et al. Lesser toe deformities. Journal of the American Academy of Orthopaedic Surgeons, 2011',
      pmid: '21807918',
      doi: '10.5435/00124635-201108000-00006',
      supports: 'Lesser toe deformities come from an imbalance between intrinsic and extrinsic muscles; nonsurgical care relieves pressure; surgery is for those whose symptoms persist.',
    },
  ],

  signoff: {
    status: 'pending',
    checklist: [
      'Case: flexible second-toe hammertoe; second toe most commonly affected (NHS leaflet). No angle measures are drawn because no graded range was sourced.',
      'Left-alone path: a flexible toe can become fixed if left untreated (OrthoInfo); no rate or time frame is given, so the fixed stage has no time point.',
      'Conservative path: pads, shoes and straps ease symptoms but do not permanently correct the toe (Colò 2024); X-rays drawn unchanged.',
      'Surgery path matches the practice protocol: PIPJ fusion with a protruding K-wire, stiff-soled shoe, elevation, wound check at about 2 weeks, pin removed in the office at 4 to 6 weeks, X-ray at about 6 weeks.',
      'Fusion figures: 82 in 100 joined at 90 days (Scholl 2013, buried wire) and 73 in 100 average (Hendrick 2020); most non-unions caused no symptoms.',
      'Recovery: often more than 6 months, occasionally a year; toe may be slightly longer or shorter; fused joint does not bend.',
      'Warning signs to call about. The practice hammertoe-surgery page also lists a pale, blue or cold toe as urgent; the sources used here do not, so confirm whether to add it.',
    ],
  },
} satisfies Journey;
