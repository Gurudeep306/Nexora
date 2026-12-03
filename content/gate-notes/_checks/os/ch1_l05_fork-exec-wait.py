"""OS Chapter 1, Lesson 5 (fork, exec and wait): every number in the lesson, its
practice questions and its PYQ keys, re-derived with oslib_c1_05; the POSIX
demo programs are compiled with gcc and their output asserted; the lesson's
scenes must be current (_viz_ch1_l05.py)."""
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from oslib_c1_05 import (  # noqa: E402
    CONTENT, fork_loop, fork_loop_cond, fork_if_else, fork_values, cow, tree,
    pyq_2019, pyq_2024, pyq_2026, pyq_print_after_forks, EXEC_FAMILY, WAIT_RULES,
)
import _viz_ch1_l05 as viz  # noqa: E402

LESSON = CONTENT / "01-processes" / "05-fork-exec-wait.md"
LESSON_TEXT = LESSON.read_text()

# ── Closed forms used in the lesson ──────────────────────────────────────────
assert fork_loop(3) == {"children": 7, "total": 8}
assert fork_loop(4) == {"children": 15, "total": 16}
assert fork_loop(5) == {"children": 31, "total": 32}
assert fork_loop(10)["children"] == 1023
assert fork_loop(0) == {"children": 0, "total": 1}
assert fork_loop_cond(10, 2) == {"forking_iterations": 5, "children": 31, "total": 32}
assert fork_loop_cond(4, 2)["children"] == 3
assert fork_loop_cond(9, 2)["forking_iterations"] == 5  # i = 0,2,4,6,8
assert fork_if_else(3) == {"printers": 4, "children": 3, "total": 4}
assert fork_if_else(0)["printers"] == 1

# ── The interpreter re-derives every count PYQ ───────────────────────────────
r19 = pyq_2019()
assert r19["children"] == 31 and r19["total"] == 32, r19
r24 = pyq_2024()
assert r24["prints"] == ["hello"] * 14 and r24["children"] == 7 and r24["total"] == 8, r24
r26 = pyq_2026()
assert r26["prints"] == ["Hello!"] * 4 and r26["children"] == 3, r26
assert len(pyq_print_after_forks(2)["prints"]) == 4
assert len(pyq_print_after_forks(3)["prints"]) == 8
assert pyq_print_after_forks(4)["children"] == 15

# ── Trees ────────────────────────────────────────────────────────────────────
t3 = tree(3)
assert t3["total"] == 8 and t3["children"] == 7 and len(t3["edges"]) == 7
assert tree(0)["nodes"] == [1] and tree(0)["edges"] == []
assert tree(4)["total"] == 16 and len(tree(4)["edges"]) == 15

# ── GATE 2005 values ─────────────────────────────────────────────────────────
fv = fork_values(0)
assert fv["parent_a"] == -5 and fv["child_a"] == 5
assert fv["parent_a"] + 10 == fv["child_a"] and fv["same_virtual_address"]

# ── Copy-on-write numbers in the lesson and scene os-fork-exec-wait-cow ──────
c = cow(16, 5)
assert c["copied"] == 5 and c["shared"] == 11 and c["without_cow_copied"] == 16
assert cow(100, 0)["copied"] == 0 and cow(8, 8)["shared"] == 0

# ── exec family and wait rules tables ────────────────────────────────────────
assert [e[0] for e in EXEC_FAMILY] == ["execl", "execle", "execv", "execve", "execlp", "execvp"]
assert len(WAIT_RULES) == 4 and "WNOHANG" in WAIT_RULES[2][0] and "ECHILD" in WAIT_RULES[3][1], WAIT_RULES

# ── PYQ keys, re-derived ─────────────────────────────────────────────────────
Q = {q["id"]: q for q in json.loads((pathlib.Path(__file__).resolve().parents[4] / "src" / "gate" / "questions.json").read_text())["questions"]}
# cse-2005-cs-72: child a+5, parent a-5 → u+10 = x; same virtual address → v = y. Key C.
assert fv["parent_a"] + 10 == fv["child_a"] and fv["same_virtual_address"]
assert Q["cse-2005-cs-72"]["answer"] == "C"
# cse-2008-cs-66: for(i=0;i<n;i++) fork() → 2^n − 1. Key B.
assert fork_loop(4)["children"] == 15
assert Q["cse-2008-cs-66"]["answer"] == "B"
# cse-2012-cs-8: fork() three times → 7 children. Key C.
assert fork_loop(3)["children"] == 7
assert Q["cse-2012-cs-8"]["answer"] == "C"
# cse-2019-cs-17: forks on even i of 0..9 → 2^5 − 1 = 31. Key 31.
assert r19["children"] == 31
assert Q["cse-2019-cs-17"]["answer"] == 31
# it-2004-it-64: for(i=1;i<=n;i++) fork() → 2^n − 1. Key C.
assert Q["it-2004-it-64"]["answer"] == "C"
# cse-2024-1-cs-47: while(x>0){fork;printf;wait;x--} → 2+4+8 = 14 printfs. Key 14.
assert len(r24["prints"]) == 14
assert Q["cse-2024-1-cs-47"]["answer"] == "14 to 14"
# cse-2026-1-cs-53: fork==0 continue / break, n=3 → 4 printfs. Key 4.
assert len(r26["prints"]) == 4
assert Q["cse-2026-1-cs-53"]["answer"] == "4 to 4"

# every :::pyq in the lesson names blocks that exist
block_ids = set(re.findall(r"\{#([\w-]+)[^}]*\}", LESSON_TEXT))
for m in re.finditer(r':::pyq\{id="([^"]+)" tests="([^"]+)"', LESSON_TEXT):
    for b in m.group(2).split(","):
        assert b.strip() in block_ids, f"{m.group(1)}: block #{b} not in lesson"
# every :::viz in the lesson exists as a scene and uses our prefix
for m in re.finditer(r':::viz\{spec="([^"]+)"', LESSON_TEXT):
    assert m.group(1).startswith("os-fork-exec-wait-"), m.group(1)
    assert (CONTENT / "viz" / f"{m.group(1)}.json").exists(), m.group(1)

# ── Practice answers (only our own ids; the file is shared by the chapter) ────
P = {q["id"][-3:]: q for q in json.loads((CONTENT / "01-processes" / "practice.json").read_text()) if q["id"].startswith("nx-os-01-05-")}
assert len(P) >= 12, f"only {len(P)} practice questions"
assert P["q01"]["answer"] == "B" and fork_loop(3)["children"] == 7
assert P["q02"]["answer"] == ["A", "C", "D"]
assert P["q03"]["answer"] == [31, 31] and fork_loop_cond(10, 2)["children"] == 31
assert P["q04"]["answer"] == [15, 15] and fork_loop(4)["children"] == 15
assert P["q05"]["answer"] == "C" and fv["parent_a"] + 10 == fv["child_a"]
assert P["q06"]["answer"] == [6, 6] and len(pyq_2024(2)["prints"]) == 6
assert P["q07"]["answer"] == [4, 4] and len(r26["prints"]) == 4
assert P["q08"]["answer"] == [8, 8] and len(pyq_print_after_forks(3)["prints"]) == 8
assert P["q09"]["answer"] == "A"
assert P["q10"]["answer"] == ["B", "C", "D"]
assert P["q11"]["answer"] == [5, 5] and c["copied"] == 5
assert P["q12"]["answer"] == [7, 7] and t3["children"] == 7
assert P["q13"]["answer"] == "D"
assert P["q14"]["answer"] == [63, 63] and fork_loop(6)["children"] == 63
for q in P.values():
    for blk in q["blocks"]:
        assert blk in block_ids, f"{q['id']}: block #{blk} not in lesson"

# ── The POSIX demo programs: compile and run with gcc ────────────────────────
c_blocks = re.findall(r"```c\n(.*?)```", LESSON_TEXT, re.S)
out_blocks = re.findall(r"```text\n(.*?)```", LESSON_TEXT, re.S)
assert len(c_blocks) == 6 and len(out_blocks) == 6, (len(c_blocks), len(out_blocks))


def norm(s):
    return re.sub(r"0x[0-9a-fA-F]+", "0xADDR", s)


if shutil.which("gcc") and sys.platform.startswith("linux"):
    with tempfile.TemporaryDirectory() as d:
        outs = []
        for i, src_text in enumerate(c_blocks):
            src, exe = pathlib.Path(d, f"demo{i}.c"), pathlib.Path(d, f"demo{i}")
            src.write_text(src_text)
            subprocess.run(["gcc", "-Wall", "-Werror", "-o", str(exe), str(src)], check=True)
            outs.append(subprocess.run([str(exe)], check=True, capture_output=True, text=True).stdout)
        # 1. GATE 2005 fragment: values + same virtual address (line order may vary)
        assert sorted(norm(outs[0]).splitlines()) == sorted(norm(out_blocks[0]).splitlines()), outs[0]
        pairs = {role: val for role, val, _a in re.findall(r"(child|parent)\s+a=(-?\d+) addr=(0x[0-9a-f]+)", outs[0])}
        addrs = re.findall(r"addr=(0x[0-9a-f]+)", outs[0])
        assert pairs == {"child": "5", "parent": "-5"} and addrs[0] == addrs[1], outs[0]
        # 2. for (i = 0; i < 4; i++) fork(); → 16 processes print one line each
        assert outs[1] == out_blocks[1] == "proc\n" * 16, outs[1][:80]
        # 3. fork(); fork(); printf("hello\n"); fflush → 4 lines
        assert outs[2] == out_blocks[2] == "hello\n" * 4, outs[2][:80]
        # 4. GATE 2024 pattern with fflush → 14 hellos
        assert outs[3].count("hello") == 14 and out_blocks[3].count("hello") == 14, outs[3][:80]
        # 5. fork + execl("/bin/echo", …) → the exec'd program prints
        assert outs[4] == out_blocks[4] == "hello from exec\n", outs[4]
        # 6. exit(42) + wait + WEXITSTATUS → 42
        assert outs[5] == out_blocks[5] == "child exited with status 42\n", outs[5]
else:
    print("ch1_l05_fork-exec-wait: gcc not found, POSIX demos not compiled")

# ── Scenes are current ───────────────────────────────────────────────────────
for name, fn in viz.SCENES.items():
    viz.save_viz(name, fn())

print("ch1_l05_fork-exec-wait: ok")
