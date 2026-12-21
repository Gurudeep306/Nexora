// Jobs: importing links from a sheet, a PDF or a pasted list (src/jobs/importer.js;
// owner, 2026-12-21). Every link is read only from the company's own job pages.
const test = require('node:test');
const assert = require('node:assert/strict');
const I = require('../src/jobs/importer');

test('links are read out of any text, cleaned and without repeats', () => {
  const sheet = 'Company,Link\nPostman,"https://boards.greenhouse.io/postman/jobs/1."\nX (https://jobs.lever.co/x/1), again https://jobs.lever.co/x/1#apply\nnot a link, ftp://x.y/z';
  assert.deepEqual(I.linksIn(sheet), ['https://boards.greenhouse.io/postman/jobs/1', 'https://jobs.lever.co/x/1']);
});

test("each job system's links are recognised, down to the board and the job", () => {
  const c = (u) => I.classify(u);
  assert.deepEqual(c('https://boards.greenhouse.io/postman/jobs/7123456'), { kind: 'greenhouse', slug: 'postman', job: '7123456' });
  assert.deepEqual(c('https://job-boards.greenhouse.io/cloudsek'), { kind: 'greenhouse', slug: 'cloudsek', job: null });
  assert.deepEqual(c('https://boards.greenhouse.io/embed/job_app?for=stripe&token=9'), { kind: 'greenhouse', slug: 'stripe', job: '9' });
  assert.deepEqual(c('https://jobs.lever.co/100ms/abc-123/apply'), { kind: 'lever', slug: '100ms', job: 'abc-123' });
  assert.deepEqual(c('https://jobs.ashbyhq.com/Sarvam/xyz'), { kind: 'ashby', slug: 'sarvam', job: 'xyz' });
  assert.deepEqual(c('https://jobs.smartrecruiters.com/BoschGroup/744000-swe'), { kind: 'smartrecruiters', slug: 'BoschGroup', job: '744000-swe' });
  assert.deepEqual(c('https://apply.workable.com/acme/j/ABC123/'), { kind: 'workable', slug: 'acme', job: 'ABC123' });
  assert.deepEqual(c('https://acme.recruitee.com/o/backend-dev'), { kind: 'recruitee', slug: 'acme', job: 'backend-dev' });
  assert.deepEqual(c('https://nvidia.wd5.myworkdayjobs.com/en-US/NVIDIAExternalCareerSite/job/India/Engineer_JR1'), { kind: 'workday', host: 'nvidia.wd5.myworkdayjobs.com', tenant: 'nvidia', site: 'NVIDIAExternalCareerSite', job: 'Engineer_JR1' });
  assert.deepEqual(c('https://www.accenture.com/in-en/careers/jobdetails?id=R1'), { kind: 'page' });
  assert.equal(c('mailto:hr@x.com'), null);
});
