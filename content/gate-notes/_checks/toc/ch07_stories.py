"""The real situations chapter 7 starts from (drawn with _scenes.py), and the numbers its explanations use.

    python3 content/gate-notes/_checks/toc/ch07_stories.py --write   # draw them again
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from _scenes import scene, step  # noqa: E402

PAIR = {")": "(", "]": "["}


def check(s):
    pile = []
    for i, c in enumerate(s):
        if c in "([":
            pile.append(c)
        elif not pile or pile.pop() != PAIR[c]:
            return f"wrong at {i}"
    return "open" if pile else "fine"


assert check("([])") == "fine" and check("([)") == "wrong at 2" and check("([") == "open"
scene("toc-07-story-brackets", "How an editor checks brackets",
      "The editor reads the brackets from left to right and keeps a pile. An opening bracket goes on top. A closing one must fit the top.",
      actors=[("p", "layers", "Pile: empty"), ("e", "code", "Editor")], cells=["(", "[", "]", ")"],
      steps=[
          step("A round bracket opens. It goes on the pile.", "Push (", mark={"p": "accent"}, names={"p": "Pile: ("}, at={0: "accent"}),
          step("A square one opens. It goes on top of the round one. The round one is still there, but out of sight.", "Push [", mark={"p": "accent"}, names={"p": "Pile: [ on ("}, at={1: "accent"}),
          step("A square one closes. On top lies a square one. They fit, so the top goes away and the round one appears again.", "[ fits ], pop", mark={"p": "success"}, names={"p": "Pile: ("}, at={1: "success", 2: "success"}),
          step("A round one closes. It fits the top. The pile is empty, and the row is over: everything is closed correctly.", "Empty at the end: correct", mark={"p": "success", "e": "success"}, names={"p": "Pile: empty"}, at={i: "success" for i in range(4)}),
          step("And if a round one had come after the square one? The top would be [, and ) does not fit. The editor marks it red at once.", "[ does not fit )", mark={"p": "danger", "e": "danger"}, names={"p": "Pile: [ on ("}, put={2: ")", 3: ""}, at={1: "danger", 2: "danger"}),
      ])


def debt(s, price=2):
    d = 0
    for c in s:
        d += price if c == "a" else -1
        if d < 0:
            return False
    return d == 0


assert debt("aabbbb") and not debt("aabbb")
scene("toc-07-story-debt", "One stone is one coin still owed",
      "At the stall a cup costs two coins, and guests pay later. For each cup the owner lays down two stones. Each coin paid takes one stone away.",
      actors=[("c", "coffee", "a: a cup"), ("m", "bank", "b: a coin")], cells=["", "", "", ""],
      steps=[
          step("The first cup. Two coins are owed now, so two stones lie on the pile.", "Two coins owed", t="read: a", mark={"c": "accent"}, put={0: "X", 1: "X"}, at={0: "accent", 1: "accent"}),
          step("The second cup. Two more stones.", "Four coins owed", t="read: a a", mark={"c": "accent"}, put={2: "X", 3: "X"}, at={i: "accent" for i in range(4)}),
          step("The guests pay three coins. Three stones go away, from the top.", "One coin owed", t="read: a a b b b", mark={"m": "accent"}, put={1: "", 2: "", 3: ""}, at={0: "warning"}),
          step("The fourth coin takes the last stone. The pile is empty: exactly two coins for each cup.", "Nothing owed: accept", t="read: a a b b b b", mark={"m": "success"}, put={0: ""}),
          step("The owner never counted. The meaning of a stone did the work, and with it the price: two stones for a cup, one for a coin.", "Decide the meaning first", t="twice as many b as a", mark={"c": "success", "m": "success"}),
      ])

stack, inp, log = ["S"], "ab", []
for rule in ("aSb", None, "", None):
    top = stack.pop(0)
    if rule is None:
        assert top == inp[0]
        inp = inp[1:]
    else:
        assert top == "S"
        stack = list(rule) + stack
    log.append("".join(stack))
assert log == ["aSb", "Sb", "b", ""] and inp == ""
scene("toc-07-story-list", "A list that knows what is still to come",
      "The rules: S may become a S b, or vanish. The input is ab. The row of cells is the list, and only its first entry counts.",
      actors=[("i", "keyboard", "Input: ab"), ("l", "list", "List: to come")], cells=["S", "", ""],
      steps=[
          step("The list says S. That is not a letter but a task, so replace it by its parts: a, S, b. Nothing has been read yet.", "Split the task", mark={"l": "accent"}, put={0: "a", 1: "S", 2: "b"}, at={0: "accent"}),
          step("Now a letter stands first. The input begins with a too. Read it and cross it out.", "a fits a", mark={"i": "success", "l": "success"}, names={"i": "Input: b"}, put={0: "S", 1: "b", 2: ""}, at={0: "accent"}),
          step("S again. This time it vanishes. The machine may choose, and one good choice is enough.", "S vanishes", mark={"l": "accent"}, put={0: "b", 1: ""}, at={0: "accent"}),
          step("b stands first, and b comes in the input. Read it. The list is empty and the input is over.", "Both empty: accept", mark={"i": "success", "l": "success"}, names={"i": "Input: over"}, put={0: ""}),
          step("Nothing here was invented for this grammar. Split a task, match a letter: the same two moves run every grammar.", "Expand or match", mark={"l": "success"}),
      ])

pal = lambda s: s == s[::-1] and len(s) % 2 == 0
assert pal("aa") and pal("aaaa")
scene("toc-07-story-middle", "Where is the middle?",
      "A row is read to you, and its second half is the mirror of the first. You store the first half and compare from the middle on. When do you change over?",
      actors=[("r", "speaker", "Reader"), ("y", "user", "You")], cells=["a", "a", "", "", ""],
      steps=[
          step("You have heard a, a. Perhaps that is all. Then the middle was after the first a, and you should have compared already.", "Middle after 1?", mark={"y": "warning"}, at={0: "accent", 1: "warning"}),
          step("Perhaps two more a’s follow. Then the middle is here, and you should still be storing. At this moment nobody can tell the two cases apart.", "Or after 2?", mark={"y": "danger"}, put={2: "a", 3: "a"}, at={0: "accent", 1: "accent", 2: "warning", 3: "warning"}),
          step("A machine that may guess tries both, each with its own stack. A machine with one stack and no guess is lost.", "One stack, two plans", mark={"y": "danger"}, at={i: "danger" for i in range(4)}),
          step("Now the reader puts a c in the middle. Store before it, compare after it. No guess is needed any more.", "c is the signal", mark={"r": "success", "y": "success"}, put={2: "c", 3: "a", 4: "a"}, at={0: "success", 1: "success", 2: "accent", 3: "success", 4: "success"}),
      ])
print("chapter 7: the stories and their numbers hold")
