"""Second engine of the live figures of Memory Management (client/src/motion/system/rules/{holes,tlb,tables}.ts), asked through _system_vectors.py.
Memory, segments, translation and the searched tables are those the notes were checked with (memlib_01 to memlib_05)."""
import memlib_01 as contiguous
import memlib_02 as segments
import memlib_03 as paging
import memlib_04 as times
import memlib_05 as deep


def answer(c):
    return {"holes": holes, "tlb": tlb, "tables": tables, "search": search, "segment": segment, "page": page, "emat": emat}[c["kind"]](c)


def holes(c):
    """[["A", 200], ["A", null]]: where every program lies after each event."""
    m = contiguous.Memory(c["total"])
    out = []
    for name, size in c["events"]:
        if size is None:
            if any(b.job == name for b in m.used()):
                contiguous.deallocate(m, name)
        elif contiguous.allocate(m, name, size, c["rule"]) is None and c["pack"] and m.total_free() >= size:
            contiguous.compact(m)
            contiguous.allocate(m, name, size, c["rule"])
        out.append({"blocks": [[b.job, b.start, b.size] for b in m.used()], "free": m.total_free(), "largest": m.largest_hole()})
    return out


def tlb(c):
    """Hit or miss; the newest entry stands last, so the first one leaves."""
    kept, before, out = [], None, []
    for who, number in c["touches"]:
        if before not in (None, who) and not c["marked"]:
            kept = []
        before = who
        hit = (who, number) in kept
        if hit:
            kept.remove((who, number))
        elif len(kept) == c["n"]:
            kept.pop(0)
        kept.append((who, number))
        out.append([hit, sorted(map(list, kept))])
    return out


def tables(c):
    """How many tables there are at each level."""
    return deep.tables_used(c["pages"], c["bits"], 4 << max(c["bits"]), 4)[0]


def search(c):
    if c["buckets"]:
        t = deep.HashedPageTable(c["buckets"])
        for f, (who, number) in enumerate(c["frames"]):
            t.insert(who, number, f)
    else:
        t = deep.InvertedPageTable(len(c["frames"]))
        for f, (who, number) in enumerate(c["frames"]):
            t.map(f, who, number)
    return t.lookup(c["who"], c["page"])


def segment(c):
    t = segments.SegTable([segments.SegEntry("", b, n, r) for b, n, r in c["table"]])
    try:
        return t.access(c["s"], c["d"], c["how"])
    except segments.SegFault:
        return None


def page(c):
    number, offset = paging.split(c["address"], c["size"])
    return paging.join(c["frames"][number], offset, c["size"]) if number < len(c["frames"]) else None


def emat(c):
    return times.emat_tlb(c["tlb"], c["memory"], c["hit"] / 100, c["levels"])
