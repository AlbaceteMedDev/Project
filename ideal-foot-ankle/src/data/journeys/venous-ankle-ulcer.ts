import type { Journey, Measure } from './types';

/*
 * Case: a shallow venous leg ulcer just above the inner ankle bone (medial malleolus) in an adult with
 * great saphenous vein reflux, leg swelling, brown skin staining and hardened skin. Arterial flow is normal
 * (ABI checked before compression). Wound area is drawn as an ellipse (pi/4 x length x width), labelled as an ellipse
 * estimate; the sizes named in the imaging findings match the area values. No range is attached: no source gives a
 * size range for venous ulcers, and the 5 cm2 prognostic threshold (Margolis 2000) is named in the stage text instead.
 * The ulcer is shallow but full thickness: granulation and slough mean the dermis is lost, so the base is drawn in
 * the fibrotic subcutaneous fat. Wound colours follow the desaturated clinical palette.
 * Scope: the ulcer sits on the lower leg, above the ankle; see the blocking scope item in the signoff checklist.
 */

const area = (value: number): Measure => ({
  id: 'wound-area',
  label: 'Wound area (ellipse estimate)',
  value,
  unit: 'cm2',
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
    `Shallow full-thickness ulcer ${size} wide: epidermis and dermis lost; base in fibrotic, oedematous subcutaneous fat (lipodermatosclerosis) over the medial distal tibia; deep fascia, periosteum and tendons intact`,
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
      'This is the plan a care team typically sets for a venous leg ulcer, following published guidelines. Depending on where the ulcer is and who is licensed to treat it, your podiatrist may treat it, share care, or refer you to a wound clinic or vein specialist. It shows what wound care involves; it is not advice for you. Your own plan depends on the blood flow in your arteries, the size and age of the ulcer, what the vein scan shows and your general health.',
    tasks: [
      {
        id: 'abi-first',
        who: 'podiatrist',
        what: 'Before any compression, your podiatrist feels the pulses in your feet and measures the blood pressure at your ankle and arm. This gives the ankle-brachial index (ABI).',
        when: 'At the first visit, before compression starts, and again if things change',
        why: 'Compression squeezes the leg. If the arteries are also narrowed, strong compression can cut off blood flow. In one widely used guide, an ABI below 0.5 rules compression out, 0.5 to 0.8 allows only light compression, and 0.8 to 1.3 allows full compression; another sets the lower cut-off at 0.6, so guides differ a little. An ABI above 1.3 can mean stiff, calcified arteries that give a falsely high reading, so more tests, such as toe pressures, come before compression. With diabetes or kidney disease the ankle reading can look normal even when flow is poor, so toe pressures may be added.',
        sourceIds: ['ratliff-2016', 'bowers-2020', 'aburahma-2020'],
      },
      {
        id: 'compression',
        who: 'together',
        what: 'Wear the compression bandage that your care team puts on, from the base of the toes to just below the knee. Keep it on and dry between visits. Do not loosen, cut or re-wrap it unless it hurts a lot more, or your toes go numb, tingle, or turn pale, blue or cold. If that happens, take it off straight away and call your care team.',
        when: 'Day and night until the ulcer has closed; bandages are changed at each visit, often weekly',
        why: 'Compression pushes fluid out of the leg and lowers the pressure in the veins. Ulcers heal faster and more often with compression than without it, and bandages with several layers work better than one layer. A bandage that cuts off blood flow must come off at once.',
        sourceIds: ['shi-2021', 'omeara-2012', 'barwell-2004', 'bowers-2020', 'ratliff-2016'],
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
        what: 'The clinician treating your ulcer cleans it, removes slough (soft yellow dead tissue) when needed, and covers the wound with a dressing that soaks up fluid. Use the moisturiser your care team suggests on the dry skin around the wound, not in it. Red, itchy, inflamed skin around the ulcer, called stasis dermatitis, may be treated with a steroid cream your clinician prescribes.',
        when: 'At each visit, and every day for the skin care',
        why: 'Slough over more than half of the ulcer has been linked to slower healing, and a wound kept moist heals faster than one left to dry out. Moisturiser under compression helps prevent dry, itchy, inflamed skin, and a steroid cream used for a short time can calm it.',
        sourceIds: ['bowers-2020', 'margolis-1999', 'ratliff-2016'],
      },
      {
        id: 'measure',
        who: 'podiatrist',
        what: 'The clinician treating your ulcer measures it at each visit and compares it with the first visit.',
        when: 'At each visit',
        why: 'An ulcer that is shrinking by week 4 is a good sign, though not a promise: how much it shrinks in the first 4 weeks helps predict whether it will heal by 24 weeks. If it is not shrinking, the plan is reviewed: blood flow and the vein scan may be checked again, and a small tissue sample (biopsy) may be taken if the ulcer looks unusual or does not heal with good care.',
        sourceIds: ['kantor-2000', 'margolis-1999', 'bowers-2020'],
      },
      {
        id: 'duplex-referral',
        who: 'together',
        what: 'A vein ultrasound scan (venous duplex) is arranged to show which valves leak. If a vein near the surface, such as the great saphenous vein, leaks, you are referred to a vein specialist to talk about closing it from inside, called endovenous ablation, or removing it with surgery.',
        when: 'Soon after the first visit',
        why: 'In a large trial of people whose ulcer had been open for 6 weeks to 6 months and whose arteries were healthy, closing the leaking vein early, while also wearing compression, healed ulcers faster: a median of 56 days against 82 days when it was put off. Treating the leaking vein also lowered the chance of the ulcer coming back.',
        sourceIds: ['gohel-2018', 'gohel-2019-hta', 'gohel-2020', 'barwell-2004', 'gohel-2007', 'bowers-2020'],
      },
      {
        id: 'shared-care',
        who: 'together',
        what: 'Your podiatrist works with your primary care doctor and, when needed, a vein specialist or a wound clinic. They share findings and agree who does what. Depending on where the ulcer is and what the law allows a podiatrist to treat, your podiatrist may check your blood flow, refer you and share your care rather than treat the leg ulcer alone.',
        when: 'Throughout care',
        why: 'Venous ulcer care has several parts: wound care, compression, vein tests and sometimes a vein procedure, and more than one clinician may be involved. What a podiatrist may treat above the ankle is set by state law.',
        sourceIds: ['odonnell-2014', 'nysed7001'],
      },
      {
        id: 'stockings',
        who: 'you',
        what: 'Once the ulcer has closed, wear below-knee compression stockings every day. If they are hard to put on or uncomfortable, tell your care team: there are devices that help you put them on, and other types and strengths.',
        when: 'Every day, from the time the ulcer closes, for the long term',
        why: 'Venous ulcers often come back. In one older study, all 15 people who stopped wearing their stockings had another ulcer within 3 years; among those who kept wearing them, about 1 in 6 had another ulcer over about 2.5 years. In trials, strong stockings may lower the chance of a new ulcer compared with none. Guidance is to wear the highest strength you find comfortable.',
        sourceIds: ['mayberry-1991', 'de-moraes-silva-2024', 'nelson-2006', 'ratliff-2016', 'barwell-2004'],
      },
      {
        id: 'warning-signs',
        who: 'you',
        what: 'If your toes turn pale, blue or cold, go numb or tingle, or the leg hurts much more under the bandage, take the bandage or stocking off straight away, then call your care team the same day; if the office is closed, go to urgent care. Call your care team the same day if the ulcer gets bigger, more painful or smells bad, or the skin around it turns red, hot and swollen. Seek emergency care if you have a fever or chills with the ulcer, or red streaks spreading up the leg. Seek urgent care the same day if one calf becomes newly swollen, red, warm and painful. Call 911 for chest pain, sudden trouble breathing or fainting.',
        when: 'Between visits',
        why: 'These can be signs of a bandage that is too tight, of an infection that is spreading, or of a blood clot in a deep vein (deep vein thrombosis), which can travel to the lungs.',
        sourceIds: ['ratliff-2016', 'medlineplus-cellulitis', 'medlineplus-dvt', 'bowers-2020'],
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
          measures: [area(4.1)],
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
          anatomy: [{ structure: 'skin of the lower leg above the medial malleolus', change: 'shallow full-thickness ulcer, weeping' }, ...LEG_ANATOMY_BASE],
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
            'Without compression, the vein pressure that caused the ulcer stays high. Slough over more than half of an ulcer has been linked to slower healing.',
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
            'Larger ulcers, and ulcers that have been open longer, are less likely to heal. Once an ulcer is larger than 5 cm2, a little bigger than a US quarter, the outlook is worse.',
          likelihood: 'possible',
          measures: [area(5.4)],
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
            'In one study, ulcers larger than 5 cm2 that had been open more than 6 months were the least likely to heal: between about 1 in 8 and nearly 4 in 10 of them healed within the next 24 weeks of weekly compression bandages, in two groups of patients. This ulcer has now been open about 6 months, so it is reaching that group. Compression and a vein assessment can still help at this point.',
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
            'In one older study, nearly all of the people who wore their compression as advised had a healed ulcer, against about half of a small group (6 of 11) who did not. After healing, all 15 people in that study who stopped wearing stockings had another ulcer within 3 years.',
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
            'Your ABI is normal, so full compression can be used. The ulcer is cleaned and dressed, and a bandage with several layers goes on from the toes to below the knee. The vein scan shows a leaking vein, so you are referred to a vein specialist.',
          likelihood: 'typical',
          tasks: ['abi-first', 'compression', 'elevate-move', 'dressing-skin', 'measure', 'duplex-referral', 'shared-care', 'warning-signs'],
          measures: [area(4.1)],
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
          anatomy: [{ structure: 'skin of the lower leg above the medial malleolus', change: 'shallow full-thickness ulcer, weeping' }, ...LEG_ANATOMY_BASE],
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
            'The vein specialist has closed the leaking vein from inside. An ulcer that is shrinking by week 4 is a good sign, though not a promise: how much it shrinks in the first 4 weeks helps predict whether it will heal by week 24.',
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
            'In the same trial, 86 in 100 ulcers had healed by 24 weeks when the leaking vein was closed early. The new skin is thin, and the vein pressure that caused the ulcer can return, so the stocking is part of the plan from now on.',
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
              findings: ['Thin new epidermis over scar tissue filling the former full-thickness ulcer', 'Subcutaneous fat less oedematous; fibrosis persists'],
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
            'Ulcers can come back even with good care. In one trial, 12 in 100 ulcers came back within a year when the leaking vein had been treated with surgery and stockings were worn, against 28 in 100 with compression alone. In a trial of closing the vein from inside, as in this case, new ulcers were somewhat less frequent over the following years when the vein was closed early, though the time to the first one was about the same.',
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
              findings: ['Intact epidermis over mature scar where the ulcer was', 'Deep veins and tendons normal'],
            },
          ],
          anatomy: [{ structure: 'skin of the lower leg above the medial malleolus', change: 'healed scar' }],
          sourceIds: ['barwell-2004', 'gohel-2007', 'gohel-2020'],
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
        'Compression can feel hot, tight or hard to put on, and many people find it hard to wear every day. In this path the bandage is taken off on some days, and the stockings are stopped soon after the ulcer closes. This is common, and it is worth telling your care team: a different type or strength, or a device to help put stockings on, can make compression easier to keep up.',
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
          measures: [area(4.1)],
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
          anatomy: [{ structure: 'skin of the lower leg above the medial malleolus', change: 'shallow full-thickness ulcer, weeping' }, ...LEG_ANATOMY_BASE],
          sourceIds: ['ratliff-2016', 'bowers-2020'],
        },
        {
          id: 'w4',
          label: 'Week 4',
          at: { value: 4, unit: 'week' },
          title: 'The ulcer shrinks slowly',
          seeing: 'The ulcer is a little smaller, about 25 by 18 mm. The ankle swells on the days the bandage is off.',
          means:
            'Compression works only while it is worn. In a review of trials, ulcers healed faster and more often with compression than without it. In one older study, nearly all of the people who wore their compression as advised healed, against about half of a small group (6 of 11) who did not.',
          likelihood: 'typical',
          tasks: ['compression', 'elevate-move', 'dressing-skin', 'measure', 'warning-signs'],
          measures: [area(3.5)],
          imaging: [
            {
              modality: 'surface',
              view: SURFACE,
              findings: ['Ulcer 25 x 18 mm with mixed granulation and slough', 'Ankle oedema; brown staining unchanged'],
            },
            ulcerSection('25 mm'),
          ],
          anatomy: [{ structure: 'skin of the lower leg above the medial malleolus', change: 'ulcer shrinking slowly' }, ...LEG_ANATOMY_BASE],
          sourceIds: ['shi-2021', 'mayberry-1991', 'kantor-2000'],
        },
        {
          id: 'w12',
          label: 'Week 12',
          at: { value: 12, unit: 'week' },
          title: 'Progress stalls',
          seeing: 'The ulcer is about 22 by 16 mm, with some slough at one edge.',
          means:
            'This is a good time to tell your care team what makes compression hard. Devices that help you put stockings on, other types of compression, or a lighter strength you can wear every day are options. Guidance is to wear the highest strength you find comfortable.',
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
            'Stopping stockings after healing makes a new ulcer more likely. In one older study, all 15 people who stopped wearing them had another ulcer within 3 years, against about 1 in 6 of those who kept wearing them, over about 2.5 years. The plan can start again, and the ulcer can heal again.',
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
          sourceIds: ['mayberry-1991', 'de-moraes-silva-2024', 'ratliff-2016', 'nelson-2006'],
        },
      ],
    },
  ],
  caveat:
    'This is a typical case built from published studies and guidelines, not a prediction for you. The pictures are illustrations, not images of a real patient. Your podiatrist or care team will set your own plan and timeline.',
  sources: [
    {
      id: 'bowers-2020',
      label: 'Bowers and Franco. Chronic wounds: evaluation and management. Am Fam Physician 2020',
      pmid: '32003952',
      url: 'https://www.aafp.org/pubs/afp/issues/2020/0201/p159.html',
      supports:
        'Venous ulcers are shallow and on the medial leg above the malleolus; check ABI before compression, which is contraindicated if the ABI is below 0.6; calcified arteries in diabetes can give an abnormally high ABI; compression usually 30 to 40 mmHg; elevate the leg above heart level at rest; exercise lowers venous pressure; venous duplex ultrasonography to assess reflux; moist wounds heal more quickly than wounds left to dry out; perform a biopsy in patients with suspected atypical wounds.',
    },
    {
      id: 'ratliff-2016',
      label: 'Ratliff et al. Compression for primary prevention, treatment, and prevention of recurrence of venous leg ulcers: WOCN Society algorithm. J Wound Ostomy Continence Nurs 2016',
      pmid: '27163774',
      doi: '10.1097/WON.0000000000000242',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4937809/',
      supports:
        'ABI below 0.5 or above 1.3: no compression without further evaluation; 0.5 to 0.8: modified light compression up to 30 mmHg; 0.8 to 1.3: higher compression; compression improves healing compared with no compression; nonadherence indicates a higher likelihood of recurrence; emollient on intact skin under compression; monitor pain and circulation under compression; topical steroids for stasis dermatitis or eczema for 1 to 2 weeks, with dermatology referral if not effective; donning devices and alternative compression devices.',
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
        'With compression, early endovenous ablation of superficial reflux gave median healing in 56 days against 82 days when deferred; 24-week healing 85.6% against 76.3%; more ulcer-free time in the first year. Enrolled ulcers of 6 weeks to 6 months duration with an ABPI of 0.8 or more; ablation within 2 weeks of randomisation.',
    },
    {
      id: 'mayberry-1991',
      label: 'Mayberry et al. Fifteen-year results of ambulatory compression therapy for chronic venous ulcers. Surgery 1991',
      pmid: '2020902',
      url: 'https://pubmed.ncbi.nlm.nih.gov/2020902/',
      supports:
        'Single-centre series; care began with bed rest, then compression stockings. Complete healing in 97% (99 of 102) of patients compliant with compression against 55% (6 of 11) of noncompliant patients; after healing, recurrence 16% in compliant patients over a mean follow-up of 30 months (5-year life-table recurrence 29%), and all 15 noncompliant patients had recurrent ulceration by 36 months.',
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
      id: 'shi-2021',
      label: 'Shi et al. Compression bandages or stockings versus no compression for treating venous leg ulcers. Cochrane Database Syst Rev 2021',
      pmid: '34308565',
      doi: '10.1002/14651858.CD013397.pub2',
      supports:
        'Compression probably shortens time to complete healing compared with no compression (HR 2.17) and more ulcers heal within 12 months (RR 1.77); moderate-certainty evidence.',
    },
    {
      id: 'de-moraes-silva-2024',
      label: 'de Moraes Silva et al. Compression for preventing recurrence of venous ulcers. Cochrane Database Syst Rev 2024',
      pmid: '38451842',
      doi: '10.1002/14651858.CD002303.pub4',
      supports:
        'EU class 3 compression stockings may reduce reulceration compared with no compression over 6 months (RR 0.46, low certainty); higher compression (UK class 3) may lower reulceration compared with class 2 but is worn less.',
    },
    {
      id: 'gohel-2019-hta',
      label: 'Gohel et al. Early versus deferred endovenous ablation of superficial venous reflux in patients with venous ulceration: the EVRA RCT. Health Technol Assess 2019',
      pmid: '31140402',
      doi: '10.3310/hta23240',
      supports:
        'EVRA enrolled people with venous leg ulcers of 6 weeks to 6 months duration and an ABPI of 0.8 or more; early ablation within 2 weeks of randomisation; about 7% of screened patients were recruited.',
    },
    {
      id: 'gohel-2020',
      label: 'Gohel et al. Long-term clinical and cost-effectiveness of early endovenous ablation in venous ulceration (EVRA). JAMA Surg 2020',
      pmid: '32965493',
      doi: '10.1001/jamasurg.2020.3845',
      supports:
        'Early ablation lowered the rate of ulcer recurrence (0.11 against 0.16 per person-year), with no clear difference in time to first recurrence (HR 0.82); ulcers under 6 months at enrolment.',
    },
    {
      id: 'aburahma-2020',
      label: 'AbuRahma et al. Limitations of resting ankle-brachial index in PAD, diabetes and chronic kidney disease. J Vasc Surg 2020',
      pmid: '31471230',
      doi: '10.1016/j.jvs.2019.05.050',
      supports:
        'The ankle-brachial index often reads normal or inconclusive in people with diabetes or chronic kidney disease who have significant PAD; the toe-brachial index helps.',
    },
    {
      id: 'nysed7001',
      label: 'New York Education Law section 7001, definition of the practice of podiatry',
      url: 'https://www.nysenate.gov/legislation/laws/EDN/7001',
      supports:
        "Text in force until 12 June 2027: podiatry covers the foot; the ankle and soft tissue of the leg below the tibial tuberosity only with a standard or advanced ankle surgery privilege; wound care beyond the foot only for wounds contiguous with a foot wound and never above the distal tibial tuberosity. The text in force from 12 June 2027 reads 'foot or ankle'.",
    },
    {
      id: 'medlineplus-cellulitis',
      label: 'MedlinePlus (US National Library of Medicine). Cellulitis',
      url: 'https://medlineplus.gov/ency/article/000855.htm',
      supports:
        'Symptoms of cellulitis include fever with chills and sweating; contact your provider right away with symptoms of cellulitis, or with new symptoms such as persistent fever, drowsiness, lethargy, blistering or red streaks that spread.',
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
      'SCOPE, blocking: this ulcer sits on the lower leg about 30 mm above the medial malleolus, and compression runs from the toes to below the knee. Under New York Education Law section 7001 (text in force until 12 June 2027), wound care beyond the foot is in podiatric scope only with an ankle surgery privilege, or for a wound contiguous with a foot wound and never above the distal tibial tuberosity (nysed7001). The copy says "your care team" and gives the podiatrist the roles of ABI check, referral and shared care; confirm the treating podiatrist\'s privilege, the practice\'s policy and insurance, and which parts are referred, before this journey is shown.',
      'ABI thresholds for compression: below 0.5 no compression, 0.5 to 0.8 light compression up to 30 mmHg, 0.8 to 1.3 full compression, above 1.3 further evaluation such as toe pressures (Ratliff 2016, WOCN algorithm). Bowers 2020, cited on the venous-ulcers page, gives a cut-off of 0.6; the journey names both ("guides differ a little"). Confirm which cut-off the practice uses and align the page and the journey. With diabetes or kidney disease the ABI can read normal despite PAD (AbuRahma 2020).',
      'Healing figures: compression better than none, faster healing (HR 2.17) and more healed within 12 months (RR 1.77), moderate certainty (Shi 2021); multi-layer better than single-layer (O\'Meara 2012). Ulcers larger than 5 cm2 and older than 6 months healed within 24 weeks in 13% (development set) and 37% (validation set) (Margolis 2000), shown as "between about 1 in 8 and nearly 4 in 10" at week 24, when the ulcer is taken to be about 6 months old. 5 cm2 is named in the text as a threshold; no range is attached to the area measure.',
      'Week 4 shrinkage: Kantor 2000 shows that the 4-week change in area predicts 24-week healing, with modest accuracy and no cut-off stated in the abstract; the journey says a shrinking ulcer is "a good sign, though not a promise".',
      'Vein treatment: early ablation median 56 against 82 days and 85.6% healed at 24 weeks (Gohel 2018 EVRA), in ulcers of 6 weeks to 6 months with an ABPI of 0.8 or more, with about 7% of screened patients recruited (Gohel 2019 HTA). 12-month recurrence 12% against 28% after vein surgery (Barwell 2004 ESCHAR), stated as surgery; 4-year recurrence 31% against 56% (Gohel 2007); recurrence 0.11 against 0.16 per person-year after early ablation, with no clear difference in time to first recurrence (Gohel 2020). The plan shows ablation before week 4 as an illustrative time point; the decision belongs to the vein specialist. The ESVS 2022 venous guideline (PMID 35027279) could not be read for this review and is not cited; check whether it changes any point.',
      'Adherence and recurrence: Mayberry 1991 is a single-centre series that began with bed rest. Healing 97% (99 of 102) with compliance against 55% (6 of 11) without, shown as "nearly all" against "about half of a small group (6 of 11)"; recurrence in all 15 who stopped stockings by 36 months, against 16% over a mean 30 months in those who kept wearing them, shown as "all 15" and "about 1 in 6 over about 2.5 years". EU class 3 stockings may reduce reulceration against none (RR 0.46, low certainty; de Moraes Silva 2024), shown as "may lower". Confirm.',
      'Recurrence prevention: wear the highest compression that is comfortable; 36% recurrence by 5 years even with stockings (Nelson 2006); donning devices and alternative compression devices (Ratliff 2016).',
      'Skin and review: steroid cream for stasis dermatitis (Ratliff 2016); when the ulcer is not shrinking, blood flow and the vein scan may be rechecked and a biopsy taken if the ulcer looks unusual (Bowers 2020) or does not heal with good care. Confirm the biopsy wording.',
      'Left-alone path: built from untreated and non-adherent groups, not from a study of no care; areas 4.1 to 6.0 cm2 and the week 12 growth are illustrative.',
      'Partly-followed path: areas 4.1 to 1.0 cm2 and the timing of the week 52 recurrence are illustrative; no study gives this course.',
      'Wound area values are ellipse estimates (pi/4 x length x width) that match the sizes in the imaging findings; a length x width record would read higher.',
      'Imaging: the section shows a shallow full-thickness ulcer, with the base in fibrotic subcutaneous fat, because granulation and slough are present; deep fascia, periosteum and tendons intact. Venous duplex at week 0 (reflux) and week 4 (closed treated segment) on the plan path only (Bowers 2020; Barwell 2004). No X-ray or MRI shown.',
      'Warning signs, matching the venous-ulcers page: take the bandage or stocking off straight away and call for toe colour change, numbness, tingling or much worse pain under it, with urgent care if the office is closed (Ratliff 2016 advises monitoring pain and circulation); same-day call for a larger, more painful or smelly ulcer or spreading redness; emergency care for fever or chills with the ulcer or red streaks (MedlinePlus cellulitis says contact a provider right away; the page says emergency care, which the journey follows); urgent care for a newly swollen, red, warm, painful calf; 911 for chest pain, sudden trouble breathing or fainting (MedlinePlus DVT). Confirm.',
      'Practice offer: ABI testing, compression bandaging and stockings, debridement, dressings, vein scan referral and shared care are described as what wound care involves. Confirm which of these the practice provides before practice.offers.woundCare is set to yes.',
    ],
  },
} satisfies Journey;
