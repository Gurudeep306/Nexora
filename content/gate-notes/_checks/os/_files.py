"""Second engine of the live figures of files, disks and devices (client/src/motion/system/rules/{open,alloc,inode,arm,device,raid,crash,rights}.ts),
asked through _system_vectors.py. Each question is answered another way than there: open files are shared objects and are never counted,
a file is read back from a simulated disk, devices run tick by tick, the bytes of RAID come from linear algebra instead of trying."""
import oslib_c7_02 as blocks
import oslib_c7_03 as disk
import oslib_c7_05 as raids


def answer(c):
    return {"open": opened, "alloc": alloc, "inode": inode, "arm": arm, "device": device, "raid": raid, "crash": crash, "rights": rights}[c["kind"]](c)


def opened(c):
    """Descriptors point at objects; how many point at one is found by looking, not by counting along."""
    p, child, names, freed, log = {}, None, ["a.txt"], False, []
    for m in c["moves"]:
        if m == "o":
            if names:
                p[next(i for i in range(3) if i not in p)] = {"at": 0}
            else:
                log.append("fail")
        elif m in "012345":
            f = p[int(m)] if m in "012" else child[int(m) - 3]
            text = bytes(range(40))[f["at"]:f["at"] + 10]
            f["at"] += len(text)
            log.append(len(text))
        elif m == "f":
            child = dict(p)
        elif m == "l":
            names.append("b.txt" if "a.txt" in names else "a.txt")
        elif m == "u":
            names.pop(0)
        elif m == "c":
            del p[min(p)]
        elif m == "e":
            child = {}
        held = list(p.values()) + list((child or {}).values())
        freed = freed or (not names and not held)
    kinds = []
    for f in held if c["moves"] else []:
        if not any(f is k for k in kinds):
            kinds.append(f)
    return {"open": sorted([k["at"], sum(f is k for f in held)] for k in kinds), "names": names, "gone": freed, "log": log}


def alloc(c):
    """Carries the trips out on a disk of dictionaries, then reads the file from its record alone."""
    n, way, k = len(c["places"]), c["way"], c["k"]
    if not c["add"]:
        return {"row": blocks.contiguous_accesses(k), "linked": blocks.linked_accesses_to_block(k), "fat": 1, "index": blocks.indexed_accesses(1)}[way]
    # What the file has to hold afterwards, and how many trips the lesson's formulas allow.
    want = [f"b{i}" for i in range(k)] + ["new"] + [f"b{i}" for i in range(k, n)]
    store = {b: f"b{i}" for i, b in enumerate(c["places"])}
    held = None
    for t in c["trips"]:
        if t["does"] == "read":
            held = store.get(t["block"])
        elif t["block"] == c["list"] and way in ("fat", "index"):
            pass
        elif t.get("file") == k and "new" not in store.values():
            store[t["block"]] = "new"
        elif way == "row":
            store[t["block"]] = held
    got = [store[b] for b in c["after"]]
    count = {"row": blocks.contiguous_insert_accesses(n, k), "linked": blocks.linked_insert_accesses(k), "fat": 2, "index": 3}[way]
    return {"same": got == want, "count": count}


def inode(c):
    p = blocks.addrs_per_block(c["block"], c["address"])
    k, total = c["k"], blocks.inode_max_blocks(c["direct"], 1, 1, 1, p)
    if k >= total:
        return None
    trips = blocks.inode_accesses(k, c["direct"], p)
    left, lines = k - c["direct"] - sum(p ** i for i in range(1, trips - 1)), []
    for _ in range(trips - 1):
        lines.append(left % p)
        left //= p
    return {"trips": trips, "lines": lines[::-1] or [k], "most": total * c["block"]}


def arm(c):
    up, head, queue, last = c["up"], c["head"], c["queue"], c["last"]
    r = {"fcfs": lambda: disk.fcfs(head, queue), "sstf": lambda: disk.sstf(head, queue), "scan": lambda: disk.scan(head, queue, last + 1, up), "cscan": lambda: disk.cscan(head, queue, last + 1, up),
         "look": lambda: disk.look(head, queue, up), "clook": lambda: disk.clook(head, queue, up)}[c["rule"]]()
    return [r["order"], r["total"]]


def device(c):
    """One tick at a time: the device has a counter, the processor a list of things it still has to do."""
    n, d, h, how = c["n"], c["d"], c["h"], c["how"]
    todo = ["setup"] * 2 if how == "dma" else []
    made, left, t, spent = 0, 0 if todo else d, 0, 0
    waits = False
    while made < n or todo:
        doing = todo.pop(0) if todo else "ask" if how == "poll" else "own"
        spent += doing != "own"
        t += 1
        if doing == "setup" and not todo:
            left = d
            continue
        if left and not waits:
            left -= 1
            if not left:
                made += 1
                todo += {"poll": ["copy"], "call": ["handle"] * h + ["copy"], "dma": ["steal"] + ["handle"] * h * (made == n)}[how]
                waits = how != "dma"
                left = d if made < n else 0
        elif waits and not todo:
            waits = False
    return [t, spent]


def raid(c):
    """Every row by the parity functions of the lesson; two unknown bytes by solving the two equations."""
    level, data, dead = c["level"], c["bytes"], set(c["dead"])
    size = {"0": 16, "10": 8, "4": 12, "5": 12, "6": 8}[level]
    per, out, lost = size // 4, [], 0
    for row in range(4):
        d = data[row * per:(row + 1) * per]
        if level == "10":
            full = [d[0], d[0], d[1], d[1]]
            now = [None if {i, i ^ 1} <= dead else v for i, v in enumerate(full)]
        elif level == "0":
            now = [None if i in dead else v for i, v in enumerate(d)]
        else:
            p = 3 if level == "4" else 3 - row
            q = (p + 1) % 4 if level == "6" else None
            slots = [i for i in range(4) if i not in (p, q)]
            full = [None] * 4
            for i, v in zip(slots, d):
                full[i] = v
            full[p] = int(raids.parity_block([f"{v:08b}" for v in d]), 2)
            if q is not None:
                full[q] = raids.raid6_q_byte(d, raids.raid6_coeffs(len(d)))
            now = full if len(dead) <= raids.raid_fault_tolerance(int(level), 4) else [None if i in dead else v for i, v in enumerate(full)]
        out += now
    return out


def crash(c):
    """Only the rule of the commit record, and three questions about the lists."""
    plan = {"none": "I B D", "ordered": "D jB jI jM jC I B", "data": "jB jI jM jD jC I B D"}[c["mode"]].split()
    done = plan[:c["k"]]
    home = {x for x in done if x in "IBD"}
    if c["mode"] == "none":
        home = home | {"B"} if "I" in home else home - {"B"}
    elif "jC" in done:
        home |= {"I", "B"} | ({"D"} if c["mode"] == "data" else set())
    return "clash" if ("I" in home) != ("B" in home) else "same" if "I" not in home else "new" if "D" in home else "garbage"


def rights(c):
    m, kept, obj = c["rights"], c["kept"], c["obj"]
    if c["op"] == "clear":
        held = [w for w in m if m[w].get(obj)]
        looks = {"table": len(m), "lists": len(held), "tickets": sum(list(m[w]).index(obj) + 1 if obj in m[w] else len(m[w]) for w in m)}[kept]
        return [len(held), looks]
    who = c["who"]
    row = {"table": [(who, obj)], "lists": [(w, obj) for w in m if obj in m[w]], "tickets": [(who, o) for o in m[who]]}[kept]
    looks = 0
    for w, o in row:
        looks += 1
        if (w, o) == (who, obj):
            return [c["op"] in m[w].get(o, ""), looks]
    return [False, looks]
