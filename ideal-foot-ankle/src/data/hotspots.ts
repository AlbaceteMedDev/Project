/**
 * Tap targets for the scan (media/scan) and the pressure map (media/relief). Each hotspot says
 * which structures sit under one spot of the foot, what pain there can feel like, which problems
 * it may be (most common first), what can help, and when to get care the same day.
 *
 * Rules (checked by scripts/validate-hotspots.mjs):
 * - Educational, not a diagnosis. Every card shows EDUCATIONAL_LINE and URGENT_LINE. Copy says
 *   "may", "can", "often", never "you have".
 * - Slugs are keys of scripts/service-taxonomy.json. A problem with no page has slug null.
 * - Wound slugs (WOUND_SLUGS) may appear here, but a renderer passes every slug through
 *   linkSlug() or shownSlugs() with woundCareShown from src/lib/services.ts, so wound pages
 *   stay hidden until the site offers wound care.
 * - Every claim carries sourceIds. `sources` on each hotspot is filled from footSources by the
 *   ids the hotspot cites.
 * - Anchors: RIGHT foot, L = 1 = 260 mm. x is medial positive, y is up from the floor, z runs
 *   from 0 at the back of the heel to 1 at the big toe tip. `at` sits on the skin or up to about
 *   2 mm under it (skinSDF of media/imaging/phantom/skin.mjs between -0.008 and 0). `landmark`
 *   names a makePhantom() landmark the point was projected from; `basis` says how.
 */
import type { ZoneId } from './zones';

export type Vec3 = [number, number, number];
export type HotspotView = 'plantar' | 'medial' | 'lateral' | 'dorsal' | 'posterior';

export interface HotspotSource {
  id: string;
  /** Short citation a reader can find. */
  title: string;
  url?: string;
  pmid?: string;
  doi?: string;
  /** What this source supports here, in one line. */
  supports: string;
}

export interface MayBe {
  /** Plain name of the problem. */
  name: string;
  /** Taxonomy slug of the page about it, or null when the site has no page. */
  slug: string | null;
  /** What it is, one or two short sentences. */
  what: string;
  /** What sets it apart from the others here. */
  tell: string;
  sourceIds: string[];
}

export interface CallNow {
  /** The sign that means "do not wait". */
  sign: string;
  action: 'same-day' | 'emergency';
  sourceIds: string[];
}

export interface Hotspot {
  id: string;
  /** Plain label, at most four words. */
  label: string;
  zone: ZoneId;
  /** Views the spot can be seen and tapped from. */
  views: HotspotView[];
  anchor: { landmark?: string; at: Vec3; basis: string };
  /** Tap radius in L. */
  radius: number;
  /** Plain names of what lies under the spot. */
  structures: string[];
  /** First-person phrases a reader may recognise. */
  feels: string[];
  /** Problems this spot may point to, most common first. */
  mayBe: MayBe[];
  /** Treatment slugs the cited evidence supports for the problems above. */
  helps: string[];
  helpsSourceIds: string[];
  /** Diagnostic slugs the cited evidence supports here. */
  checks?: string[];
  checksSourceIds?: string[];
  callNow: CallNow;
  sources: HotspotSource[];
}

export const EDUCATIONAL_LINE = 'Educational, not a diagnosis.';
export const URGENT_LINE =
  'Severe pain, an open wound, signs of infection, or diabetes with a foot wound: call an office now. For an emergency, call 911.';
export const ILLUSTRATION_LINE = "Illustration: computer-generated anatomy, not a patient's scan.";

/** Taxonomy slugs in the 'wound' group. Hidden unless woundCareShown is true. */
export const WOUND_SLUGS = ['wound-care', 'diabetic-foot-ulcers', 'pressure-injuries', 'arterial-wounds', 'venous-ulcers'] as const;

const woundSet = new Set<string>(WOUND_SLUGS);

/** The slug to link, or null when it is a wound page and wound care is not shown. */
export function linkSlug(slug: string | null, woundCareShown: boolean): string | null {
  if (!slug) return null;
  return woundSet.has(slug) && !woundCareShown ? null : slug;
}

/** Slugs a renderer may link, with wound pages removed unless wound care is shown. */
export function shownSlugs(slugs: readonly string[], woundCareShown: boolean): string[] {
  return slugs.filter((s) => woundCareShown || !woundSet.has(s));
}

/* ---------- sources ---------- */

export const footSources: HotspotSource[] = [
  {
    id: 'aafp-heel-2018',
    title: 'Tu P. Heel Pain: Diagnosis and Management. Am Fam Physician. 2018;97(2):86-93',
    url: 'https://www.aafp.org/pubs/afp/issues/2018/0115/p86.html',
    pmid: '29365222',
    supports:
      'Plantar fasciitis signs and care (orthotics, ESWT, PRP); heel spurs often do not match pain; heel pad pain; calcaneal stress fracture; nerve entrapment and tarsal tunnel; Achilles care (heel lifts, orthotics, ESWT); retrocalcaneal bursitis and Haglund deformity.',
  },
  {
    id: 'aafp-heel-2025',
    title: 'Morancie NA et al. Heel Pain: Diagnosis and Management. Am Fam Physician. 2025;112(6):648-656',
    pmid: '41533410',
    supports: 'Retrocalcaneal bursitis is more common with a Haglund deformity and a thickened Achilles tendon.',
  },
  {
    id: 'moonot-2024',
    title: 'Current concept review of Achilles tendinopathy. J Clin Orthop Trauma. 2024',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10918259/',
    pmid: '38463138',
    doi: '10.1016/j.jcot.2024.102374',
    supports:
      'Mid-portion tendinopathy lies 2 to 6 cm above the insertion; insertional tenderness lies within 2 cm of it; pain on starting after rest; low-energy ESWT; heel raise.',
  },
  {
    id: 'cooper-jama-2023',
    title: 'Cooper MT. Common Painful Foot and Ankle Conditions: A Review. JAMA. 2023;330(23):2285-2294',
    pmid: '38112812',
    doi: '10.1001/jama.2023.23906',
    supports:
      'Morton neuroma signs and first care (orthotics, activity change); plantar fasciitis care (orthotics, then ESWT, steroid or PRP); mid-portion Achilles 2 to 6 cm above the insertion, eccentric exercise and ESWT.',
  },
  {
    id: 'orthoinfo-achilles-rupture',
    title: 'OrthoInfo (AAOS). Achilles Tendon Rupture (Tear)',
    url: 'https://www.orthoinfo.org/bodypart/foot-ankle/achilles-tendon-rupture-tear/',
    supports: 'A pop at injury, pain and swelling near the heel, trouble standing on the toes; most tears are in the middle of the tendon.',
  },
  {
    id: 'orthoinfo-achilles-tendinitis',
    title: 'OrthoInfo (AAOS). Achilles Tendinitis',
    url: 'https://www.orthoinfo.org/en/diseases--conditions/achilles-tendinitis/',
    supports:
      'Morning pain and stiffness; a bone spur can form in the insertional type and shows on X-ray; heel lifts; a sudden pop needs a doctor right away.',
  },
  {
    id: 'aafp-tendinopathies-2022',
    title: 'Deu RS et al. Tendinopathies of the Foot and Ankle. Am Fam Physician. 2022;105(5):479-486',
    url: 'https://www.aafp.org/pubs/afp/issues/2022/0500/p479.html',
    pmid: '35559641',
    supports:
      'Posterior tibial tendon: pain behind the inner ankle into the arch, swelling along the tendon, weak single-leg heel raise, too-many-toes sign, arch support; peroneal tendons: pain behind the outer ankle and at the cuboid, linked to sprains and a heel tilted in, orthotics.',
  },
  {
    id: 'aafp-ankle-sprain-2012',
    title: 'Tiemstra JD. Update on Acute Ankle Sprains. Am Fam Physician. 2012;85(12):1170-1176',
    url: 'https://www.aafp.org/pubs/afp/issues/2012/0615/p1170.html',
    pmid: '22962897',
    supports:
      'Ottawa rules: X-ray when the back edge or tip of either ankle bone, the navicular or the fifth metatarsal base is tender, or the person cannot take four steps.',
  },
  {
    id: 'aafp-ankle-sprain-2025',
    title: 'Wu V et al. Management of Acute Ankle Sprains: Common Questions and Answers. Am Fam Physician. 2025;112(6):609-617',
    pmid: '41533404',
    supports: 'Ankle sprain care with external support; when recovery is slow, consider a talar fracture or a peroneal tendon injury.',
  },
  {
    id: 'bachmann-2003',
    title: 'Bachmann LM et al. Accuracy of Ottawa ankle rules to exclude fractures of the ankle and mid-foot: systematic review. BMJ. 2003;326:417',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC149439/',
    pmid: '12595378',
    doi: '10.1136/bmj.326.7386.417',
    supports: 'The Ottawa ankle and foot rules rarely miss a fracture.',
  },
  {
    id: 'aafp-stress-fx-2011',
    title: 'Patel DS et al. Stress Fractures: Diagnosis, Treatment, and Prevention. Am Fam Physician. 2011;83(1):39-46',
    url: 'https://www.aafp.org/pubs/afp/issues/2011/0101/p39.html',
    pmid: '21888126',
    supports: 'Stress fractures: focal tenderness and pain with walking after more activity; the navicular and fifth metatarsal are high-risk sites.',
  },
  {
    id: 'orthoinfo-stress-fx',
    title: 'OrthoInfo (AAOS). Stress Fractures of the Foot and Ankle',
    url: 'https://www.orthoinfo.org/en/diseases--conditions/stress-fractures-of-the-foot-and-ankle/',
    supports: 'The second and third metatarsals are most prone; pain builds with activity and eases with rest; swelling on top of the foot.',
  },
  {
    id: 'mascio-2022',
    title: 'Mascio A et al. Lisfranc complex injuries management and treatment: current knowledge. Int J Physiol Pathophysiol Pharmacol. 2022;14(3):161-170',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9301181/',
    pmid: '35891929',
    supports: 'Midfoot swelling, pain on standing and a bruise on the sole; often mistaken for a midfoot sprain; quick diagnosis matters.',
  },
  {
    id: 'bowes-2016',
    title: 'Bowes J, Buckley R. Fifth metatarsal fractures and current treatment. World J Orthop. 2016;7(12):793-800',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5155254/',
    pmid: '28032031',
    doi: '10.5312/wjo.v7.i12.793',
    supports: 'Avulsion of the fifth metatarsal base from a rolled foot; breaks further along the bone are known for slow healing.',
  },
  {
    id: 'orthoinfo-bunions',
    title: 'OrthoInfo (AAOS). Bunions',
    url: 'https://www.orthoinfo.org/en/diseases--conditions/bunions/',
    supports: 'A bony bump on the inner side of the big toe joint, the toe leaning toward the second toe, shoe pain, redness, callus; inserts; surgery for a painful bunion after other care.',
  },
  {
    id: 'hawke-2008',
    title: 'Hawke F et al. Custom-made foot orthoses for the treatment of foot pain. Cochrane Database Syst Rev. 2008',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12620634/',
    pmid: '18646168',
    doi: '10.1002/14651858.CD006801.pub2',
    supports: 'Custom foot orthoses helped painful high-arched feet and painful bunions in trials; surgery helped bunions more.',
  },
  {
    id: 'aafp-gout-2020',
    title: 'Clebak KT et al. Gout: Rapid Evidence Review. Am Fam Physician. 2020;102(9):533-538',
    pmid: '33118789',
    supports: 'Gout causes swelling, pain or tenderness in a joint of the hands or feet.',
  },
  {
    id: 'ho-2017',
    title: 'Ho B, Baumhauer J. Hallux rigidus. EFORT Open Rev. 2017;2:13-20',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5444234/',
    pmid: '28607766',
    doi: '10.1302/2058-5241.2.160031',
    supports: 'Stiff, painful big toe joint, pain when the toe bends up, bone spurs on top you can feel; flexible shoes make it worse; stiff soles and orthoses.',
  },
  {
    id: 'york-2017',
    title: 'York PJ et al. Injuries to the great toe. Curr Rev Musculoskelet Med. 2017;10(1):104-112',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5344861/',
    pmid: '28124292',
    doi: '10.1007/s12178-017-9390-y',
    supports: 'Turf toe from the big toe forced back under load; sesamoiditis from running and jumping; orthoses with a recess; sesamoid fractures can look normal on X-ray for months.',
  },
  {
    id: 'klein-2013',
    title: 'Klein EE et al. Clinical examination of plantar plate abnormality: a diagnostic perspective. Foot Ankle Int. 2013;34(6):800-804',
    pmid: '23696184',
    doi: '10.1177/1071100712471825',
    supports: 'Plantar plate tears: pain and swelling at the second toe joint, a positive drawer test, and a toe that crosses over.',
  },
  {
    id: 'jastifer-2022',
    title: 'Jastifer JR. Plantar Plate Repair for Metatarsophalangeal Joint Instability of the Lesser Toes. Orthop Clin North Am. 2022;53(3):349-359',
    pmid: '35725043',
    doi: '10.1016/j.ocl.2022.02.002',
    supports: 'A loose lesser toe joint is a common cause of ball-of-foot pain, the second toe most of all.',
  },
  {
    id: 'linklater-2016',
    title: 'Linklater JM, Bird SJ. Imaging of Lesser Metatarsophalangeal Joint Plantar Plate Degeneration, Tear, and Repair. Semin Musculoskelet Radiol. 2016;20(2):192-204',
    pmid: '27336453',
    doi: '10.1055/s-0036-1581115',
    supports: 'Plantar plate tears are a common cause of forefoot pain, often at the second toe, and can be mistaken for a neuroma; ultrasound or MRI confirms.',
  },
  {
    id: 'gougoulias-2019',
    title: "Gougoulias N et al. Morton's interdigital neuroma: instructional review. EFORT Open Rev. 2019;4:14-24",
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6362341/',
    pmid: '30800476',
    doi: '10.1302/2058-5241.4.180025',
    supports:
      'Neuroma most common between the third and fourth metatarsal heads; pebble feeling, tingling or numb toes; worse in tight or high-heeled shoes; stress fracture pain sits further back; wide shoes first.',
  },
  {
    id: 'klontzas-2021',
    title: "Klontzas ME et al. Ultrasound-guided treatment of Morton's neuroma. J Ultrason. 2021;21(85):e134-e138",
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8264811/',
    pmid: '34258038',
    doi: '10.15557/JoU.2021.0022',
    supports: 'Burning or sharp pain in the ball of the foot; ultrasound helps find the neuroma; orthotics are part of first care.',
  },
  {
    id: 'orthoinfo-hammertoe',
    title: 'OrthoInfo (AAOS). Hammer Toe',
    url: 'https://www.orthoinfo.org/en/diseases--conditions/hammer-toe/',
    supports: 'A toe bent at the middle joint, a corn on top of the joint or at the tip, shoe pain; surgery when the toe is rigid.',
  },
  {
    id: 'shirzad-2011',
    title: 'Shirzad K et al. Lesser toe deformities. J Am Acad Orthop Surg. 2011;19(8):505-514',
    pmid: '21807918',
    doi: '10.5435/00124635-201108000-00006',
    supports: 'Hammer, claw, mallet and crossover toes; instability of the second toe joint.',
  },
  {
    id: 'nhs-corns',
    title: 'NHS. Corns and calluses',
    url: 'https://www.nhs.uk/conditions/corns-and-calluses/',
    supports: 'Hard, thick skin from pressure or rubbing; see a doctor with diabetes, poor circulation, or a corn that bleeds or leaks pus.',
  },
  {
    id: 'msd-warts',
    title: 'MSD Manual Professional. Warts',
    url: 'https://www.msdmanuals.com/professional/dermatologic-disorders/viral-skin-diseases/warts',
    supports: 'Plantar warts hurt when walking and show tiny black dots; corns do not.',
  },
  {
    id: 'aafp-tinea-2014',
    title: 'Ely JW et al. Diagnosis and management of tinea infections. Am Fam Physician. 2014;90(10):702-710',
    url: 'https://www.aafp.org/pubs/afp/issues/2014/1115/p702.html',
    pmid: '25403034',
    supports: "Athlete's foot between the toes: scaling, peeling, redness, soggy white skin; fungal nails: thick, brittle, discoloured, crumbly.",
  },
  {
    id: 'aafp-ingrown-2019',
    title: 'Mayeaux EJ et al. Ingrown Toenail Management. Am Fam Physician. 2019;100(3):158-164',
    url: 'https://www.aafp.org/pubs/afp/issues/2019/0801/p158.html',
    pmid: '31361106',
    supports: 'The big toe is the most common site; tight shoes and nail cutting play a part; partial nail removal prevents return better than other care.',
  },
  {
    id: 'aafp-paronychia-2017',
    title: 'Leggit JC. Acute and Chronic Paronychia. Am Fam Physician. 2017;96(1):44-51',
    pmid: '28671378',
    supports: 'Infection of the nail fold; a pocket of pus needs draining.',
  },
  {
    id: 'iwgdf-practical-2023',
    title: 'Schaper NC et al. Practical guidelines on the prevention and management of diabetes-related foot disease (IWGDF 2023 update). Diabetes Metab Res Rev. 2024;40(3):e3657',
    url: 'https://iwgdfguidelines.org/wp-content/uploads/2023/07/IWGDF-2023-01-Practical-Guidelines.pdf',
    pmid: '37243927',
    doi: '10.1002/dmrr.3657',
    supports:
      'Nerve damage takes away warning pain; high pressure leads to callus, then bleeding under it, then an ulcer; a red, hot, swollen foot in diabetes needs urgent care; check feet each day and report any blister, cut or sore; footwear and insoles.',
  },
  {
    id: 'iwgdf-prevention-2023',
    title: 'Bus SA et al. Guidelines on the prevention of foot ulcers in persons with diabetes (IWGDF 2023 update). Diabetes Metab Res Rev. 2024;40(3):e3651',
    pmid: '37302121',
    doi: '10.1002/dmrr.3651',
    supports: 'Treat pre-ulcer signs; footwear that lowers pressure under the foot helps prevent a sore from coming back.',
  },
  {
    id: 'nhs-cellulitis',
    title: 'NHS. Cellulitis',
    url: 'https://www.nhs.uk/conditions/cellulitis/',
    supports: 'Painful, hot, swollen skin needs an urgent appointment; emergency care with a high temperature, shivers, a fast heartbeat or breathing, dizziness or confusion.',
  },
  {
    id: 'nhs-dvt',
    title: 'NHS. Deep vein thrombosis (DVT)',
    url: 'https://www.nhs.uk/conditions/deep-vein-thrombosis-dvt/',
    supports: 'Throbbing pain and swelling in one calf; urgent care; emergency care with breathlessness or chest pain.',
  },
  {
    id: 'msd-ali',
    title: 'MSD Manual Professional. Acute Limb Ischemia',
    url: 'https://www.msdmanuals.com/professional/cardiovascular-disorders/peripheral-arterial-disorders/acute-limb-ischemia',
    supports: 'Sudden severe pain, pale or cold skin, numbness or weakness in a limb; best outcome with early diagnosis.',
  },
  // pressure patterns (src/data/pressure-patterns.ts)
  {
    id: 'zammit-2010',
    title: 'Zammit GV et al. Reliability of the TekScan MatScan system for the measurement of plantar forces and pressures during barefoot level walking in healthy adults. J Foot Ankle Res. 2010;3:11',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2902454/',
    pmid: '20565812',
    doi: '10.1186/1757-1146-3-11',
    supports: 'Peak pressure by foot region in 30 healthy adults walking barefoot (Table 5); the medial midfoot carries the least load.',
  },
  {
    id: 'mckay-2017',
    title: 'McKay MJ et al. Spatiotemporal and plantar pressure patterns of 1000 healthy individuals aged 3-101 years. Gait Posture. 2017;58:78-87',
    pmid: '28763713',
    supports: 'Adults show their highest pressures under the forefoot.',
  },
  {
    id: 'buldt-review-2018',
    title: 'Buldt AK et al. The relationship between foot posture and plantar pressure during walking in adults: a systematic review. Gait Posture. 2018;62:56-67',
    pmid: '29524798',
    doi: '10.1016/j.gaitpost.2018.02.026',
    supports: 'Flat feet: more pressure under the inner arch, central forefoot and big toe, less under the inner and outer forefoot. High arches: more under the heel and outer forefoot, less under the midfoot and big toe.',
  },
  {
    id: 'buldt-2018',
    title: 'Buldt AK et al. Foot posture is associated with plantar pressure during gait: a comparison of normal, planus and cavus feet. Gait Posture. 2018;62:235-240',
    pmid: '29573666',
    supports: 'Flat feet show lower peak pressure under the fourth and fifth toe joints than normal or high-arched feet.',
  },
  {
    id: 'burns-2005',
    title: 'Burns J et al. The effect of pes cavus on foot pain and plantar pressure. Clin Biomech. 2005;20(9):877-882',
    pmid: '15882916',
    supports: 'High-arched feet carry more pressure over time under the rearfoot and forefoot, and that load is linked to foot pain.',
  },
  {
    id: 'shang-2020',
    title: 'Shang J et al. Influences of high-heeled shoe parameters on gait cycle, center of pressure trajectory, and plantar pressure in young females during treadmill walking. J Orthop Surg (Hong Kong). 2020;28(2)',
    pmid: '32390534',
    doi: '10.1177/2309499020921978',
    supports: 'Higher heels raise pressure under the first metatarsal, the central forefoot and the big toe, and lower it under the midfoot and heel.',
  },
  {
    id: 'hong-2005',
    title: 'Hong WH et al. Influence of heel height and shoe insert on comfort perception and biomechanical performance of young female adults during walking. Foot Ankle Int. 2005;26(12):1042-1048',
    pmid: '16390637',
    doi: '10.1177/107110070502601208',
    supports: 'In high heels, load shifts from the heel and midfoot to the inner forefoot; a total contact insert lowered inner forefoot peak pressure.',
  },
  {
    id: 'ko-2009',
    title: 'Ko PH et al. Relationship between plantar pressure and soft tissue strain under metatarsal heads with different heel heights. Foot Ankle Int. 2009;30(11):1111-1116',
    pmid: '19912724',
    doi: '10.3113/FAI.2009.1111',
    supports: 'Raising the heel raises pressure under the first and second metatarsal heads; ball-of-foot pain often comes with high heels.',
  },
  {
    id: 'galica-2013',
    title: 'Galica AM et al. Hallux valgus and plantar pressure loading: the Framingham foot study. J Foot Ankle Res. 2013;6:42',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3819471/',
    pmid: '24138804',
    doi: '10.1186/1757-1146-6-42',
    supports: 'Feet with a bunion load the big toe less and the lesser toes more than feet with no foot problem.',
  },
  {
    id: 'fernando-2013',
    title: 'Fernando M et al. Biomechanical characteristics of peripheral diabetic neuropathy: a systematic review and meta-analysis of findings from the gait cycle, muscle activity and dynamic barefoot plantar pressure. Clin Biomech. 2013;28(8):831-845',
    pmid: '24035444',
    supports: 'People with diabetic nerve damage show higher plantar pressure under the rearfoot, midfoot and forefoot than people without it.',
  },
  {
    id: 'fernando-2014',
    title: 'Fernando ME et al. Plantar pressure in diabetic peripheral neuropathy patients with active foot ulceration, previous ulceration and no history of ulceration: a meta-analysis of observational studies. PLoS One. 2014;9(6):e99050',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4051689/',
    pmid: '24915443',
    supports: 'Plantar pressure is higher in people with diabetic nerve damage who have had a foot ulcer.',
  },
];

const sourceIndex = new Map(footSources.map((s) => [s.id, s]));

/** Every sourceId a record cites, in first-use order. */
export function citedIds(obj: unknown, out: string[] = []): string[] {
  if (Array.isArray(obj)) obj.forEach((v) => citedIds(v, out));
  else if (obj && typeof obj === 'object')
    for (const [k, v] of Object.entries(obj)) {
      if (/sourceIds$/i.test(k) && Array.isArray(v)) {
        for (const id of v) if (!out.includes(id)) out.push(id);
      } else {
        citedIds(v, out);
      }
    }
  return out;
}

/** The catalogue entries a record cites. Unknown ids are left out, and the validator reports them. */
export function sourcesFor(obj: unknown): HotspotSource[] {
  return citedIds(obj)
    .map((id) => sourceIndex.get(id))
    .filter((s): s is HotspotSource => !!s);
}

/* ---------- hotspots ---------- */

const diabetesRedFoot: CallNow = {
  sign: 'With diabetes, the foot turns red, hot or swollen, even with little or no pain.',
  action: 'same-day',
  sourceIds: ['iwgdf-practical-2023'],
};

const diabetesSore: CallNow = {
  sign: 'With diabetes, a blister, cut or sore shows on the foot, or the skin turns red, warm or swollen.',
  action: 'same-day',
  sourceIds: ['iwgdf-practical-2023'],
};

const achillesPop: CallNow = {
  sign: 'A sudden pop or snap at the back of the ankle, then you cannot stand on your toes.',
  action: 'same-day',
  sourceIds: ['orthoinfo-achilles-rupture', 'orthoinfo-achilles-tendinitis'],
};

const ottawa = (place: string): CallNow => ({
  sign: `After a twist or fall, ${place} is tender to touch, or you cannot take four steps.`,
  action: 'same-day',
  sourceIds: ['aafp-ankle-sprain-2012', 'bachmann-2003'],
});

type HotspotDef = Omit<Hotspot, 'sources'>;

const defs: HotspotDef[] = [
  {
    id: 'plantar-heel',
    label: 'Bottom of the heel',
    zone: 'heel',
    views: ['plantar', 'medial'],
    anchor: {
      landmark: 'medialCalcanealTubercle',
      at: [0.02, 0.004, 0.085],
      basis: 'Plantar fascia origin: the skin straight below the medial calcaneal tubercle, where Tu 2018 places the tenderness.',
    },
    radius: 0.035,
    structures: ['Plantar fascia (the thick band under the foot)', 'Heel bone', 'Heel fat pad', 'Small nerves of the heel'],
    feels: [
      'Sharp pain on my first steps in the morning',
      'Pain when I stand up after sitting',
      'A deep, bruised feeling in the middle of my heel',
      'Burning or tingling under my heel',
    ],
    mayBe: [
      {
        name: 'Plantar fasciitis',
        slug: 'plantar-fasciitis',
        what: 'The thick band under the foot can get sore where it joins the heel bone.',
        tell: 'Pain under the inner heel that is worst on the first steps after rest.',
        sourceIds: ['aafp-heel-2018', 'cooper-jama-2023'],
      },
      {
        name: 'Heel spur',
        slug: 'heel-spurs',
        what: 'A small hook of bone can grow on the heel bone. Many people with one feel no pain from it.',
        tell: 'It shows on an X-ray, but the spur does not match the pain in many people.',
        sourceIds: ['aafp-heel-2018'],
      },
      {
        name: 'Heel pad pain',
        slug: 'heel-pain',
        what: 'The fat cushion under the heel can get bruised or worn.',
        tell: 'A deep ache in the middle of the heel, worse barefoot or on hard floors.',
        sourceIds: ['aafp-heel-2018'],
      },
      {
        name: 'Heel stress fracture',
        slug: 'fractures',
        what: 'A small crack can form in the heel bone from repeated load.',
        tell: 'Pain that began after more walking or running, or a switch to a harder surface. Squeezing the sides of the heel hurts.',
        sourceIds: ['aafp-heel-2018'],
      },
      {
        name: 'Pinched nerve',
        slug: null,
        what: 'A nerve on the inner side of the heel can get squeezed.',
        tell: 'Burning, tingling or numbness, not only an ache.',
        sourceIds: ['aafp-heel-2018'],
      },
    ],
    helps: ['custom-orthotics', 'shockwave-therapy', 'prp-injections'],
    helpsSourceIds: ['aafp-heel-2018', 'cooper-jama-2023'],
    checks: ['digital-x-ray'],
    checksSourceIds: ['aafp-heel-2018'],
    callNow: diabetesRedFoot,
  },
  {
    id: 'achilles-insertion',
    label: 'Back of the heel',
    zone: 'achilles',
    views: ['posterior', 'lateral', 'medial'],
    anchor: {
      landmark: 'calcanealTuberosityMiddle',
      at: [-0.025, 0.14, 0.005],
      basis: 'Achilles insertion: the skin behind the middle facet of the heel bone, 4 mm (0.016 L) above the landmark, projected backward.',
    },
    radius: 0.03,
    structures: ['Achilles tendon where it joins the heel', 'Fluid sac behind the tendon (bursa)', 'Back of the heel bone'],
    feels: [
      'Pain at the back of my heel when I start to walk',
      'My shoe rubs a bump on the back of my heel',
      'Stiff and sore in the morning',
      'Red, swollen skin over the back of my heel',
    ],
    mayBe: [
      {
        name: 'Insertional Achilles tendinitis',
        slug: 'achilles-tendinitis',
        what: 'The tendon can get sore where it joins the heel bone, and a bone spur can form there.',
        tell: 'Tender within 2 cm of where the tendon meets the heel. Stiff in the morning.',
        sourceIds: ['moonot-2024', 'orthoinfo-achilles-tendinitis'],
      },
      {
        name: 'Retrocalcaneal bursitis',
        slug: null,
        what: 'A small fluid sac between the tendon and the heel bone can swell.',
        tell: 'Redness and swelling over the back of the heel, made worse by the back of a shoe.',
        sourceIds: ['aafp-heel-2018', 'aafp-heel-2025'],
      },
      {
        name: 'Haglund bump',
        slug: null,
        what: 'The upper back corner of the heel bone can stick out.',
        tell: 'A hard bump that the shoe presses on. The swollen fluid sac above is more common when this bump is there.',
        sourceIds: ['aafp-heel-2018', 'aafp-heel-2025'],
      },
    ],
    helps: ['shockwave-therapy', 'custom-orthotics'],
    helpsSourceIds: ['aafp-heel-2018', 'moonot-2024', 'orthoinfo-achilles-tendinitis'],
    checks: ['digital-x-ray'],
    checksSourceIds: ['orthoinfo-achilles-tendinitis'],
    callNow: achillesPop,
  },
  {
    id: 'achilles-midportion',
    label: 'Achilles tendon',
    zone: 'achilles',
    views: ['posterior', 'medial', 'lateral'],
    anchor: {
      landmark: 'calcanealTuberosityMiddle',
      at: [-0.025, 0.278, 0.038],
      basis: 'Skin over the tendon 40 mm (0.154 L) above the insertion, the middle of the 2 to 6 cm band in Moonot 2024 and Cooper 2023, projected backward.',
    },
    radius: 0.07,
    structures: ['Achilles tendon', 'Calf muscles above it'],
    feels: [
      'An ache in the back of my leg above the heel',
      'Stiff when I start to move after rest',
      'A thick, tender spot in the tendon',
      'Pain that builds as I stay active',
    ],
    mayBe: [
      {
        name: 'Achilles tendinitis',
        slug: 'achilles-tendinitis',
        what: 'The tendon can get sore and thick 2 to 6 cm above the heel.',
        tell: 'Pain and stiffness when starting after rest or in the morning.',
        sourceIds: ['moonot-2024', 'cooper-jama-2023', 'aafp-heel-2018'],
      },
      {
        name: 'Achilles tendon tear',
        slug: 'tendon-injuries',
        what: 'The tendon can tear, most often in its middle part.',
        tell: 'A pop at the moment of injury, then pain, swelling and trouble standing on the toes.',
        sourceIds: ['orthoinfo-achilles-rupture'],
      },
    ],
    helps: ['shockwave-therapy', 'custom-orthotics'],
    helpsSourceIds: ['cooper-jama-2023', 'moonot-2024', 'aafp-heel-2018'],
    callNow: achillesPop,
  },
  {
    id: 'medial-ankle',
    label: 'Inner ankle',
    zone: 'ankle',
    views: ['medial', 'posterior'],
    anchor: {
      landmark: 'tibiaRetromalleolarGroove',
      at: [0.112, 0.311, 0.204],
      basis: 'Skin behind the inner ankle bone, over the groove the tibialis posterior tendon runs in: nearest skin point to the landmark.',
    },
    radius: 0.035,
    structures: ['Tibialis posterior tendon', 'Tibial nerve in the tarsal tunnel', 'Inner ankle bone (tibia)'],
    feels: [
      'Pain behind my inner ankle bone',
      'Swelling along the inside of my ankle',
      'My arch feels like it is dropping',
      'Burning or tingling that runs into my sole',
    ],
    mayBe: [
      {
        name: 'Posterior tibial tendon problem',
        slug: 'tendon-injuries',
        what: 'The tendon that holds up the arch can get sore, stretched or torn.',
        tell: 'Swelling along the tendon, and a heel raise on that foot alone is hard or not possible.',
        sourceIds: ['aafp-tendinopathies-2022'],
      },
      {
        name: 'Tarsal tunnel syndrome',
        slug: null,
        what: 'A nerve can get squeezed in the tunnel behind the inner ankle bone.',
        tell: 'Burning, tingling, shooting pain or numbness that gets worse with standing.',
        sourceIds: ['aafp-heel-2018'],
      },
      {
        name: 'Inner ankle fracture',
        slug: 'fractures',
        what: 'The inner ankle bone can break in a twist or a fall.',
        tell: 'After an injury, the back edge or tip of the inner ankle bone is tender to touch.',
        sourceIds: ['aafp-ankle-sprain-2012', 'bachmann-2003'],
      },
    ],
    helps: ['custom-orthotics'],
    helpsSourceIds: ['aafp-tendinopathies-2022', 'aafp-heel-2018'],
    checks: ['digital-x-ray'],
    checksSourceIds: ['aafp-ankle-sprain-2012'],
    callNow: ottawa('the back edge or tip of the inner ankle bone'),
  },
  {
    id: 'inner-arch',
    label: 'Inner arch',
    zone: 'arch',
    views: ['medial', 'plantar'],
    anchor: {
      landmark: 'navicularTuberosity',
      at: [0.126, 0.153, 0.385],
      basis: 'Skin below and inside the navicular bump, where the tibialis posterior tendon attaches: projected down and inward from the landmark.',
    },
    radius: 0.04,
    structures: ['Tibialis posterior tendon', 'Navicular bone', 'Arch of the foot'],
    feels: [
      'An ache along the inside of my arch',
      'My arch looks lower than it used to',
      'A sore bump on the inner side of my foot',
      'Pain that builds with activity and eases with rest',
    ],
    mayBe: [
      {
        name: 'Flat foot from a weak tendon',
        slug: 'flat-feet-high-arches',
        what: 'When the tibialis posterior tendon weakens, the arch can sink and the heel can tip out.',
        tell: 'Seen from behind, more toes than usual show on the outer side of the foot.',
        sourceIds: ['aafp-tendinopathies-2022'],
      },
      {
        name: 'Posterior tibial tendinitis',
        slug: 'tendon-injuries',
        what: 'The tendon can get sore near where it joins the navicular bone.',
        tell: 'Swelling and tenderness along the tendon, just behind the navicular bump.',
        sourceIds: ['aafp-tendinopathies-2022'],
      },
      {
        name: 'Navicular stress fracture',
        slug: 'fractures',
        what: 'A small crack can form in the navicular bone from repeated load.',
        tell: 'One spot on the bone is tender, and pain comes with walking after a rise in activity.',
        sourceIds: ['aafp-stress-fx-2011', 'aafp-ankle-sprain-2012'],
      },
    ],
    helps: ['custom-orthotics'],
    helpsSourceIds: ['aafp-tendinopathies-2022'],
    checks: ['digital-x-ray'],
    checksSourceIds: ['aafp-ankle-sprain-2012'],
    callNow: ottawa('the navicular bump on the inner side of the foot'),
  },
  {
    id: 'outer-ankle',
    label: 'Outer ankle',
    zone: 'ankle',
    views: ['lateral'],
    anchor: {
      landmark: 'lateralMalleolusAnterior',
      at: [-0.14, 0.281, 0.255],
      basis: 'Skin in front of the outer ankle bone: projected outward and a little forward from the landmark.',
    },
    radius: 0.04,
    structures: ['Ligaments on the outer side of the ankle', 'Peroneal tendons', 'Outer ankle bone (fibula)'],
    feels: [
      'My ankle rolled and swelled up',
      'Bruising on the outer side of my ankle',
      'It hurts to put weight on it',
      'Pain behind the outer ankle bone',
    ],
    mayBe: [
      {
        name: 'Ankle sprain',
        slug: 'ankle-sprains',
        what: 'A twist can stretch or tear the ligaments on the outer side of the ankle.',
        tell: 'Swelling and bruising after a roll, while the bone itself is not tender.',
        sourceIds: ['aafp-ankle-sprain-2012', 'aafp-ankle-sprain-2025'],
      },
      {
        name: 'Ankle fracture',
        slug: 'fractures',
        what: 'A twist can break the lower end of the fibula.',
        tell: 'The back edge or tip of the outer ankle bone is tender, or four steps are not possible.',
        sourceIds: ['aafp-ankle-sprain-2012', 'bachmann-2003'],
      },
      {
        name: 'Peroneal tendon injury',
        slug: 'tendon-injuries',
        what: 'The two tendons behind the outer ankle bone can get sore or torn, often with or after a sprain.',
        tell: 'Pain behind the outer ankle bone. More common when the heel tilts in.',
        sourceIds: ['aafp-tendinopathies-2022', 'aafp-ankle-sprain-2025'],
      },
    ],
    helps: ['custom-orthotics'],
    helpsSourceIds: ['aafp-tendinopathies-2022'],
    checks: ['digital-x-ray'],
    checksSourceIds: ['aafp-ankle-sprain-2012', 'bachmann-2003'],
    callNow: ottawa('the back edge or tip of the outer ankle bone'),
  },
  {
    id: 'top-midfoot',
    label: 'Top of the foot',
    zone: 'top',
    views: ['dorsal'],
    anchor: {
      landmark: 'metatarsalBase2',
      at: [0.038, 0.254, 0.568],
      basis: 'Skin on top of the second metatarsal, a quarter of the way from its base to its head: over the Lisfranc joint and the shafts where stress fractures form. Projected straight up.',
    },
    radius: 0.06,
    structures: ['Second and third metatarsal bones', 'Lisfranc joint and ligament', 'Tendons that lift the toes'],
    feels: [
      'Pain on top of my foot that grows as I walk',
      'Swelling across the top of my foot',
      'A bruise on my sole after a twist',
      'Pain that eases when I rest',
    ],
    mayBe: [
      {
        name: 'Metatarsal stress fracture',
        slug: 'fractures',
        what: 'A small crack can form in a long foot bone from repeated load. The second and third are the most prone.',
        tell: 'Pain builds with activity and goes away with rest. One spot on the bone is tender.',
        sourceIds: ['orthoinfo-stress-fx', 'aafp-stress-fx-2011'],
      },
      {
        name: 'Lisfranc injury',
        slug: null,
        what: 'The joint where the long foot bones meet the midfoot can be sprained or broken.',
        tell: 'Midfoot swelling, pain when standing, and a bruise on the sole. It can be mistaken for a simple sprain.',
        sourceIds: ['mascio-2022'],
      },
    ],
    helps: [],
    helpsSourceIds: [],
    callNow: {
      sign: 'After a twist or fall, the midfoot swells and a bruise shows on the sole.',
      action: 'same-day',
      sourceIds: ['mascio-2022'],
    },
  },
  {
    id: 'fifth-met-base',
    label: 'Outer edge of foot',
    zone: 'top',
    views: ['lateral', 'plantar'],
    anchor: {
      landmark: 'fifthMetatarsalStyloid',
      at: [-0.164, 0.09, 0.436],
      basis: 'Skin over the bump at the base of the fifth metatarsal: nearest skin point to the landmark. No finder zone covers the outer edge, so it sits under "top".',
    },
    radius: 0.035,
    structures: ['Base of the fifth metatarsal', 'Peroneal tendons', 'Cuboid bone'],
    feels: [
      'A sore bump on the outer edge of my foot',
      'It hurt right after I rolled my foot',
      'It hurts to walk on it',
      'Swelling and bruising on the outer edge',
    ],
    mayBe: [
      {
        name: 'Fifth metatarsal fracture',
        slug: 'fractures',
        what: 'A rolled foot can pull a flake of bone off where a tendon attaches. Breaks a little further along the bone can take longer to heal.',
        tell: 'The bump on the outer edge of the foot is tender after a roll.',
        sourceIds: ['bowes-2016', 'aafp-ankle-sprain-2012'],
      },
      {
        name: 'Peroneal tendon problem',
        slug: 'tendon-injuries',
        what: 'The tendons that run along the outer edge of the foot can get sore.',
        tell: 'Pain over the tendon near the cuboid bone or behind the outer ankle bone.',
        sourceIds: ['aafp-tendinopathies-2022'],
      },
    ],
    helps: ['custom-orthotics'],
    helpsSourceIds: ['aafp-tendinopathies-2022'],
    checks: ['digital-x-ray'],
    checksSourceIds: ['aafp-ankle-sprain-2012'],
    callNow: ottawa('the bump on the outer edge of the foot'),
  },
  {
    id: 'bunion',
    label: 'Bump at big toe',
    zone: 'big-toe-joint',
    views: ['medial', 'dorsal'],
    anchor: {
      landmark: 'metatarsalHead1',
      at: [0.185, 0.088, 0.735],
      basis: 'Skin on the inner side of the first metatarsal head: projected straight inward.',
    },
    radius: 0.035,
    structures: ['First metatarsal head', 'Big toe joint capsule', 'Skin over the bump'],
    feels: [
      'A bony bump on the side of my big toe',
      'My big toe leans toward my second toe',
      'Shoes rub and the bump turns red',
      'Hard skin on the side of the joint',
    ],
    mayBe: [
      {
        name: 'Bunion',
        slug: 'bunions',
        what: 'The big toe joint can drift so the toe leans toward the second toe and a bump sticks out.',
        tell: 'A bony bump on the inner side of the joint that hurts in shoes.',
        sourceIds: ['orthoinfo-bunions'],
      },
      {
        name: 'Callus over the bump',
        slug: null,
        what: 'Skin thickens where the shoe presses on the bump.',
        tell: 'A patch of hard, thick skin over the joint.',
        sourceIds: ['orthoinfo-bunions', 'nhs-corns'],
      },
      {
        name: 'Gout',
        slug: null,
        what: 'Crystals can form in a joint and make it swell and hurt.',
        tell: 'Swelling, pain and tenderness in the joint itself.',
        sourceIds: ['aafp-gout-2020'],
      },
    ],
    helps: ['custom-orthotics', 'bunion-surgery'],
    helpsSourceIds: ['orthoinfo-bunions', 'hawke-2008'],
    callNow: {
      sign: 'With diabetes, the skin over the bump breaks, bleeds or leaks pus.',
      action: 'same-day',
      sourceIds: ['nhs-corns', 'iwgdf-practical-2023'],
    },
  },
  {
    id: 'big-toe-top',
    label: 'Top of big toe',
    zone: 'big-toe-joint',
    views: ['dorsal'], // Not on the inner view: there its dot crowds the bump dot below 24px target spacing.
    anchor: {
      landmark: 'joint.mtp1',
      at: [0.118, 0.138, 0.735],
      basis: 'Skin on top of the big toe joint, where bone spurs form in a stiff big toe: projected straight up.',
    },
    radius: 0.03,
    structures: ['Big toe joint', 'Joint cartilage', 'Bone spurs on top of the joint'],
    feels: [
      'My big toe will not bend up far',
      'Pain on top of the joint when my toe bends up',
      'A hard bump on top of the joint',
      'It hurts more in soft, bendy shoes',
    ],
    mayBe: [
      {
        name: 'Stiff big toe (hallux rigidus)',
        slug: 'stiff-big-toe-joint',
        what: 'Wear of the joint cartilage can make the big toe stiff, with bone spurs on top.',
        tell: 'Pain when the toe bends up as far as it goes, and a bump you can feel on top.',
        sourceIds: ['ho-2017'],
      },
      {
        name: 'Turf toe',
        slug: 'sports-injuries',
        what: 'Bending the big toe back too far under load can sprain the joint.',
        tell: 'Pain, swelling and bruising after the toe was forced back in sport.',
        sourceIds: ['york-2017'],
      },
      {
        name: 'Gout',
        slug: null,
        what: 'Crystals can form in a joint and make it swell and hurt.',
        tell: 'Swelling, pain and tenderness in the joint itself.',
        sourceIds: ['aafp-gout-2020'],
      },
    ],
    helps: ['custom-orthotics'],
    helpsSourceIds: ['ho-2017'],
    callNow: {
      sign: 'Red, hot, swollen skin that hurts, with a fever or shivers.',
      action: 'same-day',
      sourceIds: ['nhs-cellulitis'],
    },
  },
  {
    id: 'sesamoids',
    label: 'Under big toe joint',
    zone: 'big-toe-joint',
    views: ['plantar'],
    anchor: {
      landmark: 'sesamoidMedial',
      at: [0.135, 0.007, 0.726],
      basis: 'Skin under the inner sesamoid bone: projected straight down.',
    },
    radius: 0.03,
    structures: ['Two sesamoid bones', 'Tendon that bends the big toe', 'Fat pad under the joint'],
    feels: [
      'Pain under my big toe joint when I walk',
      'It hurts to stand on the ball of my foot',
      'Pain after running or jumping',
      'Swelling under the joint',
    ],
    mayBe: [
      {
        name: 'Sesamoiditis',
        slug: null,
        what: 'The two small bones under the big toe joint can get sore from repeated load.',
        tell: 'Pain under the big toe joint that came on with running or jumping.',
        sourceIds: ['york-2017'],
      },
      {
        name: 'Sesamoid fracture',
        slug: 'fractures',
        what: 'One of the two small bones can crack.',
        tell: 'X-rays can look normal for months after the crack.',
        sourceIds: ['york-2017'],
      },
      {
        name: 'Turf toe',
        slug: 'sports-injuries',
        what: 'Bending the big toe back too far under load can sprain the joint.',
        tell: 'Pain, swelling and bruising after the toe was forced back in sport.',
        sourceIds: ['york-2017'],
      },
    ],
    helps: ['custom-orthotics'],
    helpsSourceIds: ['york-2017'],
    callNow: diabetesSore,
  },
  {
    id: 'ball-2-3',
    label: 'Ball under second toe',
    zone: 'ball',
    views: ['plantar', 'dorsal'],
    anchor: {
      landmark: 'metatarsalHeadPlantar2',
      at: [0.045, 0.007, 0.743],
      basis: 'Skin under the second metatarsal head: projected straight down.',
    },
    radius: 0.03,
    structures: ['Second metatarsal head', 'Plantar plate (ligament under the toe joint)', 'Fat pad of the ball of the foot'],
    feels: [
      'Pain under the ball of my foot near the second toe',
      'Swelling at the base of my second toe',
      'My second toe is drifting or lifting',
      'Hard skin under the ball of my foot',
    ],
    mayBe: [
      {
        name: 'Loose second toe joint',
        slug: null,
        what: 'The joint at the base of the second toe can get loose. It is a common cause of ball-of-foot pain.',
        tell: 'Pain under the second toe joint when standing or walking.',
        sourceIds: ['jastifer-2022'],
      },
      {
        name: 'Plantar plate tear',
        slug: null,
        what: 'The strong ligament under the second toe joint can stretch or tear.',
        tell: 'Pain and swelling at the second toe joint, and the toe can drift over its neighbour.',
        sourceIds: ['klein-2013', 'linklater-2016'],
      },
      {
        name: 'Metatarsal stress fracture',
        slug: 'fractures',
        what: 'A small crack can form in the second or third metatarsal from repeated load.',
        tell: 'The sore spot sits further back along the bone, and pain eases with rest.',
        sourceIds: ['orthoinfo-stress-fx', 'gougoulias-2019'],
      },
      {
        name: 'Callus',
        slug: null,
        what: 'Skin thickens where pressure is high.',
        tell: 'A patch of hard, thick skin under the joint.',
        sourceIds: ['nhs-corns'],
      },
    ],
    helps: [],
    helpsSourceIds: [],
    checks: ['diagnostic-ultrasound'],
    checksSourceIds: ['linklater-2016'],
    callNow: diabetesSore,
  },
  {
    id: 'interspace-3-4',
    label: 'Ball near fourth toe',
    zone: 'ball',
    views: ['plantar', 'dorsal'],
    anchor: {
      landmark: 'metatarsalHeadPlantar3',
      at: [-0.047, 0.006, 0.72],
      basis: 'Skin under the gap between the third and fourth metatarsal heads (the midpoint of the two plantar landmarks), the most common neuroma site in Gougoulias 2019. Projected straight down.',
    },
    radius: 0.03,
    structures: ['Nerve between the third and fourth toes', 'Third and fourth metatarsal heads', 'Fluid sac between the bones'],
    feels: [
      'Like walking on a pebble',
      'Burning in the ball of my foot',
      'Tingling or numb third and fourth toes',
      'Better when I take my shoe off',
    ],
    mayBe: [
      {
        name: 'Morton neuroma',
        slug: 'mortons-neuroma',
        what: 'A nerve between the long foot bones can thicken and get pinched.',
        tell: 'A pebble feeling with burning or numbness into the toes. Tight, narrow or high-heeled shoes make it worse.',
        sourceIds: ['gougoulias-2019', 'cooper-jama-2023', 'klontzas-2021'],
      },
      {
        name: 'Plantar plate tear',
        slug: null,
        what: 'A ligament under a toe joint can tear and be mistaken for a neuroma.',
        tell: 'The pain sits under the toe joint, often the second, more than in the gap between bones.',
        sourceIds: ['linklater-2016', 'gougoulias-2019'],
      },
      {
        name: 'Metatarsal stress fracture',
        slug: 'fractures',
        what: 'A small crack can form in a long foot bone from repeated load.',
        tell: 'The sore spot sits further back along the bone.',
        sourceIds: ['gougoulias-2019', 'orthoinfo-stress-fx'],
      },
    ],
    helps: ['custom-orthotics'],
    helpsSourceIds: ['cooper-jama-2023', 'klontzas-2021'],
    checks: ['diagnostic-ultrasound'],
    checksSourceIds: ['klontzas-2021', 'linklater-2016'],
    callNow: diabetesSore,
  },
  {
    id: 'lesser-toes',
    label: 'Top of smaller toes',
    zone: 'toes',
    views: ['dorsal', 'lateral'], // Not on the inner view: there its dot crowds the toenail dot below 24px target spacing.
    anchor: {
      landmark: 'phalanxMiddle2.baseDorsal',
      at: [0.046, 0.066, 0.902],
      basis: 'Skin on top of the middle joint of the second toe, where a corn forms on a hammertoe: projected straight up.',
    },
    radius: 0.03,
    structures: ['Middle toe joints', 'Toe tendons', 'Skin over the toe knuckles'],
    feels: [
      'A toe that stays bent at the middle joint',
      'A corn on top of my toe',
      'Pain where my toe rubs my shoe',
      'My second toe crosses over my big toe',
    ],
    mayBe: [
      {
        name: 'Hammertoe',
        slug: 'hammertoes',
        what: 'A toe can bend at its middle joint and stay bent.',
        tell: 'A bent toe with a corn on top of the middle joint or at the tip.',
        sourceIds: ['orthoinfo-hammertoe', 'shirzad-2011'],
      },
      {
        name: 'Corn',
        slug: null,
        what: 'Hard, thick skin forms where a toe rubs or presses.',
        tell: 'A small, hard spot of skin that hurts when pressed.',
        sourceIds: ['nhs-corns'],
      },
      {
        name: 'Crossover toe',
        slug: 'hammertoes',
        what: 'The second toe can drift over the big toe when the ligament under its joint tears.',
        tell: 'The second toe crosses over or under its neighbour.',
        sourceIds: ['klein-2013', 'shirzad-2011'],
      },
    ],
    helps: ['hammertoe-surgery'],
    helpsSourceIds: ['orthoinfo-hammertoe'],
    callNow: {
      sign: 'With diabetes, a corn bleeds or leaks pus.',
      action: 'same-day',
      sourceIds: ['nhs-corns', 'iwgdf-practical-2023'],
    },
  },
  {
    id: 'toenails',
    label: 'Toenails',
    zone: 'toenails',
    views: ['dorsal', 'medial'],
    anchor: {
      landmark: 'phalanxDistal1.baseDorsal',
      at: [0.146, 0.081, 0.939],
      basis: 'Inner nail fold of the big toe: 45% of the way from the dorsal base to the tip of the distal phalanx, 4.7 mm (0.018 L) inward, projected up and inward to the skin.',
    },
    radius: 0.025,
    structures: ['Toenail', 'Nail folds (the skin at the nail edges)', 'Nail bed'],
    feels: [
      'The nail edge digs into my skin',
      'Red, swollen skin beside my nail',
      'Thick, yellow or crumbly nails',
      'Pus at the side of my nail',
    ],
    mayBe: [
      {
        name: 'Ingrown toenail',
        slug: 'ingrown-toenails',
        what: 'The nail edge can grow into the skin beside it. The big toe is the most common site.',
        tell: 'Pain along one nail edge, often linked to tight shoes or how the nail is cut.',
        sourceIds: ['aafp-ingrown-2019'],
      },
      {
        name: 'Fungal nail',
        slug: 'fungal-nails',
        what: 'A fungus can grow in the nail.',
        tell: 'Thick, brittle, discoloured nails with white, crumbly patches.',
        sourceIds: ['aafp-tinea-2014'],
      },
      {
        name: 'Nail fold infection',
        slug: 'skin-infections',
        what: 'The skin fold at the edge of the nail can get infected.',
        tell: 'Red, swollen, sore skin at the nail fold. A pocket of pus may need draining.',
        sourceIds: ['aafp-paronychia-2017'],
      },
    ],
    helps: ['ingrown-toenail-removal'],
    helpsSourceIds: ['aafp-ingrown-2019'],
    callNow: {
      sign: 'Pus or spreading redness at the nail, or, with diabetes, any sore beside the nail.',
      action: 'same-day',
      sourceIds: ['aafp-paronychia-2017', 'iwgdf-practical-2023'],
    },
  },
  {
    id: 'toe-webs',
    label: 'Between the toes',
    zone: 'skin',
    views: ['dorsal', 'plantar'],
    anchor: {
      landmark: 'phalanxProximal4.base',
      at: [-0.114, 0.058, 0.751],
      basis: 'Skin in the web between the fourth and fifth toes: midpoint of the two proximal phalanx bases, 5 mm (0.02 L) toward the toes, nearest skin point.',
    },
    radius: 0.025,
    structures: ['Skin between the toes', 'Toe web spaces'],
    feels: [
      'Itchy, peeling skin between my toes',
      'White, soggy skin in the web',
      'Red skin between my toes',
      'Skin that turns hot, swollen and sore',
    ],
    mayBe: [
      {
        name: "Athlete's foot",
        slug: 'athletes-foot',
        what: 'A fungus can grow in the warm, damp skin between the toes.',
        tell: 'Scaling, peeling and redness, with white, soggy skin in the web.',
        sourceIds: ['aafp-tinea-2014'],
      },
      {
        name: 'Skin infection',
        slug: 'skin-infections',
        what: 'Germs can infect the skin and the layer under it.',
        tell: 'Skin that is painful, hot and swollen.',
        sourceIds: ['nhs-cellulitis'],
      },
    ],
    helps: [],
    helpsSourceIds: [],
    callNow: {
      sign: 'Painful, hot, swollen skin, with a high temperature, shivers or confusion.',
      action: 'emergency',
      sourceIds: ['nhs-cellulitis'],
    },
  },
  {
    id: 'sole-skin',
    label: 'Skin on the sole',
    zone: 'skin',
    views: ['plantar'],
    anchor: {
      landmark: 'phalanxDistal1.basePlantar',
      at: [0.121, 0.012, 0.902],
      basis: 'Skin under the pad of the big toe: projected straight down.',
    },
    radius: 0.04,
    structures: ['Skin of the sole', 'Fat pads under the bones'],
    feels: [
      'A hard, thick patch of skin',
      'A rough spot with tiny black dots',
      'A blister or sore I did not feel',
      'Pain when I stand on one spot',
    ],
    mayBe: [
      {
        name: 'Callus',
        slug: null,
        what: 'Skin thickens where it takes the most pressure.',
        tell: 'Hard, thick skin with no black dots. With diabetes, a callus can come before a sore.',
        sourceIds: ['nhs-corns', 'iwgdf-practical-2023'],
      },
      {
        name: 'Plantar wart',
        slug: 'plantar-warts',
        what: 'A virus can cause a rough growth on the sole.',
        tell: 'Tiny black dots in a rough patch that hurts when you walk on it.',
        sourceIds: ['msd-warts'],
      },
      {
        name: 'Diabetic foot ulcer',
        slug: 'diabetic-foot-ulcers',
        what: 'With nerve damage from diabetes, a sore can form without pain.',
        tell: 'An open sore, or a callus with blood showing under it.',
        sourceIds: ['iwgdf-practical-2023'],
      },
    ],
    helps: ['diabetic-foot-care', 'custom-orthotics', 'wound-care'],
    helpsSourceIds: ['iwgdf-practical-2023', 'iwgdf-prevention-2023'],
    callNow: diabetesSore,
  },
];

export const hotspots: Hotspot[] = defs.map((h) => ({ ...h, sources: sourcesFor(h) }));

/**
 * Signs that mean emergency care, for the scan and pressure tools as a whole. Show beside
 * URGENT_LINE.
 */
export const urgentSigns: CallNow[] = [
  {
    sign: 'A foot or leg turns cold, pale and numb all at once, with severe pain.',
    action: 'emergency',
    sourceIds: ['msd-ali'],
  },
  {
    sign: 'Calf pain and swelling in one leg with breathlessness or chest pain.',
    action: 'emergency',
    sourceIds: ['nhs-dvt'],
  },
  {
    sign: 'Throbbing pain and swelling in one calf.',
    action: 'same-day',
    sourceIds: ['nhs-dvt'],
  },
  {
    sign: 'Red, hot, swollen skin with a high temperature, shivers, a fast heartbeat or confusion.',
    action: 'emergency',
    sourceIds: ['nhs-cellulitis'],
  },
];

export const urgentSources: HotspotSource[] = sourcesFor(urgentSigns);
