"""The claims of the journey lessons, checked on the bytes of every frame. `--table` prints the frames."""
import sys
from _libjourney import BROADCAST, IP, MSS, MTU, journey

rows, nat = journey()
if "--table" in sys.argv:
    for i, r in enumerate(rows, 1):
        net = f"{r['src']}:{r['sport']} > {r['dst']}:{r['dport']} ttl {r['ttl']} sum {r['sum']:04x}/{r['check']:04x} data {r['data']}" if "src" in r else ""
        print(f"{i:3} {r['step']:8}{r['from']:>9} > {r['to']:<9}{r['bytes']:5}B  {r['smac'][-5:]} > {r['dmac'][-5:]}  {net}  {r.get('flags', '')} {r['says']}")

# The order asked in 2014, 2016 and 2024: address, name, connection, page.
steps = list(dict.fromkeys(r["step"] for r in rows))
assert steps == ["dhcp", "arp", "dns", "connect", "ask", "answer", "close"]

# Broadcast frames: the four of DHCP and the ARP request. The ARP reply goes to one machine.
assert [r["says"].split()[0] for r in rows if r["dmac"] == BROADCAST] == ["DHCP"] * 4 + ["Who"]

# Group the frames of one packet: consecutive hops with the same step and message.
trips, last = [], None
for r in rows:
    if "src" in r and r["step"] != "dhcp":
        if trips and trips[-1][-1]["to"] == r["from"] and trips[-1][-1]["says"] == r["says"]:
            trips[-1].append(r)
        else:
            trips.append([r])
for t in trips:
    assert len(t) == (3 if t[0]["step"] == "dns" else 4)
    ups = t[0]["from"] == "laptop"
    for a, b in zip(t, t[1:]):
        assert b["ttl"] == a["ttl"] - 1 and b["sum"] != a["sum"]                       # every router
        assert {a["smac"], a["dmac"]}.isdisjoint({b["smac"], b["dmac"]})               # both MAC addresses, on every link
        crossed = b["from"] == "home"                                                  # NAT only in the home router
        changed = {k for k in ("src", "dst", "sport", "dport", "check") if a[k] != b[k]}
        assert changed == (({"src", "sport", "check"} if ups else {"dst", "dport", "check"}) if crossed else set())
        assert all(a.get(k) == b.get(k) for k in ("seq", "ack", "flags", "data", "length"))
    assert t[-1]["ttl"] == 64 - (len(t) - 1)                                            # three routers to the server
    private = [any(str(r[k]).startswith("192.168.") for k in ("src", "dst")) for r in t]
    assert private == ([True] + [False] * (len(t) - 1) if ups else [False] * (len(t) - 1) + [True])

# NAT table: one line for the DNS question, one for the TCP connection.
assert nat.out == {(IP["laptop"], 51000, 17): 40001, (IP["laptop"], 52000, 6): 40002}

# The page: ceil(size / MSS) segments, no frame above 1518 bytes, small frames filled up to 64.
data = [t[0]["data"] for t in trips if t[0]["step"] == "answer" and t[0]["from"] == "server"]
assert data[:-1] == [MSS] * (len(data) - 1) and sum(data) > 3000
assert max(r["bytes"] for r in rows) == MTU + 18 and min(r["bytes"] for r in rows) == 64
print(f"{len(rows)} frames, {len(trips)} packets sent across routers; page segments {data}")
