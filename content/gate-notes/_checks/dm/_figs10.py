"""Chapter 10: the figure files, made from the numbers of the lessons.

    python3 content/gate-notes/_checks/dm/_figs10.py    # writes machines/dm-10-*.json
"""
from _figs09 import write


def figs():
    f = {}

    def fig(name, view, title, hint=None, rest="last", **data):
        f[f"dm-10-{name}"] = {"kind": "discrete", "view": f"recurrences/{view}", "title": title, **({"hint": hint} if hint else {}), **({"rest": rest} if rest else {}), "data": data}

    # Lesson 1: find the recurrence
    fig("endings", "endings", "Good strings, sorted by their ending", n=4, bad="11")
    fig("three-letters", "endings", "Three letters, no two a's together", n=3, bad="aa", abc="abc")
    fig("three-ones", "endings", "No three 1s in a row", n=4, bad="111")
    fig("holding", "holding", "Strings that hold 11", n=4, k=2)
    fig("matched", "matched", "Any forbidden pattern", tries=["101", "10", "011"])
    fig("tiles", "tiles", "Take the last tile away", tries=["4: 1 2", "5: 1 2", "6: 2 3"])
    fig("tiles-three", "tiles", "Tiles of 1 and 3", tries=["6: 1 3", "5: 1 3"])
    fig("tiles-all", "tiles", "Every size is allowed", tries=["4: 1 2 3 4", "3: 1 2 3"])
    fig("two-wide", "run", "A strip two wide", tries=["1, 2; 1, 1"], upto=6)
    fig("loops", "loops", "Read the rule from the loop", start=2)
    fig("calls", "calls", "The calls of a recursive function", "Each node is one call.", n=4, back=[1, 2])
    fig("hanoi", "hanoi", "Three pegs")
    fig("fibonacci-rows", "fibonacciRows", "The remainders come back", by=2)
    fig("fibonacci-five", "fibonacciRows", "Every fifth number", by=5)
    fig("least", "least", "The oldest one is the smallest", back=3)
    fig("reach", "reach", "How far does the proof reach?", "Red: not proved.", tries=["2", "1 2", "1 3"], bases=1)
    fig("rule-task", "gaps", "Your turn: no two a's together", rest=None, ask="Strings over {a, b, c} without aa. Sort them by the last letter and find the rule a(n) = p · a(n − 1) + q · a(n − 2).", clue="A string that ends in a has a b or a c before that a.",
        gaps=[{"label": "p", "answer": 2, "hint": "A string can end in b or in c, after any good string."}, {"label": "q", "answer": 2, "hint": "The endings are ba and ca, after any good string of length n − 2."}, {"label": "a(3)", "answer": 22, "hint": "a(1) = 3 and a(2) = 8. Put them into your rule."}],
        right="Right: a(n) = 2a(n − 1) + 2a(n − 2), so 2 · 8 + 2 · 3 = 22.", show={"view": "endings", "data": {"n": 3, "bad": "aa", "abc": "abc"}, "input": {"n": "3"}})
    # Lesson 2: solve the recurrence
    fig("unroll", "unroll", "Put the rule into itself", tries=["a + 2n; 1", "2a + 3; 1", "a + 5; 2"], n=4)
    fig("unroll-times", "unroll", "A factor in front", tries=["2a + 3; 1"], n=4)
    fig("steps-log", "steps", "Equal values stand together", of="log", k=4)
    fig("shift", "shift", "Subtract the value that stands still", tries=["3a - 4; 5", "2a + 5; 1"])
    fig("levels", "levels", "Count the calls of each size", c=2, k=4, add=3)
    fig("roots", "roots", "From the rule to the formula", tries=["7, -12; 2, 7", "4, -4; 1, 6", "1, 2; 2, 1", "1, 1; 0, 1"])
    fig("roots-double", "roots", "One root, twice", tries=["6, -9; 2, 9"])
    fig("from-roots", "fromRoots", "The way back", tries=["4, -1", "3, 3", "1, 2, 3"])
    fig("growth", "growth", "The growth factor settles", tries=["1, 6; 1, 1", "7, -10; 1, 2", "1, 1; 1, 3"])
    fig("digits", "digits", "One digit, one use of the rule", tries=["44", "31", "64", "100"])
    fig("digits-ones", "digits", "Counting the 1s", tries=["53", "96"], rule="ones")
    fig("josephus", "josephus", "Every second one leaves", n=9)
    fig("forced", "forced", "Free part and guess", tries=["2a + 3^n; 1", "3a + 4n; 2", "3a + 2; 1"])
    fig("forced-linear", "forced", "A line on the right side", tries=["3a + 4n; 2"])
    fig("forced-clash", "forced", "The guess that needs an extra n", tries=["2a + 2^n; 3", "a + 2n; 1"])
    fig("roots-task", "gaps", "Your turn: roots and weights", rest=None, ask="Solve a(n) = 7a(n − 1) − 10a(n − 2) with a(0) = 1 and a(1) = 8, as A·2ⁿ + B·sⁿ.", clue="The roots have sum 7 and product 10.",
        gaps=[{"label": "s", "answer": 5, "hint": "One root is 2, and the two add up to 7."}, {"label": "A", "answer": -1, "hint": "A + B = 1 and 2A + 5B = 8."}, {"label": "B", "answer": 2, "hint": "A + B = 1 and 2A + 5B = 8."}],
        right="Right: a(n) = 2 · 5ⁿ − 2ⁿ. Check: 2 · 25 − 4 = 46 = 7 · 8 − 10 · 1.", show={"view": "roots", "input": {"t": "7, -10; 1, 8"}})
    # Lesson 3: generating functions
    fig("pieces", "pieces", "Cut the sequence into known ones", tries=["5n + 2", "3^n - 1", "n^2 + 1"])
    fig("moves", "moves", "The row and the closed form change together", moves=[["shift", "spread"], ["add", "shift"], ["times", "spread"]])
    fig("moves-sign", "moves", "Signs and powers", moves=[["sign", "add"]])
    fig("moves-square", "moves", "Squares, by multiplying with n twice", moves=[["times", "times"]])
    fig("product", "product", "Equal powers stand on a diagonal", tries=["1 1 1 1, 1 1 1 1", "1 2 4 8, 1 1 1 1", "1 -1, 1 1 1 1"])
    fig("coefficient", "coefficient", "One power from each factor", tries=["2+ 1+ 0+ = 7", "0+ 0+ 0+ = 4", "3+ 3+ = 5"])
    fig("coefficient-stops", "coefficient", "Factors that stop", tries=["0-2 0-2 0-2 = 3", "1-3 1-3 = 4"])
    fig("coins", "convolve", "Steps of 1, 2 and 3", tries=["0+ 0,2,4 0,3 = 5", "0-1 0-2 0-3 = 4"])
    fig("over", "over", "A sum over a power", tries=["2 3; 2", "1 1; 3", "1 0 -1; 2"])
    fig("whole", "whole", "Everything cancels but the beginning", tries=["3a + 2; 1", "2a; 5", "a + 4; 3"])
    fig("whole-two", "whole", "Two shifts", tries=["5, -6; 1, 4", "1, 1; 0, 1"])
    fig("split", "split", "Two simple fractions", tries=["1 0; 2 3", "0 1; 1 4"])
    fig("series-task", "gaps", "Your turn: read a closed form", rest=None, ask="A(x) = (1 + 2x)/(1 − x)². Write its first three coefficients and the one of x¹⁰.", clue="1/(1 − x)² is 1, 2, 3, … Add twice the same row, moved one place on.",
        gaps=[{"label": "x⁰", "answer": 1, "hint": "Put x = 0 into A(x)."}, {"label": "x¹", "answer": 4, "hint": "2 from the row itself and 2 · 1 from the moved one."}, {"label": "x²", "answer": 7, "hint": "3 from the row itself and 2 · 2 from the moved one."}, {"label": "x¹⁰", "answer": 31, "hint": "11 from the row itself and 2 · 10 from the moved one."}],
        right="Right: 1, 4, 7, … The coefficient of xⁿ is 3n + 1.", show={"view": "over", "input": {"t": "1 2; 2"}})
    return f


if __name__ == "__main__":
    write(figs(), "dm-10-")
