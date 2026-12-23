'use strict';
/* The transport rules that the figures run on (client/src/motion/network/rules/tcp.ts), against the Python the lessons are proved with. */
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const load = () => import('../client/src/motion/network/rules/tcp.ts');

const PYTHON = `
import json, random, sys
sys.path.insert(0, "content/gate-notes/_checks/cn")
from _lib_transport import *
r = random.Random(5)
out = dict(runs=[], rounds=[], segments=[], rto=[], acks=[], sacks=[], walks=[], sums=[], nagle=[], silly=[], bits=[], buckets=[])
def run(**o):
    out["runs"].append([{**o, "lose": sorted(o["lose"])}, transfer(**o)])
run(segments=40, lose={9, 39}, nap=(720, 1300))
for _ in range(250):
    size, a = r.randint(1, 50), r.randint(100, 2000)
    run(segments=size, buffer=r.randint(2, 20), threshold=r.randint(2, 20), nap=(a, a + r.randint(0, 1500)), lose=set(r.sample(range(size), min(size, r.randint(0, 3)))))
for _ in range(400):
    n, start, th, cap = r.randint(1, 30), r.randint(1, 4), r.randint(2, 40), r.choice([10**6, r.randint(4, 40)])
    kind, events = r.choice(["reno", "tahoe"]), {r.randint(1, n): r.choice(["timeout", "dup3"]) for _ in range(r.randint(0, 3))}
    out["rounds"].append([n, dict(start=start, threshold=th, cap=cap, kind=kind, events=events), rounds(n, start, th, events, cap, kind)])
    k = r.randint(1, 3000)
    out["segments"].append([k, start, th, round_of_segment(k, start, th)])
    s = [r.randint(1, 500) for _ in range(r.randint(1, 8))]
    out["rto"].append([s, [list(map(float, x)) for x in rto(s)]])
    first, sizes = r.randint(0, 50), [r.randint(1, 9) for _ in range(9)]
    at = [first + sum(sizes[:i]) for i in range(9)]
    order = r.sample(range(9), r.randint(1, 9))
    if r.random() < .5: order = [i for i in order if i] or [1]
    rx = Receiver(first)
    out["acks"].append([first, [[at[i], sizes[i]] for i in order], [rx.get(at[i], sizes[i]) for i in order]])
    out["sacks"].append([first, [[at[i], sizes[i]] for i in order], sack_blocks(first, [(at[i], sizes[i]) for i in order])])
    data = [r.randrange(256) for _ in range(r.randint(1, 40))]
    out["sums"].append([data, checksum(data)])
    w = sorted([r.randint(0, 300), r.randint(1, 60)] for _ in range(r.randint(1, 12)))
    mss, rtt, on = r.randint(20, 100), r.randint(1, 200), r.random() < .6
    out["nagle"].append([w, mss, rtt, on, nagle(w, mss, rtt, on)])
    b = [r.randint(50, 400), r.randint(20, 200), r.randint(1, 60), r.randint(1, 30), r.random() < .5]
    out["silly"].append([b, silly(*b)])
    rate, sec = r.randint(1, 10**7), r.randint(1, 300)
    out["bits"].append([rate, sec, field_bits(rate, sec), float(wrap_seconds(rate))])
    c, f = r.randint(1, 30), r.randint(1, 20)
    p, d = f + r.randint(1, 30), r.randint(1, 200)
    out["buckets"].append([[c, f, p, d], list(map(float, token_bucket(c, f, p, d)))])
out["states"] = STATES
print(json.dumps(out))
`;

const near = (a, b, what) => assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), `${what ?? ''}: ${a}, not ${b}`);
const facts = JSON.parse(execFileSync('python3', ['-B', '-c', PYTHON], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 }));

test('a whole transfer agrees segment by segment, and every state of it is possible', async () => {
  const { transfer } = await load();
  for (const [o, rows] of facts.runs) {
    const run = transfer({ ...o, lose: o.lose.map((k) => k + 1) });
    const what = JSON.stringify(o);
    const mine = run.wires.map((w) => [w.leaves, w.from, w.seq, w.ack ?? null, w.window ?? null, w.arrives === undefined, w.segment ?? null]).sort();
    const theirs = rows.map((x) => [x.t, x.who, x.seq, x.ack, x.rwnd, x.kind === 'lost', x.segment ?? null]).sort();
    assert.deepEqual(mine, theirs, what);
    // The window and the threshold, read where the program in Python writes them: for every segment sent.
    for (const w of run.wires.filter((x) => x.segment)) {
      const row = rows.find((x) => x.t === w.leaves && x.segment === w.segment);
      const state = run.states.find((x) => x.event === 'send' && x.wire === w.id);
      near(Math.round(state.cwnd * 100) / 100, row.cwnd, what);
      near(state.ssthresh, row.ssthresh, what);
    }
    let last = 0;
    for (const x of run.states) {
      assert.ok(x.at >= last && x.una <= x.next && x.una <= x.got && x.read <= x.got && x.got - x.read <= run.options.buffer && x.kept.every((k) => k > x.got + 1), what);
      last = x.at;
    }
    assert.equal(run.states.at(-1).read <= run.options.segments && run.states.at(-1).una, run.options.segments);
  }
});

test('windows by rounds, the timer, ACKs and SACK blocks agree with the proofs', async () => {
  const T = await load();
  for (const [n, o, windows] of facts.rounds) assert.deepEqual(T.rounds(n, o).map((x) => x.window), windows, JSON.stringify(o));
  for (const [k, start, threshold, round] of facts.segments) assert.equal(T.roundOfSegment(k, { start, threshold }), round);
  for (const [s, rows] of facts.rto) T.rto(s).forEach((x, i) => [x.srtt, x.rttvar, x.rto].forEach((v, j) => near(v, rows[i][j], s)));
  for (const [first, arrivals, acks] of facts.acks) {
    const rx = new T.Receiver(first);
    assert.deepEqual(arrivals.map(([seq, size]) => rx.get(seq, size)), acks);
  }
  for (const [first, arrivals, blocks] of facts.sacks) assert.deepEqual(T.sackBlocks(first, arrivals.map(([seq, size]) => ({ seq, size }))), blocks, JSON.stringify([first, arrivals]));
  assert.deepEqual(T.repairs([7, 3, 5], false), [[3], [5], [7]]);
  assert.deepEqual(T.repairs([7, 3, 5], true), [[3, 5, 7]]);
});

test('states, checksum, tiny segments, wrap time and buckets agree with the proofs', async () => {
  const T = await load();
  assert.deepEqual(JSON.parse(JSON.stringify(T.STATES)), facts.states);
  assert.deepEqual(T.walk('ESTABLISHED', 'close', 'ACK', 'FIN', '2MSL'), ['ESTABLISHED', 'FIN-WAIT-1', 'FIN-WAIT-2', 'TIME-WAIT', 'CLOSED']);
  assert.throws(() => T.walk('LISTEN', 'ACK'), /does not happen/);
  for (const [bytes, sum] of facts.sums) assert.equal(T.checksum(T.wordsOf(bytes)), sum);
  for (const [w, mss, rtt, on, out] of facts.nagle) assert.deepEqual(T.nagle(w, mss, rtt, on), out, JSON.stringify([w, mss, rtt, on]));
  for (const [b, out] of facts.silly) assert.deepEqual(T.silly(...b), out, JSON.stringify(b));
  for (const [rate, sec, bits, wrap] of facts.bits) {
    assert.equal(T.fieldBits(rate, sec), bits);
    near(T.wrapSeconds(rate), wrap);
  }
  assert.equal(T.scaleFor(1e9, 0.04), 7);
  for (const [b, [burst, total]] of facts.buckets) {
    const got = T.tokenBucket(...b);
    near(got.burst, burst);
    near(got.total, total);
  }
});
