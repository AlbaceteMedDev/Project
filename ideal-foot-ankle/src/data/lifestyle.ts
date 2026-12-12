/**
 * Lifestyle picture set.
 *
 * Every picture here is an illustration made for this site. The people shown
 * are not patients, doctors or staff of the practice, and the places are not
 * its offices.
 *
 * Rules for anyone placing these pictures:
 *  - Never attach a name, a quote, a caption about an outcome, or the words
 *    "patient", "doctor" or "our office" to a pictured person or place.
 *  - Never pair two pictures as before and after.
 *  - Neighbouring tiles must differ in subject, scale and tone. Use `scale`
 *    and `tone` below to check a grid before shipping it.
 *  - `alt` describes what is in the frame and nothing else.
 *  - Files live in src/assets/lifestyle/<id>.jpg and go through the image
 *    pipeline; do not link them from public/.
 */

export type LifestyleScale = 'close' | 'mid' | 'wide';
export type LifestyleTone = 'warm' | 'cool' | 'neutral';
export type LifestyleAspect = '4:5' | '3:2' | '21:9';
export type LifestyleTheme =
  | 'sport'
  | 'work'
  | 'city'
  | 'home'
  | 'outdoors'
  | 'older-adults'
  | 'footwear';

export interface LifestylePicture {
  /** File name without extension, in src/assets/lifestyle/. */
  id: string;
  alt: string;
  aspect: LifestyleAspect;
  scale: LifestyleScale;
  tone: LifestyleTone;
  themes: LifestyleTheme[];
  /** Bare feet are visible. Keep these away from skin and nail condition pages. */
  barefoot: boolean;
  /** Source is at least 2,000px on the long edge and may fill a large slot. */
  large: boolean;
  /** Where the focal point sits, for object-position when the slot crops. */
  focus: string;
}

export const lifestyle: LifestylePicture[] = [
  {
    id: 'runner-lacing',
    alt: 'A runner sitting on stadium steps at dusk, tying the laces of a black running shoe.',
    aspect: '4:5',
    scale: 'close',
    tone: 'cool',
    themes: ['sport', 'footwear'],
    barefoot: false,
    large: true,
    focus: '50% 70%',
  },
  {
    id: 'crosswalk-commute',
    alt: 'Black leather shoes stepping across a painted crosswalk in low morning sun.',
    aspect: '4:5',
    scale: 'close',
    tone: 'neutral',
    themes: ['city', 'work'],
    barefoot: false,
    large: false,
    focus: '55% 60%',
  },
  {
    id: 'trail-hiker',
    alt: 'Worn leather hiking boots climbing a rocky forest trail between mossy stones.',
    aspect: '4:5',
    scale: 'close',
    tone: 'warm',
    themes: ['outdoors', 'footwear'],
    barefoot: false,
    large: false,
    focus: '60% 65%',
  },
  {
    id: 'dancer-studio',
    alt: 'A dancer in soft practice shoes mid-step on a worn wooden studio floor, lit from a tall window.',
    aspect: '4:5',
    scale: 'close',
    tone: 'neutral',
    themes: ['sport'],
    barefoot: false,
    large: false,
    focus: '50% 62%',
  },
  {
    id: 'first-steps-morning',
    alt: 'Bare feet stepping from the edge of a bed onto a wooden floor in soft morning light.',
    aspect: '3:2',
    scale: 'close',
    tone: 'warm',
    themes: ['home'],
    barefoot: true,
    large: false,
    focus: '50% 70%',
  },
  {
    id: 'park-walk-couple',
    alt: 'Two older adults walking side by side down a tree-lined park path in autumn light, seen from behind.',
    aspect: '3:2',
    scale: 'wide',
    tone: 'warm',
    themes: ['older-adults', 'outdoors'],
    barefoot: false,
    large: true,
    focus: '54% 58%',
  },
  {
    id: 'basketball-pivot',
    alt: 'A basketball player in white sneakers pivoting low on a polished indoor court.',
    aspect: '3:2',
    scale: 'mid',
    tone: 'warm',
    themes: ['sport'],
    barefoot: false,
    large: false,
    focus: '40% 60%',
  },
  {
    id: 'soccer-strike',
    alt: 'A soccer player striking a ball on a floodlit field at dusk.',
    aspect: '3:2',
    scale: 'mid',
    tone: 'cool',
    themes: ['sport'],
    barefoot: false,
    large: false,
    focus: '60% 60%',
  },
  {
    id: 'chef-on-shift',
    alt: 'A cook in an apron and black work shoes standing at a steel counter in a busy restaurant kitchen.',
    aspect: '3:2',
    scale: 'mid',
    tone: 'warm',
    themes: ['work'],
    barefoot: false,
    large: false,
    focus: '60% 70%',
  },
  {
    id: 'work-boots-site',
    alt: 'Dusty work boots walking across the plywood floor of a timber-framed building site at sunset.',
    aspect: '3:2',
    scale: 'close',
    tone: 'warm',
    themes: ['work', 'footwear'],
    barefoot: false,
    large: false,
    focus: '45% 70%',
  },
  {
    id: 'shoreline-walk',
    alt: 'Bare feet walking through shallow surf on a grey beach, footprints trailing behind.',
    aspect: '3:2',
    scale: 'mid',
    tone: 'cool',
    themes: ['outdoors'],
    barefoot: true,
    large: true,
    focus: '55% 70%',
  },
  {
    id: 'yoga-mat',
    alt: 'Bare feet standing hip-width apart on a dark exercise mat in a quiet room.',
    aspect: '3:2',
    scale: 'close',
    tone: 'neutral',
    themes: ['home', 'sport'],
    barefoot: true,
    large: false,
    focus: '50% 75%',
  },
  {
    id: 'subway-stairs',
    alt: 'A commuter in jeans and sneakers climbing tiled subway stairs toward daylight.',
    aspect: '3:2',
    scale: 'mid',
    tone: 'cool',
    themes: ['city'],
    barefoot: false,
    large: false,
    focus: '60% 55%',
  },
  {
    id: 'heels-off',
    alt: 'A person in office clothes sitting on a brownstone stoop at dusk, holding a pair of black flats, bare feet resting on the step.',
    aspect: '3:2',
    scale: 'mid',
    tone: 'warm',
    themes: ['city', 'work', 'footwear'],
    barefoot: true,
    large: false,
    focus: '50% 60%',
  },
  {
    id: 'dog-walk',
    alt: 'A person in sneakers walking a dog along a leafy neighbourhood sidewalk, seen from behind.',
    aspect: '3:2',
    scale: 'mid',
    tone: 'neutral',
    themes: ['city', 'outdoors'],
    barefoot: false,
    large: false,
    focus: '50% 60%',
  },
  {
    id: 'tennis-slide',
    alt: 'A tennis player in white shoes stretching toward a ball on a blue hard court.',
    aspect: '3:2',
    scale: 'mid',
    tone: 'cool',
    themes: ['sport'],
    barefoot: false,
    large: false,
    focus: '45% 65%',
  },
  {
    id: 'treadmill',
    alt: 'A runner in grey shoes mid-stride on a gym treadmill.',
    aspect: '3:2',
    scale: 'mid',
    tone: 'neutral',
    themes: ['sport'],
    barefoot: false,
    large: false,
    focus: '50% 65%',
  },
  {
    id: 'orthotics-still-life',
    alt: 'A pair of grey knit sneakers beside two shoe insoles on a plain grey surface.',
    aspect: '3:2',
    scale: 'close',
    tone: 'neutral',
    themes: ['footwear'],
    barefoot: false,
    large: false,
    focus: '50% 55%',
  },
  {
    id: 'shoe-fitting',
    alt: 'Hands pressing the toe of a black walking shoe to check the fit, shoe boxes on shelves behind.',
    aspect: '3:2',
    scale: 'close',
    tone: 'warm',
    themes: ['footwear'],
    barefoot: false,
    large: false,
    focus: '55% 65%',
  },
  {
    id: 'winter-boots',
    alt: 'Laced winter boots walking a snow-covered city sidewalk under street lamps at dusk.',
    aspect: '3:2',
    scale: 'mid',
    tone: 'cool',
    themes: ['city', 'footwear'],
    barefoot: false,
    large: false,
    focus: '58% 60%',
  },
  {
    id: 'gardener',
    alt: 'An older adult in green rubber boots kneeling in a vegetable garden, pressing soil around a seedling.',
    aspect: '3:2',
    scale: 'mid',
    tone: 'warm',
    themes: ['older-adults', 'outdoors', 'home'],
    barefoot: false,
    large: false,
    focus: '55% 60%',
  },
  {
    id: 'road-race',
    alt: 'A pack of runners on a closed city road at sunrise, seen from the waist down.',
    aspect: '3:2',
    scale: 'mid',
    tone: 'warm',
    themes: ['sport', 'city'],
    barefoot: false,
    large: true,
    focus: '50% 65%',
  },
  {
    id: 'avenue-crossing-wide',
    alt: 'A crowd crossing a wide city avenue at sunrise, long shadows stretching across the road.',
    aspect: '21:9',
    scale: 'wide',
    tone: 'warm',
    themes: ['city'],
    barefoot: false,
    large: true,
    focus: '60% 55%',
  },
  {
    id: 'promenade-dawn-wide',
    alt: 'One person walking a riverside promenade at dawn with a city skyline across the water.',
    aspect: '21:9',
    scale: 'wide',
    tone: 'cool',
    themes: ['city', 'outdoors'],
    barefoot: false,
    large: true,
    focus: '80% 55%',
  },
];

export const lifestyleById = new Map(lifestyle.map((p) => [p.id, p]));

export function getLifestyle(id: string): LifestylePicture {
  const picture = lifestyleById.get(id);
  if (!picture) throw new Error(`Unknown lifestyle picture: ${id}`);
  return picture;
}

/** Shown wherever these pictures appear in bulk (footer note, accessibility page). */
export const lifestyleDisclosure =
  'Lifestyle pictures on this site are illustrations. They do not show our patients, doctors, staff or offices.';
