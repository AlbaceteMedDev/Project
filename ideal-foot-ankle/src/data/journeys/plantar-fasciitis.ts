import type { Journey } from './types';

/**
 * Plantar fasciitis: left alone versus the plan a podiatrist sets.
 * Fascia thickness is the charted measure. Values are illustrative, inside the published range
 * (affected fascia about 6.7 to 6.9 mm at diagnosis, diagnostic threshold 4.0 mm). The fascia thins
 * slowly over years whether or not symptoms remain (Hansen 2018), and no study compares thickness in
 * treated and untreated people, so every path draws the same slow thinning. The paths differ in pain
 * and function, not in the pictures.
 */
export default {
  id: 'plantar-fasciitis',
  title: 'Plantar fasciitis: the year ahead, left alone or with a plan',
  services: [
    'plantar-fasciitis',
    'heel-pain',
    'heel-spurs',
    'custom-orthotics',
    'kinesiology-taping',
    'shockwave-therapy',
    'laser-therapy',
    'prp-injections',
    'tenex',
    'plantar-fasciitis-surgery',
  ],
  problemArea: {
    zone: 'heel',
    structures: [
      'plantar fascia, central band, at its attachment to the heel bone',
      'medial tubercle of the calcaneus (heel bone)',
      'heel fat pad',
    ],
    description:
      'Pain under the inside of the heel, where the plantar fascia attaches to the heel bone. The plantar fascia is the thick band of tissue that runs from your heel to your toes and helps hold up your arch. The pain is often worst with your first steps in the morning.',
  },
  plan: {
    title: 'A typical plan for plantar fasciitis',
    intro:
      'Most heel pain from plantar fasciitis gets better with care you do at home. The plan starts with stretching, a strength exercise, better shoes and a break from high-impact activity, with tape, inserts or a night splint for comfort. If the pain has not eased after a few months, your podiatrist may add laser, shockwave therapy or an injection. In a large review, low-level laser eased pain in the short term; the laser offered here is a higher-power (Class IV) type, which has had less study for heel pain. Surgery is kept for the few people still in pain after about a year of this care.',
    tasks: [
      {
        id: 'pf-exam',
        who: 'podiatrist',
        what:
          'Examine your heel: press on the sore spot under the inside of the heel, check how far your ankle bends up, and ask when the pain is worst. Look for signs of another cause. If pain lasts for months despite care, or another cause seems possible, use a diagnostic ultrasound or an X-ray.',
        when: 'First visit, and again if pain lasts beyond 3 months',
        why: 'Plantar fasciitis is mainly diagnosed by examination. Imaging helps when pain lasts or when a stress fracture of the heel bone or a trapped nerve needs ruling out.',
        sourceIds: ['trojian2019', 'orthoinfo-pf'],
      },
      {
        id: 'pf-fascia-stretch',
        who: 'you',
        what:
          'Stretch the plantar fascia before you stand up: sit, cross the sore foot over your other knee, and pull your toes back toward your shin until you feel a stretch in the arch. Hold for 10 seconds. Repeat 20 times.',
        when: 'Every morning, before your first steps',
        why: 'In a trial, a stretch aimed at the plantar fascia eased first-step pain more than a calf stretch alone after 8 weeks. A 2023 US guideline recommends this stretch.',
        sourceIds: ['orthoinfo-pf', 'digiovanni2003', 'koc2023'],
      },
      {
        id: 'pf-calf-stretch',
        who: 'you',
        what:
          'Stretch your calf: lean on a wall with the sore leg straight behind you and the heel on the floor until you feel a strong pull in the calf. Hold for 10 seconds, relax, and repeat 20 times.',
        when: 'Every day',
        why: 'A stiff ankle that does not bend up far is a risk factor for plantar fasciitis, and a 2023 guideline recommends calf stretching.',
        sourceIds: ['orthoinfo-pf', 'trojian2019', 'koc2023'],
      },
      {
        id: 'pf-strength',
        who: 'you',
        what:
          'Do slow heel raises on one leg with a rolled towel under your toes, heavy enough to be hard. Your podiatrist shows you how and when to add load.',
        when: 'Every second day',
        why: 'In a trial, this exercise improved foot function more than stretching at 3 months. By 1 year both groups were about the same. A 2023 guideline recommends strength exercise for the foot and ankle.',
        sourceIds: ['rathleff2015', 'koc2023'],
      },
      {
        id: 'pf-shoes-load',
        who: 'you',
        what:
          'Wear shoes with a thick, cushioned sole, and replace worn-out athletic shoes. Cut back on running, jumping and step classes for now. Cycling or swimming put less stress on the heel.',
        when: 'Every day, until the pain settles',
        why: 'Less load on the fascia gives it a chance to settle.',
        sourceIds: ['orthoinfo-pf'],
      },
      {
        id: 'pf-ice',
        who: 'you',
        what: 'If it helps, roll your foot over a frozen water bottle for 20 minutes.',
        when: 'Up to 3 to 4 times a day',
        why: 'Cold can ease the pain. It does not replace the exercises.',
        sourceIds: ['orthoinfo-pf', 'trojian2019'],
      },
      {
        id: 'pf-tape-insert',
        who: 'podiatrist',
        what:
          'Tape your arch for short-term relief. Suggest a shoe insert or orthotic if it makes walking more comfortable, used together with the exercises, not on their own.',
        when: 'From the first visit, as needed',
        why: 'Taping eased pain in the short term in trials. A 2023 guideline advises against inserts or orthotics on their own for short-term pain, but says they may be used alongside other treatment; some trials found them no better than placebo inserts.',
        sourceIds: ['guimaraes2023', 'koc2023', 'trojian2019'],
      },
      {
        id: 'pf-night-splint',
        who: 'podiatrist',
        what:
          'If your first steps in the morning stay painful, fit a night splint: a brace you wear in bed that holds the ankle bent up, so the fascia and calf stay gently stretched overnight.',
        when: 'Every night for 1 to 3 months, if first-step pain carries on',
        why: 'A 2023 US guideline recommends a 1- to 3-month course of night splints for people who keep having pain with their first steps. Some earlier studies found less benefit.',
        sourceIds: ['koc2023', 'trojian2019'],
      },
      {
        id: 'pf-review',
        who: 'together',
        what:
          'Check progress together: first-step pain, how long you can stand and walk, and how the exercises are going. Change the plan if the pain is not easing.',
        when: 'At each follow-up visit',
        why: 'Most people improve within months of starting simple care. Review finds the people who need more.',
        sourceIds: ['orthoinfo-pf'],
      },
      {
        id: 'pf-laser',
        who: 'together',
        what:
          'If pain is slow to ease, talk about whether to add laser therapy to the exercise programme as a short-term aid. It does not replace the exercises.',
        when: 'If pain has not eased after several weeks of home care',
        why: 'In a large review, low-level laser eased pain in the short term, and a 2023 US guideline supports low-level laser as part of a rehab programme. The laser offered here is a higher-power (Class IV) type, which has had less study for heel pain. No type of laser has been shown to help in the longer term.',
        sourceIds: ['guimaraes2023', 'koc2023'],
      },
      {
        id: 'pf-shockwave',
        who: 'podiatrist',
        what:
          'If home care has not eased the pain after about 3 to 6 months, offer shockwave therapy: pulses of sound energy passed through the skin of the heel, given as a short course of weekly sessions. Keep up the exercises during the course.',
        when: 'After about 3 to 6 months without improvement',
        why: 'In a large review of trials, shockwave was the only treatment that lowered pain more than control in the medium and long term. Studies of it disagree, and most enrolled people who had had pain for 6 months or more.',
        sourceIds: ['guimaraes2023', 'orthoinfo-pf', 'hammer2005', 'charles2023'],
      },
      {
        id: 'pf-injection',
        who: 'together',
        what:
          'Talk about an injection if pain lasts, such as platelet-rich plasma (PRP), which is made from your own blood. Steroid injections are limited because they can weaken the fascia.',
        when: 'If pain lasts despite home care',
        why: 'PRP eased pain in the short term in trials. Evidence for longer-term benefit is weak.',
        sourceIds: ['guimaraes2023', 'trojian2019', 'orthoinfo-pf'],
      },
      {
        id: 'pf-procedure',
        who: 'together',
        what:
          'Talk about a procedure only after a long trial of nonsurgical care. Options include a minimally invasive procedure that removes damaged tissue (Tenex) or surgery that releases part of the fascia.',
        when: 'After about 12 months of nonsurgical care without improvement',
        why: 'Most people improve without surgery, and surgery can bring its own problems, such as ongoing pain.',
        sourceIds: ['orthoinfo-pf', 'trojian2019'],
      },
      {
        id: 'pf-warning',
        who: 'you',
        what:
          'Call your podiatrist the same day if: redness, warmth or swelling spreads, or you see pus or have a fever; you have diabetes or poor circulation and notice any sore, break in the skin, colour change or new swelling on the foot; or the pain started after a fall or jump, or with a pop under the arch, sudden sharp pain, swelling or bruising. Tell your podiatrist before your next visit if the heel hurts at night or at rest, or you have burning, tingling or numbness in the foot.',
        when: 'Any time between visits',
        why: 'These can point to a different problem, such as an infection, a stress fracture of the heel bone, a tear of the fascia, a trapped nerve or, rarely, a growth in the bone. Foot sores need prompt care when feeling or circulation is reduced.',
        sourceIds: ['orthoinfo-pf', 'trojian2019', 'iwgdf-prevention2023'],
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
        'No study follows people who have no care at all, so this path draws on long-term studies of people who had usual care. Heel pain often lasts many months. For many people it settles over the following years, and the fascia slowly thins, often staying thicker than normal.',
      stages: [
        {
          id: 'w0',
          label: 'When the pain starts',
          at: { value: 0, unit: 'week' },
          title: 'The fascia thickens where it joins the heel bone',
          seeing:
            'An ultrasound along the sole would show the plantar fascia about 6.7 mm thick where it attaches to the heel bone, darker than normal, with a little fluid around it. A healthy fascia is under 4 mm. This thickness was measured in people at diagnosis, often after months of pain.',
          means:
            'The fascia is worn and irritated where it pulls on the heel bone. Despite the name, this is mostly wear in the tissue, not inflammation.',
          feels:
            'Stabbing pain under the inside of the heel with your first steps in the morning. It may ease as you walk, then get worse by the end of the day.',
          likelihood: 'typical',
          measures: [
            {
              id: 'fascia-thickness',
              label: 'Plantar fascia thickness at the heel',
              value: 6.7,
              unit: 'mm',
              range: [4.0, 6.9],
              sourceIds: ['mcmillan2009', 'hansen2018'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, plantar fascia at the medial calcaneal tubercle',
              findings: [
                'fascia 6.7 mm thick at the insertion (normal under 4.0 mm)',
                'hypoechoic fascia with loss of the fibrillar pattern',
                'small perifascial hypoechoic fluid collection',
                'smooth cortex of the calcaneal tubercle',
              ],
            },
            {
              modality: 'mri',
              view: 'sagittal PD fat-sat',
              findings: [
                'thickened proximal plantar fascia with intermediate signal',
                'perifascial soft-tissue edema',
                'mild marrow edema at the calcaneal enthesis',
              ],
            },
            {
              modality: 'xray',
              view: 'lateral, weight-bearing',
              findings: [
                'small plantar calcaneal spur (optional; spurs occur with and without pain)',
                'no fracture',
                'normal calcaneal pitch',
              ],
            },
          ],
          anatomy: [
            { structure: 'plantar fascia, proximal central band', change: 'thickened to 6.7 mm, hypoechoic, perifascial fluid' },
            { structure: 'calcaneus, medial tubercle', change: 'mild enthesis marrow edema' },
            { structure: 'heel fat pad', change: 'normal' },
          ],
          sourceIds: ['mcmillan2009', 'hansen2018', 'trojian2019'],
        },
        {
          id: 'w6',
          label: 'Week 6',
          at: { value: 6, unit: 'week' },
          title: 'First-step pain carries on',
          seeing: 'The fascia looks much the same on ultrasound: about 6.7 mm thick and dark at the heel.',
          means:
            'Plantar fasciitis rarely clears in a few weeks. Its course is slow, and in one long-term study, people who waited longer before getting care were more likely to keep having symptoms.',
          feels: 'Morning pain, and pain after long standing or after getting up from a chair.',
          likelihood: 'typical',
          measures: [
            {
              id: 'fascia-thickness',
              label: 'Plantar fascia thickness at the heel',
              value: 6.7,
              unit: 'mm',
              range: [4.0, 6.9],
              sourceIds: ['mcmillan2009', 'hansen2018'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, plantar fascia at the medial calcaneal tubercle',
              findings: [
                'fascia 6.7 mm thick at the insertion',
                'hypoechoic fascia with loss of the fibrillar pattern',
                'small perifascial fluid collection',
              ],
            },
          ],
          anatomy: [{ structure: 'plantar fascia, proximal central band', change: 'unchanged: thickened and hypoechoic' }],
          sourceIds: ['wolgin1994', 'hansen2018'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'The pain is often still there',
          seeing:
            'Ultrasound: about 6.6 mm. An X-ray may show a heel spur, a small hook of bone under the heel bone.',
          means:
            'Many people still have heel pain at this point. A heel spur does not explain the pain: most people with spurs have no heel pain, and a spur did not change the outlook in a long-term study.',
          likelihood: 'typical',
          measures: [
            {
              id: 'fascia-thickness',
              label: 'Plantar fascia thickness at the heel',
              value: 6.6,
              unit: 'mm',
              range: [4.0, 6.9],
              sourceIds: ['mcmillan2009', 'hansen2018'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, plantar fascia at the medial calcaneal tubercle',
              findings: ['fascia 6.6 mm thick at the insertion', 'hypoechoic fascia', 'trace perifascial fluid'],
            },
            {
              modality: 'xray',
              view: 'lateral, weight-bearing',
              findings: ['small plantar calcaneal spur at the origin of the short flexors', 'no fracture'],
            },
          ],
          anatomy: [
            { structure: 'plantar fascia, proximal central band', change: 'thickened, hypoechoic' },
            { structure: 'calcaneus, plantar surface', change: 'small spur, incidental' },
          ],
          sourceIds: ['hansen2018', 'orthoinfo-pf'],
        },
        {
          id: 'm6',
          label: 'Month 6',
          at: { value: 6, unit: 'month' },
          title: 'Slow change, pain comes and goes',
          seeing: 'Ultrasound: about 6.5 mm, still darker than normal.',
          means:
            'Pain may come and go with how much you stand and walk. The fascia is still thick, and the heel is still sore after a long day.',
          likelihood: 'typical',
          measures: [
            {
              id: 'fascia-thickness',
              label: 'Plantar fascia thickness at the heel',
              value: 6.5,
              unit: 'mm',
              range: [4.0, 6.9],
              sourceIds: ['mcmillan2009', 'hansen2018'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, plantar fascia at the medial calcaneal tubercle',
              findings: ['fascia 6.5 mm thick at the insertion', 'hypoechoic fascia', 'no perifascial fluid'],
            },
          ],
          anatomy: [{ structure: 'plantar fascia, proximal central band', change: 'thickened, hypoechoic, no fluid around it' }],
          sourceIds: ['hansen2018'],
        },
        {
          id: 'y1',
          label: 'Year 1',
          at: { value: 1, unit: 'year' },
          title: 'Many still have heel pain at a year; it often eases over the following years',
          seeing:
            'Ultrasound: about 6.3 mm. The fascia thins slowly, over years, whether or not the pain has gone.',
          means:
            'No study follows people who have no care at all. In a hospital study of people diagnosed with ultrasound and given usual care, about 8 in 10 still had symptoms 1 year after the pain began, and about half still had them at 5 years. In another study of 100 people treated without surgery, 82 had no symptoms after an average of about 4 years. The pain often settles, but it can take years.',
          likelihood: 'typical',
          measures: [
            {
              id: 'fascia-thickness',
              label: 'Plantar fascia thickness at the heel',
              value: 6.3,
              unit: 'mm',
              range: [4.0, 6.9],
              sourceIds: ['mcmillan2009', 'hansen2018'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, plantar fascia at the medial calcaneal tubercle',
              findings: ['fascia 6.3 mm thick at the insertion', 'hypoechoic fascia', 'no perifascial fluid'],
            },
          ],
          anatomy: [{ structure: 'plantar fascia, proximal central band', change: 'still thickened and hypoechoic' }],
          sourceIds: ['hansen2018', 'wolgin1994', 'mcmillan2009'],
        },
      ],
    },
    {
      id: 'plan-followed',
      label: 'Plan followed',
      kind: 'treatment',
      adherence: 'full',
      services: ['plantar-fasciitis', 'heel-pain', 'diagnostic-ultrasound', 'kinesiology-taping', 'custom-orthotics', 'laser-therapy'],
      summary:
        'You do the stretches and the strength exercise, change your shoes and activity, and use tape, inserts or a night splint for comfort. Most people improve over the following months. The fascia thins slowly whether or not you have treatment and often stays thicker than normal after the pain has gone, so the pictures change little: the progress is in pain and walking.',
      stages: [
        {
          id: 'w0',
          label: 'First visit',
          at: { value: 0, unit: 'week' },
          title: 'Diagnosis and a home plan',
          seeing:
            'If an ultrasound were done, it would show the plantar fascia about 6.7 mm thick at the heel and darker than normal. A healthy fascia is under 4 mm. Ultrasound is not routine at a first visit; it is used if pain lasts or the cause is unclear.',
          means:
            'Your podiatrist confirms plantar fasciitis by examining your heel. You leave with stretches, a strength exercise, shoe advice, and tape for short-term relief.',
          tasks: ['pf-exam', 'pf-fascia-stretch', 'pf-calf-stretch', 'pf-strength', 'pf-shoes-load', 'pf-ice', 'pf-tape-insert', 'pf-warning'],
          measures: [
            {
              id: 'fascia-thickness',
              label: 'Plantar fascia thickness at the heel',
              value: 6.7,
              unit: 'mm',
              range: [4.0, 6.9],
              sourceIds: ['mcmillan2009', 'hansen2018'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, plantar fascia at the medial calcaneal tubercle (illustration; not routine at a first visit)',
              findings: [
                'fascia 6.7 mm thick at the insertion (normal under 4.0 mm)',
                'hypoechoic fascia with loss of the fibrillar pattern',
                'small perifascial hypoechoic fluid collection',
              ],
            },
            {
              modality: 'xray',
              view: 'lateral, weight-bearing (only if another cause is suspected)',
              findings: ['plantar calcaneal spur optional', 'no fracture'],
            },
          ],
          anatomy: [
            { structure: 'plantar fascia, proximal central band', change: 'thickened to 6.7 mm, hypoechoic, perifascial fluid' },
            { structure: 'arch', change: 'kinesiology or low-dye tape applied along the arch (surface view only)' },
          ],
          sourceIds: ['mcmillan2009', 'hansen2018', 'trojian2019', 'orthoinfo-pf'],
        },
        {
          id: 'w6',
          label: 'Week 6',
          at: { value: 6, unit: 'week' },
          title: 'First steps start to hurt less',
          seeing:
            'Ultrasound: about 6.7 mm, the same as at the start. Pain often eases long before the fascia looks different.',
          means:
            'In a trial, people who did the plantar fascia stretch had less first-step pain at 8 weeks than people who only stretched the calf. Keep going even when it feels better. If your first steps are still painful, your podiatrist may add a night splint.',
          tasks: ['pf-fascia-stretch', 'pf-calf-stretch', 'pf-strength', 'pf-shoes-load', 'pf-night-splint', 'pf-review', 'pf-warning'],
          measures: [
            {
              id: 'fascia-thickness',
              label: 'Plantar fascia thickness at the heel',
              value: 6.7,
              unit: 'mm',
              range: [4.0, 6.9],
              sourceIds: ['mcmillan2009', 'hansen2018'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, plantar fascia at the medial calcaneal tubercle',
              findings: [
                'fascia 6.7 mm thick at the insertion',
                'hypoechoic fascia with loss of the fibrillar pattern',
                'small perifascial fluid collection',
              ],
            },
          ],
          anatomy: [{ structure: 'plantar fascia, proximal central band', change: 'unchanged: thickened and hypoechoic' }],
          sourceIds: ['digiovanni2003', 'hansen2018', 'koc2023'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'Pain and walking improve',
          seeing:
            'Ultrasound: about 6.6 mm. Treatment mainly changes pain and walking, not how fast the fascia thins.',
          means:
            'In a trial, people doing the heavy heel-raise exercise had better foot function at 3 months than people who only stretched. If your pain has not eased, your podiatrist may check with an ultrasound and talk with you about laser. In a large review, low-level laser eased pain in the short term; the laser offered here is a higher-power (Class IV) type, which has had less study for heel pain. If there is still no improvement after 3 to 6 months, the next step to discuss is shockwave therapy.',
          tasks: ['pf-strength', 'pf-fascia-stretch', 'pf-shoes-load', 'pf-review', 'pf-laser', 'pf-shockwave', 'pf-warning'],
          measures: [
            {
              id: 'fascia-thickness',
              label: 'Plantar fascia thickness at the heel',
              value: 6.6,
              unit: 'mm',
              range: [4.0, 6.9],
              sourceIds: ['mcmillan2009', 'hansen2018'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, plantar fascia at the medial calcaneal tubercle',
              findings: ['fascia 6.6 mm thick at the insertion', 'hypoechoic fascia', 'trace perifascial fluid'],
            },
          ],
          anatomy: [{ structure: 'plantar fascia, proximal central band', change: 'thickened, hypoechoic' }],
          sourceIds: ['rathleff2015', 'trojian2019', 'hansen2018', 'guimaraes2023'],
        },
        {
          id: 'm6',
          label: 'Month 6',
          at: { value: 6, unit: 'month' },
          title: 'Building back up, a step at a time',
          seeing: 'Ultrasound: about 6.5 mm, still darker than normal.',
          means:
            'Improvement is often slow and steady over months. Keep up the stretches and the strength exercise, and build back up to running or long walks a step at a time.',
          tasks: ['pf-fascia-stretch', 'pf-strength', 'pf-shoes-load', 'pf-review'],
          measures: [
            {
              id: 'fascia-thickness',
              label: 'Plantar fascia thickness at the heel',
              value: 6.5,
              unit: 'mm',
              range: [4.0, 6.9],
              sourceIds: ['mcmillan2009', 'hansen2018'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, plantar fascia at the medial calcaneal tubercle',
              findings: ['fascia 6.5 mm thick at the insertion', 'hypoechoic fascia', 'no perifascial fluid'],
            },
          ],
          anatomy: [{ structure: 'plantar fascia, proximal central band', change: 'thickened, hypoechoic, no fluid around it' }],
          sourceIds: ['orthoinfo-pf', 'hansen2018'],
        },
        {
          id: 'y1',
          label: 'Year 1',
          at: { value: 1, unit: 'year' },
          title: 'Back to usual activity for most; the fascia still looks thick',
          seeing:
            'Ultrasound: about 6.3 mm, the same as on the left-alone path. The fascia thins slowly over years, with or without treatment.',
          means:
            'More than 9 in 10 people improve within 10 months of starting simple treatment. Improving is not the same as having no symptoms at all. A fascia that still looks thick does not mean the problem is back: in a long-term study, it looked fully normal in only about a quarter of people whose pain had gone. Surgery is discussed only if pain has not improved after about 12 months of nonsurgical care.',
          tasks: ['pf-review', 'pf-procedure'],
          measures: [
            {
              id: 'fascia-thickness',
              label: 'Plantar fascia thickness at the heel',
              value: 6.3,
              unit: 'mm',
              range: [4.0, 6.9],
              sourceIds: ['mcmillan2009', 'hansen2018'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, plantar fascia at the medial calcaneal tubercle',
              findings: ['fascia 6.3 mm thick at the insertion', 'hypoechoic fascia', 'no perifascial fluid'],
            },
          ],
          anatomy: [{ structure: 'plantar fascia, proximal central band', change: 'still thickened and hypoechoic' }],
          sourceIds: ['orthoinfo-pf', 'hansen2018', 'mcmillan2009'],
        },
      ],
    },
    {
      id: 'plan-followed-shockwave',
      label: 'Plan followed, shockwave added',
      kind: 'treatment',
      adherence: 'full',
      services: ['plantar-fasciitis', 'shockwave-therapy', 'diagnostic-ultrasound'],
      summary:
        'For people whose heel pain has not eased after about 3 to 6 months of home care. Shockwave therapy is added while the exercises continue. Studies of it disagree, and it does not help everyone. The pictures are drawn the same as on the other paths, because no study compared fascia thickness after shockwave with thickness after home care alone.',
      stages: [
        {
          id: 'm6',
          label: 'Month 6',
          at: { value: 6, unit: 'month' },
          title: 'Pain has not eased, so shockwave is added',
          seeing:
            'Ultrasound: the fascia is still about 6.5 mm and dark. A second picture shows where the shockwave head sits on the inside of the heel.',
          means:
            'Shockwave is usually offered after about 3 to 6 months without improvement; most studies enrolled people who had had pain for 6 months or more. Your podiatrist gives a short course of weekly sessions, and you keep doing the exercises. In a large review of trials, shockwave was the only treatment that lowered pain more than control in the medium and long term.',
          tasks: ['pf-shockwave', 'pf-fascia-stretch', 'pf-strength', 'pf-shoes-load', 'pf-warning'],
          measures: [
            {
              id: 'fascia-thickness',
              label: 'Plantar fascia thickness at the heel',
              value: 6.5,
              unit: 'mm',
              range: [4.0, 6.9],
              sourceIds: ['mcmillan2009', 'hansen2018'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, plantar fascia at the medial calcaneal tubercle',
              findings: ['fascia 6.5 mm thick at the insertion', 'hypoechoic fascia', 'no perifascial fluid'],
            },
            {
              modality: 'section',
              view: 'sagittal section through the medial heel',
              findings: [
                'shockwave applicator on the plantar medial heel skin with coupling gel',
                'treatment zone centred on the fascia insertion',
                'no change to the tissue drawn as a result of treatment',
              ],
            },
          ],
          anatomy: [{ structure: 'plantar fascia, proximal central band', change: 'thickened, hypoechoic' }],
          sourceIds: ['guimaraes2023', 'hammer2005', 'orthoinfo-pf', 'hansen2018'],
        },
        {
          id: 'm9',
          label: 'Month 9',
          at: { value: 9, unit: 'month' },
          title: 'Sessions done, exercises continue',
          seeing: 'Ultrasound: about 6.4 mm. No change is drawn as a result of the shockwave itself.',
          means:
            'Pain may ease over the weeks after the sessions. Keep up the stretches and the strength exercise, and tell your podiatrist how your first steps and long walks feel.',
          tasks: ['pf-fascia-stretch', 'pf-strength', 'pf-review', 'pf-warning'],
          measures: [
            {
              id: 'fascia-thickness',
              label: 'Plantar fascia thickness at the heel',
              value: 6.4,
              unit: 'mm',
              range: [4.0, 6.9],
              sourceIds: ['mcmillan2009', 'hansen2018'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, plantar fascia at the medial calcaneal tubercle',
              findings: ['fascia 6.4 mm thick at the insertion', 'hypoechoic fascia'],
            },
          ],
          anatomy: [{ structure: 'plantar fascia, proximal central band', change: 'thickened, hypoechoic' }],
          sourceIds: ['hammer2005', 'hansen2018'],
        },
        {
          id: 'y1',
          label: 'Year 1',
          at: { value: 1, unit: 'year' },
          title: 'Many have less pain; a few need more',
          seeing:
            'Ultrasound at the heel: about 6.3 mm, drawn the same as on the other paths.',
          means:
            'In a small study of 22 people whose pain had lasted through 6 months of other care, pain during daily activities fell by about 79% 6 months after 3 weekly sessions, and the fascia, measured about 2 cm along from the heel bone, was no longer clearly thicker than on the healthy foot. That study had no comparison group, and shockwave does not help everyone. If pain still limits you after about 12 months of nonsurgical care, your podiatrist will talk with you about an injection, a procedure or surgery.',
          tasks: ['pf-review', 'pf-injection', 'pf-procedure'],
          measures: [
            {
              id: 'fascia-thickness',
              label: 'Plantar fascia thickness at the heel',
              value: 6.3,
              unit: 'mm',
              range: [4.0, 6.9],
              sourceIds: ['mcmillan2009', 'hansen2018'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, plantar fascia at the medial calcaneal tubercle',
              findings: ['fascia 6.3 mm thick at the insertion', 'hypoechoic fascia', 'no perifascial fluid'],
            },
          ],
          anatomy: [{ structure: 'plantar fascia, proximal central band', change: 'still thickened and hypoechoic' }],
          sourceIds: ['hammer2005', 'orthoinfo-pf', 'hansen2018'],
        },
      ],
    },
  ],
  caveat:
    'Your podiatrist will set your own plan and timeline. This page shows a typical course from published studies, not advice for you. The scans are computer-generated illustrations, not a patient’s images.',
  sources: [
    {
      id: 'hansen2018',
      label: 'Hansen et al., long-term prognosis of plantar fasciitis, Orthop J Sports Med 2018',
      pmid: '29536022',
      doi: '10.1177/2325967118757983',
      supports:
        'In 174 hospital patients with plantar fasciitis diagnosed on symptoms and ultrasound, an observational cohort, the risk of still having it was 80.5% at 1 year and 50.0% at 5 years from onset; fascia thickness fell from 6.7 to 6.9 mm at baseline to 4.3 mm at a mean of about 9 years whether or not symptoms remained; only 24% of people without symptoms had a normal fascia on ultrasound; a heel spur did not affect prognosis; the study could not judge the effect of treatments.',
    },
    {
      id: 'wolgin1994',
      label: 'Wolgin et al., conservative treatment of plantar heel pain, Foot Ankle Int 1994',
      pmid: '7951946',
      doi: '10.1177/107110079401500303',
      supports:
        'Of 100 people treated without surgery and followed for an average of 47 months, 82 had resolution of symptoms, 15 had symptoms without limits on activity and 3 had limiting symptoms; the course is slow, and symptoms lasting longer before seeking care carried a higher risk of continued symptoms.',
    },
    {
      id: 'orthoinfo-pf',
      label: 'American Academy of Orthopaedic Surgeons, OrthoInfo: plantar fasciitis and bone spurs',
      url: 'https://www.orthoinfo.org/en/diseases--conditions/plantar-fasciitis-and-bone-spurs/',
      supports:
        'More than 90% of patients improve within 10 months of starting simple treatment; surgery is considered after 12 months of nonsurgical treatment without improvement and can cause chronic pain; most people with heel spurs have no heel pain; calf and plantar fascia stretches held 10 seconds and repeated 20 times, the fascia stretch before first steps in the morning; cushioned shoes, less high-impact activity, cycling or swimming instead; ice 20 minutes 3 to 4 times a day; steroid injections can weaken the fascia and lead to a tear; heel stress fracture and plantar nerve entrapment are checked as other causes; shockwave is considered after several months of symptoms and evidence for it is mixed.',
    },
    {
      id: 'trojian2019',
      label: 'Trojian and Tucker, Plantar fasciitis, Am Fam Physician 2019',
      pmid: '31194492',
      supports:
        'Plantar fasciitis is mainly a clinical diagnosis and is not inflammatory; limited ankle dorsiflexion is a risk factor; ultrasound is reasonable when pain persists beyond three months; the differential includes calcaneal stress fracture, nerve entrapment such as tarsal tunnel syndrome, infection and tumour; treatment starts with plantar fascia stretching and ice massage; night splints and orthoses did not show benefit over placebo in the studies it reviewed; injections, shockwave and surgery are options for stubborn cases.',
    },
    {
      id: 'koc2023',
      label: 'Koc et al., Heel pain - plantar fasciitis: clinical practice guideline revision, J Orthop Sports Phys Ther 2023',
      pmid: '38037331',
      doi: '10.2519/jospt.2023.0303',
      supports:
        'US physical therapy guideline: plantar fascia and calf stretching and taping recommended; resistance exercise for the foot and ankle muscles recommended; a 1- to 3-month program of night splints for people who consistently have first-step pain in the morning; orthoses should not be used as an isolated treatment for short-term pain relief but may be used when combined with other treatments; low-level laser as part of a rehabilitation program for short-term pain relief.',
    },
    {
      id: 'iwgdf-prevention2023',
      label: 'Bus et al., IWGDF guidelines on the prevention of foot ulcers in persons with diabetes (2023 update), Diabetes Metab Res Rev 2024',
      pmid: '37302121',
      doi: '10.1002/dmrr.3651',
      supports:
        'Educate people with diabetes at risk of foot ulcers to examine their feet daily and, if they find or suspect a pre-ulcerative lesion or ulcer, to contact an appropriately trained healthcare professional rapidly; treat any pre-ulcerative lesion.',
    },
    {
      id: 'mcmillan2009',
      label: 'McMillan et al., diagnostic imaging for chronic plantar heel pain, meta-analysis, J Foot Ankle Res 2009',
      pmid: '19912628',
      doi: '10.1186/1757-1146-2-32',
      supports:
        'The plantar fascia in heel pain was 2.16 mm thicker than in controls; a thickness above 4.0 mm is diagnostic; a thickened fascia with fluid around it is typical; a plantar heel spur is more common with heel pain. Cross-sectional data only.',
    },
    {
      id: 'digiovanni2003',
      label: 'DiGiovanni et al., plantar fascia-specific stretching, J Bone Joint Surg Am 2003',
      pmid: '12851352',
      doi: '10.2106/00004623-200307000-00013',
      supports:
        'A plantar fascia-specific stretch gave less worst pain and less first-step pain at 8 weeks than an Achilles tendon stretch in chronic plantar fasciitis.',
    },
    {
      id: 'rathleff2015',
      label: 'Rathleff et al., high-load strength training for plantar fasciitis, Scand J Med Sci Sports 2015',
      pmid: '25145882',
      doi: '10.1111/sms.12313',
      supports:
        'Single-leg heel raises with a towel under the toes, done every second day, gave better foot function at 3 months than plantar fascia stretching; there was no difference at 1, 6 and 12 months.',
    },
    {
      id: 'guimaraes2023',
      label: 'Guimarães et al., therapeutic interventions for plantar fasciitis pain, meta-analysis, Clin Rehabil 2023',
      pmid: '36571559',
      doi: '10.1177/02692155221143865',
      supports:
        'In 236 trials, taping, stretching, low-level laser, PRP and other treatments reduced pain in the short term compared with control; in the medium and long term only extracorporeal shockwave therapy reduced pain compared with control.',
    },
    {
      id: 'charles2023',
      label: 'Charles et al., shockwave therapy for tendinopathy and plantar fasciitis, meta-analysis, Front Immunol 2023',
      pmid: '37662911',
      doi: '10.3389/fimmu.2023.1193835',
      supports: 'High-quality evidence suggests shockwave therapy has a large effect on pain and function in plantar fasciitis.',
    },
    {
      id: 'hammer2005',
      label: 'Hammer et al., ultrasound of plantar fasciitis 6 months after shockwave therapy, Arch Orthop Trauma Surg 2005',
      pmid: '14530990',
      doi: '10.1007/s00402-003-0591-z',
      supports:
        'In 22 people enrolled after 6 months of unsuccessful conservative care, with the other foot as the only control (no comparison group), 3 weekly shockwave sessions were followed by a 79% fall in pain during daily activities at 24 weeks; fascia thickness, measured about 2 cm distal of the medial calcaneal tuberosity, was no longer significantly different from the healthy side 6 months after treatment.',
    },
  ],
  signoff: {
    status: 'pending',
    checklist: [
      'Fascia thickness: 6.7 mm at diagnosis, healthy under 4.0 mm, drawn thinning slowly to 6.3 mm at one year on every path (illustrative; Hansen 2018 found thinning over about 9 years regardless of symptoms; no study compares treated and untreated thickness).',
      'Left-alone path: about 8 in 10 still had symptoms at 1 year and half at 5 years in a hospital cohort under usual care (Hansen 2018); 82 of 100 free of symptoms at an average of about 4 years (Wolgin 1994). Confirm this framing of natural history.',
      'Plan path success figure: more than 9 in 10 improve within 10 months of simple treatment (OrthoInfo), shown once at one year.',
      'Stretch dose: 10-second hold, 20 repetitions, before the first steps of the morning (OrthoInfo).',
      'Heavy single-leg heel raise every second day (Rathleff 2015) is suitable as a first-visit exercise.',
      'Night splint for 1 to 3 months for persistent first-step pain, and orthotics used with other treatment rather than alone (Koc 2023 guideline). Confirm the guideline wording against the published text.',
      'Laser offered for short-term relief only, as part of the exercise programme. The evidence cited is for low-level laser (Guimarães 2023, short-term pain; Koc 2023, within rehab); the laser offered is described as a higher-power (Class IV) type with less study for heel pain. Confirm the device and this wording, given the practice offers laser.',
      'Shockwave offered after about 3 to 6 months without improvement, with mixed evidence stated; the 79% figure is from a 22-person study without a comparison group, placed about 6 months after the sessions (Hammer 2005, Guimarães 2023).',
      'PRP framed as short-term relief; steroid injections limited because of fascia rupture risk (Guimarães 2023, OrthoInfo).',
      'Tenex or fasciotomy discussed only after about 12 months of nonsurgical care (OrthoInfo).',
      'Warning signs: infection signs, any sore or colour change with diabetes or poor circulation, and pain after a fall or a pop: same day; night or rest pain and numbness or tingling: before the next visit.',
    ],
  },
} satisfies Journey;
