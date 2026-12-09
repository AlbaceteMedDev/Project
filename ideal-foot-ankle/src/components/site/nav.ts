/** The primary navigation, in order. Used by the header, the mobile menu and the footer. */
export const primaryNav = [
  { label: 'Where does it hurt?', href: '/where-does-it-hurt/' },
  { label: 'Conditions', href: '/conditions/' },
  { label: 'Treatments', href: '/treatments/' },
  { label: 'Doctors', href: '/doctors/' },
  { label: 'Locations', href: '/locations/' },
  { label: 'New patients', href: '/new-patients/' },
] as const;

/** True when `pathname` is the link's page or a page under it. */
export function isCurrent(href: string, pathname: string): boolean {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return href === '/' ? path === '/' : path.startsWith(href);
}
