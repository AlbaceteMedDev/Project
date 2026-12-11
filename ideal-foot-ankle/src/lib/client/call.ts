/**
 * The call sheet (components/site/CallSheet.astro) lists the three office numbers. In markup, open it with
 * the CallControl component: a <button popovertarget="call-sheet"> where the Popover API exists, a link to
 * /locations/ where it does not. Use these helpers only when a script needs to open the sheet itself.
 */
export const CALL_SHEET_ID = 'call-sheet';

export function canOpenCallSheet(): boolean {
  return typeof HTMLElement !== 'undefined' && 'showPopover' in HTMLElement.prototype && !!document.getElementById(CALL_SHEET_ID);
}

/**
 * Opens the call sheet. Returns false when the browser cannot (no Popover API): the caller should then
 * send the visitor to /locations/ instead.
 *
 * Opened this way the sheet has no invoking control to sit under, so it is marked `data-unanchored` and
 * takes its fixed position (bottom sheet on narrow screens, top corner on wide ones) until it closes.
 */
export function openCallSheet(): boolean {
  const sheet = document.getElementById(CALL_SHEET_ID);
  if (!sheet || !canOpenCallSheet()) return false;
  try {
    if (sheet.matches(':popover-open')) return true;
    sheet.dataset.unanchored = '';
    const onToggle = (event: Event) => {
      if ((event as ToggleEvent).newState !== 'closed') return;
      delete sheet.dataset.unanchored;
      sheet.removeEventListener('toggle', onToggle);
    };
    sheet.addEventListener('toggle', onToggle);
    sheet.showPopover();
    return true;
  } catch {
    delete sheet.dataset.unanchored;
    return false;
  }
}

export function closeCallSheet(): void {
  const sheet = document.getElementById(CALL_SHEET_ID);
  try {
    if (sheet?.matches(':popover-open')) sheet.hidePopover();
  } catch {
    /* nothing to close */
  }
}
