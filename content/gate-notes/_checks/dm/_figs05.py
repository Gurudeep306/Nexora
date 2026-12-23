"""The figures of chapter 5, written to dm/machines/dm-05-*.json:  python3 content/gate-notes/_checks/dm/_figs05.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib03 import Figures

FIGS = Figures("05")
add = FIGS.add

# ── 5.1 One-one, onto, inverse ──────────────────────────────────────────────
add("land", "functions/land", "Where do the arrows land?", "a1 means: a goes to 1. After the bar stand all targets.",
    tries=["a1 b2 c2 | 1 2 3", "a2 b1 c3 | 1 2 3", "a1 b3 | 1 2 3", "a1 b2 c1 | 1 2", "a1 a2 b3 | 1 2 3"])
add("split", "functions/split", "Halve until it is odd", None, tries=["23", "7", "12"])
add("ex-double", "functions/land", "x → 2x on the natural numbers", "The beginning of an endless picture.", tries=["0-0 1-2 2-4 | 0 1 2 3 4"])
add("ex-mod", "functions/mod", "x → ax + b on remainders", "Change a and see when two arrows meet.", n=6, a=5, b=2)
add("ex-switch", "functions/swaps", "Even goes up, odd goes down", "0 and 1 change places, 2 and 3, and so on.", n=8, pairs=4)
add("try-build", "functions/build", "Build a function that is neither", **{"from": ["a", "b", "c"], "to": ["1", "2", "3"], "goal": "neither", "answer": "a>1,b>1,c>2", "clue": "Let two inputs share a target. Then count how many targets are left for the third."})
add("solve", "functions/solve", "Solve for the old pair", "The four numbers are a, b, c, d in (ax + by, cx + dy).", tries=["2 1 1 1", "1 2 2 4", "1 0 3 1", "3 1 1 -1"])
add("ex-turn", "functions/turn", "Turn the arrows round", None, tries=["a2 b3 c1", "a1 b1 c2 | 1 2", "a1 b2 | 1 2 3"])
add("ex-clock", "functions/mod", "x → 3x + 5 mod 7", None, n=7, a=3, b=5)
add("ex-back", "functions/solve", "Who was sent to (8, 3)?", None, tries=["3 2 1 1"])
add("pair-off", "functions/pairOff", "Pair them off", "What is left over decides.", m=4, n=4)
add("ex-left", "functions/pairOff", "Five to three", None, m=5, n=3)
add("ex-sizes", "functions/sizes", "Pairs against subsets", None, left="square", right="power", leftName="A × A", rightName="P(A)", to=6,
    end="From n = 5 on, 2^n grows faster than n² for good. So these are the only two.")
add("ex-evens", "functions/turn", "ℕ and the even numbers", "The beginning of an endless picture.", tries=["0-0 1-2 2-4 3-6"])
add("tied", "functions/tied", "Which numbers must agree?", "A letter names the group.", ks=["3", "7", "9"])
add("swaps", "functions/swaps", "f(f(x)) = x: swap or stay", "= marks an element that stays.", n=7, pairs=2)
add("ex-three", "functions/tied", "The rule with 3", None, ks=["3"])
add("ex-fifteen", "functions/swaps", "Five elements, two swaps", None, n=5, pairs=2)

# ── 5.2 Composition and images ──────────────────────────────────────────────
add("two", "functions/two", "Two arrows in a row", "f goes first. a1 b2 | 1x 2y 3y: f before the bar, g after it.",
    tries=["a1 b2 | 1x 2y 3y", "a1 b2 c2 | 1x 2y 3z", "a1 b1 | 1x 2y", "a1 b2 | 1x 2x 3y"])
add("ex-both", "functions/two", "Two one-one functions", None, tries=["a2 b3 | 1x 2y 3z | x y z w"])
add("ex-round", "functions/two", "There and back again", None, tries=["a1 b2 | 1a 2b 3a", "1a 2b 3a | a1 b2 | 1 2 3"])
add("ex-equal", "functions/two", "All three sets of the same size", None, tries=["a2 b1 c3 | 1x 2y 3z"])
add("try-two", "functions/buildTwo", "Choose the first function", **{"from": ["a", "b", "c"], "g": "1x 2y 3y", "goal": "onto", "answer": "a>1,b>2,c>2", "clue": "x is reached only through 1. For y, one of 2 and 3 is enough."})
add("images", "functions/images", "Send two sets, then compare", "E and F stand on the input side.", f="a1 b2 c2 d3 | 1 2 3 4", sets=["a b | c d", "a b | b c", "a | d"], way="image")
add("preimages", "functions/images", "The way back keeps everything", "E and F stand on the target side.", f="a1 b2 c2 d3 | 1 2 3 4", sets=["1 2 | 2 3", "2 | 3 4", "4 | 1 4"], way="preimage")
add("ex-grow", "functions/back", "There and back: E can grow", None, f="a1 b2 c2 d3 | 1 2 3 4", sets=["a b", "b c", "d"], way="image")
add("ex-shrink", "functions/back", "Back and there: D can shrink", None, f="a1 b2 c2 d3 | 1 2 3 4", sets=["3 4", "2", "4"], way="preimage")

# ── 5.3 Counting functions ──────────────────────────────────────────────────
add("tree", "functions/tree", "Input after input chooses", "Each end is one function, written as the row of its values.", "last", kinds=["all"], shapes=["2 3", "3 2", "2 2", "1 4"])
add("ex-bool", "functions/bool", "Boolean functions: rows, then choices", None, "last", k=2)
add("ex-uses", "functions/every", "Functions that take the value 1", "211 means f(1) = 2, f(2) = 1, f(3) = 1.", kinds=["uses"], shapes=["3 3", "2 3", "3 2"])
add("ex-partial", "functions/picks", "An input may stay without a value", "− means: no value.", "last",
    heading="Partial functions from {1, 2} to {a, b}",
    items=[{"name": "Input 1", "picks": ["a", "b", "−"], "why": "a, b or no value at all: one choice more than for a function."},
           {"name": "Input 2", "picks": ["a", "b", "−"], "why": "The same three choices, whatever input 1 did."}],
    end="“No value” is one more target. So there are (n + 1)^m partial functions.")
add("fold", "functions/fold", "Same values, one column", "In each column exactly one function rises.", "last", shapes=["3 4", "2 3", "2 4", "3 3"])
add("ex-shrink-tree", "functions/tree", "One choice fewer each time", None, "last", kinds=["one", "up"], shapes=["2 4", "3 3", "2 3"])
add("ex-level", "functions/every", "Rising, or never falling", None, kinds=["level", "up"], shapes=["2 3", "2 4", "3 3"])
add("onto", "functions/every", "Take away those that miss a target", "The filled ones hit every target.", kinds=["onto"], shapes=["3 2", "4 2", "2 2", "3 3"])
add("ex-perm", "functions/every", "Three onto three", None, kinds=["onto", "one"], shapes=["3 3", "2 2"])
add("ex-miss", "functions/miss", "Onto three targets", None, m=4, n=3)
add("ex-jobs", "functions/miss", "Five jobs, four machines", None, m=5, n=4)
add("inside", "functions/inside", "Work out the size from the inside", "A number is a set of that size. × pairs, → functions, P subsets.",
    tries=["(2 x 2 -> 2) -> 2", "P(2 x 3)", "2 -> P(3)", "P(4) -> 4"])
add("ex-subsets", "functions/inside", "Yes or no for every subset", None, tries=["P(3) -> 2"])
add("ex-curry", "functions/inside", "Two inputs, or a function that gives a function", None, tries=["3 -> (2 -> 2)", "(3 x 2) -> 2"])
add("ex-tower", "functions/inside", "Subsets of subsets", None, tries=["P(P(3))", "P(P(2 x 2))"])
add("try-count", "functions/choose", "Five counts in a row",
    ask="A has 3 elements and B has 2. Write the five numbers.", clue="Target size to the power of input size. Then ask what the condition takes away.",
    gaps=[{"label": "All functions A → B", "answer": "8", "why": "Three inputs with 2 choices each."},
          {"label": "Onto functions A → B", "answer": "6", "why": "Take away the two constant functions."},
          {"label": "One-one functions A → B", "answer": "0", "why": "Three inputs, two targets: two inputs must meet."},
          {"label": "All functions B → A", "answer": "9", "why": "Now B is the input set: two inputs with 3 choices each."},
          {"label": "One-one functions B → A", "answer": "6", "why": "The second input has one target fewer: 3 · 2."}],
    right="Right: 8, 6, 0, 9, 6. The input set always gives the number of factors.")

if __name__ == "__main__":
    FIGS.write()
