/**
 * Storage keys owned by the patient pages (package D). The shared keys (office, zone, text size,
 * colour scheme) belong to lib/client/state.ts; this file holds only the ones these pages add.
 */

/** sessionStorage: a JSON array of the ids of ticked first-visit checklist items. Removed when empty. */
export const VISIT_CHECKLIST_KEY = 'ifa:visit-checklist';

/** document event: something cleared the checklist key; any checklist on the page drops its ticks. */
export const VISIT_CHECKLIST_CLEARED = 'ifa:visit-checklist-cleared';
