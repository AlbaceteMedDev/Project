/**
 * "Make this my office": the remembered office, shown and changed anywhere on a page.
 *
 * Markup hooks (rendered by OfficeCard, OfficeFinder and the office pages):
 *   button[data-pick="<officeId>"]       toggles the remembered office; its .pick__label is rewritten
 *   [data-mine-for="<officeId>"]          shown (hidden = false) while that office is remembered
 *   [data-mine-name]                      text set to the remembered office's name
 *   [data-mine-any]                       shown while any office is remembered
 *   [data-mine-none]                      shown while none is
 *
 * The choice lives in localStorage['ifa:office'] through src/lib/client/state.ts, and only an office id
 * is kept: never a location. Import this module from a component <script>; it registers itself once.
 */
import { getOffice, setOffice, isOfficeId } from '../../lib/client/state';
import { offices } from '../../data/practice';

const nameOf = (id: string | null) => offices.find((o) => o.id === id)?.name ?? '';

let status: HTMLElement | null = null;

/** One polite live region for the whole page, present from load so later changes are announced. */
function ensureStatus(): HTMLElement {
  if (status?.isConnected) return status;
  status = document.createElement('p');
  status.className = 'visually-hidden';
  status.setAttribute('role', 'status');
  status.dataset.mineStatus = '';
  document.body.append(status);
  return status;
}

function announce(text: string): void {
  const region = ensureStatus();
  region.textContent = '';
  // A new text node after the clear makes screen readers read the message even when it repeats.
  requestAnimationFrame(() => {
    region.textContent = text;
  });
}

export function syncMine(): void {
  const mine = getOffice();
  for (const el of document.querySelectorAll<HTMLElement>('[data-mine-for]')) el.hidden = el.dataset.mineFor !== mine;
  for (const el of document.querySelectorAll<HTMLElement>('[data-mine-any]')) el.hidden = !mine;
  for (const el of document.querySelectorAll<HTMLElement>('[data-mine-none]')) el.hidden = Boolean(mine);
  for (const el of document.querySelectorAll<HTMLElement>('[data-mine-name]')) el.textContent = nameOf(mine);
  for (const button of document.querySelectorAll<HTMLButtonElement>('button[data-pick]')) {
    const chosen = button.dataset.pick === mine;
    const label = button.querySelector('.pick__label');
    if (label) label.textContent = chosen ? 'Forget this office' : 'Make this my office';
    button.classList.toggle('is-mine', chosen);
  }
  for (const card of document.querySelectorAll<HTMLElement>('[data-office-card]')) {
    card.classList.toggle('is-mine', card.dataset.officeCard === mine);
  }
}

function init(): void {
  ensureStatus();
  syncMine();
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest<HTMLButtonElement>('button[data-pick]');
    if (!button) return;
    const id = button.dataset.pick;
    if (!isOfficeId(id)) return;
    if (getOffice() === id) {
      setOffice(null);
      announce(`${nameOf(id)} is no longer saved as your office.`);
    } else {
      // Marks the control that was just used, so its tick can draw itself once (PickButton.astro).
      for (const other of document.querySelectorAll('[data-pick-now]')) other.removeAttribute('data-pick-now');
      button.setAttribute('data-pick-now', '');
      setOffice(id);
      announce(`${nameOf(id)} is saved as your office on this device.`);
    }
  });
  // Changes from another control on this page, or from another tab.
  document.addEventListener('ifa:office', () => syncMine());
}

declare global {
  interface Window {
    __ifaMine?: boolean;
  }
}

if (typeof window !== 'undefined' && !window.__ifaMine) {
  window.__ifaMine = true;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
}
