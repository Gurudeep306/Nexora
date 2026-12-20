// Jobs: a logo from Wikidata only on an exact match (src/jobs/logo-wikidata.js).
// The item's official website must be the company's own domain, so a namesake
// never lends its logo; deprecated claims are ignored; preferred ones win; the
// file comes through Commons' own redirect at 256 px. Offline: the network is
// replaced by recorded answers.
const test = require('node:test');
const assert = require('node:assert/strict');
const { wikidataLogo, pickEntity, claimValues } = require('../src/jobs/logo-wikidata');

const claim = (value, rank = 'normal') => ({ rank, mainsnak: { snaktype: 'value', datavalue: { value } } });
const ENTITIES = {
  Q1: { claims: { P856: [claim('https://www.acme-river.org/')], P154: [claim('Acme River logo.svg')] } }, // a namesake
  Q2: {
    claims: {
      P856: [claim('https://old-acme.com/', 'deprecated'), claim('https://www.acme.com/')],
      P154: [claim('Acme old.png', 'deprecated'), claim('Acme 2019.svg'), claim('Acme 2024.svg', 'preferred')],
    },
  },
  Q3: { claims: { P856: [claim('https://acme.com')] } }, // right site, no logo
};

function io(log) {
  return {
    async getJson(url) {
      log.push(url);
      const u = new URL(url);
      if (u.searchParams.get('action') === 'wbsearchentities') return { data: { search: [{ id: 'Q1' }, { id: 'Q3' }, { id: 'Q2' }, { id: 'bad' }] } };
      return { data: { entities: Object.fromEntries(u.searchParams.get('ids').split('|').map((id) => [id, ENTITIES[id]])) } };
    },
    async getBuffer(url) {
      log.push(url);
      return { body: Buffer.from('png') };
    },
  };
}

test('claim values: best rank first, deprecated left out', () => {
  assert.deepEqual(claimValues(ENTITIES.Q2, 'P154'), ['Acme 2024.svg', 'Acme 2019.svg']);
  assert.deepEqual(claimValues(ENTITIES.Q2, 'P856'), ['https://www.acme.com/']);
});

test('only an item whose official website is the domain, and only with a logo', () => {
  assert.deepEqual(pickEntity(['Q1', 'Q3', 'Q2'], ENTITIES, 'acme.com'), { id: 'Q2', file: 'Acme 2024.svg' });
  assert.equal(pickEntity(['Q1', 'Q3', 'Q2'], ENTITIES, 'acme.in'), null);
  assert.equal(pickEntity(['Q2'], ENTITIES, 'old-acme.com'), null);
});

test('fetches the preferred file at 256 px through Commons and names its page', async () => {
  const log = [];
  const got = await wikidataLogo({ name: 'Acme', domain: 'acme.com' }, io(log));
  assert.equal(got.wikidata, 'Q2');
  assert.equal(got.from, 'https://commons.wikimedia.org/wiki/File:Acme_2024.svg');
  assert.match(log[0], /^https:\/\/www\.wikidata\.org\/w\/api\.php\?action=wbsearchentities&search=Acme&/);
  assert.match(log[1], /ids=Q1%7CQ3%7CQ2&/);
  assert.equal(log[2], 'https://commons.wikimedia.org/w/index.php?title=Special:Redirect/file/Acme_2024.svg&width=256');
});

test('no request for reserved names or a missing domain', async () => {
  const log = [];
  assert.equal(await wikidataLogo({ name: 'Acme', domain: 'acme.example' }, io(log)), null);
  assert.equal(await wikidataLogo({ name: 'Acme', domain: '' }, io(log)), null);
  assert.equal(await wikidataLogo({ name: '', domain: 'acme.com' }, io(log)), null);
  assert.deepEqual(log, []);
});
