/* Tissue classes of the imaging phantom. Ids are stable: simulators key their tables on them.
 * Extend by appending; never renumber or rename.
 *
 * precedence: where structures overlap, the higher number wins
 * (metal > cortex > cancellous > cartilage > ligament/tendon > nerve/vessel > muscle > fat > skin).
 */

export const TISSUE_LIST = Object.freeze([
  // base tissues
  { id: 0, key: 'air', name: 'Air', group: 'base', precedence: 0 },
  { id: 1, key: 'skin', name: 'Skin (epidermis and dermis)', group: 'base', precedence: 10 },
  { id: 2, key: 'fat', name: 'Subcutaneous fat', group: 'base', precedence: 20 },
  { id: 3, key: 'fatPad', name: 'Plantar fat pad (septated)', group: 'base', precedence: 22 },
  { id: 4, key: 'muscle', name: 'Muscle', group: 'base', precedence: 40 },
  { id: 5, key: 'tendon', name: 'Tendon', group: 'base', precedence: 60 },
  { id: 6, key: 'ligament', name: 'Ligament', group: 'base', precedence: 60 },
  { id: 7, key: 'fascia', name: 'Plantar fascia', group: 'base', precedence: 58 },
  { id: 8, key: 'cortical', name: 'Cortical bone', group: 'base', precedence: 90 },
  { id: 9, key: 'cancellous', name: 'Cancellous bone and fatty marrow', group: 'base', precedence: 80 },
  { id: 10, key: 'marrow', name: 'Medullary canal (fatty marrow)', group: 'base', precedence: 79 },
  { id: 11, key: 'cartilage', name: 'Hyaline cartilage', group: 'base', precedence: 70 },
  { id: 12, key: 'jointFluid', name: 'Joint fluid (physiologic)', group: 'base', precedence: 65 },
  { id: 13, key: 'nerve', name: 'Nerve', group: 'base', precedence: 50 },
  { id: 14, key: 'vessel', name: 'Vessel (artery or vein)', group: 'base', precedence: 50 },
  { id: 15, key: 'nailPlate', name: 'Nail plate', group: 'base', precedence: 26 },
  { id: 16, key: 'nailBed', name: 'Nail bed', group: 'base', precedence: 25 },
  { id: 17, key: 'nailMatrix', name: 'Nail matrix', group: 'base', precedence: 25 },
  { id: 18, key: 'nailFold', name: 'Nail fold (eponychium and lateral folds)', group: 'base', precedence: 24 },
  // pathology and procedure tissues
  { id: 19, key: 'marrowEdema', name: 'Bone marrow edema', group: 'pathology', precedence: 81 },
  { id: 20, key: 'edema', name: 'Soft-tissue edema or fluid', group: 'pathology', precedence: 35 },
  { id: 21, key: 'tendinosis', name: 'Tendinosis (thickened tendon, intermediate signal)', group: 'pathology', precedence: 61 },
  { id: 22, key: 'neuroma', name: 'Neuroma (perineural fibrosis)', group: 'pathology', precedence: 51 },
  { id: 23, key: 'bursalFluid', name: 'Bursal fluid', group: 'pathology', precedence: 45 },
  { id: 24, key: 'osteophyte', name: 'Osteophyte (bone)', group: 'pathology', precedence: 89 },
  { id: 25, key: 'fractureLine', name: 'Fracture line', group: 'pathology', precedence: 92 },
  { id: 26, key: 'callusImmature', name: 'Fracture callus, immature', group: 'pathology', precedence: 72 },
  { id: 27, key: 'callusMature', name: 'Fracture callus, mature', group: 'pathology', precedence: 88 },
  { id: 28, key: 'metal', name: 'Metal (screw, wire, pin)', group: 'procedure', precedence: 100 },
  { id: 29, key: 'scar', name: 'Scar or granulation tissue', group: 'pathology', precedence: 36 },
  // soft-tissue classes split out for the anatomy inventory (spec 11.2); 'vessel' stays for legacy
  { id: 30, key: 'artery', name: 'Artery', group: 'base', precedence: 50 },
  { id: 31, key: 'vein', name: 'Vein', group: 'base', precedence: 50 },
  { id: 32, key: 'lymphatic', name: 'Lymphatic vessel', group: 'base', precedence: 49 },
  { id: 33, key: 'tendonSheath', name: 'Tendon sheath (thin synovial fluid layer)', group: 'base', precedence: 59 },
  { id: 34, key: 'retinaculum', name: 'Retinaculum', group: 'base', precedence: 58 },
  { id: 35, key: 'bursa', name: 'Bursa (physiologic, near-empty)', group: 'base', precedence: 45 },
  // wound tissues (spec 10)
  { id: 36, key: 'hyperkeratosis', name: 'Hyperkeratosis (plantar callosity, thickened epidermis)', group: 'wound', precedence: 12 },
  { id: 37, key: 'granulation', name: 'Wound bed: granulation tissue', group: 'wound', precedence: 37 },
  { id: 38, key: 'slough', name: 'Wound bed: slough (fibrin and fluid)', group: 'wound', precedence: 38 },
  { id: 39, key: 'eschar', name: 'Wound bed: eschar (dry necrotic tissue)', group: 'wound', precedence: 39 },
  { id: 40, key: 'macerated', name: 'Macerated skin', group: 'wound', precedence: 11 },
  { id: 41, key: 'newEpithelium', name: 'New epithelium (thin epidermis)', group: 'wound', precedence: 11 },
  { id: 42, key: 'pus', name: 'Pus or abscess (fluid collection)', group: 'wound', precedence: 46 },
  { id: 43, key: 'gas', name: 'Gas in soft tissue', group: 'wound', precedence: 47 },
  { id: 44, key: 'sinusTract', name: 'Sinus tract (fluid-filled)', group: 'wound', precedence: 46 },
  { id: 45, key: 'osteomyelitis', name: 'Osteomyelitis (marrow edema and cortical erosion)', group: 'wound', precedence: 82 },
  // soft-tissue layer (spec 3.1)
  { id: 46, key: 'septum', name: 'Fibrous septum (fat lobule septa)', group: 'base', precedence: 23 },
  { id: 47, key: 'plantarPlate', name: 'Plantar plate (fibrocartilage)', group: 'base', precedence: 61 },
]);

/** key -> numeric id, e.g. TISSUES.cortical === 8. */
export const TISSUES = Object.freeze(Object.fromEntries(TISSUE_LIST.map((t) => [t.key, t.id])));

/** id -> display name. */
export const TISSUE_NAMES = Object.freeze(TISSUE_LIST.map((t) => t.name));

/** id -> precedence. */
export const TISSUE_PRECEDENCE = Object.freeze(TISSUE_LIST.map((t) => t.precedence));
