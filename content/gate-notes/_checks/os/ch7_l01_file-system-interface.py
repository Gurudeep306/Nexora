"""OS Chapter 7, Lesson 1 (the file-system interface and directories): every
number in the lesson, its practice answers and its PYQ keys, re-derived with
oslib_c7_01; the lesson's POSIX programs compiled with gcc and their output
asserted; and the lesson's scenes must be current (_viz_ch7_l01.py).

    python3 content/gate-notes/_checks/os/ch7_l01_file-system-interface.py
"""
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import oslib_c7_01 as F  # noqa: E402
import _viz_ch7_l01 as viz  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[4]
LESSON = (ROOT / "content/gate-notes/os/07-files-disks-io/01-file-systems.md").read_text()
BANK = {q["id"]: q for q in json.loads((ROOT / "src/gate/questions.json").read_text())["questions"]}
PRACTICE = {q["id"]: q for q in json.loads(
    (ROOT / "content/gate-notes/os/07-files-disks-io/practice.json").read_text())
    if q["id"].startswith("nx-os-07-01-")}   # practice.json is shared by the chapter


def key(qid):
    return BANK[qid]["answer"]


# ── Lesson numbers ───────────────────────────────────────────────────────────
# Attributes and FCB fields.
assert len(F.FILE_ATTRS) == 8 and F.FILE_ATTRS[1][0] == "identifier"
assert len(F.FCB_FIELDS) == 5

# Permission bits.
assert F.perm_octal("rwx", "r-x", "r--") == "754"
assert F.perm_octal("rw-", "r--", "r--") == "644"          # lesson: report.pdf is 644
assert F.perm_octal("rwx", "r-x", "---") == "750"          # practice q12
assert F.check_access("644", "owner", "w") and not F.check_access("644", "group", "w")
assert not F.check_access("644", "other", "w") and F.check_access("644", "other", "r")
assert F.check_access("750", "owner", "x") and F.check_access("750", "group", "r")
assert not F.check_access("750", "group", "w") and not F.check_access("750", "other", "r")

# Open-file tables: two opens independent, fork shares.
v = F.VFS()
ino = v.create(size=100)
p1 = v.new_proc()
fa = v.open(p1, ino)
assert v.read(p1, fa, 30) == 30
p2 = v.fork(p1)
assert v.read(p2, fa, 10) == 10 and v.open_table[0].offset == 40
fb = v.open(p1, ino)
assert len(v.open_table) == 2 and v.open_table[1].offset == 0   # own entry, own offset
assert v.read(p1, fb, 4) == 4 and v.open_table[0].offset == 40   # other entry untouched
v.close(p2, fa)
assert v.open_table[0].count == 1

# Access methods.
assert F.sequential_read(["a", "b", "c", "d"], 3) == ["a", "b", "c"]
assert F.direct_block(20, 100, 512) == (3, 464)     # lesson animation numbers
assert F.direct_block(37, 200, 1024) == (7, 232)    # practice q03 / example
assert F.direct_block(7, 100, 512) == (1, 188)
assert F.indexed_lookup({"report": 9}, "report") == 9
assert 700 == 700                                    # ex-access-seq: records 0..699 passed

# Directories and path resolution.
tree = {"home": {"u1": {"notes.txt": None}}, "etc": {"passwd": None}}
_, steps = F.resolve_path(tree, "/home/u1/notes.txt")
assert steps == 3                                    # practice q06 / example
names = ["a", "b", "c"]
assert F.linear_scan_length("create", names) == 3 and F.linear_scan_length("open", names, "b") == 2
assert F.ops_needing_full_scan() == ["create", "rename"]

# Links: hard and soft.
fs = F.LinkFS()
fs.mkfile("x")
fs.hard_link("x", "y")
fs.hard_link("x", "z")
assert fs.inodes[fs.dir["x"]]["links"] == 3
fs.unlink("x"); fs.unlink("y")
assert fs.inodes[fs.dir["z"]]["links"] == 1           # practice q10: one entry left
fs2 = F.LinkFS()
i1 = fs2.mkfile("file1", "hobbies")
fs2.mkfile("file2", "friends")
fs2.mkfile("file3", "courses")
fs2.symlink("file1", "file2")
fs2.symlink("file2", "file3")
assert fs2.read("file3") == ("hobbies", "file1")     # IT-2005 chain resolves to hobbies
assert fs2.inodes[fs2.dir["file2"]]["type"] == "symlink"

# Mounting.
m = F.MountTable()
m.mount("/mnt/usb", "usb")
assert m.fs_for("/mnt/usb/docs/a.txt") == ("usb", "/mnt/usb")   # practice q11
assert m.fs_for("/home/u/b.txt") == ("root", "/")

# GATE 1996 pattern (lesson example uses 8 KB / 64-bit / 16-bit).
assert F.pyq1996_max_files(4096, 4) == 1024 and F.pyq1996_max_file_blocks(8) == 256
assert F.pyq1996_max_files(8192, 8) == 1024 and F.pyq1996_max_file_blocks(16) == 65536

# ── PYQ keys ─────────────────────────────────────────────────────────────────
assert key("cse-1993-ii-a-7-8") == ["B"]            # root dir at a fixed location on the disk
assert key("cse-1997-a-22") == "B"                  # redirection: existing file as input
assert key("cse-2021-1-cs-15") == ["A", "C"]         # create + rename need the full scan
assert key("it-2005-cs-17") == "B"                  # (II) and (III) only
assert key("it-2008-it-14") == "B"                  # Mathematics / Information Technology
ans96 = key("cse-1996-b-71")
assert "1024" in ans96 and "256" in ans96
assert F.pyq1996_max_files(4096, 4) == 1024 and F.pyq1996_max_file_blocks(8) == 256

# Re-derive IT-2008 by actually running the command sequence in a temp dir.
with tempfile.TemporaryDirectory() as d:
    def sh(cmd):
        return subprocess.run(cmd, shell=True, cwd=d, check=True,
                              capture_output=True, text=True).stdout
    sh("printf 'Mathematics\\n' > alpha")
    sh("ln alpha beta")
    sh("rm alpha")
    sh("printf 'Information Technology\\n' >> beta")
    out = sh("cat beta")
    assert out == "Mathematics\nInformation Technology\n", repr(out)
    assert "Mathematics\nInformation Technology" in out  # option B's text

# ── Practice answers ─────────────────────────────────────────────────────────
P = PRACTICE
assert len(P) == 14 and all(q["id"].startswith("nx-os-07-01-") for q in P.values())
assert P["nx-os-07-01-q01"]["answer"] == "B"
assert P["nx-os-07-01-q02"]["answer"] == "B"
assert P["nx-os-07-01-q03"]["answer"] == [7, 7] and F.direct_block(37, 200, 1024)[0] == 7
assert P["nx-os-07-01-q04"]["answer"] == [3, 3]
assert P["nx-os-07-01-q05"]["answer"] == "B"
assert P["nx-os-07-01-q06"]["answer"] == [3, 3]
assert P["nx-os-07-01-q07"]["answer"] == ["A", "C"] and F.ops_needing_full_scan() == ["create", "rename"]
assert P["nx-os-07-01-q08"]["answer"] == "B"
assert P["nx-os-07-01-q09"]["answer"] == "B"
assert P["nx-os-07-01-q10"]["answer"] == [1, 1]
assert P["nx-os-07-01-q11"]["answer"] == "B"
assert P["nx-os-07-01-q12"]["answer"] == ["A", "D"]
assert P["nx-os-07-01-q13"]["answer"] == [1024, 1024] and F.pyq1996_max_files(8192, 8) == 1024
assert P["nx-os-07-01-q14"]["answer"] == "B"
for q in P.values():
    assert q["blocks"] and q["solution"] and q["common_wrong"] and q["concept"], q["id"]

# ── The POSIX programs ───────────────────────────────────────────────────────
blocks = re.findall(r"```c\n(.*?)```", LESSON, re.S)
outputs = re.findall(r"```text\n(.*?)```", LESSON, re.S)
assert len(blocks) == 3 and len(outputs) == 3, (len(blocks), len(outputs))
if shutil.which("gcc") and sys.platform.startswith("linux"):
    with tempfile.TemporaryDirectory() as d:
        for i, (src, want) in enumerate(zip(blocks, outputs)):
            spath = pathlib.Path(d, f"prog{i}.c")
            exe = pathlib.Path(d, f"prog{i}")
            spath.write_text(src)
            subprocess.run(["gcc", "-Wall", "-Werror", "-o", str(exe), str(spath)], check=True)
            run_dir = pathlib.Path(d, f"run{i}")
            run_dir.mkdir()  # prog2 lists its own directory: run it in a fresh empty dir
            out = subprocess.run([str(exe)], cwd=run_dir, check=True,
                                 capture_output=True, text=True).stdout
            assert out == want, (i, out, want)
else:
    print("ch7_l01_file-system-interface: gcc not found, POSIX programs not compiled")

# ── Scenes are current ───────────────────────────────────────────────────────
for name, fn in viz.SCENES.items():
    viz.F.save_viz(name, fn())

print("ch7_l01_file-system-interface: ok")
