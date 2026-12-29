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

A small company has three computers: one for the website, one for the mail and one for the accounts. Each is busy about 10 % of the time. Why not put all three on one machine? Because the mail program needs another version of the system than the website, and if one is broken into, the others should be safe.

What if one real computer could *pretend* to be three? Each program would have "its own" computer, and only one would have to be bought. This is what every cloud provider does today.

:::why{#why-virtualization}
- **The problem:** computers stand idle most of the time, but programs should not get in each other's way.
- **The obvious way:** one computer per task. Safe, but expensive, and it wastes power.
- **A first idea:** one computer whose hardware is imitated in software, once per guest. These are **virtual machines**. Each has its own operating system.
- **A lighter idea:** share one kernel, but let each group of processes see only its own things. These are **containers**.
:::

:::viz{#story-computers-viz spec="os-story-computers" mode="animate"}
:::

:::terms{#terms-virtualization}
- **Virtual machine (VM):** a computer that exists only in software.
- **Host / guest:** the real computer / the system that runs inside the VM.
- **Hypervisor (VMM):** the program that creates and controls the VMs.
- **Privileged instruction:** one that only the kernel may use. In user mode it traps.
- **Container:** a group of processes with its own view of the system, on the same kernel.
- **Namespace / cgroup:** what a container can *see* / how much it may *use*.
:::

:::world{#world-virtualization}
- **The cloud:** when you rent a server from Amazon, Google or Microsoft, you normally get a VM.
- **Windows and Linux together:** programs such as VirtualBox run a second system in a window.
- **Docker:** starts a container in about a second, with everything a program needs in it.
- **Online judges:** your solution runs in a closed box, so that a wrong or nasty program can do no harm.
:::

**The path.** What a VM is, and what a hypervisor must guarantee. How the guest is kept in the belief that it owns the machine: trap and emulate, binary translation, help from the CPU. How memory is translated twice. Then containers, namespaces and cgroups, and when to use which. This lesson goes beyond the GATE syllabus.

## Where this fits

- **You can already:** follow a translation through the page table and the TLB ([paging](lesson:paging), [TLB](lesson:tlb)), and explain a trap and kernel mode (Chapter 1).
- **What is new:** the same trick is used one storey higher. The OS gave each *process* its own memory. The hypervisor gives each *operating system* its own "physical" memory.
- **And containers:** here nothing is translated twice. The kernel simply shows each group of processes a different view.

## What a virtual machine is

:::intuition{#vm-analogy title="Ten apartments in one building" depth="standard"}
What does an operating system expect when it starts? A CPU, some memory, a disk, a network card. It has no way to ask whether they are "real". So if some program *answers like* this hardware, the OS is content.

- The system that is fooled in this way is the **guest**.
- The program that does the fooling is the **hypervisor**, also called virtual machine monitor (VMM).
:::

:::definition{#vm-def term="Virtual machine, host, guest, hypervisor" depth="standard"}
A **virtual machine (VM)** offers everything that a complete computer offers, CPU, memory and devices, but it is made by software on another computer.

- **Host:** the real machine with its hypervisor.
- **Guest:** the operating system in the VM, with its programs.
- **Hypervisor (VMM):** the layer in between. It shares out the real hardware. Whatever the guest does that would touch real hardware, the hypervisor catches and carries out on the *virtual* hardware.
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
Is it worth your time if GATE does not ask it directly? Yes, because it is Chapter 5 once more: a table that translates a guest's addresses is a page table with one more step. If you understand it here, you have understood paging.

**Common mistake:** "a VM is a program that runs Windows". The VM is the whole imitated *computer*. Windows is just the software on it.
:::

## Why virtualize at all

:::intuition{#why-virtualize title="One busy machine instead of ten idle ones" depth="standard"}
Look at the bill of the small company. Three computers, each busy 10 % of the time, but all three need electricity, cooling and space, day and night. One computer with three VMs is busy about 30 % and does the same work. Saving money was the first reason for all this. The safety of separate machines should stay.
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

**Why this matters:** "one address space per process" and "one machine per VM" are the same idea in two sizes. If you can think in two layers of translation, a question about one layer is easy.

**Common mistake:** believing that the separation comes by itself. The hypervisor has to **enforce** it, at every step. How, is the next section.

## The three requirements, and the Popek-Goldberg theorem

:::intuition{#req-analogy title="A good landlord keeps three promises" depth="standard"}
What must we demand from a good imitation?

- **It behaves the same:** the guest's programs give the same results as on a real machine (**fidelity**).
- **It is safe:** no guest can get at the hypervisor or at another guest (**safety**).
- **It is fast:** most instructions run directly on the CPU, without help (**efficiency**).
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
**If every sensitive instruction is privileged, it works.** Let the guest's kernel run in user mode. Each sensitive instruction then traps to the hypervisor, which carries it out on the virtual machine. All other instructions do not depend on the privileged state, so they can run directly. Every instruction has the right effect, and the guest need not be changed.

**If one is not, plain trap-and-emulate fails.** This instruction does not trap in user mode. It runs silently, and its result depends on the real state and not on the virtual one. The guest gets a wrong result, and the hypervisor is never asked. Other methods are needed: rewriting the code before it runs, or help from the hardware. ∎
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
Where does the hypervisor itself run? There are three possibilities: built into the machine's firmware (**type 0**), directly on the hardware in the place of an operating system (**type 1**, used in data centres), or as a normal program on your usual system (**type 2**, like VirtualBox on your laptop).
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
The main trick is simple. Let the guest's kernel run **without** kernel rights.

- Normal instructions run directly on the CPU, at full speed.
- When the guest tries a privileged one, the CPU traps, as it does for any program that has no right to it.
- The trap lands in the hypervisor. It looks at what the guest wanted, does it **for the virtual machine**, and lets the guest go on.

The guest never notices.
:::

:::definition{#trap-emulate term="Trap-and-emulate" depth="standard"}
**Trap-and-emulate** runs the guest de-privileged (guest OS at ring 1, hypervisor at ring 0). Innocuous
instructions execute natively at full speed. Privileged instructions trap to the hypervisor, which
emulates their effect on the virtual machine and resumes the guest. On an ISA where every sensitive
instruction is privileged (Popek-Goldberg), this runs the guest correctly and unmodified.
:::

:::viz{#viz-trap spec="os-virtual-machines-containers-trap" mode="animate" depth="standard"}
:::

**Try it: who does the work?** Choose what the guest does, and follow the bar from one part to the other.

:::machine{#fig-trap spec="os-06-trap" depth="quick"}
:::

- **A normal instruction** never leaves the guest. It runs at full speed.
- **Interrupts off:** the hardware refuses, and the hypervisor changes only a note about this guest.
- **A system call** costs two traps, although the guest's kernel does the work.
- **POPF on an old processor** does not trap. That is the one case that breaks the whole idea.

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
But what if a forbidden instruction does *not* trap? Then the hypervisor must find it **before** it runs. Think of a translator who reads a page, replaces the few dangerous words and gives you the new page. The clever part is to keep the translated page: when it is needed again, nothing has to be translated.
:::

:::definition{#bin-translation term="Binary translation (VMware's technique)" depth="standard"}
**Binary translation** reads each **basic block** of the guest's kernel code before it runs.

- Sensitive instructions are replaced by calls to the hypervisor.
- All others stay as they are.
- The result is kept in a **cache** of translated blocks.

The first run of a block pays for the reading. Every later run takes the block from the cache and is nearly as fast as normal code. Only the replaced instructions still cost a call.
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
Later the CPU makers helped. They gave the processor a second pair of modes: one for the hypervisor (**VMX root**) and one for guests (**VMX non-root**). In the guest mode, the hypervisor can have every sensitive action stopped. The CPU then leaves the guest (a **VM exit**), the hypervisor deals with it, and the guest goes on (**VM entry**).
:::

:::definition{#vtx term="VT-x / AMD-V hardware virtualization" depth="standard"}
With Intel VT-x (AMD-V is similar):

- **VMXON** switches the feature on. The hypervisor runs in root mode.
- **VMLAUNCH / VMRESUME** start or continue the guest in non-root mode.
- A sensitive action in the guest causes a **VM exit**. The reason is written into the **VMCS**, the control structure of this VM.
- The hypervisor handles it and returns with a **VM entry**.

So the Popek-Goldberg condition can be met by the hardware, and no code has to be rewritten.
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
Now memory. The guest has a page table and believes that it leads to real frames. In truth, the guest's "physical" memory is itself imaginary. So there are two steps: guest virtual → guest physical → real.

Two steps at every access would be slow. So the hypervisor works out the result of both in advance and writes it into **one** table, the **shadow page table**. The CPU uses only this one.
:::

:::definition{#shadow-pt term="Shadow page table" depth="standard"}
The **shadow page table** leads directly from guest virtual addresses (GVA) to real frames (HPA). It joins the guest's table (GVA → GPA) with the host's (GPA → HPA).

- **A walk costs the same as without a VM:** $k+1$ memory accesses with $k$ levels.
- **The price** comes when the guest changes its page table. Its table pages are **write-protected**, so each such write traps, and the hypervisor corrects the shadow table.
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
The other way is to let the **hardware** go through both tables. Then nothing has to be kept in step, and the guest may change its table as it likes. The price is paid at a TLB miss: for every step in the first table, a whole walk through the second one is needed.
:::

:::definition{#ept term="Nested page tables (Intel EPT / AMD NPT / ARM Stage-2)" depth="standard"}
With **nested page tables**, the hardware uses two tables: the guest's (GVA → GPA) and the host's (GPA → HPA, called EPT by Intel).

- **No shadow table, no trap** when the guest writes to its page table.
- The hypervisor changes the EPT only when the guest's physical memory itself changes.
- **The price** is a longer walk after a TLB miss. Each entry of the guest's table lies at a guest-physical address, and that must be translated through the EPT first.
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
Until now we fooled the guest. What if we simply **tell it the truth**? If the guest knows that it runs in a VM, it does not have to try forbidden things and be caught. It can ask the hypervisor directly, and it can ask for many things at once. For this the guest's kernel must be changed.
:::

:::definition{#paravirt term="Paravirtualization and hypercalls" depth="standard"}
In **paravirtualization** (known from Xen) the guest's kernel is changed. In place of sensitive instructions it makes **hypercalls**, which are system calls to the hypervisor.

- One call can do much, for example change 100 page-table entries.
- Devices can be made for this purpose. With **virtio**, a driver in the guest and one in the host pass requests through shared memory. No real network card has to be imitated.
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
A VM needs a disk and a network card too. There are three ways:

1. **Emulation:** a real card is imitated in software. Every guest has a driver for it, but it is slow.
2. **Paravirtual (virtio):** a driver that knows about the VM. Fast.
3. **Passthrough:** the guest gets a real device for itself. Fastest, but the VM is then tied to this machine. With SR-IOV, one card can appear as several.

With **posted interrupts**, the CPU can deliver interrupts to the guest without an exit each time.
:::

:::definition{#live-migration term="Live migration" depth="standard"}
**Live migration** moves a *running* VM to another computer, and its users hardly notice.

1. Copy all memory pages while the VM keeps running.
2. Copy again those that were changed in the meantime. Repeat until only a few are left.
3. Stop the VM for a moment. Copy the last pages, the CPU state and the state of the virtual devices.
4. Continue on the new computer.

It is possible because the whole state of a VM is just data that the hypervisor can read. The state of real hardware cannot be copied so easily.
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
Three VMs mean three complete operating systems in memory. But often all three are the same Linux! Do we need three kernels? If the programs only have to be **kept apart**, one kernel can do that: it shows each group its own processes, its own files and its own network.

A **container** is such a group. It starts fast and needs little memory. But all containers depend on the same kernel.
:::

:::definition{#container-def term="Container" depth="standard"}
A **container** is a group of processes that is

- **separated by namespaces:** the kernel shows it only its own processes, files, network and so on;
- **limited by a cgroup:** how much CPU, memory and I/O it may use.

There is **no hypervisor and no second kernel**. All containers use the kernel of the host. At each system call, the kernel looks up the namespaces of the calling process.
:::

### Namespaces: what a container can see

:::definition{#ns-list term="The eight Linux namespaces" depth="standard"}
- **`pid`:** its own process numbers, beginning with 1.
- **`mount`:** its own file tree with its own root `/`.
- **`uts`:** its own host name.
- **`ipc`:** its own message queues and shared memory.
- **`net`:** its own network interfaces, addresses and routes.
- **`user`:** its own user numbers. *root* inside can be an ordinary user outside.
- **`cgroup`:** its own view of the cgroup tree.
- **`time`:** its own offsets for the system clocks that count from the start.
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
A container that sees only itself can still use up all the memory of the computer. So there is a second tool. A **cgroup** measures what the group uses, like an electricity meter, and it has a limit. Too much CPU: the group is slowed down. Too much memory: the kernel ends one of its processes.
:::

:::definition{#cgroups term="Control groups (cgroups)" depth="standard"}
A **cgroup** measures and limits what a group of processes uses. In version 2, each group is a folder with files:

- `cpu.max`: "quota period" in µs. `50000 100000` means 50 ms of CPU in every 100 ms. When it is used up, the group **waits** for the next period.
- `memory.max`: if the group needs more and nothing can be freed, processes in it are killed.
- `pids.max`, `io.max`: number of processes, disk traffic.
- `cpuset.cpus`: which cores it may use.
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
There is no system call "make a container". It is put together from calls you already know: `clone` with flags for the new namespaces, a new root directory, a fresh `/proc`, a host name, limits in a cgroup, and at the end `execve`. That is what Docker does for you.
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
When do you take which? Ask what you need most.

- **Strong separation**, or a different operating system: a **VM**. Whoever breaks out of the guest's kernel still stands in front of the hypervisor.
- **Fast starts and many copies** of programs you trust: a **container**. But a hole in the one kernel affects all of them.

Often both are used: containers inside VMs.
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

:::table{#radar title="GATE radar: virtual machines and containers" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | **0** — no GATE question (1991–2026, whole bank) asks about VMs, hypervisors or containers; this lesson is `scope: beyond` |
| Why it is in the course then | The complete OS course covers it; the GATE link is the paging/virtual-memory model (chapter 5–6) that VMs extend with a second translation layer |
| What the practice set tests | Trap-and-emulate counts and overhead, Popek-Goldberg classification, hypervisor types, VT-x exits, shadow vs EPT walk costs, namespaces, cgroup quotas, VM-vs-container density |
| Patterns | 14 practice questions (MCQ/MSQ/NAT), nx-os-06-04-q01…q14 |
:::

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
