'use strict';
/*
  Every DSA lesson animation (client/src/learn), loaded in Node: the shared
  Arrays/Complexity set and every topic's algorithms*.ts files. Lesson files
  import without extensions, as Vite allows, so a resolve hook adds them.
*/
const fs = require('node:fs');
const path = require('node:path');
const { fileURLToPath, pathToFileURL } = require('node:url');
const { registerHooks } = require('node:module');

let hooked = false;
function hook() {
  if (hooked) return;
  hooked = true;
  registerHooks({
    resolve(spec, ctx, next) {
      if (spec.startsWith('.') && ctx.parentURL?.endsWith('.ts') && !/\.\w+$/.test(spec)) {
        const base = path.resolve(path.dirname(fileURLToPath(ctx.parentURL)), spec);
        for (const c of [`${base}.ts`, path.join(base, 'index.ts')]) if (fs.existsSync(c)) return next(pathToFileURL(c).href, ctx);
      }
      if (spec.startsWith('@/')) {
        const base = path.join(__dirname, '..', '..', 'client', 'src', spec.slice(2));
        for (const c of [base, `${base}.ts`, path.join(base, 'index.ts')]) if (fs.existsSync(c) && fs.statSync(c).isFile()) return next(pathToFileURL(c).href, ctx);
      }
      return next(spec, ctx);
    },
  });
}

const LEARN = path.join(__dirname, '..', '..', 'client', 'src', 'learn');

/** All algorithms, deduplicated by id. */
async function loadAlgorithms() {
  hook();
  const files = [path.join(LEARN, 'algorithms', 'index.ts')];
  const dsa = path.join(LEARN, 'content', 'dsa');
  for (const topic of fs.readdirSync(dsa)) {
    const dir = path.join(dsa, topic);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const f of fs.readdirSync(dir)) if (/^algorithms\d*\.ts$/.test(f)) files.push(path.join(dir, f));
  }
  const byId = new Map();
  const isAlgo = (v) => v && typeof v === 'object' && typeof v.run === 'function' && typeof v.id === 'string' && Array.isArray(v.inputs);
  for (const f of files) {
    const mod = await import(pathToFileURL(f).href);
    for (const v of Object.values(mod)) {
      for (const a of Array.isArray(v) ? v : isAlgo(v) ? [v] : v && typeof v === 'object' ? Object.values(v) : []) if (isAlgo(a) && !byId.has(a.id)) byId.set(a.id, a);
    }
  }
  return [...byId.values()];
}

/**
 * Every animation of the languages course, as each language draws it:
 * { id, run() }. A topic with an in/ folder runs once per language, with that
 * language's own words in the drawing.
 */
async function loadLanguageRuns() {
  hook();
  const root = path.join(LEARN, 'content', 'languages');
  const { animationOf, fillInputs } = await import(pathToFileURL(path.join(root, 'pack.ts')).href);
  const out = [];
  for (const topic of fs.readdirSync(root).filter((d) => d.startsWith('pl-'))) {
    const dir = path.join(root, topic);
    if (!fs.existsSync(path.join(dir, 'algorithms.ts'))) continue;
    const { algorithms } = await import(pathToFileURL(path.join(dir, 'algorithms.ts')).href);
    const packs = fs.existsSync(path.join(dir, 'in')) ? fs.readdirSync(path.join(dir, 'in')) : [];
    for (const a of algorithms) {
      // A story is one picture for every language.
      if (!packs.length || a.story) out.push({ id: a.id, run: () => a.run(defaults(a)) });
      for (const f of packs) {
        const pack = (await import(pathToFileURL(path.join(dir, 'in', f)).href)).default;
        const own = pack.animations[a.id];
        if (own && !a.story) out.push({ id: `${a.id} (${pack.lang})`, run: () => a.run(defaults(a), pack.lang, Object.fromEntries(Object.entries(animationOf(own).words).map(([k, w]) => [k, fillInputs(w, defaults(a))]))) });
      }
    }
  }
  return out;
}

/** The default inputs of an algorithm, typed as the player parses them. */
function defaults(algo) {
  const out = {};
  for (const f of algo.inputs) {
    const text = String(f.default).trim();
    if (f.type === 'array') out[f.name] = text.split(/[\s,]+/).filter(Boolean).map(Number);
    else if (f.type === 'number') out[f.name] = Number(text);
    else out[f.name] = text;
  }
  return out;
}

module.exports = { hook, loadAlgorithms, loadLanguageRuns, defaults };
