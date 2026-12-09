import type { Journey } from './types';

/**
 * Lateral ankle sprain with a tear of the anterior talofibular ligament (ATFL): left alone, the
 * rehab plan followed, the plan partly followed (balance work stopped when pain fades), and a
 * branch for chronic anterolateral impingement treated by arthroscopy.
 * Charted measures:
 * - talar tilt on stress testing (a research measure of ligament looseness): 16.1 degrees right
 *   after injury and 3.4 degrees at 3 months in the source study; values between are illustrative.
 * - ATFL thickness on MRI in chronic instability: about 3.1 mm versus 1.7 mm in healthy ankles.
 */
export default {
  id: 'ankle-sprain',
  title: 'Ankle sprain: the year ahead, left alone or with a plan',
  services: ['ankle-sprains', 'kinesiology-taping', 'laser-therapy', 'ankle-arthroscopy', 'digital-x-ray', 'diagnostic-ultrasound'],
  problemArea: {
    zone: 'ankle',
    structures: [
      'anterior talofibular ligament (ATFL)',
      'calcaneofibular ligament',
      'lateral malleolus (the outer ankle bone, the end of the fibula)',
      'anterolateral gutter (the front-outer corner of the ankle joint)',
    ],
    description:
      'The outside of the ankle, where small ligaments join the outer ankle bone to the talus and the heel bone. Rolling the foot inward stretches or tears them. The anterior talofibular ligament (ATFL), at the front, is the one usually torn.',
  },
  plan: {
    title: 'A typical plan for an ankle sprain',
    intro:
      'First your podiatrist checks whether you need an X-ray for a broken bone. Then the ankle is protected for a short time with a brace or tape, and you start moving early. The heart of the plan is balance and strength training, kept up after the pain has gone, and a return to sport in steps you pass by testing, not by the calendar. Passive treatments such as laser are not a substitute for exercise. Surgery is kept for ankles that do not settle after a full exercise programme.',
    tasks: [
      {
        id: 'as-ottawa',
        who: 'podiatrist',
        what:
          'Decide whether you need an X-ray using the Ottawa ankle rules. An X-ray is needed if you could not take four steps right after the injury or at the visit, or if the bone is tender at the back edge or tip of either ankle bone, at the navicular (on the inner midfoot) or at the base of the fifth metatarsal (on the outer midfoot).',
        when: 'First visit',
        why: 'The rules pick up almost all fractures and avoid 30% to 40% of X-rays that are not needed.',
        sourceIds: ['bachmann2003'],
      },
      {
        id: 'as-recheck',
        who: 'podiatrist',
        what:
          'Examine the ankle again once the swelling has gone down, to judge how badly the ligaments are hurt. Use a diagnostic ultrasound of the ATFL if the exam leaves doubt.',
        when: '4 to 5 days after the injury',
        why: 'The exam is most reliable a few days after the injury. Ultrasound finds ATFL tears accurately in experienced hands.',
        sourceIds: ['vuurberg2018', 'lee2020'],
      },
      {
        id: 'as-protect',
        who: 'podiatrist',
        what:
          'Protect the ankle with a brace or tape. For a severe sprain, a short spell in a below-knee cast or a brace may be used.',
        when: 'From the first visit; a cast or brace for about 10 days only if the sprain is severe',
        why: 'A short period of support eases pain and swelling. In a large trial of severe sprains, a 10-day cast or a brace sped up recovery compared with a bandage alone.',
        sourceIds: ['vuurberg2018', 'lamb2009'],
      },
      {
        id: 'as-early',
        who: 'you',
        what:
          'Walk on the ankle as pain allows. Keep the foot raised when you sit in the first days. Move the ankle up and down and in circles several times a day.',
        when: 'From the first days',
        why: 'Early movement eases pain and swelling and helps the ankle work again.',
        sourceIds: ['doherty2017'],
      },
      {
        id: 'as-meds',
        who: 'together',
        what:
          'Ask before taking anti-inflammatory pills such as ibuprofen. They ease pain and swelling, but they have side effects and may slow natural healing.',
        when: 'In the first days, if needed',
        why: 'The guideline advises care with these medicines after a sprain.',
        sourceIds: ['vuurberg2018', 'doherty2017'],
      },
      {
        id: 'as-balance',
        who: 'you',
        what:
          'Do your balance exercises: stand on the injured leg, then on a cushion or wobble board, then with your eyes closed, making them harder as you go. Keep going after the pain has gone.',
        when: '3 times a week for 8 weeks, up to 30 minutes a session',
        why: 'In a trial of 522 athletes, an 8-week home balance programme cut re-sprains over a year from 33% to 22%.',
        sourceIds: ['hupperets2009'],
      },
      {
        id: 'as-strength',
        who: 'you',
        what:
          'Strengthen the muscles on the outside of the lower leg by turning the foot outward against a resistance band, and strengthen the calf with heel raises.',
        when: 'As your plan sets, building up over the weeks',
        why: 'Supervised, exercise-based rehab is preferred over passive treatments because it restores a stable, well-controlled ankle.',
        sourceIds: ['vuurberg2018', 'doherty2017'],
      },
      {
        id: 'as-sport-support',
        who: 'podiatrist',
        what: 'Fit an ankle brace, or show you how to tape, for sport while you rebuild balance and strength.',
        when: 'During sport, as your podiatrist advises',
        why: 'There is strong evidence that braces help prevent another sprain.',
        sourceIds: ['doherty2017', 'vuurberg2018'],
      },
      {
        id: 'as-return',
        who: 'together',
        what:
          'Return to sport in steps: jog, then run, then cut, jump and land. Move up a step only when you can hop and land on the injured leg without pain or wobble.',
        when: 'When you pass each step’s test, not by a date',
        why: 'In one study, people who could not yet do jump-landing tasks 2 weeks after a first sprain, or who had poor balance at 6 months, were more likely to end up with an ankle that keeps giving way.',
        sourceIds: ['doherty2016'],
      },
      {
        id: 'as-warning',
        who: 'you',
        what:
          'Come back before your next visit if you still cannot put weight on the foot, the pain or swelling is getting worse instead of better, or your calf becomes swollen and painful.',
        when: 'Any time',
        why: 'These can point to a broken bone or, rarely, a blood clot in the leg, which was reported in a few people in a large sprain trial.',
        sourceIds: ['bachmann2003', 'lamb2009'],
      },
      {
        id: 'as-chronic',
        who: 'together',
        what:
          'If the ankle keeps giving way, or pain at the front-outer corner of the ankle carries on after a full rehab programme, talk about further tests. When scar tissue is getting pinched in the joint (anterolateral impingement), ankle arthroscopy can remove it. Arthroscopy is keyhole surgery: a small camera and instruments go into the joint through small cuts.',
        when: 'If symptoms continue after a full exercise-based programme',
        why: 'Surgery is kept for ankles that do not respond to thorough exercise-based treatment.',
        sourceIds: ['vuurberg2018', 'katakura2022'],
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
        'No check-up and no rehab plan: you rest until it feels better and then go back to normal. Pain fades fast for most people and most ankles recover, but the ligament takes months to heal and balance can stay off. A share of people go on to have an ankle that keeps giving way.',
      stages: [
        {
          id: 'd0',
          label: 'Day of the injury',
          at: { value: 0, unit: 'day' },
          title: 'The ATFL tears and the ankle swells',
          seeing:
            'Ultrasound shows the ATFL broken through, with dark fluid (blood) around the tear. An MRI would show the torn ligament, swelling around it and fluid in the joint. An X-ray shows swelling on the outside of the ankle and no broken bone.',
          means:
            'The ligament at the front of the outer ankle is torn. Without a check, a broken bone can be missed; the Ottawa ankle rules are the usual way to decide on an X-ray.',
          feels: 'Pain and swelling on the outside of the ankle, often bruising, and trouble walking.',
          likelihood: 'typical',
          imaging: [
            {
              modality: 'xray',
              view: 'ankle AP, mortise and lateral',
              findings: [
                'lateral soft-tissue swelling over the malleolus',
                'no fracture of the malleoli, talus or base of the fifth metatarsal',
                'congruent mortise',
              ],
            },
            {
              modality: 'us',
              view: 'long axis of the ATFL, from the fibula tip to the talar neck',
              findings: ['full-thickness discontinuity of the ATFL', 'hypoechoic hematoma at the tear', 'anterolateral joint effusion'],
            },
            {
              modality: 'mri',
              view: 'axial PD fat-sat at the level of the lateral malleolus tip',
              findings: [
                'ATFL discontinuous with high signal',
                'surrounding soft-tissue edema',
                'joint effusion',
                'calcaneofibular ligament sprained but continuous',
              ],
            },
          ],
          anatomy: [
            { structure: 'ATFL', change: 'complete tear with hematoma' },
            { structure: 'calcaneofibular ligament', change: 'sprained, continuous' },
            { structure: 'lateral soft tissues', change: 'swollen' },
            { structure: 'ankle joint', change: 'effusion' },
          ],
          sourceIds: ['lee2020', 'bachmann2003'],
        },
        {
          id: 'w2',
          label: 'Week 2',
          at: { value: 2, unit: 'week' },
          title: 'Pain fades quickly',
          seeing: 'Ultrasound: the gap in the ligament is filling with soft healing tissue, and the swelling is going down.',
          means:
            'Pain drops fast in the first 2 weeks for most people, so the ankle can feel healed when it is not. Ligament healing takes at least 6 weeks to 3 months.',
          likelihood: 'typical',
          imaging: [
            {
              modality: 'us',
              view: 'long axis of the ATFL',
              findings: ['hypoechoic healing tissue bridging the tear', 'smaller effusion', 'less soft-tissue swelling'],
            },
          ],
          anatomy: [
            { structure: 'ATFL', change: 'early repair tissue bridging the gap' },
            { structure: 'lateral soft tissues', change: 'swelling settling' },
          ],
          sourceIds: ['vanrijn2008', 'hubbard2008'],
        },
        {
          id: 'w6',
          label: 'Week 6',
          at: { value: 6, unit: 'week' },
          title: 'Walking feels normal; the ligament is still healing',
          seeing: 'Ultrasound: the ligament is continuous again but thick and darker than normal.',
          means:
            'Balance and control on the injured leg can stay poor after the pain has gone. In one study, poor balance at 6 months went with a higher chance of an ankle that keeps giving way.',
          likelihood: 'typical',
          imaging: [
            {
              modality: 'us',
              view: 'long axis of the ATFL',
              findings: ['continuous but thickened, hypoechoic ATFL', 'no effusion'],
            },
          ],
          anatomy: [{ structure: 'ATFL', change: 'continuous, thickened, immature scar' }],
          sourceIds: ['doherty2016', 'hubbard2008'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'Scar tissue replaces the torn fibres',
          seeing: 'Ultrasound or MRI: the ATFL has healed into a thicker band of scar tissue.',
          means:
            'Ligament looseness improves over 6 weeks to 1 year, but some ankles stay loose: in studies, 3% to 31% still had a positive drawer test (the ankle slides forward too far when pulled) at 6 months.',
          likelihood: 'typical',
          imaging: [
            {
              modality: 'us',
              view: 'long axis of the ATFL',
              findings: ['continuous, thickened ATFL with mixed echogenicity'],
            },
            {
              modality: 'mri',
              view: 'axial PD fat-sat at the level of the lateral malleolus tip',
              findings: ['thickened, continuous ATFL with intermediate signal', 'no effusion'],
            },
          ],
          anatomy: [{ structure: 'ATFL', change: 'healed as thickened scar' }],
          sourceIds: ['hubbard2008'],
        },
        {
          id: 'y1',
          label: 'Year 1',
          at: { value: 1, unit: 'year' },
          title: 'Some ankles keep giving way',
          seeing:
            'MRI: the ATFL is healed but thick, about 3.1 mm across its middle, where a healthy ATFL measures about 1.7 mm.',
          means:
            'Most people recover. A share develop chronic ankle instability: the ankle feels wobbly and gives way. In one study, 40% had it one year after a first sprain, and in a review of studies 5% to 33% still had pain at one year. In a trial, a third of athletes who did no balance programme sprained the ankle again within a year.',
          likelihood: 'possible',
          measures: [
            {
              id: 'atfl-thickness',
              label: 'ATFL thickness at its midpoint on MRI',
              value: 3.1,
              unit: 'mm',
              range: [1.7, 3.1],
              sourceIds: ['dai2022'],
            },
          ],
          imaging: [
            {
              modality: 'mri',
              view: 'axial PD fat-sat at the level of the lateral malleolus tip',
              findings: ['thickened ATFL, 3.1 mm at its midpoint, with raised signal', 'no effusion'],
            },
          ],
          anatomy: [
            { structure: 'ATFL', change: 'healed but thickened and lax' },
            { structure: 'peroneal muscles', change: 'normal bulk' },
          ],
          sourceIds: ['martin2021', 'herzog2019', 'doherty2016', 'vanrijn2008', 'hupperets2009', 'dai2022'],
        },
      ],
    },
    {
      id: 'plan-followed',
      label: 'Plan followed',
      kind: 'treatment',
      adherence: 'full',
      services: ['ankle-sprains', 'digital-x-ray', 'diagnostic-ultrasound'],
      summary:
        'You get checked for a broken bone, protect the ankle briefly, start moving early, and do a full balance and strength programme before going back to sport in steps. Most people recover well, and the chance of another sprain is lower.',
      stages: [
        {
          id: 'd0',
          label: 'First visit',
          at: { value: 0, unit: 'day' },
          title: 'Checking for a broken bone, then protection',
          seeing:
            'An X-ray, taken only if the Ottawa ankle rules call for one, shows swelling and no broken bone. Ultrasound shows the torn ATFL.',
          means:
            'Your podiatrist uses the Ottawa ankle rules to decide on an X-ray, protects the ankle with a brace or tape, and starts you moving. The ankle is checked again after a few days, once the swelling has settled.',
          tasks: ['as-ottawa', 'as-recheck', 'as-protect', 'as-early', 'as-meds', 'as-warning'],
          measures: [
            {
              id: 'talar-tilt',
              label: 'Ankle looseness: talar tilt on stress testing (research measure)',
              value: 16,
              unit: 'deg',
              range: [3.4, 16.1],
              sourceIds: ['hubbard2008'],
            },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'ankle AP, mortise and lateral',
              findings: ['lateral soft-tissue swelling', 'no fracture', 'congruent mortise'],
            },
            {
              modality: 'us',
              view: 'long axis of the ATFL, from the fibula tip to the talar neck',
              findings: ['full-thickness discontinuity of the ATFL', 'hypoechoic hematoma', 'anterolateral joint effusion'],
            },
          ],
          anatomy: [
            { structure: 'ATFL', change: 'complete tear with hematoma' },
            { structure: 'ankle', change: 'lace-up or semi-rigid brace applied (surface view only)' },
          ],
          sourceIds: ['bachmann2003', 'vuurberg2018', 'lee2020', 'hubbard2008'],
        },
        {
          id: 'w2',
          label: 'Week 2',
          at: { value: 2, unit: 'week' },
          title: 'Moving early; balance training starts',
          seeing: 'Ultrasound: soft healing tissue bridges the tear, and the swelling is less.',
          means:
            'Pain has dropped for most people. You start balance and strength exercises now, while the ligament heals. Tape or a brace combined with exercise is what helps most.',
          tasks: ['as-early', 'as-balance', 'as-strength', 'as-protect', 'as-warning'],
          measures: [
            {
              id: 'talar-tilt',
              label: 'Ankle looseness: talar tilt on stress testing (research measure)',
              value: 13,
              unit: 'deg',
              range: [3.4, 16.1],
              sourceIds: ['hubbard2008'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis of the ATFL',
              findings: ['hypoechoic healing tissue bridging the tear', 'smaller effusion'],
            },
          ],
          anatomy: [{ structure: 'ATFL', change: 'early repair tissue bridging the gap' }],
          sourceIds: ['vanrijn2008', 'vuurberg2018', 'hubbard2008'],
        },
        {
          id: 'w6',
          label: 'Week 6',
          at: { value: 6, unit: 'week' },
          title: 'Balance improves while the ligament heals',
          seeing: 'Ultrasound: the ATFL is continuous again, thicker than normal.',
          means:
            'Ligament healing takes at least 6 weeks to 3 months, so keep the balance programme going; in the trial that tested it, the programme ran for 8 weeks. Sport-specific drills start once you pass the hop and landing tests.',
          tasks: ['as-balance', 'as-strength', 'as-sport-support', 'as-return'],
          measures: [
            {
              id: 'talar-tilt',
              label: 'Ankle looseness: talar tilt on stress testing (research measure)',
              value: 9,
              unit: 'deg',
              range: [3.4, 16.1],
              sourceIds: ['hubbard2008'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis of the ATFL',
              findings: ['continuous but thickened, hypoechoic ATFL', 'no effusion'],
            },
          ],
          anatomy: [{ structure: 'ATFL', change: 'continuous, thickened, maturing scar' }],
          sourceIds: ['hubbard2008', 'hupperets2009'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'Back to sport, in steps',
          seeing: 'Ultrasound or MRI: the ATFL has healed into a thicker band.',
          means:
            'In one study, ankle looseness on stress testing fell from about 16 degrees right after the injury to about 3 degrees at 3 months. You go back to sport when you pass the hop and landing tests, with a brace for sport.',
          tasks: ['as-return', 'as-sport-support', 'as-balance'],
          measures: [
            {
              id: 'talar-tilt',
              label: 'Ankle looseness: talar tilt on stress testing (research measure)',
              value: 3.4,
              unit: 'deg',
              range: [3.4, 16.1],
              sourceIds: ['hubbard2008'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis of the ATFL',
              findings: ['continuous, thickened ATFL with more regular echotexture'],
            },
            {
              modality: 'mri',
              view: 'axial PD fat-sat at the level of the lateral malleolus tip',
              findings: ['thickened, continuous ATFL with low to intermediate signal', 'no effusion'],
            },
          ],
          anatomy: [{ structure: 'ATFL', change: 'healed as thickened scar, taut' }],
          sourceIds: ['hubbard2008', 'doherty2016', 'doherty2017'],
        },
        {
          id: 'y1',
          label: 'Year 1',
          at: { value: 1, unit: 'year' },
          title: 'Most people are back to normal',
          seeing: 'Ultrasound: a healed ATFL.',
          means:
            'Most people recover. Re-sprains are less common with balance training: in a trial, 22% of athletes who had the programme sprained again within a year, compared with 33% who did not. A brace for sport also helps prevent another sprain.',
          tasks: ['as-sport-support', 'as-balance', 'as-chronic', 'as-warning'],
          measures: [
            {
              id: 'talar-tilt',
              label: 'Ankle looseness: talar tilt on stress testing (research measure)',
              value: 3.4,
              unit: 'deg',
              range: [3.4, 16.1],
              sourceIds: ['hubbard2008'],
            },
          ],
          imaging: [
            {
              modality: 'us',
              view: 'long axis of the ATFL',
              findings: ['continuous ATFL with near-normal fibrillar pattern'],
            },
          ],
          anatomy: [{ structure: 'ATFL', change: 'healed, taut' }],
          sourceIds: ['martin2021', 'hupperets2009', 'doherty2017', 'hubbard2008'],
        },
      ],
    },
    {
      id: 'plan-partly-followed',
      label: 'Plan partly followed',
      kind: 'treatment',
      adherence: 'partial',
      services: ['ankle-sprains'],
      summary:
        'You protect the ankle and start moving, but stop the balance exercises once the pain is gone in the first weeks, and go back to sport without passing the hop and landing tests. This is common. Restarting the balance programme is the way back.',
      stages: [
        {
          id: 'w2',
          label: 'Week 2',
          at: { value: 2, unit: 'week' },
          title: 'The pain is gone, so the exercises stop',
          seeing: 'Ultrasound: soft healing tissue bridges the tear.',
          means:
            'Pain fades fast in the first 2 weeks, but the ligament is still healing and balance is still off. Healing takes at least 6 weeks to 3 months.',
          likelihood: 'typical',
          tasks: ['as-balance', 'as-strength'],
          imaging: [
            {
              modality: 'us',
              view: 'long axis of the ATFL',
              findings: ['hypoechoic healing tissue bridging the tear', 'smaller effusion'],
            },
          ],
          anatomy: [{ structure: 'ATFL', change: 'early repair tissue bridging the gap' }],
          sourceIds: ['vanrijn2008', 'hubbard2008'],
        },
        {
          id: 'w6',
          label: 'Week 6',
          at: { value: 6, unit: 'week' },
          title: 'Back to sport before passing the tests',
          seeing: 'Ultrasound: the ATFL is continuous but still thick and dark.',
          means:
            'In one study, people who could not yet do jump-landing tasks after a first sprain were more likely to develop an ankle that keeps giving way.',
          likelihood: 'possible',
          tasks: ['as-return', 'as-sport-support'],
          imaging: [
            {
              modality: 'us',
              view: 'long axis of the ATFL',
              findings: ['continuous but thickened, hypoechoic ATFL'],
            },
          ],
          anatomy: [{ structure: 'ATFL', change: 'continuous, thickened, immature scar' }],
          sourceIds: ['doherty2016'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'The ankle may feel unsteady',
          seeing: 'Ultrasound or MRI: a healed but thick ATFL.',
          means:
            'In the trial that tested the home balance programme, 23% of athletes followed it fully and 29% partly. The authors judged that partial training was probably not enough to prevent re-sprains.',
          likelihood: 'possible',
          tasks: ['as-balance', 'as-return'],
          imaging: [
            {
              modality: 'mri',
              view: 'axial PD fat-sat at the level of the lateral malleolus tip',
              findings: ['thickened, continuous ATFL with intermediate signal'],
            },
          ],
          anatomy: [{ structure: 'ATFL', change: 'healed as thickened scar' }],
          sourceIds: ['hupperets2009'],
        },
        {
          id: 'y1',
          label: 'Year 1',
          at: { value: 1, unit: 'year' },
          title: 'A higher chance of another sprain',
          seeing: 'MRI: a thick ATFL, about 3.1 mm across its middle, where a healthy one measures about 1.7 mm.',
          means:
            'In that trial, a third of athletes without the programme sprained again within a year. Repeated sprains are linked to chronic ankle instability. Restarting the balance programme and using a brace for sport lowers the risk.',
          likelihood: 'possible',
          tasks: ['as-balance', 'as-sport-support', 'as-chronic'],
          measures: [
            {
              id: 'atfl-thickness',
              label: 'ATFL thickness at its midpoint on MRI',
              value: 3.1,
              unit: 'mm',
              range: [1.7, 3.1],
              sourceIds: ['dai2022'],
            },
          ],
          imaging: [
            {
              modality: 'mri',
              view: 'axial PD fat-sat at the level of the lateral malleolus tip',
              findings: ['thickened ATFL, 3.1 mm at its midpoint, with raised signal'],
            },
          ],
          anatomy: [{ structure: 'ATFL', change: 'healed but thickened and lax' }],
          sourceIds: ['hupperets2009', 'herzog2019', 'doherty2017', 'dai2022'],
        },
      ],
    },
    {
      id: 'plan-followed-arthroscopy',
      label: 'Plan followed, arthroscopy for impingement',
      kind: 'treatment',
      adherence: 'full',
      services: ['ankle-sprains', 'ankle-arthroscopy', 'diagnostic-ultrasound'],
      summary:
        'For people whose pain at the front-outer corner of the ankle carries on after a full rehab programme, because scar tissue and inflamed joint lining get pinched in the joint (anterolateral impingement). Keyhole surgery removes it, and rehab continues afterwards.',
      stages: [
        {
          id: 'm6',
          label: 'Month 6 or later',
          at: { value: 6, unit: 'month' },
          title: 'Pain at the front-outer ankle does not settle',
          seeing:
            'MRI: thick scar tissue and swollen joint lining in the front-outer corner of the ankle joint, with a thickened ATFL of about 3.1 mm.',
          means:
            'Despite full rehab, some people have pain at the front-outer ankle, often when the foot bends up, because tissue gets pinched in the joint. In one study, surgery for this was done on average 36 months after the injury, after nonsurgical care had not helped.',
          tasks: ['as-chronic', 'as-balance', 'as-sport-support'],
          measures: [
            {
              id: 'atfl-thickness',
              label: 'ATFL thickness at its midpoint on MRI',
              value: 3.1,
              unit: 'mm',
              range: [1.7, 3.1],
              sourceIds: ['dai2022'],
            },
          ],
          imaging: [
            {
              modality: 'mri',
              view: 'axial PD fat-sat at the level of the lateral malleolus tip',
              findings: [
                'intermediate-signal soft-tissue mass filling the anterolateral gutter (synovitis and scar)',
                'thickened ATFL, 3.1 mm at its midpoint',
                'small effusion',
              ],
            },
          ],
          anatomy: [
            { structure: 'anterolateral gutter', change: 'filled with hypertrophic synovium and fibrous scar' },
            { structure: 'ATFL', change: 'thickened' },
          ],
          sourceIds: ['meislin1993', 'dai2022', 'katakura2022'],
        },
        {
          id: 'm7',
          label: 'Month 7',
          at: { value: 7, unit: 'month' },
          title: 'Ankle arthroscopy',
          seeing:
            'A cut-away view shows a small camera entering the front of the ankle on the inner side of the front tendons, and a shaver entering on the outer side. The shaver clears the scar tissue and swollen lining from the front-outer corner.',
          means:
            'This is keyhole surgery. In one study, people were allowed to walk on the foot as comfort allowed after the operation. Studies of this surgery were small and of low quality.',
          tasks: ['as-warning'],
          imaging: [
            {
              modality: 'section',
              view: 'axial section through the ankle joint at the level of the talar dome',
              findings: [
                'arthroscope through the anteromedial portal, medial to tibialis anterior',
                'shaver through the anterolateral portal, lateral to peroneus tertius',
                'hypertrophic synovium and fibrous scar in the anterolateral gutter being removed',
                'talar dome cartilage intact',
              ],
            },
          ],
          anatomy: [
            { structure: 'anterolateral gutter', change: 'being cleared arthroscopically' },
            { structure: 'skin', change: 'anteromedial and anterolateral portal incisions' },
          ],
          sourceIds: ['meislin1993', 'katakura2022'],
        },
        {
          id: 'm9',
          label: 'Month 9',
          at: { value: 9, unit: 'month' },
          title: 'Rehab after surgery',
          seeing: 'MRI: the front-outer corner of the joint is clear. The ATFL is still thick.',
          means:
            'Balance and strength training continue after surgery. In the studies reviewed, 8.3% to 20.0% of people sprained the ankle again later, and a new sprain made the outcome worse in one study, so the brace and balance work still matter.',
          tasks: ['as-balance', 'as-strength', 'as-sport-support', 'as-return'],
          measures: [
            {
              id: 'atfl-thickness',
              label: 'ATFL thickness at its midpoint on MRI',
              value: 3.1,
              unit: 'mm',
              range: [1.7, 3.1],
              sourceIds: ['dai2022'],
            },
          ],
          imaging: [
            {
              modality: 'mri',
              view: 'axial PD fat-sat at the level of the lateral malleolus tip',
              findings: ['clear anterolateral gutter', 'thickened ATFL', 'healed portal tracts'],
            },
          ],
          anatomy: [
            { structure: 'anterolateral gutter', change: 'clear' },
            { structure: 'ATFL', change: 'thickened' },
          ],
          sourceIds: ['katakura2022', 'elsayed2010', 'dai2022'],
        },
        {
          id: 'y1',
          label: 'Year 1 and after',
          at: { value: 1, unit: 'year' },
          title: 'Most report a good outcome',
          seeing: 'MRI: the joint corner stays clear.',
          means:
            'In one study followed for an average of 30 months, 94% of people had an excellent or good outcome. A review of 203 people found an average score of about 90 out of 100 on a standard ankle scale. In another study, the few people whose ankle was also unstable did less well and later needed surgery to tighten the ligaments.',
          tasks: ['as-sport-support', 'as-balance', 'as-warning'],
          imaging: [
            {
              modality: 'mri',
              view: 'axial PD fat-sat at the level of the lateral malleolus tip',
              findings: ['clear anterolateral gutter', 'no effusion'],
            },
          ],
          anatomy: [{ structure: 'anterolateral gutter', change: 'clear' }],
          sourceIds: ['kim2000', 'katakura2022', 'meislin1993'],
        },
      ],
    },
  ],
  caveat:
    'Your podiatrist will set your own plan and timeline. This page shows a typical course from published studies, not advice for you. The scans are computer-generated illustrations, not a patient’s images.',
  sources: [
    {
      id: 'vanrijn2008',
      label: 'van Rijn et al., clinical course of acute ankle sprains, systematic review, Am J Med 2008',
      pmid: '18374692',
      doi: '10.1016/j.amjmed.2007.11.018',
      supports:
        'Pain decreases rapidly in the first 2 weeks; 5% to 33% still have pain after 1 year; 36% to 85% report full recovery within 3 years; re-sprains in 3% to 34%.',
    },
    {
      id: 'doherty2016',
      label: 'Doherty et al., recovery from a first-time lateral ankle sprain, Am J Sports Med 2016',
      pmid: '26912285',
      doi: '10.1177/0363546516628870',
      supports:
        'After a first-time sprain, being unable to complete jump-landing tasks at 2 weeks, and poorer balance and self-reported function at 6 months, predicted chronic ankle instability at 12 months.',
    },
    {
      id: 'herzog2019',
      label: 'Herzog et al., epidemiology of ankle sprains and chronic ankle instability, J Athl Train 2019',
      pmid: '31135209',
      doi: '10.4085/1062-6050-447-17',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6602402/',
      supports:
        'Reports a chronic ankle instability prevalence of 40% one year after a first-time lateral ankle sprain; recurrent sprains are linked with chronic ankle instability.',
    },
    {
      id: 'vuurberg2018',
      label: 'Vuurberg et al., ankle sprain guideline update, Br J Sports Med 2018',
      pmid: '29514819',
      doi: '10.1136/bjsports-2017-098106',
      supports:
        'Ligament damage is assessed most reliably by delayed examination 4 to 5 days after injury; short immobilisation may relieve pain and swelling, but tape or a brace with exercise helps most; supervised exercise is preferred over passive modalities; care with NSAIDs, which may suppress healing; surgery only for cases that do not respond to exercise-based treatment; braces help prevent recurrence.',
    },
    {
      id: 'bachmann2003',
      label: 'Bachmann et al., accuracy of the Ottawa ankle rules, systematic review, BMJ 2003',
      pmid: '12595378',
      doi: '10.1136/bmj.326.7386.417',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC149439/',
      supports:
        'The rules use the ability to walk four steps and tenderness at the posterior edge or tip of either malleolus, the navicular or the base of the fifth metatarsal; sensitivity is almost 100% and they reduce unnecessary X-rays by 30% to 40%.',
    },
    {
      id: 'hubbard2008',
      label: 'Hubbard and Hicks-Little, ankle ligament healing after acute sprain, J Athl Train 2008',
      pmid: '18833315',
      doi: '10.4085/1062-6050-43.5.523',
      supports:
        'Ligament healing took at least 6 weeks to 3 months; laxity improved over 6 weeks to 1 year; stress talar tilt was 16.1 degrees immediately after injury and 3.4 degrees at 3 months in one study; 3% to 31% had a positive anterior drawer test at 6 months.',
    },
    {
      id: 'hupperets2009',
      label: 'Hupperets et al., home proprioceptive training and recurrent sprains, BMJ 2009',
      pmid: '19589822',
      doi: '10.1136/bmj.b2684',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2714677/',
      supports:
        'In 522 athletes, an 8-week home programme of 3 sessions a week, up to 30 minutes each, cut re-sprains over one year from 33% to 22%; 23% fully and 29% partly complied, and the authors judged partial compliance probably insufficient to prevent recurrence.',
    },
    {
      id: 'doherty2017',
      label: 'Doherty et al., treatment and prevention of ankle sprain, overview of reviews, Br J Sports Med 2017',
      pmid: '28053200',
      doi: '10.1136/bjsports-2016-096178',
      supports:
        'Strong evidence for NSAIDs and early mobilisation for pain, swelling and function; moderate evidence for exercise; strong evidence for bracing and moderate for neuromuscular training to prevent recurrence.',
    },
    {
      id: 'lamb2009',
      label: 'Lamb et al., mechanical supports for severe ankle sprain, Lancet 2009',
      pmid: '19217992',
      doi: '10.1016/S0140-6736(09)60206-3',
      supports:
        'For severe sprains, a 10-day below-knee cast or a brace gave faster recovery than a tubular compression bandage; side effects were rare but included deep-vein thrombosis and pulmonary embolus.',
    },
    {
      id: 'martin2021',
      label: 'Martin et al., lateral ankle ligament sprains clinical practice guideline, J Orthop Sports Phys Ther 2021',
      pmid: '33789434',
      doi: '10.2519/jospt.2021.0302',
      supports: 'Most people have resolution of symptoms after a lateral ankle sprain, but complaints of instability may continue as chronic ankle instability.',
    },
    {
      id: 'lee2020',
      label: 'Lee and Yun, ultrasound for ATFL tear, meta-analysis, Eur J Trauma Emerg Surg 2020',
      pmid: '31187159',
      doi: '10.1007/s00068-019-01169-3',
      supports:
        'Pooled diagnostic accuracy of ultrasound for ATFL tear was 0.95 (0.92 for acute tears) against surgical findings; a high-frequency probe and an experienced examiner are needed.',
    },
    {
      id: 'dai2022',
      label: 'Dai et al., ATFL and CFL on MRI in chronic ankle instability, Br J Radiol 2022',
      pmid: '35766941',
      doi: '10.1259/bjr.20220155',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10996958/',
      supports:
        'ATFL thickness at its intermediate site was 3.07 mm in ankles with chronic instability and 1.71 mm in healthy ankles, with higher signal in injured ankles.',
    },
    {
      id: 'katakura2022',
      label: 'Katakura et al., arthroscopic treatment of anterolateral impingement, systematic review, Orthop Traumatol Surg Res 2022',
      pmid: '34856406',
      doi: '10.1016/j.otsr.2021.103159',
      supports:
        'Eight low-level studies, 203 patients: mean AOFAS score 90.1 at follow-up after arthroscopic debridement; new ankle sprains in 8.3% to 20.0%; evidence grade C.',
    },
    {
      id: 'kim2000',
      label: 'Kim and Ha, arthroscopic treatment of anterolateral soft-tissue impingement, J Bone Joint Surg Br 2000',
      pmid: '11041593',
      doi: '10.1302/0301-620x.82b7.9870',
      supports: 'In 52 patients followed for a mean of 30 months after arthroscopic debridement, 94% had an excellent or good outcome.',
    },
    {
      id: 'meislin1993',
      label: 'Meislin et al., arthroscopic treatment of synovial impingement of the ankle, Am J Sports Med 1993',
      pmid: '8465910',
      doi: '10.1177/036354659302100204',
      supports:
        'All patients had failed conservative treatment; surgery was at an average of 36 months after injury; arthroscopy found hypertrophic synovium and scar anterolaterally; patients were weight-bearing as tolerated afterwards; 26 of 29 had excellent or good results; the 3 patients with ankle instability had fair results and later needed lateral ankle reconstruction.',
    },
    {
      id: 'elsayed2010',
      label: 'Moustafa El-Sayed, arthroscopic treatment of anterolateral impingement, J Foot Ankle Surg 2010',
      pmid: '20350820',
      doi: '10.1053/j.jfas.2010.02.005',
      supports: 'New inversion injuries after arthroscopic treatment, along with cartilage and syndesmotic lesions, worsened the final outcome.',
    },
  ],
  signoff: {
    status: 'pending',
    checklist: [
      'Ottawa ankle rules wording for the first visit, and that the practice uses them before ordering a digital X-ray (Bachmann 2003).',
      'Re-examination 4 to 5 days after injury, and diagnostic ultrasound of the ATFL when the exam is unclear (Vuurberg 2018, Lee 2020).',
      'Protection with brace or tape; 10-day below-knee cast or brace only for severe sprains (Lamb 2009).',
      'Balance programme dose: 3 sessions a week for 8 weeks, up to 30 minutes, and the 33% to 22% re-sprain figures (Hupperets 2009).',
      'Return to sport by passing hop and landing tests rather than by date (Doherty 2016).',
      'Left-alone figures: 40% chronic instability at one year after a first sprain (Herzog 2019 citing Doherty 2016); 5% to 33% pain at one year (van Rijn 2008).',
      'Talar tilt chart: 16.1 degrees after injury and 3.4 degrees at 3 months from one study; values at 2 and 6 weeks are illustrative. Stress X-rays are a research measure and are not part of the plan.',
      'ATFL thickness of 3.1 mm versus 1.7 mm comes from an MRI study of chronic instability (Dai 2022).',
      'Arthroscopy path: 94% excellent or good (Kim 2000), mean score about 90 (Katakura 2022), low-quality evidence stated, and timing shown as month 6 or later.',
      'Laser and kinesiology taping are listed on the sprain page but not used in the plan paths; the plan says passive treatments do not replace exercise. Confirm.',
    ],
  },
} satisfies Journey;
