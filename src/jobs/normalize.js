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
  ['Faridabad', 'Haryana', 'faridabad'],
  ['Ghaziabad', 'Uttar Pradesh', 'ghaziabad'],
  ['Manesar', 'Haryana', 'manesar'],
  ['Agra', 'Uttar Pradesh', 'agra'],
  ['Meerut', 'Uttar Pradesh', 'meerut'],
  ['Varanasi', 'Uttar Pradesh', 'varanasi'],
  ['Prayagraj', 'Uttar Pradesh', 'prayagraj', 'allahabad'],
  ['Roorkee', 'Uttarakhand', 'roorkee'],
  ['Ludhiana', 'Punjab', 'ludhiana'],
  ['Amritsar', 'Punjab', 'amritsar'],
  ['Jalandhar', 'Punjab', 'jalandhar'],
  ['Shimla', 'Himachal Pradesh', 'shimla'],
  ['Jammu', 'Jammu and Kashmir', 'jammu'],
  ['Srinagar', 'Jammu and Kashmir', 'srinagar'],
  ['Udaipur', 'Rajasthan', 'udaipur'],
  ['Jodhpur', 'Rajasthan', 'jodhpur'],
  ['Kota', 'Rajasthan', 'kota'],
  ['Rajkot', 'Gujarat', 'rajkot'],
  ['Sanand', 'Gujarat', 'sanand'],
  ['Gwalior', 'Madhya Pradesh', 'gwalior'],
  ['Jabalpur', 'Madhya Pradesh', 'jabalpur'],
  ['Chhatrapati Sambhajinagar', 'Maharashtra', 'aurangabad', 'chhatrapati sambhajinagar'],
  ['Kolhapur', 'Maharashtra', 'kolhapur'],
  ['Solapur', 'Maharashtra', 'solapur'],
  ['Belagavi', 'Karnataka', 'belgaum', 'belagavi'],
  ['Udupi', 'Karnataka', 'udupi', 'manipal'],
  ['Hosur', 'Tamil Nadu', 'hosur'],
  ['Vellore', 'Tamil Nadu', 'vellore'],
  ['Salem', 'Tamil Nadu', 'salem'],
  ['Erode', 'Tamil Nadu', 'erode'],
  ['Tirunelveli', 'Tamil Nadu', 'tirunelveli'],
  ['Puducherry', 'Puducherry', 'puducherry', 'pondicherry'],
  ['Tirupati', 'Andhra Pradesh', 'tirupati'],
  ['Guntur', 'Andhra Pradesh', 'guntur'],
  ['Nellore', 'Andhra Pradesh', 'nellore'],
  ['Kakinada', 'Andhra Pradesh', 'kakinada'],
  ['Warangal', 'Telangana', 'warangal'],
  ['Thrissur', 'Kerala', 'thrissur', 'trichur'],
  ['Palakkad', 'Kerala', 'palakkad'],
  ['Kollam', 'Kerala', 'kollam'],
  ['Kannur', 'Kerala', 'kannur'],
  ['Howrah', 'West Bengal', 'howrah'],
  ['Durgapur', 'West Bengal', 'durgapur'],
  ['Siliguri', 'West Bengal', 'siliguri'],
  ['Cuttack', 'Odisha', 'cuttack'],
  ['Rourkela', 'Odisha', 'rourkela'],
  ['Jamshedpur', 'Jharkhand', 'jamshedpur'],
  ['Dhanbad', 'Jharkhand', 'dhanbad'],
];
// Indian states: a location that names only the state is still in India.
const IN_STATES = ['Karnataka', 'Maharashtra', 'Telangana', 'Tamil Nadu', 'Kerala', 'Andhra Pradesh', 'Uttar Pradesh', 'Madhya Pradesh', 'Himachal Pradesh', 'Arunachal Pradesh', 'Haryana', 'Gujarat', 'Rajasthan', 'West Bengal', 'Odisha', 'Bihar', 'Jharkhand', 'Chhattisgarh', 'Uttarakhand', 'Assam', 'Meghalaya', 'Manipur', 'Mizoram', 'Nagaland', 'Tripura', 'Sikkim'];
const IN_STATE_RE = new RegExp(`\\b(${IN_STATES.join('|')})\\b`, 'i');
// Spellings that are also places abroad, with where: "Hyderabad, Pakistan" and
// "NCR, Philippines" are not in India (2026-12-22).
const NAMESAKES = { hyderabad: ['PK'], delhi: ['US', 'CA'], 'new delhi': ['US'], madras: ['US'], surat: ['TH'], ncr: ['PH'], calcutta: ['US'], bombay: ['US'], salem: ['US'], aurangabad: ['PK'], kota: ['ID', 'JP', 'MY'], goa: ['PH'], agra: ['US'] };
// "Salem" on its own is far more often Oregon or Massachusetts: India only when the text says so.
const NEEDS_INDIA = new Set(['salem', 'kota']);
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

/** Countries the text names (whole words; two-letter codes only as the last part: "Delhi, US"). */
const COUNTRY_NAMES = [...COUNTRY_BY_ALIAS.keys()].sort((a, b) => b.length - a.length).map((n) => {
  const w = n.replace(/\./g, '\\.');
  return { code: COUNTRY_BY_ALIAS.get(n), re: n.length <= 4 ? new RegExp(`(^|[\\s,(/-])${w}($|[\\s,)/-])`, 'i') : new RegExp(`\\b${w}\\b`, 'i'), end: n.length <= 4 ? new RegExp(`,\\s*${w}\\s*\\)?$`, 'i') : null };
});
const countriesNamed = (text) => [...new Set(COUNTRY_NAMES.filter((c) => (c.end || c.re).test(text)).map((c) => c.code))];

/** Every Indian city a location text names, in order: [{ city, state }]. Namesakes abroad are left out. */
function indianCities(text) {
  const named = countriesNamed(text);
  const saysIndia = named.includes('IN') || IN_STATE_RE.test(text);
  const tail = /,\s*([A-Z]{2})\s*$/.exec(text)?.[1];
  const found = new Map();
  ALIAS_RE.lastIndex = 0;
  for (const m of String(text).matchAll(ALIAS_RE)) {
    const alias = m[1].toLowerCase();
    const at = CITY_BY_ALIAS.get(alias);
    if (!saysIndia) {
      const abroad = NAMESAKES[alias] || [];
      if (abroad.some((c) => named.includes(c))) continue;
      if (NEEDS_INDIA.has(alias)) continue;
      if (abroad.includes('US') && (US_STATE_NAMES.test(text) || ['CA', 'NY', 'LA', 'IA', 'OR', 'NC'].includes(tail))) continue;
      if (alias === 'surat' && /\bsurat thani\b/i.test(text)) continue;
    }
    if (!found.has(at.city)) found.set(at.city, { city: at.city, state: at.state });
  }
  return [...found.values()];
}

const REMOTE_RE = /\b(remote|work from home|wfh|anywhere|distributed)\b/i;
const HYBRID_RE = /\bhybrid\b/i;

/** Site codes written into a place: "INDPune", "India_Gurgaon". */
const tidyPlace = (raw) => decodeEntities(String(raw || '')).replace(/_/g, ' ').replace(/\bIND(?=[A-Z][a-z])/g, 'IND ').replace(/\s+/g, ' ').trim();

/**
 * One location string → { city, state, country, remote, text }. Unknown places
 * keep their text and a null country rather than a guess.
 */
function parsePlace(raw) {
  const text = tidyPlace(raw);
  const low = text.toLowerCase();
  const out = { text, city: null, state: null, country: null, remote: REMOTE_RE.test(text), hybrid: HYBRID_RE.test(text) };
  const inIndia = indianCities(text)[0];
  if (inIndia) Object.assign(out, inIndia, { country: 'IN' });
  // Longest country name first, whole words only.
  if (!out.country) out.country = COUNTRY_NAMES.find((c) => c.re.test(text))?.code || null;
  if (!out.country) {
    const st = IN_STATE_RE.exec(text);
    if (st) { out.country = 'IN'; out.state = IN_STATES.find((x) => x.toLowerCase() === st[1].toLowerCase()); }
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

/**
 * "Bangalore, Hyderabad, Pune" names three places; "Pune, Maharashtra, India"
 * one. Split when the text names two or more Indian cities, or a city in
 * India beside a country that is not (each keeps the words that name it).
 */
function splitPlaces(text) {
  // "London, UK & Bengaluru, India": two whole places joined by a word.
  const joined = text.split(/\s+(?:&|and)\s+/i);
  if (joined.length > 1 && joined.every((x) => parsePlace(x).country)) return joined.flatMap(splitPlaces);
  const cities = indianCities(text);
  const abroad = cities.length ? countriesNamed(text).filter((c) => c !== 'IN') : [];
  if (cities.length + abroad.length < 2) return [text];
  const mode = REMOTE_RE.test(text) ? ' (Remote)' : HYBRID_RE.test(text) ? ' (Hybrid)' : '';
  const out = cities.map((c) => `${c.city}, India${mode}`);
  // A foreign place in the same list: the comma parts that name it.
  for (const part of text.split(/\s*,\s*/)) {
    const p = parsePlace(part);
    if (p.country && p.country !== 'IN' && abroad.includes(p.country)) out.push(part);
  }
  return out;
}

/** Many places (a list or "Bengaluru / Pune / Remote") → unique parsed places. */
function parsePlaces(list) {
  const parts = [];
  for (const item of [].concat(list || [])) {
    const s = tidyPlace(item);
    if (!s) continue;
    // "Bengaluru; Pune" and "Bengaluru | Remote" are two places; "Pune, Maharashtra, India" is one.
    for (const p of s.split(/\s*(?:;|\||\/|\bor\b|•)\s*/i)) if (p.trim()) parts.push(...splitPlaces(p.trim()));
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

// The job system's own field, however it writes it ("FULL_TIME", "FullTime", "Fixed term").
function typeWord(v) {
  const s = String(v || '').toLowerCase().replace(/_/g, ' ');
  if (/\b(intern|interns|internship|co-?op|trainee intern|ppo)\b/.test(s)) return 'internship';
  if (/\bapprentice/.test(s)) return 'apprentice';
  if (/\b(contract|contractor|contractual|temporary|temp|fixed[- ]term|freelance)\b/.test(s)) return 'contract';
  if (/\bpart[- ]?time\b/.test(s)) return 'parttime';
  if (/\b(full[- ]?time|permanent|regular)\b/.test(s)) return 'fulltime';
  return null;
}

/**
 * 'internship' | 'fulltime' | 'contract' | 'parttime' | 'apprentice' | null.
 * A title that names an internship wins; then the job system's own field; then
 * other title words. "Smart Contract Engineer" and "Contract Lifecycle
 * Management" name the work, not the job type.
 */
function jobType(sourceValue, title) {
  const t = ` ${String(title || '').toLowerCase()} `;
  if (/\b(intern|interns|summer analyst|co-?op)\b/.test(t) || /\binternship\b(?!\s+(program(me)?\s+(manager|lead)|platform|products?|team))/.test(t)) return 'internship';
  if (/\bapprentice(ship)?s?\b/.test(t)) return 'apprentice';
  const own = typeWord(sourceValue);
  if (own) return own;
  if (/\b(contractor|contractual|freelance|fixed[- ]term|temporary)\b|\bcontract\b(?=\s*(\)|\]|$|to[- ]hire|role|position|basis|based|-|–|,))|\bon contract\b|^\s*contract\b(?!\s*(lifecycle|life ?cycle|management|manager|admin|specialist|analyst|intelligence))/.test(t) && !/\bsmart contracts?\b/.test(t)) return 'contract';
  if (/\bpart[- ]?time\b/.test(t)) return 'parttime';
  if (/\bfull[- ]?time\b/.test(t)) return 'fulltime';
  return null;
}

/** The type a description states in so many words: "Job type: Contract", "a 6-month internship", "full-time". */
function typeInText(text) {
  const t = String(text || '').slice(0, 6000);
  const label = /\b(?:job|employment|position|role|contract|engagement)\s+type\s*[:–-]\s*([^\n.;|]{3,40})/i.exec(t);
  const own = label && typeWord(label[1]);
  if (own) return own;
  const said = /\b(?:this is an?|for an?|as an?|offering an?|hiring for an?)\s+(?:[\w-]+\s+){0,3}?(internship|apprenticeship|full[- ]?time|part[- ]?time|fixed[- ]term|contract)\s+(?:role|position|opportunity|job|contract|basis|employment|program(?:me)?)\b/i.exec(t);
  if (said) return typeWord(said[1]);
  return /\bfull[- ]?time\b/i.test(t.slice(0, 600)) ? 'fulltime' : null;
}

const LEVELS = ['internship', 'entry', 'junior', 'mid', 'senior', 'lead', 'manager', 'director'];

/**
 * The level the posting states, from its title and its experience range:
 * internship, entry (0–1 years, graduate, fresher), junior, mid, senior,
 * lead (staff, principal, architect), manager, director. null when neither says.
 */
function level(title, exp, type, stated) {
  // "Member of Technical Staff" is a title at every level, not "staff engineer".
  // "L2/L3" in a networking title names network layers, never a job level
  // (Cisco's "L2/L3 Protocols, 8 to 12 years" read as entry, 2026-12-21), so
  // a level number counts only written as "level 3", "Engineer II" or a known ladder (SDE/SWE).
  // "Package Manager", "Lead Generation" and "Chief of Staff tools" name the product, not the rank.
  const raw = String(title || '');
  let t = ` ${raw.toLowerCase().replace(/member of (the )?technical staff/g, ' ').replace(/\bl\d\s*\/\s*l\d\b/g, ' ')} `
    .replace(/\b(lead generation|chief of staff)\b/g, ' ');
  if (/\b(engineer|developer|sde|swe|scientist)\b.*[,(–|-].*\bmanager\b/.test(t)) t = t.replace(/\b(package|password|task|window|order|wallet|asset|content|identity|device|config\w*|secrets?|file|memory|resource|key|cluster|workload|traffic|tag|cloud|access|session|cache|campaign|ads?) manager\b/g, ' ');
  const byYears = () => {
    if (!exp || exp.min == null) return null;
    // "1–5 years" asks for more than a fresher: junior.
    if (exp.min <= 1) return exp.max != null && exp.max >= 4 ? 'junior' : 'entry';
    if (exp.min <= 2) return 'junior';
    if (exp.min <= 5) return 'mid';
    if (exp.min <= 8) return 'senior';
    return 'lead';
  };
  const asks = exp && exp.min != null ? exp.min : null;
  if (type === 'internship' || /\bintern(ship)?s?\b/.test(t)) return 'internship';
  // A title that names new graduates is an entry role, whatever else it says.
  if (/\b(new grads?|early career|university (grad(uate)?s?|hires?)|campus (hires?|hiring|graduates?|drive))\b/.test(t)) return 'entry';
  // Banks give "AVP" and "VP" to senior engineers: the years asked decide.
  if (/\b(avp|assistant vice president|associate vice president)\b/.test(t)) return byYears();
  if (/\b(vp|vice president)\b/.test(t) && asks != null && asks < 12) return byYears();
  if (/\b(vp|vice president|head of|director|chief|cto|cio)\b/.test(t)) return 'director';
  if (/\b(engineering manager|manager|em\b)/.test(t) && !/\bproduct manager\b/.test(t)) return 'manager';
  if (/\b(principal|staff|distinguished|architect|lead|leader|sde[- ]?iv)\b/.test(t)) return 'lead';
  if (/\b(senior|sr\.?|sde[- ]?iii|sde[- ]?3|swe[- ]?iii|level 3)\b/.test(t)) return 'senior';
  // A beginner word in the title never beats the years the job asks for:
  // "Software Engineer (Graduate) – 4+ years" is not a fresher role.
  if (/\b(graduate|fresher|freshers|entry[- ]level|trainee|associate (software|engineer|developer|programmer|data|qa|quality|devops|cloud|security|systems?|network|web|application|product engineer|test|site reliability)|sde[- ]?i\b|sde[- ]?1|swe[- ]?i\b|level 1|junior|jr\.?)\b|[-–,(]\s*(university|campus)\s*[),]?\s*$/.test(t) || /\bGET\b/.test(raw)) {
    const junior = /\b(junior|jr\.?)\b/.test(t);
    if (asks != null && asks >= (junior ? 3 : 2)) return byYears();
    return junior ? 'junior' : 'entry';
  }
  if (/\b(sde[- ]?ii|sde[- ]?2|swe[- ]?ii|level 2|mid|mid[- ]level)\b/.test(t)) return 'mid';
  // "Software Engineer II": the years asked decide first, then the usual ladder.
  const step = /\b(?:engineer|developer|scientist|analyst|programmer|administrator)\s*[-,]?\s*(iv|iii|ii|i|[1-4])\b(?!\s*(?:\+|-|–|to\b|years?\b|yrs?\b|months?\b|positions?\b|openings?\b|\d|\/))/.exec(t);
  const rung = step ? { i: 'entry', 1: 'entry', ii: 'mid', 2: 'mid', iii: 'senior', 3: 'senior', iv: 'lead', 4: 'lead' }[step[1]] : null;
  return byYears() || rung || statedLevel(stated);
}

/** The level the job system's own field states ("Entry level", "Internship"); null when it is broad ("Mid-Senior"). */
function statedLevel(v) {
  const s = String(v || '').toLowerCase().replace(/[_-]/g, ' ').trim();
  if (!s || /mid senior|not applicable|all levels/.test(s)) return null;
  if (/\bintern/.test(s)) return 'internship';
  if (/\b(entry|graduate|fresher|student|no experience)\b/.test(s)) return 'entry';
  if (/\b(junior|associate)\b/.test(s)) return 'junior';
  if (/\b(director|executive|c level)\b/.test(s)) return 'director';
  if (/\bmanager\b/.test(s)) return 'manager';
  if (/\b(lead|principal|staff|expert)\b/.test(s)) return 'lead';
  if (/\bsenior\b/.test(s)) return 'senior';
  if (/\b(mid|middle|intermediate)\b/.test(s)) return 'mid';
  return null;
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
  const N = '(?<![\\d.,])(\\d{1,2}(?:\\.\\d)?(?!\\d)|zero|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen)(?:\\s*\\((?:zero|one|two|three|four|five|six|seven|eight|nine|ten|\\d{1,2})\\))?';
  const pats = [
    [new RegExp(`${N}\\s*(?:-|–|—|to)\\s*${N}\\s*\\+?\\s*(?:years|yrs|year)(?:['’]s?)?\\b[^.]{0,40}?(?:experience|exp\\b)`, 'i'), (m) => ({ min: num(m[1].toLowerCase()), max: num(m[2].toLowerCase()) })],
    [new RegExp(`(?:experience|exp)\\s*(?:of|:)?\\s*${N}\\s*(?:-|–|—|to)\\s*${N}\\s*(?:years|yrs)`, 'i'), (m) => ({ min: num(m[1].toLowerCase()), max: num(m[2].toLowerCase()) })],
    [new RegExp(`(?:at least|minimum(?: of)?|min\\.?|over|more than)\\s*${N}\\s*\\+?\\s*(?:years|yrs|year)`, 'i'), (m) => ({ min: num(m[1].toLowerCase()), max: null }), true],
    [new RegExp(`${N}\\s*\\+\\s*(?:years|yrs|year)`, 'i'), (m) => ({ min: num(m[1].toLowerCase()), max: null }), true],
    // "3-5 years of hands-on software development", "Experience required: 4 to 6 years".
    [new RegExp(`${N}\\s*(?:-|–|—|to)\\s*${N}\\s*\\+?\\s*(?:years|yrs)`, 'i'), (m) => ({ min: num(m[1].toLowerCase()), max: num(m[2].toLowerCase()) }), true],
    [new RegExp(`(?:experience|exp)\\s*(?:required|needed|level)?\\s*[:–-]\\s*${N}\\s*(?:years|yrs|year)`, 'i'), (m) => ({ min: num(m[1].toLowerCase()), max: null })],
    [new RegExp(`${N}\\s*-?\\s*(?:years|yrs|year)(?:['’]s?)?\\s*(?:of\\s+)?(?:\\w+\\s+){0,4}?(?:experience|exp\\b)`, 'i'), (m) => ({ min: num(m[1].toLowerCase()), max: null })],
  ];
  for (const [re, f, needsContext] of pats) {
    // Look at every match, not only the first: "for over 30 years, we… 3+ years of experience".
    const g = new RegExp(re.source, 'gi');
    for (const m of t.matchAll(g)) {
      const r = f(m);
      if (!Number.isFinite(r.min) || r.min > 20 || !(r.max == null || (r.max >= r.min && r.max <= 25))) continue;
      // An age or the length of a contract is not experience: "at least 18 years old", "over the next 5 years".
      if (/^['’]?s?\s*(?:old\b|of age\b|contract\b|bond\b|warranty\b)/i.test(t.slice(m.index + m[0].length, m.index + m[0].length + 20)) || /\b(?:next|past|last|every)\s*$/i.test(t.slice(Math.max(0, m.index - 12), m.index))) continue;
      if (needsContext) {
        const before = t.slice(Math.max(0, m.index - 60), m.index).toLowerCase();
        const after = t.slice(m.index + m[0].length, m.index + m[0].length + 70).toLowerCase();
        // The company's own history ("for over 30 years", "founded…", "a 25+ year track record") is not a requirement.
        if (/(company|history|founded|in business|serving|track record|legacy|heritage|since|we have|we've|our|for over|for more than)\W*$/.test(before) && !/experience/.test(after.slice(0, 30))) continue;
        if (!/(experience|exp\b|working|work in|hands on|software|engineering|industry|professional|hands-on|developing|building|programming|coding)/.test(`${before.slice(-30)} ${after}`)) continue;
      }
      return { ...r, quote: m[0].trim() };
    }
  }
  if (/\bfreshers?\s+(?:need not|should not|please do not|do not|are not|not)\b|\b(?:no|not for|not open to|not suitable for)\s+freshers?\b/i.test(t)) return null;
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
// Money that is not this job's pay: the company's revenue, a budget, a customer count, a perk.
const NOT_PAY_BEFORE = /\b(revenue|arr|budgets?|funding|raised|raise|valuation|valued|deals?|contracts? worth|portfolio|spend|savings|invoices?|transactions?|gmv|aum|assets|grants?|referral|sign(?:ing|-?on)|joining bonus|relocation|learning|wellness|education|home[- ]office|equipment|reimburse\w*|allowance|insurance|coverage|cover of|donat\w+|prizes?|merchants|users|customers|serv(?:e|es|ing))\b[^.;:]{0,40}$/i;
const NOT_PAY_AFTER = /^[^.;]{0,25}\b(customers?|users?|merchants?|sellers?|people|families|farmers|students|learners|orders|transactions|downloads|businesses|stores|patients|vehicles|devices|revenue|arr|budget|funding|gmv|aum|deal|deals|valuation|in sales|referral|signing|sign-?on|learning|wellness|insurance|coverage)\b/i;
const PAY_WORDS = /\b(salary|ctc|pay|compensation|package|stipend|remuneration|lpa|per annum|p\.?a\.?|annual|annually|offer(?:ed)?|fixed|in[- ]hand)\b/i;

// One figure on its own is exact (stored as both ends) unless the posting says
// it is a floor ("from", "12+ LPA", "onwards") or a top ("up to").
const FLOOR_BEFORE = /\b(from|starts?(?: at| from)?|starting(?: at| from| salary| pay| ctc)?|min(?:imum)?\.?(?: of| salary| ctc| pay)?|at ?least|above|over|more than|not less than)\s*:?\s*$/i;
const FLOOR_AFTER = /^\s*(?:\/-)?\s*(\+|plus\b|onwards?\b|and (?:above|up|more)\b|or (?:above|more)\b|minimum\b)/i;
const TOP_BEFORE = /\b(up ?to|max(?:imum)?\.?(?: of)?)\s*:?\s*$/i;
function ends(v, before, after, plus = false) {
  if (TOP_BEFORE.test(before)) return { min: null, max: v };
  return { min: v, max: plus || FLOOR_BEFORE.test(before) || FLOOR_AFTER.test(after) ? null : v };
}

function pay(text) {
  const t = plainText(text).replace(/\s+/g, ' ');
  const around = (m) => ({ before: t.slice(Math.max(0, m.index - 60), m.index), after: t.slice(m.index + m[0].length, m.index + m[0].length + 50) });
  const isPay = (m) => {
    const { before, after } = around(m);
    return !NOT_PAY_BEFORE.test(before) && !NOT_PAY_AFTER.test(after);
  };
  // Lakhs per annum. "LPA" says pay by itself; a bare "10-20 lakh" (customers,
  // orders) counts only beside a rupee sign or a word for pay.
  const RS = '(₹|(?<![a-z])rs\\.?|(?<![a-z])inr)?\\s*';
  const L = '(lpa|l\\.p\\.a\\.?|lakhs?(?:\\s*(?:per annum|p\\.?a\\.?|a year))?|lacs?(?:\\s*(?:per annum|p\\.?a\\.?))?|l)';
  const LAKH = [
    [new RegExp(`${RS}(\\d{1,3}(?:\\.\\d{1,2})?)\\s*${L}?\\s*(?:-|–|—|to)\\s*(?:(?:₹|rs\\.?|inr)\\s*)?(\\d{1,3}(?:\\.\\d{1,2})?)\\s*${L}(?![a-z])`, 'gi'), (m) => ({ min: +m[2], max: +m[4], unit: m[5], rs: m[1] })],
    [new RegExp(`${RS}(\\d{1,3}(?:\\.\\d{1,2})?)\\s*(\\+)?\\s*(lpa|l\\.p\\.a\\.?|lakhs?\\s*(?:per annum|p\\.?a\\.?|a year)|lacs?\\s*(?:per annum|p\\.?a\\.?))(?![a-z])`, 'gi'), (m) => ({ min: +m[2], max: null, plus: !!m[3], unit: m[4], rs: m[1] })],
  ];
  for (const [re, f] of LAKH) {
    for (const m of t.matchAll(re)) {
      const r = f(m);
      const sure = /^l\.?p|annum|p\.?a|a year/i.test(r.unit);
      const { before, after } = around(m);
      if (/^l$/i.test(r.unit) && !r.rs) continue; // "10-15 L" with no rupee sign: litres, sizes
      if (!sure && !r.rs && !PAY_WORDS.test(`${before.slice(-40)} ${after.slice(0, 20)}`)) continue;
      if (!isPay(m) || (r.max != null && r.max < r.min) || (r.max ?? r.min) > 300) continue;
      const e = r.max == null ? ends(r.min * 1e5, before, after, r.plus) : { min: r.min * 1e5, max: r.max * 1e5 };
      return { ...e, currency: 'INR', period: 'year', quote: m[0].trim() };
    }
  }
  // Crores (senior roles), only beside a rupee sign or a word for pay.
  for (const m of t.matchAll(/(₹|(?<![a-z])rs\.?|(?<![a-z])inr)?\s*(\d{1,2}(?:\.\d{1,2})?)\s*(?:-|–|to)\s*(\d{1,2}(?:\.\d{1,2})?)\s*(?:cr|crores?)\b/gi)) {
    const { before, after } = around(m);
    if (!PAY_WORDS.test(`${before.slice(-40)} ${after.slice(0, 20)}`) || !isPay(m) || +m[3] < +m[2]) continue;
    return { min: +m[2] * 1e7, max: +m[3] * 1e7, currency: 'INR', period: 'year', quote: m[0].trim() };
  }
  // A currency amount range with k/K or full digits: "$120k – $150k", "INR 15,00,000 - 20,00,000".
  const AMT = '(\\d{1,3}(?:[,\\d]{0,12})(?:\\.\\d+)?)\\s*([kKmM])?';
  // Letter currencies must start a word: "yrs 1–7" (years) is not "rs 1–7".
  const CURS = '(₹|(?<![a-z])rs\\.?|(?<![a-z])inr|\\$|(?<![a-z])usd|£|(?<![a-z])gbp|€|(?<![a-z])eur|(?<![a-z])sgd|(?<![a-z])s\\$|(?<![a-z])cad|(?<![a-z])aud|(?<![a-z])aed|(?<![a-z])chf)';
  const re = new RegExp(`${CURS}\\s*${AMT}\\s*(?:-|–|—|to)\\s*${CURS}?\\s*${AMT}(?:\\s*(?:per|/|a)\\s*(year|annum|yr|month|mo|hour|hr))?`, 'gi');
  for (const m of t.matchAll(re)) {
    if (!isPay(m)) continue;
    const cur = CUR[m[1].toLowerCase()] || null;
    const val = (n, k) => Number(String(n).replace(/,/g, '')) * (k ? (k.toLowerCase() === 'k' ? 1e3 : 1e6) : 1);
    let per = (m[7] || '').toLowerCase();
    // "$120–150k": the unit after the second figure is the first one's too.
    const min = val(m[2], m[3] || (m[6] && Number(String(m[2]).replace(/,/g, '')) < 1000 ? m[6] : null));
    const max = val(m[5], m[6]);
    if (!per) {
      // No unit right after the range: read the next few words ("…$9,500 a month", "hourly").
      const after = t.slice(m.index + m[0].length, m.index + m[0].length + 60).toLowerCase();
      if (/^\W{0,3}(?:usd|inr|gbp|eur)?\s*(?:\/|per|a|each)\s*(month|mo\b)|^\W{0,3}monthly/.test(after)) per = 'month';
      else if (/^\W{0,3}(?:usd|inr|gbp|eur)?\s*(?:\/|per|an?|each)\s*(hour|hr\b)|^\W{0,3}hourly/.test(after)) per = 'hour';
      else if (/^\W{0,3}(?:usd|inr|gbp|eur)?\s*(?:\/|per|a|each)\s*(year|annum|yr\b)|^\W{0,3}(annually|yearly)/.test(after)) per = 'year';
    }
    const period = /mo/.test(per) ? 'month' : /h/.test(per) ? 'hour' : 'year';
    if (!cur || !(min > 0) || max < min) continue;
    // No salary is over 3 million a year in a foreign currency or ₹30 crore: company money.
    if (max > (cur === 'INR' ? 3e8 : cur === 'JPY' ? 1e8 : 3e6)) continue;
    // Unit not stated and a yearly reading makes no sense (under 15,000 a year in a
    // foreign currency): keep only the employer's words, never a guessed period.
    if (!per && cur !== 'INR' && max < 15000) return { min: null, max: null, currency: null, period: null, quote: m[0] };
    // A yearly rupee "salary" under ₹10,000 with no lakh or thousand unit is
    // not pay at all (a count, a range of years): never shown as pay.
    if (cur === 'INR' && period === 'year' && max < 1e4) continue;
    // "₹25,000 – ₹40,000" with no unit is a monthly figure as often as not: words only.
    if (cur === 'INR' && !per && max < 1e5) return { min: null, max: null, currency: null, period: null, quote: m[0].trim() };
    return { min, max, currency: cur, period, quote: m[0] };
  }
  // A single stipend / salary: "Stipend: ₹40,000 per month", "Stipend: 25K per month".
  const one = /(stipend|salary|ctc|compensation)\s*(?:of|:|-|is)?\s*(up ?to|from|starting(?: at| from)?|min(?:imum)?(?: of)?|at least)?\s*(₹|rs\.?|inr|\$|usd)?\s*(\d{1,3}(?:[,\d]{0,12}))\s*(k)?\s*(?:\/-)?\s*(?:\/|per|a)\s*(month|annum|year)/i.exec(t);
  if (one && (one[3] || one[5])) {
    const v = Number(one[4].replace(/,/g, '')) * (one[5] ? 1e3 : 1);
    // "25K per month" without a currency: the employer's words, no currency guessed.
    if (!one[3]) return { min: null, max: null, currency: null, period: null, quote: one[0] };
    const before = one[2] || t.slice(Math.max(0, one.index - 30), one.index);
    return { ...ends(v, before, t.slice(one.index + one[0].length, one.index + one[0].length + 20)), currency: CUR[one[3].toLowerCase()], period: /month/i.test(one[6]) ? 'month' : 'year', quote: one[0] };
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
  reconcile, typeInText, statedLevel, parsePlace, parsePlaces, workMode, jobType, level, LEVELS, experience, pay, yearlyInr, cleanTitle, titleKey, IN_CITIES };
