/**
 * Effects: entrances, the pointer light, counters and the card-to-page title, for the whole site.
 * Loaded once, by Base.astro.
 *
 * Entrances
 *   An element with `data-fx` waits in its start state (motion.css) until it comes into the window, then
 *   takes `data-fx-seen` and settles. Each plays once. When the entrance is over the value becomes "done"
 *   and the element's own transitions apply again. `fx:seen` is dispatched on the element as it settles
 *   (`detail.past` is true when nothing played), for anything that plays with it.
 *   Inside a `data-fx-group`, the ones that come into the window together settle one step after another
 *   (`--fx-i`, their place in that batch), and neighbours on the same row settle together, so a row that
 *   runs off the side of a narrow screen is never left waiting.
 *
 * Nothing stays in a start state. An element takes `data-fx-seen="past"` and is simply there, with
 * nothing played, when:
 *   it is already above the window (the page opened at an anchor, or jumped past it)
 *   it has no box (inside a closed details or a hidden panel): it is at rest when that opens
 *   keyboard focus lands on it or inside it before it was seen
 *   the page comes back from the back/forward cache, or motion is turned off while the page is open
 * One that is pressed with the pointer before it was seen stays exactly where it was pressed until the
 * press is over, so the click lands on it, and makes its entrance then.
 * Elements at the very end of a page, which can never come a tenth of the way up the window, play when
 * the page reaches its end. After a jump, a resize, a panel opening or the page finishing loading,
 * everything still waiting is looked at again.
 *
 * Rest is the default. The start states only apply while scripting is on, motion is allowed and the
 * root is not marked `data-fx="off"`. The head of Base.astro marks it off if this script has not started
 * 4 seconds after the document was parsed, so a slow or failed script never leaves anything hidden.
 *
 * Pointer light
 *   An element with `data-fx-light` gets `--fx-x` and `--fx-y`, the pointer's place inside it in px, on
 *   devices with a fine pointer that can hover. motion.css draws the light.
 *
 * Counters
 *   `data-fx-count` on an element whose text is a whole number: it counts up to that number as it settles.
 *   The number in the markup is the real one; the count is only how it arrives.
 *
 * Card to page
 *   A link marked `data-vt-title`, or one that holds an element marked so, or one that sits in a
 *   `data-vt-card` that holds one: when it is followed, the marked element takes the page title's place
 *   in the page-to-page transition, so the card's title travels to the next page's h1. Without the
 *   browser events for it, the plain cross-fade stays.
 */

const root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)');

/** True while entrances may play: motion allowed, and the watchdog in the head has not given up. */
export const fxOn = (): boolean => !still.matches && root.dataset.fx !== 'off';

/** How long an entrance may take, with the longest stagger: after it, the element's own transitions are its own again. */
const ENTER_MS = 2000;

/** The root carries `data-fx` too (on or off): it is the switch, never an entrance. */
const WAITING = ':not(html)[data-fx]:not([data-fx-seen])';

/** The entrance is over: motion.css stops steering this element's transitions. */
const done = (el: HTMLElement): void => el.setAttribute('data-fx-seen', 'done');

function settle(el: HTMLElement, how: '' | 'past'): void {
  if (el.hasAttribute('data-fx-seen')) return;
  io?.unobserve(el);
  el.setAttribute('data-fx-seen', how);
  el.dispatchEvent(new CustomEvent('fx:seen', { detail: { past: how === 'past' } }));
  // "past" rests without a transition for one painted frame; a played entrance gets its full time.
  if (how === 'past') requestAnimationFrame(() => requestAnimationFrame(() => done(el)));
  else window.setTimeout(() => done(el), ENTER_MS);
}

/** What the pointer is pressing on right now: held still until the press is over (see guards). */
const held = new Set<HTMLElement>();
let pressing = false;

/**
 * Plays an element's entrance, and with it those of its group that sit beside or above it. The ones that
 * start together are numbered in page order, one step apart; one that arrives alone starts at once.
 * Anything being pressed is left out: it plays when the press is over.
 */
function play(el: HTMLElement): void {
  if (!fxOn()) return settle(el, 'past');
  if (held.has(el)) return;
  const group = el.closest('[data-fx-group]');
  if (!group) return settle(el, '');
  const edge = el.getBoundingClientRect().bottom;
  const together = [...group.querySelectorAll<HTMLElement>(WAITING)].filter((kin) => !held.has(kin) && (kin === el || kin.getBoundingClientRect().top < edge - 1));
  together.forEach((kin, i) => {
    kin.style.setProperty('--fx-i', String(i));
    settle(kin, '');
  });
}

/** False for an element with no box: inside a closed details, a hidden panel or anything else not rendered. */
const shown = (el: HTMLElement): boolean => (typeof el.checkVisibility === 'function' ? el.checkVisibility() : el.getClientRects().length > 0);

let io: IntersectionObserver | null = null;

function observer(): IntersectionObserver | null {
  if (io || !('IntersectionObserver' in window)) return io;
  io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        if (entry.isIntersecting) play(el);
        else if (entry.boundingClientRect.bottom <= 0 || !shown(el)) settle(el, 'past');
      }
    },
    // An entrance starts once the element's edge is a little way into the window, however tall it is.
    { rootMargin: '0px 0px -10% 0px', threshold: 0 },
  );
  return io;
}

/** Watch every `data-fx` element in a subtree. Call it again for markup added after the page loaded. */
export function fxWatch(scope: ParentNode = document): void {
  const all = [...scope.querySelectorAll<HTMLElement>(WAITING)];
  if (scope instanceof HTMLElement && scope.matches(WAITING)) all.push(scope);
  const watch = fxOn() ? observer() : null;
  for (const el of all) {
    if (watch) watch.observe(el);
    else settle(el, 'past');
  }
}

/** Everything still waiting goes to rest at once, with nothing played. */
function rest(): void {
  for (const el of document.querySelectorAll<HTMLElement>(WAITING)) settle(el, 'past');
}

/** Looks again at everything still waiting: the observer reports each one afresh, wherever it is now. */
function sweep(): void {
  if (!io) return;
  if (!fxOn()) return rest();
  for (const el of document.querySelectorAll<HTMLElement>(WAITING)) {
    io.unobserve(el);
    io.observe(el);
  }
}

function guards(): void {
  // Focus on or inside a waiting element, from the keyboard: it is at rest before the focus ring is
  // drawn. A press of the pointer is different. What is pressed must not move between the press and the
  // release, or the click would land on whatever came up under the pointer: it stays where it was
  // pressed and makes its entrance once the press is over.
  const quiet = { capture: true, passive: true } as const;
  const release = (): void => {
    window.setTimeout(() => {
      pressing = false;
      const waiting = [...held];
      held.clear();
      for (const el of waiting) if (!el.hasAttribute('data-fx-seen')) play(el);
    }, 0);
  };
  addEventListener(
    'pointerdown',
    (event) => {
      pressing = true;
      for (let el = event.target instanceof Element ? event.target.closest<HTMLElement>(WAITING) : null; el; el = el.parentElement?.closest<HTMLElement>(WAITING) ?? null) held.add(el);
    },
    quiet,
  );
  addEventListener('pointerup', release, quiet);
  addEventListener('pointercancel', release, quiet);
  addEventListener('keydown', () => void (pressing = false), quiet);
  document.addEventListener('focusin', (event) => {
    if (pressing) return;
    let el = event.target instanceof Element ? event.target.closest<HTMLElement>(WAITING) : null;
    while (el) {
      settle(el, 'past');
      el = el.parentElement?.closest<HTMLElement>(WAITING) ?? null;
    }
  });
  // A details or popover opened or closed, a jump to an anchor, the end of a scroll, the page finishing
  // loading: what was skipped over or uncovered is reported afresh.
  document.addEventListener('toggle', sweep, true);
  document.addEventListener('scrollend', sweep, { capture: true, passive: true });
  addEventListener('hashchange', sweep);
  if (document.readyState !== 'complete') addEventListener('load', sweep, { once: true });
  let resized = 0;
  addEventListener(
    'resize',
    () => {
      clearTimeout(resized);
      resized = window.setTimeout(sweep, 200);
    },
    { passive: true },
  );
  // Back from the back/forward cache: the page has been seen before, so nothing waits.
  addEventListener('pageshow', (event) => {
    if (event.persisted) rest();
  });
  // Motion turned off while the page is open: everything waiting goes to rest at once.
  still.addEventListener('change', () => {
    if (still.matches) rest();
  });
  // The end of the page: what is in the window now cannot come any further up it, so it plays here.
  if (!io) return;
  new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.intersectionRatio >= 0.995)) return;
      for (const el of document.querySelectorAll<HTMLElement>(WAITING)) {
        const box = el.getBoundingClientRect();
        if (box.bottom <= 0 || !shown(el)) settle(el, 'past');
        else if (box.top < innerHeight) play(el);
      }
    },
    // The root reaches far above the window, so the whole document is inside it only at the page's end.
    { rootMargin: '1000000px 0px 0px 0px', threshold: 0.995 },
  ).observe(root);
}

/* ---------------------------------------------------------------- counters */

function count(el: HTMLElement): void {
  const text = el.textContent ?? '';
  const to = Number(text.trim());
  if (!Number.isInteger(to) || to <= 0) return;
  // The box keeps the width of the final number, so nothing beside it moves while it counts.
  el.style.minInlineSize = `${el.getBoundingClientRect().width}px`;
  const start = performance.now();
  const ms = 900;
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / ms);
    if (t < 1 && fxOn()) {
      el.textContent = String(Math.round(to * (1 - Math.pow(1 - t, 3))));
      requestAnimationFrame(step);
    } else {
      el.textContent = text;
      el.style.minInlineSize = '';
    }
  };
  requestAnimationFrame(step);
}

/* ---------------------------------------------------------------- pointer light */

function light(): void {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let last: PointerEvent | null = null;
  let queued = false;
  const paint = () => {
    queued = false;
    const target = last?.target instanceof Element ? last.target.closest<HTMLElement>('[data-fx-light]') : null;
    if (!target || !last) return;
    const box = target.getBoundingClientRect();
    target.style.setProperty('--fx-x', `${Math.round(last.clientX - box.left)}px`);
    target.style.setProperty('--fx-y', `${Math.round(last.clientY - box.top)}px`);
  };
  document.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse' || still.matches) return;
      last = event;
      if (!queued) {
        queued = true;
        requestAnimationFrame(paint);
      }
    },
    { passive: true },
  );
}

/* ---------------------------------------------------------------- card to page */

/** The parts of the page-to-page events this file reads; not every TypeScript library names them yet. */
type Swap = Event & { viewTransition?: { finished: Promise<unknown> } | null; activation?: { entry?: { url?: string | null } | null } | null };
type Entries = { currentEntry?: { getState(): unknown } | null; updateCurrentEntry?(options: { state: unknown }): void };

function carry(): void {
  let link: HTMLAnchorElement | null = null;
  let at = 0;
  /** Elements whose transition name this script has set, to hand back if the page is shown again. */
  let named: HTMLElement[] = [];
  const hand = () => {
    for (const el of named) {
      el.style.removeProperty('view-transition-name');
      el.removeAttribute('data-vt-carried');
    }
    named = [];
  };
  const inWindow = (el: Element): boolean => {
    const box = el.getBoundingClientRect();
    return box.width > 0 && box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth;
  };
  /** The title of the link just followed, if this navigation is that link's and the title is on screen. */
  const followed = (swap: Swap): HTMLElement | null => {
    if (!link?.isConnected) return null;
    const to = swap.activation?.entry?.url;
    if (to ? new URL(to).pathname !== new URL(link.href).pathname : performance.now() - at > 3000) return null;
    const title = link.matches('[data-vt-title]') ? link : (link.querySelector<HTMLElement>('[data-vt-title]') ?? link.closest('[data-vt-card]')?.querySelector<HTMLElement>('[data-vt-title]'));
    return title && inWindow(title) ? title : null;
  };
  document.addEventListener(
    'click',
    (event) => {
      link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
      at = performance.now();
    },
    true,
  );
  // Leaving for another page of the site: if the link just followed shows a title, that title stands
  // in for this page's h1 in the transition. The size of the title that leaves is left on this page's
  // history entry, where the next page's head script reads it (Base.astro).
  addEventListener('pageswap', (event) => {
    const swap = event as Swap;
    hand();
    if (!swap.viewTransition) return;
    const h1 = document.querySelector<HTMLElement>('main h1');
    const title = followed(swap);
    if (title) {
      if (h1) {
        h1.style.setProperty('view-transition-name', 'none');
        named.push(h1);
      }
      title.style.setProperty('view-transition-name', 'page-title');
      title.setAttribute('data-vt-carried', '');
      named.push(title);
    }
    const leaving = title ?? h1;
    const entries = (window as unknown as { navigation?: Entries }).navigation;
    if (!leaving || !entries?.updateCurrentEntry) return;
    try {
      const state = entries.currentEntry?.getState();
      entries.updateCurrentEntry({ state: { ...(state && typeof state === 'object' ? state : {}), title: parseFloat(getComputedStyle(leaving).fontSize) } });
    } catch {
      // Without it the title travels at its own size.
    }
  });
  // Shown again from the back/forward cache: the title travels back to its card if the card is still
  // in the window, and then the names go back to where the stylesheet puts them.
  addEventListener('pagereveal', (event) => {
    const swap = event as Swap;
    const title = named[named.length - 1];
    if (swap.viewTransition && title?.isConnected && inWindow(title)) swap.viewTransition.finished.then(hand, hand);
    else hand();
  });
}

/* ---------------------------------------------------------------- start */

try {
  if (!root.dataset.fx) root.dataset.fx = 'on';
  document.addEventListener(
    'fx:seen',
    (event) => {
      const el = event.target;
      if (el instanceof HTMLElement && el.hasAttribute('data-fx-count') && !(event as CustomEvent).detail?.past && fxOn()) count(el);
    },
    true,
  );
  fxWatch();
  guards();
  light();
  carry();
} catch {
  // Anything unexpected here: the page is shown at rest.
  root.dataset.fx = 'off';
}
