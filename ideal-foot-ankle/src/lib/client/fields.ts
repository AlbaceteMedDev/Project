/**
 * Field errors for assistive technology. Import once (ui/Field.astro does); it needs no call.
 *
 * A control inside a `.field` wrapper is "showing its error" when it matches :user-invalid (the visitor
 * has interacted and the value is invalid) or when the wrapper carries data-invalid (set by a script,
 * for example after a failed submit). CSS shows the error text in both cases. This module keeps the
 * accessibility tree in step, at the same moment:
 *
 *   showing the error    aria-invalid="true", and the id in data-error is added to aria-describedby
 *   not showing it       aria-invalid removed, and the error id taken out of aria-describedby
 *
 * The hint id stays in aria-describedby throughout. A script that sets or clears data-invalid on a
 * `.field` wrapper does not need to call anything: the change is observed.
 */
const CONTROLS = 'input, select, textarea';

function isControl(node: unknown): node is HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement {
  return node instanceof HTMLInputElement || node instanceof HTMLSelectElement || node instanceof HTMLTextAreaElement;
}

function userInvalid(control: Element): boolean {
  try {
    return control.matches(':user-invalid');
  } catch {
    return false; // the selector is unknown to this browser: only data-invalid counts
  }
}

/** Bring one control's aria-invalid and aria-describedby in step with what is on screen. */
export function syncField(control: Element): void {
  if (!isControl(control)) return;
  const field = control.closest('.field');
  if (!field) return;
  const invalid = userInvalid(control) || field.hasAttribute('data-invalid');
  if (invalid) control.setAttribute('aria-invalid', 'true');
  else control.removeAttribute('aria-invalid');

  const errorId = control.dataset.error;
  if (!errorId) return;
  const ids = (control.getAttribute('aria-describedby') ?? '').split(/\s+/).filter((id) => id && id !== errorId);
  if (invalid) ids.push(errorId);
  if (ids.length) control.setAttribute('aria-describedby', ids.join(' '));
  else control.removeAttribute('aria-describedby');
}

function onEvent(event: Event): void {
  const control = event.target;
  if (!isControl(control)) return;
  syncField(control);
  // :user-invalid can settle just after the event that caused it (blur commits the value).
  requestAnimationFrame(() => syncField(control));
}

if (typeof document !== 'undefined' && !document.documentElement.dataset.fieldsWatched) {
  document.documentElement.dataset.fieldsWatched = '';
  for (const type of ['input', 'change', 'blur', 'focus', 'invalid']) document.addEventListener(type, onEvent, true);
  document.addEventListener('reset', (event) => {
    const form = event.target;
    if (form instanceof HTMLFormElement) requestAnimationFrame(() => form.querySelectorAll(CONTROLS).forEach(syncField));
  });
  new MutationObserver((records) => {
    for (const record of records) {
      if (record.target instanceof Element) record.target.querySelectorAll(CONTROLS).forEach(syncField);
    }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-invalid'], subtree: true });
  // Fields rendered already invalid (data-invalid in the markup).
  document.querySelectorAll('.field[data-invalid]').forEach((field) => field.querySelectorAll(CONTROLS).forEach(syncField));
}
