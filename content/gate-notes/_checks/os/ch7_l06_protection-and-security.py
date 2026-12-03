"""OS Chapter 7, Lesson 6 (protection and security): every number in the
lesson, its practice answers, re-derived with oslib_c7_06; the lesson's POSIX
programs compiled with gcc and their output asserted; and the lesson's scenes
must be current (_viz_ch7_l06.py).

    python3 content/gate-notes/_checks/os/ch7_l06_protection-and-security.py
"""
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
from copy import deepcopy

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import oslib_c7_06 as F  # noqa: E402
import _viz_ch7_l06 as viz  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[4]
LESSON = (ROOT / "content/gate-notes/os/07-files-disks-io/06-protection-and-security.md").read_text()
PRACTICE = {q["id"]: q for q in json.loads(
    (ROOT / "content/gate-notes/os/07-files-disks-io/practice.json").read_text())
    if q["id"].startswith("nx-os-07-06-")}

# ── Scene names: prefix and length rules ─────────────────────────────────────
assert F.PREFIX == "os-protection-and-security-"
assert len(F.SCENE_NAMES) == 16 and all(len(n) <= 40 for n in F.SCENE_NAMES)
assert all(n.startswith(F.PREFIX) for n in F.SCENE_NAMES)
assert F.PYQ_IDS == []          # no os/files PYQ is about protection/security
assert not re.search(r"^:::pyq", LESSON, re.M)   # so the lesson embeds none

# ── Domains and the access matrix ────────────────────────────────────────────
assert F.DOMAINS == ["D1", "D2", "D3"]
assert F.matrix_allows("D1", "report", "w") and F.matrix_allows("D1", "code", "r")
assert not F.matrix_allows("D1", "printer", "p")
assert F.matrix_allows("D1", "D2", "switch") and not F.matrix_allows("D2", "D1", "switch")
assert not F.matrix_allows("D3", "code", "r") and not F.matrix_allows("D3", "report", "w")
trace = F.matrix_trace()
assert [t["allowed"] for t in trace] == [True, False, True, False, True]  # lesson: 3 of 5
assert sum(t["allowed"] for t in trace) == 3

# ── Copy / owner / control rights ────────────────────────────────────────────
_, events = F.apply_rights_operations()
assert [e["allowed"] for e in events] == [True, False, True, True, False]

# ── ACLs ─────────────────────────────────────────────────────────────────────
acl_trace = F.acl_trace()
assert [t["allowed"] for t in acl_trace] == [True, False, True, False]
assert F.acl_allows("editor", "report", "w") and not F.acl_allows("guest", "report", "w")
assert F.acl_allows("auditor", "report", "r") and not F.acl_allows("guest", "code", "x")

# ── Capabilities and delegation ──────────────────────────────────────────────
cap_trace = F.capability_trace()
assert [t["allowed"] for t in cap_trace] == [True, True, False, False]      # lesson: 2 of 4
assert sum(t["allowed"] for t in cap_trace) == 2
caps_backup = deepcopy(F.CAPABILITIES)
r = F.delegate_capability("D1", "D3", 7, "w")
assert r == {"allowed": True, "subset": True, "new_id": 10}
assert F.capability_allows("D3", 10, "report", "w")
r2 = F.delegate_capability("D3", "D2", 10, "w")   # new ticket is not delegable
assert r2["allowed"] is False
r3 = F.delegate_capability("D1", "D2", 7, "x")    # x not a subset of rw
assert r3["allowed"] is False and r3["subset"] is False
F.CAPABILITIES = caps_backup

# ── Lock-key ─────────────────────────────────────────────────────────────────
lk = F.lock_key_trace()
assert [t["allowed"] for t in lk] == [True, False, True, False]
assert F.LOCK_KEY_OBJECTS["report"] == 0b1011 and F.LOCK_KEY_OBJECTS["printer"] == 0b0110
assert F.LOCK_KEY_CAPS["C2"]["key"] == 0b0011 != F.LOCK_KEY_OBJECTS["report"]

# ── Storage: dense vs sparse ─────────────────────────────────────────────────
st = F.storage_stats()
assert st["cells"] == 120 * 800 == 96000
assert st["dense_bytes"] == 192000 and abs(st["dense_kib"] - 187.5) < 1e-9
assert st["nonempty"] == 2400 and abs(st["density_percent"] - 2.5) < 1e-9
assert st["sparse_bytes"] == 28800 and abs(st["sparse_kib"] - 28.125) < 1e-9
assert st["break_even_entries"] == 16000
assert abs(100 * (st["dense_bytes"] - st["sparse_bytes"]) / st["dense_bytes"] - 85.0) < 1e-9

# ── Revocation trace ─────────────────────────────────────────────────────────
rev = F.revocation_trace()
assert rev[1]["acl_guest"] is False and rev[1]["guest_cap"] is True   # old ticket survives ACL edit
assert rev[4]["guest_cap"] is False and rev[4]["generation"] == 8      # generation bump kills it

# ── Least privilege ──────────────────────────────────────────────────────────
ls = F.least_privilege_stats()
assert ls == {"full": 9, "component": 2, "avoided": 7,
              "reduction_percent": 100 * 7 / 9}
assert abs(ls["reduction_percent"] - 77.777777) < 1e-4

# ── Unix ids ─────────────────────────────────────────────────────────────────
assert F.UNIX_ID_STATES == [
    ("start", 1000, 1000, 1000),
    ("exec setuid", 1000, 0, 0),
    ("seteuid(1000)", 1000, 1000, 0),
    ("seteuid(0)", 1000, 0, 0),
    ("setuid(1000)", 1000, 1000, 1000),
]

# ── Authentication and passwords ─────────────────────────────────────────────
auth = F.authentication_stats()
assert auth["otp_possibilities"] == 10 ** 6
assert abs(auth["five_try_probability"] - 5e-6) < 1e-15
assert abs(auth["five_try_percent"] - 0.0005) < 1e-12
assert auth["word_entropy"] == 44.0            # 4 * log2(2048)
w = F.password_work()
assert w == {"unsalted_hashes": 1000, "salted_hashes": 100000, "extra_factor": 100}
d0 = F.password_digest(F.PASSWORD_SALTS[0])
d1 = F.password_digest(F.PASSWORD_SALTS[1])
assert d0 != d1 and len(d0) == 8 and len(d1) == 8   # same password, different salts

# ── Buffer overflow numbers ──────────────────────────────────────────────────
bs = F.buffer_stats()
assert bs["capacity"] == 8 and bs["needed"] == 8 and bs["stored"] == "securit"
assert bs["stored_bytes"] == 7 and bs["unsafe_bytes"] == 9 and bs["overflow_bytes"] == 1
assert bs["truncated"] is True and bs["mode_octal"] == "600"
assert bs["c_output"] == "needed=8 stored=securit wrote=7 mode=600 truncated=yes"

# ── Malware classes ──────────────────────────────────────────────────────────
assert [m[2] for m in F.MALWARE] == ["trojan", "virus", "worm", "logic bomb", "backdoor", "rootkit"]

# ── Practice answers (only this lesson's ids) ────────────────────────────────
assert len(PRACTICE) == 15 and all(q["id"].startswith("nx-os-07-06-") for q in PRACTICE.values())
P = PRACTICE
assert P["nx-os-07-06-q01"]["answer"] == "B"
assert P["nx-os-07-06-q02"]["answer"] == 3 == sum(t["allowed"] for t in trace)
assert P["nx-os-07-06-q03"]["answer"] == "B"
assert P["nx-os-07-06-q04"]["answer"] == 16000 == st["break_even_entries"]
assert P["nx-os-07-06-q05"]["answer"] == ["A", "C", "D"]
assert P["nx-os-07-06-q06"]["answer"] == 2 == sum(t["allowed"] for t in cap_trace)
assert P["nx-os-07-06-q07"]["answer"] == "B"
assert P["nx-os-07-06-q08"]["answer"] == [77, 78] and abs(ls["reduction_percent"] - 77.78) < 0.01
assert P["nx-os-07-06-q09"]["answer"] == "B"
assert P["nx-os-07-06-q10"]["answer"] == "B"
assert P["nx-os-07-06-q11"]["answer"] == 0.0005
assert abs(P["nx-os-07-06-q11"]["answer"] - auth["five_try_percent"]) < 1e-12
assert P["nx-os-07-06-q12"]["answer"] == 44 == auth["word_entropy"]
assert P["nx-os-07-06-q13"]["answer"] == 100000 == w["salted_hashes"]
assert P["nx-os-07-06-q14"]["answer"] == "B"
assert P["nx-os-07-06-q15"]["answer"] == ["A", "B", "C"]
for q in P.values():
    assert q["blocks"] and q["solution"] and q["common_wrong"] and q["concept"], q["id"]
    for b in q["blocks"]:
        assert f"{{#{b}" in LESSON, (q["id"], b)   # every block id exists in the lesson

# ── The lesson's POSIX programs ──────────────────────────────────────────────
blocks = re.findall(r"```c\n(.*?)```", LESSON, re.S)
outputs = re.findall(r"```text\n(.*?)```", LESSON, re.S)
assert len(blocks) == 2 and len(outputs) == 2, (len(blocks), len(outputs))
if shutil.which("gcc") and sys.platform.startswith("linux"):
    with tempfile.TemporaryDirectory() as d:
        for i, (src, want) in enumerate(zip(blocks, outputs)):
            spath = pathlib.Path(d, f"prog{i}.c")
            exe = pathlib.Path(d, f"prog{i}")
            spath.write_text(src)
            subprocess.run(["gcc", "-Wall", "-Werror", "-o", str(exe), str(spath)], check=True)
            run_dir = pathlib.Path(d, f"run{i}")
            run_dir.mkdir()
            out = subprocess.run([str(exe)], cwd=run_dir, check=True,
                                 capture_output=True, text=True).stdout
            assert out == want, (i, out, want)
        # prog0 with the default input must print exactly the modelled line
        exe0 = pathlib.Path(d, "prog0")
        out = subprocess.run([str(exe0)], cwd=d, check=True, capture_output=True, text=True).stdout
        assert out == F.buffer_stats()["c_output"] + "\n", repr(out)
else:
    print("ch7_l06_protection-and-security: gcc not found, POSIX programs not compiled")

# ── Scenes are current ───────────────────────────────────────────────────────
for name, fn in viz.SCENES.items():
    viz.F.save_viz(name, fn())

print("ch7_l06_protection-and-security: ok")
