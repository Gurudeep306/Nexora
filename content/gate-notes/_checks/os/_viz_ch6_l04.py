"""Scenes for OS Chapter 6, Lesson 4 (virtual machines and containers),
generated from oslib_c6_04.

    python3 content/gate-notes/_checks/os/_viz_ch6_l04.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch6_l04.py           # check current
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from oslib_c6_04 import (HYPERVISOR_TYPES, X86_LIKE_INSTRS, NAMESPACES,  # noqa: E402
                        VM_VS_CONTAINER, all_namespaces, binary_translate,
                        cfs_run, container_density, ept_walk_accesses,
                        hypervisor_kind, is_virtualizable, memory_limit_event,
                        run_paravirtual, run_trap_emulate, shadow_walk_accesses,
                        trap_overhead_fraction, vm_density, vmx_run,
                        Container, NestedPageWalk, ShadowPageTables,
                        save_viz, fmt)
from _vizkit import responsive, num, bars  # noqa: E402


# ── small element constructors ───────────────────────────────────────────────
def T(id, x, y, text, size=13, anchor="start", mono=False, weight="normal", tone=None):
    e = {"id": id, "type": "text", "x": x, "y": y, "text": text, "size": size,
         "anchor": anchor, "mono": mono, "weight": weight}
    if tone:
        e["tone"] = tone
    return e


def B(id, x, y, w, h, label, tone="ink", fill="none", mono=False, size=13):
    return {"id": id, "type": "box", "x": x, "y": y, "w": w, "h": h, "label": label,
            "tone": tone, "fill": fill, "mono": mono, "size": size}


def AR(id, frm, to, label=None, tone=None, dashed=False, curve=None):
    e = {"id": id, "type": "arrow", "from": frm, "to": to}
    if label:
        e["label"] = label
    if tone:
        e["tone"] = tone
    if dashed:
        e["dashed"] = True
    if curve is not None:
        e["curve"] = curve
    return e


def TB(id, x, y, cellW, cellH, rows, highlight=None):
    e = {"id": id, "type": "table", "x": x, "y": y, "cellW": num(cellW), "cellH": cellH,
         "rows": [list(r) for r in rows], "header": True, "mono": True}
    if highlight:
        e["highlight"] = highlight
    return e


def CH(id, x, y, w, h, barlist, maxv, unit="", label=None):
    e = {"id": id, "type": "chart", "x": x, "y": y, "w": w, "h": h,
         "bars": barlist, "max": maxv, "unit": unit}
    if label:
        e["label"] = label
    return e


def Q(id, x, y, cell, items, cap=None, label=None):
    e = {"id": id, "type": "queue", "x": x, "y": y, "cell": cell, "items": list(items)}
    if cap:
        e["cap"] = cap
    if label:
        e["label"] = label
    return e


def CD(id, x, y, w, lineH, lines, current=None, marks=None):
    e = {"id": id, "type": "code", "x": x, "y": y, "w": w, "lineH": lineH,
         "lines": list(lines), "numbers": True}
    if current is not None:
        e["current"] = current
    if marks:
        e["marks"] = marks
    return e


def GT(id, x, y, w, h, t0, t1, barlist, cursor=None, label=None):
    e = {"id": id, "type": "gantt", "x": x, "y": y, "w": w, "h": h,
         "t0": t0, "t1": t1, "bars": barlist}
    if cursor is not None:
        e["cursor"] = cursor
    if label:
        e["label"] = label
    return e


def NT(id, text, tone=None, bold=False):
    s = {"text": text}
    if tone:
        s["tone"] = tone
    if bold:
        s["weight"] = "bold"
    return [{"id": id, "set": s}]


# ── shared worked program used by several scenes ─────────────────────────────
PROG = ["ADD", "LGDT", "MOV", "POPF", "ADD", "HLT", "SGDT", "MOV", "PUSHF", "ADD"]
TE = run_trap_emulate(PROG, os_ring=1, trap_cost=10)
VMX = vmx_run(PROG, exit_cost=40, entry_cost=20)
PV = run_paravirtual(PROG, hypercall_cost=6)
BLOCKS = [["ADD", "LGDT", "MOV", "POPF"], ["ADD", "HLT", "SGDT"], ["MOV", "PUSHF", "ADD"]]
BT = binary_translate(BLOCKS, scan_cost=1, call_cost=8)


# ── 1. Hypervisor types ──────────────────────────────────────────────────────
def hv_types():
    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        if wide:
            cw, gap = 186, 12
            xs = [m, m + cw + gap, m + 2 * (cw + gap)]
            tops = [100, 100, 100]
        else:
            # Phone: one full stack per type, one under the other.
            cw = 320
            xs = [m, m, m]
            tops = [82, 228, 374]
        h = 360 if wide else 534
        runs = ["in the firmware", "on bare silicon", "on a host OS"]
        exs = ["IBM LPARs, SPARC LDoms", "ESXi, Xen, Hyper-V, KVM", "VirtualBox, QEMU"]
        els = []
        cols = ["info", "accent", "subject"]
        for i, (t, x, top) in enumerate(zip(HYPERVISOR_TYPES, xs, tops)):
            bh = 26 if wide else 22
            step = 34 if wide else 26
            els += [
                T(f"h{i}", x, top - 22 if wide else top - 8, f"Type {t['type']}", 12 if wide else 11, weight="bold", tone=cols[i]),
                B(f"a{i}", x, top, cw, bh, "VM 1  VM 2  VM 3", "ink", "none", False, 11),
                B(f"b{i}", x, top + step, cw, bh, runs[i], cols[i], "none", False, 11),
                B(f"c{i}", x, top + 2 * step, cw, bh, "host OS" if t["type"] == 2 else "no host OS", "muted", "none", False, 11),
                B(f"d{i}", x, top + 3 * step, cw, bh, "bare silicon", "muted", "none", False, 11),
                T(f"ex{i}", x, top + 140 if wide else top + 118, exs[i], 11, tone="muted"),
            ]
        els.append(T("note", W / 2, h - 14, "", 13 if wide else 11, anchor="middle"))
        steps = [
            {"caption": "A hypervisor (virtual machine monitor, VMM) creates and runs virtual machines. The three classic arrangements differ in what sits underneath.",
             "patches": NT("note", "Three placements: firmware, bare metal, hosted", tone="accent", bold=True)},
            {"caption": "Type 0 runs in the firmware, directly on the hardware, below any OS: the silicon itself is partitioned (mainframe logical partitions).",
             "patches": [{"id": "b0", "set": {"fill": "info"}}] + NT("note", "Type 0: firmware-level partitions", tone="info")},
            {"caption": "Type 1 (bare-metal) runs directly on the silicon with no host OS: VMware ESXi, Xen, Hyper-V; KVM is the same idea inside the Linux kernel. Data centres use these.",
             "patches": [{"id": "b1", "set": {"fill": "accent"}}] + NT("note", "Type 1: bare-metal (ESXi, Xen, KVM)", tone="accent")},
            {"caption": "Type 2 (hosted) is an ordinary application on a host OS: VirtualBox, VMware Workstation, user-mode QEMU. Handy on a laptop; inherits the host OS's attack surface.",
             "patches": [{"id": "b2", "set": {"fill": "subject"}}, {"id": "c2", "set": {"tone": "subject", "fill": "subject"}}] + NT("note", "Type 2: hosted on Windows/Linux")},
            {"caption": "Every type presents each VM with an interface identical to real hardware, so an unmodified guest OS runs inside. The differences are performance, isolation, convenience — not the guest's view.",
             "patches": [{"id": "a0", "set": {"tone": "success"}}, {"id": "a1", "set": {"tone": "success"}}, {"id": "a2", "set": {"tone": "success"}}] + NT("note", "All three: same hardware interface", tone="success", bold=True)},
            {"caption": "One host, many VMs: server consolidation. Ten mostly-idle physical machines become ten VMs on one busy machine; the hypervisor multiplexes the real CPU, RAM and I/O.",
             "patches": NT("note", "10 idle boxes -> 10 VMs on 1 host", tone="accent")},
            {"caption": "Isolation: each VM has its own kernel, so a crash or compromise stays inside it. Type 1 is strongest — no host OS to attack; type 2 inherits the host's bugs.",
             "patches": NT("note", "Own kernel per VM = isolation", tone="info")},
            {"caption": "KVM blurs the line: a Linux kernel module (type-1 core) with QEMU providing user-space device models. What matters is what runs directly on the silicon.",
             "patches": NT("note", "KVM: type-1 core + QEMU devices", tone="subject", bold=True)},
        ]
        return {"title": "Hypervisor types 0, 1 and 2",
                "height": h,
                "intro": "Three stacks: type 0 hypervisor in firmware on bare silicon, type 1 bare-metal hypervisor on bare silicon, type 2 hosted hypervisor on a host OS. Each runs several VMs.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 2. The layers of one VM ──────────────────────────────────────────────────
def layers():
    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        bw = 200 if wide else 165
        if wide:
            gx, hx = m, m + bw + 120
        else:
            gx, hx = m, m + bw + 15
        h = 330 if wide else 430
        els = [
            T("gh", gx, 56, "GUEST (the VM)", 12 if wide else 11, weight="bold", tone="accent"),
            B("app", gx, 66, bw, 30, "guest applications", "ink", "none", False, 11),
            # Rows far enough apart for each arrow's word; the real I/O goes down
            # through the host OS (type 2) to the hardware.
            B("gos", gx, 132, bw, 30, "guest OS, ring 1", "accent", "none", False, 11),
            T("hh", hx, 56, "HOST", 12 if wide else 11, weight="bold", tone="info"),
            B("vmm", hx, 66, bw, 30, "hypervisor / VMM", "info", "none", False, 11),
            B("hos", hx, 132, bw, 30, "host OS (type 2)", "muted", "none", False, 11),
            B("hw", (W - bw) / 2, 206, bw, 30, "physical hardware", "muted", "none", False, 11),
            AR("a1", "app", "gos", "syscall", None, False),
            AR("a2", "gos", "vmm", "TRAP", "danger", True, -0.3),
            AR("a3", "hos", "hw", "real I/O", None, False),
            AR("a4", "vmm", "gos", "resume", "success", True, 0.3),
            T("note", W / 2, h - 56, "", 13 if wide else 11, anchor="middle"),
            T("lbl", W / 2, h - 26, "the hypervisor mediates every sensitive operation", 11, anchor="middle", tone="muted"),
        ]
        steps = [
            {"caption": "One virtual machine is a stack: guest apps on a full guest OS that believes it owns the machine. Below it sits the hypervisor on the host.",
             "patches": [{"id": "app", "set": {"fill": "accent"}}, {"id": "gos", "set": {"fill": "accent"}}] + NT("note", "Inside the VM: apps + a whole OS", tone="accent")},
            {"caption": "The guest OS is de-privileged: it runs in ring 1, not ring 0. Ordinary instructions run at full speed; nothing changes for them.",
             "patches": [{"id": "gos", "set": {"label": "guest OS, ring 1"}}] + NT("note", "Guest OS is NOT in ring 0")},
            {"caption": "A guest system call is handled inside the guest (app -> guest OS) with no hypervisor involvement — zero overhead.",
             "patches": [{"id": "a1", "set": {"tone": "success", "dashed": False}}] + NT("note", "Guest syscalls stay inside", tone="success")},
            {"caption": "But a privileged instruction (LGDT, HLT, I/O) at ring 1 cannot be allowed: the CPU traps to the hypervisor (red arrow).",
             "patches": [{"id": "a2", "set": {"tone": "danger", "dashed": False}}, {"id": "vmm", "set": {"fill": "warning"}}] + NT("note", "Privileged instr -> TRAP", tone="warning")},
            {"caption": "The hypervisor emulates the instruction on the VIRTUAL hardware, then resumes the guest (green arrow).",
             "patches": [{"id": "a3", "set": {"tone": "info"}}, {"id": "a4", "set": {"tone": "success", "dashed": False}}] + NT("note", "Emulate on virtual hw, resume")},
            {"caption": "This is trap-and-emulate: native speed when safe, hypervisor when not. The guest OS never knows the difference.",
             "patches": NT("note", "Trap-and-emulate in one line", tone="success", bold=True)},
            {"caption": "The CPU rings make it enforceable: hypervisor ring 0, guest OS ring 1, guest apps ring 3. Hardware stops the guest, not software.",
             "patches": NT("note", "Rings: VMM 0, guest OS 1, apps 3", tone="info")},
            {"caption": "On a trap the hypervisor saves guest registers/PC into the VMCS, works, reloads and resumes — the guest sees only a slower instruction.",
             "patches": NT("note", "VMCS holds the guest state", tone="info")},
            {"caption": "So one physical machine hosts many full OSes: consolidation, isolation, snapshots, live migration, several OSes on one laptop.",
             "patches": NT("note", "Many OSes per physical machine", tone="success", bold=True)},
        ]
        return {"title": "Inside one virtual machine: the layers",
                "height": h,
                "intro": "A VM stack: guest apps, a full guest OS running de-privileged, the hypervisor, and the physical hardware. Watch one privileged instruction trap down and back.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 3. Trap-and-emulate on an unvirtualizable ISA ────────────────────────────
def trap_emulate():
    res = TE
    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        code_lines = []
        for i, n in enumerate(PROG):
            tag = "PRIV" if X86_LIKE_INSTRS[n][0] == "privileged" else (
                  "SENS-NP" if X86_LIKE_INSTRS[n][0] == "sensitive" else "")
            code_lines.append(n + (f" ;{tag}" if tag else ""))  # the code box numbers its lines
        # Wide: the results table beside the code, so the figure stays short enough to show full size.
        h = 380 if wide else 610
        ncols = 4
        tx = 270 if wide else m
        cw = (W - m - tx) / ncols if wide else (W - 2 * m) / ncols
        els = [
            T("h", m, 40, "guest program; guest OS at ring 1", 12 if wide else 11, weight="bold"),
            CD("code", m, 56, 230 if wide else 240, 20, code_lines),
            B("hv", (m if wide else W - 100), (282 if wide else 56), (230 if wide else 70), (52 if wide else 110), "HYPER-\nVISOR", "muted", "none", False, 11),
            TB("tb", tx, 56 if wide else 320, cw, 22, [["#", "instr", "event", "cyc"]]),
            T("note", W / 2, h - 14, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [{"caption": f"The guest runs {res['n']} instructions. Innocuous ones (ADD, MOV) run natively; privileged (LGDT, HLT) trap; sensitive non-privileged (POPF, SGDT, PUSHF) fail silently.",
                  "patches": NT("note", "Watch each line's fate in the table", tone="accent")}]
        tbl = [["#", "instr", "event", "cyc"]]
        for i, n in enumerate(PROG):
            kind = X86_LIKE_INSTRS[n][0]
            if kind == "privileged":
                row = [str(i + 1), n, "TRAP", "11"]
                tone = "warning"
            elif kind == "sensitive":
                row = [str(i + 1), n, "WRONG", "1"]
                tone = "danger"
            else:
                row = [str(i + 1), n, "ok", "1"]
                tone = "success"
            tbl.append(row)
            steps.append({"caption": f"Line {i+1}: {n} — " + (
                "PRIVILEGED at ring 1: the CPU traps to the hypervisor (11 cycles); the hypervisor emulates it on the virtual machine."
                if kind == "privileged" else
                "SENSITIVE but not privileged: NO trap fires — it quietly reads the real machine's state. A correctness bug, not a slowdown."
                if kind == "sensitive" else
                "innocuous: runs natively, 1 cycle, same result as on real hardware."),
                "patches": [{"id": "code", "set": {"current": i}},
                            {"id": "tb", "set": {"rows": [list(r) for r in tbl], "highlight": [[i + 1, 2]]}},
                            {"id": "hv", "set": {"tone": tone, "fill": tone if kind != "innocuous" else "none"}}] +
                           NT("note", f"{n}: " + ("TRAP" if kind == "privileged" else "WRONG" if kind == "sensitive" else "ok"),
                              tone=tone if kind != "innocuous" else "success")})
        steps.append({"caption": f"Result: {res['traps']} traps (LGDT, HLT) at 10 extra cycles each, {res['silent_wrong']} silently wrong (POPF, SGDT, PUSHF). Time {res['time']} of {res['n']} cycles = {fmt(res['slowdown'])}x slow — and wrong results.",
                      "patches": NT("note", f"{res['traps']} traps, {res['silent_wrong']} wrong, {res['time']} cyc", tone="danger", bold=True)})
        return {"title": "Trap-and-emulate: what traps and what silently breaks",
                "height": h,
                "intro": f"A {len(PROG)}-instruction guest with the guest OS at ring 1. Privileged instructions trap to the hypervisor; sensitive non-privileged ones (POPF, SGDT, PUSHF) fail silently.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 4. Popek-Goldberg classification ─────────────────────────────────────────
def popek_goldberg():
    SHORT = {
        "ADD": "same in any ring", "MOV": "same in any ring",
        "LGDT": "traps at ring>0", "HLT": "traps at ring>0",
        "CLI": "traps at ring>0", "IN": "traps at ring>0",
        "POPF": "no trap; wrong IF", "PUSHF": "no trap; wrong st",
        "SGDT": "no trap; GDT leak", "SIDT": "no trap; IDT leak",
        "SLDT": "no trap; LDT leak", "SMSW": "no trap; CR0 bits",
    }
    order = ["ADD", "MOV", "LGDT", "HLT", "CLI", "IN", "POPF", "PUSHF", "SGDT", "SIDT", "SLDT", "SMSW"]
    rows = [["instr", "class", "ring>0"]] + [[n, X86_LIKE_INSTRS[n][0], SHORT[n]] for n in order]
    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        cw = (W - 2 * m) / 3
        tbl_h = len(rows) * (24 if wide else 22)
        h = 430 if wide else 540
        els = [
            T("h", m, 40, "Classify: innocuous / privileged / sensitive", 12 if wide else 11, weight="bold"),
            TB("tb", m, 58, cw, 24 if wide else 22, [rows[0]]),
            T("th", m, 58 + tbl_h + 26, "", 13 if wide else 11, weight="bold"),
            T("note", W / 2, h - 14, "", 13 if wide else 11, anchor="middle"),
        ]
        hl = [[i + 1, 1] for i in range(len(order)) if X86_LIKE_INSTRS[order[i]][0] != "innocuous"]
        steps = [{"caption": "Popek and Goldberg (1974) defined the classes. INNOCUOUS instructions give the same result in any ring. PRIVILEGED ones trap when CPL > 0. SENSITIVE ones depend on privilege or hidden state — the danger.",
                  "patches": [{"id": "tb", "set": {"rows": rows, "highlight": hl}}] + NT("note", "Two classes are dangerous")}]
        for i, n in enumerate(order):
            kind = X86_LIKE_INSTRS[n][0]
            tone = {"innocuous": "success", "privileged": "warning", "sensitive": "danger"}[kind]
            steps.append({"caption": f"{n}: {X86_LIKE_INSTRS[n][1]}. Class {kind.upper()}" + (
                " — traps at ring>0, so the hypervisor sees it. Safe for trap-and-emulate." if kind == "privileged" else
                " — executes at ring>0 with NO trap but reads real machine state. BREAKS trap-and-emulate." if kind == "sensitive" else
                " — identical in every ring; needs no hypervisor attention."),
                "patches": [{"id": "tb", "set": {"rows": rows, "highlight": [[i + 1, 1], [i + 1, 2]]}},
                            {"id": "th", "set": {"text": ("PG: virtualizable <=> sensitive => privileged"
                                                         if kind == "sensitive" else ""), "tone": "danger" if kind == "sensitive" else "ink"}}] +
                           NT("note", f"{n}: {kind}", tone=tone)})
        steps.append({"caption": "Theorem (Popek-Goldberg): trap-and-emulate runs an unmodified guest iff every sensitive instruction is privileged. 32-bit x86 had 17 sensitive non-privileged instructions — NOT virtualizable as shipped.",
                     "patches": [{"id": "th", "set": {"text": "THEOREM: sensitive => privileged", "tone": "accent"}}] + NT("note", "x86-32: 17 bad instrs", tone="danger", bold=True)})
        steps.append({"caption": "The fix is hardware: VT-x/AMD-V make those instructions VM-exit in non-root, so they become privileged in effect and plain trap-and-emulate works (next scenes).",
                     "patches": NT("note", "VT-x closes the gap", tone="success", bold=True)})
        return {"title": "Popek-Goldberg: sensitive must imply privileged",
                "height": h,
                "intro": "Twelve sample instructions classified as innocuous, privileged or sensitive. The theorem: an ISA is virtualizable by trap-and-emulate iff every sensitive instruction is privileged.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 5. Binary translation ────────────────────────────────────────────────────
def bin_trans():
    r = BT
    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        all_lines = []
        for bi, b in enumerate(BLOCKS):
            all_lines.append(f"-- block {bi+1} --")
            for n in b:
                all_lines.append(f"  {n}")
        h = 430 if wide else 510
        cw = W - 2 * m
        els = [
            T("h", m, 40, "binary translation: patch sensitive instrs", 12 if wide else 11, weight="bold"),
            CD("code", m, 56, 250 if wide else 240, 19, all_lines),
            B("cache", (320 if wide else m), 56, (cw - 300 if wide else cw), 56, "translated-block cache: EMPTY", "muted", "none", False, 11),
            CH("ch", (320 if wide else m), 150 if wide else 140, (cw - 300 if wide else cw), 120,
               [{"label": "1st pass", "value": r["first_pass"], "tone": "warning"},
                {"label": "later", "value": r["second_pass"], "tone": "success"}],
               max(r["first_pass"], r["second_pass"]), " cyc", "3 blocks, 2 passes"),
            T("note", W / 2, h - 14, "", 13 if wide else 11, anchor="middle"),
        ]
        line_of = {}
        li = 0
        for bi, b in enumerate(BLOCKS):
            li += 1
            for n in b:
                line_of[(bi, n)] = li
                li += 1
        steps = [{"caption": "Binary translation (VMware's x86 trick): scan each basic block BEFORE running it, rewrite sensitive instructions as calls to the hypervisor, cache the patched block.",
                  "patches": NT("note", "Scan, patch, cache, then run fast", tone="accent")}]
        for bi, b in enumerate(BLOCKS):
            for n in b:
                kind = X86_LIKE_INSTRS[n][0]
                line = line_of[(bi, n)]
                if kind in ("privileged", "sensitive"):
                    steps.append({"caption": f"Block {bi+1}, {n}: {kind} — the scanner replaces it with {n}* (a hypervisor call, 8 cycles at run time instead of failing silently).",
                                  "patches": [{"id": "code", "set": {"current": line, "lines": all_lines[:line] + [all_lines[line].replace(n, n + "*")] + all_lines[line + 1:]}}] +
                                             NT("note", f"{n} -> {n}* (call)", tone="warning")})
                else:
                    steps.append({"caption": f"Block {bi+1}, {n}: innocuous — left untouched, runs natively.",
                                  "patches": [{"id": "code", "set": {"current": line}}] + NT("note", f"{n}: untouched", tone="success")})
        steps.append({"caption": f"After the first pass the translated blocks sit in the cache. {r['replaced']} instructions patched; re-running a block is a cache hit — no scanning again.",
                      "patches": [{"id": "cache", "set": {"label": f"cache: {len(BLOCKS)} blocks", "tone": "success", "fill": "success"}}] +
                                 NT("note", f"1st {r['first_pass']} cyc, later {r['second_pass']}", tone="success")})
        steps.append({"caption": "Why it beats raw trap-and-emulate: patched instructions are correct AND the common path is native speed. The price is a one-time scan per new block.",
                      "patches": NT("note", "Correct + fast; scan once per block", tone="success", bold=True)})
        return {"title": "Binary translation of a basic block",
                "height": h,
                "intro": f"Three basic blocks ({sum(len(b) for b in BLOCKS)} instructions). The scanner rewrites sensitive instructions as calls (POPF*, LGDT*...) and caches the translated blocks.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 6. VT-x: VMX root / non-root ─────────────────────────────────────────────
def vtx():
    res = VMX
    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        code_lines = list(PROG)  # the code box numbers its lines
        h = 510 if wide else 620
        cw = (W - 2 * m) / 4
        els = [
            T("h", m, 40, "VT-x: VMX root vs non-root", 12 if wide else 11, weight="bold"),
            CD("code", m, 56, 200 if wide else 180, 20, code_lines),
            B("root", (250 if wide else 200), 56, (W - 270 if wide else W - 220), 40, "VMX ROOT: hypervisor", "info", "none", False, 11),
            B("nonroot", (250 if wide else 200), 160, (W - 270 if wide else W - 220), 40, "NON-ROOT: the guest", "accent", "none", False, 11),
            AR("a1", "nonroot", "root", "EXIT", "danger", False, 0.45),
            AR("a2", "root", "nonroot", "ENTRY", "success", False, -0.45),
            # Wide: the table sits under the two mode boxes, beside the code.
            TB("tb", 240 if wide else m, 222 if wide else 320, (W - m - 240) / 4 if wide else cw, 22, [["#", "instr", "event", "cyc"]]),
            T("note", W / 2, h - 14, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [{"caption": "VT-x (Intel) / AMD-V give the CPU two modes: VMX root (hypervisor, full privilege) and non-root (the whole guest). Guest state lives in a VMCS.",
                  "patches": [{"id": "root", "set": {"fill": "info"}}, {"id": "nonroot", "set": {"fill": "accent"}}] + NT("note", "root=hypervisor, non-root=guest", tone="accent")}]
        tbl = [["#", "instr", "event", "cyc"]]
        for i, n in enumerate(PROG):
            kind = X86_LIKE_INSTRS[n][0]
            if kind in ("privileged", "sensitive"):
                row = [str(i + 1), n, "EXIT", "61"]
                tone = "danger"
            else:
                row = [str(i + 1), n, "native", "1"]
                tone = "success"
            tbl.append(row)
            steps.append({"caption": f"Line {i+1} {n}: " + (
                "sensitive in non-root — VT-x VM-EXITS (red) to root, which emulates it, then VM-ENTRY (green) resumes: 61 cycles."
                if kind != "innocuous" else "innocuous: runs natively in non-root, 1 cycle."),
                "patches": [{"id": "code", "set": {"current": i}},
                            {"id": "tb", "set": {"rows": [list(r) for r in tbl], "highlight": [[i + 1, 2]]}},
                            {"id": "a1", "set": {"tone": tone if kind != "innocuous" else "muted"}},
                            {"id": "a2", "set": {"tone": tone if kind != "innocuous" else "muted"}}] +
                           NT("note", f"{n}: " + ("EXIT 61" if kind != "innocuous" else "native 1"), tone=tone)})
        steps.append({"caption": f"ALL {res['exits']} sensitive instructions exit — including POPF/SGDT/PUSHF, which failed SILENTLY on plain x86. Total {res['time']} cycles vs {TE['time']} naive (which was also wrong).",
                      "patches": NT("note", f"{res['exits']} exits, 0 wrong, {res['time']} cyc", tone="success", bold=True)})
        return {"title": "VT-x: VM exits instead of silent failures",
                "height": h,
                "intro": f"The same {len(PROG)}-instruction guest under VT-x. In non-root every sensitive instruction causes a VM exit to the hypervisor and a VM entry back — correct, nothing silent.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 7. Shadow page tables ────────────────────────────────────────────────────
def shadow_pt():
    guest_pt = {0: 10, 1: 11, 2: 12}
    host_pt = {10: 100, 11: 101, 12: 102, 13: 103}
    spt = ShadowPageTables(guest_pt, host_pt)
    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        gap = 16 if wide else 8
        cw = (W - 2 * m - 2 * gap) / 6      # per CELL: each table has 2 columns
        tw = 2 * cw                          # table width
        h = 440 if wide else 540
        g_rows = [["GVA", "GPA"]] + [[str(g), str(p)] for g, p in guest_pt.items()]
        h_rows = [["GPA", "HPA"]] + [[str(g), str(f)] for g, f in host_pt.items()]
        s_rows = [["GVA", "HPA"]] + [[str(g), str(f)] for g, f in spt.shadow.items()]
        ty = 84
        els = [
            T("h", m, 40, "Shadow page table: GVA -> HPA in one hop", 12 if wide else 11, weight="bold"),
            T("t0", m, 66, "guest PT", 11, tone="accent"),
            TB("gpt", m, ty, cw, 22, [g_rows[0]]),
            T("t1", m + tw + gap, 66, "host PT", 11, tone="info"),
            TB("hpt", m + tw + gap, ty, cw, 22, [h_rows[0]]),
            T("t2", m + 2 * (tw + gap), 66, "SHADOW", 11, tone="success", weight="bold"),
            TB("spt", m + 2 * (tw + gap), ty, cw, 22, [s_rows[0]]),
            AR("a1", "gpt", "hpt", None, "muted", True, 0.2),
            AR("a2", "hpt", "spt", None, "muted", True, 0.2),
            T("note", W / 2, h - 60, "", 13 if wide else 11, anchor="middle"),
            T("lbl", W / 2, h - 30, "GVA 2: shadow read + data = 2 accesses", 11, anchor="middle", tone="muted"),
        ]
        steps = [
            {"caption": "The guest keeps its own PT (GVA->GPA); the host maps GPA->HPA. The hypervisor maintains a SHADOW table, the composition GVA->HPA, so the MMU walks one ordinary table.",
             "patches": [{"id": "spt", "set": {"rows": s_rows, "highlight": [[3, 1]]}}] + NT("note", "shadow = guest PT x host PT")},
            {"caption": "Translating GVA page 2: read shadow[2] = HPA 102 (ONE access), then the data — 2 accesses, exactly like native paging. No EPT walk.",
             "patches": [{"id": "spt", "set": {"highlight": [[3, 0], [3, 1]], "rows": s_rows}}, {"id": "a1", "set": {"tone": "success", "dashed": False}}, {"id": "a2", "set": {"tone": "success", "dashed": False}}] + NT("note", "GVA 2 -> HPA 102 in 2 accesses", tone="success")},
            {"caption": "Same for GVA 0 (HPA 100) and GVA 1 (HPA 101): every guest page has its shadow entry — the shadow mirrors the guest's structure level by level.",
             "patches": [{"id": "spt", "set": {"highlight": [[1, 0], [1, 1], [2, 0], [2, 1]]}}] + NT("note", "One shadow read per page", tone="success")},
            {"caption": "With a TLB caching shadow entries, hot translations cost a single data access. A k-level guest table costs k+1 cold accesses — native cost. That is why shadows came first.",
             "patches": NT("note", "Shadow walk = k+1, native cost", tone="info")},
            {"caption": "The price: the guest's PT pages are WRITE-PROTECTED. When the guest OS demand-pages (writes its PT, GVA 3 -> GPA 13), the write traps.",
             "patches": [{"id": "gpt", "set": {"rows": g_rows + [["3", "13"]], "highlight": [[4, 0], [4, 1]]}}, {"id": "a1", "set": {"tone": "warning"}}] + NT("note", "Guest PT write -> TRAP", tone="warning")},
            {"caption": "The hypervisor handles the trap and updates the shadow: shadow[3] = host_pt[13] = HPA 103. Every guest PT write costs one trap plus the update.",
             "patches": [{"id": "spt", "set": {"rows": s_rows + [["3", "103"]], "highlight": [[4, 0], [4, 1]]}}, {"id": "a2", "set": {"tone": "success", "dashed": False}}] + NT("note", "shadow[3] = 103, in sync", tone="success")},
            {"caption": "A demand-paging guest faults often: 1000 faults = 1000 guest PTE writes = 1000 write-protect traps + shadow updates. The fast walk is paid for at PT-write time.",
             "patches": NT("note", "1000 faults = 1000 traps", tone="warning")},
            {"caption": "Summary: shadow tables give native-speed walks but trap on every guest PT write. Nested page tables (next) invert the trade: no traps, longer cold walks.",
             "patches": NT("note", "Shadow: fast walk, PT-write traps", tone="accent", bold=True)},
        ]
        return {"title": "Shadow page tables: one-hop translation, write-protect traps",
                "height": h,
                "intro": "Guest PT (GVA->GPA), host PT (GPA->HPA) and the shadow (GVA->HPA). A translation is one shadow read; a guest PT write traps and forces a shadow update.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 8. Nested page tables (EPT) walk ─────────────────────────────────────────
def ept_walk():
    guest_pt = {0: 10, 1: 11, 2: 12}
    ept = {5: 500, 10: 1000, 11: 1001, 12: 1002}
    npw = NestedPageWalk(guest_pt, ept, gpt_gpa_page=5, ept_hpa_frame=900)
    hpa, accs = npw.walk(2)
    n_ept = ept_walk_accesses(1, 1)
    n_sh = shadow_walk_accesses(1)
    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        h = 480 if wide else 560
        bw = 130 if wide else 72
        step = 150 if wide else 82
        cw = (W - 2 * m) / 3
        els = [
            T("h", m, 40, "Nested PTs (EPT): GVA->GPA->HPA", 12 if wide else 11, weight="bold"),
            B("gva", m, 62, bw, 32, "GVA 2", "accent", "none", True, 12),
            B("gpt", m + step, 62, bw, 32, "guest PT", "ink", "none", False, 11),
            B("ept", m + 2 * step, 62, bw, 32, "EPT", "info", "none", False, 11),
            B("hpa", m + (3 * step if wide else 3 * step), 112 if wide else 106, bw, 32, f"HPA {hpa}", "success", "none", True, 12),
            AR("s1", "gva", "gpt", None, None, False, 0.2),
            AR("s2", "gpt", "ept", None, None, False, 0.2),
            AR("s3", "ept", "hpa", None, None, False, 0.2),
            TB("tb", m, 230 if wide else 220, cw, 22, [["step", "access", "#"]]),
            CH("ch", m, 350 if wide else 340, W - 2 * m, 100,
               [{"label": "shadow", "value": n_sh, "tone": "success"},
                {"label": "EPT cold", "value": n_ept, "tone": "warning"}],
               n_ept, " acc", "cold-walk accesses"),
            T("note", W / 2, h - 14, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [
            {"caption": "With nested page tables (Intel EPT / AMD NPT) there is no shadow and no write-protect trap. The hardware walks TWO tables: guest PT (GVA->GPA) and EPT (GPA->HPA).",
             "patches": [{"id": "gpt", "set": {"fill": "accent"}}, {"id": "ept", "set": {"fill": "info"}}] + NT("note", "Two tables, no shadow to sync")},
            {"caption": "The guest believes its PT lives at guest-physical page 5 and maps GVA 2 -> GPA 12. The hardware combines both tables on every walk.",
             "patches": NT("note", "PT at GPA 5; GVA 2 -> GPA 12")},
            {"caption": "Steps 1-2: the MMU reads the guest PTE for GVA 2 — but the PT itself is at a GUEST-PHYSICAL address, so that read first goes through the EPT: EPT[5] -> HPA 500.",
             "patches": [{"id": "s1", "set": {"tone": "accent"}}, {"id": "s2", "set": {"tone": "accent"}},
                         {"id": "tb", "set": {"rows": [["step", "access", "#"], ["EPT for PT", "EPT[5]", "1"], ["PTE read", "via EPT", "2"]]}}] +
                        NT("note", "Reading the PTE costs an EPT walk")},
            {"caption": "Steps 3-4: the PTE gives GPA 12; the data access at that GPA again needs the EPT: EPT[12] -> HPA 1002, then the data read. Total 4 accesses for one cold translation.",
             "patches": [{"id": "s3", "set": {"tone": "accent"}}, {"id": "hpa", "set": {"fill": "success", "tone": "success"}},
                         {"id": "tb", "set": {"rows": [["step", "access", "#"], ["EPT for PT", "EPT[5]", "1"], ["PTE read", "via EPT", "2"], ["EPT for data", "EPT[12]", "3"], ["data", "HPA 1002", "4"]], "highlight": [[4, 2]]}}] +
                        NT("note", "(k+1)(m+1) = 2x2 = 4 accesses", tone="warning")},
            {"caption": f"Compare: a shadow table needs only {n_sh} accesses for the same translation but traps on every guest PT write. EPT needs {n_ept} cold and ZERO traps; a TLB makes hot pages 1 access either way.",
             "patches": NT("note", f"shadow {n_sh} vs EPT {n_ept} cold", tone="accent", bold=True)},
            {"caption": "General formula: k guest levels and m EPT levels give (k+1)(m+1) cold accesses — every guest-level read is itself EPT-translated. 2-level + 2-level = 9; shadow = 3.",
             "patches": NT("note", "cold walk = (k+1)(m+1)", tone="info")},
            {"caption": "Why pay more per cold walk? The guest can write its own PT freely (demand paging, fork, munmap) with NO trap. The hypervisor only reprograms the EPT on GPA->HPA remaps (rare).",
             "patches": NT("note", "EPT: guest PT writes are free", tone="success")},
            {"caption": "Modern CPUs add an EPT TLB (VPID-tagged) caching both tables, so hot translations cost 1 access under EPT too — which is why EPT/NPT won on x86-64.",
             "patches": NT("note", "EPT TLB: hot = 1 access too", tone="success", bold=True)}]
        return {"title": "Nested page table walk: 4 accesses, no traps",
                "height": h,
                "intro": f"One GVA translation through a guest PT and an EPT, access by access: EPT read, guest PTE read, EPT read, data — {n_ept} accesses, versus {n_sh} with a shadow page table.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 9. Paravirtualisation and the technique comparison ───────────────────────
def paravirt():
    pv = PV
    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        code = [
            "guest OS (Xen-aware):",
            "  ...",
            "  hypercall(MMU_UPDATE, pte)",
            "  hypercall(SET_IDT, ...)",
            "  hypercall(EVENTS, ...)",
            "  ...",
        ]
        h = 400 if wide else 480
        els = [
            T("h", m, 40, "Paravirtualisation: the guest knows", 12 if wide else 11, weight="bold"),
            CD("code", m, 56, 300 if wide else 280, 20, code),
            CH("ch", (350 if wide else m), 56 if wide else 200, (W - 370 if wide else W - 2 * m), 130,
               [{"label": "trap-emul", "value": TE["time"], "tone": "danger"},
                {"label": "bin.trans", "value": BT["first_pass"] + BT["second_pass"], "tone": "warning"},
                {"label": "VT-x", "value": VMX["time"], "tone": "info"},
                {"label": "paravirt", "value": pv["time"], "tone": "success"}],
               VMX["time"], " cyc", "cycles, same guest"),
            T("note", W / 2, h - 14, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [
            {"caption": "Four techniques make virtualization practical: trap-and-emulate, binary translation, hardware support (VT-x), paravirtualisation.",
             "patches": NT("note", "4 techniques for CPU virtualization", tone="accent", bold=True)},
            {"caption": "Paravirtualisation (Xen) modifies the guest OS: sensitive operations become explicit HYPERCALLs — documented traps, correct by construction.",
             "patches": [{"id": "code", "set": {"current": 2, "marks": [2, 3, 4]}}] + NT("note", "Hypercalls = explicit traps")},
            {"caption": f"On our {len(PROG)}-instruction program: {pv['hypercalls']} hypercalls at 6 extra cycles each — total {pv['time']} cycles, no scanning, no silent wrongs.",
             "patches": [{"id": "code", "set": {"current": 3}}] + NT("note", f"{pv['hypercalls']} calls -> {pv['time']} cyc", tone="success")},
            {"caption": f"Side by side for the same program: trap-emulate {TE['time']} cyc (wrong on 3), binary translation {BT['first_pass'] + BT['second_pass']} over two passes, VT-x {VMX['time']}, paravirtualisation {pv['time']}.",
             "patches": NT("note", f"TE {TE['time']} | BT {BT['first_pass']+BT['second_pass']} | VT-x {VMX['time']} | PV {pv['time']}", tone="accent", bold=True)},
            {"caption": "Paravirtualisation also fixes I/O: virtio split drivers (guest front-end, host back-end over shared rings) replace emulated NICs — far less CPU per packet.",
             "patches": NT("note", "virtio: no emulated NIC", tone="info")},
            {"caption": "Batching is the other win: a demand-paging guest can update 100 PTEs in ONE hypercall instead of trapping 100 times.",
             "patches": NT("note", "Batch 100 PTEs in 1 call", tone="info")},
            {"caption": "Cost: the guest OS must be modified and must trust the hypercall API. Unmodified guests need VT-x instead — which is why VT-x exists.",
             "patches": NT("note", "Price: a modified guest OS", tone="warning")},
            {"caption": "Rule of thumb: run innocuous instructions natively; trap the sensitive ones; minimise the per-trap cost — that is all four techniques.",
             "patches": NT("note", "Native if safe, trap if not", tone="success", bold=True)}]
        return {"title": "Paravirtualisation: hypercalls instead of traps",
                "height": h,
                "intro": f"A Xen-style guest issues hypercalls instead of sensitive instructions; the chart compares total cycles for the same program under all four techniques.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 10. Namespaces ───────────────────────────────────────────────────────────
def namespaces():
    c1 = Container("web", all_namespaces(), [100, 101])
    c2 = Container("db", all_namespaces(), [200])
    host_pids = [1, 7, 42, 100, 101, 200]
    ns_names = [ns for ns, _, _ in NAMESPACES]
    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        h = 440 if wide else 540
        cw = (W - 2 * m) / 5
        els = [
            T("h", m, 40, "Linux namespaces: 8 isolated views", 12 if wide else 11, weight="bold"),
            Q("ns", m, 66, (W - 2 * m) / 8, ns_names),
            T("t0", m, 148 if wide else 160, "host PIDs: " + ", ".join(map(str, host_pids)), 11, mono=True),
            TB("tb", m, 182 if wide else 195, cw, 22, [["pid", "web", "db", "w sees", "d sees"]]),
            T("note", W / 2, h - 14, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [{"caption": "A container is a process group with its own namespaces — each virtualizes one resource: PID (which processes you see), mount (fs tree), UTS (hostname), IPC, network, user, cgroup, time.",
                  "patches": NT("note", "8 namespaces = 8 views", tone="accent")}]
        tbl = [["pid", "web", "db", "w sees", "d sees"]]
        for p in host_pids:
            a = c1.ns_pid_of(p)
            b = c2.ns_pid_of(p)
            tbl.append([str(p), str(a) if a else "-", str(b) if b else "-",
                        str(a) if a else "hide", str(b) if b else "hide"])
        for k, p in enumerate(host_pids):
            a = c1.ns_pid_of(p)
            b = c2.ns_pid_of(p)
            steps.append({"caption": f"Host PID {p}: " + (
                f"belongs to 'web' -> appears as PID {a} there; 'db' cannot see it (hide). Inside web, PID 1 is the container's init — a different numbering from the host."
                if a else
                f"belongs to 'db' -> PID {b} there; 'web' cannot see it." if b else
                f"belongs to neither container: both see it as hidden — a PID namespace shows only your own processes."),
                "patches": [{"id": "tb", "set": {"rows": [list(r) for r in tbl], "highlight": [[k + 1, 3], [k + 1, 4]]}}] +
                           NT("note", f"host {p}: web={a if a else 'hide'} db={b if b else 'hide'}",
                              tone="accent" if (a or b) else "muted")})
        steps.append({"caption": "The mount namespace gives each container its own filesystem tree (own / via pivot_root), UTS its own hostname, net its own interfaces and IPs. But the KERNEL is shared.",
                      "patches": NT("note", "All views virtual; kernel shared", tone="warning", bold=True)})
        return {"title": "Namespaces: the container's isolated views",
                "height": h,
                "intro": "The 8 Linux namespaces, and a host with PIDs 1, 7, 42, 100, 101, 200 where container 'web' owns 100, 101 and 'db' owns 200. Watch each PID's visibility per container.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 11. cgroups: CPU quota ───────────────────────────────────────────────────
def cgroup():
    r = cfs_run(4, 50_000, 100_000, 80_000)
    rows = r["rows"]
    gantt = []
    for i, (ran, thr) in enumerate(rows):
        t0 = i * 100
        gantt.append((t0, t0 + ran / 1000, "run"))
        if thr:
            gantt.append((t0 + ran / 1000, t0 + 100, "thr"))
    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        h = 420 if wide else 500
        cw = (W - 2 * m) / 4
        els = [
            T("h", m, 40, "cgroup cpu.max = 50000/100000 (50%)", 12 if wide else 11, weight="bold"),
            GT("gt", m, 84, W - 2 * m, 46, 0, 400, bars(gantt, {"run": "success", "thr": "danger"}), label="4 periods x 100 ms"),
            TB("tb", m, 168 if wide else 184, cw, 22, [["per", "want", "ran", "thr"]]),
            CH("ch", m, 260 if wide else 290, W - 2 * m, 100,
               [{"label": "got", "value": round(r["fraction"] * 100, 1), "tone": "success"},
                {"label": "wanted", "value": 100, "tone": "muted"}],
               100, " %", "CPU share"),
            T("note", W / 2, h - 14, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [{"caption": "Namespaces isolate a container's VIEW; cgroups cap its USE. cpu.max = 50000 100000: at most 50 ms of CPU per 100 ms period — half a core. The container wants 80 ms per period.",
                  "patches": NT("note", "quota 50ms/period, demand 80ms", tone="accent")},
                 {"caption": "The share is quota/period: 50000/100000 = 0.5 core. A quota of 100000/100000 is one full core; 400000/100000 on a 4-core host is all four cores. Quotas above the period are meaningless.",
                  "patches": NT("note", "share = quota / period")}]
        tbl = [["per", "want", "ran", "thr"]]
        for i, (ran, thr) in enumerate(rows):
            tbl.append([str(i + 1), "80", str(ran // 1000), str(thr // 1000)])
            steps.append({"caption": f"Period {i+1}: the container wants 80 ms but the quota allows 50 ms. It runs 50 ms (green) then is THROTTLED (red) for 30 ms until the next period.",
                          "patches": [{"id": "gt", "set": {"cursor": (i + 1) * 100}},
                                      {"id": "tb", "set": {"rows": [list(x) for x in tbl], "highlight": [[i + 1, 3]]}}] +
                                     NT("note", f"period {i+1}: ran {ran//1000}, thr {thr//1000}", tone="danger" if thr else "success")})
        steps.append({"caption": f"Over 4 periods it ran {r['ran']//1000} of {4*80} ms demand: {round(r['fraction']*100,1)}% — the quota, not the demand, decides.",
                      "patches": NT("note", f"got {round(r['fraction']*100,1)}% of demand", tone="success", bold=True)})
        steps.append({"caption": "Same idea for memory.max (over the limit -> OOM kill), pids.max (fork refused), cpuset (pin cores), io.max (disk cap). The kernel enforces all of them.",
                      "patches": NT("note", "memory.max -> OOM kill", tone="warning")})
        return {"title": "cgroup CPU quota: throttled at 50 ms per 100 ms",
                "height": h,
                "intro": "A container with cpu.max 50000/100000 demanding 80 ms per 100 ms period, over 4 periods: it runs 50 ms and is throttled 30 ms each period.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 12. Building a container in code ─────────────────────────────────────────
def container_code():
    code = [
        "// container setup: new namespaces, private root",
        "clone(child, stack, CLONE_NEWPID | CLONE_NEWNS",
        "      | CLONE_NEWNET | CLONE_NEWUTS, 0);",
        "// in the child:",
        "chroot(\"/srv/web/rootfs\");   // own fs view",
        "pivot_root(\".\", \"oldroot\");  // make it /",
        "mount(\"proc\", \"/proc\", \"proc\", 0, 0);",
        "sethostname(\"web\", 3);       // own hostname",
        "execve(\"/bin/sh\", argv, env); // the payload",
        "// outside: echo 50000 100000 > cpu.max",
    ]
    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        h = 500 if wide else 580
        cw = (W - 2 * m) / 3
        rows = [["resource", "shared", "how"],
                ["kernel", "YES", "the risk"],
                ["processes", "no", "PID ns"],
                ["filesystem", "no", "mount ns"],
                ["hostname", "no", "UTS ns"],
                ["network", "no", "net ns"],
                ["CPU/RAM", "capped", "cgroup"]]
        els = [
            T("h", m, 40, "clone() with namespace flags", 12 if wide else 11, weight="bold"),
            CD("code", m, 56, W - 2 * m, 21, code),
            TB("tb", m, 300 if wide else 320, cw, 22, [rows[0]]),
            T("note", W / 2, h - 14, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [
            {"caption": "A container (Docker, LXC, a Kubernetes pod) is this recipe packaged: image = the filesystem tree; runtime = clone with flags + pivot_root + cgroup limits + exec. No hypervisor.",
             "patches": NT("note", "image=files; runtime=ns+cgroup", tone="accent", bold=True)},
            {"caption": "clone() with CLONE_NEW* flags (CLONE_NEWPID, CLONE_NEWNS, CLONE_NEWNET, CLONE_NEWUTS, CLONE_NEWIPC, CLONE_NEWUSER) creates the child inside fresh namespaces.",
             "patches": [{"id": "code", "set": {"current": 1, "marks": [1, 2]}}, {"id": "tb", "set": {"rows": rows, "highlight": [[1, 1]]}}] + NT("note", "clone(CLONE_NEW*) = namespaces")},
            {"caption": "In the child: chroot + pivot_root give a private filesystem root, a fresh /proc shows only the container's PIDs, sethostname sets its own hostname.",
             "patches": [{"id": "code", "set": {"current": 5, "marks": [5, 6, 7, 8]}}, {"id": "tb", "set": {"rows": rows, "highlight": [[2, 1], [3, 1], [4, 1]]}}] + NT("note", "Own /, /proc, hostname")},
            {"caption": "execve starts the payload. The cgroup limits (cpu.max, memory.max) were set from OUTSIDE — limits, not views.",
             "patches": [{"id": "code", "set": {"current": 9, "marks": [9]}}, {"id": "tb", "set": {"rows": rows, "highlight": [[6, 1]]}}] + NT("note", "cgroup caps from outside", tone="warning")},
            {"caption": "From the host, the container is ordinary processes: host PIDs in /proc, namespace IDs in /proc/<pid>/ns/*. setns() can join them from outside.",
             "patches": NT("note", "Host sees plain PIDs + ns links", tone="info")},
            {"caption": "The user namespace closes the privilege gap: root inside the container is an unprivileged UID on the host — capabilities are scoped to the namespace.",
             "patches": NT("note", "Root inside = nobody outside", tone="info")},
            {"caption": "What is NOT virtualised: the kernel. All containers share the one host kernel — its syscalls, its bugs, its attack surface. That is why containers are light AND isolate less.",
             "patches": [{"id": "tb", "set": {"rows": rows, "highlight": [[1, 1], [1, 2]]}}] + NT("note", "Shared kernel = the risk", tone="danger", bold=True)},
            {"caption": "Summary: clone(CLONE_NEW*) creates namespaces, pivot_root gives a private fs, cgroups cap resources, execve runs the payload — all inside the shared kernel.",
             "patches": NT("note", "container = namespaces + cgroup", tone="success", bold=True)},
        ]
        return {"title": "Container creation: clone + pivot_root + cgroup",
                "height": h,
                "intro": "The C calls that build a container: clone() with CLONE_NEW* namespace flags, chroot/pivot_root for a private root, fresh /proc, own hostname, execve — and a cgroup set from outside.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 13. VM vs container comparison ───────────────────────────────────────────
def vm_vs_container():
    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        h = 440 if wide else 560
        cw = (W - 2 * m) / 3
        chw = (W - 2 * m - 10) / 2 if wide else W - 2 * m
        els = [
            T("h", m, 40, "VM or container? The trade", 12 if wide else 11, weight="bold"),
            CH("ch", m, 60, chw, 110,
               [{"label": "VM boot", "value": 45, "tone": "warning"},
                {"label": "container", "value": 0.5, "tone": "success"}], 50, " s", "startup time"),
            CH("ch2", (m + chw + 10) if wide else m, 60 if wide else 190, chw, 110,
               [{"label": "VM", "value": 4096, "tone": "warning"},
                {"label": "container", "value": 100, "tone": "success"}], 4096, " MB", "memory per unit"),
            TB("tb", m, 210 if wide else 330, cw, 22, [["aspect", "VM", "container"]]),
            T("note", W / 2, h - 14, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [{"caption": "Startup: a VM boots a whole OS (tens of seconds); a container is fork+exec on the already-running host kernel (under a second).",
                  "patches": NT("note", "VM ~45 s boot, container <1 s", tone="accent")}]
        tbl = [["aspect", "VM", "container"]]
        for aspect, vm, ct in VM_VS_CONTAINER:
            tbl.append([aspect, vm, ct])
        for k, (aspect, vm, ct) in enumerate(VM_VS_CONTAINER):
            steps.append({"caption": f"{aspect}: VM — {vm}. Container — {ct}.",
                          "patches": [{"id": "tb", "set": {"rows": [list(r) for r in tbl[:k + 2]] + tbl[k + 2:], "highlight": [[k + 1, 0]]}}] +
                                     NT("note", f"{aspect}: VM {vm}", tone="muted")})
        steps.append({"caption": "The rule: a VM virtualises the HARDWARE (own kernel per guest — strong isolation, high cost); a container virtualises the OS's views (shared kernel — light, fast, weaker). Clouds nest containers inside VMs.",
                      "patches": NT("note", "VM=hw+own kernel; ct=OS views", tone="success", bold=True)})
        return {"title": "VM vs container: startup, memory, isolation, density",
                "height": h,
                "intro": "Two bar charts (startup seconds, memory MB per unit) and the full comparison table: a VM carries a whole OS, a container only its app — sharing the host kernel.",
                "elements": els, "steps": steps}
    return responsive(build)


# ── 14. Density on one host ──────────────────────────────────────────────────
def density():
    n_vm = vm_density(64, 4, 0.15, 0.5)
    n_ct = container_density(64, 0.1, 0.5)
    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        h = 400 if wide else 480
        cw = (W - 2 * m) / 3
        rows = [["host 64 GB", "per unit", "count"],
                ["hypervisor base", "0.5 GB", "-"],
                ["VM: guest+overhead", "4.15 GB", str(n_vm)],
                ["container base", "0.5 GB", "-"],
                ["container app", "0.1 GB", str(n_ct)]]
        els = [
            T("h", m, 40, "One host: 64 GB RAM", 12 if wide else 11, weight="bold"),
            CH("ch", m, 62, W - 2 * m, 150,
               [{"label": f"VMs ({n_vm})", "value": n_vm, "tone": "warning"},
                {"label": f"containers ({n_ct})", "value": n_ct, "tone": "success"}],
               n_ct, " units", "units per host"),
            TB("tb", m, 250 if wide else 260, cw, 22, [rows[0]]),
            T("note", W / 2, h - 14, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [
            {"caption": "Why density matters: a dedicated server is typically 5-15% busy. Packing many units per host is where virtualization and containers make money.",
             "patches": NT("note", "One busy host beats ten idle", tone="accent", bold=True)},
            {"caption": "Count the RAM: 64 GB total. Subtract what the platform itself needs, then divide by what one unit costs. The same arithmetic decides VM counts and container counts.",
             "patches": NT("note", "count = (RAM - base) / per-unit")},
            {"caption": "The hypervisor needs ~0.5 GB, leaving 63.5 GB. Each VM costs 4 GB guest RAM + 0.15 GB hypervisor bookkeeping (VMCS, EPT, virtual devices) = 4.15 GB.",
             "patches": [{"id": "tb", "set": {"rows": rows[:3], "highlight": [[2, 2]]}}] + NT("note", "63.5 / 4.15 = 15.3 -> 15 VMs")},
            {"caption": f"floor(63.5 / 4.15) = {n_vm} VMs. Each has its own kernel, boot and crash domain — that is what the 4 GB per VM buys.",
             "patches": [{"id": "tb", "set": {"rows": rows[:4], "highlight": [[3, 2]]}}, {"id": "ch", "set": {"bars": [{"label": f"VMs ({n_vm})", "value": n_vm, "tone": "warning"}, {"label": f"containers ({n_ct})", "value": 0, "tone": "success"}]}}] + NT("note", f"{n_vm} VMs fit", tone="warning", bold=True)},
            {"caption": "Containers share the kernel (~0.5 GB once); each costs only its ~100 MB app: floor(63.5 / 0.1) = 634 — over 40x the VM density.",
             "patches": [{"id": "tb", "set": {"rows": rows, "highlight": [[5, 2]]}}] + NT("note", f"63.5/0.1 = {n_ct} containers", tone="success")},
            {"caption": "In practice pids.max, net interfaces, inodes and CPU quotas bind first — RAM is one of several cgroup-capped resources.",
             "patches": NT("note", "cgroups cap CPU/pids/IO too", tone="muted")},
            {"caption": "CPU density follows the same pattern: each VM needs whole vCPUs scheduled by the hypervisor; containers timeshare all cores under cgroup quotas, so hundreds can share 16 cores.",
             "patches": NT("note", "vCPUs per VM; cores shared by ct", tone="info")},
            {"caption": f"Summary: {n_vm} VMs vs {n_ct} containers per 64 GB host. Density is why data centres pack containers; isolation is why VMs stay at the boundary.",
             "patches": [{"id": "ch", "set": {"bars": [{"label": f"VMs ({n_vm})", "value": n_vm, "tone": "warning"}, {"label": f"containers ({n_ct})", "value": n_ct, "tone": "success"}]}}] + NT("note", f"{n_vm} VMs vs {n_ct} containers", tone="accent", bold=True)},
        ]
        return {"title": "Density: 15 VMs vs 634 containers on a 64 GB host",
                "height": h,
                "intro": f"A 64 GB host fits {n_vm} VMs (4 GB guest + 0.15 GB hypervisor overhead each, minus 0.5 GB base) but {n_ct} containers (0.1 GB each, kernel shared).",
                "elements": els, "steps": steps}
    return responsive(build)


# ── registry ─────────────────────────────────────────────────────────────────
SCENES = {
    "os-virtual-machines-containers-types": hv_types,
    "os-virtual-machines-containers-layers": layers,
    "os-virtual-machines-containers-trap": trap_emulate,
    "os-virtual-machines-containers-pg": popek_goldberg,
    "os-virtual-machines-containers-bintr": bin_trans,
    "os-virtual-machines-containers-vtx": vtx,
    "os-virtual-machines-containers-shadow": shadow_pt,
    "os-virtual-machines-containers-ept": ept_walk,
    "os-virtual-machines-containers-para": paravirt,
    "os-virtual-machines-containers-ns": namespaces,
    "os-virtual-machines-containers-cgroup": cgroup,
    "os-virtual-machines-containers-docker": container_code,
    "os-virtual-machines-containers-compare": vm_vs_container,
    "os-virtual-machines-containers-density": density,
}


if __name__ == "__main__":
    for name, fn in SCENES.items():
        spec = fn()
        assert len(spec["steps"]) <= 60 and len(spec["elements"]) <= 400, name
        assert 8 <= len(spec["steps"]) <= 25, (name, len(spec["steps"]))
        for s in spec["steps"]:
            assert len(s["caption"]) <= 400, (name, s["caption"][:80])
        assert len(name) <= 40, name
        save_viz(name, spec)
        print(f"{name}: {len(spec['steps'])} steps, {len(spec['elements'])} elements")
