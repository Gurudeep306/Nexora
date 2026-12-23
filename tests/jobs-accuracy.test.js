// Jobs: experience, level and pay read right (src/jobs/normalize.js; the
// 2026-12-21 audit of 10,611 live openings found company history read as
// experience, "New Grad" titles as lead, and unit-less pay as yearly).
const test = require('node:test');
const assert = require('node:assert/strict');
const N = require('../src/jobs/normalize');

test("a company's own history is never the experience asked", () => {
  assert.equal(N.experience('Thoughtworks has been a pioneer for over 30 years. Requirements: Python.'), null);
  assert.equal(N.experience('With 25+ years of history, we build trading systems.'), null);
  assert.equal(N.experience('In 2027 years of work counts, over 2027 people joined.'), null, 'a year is not a number of years');
  assert.deepEqual(N.experience('Open to 2027 graduates.'), { min: 0, max: 1, quote: '2027 graduates' }, 'a graduating batch is a fresher role');
  assert.deepEqual(N.experience('We have been around for over 30 years. You have 5+ years of experience in Go.'), { min: 5, max: null, quote: '5+ years' });
  assert.deepEqual(N.experience('3-5 years of experience in Java'), { min: 3, max: 5, quote: '3-5 years of experience' });
  assert.deepEqual(N.experience('You have 3+ years building distributed systems.'), { min: 3, max: null, quote: '3+ years' });
});

test('titles that name new graduates are entry level; "Member of Technical Staff" is not lead', () => {
  assert.equal(N.level('Member of Technical Staff (New Grad)'), 'entry');
  assert.equal(N.level('Software Engineer, Early Career'), 'entry');
  assert.equal(N.level('Member of Technical Staff, Systems'), null);
  assert.equal(N.level('Staff Engineer'), 'lead');
  assert.equal(N.level('Engineer', { min: 1, max: 5 }), 'junior', '1–5 years asks for more than a fresher');
  assert.equal(N.level('Engineer', { min: 0, max: 1 }), 'entry');
});

test('pay with no unit is never given a guessed one', () => {
  assert.deepEqual(N.pay('Pay range: $5,500 to $9,500 depending on location'), { min: null, max: null, currency: null, period: null, quote: '$5,500 to $9,500 ' });
  assert.deepEqual(N.pay('Stipend $5,500 to $9,500 per month'), { min: 5500, max: 9500, currency: 'USD', period: 'month', quote: '$5,500 to $9,500 per month' });
  assert.equal(N.pay('$40 – $55 hourly').period, 'hour');
  assert.equal(N.pay('$120k – $150k').period, 'year');
  // A board's bare "230 – 350" (thousands or hourly unsaid) keeps only its words.
  const r = N.reconcile('Security Architect', 'fulltime', null, { min: 230, max: 350, currency: 'USD', period: 'year', quote: '$230 – $350' });
  assert.deepEqual(r.pay, { min: null, max: null, currency: null, period: null, quote: '$230 – $350' });
  // The title wins over "3+ years" read elsewhere for a new-grad role.
  assert.equal(N.reconcile('Software Engineer (New Grad 2027)', 'fulltime', { min: 3, max: null, quote: '3+ years' }, null).exp, null);
  assert.deepEqual(N.reconcile('Backend Engineer', 'fulltime', { min: 3, max: null, quote: '3+ years' }, null).exp, { min: 3, max: null, quote: '3+ years' });
});
