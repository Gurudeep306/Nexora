"""OS Chapter 6, Lesson 2 (page replacement): every number in the lesson, its
practice answers and its PYQ keys, re-derived with oslib_c6_02; the lesson's C
program is compiled with gcc and its output asserted; and the lesson's scenes
must be current (_viz_ch6_l02.py).

    python3 content/gate-notes/_checks/os/ch6_l02_page-replacement.py
"""
import json
import pathlib
import subprocess
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import oslib_c6_02 as L  # noqa: E402
import _viz_ch6_l02 as viz  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[4]
BANK = {q["id"]: q for q in json.loads((ROOT / "src/gate/questions.json").read_text())["questions"]}
PRACTICE = {q["id"]: q for q in json.loads(
    (ROOT / "content/gate-notes/os/06-virtual-memory/practice.json").read_text())}

R = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]          # the lesson's running example
CLOCK_R = [6, 6, 2, 3, 5, 2, 4, 5, 4, 2]
ENH_R = [1, 2, 3, 4, 1, 5, 2, 6, 3, 5]
R93 = [1, 2, 3, 4, 1, 3, 5, 2, 1, 5, 4, 3, 2, 3]
R07 = [1, 2, 1, 3, 7, 4, 5, 6, 3, 1]
R12 = [1, 2, 3, 2, 4, 1, 3, 2, 4, 1]
R15 = [3, 8, 2, 3, 9, 1, 6, 3, 8, 9, 3, 6, 2, 1, 3]
R22 = [7, 2, 7, 3, 2, 5, 3, 4, 6, 7, 7, 1, 5, 6, 1]
R25A = [1, 3, 2, 4, 2, 3, 1, 2, 4, 3, 1, 4]
R25B = [1, 2, 3, 4, 5, 4, 1, 6, 4, 5, 1, 3, 2]


def key(qid):
    return str(BANK[qid]["answer"]).strip()


# ── Lesson numbers (running example R, 12 references) ────────────────────────
assert L.faults(L.fifo(R, 3)) == 9 and L.fault_positions(L.fifo(R, 3)) == [1, 2, 3, 4, 5, 6, 7, 10, 11]
assert L.faults(L.fifo(R, 4)) == 10 and L.fault_positions(L.fifo(R, 4)) == [1, 2, 3, 4, 7, 8, 9, 10, 11, 12]
assert L.faults(L.opt(R, 3)) == 7 and L.faults(L.opt(R, 4)) == 6
assert L.faults(L.lru(R, 3)) == 10 and L.faults(L.lru(R, 4)) == 8
assert L.faults(L.clock(R, 3)) == 9 and L.faults(L.clock(R, 4)) == 10
assert L.faults(L.lfu(R, 3)) == 10
assert L.faults(L.mfu(R, 3)) == 7 and L.faults(L.mru(R, 3)) == 7
assert 9 / 12 == 0.75 and round(7 / 12, 2) == 0.58 and round(10 / 12, 2) == 0.83
# FIFO frame table printed in the lesson (slot rows).
fifo3 = L.fifo(R, 3)
table_rows = [[str(s["frames"][k]) if k < len(s["frames"]) else "" for s in fifo3] for k in range(3)]
assert table_rows[0] == ["1"] * 3 + ["4"] * 3 + ["5"] * 6
assert table_rows[1] == ["", "2", "2", "2", "1", "1", "1", "1", "1", "3", "3", "3"]
assert table_rows[2] == ["", "", "3", "3", "3", "2", "2", "2", "2", "2", "4", "4"]
assert [("H" if s["hit"] else "F") for s in fifo3] == list("FFFFFFFHHFFH")

# Clock example and enhanced clock example.
assert L.faults(L.clock(CLOCK_R, 3)) == 5 and L.faults(L.fifo(CLOCK_R, 3)) == 6
assert L.fault_positions(L.clock(CLOCK_R, 3)) == [1, 3, 4, 5, 7]
enh = L.enhanced_clock(ENH_R, 3, dirty_pages={1, 4})
assert L.faults(enh) == 9 and L.fault_positions(enh) == [1, 2, 3, 4, 6, 7, 8, 9, 10]
assert enh[4]["hit"]  # page 1 survives thanks to the dirty-aware victim choice

# LIFO miniature (GATE 2016-1 pattern).
mini16 = list(range(1, 7)) * 2
assert L.faults(L.lifo(mini16, 3)) == 10 and L.faults(L.opt(mini16, 3)) == 9

# Belady curve and inclusion property.
assert L.belady_curve(R, L.fifo, 6) == {1: 12, 2: 12, 3: 9, 4: 10, 5: 5, 6: 5}
assert L.belady_curve(R, L.lru, 6) == {1: 12, 2: 12, 3: 10, 4: 8, 5: 5, 6: 5}
ok, bad = L.has_inclusion_property(R, 5)
assert ok, bad

# Page buffering: 5 frames absorb all 5 distinct pages, no victim ever.
buf = L.page_buffering(R, 5)
assert L.faults(buf) == 5 and all(s["victim"] is None for s in buf)
assert [s["free_pool"] for s in buf][:4] == [4, 3, 2, 1] and buf[6]["free_pool"] == 0

# Shortcut examples.
assert L.faults(L.fifo(list(range(1, 7)) + list(range(6, 0, -1)), 3)) == 9          # mini fwd+rev = 2n−f
assert L.faults(L.fifo(list(range(1, 101)) + list(range(100, 0, -1)), 4)) == 196    # GATE 2010
cyc = list(range(1, 101)) * 3
assert L.faults(L.opt(cyc, 20)) == 260 and L.faults(L.mru(cyc, 20)) == 260
assert L.faults(L.fifo(cyc, 20)) == 300 and L.faults(L.lru(cyc, 20)) == 300 and L.faults(L.lifo(cyc, 20)) == 262
refs23 = [(j * 128 + i) // 512 for i in range(128) for j in range(128)]
assert L.faults(L.lru(refs23, 30)) == 4096
mini23 = [(8 * j + 0) // 4 for j in range(8)]
assert L.faults(L.lru(mini23, 6)) == 8

# ── PYQ keys (25 page-replacement questions) ─────────────────────────────────
assert key("cse-1992-a-3-v") == "FIFO"
assert L.fault_positions(L.lru(R93, 4)) == [1, 2, 3, 4, 7, 8, 11, 12, 13]
assert [s["ref"] for s in L.lru(R93, 4) if not s["hit"]] == [1, 2, 3, 4, 5, 2, 4, 3, 2]
assert L.fault_positions(L.fifo(R93, 4)) == [1, 2, 3, 4, 7, 9, 13, 14]
assert "1–4,7,8,11,12,13" in key("cse-1993-ii-c-21") and "1–4,7,9,13,14" in key("cse-1993-ii-c-21")
assert key("cse-1994-a-13") == "B"   # FIFO
assert key("cse-1995-a-8") == "C"    # FIFO
# 1996: LRU list trace over hex addresses.
addrs96 = [0x00FF, 0x010D, 0x10FF, 0x11B0]
pages96 = L.pages_of_addrs(addrs96, 8)
assert pages96 == [0, 1, 16, 17]
st96 = L.lru_stack(pages96, 4, seed=[17, 1, 63])
assert [s["stack"] for s in st96] == [[0, 63, 1, 17], [1, 0, 63, 17], [16, 1, 0, 63], [17, 16, 1, 0]]  # MRU first
assert L.faults(st96) == 3 and [s["victim"] for s in st96] == [None, None, 17, 63]  # page 1 is a hit
assert "00FF" in key("cse-1996-a-55")
assert key("cse-2001-a-21") == "C"   # sometimes increase
assert key("cse-2002-a-23") == "B"   # furthest in the future
assert key("cse-2007-cs-56") == "B"  # P and Q true, Q not the reason
assert L.faults(L.opt(R07, 3)) == 7 and key("cse-2007-cs-82") == "A"
assert L.faults(L.lru(R07, 3)) == 9 and L.faults(L.lru(R07, 3)) - 7 == 2 and key("cse-2007-cs-83") == "C"
assert key("cse-2009-cs-9") == "A"   # FIFO
assert key("cse-2010-cs-24") == "A" and 2 * 100 - 4 == 196
assert L.faults(L.opt(R12, 3)) == 5 and L.faults(L.fifo(R12, 3)) == 6 and L.faults(L.lru(R12, 3)) == 9
assert key("cse-2012-cs-42") == "B"  # OPT < FIFO < LRU
assert L.faults(L.opt([1, 2, 3, 4, 2, 1, 5, 3, 2, 4, 6], 3)) == 7 and key("cse-2014-1-cs-33") == "7"
assert key("cse-2014-2-cs-33") == "D" and L.faults(L.mru(cyc, 20)) == L.faults(L.opt(cyc, 20))
assert L.faults(L.lru([4, 7, 6, 1, 7, 6, 1, 2, 7, 2], 3)) == 6 and key("cse-2014-3-cs-20") == "6"
assert L.faults(L.fifo(R15, 5)) == 9 and L.faults(L.lru(R15, 5)) == 9 and key("cse-2015-1-cs-47") == "A"
R16 = list(range(1, 21)) * 2
assert L.faults(L.lifo(R16, 10)) == 31 and L.faults(L.opt(R16, 10)) == 30 and 31 - 30 == 1
assert key("cse-2016-1-cs-49") == "1"
assert key("cse-2016-2-cs-20") == "D"  # FIFO
assert key("cse-2017-1-cs-40") == "B"  # random yes, LRU no
addrs08 = [0, 4, 8, 20, 24, 36, 44, 12, 68, 72, 80, 84, 28, 32, 88, 92]
pg08 = L.pages_of_addrs(addrs08, 4)
st08 = L.lru(pg08, 4)
assert L.faults(st08) == 7 and set(st08[-1]["frames"]) == {1, 2, 4, 5} and key("it-2008-it-41") == "B"
assert L.faults(L.lru(R22, 4)) == 9 and round(9 / 16, 1) == 0.6 and key("cse-2022-cs-54") == "0.6 to 0.6"
assert key("cse-2023-cs-47") == "4096 to 4096"
assert L.faults(L.opt(R25A, 3, lookahead=4)) == 6 and key("cse-2025-1-cs-44") == "6 to 6"
# 2025-2: the printed trace is OPT-valid, and LRU/LFU/MFU do not match it.
star25 = [1, 2, 3, 4, 5, 8, 11, 12, 13]  # the *-marked (fault) references in the printed table
st25 = L.opt(R25B, 3)
assert L.fault_positions(st25) == star25  # OPT faults exactly at the starred references
# every OPT victim has maximal next-use distance (valid even under ties among never-used pages)
for s in st25:
    if not s["hit"] and s["victim"] is not None:
        i = s["i"]
        dist = {p: L._next_use(p, i, R25B) for p in st25[i - 1]["frames"]}
        assert dist[s["victim"]] == max(dist.values())
assert L.faults(L.lru(R25B, 3)) == 11 and L.faults(L.lfu(R25B, 3)) == 10 and L.faults(L.mfu(R25B, 3)) == 10
assert key("cse-2025-2-cs-37") == "D"

# ── Practice answers ─────────────────────────────────────────────────────────
P = PRACTICE
assert P["nx-os-06-02-q01"]["answer"] == "C"
assert P["nx-os-06-02-q02"]["answer"] == "A"
assert L.faults(L.fifo([2, 3, 1, 2, 4, 3, 5], 3)) == P["nx-os-06-02-q03"]["answer"] == 5
assert L.faults(L.lru([2, 3, 1, 2, 4, 3, 5], 3)) == P["nx-os-06-02-q04"]["answer"] == 6
assert L.faults(L.opt([2, 3, 1, 2, 4, 3, 5], 3)) == P["nx-os-06-02-q05"]["answer"] == 5
assert P["nx-os-06-02-q06"]["answer"] == ["A", "B"]
assert L.faults(L.fifo(list(range(1, 11)) + list(range(10, 0, -1)), 4)) == P["nx-os-06-02-q07"]["answer"] == 16
assert P["nx-os-06-02-q08"]["answer"] == "B"
assert L.faults(L.clock(CLOCK_R, 3)) == P["nx-os-06-02-q09"]["answer"] == 5
assert L.faults(L.lfu(R, 3)) == P["nx-os-06-02-q10"]["answer"] == 10
assert P["nx-os-06-02-q11"]["answer"] == "B"
refs12 = [(8 * j + i) // 2 for i in range(8) for j in range(8)]
assert L.faults(L.lru(refs12, 6)) == P["nx-os-06-02-q12"]["answer"] == 64
assert P["nx-os-06-02-q13"]["answer"] == ["A"]
assert L.faults(L.lru([4, 7, 6, 1, 7, 6, 1, 2, 7, 2], 3)) == 6
assert round(6 / 10, 1) == P["nx-os-06-02-q14"]["answer"] == 0.6
for q in P.values():
    assert q["blocks"], q["id"]

# ── The lesson's C program: compile with gcc and assert its exact output ──────
C_SRC = r"""
#include <stdio.h>
int main(void) {
    int refs[] = {1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5};
    int n = sizeof refs / sizeof refs[0];
    int f = 3, mem[3] = {-1, -1, -1}, next = 0, faults = 0;
    for (int i = 0; i < n; i++) {
        int p = refs[i], hit = 0;
        for (int k = 0; k < f; k++) if (mem[k] == p) hit = 1;
        if (hit) { printf("ref %2d page %d: hit\n", i + 1, p); continue; }
        faults++;
        mem[next] = p;
        next = (next + 1) % f;
        printf("ref %2d page %d: FAULT (frames:", i + 1, p);
        for (int k = 0; k < f; k++) printf(" %d", mem[k]);
        printf(")\n");
    }
    printf("faults: %d of %d\n", faults, n);
    return 0;
}
"""
with tempfile.TemporaryDirectory() as td:
    src = pathlib.Path(td) / "fifo.c"
    exe = pathlib.Path(td) / "fifo"
    src.write_text(C_SRC)
    subprocess.run(["gcc", "-O2", "-Wall", "-o", str(exe), str(src)], check=True)
    out = subprocess.run([str(exe)], check=True, capture_output=True, text=True).stdout
# expected output derived from the same simulation, mirroring the C arrays
mem, nxt, faults = [-1] * 3, 0, 0
exp = []
for i, p in enumerate(R):
    if p in mem:
        exp.append(f"ref {i+1:2d} page {p}: hit")
        continue
    faults += 1
    mem[nxt] = p
    nxt = (nxt + 1) % 3
    exp.append(f"ref {i+1:2d} page {p}: FAULT (frames:{''.join(f' {q}' for q in mem)})")
exp.append(f"faults: {faults} of {len(R)}")
assert faults == L.faults(fifo3) == 9
assert out == "\n".join(exp) + "\n", out
assert out.strip().endswith("faults: 9 of 12")

# ── Scenes are current ───────────────────────────────────────────────────────
for name, fn in viz.SCENES.items():
    viz.L.save_viz(name, fn())

print("ch6_l02_page-replacement: ok")
