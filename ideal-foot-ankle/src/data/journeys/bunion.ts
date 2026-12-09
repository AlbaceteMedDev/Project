import type { Journey } from './types';

/**
 * Bunion (hallux valgus). One moderate case, three paths over the same time points:
 * left alone, the non-surgical plan followed, and minimally invasive surgery followed.
 * Angles are illustrative values inside the published grading ranges.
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
      'Bunion care usually starts with your shoes. Your podiatrist takes standing X-rays, suggests padding, and fits orthotics if they suit you. These steps ease pressure and pain. They do not move the bones back. Surgery is an option when pain keeps limiting your walking or your shoes despite these steps. The surgery tasks apply only if you and your podiatrist choose an operation.',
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
        why: 'In a trial, orthotics eased bunion pain at 6 months. A separate study found they did not change the bone angles over 12 months.',
        sourceIds: ['torkki2001', 'reina2013'],
      },
      {
        id: 'taping',
        who: 'podiatrist',
        what: 'Apply kinesiology tape around the big toe and forefoot as a short trial, if you want to try it.',
        when: 'At a visit. During the trial the tape is replaced every few days.',
        why: 'In one small study without a comparison group, taping eased bunion pain for a short time. Tape does not reverse a bunion.',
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
        what: 'Call sooner than your next visit if the skin over the bump breaks open or looks infected, if pain does not ease with rest, or if the big-toe joint stiffens or loses movement.',
        when: 'Any time.',
        why: 'These can mean an infected sore or a change in the joint that needs a check.',
        sourceIds: ['medlineBunions'],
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
        when: 'From the day of surgery until your surgeon says you can change shoes, often 6 to 12 weeks.',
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
        when: 'At follow-up visits, often around 6 weeks, 3 months and 1 year.',
        why: 'X-rays show whether the bone has joined and whether the correction has held.',
        sourceIds: ['schilde2021', 'holme2020'],
      },
      {
        id: 'surgery-warning',
        who: 'you',
        what: 'Call the office the same day if your dressing gets wet, loose or comes off; you have a fever or chills; the skin around a cut turns warm or red, bleeds or drains; pain does not ease with your pain medicine; or your calf becomes swollen, red and painful.',
        when: 'Any time during recovery.',
        why: 'These can be signs of infection or a blood clot, which need prompt care.',
        sourceIds: ['medlineBunionDischarge'],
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
        'Without treatment, many bunions stay much the same for years and some get worse. Pain depends a lot on your shoes. No one can predict which bunions will change.',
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
            'Over months, a bunion usually looks the same on X-ray. In a 12-month study, the angles did not change measurably in women who had no treatment. Pain can still go up and down with your shoes and how long you stand.',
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
          title: 'Some bunions get worse; most stay the same',
          seeing:
            'This picture shows one possible course. The big toe has angled further, to about 36 degrees, and the IMA is about 15 degrees. The second toe is more crowded. The sources used here do not give a typical yearly change in degrees, so the amount shown is for illustration.',
          means:
            'In a large study of adults aged 50 and over, about 1 in 3 reported that their bunion had got worse over 7 years. About 2 in 3 did not. Arthritis of the big-toe joint is more common in people with bunions, so joint wear is possible too.',
          feels: 'Shoes may be harder to fit, and the second toe may rub on the top of the shoe.',
          likelihood: 'possible',
          measures: [
            { id: 'hva', label: 'Hallux valgus angle (HVA)', value: 36, unit: 'deg', range: [20, 40], sourceIds: ['ray2019', 'classif2024', 'casf2023'] },
            { id: 'ima', label: 'Intermetatarsal angle (IMA)', value: 15, unit: 'deg', range: [11, 16], sourceIds: ['ray2019', 'classif2024', 'casf2023'] },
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
          sourceIds: ['casf2023', 'roddy2018', 'ray2019'],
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
        'You follow the shoe, padding and orthotic plan. Rubbing and pain often ease. The bones stay where they are, so the X-rays look the same as on the left-alone path over the first year. That is expected. It does not mean the plan failed.',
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
            'At one year in a trial, about 46 in 100 people who wore orthotics felt better than at the start, compared with about 24 in 100 who had no treatment and 83 in 100 after surgery. If pain still limits your walking or your shoes, your podiatrist talks with you about surgery.',
          tasks: ['review'],
          measures: [
            { id: 'hva', label: 'Hallux valgus angle (HVA)', value: 32, unit: 'deg', range: [20, 40], sourceIds: ['ray2019', 'reina2013'] },
            { id: 'ima', label: 'Intermetatarsal angle (IMA)', value: 14, unit: 'deg', range: [11, 16], sourceIds: ['ray2019', 'reina2013'] },
          ],
          imaging: [
            { modality: 'xray', view: 'DP weight-bearing', findings: ['unchanged: HVA 32 degrees, IMA 14 degrees', 'a 12-month orthotic study found no angle change, with or without orthotics'] },
          ],
          anatomy: [{ structure: 'first ray', change: 'no change in bone position' }],
          sourceIds: ['torkki2001', 'reina2013', 'ray2019'],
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
        'If pain keeps limiting you despite shoe changes and orthotics, your podiatrist may suggest minimally invasive bunion surgery. Through a few small cuts, the first metatarsal is cut near the big-toe joint, shifted and held with screws. A second small cut in the big-toe bone, called an Akin osteotomy, is added when needed. You walk in a surgical shoe as instructed while the bone heals over the next few months. Swelling can take many months to settle.',
      stages: [
        {
          id: 'd0',
          label: 'Day of surgery',
          at: { value: 0, unit: 'day' },
          title: 'Bone cut, shifted and held with screws',
          seeing:
            'The X-ray taken during surgery shows a cut across the neck of the first metatarsal, near the joint. The head of the bone has been shifted toward the second toe and is held with screws. If an Akin osteotomy was added, a small wedge-shaped cut in the big-toe bone is held with one screw. The angles now sit in the normal range: HVA about 12 degrees and IMA about 7 degrees.',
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
                'metatarsal head translated laterally',
                'two screws crossing the osteotomy from the medial base of the first metatarsal into the head',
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
            { structure: 'first metatarsal', change: 'distal osteotomy; head translated laterally and fixed with screws' },
            { structure: 'proximal phalanx of the hallux', change: 'optional medial closing-wedge osteotomy fixed with one screw' },
            { structure: 'skin', change: 'a few stab incisions, each a few millimeters long, closed with stitches' },
          ],
          sourceIds: ['holme2020', 'flaherty2024', 'yousaf2023', 'ray2019'],
        },
        {
          id: 'w2',
          label: 'Week 2',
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
          label: 'Week 6',
          at: { value: 6, unit: 'week' },
          title: 'Bone healing under way',
          seeing:
            'Follow-up X-rays show the screws in place and the corrected angles held. The edges of the cuts are softer, and a faint haze of new bone, called callus, starts to bridge them. The bone has not fully joined yet.',
          means:
            'Healing is on track. Support from the surgical shoe or dressings usually lasts 6 to 12 weeks. Your surgeon tells you when to change to a wide, soft shoe.',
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
                'osteotomy edges less sharp, early bridging callus at the first metatarsal neck',
                'screws unchanged, no lucency around them',
                'HVA 12 degrees, IMA 7 degrees maintained',
              ],
            },
            { modality: 'xray', view: 'lateral weight-bearing', findings: ['early callus at the osteotomy', 'head position maintained'] },
          ],
          anatomy: [{ structure: 'first metatarsal osteotomy', change: 'early callus bridging the cut' }],
          sourceIds: ['schilde2021', 'orthoinfoBunionSurgery', 'medlineBunionDischarge'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'Bone joined across the cuts',
          seeing:
            'X-rays show solid bone across the cuts. The screws stay in place, and the angles are the same as on the day of surgery.',
          means:
            'In a study that X-rayed minimally invasive Akin cuts at 6 and 12 weeks, the bone had fully joined by 12 weeks. You build up walking and shoe choices step by step, as your surgeon advises. Full recovery often takes up to 6 months.',
          tasks: ['surgery-xray'],
          measures: [
            { id: 'hva', label: 'Hallux valgus angle (HVA)', value: 12, unit: 'deg', range: [0, 15], sourceIds: ['holme2020', 'ray2019'] },
            { id: 'ima', label: 'Intermetatarsal angle (IMA)', value: 7, unit: 'deg', range: [0, 9], sourceIds: ['holme2020', 'ray2019'] },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'DP weight-bearing',
              findings: ['osteotomy consolidated: trabeculae cross the cut', 'callus remodelling', 'screws intact', 'HVA 12 degrees, IMA 7 degrees'],
            },
            { modality: 'xray', view: 'sesamoid axial', findings: ['sesamoids closer to their normal position under the metatarsal head'] },
          ],
          anatomy: [{ structure: 'first metatarsal osteotomy', change: 'consolidated' }],
          sourceIds: ['schilde2021', 'orthoinfoBunionSurgery'],
        },
        {
          id: 'm12',
          label: 'Month 12',
          at: { value: 12, unit: 'month' },
          title: 'Bone remodelled',
          seeing:
            'The cut lines are hard to see now because the bone has remodelled. The angles sit at about HVA 12 degrees and IMA 7 degrees, close to what studies report a year after this type of surgery.',
          means:
            'Swelling can last 9 to 12 months. In a review of over 1,000 operations of this type, the bunion came back in about 2 in 100, and about 6 in 100 had a screw removed because it rubbed. Some people notice the big toe is stiffer than before.',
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
          sourceIds: ['holme2020', 'gonzalez2023', 'medlineBunionDischarge', 'flaherty2024'],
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
      label: 'Systematic review: classification of hallux valgus deformity. Archives of Orthopaedic and Trauma Surgery, 2024',
      pmid: '39259307',
      doi: '10.1007/s00402-024-05522-z',
      supports: 'Moderate hallux valgus is commonly defined as HVA 20-40 degrees and IMA 11-16 degrees; cut-offs vary between studies.',
    },
    {
      id: 'casf2023',
      label: 'Menz HB et al. Incidence and progression of hallux valgus. Arthritis Care & Research, 2023',
      pmid: '34268894',
      doi: '10.1002/acr.24754',
      supports: 'In 1,482 adults aged 50 and over followed for 7 years using self-rated line drawings, hallux valgus progression was identified in 33.6% (about 1 in 3).',
    },
    {
      id: 'reina2013',
      label: 'Reina M et al. Custom-made foot orthoses in female hallux valgus after one-year follow-up. Prosthetics and Orthotics International, 2013',
      pmid: '22691724',
      doi: '10.1177/0309364612447097',
      supports: 'In 54 women with mild to moderate hallux valgus, angles did not change significantly over 12 months in either the orthosis group or the untreated group.',
    },
    {
      id: 'torkki2001',
      label: 'Torkki M et al. Surgery vs orthosis vs watchful waiting for hallux valgus. JAMA, 2001',
      pmid: '11368700',
      doi: '10.1001/jama.285.19.2474',
      supports: 'Randomized trial of 209 people with painful bunions: orthoses reduced pain more than waiting at 6 months; at 1 year 83%, 46% and 24% of the surgery, orthosis and waiting groups felt improved.',
    },
    {
      id: 'roddy2018',
      label: 'Roddy E, Menz HB et al. Foot osteoarthritis phenotypes. Arthritis Care & Research, 2018',
      pmid: '29287314',
      doi: '10.1002/acr.23502',
      supports: 'Isolated first metatarsophalangeal joint osteoarthritis was associated with hallux valgus (odds ratio 2.96).',
    },
    {
      id: 'holme2020',
      label: 'Holme TJ et al. Third-generation minimally invasive chevron Akin osteotomy. Foot & Ankle International, 2020',
      pmid: '31522534',
      doi: '10.1177/1071100719874360',
      supports: 'At 12 months after MICA surgery, HVA improved from 32 to 12 degrees and IMA from 13 to 7 degrees; 4 of 40 had an Akin screw removed for irritation.',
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
      supports: '1,088 procedures, mean follow-up 23.8 months: HVA 31.4 to 11.1, IMA 13.4 to 7.3 degrees; complications 16.6%, recurrence 2.2%, hardware removal 6.2%, nonunion 0.4%.',
    },
    {
      id: 'schilde2021',
      label: 'Schilde S et al. Minimally invasive vs open Akin osteotomy. Foot & Ankle International, 2021',
      pmid: '33167697',
      doi: '10.1177/1071100720962411',
      supports: 'Radiographs at 1 day, 6 weeks and 12 weeks; bony consolidation of the minimally invasive Akin osteotomy was complete at 12 weeks.',
    },
    {
      id: 'flaherty2024',
      label: 'Minimally invasive chevron Akin osteotomy for hallux valgus correction. JBJS Essential Surgical Techniques, 2024',
      pmid: '38268770',
      doi: '10.2106/JBJS.ST.22.00021',
      supports: 'Technique: stab incisions, burr osteotomy, screw fixation, stitches, bunion dressing and offloading post-operative shoe; nonsurgical options include wide-toed shoes, bunion shields and toe spacers; stiffness counselled; complications 10-22%.',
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
      supports: 'Wide-toed shoes and felt or foam pads protect a bunion; contact a provider for pain that continues after self-care, signs of infection, pain not relieved by rest, or stiffness or loss of movement in the big toe.',
    },
    {
      id: 'karabicak2015',
      label: 'Karabicak GO et al. Short-term effects of kinesiotaping in hallux valgus. Journal of Manipulative and Physiological Therapeutics, 2015',
      pmid: '26435086',
      doi: '10.1016/j.jmpt.2015.09.001',
      supports: 'In 21 women with no comparison group, 10 days of kinesiotaping (renewed on days 3, 7 and 10) was followed by short-term reductions in pain.',
    },
  ],

  signoff: {
    status: 'pending',
    checklist: [
      'Grading used for the measures: normal HVA under 15 and IMA under 9 degrees; moderate HVA 20-40 and IMA 11-16 degrees (Ray 2019; 2024 classification review).',
      'Left-alone path: about 1 in 3 progression over 7 years (self-rated line drawings, adults 50 and over), no measurable angle change over 12 months untreated, and about 24 in 100 improved after a year on a waiting list. The year-7 values (HVA 36, IMA 15) are illustrative.',
      'Conservative path: X-rays drawn unchanged; orthoses relieved pain at 6 months; 46 in 100 improved at 1 year (Torkki 2001).',
      'Taping wording rests on one small uncontrolled study (Karabicak 2015), which also reported a small measured angle change after a month of taping; confirm the journey may say tape does not reverse a bunion.',
      'Surgery path matches the practice technique: distal first-metatarsal osteotomy with screws, Akin when needed, same-day walking in a surgical shoe, stitches out at about 2 weeks, X-rays at about 6 weeks, 3 months and 1 year.',
      'Week 6 callus and 12-week consolidation timing (Schilde 2021 measured minimally invasive Akin cuts fixed with wires) and the 12-month angles (Holme 2020).',
      'Complication figures shown: recurrence about 2 in 100, screw removal about 6 in 100 (Gonzalez 2023), swelling 9 to 12 months, and the warning signs to call about.',
    ],
  },
} satisfies Journey;
