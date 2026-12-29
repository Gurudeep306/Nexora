"""The second engine of the live figures (client/src/motion/system/rules/), for tests/system-rules.test.js.
Reads cases as JSON from stdin and answers with what mlfqlib, rtlib and mplib make of them:
  {"kind": "feedback", "jobs": [[name, arrival, need]], "quanta": [2, 4, null], "boost": 0}
  {"kind": "aging", "jobs": [[name, arrival, need, priority]], "every": 2, "until": 20}
  {"kind": "tasks", "tasks": [[name, period, need]], "policy": "rm"}
  {"kind": "cores", "jobs": [[name, need]], "cores": 3, "order": "lpt"}
  {"kind": "orders", "text": "A: x = x + 1\\nB: x = 2", "cut": true}   how every order ends (_threads.py)
  {"kind": "demands", "text": "..."}   the three demands on a critical section
  {"kind": "arrows", "edges": [["S1", "S2"]]}   which arrows are needed, and how many orders are left (oslib_c3_05)
  {"kind": "replace", "refs": [1, 2, 3], "n": 2, "rule": "lru"}, "window", "cow" and "crowd": virtual memory (_memory.py)
  {"kind": "holes", "events": [["A", 200], ["A", None]], "total": 1000, "rule": "first", "pack": False}, "tlb", "tables", "search",
  "segment", "page" and "emat": addresses (_address.py)
  {"kind": "grants", "n": 3, "kinds": [1, 2], "claims": [[0, 1], ...], "rule": "wait", "moves": [[0, 1], [0, None]]}, "bank" and "enough": deadlock (_deadlock.py)
  "fork", "modes", "moves", "image", "degree", "lwp" and "pipe": processes and threads (_processes.py)
  "open", "alloc", "inode", "arm", "device", "raid", "crash" and "rights": files, disks and devices (_files.py)
  "whole": one run of the whole system (_whole.py)
Run by itself with nothing to read, it does nothing."""
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import _address  # noqa: E402
import _deadlock  # noqa: E402
import _files  # noqa: E402
import _memory  # noqa: E402
import _processes  # noqa: E402
import _threads  # noqa: E402
import _whole  # noqa: E402
import mplib  # noqa: E402
import oslib_c3_05  # noqa: E402
from mlfqlib import aging, mlq  # noqa: E402
from rtlib import hyperperiod, simulate, tasks  # noqa: E402


def bars(segments):
    return [[int(a), int(b), n] for a, b, n in segments]


def answer(c):
    if c["kind"] in ("replace", "window", "cow", "crowd"):
        return _memory.answer(c)
    if c["kind"] in ("fork", "modes", "moves", "image", "degree", "lwp", "pipe"):
        return _processes.answer(c)
    if c["kind"] in ("open", "alloc", "inode", "arm", "device", "raid", "crash", "rights"):
        return _files.answer(c)
    if c["kind"] == "whole":
        return _whole.answer(c)
    if c["kind"] in ("grants", "bank", "enough"):
        return _deadlock.answer(c)
    if c["kind"] in ("holes", "tlb", "tables", "search", "segment", "page", "emat"):
        return _address.answer(c)
    if c["kind"] == "orders":
        return _threads.results(c["text"], c["cut"])
    if c["kind"] == "demands":
        return _threads.demands(c["text"])
    if c["kind"] == "arrows":
        edges = [tuple(e) for e in c["edges"]]
        nodes = sorted({n for e in edges for n in e})
        if not oslib_c3_05.is_dag(nodes, edges):
            return None
        return {"needed": sorted(map(list, oslib_c3_05.transitive_reduction(nodes, edges))), "orders": oslib_c3_05.count_topo_orders(nodes, edges)}
    if c["kind"] == "feedback":
        s = mlq([tuple(j) for j in c["jobs"]], c["quanta"], feedback=True, boost=c["boost"] or None)
        return {"segments": bars(s.segments), "ends": s.completion, "levels": [lv[n] if n else None for _, n, _, lv in s.trace]}
    if c["kind"] == "aging":
        s = aging([tuple(j) for j in c["jobs"]], every=c["every"] or None, horizon=c["until"])
        return {"segments": bars(s["segments"]), "ends": s["completion"], "numbers": [e for _, _, _, e in s["trace"]]}
    if c["kind"] == "tasks":
        ts = tasks([tuple(t) for t in c["tasks"]])
        r = simulate(ts, "rms" if c["policy"] == "rm" else "edf")
        first = r.misses[0] if r.misses else None
        return {"hyper": int(hyperperiod(ts)), "segments": bars(r.gantt()), "missed": [int(first[0]), sorted(j.name for t, j in r.misses if t == first[0])] if first else None}
    r = mplib.list_schedule([tuple(j) for j in c["jobs"]], c["cores"], c["order"])
    return {"cores": [[[int(a), int(b), n] for a, b, n in s] for s in r.segments]}


if __name__ == "__main__":
    text = "" if sys.stdin.isatty() else sys.stdin.read()
    if text.strip():
        print(json.dumps([answer(c) for c in json.loads(text)]))
