"""Chapter 9: what the lessons and figures say, worked out again (_lib_storage.py lays records down byte by byte)."""
import math

from _figs09 import BLOCK, DISK, FIGS, FILE, RECORD, BOOKINGS
from _lib_storage import Page, clock, faults, lay, look, pool, worst_halvings

FIGS.check()


def access(seek, rpm, rate, block):
    """(wait, copy, all) in ms; rate in MB/s."""
    wait, copy = 60000 / rpm / 2, block / (rate * 1000)
    return wait, copy, seek + wait + copy


# ── disks-and-pages ─────────────────────────────────────────────────────────
t = access(**DISK)[2]
assert round(t) == 13 and 4 * 60 < 20_000 * t / 1000 < 5 * 60  # "more than four minutes"
assert BLOCK // RECORD == 20 and round(FIGS["ladder"]["rows"][1]["ns"] / FIGS["ladder"]["rows"][0]["ns"]) == 1000
assert math.isclose(13e6 / 100, 130_000)
rows = {r["name"]: r["ns"] for r in FIGS["ladder"]["rows"]}
assert rows["Disk"] / rows["Memory"] == 100_000
assert math.isclose(access(5, 12000, 80, 8000)[2], 7.6)
assert (10**4 - 1) > 255 and 10**4 - 1 <= 65535
assert 1.2 < 100 * 13 / 1000 < 1.4 and (9 + 4.17 + 100 * 0.041) / 1000 < 0.02

# ── records-in-blocks ───────────────────────────────────────────────────────
assert lay(BOOKINGS, RECORD, BLOCK) == 200_000 == FIGS["costs"]["blocks"]
assert lay(15000, 90, 1024) == 1364 and 1364 * 11 == 15004 >= 15000
f = FIGS["fill"]
assert f["block"] // f["record"] == 4 and lay(f["n"], f["record"], f["block"]) == 250
a = FIGS["ask-bfr"]
assert str(lay(a["data"]["n"], a["data"]["record"], a["data"]["block"])) == "17" and "17" in a["options"]
assert (8192 - 24) // 204 == 40 == 8192 // 200 and 8168 - 40 * 204 == 8 and 8192 - 40 * 200 == 192
s = FIGS["slotted"]
p = Page(s["size"], s["head"], s["slot"])
said = []
for op in s["ops"]:
    if op == "press":
        p.press()
    elif op[0] == "-":
        p.drop(int(op[1:]))
    else:
        said.append(p.add(op[1:].split()[0], int(op.split()[1])))
assert said == [0, 1, 2, None, 1]  # Imran does not fit at first, then gets slot 1

# ── file-organisations ──────────────────────────────────────────────────────
assert 20 < 100_000 * t / 60_000 < 23
assert 400 * 2 + 10 * 500 == 5800 and 10 * 10 + 400 * (10 + 1000) == 404_100
keys, per = FILE["keys"], FILE["per"]
heap = [keys[i:i + per] for i in range(0, len(keys), per)]
srt = [sorted(keys)[i:i + per] for i in range(0, len(keys), per)]
hashed = [[k for k in keys if k % len(heap) == r] for r in range(len(heap))]
assert len(heap) == 4 and all(len(b) <= per for b in hashed) and len(hashed[FILE["add"] % 4]) < per
assert next(i for i, b in enumerate(heap) if FILE["find"] in b) == 1
# Inserting into the sorted file: every block from the place of the new key on changes.
new = sorted(keys + [FILE["add"]])
assert [srt[i] != new[i * per:(i + 1) * per] for i in range(4)] == [False, True, True, True]
assert str(2) in FIGS["ask-files"]["options"]
assert worst_halvings(200_000) == 18 and worst_halvings(1000) == 10 and worst_halvings(3000) == 12
b = FIGS["binary"]
file = [[(i * b["per"] + k + 1) * b["step"] for k in range(b["per"])] for i in range(b["blocks"])]
assert max(len(look(file, k)[0]) for k in range(file[-1][-1] + 2)) == worst_halvings(b["blocks"]) == 4
full = [[2 * i, 2 * i + 1] for i in range(16)]  # a power of 2: one look more than the formula, for a key behind the end
assert max(len(look(full, k)[0]) for k in range(-1, 33)) == worst_halvings(16) + 1

# ── buffer-manager ──────────────────────────────────────────────────────────
d = FIGS["desk"]["asks"].split()
assert d.count("A") == 4 and faults(d, 3, "LRU") == 4
assert pool(["pin A", "change B", "read C", "read D", "free A", "read E"], 3) == (5, 1, 0)
assert faults("P Q P R S Q".split(), 3, "LRU") == 5
q = FIGS["ask-reads"]
assert str(faults(q["data"]["asks"].split(), q["data"]["frames"], "LRU")) == "6" and "6" in q["options"]
loop = FIGS["loop"]["asks"].split()
assert (faults(loop, 3, "LRU"), faults(loop, 3, "MRU")) == (12, 6)
for k in range(1, 5):
    for n in range(1, 7):
        for m in range(1, 8):
            for how in ("LRU", "FIFO"):
                assert faults(list(range(n)) * k, m, how) == (n if n <= m else k * n)
assert faults(list(range(50)) * 20, 50, "LRU") == 50 and faults(list(range(50)) * 20, 49, "LRU") == 1000
print("chapter 9: figures and open examples worked out again")
