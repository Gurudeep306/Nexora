"""OS Chapter 1, Lesson 7 (inter-process communication): every number in the
lesson, its practice answers and its PYQ keys, re-derived with oslib_c1_07;
the lesson's seven POSIX C programs re-run with gcc; and the lesson's scenes
must be current (_viz_ch1_l07.py)."""
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from oslib_c1_07 import (  # noqa: E402
    BUFFER_EVENTS, C_PROGRAMS, CONTENT, MODEL_CHOICES, PYQ_1999_MAP,
    QUEUE_MESSAGES, SIGNAL_2005_PATH, VIZ,
    atomic_record_orders, bounded_buffer, crossover, fd_lifetime_trace,
    mailbox_delivery, message_cost, pipe_buffer, priority_order,
    rendezvous_trace, shared_cost, signal_table, stream_reads,
)
import _viz_ch1_l07 as viz  # noqa: E402

LESSON = CONTENT / "01-processes" / "07-inter-process-communication.md"
PRACTICE = CONTENT / "01-processes" / "practice.json"
ROOT = CONTENT.parents[2]
BANK = json.loads((ROOT / "src" / "gate" / "questions.json").read_text())["questions"]
BY_ID = {q["id"]: q for q in BANK}
P = {q["id"]: q for q in json.loads(PRACTICE.read_text()) if q["id"].startswith("nx-os-01-07-")}
text = LESSON.read_text()

# ── Lesson shape: words, examples, viz embeds, practice embeds ──────────────
body = re.sub(r"^---$.*?^---$", "", text, flags=re.S | re.M)
words = len(re.findall(r"[A-Za-z0-9][A-Za-z0-9'+#-]*", body))
assert words >= 6000, words
examples = re.findall(r":::example\{#", body)
assert len(examples) >= 15, len(examples)
viz_embeds = re.findall(r':::viz\{[^}]*spec="(os-inter-process-communication-[a-z0-9-]+)"', body)
assert len(viz_embeds) >= 12 and len(set(viz_embeds)) >= 12, viz_embeds
practice_embeds = re.findall(r':::practice\{id="(nx-os-01-07-q\d+)"', body)
assert len(practice_embeds) == 14 and set(practice_embeds) == set(P), practice_embeds
assert len(P) == 14

# ── Worked-example numbers, re-derived from the library ─────────────────────
assert (message_cost(8), shared_cost(8)) == (64, 48)          # ex-cost-2
assert crossover(8, 40, 1) == 6                                # ex-cost-1, q03
assert crossover(10, 50, 2) == 7                               # q14
assert message_cost(5) == 40 and shared_cost(5) == 45          # ex-cost-1 check row
assert message_cost(6) == 48 and shared_cost(6) == 46

trace = bounded_buffer(2, BUFFER_EVENTS)                      # ex-buffer-1
assert [s["status"] for s in trace] == ["ok", "ok", "blocked", "ok"]
assert trace[-1]["after"] == ["M2", "M3"] and trace[-1]["resumed"]
b2 = bounded_buffer(2, [("send", "A", True), ("send", "B", True), ("send", "C", True), ("receive", None, True)])
assert [s["status"] for s in b2] == ["ok", "ok", "blocked", "ok"]  # q11: exactly one blocked

rv = rendezvous_trace()                                        # ex-rendez-1
assert [s["sender"] for s in rv] == ["ready", "blocked", "handoff", "running"]
assert rv[-1]["channel"] == "empty"

assert mailbox_delivery("M", ["R", "S", "T"], "S") == {"R": [], "S": ["M"], "T": []}  # ex-mailbox-1

reads, left = stream_reads([b"ab", b"cde"], [4, 4])            # ex-stream-1, q07
assert reads == [b"abcd", b"e"] and left == b"" and len(reads[1]) == 1

orders = atomic_record_orders("PQR", 400, 512)                 # ex-atomic-1, q08
assert len(orders) == 6 and "QRP" in orders

fds = fd_lifetime_trace()                                      # ex-pipe-2
assert [s["total"] for s in fds] == [1, 2, 3, 2, 1, 0]

assert [m["name"] for m in priority_order(QUEUE_MESSAGES)] == ["urgent", "low"]  # ex-mq-1, q10
assert priority_order([{"name": "x", "priority": 3}, {"name": "y", "priority": 7}])[0]["name"] == "y"

pb = pipe_buffer(4, [("write", 3, True), ("write", 3, True), ("read", 4, True)])
assert [s["status"] for s in pb] == ["ok", "blocked", "ok"]    # blocking write on full pipe
assert pb[2]["got"] == b"AAA" and pb[2]["in_pipe"] == 0

sig = signal_table()
assert sig[1][1] == "SIGINT" and sig[2][1] == "SIGKILL" and sig[4][1] == "SIGPIPE"  # signal table

# ── PYQ keys, re-derived ─────────────────────────────────────────────────────
# cse-1999-a-9: A-3 (Thread→CPU), B-2 (VAS→Memory), C-4 (FS→Disk), D-1 (Signal→Interrupt) = option C
q99 = BY_ID["cse-1999-a-9"]
assert q99["answer"] == "C"
assert PYQ_1999_MAP == {"Thread": "CPU", "Virtual address space": "Memory",
                        "File system": "Disk", "Signal": "Interrupt"}
opt_c = [o["t"] for o in q99["options"] if o["l"] == "C"][0]
assert opt_c == "A-3, B-2, C-4, D-1"
# it-2005-cs-19: the handler is user code → user mode = option D
q05 = BY_ID["it-2005-cs-19"]
assert q05["answer"] == "D"
assert "handler runs in user mode" == SIGNAL_2005_PATH[3]
assert [o["t"] for o in q05["options"] if o["l"] == "D"][0] == "user mode"
# Both PYQs are embedded in the lesson with tests naming real blocks.
for pid in ("cse-1999-a-9", "it-2005-cs-19"):
    m = re.search(r':::pyq\{id="%s" tests="([^"]+)"' % pid, text)
    assert m, pid
    for blk in m.group(1).split(","):
        assert f"#{blk} " in text or f"#{blk}}}" in text, (pid, blk)

# ── Practice answers, re-derived ─────────────────────────────────────────────
assert P["nx-os-01-07-q01"]["answer"] == "B"
assert P["nx-os-01-07-q02"]["answer"] == "B"
assert P["nx-os-01-07-q03"]["answer"] == [6, 6] and crossover(8, 40, 1) == 6
assert P["nx-os-01-07-q04"]["answer"] == "B"
assert P["nx-os-01-07-q05"]["answer"] == "B"
assert P["nx-os-01-07-q06"]["answer"] == ["A", "B", "C", "D"]
assert P["nx-os-01-07-q07"]["answer"] == [1, 1] and len(reads[1]) == 1
assert P["nx-os-01-07-q08"]["answer"] == [6, 6] and len(orders) == 6
assert P["nx-os-01-07-q09"]["answer"] == "C"
assert P["nx-os-01-07-q10"]["answer"] == "B"
assert P["nx-os-01-07-q11"]["answer"] == [1, 1] and [s["status"] for s in b2].count("blocked") == 1
assert P["nx-os-01-07-q12"]["answer"] == ["A", "B"]
assert P["nx-os-01-07-q13"]["answer"] == "A"
assert P["nx-os-01-07-q14"]["answer"] == [7, 7] and crossover(10, 50, 2) == 7
for q in P.values():
    assert q["type"] in ("MCQ", "MSQ", "NAT") and q["marks"] in (1, 2)
    assert len(q["solution"]) >= 2 and len(q["common_wrong"]) >= 1
    for blk in q["blocks"]:
        assert f"#{blk} " in text or f"#{blk}}}" in text, (q["id"], blk)

# ── The POSIX programs in the lesson, re-run with gcc ───────────────────────
c_blocks = re.findall(r"```c\n(.*?)```", text, re.S)
t_blocks = re.findall(r"```text\n(.*?)```", text, re.S)
expected = [C_PROGRAMS[name]["output"] for name in
            ("shared", "pipe", "dup2", "fifo", "mqueue", "signal", "socket")]
assert len(c_blocks) == 7 and len(t_blocks) == 7, (len(c_blocks), len(t_blocks))
assert t_blocks == expected, (t_blocks, expected)
if shutil.which("gcc") and sys.platform.startswith("linux"):
    with tempfile.TemporaryDirectory() as d:
        for i, (name, prog) in enumerate(C_PROGRAMS.items()):
            src, exe = pathlib.Path(d, f"p{i}.c"), pathlib.Path(d, f"p{i}")
            src.write_text(c_blocks[i])
            assert c_blocks[i] == prog["source"], name  # lesson shows the exact source
            subprocess.run(["gcc", "-Wall", "-Werror", "-o", str(exe), str(src)] + prog["libs"],
                           check=True, capture_output=True)
            out = subprocess.run([str(exe)], check=True, capture_output=True, text=True).stdout
            assert out == t_blocks[i] == prog["output"], (name, out)
else:
    print("ch1_l07_inter-process-communication: gcc not found, POSIX programs not compiled")

# ── Scenes are current, and each meets the animation bar ─────────────────────
for name, fn in viz.SCENES.items():
    spec = fn()
    assert 8 <= len(spec["steps"]) <= 25, (name, len(spec["steps"]))
    assert all(len(s["caption"]) <= 400 for s in spec["steps"]), name
    assert len(name) <= 40, name
    viz.save_viz(name, spec)
    assert f'spec="{name}"' in text, name  # every scene is embedded in the lesson
assert len(viz.SCENES) >= 12

print(f"ch1_l07_inter-process-communication: ok ({words} words, {len(examples)} examples, "
      f"{len(viz.SCENES)} scenes, {len(P)} practice, 7 C programs)")
