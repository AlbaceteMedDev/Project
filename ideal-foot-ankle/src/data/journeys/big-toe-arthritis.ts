import type { Journey } from './types';

/**
 * Big toe arthritis (hallux rigidus), moderate grade, followed over years. Two paths share
 * the same time points: left alone, and the shoe, insole and activity plan followed. Bone
 * spurs and cartilage wear are drawn the same on both paths at the later time point,
 * because shoes, insoles, laser and tape ease symptoms and do not change bone.
 * No operation is named: the practice pages do not list one for this joint.
 */
export default {
  id: 'big-toe-arthritis',
  title: 'Big toe arthritis (stiff big toe): what can change over time, and what care changes',
  services: ['stiff-big-toe-joint', 'arthritis', 'custom-orthotics', 'digital-x-ray', 'laser-therapy', 'kinesiology-taping'],

  problemArea: {
    zone: 'big-toe-joint',
    structures: [
      'first metatarsophalangeal (MTP) joint, the joint at the base of the big toe',
      'joint cartilage on the head of the first metatarsal and the base of the big toe bone',
      'bone spurs (osteophytes) on the top of the joint',
      'joint capsule',
    ],
    description:
      'Hallux rigidus is arthritis of the joint at the base of the big toe. The smooth cartilage in the joint wears thin, and the body lays down extra bone, called bone spurs or osteophytes, around its edges. A spur on top of the joint forms a hard bump and blocks the toe from bending up. You feel it most when you push off to walk, squat or climb.',
  },

  plan: {
    title: 'A typical plan for a stiff, arthritic big toe joint',
    intro:
      'Care aims to ease pain and keep you walking comfortably. Shoes and insoles that stop the toe bending as far take strain off the joint. These steps do not remove bone spurs or grow new cartilage, so the X-ray does not change because of them. You judge the plan by how walking feels.',
    tasks: [
      {
        id: 'b-xray',
        who: 'podiatrist',
        what: 'Measure how far your big toe bends upward, feel for bone spurs, and take standing X-rays of the foot from the top (AP), at an angle (oblique) and from the side (lateral).',
        when: 'At your first visit, and again if your symptoms change.',
        why: 'The top view shows how much joint space is left. The side view shows spurs on top of the joint. Together they show how far the arthritis has gone.',
        sourceIds: ['anderson2023', 'ho2017'],
      },
      {
        id: 'b-shoes',
        who: 'you',
        what: 'Wear shoes with a stiff sole, or a rocker sole, and a high, wide toe box. A rocker sole is curved from heel to toe so your foot rolls forward without bending the big toe as far.',
        when: 'Every day, most of all for walking and standing.',
        why: 'A stiff or rocker sole cuts down how much the joint has to bend, and a roomy toe box keeps pressure off the bump on top. In a trial, rocker-sole shoes lowered pressure under the joint.',
        sourceIds: ['anderson2023', 'ho2017', 'menz2016bio'],
      },
      {
        id: 'b-orthotic',
        who: 'together',
        what: 'Your podiatrist may fit an orthotic (a shoe insert) with a Morton’s extension. That is a firm section of the insert that runs under the big toe and limits how far it bends. You wear it in your everyday shoes.',
        when: 'From the fitting visit onward. Give it a fair trial, then review it with your podiatrist.',
        why: 'Stiffening the insert under the big toe reduces motion at the sore joint, and inserts lowered pressure under the joint in a trial. In trials that compared shaped inserts with plain, look-alike inserts, people improved about as much with both, so how it feels to you is the test.',
        sourceIds: ['anderson2023', 'ho2017', 'menz2016bio', 'paterson2022', 'munteanu2024'],
      },
      {
        id: 'b-activity',
        who: 'you',
        what: 'Ease back on things that bend the big toe far upward: deep squats, kneeling with your toes bent back, high heels, and running or walking up steep slopes.',
        when: 'Day to day, and more strictly during a flare.',
        why: 'Bending the toe upward squeezes the worn joint and the spur on top, which is what hurts.',
        sourceIds: ['anderson2023', 'ho2017'],
      },
      {
        id: 'b-laser',
        who: 'together',
        what: 'If you and your podiatrist decide to try it, have a course of Class IV laser therapy sessions on the joint. This is optional.',
        when: 'As scheduled by your podiatrist, usually alongside the shoe and insert changes.',
        why: 'Some people try it for pain. A 2024 review of trials for big toe arthritis found no trials of laser, so whether it helps this joint is not known. It does not change the joint on X-ray.',
        sourceIds: ['munteanu2024'],
      },
      {
        id: 'b-tape',
        who: 'podiatrist',
        what: 'If you want to try it, your podiatrist tapes the big toe to limit how far it bends, and shows you how to do it at home. This is optional.',
        when: 'For days with a lot of walking or sport.',
        why: 'Tape can support the joint while it is on. The same 2024 review found no trials of taping for big toe arthritis.',
        sourceIds: ['munteanu2024'],
      },
      {
        id: 'b-review',
        who: 'together',
        what: 'Review how walking, work and sport feel, and whether the shoes and insert are comfortable to wear. If pain still limits daily life, your podiatrist explains other options, including whether surgery on the joint is worth considering for you.',
        when: 'At about 12 weeks, then at follow-up visits or sooner if things get worse.',
        why: 'Trials judged these steps at about 12 weeks. About half of people with a painful stiff big toe do well without surgery.',
        sourceIds: ['menz2016rct', 'munteanu2024', 'anderson2023'],
      },
      {
        id: 'b-warning',
        who: 'you',
        what: 'Get help the same day if the big toe joint suddenly becomes very painful, hot, red and swollen. Seek urgent care if that comes with a high temperature, or you feel hot, cold or shivery.',
        when: 'Any time.',
        why: 'A sudden hot, swollen joint can be gout, or an infection inside the joint that needs prompt treatment. Wear-and-tear arthritis does not usually flare this way.',
        sourceIds: ['nhsGout'],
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
        'Big toe arthritis usually changes slowly, over years. On X-ray, the joint space often narrows further. Pain often stays about the same, and many people never need an operation. For a few, the joint becomes very stiff and pain gets worse.',
      stages: [
        {
          id: 'w0',
          label: 'First visit',
          at: { value: 0, unit: 'week' },
          title: 'A stiff big toe joint with a bump on top',
          seeing:
            'The side X-ray shows a spur of bone on top of the first metatarsal head and a smaller one on the base of the big toe bone. The top view shows the joint space, the gap the cartilage fills, narrower than normal, with denser bone under the cartilage and a flattened, widened metatarsal head. The big toe bends up about 25 degrees.',
          means:
            'This is hallux rigidus of moderate grade (grade 2 of 4 on the Coughlin–Shurnas scale, where the toe bends up 10 to 30 degrees). It is common: in a UK survey of adults aged 50 or older, about 8 in 100 had a painful big toe joint with arthritis seen on X-ray.',
          feels: 'The joint aches when you push off to walk, and the bump on top rubs in shoes.',
          likelihood: 'typical',
          measures: [
            {
              id: 'dorsiflexion',
              label: 'Upward bend of the big toe (dorsiflexion)',
              value: 25,
              unit: 'deg',
              range: [10, 30],
              sourceIds: ['anderson2023'],
            },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'lateral weight-bearing foot',
              findings: [
                'dorsal osteophyte on the first metatarsal head, involving less than a quarter of the dorsal joint surface',
                'small dorsal osteophyte on the base of the proximal phalanx',
                'first MTP joint in neutral standing position',
              ],
            },
            {
              modality: 'xray',
              view: 'AP (DP) weight-bearing foot',
              findings: [
                'mild to moderate first MTP joint-space narrowing',
                'subchondral sclerosis',
                'flattened, widened first metatarsal head with small lateral osteophyte',
                'no hallux valgus',
              ],
            },
            { modality: 'xray', view: 'oblique foot', findings: ['dorsal osteophyte seen in profile', 'sesamoids normal'] },
            { modality: 'surface', view: 'dorsal forefoot', findings: ['firm bump over the top of the big toe joint', 'mild swelling'] },
          ],
          anatomy: [
            { structure: 'first MTP joint cartilage', change: 'thinned' },
            { structure: 'first metatarsal head', change: 'dorsal osteophyte; flattened and widened' },
            { structure: 'base of the proximal phalanx', change: 'small dorsal osteophyte' },
            { structure: 'first MTP joint motion', change: 'upward bend limited' },
          ],
          sourceIds: ['anderson2023', 'roddy2015'],
        },
        {
          id: 'w12',
          label: 'Week 12',
          at: { value: 12, unit: 'week' },
          title: 'Much the same after 12 weeks',
          seeing: 'The X-ray is drawn the same as at the first visit. The spur and the joint space have not changed.',
          means:
            'Changes in the joint, when they happen, show up over years, not weeks. What usually hurts is bending the toe far upward, as when you push off, squat or wear a heel.',
          likelihood: 'typical',
          measures: [
            {
              id: 'dorsiflexion',
              label: 'Upward bend of the big toe (dorsiflexion)',
              value: 25,
              unit: 'deg',
              range: [10, 30],
              sourceIds: ['anderson2023'],
            },
          ],
          imaging: [
            { modality: 'xray', view: 'lateral weight-bearing foot', findings: ['unchanged dorsal osteophytes'] },
            { modality: 'xray', view: 'AP (DP) weight-bearing foot', findings: ['unchanged joint-space narrowing'] },
          ],
          anatomy: [{ structure: 'first MTP joint', change: 'unchanged' }],
          sourceIds: ['smith2000', 'anderson2023'],
        },
        {
          id: 'y14',
          label: 'About 14 years later',
          at: { value: 14, unit: 'year' },
          title: 'Joint space often narrower, pain often about the same',
          seeing:
            'The X-ray shows a narrower joint space than at the first visit, and the spur on top is a little larger. The toe still bends up, but less. The bend shown, about 20 degrees, is an example; the long-term study did not report it.',
          means:
            'A study followed 24 feet with this condition for 12 to 19 years (about 14 on average) without surgery. X-rays showed cartilage loss in 16 of the 24 feet, and the loss was large in 8. Yet pain stayed about the same in 22 of the 24 feet, and for 18 of them the people said they would still choose not to have surgery. Most wore shoes with a roomy toe box.',
          feels: 'Much like before for most people: stiffness and an ache when pushing off.',
          likelihood: 'typical',
          measures: [
            {
              id: 'dorsiflexion',
              label: 'Upward bend of the big toe (dorsiflexion)',
              value: 20,
              unit: 'deg',
              range: [10, 30],
              sourceIds: ['anderson2023', 'ho2017'],
            },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'lateral weight-bearing foot',
              findings: ['dorsal osteophytes slightly larger, still under a quarter of the dorsal joint surface', 'osteophytes on both sides of the joint'],
            },
            {
              modality: 'xray',
              view: 'AP (DP) weight-bearing foot',
              findings: ['moderate first MTP joint-space narrowing, more than at the first visit', 'subchondral sclerosis', 'flattened metatarsal head'],
            },
          ],
          anatomy: [
            { structure: 'first MTP joint cartilage', change: 'thinner than at the first visit' },
            { structure: 'dorsal osteophytes', change: 'slightly larger' },
            { structure: 'first MTP joint motion', change: 'upward bend a little smaller' },
          ],
          sourceIds: ['smith2000', 'anderson2023', 'ho2017'],
        },
        {
          id: 'later',
          label: 'For a few people',
          at: null,
          title: 'The joint becomes very stiff and pain gets worse',
          seeing:
            'The X-ray shows the joint space mostly gone, larger spurs covering more of the top of the joint, and small cysts in the bone. The toe barely bends up.',
          means:
            'In the long-term study, pain got worse in 1 of the 24 feet. In this advanced grade the toe bends up 10 degrees or less. If pain limits daily life, your podiatrist explains other options, including whether surgery on the joint is worth considering.',
          feels: 'Walking hurts more than before.',
          likelihood: 'uncommon',
          measures: [
            {
              id: 'dorsiflexion',
              label: 'Upward bend of the big toe (dorsiflexion)',
              value: 8,
              unit: 'deg',
              range: [0, 10],
              sourceIds: ['anderson2023'],
            },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'lateral weight-bearing foot',
              findings: ['large dorsal osteophytes involving more than a quarter of the dorsal joint surface'],
            },
            {
              modality: 'xray',
              view: 'AP (DP) weight-bearing foot',
              findings: ['severe joint-space narrowing', 'periarticular subchondral cysts', 'sesamoid irregularity'],
            },
          ],
          anatomy: [
            { structure: 'first MTP joint cartilage', change: 'mostly worn away' },
            { structure: 'dorsal osteophytes', change: 'large' },
            { structure: 'first MTP joint motion', change: 'almost none upward' },
          ],
          sourceIds: ['smith2000', 'anderson2023'],
        },
      ],
    },
    {
      id: 'plan-followed',
      label: 'Plan followed: shoes, insert and activity changes',
      kind: 'treatment',
      adherence: 'full',
      services: ['stiff-big-toe-joint', 'custom-orthotics', 'digital-x-ray', 'laser-therapy', 'kinesiology-taping'],
      summary:
        'You wear stiff or rocker-soled shoes and an insert that limits how far the toe bends, and you ease back on movements that bend it. Walking is often easier. The bone spurs stay, and the joint can still wear over the years, because these steps protect the joint from bending rather than change its structure.',
      stages: [
        {
          id: 'w0',
          label: 'First visit',
          at: { value: 0, unit: 'week' },
          title: 'Exam, X-rays and a plan',
          seeing:
            'The same stiff big toe joint: a spur on top, a narrowed joint space, and an upward bend of about 25 degrees.',
          means:
            'Your podiatrist grades the arthritis from the exam and X-rays, then sets a plan to cut down how much the joint has to bend.',
          tasks: ['b-xray', 'b-shoes', 'b-orthotic', 'b-activity', 'b-laser', 'b-tape', 'b-warning'],
          measures: [
            {
              id: 'dorsiflexion',
              label: 'Upward bend of the big toe (dorsiflexion)',
              value: 25,
              unit: 'deg',
              range: [10, 30],
              sourceIds: ['anderson2023'],
            },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'lateral weight-bearing foot',
              findings: ['dorsal osteophyte on the first metatarsal head', 'small dorsal osteophyte on the base of the proximal phalanx'],
            },
            {
              modality: 'xray',
              view: 'AP (DP) weight-bearing foot',
              findings: ['mild to moderate first MTP joint-space narrowing', 'subchondral sclerosis', 'flattened, widened first metatarsal head'],
            },
            { modality: 'xray', view: 'oblique foot', findings: ['dorsal osteophyte seen in profile'] },
          ],
          anatomy: [
            { structure: 'first MTP joint cartilage', change: 'thinned' },
            { structure: 'first metatarsal head', change: 'dorsal osteophyte' },
          ],
          sourceIds: ['anderson2023'],
        },
        {
          id: 'w12',
          label: 'Week 12',
          at: { value: 12, unit: 'week' },
          title: 'Walking often easier; the joint looks the same',
          seeing:
            'The X-ray is unchanged: the spur and the joint space look the same as at the first visit. A picture of the shoe shows the stiff, curved sole, and the insert shows the firm section under the big toe.',
          means:
            'In a trial of 102 people with this condition, foot pain eased over 12 weeks both with rocker-sole shoes and with shop-made inserts. People wore the rocker shoes for fewer hours, and 39 in 100 reported side effects with them, compared with 16 in 100 with inserts. In separate trials, people who got look-alike plain insoles improved about as much as those with shaped inserts, so part of the improvement may not come from the insert’s shape.',
          feels: 'Push-off often hurts less in the new shoes. Some people find rocker soles awkward at first.',
          tasks: ['b-shoes', 'b-orthotic', 'b-activity', 'b-review'],
          measures: [
            {
              id: 'dorsiflexion',
              label: 'Upward bend of the big toe (dorsiflexion)',
              value: 25,
              unit: 'deg',
              range: [10, 30],
              sourceIds: ['anderson2023'],
            },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'lateral weight-bearing foot',
              findings: ['unchanged dorsal osteophytes', 'caption: shoes, inserts, laser and tape do not change bone'],
            },
            { modality: 'surface', view: 'shoe and insert, side view', findings: ['stiff rocker sole', 'insert with a firm extension under the big toe'] },
          ],
          anatomy: [{ structure: 'first MTP joint', change: 'unchanged structure; bends less during walking because the sole is stiff' }],
          sourceIds: ['menz2016rct', 'paterson2022', 'munteanu2024', 'anderson2023'],
        },
        {
          id: 'y14',
          label: 'About 14 years later',
          at: { value: 14, unit: 'year' },
          title: 'The spur stays; many people still manage without surgery',
          seeing:
            'The X-ray is drawn the same as the left-alone picture at this time: a narrower joint space and a slightly larger spur. Shoes and inserts do not remove spurs or stop cartilage wear. The bend of about 20 degrees is an example.',
          means:
            'Bone spurs do not go away on their own or with inserts. What changes with the plan is how the joint is loaded each day. In the long-term study, most people managed for years without surgery, and in one report about half of people with a painful stiff big toe did well without it. If pain limits daily life, your podiatrist explains other options.',
          tasks: ['b-shoes', 'b-orthotic', 'b-activity', 'b-review'],
          measures: [
            {
              id: 'dorsiflexion',
              label: 'Upward bend of the big toe (dorsiflexion)',
              value: 20,
              unit: 'deg',
              range: [10, 30],
              sourceIds: ['anderson2023', 'ho2017'],
            },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'lateral weight-bearing foot',
              findings: ['dorsal osteophytes slightly larger, same as the left-alone picture at this time'],
            },
            {
              modality: 'xray',
              view: 'AP (DP) weight-bearing foot',
              findings: ['moderate joint-space narrowing, same as the left-alone picture at this time'],
            },
          ],
          anatomy: [
            { structure: 'first MTP joint cartilage', change: 'thinner than at the first visit' },
            { structure: 'dorsal osteophytes', change: 'still present; slightly larger' },
          ],
          sourceIds: ['smith2000', 'anderson2023', 'ho2017', 'munteanu2024'],
        },
      ],
    },
  ],

  caveat:
    'This is a typical course drawn from published sources, not a forecast for your toe. Your podiatrist will examine you, grade your joint and set your own plan and timeline.',

  sources: [
    {
      id: 'anderson2023',
      label: 'Anderson MR, Ho BS, Baumhauer JF. Current concepts review: hallux rigidus. Foot & Ankle Orthopaedics, 2023',
      pmid: '37506124',
      doi: '10.1177/24730114231188123',
      supports:
        'Coughlin–Shurnas grades: grade 2 dorsiflexion 10°–30° with dorsal, lateral and possibly medial osteophytes involving less than a quarter of the dorsal joint; grade 3 ≤10° with substantial narrowing, cysts and more than a quarter involved. Hallux rigidus is progressive and radiographic progression is common. 55% success rate with conservative management. High, wide toe box, stiff sole, rocker sole, carbon footplate; a Morton’s extension stiffens the great toe; avoid activities that dorsiflex the joint. Standing AP, oblique and lateral radiographs; AP shows narrowing, sclerosis, flattened and widened metatarsal head; lateral shows dorsal osteophytes on both sides of the joint.',
    },
    {
      id: 'ho2017',
      label: 'Ho B, Baumhauer J. Hallux rigidus. EFORT Open Reviews, 2017',
      pmid: '28607766',
      doi: '10.1302/2058-5241.2.160031',
      supports:
        'Progression of great toe arthritis is associated with pain and loss of motion. Non-surgical care begins with shoe modifications and orthotics designed to limit MTP motion, including stiff-soled shoes, a Morton’s extension, rocker soles and activity modification.',
    },
    {
      id: 'smith2000',
      label: 'Smith RW, Katchis SD, Ayson LC. Outcomes in hallux rigidus patients treated nonoperatively. Foot & Ankle International, 2000',
      pmid: '11103761',
      doi: '10.1177/107110070002101103',
      supports:
        '24 feet followed for an average of 14.4 years (range 12 to 19) without surgery: pain about the same in 22, better in 1, worse in 1; 18 of 24 would still choose not to have surgery; measurable cartilage-space loss on X-ray in 16 of 24, dramatic in 8; the most common self-care was a shoe with an ample toe box.',
    },
    {
      id: 'roddy2015',
      label: 'Roddy E et al. Population prevalence of symptomatic radiographic foot osteoarthritis in older adults. Annals of the Rheumatic Diseases, 2015',
      pmid: '24255544',
      doi: '10.1136/annrheumdis-2013-203804',
      supports: 'Population prevalence of symptomatic radiographic first MTP joint osteoarthritis in UK adults aged 50 or older was 7.8%.',
    },
    {
      id: 'menz2016rct',
      label: 'Menz HB et al. Foot orthoses versus rocker-sole footwear for first MTP joint osteoarthritis: randomized trial. Arthritis Care & Research, 2016',
      pmid: '26638878',
      doi: '10.1002/acr.22750',
      supports:
        '102 people randomized to prefabricated orthoses or rocker-sole shoes; pain improved in both groups at 12 weeks with no significant difference; the footwear group wore them fewer hours and had more adverse events (39% versus 16%).',
    },
    {
      id: 'menz2016bio',
      label: 'Menz HB et al. Biomechanical effects of foot orthoses and rocker-sole footwear in first MTP joint osteoarthritis. Arthritis Care & Research, 2016',
      pmid: '26640157',
      doi: '10.1002/acr.22743',
      supports: 'Both prefabricated orthoses and rocker-sole shoes significantly reduced peak pressure under the first MTP joint compared with usual footwear.',
    },
    {
      id: 'paterson2022',
      label: 'Paterson KL et al. Foot orthoses vs sham insoles for first MTP joint osteoarthritis: randomized controlled trial. Osteoarthritis and Cartilage, 2022',
      pmid: '35272050',
      doi: '10.1016/j.joca.2022.01.014',
      supports: '88 adults; contoured foot orthoses were no more effective than flat sham insoles for walking pain over 12 weeks.',
    },
    {
      id: 'munteanu2024',
      label: 'Munteanu SE et al. Non-surgical interventions for treating osteoarthritis of the big toe joint. Cochrane Database of Systematic Reviews, 2024',
      pmid: '38884172',
      doi: '10.1002/14651858.CD007809.pub3',
      supports:
        'Six trials (547 participants); moderate-certainty evidence of no clinically important benefit of arch-contouring orthoses or shoe-stiffening inserts over sham inserts at 12 weeks; no included trial reported radiographic joint structure; the included trials did not study laser therapy or taping.',
    },
    {
      id: 'nhsGout',
      label: 'NHS: Gout',
      url: 'https://www.nhs.uk/conditions/gout/',
      supports:
        'Gout causes sudden severe pain in a joint, usually the big toe, with hot, swollen, red skin; get urgent help if the pain is getting worse or there is a very high temperature or feeling hot, cold or shivery, which could mean an infection inside the joint.',
    },
  ],

  signoff: {
    status: 'pending',
    checklist: [
      'Case: moderate hallux rigidus (Coughlin–Shurnas grade 2), upward bend 25° drawn within the published 10°–30° range (Anderson 2023).',
      'Left-alone path: X-ray narrowing in 16 of 24 feet over about 14 years, pain about the same in 22 of 24, worse in 1 of 24 (Smith 2000). The 20° and 8° bends are illustrative, not measured.',
      'Plan path: rocker shoes and inserts both eased pain at 12 weeks; rocker shoes had more side effects, 39 versus 16 in 100 (Menz 2016). Shaped inserts were no better than look-alike insoles (Paterson 2022; Cochrane 2024). Confirm this framing of the practice’s custom orthotics.',
      'Bone spurs and cartilage wear are drawn the same on both paths at about 14 years; no source shows shoes, inserts, laser or tape change joint structure.',
      'Laser and taping are shown as optional, with the note that the 2024 review found no trials of either for this joint.',
      'No operation is named; the review task says the podiatrist explains other options, matching the stiff big toe service page.',
      'Warning signs: sudden hot, red, swollen joint, with fever or shivers as urgent (NHS gout page).',
    ],
  },
} satisfies Journey;
