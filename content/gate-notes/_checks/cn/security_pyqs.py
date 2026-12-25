"""The keys of the 18 network security past questions, worked out again and compared with the bank."""
import base64
import hashlib
import json
import pathlib
from itertools import combinations
from math import gcd

BANK = {q["id"]: q for q in json.loads(pathlib.Path("src/gate/questions.json").read_text())["questions"]}
done = set()


def key(qid, mine):
    stored = BANK[qid]["answer"]
    assert str(stored) == str(mine), (qid, stored, mine)
    done.add(qid)


# RSA: run it for every message of two small moduli. The exponents invert each other modulo phi(n), not modulo n.
for p, q in ((3, 11), (5, 7)):
    n, phi = p * q, (p - 1) * (q - 1)
    for e in (e for e in range(2, phi) if gcd(e, phi) == 1):
        d = pow(e, -1, phi)
        assert all(pow(pow(m, e, n), d, n) == m for m in range(n))
assert any(pow(pow(m, 3, 33), pow(3, -1, 35), 33) != m for m in range(1, 33))   # II would give this d for n = 35; it fails
key("cse-2009-cs-46", "B")
key("cse-2017-1-cs-44", next(d for d in range(1, 192) if 35 * d % 192 == 1))
# n - phi + 1 = p + q, so p and q are the roots of x^2 - (p + q)x + n.
s = 3007 - 2880 + 1
root = next(p for p in range(1, s) if p * (s - p) == 3007)
key("cse-2019-cs-54", max(root, s - root))
a, b = pow(3, 2, 7), pow(3, 5, 7)
assert pow(b, 2, 7) == pow(a, 5, 7)
key("it-2005-cs-79", {3: "A", 4: "B", 5: "C", 6: "D"}[pow(b, 2, 7)])

# Keys: one for each pair, or two for each person.
for n in range(2, 12):
    assert len(list(combinations(range(n), 2))) == n * (n - 1) // 2
key("cse-2015-1-cs-21", "C")
key("it-2008-it-70", "C")

# Who can do an operation: only the owner has the private key. Sign with it, read back with the public one.
undo = {("X", "private"): ("X", "public"), ("Y", "public"): ("Y", "private")}
sign, seal = ("X", "private"), ("Y", "public")
assert [undo[seal], undo[sign]] == [("Y", "private"), ("X", "public")]            # the outer layer comes off first
key("cse-2013-cs-13", "D")
key("cse-2016-1-cs-52", "B")
key("cse-2016-2-cs-23", "A")
key("it-2004-it-25", "A")

# Hashes: any length in, fixed length out, and collisions must exist.
assert {len(hashlib.sha1(b"x" * k).digest()) for k in range(200)} == {20} and {len(hashlib.md5(b"x" * k).digest()) for k in range(200)} == {16}
short = {}
clash = next((short[h], i) for i in range(300) if (h := hashlib.md5(str(i).encode()).digest()[0]) in short or short.update({h: i}))
assert clash[0] != clash[1]
key("cse-2014-1-cs-24", "C")
key("it-2006-cs-20", "C")
key("it-2007-cs-15", "C")
key("cse-2017-1-cs-15", "B")   # a birthday attack needs two messages prepared before signing: only the signer chooses both

# What a router in the middle can read when everything above TCP is encrypted; Q's and H's MAC addresses never get to R2.
readable = {"I2", "I3"}
key("cse-2014-2-cs-27", "C")
assert readable == {"I2", "I3"}
key("cse-2011-cs-2", "D")      # hours, protocol and direction are visible; the user name is not in any header up to layer 4
key("it-2007-cs-18", "B")      # one state for each (bounded) connection
text = base64.b64encode(bytes([0b10100011, 0b00110111, 0b11101001, 0b10101011])).decode()
key("it-2007-cs-70", "".join(l for l, x in {"A": "zdp", "B": "fpq", "C": "qwA", "D": "oze"}.items() if x in text))

assert done == {i for i, q in BANK.items() if q["subject"] == "cn" and q["topic"] == "security"}
print(f"{len(done)} security keys agree with the bank; base64 {text}")
