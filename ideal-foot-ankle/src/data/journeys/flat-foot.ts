import type { Journey } from './types';

/**
 * Flexible adult flat foot. Two paths share the same time points: left alone, and the
 * orthotic, shoe and strengthening plan followed. Bone angles on X-ray stay the same on both
 * paths: orthotics hold the arch up only while they are worn. A separate, uncommon stage
 * shows posterior tibial tendon trouble: a different condition, not shown to be caused by
 * leaving a flat foot untreated or prevented by the plan, which needs its own assessment.
 * The Meary's angle id, label and normal values match the posterior-tibial-tendon journey.
 */
export default {
  id: 'flat-foot',
  title: 'Flexible flat feet in adults: what can change over time, and what care changes',
  services: ['flat-feet-high-arches', 'custom-orthotics', 'kinesiology-taping', 'digital-x-ray'],

  problemArea: {
    zone: 'arch',
    structures: [
      'medial longitudinal arch (the arch along the inside of the foot)',
      'talus (ankle bone), navicular and first metatarsal, which form the top of the arch',
      'calcaneus (heel bone)',
      'posterior tibial tendon, which runs behind the inner ankle bone and helps hold up the arch',
      'spring ligament and plantar fascia under the arch',
      'calf muscles and Achilles tendon',
    ],
    description:
      'A flat foot has a low arch, so most of the sole touches the ground when you stand. In a flexible flat foot, the arch comes back when you sit or rise onto your toes. A low arch on its own is not a disease. Many adults have one, and most have no pain and need no treatment.',
  },

  plan: {
    title: 'A typical plan for flexible flat feet that ache',
    intro:
      'If your flat feet do not hurt, you do not need treatment. If they ache, care aims to support the arch and strengthen the muscles that hold it up. Orthotics support the arch while you wear them. They do not reshape the bones, so a standing X-ray without them looks the same as before.',
    tasks: [
      {
        id: 'f-xray',
        who: 'podiatrist',
        what: 'Watch you stand, walk and rise onto your toes to see whether the arch forms, and check how tight your calves are. If your feet hurt, take standing X-rays from the side (lateral) and from the top (DP) to measure the arch angles.',
        when: 'At your first visit.',
        why: 'An arch that forms on tiptoe means the flat foot is flexible. Standing X-rays show how the bones line up under your weight and whether there is arthritis.',
        sourceIds: ['medlineFlat'],
      },
      {
        id: 'f-shoes',
        who: 'you',
        what: 'Wear supportive, laced shoes, such as trainers, for long periods on your feet. Wear your orthotics in these shoes.',
        when: 'Every day, most of all on days with a lot of standing or walking.',
        why: 'Supportive shoes are part of the usual care for aching flat feet, and orthotics work best in laced shoes.',
        sourceIds: ['nhsChelwest', 'medlineFlat'],
      },
      {
        id: 'f-orthotic',
        who: 'together',
        what: 'Your podiatrist may fit custom orthotics, shoe inserts shaped to support your arch and steady your heel. You wear them in your everyday shoes.',
        when: 'From the fitting visit onward, whenever you are on your feet for long.',
        why: 'Orthotics hold the foot in a better position while you walk and stand in them. They do not change the shape of the bones: take them out and the arch is the same as before. In adults, reviews of small trials found a small and uncertain reduction in pain.',
        sourceIds: ['nhsChelwest', 'oerlemans2023', 'banwell2014'],
      },
      {
        id: 'f-exercise',
        who: 'you',
        what: 'Do foot-strengthening exercises your podiatrist shows you: the short-foot exercise (draw the ball of your foot toward your heel without curling your toes, which lifts the arch), exercises that strengthen the posterior tibial muscle, and calf stretches.',
        when: 'Strengthening about 3 days a week for about 6 weeks, as in the trial; calf stretches most days.',
        why: 'In a trial, 6 weeks of these exercises improved foot posture, meaning how the foot sits when you stand, more than insoles alone. X-ray angles were not measured in that trial. Tight calf muscles make the arch more likely to sag.',
        sourceIds: ['kirmizi2024', 'jia2024', 'nhsChelwest', 'medlineFlat'],
      },
      {
        id: 'f-tape',
        who: 'podiatrist',
        what: 'Tape the arch for a day with a lot of walking or sport, if you want to try it. This is optional.',
        when: 'Short term, during a flare or before orthotics are ready.',
        why: 'Firm arch taping lifts the arch right after it is put on, but the lift fades with activity. Stretchy kinesiology tape has not been shown to lift the arch; some people try it for comfort.',
        sourceIds: ['tang2021'],
      },
      {
        id: 'f-review',
        who: 'together',
        what: 'Check how your feet feel, how the orthotics fit and how the exercises are going, and adjust the plan.',
        when: 'At about 6 weeks and about 3 months.',
        why: 'Trials of exercise and insoles checked progress at 6 and 12 weeks.',
        sourceIds: ['kirmizi2024'],
      },
      {
        id: 'f-warning',
        who: 'you',
        what: 'If you have diabetes or numb feet, call the office the same day if a foot becomes warm, red or swollen, or changes shape, even if it does not hurt. Also call the same day for a sore, blister or broken callus, especially if you have diabetes or poor circulation. After an injury, if a foot looks out of shape or cannot take your weight, seek emergency care. Book a visit sooner if you get pain or swelling along the inside of the ankle that does not settle, find it hard to rise onto the toes of one foot, notice the arch on one foot drop lower than before, or have foot pain that keeps going.',
        when: 'Any time.',
        why: 'In a person with diabetes, a warm, red, swollen foot can be Charcot foot, in which the bones and joints of a numb foot weaken and break down and the foot changes shape; treatment starts as soon as it is suspected. A sore on the foot needs prompt care when you have diabetes. Inner-ankle pain, trouble rising onto tiptoe or a newly dropped arch can be signs of a problem with the posterior tibial tendon, which needs its own assessment and care.',
        sourceIds: ['iwgdfPractical', 'orthoinfoPCFD', 'medlineFlat', 'flores2019'],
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
        'Most flexible flat feet in adults cause no pain and need nothing. If yours ache after long days, the ache tends to come and go with how long you are on your feet. The sources used here give no long-term rate of change for a flexible flat foot that does not hurt. Some adults, more often women over 40, develop a separate tendon problem that lowers the arch further. It is shown as a separate, less common stage, and it can happen whether or not a flat foot is treated.',
      stages: [
        {
          id: 'w0',
          label: 'First visit',
          at: { value: 0, unit: 'week' },
          title: 'A low arch that comes back on tiptoe',
          seeing:
            'On a standing side X-ray, a line through the ankle bone (talus) and a line through the long bone behind the big toe (first metatarsal) meet at a slight downward angle at the arch. This is Meary’s angle, about 8 degrees here. The heel bone tilts up from the ground at about 18 degrees; this is the calcaneal pitch. When you rise onto your toes, the arch forms.',
          means:
            'A Meary’s angle of 0 to 4 degrees is normal, and above 4 counts as a flat arch. A calcaneal pitch of 17 to 32 degrees is usually counted as normal. In a study comparing adults with and without acquired flat feet, the pitch averaged about 23 degrees in normal feet and about 15 degrees in flat feet, so this heel, at about 18 degrees, sits at the low end of normal. Because the arch forms on tiptoe, this is a flexible flat foot. Most people with flat feet have no pain and need no treatment.',
          feels: 'Many people feel nothing. Some have tired or achy feet after long periods of standing.',
          likelihood: 'typical',
          measures: [
            { id: 'meary', label: 'Meary’s angle (talus to first metatarsal, standing side view)', value: 8, unit: 'deg', sourceIds: ['noh2024'] },
            { id: 'calcaneal-pitch', label: 'Calcaneal pitch (heel bone tilt, standing side view)', value: 18, unit: 'deg', range: [17, 32], sourceIds: ['noh2024', 'xie2014'] },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'lateral weight-bearing foot',
              findings: [
                'talar axis and first metatarsal axis meet with a mild plantar sag at the talonavicular joint (Meary angle about 8°)',
                'calcaneal pitch about 18°',
                'no arthritis',
              ],
            },
            {
              modality: 'xray',
              view: 'DP (AP) weight-bearing foot',
              findings: ['mild talonavicular uncoverage (navicular slightly lateral on the talar head)', 'forefoot slightly abducted', 'joint spaces normal'],
            },
            { modality: 'surface', view: 'medial foot standing and on tiptoe', findings: ['low medial arch when standing', 'arch forms when rising onto the toes'] },
          ],
          anatomy: [
            { structure: 'medial longitudinal arch', change: 'low when standing; forms on tiptoe' },
            { structure: 'talus', change: 'head tilted slightly down and in' },
            { structure: 'posterior tibial tendon', change: 'normal' },
            { structure: 'calf muscles', change: 'may be tight' },
          ],
          sourceIds: ['noh2024', 'xie2014', 'medlineFlat', 'nhsChelwest'],
        },
        {
          id: 'w6',
          label: 'Week 6',
          at: { value: 6, unit: 'week' },
          title: 'The same foot, the same angles',
          seeing: 'The X-ray is drawn the same as at the first visit. The arch still forms on tiptoe.',
          means:
            'A flexible flat foot does not change shape over weeks. Whether it aches depends mostly on how long you stand, walk or play sport.',
          feels: 'Achy arches after long days, if any.',
          likelihood: 'typical',
          measures: [
            { id: 'meary', label: 'Meary’s angle (talus to first metatarsal, standing side view)', value: 8, unit: 'deg', sourceIds: ['noh2024'] },
            { id: 'calcaneal-pitch', label: 'Calcaneal pitch (heel bone tilt, standing side view)', value: 18, unit: 'deg', range: [17, 32], sourceIds: ['noh2024', 'xie2014'] },
          ],
          imaging: [{ modality: 'xray', view: 'lateral weight-bearing foot', findings: ['unchanged from the first visit'] }],
          anatomy: [{ structure: 'medial longitudinal arch', change: 'unchanged; flexible' }],
          sourceIds: ['medlineFlat', 'noh2024'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'Still flexible, still much the same',
          seeing: 'The X-ray is unchanged. The arch still forms on tiptoe, and the inner ankle is not swollen.',
          means:
            'In a large US community study, a flat foot shape was linked to a somewhat higher chance of arch pain in men. Arch height alone does not decide how well a foot works, and a flexible flat foot that does not hurt needs no treatment.',
          likelihood: 'typical',
          measures: [
            { id: 'meary', label: 'Meary’s angle (talus to first metatarsal, standing side view)', value: 8, unit: 'deg', sourceIds: ['noh2024'] },
            { id: 'calcaneal-pitch', label: 'Calcaneal pitch (heel bone tilt, standing side view)', value: 18, unit: 'deg', range: [17, 32], sourceIds: ['noh2024', 'xie2014'] },
          ],
          imaging: [{ modality: 'xray', view: 'lateral weight-bearing foot', findings: ['unchanged from the first visit'] }],
          anatomy: [{ structure: 'medial longitudinal arch', change: 'unchanged; flexible' }],
          sourceIds: ['framingham2013', 'nhsChelwest', 'medlineFlat', 'noh2024'],
        },
        {
          id: 'later',
          label: 'A separate problem to watch for, usually after 40',
          at: null,
          title: 'A tendon problem can lower the arch further',
          seeing:
            'Pain and swelling run along the inside of the ankle, where the posterior tibial tendon passes, and it is hard to rise onto the toes of that foot. On a standing X-ray the arch is lower than before: here Meary’s angle is about 11 degrees and the calcaneal pitch about 15 degrees, drawn as an example. Your podiatrist may check the tendon with an ultrasound scan in the office, or refer you for an MRI scan; both show the tendon, which an X-ray does not.',
          means:
            'This is a different condition from a flexible flat foot. It is called posterior tibial tendon dysfunction, or progressive collapsing foot deformity (formerly adult acquired flatfoot). The posterior tibial tendon helps hold up the arch, and when it wears or tears, the arch can sag. It is more common in women and in people over 40. In a survey of women over 40 at one family practice in England, about 3 in 100 had it, and none had been diagnosed. That figure is for all the women surveyed, not only women with flat feet; the sources used here do not say how often a flexible flat foot leads to it. It can happen whether or not you wear orthotics, and the sources do not show that orthotics or exercises prevent it. Being seen early means it is assessed and treated sooner, with standing X-rays of the foot and ankle, and most people improve without surgery. The posterior tibial tendon journey shows what can happen next.',
          feels: 'Pain along the inside of the ankle and arch, and trouble rising onto tiptoe on that foot.',
          likelihood: 'uncommon',
          measures: [
            { id: 'meary', label: 'Meary’s angle (talus to first metatarsal, standing side view)', value: 11, unit: 'deg', sourceIds: ['xie2014', 'noh2024'] },
            { id: 'calcaneal-pitch', label: 'Calcaneal pitch (heel bone tilt, standing side view)', value: 15, unit: 'deg', sourceIds: ['xie2014'] },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'lateral weight-bearing foot',
              findings: ['greater plantar sag at the talonavicular joint (Meary angle about 11°, apex plantar, as in the first stage of the posterior tibial tendon journey)', 'calcaneal pitch about 15°', 'lower navicular height'],
            },
            {
              modality: 'xray',
              view: 'DP (AP) weight-bearing foot',
              findings: ['increased talonavicular uncoverage', 'forefoot more abducted'],
            },
            {
              modality: 'us',
              view: 'short and long axis, posterior tibial tendon behind the medial malleolus',
              findings: ['thickened, hypoechoic tendon', 'fluid in the tendon sheath'],
            },
            {
              modality: 'mri',
              view: 'axial ankle, educational illustration (by referral)',
              findings: ['thickened posterior tibial tendon with increased signal behind the medial malleolus', 'fluid in the tendon sheath'],
            },
            { modality: 'surface', view: 'medial ankle and foot', findings: ['swelling along the posterior tibial tendon below the inner ankle bone', 'lower arch than at the first visit', 'heel stays turned out on attempted single-leg tiptoe'] },
          ],
          anatomy: [
            { structure: 'posterior tibial tendon', change: 'degenerated and swollen; may be elongated or torn' },
            { structure: 'spring ligament', change: 'strained' },
            { structure: 'medial longitudinal arch', change: 'lower than before; still flexible at first' },
          ],
          sourceIds: ['orthoinfoPCFD', 'flores2019', 'kohls2009', 'weightbearingConsensus', 'xie2014', 'noh2024'],
        },
      ],
    },
    {
      id: 'plan-followed',
      label: 'Plan followed: orthotics, shoes and strengthening',
      kind: 'treatment',
      adherence: 'full',
      services: ['flat-feet-high-arches', 'custom-orthotics', 'kinesiology-taping', 'digital-x-ray'],
      summary:
        'You wear supportive shoes with custom orthotics and do strengthening exercises and calf stretches. Aching often eases. The orthotics hold the arch up while you wear them; standing X-rays taken without them show the same bone angles as before. Orthotics and exercises have not been shown to prevent the tendon problem shown on the left-alone path, so the warning signs in the plan apply on both paths.',
      stages: [
        {
          id: 'w0',
          label: 'First visit',
          at: { value: 0, unit: 'week' },
          title: 'Exam, X-rays and a plan',
          seeing: 'The same flexible flat foot: Meary’s angle about 8 degrees and calcaneal pitch about 18 degrees. The arch forms on tiptoe.',
          means:
            'Your podiatrist confirms the foot is flexible, checks your calves and sets a plan to support the arch and strengthen the muscles that hold it.',
          tasks: ['f-xray', 'f-shoes', 'f-orthotic', 'f-exercise', 'f-tape', 'f-warning'],
          measures: [
            { id: 'meary', label: 'Meary’s angle (talus to first metatarsal, standing side view)', value: 8, unit: 'deg', sourceIds: ['noh2024'] },
            { id: 'calcaneal-pitch', label: 'Calcaneal pitch (heel bone tilt, standing side view)', value: 18, unit: 'deg', range: [17, 32], sourceIds: ['noh2024', 'xie2014'] },
          ],
          imaging: [
            { modality: 'xray', view: 'lateral weight-bearing foot', findings: ['Meary angle about 8°', 'calcaneal pitch about 18°'] },
            { modality: 'xray', view: 'DP (AP) weight-bearing foot', findings: ['mild talonavicular uncoverage'] },
          ],
          anatomy: [{ structure: 'medial longitudinal arch', change: 'low when standing; forms on tiptoe' }],
          sourceIds: ['noh2024', 'medlineFlat'],
        },
        {
          id: 'w6',
          label: 'Week 6',
          at: { value: 6, unit: 'week' },
          title: 'Arch supported while the orthotic is in',
          seeing:
            'Two side X-rays are shown. With the orthotic in the shoe, the arch sits higher. Without it, the angles are the same as at the first visit. Firm arch taping, if used, lifts the arch briefly, and the lift fades with activity; stretchy kinesiology tape has not been shown to lift it, so no lift is drawn for it.',
          means:
            'In one small, older study with no comparison group, which also included children, X-rays taken with custom orthotics in place showed better alignment than without them. In a trial, 6 weeks of strengthening exercises, 3 days a week, improved foot posture more than insoles alone; X-ray angles were not measured. Without the orthotic, the bones keep their shape.',
          feels: 'Long days on your feet are often less tiring with the orthotics in.',
          tasks: ['f-orthotic', 'f-exercise', 'f-tape', 'f-review'],
          measures: [
            { id: 'meary', label: 'Meary’s angle (talus to first metatarsal, standing side view, no orthotic)', value: 8, unit: 'deg', sourceIds: ['noh2024'] },
            { id: 'calcaneal-pitch', label: 'Calcaneal pitch (heel bone tilt, standing side view, no orthotic)', value: 18, unit: 'deg', range: [17, 32], sourceIds: ['noh2024', 'xie2014'] },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'lateral weight-bearing foot, orthotic in place',
              findings: ['arch held higher while the orthotic is worn (amount illustrative; the source gives no figure)'],
            },
            {
              modality: 'xray',
              view: 'lateral weight-bearing foot, no orthotic',
              findings: ['same angles as the first visit', 'caption: orthotics support the arch only while worn; the exercise trials did not measure X-ray angles'],
            },
          ],
          anatomy: [
            { structure: 'medial longitudinal arch', change: 'held up while the orthotic is worn; unchanged without it' },
            { structure: 'intrinsic foot muscles and posterior tibial muscle', change: 'working harder with exercise' },
          ],
          sourceIds: ['kuhn1999', 'kirmizi2024', 'tang2021', 'nhsChelwest', 'noh2024', 'xie2014'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'Aches often ease; bone angles unchanged',
          seeing: 'A standing X-ray without the orthotic shows the same angles as at the first visit.',
          means:
            'In most people, aching flat feet respond to stretching, orthotics and supportive shoes. Reviews of trials in adults found a small and uncertain reduction in pain with orthotics, from small and varied studies. Keep the exercises going and wear the orthotics for long days. If pain keeps going, your podiatrist looks again. Orthotics and exercises have not been shown to prevent the tendon problem shown on the left-alone path, so keep watching for its warning signs.',
          tasks: ['f-shoes', 'f-orthotic', 'f-exercise', 'f-review'],
          measures: [
            { id: 'meary', label: 'Meary’s angle (talus to first metatarsal, standing side view, no orthotic)', value: 8, unit: 'deg', sourceIds: ['noh2024'] },
            { id: 'calcaneal-pitch', label: 'Calcaneal pitch (heel bone tilt, standing side view, no orthotic)', value: 18, unit: 'deg', range: [17, 32], sourceIds: ['noh2024', 'xie2014'] },
          ],
          imaging: [
            { modality: 'xray', view: 'lateral weight-bearing foot, no orthotic', findings: ['same angles as the first visit'] },
          ],
          anatomy: [{ structure: 'medial longitudinal arch', change: 'unchanged bone shape; supported while the orthotic is worn' }],
          sourceIds: ['nhsChelwest', 'oerlemans2023', 'banwell2014', 'noh2024', 'orthoinfoPCFD'],
        },
      ],
    },
  ],

  caveat:
    'This is a typical course drawn from published sources, not a forecast for your feet. Your podiatrist will examine you and set your own plan and timeline.',

  sources: [
    {
      id: 'noh2024',
      label: 'Noh WJ, Lee MS, Lee BD. Deep learning-based automated angle measurement for flatfoot diagnosis in weight-bearing lateral radiographs. Scientific Reports, 2024 (a measurement study that states commonly used normal values)',
      pmid: '39117787',
      doi: '10.1038/s41598-024-69549-3',
      supports:
        'Meary’s angle is the angle between the talus and first metatarsal on a weight-bearing lateral radiograph, positive when the apex points toward the sole; flatfoot is typically diagnosed when it exceeds 4°. Normal ranges stated: Meary’s angle 0°–4°, calcaneal pitch 17°–32°. The same normal values are used in the posterior tibial tendon journey.',
    },
    {
      id: 'xie2014',
      label: 'Xie M, Fan L, Li W et al. Measurement of radiological parameters and logistic regression analysis for adult acquired flatfoot. Zhonghua Yi Xue Za Zhi, 2014;94(48):3821-5 (in Chinese)',
      pmid: '25623314',
      supports:
        'In 85 feet with adult acquired flatfoot versus 90 normal feet on weight-bearing radiographs, the lateral talus–first metatarsal angle was 10.0 ± 2.0° versus −3.6 ± 1.0° and calcaneal pitch 14.86 ± 2.76° versus 22.9 ± 1.9°. Sign convention: positive means the apex points toward the sole, so normal feet averaged slightly negative, just below the 0°–4° normal band stated by Noh 2024.',
    },
    {
      id: 'flores2019',
      label: 'Flores et al. Adult acquired flatfoot deformity: anatomy, biomechanics, staging and imaging. RadioGraphics, 2019',
      pmid: '31498747',
      doi: '10.1148/rg.2019190046',
      supports:
        'Adult acquired flatfoot typically affects middle-aged and older women and is most often initiated by posterior tibial tendon degeneration; the foot is initially flexible but becomes rigid as the disorder progresses; mild disease is managed conservatively.',
    },
    {
      id: 'weightbearingConsensus',
      label: 'de Cesar Netto C et al. Consensus for the use of weightbearing CT in the assessment of progressive collapsing foot deformity. Foot & Ankle International, 2020',
      pmid: '32851880',
      doi: '10.1177/1071100720950734',
      supports: 'Expert consensus on imaging progressive collapsing foot deformity (formerly adult acquired flatfoot): weight-bearing radiographs of the foot (AP and lateral) and ankle (AP or mortise) are necessary; weight-bearing CT adds detail. Used only for the tendon stage, not for plain X-rays of a flexible flat foot.',
    },
    {
      id: 'kohls2009',
      label: 'Kohls-Gatzoulis J et al. Prevalence of symptomatic posterior tibialis tendon dysfunction in women over 40 in England. Foot and Ankle Surgery, 2009',
      pmid: '19410173',
      doi: '10.1016/j.fas.2008.08.003',
      supports: 'Random sample of 1,000 women over 40 from one general practice (582 responded): the prevalence of stage I and II posterior tibial tendon dysfunction was 3.3%, and all were undiagnosed. The figure is for all women surveyed, not for women with flat feet.',
    },
    {
      id: 'framingham2013',
      label: 'Menz HB et al. Planus foot posture and foot pain: the Framingham Foot Study. Arthritis Care & Research, 2013',
      pmid: '23861176',
      doi: '10.1002/acr.22079',
      supports: 'In 3,378 community adults, planus foot posture was associated with an increased likelihood of arch pain in men (odds ratio 1.38).',
    },
    {
      id: 'kuhn1999',
      label: 'Kuhn et al. Radiographic evaluation of weight-bearing orthotics in flexible pes planus. Journal of Manipulative and Physiological Therapeutics, 1999',
      pmid: '10367758',
      doi: '10.1016/s0161-4754(99)70048-5',
      supports: 'Small study without a control group that included children: weight-bearing radiographs taken with custom flexible orthotics in place showed statistically significant improvement in talocalcaneal angles and calcaneal pitch compared with radiographs without them.',
    },
    {
      id: 'kirmizi2024',
      label: 'Kirmizi et al. Foot exercises and customized arch support insoles in flexible flatfoot: randomized controlled trial. Gait & Posture, 2024',
      pmid: '38865799',
      doi: '10.1016/j.gaitpost.2024.05.030',
      supports:
        'Tibialis posterior strengthening and short-foot exercises three days a week for six weeks; assessments at 6 and 12 weeks; the outcome was foot posture, not X-ray angles; foot posture improved in all groups, but insoles alone were less effective than exercise or exercise plus insoles.',
    },
    {
      id: 'jia2024',
      label: 'Jia et al. Exercise therapy for adult flexible flatfoot: network meta-analysis. Scientific Reports, 2024',
      pmid: '39261538',
      doi: '10.1038/s41598-024-72149-w',
      supports: 'Across 11 trials in adults with flexible flatfoot, short-foot exercise and posterior tibial strengthening programs improved navicular drop compared with control.',
    },
    {
      id: 'tang2021',
      label: 'Tang et al. Taping techniques and arch deformation in adults with pes planus: meta-analysis. PLOS ONE, 2021',
      pmid: '34214104',
      doi: '10.1371/journal.pone.0253567',
      supports:
        'Antipronation taping (firm low-Dye variants) raised navicular height immediately after taping, but the effect was not maintained after a period of higher-intensity weight-bearing exercise. Kinesiology tape was not shown to lift the arch.',
    },
    {
      id: 'oerlemans2023',
      label: 'Oerlemans LNT et al. Foot orthoses for flexible flatfeet in children and adults: a systematic review and meta-analysis of patient-reported outcomes. BMC Musculoskeletal Disorders, 2023',
      pmid: '36611153',
      doi: '10.1186/s12891-022-06044-8',
      supports: 'In adults, pooled pain reduction with orthoses versus control was −4.76 on a 0–100 scale (95% CI −9.46 to −0.06) with high heterogeneity; the authors cannot conclude that orthoses are useful, though they might decrease pain in adults.',
    },
    {
      id: 'banwell2014',
      label: 'Banwell et al. Foot orthoses for adults with flexible pes planus: systematic review. Journal of Foot and Ankle Research, 2014',
      pmid: '24708560',
      doi: '10.1186/1757-1146-7-23',
      supports: 'No high-level evidence supports orthoses for adult flexible pes planus; low-level evidence that they improve pain and alter loading.',
    },
    {
      id: 'medlineFlat',
      label: 'MedlinePlus (US National Library of Medicine): Flat feet',
      url: 'https://medlineplus.gov/ency/article/001262.htm',
      supports:
        'Most people with flat feet have no pain or problems; flexible flat feet that do not cause pain need no treatment; if the arch forms on tiptoe the flat foot is flexible; adults may have tired or achy feet after long standing; arch supports, special shoes and calf stretches may help; X-ray to look for arthritis and foot shape; contact a provider for persistent foot pain.',
    },
    {
      id: 'nhsChelwest',
      label: 'Chelsea and Westminster Hospital NHS Foundation Trust: Treating the flat foot (patient leaflet)',
      url: 'https://www.chelwest.nhs.uk/your-visit/patient-leaflets/surgery-services/treating-the-flat-foot',
      supports:
        'A flat or low arch is not considered abnormal and arch height does not decide how well a foot functions; most symptoms respond to stretching exercises, orthoses and supportive footwear; orthoses help hold the foot in a neutral position when walking and provide support but do not correct the alignment, and work best in laced training shoes; tight calf muscles increase the likelihood of the foot collapsing.',
    },
    {
      id: 'orthoinfoPCFD',
      label: 'AAOS OrthoInfo: Progressive Collapsing Foot Deformity (Flatfoot)',
      url: 'https://www.orthoinfo.org/en/diseases--conditions/posterior-tibial-tendon-dysfunction/',
      supports:
        'Progressive collapsing foot deformity, often from posterior tibial tendon dysfunction, is more common in women and in people over 40; pain along the inside of the foot and ankle with swelling along the tendon; standing on one leg and rising onto tiptoe requires a healthy posterior tibial tendon; the arch collapses and the foot can become stiff; X-rays show the deformity, an ultrasound can show the tendon and MRI shows soft tissue better; symptoms are relieved in most patients with appropriate nonsurgical treatment.',
    },
    {
      id: 'iwgdfPractical',
      label: 'IWGDF practical guidelines on diabetes-related foot disease, 2023 update (Schaper et al.)',
      pmid: '37243927',
      doi: '10.1002/dmrr.3657',
      url: 'https://iwgdfguidelines.org/wp-content/uploads/2023/07/IWGDF-2023-01-Practical-Guidelines.pdf',
      supports:
        'In any person with diabetes and a red, hot, swollen foot, active Charcot neuro-osteoarthropathy should be considered; untreated, it can cause progressive fractures and dislocations and a deformed foot; the foot should be offloaded and immobilised, and treatment should start once the diagnosis is considered. A foot ulcer in a person with diabetes should be assessed and treated immediately.',
    },
  ],

  signoff: {
    status: 'pending',
    checklist: [
      'Case: flexible adult flat foot with Meary’s angle 8° (above the 4° cut-off) and calcaneal pitch 18° (low end of the 17°–32° range stated by Noh 2024; Xie 2014 averages about 23° in normal feet and about 15° in acquired flat feet). Measure id, label and the 0°–4° normal now match the posterior-tibial-tendon journey, and the tendon stage here uses 11°, its first-stage value. Noh 2024 is a measurement study, not a normative one; Flores 2019 gives no numeric norms in its abstract, so a primary normative source for 0°–4° is still wanted. The imaging spec gives calcaneal pitch as 20°–30°; confirm which range the renderer uses.',
      'Sign convention: positive Meary’s angle means apex toward the sole (Noh 2024 and Xie 2014 agree; Xie’s normal feet averaged −3.6°). Confirm the renderer uses this convention. Younger 2005, cited in the posterior-tibial-tendon journey, reports controls averaging about 7°, which does not fit a 0°–4° normal; the two journeys’ authors should agree which reference to keep.',
      'Left-alone path: most flat feet cause no pain and need no treatment (MedlinePlus; NHS leaflet). No longitudinal source on adult flexible flat feet was found, so the X-ray is drawn unchanged and no rate of change is shown.',
      'Tendon stage is framed as a separate condition to watch for, not a progression: about 3 in 100 of all women over 40 in one practice survey (Kohls-Gatzoulis 2009), with no source on how often a flexible flat foot leads to it; it can happen with or without orthotics, and the plan summary and month 3 say so. Ultrasound in the office or MRI by referral (OrthoInfo). Confirm the practice offers diagnostic ultrasound for this tendon.',
      'Plan path: orthotics improve alignment while worn in one small uncontrolled study that included children (Kuhn 1999) and do not correct it (NHS leaflet); standing X-rays without them are drawn unchanged. Pain benefit in adults described as small and uncertain (Oerlemans 2023).',
      'Exercise: short-foot and posterior tibial strengthening 3 days a week for about 6 weeks, as in Kirmizi 2024, whose outcome was foot posture, not X-ray angles. Confirm the exercise program the practice teaches.',
      'Taping: firm low-Dye taping lifts the arch briefly (Tang 2021); no lift is drawn for kinesiology tape, matching the practice kinesiology-taping page. Confirm the wording for the practice’s taping.',
      'Warning signs: same day for a warm, red, swollen or reshaped foot with diabetes or numb feet, even without pain (possible Charcot foot; IWGDF 2023 says treatment should start once it is suspected), and for a sore, blister or broken callus with diabetes; emergency care for a foot that looks out of shape or cannot take weight after an injury (from the practice flat-feet page, no external source); sooner for inner-ankle pain or swelling, trouble rising onto tiptoe, a dropped arch or persistent pain. NICE NG19 reportedly advises referral within 1 working day for suspected acute Charcot foot; that page could not be checked here, so no time is given in the copy. Confirm the practice’s same-day protocol.',
    ],
  },
} satisfies Journey;
