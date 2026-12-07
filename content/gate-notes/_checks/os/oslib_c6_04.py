"""Reference library for OS Chapter 6, Lesson 4: virtual machines and containers.

Everything the lesson and its scenes compute goes through this module: the
hypervisor type table, the trap-and-emulate machine (Popek-Goldberg sensitive
vs privileged classification), binary translation with a translated-block
cache, the VT-x VMX exit model, shadow page tables and nested (EPT) page-table
walks with per-access counting, paravirtualised hypercalls, Linux namespaces,
cgroup CPU/memory limits, and the VM-vs-container density arithmetic.

    python3 content/gate-notes/_checks/os/ch6_l04_virtual-machines-containers.py
"""
import json
import pathlib
import sys
import sys as _sys, pathlib as _pl
_sys.path.insert(0, str(_pl.Path(__file__).resolve().parent.parent))
from _tidy import tidy  # noqa: E402  (float noise out of figure JSON)

ROOT = pathlib.Path(__file__).resolve().parents[4]
VIZ = ROOT / "content" / "gate-notes" / "os" / "viz"


# ── Hypervisor types ─────────────────────────────────────────────────────────
# Silberschatz OSC 10e 18.5 / Tanenbaum MOS 4e 7.3: type 0 (firmware), type 1
# (bare metal), type 2 (hosted).  KVM is a Linux kernel module that turns the
# kernel into a type-1-style hypervisor; QEMU is the user-space device model.

HYPERVISOR_TYPES = [
    {"type": 0, "name": "Type 0 (firmware/hardware)",
     "runs": "on the hardware, below any OS; firmware provides the VM interface",
     "examples": "IBM z/VM firmware partitions, Oracle SPARC LDoms"},
    {"type": 1, "name": "Type 1 (bare-metal / native)",
     "runs": "directly on the hardware; no host OS underneath",
     "examples": "VMware ESXi, Xen, Microsoft Hyper-V, KVM (as a kernel module)"},
    {"type": 2, "name": "Type 2 (hosted)",
     "runs": "as an application on a host OS (Windows, macOS, Linux)",
     "examples": "VMware Workstation/Fusion, Oracle VirtualBox, QEMU/KVM in user mode"},
]


def hypervisor_kind(name):
    """Classify a named product into its type (1 or 2) for the examples."""
    n = name.lower()
    if any(k in n for k in ("esxi", "xen", "hyper-v", "kvm", "bare-metal", "bare metal")):
        return 1
    if any(k in n for k in ("workstation", "fusion", "virtualbox", "qemu", "hosted", "parallels")):
        return 2
    raise ValueError(f"unknown hypervisor product: {name}")


# ── Trap-and-emulate: the Popek-Goldberg model ───────────────────────────────
# An instruction is:
#   "innocuous"  - same result in any ring (e.g. integer add)
#   "privileged" - traps when executed with CPL > 0 (e.g. LGDT, HLT, IN/OUT)
#   "sensitive"  - its behaviour depends on the privilege level or on hidden
#                  machine state (e.g. x86 32-bit PUSHF/POPF, SGDT, SIDT, SLDT)
# Popek & Goldberg 1974: a hypervisor can run a guest unmodified by
# trap-and-emulate IFF every sensitive instruction is also privileged.

# A tiny instruction set with the classic x86-32 flavour.  "sensitive but not
# privileged" entries are the ones that broke pure trap-and-emulate on the
# original x86 (17 such instructions on 32-bit x86).
X86_LIKE_INSTRS = {
    "ADD":  ("innocuous", "integer add; same in every ring"),
    "MOV":  ("innocuous", "data move; same in every ring"),
    "LGDT": ("privileged", "load GDT register; CPL 0 only"),
    "HLT":  ("privileged", "halt until interrupt; CPL 0 only"),
    "CLI":  ("privileged", "clear interrupt flag; CPL 0 only"),
    "IN":   ("privileged", "read I/O port; CPL 0 only"),
    "POPF": ("sensitive", "pop flags incl. IF; in ring>0 IF is silently ignored"),
    "PUSHF": ("sensitive", "push flags; in ring>0 reads different state"),
    "SGDT": ("sensitive", "store GDT register; reads the real table, not the guest's"),
    "SIDT": ("sensitive", "store IDT register; same leak"),
    "SLDT": ("sensitive", "store LDT register; reads real selector"),
    "SMSW": ("sensitive", "store machine status word; reads real CR0 bits"),
}


def is_virtualizable(instr_names):
    """Popek-Goldberg: True iff every sensitive instruction is privileged."""
    for name in instr_names:
        kind = X86_LIKE_INSTRS[name][0]
        if kind == "sensitive":
            return False
    return True


def run_trap_emulate(instrs, os_ring=1, trap_cost=10):
    """Run a guest program with the guest OS de-privileged to `os_ring`.

    Each instruction costs 1 cycle.  A privileged instruction at ring > 0
    traps to the hypervisor: +trap_cost.  A sensitive non-privileged
    instruction does NOT trap - it silently computes the wrong thing (a
    correctness failure, not a slowdown).  Returns a dict of counts.
    """
    counts = {"n": len(instrs), "traps": 0, "silent_wrong": 0, "time": 0}
    for name in instrs:
        kind = X86_LIKE_INSTRS[name][0]
        if kind == "privileged" and os_ring > 0:
            counts["traps"] += 1
            counts["time"] += 1 + trap_cost
        elif kind == "sensitive" and os_ring > 0:
            counts["silent_wrong"] += 1
            counts["time"] += 1
        else:
            counts["time"] += 1
    counts["slowdown"] = counts["time"] / counts["n"]
    return counts


def trap_overhead_fraction(p_priv, trap_cost):
    """If a fraction p_priv of executed instructions are privileged and each
    trap costs trap_cost cycles on top of the 1-cycle instruction, the
    execution slows by the factor 1 + p_priv * trap_cost."""
    return 1 + p_priv * trap_cost


# ── Binary translation ───────────────────────────────────────────────────────
# VMware-style: scan each basic block once, replace every sensitive
# instruction with a call to the hypervisor, cache the translated block.
# Re-executions hit the cache and run at (nearly) native speed.

def binary_translate(blocks, scan_cost=1, call_cost=8, cache=None):
    """blocks: list of lists of instruction names (one list per basic block).

    Returns dict with per-block scan/translated counts, cache hits, and the
    time of the FIRST pass (scan + run translated) vs a hypothetical second
    pass (cache hit, run translated only)."""
    cache = {} if cache is None else cache
    out = {"blocks": [], "first_pass": 0, "second_pass": 0, "cache_hits": 0,
           "replaced": 0}
    for bi, block in enumerate(blocks):
        key = tuple(block)
        translated = []
        replaced = 0
        for name in block:
            kind = X86_LIKE_INSTRS[name][0]
            if kind in ("privileged", "sensitive"):
                translated.append(name + "*")   # * = replaced by a call
                replaced += 1
            else:
                translated.append(name)
        if key in cache:
            out["cache_hits"] += 1
            first = 0                       # nothing to scan or patch
            second = len(block)             # run translated block: each instr 1
            # replaced instructions cost call_cost at run time
            second += replaced * (call_cost - 1)
        else:
            cache[key] = translated
            first = len(block) * scan_cost + len(block) + replaced * (call_cost - 1)
            second = len(block) + replaced * (call_cost - 1)
        out["blocks"].append({"n": len(block), "replaced": replaced,
                              "translated": translated})
        out["first_pass"] += first
        out["second_pass"] += second
        out["replaced"] += replaced
    out["speedup_second"] = None
    return out


# ── VT-x / AMD-V: VMX root and non-root ──────────────────────────────────────
# With hardware support the CPU has two modes: VMX root (hypervisor, full
# privilege) and VMX non-root (guest, de-privileged).  In non-root, EVERY
# sensitive instruction (privileged or not) causes a VM EXIT; the hypervisor
# handles it and does VM ENTRY back.  A VMCS stores the guest state.

def vmx_run(instrs, exit_cost=40, entry_cost=20):
    """Run a guest under VT-x.  Every sensitive instruction in non-root causes
    one VM exit (cost exit_cost) and the hypervisor's resume causes one VM
    entry (cost entry_cost).  Innocuous instructions run at native speed."""
    counts = {"n": len(instrs), "exits": 0, "time": 0}
    for name in instrs:
        kind = X86_LIKE_INSTRS[name][0]
        if kind in ("privileged", "sensitive"):
            counts["exits"] += 1
            counts["time"] += 1 + exit_cost + entry_cost
        else:
            counts["time"] += 1
    counts["slowdown"] = counts["time"] / counts["n"]
    return counts


# ── Memory virtualisation: shadow page tables vs nested (EPT/NPT) ────────────
PAGE_BITS = 12                      # 4 KiB pages
PAGE = 1 << PAGE_BITS
PTE_BYTES = 8


def gva_of(page, off):
    return page * PAGE + off


class ShadowPageTables:
    """The hypervisor keeps a shadow page table mapping GVA -> HPA directly.

    The guest believes its own page table maps GVA -> GPA; the host maps
    GPA -> HPA.  The shadow is the composition.  The guest's page-table pages
    are write-protected: every guest write to its PT traps so the shadow can
    be updated (this is the maintenance cost).
    """

    def __init__(self, guest_pt, host_pt):
        # guest_pt: gva_page -> gpa_page ; host_pt: gpa_page -> hpa_frame
        self.guest_pt = dict(guest_pt)
        self.host_pt = dict(host_pt)
        self.shadow = {g: host_pt[p] for g, p in guest_pt.items()}
        self.updates = 0                # shadow updates caused by guest PT writes
        self.traps = 0                  # write-protect traps on guest PT pages

    def translate(self, gva_page):
        """One GVA translation with the shadow PT: 1 shadow read + 1 data."""
        if gva_page not in self.shadow:
            raise KeyError(f"GVA page {gva_page} not mapped in shadow")
        return self.shadow[gva_page]    # HPA frame

    def walk_accesses(self):
        """Memory accesses per cold translation: shadow PTE + data = 2."""
        return 2

    def guest_sets_pte(self, gva_page, gpa_page):
        """The guest OS writes its page table (e.g. demand paging).  The page
        is write-protected: one trap, then the hypervisor updates the shadow."""
        self.traps += 1
        self.guest_pt[gva_page] = gpa_page
        self.shadow[gva_page] = self.host_pt[gpa_page]
        self.updates += 1


def ept_walk_accesses(guest_levels, ept_levels):
    """Cold-walk memory accesses with nested page tables.

    Every guest-level PTE read is itself a guest-PHYSICAL access, which the
    hardware translates through the EPT (ept_levels reads + 1 read).  The
    data access also pays an EPT walk.  Total = (guest_levels + 1) * (ept_levels + 1).
    """
    return (guest_levels + 1) * (ept_levels + 1)


def shadow_walk_accesses(guest_levels):
    """Cold-walk accesses with a shadow page table of the same depth: the
    shadow is one ordinary host page table, so the walk costs guest_levels
    reads + 1 data access (same as native paging)."""
    return guest_levels + 1


class NestedPageWalk:
    """A concrete two-dimensional walk for single-level guest PT + EPT.

    gva -> [guest PT read at gpa1] -> gpa_of_page -> [EPT read at hpa] -> hpa
    Records every memory access so scenes can replay them.
    """

    def __init__(self, guest_pt, ept, gpt_gpa_page, ept_hpa_frame):
        # guest_pt: gva_page -> gpa_page ; ept: gpa_page -> hpa_frame
        self.guest_pt = dict(guest_pt)
        self.ept = dict(ept)
        self.gpt_hpa = ept[gpt_gpa_page]     # where the guest PT lives in HPA
        self.ept_hpa = ept_hpa_frame          # where the EPT itself lives
        self.accesses = []

    def walk(self, gva_page):
        self.accesses = []
        a = []
        # 1) read the EPT entry that maps the guest-PT page (gpa -> hpa)
        a.append(("EPT read", f"EPT[{self.gpt_hpa and ''}gpt_page] -> hpa {self.gpt_hpa}"))
        # 2) read the guest PTE (a guest-physical access, now at an HPA)
        gpa = self.guest_pt[gva_page]
        a.append(("guest PTE read", f"gPA page {gpa} -> hpa {self.gpt_hpa} (via EPT)"))
        # 3) read the EPT entry that maps the data page
        hpa = self.ept[gpa]
        a.append(("EPT read", f"EPT[data gPA page {gpa}] -> hpa {hpa}"))
        # 4) the data access itself
        a.append(("data", f"HPA frame {hpa} + offset"))
        self.accesses = a
        return hpa, a


# ── Paravirtualisation ───────────────────────────────────────────────────────
# The guest OS is modified to issue explicit hypercalls instead of sensitive
# instructions (Xen's original design).  A hypercall is a deliberate trap, so
# it is always handled correctly, and it can be cheaper than a generic trap.

def run_paravirtual(instrs, hypercall_cost=6):
    counts = {"n": len(instrs), "hypercalls": 0, "time": 0}
    for name in instrs:
        kind = X86_LIKE_INSTRS[name][0]
        if kind in ("privileged", "sensitive"):
            counts["hypercalls"] += 1
            counts["time"] += 1 + hypercall_cost
        else:
            counts["time"] += 1
    counts["slowdown"] = counts["time"] / counts["n"]
    return counts


# ── Containers: namespaces and cgroups ───────────────────────────────────────
# Linux namespaces (man 7 namespaces): each namespace gives a process group
# its own view of one system resource.

NAMESPACES = [
    ("cgroup", "cgroup namespace", "which cgroup tree the process sees"),
    ("ipc",    "IPC namespace",     "System V IPC objects, POSIX message queues"),
    ("mount",  "mount namespace",   "the mount points and the root filesystem view"),
    ("net",    "network namespace", "interfaces, addresses, routes, firewall rules"),
    ("pid",    "PID namespace",     "the process IDs the process can see"),
    ("time",   "time namespace",    "boot and monotonic clock offsets"),
    ("user",   "user namespace",    "UID/GID mappings and capabilities"),
    ("uts",    "UTS namespace",     "hostname and NIS domain name"),
]


class Container:
    """A container = a process group with its own set of namespaces plus a
    cgroup that limits its resource use."""

    def __init__(self, name, namespaces, pids, cgroup=None):
        self.name = name
        self.namespaces = set(namespaces)
        self.pids = list(pids)              # host PIDs of its processes
        self.cgroup = cgroup or {}

    def has_ns(self, ns):
        return ns in self.namespaces

    def ns_pid_of(self, host_pid):
        """The PID a host PID appears as inside this container's PID namespace
        (1-based in order of creation); None if the process is not inside."""
        if not self.has_ns("pid") or host_pid not in self.pids:
            return None
        return self.pids.index(host_pid) + 1

    def sees_pid(self, host_pid):
        """Can a process in this container see host_pid at all?  With its own
        PID namespace, only its own processes (and their descendants)."""
        return self.ns_pid_of(host_pid) is not None


def all_namespaces():
    return [ns for ns, _, _ in NAMESPACES]


# cgroup v2 CPU controller: cpu.max = "<quota> <period>" in microseconds.
def cfs_run(periods, quota_us, period_us, demand_us):
    """Simulate `periods` scheduling periods of length period_us.  In each
    period the container may run at most quota_us.  Returns per-period
    (ran, throttled) and totals."""
    if quota_us > period_us:
        raise ValueError("quota cannot exceed the period")
    rows = []
    for _ in range(periods):
        ran = min(demand_us, quota_us)
        rows.append((ran, demand_us - ran))
    total_ran = sum(r for r, _ in rows)
    total_demand = periods * demand_us
    return {"rows": rows, "ran": total_ran, "throttled": total_demand - total_ran,
            "fraction": total_ran / total_demand if total_demand else 0.0}


def memory_limit_event(usage_bytes, limit_bytes):
    """With memory.max set, exceeding the limit kills the container (OOM)."""
    return usage_bytes > limit_bytes


# ── VM vs container: the arithmetic the comparison scenes show ───────────────

def vm_density(host_ram_gb, vm_ram_gb, hv_overhead_gb, hv_base_gb):
    """How many VMs fit: host RAM minus the hypervisor's own footprint, each
    VM costing its guest RAM plus per-VM hypervisor overhead."""
    avail = host_ram_gb - hv_base_gb
    per_vm = vm_ram_gb + hv_overhead_gb
    return int(avail // per_vm)


def container_density(host_ram_gb, container_ram_gb, base_gb):
    """Containers share the one host kernel; each costs only its own memory."""
    avail = host_ram_gb - base_gb
    return int(avail // container_ram_gb)


# A small comparison table used by the lesson and the compare scene.
# Numbers are illustrative ranges the textbooks quote, kept as data.
# (Cells are kept short so the scene's table cells stay readable on a phone.)
VM_VS_CONTAINER = [
    # aspect, VM, container
    ("isolation", "own kernel", "shared kernel"),
    ("startup", "boots an OS: ~45 s", "fork+exec: <1 s"),
    ("memory", "GBs per VM", "MBs per container"),
    ("density", "tens per host", "hundreds per host"),
    ("overhead", "full OS + VMM", "ns bookkeeping"),
    ("image", "whole OS (GBs)", "apps + libs (MBs)"),
    ("attack surf", "one kernel/VM", "host kernel shared"),
]


# ── Viz helper (same contract as the other OS libs) ─────────────────────────

def save_viz(name, spec):
    """Write a generated scene. Without --write, only check that the file on
    disk is current."""
    path = VIZ / f"{name}.json"
    text = tidy(json.dumps(spec, indent=1, ensure_ascii=False)) + "\n"
    if path.exists() and path.read_text() == text:
        return path
    assert "--write" in sys.argv, f"{path.name} is stale or missing: re-run this generator with --write"
    VIZ.mkdir(parents=True, exist_ok=True)
    path.write_text(text)
    return path


def fmt(x):
    """Format a number the way the lesson prints it."""
    f = float(x)
    if f == int(f):
        return str(int(f))
    return f"{f:.4g}"


if __name__ == "__main__":
    # Popek-Goldberg: the classic x86-32 set is NOT virtualizable as-is.
    classic = ["ADD", "MOV", "LGDT", "HLT", "POPF", "PUSHF", "SGDT", "SIDT"]
    assert not is_virtualizable(classic)
    assert is_virtualizable(["ADD", "MOV", "LGDT", "HLT", "CLI", "IN"])
    # Trap-and-emulate on the unvirtualizable set: traps + silent wrongs.
    r = run_trap_emulate(["ADD", "LGDT", "POPF", "MOV", "HLT", "SGDT"], trap_cost=10)
    assert r["traps"] == 2 and r["silent_wrong"] == 2 and r["n"] == 6
    assert r["time"] == 6 + 2 * 10 and abs(r["slowdown"] - 26 / 6) < 1e-12
    assert abs(trap_overhead_fraction(0.05, 10) - 1.5) < 1e-12
    # Binary translation: first pass scans, second pass hits the cache.
    blocks = [["ADD", "POPF", "MOV"], ["ADD", "POPF", "MOV"], ["LGDT", "ADD"]]
    bt = binary_translate(blocks, scan_cost=1, call_cost=8)
    assert bt["cache_hits"] == 1 and bt["replaced"] == 3
    # first pass: block1 scans (3+3+7=13), block2 hits the cache (0), block3 scans (11)
    assert bt["first_pass"] == 13 + 0 + 11
    # second pass: every block runs from the cache: 10 + 10 + 9
    assert bt["second_pass"] == 10 + 10 + 9
    # VT-x: every sensitive instruction exits, none silently wrong.
    v = vmx_run(["ADD", "LGDT", "POPF", "MOV", "HLT", "SGDT"], exit_cost=40, entry_cost=20)
    assert v["exits"] == 4 and v["time"] == 6 + 4 * 60
    # Paravirtualisation: same count as traps, cheaper each.
    p = run_paravirtual(["ADD", "LGDT", "POPF", "HLT"], hypercall_cost=6)
    assert p["hypercalls"] == 3 and p["time"] == 4 + 3 * 6
    # Shadow page tables.
    guest_pt = {0: 10, 1: 11, 2: 12}
    host_pt = {10: 100, 11: 101, 12: 102, 13: 103}
    spt = ShadowPageTables(guest_pt, host_pt)
    assert spt.translate(2) == 102 and spt.walk_accesses() == 2
    spt.guest_sets_pte(3, 13)
    assert spt.traps == 1 and spt.updates == 1 and spt.translate(3) == 103
    # Nested page tables: access-count formula.
    assert ept_walk_accesses(1, 1) == 4
    assert ept_walk_accesses(2, 2) == 9
    assert ept_walk_accesses(2, 1) == 6
    assert shadow_walk_accesses(1) == 2 and shadow_walk_accesses(2) == 3
    # Concrete EPT walk records 4 accesses.
    ept = {5: 500, 10: 1000, 11: 1001, 12: 1002}   # gpt page 5 -> hpa 500
    npw = NestedPageWalk({0: 10, 1: 11, 2: 12}, ept, gpt_gpa_page=5, ept_hpa_frame=900)
    hpa, accs = npw.walk(2)
    assert hpa == 1002 and len(accs) == 4
    # Namespaces.
    c1 = Container("web", all_namespaces(), [100, 101])
    c2 = Container("db", all_namespaces(), [200])
    assert c1.ns_pid_of(100) == 1 and c1.ns_pid_of(101) == 2
    assert c1.ns_pid_of(200) is None and c1.sees_pid(1) is False
    assert c2.ns_pid_of(200) == 1
    assert len(all_namespaces()) == 8
    # cgroups.
    r = cfs_run(4, 50_000, 100_000, 80_000)
    assert r["ran"] == 200_000 and r["throttled"] == 120_000
    assert abs(r["fraction"] - 50_000 / 80_000) < 1e-12
    r2 = cfs_run(3, 100_000, 100_000, 30_000)
    assert r2["throttled"] == 0 and abs(r2["fraction"] - 1.0) < 1e-12
    assert memory_limit_event(5 * 2**30, 4 * 2**30) is True
    assert memory_limit_event(3 * 2**30, 4 * 2**30) is False
    # Density.
    assert vm_density(64, 4, 0.15, 0.5) == 15          # 63.5 / 4.15 = 15.3 -> 15
    assert container_density(64, 0.1, 0.5) == 634     # 63.5 / 0.1, floor
    assert hypervisor_kind("VMware ESXi") == 1 and hypervisor_kind("VirtualBox") == 2
    assert hypervisor_kind("KVM") == 1 and hypervisor_kind("QEMU") == 2
    print("oslib_c6_04: ok")
