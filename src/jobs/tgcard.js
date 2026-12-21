// The picture posted with each job on the Telegram channel (src/jobs/telegram.js).
//
// 1200×630, the Nexora Ink dark look of the site's Open Graph card
// (src/og/card.js): the company's logo on a white tile and its name, the role
// in Newsreader, up to four facts (experience, CTC or pay, where, apply by),
// the role's tags, and the brand line that ends in the vermilion stop. Drawn
// with satori (MPL-2.0) into SVG and resvg (MPL-2.0) into PNG on our own
// server, fonts from @fontsource (OFL-1.1). Every fact comes from the opening
// itself (docs/jobs/README.md §5.8); a fact the employer did not give is left
// out, never guessed.
'use strict';

const fs = require('fs');
const path = require('path');

const W = 1200;
const H = 630;
const C = {
  bg: '#0D0E12',
  panel: '#16181E',
  panel2: '#1D2027',
  text: '#E8E9EC',
  text2: '#B7BAC1',
  text3: '#8B8F97',
  hair: '#2B2E34',
  stop: '#F75F4C',
  ok: '#4CC38A',
};

const ROOT = path.join(__dirname, '..', '..');
const font = (pkg, file) => fs.readFileSync(path.join(ROOT, 'node_modules', '@fontsource', pkg, 'files', file));
let fontsCache = null;
function fonts() {
  return (fontsCache ||= [
    { name: 'Inter', data: font('inter', 'inter-latin-400-normal.woff'), weight: 400, style: 'normal' },
    { name: 'Inter', data: font('inter', 'inter-latin-500-normal.woff'), weight: 500, style: 'normal' },
    { name: 'Inter', data: font('inter', 'inter-latin-600-normal.woff'), weight: 600, style: 'normal' },
    { name: 'Newsreader', data: font('newsreader', 'newsreader-latin-500-normal.woff'), weight: 500, style: 'normal' },
    // The rupee sign (and other currency signs) live in Inter's extended set.
    { name: 'InterExt', data: font('inter', 'inter-latin-ext-400-normal.woff'), weight: 400, style: 'normal' },
    { name: 'InterExt', data: font('inter', 'inter-latin-ext-600-normal.woff'), weight: 600, style: 'normal' },
  ]);
}

let markCache = null;
function mark() {
  if (markCache) return markCache;
  const svg = fs.readFileSync(path.join(ROOT, 'client', 'public', 'brand', 'ngmark-on-dark.svg'), 'utf8');
  return (markCache = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`);
}

const el = (type, style, children) => ({ type, props: children === undefined ? { style } : { style, children } });
const img = (src, w, h, style = {}) => ({ type: 'img', props: { src, width: w, height: h, style: { width: w, height: h, objectFit: 'contain', ...style } } });
const clip = (s, n) => {
  const t = String(s || '').replace(/\s+/g, ' ').trim();
  return t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t;
};
// Rupee and other symbols Inter carries; anything else is dropped rather than drawn as a box.
const safe = (s) => String(s || '').replace(/[^\u0020-\u024F\u2010-\u2027\u20A8-\u20B9\u00B7]/g, '');

/** The company's initials, for a company without a logo. */
function initials(name) {
  const words = String(name || '?')
    .replace(/\b(private|pvt|limited|ltd|inc|llc|llp|corp(oration)?|co|plc|gmbh|technologies|solutions)\b\.?/gi, ' ')
    .replace(/[^A-Za-z0-9 ]/g, ' ').trim().split(/\s+/).filter(Boolean);
  // One word ("100ms", "Okta"): its first two characters; more: the first letters of two.
  if (words.length === 1) return words[0].slice(0, 2).replace(/^(.)(.)$/, (_m, a, b) => a.toUpperCase() + b.toLowerCase());
  return ((words[0]?.[0] || '?') + (words[1]?.[0] || '')).toUpperCase();
}

/**
 * The element tree. `job`: { title, company, facts: [{ label, value }], tags: [], badge, logo }
 * where `logo` is a data URI or null.
 */
function tree(job) {
  const M = 56;
  const title = safe(clip(job.title, 120));
  const size = title.length > 80 ? 50 : title.length > 48 ? 58 : 66;
  const logoTile = el(
    'div',
    { width: 104, height: 104, borderRadius: 22, backgroundColor: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
    job.logo ? [img(job.logo, 76, 76)] : [el('div', { color: '#0D0E12', fontSize: 40, fontWeight: 600 }, initials(job.company))],
  );
  const facts = (job.facts || []).slice(0, 4);
  return el('div', { width: W, height: H, display: 'flex', backgroundColor: C.bg, fontFamily: 'Inter' }, [
    el('div', { display: 'flex', flexDirection: 'column', width: W - 2 * M, height: H - 2 * M, margin: M }, [
      // The company.
      el('div', { display: 'flex', alignItems: 'center', gap: 24 }, [
        logoTile,
        el('div', { display: 'flex', flexDirection: 'column', flexGrow: 1, minWidth: 0 }, [
          el('div', { color: C.text, fontSize: 34, fontWeight: 600, lineHeight: 1.15 }, safe(clip(job.company, 40))),
          job.sub ? el('div', { color: C.text3, fontSize: 24, marginTop: 6 }, safe(clip(job.sub, 60))) : null,
        ].filter(Boolean)),
        job.badge
          ? el('div', { display: 'flex', alignItems: 'center', gap: 10, padding: '10px 18px', borderRadius: 999, backgroundColor: C.panel2, color: C.text, fontSize: 22, fontWeight: 500 }, [
            el('div', { width: 10, height: 10, borderRadius: 5, backgroundColor: C.ok }),
            el('div', {}, safe(job.badge)),
          ])
          : null,
      ].filter(Boolean)),
      // The role.
      el('div', { display: 'flex', flexDirection: 'column', flexGrow: 1, justifyContent: 'center' }, [
        el('div', { color: C.text, fontSize: size, fontFamily: 'Newsreader', fontWeight: 500, lineHeight: 1.12, maxHeight: size * 1.12 * 2 + 4, overflow: 'hidden' }, title),
        job.tags?.length
          ? el('div', { display: 'flex', gap: 10, marginTop: 18 }, job.tags.slice(0, 4).map((t) => el('div', { color: C.text2, fontSize: 21, padding: '6px 14px', borderRadius: 999, backgroundColor: C.panel }, safe(clip(t, 22)))))
          : null,
      ].filter(Boolean)),
      // The facts.
      facts.length
        ? el('div', { display: 'flex', gap: 14, marginBottom: 26 }, facts.map((f) => el('div', { display: 'flex', flexDirection: 'column', flexGrow: 1, flexBasis: 0, minWidth: 0, padding: '16px 20px', borderRadius: 16, backgroundColor: C.panel }, [
          el('div', { color: C.text3, fontSize: 19, marginBottom: 6 }, f.label),
          el('div', { color: C.text, fontSize: 26, fontWeight: 600, lineHeight: 1.2 }, safe(clip(f.value, facts.length > 3 ? 18 : 24))),
        ])))
        : null,
      // The brand line.
      el('div', { display: 'flex', alignItems: 'center', gap: 14 }, [
        img(mark(), 34, 34),
        el('div', { color: C.text, fontSize: 22, fontWeight: 500 }, 'NexoraGuru Jobs'),
        el('div', { flexGrow: 1, height: 2, backgroundColor: C.hair, marginLeft: 6 }),
        el('div', { width: 12, height: 12, borderRadius: 6, backgroundColor: C.stop }),
        el('div', { color: C.text3, fontSize: 22, marginLeft: 6 }, 'nexoraguru.in/jobs'),
      ]),
    ].filter(Boolean)),
  ]);
}

/** A logo file as something satori can draw (PNG, JPEG or SVG), else null. */
function logoData(logo) {
  if (!logo?.file) return null;
  const type = String(logo.type || '').toLowerCase();
  if (!/^image\/(png|jpeg|jpg|svg\+xml)$/.test(type)) return null;
  try {
    const body = fs.readFileSync(logo.file);
    if (!body.length || body.length > 2e6) return null;
    return `data:${type};base64,${body.toString('base64')}`;
  } catch {
    return null;
  }
}

/** Render a job card to a PNG buffer. */
async function renderJobCard(job) {
  const { default: satori } = await import('satori');
  const { Resvg } = require('@resvg/resvg-js');
  let svg;
  try {
    svg = await satori(tree(job), { width: W, height: H, fonts: fonts() });
  } catch {
    // A logo satori cannot read: draw the initials instead.
    svg = await satori(tree({ ...job, logo: null }), { width: W, height: H, fonts: fonts() });
  }
  return new Resvg(svg, { fitTo: { mode: 'width', value: W } }).render().asPng();
}

module.exports = { renderJobCard, logoData, tree, initials, W, H };
