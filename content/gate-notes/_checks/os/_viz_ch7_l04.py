"""Scenes for OS Chapter 7, Lesson 4 (I/O systems and drivers), generated from
oslib_c7_04.

    python3 content/gate-notes/_checks/os/_viz_ch7_l04.py --write   # regenerate
    python3 content/gate-notes/_checks/os/_viz_ch7_l04.py           # check current

Text-size policy (scripts/gate-notes/viz-audit.mjs renders the wide canvas at
487 px and flags anything under 12 px on screen): on the wide canvas titles are
17-18 units, labels 15-16, notes 15; on the narrow canvas everything stays
>= 12 units. Arrows and lines never carry labels (the caption says it instead).
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import oslib_c7_04 as F  # noqa: E402
from _vizkit import responsive, num  # noqa: E402

# Wide-canvas text sizes; narrow-canvas sizes stay >= 12 units.
TITLE_W, TITLE_N = 17, 14
LABEL_W, LABEL_N = 15, 12
NOTE_W, NOTE_N = 15, 12


# ── small element constructors ───────────────────────────────────────────────
def T(id, x, y, text, size=LABEL_W, anchor="start", mono=False, weight="normal", tone=None):
    e = {"id": id, "type": "text", "x": x, "y": y, "text": text, "size": size,
         "anchor": anchor, "mono": mono, "weight": weight}
    if tone:
        e["tone"] = tone
    return e


def B(id, x, y, w, h, label, tone="ink", fill="none", mono=False, size=LABEL_W):
    return {"id": id, "type": "box", "x": x, "y": y, "w": w, "h": h, "label": label,
            "tone": tone, "fill": fill, "mono": mono, "size": size}


def ND(id, cx, cy, r, label, tone="ink", fill="none", mono=False, size=LABEL_W):
    return {"id": id, "type": "node", "cx": cx, "cy": cy, "r": r, "label": label,
            "tone": tone, "fill": fill, "mono": mono, "size": size}


def AR(id, frm, to, tone=None, dashed=False, curve=None, head="end"):
    # Arrows never carry labels: the step caption says what the arrow means.
    e = {"id": id, "type": "arrow", "from": frm, "to": to, "head": head}
    if tone:
        e["tone"] = tone
    if dashed:
        e["dashed"] = True
    if curve is not None:
        e["curve"] = curve
    return e


def TB(id, x, y, cellW, cellH, rows, highlight=None, header=True, mono=True):
    e = {"id": id, "type": "table", "x": x, "y": y, "cellW": num(cellW), "cellH": cellH,
         "rows": [list(r) for r in rows], "header": header, "mono": mono}
    if highlight:
        e["highlight"] = highlight
    return e


def Q(id, x, y, cell, items, cap):
    return {"id": id, "type": "queue", "x": x, "y": y, "cell": cell, "items": list(items), "cap": cap}


def GR(id, x, y, cols, cell, values, highlight=None, label=None):
    flat = list(values)
    rows = [flat[i:i + cols] for i in range(0, len(flat), cols)]
    e = {"id": id, "type": "grid", "x": x, "y": y, "rows": len(rows),
         "cols": cols, "cell": cell, "values": rows, "mono": True}
    if highlight:
        e["highlight"] = [[i // cols, i % cols] for i in highlight]
    if label:
        e["label"] = label
    return e


def GA(id, x, y, w, h, t0, t1, bars, cursor=None, size=16):
    e = {"id": id, "type": "gantt", "x": x, "y": y, "w": w, "h": h,
         "t0": num(t0), "t1": num(t1), "bars": bars, "size": size}
    if cursor is not None:
        e["cursor"] = num(cursor)
    return e


def CH(id, x, y, w, h, bars, maxv=None, unit=None, label=None):
    e = {"id": id, "type": "chart", "x": x, "y": y, "w": w, "h": h, "bars": bars}
    if maxv:
        e["max"] = maxv
    if unit:
        e["unit"] = unit
    if label:
        e["label"] = label
    return e


def gbar(frm, to, label, tone=None, fill=None):
    b = {"from": num(frm), "to": num(to), "label": label}
    if tone:
        b["tone"] = tone
    if fill:
        b["fill"] = fill
    return b


def walk(title, intro, givens, work, caps, notes, lab2="working"):
    """Standard PYQ walkthrough: a 'given' table on top, a 'working' table that
    fills one row per step, and a running note line. work[0] is the header."""
    n = len(work) - 1
    assert len(notes) == len(caps), title

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        gy = 66
        wy = gy + len(givens) * 26 + 38
        ny = wy + (n + 1) * 26 + 34
        sw = TITLE_W if wide else TITLE_N
        nw = NOTE_W if wide else NOTE_N
        els = [
            T("gl", m, gy - 20, "given in the question", sw, weight="bold"),
            TB("gt", m, gy, (W - 2 * m) / len(givens[0]), 26, givens),
            T("wl", m, wy - 20, lab2, sw, weight="bold"),
            TB("wt", m, wy, (W - 2 * m) / len(work[0]), 26, [work[0]]),
            T("note", W / 2, ny, "", nw, anchor="middle"),
        ]
        steps = []
        for i in range(len(caps)):
            r = min(i + 1, n)
            patches = [
                {"id": "wt", "set": {"rows": work[:r + 1],
                                     "highlight": [[r, c] for c in range(len(work[0]))]}},
                {"id": "note", "set": {"text": notes[i]}},
            ]
            if i == len(caps) - 1:
                patches.append({"id": "note", "set": {"text": notes[i], "weight": "bold", "tone": "success"}})
            steps.append({"caption": caps[i], "patches": patches})
        return {"title": title, "height": int(ny + 24), "intro": intro,
                "elements": els, "steps": steps}

    return responsive(build, wide=560, narrow=340)


# ── 1. I/O hardware layers ───────────────────────────────────────────────────
def hw_layers():
    def build(W):
        wide = W > 400
        cx = W / 2
        y_cpu, y_bus, y_ctl, y_dev = 60, 130, 200, 330 if wide else 320
        lw = LABEL_W if wide else LABEL_N
        sw = NOTE_W if wide else NOTE_N
        bw = 300 if wide else 240
        els = [
            B("cpu", cx - bw / 2, y_cpu - 26, bw, 52, "CPU + memory", "ink", "none", False, lw),
            B("bus", cx - bw / 2, y_bus - 14, bw, 28, "system bus (address/data/control)",
              "muted", "none", False, LABEL_W - 1 if wide else LABEL_N),
            B("ctl", cx - bw / 2, y_ctl - 30, bw, 60, "device controller", "ink", "none", False, lw),
            T("regs", cx, y_dev + 56, "registers: data | status | control",
              NOTE_W - 1 if wide else NOTE_N, anchor="middle", mono=True, tone="muted"),
            B("dev", cx - bw / 2, y_dev - 26, bw, 52, "the device itself (disk, keyboard, printer)",
              "ink", "none", False, LABEL_W - 1 if wide else LABEL_N),
            AR("a1", "cpu", "bus"),
            AR("a2", "bus", "ctl"),
            AR("a3", "ctl", "dev", curve=0.32),
            AR("a4", "dev", "ctl", curve=-0.32),
            T("note", cx, 430 if wide else 420, "", sw, anchor="middle"),
        ]
        return {"title": "I/O hardware: CPU talks to a controller, never to the device",
                "height": 460 if wide else 450,
                "intro": "A device is never wired straight to the CPU. Between them sits a device controller with three registers — data, status, control — and everything crosses the system bus. Watch one read command travel down and the data travel back.",
                "elements": els, "steps": [
                    {"caption": "The CPU and memory sit on one side of the system bus; the device hangs off the other side through its controller. The CPU can only read and write the controller's registers (memory-mapped I/O) or use special in/out instructions (port-mapped I/O).",
                     "patches": [{"id": "cpu", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "note", "set": {"text": "CPU can only address the controller registers"}}]},
                    {"caption": "The controller holds three registers: DATA (the byte or block being transferred), STATUS (ready/busy/error bits), and CONTROL (the command the CPU writes).",
                     "patches": [{"id": "ctl", "set": {"tone": "accent", "fill": "accent"}},
                                 {"id": "regs", "set": {"tone": "accent"}},
                                 {"id": "note", "set": {"text": "data | status | control registers"}}]},
                    {"caption": "Step 1 of a read: the CPU writes the command (e.g. READ sector 7) into the CONTROL register, over the bus. This is a normal memory write — the controller is just an address.",
                     "patches": [{"id": "a1", "set": {"tone": "accent"}}, {"id": "a2", "set": {"tone": "accent"}},
                                 {"id": "note", "set": {"text": "CPU -> control register: command"}}]},
                    {"caption": "Step 2: the controller raises the BUSY bit in its STATUS register and starts the device — the disk seeks, the keyboard waits for a key. The CPU is free to do something else (or, if polling, to ask again and again).",
                     "patches": [{"id": "a3", "set": {"tone": "info"}},
                                 {"id": "note", "set": {"text": "controller drives the device; status = busy"}}]},
                    {"caption": "Step 3: when the device has the data, the controller copies it into its DATA register (or its local buffer for DMA) and clears BUSY / sets a DONE or interrupt bit in STATUS.",
                     "patches": [{"id": "a4", "set": {"tone": "info"}},
                                 {"id": "note", "set": {"text": "device -> controller: data ready"}}]},
                    {"caption": "Step 4 (programmed I/O): the CPU reads the DATA register to fetch the byte. One byte per CPU load — this is why byte-wise programmed I/O is so expensive (GATE 2001).",
                     "patches": [{"id": "a2", "set": {"tone": "warning"}},
                                 {"id": "note", "set": {"text": "CPU reads data register: 1 byte per load"}}]},
                    {"caption": "With DMA the controller moves the WHOLE block between its buffer and memory by itself (stealing bus cycles); the CPU only writes the command at the start and gets ONE interrupt at the end.",
                     "patches": [{"id": "a2", "set": {"tone": "success"}},
                                 {"id": "note", "set": {"text": "DMA: one command, one interrupt, whole block"}}]},
                    {"caption": "Memory-mapped vs port-mapped: some CPUs map the registers into the normal address space (memory-mapped I/O), others have dedicated IN/OUT instructions (isolated I/O). Same registers, different address space; GATE never asks which a specific machine uses.",
                     "patches": [{"id": "bus", "set": {"tone": "info", "fill": "info"}},
                                 {"id": "note", "set": {"text": "memory-mapped I/O vs port-mapped (IN/OUT)"}}]},
                    {"caption": "Summary: device -> controller (data/status/control registers) -> bus -> CPU/memory. The CPU issues commands and moves data only through the controller; DMA lets the controller move blocks alone.",
                     "patches": [{"id": "note", "set": {"text": "CPU talks to the controller; DMA moves blocks", "weight": "bold", "tone": "success"}}]},
                ]}

    return responsive(build)


# ── 2. Polling ───────────────────────────────────────────────────────────────
def polling():
    wait_ms, interval_ms, cost_ms = 10.0, 0.5, 0.05  # each poll costs 50 us
    cost_us = cost_ms * 1000.0
    wasted_us, npolls = F.polling_wasted_us(wait_ms, interval_ms, cost_us)
    total = 20.0  # ms shown: 10 ms wait + 10 ms of real work after

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        gy = 86
        gw = W - 2 * m
        tw = TITLE_W if wide else TITLE_N
        lw = LABEL_W if wide else LABEL_N
        nw = NOTE_W if wide else NOTE_N
        bars = []
        for i in range(npolls):
            bars.append(gbar(i * interval_ms, i * interval_ms + cost_ms, "poll",
                             "warning", "warning"))
        bars.append(gbar(wait_ms, total, "work", "success", "success"))
        els = [
            T("hd", m, 40, "CPU busy-waits for a device that needs 10 ms", tw, weight="bold"),
            T("l1", m, gy - 16, "CPU timeline (ms)", lw, weight="bold"),
            GA("g", m, gy, gw, 34, 0, total, bars[:1], cursor=0),
            TB("tb", m, gy + 62, (W - 2 * m) / 3, 26,
               [["quantity", "value", "meaning"],
                ["polls", f"{npolls}", "one per 0.5 ms"],
                ["wasted", f"{wasted_us:.0f} us", "19 empty polls"]]),
            T("note", W / 2, gy + 62 + 3 * 26 + 44, "", nw, anchor="middle"),
        ]
        steps = []
        for i in range(1, npolls + 1):
            if i < npolls:
                cap = (f"Poll {i} at t = {i * interval_ms:.1f} ms: the CPU asks 'ready?' — each poll costs "
                       f"{cost_us:.0f} us of pure overhead (amber sliver).")
                barset, cur = bars[:i + 1], i * interval_ms
                note, tone = f"{i} polls so far, {max(0, i - 1) * cost_us:.0f} us wasted", "warning"
            else:
                cap = (f"Poll {i} at t = 10.0 ms: the device is finally ready — this poll does useful work.")
                barset, cur = bars, wait_ms
                note, tone = f"{i}th poll finds it ready", "success"
            steps.append({
                "caption": cap + (" The amber slivers pile up: polling burns the CPU just to ask." if i % 5 == 0 else ""),
                "patches": [{"id": "g", "set": {"bars": barset, "cursor": cur}},
                            {"id": "note", "set": {"text": note, "tone": tone}}]})
        steps.append({
            "caption": f"After the device is ready the CPU does 10 ms of real work (green). Total: {npolls} polls, "
                     f"{wasted_us:.0f} us of CPU burned asking 'ready?' — and the CPU was busy the whole 10 ms wait, so polling keeps 100 % of the CPU hostage.",
            "patches": [{"id": "g", "set": {"bars": bars, "cursor": total}},
                        {"id": "tb", "set": {"rows": [["quantity", "value", "meaning"],
                                                      ["polls", f"{npolls}", "one per 0.5 ms"],
                                                      ["wasted", f"{wasted_us:.0f} us", "19 empty polls"],
                                                      ["busy-wait", "100 %", "whole 10 ms"]],
                                     "highlight": [[3, 0], [3, 1], [3, 2]]}},
                        {"id": "note", "set": {"text": f"{wasted_us:.0f} us wasted on {npolls - 1} empty polls", "weight": "bold", "tone": "warning"}}]})
        steps.append({
            "caption": "That is the whole cost of polling: the CPU loops on the STATUS register, so during the wait it does nothing else. Fine for a toaster, terrible for a disk — which is why real systems interrupt or use DMA.",
            "patches": [{"id": "note", "set": {"text": "polling = 100 % CPU hostage during the wait", "weight": "bold", "tone": "success"}}]})
        return {"title": "Polling (busy-wait): the CPU asks 'ready yet?' in a loop",
                "height": int(gy + 62 + 3 * 26 + 74),
                "intro": f"A device needs {wait_ms} ms to get ready. A polling CPU asks every {interval_ms} ms, each ask costing {cost_us:.0f} us. Watch the CPU's timeline fill with amber poll slivers.",
                "elements": els, "steps": steps}

    return responsive(build, wide=560, narrow=340)


# ── 3. Interrupt-driven I/O ──────────────────────────────────────────────────
def interrupt_io():
    # abstract timeline (ms): device busy 0-4, ISR 4-5.2 moves a chunk, CPU works rest
    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        gy = 76
        total = 12.0
        gw = W - 2 * m
        tw = TITLE_W if wide else TITLE_N
        lw = LABEL_W if wide else LABEL_N
        nw = NOTE_W if wide else NOTE_N
        bars = [
            gbar(0, 4, "device works", "info", "info"),
            gbar(4, 5.2, "ISR", "accent", "accent"),
            gbar(5.2, 12, "CPU: other work", "success", "success"),
        ]
        els = [
            T("hd", m, 40, "Interrupt-driven I/O: the CPU is free until DONE", tw, weight="bold"),
            T("l1", m, gy - 16, "one I/O request (ms)", lw, weight="bold"),
            GA("g", m, gy, gw, 34, 0, total, [bars[0]], cursor=0),
            TB("tb", m, gy + 64, (W - 2 * m) / 3, 26,
               [["phase", "time", "who works"],
                ["device prepares", "0-4 ms", "device+ctl"],
                ["ISR copies data", "1.2 ms", "CPU briefly"],
                ["CPU other work", "6.8 ms", "CPU, free"]]),
            T("note", W / 2, gy + 64 + 4 * 26 + 42, "", nw, anchor="middle"),
        ]
        steps = [
            {"caption": "The CPU writes the command to the controller's CONTROL register and goes back to its own program. No asking, no waiting: the device works on its own for 4 ms.",
             "patches": [{"id": "g", "set": {"bars": [bars[0]], "cursor": 4}},
                         {"id": "tb", "set": {"highlight": [[1, 0], [1, 1], [1, 2]]}},
                         {"id": "note", "set": {"text": "command issued; CPU free for 4 ms"}}]},
            {"caption": "At t = 4 ms the controller sets DONE and raises an interrupt line on the bus. The CPU finishes its current instruction, saves its state (program counter, registers) and jumps to the interrupt vector.",
             "patches": [{"id": "g", "set": {"bars": [bars[0], bars[1]], "cursor": 5.2}},
                         {"id": "note", "set": {"text": "interrupt! CPU vectors to the ISR", "tone": "accent"}}]},
            {"caption": "The ISR (interrupt service routine) reads the STATUS register, copies the data from the DATA register to memory, and returns. Cost here: 1.2 ms for this chunk — the interrupt overhead plus the memory copy.",
             "patches": [{"id": "g", "set": {"bars": [bars[0], bars[1]], "cursor": 5.2}},
                         {"id": "tb", "set": {"highlight": [[2, 0], [2, 1], [2, 2]]}},
                         {"id": "note", "set": {"text": "ISR: status + copy data (1.2 ms)", "tone": "accent"}}]},
            {"caption": "The ISR executes a return-from-interrupt; the CPU's saved state is restored and the interrupted program continues exactly where it left off — it never knew it was interrupted.",
             "patches": [{"id": "g", "set": {"bars": bars, "cursor": 12}},
                         {"id": "note", "set": {"text": "IRET: resume the interrupted program"}}]},
            {"caption": "Compare with polling: the same 4 ms wait cost the CPU 100 % of its time; here it cost one 1.2 ms ISR. The price: every byte (or block) moved this way pays the interrupt overhead — GATE 2001-b-56-c counts exactly that: 0.4 us overhead + 0.1 us memory per byte.",
             "patches": [{"id": "tb", "set": {"highlight": [[3, 0], [3, 1], [3, 2]]}},
                         {"id": "note", "set": {"text": "CPU used 1.2 ms of 12 ms, not 4 ms of 4 ms"}}]},
            {"caption": "Summary: command -> device works alone -> interrupt -> short ISR moves data -> resume. Interrupt-driven I/O frees the CPU during the wait and pays a fixed overhead per transfer (per byte if the ISR moves bytes, per block if it moves blocks).",
             "patches": [{"id": "note", "set": {"text": "free during wait; overhead per ISR run", "weight": "bold", "tone": "success"}}]},
        ]
        return {"title": "Interrupt-driven I/O: one short ISR instead of a long wait",
                "height": int(gy + 64 + 4 * 26 + 74),
                "intro": "The CPU issues a command and works on something else. When the controller raises an interrupt, a short ISR copies the data and the interrupted program resumes. Watch the timeline.",
                "elements": els, "steps": steps}

    return responsive(build, wide=560, narrow=340)


# ── 4. DMA with cycle stealing ───────────────────────────────────────────────
def dma():
    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        gy = 76
        total = 12.0
        gw = W - 2 * m
        tw = TITLE_W if wide else TITLE_N
        lw = LABEL_W if wide else LABEL_N
        nw = NOTE_W if wide else NOTE_N
        # device reads block 0-6; DMA steals 6-8 (in 2 chunks), CPU free except slivers
        bars_cpu = [
            gbar(0, 6, "CPU runs", "success", "success"),
            gbar(6, 8, "steal", "warning", "warning"),
            gbar(8, 10, "steal", "warning", "warning"),
            gbar(10, 12, "CPU runs", "success", "success"),
        ]
        bars_bus = [
            gbar(0, 6, "device->buffer", "info", "info"),
            gbar(6, 10, "DMA->memory", "accent", "accent"),
            gbar(10, 12, "idle", "muted", "none"),
        ]
        els = [
            T("hd", m, 40, "DMA: the controller moves the block, stealing cycles", tw, weight="bold"),
            T("l1", m, gy - 16, "CPU", lw, weight="bold"),
            GA("gc", m, gy, gw, 30, 0, total, [bars_cpu[0]], cursor=0),
            T("l2", m, gy + 62, "bus / device", lw, weight="bold"),
            GA("gb", m, gy + 84, gw, 30, 0, total, [bars_bus[0]], cursor=0),
            T("note", W / 2, gy + 84 + 30 + 40, "", nw, anchor="middle"),
        ]
        seq = [
            (6, "CPU writes command + buffer address into the controller, then runs its own program. The device reads the block into the controller's buffer (0-6 ms).", "command + start DMA; CPU free"),
            (8, "At t = 6 ms the block is in the controller buffer. The DMA engine asks the bus for each memory cycle it needs — cycle stealing: the CPU is paused for one cycle per byte (or word) moved (amber, 6-8 ms).", "DMA steals cycles: CPU paused"),
            (10, "More stolen cycles (amber, 8-10 ms) as the DMA writes the rest of the block to memory. The CPU is slowed, not stopped.", "cycle stealing continues"),
            (10, "At t = 10 ms the whole block is in memory. The controller raises ONE interrupt; the ISR just notes completion. CPU cost for the whole block: only the stolen cycles + one ISR.", "one interrupt at the end"),
            (12, "Summary: the CPU paid two stolen chunks (amber), not a byte-by-byte ISR. For the GATE 2001 disk, stealing one 0.1 us memory cycle per byte holds the CPU up only 8.2 % of the transfer time — see the pyq-2001d walkthrough.", "CPU held up only ~8.2 % here"),
        ]
        steps = []
        cpu_seq = [bars_cpu[:1], bars_cpu[:2], bars_cpu[:3], bars_cpu, bars_cpu]
        bus_seq = [bars_bus[:1], bars_bus[:2], bars_bus[:2], bars_bus, bars_bus]
        cur_seq = [s[0] for s in seq]
        for i, (cur, cap, note) in enumerate(seq):
            tone = "warning" if i in (1, 2) else ("success" if i == 4 else None)
            nset = {"text": note}
            if tone:
                nset["tone"] = tone
            steps.append({"caption": cap, "patches": [
                {"id": "gc", "set": {"bars": cpu_seq[i], "cursor": cur_seq[i]}},
                {"id": "gb", "set": {"bars": bus_seq[i], "cursor": cur_seq[i]}},
                {"id": "note", "set": nset}]})
        return {"title": "DMA with cycle stealing: amber slivers, not a full ISR",
                "height": int(gy + 84 + 30 + 72),
                "intro": "With DMA the controller moves a whole block to memory by itself. Each memory cycle it needs is stolen from the CPU (amber slivers); at the end one interrupt fires. Watch both timelines.",
                "elements": els, "steps": steps}

    return responsive(build, wide=560, narrow=340)


# ── 5. Polling vs interrupt vs DMA comparison chart ──────────────────────────
def compare():
    d = F.pyq2001_disk()
    p_int = F.pyq2001_interrupt_pct()
    p_dma = F.pyq2001_dma_pct()

    def build(W):
        wide = W > 400
        m = 16 if wide else 10
        cy = 90
        ch_h = 220
        tw = TITLE_W if wide else TITLE_N
        nw = NOTE_W if wide else NOTE_N
        bars = [
            {"label": "polling", "value": 100.0, "tone": "danger"},
            {"label": "interrupt", "value": round(p_int, 1), "tone": "warning"},
            {"label": "DMA", "value": round(p_dma, 1), "tone": "success"},
        ]
        els = [
            T("hd", W / 2, 40, "CPU time spent on one disk transfer", tw,
              anchor="middle", weight="bold"),
            CH("ch", m, cy, W - 2 * m, ch_h, [bars[0]], maxv=100.0, unit=" %", label="CPU busy with I/O"),
            T("note", W / 2, cy + ch_h + 34, "", nw, anchor="middle"),
        ]
        seq = [
            ([bars[0]], "Polling: the CPU loops on the status register for the whole transfer — 100 % of its time is I/O babysitting.", "polling: 100 %"),
            ([bars[0], bars[1]], f"Interrupt-driven, byte-wise: each byte costs 0.1 us memory + 0.4 us interrupt = 0.5 us of CPU, while the disk takes {d['byte_time_us']:.4f} us per byte — {p_int:.1f} % of the time the CPU is inside the ISR.", f"interrupt: {p_int:.1f} %"),
            ([bars[0], bars[1], bars[2]], f"DMA cycle stealing: the CPU is held up only for the stolen memory cycles, 0.1 us per byte — {p_dma:.1f} %. One interrupt per block is negligible here.", f"DMA: {p_dma:.1f} %"),
            ([bars[0], bars[1], bars[2]], "Reading: polling wastes everything, per-byte interrupts waste 41 %, DMA stealing wastes only 8.2 %. That is why disks use DMA and keyboards can get away with interrupts.", "DMA wins for bulk transfer"),
        ]
        steps = []
        for i, (b, cap, note) in enumerate(seq):
            tone = ["danger", "warning", "success", "success"][i]
            steps.append({"caption": cap, "patches": [
                {"id": "ch", "set": {"bars": b}},
                {"id": "note", "set": {"text": note, "tone": tone, "weight": "bold" if i == 3 else "normal"}}]})
        return {"title": "Same transfer, three techniques: CPU cost compared",
                "height": int(cy + ch_h + 60),
                "intro": f"GATE 2001-b-56's disk: 3000 rpm, 16 sectors/track of 1 KB, so one byte passes under the head every {d['byte_time_us']:.4f} us. How much of that time does each technique tie up the CPU?",
                "elements": els, "steps": steps}

    return responsive(build, wide=480, narrow=340)


# ── 6. The driver and the kernel I/O stack ───────────────────────────────────
def driver_stack():
    def build(W):
        wide = W > 400
        m = 60 if wide else 12
        bw = W - 2 * m
        y0, bh, gap = 60, 44, 12
        lw = LABEL_W if wide else LABEL_N
        nw = NOTE_W if wide else NOTE_N
        layers = [
            ("app", "application: read(fd, buf, n)", "ink"),
            ("sys", "system call: trap to kernel mode", "ink"),
            ("vfs", "kernel I/O subsystem (VFS + cache)", "ink"),
            ("drv", "device driver: commands + DMA", "ink"),
            ("ctl", "device controller: registers", "ink"),
            ("dev", "the device", "ink"),
        ]
        els = []
        for i, (lid, label, tone) in enumerate(layers):
            els.append(B(lid, m, y0 + i * (bh + gap), bw, bh, label, tone, "none", False, lw))
            if i:
                els.append(AR(f"a{i}", layers[i - 1][0], lid))
        note_y = y0 + len(layers) * (bh + gap) + 14
        els.append(T("note", W / 2, note_y, "", nw, anchor="middle"))
        jobs = [
            ("app", "application active", "The application calls read()/write() — it never sees the device, only the file descriptor."),
            ("sys", "syscall traps to kernel", "The system call traps into the kernel; the kernel checks the fd and permissions."),
            ("vfs", "VFS layer active", "The VFS layer resolves the file, serves the read from the buffer cache if the block is cached, else queues a block I/O request."),
            ("drv", "driver builds commands", "The device driver translates the request into device commands (e.g. READ sector 7), programs the controller, and arms DMA or the interrupt."),
            ("ctl", "controller runs command", "The controller executes the command on the device and buffers the data."),
            ("dev", "device does the work", "The device does the physical work; when done it interrupts (or the DMA finishes), and the driver completes the request."),
        ]
        steps = []
        for i, (lid, short, cap) in enumerate(jobs):
            steps.append({"caption": cap, "patches": [
                {"id": lid, "set": {"tone": "accent", "fill": "accent"}},
                {"id": "note", "set": {"text": short, "tone": "accent"}}]})
        steps.append({"caption": "A driver is the kernel module that knows ONE device family: it speaks the controller's register protocol. GATE 2001-a-22: a disk requires a device driver; a register, a cache or main memory does not — those are CPU/memory hardware, not I/O devices.",
                     "patches": [{"id": "drv", "set": {"tone": "success", "fill": "success"}},
                                 {"id": "note", "set": {"text": "driver = the device-specific kernel code", "weight": "bold", "tone": "success"}}]})
        steps.append({"caption": "Summary of the path: application -> system call -> kernel I/O subsystem -> device driver -> controller -> device, and data flows back the same way (or straight to memory via DMA).",
                     "patches": [{"id": "note", "set": {"text": "app -> syscall -> kernel -> driver -> device", "weight": "bold", "tone": "success"}}]})
        return {"title": "The I/O stack: from read() to the spinning disk",
                "height": int(note_y + 30),
                "intro": "An application's read() travels down through the kernel's I/O subsystem to a device driver, then to the controller and the device. Watch each layer light up with its job.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 7. Kernel I/O subsystem services ─────────────────────────────────────────
def kernel_io():
    services = [
        ("name", "name resolution: /dev/sda1"),
        ("cache", "buffer cache: RAM blocks"),
        ("sched", "I/O scheduling: elevator"),
        ("err", "errors: retry, remap"),
        ("prot", "protection: /dev perms"),
        ("spool", "spooling: disk queue"),
    ]

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        cw = (W - 2 * m - 20) / 2 if wide else (W - 2 * m)
        ch = 52
        lw = LABEL_W - 1 if wide else LABEL_N
        nw = NOTE_W if wide else NOTE_N
        els = []
        for i, (sid, label) in enumerate(services):
            r, c = divmod(i, 2) if wide else (i, 0)
            x = m + c * (cw + 20) if wide else m
            y = 70 + r * (ch + 14)
            els.append(B(sid, x, y, cw, ch, label, "ink", "none", False, lw))
        rows_n = 3 if wide else 6
        note_y = 70 + rows_n * (ch + 14) + 16
        els.append(T("note", W / 2, note_y, "", nw, anchor="middle"))
        caps = [
            "The kernel's I/O subsystem sits between the file system and the drivers. It offers services every device benefits from.",
            "Name resolution: a path like /dev/sda1 or a file name is mapped to a device number, which selects the right driver.",
            "Buffer cache: recently used disk blocks stay in memory, so repeated reads hit RAM instead of the disk.",
            "I/O scheduling: requests to the same device are reordered (elevator/SCAN) to reduce head movement; interrupts and DMA completions are synchronized here.",
            "Error handling: a failed command is retried, then the sector is remapped; the application just sees success or EIO.",
            "Protection: device files in /dev are files with permission bits — only authorized processes may open them.",
            "Spooling: output for a slow device (a line printer) is written to a disk file first, freeing the application at once; a daemon prints it later. GATE 1992-a-2-xii: a line printer is the classic spooled device.",
            "Summary: the kernel I/O subsystem = name resolution + buffer cache + scheduling + error handling + protection + spooling + the driver interface.",
        ]
        short = ["kernel I/O subsystem: shared services",
                 "name -> device number -> driver",
                 "buffer cache: repeat reads hit RAM",
                 "I/O scheduling: reorder to cut seeks",
                 "errors: retry, remap, then report",
                 "protection: /dev files have permissions",
                 "spooling: slow device fed from disk",
                 "6 services every device shares"]
        assert len(short) == len(caps)
        steps = []
        for i, cap in enumerate(caps):
            tone = "accent" if 0 < i < 7 else None
            nset = {"text": short[i]}
            if tone:
                nset["tone"] = tone
            patch = [{"id": "note", "set": nset}]
            if 0 < i < 7:
                patch.append({"id": services[i - 1][0], "set": {"tone": "accent", "fill": "accent"}})
            if i == len(caps) - 1:
                patch = [{"id": "note", "set": {"text": "6 services every device shares", "weight": "bold", "tone": "success"}}]
                for sid, _ in services:
                    patch.append({"id": sid, "set": {"tone": "success", "fill": "success"}})
            steps.append({"caption": cap, "patches": patch})
        return {"title": "What the kernel's I/O subsystem does for every device",
                "height": int(note_y + 30),
                "intro": "Above the drivers, the kernel offers shared services: naming, caching, scheduling, error handling, protection and spooling. Watch each one light up.",
                "elements": els, "steps": steps}

    return responsive(build, wide=540, narrow=340)


# ── 8. Single buffering on the 1997-b-74 numbers ─────────────────────────────
def single_buffer():
    p = F.pyq1997_params()
    t = F.pyq1997_transfer_ms()
    a = p["access_ms"]
    step = a + t  # 14 ms per record read
    pr = p["process_ms"]
    nshow = 3
    total = F.elapsed_single_buffer(p["n"], a, t, pr) / 1000.0

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        gy = 80
        gw = W - 2 * m
        tw = TITLE_W if wide else TITLE_N
        lw = LABEL_W if wide else LABEL_N
        nw = NOTE_W if wide else NOTE_N
        # show first 3 records over a 3*step + pr window (ms)
        total_ms = nshow * step + pr
        bars_dev, bars_cpu = [], []
        for i in range(nshow):
            s = i * step
            bars_dev.append(gbar(s, s + step, f"read r{i+1}", "info", "info"))
            bars_cpu.append(gbar(s + step, s + step + pr, f"p{i+1}", "success", "success"))
        els = [
            T("hd", m, 40, "1997-b-74(b): one read-ahead buffer, first 3 records", tw, weight="bold"),
            T("l1", m, gy - 16, "device", lw, weight="bold"),
            GA("gd", m, gy, gw, 30, 0, total_ms, [bars_dev[0]], cursor=0),
            T("l2", m, gy + 62, "CPU", lw, weight="bold"),
            GA("gc", m, gy + 84, gw, 30, 0, total_ms, [], cursor=0),
            T("note", W / 2, gy + 84 + 30 + 38, "", nw, anchor="middle"),
        ]
        steps = []
        for i in range(nshow):
            s = i * step
            cap = (f"Record {i+1}: the device spends {a:.0f} ms access + {t:.0f} ms transfer = {step:.0f} ms reading it "
                   f"into the buffer (blue).")
            steps.append({"caption": cap, "patches": [
                {"id": "gd", "set": {"bars": bars_dev[:i + 1], "cursor": s + step}},
                {"id": "note", "set": {"text": f"read r{i+1}: {step:.0f} ms on the device", "tone": "info"}}]})
            cap2 = (f"While the CPU processes record {i+1} (green, {pr:.0f} ms), the device is ALREADY reading record "
                    f"{i+2} into the buffer — that is the read-ahead." if i < nshow - 1 else
                    f"Record {i+1} processed in {pr:.0f} ms. Each device read ({step:.0f} ms) is longer than the processing ({pr:.0f} ms), so the device is the bottleneck: total = 1000 x {step:.0f} + {pr:.0f} = {total*1000:.0f} ms = {total:.3f} s.")
            nset = {"text": (f"proc r{i+1} overlaps read r{i+2}" if i < nshow - 1 else f"total = {total:.3f} s"),
                    "weight": "bold" if i == nshow - 1 else "normal"}
            if i == nshow - 1:
                nset["tone"] = "success"
            steps.append({"caption": cap2, "patches": [
                {"id": "gc", "set": {"bars": bars_cpu[:i + 1], "cursor": s + step + pr}},
                {"id": "note", "set": nset}]})
        steps.append({"caption": f"All 1000 records: first read unoverlapped, each later read ({step:.0f} ms) overlaps the previous processing ({pr:.0f} ms) because {step:.0f} > {pr:.0f}, and the last processing is unoverlapped: {step:.0f} + 999 x {step:.0f} + {pr:.0f} = {total*1000:.0f} ms = {total:.3f} s. GATE's answer: 14.003 s.",
                     "patches": [{"id": "gd", "set": {"bars": bars_dev, "cursor": total_ms}},
                                 {"id": "gc", "set": {"bars": bars_cpu, "cursor": total_ms}},
                                 {"id": "note", "set": {"text": f"answer: {total:.3f} s", "weight": "bold", "tone": "success"}}]})
        return {"title": "Single buffering with read-ahead (GATE 1997-b-74b)",
                "height": int(gy + 84 + 30 + 70),
                "intro": f"Record 3200 B, access 10 ms, transfer {t:.0f} ms, process {pr:.0f} ms, 1000 records, ONE buffer that always reads ahead. First {nshow} records shown; the pattern repeats 1000 times.",
                "elements": els, "steps": steps}

    return responsive(build, wide=560, narrow=340)


# ── 9. Buffering strategies compared ─────────────────────────────────────────
def buffer_types():
    p = F.pyq1997_params()
    t = F.pyq1997_transfer_ms()
    a, pr, n = p["access_ms"], p["process_ms"], p["n"]
    e0 = F.elapsed_unbuffered(n, a, t, pr) / 1000.0
    e1 = F.elapsed_single_buffer(n, a, t, pr) / 1000.0
    e2 = F.elapsed_double_buffer(n, a, t, pr) / 1000.0
    eb2 = F.elapsed_blocked(n, 2, a, t, pr, nbuf=1) / 1000.0

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        tw = TITLE_W if wide else TITLE_N
        nw = NOTE_W if wide else NOTE_N
        rows = [["strategy", "total (s)", "how"],
                ["none", f"{e0:.3f}", "serial"],
                ["1 buffer", f"{e1:.3f}", "overlap"],
                ["2 buffers", f"{e2:.3f}", "parallel"],
                ["bf=2, 1 buf", f"{eb2:.3f}", "2 per access"]]
        ty = 76
        note_y = ty + 5 * 26 + 30
        els = [
            T("hd", W / 2, 40, "GATE 1997-b-74: four ways to read 1000 records", tw,
              anchor="middle", weight="bold"),
            TB("tb", m, ty, (W - 2 * m) / 3, 26, [rows[0]]),
            T("note", W / 2, note_y, "", nw, anchor="middle"),
        ]
        caps = [
            "No buffering: every record pays access 10 ms + transfer 4 ms + process 3 ms = 17 ms, all serial: 1000 x 17 ms = 17.000 s (part a).",
            f"One buffer with read-ahead: the device reads record i+1 while the CPU processes record i. Since 14 ms > 3 ms, the device is the bottleneck: 1000 x 14 + 3 = {e1:.3f} s (part b).",
            f"Two buffers: the device reads into the other buffer while the CPU drains the current one: max(1000 x 14 + 3, 14 + 1000 x 3) = {e2:.3f} s. No gain here: with a negligible copy, one buffer already overlaps every read, and the device is the bottleneck.",
            f"Blocking factor 2: one access fetches 2 records (transfer 8 ms), so 500 accesses: 500 x 18 + 6 = {eb2:.3f} s (part c). Fewer accesses is the big win — access time, not transfer, dominates.",
            f"Summary: 17.000 -> {e1:.3f} -> {e2:.3f} -> {eb2:.3f} s. Buffering overlaps CPU and device; blocking cuts the number of accesses. Both matter, access most of all.",
        ]
        notes = ["serial: 17.000 s", f"1 buffer: {e1:.3f} s", f"2 buffers: {e2:.3f} s",
                 f"bf=2: {eb2:.3f} s", f"17.000 -> {eb2:.3f} s"]
        steps = []
        for i, cap in enumerate(caps):
            hl = [[i + 1, c] for c in range(3)] if i < 4 else [[r, c] for r in range(1, 5) for c in range(3)]
            steps.append({"caption": cap, "patches": [
                {"id": "tb", "set": {"rows": rows if i == 4 else rows[:i + 2], "highlight": hl}},
                {"id": "note", "set": {"text": notes[i], "tone": "success" if i == 4 else "accent",
                                       "weight": "bold" if i == 4 else "normal"}}]})
        return {"title": "Buffering and blocking: 17 s down to 9 s for the same file",
                "height": int(note_y + 30),
                "intro": "The same 1000 records under four strategies. Watch the totals fill in: 17.000 s, 14.003 s, 14.003 s, 9.006 s.",
                "elements": els, "steps": steps}

    return responsive(build, wide=560, narrow=340)


# ── 10. Spooling ─────────────────────────────────────────────────────────────
def spooling():
    jobs = ["job1", "job2", "job3"]

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        qy, sy, py = 80, 220, 320
        lw = LABEL_W if wide else LABEL_N
        nw = NOTE_W if wide else NOTE_N
        els = [
            T("l1", m, 56, "submit queue (in memory)", lw, weight="bold"),
            Q("q", m, qy, min(90, (W - 2 * m) / 3), jobs, 3),
            T("l2", m, sy - 22, "spool area on disk", lw, weight="bold"),
            B("spool", m, sy, W - 2 * m, 44, "spool files: job1.out job2.out job3.out", "muted", "none", True, lw - 1),
            T("l3", m, py - 22, "line printer (slow, 1 at a time)", lw, weight="bold"),
            B("prn", m, py, W - 2 * m, 44, "printing: job1 ...", "muted", "none", False, lw),
            AR("a1", "q", "spool"),
            # down the right edge, clear of the printer's title
            AR("a2", [W - m - 30, sy + 44], [W - m - 30, py]),
            T("note", W / 2, py + 44 + 36, "", nw, anchor="middle"),
        ]
        steps = [
            {"caption": "Three users finish their programs and each submits print jobs. Without spooling, each would have to WAIT while the slow line printer chews through its output — the terminal is stuck.",
             "patches": [{"id": "q", "set": {"items": jobs, "highlight": [0, 1, 2]}},
                         {"id": "note", "set": {"text": "3 jobs arrive, printer is slow"}}]},
            {"caption": "With spooling, the kernel writes each job's output to a spool FILE on disk — a fast disk write — and returns immediately. The application is free after milliseconds, not minutes.",
             "patches": [{"id": "a1", "set": {"tone": "accent"}},
                         {"id": "spool", "set": {"tone": "accent", "fill": "accent", "label": "writing job1.out ..."}},
                         {"id": "note", "set": {"text": "output -> disk spool, submit returns fast"}}]},
            {"caption": "Job1's file lands on disk; the queue drains as files are written. Each submit took only the disk-write time.",
             "patches": [{"id": "q", "set": {"items": ["job2", "job3"], "highlight": [0]}},
                         {"id": "spool", "set": {"label": "job1.out job2.out ..."}},
                         {"id": "note", "set": {"text": "job1.out written to disk"}}]},
            {"caption": "A spool daemon later feeds the files to the printer ONE at a time, in order. The printer is never idle while jobs wait, and no user ever waits on it.",
             "patches": [{"id": "a2", "set": {"tone": "accent"}},
                         {"id": "prn", "set": {"tone": "accent", "fill": "accent", "label": "printing: job1 ..."}},
                         {"id": "note", "set": {"text": "daemon prints job1, then job2, ..."}}]},
            {"caption": "GATE 1992-a-2-xii asks which is a spooled device: a line printer used by many jobs (option C). A terminal is interactive (not spooled), and secondary memory in virtual memory is swapping, not spooling.",
             "patches": [{"id": "note", "set": {"text": "answer C: the shared line printer", "tone": "success", "weight": "bold"}}]},
            {"caption": "Spool = Simultaneous Peripheral Operations On-Line: slow, shared, single-copy devices (printers, plotters) get a disk queue so many processes can 'use' them at once.",
             "patches": [{"id": "note", "set": {"text": "spooling: disk queue for slow shared devices", "weight": "bold", "tone": "success"}}]},
        ]
        return {"title": "Spooling: a disk queue in front of a slow printer",
                "height": int(py + 44 + 70),
                "intro": "Many jobs want the one line printer. Spooling writes each job's output to a disk file first (fast), so submits return at once; a daemon prints the files one by one.",
                "elements": els, "steps": steps}

    return responsive(build, wide=480, narrow=340)


# ── 11. Disk-block cache ─────────────────────────────────────────────────────
def cache():
    blocks = [f"b{i}" for i in range(12)]
    hit_ratio = 0.9
    mem_ms, disk_ms = 0.1, 10.0
    emat = F.cache_avg_access_ms(hit_ratio, mem_ms, disk_ms)

    def build(W):
        wide = W > 400
        m = 20 if wide else 10
        gx = m
        cell = 52 if wide else 46
        cols = 6
        hc = lambda *idx: [[i // cols, i % cols] for i in idx]
        grid_h = 2 * cell
        cy = 60 + grid_h + 30
        ny = cy + 60 + 30
        els = [
            T("l1", gx, 40, "disk: 12 blocks", 12 if wide else 11, weight="bold"),
            GR("g", gx, 60, cols, cell, blocks),
            T("l2", gx, cy - 20, "in-memory buffer cache (holds 4)", 12 if wide else 11, weight="bold"),
            TB("c", gx, cy, (W - 2 * gx) / 4, 26, [["cached", "hits", "misses"], ["b2 b5 b7 b9", "9", "1"]]),
            T("note", W / 2, ny, "", 13 if wide else 11, anchor="middle"),
        ]
        steps = [
            {"caption": "The kernel keeps recently used disk blocks in a buffer cache in memory. Here 4 of the 12 blocks are cached: b2, b5, b7, b9.",
             "patches": [{"id": "c", "set": {"highlight": [[1, 0]]}},
                         {"id": "g", "set": {"highlight": hc(2, 5, 7, 9)}},
                         {"id": "note", "set": {"text": "cache holds b2 b5 b7 b9"}}]},
            {"caption": "A read of a cached block (hit) costs only a memory access: 0.1 ms. Watch b5: served from RAM, green.",
             "patches": [{"id": "g", "set": {"highlight": hc(2, 5, 7, 9, 5)}},
                         {"id": "c", "set": {"highlight": [[1, 1]]}},
                         {"id": "note", "set": {"text": "hit on b5: 0.1 ms from RAM", "tone": "success"}}]},
            {"caption": "A read of a missing block (miss) costs a full disk access: 10 ms (access + rotational delay + transfer), then the block is cached for next time. Watch b3: red, slow.",
             "patches": [{"id": "g", "set": {"highlight": hc(2, 5, 7, 9, 3)}},
                         {"id": "c", "set": {"highlight": [[1, 2]]}},
                         {"id": "note", "set": {"text": "miss on b3: 10 ms from disk", "tone": "danger"}}]},
            {"caption": f"With hit ratio 0.9, average access = 0.9 x {mem_ms} + 0.1 x {disk_ms} = {emat:.2f} ms — 9x faster than always hitting the disk. This is the same weighted-average pattern as the TLB's EMAT.",
             "patches": [{"id": "note", "set": {"text": f"avg = 0.9*{mem_ms} + 0.1*{disk_ms} = {emat:.2f} ms"}}]},
            {"caption": "Caching works because of locality: programs re-read the same blocks (code, directory entries, just-written data). Writes go to the cache too (write-back) and are flushed later — which is why crash consistency (journaling) matters.",
             "patches": [{"id": "note", "set": {"text": "locality makes the cache pay off", "tone": "info"}}]},
            {"caption": f"Summary: buffer cache turns repeated disk accesses into memory accesses; average = hit*mem + miss*disk = {emat:.2f} ms here. Buffering (previous scenes) and caching overlap: buffers smooth one transfer, the cache removes whole transfers.",
             "patches": [{"id": "note", "set": {"text": f"cache avg {emat:.2f} ms vs disk {disk_ms} ms", "weight": "bold", "tone": "success"}}]},
        ]
        return {"title": "The buffer cache: hits cost memory time, misses cost disk time",
                "height": int(ny + 30),
                "intro": f"Disk blocks b0-b11; four are cached in memory. Hit ratio {hit_ratio}, memory {mem_ms} ms, disk {disk_ms} ms. Watch hits (green) and a miss (red).",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 12. Blocking vs non-blocking I/O ─────────────────────────────────────────
def blocking_io():
    def build(W):
        wide = W > 400
        cx = W / 2
        y = 80
        nw = NOTE_W if wide else NOTE_N
        lw = LABEL_W if wide else LABEL_N
        els = [
            ND("run", cx - 130 if wide else cx - 95, y, 26, "running", size=lw),
            ND("blk", cx + 130 if wide else cx + 95, y, 26, "blocked", size=lw),
            ND("rdy", cx, y + 120 if wide else y + 110, 26, "ready", size=lw),
            ND("eag", cx, y + 230 if wide else y + 220, 26, "EAGAIN", tone="warning", size=lw),
            AR("a1", "run", "blk"),
            AR("a2", "blk", "rdy"),
            AR("a3", "rdy", "run", curve=-0.25),
            AR("a4", "run", "eag", tone="warning", curve=0.3),
            T("note", cx, y + 320 if wide else y + 310, "", nw, anchor="middle"),
        ]
        steps = [
            {"caption": "BLOCKING read (the default): the process calls read() on an empty pipe, the kernel finds no data, and moves the process from running to the BLOCKED (waiting) state. The CPU is given to other processes.",
             "patches": [{"id": "run", "set": {"tone": "accent", "fill": "accent"}},
                         {"id": "a1", "set": {"tone": "accent"}},
                         {"id": "blk", "set": {"tone": "warning", "fill": "warning"}},
                         {"id": "note", "set": {"text": "read() with no data: process blocks"}}]},
            {"caption": "While blocked, the process consumes no CPU. When the data arrives (the writer wrote to the pipe), the controller interrupts, the ISR wakes the process: blocked -> ready.",
             "patches": [{"id": "a2", "set": {"tone": "info"}},
                         {"id": "rdy", "set": {"tone": "info", "fill": "info"}},
                         {"id": "note", "set": {"text": "data arrives -> interrupt wakes it"}}]},
            {"caption": "The scheduler dispatches it again: ready -> running, and read() returns the data. Total wait could be long, but the CPU was never wasted on this process.",
             "patches": [{"id": "a3", "set": {"tone": "success"}},
                         {"id": "run", "set": {"tone": "success", "fill": "success"}},
                         {"id": "note", "set": {"text": "resumes and read() returns data", "tone": "success"}}]},
            {"caption": "NON-BLOCKING read: the fd is opened with O_NONBLOCK. read() on the empty pipe returns IMMEDIATELY with -1 and errno = EAGAIN — no blocking, no waiting; the process polls by trying again later.",
             "patches": [{"id": "a4", "set": {"tone": "warning"}},
                         {"id": "eag", "set": {"tone": "warning", "fill": "warning"}},
                         {"id": "note", "set": {"text": "O_NONBLOCK: read returns -1 EAGAIN at once", "tone": "warning"}}]},
            {"caption": "So: blocking = kernel parks the process until the data is ready (no CPU wasted); non-blocking = the call never waits, the process must retry (or use poll/select to be told when ready). Same device, two contracts.",
             "patches": [{"id": "note", "set": {"text": "blocking parks the process; non-blocking returns EAGAIN"}}]},
            {"caption": "Asynchronous I/O goes one step further: the call returns immediately and the kernel notifies (signal or completion callback) when the data IS in the buffer. Blocking and non-blocking both return only when the operation is done; async returns before.",
             "patches": [{"id": "note", "set": {"text": "async: returns before the I/O finishes", "weight": "bold", "tone": "success"}}]},
        ]
        return {"title": "Blocking vs non-blocking I/O: park the process or return EAGAIN",
                "height": int(y + 350 if wide else y + 340),
                "intro": "A read() on an empty pipe: blocking parks the process until an interrupt wakes it; non-blocking (O_NONBLOCK) returns -1/EAGAIN immediately. Watch the state diagram.",
                "elements": els, "steps": steps}

    return responsive(build)


# ── 13. PYQ 1997-b-74 walkthrough ────────────────────────────────────────────
def pyq_1997():
    p = F.pyq1997_params()
    t = F.pyq1997_transfer_ms()
    ans = F.pyq1997_answers()
    givens = [["quantity", "value"],
              ["records", "1000"],
              ["record size", "3200 B"],
              ["access time", "10 ms"],
              ["transfer rate", "800000 B/s"],
              ["CPU per record", "3 ms"]]
    work = [["step", "working", "result"],
            ["transfer/record", "3200/800000 s", f"{t:.0f} ms"],
            ["(a) no buffer", "1000*(10+4+3) ms", f"{ans['a_unbuffered_s']:.3f} s"],
            ["(b) 1 buffer", "1000*14 + 3 ms", f"{ans['b_single_buffer_s']:.3f} s"],
            ["(c) bf=2, 1 buf", "500*18 + 6 ms", f"{ans['c_blocked_bf2_s']:.3f} s"]]
    caps = [
        "GATE 1997-b-74: program P reads and processes 1000 consecutive records (3200 B each) from device D: access time 10 ms, transfer rate 800 x 10^3 B/s, CPU processing 3 ms per record. Find the elapsed time for (a), (b), (c).",
        f"First compute the transfer time of one record: 3200 B / 800000 B/s = 0.004 s = {t:.0f} ms. So one record costs 10 + {t:.0f} ms on the device and {p['process_ms']:.0f} ms on the CPU.",
        f"(a) Unblocked records, NO buffering: every record is read then processed, serially: 1000 x (10 + {t:.0f} + 3) ms = 1000 x 17 ms = 17000 ms = 17 s.",
        f"(b) One buffer, read-ahead: the device reads record i+1 while the CPU processes record i. Each read is 14 ms > 3 ms processing, so reads dominate: 1000 x 14 ms + final 3 ms processing = 14003 ms = 14.003 s.",
        f"(c) Blocking factor 2: each block holds 2 records = 6400 B, transfer 8 ms, so one access reads for 18 ms and serves 2 records: 500 blocks x 18 ms + final 6 ms processing = 9006 ms = 9.006 s.",
        "GATE 1997 answers: (a) 17 s, (b) 14.003 s, (c) 9.006 s. The lesson's insight: the ACCESS time (10 ms) dominates, so blocking (fewer accesses) wins over buffering (overlap).",
    ]
    notes = [
        "record = 3200 B, access 10 ms",
        f"transfer per record = {t:.0f} ms",
        "(a) 1000 x 17 ms = 17 s",
        "(b) 1000 x 14 + 3 = 14.003 s",
        "(c) 500 x 18 + 6 = 9.006 s",
        "answers: 17 s | 14.003 s | 9.006 s",
    ]
    return walk("PYQ 1997-b-74: elapsed time with and without buffering",
                "GATE 1997 Q74: 1000 records of 3200 B from a device with 10 ms access, 800 KB/s transfer, 3 ms CPU per record. (a) no buffering, (b) one read-ahead buffer, (c) blocking factor 2 with one buffer.",
                givens, work, caps, notes)


# ── 14. PYQ 2001-b-56-c walkthrough: interrupt-driven CPU % ─────────────────
def pyq_2001c():
    d = F.pyq2001_disk()
    pct = F.pyq2001_interrupt_pct()
    givens = [["quantity", "value"],
              ["rotation", "3000 rpm"],
              ["sectors/track", "16 x 1 KB"],
              ["mem rw", "0.1 us/byte"],
              ["interrupt ovh", "0.4 us"]]
    work = [["step", "working", "result"],
            ["revolution", "60000/3000 ms", f"{d['revolution_ms']:.0f} ms"],
            ["sector time", f"{d['revolution_ms']:.0f}/16 ms", f"{d['sector_time_ms']:.2f} ms"],
            ["byte time", f"1250/1024 us", f"{d['byte_time_us']:.4f} us"],
            ["CPU per byte", "0.1 + 0.4 us", "0.5 us"],
            ["CPU %", f"0.5/{d['byte_time_us']:.4f}*100", f"{pct:.1f} %"]]
    caps = [
        "GATE 2001-b-56(c): a disk with 20 surfaces, 1000 tracks/surface, 16 sectors/track of 1 KB, 3000 rpm. Memory read-write 0.1 us/byte, interrupt overhead 0.4 us. The OS transfers sector-wise, byte-wise interrupt-driven. What % of the time is the CPU busy with this I/O?",
        f"Rotation: 3000 rpm means one revolution in 60/3000 s = 20 ms. The head passes 16 sectors per revolution, so one sector passes in 20/16 = {d['sector_time_ms']:.2f} ms = 1250 us.",
        f"A sector is 1 KB = 1024 bytes, so one byte passes under the head every 1250/1024 = {d['byte_time_us']:.4f} us. This is the wall-clock cost of one byte.",
        "Byte-wise interrupt-driven transfer: for EVERY byte the CPU runs the ISR, which costs the interrupt overhead 0.4 us plus the memory copy 0.1 us = 0.5 us of CPU per byte.",
        f"Percentage of time the CPU is required = CPU time per byte / byte time x 100 = 0.5 / {d['byte_time_us']:.4f} x 100 = {pct:.2f} % ≈ 41 %.",
        "GATE 2001-b-56(c) answer: about 41 %. The interrupt overhead (0.4 us) is 4x the memory time (0.1 us) — per-BYTE interrupts are dominated by the interrupt itself, which is why bulk transfers use DMA (next scene).",
    ]
    notes = [
        "3000 rpm -> 20 ms/rev",
        "16 sectors -> 1.25 ms/sector",
        f"1 byte = {d['byte_time_us']:.4f} us",
        "ISR per byte = 0.5 us",
        f"0.5/{d['byte_time_us']:.4f} = {pct:.1f} %",
        "answer: ~41 % of CPU time",
    ]
    return walk("PYQ 2001-b-56(c): CPU % for byte-wise interrupt-driven I/O",
                "GATE 2001-b-56(c): the same disk (3000 rpm, 16 x 1 KB sectors). Byte-wise interrupt-driven transfer, 0.1 us/byte memory, 0.4 us interrupt overhead. CPU percentage?",
                givens, work, caps, notes)


# ── 15. PYQ 2001-b-56-d walkthrough: DMA cycle stealing ──────────────────────
def pyq_2001d():
    d = F.pyq2001_disk()
    pct = F.pyq2001_dma_pct()
    stolen_sector = F.dma_cpu_holdup_us(1024, 0.1)
    givens = [["quantity", "value"],
              ["rotation", "3000 rpm"],
              ["sectors/track", "16 x 1 KB"],
              ["mem rw", "0.1 us/byte"],
              ["DMA requests", "always granted"]]
    work = [["step", "working", "result"],
            ["byte time", "1250/1024 us", f"{d['byte_time_us']:.4f} us"],
            ["CPU held/byte", "one mem cycle", "0.1 us"],
            ["CPU %", f"0.1/{d['byte_time_us']:.4f}*100", f"{pct:.1f} %"],
            ["stolen per sector", "1024 x 0.1 us", f"{stolen_sector:.1f} us"]]
    caps = [
        "GATE 2001-b-56(d): same disk and memory time (0.1 us/byte), but now DMA with cycle stealing, requests always granted. What is the MAXIMUM % of time the CPU is held up for this I/O?",
        f"Same geometry as part (c): one byte passes the head every {d['byte_time_us']:.4f} us (1250 us per 1024-byte sector).",
        "With DMA, the CONTROLLER moves each byte to memory. For every byte it needs one memory cycle, and it STEALS that cycle from the CPU: the CPU is held up exactly 0.1 us per byte — the memory time, nothing else.",
        f"Maximum CPU hold-up = 0.1 / {d['byte_time_us']:.4f} x 100 = {pct:.2f} % ≈ 8.2 %. (The single start/end interrupt is negligible, as the question states.)",
        f"For one whole 1 KB sector the DMA steals 1024 x 0.1 = {stolen_sector:.1f} us of CPU time, out of the 1250 us the sector takes — {pct:.1f} % again. The CPU runs the other {100 - pct:.1f} %.",
        "GATE 2001-b-56(d) answer: about 8.2 %. Compare part (c): 41 % interrupt-driven vs 8.2 % DMA — cycle stealing costs only the memory cycles, not the per-byte interrupt overhead. That is why disks use DMA.",
    ]
    notes = [
        f"1 byte = {d['byte_time_us']:.4f} us",
        "CPU held 0.1 us per byte",
        f"0.1/{d['byte_time_us']:.4f} = {pct:.1f} %",
        f"sector: 1024 x 0.1 = {stolen_sector:.1f} us",
        f"CPU free {100 - pct:.1f} % of the time",
        "answer: ~8.2 % max hold-up",
    ]
    return walk("PYQ 2001-b-56(d): maximum CPU hold-up with cycle-stealing DMA",
                "GATE 2001-b-56(d): same disk. Cycle-stealing DMA, memory 0.1 us/byte, requests always granted. Maximum percentage of time the CPU is held up?",
                givens, work, caps, notes)


SCENES = {
    "os-io-systems-hw-layers": hw_layers,
    "os-io-systems-polling": polling,
    "os-io-systems-interrupt": interrupt_io,
    "os-io-systems-dma": dma,
    "os-io-systems-compare": compare,
    "os-io-systems-driver": driver_stack,
    "os-io-systems-kernel-io": kernel_io,
    "os-io-systems-single-buf": single_buffer,
    "os-io-systems-buf-types": buffer_types,
    "os-io-systems-spooling": spooling,
    "os-io-systems-cache": cache,
    "os-io-systems-blocking": blocking_io,
    "os-io-systems-pyq-1997": pyq_1997,
    "os-io-systems-pyq-2001c": pyq_2001c,
    "os-io-systems-pyq-2001d": pyq_2001d,
}

if __name__ == "__main__":
    for name, fn in SCENES.items():
        assert len(name) <= 40, name
        print(F.save_viz(name, fn()))
