"""Layers, switching and delay: a small simulator of store-and-forward networks, and the formulas it judges.

Times are exact fractions. `simulate` knows only what a router does (receive the whole packet, think, wait for the link,
send), so a formula that agrees with it on many random networks is not merely repeated.
"""
from fractions import Fraction as F
from math import comb


def simulate(sizes, rates, props, proc=0):
    """When each packet has fully arrived at the destination. All packets wait at the source at time 0.

    sizes: bits of each packet; rates: bits/s of each link; props: propagation delay of each link;
    proc: thinking time in each router (packets may be processed while others are sent).
    """
    ready = [F(0)] * len(sizes)
    for i, (rate, prop) in enumerate(zip(rates, props)):
        free = F(0)
        for j, bits in enumerate(sizes):
            start = max(ready[j], free)
            free = start + F(bits) / F(rate)
            ready[j] = free + F(prop) + (F(proc) if i < len(rates) - 1 else 0)
    return ready


def equal_links(n, hops, bits, rate, prop=0, proc=0):
    """(N + h - 1) L/R + h Tp + (h - 1) Tproc"""
    return (n + hops - 1) * F(bits) / F(rate) + hops * F(prop) + (hops - 1) * F(proc)


def any_links(n, bits, rates, props):
    """One packet over every link, then one more slowest transmission for each later packet."""
    return sum(F(bits) / F(r) for r in rates) + sum(map(F, props)) + (n - 1) * F(bits) / F(min(rates))


def any_sizes(sizes, hops, rate, prop=0):
    """All the bits once, and the largest packet once more for every extra link."""
    return F(sum(sizes)) / F(rate) + (hops - 1) * F(max(sizes)) / F(rate) + hops * F(prop)


def split(data, payload, header):
    """Packet sizes when `data` is cut into pieces of `payload`; the last may be shorter."""
    whole, rest = divmod(data, payload)
    return [payload + header] * whole + ([rest + header] if rest else [])


def circuit(bits, rate, hops, prop, setup):
    """A circuit stores nothing on the way: one transmission, every propagation."""
    return F(setup) + F(bits) / F(rate) + hops * F(prop)


def visits(routers):
    """How often one packet is handled by (network, data link) layers, by walking the path."""
    path = [("host", 1)] + [("router", 2)] * routers + [("host", 1)]
    return len(path), sum(links for _, links in path)


def backlog(arrivals, out):
    """Packets left waiting at the end of every time unit."""
    q, left = 0, []
    for a in arrivals:
        q = max(0, q + a - out)
        left.append(q)
    return left


def more_than(k, n, p):
    """The chance that more than k of n independent users send at once."""
    p = F(p)
    return sum(comb(n, i) * p**i * (1 - p) ** (n - i) for i in range(k + 1, n + 1))
