"""Transport layer: the keys of the past questions with a number or a path, worked out again,
and the derivations of the lessons tested on many inputs."""
import math
import os
import random
import re
import sys
from fractions import Fraction as F

sys.path.insert(0, os.path.dirname(__file__))
from _lib_transport import *

PART = os.path.join(ROOT, "docs/gate/cn/parts/transport.md")


def key(qid):
    return BANK[qid]["answer"]


def nat(qid, value):
    m = re.findall(r"[\d.]+", str(key(qid)))
    lo, hi = float(m[0]), float(m[-1])
    assert lo - 1e-9 <= value <= hi + 1e-9, (qid, value, key(qid))


def option(qid, text):
    [l] = [o["l"] for o in BANK[qid]["options"] if text in o["t"].replace("$", "")]
    assert l == key(qid), (qid, l, key(qid))


# Congestion window
w = rounds(12, start=1, threshold=8)
assert w[:5] == [1, 2, 4, 8, 9] and w.index(16) == 11
nat("cse-2014-1-cs-27", w.index(16) * 100)                         # 2 KB is 1 MSS, 32 KB is 16
nat("cse-2020-cs-55", rounds(11, threshold=16, cap=25)[10] * 2)    # after 10 round trips
nat("cse-2024-2-cs-44", rounds(3, threshold=12 // 2)[2])
nat("cse-2026-2-cs-48", rounds(9, threshold=8).index(8) + 1)
option("it-2004-it-88", f"{int(by_acks(2, 99, 2)) * 2000} bytes")
r = round_of_segment(2000, threshold=10000)
assert r == 11 and key("cse-2026-1-cs-34") == "B"                  # round r starts at (r - 1) ms: 10 <= t < 11
# 2012 Q45: restarting from 2 MSS the tenth uses 7 and leaves 8; from 1 MSS it uses 6 and leaves 7. Marks to all.
two = rounds(11, start=2, threshold=8, events={5: "timeout"}, restart=2)
one = rounds(11, start=2, threshold=8, events={5: "timeout"})
assert two == [2, 4, 8, 9, 10, 2, 4, 5, 6, 7, 8] and one[5:] == [1, 2, 4, 5, 6, 7]
assert key("cse-2012-cs-45") == "MTA"

# Window, sequence numbers
option("it-2005-cs-73", f"{min(4, 6) * 1024 - (10240 - 8192)} bytes")
rx = Receiver(230)
assert rx.get(290, 10) == 230 and 290 - 230 == 60 and rx.get(230, 60) == 300 and key("it-2007-cs-14") == "D"
alpha = F(65535 * 8 * 1000, 1048560)
assert alpha == 500
option("cse-2015-2-cs-34", "500 milliseconds, 65535 \\times 2^{14}")
nat("cse-2018-cs-25", round(wrap_seconds(10**9)))
nat("cse-2022-cs-50", field_bits(10**9, 60))
need = field_bits(100 * 10**6, 120)
assert need == 31 and re.findall("[A-D]", key("cse-2023-cs-40")) == [o["l"] for o in BANK["cse-2023-cs-40"]["options"] if int(o["t"].split()[0]) >= need]
assert min((abs(F(o) - F(1, 64)), l) for l, o in zip("ABCD", ("0.015", "0.064", "0.135", "0.327")))[1] == key("cse-2009-cs-47")

# Token bucket, by the formula and by small steps of time
nat("cse-2016-1-cs-54", float(token_bucket(1, 10, 20, 12)[1]))
option("cse-2008-cs-58", f"{token_bucket(16, 2, 10, 10**9)[0]} seconds")
for c, f, p, d in ((1, 10, 20, 12), (3, 2, 5, 11), (4, 1, 9, 2), (2, 3, 4, 20)):
    assert abs(token_bucket(c, f, p, d)[1] - token_bucket_steps(c, f, p, d)) <= F(2, 1000)

# States
assert walk("ESTABLISHED", "close", "ACK")[-1] == "FIN-WAIT-2"
option("cse-2017-1-cs-14", "FIN-WAIT-2")
assert walk("CLOSED", "listen", "SYN", "ACK") == ["CLOSED", "LISTEN", "SYN-RECEIVED", "ESTABLISHED"]    # it-2008-it-69, S4
assert walk("ESTABLISHED", "close", "FIN", "ACK", "2MSL")[1:] == ["FIN-WAIT-1", "CLOSING", "TIME-WAIT", "CLOSED"]  # 2026-1 Q8
assert walk("ESTABLISHED", "FIN", "close", "ACK")[1:] == ["CLOSE-WAIT", "LAST-ACK", "CLOSED"]

# The derivations
for th in (4, 8, 16, 32):                       # one MSS for each ACK is a doubling for each round
    assert by_acks(th // 2, 10**9, th // 2) == th
for big in range(4, 200):                       # 1/w for each ACK is a little under one MSS for each round
    assert F(9, 10) < by_acks(big, 1, big) - big < 1
for W in range(4, 200, 2):                      # one tooth: from W/2 up to W
    tooth = [W // 2 + i for i in range(W // 2)]
    assert F(sum(tooth)) == F(3, 8) * W * W - F(W, 4)
assert abs(sum(range(500, 1000)) / 500 / 1000 - 0.75) < 0.001
for p in (1e-3, 1e-4, 1e-5):                    # segments in one tooth = 1/p, mean window = 1.22/sqrt(p)
    W = math.sqrt(8 / (3 * p))
    assert abs(0.75 * W - math.sqrt(1.5 / p)) < 1e-9 and abs(math.sqrt(1.5) - 1.22) < 0.01
random.seed(1)
for _ in range(50):                             # two AIMD flows on one link end up with equal shares
    a, b = random.uniform(1, 90), random.uniform(1, 90)
    for _ in range(5000):
        a, b = (a / 2, b / 2) if a + b > 100 else (a + 1, b + 1)
    assert abs(a - b) < 0.5
g = rto([100, 120, 80, 200])
assert g[0] == (100, 50, 300) and g[1] == (F(205, 2), F(85, 2), F(545, 2))
for a in (F(1, 8), F(1, 2)):                    # the weights of old samples: alpha (1 - alpha)^k
    s = [90, 110, 100, 140]
    direct = (1 - a)**3 * s[0] + sum(a * (1 - a)**(3 - i) * s[i] for i in (1, 2, 3))
    assert rto(s, alpha=a)[-1][0] == direct
msg = bytes([0x12, 0x34, 0xF0, 0x0F, 0xAB, 0xCD])
c = checksum(msg)
assert checksum(msg + c.to_bytes(2, "big")) == 0
assert checksum(bytes([0xF0, 0x0F, 0x12, 0x34, 0xAB, 0xCD])) == c   # two words swapped: not noticed

# The big animation: its table of scenes, and any other run a student can set
run = transfer(segments=40, lose={9, 39}, nap=(720, 1300))
seen = lambda **w: [r["t"] for r in run if all(r.get(k) == v for k, v in w.items())]
assert [r["kind"] for r in run[:3]] == ["SYN", "SYN+ACK", "request"] and run[2]["ack"] == 5001
assert [[r["segment"] for r in run if a <= r["t"] < b and "segment" in r] for a, b in ((150, 200), (250, 300), (360, 400), (465, 505))] == [[1], [2, 3], [4, 5, 6, 7], list(range(8, 16))]
assert seen(kind="lost") == [475, 1535] and seen(note="fast retransmit", segment=10) == [595] and seen(note="timeout", segment=40) == [1935]
hole = seen(kind="ack", ack=14001)
assert hole[0] == 525 and hole[3] + 50 == 595 and 22001 in [r["ack"] for r in run]
assert [r["ssthresh"] for r in run if r["note"]][3:4] == [4.0] and [r["cwnd"] for r in run if r["t"] in (700, 710)] == [4.0, 4.25]
assert seen(rwnd=0) == [965] and seen(kind="probe") == [1315] and seen(kind="ack", ack=35001, rwnd=12000) == [1365]
assert [(r["t"], r["kind"], r["seq"], r["ack"]) for r in run[-4:]] == [(2040, "FIN", 45001, 1201), (2090, "ACK", 1201, 45002), (2090, "FIN", 1201, 45002), (2140, "ACK", 45002, 1202)]
for _ in range(400):
    size, room = random.randint(1, 60), random.randint(2, 20)
    a = random.randint(100, 2000)
    r = transfer(segments=size, buffer=room, threshold=random.randint(2, 20), nap=(a, a + random.randint(0, 1500)),
                 lose=set(random.sample(range(size), min(size, random.randint(0, 3)))))
    acks = [x["ack"] for x in r if x["kind"] == "ack"]
    assert acks == sorted(acks) and acks[-1] == 5001 + size * 1000 and all(0 <= x["rwnd"] <= room * 1000 for x in r if x["kind"] == "ack")

# Every transport question of the bank is in the outline once
mine = {q["id"] for q in BANK.values() if q["subject"] == "cn" and q["topic"] == "transport"} | {"cse-2015-2-cs-20"}
rows = "\n".join(l for l in open(PART, encoding="utf-8") if l.startswith("|"))
used = re.findall(r"`((?:cse|it)-\d{4}-[a-z0-9-]+)`", rows)
assert sorted(used) == sorted(mine), (sorted(mine - set(used)), sorted({u for u in used if used.count(u) > 1 or u not in mine}))
print(f"{len(mine)} transport questions placed, all numeric keys and derivations hold")
