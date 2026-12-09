import type { Journey, Measure } from './types';

/*
 * Case: diabetes with loss of protective sensation and mild claw toes (IWGDF risk 2), with a
 * pre-ulcerative callus under the 2nd metatarsal head. No ulcer at the start.
 * This journey appears on the diabetic foot care page, which carries no wound or infection pictures,
 * so the ulcer stages on the left-alone path use labelled cross-sections only, and no stage shows
 * infection, X-ray or MRI.
 * No numeric callus-thickness measure: no source gives a range for diabetic plantar callus.
 */

const pressure = (value: number, reduced: boolean): Measure => ({
  id: 'peak-pressure',
  label: 'Peak pressure under the callus, % of the first-visit level',
  value,
  unit: 'percent',
  ...(reduced ? { range: [68, 75] as [number, number] } : {}),
  sourceIds: reduced ? ['young-1992', 'pitei-1999'] : ['young-1992', 'murray-1996'],
});

const SURFACE = 'plantar surface view of the forefoot, centred on the 2nd metatarsal head';
const SAGITTAL = 'sagittal section along the 2nd ray, through the callus and the 2nd metatarsal head';
const TRANSVERSE = 'transverse (short-axis) section through the 2nd metatarsal head';

export default {
  id: 'at-risk-diabetic-foot',
  title: 'Diabetes, numb feet and a callus under the ball of the foot',
  services: ['diabetic-foot-care', 'custom-orthotics', 'ingrown-toenail-removal'],
  problemArea: {
    zone: 'ball',
    structures: [
      'plantar skin over the 2nd metatarsal head',
      'sub-metatarsal-head fat pad',
      '2nd metatarsal head',
      '2nd toe',
    ],
    description:
      'A thick callus on the sole under the 2nd metatarsal head, the rounded end of the long bone behind the 2nd toe. Diabetes has dulled feeling in the foot, and a bent 2nd toe has pulled the cushioning fat pad forward, so this spot takes extra pressure with every step. There is no open sore yet.',
  },
  plan: {
    title: 'The foot care plan a podiatrist typically sets',
    intro:
      'This is the plan a podiatrist typically sets for someone with numb feet, bent toes and a callus, following international guidelines. It is not advice for you. Your own plan depends on what your foot exam finds.',
    tasks: [
      {
        id: 'foot-exam',
        who: 'podiatrist',
        what: 'Your podiatrist examines both feet: feeling with a thin nylon thread (a 10 g monofilament) and a tuning fork, the pulses, the skin, the nails, the shape of the foot and your shoes. The findings set your risk level.',
        when: 'At the first visit, then every 3 to 6 months at this risk level',
        why: 'Loss of feeling plus a foot deformity such as bent toes raises the risk of an ulcer, and regular checks catch warning signs early.',
        sourceIds: ['iwgdf-practical', 'iwgdf-prevention'],
      },
      {
        id: 'callus-care',
        who: 'podiatrist',
        what: 'Your podiatrist pares down the callus with a sterile blade and checks the skin under it for bleeding or a hidden sore.',
        when: 'At each visit; how often depends on how fast the callus comes back',
        why: 'Callus acts like a stone in the shoe and raises the pressure on the skin under it. Removing it lowers that pressure.',
        sourceIds: ['young-1992', 'pitei-1999', 'iwgdf-prevention'],
      },
      {
        id: 'nail-care',
        who: 'podiatrist',
        what: 'Your podiatrist trims thick or hard-to-reach nails and treats fungal infection or an ingrown nail. An ingrown nail that keeps coming back may be treated with ingrown toenail removal once your circulation has been checked.',
        when: 'At routine visits, or sooner if a nail digs in',
        why: 'An ingrown or thick nail can break the skin of a numb toe without you feeling it.',
        sourceIds: ['iwgdf-prevention', 'iwgdf-practical'],
      },
      {
        id: 'footwear-orthotics',
        who: 'together',
        what: 'Wear extra-depth shoes with custom orthotics that spread the load away from the callus. Feel inside each shoe before you put it on. Do not walk barefoot, in socks only or in thin slippers, at home or outside.',
        when: 'Every time you stand or walk',
        why: 'With a foot shape that raises pressure, the right shoes and insoles take load off the spot at risk. They help only while you wear them.',
        sourceIds: ['iwgdf-prevention', 'iwgdf-practical'],
      },
      {
        id: 'daily-check',
        who: 'you',
        what: 'Look at both feet, including the soles and between the toes. Use a mirror, or ask someone to help if you cannot see your soles.',
        when: 'Every day',
        why: 'Numb feet do not send pain, so looking is how you find a problem early.',
        sourceIds: ['iwgdf-prevention', 'iwgdf-practical'],
      },
      {
        id: 'self-care',
        who: 'you',
        what: 'Wash your feet in water below 37 °C (99 °F) and dry well between the toes. Use moisturiser on dry skin but not between the toes. Do not use corn plasters or liquids to remove callus. Cut nails straight across, or have them cut at your visits.',
        when: 'Every day',
        why: 'Hot water can burn a numb foot, and chemical callus removers can burn the skin and open a wound.',
        sourceIds: ['iwgdf-practical'],
      },
      {
        id: 'temperature',
        who: 'you',
        what: 'If your podiatrist suggests it, check the skin temperature of the same spots on both feet with an infrared thermometer. If one spot is more than 2.2 °C (4 °F) warmer than the other foot two days in a row, walk less and call your podiatrist.',
        when: 'Once a day, if advised',
        why: 'A warm spot can be the first sign of inflammation under the skin, before anything shows.',
        sourceIds: ['iwgdf-prevention'],
      },
      {
        id: 'when-to-call',
        who: 'you',
        what: 'Call your podiatrist the same day if you see blood or a dark spot under the callus, a blister, a crack, a cut, any open skin, or new redness, warmth or swelling.',
        when: 'As soon as you notice it',
        why: 'These are pre-ulcer signs. Treating them early can stop an ulcer from forming.',
        sourceIds: ['iwgdf-prevention', 'iwgdf-practical'],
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
        'What can happen when a callus on a numb foot is not cared for. Not everyone with a callus gets an ulcer, but the callus raises the chance, and each step on this path is shown with how likely it is.',
      stages: [
        {
          id: 'm0',
          label: 'Month 0',
          at: { value: 0, unit: 'month' },
          title: 'A callus forms where the bone presses',
          seeing:
            'A patch of thick, yellow-white callus sits on the ball of the foot under the 2nd toe. The skin around it is intact. The cross-section shows the thick outer layer of the callus over the 2nd metatarsal head, and a thin fat pad under the bone that has slid forward toward the toe.',
          means:
            'Callus is the skin building up where pressure is high. With neuropathy (nerve damage that dulls feeling), you do not feel that pressure. A bent 2nd toe pulls the fat pad forward, leaving the bone with less cushion; in one study, people with these bent toes had about 70% higher peak pressure under the ball of the foot.',
          feels: 'Nothing, or a feeling like a pebble in the shoe. Many people feel no pain at all.',
          likelihood: 'typical',
          measures: [pressure(100, false)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Hyperkeratotic callus plaque centred on the 2nd metatarsal head, yellow-white, desaturated',
                'Intact skin, no haemorrhage, no fissures',
                'Mild claw posture of the 2nd toe visible at the edge of the view',
              ],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: [
                'Thickened stratum corneum (callus) over the 2nd metatarsal head',
                'Sub-metatarsal-head fat pad thinned to about 2.5 mm and displaced distally under the base of the proximal phalanx',
                '2nd MTP joint extended, PIP joint flexed (claw toe)',
                'Dermis, plantar plate, flexor tendons and metatarsal head normal',
              ],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: [
                'Callus centred under the 2nd metatarsal head',
                'Thin fat pad between the skin and the plantar plate',
                'Flexor tendons of the 2nd toe in a normal sheath',
              ],
            },
          ],
          anatomy: [
            { structure: 'plantar skin over the 2nd metatarsal head', change: 'callus (hyperkeratosis)' },
            { structure: 'sub-metatarsal-head fat pad', change: 'thinned (about 2.5 mm against about 6.0 mm in neuropathic feet without toe deformity) and displaced distally' },
            { structure: '2nd toe', change: 'claw posture' },
          ],
          sourceIds: ['iwgdf-practical', 'bus-2004', 'bus-2005', 'murray-1996'],
        },
        {
          id: 'm1',
          label: 'Month 1',
          at: { value: 1, unit: 'month' },
          title: 'The callus gets thicker',
          seeing:
            'The callus is thicker and covers a wider area. The cross-section shows more layers of hard skin pressing down over the bone.',
          means:
            'Callus raises the pressure on the skin under it. In one study, removing callus lowered the peak pressure under it by about a quarter, which shows how much it adds. Left alone, it keeps building.',
          likelihood: 'typical',
          measures: [pressure(100, false)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Larger, thicker callus plaque over the 2nd metatarsal head', 'Intact skin, no haemorrhage'],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: ['Thicker callus layer than at month 0', 'Thin, displaced fat pad unchanged'],
            },
          ],
          anatomy: [{ structure: 'plantar skin over the 2nd metatarsal head', change: 'thicker callus' }],
          sourceIds: ['young-1992', 'pitei-1999', 'iwgdf-practical'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'Blood shows under the callus',
          seeing:
            'Dark red-brown specks show through the callus. The cross-section shows a small pocket of blood under the hard skin, above the fat pad.',
          means:
            'Bleeding under a callus is a pre-ulcer sign: the tissue beneath it is being crushed. Guidelines treat it as a strong warning that an ulcer may follow, and it needs a podiatrist soon.',
          feels: 'Usually no pain. You may see a brown or red stain on your sock.',
          likelihood: 'possible',
          measures: [pressure(100, false)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Thick callus plaque with dark red-brown speckled subcallus haemorrhage',
                'No open wound visible from the surface',
              ],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: [
                'Small haematoma between the callus and the dermis over the 2nd metatarsal head',
                'Dermis compressed beneath it; fat pad thin and displaced',
              ],
            },
          ],
          anatomy: [{ structure: 'plantar skin over the 2nd metatarsal head', change: 'callus with subcallus haemorrhage' }],
          sourceIds: ['iwgdf-practical', 'iwgdf-prevention'],
        },
        {
          id: 'm6',
          label: 'Month 6',
          at: { value: 6, unit: 'month' },
          title: 'An ulcer opens under the callus',
          seeing:
            'The cross-section shows a break through the full thickness of the skin under the callus: a shallow open sore over the 2nd metatarsal head. From the outside the callus may still look closed.',
          means:
            'An ulcer is an open sore. In one study, an ulcer was 11 times more likely to form under a callus than elsewhere on the foot. In another, about 1 in 5 people with numb feet and a foot deformity had an ulcer within 3 years. Not everyone with a callus gets an ulcer, but a callus left alone raises the chance.',
          likelihood: 'possible',
          measures: [pressure(100, false)],
          imaging: [
            {
              modality: 'section',
              view: SAGITTAL,
              findings: [
                'Full-thickness skin break under the callus roof, shallow, base in the superficial fat pad',
                'Old haematoma at the ulcer margins',
                'Labelled cross-section only: no surface wound picture on this page',
              ],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: ['Shallow skin break centred under the 2nd metatarsal head', 'Plantar plate and flexor tendons intact'],
            },
          ],
          anatomy: [
            { structure: 'plantar skin over the 2nd metatarsal head', change: 'shallow ulcer under the callus' },
            { structure: 'sub-metatarsal-head fat pad', change: 'thin, displaced; ulcer base in its upper layer' },
          ],
          sourceIds: ['murray-1996', 'peters-2001', 'iwgdf-practical'],
        },
        {
          id: 'y1',
          label: 'Year 1',
          at: { value: 1, unit: 'year' },
          title: 'The ulcer needs wound care',
          seeing:
            'The cross-section shows the sore deeper into the thin fat pad, with a rim of callus around its edge.',
          means:
            'Walking on a numb foot keeps an ulcer from healing, and an open ulcer can become infected. At this point the ulcer needs prompt treatment: taking pressure off it, clearing callus and dead tissue, and checking for infection and blood flow.',
          likelihood: 'possible',
          measures: [pressure(100, false)],
          imaging: [
            {
              modality: 'section',
              view: SAGITTAL,
              findings: [
                'Ulcer deeper within the thin fat pad, callus rim at the edge',
                'Plantar plate and metatarsal head intact',
                'Labelled cross-section only: no surface wound or infection picture on this page',
              ],
            },
          ],
          anatomy: [{ structure: 'plantar skin and fat pad over the 2nd metatarsal head', change: 'deeper ulcer with callus rim' }],
          sourceIds: ['iwgdf-practical'],
        },
      ],
    },
    {
      id: 'plan-followed',
      label: 'Plan followed',
      kind: 'treatment',
      adherence: 'full',
      services: ['diabetic-foot-care', 'custom-orthotics', 'ingrown-toenail-removal'],
      summary:
        'The same foot, with regular foot checks, callus and nail care, shoes and custom orthotics that spread the load, and a look at both feet every day. The plan lowers the chance of an ulcer; it does not remove it.',
      stages: [
        {
          id: 'm0',
          label: 'First visit',
          at: { value: 0, unit: 'month' },
          title: 'A full foot check, and the callus is pared down',
          seeing:
            'The same callus as found, with the area to be pared marked. The skin under it is intact, with no bleeding.',
          means:
            'Loss of feeling plus a foot deformity such as bent toes puts you in a moderate-risk group, which guidelines check every 3 to 6 months. At this visit your podiatrist examines your feet, pares the callus and shows you how to check your feet.',
          tasks: ['foot-exam', 'callus-care', 'nail-care', 'daily-check', 'self-care', 'when-to-call'],
          measures: [pressure(100, false)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Callus plaque over the 2nd metatarsal head with a dashed line marking the area to be pared',
                'Intact skin, no haemorrhage',
              ],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: ['Callus over the 2nd metatarsal head', 'Thin, distally displaced fat pad', 'Claw posture of the 2nd toe'],
            },
          ],
          anatomy: [
            { structure: 'plantar skin over the 2nd metatarsal head', change: 'callus, about to be pared' },
            { structure: 'sub-metatarsal-head fat pad', change: 'thinned and displaced distally' },
          ],
          sourceIds: ['iwgdf-practical', 'iwgdf-prevention'],
        },
        {
          id: 'm1',
          label: 'Month 1',
          at: { value: 1, unit: 'month' },
          title: 'Less callus, lower pressure',
          seeing: 'The callus is thin and flat. There is no bleeding under the skin.',
          means:
            'In studies, removing callus lowered the peak pressure under it by about 25% to 32%. Callus grows back, so it is pared again at each visit; in one study people were seen every 3 to 4 weeks or every 6 to 8 weeks.',
          tasks: ['callus-care', 'daily-check', 'self-care', 'when-to-call'],
          measures: [pressure(74, true)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Thin, flat callus over the 2nd metatarsal head', 'Intact skin'],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: ['Thin callus layer', 'Fat pad and toe posture unchanged'],
            },
          ],
          anatomy: [{ structure: 'plantar skin over the 2nd metatarsal head', change: 'thin callus after paring' }],
          sourceIds: ['young-1992', 'pitei-1999'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'Roomier shoes and custom orthotics',
          seeing:
            'The foot now sits in an extra-depth shoe on a custom orthotic shaped to spread the load away from the 2nd metatarsal head. The callus is small.',
          means:
            'With a foot shape that raises pressure, guidelines suggest extra-depth shoes, custom insoles or toe orthoses. Orthotics spread pressure across the sole. They help only while you wear them, so wear them at home too.',
          tasks: ['footwear-orthotics', 'callus-care', 'daily-check', 'temperature', 'when-to-call'],
          measures: [pressure(74, true)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Small, thin callus', 'Intact skin'],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: [
                'Custom orthotic under the forefoot with a relief zone beneath the 2nd metatarsal head',
                'Thin callus; fat pad and toe posture unchanged',
              ],
            },
          ],
          anatomy: [
            { structure: 'plantar skin over the 2nd metatarsal head', change: 'small, thin callus' },
            { structure: 'forefoot load', change: 'spread by the orthotic away from the 2nd metatarsal head' },
          ],
          sourceIds: ['iwgdf-prevention', 'iwgdf-practical'],
        },
        {
          id: 'm6',
          label: 'Month 6',
          at: { value: 6, unit: 'month' },
          title: 'Routine check: skin intact',
          seeing: 'A thin callus, no bleeding, no break in the skin. The fat pad and the bent toe look the same as before.',
          means:
            'Care does not change the thin fat pad or the bent toe, so the pressure point stays. What changes is that the callus is kept thin and warning signs are caught early. Checks go on every 3 to 6 months.',
          tasks: ['foot-exam', 'callus-care', 'nail-care', 'footwear-orthotics', 'daily-check', 'when-to-call'],
          measures: [pressure(74, true)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Thin callus', 'Intact skin, no haemorrhage, no fissures'],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: ['Thin callus over the 2nd metatarsal head', 'Fat pad and toe posture unchanged'],
            },
          ],
          anatomy: [{ structure: 'plantar skin over the 2nd metatarsal head', change: 'thin callus, skin intact' }],
          sourceIds: ['iwgdf-practical', 'iwgdf-prevention'],
        },
        {
          id: 'y1',
          label: 'Year 1',
          at: { value: 1, unit: 'year' },
          title: 'A year on, no ulcer',
          seeing: 'Intact skin over the 2nd metatarsal head, with a thin, even layer of callus.',
          means:
            'No ulcer has formed. The plan lowers the chance of an ulcer but cannot remove it: you are still at risk, so the checks, the footwear and the daily look at your feet go on. If an ulcer does form, it should be checked straight away.',
          tasks: ['foot-exam', 'callus-care', 'nail-care', 'footwear-orthotics', 'daily-check', 'self-care', 'when-to-call'],
          measures: [pressure(74, true)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Thin, even callus', 'Intact skin'],
            },
            {
              modality: 'section',
              view: SAGITTAL,
              findings: ['Thin callus, intact dermis', 'Fat pad and toe posture unchanged'],
            },
          ],
          anatomy: [{ structure: 'plantar skin over the 2nd metatarsal head', change: 'skin intact, thin callus' }],
          sourceIds: ['iwgdf-practical', 'iwgdf-prevention'],
        },
      ],
    },
  ],
  caveat:
    'This is a typical case built from published studies and guidelines, not a prediction for you. The pictures are illustrations, not images of a real patient. Your podiatrist will set your own plan and timeline.',
  sources: [
    {
      id: 'iwgdf-practical',
      label: 'IWGDF practical guidelines on diabetes-related foot disease, 2023 update (Schaper et al.)',
      pmid: '37243927',
      doi: '10.1002/dmrr.3657',
      url: 'https://iwgdfguidelines.org/wp-content/uploads/2023/07/IWGDF-2023-01-Practical-Guidelines.pdf',
      supports:
        'Pathway from neuropathy and pressure to callus, subcutaneous haemorrhage and ulcer; continued walking impairs healing; risk 2 (loss of protective sensation plus deformity) screened every 3-6 months; 10 g monofilament and 128 Hz tuning fork; treat callus, ingrown nails and fungal infection; self-care items: daily inspection, no barefoot walking, check inside shoes, water below 37 °C, no chemical callus removers, emollients not between toes, cut nails straight across.',
    },
    {
      id: 'iwgdf-prevention',
      label: 'IWGDF guideline on the prevention of foot ulcers, 2023 update (Bus et al.)',
      pmid: '37302121',
      doi: '10.1002/dmrr.3651',
      url: 'https://iwgdfguidelines.org/wp-content/uploads/2023/07/IWGDF-2023-02-Prevention-Guideline.pdf',
      supports:
        'Daily foot inspection and rapid contact for pre-ulcerative lesions; daily temperature monitoring at risk 2-3 with a 2.2 °C (4.0 °F) threshold on two consecutive days; extra-depth shoes, custom insoles or toe orthoses at risk 2-3 with deformity or pre-ulcerative lesion; treat callus, ingrown nails and fungal infection; pre-ulcerative haemorrhage is a strong predictor of ulceration; integrated foot care every 3-6 months at moderate risk.',
    },
    {
      id: 'murray-1996',
      label: 'Murray et al. Callus, high pressures and neuropathy in foot ulceration. Diabetic Medicine 1996',
      pmid: '8946157',
      doi: '10.1002/(SICI)1096-9136(199611)13:11<979::AID-DIA267>3.0.CO;2-A',
      supports: 'Relative risk 11.0 for an ulcer developing under an area of callus in neuropathic feet.',
    },
    {
      id: 'young-1992',
      label: 'Young et al. Callus removal and plantar pressures in diabetes. Diabetic Medicine 1992',
      pmid: '1551311',
      doi: '10.1111/j.1464-5491.1992.tb01714.x',
      supports: 'Removing forefoot callus lowered peak plantar pressure by 26%; callus may act as a foreign body raising pressure.',
    },
    {
      id: 'pitei-1999',
      label: 'Pitei et al. The effect of regular callus removal on foot pressures. J Foot Ankle Surg 1999',
      pmid: '10464719',
      doi: '10.1016/s1067-2516(99)80066-0',
      supports:
        'Callus removal lowered in-shoe peak pressure by 24.8% to 32.1% across groups treated every 3-4 weeks, every 6-8 weeks, or for the first time.',
    },
    {
      id: 'bus-2004',
      label: 'Bus et al. Plantar fat-pad displacement with toe deformity, MRI study. Diabetes Care 2004',
      pmid: '15451903',
      doi: '10.2337/diacare.27.10.2376',
      supports:
        'In neuropathic feet with claw or hammer toes, sub-metatarsal-head fat pads were 2.5 mm thick against 6.0 mm without deformity, displaced distally.',
    },
    {
      id: 'bus-2005',
      label: 'Bus et al. Plantar pressures with claw/hammer toe deformity. J Biomech 2005',
      pmid: '16023481',
      doi: '10.1016/j.jbiomech.2004.07.034',
      supports: 'Peak pressure at the metatarsal heads was 626 kPa with toe deformity against 363 kPa without (about 70% higher).',
    },
    {
      id: 'peters-2001',
      label: 'Peters and Lavery. Effectiveness of the IWGDF risk classification. Diabetes Care 2001',
      pmid: '11473084',
      doi: '10.2337/diacare.24.8.1442',
      supports: 'Over 3 years, 18.8% of people with neuropathy and deformity or vascular disease (risk group 2) developed an ulcer.',
    },
  ],
  signoff: {
    status: 'pending',
    checklist: [
      'Risk level: loss of protective sensation plus claw toes is IWGDF risk 2, screened every 3 to 6 months (IWGDF 2023 practical guidelines, Table 1; prevention recommendation 14).',
      'Callus raises risk: relative risk 11.0 for an ulcer under callus (Murray 1996); 18.8% ulceration over 3 years in risk group 2 (Peters and Lavery 2001).',
      'Callus removal lowers peak pressure by 26% (Young 1992) and 24.8% to 32.1% (Pitei 1999); the chart shows 74% of the first-visit level after paring, inside the range 68 to 75.',
      'Fat pad 2.5 mm with toe deformity against 6.0 mm without (Bus 2004); about 70% higher forefoot peak pressure with toe deformity (Bus 2005).',
      'Bleeding under callus described as a pre-ulcer sign and strong predictor (IWGDF prevention 2023, recommendation 9 rationale); the month 3 and month 6 timing on the left-alone path is illustrative, not from a study.',
      'Temperature self-monitoring threshold 2.2 °C (4 °F) on two days in a row, offered as optional (IWGDF prevention 2023, recommendation 7).',
      'Self-care items (water below 37 °C, no chemical callus removers, no barefoot walking) from IWGDF practical guidelines, Appendix 3.',
      'Ingrown toenail removal offered after a circulation check, matching the diabetic foot care and ingrown toenail removal pages.',
      'No callus-thickness measure is shown because no source gives a range for diabetic plantar callus; confirm this is acceptable.',
    ],
  },
} satisfies Journey;
