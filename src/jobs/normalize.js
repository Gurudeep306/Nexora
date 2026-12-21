// Jobs: turning each source's fields into one shape (docs/jobs/README.md §5.2).
//
// Every reader here only FINDS what the posting states. Nothing is guessed
// (§5.8 rule 2): when the text doesn't say the pay, the experience or the
// level, the field stays null and the page leaves it out.
'use strict';

const { decodeEntities, plainText } = require('./text');

/* ── Places ─────────────────────────────────────────────────────────────── */

// Indian cities that tech jobs name, with the spellings postings use.
// [canonical, state, ...aliases]
const IN_CITIES = [
  ['Bengaluru', 'Karnataka', 'bangalore', 'bengaluru', 'blr', 'bengaluru urban'],
  ['Mumbai', 'Maharashtra', 'mumbai', 'bombay', 'navi mumbai', 'thane', 'powai'],
  ['Pune', 'Maharashtra', 'pune', 'poona'],
  ['Hyderabad', 'Telangana', 'hyderabad', 'secunderabad', 'hitec city', 'gachibowli'],
  ['Chennai', 'Tamil Nadu', 'chennai', 'madras'],
  ['Gurugram', 'Haryana', 'gurgaon', 'gurugram'],
  ['Noida', 'Uttar Pradesh', 'noida', 'greater noida'],
  ['Delhi', 'Delhi', 'delhi', 'new delhi', 'delhi ncr', 'ncr'],
  ['Kolkata', 'West Bengal', 'kolkata', 'calcutta'],
  ['Ahmedabad', 'Gujarat', 'ahmedabad', 'gandhinagar', 'gift city'],
  ['Jaipur', 'Rajasthan', 'jaipur'],
  ['Kochi', 'Kerala', 'kochi', 'cochin', 'ernakulam'],
  ['Thiruvananthapuram', 'Kerala', 'thiruvananthapuram', 'trivandrum', 'technopark'],
  ['Coimbatore', 'Tamil Nadu', 'coimbatore'],
  ['Indore', 'Madhya Pradesh', 'indore'],
  ['Bhopal', 'Madhya Pradesh', 'bhopal'],
  ['Chandigarh', 'Chandigarh', 'chandigarh', 'mohali', 'panchkula'],
  ['Mysuru', 'Karnataka', 'mysore', 'mysuru'],
  ['Mangaluru', 'Karnataka', 'mangalore', 'mangaluru'],
  ['Vadodara', 'Gujarat', 'vadodara', 'baroda'],
  ['Surat', 'Gujarat', 'surat'],
  ['Nagpur', 'Maharashtra', 'nagpur'],
  ['Nashik', 'Maharashtra', 'nashik'],
  ['Bhubaneswar', 'Odisha', 'bhubaneswar'],
  ['Lucknow', 'Uttar Pradesh', 'lucknow'],
  ['Kanpur', 'Uttar Pradesh', 'kanpur'],
  ['Visakhapatnam', 'Andhra Pradesh', 'visakhapatnam', 'vizag'],
  ['Vijayawada', 'Andhra Pradesh', 'vijayawada'],
  ['Goa', 'Goa', 'goa', 'panaji'],
  ['Dehradun', 'Uttarakhand', 'dehradun'],
  ['Patna', 'Bihar', 'patna'],
  ['Ranchi', 'Jharkhand', 'ranchi'],
  ['Guwahati', 'Assam', 'guwahati'],
  ['Madurai', 'Tamil Nadu', 'madurai'],
  ['Tiruchirappalli', 'Tamil Nadu', 'trichy', 'tiruchirappalli'],
  ['Hubballi', 'Karnataka', 'hubli', 'hubballi'],
  ['Raipur', 'Chhattisgarh', 'raipur'],
  ['Kozhikode', 'Kerala', 'kozhikode', 'calicut'],
];
const CITY_BY_ALIAS = new Map();
for (const [name, state, ...aliases] of IN_CITIES) for (const a of aliases) CITY_BY_ALIAS.set(a, { city: name, state, country: 'IN' });
const ALIAS_RE = new RegExp(`\\b(${[...CITY_BY_ALIAS.keys()].sort((a, b) => b.length - a.length).map((a) => a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'gi');

// Countries postings name, to ISO codes. Small on purpose: anything else keeps its text.
const COUNTRIES = [
  ['IN', 'india', 'ind', 'bharat'], ['US', 'united states', 'usa', 'u.s.', 'us', 'united states of america'],
  ['GB', 'united kingdom', 'uk', 'england', 'scotland', 'great britain'], ['CA', 'canada'], ['DE', 'germany', 'deutschland'],
  ['NL', 'netherlands'], ['IE', 'ireland'], ['FR', 'france'], ['ES', 'spain'], ['PL', 'poland'], ['SG', 'singapore'],
  ['AE', 'united arab emirates', 'uae', 'dubai', 'abu dhabi'], ['SA', 'saudi arabia', 'riyadh'], ['JP', 'japan', 'tokyo'],
  ['AU', 'australia', 'sydney', 'melbourne'], ['MY', 'malaysia', 'kuala lumpur'], ['ID', 'indonesia', 'jakarta'],
  ['PH', 'philippines', 'manila'], ['VN', 'vietnam'], ['TH', 'thailand', 'bangkok'], ['HK', 'hong kong'],
  ['CN', 'china'], ['KR', 'south korea', 'korea', 'seoul'], ['BR', 'brazil'], ['MX', 'mexico'], ['IL', 'israel', 'tel aviv'],
  ['CH', 'switzerland', 'zurich'], ['SE', 'sweden', 'stockholm'], ['PT', 'portugal', 'lisbon'], ['LT', 'lithuania'],
  ['RO', 'romania'], ['CZ', 'czech republic', 'czechia', 'prague'], ['AR', 'argentina'], ['CO', 'colombia'],
  ['NZ', 'new zealand'], ['ZA', 'south africa'], ['NG', 'nigeria'], ['KE', 'kenya'], ['EG', 'egypt'], ['TR', 'turkey'],
  ['PK', 'pakistan'], ['BD', 'bangladesh'], ['LK', 'sri lanka'], ['NP', 'nepal'], ['QA', 'qatar'], ['BH', 'bahrain'], ['OM', 'oman'], ['KW', 'kuwait'],
];
const COUNTRY_BY_ALIAS = new Map();
for (const [code, ...aliases] of COUNTRIES) for (const a of aliases) COUNTRY_BY_ALIAS.set(a, code);
const US_STATES = /\b(AL|AK|AZ|AR|CA|CO|CT|DE|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY|DC)\b/;
const US_CITY = /\b(san francisco|new york|seattle|austin|boston|chicago|los angeles|denver|atlanta|palo alto|mountain view|sunnyvale|san jose|redmond|menlo park)\b/i;
const US_STATE_NAMES = /(^|,\s*)(alabama|alaska|arizona|arkansas|california|colorado|connecticut|delaware|florida|georgia|hawaii|idaho|illinois|indiana|iowa|kansas|kentucky|louisiana|maine|maryland|massachusetts|michigan|minnesota|mississippi|missouri|montana|nebraska|nevada|new hampshire|new jersey|new mexico|new york|north carolina|north dakota|ohio|oklahoma|oregon|pennsylvania|rhode island|south carolina|south dakota|tennessee|texas|utah|vermont|virginia|washington|west virginia|wisconsin|wyoming)(\s*[-,(]|$)/i;
const EU_CITY = { london: 'GB', berlin: 'DE', munich: 'DE', amsterdam: 'NL', dublin: 'IE', paris: 'FR', barcelona: 'ES', madrid: 'ES', warsaw: 'PL', toronto: 'CA', vancouver: 'CA' };

const REMOTE_RE = /\b(remote|work from home|wfh|anywhere|distributed)\b/i;
const HYBRID_RE = /\bhybrid\b/i;

/**
 * One location string → { city, state, country, remote, text }. Unknown places
 * keep their text and a null country rather than a guess.
 */
function parsePlace(raw) {
  const text = decodeEntities(String(raw || '')).replace(/\s+/g, ' ').trim();
  const low = text.toLowerCase();
  const out = { text, city: null, state: null, country: null, remote: REMOTE_RE.test(text), hybrid: HYBRID_RE.test(text) };
  ALIAS_RE.lastIndex = 0;
  const m = ALIAS_RE.exec(low);
  if (m) Object.assign(out, CITY_BY_ALIAS.get(m[1].toLowerCase()));
  if (!out.country) {
    // Longest country name first, whole words only.
    const names = [...COUNTRY_BY_ALIAS.keys()].sort((a, b) => b.length - a.length);
    for (const n of names) {
      if (n.length <= 3 ? new RegExp(`(^|[\\s,(/-])${n.replace('.', '\\.')}($|[\\s,)/-])`, 'i').test(text) : new RegExp(`\\b${n}\\b`, 'i').test(low)) {
        out.country = COUNTRY_BY_ALIAS.get(n);
        break;
      }
    }
  }
  if (!out.city) {
    for (const [c, code] of Object.entries(EU_CITY)) {
      if (new RegExp(`\\b${c}\\b`).test(low) && (!out.country || out.country === code)) { out.country = code; out.city = c[0].toUpperCase() + c.slice(1); break; }
    }
  }
  if (!out.country && US_STATE_NAMES.test(text) && !/georgia\s*[-,(]?\s*(tbilisi|batumi)/i.test(text)) out.country = 'US';
  if (!out.country && (US_CITY.test(text) || /,\s*[A-Z]{2}\b/.test(text) && US_STATES.test(text.split(',').pop()))) out.country = 'US';
  return out;
}

/** Many places (a list or "Bengaluru / Pune / Remote") → unique parsed places. */
function parsePlaces(list) {
  const parts = [];
  for (const item of [].concat(list || [])) {
    const s = String(item || '').trim();
    if (!s) continue;
    // "Bengaluru; Pune" and "Bengaluru | Remote" are two places; "Pune, Maharashtra, India" is one.
    for (const p of s.split(/\s*(?:;|\||\/|\bor\b|•)\s*/i)) if (p.trim()) parts.push(p.trim());
  }
  const seen = new Set();
  const out = [];
  for (const p of parts) {
    const r = parsePlace(p);
    const key = `${r.city || r.text.toLowerCase()}|${r.country || ''}|${r.remote ? 1 : 0}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(r);
  }
  // "Remote" alone after an Indian city means remote within that country.
  const countries = new Set(out.map((p) => p.country).filter(Boolean));
  if (countries.size === 1) for (const p of out) if (p.remote && !p.country) p.country = [...countries][0];
  return out;
}

/* ── Work mode ──────────────────────────────────────────────────────────── */

/** 'remote' | 'hybrid' | 'onsite' | null, from the source's own field first, then text. */
function workMode(sourceValue, places, text) {
  const v = String(sourceValue || '').toLowerCase();
  if (/remote/.test(v)) return 'remote';
  if (/hybrid/.test(v)) return 'hybrid';
  if (/on-?site|in office|office/.test(v)) return 'onsite';
  if ((places || []).length && places.every((p) => p.remote)) return 'remote';
  if ((places || []).some((p) => p.hybrid)) return 'hybrid';
  const t = String(text || '').slice(0, 4000);
  if (/\b(this (role|position) is|work mode|work arrangement)\s*:?\s*(fully\s+)?remote\b/i.test(t)) return 'remote';
  if (/\bhybrid\b/i.test(t) && /\b(days?|week)\b.*\boffice\b|\boffice\b.*\bdays?\b/i.test(t)) return 'hybrid';
  return null;
}

/* ── Type and level ─────────────────────────────────────────────────────── */

/** 'internship' | 'fulltime' | 'contract' | 'parttime' | 'apprentice' | null */
function jobType(sourceValue, title) {
  const s = `${sourceValue || ''} ${title || ''}`.toLowerCase();
  if (/\b(intern|internship|summer analyst|co-?op|trainee intern|ppo)\b/.test(s)) return 'internship';
  if (/\bapprentice/.test(s)) return 'apprentice';
  if (/\b(contract|contractor|temporary|temp|fixed[- ]term|freelance|consultant \(contract\))\b/.test(s)) return 'contract';
  if (/\bpart[- ]?time\b/.test(s)) return 'parttime';
  if (/\b(full[- ]?time|permanent|regular|fulltime)\b/.test(s)) return 'fulltime';
  return null;
}

const LEVELS = ['internship', 'entry', 'junior', 'mid', 'senior', 'lead', 'manager', 'director'];

/**
 * The level the posting states, from its title and its experience range:
 * internship, entry (0–1 years, graduate, fresher), junior, mid, senior,
 * lead (staff, principal, architect), manager, director. null when neither says.
 */
function level(title, exp, type) {
  // "Member of Technical Staff" is a title at every level, not "staff engineer".
  // "L2/L3" in a networking title names network layers, never a job level
  // (Cisco's "L2/L3 Protocols, 8 to 12 years" read as entry, 2026-12-21), so
  // a level number counts only written as "level 3" or a known ladder (SDE/SWE).
  const t = ` ${String(title || '').toLowerCase().replace(/member of (the )?technical staff/g, ' ').replace(/\bl\d\s*\/\s*l\d\b/g, ' ')} `;
  if (type === 'internship' || /\bintern(ship)?\b/.test(t)) return 'internship';
  // A title that names new graduates is an entry role, whatever else it says.
  if (/\b(new grads?|early career|university grad(uate)?s?|campus hires?)\b/.test(t)) return 'entry';
  if (/\b(vp|vice president|head of|director|chief|cto|cio)\b/.test(t)) return 'director';
  if (/\b(engineering manager|manager|em\b)/.test(t) && !/\bproduct manager\b/.test(t)) return 'manager';
  if (/\b(principal|staff|distinguished|architect|lead|leader|sde[- ]?iv)\b/.test(t)) return 'lead';
  if (/\b(senior|sr\.?|sde[- ]?iii|sde[- ]?3|swe[- ]?iii|level 3)\b/.test(t)) return 'senior';
  const byYears = () => {
    if (!exp || exp.min == null) return null;
    // "1–5 years" asks for more than a fresher: junior.
    if (exp.min <= 1) return exp.max != null && exp.max >= 4 ? 'junior' : 'entry';
    if (exp.min <= 2) return 'junior';
    if (exp.min <= 5) return 'mid';
    if (exp.min <= 8) return 'senior';
    return 'lead';
  };
  // A beginner word in the title never beats the years the job asks for:
  // "Software Engineer (Graduate) – 4+ years" is not a fresher role.
  const asks = exp && exp.min != null ? exp.min : null;
  if (/\b(new grad|graduate|fresher|entry[- ]level|campus|trainee|associate software|university|early career|sde[- ]?i\b|sde[- ]?1|swe[- ]?i\b|level 1|junior|jr\.?)\b/.test(t)) {
    if (asks != null && asks >= 3) return byYears();
    return /\b(junior|jr\.?)\b/.test(t) ? 'junior' : 'entry';
  }
  if (/\b(sde[- ]?ii|sde[- ]?2|swe[- ]?ii|level 2|mid)\b/.test(t)) return 'mid';
  return byYears();
}

/* ── Experience ─────────────────────────────────────────────────────────── */

const WORDNUM = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, fifteen: 15 };
const num = (s) => (s in WORDNUM ? WORDNUM[s] : Number(s));

/**
 * Years of experience the posting asks for: { min, max, quote } or null.
 * Reads "3-5 years", "3 to 5 yrs", "5+ years", "minimum 2 years", "0-1 years",
 * "fresher", "2025/2026 graduates", "at least three years".
 */
function experience(text) {
  const t = plainText(text).replace(/\s+/g, ' ');
  // A number of years, never part of a longer number ("2027" is not "20").
  const N = '(?<![\\d.,])(\\d{1,2}(?:\\.\\d)?(?!\\d)|zero|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen)';
  const pats = [
    [new RegExp(`${N}\\s*(?:-|–|—|to)\\s*${N}\\s*\\+?\\s*(?:years|yrs|year)(?:'s)?\\b[^.]{0,40}?(?:experience|exp\\b)`, 'i'), (m) => ({ min: num(m[1].toLowerCase()), max: num(m[2].toLowerCase()) })],
    [new RegExp(`(?:experience|exp)\\s*(?:of|:)?\\s*${N}\\s*(?:-|–|—|to)\\s*${N}\\s*(?:years|yrs)`, 'i'), (m) => ({ min: num(m[1].toLowerCase()), max: num(m[2].toLowerCase()) })],
    [new RegExp(`(?:at least|minimum(?: of)?|min\\.?|over|more than)\\s*${N}\\s*\\+?\\s*(?:years|yrs|year)`, 'i'), (m) => ({ min: num(m[1].toLowerCase()), max: null }), true],
    [new RegExp(`${N}\\s*\\+\\s*(?:years|yrs|year)`, 'i'), (m) => ({ min: num(m[1].toLowerCase()), max: null }), true],
    [new RegExp(`${N}\\s*(?:years|yrs|year)(?:'s)?\\s*(?:of\\s+)?(?:\\w+\\s+){0,4}?(?:experience|exp\\b)`, 'i'), (m) => ({ min: num(m[1].toLowerCase()), max: null })],
  ];
  for (const [re, f, needsContext] of pats) {
    // Look at every match, not only the first: "for over 30 years, we… 3+ years of experience".
    const g = new RegExp(re.source, 'gi');
    for (const m of t.matchAll(g)) {
      const r = f(m);
      if (!Number.isFinite(r.min) || r.min > 20 || !(r.max == null || (r.max >= r.min && r.max <= 25))) continue;
      if (needsContext) {
        const before = t.slice(Math.max(0, m.index - 60), m.index).toLowerCase();
        const after = t.slice(m.index + m[0].length, m.index + m[0].length + 70).toLowerCase();
        // The company's own history ("for over 30 years", "founded…", "a 25+ year track record") is not a requirement.
        if (/(company|history|founded|in business|serving|track record|legacy|heritage|since|we have|we've|our|for over|for more than)\W*$/.test(before) && !/experience/.test(after.slice(0, 30))) continue;
        if (!/(experience|exp\b|working|work in|industry|professional|hands-on|developing|building|programming|coding)/.test(`${before.slice(-30)} ${after}`)) continue;
      }
      return { ...r, quote: m[0].trim() };
    }
  }
  const fresher = /\b(freshers?|no (prior )?experience (is )?required|0\s*years|recent graduates?|new grads?|graduating in 20\d\d|20\d\d (batch|graduates|pass-?outs?))\b/i.exec(t);
  if (fresher) return { min: 0, max: 1, quote: fresher[0] };
  return null;
}

/* ── Pay (CTC) ──────────────────────────────────────────────────────────── */

const CUR = { '₹': 'INR', rs: 'INR', 'rs.': 'INR', inr: 'INR', $: 'USD', usd: 'USD', '£': 'GBP', gbp: 'GBP', '€': 'EUR', eur: 'EUR', sgd: 'SGD', 's$': 'SGD', cad: 'CAD', aud: 'AUD', aed: 'AED', jpy: 'JPY', '¥': 'JPY', chf: 'CHF' };

/**
 * Pay the posting states, as yearly numbers in its own currency:
 * { min, max, currency, period, quote } or null. Reads "₹12-18 LPA",
 * "12 LPA", "INR 15,00,000 - 20,00,000 per annum", "$120k – $150k",
 * "£92K – £126K", "₹40,000/month" (kept as month), "Level 10 (₹56,100–₹1,77,500)".
 */
function pay(text) {
  const t = plainText(text).replace(/\s+/g, ' ');
  // Lakhs per annum.
  let m = /(?:(₹|rs\.?|inr)\s*)?(\d{1,3}(?:\.\d{1,2})?)\s*(?:-|–|—|to)\s*(?:(?:₹|rs\.?|inr)\s*)?(\d{1,3}(?:\.\d{1,2})?)\s*(?:lpa|lakhs? per annum|lakhs?\b|l\.?p\.?a\.?)/i.exec(t);
  if (m) return { min: +m[2] * 1e5, max: +m[3] * 1e5, currency: 'INR', period: 'year', quote: m[0] };
  m = /(?:(₹|rs\.?|inr)\s*)?(\d{1,3}(?:\.\d{1,2})?)\s*(?:lpa|lakhs? per annum|l\.?p\.?a\.?)\b/i.exec(t);
  if (m) return { min: +m[2] * 1e5, max: null, currency: 'INR', period: 'year', quote: m[0] };
  // Crores (senior roles).
  m = /(₹|rs\.?|inr)?\s*(\d{1,2}(?:\.\d{1,2})?)\s*(?:-|–|to)\s*(\d{1,2}(?:\.\d{1,2})?)\s*(?:cr|crores?)\b/i.exec(t);
  if (m) return { min: +m[2] * 1e7, max: +m[3] * 1e7, currency: 'INR', period: 'year', quote: m[0] };
  // A currency amount range with k/K or full digits: "$120k – $150k", "INR 15,00,000 - 20,00,000".
  const AMT = '(\\d{1,3}(?:[,\\d]{0,12})(?:\\.\\d+)?)\\s*([kKmM])?';
  // Letter currencies must start a word: "yrs 1–7" (years) is not "rs 1–7".
  const CURS = '(₹|(?<![a-z])rs\\.?|(?<![a-z])inr|\\$|(?<![a-z])usd|£|(?<![a-z])gbp|€|(?<![a-z])eur|(?<![a-z])sgd|(?<![a-z])s\\$|(?<![a-z])cad|(?<![a-z])aud|(?<![a-z])aed|(?<![a-z])chf)';
  const re = new RegExp(`${CURS}\\s*${AMT}\\s*(?:-|–|—|to)\\s*${CURS}?\\s*${AMT}(?:\\s*(?:per|/|a)\\s*(year|annum|yr|month|mo|hour|hr))?`, 'i');
  m = re.exec(t);
  if (m) {
    const cur = CUR[m[1].toLowerCase()] || null;
    const val = (n, k) => Number(String(n).replace(/,/g, '')) * (k ? (k.toLowerCase() === 'k' ? 1e3 : 1e6) : 1);
    let per = (m[7] || '').toLowerCase();
    const min = val(m[2], m[3]);
    const max = val(m[5], m[6]);
    if (!per) {
      // No unit right after the range: read the next few words ("…$9,500 a month", "hourly").
      const after = t.slice(m.index + m[0].length, m.index + m[0].length + 60).toLowerCase();
      if (/^\W{0,3}(?:usd|inr|gbp|eur)?\s*(?:\/|per|a|each)\s*(month|mo\b)|^\W{0,3}monthly/.test(after)) per = 'month';
      else if (/^\W{0,3}(?:usd|inr|gbp|eur)?\s*(?:\/|per|an?|each)\s*(hour|hr\b)|^\W{0,3}hourly/.test(after)) per = 'hour';
      else if (/^\W{0,3}(?:usd|inr|gbp|eur)?\s*(?:\/|per|a|each)\s*(year|annum|yr\b)|^\W{0,3}(annually|yearly)/.test(after)) per = 'year';
    }
    const period = /mo/.test(per) ? 'month' : /h/.test(per) ? 'hour' : 'year';
    // Unit not stated and a yearly reading makes no sense (under 15,000 a year in a
    // foreign currency): keep only the employer's words, never a guessed period.
    if (!per && cur && cur !== 'INR' && max < 15000) return { min: null, max: null, currency: null, period: null, quote: m[0] };
    // A yearly rupee "salary" under ₹10,000 with no lakh or thousand unit is
    // not pay at all (a count, a range of years): never shown as pay.
    const implausible = cur === 'INR' && period === 'year' && max < 1e4;
    if (cur && min > 0 && max >= min && !implausible) return { min, max, currency: cur, period, quote: m[0] };
  }
  // A single stipend / salary: "Stipend: ₹40,000 per month".
  m = /(stipend|salary|ctc|compensation)\s*(?:of|:|-)?\s*(₹|rs\.?|inr|\$|usd)\s*(\d{1,3}(?:[,\d]{0,12}))\s*(?:\/|per)\s*(month|annum|year)/i.exec(t);
  if (m) {
    const cur = CUR[m[2].toLowerCase()];
    const v = Number(m[3].replace(/,/g, ''));
    return { min: v, max: null, currency: cur, period: /month/i.test(m[4]) ? 'month' : 'year', quote: m[0] };
  }
  return null;
}

/**
 * Facts that contradict each other are settled by the clearer one
 * (2026-12-21 audit): a title that names new graduates or interns wins over
 * "3+ years" read elsewhere in the text; a yearly figure under 2,000 in a
 * foreign currency (a board's bare "230 – 350", thousands or hourly unsaid)
 * keeps only the employer's words, never a guessed unit.
 */
function reconcile(title, type, exp, pay) {
  let e = exp;
  const byTitle = level(title, null, type);
  if (e && e.min >= 3 && (byTitle === 'entry' || byTitle === 'internship')) e = null;
  let p = pay;
  if (p && p.min == null && p.max == null && !p.quote) p = null;
  const top = p ? p.max ?? p.min : null;
  if (p && top != null && p.period === 'year' && p.currency && p.currency !== 'INR' && top < 2000) p = { min: null, max: null, currency: null, period: null, quote: p.quote || null };
  if (p && p.min == null && p.max == null && !p.quote) p = null;
  return { exp: e, pay: p };
}

/** A yearly figure in rupees for filtering by CTC (only for INR pay; others stay null). */
function yearlyInr(p) {
  if (!p || p.currency !== 'INR') return null;
  const f = p.period === 'month' ? 12 : p.period === 'hour' ? 2080 : 1;
  return { min: p.min != null ? Math.round(p.min * f) : null, max: p.max != null ? Math.round(p.max * f) : null };
}

/* ── Title ──────────────────────────────────────────────────────────────── */

/** The employer's title, cleaned of spacing only (§5.8 rule 3: shown as posted). */
function cleanTitle(s) {
  return decodeEntities(String(s || '')).replace(/\s+/g, ' ').trim().slice(0, 200);
}

/** A form for search and dedupe: lower case, common abbreviations spelled one way. */
function titleKey(s) {
  return ` ${cleanTitle(s).toLowerCase()} `
    .replace(/[()[\],|:–—-]+/g, ' ')
    .replace(/\bsr\.?\b/g, 'senior').replace(/\bjr\.?\b/g, 'junior')
    .replace(/\bsde\b/g, 'software development engineer').replace(/\bswe\b/g, 'software engineer')
    .replace(/\bml\b/g, 'machine learning').replace(/\bai\b/g, 'artificial intelligence')
    .replace(/\bqa\b/g, 'quality assurance').replace(/\bdevops\b/g, 'devops')
    .replace(/\b(i{1,3}|iv|1|2|3|4)\b/g, (x) => ({ i: '1', ii: '2', iii: '3', iv: '4' }[x] || x))
    .replace(/\s+/g, ' ').trim();
}

module.exports = {
  reconcile, parsePlace, parsePlaces, workMode, jobType, level, LEVELS, experience, pay, yearlyInr, cleanTitle, titleKey, IN_CITIES };
