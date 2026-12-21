// Jobs: each job system's reader turns its public answer into one posting
// shape, offline (answers are small samples in the systems' published formats,
// for made-up companies), and the network guard refuses private addresses.
const test = require('node:test');
const assert = require('node:assert/strict');

// Stub the network before the readers take their references to it.
const net = require('../src/jobs/net');
const answers = new Map();
const real = { getJson: net.getJson, postJson: net.postJson };
net.getJson = async (url) => {
  for (const [re, data] of answers) if (re.test(url)) return { data };
  throw new Error(`no sample for ${url}`);
};
net.postJson = net.getJson;
const ats = require('../src/jobs/sources/ats');

const JD = '<h2>About the role</h2><p>Build payment APIs in Go.</p><h2>Requirements</h2><ul><li>2-4 years of experience</li></ul>';

test('Greenhouse: escaped HTML, offices and requisition id', async () => {
  answers.set(/boards-api\.greenhouse\.io/, {
    jobs: [{ id: 101, title: 'Backend Engineer', absolute_url: 'https://boards.greenhouse.io/kestrel/jobs/101', location: { name: 'Bengaluru, India' }, offices: [{ name: 'Pune' }], departments: [{ name: 'Engineering' }], first_published: '2026-12-01T10:00:00Z', updated_at: '2026-12-02T10:00:00Z', requisition_id: 'R-77', content: JD.replace(/</g, '&lt;').replace(/>/g, '&gt;'), company_name: 'Kestrel Pay' }],
  });
  const { postings } = await ats.greenhouse.list({ ats: { slug: 'kestrel' } });
  assert.equal(postings.length, 1);
  const p = postings[0];
  assert.equal(p.externalId, '101');
  assert.equal(p.reqId, 'R-77');
  assert.deepEqual(p.locations, ['Bengaluru, India', 'Pune']);
  assert.equal(p.department, 'Engineering');
  assert.equal(p.postedAt, '2026-12-01T10:00:00.000Z');
});

test('Lever: lists become part of the description; pay range kept with its period', async () => {
  answers.set(/api\.lever\.co/, [
    { id: 'abc', text: 'Android Engineer', hostedUrl: 'https://jobs.lever.co/kestrel/abc', applyUrl: 'https://jobs.lever.co/kestrel/abc/apply', categories: { location: 'Chennai', commitment: 'Full-time', team: 'Mobile' }, country: 'in', workplaceType: 'hybrid', createdAt: 1764000000000, descriptionBody: '<p>Ship the app.</p>', lists: [{ text: 'You have', content: '<li>Kotlin</li>' }], salaryRange: { min: 1800000, max: 2600000, currency: 'INR', interval: 'per-year-salary' } },
  ]);
  const { postings } = await ats.lever.list({ ats: { slug: 'kestrel' } });
  const p = postings[0];
  assert.match(p.descriptionHtml, /<h3>You have<\/h3><ul><li>Kotlin<\/li><\/ul>/);
  assert.deepEqual(p.countryCodes, ['IN']);
  assert.equal(p.workplace, 'hybrid');
  assert.deepEqual(p.salary, { min: 1800000, max: 2600000, currency: 'INR', period: 'year' });
});

test('Ashby: unlisted jobs are skipped; remote and compensation read', async () => {
  answers.set(/api\.ashbyhq\.com/, {
    jobs: [
      { id: 'j1', title: 'Data Engineer', jobUrl: 'https://jobs.ashbyhq.com/vantage/j1', location: 'Remote - India', isRemote: true, employmentType: 'FullTime', publishedAt: '2026-12-10T00:00:00Z', descriptionHtml: JD, isListed: true, compensation: { summaryComponents: [{ compensationType: 'Salary', minValue: 1500000, maxValue: 2200000, currencyCode: 'INR', interval: '1 YEAR' }] } },
      { id: 'j2', title: 'Hidden role', jobUrl: 'https://jobs.ashbyhq.com/vantage/j2', isListed: false },
    ],
  });
  const { postings } = await ats.ashby.list({ ats: { slug: 'vantage' } });
  assert.equal(postings.length, 1);
  assert.equal(postings[0].workplace, 'remote');
  assert.equal(postings[0].salary.currency, 'INR');
});

test('the network guard refuses private and odd addresses', () => {
  for (const ip of ['127.0.0.1', '10.1.2.3', '192.168.1.1', '169.254.169.254', '::1', 'fd00::1', '::ffff:127.0.0.1']) assert.equal(net.isBlockedAddress(ip), true, ip);
  assert.equal(net.isBlockedAddress('8.8.8.8'), false);
  for (const h of ['localhost', 'printer.local', 'metadata.internal', '2130706433', '0x7f.1', 'nodot']) assert.equal(net.badHostname(h), true, h);
  assert.equal(net.badHostname('boards-api.greenhouse.io'), false);
  assert.throws(() => net.checkUrl('file:///etc/passwd'));
  assert.throws(() => net.checkUrl('http://127.0.0.1/'));
});

test.after(() => Object.assign(net, real));

test('careers sites: Phenom page data, JobPosting pages and Google results are read offline', () => {
  const careers = require('../src/jobs/sources/careers');
  // Phenom: the job sits in phApp.ddo, with braces and quotes inside strings.
  const page = `<script>phApp.ddo = {"jobDetail":{"status":200,"data":{"job":{"title":"Cloud Engineer","jobId":"2033846","description":"<p>Build {fast} \\"things\\"</p>","multi_location":["Bangalore, India","Pune, India"]}}}};\nphApp.x = 1;</script>`;
  const ddo = careers.phenomDdo(page);
  assert.equal(ddo.jobDetail.data.job.title, 'Cloud Engineer');
  assert.match(ddo.jobDetail.data.job.description, /Build \{fast\} "things"/);
  // schema.org JobPosting, as Accenture and Vanguard publish it.
  const ld = `<script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"WebPage"},{"@type":"JobPosting","title":"Associate Engineer","description":"<p>Test web apps.</p>","datePosted":"2026-12-02","employmentType":"FULL_TIME","identifier":{"@type":"PropertyValue","value":"R00357314"},"jobLocation":[{"@type":"Place","address":{"addressLocality":"Kochi","addressRegion":"unavailable","addressCountry":"India"}}]}]}</script>`;
  const [jp] = careers.jobPostingsIn(ld);
  const p = careers.postingFromPage('https://www.accenture.com/in-en/careers/jobdetails?id=R00357314_en', jp);
  assert.deepEqual([p.title, p.reqId, p.locations, p.typeText], ['Associate Engineer', 'R00357314', ['Kochi, India'], 'FULL_TIME']);
  // Google: the jobs in AF_initDataCallback 'ds:1'.
  const g = `<script>AF_initDataCallback({key: 'ds:1', hash: '2', data:[[["123","Software Engineer, Early Career","x",[null,"<ul><li>Write code</li></ul>"],[null,"<h3>Minimum qualifications:</h3><ul><li>BTech</li></ul>"],null,null,"Google","en-US",[["Bengaluru, Karnataka, India"]],[null,"About it"]]],null,1], sideChannel: {}});</script>`;
  const jobs = careers.googleJobs(g);
  assert.equal(jobs.length, 1);
  assert.equal(jobs[0][1], 'Software Engineer, Early Career');
  assert.equal(jobs[0][9][0][0], 'Bengaluru, Karnataka, India');
});
