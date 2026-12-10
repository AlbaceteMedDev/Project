import type { Journey } from './types';

/**
 * Stress fracture of the second metatarsal shaft in a runner: left alone (running through the
 * pain), the plan followed (offloading, rest from impact, graded return), and the plan partly
 * followed (back to running as soon as the pain eases).
 * Imaging over time follows the usual order: MRI marrow edema first with a normal X-ray, then
 * periosteal reaction on X-ray at about 2 to 3 weeks, then callus, then remodelled bone. After the
 * repeat X-ray at about 3 weeks, later X-rays are drawn as "if taken".
 * Charted measure:
 * - MRI grade of bone stress injury on the Nattiv scale (1 to 4). Grade 2 (moderate edema on
 *   fat-sat T2, T1 normal) is shown at diagnosis, the most common grade in the source cohort. On
 *   the left-alone path the grade rises with continued loading: 3 at week 3 and 4 (a crack line in
 *   the cortex, not a complete break) at week 6. The grades are illustrative.
 */
export default {
  id: 'metatarsal-stress-fracture',
  title: 'Stress fracture of the second metatarsal: the weeks ahead, left alone or with a plan',
  services: ['fractures', 'sports-injuries', 'digital-x-ray'],
  problemArea: {
    zone: 'forefoot',
    structures: [
      'second metatarsal shaft (the long bone behind the second toe)',
      'cortex (the hard outer wall of the bone)',
      'periosteum (the thin layer that covers the outside of the bone)',
      'bone marrow inside the shaft',
    ],
    description:
      'The middle of the long bone that runs from the midfoot to the second toe. Repeated impact, such as running more than the bone is used to, causes tiny cracks faster than the bone can repair them. A stress fracture is a crack that has formed this way. The second and third metatarsals are the ones most often affected.',
  },
  plan: {
    title: 'A typical plan for a metatarsal stress fracture',
    intro:
      'Your podiatrist confirms where the bone is tender and takes an X-ray, knowing an early X-ray is often normal. The foot is protected in a stiff-soled shoe or a walking boot if walking hurts, and you stop running and jumping while you keep fit in ways that do not load the foot. If the first X-ray was normal, a repeat X-ray a few weeks later often shows the bone healing. You go back to running in steps once walking no longer hurts and the bone is no longer tender. Together you look at what caused the injury so it does not happen again.',
    tasks: [
      {
        id: 'msf-exam',
        who: 'podiatrist',
        what:
          'Press along the bone to find the tender spot, and take a digital X-ray of the foot (top-down, angled and side views).',
        when: 'First visit',
        why: 'Tenderness right over the bone is the most telling sign. An early X-ray often looks normal: in one review, only about 10% of stress fractures showed on the first X-ray, rising to 30% to 70% after three weeks. The X-ray also checks for other problems.',
        sourceIds: ['patel2011', 'schroeder2024'],
      },
      {
        id: 'msf-mri',
        who: 'together',
        what:
          'If the diagnosis is unclear, or you need an answer sooner, your podiatrist may order an MRI scan at an imaging centre. MRI shows swelling inside the bone (bone marrow edema) before an X-ray shows any change.',
        when: 'At the first visit or soon after, only if needed',
        why: 'MRI is the preferred test to confirm a stress fracture and to grade how severe it is. The grade helps set how long healing will take.',
        sourceIds: ['patel2011', 'schroeder2024', 'nattiv2013'],
      },
      {
        id: 'msf-offload',
        who: 'podiatrist',
        what:
          'Fit a stiff-soled shoe or a walking boot, and give you crutches if walking still hurts in the boot.',
        when: 'From the first visit, for as long as walking hurts',
        why: 'A stiff-soled shoe, or a boot if walking still hurts, eases pain while the bone heals. Most shaft stress fractures of the 2nd to 4th metatarsals heal with rest from impact alone.',
        sourceIds: ['patel2011', 'hatch2007', 'orthoinfo-stress'],
      },
      {
        id: 'msf-rest',
        who: 'you',
        what:
          'Stop running and jumping. Keep fit with activities that do not hurt the foot, such as cycling, swimming or water running.',
        when: 'From the first visit until your podiatrist starts your return to running',
        why: 'Rest from the activity that caused the crack is the basis of treatment. Keeping fit makes the return easier.',
        sourceIds: ['brukner1997', 'orthoinfo-stress', 'hatch2007'],
      },
      {
        id: 'msf-xray-repeat',
        who: 'podiatrist',
        what:
          'Examine the foot. If the first X-ray was normal, repeat it once at about 2 to 3 weeks to confirm the diagnosis. After that, an X-ray is repeated only if your podiatrist needs to see how the bone is healing.',
        when: 'Exam about every 2 to 3 weeks; repeat X-ray at about 2 to 3 weeks, then only as needed',
        why: 'A repeat X-ray after two to three weeks is more accurate than the first one. After that, recovery is judged mostly by how the foot feels and what the exam shows.',
        sourceIds: ['patel2011', 'hatch2007'],
      },
      {
        id: 'msf-cause',
        who: 'together',
        what:
          'Go over what led to the injury: a sudden jump in running distance or speed, worn-out shoes, and anything that weakens bone, such as not eating enough for your training (relative energy deficiency in sport, or RED-S), periods that have stopped or become irregular, low vitamin D or calcium, or osteoporosis (thin, weak bones). Your podiatrist may suggest blood tests or a bone density scan, for example if you have had more than one stress fracture or the bone broke with light activity. Plan your training so the load rises gradually.',
        when: 'During the first weeks',
        why: 'A sudden increase in activity is the most common cause. Low energy intake, missed periods and low bone density go with more severe bone stress injuries and slower recovery, and a diet rich in calcium and vitamin D helps build bone strength. Fixing the cause lowers the chance of another stress fracture.',
        sourceIds: ['orthoinfo-stress', 'brukner1997', 'schroeder2024', 'nattiv2013'],
      },
      {
        id: 'msf-return',
        who: 'together',
        what:
          'Return to running in steps: walking without the boot, then short walk-jog sessions, then longer runs. Go up a step only when the last one did not hurt, and drop back a step if pain returns.',
        when: 'Once walking no longer hurts and the bone is not tender when pressed',
        why: 'When the pain has gone and the exam has improved, activity can be increased gradually. Going back too quickly can delay healing and raise the risk of a complete break.',
        sourceIds: ['patel2011', 'orthoinfo-stress', 'brukner1997'],
      },
      {
        id: 'msf-warning',
        who: 'you',
        what:
          'Call 911 for chest pain or sudden trouble breathing. Get urgent medical care for calf pain, swelling or warmth while you are in the boot. Call your podiatrist the same day if pain or tightness inside the boot keeps getting worse. Call before your next visit if the pain gets worse even in the boot, you cannot put weight on the foot, or the swelling or bruising grows.',
        when: 'Any time',
        why: 'Calf pain, swelling and warmth can be a blood clot in the leg, which is more likely when you move less after an injury; chest pain or trouble breathing can mean a clot has reached the lungs. Growing pain or tightness in a boot or cast needs checking. Worsening pain or not being able to stand on the foot can mean the crack has become a complete break, which takes longer to recover from.',
        sourceIds: ['cdc-clots', 'orthoinfo-cast', 'orthoinfo-stress', 'schroeder2024'],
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
        'No check-up and no change in training: you keep running through the pain. The pain tends to come on sooner and get worse. Without treatment, a stress fracture can become a complete break, which takes longer to heal and sometimes needs surgery. Many people stop running because of the pain before that happens.',
      stages: [
        {
          id: 'w0',
          label: 'When the pain starts',
          at: { value: 0, unit: 'week' },
          title: 'An ache on top of the foot during runs',
          seeing:
            'An X-ray looks normal. An MRI, if one were done, would show moderate swelling inside the bone (bone marrow edema) in the middle of the second metatarsal, without a crack line.',
          means:
            'The bone is being loaded faster than it can repair itself. The crack is too small to see on an X-ray at this stage.',
          feels: 'An ache on top of the foot that comes on during a run and eases with rest. Pressing on the bone hurts in one spot.',
          likelihood: 'typical',
          measures: [
            {
              id: 'bsi-grade',
              label: 'MRI grade of bone stress injury (1 mild to 4 fracture line; research scale)',
              value: 2,
              unit: 'score',
              range: [1, 4],
              sourceIds: ['nattiv2013'],
            },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'foot DP (dorsoplantar), oblique and lateral',
              findings: ['normal second metatarsal cortex', 'no periosteal reaction', 'no fracture line', 'mild dorsal soft-tissue swelling'],
            },
            {
              modality: 'mri',
              view: 'coronal PD fat-sat through the mid-shaft of the metatarsals',
              findings: [
                'moderate high-signal bone marrow edema in the mid-shaft of the second metatarsal',
                'periosteal edema along the dorsal and medial cortex',
                'no fracture line',
              ],
            },
            {
              modality: 'mri',
              view: 'coronal T1 through the mid-shaft of the metatarsals',
              findings: ['normal marrow signal in the second metatarsal (edema seen on fat-sat only)', 'cortex intact'],
            },
          ],
          anatomy: [
            { structure: 'second metatarsal marrow', change: 'edema in the mid-shaft' },
            { structure: 'second metatarsal periosteum', change: 'edema' },
            { structure: 'second metatarsal cortex', change: 'microcracks, not visible on X-ray' },
          ],
          sourceIds: ['orthoinfo-stress', 'nattiv2013', 'patel2011'],
        },
        {
          id: 'w3',
          label: 'Week 3',
          at: { value: 3, unit: 'week' },
          title: 'The pain comes on sooner and lasts longer',
          seeing:
            'An X-ray may now show a faint thin line of new bone along the outside of the shaft (periosteal reaction), or may still look normal. An MRI would show the swelling inside the bone has become more severe, still without a crack line.',
          means:
            'If you keep running, the pain tends to get worse and to start earlier in each run. The bone is trying to repair itself while it is still being loaded, and the injury can move up a grade.',
          feels: 'Pain earlier in each run, and an ache that may carry on after you stop. The top of the foot may be swollen.',
          likelihood: 'typical',
          measures: [
            {
              id: 'bsi-grade',
              label: 'MRI grade of bone stress injury (1 mild to 4 fracture line; research scale)',
              value: 3,
              unit: 'score',
              range: [1, 4],
              sourceIds: ['nattiv2013'],
            },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'foot DP and oblique',
              findings: [
                'faint lamellar periosteal reaction along the medial cortex of the second metatarsal mid-shaft',
                'no visible fracture line',
                'dorsal soft-tissue swelling',
              ],
            },
            {
              modality: 'mri',
              view: 'coronal PD fat-sat and T1 through the mid-shaft of the metatarsals',
              findings: [
                'severe high-signal marrow edema on PD fat-sat in the second metatarsal mid-shaft',
                'matching low-signal marrow on T1',
                'periosteal edema',
                'no fracture line',
              ],
            },
          ],
          anatomy: [
            { structure: 'second metatarsal periosteum', change: 'early new bone along the shaft' },
            { structure: 'second metatarsal marrow', change: 'edema now severe, seen on T1 as well as fat-sat' },
          ],
          sourceIds: ['brukner1997', 'patel2011', 'hatch2007', 'nattiv2013'],
        },
        {
          id: 'w6',
          label: 'Week 6',
          at: { value: 6, unit: 'week' },
          title: 'A visible crack line can form',
          seeing:
            'An X-ray may show a crack line in the wall of the shaft with new bone around it. It is a crack, not a complete break. An MRI would show the crack line inside the swollen bone.',
          means:
            'Without rest, the injury can progress to a crack you can see on X-ray and MRI. Less often it goes on to a complete break, which takes longer to recover from and sometimes needs surgery.',
          feels: 'Sharper pain, sometimes after a single run, and trouble walking.',
          likelihood: 'possible',
          measures: [
            {
              id: 'bsi-grade',
              label: 'MRI grade of bone stress injury (1 mild to 4 fracture line; research scale)',
              value: 4,
              unit: 'score',
              range: [1, 4],
              sourceIds: ['nattiv2013'],
            },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'foot DP and oblique',
              findings: [
                'transverse lucent stress fracture line through the medial cortex of the second metatarsal mid-shaft, not crossing the full shaft (crack line through the cortex, not a complete break)',
                'periosteal new bone on both sides of the line',
                'no displacement',
              ],
            },
            {
              modality: 'mri',
              view: 'coronal PD fat-sat and T1 through the mid-shaft of the metatarsals',
              findings: ['low-signal fracture line on T1 and PD fat-sat', 'extensive marrow and periosteal edema', 'surrounding soft-tissue edema'],
            },
          ],
          anatomy: [
            { structure: 'second metatarsal cortex', change: 'stress fracture line through the cortex, not a complete break' },
            { structure: 'second metatarsal marrow', change: 'extensive edema' },
          ],
          sourceIds: ['schroeder2024', 'orthoinfo-stress', 'nattiv2013'],
        },
        {
          id: 'w12',
          label: 'Week 12',
          at: { value: 12, unit: 'week' },
          title: 'The pain forces a stop, and healing starts late',
          seeing: 'An X-ray shows a large lump of new bone (callus) around the break as it heals.',
          means:
            'Most people stop running once the pain is bad enough, and the bone then heals. Healing takes longer when treatment is delayed. In one study of college track and field athletes, injuries in the hard-walled bones of the foot and lower leg, like this one, took about 15 weeks on average to a full return to sport. The more severe injuries in these bones took about 19 weeks, and injuries that already showed a crack line on MRI took longer than milder ones.',
          feels: 'Less pain with rest, but running is not possible for a while.',
          likelihood: 'possible',
          imaging: [
            {
              modality: 'xray',
              view: 'foot DP and oblique',
              findings: [
                'bulky fusiform callus around the second metatarsal mid-shaft',
                'fracture line partly bridged',
                'alignment maintained',
              ],
            },
          ],
          anatomy: [
            { structure: 'second metatarsal shaft', change: 'large callus, fracture still bridging' },
          ],
          sourceIds: ['patel2011', 'nattiv2013', 'orthoinfo-stress'],
        },
      ],
    },
    {
      id: 'plan-followed',
      label: 'Plan followed',
      kind: 'treatment',
      adherence: 'full',
      services: ['fractures', 'sports-injuries', 'digital-x-ray'],
      summary:
        'Your podiatrist finds the tender spot and takes an X-ray, the foot goes into a stiff-soled shoe or a boot, and you stop running while you keep fit by cycling or swimming. A repeat X-ray at about 3 weeks shows the bone healing. Once walking no longer hurts and the bone is not tender, you return to running in steps. Most stress fractures of the metatarsal shaft heal this way within weeks.',
      stages: [
        {
          id: 'w0',
          label: 'First visit',
          at: { value: 0, unit: 'week' },
          title: 'Diagnosis and protection',
          seeing:
            'The X-ray is normal, as it often is at first. If an MRI is ordered, it shows moderate swelling inside the second metatarsal without a crack line.',
          means:
            'Your podiatrist diagnoses the stress fracture from the tender spot on the bone and your story of pain with running. The foot goes into a stiff-soled shoe or a boot, and running stops.',
          feels: 'Walking in the boot is more comfortable than in normal shoes.',
          tasks: ['msf-exam', 'msf-mri', 'msf-offload', 'msf-rest', 'msf-warning'],
          measures: [
            {
              id: 'bsi-grade',
              label: 'MRI grade of bone stress injury (1 mild to 4 fracture line; research scale)',
              value: 2,
              unit: 'score',
              range: [1, 4],
              sourceIds: ['nattiv2013'],
            },
          ],
          imaging: [
            {
              modality: 'xray',
              view: 'foot DP (dorsoplantar), oblique and lateral',
              findings: ['normal second metatarsal cortex', 'no periosteal reaction', 'no fracture line'],
            },
            {
              modality: 'mri',
              view: 'coronal PD fat-sat through the mid-shaft of the metatarsals',
              findings: [
                'moderate high-signal bone marrow edema in the mid-shaft of the second metatarsal',
                'periosteal edema along the dorsal and medial cortex',
                'no fracture line',
                'T1 marrow signal normal (not shown)',
              ],
            },
          ],
          anatomy: [
            { structure: 'second metatarsal marrow', change: 'moderate edema in the mid-shaft' },
            { structure: 'second metatarsal periosteum', change: 'edema' },
            { structure: 'foot', change: 'stiff-soled shoe or walking boot (surface view only)' },
          ],
          sourceIds: ['patel2011', 'schroeder2024', 'nattiv2013', 'hatch2007'],
        },
        {
          id: 'w3',
          label: 'Week 3',
          at: { value: 3, unit: 'week' },
          title: 'The repeat X-ray shows the bone repairing',
          seeing:
            'The repeat X-ray shows a thin line of new bone along the outside of the shaft (periosteal reaction). This is a sign of healing.',
          means:
            'Stress fractures often show on X-ray only after symptoms have been present for 2 to 6 weeks. The new bone confirms the diagnosis. You keep resting from impact and keep fit in other ways.',
          feels: 'The ache is less. Walking in the boot is comfortable.',
          tasks: ['msf-xray-repeat', 'msf-offload', 'msf-rest', 'msf-cause', 'msf-warning'],
          imaging: [
            {
              modality: 'xray',
              view: 'foot DP and oblique',
              findings: [
                'thin lamellar periosteal reaction along the medial cortex of the second metatarsal mid-shaft',
                'no visible fracture line',
                'less soft-tissue swelling',
              ],
            },
          ],
          anatomy: [
            { structure: 'second metatarsal periosteum', change: 'thin layer of new bone' },
            { structure: 'second metatarsal marrow', change: 'edema settling' },
          ],
          sourceIds: ['patel2011', 'hatch2007'],
        },
        {
          id: 'w6',
          label: 'Week 6',
          at: { value: 6, unit: 'week' },
          title: 'Callus forms, and the return to running starts',
          seeing: 'An X-ray, if one is taken, shows a smooth collar of new bone (callus) around the middle of the shaft.',
          means:
            'A stress fracture typically takes 6 to 8 weeks to heal. Once walking no longer hurts and the bone is not tender when pressed, you leave the boot and start short walk-jog sessions.',
          feels: 'Walking in normal shoes is comfortable. Pressing on the bone no longer hurts.',
          tasks: ['msf-xray-repeat', 'msf-return', 'msf-cause', 'msf-warning'],
          imaging: [
            {
              modality: 'xray',
              view: 'foot DP and oblique (if taken)',
              findings: ['smooth fusiform callus around the second metatarsal mid-shaft', 'no fracture line', 'alignment normal'],
            },
          ],
          anatomy: [{ structure: 'second metatarsal shaft', change: 'callus bridging the healed stress fracture' }],
          sourceIds: ['orthoinfo-stress', 'hatch2007', 'patel2011'],
        },
        {
          id: 'w12',
          label: 'Week 12',
          at: { value: 12, unit: 'week' },
          title: 'Running again, building back up',
          seeing: 'An X-ray, if one is taken, shows the callus smaller and smoother as the bone remodels; the shaft is slightly thicker than before.',
          means:
            'Most stress fractures heal without problems, and healing time varies from about 4 to 12 weeks or longer. In one study, injuries like this one (moderate swelling on MRI, no crack line) took about 13 weeks on average to a full return to sport, so you may still be building up to your full distance. Higher-grade injuries often take longer. Training that builds up gradually lowers the chance of another one.',
          feels: 'Running again without pain, building toward your planned distance.',
          tasks: ['msf-return', 'msf-cause'],
          imaging: [
            {
              modality: 'xray',
              view: 'foot DP and oblique (if taken)',
              findings: ['remodelling callus blending into the cortex', 'mild cortical thickening at the second metatarsal mid-shaft', 'no fracture line'],
            },
          ],
          anatomy: [{ structure: 'second metatarsal shaft', change: 'healed, cortex slightly thickened while it remodels' }],
          sourceIds: ['patel2011', 'brukner1997', 'nattiv2013'],
        },
      ],
    },
    {
      id: 'plan-partly-followed',
      label: 'Plan partly followed',
      kind: 'treatment',
      adherence: 'partial',
      services: ['fractures', 'digital-x-ray'],
      summary:
        'You wear the boot and rest at first, but go back to running as soon as the pain eases, before the bone has healed and before your podiatrist starts the step-by-step return. Going back too quickly can delay healing. Restarting the plan is the way back.',
      stages: [
        {
          id: 'w3',
          label: 'Week 3',
          at: { value: 3, unit: 'week' },
          title: 'The pain eases, so you start running again',
          seeing: 'The X-ray shows a thin line of new bone along the shaft. The bone is still healing.',
          means:
            'The ache fading does not mean the bone has healed. Stress fractures typically take 6 to 8 weeks to heal.',
          likelihood: 'typical',
          tasks: ['msf-rest', 'msf-return'],
          imaging: [
            {
              modality: 'xray',
              view: 'foot DP and oblique',
              findings: ['thin lamellar periosteal reaction along the second metatarsal mid-shaft', 'no visible fracture line'],
            },
          ],
          anatomy: [{ structure: 'second metatarsal periosteum', change: 'thin layer of new bone' }],
          sourceIds: ['orthoinfo-stress', 'patel2011'],
        },
        {
          id: 'w6',
          label: 'Week 6',
          at: { value: 6, unit: 'week' },
          title: 'The pain returns',
          seeing:
            'The X-ray shows new bone along the shaft but no smooth callus yet. An MRI would show the swelling inside the bone has come back.',
          means:
            'Going back to activity too quickly can delay healing and raise the risk of a complete break. Back in the boot, the bone starts to heal again.',
          feels: 'The ache returns during runs and then when walking.',
          likelihood: 'possible',
          tasks: ['msf-offload', 'msf-rest', 'msf-warning'],
          imaging: [
            {
              modality: 'xray',
              view: 'foot DP and oblique',
              findings: ['thicker, irregular periosteal reaction along the second metatarsal mid-shaft', 'no bridging callus', 'dorsal soft-tissue swelling'],
            },
            {
              modality: 'mri',
              view: 'coronal PD fat-sat through the mid-shaft of the metatarsals',
              findings: ['recurrent high-signal marrow edema in the second metatarsal mid-shaft', 'periosteal edema'],
            },
          ],
          anatomy: [
            { structure: 'second metatarsal marrow', change: 'edema again' },
            { structure: 'second metatarsal periosteum', change: 'irregular new bone' },
          ],
          sourceIds: ['orthoinfo-stress', 'patel2011'],
        },
        {
          id: 'w12',
          label: 'Week 12',
          at: { value: 12, unit: 'week' },
          title: 'Healing again, a few weeks behind',
          seeing: 'An X-ray, if one is taken, shows callus forming around the shaft, at the stage the plan-followed bone reached weeks earlier.',
          means:
            'With rest from impact restarted, the bone heals, but the return to running comes later than it would have. Returning to activity too early or too fast can bring the injury back and delay healing.',
          likelihood: 'possible',
          tasks: ['msf-xray-repeat', 'msf-return', 'msf-cause'],
          imaging: [
            {
              modality: 'xray',
              view: 'foot DP and oblique (if taken)',
              findings: ['fusiform callus around the second metatarsal mid-shaft', 'no fracture line'],
            },
          ],
          anatomy: [{ structure: 'second metatarsal shaft', change: 'callus forming' }],
          sourceIds: ['hatch2007', 'orthoinfo-stress', 'patel2011'],
        },
      ],
    },
  ],
  caveat:
    'Your podiatrist will set your own plan and timeline. Healing times vary. This page shows a typical course from published studies, not advice for you. The scans are computer-generated illustrations, not a patient’s images. If an MRI is ordered, it is done at an imaging centre.',
  sources: [
    {
      id: 'patel2011',
      label: 'Patel, Roth and Kapil, Stress fractures: diagnosis, treatment, and prevention, Am Fam Physician 2011',
      pmid: '21888126',
      url: 'https://www.aafp.org/pubs/afp/issues/2011/0101/p39.html',
      supports:
        'Initial X-ray sensitivity about 10%, rising to 30% to 70% after three weeks; repeat the X-ray after two to three weeks; X-ray signs progress from faint lucency to periosteal thickening or sclerosis to callus; MRI has greater specificity; treatment is activity modification with crutches if needed and pneumatic bracing; activity is increased gradually after pain resolves and the exam improves; re-examine every 2 to 3 weeks; healing takes 4 to 12 weeks or longer from activity restriction; delayed treatment is linked to a longer return to activity.',
    },
    {
      id: 'hatch2007',
      label: 'Hatch, Alsobrook and Clugston, Diagnosis and management of metatarsal fractures, Am Fam Physician 2007',
      pmid: '17910296',
      url: 'https://www.aafp.org/pubs/afp/issues/2007/0915/p817.html',
      supports:
        'Stress fractures of the first to fourth metatarsal shafts typically heal well with rest alone (4 to 8 weeks off the causing activity) and usually do not require immobilization; recurrence is possible if activities are resumed prematurely or too rapidly; stress fractures are rarely visible on X-ray until symptoms have been present for 2 to 6 weeks.',
    },
    {
      id: 'orthoinfo-stress',
      label: 'American Academy of Orthopaedic Surgeons, OrthoInfo: Stress fractures of the foot and ankle',
      url: 'https://www.orthoinfo.org/en/diseases--conditions/stress-fractures-of-the-foot-and-ankle/',
      supports:
        'The second and third metatarsals are most often affected; a sudden increase in activity is the most common cause; worn-out shoes and conditions that weaken bone (such as osteoporosis) contribute; female athletes are more prone, partly from low bone density related to relative energy deficiency in sport (REDs); a balanced diet rich in calcium and vitamin D helps build bone strength; laboratory tests for nutritional deficiencies or a bone density scan may be ordered; pain worsens with weightbearing and eases with rest, with tenderness over the bone; stress fractures are often hard to see on early X-rays; healing typically takes 6 to 8 weeks; swimming and cycling are good alternatives; gradual return after healing; returning too quickly can delay healing and increase the risk of a complete fracture, which takes longer to recover from and often requires surgery.',
    },
    {
      id: 'nattiv2013',
      label: 'Nattiv et al., MRI grading of bone stress injuries and return to sport in collegiate track and field athletes, Am J Sports Med 2013',
      pmid: '23825184',
      doi: '10.1177/0363546513490645',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4367232/',
      supports:
        'MRI grades: 1 mild marrow or periosteal edema on fat-suppressed T2 only; 2 moderate edema on T2, T1 normal; 3 severe edema on both T2 and T1 without a fracture line; 4 as grade 3 with a fracture line. Of 46 graded injuries, 4, 21, 12 and 6 were grades 1 to 4; mean grade at cortical sites 2.3. Mean weeks to full return to sport across all sites were 11.4 (grade 1), 13.5 (grade 2), 18.8 (grade 3) and 31.7 (grade 4, n = 6, all women); at cortical sites (tibia, fibula, metatarsals, navicular, sesamoids) the mean was 14.9 weeks, and 18.8 weeks for grades 3 and 4 (38.1 at trabecular sites: femoral neck, sacrum, pubic bone); higher grade and lower bone density predicted a longer recovery; oligo- or amenorrhea went with higher-grade injuries.',
    },
    {
      id: 'schroeder2024',
      label: 'Schroeder, Trigg and Capo Dosal, Bone stress injuries: diagnosis and management, Am Fam Physician 2024',
      pmid: '39700362',
      supports:
        'Without treatment, stress fractures can progress to complete fractures; causes include relative energy deficiency in sport with decreased bone mineral density; bony tenderness is the most significant exam finding; radiography is the first imaging test despite low sensitivity and MRI is the preferred definitive study; grade and site guide management; low-risk sites are treated conservatively; modifiable risk factors include nutrition, lifestyle and activity habits.',
    },
    {
      id: 'brukner1997',
      label: 'Brukner and Bennell, Stress fractures in female athletes: diagnosis, management and rehabilitation, Sports Med 1997',
      pmid: '9421865',
      doi: '10.2165/00007256-199724060-00006',
      supports:
        'If the patient continues to exercise, the pain may become more severe or come on earlier; MRI shows periosteal and marrow edema and the fracture line; rest from the aggravating activity is the basis of treatment; most stress fractures heal and return to sport occurs within 6 to 8 weeks; maintain fitness with cycling, swimming and water running; identify and correct the contributing factors.',
    },
    {
      id: 'cdc-clots',
      label: 'US Centers for Disease Control and Prevention, About blood clots (venous thromboembolism)',
      url: 'https://www.cdc.gov/blood-clots/about/index.html',
      supports:
        'Signs of a clot in the leg include swelling, pain or tenderness, warmth, and redness or discoloration; see a doctor as soon as possible. Signs of a clot in the lungs include difficulty breathing, a fast or irregular heartbeat and chest pain that worsens with a deep breath; seek medical help immediately. Slow blood flow from limited movement is a risk factor.',
    },
    {
      id: 'orthoinfo-cast',
      label: 'American Academy of Orthopaedic Surgeons, OrthoInfo: care of casts and splints',
      url: 'https://www.orthoinfo.org/en/recovery/care-of-casts-and-splints/',
      supports:
        'Contact your doctor immediately for increased pain and the feeling that the splint or cast is too tight, numbness and tingling, burning and stinging, excessive swelling below the cast, or loss of active movement of the toes.',
    },
  ],
  signoff: {
    status: 'pending',
    checklist: [
      'Early X-ray sensitivity of about 10%, rising to 30% to 70% after three weeks; one repeat X-ray at 2 to 3 weeks if the first is normal, exams every 2 to 3 weeks, and later X-rays only if healing is in doubt (Patel 2011). Later X-ray pictures are labelled "if taken". Confirm the practice’s usual X-ray schedule.',
      'Imaging order shown: MRI marrow edema with a normal X-ray at diagnosis, periosteal reaction at about 3 weeks, callus at about 6 weeks, remodelling at 12 weeks (Patel 2011, Hatch 2007). The exact week of each change is illustrative.',
      'MRI grade shown: grade 2 at diagnosis (moderate edema on fat-sat, T1 normal), the most common grade in Nattiv 2013 (21 of 46); on the left-alone path grade 3 at week 3 and grade 4 (a crack line in the cortex, not a complete break) at week 6. The grades and their timing are illustrative.',
      'Offloading in a stiff-soled shoe or walking boot for comfort, although shaft stress fractures of the 2nd to 4th metatarsals usually heal with rest alone (Hatch 2007); confirm the practice’s usual choice.',
      'Healing 6 to 8 weeks (OrthoInfo) and 4 to 12 weeks or longer (Patel 2011). Nattiv 2013 return to sport: 14.9 weeks at cortical sites (metatarsals included) and 18.8 weeks for grades 3 and 4 at cortical sites, used on the left-alone path; 13.5 weeks for grade 2 across all sites, used at plan-followed week 12. The all-site grade 4 mean (31.7 weeks, 6 injuries, all women, including the femoral neck) is not shown.',
      'Causes reviewed in msf-cause: RED-S, missed or irregular periods, low vitamin D or calcium, osteoporosis, and blood tests or a bone density scan where indicated (OrthoInfo, Schroeder 2024, Nattiv 2013). Confirm the practice’s usual work-up and referral.',
      'Warning signs in msf-warning match the fractures service page: 911 for chest pain or trouble breathing; urgent care for calf pain, swelling or warmth in the boot (possible blood clot, CDC); worsening pain or tightness inside the boot (OrthoInfo cast care).',
      'Left-alone progression to a visible stress fracture line (Nattiv grade 4) shown as possible at week 6, with a complete fracture described in words as less common and sometimes needing surgery (Schroeder 2024, OrthoInfo).',
      'Brukner 1997 lists the second metatarsal among sites prone to delayed union; this usually refers to the base of the second metatarsal, not the shaft shown here. Confirm the shaft is treated as a low-risk site.',
      'MRI is described as ordered at an imaging centre, not performed by the practice.',
    ],
  },
} satisfies Journey;
