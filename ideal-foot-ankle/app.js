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
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ----------------------------------------------------------
   Content
---------------------------------------------------------- */
const CATS = {
  surgery: 'Surgery & procedures',
  heel: 'Heel pain',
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
  { id: 'tenex', cat: 'surgery', size: 'wide', name: 'Tenex tendon repair',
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
  { id: 'toes', label: 'Smaller toes', x: 136, y: 80,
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
   Display settings: theme + text size
---------------------------------------------------------- */
const root = document.documentElement;
root.classList.remove('no-js');
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
$('#themeToggle').addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next; store.set('ifa-theme', next);
});
const sizeBtns = $$('[data-text-size]');
const setSize = v => { root.dataset.text = v; store.set('ifa-text', v); sizeBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.textSize === v))); };
sizeBtns.forEach(b => b.addEventListener('click', () => setSize(b.dataset.textSize)));
setSize(root.dataset.text || 'md');

/* ----------------------------------------------------------
   Header
---------------------------------------------------------- */
const nav = $('#nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 60), { passive: true });
const menuBtn = $('#menuBtn'), mobileMenu = $('#mobileMenu');
menuBtn.addEventListener('click', () => { const open = mobileMenu.hidden; mobileMenu.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open)); });
mobileMenu.addEventListener('click', e => { if (e.target.closest('a')) { mobileMenu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); } });
const navLinks = $$('#subnavLinks a');
const secObs = new IntersectionObserver(entries => entries.forEach(en => {
  if (!en.isIntersecting) return;
  const key = en.target.dataset.nav || en.target.id;
  navLinks.forEach(a => { const on = a.getAttribute('href') === '#' + key; a.classList.toggle('active', on); if (on) { a.setAttribute('aria-current', 'true'); const box = a.parentElement; box.scrollTo({ left: a.offsetLeft - box.clientWidth / 2 + a.clientWidth / 2, behavior: reduceMotion ? 'auto' : 'smooth' }); } else a.removeAttribute('aria-current'); });
}), { rootMargin: '-45% 0px -50% 0px' });
['top', 'painmap', 'treatments', 'visit', 'doctors', 'reviews', 'insurance', 'locations', 'book'].forEach(id => { const el = document.getElementById(id); if (el) secObs.observe(el); });
$$('[data-nav]').forEach(el => secObs.observe(el));

/* ----------------------------------------------------------
   Living photo bands: short looping videos over the still photo.
   Loaded only near the viewport, paused off-screen, each with its own
   Pause button; never autoplay for reduced motion or Save-Data.
---------------------------------------------------------- */
(function livingBands() {
  const saveData = navigator.connection && navigator.connection.saveData;
  $$('.photo-band').forEach(band => {
    const v = band.querySelector('.photo-band-video'), btn = band.querySelector('.band-pause');
    if (!v || !btn) return;
    if (reduceMotion || saveData) { v.remove(); btn.remove(); return; }
    let userPaused = false, onScreen = false;
    const label = btn.querySelector('span');
    const sync = () => {
      const run = onScreen && !userPaused && !document.hidden;
      if (run) { if (!v.src) { v.src = v.dataset.src; } v.play().catch(() => {}); } else if (v.src) v.pause();
      btn.setAttribute('aria-pressed', String(userPaused)); label.textContent = userPaused ? 'Play video' : 'Pause video';
    };
    v.addEventListener('playing', () => band.classList.add('is-live'));
    v.addEventListener('error', () => { band.classList.remove('is-live'); btn.hidden = true; });
    btn.hidden = false;
    btn.addEventListener('click', () => { userPaused = !userPaused; sync(); });
    new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; sync(); }, { rootMargin: '200px 0px' }).observe(band);
    document.addEventListener('visibilitychange', sync);
  });
})();

/* ----------------------------------------------------------
   Hero: walking pressure illustration (pausable)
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
  for (let y = by0; y < by1; y += CELL) for (let x = bx0; x < bx1; x += CELL) { const cx = x + CELL / 2, cy = y + CELL / 2; if (inside(cx, cy)) cells.push([cx, cy]); }
  // Pressure sources: x, y, spread, start, end (as a share of the step), strength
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
  const STANCE = 0.62, PERIOD = 2200; // slower than real walking so it is easy to follow
  const phaseName = t => t < 0 ? 'In the air' : t < 0.15 ? 'Heel lands' : t < 0.45 ? 'Foot flat' : t < 0.78 ? 'Rolling forward' : 'Pushing off';
  const trails = [[], []];
  const hud = { L: $('#phaseL'), R: $('#phaseR') };
  const pauseBtn = $('#gaitPause');
  let W = 0, H = 0, dpr = 1, s = 1, ox = [0, 0], oy = 0;
  let visible = false, paused = reduceMotion, raf = 0, clock = PERIOD * 0.3, prev = 0, lastHud = -1e9;
  const scrub = $('#gaitScrub');
  const SOLE_ZONES = ZONES.filter(z => ['nails', 'toes', 'bunion', 'ball', 'arch', 'heel'].includes(z.id));
  let spot = null; // { f: 0 left | 1 right, x, y, zone }
  const field = (t, x, y) => {
    if (t < 0) return 0; let v = 0;
    for (const p of P) { const a = p[5] * env(t, p[3], p[4]); if (!a) continue; const dx = x - p[0], dy = y - p[1]; v += a * Math.exp(-(dx * dx + dy * dy) / (2 * p[2] * p[2])); }
    return 1 - Math.exp(-1.7 * v);
  };
  const cop = t => { let sx = 0, sy = 0, sw = 0; for (const [cx, cy] of cells) { const v = field(t, cx, cy); if (v > 0.035) { sx += cx * v; sy += cy * v; sw += v; } } return sw > 0.5 ? [sx / sw, sy / sw] : null; };
  const rebuildTrail = (f, t) => { const tr = trails[f]; tr.length = 0; if (t < 0) return; for (let k = 40; k >= 0; k--) { const tt = t - k * 0.012; if (tt < 0) continue; const c = cop(tt); if (c) tr.push(c); } };

  function resize() {
    const r = canvas.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height; canvas.width = W * dpr; canvas.height = H * dpr;
    const bw = bx1 - bx0, bh = by1 - by0, gap = 30, pad = 18;
    s = Math.min((W - pad * 2) / (2 * bw + gap), (H - pad * 2) / bh);
    const total = (2 * bw + gap) * s;
    ox = [W / 2 - total / 2, W / 2 + gap * s / 2];
    oy = (H - bh * s) / 2;
  }
  const toScreen = (foot, x, y) => [foot === 0 ? ox[0] + (bx1 - x) * s : ox[1] + (x - bx0) * s, oy + (y - by0) * s];

  function draw() {
    const g = (clock % PERIOD) / PERIOD;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const local = [(g + 0.5) % 1, g].map(v => v < STANCE ? v / STANCE : -1);
    if (paused) { rebuildTrail(0, local[0]); rebuildTrail(1, local[1]); }
    const size = CELL * s;
    for (let f = 0; f < 2; f++) {
      const t = local[f];
      const act = P.map(p => t < 0 ? 0 : p[5] * env(t, p[3], p[4]));
      let sx = 0, sy = 0, sw = 0;
      for (const [cx, cy] of cells) {
        let v = 0;
        for (let i = 0; i < P.length; i++) { if (!act[i]) continue; const dx = cx - P[i][0], dy = cy - P[i][1]; v += act[i] * Math.exp(-(dx * dx + dy * dy) / (2 * P[i][2] * P[i][2])); }
        v = 1 - Math.exp(-1.7 * v);
        const [X, Y] = toScreen(f, cx, cy);
        if (v > 0.035) {
          ctx.fillStyle = LUT[Math.min(255, v * 255 | 0)];
          const q = size * (0.62 + 0.26 * v);
          ctx.beginPath(); ctx.roundRect ? ctx.roundRect(X - q / 2, Y - q / 2, q, q, q * 0.28) : ctx.rect(X - q / 2, Y - q / 2, q, q); ctx.fill();
          sx += cx * v; sy += cy * v; sw += v;
        } else { ctx.fillStyle = 'rgba(233,238,248,.12)'; ctx.fillRect(X - 1, Y - 1, 2, 2); }
      }
      ctx.save();
      if (f === 0) { ctx.translate(ox[0] + bx1 * s, oy - by0 * s); ctx.scale(-s, s); } else { ctx.translate(ox[1] - bx0 * s, oy - by0 * s); ctx.scale(s, s); }
      ctx.lineWidth = 1.2 / s; ctx.strokeStyle = 'rgba(233,238,248,.28)'; ctx.stroke(outline); ctx.restore();
      const tr = trails[f];
      if (!paused) { if (sw > 0.5) { tr.push([sx / sw, sy / sw]); if (tr.length > 60) tr.shift(); } else tr.length = 0; }
      if (tr.length > 1) {
        ctx.beginPath(); tr.forEach(([x, y], i) => { const [X, Y] = toScreen(f, x, y); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); });
        ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.5; ctx.setLineDash([2, 4]); ctx.stroke(); ctx.setLineDash([]);
        const [X, Y] = toScreen(f, ...tr[tr.length - 1]);
        ctx.beginPath(); ctx.arc(X, Y, 5, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
      }
    }
    if (spot) {
      const [X, Y] = toScreen(spot.f, spot.x, spot.y);
      ctx.beginPath(); ctx.arc(X, Y, 13, 0, Math.PI * 2); ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke();
      ctx.beginPath(); ctx.arc(X, Y, 18, 0, Math.PI * 2); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(226,194,125,.9)'; ctx.stroke();
      ctx.beginPath(); ctx.arc(X, Y, 3, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
    }
    if (paused || clock - lastHud > 150 || clock < lastHud) {
      lastHud = clock; hud.L.textContent = phaseName(local[0]); hud.R.textContent = phaseName(local[1]);
      if (document.activeElement !== scrub) scrub.value = String(Math.round(g * 999));
      scrub.setAttribute('aria-valuetext', `Left foot: ${phaseName(local[0])}. Right foot: ${phaseName(local[1])}.`);
      if (spot) readout(local[spot.f]);
    }
  }
  const loop = now => { if (prev) clock += Math.min(64, now - prev); prev = now; draw(); raf = requestAnimationFrame(loop); };
  const sync = () => {
    cancelAnimationFrame(raf); prev = 0;
    if (visible && !paused && !document.hidden) raf = requestAnimationFrame(loop); else draw();
    pauseBtn.setAttribute('aria-pressed', String(paused)); pauseBtn.querySelector('span').textContent = paused ? 'Play' : 'Pause';
  };
  pauseBtn.addEventListener('click', () => { paused = !paused; sync(); });

  // Scrub to any moment of the step (pauses the animation)
  scrub.addEventListener('input', () => { paused = true; clock = PERIOD * (+scrub.value / 999); sync(); });

  // Pick a spot: tap the canvas, or use the area buttons
  const chips = $('#labChips'), panel = $('#labReadout'), announce = $('#labAnnounce');
  chips.innerHTML = SOLE_ZONES.map(z => `<button type="button" class="lab-chip" data-spot="${z.id}" aria-pressed="false">${esc(z.label)}</button>`).join('');
  const level = v => v < 0.05 ? 'Very little pressure' : v < 0.35 ? 'Light pressure' : v < 0.7 ? 'Moderate pressure' : 'Heavy pressure';
  function readout(t) {
    const v = field(t, spot.x, spot.y);
    $('#labMeter').style.width = `${Math.round(v * 100)}%`;
    $('#labSpotVal').textContent = t < 0 ? 'No pressure: this foot is in the air.' : `${level(v)} (${Math.round(v * 100)}%) ${({ 'Heel lands': 'as the heel lands', 'Foot flat': 'with the foot flat on the ground', 'Rolling forward': 'as the foot rolls forward', 'Pushing off': 'as the foot pushes off' })[phaseName(t)]}.`;
  }
  function setSpot(f, x, y, zone) {
    spot = { f, x, y, zone };
    chips.querySelectorAll('.lab-chip').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.spot === zone.id)));
    panel.hidden = false;
    $('#labSpotName').textContent = zone.label;
    $('#labSpotFoot').textContent = f ? 'Right foot' : 'Left foot';
    $('#labSpotCond').textContent = 'Often linked to: ' + zone.conditions.join(', ') + '.';
    const g = (clock % PERIOD) / PERIOD, t = [(g + 0.5) % 1, g].map(v => v < STANCE ? v / STANCE : -1)[f];
    readout(t); draw();
    announce.textContent = `${zone.label}, ${f ? 'right' : 'left'} foot selected. ${$('#labSpotVal').textContent}`;
  }
  chips.addEventListener('click', e => {
    const b = e.target.closest('[data-spot]'); if (!b) return;
    const z = SOLE_ZONES.find(z => z.id === b.dataset.spot);
    paused = true; sync(); setSpot(1, z.x, z.y, z);
  });
  canvas.addEventListener('click', e => {
    const r = canvas.getBoundingClientRect(), X = e.clientX - r.left, Y = e.clientY - r.top, y = (Y - oy) / s + by0;
    const cand = [[0, bx1 - (X - ox[0]) / s], [1, (X - ox[1]) / s + bx0]].find(([, x]) => inside(x, y));
    if (!cand) return;
    const [f, x] = cand;
    const zone = SOLE_ZONES.reduce((a, z) => (Math.hypot(z.x - x, z.y - y) < Math.hypot(a.x - x, a.y - y) ? z : a));
    paused = true; sync(); setSpot(f, x, y, zone);
  });
  $('#labSpotMore').addEventListener('click', () => {
    document.getElementById('painmap').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    window.__selectZone && window.__selectZone(spot.zone.id);
  });
  new ResizeObserver(() => { resize(); if (paused || !visible) draw(); }).observe(canvas);
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; sync(); }).observe(canvas);
  document.addEventListener('visibilitychange', sync);
  resize(); sync();
})();

/* ----------------------------------------------------------
   Pain map: numbered points on the foot + a matching list
---------------------------------------------------------- */
(function painMap() {
  const svg = $('#pmSvg'), foot = $('#pmFoot'), list = $('#pmList'), panel = $('#pmPanel');
  const toesSvg = FOOT.toes.map(([cx, cy, rx, ry]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join('');
  const spots = ZONES.filter(z => z.x != null);
  svg.innerHTML = `
    <defs>
      <radialGradient id="zoneGlow"><stop offset="0" stop-color="#FF5B1F" stop-opacity=".7"/><stop offset=".5" stop-color="#E0379A" stop-opacity=".3"/><stop offset="1" stop-color="#6D4BFF" stop-opacity="0"/></radialGradient>
      <clipPath id="footClip"><path d="${FOOT.sole}"/>${toesSvg}</clipPath>
    </defs>
    <g class="foot-body"><path d="${FOOT.sole}"/>${toesSvg}</g>
    <g clip-path="url(#footClip)">
      ${spots.map(z => `<circle class="foot-zone-glow" data-glow="${z.id}" cx="${z.x}" cy="${Math.min(z.y, 425)}" r="64" fill="url(#zoneGlow)"/>`).join('')}
      <rect class="foot-zone-glow" data-glow="skin" x="0" y="0" width="200" height="460" fill="rgba(255,91,31,.22)"/>
    </g>`;
  spots.forEach((z, i) => {
    const b = document.createElement('button');
    b.className = 'hotspot'; b.type = 'button'; b.dataset.zone = z.id;
    b.style.left = ((z.x + 30) / 260 * 100) + '%'; b.style.top = ((z.y - 20) / 440 * 100) + '%';
    b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', `${i + 1}: ${z.label}`);
    b.innerHTML = `<span aria-hidden="true">${i + 1}</span>`;
    foot.appendChild(b);
  });
  list.innerHTML = ZONES.map((z, i) => `<button class="zone-btn" type="button" data-zone="${z.id}" aria-pressed="false"><i aria-hidden="true">${z.x != null ? i + 1 : '★'}</i>${esc(z.label)}</button>`).join('');

  function select(id, fromList) {
    const z = ZONES.find(z => z.id === id); if (!z) return;
    $$('[data-zone]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.zone === id)));
    $$('.foot-zone-glow', svg).forEach(g => g.classList.toggle('on', g.dataset.glow === id));
    panel.innerHTML = `
      <div class="zone-view">
        <div><h3>${esc(z.label)}</h3><p>${esc(z.desc)}</p></div>
        <div><h4>It could be</h4><div class="cond-chips">${z.conditions.map(c => `<span>${esc(c)}</span>`).join('')}</div></div>
        <div><h4>How we treat it</h4><div class="tx-list">${z.tx.map(t => { const v = svc(t); return `<button class="tx-link" type="button" data-open="${v.id}">${esc(v.name)}<span aria-hidden="true">→</span></button>`; }).join('')}</div></div>
        <div class="zone-ctas">
          <a class="btn btn-primary" href="#book">Book an exam</a>
          <button class="btn btn-outline" type="button" data-ask="${esc(z.label.toLowerCase())} pain">Ask the doctor about this</button>
        </div>
      </div>`;
    if (innerWidth < 1088) panel.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
  }
  document.addEventListener('click', e => { const z = e.target.closest('[data-zone]'); if (z) select(z.dataset.zone); });
  window.__selectZone = select;
})();

/* ----------------------------------------------------------
   Treatments, grouped by category
---------------------------------------------------------- */
const catKeys = Object.keys(CATS);
$('#txTabs').innerHTML = catKeys.map((k, i) => `
  <button class="tx-tab" type="button" role="tab" id="tab-${k}" aria-controls="panel-${k}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">
    <span class="tx-ico"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg></span>${esc(CATS[k])}
  </button>`).join('');
$('#txGroups').innerHTML = catKeys.map((k, i) => `
  <div class="tx-panel" role="tabpanel" id="panel-${k}" aria-labelledby="tab-${k}"${i === 0 ? '' : ' hidden'}>
    <div class="tx-cards">${SERVICES.filter(s => s.cat === k).map(s => `
      <button class="card" type="button" data-open="${s.id}">
        <strong>${esc(s.name)}</strong><span>${esc(s.short)}</span><span class="more">Learn more</span>
      </button>`).join('')}</div>
  </div>`).join('');
const txTabs = $$('.tx-tab');
function showTab(tab, focus) {
  txTabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; document.getElementById(t.getAttribute('aria-controls')).hidden = !on; });
  if (focus) tab.focus();
}
txTabs.forEach((t, i) => {
  t.addEventListener('click', () => showTab(t));
  t.addEventListener('keydown', e => {
    const n = txTabs.length, to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return; e.preventDefault(); showTab(txTabs[(to + n) % n], true);
  });
});
$('#occList').innerHTML = OCCUPATIONS.map(o => `<li>${esc(o)}</li>`).join('');

/* ----------------------------------------------------------
   Treatment detail panel
---------------------------------------------------------- */
const drawer = $('#drawer');
function openService(id) {
  const s = svc(id); if (!s) return;
  $('#drawerBody').innerHTML = `
    <p class="dr-cat">${esc(CATS[s.cat])}</p>
    <h2 class="dr-title" id="drawerTitle">${esc(s.name)}</h2>
    <p class="dr-lead">${esc(s.lead)}</p>
    ${s.facts?.length ? `<dl class="dr-facts">${s.facts.map(([k, v]) => `<div class="dr-fact"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
    <div class="dr-sec"><h3>Can help with</h3><ul>${s.treats.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
    <div class="dr-sec"><h3>What to expect</h3><ol class="dr-steps">${s.steps.map(t => `<li>${esc(t)}</li>`).join('')}</ol></div>
    ${s.note ? `<p class="note dr-note">${esc(s.note)}</p>` : ''}
    <div class="dr-ctas">
      <a class="btn btn-primary" href="${LINKS.calendar}" target="_blank" rel="noopener">Book a visit<span class="sr-only"> (opens in a new tab)</span></a>
      <button class="btn btn-outline" type="button" data-ask="${esc(s.name)}">Ask a question</button>
    </div>
    <p class="note dr-note">An exam is needed to know whether a treatment is right for you. Results vary from person to person.</p>`;
  if (!drawer.open) drawer.showModal();
  drawer.querySelector('.drawer-inner').scrollTop = 0;
}
document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); openService(o.dataset.open); return; }
  const a = e.target.closest('[data-ask]');
  if (a) {
    if (drawer.open) drawer.close();
    const msg = $('#askMsg'); msg.value = `I have a question about ${a.dataset.ask}: `;
    $('#askForm').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => { msg.focus({ preventScroll: true }); msg.setSelectionRange(msg.value.length, msg.value.length); }, reduceMotion ? 0 : 600);
  }
});
drawer.addEventListener('click', e => { if (e.target === drawer || e.target.closest('[data-close]')) drawer.close(); });

/* ----------------------------------------------------------
   Doctors
---------------------------------------------------------- */
$('#docGrid').innerHTML = DOCTORS.map((d, i) => `
  <article class="doc reveal">
    <div class="doc-portrait" style="--g1:${d.g1};--g2:${d.g2}"><span class="doc-mono" aria-hidden="true">${d.initials}</span></div>
    <div class="doc-body">
      <h3>Dr. ${esc(d.name)}, ${esc(d.cred)}</h3>
      <ul class="doc-tags">${d.tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
      <p class="doc-bio">${esc(d.bio)}</p>
      <div class="doc-bio-full" id="bio-${i}"><div>${d.full.map(p => `<p>${esc(p)}</p>`).join('')}</div></div>
      <div class="doc-actions">
        <button class="btn btn-outline" type="button" data-bio="${i}" aria-expanded="false" aria-controls="bio-${i}">Read more</button>
        <a class="btn btn-primary" href="${LINKS.zocdoc}" target="_blank" rel="noopener">Book<span class="sr-only"> with Dr. ${esc(d.name)} (opens in a new tab)</span></a>
      </div>
    </div>
  </article>`).join('');
$('#docGrid').addEventListener('click', e => {
  const b = e.target.closest('[data-bio]'); if (!b) return;
  const open = b.closest('.doc').classList.toggle('open');
  b.setAttribute('aria-expanded', String(open)); b.textContent = open ? 'Show less' : 'Read more';
});

/* ----------------------------------------------------------
   Reviews (no auto-scrolling)
---------------------------------------------------------- */
{
  const FIRST = 6, grid = $('#reviewGrid'), more = $('#moreReviews');
  grid.innerHTML = REVIEWS.map((r, i) => `<figure class="review"${i >= FIRST ? ' hidden' : ''}><span class="stars" role="img" aria-label="5 out of 5 stars">★★★★★</span><blockquote>“${esc(r.q)}”</blockquote><figcaption>${esc(r.n)} <small>· Google review</small></figcaption></figure>`).join('');
  more.addEventListener('click', () => { $$('.review[hidden]', grid).forEach(el => el.hidden = false); more.hidden = true; });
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
  const tel = l => 'tel:+1' + l.phone.replace(/-/g, '');
  const render = (order = LOCATIONS, dist = {}) => {
    list.innerHTML = order.map((l, i) => `
      <div class="loc" role="option" tabindex="0" aria-selected="${l.id === current}" data-loc="${l.id}">
        <h3>${esc(l.name)} <small>${esc(l.tag)}</small>${i === 0 && dist[l.id] != null ? ' <span class="badge">Nearest to you</span>' : ''}</h3>
        ${dist[l.id] != null ? `<span class="dist">${dist[l.id].toFixed(1)} miles</span>` : ''}
        <address>${esc(l.street)}<br>${esc(l.city)}</address>
        <div class="loc-actions">
          <a class="btn btn-outline" href="${tel(l)}">Call ${esc(l.phone)}</a>
          <a class="btn btn-quiet" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent('Ideal Foot & Ankle Group, ' + addr(l))}" target="_blank" rel="noopener">Get directions<span class="sr-only"> (opens in a new tab)</span></a>
        </div>
      </div>`).join('');
  };
  const setMap = () => { const l = LOCATIONS.find(x => x.id === current); map.src = `https://www.google.com/maps?q=${encodeURIComponent('Ideal Foot & Ankle Group, ' + addr(l))}&z=15&output=embed`; };
  const choose = id => { current = id; $$('.loc', list).forEach(el => el.setAttribute('aria-selected', String(el.dataset.loc === id))); if (mapReady) setMap(); };
  render();
  list.addEventListener('click', e => { if (e.target.closest('a')) return; const el = e.target.closest('.loc'); if (el) choose(el.dataset.loc); });
  list.addEventListener('keydown', e => { if (e.target.matches('.loc') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); choose(e.target.dataset.loc); } });
  new IntersectionObserver(([en], o) => { if (en.isIntersecting) { mapReady = true; setMap(); o.disconnect(); } }, { rootMargin: '400px' }).observe(map);
  const hav = (a, b, c, d) => { const R = 3958.8, r = Math.PI / 180; const x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
  $('#nearestBtn').addEventListener('click', () => {
    if (!navigator.geolocation) { note.textContent = 'Your browser can\'t share a location. Please pick an office from the list.'; return; }
    note.textContent = 'Finding your location…';
    navigator.geolocation.getCurrentPosition(p => {
      const { latitude: la, longitude: lo } = p.coords; const dist = {};
      LOCATIONS.forEach(l => dist[l.id] = hav(la, lo, l.lat, l.lng));
      const order = [...LOCATIONS].sort((a, b) => dist[a.id] - dist[b.id]);
      current = order[0].id; render(order, dist); if (mapReady) setMap();
      note.textContent = `Nearest: ${order[0].name}. Distances are straight-line. Your location is not saved or sent to us.`;
    }, () => { note.textContent = 'We couldn\'t get your location. Please pick an office from the list.'; }, { timeout: 10000, maximumAge: 600000 });
  });
  $('#officeSelect').innerHTML = LOCATIONS.map(l => `<option value="${l.id}">${esc(l.name)} — ${esc(l.street)}</option>`).join('');
  $('#footOffices').innerHTML = LOCATIONS.map(l => `<li><a href="${tel(l)}">${esc(l.name)}: ${esc(l.phone)}</a><small>${esc(l.street)}, ${esc(l.city)}</small></li>`).join('');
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
   Search (button, "/" or Ctrl/⌘+K)
---------------------------------------------------------- */
(function search() {
  const dlg = $('#palette'), input = $('#palInput'), list = $('#palList');
  const go = id => { dlg.close(); document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); };
  const areaName = l => l.area === 'Queens' ? 'Queens' : l.area === 'Nassau' ? 'Long Island' : 'Manhattan';
  const ITEMS = [
    ...SERVICES.map(s => ({ t: s.name, sub: CATS[s.cat], k: 'Treatment', q: [s.name, s.short, ...s.treats].join(' '), run: () => { dlg.close(); openService(s.id); } })),
    ...ZONES.map(z => ({ t: `${z.label} pain`, sub: z.conditions.join(', '), k: 'Where it hurts', q: [z.label, ...z.conditions].join(' '), run: () => { go('painmap'); window.__selectZone(z.id); } })),
    ...DOCTORS.map(d => ({ t: `Dr. ${d.name}, ${d.cred}`, sub: d.tags.join(' · '), k: 'Doctor', q: d.name + ' ' + d.tags.join(' '), run: () => go('doctors') })),
    ...LOCATIONS.map(l => ({ t: `${l.name} office`, sub: `${l.street}, ${l.city}`, k: 'Office', q: [l.name, l.area, areaName(l), l.street, l.city, l.tag].join(' '), run: () => { go('locations'); $(`.loc[data-loc="${l.id}"]`)?.click(); } })),
    { t: 'Check my insurance', sub: 'See whether your plan is accepted', k: 'Insurance', q: 'insurance coverage plan ' + INSURANCE.join(' '), run: () => { go('insurance'); setTimeout(() => $('#insInput').focus({ preventScroll: true }), 500); } },
    { t: 'Book an appointment', sub: 'Online, by phone, or ask a question', k: 'Booking', q: 'book appointment schedule calendar zocdoc visit', run: () => go('book') },
    { t: 'Pay a bill', sub: 'Online payment', k: 'Billing', q: 'pay bill payment', run: () => open(LINKS.pay, '_blank', 'noopener') },
  ];
  let shown = [], sel = 0;
  const score = (it, q) => {
    if (!q) return 1;
    const t = it.t.toLowerCase(), all = it.q.toLowerCase();
    if (t.startsWith(q)) return 100; if (t.includes(q)) return 60;
    return q.split(/\s+/).every(w => all.includes(w)) ? 30 : 0;
  };
  const draw = () => {
    const q = input.value.trim().toLowerCase();
    shown = ITEMS.map(it => [it, score(it, q)]).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([it]) => it);
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    list.innerHTML = shown.length ? shown.map((it, i) => `<li role="option" id="pal-${i}" aria-selected="${i === sel}" data-i="${i}"><span class="t">${esc(it.t)}<small>${esc(it.sub)}</small></span><span class="k">${esc(it.k)}</span></li>`).join('')
      : '<li class="empty">Nothing found. Try "heel", "bunion" or "Medicare" — or call 718-626-3338.</li>';
    input.setAttribute('aria-activedescendant', shown.length ? `pal-${sel}` : '');
    list.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  };
  const openPal = () => { if (dlg.open) return; input.value = ''; sel = 0; draw(); dlg.showModal(); input.focus(); };
  $('#openPalette').addEventListener('click', openPal);
  $('#palClose').addEventListener('click', () => dlg.close());
  document.addEventListener('keydown', e => {
    const typing = /input|textarea|select/i.test(document.activeElement.tagName);
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing && !dlg.open)) { e.preventDefault(); openPal(); }
  });
  input.addEventListener('input', () => { sel = 0; draw(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(1, shown.length); draw(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % Math.max(1, shown.length); draw(); }
    else if (e.key === 'Enter' && shown[sel]) { e.preventDefault(); shown[sel].run(); }
  });
  list.addEventListener('click', e => { const li = e.target.closest('[data-i]'); if (li) shown[+li.dataset.i].run(); });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
})();

/* ----------------------------------------------------------
   Gentle fade-in on scroll
---------------------------------------------------------- */
const revealObs = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting) { en.target.classList.add('in'); revealObs.unobserve(en.target); }
}), { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
$$('.reveal').forEach(el => revealObs.observe(el));

$('#year').textContent = new Date().getFullYear();
})();
