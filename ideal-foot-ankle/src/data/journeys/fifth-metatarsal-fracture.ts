import type { Journey } from './types';

/**
 * Avulsion fracture of the base (tuberosity) of the fifth metatarsal, zone 1: left alone, and the
 * plan followed (X-ray to find the zone, protected weight bearing in a boot or stiff-soled shoe,
 * follow-up X-rays). A zone 2 (Jones) fracture is covered as a note in the plan, not as a path.
 * No surgery path.
 * Charted measures:
 * - average pain (0 to 10) and AOFAS midfoot score (0 to 100) at 0, 2, 4 and 8 weeks, from a
 *   trial of zone 1 fractures walked on as tolerated in a short plaster foot cast for 4 weeks
 *   (Piyapittayanun 2019; people with diabetes were excluded). The labels name the cast, because
 *   the plan shown uses a boot or stiff-soled shoe.
 * - gap at the break on X-ray: 1 mm, illustrative, within the displacement treated without
 *   surgery (3 mm or less, Bowes 2016).
 */
export default {
  id: 'fifth-metatarsal-fracture',
  title: 'Broken base of the fifth metatarsal: the months ahead, left alone or with a plan',
  services: ['fractures', 'digital-x-ray'],
  problemArea: {
    zone: 'outer midfoot',
    structures: [
      'fifth metatarsal base and tuberosity (the bump at the back of the long bone behind the little toe)',
      'fifth metatarsal–cuboid joint',
      'fourth–fifth intermetatarsal joint (where the fourth and fifth metatarsal bases meet)',
      'peroneus brevis tendon (the tendon on the outer ankle that attaches to the bump)',
      'lateral band of the plantar fascia (the tough band of tissue under the sole)',
    ],
    description:
      'The back end of the long bone on the outside of the foot. When the foot and ankle twist downward and inward, a tendon or the band of tissue under the sole, both attached to the bump at the base of this bone, can pull a fragment of bone away. This is an avulsion fracture, and it lies in zone 1, the very tip of the base. A break a little further along, where the base meets the shaft, is a zone 2 or Jones fracture.',
  },
  plan: {
    title: 'A typical plan for a zone 1 fifth metatarsal fracture',
    intro:
      'Your podiatrist takes X-rays to see exactly where the bone is broken, because the zone decides the plan. This page follows a zone 1 avulsion, the most common type. It heals well when the foot is protected in a walking boot or stiff-soled shoe and you walk on it as comfort allows, as your podiatrist directs. Follow-up X-rays check that the bone stays in place and joins. A zone 2 (Jones) fracture sits in an area with a poor blood supply, heals more slowly and less reliably, and is managed differently, usually with no weight on the foot for weeks. Your podiatrist will tell you which type you have.',
    tasks: [
      {
        id: 'fmf-xray',
        who: 'podiatrist',
        what:
          'Examine the foot, check the circulation and feeling in the toes, and take digital X-rays (top-down, angled and side views) to find exactly where the break is and whether the pieces have moved.',
        when: 'First visit',
        why: 'The zone and the position of the pieces decide the plan. Tuberosity (zone 1) fractures heal well; fractures just beyond the tuberosity heal less well. A step of more than 1 to 2 mm in the joint surface with the cuboid (the bone behind it), pieces more than about 3 mm apart, or a break through a large part of that joint may need a surgeon’s opinion.',
        sourceIds: ['hatch2007', 'bowes2016'],
      },
      {
        id: 'fmf-zone',
        who: 'podiatrist',
        what:
          'Tell you which zone the break is in. If it is a zone 2 (Jones) fracture, your plan changes: usually no weight on the foot in a cast for 6 to 8 weeks, closer follow-up, and a talk about surgery if the bone does not heal or you are a high-level athlete.',
        when: 'First visit',
        why: 'Jones fractures sit in an area with a poor blood supply, may take longer to heal and sometimes do not heal at all. Surgery is often needed when they do not heal.',
        sourceIds: ['bowes2016', 'hatch2007', 'orthoinfo-forefoot', 'bica2016'],
      },
      {
        id: 'fmf-protect',
        who: 'podiatrist',
        what:
          'Protect the foot in a walking boot or a stiff-soled shoe, or with a firm supportive dressing if the pain is mild.',
        when: 'From the first visit until walking is comfortable',
        why: 'Zone 1 fractures that have not moved heal well with protected weight bearing, from a cast to a firm dressing and a rigid shoe. One review advises a firm dressing at first, then a walking boot for about two weeks, with more walking as comfort allows. In one trial, a walking boot gave faster recovery of pain and function than a cast. In another, a soft dressing led to union sooner than a cast (33 days against 46).',
        sourceIds: ['bowes2016', 'hatch2007', 'orthoinfo-forefoot', 'bica2016'],
      },
      {
        id: 'fmf-walk',
        who: 'you',
        what:
          'Walk on the foot in the boot or shoe as comfort allows, as your podiatrist directs. Use crutches if you need them in the first days. Raise the foot and use ice to ease swelling.',
        when: 'From the first visit',
        why: 'Gradual weight bearing as tolerated, in a cast or walking boot, is the usual treatment. In a trial of zone 1 fractures walked on as tolerated in a short foot cast for 4 weeks, every fracture had joined by 8 weeks.',
        sourceIds: ['orthoinfo-forefoot', 'piyapittayanun2019'],
      },
      {
        id: 'fmf-health',
        who: 'you',
        what: 'Tell your podiatrist if you have diabetes, or anything else that slows healing.',
        when: 'First visit',
        why: 'Diabetes and obesity are linked with less favourable outcomes of metatarsal fractures, so your follow-up may be closer.',
        sourceIds: ['bowes2016'],
      },
      {
        id: 'fmf-xray-repeat',
        who: 'podiatrist',
        what: 'Repeat the X-ray (top-down and angled views) to check that the bone is lined up and healing.',
        when: 'At follow-up visits, as your podiatrist sets',
        why: 'Follow-up X-rays make sure that the bone is properly aligned and healing.',
        sourceIds: ['orthoinfo-forefoot'],
      },
      {
        id: 'fmf-wean',
        who: 'together',
        what: 'Move from the boot into a supportive everyday shoe, and build up how far you walk as comfort allows.',
        when: 'Once walking in the boot is comfortable, often by 3 to 6 weeks',
        why: 'Most tuberosity fractures heal enough to stop hurting in 3 to 6 weeks.',
        sourceIds: ['hatch2007', 'bica2016'],
      },
      {
        id: 'fmf-sport',
        who: 'together',
        what: 'Return to running and sport when your podiatrist confirms the bone has healed.',
        when: 'When your podiatrist confirms healing, usually after the bone has joined on X-ray',
        why: 'Metatarsal fractures usually heal enough for full weight bearing in 6 to 8 weeks; return to sport comes after that and may take longer. Going back to activity too soon raises the risk of injuring the foot again.',
        sourceIds: ['orthoinfo-forefoot'],
      },
      {
        id: 'fmf-warning',
        who: 'you',
        what:
          'Seek emergency care if your toes or foot become numb, cold, pale or blue. Call 911 for chest pain or sudden trouble breathing. Get urgent medical care for calf pain, swelling or warmth while you are in the boot, or for pain or tightness inside the boot that keeps getting worse. Call your podiatrist before your next visit if the pain is getting worse instead of better, or you cannot put any weight on the foot even in the boot.',
        when: 'Any time',
        why: 'A numb, cold or pale foot can mean a problem with the nerves or blood flow. Calf pain, swelling and warmth can be a blood clot in the leg, which is more likely when you move less after an injury; chest pain or trouble breathing can mean a clot has reached the lungs. Worsening pain can mean the pieces of bone have moved or the boot is too tight.',
        sourceIds: ['hatch2007', 'bowes2016', 'cdc-clots', 'orthoinfo-cast'],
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
        'No X-ray and no protection: you keep walking in your usual shoes. Many zone 1 breaks still heal, because they heal well even with simple care, but walking may hurt for longer. Without an X-ray, a Jones fracture or a break whose pieces have moved can be missed, and those need different care. Rarely, the bone does not join.',
      stages: [
        {
          id: 'w0',
          label: 'Day of the injury',
          at: { value: 0, unit: 'week' },
          title: 'The foot twists and the base of the bone breaks',
          seeing:
            'An X-ray, if one were taken, would show a thin dark line across the bump at the base of the fifth metatarsal, with the small piece pulled away by about a millimetre.',
          means:
            'A tendon or the band of tissue under the sole, both attached to the bump, has pulled a fragment of bone away. Without an X-ray you cannot tell this break from a Jones fracture, which needs different care.',
          feels: 'Pain and swelling on the outer edge of the foot, bruising, and pain when you walk.',
          likelihood: 'typical',
          measures: [
            {
              id: 'displacement',
              label: 'Gap at the break on X-ray (3 mm or less is usually treated without surgery)',
              value: 1,
              unit: 'mm',
              range: [0, 3],
              sourceIds: ['bowes2016'],
            },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'foot DP (dorsoplantar) and oblique',
              findings: [
                'transverse lucent line across the fifth metatarsal tuberosity, proximal to the fourth–fifth intermetatarsal joint (zone 1)',
                'line extends into the fifth metatarsal–cuboid joint',
                'fragment minimally displaced, about 1 mm, joint surface level',
                'lateral soft-tissue swelling',
              ],
            },
          ],
          anatomy: [
            { structure: 'fifth metatarsal tuberosity', change: 'avulsion fracture, fragment minimally displaced, about 1 mm' },
            { structure: 'peroneus brevis tendon and lateral band of plantar fascia', change: 'attached to the avulsed tuberosity fragment' },
            { structure: 'lateral midfoot soft tissues', change: 'swelling and bruising' },
          ],
          sourceIds: ['orthoinfo-forefoot', 'bowes2016', 'hatch2007'],
        },
        {
          id: 'w2',
          label: 'Week 2',
          at: { value: 2, unit: 'week' },
          title: 'Walking in ordinary shoes stays sore',
          seeing: 'An X-ray would show the break line still sharp and clear, with the fragment in the same place.',
          means:
            'Walking in ordinary shoes may stay sore. When a soft wrap is not enough, a hard-soled shoe, brace or cast is used to ease the pain.',
          feels: 'Pain on the outer foot with each step, and swelling at the end of the day.',
          likelihood: 'typical',
          measures: [
            {
              id: 'displacement',
              label: 'Gap at the break on X-ray (3 mm or less is usually treated without surgery)',
              value: 1,
              unit: 'mm',
              range: [0, 3],
              sourceIds: ['bowes2016'],
            },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'foot DP and oblique',
              findings: ['sharp lucent line across the fifth metatarsal tuberosity', 'no change in position'],
            },
          ],
          anatomy: [{ structure: 'fifth metatarsal tuberosity', change: 'fracture line unchanged, early repair at the edges' }],
          sourceIds: ['hatch2007'],
        },
        {
          id: 'w4',
          label: 'Week 4',
          at: { value: 4, unit: 'week' },
          title: 'Many of these breaks start to heal anyway',
          seeing: 'An X-ray would show the edges of the break blurring as new bone forms.',
          means:
            'Zone 1 breaks that have not moved heal well even with minimal care such as a soft wrap, so many are likely to heal without treatment, though this has not been studied directly. The pain may last longer than with protection.',
          likelihood: 'typical',
          measures: [
            {
              id: 'displacement',
              label: 'Gap at the break on X-ray (3 mm or less is usually treated without surgery)',
              value: 1,
              unit: 'mm',
              range: [0, 3],
              sourceIds: ['bowes2016'],
            },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'foot DP and oblique',
              findings: ['fracture margins blurring', 'faint new bone at the tuberosity'],
            },
          ],
          anatomy: [{ structure: 'fifth metatarsal tuberosity', change: 'early healing across the break' }],
          sourceIds: ['hatch2007', 'bowes2016'],
        },
        {
          id: 'w8',
          label: 'Week 8',
          at: { value: 8, unit: 'week' },
          title: 'Usually healing; a missed Jones fracture may not be',
          seeing: 'An X-ray would show new bone bridging much of the break.',
          means:
            'Most zone 1 breaks are joining by now. If the break was in fact a Jones fracture, missed because no X-ray was taken, it may take longer to heal or not heal at all, because that part of the bone has a poor blood supply.',
          likelihood: 'typical',
          imaging: [
            {
              modality: 'xray',
              view: 'foot DP and oblique',
              findings: ['bone bridging most of the tuberosity fracture', 'fracture line faint'],
            },
          ],
          anatomy: [{ structure: 'fifth metatarsal tuberosity', change: 'healing, mostly bridged' }],
          sourceIds: ['hatch2007', 'orthoinfo-forefoot'],
        },
        {
          id: 'm4',
          label: 'Month 4',
          at: { value: 4, unit: 'month' },
          title: 'Rarely, the bone does not join',
          seeing:
            'In the few breaks that do not join, an X-ray shows a gap that is still there, with smooth, white (sclerotic) edges.',
          means:
            'After non-surgical care, zone 1 breaks fail to join in about 0.5% to 1% of cases. How often this happens with no care at all has not been well studied. A break that does not join and keeps hurting may need surgery.',
          feels: 'Ongoing pain on the outer foot when walking, in the few whose break does not join.',
          likelihood: 'uncommon',
          imaging: [
            {
              modality: 'xray',
              view: 'foot DP and oblique',
              findings: ['persistent lucent line across the tuberosity', 'sclerotic, rounded fracture margins', 'no bridging bone'],
            },
          ],
          anatomy: [{ structure: 'fifth metatarsal tuberosity', change: 'nonunion with sclerotic margins' }],
          sourceIds: ['bowes2016'],
        },
      ],
    },
    {
      id: 'plan-followed',
      label: 'Plan followed',
      kind: 'treatment',
      adherence: 'full',
      services: ['fractures', 'digital-x-ray'],
      summary:
        'X-rays show a zone 1 break with the pieces in place. You walk in a boot or stiff-soled shoe as comfort allows, as your podiatrist directs, and follow-up X-rays check the healing. In a trial in which people walked in a short foot cast, pain fell quickly and every break had joined by 8 weeks.',
      stages: [
        {
          id: 'w0',
          label: 'First visit',
          at: { value: 0, unit: 'week' },
          title: 'X-rays find a zone 1 break; the foot goes into a boot',
          seeing:
            'X-rays show a thin dark line across the bump at the base of the fifth metatarsal, in zone 1, with the small piece pulled away by about a millimetre.',
          means:
            'The break is in the zone that heals well, and the pieces have not moved far apart, so it is treated without surgery. You walk in a boot as comfort allows. In a trial of people treated in a short foot cast, average pain at the start was about 7 out of 10.',
          feels: 'Pain and swelling on the outer edge of the foot. The boot makes walking easier.',
          tasks: ['fmf-xray', 'fmf-zone', 'fmf-protect', 'fmf-walk', 'fmf-health', 'fmf-warning'],
          measures: [
            {
              id: 'pain',
              label: 'Average pain, 0 to 10 (trial of zone 1 fractures walked on as tolerated in a short foot cast for 4 weeks)',
              value: 7.4,
              unit: 'score',
              range: [0, 10],
              sourceIds: ['piyapittayanun2019'],
            },
            {
              id: 'aofas',
              label: 'Foot function, AOFAS midfoot score, 0 to 100 (same trial, short foot cast for 4 weeks)',
              value: 33.6,
              unit: 'score',
              range: [0, 100],
              sourceIds: ['piyapittayanun2019'],
            },
            {
              id: 'displacement',
              label: 'Gap at the break on X-ray (3 mm or less is usually treated without surgery)',
              value: 1,
              unit: 'mm',
              range: [0, 3],
              sourceIds: ['bowes2016'],
            },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'foot DP (dorsoplantar) and oblique',
              findings: [
                'transverse lucent line across the fifth metatarsal tuberosity, proximal to the fourth–fifth intermetatarsal joint (zone 1)',
                'line extends into the fifth metatarsal–cuboid joint',
                'fragment minimally displaced, about 1 mm, joint surface level',
                'lateral soft-tissue swelling',
              ],
            },
          ],
          anatomy: [
            { structure: 'fifth metatarsal tuberosity', change: 'avulsion fracture, fragment minimally displaced, about 1 mm' },
            { structure: 'peroneus brevis tendon and lateral band of plantar fascia', change: 'attached to the avulsed tuberosity fragment' },
            { structure: 'foot', change: 'walking boot applied (surface view only)' },
          ],
          sourceIds: ['bowes2016', 'hatch2007', 'piyapittayanun2019'],
        },
        {
          id: 'w2',
          label: 'Week 2',
          at: { value: 2, unit: 'week' },
          title: 'Pain falls quickly',
          seeing: 'A follow-up X-ray, if taken, shows the fragment in the same place and the break line still visible.',
          means:
            'In the cast trial, average pain fell from about 7 out of 10 to about 2 out of 10 by 2 weeks, and foot function roughly doubled. The bone is still healing, so keep the boot on as your podiatrist directs.',
          feels: 'Walking in the boot is much more comfortable.',
          tasks: ['fmf-walk', 'fmf-protect', 'fmf-xray-repeat', 'fmf-warning'],
          measures: [
            {
              id: 'pain',
              label: 'Average pain, 0 to 10 (trial of zone 1 fractures walked on as tolerated in a short foot cast for 4 weeks)',
              value: 2,
              unit: 'score',
              range: [0, 10],
              sourceIds: ['piyapittayanun2019'],
            },
            {
              id: 'aofas',
              label: 'Foot function, AOFAS midfoot score, 0 to 100 (same trial, short foot cast for 4 weeks)',
              value: 68.2,
              unit: 'score',
              range: [0, 100],
              sourceIds: ['piyapittayanun2019'],
            },
            {
              id: 'displacement',
              label: 'Gap at the break on X-ray (3 mm or less is usually treated without surgery)',
              value: 1,
              unit: 'mm',
              range: [0, 3],
              sourceIds: ['bowes2016'],
            },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'foot DP and oblique',
              findings: ['lucent line across the fifth metatarsal tuberosity', 'fragment position unchanged', 'less soft-tissue swelling'],
            },
          ],
          anatomy: [{ structure: 'fifth metatarsal tuberosity', change: 'early repair at the fracture edges' }],
          sourceIds: ['piyapittayanun2019', 'orthoinfo-forefoot'],
        },
        {
          id: 'w4',
          label: 'Week 4',
          at: { value: 4, unit: 'week' },
          title: 'Out of the boot, into a supportive shoe',
          seeing: 'The X-ray shows the edges of the break blurring as new bone forms.',
          means:
            'Most tuberosity fractures stop hurting in 3 to 6 weeks. In the cast trial, average pain was under 1 out of 10 at 4 weeks. You move into a supportive everyday shoe and build up walking.',
          feels: 'Little or no pain with everyday walking.',
          tasks: ['fmf-wean', 'fmf-xray-repeat', 'fmf-warning'],
          measures: [
            {
              id: 'pain',
              label: 'Average pain, 0 to 10 (trial of zone 1 fractures walked on as tolerated in a short foot cast for 4 weeks)',
              value: 0.6,
              unit: 'score',
              range: [0, 10],
              sourceIds: ['piyapittayanun2019'],
            },
            {
              id: 'aofas',
              label: 'Foot function, AOFAS midfoot score, 0 to 100 (same trial, short foot cast for 4 weeks)',
              value: 82.7,
              unit: 'score',
              range: [0, 100],
              sourceIds: ['piyapittayanun2019'],
            },
            {
              id: 'displacement',
              label: 'Gap at the break on X-ray (3 mm or less is usually treated without surgery)',
              value: 1,
              unit: 'mm',
              range: [0, 3],
              sourceIds: ['bowes2016'],
            },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'foot DP and oblique',
              findings: ['fracture margins blurring', 'early callus at the tuberosity', 'fragment position unchanged'],
            },
          ],
          anatomy: [{ structure: 'fifth metatarsal tuberosity', change: 'early bridging bone' }],
          sourceIds: ['hatch2007', 'piyapittayanun2019'],
        },
        {
          id: 'w8',
          label: 'Week 8',
          at: { value: 8, unit: 'week' },
          title: 'The bone has joined',
          seeing: 'The X-ray shows new bone bridging the break.',
          means:
            'In the cast trial, every fracture had joined on X-ray by 8 weeks, and foot function scores were close to normal. Studies differ on timing: in one series, full bony union on X-ray took 3.7 months on average, so the X-ray can lag behind how the foot feels. You return to sport when your podiatrist confirms healing.',
          feels: 'Normal walking. Running and sport build up from here.',
          tasks: ['fmf-sport', 'fmf-xray-repeat'],
          measures: [
            {
              id: 'pain',
              label: 'Average pain, 0 to 10 (trial of zone 1 fractures walked on as tolerated in a short foot cast for 4 weeks)',
              value: 0.1,
              unit: 'score',
              range: [0, 10],
              sourceIds: ['piyapittayanun2019'],
            },
            {
              id: 'aofas',
              label: 'Foot function, AOFAS midfoot score, 0 to 100 (same trial, short foot cast for 4 weeks)',
              value: 98.1,
              unit: 'score',
              range: [0, 100],
              sourceIds: ['piyapittayanun2019'],
            },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'foot DP and oblique',
              findings: ['bone bridging the tuberosity fracture', 'fracture line faint', 'joint surfaces congruent'],
            },
          ],
          anatomy: [{ structure: 'fifth metatarsal tuberosity', change: 'united' }],
          sourceIds: ['piyapittayanun2019', 'bowes2016', 'orthoinfo-forefoot'],
        },
        {
          id: 'm4',
          label: 'Month 4',
          at: { value: 4, unit: 'month' },
          title: 'Fully healed',
          seeing: 'The X-ray shows the break line gone and the bump at the base reshaped to a smooth outline.',
          means:
            'Zone 1 breaks treated without surgery heal well, and failure to join is rare, at about 0.5% to 1%.',
          tasks: ['fmf-sport'],
          imaging: [
            {
              modality: 'xray',
              view: 'foot DP and oblique',
              findings: ['no visible fracture line', 'remodelled tuberosity with smooth cortex'],
            },
          ],
          anatomy: [{ structure: 'fifth metatarsal tuberosity', change: 'healed and remodelled' }],
          sourceIds: ['bowes2016'],
        },
      ],
    },
  ],
  caveat:
    'Your podiatrist will set your own plan and timeline. Healing times vary. This page shows a typical course from published studies for a zone 1 break, not advice for you; a Jones fracture is treated differently. The X-rays are computer-generated illustrations, not a patient’s images.',
  sources: [
    {
      id: 'hatch2007',
      label: 'Hatch, Alsobrook and Clugston, Diagnosis and management of metatarsal fractures, Am Fam Physician 2007',
      pmid: '17910296',
      url: 'https://www.aafp.org/pubs/afp/issues/2007/0915/p817.html',
      supports:
        'Assess first for neurovascular compromise and open fractures; nondisplaced tuberosity avulsions need symptomatic care only (soft dressing; hard-soled shoe, brace or cast if too painful) with weight bearing as tolerated; most heal symptomatically in 3 to 6 weeks with radiographic union at about 8 weeks; refer displaced fractures, fractures with more than a 1 to 2 mm step-off on the articular surface with the cuboid, and nonunion; fractures distal to the tuberosity have a poorer prognosis; Jones fractures are treated with a non-weight-bearing cast for 6 to 8 weeks, or early fixation may be considered in athletes.',
    },
    {
      id: 'bowes2016',
      label: 'Bowes and Buckley, Fifth metatarsal fractures and current treatment, review, World J Orthop 2016',
      pmid: '28032031',
      doi: '10.5312/wjo.v7.i12.793',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5155254/',
      supports:
        'Zone 1 is the tuberosity avulsion, caused by forefoot supination with plantar flexion and the pull of the lateral band of the plantar fascia and the peroneus brevis; zone 2 the Jones fracture at the metaphyseal-diaphyseal junction; zone 1 fractures displaced more than 3 mm or involving more than 30% of the cubometatarsal joint are treated operatively, and a step-off of 2 mm or more has been suggested for fixation (Mehlhorn); nondisplaced zone 1 fractures are treated with protected weight bearing, from a short leg cast to an elastic dressing and rigid shoe, with nonunion rates of 0.5% to 1%; an air boot gave better early pain and function than a cast (Shahid); time to union 33 days with a soft dressing versus 46 days with a cast (Wiener); mean time to bony union for tuberosity fractures 3.7 months in one series (Konkel); acute zone 2 fractures are treated non-weight-bearing in a short leg cast for 6 to 8 weeks; fixation is considered for displaced fractures; female sex, diabetes and obesity are associated with adverse outcomes.',
    },
    {
      id: 'piyapittayanun2019',
      label: 'Piyapittayanun et al., foot cast versus short leg cast for zone 1 fifth metatarsal fractures, randomized trial, J Foot Ankle Res 2019',
      pmid: '31516558',
      doi: '10.1186/s13047-019-0359-5',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6734469/',
      supports:
        'In 72 patients with zone 1 (pseudo-Jones) fractures, in a plaster foot cast or short leg cast for 4 weeks and walked on as tolerated with crutches allowed (people with diabetes were excluded), the foot-cast group had mean pain (0 to 10) of 7.36 at baseline, 1.97 at 2 weeks, 0.58 at 4 weeks, 0.17 at 6 weeks and 0.08 at 8 weeks, and AOFAS midfoot scores of 33.6, 68.2, 82.7, 91.8 and 98.1; all fractures had united on X-ray by 8 weeks, with no nonunion.',
    },
    {
      id: 'orthoinfo-forefoot',
      label: 'American Academy of Orthopaedic Surgeons, OrthoInfo: Toe and forefoot fractures',
      url: 'https://www.orthoinfo.org/en/diseases--conditions/toe-and-forefoot-fractures/',
      supports:
        'The fifth metatarsal most often breaks at its base when the foot and ankle twist downward and inward and the ligament attached there pulls a fragment of bone away; pain, swelling and bruising are the main symptoms; treatment is gradual weightbearing as tolerated in a cast or walking boot, with elevation and ice; Jones fractures have a poor blood supply, may take longer to heal or not heal, and nonunion often needs surgery; metatarsal fractures usually heal enough for weightbearing in 6 to 8 weeks but may take longer; follow-up X-rays check alignment and healing; returning to activities too soon risks re-injury.',
    },
    {
      id: 'bica2016',
      label: 'Bica, Sprouse and Armen, Diagnosis and management of common foot fractures, Am Fam Physician 2016',
      pmid: '26926612',
      url: 'https://www.aafp.org/pubs/afp/issues/2016/0201/p183.html',
      supports:
        'A fifth metatarsal tuberosity avulsion fracture can be treated acutely with a compressive dressing, then a short leg walking boot for two weeks, with progressive mobility as tolerated; a Jones fracture needs at least 6 to 8 weeks in a short leg non-weight-bearing cast, and healing can take 10 to 12 weeks.',
    },
    {
      id: 'cdc-clots',
      label: 'US Centers for Disease Control and Prevention, About blood clots (venous thromboembolism)',
      url: 'https://www.cdc.gov/blood-clots/about/index.html',
      supports:
        'Signs of a clot in the leg include swelling, pain or tenderness, warmth, and redness or discoloration; see a doctor as soon as possible. Signs of a clot in the lungs include difficulty breathing, a fast or irregular heartbeat and chest pain that worsens with a deep breath; seek medical help immediately. Slow blood flow from limited movement is a risk factor.',
    },
    {
      id: 'orthoinfo-cast',
      label: 'American Academy of Orthopaedic Surgeons, OrthoInfo: care of casts and splints',
      url: 'https://www.orthoinfo.org/en/recovery/care-of-casts-and-splints/',
      supports:
        'Contact your doctor immediately for increased pain and the feeling that the splint or cast is too tight, numbness and tingling, burning and stinging, excessive swelling below the cast, or loss of active movement of the toes.',
    },
  ],
  signoff: {
    status: 'pending',
    checklist: [
      'Zone definitions and the zone 1 versus zone 2 (Jones) distinction, including the Jones note that it is usually treated non-weight-bearing in a cast for 6 to 8 weeks (Bowes 2016, Hatch 2007).',
      'Protected weight bearing in a walking boot or stiff-soled shoe as the default for a nondisplaced zone 1 break; confirm the practice’s usual device and follow-up X-ray schedule.',
      'Displacement thresholds: referral for displaced fractures or more than 1 to 2 mm of step-off at the joint with the cuboid (Hatch 2007); surgery for more than 3 mm of displacement or more than 30% of the cubometatarsal joint (Bowes 2016). The 1 mm gap shown is illustrative and charted against 0 to 3 mm.',
      'Pain and AOFAS figures at 0, 2, 4 and 8 weeks come from one trial using a short plaster foot cast for 4 weeks, not a boot, and the labels say so (Piyapittayanun 2019). Piyapittayanun 2019 excluded people with diabetes.',
      'Mechanism: the avulsed fragment is pulled by the lateral band of the plantar fascia and the peroneus brevis (Bowes 2016); OrthoInfo uses “ligament” loosely. Anatomy views attach both to the fragment.',
      'Walking boot for about two weeks after a compressive dressing for a tuberosity avulsion (Bica 2016), added in support of the boot shown.',
      'Union timing differs between sources: by 8 weeks (Piyapittayanun 2019, Hatch 2007) versus a mean of 3.7 months (Konkel, cited in Bowes 2016). Both are shown.',
      'Left-alone path: no source follows untreated zone 1 fractures; the text relies on these breaks healing with minimal care (Hatch 2007) and the 0.5% to 1% nonunion rate after non-surgical care (Bowes 2016). Confirm the wording.',
      'Warning signs match the fractures service page: emergency care for numb, cold, pale or blue toes or foot; 911 for chest pain or trouble breathing; urgent care for calf pain, swelling or warmth in the boot (possible blood clot, CDC) and for pain or tightness that keeps getting worse inside the boot (OrthoInfo cast care); worsening pain or unable to bear weight before the next visit.',
    ],
  },
} satisfies Journey;
