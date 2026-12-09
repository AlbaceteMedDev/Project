/**
 * Office display helpers shared by the footer, cards and location pages. Facts come from practice.ts.
 */
import { offices, type Office } from '../../data/practice';

export const CONFIRM_ADDRESS = 'Please confirm the address and suite when you call.';
export const HOURS_LINE = "Call for today's hours.";

/**
 * The line to print beside an office address when the address still needs confirmation by the practice
 * (the office's own note when it has one), or null when the address is settled.
 */
export function addressCaution(office: Office): string | null {
  if (office.status.address === 'listed') return null;
  return office.note ?? CONFIRM_ADDRESS;
}

/** Street line with the suite, for example "35-01 30th Avenue, Suite 400". */
export function streetLine(office: Office): string {
  return office.suite ? `${office.street}, ${office.suite}` : office.street;
}

/** City line, for example "Astoria, NY 11103". */
export function cityLine(office: Office): string {
  return `${office.city}, ${office.state} ${office.zip}`;
}

/** The office names as a phrase, for example "Astoria, Floral Park and Manhattan". */
export function officeNames(conjunction: 'and' | 'or' = 'and'): string {
  const names = offices.map((office) => office.name);
  if (names.length < 2) return names.join('');
  return `${names.slice(0, -1).join(', ')} ${conjunction} ${names[names.length - 1]}`;
}
