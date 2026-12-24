"""The real situations chapter 5 starts from (drawn with _scenes.py), and the numbers its explanations use.

    python3 content/gate-notes/_checks/toc/ch05_stories.py --write   # draw them again
"""
import itertools
import pathlib
import re
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _scenes import scene, step  # noqa: E402

scene("toc-05-story-guests", "The result looks simple. Were the parts?",
      "Two people write guest lists for one party. Everybody on at least one list may come in. You see only the result.",
      actors=[("a", "list", "List A"), ("p", "door", "Who may enter?"), ("b", "list", "List B")],
      steps=[
          step("First party. List A: all students. List B: all teachers. Both rules are simple, so the rule at the door is simple too: students or teachers.", "Simple + simple = simple", t="A or B", mark={"a": "success", "b": "success", "p": "success"}),
          step("Second party. At the door the rule is as simple as can be: everybody may enter. So were both lists simple as well?", "Everybody may enter", t="The result is simple", mark={"p": "success"}, names={"a": "List A: ?", "b": "List B: ?"}),
          step("List A says “everybody”. That alone explains the result.", "A alone gives everything", mark={"a": "success", "p": "success"}, names={"a": "A: everybody"}),
          step("List B may now be anything at all, for example a rule that no small machine can check. Nobody at the door notices it.", "B can be as wild as it likes", mark={"a": "success", "p": "success", "b": "danger"}, names={"b": "B: a wild rule"}),
          step("From the parts to the result you may conclude. From the result back to the parts you may not. Keep “everybody” ready as the first example.", "Forwards yes, backwards no", t="", mark={"p": "accent"}),
      ])

HAND = 5
scene("toc-05-story-guard", "A guard with five fingers",
      "A guard puts up a finger for everybody who goes in and takes one down for everybody who comes out. At closing time the hall must be empty.",
      actors=[("g", "hand", "5 fingers"), ("h", "building", "Hall")], cells=["1", "2", "3", "4", "5"],
      steps=[
          step("Three people go in. Three fingers are up, and the guard knows exactly how many are inside.", "Three inside, three fingers", mark={"g": "accent"}, at={i: "accent" for i in range(3)}),
          step("Two more. All fingers are up. The memory of this guard is full.", "Five inside, memory full", mark={"g": "warning"}, at={i: "warning" for i in range(HAND)}),
          step("A sixth person goes in. No finger is left. From now on five inside and six inside look the same to the guard.", "5 and 6 look the same", mark={"g": "danger"}, at={i: "danger" for i in range(HAND)}),
          step("Later five people come out. The guard thinks the hall is empty, and one person is still in there. A guard with a hundred fingers fails at the hundred and first.", "One is still inside", mark={"g": "danger", "h": "danger"}),
          step("If the rule said “never more than five inside”, five fingers would do. So the question is not how hard it looks, but whether the memory has a limit.", "Is there a limit?", mark={"g": "success"}, at={i: "success" for i in range(HAND)}),
      ])

walk = ["Home", "Park", "Shop", "Park", "School"]
assert len(walk) == 5 and len(set(walk)) == 4 and walk.index("Park") == 1 and walk[3] == "Park"
scene("toc-05-story-walk", "Four places, five stops",
      "A town has four places. You walk four steps, so with the starting point you stand at five places. Some place must come twice.",
      actors=[("h", "building", "Home"), ("p", "map", "Park"), ("s", "shop", "Shop"), ("c", "book", "School")], cells=["Home", "Park", "Shop", "Park", "School"],
      steps=[
          step("Here is one such walk: Home, Park, Shop, Park, School. Five stops and only four names.", "Five stops, four places", mark={"h": "accent"}, at={0: "accent"}),
          step("The Park comes twice. Between the two visits you walked a circle: Park, Shop, Park.", "A circle", mark={"p": "warning", "s": "warning"}, at={1: "warning", 2: "warning", 3: "warning"}),
          step("Leave the circle out: Home, Park, School. That is still a proper walk to School.", "Without the circle: fine", mark={"h": "success", "p": "success", "c": "success"}, at={0: "success", 1: "success", 2: "muted", 3: "muted", 4: "success"}),
          step("Or walk it twice, or ten times. Nobody at School can tell. This is also true for a machine: at the end it knows only where it stands.", "Ten circles: fine too", mark={"p": "warning", "s": "warning", "c": "success"}, at={1: "warning", 2: "warning", 3: "warning", 4: "success"}),
          step("So a machine with four states cannot tell a long string from the same string with a piece repeated. If the language can, the machine is wrong for it.", "Repeat it, and nobody notices", mark={"c": "accent"}),
      ])

LANG = {"ab", "ba"}
rest = lambda x: frozenset(w[len(x):] for w in LANG if w.startswith(x))
allw = ["".join(t) for n in range(4) for t in itertools.product("ab", repeat=n)]
assert len({rest(x) for x in allw}) == 5
scene("toc-05-story-ticket", "What is still missing?",
      "The machine needs one coin and one press of the button, in any order. You arrive, and somebody has started already. Four ways it could stand:",
      actors=[("c", "bank", "Coin: a"), ("b", "hand", "Button: b"), ("t", "ticket", "Ticket")], cells=["", ""],
      steps=[
          step("Nothing has happened. Missing: a coin and a press, in either order.", "Missing: ab or ba", t="Before: nothing"),
          step("Somebody put in a coin. Only the button is missing.", "Missing: b", t="Before: a", mark={"c": "accent"}, put={0: "a"}, at={0: "accent"}),
          step("Or somebody pressed the button first. Now only the coin is missing. That is another situation, and it needs a memory of its own.", "Missing: a", t="Before: b", mark={"b": "accent"}, put={0: "b"}, at={0: "accent"}),
          step("Coin and button, or button and coin. The two stories are different, but nothing is missing in both. The machine can forget the order.", "Missing: nothing", t="Before: ab, or ba", mark={"c": "success", "b": "success", "t": "success"}, put={0: "a", 1: "b"}, at={0: "success", 1: "success"}),
          step("And two coins: this can never become right. That is a fifth situation. Five different answers to one question, so five states and not one fewer.", "Never right: the dead state", t="Before: aa", mark={"c": "danger"}, put={0: "a", 1: "a"}, at={0: "danger", 1: "danger"}),
      ])

W = ["ab", "ba", "aabb", "abab", "bbaa", "baab"]
kept = [i for i, w in enumerate(W) if re.fullmatch("a*b*", w)]
assert all(w.count("a") == w.count("b") for w in W) and [W[i] for i in kept] == ["ab", "aabb"]
scene("toc-05-story-sieve", "A sieve for strings",
      "The language: as many a’s as b’s, in any order. It is a wild heap. Here are six of its strings.",
      actors=[("s", "search", "Sieve: a*b*")], cells=W,
      steps=[
          step("In every string the numbers are equal, but the letters stand anywhere. A proof about all these shapes at once would be long.", "Many shapes at once", at={i: "accent" for i in range(6)}),
          step("Take a sieve that lets through only strings with all a’s in front. This sieve is regular, a small machine can check it.", "Keep only a…ab…b", mark={"s": "accent"}),
          step("Four strings are held back. What stays has one simple shape: ab, aabb, aaabbb and so on.", "What stays: aⁿbⁿ", mark={"s": "accent"}, at={i: ("success" if i in kept else "muted") for i in range(6)}),
          step("You know that one: it is not regular. If the heap were regular, a regular sieve could not leave something non-regular. So the heap is not regular either.", "So the heap is not regular", mark={"s": "success"}, at={i: "danger" for i in kept}),
      ])
print("chapter 5: the stories and their numbers hold")
