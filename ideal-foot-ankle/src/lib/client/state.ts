/**
 * Shared client state. Import it; do not read or write these storage keys anywhere else.
 *
 *   Remembered office   localStorage['ifa:office']   an Office['id']          getOffice() / setOffice(id)
 *   Last chosen zone    sessionStorage['ifa:zone']   a ZoneId                 getZone() / setZone(id | null)
 *   Text size           localStorage['ifa:text']     'default' | 'large' | 'larger'
 *   Colour scheme       localStorage['ifa:scheme']   'auto' | 'light' | 'dark'
 *
 * Text size and scheme are mirrored to html[data-text] and html[data-scheme]. The inline script in
 * layouts/Base.astro applies them before first paint; setTextSize() and setScheme() keep them in step.
 *
 * Events on `document`:
 *   'ifa:office'   detail: { office }   after setOffice(), and when another tab changes it
 *   'ifa:zone'     detail: { zone }     after setZone()
 *
 * Every storage call is wrapped in try/catch: private browsing and blocked storage must not break a page.
 * When a value cannot be stored it is held in memory until the page unloads, so the getters, the
 * setters and anything that reads them (the preference buttons) stay in step with what is on screen.
 */
import { offices, type Office } from '../../data/practice';
import { zoneIds, type ZoneId } from '../../data/zones';

export type OfficeId = Office['id'];
export type TextSize = 'default' | 'large' | 'larger';
export type Scheme = 'auto' | 'light' | 'dark';

export const STORAGE_KEYS = {
  office: 'ifa:office',
  zone: 'ifa:zone',
  text: 'ifa:text',
  scheme: 'ifa:scheme',
} as const;

export interface OfficeEventDetail {
  office: OfficeId | null;
}

export interface ZoneEventDetail {
  zone: ZoneId | null;
}

declare global {
  interface DocumentEventMap {
    'ifa:office': CustomEvent<OfficeEventDetail>;
    'ifa:zone': CustomEvent<ZoneEventDetail>;
  }
}

const TEXT_SIZES: readonly TextSize[] = ['default', 'large', 'larger'];
const SCHEMES: readonly Scheme[] = ['auto', 'light', 'dark'];

function store(kind: 'local' | 'session'): Storage | null {
  try {
    return kind === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

/*
 * Values that could not be stored (storage blocked or full) are kept here for the life of the page,
 * so a getter always returns what the last setter was given and one preference never resets another.
 */
const memory = new Map<string, string | null>();

function read(kind: 'local' | 'session', key: string): string | null {
  const held = `${kind}:${key}`;
  if (memory.has(held)) return memory.get(held) ?? null;
  try {
    return store(kind)?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function write(kind: 'local' | 'session', key: string, value: string | null): void {
  const held = `${kind}:${key}`;
  try {
    const s = store(kind);
    if (!s) throw new Error('storage unavailable');
    if (value === null) s.removeItem(key);
    else s.setItem(key, value);
    memory.delete(held);
  } catch {
    memory.set(held, value); // the choice lasts for this page only
  }
}

export function isOfficeId(value: unknown): value is OfficeId {
  return typeof value === 'string' && offices.some((o) => o.id === value);
}

export function isZoneId(value: unknown): value is ZoneId {
  return typeof value === 'string' && (zoneIds as readonly string[]).includes(value);
}

/** The office the visitor chose to remember, or null. */
export function getOffice(): OfficeId | null {
  const value = read('local', STORAGE_KEYS.office);
  return isOfficeId(value) ? value : null;
}

/** Remember an office (null forgets it) and announce it with an 'ifa:office' event. */
export function setOffice(id: OfficeId | null): void {
  const office = isOfficeId(id) ? id : null;
  write('local', STORAGE_KEYS.office, office);
  document.dispatchEvent(new CustomEvent<OfficeEventDetail>('ifa:office', { detail: { office } }));
}

/** The remembered office record, or null. */
export function getOfficeRecord(): Office | null {
  const id = getOffice();
  return offices.find((o) => o.id === id) ?? null;
}

/** The zone last chosen in the finder during this browsing session, or null. */
export function getZone(): ZoneId | null {
  const value = read('session', STORAGE_KEYS.zone);
  return isZoneId(value) ? value : null;
}

/** Store the chosen zone for this session (null clears it) and announce it with an 'ifa:zone' event. */
export function setZone(id: ZoneId | null): void {
  const zone = isZoneId(id) ? id : null;
  write('session', STORAGE_KEYS.zone, zone);
  document.dispatchEvent(new CustomEvent<ZoneEventDetail>('ifa:zone', { detail: { zone } }));
}

export function getTextSize(): TextSize {
  const value = read('local', STORAGE_KEYS.text);
  return TEXT_SIZES.includes(value as TextSize) ? (value as TextSize) : 'default';
}

export function setTextSize(size: TextSize): void {
  const value = TEXT_SIZES.includes(size) ? size : 'default';
  write('local', STORAGE_KEYS.text, value === 'default' ? null : value);
  applyPreferences({ text: value });
}

export function getScheme(): Scheme {
  const value = read('local', STORAGE_KEYS.scheme);
  return SCHEMES.includes(value as Scheme) ? (value as Scheme) : 'auto';
}

export function setScheme(scheme: Scheme): void {
  const value = SCHEMES.includes(scheme) ? scheme : 'auto';
  write('local', STORAGE_KEYS.scheme, value === 'auto' ? null : value);
  applyPreferences({ scheme: value });
}

/** Mirror the stored (or given) preferences to <html>. Safe to call at any time. */
export function applyPreferences(next: { text?: TextSize; scheme?: Scheme } = {}): void {
  const root = document.documentElement;
  const text = next.text ?? getTextSize();
  const scheme = next.scheme ?? getScheme();
  if (text === 'default') delete root.dataset.text;
  else root.dataset.text = text;
  if (scheme === 'auto') delete root.dataset.scheme;
  else root.dataset.scheme = scheme;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) meta.content = scheme === 'auto' ? 'light dark' : scheme;
}

// Keep tabs in step: a change in another tab is applied here and announced with the same events.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    // Another tab stored a value, so storage works again: stop preferring the in-memory copy.
    if (event.key) for (const kind of ['local', 'session']) memory.delete(`${kind}:${event.key}`);
    if (event.key === STORAGE_KEYS.text || event.key === STORAGE_KEYS.scheme) applyPreferences();
    if (event.key === STORAGE_KEYS.office) {
      document.dispatchEvent(new CustomEvent<OfficeEventDetail>('ifa:office', { detail: { office: getOffice() } }));
    }
  });
}
