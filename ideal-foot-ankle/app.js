/* Ideal Foot & Ankle Group — 2026 site
   Plain JS, no build step. Content mirrors idealpodiatry.com as of Dec 2026. */
(() => {
'use strict';

/* ----------------------------------------------------------
   Config
---------------------------------------------------------- */
// Set to a form-handling endpoint (e.g. Formspree, a HIPAA-compliant intake service)
// that accepts a JSON POST. Left empty, the form tells the patient to call instead.
const FORM_ENDPOINT = '';
const LINKS = {
  zocdoc: 'https://www.zocdoc.com/booking-link/practice/ideal-foot-and-ankle-group-28722',
  calendar: 'https://bookedin.com/book/ideal-foot-and-ankle-group',
  pay: 'https://idealpodiatry.com/pay-now/',
};
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer: fine)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ----------------------------------------------------------
   Content
---------------------------------------------------------- */
const CATS = {
  surgery: 'Surgery',
  heel: 'Heel pain',
  mis: 'Minimally invasive',
  nails: 'Nails & skin',
  regen: 'Regenerative',
  therapy: 'Support & therapy',
  dx: 'Diagnostics',
};

const SERVICES = [
  { id: 'epat', cat: 'heel', size: 'wide feature', name: 'Shockwave therapy (EPAT)',
    short: 'Acoustic pressure waves break down scar tissue and boost circulation. No incisions, no anesthesia.',
    lead: 'Extracorporeal Pulse Activation Technology (EPAT) uses acoustic pressure waves to break down scar tissue, improve blood flow and stimulate the body\'s own healing in chronic heel and tendon pain.',
    chips: ['5–10 min', 'No anesthesia', 'Walk out'],
    facts: [['Session length', '5–10 minutes'], ['Anesthesia', 'None'], ['Weight-bearing', 'Right after'], ['Full effect', '≈ 12 weeks']],
    treats: ['Plantar fasciitis', 'Achilles tendinitis', 'Chronic heel pain', 'Soft-tissue damage in the foot and ankle'],
    steps: ['Coupling gel is applied to the treatment area.', 'A small handheld applicator delivers pressure waves in slow, circular motions.', 'Intensity increases gradually over the session.', 'Most patients return to regular activities within a day or two.'],
    note: 'Relief often begins after the first sessions; the full effect usually builds over about 12 weeks of treatment.' },
  { id: 'bunion', cat: 'surgery', size: 'wide', name: 'Minimally invasive bunion surgery',
    short: 'Corrects the bump at the big-toe joint through small incisions — faster recovery and less scarring than traditional open surgery.',
    lead: 'Bunions progress over time. When padding, orthotics and footwear changes are no longer enough, minimally invasive bunion correction realigns the joint through small incisions, with faster recovery and less scarring than traditional procedures.',
    chips: ['Small incisions', 'Less scarring'],
    facts: [['Approach', 'Minimally invasive'], ['Imaging', 'In-office X-ray'], ['First step', 'Conservative care'], ['Offices', 'Queens & Long Island']],
    treats: ['Bunions', 'Big-toe joint pain', 'Shoe-fit pain and rubbing'],
    steps: ['Exam and digital X-ray to measure the deformity.', 'Conservative care first when it can work — padding, orthotics, footwear.', 'Surgical plan tailored to your foot and activity goals.', 'Follow-up visits and a guided return to normal shoes.'] },
  { id: 'hammertoe', cat: 'surgery', name: 'Hammertoe surgery',
    short: 'Straightens toes bent at the middle joint to end rubbing, corns and shoe pressure.',
    lead: 'A hammertoe bends at the middle joint and rubs against shoes. Flexible hammertoes often respond to padding, orthotics and footwear; rigid, painful toes can be corrected surgically.',
    chips: ['Outpatient'],
    facts: [['Evaluation', 'Flexibility & X-ray'], ['First step', 'Padding & orthotics']],
    treats: ['Hammer toe', 'Contracted lesser toes', 'Pain over the toe joint'],
    steps: ['Exam to check whether the toe is flexible or rigid.', 'Conservative options for flexible toes.', 'Surgical correction when the toe is rigid or painful.'] },
  { id: 'arthroscopy', cat: 'surgery', name: 'Ankle arthroscopy',
    short: 'A small camera and small incisions to treat stubborn ankle pain and instability while protecting healthy tissue.',
    lead: 'Ankle arthroscopy relieves stubborn ankle pain and instability with a minimally invasive procedure: a small scope and small incisions let your surgeon treat the joint while protecting healthy tissue, followed by a rehab plan.',
    chips: ['Small incisions', 'Rehab plan'],
    facts: [['Approach', 'Arthroscopic'], ['Incisions', 'Small'], ['After', 'Structured rehab']],
    treats: ['Chronic ankle pain', 'Ankle instability', 'Cartilage injury', 'Repeat ankle sprains'],
    steps: ['Evaluation and imaging to confirm the problem inside the joint.', 'Arthroscopic procedure through small incisions.', 'A rehab plan to return you to activity safely.'],
    note: 'Earlier evaluation can prevent ongoing cartilage damage and repeat sprains.' },
  { id: 'pf', cat: 'heel', name: 'Plantar fasciitis treatment & surgery',
    short: 'From orthotics and taping to shockwave and, if needed, surgery — for heel pain that\'s worst with your first steps.',
    lead: 'Plantar fasciitis is inflammation of the ligament that connects the heel to the front of the foot, usually from injury or overuse. Treatment steps up from conservative care to advanced therapies and, when necessary, surgery.',
    chips: ['Conservative → surgical'],
    facts: [['Diagnosis', 'Exam, ultrasound, X-ray'], ['Options', 'Orthotics → EPAT → surgery']],
    treats: ['Plantar fasciitis', 'Heel pain', 'Heel spurs', 'Arch pain'],
    steps: ['Diagnose the cause with exam and in-office imaging.', 'Conservative care: custom orthotics, taping, laser therapy.', 'Advanced options: shockwave (EPAT), regenerative injections.', 'Surgery for cases that don\'t respond.'] },
  { id: 'tenex', cat: 'mis', size: 'wide', name: 'Tenex tendon repair',
    short: 'An ultrasonic microtip removes damaged tendon tissue and bone spurs through a tiny incision — under local anesthesia.',
    lead: 'The Tenex Health System treats chronic tendon pain by using ultrasonic energy to break up and remove damaged tissue and bone spurs, without disturbing the healthy tissue around them.',
    chips: ['30–60 min', 'Local anesthesia', 'Outpatient'],
    facts: [['Procedure', '30–60 minutes'], ['Anesthesia', 'Local'], ['Closure', '1–2 stitches or adhesive'], ['Back to activity', 'Often 6–8 weeks']],
    treats: ['Chronic tendonitis', 'Achilles tendon pain', 'Bone spurs', 'Tendon scarring'],
    steps: ['Ultrasound locates the damaged tendon tissue.', 'A small incision under local anesthesia — you may be able to drive yourself home.', 'The microtip removes damaged tissue only.', 'Many patients report near-immediate relief; regular activity often resumes in six to eight weeks.'] },
  { id: 'ingrown', cat: 'nails', name: 'Ingrown toenail removal',
    short: 'Prompt in-office relief for painful, infected nail edges — plus advice to keep them from coming back.',
    lead: 'An ingrown toenail grows into the surrounding skin and can become painful or infected. We treat it in the office and show you nail-care and prevention steps for recurring cases.',
    chips: ['In-office', 'Local anesthesia'],
    facts: [['Setting', 'In-office'], ['Anesthesia', 'Local']],
    treats: ['Ingrown toenails', 'Recurring ingrown nails', 'Nail-edge infection'],
    steps: ['Exam of the nail and surrounding skin.', 'Numbing with local anesthesia.', 'Removal of the offending nail edge.', 'Aftercare and prevention guidance.'] },
  { id: 'fungus-laser', cat: 'nails', name: 'Nail fungus laser therapy',
    short: 'Targeted laser light for thick, yellow, brittle nails caused by onychomycosis.',
    lead: 'Toenail fungus (onychomycosis) often starts as a small white or yellow spot and spreads, leaving nails thick, discolored and brittle. We use Remy Class IV laser therapy to target the infection at its source.',
    chips: ['Remy Class IV laser'],
    facts: [['Device', 'Remy Class IV laser'], ['Offices', 'Astoria & Floral Park']],
    treats: ['Nail fungus', 'Thickened, crumbly nails', 'Discolored nails', 'Nail separating from the nail bed'],
    steps: ['Confirm the diagnosis.', 'Laser sessions target the fungus beneath the nail.', 'Healthy nail grows out over time with follow-up.'],
    note: 'Fungus that spreads to the skin between the toes is athlete\'s foot — we treat that too.' },
  { id: 'plantar-wart', cat: 'nails', name: 'Plantar wart treatment',
    short: 'HPV-caused growths on the heel or ball of the foot, treated before they spread or make walking painful.',
    lead: 'Plantar warts are small growths caused by HPV, usually on the heel or ball of the foot. Advanced cases can cause pain and spread, so earlier treatment is easier.',
    facts: [['Common spots', 'Heel, ball of foot']],
    treats: ['Plantar warts', 'Painful lesions on the sole', 'Tiny black dots in a callus'],
    steps: ['Exam to distinguish a wart from a callus or corn.', 'In-office treatment.', 'Follow-up to confirm clearance.'] },
  { id: 'amniotic', cat: 'regen', name: 'Amniotic injections',
    short: 'Injections rich in hyaluronic acid and cytokines to calm inflammation and support soft-tissue repair.',
    lead: 'Amniotic injection therapy uses material derived from amniotic tissue, rich in hyaluronic acid and cytokines, to reduce inflammation and support the body\'s repair of damaged soft tissue.',
    chips: ['Injection', 'Soft tissue'],
    facts: [['Type', 'Regenerative injection']],
    treats: ['Plantar fasciitis', 'Achilles tendinitis', 'Muscle, tendon or ligament tears', 'Foot and ankle osteoarthritis', 'Peripheral neuropathy'],
    steps: ['Your podiatrist confirms whether you are a candidate.', 'In-office injection to the affected area.', 'Follow-up to track pain and mobility.'] },
  { id: 'prp', cat: 'regen', name: 'PRP injection',
    short: 'Platelet-rich plasma from your own blood, concentrated and injected to support healing.',
    lead: 'Platelet-rich plasma (PRP) is prepared from a small sample of your own blood and injected into injured tissue to support the body\'s healing response.',
    chips: ['Your own blood'],
    facts: [['Source', 'Your own blood'], ['Setting', 'In-office']],
    treats: ['Tendon injuries', 'Plantar fasciitis', 'Ligament injuries'],
    steps: ['A small blood draw.', 'The sample is concentrated to isolate platelets.', 'Injection into the injured area.'] },
  { id: 'b12', cat: 'regen', name: 'Vitamin B12 injections',
    short: 'B12 supports nerve function; deficiency can contribute to peripheral neuropathy in the feet.',
    lead: 'Vitamin B12 supports the nervous system. Because the body stores it, a deficiency can take years to show — and can lead to peripheral neuropathy. B12 injections aim to restore levels and support nerve regeneration.',
    facts: [['Type', 'Injection']],
    treats: ['Peripheral neuropathy', 'Nerve-related foot pain', 'Burning or tingling feet'],
    steps: ['Review of symptoms and history.', 'In-office B12 injection.', 'Ongoing schedule based on your response.'] },
  { id: 'orthotics', cat: 'therapy', name: 'Custom foot orthotics',
    short: 'Inserts made for your feet to support healing, correct alignment and cushion every step.',
    lead: 'Custom orthotics support the healing process, correct alignment and cushion your feet and ankles against impact when you run, walk or stand all day.',
    chips: ['Made for you'],
    facts: [['Made', 'To your feet'], ['Offices', 'Astoria & Floral Park']],
    treats: ['Flat feet', 'Plantar fasciitis', 'Metatarsalgia', 'Sports injuries', 'All-day standing at work'],
    steps: ['Gait and foot-structure assessment.', 'Your feet are captured for a custom device.', 'Fitting and break-in guidance.'] },
  { id: 'kt', cat: 'therapy', name: 'Kinesiology taping',
    short: 'Elastic therapeutic tape that supports injured joints and helps fluid drain from swollen areas.',
    lead: 'Kinesiology (KT) tape is an elastic therapeutic tape that supports injured or weakened muscles, joints and ligaments. It lifts the skin slightly to improve circulation and help fluid drain from injured areas.',
    facts: [['Use', 'Support & swelling']],
    treats: ['Ankle sprains', 'Sports injuries', 'Swelling after injury', 'Arch strain'],
    steps: ['Your podiatrist assesses the injury.', 'Tape is applied in a pattern specific to the injury.', 'You get instructions on wear time and care.'] },
  { id: 'laser', cat: 'therapy', name: 'Class IV laser therapy',
    short: 'Remy Class IV laser light penetrates tissue to speed repair and reduce pain and inflammation.',
    lead: 'The Remy Class IV laser delivers targeted light that penetrates skin and tissue, increasing the rate of cell repair to reduce pain and inflammation. Class IV lasers are the most powerful therapeutic class, at 500 milliwatts or more.',
    chips: ['500 mW+', 'Non-invasive'],
    facts: [['Device', 'Remy Class IV'], ['Power', '500 mW+']],
    treats: ['Bunion pain', 'Arthritis', 'Sprains', 'Achilles tendinitis', 'Plantar fasciitis', 'Neuropathy', 'Post-surgical pain'],
    steps: ['Exam to confirm laser is a fit.', 'Targeted, painless light sessions in the office.', 'Progress tracked over a series of visits.'] },
  { id: 'ultrasound', cat: 'dx', name: 'Diagnostic ultrasound',
    short: 'In-office sound-wave imaging of tendons, ligaments and soft tissue to pinpoint pain.',
    lead: 'Ultrasound sends sound waves into the foot and ankle to create a live image of tendons, ligaments, bone surfaces and soft tissue, so your podiatrist can pinpoint the cause of pain in the office.',
    facts: [['Setting', 'In-office'], ['Radiation', 'None']],
    treats: ['Tendon tears', 'Plantar fascia thickening', 'Neuromas', 'Soft-tissue masses'],
    steps: ['Gel is applied to the area.', 'A probe captures live images.', 'Your podiatrist reviews findings with you.'] },
  { id: 'xray', cat: 'dx', name: 'Digital X-ray',
    short: 'Same-visit digital X-rays confirm fractures and their extent — no referral trip.',
    lead: 'Digital X-rays let your podiatrist confirm a fracture and its extent quickly and painlessly — important when a break is suspected and you\'re already in pain.',
    facts: [['Setting', 'In-office'], ['Results', 'Same visit']],
    treats: ['Fractures', 'Sprains', 'Bunion and hammertoe planning', 'Arthritis', 'Foreign bodies'],
    steps: ['Images taken in the office.', 'Reviewed with you at the same visit.', 'Used to plan treatment or surgery.'] },
];
const svc = id => SERVICES.find(s => s.id === id);

const ICONS = {
  surgery: '<path d="M4 20 14 10M14 10l3-3a2.1 2.1 0 0 1 3 3l-3 3M14 10l3 3"/><path d="M4 20l3-1"/>',
  heel: '<path d="M8 3c0 6-3 8-3 12a5 5 0 0 0 10 0c0-2 1-3 3-4"/><circle cx="10" cy="16" r="1.5"/>',
  mis: '<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  nails: '<rect x="7" y="3" width="10" height="12" rx="5"/><path d="M7 11h10M9 21h6"/>',
  regen: '<path d="M12 3v18M7 7c2 2 8 2 10 0M7 17c2-2 8-2 10 0M7 12h10"/>',
  therapy: '<path d="M3 17c4-6 14-6 18 0"/><path d="M6 13l-2-3M12 11V7M18 13l2-3"/>',
  dx: '<rect x="3" y="4" width="18" height="14" rx="3"/><path d="M7 14l3-4 3 3 2-2 2 3M8 21h8"/>',
};

// Foot geometry (right foot, footprint view: big toe on the left), in a 200×440 space.
const FOOT = {
  sole: 'M62 150C44 178 50 222 66 256C78 282 70 318 66 352C60 404 88 434 114 432C142 430 160 406 156 364C152 318 162 268 168 222C174 178 178 146 166 122C150 96 92 104 62 150Z',
  toes: [[74, 84, 21, 29], [110, 70, 12.5, 17], [134, 78, 11, 15], [154, 93, 10, 13], [170, 113, 8.5, 11]],
  bbox: [44, 52, 180, 434],
};

const ZONES = [
  { id: 'nails', label: 'Toenails', x: 74, y: 62,
    desc: 'Thick, discolored or brittle nails — or a nail edge growing into the skin.',
    conditions: ['Ingrown toenail', 'Nail fungus', 'Thickened nails'], tx: ['ingrown', 'fungus-laser', 'laser'] },
  { id: 'toes', label: 'Lesser toes', x: 136, y: 80,
    desc: 'Toes that curl, rub against shoes, or hurt after an injury.',
    conditions: ['Hammer toe', 'Fractures', 'Foot arthritis'], tx: ['hammertoe', 'xray', 'orthotics'] },
  { id: 'bunion', label: 'Big-toe joint', x: 50, y: 152,
    desc: 'A bump, redness or ache at the base of the big toe — often worse in narrow shoes.',
    conditions: ['Bunion', 'Gout', 'Foot arthritis'], tx: ['bunion', 'laser', 'orthotics', 'xray'] },
  { id: 'ball', label: 'Ball of foot', x: 120, y: 160,
    desc: 'Burning, aching or a "pebble in the shoe" feeling under the forefoot.',
    conditions: ['Metatarsalgia', 'Morton\'s neuroma', 'Plantar warts'], tx: ['orthotics', 'plantar-wart', 'ultrasound', 'amniotic'] },
  { id: 'arch', label: 'Arch', x: 92, y: 262,
    desc: 'Pain or fatigue along the arch, collapsing arches, or pain that spreads from the heel.',
    conditions: ['Plantar fasciitis', 'Flat feet', 'Foot pain'], tx: ['orthotics', 'pf', 'epat', 'kt', 'prp'] },
  { id: 'heel', label: 'Heel', x: 112, y: 392,
    desc: 'Sharp pain with the first steps in the morning or after sitting.',
    conditions: ['Heel pain', 'Heel spur', 'Plantar fasciitis'], tx: ['epat', 'pf', 'tenex', 'amniotic', 'ultrasound'] },
  { id: 'achilles', label: 'Back of heel', x: 113, y: 438,
    desc: 'Pain, stiffness or a bump where the Achilles tendon meets the heel.',
    conditions: ['Achilles tendinitis', 'Heel spur', 'Sports injuries'], tx: ['tenex', 'epat', 'amniotic', 'laser', 'prp'] },
  { id: 'ankle', label: 'Ankle', x: 178, y: 330,
    desc: 'Rolled ankles, swelling, instability or a joint that keeps giving way.',
    conditions: ['Ankle sprain', 'Fractures', 'Sports injuries', 'Foot arthritis'], tx: ['arthroscopy', 'kt', 'xray', 'laser', 'ultrasound'] },
  { id: 'skin', label: 'Skin, nerves & whole foot', x: null, y: null,
    desc: 'Skin infections, dryness, diabetic foot care and nerve pain that isn\'t confined to one spot.',
    conditions: ['Athlete\'s foot', 'Dry skin', 'Diabetic foot', 'Peripheral neuropathy', 'Congenital conditions'], tx: ['b12', 'amniotic', 'laser', 'fungus-laser'] },
];

const CONDITIONS = ['Ankle sprain', 'Bunion', 'Plantar fasciitis', 'Heel spur', 'Achilles tendinitis', 'Hammer toe', 'Ingrown toenail', 'Nail fungus', 'Morton\'s neuroma', 'Metatarsalgia', 'Flat feet', 'Gout', 'Foot arthritis', 'Diabetic foot', 'Sports injuries', 'Fractures', 'Plantar warts', 'Athlete\'s foot', 'Dry skin', 'Congenital conditions'];
const OCCUPATIONS = ['Law enforcement', 'Firefighters', 'Educators', 'Medical professionals', 'Work-related injury', 'Motor vehicle accidents'];

const DOCTORS = [
  { name: 'Albert Samandarov', cred: 'DPM', initials: 'AS', g1: 'rgba(255,91,31,.55)', g2: '#2A1B4F',
    tags: ['NYCPM · top graduate', 'Former chief resident'],
    bio: 'A patient-focused podiatrist serving Queens from the Astoria office.',
    full: ['Attended the New York College of Podiatric Medicine, graduating as one of the top students of his year.', 'Completed residency at NewYork-Presbyterian Brooklyn Methodist Hospital (formerly New York Methodist Hospital), where he was selected chief resident.'] },
  { name: 'Mathew Yagudayev', cred: 'DPM', initials: 'MY', g1: 'rgba(109,75,255,.6)', g2: '#0E2A3A',
    tags: ['Foot & ankle surgeon', 'Valedictorian'],
    bio: 'A foot and ankle surgeon with advanced training in minimally invasive procedures, caring for patients in Astoria.',
    full: ['Graduated magna cum laude from Queens College, City University of New York.', 'Earned his Doctor of Podiatric Medicine from the New York College of Podiatric Medicine as valedictorian of his class.'] },
  { name: 'Jacqueline E. Babayev', cred: 'DPM', initials: 'JB', g1: 'rgba(14,165,160,.6)', g2: '#1B1F4F',
    tags: ['Reconstructive surgery', 'Former chief resident', 'NYCPM faculty'],
    bio: 'Trained in reconstructive surgery, minimally invasive procedures and arthroscopy, with special interest in fractures, sports injuries, arthritis, deformity and diabetic limb salvage.',
    full: ['B.S. in Biology from St. John\'s University; DPM from the New York College of Podiatric Medicine.', 'Four-year reconstructive surgical residency at NewYork-Presbyterian/Queens, a Level 1 Trauma Center, with NYP/Weill Cornell and NYP/Columbia — appointed chief resident in her fourth year.', 'Faculty in the Department of Surgery at NYCPM. Associate of the American College of Foot and Ankle Surgeons, board qualified by the American Board of Foot and Ankle Surgery, member of the NYS Podiatric Medical Association.', 'Volunteers as medical staff at marathons and triathlons. Classically trained pianist.'] },
  { name: 'David Mandil', cred: 'DPM', initials: 'DM', g1: 'rgba(255,154,61,.6)', g2: '#2B1430',
    tags: ['Dual board-certified', 'ABFAS · ABPM', 'Advanced ankle privileges'],
    bio: 'A board-certified foot and ankle surgeon with dual certification from ABFAS and ABPM, among a select group in New York State with advanced ankle privileges.',
    full: ['DPM from the New York College of Podiatric Medicine; residency at Lenox Hill Hospital, with extensive forefoot, rearfoot and ankle experience.', 'Tailors care to each patient\'s goals and the activities that matter most to them. Plays basketball in his off-hours.'] },
];

const LOCATIONS = [
  { id: 'astoria', name: 'Astoria', tag: 'Corporate office', area: 'Queens', street: '31-16 30th Avenue, Suite 203', city: 'Astoria, NY 11102', phone: '718-626-3338', lat: 40.7671, lng: -73.9206 },
  { id: 'astoria2', name: 'Astoria', tag: '30th Ave & 35th St', area: 'Queens', street: '35-01 30th Avenue, Suite 400', city: 'Astoria, NY 11103', phone: '718-545-3338', lat: 40.7624, lng: -73.9163 },
  { id: 'floral', name: 'Floral Park', tag: 'Long Island', area: 'Nassau', street: '250-62 Jericho Turnpike', city: 'Floral Park, NY 11001', phone: '516-492-3668', lat: 40.7252, lng: -73.7155 },
  { id: 'eastside', name: 'East Side', tag: 'Midtown Manhattan', area: 'Manhattan', street: '425 Madison Ave, #500', city: 'New York, NY 10017', phone: '646-535-3668', lat: 40.7567, lng: -73.9759 },
];

const INSURANCE = ['Aetna', 'Blue Cross Blue Shield', 'Cigna', 'Coventry', 'Health/HIP', 'Fidelis', 'GHI', 'Healthfirst', 'Healthplus/Amerigroup (BCBS)', 'Magnacare', 'Medicare', 'Metroplus', 'Multiplan', 'Oxford', 'UnitedHealthcare', 'Workers\' Compensation', 'No-Fault', '1199'];
const INS_ALIASES = { 'bcbs': 'Blue Cross Blue Shield', 'blue cross': 'Blue Cross Blue Shield', 'empire': 'Blue Cross Blue Shield', 'anthem': 'Blue Cross Blue Shield', 'hip': 'Health/HIP', 'emblem': 'Health/HIP', 'united': 'UnitedHealthcare', 'uhc': 'UnitedHealthcare', 'amerigroup': 'Healthplus/Amerigroup (BCBS)', 'healthplus': 'Healthplus/Amerigroup (BCBS)', 'workers': 'Workers\' Compensation', 'workers comp': 'Workers\' Compensation', 'wc': 'Workers\' Compensation', 'no fault': 'No-Fault', 'nofault': 'No-Fault', 'auto': 'No-Fault', '1199seiu': '1199', 'seiu': '1199', 'metro plus': 'Metroplus', 'magna': 'Magnacare', 'oxford health': 'Oxford' };

const REVIEWS = [
  { q: 'Best podiatrist in Queens. He changed my life! I can now walk, run, and play with my kids pain free, I highly recommend.', n: 'Ramon M.' },
  { q: 'I had been suffering from chronic heel pain for months, but the skilled podiatrists accurately identified the underlying cause as plantar fasciitis. They employed a combination of treatments, including physical therapy and custom orthotics, which significantly alleviated my pain.', n: 'Thomas Zachary' },
  { q: 'I recently saw Dr. Jackie for a running injury. She was able to get me the therapies I needed to get back on track. I also appreciate the helpful and pleasant staff in the office!', n: 'Angie Peisach' },
  { q: 'I had a piece of glass stuck in my foot for 2 days before I realized and came to this office. They were able to take X-rays in the office and do the procedure with local anesthesia to remove it. 2 stitches and I was good as new.', n: 'Nat Lopez' },
  { q: 'I was able to get an appointment within a week, staff was very friendly, office was clean and updated, and the doctor was very thorough! X-rays were taken right in the office which is a huge plus.', n: 'Steve B' },
  { q: 'I brought in my 10 year old daughter for a fracture and Dr Jackie was super thorough. She explained everything from anatomy and surgery to the aftercare.', n: 'Leana Leviev' },
  { q: 'Visited them for a toe fungus issue which was fixed and I\'m happy with the results. Highly recommend!', n: 'Abhi' },
  { q: 'I\'ve struggled with ingrown toenails for years. The podiatrists skillfully treated my condition and gave me invaluable advice on proper nail care and preventive measures.', n: 'David McoCy' },
  { q: 'She takes her time with you and goes out of her way to make you feel comfortable during the appointment. Would recommend Dr. Babayev to everyone looking for a foot dr/surgeon.', n: 'Jennifer Kanarek' },
  { q: 'From the initial consultation to post-operative care, they were with me every step of the way. Their surgical skills and post-surgery instructions played a vital role in my quick recovery.', n: 'Jack Mueller' },
  { q: 'I have seen Dr. Jacqueline Babayev on multiple occasions and have always had a great experience. She is attentive, knowledgeable, and thorough.', n: 'Nicole M' },
  { q: 'Dr. Samandarov a true professional. Thank you for taking care of me.', n: 'Michael Fay' },
];

/* ----------------------------------------------------------
   Theme (with circular view-transition reveal)
---------------------------------------------------------- */
const root = document.documentElement;
root.classList.remove('no-js');
const saved = localStorage.getItem('ifa-theme');
root.dataset.theme = saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
$('#themeToggle').addEventListener('click', e => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  const apply = () => { root.dataset.theme = next; localStorage.setItem('ifa-theme', next); };
  if (!document.startViewTransition || reduceMotion) return apply();
  const r = e.currentTarget.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(apply).ready.then(() => {
    root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] },
      { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::view-transition-new(root)' });
  });
});

/* ----------------------------------------------------------
   Nav: scroll state, progress, mobile menu, active link
---------------------------------------------------------- */
const nav = $('#nav');
const onScroll = () => {
  nav.classList.toggle('scrolled', scrollY > 20);
  const max = document.documentElement.scrollHeight - innerHeight;
  root.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();

const menuBtn = $('#menuBtn'), mobileMenu = $('#mobileMenu');
menuBtn.addEventListener('click', () => {
  const open = mobileMenu.hidden;
  mobileMenu.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open));
});
mobileMenu.addEventListener('click', e => { if (e.target.closest('a')) { mobileMenu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); } });

const navLinks = $$('.nav-links a');
const secObs = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
['painmap', 'treatments', 'doctors', 'reviews', 'locations', 'insurance'].forEach(id => { const el = document.getElementById(id); if (el) secObs.observe(el); });

/* ----------------------------------------------------------
   Hero gait simulation (plantar pressure mat)
---------------------------------------------------------- */
(function gaitSim() {
  const canvas = $('#gait'); if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const CELL = 7;
  const sole = new Path2D(FOOT.sole);
  const toes = FOOT.toes.map(([cx, cy, rx, ry]) => { const p = new Path2D(); p.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); return p; });
  const outline = new Path2D(); outline.addPath(sole); toes.forEach(t => outline.addPath(t));
  const probe = document.createElement('canvas').getContext('2d');
  const inside = (x, y) => probe.isPointInPath(sole, x, y) || toes.some(t => probe.isPointInPath(t, x, y));
  const [bx0, by0, bx1, by1] = FOOT.bbox;
  const cells = [];
  for (let y = by0; y < by1; y += CELL) for (let x = bx0; x < bx1; x += CELL) {
    const cx = x + CELL / 2, cy = y + CELL / 2; if (inside(cx, cy)) cells.push([cx, cy]);
  }
  // Pressure sources: x, y, sigma, stance window start/end, peak
  const P = [
    [112, 396, 24, 0.00, 0.46, 1.00], [108, 362, 20, 0.05, 0.52, 0.55],
    [150, 292, 18, 0.15, 0.62, 0.42], [156, 232, 16, 0.25, 0.70, 0.42],
    [154, 152, 15, 0.36, 0.86, 0.70], [122, 146, 17, 0.40, 0.90, 0.90], [84, 158, 17, 0.45, 0.95, 1.00],
    [74, 80, 15, 0.64, 1.00, 1.00], [110, 66, 8, 0.70, 1.00, 0.60], [134, 76, 7, 0.72, 1.00, 0.45],
    [154, 92, 6, 0.73, 0.99, 0.35], [170, 112, 5, 0.74, 0.98, 0.30],
  ];
  const STOPS = [[0, [20, 27, 58]], [0.2, [59, 45, 143]], [0.4, [109, 75, 255]], [0.58, [224, 55, 154]], [0.75, [255, 91, 31]], [0.9, [255, 179, 71]], [1, [255, 244, 214]]];
  const LUT = Array.from({ length: 256 }, (_, i) => {
    const t = i / 255; let k = 0; while (k < STOPS.length - 2 && t > STOPS[k + 1][0]) k++;
    const [t0, c0] = STOPS[k], [t1, c1] = STOPS[k + 1]; const f = (t - t0) / (t1 - t0);
    return `rgb(${c0.map((c, j) => Math.round(c + (c1[j] - c) * f)).join(',')})`;
  });
  const env = (t, a, b) => (t <= a || t >= b) ? 0 : Math.pow(Math.sin(Math.PI * (t - a) / (b - a)), 1.3);
  const STANCE = 0.62, PERIOD = 1500;
  const phaseName = t => t < 0 ? 'Swing' : t < 0.15 ? 'Heel strike' : t < 0.45 ? 'Midstance' : t < 0.78 ? 'Terminal stance' : 'Toe-off';
  const trails = [[], []];
  const hud = { L: $('#phaseL'), R: $('#phaseR'), lb: $('#loadL'), rb: $('#loadR'), ln: $('#loadLn'), rn: $('#loadRn') };
  let W = 0, H = 0, dpr = 1, s = 1, ox = [0, 0], oy = 0, running = false, raf = 0, last = 0;

  function resize() {
    const r = canvas.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height; canvas.width = W * dpr; canvas.height = H * dpr;
    const bw = bx1 - bx0, bh = by1 - by0, gap = 26;
    const top = 66, bottom = W < 480 ? 170 : 140;
    s = Math.min((W * 0.86) / (2 * bw + gap), (H - top - bottom) / bh);
    const total = (2 * bw + gap) * s;
    ox = [W / 2 - total / 2, W / 2 + gap * s / 2]; // left foot (mirrored), right foot
    oy = top + ((H - top - bottom) - bh * s) / 2;
  }
  const toScreen = (foot, x, y) => [foot === 0 ? ox[0] + (bx1 - x) * s : ox[1] + (x - bx0) * s, oy + (y - by0) * s];

  function frame(now) {
    const g = ((now || 0) % PERIOD) / PERIOD;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const local = [(g + 0.5) % 1, g].map(v => v < STANCE ? v / STANCE : -1); // [left, right]
    const sums = [0, 0];
    const size = CELL * s;
    for (let f = 0; f < 2; f++) {
      const t = local[f];
      const act = P.map(p => t < 0 ? 0 : p[5] * env(t, p[3], p[4]));
      let sx = 0, sy = 0, sw = 0;
      // soft glow underlay
      ctx.globalCompositeOperation = 'lighter';
      P.forEach((p, i) => {
        if (act[i] < 0.05) return;
        const [X, Y] = toScreen(f, p[0], p[1]); const R = p[2] * s * 2.6;
        const grd = ctx.createRadialGradient(X, Y, 0, X, Y, R);
        grd.addColorStop(0, `rgba(255,91,31,${0.22 * act[i]})`); grd.addColorStop(1, 'rgba(109,75,255,0)');
        ctx.fillStyle = grd; ctx.fillRect(X - R, Y - R, R * 2, R * 2);
      });
      ctx.globalCompositeOperation = 'source-over';
      for (const [cx, cy] of cells) {
        let v = 0;
        for (let i = 0; i < P.length; i++) {
          if (act[i] === 0) continue;
          const dx = cx - P[i][0], dy = cy - P[i][1];
          v += act[i] * Math.exp(-(dx * dx + dy * dy) / (2 * P[i][2] * P[i][2]));
        }
        v = 1 - Math.exp(-1.7 * v);
        const [X, Y] = toScreen(f, cx, cy);
        if (v > 0.035) {
          ctx.fillStyle = LUT[Math.min(255, v * 255 | 0)];
          const q = size * (0.62 + 0.26 * v);
          ctx.beginPath(); ctx.roundRect ? ctx.roundRect(X - q / 2, Y - q / 2, q, q, q * 0.28) : ctx.rect(X - q / 2, Y - q / 2, q, q); ctx.fill();
          sx += cx * v; sy += cy * v; sw += v; sums[f] += v;
        } else {
          ctx.fillStyle = 'rgba(233,238,248,.10)';
          ctx.fillRect(X - 0.9, Y - 0.9, 1.8, 1.8);
        }
      }
      // outline
      ctx.save();
      if (f === 0) { ctx.translate(ox[0] + bx1 * s, oy - by0 * s); ctx.scale(-s, s); }
      else { ctx.translate(ox[1] - bx0 * s, oy - by0 * s); ctx.scale(s, s); }
      ctx.lineWidth = 1 / s; ctx.strokeStyle = 'rgba(233,238,248,.16)'; ctx.stroke(outline);
      ctx.restore();
      // centre-of-pressure trail
      const tr = trails[f];
      if (sw > 0.5) { tr.push([sx / sw, sy / sw]); if (tr.length > 46) tr.shift(); } else tr.length = 0;
      if (tr.length > 1) {
        ctx.beginPath();
        tr.forEach(([x, y], i) => { const [X, Y] = toScreen(f, x, y); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); });
        ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.5; ctx.setLineDash([2, 3]); ctx.stroke(); ctx.setLineDash([]);
        const [X, Y] = toScreen(f, ...tr[tr.length - 1]);
        ctx.beginPath(); ctx.arc(X, Y, 4.5, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
        ctx.beginPath(); ctx.arc(X, Y, 9, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; ctx.stroke();
      }
    }
    // HUD (throttled)
    if (!last || now - last > 120) {
      last = now;
      const tot = sums[0] + sums[1] || 1; const l = Math.round(sums[0] / tot * 100);
      hud.L.textContent = phaseName(local[0]); hud.R.textContent = phaseName(local[1]);
      hud.lb.style.width = l + '%'; hud.rb.style.width = (100 - l) + '%';
      hud.ln.textContent = l; hud.rn.textContent = 100 - l;
    }
  }
  const loop = now => { frame(now); if (running) raf = requestAnimationFrame(loop); };
  resize();
  new ResizeObserver(() => { resize(); if (!running) frame(PERIOD * 0.3); }).observe(canvas);
  if (reduceMotion) { frame(PERIOD * 0.3); return; }
  new IntersectionObserver(([en]) => {
    if (en.isIntersecting && !running) { running = true; raf = requestAnimationFrame(loop); }
    else if (!en.isIntersecting) { running = false; cancelAnimationFrame(raf); }
  }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { running = false; cancelAnimationFrame(raf); } else if (!running) { running = true; raf = requestAnimationFrame(loop); } });
})();

/* ----------------------------------------------------------
   Marquee
---------------------------------------------------------- */
{
  const items = CONDITIONS.map(c => `<span>${esc(c)}</span>`).join('');
  $('#marquee').innerHTML = items + items.replace(/<span>/g, '<span aria-hidden="true">');
}

/* ----------------------------------------------------------
   Pain map
---------------------------------------------------------- */
(function painMap() {
  const svg = $('#pmSvg'), foot = $('#pmFoot'), panel = $('#pmPanel');
  const toesSvg = FOOT.toes.map(([cx, cy, rx, ry]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join('');
  const contours = [0.84, 0.68, 0.52, 0.36, 0.2].map(k =>
    `<path class="foot-contour" d="${FOOT.sole}" transform="translate(${112 * (1 - k)} ${280 * (1 - k)}) scale(${k})"/>`).join('');
  const glows = ZONES.filter(z => z.x != null).map(z =>
    `<circle class="foot-zone-glow" data-glow="${z.id}" cx="${z.x}" cy="${Math.min(z.y, 425)}" r="62" fill="url(#zoneGlow)"/>`).join('');
  svg.innerHTML = `
    <defs>
      <linearGradient id="footFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" style="stop-color:var(--paper)"/><stop offset="1" style="stop-color:var(--bg-2)"/>
      </linearGradient>
      <radialGradient id="zoneGlow">
        <stop offset="0" stop-color="#FF5B1F" stop-opacity=".75"/><stop offset=".45" stop-color="#E0379A" stop-opacity=".35"/><stop offset="1" stop-color="#6D4BFF" stop-opacity="0"/>
      </radialGradient>
      <clipPath id="footClip"><path d="${FOOT.sole}"/>${toesSvg}</clipPath>
    </defs>
    <g class="foot-body"><path d="${FOOT.sole}"/>${toesSvg}</g>
    <g clip-path="url(#footClip)">${contours}${glows}<rect class="foot-zone-glow" data-glow="skin" x="0" y="0" width="200" height="460" fill="url(#zoneGlow)" opacity="0"/></g>`;
  // skin glow as whole-foot wash
  const skinRect = svg.querySelector('[data-glow="skin"]'); skinRect.setAttribute('fill', 'rgba(255,91,31,.16)');

  ZONES.filter(z => z.x != null).forEach((z, i) => {
    const b = document.createElement('button');
    b.className = 'hotspot'; b.type = 'button'; b.dataset.zone = z.id;
    b.style.left = ((z.x + 30) / 260 * 100) + '%'; b.style.top = ((z.y - 20) / 440 * 100) + '%';
    b.style.setProperty('--d', (i * 0.27) + 's');
    b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', z.label);
    b.innerHTML = `<span class="tip">${esc(z.label)}</span>`;
    foot.appendChild(b);
  });
  $('#pmQuick').innerHTML = ZONES.map(z => `<button class="chip chip-sm" data-zone="${z.id}">${esc(z.label)}</button>`).join('');

  function select(id, scroll) {
    const z = ZONES.find(z => z.id === id); if (!z) return;
    $$('.hotspot, [data-zone]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.zone === id)));
    $('#skinZoneBtn').classList.toggle('is-on', id === 'skin');
    $$('.foot-zone-glow', svg).forEach(g => g.classList.toggle('on', g.dataset.glow === id));
    panel.innerHTML = `
      <div class="zone-view">
        <div>
          <p class="mono zone-kicker"><i></i>Zone · ${esc(z.label)}</p>
          <h3 class="zone-title">${esc(z.label)}</h3>
          <p class="zone-desc">${esc(z.desc)}</p>
        </div>
        <div class="zone-block"><h4>Conditions we treat here</h4><div class="cond-chips">${z.conditions.map(c => `<span>${esc(c)}</span>`).join('')}</div></div>
        <div class="zone-block"><h4>Treatments in our offices</h4><div class="tx-list">${z.tx.map(t => { const s = svc(t); return `<button class="tx" data-open="${s.id}"><span><b>${esc(s.name)}</b><small>${esc(CATS[s.cat])}</small></span><span class="arr" aria-hidden="true">→</span></button>`; }).join('')}</div></div>
        <div class="zone-ctas">
          <a class="btn btn-primary" href="${LINKS.calendar}" target="_blank" rel="noopener">Book an evaluation</a>
          <button class="btn btn-ghost" data-ask="${esc(z.label)}">Ask a doctor about my ${esc(z.label.toLowerCase())}</button>
        </div>
      </div>`;
    if (scroll && innerWidth < 920) panel.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }
  document.addEventListener('click', e => {
    const z = e.target.closest('[data-zone]');
    if (z) select(z.dataset.zone, !e.target.closest('.hotspot'));
  });
  window.__selectZone = select;
})();

/* ----------------------------------------------------------
   Treatments bento + filters
---------------------------------------------------------- */
(function treatments() {
  const bento = $('#bento'), filters = $('#filters');
  const counts = SERVICES.reduce((m, s) => (m[s.cat] = (m[s.cat] || 0) + 1, m), {});
  filters.innerHTML = `<button class="chip" aria-pressed="true" data-filter="all">All <span class="n">${SERVICES.length}</span></button>` +
    Object.entries(CATS).map(([k, v]) => `<button class="chip" aria-pressed="false" data-filter="${k}">${esc(v)} <span class="n">${counts[k] || 0}</span></button>`).join('');
  const rings = `<svg class="card-visual" viewBox="0 0 200 200" aria-hidden="true">${[20, 40, 60, 80, 100].map((r, i) =>
    `<circle cx="100" cy="100" r="${r}" fill="none" stroke="#FF5B1F" stroke-opacity="${0.5 - i * 0.08}" stroke-width="1"><animate attributeName="r" from="${r}" to="${r + 20}" dur="2.4s" repeatCount="indefinite"/><animate attributeName="stroke-opacity" from="${0.5 - i * 0.08}" to="${Math.max(0, 0.42 - i * 0.08)}" dur="2.4s" repeatCount="indefinite"/></circle>`).join('')}</svg>`;
  bento.innerHTML = SERVICES.map((s, i) => `
    <button class="card reveal ${s.size || ''}" data-open="${s.id}" data-cat="${s.cat}" style="--rd:${(i % 4) * 0.06}s">
      ${s.id === 'epat' && !reduceMotion ? rings : ''}
      <div class="card-top">
        <span class="card-cat">${esc(CATS[s.cat])}</span>
        <span class="card-ico"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[s.cat]}</svg></span>
      </div>
      <div>
        <h3>${esc(s.name)}</h3>
        <p>${esc(s.short)}</p>
      </div>
      <div class="card-top">
        <div class="card-facts">${(s.chips || []).map(c => `<span>${esc(c)}</span>`).join('')}</div>
        <span class="card-more">Details</span>
      </div>
    </button>`).join('');
  filters.addEventListener('click', e => {
    const b = e.target.closest('[data-filter]'); if (!b) return;
    const f = b.dataset.filter;
    $$('[data-filter]', filters).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    const apply = () => $$('.card', bento).forEach(c => c.classList.toggle('is-hidden', f !== 'all' && c.dataset.cat !== f));
    document.startViewTransition && !reduceMotion ? document.startViewTransition(apply) : apply();
  });
  if (finePointer) bento.addEventListener('pointermove', e => {
    const c = e.target.closest('.card'); if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
  $('#occList').innerHTML = OCCUPATIONS.map(o => `<li>${esc(o)}</li>`).join('');
})();

/* ----------------------------------------------------------
   Drawer
---------------------------------------------------------- */
const drawer = $('#drawer');
function openService(id) {
  const s = svc(id); if (!s) return;
  $('#drawerBody').innerHTML = `
    <p class="mono dr-cat">${esc(CATS[s.cat])}</p>
    <h2 class="dr-title" id="drawerTitle">${esc(s.name)}</h2>
    <p class="dr-lead">${esc(s.lead)}</p>
    ${s.facts?.length ? `<div class="dr-facts">${s.facts.map(([k, v]) => `<div class="dr-fact"><span class="mono">${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}</div>` : ''}
    <div class="dr-sec"><h3>Can help with</h3><ul>${s.treats.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
    <div class="dr-sec"><h3>What to expect</h3><ol class="dr-steps">${s.steps.map(t => `<li>${esc(t)}</li>`).join('')}</ol></div>
    ${s.note ? `<p class="fine dr-note">${esc(s.note)}</p>` : ''}
    <div class="dr-ctas">
      <a class="btn btn-primary" href="${LINKS.calendar}" target="_blank" rel="noopener">Book a visit</a>
      <a class="btn btn-ghost" href="${LINKS.zocdoc}" target="_blank" rel="noopener">Zocdoc</a>
      <button class="btn btn-ghost" data-ask="${esc(s.name)}">Ask about this</button>
    </div>
    <p class="fine dr-note">Whether a treatment is right for you depends on an exam. Results vary by patient.</p>`;
  if (!drawer.open) drawer.showModal();
  drawer.querySelector('.drawer-inner').scrollTop = 0;
}
document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]'); if (o) { openService(o.dataset.open); return; }
  const a = e.target.closest('[data-ask]');
  if (a) {
    if (drawer.open) drawer.close();
    const msg = $('#askMsg'); msg.value = `Question about ${a.dataset.ask}: `;
    $('#book').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    setTimeout(() => { msg.focus({ preventScroll: true }); msg.setSelectionRange(msg.value.length, msg.value.length); }, reduceMotion ? 0 : 700);
  }
});
drawer.addEventListener('click', e => { if (e.target === drawer || e.target.closest('[data-close]')) drawer.close(); });

/* ----------------------------------------------------------
   Doctors
---------------------------------------------------------- */
$('#docGrid').innerHTML = DOCTORS.map((d, i) => `
  <article class="doc reveal" style="--rd:${i * 0.08}s">
    <div class="doc-portrait" style="--g1:${d.g1};--g2:${d.g2}">
      <span class="doc-mono" aria-hidden="true">${d.initials}</span>
      <span class="mono">${esc(d.cred)} · Podiatric medicine</span>
    </div>
    <div class="doc-body">
      <h3>Dr. ${esc(d.name)}<small>${esc(d.cred)}</small></h3>
      <div class="doc-tags">${d.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
      <p class="doc-bio">${esc(d.bio)}</p>
      <div class="doc-bio-full" id="bio-${i}"><div>${d.full.map(p => `<p>${esc(p)}</p>`).join('')}</div></div>
      <div class="doc-actions">
        <button class="btn btn-ghost" data-bio="${i}" aria-expanded="false" aria-controls="bio-${i}">Full bio</button>
        <a class="btn btn-primary" href="${LINKS.zocdoc}" target="_blank" rel="noopener">Book</a>
      </div>
    </div>
  </article>`).join('');
$('#docGrid').addEventListener('click', e => {
  const b = e.target.closest('[data-bio]'); if (!b) return;
  const card = b.closest('.doc'); const open = card.classList.toggle('open');
  b.setAttribute('aria-expanded', String(open)); b.textContent = open ? 'Less' : 'Full bio';
});

/* ----------------------------------------------------------
   Reviews wall
---------------------------------------------------------- */
{
  const card = r => `<figure class="review"><span class="stars" aria-label="5 out of 5 stars">★★★★★</span><blockquote>“${esc(r.q)}”</blockquote><figcaption><i aria-hidden="true">${esc(r.n.split(' ').map(w => w[0]).join('').slice(0, 2))}</i><span>${esc(r.n)}<small>GOOGLE REVIEW</small></span></figcaption></figure>`;
  const cols = [[], [], []]; REVIEWS.forEach((r, i) => cols[i % 3].push(r));
  $('#reviewWall').innerHTML = cols.map((c, i) => {
    const html = c.map(card).join('');
    return `<div class="rcol" style="--dur:${46 + i * 8}s">${html}<div aria-hidden="true" style="display:contents">${html}</div></div>`;
  }).join('');
}

/* ----------------------------------------------------------
   Insurance checker
---------------------------------------------------------- */
(function insurance() {
  const cloud = $('#insCloud'), input = $('#insInput'), out = $('#insResult');
  cloud.innerHTML = INSURANCE.map(p => `<li>${esc(p)}</li>`).join('');
  const lis = $$('li', cloud);
  const norm = s => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  input.addEventListener('input', () => {
    const q = norm(input.value);
    if (!q) { lis.forEach(l => l.classList.remove('match', 'dim')); out.textContent = ''; out.className = 'ins-result'; return; }
    const alias = Object.entries(INS_ALIASES).find(([k]) => q.startsWith(k) || k.startsWith(q) && q.length >= 3);
    const hits = new Set(INSURANCE.filter(p => norm(p).includes(q) || q.includes(norm(p))));
    if (alias) hits.add(alias[1]);
    lis.forEach(l => { const m = hits.has(l.textContent); l.classList.toggle('match', m); l.classList.toggle('dim', !m); });
    if (hits.size) { out.className = 'ins-result yes'; out.textContent = `✓ ${[...hits].join(', ')} — accepted. Call to confirm your specific plan.`; }
    else if (q.length > 2) { out.className = 'ins-result no'; out.textContent = 'Not on our list — call 718-626-3338 and we\'ll check for you.'; }
    else { out.className = 'ins-result'; out.textContent = ''; }
  });
})();

/* ----------------------------------------------------------
   Locations
---------------------------------------------------------- */
(function locations() {
  const list = $('#locList'), map = $('#locMap'), note = $('#nearestNote');
  let current = LOCATIONS[0].id, mapReady = false;
  const addr = l => `${l.street}, ${l.city}`;
  const render = (order = LOCATIONS, dist = {}) => {
    list.innerHTML = order.map((l, i) => `
      <div class="loc reveal in" role="option" tabindex="0" aria-selected="${l.id === current}" data-loc="${l.id}">
        <h3>${esc(l.name)} <span class="mono">${esc(l.tag)}</span>${i === 0 && dist[l.id] != null ? ' <span class="mono" style="color:var(--teal)">Nearest</span>' : ''}</h3>
        ${dist[l.id] != null ? `<span class="dist">${dist[l.id].toFixed(1)} mi</span>` : ''}
        <address>${esc(l.street)}<br>${esc(l.city)}</address>
        <div class="loc-actions">
          <a href="tel:+1${l.phone.replace(/-/g, '')}">☏ ${esc(l.phone)}</a>
          <a href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent('Ideal Foot & Ankle Group, ' + addr(l))}" target="_blank" rel="noopener">Directions ↗</a>
        </div>
      </div>`).join('');
  };
  const setMap = () => { const l = LOCATIONS.find(x => x.id === current); map.src = `https://www.google.com/maps?q=${encodeURIComponent('Ideal Foot & Ankle Group, ' + addr(l))}&z=15&output=embed`; };
  const choose = id => { current = id; $$('.loc', list).forEach(el => el.setAttribute('aria-selected', String(el.dataset.loc === id))); if (mapReady) setMap(); };
  render();
  list.addEventListener('click', e => { if (e.target.closest('a')) return; const el = e.target.closest('.loc'); if (el) choose(el.dataset.loc); });
  list.addEventListener('keydown', e => { const el = e.target.closest('.loc'); if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); choose(el.dataset.loc); } });
  new IntersectionObserver(([en], o) => { if (en.isIntersecting) { mapReady = true; setMap(); o.disconnect(); } }, { rootMargin: '400px' }).observe(map);
  const hav = (a, b, c, d) => { const R = 3958.8, r = Math.PI / 180; const x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
  $('#nearestBtn').addEventListener('click', () => {
    if (!navigator.geolocation) { note.textContent = 'Location isn\'t available in this browser.'; return; }
    note.textContent = 'Locating…';
    navigator.geolocation.getCurrentPosition(p => {
      const { latitude: la, longitude: lo } = p.coords; const dist = {};
      LOCATIONS.forEach(l => dist[l.id] = hav(la, lo, l.lat, l.lng));
      const order = [...LOCATIONS].sort((a, b) => dist[a.id] - dist[b.id]);
      current = order[0].id; render(order, dist); if (mapReady) setMap();
      note.textContent = 'Straight-line distance. Your location stays on your device.';
    }, () => { note.textContent = 'Location permission denied — pick an office below.'; }, { timeout: 10000, maximumAge: 600000 });
  });
  $('#officeSelect').innerHTML = LOCATIONS.map(l => `<option value="${l.id}">${esc(l.name)} — ${esc(l.street)}</option>`).join('');
  $('#footOffices').innerHTML = LOCATIONS.map(l => `<li><a href="tel:+1${l.phone.replace(/-/g, '')}">${esc(l.name)} · ${esc(l.phone)}</a><small>${esc(l.street)}, ${esc(l.city)}</small></li>`).join('');
  $('#footServices').innerHTML = SERVICES.map(s => `<li><a href="#treatments" data-open="${s.id}">${esc(s.name)}</a></li>`).join('');
})();

/* ----------------------------------------------------------
   Ask-the-doctor form
---------------------------------------------------------- */
(function form() {
  const f = $('#askForm'), status = $('#formStatus');
  f.addEventListener('submit', async e => {
    e.preventDefault();
    let ok = true;
    $$('input[required]', f).forEach(i => {
      const bad = !i.value.trim() || (i.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value)) || (i.type === 'tel' && i.value.replace(/\D/g, '').length < 10);
      i.classList.toggle('invalid', bad); i.setAttribute('aria-invalid', String(bad)); if (bad) ok = false;
    });
    if (!ok) { status.className = 'form-status err'; status.textContent = 'Please complete the highlighted fields.'; $('.invalid', f)?.focus(); return; }
    const office = LOCATIONS.find(l => l.id === f.office.value);
    if (!FORM_ENDPOINT) {
      status.className = 'form-status';
      status.innerHTML = `Online messages aren't connected yet. Please call <a href="tel:+1${office.phone.replace(/-/g, '')}">${esc(office.phone)}</a> or use the <a href="${LINKS.calendar}" target="_blank" rel="noopener">live calendar</a>.`;
      return;
    }
    status.className = 'form-status'; status.textContent = 'Sending…';
    try {
      const res = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(f))) });
      if (!res.ok) throw new Error(res.status);
      f.reset(); status.className = 'form-status ok'; status.textContent = `Thanks — the ${office.name} office will call you back.`;
    } catch {
      status.className = 'form-status err'; status.textContent = `Couldn't send. Please call ${office.phone}.`;
    }
  });
})();

/* ----------------------------------------------------------
   Command palette (⌘K / Ctrl+K / "/")
---------------------------------------------------------- */
(function palette() {
  const dlg = $('#palette'), input = $('#palInput'), list = $('#palList');
  const go = id => { dlg.close(); const el = document.getElementById(id); el?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); };
  const ITEMS = [
    ...SERVICES.map(s => ({ t: s.name, sub: CATS[s.cat], k: 'Treatment', q: [s.name, s.short, ...s.treats].join(' '), run: () => { dlg.close(); openService(s.id); } })),
    ...ZONES.map(z => ({ t: `Pain: ${z.label}`, sub: z.conditions.join(', '), k: 'Pain map', q: [z.label, ...z.conditions].join(' '), run: () => { go('painmap'); window.__selectZone(z.id); } })),
    ...DOCTORS.map(d => ({ t: `Dr. ${d.name}, ${d.cred}`, sub: d.tags.join(' · '), k: 'Doctor', q: d.name + ' ' + d.tags.join(' '), run: () => go('doctors') })),
    ...LOCATIONS.map(l => ({ t: `${l.name} office`, sub: `${l.street}, ${l.city}`, k: 'Location', q: [l.name, l.area, l.street, l.city, l.tag].join(' '), run: () => { go('locations'); $(`.loc[data-loc="${l.id}"]`)?.click(); } })),
    { t: 'Check my insurance', sub: INSURANCE.slice(0, 6).join(', ') + '…', k: 'Action', q: 'insurance coverage plan ' + INSURANCE.join(' '), run: () => { go('insurance'); setTimeout(() => $('#insInput').focus({ preventScroll: true }), 500); } },
    { t: 'Book on the live calendar', sub: 'bookedin.com', k: 'Action', q: 'book appointment schedule calendar', run: () => open(LINKS.calendar, '_blank', 'noopener') },
    { t: 'Book on Zocdoc', sub: 'zocdoc.com', k: 'Action', q: 'book zocdoc appointment', run: () => open(LINKS.zocdoc, '_blank', 'noopener') },
    { t: 'Pay a bill', sub: 'Online payment', k: 'Action', q: 'pay bill payment', run: () => open(LINKS.pay, '_blank', 'noopener') },
    ...LOCATIONS.filter((l, i, a) => a.findIndex(x => x.phone.slice(0, 3) === l.phone.slice(0, 3)) === i).map(l => ({ t: `Call ${l.area === 'Queens' ? 'Queens' : l.area === 'Nassau' ? 'Long Island' : 'East Side'} · ${l.phone}`, sub: l.street, k: 'Call', q: 'call phone ' + l.name + ' ' + l.area, run: () => { location.href = 'tel:+1' + l.phone.replace(/-/g, ''); } })),
    { t: 'Toggle dark mode', sub: 'Theme', k: 'Action', q: 'dark light theme mode', run: () => { dlg.close(); $('#themeToggle').click(); } },
  ];
  let shown = [], sel = 0;
  const score = (it, q) => {
    if (!q) return 1;
    const t = it.t.toLowerCase(), all = it.q.toLowerCase();
    if (t.startsWith(q)) return 100; if (t.includes(q)) return 60;
    const words = q.split(/\s+/); if (words.every(w => all.includes(w))) return 30;
    let i = 0; for (const ch of t) if (ch === q[i]) i++; return i === q.length ? 10 : 0;
  };
  const draw = () => {
    const q = input.value.trim().toLowerCase();
    shown = ITEMS.map(it => [it, score(it, q)]).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]).slice(0, 9).map(([it]) => it);
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    list.innerHTML = shown.length ? shown.map((it, i) => `<li role="option" id="pal-${i}" aria-selected="${i === sel}" data-i="${i}"><span class="t">${esc(it.t)}<small>${esc(it.sub)}</small></span><span class="mono">${esc(it.k)}</span></li>`).join('')
      : '<li class="empty">No matches. Try "heel", "bunion" or "Medicare".</li>';
    input.setAttribute('aria-activedescendant', shown.length ? `pal-${sel}` : '');
    list.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  };
  const openPal = () => { if (dlg.open) return; input.value = ''; sel = 0; draw(); dlg.showModal(); input.focus(); };
  $('#openPalette').addEventListener('click', openPal);
  document.addEventListener('keydown', e => {
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName) && !dlg.open)) { e.preventDefault(); openPal(); }
  });
  input.addEventListener('input', () => { sel = 0; draw(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(1, shown.length); draw(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % Math.max(1, shown.length); draw(); }
    else if (e.key === 'Enter' && shown[sel]) { e.preventDefault(); shown[sel].run(); }
  });
  list.addEventListener('click', e => { const li = e.target.closest('[data-i]'); if (li) shown[+li.dataset.i].run(); });
  list.addEventListener('pointermove', e => { const li = e.target.closest('[data-i]'); if (li && +li.dataset.i !== sel) { sel = +li.dataset.i; draw(); } });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
})();

/* ----------------------------------------------------------
   Reveal, count-up, magnetic buttons
---------------------------------------------------------- */
const revealObs = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting) { en.target.classList.add('in'); revealObs.unobserve(en.target); }
}), { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
$$('.reveal, .step').forEach(el => revealObs.observe(el));

const countObs = new IntersectionObserver(entries => entries.forEach(en => {
  if (!en.isIntersecting) return; countObs.unobserve(en.target);
  const el = en.target, to = +el.dataset.to;
  if (reduceMotion) { el.textContent = to; return; }
  const t0 = performance.now(), dur = 1600;
  const tick = now => { const p = Math.min(1, (now - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}), { threshold: 0.6 });
$$('.count').forEach(el => countObs.observe(el));

if (finePointer && !reduceMotion) $$('.magnetic').forEach(b => {
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.setProperty('--bx', ((e.clientX - r.left - r.width / 2) * 0.18) + 'px'); b.style.setProperty('--by', ((e.clientY - r.top - r.height / 2) * 0.3) + 'px'); });
  b.addEventListener('pointerleave', () => { b.style.setProperty('--bx', '0px'); b.style.setProperty('--by', '0px'); });
});

$('#year').textContent = new Date().getFullYear();
})();
