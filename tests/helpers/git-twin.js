'use strict';
/*
  Runs the same steps in the Git model and in real Git (the git command, in a
  temporary folder, with no user or system configuration), so tests can
  compare commit ids, files and conflicts. People and times are fixed
  placeholders: "Asha <asha@example.com>", "Ravi <ravi@example.com>".
*/
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..', '..');
const CORE = path.join(ROOT, 'client', 'src', 'engineering', 'engines', 'git', 'core');

const ASHA = { name: 'Asha', email: 'asha@example.com' };
const RAVI = { name: 'Ravi', email: 'ravi@example.com' };

function realGit() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-git-'));
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-git-home-'));
  const env = { PATH: process.env.PATH, HOME: home, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: path.join(home, 'none'), LC_ALL: 'C' };
  const git = (args, extra = {}, allowFail = false) => {
    try {
      return execFileSync('git', args, { cwd: dir, env: { ...env, ...extra }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
    } catch (e) {
      if (allowFail) return null;
      throw new Error(`git ${args.join(' ')}: ${e.stderr || e.message}`);
    }
  };
  git(['init', '-q', '-b', 'main']);
  git(['config', 'core.autocrlf', 'false']);
  git(['config', 'commit.gpgsign', 'false']);
  const who = (role, p, t) => ({ [`GIT_${role}_NAME`]: p.name, [`GIT_${role}_EMAIL`]: p.email, [`GIT_${role}_DATE`]: `${t} +0000` });
  return {
    dir,
    git,
    write(file, content) {
      fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
      fs.writeFileSync(path.join(dir, file), content);
    },
    remove(file) {
      fs.rmSync(path.join(dir, file));
    },
    add: (paths) => git(['add', '-A', '--', ...paths]),
    commit: (message, person, t) => git(['commit', '-q', '-m', message], { ...who('AUTHOR', person, t), ...who('COMMITTER', person, t) }),
    branch: (name) => git(['branch', name]),
    checkout: (name) => git(['checkout', '-q', name]),
    merge: (name, person, t) => git(['merge', '-q', '--no-edit', name], { ...who('AUTHOR', person, t), ...who('COMMITTER', person, t) }, true),
    rebase: (onto, person, t) => git(['rebase', '-q', onto], { ...who('COMMITTER', person, t) }, true),
    head: () => git(['rev-parse', 'HEAD']),
    read: (file) => fs.readFileSync(path.join(dir, file), 'utf8'),
    files() {
      const out = {};
      const walk = (d, pre) => {
        for (const f of fs.readdirSync(d)) {
          if (f === '.git') continue;
          const full = path.join(d, f);
          if (fs.statSync(full).isDirectory()) walk(full, `${pre}${f}/`);
          else out[`${pre}${f}`] = fs.readFileSync(full, 'utf8');
        }
      };
      walk(dir, '');
      return out;
    },
    cleanup() {
      fs.rmSync(dir, { recursive: true, force: true });
      fs.rmSync(home, { recursive: true, force: true });
    },
  };
}

/** the model with the same step functions */
async function modelGit() {
  const { repository } = await import(pathToFileURL(path.join(CORE, 'repo.ts')).href);
  const r = repository();
  const person = (p, t) => ({ name: p.name, email: p.email, time: t, zone: '+0000' });
  return {
    repo: r,
    write: (f, c) => r.write(f, c),
    remove: (f) => r.remove(f),
    add: (paths) => r.add(paths),
    commit: (message, p, t) => r.commit(message, person(p, t)),
    branch: (name) => r.branch(name),
    checkout: (name) => r.checkout(name),
    merge: (name, p, t) => r.merge(name, person(p, t)),
    rebase: (onto, p, t) => r.rebase(onto, { name: p.name, email: p.email, zone: '+0000', time: () => t }),
    head: () => r.headCommit(),
    read: (f) => r.files().get(f),
    files: () => Object.fromEntries([...r.files()].sort(([a], [b]) => (a < b ? -1 : 1))),
  };
}

/** run steps on both: each step is [op, ...args]; returns both sides */
async function twin(steps) {
  const real = realGit();
  const model = await modelGit();
  try {
    for (const [op, ...args] of steps) {
      real[op](...args);
      model[op](...args);
    }
    return { real: { head: real.head(), files: real.files() }, model: { head: model.head(), files: model.files(), repo: model.repo } };
  } finally {
    real.cleanup();
  }
}

module.exports = { realGit, modelGit, twin, ASHA, RAVI };
