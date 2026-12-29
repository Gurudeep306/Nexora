"""Second engine of the virtual-memory figures (client/src/motion/system/rules/{pages,window,cow,crowd}.ts),
written on its own: replacement rules come from oslib_c6_02, the rest is here. Asked by _system_vectors.py."""
import oslib_c6_02 as pages


def replace(refs, n, rule, dirty=()):
    f = {"clock": pages.clock, "opt": pages.opt}.get(rule)
    steps = pages.enhanced_clock(refs, n, dirty) if rule == "enh" else (f or getattr(pages, rule))(refs, n)
    return [[s["hit"], s["victim"], s["frames"]] for s in steps]


def window(refs, size):
    out, before = [], set()
    for t in range(len(refs)):
        now = {refs[k] for k in range(t + 1) if t - k < size}
        out.append([sorted(now), refs[t] not in before])
        before = now
    return out


def cow(n, moves):
    """What each process sees is kept as a frame number; a frame is copied while more than one table names it."""
    tables = {"p": list(range(n)), "c": list(range(n))}
    may = {"p": set(), "c": set()}
    frames, said = n, []
    for who, page in moves:
        if page in may[who]:
            said.append("own")
            continue
        may[who].add(page)
        if sum(t.count(tables[who][page]) for t in tables.values()) > 1:
            tables[who][page] = frames
            frames += 1
            said.append("copy")
        else:
            said.append("last")
    return {"said": said, "p": tables["p"], "c": tables["c"], "frames": frames}


def crowd(n, frames, w, long=12000, phase=600, trip=40, work=100, pause=300):
    """The same machine, one unit of time after the other."""
    share = max(1, frames // n)
    ps = [{"seed": i * 7919 + 17, "done": 0, "page": None, "mem": []} for i in range(n)]
    wake = {i: 0 for i in range(n)}
    ready, on, free, busy, faults = [], None, 0, 0, 0
    disk = set()
    for t in range(long):
        for i in sorted(i for i, at in wake.items() if at == t):
            ready.append(i)
            del wake[i]
        while True:
            if on is None:
                if not ready:
                    break
                on = ready.pop(0)
            p = ps[on]
            if p["page"] is None:
                p["seed"] = p["seed"] * 48271 % 2147483647
                p["page"] = p["done"] // phase * w + p["seed"] % w
            if p["page"] in p["mem"]:
                break
            faults += 1
            start = max(t, free)
            free = start + trip
            disk.update(range(start, min(free, long)))
            p["mem"] = (p["mem"] + [p["page"]])[-share:]
            wake[on] = free
            on = None
        if on is None:
            continue
        p = ps[on]
        p["mem"].remove(p["page"])
        p["mem"].append(p["page"])
        p["page"] = None
        p["done"] += 1
        busy += 1
        if p["done"] % work == 0:
            wake[on] = t + 1 + pause
            on = None
    return [share, busy, len(disk), faults]


def answer(c):
    k = c["kind"]
    if k == "replace":
        return replace(c["refs"], c["n"], c["rule"], c.get("dirty", ()))
    if k == "window":
        return window(c["refs"], c["size"])
    if k == "cow":
        return cow(c["n"], c["moves"])
    return crowd(c["n"], c["frames"], c["w"])
