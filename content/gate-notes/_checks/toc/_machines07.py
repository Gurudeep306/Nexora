"""The machines of chapter 7, named once. Lessons, figures and checks all read them from here."""
from _lib07 import PDA

S = "ab"

# a^n b^n, n >= 1, final state.
ANBN = PDA([("q0", "a", "Z", "q0", "XZ"), ("q0", "a", "X", "q0", "XX"), ("q0", "b", "X", "q1", ""),
            ("q1", "b", "X", "q1", ""), ("q1", "", "Z", "q2", "Z")], "q0", "Z", ("q2",))

# Even palindromes w w^R: push, guess the middle, match.
WWR = PDA([("p", c, "", "p", c) for c in S] + [("p", "", "", "m", "")] + [("m", c, c, "m", "") for c in S]
          + [("m", "", "Z", "f", "Z")], "p", "Z", ("f",))

# w c w^R: the letter c says where the middle is.
WCWR = PDA([("p", c, "", "p", c) for c in S] + [("p", "c", "", "m", "")] + [("m", c, c, "m", "") for c in S]
           + [("m", "", "Z", "f", "Z")], "p", "Z", ("f",))

# 0^n 1^m, n <= m <= 2n: each 0 pushes one or two. Empty stack.
RANGE = PDA([("r", "0", "", "r", "X"), ("r", "0", "", "r", "XX"), ("r", "", "", "s", ""), ("s", "1", "X", "s", ""),
             ("s", "", "Z", "s", "")], "r", "Z", (), "empty")

# Past questions ----------------------------------------------------------------------------------------------------

# it-2004-it-40: starts with an empty stack; final state and empty stack.
IT04_40 = PDA([("s", "a", "", "s", "a"), ("s", "b", "", "s", "a"), ("s", "a", "", "f", ""), ("f", "a", "a", "f", ""),
               ("f", "b", "a", "f", "")], "s", "", ("f",), "both")

# cse-2015-1-cs-51: push, one optional middle letter, then match complements.
Y15_51 = PDA([("q0", c, "", "q0", c) for c in "01"] + [("q0", c, "", "q1", "") for c in ("0", "1", "")]
             + [("q1", "0", "1", "q1", ""), ("q1", "1", "0", "q1", ""), ("q1", "", "Z", "q2", "")], "q0", "Z", ("q2",))

_98 = [("q0", "1", "Z", "q0", "XZ"), ("q0", "", "Z", "q0", ""), ("q0", "1", "X", "q0", "XX"), ("q1", "1", "X", "q1", ""),
       ("q1", "0", "Z", "q0", "Z")]
Y98_PRINTED = PDA([*_98, ("q0", "0", "Z", "q1", "X")], "q0", "Z", (), "empty")
Y98_INTENDED = PDA([*_98, ("q0", "0", "X", "q1", "X")], "q0", "Z", (), "empty")

IT06_33 = PDA([("s", "a", "Z", "s", "XXZ"), ("s", "", "Z", "f", ""), ("s", "a", "X", "s", "XXX"), ("s", "b", "X", "t", ""),
               ("t", "b", "X", "t", ""), ("t", "c", "X", "u", ""), ("u", "c", "X", "u", ""), ("u", "", "Z", "f", "")],
              "s", "Z", ("f",))

Y16_43 = PDA([("q0", "a", "Z", "q0", "XZ"), ("q0", "a", "X", "q0", "XX"), ("q0", "b", "X", "q1", ""), ("q1", "b", "X", "q1", ""),
              ("q1", "", "Z", "q2", "Z")], "q0", "Z", ("q0", "q2"))

Y23_30 = PDA([("s", "a", "Z", "s", "AZ"), ("s", "a", "A", "s", "AA"), ("s", "b", "A", "p", ""), ("p", "b", "A", "p", ""),
              ("s", "", "A", "q", ""), ("p", "", "A", "q", ""), ("q", "", "A", "q", ""), ("q", "", "Z", "q", "")],
             "s", "Z", (), "empty")

_96 = [("q1", "a", "Z", "q1", "aZ"), ("q1", "b", "Z", "q1", "bZ"), ("q2", "a", "a", "q2", ""), ("q2", "b", "b", "q2", ""),
       ("q2", "", "Z", "q2", "")]
_96_FILLED = [("q1", "a", "a", "q1", "aa"), ("q1", "a", "a", "q2", ""), ("q1", "b", "b", "q1", "bb"), ("q1", "b", "b", "q2", "")]
Y96_PRINTED = PDA(_96 + _96_FILLED, "q1", "Z", (), "empty")
Y96_FULL = PDA(_96 + _96_FILLED + [("q1", "a", "b", "q1", "ab"), ("q1", "b", "a", "q1", "ba")], "q1", "Z", (), "empty")

# cse-2000-b-8: an empty stack at the start, so the bottom is ''.
Y00_8A = PDA([("q0", c, "", "q0", c) for c in "01"] + [("q0", "2", "", "q1", "")] + [("q1", c, c, "q1", "") for c in "01"],
             "q0", "", (), "empty")
Y00_8B = PDA([("q0", "0", "", "q0", "1"), ("q0", "0", "", "q2", "1"), ("q2", "", "", "q0", "1"), ("q0", "1", "1", "q1", ""),
              ("q1", "1", "1", "q1", "")], "q0", "", (), "empty")

Y01_54 = PDA([("q0", "a", "Z", "q0", "XXZ"), ("q0", "a", "X", "q0", "XXX"), ("q0", "c", "X", "q1", "X"), ("q1", "b", "X", "q1", ""),
              ("q1", "", "Z", "qf", "Z")], "q0", "Z", ("qf",))

Y21_51 = PDA([("q0", "", "", "q1", "#"), ("q1", "a", "", "q1", "A"), ("q1", "", "", "q2", ""), ("q2", "b", "A", "q2", ""),
              ("q2", "", "A", "q3", "A")], "q0", "", ("q3",))
