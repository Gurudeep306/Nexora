"""The real situations chapter 8 starts from (drawn with _scenes.py), and the numbers its explanations use.

    python3 content/gate-notes/_checks/toc/ch08_stories.py --write   # draw them again
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _scenes import scene, step  # noqa: E402


def unload(load, stops):
    pile = list(load)
    return all(pile.pop() == s for s in stops)


assert unload("21", "12") and not unload("12", "12")
scene("toc-08-story-van", "A van with one door",
      "What is loaded last stands at the door. The van stops at house 1 first, then at house 2.",
      actors=[("v", "truck", "Van"), ("h", "building", "Next stop: house 1")], cells=["", ""],
      steps=[
          step("Load parcel 2 first, then parcel 1. Parcel 1 stands at the door, on the right.", "First 2, then 1", mark={"v": "accent"}, put={0: "2", 1: "1"}, at={1: "accent"}),
          step("At house 1 you open the door and take what stands there. It is the right one.", "1 is at the door", mark={"h": "success"}, put={1: ""}, at={0: "accent"}),
          step("At house 2 only parcel 2 is left. The pairs were nested: loaded 2, 1 and unloaded 1, 2.", "Nested: easy", mark={"h": "success"}, names={"h": "Next stop: house 2"}, put={0: ""}),
          step("Now load 1 first, then 2. At house 1 you need parcel 1, but parcel 2 stands in front of it.", "2 blocks the way", mark={"h": "danger"}, names={"h": "Next stop: house 1"}, put={0: "1", 1: "2"}, at={0: "warning", 1: "danger"}),
          step("The pairs cross: loaded 1, 2 and unloaded 1, 2. A person puts parcel 2 on the street for a moment. A stack machine has no street, so what it takes off is gone.", "Crossing: not with one pile", mark={"v": "danger", "h": "danger"}, at={0: "danger", 1: "danger"}),
      ])

# five dolls, three patterns: two share one; swapping keeps both halves balanced
dolls = "ABCBC"
assert len(dolls) > 3 and len(set(dolls)) <= 3
grow = lambda i: "a" * (1 + i) + "b" * (1 + i)
assert [grow(0), grow(1), grow(2)] == ["ab", "aabb", "aaabbb"]
scene("toc-08-story-dolls", "More dolls than patterns",
      "The workshop has three patterns: flower, star and leaf. Five dolls stand inside each other. The row shows them from the outside to the inside.",
      actors=[("w", "factory", "3 patterns"), ("s", "box", "5 dolls")], cells=["leaf", "star", "flower", "star", "flower", "", ""],
      steps=[
          step("Three patterns, five dolls. So some pattern must come twice, whatever the workshop did.", "5 is more than 3", mark={"w": "warning", "s": "accent"}, at={i: "accent" for i in range(5)}),
          step("Here it is the star: a star doll stands inside a star doll.", "Star inside star", mark={"s": "accent"}, at={1: "warning", 3: "warning"}),
          step("Between them lies one round: star, flower. Each doll of it has an upper half and a lower half, and both belong together.", "One round", mark={"s": "accent"}, at={1: "accent", 2: "accent"}),
          step("Put this round in once more. The set gets longer, and it still follows the rules of the workshop. You could do it a hundred times.", "Repeat the round", mark={"s": "success"}, names={"s": "7 dolls"}, put={5: "star", 6: "flower"}, at={i: "success" for i in range(1, 5)}),
          step("In a grammar a doll is a variable. Its upper half writes something on the left, its lower half something on the right. So two pieces are repeated, always together.", "Left and right grow together", mark={"w": "success", "s": "success"}, at={1: "success", 2: "success"}),
          step("Two sides can keep pace: a, b. A third count has no side of its own. That is what breaks aⁿbⁿcⁿ.", "There is no third side", mark={"s": "danger"}),
      ])

N = range(6)
L1 = {(i, j, k) for i in N for j in N for k in N if i == j}
L2 = {(i, j, k) for i in N for j in N for k in N if j == k}
assert L1 & L2 == {(n, n, n) for n in N}
scene("toc-08-story-gate", "Two checkers, one pile",
      "Checker A wants as many a’s as b’s. Checker B wants as many b’s as c’s. Each needs a pile for that, and the table holds only one.",
      actors=[("a", "user", "Checker A"), ("t", "layers", "One pile"), ("b", "user", "Checker B")], cells=["aⁿ", "bⁿ", "cⁿ"],
      steps=[
          step("One yes is enough? Then guess at the start which checker to ask. Say, A.", "A or B: pick one", mark={"a": "accent", "t": "accent"}, at={0: "accent", 1: "accent"}),
          step("A uses the pile alone, for the a’s and b’s. B is not needed. So “one of the two” works with one pile.", "Union: fine", mark={"a": "success", "t": "success"}, at={0: "success", 1: "success"}),
          step("Now both must say yes. A stores the a’s and takes one off for each b.", "A and B: A begins", mark={"a": "accent", "t": "accent"}, at={0: "accent", 1: "accent"}),
          step("But B has to store the b’s at the very same moment. A takes off, B wants to put on. One pile cannot do both.", "Both need the pile", mark={"a": "danger", "t": "danger", "b": "danger"}, at={1: "danger"}),
          step("Together they ask for as many a’s as b’s as c’s. We know that no single stack can check this.", "Intersection: not safe", mark={"t": "danger"}, at={i: "danger" for i in range(3)}),
          step("If B only checks the order, first a’s, then b’s, then c’s, then B needs no pile. Now both can work side by side.", "Regular partner: fine", mark={"a": "success", "t": "success", "b": "success"}, names={"b": "B: order only"}),
      ])

# aabb: pump v=a, y=b;  a^p b^p c^p: no short window touches a and c, and i = 2 leaves the language
p = 4
s = "a" * p + "b" * p + "c" * p
for st in range(len(s)):
    for ln in range(1, p + 1):
        w = s[st:st + ln]
        if st + ln > len(s):
            continue
        assert not ("a" in w and "c" in w)
        for i in range(ln + 1):
            for j in range(i, ln + 1):
                v, x, y = w[:i], w[i:j], w[j:]
                if v + y:
                    t = s[:st] + v * 2 + x + y * 2 + s[st + ln:]
                    assert not (t.count("a") == t.count("b") == t.count("c"))
print("chapter 8: the stories and their numbers hold")
