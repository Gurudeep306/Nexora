"""The figures of chapter 3, written to cn/machines/cn-03-*.json. Never edit those by hand.

    python3 content/gate-notes/_checks/cn/_figs03.py

Every link, window and loss stands here once: the check scripts work on the same data.
The scenes use the course's link from R1 to R2: 2 Mbps, 10 ms, frames of 10,000 bits.
"""
from _lib_link_figs import Figures

FIGS = Figures("03")
add = FIGS.add


def link(name, bits, rate, tp, use):
    return dict(name=name, bits=bits, rate=rate, tp=tp, use=use)


# ── 1  Stop-and-Wait ────────────────────────────────────────────────────────
add("one", "window/one", "One frame, its ACK, and the formula between them", "Make the frame longer, then the link longer. Say the efficiency before the last step.")
add("parts", "window/cycle", "Every part of a cycle on the clock", "Put in the numbers of any question. Leave out a line that it does not give.", tries=[dict(name="with ACK", bits=8000, rate=1_000_000, tp=3, ack=1000), dict(name="ACK for free", bits=8000, rate=1_000_000, tp=3)])
add("ex-short-link", "window/one", "Half of the cycle is spent waiting", bits=4000, tp=1)
add("ex-header", "window/cycle", "Header bits take time but carry no data", tries=[dict(name="all parts", bits=7680, rate=1_000_000, tp=1, ack=1000, work=0.5, head=320)])
add("size", "window/size", "Stretch the frame until the target is reached", "Ask for 80% instead of 50%. How much longer is the frame?", target=50, rate=2000, tp=10)
add("ex-half", "window/size", "Work as long as the wait", target=50, rate=8, tp=30)
add("ex-find-delay", "window/one", "From the efficiency back to the delay", bits=8000, tp=8)
add("ex-eighty", "window/size", "Four parts of work for one part of waiting", target=80, rate=100, tp=5)
add("curve", "window/curve", "One curve for every link", "Set the rate to 10 Mbps, then find a frame that makes up for it.", bits=10000, rate=2, tp=10)
add("ex-double-frame", "window/curve", "Twice the frame, half the a", bits=10000, rate=1, tp=10)
add("ex-ten-times", "window/cycle", "Ten times the rate, the same wait", tries=[dict(name="1 Mbps", bits=1000, rate=1_000_000, tp=5), dict(name="10 Mbps", bits=1000, rate=10_000_000, tp=5)])
add("lose-frame", "window/scene", "The frame is lost, and a timer notices", "Lose the first sending, or two in a row.", protocol="gbn", window=1, bits=1, frames=3, frameLoss=["2", "1", "2, 3"])
add("lose-ack", "window/scene", "The ACK is lost, and the number saves the data", "Lose another ACK. Which number does the copy carry?", protocol="gbn", window=1, bits=1, frames=3, answerLoss=["1", "2", "1, 2"])
add("ex-no-number", "window/scene", "The same loss without a number", protocol="gbn", window=1, bits=0, frames=3, answerLoss=["1"])
add("ex-early", "window/scene", "A timer that is too short, and ACKs without a number", protocol="gbn", window=1, bits=1, frames=2, timeout=12, namedAnswers=False, frameLoss=["3"])

# ── 2  The sliding window ───────────────────────────────────────────────────
add("fill", "window/fill", "Send on while the first ACK is on its way", "Raise the window one by one. When does the idle part vanish?", window=3)
add("ex-two-out", "window/fill", "Two frames in a cycle of five", window=2)
add("ex-too-wide", "window/fill", "A window wider than the link needs", window=8)
add("pipe", "window/pipe", "Frame 1 there and back, the others in between", "Take a = 3 and find the smallest window that never stops.", window=5, a=["2", "3", "0.5"])
add("ex-frame-units", "window/pipe", "The cycle is four frames long", window=4, a=["1.5"])
add("ex-round-up", "window/fill", "Four frames leave a small gap", window=4, bits=12000)
add("ring", "window/ring", "The numbers go round, and one comes back", "Make the window as large as the ring. Which number is worn twice?", bits=3, sender=5, receiver=1)
add("ex-one-bit", "window/ring", "Two numbers are enough for one frame at a time", bits=1, sender=1, receiver=1)
add("ex-all-used", "window/ring", "Four frames, four numbers, and none is free", bits=2, sender=4, receiver=1)
add("piggy", "window/piggy", "The ACK waits for a ride", "Let the data of R2 come later and later. When does the ACK go alone?", ready=19, patience=6)
add("ex-goes-alone", "window/piggy", "No data in time, so the ACK goes alone", ready=40, patience=10)
add("ex-rides-at-once", "window/piggy", "The data is waiting already", ready=5, patience=10)

# ── 3  Go-Back-N ────────────────────────────────────────────────────────────
add("gbn", "window/scene", "One frame is lost, and the window goes again", "Lose the 1st sending, or two of them. Count the sendings first.", protocol="gbn", window=4, bits=3, frames=7, frameLoss=["3", "1", "2, 8"])
add("ex-cumulative", "window/scene", "A lost ACK is covered by the next one", protocol="gbn", window=4, bits=3, frames=5, timeout=35, answerLoss=["2", "1, 2"])
add("ex-near-end", "window/scene", "A loss near the end costs less", protocol="gbn", window=4, bits=3, frames=6, frameLoss=["5", "6"])
add("ex-every-fourth", "window/scene", "Every fourth sending is lost", protocol="gbn", window=3, bits=2, frames=6, frameLoss=["4, 8"])
add("rate", "window/pipe", "The window against the length of the cycle", "Find the window for a = 3 at which the rate stops growing.", window=4, a=["3", "2", "1"])
add("ex-full-rate", "window/fill", "Seven frames where five are enough", window=7)
add("ex-loss-cost", "window/scene", "What one loss costs in time", protocol="gbn", window=5, bits=3, frames=9, frameLoss=["3"])
add("largest", "window/numbers", "A window as large as the numbers goes wrong", "Take one frame less from the window of R1.", bits=2, sender=4, receiver=1)
add("design", "window/design", "From the link to the number field", "Put in the numbers of a question and say each line before it comes.", protocol="gbn", tries=[link("long link", 10000, 10_000_000, 20, 100), link("half is enough", 10000, 10_000_000, 20, 50)])
add("ex-three-safe", "window/numbers", "Three out of four numbers", bits=2, sender=3, receiver=1)
add("ex-sixty-four", "window/design", "The window is a power of two", protocol="gbn", tries=[link("a = 31.5", 8000, 8_000_000, 31.5, 100)])

# ── 4  Selective Repeat ─────────────────────────────────────────────────────
add("sr", "window/scene", "Only the lost frame goes again", "Lose two sendings and watch what R2 keeps.", protocol="sr", window=4, bits=3, frames=7, frameLoss=["3", "2, 3", "1"])
add("half", "window/numbers", "Two windows in one round of numbers", "Take one frame out of each window.", bits=2, sender=3, receiver=3)
add("ex-three-bits", "window/numbers", "Four and four in eight numbers", bits=3, sender=4, receiver=4)
add("ex-unequal", "window/numbers", "Five and three fit as well", bits=3, sender=5, receiver=3)
add("ex-old-for-new", "window/scene", "Three ACKs are lost, and old data is taken for new", protocol="sr", window=3, bits=2, frames=6, answerLoss=["1, 2, 3"])
add("bits", "window/design", "The doubling is a step of its own", "Change the use of the link to 100% and say the bits.", protocol="sr", tries=[link("60% wanted", 10000, 1_000_000, 45, 60), link("all of it", 10000, 1_000_000, 45, 100)])
add("ex-from-use", "window/design", "Half of a long link", protocol="sr", tries=[link("half", 1000, 1_000_000, 20, 50)])
add("ex-kilobyte", "window/design", "One kilobyte is 8192 bits", protocol="sr", tries=[link("1 KB", 8192, 256_000, 80, 100)])
add("three", "window/three", "The same losses under three protocols", "Lose nothing. What is left of the difference?", frames=7, window=5, lost=["3", "5", "2, 4"])
add("ex-buffer", "window/scene", "The buffer fills behind the gap", protocol="sr", window=4, bits=3, frames=5, frameLoss=["1"])
add("ex-no-loss", "window/three", "Nothing lost: a window is all that counts", frames=6, window=4, lost=[""])

# The everyday scene in front of Stop-and-Wait
add("story-call", "story/tell", "Reading a number over a bad phone line", "Which part of the call tells you that a digit was heard?",
    nodes=[{'id': 'you', 'part': 'person', 'name': 'You', 'at': [0, 0]}, {'id': 'friend', 'part': 'person', 'name': 'Your friend', 'at': [2, 0]}],
    links=[{'a': 'you', 'b': 'friend', 'state': 'wireless'}],
    steps=[{'title': 'You read all digits at once', 'why': 'The line crackles. You say 98, 45, 60 in one breath and hang up.', 'notes': {'you': '98 45 60', 'friend': '?'}, 'packets': [{'id': 'a', 'at': ['you', 'friend', 0.75], 'name': '98'}, {'id': 'b', 'at': ['you', 'friend', 0.5], 'name': '45', 'tone': 'now'}, {'id': 'c', 'at': ['you', 'friend', 0.25], 'name': '60'}]}, {'title': 'One part is lost, and nobody knows', 'why': '45 was drowned by noise. Your friend heard 98 and 60 and thinks that was all. You think all is well.', 'result': 'the loss stays hidden', 'notes': {'friend': '98 60'}, 'packets': [{'id': 'a', 'at': 'friend', 'name': '98', 'tone': 'done'}, {'id': 'b', 'at': ['you', 'friend', 0.5], 'name': '45', 'tone': 'bad'}, {'id': 'c', 'at': 'friend', 'name': '60', 'tone': 'done'}]}, {'title': 'Now you read one part, then stop', 'why': 'You say 98 and wait. You do not go on before you hear something back.', 'notes': {'you': 'waiting', 'friend': ''}, 'packets': [{'id': 'd', 'at': ['you', 'friend', 0.5], 'name': '98', 'tone': 'now'}]}, {'title': '“OK” means: heard it, go on', 'why': 'Your friend answers. Only now do you know that 98 arrived.', 'notes': {'friend': '98'}, 'packets': [{'id': 'ok', 'at': ['you', 'friend', 0.5], 'name': 'OK', 'tone': 'now'}]}, {'title': 'No “OK”? Say it again', 'why': '45 is lost again. No answer comes, and after a few seconds you repeat it. The silence has told you.', 'result': 'every loss is noticed', 'notes': {'friend': '98'}, 'packets': [{'id': 'e', 'at': ['you', 'friend', 0.5], 'name': '45', 'tone': 'bad'}]}, {'title': 'Slow, but nothing is missing', 'why': 'The second 45 arrives and gets its OK. This habit, one piece, then stop and wait for the answer, is the whole protocol.', 'notes': {'you': 'heard OK', 'friend': '98 45'}, 'packets': [{'id': 'f', 'at': 'friend', 'name': '45', 'tone': 'done'}, {'id': 'ok2', 'at': ['you', 'friend', 0.4], 'name': 'OK', 'tone': 'now'}]}])

# ── The big scene: one letter crosses one link ──────────────────────────────
ACTS = [
    ("pack", "framing/pack", "A letter becomes a frame", "Type a letter of your own. Does it need an extra 0?", dict(letters=["?", "o", "A"])),
    ("unpack", "framing/unpack", "Whole or damaged?", "Try no damage, then an error that the check cannot see.", dict(letters=["?", "o", "A"], damage="one")),
    ("again", "window/scene", "No ACK: send it again", "Lose a frame or an ACK of your choice.", dict(protocol="gbn", window=1, bits=1, frames=3, frameLoss=["1", "2", ""], answerLoss=["", "1", "2"])),
    ("wait", "window/one", "What the waiting costs", "Make the frame longer and the wait smaller.", dict()),
    ("window", "window/fill", "Send on without an answer", "Find the smallest window that never stops.", dict(window=5)),
    ("back", "window/scene", "Go-Back-N loses one", "Lose another sending and count.", dict(protocol="gbn", window=5, bits=3, frames=7, frameLoss=["3", "1", "5"])),
    ("keep", "window/scene", "Selective Repeat loses one", "Lose the same sending as before.", dict(protocol="sr", window=5, bits=4, frames=7, frameLoss=["3", "1", "5"])),
    ("numbers", "window/numbers", "One round of numbers", "Set both windows to 2, then R2's window to 1.", dict(bits=2, sender=3, receiver=3)),
    ("compare", "window/three", "Three ways, one loss", "Lose the 5th sending, or none.", dict(frames=7, window=5, lost=["3", "5", ""])),
]
for name, view, title, hint, data in ACTS:
    add(f"act-{name}", view, title, hint, **data)
FIGS.chain("scene", "One letter crosses one link", [f"act-{name}" for name, *_ in ACTS], "From eight bits to a link that is never idle. Open any act.")

if __name__ == "__main__":
    FIGS.write()
