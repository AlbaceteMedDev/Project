/**
 * Explainer diagrams: one per service page, each showing what happens inside the foot (conditions),
 * how a treatment works (treatments), or what a test shows (diagnostics).
 *
 * One design language for every diagram: the dark stage, ivory bones, the soft-tissue colours below,
 * an orange glow for the problem, azure for a treatment or instrument. Each page gets its own subject,
 * view and crop, so no two pages show the same picture.
 *
 * Colour roles (classes in src/styles/explain.css; scene art uses these classes only, never colours):
 *   x-skin      skin outline and the soft tissue inside it
 *   x-soft      fat pad, subcutaneous fat
 *   x-bone      bone; x-bone-far for a bone behind another one
 *   x-cart      joint cartilage (a stroke)
 *   x-fascia    plantar fascia
 *   x-tendon    tendon;  x-lig ligament;  x-muscle muscle
 *   x-nerve     nerve (a stroke);  x-artery, x-vein (strokes)
 *   x-nail      nail plate;  x-bed nail bed
 *   x-clot      a clotted capillary: a small near-black dot (plantar warts)
 *   x-fault     the problem: fills orange and glows
 *   x-tool      an instrument or treatment: azure
 *   x-wave      pressure, sound or light waves (a stroke)
 *   x-arrow     a force or movement (a stroke with an arrowhead)
 *   x-cut       a cut plane or the edge of a cut-away (dashed)
 *   x-frame     the corners of an image field (an X-ray picture): short solid brackets
 *   x-ground    the floor line
 * State classes: only-a, only-b (shown in one state); x-move (moves in state b by --tx, --ty, --rot
 * around transform-origin, which the scene sets in its style attribute).
 */
export type XState = 'a' | 'b';

export interface XLabel {
  text: string;
  /** The point on the structure the label names. */
  at: [number, number];
  /** Where the text sits. */
  to: [number, number];
  anchor?: 'start' | 'middle' | 'end';
  /** Shown only in this state. */
  state?: XState;
}

export interface XPoint {
  state: XState;
  /** Where the numbered marker sits on the diagram. */
  at: [number, number];
  text: string;
}

export interface XScene {
  slug: string;
  /** The eyebrow: what happens inside (condition), how it works (treatment), what it shows (test). */
  kind: 'inside' | 'how' | 'shows';
  /** viewBox of the full diagram: x, y, width, height. */
  view: [number, number, number, number];
  /** viewBox of the card crop (4:3 or wider): the part that tells the story. */
  tile: [number, number, number, number];
  /**
   * Turn the phone picture a quarter turn (degrees, positive clockwise), for a long, low subject seen from
   * above or below that would be too thin across a phone. Only where nothing in `viewName`, `alt` or the
   * points names a direction the turn would contradict.
   */
  compactTurn?: 90 | -90;
  /**
   * Pictures within the picture, such as a screen showing a scan: the box of its frame, and of the picture
   * inside the frame. A crop below the explainer holds the whole frame, stays inside the picture, or
   * leaves it out; it never cuts through the frame (teach.ts cutsPanel). `whole`: parts of the picture
   * (a hair, a gland) that a crop inside it holds whole or leaves out.
   */
  panels?: { frame: [number, number, number, number]; picture: [number, number, number, number]; whole?: [number, number, number, number][] }[];
  /** Where the viewer stands, in plain words: "Inner side of the right foot, skin see-through". */
  viewName: string;
  /** The two switch labels, e.g. Healthy / With plantar fasciitis. */
  states: Record<XState, string>;
  /** Text alternative for each state. */
  alt: Record<XState, string>;
  labels: XLabel[];
  points: XPoint[];
  /** SVG markup: groups and shapes using the classes above. No <svg>, no ids, no colours, no text. */
  art: string;
  /** Sources the diagram's facts rest on (short citations). */
  sources: string[];
}
