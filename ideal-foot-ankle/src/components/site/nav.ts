/** The primary navigation, in order. Used by the header, the menu sheet and the footer. */
export const primaryNav = [
  { label: 'Conditions', href: '/conditions/' },
  { label: 'Treatments', href: '/treatments/' },
  { label: 'Where does it hurt?', href: '/where-does-it-hurt/' },
  { label: 'Our doctors', href: '/doctors/' },
  { label: 'Offices', href: '/locations/' },
] as const;

/** The second column of the footer: the pages a visitor needs around a visit. */
export const visitNav = [
  { label: 'Request an appointment', href: '/request-appointment/' },
  { label: 'New patients', href: '/new-patients/' },
  { label: 'Insurance plans', href: '/new-patients/#insurance' },
  { label: 'Pay a bill', href: '/pay/' },
  { label: 'Contact', href: '/contact/' },
] as const;

/** True when `pathname` is the link's page or a page under it. */
export function isCurrent(href: string, pathname: string): boolean {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return href === '/' ? path === '/' : path.startsWith(href);
}
