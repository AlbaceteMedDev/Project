#!/usr/bin/env node
/* Direction C page generator ("The step that becomes the map"). Zero dependencies.
   node tools/build-c/build.js           writes c/index.html
   node tools/build-c/build.js --check   builds in memory and compares with c/index.html (exit 1 on drift)
   Sources: data.js and b/b-data.js (read only, one vm context, as tools/build-b does), c/foot/still.json
   (hotspot positions on the still render), and the files under c/ that get fingerprinted (c.css, c.js, foot3d.js).
   Direction C is one page and links to nothing outside it except booking, Google reviews and phone numbers:
   a treatment opens in place (#tx-<slug>), and doctors, reviews, insurance, booking and offices are sections of the page. */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '../..');
const CHECK = process.argv.includes('--check');
const errors = [];
const err = m => errors.push(m);
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = p => fs.existsSync(path.join(ROOT, p));
const fp = p => crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, p))).digest('hex').slice(0, 8);

/* ---------- data ---------- */
const ctx = vm.createContext({});
vm.runInContext(read('data.js'), ctx, { filename: 'data.js' });
vm.runInContext(read('b/b-data.js'), ctx, { filename: 'b/b-data.js' });
const D = vm.runInContext('({SERVICES, CATS, ZONES, DOCTORS, LOCATIONS, INSURANCE, REVIEWS, B_TX, B_DOC_SLUG, B_OFF_NAME, B_TAG_TEXT, B_HONOURS})', ctx);
const { SERVICES, CATS, ZONES, DOCTORS, LOCATIONS, INSURANCE, REVIEWS, B_TX, B_DOC_SLUG, B_OFF_NAME, B_TAG_TEXT, B_HONOURS } = D;
const svc = id => SERVICES.find(s => s.id === id);
const STILL = JSON.parse(read('c/foot/still.json'));

/* ---------- checks ---------- */
ZONES.forEach(z => z.tx.forEach(id => { if (!svc(id)) err(`zone ${z.id}: unknown treatment ${id}`); }));
SERVICES.forEach(s => { if (!B_TX[s.id]) err(`no B_TX entry for ${s.id}`); });
SERVICES.forEach(s => { if (B_TX[s.id] && !/^[a-z0-9-]+$/.test(B_TX[s.id].slug)) err(`bad slug for ${s.id}`); });
if (!REVIEWS.length) err('no reviews');
if (!INSURANCE.length) err('no insurance plans');
ZONES.filter(z => z.id !== 'skin').forEach(z => { if (!STILL.pins[z.id]) err(`still.json has no pin for ${z.id}`); });
['c/c.css', 'c/c.js', 'c/foot3d.js', 'c/foot/foot.bin', 'c/foot/foot.json', 'c/foot/foot-tex.webp', 'c/foot/foot-tex.jpg', 'c/foot/still.webp', 'c/foot/still.png',
 'c/media/step-960.mp4', 'c/media/step-1280.mp4', 'c/media/first-800.webp', 'c/media/first-1600.webp', 'c/media/first-1600.jpg', 'c/media/last-800.webp', 'c/media/last-1600.webp', 'c/media/last-1600.jpg']
  .forEach(p => { if (!exists(p)) err(`missing ${p}`); });
SERVICES.forEach(s => B_TX[s.id] && ['-sq160.webp', '-sq160.jpg', '-p448.webp', '-p448.jpg'].forEach(sz => { if (!exists('assets/' + B_TX[s.id].img + sz)) err(`missing photo ${B_TX[s.id].img}${sz}`); }));
// stop here on bad data, before any template reads it
if (errors.length) { console.error('build-c: ' + errors.join('\nbuild-c: ')); process.exit(1); }

/* ---------- helpers ---------- */
const t = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const a = s => t(s).replace(/"/g, '&quot;');
const pad = n => String(n).padStart(2, '0');
const tel = p => 'tel:+1' + p.replace(/\D/g, '');
const ARR = '<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
const ARR_UP = '<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5 4h7v7"/></svg>';
const PHONE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>';
const NEWTAB = '<span class="sr"> (opens in a new tab)</span>';
const BOOK_URL = 'https://bookedin.com/book/ideal-foot-and-ankle-group';
const ZOCDOC_URL = 'https://www.zocdoc.com/booking-link/practice/ideal-foot-and-ankle-group-28722';
const GOOGLE_REVIEWS = 'https://maps.google.com/?cid=10902136101865305212';
const officeName = l => B_OFF_NAME[l.id] || l.name;
const txId = id => `tx-${B_TX[id].slug}`;
const txHref = id => `#${txId(id)}`;
const photo = (id, sz) => `../assets/${B_TX[id].img}${sz}`;
const docRole = d => B_HONOURS.includes((d.tags || [])[0]) ? 'Podiatrist' : ((d.tags || [])[0] || 'Podiatrist');
const docPills = d => { const tags = d.tags || []; return (B_HONOURS.includes(tags[0]) ? tags : tags.slice(1)).map(x => B_TAG_TEXT[x] || x); };
const astoria = LOCATIONS.find(l => l.id === 'astoria');

/* ---------- pieces ---------- */
const zoneNo = {};
ZONES.forEach((z, i) => { zoneNo[z.id] = pad(i + 1); });

const zoneButtons = ZONES.map(z => `        <li><button class="zb" type="button" data-zone="${z.id}" aria-pressed="false" aria-controls="zone-${z.id}"><span class="zb-n" aria-hidden="true">${zoneNo[z.id]}</span><span class="zb-l">${t(z.label)}</span></button></li>`).join('\n');

const pins = ZONES.filter(z => z.id !== 'skin').map(z => {
  const p = STILL.pins[z.id];
  const back = p.front > .05 ? '' : '1';
  return `          <button class="pin${back ? ' is-back' : ''}" type="button" tabindex="-1" aria-hidden="true" data-zone="${z.id}" data-x="${p.x}" data-y="${p.y}"${back ? ' data-back="1"' : ''} style="--x:${p.x}%;--y:${p.y}%">${zoneNo[z.id]}</button>`;
}).join('\n');

const txRow = id => {
  const s = svc(id);
  return `            <li><a class="zp-tx" href="${txHref(id)}"><picture><source srcset="${photo(id, '-sq160.webp')}" type="image/webp"><img src="${photo(id, '-sq160.jpg')}" alt="" width="160" height="160" loading="lazy" decoding="async"></picture><span class="zp-tx-t"><span class="zp-tx-n">${t(s.name)}</span><span class="zp-tx-s">${t(s.short)}</span></span>${ARR}</a></li>`;
};

// the same rules as Direction B (TRU-07, TRU-08, TRU-13): tests apart, surgery last, no circular "It could be" items
const txOf = ids => { const s = ids.filter(id => svc(id).cat !== 'dx'); return [...s.filter(id => svc(id).cat !== 'surgery'), ...s.filter(id => svc(id).cat === 'surgery')]; };
const conds = z => z.conditions.filter(c => { const k = c.trim().toLowerCase(), l = z.label.trim().toLowerCase(); return k !== l && k !== l + ' pain' && k !== 'foot pain'; });
const zonePanels = ZONES.map(z => {
  const tx = txOf(z.tx), dx = z.tx.filter(id => svc(id).cat === 'dx');
  return `        <article class="zp" id="zone-${z.id}" aria-labelledby="zone-${z.id}-h" data-zone="${z.id}">
          <p class="zp-n" aria-hidden="true">${zoneNo[z.id]}</p>
          <h3 id="zone-${z.id}-h" tabindex="-1">${t(z.label)}</h3>
          <p class="zp-desc">${t(z.desc)}</p>
          <h4>It could be</h4>
          <ul class="zp-cond">${conds(z).map(c => `<li>${t(c)}</li>`).join('')}</ul>
          <h4>How we treat it</h4>
          <ul class="zp-list">
${tx.map(txRow).join('\n')}
          </ul>${dx.length ? `
          <h4>Tests in the office</h4>
          <ul class="zp-list">
${dx.map(txRow).join('\n')}
          </ul>` : ''}
        </article>`;
}).join('\n');

const care = Object.entries(CATS).map(([cat, label]) => {
  const items = SERVICES.filter(s => s.cat === cat);
  return `      <section class="care-cat" aria-labelledby="cat-${cat}">
        <h3 id="cat-${cat}">${t(label)}</h3>
        <ul class="care-list">
${items.map(s => `          <li><a class="care-row" href="${txHref(s.id)}" data-tx="${s.id}"><picture><source srcset="${photo(s.id, '-sq160.webp')}" type="image/webp"><img src="${photo(s.id, '-sq160.jpg')}" alt="" width="160" height="160" loading="lazy" decoding="async"></picture><span class="care-name">${t(s.name)}</span><span class="care-short">${t(s.short)}</span>${ARR}</a></li>`).join('\n')}
        </ul>
      </section>`;
}).join('\n');

// Data for the large photo that follows the hovered or focused treatment (desktop only)
const careData = Object.fromEntries(SERVICES.map(s => [s.id, { n: s.name, w: photo(s.id, '-p448.webp'), j: photo(s.id, '-p448.jpg'), alt: B_TX[s.id].alt, il: !!B_TX[s.id].illustrative_caption }]));
const first = SERVICES[0];

const docs = DOCTORS.map(d => `        <li class="doc" id="dr-${a(B_DOC_SLUG(d))}">
          <span class="doc-mono" aria-hidden="true">${t(d.initials)}</span>
          <h3>Dr. ${t(d.name)}, ${t(d.cred)}</h3>
          <p class="doc-role">${t(docRole(d))}</p>
          <p class="doc-bio">${t(d.bio)}</p>
          <ul class="doc-tags">${docPills(d).map(x => `<li>${t(x)}</li>`).join('')}</ul>${d.full && d.full.length ? `
          <details class="doc-more">
            <summary>Background<span class="sr">: Dr. ${t(d.name)}</span></summary>
            <ul>${d.full.map(x => `<li>${t(x)}</li>`).join('')}</ul>
          </details>` : ''}
        </li>`).join('\n');

const offices = LOCATIONS.map(l => `        <li class="off">
          <h3>${t(officeName(l))}</h3>
          <p class="off-tag">${t(l.tag)}</p>
          <p class="off-addr">${t(l.street)}<br>${t(l.city)}</p>
          <a class="off-tel" href="${tel(l.phone)}">${PHONE}<span><span class="sr">Call ${t(officeName(l))} at </span>${t(l.phone)}</span></a>
        </li>`).join('\n');

const reviews = REVIEWS.map(r => `        <li><blockquote class="rev"><p>${t(r.q)}</p><footer>${t(r.n)}</footer></blockquote></li>`).join('\n');
const plans = INSURANCE.map(p => `<li>${t(p)}</li>`).join('');

// The footer's sentence about the treatment photos, repeated inside the opened details, where the footer is out of reach
const PHOTO_NOTE = 'The treatment photographs are AI-generated illustrations and do not show actual patients, staff or offices.';
// One treatment, as on its Direction B page: opened in place over the page (c.js), or read in the list at the end without JavaScript
const sheet = s => {
  const id = s.id, h = txId(id), zones = ZONES.filter(z => z.tx.includes(id));
  return `      <article class="sheet" id="${h}" aria-labelledby="${h}-h" data-tx="${id}">
        <div class="sheet-head">
          <p class="kicker"><span>${t(CATS[s.cat])}</span></p>
          <h3 id="${h}-h" tabindex="-1">${t(s.name)}</h3>
          <p class="sheet-lead">${t(s.lead || s.short)}</p>${s.chips && s.chips.length ? `
          <ul class="sheet-chips">${s.chips.map(c => `<li>${t(c)}</li>`).join('')}</ul>` : ''}
          <div class="ctas">
            <a class="btn btn-ink" href="${BOOK_URL}" target="_blank" rel="noopener">Book online${NEWTAB} ${ARR_UP}</a>
            <a class="btn btn-line" href="${tel(astoria.phone)}">${PHONE}<span>Call ${t(officeName(astoria))}</span> <span class="nw">${t(astoria.phone)}</span></a>
          </div>
        </div>
        <figure class="sheet-photo">
          <picture><source srcset="${photo(id, '-p448.webp')}" type="image/webp"><img src="${photo(id, '-p448.jpg')}" alt="${a(B_TX[id].alt)}" width="448" height="560" loading="lazy" decoding="async"></picture>${B_TX[id].illustrative_caption ? `
          <figcaption>Illustrative photo</figcaption>` : ''}
        </figure>
        <div class="sheet-body">${s.facts && s.facts.length ? `
          <dl class="sheet-facts">${s.facts.map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${t(v)}</dd></div>`).join('')}</dl>` : ''}${s.treats && s.treats.length ? `
          <h4>${s.cat === 'dx' ? 'Used to check for' : 'Helps with'}</h4>
          <ul class="sheet-pills">${s.treats.map(x => `<li>${t(x)}</li>`).join('')}</ul>` : ''}${s.steps && s.steps.length ? `
          <h4>What to expect</h4>
          <ol class="sheet-steps">${s.steps.map((x, n) => `<li><span class="n" aria-hidden="true">${pad(n + 1)}</span><p>${t(x)}</p></li>`).join('')}</ol>` : ''}${s.note ? `
          <p class="sheet-note">${t(s.note)}</p>` : ''}${zones.length ? `
          <h4>Areas of the foot</h4>
          <ul class="sheet-zones">${zones.map(z => `<li><a href="#map" data-goto-zone="${a(z.id)}"><span class="zb-n" aria-hidden="true">${zoneNo[z.id]}</span>${t(z.label)}</a></li>`).join('')}</ul>` : ''}
          <p class="sheet-ai">${t(PHOTO_NOTE)}</p>
          <a class="link-arrow sheet-back" href="#care">All treatments ${ARR}</a>
        </div>
      </article>`;
};
const sheets = SERVICES.map(sheet).join('\n');

// Office phones the header Call button can switch to (B stores the visitor's office in localStorage as ifa-b-office)
const phones = Object.fromEntries(LOCATIONS.map(l => [l.id, { n: officeName(l), p: l.phone }]));

/* ---------- page ---------- */
const v = { css: fp('c/c.css'), js: fp('c/c.js'), gl: fp('c/foot3d.js') };
const html = `<!DOCTYPE html>
<!-- Generated by tools/build-c/build.js. Edit the source there. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Ideal Foot &amp; Ankle Group | Podiatry in Queens, Long Island &amp; Manhattan</title>
<meta name="description" content="Podiatrists and foot &amp; ankle surgeons in Astoria, Floral Park and Midtown Manhattan. Heel pain, custom orthotics, minimally invasive surgery, sports injuries and more.">
<meta name="theme-color" content="#10251F">
<link rel="icon" type="image/png" href="../assets/favicon.png">
<link rel="preload" as="image" href="media/first-800.webp" type="image/webp" media="(max-width: 699px)" fetchpriority="high">
<link rel="preload" as="image" href="media/first-1600.webp" type="image/webp" media="(min-width: 700px)" fetchpriority="high">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Literata:ital,opsz,wght@0,7..72,300..600;1,7..72,300..400&amp;family=Public+Sans:ital,wght@0,400..700;1,400..700&amp;display=swap" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Literata:ital,opsz,wght@0,7..72,300..600;1,7..72,300..400&amp;family=Public+Sans:ital,wght@0,400..700;1,400..700&amp;display=swap"></noscript>
<style>
@font-face { font-family: 'Literata Fallback'; src: local('Georgia'); size-adjust: 107.7%; ascent-override: 109.3%; descent-override: 28.6%; line-gap-override: 0%; }
@font-face { font-family: 'Public Sans Fallback'; src: local('Arial'), local('Roboto'); size-adjust: 104.9%; ascent-override: 90.6%; descent-override: 21.4%; line-gap-override: 0%; }
</style>
<link rel="stylesheet" href="./c.css?v=${v.css}">
<script>(function(d){d.classList.add('js');var m=function(q){try{return matchMedia(q).matches}catch(e){return false}};var c=navigator.connection;if(m('(prefers-reduced-motion: reduce)'))d.dataset.motion='reduce';if(c&&c.saveData)d.dataset.data='save';document.addEventListener('DOMContentLoaded',function(){d.classList.contains('tx-ready')||d.classList.add('no-dialog')})})(document.documentElement)</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>

<header class="top" id="top">
  <div class="wrap top-row">
    <a class="brand" href="./" aria-current="page" aria-label="Ideal Foot &amp; Ankle Group, home"><img src="../assets/logo.png" alt="" width="406" height="167"></a>
    <nav class="top-nav" aria-label="Main">
      <a href="#care">Treatments</a>
      <a href="#map">Where it hurts</a>
      <a href="#team">Doctors</a>
      <a href="#offices">Offices</a>
    </nav>
    <div class="top-actions">
      <a class="btn btn-line top-call" id="callBtn" href="${tel(astoria.phone)}">${PHONE}<span class="call-l">Call<span class="call-n" id="callName"> ${t(officeName(astoria))}</span></span><span class="call-p" id="callPhone">${t(astoria.phone)}</span></a>
      <a class="btn btn-ink" href="#book"><span>Book<span class="book-x"> a visit</span></span></a>
    </div>
  </div>
</header>

<main id="main" tabindex="-1">
<section class="film" id="film" aria-labelledby="filmTitle">
  <div class="film-media">
    <picture class="film-poster">
      <source media="(max-width: 699px)" srcset="media/first-800.webp" type="image/webp">
      <source srcset="media/first-1600.webp" type="image/webp">
      <img src="media/first-1600.jpg" alt="Legs in cream linen trousers and white sneakers mid-stride on a sunlit Manhattan crosswalk." width="1600" height="900" fetchpriority="high" decoding="async">
    </picture>
    <img class="film-end" id="filmEnd" alt="" width="1600" height="900" decoding="async" hidden data-s="media/last-800.webp" data-l="media/last-1600.webp" data-j="media/last-1600.jpg">
    <video class="film-video" id="filmVideo" muted playsinline preload="none" aria-hidden="true" tabindex="-1" data-s="media/step-960.mp4" data-l="media/step-1280.mp4"></video>
    <div class="film-bar">
      <button class="chip-btn" id="filmPlay" type="button" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-pause" d="M9 6v12M15 6v12"/><path class="i-play" d="M8 5.5 19 12 8 18.5z"/></svg><span id="filmPlayL">Play film</span></button>
      <button class="chip-btn" id="filmSkip" type="button" hidden>Skip intro</button>
    </div>
    <p class="film-credit">AI-generated film. Not a patient, doctor or office of the practice.</p>
    <p class="sr" id="filmStatus" role="status" aria-live="polite"></p>
  </div>
  <div class="film-copy">
    <p class="kicker"><span><span class="nw">Foot &amp; ankle specialists</span> · <span class="nw">Queens</span> · <span class="nw">Long Island</span> · <span class="nw">Manhattan</span></span></p>
    <h1 id="filmTitle" tabindex="-1"><span class="ln">Move better.</span> <em class="ln">Live fully.</em></h1>
    <p class="film-lede">Podiatrists and foot &amp; ankle surgeons in Astoria, Floral Park and Midtown Manhattan. Heel pain, custom orthotics, minimally invasive surgery, sports injuries and more.</p>
    <div class="ctas">
      <a class="btn btn-gold btn-lg" href="#map">Find where it hurts ${ARR}</a>
      <a class="btn btn-line btn-lg" href="#book">Book a visit</a>
    </div>
    <a class="film-cue" href="#map"><span>Follow the step</span><i aria-hidden="true"></i></a>
  </div>
</section>

<section class="map" id="map" aria-labelledby="mapTitle">
  <div class="wrap">
    <header class="map-head">
      <p class="kicker kicker-lt"><span>The step becomes the map</span></p>
      <h2 id="mapTitle" class="h-display">Where does it <em>hurt?</em></h2>
      <p class="map-lede">Choose a spot on the foot or an area from the list. You'll see what it could be and how we treat it. A guide, not a diagnosis.</p>
    </header>
    <div class="map-grid">
      <ul class="zones" id="zones" aria-label="Areas of the foot">
${zoneButtons}
      </ul>
      <div class="stage-col">
        <div class="stage" id="stage">
          <picture><source srcset="foot/still.webp" type="image/webp"><img class="stage-still" src="foot/still.png" alt="" width="${STILL.w}" height="${STILL.h}" loading="lazy" decoding="async"></picture>
          <canvas class="stage-gl" id="footGl" aria-hidden="true"></canvas>
          <picture class="stage-step" aria-hidden="true">
            <source media="(max-width: 699px)" srcset="media/last-800.webp" type="image/webp">
            <source srcset="media/last-1600.webp" type="image/webp">
            <img src="media/last-1600.jpg" alt="" width="1600" height="900" loading="lazy" decoding="async">
          </picture>
          <i class="stage-front" aria-hidden="true"></i>
          <div class="pins" id="pins">
${pins}
          </div>
        </div>
        <div class="stage-tools" role="group" aria-label="Foot view">
          <button class="chip-btn" type="button" id="turnL" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7 4 12l5 5M4 12h11a5 5 0 0 1 5 5"/></svg>Turn left</button>
          <button class="chip-btn" type="button" id="turnR" hidden>Turn right<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 7 5 5-5 5M20 12H9a5 5 0 0 0-5 5"/></svg></button>
          <button class="chip-btn" type="button" id="mapMotion" hidden>Pause motion</button>
          <p class="stage-hint" id="stageHint" hidden>Drag the foot to turn it.</p>
        </div>
      </div>
      <div class="panel" id="zonePanel">
        <div class="zp-intro" id="zpIntro">
          <p class="zp-n" aria-hidden="true">00</p>
          <h3>Choose an area</h3>
          <p>Tap a numbered point on the foot or an area in the list to see what it could be and how we treat it.<span id="zpIntro3d" hidden> The foot turns to show the area.</span></p>
        </div>
${zonePanels}
      </div>
    </div>
    <p class="sr" id="zoneStatus" role="status" aria-live="polite"></p>
  </div>
</section>

<section class="care" id="care" aria-labelledby="careTitle">
  <div class="wrap">
    <header class="sec-head">
      <p class="kicker"><span>Our specialties</span></p>
      <h2 id="careTitle" class="h-display">Care for every <em>step</em>.</h2>
      <p class="sec-lede">Choose a treatment to see what it helps with and what to expect.</p>
    </header>
    <div class="care-grid">
      <figure class="care-look" id="careLook" aria-hidden="true">
        <picture><source srcset="${photo(first.id, '-p448.webp')}" type="image/webp"><img src="${photo(first.id, '-p448.jpg')}" alt="" width="448" height="560" loading="lazy" decoding="async"></picture>
        <figcaption><span id="careLookN">${t(first.name)}</span><span class="illus" id="careLookI"${B_TX[first.id].illustrative_caption ? '' : ' hidden'}>Illustrative photo</span></figcaption>
      </figure>
      <div class="care-cats">
${care}
      </div>
    </div>
  </div>
</section>

<section class="team" id="team" aria-labelledby="teamTitle">
  <div class="wrap">
    <header class="sec-head">
      <p class="kicker"><span>Our doctors</span></p>
      <h2 id="teamTitle" class="h-display">Meet your <em>care team.</em></h2>
      <p class="sec-lede">Four podiatrists who take the time to listen. All four earned their degrees at the New York College of Podiatric Medicine.</p>
    </header>
    <ul class="docs">
${docs}
    </ul>
  </div>
</section>

<section class="voices" id="reviews" aria-labelledby="revTitle">
  <div class="wrap">
    <header class="sec-head">
      <p class="kicker"><span>Patient stories</span></p>
      <h2 id="revTitle" class="h-display">In their <em>words.</em></h2>
      <a class="link-arrow" href="${GOOGLE_REVIEWS}" target="_blank" rel="noopener">All reviews on Google${NEWTAB} ${ARR_UP}</a>
    </header>
    <div class="revs-scroll" role="region" aria-label="Patient reviews" tabindex="0">
      <ul class="revs">
${reviews}
      </ul>
    </div>
  </div>
</section>

<section class="visit" id="book" aria-labelledby="visitTitle">
  <div class="wrap">
    <header class="sec-head">
      <p class="kicker kicker-lt"><span>Book a visit</span></p>
      <h2 id="visitTitle" class="h-display">Take the next step <em>with us.</em></h2>
      <p class="sec-lede">Choose a time online, or call the office nearest you.</p>
      <div class="ctas">
        <a class="btn btn-gold btn-lg" href="${BOOK_URL}" target="_blank" rel="noopener">Book online${NEWTAB} ${ARR_UP}</a>
        <a class="btn btn-glass btn-lg" href="${ZOCDOC_URL}" target="_blank" rel="noopener">Book on Zocdoc${NEWTAB}</a>
      </div>
    </header>
    <div class="ins" id="insurance">
      <h3>Insurance we accept</h3>
      <ul class="ins-list">${plans}</ul>
      <p class="ins-note">Coverage varies by plan. Please call to confirm your benefits.</p>
    </div>
    <h3 class="offs-h" id="offices">Four New York offices</h3>
    <ul class="offs">
${offices}
    </ul>
  </div>
</section>

<section class="sheets" id="sheets" aria-labelledby="sheetsTitle">
  <div class="wrap">
    <h2 id="sheetsTitle" class="h-display">Treatment <em>details.</em></h2>
${sheets}
  </div>
</section>
</main>

<footer class="foot">
  <div class="wrap foot-row">
    <img src="../assets/logo.png" alt="Ideal Foot &amp; Ankle Group" width="406" height="167" loading="lazy">
    <nav aria-label="On this page">
      <a href="#care">Treatments</a>
      <a href="#map">Where it hurts</a>
      <a href="#team">Doctors</a>
      <a href="#reviews">Reviews</a>
      <a href="#insurance">Insurance</a>
      <a href="#offices">Offices</a>
      <a href="#book">Book a visit</a>
    </nav>
    <a class="to-top" href="#top">Back to top</a>
  </div>
  <div class="wrap">
    <p class="foot-note">The opening film, its stills and the 3D foot are AI-generated. They do not show the practice's patients, doctors, staff or offices, and the 3D foot is a surface model for pointing to an area, not an anatomical reference. ${t(PHOTO_NOTE)} This site is general information, not medical advice.</p>
  </div>
</footer>
<script type="application/json" id="cData">${JSON.stringify({ phones, care: careData, zones: Object.fromEntries(ZONES.map(z => [z.id, z.label])) }).replace(/</g, '\\u003c')}</script>
<script type="module" src="./c.js?v=${v.js}" data-gl="./foot3d.js?v=${v.gl}"></script>
<script nomodule>document.documentElement.classList.remove('js')</script>
</body>
</html>
`;

const hrefs = [...html.matchAll(/\shref="([^"]*)"/g)].map(m => m[1]);
const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
const OUT_OK = /^(#|tel:|\.\/c\.css|\.\.\/assets\/|media\/|foot\/|\.\/$|https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|bookedin\.com\/book\/|www\.zocdoc\.com\/booking-link\/|maps\.google\.com\/\?cid=))/;
hrefs.forEach(h => { if (!OUT_OK.test(h)) err(`link leaves the page: ${h}`); });
hrefs.filter(h => h.startsWith('#') && h.length > 1).forEach(h => { if (!ids.has(h.slice(1))) err(`no target for ${h}`); });
if (/\.\.\/b\/|idealpodiatry/i.test(html)) err('the page mentions ../b/ or idealpodiatry');
// the scripts the page runs must not build a way out either
for (const f of ['c/c.js', 'c/foot3d.js']) if (/\.\.\/b\/|idealpodiatry/i.test(fs.readFileSync(path.join(ROOT, f), 'utf8'))) err(`${f} mentions ../b/ or idealpodiatry`);
[...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]).forEach((x, i, all) => { if (all.indexOf(x) !== i) err(`duplicate id ${x}`); });
if (errors.length) { console.error('build-c: ' + errors.join('\nbuild-c: ')); process.exit(1); }
const out = path.join(ROOT, 'c/index.html');
if (CHECK) {
  const cur = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
  if (cur !== html) { console.error('build-c: c/index.html is out of date; run node tools/build-c/build.js'); process.exit(1); }
  console.log('build-c: c/index.html is up to date');
} else {
  fs.writeFileSync(out, html);
  console.log(`build-c: wrote c/index.html (${html.length} bytes)`);
}
