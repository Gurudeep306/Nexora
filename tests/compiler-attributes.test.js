'use strict';
// Compiler Design chapter 7: the figures' engine for semantic rules agrees with the lessons' own Python engine
// (content/gate-notes/_checks/cd/_lib07.py) on every scheme of the chapter: values, output, symbol table, order, class.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const root = path.join(__dirname, '..');
const load = () => import(pathToFileURL(path.join(root, 'client/src/motion/compiler/attributes/scheme.ts')).href);

const PY = `
import json, sys
sys.path.insert(0, "content/gate-notes/_checks/cd")
from _figs07 import FIGS
from _lib07 import Scheme, free, orders, show
from cdlib import END
out = []
def add(name, lines, names, words):
    s = Scheme(lines, names)
    seen = list(words)
    kinds = [t for t in s.g.terminals]
    if all(len(t) == 1 for t in kinds) and len(kinds) <= 4:  # single letters: every short word of the language too
        seen += [" ".join(w) for w in s.g.words(5) if w and " ".join(w) not in seen][:25]
    for text in seen:
        tree = s.tree(text)
        attrs = {a: show(s.get(tree, a)) for (v, a) in tree.rule.sets if v == tree.rule.left}
        out.append({"name": name, "lines": lines, "names": names or {}, "text": text, "attrs": attrs, "out": s.output(text), "table": s.table(text), "reductions": s.reductions(text), "kind": s.kind()})
for name, f in FIGS.items():
    d = f["data"]
    if f["view"] in ("attributes/run", "attributes/stack"):
        add(name, d["scheme"], d.get("names"), d["tries"])
    if f["view"] == "attributes/own":
        for x in d["schemes"]:
            add(name, x["lines"][:-1], d.get("names"), [x["lines"][-1].split(":", 1)[1].strip()])
kinds = [{"lines": x["lines"], "judge": [[s, l] for _, _, s, l in free(x["lines"]).judge()]} for f in FIGS.values() if f["view"] == "attributes/classes" for x in f["data"]["schemes"]]
def small(d):
    s = Scheme(d["scheme"])
    return [{"lines": d["scheme"], "text": t, "orders": orders(s.graph(t))} for t in d["tries"] if len(s.graph(t)) <= 8]
print(json.dumps({"runs": out, "kinds": kinds, "graphs": [g for f in FIGS.values() if f["view"] == "attributes/depend" for g in small(f["data"])]}))
`;

test('values, output, symbol table and reductions agree with the second engine', async () => {
  const S = await load();
  const py = spawnSync('python3', ['-c', PY], { cwd: root, encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' }, maxBuffer: 1 << 26 });
  assert.equal(py.status, 0, py.stderr);
  const { runs, kinds, graphs } = JSON.parse(py.stdout);
  assert.ok(runs.length > 100, `only ${runs.length} runs`);
  for (const r of runs) {
    const at = `${r.name}: ${r.text}`;
    const s = S.readScheme(r.lines);
    const names = new Map(Object.entries(r.names));
    const tree = S.parse(s, r.text);
    const doing = S.walk(tree, names);
    const events = doing.flatMap((d) => ('event' in d ? [d.event] : []));
    for (const [a, v] of Object.entries(r.attrs)) assert.equal(S.show(tree.at[a]), v, `${at}, ${a}`);
    assert.deepEqual(events.filter((e) => e.stmt.k === 'print').flatMap((e) => e.out.split(' ')), r.out, at);
    assert.deepEqual(Object.fromEntries([...names].filter(([k]) => !(k in r.names))), r.table, at);
    assert.deepEqual(doing.flatMap((d) => ('visit' in d && d.visit.prod ? [d.visit.prod.text] : [])), r.reductions, at);
    const j = S.classify(s);
    assert.equal(j.every((x) => x.s) ? 'S' : j.every((x) => x.l) ? 'L' : '', r.kind, at);
  }
  for (const k of kinds) assert.deepEqual(S.classify(S.readScheme(k.lines, true)).map((x) => [x.s, x.l]), k.judge, k.lines[0]);
  assert.ok(graphs.length);
  for (const g of graphs) {
    const all = S.dependencies(S.parse(S.readScheme(g.lines), g.text)).filter((x) => x.node.prod);
    const keys = new Set(all.map((x) => x.key));
    assert.equal(S.countOrders(all.map((x) => ({ key: x.key, needs: x.needs.filter((n) => keys.has(n)) }))), g.orders, g.text);
  }
});

test('a reader’s own rules: what cannot be used is refused with a sentence', async () => {
  const S = await load();
  const run = (lines, text) => S.walk(S.parse(S.readScheme(lines), text));
  assert.throws(() => run(['E → E + E', 'E → id'], 'a + b + c'), /tree/);
  assert.throws(() => run(['S → a { S.v = 1 }'], 'b'), /./);
  assert.throws(() => S.readScheme(['S → a { S.v = }']), /./);
});
