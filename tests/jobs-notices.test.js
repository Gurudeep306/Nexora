// Jobs: the PSU and government notice watcher, offline. A sample notices page
// (in the shape these sites use: a table of titles and PDF links) is read; only
// CSE recruitment links on the body's own domain are kept; results and admit
// cards are not; facts come from the notice's words; nothing is published
// until staff approve it, and then it joins the feed as an official notice.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-notices-'));
process.env.DB_PATH = path.join(tmp, 'test.db');

const N = require('../src/jobs/notices');
const feed = require('../src/jobs/feed');
const { get } = require('../src/db');

const BODY = N.bodies().find((b) => b.id === 'ecil');
const PAGE = `<html><body><table>
  <tr><td>Recruitment of Graduate Engineer Trainees (Computer Science) through GATE 2027, Advt. No. 12/2026</td><td><a href="/pdf/advt-12-2026.pdf">Click here</a></td></tr>
  <tr><td><a href="/pdf/result-get-2025.pdf">Result of Graduate Engineer Trainee recruitment 2025</a></td></tr>
  <tr><td><a href="/pdf/admit-card.pdf">Admit card for Engineer written test</a></td></tr>
  <tr><td><a href="https://elsewhere.example/advt.pdf">Recruitment of Scientist B (Computer Science)</a></td></tr>
  <tr><td><a href="/tenders/t1.pdf">Tender for software licences</a></td></tr>
  <tr><td><a href="/pdf/advt-13-2026.pdf">Recruitment of Technical Officers (Electrical) on contract</a></td></tr>
</table></body></html>`;
const NOTICE = `ELECTRONICS CORPORATION OF INDIA LIMITED. Advt. No. 12/2026. Recruitment of Graduate Engineer Trainee (Computer Science) through GATE 2027 in Computer Science and Information Technology (CS).
Eligibility: B.E./B.Tech in Computer Science Engineering with 60% marks. Last date for online application: 15.01.2027. Pay: Rs. 40,000 - 1,40,000.`.repeat(3);

test('only CSE recruitment links on the body’s own domain are kept', () => {
  const links = N.noticeLinks(PAGE, BODY.page, BODY.domain)
  assert.equal(links.length, 1, JSON.stringify(links));
  assert.equal(links[0].url, `https://www.${BODY.domain}/pdf/advt-12-2026.pdf`);
  assert.match(links[0].title, /Graduate Engineer Trainees \(Computer Science\)/);
  assert.equal(links[0].pdf, true);
});

test('facts come from the notice’s own words', () => {
  const x = N.readNotice(NOTICE);
  assert.equal(x.advert, '12/2026');
  assert.equal(x.lastDate, '2027-01-15T18:29:00.000Z');
  assert.deepEqual(x.gate, { year: 2027, paper: 'CS' });
  assert.equal(x.cse, true);
  assert.ok(x.posts.some((p) => /Graduate Engineer Trainee/.test(p)));
  assert.equal(N.readNotice('A general circular about holidays.').advert, undefined);
  assert.equal(N.parseDate('5th March 2027'), '2027-03-05T18:29:00.000Z');
  assert.equal(N.parseDate('32.13.2027'), null);
});

test('a new notice waits for staff; publishing adds it to the feed as an official notice', async () => {
  const text = async () => ({ text: PAGE, url: BODY.page });
  const pdf = Buffer.from('%PDF');
  let pdfAsked = 0;
  const buffer = async () => {
    pdfAsked++;
    return { body: pdf };
  };
  // unpdf cannot read this stub, so the notice is kept with the error for staff.
  const r = await N.watchBody(BODY, { fetchText: text, fetchBuffer: buffer });
  assert.deepEqual([r.ok, r.found, r.added], [true, 1, 1]);
  assert.equal(pdfAsked, 1);
  // The same page again costs nothing.
  assert.equal((await N.watchBody(BODY, { fetchText: text, fetchBuffer: buffer })).added, 0);
  assert.equal(pdfAsked, 1);

  const list = await N.listNotices();
  assert.equal(list.items.length, 1);
  const n = list.items[0];
  assert.equal(n.state, 'new');
  await feed.reload();
  assert.equal((await feed.search({ kind: 'psu' })).total, 0, 'nothing shows before staff approve');

  const openingId = await N.publishNotice(n.id, { closesAt: '2027-01-15' }, 'staff1');
  const o = await get('SELECT * FROM jobs_openings WHERE id = ?', [openingId]);
  assert.equal(o.tier, 3);
  assert.equal(o.apply_url, n.url);
  assert.equal(o.review_state, 'approved');
  await feed.reload();
  const psu = await feed.search({ kind: 'psu,govt' });
  assert.equal(psu.total, 1);
  assert.equal(psu.items[0].company.kind, 'psu');
  assert.equal((await get('SELECT state FROM jobs_notices WHERE id = ?', [n.id])).state, 'published');
});

test('a notice off the body’s domain is never published', async () => {
  assert.equal(N.onDomain('https://www.ecil.co.in/a.pdf', 'ecil.co.in'), true);
  assert.equal(N.onDomain('https://ecil.co.in.evil.example/a.pdf', 'ecil.co.in'), false);
});

test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
