/**
 * Foot zones used by the "Where does it hurt?" finder. `plantar: true` zones sit on the sole
 * (the pressure-map view). The rest are offered as extra choices because they are not on the sole.
 */
export const zones = [
  { id: 'toes', label: 'Toes', hint: 'Bent, stiff, numb or painful toes', plantar: true },
  { id: 'toenails', label: 'Toenails', hint: 'Ingrown, thick or discoloured nails', plantar: true },
  { id: 'big-toe-joint', label: 'Big-toe joint', hint: 'A bump, stiffness or pain at the base of the big toe', plantar: true },
  { id: 'ball', label: 'Ball of foot', hint: 'Burning, numbness or a pebble-in-the-shoe feeling', plantar: true },
  { id: 'arch', label: 'Arch', hint: 'Aching, tired or collapsing arches', plantar: true },
  { id: 'heel', label: 'Heel', hint: 'Pain under or behind the heel, often on first steps', plantar: true },
  { id: 'ankle', label: 'Ankle', hint: 'A twist, swelling, giving way or stiffness', plantar: false },
  { id: 'achilles', label: 'Achilles tendon', hint: 'Pain or tightness at the back of the ankle', plantar: false },
  { id: 'top', label: 'Top of foot', hint: 'Pain or swelling across the top of the foot', plantar: false },
  { id: 'skin', label: 'Skin', hint: 'Itching, peeling, a wart, a sore or a wound that is slow to heal', plantar: false },
] as const;

export type ZoneId = (typeof zones)[number]['id'];
export const zoneIds = zones.map((z) => z.id) as [ZoneId, ...ZoneId[]];
