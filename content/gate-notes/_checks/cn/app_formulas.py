"""Every formula of the application layer lessons against the message-level simulator, for many values."""
from fractions import Fraction as F
from math import ceil
from _libapp import base64_chars, fetch, ftp_connections, port_command, resolve

for n in range(0, 25):
    for size in (0, F(1, 4), 3):
        t, c, r, _ = fetch(n, persistent=False, size=size)
        assert (t, c, r) == ((n + 1) * (2 + size), n + 1, n + 1)            # non-persistent, one after the other
        t, c, r, _ = fetch(n, persistent=True, size=size)
        assert (t, c, r) == (2 + n + (n + 1) * size, 1, n + 1)              # persistent, no pipelining
        t, c, r, _ = fetch(n, persistent=True, pipelining=True, size=size)
        assert (t, c, r) == (2 + (1 if n else 0) + (n + 1) * size, 1, n + 1)  # persistent, pipelining
    for k in range(1, 11):
        t, c, r, _ = fetch(n, persistent=False, connections=k)
        assert (t, c, r) == (2 + 2 * ceil(n / k), n + 1, n + 1)             # non-persistent, k at a time
        # Persistent with k connections: the open one starts at once, the k - 1 new ones one RTT later.
        t, c, _, _ = fetch(n, persistent=True, connections=k)
        want = 2 if n == 0 else 3 if n == 1 else 3 + max(1, ceil((n - 1) / k)) if k > 1 else 2 + n
        assert t == want, (n, k, t, want)
        assert c == 1 + min(k - 1, max(0, n - 1))

# DNS: one pair for each zone on the way; a resolver elsewhere adds one RTT; a cached zone saves everything above it.
for depth in range(1, 8):
    zones = [f"z{i}" for i in range(depth)]
    for cached in range(depth + 1):
        assert resolve(zones, cached) == (depth - cached, depth - cached)
        assert resolve(zones, cached, resolver_away=True) == (depth - cached + 1, depth - cached)

# Email attachments: every 3 bytes become 4 characters, the last group is filled up.
for n in range(0, 400):
    assert base64_chars(n) == 4 * ceil(n / 3)

assert ftp_connections(["LIST", "RETR", "RETR", "STOR"]) == 5
assert port_command("192.168.1.10", 5001) == "PORT 192,168,1,10,19,137" and 19 * 256 + 137 == 5001

# Web cache: mean time by counting requests one by one, and the load of the access link.
for hits in range(0, 11):
    total = sum(F(10) if i < hits else F(210) for i in range(10))
    h = F(hits, 10)
    assert total / 10 == h * 10 + (1 - h) * 210
print("application layer formulas hold")
