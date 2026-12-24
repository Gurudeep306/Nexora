"""IPv4 by program: addresses, blocks, forwarding, fragments, the header checksum and NAT.

Used by the addressing and support-protocol lessons of Computer Networks. Every procedure that a question
asks for exists twice here or in ip_rules.py: once as a student does it, once by brute force.
"""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[4]
_BANK = {q["id"]: q for q in json.loads((ROOT / "src/gate/questions.json").read_text(encoding="utf-8"))["questions"]}


def question(qid):
    return _BANK[qid]


def key(qid):
    """The key of the bank: a set of letters, or a number."""
    k = _BANK[qid]["answer"]
    if _BANK[qid]["type"] == "NAT":
        return float(str(k).split(" to ")[0])
    return set(k if isinstance(k, list) else str(k).replace(";", ",").replace(" ", "").split(","))


# Addresses and blocks -------------------------------------------------------------------------------------------

def num(dotted):
    parts = [int(p) for p in dotted.split(".")]
    assert len(parts) == 4 and all(0 <= p <= 255 for p in parts), dotted
    return parts[0] << 24 | parts[1] << 16 | parts[2] << 8 | parts[3]


def dot(n):
    return ".".join(str(n >> s & 255) for s in (24, 16, 8, 0))


def bits(dotted):
    return f"{num(dotted):032b}"


def mask(length):
    """The mask of a prefix length, as a number."""
    return (0xFFFFFFFF << (32 - length)) & 0xFFFFFFFF


def length(dotted):
    """The prefix length of a mask; refuses a mask whose ones are not all in front."""
    b = bits(dotted)
    assert "01" not in b, f"{dotted} has a 1 after a 0"
    return b.count("1")


def net(address, m):
    """The network an address belongs to; m is a prefix length or a dotted mask (any mask, also one with gaps)."""
    return dot(num(address) & (mask(m) if isinstance(m, int) else num(m)))


def block(cidr):
    """(first, last) address of a prefix as numbers; refuses a prefix with host bits set."""
    a, n = cidr.split("/")
    first, size = num(a), 1 << (32 - int(n))
    if first % size:
        raise ValueError(f"{cidr}: host bits are set")
    return first, first + size - 1


def is_block(cidr):
    try:
        block(cidr)
    except ValueError:
        return False
    return True


def inside(small, big):
    (a, b), (c, d) = block(small), block(big)
    return c <= a and b <= d


def overlap(x, y):
    (a, b), (c, d) = block(x), block(y)
    return a <= d and c <= b


def usable(n):
    """Addresses a host may get in a subnet with prefix length n (n at most 30): not the first, not the last."""
    return 2 ** (32 - n) - 2


def smallest_block(addresses):
    """The longest prefix length whose block holds that many addresses."""
    return max(n for n in range(33) if 2 ** (32 - n) >= addresses)


def cover(first, last):
    """The fewest prefixes that hold exactly the addresses first..last (numbers): take the largest aligned block each time."""
    out = []
    while first <= last:
        size = 1
        while first % (size * 2) == 0 and first + size * 2 - 1 <= last:
            size *= 2
        out.append(f"{dot(first)}/{32 - size.bit_length() + 1}")
        first += size
    return out


def aggregate(prefixes):
    """The fewest prefixes that hold exactly the union of these."""
    spans = sorted(block(p) for p in prefixes)
    merged = [list(spans[0])]
    for a, b in spans[1:]:
        if a <= merged[-1][1] + 1:
            merged[-1][1] = max(merged[-1][1], b)
        else:
            merged.append([a, b])
    return [p for a, b in merged for p in cover(a, b)]


def vlsm(big, needs):
    """Largest need first, each at the next free address: {name: prefix}. needs: {name: hosts}."""
    at, end = block(big)
    out = {}
    for name, hosts in sorted(needs.items(), key=lambda kv: -kv[1]):
        n = smallest_block(hosts + 2)
        out[name] = f"{dot(at)}/{n}"
        block(out[name])
        at += 1 << (32 - n)
    assert at - 1 <= end, "the block is too small"
    return out


def forward(table, address):
    """Longest prefix match. table: [(prefix or 'default', next hop)]."""
    best = (-1, None)
    for prefix, hop in table:
        if prefix == "default":
            n = 0
        else:
            n = int(prefix.split("/")[1])
            a, b = block(prefix)
            if not a <= num(address) <= b:
                continue
        if n > best[0]:
            best = (n, hop)
    return best[1]


# Fragments ------------------------------------------------------------------------------------------------------

class Piece:
    """A datagram or a fragment: `start` is the position of its first data byte in the original data."""

    def __init__(self, start, data, more=0, header=20):
        assert start % 8 == 0
        self.start, self.data, self.more, self.header = start, data, more, header

    offset = property(lambda s: s.start // 8)
    total = property(lambda s: s.header + s.data)

    def row(self):
        """(total length, MF, offset): what the header says."""
        return self.total, self.more, self.offset


def fragment(piece, mtu):
    """What one router sends on a link with this MTU."""
    if piece.total <= mtu:
        return [piece]
    step = (mtu - piece.header) // 8 * 8
    assert step > 0
    out, done = [], 0
    while piece.data - done + piece.header > mtu:
        out.append(Piece(piece.start + done, step, 1, piece.header))
        done += step
    out.append(Piece(piece.start + done, piece.data - done, piece.more, piece.header))
    return out


def along(total, mtus, header=20):
    """The fragments after a path of links."""
    pieces = [Piece(0, total - header, 0, header)]
    for m in mtus:
        pieces = [f for p in pieces for f in fragment(p, m)]
    return pieces


def reassemble(pieces):
    """The number of data bytes when the pieces fill the datagram, None while a hole is left. Order does not matter."""
    end = [p.start + p.data for p in pieces if not p.more]
    if not end:
        return None
    have = set()
    for p in pieces:
        have.update(range(p.start, p.start + p.data))
    return end[0] if len(have) == end[0] else None


# The header -----------------------------------------------------------------------------------------------------

def ones_sum(words):
    s = sum(words)
    while s >> 16:
        s = (s & 0xFFFF) + (s >> 16)
    return s


def header(total, ident, flags, offset, ttl, protocol, source, target, options=()):
    """The 16-bit words of an IPv4 header with its checksum filled in. flags: 2 = DF, 1 = MF."""
    assert offset < 1 << 13 and len(options) % 2 == 0 and len(options) <= 20
    s, t = num(source), num(target)
    w = [4 << 12 | (5 + len(options) // 2) << 8, total, ident, flags << 13 | offset, ttl << 8 | protocol, 0,
         s >> 16, s & 0xFFFF, t >> 16, t & 0xFFFF, *options]
    w[5] = ~ones_sum(w) & 0xFFFF
    return w


def checksum_after(old_sum, old_word, new_word):
    """RFC 1624: the new checksum from the old one and the word that changed."""
    return ~ones_sum([~old_sum & 0xFFFF, ~old_word & 0xFFFF, new_word]) & 0xFFFF


class Nat:
    """A port-translating NAT with one public address."""

    def __init__(self, public, first_port):
        self.public, self.next, self.out_rows, self.in_rows = public, first_port, {}, {}

    def outgoing(self, src, sport, dst, dport):
        if (src, sport) not in self.out_rows:
            self.out_rows[src, sport] = self.next
            self.in_rows[self.next] = (src, sport)
            self.next += 1
        return self.public, self.out_rows[src, sport], dst, dport

    def incoming(self, src, sport, dst, dport):
        """The rewritten packet, or None when no row matches."""
        assert dst == self.public
        row = self.in_rows.get(dport)
        return row and (src, sport, *row)
