#!/usr/bin/env node
/*
  Jobs: fill in logos from Wikidata for companies that have none kept yet.

    NODE_USE_ENV_PROXY=1 JOBS_VIA_PROXY=1 node scripts/jobs/fill-logos.cjs [--limit 400]

  For every company in content/jobs/companies.json (and the notice bodies)
  without a logo in content/jobs/logos/ or a brand mark, src/jobs/logo-wikidata.js
  looks up the company on Wikidata. It is used only when the item's official
  website is the company's own domain, and the logo is a file on Wikimedia
  Commons (free or public-domain files only), fetched as a 256 px PNG. The PNG
  is checked (a real image, at least 96 px) and kept as
  content/jobs/logos/<domain>.png, with its source in _index.json. One company at
  a time with a pause, as Wikimedia's API rules ask.
*/
'use strict';

const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '../..');
const { wikidataLogo } = require(path.join(root, 'src/jobs/logo-wikidata.js'));
const { localLogo, brandSvg, sniff, pixelWidth } = require(path.join(root, 'src/jobs/logo.js'));

const OUT = path.join(root, 'content/jobs/logos');
const limit = Number((process.argv.includes('--limit') && process.argv[process.argv.indexOf('--limit') + 1]) || 400);
const indexFile = path.join(OUT, '_index.json');
const index = JSON.parse(fs.readFileSync(indexFile, 'utf8'));
index.wikidata = index.wikidata || {};

const companies = [
  ...JSON.parse(fs.readFileSync(path.join(root, 'content/jobs/companies.json'), 'utf8')).companies,
  ...JSON.parse(fs.readFileSync(path.join(root, 'content/jobs/notice-bodies.json'), 'utf8')).bodies,
];

(async () => {
  let tried = 0;
  let got = 0;
  const missing = [];
  for (const c of companies) {
    if (!c.domain || localLogo(c) || brandSvg(c)) continue;
    if (tried >= limit) break;
    tried++;
    try {
      let r;
      // Told to slow down (429): wait a minute and try the same company again, three times at most.
      for (let attempt = 0; ; attempt++) {
        try {
          r = await wikidataLogo(c);
          break;
        } catch (e) {
          if (!/429|rate/i.test(`${e.code} ${e.message}`) || attempt >= 3) throw e;
          await new Promise((res) => setTimeout(res, 60000));
        }
      }
      const type = r && sniff(r.body);
      const w = r && pixelWidth(r.body, type);
      if (r && type === 'image/png' && (w == null || w >= 96)) {
        const d = c.domain.toLowerCase().replace(/^www\./, '');
        fs.writeFileSync(path.join(OUT, `${d}.png`), r.body);
        index.wikidata[d] = { name: c.name, item: r.wikidata, file: r.from };
        got++;
        console.log('logo', c.name, r.wikidata);
      } else missing.push(c.name);
    } catch (e) {
      missing.push(`${c.name} (${e.message.slice(0, 60)})`);
    }
    await new Promise((res) => setTimeout(res, 3000));
  }
  fs.writeFileSync(indexFile, `${JSON.stringify(index, null, 1)}\n`);
  console.log(`tried ${tried}, found ${got}. Still without a kept logo: ${missing.length}`);
  console.log(missing.join(', '));
})();
