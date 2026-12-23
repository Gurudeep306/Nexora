/*
  Jobs: sample postings for tests and the offline development seed
  (scripts/jobs/dev-seed.cjs). Every company is made up and every domain ends
  in .example (reserved; it never resolves), so nothing here can be taken for
  a real opening. The descriptions are written in the many shapes real job
  systems send: real headings, bold lines used as headings, ALL CAPS lines,
  "•" typed as bullets, lines ending in ":", tables and stray inline styles,
  so the reader in src/jobs/text.js is exercised on all of them.

  Deterministic: the same list every run (a seeded generator, dates relative
  to a fixed day so tests do not drift).
*/
'use strict';

const COMPANIES = [
  { id: 'kestrel-pay', name: 'Kestrel Pay', domain: 'kestrelpay.example', kind: 'startup', hq: 'Bengaluru, India', ats: 'lever', about: 'Payments infrastructure for small businesses across India.' },
  { id: 'northwind-systems', name: 'Northwind Systems', domain: 'northwind.example', kind: 'product', hq: 'Hyderabad, India', ats: 'greenhouse', about: 'Developer tools for building and running distributed systems.' },
  { id: 'ardent-cloud', name: 'Ardent Cloud', domain: 'ardentcloud.example', kind: 'product', hq: 'Seattle, United States', ats: 'workday', about: 'A public cloud provider with regions in Mumbai and Hyderabad.' },
  { id: 'vantage-data', name: 'Vantage Data', domain: 'vantagedata.example', kind: 'startup', hq: 'Pune, India', ats: 'ashby', about: 'An analytics database built for very large event streams.' },
  { id: 'lumen-robotics', name: 'Lumen Robotics', domain: 'lumenrobotics.example', kind: 'startup', hq: 'Chennai, India', ats: 'smartrecruiters', about: 'Autonomous mobile robots for warehouses.' },
  { id: 'indus-compute', name: 'Indus Compute', domain: 'induscompute.example', kind: 'product', hq: 'Bengaluru, India', ats: 'greenhouse', about: 'GPU servers and the software that schedules them.' },
  { id: 'saffron-health', name: 'Saffron Health', domain: 'saffronhealth.example', kind: 'startup', hq: 'Gurugram, India', ats: 'lever', about: 'Electronic health records for clinics in tier-2 cities.' },
  { id: 'meridian-bank-tech', name: 'Meridian Bank Technology', domain: 'meridianbank.example', kind: 'enterprise', hq: 'Mumbai, India', ats: 'workday', about: 'The technology centre of a retail bank.' },
  { id: 'polaris-games', name: 'Polaris Games', domain: 'polarisgames.example', kind: 'studio', hq: 'Pune, India', ats: 'workable', about: 'Mobile games played by millions every day.' },
  { id: 'cobalt-security', name: 'Cobalt Security', domain: 'cobaltsec.example', kind: 'product', hq: 'London, United Kingdom', ats: 'ashby', about: 'Finding vulnerabilities in code before it ships.' },
  { id: 'tessera-ai', name: 'Tessera AI', domain: 'tessera.example', kind: 'startup', hq: 'Bengaluru, India', ats: 'ashby', about: 'Speech and language models for Indian languages.' },
  { id: 'harbor-logistics', name: 'Harbor Logistics', domain: 'harborlogistics.example', kind: 'enterprise', hq: 'Noida, India', ats: 'smartrecruiters', about: 'Freight software for shippers and carriers.' },
  { id: 'quanta-markets', name: 'Quanta Markets', domain: 'quantamarkets.example', kind: 'trading', hq: 'Mumbai, India', ats: 'greenhouse', about: 'A trading firm that builds its own exchange connectivity.' },
  { id: 'fernwood-edu', name: 'Fernwood Learning', domain: 'fernwood.example', kind: 'startup', hq: 'Remote', ats: 'recruitee', about: 'Online courses with live mentors.' },
];

// A small seeded generator: the same numbers every run.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const R = rng(20261220);
const pick = (a) => a[Math.floor(R() * a.length)];

const ROLES = [
  { title: 'Software Engineer I, Backend', dept: 'Engineering · Payments', skills: ['Java', 'Spring Boot', 'PostgreSQL', 'Kafka', 'REST APIs'], exp: '0-2 years of experience building backend services', level: 'entry' },
  { title: 'Software Development Engineer II', dept: 'Engineering', skills: ['Go', 'Kubernetes', 'gRPC', 'distributed systems', 'MySQL'], exp: '3-5 years of experience in software development', level: 'mid' },
  { title: 'Senior Software Engineer, Platform', dept: 'Platform Engineering', skills: ['Rust', 'Linux', 'Kubernetes', 'Terraform', 'AWS'], exp: '6+ years of experience building infrastructure software', level: 'senior' },
  { title: 'Frontend Engineer (React)', dept: 'Product Engineering', skills: ['React', 'TypeScript', 'CSS', 'accessibility', 'GraphQL'], exp: '2-4 years of experience in frontend development', level: 'mid' },
  { title: 'Software Engineering Intern (Summer 2027)', dept: 'University Programs', skills: ['data structures', 'algorithms', 'Python', 'Java', 'Git'], exp: 'Open to students graduating in 2027 or 2028; no prior experience required', level: 'internship', type: 'Internship' },
  { title: 'Machine Learning Engineer', dept: 'AI Research', skills: ['Python', 'PyTorch', 'CUDA', 'transformers', 'MLOps'], exp: '2-5 years of experience training and serving models', level: 'mid' },
  { title: 'Data Engineer', dept: 'Data Platform', skills: ['SQL', 'Spark', 'Airflow', 'Python', 'dbt'], exp: '1-3 years of experience with data pipelines', level: 'junior' },
  { title: 'Site Reliability Engineer', dept: 'Infrastructure', skills: ['Linux', 'Prometheus', 'Kubernetes', 'Go', 'incident response'], exp: '3-6 years of experience running production systems', level: 'mid' },
  { title: 'Android Engineer', dept: 'Mobile', skills: ['Kotlin', 'Android', 'Jetpack Compose', 'Coroutines', 'Gradle'], exp: '2-4 years of experience shipping Android apps', level: 'mid' },
  { title: 'Security Engineer, Application Security', dept: 'Security', skills: ['threat modeling', 'OWASP', 'Python', 'code review', 'cryptography'], exp: '3+ years of experience in application security', level: 'mid' },
  { title: 'Graduate Engineer Trainee – Software (2026 batch)', dept: 'Technology', skills: ['C++', 'data structures', 'SQL', 'operating systems', 'computer networks'], exp: 'Freshers from the 2026 batch', level: 'entry' },
  { title: 'Full Stack Developer', dept: 'Engineering', skills: ['Node.js', 'React', 'MongoDB', 'TypeScript', 'Docker'], exp: '1-3 years of experience as a full stack developer', level: 'junior' },
  { title: 'Embedded Software Engineer', dept: 'Robotics R&D', skills: ['C', 'C++', 'RTOS', 'embedded Linux', 'CAN'], exp: '2-5 years of experience in embedded systems', level: 'mid' },
  { title: 'Quantitative Developer, Low Latency', dept: 'Trading Technology', skills: ['C++', 'Linux', 'networking', 'multithreading', 'Python'], exp: '2+ years of experience writing low latency C++', level: 'mid' },
  { title: 'Staff Software Engineer, Distributed Storage', dept: 'Storage', skills: ['C++', 'distributed systems', 'consensus', 'Linux', 'performance'], exp: '10+ years of experience building storage systems', level: 'lead' },
  { title: 'QA Automation Engineer', dept: 'Quality Engineering', skills: ['Selenium', 'Java', 'API testing', 'CI/CD', 'Cypress'], exp: '2-4 years of experience in test automation', level: 'mid' },
  { title: 'Data Scientist', dept: 'Analytics', skills: ['Python', 'statistics', 'SQL', 'scikit-learn', 'experimentation'], exp: '1-3 years of experience as a data scientist', level: 'junior' },
  { title: 'Game Developer (Unity)', dept: 'Studio', skills: ['C#', 'Unity', 'game physics', 'shaders', 'profiling'], exp: '1-4 years of experience making games', level: 'junior' },
  { title: 'DevOps Engineer', dept: 'Cloud Operations', skills: ['AWS', 'Terraform', 'Docker', 'Jenkins', 'Bash'], exp: '2-5 years of experience in DevOps', level: 'mid' },
  { title: 'Graduate Apprentice – IT (2026 batch)', dept: 'Information Technology', skills: ['SQL', 'Linux', 'computer networks', 'Python', 'Git'], exp: 'Freshers from the 2026 batch; one-year apprenticeship under the Apprentices Act', level: 'entry', type: 'Apprenticeship' },
  { title: 'Part-time Python Developer', dept: 'Engineering', skills: ['Python', 'Django', 'PostgreSQL', 'REST APIs', 'Docker'], exp: '1-2 years of experience with Python', level: 'junior', type: 'Part-time' },
  { title: 'Contract Data Engineer (6 months)', dept: 'Data Platform', skills: ['SQL', 'Spark', 'Airflow', 'AWS', 'Python'], exp: '3-5 years of experience with data pipelines', level: 'mid', type: 'Contract' },
  { title: 'Research Intern, Speech Recognition', dept: 'AI Research', skills: ['Python', 'PyTorch', 'signal processing', 'deep learning', 'linear algebra'], exp: 'Students in a master’s or PhD programme; no prior experience required', level: 'internship', type: 'Internship' },
];

const PLACES = [
  ['Bengaluru, Karnataka, India'], ['Hyderabad, Telangana, India'], ['Pune, India'], ['Chennai, India'], ['Gurugram, Haryana, India'],
  ['Noida, Uttar Pradesh, India'], ['Mumbai, Maharashtra, India'], ['Bengaluru, India', 'Hyderabad, India'], ['Remote - India'],
  ['Bangalore', 'Pune', 'Remote (India)'], ['London, United Kingdom'], ['Singapore'], ['Seattle, WA, United States'], ['Berlin, Germany'],
];
const PAY_IN = ['₹12–18 LPA', '₹8–12 LPA', '₹25–40 LPA', '₹18–28 LPA', 'CTC of ₹14 LPA', '₹45–70 LPA', '₹6–9 LPA'];
const PAY_ABROAD = ['$140k – $185k per year', '£70K – £95K', 'SGD 90,000 – 130,000 per year', '€65k – €85k'];

// Each template writes the description in a different shape real job systems use.
const TEMPLATES = [
  // 1. Clean headings (Greenhouse style).
  (r, c, x) => `<h2>About ${c.name}</h2><p>${c.about} We are a team of ${x.team} engineers who care about reliable software and clear writing.</p>
<h2>About the role</h2><p>You will join the ${r.dept} team and own services that handle ${x.scale} requests a day. ${x.extra}</p>
<h2>What you'll do</h2><ul><li>Design, build and run services in ${r.skills[0]} and ${r.skills[1]}.</li><li>Write design documents and review your teammates' code.</li><li>Take part in an on-call rotation once every ${x.oncall} weeks, with a calm, blameless culture.</li><li>Measure what you ship and make it faster.</li></ul>
<h2>What we're looking for</h2><ul><li>${x.exp}.</li><li>Strong fundamentals in data structures, algorithms and ${r.skills[2]}.</li><li>Comfort with ${r.skills[3]}.</li><li>A B.E./B.Tech, M.Tech or MCA in Computer Science or a related branch.</li></ul>
<h2>Nice to have</h2><ul><li>Experience with ${r.skills[4]}.</li><li>Open-source contributions.</li></ul>
<h2>Compensation and benefits</h2><p>${x.pay}. Health insurance for you and your family, a learning budget, and 24 days of paid leave.</p>
<h2>Our hiring process</h2><ol><li>A 30-minute call with a recruiter.</li><li>A coding round (60 minutes).</li><li>A system design round.</li><li>A conversation with the hiring manager.</li></ol>
<p><em>${c.name} is an equal opportunity employer.</em></p>`,
  // 2. Bold paragraphs as headings, "•" bullets typed as text (Workday style).
  (r, c, x) => `<p><b>Job Description</b></p><p>${c.name} is hiring a ${r.title} for its ${r.dept} group. ${x.extra}</p><p><b>Key Responsibilities:</b></p><p>• Build features end to end in ${r.skills[0]}<br>• Improve test coverage and reliability<br>• Work with product managers on requirements<br>• Mentor interns</p><p><b>Basic Qualifications:</b></p><p>• ${x.exp}<br>• Bachelor's degree in Computer Science, IT or ECE<br>• Knowledge of ${r.skills[1]} and ${r.skills[2]}</p><p><b>Preferred Qualifications:</b></p><p>• Familiarity with ${r.skills[3]} and ${r.skills[4]}<br>• Good written English</p><p><b>Location:</b> ${x.placeText}</p><p><span style="font-family:Arial;color:#333">${x.pay}</span></p><p><b>Equal Opportunity</b></p><p>We welcome applicants of every background. We provide reasonable accommodation on request.</p>`,
  // 3. ALL CAPS lines and colons (SmartRecruiters / careers site style).
  (r, c, x) => `<p>COMPANY DESCRIPTION</p><p>${c.about}</p><p>JOB DESCRIPTION</p><p>As a ${r.title} you will help us ${x.mission}.</p><p>Responsibilities:</p><ul><li>Own a part of our ${r.skills[0]} codebase.</li><li>Ship weekly and measure the result.</li><li>Debug issues across the stack.</li></ul><p>QUALIFICATIONS</p><ul><li>${x.exp}.</li><li>Hands-on with ${r.skills[1]}, ${r.skills[2]} and ${r.skills[3]}.</li><li>Degree in CSE, IT or a related field; minimum 60% or 6.5 CGPA throughout.</li></ul><p>ADDITIONAL INFORMATION</p><p>${x.pay}. Work mode: ${x.mode}. All your information will be kept confidential.</p>`,
  // 4. Lever lists.
  (r, c, x) => `<div>${c.name} builds ${c.about.toLowerCase().replace(/\.$/, '')}. ${x.extra}</div><h3>In this role you will</h3><ul><li>Build and own ${r.skills[0]} services</li><li>Partner with design and product</li><li>Raise the bar for code quality</li></ul><h3>You have</h3><ul><li>${x.exp}</li><li>Experience with ${r.skills[1]} and ${r.skills[2]}</li><li>Clear communication</li></ul><h3>Bonus points</h3><ul><li>${r.skills[3]}</li><li>${r.skills[4]}</li></ul><h3>What we offer</h3><ul><li>${x.pay}</li><li>Flexible hours</li><li>A yearly team offsite</li></ul>`,
  // 5. A table of facts and a short intro (campus style).
  (r, c, x) => `<p>${c.name} invites applications for <strong>${r.title}</strong>.</p><table><tr><th>Eligibility</th><td>B.E./B.Tech (CSE, IT, ECE), MCA; ${x.exp}</td></tr><tr><th>Location</th><td>${x.placeText}</td></tr><tr><th>Pay</th><td>${x.pay}</td></tr><tr><th>Bond</th><td>None</td></tr></table><h4>Selection process</h4><ol><li>Online test: aptitude and coding (90 minutes)</li><li>Two technical interviews</li><li>HR interview</li></ol><h4>Skills we test</h4><p>${r.skills.join(', ')}.</p><h4>How to apply</h4><p>Apply on our careers site before the last date. Shortlisted candidates will be emailed.</p>`,
];

const EXTRA = [
  'You will work closely with a small team and see your work reach users within days.',
  'Our engineers write design documents before code and keep them current.',
  'We run everything on our own platform, so you will learn how each layer works.',
  'This team is growing from 6 to 12 people this year.',
];
const MISSIONS = ['move money safely for small shops', 'make cloud bills smaller', 'teach robots to see shelves', 'make health records portable'];

const DAY = 86400e3;
const BASE = Date.parse('2026-12-20T06:00:00Z');

function makePostings() {
  const out = [];
  let n = 0;
  for (const c of COMPANIES) {
    const count = 6 + Math.floor(R() * 10);
    // Each company lists a role once (real boards rarely repeat a title in one city).
    const roles = ROLES.map((r) => [R(), r]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    for (let i = 0; i < count; i++) {
      const r = roles[i % roles.length];
      const places = pick(PLACES);
      const abroad = !places.some((p) => /india|bangalore|pune|remote/i.test(p));
      const payStated = R() < 0.55;
      const pay = payStated ? (abroad ? pick(PAY_ABROAD) : r.level === 'internship' ? 'Stipend: ₹50,000 per month' : pick(PAY_IN)) : 'Competitive pay and benefits';
      const remote = places.some((p) => /remote/i.test(p));
      const x = {
        team: 20 + Math.floor(R() * 200),
        scale: pick(['two million', 'forty million', 'a billion']),
        oncall: 4 + Math.floor(R() * 4),
        exp: r.exp,
        pay,
        extra: pick(EXTRA),
        mission: pick(MISSIONS),
        placeText: places.join('; '),
        mode: remote ? 'Remote' : pick(['Hybrid, three days in the office', 'On-site']),
      };
      const tpl = TEMPLATES[(n + i) % TEMPLATES.length];
      // Posting dates spread over fourteen months, most of them recent.
      const ageDays = R() < 0.7 ? Math.floor(R() * 30) : Math.floor(R() * 420);
      const postedAt = new Date(BASE - ageDays * DAY).toISOString();
      const closes = R() < 0.25 ? new Date(BASE + (2 + Math.floor(R() * 25)) * DAY).toISOString() : null;
      const id = `${c.id}-${i + 1}`;
      out.push({
        company: c.id,
        externalId: id,
        title: r.title,
        url: `https://careers.${c.domain}/jobs/${id}`,
        applyUrl: `https://careers.${c.domain}/jobs/${id}/apply`,
        locations: places,
        countryCodes: [],
        workplace: remote ? 'remote' : null,
        department: r.dept,
        typeText: r.type || 'Full-time',
        postedAt,
        updatedAt: postedAt,
        closesAt: closes,
        reqId: `R-${10000 + n * 31 + i}`,
        descriptionHtml: tpl(r, c, x),
        salary: null,
        payText: null,
      });
    }
    n++;
  }
  // The same opening listed twice by one company (a second requisition with the
  // same words): the pipeline must join it, not show it twice.
  const dupOf = out.find((p) => p.company === 'northwind-systems');
  out.push({ ...dupOf, externalId: `${dupOf.externalId}-repost`, reqId: dupOf.reqId, url: `${dupOf.url}?ref=repost` });
  return out;
}

const POSTINGS = makePostings();

module.exports = { COMPANIES, POSTINGS };
