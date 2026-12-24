#!/usr/bin/env node
/* Direction B page generator. Zero dependencies.
   node tools/build-b/build.js           writes the 25 b/ pages, 404.html and tools/build-b/manifest.json
   node tools/build-b/build.js --check   builds in memory and compares with the files on disk (exit 1 on drift)
   Sources: data.js and b/b-data.js (one vm context), partials/, pages/, templates/treatment.js.
   Run it after every edit to data.js, b/b-data.js, b/b.css, b/b.js (fingerprints) or anything under tools/build-b/. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '../..');
const HERE = __dirname;
const CHECK = process.argv.includes('--check');
const errors = [];
const err = m => errors.push(m);
const readRoot = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const readHere = p => fs.readFileSync(path.join(HERE, p), 'utf8');
const sha1 = s => crypto.createHash('sha1').update(s).digest('hex');

/* ---------- data ---------- */
const ctx = vm.createContext({});
vm.runInContext(readRoot('data.js'), ctx, { filename: 'data.js' });
vm.runInContext(readRoot('b/b-data.js'), ctx, { filename: 'b/b-data.js' });
const D = vm.runInContext('({SERVICES, CATS, ZONES, DOCTORS, LOCATIONS, INSURANCE, INS_ALIASES, REVIEWS, B_PAGES, B_TX, B_FOOT, B_GLYPH, B_DOC_SLUG, OFF_CLOCK, B_OFF_NAME, B_TAG_TEXT, B_HONOURS})', ctx);
const { SERVICES, CATS, ZONES, DOCTORS, LOCATIONS, INSURANCE, REVIEWS, B_TX, B_FOOT, B_GLYPH, B_DOC_SLUG, OFF_CLOCK, B_OFF_NAME, B_TAG_TEXT, B_HONOURS } = D;
const svc = id => SERVICES.find(s => s.id === id);

/* ---------- data checks ---------- */
SERVICES.forEach(s => { if (!B_TX[s.id]) err(`SERVICES id ${s.id} has no B_TX entry`); });
Object.keys(B_TX).forEach(id => { if (!svc(id)) err(`B_TX id ${id} is not in SERVICES`); });
const slugs = new Set();
Object.entries(B_TX).forEach(([id, x]) => {
  if (slugs.has(x.slug)) err(`duplicate slug ${x.slug}`); slugs.add(x.slug);
  (x.mentions || []).forEach(m => { if (m === id || !svc(m)) err(`B_TX.${id}.mentions has a bad id: ${m}`); });
  if (!x.alt || !String(x.alt).trim()) err(`B_TX.${id}.alt is empty`);
  if (!/^\d{1,3}% \d{1,3}%$/.test(x.pos || '')) err(`B_TX.${id}.pos is invalid: ${x.pos}`);
});

/* ---------- helpers ---------- */
const t = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');   // text
const a = s => t(s).replace(/"/g, '&quot;');                                                   // attribute value
const ARR = '<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5 4h7v7"/></svg>';
const ARR_R = '<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
const PHONE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>';
const BOOK_URL = 'https://bookedin.com/book/ideal-foot-and-ankle-group';
const tel = p => 'tel:+1' + p.replace(/\D/g, '');
const officeName = l => B_OFF_NAME[l.id] || l.name;
const addr = l => `${l.street}, ${l.city}`;
const lastName = d => d.name.split(' ').slice(-1)[0];
const mono = d => t(d.initials || d.name.split(' ').map(w => w[0]).join(''));
const docRole = d => B_HONOURS.includes((d.tags || [])[0]) ? 'Podiatrist' : ((d.tags || [])[0] || 'Podiatrist');
const docPills = d => { const tags = d.tags || []; return (B_HONOURS.includes(tags[0]) ? tags : tags.slice(1)).map(x => B_TAG_TEXT[x] || x); };

/* ---------- photos ---------- */
const SIZES = ['', '-m', '-s', '-p', '-p448', '-sq', '-sq160'];
const PHOTOS = SERVICES.map(s => s.id).filter(id => {
  const ok = SIZES.every(sz => ['jpg', 'webp'].every(ext => fs.existsSync(path.join(ROOT, 'assets', B_TX[id].img + sz + '.' + ext))));
  if (!ok) console.log(`build-b: WARN no photo for ${id}`);
  return ok;
});
const hasPhoto = id => PHOTOS.includes(id);
const P = id => '{site}assets/' + B_TX[id].img;
const pos = id => ` style="--pos:${B_TX[id].pos}"`;

// 7.1 home card (4:5; 5:4 on phones, where the 16:10 file keeps more of the picture than the 4:5 one)
const cardPicture = id => `<picture>
            <source media="(max-width:720px)" type="image/webp" srcset="${P(id)}-s.webp 480w, ${P(id)}-m.webp 800w" sizes="90vw">
            <source media="(max-width:720px)" srcset="${P(id)}-s.jpg 480w, ${P(id)}-m.jpg 800w" sizes="90vw">
            <source type="image/webp" srcset="${P(id)}-p448.webp 448w, ${P(id)}-p.webp 896w" sizes="(min-width:1100px) 300px, 80vw">
            <img src="${P(id)}-p.jpg" srcset="${P(id)}-p448.jpg 448w, ${P(id)}-p.jpg 896w" sizes="(min-width:1100px) 300px, 80vw" width="896" height="1120" alt="" loading="lazy" decoding="async"${pos(id)}>
          </picture>`;
// 7.2 treatment hero
const heroPicture = id => `<picture>
        <source media="(min-width:1000px)" type="image/webp" srcset="${P(id)}-p448.webp 448w, ${P(id)}-p.webp 896w" sizes="40vw">
        <source media="(min-width:1000px)" srcset="${P(id)}-p448.jpg 448w, ${P(id)}-p.jpg 896w" sizes="40vw">
        <source type="image/webp" srcset="${P(id)}-s.webp 480w, ${P(id)}-m.webp 800w, ${P(id)}.webp 1600w" sizes="100vw">
        <img src="${P(id)}-m.jpg" srcset="${P(id)}-s.jpg 480w, ${P(id)}-m.jpg 800w, ${P(id)}.jpg 1600w" sizes="100vw" width="1600" height="1000" alt="${a(B_TX[id].alt)}" fetchpriority="high" decoding="async"${pos(id)}>
      </picture>`;
// 7.3 index and related cards
const txCard = (id, eager) => {
  const s = svc(id);
  const pic = hasPhoto(id) ? `<picture>
          <source media="(max-width:720px)" type="image/webp" srcset="${P(id)}-sq160.webp 160w, ${P(id)}-sq.webp 320w" sizes="72px">
          <source media="(max-width:720px)" srcset="${P(id)}-sq160.jpg 160w, ${P(id)}-sq.jpg 320w" sizes="72px">
          <source type="image/webp" srcset="${P(id)}-s.webp 480w, ${P(id)}-m.webp 800w" sizes="(min-width:1100px) 340px, 46vw">
          <img src="${P(id)}-m.jpg" srcset="${P(id)}-s.jpg 480w, ${P(id)}-m.jpg 800w" sizes="(min-width:1100px) 340px, 46vw" width="800" height="500" alt="" loading="${eager ? 'eager' : 'lazy'}" decoding="async"${pos(id)}>
        </picture>` : '';
  return `<a class="tx-card${hasPhoto(id) ? '' : ' no-photo'}" data-svc="${a(id)}" href="{b}treatments/${B_TX[id].slug}/">${pic}<span class="tx-card-t">${t(s.name)}</span><span class="tx-card-s">${t(s.short)}</span></a>`;
};
// 7.4 square thumb ('' without a photo)
const thumb = (id, px = 56) => hasPhoto(id) ? `<picture class="th"><source type="image/webp" srcset="${P(id)}-sq160.webp 160w, ${P(id)}-sq.webp 320w" sizes="${px}px"><img src="${P(id)}-sq160.jpg" srcset="${P(id)}-sq160.jpg 160w, ${P(id)}-sq.jpg 320w" sizes="${px}px" width="${px}" height="${px}" alt="" loading="lazy" decoding="async"${pos(id)}></picture>` : '';
// finder-style row (static use)
const txRow = id => `<a class="tx-link${hasPhoto(id) ? '' : ' no-photo'}" data-svc="${a(id)}" href="{b}treatments/${B_TX[id].slug}/">${thumb(id)}<span>${t(svc(id).name)}</span> ${ARR}</a>`;

/* ---------- related treatments (6.5) ---------- */
const zonesOf = id => ZONES.filter(z => z.tx.includes(id)).map(z => z.id);
const related = id => {
  const s = svc(id), out = [];
  const add = x => { if (x !== id && !out.includes(x)) out.push(x); };
  (B_TX[id].mentions || []).forEach(add);
  SERVICES.filter(o => o.cat === s.cat).forEach(o => add(o.id));
  const mine = zonesOf(id);
  SERVICES.map((o, n) => ({ id: o.id, n, k: zonesOf(o.id).filter(z => mine.includes(z)).length }))
    .filter(o => o.k > 0).sort((p, q) => q.k - p.k || p.n - q.n).forEach(o => add(o.id));
  SERVICES.forEach(o => add(o.id));
  return out.slice(0, 4);
};

/* ---------- baked blocks ---------- */
const BLOCKS = {
  footoffices: () => LOCATIONS.map(l => `      <li><a href="${tel(l.phone)}">${t(officeName(l))} · <span class="nw">${t(l.phone)}</span></a></li>`).join('\n'),
  phones: () => LOCATIONS.map(l => `<li><span>${t(officeName(l))}</span><a href="${tel(l.phone)}">${t(l.phone)}</a></li>`).join(''),
  zonelist: () => ZONES.map(z => `        <button type="button" class="zone-btn" data-zone="${a(z.id)}" aria-pressed="false">${t(z.label)} ${ARR_R}</button>`).join('\n'),
  whereareas: () => ZONES.map(z => `      <li><a class="area-chip" data-goto-zone="${a(z.id)}" href="{b}find-care/?zone=${a(z.id)}">${t(z.label)}</a></li>`).join('\n'),
  minifoot: () => {
    const [x0, y0, w, h] = B_FOOT.VB;
    const toes = B_FOOT.TOES.map(([cx, cy, rx, ry, r]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${cx} ${cy})"/>`).join('');
    const pct = v => +v.toFixed(2) + '%';
    const spots = ZONES.filter(z => B_FOOT.POS[z.id]).map(z => { const [x, y] = B_FOOT.POS[z.id];
      return `      <a class="mini-spot" data-goto-zone="${a(z.id)}" href="{b}find-care/?zone=${a(z.id)}" style="left:${pct((x - x0) / w * 100)};top:${pct((y - y0) / h * 100)}"><span class="sr">${t(z.label)}</span></a>`; }).join('\n');
    return `    <div class="mini-foot">
      <svg viewBox="${B_FOOT.VB.join(' ')}" aria-hidden="true" focusable="false"><g class="mf-sole">${toes}<path d="${B_FOOT.SOLE}"/></g></svg>
${spots}
    </div>`;
  },
  homecards: () => {
    const card = (attrs, href, img, kick, title, sub, art) => `      <li class="card reveal">
        <a class="card-btn${img ? '' : ' no-photo'}" ${attrs} href="${href}">
          <span class="card-img${img ? '' : ' card-art'}"${img ? '' : ' aria-hidden="true"'}>${img || B_GLYPH(art)}</span>
          <span class="card-meta"><span class="card-kick">${kick}</span><span class="card-title">${title}</span><span class="card-sub">${sub}</span></span>
          <span class="card-go" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M4 12 12 4M5 4h7v7"/></svg></span>
        </a>
      </li>`;
    return [
      card('data-svc="pf"', `{b}treatments/${B_TX.pf.slug}/`, hasPhoto('pf') && cardPicture('pf'), 'Heel pain', 'Heel &amp; arch pain', 'Orthotics, shockwave and, only when needed, surgery.', 'heel'),
      card('data-svc="orthotics"', `{b}treatments/${B_TX.orthotics.slug}/`, hasPhoto('orthotics') && cardPicture('orthotics'), 'Support', 'Custom orthotics', 'Inserts made to your feet, for work, sport and every day.', 'arch'),
      card('data-cat="surgery"', '{b}treatments/?cat=surgery', hasPhoto('bunion') && cardPicture('bunion'), 'Surgery', 'Foot &amp; ankle surgery', 'Minimally invasive bunion, hammertoe and ankle procedures.', 'bunion'),
      card('data-goto-zone="ankle"', '{b}find-care/?zone=ankle', '<img src="{site}assets/photos/runner.jpg" width="896" height="1120" alt="" loading="lazy" decoding="async">', 'Sports', 'Sports injuries', 'Sprains, fractures and tendon injuries.'),
    ].join('\n');
  },
  quote: () => { const r = REVIEWS[0]; return `      <blockquote class="quote" id="quote" data-len="${r.q.length > 200 ? 'l' : r.q.length > 130 ? 'm' : 's'}"><p id="quoteText">${t(r.q)}</p><footer id="quoteName">${t(r.n)}</footer></blockquote>`; },
  docsmini: () => DOCTORS.map((d, n) => `      <li><a class="team-mini" href="{b}doctors/#dr-${a(B_DOC_SLUG(d))}">
        <div class="doc-portrait p${n % 4}" aria-hidden="true"><span class="doc-mono">${mono(d)}</span></div>
        <span class="tm-text"><span class="tm-name">Dr. ${t(d.name)}, ${t(d.cred)}</span><span class="tm-role">${t(docRole(d))}</span></span>
      </a></li>`).join('\n'),
  docs: () => DOCTORS.map((d, n) => `      <li class="doc-card reveal${OFF_CLOCK[d.name] ? '' : ' doc-plain'}" id="dr-${a(B_DOC_SLUG(d))}" style="--d:${n}">
        <div class="doc-portrait p${n % 4}" aria-hidden="true"><span class="doc-mono">${mono(d)}</span></div>
        <div class="doc-info">
          <div class="doc-head"><p class="doc-role">${t(docRole(d))}</p>
          <h2 class="doc-name">Dr. ${t(d.name)}<span>, ${t(d.cred)}</span></h2></div>
          <p class="doc-bio">${t(d.bio)}</p>
          <div class="pills">${docPills(d).map(x => `<span class="pill">${t(x)}</span>`).join('')}</div>
${OFF_CLOCK[d.name] ? `          <p class="doc-off"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg><span><b>Off the clock:</b> ${t(OFF_CLOCK[d.name])}</span></p>\n` : ''}          <div class="doc-actions">
            <button class="btn btn-line" type="button" data-doc="${n}">About Dr. ${t(lastName(d))}</button>
            <a class="btn btn-ink" href="${BOOK_URL}" target="_blank" rel="noopener">Book online<span class="sr"> (opens in a new tab)</span> ${ARR}</a>
          </div>
        </div>
      </li>`).join('\n'),
  reviews: () => REVIEWS.map(r => `      <li><blockquote class="rev"><p>${t(r.q)}</p><footer>${t(r.n)}</footer></blockquote></li>`).join('\n'),
  inschips: () => INSURANCE.map(p => `        <li><button type="button" class="ins-pick" aria-pressed="false">${t(p)}</button></li>`).join('\n'),
  offlist: () => LOCATIONS.map(l => `        <li class="off">
          <button class="off-btn" type="button" data-off="${a(l.id)}" aria-pressed="false">
            <span class="nm">${t(officeName(l))}</span><span class="tag">${t(l.tag)}</span>
            <span class="addr">${t(l.street)}<br>${t(l.city)}</span>
          </button>
          <div class="off-links">
            <a href="${tel(l.phone)}">${t(l.phone)}</a>
            <a href="https://www.google.com/maps/dir/?api=1&amp;destination=${a(encodeURIComponent('Ideal Foot & Ankle Group, ' + addr(l)))}" target="_blank" rel="noopener">Get directions<span class="sr"> (opens in a new tab)</span></a>
          </div>
        </li>`).join('\n'),
  maptitle: () => a(`Map of the ${officeName(LOCATIONS[0])} office, ${LOCATIONS[0].street}`),
  txfilter: () => [`      <button type="button" data-cat="" aria-pressed="true">All</button>`,
    ...Object.entries(CATS).map(([k, v]) => `      <button type="button" data-cat="${a(k)}" aria-pressed="false">${t(v)}</button>`)].join('\n'),
  txindex: () => { let n = 0; return Object.entries(CATS).map(([k, v]) => `      <section class="tx-group" data-cat="${a(k)}" aria-labelledby="g-${a(k)}">
        <h2 id="g-${a(k)}" class="h-sub">${t(v)}</h2>
        <ul class="tx-cards">
${SERVICES.filter(s => s.cat === k).map(s => `          <li>${txCard(s.id, n++ < 3)}</li>`).join('\n')}
        </ul>
      </section>`).join('\n'); },
};

/* ---------- partials ---------- */
const partial = name => readHere(`partials/${name}.html`).replace(/\n$/, '');
const NOTES = Object.fromEntries(partial('notes').split('\n').filter(Boolean).map(l => [l.match(/id="fn(\d+)"/)[1], l]));
const IMG = { beach: [896, 1120], nurse: [896, 1120], couple: [1344, 752] };

function band(img, kind) {
  if (!IMG[img]) { err(`band: unknown image ${img}`); return ''; }
  const hero = kind === 'hero';
  return partial('band')
    .replace('%%cls%%', hero ? ' book-hero' : kind === 'compact' ? ' book-compact' : '')
    .replace('%%img%%', img).replace('%%w%%', IMG[img][0]).replace('%%h%%', IMG[img][1])
    .replace('%%load%%', hero ? 'fetchpriority="high"' : 'loading="lazy"')
    .replace(/%%hx%%/g, hero ? 'h1' : 'h2').replace('%%tab%%', hero ? ' tabindex="-1"' : '')
    .replace('%%phones%%', kind === 'compact' ? '' : `    <ul class="book-phones">${BLOCKS.phones()}</ul>\n`);
}
function sources(list) {
  const ids = list.split(',').map(s => s.trim());
  ids.forEach(n => { if (!NOTES[n]) err(`sources: no note ${n}`); });
  return partial('sources').replace('%%notes%%', ids.filter(n => NOTES[n]).map(n => '    ' + NOTES[n]).join('\n'));
}

/* ---------- aria-current (9.6) ---------- */
function cur(which, key) {
  const page = ' aria-current="page"';
  switch (which) {
    case 'brand': case 'mhome': return key === 'home' ? page : '';
    case 'treatments': return key === 'treatments' ? page : key === 'treatment' ? ' aria-current="true"' : '';
    case 'findCare': case 'doctors': case 'reviews': case 'insurance': case 'offices': case 'book': return key === which ? page : '';
    case 'dockfind': return key === 'findCare' ? page : '';
    case 'dockbook': return key === 'book' ? page : '';
  }
  err(`unknown aria-current slot ${which}`); return '';
}

/* ---------- fingerprints ---------- */
const FP = Object.fromEntries([['b.css', 'b/b.css'], ['b.js', 'b/b.js'], ['b-data.js', 'b/b-data.js'], ['data.js', 'data.js']]
  .map(([k, p]) => [k, sha1(fs.readFileSync(path.join(ROOT, p))).slice(0, 8)]));

/* ---------- placeholder expansion ---------- */
function resolve(k, pg) {
  const [head, ...rest] = k.split(':');
  switch (head) {
    case 'v': if (FP[rest[0]]) return FP[rest[0]]; break;
    case 'title': return t(pg.title);
    case 'desc': return a(pg.desc);
    case 'page': return pg.key;
    case 'photos': return PHOTOS.join(' ');
    case 'bodyattrs': return `data-page="${pg.key}" data-base="${pg.b}" data-photos="${PHOTOS.join(' ')}"${pg.tx ? ` data-tx="${a(pg.tx)}"` : ''}`;
    case 'speculation': return pg.key === 'notFound' ? '' : partial('speculation') + '\n';
    case 'headscript': return pg.key === 'notFound' ? '' : partial('headscript') + '\n';
    case 'chrome': if (['header', 'footer', 'dock', 'palette'].includes(rest[0])) return partial(rest[0]); break;
    case 'cur': return cur(rest[0], pg.key);
    case 'band': return band(rest[0], rest[1]);
    case 'sources': return sources(rest.join(':'));
    case 'tx': {
      const id = rest[1];
      if (!svc(id)) break;
      if (rest[0] === 'card') return txCard(id, false);
      if (rest[0] === 'row') return txRow(id);
      if (rest[0] === 'thumb') return thumb(id, +rest[2] || 56);
      break;
    }
    case 'steplink': { const id = rest[0]; if (!svc(id)) break;
      return `            <li><a class="step-link${hasPhoto(id) ? '' : ' no-photo'}" data-svc="${a(id)}" href="{b}treatments/${B_TX[id].slug}/">${thumb(id)}<span>${t(svc(id).name)}</span></a></li>`; }
    case 'nophoto': if (svc(rest[0])) return hasPhoto(rest[0]) ? '' : ' no-photo'; break;
    case 'glyph': if (ZONES.some(z => z.id === rest[0])) return B_GLYPH(rest[0]); break;
    default: if (BLOCKS[head] && !rest.length) return BLOCKS[head]();
  }
  err(`${pg.file}: unknown placeholder {{${k}}}`);
  return '';
}
function expand(s, pg, depth = 0) {
  if (depth > 8) { err(`${pg.file}: placeholders nested too deep`); return s; }
  return s.replace(/\{\{([^{}]+)\}\}/g, (m, k) => expand(resolve(k, pg), pg, depth + 1));
}

/* ---------- pages ---------- */
const SITE_NAME = 'Ideal Foot & Ankle Group';
const PAGES = [
  { key: 'home', file: 'b/index.html', b: './', src: 'home', h1: 'Move better. Live fully.',
    title: 'Ideal Foot & Ankle Group | Podiatry in Queens, Long Island & Manhattan',
    desc: 'Podiatrists and foot & ankle surgeons in Astoria, Floral Park and Midtown Manhattan. Heel pain, custom orthotics, minimally invasive surgery, sports injuries and more.' },
  { key: 'findCare', file: 'b/find-care/index.html', b: '../', src: 'find-care', h1: 'Where does it hurt?', title: `Where does it hurt? | ${SITE_NAME}`,
    desc: 'Tap the area of the foot that hurts to see conditions we treat there and the treatments that may help. A guide, not a diagnosis.' },
  { key: 'treatments', file: 'b/treatments/index.html', b: '../', src: 'treatments', h1: 'Every treatment we offer', title: `Treatments | ${SITE_NAME}`,
    desc: 'Every foot and ankle treatment we offer, from shockwave therapy (EPAT) and custom orthotics to minimally invasive bunion surgery, with what to expect.' },
  ...SERVICES.map(s => ({ key: 'treatment', tx: s.id, file: `b/treatments/${B_TX[s.id].slug}/index.html`, b: '../../', h1: s.name,
    title: `${s.name} | ${SITE_NAME}`, desc: s.short })),
  { key: 'doctors', file: 'b/doctors/index.html', b: '../', src: 'doctors', h1: 'Meet your care team.', title: `Doctors | ${SITE_NAME}`,
    desc: 'Four podiatrists who take the time to listen. All four earned their degrees at the New York College of Podiatric Medicine.' },
  { key: 'reviews', file: 'b/reviews/index.html', b: '../', src: 'reviews', h1: 'In their words.', title: `Reviews | ${SITE_NAME}`,
    desc: 'What patients say about Ideal Foot & Ankle Group, with a link to all reviews on Google.' },
  { key: 'insurance', file: 'b/insurance/index.html', b: '../', src: 'insurance', h1: 'Is my plan accepted?', title: `Insurance | ${SITE_NAME}`,
    desc: 'Check whether we accept your insurance plan. We accept 18 plans, including Medicare, Aetna and 1199.' },
  { key: 'offices', file: 'b/offices/index.html', b: '../', src: 'offices', h1: 'Four New York offices.', title: `Offices | ${SITE_NAME}`,
    desc: 'Our four offices: two in Astoria, one in Floral Park and one on the East Side of Manhattan. Phone numbers, directions and a map.' },
  { key: 'book', file: 'b/book/index.html', b: '../', src: 'book', h1: 'Take the next step with us.', title: `Book a visit | ${SITE_NAME}`,
    desc: 'Choose a time online, or call the office nearest you.' },
  { key: 'notFound', file: '404.html', b: '/b/', site: '/', src: '404', h1: "We can't find that page.", title: `Page not found | ${SITE_NAME}`,
    desc: 'This page does not exist.' },
];
const treatmentTpl = require('./templates/treatment.js');
const TPL_CTX = { t, a, CATS, ZONES, B_TX, ARR, PHONE, BOOK_URL, hasPhoto, heroPicture, txCard, glyph: B_GLYPH, related };

const HEADER = '<!DOCTYPE html>\n<!-- Generated by tools/build-b/build.js. Edit the source there. -->\n<html lang="en">\n';
function render(pg) {
  let content = pg.tx ? treatmentTpl(svc(pg.tx), TPL_CTX) : readHere(`pages/${pg.src}.html`).replace(/\n+$/, '');
  let after = '';
  const cut = content.indexOf('\n<!-- after-dock -->\n');
  if (cut >= 0) { after = content.slice(cut + '\n<!-- after-dock -->\n'.length); content = content.slice(0, cut); }
  let html;
  if (pg.key === 'notFound') {
    html = `${HEADER}${partial('head')}\n<body data-page="notFound">\n${content}\n</body>\n</html>\n`;
  } else {
    html = `${HEADER}${partial('head')}
<body {{bodyattrs}}>
<a class="skip" href="#main">Skip to content</a>
<div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div>

{{chrome:header}}

<main id="main" tabindex="-1">

${content}

</main>

{{chrome:footer}}

{{chrome:dock}}
${after ? after.replace(/\n+$/, '') + '\n' : ''}
{{chrome:palette}}

<script src="{b}../data.js?v={{v:data.js}}" defer></script>
<script src="{b}b-data.js?v={{v:b-data.js}}" defer></script>
<script src="{b}b.js?v={{v:b.js}}" defer></script>
</body>
</html>
`;
  }
  html = expand(html, pg);
  const site = pg.site || pg.b + '../';
  html = html.split('{b}').join(pg.b).split('{site}').join(site);
  html = html.replace(/\r\n?/g, '\n').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').replace(/\n*$/, '\n');
  return html;
}

/* ---------- validation ---------- */
const urlOf = file => file === 'b/index.html' ? '/b/' : '/' + file.replace(/index\.html$/, '');
const OUT = new Map(PAGES.map(pg => [pg.file, render(pg)]));
const BY_URL = new Map(PAGES.map(pg => [urlOf(pg.file), pg.file]));
const idsOf = html => [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
const chromeOf = (html, url) => ['<header class="top"', '<footer class="foot-bar"', '<nav class="dock"', '<dialog class="palette"']
  .map(start => { const i = html.indexOf(start); if (i < 0) return '';
    const tag = start.slice(1).split(' ')[0], j = html.indexOf(`</${tag}>`, i); return html.slice(i, j); })
  .join('\n').replace(/ aria-current="(page|true)"/g, '')
  .replace(/(href|src)="([^"]*)"/g, (m, k, v) => `${k}="${/^([a-z]+:|#)/i.test(v) ? v : new URL(v, 'http://site' + url).href}"`);

for (const pg of PAGES) {
  const html = OUT.get(pg.file), url = urlOf(pg.file), f = pg.file;
  if (!html.startsWith(HEADER)) err(`${f}: bad file start`);
  if (/\{b\}|\{site\}|\{\{/.test(html)) err(`${f}: leftover placeholder`);
  if (/%%\w+%%/.test(html)) err(`${f}: leftover partial slot`);
  if ([...pg.title].length > 70) err(`${f}: title over 70 characters (${[...pg.title].length})`);
  const h1s = html.match(/<h1[\s>]/g) || [];
  if (h1s.length !== 1) err(`${f}: ${h1s.length} <h1> elements`);
  if (pg.key !== 'notFound' && !/<h1[^>]*tabindex="-1"/.test(html)) err(`${f}: h1 without tabindex="-1"`);
  if (/surgeon\.jpg/.test(html)) err(`${f}: surgeon.jpg is used`);
  const ids = idsOf(html), seen = new Set();
  ids.forEach(id => { if (seen.has(id)) err(`${f}: duplicate id ${id}`); seen.add(id); });
  for (const m of html.matchAll(/\s(href|src|data-src|srcset)="([^"]*)"/g)) {
    const [, attr, val] = m;
    const vals = attr === 'srcset' ? val.split(',').map(x => x.trim().split(/\s+/)[0]) : [val];
    for (const v of vals) {
      if (!v || /^(https?:|tel:|mailto:|data:)/.test(v)) continue;
      if (v.startsWith('#')) { if (!seen.has(v.slice(1))) err(`${f}: #${v.slice(1)} has no target on the page`); continue; }
      const u = new URL(v.replace(/&amp;/g, '&'), 'http://site' + url);
      if (/index\.html/.test(v)) err(`${f}: internal href with index.html: ${v}`);
      const p = decodeURIComponent(u.pathname);
      if (p.endsWith('/')) {
        const target = BY_URL.get(p);
        if (!target) { if (!p.startsWith('/b/') && fs.existsSync(path.join(ROOT, p, 'index.html'))) continue; err(`${f}: link to a page that is not generated: ${v}`); continue; }
        if (u.hash && !idsOf(OUT.get(target)).includes(u.hash.slice(1))) err(`${f}: ${v} has no target`);
        continue;
      }
      if (p.startsWith('/assets/photos/tx/')) continue;
      if (!fs.existsSync(path.join(ROOT, p))) err(`${f}: missing asset ${p}`);
    }
  }
}
const chromes = PAGES.filter(pg => pg.key !== 'notFound').map(pg => ({ pg, c: chromeOf(OUT.get(pg.file), urlOf(pg.file)) }));
chromes.forEach(({ pg, c }) => { if (c !== chromes[0].c) { err(`${pg.file}: chrome differs from ${chromes[0].pg.file}`); if (process.env.BUILD_B_DEBUG) { const x = c.split('\n'), y = chromes[0].c.split('\n'); const n = x.findIndex((l, i) => l !== y[i]); console.error(x[n] + '\n' + y[n]); } } });

const manifest = JSON.stringify(PAGES.map(pg => ({ key: pg.key, path: urlOf(pg.file), title: pg.title, description: pg.desc, h1: pg.h1,
  chromeHash: pg.key === 'notFound' ? null : sha1(chromeOf(OUT.get(pg.file), urlOf(pg.file))).slice(0, 12) })), null, 2) + '\n';

// Nothing in B may lead back to the practice's current website: not the pages, nor the scripts that build links at runtime
for (const [file, html] of OUT) if (/idealpodiatry/i.test(html)) err(`${file} mentions idealpodiatry`);
for (const f of ['b/b.js', 'b/b-data.js', 'data.js']) if (/idealpodiatry/i.test(fs.readFileSync(path.join(ROOT, f), 'utf8'))) err(`${f} mentions idealpodiatry`);
if (errors.length) { errors.forEach(e => console.error('build-b: ERROR ' + e)); process.exit(1); }

/* ---------- write or check ---------- */
if (CHECK) {
  let drift = 0;
  for (const [file, html] of OUT) {
    const p = path.join(ROOT, file);
    if (!fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== html) { console.log(`build-b: DRIFT ${file}`); drift++; }
  }
  if (drift) process.exit(1);
  console.log(`build-b: check ok (${OUT.size} files)`);
} else {
  for (const [file, html] of OUT) { const p = path.join(ROOT, file); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, html); }
  fs.writeFileSync(path.join(HERE, 'manifest.json'), manifest);
  console.log(`build-b: wrote ${OUT.size} files`);
}
