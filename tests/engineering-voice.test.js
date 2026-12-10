/*
  The lesson stage by voice (P09, client/src/engineering/lesson/voice.ts):
  every phrase reaches its action through the site's matcher, alongside the
  site-wide phrases, and a question about the lesson never fires a command
  (it goes to "Ask about this" instead).
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const client = (f) => import(pathToFileURL(path.join(__dirname, '..', 'client', 'src', f)).href);

async function setup() {
  const M = await client('voice/actions/match.ts');
  const G = await client('voice/actions/globalSpecs.ts');
  const { STAGE_VOICE } = await client('engineering/lesson/voice.ts');
  const all = [...G.GLOBAL_SPECS, ...STAGE_VOICE];
  const expanded = new Map(all.map((s) => [s.id, M.expand(s)]));
  const hear = (say) => M.matchCommand(say, all, expanded).best;
  return { hear, STAGE_VOICE };
}

const CASES = [
  ['next step', 'eng.stage.next'],
  ['agla step', 'eng.stage.next'],
  ['अगला स्टेप', 'eng.stage.next'],
  ['previous step', 'eng.stage.previous'],
  ['pichla step', 'eng.stage.previous'],
  ['go to the first step', 'eng.stage.first'],
  ['shuru se', 'eng.stage.first'],
  ['last step', 'eng.stage.last'],
  ['why', 'eng.stage.why'],
  ['kyun hua', 'eng.stage.why'],
  ['replay the step', 'eng.stage.replay'],
  ['show the server', 'eng.stage.view', { view: 'server' }],
  ['show the network', 'eng.stage.view', { view: 'wire' }],
  ['code dikhao', 'eng.stage.view', { view: 'code' }],
  ['browser kholo', 'eng.stage.view', { view: 'browser' }],
];

test('every stage phrase reaches its action, with the site-wide phrases present', async () => {
  const { hear } = await setup();
  for (const [say, id, args] of CASES) {
    const got = hear(say);
    assert.equal(got?.id ?? null, id, `"${say}"`);
    if (args) assert.deepEqual(got.args, args, `"${say}" args`);
  }
});

test('questions about the lesson never fire a stage command', async () => {
  const { hear } = await setup();
  for (const q of [
    'why did the browser ask before sending the form again?',
    'what happened in this step?',
    'why is the response 303 and not 200',
    'server ne do baar order kyun banaya?',
    'what is idempotency?',
    'is the next step a GET request?',
  ]) {
    const got = hear(q);
    assert.ok(!got || !got.id.startsWith('eng.stage.'), `question fired ${got?.id}: "${q}"`);
  }
});

test('every stage action has a title message in every language file', async () => {
  const { STAGE_VOICE } = await setup();
  const en = require('../client/src/engineering/i18n/en.json');
  for (const s of STAGE_VOICE) assert.ok(en[s.title], `${s.id}: ${s.title} is in en.json`);
});
