import type { Journey } from './types';

/**
 * Bunion (hallux valgus). One moderate case, three paths: left alone, the non-surgical plan
 * followed, and minimally invasive surgery followed. Angles are illustrative values inside the
 * published grading ranges. Times on the surgery path count from the day of surgery, and its
 * stage labels say so.
 */
export default {
  id: 'bunion',
  title: 'Bunion: what can change over time, and what care changes',
  services: ['bunions', 'bunion-surgery', 'custom-orthotics', 'kinesiology-taping', 'digital-x-ray'],

  problemArea: {
    zone: 'big-toe-joint',
    structures: [
      'first metatarsal head (the bump, called the medial eminence)',
      'first metatarsophalangeal joint (the big-toe joint)',
      'sesamoid bones under the big-toe joint',
      'proximal phalanx of the big toe',
      'second toe',
    ],
    description:
      'A bunion is a bump on the inner side of the foot at the base of the big toe. The first metatarsal, the long bone behind the big toe, drifts toward the other foot, and the big toe angles toward the second toe. Pain usually sits over the bump, where shoes press.',
  },

  plan: {
    title: 'A typical bunion plan',
    intro:
      'Bunion care usually starts with your shoes. Your podiatrist takes standing X-rays, suggests padding, and fits orthotics if they suit you. These steps ease pressure and pain. They do not move the bones back, and they are not shown to stop a bunion from changing over the years. Surgery is an option when pain keeps limiting your walking or your shoes despite these steps. The surgery tasks apply only if you and your podiatrist choose an operation.',
    tasks: [
      {
        id: 'xray',
        who: 'podiatrist',
        what: 'Take standing X-rays of both feet: a top view (dorsoplantar, or DP), a side view (lateral) and a sesamoid view, which looks at the two small bones under the big-toe joint from the front.',
        when: 'At your first visit, and again if your symptoms change or surgery is planned.',
        why: 'Standing views show the angles under your body weight, which is how a bunion is graded.',
        sourceIds: ['ray2019', 'classif2024'],
      },
      {
        id: 'shoes',
        who: 'you',
        what: 'Wear shoes with a wide, deep toe box and a low heel. Save pointed or tight shoes for short occasions.',
        when: 'Every day.',
        why: 'Less squeezing over the bump means less rubbing and pain.',
        sourceIds: ['ray2019', 'medlineBunions'],
      },
      {
        id: 'padding',
        who: 'you',
        what: 'Put a felt, foam or gel pad over the bump, or a spacer between the first two toes, if your podiatrist suggests one.',
        when: 'Inside your shoes, on days the bump is sore.',
        why: 'Padding spreads pressure away from the bump.',
        sourceIds: ['ray2019', 'medlineBunions', 'flaherty2024'],
      },
      {
        id: 'orthotics',
        who: 'together',
        what: 'Your podiatrist prescribes and fits custom orthotics, which are shoe inserts made from a scan or cast of your feet. You wear them in your everyday shoes.',
        when: 'From the fitting visit onward. Build up wearing time over the first weeks, as instructed.',
        why: 'In a trial, orthotics eased bunion pain for a while: the benefit was clear at 6 months, and the authors called it short-term relief. A separate study, in women with milder bunions, found orthotics did not change the bone angles over 12 months.',
        sourceIds: ['torkki2001', 'reina2013'],
      },
      {
        id: 'taping',
        who: 'podiatrist',
        what: 'Apply kinesiology tape around the big toe and forefoot as a short trial, if you want to try it.',
        when: 'At a visit. During the trial the tape is replaced every few days.',
        why: 'In one small study without a comparison group, taping eased bunion pain for a short time. That study also reported a small change in the toe angle after a month, but it is not known to last. Care without surgery cannot reverse a bunion.',
        sourceIds: ['karabicak2015', 'orthoinfoBunion'],
      },
      {
        id: 'review',
        who: 'together',
        what: 'Review how you are doing. If pain still limits your walking or your choice of shoes, talk through whether surgery makes sense for you.',
        when: 'At follow-up visits, or sooner if things get worse.',
        why: 'Surgery is considered for pain that persists despite shoe changes, not for the look of the foot alone.',
        sourceIds: ['ray2019', 'torkki2001'],
      },
      {
        id: 'warning',
        who: 'you',
        what: 'Call the same day if the bump suddenly turns hot, red and very swollen, or if the skin over it breaks open, especially if you have diabetes, numb feet or poor circulation. Seek emergency care if redness is spreading up the foot, you see red streaks, or you have a fever or chills. Call sooner than your next visit if the big toe goes numb or tingles, pain does not ease with rest, or the big-toe joint stiffens or loses movement.',
        when: 'Any time.',
        why: 'A hot, red, swollen joint can be gout or an infection. Broken skin can become infected, and infection is more serious with diabetes or poor circulation. Spreading redness, red streaks or fever can mean an infection is spreading.',
        sourceIds: ['medlineBunions', 'nhsGout', 'medlineCellulitis', 'iwgdfPractical'],
      },
      {
        id: 'surgery-elevate',
        who: 'you',
        what: 'If you have surgery: keep your foot raised on one or two pillows whenever you sit or lie down.',
        when: 'As much as you can for the first few days, then whenever you rest while swelling lasts.',
        why: 'Raising the foot reduces swelling and pain.',
        sourceIds: ['orthoinfoBunionSurgery', 'medlineBunionDischarge'],
      },
      {
        id: 'surgery-shoe',
        who: 'you',
        what: 'If you have surgery: walk only in the surgical shoe, and only as much as your surgeon allows.',
        when: 'From the day of surgery until your surgeon says you can change shoes, often up to 8 weeks. Dressings or a brace may be used for 6 to 12 weeks.',
        why: 'The stiff-soled shoe protects the healing bone while you walk. In one series, people walked in it on the day of surgery.',
        sourceIds: ['orthoinfoBunionSurgery', 'medlineBunionDischarge', 'yousaf2023', 'flaherty2024'],
      },
      {
        id: 'surgery-dressing',
        who: 'you',
        what: 'If you have surgery: keep the dressing clean, dry and in place. Do not change it yourself.',
        when: 'Until your podiatrist removes or changes it.',
        why: 'The dressing holds the toe in its new position and protects the small cuts.',
        sourceIds: ['orthoinfoBunionSurgery', 'medlineBunionDischarge', 'flaherty2024'],
      },
      {
        id: 'surgery-stitches',
        who: 'podiatrist',
        what: 'Check the small cuts and remove the stitches.',
        when: 'About 2 weeks after surgery.',
        why: 'An early check catches wound problems while they are small.',
        sourceIds: ['orthoinfoBunionSurgery'],
      },
      {
        id: 'surgery-xray',
        who: 'podiatrist',
        what: 'Take follow-up X-rays to check the screws, the corrected angles and bone healing.',
        when: 'At follow-up visits, often around 6 weeks, 3 months and 1 year after surgery.',
        why: 'X-rays show whether the bone has joined and whether the correction has held.',
        sourceIds: ['schilde2021', 'holme2020'],
      },
      {
        id: 'surgery-warning',
        who: 'you',
        what: 'Call the office the same day if your dressing gets wet, loose or comes off; you have a fever or chills; the skin around a cut turns warm or red, bleeds or drains; pain does not ease with your pain medicine; or your calf becomes swollen, red and painful. Call at once if your big toe turns pale, blue or cold; if you cannot get through, go to an emergency room. Call 911 if you have chest pain, trouble breathing or cough up blood.',
        when: 'Any time during recovery.',
        why: 'These can be signs of infection, poor blood flow to the toe, or a blood clot in the leg that can travel to the lungs, which need prompt care.',
        sourceIds: ['medlineBunionDischarge', 'medlineDvt', 'medlineEmbolism'],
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
        'Without treatment, some bunions stay much the same for years and some get worse. Pain depends a lot on your shoes. No one can predict which bunions will change.',
      stages: [
        {
          id: 'w0',
          label: 'First visit',
          at: { value: 0, unit: 'week' },
          title: 'A moderate bunion',
          seeing:
            'Standing X-rays show the big toe angled about 32 degrees toward the second toe. This is the hallux valgus angle (HVA). The first two long bones of the forefoot spread about 14 degrees apart. This is the intermetatarsal angle (IMA). Both are in the moderate range. The two sesamoid bones under the joint have shifted toward the outside of the foot.',
          means:
            'This is the starting point for every path. A normal HVA is under 15 degrees and a normal IMA is under 9 degrees.',
          feels: 'The bump rubs in narrow shoes. It may ache after a long day on your feet.',
          likelihood: 'typical',
          measures: [
            { id: 'hva', label: 'Hallux valgus angle (HVA)', value: 32, unit: 'deg', range: [20, 40], sourceIds: ['ray2019', 'classif2024'] },
            { id: 'ima', label: 'Intermetatarsal angle (IMA)', value: 14, unit: 'deg', range: [11, 16], sourceIds: ['ray2019', 'classif2024'] },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'DP weight-bearing',
              findings: [
                'HVA 32 degrees between the long axes of the first metatarsal and the proximal phalanx',
                'IMA 14 degrees between the first and second metatarsal axes',
                'prominent medial eminence of the first metatarsal head with overlying soft-tissue swelling',
                'proximal phalanx deviated laterally at the first MTP joint; joint space preserved',
                'second toe crowded by the hallux but not overlapping',
              ],
            },
            {
              modality: 'xray',
              view: 'lateral weight-bearing',
              findings: ['first ray sagittal alignment normal', 'no dorsal osteophyte at the first MTP joint'],
            },
            {
              modality: 'xray',
              view: 'sesamoid axial',
              findings: [
                'tibial and fibular sesamoids displaced laterally relative to the metatarsal crista',
                'first metatarsal head pronated',
                'sesamoid-metatarsal joint spaces preserved',
              ],
            },
          ],
          anatomy: [
            { structure: 'first metatarsal', change: 'drifted medially; head prominent as the medial eminence' },
            { structure: 'proximal phalanx of the hallux', change: 'deviated laterally toward the second toe' },
            { structure: 'sesamoids', change: 'displaced laterally under the metatarsal head' },
            { structure: 'medial capsule and bursa over the eminence', change: 'thickened where shoes press' },
          ],
          sourceIds: ['ray2019', 'classif2024'],
        },
        {
          id: 'm6',
          label: 'Month 6',
          at: { value: 6, unit: 'month' },
          title: 'The angles look the same',
          seeing:
            'The X-rays are drawn the same as at the first visit: HVA about 32 degrees, IMA about 14 degrees.',
          means:
            'Over months, a bunion usually looks the same on X-ray. In a 12-month study of women with milder bunions than this one, the angles did not change measurably without treatment. Pain can still go up and down with your shoes and how long you stand.',
          feels: 'Some weeks are worse than others, often depending on your shoes.',
          likelihood: 'typical',
          measures: [
            { id: 'hva', label: 'Hallux valgus angle (HVA)', value: 32, unit: 'deg', range: [20, 40], sourceIds: ['ray2019', 'reina2013'] },
            { id: 'ima', label: 'Intermetatarsal angle (IMA)', value: 14, unit: 'deg', range: [11, 16], sourceIds: ['ray2019', 'reina2013'] },
          ],
          imaging: [
            { modality: 'xray', view: 'DP weight-bearing', findings: ['unchanged from first visit: HVA 32 degrees, IMA 14 degrees', 'medial eminence unchanged'] },
            { modality: 'xray', view: 'sesamoid axial', findings: ['sesamoid position unchanged'] },
          ],
          anatomy: [{ structure: 'first ray', change: 'no change from the first visit' }],
          sourceIds: ['reina2013', 'ray2019'],
        },
        {
          id: 'y1',
          label: 'Year 1',
          at: { value: 1, unit: 'year' },
          title: 'About 1 in 4 felt better without treatment',
          seeing: 'The X-rays are still unchanged: HVA about 32 degrees, IMA about 14 degrees.',
          means:
            'In a trial, people with a painful bunion who waited a year without treatment were asked if they felt better than at the start. About 24 in 100 said yes. Most did not.',
          likelihood: 'typical',
          measures: [
            { id: 'hva', label: 'Hallux valgus angle (HVA)', value: 32, unit: 'deg', range: [20, 40], sourceIds: ['ray2019', 'reina2013'] },
            { id: 'ima', label: 'Intermetatarsal angle (IMA)', value: 14, unit: 'deg', range: [11, 16], sourceIds: ['ray2019', 'reina2013'] },
          ],
          imaging: [
            { modality: 'xray', view: 'DP weight-bearing', findings: ['unchanged: HVA 32 degrees, IMA 14 degrees'] },
          ],
          anatomy: [{ structure: 'first ray', change: 'no change from the first visit' }],
          sourceIds: ['torkki2001', 'reina2013'],
        },
        {
          id: 'y7',
          label: 'Year 7',
          at: { value: 7, unit: 'year' },
          title: 'Some bunions get worse over the years',
          seeing:
            'This picture shows one possible course. The big toe has angled further, to about 36 degrees, and the IMA is about 15 degrees. The second toe is more crowded. The sources used here do not give a typical yearly change in degrees, so the amount shown is for illustration.',
          means:
            'In a large study of adults aged 50 and over, about 1 in 3 people picked a more angled big-toe drawing after 7 years. That count included people who had no bunion at the start, and the study used drawings, not X-rays. It did not report how often an existing bunion got worse, and none of the things measured at the start predicted whose toe would change. In older adults with foot pain, those with bunions tended to have worse arthritis of the big-toe joint on X-ray, so joint wear is possible too.',
          feels: 'Shoes may be harder to fit, and the second toe may rub on the top of the shoe.',
          likelihood: 'possible',
          measures: [
            { id: 'hva', label: 'Hallux valgus angle (HVA)', value: 36, unit: 'deg', range: [20, 40], sourceIds: ['ray2019', 'classif2024'] },
            { id: 'ima', label: 'Intermetatarsal angle (IMA)', value: 15, unit: 'deg', range: [11, 16], sourceIds: ['ray2019', 'classif2024'] },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'DP weight-bearing',
              findings: [
                'HVA 36 degrees, IMA 15 degrees (still moderate)',
                'medial eminence more prominent',
                'second toe crowded by the hallux, starting to ride over it',
                'mild narrowing of the first MTP joint space laterally (possible early degenerative change)',
              ],
            },
            { modality: 'xray', view: 'sesamoid axial', findings: ['fibular sesamoid further lateral than at the first visit'] },
          ],
          anatomy: [
            { structure: 'proximal phalanx of the hallux', change: 'further lateral deviation' },
            { structure: 'second toe', change: 'crowded; may start to lift and bend at the middle joint' },
            { structure: 'first MTP joint cartilage', change: 'possible early thinning' },
          ],
          sourceIds: ['casf2023', 'menz2015', 'ray2019'],
        },
      ],
    },
    {
      id: 'plan-followed',
      label: 'Plan followed: shoes, padding and orthotics',
      kind: 'treatment',
      adherence: 'full',
      services: ['bunions', 'custom-orthotics', 'kinesiology-taping', 'digital-x-ray'],
      summary:
        'You follow the shoe, padding and orthotic plan. Rubbing and pain often ease, most clearly in the first months. The bones stay where they are, so the X-rays look the same as on the left-alone path. That is expected. It does not mean the plan failed. These steps are not shown to stop a bunion from changing over the years, so the later change on the left-alone path can happen here too.',
      stages: [
        {
          id: 'w0',
          label: 'First visit',
          at: { value: 0, unit: 'week' },
          title: 'Standing X-rays and a plan',
          seeing:
            'The same moderate bunion: HVA about 32 degrees and IMA about 14 degrees, with the sesamoid bones shifted toward the outside of the foot.',
          means:
            'Your podiatrist grades the bunion from the X-rays and sets a plan that takes pressure off the bump. Shoes, padding, orthotics and tape can ease symptoms. They do not correct the bones.',
          tasks: ['xray', 'shoes', 'padding', 'orthotics', 'taping', 'warning'],
          measures: [
            { id: 'hva', label: 'Hallux valgus angle (HVA)', value: 32, unit: 'deg', range: [20, 40], sourceIds: ['ray2019', 'classif2024'] },
            { id: 'ima', label: 'Intermetatarsal angle (IMA)', value: 14, unit: 'deg', range: [11, 16], sourceIds: ['ray2019', 'classif2024'] },
          ],
          imaging: [
            { modality: 'xray', view: 'DP weight-bearing', findings: ['HVA 32 degrees, IMA 14 degrees', 'prominent medial eminence', 'first MTP joint space preserved'] },
            { modality: 'xray', view: 'lateral weight-bearing', findings: ['first ray sagittal alignment normal'] },
            { modality: 'xray', view: 'sesamoid axial', findings: ['sesamoids displaced laterally', 'first metatarsal head pronated'] },
          ],
          anatomy: [
            { structure: 'first metatarsal', change: 'drifted medially; prominent medial eminence' },
            { structure: 'sesamoids', change: 'displaced laterally' },
          ],
          sourceIds: ['ray2019', 'classif2024', 'orthoinfoBunion'],
        },
        {
          id: 'm6',
          label: 'Month 6',
          at: { value: 6, unit: 'month' },
          title: 'Less pain, same angles',
          seeing:
            'The X-rays are unchanged: HVA about 32 degrees, IMA about 14 degrees. The orthotic shows only as a shape inside the shoe; it is not on the X-ray.',
          means:
            'In a trial, people who wore orthotics had less bunion pain at 6 months than people who waited. The relief comes from less pressure on the joint, not from a change in the bones.',
          feels: 'Rubbing and aching often ease. Some days may still be sore.',
          tasks: ['shoes', 'padding', 'orthotics', 'review', 'warning'],
          measures: [
            { id: 'hva', label: 'Hallux valgus angle (HVA)', value: 32, unit: 'deg', range: [20, 40], sourceIds: ['ray2019', 'reina2013'] },
            { id: 'ima', label: 'Intermetatarsal angle (IMA)', value: 14, unit: 'deg', range: [11, 16], sourceIds: ['ray2019', 'reina2013'] },
          ],
          imaging: [
            { modality: 'xray', view: 'DP weight-bearing', findings: ['unchanged: HVA 32 degrees, IMA 14 degrees', 'reason shown in caption: orthotics, padding and shoes do not move bone'] },
          ],
          anatomy: [
            { structure: 'first ray', change: 'no change in bone position' },
            { structure: 'soft tissue over the medial eminence', change: 'less irritation from shoe pressure' },
          ],
          sourceIds: ['torkki2001', 'reina2013', 'orthoinfoBunion'],
        },
        {
          id: 'y1',
          label: 'Year 1',
          at: { value: 1, unit: 'year' },
          title: 'Review at one year',
          seeing: 'The X-rays are still unchanged: HVA about 32 degrees, IMA about 14 degrees.',
          means:
            'At one year in a trial, about 46 in 100 people who wore orthotics felt better than at the start, compared with about 24 in 100 who had no treatment. The trial’s authors concluded that orthotics give short-term relief: by one year, the pain benefit over waiting was no longer clear. If pain still limits your walking or your shoes, your podiatrist talks with you about surgery.',
          tasks: ['review'],
          measures: [
            { id: 'hva', label: 'Hallux valgus angle (HVA)', value: 32, unit: 'deg', range: [20, 40], sourceIds: ['ray2019', 'reina2013'] },
            { id: 'ima', label: 'Intermetatarsal angle (IMA)', value: 14, unit: 'deg', range: [11, 16], sourceIds: ['ray2019', 'reina2013'] },
          ],
          imaging: [
            { modality: 'xray', view: 'DP weight-bearing', findings: ['unchanged: HVA 32 degrees, IMA 14 degrees', 'caption: a 12-month study of milder bunions found no angle change, with or without orthotics'] },
          ],
          anatomy: [{ structure: 'first ray', change: 'no change in bone position' }],
          sourceIds: ['torkki2001', 'reina2013', 'ray2019'],
        },
        {
          id: 'y7',
          label: 'Year 7',
          at: { value: 7, unit: 'year' },
          title: 'Shoes and orthotics do not stop the change',
          seeing:
            'This picture shows the same possible course as the left-alone path: the big toe angled to about 36 degrees and an IMA of about 15 degrees. The amount shown is for illustration.',
          means:
            'Shoes, pads and orthotics are not shown to stop a bunion from changing. The slow change shown on the left-alone path can happen on this path too. What the plan changes is how much the bump is pressed and rubbed, and so how it feels. If pain limits you, surgery is still an option.',
          feels: 'How the bump feels still depends a lot on your shoes.',
          likelihood: 'possible',
          tasks: ['shoes', 'padding', 'orthotics', 'review', 'warning'],
          measures: [
            { id: 'hva', label: 'Hallux valgus angle (HVA)', value: 36, unit: 'deg', range: [20, 40], sourceIds: ['ray2019', 'classif2024'] },
            { id: 'ima', label: 'Intermetatarsal angle (IMA)', value: 15, unit: 'deg', range: [11, 16], sourceIds: ['ray2019', 'classif2024'] },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'DP weight-bearing',
              findings: [
                'same as the left-alone year-7 picture: HVA 36 degrees, IMA 15 degrees (still moderate)',
                'medial eminence more prominent',
                'second toe crowded by the hallux',
                'caption: orthotics, padding and shoes are not shown to slow bone change',
              ],
            },
            { modality: 'xray', view: 'sesamoid axial', findings: ['fibular sesamoid further lateral than at the first visit'] },
          ],
          anatomy: [
            { structure: 'proximal phalanx of the hallux', change: 'further lateral deviation, as on the left-alone path' },
            { structure: 'soft tissue over the medial eminence', change: 'less irritation where roomy shoes and pads reduce pressure' },
          ],
          sourceIds: ['casf2023', 'reina2013', 'orthoinfoBunion', 'ray2019'],
        },
      ],
    },
    {
      id: 'plan-followed-surgery',
      label: 'Plan followed: minimally invasive surgery',
      kind: 'treatment',
      adherence: 'full',
      services: ['bunion-surgery', 'digital-x-ray'],
      summary:
        'If pain keeps limiting you despite shoe changes and orthotics, your podiatrist may suggest minimally invasive bunion surgery. Not every bunion suits a minimally invasive technique; your podiatrist explains which operation fits your foot. Through a few small cuts, the first metatarsal is cut near the big-toe joint, shifted and held with one or two screws. A second small cut in the big-toe bone, called an Akin osteotomy, is added when needed. You walk in a surgical shoe as instructed while the bone heals over the next few months. Swelling can take many months to settle. Times on this path count from the day of surgery, not from your first visit.',
      stages: [
        {
          id: 'd0',
          label: 'Day of surgery',
          at: { value: 0, unit: 'day' },
          title: 'Bone cut, shifted and held with screws',
          seeing:
            'The X-ray taken during surgery shows a cut across the neck of the first metatarsal, near the joint. The head of the bone has been shifted toward the second toe and is held with one or two screws. If an Akin osteotomy was added, a small wedge-shaped cut in the big-toe bone is held with one screw. The angles now sit in the normal range: HVA about 12 degrees and IMA about 7 degrees.',
          means:
            'The bones are in their new position but have not healed yet. The screws hold them still while new bone forms. In one series, people walked in a surgical shoe on the day of surgery and went home the same day.',
          feels: 'Your foot is numb at first from the anesthetic, then sore. It is wrapped in a firm dressing that holds the toe straight.',
          tasks: ['surgery-elevate', 'surgery-shoe', 'surgery-dressing', 'surgery-warning'],
          measures: [
            { id: 'hva', label: 'Hallux valgus angle (HVA)', value: 12, unit: 'deg', range: [0, 15], sourceIds: ['holme2020', 'ray2019'] },
            { id: 'ima', label: 'Intermetatarsal angle (IMA)', value: 7, unit: 'deg', range: [0, 9], sourceIds: ['holme2020', 'ray2019'] },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'DP intraoperative fluoroscopy (non-weight-bearing)',
              findings: [
                'distal first metatarsal osteotomy at the neck, sharp edges, no callus',
                'metatarsal head translated laterally; medial step-off at the osteotomy',
                'one or two screws inserted percutaneously from the proximal medial first metatarsal, crossing the lateral cortex and the osteotomy into the translated head',
                'optional Akin: medial closing-wedge osteotomy of the proximal phalanx with one screw',
                'HVA 12 degrees, IMA 7 degrees',
                'sesamoids reduced toward the metatarsal head',
                'bulky forefoot dressing outline',
              ],
            },
            {
              modality: 'xray',
              view: 'lateral intraoperative fluoroscopy',
              findings: ['osteotomy line visible', 'screws seen obliquely', 'metatarsal head not elevated'],
            },
          ],
          anatomy: [
            { structure: 'first metatarsal', change: 'distal osteotomy; head translated laterally and fixed with one or two screws' },
            { structure: 'proximal phalanx of the hallux', change: 'optional medial closing-wedge osteotomy fixed with one screw' },
            { structure: 'skin', change: 'a few stab incisions, each a few millimeters long, closed with stitches' },
          ],
          sourceIds: ['holme2020', 'flaherty2024', 'yousaf2023', 'ray2019'],
        },
        {
          id: 'w2',
          label: '2 weeks after surgery',
          at: { value: 2, unit: 'week' },
          title: 'Stitches out, wounds checked',
          seeing: 'The small cuts have closed. The forefoot is swollen but not red.',
          means:
            'Your podiatrist checks the small cuts and removes the stitches, usually about 2 weeks after surgery. You keep walking in the surgical shoe as instructed.',
          feels: 'Swelling is normal. It is worst at the end of the day and when your foot hangs down.',
          tasks: ['surgery-stitches', 'surgery-shoe', 'surgery-elevate', 'surgery-warning'],
          measures: [
            { id: 'hva', label: 'Hallux valgus angle (HVA)', value: 12, unit: 'deg', range: [0, 15], sourceIds: ['holme2020', 'ray2019'] },
            { id: 'ima', label: 'Intermetatarsal angle (IMA)', value: 7, unit: 'deg', range: [0, 9], sourceIds: ['holme2020', 'ray2019'] },
          ],
          imaging: [
            {
              modality: 'surface',
              view: 'medial and dorsal forefoot',
              findings: [
                'small healed stab incisions on the medial and dorsal forefoot, sutures removed',
                'moderate diffuse forefoot swelling',
                'no erythema, no drainage',
                'big toe held straight',
              ],
            },
          ],
          anatomy: [
            { structure: 'skin incisions', change: 'closed' },
            { structure: 'forefoot soft tissue', change: 'post-operative swelling' },
          ],
          sourceIds: ['orthoinfoBunionSurgery', 'flaherty2024'],
        },
        {
          id: 'w6',
          label: '6 weeks after surgery',
          at: { value: 6, unit: 'week' },
          title: 'Bone healing under way',
          seeing:
            'Follow-up X-rays show the screws in place and the corrected angles held. New bone, called callus, is starting to form at the cuts. The bone has not fully joined yet, and how fast it heals varies from person to person.',
          means:
            'Your surgeon checks the X-rays for healing. A surgical shoe is often worn for up to 8 weeks, and dressings or a brace may be used for 6 to 12 weeks. Your surgeon tells you when to change to a wide, soft shoe.',
          feels: 'Swelling is less but still there, especially by evening.',
          tasks: ['surgery-xray', 'surgery-shoe', 'surgery-warning'],
          measures: [
            { id: 'hva', label: 'Hallux valgus angle (HVA)', value: 12, unit: 'deg', range: [0, 15], sourceIds: ['holme2020', 'ray2019'] },
            { id: 'ima', label: 'Intermetatarsal angle (IMA)', value: 7, unit: 'deg', range: [0, 9], sourceIds: ['holme2020', 'ray2019'] },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'DP weight-bearing',
              findings: [
                'osteotomy edges less sharp, early callus at the first metatarsal neck and the medial step-off (timing varies; not fully bridged)',
                'screws unchanged, no lucency around them',
                'HVA 12 degrees, IMA 7 degrees maintained',
              ],
            },
            { modality: 'xray', view: 'lateral weight-bearing', findings: ['early callus at the osteotomy', 'head position maintained'] },
          ],
          anatomy: [{ structure: 'first metatarsal osteotomy', change: 'early callus forming at the cut' }],
          sourceIds: ['orthoinfoBunionSurgery', 'medlineBunionDischarge', 'holme2020'],
        },
        {
          id: 'm3',
          label: '3 months after surgery',
          at: { value: 3, unit: 'month' },
          title: 'New bone bridging the cuts',
          seeing:
            'X-rays at follow-up show new bone bridging the cuts. The screws stay in place, and the angles are the same as on the day of surgery.',
          means:
            'Bone healing takes time and varies from person to person. In one study of the small Akin cut in the big-toe bone, which was held with wires in that study, the bone had fully joined by 12 weeks. The sources used here do not give a healing time for the main cut in the first metatarsal. You build up walking and shoe choices step by step, as your surgeon advises. Full recovery often takes up to 6 months.',
          tasks: ['surgery-xray'],
          measures: [
            { id: 'hva', label: 'Hallux valgus angle (HVA)', value: 12, unit: 'deg', range: [0, 15], sourceIds: ['holme2020', 'ray2019'] },
            { id: 'ima', label: 'Intermetatarsal angle (IMA)', value: 7, unit: 'deg', range: [0, 9], sourceIds: ['holme2020', 'ray2019'] },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'DP weight-bearing',
              findings: [
                'callus bridging the first metatarsal osteotomy; trabeculae beginning to cross the cut',
                'Akin osteotomy, if done, consolidated',
                'screws intact',
                'HVA 12 degrees, IMA 7 degrees',
              ],
            },
            { modality: 'xray', view: 'sesamoid axial', findings: ['sesamoids closer to their normal position under the metatarsal head'] },
          ],
          anatomy: [{ structure: 'first metatarsal osteotomy', change: 'bridging callus; consolidation under way' }],
          sourceIds: ['schilde2021', 'orthoinfoBunionSurgery'],
        },
        {
          id: 'y1',
          label: '1 year after surgery',
          at: { value: 1, unit: 'year' },
          title: 'Bone remodelled',
          seeing:
            'The cut lines are hard to see now because the bone has remodelled. The angles sit at about HVA 12 degrees and IMA 7 degrees, close to what studies report a year after this type of surgery.',
          means:
            'Swelling can last 9 to 12 months. Problems can happen after this surgery. In a review of over 1,000 operations of this type, about 1 in 6 had a complication. About 2 in 100 had numbness or other nerve symptoms, about 1 in 100 had an infection, and about 6 in 100 had a screw taken out later. The bunion had come back in about 2 in 100, with people followed for about 2 years on average. In a smaller series, the screws that were taken out had been irritating the soft tissue. Some people notice the big toe is stiffer than before. In an older trial of open bunion surgery, about 83 in 100 people felt better at one year; that trial did not test this minimally invasive method.',
          measures: [
            { id: 'hva', label: 'Hallux valgus angle (HVA)', value: 12, unit: 'deg', range: [0, 15], sourceIds: ['holme2020', 'gonzalez2023', 'ray2019'] },
            { id: 'ima', label: 'Intermetatarsal angle (IMA)', value: 7, unit: 'deg', range: [0, 9], sourceIds: ['holme2020', 'gonzalez2023', 'ray2019'] },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'DP weight-bearing',
              findings: ['osteotomy remodelled, cortex continuous', 'HVA 12 degrees, IMA 7 degrees', 'screws in place', 'medial eminence no longer prominent'],
            },
            { modality: 'xray', view: 'sesamoid axial', findings: ['sesamoids under the metatarsal head'] },
          ],
          anatomy: [
            { structure: 'first metatarsal', change: 'healed and remodelled in the corrected position' },
            { structure: 'forefoot soft tissue', change: 'swelling settled or settling' },
          ],
          sourceIds: ['holme2020', 'gonzalez2023', 'medlineBunionDischarge', 'flaherty2024', 'torkki2001'],
        },
      ],
    },
  ],

  caveat:
    'This is a typical course drawn from published studies, not a forecast for your foot. Your podiatrist will examine you, read your own X-rays and set your own plan and timeline.',

  sources: [
    {
      id: 'ray2019',
      label: 'Ray JJ et al. Hallux valgus. Foot & Ankle Orthopaedics, 2019',
      pmid: '35097321',
      doi: '10.1177/2473011419838500',
      supports:
        'Grades: normal HVA under 15 and IMA under 9 degrees; mild HVA under 20, IMA 9-11; moderate HVA 20-40, IMA 11-16; severe HVA over 40, IMA over 16. Standing AP, lateral and sesamoid axial views. Shoes with a wide toe box, spacers and cushions do not correct the deformity. The big toe crowds the second toe. Surgery is not indicated for appearance alone.',
    },
    {
      id: 'classif2024',
      label: 'Spindler FT, Ettinger S, Baumbach SF et al. Classification of hallux valgus deformity: is there a standard? Archives of Orthopaedic and Trauma Surgery, 2024',
      pmid: '39259307',
      doi: '10.1007/s00402-024-05522-z',
      supports: 'Systematic review of 46 studies: moderate hallux valgus is commonly defined as HVA 20-40 degrees and IMA 11-16 degrees; cut-offs vary between studies and no single standard exists.',
    },
    {
      id: 'casf2023',
      label: 'Menz HB et al. Incidence and progression of hallux valgus: a prospective cohort study. Arthritis Care & Research, 2023',
      pmid: '34268894',
      doi: '10.1002/acr.24754',
      supports:
        '1,482 adults aged 50 and over, of whom 450 (30.4%) had hallux valgus at baseline, followed for 7 years using self-rated line drawings (not radiographs). Progression was identified in 497 (33.6%) of all participants, a count that includes people without hallux valgus at baseline; the rate among people who already had hallux valgus is not reported. Progression was not associated with any baseline factor.',
    },
    {
      id: 'reina2013',
      label: 'Reina M, Lafuente G, Munuera PV. Effect of custom-made foot orthoses in female hallux valgus after one-year follow up. Prosthetics and Orthotics International, 2013',
      pmid: '22691724',
      doi: '10.1177/0309364612447097',
      supports:
        'In 54 women with mild to moderate hallux valgus (baseline hallux angle about 20 degrees, IMA about 10.6 to 10.9 degrees), angles did not change significantly over 12 months in either the orthosis group or the untreated group; orthoses had no effect on the evolution of the deformity.',
    },
    {
      id: 'torkki2001',
      label: 'Torkki M et al. Surgery vs orthosis vs watchful waiting for hallux valgus. JAMA, 2001',
      pmid: '11368700',
      doi: '10.1001/jama.285.19.2474',
      supports:
        'Randomized trial of 209 people with painful bunions: orthoses reduced pain more than waiting at 6 months, and the authors concluded orthoses provide short-term symptomatic relief; at 1 year, pain differences were reported for surgery (open distal chevron osteotomy) over waiting and over orthoses, not for orthoses over waiting; 83%, 46% and 24% of the surgery, orthosis and waiting groups felt improved at 1 year.',
    },
    {
      id: 'menz2015',
      label: 'Menz HB, Roddy E, Marshall M et al. Demographic and clinical factors associated with radiographic severity of first metatarsophalangeal joint osteoarthritis. Osteoarthritis and Cartilage, 2015',
      pmid: '25450852',
      doi: '10.1016/j.joca.2014.10.007',
      supports:
        'Cross-sectional study of 517 adults aged 50 and over with foot pain: more severe radiographic first MTP joint osteoarthritis was associated with a higher prevalence of hallux valgus.',
    },
    {
      id: 'holme2020',
      label: 'Holme TJ et al. Third-generation minimally invasive chevron Akin osteotomy. Foot & Ankle International, 2020',
      pmid: '31522534',
      doi: '10.1177/1071100719874360',
      supports:
        'Case series of 40 patients after third-generation minimally invasive chevron Akin surgery: at 12 months HVA improved from 32 to 12 degrees and IMA from 13 to 7 degrees; 4 Akin screws were removed for soft-tissue irritation; no other complications.',
    },
    {
      id: 'yousaf2023',
      label: 'Yousaf A et al. Third-generation MICA osteotomy: three-year outcomes. Indian Journal of Orthopaedics, 2023',
      pmid: '37362227',
      doi: '10.1007/s43465-023-00917-3',
      supports: 'HVA 34.6 to 16.0 and IMA 13.1 to 6.1 degrees at 36 months; patients bore full weight on the day of surgery and went home the same day.',
    },
    {
      id: 'gonzalez2023',
      label: 'Gonzalez T et al. Minimally invasive surgery using a Shannon burr for hallux valgus: systematic review. Foot & Ankle Orthopaedics, 2023',
      pmid: '36741678',
      doi: '10.1177/24730114221151069',
      supports:
        '17 studies, 1,088 procedures, mean follow-up 23.8 months (range 12 to 59.1): HVA 31.4 to 11.1, IMA 13.4 to 7.3 degrees; complications 16.6%, nerve injury 2.2%, infection 1.1%, nonunion 0.4%, recurrence 2.2%, hardware removal 6.2% (reason not recorded in the abstract).',
    },
    {
      id: 'schilde2021',
      label: 'Schilde S et al. Minimally invasive vs open Akin osteotomy. Foot & Ankle International, 2021',
      pmid: '33167697',
      doi: '10.1177/1071100720962411',
      supports:
        'Akin osteotomy of the proximal phalanx only: minimally invasive cuts fixed with 2 crossing percutaneous K-wires were fully consolidated at 12 weeks, open cuts at 6 weeks. The study does not report the first metatarsal osteotomy.',
    },
    {
      id: 'flaherty2024',
      label: 'Flaherty A, Chen J. Minimally invasive chevron Akin osteotomy for hallux valgus correction. JBJS Essential Surgical Techniques, 2024',
      pmid: '38268770',
      doi: '10.2106/JBJS.ST.22.00021',
      supports:
        'Technique for mild to moderate deformity: stab incisions, burr osteotomy, guide wire from the medial base of the first metatarsal to the lateral metatarsal neck, one screw across the chevron cut (a second if the cut is transverse), one Akin screw, stitches, bunion dressing and offloading post-operative shoe; nonsurgical options include wide-toed shoes, bunion shields and toe spacers; stiffness counselled; complications 10-22%.',
    },
    {
      id: 'orthoinfoBunion',
      label: 'AAOS OrthoInfo: Bunions',
      url: 'https://www.orthoinfo.org/en/diseases--conditions/bunions/',
      supports: 'Nonsurgical treatment cannot reverse a bunion; splints have not been shown to permanently fix bunions.',
    },
    {
      id: 'orthoinfoBunionSurgery',
      label: 'AAOS OrthoInfo: Bunion surgery',
      url: 'https://www.orthoinfo.org/en/treatment/bunion-surgery/',
      supports: 'Surgical shoe; elevate the foot as much as possible for the first few days; stitches removed about 2 weeks after surgery; dressing or brace support for 6-12 weeks; full recovery often takes up to 6 months; follow weight-bearing instructions.',
    },
    {
      id: 'medlineBunionDischarge',
      label: 'MedlinePlus (US National Library of Medicine): Bunion removal - discharge',
      url: 'https://medlineplus.gov/ency/patientinstructions/000191.htm',
      supports: 'Keep the leg propped on 1 or 2 pillows; keep the dressing clean and dry; surgical shoe or cast for up to 8 weeks; swelling may last 9 to 12 months; reasons to call the surgeon (wet or loose dressing, fever or chills, warm or red skin, bleeding or drainage, uncontrolled pain, calf swelling, pain and redness).',
    },
    {
      id: 'medlineBunions',
      label: 'MedlinePlus (US National Library of Medicine): Bunions',
      url: 'https://medlineplus.gov/ency/article/001231.htm',
      supports: 'Wide-toed shoes and felt or foam pads protect a bunion; contact a provider for pain that continues after self-care, signs of infection such as redness or swelling (especially with diabetes), pain not relieved by rest, or stiffness or loss of movement in the big toe.',
    },
    {
      id: 'nhsGout',
      label: 'NHS: Gout',
      url: 'https://www.nhs.uk/conditions/gout/',
      supports:
        'Gout causes sudden severe pain in a joint, usually the big toe, with hot, swollen, red skin; get urgent help if the pain is getting worse or there is a very high temperature or feeling hot, cold or shivery, which could mean an infection inside the joint.',
    },
    {
      id: 'medlineCellulitis',
      label: 'MedlinePlus (US National Library of Medicine): Cellulitis',
      url: 'https://medlineplus.gov/ency/article/000855.htm',
      supports: 'Contact your provider right away for persistent fever, drowsiness, lethargy, blistering over the cellulitis or red streaks that spread.',
    },
    {
      id: 'iwgdfPractical',
      label: 'IWGDF practical guidelines on diabetes-related foot disease, 2023 update (Schaper et al.)',
      pmid: '37243927',
      doi: '10.1002/dmrr.3657',
      url: 'https://iwgdfguidelines.org/wp-content/uploads/2023/07/IWGDF-2023-01-Practical-Guidelines.pdf',
      supports:
        'In a person with diabetes, a foot ulcer should be assessed and treated immediately, and foot infection presents an immediate threat; loss of protective sensation with foot deformity raises ulcer risk.',
    },
    {
      id: 'medlineDvt',
      label: 'MedlinePlus (US National Library of Medicine): Deep venous thrombosis',
      url: 'https://medlineplus.gov/ency/article/000156.htm',
      supports:
        'A clot in a deep leg vein can cause redness, warmth, swelling and pain or tenderness in the leg; go to the emergency room or call 911 if you have DVT and develop chest pain, coughing up blood, difficulty breathing, fainting or loss of consciousness.',
    },
    {
      id: 'medlineEmbolism',
      label: 'MedlinePlus (US National Library of Medicine): Arterial embolism',
      url: 'https://medlineplus.gov/ency/article/001102.htm',
      supports: 'A limb that becomes cold, pale, pulseless, painful, numb or weak may have a blocked artery; go to the emergency room or call 911.',
    },
    {
      id: 'karabicak2015',
      label: 'Karabicak GO et al. Short-term effects of kinesiotaping in hallux valgus. Journal of Manipulative and Physiological Therapeutics, 2015',
      pmid: '26435086',
      doi: '10.1016/j.jmpt.2015.09.001',
      supports:
        'In 21 women with no comparison group, 10 days of kinesiotaping (renewed on days 3, 7 and 10) was followed by short-term reductions in pain; the toe angle measured with a goniometer fell, and a radiographic difference was reported after 1 month. Long-term effects were not studied.',
    },
  ],

  signoff: {
    status: 'pending',
    checklist: [
      'Grading used for the measures: normal HVA under 15 and IMA under 9 degrees; moderate HVA 20-40 and IMA 11-16 degrees (Ray 2019; Spindler 2024 classification review, which notes cut-offs vary).',
      'Left-alone path: no measurable angle change over 12 months in women with milder bunions (Reina 2013); about 24 in 100 improved after a year on a waiting list (Torkki 2001); at 7 years, about 1 in 3 of all adults aged 50 and over (with or without a bunion at the start) picked a more angled drawing (Menz 2023), and the rate for people who already have a bunion is not reported. The year-7 values (HVA 36, IMA 15) are illustrative.',
      'Arthritis link at year 7 now rests on Menz 2015 (more severe first MTP joint osteoarthritis associated with hallux valgus in adults 50 and over with foot pain); the earlier Downes 2018 phenotype citation was removed.',
      'Conservative path: X-rays drawn unchanged; orthoses relieved pain at 6 months, called short-term relief by the trial authors; 46 in 100 felt improved at 1 year, but the 1-year pain benefit over waiting was not shown (Torkki 2001). A year-7 stage now shows the same possible change as the left-alone path, because no source shows that shoes or orthotics slow it.',
      'Taping wording: OrthoInfo for "cannot reverse a bunion"; Karabicak 2015 (small, uncontrolled) for short-term pain relief and a small angle change after a month that is not known to last.',
      'Warning signs (bunions service page and sources): same day for a hot, red, very swollen bump (gout or infection; NHS gout page) or broken skin, especially with diabetes, numb feet or poor circulation; emergency for spreading redness, red streaks, fever or chills (MedlinePlus cellulitis); sooner for numbness or tingling in the big toe (from the practice bunions page; not in the MedlinePlus bunion page), pain at rest, or stiffening.',
      'Surgery path matches the practice technique: distal first-metatarsal osteotomy with one or two screws (Flaherty 2024: one, a second if the cut is transverse; confirm the practice’s usual number and the proximal medial entry point drawn), Akin when needed, same-day walking in a surgical shoe, stitches out at about 2 weeks, X-rays at about 6 weeks, 3 months and 1 year after surgery. Surgery-path times count from the day of surgery and the stage labels say so.',
      'Bone healing: no source found for when the minimally invasive first-metatarsal cut joins, so no time is claimed for it; the 12-week figure is given only for the Akin cut, which Schilde 2021 fixed with wires. Confirm the callus and bridging drawn at 6 weeks and 3 months match what the practice sees.',
      'Complication figures shown (Gonzalez 2023, mean follow-up about 2 years): any complication about 1 in 6, nerve symptoms about 2 in 100, infection about 1 in 100, screw removal about 6 in 100, recurrence about 2 in 100; screws removed for soft-tissue irritation in Holme 2020. The 83 in 100 figure is labelled as an older trial of open surgery.',
      'Post-surgery warning signs: same-day list from MedlinePlus bunion discharge; "call at once, emergency room if you cannot get through" for a pale, blue or cold big toe follows the practice hammertoe-surgery page and MedlinePlus arterial embolism (pale, cold limb); call 911 for chest pain, trouble breathing or coughing up blood follows MedlinePlus DVT. Confirm this wording is the practice protocol.',
    ],
  },
} satisfies Journey;
