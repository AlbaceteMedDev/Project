import type { Journey, Measure } from './types';

/*
 * Case: a shallow venous leg ulcer just above the inner ankle bone (medial malleolus) in an adult with
 * great saphenous vein reflux, leg swelling, brown skin staining and hardened skin. Arterial flow is normal
 * (ABI checked before compression). Wound area is drawn as an ellipse (pi/4 x length x width); the sizes named
 * in the imaging findings match the area values. Wound colours follow the desaturated clinical palette.
 * Scope: the ulcer sits on the lower leg, above the ankle; see the signoff checklist.
 */

/** Ulcers of 5 cm2 or less have the better outlook with compression (Margolis 2000); larger values carry no range. */
const area = (value: number): Measure => ({
  id: 'wound-area',
  label: 'Wound area',
  value,
  unit: 'cm2',
  ...(value > 0 && value <= 5 ? { range: [0, 5] as [number, number] } : {}),
  sourceIds: ['margolis-2000', 'kantor-2000'],
});

const SURFACE = 'medial view of the lower leg and ankle, centred on the skin just above the medial malleolus';
const TRANSVERSE = 'transverse section of the lower leg about 30 mm above the tip of the medial malleolus, through the ulcer';
const DUPLEX = 'colour duplex ultrasound of the great saphenous vein in the lower leg, long axis, with a calf squeeze';

const LEG_ANATOMY_BASE = [
  { structure: 'skin of the lower leg above the medial malleolus (gaiter area)', change: 'brown haemosiderin staining; hardened, tight skin (lipodermatosclerosis)' },
  { structure: 'subcutaneous fat above the medial malleolus', change: 'fibrosis and oedema' },
  { structure: 'great saphenous vein', change: 'dilated, with reflux (backward flow)' },
  { structure: 'tibia, tendons and deep veins', change: 'normal' },
];

const ulcerSection = (size: string, extra: string[] = []) => ({
  modality: 'section' as const,
  view: TRANSVERSE,
  findings: [
    `Shallow ulcer ${size} wide through the epidermis into the dermis over the medial tibia`,
    'Thickened dermis and fibrotic, oedematous subcutaneous fat around the ulcer (lipodermatosclerosis)',
    'Dilated great saphenous vein in the subcutaneous fat, anteromedial',
    'Tibia, tibialis posterior, flexor digitorum longus and flexor hallucis longus tendons, posterior tibial vessels and Achilles tendon normal',
    ...extra,
  ],
});

export default {
  id: 'venous-ankle-ulcer',
  title: 'A venous leg ulcer above the inner ankle',
  services: ['venous-ulcers', 'wound-care'],
  requiresOffer: 'woundCare',
  problemArea: {
    zone: 'ankle',
    structures: [
      'skin of the lower leg above the medial malleolus (gaiter area)',
      'subcutaneous fat above the medial malleolus',
      'great saphenous vein',
      'deep veins of the lower leg',
      'medial malleolus',
    ],
    description:
      'A shallow open sore on the inner side of the lower leg, just above the ankle bone (the medial malleolus). The valves in the leg veins no longer close well, so blood flows back down and pools, and the pressure in the veins of the lower leg stays high. Over time the leg swells, the skin stains brown and hardens, and it can break down into an ulcer.',
  },
  plan: {
    title: 'What wound care for a venous leg ulcer typically involves',
    intro:
      'This is the plan a podiatrist typically sets for a venous leg ulcer, working with other clinicians, following published guidelines. It shows what wound care involves; it is not advice for you. Your own plan depends on the blood flow in your arteries, the size and age of the ulcer, what the vein scan shows and your general health.',
    tasks: [
      {
        id: 'abi-first',
        who: 'podiatrist',
        what: 'Before any compression, your podiatrist feels the pulses in your feet and measures the blood pressure at your ankle and arm. This gives the ankle-brachial index (ABI).',
        when: 'At the first visit, before compression starts, and again if things change',
        why: 'Compression squeezes the leg. If the arteries are also narrowed, strong compression can cut off blood flow. In one widely used guide, an ABI below 0.5 rules compression out, 0.5 to 0.8 allows only light compression, and 0.8 to 1.3 allows full compression.',
        sourceIds: ['ratliff-2016', 'bowers-2020'],
      },
      {
        id: 'compression',
        who: 'together',
        what: 'Wear the compression bandage your podiatrist applies, from the base of the toes to just below the knee. Keep it on and dry between visits, and do not loosen or cut it yourself.',
        when: 'Day and night until the ulcer has closed; bandages are changed at each visit, often weekly',
        why: 'Compression pushes fluid out of the leg and lowers the pressure in the veins. Ulcers heal more often with compression than without it, and bandages with several layers work better than one layer.',
        sourceIds: ['omeara-2012', 'barwell-2004', 'bowers-2020', 'ratliff-2016'],
      },
      {
        id: 'elevate-move',
        who: 'you',
        what: 'When you rest, raise your leg above the level of your heart, for example lying down with your leg on pillows. Walk and move your ankles often. Do not sit or stand still for long periods.',
        when: 'Every day, whenever you rest',
        why: 'Raising the leg lets blood drain back toward the heart, and the calf muscle pumps blood up the leg when you walk.',
        sourceIds: ['bowers-2020', 'medlineplus-venous'],
      },
      {
        id: 'dressing-skin',
        who: 'together',
        what: 'Your podiatrist cleans the ulcer, removes slough (soft yellow dead tissue) when needed, and covers the wound with a dressing that soaks up fluid. Use the moisturiser your podiatrist suggests on the dry skin around the wound, not in it.',
        when: 'At each visit, and every day for the skin care',
        why: 'Slough over more than half of the ulcer has been linked to slower healing, and a wound kept moist heals faster than one left to dry out. Moisturiser under compression helps prevent dry, itchy, inflamed skin.',
        sourceIds: ['bowers-2020', 'margolis-1999', 'ratliff-2016'],
      },
      {
        id: 'measure',
        who: 'podiatrist',
        what: 'Your podiatrist measures the ulcer at each visit and compares it with the first visit.',
        when: 'At each visit',
        why: 'How much the ulcer shrinks in the first 4 weeks helps predict whether it will heal by 24 weeks. If it is not shrinking, the plan is reviewed.',
        sourceIds: ['kantor-2000', 'margolis-1999'],
      },
      {
        id: 'duplex-referral',
        who: 'together',
        what: 'A vein ultrasound scan (venous duplex) is arranged to show which valves leak. If a vein near the surface, such as the great saphenous vein, leaks, you are referred to a vein specialist to talk about closing it from inside with heat, called endovenous ablation, or with surgery.',
        when: 'Soon after the first visit',
        why: 'In a large trial, closing the leaking vein early, while also wearing compression, healed ulcers faster: a median of 56 days against 82 days when it was put off. Treating the leaking vein also lowered the chance of the ulcer coming back.',
        sourceIds: ['gohel-2018', 'barwell-2004', 'gohel-2007', 'bowers-2020'],
      },
      {
        id: 'shared-care',
        who: 'together',
        what: 'Your podiatrist works with your primary care doctor and, when needed, a vein specialist or a wound clinic. They share findings and agree who does what.',
        when: 'Throughout care',
        why: 'Venous ulcer care has several parts: wound care, compression, vein tests and sometimes a vein procedure, and more than one clinician may be involved.',
        sourceIds: ['odonnell-2014'],
      },
      {
        id: 'stockings',
        who: 'you',
        what: 'Once the ulcer has closed, wear below-knee compression stockings every day. If they are hard to put on or uncomfortable, tell your podiatrist: there are devices that help you put them on, and other types and strengths.',
        when: 'Every day, from the time the ulcer closes, for the long term',
        why: 'Venous ulcers often come back. In one long study, everyone who stopped wearing their stockings had another ulcer within 3 years, against 16 in 100 of those who kept wearing them. Guidance is to wear the highest strength you find comfortable.',
        sourceIds: ['mayberry-1991', 'nelson-2006', 'ratliff-2016', 'barwell-2004'],
      },
      {
        id: 'warning-signs',
        who: 'you',
        what: 'Call your podiatrist the same day if the ulcer gets bigger, more painful or smells bad, if the skin around it turns red, hot and swollen, if you have a fever, or if the bandage feels too tight or your toes turn pale, blue, cold or numb. Call your doctor the same day if one calf becomes newly swollen, red, warm and painful. Call 911 for chest pain, trouble breathing or fainting.',
        when: 'Between visits',
        why: 'These can be signs of infection, of a bandage that is too tight, or of a blood clot in a deep vein (deep vein thrombosis), which can travel to the lungs.',
        sourceIds: ['medlineplus-dvt', 'ratliff-2016', 'bowers-2020'],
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
        'This path is built from studies of venous ulcers treated without compression, or with compression not worn as advised. Many such ulcers stay open for months, and ulcers that do close often open again. It shows what can happen, with how likely each step is. Care can help at any point.',
      stages: [
        {
          id: 'w0',
          label: 'Week 0',
          at: { value: 0, unit: 'week' },
          title: 'A shallow, weeping sore above the ankle',
          seeing:
            'A shallow sore about 26 by 20 mm sits on the inner side of the lower leg, just above the ankle bone. Its edges are uneven, the base is red with patches of yellow slough, and it weeps clear fluid. The skin around it is stained brown, feels hard and tight, and the ankle is swollen.',
          means:
            'This is a venous leg ulcer. Leaky valves, or damage from a past blood clot, keep the pressure in the leg veins high. Venous ulcers are usually shallow and sit on the inner side of the leg above the ankle. The brown stain comes from iron left by blood cells that leak into the skin, and the hard skin is called lipodermatosclerosis.',
          feels: 'The leg may ache, feel heavy or swell by the end of the day. Raising the leg often eases it.',
          likelihood: 'typical',
          measures: [area(4.0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Shallow ulcer 26 x 20 mm above the medial malleolus, irregular edge',
                'Wound bed red granulation with patches of yellow slough; serous exudate',
                'Surrounding brown haemosiderin staining, desaturated',
                'Shiny, tight, hardened skin (lipodermatosclerosis) and ankle oedema',
              ],
            },
            ulcerSection('26 mm'),
          ],
          anatomy: [{ structure: 'skin of the lower leg above the medial malleolus', change: 'shallow ulcer, weeping' }, ...LEG_ANATOMY_BASE],
          sourceIds: ['bowers-2020', 'medlineplus-venous'],
        },
        {
          id: 'w4',
          label: 'Week 4',
          at: { value: 4, unit: 'week' },
          title: 'Little has changed',
          seeing:
            'The ulcer is about the same, about 27 by 20 mm. More of the base is covered in yellow slough, and the edges have not moved in. The ankle is still swollen.',
          means:
            'Without compression, the pressure in the veins stays high, and the ulcer has no reason to shrink. Slough over more than half of an ulcer has been linked to slower healing.',
          feels: 'Fluid may soak through the dressing, and the skin around the ulcer may itch.',
          likelihood: 'typical',
          measures: [area(4.2)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Ulcer 27 x 20 mm, slough over more than half of the bed',
                'Macerated (white, soft) skin at the margin from exudate',
                'Brown staining, lipodermatosclerosis and ankle oedema unchanged',
              ],
            },
            ulcerSection('27 mm', ['Slough layer over the ulcer base']),
          ],
          anatomy: [{ structure: 'skin of the lower leg above the medial malleolus', change: 'ulcer with slough and a macerated edge' }, ...LEG_ANATOMY_BASE],
          sourceIds: ['margolis-1999', 'omeara-2012'],
        },
        {
          id: 'w12',
          label: 'Week 12',
          at: { value: 12, unit: 'week' },
          title: 'The ulcer grows',
          seeing:
            'The ulcer is larger, about 30 by 23 mm. The base is pale, and the edge is thick. The brown stain and the hard skin have spread a little.',
          means:
            'Larger ulcers, and ulcers that have been open longer, are less likely to heal. Once an ulcer is larger than 5 cm2, about the size of a large coin, the outlook is worse.',
          likelihood: 'possible',
          measures: [area(5.5)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Ulcer 30 x 23 mm with a pale bed and patches of slough',
                'Thickened, rolled edge',
                'Wider zone of brown staining and lipodermatosclerosis',
              ],
            },
            ulcerSection('30 mm'),
          ],
          anatomy: [{ structure: 'skin of the lower leg above the medial malleolus', change: 'larger ulcer with a thickened edge' }, ...LEG_ANATOMY_BASE],
          sourceIds: ['margolis-1999', 'margolis-2000'],
        },
        {
          id: 'w24',
          label: 'Week 24',
          at: { value: 24, unit: 'week' },
          title: 'Six months on, the ulcer is still open',
          seeing: 'The ulcer is about 32 by 24 mm, with a pale base and a thick edge. The leg is still swollen.',
          means:
            'Ulcers larger than 5 cm2 and older than 6 months are the hardest to heal: in one study, only 13 in 100 of them healed within 24 weeks even with weekly compression bandages. Compression and a vein assessment can still help at this point.',
          likelihood: 'possible',
          measures: [area(6.0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Ulcer 32 x 24 mm with a pale bed and a rolled edge', 'Brown staining, lipodermatosclerosis and oedema'],
            },
            ulcerSection('32 mm', ['Fibrous scar tissue at the ulcer edge']),
          ],
          anatomy: [{ structure: 'skin of the lower leg above the medial malleolus', change: 'chronic ulcer with a rolled edge' }, ...LEG_ANATOMY_BASE],
          sourceIds: ['margolis-2000', 'omeara-2012'],
        },
        {
          id: 'w52',
          label: 'Week 52',
          at: { value: 52, unit: 'week' },
          title: 'A year on: still open, or open again',
          seeing:
            'In this picture the ulcer is still open, about 32 by 24 mm, on a leg with brown, hardened skin. For some people the ulcer closes for a while and then opens again in the same place.',
          means:
            'In one long study, about half of the people who did not wear their compression as advised had a healed ulcer, against nearly all of those who did. Everyone who stopped wearing stockings after healing had another ulcer within 3 years.',
          likelihood: 'possible',
          measures: [area(6.0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Ulcer 32 x 24 mm with a pale bed and a rolled edge', 'Brown staining, lipodermatosclerosis and oedema'],
            },
            ulcerSection('32 mm', ['Fibrous scar tissue at the ulcer edge']),
          ],
          anatomy: [{ structure: 'skin of the lower leg above the medial malleolus', change: 'chronic ulcer with a rolled edge' }, ...LEG_ANATOMY_BASE],
          sourceIds: ['mayberry-1991'],
        },
      ],
    },
    {
      id: 'plan-followed',
      label: 'Plan followed',
      kind: 'treatment',
      adherence: 'full',
      services: ['venous-ulcers', 'wound-care'],
      summary:
        'The arteries are checked, compression is worn day and night, the leg is raised when you rest, the leaking vein is found on a scan and treated by a vein specialist, and stockings are worn every day once the ulcer closes.',
      stages: [
        {
          id: 'w0',
          label: 'Week 0',
          at: { value: 0, unit: 'week' },
          title: 'The arteries are checked and compression starts',
          seeing:
            'The same shallow ulcer, about 26 by 20 mm, sits above the ankle bone. The ultrasound picture shows the great saphenous vein, the long vein near the surface on the inner leg, wide and leaking: blood flows backward when the calf is squeezed and let go.',
          means:
            'Your ABI is normal, so full compression is safe for your arteries. The ulcer is cleaned and dressed, and a bandage with several layers goes on from the toes to below the knee. The vein scan shows a leaking vein, so you are referred to a vein specialist.',
          likelihood: 'typical',
          tasks: ['abi-first', 'compression', 'elevate-move', 'dressing-skin', 'measure', 'duplex-referral', 'shared-care', 'warning-signs'],
          measures: [area(4.0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Shallow ulcer 26 x 20 mm above the medial malleolus, irregular edge',
                'Wound bed red granulation with patches of yellow slough; serous exudate',
                'Surrounding brown haemosiderin staining and lipodermatosclerosis; ankle oedema',
              ],
            },
            ulcerSection('26 mm'),
            {
              modality: 'us',
              view: DUPLEX,
              findings: [
                'Dilated great saphenous vein',
                'Reversed flow (reflux) after release of the calf squeeze, shown as a colour change and a waveform below the baseline',
                'Deep veins compressible, with no clot',
              ],
            },
          ],
          anatomy: [{ structure: 'skin of the lower leg above the medial malleolus', change: 'shallow ulcer, weeping' }, ...LEG_ANATOMY_BASE],
          sourceIds: ['ratliff-2016', 'bowers-2020', 'barwell-2004', 'omeara-2012'],
        },
        {
          id: 'w4',
          label: 'Week 4',
          at: { value: 4, unit: 'week' },
          title: 'The ulcer shrinks and the leaking vein is closed',
          seeing:
            'The ulcer is smaller, about 20 by 15 mm, with a clean red base and pink new skin at the edges. The swelling has gone down. The ultrasound shows the treated vein closed, with no flow in it.',
          means:
            'The vein specialist has closed the leaking vein from inside. How much an ulcer shrinks in the first 4 weeks helps predict whether it will heal by week 24, and this one is on track.',
          likelihood: 'typical',
          tasks: ['compression', 'elevate-move', 'dressing-skin', 'measure', 'shared-care', 'warning-signs'],
          measures: [area(2.4)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Ulcer 20 x 15 mm with a red granulation bed and no slough',
                'Pink new epithelium at the margins',
                'Less oedema; brown staining unchanged',
              ],
            },
            ulcerSection('20 mm'),
            {
              modality: 'us',
              view: DUPLEX,
              findings: ['Treated great saphenous vein segment closed: thickened wall, no flow on colour Doppler', 'Deep veins open, with no clot'],
            },
          ],
          anatomy: [
            { structure: 'skin of the lower leg above the medial malleolus', change: 'smaller, granulating ulcer' },
            { structure: 'great saphenous vein', change: 'treated segment closed (ablated)' },
            { structure: 'subcutaneous fat above the medial malleolus', change: 'less oedema' },
          ],
          sourceIds: ['kantor-2000', 'gohel-2018'],
        },
        {
          id: 'w12',
          label: 'Week 12',
          at: { value: 12, unit: 'week' },
          title: 'The ulcer is nearly closed',
          seeing: 'Only a small area, about 8 by 5 mm, is still open. Pink new skin covers the rest.',
          means:
            'In a large trial, ulcers healed in a median of 56 days, about 8 weeks, when the leaking vein was closed early, against 82 days when closing it was put off. Everyone heals at their own pace.',
          likelihood: 'typical',
          tasks: ['compression', 'elevate-move', 'dressing-skin', 'measure', 'warning-signs'],
          measures: [area(0.3)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Small open area 8 x 5 mm with a red base', 'Pink new epithelium over the rest of the former ulcer', 'Minimal oedema'],
            },
            ulcerSection('8 mm', ['New epidermis over most of the former ulcer']),
          ],
          anatomy: [{ structure: 'skin of the lower leg above the medial malleolus', change: 'ulcer almost closed by new epithelium' }],
          sourceIds: ['gohel-2018'],
        },
        {
          id: 'w24',
          label: 'Week 24',
          at: { value: 24, unit: 'week' },
          title: 'The ulcer has healed, and stockings start',
          seeing: 'Thin, pink new skin covers the place where the ulcer was. A below-knee compression stocking replaces the bandage.',
          means:
            'In the same trial, 86 in 100 ulcers had healed by 24 weeks when the leaking vein was closed early. The brown staining usually stays. The new skin is thin, and the vein pressure that caused the ulcer can return, so the stocking is part of the plan from now on.',
          likelihood: 'typical',
          tasks: ['stockings', 'elevate-move', 'warning-signs'],
          measures: [area(0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Closed ulcer: thin, pink new epithelium and an immature scar above the medial malleolus', 'Brown staining persists; no oedema'],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: ['Thin new epidermis over scar tissue in the dermis', 'Subcutaneous fat less oedematous; fibrosis persists'],
            },
          ],
          anatomy: [
            { structure: 'skin of the lower leg above the medial malleolus', change: 'recently closed, immature scar; brown staining' },
            { structure: 'great saphenous vein', change: 'treated segment closed' },
          ],
          sourceIds: ['gohel-2018', 'barwell-2004'],
        },
        {
          id: 'w52',
          label: 'Week 52',
          at: { value: 52, unit: 'week' },
          title: 'A year on, the leg stays healed',
          seeing: 'The scar is pale and closed. The stocking is worn every day.',
          means:
            'Ulcers can come back even with good care. In one trial, 12 in 100 ulcers came back within a year when the leaking vein had been treated and stockings were worn, against 28 in 100 with compression alone.',
          likelihood: 'typical',
          tasks: ['stockings', 'elevate-move', 'warning-signs'],
          measures: [area(0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Mature pale scar above the medial malleolus', 'Brown staining fainter; no oedema'],
            },
            {
              modality: 'section',
              view: TRANSVERSE,
              findings: ['Intact epidermis over dermal scar', 'Deep veins and tendons normal'],
            },
          ],
          anatomy: [{ structure: 'skin of the lower leg above the medial malleolus', change: 'healed scar' }],
          sourceIds: ['barwell-2004', 'gohel-2007'],
        },
      ],
    },
    {
      id: 'plan-partly-followed',
      label: 'Plan partly followed',
      kind: 'treatment',
      adherence: 'partial',
      services: ['venous-ulcers', 'wound-care'],
      summary:
        'Compression can feel hot, tight or hard to put on, and many people find it hard to wear every day. In this path the bandage is taken off on some days, and the stockings are stopped soon after the ulcer closes. This is common, and it is worth telling your podiatrist: a different type or strength, or a device to help put stockings on, can make compression easier to keep up.',
      stages: [
        {
          id: 'w0',
          label: 'Week 0',
          at: { value: 0, unit: 'week' },
          title: 'The same start',
          seeing: 'The same shallow ulcer, about 26 by 20 mm, above the ankle bone, with a compression bandage applied.',
          means: 'The plan is the same as on the plan-followed path: an ABI check, compression, a vein scan and wound care.',
          likelihood: 'typical',
          tasks: ['abi-first', 'compression', 'elevate-move', 'dressing-skin', 'measure', 'duplex-referral', 'shared-care', 'warning-signs'],
          measures: [area(4.0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: [
                'Shallow ulcer 26 x 20 mm above the medial malleolus, irregular edge',
                'Wound bed red granulation with patches of yellow slough; serous exudate',
                'Surrounding brown haemosiderin staining and lipodermatosclerosis; ankle oedema',
              ],
            },
            ulcerSection('26 mm'),
          ],
          anatomy: [{ structure: 'skin of the lower leg above the medial malleolus', change: 'shallow ulcer, weeping' }, ...LEG_ANATOMY_BASE],
          sourceIds: ['ratliff-2016', 'bowers-2020'],
        },
        {
          id: 'w4',
          label: 'Week 4',
          at: { value: 4, unit: 'week' },
          title: 'The ulcer shrinks slowly',
          seeing: 'The ulcer is a little smaller, about 25 by 18 mm. The ankle swells on the days the bandage is off.',
          means:
            'Healing is slower when compression is worn only part of the time. In one long study, 97 in 100 people who wore their compression as advised healed, against 55 in 100 of those who did not.',
          likelihood: 'typical',
          tasks: ['compression', 'elevate-move', 'dressing-skin', 'measure', 'warning-signs'],
          measures: [area(3.6)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Ulcer 25 x 18 mm with mixed granulation and slough', 'Ankle oedema; brown staining unchanged'],
            },
            ulcerSection('25 mm'),
          ],
          anatomy: [{ structure: 'skin of the lower leg above the medial malleolus', change: 'ulcer shrinking slowly' }, ...LEG_ANATOMY_BASE],
          sourceIds: ['mayberry-1991', 'kantor-2000'],
        },
        {
          id: 'w12',
          label: 'Week 12',
          at: { value: 12, unit: 'week' },
          title: 'Progress stalls',
          seeing: 'The ulcer is about 22 by 16 mm, with some slough at one edge.',
          means:
            'This is a good time to tell your podiatrist what makes compression hard. Devices that help you put stockings on, other types of compression, or a lighter strength you can wear every day are options. Guidance is to wear the highest strength you find comfortable.',
          likelihood: 'possible',
          tasks: ['compression', 'elevate-move', 'dressing-skin', 'measure', 'shared-care', 'warning-signs'],
          measures: [area(2.8)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Ulcer 22 x 16 mm with slough at one margin', 'Mild ankle oedema'],
            },
            ulcerSection('22 mm'),
          ],
          anatomy: [{ structure: 'skin of the lower leg above the medial malleolus', change: 'ulcer still open' }, ...LEG_ANATOMY_BASE],
          sourceIds: ['ratliff-2016', 'nelson-2006'],
        },
        {
          id: 'w24',
          label: 'Week 24',
          at: { value: 24, unit: 'week' },
          title: 'Still open at six months',
          seeing: 'The ulcer is about 16 by 12 mm, with a red base.',
          means:
            'On the plan-followed path, most ulcers like this one have closed by now. This one is still healing, more slowly.',
          likelihood: 'possible',
          tasks: ['compression', 'elevate-move', 'dressing-skin', 'measure', 'warning-signs'],
          measures: [area(1.5)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Ulcer 16 x 12 mm with a red granulation bed', 'Pink new epithelium at the margins'],
            },
            ulcerSection('16 mm'),
          ],
          anatomy: [{ structure: 'skin of the lower leg above the medial malleolus', change: 'smaller ulcer, still open' }, ...LEG_ANATOMY_BASE],
          sourceIds: ['gohel-2018', 'mayberry-1991'],
        },
        {
          id: 'w52',
          label: 'Week 52',
          at: { value: 52, unit: 'week' },
          title: 'The ulcer closed, then opened again',
          seeing:
            'The ulcer closed a few months ago, and the stockings were stopped. A new sore about 13 by 10 mm has opened in the same place.',
          means:
            'Stopping stockings after healing makes a new ulcer more likely. In one long study, everyone who stopped wearing them had another ulcer within 3 years, against 16 in 100 of those who kept wearing them. The plan can start again, and the ulcer can heal again.',
          likelihood: 'possible',
          tasks: ['compression', 'dressing-skin', 'stockings', 'warning-signs'],
          measures: [area(1.0)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['New shallow ulcer 13 x 10 mm within the old scar above the medial malleolus', 'Brown staining and ankle oedema'],
            },
            ulcerSection('13 mm', ['Thin scar epidermis broken down at the ulcer']),
          ],
          anatomy: [{ structure: 'skin of the lower leg above the medial malleolus', change: 'recurrent ulcer within the old scar' }, ...LEG_ANATOMY_BASE],
          sourceIds: ['mayberry-1991', 'ratliff-2016', 'nelson-2006'],
        },
      ],
    },
  ],
  caveat:
    'This is a typical case built from published studies and guidelines, not a prediction for you. The pictures are illustrations, not images of a real patient. Your podiatrist will set your own plan and timeline.',
  sources: [
    {
      id: 'bowers-2020',
      label: 'Bowers and Franco. Chronic wounds: evaluation and management. Am Fam Physician 2020',
      pmid: '32003952',
      url: 'https://www.aafp.org/pubs/afp/issues/2020/0201/p159.html',
      supports:
        'Venous ulcers are shallow and on the medial leg above the malleolus; check ABI before compression, which is contraindicated at a low ABI; compression usually 30 to 40 mmHg; elevate the leg above heart level at rest; exercise lowers venous pressure; venous duplex ultrasonography to assess reflux; moist wounds heal more quickly than wounds left to dry out.',
    },
    {
      id: 'ratliff-2016',
      label: 'Ratliff et al. Compression for primary prevention, treatment, and prevention of recurrence of venous leg ulcers: WOCN Society algorithm. J Wound Ostomy Continence Nurs 2016',
      pmid: '27163774',
      doi: '10.1097/WON.0000000000000242',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4937809/',
      supports:
        'ABI below 0.5 or above 1.3: no compression without further evaluation; 0.5 to 0.8: modified light compression up to 30 mmHg; 0.8 to 1.3: higher compression; compression improves healing compared with no compression; nonadherence indicates a higher likelihood of recurrence; emollient on intact skin under compression; monitor pain and circulation under compression; donning devices and alternative compression devices.',
    },
    {
      id: 'omeara-2012',
      label: "O'Meara et al. Compression for venous leg ulcers. Cochrane Database Syst Rev 2012",
      pmid: '23152202',
      doi: '10.1002/14651858.CD000265.pub3',
      supports: 'Compression increases venous ulcer healing rates compared with no compression; multi-component systems are more effective than single-component systems.',
    },
    {
      id: 'barwell-2004',
      label: 'Barwell et al. Surgery and compression versus compression alone in chronic venous ulceration (ESCHAR). Lancet 2004',
      pmid: '15183623',
      doi: '10.1016/S0140-6736(04)16353-8',
      supports:
        'Venous duplex imaging of ulcerated legs; multilayer compression bandaging weekly until healing, then class 2 below-knee stockings; 24-week healing 65% in both groups; 12-month recurrence 12% with surgery plus compression against 28% with compression alone.',
    },
    {
      id: 'gohel-2007',
      label: 'Gohel et al. Long-term outcomes of compression alone versus compression plus surgery in chronic venous ulceration (ESCHAR). BMJ 2007',
      pmid: '17545185',
      doi: '10.1136/bmj.39216.542442.BE',
      supports: 'Ulcer recurrence at 4 years 56% with compression alone against 31% with compression plus superficial venous surgery.',
    },
    {
      id: 'gohel-2018',
      label: 'Gohel et al. A randomized trial of early endovenous ablation in venous ulceration (EVRA). N Engl J Med 2018',
      pmid: '29688123',
      doi: '10.1056/NEJMoa1801214',
      supports:
        'With compression, early endovenous ablation of superficial reflux gave median healing in 56 days against 82 days when deferred; 24-week healing 85.6% against 76.3%; more ulcer-free time in the first year.',
    },
    {
      id: 'mayberry-1991',
      label: 'Mayberry et al. Fifteen-year results of ambulatory compression therapy for chronic venous ulcers. Surgery 1991',
      pmid: '2020902',
      url: 'https://pubmed.ncbi.nlm.nih.gov/2020902/',
      supports:
        'Complete healing in 97% of patients compliant with compression stockings against 55% of noncompliant patients; after healing, recurrence 16% in compliant patients, and all noncompliant patients had recurrent ulceration by 36 months.',
    },
    {
      id: 'nelson-2006',
      label: 'Nelson et al. Prevention of recurrence of venous ulceration: class 2 and class 3 compression, randomized trial. J Vasc Surg 2006',
      pmid: '17012004',
      doi: '10.1016/j.jvs.2006.05.051',
      supports:
        '36% recurrence by 5 years; many patients did not keep to their assigned compression class, more often with the stronger class; lowest recurrence with the highest compression; patients should wear the highest level of compression that is comfortable.',
    },
    {
      id: 'kantor-2000',
      label: 'Kantor and Margolis. Percentage change in venous leg ulcer area as a prognostic index of healing at 24 weeks. Br J Dermatol 2000',
      pmid: '10809855',
      doi: '10.1046/j.1365-2133.2000.03478.x',
      supports: 'Percentage change in ulcer area from baseline to week 4 predicts complete healing by 24 weeks.',
    },
    {
      id: 'margolis-2000',
      label: 'Margolis et al. Which venous leg ulcers will heal with limb compression bandages? Am J Med 2000',
      pmid: '10936473',
      doi: '10.1016/s0002-9343(00)00379-x',
      supports:
        'With weekly compression bandages, ulcers of 5 cm2 or less and 6 months old or less healed within 24 weeks in 93%; ulcers larger than 5 cm2 and older than 6 months healed in 13% (37% in the validation set).',
    },
    {
      id: 'margolis-1999',
      label: 'Margolis et al. Risk factors associated with the failure of a venous leg ulcer to heal. Arch Dermatol 1999',
      pmid: '10456340',
      doi: '10.1001/archderm.135.8.920',
      supports: 'Failure to heal was linked to larger ulcer area, longer ulcer duration, an ABI below 0.80 and fibrin on more than 50% of the wound surface.',
    },
    {
      id: 'odonnell-2014',
      label: "O'Donnell et al. Management of venous leg ulcers: clinical practice guidelines of the Society for Vascular Surgery and the American Venous Forum. J Vasc Surg 2014",
      pmid: '24974070',
      doi: '10.1016/j.jvs.2014.04.049',
      supports: 'Venous leg ulcer care covers wound evaluation, wound bed care, compression, and operative or endovascular treatment of venous reflux.',
    },
    {
      id: 'medlineplus-venous',
      label: 'MedlinePlus (US National Library of Medicine). Venous insufficiency',
      url: 'https://medlineplus.gov/ency/article/000203.htm',
      supports:
        'Caused by faulty vein valves or a past blood clot; swelling, aching and heavy legs, thickened skin and slow-healing ulcers at the ankles; symptoms ease when the legs are raised; compression stockings; move the legs; do not sit or stand for long periods.',
    },
    {
      id: 'medlineplus-dvt',
      label: 'MedlinePlus (US National Library of Medicine). Deep venous thrombosis',
      url: 'https://medlineplus.gov/ency/article/000156.htm',
      supports: 'Signs of deep vein thrombosis include swelling, redness, warmth and pain in the leg; call 911 for chest pain, trouble breathing or fainting.',
    },
  ],
  signoff: {
    status: 'pending',
    checklist: [
      'Scope of practice: this ulcer sits on the lower leg above the medial malleolus, and compression runs from the toes to below the knee. Confirm whether New York podiatric scope of practice, and the practice\'s own policy and insurance, cover treating an ulcer above the ankle and applying leg compression, and which parts must be shared with or referred to a primary care doctor, vein specialist or wound clinic. If not in scope, change the plan to referral and shared care only, and change the page copy to match.',
      'ABI thresholds for compression: below 0.5 no compression, 0.5 to 0.8 light compression up to 30 mmHg, 0.8 to 1.3 full compression, above 1.3 further evaluation (Ratliff 2016, WOCN algorithm). Bowers 2020 gives a slightly different cut-off of 0.6; confirm which the practice uses.',
      'Healing figures: compression better than none and multi-layer better than single-layer (O\'Meara 2012); 93% healed within 24 weeks when 5 cm2 or less and 6 months or less, 13% when both larger and older (Margolis 2000), used as the 0 to 5 cm2 range; 4-week area change predicts 24-week healing (Kantor 2000).',
      'Vein treatment: early ablation median 56 against 82 days and 85.6% healed at 24 weeks (Gohel 2018 EVRA); 12-month recurrence 12% against 28% (Barwell 2004); 4-year recurrence 31% against 56% (Gohel 2007). The plan shows ablation before week 4 as an illustrative time point; the decision belongs to the vein specialist.',
      'Adherence: 97% against 55% healed, and recurrence in all who stopped stockings within 36 months against 16% who kept wearing them (Mayberry 1991). The noncompliant groups were small (11 and 15 patients); confirm these may be shown as "97 in 100" and "everyone".',
      'Recurrence prevention: wear the highest compression that is comfortable; 36% recurrence by 5 years even with stockings (Nelson 2006); donning devices and alternative compression devices (Ratliff 2016).',
      'Left-alone path: built from untreated and non-adherent groups, not from a study of no care; areas 4.0 to 6.0 cm2 and the week 12 growth are illustrative.',
      'Imaging: venous duplex at week 0 (reflux) and week 4 (closed treated segment) on the plan path only (Bowers 2020; Barwell 2004). No X-ray or MRI shown.',
      'Warning signs: tight bandage and toe colour or numbness under compression (Ratliff 2016 advises monitoring pain and circulation); deep vein thrombosis signs and 911 for chest pain or trouble breathing (MedlinePlus).',
      'Practice offer: ABI testing, compression bandaging and stockings, debridement, dressings, vein scan referral and shared care are described as what wound care involves. Confirm which of these the practice provides before practice.offers.woundCare is set to yes.',
    ],
  },
} satisfies Journey;
