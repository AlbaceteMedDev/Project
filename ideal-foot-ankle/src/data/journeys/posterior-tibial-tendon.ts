import type { Journey } from './types';

/**
 * Posterior tibial tendinosis with early flattening of the arch (stage II, still flexible):
 * left alone versus a brace-or-orthotic and exercise plan.
 * The charted measure is the lateral talus-first metatarsal angle (Meary's angle) on a standing
 * X-ray: about 7 degrees in people without flat feet and about 21 degrees in adult flatfoot in
 * the source study. Values are illustrative inside that range.
 * Braces and orthotics support the arch; they do not reshape bones, so the plan path draws the
 * angle unchanged. Studies of the plan measured pain and function, not X-ray angles.
 */
export default {
  id: 'posterior-tibial-tendon',
  title: 'Posterior tibial tendon problems: the years ahead, left alone or with a plan',
  services: [
    'tendon-injuries',
    'tenex',
    'prp-injections',
    'shockwave-therapy',
    'laser-therapy',
    'kinesiology-taping',
    'diagnostic-ultrasound',
    'custom-orthotics',
  ],
  problemArea: {
    zone: 'arch',
    structures: [
      'posterior tibial tendon behind the medial malleolus (the inner ankle bone)',
      'posterior tibial tendon insertion on the navicular',
      'spring ligament (the ligament that holds up the head of the talus under the arch)',
      'medial longitudinal arch',
    ],
    description:
      'Pain and swelling along the inside of the ankle and arch, where the posterior tibial tendon runs behind the inner ankle bone to the arch. This tendon holds up the arch. When it is worn and painful, the arch can slowly flatten. Doctors now call the later stages progressive collapsing foot deformity.',
  },
  plan: {
    title: 'A typical plan for posterior tibial tendon problems',
    intro:
      'In the early stages, when the arch can still be pushed back into shape, the plan is support plus strength. You wear a brace or orthotic that holds the arch and heel, do exercises that strengthen the tendon, and cut back on load while it settles. A flared, very painful tendon may need a few weeks in a walking boot first. If pain and function do not improve, or the arch keeps dropping, your podiatrist talks with you about referral to a foot and ankle surgeon.',
    tasks: [
      {
        id: 'ptt-exam',
        who: 'podiatrist',
        what:
          'Check the tendon behind your inner ankle bone, look at your heel and arch from behind while you stand, and ask you to rise up onto the toes of one foot. A standing X-ray shows how far the arch has dropped. A diagnostic ultrasound can show the tendon itself if the picture is unclear.',
        when: 'First visit',
        why: 'The single-leg heel raise is the most reliable test. Ultrasound and MRI agreed on the tendon in 87% of cases in one study, but scan changes and symptoms do not always match.',
        sourceIds: ['ross2021', 'arnoldner2015', 'kohls2004'],
      },
      {
        id: 'ptt-boot',
        who: 'podiatrist',
        what: 'If the tendon is very painful and swollen, rest it in a removable walking boot or a below-knee cast.',
        when: 'For 4 to 8 weeks, only during an acute flare',
        why: 'A short period of rest lets a flared tendon settle before you rebuild strength.',
        sourceIds: ['kohls2004'],
      },
      {
        id: 'ptt-brace',
        who: 'podiatrist',
        what: 'Fit a short ankle-foot brace or a foot orthotic that supports the arch and holds the heel.',
        when: 'From the first weeks',
        why: 'In a study of early-stage tendon problems, a brace or orthotic with exercise helped 83% of people meet their goals.',
        sourceIds: ['alvarez2006', 'kohls2004'],
      },
      {
        id: 'ptt-wear',
        who: 'you',
        what: 'Wear the brace or orthotic every day, in shoes it fits into.',
        when: 'Every day, whenever you are on your feet',
        why: 'The support takes strain off the tendon while it gets stronger.',
        sourceIds: ['alvarez2006', 'kohls2004'],
      },
      {
        id: 'ptt-exercise',
        who: 'you',
        what:
          'Do your strengthening exercises: turn the foot inward against a resistance band, do heel raises, and stretch your calf, as your podiatrist shows you. Build up the number of repetitions over time.',
        when: 'As your plan sets, for about 12 weeks, then keep a home routine',
        why: 'In a trial, people who added resistance exercise to orthotics and stretching had less pain and better function than orthotics and stretching alone.',
        sourceIds: ['kulig2009', 'alvarez2006'],
      },
      {
        id: 'ptt-load',
        who: 'you',
        what:
          'Cut back on long walks, long periods of standing and impact sport while the tendon settles, then build back up step by step.',
        when: 'Until your podiatrist agrees you can build up',
        why: 'Tendon pain is closely tied to load: doing more than the tendon can handle keeps it sore.',
        sourceIds: ['ross2021', 'kohls2004'],
      },
      {
        id: 'ptt-review',
        who: 'together',
        what:
          'Check your single-leg heel raise, your pain, how far you can walk, and the shape of your arch, and adjust the brace and exercises.',
        when: 'At each follow-up visit',
        why: 'The single-leg heel raise is the most reliable way to follow this tendon over time.',
        sourceIds: ['ross2021', 'alvarez2006'],
      },
      {
        id: 'ptt-no-steroid',
        who: 'podiatrist',
        what: 'Avoid steroid injections around this tendon.',
        when: 'Throughout',
        why: 'A clinical review advises against them for a flared tendon and lists them as a risk factor for this problem.',
        sourceIds: ['kohls2004'],
      },
      {
        id: 'ptt-escalate',
        who: 'together',
        what:
          'If pain and function have not improved after a full course of brace and exercise, or the arch keeps dropping, talk about referral to a foot and ankle surgeon.',
        when: 'After a full course of brace and exercise, about 4 months in one study',
        why: 'Some people need surgery: in one study, 11% did.',
        sourceIds: ['alvarez2006'],
      },
      {
        id: 'ptt-warning',
        who: 'you',
        what:
          'Tell your podiatrist soon if your arch drops further, your heel tilts out more, new pain starts on the outside of the ankle, or you can no longer rise onto the toes of that foot.',
        when: 'Any time between visits',
        why: 'These can be signs that the foot is flattening further. Pain on the outside of the ankle can come from bones pressing together as the heel tilts.',
        sourceIds: ['kohls2004', 'ross2021'],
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
        'This tendon problem tends to progress slowly. Without support and strengthening, the arch can keep flattening over years, and in some people the flat foot becomes stiff. No study gives an exact rate, so the timing shown here is an illustration.',
      stages: [
        {
          id: 'w0',
          label: 'When the pain starts',
          at: { value: 0, unit: 'week' },
          title: 'The tendon thickens behind the ankle bone',
          seeing:
            'MRI across the ankle shows the posterior tibial tendon larger than the tendon beside it, with grey signal inside it and fluid in its sheath. Ultrasound shows the same thickening. A standing X-ray shows the arch a little low: the angle between the talus and the first metatarsal is about 10 degrees. In one study, people without flat feet averaged about 7 degrees and adults with flat feet about 21.',
          means:
            'The tendon is worn and irritated, which doctors call tendinosis. It still works, and the arch can still be pushed back into shape. This is an early stage.',
          feels: 'Aching along the inside of the ankle and arch, worse after walking or standing, with swelling behind the ankle bone.',
          likelihood: 'typical',
          measures: [
            {
              id: 'talus-first-metatarsal-angle',
              label: 'Arch angle on standing X-ray (talus to first metatarsal)',
              value: 10,
              unit: 'deg',
              range: [7.1, 21.1],
              sourceIds: ['younger2005'],
            },
          ],
          imaging: [
            {
              modality: 'mri',
              view: 'axial PD fat-sat at the level of the medial malleolus',
              findings: [
                'posterior tibial tendon enlarged relative to flexor digitorum longus',
                'intermediate intrasubstance signal (tendinosis)',
                'fluid in the tendon sheath (tenosynovitis)',
                'spring ligament normal',
              ],
            },
            {
              modality: 'us',
              view: 'short and long axis, posterior tibial tendon behind the medial malleolus',
              findings: ['thickened, hypoechoic tendon', 'loss of the fibrillar pattern', 'anechoic fluid in the sheath'],
            },
            {
              modality: 'xray',
              view: 'lateral, weight-bearing',
              findings: [
                'lateral talus-first metatarsal angle 10 degrees, apex plantar',
                'mild lowering of the medial arch',
                'no subtalar or talonavicular arthritis',
              ],
            },
          ],
          anatomy: [
            { structure: 'posterior tibial tendon, retromalleolar to navicular', change: 'thickened with tendinosis and sheath fluid' },
            { structure: 'spring ligament', change: 'normal' },
            { structure: 'medial longitudinal arch', change: 'mildly lowered, flexible' },
          ],
          sourceIds: ['younger2005', 'kohls2004', 'arnoldner2015', 'alvarez2006'],
        },
        {
          id: 'w6',
          label: 'Week 6',
          at: { value: 6, unit: 'week' },
          title: 'Pain with walking and standing',
          seeing: 'Scans look much the same. X-ray angle about 10 degrees.',
          means:
            'Without support or strengthening, the tendon keeps working under strain with every step. Pain usually follows how much you walk and stand.',
          likelihood: 'typical',
          measures: [
            {
              id: 'talus-first-metatarsal-angle',
              label: 'Arch angle on standing X-ray (talus to first metatarsal)',
              value: 10,
              unit: 'deg',
              range: [7.1, 21.1],
              sourceIds: ['younger2005'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'short axis, posterior tibial tendon behind the medial malleolus',
              findings: ['thickened, hypoechoic tendon', 'fluid in the sheath'],
            },
          ],
          anatomy: [{ structure: 'posterior tibial tendon', change: 'thickened with tendinosis' }],
          sourceIds: ['ross2021', 'younger2005'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'Rising onto your toes gets harder',
          seeing: 'Ultrasound: the tendon is still thick and dark. X-ray angle about 10 degrees.',
          means:
            'A weak tendon shows up as trouble rising onto the toes of that foot. A healthy foot can do a single-leg heel raise 8 to 10 times.',
          likelihood: 'typical',
          measures: [
            {
              id: 'talus-first-metatarsal-angle',
              label: 'Arch angle on standing X-ray (talus to first metatarsal)',
              value: 10,
              unit: 'deg',
              range: [7.1, 21.1],
              sourceIds: ['younger2005'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, posterior tibial tendon from the medial malleolus to the navicular',
              findings: ['thickened, hypoechoic tendon', 'fluid in the sheath'],
            },
          ],
          anatomy: [{ structure: 'posterior tibial tendon', change: 'thickened with tendinosis' }],
          sourceIds: ['kohls2004', 'ross2021', 'younger2005'],
        },
        {
          id: 'm6',
          label: 'Month 6',
          at: { value: 6, unit: 'month' },
          title: 'The arch may start to drop further',
          seeing:
            'X-ray angle about 11 degrees. Seen from behind, more of the small toes show on the outer side of the foot than normal, which doctors call the too-many-toes sign.',
          means:
            'In this condition the arch slowly collapses, the heel drifts outward and the front of the foot turns out. At this stage the foot can still be pushed back into shape.',
          likelihood: 'possible',
          measures: [
            {
              id: 'talus-first-metatarsal-angle',
              label: 'Arch angle on standing X-ray (talus to first metatarsal)',
              value: 11,
              unit: 'deg',
              range: [7.1, 21.1],
              sourceIds: ['younger2005'],
            },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'lateral, weight-bearing',
              findings: ['lateral talus-first metatarsal angle 11 degrees, apex plantar', 'lowered medial arch'],
            },
            {
              modality: 'surface',
              view: 'posterior standing view of both feet',
              findings: ['mild hindfoot valgus on the affected side', 'too-many-toes sign on the affected side'],
            },
          ],
          anatomy: [
            { structure: 'posterior tibial tendon', change: 'thickened with tendinosis' },
            { structure: 'hindfoot', change: 'mild valgus, flexible' },
            { structure: 'forefoot', change: 'mild abduction' },
          ],
          sourceIds: ['kohls2004', 'younger2005'],
        },
        {
          id: 'y1',
          label: 'Year 1',
          at: { value: 1, unit: 'year' },
          title: 'A flat foot that can still be corrected',
          seeing:
            'X-ray angle about 12 degrees. MRI shows a thicker tendon with a split along its length (a partial tear) and a thickened spring ligament under the arch.',
          means:
            'The spring ligament is often affected too. In one ultrasound study it measured 5.1 to 6.1 mm in people with this tendon problem, compared with 3.6 to 4.0 mm in healthy people.',
          likelihood: 'possible',
          measures: [
            {
              id: 'talus-first-metatarsal-angle',
              label: 'Arch angle on standing X-ray (talus to first metatarsal)',
              value: 12,
              unit: 'deg',
              range: [7.1, 21.1],
              sourceIds: ['younger2005'],
            },
          ],
          imaging: [
            {
              modality: 'mri',
              view: 'axial PD fat-sat at the level of the medial malleolus',
              findings: [
                'enlarged posterior tibial tendon with a longitudinal split (partial tear)',
                'fluid in the tendon sheath',
                'thickened superomedial spring ligament',
              ],
            },
            {
              modality: 'us',
              view: 'long axis, superomedial spring ligament over the talar head',
              findings: ['spring ligament 6.1 mm thick distally (normal about 3.6 mm)'],
            },
            {
              modality: 'xray',
              view: 'lateral and AP, weight-bearing',
              findings: [
                'lateral talus-first metatarsal angle 12 degrees, apex plantar',
                'AP: talar head uncovering at the talonavicular joint, mild forefoot abduction',
              ],
            },
          ],
          anatomy: [
            { structure: 'posterior tibial tendon', change: 'thickened, longitudinal partial tear' },
            { structure: 'spring ligament', change: 'thickened, lax' },
            { structure: 'medial longitudinal arch', change: 'lowered, still flexible' },
          ],
          sourceIds: ['mansour2008', 'kohls2004', 'younger2005', 'arnoldner2015'],
        },
        {
          id: 'y3',
          label: 'Year 3',
          at: { value: 3, unit: 'year' },
          title: 'In some people the flat foot becomes stiff',
          seeing:
            'X-ray angle about 16 degrees, with early wear in the joint below the ankle (the subtalar joint).',
          means:
            'In a later stage the flat foot becomes fixed: it can no longer be pushed back into shape, and the subtalar joint starts to wear. Pain can move to the outside of the ankle as bones press together. Not everyone reaches this stage.',
          likelihood: 'possible',
          measures: [
            {
              id: 'talus-first-metatarsal-angle',
              label: 'Arch angle on standing X-ray (talus to first metatarsal)',
              value: 16,
              unit: 'deg',
              range: [7.1, 21.1],
              sourceIds: ['younger2005'],
            },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'lateral, weight-bearing',
              findings: [
                'lateral talus-first metatarsal angle 16 degrees, apex plantar',
                'lowered calcaneal pitch',
                'early subtalar joint-space narrowing',
              ],
            },
            {
              modality: 'mri',
              view: 'coronal PD fat-sat through the hindfoot',
              findings: [
                'hindfoot valgus',
                'lateral impingement: crowding of the sinus tarsi and contact between the calcaneus and the fibula tip, with marrow edema',
                'attenuated posterior tibial tendon',
              ],
            },
          ],
          anatomy: [
            { structure: 'posterior tibial tendon', change: 'attenuated, partly torn' },
            { structure: 'subtalar joint', change: 'early degenerative change' },
            { structure: 'hindfoot', change: 'fixed valgus with lateral impingement under the fibula' },
          ],
          sourceIds: ['kohls2004', 'myerson2020', 'younger2005'],
        },
      ],
    },
    {
      id: 'plan-followed',
      label: 'Plan followed',
      kind: 'treatment',
      adherence: 'full',
      services: ['tendon-injuries', 'custom-orthotics', 'diagnostic-ultrasound'],
      summary:
        'You wear a brace or orthotic every day and do a strengthening programme for about three months, after a spell in a boot if the tendon is very sore. Most people in studies improved. The bones on X-ray look the same as at the start: the brace and orthotic support the arch, they do not reshape it.',
      stages: [
        {
          id: 'w0',
          label: 'First visit',
          at: { value: 0, unit: 'week' },
          title: 'Diagnosis, support and an exercise plan',
          seeing:
            'The tendon behind the inner ankle bone is thick, with fluid around it. On a standing X-ray, the angle between the talus and the first metatarsal is about 10 degrees.',
          means:
            'Your podiatrist confirms the problem with an exam and the single-leg heel raise, may use ultrasound to look at the tendon, and fits a brace or orthotic. If the tendon is very sore and swollen, a walking boot comes first.',
          tasks: ['ptt-exam', 'ptt-boot', 'ptt-brace', 'ptt-wear', 'ptt-load', 'ptt-no-steroid', 'ptt-warning'],
          measures: [
            {
              id: 'talus-first-metatarsal-angle',
              label: 'Arch angle on standing X-ray (talus to first metatarsal)',
              value: 10,
              unit: 'deg',
              range: [7.1, 21.1],
              sourceIds: ['younger2005'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'short and long axis, posterior tibial tendon behind the medial malleolus',
              findings: ['thickened, hypoechoic tendon', 'loss of the fibrillar pattern', 'anechoic fluid in the sheath'],
            },
            {
              modality: 'xray',
              view: 'lateral, weight-bearing',
              findings: ['lateral talus-first metatarsal angle 10 degrees, apex plantar', 'mild lowering of the medial arch'],
            },
          ],
          anatomy: [
            { structure: 'posterior tibial tendon', change: 'thickened with tendinosis and sheath fluid' },
            { structure: 'medial longitudinal arch', change: 'mildly lowered, flexible; supported by a foot orthotic or short articulated ankle-foot brace (surface view)' },
          ],
          sourceIds: ['ross2021', 'kohls2004', 'arnoldner2015', 'younger2005'],
        },
        {
          id: 'w6',
          label: 'Week 6',
          at: { value: 6, unit: 'week' },
          title: 'Support every day, strength work begins',
          seeing: 'Scans change little this early. X-ray angle about 10 degrees.',
          means:
            'If you needed a boot, it comes off after 4 to 8 weeks and the brace or orthotic takes over. Strength exercises build up from here.',
          tasks: ['ptt-wear', 'ptt-exercise', 'ptt-load', 'ptt-review', 'ptt-warning'],
          measures: [
            {
              id: 'talus-first-metatarsal-angle',
              label: 'Arch angle on standing X-ray (talus to first metatarsal)',
              value: 10,
              unit: 'deg',
              range: [7.1, 21.1],
              sourceIds: ['younger2005'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'short axis, posterior tibial tendon behind the medial malleolus',
              findings: ['thickened, hypoechoic tendon', 'fluid in the sheath'],
            },
          ],
          anatomy: [{ structure: 'posterior tibial tendon', change: 'thickened with tendinosis' }],
          sourceIds: ['kohls2004', 'kulig2009', 'younger2005'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'Less pain, better walking',
          seeing:
            'The pictures show the tendon much as before: studies of this plan measured pain and walking, not scans. X-ray angle about 10 degrees.',
          means:
            'After a 12-week programme of orthotics, stretching and resistance exercise, people in a trial had less pain and better function. Those who added resistance exercise improved most.',
          tasks: ['ptt-wear', 'ptt-exercise', 'ptt-load', 'ptt-review'],
          measures: [
            {
              id: 'talus-first-metatarsal-angle',
              label: 'Arch angle on standing X-ray (talus to first metatarsal)',
              value: 10,
              unit: 'deg',
              range: [7.1, 21.1],
              sourceIds: ['younger2005'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'short axis, posterior tibial tendon behind the medial malleolus',
              findings: ['thickened, hypoechoic tendon', 'no change claimed from treatment'],
            },
          ],
          anatomy: [{ structure: 'posterior tibial tendon', change: 'thickened with tendinosis (unchanged in the picture)' }],
          sourceIds: ['kulig2009', 'younger2005'],
        },
        {
          id: 'm6',
          label: 'Month 6',
          at: { value: 6, unit: 'month' },
          title: 'Most people reach their goals',
          seeing: 'X-ray angle about 10 degrees, the same as at the start.',
          means:
            'In one study, after a median of 10 therapy visits over about 4 months, 83% met their goals, including 50 single-leg heel raises with little or no pain, and 89% were satisfied.',
          tasks: ['ptt-wear', 'ptt-exercise', 'ptt-review', 'ptt-escalate'],
          measures: [
            {
              id: 'talus-first-metatarsal-angle',
              label: 'Arch angle on standing X-ray (talus to first metatarsal)',
              value: 10,
              unit: 'deg',
              range: [7.1, 21.1],
              sourceIds: ['younger2005'],
            },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'lateral, weight-bearing',
              findings: ['lateral talus-first metatarsal angle 10 degrees, unchanged from the first visit'],
            },
          ],
          anatomy: [{ structure: 'medial longitudinal arch', change: 'unchanged bone alignment; supported by the orthotic' }],
          sourceIds: ['alvarez2006', 'younger2005'],
        },
        {
          id: 'y1',
          label: 'Year 1',
          at: { value: 1, unit: 'year' },
          title: 'Living with the support',
          seeing: 'X-ray angle about 10 degrees, the same as at the start.',
          means:
            'The brace or orthotic supports the arch but does not change the bones. With orthotics, about two thirds of people have good to excellent outcomes, and some still need surgery: 11% in one study. Studies of this plan did not track X-ray angles over years, so keep up the exercises and watch for the warning signs.',
          tasks: ['ptt-wear', 'ptt-exercise', 'ptt-review', 'ptt-warning', 'ptt-escalate'],
          measures: [
            {
              id: 'talus-first-metatarsal-angle',
              label: 'Arch angle on standing X-ray (talus to first metatarsal)',
              value: 10,
              unit: 'deg',
              range: [7.1, 21.1],
              sourceIds: ['younger2005'],
            },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'lateral, weight-bearing',
              findings: ['lateral talus-first metatarsal angle 10 degrees, unchanged'],
            },
          ],
          anatomy: [{ structure: 'medial longitudinal arch', change: 'unchanged bone alignment; supported by the orthotic' }],
          sourceIds: ['kohls2004', 'alvarez2006', 'younger2005'],
        },
      ],
    },
  ],
  caveat:
    'Your podiatrist will set your own plan and timeline. This page shows a typical course from published studies, not advice for you. The scans are computer-generated illustrations, not a patient’s images.',
  sources: [
    {
      id: 'kohls2004',
      label: 'Kohls-Gatzoulis et al., tibialis posterior dysfunction, BMJ 2004',
      pmid: '15576744',
      doi: '10.1136/bmj.329.7478.1328',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC534847/',
      supports:
        'Progressive and chronic: untreated, the arch slowly collapses, the heel drifts into valgus and the forefoot abducts; stage II is passively correctable, stage III is fixed with subtalar degeneration; lateral hindfoot pain from fibular impingement; a normal foot can do a single heel rise 8 to 10 times; too-many-toes sign; acute stage treated with 4 to 8 weeks in a below-knee cast or removable boot; with orthoses two thirds have good to excellent outcomes; steroid injection is contraindicated and is a risk factor; standing radiographs assess deformity.',
    },
    {
      id: 'alvarez2006',
      label: 'Alvarez et al., orthosis and exercise for stage I and II tendon dysfunction, Foot Ankle Int 2006',
      pmid: '16442022',
      doi: '10.1177/107110070602700102',
      supports:
        'In 47 people with stage I or II dysfunction, a short articulated ankle-foot orthosis or foot orthosis with high-repetition and home exercise led, after a median of 10 therapy visits over a median of 4 months, to 83% successful outcomes (criteria included 50 single heel rises with minimal or no pain), 89% satisfied and 11% requiring surgery.',
    },
    {
      id: 'kulig2009',
      label: 'Kulig et al., orthoses and resistive exercise, randomised trial, Phys Ther 2009',
      pmid: '19022863',
      doi: '10.2522/ptj.20070242',
      supports:
        'Over a 12-week programme, orthoses with stretching reduced pain and disability; adding eccentric or concentric resistive exercise reduced pain further, with the eccentric group improving most.',
    },
    {
      id: 'myerson2020',
      label: 'Myerson et al., progressive collapsing foot deformity consensus, Foot Ankle Int 2020',
      pmid: '32856474',
      doi: '10.1177/1071100720950722',
      supports: 'Consensus renamed adult acquired flatfoot as progressive collapsing foot deformity, with hindfoot valgus, forefoot abduction and midfoot varus.',
    },
    {
      id: 'younger2005',
      label: 'Younger et al., radiographic assessment of adult flatfoot, Foot Ankle Int 2005',
      pmid: '16221454',
      doi: '10.1177/107110070502601006',
      supports:
        'The lateral talus-first metatarsal angle was 21.1 degrees in symptomatic adult flatfoot and 7.1 degrees in controls; talar head uncoverage on the AP view also differed.',
    },
    {
      id: 'mansour2008',
      label: 'Mansour et al., ultrasound of the spring ligament, Eur Radiol 2008',
      pmid: '18523776',
      doi: '10.1007/s00330-008-1047-1',
      supports:
        'The spring ligament measured 4 mm proximally and 3.6 mm distally in healthy volunteers, and 5.1 mm and 6.1 mm in posterior tibial tendinopathy; spring ligament abnormality is strongly associated with the tendon problem.',
    },
    {
      id: 'arnoldner2015',
      label: 'Arnoldner et al., ultrasound versus MRI in posterior tibial tendon dysfunction, Eur J Radiol 2015',
      pmid: '26037267',
      doi: '10.1016/j.ejrad.2015.05.021',
      supports:
        'High-resolution ultrasound and MRI agreed in 87% of cases; findings included tendinosis and partial tears; ultrasound was slightly more accurate than MRI against surgery.',
    },
    {
      id: 'ross2021',
      label: 'Ross et al., clinical tests of tibialis posterior tendinopathy, J Orthop Sports Phys Ther 2021',
      pmid: '33779216',
      doi: '10.2519/jospt.2021.9707',
      supports:
        'The single-leg heel raise was the most reliable clinical test and best related to ultrasound changes; clinical findings and ultrasound changes often did not match; tendinopathy is a load-related presentation.',
    },
  ],
  signoff: {
    status: 'pending',
    checklist: [
      'Arch angle: 10 degrees at diagnosis, drawn inside the published range of 7.1 degrees (no flatfoot) to 21.1 degrees (adult flatfoot) (Younger 2005).',
      'Left-alone progression drawn as 11 degrees at 6 months, 12 at 1 year and 16 at 3 years: illustrative, since no study gives a rate. Confirm this pace is reasonable to show.',
      'Plan path draws the angle unchanged because braces and orthotics do not reshape bones; no study here tracked angles over years. Confirm the wording on the year-one stage.',
      'Boot or cast for 4 to 8 weeks only in an acute flare (Kohls-Gatzoulis 2004).',
      'Brace or orthotic plus resistance exercise for about 12 weeks (Kulig 2009) and the 83% success, 89% satisfied, 11% surgery figures (Alvarez 2006).',
      'Two thirds good to excellent with orthoses (Kohls-Gatzoulis 2004).',
      'Spring ligament thickness figures from one ultrasound study (Mansour 2008).',
      'No steroid injection around the tendon.',
      'Shockwave, PRP, Tenex, laser and kinesiology taping are listed on the tendon page but no evidence for this tendon was found; they are left out of the plan. Confirm.',
      'Referral to a foot and ankle surgeon, not an in-practice reconstruction, when the plan does not help.',
    ],
  },
} satisfies Journey;
