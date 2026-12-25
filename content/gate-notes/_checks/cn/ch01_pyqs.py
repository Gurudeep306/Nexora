"""Chapter 1: every past-question key worked out again from the words of the question, option by option."""
import os
import re
import sys
from fractions import Fraction as F

sys.path.insert(0, os.path.dirname(__file__))
from _lib_delay import any_sizes, backlog, simulate, split
from _lib_layers import BITS, layer_of, layer_of_job, walk
from cnlib import key, matching, options, pick

MS, US, M = F(1, 1000), F(1, 10**6), 10**6


def pairs(text):
    """'P-1, Q-4' or '(a)-(I), (b)-(III)' -> {'P': '1', 'Q': '4'}"""
    return {a: b for a, b in re.findall(r"\(?(\w+)\)?-\(?(\w+)\)?", text)}


# Match layers with their jobs.
job = {"1": "frame check", "2": "bit timing", "3": "process to process delivery", "4": "routing"}
at = {layer_of_job(j): n for n, j in job.items()}
matching("cse-2004-cs-15", {"P": at["data link"], "Q": at["network"], "R": at["transport"]}, pairs)
# "Host to host" is what remains for transport, because routing takes the network layer.
matching("cse-2025-1-cs-6", {"a": "I", "b": "III", "c": "II"}, pairs)
assert layer_of_job("routing") == "network" and layer_of_job("framing") == "data link"
said = {"A": ("routing", "network"), "B": ("bit timing", "data link"), "C": ("process to process delivery", "transport"), "D": ("sharing a cable", "data link")}
pick("cse-2014-3-cs-23", {l: layer_of_job(j) != layer for l, (j, layer) in said.items()})
place = {"application": "1", "transport": "2", "data link": "3", "network": "4", "physical": "5"}
matching("cse-2007-cs-70", {k: place[layer_of(p)] for k, p in dict(P="SMTP", Q="BGP", R="TCP", S="PPP").items()}, pairs)

# Units, visits and fields.
unit = {"transport": ("Segment", "Datagram"), "network": ("Datagram",), "data link": ("Frame",), "application": ("Message",)}
pick("cse-2012-cs-10", {l: t in unit["application"] for l, t in options("cse-2012-cs-10").items()})
network, link = walk(["host", "router", "router", "host"])
pick("cse-2013-cs-14", {l: [int(x) for x in re.findall(r"\d+", t)] == [network, link] for l, t in options("cse-2013-cs-14").items()})
length = {48: "I", 8: "II", 32: "III", 16: "IV"}
matching("cse-2018-cs-13", {k: length[BITS[f]] for k, f in dict(P="port", Q="MAC", R="Next Header", S="TCP sequence number").items()}, pairs)

# Delay.
sent, wire = F(50_000 * 8, M) / MS, F(10**7, 2 * 10**8) / MS
assert (sent, wire) == (400, 50)
key("cse-2017-2-cs-35", "D")
key("cse-2022-cs-49", (F(8000, 100 * M) + F(2_100_000, 3 * 10**8)) / MS)

# Store and forward.
key("cse-2015-3-cs-36", simulate([5000] * 2, [10 * M] * 2, [20 * US] * 2, 35 * US)[-1] / US)
nearest = lambda qid, value: pick(qid, {l: float(re.findall(r"[\d.]+", t)[0]) == float(value) for l, t in options(qid).items()})
nearest("cse-2024-1-cs-26", simulate([8000] * 1000, [M] * 2, [0] * 2)[-1])
nearest("cse-2012-cs-44", simulate([1000] * 1000, [M] * 3, [F(10**5, 10**8)] * 3)[-1] / MS)
t1, t2, t3 = (simulate(split(1000, 1000 // n, 100), [M] * 3, [0] * 3)[-1] for n in (1, 10, 20))
assert t1 == t3 > t2
key("cse-2014-2-cs-26", "D")
nearest("cse-2005-cs-73", 3 + min((x for x in range(1, 25) if 24 % x == 0), key=lambda x: any_sizes(split(24, x, 3), 3, 1)))
nearest("cse-2026-2-cs-11", F(4 * M * 8, min(2 * M, M // 2, M)))

# Ways to switch, and sharing.
key("it-2004-it-22", "B")
key("cse-2005-cs-23", "B")
given = [6, 9, 3, 7, 2, 2, 2, 3, 4, 6, 1, 10, 7, 5, 8, 3, 6, 2, 9, 5]
nearest("it-2007-cs-62", F(sum(backlog(given, 5)), 20))
pick("it-2006-cs-67", {l: [int(x) for x in re.findall(r"\d+", t)] == [100 // 10, 100 * 3 // 10] for l, t in options("it-2006-cs-67").items()})
print("19 past-question keys worked out again")
