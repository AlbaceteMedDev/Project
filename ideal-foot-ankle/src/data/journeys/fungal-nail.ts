import type { Journey } from './types';

/**
 * Fungal infection of the big toenail (onychomycosis) starting at the tip and outer edge: left
 * alone, the plan followed with the nail clearing (laser plus nail care, with antifungal medicine
 * offered), and the plan followed with the nail not clearing, which in trials of laser alone was
 * the more common outcome.
 * Imaging is by labelled anatomical sections only (nail unit in transverse and sagittal section)
 * plus a surface view of the toe; no X-ray, MRI or CT. Laser does not change any scan.
 * Charted measures (illustrative, within the sourced ranges):
 * - share of the nail that looks affected, %. Starts at 30%. Left alone it rises slowly; when the
 *   fungus clears it falls only as the damaged nail grows out, to 10% or less (the usual threshold
 *   for a clinically clear nail in trials).
 * - new nail grown since the first visit, % of the nail length, from a big toenail taking about
 *   12 to 18 months to regrow (about 15 months used here).
 */
export default {
  id: 'fungal-nail',
  title: 'Fungal toenail: the next year and a half, left alone or with a plan',
  services: ['fungal-nails', 'laser-fungal-nail-treatment'],
  problemArea: {
    zone: 'big toenail',
    structures: [
      'nail plate (the hard nail)',
      'nail bed (the skin under the nail, where the fungus lives)',
      'nail matrix (the root of the nail, under the skin at its base, where new nail is made)',
      'hyponychium (the skin under the free tip of the nail, where the fungus usually gets in)',
    ],
    description:
      'The big toenail and the skin beneath it. The fungus usually gets in under the tip or the side of the nail and spreads back toward the base. The nail turns cloudy, yellow or white, thickens, and lifts off the skin underneath. Damaged nail cannot heal in place; it has to grow out and be replaced by new nail from the root, which is slow in toenails.',
  },
  plan: {
    title: 'A typical plan for a fungal toenail',
    intro:
      'Your podiatrist confirms the fungus with a lab test, because other nail problems can look the same. The nail is trimmed and thinned, and laser sessions heat the nail and the skin beneath it. Be clear on what laser can and cannot do: in the United States, lasers are cleared to temporarily increase clear nail, not to treat the infection, and in controlled trials laser alone cleared the fungus in only a minority of people. Your podiatrist may suggest an antifungal medicine as well. A big toenail takes 12 to 18 months to grow out, so any clear nail appears slowly from the base, and it takes that long to judge. Fungus can come back, so prevention steps continue afterwards.',
    tasks: [
      {
        id: 'fn-sample',
        who: 'podiatrist',
        what: 'Examine your nails and the skin of your feet, and take a small sample of nail for a lab test.',
        when: 'First visit',
        why: 'Other nail conditions, such as nail psoriasis or an old injury, can look like nail fungus. The test confirms that fungus is the cause before treatment.',
        sourceIds: ['aad-treatment'],
      },
      {
        id: 'fn-debride',
        who: 'podiatrist',
        what: 'Trim away the loose, infected nail and thin the thickened part with a tool.',
        when: 'At the first visit, then at follow-up visits as your podiatrist sets',
        why: 'Trimming removes infected nail and reduces thickness, which makes the nail more comfortable in shoes and helps any medicine reach the infection.',
        sourceIds: ['aad-treatment'],
      },
      {
        id: 'fn-laser',
        who: 'podiatrist',
        what:
          'Give laser sessions that heat the nail and the nail bed. Tell your podiatrist first if you have reduced feeling in your feet.',
        when: 'Several sessions, as your podiatrist sets; one trial used four',
        why: 'Laser can improve how the nail looks for a time. The evidence that it clears the fungus is weak: a Cochrane review found little or no difference from a sham laser at one year, and in trials of laser alone the nail looked clear in about 13% to 26% of people. A review of mostly small studies without a comparison group reported better figures. Sessions can be uncomfortable and occasionally cause bleeding.',
        sourceIds: ['fda2016', 'foley2020', 'gupta2022', 'ma2019', 'nijenhuis2019'],
      },
      {
        id: 'fn-medicine',
        who: 'together',
        what:
          'Talk about adding an antifungal medicine: a solution brushed onto the nail every day, usually for 48 weeks, or tablets, usually for 12 weeks for toenails. Use it exactly as prescribed, for as long as prescribed.',
        when: 'At the first visit or at review',
        why: 'Antifungal medicines have stronger evidence than laser alone. A Cochrane review found high-quality evidence that a daily nail solution (efinaconazole) clears the fungus more often than a dummy solution, although clearing rates are still low. In trials, laser plus a nail solution did better than the solution alone.',
        sourceIds: ['foley2020', 'zhang2022', 'aad-treatment'],
      },
      {
        id: 'fn-care',
        who: 'you',
        what:
          'Keep your feet clean and dry. Put on clean socks every day and let shoes dry for 24 hours between wears. Wear sandals in locker rooms, gyms and shared showers. Do not share nail clippers or towels, and disinfect your clippers after each use. Do not scrape at the nail at home.',
        when: 'Every day, during treatment and after',
        why: 'Fungi thrive in damp places and spread on shared items. Scraping at home can damage the nail and the skin.',
        sourceIds: ['aad-prevent', 'aad-treatment'],
      },
      {
        id: 'fn-athletes-foot',
        who: 'you',
        what: 'Show your podiatrist any itching, peeling or cracked skin between the toes, and treat it straight away.',
        when: 'Any time',
        why: 'Athlete’s foot is the same kind of fungus and can spread to the nails.',
        sourceIds: ['aad-prevent'],
      },
      {
        id: 'fn-review',
        who: 'together',
        what:
          'Look at the base of the nail together. Clear nail growing in from the base is a good sign. If cloudy nail keeps growing in, the fungus is still active, and you talk about other options.',
        when: 'At about 6 and 12 months',
        why: 'A toenail takes 12 to 18 months to grow out, and the damaged part stays until it does, so progress shows first at the base.',
        sourceIds: ['aad-treatment'],
      },
      {
        id: 'fn-maintain',
        who: 'together',
        what: 'Once the nail is clear, agree on steps to keep the fungus from coming back, which may include ongoing treatment.',
        when: 'When the nail has cleared, and especially if you have diabetes',
        why: 'Nail fungus can return after clearing. Ongoing (maintenance) treatment can help, especially for people with diabetes.',
        sourceIds: ['aad-treatment'],
      },
      {
        id: 'fn-warning',
        who: 'you',
        what:
          'Call your podiatrist before your next visit if the toe becomes red, swollen, warm or painful, there is pus, or the skin under or beside the nail breaks. If you have diabetes or reduced feeling in your feet, check your feet every day and call at the first break in the skin.',
        when: 'Any time',
        why: 'A badly damaged nail can become painful. In people with diabetes, thick nails raise the pressure on the toe, and nail fungus has been linked with foot ulcers.',
        sourceIds: ['aad-symptoms', 'nijenhuis2015', 'nijenhuis2019'],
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
        'No treatment. Nail fungus is usually not painful at first. Over months to years the cloudy area tends to spread back toward the base, the nail thickens, and the fungus can spread to other nails. If it becomes severe, the nail can become painful. With diabetes, a thick nail matters more.',
      stages: [
        {
          id: 'w0',
          label: 'Now',
          at: { value: 0, unit: 'week' },
          title: 'A cloudy, thickened edge at the tip of the nail',
          seeing:
            'A cut across the toe shows a thickened nail with crumbly debris under it and the nail lifting off the skin at the outer edge. From above, the outer third of the nail near the tip is yellow-white and thick.',
          means:
            'Fungus has got in under the tip of the nail and is living in the skin beneath it. The colour change usually starts at the tip and spreads toward the base.',
          feels: 'Usually not painful. You may notice the nail catching on socks.',
          likelihood: 'typical',
          measures: [
            { id: 'involvement', label: 'Share of the nail that looks affected', value: 30, unit: 'percent', range: [0, 100], sourceIds: ['gupta2022', 'carney2011'] },
          ],
          imaging: [
            {
              modality: 'section',
              view: 'transverse section through the nail unit of the hallux, distal third',
              findings: [
                'nail plate thickened laterally',
                'subungual hyperkeratosis (keratin debris) between plate and bed on the lateral side',
                'onycholysis (plate separated from the bed) at the lateral edge',
                'fungal hyphae in the ventral nail plate and nail bed epithelium',
              ],
            },
            {
              modality: 'section',
              view: 'sagittal section through the nail unit of the hallux, lateral third',
              findings: [
                'subungual debris extending from the hyponychium about a third of the way back',
                'distal onycholysis',
                'nail matrix normal',
              ],
            },
            {
              modality: 'surface',
              view: 'dorsal surface of the hallux nail',
              findings: [
                'yellow-white opaque discoloration of the distal-lateral nail, about a third of its length',
                'thickened, crumbly free edge',
                'clear, normal nail proximally',
              ],
            },
          ],
          anatomy: [
            { structure: 'nail bed', change: 'fungal infection, distal and lateral' },
            { structure: 'nail plate', change: 'thickened and discoloured at the tip and outer edge' },
            { structure: 'hyponychium', change: 'debris under the free edge' },
            { structure: 'nail matrix', change: 'normal' },
          ],
          sourceIds: ['aad-symptoms', 'gupta2022', 'carney2011'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'Little seems to change',
          seeing: 'From above, the cloudy area looks much the same, perhaps creeping a little further back.',
          means:
            'Nail fungus changes slowly. Without treatment, it can work its way deeper into the skin under the nail.',
          feels: 'Usually not painful.',
          likelihood: 'typical',
          measures: [
            { id: 'involvement', label: 'Share of the nail that looks affected', value: 35, unit: 'percent', range: [0, 100], sourceIds: ['gupta2022', 'carney2011'] },
          ],
          imaging: [
            {
              modality: 'surface',
              view: 'dorsal surface of the hallux nail',
              findings: ['distal-lateral yellow-white discoloration slightly further back', 'thickened free edge'],
            },
          ],
          anatomy: [{ structure: 'nail bed', change: 'infection extending slowly toward the base' }],
          sourceIds: ['aad-symptoms'],
        },
        {
          id: 'm6',
          label: 'Month 6',
          at: { value: 6, unit: 'month' },
          title: 'The nail thickens',
          seeing:
            'A cut across the toe shows more debris under the nail and a thicker nail plate. From above, the yellow area reaches further toward the base.',
          means: 'Over time, the infection tends to make the nail thicker and spread toward the cuticle.',
          feels: 'The thick nail may press in shoes. It can be harder to cut.',
          likelihood: 'possible',
          measures: [
            { id: 'involvement', label: 'Share of the nail that looks affected', value: 40, unit: 'percent', range: [0, 100], sourceIds: ['gupta2022', 'carney2011'] },
          ],
          imaging: [
            {
              modality: 'section',
              view: 'transverse section through the nail unit of the hallux, mid-nail',
              findings: ['thicker subungual hyperkeratosis on the lateral side', 'nail plate thickened', 'onycholysis extending medially'],
            },
            {
              modality: 'surface',
              view: 'dorsal surface of the hallux nail',
              findings: ['yellow-white discoloration over about two-fifths of the nail', 'thickened distal plate'],
            },
          ],
          anatomy: [
            { structure: 'nail plate', change: 'thicker, discoloured over a larger area' },
            { structure: 'nail bed', change: 'more subungual debris' },
          ],
          sourceIds: ['aad-symptoms'],
        },
        {
          id: 'm12',
          label: 'Month 12',
          at: { value: 12, unit: 'month' },
          title: 'It can spread to other nails',
          seeing: 'From above, the big toenail is affected over about half its area, and the nail next to it is starting to cloud at the tip.',
          means:
            'Nail fungus spreads easily and can infect other nails. If you have diabetes, thick nails raise pressure on the toe, and nail fungus has been linked with foot ulcers.',
          feels: 'Still often not painful, though a thick nail can be sore in shoes.',
          likelihood: 'possible',
          measures: [
            { id: 'involvement', label: 'Share of the nail that looks affected', value: 50, unit: 'percent', range: [0, 100], sourceIds: ['gupta2022', 'carney2011'] },
          ],
          imaging: [
            {
              modality: 'surface',
              view: 'dorsal surface of the hallux and second toe nails',
              findings: [
                'hallux nail: yellow-white discoloration over about half the nail, thickened',
                'second toenail: early distal discoloration',
              ],
            },
          ],
          anatomy: [
            { structure: 'hallux nail plate', change: 'discoloured over about half its area, thickened' },
            { structure: 'second toenail', change: 'early infection at the tip' },
          ],
          sourceIds: ['aad-symptoms', 'nijenhuis2015', 'nijenhuis2019'],
        },
        {
          id: 'm18',
          label: 'Month 18',
          at: { value: 18, unit: 'month' },
          title: 'A thick nail that can become sore',
          seeing:
            'A cut across the toe shows a much thicker, crumbly nail lifted off the skin by debris. From above, most of the outer part of the nail is yellow and rough.',
          means:
            'If it becomes severe, the fungus can damage the nail and make it painful. Treatment can still be started at any point.',
          feels: 'Pressure or pain in closed shoes for some people.',
          likelihood: 'possible',
          measures: [
            { id: 'involvement', label: 'Share of the nail that looks affected', value: 60, unit: 'percent', range: [0, 100], sourceIds: ['gupta2022', 'carney2011'] },
          ],
          imaging: [
            {
              modality: 'section',
              view: 'transverse section through the nail unit of the hallux, mid-nail',
              findings: ['markedly thickened, crumbly nail plate', 'thick subungual hyperkeratosis', 'onycholysis across most of the width'],
            },
            {
              modality: 'section',
              view: 'sagittal section through the nail unit of the hallux, midline',
              findings: ['subungual debris extending more than halfway to the matrix', 'nail matrix still normal'],
            },
            {
              modality: 'surface',
              view: 'dorsal surface of the hallux nail',
              findings: ['yellow, rough, thickened nail over about three-fifths of its area', 'clear nail only near the base'],
            },
          ],
          anatomy: [
            { structure: 'nail plate', change: 'markedly thickened and dystrophic' },
            { structure: 'nail bed', change: 'extensive subungual debris' },
          ],
          sourceIds: ['aad-symptoms', 'gupta2022', 'carney2011'],
        },
      ],
    },
    {
      id: 'plan-followed',
      label: 'Plan followed, nail clearing',
      kind: 'treatment',
      adherence: 'full',
      services: ['fungal-nails', 'laser-fungal-nail-treatment'],
      summary:
        'The lab test confirms fungus. Your podiatrist trims and thins the nail and gives laser sessions, and you may add an antifungal medicine. When the fungus clears, clear nail grows in from the base while the damaged part grows out and is trimmed away. This takes 12 to 18 months for a big toenail. This outcome is possible, not certain; the next path shows the other common outcome.',
      stages: [
        {
          id: 'w0',
          label: 'First visit',
          at: { value: 0, unit: 'week' },
          title: 'Lab test, trimming and the first laser session',
          seeing:
            'From above, the nail is shorter and thinner after trimming, but the yellow-white area is still there. A cut across the toe shows less debris and a thinner nail plate.',
          means:
            'Trimming and thinning make the nail more comfortable and let treatment reach the infection. The colour of the nail you can already see does not change with laser; only new nail can grow in clear.',
          feels: 'The nail feels thinner and catches less on socks.',
          tasks: ['fn-sample', 'fn-debride', 'fn-laser', 'fn-medicine', 'fn-care', 'fn-athletes-foot', 'fn-warning'],
          measures: [
            { id: 'involvement', label: 'Share of the nail that looks affected', value: 30, unit: 'percent', range: [0, 100], sourceIds: ['gupta2022', 'carney2011'] },
            { id: 'regrowth', label: 'New nail grown since the first visit, % of the nail length', value: 0, unit: 'percent', range: [0, 100], sourceIds: ['aad-treatment'] },
          ],
          imaging: [
            {
              modality: 'section',
              view: 'transverse section through the nail unit of the hallux, distal third',
              findings: ['debrided, thinned lateral nail plate', 'less subungual debris', 'fungal hyphae still present in the nail bed'],
            },
            {
              modality: 'surface',
              view: 'dorsal surface of the hallux nail',
              findings: ['nail trimmed short and thinned', 'distal-lateral yellow-white discoloration unchanged, about a third of the length'],
            },
          ],
          anatomy: [
            { structure: 'nail plate', change: 'trimmed and thinned' },
            { structure: 'nail bed', change: 'still infected' },
          ],
          sourceIds: ['aad-treatment', 'gupta2022', 'carney2011'],
        },
        {
          id: 'm3',
          label: 'Month 3',
          at: { value: 3, unit: 'month' },
          title: 'A band of new nail at the base',
          seeing: 'From above, a band of new nail has grown out from under the skin at the base. The old yellow area has moved forward and been trimmed back.',
          means:
            'Toenails grow slowly, on average about 1.6 mm a month. Whether the new nail stays clear is the first sign of whether treatment is working.',
          likelihood: 'possible',
          tasks: ['fn-debride', 'fn-laser', 'fn-medicine', 'fn-care'],
          measures: [
            { id: 'involvement', label: 'Share of the nail that looks affected', value: 30, unit: 'percent', range: [0, 100], sourceIds: ['gupta2022', 'carney2011'] },
            { id: 'regrowth', label: 'New nail grown since the first visit, % of the nail length', value: 20, unit: 'percent', range: [0, 100], sourceIds: ['aad-treatment', 'yaemsiri2010'] },
          ],
          imaging: [
            {
              modality: 'section',
              view: 'sagittal section through the nail unit of the hallux, lateral third',
              findings: ['clear new nail plate in the proximal fifth', 'damaged plate and subungual debris distally', 'nail matrix normal'],
            },
            {
              modality: 'surface',
              view: 'dorsal surface of the hallux nail',
              findings: ['clear proximal band of new nail', 'distal-lateral discoloration still present'],
            },
          ],
          anatomy: [
            { structure: 'nail plate', change: 'clear new nail at the base, damaged nail distally' },
            { structure: 'nail matrix', change: 'making normal nail' },
          ],
          sourceIds: ['yaemsiri2010', 'aad-treatment'],
        },
        {
          id: 'm6',
          label: 'Month 6',
          at: { value: 6, unit: 'month' },
          title: 'Clear nail moves forward',
          seeing: 'From above, clear nail covers the back part of the nail, and the yellow area at the tip is smaller.',
          means: 'At your review, clear nail growing in from the base is a good sign. The damaged part will take months more to grow out.',
          likelihood: 'possible',
          tasks: ['fn-review', 'fn-debride', 'fn-care'],
          measures: [
            { id: 'involvement', label: 'Share of the nail that looks affected', value: 25, unit: 'percent', range: [0, 100], sourceIds: ['gupta2022', 'carney2011'] },
            { id: 'regrowth', label: 'New nail grown since the first visit, % of the nail length', value: 40, unit: 'percent', range: [0, 100], sourceIds: ['aad-treatment'] },
          ],
          imaging: [
            {
              modality: 'surface',
              view: 'dorsal surface of the hallux nail',
              findings: ['clear nail over the proximal two-fifths', 'smaller distal-lateral discoloration', 'less thickening'],
            },
          ],
          anatomy: [{ structure: 'nail plate', change: 'clear proximally, damaged nail growing out distally' }],
          sourceIds: ['aad-treatment'],
        },
        {
          id: 'm12',
          label: 'Month 12',
          at: { value: 12, unit: 'month' },
          title: 'Most of the nail has grown out clear',
          seeing:
            'A cut along the nail shows clear nail firmly attached over most of its length, with a little debris left under the tip. From above, only a small yellow patch remains at the tip.',
          means:
            'A big toenail takes 12 to 18 months to grow out, so the last of the damaged nail is still growing off the end.',
          likelihood: 'possible',
          tasks: ['fn-review', 'fn-care', 'fn-maintain'],
          measures: [
            { id: 'involvement', label: 'Share of the nail that looks affected', value: 10, unit: 'percent', range: [0, 100], sourceIds: ['gupta2022', 'carney2011'] },
            { id: 'regrowth', label: 'New nail grown since the first visit, % of the nail length', value: 80, unit: 'percent', range: [0, 100], sourceIds: ['aad-treatment'] },
          ],
          imaging: [
            {
              modality: 'section',
              view: 'sagittal section through the nail unit of the hallux, lateral third',
              findings: ['clear, attached nail plate over most of its length', 'small residual distal subungual debris', 'normal matrix'],
            },
            {
              modality: 'surface',
              view: 'dorsal surface of the hallux nail',
              findings: ['clear nail over about four-fifths', 'small distal yellow patch'],
            },
          ],
          anatomy: [
            { structure: 'nail plate', change: 'mostly clear and attached' },
            { structure: 'nail bed', change: 'infection cleared; small residual debris at the tip' },
          ],
          sourceIds: ['aad-treatment', 'gupta2022'],
        },
        {
          id: 'm18',
          label: 'Month 18',
          at: { value: 18, unit: 'month' },
          title: 'A clear nail, and steps to keep it that way',
          seeing: 'A cut across the toe shows a nail of normal thickness attached to the skin beneath it. From above, the nail looks clear.',
          means:
            'The nail has grown out fully. Nail fungus can come back after clearing, so the prevention steps and any maintenance treatment continue.',
          likelihood: 'possible',
          tasks: ['fn-maintain', 'fn-care', 'fn-athletes-foot'],
          measures: [
            { id: 'involvement', label: 'Share of the nail that looks affected', value: 0, unit: 'percent', range: [0, 100], sourceIds: ['gupta2022', 'carney2011'] },
            { id: 'regrowth', label: 'New nail grown since the first visit, % of the nail length', value: 100, unit: 'percent', range: [0, 100], sourceIds: ['aad-treatment'] },
          ],
          imaging: [
            {
              modality: 'section',
              view: 'transverse section through the nail unit of the hallux, mid-nail',
              findings: ['nail plate of normal thickness', 'plate attached to the nail bed across its width', 'no subungual debris'],
            },
            {
              modality: 'surface',
              view: 'dorsal surface of the hallux nail',
              findings: ['clear, smooth nail', 'normal lateral and distal edges'],
            },
          ],
          anatomy: [
            { structure: 'nail plate', change: 'normal' },
            { structure: 'nail bed', change: 'normal' },
          ],
          sourceIds: ['aad-treatment'],
        },
      ],
    },
    {
      id: 'plan-followed-not-clearing',
      label: 'Plan followed, nail not clearing',
      kind: 'treatment',
      adherence: 'full',
      services: ['fungal-nails', 'laser-fungal-nail-treatment'],
      summary:
        'You follow the same plan, but the new nail grows in cloudy. In controlled trials of laser alone, this was the more common outcome. Regular trimming still keeps the nail thinner and more comfortable, and your podiatrist talks with you about other options, such as antifungal medicine.',
      stages: [
        {
          id: 'w0',
          label: 'First visit',
          at: { value: 0, unit: 'week' },
          title: 'Lab test, trimming and the first laser session',
          seeing: 'From above, the nail is shorter and thinner after trimming; the yellow-white area is still there.',
          means: 'The same start as the other plan path. The nail you can already see does not change colour with laser.',
          tasks: ['fn-sample', 'fn-debride', 'fn-laser', 'fn-medicine', 'fn-care'],
          measures: [
            { id: 'involvement', label: 'Share of the nail that looks affected', value: 30, unit: 'percent', range: [0, 100], sourceIds: ['gupta2022', 'carney2011'] },
            { id: 'regrowth', label: 'New nail grown since the first visit, % of the nail length', value: 0, unit: 'percent', range: [0, 100], sourceIds: ['aad-treatment'] },
          ],
          imaging: [
            {
              modality: 'surface',
              view: 'dorsal surface of the hallux nail',
              findings: ['nail trimmed short and thinned', 'distal-lateral yellow-white discoloration, about a third of the length'],
            },
          ],
          anatomy: [{ structure: 'nail plate', change: 'trimmed and thinned' }],
          sourceIds: ['aad-treatment', 'gupta2022'],
        },
        {
          id: 'm6',
          label: 'Month 6',
          at: { value: 6, unit: 'month' },
          title: 'The new nail is not growing in clear',
          seeing: 'From above, new nail has grown out from the base, but the yellow area has not moved back; it keeps pace with the growth.',
          means:
            'The fungus is still active in the skin under the nail. In trials of laser alone, the nail looked clear in only about 13% to 26% of people, and a Cochrane review found little or no difference from a sham laser at one year. Your review is the time to talk about other options.',
          likelihood: 'typical',
          tasks: ['fn-review', 'fn-medicine', 'fn-debride'],
          measures: [
            { id: 'involvement', label: 'Share of the nail that looks affected', value: 30, unit: 'percent', range: [0, 100], sourceIds: ['gupta2022', 'carney2011'] },
            { id: 'regrowth', label: 'New nail grown since the first visit, % of the nail length', value: 40, unit: 'percent', range: [0, 100], sourceIds: ['aad-treatment'] },
          ],
          imaging: [
            {
              modality: 'section',
              view: 'sagittal section through the nail unit of the hallux, lateral third',
              findings: ['subungual debris still extending about a third of the way back', 'fungal hyphae in the nail bed', 'nail matrix normal'],
            },
            {
              modality: 'surface',
              view: 'dorsal surface of the hallux nail',
              findings: ['distal-lateral discoloration unchanged in extent', 'nail kept thin by trimming'],
            },
          ],
          anatomy: [{ structure: 'nail bed', change: 'infection persisting' }],
          sourceIds: ['gupta2022', 'foley2020'],
        },
        {
          id: 'm12',
          label: 'Month 12',
          at: { value: 12, unit: 'month' },
          title: 'Kept thin and comfortable, still cloudy',
          seeing: 'From above, the cloudy area is about the same or slightly larger, but the nail is not thick.',
          means:
            'Regular trimming and thinning keep the nail comfortable even when the fungus remains. Antifungal medicine, if you have not tried it, has stronger evidence than laser.',
          likelihood: 'typical',
          tasks: ['fn-debride', 'fn-medicine', 'fn-care', 'fn-warning'],
          measures: [
            { id: 'involvement', label: 'Share of the nail that looks affected', value: 35, unit: 'percent', range: [0, 100], sourceIds: ['gupta2022', 'carney2011'] },
            { id: 'regrowth', label: 'New nail grown since the first visit, % of the nail length', value: 80, unit: 'percent', range: [0, 100], sourceIds: ['aad-treatment'] },
          ],
          imaging: [
            {
              modality: 'surface',
              view: 'dorsal surface of the hallux nail',
              findings: ['distal-lateral discoloration over about a third of the nail', 'nail of near-normal thickness after debridement'],
            },
          ],
          anatomy: [
            { structure: 'nail bed', change: 'infection persisting' },
            { structure: 'nail plate', change: 'discoloured but kept thin' },
          ],
          sourceIds: ['foley2020', 'aad-treatment'],
        },
        {
          id: 'm18',
          label: 'Month 18',
          at: { value: 18, unit: 'month' },
          title: 'A new plan',
          seeing: 'From above, the nail looks much as it did at the start, without the extra thickness.',
          means:
            'The fungus has not cleared. You and your podiatrist decide whether to try antifungal medicine, keep the nail trimmed and comfortable, or both.',
          likelihood: 'typical',
          tasks: ['fn-medicine', 'fn-debride', 'fn-care'],
          measures: [
            { id: 'involvement', label: 'Share of the nail that looks affected', value: 35, unit: 'percent', range: [0, 100], sourceIds: ['gupta2022', 'carney2011'] },
            { id: 'regrowth', label: 'New nail grown since the first visit, % of the nail length', value: 100, unit: 'percent', range: [0, 100], sourceIds: ['aad-treatment'] },
          ],
          imaging: [
            {
              modality: 'section',
              view: 'transverse section through the nail unit of the hallux, distal third',
              findings: ['subungual hyperkeratosis on the lateral side', 'nail plate thinned by debridement', 'fungal hyphae in the nail bed'],
            },
          ],
          anatomy: [{ structure: 'nail bed', change: 'infection persisting' }],
          sourceIds: ['foley2020', 'aad-treatment'],
        },
      ],
    },
  ],
  caveat:
    'Your podiatrist will set your own plan and timeline. Nail growth and treatment response vary from person to person. This page shows a typical course from published studies, not advice for you. The pictures are computer-generated anatomical illustrations, not photographs of a patient.',
  sources: [
    {
      id: 'aad-symptoms',
      label: 'American Academy of Dermatology, Nail fungus: signs and symptoms',
      url: 'https://www.aad.org/public/diseases/a-z/nail-fungus-symptoms',
      supports:
        'Without treatment, the fungus can burrow deeper into the skin beneath a nail; over time the infection can cause nails to thicken; colour change usually begins at the tip and spreads toward the cuticle; nail fungus can spread easily and infect other nails; it is usually not painful, but if severe it can damage a nail and cause pain.',
    },
    {
      id: 'aad-treatment',
      label: 'American Academy of Dermatology, Nail fungus: diagnosis and treatment',
      url: 'https://www.aad.org/public/diseases/a-z/nail-fungus-treatment',
      supports:
        'A nail sample confirms the diagnosis because nail psoriasis or injury can look similar; infected nail is trimmed and thickened nail thinned; do not scrape at home; topical efinaconazole or tavaborole once a day usually for 48 weeks; oral terbinafine or itraconazole for 12 weeks for toenails; it takes a year or longer for the nail to grow out, and toenails can take 12 to 18 months to regrow; the FDA has cleared lasers to improve the look of the nail but not to treat the infection; nail fungus can return after clearing and maintenance therapy is used, especially with diabetes.',
    },
    {
      id: 'aad-prevent',
      label: 'American Academy of Dermatology, 11 tips to prevent nail fungus',
      url: 'https://www.aad.org/public/diseases/a-z/prevent-another-nail-infection',
      supports:
        'Keep feet clean and dry; clean socks every day; give shoes 24 hours to dry; wear sandals in locker rooms, gyms and shared showers; never share clippers or towels; cut nails straight across; disinfect clippers after each use; treat athlete’s foot immediately.',
    },
    {
      id: 'fda2016',
      label: 'US Food and Drug Administration, guidance on devices for fungally infected nails, 2016',
      url: 'https://www.fda.gov/regulatory-information/search-fda-guidance-documents/medical-devices-and-clinical-trial-design-treatment-or-improvement-appearance-fungally-infected',
      supports:
        'All marketed laser devices to date have been 510(k)-cleared for visual improvement, with the indication of a temporary increase of clear nail in patients with onychomycosis.',
    },
    {
      id: 'foley2020',
      label: 'Foley et al., Topical and device-based treatments for fungal infections of the toenails, Cochrane review, 2020',
      pmid: '31978269',
      doi: '10.1002/14651858.CD012093.pub2',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6984586/',
      supports:
        'Compared with no treatment or sham, 1064-nm Nd:YAG laser may make little or no difference to mycological cure at 52 weeks (2 studies, 85 participants, low-quality evidence); complete cure was not measured for laser; high-quality evidence supports efinaconazole 10% over vehicle for complete cure; complete cure rates with topical treatments are relatively low.',
    },
    {
      id: 'gupta2022',
      label: 'Gupta, Venkataraman and Quinlan, Efficacy of lasers for dermatophyte toenail onychomycosis, systematic review, J Am Podiatr Med Assoc 2022',
      pmid: '34233353',
      doi: '10.7547/20-236',
      supports:
        'In randomized trials of laser monotherapy for great-toenail onychomycosis, combined clinical cure rates were 13.0% to 16.7% (short-pulsed) and 25.9% (long-pulsed); clinical cure usually means 10% or less involvement of the target nail; the one study reporting patient-level mycologic cure found 0%; effectiveness of lasers is limited.',
    },
    {
      id: 'ma2019',
      label: 'Ma et al., Laser treatment for onychomycosis, systematic review and meta-analysis, Medicine 2019',
      pmid: '31770202',
      doi: '10.1097/MD.0000000000017948',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6890331/',
      supports:
        'Across 35 mostly small studies (1723 patients, 4278 nails), the pooled mycological cure rate was 63%; laser can cause tolerable pain and occasionally bleeding.',
    },
    {
      id: 'zhang2022',
      label: 'Zhang et al., Laser combined with topical antifungals for onychomycosis, meta-analysis of randomized trials, Lasers Med Sci 2022',
      pmid: '35484440',
      doi: '10.1007/s10103-022-03561-9',
      supports:
        'In 12 trials (869 patients), laser plus a topical antifungal had a higher complete cure rate (risk ratio 6.04) and mycological cure rate than the topical antifungal alone; more well-designed trials are needed.',
    },
    {
      id: 'nijenhuis2019',
      label: 'Nijenhuis-Rosien et al., Laser therapy for onychomycosis in people with diabetes at risk for foot ulcers, randomized sham-controlled trial, J Eur Acad Dermatol Venereol 2019',
      pmid: '30920059',
      doi: '10.1111/jdv.15601',
      supports:
        'People with diabetes are at high risk for onychomycosis, which is related to the development of foot ulcers; four sessions of Nd:YAG laser made no difference to clinical and microbiological cure at one year compared with sham.',
    },
    {
      id: 'nijenhuis2015',
      label: 'Nijenhuis-Rosien et al., LASER-1 trial protocol, Trials 2015',
      pmid: '25872590',
      doi: '10.1186/s13063-015-0622-4',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4381488/',
      supports:
        'Onychomycosis leads to thickened and distorted nails, which raise local pressure; combined with neuropathy or peripheral arterial disease it increases the risk of diabetes-related foot complications.',
    },
    {
      id: 'carney2011',
      label: 'Carney et al., Onychomycosis Severity Index, Arch Dermatol 2011',
      pmid: '22106113',
      doi: '10.1001/archdermatol.2011.267',
      supports:
        'Onychomycosis severity is graded from the area of nail involvement and how close the disease comes to the matrix, with points added for more than 2 mm of subungual hyperkeratosis.',
    },
    {
      id: 'yaemsiri2010',
      label: 'Yaemsiri et al., Growth rate of human fingernails and toenails in healthy young adults, J Eur Acad Dermatol Venereol 2010',
      pmid: '19744178',
      doi: '10.1111/j.1468-3083.2009.03426.x',
      supports: 'Toenails grew on average 1.62 mm a month; the great toenail grew faster than the other toenails.',
    },
  ],
  signoff: {
    status: 'pending',
    checklist: [
      'Laser framing: cleared in the US for a temporary increase in clear nail, not to treat the infection (FDA 2016, AAD); little or no difference from sham at one year (Foley 2020 Cochrane; Nijenhuis-Rosien 2019 in diabetes); clinical clearing 13% to 26% with laser alone (Gupta 2022); 63% mycological cure in mostly uncontrolled studies (Ma 2019). Confirm the practice is comfortable with this wording.',
      'The not-clearing path is marked typical for laser alone; the clearing path is marked possible. Confirm.',
      'Antifungal medicine is offered as part of the fungal nail service, with durations from AAD (48 weeks topical, 12 weeks oral for toenails); laser plus topical better than topical alone (Zhang 2022). Confirm the practice prescribes these.',
      'Big toenail regrowth 12 to 18 months (AAD); growth about 1.6 mm a month (Yaemsiri 2010). The 15-month regrowth curve and the involvement percentages are illustrative.',
      'Left-alone course: thickening, spread toward the cuticle and to other nails, usually not painful, painful when severe (AAD). No source found gives a rate of spread or how often it clears by itself; the timeline is illustrative. The service page’s statements that it rarely clears by itself and that leaving mild disease alone can be reasonable are not repeated here for lack of an external source.',
      'Diabetes: thick nails raise local pressure and onychomycosis is linked with foot ulcers (Nijenhuis-Rosien 2015, 2019); maintenance therapy especially with diabetes (AAD).',
      'Prevention tips from AAD; diagnosis confirmed by a nail sample before treatment.',
    ],
  },
} satisfies Journey;
