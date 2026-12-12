// Old URL -> new URL. Every path here is a page the current site (idealpodiatry.com) is known to
// have, taken from public search listings. Keeping these redirects preserves search rankings and
// stops bookmarked links from breaking when the new site replaces the old one.
//
// NOT covered (content could not be read, so it was not migrated): /blog/* posts, /testimonials/,
// /results/. See README "Before launch".

export const legacyRedirects = {
  '/about': '/doctors/',
  '/patient-information': '/new-patients/',
  '/insurances-and-new-patients': '/new-patients/#insurance',
  '/book-appointment': '/request-appointment/',
  '/pay-now': '/pay/',

  // Surgical care
  '/bunion-surgery-astoria-queens': '/treatments/bunion-surgery/',
  '/bunion-surgery-at-astoria-queens-or-floral-park-long-island-office': '/treatments/bunion-surgery/',
  '/hammertoe-surgery-astoria-queens': '/treatments/hammertoe-surgery/',
  '/heel-spurs-treatment-surgery-at-astoria-queens-or-floral-park-long-island-office': '/treatments/heel-spur-surgery/',
  '/plantar-fasciitis-treatments-surgery-astoria-floral-park-ny-offices': '/conditions/plantar-fasciitis/',
  '/ankle-arthroscopy-at-astoria-queens-or-floral-park-long-island-office': '/treatments/ankle-arthroscopy/',
  '/ingrown-toenail': '/conditions/ingrown-toenails/',
  '/tenex': '/treatments/tenex/',

  // Non-surgical care and diagnostics
  '/shockwave-therapies-for-heel-pain': '/treatments/shockwave-therapy/',
  '/laser': '/treatments/laser-therapy/',
  '/delivering-custom-foot-orthotics-for-residents-of-floral-park-and-astoria': '/treatments/custom-orthotics/',
  '/kinesiology-taping': '/treatments/kinesiology-taping/',
  '/amniotic-injections-for-podiatric-care': '/treatments/amniotic-injections/',
  '/digital-x-ray': '/treatments/digital-x-ray/',

  // Offices and neighbourhoods
  '/nassau-long-island-podiatrist-branch': '/locations/floral-park/',
  '/upper-east-side-manhattan-nyc-office': '/locations/manhattan/',
  '/glen-oaks-podiatrist': '/areas/glen-oaks/',
  '/jackson-heights-podiatrist': '/areas/jackson-heights/',
  '/woodside-queens-podiatrist': '/areas/woodside/',
  '/valley-stream-podiatrist': '/areas/valley-stream/',
  '/bellerose-ny-podiatrist': '/areas/bellerose/',
};
