'use strict';
/*
  The Git model (phase P22, docs/engineering/ENGINES.md §7), checked against
  real Git: object ids equal `git hash-object`, `git mktree` and
  `git commit-tree`; merges (clean, fast-forward, conflicting) and rebases
  give the same commit ids and the same files, conflict markers included,
  on fixture histories and on many seeded random edits. People and dates are
  fixed placeholders (tests/helpers/git-twin.js).
*/
const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { realGit, modelGit, twin, ASHA, RAVI } = require('./helpers/git-twin.js');

const ROOT = path.join(__dirname, '..');
const load = (f) => import(pathToFileURL(path.join(ROOT, 'client', 'src', 'engineering', 'engines', 'git', 'core', f)).href);
const core = (f) => import(pathToFileURL(path.join(ROOT, 'client', 'src', 'engineering', 'engines', 'core', f)).href);

const T0 = 1767225600;
const person = (p, t) => ({ name: p.name, email: p.email, time: t, zone: '+0000' });

test('SHA-1 matches the published test vectors (FIPS 180-4) and handles UTF-8', async () => {
  const { sha1, utf8 } = await load('sha1.ts');
  assert.equal(sha1(utf8('')), 'da39a3ee5e6b4b0d3255bfef95601890afd80709');
  assert.equal(sha1(utf8('abc')), 'a9993e364706816aba3e25717850c26c9cd0d89d');
  assert.equal(sha1(utf8('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq')), '84983e441c3bd26ebaae4aa1f95129e5e54670f1');
  assert.equal(sha1(utf8('a'.repeat(1000000))), '34aa973cd4c4daa4f61eeb2bdbad27316534016f');
  for (const s of ['नमस्ते दुनिया', 'emoji 🚀 and é', 'x'.repeat(55), 'y'.repeat(56), 'z'.repeat(64)]) {
    const want = require('node:crypto').createHash('sha1').update(s, 'utf8').digest('hex');
    assert.equal(sha1(utf8(s)), want, s.slice(0, 20));
  }
});

test('blob, tree and commit ids equal git hash-object, git mktree and git commit-tree', async () => {
  const { objectId } = await load('objects.ts');
  const real = realGit();
  try {
    const hashObject = (content) => {
      const f = path.join(real.dir, 'blob.tmp');
      fs.writeFileSync(f, content);
      return real.git(['hash-object', '-w', f]);
    };
    const blobs = ['', 'hello\n', 'no newline', 'नमस्ते\n', 'a\0b\n'.replace('\0', '')];
    const ids = blobs.map((c) => {
      const id = objectId({ type: 'blob', content: c });
      assert.equal(id, hashObject(c), JSON.stringify(c));
      return id;
    });
    const mktree = (entries) => execFileSync('git', ['mktree'], { cwd: real.dir, input: entries.map((e) => `${e.mode} ${e.mode === '40000' ? 'tree' : 'blob'} ${e.id}\t${e.name}`).join('\n') + '\n', encoding: 'utf8', env: { PATH: process.env.PATH, HOME: real.dir, GIT_CONFIG_NOSYSTEM: '1' } }).trim();
    // names that sort differently as files and as folders: "a.b" < "a/" but "a" (tree) compares as "a/"
    const sub = [{ mode: '100644', name: 'inner.txt', id: ids[1] }];
    const subId = objectId({ type: 'tree', entries: sub });
    assert.equal(subId, mktree(sub));
    const { sortEntries } = await load('objects.ts');
    const top = sortEntries([
      { mode: '100644', name: 'a.b', id: ids[2] },
      { mode: '40000', name: 'a', id: subId },
      { mode: '100755', name: 'run.sh', id: ids[3] },
      { mode: '100644', name: 'a-c', id: ids[0] },
      { mode: '120000', name: 'link', id: ids[1] },
    ]);
    const topId = objectId({ type: 'tree', entries: top });
    assert.equal(topId, mktree(top));
    const env = (p, t) => ({ GIT_AUTHOR_NAME: p.name, GIT_AUTHOR_EMAIL: p.email, GIT_AUTHOR_DATE: `${t} +0000`, GIT_COMMITTER_NAME: p.name, GIT_COMMITTER_EMAIL: p.email, GIT_COMMITTER_DATE: `${t} +0000` });
    const first = objectId({ type: 'commit', tree: topId, parents: [], author: person(ASHA, T0), committer: person(ASHA, T0), message: 'First commit\n' });
    assert.equal(first, real.git(['commit-tree', topId, '-m', 'First commit'], env(ASHA, T0)));
    const second = objectId({ type: 'commit', tree: subId, parents: [first], author: person(RAVI, T0 + 60), committer: person(RAVI, T0 + 60), message: 'Second\n\nA body line.\n' });
    assert.equal(second, real.git(['commit-tree', subId, '-p', first, '-m', 'Second\n\nA body line.'], env(RAVI, T0 + 60)));
  } finally {
    real.cleanup();
  }
});

const base = [['write', 'README.md', '# Notes\n'], ['write', 'src/app.js', 'one\ntwo\nthree\nfour\nfive\n'], ['add', ['.']], ['commit', 'Start', ASHA, T0]];

test('commits and a fast-forward give the ids real Git gives', async () => {
  const r = await twin([
    ...base,
    ['branch', 'feature'], ['checkout', 'feature'],
    ['write', 'src/app.js', 'one\ntwo\nTHREE\nfour\nfive\n'], ['add', ['src/app.js']], ['commit', 'Shout three', RAVI, T0 + 60],
    ['write', 'docs/guide.md', 'Read me\n'], ['add', ['.']], ['commit', 'Add a guide', RAVI, T0 + 120],
    ['checkout', 'main'], ['merge', 'feature', ASHA, T0 + 180],
  ]);
  assert.equal(r.model.head, r.real.head);
  assert.deepEqual(r.model.files, r.real.files);
});

test('a clean three-way merge makes the merge commit real Git makes, message included', async () => {
  for (const target of ['main', 'release']) {
    const r = await twin([
      ...base,
      ...(target === 'main' ? [] : [['branch', 'release'], ['checkout', 'release']]),
      ['branch', 'feature'], ['checkout', 'feature'],
      ['write', 'src/app.js', 'one\ntwo\nthree\nfour\nFIVE\n'], ['write', 'src/new.js', 'new\n'], ['add', ['.']], ['commit', 'Feature work', RAVI, T0 + 60],
      ['checkout', target],
      ['write', 'src/app.js', 'ONE\ntwo\nthree\nfour\nfive\n'], ['remove', 'README.md'], ['add', ['.']], ['commit', 'Main work', ASHA, T0 + 120],
      ['merge', 'feature', ASHA, T0 + 180],
    ]);
    assert.equal(r.model.head, r.real.head, target);
    assert.deepEqual(r.model.files, r.real.files);
    const msg = r.model.repo.object(r.model.head).message;
    assert.equal(msg, target === 'main' ? "Merge branch 'feature'\n" : "Merge branch 'feature' into release\n");
  }
});

/** runs both sides to a merge that conflicts and returns both, still open */
async function conflictPair(setup) {
  const real = realGit();
  const model = await modelGit();
  for (const [op, ...a] of setup) {
    real[op](...a);
    model[op](...a);
  }
  return { real, model };
}

test('conflicts: content, modify/delete and add/add leave the files and markers real Git leaves; resolving gives the same commit', async () => {
  const { real, model } = await conflictPair([
    ...base,
    ['write', 'gone.txt', 'keep me\n'], ['add', ['.']], ['commit', 'Add gone', ASHA, T0 + 30],
    ['branch', 'feature'], ['checkout', 'feature'],
    ['write', 'src/app.js', 'one\ntwo\nthree (feature)\nfour\nfive\n'], ['write', 'gone.txt', 'changed on feature\n'], ['write', 'both.txt', 'from feature\n'], ['add', ['.']], ['commit', 'Feature', RAVI, T0 + 60],
    ['checkout', 'main'],
    ['write', 'src/app.js', 'one\ntwo\nthree (main)\nfour\nfive\n'], ['remove', 'gone.txt'], ['write', 'both.txt', 'from main\n'], ['add', ['.']], ['commit', 'Main', ASHA, T0 + 120],
  ]);
  try {
    assert.equal(real.merge('feature', ASHA, T0 + 180), null, 'real Git stops');
    const m = model.merge('feature', ASHA, T0 + 180);
    assert.equal(m.kind, 'conflict');
    assert.deepEqual(m.conflicts.map((c) => `${c.path}:${c.kind}`).sort(), ['both.txt:add/add', 'gone.txt:modify/delete', 'src/app.js:content']);
    assert.deepEqual(model.files(), real.files());
    assert.match(model.read('src/app.js'), /^one\ntwo\n<<<<<<< HEAD\nthree \(main\)\n=======\nthree \(feature\)\n>>>>>>> feature\nfour\nfive\n$/);
    const unmerged = real.git(['diff', '--name-only', '--diff-filter=U']).split('\n').sort();
    assert.deepEqual(model.repo.unmerged(), unmerged);
    assert.equal(model.repo.state(), 'merging');
    // a commit is refused until every path is resolved
    assert.throws(() => model.commit('too soon', ASHA, T0 + 200), (e) => e.code === 'unmerged-paths');
    for (const side of [real, model]) {
      side.write('src/app.js', 'one\ntwo\nthree (both)\nfour\nfive\n');
      side.write('both.txt', 'from both\n');
      side.add(['.']);
    }
    real.git(['commit', '-q', '--no-edit'], { GIT_AUTHOR_NAME: ASHA.name, GIT_AUTHOR_EMAIL: ASHA.email, GIT_AUTHOR_DATE: `${T0 + 240} +0000`, GIT_COMMITTER_NAME: ASHA.name, GIT_COMMITTER_EMAIL: ASHA.email, GIT_COMMITTER_DATE: `${T0 + 240} +0000` });
    assert.equal(model.repo.mergeMessage(), "Merge branch 'feature'\n\n# Conflicts:\n#\tboth.txt\n#\tgone.txt\n#\tsrc/app.js\n");
    model.commit(model.repo.mergeMessage(), ASHA, T0 + 240);
    assert.equal(model.head(), real.head());
    assert.equal(model.repo.state(), 'clean');
  } finally {
    real.cleanup();
  }
});

test('merge abort puts back the branch as it was', async () => {
  const { real, model } = await conflictPair([
    ...base,
    ['branch', 'x'], ['checkout', 'x'], ['write', 'README.md', 'x\n'], ['add', ['.']], ['commit', 'x', RAVI, T0 + 60],
    ['checkout', 'main'], ['write', 'README.md', 'main\n'], ['add', ['.']], ['commit', 'm', ASHA, T0 + 120],
  ]);
  try {
    real.merge('x', ASHA, T0 + 180);
    model.merge('x', ASHA, T0 + 180);
    real.git(['merge', '--abort']);
    model.repo.mergeAbort();
    assert.deepEqual(model.files(), real.files());
    assert.equal(model.head(), real.head());
    assert.deepEqual(model.repo.status(), []);
  } finally {
    real.cleanup();
  }
});

test('three-way merges of random edits equal real Git, conflict markers included (distinct lines, 60 seeds)', { timeout: 300_000 }, async () => {
  const { rng } = await core('seed.ts');
  let conflicts = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const R = rng(seed);
    const lines = Array.from({ length: R.int(3, 14) }, (_, i) => `line ${i}\n`);
    const edit = (tag) => {
      const out = [...lines];
      const n = R.int(1, 4);
      for (let k = 0; k < n; k++) {
        const op = R.int(0, 2);
        const at = R.int(0, out.length);
        if (op === 0) out.splice(at, 0, `${tag} added ${k}\n`);
        else if (op === 1 && out.length > 1) out.splice(Math.min(at, out.length - 1), 1);
        else out[Math.min(at, out.length - 1)] = `${tag} changed ${k}\n`;
      }
      return out.join('');
    };
    const ours = edit('ours');
    const theirs = edit('theirs');
    const { real, model } = await conflictPair([
      ['write', 'f.txt', lines.join('')], ['add', ['.']], ['commit', 'base', ASHA, T0],
      ['branch', 'feature'], ['checkout', 'feature'], ['write', 'f.txt', theirs], ['add', ['.']], ['commit', 'theirs', RAVI, T0 + 60],
      ['checkout', 'main'], ['write', 'f.txt', ours], ['add', ['.']], ['commit', 'ours', ASHA, T0 + 120],
    ]);
    try {
      real.merge('feature', ASHA, T0 + 180);
      const m = model.merge('feature', ASHA, T0 + 180);
      if (m.kind === 'conflict') conflicts++;
      assert.equal(model.read('f.txt'), real.read('f.txt'), `seed ${seed}`);
      if (m.kind !== 'conflict') assert.equal(model.head(), real.head(), `seed ${seed}`);
    } finally {
      real.cleanup();
    }
  }
  assert.ok(conflicts >= 10, `enough of the runs conflict (${conflicts})`);
});

test('criss-cross history: two merge bases are merged into one first, as Git does', async () => {
  const r = await twin([
    ['write', 'a.txt', '1\n2\n3\n4\n5\n6\n7\n8\n9\n'], ['add', ['.']], ['commit', 'base', ASHA, T0],
    ['branch', 'b'],
    ['write', 'a.txt', 'A\n2\n3\n4\n5\n6\n7\n8\n9\n'], ['add', ['.']], ['commit', 'main 1', ASHA, T0 + 60],
    ['checkout', 'b'], ['write', 'a.txt', '1\n2\n3\n4\n5\n6\n7\n8\nI\n'], ['add', ['.']], ['commit', 'b 1', RAVI, T0 + 120],
    ['branch', 'b2'],
    ['merge', 'main', RAVI, T0 + 180],
    ['checkout', 'main'], ['merge', 'b2', ASHA, T0 + 240],
    ['write', 'a.txt', 'A\n2\n3\n4\nE\n6\n7\n8\nI\n'], ['add', ['.']], ['commit', 'main 2', ASHA, T0 + 300],
    ['checkout', 'b'], ['write', 'a.txt', 'A\n2\nC\n4\n5\n6\n7\n8\nI\n'], ['add', ['.']], ['commit', 'b 2', RAVI, T0 + 360],
    ['checkout', 'main'], ['merge', 'b', ASHA, T0 + 420],
  ]);
  const [p1, p2] = r.model.repo.object(r.model.head).parents;
  assert.equal(r.model.repo.mergeBases(p1, p2).length, 2, 'two merge bases');
  assert.equal(r.model.head, r.real.head);
  assert.deepEqual(r.model.files, r.real.files);
});

test('rebase replays the branch on its upstream with the ids real Git gives; already-applied changes are dropped', async () => {
  const r = await twin([
    ...base,
    ['branch', 'feature'], ['checkout', 'feature'],
    ['write', 'src/app.js', 'one\ntwo\nthree\nfour\nfive\nsix\n'], ['add', ['.']], ['commit', 'Add six', RAVI, T0 + 60],
    ['write', 'README.md', '# Notes\nSame on both\n'], ['add', ['.']], ['commit', 'Same change', RAVI, T0 + 120],
    ['write', 'feature.txt', 'f\n'], ['add', ['.']], ['commit', 'Feature file', RAVI, T0 + 180],
    ['checkout', 'main'],
    ['write', 'src/app.js', 'zero\none\ntwo\nthree\nfour\nfive\n'], ['write', 'README.md', '# Notes\nSame on both\n'], ['add', ['.']], ['commit', 'Add zero', ASHA, T0 + 240],
    ['checkout', 'feature'], ['rebase', 'main', ASHA, T0 + 300],
  ]);
  assert.equal(r.model.head, r.real.head);
  assert.deepEqual(r.model.files, r.real.files);
  const tip = r.model.repo.object(r.model.head);
  assert.equal(tip.author.name, 'Ravi', 'the author is kept');
  assert.equal(tip.committer.name, 'Asha', 'the committer is who rebased');
  assert.equal(r.model.repo.log().length, 4, 'start, add zero, add six, feature file: the same change was dropped');
});

test('a rebase that conflicts stops with the markers Git writes; continue finishes with the same ids; abort restores', async () => {
  const setup = [
    ...base,
    ['branch', 'feature'], ['checkout', 'feature'],
    ['write', 'src/app.js', 'one\ntwo\nthree (feature)\nfour\nfive\n'], ['add', ['.']], ['commit', 'Feature three', RAVI, T0 + 60],
    ['write', 'more.txt', 'more\n'], ['add', ['.']], ['commit', 'More', RAVI, T0 + 120],
    ['checkout', 'main'], ['write', 'src/app.js', 'one\ntwo\nthree (main)\nfour\nfive\n'], ['add', ['.']], ['commit', 'Main three', ASHA, T0 + 180],
    ['checkout', 'feature'],
  ];
  const { real, model } = await conflictPair(setup);
  const env = { GIT_COMMITTER_NAME: ASHA.name, GIT_COMMITTER_EMAIL: ASHA.email, GIT_COMMITTER_DATE: `${T0 + 240} +0000`, GIT_EDITOR: 'true' };
  try {
    const before = model.head();
    real.rebase('main', ASHA, T0 + 240);
    const res = model.rebase('main', ASHA, T0 + 240);
    assert.equal(res.done, false);
    assert.deepEqual(res.conflict.paths, ['src/app.js']);
    assert.deepEqual(model.files(), real.files());
    assert.match(model.read('src/app.js'), /<<<<<<< HEAD\nthree \(main\)\n=======\nthree \(feature\)\n>>>>>>> [0-9a-f]{7} \(Feature three\)\n/);
    assert.equal(model.repo.state(), 'rebasing');
    for (const side of [real, model]) {
      side.write('src/app.js', 'one\ntwo\nthree (both)\nfour\nfive\n');
      side.add(['src/app.js']);
    }
    real.git(['rebase', '--continue'], env);
    const done = model.repo.rebaseContinue();
    assert.equal(done.done, true);
    assert.equal(model.head(), real.head());
    assert.deepEqual(model.files(), real.files());
    assert.notEqual(model.head(), before);
  } finally {
    real.cleanup();
  }
  const again = await conflictPair(setup);
  try {
    const before = again.model.head();
    again.real.rebase('main', ASHA, T0 + 240);
    again.model.rebase('main', ASHA, T0 + 240);
    again.real.git(['rebase', '--abort']);
    again.model.repo.rebaseAbort();
    assert.equal(again.model.head(), before);
    assert.equal(again.model.head(), again.real.head());
    assert.deepEqual(again.model.files(), again.real.files());
    assert.deepEqual(again.model.repo.head(), { branch: 'feature' });
  } finally {
    again.real.cleanup();
  }
});

test('refusals: checkout with uncommitted changes, an unknown branch, nothing to commit; untracked files survive checkout', async () => {
  const model = await modelGit();
  for (const [op, ...a] of base) model[op](...a);
  model.branch('other');
  assert.throws(() => model.branch('other'), (e) => e.code === 'branch-exists');
  assert.throws(() => model.commit('again', ASHA, T0 + 60), (e) => e.code === 'nothing-to-commit');
  assert.throws(() => model.checkout('nowhere'), (e) => e.code !== undefined);
  model.write('README.md', 'edited\n');
  assert.throws(() => model.checkout('other'), (e) => e.code === 'uncommitted-changes');
  model.write('README.md', '# Notes\n');
  model.write('scratch.txt', 'mine\n');
  model.checkout('other');
  assert.equal(model.read('scratch.txt'), 'mine\n');
  assert.deepEqual(model.repo.status().map((s) => `${s.path}:${s.unstaged}`), ['scratch.txt:untracked']);
  assert.deepEqual(model.repo.head(), { branch: 'other' });
});

test('the engine: the same record gives the same events; every event is registered; refusals become git.error', async () => {
  const { gitEngine, GitModel, GIT_VERSION } = await load('engine.ts');
  const { canonical } = await core('canonical.ts');
  const { KINDS, checkEventData } = await import(pathToFileURL(path.join(ROOT, 'client', 'src', 'engineering', 'engines', 'kinds.ts')).href);
  const record = {
    engine: 'git', engineVersion: GIT_VERSION, seed: 1, knobs: { authorName: 'Asha', authorEmail: 'asha@example.com' },
    inputs: { files: { 'a.txt': 'one\ntwo\nthree\n' } },
    actions: [
      { type: 'add', paths: ['.'] }, { type: 'commit', message: 'Start' },
      { type: 'checkout', target: 'feature', create: true },
      { type: 'write', path: 'a.txt', content: 'one\nTWO\nthree\n' }, { type: 'add', paths: ['a.txt'] }, { type: 'commit', message: 'Feature' },
      { type: 'checkout', target: 'main' },
      { type: 'write', path: 'a.txt', content: 'one\n2\nthree\n' }, { type: 'add', paths: ['a.txt'] }, { type: 'commit', message: 'Main' },
      { type: 'merge', branch: 'feature' },
      { type: 'checkout', target: 'feature' },
      { type: 'merge-abort' },
      { type: 'commit', message: 'resolved?' },
    ],
  };
  const a = gitEngine();
  await a.start(record);
  const ev = a.events();
  for (const e of ev) {
    assert.ok(KINDS[e.kind], `registered: ${e.kind}`);
    assert.deepEqual(checkEventData(KINDS, e.kind, e.data), [], e.kind);
  }
  const kinds = new Set(ev.map((e) => e.kind));
  for (const k of ['git.object', 'git.ref', 'git.head', 'git.add', 'git.commit', 'git.checkout', 'git.merge', 'git.conflict', 'git.error', 'git.abort']) assert.ok(kinds.has(k), k);
  assert.equal(ev.find((e) => e.kind === 'git.merge').data.kind, 'conflict');
  assert.ok(ev.some((e) => e.kind === 'git.error' && e.data.code === 'operation-in-progress'));
  const b = gitEngine();
  assert.equal(canonical(await b.replay(record)), canonical(ev));
  // the first commit has the id real Git gives the same files, person and time
  const real = realGit();
  try {
    real.write('a.txt', 'one\ntwo\nthree\n');
    real.add(['.']);
    real.commit('Start', ASHA, 1767225600);
    assert.equal(ev.find((e) => e.kind === 'git.commit').data.id, real.head());
  } finally {
    real.cleanup();
  }
  // GitModel: commands one at a time
  const g = GitModel.create({ authorName: 'Asha', authorEmail: 'asha@example.com' });
  await g.run({ type: 'write', path: 'x.txt', content: 'x\n' });
  await g.run({ type: 'add', paths: ['x.txt'] });
  const out = await g.run({ type: 'commit', message: 'x' });
  assert.ok(out.some((e) => e.kind === 'git.commit'));
  assert.equal(g.repo().log().length, 1);
});
