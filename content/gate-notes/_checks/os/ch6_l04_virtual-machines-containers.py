"""OS Chapter 6, Lesson 4 (virtual machines and containers): every number in the
lesson, its practice answers, and its scenes, re-derived with oslib_c6_04; the
lesson's two POSIX programs are compiled with gcc and their output asserted; and
the 14 scenes must be current (_viz_ch6_l04.py).

    python3 content/gate-notes/_checks/os/ch6_l04_virtual-machines-containers.py
"""
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import oslib_c6_04 as M  # noqa: E402
import _viz_ch6_l04 as viz  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[4]
LESSON = ROOT / "content/gate-notes/os/06-virtual-memory/04-virtualization.md"
PRACTICE = {q["id"]: q for q in json.loads(
    (ROOT / "content/gate-notes/os/06-virtual-memory/practice.json").read_text())}
BANK = json.loads((ROOT / "src/gate/questions.json").read_text())["questions"]
LESSON_TEXT = LESSON.read_text()


def close(a, b, tol=1e-6):
    assert abs(a - b) <= tol, f"{a} != {b}"
    return True


# ── Lesson structure ─────────────────────────────────────────────────────────
words = len(re.sub(r"[-`>*#|:$\\{}\[\]()\"']", " ", LESSON_TEXT).split())
assert words >= 6000, f"lesson body too short: {words} words"
examples = re.findall(r"::::example\{#", LESSON_TEXT)
assert len(examples) >= 15, f"only {len(examples)} worked examples"
viz_specs = re.findall(r':::viz\{[^}]*spec="((?!os-story-)[^"]+)"', LESSON_TEXT)
assert len(set(viz_specs)) >= 12, f"only {len(set(viz_specs))} distinct scenes"
assert all(s.startswith("os-virtual-machines-containers-") and len(s) <= 40 for s in viz_specs)
assert set(viz_specs) == set(viz.SCENES), "lesson must embed every generated scene"
practice_ids = re.findall(r':::practice\{id="([^"]+)"', LESSON_TEXT)
assert practice_ids == [f"nx-os-06-04-q{i:02d}" for i in range(1, 15)], practice_ids
pyq_ids = re.findall(r':::pyq\{id="([^"]+)"', LESSON_TEXT)
assert pyq_ids == [], "this lesson is beyond GATE and embeds no PYQs"

# The bank really has no PYQ about virtual machines / hypervisors / OS containers.
# (Broad words like "container" or "type 1" appear in GA/DM questions about mixtures
# and liars — excluded by matching the strict terms below, plus os/coa subjects.)
pat = re.compile(r"virtual machine|hypervisor|\bvmm\b|virtuali[sz]|"
                 r"guest (os|machine)|cgroup|namespace|docker|\bkvm\b|\bxen\b|vmware|"
                 r"vt-x|amd-v|shadow page|\bept\b|\bnpt\b|type ?[012] hypervisor", re.I)
hits = [q for q in BANK if q.get("subject") in ("os", "coa")
        and pat.search((q.get("text") or "") + " " + " ".join(q.get("tags") or []))]
assert not hits, f"bank seems to contain virtualization PYQs after all: {[q['id'] for q in hits]}"

# ── The worked program used by the scenes and the examples ───────────────────
PROG = ["ADD", "LGDT", "MOV", "POPF", "ADD", "HLT", "SGDT", "MOV", "PUSHF", "ADD"]
TE = M.run_trap_emulate(PROG, os_ring=1, trap_cost=10)
VMX = M.vmx_run(PROG, exit_cost=40, entry_cost=20)
PV = M.run_paravirtual(PROG, hypercall_cost=6)
assert TE["n"] == 10 and TE["traps"] == 2 and TE["silent_wrong"] == 3
assert TE["time"] == 10 + 2 * 10 and close(TE["slowdown"], 3.0)
assert VMX["exits"] == 5 and VMX["time"] == 10 + 5 * 60 and close(VMX["slowdown"], 31.0)
assert PV["hypercalls"] == 5 and PV["time"] == 10 + 5 * 6 and close(PV["slowdown"], 4.0)

# Lesson examples: trap overhead, silent failures, PG check, BT, VT-x, EPT…
close(M.trap_overhead_fraction(8 / 400, 25), 1.5)
assert 400 * (1 + (8 / 400) * 25) == 600                     # ex-te-overhead
r = M.run_trap_emulate(["ADD", "LGDT", "POPF", "MOV", "HLT", "SGDT"], trap_cost=10)
assert r["traps"] == 2 and r["silent_wrong"] == 2            # ex-te-silent
assert not M.is_virtualizable(["ADD", "LGDT", "POPF", "SGDT"])   # ex-pg-check
assert M.is_virtualizable(["ADD", "MOV", "LGDT", "HLT", "CLI"])

BLOCKS = [["ADD", "LGDT", "MOV", "POPF"], ["ADD", "HLT", "SGDT"], ["MOV", "PUSHF", "ADD"]]
BT = M.binary_translate(BLOCKS, scan_cost=1, call_cost=8)
assert BT["replaced"] == 5 and BT["cache_hits"] == 0   # LGDT,POPF,HLT,SGDT,PUSHF
# ex-bt-count: B1 [ADD,POPF,MOV], B2 same, B3 [LGDT,ADD]
b2 = M.binary_translate([["ADD", "POPF", "MOV"], ["ADD", "POPF", "MOV"], ["LGDT", "ADD"]],
                        scan_cost=1, call_cost=8)
assert b2["first_pass"] == 24 and b2["second_pass"] == 29 and b2["cache_hits"] == 1
# ex-bt-speedup: loop of 10 instrs, 2 sensitive, 1000 runs, T=10 vs BT
te_loop = 1000 * (10 + 2 * 11)
bt_loop = 10 + 1000 * (10 + 2 * 7)
assert te_loop == 32000 and bt_loop == 24010

# ex-vtx-count / ex-vtx-compare: 5 exits, each costing 1+40+20 = 61 -> 310 total
v = M.vmx_run(PROG, exit_cost=40, entry_cost=20)
assert v["time"] == 310 and v["exits"] == 5                 # 10 + 5*60

# EPT / shadow arithmetic (ex-ept-1level, ex-ept-2level, ex-shadow-walk)
assert M.ept_walk_accesses(1, 1) == 4 and M.shadow_walk_accesses(1) == 2
assert M.ept_walk_accesses(2, 2) == 9 and M.shadow_walk_accesses(2) == 3
assert M.ept_walk_accesses(4, 2) == 15 and M.shadow_walk_accesses(4) == 5
guest_pt = {0: 10, 1: 11, 2: 12}
host_pt = {10: 100, 11: 101, 12: 102, 13: 103}
spt = M.ShadowPageTables(guest_pt, host_pt)
assert spt.translate(2) == 102 and spt.walk_accesses() == 2
spt.guest_sets_pte(3, 13)
assert spt.traps == 1 and spt.updates == 1 and spt.translate(3) == 103   # ex-shadow-traps shape
ept = {5: 500, 10: 1000, 11: 1001, 12: 1002}
npw = M.NestedPageWalk(guest_pt, ept, gpt_gpa_page=5, ept_hpa_frame=900)
hpa, accs = npw.walk(2)
assert hpa == 1002 and len(accs) == 4

# Paravirtualization example: 10 instrs, 3 sensitive -> 28 cycles
p3 = M.run_paravirtual(["ADD", "LGDT", "POPF", "MOV", "HLT", "ADD", "ADD", "MOV", "ADD", "ADD"],
                       hypercall_cost=6)
assert p3["hypercalls"] == 3 and p3["time"] == 28           # ex-para-count

# Namespaces example: web owns host pids 100,101; db owns 200
c_web = M.Container("web", M.all_namespaces(), [100, 101])
c_db = M.Container("db", M.all_namespaces(), [200])
assert c_web.ns_pid_of(101) == 2 and c_web.ns_pid_of(100) == 1
assert c_db.sees_pid(100) is False and c_db.ns_pid_of(200) == 1
assert len(M.all_namespaces()) == 8

# cgroups examples
r = M.cfs_run(5, 30_000, 100_000, 90_000)                   # ex-cgroup-quota shape (5 periods)
assert r["ran"] == 150_000 and r["throttled"] == 300_000 and close(r["fraction"], 150 / 450)
r4 = M.cfs_run(4, 50_000, 100_000, 80_000)                  # scene cgroup
assert r4["ran"] == 200_000 and r4["throttled"] == 120_000 and close(r4["fraction"], 50 / 80)
assert M.memory_limit_event(5 * 2**30, 2 * 2**30) is True    # ex-cgroup-oom
assert M.memory_limit_event(2 * 2**30, 2 * 2**30) is False

# Density example: 64 GB host -> 15 VMs, 634 containers; practice variant 32 GB
assert M.vm_density(64, 4, 0.15, 0.5) == 15
assert M.container_density(64, 0.1, 0.5) == 634
assert M.vm_density(32, 2, 0.1, 0.25) == 15
assert M.container_density(32, 0.05, 0.25) == 634
assert 45 / 0.5 == 90                                       # ex-startup

# Hypervisor classification example
assert M.hypervisor_kind("VMware ESXi") == 1
assert M.hypervisor_kind("Microsoft Hyper-V") == 1
assert M.hypervisor_kind("KVM") == 1
assert M.hypervisor_kind("Oracle VirtualBox") == 2
assert M.hypervisor_kind("QEMU") == 2
assert M.hypervisor_kind("VMware Workstation") == 2

# ── Practice answers ─────────────────────────────────────────────────────────
P = PRACTICE
assert P["nx-os-06-04-q01"]["answer"] == "B"
assert P["nx-os-06-04-q02"]["answer"] == "C"
assert P["nx-os-06-04-q03"]["answer"] == 600 and 400 * (1 + (8 / 400) * 25) == 600
assert P["nx-os-06-04-q04"]["answer"] == "B"
assert P["nx-os-06-04-q05"]["answer"] == 9 == M.ept_walk_accesses(2, 2)
assert P["nx-os-06-04-q06"]["answer"] == "B" and M.shadow_walk_accesses(1) == 2
assert P["nx-os-06-04-q07"]["answer"] == 300
assert M.cfs_run(5, 30_000, 100_000, 90_000)["throttled"] == 300_000
assert P["nx-os-06-04-q08"]["answer"] == "C" and M.memory_limit_event(2.5 * 2**30, 2 * 2**30)
assert P["nx-os-06-04-q09"]["answer"] == 634 == M.container_density(32, 0.05, 0.25)
assert P["nx-os-06-04-q10"]["answer"] == ["B", "C"]
assert P["nx-os-06-04-q11"]["answer"] == "B"
assert P["nx-os-06-04-q12"]["answer"] == 26 and 6 + 6 + 2 * 7 == 26
assert P["nx-os-06-04-q13"]["answer"] == "A"
assert P["nx-os-06-04-q14"]["answer"] == ["A", "C", "D", "E"]

# Every practice question names blocks that exist in the lesson.
block_ids = set(re.findall(r"\{#([a-z0-9-]+)", LESSON_TEXT))
for q in P.values():
    if q["id"].startswith("nx-os-06-04-"):
        assert q["blocks"], q["id"]
        for b in q["blocks"]:
            assert b in block_ids, f"{q['id']}: block #{b} not in lesson"
# Every embedded practice id exists in practice.json.
for pid in practice_ids:
    assert pid in P, pid

# ── The POSIX programs in the lesson, re-run with gcc ────────────────────────
c_blocks = re.findall(r"```c\n(.*?)```", LESSON_TEXT, re.S)
out_blocks = re.findall(r"```text\n(.*?)```", LESSON_TEXT, re.S)
assert len(c_blocks) == 2 and len(out_blocks) == 2
if shutil.which("gcc") and sys.platform.startswith("linux"):
    with tempfile.TemporaryDirectory() as d:
        # nsview.c: namespace IDs are environment-specific; assert the shape.
        src, exe = pathlib.Path(d, "nsview.c"), pathlib.Path(d, "nsview")
        src.write_text(c_blocks[0])
        subprocess.run(["gcc", "-Wall", "-Werror", "-o", str(exe), str(src)], check=True)
        out = subprocess.run([str(exe)], check=True, capture_output=True, text=True).stdout
        lines = out.strip().splitlines()
        assert len(lines) == 7, out
        for i, ns in enumerate(["pid", "mnt", "uts", "net", "user", "ipc"]):
            assert re.fullmatch(rf"{ns} -> [a-z]+:\[\d+\]", lines[i]), lines[i]
        assert re.fullmatch(r"pid = \d+", lines[6]), lines[6]
        # nsfork.c: fork()ed child shares the parent's PID namespace — deterministic.
        src2, exe2 = pathlib.Path(d, "nsfork.c"), pathlib.Path(d, "nsfork")
        src2.write_text(c_blocks[1])
        subprocess.run(["gcc", "-Wall", "-Werror", "-o", str(exe2), str(src2)], check=True)
        out2 = subprocess.run([str(exe2)], check=True, capture_output=True, text=True).stdout
        assert out2 == "pid namespaces identical: 1\n" == out_blocks[1], repr(out2)
else:
    print("ch6_l04: gcc not found, POSIX programs not compiled")

# ── Scenes are current ───────────────────────────────────────────────────────
for name, fn in viz.SCENES.items():
    viz.save_viz(name, fn())

print(f"ch6_l04_virtual-machines-containers: ok ({words} words, {len(examples)} examples, "
      f"{len(set(viz_specs))} scenes, {len(practice_ids)} practice)")
