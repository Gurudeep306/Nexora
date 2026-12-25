"""The real situations chapter 1 starts from (drawn with _scenes.py), and the numbers its explanations use.

    python3 content/gate-notes/_checks/toc/ch01_stories.py --write   # draw them again
"""
import itertools
import pathlib
import re
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _scenes import scene, step  # noqa: E402

# ── A PIN door: a language is the set of strings it says yes to ──
assert len(list(itertools.product("0123456789", repeat=4))) == 10_000
ok = lambda s: re.fullmatch(r"[6-9][0-9]{9}", s) is not None
assert ok("9876543210") and not ok("98765") and not ok("1876543210") and not ok("98765x3210")
scene("toc-01-story-field", "One box on a form, one question",
      "A sign-up page asks for a mobile number: ten digits, and the first one is 6, 7, 8 or 9. Every visitor types something. The page must say yes or no.",
      actors=[("u", "user", "Visitor"), ("f", "phone", "Sign-up form"), ("k", "shield", "Checker")], links=[("u", "f"), ("f", "k")],
      cells="9876543210",
      steps=[
          step("Someone types 9876543210. The checker looks only at the symbols and their order. Ten digits, and the first is 9.", "Yes", mark={"k": "success"}, at={i: "success" for i in range(10)}),
          step("The next visitor stops after five digits. Each digit is fine, yet the string as a whole is not a mobile number.", "No: too short", mark={"k": "danger"}, put={i: "" for i in range(5, 10)}, at={i: "danger" for i in range(5)}),
          step("Another one starts with 1. The length is right and the first symbol is wrong.", "No: wrong start", mark={"k": "danger"}, put=dict(enumerate("1876543210")), at={0: "danger"}),
          step("The checker needs no idea who the person is. It only has to know which strings are good. That collection of good strings is called a language.", "A language: the good strings", mark={"k": "accent"}, put=dict(enumerate("9876543210"))),
      ])

# ── Two claims that look right: one test is enough to break one ──
claims = ["ab", "aabb", "abab"]
in_star_of_join = [re.fullmatch(r"(ab)*", s) is not None for s in claims]
in_join_of_stars = [re.fullmatch(r"a*b*", s) is not None for s in claims]
assert in_star_of_join == [True, False, True] and in_join_of_stars == [True, True, False]
scene("toc-01-story-lights", "A shortcut that looks right",
      "A factory packs a (an apple juice) and b (a berry juice). Machine 1 repeats the pair ab. Machine 2 makes any number of a, then any number of b. A worker says: that is the same thing.",
      actors=[("m1", "factory", "(ab)*"), ("w", "user", "“The same!”"), ("m2", "factory", "a*b*")], cells=["a", "b", "", ""],
      steps=[
          step("Test the claim with a small box: ab. Machine 1 makes it with one pair. Machine 2 makes it with one a and one b.", "Both can. Nothing is decided", mark={"m1": "success", "m2": "success"}, at={0: "accent", 1: "accent"}),
          step("Now ask for abab. Machine 1 repeats its pair twice. Machine 2 has to go back to a after a b, and it never can.", "Only machine 1", mark={"m1": "success", "m2": "danger"}, put={2: "a", 3: "b"}, at={i: "accent" for i in range(4)}),
          step("And aabb? Machine 2 makes it easily. Machine 1 would need two a side by side, and its pair does not allow that.", "Only machine 2", mark={"m1": "danger", "m2": "success"}, put={1: "a", 2: "b"}, at={i: "accent" for i in range(4)}),
          step("One box on one side only is enough. The claim was wrong, and no long argument was needed. In this lesson you test every law this way.", "One example breaks a claim", mark={"w": "danger"}, at={i: "accent" for i in range(4)}),
      ])

# numbers in the text
assert sum(4 - k + 1 for k in range(1, 5)) == 10 and len({"exam"[i:j] for i in range(4) for j in range(i + 1, 5)}) == 10
no11 = lambda n: [s for s in map("".join, itertools.product("01", repeat=n)) if "11" not in s]
assert [len(no11(n)) for n in (1, 2, 3, 4)] == [2, 3, 5, 8] and no11(3) == ["000", "001", "010", "100", "101"]
assert [2 ** n for n in (3, 10)] == [8, 1024]
twins = lambda n: [s for s in itertools.product("RGB", repeat=n) if all(x != y for x, y in zip(s, s[1:]))]
assert len(twins(4)) == 24 and 3 ** 4 - 24 == 57
print("chapter 1: the stories and their numbers hold")
