"""Second engine of the live figures of Processes and threads (client/src/motion/system/rules/{fork,kernel,states,image,degree,lwp,pipe}.ts),
asked through _system_vectors.py. Each question is answered another way than there: fork by sets of processes instead of a processor that steps,
the pipe by a recurrence instead of a clock, threads by events instead of ticks."""
import heapq

import oslib_c1_01 as jobs1
import oslib_c1_02 as kernel
import oslib_c1_04 as states


def answer(c):
    return {"fork": fork, "modes": modes, "moves": moves, "image": image, "degree": degree, "lwp": lwp, "pipe": pipe}[c["kind"]](c)


# fork: a program is a tree of statements. Running a statement turns a set of processes into another one.
def value(e, env):
    if isinstance(e, int):
        return e
    if isinstance(e, str):
        return env[e]
    op, a, b = e
    a, b = value(a, env), value(b, env)
    return {"+": a + b, "-": a - b, "<": int(a < b), "==": int(a == b), "%": a % b if b else 0}[op]


def fork(c):
    said = []
    births = [0]

    def split(ps):
        """fork() for everybody: [(process, what it got)], the parent gets 1."""
        births[0] += len(ps)
        return [(p, 1) for p in ps] + [(dict(p), 0) for p in ps]

    def cond(e, ps):
        """Processes with the truth of a condition that may itself hold forks."""
        if e == "fork":
            return split(ps)
        if isinstance(e, list) and e[0] in ("&&", "||"):
            left = cond(e[1], ps)
            stop = 0 if e[0] == "&&" else 1
            done = [(p, stop) for p, v in left if bool(v) == bool(stop)]
            return done + [(p, int(bool(v))) for p, v in cond(e[2], [p for p, v in left if bool(v) != bool(stop)])]
        if isinstance(e, list) and e[0] == "!":
            return [(p, int(not v)) for p, v in cond(e[1], ps)]
        return [(p, value(e, p)) for p in ps]

    def do(s, ps):
        if not ps:
            return []
        k = s[0]
        if k == "all":
            for x in s[1]:
                ps = do(x, ps)
            return ps
        if k == "fork":
            return [p for p, _ in split(ps)]
        if k == "print":
            said.extend([str(value(s[1], p)) if s[1] is not None else s[2] for p in ps])
            return ps
        if k == "set":
            for p in ps:
                p[s[1]] = value(s[2], p)
            return ps
        if k == "if":
            both = cond(s[1], ps)
            return do(s[2], [p for p, v in both if v]) + do(s[3], [p for p, v in both if not v])
        if k == "for":
            for i in range(s[2]):
                for p in ps:
                    p[s[1]] = i
                ps = do(s[3], ps)
            for p in ps:
                p[s[1]] = s[2]
            return ps
        if k == "exit":
            return []
        assert k == "wait"
        return ps

    do(c["program"], [{v: 0 for v in c["vars"]}])
    return {"processes": births[0] + 1, "printed": sorted(said)}


def modes(c):
    """Mode changes and process switches of a row of events; each one goes in once and comes out once, or not at all."""
    libc = {"print": "printf", "getpid": "getpid", "read": "read"}
    trap = {"page": "page fault", "timer": "timer expiry", "disk": "disk I/O done"}
    on, others = "P", {"Q": "ready"}
    flips = switches = 0
    for e in c["events"]:
        if e in libc:
            goes = kernel.always_syscall(libc[e])
        elif e == "halt":
            goes = kernel.run_instruction("HLT", kernel.USER) == "trap"
        elif e == "add":
            goes = kernel.run_instruction("ADD", kernel.USER) == "trap"
        else:
            goes = kernel.event_kind(trap[e]) != "user"
        flips += kernel.mode_switches(e) if goes else 0
        (they, how), = others.items()
        if e == "disk":
            others = {they: "ready"}
        fate = {"read": "waiting", "halt": "ended", "timer": "ready"}.get(e)
        if fate and how == "ready":
            on, others, switches = they, {on: fate}, switches + 1
    return [on, list(others.values())[0], flips, switches]


def moves(c):
    word = {"ended": "terminated"}
    test = states.valid7 if c["seven"] else states.valid5
    return [test(word.get(a, a), word.get(b, b)) for a, b in c["pairs"]]


def image(c):
    """The heap as a list of places, the stack as a number."""
    depth, places, made, out = 1, [], 0, []
    for m in c["moves"]:
        room = 1000 - 90 * depth - (300 + 80 * len(places))
        if m == "c":
            if room >= 90:
                depth += 1
        elif m == "r":
            depth = max(1, depth - 1)
        elif m == "m":
            if None in places:
                made += 1
                places[places.index(None)] = made
            elif room >= 80:
                made += 1
                places.append(made)
        elif int(m) in places:
            places[places.index(int(m))] = None
            while places and places[-1] is None:
                places.pop()
        out.append([1000 - 90 * depth, 300 + 80 * len(places), [p for p in places if p]])
    return out


def degree(c):
    """Events in a heap; with all jobs in memory it must agree with the simulator the lesson was checked with."""
    todo = [(n, list(b)) for n, b in c["jobs"]]
    ready, order = [], 0
    for n, b in todo[:c["n"]]:
        heapq.heappush(ready, (0, order, n, b))
        order += 1
    rest = todo[c["n"]:]
    t = busy = 0
    ends = {}
    while ready:
        at, _, n, b = heapq.heappop(ready)
        t = max(t, at) + b[0]
        busy += b[0]
        if len(b) > 1:
            heapq.heappush(ready, (t + b[1], order, n, b[2:]))
        else:
            ends[n] = t
            if rest:
                m, x = rest.pop(0)
                heapq.heappush(ready, (t, order, m, x))
        order += 1
    if c["n"] >= len(todo):
        _, makespan, work, _ = jobs1.simulate([(n, [("io" if i % 2 else "cpu", x) for i, x in enumerate(b)]) for n, b in c["jobs"]])
        assert (makespan, work) == (t, busy), c
    return [t, busy, ends]


def lwp(c):
    """A kernel thread takes one user thread after the other; a core takes whoever has waited longest."""
    names = [n for n, _ in c["threads"]]
    left = {n: list(b) for n, b in c["threads"]}
    pool = list(names)
    line, ends, t = [], {}, 0
    cores, calls = c["cores"], []
    for _ in range(min(c["k"], len(pool))):
        line.append((0, names.index(pool[0]), pool.pop(0)))
    running = []
    while line or running or calls:
        line.sort()
        while line and len(running) < cores:
            _, _, n = line.pop(0)
            running.append((t + left[n].pop(0), n))
        t = min(e for e, _ in running + calls)
        for e, n in [x for x in running if x[0] == t]:
            running.remove((e, n))
            if left[n]:
                calls.append((t + left[n].pop(0), n))
            else:
                ends[n] = t
                if pool:
                    line.append((t, names.index(pool[0]), pool.pop(0)))
        for e, n in [x for x in calls if x[0] == t]:
            calls.remove((e, n))
            line.append((t, names.index(n), n))
    return ends


def pipe(c):
    """Piece i goes in when it is made and piece i - room is out; it comes out when it is in and the reader is free."""
    made, into, out = 0, [], []
    for i in range(6):
        made = (into[-1] if into else 0) + c["make"]
        into.append(max(made, out[i - c["room"]] if i >= c["room"] else 0))
        out.append(max(into[i], out[-1] + c["use"] if out else 0))
    return {"in": into, "out": out, "eof": out[-1] + c["use"]}
