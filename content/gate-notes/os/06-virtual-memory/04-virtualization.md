---
id: virtualization
subject: os
chapter: virtual-memory
title: "Virtual machines and containers"
order: 4
scope: beyond
prerequisites: []
pyq_topics: [os/virtual-memory]
est_minutes: 80
difficulty: advanced
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every trap/exit count, page-walk access count, quota and density is computed by content/gate-notes/_checks/os/oslib_c6_04.py and re-checked in ch6_l04_virtual-machines-containers.py; its two POSIX programs are re-run with gcc."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Chapter 18 (Virtual Machines: 18.1 overview — host, guest, VMM; 18.3 benefits; 18.4 building blocks; 18.5 VM types and implementations — type 0/1/2 hypervisors, paravirtualization, binary translation, hardware assistance)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Chapter 7 (Virtualization and the Cloud: 7.2 requirements; 7.3 type 1 and type 2 hypervisors; 7.4 efficient virtualization, incl. 7.4.1 the unvirtualizable; 7.12 virtualization on the x86)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., Chapter 14 (Virtual Machines: VM architecture, hypervisor types, hardware support, live migration)."
  - "Hailperin, Operating Systems and Middleware, Chapter 7 (Processes and Protection — the isolation model containers inherit) and Chapter 6 (Virtual Memory — the paging model shadow/EPT build on)."
  - "POSIX/Linux man pages: namespaces(7), cgroup_namespaces(7), cgroups(7), clone(2), unshare(2), setns(2), pivot_root(2), chroot(2); Linux kernel docs, cgroup v2 cpu.max. xv6 (MIT) for kernel structure."
  - "GATE PYQs: none — no question in src/gate/questions.json concerns virtual machines, hypervisors or containers (searched by text and tags; asserted in the check). This lesson is scope: beyond; the GATE link is the paging model it extends."
updated: "2026-12-03"
---

Imagine a landlord who owns one large building but wants to rent it as ten separate apartments. She does not build ten buildings. She partitions the one building: each apartment gets its own front door, its own locks, its own electricity meter, its own address — and every tenant believes they live in a house of their own. If one apartment floods, the others stay dry; if one tenant stops paying the meter, the landlord can cut that apartment's power without touching the rest. A **virtual machine (VM)** is exactly that: one physical computer partitioned into several machines, each running a full operating system and believing it owns the hardware. A **container** is the lighter version: instead of partitioning the building into apartments with their own foundations, you give each tenant a room in one shared house — own door and meter, but the same roof and the same plumbing. This lesson builds both, from the hypervisor down to the Linux namespaces and cgroups that make a container, with every number computed and animated.

## Where this fits

This lesson extends the paging model you already know: [the paging lesson](lesson:paging) gave every process its own virtual address space, and [the TLB lesson](lesson:tlb) cached the translations; [demand paging](lesson:demand-paging) showed pages moving between memory and disk. A hypervisor does the same trick one level up: it gives each **guest OS** its own "physical" memory that is really virtual, translated again by the hypervisor. Containers go the other way: instead of each process getting its own address space from a private page table, all processes in a container share the kernel's namespaces — the isolation is in what they can *name*, not in a second layer of address translation. Everything numeric in this lesson is computed by `content/gate-notes/_checks/os/oslib_c6_04.py` and re-derived in `content/gate-notes/_checks/os/ch6_l04_virtual-machines-containers.py`.

:::table{#radar title="GATE radar: virtual machines and containers" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | **0** — no GATE question (1991–2026, whole bank) asks about VMs, hypervisors or containers; this lesson is `scope: beyond` |
| Why it is in the course then | The complete OS course covers it; the GATE link is the paging/virtual-memory model (chapter 5–6) that VMs extend with a second translation layer |
| What the practice set tests | Trap-and-emulate counts and overhead, Popek-Goldberg classification, hypervisor types, VT-x exits, shadow vs EPT walk costs, namespaces, cgroup quotas, VM-vs-container density |
| Patterns | 14 practice questions (MCQ/MSQ/NAT), nx-os-06-04-q01…q14 |
:::

## What a virtual machine is

:::intuition{#vm-analogy title="Ten apartments in one building" depth="standard"}
A physical computer is a building: one CPU, one RAM, one disk, one network card. A virtual machine is an
apartment in it: the tenant (the **guest operating system**) gets what looks like a complete machine — its
own CPU instructions, its own memory addresses, its own disk blocks — but every one of those is translated
by the landlord (the **hypervisor**, also called the **virtual machine monitor, VMM**) into actions on the
real building. The tenant never meets the real hardware directly.
:::

:::definition{#vm-def term="Virtual machine, host, guest, hypervisor" depth="standard"}
A **virtual machine (VM)** is an execution environment that presents the *interface* of a complete computer —
CPU, memory, I/O devices — while actually being implemented by software on another computer. The
underlying real system is the **host**; the hardware plus the hypervisor is the host. Each VM runs its own
**guest** operating system and guest applications. The **hypervisor (VMM)** is the software layer between
them that creates and runs VMs by multiplexing the real hardware: it intercepts every operation the guest
attempts that would touch real hardware and emulates it on the virtual hardware.
:::

:::definition{#host-guest term="Host and guest" depth="standard"}
The **host** is the physical machine (or the host OS plus hypervisor, for a type 2 hypervisor). The
**guest** is everything inside a VM: guest hardware (virtual), guest OS, guest apps. The guest OS is
de-privileged: it runs in a less-privileged CPU mode than the hypervisor, so the hardware itself stops it
from doing anything the hypervisor has not allowed.
:::

Watch the layers of one VM and one privileged instruction trap down to the hypervisor and back:

:::viz{#viz-layers spec="os-virtual-machines-containers-layers" mode="animate" depth="standard"}
:::

:::note{#vm-why title="Why this matters" depth="quick"}
GATE never asks about VMs directly, but everything in chapters 5–6 (page tables, TLB, page faults) is the
machinery a hypervisor reuses one level up. If you understand how a page table translates a process's
addresses, a shadow page table translating a guest OS's addresses is the same idea with one more hop.
**Common mistake:** thinking a VM is "a program that runs Windows" — the VM is the whole virtual computer;
the OS inside it is just software the virtual computer runs.
:::

## Why virtualize at all

:::intuition{#why-virtualize title="One busy machine instead of ten idle ones" depth="standard"}
A typical dedicated server spends most of its life idle: utilisation of 5–15 % is common, because each
application was given its own box "just in case". Ten mostly-idle machines cost ten times the money,
power, cooling and floor space of one busy machine running ten VMs. Virtualization is the packing trick;
isolation is what makes packing safe.
:::

:::table{#benefits title="What virtualization buys (Silberschatz 18.3)" depth="standard"}
| Benefit | In one line |
|:--|:--|
| Consolidation | Many VMs per physical machine; higher utilisation, lower cost |
| Isolation | Each VM has its own kernel; a crash or compromise stays inside it |
| Legacy support | Run an old OS and its old apps on new hardware |
| Development and testing | Snapshot, clone, roll back a whole machine in seconds; run several OSes on one laptop |
| Sandboxing | Run untrusted code in a VM that can be deleted and recreated |
| Live migration | Move a running VM to another physical machine with no downtime (see below) |
| Cloud computing | VMs (and containers) are the units the cloud sells |
:::

**Why this matters:** the GATE syllabus stops at virtual memory, but "one address space per process" and
"one machine per VM" are the same abstraction at two scales, and exam questions about paging assume you
can reason about a second translation layer. **Common mistake:** believing isolation is automatic — it
is a *requirement* the hypervisor must enforce (next section), not a free gift.

## The three requirements, and the Popek-Goldberg theorem

:::intuition{#req-analogy title="A good landlord keeps three promises" depth="standard"}
The apartment must behave exactly like a real house (**fidelity**), a tenant must not be able to reach
another apartment's rooms or the building's wiring (**isolation and safety**), and the rent must not cost
more than the house is worth (**performance**). Tanenbaum's three requirements for virtualization are these
three promises.
:::

:::definition{#requirements term="Requirements for virtualization (Tanenbaum 7.2)" depth="standard"}
A hypervisor must provide: (1) **Fidelity** — the guest executes exactly as it would on real hardware,
with only performance differences, never wrong results. (2) **Isolation / safety** — the hypervisor
protects itself and each VM from the others; a guest can only affect itself. (3) **Performance** — the
overhead must be small enough that virtualized execution is worth it; innocuous instructions should run
at native speed.
:::

To see what can go wrong, classify the guest's instructions by how they behave at a less-privileged CPU
mode (CPL > 0 on x86):

:::definition{#instr-classes term="Innocuous, privileged and sensitive instructions" depth="standard"}
- An **innocuous** instruction gives the same result in any privilege mode (example: integer `ADD`).
- A **privileged** instruction traps (raises an exception to the most-privileged mode) when executed
  with CPL > 0 (examples: `LGDT`, `HLT`, `CLI`, I/O port access `IN`/`OUT`).
- A **sensitive** instruction's result depends on the privilege level or on hidden machine state
  (examples on 32-bit x86: `POPF`/`PUSHF` — the interrupt flag, `SGDT`/`SIDT`/`SLDT` — reading the real
  descriptor tables, `SMSW` — reading real CR0 bits).
:::

:::viz{#viz-pg spec="os-virtual-machines-containers-pg" mode="animate" depth="standard"}
:::

:::theorem{#popek-goldberg name="Popek-Goldberg (1974)" depth="standard"}
A hypervisor can run an **unmodified** guest OS by trap-and-emulate if and only if **every sensitive
instruction is also privileged**.
:::

:::proof{#popek-goldberg-proof of="popek-goldberg" depth="standard"}
(=>) If some sensitive instruction is not privileged, it executes at CPL > 0 without trapping, so the
hypervisor never sees it; but its result depends on real machine state, so the guest gets a wrong result
— fidelity is violated, and no software trick can detect it. (<=) If every sensitive instruction is
privileged, then every instruction that could reveal or change privileged state traps to the hypervisor,
which can emulate it on the virtual machine; all remaining instructions are innocuous and run natively.
Every instruction is therefore either emulated correctly or run natively — fidelity holds, and the guest
can be run unmodified.
:::

::::example{#ex-pg-check level="gate" title="Is this instruction set virtualizable?" depth="standard"}
An ISA has instructions: ADD, MOV (innocuous); LGDT, HLT, CLI (privileged); POPF, SGDT (sensitive, NOT
privileged). Can a hypervisor run an unmodified guest on it by trap-and-emulate?

:::step{why="Apply the theorem: find whether any sensitive instruction is not privileged."}
POPF and SGDT are sensitive and not privileged, so the condition fails.
:::

:::step{why="Say what actually happens when the guest runs POPF at ring 1."}
No trap fires; the guest reads/writes the real flags register and the real GDT — silently wrong results,
invisible to the hypervisor.
:::

:::answer
**No.** The set is not virtualizable as-is — this was exactly the 32-bit x86, which had **17** sensitive
non-privileged instructions. The fix was hardware (VT-x, below) or binary translation (below).
:::
::::

:::trap{#trap-x86 title="The original x86 was not virtualizable" depth="standard"}
Students often assume "x86 is virtualized today, so it always was". The 32-bit x86 violated Popek-Goldberg:
17 sensitive instructions (POPF, PUSHF, SGDT, SIDT, SLDT, STR, SMSW, LAR, LSL, ...) did not trap at
ring > 0. VMware's early products worked around it with **binary translation**; Intel/AMD later added
VT-x/AMD-V so the hardware itself makes them exit. Both workarounds are below.
:::

:::note{#pg-why title="Why this matters" depth="quick"}
The theorem is the reason "just trap privileged instructions" is not a complete answer, and it is why
hardware vendors added virtualization extensions. **Common mistake:** classifying an instruction as safe
because it "does not crash" — sensitivity is about *reading state that differs by ring*, not about
crashing.
:::

## Hypervisor types: type 0, 1 and 2

:::intuition{#hv-analogy title="Where does the landlord's office sit?" depth="standard"}
In a firmware partition, the landlord's office is in the building's basement, below all apartments. In a
bare-metal hypervisor, the office owns the building outright. In a hosted hypervisor, the office is itself
an apartment inside someone else's building — a normal application on a host OS.
:::

:::definition{#hv-types term="Hypervisor types (Silberschatz 18.5, Tanenbaum 7.3)" depth="standard"}
- **Type 0** — runs in the **firmware**, directly on hardware, below any OS (mainframe logical partitions).
- **Type 1 (bare-metal / native)** — runs **directly on the hardware** with no host OS: VMware ESXi, Xen,
  Microsoft Hyper-V. KVM is the same idea as a Linux kernel module.
- **Type 2 (hosted)** — runs as an **application on a host OS**: Oracle VirtualBox, VMware
  Workstation/Fusion, QEMU in user mode.
:::

:::viz{#viz-types spec="os-virtual-machines-containers-types" mode="animate" depth="standard"}
:::

::::example{#ex-hv-classify level="easy" title="Classify the products" depth="standard"}
Classify each as type 1 or type 2: VMware ESXi, Oracle VirtualBox, KVM, Microsoft Hyper-V, QEMU (user
mode), VMware Workstation.

:::step{why="Ask: does it need a host OS underneath, or does it run on the silicon?"}
ESXi, Hyper-V, Xen and KVM run on the hardware (KVM inside the Linux kernel): type 1. VirtualBox,
Workstation and user-mode QEMU are applications on Windows/macOS/Linux: type 2.
:::

:::answer
ESXi, KVM, Hyper-V: **type 1**. VirtualBox, QEMU (user mode), Workstation: **type 2**. (KVM+QEMU
together look like a type 2 stack but the hypervisor core is in the kernel — type 1 behaviour.)
:::
::::

:::note{#hv-why title="Why this matters" depth="quick"}
The type decides the attack surface and the overhead: a type 1 hypervisor has no host OS to be hacked; a
type 2 inherits its host OS's bugs. **Common mistake:** calling KVM "type 2 because QEMU is user space" —
the hypervisor is the kernel module.
:::

## Trap-and-emulate: the basic mechanism

:::intuition{#te-analogy title="A receptionist for every forbidden action" depth="standard"}
The guest OS is moved to ring 1. Ordinary instructions run straight on the CPU — nobody notices. But the
moment the guest executes a privileged instruction, the hardware itself raises a trap to ring 0, where the
hypervisor sits like a receptionist: it looks at what the guest tried to do, performs the equivalent action
on the *virtual* machine, and sends the guest on its way.
:::

:::definition{#trap-emulate term="Trap-and-emulate" depth="standard"}
**Trap-and-emulate** runs the guest de-privileged (guest OS at ring 1, hypervisor at ring 0). Innocuous
instructions execute natively at full speed. Privileged instructions trap to the hypervisor, which
emulates their effect on the virtual machine and resumes the guest. On an ISA where every sensitive
instruction is privileged (Popek-Goldberg), this runs the guest correctly and unmodified.
:::

:::viz{#viz-trap spec="os-virtual-machines-containers-trap" mode="animate" depth="standard"}
:::

:::derivation{#te-overhead of="trap-emulate" depth="standard"}
Suppose a guest executes $n$ instructions, a fraction $p$ of them privileged, and each trap costs $T$
extra cycles (save state, emulate, resume) on top of the instruction's own 1 cycle. Then

$$ \text{time} = n(1-p) \cdot 1 + np(1 + T) = n(1 + pT), \qquad \text{slowdown factor} = 1 + pT. $$

The overhead is **linear in the trap rate**: double the privileged instructions, double the overhead.
:::

::::example{#ex-te-overhead level="easy" title="Slowdown from traps" depth="quick"}
A guest runs 400 instructions, 8 of them privileged, and each trap costs 25 cycles extra. Total time and
slowdown factor?

:::step{why="Use the derivation: n = 400, p = 8/400 = 0.02, T = 25."}
$\text{time} = 400(1 + 0.02 \times 25) = 400 \times 1.5 = 600$ cycles.
:::

:::answer
600 cycles, slowdown **1.5×**. The 392 innocuous instructions cost 392; the 8 traps cost
$8 \times 26 = 208$; total 600.
:::
::::

::::example{#ex-te-silent level="medium" title="Count the silent failures" depth="standard"}
On an ISA where POPF and SGDT are sensitive but not privileged, the guest OS executes this sequence at
ring 1: ADD, LGDT, POPF, MOV, HLT, SGDT. How many traps, and how many silently wrong instructions?

:::step{why="LGDT and HLT are privileged: they trap (2 traps). POPF and SGDT are sensitive non-privileged: no trap, wrong result (2 silent wrongs)."}
Traps: LGDT, HLT = 2. Silent wrongs: POPF, SGDT = 2.
:::

:::answer
2 traps, **2 silently wrong** instructions. The guest's interrupt flag and GDT reads are wrong and
nothing detects it — which is why this ISA is not virtualizable by trap-and-emulate alone.
:::
::::

:::trap{#trap-silent title="Traps you can count are the safe ones" depth="standard"}
The dangerous instructions are the ones that do NOT trap. A common exam-style wrong answer is "the
guest breaks because of all the traps" — no: traps are handled correctly. The breakage comes from
sensitive non-privileged instructions failing silently.
:::

:::note{#te-why title="Why this matters" depth="quick"}
The overhead formula $1 + pT$ is the whole performance story of trap-and-emulate: keep $p$ small (most
instructions are innocuous) and $T$ small (fast trap handling). **Common mistake:** charging the trap cost
to *every* instruction instead of only the privileged ones.
:::

## Binary translation: patching the unvirtualizable

:::intuition{#bt-analogy title="Rewriting the recipe instead of asking every time" depth="standard"}
If a recipe contains an ingredient you are not allowed to use, you can ask the landlord every time — or
you can rewrite the recipe once, replacing that ingredient with an allowed substitute, and keep the
rewritten copy in a drawer. The second time you cook, you use the drawer copy directly.
:::

:::definition{#bin-translation term="Binary translation (VMware's technique)" depth="standard"}
**Binary translation** scans each **basic block** of guest code *before* running it. Sensitive
instructions are replaced by calls to the hypervisor (which emulates them); innocuous instructions are
left untouched. The translated block is stored in a **translated-block cache**. First execution pays the
scan; every later execution of the same block is a cache hit and runs at near-native speed, with only
the patched instructions paying a call.
:::

:::viz{#viz-bintr spec="os-virtual-machines-containers-bintr" mode="animate" depth="standard"}
:::

::::example{#ex-bt-count level="medium" title="First pass vs cached pass" depth="standard"}
Three basic blocks: B1 = [ADD, POPF, MOV], B2 = [ADD, POPF, MOV], B3 = [LGDT, ADD]. Scanning costs 1 cycle
per instruction, running a translated block costs 1 per instruction plus 7 extra per patched instruction
(call cost 8 instead of 1). Find the total cycles of the first pass and of a later all-cache pass.

:::step{why="Each block has one patched instruction (POPF or LGDT). First pass: B1 scans (3) + runs (3 + 7) = 13; B2 is already cached, so its first-pass cost is 0; B3 scans (2) + runs (2 + 7) = 11."}
First pass total = 13 + 0 + 11 = 24.
:::

:::step{why="Later pass: every block runs from the cache — B1 and B2 cost 3 + 7 = 10 each, B3 costs 2 + 7 = 9."}
Later pass total = 10 + 10 + 9 = 29 cycles, but with no scanning; over many repetitions the per-run cost
is what matters and the scan is paid once per block.
:::

:::answer
First pass 24 cycles (including the one-time scans), steady-state 10 + 10 + 9 = 29 cycles for all three
blocks with zero scanning. Compare: the same 8 instructions under trap-and-emulate with T = 10 would
cost 8 + 2×11 = 30 per pass, every pass.
:::
::::

::::example{#ex-bt-speedup level="gate" title="When is binary translation worth it?" depth="standard"}
A guest loop body (a basic block of 10 instructions, 2 of them sensitive) runs 1000 times. Trap-and-emulate
costs T = 10 per sensitive instruction; binary translation costs 1 per instruction to scan (once) and 8
per patched instruction at run time. Compare total cycles.

:::step{why="Trap-and-emulate: each pass costs 10 + 2×11 = 32; over 1000 passes: 32 000 cycles."}
32 000 cycles.
:::

:::step{why="Binary translation: first pass 10 (scan) + 10 + 2×7 = 34; the other 999 passes are cache hits at 10 + 14 = 24 each."}
Total = 34 + 999 × 24 = 34 + 23 976 = 24 010 cycles.
:::

:::answer
24 010 vs 32 000 — about **25 % faster**, and correct on the sensitive instructions too. The win grows
with the loop count: the scan is paid once, the calls are paid per execution but cost less than a full
trap.
:::
::::

:::trick{#trick-bt title="Shortcut: the scan is one-time, the call is per-run" depth="standard"}
Total cost of binary translation over $r$ runs of a block of $n$ instructions with $s$ sensitive ones:
$\text{scan once} = n$, then every run costs $n + s(c-1)$ where $c$ is the call cost. So
$\text{total} = n + r(n + s(c-1))$. *Worked use:* the example above, $n=10$, $s=2$, $c=8$, $r=1000$:
$10 + 1000(10 + 14) = 24\,010$.
:::

:::note{#bt-why title="Why this matters" depth="quick"}
Binary translation was how VMware virtualized the unvirtualizable x86 before VT-x existed. **Common
mistake:** thinking the translated block is interpreted slowly — the common path is native; only patched
instructions call out.
:::

## Hardware support: VT-x and AMD-V

:::intuition{#vtx-analogy title="A CPU with two personalities" depth="standard"}
VT-x gives the CPU two modes: **VMX root** (full privilege, where the hypervisor runs) and **VMX
non-root** (de-privileged, where the whole guest runs). In non-root, *every* sensitive instruction —
including the formerly silent ones — causes a **VM exit** to root. The hypervisor emulates it, then
**VM entry** resumes the guest. The guest state lives in a **VMCS** (VM control structure).
:::

:::definition{#vtx term="VT-x / AMD-V hardware virtualization" depth="standard"}
With hardware support (Intel VT-x, AMD-V), the CPU itself de-privileges the guest: **VMXON** enters root
mode; **VMLAUNCH/VMRESUME** enter non-root (the guest); a sensitive instruction in non-root causes a
**VM exit** (the exit reason is recorded in the VMCS); the hypervisor handles it and re-enters with
**VM entry**. Because the hardware traps *all* sensitive instructions in non-root, the Popek-Goldberg
condition is satisfied by construction — no binary translation needed for correctness.
:::

:::viz{#viz-vtx spec="os-virtual-machines-containers-vtx" mode="animate" depth="standard"}
:::

::::example{#ex-vtx-count level="medium" title="Count the VM exits" depth="standard"}
The same 10-instruction guest (ADD, LGDT, MOV, POPF, ADD, HLT, SGDT, MOV, PUSHF, ADD) runs under VT-x.
A VM exit costs 40 cycles and the VM entry back costs 20. Total time?

:::step{why="Under VT-x every sensitive instruction exits — privileged (LGDT, HLT) and sensitive (POPF, SGDT, PUSHF): 5 exits. Each exiting instruction costs 1 + 40 + 20 = 61 cycles."}
5 exits × 61 = 305 cycles; the 5 innocuous instructions cost 5. Total 310.
:::

:::answer
**310 cycles**, slowdown 31× — but **zero silent wrongs**, unlike plain trap-and-emulate on the same ISA
(which gave 2 traps, 3 silent wrongs, 30 cycles). Hardware support trades a bigger per-event cost for
correctness.
:::
::::

::::example{#ex-vtx-compare level="gate" title="VT-x vs naive trap-and-emulate" depth="standard"}
Same program as above. Naive trap-and-emulate (trap cost 10): time and correctness? VT-x (exit 40, entry
20): time and correctness? Which would you ship?

:::step{why="Naive: 2 traps (LGDT, HLT) at 11 each, 3 silent wrongs (POPF, SGDT, PUSHF), 5 innocuous: time = 5 + 2×11 + 3 = 30 cycles — but POPF/SGDT/PUSHF computed wrong results."}
Naive: 30 cycles, **incorrect**.
:::

:::step{why="VT-x: 5 exits at 61 each, 5 innocuous: time = 5 + 5×61 = 310 cycles — every event emulated correctly."}
VT-x: 310 cycles, correct.
:::

:::answer
VT-x costs ~10× more cycles here but is correct; that is the whole point of the hardware extensions. In
practice VT-x also lets innocuous code run at native speed and uses techniques (EPT, posted interrupts)
to cut the exit count, so real overheads are far below this toy model.
:::
::::

:::trick{#trick-vtx title="Shortcut: exits = sensitive instructions under VT-x" depth="standard"}
Under VT-x the exit count equals the number of sensitive+privileged instructions executed in non-root —
there are no silent ones. *Worked use:* the 10-instruction program has 5 sensitive/privileged instructions
(LGDT, POPF, HLT, SGDT, PUSHF) → 5 exits, time $= 10 + 5(40+20) = 310$.
:::

:::note{#vtx-why title="Why this matters" depth="quick"}
VT-x/AMD-V are why virtualization is cheap today: the Popek-Goldberg gap is closed in silicon, and
hypervisors mostly handle exits efficiently. **Common mistake:** believing VT-x removes all overhead —
exits still cost; the win is correctness plus native speed for innocuous code.
:::

## Memory virtualization I: shadow page tables

:::intuition{#shadow-analogy title="A combined directory" depth="standard"}
The guest keeps its own directory mapping apartment rooms to building wings (GVA → GPA); the host keeps
one mapping wings to real floors (GPA → HPA). Instead of consulting two directories on every access, the
landlord maintains a **combined directory** (GVA → HPA) — the **shadow page table** — so the MMU walks one
table, exactly as in native paging.
:::

:::definition{#shadow-pt term="Shadow page table" depth="standard"}
The **shadow page table** maps the guest's virtual addresses directly to host physical frames: it is the
composition of the guest page table (GVA → GPA) and the host page table (GPA → HPA). The MMU walks the
shadow, so a translation costs the same as native paging: $k+1$ memory accesses for a $k$-level table
($k$ PTE reads + 1 data access). The price: the guest's page-table pages are **write-protected**, so every
guest write to its page table traps and the hypervisor updates the shadow.
:::

:::viz{#viz-shadow spec="os-virtual-machines-containers-shadow" mode="animate" depth="standard"}
:::

::::example{#ex-shadow-walk level="medium" title="Cold-walk access count" depth="standard"}
A guest uses a two-level page table. With a shadow page table, how many memory accesses does one cold
translation take? And with no shadow (the guest PT read directly)?

:::step{why="The shadow mirrors the guest's two levels in host memory: 2 PTE reads + 1 data access."}
Shadow: $k + 1 = 2 + 1 = 3$ accesses.
:::

:::answer
**3 accesses** — identical to native two-level paging. That is why shadow tables were the first practical
memory virtualization: the walk cost is native.
:::
::::

::::example{#ex-shadow-traps level="gate" title="The write-protect tax" depth="standard"}
A demand-paging guest faults 1000 times during a run, and each fault makes the guest OS write one PTE.
How many shadow-update traps does the hypervisor handle?

:::step{why="Every guest PT write hits the write-protected page and traps; the handler updates the shadow PTE."}
1000 faults → 1000 guest PTE writes → **1000 traps**.
:::

:::answer
1000 traps, each costing a hypervisor round-trip plus the shadow update. Frequent PT writes (demand
paging, `fork`, `munmap`) are the shadow table's hidden cost — which is why hardware nested page tables
won.
:::
::::

:::trap{#trap-shadow-cost title="Where the shadow cost hides" depth="standard"}
Shadow tables make *translations* cheap and *page-table updates* expensive. Students quote the walk cost
and forget the write-protect traps. Ask both questions: how many accesses per translation, and how many
traps per guest PT write.
:::

## Memory virtualization II: nested page tables (EPT/NPT)

:::intuition{#ept-analogy title="Two directories consulted by the hardware itself" depth="standard"}
Instead of maintaining a combined directory, the landlord lets the hardware consult both directories on
every access: the tenant's room→wing list, and the building's wing→floor list. No combined copy to keep
in sync — but each lookup now passes through two lists.
:::

:::definition{#ept term="Nested page tables (Intel EPT / AMD NPT / ARM Stage-2)" depth="standard"}
With **nested page tables**, the hardware walks two tables per access: the guest page table (GVA → GPA,
living in guest-physical memory) and the EPT (GPA → HPA). There is **no shadow** and **no write-protect
trap**: the guest writes its own page table freely; the hypervisor only reprograms the EPT when the
guest's physical memory layout changes. The cost is per cold walk: every guest-level PTE read is itself
a guest-physical access, which the hardware translates through the EPT.
:::

:::derivation{#ept-walk-cost of="ept" depth="standard"}
With a $k$-level guest page table and an $m$-level EPT, each guest-level read costs $m$ EPT reads + 1
read of the PTE itself, i.e. $m+1$ accesses; there are $k$ such levels, and the data access pays one more
EPT walk of $m+1$. Total cold-walk accesses:

$$ (k+1)(m+1). $$

For single-level tables ($k = m = 1$): $(1+1)(1+1) = 4$ accesses, versus the shadow's $k+1 = 2$. For
two-level guest + two-level EPT: $9$ accesses, versus the shadow's $3$. A TLB (EPT-tagged, VPID) caches
both tables, so hot translations cost 1 data access either way.
:::

:::viz{#viz-ept spec="os-virtual-machines-containers-ept" mode="animate" depth="standard"}
:::

::::example{#ex-ept-1level level="gate" title="One guest level, one EPT level" depth="standard"}
A guest with a single-level page table runs on a hypervisor with a single-level EPT. How many memory
accesses does one cold translation take, and how does the shadow compare?

:::step{why="Formula: (k+1)(m+1) = (1+1)(1+1) = 4. Shadow: k+1 = 2."}
EPT: EPT read for the PT page (1), guest PTE read (2), EPT read for the data page (3), data (4).
:::

:::answer
**4 accesses** with EPT vs **2** with a shadow page table — but the EPT charges no traps on guest PT
writes, and with the TLB both are 1 access when hot.
:::
::::

::::example{#ex-ept-2level level="medium" title="Two levels each" depth="standard"}
A 64-bit guest uses a 4-level page table; the EPT is 2 levels. Cold-walk accesses? Shadow equivalent?

:::step{why="EPT: (4+1)(2+1) = 15. Shadow mirrors the guest's 4 levels: 4+1 = 5."}
EPT 15 accesses; shadow 5.
:::

:::answer
EPT: **15** cold accesses; shadow: **5**. The gap widens with depth — but again, the shadow pays a trap
on every guest PT write while EPT pays none. This trade is why x86-64 moved to EPT + TLB.
:::
::::

:::table{#nested-vs-shadow title="Shadow page tables vs nested page tables" depth="standard"}
| | Shadow page table | EPT / NPT (nested) |
|:--|:--|:--|
| Cold walk, k-level guest, m-level EPT | $k+1$ accesses | $(k+1)(m+1)$ accesses |
| Guest PT write | **traps** (write-protect) + shadow update | free — ordinary guest memory |
| Hypervisor involvement | every PT change | only GPA→HPA remaps (rare) |
| Extra memory | one shadow table per guest | one EPT per guest (smaller: covers GPA, not GVA) |
| Hot access (TLB) | 1 data access | 1 data access (EPT TLB, VPID-tagged) |
| Used on | early VMware (x86-32) | all modern x86-64 / ARM hypervisors |
:::

:::note{#ept-why title="Why this matters" depth="quick"}
"Memory virtualization" in one line: shadow tables make walks native-speed but tax PT writes; EPT makes
PT writes free but walks longer when cold. Modern hardware (EPT TLB) hides the difference when hot.
**Common mistake:** computing the EPT walk as $k+m+1$ — every guest-level read is *itself* translated
through the EPT, hence $(k+1)(m+1)$.
:::

## Paravirtualization: a guest that knows it is virtual

:::intuition{#para-analogy title="Agreeing on a direct phone line" depth="standard"}
Instead of the guest shouting a forbidden instruction and waiting for the receptionist to emulate it, a
paravirtualized guest has a **direct phone line** to the landlord: explicit, documented **hypercalls**.
The guest OS is modified to use them — so it is no longer "unmodified" — but every call is correct by
construction and can be made cheap (batched, async).
:::

:::definition{#paravirt term="Paravirtualization and hypercalls" depth="standard"}
In **paravirtualization** (Xen's original design) the guest OS is modified so that operations which would
be sensitive instructions become explicit **hypercalls** — deliberate traps to the hypervisor with a
documented API. Hypercalls can batch work (e.g. update 100 PTEs in one call) and use fast I/O paths
(**virtio**: a front-end driver in the guest and a back-end in the hypervisor communicating through
shared ring buffers, instead of emulating a real NIC).
:::

:::viz{#viz-para spec="os-virtual-machines-containers-para" mode="animate" depth="standard"}
:::

::::example{#ex-para-count level="easy" title="Hypercalls instead of traps" depth="quick"}
A guest executes 10 instructions, 3 of them sensitive/privileged. Paravirtualized, each becomes a
hypercall costing 6 extra cycles. Total time?

:::step{why="7 innocuous at 1 cycle + 3 hypercalls at 1+6 = 7 cycles."}
$7 + 3 \times 7 = 28$ cycles.
:::

:::answer
**28 cycles**, slowdown 2.8×, and every hypercall is handled correctly — no silent wrongs, no scanning.
:::
::::

:::table{#techniques title="The four virtualization techniques compared" depth="standard"}
| Technique | Guest modified? | Correct on sensitive non-privileged? | Cost profile |
|:--|:--|:--|:--|
| Trap-and-emulate | No | **No** (silent wrongs) unless ISA is PG-clean | $1 + pT$ per instruction |
| Binary translation | No | Yes (patched to calls) | one scan per block + call per sensitive instr |
| Hardware support (VT-x/AMD-V) | No | Yes (hardware exits on all sensitive) | exit+entry per sensitive instr, native otherwise |
| Paravirtualization | **Yes** | Yes (explicit hypercalls) | hypercall cost, batchable; plus virtio I/O |
:::

**Why this matters:** the table is the whole design space of CPU virtualization; modern hypervisors
combine hardware support (VT-x + EPT) with paravirtualized I/O (virtio) and only paravirtualize where it
pays. **Common mistake:** thinking paravirtualization is obsolete — virtio and enlightened timers are
paravirtualization and they are everywhere.

## I/O virtualization and live migration (completing the picture)

:::definition{#io-virt term="Device virtualization: emulation, passthrough, paravirtual" depth="standard"}
The hypervisor gives each VM virtual devices by one of three models: (1) **emulation** — a software model
of a real device (e.g. an e1000 NIC); simple, portable, slow; (2) **paravirtual (virtio)** — guest
front-end + host back-end over shared rings; fast; (3) **passthrough (SR-IOV)** — the guest drives a
real device directly (the hypervisor just maps its MMIO), fastest but the device is tied to that VM.
Disks and NICs are virtualized this way; interrupts arrive as **posted interrupts** so the CPU does not
exit for every packet.
:::

:::definition{#live-migration term="Live migration" depth="standard"}
**Live migration** moves a *running* VM from one physical host to another with no visible downtime: the
hypervisor copies the VM's memory pages to the destination while the VM runs (dirtying pages are
re-copied), then briefly pauses the VM, transfers the final dirty pages and the VMCS device state, and
resumes it on the new host. It works because all guest-visible state lives in the VMCS and the guest's
memory — both copyable — and the virtual devices are software. A native OS cannot be migrated this way
because its state is smeared across hardware (device registers, firmware) that cannot be copied.
:::

::::example{#ex-live-migration level="medium" title="Why migration is possible only for a VM" depth="standard"}
A running VM is moved from host A to host B. What must be copied, and why can't the same trick move a
bare-metal OS?

:::step{why="All VM state is data: guest memory pages + VMCS (registers, device state). Copy memory (re-copy dirtied pages), then the VMCS, resume on B."}
VM: copy memory + VMCS → resume. No downtime beyond a short pause.
:::

:::step{why="A bare-metal OS's state includes real hardware registers, firmware tables, DMA buffers in devices — not copyable, and the OS is not written to survive its machine being swapped."}
Bare metal: state is in silicon, not in memory — cannot be copied.
:::

:::answer
A VM migrates because the hypervisor owns all its state as copyable data; a native OS cannot. This is
the operational backbone of cloud maintenance (move VMs off a host before servicing it).
:::
::::

## Containers: OS-level virtualization

:::intuition{#ct-analogy title="Rooms in one shared house" depth="standard"}
A VM is a separate house with its own foundation (its own kernel). A container is a room in a shared house:
own door (its own view of processes and files), own meter (its own resource limits) — but the same roof
(the one host kernel) and the same plumbing (the same system calls). That sharing is why containers are
light — and why they isolate less.
:::

:::definition{#container-def term="Container" depth="standard"}
A **container** is a group of processes isolated from the rest of the system by **Linux namespaces**
(each namespace virtualizes one resource: PID, mount, UTS, IPC, network, user, cgroup, time) and limited
by a **cgroup** (control group: CPU, memory, I/O, pids quotas). There is **no hypervisor and no second
kernel** — containers share the host kernel; the isolation is enforced by the kernel checking the
namespace of the calling process on every operation.
:::

### Namespaces: what a container can see

:::definition{#ns-list term="The eight Linux namespaces" depth="standard"}
`pid` — the process IDs the container can see (its own numbering, starting at 1); `mount` — its own
filesystem tree and root (`/`); `uts` — its own hostname and domain name; `ipc` — its own System V IPC
objects and POSIX message queues; `net` — its own network interfaces, IP addresses, routes, firewall;
`user` — its own UID/GID mapping and capabilities (root inside can be an unprivileged user outside);
`cgroup` — its own view of the cgroup tree; `time` — its own boot/monotonic clock offsets.
:::

:::viz{#viz-ns spec="os-virtual-machines-containers-ns" mode="animate" depth="standard"}
:::

::::example{#ex-ns-pid level="medium" title="The same process, two numberings" depth="standard"}
On the host, PIDs 1, 7, 42 are host processes; container "web" owns host PIDs 100 and 101; container "db"
owns host PID 200. What PID does host process 101 appear as inside "web", and can "db" see host PID 100?

:::step{why="Inside web's PID namespace, its processes are renumbered 1, 2, ... in order of creation."}
Host 100 → 1, host 101 → **2** inside web.
:::

:::step{why="db has its own PID namespace containing only its own processes."}
db sees host 100 as **hidden** (it cannot see it at all); db's own process 200 appears as PID 1 in db.
:::

:::answer
101 appears as **PID 2** in web; db **cannot see** host PID 100. `ps` inside a container shows only the
container's processes — that is the PID namespace at work.
:::
::::

Here is a small POSIX program that prints the calling process's namespace IDs — run it twice (in different
containers) and the `pid:[...]` numbers differ:

```c
/* nsview.c — print this process's namespace IDs */
#include <stdio.h>
#include <unistd.h>
int main(void) {
    char buf[256];
    const char *ns[] = {"pid", "mnt", "uts", "net", "user", "ipc"};
    for (int i = 0; i < 6; i++) {
        char path[64];
        snprintf(path, sizeof path, "/proc/self/ns/%s", ns[i]);
        ssize_t n = readlink(path, buf, sizeof buf - 1);
        buf[n > 0 ? n : 0] = 0;
        printf("%s -> %s\n", ns[i], buf);
    }
    printf("pid = %d\n", getpid());
    return 0;
}
```

```text
pid -> pid:[4026531839]
mnt -> mnt:[4026531840]
uts -> uts:[4026531838]
net -> net:[4026531841]
user -> user:[4026531837]
ipc -> ipc:[4026531842]
pid = 1234
```

(The numbers are namespace inode IDs; they differ between containers and match between processes in the
same namespace.)

::::example{#ex-ns-shared level="easy" title="fork() stays in the same namespace" depth="quick"}
A process inside a container calls `fork()`. Does the child get a new PID namespace?

:::step{why="fork/clone without CLONE_NEWPID copies the parent's namespaces — the child shares them."}
No new namespace: both processes show the same /proc/self/ns/pid ID.
:::

:::answer
**No** — namespaces are inherited across `fork()`; only `clone`/`unshare` with the right `CLONE_NEW*`
flag creates a new one. The check below compiles and runs exactly this test.
:::
::::

```c
/* nsfork.c — a fork()ed child shares the parent's PID namespace */
#include <stdio.h>
#include <string.h>
#include <unistd.h>
int main(void) {
    char a[128], c[128];
    int p[2];
    pipe(p);
    if (fork() == 0) {
        ssize_t n = readlink("/proc/self/ns/pid", c, sizeof c - 1);
        c[n > 0 ? n : 0] = 0;
        write(p[1], c, strlen(c) + 1);
        _exit(0);
    }
    ssize_t n = readlink("/proc/self/ns/pid", a, sizeof a - 1);
    a[n > 0 ? n : 0] = 0;
    read(p[0], c, sizeof c);
    printf("pid namespaces identical: %d\n", strcmp(a, c) == 0);
    return 0;
}
```

```text
pid namespaces identical: 1
```

:::note{#ns-why title="Why this matters" depth="quick"}
Namespaces answer "what can this process *name*?" — the isolation is a kernel lookup on every syscall.
**Common mistake:** thinking a container has its own kernel — it does not; `uname` inside a container
still shows the host kernel version.
:::

### cgroups: how much a container may use

:::intuition{#cg-analogy title="The electricity meter with a trip switch" depth="standard"}
Namespaces decide what the apartment can *see*; the cgroup is the *meter with a trip switch*: it counts
the container's CPU, memory, disk and processes, and when a limit is crossed the kernel throttles or
kills — the container cannot talk its way past it.
:::

:::definition{#cgroups term="Control groups (cgroups)" depth="standard"}
A **cgroup** is a kernel mechanism that accounts and limits a group of processes' use of resources.
In cgroup v2, each group has files like `cpu.max` (`"<quota> <period>"` in µs — e.g. `50000 100000` =
50 ms of CPU per 100 ms period), `memory.max` (usage above it → the group is OOM-killed), `pids.max`,
`io.max`, `cpuset.cpus` (pin to cores). The CFS scheduler **throttles** a group that exceeds its quota
until the next period.
:::

:::viz{#viz-cgroup spec="os-virtual-machines-containers-cgroup" mode="animate" depth="standard"}
:::

::::example{#ex-cgroup-quota level="gate" title="What does a 50 ms/100 ms quota deliver?" depth="standard"}
A container has `cpu.max = 50000 100000` (50 ms per 100 ms period) and demands 80 ms of CPU in each of
5 periods. How much CPU does it actually run, how long is it throttled in total, and what fraction of its
demand does it get?

:::step{why="Each period it may run min(demand, quota) = 50 ms; throttled = 80 − 50 = 30 ms."}
Runs 5 × 50 = **250 ms**; throttled 5 × 30 = **150 ms**.
:::

:::step{why="Fraction of demand = 250 / (5 × 80) = 250/400."}
Fraction = **0.625** (62.5 %) — the quota, not the demand, decides.
:::

:::answer
250 ms run, 150 ms throttled, 62.5 % of demand. With 4 CPUs available a quota of 200 000/100 000 would
deliver 2 full cores; 50 000/100 000 is half a core regardless of how idle the host is.
:::
::::

::::example{#ex-cgroup-oom level="easy" title="memory.max and the OOM kill" depth="quick"}
A container has `memory.max = 2 GiB`. Its workload grows to 2.5 GiB. What happens?

:::step{why="Usage above memory.max triggers the kernel's OOM killer for that cgroup."}
The container's process is **killed** (OOM) — the limit is enforced by the kernel, not by the app.
:::

:::answer
OOM kill. Contrast with a VM: a VM's guest cannot exceed its allocated RAM because the hypervisor
gave it exactly that — the limit is structural, not a meter.
:::
::::

:::trick{#trick-cgroup title="Shortcut: quota/period = share of one core" depth="standard"}
`cpu.max = "Q P"` gives the group $Q/P$ of one CPU (e.g. 50000/100000 = 0.5 core). Over $n$ periods it
runs $n \times \min(\text{demand}, Q)$ and is throttled for the rest. *Worked use:* Q = 30 ms, P = 100 ms,
demand 90 ms, 5 periods → runs 150 ms, throttled 300 ms.
:::

### Building a container in code

:::intuition{#build-analogy title="The moving-in checklist" depth="standard"}
Moving into a container is a checklist of ordinary system calls: get new namespaces (`clone` with flags),
switch the filesystem root (`chroot`/`pivot_root`), mount a fresh `/proc`, set the hostname, start the
payload (`execve`) — and from outside, put the group in a cgroup with limits.
:::

:::viz{#viz-docker spec="os-virtual-machines-containers-docker" mode="animate" depth="standard"}
:::

:::note{#build-why title="Why this matters" depth="quick"}
A container is not a new kernel mechanism invented for Docker — it is `clone(2)` flags + `pivot_root(2)`
+ cgroups, all visible in the man pages. **Common mistake:** believing containers use a hypervisor —
they do not; there is no trap-and-emulate, because the kernel is shared and checks namespaces directly.
:::

## VMs vs containers: the trade

:::intuition{#compare-analogy title="Houses vs rooms" depth="standard"}
A VM is a house: own foundation (kernel), own address, own everything — expensive to build, starts slowly,
and a fire inside cannot cross the property line. A container is a room in a well-run building: starts in
seconds, costs almost nothing, but shares the roof — a hole in the roof affects every room.
:::

:::viz{#viz-compare spec="os-virtual-machines-containers-compare" mode="animate" depth="standard"}
:::

:::viz{#viz-density spec="os-virtual-machines-containers-density" mode="animate" depth="standard"}
:::

::::example{#ex-density level="gate" title="How many units fit on a 64 GB host?" depth="standard"}
A host has 64 GB RAM. The hypervisor needs 0.5 GB for itself; each VM wants 4 GB of guest RAM plus 0.15 GB
of hypervisor bookkeeping; each container wants 0.1 GB and shares the kernel (0.5 GB base). How many VMs,
how many containers?

:::step{why="VMs: floor((64 − 0.5) / (4 + 0.15)) = floor(63.5 / 4.15)."}
63.5 / 4.15 = 15.3 → **15 VMs**.
:::

:::step{why="Containers: floor((64 − 0.5) / 0.1) = floor(635) — floating point floor gives 634."}
63.5 / 0.1 = 634 (floor) → **634 containers**.
:::

:::answer
**15 VMs vs 634 containers** — over 40× the density. That ratio is why data centres pack containers;
the VM's extra GBs buy a separate kernel, i.e. isolation.
:::
::::

::::example{#ex-startup level="easy" title="Startup race" depth="quick"}
A VM takes 45 s to boot; a container starts in 0.5 s. How many containers can start in the time one VM
boots?

:::step{why="45 / 0.5 = 90."}
90 containers.
:::

:::answer
**90**. This is why elastic scaling (Kubernetes pods) uses containers, and why cloud bills per second
for them.
:::
::::

:::table{#vm-vs-ct title="VM vs container — the full comparison" depth="standard"}
| Aspect | VM | Container |
|:--|:--|:--|
| What is virtualized | The hardware (CPU, RAM, devices) | The OS's views (namespaces) + limits (cgroups) |
| Kernel | One per VM | Shared with the host |
| Isolation | Hardware-level, strong | OS-level, weaker (shared kernel attack surface) |
| Startup | Tens of seconds (boots an OS) | Under a second (fork + exec) |
| Memory per unit | GBs (whole guest RAM) | MBs (app only) |
| Density | Tens per host | Hundreds–thousands per host |
| Image size | GBs (whole OS) | MBs (app + libs) |
| Best for | Different OSes, strong isolation, legacy | Microservices, scaling, CI/CD, same-OS workloads |
| Typical deployment | Cloud IaaS, laptops, servers | Cloud PaaS, Kubernetes, dev environments |
:::

:::note{#compare-why title="Why this matters" depth="quick"}
The rule: **VM = virtual hardware with its own kernel; container = OS-level isolation with a shared
kernel.** Clouds nest them — VMs at the trust boundary, containers inside. **Common mistake:** "containers
are always better" or "VMs are obsolete" — they answer different questions (isolation vs density).
:::

## Common mistakes

- Thinking trap-and-emulate fails because of the traps — traps are handled correctly; it fails on
  **sensitive non-privileged** instructions that never trap (Popek-Goldberg violation).
- Charging the trap/exit cost to every instruction; only sensitive/privileged ones pay it (overhead
  $1 + pT$).
- Computing the EPT cold walk as $k + m + 1$; every guest-level read is itself EPT-translated, so it is
  $(k+1)(m+1)$.
- Forgetting the shadow page table's write-protect traps on guest PT writes — the cost hides in PT
  updates, not in translations.
- Calling KVM a type 2 hypervisor (the hypervisor is the kernel module = type 1; QEMU is the user-space
  device model).
- Believing a container has its own kernel or is a small VM — it shares the host kernel; isolation comes
  from namespaces, limits from cgroups.
- Thinking namespaces limit resources — they only isolate *views*; cgroups set the limits.
- "Containers are always better than VMs" (or the reverse): they trade isolation for density; the right
  answer depends on the trust boundary.

## Practice

Our own questions in GATE formats (this lesson is beyond the GATE syllabus, so these practise the same
reasoning the exam applies to paging and traps):

:::practice{id="nx-os-06-04-q01" depth="standard"}
:::

:::practice{id="nx-os-06-04-q02" depth="standard"}
:::

:::practice{id="nx-os-06-04-q03" depth="standard"}
:::

:::practice{id="nx-os-06-04-q04" depth="standard"}
:::

:::practice{id="nx-os-06-04-q05" depth="standard"}
:::

:::practice{id="nx-os-06-04-q06" depth="standard"}
:::

:::practice{id="nx-os-06-04-q07" depth="standard"}
:::

:::practice{id="nx-os-06-04-q08" depth="standard"}
:::

:::practice{id="nx-os-06-04-q09" depth="standard"}
:::

:::practice{id="nx-os-06-04-q10" depth="standard"}
:::

:::practice{id="nx-os-06-04-q11" depth="standard"}
:::

:::practice{id="nx-os-06-04-q12" depth="standard"}
:::

:::practice{id="nx-os-06-04-q13" depth="standard"}
:::

:::practice{id="nx-os-06-04-q14" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- A **VM** presents a complete hardware interface run by a **hypervisor (VMM)**; host = real machine,
  guest = the VM's OS and apps, de-privileged to ring 1.
- **Three requirements:** fidelity, isolation/safety, performance. **Popek-Goldberg:** trap-and-emulate
  runs an unmodified guest iff every sensitive instruction is privileged — the 32-bit x86 (17 such
  instructions) failed this.
- **Hypervisor types:** 0 = firmware, 1 = bare-metal (ESXi, Xen, Hyper-V, KVM), 2 = hosted (VirtualBox,
  QEMU user mode).
- **Trap-and-emulate:** innocuous instructions run natively; privileged ones trap. Overhead
  $= 1 + pT$ (slowdown factor). Sensitive *non-privileged* instructions fail **silently** — the real
  danger.
- **Binary translation:** scan each basic block once, patch sensitive instructions into calls, cache the
  translated block; cost $= n + r(n + s(c-1))$ over $r$ runs.
- **VT-x/AMD-V:** VMX root (hypervisor) vs non-root (guest); every sensitive instruction in non-root
  causes a VM exit + entry — correct by construction, exits = sensitive instructions executed.
- **Memory virtualization:** shadow page tables (GVA→HPA, walk = $k+1$ accesses, but a write-protect trap
  per guest PT write) vs nested page tables / EPT (hardware walks GVA→GPA→HPA, cold walk =
  $(k+1)(m+1)$ accesses, no traps; TLB makes hot accesses 1).
- **Paravirtualization:** modified guest issues hypercalls (batchable) and virtio split drivers; correct
  by construction, cheapest per event.
- **Containers** = namespaces (pid, mount, uts, ipc, net, user, cgroup, time — what you can *see*) +
  cgroups (cpu.max, memory.max, pids.max… — what you may *use*); no hypervisor, shared kernel; built with
  `clone(CLONE_NEW*)` + `pivot_root` + cgroup.
- **VM vs container:** VM = own kernel, strong isolation, GBs, seconds to boot, tens per host; container
  = shared kernel, OS-level isolation, MBs, sub-second start, hundreds per host. Clouds nest containers
  inside VMs.
:::
