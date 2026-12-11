/**
 * The finder's no-script rules. Without scripting, :target shows a zone's result; these rules, written
 * from the zone data, also bring up the zone's view and outline and mark its link. Scripting adds
 * .is-enhanced to the finder and takes over. The view a target brings up turns visible at once (its
 * fade still runs), so it is never hidden while the old view fades out.
 *
 * The page that holds the finder puts them in <head> through Base's "head" slot, so no <style> sits
 * inside the section:  <Fragment slot="head" set:html={`<style>${finderNoJsCss()}</style>`} />
 */
import { zones } from '../../data/zones';
import { zoneHome } from '../../finder/views';

export function finderNoJsCss(id = 'finder'): string {
  const scope = `#${id}:not(.is-enhanced)`;
  return zones
    .map((zone) => {
      const view = zoneHome[zone.id];
      const when = `${scope}:has(#zone-${zone.id}:target)`;
      const shape = zone.id === 'skin' ? '.finder__skin' : `.finder__hit[data-zone="${zone.id}"]`;
      return [
        `${when} [data-base]{opacity:0;visibility:hidden}`,
        `${when} [data-base="${view}"]{opacity:1;visibility:visible;transition:opacity var(--dur) var(--ease),visibility 0s}`,
        `${when} [data-shapes]{visibility:hidden}`,
        `${when} [data-shapes="${view}"]{visibility:visible}`,
        `${when} [data-shapes="${view}"] ${shape}{--_stroke:var(--link);--_fill:var(--_fill-on)}`,
        zone.id === 'skin' ? '' : `${when} [data-shapes="${view}"] [data-veil="${zone.id}"]{opacity:.55}`,
        `${when} [data-zone-link="${zone.id}"]{--_row-bg:var(--bg-sunk);--_row-bd:var(--link)}`,
        `${when} [data-empty]{display:none}`,
      ].join('');
    })
    .join('');
}
