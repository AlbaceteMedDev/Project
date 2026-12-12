import type { Journey } from './types';

/**
 * Posterior tibial tendon problems with an early, flexible flat foot (progressive collapsing foot
 * deformity, flexible; the old "stage II"): left alone versus a brace-or-orthotic and exercise plan.
 * The charted measure is Meary's angle (talus to first metatarsal) on a standing side X-ray, with the
 * same id and label as the flat-foot journey. Normal is 0 to 4 degrees (Noh 2024); the average in adult
 * acquired flat foot was about 10 degrees in one study (Xie 2014) and about 21 in another (Younger 2005).
 * The angle is drawn at 11 degrees on both paths up to year one: no study measured X-ray change with
 * or without support, and a change of a degree or two would not be a real, measurable difference.
 * A stiffer, flatter foot is shown only in an undated "later, in some people" stage on the left-alone
 * path, as an example. Studies of the plan measured pain and function, not X-ray angles.
 */
export default {
  id: 'posterior-tibial-tendon',
  title: 'Posterior tibial tendon problems: the years ahead, left alone or with a plan',
  services: [
    'tendon-injuries',
    'flat-feet-high-arches',
    'custom-orthotics',
    'digital-x-ray',
    'diagnostic-ultrasound',
    'tenex',
    'prp-injections',
    'shockwave-therapy',
    'laser-therapy',
    'kinesiology-taping',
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
      'Pain and swelling along the inside of the ankle and arch, where the posterior tibial tendon runs behind the inner ankle bone to the arch. This tendon helps hold up the arch. When it is worn and painful, the arch can slowly flatten. Doctors now call this condition progressive collapsing foot deformity.',
  },
  plan: {
    title: 'A typical plan for posterior tibial tendon problems',
    intro:
      'While the arch can still be pushed back into shape, the plan is support plus strength. You wear a brace or orthotic that holds the arch and heel, do exercises that strengthen the tendon, and cut back on load while it settles. A flared, very painful tendon may need a few weeks in a walking boot first. If pain and function do not improve, or the arch keeps dropping, your podiatrist talks with you about referral to a foot and ankle surgeon.',
    tasks: [
      {
        id: 'ptt-exam',
        who: 'podiatrist',
        what:
          'Check the tendon behind your inner ankle bone, look at your heel and arch from behind while you stand, and ask you to rise up onto the toes of one foot. A standing X-ray shows how far the arch has dropped. A diagnostic ultrasound can show the tendon itself if the picture is unclear.',
        when: 'First visit',
        why: 'The single-leg heel raise is the clinic test that clinicians agree on most, and it relates best to ultrasound changes. Ultrasound and MRI agreed on the tendon in 87% of cases in one study, but scan changes and symptoms do not always match.',
        sourceIds: ['ross2021', 'arnoldner2015', 'kohls2004'],
      },
      {
        id: 'ptt-boot',
        who: 'podiatrist',
        what:
          'If the tendon is very painful and swollen, rest it in a removable walking boot or a below-knee cast, and go over the warning signs to watch for while you wear it.',
        when: 'For 4 to 8 weeks, only during an acute flare',
        why: 'A short period of rest lets a flared tendon settle before you rebuild strength. Moving the leg less raises the chance of a blood clot, so it helps to know the signs.',
        sourceIds: ['kohls2004', 'cdc-clots'],
      },
      {
        id: 'ptt-boot-care',
        who: 'you',
        what:
          'While you wear the boot or cast, call your podiatrist’s office straight away if it feels too tight or the pain gets worse, the foot swells below it, or your toes tingle, burn, go numb or cannot move.',
        when: 'Every day while you wear the boot or cast',
        why: 'These can mean the boot or cast is pressing too hard and needs to be checked.',
        sourceIds: ['orthoinfo-cast'],
      },
      {
        id: 'ptt-brace',
        who: 'podiatrist',
        what: 'Fit a short ankle-foot brace or a foot orthotic that supports the arch and holds the heel.',
        when: 'From the first weeks, or when the boot comes off',
        why: 'In a study of early-stage tendon problems, a brace or orthotic with supervised exercise helped 83% of people meet their goals.',
        sourceIds: ['alvarez2006', 'kohls2004'],
      },
      {
        id: 'ptt-wear',
        who: 'you',
        what: 'Wear the brace or orthotic every day, in supportive lace-up shoes that it fits into.',
        when: 'Every day, whenever you are on your feet',
        why: 'The support takes strain off the tendon while it gets stronger.',
        sourceIds: ['alvarez2006', 'kohls2004'],
      },
      {
        id: 'ptt-exercise',
        who: 'you',
        what:
          'Do your strengthening exercises: turn the foot inward against a resistance band, do heel raises, and stretch your calf. Your podiatrist shows you the exercises or refers you to a physical therapist to guide them. Build up the number of repetitions over time.',
        when: 'As your plan sets, for about 12 weeks, then keep a home routine',
        why: 'In a small trial, orthotics with stretching eased pain and improved function over 12 weeks, and adding resistance exercise improved them a little more. In another study, people had about 10 therapy visits over about 4 months.',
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
        why: 'The single-leg heel raise is the clinic test that clinicians agree on most. A healthy foot can rise onto its toes 8 to 10 times in a row.',
        sourceIds: ['ross2021', 'kohls2004'],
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
        id: 'ptt-emergency',
        who: 'you',
        what:
          'Call 911 if you have chest pain that is worse when you breathe in, sudden trouble breathing, a fast or uneven heartbeat, or you cough up blood or faint.',
        when: 'Any time, and especially while you wear a boot or cast',
        why: 'Rarely, a blood clot from the leg travels to the lungs. That needs emergency care.',
        sourceIds: ['cdc-clots'],
      },
      {
        id: 'ptt-urgent',
        who: 'you',
        what:
          'Call your podiatrist or doctor the same day if your calf becomes swollen, painful, warm or red. If you have diabetes or numb feet and the foot becomes warm, red or swollen, or the arch drops quickly, keep weight off the foot and call the same day.',
        when: 'Any time between visits',
        why: 'Calf swelling and pain can be a blood clot in the leg, which needs checking soon. In people with diabetes or numb feet, a warm, swollen foot with a dropping arch can be Charcot foot, where the bones of the foot weaken and break down. It needs weight taken off the foot straight away and can be mistaken for a tendon problem.',
        sourceIds: ['cdc-clots', 'iwgdf-charcot2023'],
      },
      {
        id: 'ptt-warning',
        who: 'you',
        what:
          'Tell your podiatrist soon, before your next visit, if your arch drops further, your heel tilts out more, new pain starts on the outside of the ankle, you can no longer rise onto the toes of that foot, or the brace or orthotic rubs a blister or sore. If you have diabetes or numb feet, call about any sore the same day.',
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
        'This tendon problem tends to progress slowly and does not settle in everyone. Without support and strengthening, the arch can keep flattening over years, and in some people the flat foot becomes stiff. No study has followed people who had no treatment, and no study gives how fast this happens, so the timing shown here is an example.',
      stages: [
        {
          id: 'w0',
          label: 'When the pain starts',
          at: { value: 0, unit: 'week' },
          title: 'The tendon thickens behind the ankle bone',
          seeing:
            'MRI across the ankle shows the posterior tibial tendon more than twice the size of the tendon beside it, the mark radiologists use for a thickened tendon, with grey signal inside it and fluid in its sheath. Ultrasound shows the same thickening. On a standing side X-ray, Meary’s angle, the angle between the talus (the ankle bone) and the first metatarsal (the long bone behind the big toe), is about 11 degrees here. 0 to 4 degrees is normal.',
          means:
            'The tendon is worn and irritated, which doctors call tendinosis. It still works, and the arch can still be pushed back into shape. In one study of adults with this kind of flat foot, the average Meary’s angle was about 10 degrees.',
          feels: 'Aching along the inside of the ankle and arch, worse after walking or standing, with swelling behind the ankle bone.',
          likelihood: 'typical',
          measures: [
            {
              id: 'meary',
              label: 'Meary’s angle (talus to first metatarsal, standing side view)',
              value: 11,
              unit: 'deg',
              sourceIds: ['xie2014', 'noh2024'],
            },
          ],
          imaging: [
            {
              modality: 'mri',
              view: 'axial PD fat-sat at the level of the medial malleolus',
              findings: [
                'posterior tibial tendon more than twice the diameter of flexor digitorum longus',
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
                'Meary angle (lateral talus-first metatarsal) about 11 degrees, apex plantar (normal 0 to 4)',
                'mild lowering of the medial arch',
                'no subtalar or talonavicular arthritis',
              ],
            },
          ],
          anatomy: [
            { structure: 'posterior tibial tendon, retromalleolar to navicular', change: 'thickened to more than twice FDL, tendinosis and sheath fluid' },
            { structure: 'spring ligament', change: 'normal' },
            { structure: 'medial longitudinal arch', change: 'mildly lowered, flexible' },
          ],
          sourceIds: ['braito2016', 'xie2014', 'noh2024', 'kohls2004', 'arnoldner2015'],
        },
        {
          id: 'w6',
          label: 'Week 6',
          at: { value: 6, unit: 'week' },
          title: 'Pain with walking and standing',
          seeing: 'Scans look much the same. Meary’s angle about 11 degrees.',
          means:
            'Without support or strengthening, the tendon keeps working under strain with every step. Pain usually follows how much you walk and stand.',
          likelihood: 'typical',
          measures: [
            {
              id: 'meary',
              label: 'Meary’s angle (talus to first metatarsal, standing side view)',
              value: 11,
              unit: 'deg',
              sourceIds: ['xie2014', 'noh2024'],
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
          sourceIds: ['ross2021', 'xie2014', 'noh2024'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'Rising onto your toes gets harder',
          seeing: 'Ultrasound: the tendon is still thick and dark. Meary’s angle about 11 degrees.',
          means:
            'A weak tendon shows up as trouble rising onto the toes of that foot. A healthy foot can do a single-leg heel raise 8 to 10 times in a row; with a weak tendon you may manage only a few, or none.',
          likelihood: 'typical',
          measures: [
            {
              id: 'meary',
              label: 'Meary’s angle (talus to first metatarsal, standing side view)',
              value: 11,
              unit: 'deg',
              sourceIds: ['xie2014', 'noh2024'],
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
          sourceIds: ['kohls2004', 'ross2021', 'xie2014', 'noh2024'],
        },
        {
          id: 'm6',
          label: 'Month 6',
          at: { value: 6, unit: 'month' },
          title: 'Signs that the foot is flattening may appear',
          seeing:
            'Seen from behind, the heel may tilt outward and more of the small toes show on the outer side of the foot than normal, which doctors call the too-many-toes sign. The X-ray angle is drawn the same, about 11 degrees: the change shows first in how the foot looks and works.',
          means:
            'In this condition the arch can slowly collapse, the heel drifts outward and the front of the foot turns out. At this stage the foot can still be pushed back into shape. No study gives how fast this happens; the timing here is an example.',
          likelihood: 'possible',
          measures: [
            {
              id: 'meary',
              label: 'Meary’s angle (talus to first metatarsal, standing side view)',
              value: 11,
              unit: 'deg',
              sourceIds: ['xie2014', 'noh2024'],
            },
          ],
          imaging: [
            {
              modality: 'surface',
              view: 'posterior standing view of both feet',
              findings: ['mild hindfoot valgus on the affected side', 'too-many-toes sign on the affected side'],
            },
            {
              modality: 'xray',
              view: 'lateral, weight-bearing',
              findings: ['Meary angle about 11 degrees, unchanged', 'lowered medial arch'],
            },
          ],
          anatomy: [
            { structure: 'posterior tibial tendon', change: 'thickened with tendinosis' },
            { structure: 'hindfoot', change: 'mild valgus, flexible' },
            { structure: 'forefoot', change: 'mild abduction' },
          ],
          sourceIds: ['kohls2004', 'xie2014', 'noh2024'],
        },
        {
          id: 'y1',
          label: 'Year 1',
          at: { value: 1, unit: 'year' },
          title: 'A partial tear or a stretched spring ligament is possible',
          seeing:
            'MRI may show a split along the tendon (a partial tear) and a thickened spring ligament under the arch. Meary’s angle is drawn the same, about 11 degrees.',
          means:
            'As the problem progresses, at any stage, the tendon can split along its length and the spring ligament, which helps hold up the arch, can thicken and stretch. In one ultrasound study, this ligament was about 5 to 6 mm thick in people with this tendon problem, compared with about 4 mm in healthy people (averages at two points along the ligament). No study gives how fast this happens; the timing here is an example.',
          likelihood: 'possible',
          measures: [
            {
              id: 'meary',
              label: 'Meary’s angle (talus to first metatarsal, standing side view)',
              value: 11,
              unit: 'deg',
              sourceIds: ['xie2014', 'noh2024'],
            },
          ],
          imaging: [
            {
              modality: 'mri',
              view: 'axial PD fat-sat at the level of the medial malleolus',
              findings: [
                'posterior tibial tendon more than twice the diameter of flexor digitorum longus, with a longitudinal split (partial tear)',
                'fluid in the tendon sheath',
                'thickened superomedial spring ligament',
              ],
            },
            {
              modality: 'us',
              view: 'long axis, superomedial spring ligament over the talar head',
              findings: ['spring ligament about 6 mm thick distally (healthy average about 3.6 to 4 mm)'],
            },
            {
              modality: 'xray',
              view: 'lateral, weight-bearing',
              findings: ['Meary angle about 11 degrees, unchanged'],
            },
          ],
          anatomy: [
            { structure: 'posterior tibial tendon', change: 'thickened, longitudinal partial tear' },
            { structure: 'spring ligament', change: 'thickened' },
            { structure: 'medial longitudinal arch', change: 'lowered, still flexible' },
          ],
          sourceIds: ['mansour2008', 'kohls2004', 'braito2016', 'arnoldner2015', 'xie2014', 'noh2024'],
        },
        {
          id: 'later',
          label: 'Later, in some people',
          at: null,
          title: 'In some people the flat foot becomes stiff',
          seeing:
            'On X-ray the arch is lower, with early wear in the joint below the ankle (the subtalar joint). Meary’s angle is about 16 degrees here, drawn as an example; in one study of adults with flat feet, the average was about 21 degrees.',
          means:
            'In a later stage the flat foot becomes fixed: it can no longer be pushed back into shape, and the subtalar joint starts to wear. Pain can move to the outside of the ankle as bones press together. Not everyone reaches this stage, and no study gives how long it takes.',
          likelihood: 'uncommon',
          measures: [
            {
              id: 'meary',
              label: 'Meary’s angle (talus to first metatarsal, standing side view)',
              value: 16,
              unit: 'deg',
              sourceIds: ['younger2005', 'noh2024'],
            },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'lateral, weight-bearing',
              findings: [
                'Meary angle about 16 degrees, apex plantar',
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
          sourceIds: ['kohls2004', 'myerson2020', 'younger2005', 'noh2024'],
        },
      ],
    },
    {
      id: 'plan-followed',
      label: 'Plan followed',
      kind: 'treatment',
      adherence: 'full',
      services: ['tendon-injuries', 'custom-orthotics', 'digital-x-ray', 'diagnostic-ultrasound'],
      summary:
        'You wear a brace or orthotic every day and do a strengthening programme for about three months, after a spell in a boot if the tendon is very sore. Most people in studies had less pain and walked better. The X-ray angle is drawn the same as at the start, as on the left-alone path up to year one: no study has shown whether a brace or orthotic stops the arch dropping. They support the arch; they do not reshape the bones. If your arch drops while you are on the plan, that is a reason to be seen.',
      stages: [
        {
          id: 'w0',
          label: 'First visit',
          at: { value: 0, unit: 'week' },
          title: 'Diagnosis, support and an exercise plan',
          seeing:
            'The tendon behind the inner ankle bone is thick, with fluid around it. On a standing side X-ray, Meary’s angle is about 11 degrees; 0 to 4 degrees is normal.',
          means:
            'Your podiatrist confirms the problem with an exam and the single-leg heel raise, may use ultrasound to look at the tendon, and fits a brace or orthotic. If the tendon is very sore and swollen, a walking boot comes first. You also go over the warning signs that need a call sooner.',
          tasks: [
            'ptt-exam',
            'ptt-boot',
            'ptt-boot-care',
            'ptt-brace',
            'ptt-wear',
            'ptt-load',
            'ptt-no-steroid',
            'ptt-emergency',
            'ptt-urgent',
            'ptt-warning',
          ],
          measures: [
            {
              id: 'meary',
              label: 'Meary’s angle (talus to first metatarsal, standing side view)',
              value: 11,
              unit: 'deg',
              sourceIds: ['xie2014', 'noh2024'],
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
              findings: ['Meary angle about 11 degrees, apex plantar (normal 0 to 4)', 'mild lowering of the medial arch'],
            },
          ],
          anatomy: [
            { structure: 'posterior tibial tendon', change: 'thickened with tendinosis and sheath fluid' },
            { structure: 'medial longitudinal arch', change: 'mildly lowered, flexible; supported by a foot orthotic or short articulated ankle-foot brace (surface view)' },
          ],
          sourceIds: ['ross2021', 'kohls2004', 'arnoldner2015', 'xie2014', 'noh2024'],
        },
        {
          id: 'w6',
          label: 'Week 6',
          at: { value: 6, unit: 'week' },
          title: 'Support every day, strength work begins',
          seeing: 'Scans change little this early. Meary’s angle about 11 degrees.',
          means:
            'If you needed a boot, it comes off after 4 to 8 weeks and the brace or orthotic takes over, in supportive lace-up shoes. Strength exercises build up from here.',
          tasks: ['ptt-boot-care', 'ptt-wear', 'ptt-exercise', 'ptt-load', 'ptt-review', 'ptt-urgent', 'ptt-warning'],
          measures: [
            {
              id: 'meary',
              label: 'Meary’s angle (talus to first metatarsal, standing side view)',
              value: 11,
              unit: 'deg',
              sourceIds: ['xie2014', 'noh2024'],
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
          sourceIds: ['kohls2004', 'kulig2009', 'xie2014', 'noh2024'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'Less pain, better walking',
          seeing:
            'The pictures show the tendon much as before: studies of this plan measured pain and walking, not scans. Meary’s angle about 11 degrees.',
          means:
            'In a small trial, a 12-week programme of orthotics and stretching eased pain and improved function, and people who added resistance exercise improved a little more.',
          tasks: ['ptt-wear', 'ptt-exercise', 'ptt-load', 'ptt-review', 'ptt-warning'],
          measures: [
            {
              id: 'meary',
              label: 'Meary’s angle (talus to first metatarsal, standing side view)',
              value: 11,
              unit: 'deg',
              sourceIds: ['xie2014', 'noh2024'],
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
          sourceIds: ['kulig2009', 'xie2014', 'noh2024'],
        },
        {
          id: 'm6',
          label: 'Month 6',
          at: { value: 6, unit: 'month' },
          title: 'Most people reach their goals',
          seeing: 'Meary’s angle about 11 degrees, drawn the same as at the start.',
          means:
            'In one study, after supervised exercise with a physical therapist, about 10 visits over about 4 months, 83% met their goals and 89% were satisfied. One goal was 50 single-leg heel raises with little or no pain. That was an endurance target built up over months; in the clinic test, a healthy foot manages 8 to 10 in a row.',
          tasks: ['ptt-wear', 'ptt-exercise', 'ptt-review', 'ptt-escalate', 'ptt-warning'],
          measures: [
            {
              id: 'meary',
              label: 'Meary’s angle (talus to first metatarsal, standing side view)',
              value: 11,
              unit: 'deg',
              sourceIds: ['xie2014', 'noh2024'],
            },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'lateral, weight-bearing',
              findings: ['Meary angle about 11 degrees, drawn unchanged from the first visit'],
            },
          ],
          anatomy: [{ structure: 'medial longitudinal arch', change: 'unchanged bone alignment; supported by the orthotic' }],
          sourceIds: ['alvarez2006', 'kohls2004', 'xie2014', 'noh2024'],
        },
        {
          id: 'y1',
          label: 'Year 1',
          at: { value: 1, unit: 'year' },
          title: 'Living with the support',
          seeing: 'Meary’s angle about 11 degrees, drawn the same as at the start.',
          means:
            'The brace or orthotic supports the arch but does not change the bones. With orthotics, about two thirds of people have good to excellent outcomes, and some still need surgery: 11% in one study. No study has shown whether bracing stops the arch dropping, so the angle is drawn unchanged only as an illustration. Keep up the exercises, and see your podiatrist if your arch drops, you can no longer rise onto your toes, or new pain starts on the outside of the ankle.',
          tasks: ['ptt-wear', 'ptt-exercise', 'ptt-review', 'ptt-warning', 'ptt-escalate'],
          measures: [
            {
              id: 'meary',
              label: 'Meary’s angle (talus to first metatarsal, standing side view)',
              value: 11,
              unit: 'deg',
              sourceIds: ['xie2014', 'noh2024'],
            },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'lateral, weight-bearing',
              findings: ['Meary angle about 11 degrees, drawn unchanged'],
            },
          ],
          anatomy: [{ structure: 'medial longitudinal arch', change: 'unchanged bone alignment; supported by the orthotic' }],
          sourceIds: ['kohls2004', 'alvarez2006', 'xie2014', 'noh2024'],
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
        'Progressive and chronic: untreated, the arch slowly collapses, the heel drifts into valgus and the forefoot abducts; stage II is passively correctable, stage III is fixed with subtalar degeneration; lateral hindfoot pain from fibular impingement; a normal foot can do a single heel rise 8 to 10 times; too-many-toes sign; acute stage treated with 4 to 8 weeks in a below-knee cast or removable boot; with orthoses two thirds have good to excellent outcomes; steroid injection is contraindicated and is a risk factor; standing radiographs assess deformity. No progression rate or timeline is given.',
    },
    {
      id: 'alvarez2006',
      label: 'Alvarez et al., orthosis and exercise for stage I and II tendon dysfunction, Foot Ankle Int 2006',
      pmid: '16442022',
      doi: '10.1177/107110070602700102',
      supports:
        'In 47 people with stage I or II dysfunction, a short articulated ankle-foot orthosis or foot orthosis with high-repetition and home exercise led, after a median of 10 physical therapy visits over a median of 4 months, to 83% successful outcomes (criteria included 50 single heel rises with minimal or no pain), 89% satisfied and 11% requiring surgery.',
    },
    {
      id: 'kulig2009',
      label: 'Kulig et al., orthoses and resistive exercise, randomised trial, Phys Ther 2009',
      pmid: '19022863',
      doi: '10.2522/ptj.20070242',
      supports:
        'In 36 people over a 12-week programme, all groups improved in pain and disability; the orthoses-and-eccentric-exercise group improved most and the orthoses-and-stretching-only group least. The abstract reports no between-group significance test.',
    },
    {
      id: 'myerson2020',
      label: 'Myerson et al., progressive collapsing foot deformity consensus, Foot Ankle Int 2020',
      pmid: '32856474',
      doi: '10.1177/1071100720950722',
      supports:
        'Consensus renamed the whole condition (adult acquired flatfoot) progressive collapsing foot deformity, with hindfoot valgus, forefoot abduction and midfoot varus, and judged earlier classification systems incomplete or outdated.',
    },
    {
      id: 'noh2024',
      label: 'Noh et al., automated angle measurement for flatfoot on weight-bearing lateral radiographs, Sci Rep 2024',
      pmid: '39117787',
      doi: '10.1038/s41598-024-69549-3',
      supports:
        'Meary’s angle is the angle between the talus and first metatarsal on a weight-bearing lateral radiograph; flatfoot is typically diagnosed when it exceeds 4 degrees; normal Meary’s angle 0 to 4 degrees.',
    },
    {
      id: 'xie2014',
      label: 'Xie et al., radiological parameters in adult acquired flatfoot (in Chinese), 2014',
      pmid: '25623314',
      supports:
        'In 85 feet with adult acquired flatfoot versus 90 normal feet, the lateral talus-first metatarsal angle was 10.0 ± 2.0 degrees versus −3.6 ± 1.0 degrees on weight-bearing radiographs.',
    },
    {
      id: 'younger2005',
      label: 'Younger et al., radiographic assessment of adult flatfoot, Foot Ankle Int 2005',
      pmid: '16221454',
      doi: '10.1177/107110070502601006',
      supports:
        'The lateral talus-first metatarsal angle was 21.1 ± 10.8 degrees in symptomatic adult flatfoot and 7.1 ± 10.7 degrees in controls.',
    },
    {
      id: 'braito2016',
      label: 'Braito et al., posterior tibial tendon on MRI and clinical findings, SpringerPlus 2016',
      pmid: '27625969',
      doi: '10.1186/s40064-016-3114-4',
      supports:
        'On MRI, tendinosis of the posterior tibial tendon was defined as thickening greater than twice the size of the flexor digitorum longus tendon, and tenosynovitis as fluid in the tendon sheath.',
    },
    {
      id: 'mansour2008',
      label: 'Mansour et al., ultrasound of the spring ligament, Eur Radiol 2008',
      pmid: '18523776',
      doi: '10.1007/s00330-008-1047-1',
      supports:
        'Mean spring ligament thickness was 4 mm proximally and 3.6 mm distally in healthy volunteers, and 5.1 mm and 6.1 mm in posterior tibial tendinopathy; spring ligament abnormality is strongly associated with the tendon problem. Cross-sectional.',
    },
    {
      id: 'arnoldner2015',
      label: 'Arnoldner et al., ultrasound versus MRI in posterior tibial tendon dysfunction, Eur J Radiol 2015',
      pmid: '26037267',
      doi: '10.1016/j.ejrad.2015.05.021',
      supports:
        'High-resolution ultrasound and MRI agreed in 87% of cases; findings included tendinosis and partial tears; ultrasound was slightly more accurate than MRI against surgery. Cross-sectional.',
    },
    {
      id: 'ross2021',
      label: 'Ross et al., clinical tests of tibialis posterior tendinopathy, J Orthop Sports Phys Ther 2021',
      pmid: '33779216',
      doi: '10.2519/jospt.2021.9707',
      supports:
        'The single-leg heel raise had the highest agreement between clinicians at a single assessment and best related to ultrasound changes; clinical findings and ultrasound changes often did not match; tendinopathy is a load-related presentation.',
    },
    {
      id: 'cdc-clots',
      label: 'US Centers for Disease Control and Prevention, About blood clots (venous thromboembolism)',
      url: 'https://www.cdc.gov/blood-clots/about/index.html',
      supports:
        'Signs of a clot in the leg include swelling, pain or tenderness, warmth, and redness or colour change; see a doctor as soon as possible. Signs of a clot in the lungs include trouble breathing, a fast or irregular heartbeat, chest pain that is worse with a deep breath, coughing up blood, and lightheadedness or fainting; seek help immediately. Limited movement, such as after an injury, raises the risk.',
    },
    {
      id: 'orthoinfo-cast',
      label: 'American Academy of Orthopaedic Surgeons, OrthoInfo: care of casts and splints',
      url: 'https://www.orthoinfo.org/en/recovery/care-of-casts-and-splints/',
      supports:
        'Contact your doctor for increased pain and the feeling that the cast or splint is too tight, numbness and tingling in the foot, burning and stinging, excessive swelling below the cast, or loss of active movement of the toes.',
    },
    {
      id: 'iwgdf-charcot2023',
      label: 'Wukich et al., IWGDF/ADA guideline on active Charcot neuro-osteoarthropathy in diabetes, Diabetes Metab Res Rev 2023',
      pmid: '37218537',
      doi: '10.1002/dmrr.3646',
      supports:
        'Active Charcot neuro-osteoarthropathy should be suspected in a person with diabetes and neuropathy who has a warm, red, swollen foot, and should be treated promptly with offloading to limit deformity.',
    },
  ],
  signoff: {
    status: 'pending',
    checklist: [
      'Measure renamed to the flat-foot journey’s Meary’s angle (id meary): normal 0 to 4 degrees (Noh 2024); drawn at 11 degrees, near the 10-degree average in adult acquired flat foot (Xie 2014). Confirm the value matches the case renderer and the flat-foot journey.',
      'Angle drawn the same on both paths up to year one; progression shown on the left-alone path in clinical signs (heel tilt, too-many-toes sign, fewer heel raises) and only at an undated “later, in some people” stage with an example angle of 16 degrees (Younger 2005 average 21). No study gives a rate. Confirm.',
      'Partial tear and spring ligament thickening described as possible at any stage, with averages of about 5 to 6 mm versus about 4 mm (Mansour 2008).',
      'Tendinosis on MRI described as more than twice the size of flexor digitorum longus (Braito 2016).',
      'Boot or cast for 4 to 8 weeks only in an acute flare (Kohls-Gatzoulis 2004), with cast-care signs (OrthoInfo) and blood clot signs (CDC). Supportive lace-up shoes with the brace or orthotic is stated as general care; confirm.',
      'Tiered warnings: 911 for chest pain or trouble breathing; same day for a swollen, painful calf, and for a warm, swollen foot or quickly dropping arch in diabetes or neuropathy (possible Charcot foot, IWGDF 2023); soon for arch dropping, heel tilt, outer-ankle pain, loss of heel raise or a brace sore.',
      'Exercise with a physical therapist by referral or from the podiatrist: about 10 visits over about 4 months, 83% success, 89% satisfied, 11% surgery (Alvarez 2006); resistance exercise “a little more” benefit in a 36-person trial (Kulig 2009).',
      'Healthy single-leg heel raise 8 to 10 times (Kohls-Gatzoulis 2004) versus the endurance goal of 50 (Alvarez 2006), explained together.',
      'Two thirds good to excellent with orthoses (Kohls-Gatzoulis 2004).',
      'No steroid injection around the tendon.',
      'Shockwave, PRP, Tenex, laser and kinesiology taping are listed on the tendon page but no evidence for this tendon was found; they are left out of the plan. Confirm.',
      'Referral to a foot and ankle surgeon, not an in-practice reconstruction, when the plan does not help.',
    ],
  },
} satisfies Journey;
