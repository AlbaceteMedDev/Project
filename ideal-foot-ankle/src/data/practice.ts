/**
 * Single source of truth for every fact about the practice.
 *
 * PROVENANCE. The live site (idealpodiatry.com) blocks automated access, so none of this was read
 * from the site itself. Each value came from public search-engine listings of the practice's own
 * pages, or from third-party directories. `status` records how far each value can be trusted:
 *
 *   'listed'      the practice's own pages state it, per search listings
 *   'conflicting' sources disagree; the value shown is the best-supported one
 *   'unknown'     no reliable source; the site shows a safe fallback instead of a guess
 *
 * Nothing marked 'conflicting' or 'unknown' should go live before someone at the practice
 * confirms it. `npm run facts` prints the open items.
 */

export type FactStatus = 'listed' | 'conflicting' | 'unknown';

export interface Office {
  id: 'astoria' | 'floral-park' | 'manhattan';
  name: string;
  /** Borough / county line shown under the office name. */
  region: string;
  street: string;
  suite: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  /** Approximate coordinates, used only to rank offices by distance. Not survey-grade. */
  lat: number;
  lng: number;
  /** null until the practice confirms hours. The UI then says "Call for today's hours". */
  hours: null | Record<'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun', [string, string] | null>;
  note?: string;
  status: { address: FactStatus; phone: FactStatus; hours: FactStatus };
  openItems: string[];
}

/** State of an offer in `practice.offers`. See the comment there. */
export type OfferState = 'planned' | 'yes';

export const practice = {
  name: 'Ideal Foot & Ankle Group',
  shortName: 'Ideal Foot & Ankle',
  alsoKnownAs: ['Ideal Podiatry', 'Ideal Foot Care'],
  specialty: 'Podiatry',
  descriptor: 'Foot and ankle medicine and surgery',
  url: 'https://idealpodiatry.com',

  /**
   * External systems. All null because the real URLs are not known. While null, the site falls
   * back to phone calls. Set each one to the practice's real system before launch.
   *
   * IMPORTANT: appointment requests contain health information. Do not point `bookingEndpoint`
   * at a generic form service. It must be a HIPAA-eligible service under a signed BAA.
   */
  bookingUrl: null as string | null,
  bookingEndpoint: null as string | null,
  payUrl: null as string | null,
  patientPortalUrl: null as string | null,
  privacyPolicyUrl: null as string | null,
  reviewsUrl: null as string | null,

  /**
   * Services the practice is considering and has not confirmed. One key per offer. A journey names
   * the key in `requiresOffer`; woundCare covers the pages in group 'wound' and the wound journeys.
   *   'planned': not confirmed. The pages and journeys it covers render in preview builds only.
   *   'yes':     confirmed by the practice. They render in every build. Approve every clinical sign-off
   *              first: scripts/validate-content.mjs fails while an offer is 'yes' and one of its pages
   *              or journeys has a signoff.status other than 'approved'.
   * There is deliberately no 'no' value. The page gate in src/lib/services.ts (woundCareShown) is
   * `preview === true || woundCare === 'yes'`, so preview builds would still show the pages. If the
   * practice decides against wound care, remove the wound pages and journeys instead. offerShown()
   * below is the one rule for anything that renders gated content; switch woundCareShown to it before
   * adding another value (scripts/validate-content.mjs fails until then).
   *
   * A journey with requiresOffer lists only the offer's own service pages (group 'wound' for
   * woundCare), so it never appears on a live page outside that group. scripts/validate-content.mjs
   * enforces this. Whatever loads journeys must also drop a journey when offerShown(requiresOffer) is
   * false.
   */
  offers: {
    woundCare: 'planned' as OfferState,
  },

  /** Keep true until the practice has signed off on the content. Emits noindex on every page. */
  preview: true,
} as const;

/** A key of `practice.offers`, as a journey names it in `requiresOffer`. */
export type Offer = keyof typeof practice.offers;

/**
 * Whether the pages and journeys an offer covers may render in this build: in every build once the
 * practice has confirmed the offer ('yes'), in preview builds only while it is 'planned'.
 */
export function offerShown(offer: Offer): boolean {
  const state: OfferState = practice.offers[offer];
  return state === 'yes' || (state === 'planned' && practice.preview === true);
}

export const offices: Office[] = [
  {
    id: 'astoria',
    name: 'Astoria',
    region: 'Queens',
    street: '35-01 30th Avenue',
    suite: 'Suite 400',
    city: 'Astoria',
    state: 'NY',
    zip: '11103',
    phone: '718-626-3338',
    lat: 40.7652,
    lng: -73.9189,
    hours: null,
    status: { address: 'conflicting', phone: 'listed', hours: 'unknown' },
    openItems: [
      'Address: practice pages list 35-01 30th Avenue, Suite 400 (11103). Several directories still list 31-16 30th Avenue, Suite 203 (11102). Confirm which is current.',
      'Phone: 718-626-3338 is the most widely listed number. Older pages show 718-545-3338.',
      'Hours: sources conflict. Not shown.',
    ],
  },
  {
    id: 'floral-park',
    name: 'Floral Park',
    region: 'Long Island',
    street: '250-62 Jericho Turnpike',
    suite: '',
    city: 'Floral Park',
    state: 'NY',
    zip: '11001',
    phone: '516-492-3668',
    lat: 40.7281,
    lng: -73.7146,
    hours: null,
    status: { address: 'listed', phone: 'listed', hours: 'unknown' },
    openItems: [
      'Phone: 516-492-3668 is the most widely listed number. One area page shows 917-809-8252.',
      'Hours: no reliable source. Not shown.',
    ],
  },
  {
    id: 'manhattan',
    name: 'Manhattan',
    region: 'East Side',
    street: '425 Madison Avenue',
    suite: 'Suite 500',
    city: 'New York',
    state: 'NY',
    zip: '10017',
    phone: '646-535-3668',
    lat: 40.7566,
    lng: -73.9765,
    hours: null,
    note: 'The practice lists this address both as an East Side office and as its corporate office.',
    status: { address: 'listed', phone: 'listed', hours: 'unknown' },
    openItems: [
      'Confirm that patients are seen at 425 Madison Avenue (it is also listed as a corporate office).',
      'A design preview the owner shared lists only two offices (Astoria at 31-16 30th Avenue, Suite 203, and Floral Park). Confirm whether Manhattan is still an office.',
      'Hours: no reliable source. Not shown.',
    ],
  },
];

/**
 * Names and degree only. Bios, board status, training and photos were not readable and must come
 * from the practice. Do not add credentials here without a source.
 *
 * Open item: a design preview the owner shared lists three doctors (Albert Samandarov, "Mathew"
 * Yagudayev, Jacqueline E. Babayev) and not David Mandil. Confirm the current doctors and the
 * spelling Matvey or Mathew before launch.
 */
export const doctors = [
  { id: 'samandarov', name: 'Albert Samandarov', degree: 'DPM' },
  { id: 'yagudayev', name: 'Matvey Yagudayev', degree: 'DPM' },
  { id: 'babayev', name: 'Jacqueline E. Babayev', degree: 'DPM' },
  { id: 'mandil', name: 'David Mandil', degree: 'DPM' },
] as const;

export const doctorOpenItems = [
  'Bios, training, board certification, photos and languages for each doctor: not migrated. Supply from the practice.',
  'Spelling: search listings show both "Matvey" and "Mathew" Yagudayev. Confirm.',
  'Which doctor sees patients at which office: unknown.',
];

/** Plans named on the practice's insurance page, per search listings. Always shown with "confirm with the office". */
export const insurancePlans = [
  'Aetna',
  'Blue Cross Blue Shield',
  'Cigna',
  'Coventry',
  'Health/HIP',
  'Fidelis',
  'GHI',
  'Healthfirst',
  'Healthplus/Amerigroup (BCBS)',
  'Magnacare',
  'Medicare',
  'Metroplus',
  'Multiplan',
  'Oxford',
  'United HealthCare',
  'Workers Compensation',
  'No Fault',
  '1199',
] as const;

export const insuranceOpenItems = [
  'Plan list is from the practice insurance page as indexed by search. Older area pages also name Medicaid, EmblemHealth and Elderplan. Confirm the current list.',
];

/** Neighbourhoods the current site has a page for. Coordinates are approximate centre points. */
export const areas = [
  { id: 'glen-oaks', name: 'Glen Oaks', region: 'Queens', lat: 40.7471, lng: -73.7118 },
  { id: 'jackson-heights', name: 'Jackson Heights', region: 'Queens', lat: 40.7557, lng: -73.8831 },
  { id: 'woodside', name: 'Woodside', region: 'Queens', lat: 40.7454, lng: -73.903 },
  { id: 'valley-stream', name: 'Valley Stream', region: 'Nassau County', lat: 40.6643, lng: -73.7085 },
  { id: 'bellerose', name: 'Bellerose', region: 'Queens / Nassau', lat: 40.7243, lng: -73.7154 },
] as const;

/** tel: href for a display number such as 718-626-3338. */
export function telHref(phone: string): string {
  return `tel:+1${phone.replace(/\D/g, '')}`;
}

export function officeAddressLine(o: Office): string {
  return `${o.street}${o.suite ? `, ${o.suite}` : ''}, ${o.city}, ${o.state} ${o.zip}`;
}

/** Directions deep link. Opens the visitor's own maps app; no map tiles are loaded on our pages. */
export function directionsHref(o: Office): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(officeAddressLine(o))}`;
}

/** Great-circle distance in miles. */
export function milesBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 3958.8;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function nearestOffice(point: { lat: number; lng: number }): { office: Office; miles: number } {
  return offices
    .map((office) => ({ office, miles: milesBetween(point, office) }))
    .sort((x, y) => x.miles - y.miles)[0]!;
}
