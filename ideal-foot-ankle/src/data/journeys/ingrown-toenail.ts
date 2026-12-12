import type { Journey } from './types';

/**
 * Ingrown toenail on the outer (lateral) edge of the big toe that is red, swollen and has come back
 * before. Paths: left alone (the fold can become infected and overgrown), a mild case with simple
 * care (the podiatrist lifts the edge, you soak the toe, and it may settle as the nail grows out;
 * not for people with diabetes, poor circulation or numb feet), and the plan followed (partial nail
 * avulsion with phenol matrixectomy, then home care while the groove heals).
 * Imaging is by labelled anatomical sections only (nail unit in transverse and sagittal section)
 * plus a surface view of the toe; no X-ray, MRI or CT.
 * Charted measure:
 * - nail width as a percentage of the original: 100% before (no range); 70% after removing the
 *   ingrown strip and treating its root (30% removed: "at least 30%" in the text and 25% to 30% in
 *   the figure of Mayeaux 2019, so the range is 70% to 75%).
 */
export default {
  id: 'ingrown-toenail',
  title: 'Ingrown toenail: the months ahead, left alone or with a plan',
  services: ['ingrown-toenails', 'ingrown-toenail-removal'],
  problemArea: {
    zone: 'big toe',
    structures: [
      'nail plate (the hard nail)',
      'lateral nail fold (the skin along the outer side of the nail)',
      'nail matrix (the root of the nail, under the skin at its base, where new nail is made)',
      'nail bed (the skin under the nail)',
    ],
    description:
      'The outer edge of the big toenail, where the side of the nail meets the fold of skin beside it. When the nail edge cuts into that fold, the skin becomes sore, red and swollen, and germs can get in through the break in the skin.',
  },
  plan: {
    title: 'A typical plan for an ingrown toenail that keeps coming back',
    intro:
      'For a mild ingrown nail, simple care can be enough: warm soaks, shoes with room for the toes, and the podiatrist lifting or trimming the nail edge. This page follows a nail that is red, swollen and draining and has grown in before. Your podiatrist numbs the toe, removes the ingrown strip of nail (a partial nail avulsion) and treats the root of that strip with a chemical called phenol (a matrixectomy), so that edge is much less likely to grow back. Phenol is not used during pregnancy, so tell your podiatrist if you are or may be pregnant. You then care for the toe at home for a few weeks while the groove heals. The nail stays a little narrower.',
    tasks: [
      {
        id: 'ig-assess',
        who: 'podiatrist',
        what:
          'Examine the toe and the skin around the nail, look for infection, and ask about diabetes, circulation, medicines such as blood thinners, and whether you are or may be pregnant. Check the pulses and blood flow in your foot if there is any doubt.',
        when: 'First visit',
        why: 'An ingrown nail is diagnosed by looking at it. Uncontrolled diabetes and poor circulation can make the chemical treatment of the root unsuitable, so your podiatrist may change the plan. Phenol is not used during pregnancy; the ingrown edge can be removed without it.',
        sourceIds: ['heidelbaugh2009', 'mayeaux2019'],
      },
      {
        id: 'ig-procedure',
        who: 'podiatrist',
        what:
          'Numb the toe with local anaesthetic, remove the ingrown strip of nail along its full length (partial nail avulsion), and apply phenol to the root of that strip (matrixectomy).',
        when: 'Day of the procedure',
        why: 'Surgery prevents the nail growing in again better than non-surgical care. After phenol treatment of the root, studies report the problem coming back in about 1 to 14 of every 100 toes; in a trial of 117 people, it came back in 14% with phenol against 41% without. Phenol slightly raises the chance of infection afterwards, so watch for the warning signs.',
        sourceIds: ['eekhof2012', 'mayeaux2019', 'heidelbaugh2009'],
      },
      {
        id: 'ig-rest',
        who: 'you',
        what: 'Rest with the foot raised for the rest of the day. Wear an open-toed or roomy shoe home.',
        when: 'The first 12 to 24 hours',
        why: 'Resting the toe, and raising it if you can, is advised for the first 12 to 24 hours after the procedure.',
        sourceIds: ['mayeaux2019'],
      },
      {
        id: 'ig-dressing',
        who: 'you',
        what:
          'Change the dressing as you were shown: soak the toe in warm water, pat it dry and put on a fresh dressing. Do this several times a day, or as your podiatrist instructs.',
        when: 'First change at 24 to 48 hours, then for 1 to 3 weeks',
        why: 'Soaks and fresh dressings keep the groove clean while it drains and heals.',
        sourceIds: ['mayeaux2019', 'heidelbaugh2009'],
      },
      {
        id: 'ig-shoes',
        who: 'you',
        what: 'Wear open-toed shoes or shoes with a wide toe box. Go back to normal activities as comfort allows.',
        when: 'While the toe heals; most people return to normal activities after a few days',
        why: 'Room in the shoe keeps pressure off the healing groove.',
        sourceIds: ['mayeaux2019'],
      },
      {
        id: 'ig-antibiotics',
        who: 'together',
        what:
          'Antibiotics are not usually needed. Your podiatrist prescribes one only if there is spreading infection (cellulitis) or infection after the procedure.',
        when: 'Decided at each visit',
        why: 'Antibiotic tablets or creams given routinely before or after the procedure do not improve healing or prevent infection.',
        sourceIds: ['mayeaux2019', 'eekhof2012'],
      },
      {
        id: 'ig-followup',
        who: 'podiatrist',
        what: 'Check how the groove is healing and remove any crust or loose tissue that slows it.',
        when: 'At your follow-up visit, as your podiatrist sets',
        why: 'Clear drainage is expected for 2 to 3 weeks; a toe that is healing poorly several weeks after the procedure needs a closer look.',
        sourceIds: ['mayeaux2019'],
      },
      {
        id: 'ig-trim',
        who: 'you',
        what:
          'Cut your toenails straight across, without rounding the corners, and leave them long enough to clear the skin at the sides. Choose shoes with room for the toes.',
        when: 'From now on',
        why: 'Cutting the side of the nail too short or rounding it off is a common cause of ingrown nails.',
        sourceIds: ['mayeaux2019'],
      },
      {
        id: 'ig-mild-lift',
        who: 'podiatrist',
        what:
          'For a mild ingrown nail: gently lift the ingrown edge off the skin and tuck a small wisp of cotton or dental floss under it, or fit a thin plastic sleeve (a gutter splint) along the edge, so the nail can grow out over the skin. Trim a sharp corner if needed.',
        when: 'First visit; checked at follow-up',
        why: 'Lifting the edge relieves the pressure on the skin fold while the nail grows past it, which typically takes 2 to 12 weeks.',
        sourceIds: ['mayeaux2019', 'heidelbaugh2009'],
      },
      {
        id: 'ig-mild-soak',
        who: 'you',
        what:
          'For a mild ingrown nail: soak the toe in warm, soapy water for 10 to 20 minutes, then dry it well. Wear open-toed shoes or shoes with room for the toes. Do not dig at or cut out the corner yourself.',
        when: 'Up to 3 to 4 times a day, as your podiatrist directs, until the nail has grown past the skin fold',
        why: 'Soaks ease the soreness, and room in the shoe keeps pressure off the fold while the nail grows out.',
        sourceIds: ['mayeaux2019', 'medlineplus-ingrown'],
      },
      {
        id: 'ig-emergency',
        who: 'you',
        what:
          'Seek emergency care for red streaks running up your foot or leg, or a fever or chills with a sore toe. Call 911 or go to an emergency room if the toe turns cold, pale, blue or black.',
        when: 'Any time',
        why: 'Red streaks and fever can mean the infection is spreading beyond the toe. A cold, pale, blue or black toe can mean its blood supply is blocked or the tissue is dying.',
        sourceIds: ['medlineplus-cellulitis', 'medlineplus-embolism', 'medlineplus-gangrene'],
      },
      {
        id: 'ig-urgent',
        who: 'you',
        what:
          'Call the office the same day for redness or swelling that spreads past the nail onto the toe or foot, pus, a bad smell, or pain that keeps getting worse. If you have diabetes, poor circulation or numb feet, call at the first sign of a problem instead of waiting to see if it settles.',
        when: 'Any time',
        why: 'These can be signs of infection, which may need an antibiotic. With diabetes, poor circulation or nerve problems, a small toe infection can become serious.',
        sourceIds: ['mayeaux2019', 'heidelbaugh2009', 'medlineplus-ingrown'],
      },
      {
        id: 'ig-warning',
        who: 'you',
        what:
          'Expect some clear or yellowish weeping and a little redness right beside the nail for 2 to 3 weeks after phenol. Mention it at your follow-up visit, and call the office if you are not sure that what you see is normal or if it is still draining after 3 weeks.',
        when: 'While the groove heals',
        why: 'Clear weeping is expected after phenol and is not a sign of infection by itself; drainage that lasts longer, or a toe that is healing poorly, needs a closer look.',
        sourceIds: ['mayeaux2019'],
      },
    ],
  },
  paths: [
    {
      id: 'left-alone',
      label: 'Left alone',
      kind: 'natural-history',
      adherence: 'none',
      services: [],
      summary:
        'No treatment for a nail edge that is already red, swollen and draining. A mild ingrown nail sometimes settles as the nail grows out. One that is already draining can become infected, and over weeks the skin fold can swell and grow extra tissue over the nail. It may keep coming back. The timing shown is an example; it varies from person to person.',
      stages: [
        {
          id: 'd0',
          label: 'Today',
          at: { value: 0, unit: 'day' },
          title: 'The nail edge has dug into the skin fold',
          seeing:
            'A cut across the toe shows the outer edge of the nail pushed into the skin fold beside it, with the fold swollen and red. From above, the fold bulges over the nail edge and weeps a little.',
          means:
            'The nail edge has broken the skin of the fold, and the fold is inflamed. Swelling, redness and pain with pressure are the early signs; drainage means it is moving to the next stage.',
          feels: 'Sore when shoes, socks or bedsheets press on the toe.',
          likelihood: 'typical',
          measures: [
            { id: 'nail-width', label: 'Nail width, % of the original', value: 100, unit: 'percent', sourceIds: ['mayeaux2019'] },
          ],
          imaging: [
            {
              modality: 'section',
              view: 'transverse section through the nail unit of the hallux at mid-nail',
              findings: [
                'lateral edge of the nail plate penetrating the epidermis of the lateral nail fold',
                'lateral nail fold edematous and thickened',
                'inflamed dermis around the penetration',
                'nail bed and medial nail fold normal',
              ],
            },
            {
              modality: 'section',
              view: 'sagittal section through the lateral nail fold',
              findings: ['nail plate edge embedded in the fold along its distal half', 'matrix normal under the proximal nail fold'],
            },
            {
              modality: 'surface',
              view: 'dorsal surface of the hallux',
              findings: ['erythematous, swollen lateral nail fold overlapping the nail edge', 'small clear-yellow exudate at the fold'],
            },
          ],
          anatomy: [
            { structure: 'lateral nail fold', change: 'pierced by the nail edge, swollen and red' },
            { structure: 'nail plate', change: 'lateral edge embedded in the fold' },
            { structure: 'nail matrix', change: 'normal' },
          ],
          sourceIds: ['heidelbaugh2009', 'mayeaux2019'],
        },
        {
          id: 'w1',
          label: 'Week 1',
          at: { value: 1, unit: 'week' },
          title: 'Infection can set in',
          seeing:
            'The cut across the toe shows a pocket of pus in the fold beside the nail edge. From above, the fold is redder and larger, with pus at the nail edge.',
          means:
            'Germs have entered where the nail broke the skin. More swelling, pus-like drainage and an open sore on the fold are signs of the moderate stage. The redness can spread past the nail fold onto the toe (cellulitis, an infection of the deeper skin). With diabetes, poor circulation or numb feet, a small infection here can become serious. If redness spreads past the nail onto the toe, get care the same day; red streaks up the foot or a fever need emergency care.',
          feels: 'Throbbing pain, and pain with any pressure on the toe.',
          likelihood: 'possible',
          measures: [
            { id: 'nail-width', label: 'Nail width, % of the original', value: 100, unit: 'percent', sourceIds: ['mayeaux2019'] },
          ],
          imaging: [
            {
              modality: 'section',
              view: 'transverse section through the nail unit of the hallux at mid-nail',
              findings: [
                'purulent collection in the lateral nail fold beside the embedded nail edge',
                'ulceration of the fold epidermis',
                'marked dermal edema and inflammatory infiltrate',
              ],
            },
            {
              modality: 'surface',
              view: 'dorsal surface of the hallux',
              findings: ['red, swollen lateral nail fold', 'seropurulent discharge at the nail edge', 'redness confined to the toe'],
            },
          ],
          anatomy: [
            { structure: 'lateral nail fold', change: 'infected, ulcerated, draining' },
            { structure: 'nail plate', change: 'lateral edge embedded' },
          ],
          sourceIds: ['heidelbaugh2009', 'mayeaux2019', 'medlineplus-cellulitis', 'medlineplus-ingrown'],
        },
        {
          id: 'w3',
          label: 'Weeks 2 to 4',
          at: { value: 3, unit: 'week' },
          title: 'Extra tissue can grow over the nail edge',
          seeing:
            'The cut across the toe shows soft red overgrown tissue (granulation tissue) covering the nail edge, and a thick fold. From above, a shiny red lump sits over the side of the nail.',
          means:
            'With long-lasting inflammation, the fold can grow extra tissue and thicken. This is the severe stage. It often bleeds easily and drains.',
          feels: 'Pain with walking and in closed shoes; the lump may bleed when touched.',
          likelihood: 'possible',
          measures: [
            { id: 'nail-width', label: 'Nail width, % of the original', value: 100, unit: 'percent', sourceIds: ['mayeaux2019'] },
          ],
          imaging: [
            {
              modality: 'section',
              view: 'transverse section through the nail unit of the hallux at mid-nail',
              findings: [
                'granulation tissue overlying the lateral nail plate edge',
                'hypertrophic lateral nail fold',
                'chronic dermal inflammation',
              ],
            },
            {
              modality: 'surface',
              view: 'dorsal surface of the hallux',
              findings: ['red, moist granulation tissue over the lateral nail edge', 'hypertrophic lateral nail fold'],
            },
          ],
          anatomy: [
            { structure: 'lateral nail fold', change: 'hypertrophic, with granulation tissue' },
            { structure: 'nail plate', change: 'lateral edge buried under granulation tissue' },
          ],
          sourceIds: ['heidelbaugh2009', 'mayeaux2019'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'It may settle for a while, then come back',
          seeing:
            'The cut across the toe shows a thick, scarred fold still pressing on the nail edge. From above, the fold is enlarged and the nail edge is hidden.',
          means:
            'The infection may calm down, but as long as the nail edge keeps growing into the fold, the problem can return. Treatment can still help at this stage.',
          likelihood: 'possible',
          measures: [
            { id: 'nail-width', label: 'Nail width, % of the original', value: 100, unit: 'percent', sourceIds: ['mayeaux2019'] },
          ],
          imaging: [
            {
              modality: 'section',
              view: 'transverse section through the nail unit of the hallux at mid-nail',
              findings: ['fibrotic, hypertrophic lateral nail fold overlapping the nail plate edge', 'less acute inflammation'],
            },
            {
              modality: 'section',
              view: 'sagittal section through the lateral nail fold',
              findings: ['nail plate edge still embedded in the fold', 'matrix normal, producing the full-width plate'],
            },
            {
              modality: 'surface',
              view: 'dorsal surface of the hallux',
              findings: ['enlarged lateral nail fold covering the nail edge', 'mild redness'],
            },
          ],
          anatomy: [
            { structure: 'lateral nail fold', change: 'chronically thickened and scarred' },
            { structure: 'nail matrix', change: 'normal, still making the full-width nail' },
          ],
          sourceIds: ['heidelbaugh2009', 'mayeaux2019'],
        },
      ],
    },
    {
      id: 'mild-simple-care',
      label: 'Mild case, simple care',
      kind: 'treatment',
      adherence: 'full',
      services: ['ingrown-toenails'],
      summary:
        'A milder ingrown nail, sore and a little red but with no pus. Your podiatrist lifts the nail edge off the skin, and you soak the toe and wear roomy shoes. It may settle as the nail grows past the skin fold, which typically takes 2 to 12 weeks. It can come back. Simple care is only for a mild nail in someone without diabetes, poor circulation or numb feet. If you have any of these, have every ingrown nail checked by a podiatrist instead of treating it at home.',
      stages: [
        {
          id: 'd0',
          label: 'Today',
          at: { value: 0, unit: 'day' },
          title: 'The nail edge presses into the fold',
          seeing: 'A cut across the toe shows the nail edge pressing into a slightly swollen fold, with the skin still unbroken.',
          means:
            'This is the mild stage: a little swelling and redness, and pain when the fold is pressed. Your podiatrist lifts the edge and shows you how to soak the toe. Simple care is only for a mild nail in someone without diabetes, poor circulation or numb feet. If you have any of these, have every ingrown nail checked by a podiatrist instead of treating it at home.',
          feels: 'Sore with pressure, such as in tight shoes.',
          likelihood: 'typical',
          tasks: ['ig-assess', 'ig-mild-lift', 'ig-mild-soak', 'ig-urgent', 'ig-emergency'],
          measures: [
            { id: 'nail-width', label: 'Nail width, % of the original', value: 100, unit: 'percent', sourceIds: ['mayeaux2019'] },
          ],
          imaging: [
            {
              modality: 'section',
              view: 'transverse section through the nail unit of the hallux at mid-nail',
              findings: ['lateral nail plate edge pressing into the lateral nail fold', 'fold epidermis intact', 'mild dermal edema'],
            },
            {
              modality: 'surface',
              view: 'dorsal surface of the hallux',
              findings: ['mildly red, slightly swollen lateral nail fold', 'no discharge'],
            },
          ],
          anatomy: [
            { structure: 'lateral nail fold', change: 'mildly inflamed, skin intact' },
            { structure: 'nail plate', change: 'lateral edge lifted off the fold on a wisp of cotton (surface view)' },
          ],
          sourceIds: ['heidelbaugh2009', 'mayeaux2019', 'medlineplus-ingrown'],
        },
        {
          id: 'w3',
          label: 'Weeks 2 to 4',
          at: { value: 3, unit: 'week' },
          title: 'The soreness may ease',
          seeing: 'The cut across the toe shows less swelling in the fold, with the nail edge growing forward.',
          means:
            'Warm soaks for 10 to 20 minutes, roomy shoes and keeping the nail edge lifted can settle a mild case. Care continues until the nail grows past the end of the fold. If it is no better after a few days, or you see pus or redness spreading past the nail, see your podiatrist.',
          likelihood: 'possible',
          tasks: ['ig-mild-soak', 'ig-urgent', 'ig-emergency'],
          measures: [
            { id: 'nail-width', label: 'Nail width, % of the original', value: 100, unit: 'percent', sourceIds: ['mayeaux2019'] },
          ],
          imaging: [
            {
              modality: 'section',
              view: 'transverse section through the nail unit of the hallux at mid-nail',
              findings: ['lateral nail fold edema settling', 'nail plate edge in contact with the fold, skin intact'],
            },
          ],
          anatomy: [{ structure: 'lateral nail fold', change: 'inflammation settling' }],
          sourceIds: ['mayeaux2019', 'medlineplus-ingrown'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'The nail has grown past the fold',
          seeing: 'From above, the nail corner now sits clear of the skin at the tip of the toe, and the fold looks normal.',
          means:
            'The nail typically grows past the end of the fold in 2 to 12 weeks. Cutting it straight across from now on lowers the chance of it growing in again. If it keeps coming back, removing the ingrown edge is an option.',
          likelihood: 'possible',
          tasks: ['ig-trim', 'ig-urgent'],
          measures: [
            { id: 'nail-width', label: 'Nail width, % of the original', value: 100, unit: 'percent', sourceIds: ['mayeaux2019'] },
          ],
          imaging: [
            {
              modality: 'section',
              view: 'sagittal section through the lateral nail fold',
              findings: ['nail plate edge extending beyond the distal end of the lateral fold', 'normal fold'],
            },
            {
              modality: 'surface',
              view: 'dorsal surface of the hallux',
              findings: ['normal lateral nail fold', 'nail cut straight across, corner clear of the skin'],
            },
          ],
          anatomy: [{ structure: 'lateral nail fold', change: 'normal' }],
          sourceIds: ['mayeaux2019'],
        },
      ],
    },
    {
      id: 'plan-followed',
      label: 'Plan followed',
      kind: 'treatment',
      adherence: 'full',
      services: ['ingrown-toenails', 'ingrown-toenail-removal'],
      summary:
        'Your podiatrist removes the ingrown strip of nail and treats its root with phenol, with the toe numbed. You rest the toe for the first day, then soak and dress it for 1 to 3 weeks and wear roomy shoes. Clear drainage for 2 to 3 weeks is expected. By 3 months the groove has healed, the nail is a little narrower, and that edge is much less likely to grow back, though it can.',
      stages: [
        {
          id: 'd0',
          label: 'Day of the procedure',
          at: { value: 0, unit: 'day' },
          title: 'The ingrown strip is removed and its root treated',
          seeing:
            'A cut across the toe shows the outer strip of nail gone, leaving an open groove, and the root of that strip treated with phenol. The rest of the nail is untouched. From above, the toe is wrapped in a padded dressing.',
          means:
            'With the toe numbed, your podiatrist removes a strip of about 30% of the nail width along the ingrown side and applies phenol to its root so that edge is less likely to regrow.',
          feels: 'The numbing injections sting for a short time; after that, pressure but not sharp pain. Some soreness once the numbness wears off.',
          tasks: ['ig-assess', 'ig-procedure', 'ig-rest', 'ig-antibiotics', 'ig-urgent', 'ig-emergency'],
          measures: [
            { id: 'nail-width', label: 'Nail width, % of the original', value: 70, unit: 'percent', range: [70, 75], sourceIds: ['mayeaux2019'] },
          ],
          imaging: [
            {
              modality: 'section',
              view: 'transverse section through the nail unit of the hallux at mid-nail',
              findings: [
                'lateral strip of nail plate removed, about 30% of the width, to the proximal nail fold',
                'exposed nail bed in the lateral groove',
                'inflamed lateral nail fold, now free of the nail edge',
                'remaining nail plate, bed and medial fold intact',
              ],
            },
            {
              modality: 'section',
              view: 'sagittal section through the lateral nail fold',
              findings: [
                'lateral horn of the nail matrix chemically ablated with phenol (coagulated tissue)',
                'no nail plate in the lateral groove',
              ],
            },
            {
              modality: 'surface',
              view: 'dorsal surface of the hallux',
              findings: ['padded dressing over the toe', 'tip of the toe visible, normal colour'],
            },
          ],
          anatomy: [
            { structure: 'nail plate', change: 'lateral strip removed' },
            { structure: 'nail matrix', change: 'lateral horn ablated with phenol' },
            { structure: 'lateral nail fold', change: 'inflamed, no longer pierced' },
          ],
          sourceIds: ['mayeaux2019', 'eekhof2012'],
        },
        {
          id: 'w1',
          label: 'Week 1',
          at: { value: 1, unit: 'week' },
          title: 'Soaks, dressings and clear drainage',
          seeing:
            'The cut across the toe shows a moist groove where the strip was removed, covered by a thin crust. From above, there is a little redness right beside the nail and clear or yellowish weeping on the dressing.',
          means:
            'Clear drainage from the groove is expected for 2 to 3 weeks after phenol, and is not a sign of infection by itself. Most people are back to normal activities after a few days.',
          feels: 'Mild soreness, easing day by day.',
          tasks: ['ig-dressing', 'ig-shoes', 'ig-followup', 'ig-warning', 'ig-urgent', 'ig-emergency'],
          measures: [
            { id: 'nail-width', label: 'Nail width, % of the original', value: 70, unit: 'percent', range: [70, 75], sourceIds: ['mayeaux2019'] },
          ],
          imaging: [
            {
              modality: 'section',
              view: 'transverse section through the nail unit of the hallux at mid-nail',
              findings: ['moist lateral groove with serous exudate and thin crust', 'lateral fold edema settling'],
            },
            {
              modality: 'surface',
              view: 'dorsal surface of the hallux',
              findings: ['narrow red margin beside the lateral groove', 'serous exudate', 'no spreading redness'],
            },
          ],
          anatomy: [
            { structure: 'lateral groove (nail bed)', change: 'draining, early healing' },
            { structure: 'lateral nail fold', change: 'swelling settling' },
          ],
          sourceIds: ['mayeaux2019'],
        },
        {
          id: 'w3',
          label: 'Weeks 2 to 4',
          at: { value: 3, unit: 'week' },
          title: 'The groove dries and heals over',
          seeing:
            'The cut across the toe shows new skin growing across the groove. From above, the groove is dry and pink.',
          means:
            'Drainage usually stops by 2 to 3 weeks. If it is still draining after that, or healing seems slow, see your podiatrist: longer oozing can happen when the chemical has affected the skin around the groove. You go back to closed shoes when your podiatrist says the groove has healed.',
          feels: 'Little or no pain in everyday shoes.',
          tasks: ['ig-followup', 'ig-shoes', 'ig-trim', 'ig-warning', 'ig-urgent', 'ig-emergency'],
          measures: [
            { id: 'nail-width', label: 'Nail width, % of the original', value: 70, unit: 'percent', range: [70, 75], sourceIds: ['mayeaux2019'] },
          ],
          imaging: [
            {
              modality: 'section',
              view: 'transverse section through the nail unit of the hallux at mid-nail',
              findings: ['re-epithelialised lateral groove', 'lateral nail fold of normal thickness', 'no exudate'],
            },
            {
              modality: 'surface',
              view: 'dorsal surface of the hallux',
              findings: ['dry, pink healed groove along the lateral nail edge', 'normal fold'],
            },
          ],
          anatomy: [{ structure: 'lateral groove (nail bed)', change: 'healed over with new skin' }],
          sourceIds: ['mayeaux2019'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'A narrower nail with a clear edge',
          seeing:
            'A cut across the toe shows a slightly narrower nail whose outer edge sits beside a smooth, flat fold. The length-wise cut shows no nail growing from the treated part of the root.',
          means:
            'The treated edge is much less likely to grow back, though it can: studies report the problem coming back in about 1 to 14 of every 100 toes treated. The nail stays a little narrower. Cutting it straight across keeps the new edge clear of the skin.',
          tasks: ['ig-trim', 'ig-urgent', 'ig-emergency'],
          measures: [
            { id: 'nail-width', label: 'Nail width, % of the original', value: 70, unit: 'percent', range: [70, 75], sourceIds: ['mayeaux2019'] },
          ],
          imaging: [
            {
              modality: 'section',
              view: 'transverse section through the nail unit of the hallux at mid-nail',
              findings: ['narrower nail plate with a straight lateral edge', 'flat, normal lateral nail fold', 'healed lateral nail bed'],
            },
            {
              modality: 'section',
              view: 'sagittal section through the lateral nail fold',
              findings: ['no matrix and no nail plate in the treated lateral strip', 'healed skin over the former groove'],
            },
            {
              modality: 'surface',
              view: 'dorsal surface of the hallux',
              findings: ['nail narrower on the lateral side', 'normal-looking fold', 'nail cut straight across'],
            },
          ],
          anatomy: [
            { structure: 'nail plate', change: 'permanently narrower on the lateral side' },
            { structure: 'nail matrix', change: 'lateral horn absent' },
            { structure: 'lateral nail fold', change: 'normal' },
          ],
          sourceIds: ['mayeaux2019', 'eekhof2012'],
        },
      ],
    },
  ],
  caveat:
    'Your podiatrist will set your own plan and timeline. Healing times vary, and healing is slower with diabetes or poor circulation. This page shows a typical course from published studies, not advice for you. The pictures are computer-generated anatomical illustrations, not photographs of a patient.',
  sources: [
    {
      id: 'mayeaux2019',
      label: 'Mayeaux, Carter and Murphy, Ingrown toenail management, Am Fam Physician 2019',
      pmid: '31361106',
      url: 'https://www.aafp.org/pubs/afp/issues/2019/0801/p158.html',
      supports:
        'Excessive or improper trimming is a risk factor; cut nails straight across without rounding the corners; nonsurgical care with warm soaks of 10 to 20 minutes, wisps of cotton or dental floss under the ingrown edge, or a gutter splint continues until the nail grows past the lateral fold, typically 2 to 12 weeks; partial avulsion removes at least 30% of the lateral nail plate (figure: 25% to 30%); 80% to 88% phenol applied 2 to 3 times for 30 to 60 seconds; recurrence after phenol 1.1% to 4.3% over 6 to 33 months; uncontrolled diabetes and peripheral vascular disease are relative contraindications to chemical matrixectomy; phenol exposure is contraindicated in pregnancy (do not use phenol if the patient or a member of the medical team is pregnant); rest and elevate for 12 to 24 hours; dressing changed at 24 to 48 hours; warm soaks several times a day for 1 to 3 weeks; open-toe or wide shoes; return to normal activities after a few days; sterile exudate expected for 2 to 3 weeks, oozing up to 5 to 6 weeks with excessive phenol; antibiotics do not improve outcomes unless cellulitis is present; poor healing several weeks after the procedure needs review.',
    },
    {
      id: 'heidelbaugh2009',
      label: 'Heidelbaugh and Lee, Management of the ingrown toenail, Am Fam Physician 2009',
      pmid: '19235497',
      url: 'https://www.aafp.org/pubs/afp/issues/2009/0215/p303.html',
      supports:
        'Stages: mild (swelling, erythema, edema and pain with pressure at the nail fold); moderate (increased swelling, seropurulent drainage, infection and ulceration of the nail fold); severe (chronic inflammation, granulation tissue and marked nail-fold hypertrophy), with no time course between stages; conservative care includes warm soapy soaks, cotton wisps or dental floss under the nail edge and gutter splinting; diagnosis is clinical; soak 3 to 4 times daily after the procedure; caution in vascular disease or diabetes; partial nail avulsion with phenolization prevents recurrence better than excision without phenol but has a slightly increased risk of postoperative infection.',
    },
    {
      id: 'eekhof2012',
      label: 'Eekhof et al., Interventions for ingrowing toenails, Cochrane review, 2012',
      pmid: '22513901',
      doi: '10.1002/14651858.CD001541.pub3',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11663506/',
      supports:
        'Surgical interventions are more effective than non-surgical ones in preventing recurrence; adding phenol is probably more effective in preventing recurrence (in one study of 117 people, 14% with phenol versus 41% without); postoperative interventions such as antibiotics did not change infection rates, pain or healing time.',
    },
    {
      id: 'medlineplus-ingrown',
      label: 'MedlinePlus (US National Library of Medicine), Ingrown toenail',
      url: 'https://medlineplus.gov/ency/article/001237.htm',
      supports:
        'If you have diabetes, nerve problems or poor circulation, contact your provider right away and do not try to treat an ingrown nail at home; soak the foot in warm water 3 to 4 times a day; contact your provider for severe pain, redness, swelling or fever; in severe cases the infection can spread through the toe and into the bone; for people with diabetes, poor circulation or nerve problems it may become serious.',
    },
    {
      id: 'medlineplus-cellulitis',
      label: 'MedlinePlus (US National Library of Medicine), Cellulitis',
      url: 'https://medlineplus.gov/ency/article/000855.htm',
      supports:
        'Cellulitis is an infection of the deeper skin whose redness grows as it spreads; peripheral vascular disease and skin ulcers from diabetes are risk factors; contact your provider right away for persistent fever or red streaks that spread.',
    },
    {
      id: 'medlineplus-embolism',
      label: 'MedlinePlus (US National Library of Medicine), Arterial embolism',
      url: 'https://medlineplus.gov/ency/article/001102.htm',
      supports:
        'A cold, pale, numb or painful arm or leg can be a sign of arterial embolism; go to the emergency room or call 911.',
    },
    {
      id: 'medlineplus-gangrene',
      label: 'MedlinePlus (US National Library of Medicine), Gangrene',
      url: 'https://medlineplus.gov/ency/article/007218.htm',
      supports: 'Contact your provider right away if an area of your skin turns blue or black.',
    },
  ],
  signoff: {
    status: 'pending',
    checklist: [
      'Stage descriptions of mild, moderate and severe ingrown nails (Heidelbaugh 2009) used for the left-alone path; the progression is shown as possible, not certain. The timing of progression on the left-alone path (infection by week 1, overgrown tissue by weeks 2 to 4) is illustrative; no source gives a time course.',
      'Left-alone week 1: spread to cellulitis, and a small infection becoming serious with diabetes, poor circulation or numb feet (MedlinePlus); same-day care for spreading redness, emergency care for red streaks or fever.',
      'Partial nail avulsion width shown as 30% of the nail, leaving 70% (at least 30% in the text, 25% to 30% in the figure, Mayeaux 2019). Confirm the usual width at the practice.',
      'Phenol matrixectomy as the default for a recurrent, draining nail. Recurrence shown as about 1 to 14 in 100: 1.1% to 4.3% over 6 to 33 months in case series (Mayeaux 2019) and 14% with phenol against 41% without in the one trial with equal surgery in both arms (Eekhof 2012, 117 people). Surgery better than non-surgical care for recurrence (Eekhof 2012). Phenol slightly raises the risk of infection afterwards (Heidelbaugh 2009).',
      'Mild-case path: now a simple-care treatment path (podiatrist lifts the edge with cotton, floss or a gutter splint; soaks; roomy shoes), not left alone (Mayeaux 2019, Heidelbaugh 2009). It states that simple care is only for people without diabetes, poor circulation or numb feet, who should have every ingrown nail checked (MedlinePlus; service pages). Confirm this exclusion and the practice’s usual mild-case care.',
      'Pre-procedure check of pulses and blood flow when in doubt, matching the ingrown toenail removal page; numbing injections sting briefly (service page FAQ).',
      'Pregnancy: the first visit asks whether you are or may be pregnant, because phenol exposure is contraindicated in pregnancy (Mayeaux 2019; its table also says not to use phenol if a member of the medical team is pregnant). The page says the ingrown edge can be removed without phenol. Confirm the practice’s alternative in pregnancy (nail edge removal alone, or deferring treatment of the root until after pregnancy) and its staff policy. Neither ingrown toenail service page mentions pregnancy.',
      'Aftercare: rest and elevate for 12 to 24 hours; first dressing change at 24 to 48 hours; soaks several times a day for 1 to 3 weeks; open-toe or wide shoes; normal activities after a few days (Mayeaux 2019). Confirm against the practice’s written instructions.',
      'Expected clear drainage for 2 to 3 weeks; drainage beyond that, or slow healing, needs review, because oozing up to 5 to 6 weeks follows excessive phenolization of the surrounding skin and a toe healing poorly several weeks later may need debridement, antibiotics or an X-ray (Mayeaux 2019).',
      'Warning signs in three tiers matching both ingrown nail service pages: emergency care for red streaks or fever or chills with a sore toe, 911 or an emergency room for a toe that turns cold, pale, blue or black (MedlinePlus); same day for redness spreading past the nail, pus, a bad smell or worsening pain, and at the first sign with diabetes, poor circulation or numb feet; routine for expected clear weeping.',
      'No routine antibiotics (Mayeaux 2019, Eekhof 2012).',
      'Mild case settling with simple care within 2 to 12 weeks (Mayeaux 2019), shown as a separate treatment path.',
    ],
  },
} satisfies Journey;
