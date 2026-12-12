import type { Journey } from './types';

/**
 * Morton's neuroma in the third interspace (between the 3rd and 4th metatarsal heads): left alone,
 * and the plan followed (wider low-heeled shoes, a metatarsal pad just behind the metatarsal heads,
 * custom orthotics, review at 3 to 6 months). The plan eases pressure on the nerve; it does not
 * change what imaging shows, so the scans stay the same on both paths and only symptoms differ.
 * Charted measures:
 * - neuroma width across (transverse diameter): 5.6 mm, the mean of surgically proven symptomatic
 *   neuromas on MRI (range 4 to 8 mm). Held constant on both paths.
 * - fluid in the third intermetatarsal bursa: 4 mm, top of the 1 to 4 mm range seen in volunteers
 *   without symptoms; 3 mm or less is considered normal. Held constant and not drawn as bursitis.
 * - peak pressure under the metatarsal heads, as a percentage of walking without a pad: 100% left
 *   alone and 63% at the first visit, when the pad is fitted just behind the heads (678 to 427 kPa
 *   in one walking session in a pressure study of people with forefoot pain, not neuroma
 *   specifically). Not charted for the orthotic stages, because orthotic pressures were not
 *   measured. No range: the study gives two values, not a published range.
 */
export default {
  id: 'mortons-neuroma',
  title: 'Morton’s neuroma: the year ahead, left alone or with a plan',
  services: ['mortons-neuroma', 'custom-orthotics', 'diagnostic-ultrasound'],
  problemArea: {
    zone: 'ball of the foot',
    structures: [
      'third common plantar digital nerve (the nerve that runs between the 3rd and 4th toes)',
      '3rd and 4th metatarsal heads (the bones under the ball of the foot)',
      'deep transverse metatarsal ligament (a band that ties the metatarsal heads together)',
      'third intermetatarsal bursa (a small fluid-filled cushion between the metatarsal heads)',
    ],
    description:
      'The space between the 3rd and 4th metatarsal heads, under the ball of the foot. A nerve to the toes runs through it, just below a strong ligament. When the forefoot is squeezed, for example in narrow or high-heeled shoes, the nerve is pressed and thickens. This thickened nerve is a Morton’s neuroma. It is not a tumour.',
  },
  plan: {
    title: 'A typical plan for Morton’s neuroma',
    intro:
      'Your podiatrist confirms the diagnosis by examining the foot, with an ultrasound scan if there is doubt. The plan then takes pressure off the nerve: shoes with a wide toe box and a low heel, a small pad placed just behind the ball of the foot, and custom orthotics. These do not shrink the neuroma, so a scan looks the same afterwards; what changes is how often and how much it hurts. Orthotics help some people, not everyone. If the pain has not settled after a fair trial of about 3 to 6 months, you and your podiatrist talk about further options, such as an injection or, for some people, surgery.',
    tasks: [
      {
        id: 'mn-exam',
        who: 'podiatrist',
        what:
          'Examine the foot: press between the toes to find the sore spot, squeeze the forefoot, and check the feeling in the toes. Take a digital X-ray if a stress fracture or joint arthritis could be the cause.',
        when: 'First visit',
        why: 'The diagnosis rests mainly on the exam. An X-ray does not show a neuroma, but it can rule out a stress fracture or arthritis of the joints at the base of the toes.',
        sourceIds: ['orthoinfo-neuroma'],
      },
      {
        id: 'mn-ultrasound',
        who: 'podiatrist',
        what: 'Scan the space between the 3rd and 4th toes with diagnostic ultrasound if the exam leaves doubt.',
        when: 'First visit, if needed',
        why: 'Ultrasound is the preferred scan for a neuroma. It shows a dark oval swelling of the nerve. Neuromas that cause symptoms usually measure 5 mm or more across. In a review of 14 studies, ultrasound found about 9 in 10 neuromas confirmed at surgery, as many as MRI.',
        sourceIds: ['orthoinfo-neuroma', 'pollak1992', 'bignotti2015'],
      },
      {
        id: 'mn-mri',
        who: 'together',
        what:
          'An MRI scan is usually not needed. In some cases your podiatrist may order one at an imaging centre, for example when the cause of the pain is unclear.',
        when: 'Only if needed',
        why: 'A similar thickened nerve shows on MRI in about a third of people who have no pain at all, so any scan is read together with your symptoms.',
        sourceIds: ['orthoinfo-neuroma', 'zanetti1997', 'bencardino2000'],
      },
      {
        id: 'mn-shoes',
        who: 'you',
        what: 'Wear shoes with a wide toe box, a low heel and a soft sole. Avoid high heels and narrow, pointed shoes.',
        when: 'Every day, starting now',
        why: 'High heels force the toes into the toe box and narrow shoes squeeze the metatarsal heads together, which presses on the nerve.',
        sourceIds: ['orthoinfo-neuroma', 'acfas-neuroma'],
      },
      {
        id: 'mn-pad',
        who: 'podiatrist',
        what:
          'Place a metatarsal pad in your shoe or insert, just behind the ball of the foot (just behind the metatarsal heads), and check the position with you standing and walking.',
        when: 'First visit; adjusted at follow-up',
        why: 'The pad supports the arch across the forefoot and lessens pressure on the nerve. Position matters: in a pressure study, a pad just behind the metatarsal heads cut peak pressure under them by about a third, while a pad placed further back did not.',
        sourceIds: ['acfas-neuroma', 'hsi2005'],
      },
      {
        id: 'mn-orthotics',
        who: 'together',
        what: 'Have custom orthotics made with the metatarsal support built in, and wear them in your everyday shoes as your podiatrist directs.',
        when: 'Cast or scanned at an early visit; worn from when they arrive',
        why: 'Custom orthotics give the support needed to reduce pressure on the nerve. They help some people, not everyone: in a trial, 63% of people treated with shoe changes and orthoses had full or partial relief at 12 months, against 82% of those given a steroid injection.',
        sourceIds: ['acfas-neuroma', 'saygi2005'],
      },
      {
        id: 'mn-activity',
        who: 'you',
        what:
          'Cut back on activities that press repeatedly on the ball of the foot, such as running and jumping, until the pain settles. An ice pack on the sore spot can ease swelling.',
        when: 'During flare-ups',
        why: 'Repeated pressure on the neuroma keeps the nerve irritated.',
        sourceIds: ['acfas-neuroma'],
      },
      {
        id: 'mn-review',
        who: 'together',
        what:
          'Review how you are doing. If the pain has not improved, or keeps coming back, talk about further options, such as an injection or, for some people, surgery.',
        when: 'At about 3 months, and again by 6 months if needed',
        why: 'Surgery may be recommended if symptoms do not improve within 3 to 6 months. In a step-by-step programme of shoe changes and pads, then a steroid injection, then surgery for those still in pain, 85% felt better and 21% had surgery.',
        sourceIds: ['orthoinfo-neuroma', 'bennett1995', 'matthews2019'],
      },
      {
        id: 'mn-warning',
        who: 'you',
        what:
          'Seek emergency care for sudden severe pain, or a whole foot that turns cold, pale, blue or numb. Call your podiatrist promptly for redness, warmth, swelling or a sore on the foot, especially if you have diabetes or poor circulation. Call before your next visit if the pain becomes constant, the top of the foot swells, pressing on a bone hurts, or numbness becomes constant, spreads, or appears in both feet.',
        when: 'Any time',
        why: 'A cold, pale or numb foot can mean a blocked artery. With diabetes, a red, warm or painful foot can be an infection. Pain over a bone or swelling on top of the foot can point to a stress fracture or joint arthritis, and numbness in both feet to a different nerve problem (peripheral neuropathy); each needs its own check.',
        sourceIds: ['orthoinfo-neuroma', 'medlineplus-embolism', 'niddk-foot', 'niddk-neuropathy'],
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
        'No change in shoes and no treatment. At first the pain comes and goes with tight shoes and eases when you take them off. Over time it may come more often and last for days or weeks. Few studies have followed neuromas left untreated, so how often the pain settles by itself is not known.',
      stages: [
        {
          id: 'w0',
          label: 'When it starts',
          at: { value: 0, unit: 'week' },
          title: 'Burning between the 3rd and 4th toes in tight shoes',
          seeing:
            'An ultrasound would show a dark oval swelling of the nerve, about 5.6 mm across, between the 3rd and 4th metatarsal heads. An MRI would show the same swelling as a small grey teardrop shape below the ligament that ties the bones together.',
          means:
            'The nerve between the 3rd and 4th toes is thickened from being squeezed. At first, symptoms come only now and then, in narrow shoes or during certain activities.',
          feels:
            'Burning, tingling or numbness in the 3rd and 4th toes, or a feeling like a pebble under the ball of the foot. Taking the shoe off and rubbing the foot helps.',
          likelihood: 'typical',
          measures: [
            { id: 'neuroma-width', label: 'Neuroma width across', value: 5.6, unit: 'mm', range: [4, 8], sourceIds: ['zanetti1997', 'pollak1992'] },
            { id: 'bursa-fluid', label: 'Fluid in the third intermetatarsal bursa (up to 3 mm is considered normal; up to 4 mm was seen in people without symptoms)', value: 4, unit: 'mm', range: [1, 4], sourceIds: ['zanetti1997'] },
            {
              id: 'met-head-pressure',
              label: 'Peak pressure under the metatarsal heads, % of walking without a pad (one walking session, pressure study)',
              value: 100,
              unit: 'percent',
              sourceIds: ['hsi2005'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'short axis (coronal) through the 3rd intermetatarsal space at the metatarsal heads, plantar approach',
              findings: [
                'hypoechoic ovoid mass 5.6 mm transverse between the 3rd and 4th metatarsal heads',
                'mass plantar to the deep transverse metatarsal ligament',
                'small anechoic fluid in the intermetatarsal bursa dorsal to the mass',
              ],
            },
            {
              modality: 'mri',
              view: 'coronal T1 through the metatarsal heads',
              findings: [
                'low-to-intermediate signal teardrop-shaped mass, 5.6 mm transverse, in the 3rd intermetatarsal space',
                'mass plantar to the deep transverse metatarsal ligament',
                'metatarsal heads normal',
              ],
            },
            {
              modality: 'mri',
              view: 'coronal PD fat-sat through the metatarsal heads',
              findings: [
                'intermediate-to-low signal mass in the 3rd intermetatarsal space',
                'high-signal fluid in the 3rd intermetatarsal bursa, 4 mm transverse, dorsal to the mass',
                'no marrow edema in the metatarsal heads',
              ],
            },
          ],
          anatomy: [
            { structure: 'third common plantar digital nerve', change: 'perineural fibrotic thickening, 5.6 mm across' },
            { structure: 'third intermetatarsal bursa', change: 'small fluid collection, within the range seen without symptoms (not bursitis)' },
            { structure: '3rd and 4th metatarsal heads', change: 'normal' },
          ],
          sourceIds: ['zanetti1997', 'bencardino2000', 'pollak1992', 'acfas-neuroma'],
        },
        {
          id: 'w6',
          label: 'Week 6',
          at: { value: 6, unit: 'week' },
          title: 'It comes and goes',
          seeing: 'An ultrasound would look the same as at the start.',
          means:
            'Symptoms often ease for a while when you take off the shoe, rub the foot, or avoid the shoes and activities that set them off, then return when you go back to them.',
          feels: 'Good days and bad days, depending on your shoes and activity.',
          likelihood: 'typical',
          measures: [
            { id: 'neuroma-width', label: 'Neuroma width across', value: 5.6, unit: 'mm', range: [4, 8], sourceIds: ['zanetti1997', 'pollak1992'] },
            {
              id: 'met-head-pressure',
              label: 'Peak pressure under the metatarsal heads, % of walking without a pad (one walking session, pressure study)',
              value: 100,
              unit: 'percent',
              sourceIds: ['hsi2005'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'short axis (coronal) through the 3rd intermetatarsal space at the metatarsal heads, plantar approach',
              findings: ['unchanged hypoechoic ovoid mass 5.6 mm transverse', 'unchanged small bursal fluid'],
            },
          ],
          anatomy: [{ structure: 'third common plantar digital nerve', change: 'thickened, unchanged' }],
          sourceIds: ['acfas-neuroma', 'zanetti1997'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'Flare-ups may come more often',
          seeing: 'An ultrasound would look the same. A scan cannot show how much a neuroma hurts.',
          means:
            'Over time, symptoms may come more often and last for several days or weeks. This is described in patient information from foot and ankle surgeons; long-term studies of untreated neuromas are lacking.',
          feels: 'Pain that lingers after you take the shoe off.',
          likelihood: 'possible',
          imaging: [
            {
              modality: 'us',
              view: 'short axis (coronal) through the 3rd intermetatarsal space at the metatarsal heads, plantar approach',
              findings: ['unchanged hypoechoic ovoid mass 5.6 mm transverse'],
            },
          ],
          anatomy: [{ structure: 'third common plantar digital nerve', change: 'thickened, unchanged on imaging' }],
          sourceIds: ['acfas-neuroma'],
        },
        {
          id: 'm6',
          label: 'Month 6',
          at: { value: 6, unit: 'month' },
          title: 'Choosing shoes and activities around the pain',
          seeing: 'An MRI, if one were done, would show the same small mass between the 3rd and 4th metatarsal heads.',
          means:
            'Morton’s neuroma often limits the shoes people can wear and the time they can spend on their feet.',
          feels: 'You may avoid dress shoes, long walks or running.',
          likelihood: 'possible',
          measures: [
            { id: 'neuroma-width', label: 'Neuroma width across', value: 5.6, unit: 'mm', range: [4, 8], sourceIds: ['zanetti1997', 'pollak1992'] },
          ],
          imaging: [
            {
              modality: 'mri',
              view: 'coronal T1 through the metatarsal heads',
              findings: ['low-to-intermediate signal teardrop-shaped mass, 5.6 mm transverse, unchanged'],
            },
          ],
          anatomy: [{ structure: 'third common plantar digital nerve', change: 'thickened, unchanged on imaging' }],
          sourceIds: ['matthews2019', 'zanetti1997'],
        },
        {
          id: 'm12',
          label: 'Month 12',
          at: { value: 12, unit: 'month' },
          title: 'For many, still there a year on',
          seeing: 'The scan looks the same as on the first day.',
          means:
            'How often an untreated neuroma settles by itself is not known. Patient information from foot and ankle surgeons says symptoms tend to grow stronger over time, and the nerve changes can become permanent. Studies have not measured whether untreated neuromas grow, so the picture keeps the same size. Treatment can still help at this point.',
          feels: 'Burning or numbness that may last for days at a time.',
          likelihood: 'possible',
          measures: [
            { id: 'neuroma-width', label: 'Neuroma width across', value: 5.6, unit: 'mm', range: [4, 8], sourceIds: ['zanetti1997', 'pollak1992'] },
            {
              id: 'met-head-pressure',
              label: 'Peak pressure under the metatarsal heads, % of walking without a pad (one walking session, pressure study)',
              value: 100,
              unit: 'percent',
              sourceIds: ['hsi2005'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'short axis (coronal) through the 3rd intermetatarsal space at the metatarsal heads, plantar approach',
              findings: ['hypoechoic ovoid mass 5.6 mm transverse, unchanged', 'unchanged small bursal fluid'],
            },
          ],
          anatomy: [{ structure: 'third common plantar digital nerve', change: 'thickened; imaging shows no change in size' }],
          sourceIds: ['acfas-neuroma', 'orthoinfo-neuroma', 'zanetti1997'],
        },
      ],
    },
    {
      id: 'plan-followed',
      label: 'Plan followed',
      kind: 'treatment',
      adherence: 'full',
      services: ['mortons-neuroma', 'custom-orthotics', 'diagnostic-ultrasound'],
      summary:
        'You switch to wide, low-heeled shoes, wear a pad just behind the ball of the foot and then custom orthotics, and ease off high-impact activity during flare-ups. The neuroma looks the same on a scan, because the plan takes pressure off the nerve rather than shrinking it. Many people improve; in one trial, 63% had full or partial relief at a year with shoe changes and orthoses. If the pain does not settle in 3 to 6 months, further options, such as an injection or, for some people, surgery, are discussed.',
      stages: [
        {
          id: 'w0',
          label: 'First visit',
          at: { value: 0, unit: 'week' },
          title: 'Diagnosis, wider shoes and a pad',
          seeing:
            'Ultrasound shows a dark oval swelling of the nerve, about 5.6 mm across, between the 3rd and 4th metatarsal heads, with a little fluid in the cushion beside it.',
          means:
            'The exam and scan confirm a neuroma in the third space. Your podiatrist fits a pad just behind the ball of the foot and talks you through shoe choices. In a pressure study, a pad in this spot lowered peak pressure under the metatarsal heads to about 63% of what it was without a pad.',
          feels: 'The pad can feel odd at first, like a small bump under the foot.',
          tasks: ['mn-exam', 'mn-ultrasound', 'mn-mri', 'mn-shoes', 'mn-pad', 'mn-warning'],
          measures: [
            { id: 'neuroma-width', label: 'Neuroma width across', value: 5.6, unit: 'mm', range: [4, 8], sourceIds: ['zanetti1997', 'pollak1992'] },
            { id: 'bursa-fluid', label: 'Fluid in the third intermetatarsal bursa (up to 3 mm is considered normal; up to 4 mm was seen in people without symptoms)', value: 4, unit: 'mm', range: [1, 4], sourceIds: ['zanetti1997'] },
            {
              id: 'met-head-pressure',
              label: 'Peak pressure under the metatarsal heads with the pad just behind them, % of walking without a pad (one walking session, pressure study)',
              value: 63,
              unit: 'percent',
              sourceIds: ['hsi2005'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'short axis (coronal) through the 3rd intermetatarsal space at the metatarsal heads, plantar approach',
              findings: [
                'hypoechoic ovoid mass 5.6 mm transverse between the 3rd and 4th metatarsal heads',
                'mass plantar to the deep transverse metatarsal ligament',
                'small anechoic fluid in the intermetatarsal bursa dorsal to the mass',
              ],
            },
            {
              modality: 'mri',
              view: 'coronal PD fat-sat through the metatarsal heads (shown for education; usually not needed)',
              findings: [
                'intermediate-to-low signal mass in the 3rd intermetatarsal space',
                'high-signal fluid in the 3rd intermetatarsal bursa, 4 mm transverse, dorsal to the mass',
              ],
            },
          ],
          anatomy: [
            { structure: 'third common plantar digital nerve', change: 'perineural fibrotic thickening, 5.6 mm across' },
            { structure: 'third intermetatarsal bursa', change: 'small fluid collection, within the range seen without symptoms (not bursitis)' },
            { structure: 'forefoot', change: 'metatarsal pad just proximal to the 2nd to 4th metatarsal heads (surface view only)' },
          ],
          sourceIds: ['orthoinfo-neuroma', 'pollak1992', 'zanetti1997', 'hsi2005'],
        },
        {
          id: 'w6',
          label: 'Week 6',
          at: { value: 6, unit: 'week' },
          title: 'Custom orthotics, and less pressure on the nerve',
          seeing:
            'An ultrasound would look the same as at the first visit. The shoes, pad and orthotics take pressure off the nerve; they do not shrink it.',
          means:
            'The orthotics carry the metatarsal support into all your everyday shoes. How much they lower the pressure has not been measured in the way the pad was. Any relief shows up as fewer and milder flare-ups, not as a change on a scan.',
          feels: 'Flare-ups may be less frequent, especially in the new shoes.',
          tasks: ['mn-orthotics', 'mn-shoes', 'mn-pad', 'mn-activity', 'mn-warning'],
          measures: [
            { id: 'neuroma-width', label: 'Neuroma width across', value: 5.6, unit: 'mm', range: [4, 8], sourceIds: ['zanetti1997', 'pollak1992'] },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'short axis (coronal) through the 3rd intermetatarsal space at the metatarsal heads, plantar approach',
              findings: ['unchanged hypoechoic ovoid mass 5.6 mm transverse', 'unchanged small bursal fluid'],
            },
          ],
          anatomy: [
            { structure: 'third common plantar digital nerve', change: 'thickened, unchanged on imaging' },
            { structure: 'foot', change: 'custom orthotic with metatarsal support (surface view only)' },
          ],
          sourceIds: ['acfas-neuroma', 'zanetti1997', 'pollak1992'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'Review: is it settling?',
          seeing: 'The scan, if repeated, would look the same. The review is about your symptoms.',
          means:
            'You and your podiatrist look at how often it still hurts. If it has settled, you keep going with the shoes and orthotics. If it has not improved within 3 to 6 months, your podiatrist talks with you about further options, such as an injection or, for some people, surgery.',
          tasks: ['mn-review', 'mn-orthotics', 'mn-shoes', 'mn-activity'],
          measures: [
            { id: 'neuroma-width', label: 'Neuroma width across', value: 5.6, unit: 'mm', range: [4, 8], sourceIds: ['zanetti1997', 'pollak1992'] },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'short axis (coronal) through the 3rd intermetatarsal space at the metatarsal heads, plantar approach',
              findings: ['unchanged hypoechoic ovoid mass 5.6 mm transverse'],
            },
          ],
          anatomy: [{ structure: 'third common plantar digital nerve', change: 'thickened, unchanged on imaging' }],
          sourceIds: ['orthoinfo-neuroma', 'zanetti1997', 'pollak1992', 'bennett1995'],
        },
        {
          id: 'm6',
          label: 'Month 6',
          at: { value: 6, unit: 'month' },
          title: 'Living with fewer flare-ups',
          seeing: 'An MRI, if one were done, would still show the small mass between the 3rd and 4th metatarsal heads.',
          means:
            'For people who improve, the shoes, pad and orthotics remain part of daily life, because they work by keeping pressure off the nerve. If the pain has come back or never settled, further options, such as an injection or, for some people, surgery, are discussed now.',
          tasks: ['mn-orthotics', 'mn-shoes', 'mn-review'],
          measures: [
            { id: 'neuroma-width', label: 'Neuroma width across', value: 5.6, unit: 'mm', range: [4, 8], sourceIds: ['zanetti1997', 'pollak1992'] },
          ],
          imaging: [
            {
              modality: 'mri',
              view: 'coronal T1 through the metatarsal heads (shown for education; usually not needed)',
              findings: ['low-to-intermediate signal teardrop-shaped mass, 5.6 mm transverse, unchanged'],
            },
          ],
          anatomy: [{ structure: 'third common plantar digital nerve', change: 'thickened, unchanged on imaging' }],
          sourceIds: ['orthoinfo-neuroma', 'zanetti1997', 'bennett1995'],
        },
        {
          id: 'm12',
          label: 'Month 12',
          at: { value: 12, unit: 'month' },
          title: 'Many people have relief; the scan has not changed',
          seeing: 'The scan looks the same as on the first visit.',
          means:
            'In a trial, 63% of people treated with shoe changes and orthoses had full or partial relief at 12 months. In a programme that started with shoes and pads, then offered a steroid injection, then surgery for those still in pain, 85% felt better in the end and 21% had surgery. A neuroma on a scan is not a problem by itself: about a third of people without pain have one.',
          feels: 'Fewer and milder episodes for many people; ongoing pain for some.',
          tasks: ['mn-orthotics', 'mn-shoes', 'mn-review'],
          measures: [
            { id: 'neuroma-width', label: 'Neuroma width across', value: 5.6, unit: 'mm', range: [4, 8], sourceIds: ['zanetti1997', 'pollak1992'] },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'short axis (coronal) through the 3rd intermetatarsal space at the metatarsal heads, plantar approach',
              findings: ['hypoechoic ovoid mass 5.6 mm transverse, unchanged', 'unchanged small bursal fluid'],
            },
          ],
          anatomy: [{ structure: 'third common plantar digital nerve', change: 'thickened, unchanged on imaging' }],
          sourceIds: ['saygi2005', 'bennett1995', 'bencardino2000', 'zanetti1997', 'pollak1992'],
        },
      ],
    },
  ],
  caveat:
    'Your podiatrist will set your own plan and timeline. This page shows a typical course from published studies, not advice for you. The scans are computer-generated illustrations, not a patient’s images; if an MRI is ordered, it is done at an imaging centre.',
  sources: [
    {
      id: 'zanetti1997',
      label: 'Zanetti et al., Morton neuroma and intermetatarsal bursal fluid on MR images of 70 volunteers without symptoms, Radiology 1997',
      pmid: '9114115',
      doi: '10.1148/radiology.203.2.9114115',
      supports:
        'Presumed neuromas in 30% of volunteers without symptoms, 3 to 7 mm across (mean 4.5 mm), versus 4 to 8 mm (mean 5.6 mm) in symptomatic, surgically proven neuromas; MRI diagnosis may be relevant only at 5 mm or more; intermetatarsal bursal fluid 1 to 4 mm across, and 3 mm or less in the first three bursae is physiologic.',
    },
    {
      id: 'bencardino2000',
      label: 'Bencardino et al., Morton’s neuroma: is it always symptomatic?, AJR 2000',
      pmid: '10954445',
      doi: '10.2214/ajr.175.3.1750649',
      supports:
        'MRI criterion: a low-to-intermediate signal soft-tissue mass in the intermetatarsal space; 33% of patients without symptoms had one; mean transverse diameter 5.3 mm symptomatic versus 4.1 mm without symptoms; MRI findings must be correlated with symptoms.',
    },
    {
      id: 'pollak1992',
      label: 'Pollak et al., Sonographic analysis of Morton’s neuroma, J Foot Surg 1992',
      pmid: '1469213',
      supports:
        'Neuromas appear as hypoechoic densities on ultrasound; symptomatic neuromas are likely at least 5 mm in diameter; 95% of surgically excised neuromas were identified on ultrasound; resected neuromas averaged 6.2 mm on ultrasound.',
    },
    {
      id: 'bignotti2015',
      label: 'Bignotti et al., Ultrasound versus MRI for Morton neuroma, systematic review and meta-analysis, Eur Radiol 2015',
      pmid: '25809742',
      doi: '10.1007/s00330-015-3633-3',
      supports:
        'In a meta-analysis of 14 studies, all using surgery as the reference standard, ultrasound sensitivity was 0.91 and MRI sensitivity 0.90, with no significant difference.',
    },
    {
      id: 'hsi2005',
      label: 'Hsi, Kang and Lee, Optimum position of metatarsal pad in metatarsalgia for pressure relief, Am J Phys Med Rehabil 2005',
      pmid: '15973088',
      doi: '10.1097/01.phm.0000167680.70092.29',
      supports:
        'In ten people with metatarsalgia walking with a metatarsal pad in various positions, a pad whose peak pressure lay just proximal to the metatarsal head reduced peak metatarsal head pressure from 678 to 427 kPa (about 63% of baseline, a cut of about a third); a pad placed two sensors further back did not reduce it significantly. Orthotics were not tested.',
    },
    {
      id: 'saygi2005',
      label: 'Saygi et al., Morton neuroma: comparative results of two conservative methods, randomized trial, Foot Ankle Int 2005',
      pmid: '16045848',
      doi: '10.1177/107110070502600711',
      supports:
        'In 82 patients randomized to footwear modification with orthoses or steroid injection, 63% of the footwear group and 82% of the injection group had complete or partial pain relief at 12 months; the difference was not statistically significant at one year. The conclusion mentions shoe modifications with steroid injections at 6 months, so some in the footwear group may have had an injection before 12 months.',
    },
    {
      id: 'bennett1995',
      label: 'Bennett, Graham and Mauldin, Morton’s interdigital neuroma: a comprehensive treatment protocol, Foot Ankle Int 1995',
      pmid: '8749346',
      doi: '10.1177/107110079501601204',
      supports:
        'In 115 patients treated in stages (first education, footwear changes and metatarsal head relief; second a steroid and local anaesthetic injection; third surgical excision), 85% felt improved and 21% eventually needed surgical excision.',
    },
    {
      id: 'matthews2019',
      label: 'Matthews et al., non-surgical interventions for Morton’s neuroma, systematic review and meta-analysis, J Foot Ankle Res 2019',
      pmid: '30809275',
      doi: '10.1186/s13047-019-0320-7',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6375221/',
      supports:
        'Morton’s neuroma often causes significant pain that limits footwear choices and weight-bearing activities; no high-quality evidence for a gold-standard non-surgical treatment; corticosteroid injection had higher treatment success than footwear or padding.',
    },
    {
      id: 'orthoinfo-neuroma',
      label: 'American Academy of Orthopaedic Surgeons, OrthoInfo: Morton’s neuroma',
      url: 'https://www.orthoinfo.org/en/diseases--conditions/mortons-neuroma/',
      supports:
        'Diagnosis by exam; ultrasound is the preferred scan; MRI is usually not needed; X-rays may rule out a stress fracture or arthritis; wider shoes with a wide toe box, lower heels and a soft sole; custom inserts and metatarsal pads or bars; surgery may be recommended if symptoms do not improve within 3 to 6 months or come back; the condition typically responds well to orthotics, injections or surgery.',
    },
    {
      id: 'acfas-neuroma',
      label: 'American College of Foot and Ankle Surgeons, Foot Health Facts: Morton’s neuroma',
      url: 'https://www.foothealthfacts.org/conditions/morton-s-neuroma-(intermetatarsal-neuroma)',
      supports:
        'At first symptoms occur only occasionally with narrow shoes or aggravating activities and ease temporarily when the shoe is removed or the foot massaged; over time they progressively worsen and may persist for several days or weeks, becoming more intense as the neuroma enlarges and the nerve changes become permanent; high heels force the toes into the toe box; padding supports the metatarsal arch and lessens pressure on the nerve; ice reduces swelling; custom orthotics provide support; wear a wide toe box and avoid high heels; avoid repetitive pressure until it improves; surgery is considered when nonsurgical treatment has not helped.',
    },
    {
      id: 'medlineplus-embolism',
      label: 'MedlinePlus (US National Library of Medicine), Arterial embolism',
      url: 'https://medlineplus.gov/ency/article/001102.htm',
      supports:
        'A cold, pale, numb or painful arm or leg can be a sign of arterial embolism; go to the emergency room or call 911.',
    },
    {
      id: 'niddk-foot',
      label: 'National Institute of Diabetes and Digestive and Kidney Diseases, Diabetes and foot problems',
      url: 'https://www.niddk.nih.gov/health-information/diabetes/overview/preventing-problems/foot-problems',
      supports:
        'With diabetes, call your provider right away for a cut, blister or bruise that does not start to heal after a few days, or skin on the foot that becomes red, warm or painful, signs of a possible infection.',
    },
    {
      id: 'niddk-neuropathy',
      label: 'National Institute of Diabetes and Digestive and Kidney Diseases, Peripheral neuropathy',
      url: 'https://www.niddk.nih.gov/health-information/diabetes/overview/preventing-problems/nerve-damage-diabetic-neuropathies/peripheral-neuropathy',
      supports:
        'Peripheral neuropathy typically affects the feet and legs, can make them feel numb, and most of the time causes symptoms on both sides of the body.',
    },
  ],
  signoff: {
    status: 'pending',
    checklist: [
      'Left-alone course: no study follows untreated neuromas, and no study has measured how fast an untreated neuroma grows, so the size is held constant. The text relies on ACFAS patient information (comes and goes at first, may worsen and persist for days or weeks, nerve changes can become permanent; wording re-checked on the live page for this revision) and says plainly that how often it settles by itself is not known. Confirm.',
      'Neuroma size 5.6 mm (mean of symptomatic, surgically proven neuromas on MRI, range 4 to 8 mm, Zanetti 1997; resected neuromas averaged 6.2 mm on ultrasound, Pollak 1992) and bursal fluid 4 mm, labelled as within the 1 to 4 mm seen in people without symptoms, with 3 mm or less considered normal (Zanetti 1997); held constant on both paths because treatment does not change imaging.',
      'Neuromas on MRI in about a third of people without symptoms (Zanetti 1997, 30%; Bencardino 2000, 33%).',
      'Metatarsal pad position just behind the metatarsal heads and the 678 to 427 kPa pressure drop come from one walking session with a pad in ten people with metatarsalgia, not neuroma (Hsi 2005). The 63% is charted only at the first visit, when the pad is fitted; orthotic pressures were not measured.',
      '63% full or partial relief at 12 months with footwear and orthoses, against 82% with steroid injection (Saygi 2005). Check the full text: the abstract’s conclusion mentions injections at 6 months in the footwear group, so some in that group may have had an injection before the 12-month count. If so, reword to “some later had an injection”.',
      '85% felt better and 21% had surgery in a staged programme of shoes and pads, then a steroid injection, then surgery (Bennett 1995); the text names the injection stage.',
      'Review at 3 to 6 months with further options “such as an injection or, for some people, surgery” (OrthoInfo, Bennett 1995). Injections are not on the practice’s service list. Confirm whether the practice gives them or refers for them, and adjust the wording.',
      'Diagnostic ultrasound appearance (hypoechoic, usually 5 mm or more; Pollak 1992) and sensitivity about 0.91, equal to MRI, in a meta-analysis of 14 surgically confirmed studies (Bignotti 2015); MRI shown as education only, ordered at an imaging centre.',
      'Warning signs match the Morton’s neuroma service page: emergency care for sudden severe pain or a whole foot that is cold, pale, blue or numb (MedlinePlus); prompt call for redness, warmth, swelling or a sore, especially with diabetes (NIDDK); before the next visit for constant pain, swelling on top of the foot, bone tenderness, or numbness that is constant, spreading or in both feet (OrthoInfo, NIDDK).',
    ],
  },
} satisfies Journey;
