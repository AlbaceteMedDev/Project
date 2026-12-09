import type { Journey } from './types';

/**
 * Stress fracture of the second metatarsal shaft in a runner: left alone (running through the
 * pain), the plan followed (offloading, rest from impact, graded return), and the plan partly
 * followed (back to running as soon as the pain eases).
 * Imaging over time follows the usual order: MRI marrow edema first with a normal X-ray, then
 * periosteal reaction on X-ray at about 2 to 3 weeks, then callus, then remodelled bone.
 * Charted measure:
 * - MRI grade of bone stress injury on the Nattiv scale (1 to 4). Grade 3 is shown at diagnosis
 *   and grade 4 (a fracture line) on the left-alone path. The grade at diagnosis is illustrative.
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
      'Your podiatrist confirms where the bone is tender and takes an X-ray, knowing an early X-ray is often normal. The foot is protected in a stiff-soled shoe or a walking boot if walking hurts, and you stop running and jumping while you keep fit in ways that do not load the foot. Repeat X-rays show the bone healing. You go back to running in steps once walking no longer hurts and the bone is no longer tender. Together you look at what caused the injury so it does not happen again.',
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
        why: 'A boot eases pain and protects the bone while it heals. Shaft stress fractures of the 2nd to 4th metatarsals usually heal well with rest from the activity that caused them.',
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
        what: 'Examine the foot and repeat the X-ray to check that the bone is healing.',
        when: 'About every 2 to 3 weeks',
        why: 'A repeat X-ray after two to three weeks is more accurate, and the changes of healing (a thin layer of new bone, then callus) show that the crack is mending.',
        sourceIds: ['patel2011', 'hatch2007'],
      },
      {
        id: 'msf-cause',
        who: 'together',
        what:
          'Go over what led to the injury: a sudden jump in running distance or speed, worn-out shoes, and anything that weakens bone. Plan your training so the load rises gradually.',
        when: 'During the first weeks',
        why: 'A sudden increase in activity is the most common cause. Worn-out shoes and conditions that weaken bone can add to the risk. Fixing the cause lowers the chance of another stress fracture.',
        sourceIds: ['orthoinfo-stress', 'brukner1997', 'schroeder2024'],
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
          'Call your podiatrist before your next visit if the pain gets worse even in the boot, you cannot put weight on the foot, or the swelling or bruising grows.',
        when: 'Any time',
        why: 'These can mean the crack has become a complete break, which takes longer to recover from.',
        sourceIds: ['orthoinfo-stress', 'schroeder2024'],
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
            'An X-ray looks normal. An MRI, if one were done, would show swelling inside the bone (bone marrow edema) in the middle of the second metatarsal, without a crack line.',
          means:
            'The bone is being loaded faster than it can repair itself. The crack is too small to see on an X-ray at this stage.',
          feels: 'An ache on top of the foot that comes on during a run and eases with rest. Pressing on the bone hurts in one spot.',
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
              view: 'foot DP (dorsoplantar), oblique and lateral',
              findings: ['normal second metatarsal cortex', 'no periosteal reaction', 'no fracture line', 'mild dorsal soft-tissue swelling'],
            },
            {
              modality: 'mri',
              view: 'coronal PD fat-sat through the mid-shaft of the metatarsals',
              findings: [
                'high-signal bone marrow edema in the mid-shaft of the second metatarsal',
                'periosteal edema along the dorsal and medial cortex',
                'no fracture line',
              ],
            },
            {
              modality: 'mri',
              view: 'coronal T1 through the mid-shaft of the metatarsals',
              findings: ['low-signal marrow in the mid-shaft of the second metatarsal matching the edema', 'cortex intact'],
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
            'An X-ray may now show a faint thin line of new bone along the outside of the shaft (periosteal reaction), or may still look normal.',
          means:
            'If you keep running, the pain tends to get worse and to start earlier in each run. The bone is trying to repair the crack while it is still being loaded.',
          feels: 'Pain earlier in each run, and an ache that may carry on after you stop. The top of the foot may be swollen.',
          likelihood: 'typical',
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
          ],
          anatomy: [
            { structure: 'second metatarsal periosteum', change: 'early new bone along the shaft' },
            { structure: 'second metatarsal marrow', change: 'persistent edema' },
          ],
          sourceIds: ['brukner1997', 'patel2011', 'hatch2007'],
        },
        {
          id: 'w6',
          label: 'Week 6',
          at: { value: 6, unit: 'week' },
          title: 'The crack can become a complete break',
          seeing:
            'An X-ray may show a crack line across the shaft with new bone around it. An MRI would show the fracture line inside the swollen bone.',
          means:
            'Without treatment, a stress fracture can go on to a complete break. A complete break takes longer to recover from and sometimes needs surgery.',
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
                'transverse lucent fracture line through the second metatarsal mid-shaft',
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
            { structure: 'second metatarsal cortex', change: 'fracture line through the shaft' },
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
            'Most people stop running once the pain is bad enough, and the bone then heals. Healing takes longer when treatment is delayed. In one study of college runners, an MRI grade 4 injury (with a fracture line) took about 32 weeks on average before a full return to sport, compared with about 11 to 19 weeks for grades 1 to 3.',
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
        'Your podiatrist finds the tender spot and takes an X-ray, the foot goes into a stiff-soled shoe or a boot, and you stop running while you keep fit by cycling or swimming. Repeat X-rays show the bone healing. Once walking no longer hurts and the bone is not tender, you return to running in steps. Most stress fractures of the metatarsal shaft heal this way within weeks.',
      stages: [
        {
          id: 'w0',
          label: 'First visit',
          at: { value: 0, unit: 'week' },
          title: 'Diagnosis and protection',
          seeing:
            'The X-ray is normal, as it often is at first. If an MRI is ordered, it shows swelling inside the second metatarsal without a crack line.',
          means:
            'Your podiatrist diagnoses the stress fracture from the tender spot on the bone and your story of pain with running. The foot goes into a stiff-soled shoe or a boot, and running stops.',
          feels: 'Walking in the boot is more comfortable than in normal shoes.',
          tasks: ['msf-exam', 'msf-mri', 'msf-offload', 'msf-rest', 'msf-warning'],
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
              view: 'foot DP (dorsoplantar), oblique and lateral',
              findings: ['normal second metatarsal cortex', 'no periosteal reaction', 'no fracture line'],
            },
            {
              modality: 'mri',
              view: 'coronal PD fat-sat through the mid-shaft of the metatarsals',
              findings: [
                'high-signal bone marrow edema in the mid-shaft of the second metatarsal',
                'periosteal edema along the dorsal and medial cortex',
                'no fracture line',
              ],
            },
          ],
          anatomy: [
            { structure: 'second metatarsal marrow', change: 'edema in the mid-shaft' },
            { structure: 'second metatarsal periosteum', change: 'edema' },
            { structure: 'foot', change: 'walking boot applied (surface view only)' },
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
          seeing: 'The X-ray shows a smooth collar of new bone (callus) around the middle of the shaft.',
          means:
            'A stress fracture typically takes 6 to 8 weeks to heal. Once walking no longer hurts and the bone is not tender when pressed, you leave the boot and start short walk-jog sessions.',
          feels: 'Walking in normal shoes is comfortable. Pressing on the bone no longer hurts.',
          tasks: ['msf-xray-repeat', 'msf-return', 'msf-cause', 'msf-warning'],
          imaging: [
            {
              modality: 'xray',
              view: 'foot DP and oblique',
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
          title: 'Back to running',
          seeing: 'The X-ray shows the callus smaller and smoother as the bone remodels; the shaft is slightly thicker than before.',
          means:
            'Most stress fractures heal without problems, and healing takes about 4 to 12 weeks from the time you stop the activity that caused it. Higher-grade injuries take longer. Training that builds up gradually lowers the chance of another one.',
          feels: 'Running at your planned distance without pain.',
          tasks: ['msf-return', 'msf-cause'],
          imaging: [
            {
              modality: 'xray',
              view: 'foot DP and oblique',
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
        'You wear the boot and rest at first, but go back to running as soon as the pain eases, before the bone has healed and before your podiatrist starts the step-by-step return. This is a common choice. Going back too quickly can delay healing. Restarting the plan is the way back.',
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
          seeing: 'The X-ray shows callus forming around the shaft, at the stage the plan-followed bone reached weeks earlier.',
          means:
            'With rest from impact restarted, the bone heals, but the return to running comes later than it would have. Delayed treatment goes with a longer time to get back to activity.',
          likelihood: 'possible',
          tasks: ['msf-xray-repeat', 'msf-return', 'msf-cause'],
          imaging: [
            {
              modality: 'xray',
              view: 'foot DP and oblique',
              findings: ['fusiform callus around the second metatarsal mid-shaft', 'no fracture line'],
            },
          ],
          anatomy: [{ structure: 'second metatarsal shaft', change: 'callus forming' }],
          sourceIds: ['patel2011', 'orthoinfo-stress'],
        },
      ],
    },
  ],
  caveat:
    'Your podiatrist will set your own plan and timeline. Healing times vary. This page shows a typical course from published studies, not advice for you. The scans are computer-generated illustrations, not a patient’s images. An MRI, when needed, is done at an imaging centre.',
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
        'Stress fractures of the first to fourth metatarsal shafts typically heal well with rest alone (4 to 8 weeks off the causing activity) and usually do not require immobilization; stress fractures are rarely visible on X-ray until symptoms have been present for 2 to 6 weeks.',
    },
    {
      id: 'orthoinfo-stress',
      label: 'American Academy of Orthopaedic Surgeons, OrthoInfo: Stress fractures of the foot and ankle',
      url: 'https://www.orthoinfo.org/en/diseases--conditions/stress-fractures-of-the-foot-and-ankle/',
      supports:
        'The second and third metatarsals are most often affected; a sudden increase in activity is the most common cause; worn-out shoes and conditions that weaken bone contribute; pain worsens with weightbearing and eases with rest, with tenderness over the bone; stress fractures are often hard to see on early X-rays; healing typically takes 6 to 8 weeks; swimming and cycling are good alternatives; gradual return after healing; returning too quickly can delay healing and increase the risk of a complete fracture, which takes longer to recover from and often requires surgery.',
    },
    {
      id: 'nattiv2013',
      label: 'Nattiv et al., MRI grading of bone stress injuries and return to sport in collegiate track and field athletes, Am J Sports Med 2013',
      pmid: '23825184',
      doi: '10.1177/0363546513490645',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4367232/',
      supports:
        'MRI grades: 1 mild marrow or periosteal edema on fat-suppressed T2 only; 2 moderate; 3 severe edema on both T2 and T1 without a fracture line; 4 as grade 3 with a fracture line. Mean weeks to full return to sport were 11.4 (grade 1), 13.5 (grade 2), 18.8 (grade 3) and 31.7 (grade 4); higher grade predicted a longer recovery.',
    },
    {
      id: 'schroeder2024',
      label: 'Schroeder, Trigg and Capo Dosal, Bone stress injuries: diagnosis and management, Am Fam Physician 2024',
      pmid: '39700362',
      supports:
        'Without treatment, stress fractures can progress to complete fractures; bony tenderness is the most significant exam finding; radiography is the first imaging test despite low sensitivity and MRI is the preferred definitive study; grade and site guide management; low-risk sites are treated conservatively; modifiable risk factors include nutrition, lifestyle and activity habits.',
    },
    {
      id: 'brukner1997',
      label: 'Brukner and Bennell, Stress fractures in female athletes: diagnosis, management and rehabilitation, Sports Med 1997',
      pmid: '9421865',
      doi: '10.2165/00007256-199724060-00006',
      supports:
        'If the patient continues to exercise, the pain may become more severe or come on earlier; MRI shows periosteal and marrow edema and the fracture line; rest from the aggravating activity is the basis of treatment; most stress fractures heal and return to sport occurs within 6 to 8 weeks; maintain fitness with cycling, swimming and water running; identify and correct the contributing factors.',
    },
  ],
  signoff: {
    status: 'pending',
    checklist: [
      'Early X-ray sensitivity of about 10%, rising to 30% to 70% after three weeks, and repeat X-ray at 2 to 3 weeks (Patel 2011).',
      'Imaging order shown: MRI marrow edema with a normal X-ray at diagnosis, periosteal reaction at about 3 weeks, callus at about 6 weeks, remodelling at 12 weeks (Patel 2011, Hatch 2007). The exact week of each change is illustrative.',
      'Offloading in a stiff-soled shoe or walking boot for comfort, although shaft stress fractures of the 2nd to 4th metatarsals usually heal with rest alone (Hatch 2007); confirm the practice’s usual choice.',
      'Healing 6 to 8 weeks (OrthoInfo) and 4 to 12 weeks or longer (Patel 2011); Nattiv 2013 return-to-sport weeks by MRI grade, from collegiate track athletes at all sites, not the metatarsal alone.',
      'Left-alone progression to a complete fracture shown as possible, with surgery mentioned as sometimes needed for a complete fracture (Schroeder 2024, OrthoInfo).',
      'Brukner 1997 lists the second metatarsal among sites prone to delayed union; this usually refers to the base of the second metatarsal, not the shaft shown here. Confirm the shaft is treated as a low-risk site.',
      'MRI is described as ordered at an imaging centre, not performed by the practice.',
    ],
  },
} satisfies Journey;
