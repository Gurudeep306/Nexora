"""The end-to-end journey as real bytes: a laptop joins a network and opens http://www.example.com/.

Every frame is built bit for bit (Ethernet with its CRC, ARP, IPv4, UDP, TCP, DHCP, DNS, HTTP), handed from machine to
machine, and read again by the next one. Each machine acts only on what it finds in the bytes. No header value on
the page is typed: the figures take them from journey(). Addresses are the ones reserved for examples (RFC 5737).
"""
import struct
import zlib

ip4 = lambda s: bytes(map(int, s.split(".")))
ip_s = lambda b: ".".join(map(str, b))
mac_b = lambda s: bytes.fromhex(s.replace(":", ""))
mac_s = lambda b: b.hex(":")
BROADCAST = "ff:ff:ff:ff:ff:ff"

LAPTOP, HOME_LAN, HOME_WAN = "02:00:00:00:00:0a", "02:00:00:00:01:01", "02:00:00:00:01:02"
R1_HOME, R1_DNS, R1_R2 = "02:00:00:00:02:01", "02:00:00:00:02:02", "02:00:00:00:02:03"
R2_R1, R2_LAN = "02:00:00:00:03:01", "02:00:00:00:03:02"
RESOLVER, SERVER = "02:00:00:00:00:53", "02:00:00:00:00:80"
IP = {"laptop": "192.168.1.10", "home": "192.168.1.1", "public": "203.0.113.5", "r1": "203.0.113.1",
      "resolver": "203.0.113.153", "server": "198.51.100.80"}
MTU, MSS = 1500, 1460


def checksum(data):
    data += b"\0" * (len(data) % 2)
    s = sum(struct.unpack(f"!{len(data) // 2}H", data))
    while s >> 16:
        s = (s & 0xFFFF) + (s >> 16)
    return ~s & 0xFFFF


def frame(dst, src, kind, payload):
    body = mac_b(dst) + mac_b(src) + struct.pack("!H", kind) + payload.ljust(46, b"\0")
    return body + struct.pack("<I", zlib.crc32(body))


def open_frame(raw):
    assert struct.pack("<I", zlib.crc32(raw[:-4])) == raw[-4:], "bad frame check"
    return mac_s(raw[:6]), mac_s(raw[6:12]), struct.unpack("!H", raw[12:14])[0], raw[14:-4]


def packet(src, dst, proto, payload, ttl=64, ident=0):
    head = struct.pack("!BBHHHBBH4s4s", 0x45, 0, 20 + len(payload), ident, 0x4000, ttl, proto, 0, ip4(src), ip4(dst))
    head = head[:10] + struct.pack("!H", checksum(head)) + head[12:]
    return head + payload


def open_packet(raw):
    assert checksum(raw[:20]) == 0, "bad header checksum"
    n = struct.unpack("!H", raw[2:4])[0]
    return {"src": ip_s(raw[12:16]), "dst": ip_s(raw[16:20]), "ttl": raw[8], "proto": raw[9],
            "ident": struct.unpack("!H", raw[4:6])[0], "sum": struct.unpack("!H", raw[10:12])[0], "length": n, "data": raw[20:n]}


def with_sum(src, dst, proto, seg, at):
    seg = seg[:at] + b"\0\0" + seg[at + 2:]
    c = checksum(ip4(src) + ip4(dst) + struct.pack("!BBH", 0, proto, len(seg)) + seg)
    return seg[:at] + struct.pack("!H", c or (0xFFFF if proto == 17 else 0)) + seg[at + 2:]


def udp(src, dst, sp, dp, data):
    return with_sum(src, dst, 17, struct.pack("!HHHH", sp, dp, 8 + len(data), 0) + data, 6)


FLAGS = {"FIN": 1, "SYN": 2, "PSH": 8, "ACK": 16}


def tcp(src, dst, sp, dp, seq, ack, flags, data=b"", win=65535):
    bits = sum(FLAGS[f] for f in flags.split("+"))
    opt = struct.pack("!BBH", 2, 4, MSS) if "SYN" in flags else b""
    head = struct.pack("!HHIIBBHHH", sp, dp, seq, ack, (20 + len(opt)) // 4 << 4, bits, win, 0, 0) + opt
    return with_sum(src, dst, 6, head + data, 16)


def open_transport(p):
    seg, at = p["data"], 16 if p["proto"] == 6 else 6
    assert with_sum(p["src"], p["dst"], p["proto"], seg, at) == seg, "bad transport checksum"
    sp, dp = struct.unpack("!HH", seg[:4])
    out = {"sport": sp, "dport": dp, "check": struct.unpack("!H", seg[at:at + 2])[0]}
    if p["proto"] == 17:
        return out | {"body": seg[8:]}
    seq, ack, off, bits = struct.unpack("!IIBB", seg[4:14])
    return out | {"seq": seq, "ack": ack, "flags": "+".join(f for f in ("SYN", "FIN", "PSH", "ACK") if bits & FLAGS[f]), "body": seg[(off >> 4) * 4:]}


def arp(op, smac, sip, tmac, tip):
    return struct.pack("!HHBBH", 1, 0x0800, 6, 4, op) + mac_b(smac) + ip4(sip) + mac_b(tmac) + ip4(tip)


def dhcp(kind, yiaddr="0.0.0.0", options=()):
    op = 1 if kind in (1, 3) else 2
    head = struct.pack("!BBBBIHH", op, 1, 6, 0, 0x3903F326, 0, 0x8000) + ip4("0.0.0.0") + ip4(yiaddr) + bytes(8) + mac_b(LAPTOP).ljust(16, b"\0") + bytes(192)
    return head + bytes.fromhex("63825363") + bytes([53, 1, kind]) + b"".join(bytes([c, len(v)]) + v for c, v in options) + b"\xff"


def dns(query, answer=None):
    qname = b"".join(bytes([len(x)]) + x.encode() for x in query.split(".")) + b"\0"
    q = qname + struct.pack("!HH", 1, 1)
    if not answer:
        return struct.pack("!HHHHHH", 0x1A2B, 0x0100, 1, 0, 0, 0) + q
    return struct.pack("!HHHHHH", 0x1A2B, 0x8180, 1, 1, 0, 0) + q + struct.pack("!HHHIH", 0xC00C, 1, 1, 3600, 4) + ip4(answer)


class Nat:
    """Port-translating NAT: (inside address, inside port, protocol) to a public port."""

    def __init__(self, public, first=40001):
        self.public, self.next, self.out, self.back = public, first, {}, {}

    def translate(self, raw, outward):
        p = open_packet(raw)
        seg, at = p["data"], 16 if p["proto"] == 6 else 6
        sp, dp = struct.unpack("!HH", seg[:4])
        src, dst = p["src"], p["dst"]
        if outward:
            k = (src, sp, p["proto"])
            if k not in self.out:
                self.out[k], self.back[(self.next, p["proto"])] = self.next, k
                self.next += 1
            src, sp = self.public, self.out[k]
        else:
            dst, dp, _ = self.back[(dp, p["proto"])]
        seg = with_sum(src, dst, p["proto"], struct.pack("!HH", sp, dp) + seg[4:], at)
        return packet(src, dst, p["proto"], seg, p["ttl"], p["ident"])


def routed(raw):
    """What every router does to a packet: check it, take one from the TTL, compute the checksum again."""
    p = open_packet(raw)
    assert p["ttl"] > 1
    return packet(p["src"], p["dst"], p["proto"], p["data"], p["ttl"] - 1, p["ident"])


PATH_SERVER = [("laptop", "home", LAPTOP, HOME_LAN), ("home", "R1", HOME_WAN, R1_HOME), ("R1", "R2", R1_R2, R2_R1), ("R2", "server", R2_LAN, SERVER)]
PATH_DNS = PATH_SERVER[:2] + [("R1", "resolver", R1_DNS, RESOLVER)]


def journey(objects_bytes=3000):
    """Every frame in order: a list of dicts with the machines, the raw bytes and what was read back from them."""
    out, nat = [], Nat(IP["public"])

    def put(step, a, b, raw, says):
        dst, src, kind, body = open_frame(raw)
        row = {"step": step, "from": a, "to": b, "says": says, "bytes": len(raw), "dmac": dst, "smac": src, "type": {0x0800: "IPv4", 0x0806: "ARP"}[kind]}
        if kind == 0x0800:
            p = open_packet(body)
            t = open_transport(p)
            row |= {k: p[k] for k in ("src", "dst", "ttl", "sum", "length")} | {"proto": {6: "TCP", 17: "UDP"}[p["proto"]]} | {k: v for k, v in t.items() if k != "body"} | {"data": len(t["body"])}
        out.append(row)

    def travel(step, path, raw, says, outward):
        hops = path if outward else [(b, a, bm, am) for a, b, am, bm in reversed(path)]
        for i, (a, b, am, bm) in enumerate(hops):
            if i:
                # NAT on the way in changes the destination before routing, on the way out the source after it.
                raw = nat.translate(routed(raw), outward) if a == "home" else routed(raw)
            put(step, a, b, frame(bm, am, 0x0800, raw), says)
        return open_packet(raw)

    # 1. An address of its own
    lease = [(1, ip4("255.255.255.0")), (3, ip4(IP["home"])), (6, ip4(IP["resolver"])), (51, struct.pack("!I", 86400)), (54, ip4(IP["home"]))]
    wants = [(50, ip4(IP["laptop"])), (54, ip4(IP["home"]))]
    for kind, name, opts, client in ((1, "DHCP Discover", [], True), (2, "DHCP Offer", lease, False), (3, "DHCP Request", wants, True), (5, "DHCP Ack", lease, False)):
        body = dhcp(kind, "0.0.0.0" if client else IP["laptop"], opts)
        s, sp, dp = ("0.0.0.0", 68, 67) if client else (IP["home"], 67, 68)
        raw = packet(s, "255.255.255.255", 17, udp(s, "255.255.255.255", sp, dp, body))
        put("dhcp", *(("laptop", "everyone") if client else ("home", "everyone")), frame(BROADCAST, LAPTOP if client else HOME_LAN, 0x0800, raw), name)

    # 2. The MAC address of the gateway
    put("arp", "laptop", "everyone", frame(BROADCAST, LAPTOP, 0x0806, arp(1, LAPTOP, IP["laptop"], "00:00:00:00:00:00", IP["home"])), f"Who has {IP['home']}?")
    put("arp", "home", "laptop", frame(LAPTOP, HOME_LAN, 0x0806, arp(2, HOME_LAN, IP["home"], LAPTOP, IP["laptop"])), f"{IP['home']} is at {HOME_LAN}")

    # 3. The address of the server
    q = travel("dns", PATH_DNS, packet(IP["laptop"], IP["resolver"], 17, udp(IP["laptop"], IP["resolver"], 51000, 53, dns("www.example.com"))), "A record of www.example.com?", True)
    port = open_transport(q)["sport"]
    travel("dns", PATH_DNS, packet(IP["resolver"], q["src"], 17, udp(IP["resolver"], q["src"], 53, port, dns("www.example.com", IP["server"]))), IP["server"], False)

    # 4 to 6. Connect, ask, answer, close. x and y are the first sequence numbers.
    x, y = 1000, 5000
    get = b"GET / HTTP/1.1\r\nHost: www.example.com\r\nConnection: close\r\n\r\n"
    head = f"HTTP/1.1 200 OK\r\nContent-Type: text/html\r\nContent-Length: {objects_bytes}\r\nConnection: close\r\n\r\n".encode()
    reply = head + b"x" * objects_bytes

    def up(step, seq, ack, flags, says, data=b""):
        return travel(step, PATH_SERVER, packet(IP["laptop"], IP["server"], 6, tcp(IP["laptop"], IP["server"], 52000, 80, seq, ack, flags, data)), says, True)

    def down(step, seq, ack, flags, says, data=b""):
        return travel(step, PATH_SERVER, packet(IP["server"], peer["src"], 6, tcp(IP["server"], peer["src"], 80, peer_port, seq, ack, flags, data)), says, False)

    peer = up("connect", x, 0, "SYN", "SYN")
    peer_port = open_transport(peer)["sport"]
    down("connect", y, x + 1, "SYN+ACK", "SYN+ACK")
    up("connect", x + 1, y + 1, "ACK", "ACK")
    up("ask", x + 1, y + 1, "PSH+ACK", "GET /", get)
    seen, a = y + 1, x + 1 + len(get)
    got = b""
    while seen - y - 1 < len(reply):
        part = reply[seen - y - 1:][:MSS]
        last = seen - y - 1 + len(part) == len(reply)
        p = down("answer", seen, a, "PSH+ACK" if last else "ACK", "200 OK and the page" if seen == y + 1 else "the page goes on", part)
        got += open_transport(p)["body"]
        seen += len(part)
    assert got == reply
    up("answer", a, seen, "ACK", "ACK: everything has arrived")
    down("close", seen, a, "FIN+ACK", "FIN: no more data")
    up("close", a, seen + 1, "FIN+ACK", "FIN from this side too")
    down("close", seen + 1, a + 1, "ACK", "ACK")
    return out, nat
