# Computer Networks (`cn`): the job book and the shared contract

The plan for a complete GATE Computer Networks course, and how separate sessions build it at the same time. Read this
first, then:

| File | What it holds |
|---|---|
| [`docs/gate/cn/OUTLINE.md`](../../gate/cn/OUTLINE.md) | Every lesson with its fixed slug, every kind of problem with its animation, and the exact past questions (PYQs) in each |
| [`docs/gate/cn/BENCHMARK.md`](../../gate/cn/BENCHMARK.md) | The quality bar for lessons **and for animations** |
| [`docs/ui/network-figures.md`](../../ui/network-figures.md) | How to make a figure and a big scene |
| `docs/gate/cn/parts/<topic>.md` | Each topic's own plan: derivations, numbers, scenes. Written by the topic |
| [`README.md`](README.md) | The pipeline: folders, frontmatter, checks, pull requests |

**Where they differ, this order wins: the owner's words below, then `cn/BENCHMARK.md`, `toc/BENCHMARK.md`, this file,
then `README.md` and `content/gate-notes/_style.md`.** The pipeline's length rules (6,000 words, 15 examples) do not apply.
The finished models are `/courses/toc` and `/courses/cd`.

## What the owner asked for (2026-12-23)

- The best Computer Networks course there is, at a professional level, aligned with the GATE syllabus from end to end.
- **Every** topic, every formula, and how each formula is made.
- To the point and simple, and still explained in detail.
- Very many animations. Big, detailed ones that show how things really work. Every chapter's animation of top quality.
- A proper picture of how data really travels, and what each protocol does.
- As the last part, **the whole subject in one huge, precisely built animation**.
- **No layer left out**: every layer, physical to application, properly covered, session and presentation too. The outline has the table.
- After it, a student understands how, what and when for every part.

## Where the course lives

A notes subject like `toc` and `cd`: `content/gate-notes/cn/`, read at `/courses/cn` and `/courses/cn/<slug>`. The reader, search,
progress, question bank, highlights and Listen come with it. It is **not** part of the Engineering course (`client/src/engineering/`),
which teaches one web request to beginners: link to it if useful, never copy from it.

## The syllabus

The official GATE 2027 paper (IIT Madras), section 10, names: principles of layering; circuit, packet and virtual circuit switching with
performance metrics; error detection, medium access control, Ethernet; distance vector and link state routing; IPv4 fragmentation,
CIDR notation, NAT; TCP flow control, congestion control and the socket API; DNS and HTTP
([source](https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf), read through a page reader that
summarises: names checked twice, wording not quoted). It is shorter than 2026's, which `content/syllabus/gate-cs.json` still holds.

No longer named: OSI by name, framing, bridging, flooding, shortest path, ARP, DHCP, ICMP, UDP, SMTP, FTP, email.
**We teach all of it.** Each lesson says its scope in one line under its promise: **GATE 2027** (named) or **GATE support** (not named,
but asked before or needed for what is named). The outline fixes it for each lesson.

| 2026 syllabus item (`gate-cs:cn.…`) | Topic | Chapters |
|---|---|---|
| Layering, OSI and TCP/IP | 1 | 1 |
| Packet, circuit and virtual circuit switching | 1 | 1 |
| Framing, error detection; (flow control on a link, asked every year) | 2 | 2, 3 |
| Medium access control, Ethernet bridging | 3 | 4, 5 |
| Fragmentation, IP addressing, CIDR | 4 | 6, 7 |
| ARP, DHCP, ICMP, NAT | 4 | 7 |
| Shortest path, flooding, distance vector, link state | 5 | 8 |
| Flow and congestion control, UDP, TCP, sockets | 6 | 9, 10 |
| DNS, SMTP, HTTP, FTP, email | 7 | 11 |
| Network security (not in the syllabus; 18 PYQs up to 2019) | 7 | 12 |
| The journey of a page; the finale | 7 | 13 |
| Physical layer (not in the syllabus) | 1 | 15, chapter 2 at the release |
| Session and presentation layers | 7 | 11 |
| Formulas, revision, tricks | Base | 14 |

In our bank the subject has 262 questions, 88 of them from 2016 or later.

## Who owns what

| Topic | Branch | Folders | Lessons | PYQs | Views file(s) | Rules file(s) |
|---|---|---|---|---|---|---|
| **1** Layers, switching, delay, **physical layer** | `claude/project-thread-mk3ebv` | `01-layers-and-switching`, `15-physical-layer` | 11 | 19 | `layers.ts`, `physical.ts` | `rules/delay.ts`, `rules/physical.ts` |
| **2** Framing, error and flow control | its own | `02-framing-and-errors`, `03-flow-control` | 10 | 54 | `framing.ts`, `window.ts` | `rules/errors.ts`, `rules/window.ts` |
| **3** Medium access, Ethernet | `claude/project-thread-nbhxi4` | `04-medium-access`, `05-ethernet-and-switches` | 10 | 32 | `access.ts`, `ethernet.ts` | `rules/access.ts`, `rules/ethernet.ts` |
| **4** IP | `claude/project-thread-8p6uox` | `06-ip-addressing`, `07-ip-packets` | 11 | 63 | `addressing.ts`, `packets.ts` | `rules/ip.ts` |
| **5** Routing | `claude/project-thread-ejyibt` | `08-routing` | 5 (it proposes 7) | 16 | `routing.ts` | `rules/routing.ts` |
| **6** Transport | `claude/project-thread-imuff0` | `09-tcp-and-udp`, `10-congestion-control` | 10 | 40 | `tcp.ts`, `congestion.ts` | `rules/tcp.ts` |
| **7** Applications, security, journey | `claude/project-thread-kjwhb9` | `11-application-layer`, `12-network-security`, `13-whole-journey` | 9 | 38 | `apps.ts`, `security.ts`, `journey.ts` | `rules/apps.ts` |
| **Base** | `claude/project-thread-f8lgt1` | `14-revision`, course home | 3 | 0 | `revision.ts` | none |

Doubtful questions are settled: multiplexing (`it-2006-cs-67`, `it-2007-cs-62`) is topic 1, `it-2005-cs-75` (slots on a bus) topic 3; the
spanning tree question filed under layering is topic 3; Manchester and other line codes, and `it-2006-cs-19`, are topic 2; ARP questions are
topic 4; `cse-2015-2-cs-20` (socket calls) and both token buckets are topic 6; `cse-2007-cs-20` (which uses UDP?) is topic 7.
The table in the outline is what counts.

**A topic may split or join lessons inside its own chapters** when its plan is better than the outline: change the outline on your branch
(rows, slugs, numbers, totals; the assignment check must pass), keep the slugs that stay, and say it in your report. Accepted already: the
seven routing lessons of `docs/gate/cn/routing.md`.

**Yours alone:** your chapter folders (lessons, `_meta.json`, `practice.json`); `docs/gate/cn/parts/<topic>.md`; `_checks/cn/chNN_*.py`
and your own `_checks/cn/_lib_*.py`; `_errata/cn-NN.md`; figure files `cn/machines/cn-NN-…`; your views and rules files and a
folder `client/src/motion/network/<name>/` beside them; your tests `tests/network-<topic>.test.js`.

| Shared file | Rule |
|---|---|
| `client/src/motion/network/`: `picture.ts`, `spec.ts`, `NetworkFigure.tsx`, `NetStage.tsx`, `network.css`, `world.ts`, `panels/` | Owned by the base. A small fix or a new panel kind: a commit of its own, reported, so the others get it |
| `network/panels/time.ts`, `ruler.ts` | Built by topics 3 and 6, then frozen like the rest |
| `docs/gate/cn/formulas/NN.json` | **Yours, for your chapters**: every formula with its derivation and worked example (`cn/BENCHMARK.md` §1) |
| `_checks/cn/cnlib.py`, `_tricks.py`, both `BENCHMARK.md` | Owned by the base |
| `src/gate/solutions/<paper>.json` | Edit only your own question ids; never reformat the file |
| `docs/gate/cn/OUTLINE.md` | Edit only your own chapters and their rows in the table |
| `content/nexus/cn.json`, `cn/_meta.json`, `AGENTS.md`, `content/syllabus/`, this file | The base only |
| `src/gate/notes/*.json`, `cn/_coverage.md`, `content/courses/_tree.json`, `client/src/lib/site-counts.json` | Built by scripts. Do not commit them on your branch; the shared branch builds them |

The Nexora Ink redesign has its own owners (`docs/redesign/LANES.md`). Nothing here touches `client/src/styles/`, `theme/`,
`components/` or the files of `motion/` outside `motion/network/`.

### How a topic registers itself

Nobody edits a shared list. A lesson exists because its file does; a figure because its JSON does; a view because it is in the
table of your views file. **All views files are already there and already registered**: fill yours.

## Branches: everything goes live at once

- **The shared branch is `claude/project-thread-f8lgt1`.** Start your branch from it, or merge it into the one you have.
- **Push early and often to your own branch**: at least after every finished lesson. A usage limit has stopped work here before,
  and unpushed work is lost.
- When a chapter is finished and its checks pass, report it. The shared branch merges it in.
- **No topic merges to `main`.** Merging to `main` deploys the live site. The whole course goes in as one pull request.
- **The release.** The base merges it once, when all seven topics are in and its end-to-end check passes (the owner's go-ahead of 2026-12-23:
  live when all parts are done). Students never see a half-built course: nothing of it is on `main`, and `cn/_meta.json` says `draft` until the release commit.
- Until then the subject is `draft`: use `npm run notes:build -- --drafts` and `/viz-lab?machine=cn/<name>`.
- `lesson:<slug>` fails the build until that lesson exists. Name an unfinished lesson of another topic in plain words; the base
  turns those into links at the end.

## One network for the whole course

`client/src/motion/network/world.ts` holds it, with the same addresses as topic 7's byte-exact model (`_checks/cn/_libjourney.py`):

```
Laptop 192.168.1.10 ─┐                          DNS resolver 203.0.113.153
Phone  192.168.1.11 ─┤                                 │
Printer 192.168.1.12 ┴─ Switch ─ Home router ───────── R1 ───────── R2 ─── Web server 198.51.100.80
                          192.168.1.1 │ 203.0.113.5     └─── R3 ─────┘       www.example.com
```

- The home router does DHCP and NAT. R3 gives routing a second way round. The switch is where Ethernet happens.
- Draw it, or the part you need, with `world({ only: […], packets: […] })`. **A big scene plays in this network** unless its subject cannot
  (a shared cable for CSMA/CD, a token ring); then the lesson says in one line that this is another kind of network.
- R1, R2 and R3 form a triangle: the smallest network with two ways, and enough to show counting to infinity. A routing or subnetting
  figure that needs more routers may use its own small network of A, B, C…
- Example addresses elsewhere come from the documentation ranges (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24) or private ones.
- Never invent other names, addresses or MAC addresses for these machines. A past question keeps its own network, of course.
- Scenes do not hand over to each other. The finale places them.

## Rules apart from drawing

What a protocol does is written as **plain functions, apart from the picture**: CRC division, a window run, CSMA/CD, cutting a packet, the longest
prefix, distance vector, Dijkstra, the congestion window, a DNS walk.

- They are **TypeScript**, in `client/src/motion/network/rules/<name>.ts`: no React, no pixels, no import from a view. Numbers in, a list of
  events or a result out. Names and one-line comments that a reader understands. This is what lessons **and the finale** run.
- The first comment of the file lists its exports. Topic 7 imports from there and from nowhere else.
- The proofs are **Python**, in `_checks/cn/`, written apart from the TypeScript. A test in `tests/network-<topic>.test.js` runs both on many
  random inputs and compares them, as `tests/compiler-flow.test.js` does. Two programs that agree are the evidence.

**Already written, and what to change.** Both are good; only the place moves (`git mv`, then the imports in the tests):

| Now | Becomes | Also |
|---|---|---|
| `network/ip.ts` (topic 4) | `network/rules/ip.ts` | nothing: this file and its test are the pattern to follow |
| `network/routing/engine.ts` (topic 5) | `network/rules/routing.ts` | |
| `network/routing/pictures.ts` (topic 5) | stays; `views/routing.ts` says `export { views } from '../routing/pictures.ts'` | figure files get `"kind": "network"`. `journeySteps` is cut into five acts, one view each, without numbers in the step titles, and played with `acts`. The network drawing moves from `m.graph` to the `map` panel, so routers, links and packets look as in every other topic: put the matrix or table beside it as a `table` panel. The big scene uses R1, R2, R3 and named costs where it can; small figures keep A, B, C |

## Symbols and units, the same in every chapter

| Symbol | Meaning |
|---|---|
| L, R | bits in a frame or packet, header included; rate of a link in bits per second (not B) |
| d, v | length of a link; speed of the signal |
| Tt = L / R, Tp = d / v | transmission delay, propagation delay |
| a = Tp / Tt | the wire's length, measured in frames |
| RTT | round-trip time; 2 Tp when everything else is negligible |
| η | efficiency or utilisation, between 0 and 1 |
| W, k | window in frames; bits of a sequence number |
| N, h | number of packets, stations or hosts (said where used); number of links |
| p, G, S | chance to send; offered load; throughput, both in frames per frame time |
| cwnd, rwnd, ssthresh, MSS | as in the RFCs, in upright letters |

- Rates: k, M, G are powers of ten. Sizes of windows, buffers and files: K and M are 2^10 and 2^20. A question's own words win, and the
  solution says which it used.
- Units: **message, segment** (UDP: datagram)**, packet, frame, bits**. A *packet* belongs to the network layer, a *frame* to the link.
- "Router R1", "host A", "the sender", "the receiver". Never "node" when the machine is known.
- Colours of layers are fixed (`network.css`): a header has the colour of its layer in every figure of the course.

## Order of work inside a topic

1. Read the four files above, two lessons of `/courses/cd` in the browser, and every one of your PYQs in full with its solution.
2. Work out every key by program. Write your rules file and its test.
3. Build **the big scene** of your topic, then one lesson completely, and hold both against the benchmark. Push.
4. Write the rest. Then a second pass: missing kinds of question, examples, tricks, figures, wording.
5. Run the checks of `cn/BENCHMARK.md`, look at every figure at 1280 px and 360 px in both modes, push, report.

## Past questions

- Only questions in `src/gate/questions.json`, by id. **Never type a year, a question or a key from memory.**
- Every PYQ of your part is embedded once with `:::pyq`, in the category the outline gives it. Moving one to a better category of
  yours is fine: change the outline on the same branch.
- **Work out every key again** in your check script. If it differs, stop: write `_errata/cn-NN.md` with the proof and report it. Do not edit
  `questions.json` or `src/gate/fixes/`.
- Every solution needs its trick (`shortcut`), in the form of `toc/BENCHMARK.md` §6. **Many `cn` solutions in the bank are generated text with a
  shortcut that has nothing to do with the question.** Rewrite the solution of each of your questions in `src/gate/solutions/`.
- 14 questions are flagged (`needsReview`); read their `reviewNote` and tell the student plainly when a printed question is flawed.
  `it-2007-cs-74` probably has a wrong stored key; topic 3 writes the erratum, the owner decides.

## The base's last part

When the topics are in: turn plain names into links; link every lesson in `content/nexus/cn.json` and set `notesSubject` and `syllabus` there;
write the formula sheet, the revision page and the trick page; check that `_coverage.md` says 262 of 262; read all lessons in order as a
student would; hold every figure against the animation bar; list anything below it and get it repaired; then one pull request to `main`.

## Books, for facts only

Kurose and Ross, *Computer Networking: A Top-Down Approach*; Tanenbaum and Wetherall, *Computer Networks*; Peterson and Davie, *Computer
Networks: A Systems Approach* (open: https://book.systemsapproach.org); Forouzan, *Data Communications and Networking*; the RFCs. Write
everything in our own words with our own examples and numbers. The third-party handwritten notes are not used (`docs/kb/README.md`).
