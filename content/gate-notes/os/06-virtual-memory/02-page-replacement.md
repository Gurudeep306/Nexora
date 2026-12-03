---
id: page-replacement
subject: os
chapter: virtual-memory
title: "Page replacement: FIFO, OPT, LRU, clock and Belady's anomaly"
order: 2
prerequisites: []
pyq_topics: [os/virtual-memory]
est_minutes: 90
difficulty: core
status: published
needs_review: false
sources:
  - "Nexora's own text, examples and animations; every trace, fault count and Belady curve is computed by content/gate-notes/_checks/os/oslib_c6_02.py and re-checked in ch6_l02_page-replacement.py (the C program is compiled with gcc there)."
  - "Silberschatz, Galvin, Gagne, Operating System Concepts, 10th ed., Chapter 9 (9.4 demand paging: FIFO 9.4.2, optimal 9.4.3, LRU 9.4.4, LRU approximations 9.4.5, counting-based 9.4.6, Belady's anomaly, page buffering, stack algorithms)."
  - "Tanenbaum, Bos, Modern Operating Systems, 4th ed., Section 3.4 (page replacement: optimal, NRU, FIFO, second chance, clock, LRU, WSClock; Belady's anomaly and stack algorithms)."
  - "Stallings, Operating Systems: Internals and Design Principles, 9th ed., Chapter 8 (8.4 virtual memory: replacement policies FIFO/LRU/clock, page buffering, Belady's anomaly)."
  - "Arpaci-Dusseau, Operating Systems: Three Easy Pieces, Chapters 22-23 (beyond FIFO: LRU, clock, dirty pages; the stack property)."
  - "PYQs: src/gate/questions.json, 25 os/virtual-memory questions on page replacement (1992-2026), ids in the GATE radar; verified solutions in src/gate/solutions; every key re-derived in ch6_l02_page-replacement.py."
updated: "2026-12-03"
---

Picture a small hotel with three rooms and a long queue of guests, each wanting a different room
number. When all three rooms are full and a new guest arrives, the manager must throw someone out to
make space. **Which guest should be thrown out?** Throw out the wrong one and the hotel earns a bad
name — the same guest keeps coming back and every arrival becomes an eviction. Throw out the right one
and the hotel runs smoothly for as long as possible. That choice is **page replacement**, and it is the
single most-asked numerical topic in GATE's virtual-memory questions: given a **reference string** (the
sequence of pages a program touches) and a fixed number of **frames** (physical memory slots), count
the **page faults** under FIFO, OPT, LRU, clock and friends — and know when adding frames makes things
*worse* (Belady's anomaly).

This lesson builds every replacement algorithm from the reference-string model, animates each one frame
by frame on a running example, proves the two facts GATE loves (OPT is unbeatable, and stack algorithms
like LRU never show Belady's anomaly), and then walks through all 25 page-replacement PYQs with their
own animated walkthroughs.

## Where this fits

This lesson assumes the demand-paging model of the virtual-memory chapter: a page fault occurs when the
CPU references a page not in main memory, the OS finds a free frame or evicts one, reads the page from
disk, and restarts the instruction. Everything here happens **inside that eviction step**. Later lessons
of this chapter use these algorithms: the thrashing lesson studies what happens when the replacement
rate explodes, and the replacement lab lets you type your own reference string and watch all of these
algorithms run. Chapter 5's paging and TLB lessons supply the address translation that produces the
reference string in the first place.

:::table{#radar title="GATE radar: page replacement" depth="quick"}
| What | Detail |
|:--|:--|
| PYQs mapped to this lesson | 25 (1992 ×2, 1993, 1994, 1995, 1996, 2001, 2002, 2007 ×3, 2009, 2010, 2012, 2014 ×3, 2015, 2016 ×2, 2017, IT-2008, 2022, 2023, 2025 ×2) |
| Marks | 12 one-mark, 13 two-mark; 5 NAT, 18 MCQ, 1 MSQ, 1 matching, 2 descriptive |
| Pattern 1 | Count faults on a reference string under FIFO / LRU / OPT (3–5 frames): 1993, 2007-82/83, 2012, 2014-1/3, 2022, IT-2008 |
| Pattern 2 | Belady's anomaly — which policies can show it: 1992, 1995, 2001, 2007-56, 2009, 2016-2, 2017 |
| Pattern 3 | Fault-count shortcuts: forward+reverse (2010), cyclic strings (2014-2, 2016-1), array sweeps (2023), fault rate (2022) |
| Pattern 4 | Identify the policy from a frame trace: 2025-2 |
| Pattern 5 | Concept questions: heavily-used page evicted (1994), OPT's rule (2002), LRU list trace (1996), modified OPT (2025-1) |
| What examiners test | Drawing the frame table correctly, hit vs fault, the victim each algorithm picks, that OPT needs the future, that LRU/OPT are stack algorithms (no Belady), FIFO's anomaly, 2n−f and cyclic-string counts |
:::

## The setting: reference string, frames, hits and faults

:::intuition{#ref-string-intuition title="A queue of room requests" depth="standard"}
Forget the hardware for a moment. A program's memory life is just a **sequence of page numbers** it
touches: 1 2 3 4 1 2 5 1 2 3 4 5. Main memory gives the process a fixed number of **frames** — say 3
slots. Walk the sequence: whenever the requested page is already in a slot, nothing happens (a **hit**).
Whenever it is not, the OS must load it — a **page fault** — and if all slots are full, some resident
page must be **evicted** (the **victim**) to make room. The whole lesson is about choosing the victim
well, and the reference string plus the frame count is all the information a question gives you.
:::

:::definition{#ref-string term="Reference string, frames, hit, fault" depth="standard"}
The **reference string** is the ordered list of page numbers a process references. Main memory allocated
to the process holds $n$ **frames**. Walking the string left to right: if the referenced page is in some
frame, it is a **hit**; otherwise a **page fault** occurs, the page is loaded into a frame (evicting a
victim if no frame is free), and the walk continues. The **page-fault rate** is faults divided by the
number of references. GATE always starts with empty frames unless it says otherwise.
:::

**Why it matters in GATE:** every numeric question in this lesson is exactly "run this string through
this algorithm with $n$ frames and count". There is no other hidden state. *Common mistake:* counting a
load into a free frame as anything other than a fault — it is a fault (the page was not in memory); only
the eviction is optional.

:::trick{#trick-table title="The frame table is the whole answer" depth="standard"}
Draw a table with one column per reference and one row per frame. Fill it left to right; mark F/H under
each reference. In GATE you have ~2 minutes per mark, so keep the table tiny: write only the pages, one
frame per row, and let the algorithm's rule decide the victim. *Worked use:* the running example below
fills a 3×12 table in under a minute and gives 9 faults for FIFO. The rule that saves the most time:
**the first $n$ distinct pages always fault** (frames start empty), so mark those F without thinking.
:::

::::example{#ex-faults-basic level="easy" title="Hits and faults by hand" depth="quick"}
Reference string 4, 1, 4, 2, 4 with 2 frames, initially empty. Count hits and faults under ANY policy.

:::step{why="Frames start empty, so the first two distinct pages fault no matter what."}
4 faults (frame holds 4), 1 faults (frames hold 4, 1).
:::

:::step{why="4 is resident: hit. 2 is not: fault, and a victim must leave — but the fault count does not depend on which victim."}
4 hit, 2 fault. Then 4: is it still resident? Under any policy the frames hold {4,2} or {1,2}…
:::

:::step{why="The last 4 hits only if 4 was not evicted; with 2 frames the victim of the 2-fault decides. Count faults: 4, 1, 2 fault = 3 faults minimum; the final 4 may add a 4th."}
So the answer depends on the policy — exactly why the policy matters. With LRU (evict 1 at the 2-fault): frames {4,2}, final 4 is a HIT → 3 faults. With a policy that evicts 4: 4 faults.
:::

:::answer
3 faults under LRU (hits on references 3 and 5), 4 under a policy that evicts page 4. The hit/fault
pattern is policy-dependent; the first-2-distinct rule is not.
:::
::::

:::definition{#fault-rate term="Page-fault rate" depth="standard"}
The **page-fault rate** is $\frac{\text{page faults}}{\text{memory references}}$. GATE 2022 asks for it
rounded to one decimal: with 9 faults in 16 references, $9/16 = 0.5625$, which rounds to **0.6**.
:::

:::note{#recap-setting title="Recap" depth="quick"}
A reference string plus $n$ empty frames fully determines a run. First $n$ distinct pages always fault.
Keep a small frame table; mark F/H per reference; the policy only decides the victim.
:::

## FIFO: first-in-first-out

:::intuition{#fifo-intuition title="The queue at the counter" depth="standard"}
FIFO is the rule of a simple queue: whoever has been in memory the **longest** leaves first, no matter
how useful they are. It is fair by arrival time and blind to use — which is precisely its weakness, and
precisely why GATE pairs it with Belady's anomaly below.
:::

:::definition{#fifo-def term="FIFO page replacement" depth="standard"}
**FIFO** keeps the resident pages in a queue in order of loading. On a fault with all frames full, the
**oldest-loaded** page (the queue head) is the victim. Hits do **not** change the queue — a hit does not
make a page "newer".
:::

Our running example for the whole lesson: reference string $R = 1\,2\,3\,4\,1\,2\,5\,1\,2\,3\,4\,5$
(12 references) with 3 frames.

:::viz{#fifo-viz spec="os-page-replacement-fifo" mode="animate" depth="standard"}
:::

:::table{#fifo-table title="FIFO on the running example, 3 frames" depth="standard"}
| ref | 1 | 2 | 3 | 4 | 1 | 2 | 5 | 1 | 2 | 3 | 4 | 5 |
|:--|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| page | 1 | 2 | 3 | 4 | 1 | 2 | 5 | 1 | 2 | 3 | 4 | 5 |
| F1 | 1 | 1 | 1 | 4 | 4 | 4 | 5 | 5 | 5 | 5 | 5 | 5 |
| F2 | | 2 | 2 | 2 | 1 | 1 | 1 | 1 | 1 | 3 | 3 | 3 |
| F3 | | | 3 | 3 | 3 | 2 | 2 | 2 | 2 | 2 | 4 | 4 |
| F/H | F | F | F | F | F | F | F | H | H | F | F | H |
:::

:::note{#fifo-gate title="Why this matters in GATE" depth="quick"}
GATE 1993, 2010, 2012 and 2015 all count FIFO faults from exactly this table. **Common mistake:** on a
hit, "refreshing" the page's position as if it were re-loaded — FIFO's queue is the load order, and a
hit changes nothing. Another: evicting the most recently loaded page (that is LIFO, not FIFO).
:::

:::trap{#trap-fifo-queue title="A hit does not refresh FIFO order" depth="standard"}
In the table above, references 8 and 9 (pages 1 and 2) are hits, yet page 1 is still evicted at reference
10 because it was loaded at reference 5 — the oldest. Students who refresh on hits get a different
victim and a different count. Only LRU (and clock, via the reference bit) react to hits.
:::

::::example{#ex-fifo-3 level="easy" title="FIFO, 3 frames" depth="quick"}
Run $R$ with 3 frames under FIFO and count faults.

:::step{why="First three distinct pages fill the free frames: faults 1, 2, 3."}
Frames after ref 3: 1, 2, 3 (1 oldest).
:::

:::step{why="Ref 4 faults; victim is the oldest loaded page, 1. Refs 5, 6 fault (victims 2, 3); ref 7 faults (victim 4)."}
Faults at refs 1–7. Refs 8, 9 (pages 1, 2) are now hits because 1 and 2 were reloaded at refs 5 and 6.
:::

:::step{why="Ref 10 (page 3) faults (victim 1, the oldest again), ref 11 (page 4) faults (victim 2); ref 12 (page 5) hits."}
Faults at 1, 2, 3, 4, 5, 6, 7, 10, 11.
:::

:::answer
**9 faults out of 12** (fault rate $9/12 = 0.75$).
:::
::::

::::example{#ex-fifo-4 level="medium" title="Same string, 4 frames — more frames, more faults" depth="standard"}
Run $R$ with 4 frames under FIFO. Count faults, and compare with the 3-frame run.

:::step{why="Refs 1–4 fill the frames: 1, 2, 3, 4. Refs 5, 6 (pages 1, 2) are hits."}
Hits at 5, 6 — the extra frame changed these from faults to hits.
:::

:::step{why="Ref 7 (page 5) faults, victim 1; ref 8 (page 1) faults again, victim 2; ref 9 (page 2) faults, victim 3; ref 10 (page 3) faults, victim 4."}
Faults at 7, 8, 9, 10.
:::

:::step{why="Refs 11, 12 (pages 4, 5): 4 faults (victim 5), 5 faults (victim 1)."}
Faults at 11, 12.
:::

:::answer
**10 faults with 4 frames, against 9 with 3 frames.** More memory, more faults — this is Belady's
anomaly, previewed here and proved in its own section below.
:::
::::

## Optimal replacement (OPT)

:::intuition{#opt-intuition title="The manager with the booking diary" depth="standard"}
If the hotel manager could see the future — the full list of room requests for the week — the best rule
is obvious: when a new guest arrives and all rooms are full, evict the guest who will **not be needed
again for the longest time**. That guest costs nothing to remove (they are leaving soonest anyway) and
frees a room for as long as possible. That is OPT. It is unbeatable, but it needs the future — which a
real OS does not have. GATE still asks it constantly, because it is the yardstick every real policy is
measured against.
:::

:::definition{#opt-def term="Optimal (OPT) page replacement" depth="standard"}
On a fault with all frames full, **OPT** evicts the resident page whose **next use in the reference
string is furthest in the future**; a page never used again counts as "furthest possible" and is the
first choice. Ties are broken arbitrarily (any tied choice is optimal).
:::

:::viz{#opt-viz spec="os-page-replacement-opt" mode="animate" depth="standard"}
:::

:::theorem{#opt-minimal name="OPT has the fewest faults of any algorithm" depth="standard"}
For any reference string and any frame count, no replacement algorithm has fewer page faults than OPT.
:::

:::proof{#opt-minimal-proof of="opt-minimal" depth="standard"}
Proof idea (exchange argument): suppose some algorithm A beats OPT on a string. Look at the first
reference where A's resident set differs from OPT's. A must have evicted a page $x$ that OPT keeps, so
$x$ is referenced again later; OPT evicts some page $y$ that is needed no earlier than $x$. Swapping the
roles — A evicts $y$ instead of $x$ — leaves A with a resident set that is at least as good as OPT's at
every later reference (a standard induction on the remaining string). So A's fault count cannot be
below OPT's. The formal statement needs care with ties, but the idea is exactly this: evicting the page
needed furthest away can never force an extra fault later.
:::

**Why it matters in GATE:** OPT's count is the lower bound in every comparison question (2007, 2012,
2014, 2016). *Common mistake:* thinking OPT evicts the page "not used for the longest time in the
**past**" — that is LRU's rule (GATE 2002 tests exactly this distinction).

::::example{#ex-opt-run level="medium" title="OPT on the running example, 3 frames" depth="standard"}
Run $R$ with 3 frames under OPT, naming the victim at every fault.

:::step{why="Refs 1–3 fill frames: 1, 2, 3. Ref 4 (page 4) faults; next uses: 1→5, 2→6, 3→10, so evict 3 (furthest)."}
Frames: 1, 2, 4. Refs 5, 6 hit.
:::

:::step{why="Ref 7 (page 5) faults; next uses: 1→8, 2→9, 4→11, so evict 4."}
Frames: 1, 2, 5. Refs 8, 9 hit.
:::

:::step{why="Ref 10 (page 3) faults; next uses: 1→never, 2→never, 5→12 — never is furthest, evict 1 (tie with 2, either is optimal)."}
Frames: 3, 2, 5. Ref 11 (page 4) faults; next uses: 3→never, 2→never, 5→12; evict 3. Frames: 4, 2, 5.
:::

:::step{why="Ref 12 (page 5) hits."}
Faults at refs 1, 2, 3, 4, 7, 10, 11.
:::

:::answer
**7 faults** (fault rate $7/12 \approx 0.58$) — against FIFO's 9 and LRU's 10 on the same string. The
victims were 3, 4, 1, 3.
:::
::::

::::example{#ex-opt-count level="gate" title="OPT fault count without drawing everything (GATE 2014-1 pattern)" depth="standard"}
Reference string 1, 2, 3, 4, 2, 1, 5, 3, 2, 4, 6 with 3 empty frames under OPT. Count the faults.

:::step{why="Refs 1, 2, 3 fill the frames. Ref 4 faults: next uses 1→6, 2→5, 3→8, so evict 3 (furthest)."}
Frames 1, 2, 4.
:::

:::step{why="Ref 5 (page 2) and ref 6 (page 1) hit. Ref 7 (page 5) faults: next uses 1→never, 2→9, 4→10; evict 1."}
Frames 5, 2, 4.
:::

:::step{why="Ref 8 (page 3) faults: next uses 5→never, 2→9, 4→10; evict 5. Ref 9 (page 2) hits. Ref 10 (page 4) hits."}
Frames 3, 2, 4.
:::

:::step{why="Ref 11 (page 6) faults: next uses 3→never, 2→never, 4→never; evict any (say 3)."}
Faults: refs 1, 2, 3, 4, 7, 8, 11.
:::

:::answer
**7 faults** — this is exactly GATE 2014-1-cs-33 (NAT answer 7).
:::
::::

:::trick{#trick-opt-scan title="Scanning for OPT's victim in one pass" depth="standard"}
To find the victim at reference $i$, look at the remaining string $i+1 \dots$ and mark, for each
resident page, the position of its next occurrence. The resident page with the **largest** marked
position (or no mark) is the victim. On paper, write the next-use position above each resident page and
pick the max — five seconds per fault. *Worked use:* at ref 7 of the running example, resident {1, 2, 4}
have next uses 8, 9, 11; max is 11 → evict 4.
:::

:::note{#recap-opt title="Recap" depth="quick"}
OPT evicts the page whose next use is furthest in the future (never-used counts as furthest) and has the
minimum possible fault count — but needs the whole future string, so real systems approximate it.
:::

## LRU: least recently used

:::intuition{#lru-intuition title="Evict whoever you have not used for the longest time" depth="standard"}
LRU is OPT's practical cousin: instead of the future, it uses the **past**. On a fault, evict the page
that has not been referenced for the longest time. The intuition is locality: pages used recently are
likely to be used again soon, so the coldest page is the safest to drop. Every hit and every fault makes
a page the "hottest".
:::

:::definition{#lru-def term="LRU page replacement" depth="standard"}
**LRU** evicts the **least recently used** resident page: the one whose most recent reference is
oldest. Every reference to a resident page (hit or the load itself) makes it the most recently used.
:::

There are two standard implementations, both worth knowing because GATE asks about both:

:::definition{#lru-counters term="LRU with counters" depth="standard"}
Each frame keeps a **counter** (a timestamp of its last use). On a fault, the frame with the **smallest**
counter is evicted. On every reference, the referenced frame's counter is set to the current time. Cost:
one comparison of $n$ counters per fault — $O(n)$ per fault, fine for small $n$.
:::

:::definition{#lru-stack-def term="LRU with a stack" depth="standard"}
Keep the resident pages in a **stack**, most recently used on top. On a hit or load, move the page to the
top (remove and push). On a fault with a full stack, **pop the bottom** — that is the LRU page. Cost:
$O(1)$ per reference with a linked list. This stack view is also the key to the proof that LRU never
suffers Belady's anomaly (below). GATE 1996 literally hands you such a list and asks you to trace it.
:::

:::viz{#lru-viz spec="os-page-replacement-lru" mode="animate" depth="standard"}
:::

:::note{#lru-gate title="Why this matters in GATE" depth="quick"}
LRU counts appear in 1993, 2007-83, 2012, 2014-3, 2015, 2022, 2023 and IT-2008. **Common mistake:** on a
hit, forgetting to move the page to the MRU end — that turns LRU into "evict the coldest at fault time
only if never hit", which is wrong. Another: evicting the page with the smallest *counter value* without
updating counters on hits.
:::

::::example{#ex-lru-count level="gate" title="LRU fault count (GATE 2014-3 pattern)" depth="standard"}
Reference string 4, 7, 6, 1, 7, 6, 1, 2, 7, 2 with 3 empty frames under LRU. Count faults.

:::step{why="Refs 1–3 fill frames: 4, 7, 6 (recency order MRU→LRU: 6, 7, 4). Ref 4 (page 1) faults, evicts 4."}
Frames {7, 6, 1}, recency 1, 6, 7.
:::

:::step{why="Refs 5, 6 hit (7, then 6 become MRU). Ref 7 (page 1) hits — 1 was just loaded. Recency: 1, 7, 6."}
Hits at 5, 6, 7.
:::

:::step{why="Ref 8 (page 2) faults, evicts LRU = 6. Recency: 2, 1, 7. Ref 9 (page 7) hits. Ref 10 (page 2) hits."}
Faults: 1, 2, 3, 4, 8.
:::

:::answer
**6 faults** — GATE 2014-3-cs-20 (NAT answer 6).
:::
::::

::::example{#ex-lru-run level="medium" title="LRU on the running example, 3 frames" depth="standard"}
Run $R$ with 3 frames under LRU and count faults.

:::step{why="Refs 1–3 fill the frames. Ref 4 (page 4) faults; last uses are 1→ref1, 2→ref2, 3→ref3, so LRU is 1 — evict 1. Refs 5, 6 (pages 1, 2) fault again: after ref 4 the resident set is {4, 2, 3} with last uses 4→4, 2→2, 3→3, so ref 5 evicts 2, and then {4, 1, 3} with last uses 4→4, 1→5, 3→3 makes ref 6 evict 3."}
Victims so far: 1, 2, 3. Frames after ref 6: {4, 1, 2}.
:::

:::step{why="Ref 7 (page 5) faults; last uses 4→ref4, 1→ref5, 2→ref6 — LRU is 4, evict it."}
Frames {5, 1, 2}. Refs 8, 9 (pages 1, 2) are hits and refresh them.
:::

:::step{why="Ref 10 (page 3) faults; last uses 5→ref7, 1→ref8, 2→ref9 — LRU is 5, evict it. Ref 11 (page 4) faults; last uses 3→ref10, 1→ref8, 2→ref9 — LRU is 1, evict it. Ref 12 (page 5) faults; last uses 3→ref10, 4→ref11, 2→ref9 — LRU is 2, evict it."}
Faults at refs 1, 2, 3, 4, 5, 6, 7, 10, 11, 12.
:::

:::answer
**10 faults** (rate $10/12 \approx 0.83$) — worse than FIFO's 9 on this string: LRU evicted page 5 at
ref 10 (it looked cold) and then needed it again at ref 12. This is why GATE 2012 can have FIFO < LRU.
:::
::::

::::example{#ex-lru-stack-1996 level="gate" title="Tracing an LRU stack over hex addresses (GATE 1996 pattern)" depth="standard"}
16-bit virtual addresses, 256-byte pages (page = address ÷ 256), 1 KB memory = 4 frames. The LRU list
starts [17, 1, 63] with 17 the LRU end. Addresses: 00FF, 010D, 10FF, 11B0. Give the list after each.

:::step{why="256 B = 2^8, so page = high 8 bits: 00FF→0, 010D→1, 10FF→16, 11B0→17."}
Pages: 0, 1, 16, 17.
:::

:::step{why="Page 0: fault, free frame exists (3 used of 4) — no replacement. 0 becomes MRU: list LRU→MRU is 17, 1, 63, 0."}
:::

:::step{why="Page 1: hit — move 1 to MRU end: 17, 63, 0, 1. No fault."}
:::

:::step{why="Page 16: fault, frames full — evict LRU = 17: 63, 0, 1, 16. Page 17: fault — evict 63: 0, 1, 16, 17."}
:::

:::answer
Lists (LRU first): [17,1,63,0], [17,63,0,1], [63,0,1,16], [0,1,16,17]. Three faults (pages 0, 16, 17);
page 1 is a hit; replacements on the last two addresses — GATE 1996-a-55.
:::
::::

:::viz{#stack-viz spec="os-page-replacement-stack" mode="animate" depth="standard"}
:::

:::note{#recap-lru title="Recap" depth="quick"}
LRU evicts the page whose last use is oldest; every hit and load refreshes recency. Counters or a stack
implement it in O(n) or O(1) per reference. On the running string LRU gives 10 faults with 3 frames —
sometimes worse than FIFO.
:::

## LRU approximations: the reference bit, second chance and clock

:::intuition{#refbit-intuition title="A bookmark in each book" depth="standard"}
True LRU needs a timestamp or a stack per reference — too expensive in hardware. The cheapest useful
signal is one **bit** per frame: has this page been referenced since the last time we looked? Think of a
bookmark: a page that was touched recently gets its bookmark; the OS evicts the first unbookmarked page
it meets, re-adding the bookmark to pages it skips. That is the **clock / second-chance** algorithm.
:::

:::definition{#refbit term="Reference bit" depth="standard"}
Every frame has a **reference bit** (R bit), set to 1 by the hardware on every access to the page. The OS
may read and clear it. On a fault, algorithms that use only this bit approximate LRU at $O(1)$ per
reference.
:::

:::definition{#clock-def term="Second chance / clock" depth="standard"}
The frames are imagined in a **circle**, with a **hand** (pointer). On a fault, the hand inspects the
frame it points to: if its R bit is 1, the bit is cleared (that frame gets a "second chance") and the
hand advances; if the R bit is 0, that frame is the victim, the new page is loaded there with R = 1, and
the hand advances past it. Hits set the R bit of the hit frame; the hand does not move on a hit. On a
fully full circle of 1-bits the hand comes back to the first frame with a now-cleared bit — this
degenerates to FIFO, which is why clock is "FIFO with second chances".
:::

:::viz{#clock-viz spec="os-page-replacement-clock" mode="animate" depth="standard"}
:::

**Why it matters in GATE:** clock is the standard "LRU approximation" answer; questions test that a page
with R = 1 is skipped once (its bit cleared), not evicted. *Common mistake:* evicting the first frame
regardless of its R bit — that is plain FIFO. Another: moving the hand on a hit.

::::example{#ex-clock level="medium" title="Clock beats FIFO when a recent page would be evicted" depth="standard"}
Reference string 6, 6, 2, 3, 5, 2, 4, 5, 4, 2 with 3 frames. Run clock and FIFO; compare fault counts.

:::step{why="Refs 1–4: 6 faults-free fill (6, hit 6), then 2, 3 fault into free frames. Frames 6, 2, 3, all R = 1."}
Ref 5 (page 5) faults. Hand at frame 0 (page 6, R = 1): clear, advance. Frame 1 (2, R = 1): clear, advance. Frame 2 (3, R = 1): clear, advance. Back to frame 0 (6, now R = 0): evict 6.
:::

:::step{why="Ref 6 (page 2) hits and sets R(2) = 1. Ref 7 (page 4) faults: hand at frame 1 (2, R = 1): clear, advance; frame 2 (3, R = 0): evict 3."}
Clock evicts 3 — FIFO would have evicted 5 (oldest), the page needed again at ref 8.
:::

:::step{why="Refs 8, 9, 10 (5, 4, 2) all hit under clock, so clock faults only at refs 1, 3, 4, 5, 7. FIFO on the same string faults at 1, 3, 4, 5, 7, 10 — it evicted page 5 at ref 7, which clock spared."}
:::

:::answer
**Clock: 5 faults, FIFO: 6 faults** on this string. The second chance saved page 5 (reused at ref 8)
by clearing the bits of 6, 2 and 3 first and evicting 6 at ref 5 and 3 at ref 7.
:::
::::

:::definition{#enh-clock term="Enhanced clock (second chance with dirty bit)" depth="standard"}
Real pages can be **dirty** (written since load), and writing a dirty victim back to disk is expensive.
The **enhanced clock** keeps two bits per frame, (R, D), and on a fault scans for the best victim in the
order: (0,0) → (0,1) → (1,0) → (1,1), clearing R bits as it passes (at most two full passes). So it
prefers evicting a page that is neither recently used nor dirty.
:::

:::viz{#enh-viz spec="os-page-replacement-enh-clock" mode="animate" depth="standard"}
:::

::::example{#ex-enh-clock level="medium" title="Enhanced clock protects the dirty page" depth="standard"}
Reference string 1, 2, 3, 4, 1, 5, 2, 6, 3, 5 with 3 frames; pages 1 and 4 are dirty. Count faults
under the enhanced clock and name the victims.

:::step{why="Refs 1–3 fill frames (1, 2, 3), all R = 1; page 1 is dirty. Ref 4 (page 4, also dirty) faults: the scan looks for (0,0), clearing R bits as it passes; pages 2 and 3 become (0,0) before dirty 1 is considered — victim is 2, the first clean unreferenced page."}
Frames {1, 4, 3}. Dirty 1 survives — that is the point of the D bit.
:::

:::step{why="Ref 5 (page 1) is a HIT — page 1 was still resident thanks to the dirty-aware choice. Ref 6 (page 5) faults, victim 3 (clean). Ref 7 (page 2) faults, victim 5. Ref 8 (page 6) faults, victim 2. Refs 9, 10 fault (victims 6, 3)."}
Faults at refs 1, 2, 3, 4, 6, 7, 8, 9, 10.
:::

:::answer
**9 faults** (ref 5 hits). Compare plain clock, which can evict the dirty page early and pay a
write-back. The victim order is visible step by step in the animation.
:::
::::

:::note{#recap-clock title="Recap" depth="quick"}
Reference bit + hand = clock (second chance): skip R = 1 frames once, evict the first R = 0. Enhanced
clock adds the dirty bit and evicts in the order (0,0), (0,1), (1,0), (1,1). Both approximate LRU at
O(1) per reference.
:::

## Counting-based policies: LFU, MFU, MRU, LIFO

:::intuition{#lfu-intuition title="Evict the page nobody asks for" depth="standard"}
A library that evicts the book borrowed least often (LFU) sounds sensible; one that evicts the most
popular book (MFU) sounds absurd but has its uses (see GATE 2014-2 below). Each keeps a **use counter**
per frame instead of a timestamp.
:::

:::definition{#lfu-def term="LFU and MFU" depth="standard"}
**LFU** evicts the resident page with the **smallest use count** (ties broken by least recent use).
**MFU** evicts the page with the **largest** count (ties by most recent use). Counters increment on
every reference and, in real systems, are shifted right periodically (**aging**) so old popularity fades
— without aging, LFU can get stuck evicting a page that was popular long ago.
:::

:::viz{#lfu-viz spec="os-page-replacement-lfu" mode="animate" depth="standard"}
:::

:::definition{#mfu-mru term="MRU and LIFO" depth="standard"}
**MRU** evicts the **most recently used** page; **LIFO** evicts the **last-in** page (the newest
load). Both are usually bad — but on a cyclic reference string longer than the frame count they behave
exactly like OPT (GATE 2014-2), because every resident page is equally "due" for eviction.
:::

:::viz{#lifo-viz spec="os-page-replacement-pyq-2016" mode="animate" depth="standard"}
:::

::::example{#ex-lfu level="medium" title="LFU on the running example" depth="standard"}
Run $R$ with 3 frames under LFU and count faults.

:::step{why="Refs 1–3 fill frames with counts 1, 1, 1. Ref 4 faults: tie at count 1, evict least recent = 1. Counts become 4:1, 2:1, 3:1."}
:::

:::step{why="Refs 5, 6 (pages 1, 2) fault (counts of 2 and 3 are 1, tie → least recent). Ref 7 (page 5) faults; the counts are now all ≥ 2 except the newest…"}
Following the animation: faults at refs 1, 2, 3, 4, 5, 6, 7, 10, 11, 12.
:::

:::answer
**10 faults** under LFU — the same count as LRU here, but for different reasons (counters, not recency).
:::
::::

::::example{#ex-mfu-mru-lifo level="medium" title="MFU, MRU and LIFO on the running example" depth="standard"}
Run $R$ with 3 frames under MFU, MRU and LIFO. Give each fault count.

:::step{why="MFU evicts the highest count: after refs 1–6 the counts are 1:2, 2:2, 3:1, 4:1; ref 7 evicts a count-2 page (1 or 2)."}
MFU faults at refs 1, 2, 3, 4, 7, 9, 10.
:::

:::step{why="MRU evicts the page used last: faults at 1, 2, 3, 4, 7, 9, 10 as well on this string."}
MRU = 7 faults. LIFO on 1..6 twice with 3 frames gives 10 faults vs OPT's 9 (see the animation).
:::

:::answer
**MFU 7, MRU 7** on $R$ with 3 frames; **LIFO 10 vs OPT 9** on 1 2 3 4 5 6 1 2 3 4 5 6 with 3 frames
(the +1 difference of GATE 2016-1, at miniature scale).
:::
::::

:::trap{#trap-mfu title="MFU/MRU are not always terrible" depth="standard"}
"MFU is always worse than LRU" is false. On a cyclic access pattern with period larger than the frame
count, MRU equals OPT (GATE 2014-2: 260 faults each with 20 frames over 100 pages ×3, while FIFO and
LRU give 300). The reason: on a cycle longer than memory, every page is necessarily evicted before its
next use, so the victim choice cannot matter for the count.
:::

:::note{#recap-counting title="Recap" depth="quick"}
LFU/MFU keep counters (age them in practice); MRU evicts the hottest page, LIFO the newest. On cyclic
strings longer than memory, MRU = OPT and all policies fault every access after warm-up.
:::

## Counting faults fast: the GATE shortcuts

:::intuition{#shortcuts-intuition title="Patterns instead of tables" depth="standard"}
Drawing the full table always works, but three reference-string patterns appear so often in GATE that
they deserve formulas: forward-then-reverse, cyclic strings, and big array sweeps.
:::

:::trick{#trick-fwdrev title="Forward then reverse: 2n − f faults under FIFO" depth="standard"}
A system with $f$ frames accesses $n$ **distinct** pages in some order and then the same pages in
**reverse** order, under FIFO. Forward pass: all $n$ fault. The frames end holding the last $f$ pages
loaded. Reverse pass: those $f$ are hits (they are exactly the first $f$ of the reverse), the other
$n - f$ fault. Total $n + (n - f) = 2n - f$. *Worked use:* GATE 2010 — $n = 100$, $f = 4$: $200 - 4 =
**196** faults.
:::

:::trick{#trick-cyclic title="Cyclic string with period n > f: every access faults after warm-up" depth="standard"}
If a program cycles through $n$ distinct pages in a fixed order and $n > f$ (frames), then by the time a
page is re-referenced, $n - 1 \ge f$ other distinct pages have been touched, so it has certainly been
evicted — **every access faults except the first $f$**. Total for $k$ full cycles: $kf + (k-1)... $ —
precisely, faults $= n + (k-1)n$ for $k$ cycles after the first fill: every cycle after the first is all
faults. *Worked use:* GATE 2014-2 with 20 frames and 100 pages ×3: OPT and MRU give 260, FIFO/LRU 300;
GATE 2016-1: 20 distinct pages twice with 10 frames — LIFO 31, OPT 30.
:::

:::trick{#trick-split title="Virtual addresses to pages: divide, don't memorise" depth="standard"}
page = $\lfloor \text{address} / \text{page size} \rfloor$, offset = address mod page size. For 16-byte
pages, page = address >> 4. *Worked use:* IT 2008 — addresses 0, 4, 8, 20, … map to pages 0, 0, 0, 1, …;
the whole question is then an LRU run on the page sequence.
:::

::::example{#ex-fwd-rev level="gate" title="Forward+reverse count" depth="standard"}
A system uses FIFO with 4 frames. It accesses 100 distinct pages in some order, then the same 100 in
reverse. How many faults?

:::step{why="Forward pass: 100 distinct pages, all fault."}
100 faults. Frames hold the last 4 loaded: pages 97, 98, 99, 100 (in load order).
:::

:::step{why="Reverse pass starts 100, 99, 98, 97: all resident — 4 hits. Then 96 … 1: none resident, all fault."}
96 more faults.
:::

:::answer
$100 + 96 = 196 = 2n - f$. GATE 2010-cs-24, option A.
:::
::::

::::example{#ex-cyclic level="gate" title="A cyclic program longer than memory" depth="standard"}
Twenty physical frames hold pages 101–120. A program accesses pages 1, 2, …, 100 in order, three times.
Compare OPT, FIFO, LRU, LIFO, MRU fault counts.

:::step{why="The cycle length (100) exceeds the frames (20), so after the first pass every page is evicted before its next use — every access in passes 2 and 3 faults for any policy that cannot keep 100 pages."}
First pass: 100 faults. But OPT and MRU keep the 19 earliest pages resident (they evict the page needed
furthest ahead = the most recently loaded), so pass 2 starts with 19 hits.
:::

:::step{why="Compute by simulation (the check script does): OPT 260, MRU 260, LIFO 262, FIFO 300, LRU 300."}
FIFO/LRU evict the oldest/least-recent, which on a cycle is a page needed at the START of the next pass.
:::

:::answer
OPT = MRU = 260 < LIFO 262 < FIFO = LRU = 300. GATE 2014-2-cs-33 asks which policy matches OPT: **MRU**.
:::
::::

::::example{#ex-array-sweep level="gate" title="Column-wise sweep of a row-major array (GATE 2023 pattern)" depth="standard"}
`int D[128][128]` stored row-major; each frame holds 512 elements; 30 frames; LRU. The code loops
`for i: for j: D[j][i] *= 10`. Count the faults.

:::step{why="Element D[j][i] has index j·128 + i. Page = (j·128 + i) / 512. For a fixed column i, as j runs 0..127 the page runs over 128·128/512 = 32 distinct pages."}
Each column touches 32 distinct pages, 4 consecutive accesses per page.
:::

:::step{why="30 frames < 32 pages per column, so by the time the column's later pages are touched, the early ones are evicted (LRU thrashes inside the column): each page's first access in a column faults, its next 3 hit."}
32 faults per column × 128 columns.
:::

:::answer
$32 \times 128 = 4096$ faults. GATE 2023-cs-47, NAT answer 4096. (Row-wise access would touch one page
per row — 128 faults total; the order of loops changes the answer by a factor of 32.)
:::
::::

::::example{#ex-rate level="easy" title="Fault rate to one decimal" depth="standard"}
LRU with 4 frames on 7, 2, 7, 3, 2, 5, 3, 4, 6, 7, 7, 1, 5, 6, 1 (16 references). Give the fault rate
rounded to one decimal.

:::step{why="Run LRU: 9 faults (see the GATE 2022 walkthrough animation below)."}
$9/16 = 0.5625$.
:::

:::answer
Rounded to one decimal: **0.6**. GATE 2022-cs-54.
:::
::::

:::note{#recap-shortcuts title="Recap" depth="quick"}
The three patterns: forward+reverse under FIFO = 2n − f; cyclic with n > f faults every access after
warm-up (and MRU = OPT); array sweeps — compute pages per column/row from elements per frame. Addresses
split by division by the page size.
:::

## Belady's anomaly and stack algorithms

:::intuition{#belady-intuition title="More rooms, more evictions?" depth="standard"}
Common sense says more frames can only help. Belady's anomaly is the shocking counterexample: for some
reference strings, **giving a process one more frame increases its page faults**. It happens because the
extra frame changes *which* page is resident at each fault — sometimes keeping a page that then causes
two later faults instead of one.
:::

:::definition{#belady-def term="Belady's anomaly" depth="standard"}
**Belady's anomaly** is the phenomenon where a page-replacement algorithm's fault count **increases** when
the number of allocated frames increases, for some reference string. **FIFO** exhibits it; **LRU and
OPT do not** (they are stack algorithms, below). Random replacement can exhibit it too (GATE 2017).
:::

:::viz{#belady-viz spec="os-page-replacement-belady" mode="animate" depth="standard"}
:::

::::example{#ex-belady-curve level="gate" title="The anomaly curve for FIFO on the running example" depth="standard"}
For $R$ under FIFO, give the fault count for 1 through 6 frames.

:::step{why="Simulate (the check script does): 1 frame 12, 2 frames 12, 3 frames 9, 4 frames 10, 5 frames 5, 6 frames 5."}
The count goes 12, 12, 9, **10**, 5, 5 — up from 3 to 4 frames.
:::

:::answer
FIFO faults = {1:12, 2:12, 3:9, 4:10, 5:5, 6:5}. The jump 9 → 10 between 3 and 4 frames is Belady's
anomaly: with 4 frames the string keeps page 4 resident through refs 5–6 (hits), but that changes the
load order so pages 1, 2, 3, 4 all fault again in the second half — two extra faults net.
:::
::::

:::theorem{#stack-algo name="Stack algorithms never show Belady's anomaly" depth="standard"}
A **stack algorithm** is one whose resident set with $n$ frames is always a **subset** of its resident
set with $n+1$ frames at every instant (the inclusion property). LRU and OPT are stack algorithms; FIFO
is not. For any stack algorithm, the fault count is **non-increasing** in the number of frames.
:::

:::proof{#stack-algo-proof of="stack-algo" depth="standard"}
Run the algorithm with $n$ and with $n+1$ frames on the same string. By the inclusion property, whenever
the $n$-frame run faults, the $(n+1)$-frame run's resident set contains the $n$-frame set, so the faulting
page is also absent there — it faults too. Hence every fault of the $n$-frame run is a fault of the
$(n+1)$-frame run, so faults$(n+1) \le$ faults$(n)$. LRU's stack implementation makes the inclusion
property visible directly: the $n$-frame stack is always the top $n$ entries of the $(n+1)$-frame stack.
:::

::::example{#ex-stack-property level="medium" title="Verifying the inclusion property" depth="standard"}
Run LRU on $R$ with 3 and with 4 frames; check that at every reference the 3-frame resident set is a
subset of the 4-frame set, and compare fault counts.

:::step{why="The animation above (stack scene) shows both stacks side by side at every reference."}
At each step the smaller stack's pages are contained in the bigger stack's pages.
:::

:::step{why="Fault counts: 3 frames 10, 4 frames 8 — non-increasing, as the theorem promises."}
:::

:::answer
Inclusion holds at all 12 references (checked by script), and faults go 10 → 8 when frames go 3 → 4.
LRU is a stack algorithm, so it can never show Belady's anomaly — GATE 2017's S2 is false for LRU, true
for random.
:::
::::

:::trap{#trap-belady-which title="Which policies can show Belady?" depth="standard"}
GATE has asked this four times (1992, 1995, 2001, 2009, 2016-2): the answer is always **FIFO** (and
random, 2017). OPT, LRU and every stack algorithm cannot. If an option says "LRU can show Belady's
anomaly", it is false. Also note the phrasing 2001 uses: for FIFO and an *arbitrary* pattern, increasing
frames **sometimes** increases faults — not always, not never.
:::

:::note{#recap-belady title="Recap" depth="quick"}
Belady's anomaly: FIFO fault counts can rise when frames increase (9 → 10 on the running string).
Stack algorithms (LRU, OPT) satisfy the inclusion property, so their fault count never rises with more
frames. Random can show it too.
:::

## Page buffering

:::intuition{#buffering-intuition title="Keep spare rooms empty on purpose" depth="standard"}
A hotel that keeps two rooms permanently empty can always give a new guest a room instantly — no
eviction, no argument. Real systems keep a **pool of free frames** for exactly this reason: a fault is
served from the pool without choosing a victim, and a dirty victim's write-back can be deferred to
idle time. If an evicted page is referenced again before its frame is reused, it can be **reclaimed**
from the pool without a disk read.
:::

:::definition{#buffering term="Page buffering" depth="standard"}
The OS maintains a **free-frame pool**. On a fault, if the pool is non-empty, a frame is taken from it
and no victim is evicted. When the pool is empty, normal replacement runs, and the victim's frame
returns to the pool. Some systems also keep a list of **modified (dirty) pages** in the pool and write
them back when the disk is idle, so later evictions are clean.
:::

:::viz{#buffer-viz spec="os-page-replacement-buffer" mode="animate" depth="standard"}
:::

::::example{#ex-buffer level="easy" title="Faults with a free-frame pool" depth="standard"}
Run $R$ with 5 frames total, of which the process is allocated 3 and the system keeps a pool of 2 free
frames. Count faults and note which faults evicted a victim.

:::step{why="The string has only 5 distinct pages (1, 2, 3, 4, 5), so exactly refs 1, 2, 3, 4 and 7 fault — every one served from the pool: the free-pool counter goes 4, 3, 2, 1, 0 and no victim is ever chosen."}
:::

:::step{why="All later references hit. Total faults = 5, zero evictions."}
:::

:::answer
**5 faults, no evictions at all**, with 5 frames (vs 9 faults with 3 frames and 10 with 4 under FIFO).
The pool absorbed every fault without disturbing a resident page — that is the point of page buffering.
:::
::::

:::note{#recap-buffer title="Recap" depth="quick"}
Page buffering = a pool of free frames. Faults from the pool evict nobody; when the pool is empty,
replacement runs and the victim's frame returns to the pool. Evicted pages can sometimes be reclaimed
without disk I/O.
:::

## All the policies side by side

:::viz{#compare-viz spec="os-page-replacement-compare" mode="animate" depth="standard"}
:::

:::table{#compare-table title="Replacement policies compared" depth="standard"}
| Policy | Victim on fault | Uses | Cost per reference | Belady? | GATE frequency |
|:--|:--|:--|:--|:--|:--|
| OPT | next use furthest in future | future (impossible) | — | No (stack) | high (yardstick) |
| LRU | least recently used | past | O(1) stack / O(n) counters | No (stack) | very high |
| FIFO | oldest loaded | arrival order | O(1) queue | **Yes** | very high |
| Clock / 2nd chance | first R=0 from hand | R bits | O(1) amortised | Yes (like FIFO) | medium |
| Enhanced clock | best (R,D) class from hand | R + dirty bits | O(1) amortised | Yes | low |
| LFU / MFU | smallest / largest count | counts | O(n) or heap | can (not stack) | low |
| MRU / LIFO | most recent / last-in | — | O(1) | can | low (2014-2, 2016-1) |
:::

**Why it matters in GATE:** 2012 asks for the ordering OPT < FIFO < LRU on a specific string; 2025-2 asks
you to recognise a policy from its frame trace. *Common mistake:* assuming LRU ≤ FIFO always — false,
the running example has FIFO 9 < LRU 10.

## A tiny FIFO simulator in C

Replacement algorithms are easiest to trust when you run them. This complete program simulates FIFO on
the running example and prints every event; the check script compiles it with gcc and asserts the exact
output.

```c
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
        mem[next] = p;              /* FIFO: replace at the round-robin pointer */
        next = (next + 1) % f;
        printf("ref %2d page %d: FAULT (frames:", i + 1, p);
        for (int k = 0; k < f; k++) printf(" %d", mem[k]);
        printf(")\n");
    }
    printf("faults: %d of %d\n", faults, n);
    return 0;
}
```

:::note{#c-note title="Why this matters in GATE" depth="quick"}
The pointer trick works because the first $f$ faults fill the empty frames in order, so cycling the
pointer from 0 is exactly FIFO. The output ends with `faults: 9 of 12` — matching the table above.
:::

## GATE questions on this lesson

Each question below says what it tests and which section to revise. Every numeric or trace question has
its own animated walkthrough — watch it before you try the question.

**Which policy can show Belady's anomaly** — tests the anomaly definition and stack algorithms; revise
"Belady's anomaly and stack algorithms":

:::pyq{id="cse-1992-a-3-v" tests="belady-def,stack-algo" depth="standard"}
:::

:::pyq{id="cse-1995-a-8" tests="belady-def" depth="standard"}
:::

:::pyq{id="cse-2001-a-21" tests="belady-def" depth="standard"}
:::

:::pyq{id="cse-2009-cs-9" tests="belady-def" depth="standard"}
:::

:::pyq{id="cse-2016-2-cs-20" tests="belady-def" depth="standard"}
:::

**FIFO statements and locality** — tests that FIFO's anomaly is real but not caused by lack of locality;
revise "Belady's anomaly":

:::pyq{id="cse-2007-cs-56" tests="belady-def,stack-algo" depth="standard"}
:::

**Random replacement and Belady** — tests which algorithms are stack algorithms; revise the theorem:

:::pyq{id="cse-2017-1-cs-40" tests="belady-def,stack-algo" depth="standard"}
:::

**A heavily used early page is evicted** — tests that FIFO ignores usage; revise "FIFO":

:::pyq{id="cse-1994-a-13" tests="fifo-def,trap-fifo-queue" depth="standard"}
:::

**OPT's selection rule** — tests future vs past; revise "Optimal replacement":

:::pyq{id="cse-2002-a-23" tests="opt-def" depth="standard"}
:::

**LRU and FIFO fault positions on a 14-reference string** — tests the frame table; revise "LRU" and
"FIFO". The walkthrough runs LRU reference by reference and lands on 9 faults:

:::viz{#pyq-1993-viz spec="os-page-replacement-pyq-1993" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1993-ii-c-21" tests="lru-def,fifo-def,trick-table" depth="standard"}
:::

**Tracing an LRU list over hex addresses** — tests page = address ÷ page size and the LRU stack; revise
"LRU with a stack". The walkthrough splits each address and moves the list:

:::viz{#pyq-1996-viz spec="os-page-replacement-pyq-1996" mode="animate" depth="standard"}
:::

:::pyq{id="cse-1996-a-55" tests="lru-stack-def,trick-split" depth="standard"}
:::

**OPT count, then how many more LRU has** — tests OPT and LRU counts on 3 frames; revise "Optimal" and
"LRU". The walkthrough runs OPT and lands on 7 faults (LRU gives 9):

:::viz{#pyq-2007-viz spec="os-page-replacement-pyq-2007" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2007-cs-82" tests="opt-def,trick-table" depth="standard"}
:::

:::pyq{id="cse-2007-cs-83" tests="lru-def,opt-def" depth="standard"}
:::

**Forward then reverse under FIFO** — tests the 2n − f shortcut; revise "Counting faults fast". The
walkthrough runs a miniature (6 pages, 3 frames) and then applies 2n − f:

:::viz{#pyq-2010-viz spec="os-page-replacement-pyq-2010" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2010-cs-24" tests="trick-fwdrev,fifo-def" depth="standard"}
:::

**Ordering OPT, FIFO, LRU on one string** — tests all three counts; revise the comparison table. The
walkthrough runs all three in parallel rows:

:::viz{#pyq-2012-viz spec="os-page-replacement-pyq-2012" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2012-cs-42" tests="opt-minimal,compare-table,fifo-def,lru-def" depth="standard"}
:::

**OPT fault count (NAT)** — revise "Optimal replacement". The walkthrough lands on 7:

:::viz{#pyq-2014-opt-viz spec="os-page-replacement-pyq-2014-opt" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2014-1-cs-33" tests="opt-def,trick-table" depth="standard"}
:::

**Which policy matches OPT on a cyclic string** — tests the cyclic shortcut and MRU; revise "Counting
faults fast". The walkthrough shows a miniature cycle where MRU = OPT:

:::viz{#pyq-2014-mru-viz spec="os-page-replacement-pyq-2014-mru" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2014-2-cs-33" tests="trick-cyclic,mfu-mru" depth="standard"}
:::

**LRU fault count (NAT)** — revise "LRU". The walkthrough lands on 6:

:::viz{#pyq-2014-lru-viz spec="os-page-replacement-pyq-2014-lru" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2014-3-cs-20" tests="lru-def,trick-table" depth="standard"}
:::

**FIFO and LRU tie on 5 frames** — tests both counts; revise the comparison. The walkthrough runs both
rows in parallel and both land on 9:

:::viz{#pyq-2015-viz spec="os-page-replacement-pyq-2015" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2015-1-cs-47" tests="fifo-def,lru-def,trick-table" depth="standard"}
:::

**LIFO minus OPT on 20 distinct pages twice** — tests LIFO and the cyclic pattern; revise "MRU and
LIFO". The walkthrough shows the miniature with the same +1 difference:

:::viz{#pyq-2016-viz spec="os-page-replacement-pyq-2016" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2016-1-cs-49" tests="mfu-mru,trick-cyclic" depth="standard"}
:::

**LRU over virtual addresses with 16-byte pages** — tests the address split plus LRU; revise "LRU" and
the split shortcut. The walkthrough maps each address to its page and lands on 7 faults, pages 1, 2, 4, 5
left:

:::viz{#pyq-it2008-viz spec="os-page-replacement-pyq-it2008" mode="animate" depth="standard"}
:::

:::pyq{id="it-2008-it-41" tests="lru-def,trick-split" depth="standard"}
:::

**LRU fault rate (NAT, one decimal)** — tests faults/references; revise "Page-fault rate". The
walkthrough lands on 9/16 → 0.6:

:::viz{#pyq-2022-viz spec="os-page-replacement-pyq-2022" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2022-cs-54" tests="lru-def,fault-rate" depth="standard"}
:::

**Column-wise array sweep under LRU (NAT)** — tests pages-per-column; revise the cyclic/array shortcut.
The walkthrough shows one miniature column, then scales to 32 × 128:

:::viz{#pyq-2023-viz spec="os-page-replacement-pyq-2023" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2023-cs-47" tests="trick-cyclic,lru-def" depth="standard"}
:::

**Modified OPT with a 4-reference lookahead (NAT)** — tests OPT with limited prediction; revise
"Optimal". The walkthrough lands on 6 faults:

:::viz{#pyq-2025-1-viz spec="os-page-replacement-pyq-2025-1" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2025-1-cs-44" tests="opt-def" depth="standard"}
:::

**Identify the policy from its frame trace (MSQ)** — tests all four policies against one printed trace;
revise the comparison table. The walkthrough steps through the printed trace column by column:

:::viz{#pyq-2025-2-viz spec="os-page-replacement-pyq-2025-2" mode="animate" depth="standard"}
:::

:::pyq{id="cse-2025-2-cs-37" tests="opt-def,lru-def,lfu-def,mfu-mru,compare-table" depth="standard"}
:::

## Practice

Our own questions in GATE formats: warm-ups first, then exam-level questions.

:::practice{id="nx-os-06-02-q01" depth="standard"}
:::

:::practice{id="nx-os-06-02-q02" depth="standard"}
:::

:::practice{id="nx-os-06-02-q03" depth="standard"}
:::

:::practice{id="nx-os-06-02-q04" depth="standard"}
:::

:::practice{id="nx-os-06-02-q05" depth="standard"}
:::

:::practice{id="nx-os-06-02-q06" depth="standard"}
:::

:::practice{id="nx-os-06-02-q07" depth="standard"}
:::

:::practice{id="nx-os-06-02-q08" depth="standard"}
:::

:::practice{id="nx-os-06-02-q09" depth="standard"}
:::

:::practice{id="nx-os-06-02-q10" depth="standard"}
:::

:::practice{id="nx-os-06-02-q11" depth="standard"}
:::

:::practice{id="nx-os-06-02-q12" depth="standard"}
:::

:::practice{id="nx-os-06-02-q13" depth="standard"}
:::

:::practice{id="nx-os-06-02-q14" depth="standard"}
:::

## Summary

:::summary{#summary-card title="Summary" depth="quick"}
- A **reference string** plus $n$ empty frames determines everything. The first $n$ distinct pages always
  fault. **Fault rate** = faults / references.
- **FIFO** evicts the oldest-loaded page; hits never refresh the queue. It can show **Belady's anomaly**
  (running example: 9 faults with 3 frames, 10 with 4).
- **OPT** evicts the page whose next use is furthest in the future (never = furthest); it has the minimum
  fault count of any policy but needs the whole future string. 7 faults with 3 frames on the running
  example.
- **LRU** evicts the least recently used page; every hit and load refreshes recency. Implemented with
  counters (O(n) per fault) or a stack (O(1)). 10 faults with 3 frames on the running example.
- **Clock / second chance** uses one reference bit per frame and a hand: skip R=1 frames once (clearing
  the bit), evict the first R=0 frame. **Enhanced clock** adds the dirty bit and evicts in the order
  (0,0), (0,1), (1,0), (1,1). **LFU/MFU** use counters; **MRU/LIFO** evict the newest.
- **Stack algorithms** (LRU, OPT) satisfy the inclusion property — the $n$-frame resident set is always a
  subset of the $(n+1)$-frame set — so their fault count never increases with more frames. FIFO is not a
  stack algorithm and does show Belady's anomaly; random can too.
- Shortcuts: forward+reverse under FIFO = $2n - f$ faults; a cyclic string with period $n > f$ faults on
  every access after warm-up (and MRU = OPT there); array sweeps: pages per column = rows × row length /
  elements per frame; page = address ÷ page size.
- **Page buffering** keeps a pool of free frames: faults from the pool evict nobody; when the pool is
  empty, replacement runs and the victim's frame returns to the pool.
:::

## Common mistakes

- Refreshing FIFO's queue on a hit (it is load order, not use order) — changes the victim and the count.
- Forgetting to move the page to the MRU end on an LRU hit.
- Thinking OPT uses the past ("not used for the longest time") — that is LRU; OPT uses the future.
- Saying "LRU always beats FIFO" or "more frames always means fewer faults" — both false (the running
  example has FIFO 9 < LRU 10, and FIFO shows Belady's anomaly).
- Counting a load into a free frame as a non-fault — it is a fault; only the eviction is optional.
- In array-sweep questions, using row-wise instead of the actual loop order — the 2023 question's
  column-wise sweep gives 4096, row-wise would give 128.
