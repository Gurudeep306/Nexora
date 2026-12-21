// Jobs: cleaning a job description and splitting it into standard sections
// (docs/jobs/README.md §13.3, §17.3).
//
// The employer's words are never changed (§5.8 rule 3): cleaning drops only
// formatting (styles, fonts, empty boxes, scripts) and turns typed bullets into
// real lists. `wordsKept()` lets a test prove no word was lost.
'use strict';

const cheerio = require('cheerio');

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', bull: '•', middot: '·', rupee: '₹', trade: '™', reg: '®', copy: '©', euro: '€', pound: '£', zwj: '', zwnj: '' };

/** HTML entities → characters (Greenhouse sends its HTML escaped once more). */
function decodeEntities(s) {
  return String(s || '').replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') {
      const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m;
    }
    const v = NAMED[e.toLowerCase()];
    return v == null ? m : v;
  });
}

/** Text with tags removed and spacing tidied (for search, rules and pay/experience readers). */
function plainText(html) {
  const s = String(html || '');
  if (!/[<&]/.test(s)) return s;
  const $ = cheerio.load(`<div>${s}</div>`, null, false);
  $('script,style,noscript,template').remove();
  $('br').replaceWith('\n');
  $('p,div,li,h1,h2,h3,h4,h5,h6,tr,section,ul,ol').each((_, el) => { $(el).append('\n'); });
  return decodeEntities($.root().text()).replace(/[ \t\u00a0]+/g, ' ').replace(/\s*\n\s*/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

/* ── Sanitising (allowlist) ─────────────────────────────────────────────── */

const ALLOWED = new Set(['p', 'br', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'u', 'a', 'h2', 'h3', 'h4', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'blockquote', 'code', 'pre', 'sub', 'sup']);
const DROP_WITH_CONTENT = 'script,style,noscript,template,iframe,object,embed,svg,math,form,input,button,select,textarea,img,video,audio,picture,source,canvas,link,meta,head,title';
const RENAME = { h1: 'h2', h5: 'h4', h6: 'h4', strong: 'strong', b: 'strong', i: 'em' };

function safeHref(href) {
  // A link escaped twice ("…?v=X&amp;feature=…" inside the attribute) is read once more.
  const h = decodeEntities(String(href || '')).trim();
  if (/^https:\/\//i.test(h) || /^mailto:[^\s<>"]+$/i.test(h)) return h.slice(0, 2000);
  if (/^http:\/\//i.test(h)) return h.replace(/^http:/i, 'https:').slice(0, 2000);
  return null;
}

/**
 * Employer HTML → safe HTML: only the tags above, only `href` on links
 * (https or mailto), links get rel and target. Everything else is unwrapped
 * (its text kept) or, for active content, removed.
 */
function sanitize(html) {
  const src = decodeIfEscaped(String(html || ''));
  const $ = cheerio.load(`<div id="jr">${src}</div>`, null, false);
  $(DROP_WITH_CONTENT).remove();
  $('*').contents().filter((_, n) => n.type === 'comment').remove();
  // Work bottom-up so unwrapping a parent never skips a child.
  const all = $('*').toArray().reverse();
  for (const el of all) {
    const tag = el.tagName?.toLowerCase();
    if (!tag || (tag === 'div' && el.attribs?.id === 'jr' && !el.parent?.parent)) continue;
    const want = RENAME[tag] || tag;
    if (!ALLOWED.has(want)) {
      // Block-level wrappers become paragraphs' worth of breaks; inline ones vanish.
      const block = /^(div|section|article|header|footer|main|aside|nav|center|dl|dt|dd|figure|figcaption|span)$/.test(tag);
      const $el = $(el);
      if (block && tag !== 'span') $el.replaceWith(`${$el.html() || ''}<br>`);
      else $el.replaceWith($el.html() || '');
      continue;
    }
    const attrs = { ...el.attribs };
    for (const a of Object.keys(attrs)) delete el.attribs[a];
    if (want !== tag) el.tagName = want;
    if (want === 'a') {
      const href = safeHref(attrs.href);
      if (!href) { $(el).replaceWith($(el).html() || ''); continue; }
      el.attribs.href = href;
      el.attribs.rel = 'noopener noreferrer nofollow ugc';
      el.attribs.target = '_blank';
    }
    if ((want === 'td' || want === 'th') && /^\d{1,2}$/.test(attrs.colspan || '')) el.attribs.colspan = attrs.colspan;
  }
  decodeLeftoverEntities($);
  typedBullets($);
  let out = ($('#jr').first().html() || '').replace(/(&nbsp;|\u00a0)+/g, ' ');
  // Empty boxes left by the employer's editor (an empty bold inside an empty
  // heading inside an empty list item…): removed until nothing changes.
  for (let i = 0; i < 4; i++) {
    const before = out;
    out = out
      .replace(/<(strong|em|u|b|i|sub|sup|code)>\s*<\/\1>/gi, '')
      .replace(/<(p|h2|h3|h4|li|blockquote)>\s*(<br\s*\/?>\s*)*<\/\1>/gi, '')
      .replace(/<(ul|ol)>\s*<\/\1>/gi, '');
    if (out === before) break;
  }
  out = out.replace(/(<br\s*\/?>\s*){3,}/gi, '<br><br>').trim();
  return out;
}

// Lines typed with "•", "-", "*", "▪", "◦" or "→" in front, two or more in a
// row inside one paragraph, become a real list. The words stay as they are;
// only the typed bullet character goes (it is formatting, not a word).
const BULLET = /^\s*(?:[•·▪◦●○■□➢➤►▶→*]|-(?=\s)|–(?=\s))\s*/;
function typedBullets($) {
  $('p').each((_, el) => {
    const $el = $(el);
    const html = $el.html() || '';
    const lines = html.split(/<br\s*\/?>/i);
    const text = (h) => cheerio.load(`<i>${h}</i>`, null, false).root().text();
    const marked = lines.map((l) => BULLET.test(text(l)));
    if (marked.filter(Boolean).length < 2) return;
    // Leading unmarked lines stay a paragraph; each bullet run becomes a list.
    let out = '';
    let list = [];
    const flushList = () => {
      if (list.length) out += `<ul>${list.map((l) => `<li>${l}</li>`).join('')}</ul>`;
      list = [];
    };
    let para = [];
    const flushPara = () => {
      const t = para.join('<br>').trim();
      if (t) out += `<p>${t}</p>`;
      para = [];
    };
    lines.forEach((l, i) => {
      if (marked[i]) {
        flushPara();
        list.push(l.replace(/^((?:\s|<[^>]+>)*)\s*(?:[•·▪◦●○■□➢➤►▶→*]|-(?=\s)|–(?=\s))\s*/, '$1').trim());
      } else if (list.length && !text(l).trim()) {
        // a blank line inside a list run
      } else {
        flushList();
        para.push(l);
      }
    });
    flushList();
    flushPara();
    $el.replaceWith(out);
  });
}

// Greenhouse's `content` is HTML escaped once: "&lt;p&gt;".
// Some job systems send the description escaped twice ("&amp;lt;p&amp;gt;"), or
// real HTML around escaped HTML ("<div>&lt;p&gt;…"). Unwrap until the tags are
// real, at most three times; a page that merely mentions "&lt;div&gt;" in a
// sentence keeps it, because then real tags already outnumber escaped ones.
const ESCAPED_TAG = /&(?:amp;)*lt;\/?(?:p|div|span|br|ul|ol|li|b|strong|i|em|u|h[1-6]|table|tr|td|th|a|section|font)\b[^&]{0,200}?&(?:amp;)*gt;/gi;
const REAL_TAG = /<\/?(?:p|div|span|br|ul|ol|li|b|strong|i|em|u|h[1-6]|table|tr|td|th|a|section|font)\b[^>]*>/gi;
function decodeIfEscaped(s) {
  let out = s;
  for (let i = 0; i < 3; i++) {
    const escaped = (out.match(ESCAPED_TAG) || []).length;
    if (!escaped) break;
    const real = (out.match(REAL_TAG) || []).length;
    // Mostly escaped: decode the whole text once more and look again.
    if (escaped >= 2 && escaped >= real / 2) out = decodeEntities(out.replace(/&amp;(?=(?:amp;)*(?:lt|gt|quot|#\d+|#x[0-9a-f]+|[a-z]+);)/gi, '&'));
    else break;
  }
  return decodeEscapedIsland(out);
}

// Real HTML with one escaped block inside it (Thoughtworks adds its "Responsible
// use of AI" note as "&lt;h2&gt;…&lt;/h2&gt;&lt;div&gt;…" after real paragraphs):
// three or more escaped tags, a closing one among them, decode just that stretch.
function decodeEscapedIsland(s) {
  const hits = [...s.matchAll(ESCAPED_TAG)];
  if (hits.length < 3 || !hits.some((m) => /&(?:amp;)*lt;\//i.test(m[0]))) return s;
  const from = hits[0].index;
  const to = hits[hits.length - 1].index + hits[hits.length - 1][0].length;
  const island = s.slice(from, to).replace(/&amp;(?=(?:amp;)*(?:lt|gt|quot|#\d+|#x[0-9a-f]+|[a-z]+);)/gi, '&');
  return s.slice(0, from) + decodeEntities(island) + s.slice(to);
}

// Text whose entities were escaped twice by the job system ("India&amp;#39;s",
// "Analytics &amp;amp; Data") shows the code: read such text once more.
const LEFTOVER_ENTITY = /&(?:amp|quot|apos|nbsp|lt|gt|#\d{2,5}|#x[0-9a-f]{2,4});/i;
function decodeLeftoverEntities($) {
  $('*').contents().each((_, n) => {
    if (n.type === 'text' && LEFTOVER_ENTITY.test(n.data || '')) n.data = decodeEntities(n.data);
  });
}

/* ── Structure: standard sections ───────────────────────────────────────── */

// Standard sections a job description is shown under, with the headings that
// map to each. Checked by tests/jobs-text.test.js. Order is display order.
const SECTIONS = [
  ['company', 'About the company', /^(about|who we are|about us|our (company|story|mission)|company (overview|description)|the company|life at|why join|why work|about the (team|company|organi[sz]ation)|our team)\b/i],
  ['role', 'About the role', /^(about (the|this) (role|job|position|opportunity)|the role|role (overview|summary|description)|job (summary|description|overview|purpose)|position (summary|overview)|overview|summary|the opportunity|your role|what this role|in this role|the position|opportunity)\b/i],
  ['do', "What you'll do", /^(what you('| wi)ll (do|be doing|work on)|responsibilit|key responsibilit|roles? (and|&) responsibilit|your (impact|responsibilit|day)|duties|job responsibilit|what you will do|you will|day[- ]to[- ]day|what does the role|key (accountabilit|result)|in this role you)/i],
  ['need', "What we're looking for", /^((minimum|basic|key|job|technical|core|must[- ]have) (requirements?|qualifications?)|what you('| wi)?ll? need|what you need|requirements?|what (we('| a)re|we are) looking for|qualifications?|minimum qualif|basic qualif|required (skills|qualif|experience)|must[- ]have|who you are|what you('| wi)ll (need|bring)|you (have|bring|should have|will need)|skills (and|&) (experience|qualif)|desired (skills|profile)|candidate profile|what we need|about you|you('re| are)|ideal candidate|key skills|skills required|technical skills|experience required)/i],
  ['nice', 'Nice to have', /^(nice[- ]to[- ]have|preferred (qualif|skills|experience)|bonus|good to have|plus(es)?|it would be great|extra credit|additional (qualif|skills)|desirable)/i],
  ['stack', 'Tech stack', /^(tech(nology)? stack|our stack|tools (and|&) technolog|technologies|stack)\b/i],
  ['eligibility', 'Eligibility', /^(eligibility|who can apply|educational qualif|education|academic|batch|graduation year)/i],
  ['pay', 'Pay and benefits', /^(compensation|salary|pay|benefits|perks|what we offer|what('s| is) in it for you|why you('ll| will) love|total rewards|ctc|stipend|we offer)/i],
  ['location', 'Location and work mode', /^(location|work (location|mode|arrangement|model)|where you('ll| will) work|remote)/i],
  ['process', 'Hiring process', /^(hiring|interview|selection|recruitment) process|^(our (hiring|interview) process|how we hire|what to expect|next steps|the process)/i],
  ['apply', 'How to apply', /^(how to apply|to apply|application process|apply)/i],
  ['legal', 'Equal opportunity and notices', /^(equal (employment )?opportunit|eeo|diversity|accommodation|privacy|disclaimer|notice to|fraud|beware|e-?verify|pay transparency|california|applicants with disabilit)/i],
];

const headingText = (s) => decodeEntities(String(s || '')).replace(/\s+/g, ' ').replace(/[:：\-–—]+\s*$/, '').trim();

/** Which standard section a heading belongs to, or null (kept as "other"). */
function sectionOf(heading) {
  const h = headingText(heading).replace(/^[^a-z0-9]+/i, '');
  // The bare "About …" of the company is tried last, so "About the role" wins.
  for (const [id, , re] of SECTIONS) if (id !== 'company' && re.test(h)) return id;
  if (SECTIONS[0][2].test(h)) return 'company';
  return null;
}

/**
 * Safe HTML → [{ id, title, heading, html }] in the original order. Headings
 * are real headings, bold-only paragraphs, or short lines ending in ":".
 * A part before any heading is the role section (or "intro" if it names the
 * company). Nothing is dropped: unknown headings keep their own words (id "other").
 */
function structure(safeHtml) {
  const $ = cheerio.load(`<div id="jr">${safeHtml}</div>`, null, false);
  const body = $('#jr').first();
  const parts = [];
  let cur = { heading: null, nodes: [] };
  const flush = () => { if (cur.nodes.length || cur.heading) parts.push(cur); };
  const isHeadingEl = (el) => {
    const tag = el.tagName?.toLowerCase();
    if (/^h[2-4]$/.test(tag)) return true;
    if (tag !== 'p') return false;
    const $el = $(el);
    const text = $el.text().trim();
    if (!text || text.length > 90) return false;
    const strongText = $el.find('strong').text().trim();
    if (strongText && strongText.length >= text.length - 2) return true;
    // A standalone line in capitals ("JOB DESCRIPTION", "QUALIFICATIONS").
    const letters = text.replace(/[^\p{L}]/gu, '');
    if (letters.length >= 4 && letters === letters.toUpperCase() && letters !== letters.toLowerCase() && text.split(/\s+/).length <= 6) return true;
    return /[:：]$/.test(text) && text.split(/\s+/).length <= 9;
  };
  for (const el of body.contents().toArray()) {
    if (el.type === 'text' && !$(el).text().trim()) continue;
    if (el.type === 'tag' && isHeadingEl(el)) {
      flush();
      cur = { heading: headingText($(el).text()), nodes: [] };
      continue;
    }
    cur.nodes.push($.html(el));
  }
  flush();
  const out = [];
  for (const p of parts) {
    const html = p.nodes.join('').replace(/^(\s*<br\s*\/?>)+|(<br\s*\/?>\s*)+$/gi, '').trim();
    if (!html && !p.heading) continue;
    const id = p.heading ? sectionOf(p.heading) || 'other' : 'intro';
    const std = SECTIONS.find((s) => s[0] === id);
    out.push({ id, title: std ? std[1] : p.heading || 'About the role', heading: p.heading, html });
  }
  // Merge a heading with no body into the next part (a heading line followed by a list in another wrapper).
  for (let i = out.length - 2; i >= 0; i--) {
    if (!out[i].html && out[i + 1]) {
      out[i].html = out[i + 1].html;
      out.splice(i + 1, 1);
    }
  }
  return out;
}

/** Every word of `a`, as a sorted multiset — used to prove cleaning loses nothing. */
function words(htmlOrText) {
  return plainText(htmlOrText).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1).sort();
}
/** Words of the source missing after cleaning (should be none). */
function wordsLost(sourceHtml, cleanHtml) {
  const have = new Map();
  for (const w of words(cleanHtml)) have.set(w, (have.get(w) || 0) + 1);
  const lost = [];
  for (const w of words(sourceHtml)) {
    const n = have.get(w) || 0;
    if (n > 0) have.set(w, n - 1);
    else lost.push(w);
  }
  return lost;
}

module.exports = { decodeEntities, plainText, sanitize, structure, sectionOf, SECTIONS, wordsLost, safeHref };
