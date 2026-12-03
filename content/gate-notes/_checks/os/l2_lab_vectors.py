"""OS Chapter 2 Live Lab (scheduler-lab): test vectors for the lab's TypeScript
scheduler (client/src/gate/notes/labs/schedLogic.ts), computed by schedlib.

Every case runs schedlib.run and records the merged Gantt chart, the raw segments,
the dispatch log (time, process or idle, ready queue left behind), every
per-process time and the averages, utilisation and throughput, as exact fractions
("11/2"). tests/os-scheduler-lab.test.js requires the lab to agree on every field.

    python3 content/gate-notes/_checks/os/l2_lab_vectors.py           # check the file is current
    python3 content/gate-notes/_checks/os/l2_lab_vectors.py --write   # regenerate it

Throughput is defined as the lab shows it: processes completed per unit time over
the same span utilisation uses (first arrival to the last completion).
"""
import json
import pathlib
import random
import sys
from fractions import Fraction as F

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from schedlib import Proc, run  # noqa: E402

OUT = pathlib.Path(__file__).parent / "lab_vectors_ch2.json"

# The lab's algorithm ids → schedlib's (algo, preemptive).
ALGOS = {
    "fcfs": ("fcfs", None),
    "sjf": ("sjf", None),
    "srtf": ("srtf", None),
    "rr": ("rr", None),
    "prio": ("prio", False),
    "prio-p": ("prio", True),
    "ljf": ("ljf", None),
    "lrtf": ("lrtf", None),
    "hrrn": ("hrrn", None),
}

S = str  # Fraction → "a/b" or "a"


def num(x):
    """A tenths-exact input as a JSON number (1, 2.5)."""
    x = F(x)
    return x.numerator if x.denominator == 1 else float(x)


def case(cid, algo, table, quantum=None, cs=0, cs_first=False, high_is_big=False):
    procs = [Proc.of(n, F(str(a)), [F(str(b)) for b in (bs if isinstance(bs, list) else [bs])], pr, order=i) for i, (n, a, bs, pr) in enumerate(table)]
    name, pre = ALGOS[algo]
    q = F(str(quantum)) if quantum is not None else None
    r = run(procs, name, quantum=q, cs=F(str(cs)), cs_first=cs_first, preemptive=pre, high_is_big=high_is_big)
    n = len(procs)
    start = min(p.arrival for p in procs)
    span = r.makespan - start
    names = [p.name for p in procs]
    return {
        "id": cid,
        "algo": algo,
        "quantum": num(q) if q is not None else None,
        "cs": num(cs),
        "cs_first": cs_first,
        "high_is_big": high_is_big,
        "procs": [{"name": p.name, "arrival": num(p.arrival), "bursts": [num(b) for b in p.bursts], "priority": p.priority} for p in procs],
        "gantt": [[S(s), S(e), l] for s, e, l in r.gantt()],
        "segments": [[S(s), S(e), l] for s, e, l in r.segments],
        "log": [[S(t), who, list(q_)] for t, who, q_ in r.log],
        "completion": {k: S(r.completion[k]) for k in names},
        "first_run": {k: S(r.first_run[k]) for k in names},
        "waiting": {k: S(r.waiting[k]) for k in names},
        "turnaround": {k: S(r.turnaround[k]) for k in names},
        "response": {k: S(r.response[k]) for k in names},
        "avg_waiting": S(r.avg_waiting),
        "avg_turnaround": S(r.avg_turnaround),
        "avg_response": S(r.avg_response),
        "makespan": S(r.makespan),
        "utilisation": S(r.utilisation()),
        "utilisation_with_cs": S(r.utilisation(useful_only=False)),
        "throughput": S(F(n) / span),
    }


def build():
    cases = []
    add = lambda algo, table, **kw: cases.append(case(f"c{len(cases) + 1:03d}", algo, table, **kw))  # noqa: E731

    # The lessons' running example under every algorithm, with and without a switch cost.
    run_ex = [("P1", 0, 5, 3), ("P2", 1, 3, 1), ("P3", 2, 8, 4), ("P4", 4, 2, 2)]
    for a in ALGOS:
        add(a, run_ex, quantum=2 if a == "rr" else None)
    for a in ("fcfs", "srtf", "rr", "prio-p"):
        add(a, run_ex, quantum=2 if a == "rr" else None, cs=1)
        add(a, run_ex, quantum=3 if a == "rr" else None, cs=1, cs_first=True)
    add("prio", run_ex, high_is_big=True)
    add("prio-p", run_ex, high_is_big=True)

    # Hand-shaped edge cases.
    add("fcfs", [("P1", 0, 24, 0), ("P2", 0, 3, 0), ("P3", 0, 3, 0)])  # convoy
    add("sjf", [("A", 0, 7, 0), ("B", 2, 4, 0), ("C", 4, 1, 0), ("D", 5, 4, 0)])
    add("srtf", [("A", 0, 7, 0), ("B", 2, 4, 0), ("C", 4, 1, 0), ("D", 5, 4, 0)])
    add("rr", [("A", 0, 3, 0), ("B", 2, 2, 0)], quantum=2)  # arrival at expiry queues first
    add("rr", [("A", 0, 5, 0)], quantum=2)  # alone: re-dispatched, no switch
    add("rr", [("A", 0, 5, 0), ("B", 7, 2, 0)], quantum=2, cs=1)  # idle gap, cs after idle
    add("srtf", [("A", 0, 4, 0), ("B", 1, 3, 0)])  # equal remaining: no preemption
    add("srtf", [("A", 0, 4, 0), ("B", 2, 2, 0), ("C", 2, 2, 0)])  # equal at arrival, listed order
    add("prio-p", [("A", 0, 4, 2), ("B", 1, 2, 2), ("C", 2, 1, 1)])  # equal priority: no preemption
    add("prio", [("A", 0, 3, 2), ("B", 0, 3, 2), ("C", 0, 3, 1)])
    add("fcfs", [("P1", 3, 2, 0), ("P2", 6, 3, 0), ("P3", 6, 1, 0)])  # starts late, idle gaps
    add("fcfs", [("A", 0, [2, 3, 1], 0)])  # I/O alone: idle
    add("fcfs", [("A", 0, [2, 3, 2], 0), ("B", 0, 4, 0)])
    add("rr", [("P1", 0, [20, 80, 20], 0), ("P2", 0, [20, 80, 20], 0)], quantum=5)
    add("srtf", [("A", 0, [3, 2, 4], 0), ("B", 1, [2, 6, 1], 0), ("C", 2, 5, 0)])
    add("hrrn", [("A", 0, 3, 0), ("B", 2, 6, 0), ("C", 4, 4, 0), ("D", 6, 5, 0), ("E", 8, 2, 0)])
    add("hrrn", [("A", 0, 4, 0), ("B", 1, 2, 0), ("C", 1, 2, 0)])  # equal ratios: queue order
    add("lrtf", [("P1", 0, 2, 0), ("P2", 0, 4, 0), ("P3", 0, 8, 0)])
    add("ljf", [("P1", 0, 3, 0), ("P2", 1, 5, 0), ("P3", 2, 5, 0)])
    add("rr", [("A", 0, 2.5, 0), ("B", 0.5, 1.5, 0), ("C", 1, 3.2, 0)], quantum=1.5, cs=0.5)  # decimals
    add("srtf", [("A", 0, 3.5, 0), ("B", 1.2, 1.1, 0), ("C", 1.2, 0.4, 0)], cs=0.2, cs_first=True)
    add("hrrn", [("A", 0, 2.5, 0), ("B", 0.5, 1.5, 0), ("C", 1, 0.3, 0)])

    # Random tables: every algorithm, ties, gaps, I/O, switch costs and both priority directions.
    rng = random.Random(20261202)
    algos = list(ALGOS)
    for k in range(64):
        algo = algos[k % len(algos)]
        n = rng.randint(2, 6)
        table = []
        for i in range(n):
            arrival = rng.choice([0, 0, rng.randint(0, 8), rng.randint(0, 14)])
            if k % 9 == 8:
                arrival = F(rng.randint(0, 60), 10)
            parts = rng.choice([1, 1, 1, 3, 5]) if k % 4 == 3 else 1
            bursts = [rng.randint(1, 7) if j % 2 == 0 else rng.randint(1, 9) for j in range(parts)]
            if k % 9 == 8:
                bursts = [F(rng.randint(1, 50), 10) for _ in range(parts)]
            table.append((f"P{i + 1}", arrival, [str(b) for b in bursts], rng.randint(0, 4)))
        quantum = rng.choice([1, 2, 3, 4]) if algo == "rr" else None
        if algo == "rr" and k % 9 == 8:
            quantum = 0.5
        cs = rng.choice([0, 0, 1, 0.5]) if k % 3 else 0
        add(algo, table, quantum=quantum, cs=cs, cs_first=bool(cs) and k % 2 == 0, high_is_big=k % 5 == 1)
    return {"source": "content/gate-notes/_checks/os/schedlib.py", "cases": cases}


if __name__ == "__main__":
    data = build()
    text = json.dumps(data, indent=1, ensure_ascii=False) + "\n"
    algos = {c["algo"] for c in data["cases"]}
    assert len(data["cases"]) >= 60 and algos == set(ALGOS), (len(data["cases"]), algos)
    assert any(c["high_is_big"] for c in data["cases"] if c["algo"].startswith("prio"))
    assert any(len(p["bursts"]) > 1 for c in data["cases"] for p in c["procs"])
    assert any(l == "idle" for c in data["cases"] for _, _, l in c["gantt"])
    assert any(l == "cs" for c in data["cases"] for _, _, l in c["gantt"])
    if "--write" in sys.argv:
        OUT.write_text(text)
        print(f"wrote {OUT.name}: {len(data['cases'])} cases")
    else:
        assert OUT.exists() and OUT.read_text() == text, f"{OUT.name} is stale or missing: run this script with --write"
        print(f"l2_lab_vectors: {OUT.name} is current ({len(data['cases'])} cases)")
