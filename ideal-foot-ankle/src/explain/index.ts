/** Every explainer diagram, by service slug. A page without one keeps its picture. */
import { sceneSvg } from './render';
import type { XScene } from './types';

const modules = import.meta.glob<{ default: XScene }>('./scenes/*.ts', { eager: true });
const bySlug = new Map(Object.values(modules).map((m) => [m.default.slug, m.default]));

export function sceneFor(slug: string): XScene | undefined {
  return bySlug.get(slug);
}

export function hasScene(slug: string): boolean {
  return bySlug.has(slug);
}

/** The card crop of a service's diagram, as SVG markup, or undefined when it has none. */
export function tileArt(slug: string, uid: string): string | undefined {
  const scene = bySlug.get(slug);
  return scene ? sceneSvg(scene, { uid, variant: 'tile' }) : undefined;
}
