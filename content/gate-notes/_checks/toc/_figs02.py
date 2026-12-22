"""The figures of chapter 2's folded examples, written to toc/machines/toc-02-ex-*.json. Never edit those by hand.

    python3 content/gate-notes/_checks/toc/_figs02.py

A written machine gives each state a place and what it remembers, each row its arrows in the alphabet's order, and each
build step what appears in it. Nothing is saved unless the build draws every state, arrow and double ring exactly once.
What the machines accept is proved in _examples02.py.
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from toclib import ROOT

OUT = os.path.join(ROOT, "content/gate-notes/toc/machines")
FILES = {}


def save(name, spec):
    FILES[f"toc-02-ex-{name}"] = spec


def family(name, title, hint, tries, tabs="build run", length=None, **fam):
    if "alphabet" in fam:
        fam["alphabet"] = list(fam["alphabet"])
    save(name, {"title": title, "hint": hint, "tabs": tabs.split(), **({"length": length} if length else {}), "tries": tries.split(","), "family": fam})


def machine(alphabet, start, accept, states, rows):
    """states: id -> (column, row, what it remembers, label if it is not the id). The state x is dead."""
    drawn = []
    for q, (x, y, means, *label) in states.items():
        drawn.append({"id": q, **({"label": label[0]} if label else {"label": "✕"} if q == "x" else {}), "at": [x, y], "means": means, **({"dead": True} if q == "x" else {})})
    return {"alphabet": list(alphabet), "start": start, "accept": accept.split(), "states": drawn, "delta": {q: dict(zip(alphabet, r.split(), strict=True)) for q, r in rows.items()}}


def written(name, title, hint, tries, alphabet, start, accept, states, rows, steps=None):
    """steps: (title, text, states that appear, arrows as "q:ab r:a", states that become accepting)."""
    m = machine(alphabet, start, accept, states, rows)
    spec = {"title": title, "hint": hint, "tabs": ["build", "run"] if steps else ["run"], "tries": tries.split(","), "machine": m}
    if steps:
        spec["steps"], seen, arcs, rings = [], [], [], []
        for t, text, new, moves, *ring in steps:
            here = [[q, c] for part in moves.split() for q, cs in [part.rsplit(":", 1)] for c in cs]
            seen += new.split()
            assert all(q in seen and m["delta"][q][c] in seen for q, c in here), (name, t, "an arrow before its states")
            arcs += here
            rings += ring[0].split() if ring else []
            spec["steps"].append({"title": t, "text": text, **({"states": new.split()} if new else {}), **({"arcs": here} if here else {}), **({"accept": ring[0].split()} if ring else {})})
        assert sorted(seen) == sorted(states), (name, "states")
        assert sorted(arcs) == sorted([q, c] for q in rows for c in alphabet), (name, "arrows")
        assert sorted(rings) == sorted(accept.split()), (name, "double rings")
    save(name, spec)


def compare(name, title, hint, tries, left, right):
    save(name, {"title": title, "hint": hint, "tabs": ["run"], "tries": tries.split(","), "compare": {"left": left, "right": right}})


ZO, AB = "01", "ab"

# ── Read and run a DFA ──────────────────────────────────────────────────────
written("only-empty", "Accepting, but only once", "The double ring is left on the first symbol and never entered again.", ",0,10", ZO, "S", "S",
        {"S": (0, 0, "nothing has been read"), "x": (1.5, 0, "at least one symbol has been read")}, {"S": "x x", "x": "x x"})
family("from-two", "The same arrows, another start", "After 10 the machine is in state 2. Watch what 101 does from there.", "10101,101", tabs="run", kind="divisible", n=3)
written("big-arrow", "One block, one big arrow", "Watch only where the machine is after each ab.", "ababab,abab,ab", AB, "q0", "q2",
        {"q0": (0, 1.3, "start"), "q1": (0.9, 0, "between"), "q2": (1.8, 1.3, "accepting")}, {"q0": "q1 q0", "q1": "q2 q2", "q2": "q0 q1"})
written("not-side", "Two states accept, one does not", "Ask what the strings in the dashed state have in common.", "baa,abb,b", AB, "S", "S A",
        {"S": (0, 0, "nothing has been read"), "A": (1.5, 0, "the first symbol was a"), "x": (0.75, 1.2, "the first symbol was b")}, {"S": "A x", "A": "A A", "x": "x x"})
written("reset", "A memory that starts again", "Every b sends the finger back to the start.", "aabaaa,aaba,baa", AB, "E", "O",
        {"E": (0, 0, "the string ends in an even number of a’s, perhaps none", "even"), "O": (1.6, 0, "it ends in an odd number of a’s", "odd")}, {"E": "O E", "O": "E E"})
written("unreachable", "A double ring nobody reaches", "Look for an arrow that enters C from another state.", "0110,111", ZO, "A", "C",
        {"A": (0, 0, "the string is empty or ends in 0"), "B": (1.4, 0, "it ends in 1"), "C": (2.8, 0, "no string ends here")}, {"A": "A B", "B": "A B", "C": "B C"})
written("twins", "Two states, one memory", "Compare where q1 and q2 go.", "0,1,01", ZO, "q0", "q1 q2",
        {"q0": (0, 0.7, "nothing has been read"), "q1": (1.3, 0, "one symbol: 0"), "q2": (1.3, 1.4, "one symbol: 1"), "q3": (2.6, 0.7, "two or more symbols")},
        {"q0": "q1 q2", "q1": "q3 q3", "q2": "q3 q3", "q3": "q3 q3"})
family("count-ends", "Count the strings that end with 01", "Blue number: how many strings of this length end in the state.", "110101", tabs="count run", length=6, kind="ends", w="01", alphabet=ZO)
family("count-half", "Half of all strings", "From length 1 on, the two numbers are always equal.", "10110", tabs="count run", length=6, kind="count", of="1", op="mod", n=2, r=0, alphabet=ZO)
family("count-upto", "Every length up to 4", "Add the accepted total of each length, starting with length 0.", "0101", tabs="count run", length=4, kind="avoids", w="00", alphabet=ZO)
family("count-three", "Three letters, no aa", "An arrow labelled b, c carries each string twice.", "abca,caab", tabs="count run", length=3, kind="avoids", w="aa", alphabet="abc")
written("one-state", "One state, every string", "With the double ring it accepts everything. Without it, nothing.", "0110,", ZO, "A", "A", {"A": (0, 0, "any string at all")}, {"A": "A A"})
written("forced", "One string forces two arrows", "Forced arrows count 1. Each free arrow counts 3.", "01,0110,1", ZO, "A", "C",
        {"A": (0, 0, "start"), "B": (1.4, 0, "after 0"), "C": (2.8, 0, "after 01")}, {"A": "B A", "B": "A C", "C": "C B"},
        [("The states are given", "Start A, and only C accepts. Nothing to choose yet, so the count is 1.", "A B C", "", "C"),
         ("0 is already drawn", "The question gives A to B on 0. No choice: the count stays 1.", "", "A:0"),
         ("01 must be accepted", "After 0 the machine is in B. The 1 has to end in C, the only double ring. No choice again.", "", "B:1"),
         ("Four arrows are free", "The string 01 never uses them, so each may go to A, B or C. Here is one way. Count: 3 · 3 · 3 · 3 = 81.", "", "A:1 B:0 C:01")])
fam = lambda name, **f: {"name": name, "family": {**f, "alphabet": list(f["alphabet"])}}
compare("opposites", "Same arrows, opposite rings", "Both fingers always stand on the same place. Only the rings differ.", "0110,0101",
        fam("Never contains 11", kind="avoids", w="11", alphabet=ZO), fam("Contains 11", kind="contains", w="11", alphabet=ZO))
compare("neither", "Even a’s against even length", "You need two witnesses, one for each direction.", "b,ab,abab",
        fam("Even number of a’s", kind="count", of="a", op="mod", n=2, r=0, alphabet=AB), fam("Even length", kind="count", op="mod", n=2, r=0, alphabet=AB))
compare("same-language", "Four states against two", "Press Find a difference: there is none, after only four pairs.", "aba,abab",
        {"name": "A ring of four", "machine": machine(AB, "0", "0 2", {"0": (0, 0, "length 0, 4, 8, …"), "1": (1.4, 0, "length 1, 5, 9, …"), "2": (1.4, 1.4, "length 2, 6, 10, …"), "3": (0, 1.4, "length 3, 7, 11, …")},
                                                      {"0": "1 1", "1": "2 2", "2": "3 3", "3": "0 0"})},
        fam("A ring of two", kind="count", op="mod", n=2, r=0, alphabet=AB))

# ── Design a minimal DFA ────────────────────────────────────────────────────
family("starts-a", "Starts with a", "Three states for one symbol of pattern.", "ab,ba", kind="starts", w="a", alphabet=AB)
written("starts-two", "Starts with ab or ba", "Two paths leave the start and meet again.", "abb,bab,aab", AB, "ε", "ok",
        {"ε": (0, 0.8, "nothing read"), "a": (1.3, 0, "read a, b must come"), "b": (1.3, 1.6, "read b, a must come"), "ok": (2.8, 0, "a good start, final", "✓"), "x": (2.8, 1.6, "a bad start, final")},
        {"ε": "a b", "a": "x ok", "b": "ok x", "ok": "ok ok", "x": "x x"},
        [("Two first symbols are fine", "Neither a nor b decides anything yet, but they need different second symbols.", "ε a b", "ε:ab"),
         ("The right second symbol", "a then b, or b then a: a good start. From here on both are the same, so they share one state.", "ok", "a:b b:a ok:ab", "ok"),
         ("The wrong one", "aa and bb can never be repaired. They share one dead state. Total: 5.", "x", "a:a b:b x:ab")])
written("starts-ends", "Starts with ab, ends with ba", "After the front, a state’s name is the useful end.", "aba,abba,abab", AB, "ε", "ba",
        {"ε": (0, 0, "nothing read"), "a": (1.2, 0, "read a"), "b": (2.4, 0, "starts with ab and ends in b", "…b"), "ba": (3.8, 0, "starts with ab and ends in ba", "…ba"), "aa": (3.1, 1.3, "starts with ab and ends in aa", "…aa"), "x": (0.6, 1.3, "did not start with ab")},
        {"ε": "a x", "a": "x b", "b": "ba b", "ba": "aa b", "aa": "aa b", "x": "x x"},
        [("The front", "Read ab. Any other start is final, so it goes to the dead state.", "ε a b x", "ε:ab a:ab x:ab"),
         ("The b already helps", "The b that ends the front is also the first symbol of ba. So one a is enough: aba is accepted.", "ba", "b:ab", "ba"),
         ("One a too many", "After ba, another a leaves an end aa, which is no use until a new b comes. Total: 6 states.", "aa", "ba:ab aa:ab")])
family("ends-aa", "Ends with aa", "The full match keeps its double ring as long as a’s come.", "aaa,aab,baa", kind="ends", w="aa", alphabet=AB)
written("ends-mixed", "Ends with 1 or with 00", "A state’s name is the longest end that still helps.", "100,10,01", ZO, "ε", "1 00",
        {"ε": (0, 0.8, "nothing read"), "0": (1.4, 0, "ends in a single 0"), "1": (1.4, 1.6, "ends in 1"), "00": (2.8, 0.8, "ends in 00")},
        {"ε": "0 1", "0": "00 1", "1": "0 1", "00": "00 1"},
        [("Write every start of 1 and 00", "ε, 1, 0 and 00. Four names, four states.", "ε 0 1 00", ""),
         ("Every 1 is a full match", "Whatever came before, the string now ends with 1.", "", "ε:1 0:1 1:1 00:1", "1"),
         ("0 needs a partner", "One 0 is only half of 00. A second one completes it, and 000 still ends with 00.", "", "ε:0 0:0 1:0 00:0", "00")])
written("ends-exact", "Exactly two 0s at the end", "The number is how many 0s the string ends in.", "100,1000,00", ZO, "0", "2",
        {"0": (0, 0, "ends in no 0"), "1": (1.3, 0, "ends in exactly one 0"), "2": (2.6, 0, "ends in exactly two 0s"), "3": (3.9, 0, "ends in three or more 0s", "3+")},
        {"0": "1 0", "1": "2 0", "2": "3 0", "3": "3 0"},
        [("Count the 0s at the end", "0, 1, 2, and then “too many”. More than three behaves like three.", "0 1 2 3", "0:0 1:0 2:0 3:0"),
         ("A 1 starts again", "After a 1 the string ends in no 0 at all, so even “too many” is repaired. There is no dead state.", "", "0:1 1:1 2:1 3:1"),
         ("Accept only 2", "“Ends with 00” would also accept 3+, and then 2 and 3+ would be one state. Here they are two: 4 states.", "", "", "2")])
family("differ", "First and last symbol differ", "A state’s name is “first … latest”.", "ab,aba,b", kind="first-last", same=False, alphabet=AB)
written("first-or-last", "Starts with a or ends with a", "A first a has already won.", "abb,bba,bab", AB, "ε", "ok ba",
        {"ε": (0, 0.7, "nothing read"), "ok": (1.5, 0, "starts with a, final", "a…"), "bb": (1.5, 1.4, "starts with b and ends in b", "b…b"), "ba": (3, 1.4, "starts with b and ends in a", "b…a")},
        {"ε": "ok bb", "ok": "ok ok", "bb": "ba bb", "ba": "ba bb"},
        [("A first a wins at once", "The “or” is already true, so nothing after it matters.", "ε ok", "ε:a ok:ab", "ok"),
         ("A first b needs the end", "Now the string must end with a. Follow only the latest symbol.", "bb ba", "ε:b bb:ab ba:ab"),
         ("Accept b…a too", "No dead state: a later a always repairs the string. Total: 4.", "", "", "ba")])
written("comes-back", "The first symbol comes back", "Each branch waits for one symbol.", "abba,abb,bab", AB, "ε", "ok",
        {"ε": (0, 0.8, "nothing read"), "a": (1.4, 0, "first was a, waiting for another a", "wait a"), "b": (1.4, 1.6, "first was b, waiting for another b", "wait b"), "ok": (2.8, 0.8, "it came back, final", "✓")},
        {"ε": "a b", "a": "ok a", "b": "b ok", "ok": "ok ok"},
        [("Remember the first symbol", "One branch for a and one for b, because they wait for different things.", "ε a b", "ε:ab"),
         ("Wait", "The other symbol changes nothing.", "", "a:b b:a"),
         ("It came back", "Once it has, the first symbol may be forgotten. The branches meet in one state. Total: 4, not 5.", "ok", "a:a b:b ok:ab", "ok")])
family("contains-10", "Contains 10", "The states ε and 1 hold every string without 10.", "0011,0110", kind="contains", w="10", alphabet=ZO)
written("both-found", "Contains an a and a b", "A state’s name is the set found so far.", "aab,bbb,ba", AB, "none", "both",
        {"none": (0, 0.8, "found nothing", "∅"), "a": (1.4, 0, "found a only", "{a}"), "b": (1.4, 1.6, "found b only", "{b}"), "both": (2.8, 0.8, "found both, final", "{a,b}")},
        {"none": "a b", "a": "a both", "b": "both b", "both": "both both"},
        [("The first find", "Either symbol can come first, so there are two branches.", "none a b", "none:ab"),
         ("The same symbol again", "It is found already. Nothing changes.", "", "a:a b:b"),
         ("The missing one", "Both orders end in the same set. With n things to find there are 2ⁿ sets: here 4 states.", "both", "a:b b:a both:ab", "both")])
written("two-patterns", "Contains 00 or 11", "Only the latest symbol is remembered until two are equal.", "0100,0101,11", ZO, "ε", "ok",
        {"ε": (0, 0.8, "nothing read"), "0": (1.4, 0, "ends in 0, no pair yet"), "1": (1.4, 1.6, "ends in 1, no pair yet"), "ok": (2.8, 0.8, "a pair was found, final", "✓")},
        {"ε": "0 1", "0": "ok 1", "1": "0 ok", "ok": "ok ok"},
        [("The latest symbol", "A pair can start at any place, so remember only the last symbol.", "ε 0 1", "ε:01"),
         ("No pair: switch", "01 or 10 breaks one search and starts the other.", "", "0:1 1:0"),
         ("A pair is final", "Both patterns lead to the same loop. Total: 4, though 3 + 3 came from the two patterns alone.", "ok", "0:0 1:1 ok:01", "ok")])
written("wanted-forbidden", "Contains aa, never bb", "A tick means that aa was found.", "baab,abab,aabb", AB, "ε", "Fa Fb",
        {"ε": (0, 0, "nothing read"), "a": (1.3, 0, "ends in one a, no aa yet"), "b": (2.6, 0, "ends in b, no aa yet"), "Fa": (1.3, 1.5, "aa found, ends in a", "✓a"), "Fb": (2.6, 1.5, "aa found, ends in b", "✓b"), "x": (3.9, 0.75, "bb was read")},
        {"ε": "a b", "a": "Fa b", "b": "a x", "Fa": "Fa Fb", "Fb": "Fa x", "x": "x x"},
        [("Before aa", "Only the latest symbol matters. It can be the first half of aa or of bb.", "ε a b", "ε:ab a:b b:a"),
         ("aa is found", "It stays found, but the latest symbol still matters, because bb is still forbidden.", "Fa Fb", "a:a Fa:ab Fb:a", "Fa Fb"),
         ("bb is final", "From both rows bb leads to one shared dead state. Total: 6.", "x", "b:b Fb:b x:ab")])
family("avoids-aab", "Never contains aab", "Look at the state aa when another a comes.", "aaaa,aaab,abab", kind="avoids", w="aab", alphabet=AB)
written("even-blocks", "Every block of a’s is even", "A block is judged when it ends.", "aabaa,aba,aaa", AB, "E", "E",
        {"E": (0, 0, "every block so far is even", "even"), "O": (1.5, 0, "the open block is odd", "odd"), "x": (3, 0, "an odd block was closed")}, {"E": "O E", "O": "E x", "x": "x x"},
        [("Inside a block", "Only odd or even matters. No a’s yet counts as even.", "E O", "E:a O:a"),
         ("b closes the block", "After an even block, all is well. After an odd one, nothing can repair it.", "x", "E:b O:b x:ab"),
         ("The end closes it too", "So odd must reject: a string may not stop there. Total: 3 states, one accepting.", "", "", "E")])
written("gap", "At least two 0s between 1s", "The state counts the 0s since the last 1.", "1001,101,0010", ZO, "free", "free one zero",
        {"free": (0, 0, "no 1 yet, or two 0s since the last 1"), "one": (1.5, 0, "just read a 1", "1"), "zero": (3, 0, "one 0 since the last 1", "10"), "x": (2.25, 1.3, "two 1s were too close")},
        {"free": "free one", "one": "zero x", "zero": "free x", "x": "x x"},
        [("Before any 1", "0s are always fine, and the first 1 is too.", "free one", "free:01"),
         ("Count the gap", "After a 1, two 0s are needed before the next one. Then the machine is free again.", "zero", "one:0 zero:0"),
         ("Too close", "11 and 101 are the two forbidden patterns. Both end in the dead state.", "x", "one:1 zero:1 x:01"),
         ("Accept all but dead", "The string may stop at any time. Total: 4 states, not one path per pattern.", "", "", "free one zero")])
PATH = "The place is counted before it is tested."
written("two-places", "1st symbol a, 3rd symbol b", PATH, "abb,aaba,aba", AB, "0", "ok",
        {"0": (0, 0, "nothing read"), "1": (1.3, 0, "one symbol, a"), "2": (2.6, 0, "two symbols, the first is a"), "ok": (3.9, 0, "both tests passed, final", "✓"), "x": (1.95, 1.3, "a test failed")},
        {"0": "1 x", "1": "2 2", "2": "x ok", "ok": "ok ok", "x": "x x"},
        [("First test", "The 1st symbol must be a. A b is final.", "0 1 x", "0:ab x:ab"),
         ("A free place", "The 2nd symbol may be anything, so both arrows go on together.", "2", "1:ab"),
         ("Second test", "The 3rd symbol must be b. A failure uses the same dead state. Total: 3 + 1 + 1 = 5.", "ok", "2:ab ok:ab", "ok")])
written("equal-places", "1st and 2nd symbol equal", "The first symbol is remembered for one step only.", "aab,abb,bb", AB, "ε", "ok",
        {"ε": (0, 0.8, "nothing read"), "a": (1.3, 0, "the first is a"), "b": (1.3, 1.6, "the first is b"), "ok": (2.8, 0, "equal, final", "✓"), "x": (2.8, 1.6, "different, final")},
        {"ε": "a b", "a": "ok x", "b": "x ok", "ok": "ok ok", "x": "x x"},
        [("Remember the first symbol", "The test needs it, so there is one state for a and one for b.", "ε a b", "ε:ab"),
         ("Equal", "aa or bb: accepted for ever. The first symbol may now be forgotten.", "ok", "a:a b:b ok:ab", "ok"),
         ("Different", "ab or ba: rejected for ever. Total: 5 states.", "x", "a:b b:a x:ab")])
written("if-there-is-one", "The 3rd symbol, if any, is a", "Only one state rejects.", "ab,aba,abb", AB, "0", "0 1 2 ok",
        {"0": (0, 0, "nothing read"), "1": (1.3, 0, "one symbol"), "2": (2.6, 0, "two symbols"), "ok": (3.9, 0, "the 3rd is a, final", "✓"), "x": (3.25, 1.3, "the 3rd is b, final")},
        {"0": "1 1", "1": "2 2", "2": "ok x", "ok": "ok ok", "x": "x x"},
        [("Count to the spot", "The first two symbols are free.", "0 1 2", "0:ab 1:ab"),
         ("Decide once", "The 3rd symbol settles it. The arrows are those of “the 3rd symbol is a”.", "ok x", "2:ab ok:ab x:ab"),
         ("Short strings are fine", "Strings of length 0, 1 and 2 have no 3rd symbol, so nothing is broken. They accept, and still count as 3 states.", "", "", "0 1 2 ok")])
family("at-most-2", "Length at most 2", "Everything short is accepted.", "ab,aba,", kind="count", op="at-most", n=2, alphabet=AB)
family("length-rem", "Length 1, 4, 7, …", "The ring is the one for “divisible by 3”.", "abab,abb,a", kind="count", op="mod", n=3, r=1, alphabet=AB)
written("one-or-three", "Length exactly 1 or 3", "A state’s name is the length so far.", "a,ab,aba", AB, "0", "1 3",
        {"0": (0, 0, "length 0"), "1": (1.2, 0, "length 1"), "2": (2.4, 0, "length 2"), "3": (3.6, 0, "length 3"), "x": (4.8, 0, "length 4 or more")},
        {"0": "1 1", "1": "2 2", "2": "3 3", "3": "x x", "x": "x x"},
        [("One path for both lengths", "Every string walks the same way, so the shorter length lies on the path of the longer one.", "0 1 2 3", "0:ab 1:ab 2:ab"),
         ("Too long", "After 3 nothing can be accepted.", "x", "3:ab x:ab"),
         ("Two double rings", "Accept at 1 and at 3. The count is the one for “exactly 3”: 3 + 2 = 5.", "", "", "1 3")])
family("even-or-even", "Even a’s or even b’s", "Only one of the four rejects.", "ab,aab,abb", kind="grid", m=2, n=2, when="either", alphabet=AB)
written("free-letter", "Even a’s and even b’s, c is free", "Name: a’s mod 2, b’s mod 2.", "acab,cabcab,cc", "abc", "00", "00",
        {"00": (0, 0, "even a’s, even b’s", "0,0"), "10": (1.7, 0, "odd a’s, even b’s", "1,0"), "01": (0, 1.7, "even a’s, odd b’s", "0,1"), "11": (1.7, 1.7, "odd a’s, odd b’s", "1,1")},
        {"00": "10 01 00", "10": "00 11 10", "01": "11 00 01", "11": "01 10 11"},
        [("The grid for a and b", "Two remainders mod 2 give 4 pairs.", "00 10 01 11", ""),
         ("a changes the first number, b the second", "Two of the same bring you back.", "", "00:ab 10:ab 01:ab 11:ab"),
         ("c moves nothing", "The question never asks about c, so it loops on every state.", "", "00:c 10:c 01:c 11:c"),
         ("Accept 0,0", "Both even. Still 4 states: a third letter does not add a third count.", "", "", "00")])
written("weights", "a counts 1, b counts 2, mod 4", "A state’s name is a’s + 2 · b’s, mod 4.", "aab,bb,ab", AB, "0", "0",
        {"0": (0, 0, "the value is 0 mod 4"), "1": (1.7, 0, "the value is 1 mod 4"), "2": (1.7, 1.7, "the value is 2 mod 4"), "3": (0, 1.7, "the value is 3 mod 4")},
        {"0": "1 2", "1": "2 3", "2": "3 0", "3": "0 1"},
        [("One value, not two counts", "The question asks about a’s + 2 · b’s only. Keep that number mod 4.", "0 1 2 3", ""),
         ("a goes one step", "It adds 1.", "", "0:a 1:a 2:a 3:a"),
         ("b goes two steps", "It adds 2, so it jumps across the ring.", "", "0:b 1:b 2:b 3:b"),
         ("Accept 0", "Four states. A grid of a’s mod 4 and b’s mod 2 would have had 8.", "", "", "0")])
family("at-most-one-a", "At most one a", "b never moves the finger.", "bbab,aba,bb", kind="count", of="a", op="at-most", n=1, alphabet=AB)
written("two-or-three", "Two or three a’s", "A state’s name is the number of a’s.", "abab,aaaa,aba", AB, "0", "2 3",
        {"0": (0, 0, "no a"), "1": (1.2, 0, "one a"), "2": (2.4, 0, "two a’s"), "3": (3.6, 0, "three a’s"), "x": (4.8, 0, "four or more a’s")},
        {"0": "1 0", "1": "2 1", "2": "3 2", "3": "x 3", "x": "x x"},
        [("Walk to the upper limit", "Count a’s from 0 to 3. The lower limit lies on the way.", "0 1 2 3", "0:a 1:a 2:a"),
         ("b changes nothing", "Only a’s are counted.", "", "0:b 1:b 2:b 3:b"),
         ("Past the limit", "A fourth a is final.", "x", "3:a x:ab"),
         ("Accept from 2 to 3", "The upper limit sets the size: 3 + 2 = 5. The lower limit only decides which states accept.", "", "", "2 3")])
written("one-each", "Exactly one a and one b", "Name: a’s, b’s.", "ab,ba,aba", AB, "00", "11",
        {"00": (0, 0.8, "nothing read", "0,0"), "10": (1.4, 0, "one a", "1,0"), "01": (1.4, 1.6, "one b", "0,1"), "11": (2.8, 0.8, "one of each", "1,1"), "x": (4.2, 0.8, "one symbol too many")},
        {"00": "10 01", "10": "x 11", "01": "11 x", "11": "x x", "x": "x x"},
        [("The live pairs", "Each count may be 0 or 1: 2 · 2 = 4 pairs.", "00 10 01 11", "00:ab 10:b 01:a"),
         ("Any repeat is final", "A second a or a second b breaks a limit for good.", "x", "10:a 01:b 11:ab x:ab"),
         ("Accept 1,1", "Only ab and ba. A finite language: every loop is on the dead state. Total: 5.", "", "", "11")])
G = {f"{i}{j}": (i * 1.7, j * 1.5, f"{['no a', 'one a', 'two or more a’s'][i]}, {['no b', 'one b', 'two or more b’s'][j]}", f"{'0 1 2+'.split()[i]},{'0 1 2+'.split()[j]}") for i in range(3) for j in range(3)}
written("limits-or", "At most one a or at most one b", "Name: a’s, b’s. 2+ means two or more.", "aab,aabb,abbb", AB, "00", " ".join(q for q in G if q != "22"),
        G, {f"{i}{j}": f"{min(2, i + 1)}{j} {i}{min(2, j + 1)}" for i in range(3) for j in range(3)},
        [("Keep both counts", "Each count is 0, 1 or 2+. A broken limit is not fatal here, because the other one may still hold: 3 · 3 = 9 pairs.", " ".join(G), ""),
         ("a adds one to the first number", "It stops at 2+.", "", " ".join(f"{q}:a" for q in G)),
         ("b adds one to the second", "It stops at 2+.", "", " ".join(f"{q}:b" for q in G)),
         ("One corner rejects", "Only with two or more of both are both limits broken. That corner is the dead state, so nothing is added: 9.", "", "", " ".join(q for q in G if q != "22"))])
family("even-number", "Even binary numbers", "The state is the remainder mod 2, which is the last bit.", "110,101,", kind="divisible", n=2)
family("rem-2-of-4", "Remainder 2 mod 4", "The last two bits decide.", "110,100,10", kind="divisible", n=4, r=2)
written("no-leading-zero", "Multiples of 3 that start with 1", "The numbers are remainders mod 3.", "110,011,1001", ZO, "S", "0",
        {"S": (0, 0, "nothing read", "ε"), "1": (1.5, 0, "remainder 1"), "0": (3, 0, "remainder 0"), "2": (2.25, 1.4, "remainder 2"), "x": (0, 1.4, "a leading 0")},
        {"S": "x 1", "0": "0 1", "1": "2 0", "2": "1 2", "x": "x x"},
        [("The first bit must be 1", "A leading 0 is final. A leading 1 gives remainder 1.", "S x 1", "S:01 x:01"),
         ("Then the usual ring", "New remainder: 2 · r + bit, mod 3.", "0 2", "0:01 1:01 2:01"),
         ("Accept remainder 0", "The start may not be shared with it: ε is rejected and 0 may not come first. Total: 3 + 2 = 5.", "", "", "0")])
written("odd-length", "a(aa)*", "A string is just a length.", "aaa,aa", "a", "0", "1",
        {"0": (0, 0, "even length", "even"), "1": (1.6, 0, "odd length", "odd")}, {"0": "1", "1": "0"},
        [("The star is a ring", "(aa)* repeats every 2, so there are two states.", "0 1", "0:a 1:a"),
         ("The single a shifts it", "One a stands before the ring starts, so lengths 1, 3, 5, … are accepted. Still 2 states.", "", "", "1")])
R6 = [(0, 0), (1.4, 0), (2.8, 0), (2.8, 1.4), (1.4, 1.4), (0, 1.4)]
written("two-stars", "(aa)* + (aaa)*", "A state’s name is the length mod 6.", "aaaa,aaaaa,aaa", "a", "0", "0 2 3 4",
        {str(i): (*R6[i], f"length {i} mod 6") for i in range(6)}, {str(i): str((i + 1) % 6) for i in range(6)},
        [("Mark the lengths", "Multiples of 2: 0, 2, 4, 6. Multiples of 3: 0, 3, 6. Nothing else, because blocks may not be mixed.", "0 1 2 3 4 5", "0:a 1:a 2:a 3:a 4:a"),
         ("Bend back at 6", "6 is the first length where both start again.", "", "5:a"),
         ("Accept 0, 2, 3 and 4", "Yes no yes yes yes no has no shorter repeat, so 6 states. Compare (aa + aaa)*, which needs only 3.", "", "", "0 2 3 4")])
written("tail-ring", "1, 4, 6, 8, …", "A tail first, then a ring of two.", "aaaa,aaa,a", "a", "0", "1 4",
        {"0": (0, 0, "length 0"), "1": (1.2, 0, "length 1"), "2": (2.4, 0, "length 2"), "3": (3.6, 0, "length 3, 5, 7, …"), "4": (4.8, 0, "length 4, 6, 8, …")},
        {"0": "1", "1": "2", "2": "3", "3": "4", "4": "3"},
        [("Write the verdicts", "Lengths 0 to 7: no yes no no yes no yes no. From 3 on it repeats: no yes, no yes.", "0 1 2 3 4", ""),
         ("Walk the tail", "One state per length, as long as the verdicts are still irregular.", "", "0:a 1:a 2:a 3:a"),
         ("Bend back to 3, not to 2", "After 4 comes “no, yes, no, yes”, which is what 3 sees. 2 sees “no, no”. Total: 5 states.", "", "4:a", "1 4")])
written("digit-sum", "Digit sum divisible by 3", "A state’s name is the sum mod 3.", "1202,12,21", "012", "0", "0",
        {"0": (0, 1.4, "the sum is 0 mod 3"), "1": (0.9, 0, "the sum is 1 mod 3"), "2": (1.8, 1.4, "the sum is 2 mod 3")}, {"0": "0 1 2", "1": "1 2 0", "2": "2 0 1"},
        [("Keep the sum mod 3", "Three values, three states.", "0 1 2", ""),
         ("0 stays", "It adds nothing.", "", "0:0 1:0 2:0"),
         ("1 goes one step, 2 goes two", "Two steps forward on a ring of three is one step back.", "", "0:12 1:12 2:12"),
         ("Accept 0", "Every digit can be undone by another, so nothing merges: 3 states.", "", "", "0")])
written("robot", "A robot on three cells", "L steps left, R steps right. The state is the cell.", "RR,RLRR,L", "LR", "1", "3",
        {"1": (0, 0, "on cell 1"), "2": (1.5, 0, "on cell 2"), "3": (3, 0, "on cell 3"), "x": (1.5, 1.3, "fell off the strip")}, {"1": "x 2", "2": "1 3", "3": "2 x", "x": "x x"},
        [("The state is the cell", "How the robot got there does not matter.", "1 2 3", "1:R 2:LR 3:L"),
         ("Off the strip", "L on cell 1 or R on cell 3: the robot falls and never returns.", "x", "1:L 3:R x:LR"),
         ("Accept cell 3", "Three cells and one dead state: 4.", "", "", "3")])
written("cups", "One ball, three cups", "s swaps cups 1 and 2, t swaps cups 2 and 3. The state is the cup with the ball.", "stts,sts,st", "st", "1", "1",
        {"1": (0, 0, "the ball is under cup 1"), "2": (1.5, 0, "the ball is under cup 2"), "3": (3, 0, "the ball is under cup 3")}, {"1": "2 1", "2": "1 3", "3": "3 2"},
        [("Follow the ball", "The question asks where the ball is, not where every cup is.", "1 2 3", ""),
         ("s swaps 1 and 2", "A ball under cup 3 does not move.", "", "1:s 2:s 3:s"),
         ("t swaps 2 and 3", "A ball under cup 1 does not move.", "", "1:t 2:t 3:t"),
         ("Accept cup 1", "Three states. Following the whole arrangement would give 3! = 6.", "", "", "1")])

if __name__ == "__main__":
    for name, spec in FILES.items():
        with open(os.path.join(OUT, f"{name}.json"), "w", encoding="utf-8") as f:
            f.write(json.dumps(spec, indent=1, ensure_ascii=False) + "\n")
    print(f"✓ {len(FILES)} figures written")
