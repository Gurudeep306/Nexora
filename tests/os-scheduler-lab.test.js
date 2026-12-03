'use strict';
/* Live Lab (OS Chapter 2, scheduler-lab): the lab's TypeScript scheduler must
   agree exactly with the reference (content/gate-notes/_checks/os/schedlib.py)
   on every vector in lab_vectors_ch2.json (written by l2_lab_vectors.py). */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');
const load = () => import(pathToFileURL(path.join(ROOT, 'client', 'src', 'gate', 'notes', 'labs', 'schedLogic.ts')).href);
const vec = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'gate-notes', '_checks', 'os', 'lab_vectors_ch2.json'), 'utf8'));

test('scheduler lab: Gantt charts, dispatch log and every time match schedlib exactly', async () => {
  const s = await load();
  assert.ok(vec.cases.length >= 60);
  assert.deepEqual(new Set(vec.cases.map((c) => c.algo)), new Set(s.ALGOS.map((a) => a.id)));
  for (const c of vec.cases) {
    const at = `${c.id} ${c.algo}`;
    const opt = { quantum: c.quantum, cs: c.cs, csFirst: c.cs_first, highIsBig: c.high_is_big };
    assert.deepEqual(s.checkInput(c.procs, c.algo, opt).filter((e) => !/within 200/.test(e)), [], `${at}: input accepted`);
    const r = s.schedule(c.procs, c.algo, opt);
    const seg = (xs) => xs.map((x) => [s.tickStr(x.start), s.tickStr(x.end), x.label]);
    assert.deepEqual(seg(r.gantt), c.gantt, `${at}: Gantt chart`);
    assert.deepEqual(seg(r.segments), c.segments, `${at}: raw segments`);
    assert.deepEqual(r.log.map((x) => [s.tickStr(x.t), x.name, x.ready]), c.log, `${at}: dispatch log and ready queues`);
    const per = (k) => Object.fromEntries(r.procs.map((p) => [p.name, s.tickStr(p[k])]));
    assert.deepEqual(per('completion'), c.completion, `${at}: completion`);
    assert.deepEqual(per('firstRun'), c.first_run, `${at}: first run`);
    assert.deepEqual(per('waiting'), c.waiting, `${at}: waiting`);
    assert.deepEqual(per('turnaround'), c.turnaround, `${at}: turnaround`);
    assert.deepEqual(per('response'), c.response, `${at}: response`);
    assert.equal(s.ratStr(r.avgWaiting), c.avg_waiting, `${at}: average waiting`);
    assert.equal(s.ratStr(r.avgTurnaround), c.avg_turnaround, `${at}: average turnaround`);
    assert.equal(s.ratStr(r.avgResponse), c.avg_response, `${at}: average response`);
    assert.equal(s.tickStr(r.makespan), c.makespan, `${at}: makespan`);
    assert.equal(s.ratStr(r.utilisation), c.utilisation, `${at}: utilisation`);
    assert.equal(s.ratStr(r.utilisationWithCs), c.utilisation_with_cs, `${at}: utilisation with switches`);
    assert.equal(s.ratStr(r.throughput), c.throughput, `${at}: throughput`);
    // WT = TAT − CPU − I/O for every process (I/O runs in parallel).
    for (const p of r.procs) assert.equal(p.waiting, p.turnaround - p.cpu - p.io, `${at}: ${p.name} WT = TAT − CPU − I/O`);
    // The steps replay the run: one per segment plus a start and an end, in time order, ending with everything done.
    assert.equal(r.steps.length, r.segments.length + 2, `${at}: steps`);
    r.steps.forEach((st, k) => {
      assert.equal(st.seg, k === r.steps.length - 1 ? r.segments.length : k, `${at}: step ${k} shows its segment`);
      assert.ok(st.text.length > 10, `${at}: step ${k} explains itself`);
      if (k) assert.ok(st.t >= r.steps[k - 1].t, `${at}: step ${k} in time order`);
    });
    assert.equal(r.steps.at(-1).done.length, c.procs.length, `${at}: all done at the end`);
  }
});

test('scheduler lab: input checks, parsing and numbers', async () => {
  const s = await load();
  assert.deepEqual(s.parseBursts('3, 4 2'), { bursts: [3, 4, 2] });
  assert.match(s.parseBursts('3, 4').error, /odd count/);
  assert.match(s.parseBursts('0').error, /positive/);
  assert.match(s.parseBursts('1.25').error, /one decimal/);
  const p = (name, arrival, bursts, priority = 0) => ({ name, arrival, bursts, priority });
  assert.deepEqual(s.checkInput([p('P1', 0, [5])], 'fcfs'), []);
  assert.match(s.checkInput([p('P1', 0, [5]), p('P1', 1, [2])], 'fcfs').join(), /used twice/);
  assert.match(s.checkInput(Array.from({ length: 11 }, (_, k) => p(`P${k}`, 0, [1])), 'fcfs').join(), /At most 10/);
  assert.match(s.checkInput([p('P1', 0, [150]), p('P2', 0, [60])], 'fcfs').join(), /within 200/);
  assert.match(s.checkInput([p('P1', 0, [5])], 'rr', { quantum: 0 }).join(), /quantum/);
  assert.match(s.checkInput([p('P1', 0, [5])], 'fcfs', { cs: 0.25 }).join(), /switch cost/);
  assert.equal(s.ratText(s.rat(11, 2)), '5.5');
  assert.equal(s.ratText(s.rat(32, 3)), '10.67');
  assert.equal(s.fmtT(25), '2.5');
  assert.equal(s.toTicks(0.3), 3);
  assert.equal(s.toTicks(0.25), null);
  // The lesson's running example: FCFS waits 0, 4, 6, 12 (average 5.5) and every preset runs under every algorithm.
  const run = s.PRESETS.find((x) => x.id === 'running');
  const r = s.schedule(run.procs, 'fcfs');
  assert.deepEqual(r.procs.map((x) => x.waiting / s.TICK), [0, 4, 6, 12]);
  assert.equal(s.ratStr(r.avgWaiting), '11/2');
  for (const pr of s.PRESETS) for (const { result } of s.compareAll(pr.procs, { quantum: pr.quantum ?? 2, cs: 0 })) assert.ok(result.steps.length > 2);
});
