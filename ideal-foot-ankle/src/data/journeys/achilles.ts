import type { Journey } from './types';

/**
 * Midportion Achilles tendinopathy: left alone, the loading plan followed, and the plan partly
 * followed (exercises stopped early, fast return to sport).
 * Tendon thickness (front to back, at the thickest point) is the charted measure. Values are
 * illustrative: about 8.8 mm in tendinopathy after a mean of 17 months of symptoms (Öhberg 2004);
 * the other, unaffected tendon in the same people measured 5.3 mm before and 5.9 mm after. There is
 * no measure range, because those figures are group averages, not a normal range.
 * No study measured tendons in people who had no treatment, so the left-alone path is drawn
 * unchanged. With loading, the tendon thins only a little over the first year (Beyer 2015, Öhberg 2004,
 * van der Plas 2012) and usually stays thicker than a healthy one.
 * Guideline note: imaging is not used to track treatment, so the pictures illustrate what studies
 * measured; they are not scans the plan asks for.
 */
export default {
  id: 'achilles',
  title: 'Midportion Achilles tendinopathy: the year ahead, left alone or with a plan',
  services: [
    'achilles-tendinitis',
    'tendon-injuries',
    'shockwave-therapy',
    'prp-injections',
    'tenex',
    'laser-therapy',
    'custom-orthotics',
    'diagnostic-ultrasound',
  ],
  problemArea: {
    zone: 'achilles',
    structures: [
      'Achilles tendon, midportion above the heel',
      'paratenon (the thin sheath around the tendon)',
      'calf muscles (gastrocnemius and soleus)',
    ],
    description:
      'Pain and a thick, tender spot in the Achilles tendon, the cord at the back of the ankle that joins the calf muscles to the heel bone. This page is about pain in the middle part of the tendon, a few finger-widths above the heel. It is often stiff first thing in the morning and sore with running, jumping or stairs. Doctors call this tendinopathy: the tendon is overloaded and its fibres have become disorganised. Pain right where the tendon joins the heel bone is treated a little differently.',
  },
  plan: {
    title: 'A typical plan for midportion Achilles tendinopathy',
    intro:
      'The core of the plan is a calf-strengthening programme that loads the tendon a little more each week and runs for months, not weeks. You stay active within a pain limit you agree with your podiatrist, and return to sport step by step. If loading alone is not enough, shockwave therapy can be added. PRP injections did no better than placebo in trials, and a recent US guideline advises against low-level laser for this problem. A procedure is considered only after a long course of active treatment.',
    tasks: [
      {
        id: 'at-exam',
        who: 'podiatrist',
        what:
          'Examine the tendon: find the thick, tender spot and where it sits, check that the tendon is intact with a calf-squeeze test, watch you do heel raises, and compare calf strength on both sides. Look for other causes: pain in both tendons, a lump in the tendon, or other joint or back pain may need blood tests or referral to another doctor. Use a diagnostic ultrasound only if the diagnosis is unclear.',
        when: 'First visit',
        why: 'The diagnosis is usually clear from the exam, and the calf-squeeze test picks up most tears. A national guideline advises referral when an inflammatory joint condition or inherited high cholesterol is suspected. Imaging is for unclear cases, not for tracking progress.',
        sourceIds: ['devos2021', 'maffulli1998'],
      },
      {
        id: 'at-education',
        who: 'podiatrist',
        what:
          'Explain how the tendon responds to load, and agree a pain limit for exercise and sport using a 0 to 10 pain scale.',
        when: 'First visit, then at each review',
        why: 'A pain scale helps you load the tendon enough to help it without flaring it up.',
        sourceIds: ['devos2021', 'silbernagel2007'],
      },
      {
        id: 'at-load',
        who: 'you',
        what:
          'Do your calf-strengthening exercises: heel raises on a step, first on both legs, then on one, slow and heavy enough to be hard. Add weight over the weeks as your podiatrist shows you. If your pain is where the tendon joins the heel bone instead, the programme is different: start on a flat floor without letting the heel drop below level, and your podiatrist will adjust it.',
        when: 'At least 3 times a week for at least 12 weeks, on the schedule your podiatrist sets; keep some calf strengthening going after you recover',
        why: 'Loading exercise is the main treatment. A 2024 US guideline advises exercising at least 3 times a week at the highest load you can manage. In trials, people improved over 12 weeks and kept the gains at one year. In one small 6-week study of people who were not athletes, a lighter version they could manage worked about as well as the classic 180 heel drops a day.',
        sourceIds: ['devos2021', 'chimenti2024', 'alfredson1998', 'beyer2015', 'stevens2014'],
      },
      {
        id: 'at-activity',
        who: 'you',
        what:
          'Stay active within your pain limit. You can keep running and jumping if the pain stays within the limit you agreed. Swap some sessions for cycling or swimming during a flare-up.',
        when: 'Throughout the plan',
        why: 'In a trial, people who kept running and jumping within a pain limit did as well as people who stopped sport for 6 weeks.',
        sourceIds: ['silbernagel2007'],
      },
      {
        id: 'at-heel-lift',
        who: 'podiatrist',
        what: 'Fit heel lifts in both shoes if they ease your pain while you build strength.',
        when: 'From the first visit, if they help',
        why: 'In a trial, heel lifts improved pain and function at 12 weeks at least as much as calf exercises. A 2024 US guideline says heel lifts may be used.',
        sourceIds: ['rabusin2021', 'chimenti2024'],
      },
      {
        id: 'at-orthotics',
        who: 'podiatrist',
        what:
          'Custom orthotics are not a routine part of this plan. They may still be used for a different foot problem.',
        when: 'Only if another foot problem calls for them',
        why: 'In a trial, custom orthotics added nothing over sham inserts for this tendon when used with calf exercises. A 2024 US guideline makes no recommendation either way because the evidence conflicts.',
        sourceIds: ['munteanu2015', 'chimenti2024'],
      },
      {
        id: 'at-return',
        who: 'together',
        what:
          'Return to full sport in steps over a few months, not days. Your podiatrist checks your pain and your single-leg heel raises before each step up.',
        when: 'As pain and strength allow',
        why: 'A return to sport within days is linked to a higher chance of the pain coming back. Most athletes do get back to their sport.',
        sourceIds: ['devos2021'],
      },
      {
        id: 'at-review',
        who: 'together',
        what: 'Review your pain, your function and how much load you can manage, and adjust the programme.',
        when: 'At each follow-up visit',
        why: 'Progress is judged by how you feel and what you can do. Repeat scans are not needed to track it.',
        sourceIds: ['devos2021'],
      },
      {
        id: 'at-shockwave',
        who: 'podiatrist',
        what:
          'If you are not improving enough after about 12 weeks of loading, discuss adding shockwave therapy: pulses of sound energy passed through the skin over the tendon. Keep the exercises going.',
        when: 'After about 12 weeks without enough improvement',
        why: 'A national guideline lists it as an option when exercise alone is not enough. Evidence for the Achilles is mixed: one trial found it about as helpful as exercise, while a review found little effect.',
        sourceIds: ['devos2021', 'rompe2007', 'charles2023'],
      },
      {
        id: 'at-injection',
        who: 'together',
        what:
          'Talk through other options with care. Platelet-rich plasma (PRP), made from your own blood, did no better than a placebo injection in two trials. Steroid injections near the tendon call for caution. A 2024 US guideline advises against low-level laser for this tendon problem; higher-power (Class IV) laser is a different type that has had little study for this tendon.',
        when: 'Only if loading and other steps have not helped',
        why: 'You can weigh the cost and effort against a small or uncertain benefit.',
        sourceIds: ['kearney2021', 'devos2010', 'chimenti2024', 'martimbianco2020', 'devos2021'],
      },
      {
        id: 'at-procedure',
        who: 'together',
        what:
          'Consider a procedure, such as Tenex, which removes damaged tendon tissue through a small cut, or a referral for surgery, only if pain persists after at least 6 months of active treatment.',
        when: 'After at least 6 months of active treatment without recovery',
        why: 'Most people improve without a procedure.',
        sourceIds: ['devos2021'],
      },
      {
        id: 'at-emergency',
        who: 'you',
        what:
          'Call 911 if you have chest pain that is worse when you breathe in, sudden trouble breathing, a fast or uneven heartbeat, or you cough up blood or faint.',
        when: 'Any time',
        why: 'Rarely, a blood clot from the leg travels to the lungs. That needs emergency care.',
        sourceIds: ['cdc-clots'],
      },
      {
        id: 'at-urgent',
        who: 'you',
        what:
          'Get seen the same day if you feel a sudden pop or sharp pain at the back of the ankle or can feel a dent or gap in the tendon; if your calf becomes swollen, warm, red and tender; or if you have diabetes and notice a sore or break in the skin at the back of the heel.',
        when: 'Any time between visits',
        why: 'A tear is uncommon in tendinopathy but needs prompt care. Calf swelling and tenderness can be a blood clot, which needs checking soon. Foot sores need prompt care when you have diabetes.',
        sourceIds: ['yasui2017', 'maffulli1998', 'cdc-clots', 'iwgdf-prevention2023'],
      },
      {
        id: 'at-antibiotic',
        who: 'you',
        what:
          'If the tendon pain started while you were taking, or in the months after, an antibiotic such as ciprofloxacin or levofloxacin, rest the tendon and call the doctor who prescribed it straight away. Tell your podiatrist too.',
        when: 'Any time you are prescribed one of these antibiotics',
        why: 'These antibiotics, called fluoroquinolones, raise the chance of tendon problems and tears during treatment and for up to several months after, most often in people over 60. A national guideline advises avoiding them where possible in people with this tendon problem.',
        sourceIds: ['medlineplus-cipro', 'devos2021'],
      },
      {
        id: 'at-warning',
        who: 'you',
        what: 'Tell your podiatrist at your next visit if the other Achilles starts to hurt.',
        when: 'Any time between visits',
        why: 'The other tendon can become sore too: in one long-term study, 41% later had symptoms on the other side.',
        sourceIds: ['paavola2000'],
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
        'How this tendon does over years without any treatment has not been studied. No plan and no loading programme: you rest when it hurts and go back to sport when it feels better. For pain that has lasted months, little improvement is expected in the short term from waiting and seeing. Over years most people recover, usually after some treatment. A tear of the tendon is uncommon.',
      stages: [
        {
          id: 'w0',
          label: 'After months of pain',
          at: { value: 0, unit: 'week' },
          title: 'The tendon has thickened above the heel',
          seeing:
            'Ultrasound along the tendon shows a spindle-shaped swelling in its middle part, 2 to 7 cm above the heel bone, about 8.8 mm thick from front to back, with darker, disorganised areas. This thickness was measured in people who had had pain for about a year and a half on average. In the same people, the other, healthy tendon measured about 5 to 6 mm.',
          means:
            'The tendon has been loaded more than it can handle. Its fibres are disorganised and it has thickened. This is tendinopathy.',
          feels: 'Stiffness in the first steps of the morning and pain at the back of the ankle with running, jumping or stairs.',
          likelihood: 'typical',
          measures: [
            {
              id: 'achilles-thickness',
              label: 'Achilles tendon thickness (front to back)',
              value: 8.8,
              unit: 'mm',
              sourceIds: ['ohberg2004'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, Achilles midportion',
              findings: [
                'fusiform thickening of the midportion, AP diameter 8.8 mm',
                'focal hypoechoic areas with loss of the fibrillar pattern',
                'located 2 to 7 cm above the calcaneal insertion',
                'power Doppler: a few neovessels entering the deep (anterior) side of the tendon',
              ],
            },
            {
              modality: 'mri',
              view: 'sagittal PD fat-sat and axial T1 at the midportion',
              findings: [
                'fusiform midportion thickening with intermediate intrasubstance signal',
                'axial: convex anterior tendon margin instead of the normal flat or concave margin',
                'Kager fat pad clear',
              ],
            },
          ],
          anatomy: [
            { structure: 'Achilles tendon midportion', change: 'fusiform thickening to 8.8 mm with tendinosis' },
            { structure: 'paratenon', change: 'normal to mildly thickened' },
            { structure: 'calcaneal insertion', change: 'normal' },
          ],
          sourceIds: ['ohberg2004', 'devos2021', 'beyer2015'],
        },
        {
          id: 'w6',
          label: 'Week 6',
          at: { value: 6, unit: 'week' },
          title: 'Pain with activity carries on',
          seeing:
            'Ultrasound: drawn unchanged, about 8.8 mm thick with dark areas. No study measured tendons in people who had no treatment.',
          means:
            'Rest eases the pain for a while, but rest alone does not strengthen the tendon. Pain often returns as soon as running or jumping starts again.',
          likelihood: 'typical',
          measures: [
            {
              id: 'achilles-thickness',
              label: 'Achilles tendon thickness (front to back)',
              value: 8.8,
              unit: 'mm',
              sourceIds: ['ohberg2004'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, Achilles midportion',
              findings: ['fusiform thickening, AP diameter 8.8 mm', 'focal hypoechoic areas'],
            },
          ],
          anatomy: [{ structure: 'Achilles tendon midportion', change: 'unchanged: thickened with tendinosis' }],
          sourceIds: ['devos2021', 'ohberg2004'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'Little change in the short term',
          seeing: 'Ultrasound: drawn unchanged, about 8.8 mm, with dark areas still visible.',
          means:
            'For pain that has lasted months, a national guideline says to expect little or no improvement in the short term from waiting and seeing. In a trial of people who had already had pain for more than 6 months despite other care, 24% of those told to wait and see were much better or recovered at 4 months, compared with 60% of those who did loading exercises.',
          likelihood: 'typical',
          measures: [
            {
              id: 'achilles-thickness',
              label: 'Achilles tendon thickness (front to back)',
              value: 8.8,
              unit: 'mm',
              sourceIds: ['ohberg2004'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, Achilles midportion',
              findings: ['fusiform thickening, AP diameter 8.8 mm', 'focal hypoechoic areas', 'neovessels on power Doppler'],
            },
          ],
          anatomy: [{ structure: 'Achilles tendon midportion', change: 'thickened with tendinosis' }],
          sourceIds: ['rompe2007', 'devos2021', 'ohberg2004'],
        },
        {
          id: 'm6',
          label: 'Month 6',
          at: { value: 6, unit: 'month' },
          title: 'Pain comes and goes',
          seeing: 'Ultrasound: drawn unchanged, about 8.8 mm, with dark areas.',
          means:
            'Pain often settles with rest and flares again with sport. Going back to sport within days of a flare is linked to the pain coming back.',
          likelihood: 'typical',
          measures: [
            {
              id: 'achilles-thickness',
              label: 'Achilles tendon thickness (front to back)',
              value: 8.8,
              unit: 'mm',
              sourceIds: ['ohberg2004'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, Achilles midportion',
              findings: ['fusiform thickening, AP diameter 8.8 mm', 'focal hypoechoic areas'],
            },
          ],
          anatomy: [{ structure: 'Achilles tendon midportion', change: 'thickened with tendinosis' }],
          sourceIds: ['devos2021', 'ohberg2004'],
        },
        {
          id: 'y1',
          label: 'Year 1',
          at: { value: 1, unit: 'year' },
          title: 'Pain may persist; most people recover over years',
          seeing:
            'Ultrasound: drawn unchanged at about 8.8 mm, because no study measured tendons in people who had no treatment. MRI would show the same thick tendon with grey areas inside it.',
          means:
            'Most people recover over time. Even with treatment, about 1 in 4 to 1 in 3 still have some symptoms up to 10 years later. In an 8-year study of people first treated without surgery, 94 in 100 had no pain or only mild pain at the end, though 29 in 100 had needed surgery along the way. A tear of the tendon is uncommon: in a large database study, 4% of people with tendinopathy later had one, and older people were most at risk.',
          likelihood: 'possible',
          measures: [
            {
              id: 'achilles-thickness',
              label: 'Achilles tendon thickness (front to back)',
              value: 8.8,
              unit: 'mm',
              sourceIds: ['ohberg2004'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, Achilles midportion',
              findings: ['fusiform thickening, AP diameter 8.8 mm', 'focal hypoechoic areas'],
            },
            {
              modality: 'mri',
              view: 'sagittal PD fat-sat',
              findings: ['fusiform midportion thickening with intermediate intrasubstance signal', 'no tendon gap'],
            },
          ],
          anatomy: [{ structure: 'Achilles tendon midportion', change: 'thickened with tendinosis, intact' }],
          sourceIds: ['devos2021', 'paavola2000', 'yasui2017', 'ohberg2004'],
        },
      ],
    },
    {
      id: 'plan-followed',
      label: 'Plan followed',
      kind: 'treatment',
      adherence: 'full',
      services: ['achilles-tendinitis', 'tendon-injuries', 'diagnostic-ultrasound'],
      summary:
        'You do a calf-loading programme at least 3 times a week for at least 12 weeks, stay active within an agreed pain limit, and return to sport step by step. Most people improve over months. The tendon thins a little but usually stays thicker than normal; that is expected and is not a sign the plan has failed. Most people recover, though even with treatment about 1 in 4 to 1 in 3 still have some symptoms years later.',
      stages: [
        {
          id: 'w0',
          label: 'First visit',
          at: { value: 0, unit: 'week' },
          title: 'Diagnosis and a loading plan',
          seeing:
            'If an ultrasound were done, it would show the middle part of the tendon about 8.8 mm thick from front to back, with darker, disorganised areas. The other, healthy tendon in the same people measured about 5 to 6 mm. Ultrasound is only needed if the diagnosis is unclear.',
          means:
            'Your podiatrist confirms the diagnosis by examination and checks the tendon is intact. You start a calf-strengthening programme, agree a pain limit, and may get heel lifts. You also go over the signs that need a call sooner.',
          tasks: [
            'at-exam',
            'at-education',
            'at-load',
            'at-activity',
            'at-heel-lift',
            'at-orthotics',
            'at-emergency',
            'at-urgent',
            'at-antibiotic',
            'at-warning',
          ],
          measures: [
            {
              id: 'achilles-thickness',
              label: 'Achilles tendon thickness (front to back)',
              value: 8.8,
              unit: 'mm',
              sourceIds: ['ohberg2004'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, Achilles midportion (illustration; only if the diagnosis is unclear)',
              findings: [
                'fusiform thickening of the midportion, AP diameter 8.8 mm',
                'focal hypoechoic areas with loss of the fibrillar pattern',
                'power Doppler: a few neovessels on the deep side',
              ],
            },
          ],
          anatomy: [
            { structure: 'Achilles tendon midportion', change: 'fusiform thickening to 8.8 mm with tendinosis' },
            { structure: 'heel', change: 'heel lift in both shoes (surface view only)' },
          ],
          sourceIds: ['ohberg2004', 'devos2021'],
        },
        {
          id: 'w6',
          label: 'Week 6',
          at: { value: 6, unit: 'week' },
          title: 'The exercises get easier and pain starts to ease',
          seeing: 'Ultrasound: about 8.8 mm. The tendon changes slowly; pain eases first.',
          means:
            'In a small 6-week study of people who were not athletes, a lighter programme they could manage did about as well as the full 180 heel drops a day. Keep raising the load as your podiatrist advises.',
          tasks: ['at-load', 'at-activity', 'at-review', 'at-urgent', 'at-warning'],
          measures: [
            {
              id: 'achilles-thickness',
              label: 'Achilles tendon thickness (front to back)',
              value: 8.8,
              unit: 'mm',
              sourceIds: ['ohberg2004'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, Achilles midportion',
              findings: ['fusiform thickening, AP diameter 8.8 mm', 'focal hypoechoic areas'],
            },
          ],
          anatomy: [{ structure: 'Achilles tendon midportion', change: 'thickened with tendinosis' }],
          sourceIds: ['stevens2014', 'ohberg2004'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'Most have less pain and a stronger calf',
          seeing: 'Ultrasound: about 8.6 mm, with fewer small vessels. The tendon is still clearly thick.',
          means:
            'After 12 weeks of loading, trials found clear gains in pain and function, with a small fall in tendon thickness. In one trial, 60% of people doing loading exercises were much better or recovered at 4 months. If you are not improving enough, your podiatrist may add shockwave therapy.',
          tasks: ['at-load', 'at-review', 'at-return', 'at-shockwave'],
          measures: [
            {
              id: 'achilles-thickness',
              label: 'Achilles tendon thickness (front to back)',
              value: 8.6,
              unit: 'mm',
              sourceIds: ['ohberg2004', 'beyer2015'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, Achilles midportion',
              findings: ['fusiform thickening, AP diameter 8.6 mm', 'focal hypoechoic areas remain', 'fewer neovessels on power Doppler'],
            },
          ],
          anatomy: [{ structure: 'Achilles tendon midportion', change: 'slightly thinner, still thickened with tendinosis' }],
          sourceIds: ['beyer2015', 'alfredson1998', 'rompe2007', 'devos2021', 'ohberg2004'],
        },
        {
          id: 'm6',
          label: 'Month 6',
          at: { value: 6, unit: 'month' },
          title: 'Back to sport, a step at a time',
          seeing: 'Ultrasound: about 8.5 mm, still thicker than a healthy tendon.',
          means:
            'A full return to sport without symptoms usually takes a few months of active treatment, and most athletes get back to their sport. If pain persists after at least 6 months of active treatment, a procedure may be discussed.',
          tasks: ['at-load', 'at-return', 'at-review', 'at-procedure'],
          measures: [
            {
              id: 'achilles-thickness',
              label: 'Achilles tendon thickness (front to back)',
              value: 8.5,
              unit: 'mm',
              sourceIds: ['ohberg2004', 'beyer2015'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, Achilles midportion',
              findings: ['fusiform thickening, AP diameter 8.5 mm', 'focal hypoechoic areas remain', 'fewer neovessels'],
            },
          ],
          anatomy: [{ structure: 'Achilles tendon midportion', change: 'slightly thinner, still thickened' }],
          sourceIds: ['devos2021', 'ohberg2004', 'beyer2015'],
        },
        {
          id: 'y1',
          label: 'Year 1',
          at: { value: 1, unit: 'year' },
          title: 'Gains hold; the tendon stays thick',
          seeing:
            'Ultrasound: about 8.4 mm, still thicker than a healthy tendon, with darker areas remaining. Tendons often stay thick after pain settles.',
          means:
            'In trials, gains at 12 weeks held at one year. Most people recover; even with treatment, about 1 in 4 to 1 in 3 still have some symptoms up to 10 years later. Years after a 12-week programme, the tendon’s inner structure looked normal in about 7 in 10 people, but most tendons stayed thicker than a healthy one. In a 5-year follow-up, almost half had tried other treatments along the way. Keep some calf strengthening in your routine.',
          tasks: ['at-load', 'at-review', 'at-warning'],
          measures: [
            {
              id: 'achilles-thickness',
              label: 'Achilles tendon thickness (front to back)',
              value: 8.4,
              unit: 'mm',
              sourceIds: ['ohberg2004', 'beyer2015', 'vanderplas2012'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, Achilles midportion',
              findings: ['fusiform thickening, AP diameter 8.4 mm', 'hypoechoic areas remain', 'fewer neovessels'],
            },
          ],
          anatomy: [{ structure: 'Achilles tendon midportion', change: 'still thickened, some tendinosis remains' }],
          sourceIds: ['beyer2015', 'devos2021', 'ohberg2004', 'vanderplas2012'],
        },
      ],
    },
    {
      id: 'plan-partly-followed',
      label: 'Plan partly followed',
      kind: 'treatment',
      adherence: 'partial',
      services: ['achilles-tendinitis'],
      summary:
        'You start the programme, stop the exercises once the pain eases, and go straight back to full sport. This is common and understandable. The way back is to restart the programme and build up again.',
      stages: [
        {
          id: 'w6',
          label: 'Week 6',
          at: { value: 6, unit: 'week' },
          title: 'Pain eases, so the exercises stop',
          seeing: 'Ultrasound: about 8.8 mm, unchanged.',
          means:
            'Pain often eases in the first weeks, before the tendon has had time to adapt. The recommended programme runs for at least 12 weeks.',
          likelihood: 'typical',
          tasks: ['at-load', 'at-return'],
          measures: [
            {
              id: 'achilles-thickness',
              label: 'Achilles tendon thickness (front to back)',
              value: 8.8,
              unit: 'mm',
              sourceIds: ['ohberg2004'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, Achilles midportion',
              findings: ['fusiform thickening, AP diameter 8.8 mm', 'focal hypoechoic areas'],
            },
          ],
          anatomy: [{ structure: 'Achilles tendon midportion', change: 'thickened with tendinosis' }],
          sourceIds: ['devos2021', 'ohberg2004'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'Pain returns with sport',
          seeing: 'Ultrasound: about 8.8 mm, with dark areas and small vessels.',
          means:
            'Going back to full sport within days is linked to a higher chance of the pain coming back. If it does, your podiatrist restarts the programme at a lower load.',
          likelihood: 'possible',
          tasks: ['at-load', 'at-review', 'at-return'],
          measures: [
            {
              id: 'achilles-thickness',
              label: 'Achilles tendon thickness (front to back)',
              value: 8.8,
              unit: 'mm',
              sourceIds: ['ohberg2004'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, Achilles midportion',
              findings: ['fusiform thickening, AP diameter 8.8 mm', 'focal hypoechoic areas', 'neovessels on power Doppler'],
            },
          ],
          anatomy: [{ structure: 'Achilles tendon midportion', change: 'thickened with tendinosis' }],
          sourceIds: ['devos2021', 'ohberg2004'],
        },
        {
          id: 'm6',
          label: 'Month 6',
          at: { value: 6, unit: 'month' },
          title: 'Starting the programme again',
          seeing: 'Ultrasound: about 8.8 mm.',
          means:
            'If the pain comes back, the usual step is to restart the programme. Progress is then counted from the restart, so a full return to sport comes later than on the plan-followed path.',
          likelihood: 'possible',
          tasks: ['at-load', 'at-activity', 'at-review'],
          measures: [
            {
              id: 'achilles-thickness',
              label: 'Achilles tendon thickness (front to back)',
              value: 8.8,
              unit: 'mm',
              sourceIds: ['ohberg2004'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, Achilles midportion',
              findings: ['fusiform thickening, AP diameter 8.8 mm', 'focal hypoechoic areas'],
            },
          ],
          anatomy: [{ structure: 'Achilles tendon midportion', change: 'thickened with tendinosis' }],
          sourceIds: ['devos2021', 'ohberg2004'],
        },
        {
          id: 'y1',
          label: 'Year 1',
          at: { value: 1, unit: 'year' },
          title: 'Pain may still come and go',
          seeing: 'Ultrasound: about 8.6 mm, still darker than normal in places.',
          means:
            'Most people recover over time; even with treatment, about 1 in 4 to 1 in 3 still have some symptoms up to 10 years later. The way back is the same: keep the programme going and return to sport gradually.',
          likelihood: 'possible',
          tasks: ['at-load', 'at-return', 'at-review'],
          measures: [
            {
              id: 'achilles-thickness',
              label: 'Achilles tendon thickness (front to back)',
              value: 8.6,
              unit: 'mm',
              sourceIds: ['ohberg2004', 'beyer2015'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis, Achilles midportion',
              findings: ['fusiform thickening, AP diameter 8.6 mm', 'residual hypoechoic areas'],
            },
          ],
          anatomy: [{ structure: 'Achilles tendon midportion', change: 'thickened with residual tendinosis' }],
          sourceIds: ['devos2021', 'ohberg2004'],
        },
      ],
    },
  ],
  caveat:
    'Your podiatrist will set your own plan and timeline. This page shows a typical course from published studies, not advice for you. The scans are computer-generated illustrations, not a patient’s images, and repeat scans are not needed to track this condition.',
  sources: [
    {
      id: 'devos2021',
      label: 'de Vos et al., Dutch multidisciplinary guideline on Achilles tendinopathy, Br J Sports Med 2021',
      pmid: '34187784',
      doi: '10.1136/bjsports-2020-103867',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8479731/',
      supports:
        'Midportion symptoms sit 2 to 7 cm above the insertion and insertional within 2 cm; for insertional tendinopathy, consider exercises on a flat surface at first; no imaging is needed when the clinical criteria fit, and imaging should not be used to monitor treatment; consider referral to a rheumatologist when spondyloarthritis is suspected and to a general medical consultant when familial hypercholesterolaemia is suspected; consider avoiding fluoroquinolones; there is insufficient insight into the natural course without active treatment; patients with chronic tendinopathy should expect no or only limited improvement in the short term from a wait-and-see policy; progressive calf strengthening for at least 12 weeks with a pain scale to monitor, and continuing calf exercise after recovery; shockwave, other passive modalities such as laser, and injection therapies including PRP can be considered if exercise is not enough; caution with corticosteroid injections; surgery only after at least six months of active treatment; return to sports within days is linked to more recurrence; a full return usually takes a few months; the majority of patients recover, but symptoms may persist at least up to 10 years in 23% to 37%, despite treatment; 85% of athletes return to sport.',
    },
    {
      id: 'chimenti2024',
      label: 'Chimenti et al., midportion Achilles tendinopathy clinical practice guideline, J Orthop Sports Phys Ther 2024',
      pmid: '39611662',
      doi: '10.2519/jospt.2024.0302',
      supports:
        'US physical therapy guideline: tendon loading exercise is recommended, at least 3 times a week at an intensity as high as tolerated; clinicians may use heel lifts; because evidence is contradictory, no recommendation can be made for foot orthoses; clinicians should not use low-level laser therapy for midportion Achilles tendinopathy.',
    },
    {
      id: 'rompe2007',
      label: 'Rompe et al., eccentric loading, shockwave or wait and see, Am J Sports Med 2007',
      pmid: '17244902',
      doi: '10.1177/0363546506295940',
      supports:
        'In chronic recalcitrant midportion Achilles tendinopathy (symptoms over 6 months, after more than 3 months of unsuccessful care), 60% with eccentric loading, 52% with shockwave and 24% with wait and see were completely recovered or much improved at 4 months.',
    },
    {
      id: 'paavola2000',
      label: 'Paavola et al., 8-year prognosis of Achilles tendinopathy, Am J Sports Med 2000',
      pmid: '11032217',
      doi: '10.1177/03635465000280050301',
      supports:
        'In people with acute or subchronic Achilles tendinopathy (under 6 months) first treated without surgery, at 8 years 94% had no or only mild pain, 84% had full activity, 29% had needed surgery, and 41% developed symptoms in the initially uninvolved tendon; ultrasound changes often remained.',
    },
    {
      id: 'ohberg2004',
      label: 'Öhberg et al., tendon thickness after eccentric training, Br J Sports Med 2004',
      pmid: '14751936',
      doi: '10.1136/bjsm.2001.000284',
      supports:
        'In people with a mean of 17.1 months of symptoms, tendinosis thickness fell from 8.8 mm to 7.6 mm a mean 3.8 years after 12-week eccentric training; the unaffected tendons measured 5.3 mm before and 5.9 mm after; structure was normal in 19 of 26 tendons, and remaining abnormality went with pain.',
    },
    {
      id: 'vanderplas2012',
      label: 'van der Plas et al., 5-year follow-up of the heel-drop programme, Br J Sports Med 2012',
      pmid: '22075719',
      doi: '10.1136/bjsports-2011-090035',
      supports:
        'At 5 years, function scores improved, tendon thickness went from 8.05 to 7.50 mm, 48.3% had received other treatments, and mild pain may remain.',
    },
    {
      id: 'alfredson1998',
      label: 'Alfredson et al., heavy-load eccentric calf training, Am J Sports Med 1998',
      pmid: '9617396',
      doi: '10.1177/03635465980260030301',
      supports: 'After 12 weeks of heavy-load eccentric calf training, pain during activity fell and calf strength recovered.',
    },
    {
      id: 'stevens2014',
      label: 'Stevens and Tan, Alfredson protocol versus do-as-tolerated, J Orthop Sports Phys Ther 2014',
      pmid: '24261927',
      doi: '10.2519/jospt.2014.4720',
      supports:
        'In 28 non-athletes over 6 weeks, the Alfredson protocol (180 heel drops a day) and a do-as-tolerated programme both improved function; pain fell significantly only in the do-as-tolerated group; there was no difference between groups.',
    },
    {
      id: 'beyer2015',
      label: 'Beyer et al., heavy slow resistance versus eccentric training, Am J Sports Med 2015',
      pmid: '26018970',
      doi: '10.1177/0363546515584760',
      supports:
        'In chronic midportion tendinopathy, both programmes over 12 weeks improved symptoms, with gains maintained at 52 weeks, alongside a significant reduction in tendon thickness and neovascularisation.',
    },
    {
      id: 'silbernagel2007',
      label: 'Silbernagel et al., continued sport with a pain-monitoring model, Am J Sports Med 2007',
      pmid: '17307888',
      doi: '10.1177/0363546506298279',
      supports:
        'Continuing running and jumping with a pain-monitoring model gave no worse outcome than stopping such activity for 6 weeks; both groups improved to 12 months.',
    },
    {
      id: 'yasui2017',
      label: 'Yasui et al., rupture risk in Achilles tendinopathy, Biomed Res Int 2017',
      pmid: '28540301',
      doi: '10.1155/2017/7021862',
      supports: '4.0% of patients diagnosed with Achilles tendinopathy later had a rupture; older patients were most vulnerable.',
    },
    {
      id: 'maffulli1998',
      label: 'Maffulli, clinical diagnosis of Achilles tendon tear, Am J Sports Med 1998',
      pmid: '9548122',
      doi: '10.1177/03635465980260021801',
      supports: 'A palpable gap and the calf-squeeze test identify a tear; the calf-squeeze test had a sensitivity of 0.96.',
    },
    {
      id: 'kearney2021',
      label: 'Kearney et al., PRP versus sham injection, JAMA 2021',
      pmid: '34255009',
      doi: '10.1001/jama.2021.6986',
      supports: 'In 240 people, a single PRP injection did not reduce Achilles tendon dysfunction at 6 months compared with a sham injection.',
    },
    {
      id: 'devos2010',
      label: 'de Vos et al., PRP injection for chronic Achilles tendinopathy, JAMA 2010',
      pmid: '20068208',
      doi: '10.1001/jama.2009.1986',
      supports: 'With eccentric exercise, a PRP injection gave no greater improvement in pain and activity than a saline injection.',
    },
    {
      id: 'rabusin2021',
      label: 'Rabusin et al., heel lifts versus eccentric exercise, Br J Sports Med 2021',
      pmid: '32988930',
      doi: '10.1136/bjsports-2019-101776',
      supports: 'At 12 weeks, heel lifts improved function scores by 26.0 points and eccentric exercise by 17.4 points; the difference was close to but below the clinically important threshold.',
    },
    {
      id: 'munteanu2015',
      label: 'Munteanu et al., customised foot orthoses for Achilles tendinopathy, Br J Sports Med 2015',
      pmid: '25246441',
      doi: '10.1136/bjsports-2014-093845',
      supports: 'Customised foot orthoses were no more effective than sham orthoses alongside eccentric calf exercise.',
    },
    {
      id: 'martimbianco2020',
      label: 'Martimbianco et al., low-level laser for Achilles tendinopathy, Clin Rehabil 2020',
      pmid: '32204620',
      doi: '10.1177/0269215520912820',
      supports: 'Certainty of evidence for low-level laser therapy was low to very low and insufficient to support routine use.',
    },
    {
      id: 'charles2023',
      label: 'Charles et al., shockwave therapy for tendinopathy and plantar fasciitis, meta-analysis, Front Immunol 2023',
      pmid: '37662911',
      doi: '10.3389/fimmu.2023.1193835',
      supports: 'Low to moderate evidence that shockwave therapy has a negligible effect on pain and function in Achilles tendinopathy.',
    },
    {
      id: 'cdc-clots',
      label: 'US Centers for Disease Control and Prevention, About blood clots (venous thromboembolism)',
      url: 'https://www.cdc.gov/blood-clots/about/index.html',
      supports:
        'Signs of a clot in the leg include swelling, pain or tenderness, warmth, and redness or colour change; see a doctor as soon as possible. Signs of a clot in the lungs include trouble breathing, a fast or irregular heartbeat, chest pain that is worse with a deep breath, coughing up blood, and lightheadedness or fainting; seek help immediately.',
    },
    {
      id: 'medlineplus-cipro',
      label: 'MedlinePlus (US National Library of Medicine), ciprofloxacin drug information',
      url: 'https://medlineplus.gov/druginfo/meds/a688016.html',
      supports:
        'Ciprofloxacin increases the risk of tendinitis and tendon rupture during treatment and for up to several months afterward, most often in people over 60; if tendon pain, swelling or stiffness starts, stop the medicine, rest and call the doctor right away; get emergency help for a snap or pop in a tendon.',
    },
    {
      id: 'iwgdf-prevention2023',
      label: 'Bus et al., IWGDF guidelines on the prevention of foot ulcers in persons with diabetes (2023 update), Diabetes Metab Res Rev 2024',
      pmid: '37302121',
      doi: '10.1002/dmrr.3651',
      supports:
        'Educate people with diabetes at risk of foot ulcers to examine their feet daily and, if they find or suspect a pre-ulcerative lesion or ulcer, to contact an appropriately trained healthcare professional rapidly; treat any pre-ulcerative lesion.',
    },
  ],
  signoff: {
    status: 'pending',
    checklist: [
      'Journey limited to midportion tendinopathy, with a note that insertional pain starts on a flat floor without heel drop (Dutch guideline 2021).',
      'Tendon thickness: 8.8 mm after a mean of 17 months of symptoms; the other, unaffected tendon 5.3 mm before and 5.9 mm after (Öhberg 2004); no measure range shown. Left-alone drawn unchanged (no untreated measurements exist); plan drawn thinning modestly to 8.4 mm at one year (Beyer 2015, Öhberg 2004, van der Plas 2012). Confirm.',
      'Loading at least 3 times a week at the highest tolerable load for at least 12 weeks, with a 0 to 10 pain scale and continued sport within the agreed limit (Dutch guideline 2021, Chimenti 2024, Silbernagel 2007). Confirm the 2024 guideline wording against the published text.',
      'Lighter do-as-tolerated programme presented from one small 6-week study in non-athletes (Stevens 2014).',
      'Left-alone path: natural course without treatment not studied; little short-term change expected from wait and see (Dutch guideline); 24% much improved at 4 months with wait and see in people with more than 6 months of failed care (Rompe 2007); 94% no or mild pain at 8 years with 29% surgery (Paavola 2000); 4% later rupture (Yasui 2017).',
      'All three year-one stages: most recover; even with treatment about 1 in 4 to 1 in 3 still have some symptoms up to 10 years (Dutch guideline).',
      'Heel lifts may be used (Rabusin 2021, Chimenti 2024); custom orthotics not routine (Munteanu 2015; no recommendation in Chimenti 2024).',
      'Laser: a 2024 US guideline advises against low-level laser; Class IV laser described as a different type with little study for this tendon. Confirm, given the practice offers laser.',
      'Shockwave after about 12 weeks without enough improvement, with mixed evidence stated (Rompe 2007, Charles 2023).',
      'PRP framed as no better than placebo in two trials (Kearney 2021, de Vos 2010).',
      'Tenex or surgical referral only after at least 6 months of active treatment (Dutch guideline).',
      'Partly-followed path: early stop and return to sport within days linked to recurrence; restart described as the usual step, with no rate claimed (Dutch guideline).',
      'Warning signs: 911 for chest pain or trouble breathing; same day for a pop or gap, a swollen, warm, tender calf, or a heel sore with diabetes; fluoroquinolone tendon pain: rest and call the prescriber (MedlinePlus, Dutch guideline); other tendon sore at the next visit (41%, Paavola 2000).',
      'Report only: the achilles-tendinitis service page says custom orthotics can reduce strain and offers Class IV laser; this conflicts with Munteanu 2015 and Chimenti 2024.',
    ],
  },
} satisfies Journey;
