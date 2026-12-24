"""Chapter 12: every trick is proved where it works and where it is said to fail, every folded example is worked out."""
import hashlib
from itertools import combinations, permutations
from math import isqrt

import ch12_guard as G
import ch12_keys as K
from _tricks import finish, proves

# ------------------------------------------------------------------- 01 keys

PEOPLE = ("Asha", "Eve", "Ben")
partner = {"public": "private", "private": "public"}
can_use = lambda who, key: key[1] == "public" or key[0] == who
readers = lambda key: {p for p in PEOPLE if can_use(p, (key[0], partner[key[1]]))}
writers = lambda key: {p for p in PEOPLE if can_use(p, key)}


@proves("trick-owner", "ex-keys-both", "it-2004-it-25")
def the_only_one_has_the_private_key():
    """Of all keys Asha can lock with, one lets only Ben read, and one can come only from her. A shared key gives neither proof."""
    keys = [(p, k) for p in ("Asha", "Ben") for k in partner]
    mine = [k for k in keys if can_use("Asha", k)]
    assert [k for k in mine if readers(k) == {"Ben"}] == [("Ben", "public")]
    assert [k for k in mine if writers(k) == {"Asha"} and readers(k) == set(PEOPLE)] == [("Asha", "private")]
    assert writers(("Ben", "public")) == set(PEOPLE)


@proves("ex-keys-leave", "cse-2015-1-cs-21", "it-2008-it-70")
def one_key_for_each_pair():
    """A newcomer needs n new keys. Small groups leave one option."""
    assert K.pairs(5) - K.pairs(4) == 4 and 2 * 5 - 2 * 4 == 2
    a = {"A": lambda n: 2 * n, "B": lambda n: n * (n - 1), "C": lambda n: n * (n - 1) // 2, "D": lambda n: (n - 1) ** 2}
    assert [k for k, f in a.items() if f(2) == K.pairs(2)] == ["C", "D"] and [k for k, f in a.items() if f(3) == K.pairs(3)] == ["C"]
    n = 3
    b = {"A": (n * (n - 1), 2 * n), "B": (2 * n, n * (n - 1) // 2), "C": (n * (n - 1) // 2, 2 * n), "D": (n * (n - 1) // 2, n)}
    assert [k for k, v in b.items() if v == (K.pairs(3), 2 * 3)] == ["C"]


@proves("ex-keys-hybrid")
def both_methods():
    """500 Mbit at 1 Mbps, or a 256-bit key at 1 Mbps and the text at 1000 Mbps."""
    assert 500 / 1 == 500 and 500 / 1000 == 0.5 and 256 / 1e6 * 1e3 == 0.256


def climb(e, phi):
    """The trick: phi + 1, 2 phi + 1, … until e divides."""
    for k in range(1, e + 1):
        if (k * phi + 1) % e == 0:
            return (k * phi + 1) // e
    return None


@proves("trick-rest", "ex-rsa-seal", "cse-2017-1-cs-44")
def add_phi_until_it_divides():
    """For all small phi the climb gives the inverse, and gives nothing exactly when there is none."""
    for phi in range(4, 60):
        for e in range(2, phi):
            assert climb(e, phi) == K.private(e, phi)
    assert climb(7, 40) == 23 and climb(35, 192) == 11 and 193 % 35 == 18 and (climb(3, 40), pow(7, 3, 55)) == (27, 13)


@proves("cse-2009-cs-46")
def exponents_modulo_phi():
    """With n = 33 the equations I and III work for every message; II and IV do not."""
    p, q, e = 3, 11, 3
    n, phi = 33, 20
    works = lambda d, mod: all(pow(pow(m, e, mod), d, mod) == m for m in range(1, n))
    assert works(K.private(e, phi), n) and not works(K.private(e, phi), phi)
    e = 7
    assert not all(pow(pow(m, e, n), K.private(e, n), n) == m for m in range(1, n))


@proves("ex-rsa-power")
def squares():
    """7 to the 11 modulo 13 through 8 + 2 + 1."""
    assert pow(7, 8, 13) * pow(7, 2, 13) * 7 == 210 and 210 % 13 == 2 == pow(7, 11, 13)


@proves("trick-sum", "ex-rsa-factor", "cse-2019-cs-54")
def the_sum_of_the_primes():
    """n - phi + 1 is the sum; n alone fits several sums only through its one pair of primes, found up to the root."""
    P = K.primes(120)
    for p, q in combinations(P, 2):
        assert p * q - (p - 1) * (q - 1) + 1 == p + q
    s = 3007 - 2880 + 1
    split = [(p, s - p) for p in P if p < s - p and s - p in P]
    assert s == 128 and split == [(19, 109), (31, 97), (61, 67)] and [x for x in split if x[0] * x[1] == 3007] == [(31, 97)]
    assert next(p for p in P if 3007 % p == 0) == 31 <= isqrt(3007)


@proves("trick-ab", "ex-dh-small", "it-2005-cs-79")
def exponents_modulo_p_minus_1():
    """The short exponent gives the key for all secrets when p is prime; modulo p it goes wrong."""
    for p in (5, 7, 11, 13, 23):
        for g in range(2, p):
            for a in range(1, p):
                for b in range(1, p):
                    assert pow(pow(g, a, p), b, p) == pow(g, a * b % (p - 1), p)
    assert pow(3, 10 % 6, 7) == 4 and pow(3, 10 % 7, 7) == 6
    assert K.exchange(11, 2, 4, 7) == (5, 7, 3)


@proves("ex-dh-eve", "ex-dh-middle")
def eve():
    """She finds a small secret by trying, and shares a key with each side when she answers herself."""
    assert next(a for a in range(1, 11) if pow(2, a, 11) == 5) == 4
    z = pow(5, 4, 23)
    asha, ben = pow(z, 6, 23), pow(z, 9, 23)
    assert (z, asha, ben) == (4, 2, 13) and (pow(pow(5, 6, 23), 4, 23), pow(pow(5, 9, 23), 4, 23)) == (asha, ben)


# ------------------------------------------------- 02 digests and signatures

def tries(bits, given):
    """How many texts until one clashes: with a given one, or with any before it (a real hash, cut to a few bits)."""
    cut = lambda s: int.from_bytes(hashlib.sha256(s.encode()).digest()[:4], "big") >> (32 - bits)
    total = 0
    for run in range(60):
        goal, seen, i = cut(f"goal {run}"), set(), 0
        while True:
            i += 1
            h = cut(f"{run}/{i}")
            if (h == goal) if given else (h in seen):
                break
            seen.add(h)
        total += i
    return total / 60


@proves("trick-half", "ex-hash-16", "ex-sign-clash", "cse-2017-1-cs-15")
def half_of_the_bits():
    """With a real hash cut to 10 bits: about the root of 1024 when both texts are free, about 1024 when one is given."""
    free, fixed = tries(10, False), tries(10, True)
    assert 25 < free < 60 and 600 < fixed < 1600
    assert G.even_chance(2 ** 16) in (301, 302)
    can_choose_both = {"S": True, "third party": False, "R": False}
    assert [w for w, ok in can_choose_both.items() if ok] == ["S"]


@proves("ex-hash-swap", "ex-hash-names", "it-2006-cs-20", "it-2007-cs-15", "cse-2014-1-cs-24")
def digests():
    """Order does not change a sum; real digests have one length; more texts than digests must clash; a cipher must be one-to-one."""
    assert G.toy("Pay 12", 8) == G.toy("Pay 21", 8) and hashlib.sha256(b"Pay 12").digest() != hashlib.sha256(b"Pay 21").digest()
    assert {len(hashlib.md5(b"x" * k).digest()) for k in range(99)} == {16} and {len(hashlib.sha256(b"x" * k).digest()) for k in range(99)} == {32}
    assert len({G.toy(chr(65 + i), 8) for i in range(9)}) < 9 and len({G.toy(chr(65 + i), 8) for i in range(8)}) == 8
    key = 5
    assert len({(b * 7 + key) % 256 for b in range(256)}) == 256
    needs_key = {"AES": True, "SHA-256": False, "RSA": True, "MD5": False, "DES": True, "SHA-1": False}
    assert [x for x in ("RSA", "SHA-1", "DES", "MD5") if not needs_key[x]] == ["SHA-1", "MD5"]


@proves("trick-last", "cse-2013-cs-13", "cse-2016-1-cs-52", "cse-2016-2-cs-23")
def last_on_first_off():
    """Of all orders of the four keys, only the partner keys in reverse order give the text back."""
    KEYS = {"X-": (27, 55), "X+": (3, 55), "Y+": (3, 187), "Y-": (107, 187)}
    use = lambda k, v: pow(v, *KEYS[k])
    assert 3 * 107 % 160 == 1
    texts = range(2, 50)
    sent = {m: use("Y+", use("X-", m)) for m in texts}
    right = [o for o in permutations(KEYS, 2) if all(use(o[1], use(o[0], sent[m]) % KEYS[o[1]][1]) == m for m in texts)]
    assert right == [("Y-", "X+")]
    signed = {m: use("X-", m) for m in texts}
    assert [k for k in KEYS if all(use(k, signed[m]) == m for m in texts)] == ["X+"]      # a check alone needs one key


@proves("ex-sign-change", "ex-sign-judge")
def changes_and_judges():
    """The opened signature stays 27, the digest does not. A shared key can be used by two people, a private one by one."""
    assert G.toy("Pay 900", 32) == 3 != pow(3, 3, 33) == 27
    owners = {"shared": {"Asha", "Ben"}, "private": {"Asha"}}
    assert [k for k, o in owners.items() if len(o) == 1] == ["private"]


# ------------------------------------------------------ 02 devices and locks

FIELDS = {2: {"link address"}, 3: {"source address", "destination address", "protocol number", "TTL"}, 4: {"port", "SYN", "ACK"}, 7: {"URL", "content", "login"}}
sees = lambda layer: set().union(*(f for l, f in FIELDS.items() if l <= layer))


@proves("trick-header", "cse-2011-cs-2")
def no_field_no_blocking():
    """Port, protocol and address are fields up to layer 4; page and user are not, but a proxy has them."""
    wish = {"A": "port", "B": "protocol number", "C": "source address", "D": "login"}
    assert [k for k, f in wish.items() if f not in sees(4)] == ["D"] and "login" in sees(7) and "URL" not in sees(4)


@proves("ex-look-rules", "ex-look-ack", "it-2007-cs-18")
def filters():
    """The order of the rules decides; without memory a stray ACK passes; with a list it does not, and three states are enough."""
    eve = {"who": "Eve", "port": 80}
    one, three = (lambda p: p["port"] == 80, True), (lambda p: p["who"] == "Eve", False)
    assert G.judge([one, three], eve) and not G.judge([three, one], eve)
    simple = [(lambda p: p["way"] == "in" and p["syn"] and not p["ack"], False), (lambda p: True, True)]
    assert not G.judge(simple, G.seg("in", 80, 1, 0)) and G.judge(simple, G.seg("in", 80, 0, 1))
    step = {("closed", "out SYN"): "opening", ("opening", "in SYN ACK"): "open", ("open", "in ACK"): "open", ("open", "out ACK"): "open"}
    def run(events):
        state = "closed"
        for e in events:
            state = step.get((state, e))
            if not state:
                return False
        return True
    assert run(["out SYN", "in SYN ACK", "out ACK", "in ACK"]) and not run(["in SYN"]) and not run(["in ACK"])


@proves("ex-look-sniff", "cse-2014-2-cs-27")
def one_router_hears():
    """At R2 neither link address of Q nor of H is on a frame, but both IP addresses are; at R1 that of Q is."""
    assert G.seen_at("R1")[0] - G.seen_at("R2")[0] == {"Q"} and G.seen_at("R1")[1] == G.seen_at("R2")[1]


HEADERS = {"tls": ["IP", "TCP", "TLS", "|", "HTTP"], "transport": ["IP", "ESP", "|", "TCP", "HTTP"], "tunnel": ["new IP", "ESP", "|", "IP", "TCP", "HTTP"]}
hidden = lambda kind: HEADERS[kind][HEADERS[kind].index("|") + 1:]


@proves("trick-right", "ex-tls-old", "ex-tls-tunnel", "ex-tls-chain")
def locks():
    """Ports are open under TLS and hidden under IPsec; after the gateway the inner packet is whole again."""
    assert "TCP" not in hidden("tls") and "TCP" in hidden("transport") and hidden("tunnel") == ["IP", "TCP", "HTTP"]
    assert all(h[0].endswith("IP") for h in HEADERS.values())
    assert 40 * G.HTTPS["1.2"] == 160 and max(x for x in range(1501) if x + 36 + 20 <= 1500) == 1444
    signed_by, known = {"site": "Middle CA", "Middle CA": "Root CA"}, {"Root CA"}
    at, checks = "site", 0
    while at not in known:
        at, checks = signed_by[at], checks + 1
    assert checks == 2


finish("12-network-security")
