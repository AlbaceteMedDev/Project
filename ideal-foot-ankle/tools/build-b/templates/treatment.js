'use strict';
/* One treatment page: the blocks inside <main>. s is the SERVICES entry; ctx holds the build helpers (see build.js).
   Each part appears only when its data is non-empty, so no page has an empty list or a heading with nothing after it. */
module.exports = (s, ctx) => {
  const { t, a, CATS, ZONES, B_TX, ARR, PHONE, BOOK_URL, hasPhoto, heroPicture, txCard, glyph, related } = ctx;
  const cat = CATS[s.cat];
  const photo = hasPhoto(s.id);
  const pad = n => String(n).padStart(2, '0');
  const zones = ZONES.filter(z => z.tx.includes(s.id));
  const out = [];

  out.push(`<nav class="crumbs wrap" aria-label="Breadcrumb"><ol>
  <li><a href="{b}">Home</a></li>
  <li><a href="{b}treatments/">Treatments</a></li>
  <li><a href="{b}treatments/?cat=${a(s.cat)}">${t(cat)}</a></li>
  <li><span aria-current="page">${t(s.name)}</span></li>
</ol></nav>`);

  out.push(`<header class="tx-hero${photo ? '' : ' no-photo'}" id="txHero">
  <div class="wrap tx-hero-grid">
    <div class="tx-hero-copy">
      <p class="eyebrow">${t(cat)}</p>
      <h1 id="txTitle" class="h-display" tabindex="-1">${t(s.name)}</h1>
      <p class="lead">${t(s.lead || s.short)}</p>
${s.chips && s.chips.length ? `      <ul class="chips">${s.chips.map(c => `<li>${t(c)}</li>`).join('')}</ul>\n` : ''}      <div class="tx-actions">
        <a class="btn btn-ink btn-lg" id="txBook" href="${BOOK_URL}" target="_blank" rel="noopener">Book online<span class="sr"> (opens in a new tab)</span> ${ARR}</a>
        <a class="btn btn-line btn-lg tx-call" id="txCall" href="tel:+17186263338">${PHONE}<span>Call Astoria</span> <span class="nw">718-626-3338</span></a>
      </div>
    </div>
${photo ? `    <figure class="tx-hero-photo">
      ${heroPicture(s.id)}
${B_TX[s.id].illustrative_caption ? '      <figcaption class="illus">Illustrative photo</figcaption>\n' : ''}    </figure>
` : ''}  </div>
</header>`);

  const body = [];
  if (s.facts && s.facts.length) body.push(`<dl class="facts">${s.facts.map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${t(v)}</dd></div>`).join('')}</dl>`);
  if (s.treats && s.treats.length) body.push(`<h2 class="h-sub">${s.cat === 'dx' ? 'Used to check for' : 'Helps with'}</h2>
    <div class="pills">${s.treats.map(x => `<span class="pill">${t(x)}</span>`).join('')}</div>`);
  if (s.steps && s.steps.length) body.push(`<h2 class="h-sub">What to expect</h2>
    <ol class="steps tx-steps">
${s.steps.map((x, n) => `      <li><span class="n">${pad(n + 1)}</span><div><p>${t(x)}</p></div></li>`).join('\n')}
    </ol>`);
  if (s.note) body.push(`<p class="tx-note">${t(s.note)}</p>`);
  if (zones.length) body.push(`<h2 class="h-sub">Areas of the foot</h2>
    <ul class="area-links">
${zones.map(z => `      <li><a class="area-link" data-goto-zone="${a(z.id)}" href="{b}find-care/?zone=${a(z.id)}">${glyph(z.id)}<span>${t(z.label)}</span></a></li>`).join('\n')}
    </ul>`);
  const rel = related(s.id);
  body.push(`<h2 class="h-sub">Related treatments</h2>
    <ul class="tx-cards related">
${rel.map(id => `      <li>${txCard(id, false)}</li>`).join('\n')}
    </ul>
    <a class="link-arrow" href="{b}treatments/">All treatments <svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg></a>`);

  out.push(`<section class="sec tx-body" aria-labelledby="txTitle">
  <div class="wrap">
    ${body.join('\n    ')}
  </div>
</section>`);

  out.push('{{band:beach:compact}}');
  return out.join('\n\n');
};
