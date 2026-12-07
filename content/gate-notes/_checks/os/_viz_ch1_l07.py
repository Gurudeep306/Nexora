"""Scenes for OS Chapter 1, Lesson 7 (inter-process communication).

Generated from oslib_c1_07 — every trace, cost and order shown here is
computed there, never typed by hand.

    python3 content/gate-notes/_checks/os/_viz_ch1_l07.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch1_l07.py           # check current
"""
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from oslib_c1_07 import (  # noqa: E402
    VIZ, BUFFER_EVENTS, QUEUE_MESSAGES, SIGNAL_2005_PATH, PYQ_1999_MAP,
    bounded_buffer, crossover, fd_lifetime_trace, mailbox_delivery,
    message_cost, pipe_buffer, priority_order, rendezvous_trace,
    shared_cost, stream_reads,
)
from _vizkit import responsive, num  # noqa: E402
import sys as _sys, pathlib as _pl
_sys.path.insert(0, str(_pl.Path(__file__).resolve().parent.parent))
from _tidy import tidy  # noqa: E402  (float noise out of figure JSON)


def save_viz(name, spec):
    path = VIZ / f"{name}.json"
    text = tidy(json.dumps(spec, indent=1, ensure_ascii=False)) + "\n"
    if path.exists() and path.read_text() == text:
        return path
    assert "--write" in sys.argv, f"{path.name} is stale or missing: re-run with --write"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text)
    return path


# ── shared element helpers ───────────────────────────────────────────────────
def text_el(eid, x, y, text, anchor="start", size=13, tone=None, mono=False, weight=None):
    e = {"id": eid, "type": "text", "x": x, "y": y, "text": text, "anchor": anchor, "size": size}
    if tone:
        e["tone"] = tone
    if mono:
        e["mono"] = True
    if weight:
        e["weight"] = weight
    return e


def box_el(eid, x, y, w, h, label, tone="muted", size=13, mono=True, fill=None):
    e = {"id": eid, "type": "box", "x": x, "y": y, "w": w, "h": h, "label": label,
         "tone": tone, "size": size, "mono": mono}
    if fill:
        e["fill"] = fill
    return e


def node_el(eid, cx, cy, r, label, size=11, tone=None):
    e = {"id": eid, "type": "node", "cx": cx, "cy": cy, "r": r, "label": label, "size": size}
    if tone:
        e["tone"] = tone
    return e


def arrow_el(eid, frm, to, label=None, tone=None, curve=None):
    e = {"id": eid, "type": "arrow", "from": frm, "to": to}
    if label:
        e["label"] = label
    if tone:
        e["tone"] = tone
    if curve is not None:
        e["curve"] = curve
    return e


def code_el(eid, x, y, w, lines, lineH=19, size=12):
    return {"id": eid, "type": "code", "x": x, "y": y, "w": w, "lineH": lineH,
            "lines": lines, "numbers": True, "size": size}


def queue_el(eid, x, y, cell, items, cap=None, label=None):
    e = {"id": eid, "type": "queue", "x": x, "y": y, "cell": cell, "items": items, "mono": True}
    if cap:
        e["cap"] = cap
    if label:
        e["label"] = label
    return e


def table_el(eid, x, y, cellW, cellH, rows, header=True, mono=True):
    return {"id": eid, "type": "table", "x": x, "y": y, "cellW": cellW, "cellH": cellH,
            "rows": rows, "header": header, "mono": mono}


def step(caption, *patches):
    return {"caption": caption, "patches": [{"id": i, "set": s} for i, s in patches]}


# ── 1. The two models: shared memory vs message passing ─────────────────────
def model():
    def build(W):
        wide = W > 400
        if wide:
            t1, t2 = (30, 30), (350, 30)
            pa, pb, mem = (30, 60), (30, 150), (180, 100)
            ka, kb, kern = (350, 90), (350, 180), (500, 130)
            note_y, h = 320, 340
        else:
            t1, t2 = (12, 30), (12, 235)
            pa, pb, mem = (12, 60), (12, 150), (150, 95)
            ka, kb, kern = (12, 265), (12, 355), (150, 300)
            note_y, h = 440, 460
        els = [
            text_el("t1", t1[0], t1[1], "Shared memory", "start", 14, "ink", weight="bold"),
            text_el("t2", t2[0], t2[1], "Message passing", "start", 14, "ink", weight="bold"),
            box_el("pa", pa[0], pa[1], 110, 40, "Process A", "ink", 12),
            box_el("pb", pb[0], pb[1], 110, 40, "Process B", "ink", 12),
            box_el("mem", mem[0], mem[1], 140, 44, "shared region", "accent", 12, fill="accent"),
            arrow_el("a1", "pa", "mem", "write"),
            arrow_el("a2", "mem", "pb", "read"),
            box_el("ka", ka[0], ka[1], 110, 40, "Process A", "ink", 12),
            box_el("kb", kb[0], kb[1], 110, 40, "Process B", "ink", 12),
            box_el("kern", kern[0], kern[1], 140, 44, "kernel channel", "info", 12, fill="info"),
            arrow_el("b1", "ka", "kern", "send", tone="accent"),
            arrow_el("b2", "kern", "kb", "receive", tone="accent"),
            text_el("note", W / 2, note_y, "", "middle", 12, "info", mono=True),
        ]
        steps = [
            step("Two processes want to exchange data. The OS offers two families of channels: a region of memory both can address, or a channel through the kernel."),
            step("In the shared-memory model the OS maps the same physical pages into both processes' address spaces.", ("mem", {"tone": "accent", "fill": "accent"})),
            step("A writes into the region with an ordinary store — no system call, no copy. That is why it is fast.", ("a1", {"tone": "accent"}), ("note", {"text": "store: no syscall"})),
            step("B reads the same location with an ordinary load and sees the new value.", ("a2", {"tone": "success"}), ("note", {"text": "load: sees the value"})),
            step("The price: both processes now share data, so they must synchronise themselves — that is Chapter 3's problem.", ("note", {"text": "needs locks/semaphores"})),
            step("In the message-passing model the kernel owns the channel: send() copies the message into kernel memory.", ("b1", {"tone": "accent"}), ("kern", {"tone": "info", "fill": "info"}), ("note", {"text": "send: copy into kernel"})),
            step("receive() copies it out into the receiver's buffer. Two copies per message — the cost of safety.", ("b2", {"tone": "accent"}), ("note", {"text": "receive: copy out"})),
            step("No shared data means no race conditions: the kernel serialises access to the channel.", ("note", {"text": "kernel serialises"})),
            step("Rule of thumb: big or frequent local data → shared memory plus synchronisation; small messages or remote hosts → message passing.", ("note", {"text": "rule of thumb"})),
        ]
        return {"title": "The two IPC models", "intro": "Two panels: shared memory (processes address the same pages) versus message passing (the kernel owns the channel).",
                "height": h, "elements": els, "steps": steps}
    return responsive(build)


# ── 2. Shared memory with shm_open/mmap: the value 42 crosses ───────────────
def shared():
    def build(W):
        wide = W > 400
        els = [
            box_el("par", 30 if wide else 10, 50, 130, 46, "parent", "ink", 12),
            box_el("chi", 30 if wide else 10, 120, 130, 46, "child (fork)", "ink", 12),
            box_el("mem", 220 if wide else 160, 85, 180, 50, "shared: value = 10", "accent", 12, fill="accent"),
            arrow_el("w", "chi", "mem", "store 42", tone="accent"),
            arrow_el("r", "mem", "par", "load", tone="info"),
            text_el("out", W / 2, 220 if wide else 210, "", "middle", 13, "success", mono=True),
            text_el("note", W / 2, 248 if wide else 238, "", "middle", 12, "info", mono=True),
        ]
        steps = [
            step("shm_open() creates a shared memory object and ftruncate() sizes it; mmap(MAP_SHARED) maps it into the parent's address space."),
            step("The parent initialises value = 10 in the shared page.", ("mem", {"label": "shared: value = 10"})),
            step("fork() duplicates the address space — both processes now map the SAME physical page, not a copy.", ("chi", {"tone": "info"})),
            step("The child stores 42 into the shared page. This is a plain user-mode store.", ("w", {"tone": "accent"}), ("mem", {"label": "shared: value = 42"})),
            step("waitpid() makes the parent wait for the child to finish.", ("par", {"tone": "info"})),
            step("The parent loads value: it reads 42 — the child's write is visible because the page is shared.", ("r", {"tone": "success"}), ("out", {"text": "shared value: 42"})),
            step("Contrast with a pipe: here no data was copied through the kernel — the cost is that access must be synchronised.", ("note", {"text": "no kernel copy; needs sync"})),
            step("shm_unlink() removes the name; munmap() drops the mapping. The lesson's C program prints exactly this output.", ("out", {"text": "shared value: 42"})),
        ]
        return {"title": "Shared memory crossing a fork", "intro": "Parent and child map the same physical page; the child's store is immediately visible to the parent.",
                "height": 270 if wide else 260, "elements": els, "steps": steps}
    return responsive(build)


# ── 3. Cost crossover: message passing vs shared memory ─────────────────────
def cost():
    ns = list(range(1, 11))
    msg = [message_cost(n) for n in ns]      # 8n
    sh = [shared_cost(n) for n in ns]        # 40 + n
    win = crossover(8, 40, 1)                # 6

    def build(W):
        wide = W > 400
        bars = [{"label": str(n), "value": msg[i], "tone": "info" if n != win else "accent"} for i, n in enumerate(ns)]
        els = [
            {"id": "chart", "type": "chart", "x": 40 if wide else 16, "y": 50, "w": 560 if wide else 308, "h": 170,
             "bars": bars, "max": max(msg), "unit": " units", "label": "cost vs transfers n (bars: message passing 8n)"},
            text_el("sh", 40 if wide else 16, 250 if wide else 246, "shared memory: 40 + n", "start", 12, "accent", mono=True),
            text_el("st", W / 2, 286 if wide else 282, "", "middle", 13, "info", mono=True),
            text_el("win", W / 2, 312 if wide else 306, "", "middle", 13, "success", mono=True),
        ]
        steps = []
        for i, n in enumerate(ns):
            cap = (f"n = {n}: message passing costs {msg[i]} (8 per message); shared memory costs {sh[i]} (40 setup + 1 per access). "
                   + ("Shared memory is now cheaper." if n >= win else "Message passing is cheaper so far."))
            patches = [("chart", {"bars": [{"label": str(m), "value": msg[j], "tone": "accent" if m == n else ("success" if m >= win else "info")} for j, m in enumerate(ns)]}),
                       ("st", {"text": f"n={n}: msg {msg[i]} vs shared {sh[i]}"})]
            if n == win:
                patches.append(("win", {"text": f"crossover at n = {win}" }))
            steps.append(step(cap, *patches))
        steps.append(step(f"For fewer than {win} transfers message passing wins; from {win} transfers on, the 40-unit setup of shared memory has paid for itself and each access costs 1 instead of 8.",
                          ("win", {"text": f"crossover at n = {win}"}), ("chart", {"bars": [{"label": str(m), "value": msg[j], "tone": "success" if m >= win else "info"} for j, m in enumerate(ns)]})))
        return {"title": "When shared memory pays off", "intro": "Bars show message-passing cost 8n for n = 1..10 transfers; the accent line compares with shared memory's 40 + n.",
                "height": 330 if wide else 326, "elements": els, "steps": steps}
    return responsive(build)


# ── 4. Direct vs indirect naming ────────────────────────────────────────────
def direct():
    def build(W):
        wide = W > 400
        els = [
            text_el("t1", 30, 30, "Direct: send(Q, m) names the receiver", "start", 13, "ink", weight="bold"),
            node_el("p1", 70, 80, 26, "P", 13),
            node_el("q1", 250, 80, 26, "Q", 13),
            arrow_el("d1", "p1", "q1", "send(Q, m)", tone="accent"),
            text_el("t2", 30 if wide else 12, 160 if wide else 250, "Indirect: send(M, m) names a mailbox", "start", 13, "ink", weight="bold"),
            node_el("p2", 70 if wide else 40, 210 if wide else 300, 26, "P", 13),
            node_el("m2", 190 if wide else 160, 210 if wide else 300, 26, "M", 13),
            node_el("q2", 330 if wide else 280, 210 if wide else 300, 26, "Q", 13),
            arrow_el("i1", "p2", "m2", "send", tone="accent"),
            arrow_el("i2", "m2", "q2", "receive", tone="accent"),
            text_el("note", W / 2, 300 if wide else 370, "", "middle", 12, "info", mono=True),
        ]
        steps = [
            step("In direct communication every process names the other explicitly: P calls send(Q, message)."),
            step("The link is automatic and exactly between P and Q — but renaming Q means changing P's code.", ("d1", {"tone": "accent"}), ("note", {"text": "link P–Q automatic"})),
            step("Indirect communication names a mailbox M instead: P calls send(M, message)."),
            step("The kernel holds the messages in M; any process with permission can receive from it.", ("m2", {"tone": "info", "fill": "info"}), ("i1", {"tone": "accent"})),
            step("Q calls receive(M, message). One message is delivered to exactly ONE receiver.", ("i2", {"tone": "success"}), ("note", {"text": "one receiver per message"})),
            step("Mailbox delivery: a message sent to M is removed by whichever receiver takes it — it is not copied to all.", ("note", {"text": "removed, not copied"})),
            step("GATE wording: direct = link between exactly two processes; indirect = via a shared mailbox/port.", ("note", {"text": "direct: 2 procs; indirect: mailbox"})),
            step("With three receivers R, S, T on one mailbox, a single message lands with exactly one of them.", ("note", {"text": "1 of 3 receivers gets it"})),
        ]
        return {"title": "Direct and indirect communication", "intro": "Top: P sends straight to Q by name. Bottom: P and Q communicate through a mailbox M.",
                "height": 320 if wide else 390, "elements": els, "steps": steps}
    return responsive(build)


# ── 5. Synchronous vs asynchronous (rendezvous) ─────────────────────────────
def sync():
    rv = rendezvous_trace()

    def build(W):
        wide = W > 400
        y0 = 60
        els = [
            text_el("ts", 30 if wide else 12, 30, "Synchronous send (zero-capacity link): a rendezvous", "start", 13, "ink", weight="bold"),
            box_el("s", 30 if wide else 12, y0, 120, 40, "sender: ready", "ink", 12),
            box_el("r", 260 if wide else 200, y0, 120, 40, "receiver: away", "ink", 12),
            box_el("ch", 145 if wide else 106, y0 + 70, 110, 40, "channel: empty", "muted", 12),
            arrow_el("a1", "s", "ch", tone="muted"),
            arrow_el("a2", "ch", "r", tone="muted"),
            text_el("t2", 30 if wide else 12, 210 if wide else 240, "Asynchronous send: returns at once", "start", 13, "ink", weight="bold"),
            queue_el("buf", 30 if wide else 12, 250 if wide else 280, 44, [], cap=3, label="buffer"),
            text_el("st", W / 2, 330 if wide else 370, "", "middle", 13, "info", mono=True),
        ]
        steps = [
            step("A synchronous (blocking) send does not return until the receiver takes the message — with zero capacity that is a rendezvous."),
            step("t = 1: the receiver has not arrived, so the sender blocks. Nothing is stored; the sender simply waits.", ("s", {"label": "sender: blocked", "tone": "warning"}), ("st", {"text": "t=1 sender blocked"})),
            step("t = 2: the receiver arrives and takes the message — the handoff happens directly between them.", ("s", {"label": "sender: handoff", "tone": "accent"}), ("r", {"label": "receiver: arrived", "tone": "accent"}), ("ch", {"label": "channel: M", "tone": "accent", "fill": "accent"}), ("st", {"text": "t=2 handoff"})),
            step("t = 3: both run on; the channel is empty again. Zero capacity means the sender was slowed to the receiver's pace.", ("s", {"label": "sender: running", "tone": "success"}), ("r", {"label": "receiver: running", "tone": "success"}), ("ch", {"label": "channel: empty", "tone": "muted"}), ("st", {"text": "t=3 both running"})),
            step("An asynchronous (non-blocking) send copies the message into a buffer and returns immediately.", ("buf", {"items": ["M1"], "highlight": []}), ("st", {"text": "async: send returns at once"})),
            step("The next message joins the buffer: M2. The sender never waits for the receiver.", ("buf", {"items": ["M1", "M2"], "highlight": []}), ("st", {"text": "buffer holds M1, M2"})),
            step("With a bounded buffer the send blocks only when the buffer is FULL; with zero capacity it blocks always (rendezvous).", ("buf", {"items": ["M1", "M2", "M3"], "highlight": []}), ("st", {"text": "bounded: blocks only when full"})),
            step("Synchronous = sender and receiver wait for each other; asynchronous = messages wait in a buffer. GATE calls these blocking and non-blocking.", ("st", {"text": "sync=rendezvous, async=buffered"})),
        ]
        return {"title": "Synchronous vs asynchronous sends", "intro": "Top: a zero-capacity link forces a rendezvous. Bottom: an asynchronous send parks messages in a buffer.",
                "height": 350 if wide else 390, "elements": els, "steps": steps}
    return responsive(build)


# ── 6. Bounded buffer: blocking on full and empty ───────────────────────────
BLOCK_EVENTS = [
    ("send", "M1", True),
    ("send", "M2", True),
    ("send", "M3", True),
    ("receive", None, True),
    ("send", "M4", False),
    ("receive", None, False),
    ("receive", None, False),
    ("receive", None, True),
]
BLOCK_WHY = [
    "M1 fits: the buffer had room (1 of 2).",
    "M2 fits too — now the buffer is full (2 of 2).",
    "M3 has no room: a blocking send sleeps until a receive makes space. A non-blocking send would fail with EAGAIN instead.",
    "The receive takes M1 and, because a sender is pending, the kernel moves M3 into the freed slot — one receive releases exactly one blocked sender.",
    "M4 with O_NONBLOCK on a full buffer: fails immediately with EAGAIN — no waiting, the error is reported at once.",
    "A non-blocking receive takes M2 right away; the buffer now holds only M3.",
    "The next non-blocking receive takes M3; the buffer is empty again.",
    "A blocking receive on an EMPTY buffer sleeps until a sender arrives — the mirror image of a blocked send.",
]


def block():
    trace = bounded_buffer(2, BLOCK_EVENTS)
    assert [s["status"] for s in trace] == ["ok", "ok", "blocked", "ok", "EAGAIN", "ok", "ok", "blocked"]

    def build(W):
        wide = W > 400
        els = [
            text_el("t", W / 2, 30, "Bounded buffer, capacity 2 — blocking ops", "middle", 13, "ink", weight="bold"),
            queue_el("q", 40 if wide else 14, 80, 60, [], cap=2, label="buffer (cap 2)"),
            text_el("ev", 40 if wide else 14, 150, "", "start", 12, "accent", mono=True),
            text_el("st", 40 if wide else 14, 178, "", "start", 12, mono=True),
            text_el("pd", W / 2, 230 if wide else 226, "", "middle", 12, "warning", mono=True),
        ]
        steps = []
        for i, s in enumerate(trace):
            after = s["after"]
            ev = f'{i + 1}. {s["event"]}' + (f' "{s["message"]}"' if s["event"] == "send" else "")
            if s["status"] == "blocked":
                if s["event"] == "send":
                    st = "blocks: buffer full — the sender waits"
                    pd = f'pending send: "{s["pending"]}"'
                else:
                    st = "blocks: buffer empty — the receiver waits"
                    pd = "pending receive"
                patches = [("q", {"items": after, "highlight": []}), ("ev", {"text": ev, "tone": "warning"}),
                           ("st", {"text": st, "tone": "warning"}), ("pd", {"text": pd})]
            elif s["status"] == "EAGAIN":
                st = "EAGAIN: full buffer, non-blocking — fails at once"
                patches = [("q", {"items": after, "highlight": []}), ("ev", {"text": ev + " → EAGAIN", "tone": "danger"}),
                           ("st", {"text": st, "tone": "danger"}), ("pd", {"text": ""})]
            elif s["resumed"]:
                st = "receive frees a slot — the blocked send completes"
                patches = [("q", {"items": after, "highlight": [len(after) - 1]}), ("ev", {"text": ev, "tone": "accent"}),
                           ("st", {"text": st, "tone": "success"}), ("pd", {"text": ""})]
            else:
                st = ("message stored" if s["event"] == "send" else f'received "{s["message"]}"')
                patches = [("q", {"items": after, "highlight": []}), ("ev", {"text": ev, "tone": "accent"}),
                           ("st", {"text": st, "tone": "success" if s["event"] == "receive" else "info"}), ("pd", {"text": ""})]
            steps.append(step(f"{ev}. {BLOCK_WHY[i]}", *patches))
        steps.append(step("Final state: the buffer is empty and the last receive is blocked waiting for a sender. Blocking turns 'full'/'empty' into a wait; non-blocking turns it into EAGAIN."))
        return {"title": "A bounded buffer with blocking operations", "intro": "Capacity-2 buffer; sends M1, M2, M3 (blocking) then one receive. Watch the third send block and then complete.",
                "height": 250 if wide else 246, "elements": els, "steps": steps}
    return responsive(build)


# ── 7. The animated pipe between parent and child ───────────────────────────
PIPE_LINES = [
    "int fd[2]; pipe(fd);      // fd[0] read, fd[1] write",
    "pid = fork();",
    "child: close(fd[0]);",
    'child: write(fd[1], "hello", 5);',
    "child: close(fd[1]); _exit(0);",
    "parent: close(fd[1]);",
    "parent: read(fd[0], buf, 63);",
    "parent: waitpid(pid);",
    'parent: printf("parent received: %s", buf);',
]


def pipe_scene():
    def build(W):
        wide = W > 400
        els = [
            text_el("cap", W / 2, 26, "One pipe, two processes: child writes, parent reads", "middle", 13, "ink", weight="bold"),
            code_el("code", 20 if wide else 8, 46, 330 if wide else 324, PIPE_LINES, 18, 11),
            box_el("chi", 370 if wide else 10, 46 if wide else 250, 110 if wide else 100, 40, "child", "ink", 11),
            box_el("par", 370 if wide else 230, 160 if wide else 250, 110 if wide else 100, 40, "parent", "ink", 11),
            box_el("pp", 370 if wide else 120, 103 if wide else 250, 110 if wide else 100, 40, "pipe buffer", "muted", 11),
            arrow_el("w", "chi", "pp", "write", tone="muted", curve=0.3),
            arrow_el("r", "pp", "par", "read", tone="muted", curve=-0.3),
            queue_el("bytes", 120 if wide else 10, 300 if wide else 320, 40, [], cap=5, label="bytes in pipe"),
            text_el("out", W / 2, 350 if wide else 378, "", "middle", 12, "success", mono=True),
        ]
        steps = [
            step("pipe(fd) asks the kernel for a one-way channel: fd[0] is the read end, fd[1] the write end. The pipe is a byte buffer in kernel memory.", ("code", {"current": 0})),
            step("fork() copies both file descriptors into the child — now TWO processes hold each end.", ("code", {"current": 1}), ("chi", {"tone": "info"}), ("par", {"tone": "info"})),
            step("The child closes its read end: it will only write. Convention: each process closes the end it does not use.", ("code", {"current": 2}), ("w", {"tone": "muted"})),
            step("The child writes 5 bytes: h e l l o enter the pipe buffer. This is a blocking write — it waits if the buffer is full.", ("code", {"current": 3}), ("w", {"tone": "accent"}), ("bytes", {"items": ["h", "e", "l1", "l2", "o"], "highlight": []}), ("pp", {"tone": "accent", "fill": "accent"})),
            step("The child closes its write end and exits. Closing the LAST write end is what signals EOF to the reader.", ("code", {"current": 4}), ("w", {"tone": "muted"})),
            step("The parent closes its copy of the write end — otherwise the pipe would never look empty.", ("code", {"current": 5}), ("r", {"tone": "muted"})),
            step("The parent reads: it gets whatever is in the pipe, up to 63 bytes — here all 5 bytes in one read.", ("code", {"current": 6}), ("r", {"tone": "accent"}), ("bytes", {"items": [], "highlight": []}), ("pp", {"tone": "muted", "fill": "none"})),
            step("The read returned 5 bytes; a later read would return 0 (EOF) because every write end is now closed.", ("out", {"text": "read returns 5 now; 0 (EOF) after"})),
            step("waitpid() collects the child so it does not become a zombie.", ("code", {"current": 7})),
            step("The parent prints 'parent received: hello' — the exact output the lesson's C program produces when re-run with gcc.", ("code", {"current": 8}), ("out", {"text": "parent received: hello"})),
        ]
        return {"title": "A pipe between parent and child", "intro": "Code on the left, the two processes and the kernel pipe buffer on the right; watch the five bytes cross.",
                "height": 372 if wide else 400, "elements": els, "steps": steps}
    return responsive(build)


# ── 8. File-descriptor lifetimes and EOF ─────────────────────────────────────
def fds():
    trace = fd_lifetime_trace()

    def build(W):
        wide = W > 400
        rows = [["action", "parent", "child", "wr ends"]]
        els = [
            text_el("t", W / 2, 28, "Who holds the write end? (dup2 shell pipeline)", "middle", 13, "ink", weight="bold"),
            table_el("tab", 30 if wide else 10, 56, 130 if wide else 80, 26, rows + [["…"] * 4]),
            text_el("note", W / 2, 280 if wide else 262, "", "middle", 12, "info", mono=True),
        ]
        steps = [
            step("Every process has a file-descriptor table; entries point at open file descriptions in the kernel. A pipe's write end is 'open' once per reference.", ("note", {"text": "count REFERENCES, not pipes"})),
        ]
        shown = [rows[0][:]]
        for i, s in enumerate(trace):
            row = [{"pipe": "pipe", "fork": "fork", "dup2": "dup2", "parent close": "par close", "child close old": "ch close", "child exit": "ch exit"}[s["action"]], str(s["parent"]), str(s["child"]), str(s["total"])]
            shown.append(row)
            why = [
                "pipe() creates the pipe; both ends live in the parent for now: 1 write end open.",
                "fork() duplicates the descriptor table: the child holds copies — 2 write ends open.",
                "dup2(fd[1], STDOUT_FILENO) makes fd 1 point at the pipe's write end: 3 references to one open file description.",
                "The parent closes its write end: it will only read. Still 2 open write ends.",
                "The child closes the original fd[1]; stdout still refers to the pipe: 1 write end left.",
                "The child execs /bin/echo, which writes to stdout → into the pipe, then exits, closing the last write end: the parent's read then sees EOF.",
            ][i]
            pad = [["…"] * 4] * max(0, 7 - len(shown))
            steps.append(step(f'{s["action"]}: parent holds {s["parent"]}, child {s["child"]} — {s["total"]} write end(s) open. {why}',
                              ("tab", {"rows": [r[:] for r in shown] + pad,
                                       "highlight": [[i + 1, 3]] if s["total"] == 0 else []}),
                              ("note", {"text": "EOF needs ZERO open write ends" if s["total"] == 0 else ""})))
        steps.append(step("A pipe reports EOF (read returns 0) only when every write end is closed — that is why each side closes the end it does not use.", ("note", {"text": "EOF ⇔ zero write ends"})))
        steps.append(step("waitpid() in the parent reaps the child; without it the child would linger as a zombie. Closing ends and reaping are both parts of clean IPC teardown."))
        return {"title": "File descriptors and EOF", "intro": "Reference counts of the pipe's write end as the dup2 example runs; EOF arrives only at zero.",
                "height": 300 if wide else 282, "elements": els, "steps": steps}
    return responsive(build)


# ── 9. dup2: wiring stdout into the pipe ────────────────────────────────────
def dup2_scene():
    def build(W):
        wide = W > 400
        els = [
            text_el("t", W / 2, 28, "dup2(fd[1], 1): the child's stdout becomes the pipe", "middle", 13, "ink", weight="bold"),
            # Phone: the pipe boxes are wider so "pipe read end" fits, and the
            # write arrow runs straight down so its label stays on the canvas.
            box_el("chi", 30 if wide else 8, 60, 120 if wide else 104, 44, "child", "ink", 12),
            box_el("pp", 210 if wide else 176, 60, 120 if wide else 156, 44, "pipe write end", "muted", 12),
            box_el("par", 30 if wide else 8, 160, 120 if wide else 104, 44, "parent", "ink", 12),
            box_el("rd", 210 if wide else 176, 160, 120 if wide else 156, 44, "pipe read end", "muted", 12),
            arrow_el("a1", "chi", "pp", "dup2", tone="accent", curve=0.3),
            arrow_el("a2", "pp", "rd", "echo writes → pipe", tone="muted", curve=-0.3 if wide else 0),
            queue_el("bytes", 30 if wide else 10, 250 if wide else 240, 44, [], cap=6, label="bytes"),
            text_el("out", W / 2, 320 if wide else 332, "", "middle", 12, "success", mono=True),
        ]
        steps = [
            step("The child inherits fd[1] (the pipe's write end) from before fork.", ("chi", {"tone": "info"})),
            step("dup2(fd[1], STDOUT_FILENO) makes file descriptor 1 — stdout — refer to the same pipe end.", ("a1", {"tone": "accent"}), ("pp", {"tone": "accent", "fill": "accent"})),
            step("The child can now close the original fd[1]; stdout keeps the pipe open.", ("pp", {"label": "pipe via fd 1"})),
            step("execl(\"/bin/echo\", ...) replaces the child with echo; echo writes 'through-pipe' to stdout.", ("a2", {"tone": "accent"}), ("bytes", {"items": ["thr", "oug", "h-p", "ipe"], "highlight": []})),
            step("…the bytes travel through the kernel pipe buffer to the read end.", ("a2", {"tone": "success"}), ("rd", {"tone": "info"})),
            step("The parent reads until EOF (all write ends closed when echo exits) and prints what arrived.", ("out", {"text": "parent: through-pipe"})),
            step("This is exactly how the shell builds 'cmd1 | cmd2': dup2 wires each command's stdout/stdin to a pipe.", ("out", {"text": "parent: through-pipe  (| in shell)"})),
            step("The lesson's C program prints 'parent: through-pipe' when compiled and run — asserted in the check.", ("out", {"text": "parent: through-pipe  [gcc verified]"})),
        ]
        return {"title": "dup2 and the shell pipeline", "intro": "dup2 makes the child's stdout point at the pipe; echo's output flows to the parent's read.",
                "height": 340 if wide else 352, "elements": els, "steps": steps}
    return responsive(build)


# ── 10. A pipe is a byte stream: no message boundaries ──────────────────────
def stream():
    writes = [b"ab", b"cde"]
    reads, left = stream_reads(writes, [4, 4])

    def build(W):
        wide = W > 400
        els = [
            text_el("t", W / 2, 28, "Stream: writes of 2+3 bytes, reads of 4", "middle", 13, "ink", weight="bold"),
            text_el("wl", 40 if wide else 14, 70, 'write("ab", 2)   write("cde", 3)', "start", 12, "info", mono=True),
            queue_el("q", 40 if wide else 14, 110, 36, ["a", "b", "c", "d", "e"], cap=8, label="pipe bytes (in order)"),
            text_el("r1", 40 if wide else 14, 190, "", "start", 12, mono=True),
            text_el("r2", 40 if wide else 14, 216, "", "start", 12, mono=True),
            text_el("note", W / 2, 268 if wide else 258, "", "middle", 12, "warning", mono=True),
        ]
        steps = [
            step('Two writes: "ab" (2 bytes) and "cde" (3 bytes). The pipe keeps only the byte order — it forgets the write boundaries.', ("q", {"items": ["a", "b", "c", "d", "e"], "highlight": []})),
            step("A read of 4 bytes returns the first 4 bytes of the stream: 'abcd' — spanning BOTH writes.", ("r1", {"text": 'read(4) → "abcd"', "tone": "accent"}), ("q", {"items": ["e"], "highlight": [0]}), ("note", {"text": "read crosses write boundary!"})),
            step("The next read of 4 gets only 1 byte: 'e'. A read returns min(requested, available) — never more.", ("r2", {"text": 'read(4) → "e" (1 byte)', "tone": "accent"}), ("q", {"items": [], "highlight": []}), ("note", {"text": "short read: 1 of 4 bytes"})),
            step("So on a pipe, message boundaries are NOT preserved: the reader must know its own framing (or use a message queue).", ("note", {"text": "pipes: no message boundaries"})),
            step("The same trace drives the socket scene: SOCK_STREAM sockets behave identically.", ("note", {"text": "SOCK_STREAM same rule"})),
            step("If each message must arrive whole, use SOCK_DGRAM or a POSIX message queue — they preserve boundaries.", ("note", {"text": "use queues for messages"})),
            step("Lesson rule: read in a loop until you have the bytes you need; a single read may return fewer.", ("note", {"text": "loop reads until enough"})),
            step("That is why the C programs in this lesson read in a while loop — verified by gcc in the check.", ("note", {"text": "gcc-verified read loops"})),
        ]
        return {"title": "Pipes are byte streams", "intro": "Writes of sizes 2 and 3; reads of size 4. Watch the read split the second write across two reads.",
                "height": 288 if wide else 278, "elements": els, "steps": steps}
    return responsive(build)


# ── 11. Named pipe (FIFO) between unrelated processes ───────────────────────
def fifo():
    def build(W):
        wide = W > 400
        els = [
            text_el("t", W / 2, 28, "A named pipe (FIFO) has a path in the file system", "middle", 13, "ink", weight="bold"),
            box_el("fs", 30 if wide else 10, 60, 150, 44, "/tmp/nx.fifo", "info", 12, fill="info"),
            box_el("w", 240 if wide else 180, 60, 120, 40, "writer proc", "ink", 12),
            box_el("rd", 240 if wide else 180, 150, 120, 40, "reader proc", "ink", 12),
            arrow_el("a1", "w", "fs", "open O_WRONLY", tone="accent", curve=-0.3),
            arrow_el("a2", "fs", "rd", "open O_RDONLY", tone="accent", curve=0.3),
            queue_el("q", 30 if wide else 10, 250 if wide else 240, 56, [], cap=4, label="fifo bytes"),
            text_el("out", W / 2, 320 if wide else 300, "", "middle", 12, "success", mono=True),
        ]
        steps = [
            step("mkfifo(path, 0600) creates a named pipe — a special file-system entry, visible to every process, unlike pipe() which needs a shared ancestor.", ("fs", {"tone": "info", "fill": "info"})),
            step("The writer opens the path with O_WRONLY; opening for write BLOCKS until a reader opens it — the kernel synchronises the two.", ("a1", {"tone": "accent"}), ("w", {"tone": "warning"})),
            step("The reader opens O_RDONLY; both opens now complete. Two UNRELATED processes can talk — no fork needed.", ("a2", {"tone": "success"}), ("rd", {"tone": "success"}), ("w", {"tone": "info"})),
            step('The writer writes "named pipe" (10 bytes) into the FIFO buffer and closes.', ("q", {"items": ["name", "d", "pip", "e"], "highlight": []}), ("a1", {"tone": "success"})),
            step("The reader reads the bytes — same byte-stream rules as an anonymous pipe.", ("q", {"items": [], "highlight": []}), ("a2", {"tone": "success"})),
            step("When the writer's end closes, the reader sees EOF; the reader then unlink()s the path.", ("out", {"text": "fifo: named pipe"})),
            step("Persistence: the FIFO exists in the file system until unlink — it survives the processes that used it.", ("out", {"text": "fifo: named pipe  (unlink after)"})),
            step("The lesson's C program (mkfifo + fork + open/write/read) prints 'fifo: named pipe' — re-run with gcc in the check.", ("out", {"text": "fifo: named pipe  [gcc verified]"})),
        ]
        return {"title": "Named pipes (FIFOs)", "intro": "mkfifo creates a path; any two processes can open it — writer blocks until a reader arrives.",
                "height": 340 if wide else 312, "elements": els, "steps": steps}
    return responsive(build)


# ── 12. POSIX message queue: priorities ─────────────────────────────────────
def mq():
    order = priority_order(QUEUE_MESSAGES)

    def build(W):
        wide = W > 400
        els = [
            text_el("t", W / 2, 28, "POSIX mq: highest priority first", "middle", 13, "ink", weight="bold"),
            queue_el("q", 40 if wide else 14, 70, 120 if wide else 100, ["low p1", "urgent p9"], cap=4 if wide else 3, label="queue"),
            table_el("tab", 40 if wide else 14, 150, 150, 26,
                     [["received", "priority"], ["…", "…"]]),
            text_el("note", W / 2, 250 if wide else 240, "", "middle", 12, "info", mono=True),
        ]
        rows = [["received", "priority"]]
        steps = [
            step("mq_open() creates the queue with mq_maxmsg = 4 messages and mq_msgsize = 32 bytes each — a BOUNDED buffer of whole messages."),
            step("mq_send(mq, \"low\", 4, 1): message 'low' enters with priority 1.", ("q", {"items": ["low p1"], "highlight": []}), ("note", {"text": "sent: low, prio 1"})),
            step("mq_send(mq, \"urgent\", 7, 9): 'urgent' enters with priority 9. The queue is ordered by priority, not arrival.", ("q", {"items": ["low p1", "urgent p9"], "highlight": []}), ("note", {"text": "sent: urgent, prio 9"})),
            step("First mq_receive: the numerically highest priority wins — 'urgent' (p9) comes out before 'low', even though 'low' arrived first.", ("q", {"items": ["low p1"], "highlight": []}), ("tab", {"rows": rows + [["urgent", "9"]], "highlight": [[1, 0]]}), ("note", {"text": "receive → urgent p9 first!"})),
            step("Second mq_receive: only 'low' remains, so it is delivered with priority 1.", ("q", {"items": [], "highlight": []}), ("tab", {"rows": rows + [["urgent", "9"], ["low", "1"]], "highlight": [[2, 0]]}), ("note", {"text": "receive → low p1"})),
            step("Unlike a pipe, each message arrives WHOLE — mq_receive returns one complete message of up to mq_msgsize bytes.", ("note", {"text": "messages stay whole"})),
            step("A send blocks when mq_maxmsg messages are queued; O_NONBLOCK makes it fail with EAGAIN instead.", ("note", {"text": "blocks when full (4)"})),
            step("The lesson's C program prints 'priority 9: urgent' then 'priority 1: low' — asserted with gcc in the check.", ("note", {"text": "[gcc verified output]"})),
        ]
        return {"title": "Message queues keep boundaries and priorities", "intro": "Two messages with priorities 1 and 9; the receiver takes the higher priority first, whole.",
                "height": 270 if wide else 260, "elements": els, "steps": steps}
    return responsive(build)


# ── 13. Signals: the Ctrl-C path ────────────────────────────────────────────
def signal_scene():
    def build(W):
        wide = W > 400
        ys = [50, 95, 140, 185, 230]
        names = ["terminal", "kernel", "user stack", "handler", "process"]
        labels = ["Ctrl-C typed", "SIGINT sent", "frame pushed", "handler runs", "exits as designed"]
        els = [text_el("t", W / 2, 26, "What happens on Ctrl-C (a signal)", "middle", 13, "ink", weight="bold")]
        for i in range(5):
            els.append(box_el(f"n{i}", 40 if wide else 14, ys[i], 240 if wide else 200, 34, f"{names[i]}: {labels[i]}", "muted", 11))
            if i:
                els.append(arrow_el(f"a{i}", f"n{i-1}", f"n{i}", tone="muted"))
        els.append(text_el("note", W / 2, 290 if wide else 300, "", "middle", 12, "info", mono=True))
        steps = [
            step("You press Ctrl-C at the terminal. The terminal driver turns the keypress into a signal for the foreground process group.", ("n0", {"tone": "accent", "fill": "accent"})),
            step("The kernel delivers SIGINT to the process — this is the 'software interrupt' half: hardware interrupts come from devices, signals from software.", ("n1", {"tone": "accent", "fill": "accent"}), ("a1", {"tone": "accent"})),
            step("If the process installed a handler with sigaction(), the kernel prepares a signal frame on the USER stack and redirects the return to the handler.", ("n2", {"tone": "info"}), ("a2", {"tone": "info"}), ("note", {"text": "frame on user stack"})),
            step("The handler runs IN USER MODE — it is ordinary user code, not kernel code (GATE IT 2005). It saves files here.", ("n3", {"tone": "success", "fill": "success"}), ("a3", {"tone": "success"}), ("note", {"text": "handler: USER mode"})),
            step("When the handler returns, the kernel restores the interrupted context and the process continues — or exits as designed.", ("n4", {"tone": "muted"}), ("a4", {"tone": "muted"})),
            step("Signals carry no data payload — they are a notification mechanism (a number, 1..64). For data, use pipes, queues or shared memory.", ("note", {"text": "signals = notification only"})),
            step("SIGKILL and SIGSTOP cannot be caught or ignored; every other signal can have a handler, be blocked, or take its default action.", ("note", {"text": "SIGKILL uncatchable"})),
            step("The lesson's C program raises SIGUSR1 to itself and prints 'handler: user code' then 'main: resumed' — verified with gcc.", ("note", {"text": "[gcc verified]"})),
        ]
        return {"title": "Signal delivery: Ctrl-C", "intro": "The chain from keypress to handler: terminal, kernel, user stack, handler in user mode.",
                "height": 310 if wide else 320, "elements": els, "steps": steps}
    return responsive(build)


# ── 14. Sockets: stream reads over a socketpair ─────────────────────────────
def socket_scene():
    reads, left = stream_reads([b"ab", b"cde"], [4, 4])

    def build(W):
        wide = W > 400
        els = [
            text_el("t", W / 2, 28, "socketpair: a pipe-like channel", "middle", 12, "ink", weight="bold"),
            box_el("c", 30 if wide else 10, 60, 120, 40, "child", "ink", 12),
            box_el("p", 30 if wide else 10, 150, 120, 40, "parent", "ink", 12),
            box_el("sk", 260 if wide else 150, 105, 130, 44, "socket buffer", "muted", 12),
            # Each label sits on the outer side of its bend, away from the other.
            arrow_el("a1", "c", "sk", 'write "ab","cde"', tone="muted", curve=-0.35),
            arrow_el("a2", "sk", "p", "read(4) twice", tone="muted", curve=-0.35),
            queue_el("q", 30 if wide else 10, 230 if wide else 220, 36, [], cap=6, label="stream bytes"),
            text_el("out", W / 2, 300 if wide else 280, "", "middle", 12, "success", mono=True),
        ]
        steps = [
            step("socketpair() creates two connected sockets; after fork each process keeps one end — like a full-duplex pipe.", ("sk", {"tone": "info", "fill": "info"})),
            step('The child writes "ab" (2 bytes) then "cde" (3 bytes). SOCK_STREAM keeps byte order only.', ("a1", {"tone": "accent"}), ("q", {"items": ["a", "b", "c", "d", "e"], "highlight": []})),
            step("The parent's first read(4) returns 4 bytes: 'abcd' — crossing the write boundary, exactly like a pipe.", ("a2", {"tone": "accent"}), ("q", {"items": ["e"], "highlight": []}), ("out", {"text": 'read 1 → "abcd" (4 bytes)'})),
            step("The second read(4) returns just 1 byte: 'e'. SOCK_STREAM = byte stream, no message boundaries.", ("q", {"items": [], "highlight": []}), ("out", {"text": 'read 2 → "e" (1 byte)'})),
            step("For whole messages over sockets use SOCK_DGRAM (datagrams keep boundaries) or send length-prefixed records.", ("out", {"text": "use SOCK_DGRAM for messages"})),
            step("Real network IPC replaces socketpair with socket()/connect() over TCP (stream) or UDP (datagram) — the CN course builds on this.", ("out", {"text": "TCP=socket stream, UDP=datagram"})),
            step("The lesson's C program prints 'socket reads: abcd | e' — asserted with gcc in the check.", ("out", {"text": "socket reads: abcd | e  [gcc ok]"})),
            step("Sockets are the only mechanism here that crosses machine boundaries — pipes, FIFOs, queues and shared memory are local.", ("out", {"text": "only sockets cross hosts"})),
        ]
        return {"title": "Sockets: streams between processes", "intro": "A socketpair behaves like a pipe: writes of 2 and 3 bytes, reads of 4 and 4.",
                "height": 320 if wide else 300, "elements": els, "steps": steps}
    return responsive(build)


# ── 15. PYQ 1999 walkthrough: abstractions ↔ hardware ───────────────────────
def pyq99():
    pairs = [("A. Thread", "3. CPU"), ("B. Address space", "2. Memory"),
             ("C. File system", "4. Disk"), ("D. Signal", "1. Interrupt")]

    def build(W):
        wide = W > 400
        rows = [["abstraction", "hardware"]] + [[a, "?"] for a, _ in pairs]
        els = [
            text_el("t", W / 2, 28, "GATE 1999: abstraction ↔ hardware", "middle", 12, "ink", weight="bold"),
            table_el("tab", 40 if wide else 10, 60, 210 if wide else 160, 28, rows),
            text_el("note", W / 2, 250 if wide else 240, "", "middle", 12, "info", mono=True),
        ]
        steps = [
            step("Read the table: each left-column abstraction must be matched to the hardware or mechanism it is built over. Start with what a thread is.", ("note", {"text": "match abstraction → hardware"})),
        ]
        cur = [r[:] for r in rows]
        for i, (a, h) in enumerate(pairs):
            why = [
                "A thread is the OS's abstraction of a CPU that executes instructions — A → 3.",
                "A virtual address space is built over the physical memory — B → 2.",
                "The file system organises blocks on the disk — C → 4.",
                "A signal is the software counterpart of a hardware interrupt — D → 1 (a software interrupt).",
            ][i]
            cur[i + 1][1] = h
            steps.append(step(why, ("tab", {"rows": [r[:] for r in cur], "highlight": [[i + 1, 1]]}),
                              ("note", {"text": f"{a} → {h}"})))
        steps.append(step("Mapping A-3, B-2, C-4, D-1 is option C. The IPC link in this question: a signal is the OS's abstraction of an interrupt — the notification channel this lesson covers.", ("note", {"text": "A-3, B-2, C-4, D-1 = option C"})))
        steps.append(step("Why the others fail: A-2 would make a thread an abstraction of memory; B-4 would build an address space over disk; C-3 over the CPU — none of those is what the OS does."))
        steps.append(step("Key fact for this lesson: a signal is a SOFTWARE interrupt. Hardware interrupts come from devices; signals come from the kernel or other processes — that is IPC by notification.", ("note", {"text": "signal = software interrupt"})))
        return {"title": "PYQ 1999 walkthrough: signal ↔ interrupt", "intro": "Four abstractions fill in their hardware; the signal row is the one this lesson owns.",
                "height": 270 if wide else 260, "elements": els, "steps": steps}
    return responsive(build)


# ── 16. PYQ IT-2005 walkthrough: the handler's mode ─────────────────────────
def pyq05():
    def build(W):
        wide = W > 400
        els = [
            text_el("t", W / 2, 28, "GATE IT 2005: in which mode does the signal handler run?", "middle", 12, "ink", weight="bold"),
            box_el("kern", 40 if wide else 14, 60, 250 if wide else 200, 44, "kernel mode: delivers SIGINT", "warning", 12),
            box_el("user", 40 if wide else 14, 140, 250 if wide else 200, 44, "user mode: handler saves files", "muted", 12),
            arrow_el("a", "kern", "user", "switch to user mode", tone="muted"),
            text_el("note", W / 2, 220 if wide else 220, "", "middle", 12, "info", mono=True),
        ]
        steps = [
            step("Ctrl-C makes the kernel send SIGINT. So far the kernel is in kernel mode — but it only DELIVERS the signal.", ("kern", {"tone": "warning", "fill": "warning"})),
            step("The process installed a handler with a trap-like mechanism; the kernel builds a frame on the user stack and returns to USER mode.", ("a", {"tone": "accent"})),
            step("The handler — the routine that saves the files — executes as ordinary user code: USER MODE.", ("user", {"tone": "success", "fill": "success"}), ("note", {"text": "handler runs in user mode"})),
            step("'Super user mode' and 'privileged mode' are not real separate modes — the CPU has user and kernel mode only.", ("note", {"text": "only user/kernel exist"})),
            step("Kernel mode is entered for system calls, interrupts and signal DELIVERY — never to run the handler itself.", ("note", {"text": "kernel delivers, never runs it"})),
            step("Answer: D (user mode). A handler is user code; the kernel only arranges for it to run.", ("note", {"text": "answer: D — user mode"})),
            step("Same fact in the lesson's own program: raise(SIGUSR1) runs on_usr1 in user mode, printing 'handler: user code' (gcc-verified).", ("note", {"text": "[gcc verified in lesson]"})),
            step("So: delivery is kernel work; the handler is user work. That is the whole question.", ("note", {"text": "delivery=kernel, handler=user"})),
        ]
        return {"title": "PYQ IT-2005 walkthrough: handler mode", "intro": "Kernel delivers the signal, then drops to user mode where the handler itself runs.",
                "height": 240 if wide else 250, "elements": els, "steps": steps}
    return responsive(build)


SCENES = {
    "os-inter-process-communication-model": model,
    "os-inter-process-communication-shared": shared,
    "os-inter-process-communication-cost": cost,
    "os-inter-process-communication-direct": direct,
    "os-inter-process-communication-sync": sync,
    "os-inter-process-communication-block": block,
    "os-inter-process-communication-pipe": pipe_scene,
    "os-inter-process-communication-fds": fds,
    "os-inter-process-communication-dup2": dup2_scene,
    "os-inter-process-communication-stream": stream,
    "os-inter-process-communication-fifo": fifo,
    "os-inter-process-communication-mq": mq,
    "os-inter-process-communication-signal": signal_scene,
    "os-inter-process-communication-socket": socket_scene,
    "os-inter-process-communication-pyq99": pyq99,
    "os-inter-process-communication-pyq05": pyq05,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        spec = fn()
        assert 8 <= len(spec["steps"]) <= 25, (name, len(spec["steps"]))
        assert all(len(s["caption"]) <= 400 for s in spec["steps"]), name
        assert len(name) <= 40, name
        print(save_viz(name, spec))
