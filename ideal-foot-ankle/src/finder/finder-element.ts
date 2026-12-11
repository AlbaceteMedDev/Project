/**
 * <ifa-finder>: the behaviour of "Where does it hurt?" (src/components/finder/Finder.astro).
 *
 * The markup already holds every result and a link to each, so the finder works without this script.
 * The script:
 *   - turns the zone links into toggle buttons in one labelled group (arrow keys move between them,
 *     Escape or pressing the chosen zone again clears the choice);
 *   - shows one result at a time: beside the foot on wide screens, directly under its zone otherwise;
 *   - switches between the four views, and to a zone's own view when it is chosen from the list;
 *   - keeps the address (#zone-<id>) and the session's zone (setZone) in step with the choice;
 *   - announces the choice and the number of results in a polite status line;
 *   - near the viewport, loads the live foot (live-foot.ts), which turns between the views. Without
 *     WebGL, or when motion is not welcome, the views simply change;
 *   - when the reader chooses a place, and motion is welcome, marks its result so it rises into place
 *     and, beside the foot, draws one thin line from the place to the result (styles in Finder.astro).
 */
import { zones, type ZoneId } from '../data/zones';
import { getOffice, getZone, isZoneId, setZone } from '../lib/client/state';
import { zoneHome, finderViewIds, type FinderView } from './views';
import type { LiveFoot } from './live-foot';

const WIDE = '(min-width: 75rem)';
const labelOf = new Map<ZoneId, string>(zones.map((z) => [z.id, z.label]));
const isView = (value: unknown): value is FinderView => finderViewIds.includes(value as FinderView);

class IfaFinder extends HTMLElement {
  private section!: HTMLElement;
  private frame!: HTMLElement;
  private buttons: HTMLButtonElement[] = [];
  private viewButtons: HTMLButtonElement[] = [];
  private results = new Map<ZoneId, HTMLElement>();
  private items = new Map<ZoneId, HTMLElement>();
  private resultsBox!: HTMLElement;
  private empty: HTMLElement | null = null;
  private status: HTMLElement | null = null;
  private zone: ZoneId | null = null;
  private view: FinderView = 'sole';
  private wide = matchMedia(WIDE);
  private reduce = matchMedia('(prefers-reduced-motion: reduce)');
  private live: LiveFoot | null = null;
  private liveLoading = false;
  private onScreen = true;
  private turnToken = 0;
  private io: IntersectionObserver | null = null;
  private leader: HTMLElement | null = null;

  connectedCallback(): void {
    if (this.dataset.ready) return;
    this.dataset.ready = '';
    this.section = (this.closest('[data-finder]') as HTMLElement | null) ?? this;
    this.frame = this.querySelector('[data-frame]') as HTMLElement;
    this.resultsBox = this.querySelector('[data-results]') as HTMLElement;
    this.empty = this.querySelector('[data-empty]');
    this.status = this.querySelector('[data-status]');

    // the zone links become toggle buttons
    for (const link of this.querySelectorAll<HTMLAnchorElement>('[data-zone-link]')) {
      const id = link.dataset.zoneLink;
      if (!isZoneId(id)) continue;
      const button = document.createElement('button');
      // keep the link's attributes (class, and the attribute the component's scoped styles match on)
      for (const attr of link.attributes) {
        if (attr.name !== 'href' && attr.name !== 'data-zone-link') button.setAttribute(attr.name, attr.value);
      }
      button.type = 'button';
      button.dataset.zone = id;
      button.setAttribute('aria-pressed', 'false');
      button.append(...link.childNodes);
      link.replaceWith(button);
      this.buttons.push(button);
      const item = button.closest('[data-item]');
      if (item instanceof HTMLElement) this.items.set(id, item);
    }
    for (const section of this.querySelectorAll<HTMLElement>('[data-result]')) {
      const id = section.dataset.result;
      if (!isZoneId(id)) continue;
      section.hidden = true;
      this.results.set(id, section);
      // the rise plays once for a choice: moved or shown again, the result is simply there
      section.addEventListener('animationend', (event) => {
        if (event.target === section) section.removeAttribute('data-enter');
      });
    }
    this.leader = this.querySelector('[data-leader]');
    this.leader?.addEventListener('animationend', () => this.leader?.removeAttribute('data-on'));
    this.viewButtons = [...this.querySelectorAll<HTMLButtonElement>('[data-views] button[data-view]')];
    this.section.classList.add('is-enhanced');

    this.bindList();
    this.bindFoot();
    for (const b of this.viewButtons) {
      b.addEventListener('click', () => {
        const v = b.dataset.view;
        if (isView(v)) void this.setView(v);
      });
    }
    this.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.zone) {
        const was = this.zone;
        this.select(null, 'list');
        this.buttonFor(was)?.focus();
        event.preventDefault();
      }
    });
    this.wide.addEventListener('change', () => this.place());
    window.addEventListener('hashchange', () => this.fromHash('hash'));
    document.addEventListener('ifa:zone', (event) => {
      const next = (event as CustomEvent<{ zone: ZoneId | null }>).detail?.zone ?? null;
      if (next !== this.zone) this.select(next, 'state', { store: false, announce: false });
    });

    // start: the address wins, then the zone kept for this session
    if (!this.fromHash('load')) {
      const kept = getZone();
      if (kept) this.select(kept, 'state', { store: false, announce: false, hash: false });
      else this.place();
    }
    this.watchViewport();
  }

  disconnectedCallback(): void {
    this.io?.disconnect();
  }

  /* ---------- choosing ---------- */

  private fromHash(from: 'hash' | 'load'): boolean {
    const match = /^#zone-([a-z-]+)$/.exec(location.hash);
    const id = match?.[1];
    if (!isZoneId(id)) return false;
    if (id !== this.zone) this.select(id, from === 'load' ? 'state' : 'list', { announce: from !== 'load', hash: false });
    return true;
  }

  private select(
    zone: ZoneId | null,
    from: 'list' | 'foot' | 'state',
    { store = true, announce = true, hash = true }: { store?: boolean; announce?: boolean; hash?: boolean } = {},
  ): void {
    const previous = this.zone;
    this.zone = zone;
    // a choice the reader just made, with motion welcome: its result arrives, anything else is simply shown
    const watched = from !== 'state' && !this.reduce.matches && document.documentElement.dataset.fx !== 'off';
    for (const b of this.buttons) b.setAttribute('aria-pressed', String(b.dataset.zone === zone));
    for (const [id, section] of this.results) {
      section.hidden = id !== zone;
      section.toggleAttribute('data-enter', watched && id === zone);
    }
    if (this.empty) this.empty.hidden = zone !== null;
    this.place();
    this.leader?.removeAttribute('data-on');

    this.paintShapes();
    this.live?.setZone(zone);
    let turned: Promise<void> | null = null;
    if (zone && from !== 'foot' && zoneHome[zone] !== this.view) turned = this.setView(zoneHome[zone]);
    else this.syncPrint();
    // once the foot shows the place, the line runs from it to the result
    if (zone && watched) void (turned ?? Promise.resolve()).then(() => this.lead(zone));
    // on a narrow screen a tap on the foot opens the result under its zone, below the picture
    if (zone && from === 'foot' && !this.wide.matches) {
      this.items.get(zone)?.scrollIntoView({ block: 'start', behavior: this.reduce.matches ? 'auto' : 'smooth' });
    }

    if (store) setZone(zone);
    if (hash) {
      const url = zone ? `#zone-${zone}` : location.pathname + location.search;
      history.replaceState(history.state, '', url);
    }
    if (zone) this.updateRequest(zone);
    if (announce) {
      const section = zone ? this.results.get(zone) : null;
      this.say(zone && section ? `${labelOf.get(zone)}: ${section.dataset.count}.` : previous ? 'Choice cleared.' : '');
    }
  }

  /** A result shows beside the foot on wide screens and directly under its zone otherwise. */
  private place(): void {
    const section = this.zone ? this.results.get(this.zone) : null;
    for (const s of this.results.values()) {
      if (s !== section && s.parentElement !== this.resultsBox) this.resultsBox.append(s);
    }
    if (!section || !this.zone) return;
    // moving a node drops focus from inside it; put it back where it was
    const focused = section.contains(document.activeElement) ? (document.activeElement as HTMLElement) : null;
    if (this.wide.matches) {
      if (section.parentElement !== this.resultsBox) this.resultsBox.append(section);
    } else {
      const item = this.items.get(this.zone);
      if (item && section.parentElement !== item) item.append(section);
    }
    if (focused && document.activeElement !== focused) focused.focus({ preventScroll: true });
  }

  /**
   * One thin line from the chosen place on the foot to its result, where the two sit side by side.
   * Measured once, when the choice is made; the styles draw it and take it away.
   */
  private lead(zone: ZoneId): void {
    const line = this.leader;
    const section = this.results.get(zone);
    const grid = line?.parentElement;
    if (!line || !grid || !section || this.zone !== zone || !this.wide.matches) return;
    const place = this.querySelector(`[data-shapes="${this.view}"] :is(.finder__hit, .finder__skin)[data-zone="${zone}"]`);
    if (!place) return;
    const from = place.getBoundingClientRect();
    const to = section.getBoundingClientRect();
    const box = grid.getBoundingClientRect();
    if (!from.width || to.left <= from.right) return;
    // level with the middle of the place, kept inside the result's height
    const y = Math.min(Math.max(from.top + from.height / 2, to.top + 16), to.bottom - 16);
    line.style.setProperty('--x', `${Math.round(from.right - box.left)}px`);
    line.style.setProperty('--y', `${Math.round(y - box.top)}px`);
    line.style.setProperty('--len', `${Math.round(to.left - from.right)}px`);
    // read once so that a line still fading from the last choice starts afresh
    void line.offsetWidth;
    line.setAttribute('data-on', '');
  }

  private updateRequest(zone: ZoneId): void {
    const link = this.querySelector<HTMLAnchorElement>(`[data-request="${zone}"]`);
    if (!link) return;
    const url = new URL(link.href, location.href);
    const office = getOffice();
    if (office) url.searchParams.set('office', office);
    else url.searchParams.delete('office');
    link.href = url.pathname + url.search;
  }

  private say(text: string): void {
    if (!this.status) return;
    this.status.textContent = '';
    // a fresh node each time, so the same words are read again when chosen again
    window.setTimeout(() => {
      if (this.status) this.status.textContent = text;
    }, 60);
  }

  private buttonFor(zone: ZoneId | null): HTMLButtonElement | undefined {
    return this.buttons.find((b) => b.dataset.zone === zone);
  }

  /* ---------- the list ---------- */

  private bindList(): void {
    for (const b of this.buttons) {
      const id = b.dataset.zone as ZoneId;
      b.addEventListener('click', () => this.select(this.zone === id ? null : id, 'list'));
      b.addEventListener('pointerenter', () => this.preview(id));
      b.addEventListener('pointerleave', () => this.preview(null));
      b.addEventListener('focus', () => this.preview(id));
      b.addEventListener('blur', () => this.preview(null));
    }
    const group = this.querySelector('[data-zones]');
    group?.addEventListener('keydown', (event) => {
      const e = event as KeyboardEvent;
      const index = this.buttons.indexOf(e.target as HTMLButtonElement);
      if (index < 0 || e.altKey || e.ctrlKey || e.metaKey) return;
      let next = -1;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = index + 1;
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = index - 1;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = this.buttons.length - 1;
      else return;
      // no wrap: at either end the key keeps its usual meaning
      if (next < 0 || next >= this.buttons.length || next === index) return;
      e.preventDefault();
      this.buttons[next]?.focus();
    });
  }

  /* ---------- the foot ---------- */

  private bindFoot(): void {
    for (const hit of this.querySelectorAll<SVGAElement>('.finder__hit')) {
      const id = hit.dataset.zone;
      if (!isZoneId(id)) continue;
      hit.addEventListener('click', (event) => {
        event.preventDefault();
        this.select(this.zone === id ? null : id, 'foot');
      });
      hit.addEventListener('pointerenter', () => this.buttonFor(id)?.classList.add('is-hover'));
      hit.addEventListener('pointerleave', () => this.buttonFor(id)?.classList.remove('is-hover'));
    }
  }

  private preview(zone: ZoneId | null): void {
    for (const hit of this.querySelectorAll('.finder__hit')) {
      hit.classList.toggle('is-preview', zone !== null && (hit as SVGElement).dataset.zone === zone);
    }
  }

  /** Light the chosen zone in every view: its outline, and a veil over the rest. */
  private paintShapes(): void {
    for (const hit of this.querySelectorAll<SVGElement>('.finder__hit')) hit.classList.toggle('is-on', hit.dataset.zone === this.zone);
    for (const veil of this.querySelectorAll<SVGElement>('.finder__veil')) veil.classList.toggle('is-on', veil.dataset.veil === this.zone);
    for (const skin of this.querySelectorAll<SVGElement>('.finder__skin')) skin.classList.toggle('is-on', this.zone === 'skin');
  }

  private async setView(view: FinderView): Promise<void> {
    for (const b of this.viewButtons) b.setAttribute('aria-pressed', String(b.dataset.view === view));
    if (view === this.view && !this.frame.classList.contains('is-turning')) return;
    const from = this.view;
    this.view = view;
    const token = ++this.turnToken;
    const live = this.live;
    live?.showPrint(null);
    const animate = live?.ready && !this.reduce.matches && this.onScreen && !document.hidden;
    if (animate && live) {
      this.frame.classList.add('is-turning');
      await live.turn(from, view, this.zone);
      if (token !== this.turnToken) return; // a later switch took over
    }
    this.frame.dataset.view = view;
    this.frame.classList.remove('is-turning');
    live?.hide();
    this.syncPrint();
  }

  private syncPrint(): void {
    this.live?.showPrint(this.view === 'sole' ? this.zone : null);
  }

  /* ---------- the live foot: loaded near the viewport, idle off it ---------- */

  private watchViewport(): void {
    if (!('IntersectionObserver' in window)) return;
    this.io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === this.frame) this.onScreen = entry.isIntersecting;
          if (entry.isIntersecting) void this.loadLive();
        }
      },
      { rootMargin: '500px 0px' },
    );
    this.io.observe(this.frame);
  }

  private async loadLive(): Promise<void> {
    if (this.live || this.liveLoading) return;
    this.liveLoading = true;
    const canvas = this.querySelector<HTMLCanvasElement>('[data-live]');
    const print = this.querySelector<HTMLCanvasElement>('[data-print]');
    const url = this.dataset.points;
    if (!canvas || !url) return;
    try {
      const { LiveFoot } = await import('./live-foot');
      this.live = await LiveFoot.create({ canvas, print, url, palette: this });
      this.live?.setZone(this.zone);
      this.syncPrint();
    } catch {
      this.live = null;
    }
  }
}

customElements.define('ifa-finder', IfaFinder);
